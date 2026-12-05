import {Component,signal} from '@angular/core';
import {GoodMainViewComponent,GoodHeading1Component,GoodSummaryComponent,GoodGroupComponent,GoodStackComponent,GoodParagraphComponent,GoodCodeBlockComponent,GoodMobileNavigationComponent,GoodMobileNavigationItemComponent,GoodMobileNavigationEntry,GoodTranslatePipe,LucideLayoutDashboard,LucideLayers,LucideMail,LucideUserRound} from '@cloudfrogger/goodui';
@Component({selector:'studio-mobile-navigation-guide',standalone:true,
 imports:[GoodMainViewComponent,GoodHeading1Component,GoodSummaryComponent,GoodGroupComponent,GoodStackComponent,GoodParagraphComponent,GoodCodeBlockComponent,GoodMobileNavigationComponent,GoodMobileNavigationItemComponent,GoodTranslatePipe],
 template:`<good-main-view layout="page"><good-heading-1>{{'Mobile Navigation' | goodT}}</good-heading-1><good-summary>{{'Konfigurierbare Ziele als Elemente oder Daten. Native Links und Buttons, mit drei Darstellungsvarianten.' | goodT}}</good-summary>
 <good-stack gap="large">
  <good-group [title]="'Standard' | goodT" appearance="plain"><good-mobile-navigation placement="inline" [visibleBelow]="0" [label]="'Standardnavigation' | goodT" [(value)]="value"><good-mobile-navigation-item value="overview" label="Übersicht" [icon]="icons.overview" /><good-mobile-navigation-item value="catalog" label="Bausteine" [icon]="icons.catalog" /><good-mobile-navigation-item value="mail" label="Nachrichten" [icon]="icons.mail" [badge]="3" /><good-mobile-navigation-item value="account" label="Konto" [icon]="icons.account" [disabled]="true" /></good-mobile-navigation></good-group>
  <good-group [title]="'Pillen' | goodT" appearance="plain"><good-mobile-navigation placement="inline" variant="pills" [visibleBelow]="0" [label]="'Pillennavigation' | goodT" [items]="items" [(value)]="value" /></good-group>
  <good-group [title]="'Nur Symbole' | goodT" appearance="plain"><good-mobile-navigation placement="inline" variant="compact" [visibleBelow]="0" [label]="'Symbolnavigation' | goodT" [items]="items" [(value)]="value" /></good-group>
  <good-group [title]="'Schwebende Leiste' | goodT" appearance="plain"><good-mobile-navigation placement="inline" variant="pills" appearance="floating" [visibleBelow]="0" [label]="'Schwebende Navigation' | goodT" [items]="items" [(value)]="value" /></good-group>
  <good-paragraph>{{'Die Anwendung nutzt dieselbe Komponente als feste mobile Leiste. Auch auf Unterseiten bleibt der zugehörige Bereich aktiv.' | goodT}}</good-paragraph>
  <good-code-block [code]="example" title="Angular" language="html" />
 </good-stack></good-main-view>`})
export class MobileNavigationGuideComponent {
 readonly value=signal('overview');readonly icons={overview:LucideLayoutDashboard,catalog:LucideLayers,mail:LucideMail,account:LucideUserRound};
 readonly items:readonly GoodMobileNavigationEntry[]=[{id:'overview',label:'Übersicht',icon:LucideLayoutDashboard},{id:'catalog',label:'Bausteine',icon:LucideLayers},{id:'mail',label:'Nachrichten',icon:LucideMail,badge:3},{id:'account',label:'Konto',icon:LucideUserRound,disabled:true}];
 readonly example=`<good-mobile-navigation variant="standard"
  (occupiedHeight)="bottomInset.set($event)">
 <good-mobile-navigation-item value="home" label="Übersicht"
   route="/" [exact]="true" [icon]="homeIcon" />
 <good-mobile-navigation-item value="catalog" label="Bausteine"
   route="/catalog" [activeRoutes]="['/components']" [icon]="layersIcon" />
</good-mobile-navigation>

<!-- Alternativ: [items]="items" und [(value)]="section".
 Varianten: standard | pills | compact.
 placement: fixed | inline. appearance: bar | floating.
 visibleBelow: 761 (Standard); 0 = immer sichtbar. -->`;
}
