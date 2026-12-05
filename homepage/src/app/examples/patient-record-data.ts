import type {GoodRecordMarker} from '@cloudfrogger/goodui';
export type RecordKind='treatment'|'conversation'|'billing'|'payment'|'document';
export interface RecordLine {label:string;quantity:number;total:number;}
export type RecordMarkerId='clinical'|'communication'|'billing'|'payment'|'followup';
export interface PatientRecordEntry {readonly markers?:readonly RecordMarkerId[];id:string;at:string;kind:RecordKind;title:string;text:string;author:string;status:'draft'|'final';amountCents?:number;invoiceId?:string;lines?:readonly RecordLine[];relatedId?:string;}
export const RECORD_KIND_LABELS:Record<RecordKind,string>={treatment:'Behandlungsnotiz',conversation:'Gesprächsnotiz',billing:'Abrechnung',payment:'Zahlung',document:'Dokument'};

export const RECORD_MARKERS:Readonly<Record<RecordMarkerId,GoodRecordMarker>>={
 clinical:{id:'clinical',label:'Behandlung',tone:'primary',color:'blue'},communication:{id:'communication',label:'Gespräch',tone:'secondary',color:'teal'},billing:{id:'billing',label:'Abrechnung',tone:'tertiary',color:'amber'},payment:{id:'payment',label:'Zahlung',tone:'secondary',color:'teal'},followup:{id:'followup',label:'Wiedervorlage',tone:'tertiary',color:'amber'},
};
export const RECORD_DEFAULT_MARKERS:Readonly<Partial<Record<RecordKind,readonly RecordMarkerId[]>>>={treatment:['clinical'],billing:['billing'],payment:['payment']};
export function patientRecordMarkers(entry:Pick<PatientRecordEntry,'kind'|'markers'>):readonly GoodRecordMarker[]{return (entry.markers??RECORD_DEFAULT_MARKERS[entry.kind]??[]).map(id=>RECORD_MARKERS[id]).filter(Boolean);}
/** Entirely fictitious, deliberately unrelated to the uploaded patient's history. */
export const PATIENT_RECORD_SEED:readonly PatientRecordEntry[]=[
 {id:'E-024',at:'2026-12-05T10:15:00',kind:'treatment',title:'Verlaufskontrolle',text:'Befinden und bisherigen Verlauf gemeinsam besprochen. Angaben der Patientin und durchgeführte Maßnahmen dokumentiert. Nächste Kontrolle ist vereinbart.',author:'Dr. Nora Demo',status:'final'},
 {id:'E-023',markers:['communication'],at:'2026-12-05T10:05:00',kind:'conversation',title:'Rückfrage zum letzten Termin',text:'Offene Fragen zum Ablauf geklärt. Die Patientin möchte den vereinbarten Termin beibehalten.',author:'Lea Beispiel',status:'final'},
 {id:'E-022',markers:['followup'],at:'2026-12-05T09:50:00',kind:'treatment',title:'Dokumentation ergänzen',text:'Entwurf: Rückmeldung zum Termin und ergänzende Beobachtungen eintragen.',author:'Dr. Nora Demo',status:'draft'},
 {id:'E-021',at:'2026-12-03T11:25:00',kind:'billing',title:'Rechnung RE-2026-104',text:'Verlaufsgespräch und dokumentierte Behandlung. Teilzahlung eingegangen; Restbetrag noch offen.',author:'Lea Beispiel',status:'final',amountCents:12000,invoiceId:'RE-2026-104',lines:[{label:'Verlaufsgespräch · Demo',quantity:1,total:40},{label:'Behandlung · Demo',quantity:1,total:80}]},
 {id:'E-020',at:'2026-12-03T11:10:00',kind:'treatment',title:'Behandlung dokumentiert',text:'Vereinbarte Maßnahmen durchgeführt und Verlauf festgehalten. Organisatorische Hinweise für den nächsten Besuch erläutert.',author:'Dr. Nora Demo',status:'final'},
 {id:'E-019',at:'2026-12-03T10:40:00',kind:'document',title:'Befundbericht zur Akte',text:'Fiktiver Befundbericht eingegangen und zugeordnet. Dokument wurde zur Vorbereitung des Gesprächs gesichtet. Es ist keine echte Datei hinterlegt.',author:'Lea Beispiel',status:'final'},
 {id:'E-018',at:'2026-12-04T08:30:00',kind:'payment',title:'Teilzahlung zu RE-2026-104',text:'Fiktiver Zahlungseingang per Überweisung zugeordnet.',author:'Lea Beispiel',status:'final',amountCents:7000,invoiceId:'RE-2026-104'},
 {id:'E-017',markers:['communication','followup'],at:'2026-11-26T14:20:00',kind:'conversation',title:'Telefonische Rückmeldung',text:'Patientin berichtet über den bisherigen Verlauf. Rückfrage an die behandelnde Person weitergegeben und Wiedervorlage zum Termin notiert.',author:'Lea Beispiel',status:'final'},
 {id:'E-016',at:'2026-11-20T09:45:00',kind:'billing',title:'Rechnung RE-2026-098',text:'Besprechung und Behandlung laut Dokumentation. Rechnung vollständig ausgeglichen.',author:'Lea Beispiel',status:'final',amountCents:9500,invoiceId:'RE-2026-098',lines:[{label:'Besprechung · Demo',quantity:1,total:25},{label:'Behandlung · Demo',quantity:1,total:70}]},
 {id:'E-015',at:'2026-11-20T10:00:00',kind:'payment',title:'Kartenzahlung zu RE-2026-098',text:'Fiktive Kartenzahlung vollständig verbucht.',author:'Lea Beispiel',status:'final',amountCents:9500,invoiceId:'RE-2026-098'},
 {id:'E-014',markers:[],at:'2026-11-20T09:25:00',kind:'treatment',title:'Verlauf und Maßnahmen',text:'Rückmeldung erfasst, vereinbarte Maßnahmen durchgeführt und weitere Beobachtungen dokumentiert.',author:'Dr. Nora Demo',status:'final'},
 {id:'E-013',at:'2026-11-12T16:10:00',kind:'conversation',title:'Terminabstimmung',text:'Folgetermin abgestimmt. Die Patientin bringt ihre Unterlagen zum nächsten Besuch mit.',author:'Lea Beispiel',status:'final'},
 {id:'E-012',at:'2026-11-06T12:15:00',kind:'document',title:'Einwilligung · Demo',text:'Fiktiver organisatorischer Eintrag: Information zum Praxisablauf ausgehändigt und dokumentiert. Keine rechtsverbindliche Einwilligung in dieser Demo.',author:'Lea Beispiel',status:'final'},
 {id:'E-011',at:'2026-11-06T11:30:00',kind:'billing',title:'Rechnung RE-2026-091',text:'Erstgespräch und Aufnahme der Vorgeschichte. Vollständig ausgeglichen.',author:'Lea Beispiel',status:'final',amountCents:15000,invoiceId:'RE-2026-091',lines:[{label:'Erstgespräch · Demo',quantity:1,total:150}]},
 {id:'E-010',at:'2026-11-09T08:15:00',kind:'payment',title:'Überweisung zu RE-2026-091',text:'Fiktiver Zahlungseingang der Rechnung zugeordnet.',author:'Lea Beispiel',status:'final',amountCents:15000,invoiceId:'RE-2026-091'},
 {id:'E-009',at:'2026-11-06T10:00:00',kind:'treatment',title:'Erstgespräch und Vorgeschichte',text:'Anliegen, bisherige Vorgeschichte und Erwartungen gemeinsam erfasst. Vorliegende Unterlagen geordnet und den nächsten Ablauf besprochen.',author:'Dr. Nora Demo',status:'final'},
 {id:'E-008',at:'2026-11-04T15:40:00',kind:'conversation',title:'Vorbereitung des Ersttermins',text:'Organisatorische Fragen beantwortet und benötigte Unterlagen erläutert.',author:'Lea Beispiel',status:'final'},
 {id:'E-007',at:'2026-10-28T09:10:00',kind:'document',title:'Übermittelte Unterlagen',text:'Fiktive Unterlagen zur Vorbereitung erfasst. Herkunft und Eingangsdatum dokumentiert.',author:'Lea Beispiel',status:'final'},
];
export function recordBalance(entries:readonly PatientRecordEntry[],invoiceId?:string):{billed:number;paid:number;open:number}{
 const records=entries.filter(e=>e.status==='final'&&(!invoiceId||e.invoiceId===invoiceId));
 const billed=records.filter(e=>e.kind==='billing').reduce((n,e)=>n+(e.amountCents??0),0);
 const paid=records.filter(e=>e.kind==='payment').reduce((n,e)=>n+(e.amountCents??0),0);
 return {billed,paid,open:billed-paid};
}
export function recordInvoiceBalances(entries:readonly PatientRecordEntry[]):ReadonlyMap<string,number>{
 const result=new Map<string,number>();for(const entry of entries){if(entry.status!=='final'||!entry.invoiceId||!['billing','payment'].includes(entry.kind))continue;result.set(entry.invoiceId,(result.get(entry.invoiceId)??0)+(entry.amountCents??0)*(entry.kind==='payment'?-1:1));}return result;
}
export interface RecordFilters {kind:string;search:string;from:string;to:string;status:string;order:'newest'|'oldest';}
export function filterPatientRecords(entries:readonly PatientRecordEntry[],filter:RecordFilters):PatientRecordEntry[]{
 const balances=filter.status==='open'?recordInvoiceBalances(entries):null;
 const terms=filter.search.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
 return entries.filter(e=>{
  if(filter.kind!=='all'&&(filter.kind==='finance'?!['billing','payment'].includes(e.kind):e.kind!==filter.kind))return false;
  const day=e.at.slice(0,10);if((filter.from&&day<filter.from)||(filter.to&&day>filter.to))return false;
  if(filter.status==='draft'&&e.status!=='draft')return false;
  if(filter.status==='open'&&(e.kind!=='billing'||(balances?.get(e.invoiceId??'')??0)<=0))return false;
  return terms.every(term=>[e.title,e.text,e.author,e.invoiceId??'',RECORD_KIND_LABELS[e.kind],day].join(' ').toLocaleLowerCase().includes(term));
 }).sort((a,b)=>(filter.order==='newest'?-1:1)*(a.at.localeCompare(b.at)||a.id.localeCompare(b.id)));
}
