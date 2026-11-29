import { Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { GoodBadgeComponent } from './badge';
import { GoodTableComponent, GoodTableCellDirective, GoodTableRowGroup } from './table';

interface Record { id: string; name: string; group: 'open' | 'closed'; muted: boolean; emphasized: boolean; }
const records: Record[] = [
  { id: 'c2', name: 'Closed Zeta', group: 'closed', muted: true, emphasized: false },
  { id: 'o2', name: 'Open Zeta', group: 'open', muted: false, emphasized: false },
  { id: 'c1', name: 'Closed Alpha', group: 'closed', muted: true, emphasized: true },
  { id: 'o1', name: 'Open Alpha', group: 'open', muted: false, emphasized: true },
  { id: 'c3', name: 'Closed Only', group: 'closed', muted: true, emphasized: false },
];
@Component({ imports: [GoodTableComponent, GoodTableCellDirective, GoodBadgeComponent],
 template: `<good-table label="Grouped records" [data]="rows()" [columns]="columns" [groupBy]="grouped() ? group : null"
   [pagination]="pagination()" [getRowId]="rowId" [mutedRow]="mute" [emphasizeRow]="emphasize" selectable
   [(selectedRowId)]="selected" (request)="requests.push($event)" (rowSelected)="chosen.push($event.id)">
   <ng-template goodTableCell="name" let-row><span>{{ row.name }}</span>@if (row.emphasized) { <good-badge label="marked" /> }</ng-template>
 </good-table>` })
class GroupFixture {
 readonly table = viewChild.required(GoodTableComponent<Record>);
 readonly rows = signal(records);
 readonly grouped = signal(true);
 readonly selected = signal<string | null>(null);
 readonly pagination = signal<any>(null);
 readonly requests: unknown[] = [];
 readonly chosen: string[] = [];
 readonly columns = [{ accessorKey: 'name', header: 'Name', enableSorting: true }, { accessorKey: 'id', header: 'Identifier' }];
 readonly rowId = (row: Record) => row.id;
 readonly mute = (row: Record) => row.muted;
 readonly emphasize = (row: Record) => row.emphasized;
 readonly group = (row: Record): GoodTableRowGroup => ({ id: row.group, label: row.group === 'open' ? 'Open' : 'Closed', order: row.group === 'open' ? 0 : 1 });
}
function setup() { const f = TestBed.createComponent(GroupFixture); f.detectChanges(); return { f, host: f.nativeElement as HTMLElement, table: f.componentInstance.table() }; }
const names = (host: HTMLElement) => [...host.querySelectorAll('tbody tr[data-row-id] td:first-child > span')].map(cell => cell.textContent);
const groups = (host: HTMLElement) => [...host.querySelectorAll('th[scope="rowgroup"]')].map(cell => cell.textContent?.trim());

describe('Table row groups and muted rows', () => {
 it('uses semantic rowgroups spanning only visible columns, preserves templates, and omits groups when disabled', () => {
  const { f, host, table } = setup();
  expect(groups(host)).toEqual(['Open', 'Closed']);
  expect(host.querySelectorAll('tbody[aria-labelledby]').length).toBe(2);
  expect(host.querySelectorAll('good-badge').length).toBe(2);
  for (const header of host.querySelectorAll('th[scope="rowgroup"]')) expect(header.getAttribute('colspan')).toBe('2');
  table.columnVisibility.set({ id: false, name: true }); f.detectChanges();
  for (const header of host.querySelectorAll('th[scope="rowgroup"]')) expect(header.getAttribute('colspan')).toBe('1');
  f.componentInstance.grouped.set(false); f.detectChanges();
  expect(groups(host)).toEqual([]); expect(host.querySelectorAll('tbody').length).toBe(1);
  expect(names(host)).toEqual(records.map(row => row.name));
  expect(host.querySelector('tr[data-row-id="c1"]')?.getAttribute('data-muted')).toBe('true');
  expect(host.querySelector('tr[data-row-id="c1"]')?.getAttribute('data-emphasized')).toBe('true');
  expect(host.querySelector('tr[data-row-id="o2"]')?.hasAttribute('data-muted')).toBe(false);
 });
 it('keeps group order stable and sorts only within each group before client pagination', () => {
  const { f, host, table } = setup();
  f.componentInstance.pagination.set({ mode: 'client', pageSize: 2 }); f.detectChanges();
  table.table.setSorting([{ id: 'name', desc: false }]); f.detectChanges();
  expect(groups(host)).toEqual(['Open']); expect(names(host)).toEqual(['Open Alpha', 'Open Zeta']);
  table.nextPage(); f.detectChanges();
  expect(groups(host)).toEqual(['Closed']); expect(names(host)).toEqual(['Closed Alpha', 'Closed Only']);
  table.nextPage(); f.detectChanges(); expect(names(host)).toEqual(['Closed Zeta']);
  table.table.setSorting([{ id: 'name', desc: true }]); f.detectChanges();
  expect(table.pageState().pageIndex).toBe(0); expect(names(host)).toEqual(['Open Zeta', 'Open Alpha']);
  table.nextPage(); f.detectChanges(); expect(names(host)).toEqual(['Closed Zeta', 'Closed Only']);
 });
 it('filters away empty groups and renders the existing empty state with no orphan headings', () => {
  const { f, host, table } = setup();
  table.setSearch('Only'); f.detectChanges(); expect(groups(host)).toEqual(['Closed']); expect(names(host)).toEqual(['Closed Only']);
  table.setSearch('absent'); f.detectChanges(); expect(groups(host)).toEqual([]); expect(host.querySelector('.good-table-empty')).not.toBeNull();
  table.setSearch('Zeta'); f.detectChanges(); expect(groups(host)).toEqual(['Open', 'Closed']); expect(names(host)).toEqual(['Open Zeta', 'Closed Zeta']);
 });
 it('groups only the supplied server page and cursor data, without inventing absent groups', () => {
  const { f, host, table } = setup();
  for (const mode of ['pages', 'cursor']) {
   f.componentInstance.pagination.set(mode === 'pages' ? { mode, pageSize: 2, totalRows: 1000 } : { mode, pageSize: 2, hasNextPage: true, nextCursor: 'opaque-next' });
   f.componentInstance.rows.set([records[0], records[1]]); f.detectChanges();
   expect(groups(host)).toEqual(['Open', 'Closed']); expect(names(host)).toEqual(['Open Zeta', 'Closed Zeta']);
   table.nextPage(); f.detectChanges(); expect(f.componentInstance.requests.length).toBeGreaterThan(0);
   f.componentInstance.rows.set([records[2]]); f.detectChanges(); expect(groups(host)).toEqual(['Closed']); expect(names(host)).toEqual(['Closed Alpha']);
   table.setSearch('absent'); f.detectChanges(); expect(names(host)).toEqual(['Closed Alpha']); // Manual filtering belongs to the server.
   f.componentInstance.rows.set([]); f.detectChanges(); expect(groups(host)).toEqual([]);
  }
 });
 it('combines muted, emphasized, and selected states and moves keyboard focus across group headings', () => {
  const { f, host } = setup();
  const open = host.querySelector('tr[data-row-id="o1"]') as HTMLTableRowElement;
  open.focus(); open.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })); f.detectChanges();
  expect((document.activeElement as HTMLElement).dataset['rowId']).toBe('c2');
  const closed = host.querySelector('tr[data-row-id="c1"]') as HTMLTableRowElement;
  closed.click(); f.detectChanges();
  expect(closed.dataset['muted']).toBe('true'); expect(closed.dataset['emphasized']).toBe('true'); expect(closed.dataset['selected']).toBe('true');
  expect(closed.getAttribute('aria-selected')).toBe('true'); expect(f.componentInstance.chosen).toEqual(['c1']);
  (host.querySelector('th[scope="rowgroup"]') as HTMLElement).click(); f.detectChanges(); expect(f.componentInstance.chosen).toEqual(['c1']);
  closed.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true })); f.detectChanges();
  expect((document.activeElement as HTMLElement).dataset['rowId']).toBe('o2');
 });
 it('uses first-supplied group order when order is omitted, independent of a column sort', () => {
  const { f } = setup();
  const direct = TestBed.createComponent(GoodTableComponent<Record>);
  direct.componentRef.setInput('data', records); direct.componentRef.setInput('columns', f.componentInstance.columns);
  direct.componentRef.setInput('groupBy', (row: Record) => ({ id: row.group, label: row.group })); direct.detectChanges();
  direct.componentInstance.table.setSorting([{ id: 'name', desc: false }]); direct.detectChanges();
  expect(groups(direct.nativeElement)).toEqual(['closed', 'open']);
  direct.destroy();
 });
});
