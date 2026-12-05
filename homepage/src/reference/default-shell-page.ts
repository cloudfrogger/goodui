import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GoodCodeBlockComponent, GoodEyebrowComponent, GoodHeadingGroupComponent, GoodInlineImageComponent, GoodLinkComponent, GoodMainViewComponent, GoodParagraphComponent, GoodProseComponent, GoodSectionComponent, GoodSummaryComponent, GoodHeading1Component, GoodHeading2Component, GoodTableComponent, GoodTableColumn } from '@cloudfrogger/goodui';

@Component({
  selector: 'showcase-default-shell-page',
  standalone: true,
  imports: [GoodMainViewComponent, GoodSectionComponent, GoodHeadingGroupComponent, GoodEyebrowComponent, GoodSummaryComponent, GoodProseComponent, GoodParagraphComponent, GoodCodeBlockComponent, GoodInlineImageComponent, GoodLinkComponent, GoodHeading1Component, GoodHeading2Component, GoodTableComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './getting-started/default-shell.html',
})
export class DefaultShellPageComponent {
  readonly layoutRows = [
    { layout: 'fillpadded (default)', inset: '32 px; 16 px horizontally on mobile', scroll: 'Primary workspace', purpose: 'A workspace with page spacing' },
    { layout: 'fill', inset: 'None', scroll: 'Primary workspace', purpose: 'A calendar, editor, or pane using the entire area' },
    { layout: 'page', inset: '32 px; 16 px horizontally on mobile', scroll: 'Page', purpose: 'Documents, forms, and long content' },
  ];
  readonly layoutColumns: GoodTableColumn<(typeof this.layoutRows)[number]>[] = [
    { accessorKey: 'layout', header: 'Layout' }, { accessorKey: 'inset', header: 'MainView padding' },
    { accessorKey: 'scroll', header: 'Scroll owner' }, { accessorKey: 'purpose', header: 'Use for' },
  ];
  readonly defaultWorkspaceCode = `<good-main-view>
  <good-calendar [fillHeight]="true" />
</good-main-view>`;
  readonly fillPaddedPageCode = `<good-main-view layout="fillpadded">
  <good-calendar [fillHeight]="true" />
</good-main-view>`;
  readonly structureCode = `<good-app-shell brand="Your app">
  <good-sidebar>
    <good-sidebar-menu-container heading="WORKSPACE">
      <good-sidebar-item label="Overview" icon="dashboard" route="/overview" />
      <!-- Declare more sidebar items here. -->
    </good-sidebar-menu-container>
  </good-sidebar>
  <good-app-header>
    <good-header-menu mobileMode="popup">
      <good-header-menu-item label="Overview" route="/overview" />
      <!-- Declare header navigation here. -->
    </good-header-menu>
    <good-header-actions>
      <good-header-themetoggle />
    </good-header-actions>
  </good-app-header>
  <good-main-view layout="page">
    <good-section>
      <!-- Your page content goes here. -->
    </good-section>
  </good-main-view>
</good-app-shell>`;

  readonly routesCode = `import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'overview', pathMatch: 'full' },
  { path: 'overview', loadComponent: () =>
      import('./overview-page').then(m => m.OverviewPageComponent) },
];`;

  readonly pageCode = `<good-main-view layout="page">
  <good-heading-1>Overview</good-heading-1>
  <good-summary>A quick view of your workspace.</good-summary>
  <good-section>
    <good-prose>
      <good-paragraph>Your page content goes here.</good-paragraph>
    </good-prose>
  </good-section>
</good-main-view>`;

  readonly freePageCode = `<good-main-view layout="page">
  <good-heading-1>Schedule</good-heading-1>
  <good-calendar />
</good-main-view>`;

  readonly pageComponentCode = `import { Component } from '@angular/core';
import {
  GoodMainViewComponent, GoodHeading1Component, GoodSummaryComponent, GoodParagraphComponent,
  GoodProseComponent, GoodSectionComponent,
} from '@cloudfrogger/goodui';

@Component({
  selector: 'app-overview-page',
  standalone: true,
  imports: [GoodMainViewComponent, GoodHeading1Component, GoodSummaryComponent, GoodSectionComponent,
    GoodProseComponent, GoodParagraphComponent],
  templateUrl: './overview-page.html',
})
export class OverviewPageComponent {}`;

  readonly fillComponentCode = `import { Component } from '@angular/core';
import {
  GoodCalendarComponent, GoodMainViewComponent,
} from '@cloudfrogger/goodui';

@Component({
  selector: 'app-calendar-page',
  standalone: true,
  imports: [GoodMainViewComponent, GoodCalendarComponent],
  templateUrl: './calendar-page.html',
})
export class CalendarPageComponent {}`;

  readonly fillPageCode = `<good-main-view layout="fill" padding="none">
  <good-calendar [fillHeight]="true" />
</good-main-view>`;

  readonly fillToolbarCode = `<good-main-view layout="fillpadded">
  <good-action-bar goodMainViewToolbar [groups]="actionGroups"
    (commandSelected)="runCommand($event)">
    <div goodActionBarTools>
      <good-input label="Search items" type="search" [(value)]="query" />
    </div>
  </good-action-bar>
  <good-resizable height="100%">
    <!-- Navigation, list, and preview panes -->
  </good-resizable>
</good-main-view>`;

}
