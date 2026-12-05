import {GoodAttachment,GoodAttachmentListComponent} from './attachments';
import { GoodTranslatePipe, GoodLocaleService } from './locale';
import { ChangeDetectionStrategy, Component, ElementRef, HostListener, computed, inject, input, model, output, signal } from '@angular/core';
import { LucideDynamicIcon, LucideStar, LucidePaperclip, LucideFileText, LucideMailOpen } from '@lucide/angular';
import { GoodAvatarComponent } from './avatar';
import { GoodBadgeComponent } from './badge';

export interface GoodMailAttachment {name:string;size:string;id?:string;bytes?:number;type?:string;url?:string;}
export interface GoodMailMessage {
 cc?:string;bcc?:string;html?:string;id:string;sender:string;email:string;recipient:string;subject:string;preview:string;body:readonly string[];time:string;date:string;read:boolean;starred:boolean;folder:'inbox'|'sent'|'archive'|'trash'|'drafts';tag?:string;attachments?:readonly GoodMailAttachment[];
}
let nextMessageListId=0;
@Component({selector:'good-message-list',standalone:true,imports:[GoodTranslatePipe,GoodAvatarComponent,GoodBadgeComponent,LucideDynamicIcon],changeDetection:ChangeDetectionStrategy.OnPush,
 host:{class:'good-message-list',role:'region','[attr.aria-label]':'locale.t(label())','[attr.data-density]':'density()'},template:`
 <span class="good-sr-only" [id]="instructionId">{{'Pfeiltasten navigieren. Eingabe öffnet die Nachricht. Tab erreicht Markieren und anschließend die Vorschau.' | goodT}}</span>
 <div role="list" [attr.aria-label]="label() | goodT">
 @for(message of messages();track message.id){
  <article role="listitem" [attr.data-selected]="selectedId()===message.id" [attr.data-unread]="!message.read">
   <button type="button" class="good-message-open" [attr.data-message-id]="message.id" [attr.tabindex]="tabId()===message.id?0:-1"
    [attr.aria-label]="message.sender+': '+message.subject+(message.read?'':(', ungelesen' | goodT))"
    [attr.aria-describedby]="instructionId" [attr.aria-current]="selectedId()===message.id?'true':null"
    (focus)="activeId.set(message.id)" (click)="select(message.id)">
    <good-avatar [name]="message.sender" size="small" shape="circle" />
    <div class="good-message-list-copy"><div><strong>{{message.sender}}</strong><time>{{message.time}}</time></div><h3>{{message.subject || ('Ohne Betreff' | goodT)}}</h3><p>{{message.preview}}</p>
    @if(message.tag){<good-badge [label]="message.tag" color="info" variant="light" size="small" />}</div>
    @if(!message.read){<i class="good-message-unread" aria-hidden="true"></i>}
   </button>
   <button type="button" class="good-message-star" [attr.tabindex]="tabId()===message.id?0:-1"
    [attr.aria-label]="((message.starred?'Markierung entfernen:':'Mit Stern markieren:') | goodT)+' '+message.subject"
    [attr.aria-pressed]="message.starred" (click)="starToggled.emit(message.id)"><svg [lucideIcon]="star" [size]="15" [attr.fill]="message.starred?'currentColor':'none'" aria-hidden="true" /></button>
   @if(message.attachments?.length){<span class="good-message-attachment-marker" role="img" [aria-label]="'Mit Anhang' | goodT"><svg [lucideIcon]="paperclip" [size]="13" aria-hidden="true" /></span>}
  </article>
 }@empty{<div class="good-message-list-empty" role="status"><svg [lucideIcon]="mail" [size]="30" aria-hidden="true" /><strong>{{'Alles aufgeräumt.' | goodT}}</strong><p>{{'Hier gibt es gerade keine passenden Nachrichten.' | goodT}}</p></div>}
 </div>`})
export class GoodMessageListComponent {
 readonly locale=inject(GoodLocaleService);private readonly element=inject<ElementRef<HTMLElement>>(ElementRef);
 readonly messages=input.required<readonly GoodMailMessage[]>();readonly selectedId=model<string|null>(null);readonly label=input('Nachrichten');readonly density=input<'default'|'compact'>('default');
 readonly messageOpened=output<string>();readonly starToggled=output<string>();readonly star=LucideStar;readonly paperclip=LucidePaperclip;readonly mail=LucideMailOpen;
 readonly activeId=signal<string|null>(null);readonly instructionId=`good-message-list-help-${++nextMessageListId}`;
 readonly tabId=computed(()=>[this.activeId(),this.selectedId(),this.messages()[0]?.id].find(id=>this.messages().some(m=>m.id===id))||null);
 @HostListener('keydown',['$event']) navigate(event:KeyboardEvent){
  if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||event.isComposing)return;
  const messages=this.messages(),index=Math.max(0,messages.findIndex(m=>m.id===this.tabId()));
  const next=event.key==='ArrowDown'?Math.min(messages.length-1,index+1):event.key==='ArrowUp'?Math.max(0,index-1):event.key==='Home'?0:event.key==='End'?messages.length-1:-1;
  if(next<0||!messages[next])return;event.preventDefault();this.activeId.set(messages[next].id);
  const button=Array.from(this.element.nativeElement.querySelectorAll<HTMLButtonElement>('.good-message-open')).find(b=>b.dataset['messageId']===messages[next].id);button?.focus();
 }
 select(id:string){this.activeId.set(id);this.selectedId.set(id);this.messageOpened.emit(id);}
}

@Component({selector:'good-message-reader',standalone:true,imports:[GoodAttachmentListComponent,GoodTranslatePipe,GoodAvatarComponent,GoodBadgeComponent,LucideDynamicIcon],changeDetection:ChangeDetectionStrategy.OnPush,host:{class:'good-message-reader'},template:`@if(message();as mail){<header class="good-message-reader-toolbar"><span>{{'Nachricht' | goodT}}</span><div><ng-content select="[goodMessageTools]" /></div></header><section class="good-message-reading-area" [aria-label]="'Nachrichteninhalt' | goodT" tabindex="0"><div class="good-message-subject"><h2>{{mail.subject}}</h2>@if(mail.tag){<good-badge [label]="mail.tag" color="info" variant="light" shape="square" size="small" />}</div><div class="good-message-sender"><good-avatar [name]="mail.sender" shape="circle" /><div><strong>{{mail.sender}} <span>{{'&lt;' | goodT}}{{mail.email}}{{'&gt;' | goodT}}</span></strong><small>{{'An' | goodT}} {{mail.recipient}}</small></div><time>{{mail.date}}<small>{{mail.time}}</small></time></div><div class="good-message-body">@for(paragraph of mail.body;track $index){<p>{{paragraph}}</p>}</div>@if(mail.attachments?.length){<div class="good-message-attachments"><h3><svg [lucideIcon]="paperclip" [size]="15" />{{mail.attachments?.length}} {{(mail.attachments?.length===1?'Anhang':'Anhänge') | goodT}}</h3><good-attachment-list [items]="attachmentItems()" /></div>}<div class="good-message-reply"><ng-content /></div></section><footer>{{'Lokale Mail-Demo · Kein externes Postfach verbunden' | goodT}}</footer>}@else{<div class="good-message-reader-empty"><svg [lucideIcon]="mailIcon" [size]="44" /><h2>{{'Raum für deine Nachrichten.' | goodT}}</h2><p>{{'Wähle eine E-Mail aus der Liste aus.' | goodT}}</p></div>}`})
export class GoodMessageReaderComponent {readonly message=input<GoodMailMessage|null>(null);readonly attachmentItems=computed<readonly GoodAttachment[]>(()=>this.message()?.attachments?.map((file,index)=>({id:file.id||String(index),name:file.name,size:file.bytes||0,sizeLabel:file.size,type:file.type||'',url:file.url}))||[]);readonly fileIcon=LucideFileText;readonly paperclip=LucidePaperclip;readonly mailIcon=LucideMailOpen;}
