import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  GoodInputTimeComponent, GoodMainViewComponent, GoodHeading1Component, GoodHeading2Component, GoodSummaryComponent,
  GoodSectionComponent, GoodProseComponent, GoodParagraphComponent, GoodFormRowComponent, GoodCodeBlockComponent,
  GoodButtonComponent, GoodAlertComponent,
} from '@cloudfrogger/goodui';

@Component({
  selector: 'showcase-time-inputs-page', standalone: true,
  imports: [ReactiveFormsModule, GoodInputTimeComponent, GoodMainViewComponent, GoodHeading1Component, GoodHeading2Component,
    GoodSummaryComponent, GoodSectionComponent, GoodProseComponent, GoodParagraphComponent, GoodFormRowComponent,
    GoodCodeBlockComponent, GoodButtonComponent, GoodAlertComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './time-inputs-page.html',
})
export class TimeInputsPageComponent {
  readonly localZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  readonly time = signal<string | null>('2026-11-30T08:30:00.000Z');
  readonly time12 = signal<string | null>('2026-11-30T17:45:00.000Z');
  readonly precise = signal<string | null>('2026-11-30T08:30:25.000Z');
  readonly requiredTime = new FormControl<string | null>(null);
  readonly submitted = signal(false);
  readonly utc = () => JSON.stringify(this.time());
  readonly example = `<good-input-time label="Start time" [showLabel]="true" date="2026-11-30"
  [(value)]="startsAt" />
<good-input-time label="End time" [showLabel]="true" date="2026-11-30"
  hourFormat="12h" [showSeconds]="true" [(value)]="endsAt" />`;
  readonly source = `import { signal } from '@angular/core';
import { GoodInputTimeComponent } from '@cloudfrogger/goodui';

// Add GoodInputTimeComponent to your standalone imports.
readonly startsAt = signal<string | null>('2026-11-30T08:30:00.000Z');
readonly endsAt = signal<string | null>(null);
// Send the emitted UTC timestamp directly to your API.`;
  readonly forms = `readonly startsAt = new FormControl<string | null>(null);

<good-input-time label="Start time" [showLabel]="true" date="2026-11-30"
  [required]="true" [formControl]="startsAt" />`;
}
