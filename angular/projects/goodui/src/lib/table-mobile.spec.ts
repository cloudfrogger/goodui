import { afterEach, vi } from 'vitest';
import { Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { GoodTableComponent, GoodTableCellDirective, type GoodTablePagination } from './table';
@Component({ imports: [GoodTableComponent, GoodTableCellDirective], template: `
<good-table [data]="rows()" [columns]="columns" [mobileLayout]="layout()" paginationAppearance="auto"
 [pagination]="pagination()" [getRowId]="id" [groupBy]="group" [mutedRow]="muted" [emphasizeRow]="muted"
 selectable [(selectedRowId)]="selected" rowActionLabel="Open record" (rowActivated)="opened.push($event.id)">
 <ng-template goodTableCell="name" let-row><strong>{{ row.name }}</strong><button (click)="cellClicks = cellClicks + 1">Cell action</button></ng-template>
</good-table>` })
class MobileFixture {
 readonly table = viewChild.required(GoodTableComponent<{id:string;name:string;group:string}>);
 readonly layout = signal<'scroll'|'cards'>('cards');
 readonly selected = signal<string|null>(null);
 readonly rows = signal([{id:'b',name:'Zeta',group:'closed'},{id:'a',name:'Alpha',group:'open'},{id:'c',name:'Beta',group:'open'}]);
 readonly columns = [{accessorKey:'name',header:'Name',enableSorting:true},{accessorKey:'id',header:'Identifier',meta:{mobileHidden:true}}];
 readonly pagination = signal<GoodTablePagination>({mode:'client',pageSize:2});
 readonly id = (r:{id:string})=>r.id;
 readonly group = (r:{group:string})=>({id:r.group,label:r.group,order:r.group==='open'?0:1});
 readonly muted = (r:{group:string})=>r.group==='closed';
 readonly opened:string[]=[];cellClicks=0;
}
function mockViewport(mobile: boolean) {
 const media = new EventTarget() as MediaQueryList;
 Object.defineProperty(media, 'matches', { configurable: true, value: mobile });
 vi.stubGlobal('matchMedia', () => media);
 return media;
}
afterEach(() => vi.unstubAllGlobals());
function setup(mobile = true){const media = mockViewport(mobile);const f=TestBed.createComponent(MobileFixture);f.detectChanges();return {f,host:f.nativeElement as HTMLElement,table:f.componentInstance.table(),media};}
describe('Table mobile records',()=>{
 it('keeps narrow desktop containers as tables and preserves selection and filtering across viewport changes',()=>{
  const {f,host,table,media}=setup(false);
  (table as any).tableWidth.set(450);table.setSearch('Alpha');f.componentInstance.selected.set('a');f.detectChanges();
  expect(host.querySelector('table')).not.toBeNull();expect(host.querySelector('.good-table-cards')).toBeNull();
  Object.defineProperty(media,'matches',{configurable:true,value:true});media.dispatchEvent(new Event('change'));f.detectChanges();
  expect(host.querySelector('table')).toBeNull();expect(host.querySelectorAll('.good-table-record')).toHaveLength(1);
  expect(host.querySelector('.good-table-record')?.getAttribute('data-selected')).toBe('true');
  Object.defineProperty(media,'matches',{configurable:true,value:false});media.dispatchEvent(new Event('change'));f.detectChanges();
  expect(host.querySelector('table')).not.toBeNull();expect(f.componentInstance.selected()).toBe('a');
  expect(table.table.getRowModel().rows).toHaveLength(1);
 });
 it('renders one semantic representation and reuses rich cells, grouping and labeled fields',()=>{
  const {f,host,table}=setup();expect(host.querySelector('table')).toBeNull();expect(host.querySelectorAll('li.good-table-record')).toHaveLength(2);
  expect(host.querySelectorAll('dt')).toHaveLength(2);expect(host.querySelector('dt')?.textContent).toBe('Name');expect(host.querySelectorAll('strong')).toHaveLength(2);
  expect(host.querySelector('.good-table-card-group')?.textContent).toBe('open');
  (table as any).tableWidth.set(900);f.detectChanges();expect(host.querySelector('table')).not.toBeNull();expect(host.querySelector('.good-table-cards')).toBeNull();
 });
 it('keeps sorting, filtering and pagination in the shared model without empty group headings',()=>{
  const {f,host,table}=setup();(host.querySelector('.good-table-card-sorting button') as HTMLButtonElement).click();f.detectChanges();
  expect([...host.querySelectorAll('strong')].map(e=>e.textContent)).toEqual(['Alpha','Beta']);
  table.nextPage();f.detectChanges();expect(host.querySelector('strong')?.textContent).toBe('Zeta');
  const row=host.querySelector('.good-table-record')!;expect(row.getAttribute('data-muted')).toBe('true');expect(row.getAttribute('data-emphasized')).toBe('true');
  table.setSearch('nothing');f.detectChanges();expect(host.querySelector('.good-table-card-group')).toBeNull();expect(host.querySelector('.good-table-empty')).not.toBeNull();
 });
 it('separates selection, nested controls and opening, including muted emphasized rows',()=>{
  const {f,host,table}=setup();table.nextPage();f.detectChanges();
  (host.querySelector('dl button') as HTMLButtonElement).click();f.detectChanges();expect(f.componentInstance.cellClicks).toBe(1);expect(f.componentInstance.selected()).toBeNull();
  (host.querySelector('.good-table-record-select') as HTMLButtonElement).click();f.detectChanges();expect(f.componentInstance.selected()).toBe('b');
  expect(host.querySelector('.good-table-record')?.getAttribute('data-selected')).toBe('true');
  (host.querySelector('good-button button[aria-label="Open record"]') as HTMLButtonElement).click();expect(f.componentInstance.opened).toEqual(['b']);
 });
 it('preserves roving keyboard selection across cards',()=>{
  const {f,host}=setup();const rows=host.querySelectorAll<HTMLElement>('.good-table-record');rows[0].dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));
  rows[1].dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));f.detectChanges();expect(f.componentInstance.selected()).toBe('c');
 });
 it('does not infer totals or group completeness in cursor mode',()=>{
  const {f,host}=setup();f.componentInstance.pagination.set({mode:'cursor',pageSize:10,hasNextPage:false});f.detectChanges();
  expect(host.querySelector('.good-table-page-summary')?.textContent).toBe('3 loaded');expect(host.querySelector('.good-table-current-page')?.textContent?.trim()).toBe('1');
  expect(host.querySelectorAll('.good-table-record')).toHaveLength(3);
 });
 it('keeps the existing native table when mobile cards are not enabled',()=>{
  const {f,host}=setup();f.componentInstance.layout.set('scroll');f.detectChanges();expect(host.querySelector('table')).not.toBeNull();expect(host.querySelector('.good-table-cards')).toBeNull();
 });
});
