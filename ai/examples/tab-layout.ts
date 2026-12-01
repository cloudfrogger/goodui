// Copyright Cloudfrogger, Inc.
import { Component, signal } from '@angular/core';
import { GoodButtonComponent, GoodActionGroupComponent, GoodSwitchComponent, GoodMainViewComponent, GoodTabsComponent, GoodTabComponent, GoodInputComponent,
  GoodParagraphComponent, GoodTableComponent, type GoodTableColumn } from '@cloudfrogger/goodui';

@Component({
  selector: 'app-tab-layout-example', standalone: true,
  imports: [GoodButtonComponent, GoodActionGroupComponent, GoodSwitchComponent, GoodMainViewComponent, GoodTabsComponent, GoodTabComponent, GoodInputComponent,
    GoodParagraphComponent, GoodTableComponent],
  templateUrl: './tab-layout.html',
})
export class TabLayoutExample {
  readonly activeTab = signal<string | null>(null);
  readonly alerts = signal(false);
  readonly refreshed = signal(0);
  readonly rows = [{ id: 1, name: 'Example record' }];
  readonly columns: GoodTableColumn<{ id: number; name: string }>[] = [{ accessorKey: 'name', header: 'Name' }];
}
