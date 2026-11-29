import { TestBed } from '@angular/core/testing';
import jsQR from 'jsqr';
import { GoodQrCodeComponent } from './qr-code';

function mount(value = 'https://example.com/scan') {
  const fixture = TestBed.createComponent(GoodQrCodeComponent);
  fixture.componentRef.setInput('value', value); fixture.detectChanges();
  return { fixture, host: fixture.nativeElement as HTMLElement };
}
/** Rasterize the rendered SVG run commands for an independent QR decoder. */
function decode(host: HTMLElement): string | undefined {
  const svg = host.querySelector('svg')!;
  const modules = Number(svg.getAttribute('viewBox')!.split(' ')[2]);
  const scale = 6, width = modules * scale;
  const pixels = new Uint8ClampedArray(width * width * 4).fill(255);
  const path = svg.querySelector('path')!.getAttribute('d')!;
  for (const run of path.matchAll(/M(\d+) (\d+)h(\d+)v1h-\d+z/g)) {
    const x = Number(run[1]), y = Number(run[2]), count = Number(run[3]);
    for (let py = y * scale; py < (y + 1) * scale; py++) for (let px = x * scale; px < (x + count) * scale; px++) {
      const i = (py * width + px) * 4; pixels[i] = pixels[i + 1] = pixels[i + 2] = 0;
    }
  }
  return jsQR(pixels, width, width, { inversionAttempts: 'dontInvert' })?.data;
}
describe('GoodQrCodeComponent', () => {
  it('renders an accessible SVG with useful defaults and independently decodable content', () => {
    const { fixture, host } = mount();
    expect(fixture.componentInstance.size()).toBe(192); expect(fixture.componentInstance.quietZone()).toBe(4);
    expect(fixture.componentInstance.errorCorrection()).toBe('M');
    expect(host.querySelector('svg')!.getAttribute('role')).toBe('img');
    expect(host.querySelector('svg')!.getAttribute('aria-label')).toBe('QR code');
    expect(host.querySelector('rect')!.getAttribute('fill')).toBe('#ffffff');
    expect(decode(host)).toBe('https://example.com/scan');
  });
  it.each(['L', 'M', 'Q', 'H'])('decodes Unicode and whitespace exactly with correction %s', correction => {
    const content = '  Grüße 東京 😀\n'; const { fixture, host } = mount(content);
    fixture.componentRef.setInput('errorCorrection', correction); fixture.detectChanges();
    expect(decode(host)).toBe(content);
    fixture.componentRef.setInput('value', 'Updated content'); fixture.detectChanges(); expect(decode(host)).toBe('Updated content');
  });
  it('normalizes dimensions and quiet zone, applies opaque colors, and keeps payload out of labels', () => {
    const { fixture, host } = mount('pairing-code');
    fixture.componentRef.setInput('size', NaN); fixture.componentRef.setInput('margin', -1);
    fixture.componentRef.setInput('foreground', '#123'); fixture.componentRef.setInput('ariaLabel', 'Pair another device'); fixture.detectChanges();
    expect(host.querySelector('svg')!.getAttribute('width')).toBe('192'); expect(fixture.componentInstance.quietZone()).toBe(4);
    expect(host.querySelector('path')!.getAttribute('fill')).toBe('#112233');
    expect(host.textContent).not.toContain('pairing-code');
    expect(host.querySelector('svg')!.getAttribute('aria-label')).toBe('Pair another device');
    fixture.componentRef.setInput('margin', 8); fixture.componentRef.setInput('size', 256); fixture.detectChanges();
    expect(host.querySelector('svg')!.getAttribute('width')).toBe('256'); expect(decode(host)).toBe('pairing-code');
  });
  it('has a non-error empty state and removes an old symbol on capacity errors, then recovers', () => {
    const { fixture, host } = mount(''); const errors: string[] = [];
    fixture.componentInstance.encodingError.subscribe(error => errors.push(error));
    expect(host.querySelector('svg')).toBeNull(); expect(host.querySelector('[role="status"]')!.textContent).toBe('No QR code data.');
    fixture.componentRef.setInput('value', 'x'.repeat(4000)); fixture.detectChanges();
    expect(host.querySelector('svg')).toBeNull(); expect(host.querySelector('[role="alert"]')).not.toBeNull(); expect(errors.length).toBe(1);
    fixture.componentRef.setInput('value', 'Recovered'); fixture.detectChanges();
    expect(fixture.componentInstance.errorMessage()).toBe(''); expect(decode(host)).toBe('Recovered');
  });
  it.each([['#fff', '#000'], ['#aaa', '#fff'], ['transparent', '#fff'], ['url(https://example.com)', '#fff']])('rejects unsafe or unreadable colors %s / %s', (foreground, background) => {
    const { fixture, host } = mount(); fixture.componentRef.setInput('foreground', foreground); fixture.componentRef.setInput('background', background); fixture.detectChanges();
    expect(host.querySelector('svg')).toBeNull(); expect(fixture.componentInstance.errorMessage()).not.toBe('');
    fixture.componentRef.setInput('foreground', '#123f7a'); fixture.componentRef.setInput('background', '#fff'); fixture.detectChanges(); expect(decode(host)).toBe('https://example.com/scan');
  });
  it('rejects invalid runtime correction without throwing or leaking the content', () => {
    const { fixture, host } = mount('not-public');fixture.componentRef.setInput('errorCorrection', 'invalid');fixture.detectChanges();
    expect(host.querySelector('svg')).toBeNull();expect(host.textContent).not.toContain('not-public');
    expect(host.textContent).toContain('Choose QR error correction');
  });
});
