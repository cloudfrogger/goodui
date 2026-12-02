// Copyright Cloudfrogger, Inc.
import { vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { GoodThumbnailComponent } from './thumbnail';

function setup(src: string | null = null) {
  const f = TestBed.createComponent(GoodThumbnailComponent);
  f.componentRef.setInput('alt', 'Example landscape'); f.componentRef.setInput('src', src); f.detectChanges();
  return { f, host: f.nativeElement as HTMLElement };
}
describe('GoodThumbnailComponent', () => {
  it('distinguishes unavailable, image loading, loaded, error and application loading', () => {
    const { f, host } = setup();
    expect(host.querySelector('img')).toBeNull(); expect(f.componentInstance.state()).toBe('unavailable');
    expect(host.querySelector('[role="img"]')?.getAttribute('aria-label')).toContain('Thumbnail unavailable');
    f.componentRef.setInput('src', '/image.svg'); f.detectChanges();
    expect(f.componentInstance.state()).toBe('loading');
    host.querySelector('img')!.dispatchEvent(new Event('load')); f.detectChanges();
    expect(f.componentInstance.state()).toBe('loaded'); expect(host.querySelector('img')!.alt).toBe('Example landscape');
    f.componentRef.setInput('loading', true); f.detectChanges(); expect(f.componentInstance.state()).toBe('loading');
    f.componentRef.setInput('loading', false); f.detectChanges(); expect(f.componentInstance.state()).toBe('loaded');
    host.querySelector('img')!.dispatchEvent(new Event('error')); f.detectChanges(); expect(f.componentInstance.state()).toBe('error');
    expect(host.querySelector('[role="img"]')?.getAttribute('aria-label')).toContain('Thumbnail failed to load');
  });
  it('replaces source nodes and ignores stale image events without fetching empty sources', () => {
    const { f, host } = setup('/first.svg'); const oldImage = host.querySelector('img')!;
    f.componentRef.setInput('src', '/second.svg'); f.detectChanges();
    expect(host.querySelector('img')).not.toBe(oldImage);
    oldImage.dispatchEvent(new Event('load')); f.detectChanges(); expect(f.componentInstance.state()).toBe('loading');
    host.querySelector('img')!.dispatchEvent(new Event('load')); f.detectChanges(); expect(f.componentInstance.state()).toBe('loaded');
    f.componentRef.setInput('src', '  '); f.detectChanges(); expect(host.querySelector('img')).toBeNull();
    expect(f.componentInstance.state()).toBe('unavailable');
  });
  it('uses an opt-in native button, retains placeholder activation and honors disabled', () => {
    const { f, host } = setup(); const activated = vi.fn(); f.componentInstance.activated.subscribe(activated);
    host.click(); expect(activated).not.toHaveBeenCalled(); expect(host.querySelector('button')).toBeNull();
    f.componentRef.setInput('interactive', true); f.componentRef.setInput('ariaLabel', 'Select example record'); f.detectChanges();
    const button = host.querySelector('button')!;
    expect(button.type).toBe('button'); expect(button.getAttribute('aria-label')).toBe('Select example record');
    expect(button.getAttribute('aria-describedby')).toBe(f.componentInstance.statusId);
    button.click(); expect(activated).toHaveBeenCalledOnce();
    f.componentRef.setInput('disabled', true); f.detectChanges(); button.dispatchEvent(new Event('click')); expect(activated).toHaveBeenCalledOnce();
  });
  it('supports both sizes and decorative images without duplicate button alternatives', () => {
    const { f, host } = setup('/image.svg'); expect(host.getAttribute('data-size')).toBe('64');
    f.componentRef.setInput('size', '96'); f.componentRef.setInput('interactive', true); f.detectChanges();
    expect(host.getAttribute('data-size')).toBe('96'); expect(host.querySelector('img')!.alt).toBe('');
    expect(host.querySelector('button')?.getAttribute('aria-label')).toBe('Example landscape');
    f.componentRef.setInput('interactive', false); f.componentRef.setInput('alt', ''); f.componentRef.setInput('src', null); f.detectChanges();
    expect(host.querySelector('[role="img"]')).toBeNull(); expect(host.querySelector('[aria-hidden="true"]')).not.toBeNull();
  });
});
