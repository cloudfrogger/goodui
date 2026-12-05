import {GoodTranslatePipe,GoodLocaleService} from './locale';
import {goodClampSplit,goodResizableKey} from './resizable-utils';
import { ChangeDetectionStrategy, Component, ElementRef, OnDestroy, AfterViewInit, booleanAttribute, computed, inject, input, model, output, signal } from '@angular/core';

export type GoodResizableOrientation = 'auto' | 'horizontal' | 'vertical';
export type GoodResizableHandle = 'grip' | 'line' | 'dots' | 'chevrons';

let nextResizableId = 0;

/** One of the two projected regions. Use side="start" and side="end" once each. */
@Component({
  selector: 'good-resizable-pane',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'good-resizable-pane', '[attr.data-padding]': 'padding()' },
  template: '<ng-content />',
})
export class GoodResizablePaneComponent {
  /** Use none for an edge-to-edge map, editor, or calendar. */
  readonly padding = input<'default' | 'none'>('default');
}

/** Two scrollable panes separated by a pointer- and keyboard-operable divider. */
@Component({
  selector: 'good-resizable',
  standalone: true,
  imports:[GoodTranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'good-resizable',
    '[attr.data-direction]': 'direction()',
    '[attr.data-handle]': 'handle()',
    '[attr.data-disabled]': 'interactionDisabled()',
    '[attr.data-start-collapsed]':'startCollapsed()',
     '[style.height]': "fillHeight() ? '100%' : height()",
    '[attr.data-appearance]':'appearance()',
    '[attr.data-fill]':'fillHeight()',
    '[style.--good-resizable-start]': 'startTrack()',
    '[style.--good-resizable-end]': 'endTrack()',
  },
  template: `
    <div class="good-resizable-region" [id]="startId" [attr.inert]="!startCollapsed() && effectiveSplit()===0?'':null" [attr.aria-hidden]="!startCollapsed() && effectiveSplit()===0?'true':null"><ng-content select="good-resizable-pane[side=start]" /></div>
    <div class="good-resizable-separator" role="separator"
      [attr.tabindex]="interactionDisabled() ? -1 : 0"
      [attr.aria-label]="ariaLabel() | goodT" [attr.aria-valuetext]="locale.number(effectiveSplit(),{maximumFractionDigits:1})+'%'" [attr.aria-describedby]="startId+'-instructions'"
      [attr.aria-controls]="startId"
      [attr.aria-orientation]="direction() === 'horizontal' ? 'vertical' : 'horizontal'"
      [attr.aria-valuenow]="effectiveSplit()"
      [attr.aria-valuemin]="bounds().min"
      [attr.aria-valuemax]="bounds().max"
      [attr.aria-disabled]="interactionDisabled()"
      (pointerdown)="onPointerDown($event)" (pointermove)="onPointerMove($event)"
      (lostpointercapture)="onPointerEnd($event)" (pointerup)="onPointerEnd($event)" (pointercancel)="onPointerEnd($event)"
      (keydown)="onKeydown($event)" (dblclick)="reset()">
      <span class="good-resizable-handle" aria-hidden="true">
        @if (handle() === 'chevrons') { <span class="good-resizable-chevron good-resizable-chevron-first"></span><span class="good-resizable-chevron good-resizable-chevron-last"></span> }
        @else if (handle() === 'grip' || handle() === 'dots') { <span></span><span></span><span></span> }
      </span>
    </div>
    <div class="good-resizable-region" [id]="endId"><ng-content select="good-resizable-pane[side=end]" /></div>
    <span class="good-sr-only" [id]="startId+'-instructions'">{{(direction()==='horizontal'?'Pfeiltasten links/rechts zum Anpassen. Umschalt für größere Schritte. Pos1/Ende für Minimum/Maximum.':'Pfeiltasten oben/unten zum Anpassen. Umschalt für größere Schritte. Pos1/Ende für Minimum/Maximum.') | goodT}}</span>
  `,
})
export class GoodResizableComponent implements AfterViewInit, OnDestroy {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private observer?: ResizeObserver;
  private drag?: { id: number; coordinate: number; split: number; available: number; direction: 'horizontal' | 'vertical'; rtl:boolean };
  readonly locale=inject(GoodLocaleService);
  private readonly width = signal(0);
  private readonly viewportWidth=signal(typeof window!=='undefined'?window.innerWidth:1280);
  private readonly resizeWindow=()=>this.viewportWidth.set(window.innerWidth);
  private readonly uid = ++nextResizableId;
  readonly startId = `good-resizable-start-${this.uid}`;
  readonly endId = `good-resizable-end-${this.uid}`;

  /** Percentage of the first pane; supports [(split)] and programmatic updates. */
  readonly split = model(50);
  readonly stackedSplit=model<number|null>(null);
  readonly stackBelow=input(680);
  readonly breakpointSource=input<'container'|'viewport'>('container');
  /** Hide the start region visually below this viewport width; projected mobile sheets remain mounted. Zero keeps both panes. */
  readonly collapseStartBelow=input(0);
  readonly startCollapsed=computed(()=>this.collapseStartBelow()>0 && this.viewportWidth()<this.collapseStartBelow());
  readonly interactionDisabled=computed(()=>this.disabled() || this.startCollapsed());
  readonly fillHeight=input(false);
  readonly appearance=input<'card'|'workspace'>('card');
  readonly orientation = input<GoodResizableOrientation>('auto');
  readonly handle = input<GoodResizableHandle>('grip');
  readonly height = input('min(70dvh, 560px)');
  readonly minSplit = input(20);
  readonly maxSplit = input(80);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input('Resize panels');
  /** Emitted once when a pointer drag or keyboard adjustment finishes. */
  readonly splitChangeEnd = output<number>();

  readonly direction = computed<'horizontal' | 'vertical'>(() => {
    const setting = this.orientation();
    const width=this.breakpointSource()==='viewport'?this.viewportWidth():this.width();
    return setting === 'auto' ? (width > 0 && width < this.stackBelow() ? 'vertical' : 'horizontal') : setting;
  });
  readonly bounds = computed(() => {
    const min = Number.isFinite(this.minSplit()) ? Math.max(0, Math.min(100, this.minSplit())) : 20;
    const max = Number.isFinite(this.maxSplit()) ? Math.max(min, Math.min(100, this.maxSplit())) : 80;
    return { min, max };
  });
  readonly effectiveSplit = computed(() => this.clamp(this.direction()==='vertical' && this.stackedSplit()!==null?this.stackedSplit()!:this.split()));
  readonly startTrack = computed(() => `${this.effectiveSplit()}fr`);
  readonly endTrack = computed(() => `${100 - this.effectiveSplit()}fr`);

  ngAfterViewInit(): void {
    this.width.set(this.host.nativeElement.clientWidth);
    window.addEventListener('resize',this.resizeWindow);
    if (typeof ResizeObserver !== 'undefined') {
      this.observer = new ResizeObserver(entries => this.width.set(entries[0]?.contentRect.width ?? 0));
      this.observer.observe(this.host.nativeElement);
    }
  }

  ngOnDestroy(): void { this.observer?.disconnect();window.removeEventListener('resize',this.resizeWindow);this.finishDrag(); }

  onPointerDown(event: PointerEvent): void {
    if (this.interactionDisabled() || event.button !== 0) return;
    const direction = this.direction();
    const rect = this.host.nativeElement.getBoundingClientRect();
    const separator = event.currentTarget as HTMLElement;
    const available = (direction === 'horizontal' ? rect.width - separator.offsetWidth : rect.height - separator.offsetHeight);
    if (available <= 0) return;
    this.drag = { id: event.pointerId, coordinate: direction === 'horizontal' ? event.clientX : event.clientY,
      split: this.effectiveSplit(), available, direction,rtl:getComputedStyle(this.host.nativeElement).direction==='rtl' };
    separator.focus({preventScroll:true});
    separator.setPointerCapture(event.pointerId);
    this.host.nativeElement.classList.add('good-resizable-dragging');
    event.preventDefault();
  }

  onPointerMove(event: PointerEvent): void {
    const drag = this.drag;
    if (!drag || drag.id !== event.pointerId) return;
    if (this.startCollapsed() || drag.direction !== this.direction()) { this.finishDrag(); return; }
    const coordinate = drag.direction === 'horizontal' ? event.clientX : event.clientY;
    this.setSplit(Math.round(this.clamp(drag.split + (coordinate - drag.coordinate) * (drag.direction==='horizontal' && drag.rtl?-1:1)*100 / drag.available)*10)/10);
  }

  onPointerEnd(event: PointerEvent): void {
    if (this.drag?.id !== event.pointerId) return;
    const separator = event.currentTarget as HTMLElement;
    if (separator.hasPointerCapture(event.pointerId)) separator.releasePointerCapture(event.pointerId);
    this.finishDrag();
  }

  onKeydown(event: KeyboardEvent): void {
    if (this.interactionDisabled()) return;
    const next=goodResizableKey(event.key,this.effectiveSplit(),this.direction(),this.bounds().min,this.bounds().max,event.shiftKey,getComputedStyle(this.host.nativeElement).direction==='rtl');
    if(next===null)return;
    event.preventDefault();
    if (next !== this.effectiveSplit()) {
      this.setSplit(this.clamp(next));
      this.splitChangeEnd.emit(this.effectiveSplit());
    }
  }

  reset(): void {
    if (this.interactionDisabled()) return;
    this.setSplit(this.clamp(50));
    this.splitChangeEnd.emit(this.effectiveSplit());
  }

  private finishDrag(): void {
    if (!this.drag) return;
    this.drag = undefined;
    this.host.nativeElement.classList.remove('good-resizable-dragging');
    this.splitChangeEnd.emit(this.effectiveSplit());
  }

  private setSplit(value:number):void {if(this.direction()==='vertical' && this.stackedSplit()!==null)this.stackedSplit.set(value);else this.split.set(value);}

  private clamp(value: number): number {
    const { min, max } = this.bounds();
    return goodClampSplit(value,min,max);
  }
}
