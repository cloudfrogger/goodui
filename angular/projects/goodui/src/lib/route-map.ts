import {GoodMetricComponent,GoodMetricGroupComponent} from './metric';
import { GoodTranslatePipe } from './locale';
import { ChangeDetectionStrategy, Component, computed, input, model, output, signal, ElementRef, DestroyRef, inject, afterNextRender, effect } from '@angular/core';
import { LucideDynamicIcon, LucidePlus, LucideMinus, LucideLocateFixed, LucideNavigation, LucideMapPin, LucideClock3, LucideRoute, LucideCornerUpRight } from '@lucide/angular';
import { GoodButtonComponent } from './button';

export interface GoodMapRoute {id:string;label:string;duration:number;distance:string|number;caption:string;points:readonly (readonly [number,number])[];}
@Component({selector:'good-route-map',standalone:true,imports:[GoodTranslatePipe,GoodButtonComponent],changeDetection:ChangeDetectionStrategy.OnPush,
 host:{class:'good-route-map',role:'region','[attr.aria-label]':'label()'},
 templateUrl:'./route-map.html'})
export class GoodRouteMapComponent {
 readonly routes=input.required<readonly GoodMapRoute[]>();readonly selectedId=model('direct');readonly label=input('Interaktive schematische Demokarte');readonly destination=input('Medienhafen');readonly origin=input('Büderich');readonly progress=input(0);
 private readonly element=inject(ElementRef<HTMLElement>);private readonly destroy=inject(DestroyRef);readonly aspect=signal(1.25);
 readonly zoom=signal(1);readonly pan=signal({x:0,y:0});readonly plus=LucidePlus;readonly minus=LucideMinus;readonly locate=LucideLocateFixed;readonly navigation=LucideNavigation;readonly pin=LucideMapPin;
 private drag:{id:number;x:number;y:number;panX:number;panY:number;scale:number}|null=null;
 readonly selected=computed(()=>this.routes().find(r=>r.id===this.selectedId())||this.routes()[0]);
 readonly viewport=computed(()=>{const points=this.routes().flatMap(r=>[...r.points]);const data=points.length?points:[[170,170],[760,650]];const xs=data.map(p=>p[0]),ys=data.map(p=>p[1]);const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);const width=Math.max(maxX-minX+180,(maxY-minY+240)*this.aspect())/this.zoom();return {width,height:width/this.aspect(),x:(minX+maxX)/2,y:(minY+maxY)/2};});
 readonly viewBox=computed(()=>{const v=this.viewport(),p=this.pan();return `${v.x-v.width/2+p.x} ${v.y-v.height/2+p.y} ${v.width} ${v.height}`;});
 constructor(){effect(()=>{this.routes();this.reset();});afterNextRender(()=>{const el=this.element.nativeElement;const update=()=>{if(el.clientWidth&&el.clientHeight)this.aspect.set(el.clientWidth/el.clientHeight);};const observer=new ResizeObserver(update);observer.observe(el);update();this.destroy.onDestroy(()=>observer.disconnect());});}
 readonly currentPoint=computed(()=>{const points=this.selected()?.points||[[170,170] as const];const p=Math.max(0,Math.min(1,this.progress()/100));const lengths=points.slice(1).map((b,i)=>Math.hypot(b[0]-points[i][0],b[1]-points[i][1]));let target=lengths.reduce((a,b)=>a+b,0)*p;for(let i=0;i<lengths.length;i++){if(target<=lengths[i]){const n=lengths[i]?target/lengths[i]:0;return {x:points[i][0]+(points[i+1][0]-points[i][0])*n,y:points[i][1]+(points[i+1][1]-points[i][1])*n};}target-=lengths[i];}return {x:points.at(-1)![0],y:points.at(-1)![1]};});
 line(route:GoodMapRoute){return route.points.map(p=>p.join(',')).join(' ');}
 start(){return this.selected()?.points[0]||[170,170];}end(){return this.selected()?.points.at(-1)||[750,650];}
 changeZoom(delta:number){this.zoom.update(z=>Math.max(1,Math.min(2.5,Math.round((z+delta)*10)/10)));if(this.zoom()===1)this.pan.set({x:0,y:0});}
 reset(){this.zoom.set(1);this.pan.set({x:0,y:0});}
 onWheel(event:WheelEvent){event.preventDefault();this.changeZoom(event.deltaY<0?.1:-.1);}
 pointerDown(event:PointerEvent){if(event.button!==0||(event.target as Element).closest('[data-interactive]'))return;const svg=event.currentTarget as SVGSVGElement;const rect=svg.getBoundingClientRect();this.drag={id:event.pointerId,x:event.clientX,y:event.clientY,panX:this.pan().x,panY:this.pan().y,scale:this.viewport().width/rect.width};svg.setPointerCapture(event.pointerId);}
 pointerMove(event:PointerEvent){const d=this.drag;if(!d||event.pointerId!==d.id)return;this.pan.set({x:Math.max(-450,Math.min(450,d.panX-(event.clientX-d.x)*d.scale)),y:Math.max(-350,Math.min(350,d.panY-(event.clientY-d.y)*d.scale))});}
 pointerEnd(event:PointerEvent){if(this.drag?.id===event.pointerId){this.drag=null;const el=event.currentTarget as SVGSVGElement;if(el.hasPointerCapture(event.pointerId))el.releasePointerCapture(event.pointerId);}}
 onKey(event:KeyboardEvent){const keys:Record<string,[number,number]>={ArrowLeft:[-40,0],ArrowRight:[40,0],ArrowUp:[0,-40],ArrowDown:[0,40]};if(keys[event.key]){event.preventDefault();const [x,y]=keys[event.key];this.pan.update(p=>({x:Math.max(-450,Math.min(450,p.x+x)),y:Math.max(-350,Math.min(350,p.y+y))}));}if(event.key==='+'||event.key==='=')this.changeZoom(.2);if(event.key==='-')this.changeZoom(-.2);if(event.key==='0')this.reset();}
}
@Component({imports:[GoodTranslatePipe,GoodMetricComponent,GoodMetricGroupComponent],selector:'good-route-option',standalone:true,changeDetection:ChangeDetectionStrategy.OnPush,host:{class:'good-route-option'},template:`<button type="button" [attr.aria-pressed]="selected()" (click)="chosen.emit(route().id)"><span class="good-route-option-head"><strong>{{route().label | goodT}}</strong><span>{{(selected()?'Ausgewählt':'Alternative') | goodT}}</span></span><good-metric-group density="compact"><good-metric [value]="route().duration" unit="min" emphasis="primary" /><good-metric [value]="route().distance" unit="km" [precision]="1" /></good-metric-group><span class="good-route-option-caption">{{route().caption | goodT}}</span></button>`})
export class GoodRouteOptionComponent {readonly route=input.required<GoodMapRoute>();readonly selected=input(false);readonly chosen=output<string>();}
export interface GoodRouteStep {title:string;description:string;distance:string;}
@Component({selector:'good-route-steps',standalone:true,imports:[GoodTranslatePipe,LucideDynamicIcon],changeDetection:ChangeDetectionStrategy.OnPush,host:{class:'good-route-steps'},template:`<ol [aria-label]="'Routenschritte' | goodT">@for(step of steps();track step.title;let i=$index){<li [attr.data-active]="i===active()"><span><svg [lucideIcon]="i===steps().length-1?pin:turn" [size]="16" /></span><div><strong>{{(step.title) | goodT}}</strong><small>{{(step.description) | goodT}}</small></div><b>{{step.distance}}</b></li>}</ol>`})
export class GoodRouteStepsComponent {readonly steps=input.required<readonly GoodRouteStep[]>();readonly active=input(0);readonly turn=LucideCornerUpRight;readonly pin=LucideMapPin;}
