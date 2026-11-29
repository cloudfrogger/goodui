import { TestBed } from '@angular/core/testing';
import jsQR from 'jsqr';
import { encode, QrCodeDataType } from 'uqr';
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
  for (const dot of path.matchAll(/M([\d.]+) ([\d.]+)a\.45 \.45/g)) {
    const cx = Number(dot[1]) + 0.45, cy = Number(dot[2]);
    for (let py = Math.floor((cy - 0.45) * scale); py < Math.ceil((cy + 0.45) * scale); py++) {
      for (let px = Math.floor((cx - 0.45) * scale); px < Math.ceil((cx + 0.45) * scale); px++) {
        if (((px + 0.5) / scale - cx) ** 2 + ((py + 0.5) / scale - cy) ** 2 > 0.45 ** 2) continue;
        const i = (py * width + px) * 4; pixels[i] = pixels[i + 1] = pixels[i + 2] = 0;
      }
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
  it.each([['transparent', '#fff'], ['url(https://example.com)', '#fff']])('rejects unsupported colors %s / %s', (foreground, background) => {
    const { fixture, host } = mount(); fixture.componentRef.setInput('foreground', foreground); fixture.componentRef.setInput('background', background); fixture.detectChanges();
    expect(host.querySelector('svg')).toBeNull(); expect(fixture.componentInstance.errorMessage()).not.toBe('');
    fixture.componentRef.setInput('foreground', '#123f7a'); fixture.componentRef.setInput('background', '#fff'); fixture.detectChanges(); expect(decode(host)).toBe('https://example.com/scan');
  });
  it.each(['#ffcc00', '#00aa88', '#fff', '#123f7a'])('accepts custom module color %s without enforcing brightness or contrast', foreground => {
    const { fixture, host } = mount();
    fixture.componentRef.setInput('foreground', foreground);
    fixture.componentRef.setInput('transparent', true); fixture.detectChanges();
    expect(fixture.componentInstance.errorMessage()).toBe('');
    expect(host.querySelector('svg')).not.toBeNull();
    expect(host.querySelector('.good-qr-code-paper')).toBeNull();
    expect(host.querySelector('path')!.getAttribute('fill')).toBe(foreground === '#fff' ? '#ffffff' : foreground);
  });
  it('rejects invalid runtime correction without throwing or leaking the content', () => {
    const { fixture, host } = mount('not-public');fixture.componentRef.setInput('errorCorrection', 'invalid');fixture.detectChanges();
    expect(host.querySelector('svg')).toBeNull();expect(host.textContent).not.toContain('not-public');
    expect(host.textContent).toContain('Choose QR error correction');
  });
});

describe('QR appearance and center icons', () => {
  it('exposes explicit inverse/auto appearance without changing the default palette or encoded payload', () => {
    const { fixture, host } = mount();
    const original = host.querySelector('.good-qr-code-modules')!.getAttribute('d');
    for (const appearance of ['inverse', 'auto', 'default']) {
      fixture.componentRef.setInput('appearance', appearance); fixture.detectChanges();
      expect(host.getAttribute('data-appearance')).toBe(appearance);
      expect(host.querySelector('.good-qr-code-modules')!.getAttribute('d')).toBe(original);
      expect(fixture.componentInstance.errorMessage()).toBe('');
    }
  });
  it.each([20, 80, 160, 400])('preserves all function modules and decodes with the center reserved for %i text bytes', length => {
    const text = 'x'.repeat(length); const { fixture, host } = mount(text);
    fixture.componentRef.setInput('iconSrc', '/icons/custom.svg'); fixture.componentRef.setInput('errorCorrection', 'L'); fixture.detectChanges();
    expect(fixture.componentInstance.effectiveErrorCorrection()).toBe('H');
    const qr = encode(text, { ecc: 'H', minVersion: 3, border: 0, boostEcc: false });
    const occupied = new Set<string>();
    for (const run of host.querySelector('.good-qr-code-modules')!.getAttribute('d')!.matchAll(/M(\d+) (\d+)h(\d+)v1h-\d+z/g)) {
      for (let x = Number(run[1]); x < Number(run[1]) + Number(run[3]); x++) occupied.add(`${x - 4},${Number(run[2]) - 4}`);
    }
    for (let y = 0; y < qr.size; y++) for (let x = 0; x < qr.size; x++) {
      if (qr.types[y][x] !== QrCodeDataType.Data) expect(occupied.has(`${x},${y}`)).toBe(qr.data[y][x]);
    }
    expect(host.querySelector('image')!.getAttribute('clip-path')).toBe(`url(#${fixture.componentInstance.iconClipId})`);
    expect(decode(host)).toBe(text);
  });
  it('normalizes icon scale, keeps clip IDs separate, and retains exact text on removal', () => {
    const first = mount(), second = mount();
    expect(first.fixture.componentInstance.iconClipId).not.toBe(second.fixture.componentInstance.iconClipId);
    first.fixture.componentRef.setInput('iconSrc', '/icon.svg'); first.fixture.componentRef.setInput('iconScale', 9); first.fixture.detectChanges();
    expect(decode(first.host)).toBe('https://example.com/scan');
    first.fixture.componentRef.setInput('iconScale', NaN); first.fixture.detectChanges();
    expect(decode(first.host)).toBe('https://example.com/scan');
    first.fixture.componentRef.setInput('iconSrc', ''); first.fixture.detectChanges();
    expect(first.fixture.componentInstance.effectiveErrorCorrection()).toBe('M');expect(first.host.querySelector('image')).toBeNull();
    expect(decode(first.host)).toBe('https://example.com/scan');
  });
  it('falls back to the complete unbranded QR on image errors and retries a replacement source', () => {
    const { fixture, host } = mount(); const errors: string[] = [];
    fixture.componentInstance.iconError.subscribe(message => errors.push(message));
    fixture.componentRef.setInput('iconSrc', '/missing.svg'); fixture.detectChanges();
    host.querySelector('image')!.dispatchEvent(new Event('error')); fixture.detectChanges();
    expect(host.querySelector('image')).toBeNull();expect(host.querySelector('[role="status"]')!.textContent).toContain('without an icon');
    expect(fixture.componentInstance.effectiveErrorCorrection()).toBe('M');expect(decode(host)).toBe('https://example.com/scan');expect(errors).toHaveLength(1);
    fixture.componentRef.setInput('iconSrc', '/replacement.svg'); fixture.detectChanges();
    expect(host.querySelector('image')!.getAttribute('href')).toBe('/replacement.svg');expect(fixture.componentInstance.effectiveErrorCorrection()).toBe('H');
    expect(host.querySelector('[role="status"]')).toBeNull();
  });
});

describe('Transparent and circular QR modules', () => {
  it('omits the paper without changing the quiet zone, data, or default palette', () => {
    const { fixture, host } = mount();const normal = host.querySelector('.good-qr-code-modules')!.getAttribute('d');
    fixture.componentRef.setInput('transparent', '');fixture.detectChanges();
    expect(fixture.componentInstance.transparent()).toBe(true);expect(host.querySelector('rect')).toBeNull();
    expect(fixture.componentInstance.quietZone()).toBe(4);expect(host.querySelector('.good-qr-code-modules')!.getAttribute('d')).toBe(normal);
    expect(decode(host)).toBe('https://example.com/scan');
    fixture.componentRef.setInput('transparent', 'false');fixture.detectChanges();expect(host.querySelector('rect')).not.toBeNull();
  });
  it.each([20, 160, 400])('independently decodes circular data modules for %i bytes and retains square function patterns', length => {
    const value = 'x'.repeat(length);const {fixture, host} = mount(value);
    fixture.componentRef.setInput('moduleShape', 'circle');fixture.componentRef.setInput('transparent', true);fixture.detectChanges();
    expect(host.querySelector('svg')!.getAttribute('shape-rendering')).toBe('geometricPrecision');
    expect(host.querySelector('.good-qr-code-modules')!.getAttribute('d')).toContain('a.45 .45');
    expect(decode(host)).toBe(value);
    const qr = encode(value,{ecc:'M',border:0});const squares=new Set<string>();
    for(const run of host.querySelector('.good-qr-code-modules')!.getAttribute('d')!.matchAll(/M(\d+) (\d+)h(\d+)v1h-\d+z/g)) {
      for(let x=Number(run[1]);x<Number(run[1])+Number(run[3]);x++)squares.add(`${x-4},${Number(run[2])-4}`);
    }
    for(let y=0;y<qr.size;y++)for(let x=0;x<qr.size;x++)expect(squares.has(`${x},${y}`)).toBe(qr.types[y][x]!==QrCodeDataType.Data&&qr.data[y][x]);
  });
  it('combines circle modules with icon reservation and restores the square default', () => {
    const {fixture,host}=mount('Circle icon');fixture.componentRef.setInput('moduleShape','circle');fixture.componentRef.setInput('iconSrc','/icons/mark.svg');fixture.detectChanges();
    expect(decode(host)).toBe('Circle icon');expect(fixture.componentInstance.effectiveErrorCorrection()).toBe('H');
    fixture.componentRef.setInput('iconSrc','');fixture.componentRef.setInput('moduleShape','square');fixture.detectChanges();
    expect(host.querySelector('.good-qr-code-modules')!.getAttribute('d')).not.toContain('a.45');expect(decode(host)).toBe('Circle icon');
  });
});
