import { Component, signal } from '@angular/core';
import { GoodBadgeComponent, GoodTableComponent, GoodTableCellDirective, GoodTableColumn, GoodTableRowGroup } from '@cloudfrogger/goodui';
interface Record { id: string; title: string; archived: boolean; important: boolean; }
@Component({ selector: 'app-table-groups-example', standalone: true,
  imports: [GoodBadgeComponent, GoodTableComponent, GoodTableCellDirective], templateUrl: './table-groups.html' })
export class TableGroupsExample {
 readonly rows: readonly Record[] = [{ id: 'one', title: 'Current record', archived: false, important: true }, { id: 'two', title: 'Earlier record', archived: true, important: false }];
 readonly columns: GoodTableColumn<Record>[] = [{ accessorKey: 'title', header: 'Title', enableSorting: true }];
 readonly selected = signal<string | null>(null);
 readonly rowId = (row: Record) => row.id;
 readonly group = (row: Record): GoodTableRowGroup => row.archived ? { id: 'archived', label: 'Archived', order: 1 } : { id: 'active', label: 'Active', order: 0 };
 readonly mute = (row: Record) => row.archived;
 readonly emphasize = (row: Record) => row.important;
}
