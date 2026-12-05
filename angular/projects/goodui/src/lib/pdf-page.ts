import { GoodTranslatePipe } from './locale';
import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, inject, input, output, signal, viewChild } from '@angular/core';
import type { PDFDocumentProxy, RenderTask, TextLayer } from 'pdfjs-dist';
import { loadPdfEngine } from './pdf-engine';

/** Internal page renderer owned by good-pdf-preview; not a public selector. */
@Component({imports:[GoodTranslatePipe], selector: '[goodPdfPage]', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'good-pdf-page', '[style.width.px]': 'size().width', '[style.height.px]': 'size().height',
    '[attr.data-page-number]': 'number()', '[attr.data-rendered]': 'rendered()' },
  template: `
    @if (active()) {
      <canvas #canvas class="good-pdf-canvas" aria-hidden="true"></canvas>
      <div #textLayer class="good-pdf-text-layer" [style.--total-scale-factor]="scale()"
        role="document" [attr.aria-label]="(title() + ', page ' + number() + ' of ' + pdf().numPages) | goodT"></div>
    } @else {
      <div class="good-pdf-page-placeholder" aria-hidden="true">{{'Page' | goodT}} {{ number() }}</div>
    }
    @if (error()) { <div class="good-pdf-page-error" role="alert">{{ error() }}</div> }
  `,
})
export class GoodPdfPageComponent {
  readonly pdf = input.required<PDFDocumentProxy>();
  readonly number = input.required<number>();
  readonly title = input.required<string>();
  readonly viewport = input<HTMLElement>();
  readonly availableWidth = input.required<number>();
  readonly preloadDistance = input(600);
  readonly zoom = input(1);
  readonly rotation = input(0);
  readonly estimate = input.required<{ width: number; height: number }>();
  readonly current = input(false);
  readonly prepared = output<number>();
  readonly ready = output<number>();
  readonly failed = output<{ page: number; message: string }>();
  readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly nearby = signal(false);
  private readonly natural = signal<{ width: number; height: number } | null>(null);
  readonly active = computed(() => this.nearby() || this.current());
  readonly rendered = signal(false);
  readonly error = signal('');
  readonly size = computed(() => {
    const natural = this.natural() ?? this.estimate();
    const sideways = this.rotation() % 180 !== 0;
    const width = sideways ? natural.height : natural.width;
    const height = sideways ? natural.width : natural.height;
    const scale = this.availableWidth() / width * this.safeZoom();
    return { width: width * scale, height: height * scale };
  });
  readonly scale = computed(() => {
    const natural = this.natural() ?? this.estimate();
    return this.availableWidth() / (this.rotation() % 180 ? natural.height : natural.width) * this.safeZoom();
  });
  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly textLayer = viewChild<ElementRef<HTMLElement>>('textLayer');
  private completion: Promise<void> = Promise.resolve();

  constructor() {
    effect(onCleanup => {
      const root = this.viewport(), distance = this.preloadDistance() || 600;
      if (!root) return;
      if (typeof IntersectionObserver === 'undefined') { this.nearby.set(true); return; }
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) this.nearby.set(entry.isIntersecting);
      }, { root, rootMargin: `${distance}px 0px` });
      observer.observe(this.element.nativeElement);
      onCleanup(() => observer.disconnect());
    });
    effect(onCleanup => {
      const pdf = this.pdf(), number = this.number();
      const canvas = this.canvas()?.nativeElement, textElement = this.textLayer()?.nativeElement;
      const width = this.availableWidth(), zoom = this.safeZoom(), rotation = this.rotation();
      this.rendered.set(false);
      if (!canvas || !textElement || !width) return;
      let cancelled = false, renderTask: RenderTask | undefined, layer: TextLayer | undefined;
      const previous = this.completion;
      this.error.set('');
      textElement.replaceChildren();
      this.completion = (async () => {
        try {
          await previous;
          if (cancelled) return;
          const page = await pdf.getPage(number);
          if (cancelled) return;
          const natural = page.getViewport({ scale: 1 });
          this.natural.set({ width: natural.width, height: natural.height });
          this.prepared.emit(number);
          const angle = (page.rotate + rotation) % 360;
          const base = page.getViewport({ scale: 1, rotation: angle });
          const viewport = page.getViewport({ scale: width / base.width * zoom, rotation: angle });
          const ratio = Math.min(window.devicePixelRatio || 1, 2);
          canvas.width = Math.max(1, Math.round(viewport.width * ratio));
          canvas.height = Math.max(1, Math.round(viewport.height * ratio));
          canvas.style.width = `${viewport.width}px`;
          canvas.style.height = `${viewport.height}px`;
          renderTask = page.render({ canvas, viewport, transform: ratio === 1 ? undefined : [ratio, 0, 0, ratio, 0, 0] });
          await renderTask.promise;
          if (cancelled) return;
          const pdfjs = await loadPdfEngine();
          const text = await page.getTextContent();
          if (cancelled) return;
          layer = new pdfjs.TextLayer({ textContentSource: text, container: textElement, viewport });
          await layer.render();
          if (!cancelled) { this.rendered.set(true); this.ready.emit(number); }
        } catch (error) {
          if (!cancelled && !(error instanceof Error && error.name === 'RenderingCancelledException')) {
            const message = `Unable to render page ${number}.`;
            this.error.set(message); this.failed.emit({ page: number, message });
          }
        }
      })();
      onCleanup(() => {
        cancelled = true; renderTask?.cancel(); layer?.cancel();
        canvas.width = 0; canvas.height = 0;
        textElement.replaceChildren();
      });
    });
  }
  private safeZoom(): number { return Number.isFinite(this.zoom()) ? Math.max(0.5, Math.min(3, this.zoom())) : 1; }
}
