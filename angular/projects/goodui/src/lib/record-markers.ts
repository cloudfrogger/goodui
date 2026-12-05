import {ChangeDetectionStrategy,Component,input} from '@angular/core';
import {GoodTranslatePipe} from './locale';
export type GoodRecordMarkerTone='primary'|'secondary'|'tertiary'|'neutral';
export type GoodRecordMarkerColor='blue'|'teal'|'amber';
export interface GoodRecordMarker {readonly id:string;readonly label:string;readonly tone?:GoodRecordMarkerTone;readonly color?:GoodRecordMarkerColor;}
/** Read-only record tabs. Labels remain available independently of color. No click or toggle API. */
@Component({selector:'good-record-markers',standalone:true,imports:[GoodTranslatePipe],changeDetection:ChangeDetectionStrategy.OnPush,
 host:{class:'good-record-markers','[attr.data-direction]':'direction()','[attr.data-labels]':'showLabels()','[attr.data-reserve-space]':'reserveSpace()'},
 template:`@if(items().length){<span class="good-record-markers-list" role="list" [attr.aria-label]="label() | goodT">
  @for(item of items();track item.id){<span class="good-record-marker" role="listitem" [attr.title]="item.label | goodT"><span class="good-record-marker-block" [attr.data-tone]="item.tone" [attr.data-color]="item.color" aria-hidden="true"></span><span [class.good-sr-only]="!showLabels()">{{item.label | goodT}}</span></span>}
 </span>}`})
export class GoodRecordMarkersComponent {
 readonly reserveSpace=input(false);readonly items=input<readonly GoodRecordMarker[]>([]);readonly label=input('Markierungen');readonly showLabels=input(false);readonly direction=input<'horizontal'|'vertical'>('horizontal');
}
