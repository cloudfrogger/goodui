import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { GoodInputTimeComponent } from '@cloudfrogger/goodui';

@Component({ selector: 'app-time-input-example', standalone: true,
  imports: [GoodInputTimeComponent, ReactiveFormsModule], templateUrl: './time-input.html' })
export class TimeInputExample {
  readonly startsAt = new FormControl<string | null>(null);
  readonly endsAt = new FormControl<string | null>(null);
}
