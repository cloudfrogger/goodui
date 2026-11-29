import { ChangeDetectionStrategy, Component, booleanAttribute, computed, effect, input, output, signal } from '@angular/core';
import { encode, QrCodeDataType } from 'uqr';

export type GoodQrModuleShape = 'square' | 'circle';
export type GoodQrAppearance = 'default' | 'inverse' | 'auto';
let nextQrId = 0;

export type GoodQrErrorCorrection = 'L' | 'M' | 'Q' | 'H';

function bounded(value: number, fallback: number, minimum: number, maximum: number): number {
  return Number.isFinite(value) ? Math.min(maximum, Math.max(minimum, Math.round(value))) : fallback;
}
function hex(value: string): string | null {
  if (typeof value !== 'string') return null;
  const color = value.trim();
  if (/^#[\da-f]{6}$/i.test(color)) return color.toLowerCase();
  if (/^#[\da-f]{3}$/i.test(color)) return '#' + [...color.slice(1)].map(c => c + c).join('').toLowerCase();
  return null;
}
function luminance(color: string): number {
  const channels = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16) / 255)
    .map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

/** Local matrix encoding and SVG rendering; optional icons use native SVG images. */
@Component({
  selector: 'good-qr-code', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'good-qr-code', '[style.--good-qr-size]': 'displaySize() + "px"',
    '[attr.data-appearance]': 'appearance()', '[attr.data-transparent]': 'transparent()', '[attr.data-module-shape]': 'moduleShape()',
    '[style.--good-qr-foreground]': 'palette().foreground', '[style.--good-qr-background]': 'palette().background' },
  template: `
    @if (symbol(); as qr) {
      <svg class="good-qr-code-image" xmlns="http://www.w3.org/2000/svg" role="img"
        [attr.aria-label]="ariaLabel() || 'QR code'" [attr.width]="displaySize()" [attr.height]="displaySize()"
        [attr.viewBox]="'0 0 ' + extent() + ' ' + extent()" [attr.shape-rendering]="moduleShape() === 'circle' ? 'geometricPrecision' : 'crispEdges'">
        @if (!transparent()) { <rect class="good-qr-code-paper" width="100%" height="100%" [attr.fill]="palette().background" /> }
        <path class="good-qr-code-modules" [attr.d]="path()" [attr.fill]="palette().foreground" />
        @if (iconGeometry(); as icon) {
          <defs><clipPath [attr.id]="iconClipId"><path [attr.d]="iconClipPath()" /></clipPath></defs>
          <image class="good-qr-code-icon" [attr.href]="iconSource()" [attr.x]="icon.imageStart" [attr.y]="icon.imageStart"
            [attr.width]="icon.imageSize" [attr.height]="icon.imageSize" preserveAspectRatio="xMidYMid meet"
            [attr.clip-path]="'url(#' + iconClipId + ')'" (error)="onIconError($event)" />
        }
      </svg>
      @if (iconFailed()) { <span class="good-qr-code-message" role="status">The QR icon could not be loaded. Showing the code without an icon.</span> }
    } @else {
      <span class="good-qr-code-message" [attr.role]="errorMessage() ? 'alert' : 'status'">{{ errorMessage() || 'No QR code data.' }}</span>
    }
  `,
})
export class GoodQrCodeComponent {
  readonly value = input('');
  /** Preferred square size in pixels; shrinks to fit the available width. */
  readonly size = input(192);
  readonly errorCorrection = input<GoodQrErrorCorrection>('M');
  readonly appearance = input<GoodQrAppearance>('default');
  readonly transparent = input(false, { transform: booleanAttribute });
  readonly moduleShape = input<GoodQrModuleShape>('square');
  /** SVG/image asset URL or image data URL; never raw SVG markup. */
  readonly iconSrc = input('');
  /** Fraction of the data square reserved for the icon, clamped to 0.08–0.20. */
  readonly iconScale = input(0.18);
  /** Quiet zone in modules, with a minimum of four. */
  readonly margin = input(4);
  /** Opaque #RGB or #RRGGBB. Keep dark modules on a light background. */
  readonly foreground = input('#000000');
  readonly background = input('#ffffff');
  readonly ariaLabel = input('QR code');
  readonly encodingError = output<string>();
  readonly iconError = output<string>();
  readonly iconClipId = `good-qr-icon-${++nextQrId}`;
  protected readonly iconFailed = signal(false);
  protected readonly iconSource = computed(() => typeof this.iconSrc() === 'string' ? this.iconSrc().trim() : '');
  private readonly hasIcon = computed(() => !!this.iconSource() && !this.iconFailed());
  readonly effectiveErrorCorrection = computed<GoodQrErrorCorrection>(() => this.hasIcon() ? 'H' : this.errorCorrection());

  readonly displaySize = computed(() => bounded(this.size(), 192, 64, 4096));
  readonly quietZone = computed(() => bounded(this.margin(), 4, 4, 32));
  protected readonly palette = computed(() => ({ foreground: hex(this.foreground()), background: hex(this.background()) }));
  private readonly encoding = computed(() => {
    const value = this.value();
    if (value === '') return { qr: null, error: '' };
    if (typeof value !== 'string') return { qr: null, error: 'QR code data must be text.' };
    if (value.length > 7089) return { qr: null, error: 'The content is too long for a QR code.' };
    if (!['L', 'M', 'Q', 'H'].includes(this.errorCorrection())) return { qr: null, error: 'Choose QR error correction L, M, Q, or H.' };
    try { return { qr: encode(value, { ecc: this.effectiveErrorCorrection(), minVersion: this.hasIcon() ? 3 : 1, border: 0, boostEcc: false }), error: '' }; }
    catch { return { qr: null, error: 'The content is too long for the selected QR error correction.' }; }
  });
  readonly errorMessage = computed(() => {
    if (!['square', 'circle'].includes(this.moduleShape())) return 'Choose QR module shape square or circle.';
    if (!['default', 'inverse', 'auto'].includes(this.appearance())) return 'Choose QR appearance default, inverse, or auto.';
    const encoded = this.encoding();
    if (encoded.error || !encoded.qr) return encoded.error;
    const { foreground, background } = this.palette();
    if (!foreground || !background) return 'QR colors must be opaque hex colors (#RGB or #RRGGBB).';
    const dark = luminance(foreground), light = luminance(background);
    return light > dark && (light + 0.05) / (dark + 0.05) >= 4.5 ? '' : 'Use dark QR modules on a light background with at least 4.5:1 contrast.';
  });
  protected readonly symbol = computed(() => this.errorMessage() ? null : this.encoding().qr);
  protected readonly extent = computed(() => (this.symbol()?.size ?? 0) + this.quietZone() * 2);
  protected readonly iconGeometry = computed(() => {
    const qr = this.symbol();
    if (!qr || !this.hasIcon()) return null;
    const scale = Number.isFinite(this.iconScale()) ? Math.max(0.08, Math.min(0.2, this.iconScale())) : 0.18;
    const width = 2 * Math.floor(qr.size * scale / 2) + 1;
    const start = (qr.size - width) / 2;
    return { start, end: start + width, imageStart: start + this.quietZone() + 0.5, imageSize: width - 1 };
  });
  private isIconData(x: number, y: number): boolean {
    const box = this.iconGeometry(), qr = this.symbol();
    return !!box && !!qr && x >= box.start && x < box.end && y >= box.start && y < box.end && qr.types[y][x] === QrCodeDataType.Data;
  }
  protected readonly iconClipPath = computed(() => {
    const box = this.iconGeometry();
    if (!box) return '';
    const margin = this.quietZone(), segments: string[] = [];
    for (let y = box.start; y < box.end; y++) for (let x = box.start; x < box.end; x++) {
      if (!this.isIconData(x, y)) continue;
      const start = x;
      while (x + 1 < box.end && this.isIconData(x + 1, y)) x++;
      const width = x - start + 1;
      segments.push(`M${start + margin} ${y + margin}h${width}v1h-${width}z`);
    }
    return segments.join('');
  });
  protected readonly path = computed(() => {
    const qr = this.symbol();
    if (!qr) return '';
    const margin = this.quietZone(), segments: string[] = [];
    const round = this.moduleShape() === 'circle';
    for (let y = 0; y < qr.size; y++) {
      for (let x = 0; x < qr.size; x++) {
        if (!qr.data[y][x] || this.isIconData(x, y)) continue;
        if (round && qr.types[y][x] === QrCodeDataType.Data) {
          segments.push(`M${x + margin + 0.05} ${y + margin + 0.5}a.45 .45 0 1 0 .9 0a.45 .45 0 1 0-.9 0z`);
          continue;
        }
        const start = x;
        while (x + 1 < qr.size && qr.data[y][x + 1] && !this.isIconData(x + 1, y)
          && !(round && qr.types[y][x + 1] === QrCodeDataType.Data)) x++;
        const width = x - start + 1;
        segments.push(`M${start + margin} ${y + margin}h${width}v1h-${width}z`);
      }
    }
    return segments.join('');
  });

  onIconError(event: Event): void {
    if ((event.target as SVGImageElement | null)?.getAttribute('href') !== this.iconSource()) return;
    this.iconFailed.set(true);
    this.iconError.emit('The QR icon could not be loaded. Showing the code without an icon.');
  }

  constructor() {
    effect(() => { this.iconSource(); this.iconFailed.set(false); });
    effect(() => { const error = this.errorMessage(); if (error) this.encodingError.emit(error); });
  }
}
