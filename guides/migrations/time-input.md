# Replace plain clock fields with TimeInput

Use `good-input-time` instead of `good-input` when a field represents an appointment time. The model is a UTC ISO timestamp or `null`, rather than a local `HH:mm` string. Supply the associated browser-local date when constructing a new appointment.

```html
<good-input-time label="Start time" [showLabel]="true" [date]="appointmentDate()"
  [(value)]="startsAt" />
```

Keep existing backend UTC timestamps as the value. Do not append `Z` to a local clock or subtract the browser offset a second time. If the old model only contains a clock, parse it with `goodTimeParse` and resolve it with `goodTimeToUtc(localDate, parts)`; a `null` result needs correction rather than silent rollover. Keep the date and time workflow consistent when the date changes.

The default is 24-hour display without seconds. Use `hourFormat="12h"` for AM/PM and `[showSeconds]="true"` for seconds. In Angular Forms, use `FormControl<string | null>` and honor the control's `required`, `time`, and `timePending` validation errors before saving. Read-only and disabled controls cannot change their values.

TimeInput uses a content-height mobile modal. Other existing Modals retain their viewport overlay by default; regular dialogs may optionally set `mobilePresentation="dialog"`. This is an additive setting and does not require changes to existing Modals.
