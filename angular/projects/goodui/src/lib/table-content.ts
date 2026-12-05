import {ChangeDetectionStrategy,Component,input} from '@angular/core';
/** Full text stays visible, with quiet metadata and one clear title. No consumer CSS needed. */
@Component({selector:'good-table-content',standalone:true,changeDetection:ChangeDetectionStrategy.OnPush,
 host:{class:'good-table-content'},template:`@if(title()){<strong>{{title()}}</strong>}@if(description()){<p>{{description()}}</p>}@if(meta()){<small>{{meta()}}</small>}<ng-content />`})
export class GoodTableContentComponent {readonly title=input('');readonly description=input('');readonly meta=input('');}
