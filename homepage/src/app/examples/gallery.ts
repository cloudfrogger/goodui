import { GoodTranslatePipe, GoodLocaleService } from '@cloudfrogger/goodui';
import { inject } from '@angular/core';
import { Component } from '@angular/core';
import { GoodMainViewComponent, GoodHeading1Component, GoodSummaryComponent, GoodSectionComponent, GoodExampleGridComponent, GoodInfoCardComponent, GoodStackComponent, LucidePanelsTopLeft } from '@cloudfrogger/goodui';
import { examples } from './examples.data';
@Component({selector:'studio-examples-gallery',standalone:true,imports:[GoodTranslatePipe,GoodMainViewComponent,GoodHeading1Component,GoodSummaryComponent,GoodSectionComponent,GoodExampleGridComponent,GoodInfoCardComponent,GoodStackComponent],template:`<good-main-view layout="page"><good-heading-1>{{'Arbeitsbereiche' | goodT}}</good-heading-1><good-summary>{{'Acht interaktive Anwendungen. Drei Akzentfarben. Ein kompaktes System für anspruchsvolle Anwendungen.' | goodT}}</good-summary><good-section><good-stack gap="large"><good-example-grid [items]="examples" /><good-info-card [title]="'Für komplexe Abläufe.' | goodT" [description]="'Mehrteilige Arbeitsbereiche mit festen Werkzeugleisten, eigenen Scrollflächen und direktem Panelwechsel auf Mobilgeräten. Alle Beispiele verwenden lokale Demodaten.' | goodT" [icon]="layout" tone="accent" /></good-stack></good-section></good-main-view>`})
export class ExamplesGalleryComponent {
 readonly locale=inject(GoodLocaleService);
readonly examples=examples;readonly layout=LucidePanelsTopLeft;}
