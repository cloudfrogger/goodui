import { GoodTranslatePipe } from './locale';
import { ChangeDetectionStrategy, Component, computed, inject, input, model } from '@angular/core';
import { GoodTheme } from './theme';
import { GoodThemeService } from './theme';
import { GoodThemeRegistry } from './theme-registry';

@Component({imports:[GoodTranslatePipe],selector:'good-theme-picker',standalone:true,changeDetection:ChangeDetectionStrategy.OnPush,
  host:{class:'good-theme-picker'},
  template:`<div class="good-theme-options" role="group" [attr.aria-label]="(label()) | goodT">
    @for(option of options();track option.definition.id){
      <button type="button" class="good-theme-choice" [attr.aria-pressed]="value()===option.definition.id"
        [attr.aria-label]="option.definition.name+': '+(option.definition.description | goodT)"
        (click)="value.set(option.definition.id)"
        [style.--theme-preview-canvas]="option.palette.canvas" [style.--theme-preview-surface]="option.palette.surface"
        [style.--theme-preview-subtle]="option.palette.subtle" [style.--theme-preview-border]="option.palette.border"
        [style.--theme-preview-primary]="option.palette.primary.color" [style.--theme-preview-primary-soft]="option.palette.primary.soft"
        [style.--theme-preview-secondary]="option.palette.secondary.color" [style.--theme-preview-secondary-soft]="option.palette.secondary.soft"
        [style.--theme-preview-tertiary]="option.palette.tertiary.color" [style.--theme-preview-tertiary-soft]="option.palette.tertiary.soft">
        <div class="good-theme-preview" aria-hidden="true"><aside><i></i><i></i><i></i></aside><section><header><i></i><i></i><i></i></header><div><i></i><i></i><i></i></div><b></b><b></b><b></b></section></div>
        <div class="good-theme-choice-heading"><strong>{{option.definition.name}}</strong><span aria-hidden="true">{{value()===option.definition.id?'✓':''}}</span></div>
        <p>{{option.definition.description | goodT}}</p>
        <div class="good-theme-choice-swatches" aria-hidden="true"><i></i><i></i><i></i></div>
      </button>
    }
  </div>`})
export class GoodThemePickerComponent {
  readonly value=model('carbon');
  readonly label=input('Color theme');
  readonly mode=input<GoodTheme>();
  readonly registry=inject(GoodThemeRegistry);
  readonly appearance=inject(GoodThemeService);
  readonly options=computed(()=>this.registry.themes().map(definition=>({definition,palette:definition[this.mode()??this.appearance.theme()]})));
}
