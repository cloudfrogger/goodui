import {Router} from '@angular/router';
import {MailDemoStore} from './mail-store';
import { goodShortcutMatches, GoodResizableComponent, GoodResizablePaneComponent, GoodNumberInputComponent, GoodTranslatePipe, GoodLocaleService } from '@cloudfrogger/goodui';
import { Component, computed, effect, inject, signal, viewChild, HostListener } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
 GoodWorkspaceCommandbarComponent, GoodFillHostDirective, GoodWorkspaceComponent,  GoodWorkspaceBodyComponent, GoodWorkspacePaneComponent, GoodWorkspaceFooterComponent, GoodPaneHeaderComponent, GoodScrollAreaComponent, GoodStackComponent, GoodNavListComponent,
 GoodMessageListComponent, GoodMessageReaderComponent, GoodMailMessage, GoodExampleSourceComponent,
 GoodButtonComponent, GoodDetailListComponent, GoodDetailItemComponent, GoodHeading3Component, GoodHintComponent, GoodActionGroupComponent, GoodInputComponent, GoodSelectComponent, GoodModalComponent, GoodModalHeaderComponent, GoodModalFooterComponent,   GoodNotificationCenter,
 LucideMail, LucideInbox, LucideSend, LucideStar, LucideArchive, LucideTrash2, LucideFilePen, LucideSearch, LucidePlus, LucideCode2, LucideReply, LucideMailOpen, LucideSparkles, LucidePanelRight,
} from '@cloudfrogger/goodui';
import { exampleSources } from './source.generated';


@Component({selector:'studio-mail-example',standalone:true,hostDirectives:[GoodFillHostDirective],
 imports:[GoodResizableComponent,GoodResizablePaneComponent,GoodNumberInputComponent,GoodTranslatePipe,GoodWorkspaceCommandbarComponent,FormsModule,GoodWorkspaceComponent,GoodWorkspaceBodyComponent,GoodWorkspacePaneComponent,GoodPaneHeaderComponent,GoodScrollAreaComponent,GoodStackComponent,GoodNavListComponent,GoodMessageListComponent,GoodMessageReaderComponent,GoodExampleSourceComponent,GoodButtonComponent,GoodDetailListComponent,GoodDetailItemComponent,GoodHeading3Component,GoodHintComponent,GoodActionGroupComponent,GoodInputComponent,GoodSelectComponent,GoodModalComponent,GoodModalHeaderComponent,GoodModalFooterComponent],templateUrl:'./mail.html'})
export class MailExampleComponent {
 readonly locale=inject(GoodLocaleService);
 readonly splitView=viewChild.required<GoodResizableComponent>('mailSplit');
 readonly sourceView=viewChild.required<GoodExampleSourceComponent>('source');

 readonly layoutOpen=signal(false);readonly keyboardOpen=signal(false);
 private readonly savedSplit=this.loadSplit();
 readonly split=signal(this.savedSplit.horizontal);readonly stackedSplit=signal<number|null>(this.savedSplit.vertical);
 private loadSplit(){try{const p=JSON.parse(localStorage.getItem('goodui-mail-layout-v1')||'null');return {horizontal:typeof p?.horizontal==='number'?Math.max(0,Math.min(90,p.horizontal)):38,vertical:typeof p?.vertical==='number'?Math.max(0,Math.min(90,p.vertical)):35};}catch{return {horizontal:38,vertical:35};}}
 setSplit(value:number|null){if(value===null)return;if(this.splitView().direction()==='vertical')this.stackedSplit.set(value);else this.split.set(value);}
 onAction(id:string){if(id==='compose')this.compose();else if(id==='details')this.toggleInspector();else if(id==='layout')this.layoutOpen.set(true);else if(id==='keyboard')this.keyboardOpen.set(true);else if(id==='source')this.sourceView().open.set(true);}
 @HostListener('keydown',['$event']) onMailKey(event:KeyboardEvent){
  if(this.keyboardOpen()||this.layoutOpen()||event.defaultPrevented||(event.target as Element).closest('input,textarea,[contenteditable=true],dialog,[role=dialog]'))return;
  if(goodShortcutMatches(event,'Alt+Shift+N')){event.preventDefault();this.compose();}
  else if(goodShortcutMatches(event,'Alt+Shift+R')&&this.selected()){event.preventDefault();this.compose(true);}
 }


 readonly icons={mail:LucideMail,inbox:LucideInbox,send:LucideSend,star:LucideStar,archive:LucideArchive,trash:LucideTrash2,draft:LucideFilePen,search:LucideSearch,plus:LucidePlus,code:LucideCode2,reply:LucideReply,read:LucideMailOpen,sparkles:LucideSparkles,details:LucidePanelRight};
 readonly sources=exampleSources.mail;readonly notifications=inject(GoodNotificationCenter);readonly store=inject(MailDemoStore);readonly router=inject(Router);readonly messages=this.store.messages;readonly folder=signal('inbox');readonly search=signal('');readonly filter=signal('all');readonly selectedId=signal<string|null>('design-review');readonly pane=signal(window.matchMedia('(max-width:760px)').matches?'messages':'reader');
 readonly primaryAction={id:'compose',label:'E-Mail verfassen',icon:LucidePlus,keyShortcuts:'Alt+Shift+N'};
 readonly actions=[{id:'layout',label:'Bereiche anpassen',icon:LucidePanelRight},{id:'keyboard',label:'Tastaturhilfe',icon:LucideCode2},{id:'details',label:'Nachrichtendetails umschalten',icon:LucidePanelRight},{id:'source',label:'Mailclient-Quellcode ansehen',icon:LucideCode2}];
 readonly activeTools=computed(()=>Number(!!this.search().trim())+Number(this.filter()!=='all'));
 resetTools(){this.search.set('');this.filter.set('all');}
 readonly inspector=signal(false);
 toggleInspector(){this.inspector.update(v=>!v);this.pane.set(this.inspector()?'context':'reader');}
 readonly filters=[{value:'all',label:'Alle Nachrichten'},{value:'unread',label:'Ungelesen'},{value:'read',label:'Gelesen'}];
 readonly folders=computed(()=>[{id:'inbox',label:'Posteingang',icon:LucideInbox,count:this.messages().filter(m=>m.folder==='inbox'&&!m.read).length},{id:'starred',label:'Markiert',icon:LucideStar,count:this.messages().filter(m=>m.starred&&m.folder!=='trash').length},{id:'sent',label:'Gesendet',icon:LucideSend},{id:'drafts',label:'Entwürfe',icon:LucideFilePen,count:this.messages().filter(m=>m.folder==='drafts').length},{id:'archive',label:'Archiv',icon:LucideArchive},{id:'trash',label:'Papierkorb',icon:LucideTrash2}]);
 readonly folderLabel=computed(()=>this.folders().find(f=>f.id===this.folder())?.label||'Posteingang');
 readonly visible=computed(()=>this.messages().filter(m=>(this.folder()==='starred'?m.starred&&m.folder!=='trash':m.folder===this.folder())&&(this.filter()==='all'||(this.filter()==='unread'?!m.read:m.read))&&[m.subject,m.sender,m.preview,...m.body].join(' ').toLowerCase().includes(this.search().toLowerCase())));
 readonly selected=computed(()=>this.messages().find(m=>m.id===this.selectedId())||null);
 constructor(){effect(()=>localStorage.setItem('goodui-mail-layout-v1',JSON.stringify({horizontal:this.split(),vertical:this.stackedSplit()})));}
 openMessage(id:string){if(this.messages().find(m=>m.id===id)?.folder==='drafts'){void this.router.navigate(['/showcase/mail/compose'],{queryParams:{draft:id}});return;}void this.store.hydrate(id);this.messages.update(all=>all.map(m=>m.id===id?{...m,read:true}:m));this.selectedId.set(id);this.pane.set('reader');}
 changeFolder(folder:string){this.folder.set(folder);this.search.set('');this.filter.set('all');const first=this.messages().find(m=>folder==='starred'?m.starred&&m.folder!=='trash':m.folder===folder);this.selectedId.set(first?.id||null);this.pane.set('messages');}
 star(id:string){this.messages.update(all=>all.map(m=>m.id===id?{...m,starred:!m.starred}:m));}
 move(folder:'archive'|'trash'|'inbox'){const id=this.selectedId();if(!id)return;this.messages.update(all=>all.map(m=>m.id===id?{...m,folder}:m));this.selectedId.set(this.visible()[0]?.id||null);this.pane.set('messages');this.notifications.publish({title:folder==='trash'?'In den Papierkorb verschoben':folder==='archive'?'Nachricht archiviert':'Nachricht wiederhergestellt',message:'Du kannst sie jederzeit wieder öffnen.',tone:'success',duration:3000});}
 markUnread(){const id=this.selectedId();if(id)this.messages.update(all=>all.map(m=>m.id===id?{...m,read:false}:m));}
 compose(reply=false){void this.router.navigate(['/showcase/mail/compose'],{queryParams:reply?{reply:this.selectedId()}: {}});}
}
