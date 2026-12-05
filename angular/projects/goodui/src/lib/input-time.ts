import { GoodTranslatePipe } from './locale';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, PLATFORM_ID, computed, effect, forwardRef, inject, input, model, signal, untracked } from '@angular/core';
import { AbstractControl, ControlValueAccessor, NG_VALIDATORS, NG_VALUE_ACCESSOR, ValidationErrors, Validator } from '@angular/forms';
import { LucideClock } from '@lucide/angular';
import { GoodInputComponent, GoodInputSize } from './input';
import { GoodButtonComponent } from './button';
import { GoodModalComponent, GoodModalFooterComponent, GoodModalHeaderComponent } from './modal';
import { GoodAlertComponent } from './alert';
import { GOOD_COMPOSITE_REQUIRED_CONTROL } from './required-control';
import { GoodTimeFormat, GoodTimeParts, goodTimeFormat, goodTimeLocalDate, goodTimeParse, goodTimeToUtc, goodTimeUtcDate } from './input-time-value';
export type { GoodTimeFormat, GoodTimeParts } from './input-time-value';
export { goodTimeFormat, goodTimeLocalDate, goodTimeParse, goodTimeToUtc, goodTimeUtcDate } from './input-time-value';

type TimeColumn = 'hour' | 'minute' | 'second' | 'period';
interface Wheel { part: TimeColumn; label: string; items: readonly string[]; min: number; }
let nextTimeId = 0;

@Component({
  selector: 'good-input-time',
  standalone: true,
  imports: [GoodTranslatePipe,GoodInputComponent, GoodButtonComponent, GoodModalComponent, GoodModalHeaderComponent, GoodModalFooterComponent, GoodAlertComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'good-input-time', '[attr.data-size]': 'size()' },
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => GoodInputTimeComponent), multi: true },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => GoodInputTimeComponent), multi: true },
    { provide: GOOD_COMPOSITE_REQUIRED_CONTROL, useExisting: forwardRef(() => GoodInputTimeComponent) },
  ],
  template: `
    <good-input [label]="(label()) | goodT" [showLabel]="showLabel()" [size]="size()" [value]="draft()"
      [disabled]="isDisabled()" [readonly]="readonly() || mobile()" [required]="effectiveRequired()"
      [error]="error() || showError()" [placeholder]="(placeholder() || example()) | goodT" [endIcon]="clockIcon"
      [inputId]="inputId() || fieldId" [name]="name()" [describedBy]="descriptionIds()" autocomplete="off"
      [ariaExpanded]="pickerOpen()" [ariaControls]="picker.titleId + '-dialog'" hasPopup="dialog"
      (valueChange)="onInput($event)" (focusout)="onBlur()" (click)="onFieldClick($event)"
      (keydown.enter)="onEnter($event)" (keydown.arrowdown)="onOpenKey($event)" />
    <span class="good-time-feedback" [id]="feedbackId" aria-live="polite">{{ showError() ? validationMessage() : '' }}</span>
    <good-modal #picker [open]="pickerOpen()" (openChange)="closePicker($event)" size="small" mobilePresentation="dialog" [scrollBody]="true">
      <good-modal-header [title]="pickerLabel()" />
      <div class="good-time-picker">
        <div class="good-time-wheels">
          @for (wheel of wheels(); track wheel.part) {
            <div class="good-time-column">
              <span class="good-time-column-label" [id]="pickerId + '-' + wheel.part">{{ wheel.label }}</span>
              <div class="good-time-wheel" [attr.data-part]="wheel.part" role="spinbutton" tabindex="0"
                [attr.aria-labelledby]="pickerId + '-' + wheel.part" [attr.aria-valuemin]="wheel.min"
                [attr.aria-valuemax]="wheel.items.length - 1 + wheel.min"
                [attr.aria-valuenow]="selectedIndex(wheel.part) + wheel.min"
                [attr.aria-valuetext]="wheel.items[selectedIndex(wheel.part)]"
                (scroll)="onWheelScroll($event, wheel)" (keydown)="onWheelKey($event, wheel)">
                @for (item of wheel.items; track $index; let index = $index) {
                  <div class="good-time-wheel-item" aria-hidden="true" [attr.data-selected]="selectedIndex(wheel.part) === index"
                    (click)="selectIndex(wheel.part, index, true)">{{ item }}</div>
                }
              </div>
            </div>
          }
        </div>
        @if (pickerError()) { <good-alert tone="destructive" [message]="pickerError()" /> }
      </div>
      <good-modal-footer>
        <good-button variant="outline" (click)="cancelPicker()">{{'Cancel' | goodT}}</good-button>
        <good-button (click)="applyPicker()">{{'Apply' | goodT}}</good-button>
      </good-modal-footer>
    </good-modal>
  `,
})
export class GoodInputTimeComponent implements ControlValueAccessor, Validator {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly document = inject(DOCUMENT);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly destroyRef = inject(DestroyRef);
  private media: MediaQueryList | null = null;
  private frame: ReturnType<typeof setTimeout> | null = null;
  private readonly formDisabled = signal(false);
  private internallyWritten: string | null | undefined = undefined;
  private renderedFormat = '';
  private onChange: (value: string | null) => void = () => {};
  private onTouched: () => void = () => {};
  private onValidatorChange: () => void = () => {};
  readonly fieldId = `good-time-${++nextTimeId}`;
  readonly pickerId = this.fieldId + '-picker';
  readonly feedbackId = this.fieldId + '-feedback';
  readonly clockIcon = LucideClock;
  /** UTC ISO timestamp with a trailing Z; null is an empty field. */
  readonly value = model<string | null>(null);
  /** Browser-local YYYY-MM-DD for new edits. Defaults to the value's local date, then today. */
  readonly date = input('');
  readonly hourFormat = input<GoodTimeFormat>('24h');
  readonly showSeconds = input(false);
  readonly label = input('Time');
  readonly showLabel = input(false);
  readonly size = input<GoodInputSize>('default');
  readonly required = input(false);
  readonly disabled = input(false);
  readonly readonly = input(false);
  readonly error = input(false);
  readonly name = input('');
  readonly inputId = input('');
  readonly describedBy = input('');
  readonly placeholder = input('');
  readonly pickerLabel = input('Choose time');
  readonly fieldRequired = signal(false);
  readonly mobile = signal(false);
  readonly draft = signal('');
  readonly dirtyDraft = signal(false);
  readonly reviewed = signal(false);
  readonly pickerOpen = signal(false);
  readonly pickerError = signal('');
  readonly pending = signal<GoodTimeParts>({ hour: 0, minute: 0, second: 0 });
  readonly effectiveRequired = computed(() => this.required() || this.fieldRequired());
  readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  readonly descriptionIds = computed(() => [this.describedBy(), this.feedbackId].filter(Boolean).join(' '));
  readonly example = computed(() => this.hourFormat() === '12h' ? this.showSeconds() ? 'hh:mm:ss AM' : 'hh:mm AM' : this.showSeconds() ? 'HH:mm:ss' : 'HH:mm');
  readonly wheels = computed<readonly Wheel[]>(() => {
    const items = (count: number, first = 0) => Array.from({ length: count }, (_, index) => String(index + first).padStart(2, '0'));
    return [{ part: 'hour', label: 'Hours', items: items(this.hourFormat() === '12h' ? 12 : 24, this.hourFormat() === '12h' ? 1 : 0), min: this.hourFormat() === '12h' ? 1 : 0 },
      { part: 'minute', label: 'Minutes', items: items(60), min: 0 },
      ...(this.showSeconds() ? [{ part: 'second' as const, label: 'Seconds', items: items(60), min: 0 }] : []),
      ...(this.hourFormat() === '12h' ? [{ part: 'period' as const, label: 'AM/PM', items: ['AM', 'PM'], min: 0 }] : [])];
  });
  readonly validationMessage = computed(() => {
    if (this.dirtyDraft()) {
      if (!this.draft().trim()) return this.effectiveRequired() ? 'Enter a time.' : '';
      const parts = goodTimeParse(this.draft(), this.hourFormat(), this.showSeconds());
      if (!parts) return `Enter a valid time (${this.example()}).`;
      if (!goodTimeToUtc(this.contextDate(), parts)) return 'This local date or time is invalid or ambiguous because of a clock change.';
    } else if (this.value() !== null && !goodTimeUtcDate(this.value())) return 'Use a valid UTC timestamp ending in Z.';
    else if (this.value() === null && this.effectiveRequired()) return 'Enter a time.';
    return '';
  });
  readonly showError = computed(() => !this.isDisabled() && this.reviewed() && !!this.validationMessage());

  constructor() {
    if (this.browser) {
      this.media = this.document.defaultView?.matchMedia?.('(max-width: 640px), (pointer: coarse)') ?? null;
      const change = () => this.mobile.set(this.media?.matches ?? false);
      change(); this.media?.addEventListener('change', change);
      this.destroyRef.onDestroy(() => this.media?.removeEventListener('change', change));
    }
    this.destroyRef.onDestroy(() => { if (this.frame !== null) clearTimeout(this.frame); });
    effect(() => {
      const value = this.value(), format = this.hourFormat(), seconds = this.showSeconds();
      untracked(() => {
        const presentation = `${format}/${seconds}`;
        if (this.internallyWritten === value && this.renderedFormat === presentation) {
          this.internallyWritten = undefined;
          this.onValidatorChange();
          return;
        }
        this.internallyWritten = undefined;
        this.renderedFormat = presentation;
        const date = goodTimeUtcDate(value);
        this.draft.set(date && this.browser ? goodTimeFormat({ hour: date.getHours(), minute: date.getMinutes(), second: date.getSeconds() }, format, seconds) : '');
        this.dirtyDraft.set(false); this.pickerOpen.set(false);
        this.onValidatorChange();
      });
    });
    effect(() => {
      this.effectiveRequired(); this.date(); const disabled = this.isDisabled(), readonly = this.readonly();
      untracked(() => { this.onValidatorChange(); if (disabled || readonly) this.pickerOpen.set(false); });
    });
  }
  private contextDate(): string { return this.date() || goodTimeLocalDate(goodTimeUtcDate(this.value()) ?? new Date()); }
  setFieldRequired(required: boolean): void { this.fieldRequired.set(required); }
  onInput(text: string): void {
    if (this.isDisabled() || this.readonly()) return;
    this.draft.set(text); this.dirtyDraft.set(true); this.reviewed.set(false); this.onValidatorChange();
  }
  onBlur(): void {
    if (this.pickerOpen()) return;
    this.commit(); this.onTouched();
  }
  onEnter(event: Event): void { event.preventDefault(); this.commit(); }
  onOpenKey(event: Event): void { event.preventDefault(); this.openPicker(); }
  onFieldClick(event: MouseEvent): void {
    if (this.mobile() || (event.target as Element).closest('[data-side="end"]')) this.openPicker();
  }
  private commit(): void {
    if (this.isDisabled() || this.readonly()) return;
    this.reviewed.set(true);
    if (!this.dirtyDraft()) { this.onValidatorChange(); return; }
    const parts = goodTimeParse(this.draft(), this.hourFormat(), this.showSeconds());
    if (!this.draft().trim()) this.update(null);
    else if (parts) {
      const value = goodTimeToUtc(this.contextDate(), parts);
      if (value) this.update(value);
    }
    this.onValidatorChange();
  }
  private update(value: string | null): void {
    this.dirtyDraft.set(false);
    if (value !== this.value()) { this.internallyWritten = value; this.value.set(value); this.onChange(value); }
    const date = goodTimeUtcDate(value);
    this.draft.set(date ? goodTimeFormat({ hour: date.getHours(), minute: date.getMinutes(), second: date.getSeconds() }, this.hourFormat(), this.showSeconds()) : '');
    this.onValidatorChange();
  }
  openPicker(): void {
    if (!this.browser || this.isDisabled() || this.readonly()) return;
    const value = goodTimeUtcDate(this.value()) ?? new Date();
    this.pending.set(goodTimeParse(this.draft(), this.hourFormat(), this.showSeconds()) ?? { hour: value.getHours(), minute: value.getMinutes(), second: this.showSeconds() ? value.getSeconds() : 0 });
    this.pickerError.set(''); this.pickerOpen.set(true);
    if (this.frame !== null) clearTimeout(this.frame);
    this.frame = setTimeout(() => {
      this.frame = null;
      if (!this.pickerOpen()) return;
      for (const wheel of this.wheels()) this.scrollWheel(wheel.part);
      this.wheelElement('hour')?.focus();
    });
  }
  selectedIndex(part: TimeColumn): number {
    const value = this.pending();
    return part === 'period' ? Number(value.hour >= 12) : part === 'hour' && this.hourFormat() === '12h' ? (value.hour % 12 || 12) - 1 : value[part as keyof GoodTimeParts];
  }
  selectIndex(part: TimeColumn, index: number, scroll = false): void {
    if (!this.pickerOpen() || this.isDisabled() || this.readonly()) return;
    const wheel = this.wheels().find(item => item.part === part);
    if (!wheel) return;
    index = (index % wheel.items.length + wheel.items.length) % wheel.items.length;
    this.pending.update(value => part === 'period' ? { ...value, hour: value.hour % 12 + index * 12 }
      : part === 'hour' ? { ...value, hour: this.hourFormat() === '12h' ? (index + 1) % 12 + (value.hour >= 12 ? 12 : 0) : index }
      : { ...value, [part]: index });
    this.pickerError.set('');
    if (scroll) { this.scrollWheel(part); this.wheelElement(part)?.focus({ preventScroll: true }); }
  }
  private wheelElement(part: TimeColumn): HTMLElement | null { return this.host.nativeElement.querySelector(`.good-time-wheel[data-part="${part}"]`); }
  private rowHeight(element: HTMLElement): number { return element.firstElementChild?.getBoundingClientRect().height || 48; }
  private scrollWheel(part: TimeColumn): void {
    const element = this.wheelElement(part);
    if (element) element.scrollTop = this.selectedIndex(part) * this.rowHeight(element);
  }
  onWheelScroll(event: Event, wheel: Wheel): void {
    const element = event.currentTarget as HTMLElement;
    this.selectIndex(wheel.part, Math.max(0, Math.min(wheel.items.length - 1, Math.round(element.scrollTop / this.rowHeight(element)))));
  }
  onWheelKey(event: KeyboardEvent, wheel: Wheel): void {
    let index = this.selectedIndex(wheel.part);
    if (event.key === 'ArrowUp') index++;
    else if (event.key === 'ArrowDown') index--;
    else if (event.key === 'PageUp') index += 5;
    else if (event.key === 'PageDown') index -= 5;
    else if (event.key === 'Home') index = 0;
    else if (event.key === 'End') index = wheel.items.length - 1;
    else return;
    event.preventDefault(); this.selectIndex(wheel.part, index, true);
  }
  applyPicker(): void {
    if (this.isDisabled() || this.readonly()) return;
    const parts = { ...this.pending(), second: this.showSeconds() ? this.pending().second : 0 };
    const value = goodTimeToUtc(this.contextDate(), parts);
    if (!value) { this.pickerError.set('This local date or time is invalid or ambiguous because of a clock change.'); return; }
    this.update(value); this.cancelPicker();
  }
  closePicker(open: boolean): void { if (!open) this.cancelPicker(); }
  cancelPicker(): void {
    this.pickerOpen.set(false); this.onTouched();
    if (this.frame !== null) clearTimeout(this.frame);
    this.frame = setTimeout(() => { this.frame = null; this.host.nativeElement.querySelector('input')?.focus(); });
  }
  validate(control: AbstractControl): ValidationErrors | null {
    if (this.isDisabled()) return null;
    if (control.value != null && !goodTimeUtcDate(control.value)) return { time: true };
    if (this.dirtyDraft() && !this.validationMessage()) return { timePending: true };
    if (this.validationMessage()) return !this.draft().trim() && this.effectiveRequired() ? { required: true } : { time: true };
    return null;
  }
  writeValue(value: unknown): void {
    this.internallyWritten = undefined;
    this.pickerOpen.set(false);
    this.value.set(value == null ? null : typeof value === 'string' ? value : 'invalid');
    const date = goodTimeUtcDate(this.value());
    this.draft.set(date ? goodTimeFormat({ hour: date.getHours(), minute: date.getMinutes(), second: date.getSeconds() }, this.hourFormat(), this.showSeconds()) : '');
    this.dirtyDraft.set(false); this.reviewed.set(false);
  }
  registerOnChange(fn: (value: string | null) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  registerOnValidatorChange(fn: () => void): void { this.onValidatorChange = fn; }
  setDisabledState(disabled: boolean): void { this.formDisabled.set(disabled); }
}
