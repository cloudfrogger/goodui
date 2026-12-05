import { GoodTranslatePipe } from './locale';
import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input, output, signal } from '@angular/core';
import { LucideEllipsis, LucideSearch } from '@lucide/angular';
import { GOOD_WORKSPACE } from './workspace';
import { GoodSelectComponent, GoodSelectValue } from './select';
import { GoodButtonComponent } from './button';
import { GoodDropdownComponent, GoodDropdownItem } from './dropdown';
import { GoodActionBarCommand } from './action-bar';
import { GoodButtonIcon } from './models';
import { GoodModalComponent, GoodModalHeaderComponent, GoodModalFooterComponent } from './modal';

/** A single-row workspace header. Tools open in the existing GoodUI modal instead of taking up content height. */
@Component({selector:'good-workspace-commandbar',standalone:true,
 imports:[GoodTranslatePipe,GoodSelectComponent,GoodButtonComponent,GoodDropdownComponent,GoodModalComponent,GoodModalHeaderComponent,GoodModalFooterComponent],
 changeDetection:ChangeDetectionStrategy.OnPush,host:{class:'good-workspace-commandbar','[attr.data-single-pane]':'paneOptions().length===1 && !contextAction()'},
 template:`
 <div class="good-workspace-commandbar-row" role="group" [attr.aria-label]="(title() | goodT)+' '+('– Werkzeuge' | goodT)">
  <div class="good-workspace-commandbar-heading"><h1>{{(title()) | goodT}}</h1>@if(contextLabel()){<span>{{contextLabel()}}</span>}</div>
  @if(contextAction();as context){
   <good-button class="good-workspace-commandbar-context" variant="ghost" [icon]="context.icon"
    [ariaExpanded]="contextExpanded()" [hasPopup]="contextPopup()"
    [ariaLabel]="(context.label + (activeTools() ? ', ' + activeTools() + ' aktiv' : '')) | goodT"
    [disabled]="context.disabled ?? false" (click)="actionSelected.emit(context.id)">{{context.label}}@if(activeTools()){<span class="good-workspace-commandbar-context-count" aria-hidden="true">{{activeTools()}}</span>}</good-button>
  }@else if(paneOptions().length>1){
   <good-select class="good-workspace-commandbar-navigation" [label]="'Arbeitsbereich wechseln' | goodT" size="small"
    [options]="paneOptions()" [value]="owner.activePane()" (valueChange)="switchPane($event)" />
  }
  <div class="good-workspace-commandbar-actions">
   <ng-content select="[goodWorkspaceQuickActions]" />
   @if(toolsLabel() && showToolsTrigger()){
    <div class="good-workspace-commandbar-tools-trigger">
     <good-button variant="ghost" [icon]="toolsIcon()" [iconOnly]="true"
      [ariaLabel]="(toolsLabel() + (activeTools() ? ', ' + activeTools() + ' aktiv' : '')) | goodT"
      [ariaExpanded]="toolsOpen()" hasPopup="dialog" (click)="toolsOpen.set(true)" />
     @if(activeTools()){<span aria-hidden="true">{{activeTools()}}</span>}
    </div>
   }
   @if(primaryAction();as action){<good-button [icon]="action.icon" [variant]="action.variant ?? 'default'" [disabled]="action.disabled ?? false"
    [keyShortcuts]="action.keyShortcuts ?? ''" [ariaLabel]="(action.label) | goodT" (click)="actionSelected.emit(action.id)">{{(action.label) | goodT}}</good-button>}
   @if(actions().length){<good-dropdown [icon]="moreIcon" [iconOnly]="true" [showChevron]="false"
    variant="ghost" [ariaLabel]="'Weitere Aktionen' | goodT" menuLabel="Weitere Aktionen"
    [items]="actions()" (itemSelected)="actionSelected.emit($event.id)" />}
  </div>
 </div>
 <good-modal [(open)]="toolsOpen" size="small" [scrollBody]="true" mobilePresentation="dialog">
  <good-modal-header [title]="toolsLabel()" [description]="toolsSummary()" />
  <div class="good-workspace-commandbar-tools"><ng-content select="[goodWorkspaceTools]" /></div>
  <good-modal-footer>
   <good-button variant="ghost" [disabled]="!activeTools()" (click)="toolsReset.emit()">{{'Zurücksetzen' | goodT}}</good-button>
   <good-button (click)="applyTools()">{{toolsDoneLabel()}}</good-button>
  </good-modal-footer>
 </good-modal>`})
export class GoodWorkspaceCommandbarComponent {
 private readonly element=inject<ElementRef<HTMLElement>>(ElementRef);
 actionMenuTrigger():HTMLElement|null{return this.element.nativeElement.querySelector<HTMLElement>('good-dropdown good-button button');}

 readonly owner=inject(GOOD_WORKSPACE);
 readonly title=input.required<string>();
 readonly contextLabel=input('');
 readonly contextAction=input<GoodActionBarCommand>();
 readonly contextExpanded=input<boolean|null>(null);
 readonly contextPopup=input('');
 readonly toolsIcon=input<GoodButtonIcon>(LucideSearch);
 readonly showToolsTrigger=input(true);
 readonly primaryAction=input<GoodActionBarCommand>();
 readonly actions=input<readonly GoodDropdownItem[]>([]);
 readonly actionSelected=output<string>();
 readonly toolsLabel=input('');
 readonly toolsSummary=input('');
 readonly toolsDoneLabel=input('Anwenden');
 readonly activeTools=input(0);
 readonly toolsReset=output<void>();
 readonly toolsApplied=output<void>();
 readonly toolsOpen=signal(false);
 readonly moreIcon=LucideEllipsis;
 readonly paneOptions=computed(()=>this.owner.panes().map(p=>({value:p.value(),label:p.label()})));
 applyTools(){this.toolsOpen.set(false);this.toolsApplied.emit();}
 switchPane(value:GoodSelectValue){if(typeof value==='string'&&this.owner.panes().some(p=>p.value()===value))this.owner.activePane.set(value);}
}
