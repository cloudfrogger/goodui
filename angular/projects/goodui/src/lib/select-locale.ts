import { ChangeDetectionStrategy, Component, DestroyRef, computed, forwardRef, inject, input, model, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { GoodSelectComponent, GoodSelectOption, GoodSelectValue } from './select';
import { GoodButtonSize } from './models';
import { GoodLocaleService } from './locale';
import { GOOD_LANGUAGES, GOOD_LOCALES, GoodLanguageChoice, GoodLocaleChoice } from './locale-definition';
import { goodCountryFlagUrl, loadGoodCountryFlags } from './country-data';

/** Language names use their endonyms; locale flags identify the region, never the language. */
@Component({selector:'good-select-locale',standalone:true,imports:[GoodSelectComponent],changeDetection:ChangeDetectionStrategy.OnPush,
 providers:[{provide:NG_VALUE_ACCESSOR,useExisting:forwardRef(()=>GoodSelectLocaleComponent),multi:true}],
 host:{class:'good-select-locale','[attr.data-mode]':'mode()'},
 template:`<good-select [label]="effectiveLabel()" [showLabel]="showLabel()" [size]="size()" [options]="options()"
  [value]="selectedValue()" (valueChange)="select($event)" [disabled]="disabled() || formDisabled()" [searchable]="true"
  [searchPlaceholder]="locale.t('Sprache suchen')" [emptyMessage]="locale.t('Keine passende Sprache gefunden.')" [error]="error()" />`})
export class GoodSelectLocaleComponent implements ControlValueAccessor {
 readonly locale=inject(GoodLocaleService);private readonly destroy=inject(DestroyRef);private readonly flags=signal<Record<string,string>>({});
 readonly mode=input<'locale'|'language'>('locale');readonly value=model<string|null>(null);
 readonly languages=input<readonly GoodLanguageChoice[]>(GOOD_LANGUAGES);readonly locales=input<readonly GoodLocaleChoice[]>(GOOD_LOCALES);
 readonly label=input('');readonly showLabel=input(true);readonly size=input<GoodButtonSize>('default');readonly disabled=input(false);readonly error=input(false);readonly formDisabled=signal(false);
 readonly effectiveLabel=computed(()=>this.label()||this.locale.t(this.mode()==='language'?'Sprache':'Sprache & Region'));
 readonly selectedValue=computed(()=>this.value() ?? (this.mode()==='language'?this.locale.languageSelection():this.locale.locale()));
 readonly options=computed<readonly GoodSelectOption[]>(()=>this.mode()==='language'
  ?this.languages().map(l=>({value:l.value,label:`${l.nativeName} (${l.englishName})`}))
  :this.locales().map(l=>{const label=this.locale.t(l.languageName),region=new Intl.DisplayNames([this.locale.locale()],{type:'region'}).of(l.region)||l.region;return {value:l.value,label,description:`${region} · ${l.value}`,ariaLabel:`${label} (${region}, ${l.value})`,iconSrc:goodCountryFlagUrl(this.flags()[l.region])};}));
 private onChange:(value:string)=>void=()=>{};private onTouched:()=>void=()=>{};
 constructor(){void loadGoodCountryFlags().then(flags=>{if(!this.destroy.destroyed)this.flags.set(flags);});}
 select(value:GoodSelectValue){if(typeof value!=='string'||!this.options().some(o=>o.value===value))return;this.value.set(value);this.onChange(value);this.onTouched();}
 writeValue(value:string|null){this.value.set(value);}registerOnChange(fn:(value:string)=>void){this.onChange=fn;}registerOnTouched(fn:()=>void){this.onTouched=fn;}setDisabledState(disabled:boolean){this.formDisabled.set(disabled);}
}
