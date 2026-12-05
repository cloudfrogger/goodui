import { GoodTranslatePipe, GoodLocaleService } from '@cloudfrogger/goodui';
import { Component, inject, model, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { GoodModalComponent, GoodModalHeaderComponent, GoodModalFooterComponent, GoodButtonComponent, GoodInputComponent, GoodTextareaComponent, GoodSwitchComponent, GoodNotificationCenter, GoodSelectComponent, GoodDateInputComponent } from '@cloudfrogger/goodui';
import { Project, WorkspaceStore } from './workspace.store';
@Component({selector:'project-dialog',standalone:true,imports:[GoodTranslatePipe,FormsModule,GoodModalComponent,GoodModalHeaderComponent,GoodModalFooterComponent,GoodButtonComponent,GoodInputComponent,GoodTextareaComponent,GoodSwitchComponent,GoodSelectComponent,GoodDateInputComponent],template:`
 <good-modal [(open)]="open" size="default" mobilePresentation="dialog">
  <good-modal-header [title]="(editing()?'Projekt bearbeiten':'Ein neues Projekt') | goodT" [description]="'Ein klarer Anfang für deine nächste Idee.' | goodT" />
  <form id="project-form" class="project-form" (ngSubmit)="save()">
   <good-input [label]="'Projektname' | goodT" [showLabel]="true" [placeholder]="'Wie heißt dein Projekt?' | goodT" name="name" [(ngModel)]="name" [required]="true" [error]="invalid()" />
   @if(invalid()){<p class="field-error">{{'Bitte gib einen Projektnamen ein.' | goodT}}</p>}
   <good-textarea [label]="'Beschreibung' | goodT" [showLabel]="true" [placeholder]="'Was möchtest du erreichen?' | goodT" name="description" [(ngModel)]="description" [rows]="3" />
   <div class="form-two"><good-input [label]="'Verantwortlich' | goodT" [showLabel]="true" name="owner" [(ngModel)]="owner" /><good-select [label]="'Status' | goodT" [showLabel]="true" name="status" [(ngModel)]="status" [options]="statuses" /></div>
   <good-date-input [label]="'Zieldatum' | goodT" [showLabel]="true" name="date" [(ngModel)]="date" [locale]="locale.locale()" [disabledWeekdays]="[]" />
   <div class="setting-row"><div><strong>{{'Benachrichtigungen' | goodT}}</strong><small>{{'Über Änderungen informiert bleiben' | goodT}}</small></div><good-switch [label]="'Projektbenachrichtigungen' | goodT" [(checked)]="enabled" /></div>
  </form>
  <good-modal-footer><good-button variant="outline" (click)="open.set(false)">{{'Abbrechen' | goodT}}</good-button><good-button (click)="save()">{{(editing()?'Änderungen speichern':'Projekt erstellen') | goodT}}</good-button></good-modal-footer>
 </good-modal>`})
export class ProjectDialogComponent {
 readonly locale=inject(GoodLocaleService);

 readonly open=model(false);readonly store=inject(WorkspaceStore);private notifications=inject(GoodNotificationCenter);
 readonly editing=signal<Project|null>(null);readonly name=signal('');readonly description=signal('');readonly owner=signal('Team Product');readonly status=signal('In Arbeit');readonly date=signal('2026-12-15');readonly enabled=signal(true);readonly invalid=signal(false);
 readonly statuses=[{value:'In Arbeit',label:'In Arbeit'},{value:'Review',label:'Review'},{value:'Abgeschlossen',label:'Abgeschlossen'}];
 show(project?:Project){this.editing.set(project||null);this.name.set(project?.name||'');this.description.set(project?.description||'');this.owner.set(project?.owner||'Team Product');this.status.set(project?.status||'In Arbeit');this.date.set(project?.date||'2026-12-15');this.enabled.set(project?.enabled??true);this.invalid.set(false);this.open.set(true);}
 save(){if(!this.name().trim()){this.invalid.set(true);return;}const old=this.editing();this.store.save({id:old?.id||'GUI-'+Date.now().toString().slice(-6),name:this.name().trim(),description:this.description(),owner:this.owner(),status:this.status() as Project['status'],date:this.date(),enabled:this.enabled(),category:old?.category||'Produkt',progress:this.status()==='Abgeschlossen'?100:old?.progress||0,color:old?.color||'blue'});this.open.set(false);this.notifications.publish({title:old?'Projekt aktualisiert':'Projekt erstellt',message:this.name(),tone:'success',duration:3500});}
}
