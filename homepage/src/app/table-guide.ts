import {Component} from '@angular/core';
import {GoodMainViewComponent,GoodHeading1Component,GoodSummaryComponent,GoodStackComponent,GoodGroupComponent,GoodBasicTableComponent,GoodAdvancedTableComponent,GoodBasicTableColumn,GoodTableColumn,GoodTableCellDirective,GoodTableContentComponent,GoodCodeBlockComponent,GoodParagraphComponent,GoodLinkComponent,GoodTranslatePipe} from '@cloudfrogger/goodui';
interface DemoRow {name:string;date:string;amount:number;}
@Component({selector:'studio-table-guide',standalone:true,
 imports:[GoodMainViewComponent,GoodHeading1Component,GoodSummaryComponent,GoodStackComponent,GoodGroupComponent,GoodBasicTableComponent,GoodAdvancedTableComponent,GoodTableCellDirective,GoodTableContentComponent,GoodCodeBlockComponent,GoodParagraphComponent,GoodLinkComponent,GoodTranslatePipe],
 template:`<good-main-view layout="page"><good-heading-1>{{'Tabellen: einfach und erweitert' | goodT}}</good-heading-1><good-summary>{{'Ein gemeinsamer Tabellenkern. Eine kleine API für den Standardfall und zusätzliche Werkzeuge für anspruchsvolle Ansichten.' | goodT}}</good-summary>
 <good-stack gap="large"><good-group title="good-basic-table" appearance="plain"><good-paragraph>{{'Daten und einfache Spalten genügen. Ohne Tabellen-Engine-Typen, ohne automatisch aktivierte Zusatzwerkzeuge.' | goodT}}</good-paragraph>
  <good-basic-table [data]="rows" [columns]="basicColumns" [label]="'Einfache Beispieltabelle' | goodT" mobileLayout="records"><ng-template goodTableCell="name" let-row><good-table-content [title]="row.name" /></ng-template></good-basic-table>
 </good-group><good-group title="good-advanced-table" appearance="plain"><good-paragraph>{{'Gemeinsame Formatierung, Spaltenauswahl und verstellbare Spaltenbreiten. Die bisherige good-table-API bleibt erhalten.' | goodT}}</good-paragraph>
  <good-advanced-table [data]="rows" [columns]="columns" [label]="'Erweiterte Beispieltabelle' | goodT" [columnChooser]="true" [resizableColumns]="true" [reorderable]="true" mobileLayout="records" />
 </good-group><good-code-block [code]="example" title="Angular" language="typescript" />
 <good-link route="/showcase/patient-record">{{'Patientenakte öffnen' | goodT}}</good-link><good-link route="/components/tables">{{'Bisherige Tabellenreferenz' | goodT}}</good-link>
 </good-stack></good-main-view>`})
export class TableGuideComponent {
 readonly rows:readonly DemoRow[]=[{name:'Erstgespräch · Demo',date:'2026-11-06',amount:150},{name:'Verlaufsgespräch · Demo',date:'2026-11-20',amount:95},{name:'Behandlung · Demo',date:'2026-12-03',amount:120}];
 readonly basicColumns:readonly GoodBasicTableColumn<DemoRow>[]=[{key:'name',label:'Position'},{key:'date',label:'Datum',format:'date',sortable:true},{key:'amount',label:'Betrag',format:'currency',currency:'EUR'}];
 readonly columns:readonly GoodTableColumn<DemoRow>[]=[{id:'name',accessorKey:'name',header:'Position',enableSorting:true,meta:{width:360}},{id:'date',accessorKey:'date',header:'Datum',enableSorting:true,meta:{width:200,format:'date'}},{id:'amount',accessorKey:'amount',header:'Betrag',enableSorting:true,meta:{width:180,format:'currency',currency:'EUR',align:'end'}}];
 readonly example=`// Basic: gewöhnliche Objekte, gewöhnliche Spalten.
columns: GoodBasicTableColumn<Row>[] = [
 {key:'name', label:'Position'},
 {key:'amount', label:'Betrag', format:'currency', currency:'EUR'}
];
// <good-basic-table [data]="rows" [columns]="columns" />

// Advanced und good-table teilen dieselbe Implementierung.
// Zusätze: resizableColumns, columnChooser, [(hiddenColumns)],
// [(columnWidths)] und mobileLayout="records".
// Alle bisherigen Gruppen-, Auswahl- und Pagination-APIs bleiben.`;
}
