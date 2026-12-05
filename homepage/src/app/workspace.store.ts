import { Injectable, computed, effect, signal } from '@angular/core';
export interface Project {id:string;name:string;description:string;category:string;status:'In Arbeit'|'Review'|'Abgeschlossen';progress:number;owner:string;date:string;color:string;enabled:boolean;}
const initial:Project[]=[
 {id:'GUI-104',name:'Design System 2.0',description:'Ein konsistentes System für alle digitalen Produkte.',category:'Design',status:'In Arbeit',progress:72,owner:'Team Design',date:'2026-12-08',color:'violet',enabled:true},
 {id:'GUI-105',name:'Customer Portal',description:'Der neue zentrale Bereich für unsere Kunden.',category:'Produkt',status:'Review',progress:90,owner:'Team Product',date:'2026-12-05',color:'blue',enabled:true},
 {id:'GUI-106',name:'Mobile Experience',description:'Kompakte Abläufe für kleine Bildschirme.',category:'Entwicklung',status:'In Arbeit',progress:48,owner:'Team Mobile',date:'2026-12-12',color:'orange',enabled:true},
 {id:'GUI-107',name:'Analytics Dashboard',description:'Aussagekräftige Kennzahlen auf einen Blick.',category:'Produkt',status:'In Arbeit',progress:64,owner:'Team Data',date:'2026-12-10',color:'green',enabled:false},
 {id:'GUI-108',name:'Onboarding Flow',description:'Ein klarer Einstieg mit wenigen Schritten.',category:'Design',status:'Abgeschlossen',progress:100,owner:'Team Design',date:'2026-12-02',color:'pink',enabled:true},
 {id:'GUI-109',name:'API Documentation',description:'Die neue Referenz für unsere Schnittstellen.',category:'Entwicklung',status:'Review',progress:86,owner:'Team Platform',date:'2026-12-06',color:'cyan',enabled:true},
];
@Injectable({providedIn:'root'})
export class WorkspaceStore {
 readonly projects=signal<Project[]>(this.read());
 readonly completed=computed(()=>this.projects().filter(p=>p.status==='Abgeschlossen').length);
 readonly active=computed(()=>this.projects().filter(p=>p.status==='In Arbeit').length);
 readonly reviews=computed(()=>this.projects().filter(p=>p.status==='Review').length);
 readonly compact=signal(localStorage.getItem('studio-density')!=='comfortable');
 readonly cards=signal(localStorage.getItem('studio-mobile')!=='scroll');
 readonly themeId=signal(localStorage.getItem('studio-theme-id')==='shadcn'?'ink':localStorage.getItem('studio-theme-id')||'carbon');
 readonly accent=signal(localStorage.getItem('studio-accent') || 'blue');
 readonly tasks=signal([false,false,true]);
 constructor(){effect(()=>localStorage.setItem('studio-theme-id',this.themeId()));effect(()=>localStorage.setItem('studio-projects',JSON.stringify(this.projects())));effect(()=>{localStorage.setItem('studio-density',this.compact()?'compact':'comfortable');document.documentElement.dataset['density']=this.compact()?'compact':'comfortable';});effect(()=>localStorage.setItem('studio-mobile',this.cards()?'cards':'scroll'));effect(()=>{localStorage.setItem('studio-accent',this.accent());document.documentElement.dataset['accent']=this.accent();});}
 private read():Project[]{try {const value=JSON.parse(localStorage.getItem('studio-projects')||'null');return Array.isArray(value)&&value.every(p=>p.id&&p.name&&p.status)?value:initial;}catch{return initial;}}
 save(project:Project){this.projects.update(rows=>rows.some(p=>p.id===project.id)?rows.map(p=>p.id===project.id?project:p):[project,...rows]);}
}
