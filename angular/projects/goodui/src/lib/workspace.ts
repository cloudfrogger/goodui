import { GoodTranslatePipe } from './locale';
import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, PLATFORM_ID, Directive, HostListener, InjectionToken, computed, contentChildren, forwardRef, inject, input, model, output, signal } from '@angular/core';
import { LucideDynamicIcon, LucideChevronRight, LucideCheck, LucideLayers, LucideCode2 } from '@lucide/angular';
import { RouterLink } from '@angular/router';
import { GoodButtonIcon } from './models';
import { GoodButtonComponent } from './button';
import { GoodBadgeComponent } from './badge';
import { GoodModalComponent, GoodModalHeaderComponent, GoodModalFooterComponent } from './modal';
import { GoodCodeBlockComponent } from './code-block';

/** Makes a routed Angular host participate in its parent's bounded flex layout. */
@Directive({selector:'[goodFillHost]',standalone:true,host:{class:'good-fill-host'}})
export class GoodFillHostDirective {}

export const GOOD_WORKSPACE = new InjectionToken<GoodWorkspaceComponent>('GoodWorkspace');

@Component({selector:'good-workspace',standalone:true,changeDetection:ChangeDetectionStrategy.OnPush,
 providers:[{provide:GOOD_WORKSPACE,useExisting:forwardRef(()=>GoodWorkspaceComponent)}],
 host:{class:'good-workspace','[attr.aria-label]':'label()','[attr.data-navigation]':'navigation()'},
 template:`<ng-content select="good-workspace-header" /><ng-content /><ng-content select="good-workspace-footer" />`})
export class GoodWorkspaceComponent {
 private readonly element=inject<ElementRef<HTMLElement>>(ElementRef);
 @HostListener('keydown',['$event']) cyclePanes(event:KeyboardEvent){
  if(event.key!=='F6'||event.altKey||event.ctrlKey||event.metaKey||event.isComposing)return;
  if((event.target as Element).closest('dialog,[role=dialog]'))return;
  const panes=Array.from(this.element.nativeElement.querySelectorAll<HTMLElement>('.good-workspace-pane')).filter(p=>p.getClientRects().length&&p.clientWidth&&p.clientHeight&&!p.closest('[inert]'));
  if(!panes.length)return;const index=panes.findIndex(p=>p.contains(event.target as Node));const next=index<0?(event.shiftKey?panes.length-1:0):(index+(event.shiftKey?-1:1)+panes.length)%panes.length;
  panes[next].focus({preventScroll:true});event.preventDefault();event.stopPropagation();
 }
 readonly label=input.required<string>();
 readonly activePane=model('main');
 readonly navigation=input<'tabs'|'commandbar'>('tabs');
 readonly panes=contentChildren(GoodWorkspacePaneComponent,{descendants:true});
 readonly primaryPane=computed(()=>this.panes().find(p=>p.size()==='main')?.value() || this.panes()[0]?.value() || 'main');
 readonly mobilePane=computed(()=>this.panes().find(p=>p.value()===this.activePane())?.mobilePresentation()==='sheet'?this.primaryPane():this.activePane());
}

@Component({selector:'good-workspace-header',standalone:true,imports:[GoodTranslatePipe,LucideDynamicIcon,GoodBadgeComponent],changeDetection:ChangeDetectionStrategy.OnPush,host:{class:'good-workspace-header'},
 template:`<div class="good-workspace-identity">@if(icon();as image){<span class="good-workspace-app-icon"><svg [lucideIcon]="image" [size]="22" /></span>}<div><span class="good-workspace-eyebrow">{{(eyebrow()) | goodT}}</span><h1>{{(title()) | goodT}}</h1></div>@if(badge()){<good-badge [label]="badge()" variant="light" color="info" size="small" />}</div><div class="good-workspace-header-actions"><ng-content /></div>`})
export class GoodWorkspaceHeaderComponent {readonly title=input.required<string>();readonly eyebrow=input('');readonly icon=input<GoodButtonIcon>();readonly badge=input('');}

@Component({selector:'good-workspace-pane',standalone:true,imports:[GoodTranslatePipe,NgTemplateOutlet,GoodModalComponent,GoodModalHeaderComponent,GoodModalFooterComponent,GoodButtonComponent],changeDetection:ChangeDetectionStrategy.OnPush,
 host:{class:'good-workspace-pane',role:'region',tabindex:'-1','[attr.aria-label]':'label()','[attr.data-size]':'size()','[attr.data-padding]':'padding()','[attr.data-mobile-presentation]':'mobilePresentation()','[attr.data-mobile-active]':'owner.mobilePane()===value()'},
 template:`<ng-template #content><ng-content /></ng-template>
 @if(isMobile() && mobilePresentation()==='sheet'){
  <good-modal class="good-workspace-sheet" [open]="sheetOpen()" (openChange)="onSheetOpenChange($event)" size="large" [scrollBody]="true" mobilePresentation="dialog">
   <good-modal-header [title]="(label()) | goodT" />
   <ng-container [ngTemplateOutlet]="content" />
   <good-modal-footer><good-button (click)="closeSheet()">{{sheetDoneLabel()}}</good-button></good-modal-footer>
  </good-modal>
 }@else{<ng-container [ngTemplateOutlet]="content" />}`})
export class GoodWorkspacePaneComponent {
 readonly owner=inject(GOOD_WORKSPACE);readonly value=input.required<string>();readonly label=input.required<string>();readonly size=input<'navigation'|'list'|'main'|'inspector'>('main');readonly padding=input<'none'|'compact'|'content'>('none');
 /** Existing panes still replace the mobile page. A sheet keeps the main pane behind a modal tools panel. */
 readonly mobilePresentation=input<'pane'|'sheet'>('pane');
 readonly sheetDoneLabel=input('Zur Hauptansicht');
 private readonly host=inject<ElementRef<HTMLElement>>(ElementRef);
 private readonly browser=isPlatformBrowser(inject(PLATFORM_ID));
 readonly isMobile=signal(this.browser && window.matchMedia('(max-width:760px)').matches);
 readonly sheetOpen=computed(()=>this.isMobile() && this.mobilePresentation()==='sheet' && this.owner.activePane()===this.value());
 constructor(){if(this.browser){const media=window.matchMedia('(max-width:760px)');const listener=(event:MediaQueryListEvent)=>this.isMobile.set(event.matches);media.addEventListener('change',listener);inject(DestroyRef).onDestroy(()=>media.removeEventListener('change',listener));}}
 open(){this.owner.activePane.set(this.value());if(!this.isMobile())this.host.nativeElement.focus({preventScroll:true});}
 closeSheet(){if(this.owner.activePane()===this.value())this.owner.activePane.set(this.owner.primaryPane());}
 onSheetOpenChange(open:boolean){if(!open)this.closeSheet();}
}

@Component({imports:[GoodTranslatePipe],selector:'good-workspace-body',standalone:true,changeDetection:ChangeDetectionStrategy.OnPush,host:{class:'good-workspace-body','[attr.data-layout]':'layout()','[attr.data-mail-active]':'owner.activePane()'},
 template:`<nav class="good-workspace-pane-tabs" [aria-label]="'Arbeitsbereiche' | goodT">@for(pane of panes();track pane.value()){<button type="button" [attr.aria-pressed]="owner.activePane()===pane.value()" (click)="owner.activePane.set(pane.value())">{{(pane.label()) | goodT}}</button>}</nav><div class="good-workspace-pane-grid" [style.grid-template-columns]="tracks()"><ng-content /></div>`})
export class GoodWorkspaceBodyComponent {
 readonly owner=inject(GOOD_WORKSPACE);readonly panes=contentChildren(GoodWorkspacePaneComponent,{descendants:true});
 readonly layout=input<'panes'|'mail'|'split'>('panes');
 readonly tracks=computed(()=>this.layout()==='split'?'minmax(0,1fr)':this.layout()==='mail'?[this.panes().some(p=>p.size()==='navigation')?'var(--good-workspace-navigation-width)':'','minmax(0,1fr)',this.panes().some(p=>p.size()==='inspector')?'var(--good-workspace-inspector-width)':''].filter(Boolean).join(' '):this.panes().map(p=>p.size()==='navigation'?'var(--good-workspace-navigation-width)':p.size()==='list'?'var(--good-workspace-list-width)':p.size()==='inspector'?'var(--good-workspace-inspector-width)':'minmax(0,1fr)').join(' '));
}

@Component({selector:'good-workspace-footer',standalone:true,changeDetection:ChangeDetectionStrategy.OnPush,host:{class:'good-workspace-footer'},template:`<span>{{text()}}</span><div><ng-content /></div>`})
export class GoodWorkspaceFooterComponent {readonly text=input('');}

@Component({imports:[GoodTranslatePipe],selector:'good-pane-header',standalone:true,changeDetection:ChangeDetectionStrategy.OnPush,host:{class:'good-pane-header'},template:`@if(title()){<div class="good-pane-title"><h2>{{(title()) | goodT}}</h2>@if(count()!==null){<span>{{count()}}</span>}<div><ng-content select="[goodPaneActions]" /></div></div>}<ng-content />`})
export class GoodPaneHeaderComponent {readonly title=input('');readonly count=input<number|null>(null);}

@Component({selector:'good-scroll-area',standalone:true,changeDetection:ChangeDetectionStrategy.OnPush,host:{class:'good-scroll-area','[attr.data-padding]':'padding()','[attr.aria-label]':'label() || null',role:'region',tabindex:'0'},template:'<ng-content />'})
export class GoodScrollAreaComponent {readonly padding=input<'none'|'compact'|'content'>('content');readonly label=input('');}

@Component({selector:'good-stack',standalone:true,changeDetection:ChangeDetectionStrategy.OnPush,
 host:{class:'good-stack','[attr.data-direction]':'direction()','[attr.data-gap]':'gap()','[attr.data-align]':'align()','[attr.data-justify]':'justify()','[attr.data-padding]':'padding()','[attr.data-grow]':'grow()','[attr.data-wrap]':'wrap()'},template:'<ng-content />'})
export class GoodStackComponent {
 readonly direction=input<'row'|'column'|'responsive'>('column');readonly gap=input<'none'|'small'|'default'|'large'>('default');readonly align=input<'start'|'center'|'end'|'stretch'>('stretch');readonly justify=input<'start'|'between'|'center'|'end'>('start');readonly padding=input<'none'|'compact'|'content'>('none');readonly grow=input(false);readonly wrap=input(false);
}

export interface GoodWorkspaceNavItem {id:string;label:string;icon?:GoodButtonIcon;count?:number;description?:string;color?:string;tone?:'primary'|'secondary'|'tertiary';}
@Component({selector:'good-nav-list',standalone:true,imports:[GoodTranslatePipe,LucideDynamicIcon],changeDetection:ChangeDetectionStrategy.OnPush,host:{class:'good-nav-list'},template:`@if(label()){<h3>{{(label()) | goodT}}</h3>}<nav [attr.aria-label]="(label() || 'Navigation') | goodT">@for(item of items();track item.id){<button type="button" [attr.aria-current]="value()===item.id?'page':null" (click)="activate(item.id)">@if(item.icon;as icon){<svg [lucideIcon]="icon" [size]="18" />}@else{<i [style.background]="item.tone ? tones[item.tone] : item.color || 'var(--good-color-accent)'"></i>}<span>{{(item.label) | goodT}}@if(item.description){<small>{{(item.description) | goodT}}</small>}</span>@if(item.count!==undefined){<b>{{item.count}}</b>}</button>}</nav>`})
export class GoodNavListComponent {readonly tones={primary:'var(--studio-accent,var(--good-color-accent))',secondary:'var(--precision-petrol,var(--good-color-accent))',tertiary:'var(--precision-copper,var(--good-color-accent))'};readonly label=input('');readonly items=input.required<readonly GoodWorkspaceNavItem[]>();readonly value=model('');readonly activated=output<string>();activate(id:string){this.value.set(id);this.activated.emit(id);}}

@Component({selector:'good-info-card',standalone:true,imports:[GoodTranslatePipe,LucideDynamicIcon],changeDetection:ChangeDetectionStrategy.OnPush,host:{class:'good-info-card','[attr.data-tone]':'tone()'},template:`@if(icon();as image){<svg [lucideIcon]="image" [size]="20" />}@if(eyebrow()){<span>{{(eyebrow()) | goodT}}</span>}<h3>{{(title()) | goodT}}</h3>@if(description()){<p>{{(description()) | goodT}}</p>}<ng-content />`})
export class GoodInfoCardComponent {readonly title=input.required<string>();readonly description=input('');readonly eyebrow=input('');readonly icon=input<GoodButtonIcon>();readonly tone=input<'neutral'|'accent'|'lime'>('neutral');}

export interface GoodExampleCard {title:string;description:string;route:string;icon:GoodButtonIcon;tag:string;tone:'mail'|'map'|'planner'|'form'|'record';}
@Component({selector:'good-example-grid',standalone:true,imports:[GoodTranslatePipe,RouterLink],changeDetection:ChangeDetectionStrategy.OnPush,host:{class:'good-example-grid'},template:`@for(item of items();track item.route){<a [routerLink]="item.route" [attr.data-tone]="item.tone"><div class="good-example-art" aria-hidden="true"><div class="good-example-preview"><div class="good-preview-bar"><i></i><i></i><i></i><b>{{(item.title) | goodT}}</b></div>@switch(item.tone){@case('mail'){<div class="good-preview-mail"><aside><i></i><i></i><i></i><i></i></aside><section><b></b><i></i><b></b><i></i><b></b><i></i></section><article><strong></strong><i></i><i></i><i></i><i></i><em></em></article></div>}@case('planner'){<div class="good-preview-calendar"><aside>09<br>10<br>11<br>12</aside>@for(day of [0,1,2,3,4];track day){<section><b>{{['MO','DI','MI','DO','FR'][day]}}</b><i></i><i></i><i></i></section>}</div>}@case('map'){<div class="good-preview-map"><svg viewBox="0 0 250 100"><path d="M-10 30L270 75M20 -10L70 120M180 -10L130 120M-10 100L260 5"/><polyline points="40,30 95,30 135,60 195,60 215,85"/><circle cx="40" cy="30" r="4"/><circle cx="215" cy="85" r="4"/></svg><span>32 min</span></div>}@case('record'){<div class="good-preview-record">@for(column of [0,1];track column){<section><b></b><i></i><i></i><i></i><i></i><em></em></section>}</div>}@case('form'){<div class="good-preview-form"><aside><b></b><i></i><i></i></aside><section><b></b><i></i><i></i><i></i><em></em></section></div>}}</div></div><div class="good-example-copy"><span>{{(item.tag) | goodT}}</span><h3>{{(item.title) | goodT}}</h3><p>{{(item.description) | goodT}}</p><strong>{{'Beispiel öffnen' | goodT}}</strong></div></a>}`})export class GoodExampleGridComponent {readonly items=input.required<readonly GoodExampleCard[]>();readonly chevron=LucideChevronRight;}

@Component({selector:'good-example-source',standalone:true,imports:[GoodTranslatePipe,GoodModalComponent,GoodModalHeaderComponent,GoodCodeBlockComponent],changeDetection:ChangeDetectionStrategy.OnPush,template:`<good-modal [(open)]="open" size="large" [scrollBody]="true"><good-modal-header [title]="(title() | goodT)+' '+('· Quellcode' | goodT)" [description]="'Die Beispiele benötigen keine eigenen CSS- oder Tailwind-Klassen. Layout und Darstellung gehören den GoodUI-Komponenten.' | goodT" /><good-code-block [code]="templateCode()" language="html" title="template.html" [collapsible]="true" [collapsedLines]="30" /><good-code-block [code]="logicCode()" language="typescript" title="component.ts" [collapsible]="true" [collapsedLines]="30" /></good-modal>`})
export class GoodExampleSourceComponent {readonly open=model(false);readonly title=input.required<string>();readonly templateCode=input.required<string>();readonly logicCode=input.required<string>();}

@Component({selector:'good-onboarding-aside',standalone:true,imports:[GoodTranslatePipe,LucideDynamicIcon],changeDetection:ChangeDetectionStrategy.OnPush,host:{class:'good-onboarding-aside'},template:`<div class="good-onboarding-brand"><span><svg [lucideIcon]="brand" [size]="24" /></span>{{brandName()}}</div><div class="good-onboarding-story"><span class="good-onboarding-kicker">{{(eyebrow()) | goodT}}</span><h2>{{(title()) | goodT}}</h2><p>{{(description()) | goodT}}</p><div class="good-onboarding-features">@for(feature of features();track feature){<span><svg [lucideIcon]="check" [size]="15" />{{feature | goodT}}</span>}</div><div class="good-onboarding-illustration" aria-hidden="true"><div class="good-onboarding-mini-nav"><i></i><i></i><i></i></div><div><span></span><i></i><div><i></i><i></i></div><b></b><b></b><b></b></div></div></div><footer>{{'Ein Workspace. Viele Möglichkeiten.' | goodT}}</footer>`})
export class GoodOnboardingAsideComponent {readonly brandName=input('GoodUI Workspace');readonly eyebrow=input('DEIN NÄCHSTES KAPITEL');readonly title=input.required<string>();readonly description=input('');readonly features=input<readonly string[]>([]);readonly brand=LucideLayers;readonly check=LucideCheck;}
@Component({selector:'good-onboarding-content',standalone:true,changeDetection:ChangeDetectionStrategy.OnPush,host:{class:'good-onboarding-content'},template:'<div><ng-content /></div>'})
export class GoodOnboardingContentComponent {}
@Component({selector:'good-onboarding',standalone:true,changeDetection:ChangeDetectionStrategy.OnPush,host:{class:'good-onboarding'},template:'<ng-content />'})
export class GoodOnboardingComponent {}
@Component({selector:'good-step-indicator',standalone:true,imports:[GoodTranslatePipe,LucideDynamicIcon],changeDetection:ChangeDetectionStrategy.OnPush,host:{class:'good-step-indicator'},template:`<ol [aria-label]="'Registrierungsschritte' | goodT">@for(step of steps();track step;let i=$index){<li [attr.data-state]="i<current()?'done':i===current()?'active':'next'" [attr.aria-current]="i===current()?'step':null"><span>@if(i<current()){<svg [lucideIcon]="check" [size]="13" />}@else { {{i+1}} }</span>{{step | goodT}}</li>}</ol>`})
export class GoodStepIndicatorComponent {readonly steps=input.required<readonly string[]>();readonly current=input(0);readonly check=LucideCheck;}
