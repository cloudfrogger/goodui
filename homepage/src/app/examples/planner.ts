import { GoodResizableComponent, GoodResizablePaneComponent, GoodTranslatePipe, GoodLocaleService } from '@cloudfrogger/goodui';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { GoodWorkspaceCommandbarComponent, GoodSelectValue, GoodCalendarView, goodCalendarStartOfWeek, goodCalendarAddDays, GoodFillHostDirective, GoodWorkspaceComponent,  GoodWorkspaceBodyComponent, GoodWorkspacePaneComponent,  GoodScrollAreaComponent, GoodStackComponent, GoodNavListComponent,  GoodExampleSourceComponent,
 GoodActionGroupComponent, GoodButtonComponent, GoodCalendarComponent, GoodMonthCalendarComponent, GoodCalendarEventInput, GoodCalendarEvent, GoodCalendarMove, GoodCalendarResize, GoodCalendarEmptyAction, GoodDateInputComponent, GoodInputComponent, GoodTextareaComponent, GoodSelectComponent, GoodModalComponent, GoodModalHeaderComponent, GoodModalFooterComponent, GoodErrorTextComponent, GoodNotificationCenter, GoodHeading3Component,
 LucideChevronLeft, LucideChevronRight, LucideCalendarDays, LucidePlus, LucideCode2, LucideSparkles, LucideTrash2, LucideCalendarCheck2, LucideCircle } from '@cloudfrogger/goodui';
import { exampleSources } from './source.generated';

type Entry=GoodCalendarEventInput & {category:string};
const categoryMarkers:Record<string,NonNullable<Entry['marker']>>={team:'teal',design:'violet',focus:'amber',personal:'teal'};
const categoryTones:Record<string,'primary'|'secondary'|'tertiary'>={team:'secondary',design:'primary',focus:'tertiary',personal:'secondary'};
const seed:Entry[]=[
 {id:'p1',title:'Die Woche gemeinsam starten',start:'2026-11-30T09:00:00',end:'2026-11-30T10:00:00',marker:'blue',category:'team',description:'Kurzer Blick auf Prioritäten und offene Fragen.',resizable:true},
 {id:'p2',title:'Zeit für gute Ideen',start:'2026-11-30T11:00:00',end:'2026-11-30T12:30:00',marker:'violet',category:'design',description:'Konzentriert an den nächsten Entwürfen arbeiten.',resizable:true},
 {id:'p3',title:'Research Sync',start:'2026-12-01T09:30:00',end:'2026-12-01T10:30:00',marker:'teal',category:'team',description:'Beobachtungen aus den letzten Interviews teilen.',resizable:true},
 {id:'p4',title:'Produkt weiterdenken',start:'2026-12-01T13:00:00',end:'2026-12-01T14:30:00',marker:'amber',category:'design',description:'Gemeinsam die nächsten Schritte skizzieren.',resizable:true},
 {id:'p5',title:'Fokuszeit',start:'2026-12-02T09:00:00',end:'2026-12-02T11:00:00',marker:'indigo',category:'focus',description:'Ohne Meetings an einem wichtigen Thema arbeiten.',resizable:true},
 {id:'p6',title:'Design System Review',start:'2026-12-02T14:00:00',end:'2026-12-02T15:00:00',marker:'violet',category:'design',description:'Komponenten und neue Zustände gemeinsam prüfen.',resizable:true},
 {id:'p7',title:'Ein frischer Blick aufs UI',start:'2026-12-03T10:00:00',end:'2026-12-03T11:15:00',marker:'violet',category:'design',description:'Mail, Planner und mobile Workspaces im Review.',resizable:true},
 {id:'p8',title:'Luft holen & Mittagspause',start:'2026-12-03T12:30:00',end:'2026-12-03T13:15:00',marker:'green',category:'personal',description:'Eine bewusste Pause ohne Bildschirm.',resizable:true},
 {id:'p9',title:'Prototypen bauen',start:'2026-12-03T14:00:00',end:'2026-12-03T16:00:00',marker:'blue',category:'focus',description:'Die neue Workspace-Basis mit echten Beispielen testen.',resizable:true},
 {id:'p10',title:'Roadmap & nächste Schritte',start:'2026-12-04T09:00:00',end:'2026-12-04T10:00:00',marker:'amber',category:'team',description:'Prioritäten für die kommende Woche festlegen.',resizable:true},
 {id:'p11',title:'Kundenperspektive',start:'2026-12-04T11:00:00',end:'2026-12-04T12:00:00',marker:'sky',category:'team',description:'Offene Fragen in einem kurzen Gespräch klären.',resizable:true},
 {id:'p12',title:'Die Woche gut abschließen',start:'2026-12-04T15:00:00',end:'2026-12-04T16:00:00',marker:'teal',category:'team',description:'Fortschritte festhalten und Danke sagen.',resizable:true},
];
@Component({selector:'studio-planner-example',standalone:true,hostDirectives:[GoodFillHostDirective],
 imports:[GoodResizableComponent,GoodResizablePaneComponent,GoodTranslatePipe,GoodActionGroupComponent,GoodWorkspaceCommandbarComponent,FormsModule,GoodWorkspaceComponent,GoodWorkspaceBodyComponent,GoodWorkspacePaneComponent,GoodScrollAreaComponent,GoodStackComponent,GoodNavListComponent,GoodExampleSourceComponent,GoodButtonComponent,GoodCalendarComponent,GoodMonthCalendarComponent,GoodDateInputComponent,GoodInputComponent,GoodTextareaComponent,GoodSelectComponent,GoodModalComponent,GoodModalHeaderComponent,GoodModalFooterComponent,GoodErrorTextComponent],templateUrl:'./planner.html'})
export class PlannerExampleComponent {
 readonly split=signal(28);
 readonly locale=inject(GoodLocaleService);

 readonly sources=exampleSources.planner;readonly notifications=inject(GoodNotificationCenter);readonly icons={previous:LucideChevronLeft,next:LucideChevronRight,calendar:LucideCalendarDays,plus:LucidePlus,code:LucideCode2,spark:LucideSparkles,trash:LucideTrash2,done:LucideCalendarCheck2,circle:LucideCircle};
 readonly pane=signal('calendar');readonly date=signal(new Date(2026,11,3));readonly selectedDay=signal<string|null>('2026-12-03');readonly calendarView=signal<'month'|'week'|'day'|'list'>(window.matchMedia('(max-width:760px)').matches?'day':'week');readonly category=signal('all');readonly entries=signal<Entry[]>(this.load());readonly visible=computed(()=>this.entries().filter(e=>this.category()==='all'||e.category===this.category()).map(e=>({...e,marker:categoryMarkers[e.category]||'violet' as const})));
 readonly primaryAction={id:'create',label:'Neuen Termin anlegen',icon:LucidePlus};
 readonly actions=[{id:'today',label:'Heute',icon:LucideCalendarDays},{id:'demo',label:'Beispielwoche zeigen',icon:LucideCalendarCheck2},{id:'source',label:'Planner-Quellcode ansehen',icon:LucideCode2}];
 readonly viewOptions=[{value:'day',label:'Tag'},{value:'week',label:'Woche'},{value:'month',label:'Monat'},{value:'list',label:'Agenda'}];
 readonly periodAction=computed(()=>{
  const day=this.date(),view=this.calendarView(),short=new Intl.DateTimeFormat(this.locale.locale(),{day:'numeric',month:'short'});
  let label=view==='month'?new Intl.DateTimeFormat(this.locale.locale(),{month:'long',year:'numeric'}).format(day):view==='day'?new Intl.DateTimeFormat(this.locale.locale(),{weekday:'short',day:'numeric',month:'short'}).format(day):short.format(day)+' · Agenda';
  if(view==='week'){const start=goodCalendarStartOfWeek(day,1);label=short.format(start)+' – '+short.format(goodCalendarAddDays(start,6));}
  return {id:'planning',label,icon:LucideCalendarDays};
 });
 setCalendarView(value:GoodSelectValue,calendar:GoodCalendarComponent){if(typeof value==='string'&&this.viewOptions.some(v=>v.value===value)){calendar.setView(value as GoodCalendarView);}}
 showToday(){this.changeDate(new Date());this.pane.set('calendar');}
 showDemo(){this.changeDate(new Date(2026,11,3));this.pane.set('calendar');}
 readonly month=computed(()=>this.dayKey(this.date()).slice(0,7));readonly highlights=computed(()=>this.entries().map(e=>({date:this.dayKey(new Date(e.start)),color:categoryMarkers[e.category]||'violet' as const,label:e.title})));
 readonly filters=computed(()=>[{id:'all',label:'Alle Kalender',icon:LucideCalendarDays,count:this.entries().length},{id:'team',label:'Team',tone:'secondary' as const,count:this.entries().filter(e=>e.category==='team').length},{id:'design',label:'Design',tone:'primary' as const,count:this.entries().filter(e=>e.category==='design').length},{id:'focus',label:'Fokus',tone:'tertiary' as const,count:this.entries().filter(e=>e.category==='focus').length},{id:'personal',label:'Persönlich',tone:'secondary' as const,count:this.entries().filter(e=>e.category==='personal').length}]);
 readonly dayItems=computed(()=>this.entries().filter(e=>this.dayKey(new Date(e.start))===this.selectedDay()).sort((a,b)=>+new Date(a.start)-+new Date(b.start)).map(e=>({id:e.id,label:new Date(e.start).toLocaleTimeString(this.locale.locale(),{hour:'2-digit',minute:'2-digit'}),description:e.title,tone:categoryTones[e.category]||'primary'})));
 readonly modalOpen=signal(false);readonly editId=signal<string|null>(null);readonly title=signal('');readonly eventDate=signal('2026-12-03');readonly startTime=signal('10:00');readonly endTime=signal('11:00');readonly eventCategory=signal('design');readonly description=signal('');readonly error=signal('');
 readonly categoryOptions=[{value:'team',label:'Team'},{value:'design',label:'Design'},{value:'focus',label:'Fokus'},{value:'personal',label:'Persönlich'}];
 constructor(){effect(()=>localStorage.setItem('goodui-planner-demo-v1',JSON.stringify(this.entries())));}
 private load(){try{const data=JSON.parse(localStorage.getItem('goodui-planner-demo-v1')||'null');return Array.isArray(data)&&data.every(e=>e.id&&e.title&&Number.isFinite(+new Date(e.start))&&+new Date(e.end)>+new Date(e.start))?data:seed;}catch{return seed;}}
 dayKey(date:Date){return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;}
 pickDay(value:string|null){if(!value)return;this.selectedDay.set(value);this.date.set(new Date(value+'T12:00:00'));this.pane.set('calendar');}
 changeDate(value:Date){this.date.set(value);this.selectedDay.set(this.dayKey(value));}
 openEvent(event:GoodCalendarEvent|Entry){this.editId.set(event.id);this.title.set(event.title);this.eventDate.set(this.dayKey(new Date(event.start)));this.startTime.set(new Date(event.start).toTimeString().slice(0,5));this.endTime.set(new Date(event.end).toTimeString().slice(0,5));this.eventCategory.set(this.entries().find(e=>e.id===event.id)?.category||'design');this.description.set(event.description||'');this.error.set('');this.modalOpen.set(true);}
 openById(id:string){const entry=this.entries().find(e=>e.id===id);if(entry)this.openEvent(entry);}
 newEvent(action?:GoodCalendarEmptyAction){const start=action?.start||new Date((this.selectedDay()||'2026-12-03')+'T10:00:00');const end=action?.end||new Date(+start+3600000);this.editId.set(null);this.title.set('');this.eventDate.set(this.dayKey(start));this.startTime.set(start.toTimeString().slice(0,5));this.endTime.set(end.toTimeString().slice(0,5));this.eventCategory.set('design');this.description.set('');this.error.set('');this.modalOpen.set(true);}
 save(){const validTime=(t:string)=>/^([01]\d|2[0-3]):[0-5]\d$/.test(t);const start=new Date(this.eventDate()+'T'+this.startTime()+':00');const end=new Date(this.eventDate()+'T'+this.endTime()+':00');if(!this.title().trim()||!validTime(this.startTime())||!validTime(this.endTime())||!Number.isFinite(+start)||!(end>start)){this.error.set('Bitte Titel, Datum und gültige Uhrzeiten eingeben. Das Ende muss nach dem Start liegen.');return;}const colors=categoryMarkers;const event:Entry={id:this.editId()||crypto.randomUUID(),title:this.title().trim(),start:start.toISOString(),end:end.toISOString(),description:this.description(),marker:colors[this.eventCategory()]||'blue',category:this.eventCategory(),resizable:true};this.entries.update(all=>all.some(e=>e.id===event.id)?all.map(e=>e.id===event.id?event:e):[...all,event]);this.modalOpen.set(false);this.pickDay(this.eventDate());this.notifications.publish({title:'Termin lokal gespeichert',message:event.title,tone:'success',duration:3000});}
 move(change:GoodCalendarMove|GoodCalendarResize){this.entries.update(all=>all.map(e=>e.id===change.event.id?{...e,start:change.start.toISOString(),end:change.end.toISOString()}:e));}
 remove(){const id=this.editId();const removed=this.entries().find(e=>e.id===id);if(!removed)return;this.entries.update(all=>all.filter(e=>e.id!==id));this.modalOpen.set(false);this.notifications.publish({title:'Demo-Termin entfernt',message:removed.title,tone:'neutral',duration:6500,actions:[{label:'Rückgängig',run:()=>this.entries.update(all=>all.some(e=>e.id===removed.id)?all:[...all,removed])}]});}
}
