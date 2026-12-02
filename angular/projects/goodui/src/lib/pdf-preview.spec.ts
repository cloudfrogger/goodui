import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { GoodPdfPreviewComponent } from './pdf-preview';

const mocks = vi.hoisted(() => ({ getDocument: vi.fn(), worker: { workerSrc: '' } }));
vi.mock('pdfjs-dist', () => ({
  getDocument: mocks.getDocument, GlobalWorkerOptions: mocks.worker,
  TextLayer: class {
    constructor(private readonly config: { container: HTMLElement; textContentSource: { label: string } }) {}
    async render() { const text = document.createElement('span'); text.textContent = this.config.textContentSource.label; this.config.container.append(text); }
    cancel() {}
  },
}));
function sampleDocument(count = 3) {
  const pages = Array.from({ length: count }, (_, i) => ({
    rotate: i === 1 ? 90 : 0,
    getViewport: ({ scale, rotation = i === 1 ? 90 : 0 }: { scale: number; rotation?: number }) => ({ width: (rotation % 180 ? 800 : 600) * scale, height: (rotation % 180 ? 600 : 800) * scale, scale, rotation }),
    render: vi.fn((_config: { viewport: { rotation: number } }) => ({ promise: Promise.resolve(), cancel: vi.fn() })),
    getTextContent: vi.fn(async () => ({ label: `Text on page ${i + 1}` })),
  }));
  return { numPages: count, getPage: vi.fn(async (number: number) => pages[number - 1]), getData: vi.fn(async () => new Uint8Array([1, 2, 3])), pages };
}
let fixtures: ReturnType<typeof TestBed.createComponent<GoodPdfPreviewComponent>>[];
let originalScroll: typeof HTMLElement.prototype.scrollTo;
beforeEach(() => {
  fixtures = []; mocks.getDocument.mockReset(); originalScroll = HTMLElement.prototype.scrollTo;
  HTMLElement.prototype.scrollTo = vi.fn();
  vi.stubGlobal('IntersectionObserver', undefined);
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
});
afterEach(() => { for (const f of fixtures) f.destroy(); HTMLElement.prototype.scrollTo = originalScroll; vi.unstubAllGlobals(); });
async function setup(pdf = sampleDocument(), source: string | Uint8Array | ArrayBuffer = '/sample.pdf') {
  const task = { promise: Promise.resolve(pdf), destroy: vi.fn(async () => {}) };
  mocks.getDocument.mockReturnValue(task);
  const f = TestBed.createComponent(GoodPdfPreviewComponent); fixtures.push(f);
  f.componentRef.setInput('workerUrl', '/pdf.worker.mjs'); f.componentRef.setInput('source', source); f.detectChanges();
  f.componentInstance.viewportWidth.set(600);
  await vi.waitFor(() => { f.detectChanges(); expect(f.componentInstance.pageCount()).toBe(pdf.numPages); });
  await vi.waitFor(() => { f.detectChanges(); expect(f.nativeElement.querySelector('.good-pdf-text-layer span')).not.toBeNull(); });
  return { f, host: f.nativeElement as HTMLElement, pdf, task };
}
describe('PDF continuous reader', () => {
  it('defaults to continuous pages and a full-height framed viewer with selectable per-page text', async () => {
    const { f, host } = await setup();
    expect(f.componentInstance.height()).toBe('100%'); expect(f.componentInstance.singlePage()).toBe(false);
    expect(host.getAttribute('data-frame-appearance')).toBe('default');
    expect(host.querySelectorAll('[goodPdfPage]').length).toBe(3);
    await vi.waitFor(() => { f.detectChanges(); expect(host.querySelectorAll('.good-pdf-text-layer span').length).toBe(3); });
    expect(host.textContent).toContain('Text on page 2');
    expect(host.querySelectorAll('[role="document"]').length).toBe(3);
  });
  it('uses the existing Switch for single pages, preserves the selected page across modes, and clamps navigation', async () => {
    const { f, host } = await setup(); const changes: number[] = []; f.componentInstance.pageChange.subscribe(value => changes.push(value));
    f.componentInstance.goToPage(2); f.detectChanges();
    const toggle = host.querySelector('[role="switch"]') as HTMLInputElement;
    toggle.checked = true; toggle.dispatchEvent(new Event('change', { bubbles: true })); f.detectChanges();
    expect(f.componentInstance.singlePage()).toBe(true); expect(host.querySelectorAll('[goodPdfPage]').length).toBe(1);
    expect(host.querySelector('[goodPdfPage]')?.getAttribute('data-page-number')).toBe('2');
    f.componentInstance.goToPage(100); f.detectChanges(); expect(f.componentInstance.pageNumber()).toBe(3);
    f.componentInstance.singlePage.set(false); f.detectChanges(); expect(host.querySelectorAll('[goodPdfPage]').length).toBe(3);
    expect(f.componentInstance.pageNumber()).toBe(3); expect(changes).toEqual([2, 3]);
  });
  it('keeps frame appearance, height, hidden toolbar, and reading mode independent', async () => {
    const { f, host } = await setup();
    f.componentRef.setInput('frameAppearance', 'none'); f.componentRef.setInput('height', '480px');
    f.componentRef.setInput('showToolbar', false); f.detectChanges();
    expect(host.getAttribute('data-frame-appearance')).toBe('none'); expect(host.style.getPropertyValue('--good-pdf-height')).toBe('480px');
    expect(host.querySelector('[role="toolbar"]')).toBeNull(); expect(host.querySelector('[role="region"]')?.getAttribute('aria-label')).toBe('PDF preview');
    expect(host.querySelectorAll('[goodPdfPage]').length).toBe(3);
    f.componentRef.setInput('singlePage', true); f.detectChanges(); expect(host.querySelectorAll('[goodPdfPage]').length).toBe(1);
  });
  it('preserves the document, current page and reading mode when switching full layout', async () => {
    const { f, host } = await setup();
    const pdf = f.componentInstance.document();
    expect(host.getAttribute('data-layout')).toBe('default');
    f.componentInstance.goToPage(2); f.detectChanges();
    f.componentRef.setInput('layout', 'full'); f.detectChanges();
    expect(host.getAttribute('data-layout')).toBe('full');
    expect(f.componentInstance.document()).toBe(pdf);
    expect(f.componentInstance.pageNumber()).toBe(2);
    expect(host.querySelectorAll('[goodPdfPage]').length).toBe(3);
    f.componentInstance.singlePage.set(true); f.detectChanges();
    f.componentRef.setInput('layout', 'default'); f.detectChanges();
    expect(host.getAttribute('data-layout')).toBe('default');
    expect(host.querySelectorAll('[goodPdfPage]').length).toBe(1);
    expect(f.componentInstance.pageNumber()).toBe(2);
    expect(mocks.getDocument).toHaveBeenCalledOnce();
  });
  it('copies caller-owned bytes and cancels the previous document on replacement', async () => {
    const bytes = new Uint8Array([1, 2, 3]); const { f, task } = await setup(sampleDocument(), bytes);
    const supplied = mocks.getDocument.mock.calls[0][0].data;
    expect(supplied).not.toBe(bytes); expect(supplied.buffer).not.toBe(bytes.buffer); expect([...bytes]).toEqual([1, 2, 3]);
    f.componentInstance.goToPage(3); f.componentRef.setInput('source', null); f.detectChanges();
    expect(task.destroy).toHaveBeenCalledOnce(); expect(f.componentInstance.pageNumber()).toBe(1);
    expect(f.nativeElement.textContent).toContain('No PDF selected.');
  });
  it('honors intrinsic page rotation and reports an individual render failure without hiding other pages', async () => {
    const pdf = sampleDocument(); pdf.pages[2].render.mockImplementation(() => ({ promise: Promise.reject(new Error('bad page')), cancel: vi.fn() }));
    const { f, host } = await setup(pdf);
    await vi.waitFor(() => { f.detectChanges(); expect(host.querySelector('[role="alert"]')?.textContent).toContain('Unable to render page 3.'); });
    expect(f.componentInstance.error()).toBe(''); expect(host.querySelectorAll('[goodPdfPage]').length).toBe(3);
    expect(pdf.pages[1].render.mock.calls[0]?.[0]?.viewport.rotation).toBe(90);
    expect(host.textContent).toContain('Text on page 1');
  });
  it('renders near-viewport pages and releases distant canvases while retaining page placeholders', async () => {
    const observers: { target?: Element; emit: (visible: boolean) => void }[] = [];
    vi.stubGlobal('IntersectionObserver', class {
      target?: Element;
      constructor(private readonly callback: (entries: { isIntersecting: boolean }[]) => void) { observers.push(this); }
      observe(target: Element) { this.target = target; }
      disconnect() {}
      emit(visible: boolean) { this.callback([{ isIntersecting: visible }]); }
    });
    const { f, host } = await setup();
    expect(host.querySelectorAll('[goodPdfPage]').length).toBe(3);
    expect(host.querySelectorAll('canvas').length).toBe(1);
    const second = observers.find(observer => observer.target?.getAttribute('data-page-number') === '2')!;
    second.emit(true); f.detectChanges();
    await vi.waitFor(() => { f.detectChanges(); expect(host.querySelectorAll('.good-pdf-text-layer span').length).toBe(2); });
    second.emit(false); f.detectChanges();
    expect(host.querySelectorAll('canvas').length).toBe(1);
    expect(host.querySelector('[data-page-number="2"] .good-pdf-page-placeholder')).not.toBeNull();
    expect(host.querySelectorAll('[goodPdfPage]').length).toBe(3);
  });
  it('ignores an earlier load resolving after a newer document has replaced it', async () => {
    const old = sampleDocument(), current = sampleDocument(1);
    let resolveOld!: (value: ReturnType<typeof sampleDocument>) => void;
    const oldTask = { promise: new Promise<ReturnType<typeof sampleDocument>>(resolve => { resolveOld = resolve; }), destroy: vi.fn(async () => {}) };
    mocks.getDocument.mockReturnValueOnce(oldTask).mockReturnValueOnce({ promise: Promise.resolve(current), destroy: vi.fn(async () => {}) });
    const f = TestBed.createComponent(GoodPdfPreviewComponent); fixtures.push(f);
    const loaded: number[] = []; f.componentInstance.loaded.subscribe(count => loaded.push(count));
    f.componentRef.setInput('workerUrl', '/pdf.worker.mjs'); f.componentRef.setInput('source', '/old.pdf'); f.detectChanges();
    await vi.waitFor(() => expect(mocks.getDocument).toHaveBeenCalledTimes(1));
    f.componentRef.setInput('source', '/new.pdf'); f.detectChanges();
    await vi.waitFor(() => { f.detectChanges(); expect(f.componentInstance.pageCount()).toBe(1); });
    resolveOld(old); await f.whenStable(); f.detectChanges();
    expect(oldTask.destroy).toHaveBeenCalledOnce(); expect(old.getPage).not.toHaveBeenCalled();
    expect(f.componentInstance.document()).toBe(current); expect(loaded).toEqual([1]);
  });
  it('shows document load errors and recovers when a valid source replaces the failed load', async () => {
    const current = sampleDocument(1);
    mocks.getDocument.mockImplementationOnce(() => ({ promise: Promise.reject(new Error('invalid PDF')), destroy: vi.fn(async () => {}) }))
      .mockReturnValueOnce({ promise: Promise.resolve(current), destroy: vi.fn(async () => {}) });
    const f = TestBed.createComponent(GoodPdfPreviewComponent); fixtures.push(f);
    const errors: string[] = []; f.componentInstance.loadError.subscribe(message => errors.push(message));
    f.componentRef.setInput('workerUrl', '/pdf.worker.mjs'); f.componentRef.setInput('source', '/invalid.pdf'); f.detectChanges();
    await vi.waitFor(() => { f.detectChanges(); expect(f.componentInstance.error()).toBe('Unable to open this PDF.'); });
    expect(f.nativeElement.querySelector('[role="alert"]').textContent).toBe('Unable to open this PDF.');
    expect(f.nativeElement.querySelectorAll('[goodPdfPage]').length).toBe(0);
    f.componentRef.setInput('source', '/valid.pdf'); f.detectChanges();
    await vi.waitFor(() => { f.detectChanges(); expect(f.componentInstance.pageCount()).toBe(1); });
    expect(f.componentInstance.error()).toBe(''); expect(errors).toEqual(['Unable to open this PDF.']);
  });
  it('leaves PageDown to scrolling in continuous mode and changes pages only in single-page mode', async () => {
    const { f, host } = await setup();
    const viewport = host.querySelector('.good-pdf-viewport')!;
    const key = () => new KeyboardEvent('keydown', { key: 'PageDown', bubbles: true, cancelable: true });
    const continuous = key(); viewport.dispatchEvent(continuous); expect(continuous.defaultPrevented).toBe(false); expect(f.componentInstance.pageNumber()).toBe(1);
    f.componentInstance.singlePage.set(true); f.detectChanges(); const single = key(); viewport.dispatchEvent(single);
    expect(single.defaultPrevented).toBe(true); expect(f.componentInstance.pageNumber()).toBe(2);
  });
});
