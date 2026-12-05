import {GoodMobileNavigationComponent,GoodMobileNavigationItemComponent,LucideLayoutDashboard,LucideLayers,LucidePanelsTopLeft,LucideSlidersHorizontal, GoodTranslatePipe } from '@cloudfrogger/goodui';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet, NavigationEnd } from '@angular/router';
import { GoodThemeService, GoodThemeComponent,  GoodThemeRegistry, GoodSelectComponent, GoodSelectValue, GoodHeaderAvatarComponent, GoodSelectLocaleComponent, GoodLocaleService, GoodSwitchComponent, GoodModalComponent, GoodModalHeaderComponent, GoodNotificationHostComponent, GoodHeaderNotificationComponent, GoodAvatarComponent } from '@cloudfrogger/goodui';
import { IconComponent } from './icon';
import { categories, families, selectorCount } from './catalog.data';
import { examples } from './examples/examples.data';
import { WorkspaceStore } from './workspace.store';
@Component({selector:'studio-root',standalone:true,imports:[GoodMobileNavigationComponent,GoodMobileNavigationItemComponent,GoodTranslatePipe,GoodHeaderAvatarComponent,GoodSelectLocaleComponent,GoodSwitchComponent,GoodSelectComponent,RouterLink,RouterLinkActive,RouterOutlet,IconComponent,GoodThemeComponent,GoodModalComponent,GoodModalHeaderComponent,GoodNotificationHostComponent,GoodHeaderNotificationComponent,GoodAvatarComponent],templateUrl:'./app.html'})
export class AppComponent {
 readonly mobileNavHeight=signal(56);readonly mobileNavIcons={overview:LucideLayoutDashboard,catalog:LucideLayers,examples:LucidePanelsTopLeft,settings:LucideSlidersHorizontal};
 readonly examples=examples;readonly router=inject(Router);readonly theme=inject(GoodThemeService);readonly store=inject(WorkspaceStore);readonly categories=categories;readonly families=families;readonly count=selectorCount;
 readonly isMobile=signal(window.matchMedia('(max-width:760px)').matches);
 readonly focused=signal(localStorage.getItem('studio-focus')==='true');
 readonly locale=inject(GoodLocaleService);
 readonly accountUser={name:'GoodUI Studio',initials:'GT',badge:'DEMO'};
 readonly accountActions=[{id:'settings',label:'Einstellungen',icon:'settings',route:'/settings'}] as const;
 readonly themeRegistry=inject(GoodThemeRegistry);
 readonly highContrast=computed(()=>this.themeRegistry.resolve(this.store.themeId()).contrast==='high');
 readonly themeOptions=computed(()=>this.themeRegistry.themes().map(t=>({value:t.id,label:t.name})));
 selectTheme(value:GoodSelectValue){if(typeof value==='string')this.store.themeId.set(this.themeRegistry.resolve(value).id);}
 readonly mobileMenu=signal(false);readonly searchOpen=signal(false);readonly query=signal('');readonly url=signal(this.router.url);
 readonly results=computed(()=>families.filter(f=>[f.label,this.locale.t(f.label),f.category,this.locale.t(f.category),...f.selectors].join(' ').toLowerCase().includes(this.query().toLowerCase())).slice(0,12));
 readonly selectedCategory=computed(()=>this.router.parseUrl(this.url()).queryParams['category'] || '');
 readonly family=computed(()=>families.find(f=>f.route===this.url().split('?')[0]));
 readonly clientMode=computed(()=>this.examples.some(e=>e.route===this.url().split('?')[0]||this.url().startsWith(e.route+'/')));
 readonly documentation:Record<string,string>={'/getting-started/introduction':'Introduction','/getting-started/iso-40500':'WCAG 2.2'};
 readonly pageName=computed(()=>(this.url().startsWith('/showcase/mail/compose')?'E-Mail verfassen':this.documentation[this.url().split('?')[0]])||(this.url().startsWith('/catalog')?'Komponenten':this.url().startsWith('/settings')?'Einstellungen':this.url()==='/'?'Übersicht':this.examples.find(e=>e.route===this.url().split('?')[0])?.title||(this.url().startsWith('/showcase')?'Beispiele':this.family()?.label||'Live-Beispiel')));
 readonly detail=computed(()=>!this.url().startsWith('/showcase')&&!['/','/catalog','/settings'].includes(this.url().split('?')[0]));
 constructor(){effect(()=>{document.title=this.locale.t(this.pageName())+' · GoodUI Studio';});effect(()=>localStorage.setItem('studio-focus',String(this.focused())));window.matchMedia('(max-width:760px)').addEventListener('change',e=>{this.isMobile.set(e.matches);if(!e.matches)this.mobileMenu.set(false);});this.router.events.subscribe(e=>{if(e instanceof NavigationEnd){this.url.set(e.urlAfterRedirects);this.mobileMenu.set(false);this.searchOpen.set(false);window.scrollTo(0,0);}});effect(()=>{document.body.style.overflow=this.mobileMenu()?'hidden':'';});document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();this.searchOpen.update(v=>!v);}if(e.key==='Escape')this.mobileMenu.set(false);});}
 focusMain(event:Event){event.preventDefault();document.getElementById('main')?.focus();document.getElementById('main')?.scrollIntoView();}
 openSearch(){this.query.set('');this.searchOpen.set(true);}
 navigate(path:string){this.router.navigateByUrl(path);}
}
