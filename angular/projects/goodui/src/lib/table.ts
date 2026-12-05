import {GoodModalComponent,GoodModalHeaderComponent,GoodModalFooterComponent} from './modal';
import {GoodCheckboxComponent} from './checkbox';
import {formatGoodTableValue,goodTableValueEmpty,GoodTableValueOptions,goodTableColumnBounds,goodTableColumnKey} from './table-values';
import { GoodTranslatePipe, GoodLocaleService } from './locale';
import { NgTemplateOutlet } from '@angular/common';
import { AfterViewInit, ChangeDetectionStrategy, Component, DestroyRef, Directive, ElementRef, TemplateRef, booleanAttribute, computed, contentChild, contentChildren, effect, inject, input, model, output, signal, untracked, viewChild } from '@angular/core';
import { LucideArrowDown, LucideArrowDownUp, LucideArrowUp, LucideChevronLeft, LucideChevronRight, LucideGripVertical, LucideSearch, LucideSearchX } from '@lucide/angular';
import { FlexRender, ColumnDef, Column, Row, RowData, SortingState, PaginationState, injectTable, tableFeatures,
  rowSortingFeature, createSortedRowModel, sortFn_alphanumeric, sortFn_text, sortFn_datetime,
  columnFilteringFeature, globalFilteringFeature, createFilteredRowModel, filterFn_includesString,
  rowPaginationFeature, createPaginatedRowModel, columnOrderingFeature, columnVisibilityFeature } from '@tanstack/angular-table';
import { GoodButtonComponent } from './button';
import { GoodInputComponent } from './input';

const goodTableFeatures = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text, datetime: sortFn_datetime },
  columnFilteringFeature,
  globalFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  filterFns: { includesString: filterFn_includesString },
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
  columnOrderingFeature,
  columnVisibilityFeature,
  columnMeta: {} as GoodTableColumnMeta,
});

/** Application-defined identity and label; order defaults to 0, with first-seen ties. */
export interface GoodTableRowGroup { id: string; label: string; order?: number; }

let nextTableId = 0;

export type GoodTableStyle = 'default' | 'bordered' | 'striped' | 'compact';
export type GoodTableColumnBreakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type GoodTableColumn<TData extends RowData> = ColumnDef<typeof goodTableFeatures, TData>;

export interface GoodTableColumnMeta extends GoodTableValueOptions {
  width?:number;minWidth?:number;maxWidth?:number;
  align?: 'start' | 'center' | 'end';
  noWrap?: boolean;
  /** Optional plain-text label in mobile cards; defaults to a string header or column ID. */
  mobileLabel?: string;
  /** Omit auxiliary columns from cards without changing desktop column visibility. */
  mobileHidden?: boolean;
  /** Optional omission of absent values in mobile records; zero and false remain visible. */
  mobileHideEmpty?:boolean;
  /** Optional card field treatment; leading is intended for a compact icon or marker. */
  mobileRole?: 'leading' | 'primary' | 'detail' | 'actions';
  /** Minimum table width tier for this column; omitted columns are visible from xs. */
  visibleFrom?: GoodTableColumnBreakpoint;
  [key: string]: unknown;
}

export interface GoodTableCellContext<TData> {
  $implicit: TData;
  value: unknown;
}

/** Project an Angular template into a column by its stable column ID. */
@Directive({ selector: 'ng-template[goodTableCell]', standalone: true })
export class GoodTableCellDirective<TData = any> {
  readonly goodTableCell = input.required<string>();
  readonly template = inject<TemplateRef<GoodTableCellContext<TData>>>(TemplateRef);

  static ngTemplateContextGuard<TData>(
    _directive: GoodTableCellDirective<TData>, context: unknown,
  ): context is GoodTableCellContext<TData> { return true; }
}

/** Custom empty content rendered outside the horizontal data scroller. */
@Directive({ selector: 'ng-template[goodTableEmpty]', standalone: true })
export class GoodTableEmptyDirective {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

const tableColumnMinWidth: Record<GoodTableColumnBreakpoint, number> = {
  xs: 0, sm: 480, md: 700, lg: 960, xl: 1280,
};

interface GoodTablePageBase {
  pageSize: number;
  pageSizeOptions?: readonly number[];
  maxPageSize?: number;
}

export type GoodTablePagination =
  | (GoodTablePageBase & { mode: 'client' })
  | (GoodTablePageBase & { mode: 'pages'; totalRows: number })
  | (GoodTablePageBase & { mode: 'cursor'; nextCursor?: string | null; hasNextPage: boolean; initialCursor?: string | null });

export interface GoodTableRequest {
  pagination: { mode: 'none' | 'client' | 'pages' | 'cursor'; pageIndex: number; pageSize: number; cursor?: string | null };
  sorting: SortingState;
  search: string;
}

@Component({
  selector: 'good-table,good-advanced-table',
  standalone: true,
  imports: [GoodModalComponent,GoodModalHeaderComponent,GoodModalFooterComponent,GoodCheckboxComponent,GoodTranslatePipe,FlexRender, NgTemplateOutlet, GoodButtonComponent, GoodInputComponent, LucideArrowDown, LucideArrowDownUp,
    LucideArrowUp, LucideGripVertical, LucideSearchX],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'good-table', '[attr.data-mobile-layout]': 'cardsActive() ? mobileLayout() : null', '[attr.data-fill-height]': 'fillHeight() ? "true" : null', '[attr.data-column-dragging]': 'dragSourceId() ? "true" : null', '[attr.data-responsive-columns]': 'hasResponsiveColumns() ? "true" : null', '[attr.data-resizable-columns]':'resizableColumns()' },
  template: `
    <ng-content select="ng-template[goodTableCell]" />
    <ng-template #builtInEmptyState>
      @if (loading()) { <span class="good-table-loading-indicator" aria-hidden="true"></span><span>{{'Loading records...' | goodT}}</span> }
      @else { <svg lucideSearchX [size]="24" aria-hidden="true"></svg><strong>{{(emptyMessage()) | goodT}}</strong> }
    </ng-template>
    <div #frame class="good-table-frame" [attr.data-style]="tableStyle() ?? style()" [attr.data-frame]="frameAppearance()" [attr.data-density]="density() ?? ((tableStyle() ?? style()) === 'compact' ? 'compact' : 'default')" [attr.aria-busy]="loading() ? 'true' : null">
      <div class="good-table-heading">
        @if (title()) { <h2 class="good-table-title">{{(title()) | goodT}}</h2> }
        @if (searchable()) {
          <div class="good-table-toolbar">
            <good-input [label]="'Search records' | goodT" type="search" size="small" [startIcon]="searchIcon" [placeholder]="searchPlaceholder()"
              [value]="search()" (valueChange)="setSearch($event)" />
          </div>
        }
        <div class="good-table-heading-actions"><ng-content select="[goodTableActions]" />@if(columnChooser()){<good-button size="small" variant="outline" (click)="openColumnChooser()">{{'Spalten' | goodT}}</good-button>}</div>
      </div>
      @if (table.getRowModel().rows.length || loading() || !emptyContent()) {
      @if (cardsActive()) {
        @if(showMobileSorting()){<div class="good-table-card-sorting" [aria-label]="'Sort records' | goodT">
          @for (column of table.getVisibleLeafColumns(); track column.id) {
            @if (column.getCanSort() && !columnMeta(column).mobileHidden) {
              <button type="button" [attr.aria-label]="sortLabel(column)" (click)="column.toggleSorting()">
                {{ cardLabel(column) | goodT }} <span aria-hidden="true">{{(column.getIsSorted() === 'asc' ? '↑' : column.getIsSorted() === 'desc' ? '↓' : '↕') | goodT}}</span>
              </button>
            }
          }
        </div>}
        <div class="good-table-card-scroll" role="region" tabindex="0" [attr.aria-label]="(label() | goodT)+('. Scroll for more records when needed.' | goodT)">
          @for (section of rowSections(); track section.id) {
            @if (section.group; as group) { <h3 class="good-table-card-group">{{ group.label }}</h3> }
            <ul class="good-table-cards" [attr.aria-label]="(section.group?.label || label()) | goodT">
              @for (row of section.rows; track row.id) {
                <li class="good-table-record" [attr.data-row-id]="selectable() ? row.id : null"
                  [attr.data-selected]="selectable() && selectedRowId() === row.id ? 'true' : null"
                  [attr.data-muted]="mutedRow()(row.original) ? 'true' : null"
                  [attr.data-emphasized]="emphasizeRow()(row.original) ? 'true' : null"
                  [attr.tabindex]="selectable() ? (row.id === activeRowId() ? 0 : -1) : null"
                  (click)="onRowClick($event, row.id, row.original)" (focus)="onRowFocus($event, row.id)"
                  (keydown)="onRowKeydown($event, row.id, row.original)">
                  @if (emphasisLabel() && emphasizeRow()(row.original)) { <span class="good-sr-only">{{ emphasisLabel() }}. </span> }
                  <dl>
                    @for (cell of row.getVisibleCells(); track cell.id) {
                      @if (cardCellVisible(cell.column,cell.getValue())) {
                        <div class="good-table-card-field" [attr.data-role]="columnMeta(cell.column).mobileRole || null" [style.grid-row]="columnMeta(cell.column).mobileRole === 'leading' ? '1 / span ' + cardFieldCount(row) : null">
                          <dt>{{ cardLabel(cell.column) }}</dt>
                          <dd>
                            @if (cellTemplate(cell.column.id); as customCell) {
                              <ng-container [ngTemplateOutlet]="customCell.template" [ngTemplateOutletContext]="{ $implicit: row.original, value: cell.getValue() }" />
                            } @else if(columnMeta(cell.column).format){ {{ formatCell(cell.getValue(),columnMeta(cell.column)) }} } @else { <ng-container *flexRenderCell="cell; let rendered">{{ rendered }}</ng-container> }
                          </dd>
                        </div>
                      }
                    }
                  </dl>
                  @if (selectable()) { <button class="good-table-record-select" type="button" [attr.aria-pressed]="selectedRowId() === row.id" (click)="selectCard(row.id, row.original)">{{(selectedRowId() === row.id ? 'Selected' : 'Select record') | goodT}}</button> }
                  @if (rowActionLabel()) { <good-button variant="ghost" size="small" [ariaLabel]="rowActionLabel()" [icon]="nextIcon" [iconOnly]="true" (click)="rowActivated.emit(row.original)" /> }
                </li>
              }
            </ul>
          }
          @if (!table.getRowModel().rows.length) { <div class="good-table-empty" role="status"><ng-container [ngTemplateOutlet]="builtInEmptyState" /></div> }
        </div>
      } @else {
      <div class="good-table-scroll" role="region" tabindex="0"
        [attr.aria-label]="(label() | goodT)+' '+((fillHeight() ? 'table. Scroll for more rows or columns when needed.' : 'table. Scroll horizontally for more columns when needed.') | goodT)">
        <table [attr.aria-label]="(label()) | goodT" [style.min-width.px]="resizableColumns() ? minimumTableWidth() : null">
          <colgroup>@for(column of table.getVisibleLeafColumns();track column.id){<col [style.width.px]="columnWidth(column)" /> }@if(rowActionLabel()){<col style="width:44px" />}</colgroup>
          <thead [attr.data-reorderable]="reorderable()">
            @for (headerGroup of table.getHeaderGroups(); track headerGroup.id) {
              <tr>
                @for (header of headerGroup.headers; track header.id) {
                  <th [attr.scope]="header.subHeaders.length ? 'colgroup' : 'col'" [attr.colspan]="header.colSpan" [attr.data-align]="columnMeta(header.column).align || null"
                    [attr.data-column-id]="header.subHeaders.length ? null : header.column.id"
                    [attr.data-drop-target]="dragTargetId() === header.column.id ? 'true' : null"
                    [attr.data-drag-source]="dragSourceId() === header.column.id ? 'true' : null"
                    [attr.aria-sort]="header.column.getCanSort() ? ariaSort(header.column) : null">
                    @if (!header.isPlaceholder) {
                      <span class="good-table-header-content">
                        @if (header.column.getCanSort()) {
                          <button class="good-table-sort" type="button" (click)="header.column.toggleSorting()"
                            [attr.aria-label]="sortLabel(header.column)">
                            <span *flexRenderHeader="header; let rendered">{{ rendered | goodT }}</span>
                            @switch (header.column.getIsSorted()) {
                              @case ('asc') { <svg lucideArrowUp [size]="14" aria-hidden="true"></svg> }
                              @case ('desc') { <svg lucideArrowDown [size]="14" aria-hidden="true"></svg> }
                              @default { <svg lucideArrowDownUp [size]="14" aria-hidden="true"></svg> }
                            }
                          </button>
                        } @else {
                          <span class="good-table-header-label"><ng-container *flexRenderHeader="header; let rendered">{{ rendered | goodT }}</ng-container></span>
                        }
                        @if (reorderable() && !header.subHeaders.length) {
                          <button class="good-table-column-grip" type="button"
                            [attr.aria-label]="moveColumnLabel(header.column.id)"
                            [attr.title]="moveColumnLabel(header.column.id)"
                            (pointerdown)="onColumnPointerDown($event, header.column.id)"
                            (pointermove)="onColumnPointerMove($event)"
                            (pointerup)="onColumnPointerUp($event)"
                            (pointercancel)="cancelColumnDrag()"
                            (keydown)="onColumnGripKeydown($event, header.column.id)">
                            <svg lucideGripVertical [size]="16" aria-hidden="true"></svg>
                          </button>
                        }
                      </span>
                      @if(resizableColumns() && !header.subHeaders.length){<button class="good-table-column-resize" type="button" role="separator" aria-orientation="vertical"
                        [attr.aria-label]="localeService.t('Spaltenbreite ändern: {column}',{column:localeService.t(cardLabel(header.column))})" [attr.aria-valuenow]="columnWidth(header.column) || 160" [attr.aria-valuemin]="columnBounds(header.column).min" [attr.aria-valuemax]="columnBounds(header.column).max"
                        (pointerdown)="startColumnResize($event,header.column)" (pointermove)="moveColumnResize($event)" (pointerup)="endColumnResize($event)" (pointercancel)="endColumnResize($event)" (lostpointercapture)="resizeDrag=undefined" (keydown)="resizeColumnKey($event,header.column)"></button>}
                    }
                  </th>
                }
                @if (rowActionLabel()) { <th scope="col"><span class="good-sr-only">{{ rowActionLabel() }}</span></th> }
              </tr>
            }
          </thead>
          @for (section of rowSections(); track section.id) {
          <tbody [attr.data-group-id]="section.group?.id ?? null"
            [attr.aria-labelledby]="section.group ? groupHeadingId(section.group.id) : null">
            @if (section.group; as group) {
              <tr class="good-table-group-row"><th scope="rowgroup" [id]="groupHeadingId(group.id)"
                [attr.colspan]="(table.getVisibleLeafColumns().length + (rowActionLabel() ? 1 : 0)) || 1">{{ group.label }}</th></tr>
            }
            @for (row of section.rows; track row.id; let rowIndex = $index) {
              <tr [attr.data-row-id]="selectable() ? row.id : null"
                [attr.data-selected]="selectable() && row.id === selectedRowId() ? 'true' : null"
                [attr.data-emphasized]="emphasizeRow()(row.original) ? 'true' : null"
                [attr.data-muted]="mutedRow()(row.original) ? 'true' : null"
                [attr.data-stripe]="section.group && rowIndex % 2 === 1 ? 'true' : null"
                [attr.aria-selected]="selectable() ? row.id === selectedRowId() : null"
                [attr.tabindex]="selectable() ? (row.id === activeRowId() ? 0 : -1) : null"
                (click)="onRowClick($event, row.id, row.original)"
                (focus)="onRowFocus($event, row.id)"
                (keydown)="onRowKeydown($event, row.id, row.original)">
                @for (cell of row.getVisibleCells(); track cell.id; let first = $first) {
                  <td [attr.data-align]="columnMeta(cell.column).align || null"
                    [attr.data-nowrap]="columnMeta(cell.column).noWrap ? 'true' : null">
                    @if (first && emphasisLabel() && emphasizeRow()(row.original)) {
                      <span class="good-sr-only">{{ emphasisLabel() }}. </span>
                    }
                    @if (cellTemplate(cell.column.id); as customCell) {
                      <ng-container [ngTemplateOutlet]="customCell.template"
                        [ngTemplateOutletContext]="{ $implicit: row.original, value: cell.getValue() }" />
                    } @else if(columnMeta(cell.column).format){ {{ formatCell(cell.getValue(),columnMeta(cell.column)) }} } @else {
                      <ng-container *flexRenderCell="cell; let rendered">{{ rendered }}</ng-container>
                    }
                  </td>
                }
                @if (rowActionLabel()) { <td><good-button variant="ghost" size="small" [ariaLabel]="rowActionLabel()" [icon]="nextIcon" [iconOnly]="true" (click)="rowActivated.emit(row.original)" /></td> }
              </tr>
            } @empty {
              @if (!fillHeight()) {
                <tr class="good-table-empty-row">
                  <td [attr.colspan]="(table.getVisibleLeafColumns().length + (rowActionLabel() ? 1 : 0)) || 1">
                    <div class="good-table-empty" role="status"><ng-container [ngTemplateOutlet]="builtInEmptyState" /></div>
                  </td>
                </tr>
              }
            }
          </tbody>
          }
        </table>
        @if (fillHeight() && !table.getRowModel().rows.length) {
          <div class="good-table-empty good-table-fill-state" role="status"><ng-container [ngTemplateOutlet]="builtInEmptyState" /></div>
        }
      </div>
      }
      }
      @if (!loading() && !table.getRowModel().rows.length && emptyContent(); as empty) {
        <div class="good-table-empty-content" role="region" [attr.aria-label]="(label()) | goodT"><ng-container [ngTemplateOutlet]="empty.template" /></div>
      }
      <span class="good-sr-only" role="status" aria-live="polite">{{ columnOrderAnnouncement() }}</span>
      @if (pagination(); as config) {
        <div class="good-table-footer" [attr.data-compact]="compactPagination() ? 'true' : null">
          <div class="good-table-page-summary" role="status">{{ compactPagination() ? compactSummary() : pageSummary() }}</div>
          <div class="good-table-page-controls">
            <label class="good-table-page-size-label"><span>{{(compactPagination() ? 'Rows' : 'Rows per page') | goodT}}</span>
              <select class="good-table-page-size" [value]="pageState().pageSize" [disabled]="loading()"
                (change)="setPageSize($event)">
                @for (size of pageSizeChoices(); track size) { <option [value]="size" [selected]="size === pageState().pageSize">{{ size }}</option> }
              </select>
            </label>
            <div class="good-table-page-buttons" [aria-label]="'Table pages' | goodT">
              <good-button size="small" variant="outline" [icon]="previousIcon" [iconOnly]="true"
                [ariaLabel]="'Previous page' | goodT" [disabled]="!canPrevious() || loading()" (click)="previousPage()" />
              @if (compactPagination()) { <span class="good-table-current-page">{{ pageState().pageIndex + 1 }}{{(config.mode === 'cursor' ? '' : ' / ' + totalPages()) | goodT}}</span> } @else if (config.mode !== 'cursor') {
                @for (page of visiblePages(); track page) {
                  <good-button size="small" [variant]="page === pageState().pageIndex ? 'default' : 'outline'"
                    [ariaLabel]="'Page ' + (page + 1)" (click)="goToPage(page)" [disabled]="loading()"
                    >{{ page + 1 }}</good-button>
                }
              } @else { <span class="good-table-current-page">{{'Page' | goodT}} {{ pageState().pageIndex + 1 }}</span> }
              <good-button size="small" variant="outline" [icon]="nextIcon" [iconOnly]="true"
                [ariaLabel]="'Next page' | goodT" [disabled]="!canNext() || loading()" (click)="nextPage()" />
            </div>
          </div>
        </div>
      }
    </div>
    <good-modal [(open)]="columnsOpen" size="small" [scrollBody]="true"><good-modal-header [title]="'Spalten auswählen' | goodT" />
      <div class="good-table-column-options">@for(column of table.getAllLeafColumns();track column.id){<good-checkbox [label]="cardLabel(column)" [showLabel]="true" [checked]="!hiddenColumns().includes(column.id)" [disabled]="!hiddenColumns().includes(column.id) && table.getVisibleLeafColumns().length<=1" (checkedChange)="setColumnHidden(column.id,!$event)" />}</div>
      <good-modal-footer><good-button variant="ghost" (click)="hiddenColumns.set([]);columnWidths.set({})">{{'Zurücksetzen' | goodT}}</good-button><good-button (click)="columnsOpen.set(false)">{{'Fertig' | goodT}}</good-button></good-modal-footer>
    </good-modal>
  `,
})
export class GoodTableComponent<TData extends RowData> implements AfterViewInit {
  readonly localeService=inject(GoodLocaleService);
  readonly cellTemplates = contentChildren(GoodTableCellDirective);
  cellTemplate(columnId: string): GoodTableCellDirective | undefined {
    return [...this.cellTemplateOverrides(),...this.cellTemplates()].find(template => template.goodTableCell() === columnId);
  }
  readonly cellTemplateOverrides=input<readonly GoodTableCellDirective[]>([]);
  readonly resizableColumns=input(false);readonly columnChooser=input(false);readonly columnsOpen=signal(false);
  readonly hiddenColumns=model<readonly string[]>([]);readonly columnWidths=model<Readonly<Record<string,number>>>({});
  resizeDrag?:{pointer:number;id:string;x:number;width:number;min:number;max:number;rtl:boolean};
  openColumnChooser():void{this.columnsOpen.set(true);}
  setColumnHidden(id:string,hidden:boolean):void{if(hidden && this.table.getVisibleLeafColumns().length<=1)return;this.hiddenColumns.update(ids=>hidden?[...new Set([...ids,id])]:ids.filter(value=>value!==id));}
  formatCell(value:unknown,options:GoodTableColumnMeta):string{return formatGoodTableValue(value,this.localeService.locale(),options);}
  columnBounds(column:Column<typeof goodTableFeatures,TData,unknown>){return goodTableColumnBounds(this.columnMeta(column));}
  columnWidth(column:Column<typeof goodTableFeatures,TData,unknown>):number|null{const value=this.columnWidths()[column.id]??this.columnMeta(column).width;const bounds=this.columnBounds(column);return Number.isFinite(value)?Math.max(bounds.min,Math.min(bounds.max,value!)):this.resizableColumns()?160:null;}
  readonly minimumTableWidth=computed(()=>this.table.getVisibleLeafColumns().reduce((sum,column)=>sum+(this.columnWidth(column)??160),this.rowActionLabel()?44:0));
  startColumnResize(event:PointerEvent,column:Column<typeof goodTableFeatures,TData,unknown>):void{if(!this.resizableColumns()||event.button!==0)return;const control=event.currentTarget as HTMLElement;const bounds=this.columnBounds(column);this.resizeDrag={pointer:event.pointerId,id:column.id,x:event.clientX,width:control.closest('th')?.getBoundingClientRect().width??160,...bounds,rtl:getComputedStyle(control).direction==='rtl'};control.setPointerCapture(event.pointerId);control.focus({preventScroll:true});event.preventDefault();event.stopPropagation();}
  moveColumnResize(event:PointerEvent):void{const drag=this.resizeDrag;if(!drag||drag.pointer!==event.pointerId)return;this.columnWidths.update(widths=>({...widths,[drag.id]:Math.round(Math.max(drag.min,Math.min(drag.max,drag.width+(event.clientX-drag.x)*(drag.rtl?-1:1))))}));}
  endColumnResize(event:PointerEvent):void{const control=event.currentTarget as HTMLElement;if(control.hasPointerCapture(event.pointerId))control.releasePointerCapture(event.pointerId);this.resizeDrag=undefined;}
  resizeColumnKey(event:KeyboardEvent,column:Column<typeof goodTableFeatures,TData,unknown>):void{const bounds=this.columnBounds(column),width=this.columnWidth(column)??160,next=goodTableColumnKey(event.key,width,bounds.min,bounds.max,event.shiftKey,getComputedStyle(event.currentTarget as HTMLElement).direction==='rtl');if(next===null)return;event.preventDefault();this.columnWidths.update(widths=>({...widths,[column.id]:next}));}
  readonly data = input.required<readonly TData[]>();
  readonly columns = input.required<readonly GoodTableColumn<TData>[]>();
  readonly emptyContent = contentChild(GoodTableEmptyDirective);
  readonly label = input('Records');
  /** Optional visible heading above the table; actions are projected with goodTableActions. */
  readonly title = input('');
  readonly style = input<GoodTableStyle>('default');
  /** Prefer this name in templates: static style="compact" is interpreted as an HTML style attribute. */
  readonly tableStyle = input<GoodTableStyle | null>(null);
  readonly frameAppearance = input<'default' | 'none'>('default');
  readonly density = input<'default' | 'compact' | null>(null);
  /** Fill a bounded parent; only rows scroll, with sticky column headings. */
  readonly fillHeight = input(false, { transform: booleanAttribute });
  /** Cards on mobile viewports (up to 640 px) below 700 px of table width; scroll preserves the existing table presentation. */
  readonly mobileLayout = input<'scroll' | 'cards' | 'records'>('scroll');
  readonly showMobileSorting=input(true);
  /** Optional explicit open action, independent from row selection, in both presentations. */
  readonly rowActionLabel = input('');
  readonly rowActivated = output<TData>();
  readonly paginationAppearance = input<'default' | 'compact' | 'auto'>('default');
  readonly cardsActive = computed(() => this.mobileLayout() !== 'scroll' && this.mobileViewport() && this.tableWidth() < 700);
  readonly compactPagination = computed(() => this.paginationAppearance() === 'compact' || (this.paginationAppearance() === 'auto' && this.tableWidth() < 700));
  readonly compactSummary = computed(() => {
    const config = this.pagination();
    const total = config?.mode === 'pages' ? config.totalRows : config?.mode === 'cursor' ? this.data().length : this.table.getPrePaginatedRowModel().rows.length;
    return `${this.localeService.number(total)} ${this.localeService.t(config?.mode === 'cursor' ? 'loaded' : 'records')}`;
  });
  /** External search, including when searchable=false. Uses the same filtering and request path. */
  readonly searchTerm = input('');
  /** Drag or use the header grips to reorder columns; enabled by default. */
  readonly reorderable = input(true, { transform: booleanAttribute });
  /** Optional controlled order of leaf column IDs; emits changes from user reordering. */
  readonly columnOrder = model<string[]>([]);
  readonly searchable = input(false);
  readonly searchPlaceholder = input('Search records');
  readonly pagination = input<GoodTablePagination | null>(null);
  readonly sortingMode = input<'client' | 'manual'>('client');
  readonly searchMode = input<'client' | 'manual'>('client');
  readonly getRowId = input<(row: TData, index: number) => string>();
  readonly loading = input(false);
  readonly emptyMessage = input('NO records found');
  /** Opt in to single-row selection. Supply getRowId for stable selection across sorting and updates. */
  readonly selectable = input(false, { transform: booleanAttribute });
  /** ID of the selected record; supports [(selectedRowId)] and programmatic changes. */
  readonly selectedRowId = model<string | null>(null);
  /** Visual emphasis for rows selected by application data, independent of row selection. */
  readonly emphasizeRow = input<(row: TData) => boolean>(() => false);
  /** Application grouping of loaded records; null keeps the original table behavior. */
  readonly groupBy = input<((row: TData) => GoodTableRowGroup) | null>(null);
  /** Muted text is independent of row selection and emphasis; controls retain their semantic colors. */
  readonly mutedRow = input<(row: TData) => boolean>(() => false);
  private readonly groupIdPrefix = `good-table-${++nextTableId}-group-`;
  /** Optional screen reader text for emphasized rows, such as a record state. */
  readonly emphasisLabel = input('');
  /** Emits the selected record only when a user chooses a different row. */
  readonly rowSelected = output<TData>();
  readonly sortingChange = output<SortingState>();
  readonly searchChange = output<string>();
  readonly request = output<GoodTableRequest>();
  readonly search = signal('');
  readonly columnVisibility = signal<Record<string, boolean>>({});
  readonly columnOrderAnnouncement = signal('');
  readonly dragSourceId = signal<string | null>(null);
  readonly dragTargetId = signal<string | null>(null);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly frame = viewChild.required<ElementRef<HTMLElement>>('frame');
  private readonly destroyRef = inject(DestroyRef);
  private readonly tableWidth = signal(0);
  private readonly mobileViewport = signal(false);
  private pointerStart: { x: number; y: number; id: string } | null = null;
  private dropAfter = false;
  readonly sorting = signal<SortingState>([]);
  readonly pageState = signal<PaginationState>({ pageIndex: 0, pageSize: 10 });
  readonly cursorHistory = signal<(string | null)[]>([null]);
  private readonly focusedRowId = signal<string | null>(null);
  readonly searchIcon = LucideSearch;
  readonly previousIcon = LucideChevronLeft;
  readonly nextIcon = LucideChevronRight;
  private lastPaginationMode: GoodTablePagination['mode'] | null = null;
  readonly hasResponsiveColumns = computed(() => {
    const hasBreakpoint = (columns: readonly GoodTableColumn<TData>[]): boolean => columns.some(column => {
      const children = 'columns' in column ? column.columns as readonly GoodTableColumn<TData>[] : undefined;
      return (column.meta?.visibleFrom ?? 'xs') !== 'xs' || (!!children?.length && hasBreakpoint(children));
    });
    return hasBreakpoint(this.columns());
  });

  readonly table = injectTable(() => {
    const config = this.pagination();
    const server = config?.mode === 'pages' || config?.mode === 'cursor';
    return {
      features: goodTableFeatures,
      data: this.data() as TData[],
      columns: this.columns() as GoodTableColumn<TData>[],
      getRowId: this.getRowId(),
      defaultColumn: { enableSorting: false },
      manualSorting: server || this.sortingMode() === 'manual',
      manualFiltering: server || this.searchMode() === 'manual',
      manualPagination: config?.mode !== 'client',
      rowCount: config?.mode === 'pages' ? config.totalRows : undefined,
      pageCount: config?.mode === 'cursor' ? -1 : undefined,
      globalFilterFn: 'includesString' as const,
      state: { sorting: this.sorting(), globalFilter: this.search(), pagination: this.pageState(), columnOrder: this.columnOrder(), columnVisibility: this.columnVisibility() },
      onColumnOrderChange: updater => this.columnOrder.update(old => typeof updater === 'function' ? updater(old) : updater),
      onSortingChange: (updater: SortingState | ((old: SortingState) => SortingState)) => {
        const next = typeof updater === 'function' ? updater(this.sorting()) : updater;
        this.sorting.set(next);
        this.sortingChange.emit(next);
        this.resetPage();
        if (server || this.sortingMode() === 'manual') this.emitRequest();
      },
      onGlobalFilterChange: (updater: string | ((old: string) => string)) => {
        this.setSearch(typeof updater === 'function' ? updater(this.search()) : updater);
      },
      onPaginationChange: (updater: PaginationState | ((old: PaginationState) => PaginationState)) => {
        this.pageState.update(old => typeof updater === 'function' ? updater(old) : updater);
        if (server) this.emitRequest();
      },
    };
  });

  private readonly grouping = computed(() => {
    const groupBy = this.groupBy();
    if (!groupBy) return null;
    const groups = new Map<string, { group: GoodTableRowGroup; first: number }>();
    const byRecord = new Map<TData, string>();
    for (const [index, record] of this.data().entries()) {
      const group = groupBy(record);
      if (!group || typeof group.id !== 'string' || !group.id.trim() || typeof group.label !== 'string' || !group.label.trim()
        || (group.order !== undefined && !Number.isFinite(group.order))) {
        throw new RangeError('Table groups need nonempty string IDs and labels and a finite order.');
      }
      const existing = groups.get(group.id);
      if (existing && (existing.group.label !== group.label || (existing.group.order ?? 0) !== (group.order ?? 0))) {
        throw new RangeError('Table group labels and order must be consistent for each group ID.');
      }
      if (!existing) groups.set(group.id, { group, first: index });
      byRecord.set(record, group.id);
    }
    return { byRecord, groups: [...groups.values()].sort((a, b) => (a.group.order ?? 0) - (b.group.order ?? 0) || a.first - b.first) };
  });

  /** Visible data rows only: client groups precede pagination; server groups use only supplied rows. */
  readonly renderedRows = computed(() => {
    const grouping = this.grouping();
    if (!grouping) return this.table.getRowModel().rows;
    const groups = new Map<string, Row<typeof goodTableFeatures, TData>[]>();
    for (const row of this.table.getPrePaginatedRowModel().rows) {
      const id = grouping.byRecord.get(row.original)!;
      const rows = groups.get(id);
      if (rows) rows.push(row); else groups.set(id, [row]);
    }
    const rows = grouping.groups.flatMap(({ group }) => groups.get(group.id) ?? []);
    if (this.pagination()?.mode !== 'client') return rows;
    const { pageIndex, pageSize } = this.pageState();
    return rows.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize);
  });
  readonly rowSections = computed(() => {
    const rows = this.renderedRows(), grouping = this.grouping();
    if (!grouping || !rows.length) return [{ id: null, group: null, rows }];
    const members = new Map<string, typeof rows>();
    for (const row of rows) {
      const id = grouping.byRecord.get(row.original)!;
      const section = members.get(id);
      if (section) section.push(row); else members.set(id, [row]);
    }
    return grouping.groups.flatMap(({ group }) => {
      const section = members.get(group.id);
      return section?.length ? [{ id: group.id, group, rows: section }] : [];
    });
  });
  groupHeadingId(id: string): string { return this.groupIdPrefix + encodeURIComponent(id); }

  /** One tab stop for the table body; arrow keys move focus between visible rows. */
  readonly activeRowId = computed(() => {
    const rows = this.renderedRows();
    const focused = this.focusedRowId();
    if (focused && rows.some(row => row.id === focused)) return focused;
    const selected = this.selectedRowId();
    return rows.find(row => row.id === selected)?.id ?? rows[0]?.id ?? null;
  });

  readonly pageSizeChoices = computed(() => {
    const config = this.pagination();
    if (!config) return [];
    const max = config.maxPageSize && config.maxPageSize > 0 ? Math.floor(config.maxPageSize) : Number.MAX_SAFE_INTEGER;
    return [...new Set([...(config.pageSizeOptions ?? [10, 25, 50]), this.pageState().pageSize]
      .map(value => Math.floor(value)).filter(value => value > 0 && value <= max))].sort((left, right) => left - right);
  });
  readonly totalPages = computed(() => {
    const config = this.pagination();
    if (!config || config.mode === 'cursor') return 0;
    const count = config.mode === 'pages' ? config.totalRows : this.table.getPrePaginatedRowModel().rows.length;
    return Math.max(1, Math.ceil(count / this.pageState().pageSize));
  });
  readonly visiblePages = computed(() => {
    const total = this.totalPages(), current = this.pageState().pageIndex;
    const start = Math.max(0, Math.min(current - 2, total - 5));
    return Array.from({ length: Math.min(total, 5) }, (_, index) => start + index);
  });
  readonly canPrevious = computed(() => this.pageState().pageIndex > 0);
  readonly canNext = computed(() => {
    const config = this.pagination();
    return config?.mode === 'cursor' ? !!config.hasNextPage && !!config.nextCursor : !!config && this.pageState().pageIndex + 1 < this.totalPages();
  });
  readonly pageSummary = computed(() => {
    const config = this.pagination();
    const { pageIndex, pageSize } = this.pageState();
    if (config?.mode === 'cursor') return this.localeService.t('Page {page} · {count} records',{page:this.localeService.number(pageIndex+1),count:this.localeService.number(this.data().length)});
    const total = config?.mode === 'pages' ? config.totalRows : this.table.getPrePaginatedRowModel().rows.length;
    const start = total ? pageIndex * pageSize + 1 : 0;
    const end = Math.min(total, (pageIndex + 1) * pageSize);
    return this.localeService.t('{start}–{end} of {total} records',{start:this.localeService.number(start),end:this.localeService.number(end),total:this.localeService.number(total)});
  });

  constructor() {
    effect(() => { const term = this.searchTerm(); untracked(() => this.setSearch(term)); });
    effect(() => {
      this.columns();
      const hidden=this.hiddenColumns();
      const width = this.tableWidth();
      const visible = Object.fromEntries(untracked(() => this.table.getAllLeafColumns()).map(column => {
        const from = this.columnMeta(column).visibleFrom ?? 'xs';
        return [column.id, !hidden.includes(column.id) && width >= tableColumnMinWidth[from]];
      }));
      untracked(() => this.columnVisibility.set(visible));
    });
    effect(() => {
      const config = this.pagination();
      if (!config) { this.lastPaginationMode = null; return; }
      const max = config.maxPageSize && config.maxPageSize > 0 ? Math.floor(config.maxPageSize) : Number.MAX_SAFE_INTEGER;
      const size = Math.max(1, Math.min(Math.floor(config.pageSize) || 10, max));
      const modeChanged = this.lastPaginationMode !== config.mode;
      this.lastPaginationMode = config.mode;
      untracked(() => {
        if (modeChanged || this.pageState().pageSize !== size) {
          this.pageState.set({ pageIndex: 0, pageSize: size });
          this.cursorHistory.set([config.mode === 'cursor' ? config.initialCursor ?? null : null]);
        }
      });
    });
  }

  ngAfterViewInit(): void {
    const frame = this.frame().nativeElement;
    const media = frame.ownerDocument.defaultView?.matchMedia?.('(max-width: 640px)');
    const updateViewport = () => this.mobileViewport.set(media?.matches ?? false);
    updateViewport();
    media?.addEventListener('change', updateViewport);
    this.destroyRef.onDestroy(() => media?.removeEventListener('change', updateViewport));
    const measure = () => this.tableWidth.set(frame.getBoundingClientRect().width);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    this.destroyRef.onDestroy(() => observer.disconnect());
  }

  columnMeta(column: Column<typeof goodTableFeatures, TData, unknown>): GoodTableColumnMeta {
    return column.columnDef.meta ?? {};
  }
  cardCellVisible(column:Column<typeof goodTableFeatures,TData,unknown>,value:unknown):boolean{const meta=this.columnMeta(column);return !meta.mobileHidden && !(meta.mobileHideEmpty && goodTableValueEmpty(value));}
  cardFieldCount(row: Row<typeof goodTableFeatures, TData>): number { return Math.max(1, row.getVisibleCells().filter(cell => this.cardCellVisible(cell.column,cell.getValue()) && this.columnMeta(cell.column).mobileRole !== 'leading').length); }
  cardLabel(column: Column<typeof goodTableFeatures, TData, unknown>): string {
    return this.columnMeta(column).mobileLabel ?? (typeof column.columnDef.header === 'string' ? column.columnDef.header : column.id);
  }
  selectCard(id: string, record: TData): void { this.chooseRow(id, record); }
  ariaSort(column: Column<typeof goodTableFeatures, TData, unknown>): 'ascending' | 'descending' | 'none' {
    return column.getIsSorted() === 'asc' ? 'ascending' : column.getIsSorted() === 'desc' ? 'descending' : 'none';
  }
  sortLabel(column: Column<typeof goodTableFeatures, TData, unknown>): string {
    const title = typeof column.columnDef.header === 'string' ? column.columnDef.header : column.id;
    return this.localeService.t(column.getIsSorted()==='asc'?'Sort {column} descending':'Sort {column} ascending',{column:this.localeService.t(title)});
  }
  moveColumnLabel(id: string): string {
    const columns = this.table.getVisibleLeafColumns();
    const column = columns.find(item => item.id === id);
    const title = typeof column?.columnDef.header === 'string' ? column.columnDef.header : id;
    return `Move ${title}, column ${columns.findIndex(item => item.id === id) + 1} of ${columns.length}. Drag or use Left and Right arrow keys.`;
  }
  onColumnPointerDown(event: PointerEvent, id: string): void {
    if (!this.reorderable() || (event.pointerType === 'mouse' && event.button !== 0)) return;
    this.pointerStart = { x: event.clientX, y: event.clientY, id };
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  }
  onColumnPointerMove(event: PointerEvent): void {
    if (!this.pointerStart || !this.reorderable()) return;
    const distance = Math.hypot(event.clientX - this.pointerStart.x, event.clientY - this.pointerStart.y);
    if (!this.dragSourceId() && distance < 6) return;
    this.dragSourceId.set(this.pointerStart.id);
    const header = this.host.nativeElement.ownerDocument.elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLElement>('th[data-column-id]');
    if (!header || !this.host.nativeElement.contains(header)) { this.dragTargetId.set(null); return; }
    this.dragTargetId.set(header.dataset['columnId'] ?? null);
    this.dropAfter = event.clientX >= header.getBoundingClientRect().left + header.getBoundingClientRect().width / 2;
  }
  onColumnPointerUp(event: PointerEvent): void {
    const source = this.dragSourceId(), target = this.dragTargetId();
    if (source && target) this.moveColumn(source, target, this.dropAfter);
    const handle = event.currentTarget as HTMLElement;
    if (handle.hasPointerCapture(event.pointerId)) handle.releasePointerCapture(event.pointerId);
    this.cancelColumnDrag();
  }
  cancelColumnDrag(): void {
    this.pointerStart = null;
    this.dragSourceId.set(null);
    this.dragTargetId.set(null);
  }
  onColumnGripKeydown(event: KeyboardEvent, id: string): void {
    if (!this.reorderable() || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const columns = this.table.getVisibleLeafColumns().map(column => column.id);
    const index = columns.indexOf(id);
    const targetIndex = event.key === 'Home' ? 0 : event.key === 'End' ? columns.length - 1
      : index + (event.key === 'ArrowLeft' ? -1 : 1);
    if (index < 0 || targetIndex < 0 || targetIndex >= columns.length) return;
    event.preventDefault();
    this.moveColumn(id, columns[targetIndex], targetIndex > index);
  }
  private moveColumn(source: string, target: string, after: boolean): void {
    if (!this.reorderable() || source === target) return;
    const order = this.table.getAllLeafColumns().map(column => column.id);
    if (!order.includes(source) || !order.includes(target)) return;
    order.splice(order.indexOf(source), 1);
    order.splice(order.indexOf(target) + (after ? 1 : 0), 0, source);
    this.table.setColumnOrder(order);
    const visibleIds = new Set(this.table.getVisibleLeafColumns().map(column => column.id));
    const position = order.filter(id => visibleIds.has(id)).indexOf(source) + 1;
    const column = this.table.getColumn(source);
    const label = typeof column?.columnDef.header === 'string' ? column.columnDef.header : source;
    this.columnOrderAnnouncement.set(`${label} moved to column ${position} of ${visibleIds.size}.`);
    requestAnimationFrame(() => this.host.nativeElement.querySelector<HTMLElement>(
      `th[data-column-id="${CSS.escape(source)}"] .good-table-column-grip`)?.focus());
  }
  onRowClick(event: MouseEvent, id: string, record: TData): void {
    if (!this.selectable() || this.isInteractiveTarget(event)) return;
    this.chooseRow(id, record);
  }
  onRowFocus(event: FocusEvent, id: string): void {
    if (event.target === event.currentTarget) this.focusedRowId.set(id);
  }
  onRowKeydown(event: KeyboardEvent, id: string, record: TData): void {
    if (!this.selectable() || event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.chooseRow(id, record);
      return;
    }
    const rows = this.renderedRows();
    const index = rows.findIndex(row => row.id === id);
    const next = event.key === 'ArrowDown' ? index + 1 : event.key === 'ArrowUp' ? index - 1
      : event.key === 'Home' ? 0 : event.key === 'End' ? rows.length - 1 : -1;
    if (next < 0 || next >= rows.length || next === index) return;
    event.preventDefault();
    const target = [...this.host.nativeElement.querySelectorAll<HTMLElement>('[data-row-id]')]
      .find(row => row.dataset['rowId'] === rows[next].id);
    target?.focus();
  }
  private chooseRow(id: string, record: TData): void {
    this.focusedRowId.set(id);
    if (this.selectedRowId() === id) return;
    this.selectedRowId.set(id);
    this.rowSelected.emit(record);
  }
  private isInteractiveTarget(event: MouseEvent): boolean {
    const row = event.currentTarget as HTMLElement;
    const target = event.target;
    if (!(target instanceof Element)) return false;
    const interactive = target.closest('a, button, input, select, textarea, summary, [contenteditable="true"], [role="button"], [role="link"], [role="checkbox"], [role="switch"], [tabindex]');
    return !!interactive && interactive !== row && row.contains(interactive);
  }
  setSearch(value: string): void {
    if (this.search() === value) return;
    this.search.set(value);
    this.searchChange.emit(value);
    this.resetPage();
    const mode = this.pagination()?.mode;
    if (mode === 'pages' || mode === 'cursor' || this.searchMode() === 'manual') this.emitRequest();
  }
  setPageSize(event: Event): void {
    const config = this.pagination();
    if (!config) return;
    const next = Number((event.target as HTMLSelectElement).value);
    if (!Number.isFinite(next) || next < 1) return;
    const max = config.maxPageSize && config.maxPageSize > 0 ? Math.floor(config.maxPageSize) : Number.MAX_SAFE_INTEGER;
    this.pageState.set({ pageIndex: 0, pageSize: Math.min(Math.floor(next), max) });
    this.cursorHistory.set([config.mode === 'cursor' ? config.initialCursor ?? null : null]);
    if (config.mode !== 'client') this.emitRequest();
  }
  previousPage(): void { this.goToPage(this.pageState().pageIndex - 1); }
  nextPage(): void { this.goToPage(this.pageState().pageIndex + 1); }
  goToPage(index: number): void {
    const config = this.pagination();
    if (!config || index < 0 || index === this.pageState().pageIndex) return;
    if (config.mode === 'cursor') {
      if (index > this.pageState().pageIndex) {
        if (!this.canNext()) return;
        this.cursorHistory.update(history => [...history.slice(0, index), config.nextCursor ?? null]);
      } else if (!this.cursorHistory()[index] && index !== 0) return;
    } else if (index >= this.totalPages()) return;
    this.pageState.update(state => ({ ...state, pageIndex: index }));
    if (config.mode !== 'client') this.emitRequest();
  }
  reset(): void {
    this.search.set('');
    this.sorting.set([]);
    this.resetPage();
    this.emitRequest();
  }
  private resetPage(): void {
    this.pageState.update(state => ({ ...state, pageIndex: 0 }));
    const config = this.pagination();
    this.cursorHistory.set([config?.mode === 'cursor' ? config.initialCursor ?? null : null]);
  }
  private emitRequest(): void {
    const config = this.pagination();
    const state = this.pageState();
    this.request.emit({
      pagination: { mode: config?.mode ?? 'none', pageIndex: state.pageIndex, pageSize: state.pageSize,
        ...(config?.mode === 'cursor' ? { cursor: this.cursorHistory()[state.pageIndex] ?? null } : {}) },
      sorting: this.sorting(),
      search: this.search(),
    });
  }
}

/** Preferred explicit name for advanced consumers. The legacy good-table selector uses this exact implementation. */
export {GoodTableComponent as GoodAdvancedTableComponent};
