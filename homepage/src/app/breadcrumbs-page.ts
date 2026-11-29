import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { GoodBreadcrumbItem, GoodBreadcrumbsComponent, GoodButtonComponent, GoodMainViewComponent, LucideHouse, GoodHeading1Component, GoodSummaryComponent } from '@cloudfrogger/goodui';

@Component({
  selector: 'showcase-breadcrumbs-page',
  standalone: true,
  imports: [GoodMainViewComponent, GoodBreadcrumbsComponent, GoodButtonComponent, GoodHeading1Component, GoodSummaryComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <good-main-view layout="page">
  <good-heading-1>Breadcrumbs</good-heading-1>
  <good-summary>Wayfinding for nested pages</good-summary>
      <section class="showcase-section">
        <div class="showcase-section-heading"><h2>Path and separator</h2><p>Earlier levels are links. The current page is announced to assistive technology.</p></div>
        <div class="showcase-breadcrumb-examples">
          <good-breadcrumbs [items]="shortPath" />
          <good-breadcrumbs [items]="shortPath" [homeIcon]="homeIcon" />
          <good-breadcrumbs [items]="shortPath" separator="/" />
        </div>
      </section>
      <section class="showcase-section">
        <div class="showcase-section-heading"><h2>Long paths</h2><p>Open the ellipsis to reach hidden ancestors. The first level and the end of the path stay visible.</p></div>
        <div class="showcase-dropdown-row">
          <good-button variant="outline" size="small" (click)="maxItems.set(3)">3 items</good-button>
          <good-button variant="outline" size="small" (click)="maxItems.set(4)">4 items</good-button>
          <good-button variant="outline" size="small" (click)="maxItems.set(6)">Show all</good-button>
        </div>
        <div class="showcase-breadcrumb-examples">
          <good-breadcrumbs [items]="longPath" [homeIcon]="homeIcon" [maxItems]="maxItems()" />
          <good-breadcrumbs [items]="longPath" [maxItems]="maxItems()" [card]="true" />
          <good-breadcrumbs [items]="longPath" [maxItems]="maxItems()" separator="/" [card]="true" />
        </div>
      </section>
    </good-main-view>
  `,
})
export class BreadcrumbsPageComponent {
  readonly homeIcon = LucideHouse;
  readonly maxItems = signal(4);
  readonly shortPath: readonly GoodBreadcrumbItem[] = [
    { label: 'Home', route: '/dashboard' }, { label: 'Account', route: '/account/home/get-started' }, { label: 'Settings' },
  ];
  readonly longPath: readonly GoodBreadcrumbItem[] = [
    { label: 'Home', route: '/dashboard' },
    { label: 'Account', route: '/account/home/get-started' },
    { label: 'Billing', route: '/account/billing' },
    { label: 'Plans', route: '/account/billing/plans' },
    { label: 'Enterprise', route: '/account/billing/enterprise' },
    { label: 'Details' },
  ];
}
