import { GoodResizableComponent, GoodResizablePaneComponent, GoodTranslatePipe, GoodLocaleService } from '@cloudfrogger/goodui';
import { FormsModule } from '@angular/forms';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { GoodWorkspaceCommandbarComponent, GoodFillHostDirective, GoodWorkspaceComponent,  GoodWorkspaceBodyComponent, GoodWorkspacePaneComponent,  GoodScrollAreaComponent, GoodStackComponent,   GoodExampleSourceComponent,
 GoodButtonComponent, GoodActionGroupComponent, GoodSelectComponent, GoodProgressComponent, GoodHeading3Component,  GoodRouteMapComponent, GoodRouteOptionComponent, GoodRouteStepsComponent, GoodMapRoute, GoodRouteStep, GoodNotificationCenter,
 LucideList, LucideNavigation, LucideCode2, LucideMapPin, LucideLocateFixed, LucideCar, LucideBike, LucideFootprints, LucidePlay, LucidePause, LucideRotateCcw, LucideLeaf, LucideArrowDownUp } from '@cloudfrogger/goodui';
import { exampleSources } from './source.generated';

@Component({selector:'studio-navigation-example',standalone:true,hostDirectives:[GoodFillHostDirective],
 imports:[GoodResizableComponent,GoodResizablePaneComponent,GoodTranslatePipe,GoodWorkspaceCommandbarComponent,FormsModule,GoodWorkspaceComponent,GoodWorkspaceBodyComponent,GoodWorkspacePaneComponent,GoodScrollAreaComponent,GoodStackComponent,GoodExampleSourceComponent,GoodButtonComponent,GoodActionGroupComponent,GoodSelectComponent,GoodProgressComponent,GoodHeading3Component,GoodRouteMapComponent,GoodRouteOptionComponent,GoodRouteStepsComponent],templateUrl:'./navigator.html'})
export class NavigatorExampleComponent {
 readonly split=signal(30);
 readonly locale=inject(GoodLocaleService);

 readonly sources=exampleSources.navigator;readonly icons={list:LucideList,navigation:LucideNavigation,code:LucideCode2,pin:LucideMapPin,locate:LucideLocateFixed,car:LucideCar,bike:LucideBike,walk:LucideFootprints,play:LucidePlay,pause:LucidePause,reset:LucideRotateCcw,leaf:LucideLeaf,swap:LucideArrowDownUp};
 readonly pane=signal('map');readonly mode=signal('bike');readonly origin=signal('buederich');readonly destination=signal('harbour');readonly selectedId=signal('direct');readonly progress=signal(0);readonly running=signal(false);private timer:ReturnType<typeof setInterval>|null=null;readonly notifications=inject(GoodNotificationCenter);
 readonly actions=[{id:'reset',label:'Demoroute zurücksetzen',icon:LucideRotateCcw},{id:'source',label:'Navi-App-Quellcode ansehen',icon:LucideCode2}];
 readonly primaryAction=computed(()=>({id:'start',label:this.running()?'Simulation pausieren':this.progress()?'Demo fortsetzen':'Demo starten',icon:this.running()?LucidePause:LucidePlay}));
 readonly routeAction=computed(()=>({id:'plan',label:this.locale.number(this.selected().duration)+' '+this.locale.t('Min ·')+' '+this.destinationName(),icon:this.mode()==='car'?LucideCar:this.mode()==='walk'?LucideFootprints:LucideBike}));
 readonly activeTools=computed(()=>Number(this.origin()!=='buederich')+Number(this.destination()!=='harbour')+Number(this.mode()!=='bike'));
 resetPlan(){this.origin.set('buederich');this.destination.set('harbour');this.mode.set('bike');this.change();}
 readonly origins=[{value:'buederich',label:'Meerbusch · Büderich'},{value:'boehler',label:'Areal Böhler'}];readonly destinations=[{value:'harbour',label:'Düsseldorf · Medienhafen'},{value:'oldtown',label:'Düsseldorf · Altstadt'}];
 readonly originName=computed(()=>this.origin()==='boehler'?'Areal Böhler':'Büderich');readonly destinationName=computed(()=>this.destination()==='oldtown'?'Altstadt':'Medienhafen');
 readonly routes=computed<GoodMapRoute[]>(()=>{const start:readonly[number,number]=this.origin()==='boehler'?[425,355]:[170,170];const end:readonly[number,number]=this.destination()==='oldtown'?[790,400]:[760,650];const ratio=this.origin()==='boehler'?.65:1;const minutes=this.mode()==='car'?18:this.mode()==='walk'?98:32;const direct:readonly (readonly[number,number])[]=this.origin()==='boehler'?[start,[535,350],[535,500],[680,500],end]:[start,[170,190],[320,190],[535,350],[535,500],[680,500],end];return [{id:'direct',label:this.mode()==='bike'?'Entspannt am Rhein':'Direkter Weg',duration:Math.round(minutes*ratio),distance:7.8*ratio,caption:this.mode()==='bike'?'Ruhige Abschnitte · wenig Autoverkehr':'Die kompakte Verbindung · Demoroute',points:direct},{id:'scenic',label:'Mit etwas mehr Aussicht',duration:Math.round((minutes+7)*ratio),distance:9.2*ratio,caption:'Mehr Grün · kleine Umwege · Demoroute',points:[start,[320,190],[535,350],[800,350],[790,400],[790,620],end]}];});
 readonly selected=computed(()=>this.routes().find(r=>r.id===this.selectedId())||this.routes()[0]);
 readonly steps=computed<GoodRouteStep[]>(()=>[{title:this.locale.t('Los geht’s in')+' '+this.originName(),description:'Richtung Rheinufer starten',distance:'Start'},{title:'Am Rhein entlang',description:'Dem markierten Weg folgen',distance:this.locale.number(2.4)+' km'},{title:'Die Rheinseite wechseln',description:'Über die Brücke Richtung Zentrum',distance:this.locale.number(1.8)+' km'},{title:this.locale.t('Ziel erreichen: {place}',{place:this.destinationName()}),description:'Dein Ziel liegt vor dir',distance:'Ziel'}]);
 readonly activeStep=computed(()=>Math.min(3,Math.floor(this.progress()/25)));
 constructor(){inject(DestroyRef).onDestroy(()=>this.stop());}
 reset(){this.stop();this.progress.set(0);}
 stop(){this.running.set(false);if(this.timer){clearInterval(this.timer);this.timer=null;}}
 change(){this.reset();this.selectedId.set('direct');}
 selectRoute(id:string){this.reset();this.selectedId.set(id);}
 start(){if(this.running()){this.stop();return;}if(this.progress()>=100)this.progress.set(0);this.running.set(true);this.pane.set('map');this.timer=setInterval(()=>{this.progress.update(p=>Math.min(100,p+4));if(this.progress()>=100){this.stop();this.notifications.publish({title:'Am Demoziel angekommen.',message:'Die Navigation wurde simuliert. Es wurden keine Standortdaten verwendet.',tone:'success',duration:5000});}},700);}
}
