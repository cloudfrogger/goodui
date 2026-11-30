// Copyright Cloudfrogger, Inc.
import { Component } from '@angular/core';
import { GoodMainViewComponent, GoodTabsComponent, GoodTabComponent, GoodInputComponent,
  GoodParagraphComponent, GoodTableComponent, type GoodTableColumn } from '@cloudfrogger/goodui';

@Component({
  selector: 'app-tab-layout-example', standalone: true,
  imports: [GoodMainViewComponent, GoodTabsComponent, GoodTabComponent, GoodInputComponent,
    GoodParagraphComponent, GoodTableComponent],
  templateUrl: './tab-layout.html',
})
export class TabLayoutExample {
  readonly rows = [{ id: 1, name: 'Example record' }];
  readonly columns: GoodTableColumn<{ id: number; name: string }>[] = [{ accessorKey: 'name', header: 'Name' }];
}
