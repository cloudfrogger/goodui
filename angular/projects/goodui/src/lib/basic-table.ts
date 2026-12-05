import {ChangeDetectionStrategy,Component,computed,contentChildren,inject,input} from '@angular/core';
import {GoodTableComponent,GoodTableCellDirective,GoodTableColumn,GoodTableStyle} from './table';
import {GoodTableValueOptions} from './table-values';

/** Simple public columns: no TanStack types required for ordinary tables. */
export interface GoodBasicTableColumn<T> extends GoodTableValueOptions {
 key:Extract<keyof T,string>;label:string;sortable?:boolean;align?:'start'|'center'|'end';width?:number;
}
@Component({selector:'good-basic-table',standalone:true,imports:[GoodTableComponent],changeDetection:ChangeDetectionStrategy.OnPush,
 host:{class:'good-basic-table','[attr.data-fill-height]':'fillHeight()'},template:`
 <ng-content select="ng-template[goodTableCell]" />
 <good-table [data]="data()" [columns]="adaptedColumns()" [label]="label()" [title]="title()" [reorderable]="false"
  [cellTemplateOverrides]="templates()" [fillHeight]="fillHeight()" [mobileLayout]="mobileLayout()" [tableStyle]="tableStyle()" [frameAppearance]="frameAppearance()" [emptyMessage]="emptyMessage()" />`})
export class GoodBasicTableComponent<T extends object> {
 readonly data=input.required<readonly T[]>();readonly columns=input.required<readonly GoodBasicTableColumn<T>[]>();readonly label=input('Records');readonly title=input('');
 readonly fillHeight=input(false);readonly mobileLayout=input<'scroll'|'cards'|'records'>('scroll');readonly tableStyle=input<GoodTableStyle>('default');readonly frameAppearance=input<'default'|'none'>('default');readonly emptyMessage=input('NO records found');
 readonly templates=contentChildren(GoodTableCellDirective);
 readonly adaptedColumns=computed<readonly GoodTableColumn<T>[]>(()=>this.columns().map(column=>({id:column.key,accessorFn:row=>row[column.key],header:column.label,enableSorting:column.sortable??false,meta:{format:column.format??'text',currency:column.currency,minimumFractionDigits:column.minimumFractionDigits,maximumFractionDigits:column.maximumFractionDigits,width:column.width,align:column.align??(['number','currency'].includes(column.format??'')?'end':'start')}})));
}
