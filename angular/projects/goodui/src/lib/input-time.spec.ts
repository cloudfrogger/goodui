import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { GoodFormFieldComponent, GoodFieldLabelComponent } from './typography';
import { GoodInputTimeComponent, goodTimeFormat, goodTimeParse, goodTimeToUtc, goodTimeUtcDate } from './input-time';

@Component({ standalone: true, imports: [GoodInputTimeComponent, GoodFormFieldComponent, GoodFieldLabelComponent, ReactiveFormsModule],
  template: '<good-form-field [required]="true"><good-field-label>Appointment time</good-field-label><good-input-time label="Appointment time" date="2026-11-30" [formControl]="time" /></good-form-field>' })
class TimeForm {
  readonly time = new FormControl<string | null>(null);
}

describe('Time value conversion', () => {
  it('parses 12-hour midnight and noon and requires the configured precision', () => {
    expect(goodTimeParse('12:05 am', '12h')).toEqual({ hour: 0, minute: 5, second: 0 });
    expect(goodTimeParse('12:05 PM', '12h')).toEqual({ hour: 12, minute: 5, second: 0 });
    expect(goodTimeParse('1:05 pm', '12h')).toEqual({ hour: 13, minute: 5, second: 0 });
    expect(goodTimeParse('23:59:58', '24h', true)).toEqual({ hour: 23, minute: 59, second: 58 });
    for (const text of ['24:00', '12:60', '12:05:30', '9:5', '12:00 PM']) expect(goodTimeParse(text)).toBeNull();
    expect(goodTimeParse('00:00 AM', '12h')).toBeNull();
    expect(goodTimeParse('13:00 PM', '12h')).toBeNull();
    expect(goodTimeParse('12:00', '12h')).toBeNull();
    expect(goodTimeParse('12:00:60', '24h', true)).toBeNull();
  });
  it('formats explicitly rather than following browser hour preferences', () => {
    expect(goodTimeFormat({ hour: 0, minute: 5, second: 9 })).toBe('00:05');
    expect(goodTimeFormat({ hour: 0, minute: 5, second: 9 }, '12h', true)).toBe('12:05:09 AM');
    expect(goodTimeFormat({ hour: 13, minute: 5, second: 9 }, '12h')).toBe('01:05 PM');
  });
  it('requires UTC instants and rejects malformed dates and local values', () => {
    expect(goodTimeUtcDate('2026-11-30T08:30:00.123456Z')?.getUTCHours()).toBe(8);
    for (const value of ['08:30', '2026-02-30T08:30:00Z', '2026-11-30T08:30:00+01:00', 'invalid', null]) expect(goodTimeUtcDate(value)).toBeNull();
    expect(goodTimeToUtc('2026-02-30', { hour: 12, minute: 0, second: 0 })).toBeNull();
    expect(goodTimeToUtc('2026-11-30', { hour: 24, minute: 0, second: 0 })).toBeNull();
    expect(goodTimeToUtc('2026-11-30', { hour: 9, minute: 15, second: 30 })).toBe(new Date(2026, 10, 30, 9, 15, 30).toISOString());
  });
});

describe('GoodInputTime', () => {
  it('shows local hours, preserves loaded precision, and commits edits as UTC', () => {
    const f = TestBed.createComponent(GoodInputTimeComponent);
    const value = '2026-11-30T08:30:25.123456Z';
    f.componentRef.setInput('value', value); f.componentRef.setInput('date', '2026-11-30'); f.detectChanges();
    const date = new Date(value);
    expect(f.componentInstance.draft()).toBe(goodTimeFormat({ hour: date.getHours(), minute: date.getMinutes(), second: 25 }));
    f.componentInstance.onBlur(); expect(f.componentInstance.value()).toBe(value);
    f.componentInstance.onInput('09:15'); f.componentInstance.onBlur(); f.detectChanges();
    expect(f.componentInstance.value()).toBe(new Date(2026, 10, 30, 9, 15).toISOString());
    f.destroy();
  });
  it('does not overwrite a new draft with a delayed internal value synchronization', () => {
    const f = TestBed.createComponent(GoodInputTimeComponent);
    f.componentRef.setInput('date', '2026-11-30'); f.detectChanges();
    f.componentInstance.onInput('09:15'); f.componentInstance.onBlur();
    f.componentInstance.onInput('29:15'); f.componentInstance.onBlur(); f.detectChanges();
    expect(f.componentInstance.draft()).toBe('29:15');
    expect(f.componentInstance.showError()).toBe(true);
    expect(f.componentInstance.value()).toBe(new Date(2026, 10, 30, 9, 15).toISOString());
    f.destroy();
  });
  it('keeps invalid drafts visible and participates in Forms required, time, touched, and disabled state', async () => {
    const f = TestBed.createComponent(TimeForm); f.detectChanges();
    const host = f.nativeElement.querySelector('good-input-time');
    const input = host.querySelector('input') as HTMLInputElement;
    expect(f.componentInstance.time.hasError('required')).toBe(true);
    input.value = '09:15'; input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(f.componentInstance.time.value).toBeNull();
    expect(f.componentInstance.time.hasError('timePending')).toBe(true);
    input.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    f.detectChanges();
    expect(f.componentInstance.time.value).toBe(new Date(2026, 10, 30, 9, 15).toISOString());
    expect(f.componentInstance.time.touched).toBe(true);
    input.value = '29:15'; input.dispatchEvent(new Event('input', { bubbles: true })); input.dispatchEvent(new FocusEvent('focusout', { bubbles: true })); f.detectChanges();
    expect(f.componentInstance.time.hasError('time')).toBe(true);
    expect(input.value).toBe('29:15');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    f.componentInstance.time.disable(); f.detectChanges();
    expect(input.disabled).toBe(true);
    f.componentInstance.time.enable(); f.detectChanges();
    input.value = ''; input.dispatchEvent(new Event('input', { bubbles: true })); input.dispatchEvent(new FocusEvent('focusout', { bubbles: true })); f.detectChanges();
    expect(f.componentInstance.time.value).toBeNull();
    expect(f.componentInstance.time.hasError('required')).toBe(true);
    f.destroy();
  });
  it('uses independent pending wheels and honors cancel, apply, 12-hour mode, and seconds', async () => {
    const f = TestBed.createComponent(GoodInputTimeComponent);
    const dialog = f.nativeElement.querySelector('dialog') as HTMLDialogElement;
    dialog.showModal = () => { dialog.setAttribute('open', ''); };
    dialog.close = () => { dialog.removeAttribute('open'); dialog.dispatchEvent(new Event('close')); };
    const original = '2026-11-30T08:30:25.000Z';
    f.componentRef.setInput('value', original); f.componentRef.setInput('date', '2026-11-30');
    f.componentRef.setInput('hourFormat', '12h'); f.componentRef.setInput('showSeconds', true); f.detectChanges();
    f.componentInstance.openPicker(); f.detectChanges(); await f.whenStable();
    expect(f.nativeElement.querySelectorAll('[role="spinbutton"]').length).toBe(4);
    expect(dialog.getAttribute('data-mobile-presentation')).toBe('dialog');
    expect(f.nativeElement.querySelector('input').getAttribute('aria-controls')).toBe(dialog.id);
    f.componentInstance.selectIndex('hour', 0); f.componentInstance.selectIndex('period', 1);
    f.componentInstance.selectIndex('minute', 12); f.componentInstance.selectIndex('second', 34);
    f.componentInstance.cancelPicker(); f.detectChanges();
    expect(f.componentInstance.value()).toBe(original);
    f.componentInstance.openPicker(); f.detectChanges(); await f.whenStable();
    f.componentInstance.selectIndex('hour', 0); f.componentInstance.selectIndex('period', 1);
    f.componentInstance.selectIndex('minute', 12); f.componentInstance.selectIndex('second', 34);
    const minutes = f.componentInstance.wheels().find(wheel => wheel.part === 'minute')!;
    f.componentInstance.onWheelKey(new KeyboardEvent('keydown', { key: 'ArrowUp', cancelable: true }), minutes);
    expect(f.componentInstance.pending().minute).toBe(13);
    expect(f.componentInstance.value()).toBe(original);
    f.componentInstance.onWheelKey(new KeyboardEvent('keydown', { key: 'ArrowDown', cancelable: true }), minutes);
    f.componentInstance.applyPicker(); f.detectChanges();
    expect(f.componentInstance.value()).toBe(new Date(2026, 10, 30, 13, 12, 34).toISOString());
    f.componentInstance.openPicker(); f.detectChanges();
    f.componentRef.setInput('value', '2026-12-01T08:00:00.000Z'); f.detectChanges();
    expect(f.componentInstance.pickerOpen()).toBe(false);
    f.componentRef.setInput('readonly', true); f.detectChanges(); f.componentInstance.openPicker();
    expect(f.componentInstance.pickerOpen()).toBe(false);
    f.destroy();
  });
});
