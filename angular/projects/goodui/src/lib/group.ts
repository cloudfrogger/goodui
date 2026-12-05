import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type GoodGroupAppearance = 'plain' | 'outline' | 'contrast' | 'panel';
export type GoodGroupSpacing = 'default' | 'tight';

/** Light visual grouping for content and forms, without Card chrome. */
@Component({
  selector: 'good-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'good-group', '[attr.data-appearance]': 'appearance()', '[attr.data-spacing]': 'spacing()', '[attr.data-mobile-bleed]': 'mobileBleed()', '[attr.data-emphasis]': 'emphasis()', '[attr.data-show-title]': 'showTitle()' },
  template: `
    <section class="good-group-frame" [attr.aria-labelledby]="title() ? headingId() : null">
      @if (title()) {
        @switch (headingLevel()) {
          @case (3) { <h3 class="good-group-title" [class.good-sr-only]="!showTitle()" [id]="headingId()">{{ title() }}</h3> }
          @case (4) { <h4 class="good-group-title" [class.good-sr-only]="!showTitle()" [id]="headingId()">{{ title() }}</h4> }
          @default { <h2 class="good-group-title" [class.good-sr-only]="!showTitle()" [id]="headingId()">{{ title() }}</h2> }
        }
      }
      <div class="good-group-content"><ng-content /></div>
    </section>
  `,
})
export class GoodGroupComponent {
  private static nextId = 0;
  readonly title = input('');
  /** Optional visual hierarchy; semantic headings remain available to assistive technology. */
  readonly emphasis = input<'default' | 'primary' | 'subtle'>('default');
  readonly showTitle = input(true);
  readonly appearance = input<GoodGroupAppearance>('outline');
  readonly spacing = input<GoodGroupSpacing>('default');
  readonly mobileBleed = input(false);
  readonly headingLevel = input<2 | 3 | 4>(2);
  readonly headingId = input(`good-group-heading-${++GoodGroupComponent.nextId}`);
}

/** Responsive, equal-width row for two or three FormFields. */
@Component({
  selector: 'good-form-row',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'good-form-row', '[attr.data-columns]': 'columns()', '[attr.data-distribution]': 'distribution()', '[attr.data-collapse]': 'collapse()' },
  template: `<ng-content /><div class="good-form-row-actions"><ng-content select="[good-form-row-actions]" /></div>`,
})
export class GoodFormRowComponent {
  readonly columns = input<2 | 3>(2);
  readonly distribution = input<'equal' | 'wide-start' | 'wide-end'>('equal');
  /** Preserve short paired fields, e.g. street/house number, on narrow screens. */
  readonly collapse = input<'auto' | 'narrow' | 'never'>('auto');
}
