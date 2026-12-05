import { GoodDatePipe, GoodTranslatePipe, GoodLocaleService } from '@cloudfrogger/goodui';
import { GoodExampleGridComponent } from '@cloudfrogger/goodui';
import { examples } from './examples/examples.data';
import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GoodButtonComponent, GoodBadgeComponent, GoodProgressComponent, GoodTableComponent, GoodTableCellDirective, GoodTableColumn, GoodLineChartComponent, GoodChartAxisComponent, GoodChartLineComponent, GoodChartDataSource, GoodAvatarComponent, LucidePlus, LucideDownload } from '@cloudfrogger/goodui';
import { IconComponent } from './icon';
import { Project, WorkspaceStore } from './workspace.store';
import { ProjectDialogComponent } from './project-dialog';
@Component({selector:'studio-dashboard',standalone:true,imports:[GoodTranslatePipe,GoodExampleGridComponent,GoodDatePipe,RouterLink,IconComponent,GoodButtonComponent,GoodBadgeComponent,GoodProgressComponent,GoodTableComponent,GoodTableCellDirective,GoodLineChartComponent,GoodChartAxisComponent,GoodChartLineComponent,GoodAvatarComponent,ProjectDialogComponent],templateUrl:'./dashboard.html'})
export class DashboardComponent {
 readonly locale=inject(GoodLocaleService);

 readonly examples=examples;
 readonly store=inject(WorkspaceStore);readonly dialog=viewChild.required(ProjectDialogComponent);readonly plus=LucidePlus;readonly download=LucideDownload;
 readonly focusOpen=signal(window.matchMedia('(min-width:981px)').matches);
 readonly tab=signal('Alle Projekte');readonly range=signal('Diese Woche');readonly tableSearch=signal('');
 readonly tabs=['Alle Projekte','In Arbeit','Review','Abgeschlossen'];
 readonly rows=computed(()=>this.store.projects().filter(p=>this.tab()==='Alle Projekte'||p.status===this.tab()));
 readonly columns:GoodTableColumn<Project>[]=[{id:'name',accessorKey:'name',enableSorting:true,header:'Projekt',meta:{mobileRole:'primary'}},{id:'status',accessorKey:'status',enableSorting:true,header:'Status'},{id:'progress',accessorKey:'progress',enableSorting:true,header:'Fortschritt'},{id:'owner',accessorKey:'owner',enableSorting:true,header:'Verantwortlich'},{id:'date',accessorKey:'date',enableSorting:true,header:'Zieldatum'}];
 readonly source=computed<GoodChartDataSource[]>(()=>[{id:'activity',keys:[{key:'day',type:'category'},{key:'current',type:'number'},{key:'last',type:'number'}],rows:(this.range()==='Diese Woche'?['Mo','Di','Mi','Do','Fr','Sa','So']:['KW 46','KW 47','KW 48','KW 49']).map((day,i)=>({day:this.range()==='Diese Woche'?this.locale.date(new Date(2026,10,30+i),{weekday:'short'}):this.locale.t('Woche')+' '+(46+i),current:(this.range()==='Diese Woche'?[12,18,14,27,23,32,38]:[54,71,68,94])[i],last:(this.range()==='Diese Woche'?[8,12,10,18,15,23,22]:[41,53,61,72])[i]}))}]);
 readonly taskCount=computed(()=>this.store.tasks().filter(Boolean).length);
 readonly matchingCount=computed(()=>this.rows().filter(p=>[p.name,p.status,p.progress,p.owner,p.date].join(' ').toLowerCase().includes(this.tableSearch().toLowerCase())).length);
 readonly growth=computed(()=>{const rows=this.source()[0].rows;const current=rows.reduce((n,r)=>n+Number(r['current']),0);const last=rows.reduce((n,r)=>n+Number(r['last']),0);return this.locale.number((current/last-1)*100,{minimumFractionDigits:1,maximumFractionDigits:1});});
 readonly rowId=(p:Project)=>p.id;
 statusColor(status:string){return status==='Abgeschlossen'?'success':status==='Review'?'warning':'info';}
 toggleTask(i:number){this.store.tasks.update(t=>t.map((v,n)=>n===i?!v:v));}
 export(){const quote=(v:unknown)=>'"'+String(v??'').replaceAll('"','""')+'"';const csv='\uFEFF'+[['ID','Projekt','Status','Fortschritt','Verantwortlich','Zieldatum'],...this.rows().map(p=>[p.id,p.name,p.status,p.progress,p.owner,p.date])].map(r=>r.map(quote).join(';')).join('\r\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='goodui-projekte.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
}
