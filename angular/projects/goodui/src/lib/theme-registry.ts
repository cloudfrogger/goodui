import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, EnvironmentProviders, Injectable, InjectionToken, computed, effect, inject, input, makeEnvironmentProviders, signal, untracked } from '@angular/core';
import { GoodThemeDefinition, goodThemeVariables, mergeGoodThemes, resolveGoodTheme } from './theme-definition';
import { GOOD_THEME_PRESETS } from './theme-presets';
import { GoodThemePreference, GoodThemeService } from './theme';

const GOOD_THEME_REGISTRATIONS = new InjectionToken<readonly (readonly GoodThemeDefinition[])[]>('GoodUI theme registrations');

export function provideGoodThemes(themes: readonly GoodThemeDefinition[]): EnvironmentProviders {
  return makeEnvironmentProviders([{provide:GOOD_THEME_REGISTRATIONS,multi:true,useValue:themes}]);
}

@Injectable({providedIn:'root'})
export class GoodThemeRegistry {
  private readonly registered = signal<readonly GoodThemeDefinition[]>(mergeGoodThemes([], GOOD_THEME_PRESETS));
  readonly themes = this.registered.asReadonly();
  constructor() {
    for (const batch of inject(GOOD_THEME_REGISTRATIONS,{optional:true}) ?? []) this.registerAll(batch);
  }
  register(theme: GoodThemeDefinition): void { this.registerAll([theme]); }
  registerAll(themes: readonly GoodThemeDefinition[]): void {
    this.registered.update(current => mergeGoodThemes(current, themes));
  }
  resolve(id: string): GoodThemeDefinition { return resolveGoodTheme(this.themes(),id); }
}

/** One outer theme root per document; global tokens also reach dialogs and overlays. */
@Component({selector:'good-theme',standalone:true,changeDetection:ChangeDetectionStrategy.OnPush,
  host:{'[attr.data-good-theme]':'definition().id','[attr.data-good-mode]':'appearance.theme()','[attr.data-good-contrast]':"definition().contrast ?? 'standard'"},
  styles:[`:host {display:block;min-width:0;min-height:100%;}`],template:'<ng-content />'})
export class GoodThemeComponent {
  readonly theme = input('carbon');
  /** Omit to follow the existing GoodThemeService and its light/dark/system preference. */
  readonly mode = input<GoodThemePreference>();
  readonly registry = inject(GoodThemeRegistry);
  readonly appearance = inject(GoodThemeService);
  readonly definition = computed(()=>this.registry.resolve(this.theme()));
  private readonly document = inject(DOCUMENT);
  private readonly destroy = inject(DestroyRef);
  constructor() {
    const root=this.document.documentElement;
    const previous=new Map<string,string>();
    const oldId=root.getAttribute('data-good-theme');
    const oldContrast=root.getAttribute('data-good-contrast');
    effect(()=>{const mode=this.mode();const preference=this.appearance.preference();if(mode!==undefined&&mode!==preference)untracked(()=>this.appearance.setTheme(mode));});
    effect(()=>{
      const definition=this.definition();
      for(const [name,value] of Object.entries(goodThemeVariables(definition[this.appearance.theme()]))) {
        if(!previous.has(name))previous.set(name,root.style.getPropertyValue(name));
        root.style.setProperty(name,value);
      }
      root.setAttribute('data-good-theme',definition.id);
      root.setAttribute('data-good-contrast',definition.contrast ?? 'standard');
    });
    this.destroy.onDestroy(()=>{
      for(const [name,value] of previous)value?root.style.setProperty(name,value):root.style.removeProperty(name);
      oldId===null?root.removeAttribute('data-good-theme'):root.setAttribute('data-good-theme',oldId);
      oldContrast===null?root.removeAttribute('data-good-contrast'):root.setAttribute('data-good-contrast',oldContrast);
    });
  }
}
