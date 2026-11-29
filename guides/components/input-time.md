# Time input

`good-input-time` displays and edits a time in the browser's local time zone while its value remains a UTC ISO timestamp ending in `Z`. It uses the existing Input shell, three sizes, labels, errors, and Angular Forms contracts. The default is a 24-hour clock without seconds.

```ts
import { signal } from '@angular/core';
import { GoodInputTimeComponent } from '@cloudfrogger/goodui';

readonly startsAt = signal<string | null>('2026-11-30T08:30:00.000Z');
```

```html
<good-input-time label="Start time" [showLabel]="true" date="2026-11-30"
  [(value)]="startsAt" />
<good-input-time label="End time" hourFormat="12h" [showSeconds]="true" />
```

Add `GoodInputTimeComponent` to the standalone component's imports. `null` represents an empty field. Supply `date` as the associated **browser-local** `YYYY-MM-DD` when editing an appointment: UTC conversion depends on the date and its daylight-saving offset. If omitted, edits use the existing value's browser-local date, or today's browser-local date for an empty field. Changing `date` changes the context for the next edit; it does not silently rewrite an existing timestamp. The UTC date can differ from the visible local date.

| Input | Default | Purpose |
| --- | --- | --- |
| `value` / `(valueChange)` | `null` | UTC timestamp including seconds and a trailing `Z`; emitted edits use `toISOString()`. |
| `date` | empty | Local calendar date for edits; fallback described above. |
| `hourFormat` | `24h` | `24h` shows `HH:mm`; `12h` shows `hh:mm AM/PM`. This is independent of browser locale. |
| `showSeconds` | `false` | Adds seconds to text entry and a seconds wheel. |
| `size` | `default` | `small`, `default`, or `large`, matching Input. |
| `label`, `showLabel` | `Time`, `false` | Accessible name and optional visible label. |
| `required`, `disabled`, `readonly`, `error` | `false` | Standard form states; disabled and readonly fields cannot open or apply the picker. |
| `name`, `inputId`, `describedBy`, `placeholder` | empty | Native field metadata and associated descriptions. |
| `pickerLabel` | `Choose time` | Modal title. |

Desktop text entry accepts one or two hour digits and two minute digits; seconds require two digits when enabled. AM/PM is required in 12-hour mode and is case-insensitive. Enter or blur commits valid text and formats it. Invalid drafts remain visible and invalidate Angular Forms without emitting an invalid UTC value. Empty text commits `null`. A loaded timestamp retains its seconds and fractional precision until the user edits it; a new edit with seconds off writes zero seconds.

On small screens (640 px or less) or coarse-pointer devices, clicking the field opens a modal with scroll-snap spinner wheels for hours, minutes, optional seconds, and optional AM/PM. The field suppresses the software text keyboard. The current choice is centered; swipe, click a row, or use the focused spinbutton's Up/Down, Page Up/Down, Home, and End keys. Apply commits the pending choice. Cancel, Escape, close, and backdrop dismissal leave the value unchanged and restore field focus. Desktop users can open the same picker with Arrow Down or by clicking the clock icon. The existing GoodUI Modal owns focus trapping and page scroll locking.

Local times that do not exist or occur twice during a clock change are rejected rather than silently shifted or assigned an arbitrary offset. UTC values loaded from the backend remain displayable even during the repeated hour; leaving an unchanged field preserves that exact instant. A changed ambiguous local time needs the application to resolve its intended occurrence explicitly through its date/time workflow.

## Angular Forms

```ts
readonly startsAt = new FormControl<string | null>(null);
```

```html
<good-input-time label="Start time" [showLabel]="true" date="2026-11-30"
  [required]="true" [formControl]="startsAt" />
```

Use either the model or Angular Forms as the value source. While a draft is uncommitted, `timePending` keeps the form from saving a stale timestamp; commit with Enter or blur. The component supplies `required`, `time`, and `timePending` validation errors and supports disabled state, touched state, and required markers inherited from FormField. Persist the UTC control value directly; do not append `Z` to a local clock string or apply a second offset conversion.

`GoodTimeFormat`, `GoodTimeParts`, `goodTimeParse`, `goodTimeFormat`, `goodTimeToUtc`, `goodTimeUtcDate`, and `goodTimeLocalDate` are exported for application date/time workflows. These helpers use the executing environment's local zone; perform browser-local UI conversion in the browser.

## Design mapping

`goodui.input-time` is pending live Penpot publication because the MCP plugin is disconnected. It is mapped to `good-input-time` through [input-time-contract.json](../../design/input-time-contract.json), with no invented library IDs. The implementation composes Input, Clock, Modal, Alert, and Button and reuses existing control sizes, shared radii, spacing, selected surfaces, and typography in both themes. The internal spinner belongs to `good-input-time`, not another public selector.

For existing plain-text clock fields, follow [the TimeInput migration guide](../migrations/time-input.md).
