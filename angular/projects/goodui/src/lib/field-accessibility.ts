import {DOCUMENT} from '@angular/common';
import {ChangeDetectionStrategy,Component,Directive,ElementRef,computed,effect,inject,input} from '@angular/core';
import {GoodTranslatePipe} from './locale';
import {goodControlTabIndex,goodDescriptionIds,goodShortcutMatches} from './accessibility-utils';
let nextFieldId=0;
/** Additive field API. Existing CVAs, validators, labels and describedBy bindings stay intact. */
@Directive()
export abstract class GoodFieldAccessibility {
 readonly helpText=input('');
 readonly errorText=input('');
 readonly ariaDescription=input('');
 readonly labelledBy=input('');
 readonly controlTabIndex=input(0,{transform:goodControlTabIndex});
 readonly shortcut=input('');
 readonly shortcutEnabled=input(true);
 protected readonly generatedFieldId=`good-field-${++nextFieldId}`;
 protected readonly fieldElement=inject<ElementRef<HTMLElement>>(ElementRef);
 private readonly fieldDocument=inject(DOCUMENT);
 protected descriptionIds(external:string,id:string,invalid:boolean):string|null{return goodDescriptionIds(external,this.helpText()&&id+'-hint',this.ariaDescription()&&id+'-description',invalid&&this.errorText()&&id+'-error');}
 readonly hasMessages=computed(()=>!!(this.helpText()||this.errorText()||this.ariaDescription()));
 constructor(){effect(onCleanup=>{
  const shortcut=this.shortcut();if(!shortcut||!this.shortcutEnabled())return;
  const handler=(event:KeyboardEvent)=>{
   if(event.defaultPrevented||!goodShortcutMatches(event,shortcut))return;
   const field=this.fieldElement.nativeElement;
   const control=field.querySelector<HTMLInputElement|HTMLTextAreaElement>('input:not([type=hidden]),textarea');
   if(!control||control.disabled||control.tabIndex<0||!control.getClientRects().length||control.closest('[inert]'))return;
   const dialog=this.fieldDocument.querySelector('dialog[open],[role=dialog][aria-modal=true]');
   if(dialog&&!dialog.contains(control))return;
   control.focus();event.preventDefault();
  };
  this.fieldDocument.addEventListener('keydown',handler);onCleanup(()=>this.fieldDocument.removeEventListener('keydown',handler));
 });}
 focus(options:FocusOptions={preventScroll:false}):void{this.fieldElement.nativeElement.querySelector<HTMLElement>('input:not([type=hidden]),textarea,[role=combobox]')?.focus(options);}
}
@Component({selector:'good-field-messages',standalone:true,imports:[GoodTranslatePipe],changeDetection:ChangeDetectionStrategy.OnPush,
 host:{class:'good-field-messages'},template:`
 @if(helpText()){<p class="good-field-help" [id]="baseId()+'-hint'">{{helpText() | goodT}}</p>}
 @if(ariaDescription()){<span class="good-sr-only" [id]="baseId()+'-description'">{{ariaDescription() | goodT}}</span>}
 <div class="good-field-error-announcement" aria-live="polite" aria-atomic="true">@if(invalid()&&errorText()){<p class="good-field-error" [id]="baseId()+'-error'">{{errorText() | goodT}}</p>}</div>`})
export class GoodFieldMessagesComponent {
 readonly baseId=input.required<string>();readonly helpText=input('');readonly errorText=input('');readonly ariaDescription=input('');readonly invalid=input(false);
}
