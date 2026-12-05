import {formatGoodMetricValue} from './metric-format';
import {ChangeDetectionStrategy,Component,computed,inject,input} from '@angular/core';
import {GoodLocaleService,GoodTranslatePipe} from './locale';
/** A value with its unit and optional caption; formatting and visual hierarchy belong to GoodUI. */
@Component({selector:'good-metric',standalone:true,imports:[GoodTranslatePipe],changeDetection:ChangeDetectionStrategy.OnPush,
 host:{class:'good-metric','[attr.data-emphasis]':'emphasis()'},template:`
 <span class="good-metric-quantity"><span class="good-metric-value">{{displayValue()}}</span>@if(unit()){<span class="good-metric-unit"> {{unit() | goodT}}</span>}</span>
 @if(label()){<span class="good-metric-label">{{label() | goodT}}</span>}`})
export class GoodMetricComponent {
 private readonly locale=inject(GoodLocaleService);
 readonly value=input.required<string|number>();readonly unit=input('');readonly label=input('');readonly emphasis=input<'normal'|'primary'>('normal');readonly precision=input<number|undefined>();
 readonly displayValue=computed(()=>formatGoodMetricValue(this.value(),this.locale.locale(),this.precision()));
}
@Component({selector:'good-metric-group',standalone:true,changeDetection:ChangeDetectionStrategy.OnPush,
 host:{class:'good-metric-group',role:'group','[attr.aria-label]':'label() || null','[attr.data-layout]':'layout()','[attr.data-density]':'density()'},template:'<ng-content />'})
export class GoodMetricGroupComponent {readonly label=input('');readonly layout=input<'inline'|'grid'>('inline');readonly density=input<'default'|'compact'>('default');}
