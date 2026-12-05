import { GoodTranslatePipe } from './locale';
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, computed, effect, inject, input, model, output, signal, untracked, viewChild, viewChildren } from '@angular/core';
import { LucideChevronLeft, LucideChevronRight, LucideDownload, LucideRotateCw, LucideZoomIn, LucideZoomOut } from '@lucide/angular';
import type { PDFDocumentLoadingTask, PDFDocumentProxy } from 'pdfjs-dist';
import { loadPdfEngine } from './pdf-engine';
import { GoodButtonComponent } from './button';
import { GoodSwitchComponent } from './switch';
import { GoodPdfPageComponent } from './pdf-page';

export type GoodPdfLayout = 'default' | 'full';

export type GoodPdfFrameAppearance = 'default' | 'none';

/** URL, browser File, or PDF bytes. URLs must be same-origin or allow CORS. */
export type GoodPdfSource = string | File | ArrayBuffer | Uint8Array | null;

let nextPdfId = 0;
let bundledWorkerUrl: Promise<string> | undefined;

function bundledWorker(): Promise<string> {
  bundledWorkerUrl ??= import('./pdf-worker.generated').then(({ default: source }) =>
    URL.createObjectURL(new Blob([source], { type: 'text/javascript' })));
  return bundledWorkerUrl;
}

@Component({
  selector: 'good-pdf-preview',
  standalone: true,
  imports: [GoodTranslatePipe,GoodButtonComponent, GoodSwitchComponent, GoodPdfPageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'good-pdf-preview',
    '[style.--good-pdf-height]': 'height()',
    '[attr.data-frame-appearance]': 'frameAppearance()',
    '[attr.data-layout]': 'layout()',
    '[attr.data-single-page]': 'singlePage()',
    '(keydown)': 'onKeydown($event)',
  },
  template: `
    @if (showToolbar()) {
      <div class="good-pdf-toolbar" role="toolbar" [attr.aria-label]="(title() + ' controls') | goodT">
        <div class="good-pdf-toolbar-title" [id]="titleId" [title]="(title()) | goodT">{{(title()) | goodT}}</div>
        <div class="good-pdf-toolbar-actions">
          <div class="good-pdf-toolbar-cluster" [aria-label]="'Page navigation' | goodT">
            <good-button variant="ghost" size="small" [icon]="previousIcon" [iconOnly]="true" [ariaLabel]="'Previous page' | goodT"
              [disabled]="!document() || pageNumber() <= 1" (click)="goToPage(pageNumber() - 1)" />
            <span class="good-pdf-page-count" aria-live="polite">{{(document() ? pageNumber() + ' / ' + pageCount() : '— / —') | goodT}}</span>
            <good-button variant="ghost" size="small" [icon]="nextIcon" [iconOnly]="true" [ariaLabel]="'Next page' | goodT"
              [disabled]="!document() || pageNumber() >= pageCount()" (click)="goToPage(pageNumber() + 1)" />
          </div>
          <div class="good-pdf-toolbar-cluster" [aria-label]="'Zoom' | goodT">
            <good-button variant="ghost" size="small" [icon]="zoomOutIcon" [iconOnly]="true" [ariaLabel]="'Zoom out' | goodT"
              [disabled]="!document() || zoom() <= 0.5" (click)="setZoom(zoom() - 0.25)" />
            <span class="good-pdf-zoom">{{ zoomPercent() }}%</span>
            <good-button variant="ghost" size="small" [icon]="zoomInIcon" [iconOnly]="true" [ariaLabel]="'Zoom in' | goodT"
              [disabled]="!document() || zoom() >= 3" (click)="setZoom(zoom() + 0.25)" />
          </div>
          <div class="good-pdf-toolbar-utilities">
            <good-button variant="ghost" size="small" [icon]="rotateIcon" [iconOnly]="true" [ariaLabel]="'Rotate clockwise' | goodT"
              [disabled]="!document()" (click)="rotate()" />
            @if (allowDownload()) {
              <good-button variant="ghost" size="small" [icon]="downloadIcon" [iconOnly]="true" [ariaLabel]="'Download PDF' | goodT"
                [disabled]="!document()" (click)="download()" />
            }
          </div>
          <good-switch class="good-pdf-toolbar-mode" [label]="'Single page' | goodT" [showLabel]="true" size="small"
            [(checked)]="singlePage" [disabled]="!document()" />
        </div>
      </div>
    }
    <div #viewport class="good-pdf-viewport" [attr.aria-labelledby]="showToolbar() ? titleId : null"
      [attr.aria-label]="(showToolbar() ? null : title()) | goodT" role="region" tabindex="0" (scroll)="onScroll()" (wheel)="cancelNavigation()" (pointerdown)="cancelNavigation()" (touchstart)="cancelNavigation()">
      @if (loading()) { <div class="good-pdf-state" role="status">{{'Loading PDF…' | goodT}}</div> }
      @if (error()) { <div class="good-pdf-state good-pdf-error" role="alert">{{ error() }}</div> }
      @if (!source() && !loading()) { <div class="good-pdf-state">{{'No PDF selected.' | goodT}}</div> }
      <div class="good-pdf-pages">
        @for (page of pages(); track page) {
          <div goodPdfPage [pdf]="document()!" [number]="page" [title]="(title()) | goodT"
            [viewport]="viewportElement()" [availableWidth]="viewportWidth()" [preloadDistance]="viewportHeight()" [estimate]="firstPageSize()"
            [zoom]="zoom()" [rotation]="rotation()" [current]="page === pageNumber()"
            (prepared)="onPageReady($event)" (ready)="onPageReady($event)" (failed)="onPageFailed($event)"></div>
        }
      </div>
    </div>
  `,
})
export class GoodPdfPreviewComponent {
  readonly source = input<GoodPdfSource>(null);
  readonly title = input('PDF preview');
  /** Maximum height of the entire viewer, including its toolbar. Parent supplies available height. */
  readonly height = input('100%');
  readonly frameAppearance = input<GoodPdfFrameAppearance>('default');
  /** Full uses the parent width without an outer frame, viewport padding or paper shadows. */
  readonly layout = input<GoodPdfLayout>('default');
  /** Continuous pages by default; also controlled by the toolbar Switch. */
  readonly singlePage = model(false);
  readonly showToolbar = input(true);
  readonly allowDownload = input(true);
  /** Use a hosted worker URL when a strict CSP forbids blob: workers. */
  readonly workerUrl = input('');
  readonly downloadName = input('document.pdf');
  /** Zoom relative to the page width fitted inside the viewport. */
  readonly zoom = model(1);
  readonly pageNumber = model(1);
  readonly pageChange = output<number>();
  readonly loaded = output<number>();
  readonly loadError = output<string>();

  readonly titleId = `good-pdf-title-${++nextPdfId}`;
  readonly previousIcon = LucideChevronLeft;
  readonly nextIcon = LucideChevronRight;
  readonly zoomInIcon = LucideZoomIn;
  readonly zoomOutIcon = LucideZoomOut;
  readonly rotateIcon = LucideRotateCw;
  readonly downloadIcon = LucideDownload;
  readonly document = signal<PDFDocumentProxy | null>(null);
  readonly pageCount = signal(0);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly viewportWidth = signal(640);
  protected readonly viewportHeight = signal(600);
  readonly rotation = signal(0);
  readonly zoomPercent = computed(() => Math.round(this.zoom() * 100));
  readonly firstPageSize = signal({ width: 612, height: 792 });
  readonly pages = computed(() => !this.document() ? [] : this.singlePage()
    ? [this.validPage(this.pageNumber())] : Array.from({ length: this.pageCount() }, (_, i) => i + 1));
  private readonly viewport = viewChild<ElementRef<HTMLElement>>('viewport');
  protected readonly viewportElement = computed(() => this.viewport()?.nativeElement);
  private readonly pageViews = viewChildren(GoodPdfPageComponent);
  readonly pageWidth = computed(() => this.pageViews().find(p => p.number() === this.pageNumber())?.size().width ?? 0);
  readonly pageHeight = computed(() => this.pageViews().find(p => p.number() === this.pageNumber())?.size().height ?? 0);
  readonly textScale = computed(() => this.pageViews().find(p => p.number() === this.pageNumber())?.scale() ?? 1);
  private scrollFrame = 0;
  private navigationFrame = 0;
  private scrollDrivenPage: number | null = null;
  private pendingPage: number | null = null;
  private navigationKey = '';
  private navigationDocument: PDFDocumentProxy | null = null;
  private navigationViews: readonly GoodPdfPageComponent[] | null = null;

  constructor() {
    effect(onCleanup => {
      const element = this.viewport()?.nativeElement;
      if (!element || typeof ResizeObserver === 'undefined') return;
      const measure = () => {
        const style = getComputedStyle(element);
        this.viewportWidth.set(Math.max(1, element.clientWidth - parseFloat(style.paddingLeft || '0') - parseFloat(style.paddingRight || '0')));
        this.viewportHeight.set(element.clientHeight || 600);
      };
      const observer = new ResizeObserver(measure);
      observer.observe(element); measure();
      onCleanup(() => observer.disconnect());
    });

    effect(onCleanup => {
      const source = this.source();
      const workerUrl = this.workerUrl();
      this.document.set(null);
      this.pageCount.set(0);
      this.error.set('');
      this.pageNumber.set(1);
      this.rotation.set(0);
      this.scrollDrivenPage = null; this.pendingPage = null;
      if (!source || typeof window === 'undefined') { this.loading.set(false); return; }
      this.loading.set(true);
      let cancelled = false;
      let task: PDFDocumentLoadingTask | undefined;
      void (async () => {
        try {
          const pdfjs = await loadPdfEngine();
          if (cancelled) return;
          const data = typeof source === 'string' ? { url: source } :
            { data: source instanceof File ? new Uint8Array(await source.arrayBuffer())
              : source instanceof Uint8Array ? source.slice() : new Uint8Array(source.slice(0)) };
          if (cancelled) return;
          pdfjs.GlobalWorkerOptions.workerSrc = workerUrl || await bundledWorker();
          if (cancelled) return;
          task = pdfjs.getDocument(data);
          const document = await task.promise;
          if (cancelled) return;
          const first = await document.getPage(1);
          if (cancelled) return;
          const size = first.getViewport({ scale: 1 });
          this.firstPageSize.set({ width: size.width, height: size.height });
          this.document.set(document);
          this.pageCount.set(document.numPages);
          this.loading.set(false);
          this.loaded.emit(document.numPages);
        } catch (error) {
          if (cancelled) return;
          const message = error instanceof Error && /password/i.test(error.message) ? 'This PDF requires a password.' : 'Unable to open this PDF.';
          this.error.set(message);
          this.loading.set(false);
          this.loadError.emit(message);
        }
      })();
      onCleanup(() => { cancelled = true; void task?.destroy().catch(() => {}); });
    });

    effect(() => {
      const document = this.document(), views = this.pageViews();
      const page = this.validPage(this.pageNumber()), single = this.singlePage();
      const key = `${page}:${single}:${this.viewportWidth()}:${this.zoom()}:${this.rotation()}`;
      if (!document) return;
      if (page !== this.pageNumber()) { this.pageNumber.set(page); return; }
      const target = views.find(view => view.number() === page);
      if (!target) return;
      if (key === this.navigationKey && views === this.navigationViews && document === this.navigationDocument) return;
      this.navigationKey = key; this.navigationViews = views; this.navigationDocument = document;
      if (this.scrollDrivenPage === page) { this.scrollDrivenPage = null; return; }
      this.pendingPage = page;
      untracked(() => { this.scrollToPage(page); if (target.rendered()) this.onPageReady(page); });
    });
    inject(DestroyRef).onDestroy(() => {
      if (typeof cancelAnimationFrame !== 'undefined') {
        cancelAnimationFrame(this.scrollFrame); cancelAnimationFrame(this.navigationFrame);
      }
    });
  }

  goToPage(page: number): void {
    if (!this.document()) return;
    const next = this.validPage(page);
    this.scrollDrivenPage = null;
    if (next !== this.pageNumber()) { this.pageNumber.set(next); this.pageChange.emit(next); }
    else this.scrollToPage(next);
  }

  onPageReady(page: number): void {
    if (this.pendingPage !== page) return;
    cancelAnimationFrame(this.navigationFrame);
    this.navigationFrame = requestAnimationFrame(() => {
      this.navigationFrame = 0;
      if (this.pendingPage === page) { this.scrollToPage(page); this.pendingPage = null; }
    });
  }

  cancelNavigation(): void { this.pendingPage = null; cancelAnimationFrame(this.navigationFrame); this.navigationFrame = 0; }

  onPageFailed(event: { page: number; message: string }): void {
    if (this.pendingPage === event.page) this.cancelNavigation();
    this.loadError.emit(event.message);
  }

  onScroll(): void {
    if (this.singlePage() || this.scrollFrame) return;
    this.scrollFrame = requestAnimationFrame(() => {
      this.scrollFrame = 0;
      const viewport = this.viewport()?.nativeElement, views = this.pageViews();
      if (!viewport || !views.length || this.singlePage() || this.pendingPage !== null || viewport.scrollHeight <= viewport.clientHeight + 1) return;
      const line = viewport.getBoundingClientRect().top + parseFloat(getComputedStyle(viewport).paddingTop || '0') + 1;
      let left = 0, right = views.length - 1, current = 0;
      while (left <= right) {
        const middle = (left + right) >> 1;
        if (views[middle].element.nativeElement.getBoundingClientRect().top <= line) { current = middle; left = middle + 1; }
        else right = middle - 1;
      }
      if (viewport.scrollTop > 0 && viewport.scrollTop + viewport.clientHeight >= viewport.scrollHeight - 2) current = views.length - 1;
      const page = views[current].number();
      if (page !== this.pageNumber()) {
        this.pendingPage = null; this.scrollDrivenPage = page;
        this.pageNumber.set(page); this.pageChange.emit(page);
      }
    });
  }

  private scrollToPage(page: number): void {
    const viewport = this.viewport()?.nativeElement;
    const target = this.pageViews().find(view => view.number() === page)?.element.nativeElement;
    if (!viewport || !target) return;
    const top = this.singlePage() ? 0 : viewport.scrollTop + target.getBoundingClientRect().top
      - viewport.getBoundingClientRect().top - parseFloat(getComputedStyle(viewport).paddingTop || '0');
    viewport.scrollTo({ top: Math.max(0, top), left: 0 });
  }

  private validPage(value: number): number {
    return Math.min(Math.max(1, this.pageCount()), Math.max(1, Number.isFinite(value) ? Math.trunc(value) : 1));
  }
  setZoom(value: number): void { this.zoom.set(Number.isFinite(value) ? Math.max(0.5, Math.min(3, Math.round(value * 4) / 4)) : 1); }
  rotate(): void { this.rotation.update(value => (value + 90) % 360); }

  onKeydown(event: KeyboardEvent): void {
    if (!this.singlePage()) {
      if (['PageDown', 'PageUp', 'Home', 'End', 'ArrowDown', 'ArrowUp', ' '].includes(event.key)) this.cancelNavigation();
      return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target instanceof HTMLElement && event.target.closest('button, input, select, textarea, a, [contenteditable="true"]')) return;
    if (event.key === 'PageDown') { this.goToPage(this.pageNumber() + 1); event.preventDefault(); }
    if (event.key === 'PageUp') { this.goToPage(this.pageNumber() - 1); event.preventDefault(); }
  }

  async download(): Promise<void> {
    const document = this.document(), filename = this.downloadName();
    if (!document) return;
    try {
      const data = await document.getData();
      const url = URL.createObjectURL(new Blob([new Uint8Array(data)], { type: 'application/pdf' }));
      const link = window.document.createElement('a');
      link.href = url;
      link.download = filename;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      this.loadError.emit('Unable to download this PDF.');
    }
  }
}
