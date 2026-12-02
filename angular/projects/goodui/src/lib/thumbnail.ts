// Copyright Cloudfrogger, Inc.
import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input, output, signal } from '@angular/core';
import { LucideCircleAlert, LucideDynamicIcon, LucideImageOff, LucideLoaderCircle } from '@lucide/angular';

export type GoodThumbnailSize = 64 | 96;
export type GoodThumbnailState = 'loading' | 'unavailable' | 'loaded' | 'error';
let nextThumbnailId = 0;

@Component({
  selector: 'good-thumbnail', standalone: true, imports: [NgTemplateOutlet, LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'good-thumbnail', '[attr.data-size]': 'size()', '[attr.data-state]': 'state()' },
  template: `
    @if (interactive()) {
      <button type="button" class="good-thumbnail-surface" [disabled]="disabled()"
        [attr.aria-label]="ariaLabel() || alt() || 'Activate thumbnail'"
        [attr.aria-describedby]="state() === 'loaded' ? null : statusId" (click)="activate()">
        <ng-container [ngTemplateOutlet]="content" />
      </button>
    } @else {
      <span class="good-thumbnail-surface"><ng-container [ngTemplateOutlet]="content" /></span>
    }
    <ng-template #content>
      @for (source of sources(); track source) {
        <img class="good-thumbnail-image" [src]="source" [alt]="interactive() ? '' : alt()"
          [hidden]="state() !== 'loaded'" (load)="settle(source, 'loaded')" (error)="settle(source, 'error')" />
      }
      @if (state() !== 'loaded') {
        <span class="good-thumbnail-placeholder" [attr.data-state]="state()" [title]="stateLabel()"
          [attr.role]="!interactive() && alt() ? 'img' : null"
          [attr.aria-label]="!interactive() && alt() ? alt() + '. ' + stateLabel() : null"
          [attr.aria-hidden]="!interactive() && !alt() ? 'true' : null">
          <svg [lucideIcon]="placeholderIcon()" [size]="24" aria-hidden="true"></svg>
          <span class="good-thumbnail-status" [id]="statusId">{{ stateLabel() }}</span>
        </span>
      }
    </ng-template>
  `,
})
export class GoodThumbnailComponent {
  readonly src = input<string | null>(null);
  /** Required; use an empty string only for decorative images with adjacent equivalent text. */
  readonly alt = input.required<string>();
  readonly size = input<GoodThumbnailSize, GoodThumbnailSize | '64' | '96'>(64, {
    transform: value => value === 96 || value === '96' ? 96 : 64,
  });
  /** Application-owned loading, for example while thumbnail metadata is being fetched. */
  readonly loading = input(false, { transform: booleanAttribute });
  readonly interactive = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input('');
  readonly loadingLabel = input('Loading thumbnail');
  readonly unavailableLabel = input('Thumbnail unavailable');
  readonly errorLabel = input('Thumbnail failed to load');
  readonly activated = output<void>();
  readonly statusId = `good-thumbnail-status-${++nextThumbnailId}`;
  private readonly source = computed(() => this.src()?.trim() || null);
  protected readonly sources = computed(() => this.source() ? [this.source()!] : []);
  private readonly result = signal<{ source: string; state: 'loaded' | 'error' } | null>(null);
  readonly state = computed<GoodThumbnailState>(() => {
    if (this.loading()) return 'loading';
    const source = this.source();
    if (!source) return 'unavailable';
    const result = this.result();
    return result?.source === source ? result.state : 'loading';
  });
  protected readonly stateLabel = computed(() => this.state() === 'loading' ? this.loadingLabel()
    : this.state() === 'error' ? this.errorLabel() : this.unavailableLabel());
  protected readonly placeholderIcon = computed(() => this.state() === 'loading' ? LucideLoaderCircle
    : this.state() === 'error' ? LucideCircleAlert : LucideImageOff);

  protected settle(source: string, state: 'loaded' | 'error'): void {
    if (source === this.source()) this.result.set({ source, state });
  }
  protected activate(): void {
    if (this.interactive() && !this.disabled()) this.activated.emit();
  }
}
