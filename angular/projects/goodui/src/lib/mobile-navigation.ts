import {isPlatformBrowser,NgTemplateOutlet} from '@angular/common';
import {ChangeDetectionStrategy,Component,DestroyRef,ElementRef,PLATFORM_ID,computed,contentChildren,effect,inject,input,model,output,signal,viewChild} from '@angular/core';
import {NavigationEnd,Router,RouterLink} from '@angular/router';
import {LucideDynamicIcon} from '@lucide/angular';
import {GoodButtonIcon} from './models';
import {GoodLocaleService,GoodTranslatePipe} from './locale';
import {goodMobileNavBadge,goodMobileRouteMatches} from './mobile-navigation-utils';
export interface GoodMobileNavigationEntry {
 readonly id:string;readonly label:string;readonly icon?:GoodButtonIcon;readonly route?:string;
 readonly exact?:boolean;readonly activeRoutes?:readonly string[];readonly disabled?:boolean;readonly badge?:string|number|null;readonly ariaLabel?:string;
}
/** Declarative navigation metadata. Parent owns links, buttons, layout and accessibility. */
@Component({selector:'good-mobile-navigation-item',standalone:true,changeDetection:ChangeDetectionStrategy.OnPush,host:{hidden:'', 'aria-hidden':'true'},template:''})
export class GoodMobileNavigationItemComponent {
 readonly value=input.required<string>();readonly label=input.required<string>();readonly icon=input<GoodButtonIcon>();readonly route=input('');readonly exact=input(false);readonly activeRoutes=input<readonly string[]>([]);readonly disabled=input(false);readonly badge=input<string|number|null>();readonly ariaLabel=input('');
}
@Component({selector:'good-mobile-navigation',standalone:true,imports:[RouterLink,NgTemplateOutlet,LucideDynamicIcon,GoodTranslatePipe],changeDetection:ChangeDetectionStrategy.OnPush,
 host:{class:'good-mobile-navigation','[hidden]':'!visible()','[attr.data-placement]':'placement()','[attr.data-variant]':'variant()','[attr.data-appearance]':'appearance()'},template:`
 <ng-content select="good-mobile-navigation-item" />
 <ng-template #itemContent let-entry><span class="good-mobile-navigation-symbol">@if(entry.icon){<svg [lucideIcon]="entry.icon" [size]="20" aria-hidden="true" />}@if(badgeText(entry)){<span class="good-mobile-navigation-badge" aria-hidden="true">{{badgeText(entry)}}</span>}</span><span class="good-mobile-navigation-label">{{entry.label | goodT}}</span></ng-template>
 <nav #navigation [attr.aria-label]="label() | goodT"><ul>
  @for(entry of entries();track entry.id){<li>
   @if(entry.route && !entry.disabled){<a [routerLink]="entry.route" [attr.aria-current]="isActive(entry)?'page':null" [attr.aria-label]="accessibleLabel(entry)" [attr.title]="entry.label | goodT" [attr.data-active]="isActive(entry)" [attr.data-has-icon]="!!entry.icon" (click)="activate(entry,$event)"><ng-container [ngTemplateOutlet]="itemContent" [ngTemplateOutletContext]="{$implicit:entry}" /></a>}
   @else{<button type="button" [disabled]="entry.disabled" [attr.aria-label]="accessibleLabel(entry)" [attr.aria-pressed]="isActive(entry)" [attr.title]="entry.label | goodT" [attr.data-active]="isActive(entry)" [attr.data-has-icon]="!!entry.icon" (click)="activate(entry,$event)"><ng-container [ngTemplateOutlet]="itemContent" [ngTemplateOutletContext]="{$implicit:entry}" /></button>}
  </li>}
 </ul></nav>`})
export class GoodMobileNavigationComponent {
 private readonly browser=isPlatformBrowser(inject(PLATFORM_ID));private readonly router=inject(Router,{optional:true});private readonly destroy=inject(DestroyRef);readonly locale=inject(GoodLocaleService);
 private readonly navigation=viewChild<ElementRef<HTMLElement>>('navigation');private readonly url=signal(this.router?.url??'');readonly visible=signal(false);
 readonly label=input('Mobile Navigation');readonly items=input<readonly GoodMobileNavigationEntry[]>([]);readonly children=contentChildren(GoodMobileNavigationItemComponent);
 readonly value=model('');readonly variant=input<'standard'|'pills'|'compact'>('standard');readonly appearance=input<'bar'|'floating'>('bar');readonly placement=input<'fixed'|'inline'>('fixed');
 /** Exclusive viewport threshold. Zero shows the component at every width, useful for inline previews. */
 readonly visibleBelow=input(761);readonly itemActivated=output<GoodMobileNavigationEntry>();
 /** Actual occupied bottom viewport height, including safe area and floating offset. Zero for inline/hidden navigation. */
 readonly occupiedHeight=output<number>();
 readonly entries=computed<readonly GoodMobileNavigationEntry[]>(()=>this.items().length?this.items():this.children().map(item=>({id:item.value(),label:item.label(),icon:item.icon(),route:item.route(),exact:item.exact(),activeRoutes:item.activeRoutes(),disabled:item.disabled(),badge:item.badge(),ariaLabel:item.ariaLabel()})));
 constructor(){
  const subscription=this.router?.events.subscribe(event=>{if(event instanceof NavigationEnd)this.url.set(event.urlAfterRedirects);});this.destroy.onDestroy(()=>subscription?.unsubscribe());
  effect(onCleanup=>{const threshold=this.visibleBelow();if(!this.browser){this.visible.set(threshold===0);return;}if(threshold<=0){this.visible.set(true);return;}const media=window.matchMedia('(max-width:'+Math.max(0,threshold-1)+'px)');const update=()=>this.visible.set(media.matches);update();media.addEventListener('change',update);onCleanup(()=>media.removeEventListener('change',update));});
  effect(onCleanup=>{const element=this.navigation()?.nativeElement,visible=this.visible(),placement=this.placement();if(!this.browser||!element)return;
   const measure=()=>this.occupiedHeight.emit(visible&&placement==='fixed'?Math.max(0,Math.ceil(window.innerHeight-element.getBoundingClientRect().top)):0);
   const frame=requestAnimationFrame(measure);const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(measure);observer?.observe(element);window.addEventListener('resize',measure);onCleanup(()=>{cancelAnimationFrame(frame);observer?.disconnect();window.removeEventListener('resize',measure);});
  });
 }
 isActive(entry:GoodMobileNavigationEntry):boolean{if(entry.disabled)return false;if(entry.route)return goodMobileRouteMatches(this.url(),entry.route,entry.exact)||!!entry.activeRoutes?.some(route=>goodMobileRouteMatches(this.url(),route));return this.value()===entry.id;}
 badgeText(entry:GoodMobileNavigationEntry):string{return goodMobileNavBadge(entry.badge,this.locale.locale());}
 accessibleLabel(entry:GoodMobileNavigationEntry):string{return entry.ariaLabel?this.locale.t(entry.ariaLabel):this.locale.t(entry.label)+(this.badgeText(entry)?', '+this.badgeText(entry):'');}
 activate(entry:GoodMobileNavigationEntry,event:MouseEvent):void{if(entry.disabled||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;this.value.set(entry.id);this.itemActivated.emit(entry);}
}
