import {Component,computed,inject,signal,viewChild} from '@angular/core';
import {FormControl,FormGroup,ReactiveFormsModule,Validators} from '@angular/forms';
import {GoodRecordMarkersComponent,GoodTranslatePipe,GoodLocaleService,GoodFillHostDirective,GoodWorkspaceComponent,GoodWorkspaceCommandbarComponent,GoodWorkspaceBodyComponent,GoodWorkspacePaneComponent,GoodWorkspaceFooterComponent,GoodAdvancedTableComponent,GoodBasicTableComponent,GoodBasicTableColumn,GoodTableColumn,GoodTableRowGroup,GoodTableCellDirective,GoodTableContentComponent,GoodBadgeComponent,GoodStackComponent,GoodButtonComponent,GoodInputComponent,GoodSelectComponent,GoodDateInputComponent,GoodTextareaComponent,GoodNumberInputComponent,GoodCheckboxComponent,GoodFormComponent,GoodModalComponent,GoodModalHeaderComponent,GoodModalFooterComponent,GoodParagraphComponent,GoodHintComponent,GoodErrorTextComponent,GoodDetailListComponent,GoodDetailItemComponent,GoodMetricGroupComponent,GoodMetricComponent,GoodExampleSourceComponent,LucidePlus,LucideSlidersHorizontal,LucideUserRound,LucideCode2,LucideListFilter} from '@cloudfrogger/goodui';
import {PATIENT_RECORD_SEED,PatientRecordEntry,RecordKind,RECORD_KIND_LABELS,patientRecordMarkers,RECORD_MARKERS,recordBalance,recordInvoiceBalances,filterPatientRecords} from './patient-record-data';
import {exampleSources} from './source.generated';
@Component({selector:'studio-patient-record',standalone:true,hostDirectives:[GoodFillHostDirective],
 imports:[GoodRecordMarkersComponent,ReactiveFormsModule,GoodTranslatePipe,GoodWorkspaceComponent,GoodWorkspaceCommandbarComponent,GoodWorkspaceBodyComponent,GoodWorkspacePaneComponent,GoodWorkspaceFooterComponent,GoodAdvancedTableComponent,GoodBasicTableComponent,GoodTableCellDirective,GoodTableContentComponent,GoodBadgeComponent,GoodStackComponent,GoodButtonComponent,GoodInputComponent,GoodSelectComponent,GoodDateInputComponent,GoodTextareaComponent,GoodNumberInputComponent,GoodCheckboxComponent,GoodFormComponent,GoodModalComponent,GoodModalHeaderComponent,GoodModalFooterComponent,GoodParagraphComponent,GoodHintComponent,GoodErrorTextComponent,GoodDetailListComponent,GoodDetailItemComponent,GoodMetricGroupComponent,GoodMetricComponent,GoodExampleSourceComponent],templateUrl:'./patient-record.html'})
export class PatientRecordExampleComponent {
 readonly locale=inject(GoodLocaleService);readonly sources=exampleSources['patient-record'];readonly icons={patient:LucideUserRound};
 readonly entries=signal<readonly PatientRecordEntry[]>([...PATIENT_RECORD_SEED]);readonly kind=signal('all');readonly search=signal('');readonly from=signal('');readonly to=signal('');readonly status=signal('all');readonly order=signal<'newest'|'oldest'>('newest');readonly grouping=signal('day');
 readonly selected=signal<PatientRecordEntry|null>(null);readonly selectedId=signal<string|null>(null);readonly detailsOpen=signal(false);readonly patientOpen=signal(false);readonly editorOpen=signal(false);readonly editingId=signal<string|null>(null);readonly submitted=signal(false);readonly error=signal('');private sequence=100;
 readonly editor=new FormGroup({kind:new FormControl('treatment',{nonNullable:true}),date:new FormControl('2026-12-05',{nonNullable:true,validators:[Validators.required]}),title:new FormControl('',{nonNullable:true,validators:[Validators.required,Validators.maxLength(160)]}),text:new FormControl('',{nonNullable:true,validators:[Validators.required,Validators.maxLength(10000)]}),amount:new FormControl(0,{nonNullable:true}),invoice:new FormControl('',{nonNullable:true}),draft:new FormControl(false,{nonNullable:true})});
 readonly editorKind=signal('treatment');
 readonly invoiceBalances=computed(()=>recordInvoiceBalances(this.entries()));
 readonly selectedDescription=computed(()=>{const entry=this.selected();return entry?this.kindLabel(entry)+' · '+this.locale.date(entry.at,{dateStyle:'medium',timeStyle:'short'}):'';});
 readonly balance=computed(()=>recordBalance(this.entries()));
 readonly visible=computed(()=>filterPatientRecords(this.entries(),{kind:this.kind(),search:this.search(),from:this.from(),to:this.to(),status:this.status(),order:this.order()}));
 readonly activeFilters=computed(()=>Number(this.kind()!=='all')+Number(!!this.search().trim())+Number(!!this.from())+Number(!!this.to())+Number(this.status()!=='all'));
 readonly rangeError=computed(()=>this.from()&&this.to()&&this.from()>this.to()?this.locale.t('Das Enddatum darf nicht vor dem Startdatum liegen.'): '');
 readonly primaryAction={id:'new',label:'Neuen Eintrag anlegen',icon:LucidePlus};
 readonly actions=[{id:'patient',label:'Patientendetails',icon:LucideUserRound},{id:'columns',label:'Spalten anpassen',icon:LucideSlidersHorizontal},{id:'source',label:'Aktenansicht-Quellcode ansehen',icon:LucideCode2}];
 readonly filterAction=computed(()=>({id:'filters',label:'Mila Beispiel · '+this.locale.t(this.kinds.find(k=>k.value===this.kind())?.label??'Alle Einträge')+' · '+this.locale.number(this.visible().length),icon:LucideListFilter}));
 readonly kinds=[{value:'all',label:'Alle Einträge'},{value:'treatment',label:'Behandlungsnotizen'},{value:'conversation',label:'Gesprächsnotizen'},{value:'finance',label:'Abrechnung & Zahlungen'},{value:'billing',label:'Abrechnungen'},{value:'payment',label:'Zahlungen'},{value:'document',label:'Dokumente'}];
 readonly statuses=[{value:'all',label:'Alle Zustände'},{value:'draft',label:'Nur Entwürfe'},{value:'open',label:'Nur offene Rechnungen'}];
 readonly orders=[{value:'newest',label:'Neueste zuerst'},{value:'oldest',label:'Älteste zuerst'}];readonly groups=[{value:'day',label:'Nach Datum'},{value:'type',label:'Nach Eintragsart'},{value:'none',label:'Ohne Gruppierung'}];
 readonly entryKinds=Object.entries(RECORD_KIND_LABELS).filter(([id])=>id!=='document').map(([value,label])=>({value,label}));
 readonly invoices=computed(()=>this.entries().filter(e=>e.kind==='billing'&&this.balanceFor(e.invoiceId)>0).map(e=>({value:e.invoiceId!,label:e.invoiceId+' · '+this.money(this.balanceFor(e.invoiceId))})));
 readonly groupBy=computed<((entry:PatientRecordEntry)=>GoodTableRowGroup)|null>(()=>{const grouping=this.grouping(),order=this.order();this.locale.locale();return grouping==='none'?null:entry=>grouping==='type'?{id:entry.kind,label:this.locale.t(RECORD_KIND_LABELS[entry.kind]),order:['treatment','conversation','document','billing','payment'].indexOf(entry.kind)}:{id:entry.at.slice(0,10),label:this.locale.date(entry.at.slice(0,10),{weekday:'short',day:'numeric',month:'long',year:'numeric'}),order:Number(entry.at.slice(0,10).replaceAll('-',''))*(order==='newest'?-1:1)};});
 readonly columns:readonly GoodTableColumn<PatientRecordEntry>[]=[
  {id:'time',accessorKey:'at',header:'Zeitpunkt',enableSorting:true,meta:{format:'datetime',width:165,minWidth:100,noWrap:true,mobileRole:'detail'}},
  {id:'kind',accessorKey:'kind',header:'Art',meta:{width:150,minWidth:100,mobileRole:'detail'}},
  {id:'content',accessorFn:row=>row.title+' '+row.text,header:'Eintrag',meta:{width:500,minWidth:260,maxWidth:1200,mobileRole:'primary'}},
  {id:'amount',accessorFn:row=>row.amountCents===undefined?null:row.amountCents/100*(row.kind==='payment'?-1:1),header:'Betrag',enableSorting:true,meta:{format:'currency',currency:'EUR',mobileHideEmpty:true,align:'end',width:120,minWidth:90,mobileRole:'detail'}},
  {id:'status',accessorKey:'status',header:'Status',meta:{width:125,minWidth:100,mobileRole:'detail'}},
  {id:'author',accessorKey:'author',header:'Verantwortlich',meta:{width:155,minWidth:100,mobileRole:'detail'}},
 ];
 readonly lineColumns:readonly GoodBasicTableColumn<{label:string;quantity:number;total:number}>[]=[{key:'label',label:'Position'},{key:'quantity',label:'Anzahl',format:'number'},{key:'total',label:'Betrag',format:'currency',currency:'EUR'}];
 readonly markers=patientRecordMarkers;readonly markerLegend=Object.values(RECORD_MARKERS);
 readonly rowId=(entry:PatientRecordEntry)=>entry.id;
 readonly footer=computed(()=>this.locale.t(this.visible().length===1?'Lokale Demo · {count} Eintrag · Gesamtsaldo {amount}':'Lokale Demo · {count} Einträge · Gesamtsaldo {amount}',{count:this.locale.number(this.visible().length),amount:this.money(this.balance().open)}));
 readonly table=viewChild.required(GoodAdvancedTableComponent);readonly recordForm=viewChild(GoodFormComponent);
 balanceFor(invoiceId?:string):number{return invoiceId?this.invoiceBalances().get(invoiceId)??0:0;}
 money(cents:number):string{return this.locale.number(cents/100,{style:'currency',currency:'EUR'});}
 kindLabel(entry:PatientRecordEntry):string{return this.locale.t(RECORD_KIND_LABELS[entry.kind]);}
 stateLabel(entry:PatientRecordEntry):string{return this.locale.t(entry.status==='draft'?'Entwurf':entry.kind==='billing'?(this.balanceFor(entry.invoiceId)>0?'Offen':'Ausgeglichen'):entry.kind==='payment'?'Verbucht':'Dokumentiert');}
 resetFilters():void{this.kind.set('all');this.search.set('');this.from.set('');this.to.set('');this.status.set('all');}
 setDateFilter(which:'from'|'to',value:unknown):void{(which==='from'?this.from:this.to).set(typeof value==='string'?value:'');}
 setOrder(value:unknown):void{if(value==='newest'||value==='oldest'){this.order.set(value);this.table().reset();}}
 openEntry(entry:PatientRecordEntry):void{this.selected.set(entry);this.selectedId.set(entry.id);this.detailsOpen.set(true);}
 newEntry(entry?:PatientRecordEntry):void{this.detailsOpen.set(false);this.editingId.set(entry?.status==='draft'?entry.id:null);this.editor.reset({kind:entry?.kind??'treatment',date:entry?.at.slice(0,10)??'2026-12-05',title:entry?.title??'',text:entry?.text??'',amount:(entry?.amountCents??0)/100,invoice:entry?.invoiceId??'',draft:entry?.status==='draft'});this.editorKind.set(this.editor.controls.kind.value);this.submitted.set(false);this.error.set('');this.editorOpen.set(true);}
 changeEditorKind(value:unknown):void{if(typeof value!=='string')return;this.editorKind.set(value);this.error.set('');}
 recordPayment(entry:PatientRecordEntry):void{this.newEntry();this.editor.patchValue({kind:'payment',title:'Zahlung zu '+entry.invoiceId,text:'Fiktiven Zahlungseingang zuordnen.',invoice:entry.invoiceId,amount:this.balanceFor(entry.invoiceId)/100});this.editorKind.set('payment');}
 save():void{
  this.submitted.set(true);this.error.set('');this.editor.markAllAsTouched();if(this.editor.invalid){this.recordForm()?.focusInvalid();return;}
  const value=this.editor.getRawValue(),kind=value.kind as RecordKind;
  if(!['treatment','conversation','billing','payment'].includes(kind))return;
  if(!value.title.trim()||!value.text.trim()){this.error.set(this.locale.t('Bitte Titel und Text ergänzen.'));return;}
  const cents=Math.round(Number(value.amount)*100);
  if(['billing','payment'].includes(kind)&&(!Number.isFinite(cents)||cents<=0)){this.error.set(this.locale.t('Bitte einen positiven Betrag eingeben.'));return;}
  if(kind==='payment'&&(!this.invoices().some(i=>i.value===value.invoice)||cents>this.balanceFor(value.invoice))){this.error.set(this.locale.t('Zahlung und offene Rechnung passen nicht zusammen.'));return;}
  const previous=this.entries().find(e=>e.id===this.editingId());if(previous&&previous.status!=='draft')return;
  const id=previous?.id??'E-'+(++this.sequence),invoiceId=kind==='billing'?'RE-DEMO-'+id:kind==='payment'?value.invoice:undefined;
  const entry:PatientRecordEntry={...(previous?.markers!==undefined?{markers:previous.markers}:{}),id,at:value.date+'T12:00:00',kind,title:value.title.trim(),text:value.text.trim(),author:'Dr. Nora Demo',status:['treatment','conversation'].includes(kind)&&value.draft?'draft':'final',...(['billing','payment'].includes(kind)?{amountCents:cents,invoiceId}:{}),...(kind==='billing'?{lines:[{label:value.title.trim(),quantity:1,total:cents/100}]}:{})};
  this.entries.update(entries=>previous?entries.map(e=>e.id===id?entry:e):[entry,...entries]);this.editorOpen.set(false);this.resetFilters();this.openEntry(entry);
 }
}
