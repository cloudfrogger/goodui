import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, contentChild, input, booleanAttribute } from '@angular/core';
import { GoodSubnavComponent } from './subnav';
import { GoodEyebrowComponent, GoodHeading1Component, GoodHeadingGroupComponent, GoodSummaryComponent } from './typography';
import { GoodSubnavAction, GoodSubnavItem } from './models';

export type GoodMainViewLayout = 'page' | 'fill' | 'fillpadded';
export type GoodMainViewPadding = 'auto' | 'none';

@Component({
  selector: 'good-main-view',
  standalone: true,
  imports: [GoodSubnavComponent, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template #back><ng-content select="[goodMainViewBack]" /></ng-template>
    @if (headingDensity() !== 'compact' || !hasHeading()) { <div class="good-main-view-back"><ng-container [ngTemplateOutlet]="back" /></div> }
    @if (subnavItems().length) { <good-subnav [items]="subnavItems()" [actions]="subnavActions()" [ariaLabel]="subnavLabel()" /> }
    @if (hasHeading()) {
      <header class="good-main-view-heading">
        @if (headingDensity() === 'compact') { <div class="good-main-view-back"><ng-container [ngTemplateOutlet]="back" /></div> }
        <div class="good-main-view-identity">
        <div class="good-main-view-leading"><ng-content select="[goodMainViewLeading]" /></div>
        <div class="good-main-view-heading-content">
          <ng-content select="good-heading-group" />
          @if (hasDirectHeading()) {
            <div class="good-heading-group">
              <ng-content select="good-eyebrow" />
              <div class="good-heading-group-text">
                <ng-content select="good-heading-1" />
                <ng-content select="good-summary" />
              </div>
            </div>
          }
        </div>
        </div>
        <div class="good-main-view-actions"><ng-content select="[good-main-view-actions]" /></div>
      </header>
    }
    <ng-content select="[goodMainViewToolbar]" />
    <div class="good-main-view-content"><ng-content /></div>
    <footer class="good-main-view-footer"><ng-content select="[goodMainViewFooter]" /></footer>
  `,
  host: { class: 'good-main-view', '[attr.data-layout]': 'layout()', '[attr.data-padding]': 'padding()', '[attr.data-heading-density]': 'headingDensity()', '[attr.data-mobile-full-width]': 'mobileFullWidth()', '[attr.data-compact-actions]': 'compactActions()' },
})
export class GoodMainViewComponent {
  /** Bounded workspace with responsive page insets by default; fill removes those insets. */
  readonly layout = input<GoodMainViewLayout>('fillpadded');
  /** auto follows the layout; none explicitly removes MainView's padding in any layout. */
  readonly padding = input<GoodMainViewPadding>('auto');
  /** Bleed only the workspace to the mobile edges; keep heading and footer insets. */
  readonly mobileFullWidth = input(false, { transform: booleanAttribute });
  /** Keep compact identity actions beside the heading on mobile. */
  readonly compactActions = input(false, { transform: booleanAttribute });
  /** Keep return navigation and identity in one compact header row. */
  readonly headingDensity = input<'default' | 'compact'>('default');
  readonly subnavItems = input<readonly GoodSubnavItem[]>([]);
  readonly subnavActions = input<readonly GoodSubnavAction[]>([]);
  readonly subnavLabel = input('Subnav');
  private readonly heading = contentChild(GoodHeading1Component, { descendants: false });
  private readonly summary = contentChild(GoodSummaryComponent, { descendants: false });
  private readonly eyebrow = contentChild(GoodEyebrowComponent, { descendants: false });
  private readonly headingGroup = contentChild(GoodHeadingGroupComponent, { descendants: false });
  protected readonly hasDirectHeading = computed(() => !!(this.heading() || this.summary() || this.eyebrow()));
  protected readonly hasHeading = computed(() => this.hasDirectHeading() || !!this.headingGroup());
}
