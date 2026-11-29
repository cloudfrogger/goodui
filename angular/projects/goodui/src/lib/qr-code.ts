import { ChangeDetectionStrategy, Component, computed, effect, input, output } from '@angular/core';
import { encode } from 'uqr';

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

/** Local, deterministic SVG encoding; no canvas, network request, or DOM access. */
@Component({
  selector: 'good-qr-code', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'good-qr-code', '[style.--good-qr-size]': 'displaySize() + "px"' },
  template: `
    @if (symbol(); as qr) {
      <svg class="good-qr-code-image" xmlns="http://www.w3.org/2000/svg" role="img"
        [attr.aria-label]="ariaLabel() || 'QR code'" [attr.width]="displaySize()" [attr.height]="displaySize()"
        [attr.viewBox]="'0 0 ' + extent() + ' ' + extent()" shape-rendering="crispEdges">
        <rect width="100%" height="100%" [attr.fill]="palette().background" />
        <path [attr.d]="path()" [attr.fill]="palette().foreground" />
      </svg>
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
  /** Quiet zone in modules, with a minimum of four. */
  readonly margin = input(4);
  /** Opaque #RGB or #RRGGBB. Keep dark modules on a light background. */
  readonly foreground = input('#000000');
  readonly background = input('#ffffff');
  readonly ariaLabel = input('QR code');
  readonly encodingError = output<string>();

  readonly displaySize = computed(() => bounded(this.size(), 192, 64, 4096));
  readonly quietZone = computed(() => bounded(this.margin(), 4, 4, 32));
  protected readonly palette = computed(() => ({ foreground: hex(this.foreground()), background: hex(this.background()) }));
  private readonly encoding = computed(() => {
    const value = this.value();
    if (value === '') return { qr: null, error: '' };
    if (typeof value !== 'string') return { qr: null, error: 'QR code data must be text.' };
    if (value.length > 7089) return { qr: null, error: 'The content is too long for a QR code.' };
    if (!['L', 'M', 'Q', 'H'].includes(this.errorCorrection())) return { qr: null, error: 'Choose QR error correction L, M, Q, or H.' };
    try { return { qr: encode(value, { ecc: this.errorCorrection(), border: 0, boostEcc: false }), error: '' }; }
    catch { return { qr: null, error: 'The content is too long for the selected QR error correction.' }; }
  });
  readonly errorMessage = computed(() => {
    const encoded = this.encoding();
    if (encoded.error || !encoded.qr) return encoded.error;
    const { foreground, background } = this.palette();
    if (!foreground || !background) return 'QR colors must be opaque hex colors (#RGB or #RRGGBB).';
    const dark = luminance(foreground), light = luminance(background);
    return light > dark && (light + 0.05) / (dark + 0.05) >= 4.5 ? '' : 'Use dark QR modules on a light background with at least 4.5:1 contrast.';
  });
  protected readonly symbol = computed(() => this.errorMessage() ? null : this.encoding().qr);
  protected readonly extent = computed(() => (this.symbol()?.size ?? 0) + this.quietZone() * 2);
  protected readonly path = computed(() => {
    const qr = this.symbol();
    if (!qr) return '';
    const margin = this.quietZone(), segments: string[] = [];
    for (let y = 0; y < qr.size; y++) {
      for (let x = 0; x < qr.size; x++) {
        if (!qr.data[y][x]) continue;
        const start = x;
        while (x + 1 < qr.size && qr.data[y][x + 1]) x++;
        const width = x - start + 1;
        segments.push(`M${start + margin} ${y + margin}h${width}v1h-${width}z`);
      }
    }
    return segments.join('');
  });

  constructor() {
    effect(() => { const error = this.errorMessage(); if (error) this.encodingError.emit(error); });
  }
}
