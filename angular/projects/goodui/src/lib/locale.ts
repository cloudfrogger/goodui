import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { EnvironmentProviders, Injectable, InjectionToken, Pipe, PipeTransform, PLATFORM_ID, computed, effect, inject, makeEnvironmentProviders, signal } from '@angular/core';
import { GOOD_LOCALE_MESSAGES } from './locale-messages';

import {canonicalGoodLocale,goodLocaleForLanguage,GoodTranslations} from './locale-definition';
export {canonicalGoodLocale,goodTranslations,goodLocaleForLanguage} from './locale-definition';
export type {GoodTranslationRow,GoodTranslations} from './locale-definition';
export interface GoodLocaleOptions { initialLocale?: string; storageKey?: string; }
const GOOD_LOCALE_OPTIONS = new InjectionToken<GoodLocaleOptions>('GoodLocaleOptions');
const GOOD_TRANSLATIONS = new InjectionToken<readonly GoodTranslations[]>('GoodTranslations');
export function provideGoodLocale(options:GoodLocaleOptions={}):EnvironmentProviders {return makeEnvironmentProviders([{provide:GOOD_LOCALE_OPTIONS,useValue:options}]);}
export function provideGoodTranslations(messages:GoodTranslations):EnvironmentProviders {return makeEnvironmentProviders([{provide:GOOD_TRANSLATIONS,multi:true,useValue:messages}]);}

@Injectable({providedIn:'root'})
export class GoodLocaleService {
  private readonly document=inject(DOCUMENT);
  private readonly browser=isPlatformBrowser(inject(PLATFORM_ID));
  private readonly options=inject(GOOD_LOCALE_OPTIONS,{optional:true}) ?? {};
  private readonly registered=inject(GOOD_TRANSLATIONS,{optional:true}) ?? [];
  readonly locale=signal(this.initial());
  readonly language=computed(()=>new Intl.Locale(this.locale()).language);
  readonly direction=computed<'ltr'|'rtl'>(()=>['ar','fa','he','ur'].includes(this.language())?'rtl':'ltr');
  readonly languageSelection=computed(()=>['de-AT','de-CH'].includes(this.locale())?this.locale():this.language());
  private readonly messages:GoodTranslations=Object.fromEntries([...new Set(['de','en','hu','fr','ar',...this.registered.flatMap(m=>Object.keys(m))])].map(language=>[language,Object.assign({},GOOD_LOCALE_MESSAGES[language] ?? {},...this.registered.map(m=>m[language] ?? {}))]));
  constructor(){effect(()=>{const locale=this.locale();this.document.documentElement.lang=locale;this.document.documentElement.dir=this.direction();if(this.browser&&this.options.storageKey)try{localStorage.setItem(this.options.storageKey,locale);}catch{}});}
  private initial():string {let value=this.options.initialLocale || 'en-US';if(this.browser&&this.options.storageKey)try{value=localStorage.getItem(this.options.storageKey)||value;}catch{}try{return canonicalGoodLocale(value);}catch{return this.options.initialLocale || 'en-US';}}
  setLocale(locale:string):void {this.locale.set(canonicalGoodLocale(locale));}
  setLanguage(language:string):void {this.setLocale(goodLocaleForLanguage(language,this.locale()));}
  t(source:unknown,parameters?:Readonly<Record<string,string|number>>):string {
    if(source===null||source===undefined)return '';
    const text=String(source),language=this.language(),catalog=this.messages[language] ?? this.messages['en'];
    const leading=text.match(/^\s*/)?.[0] ?? '',trailing=text.match(/\s*$/)?.[0] ?? '',key=text.trim();
    let translated=catalog?.[key] ?? this.messages['en']?.[key] ?? key;
    if(parameters)translated=translated.replace(/\{(\w+)\}/g,(match,name)=>String(parameters[name] ?? match));
    return leading+translated+trailing;
  }
  number(value:number,options:Intl.NumberFormatOptions={}):string{return new Intl.NumberFormat(this.locale(),options).format(value);}
  date(value:Date|string|number,options:Intl.DateTimeFormatOptions={dateStyle:'medium'}):string {const date=value instanceof Date?value:new Date(typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)?value+'T12:00:00':value);return Number.isFinite(+date)?new Intl.DateTimeFormat(this.locale(),options).format(date):String(value);}
}
@Pipe({name:'goodT',standalone:true,pure:false})
export class GoodTranslatePipe implements PipeTransform {private readonly locale=inject(GoodLocaleService);transform(value:unknown,parameters?:Readonly<Record<string,string|number>>):string{return this.locale.t(value,parameters);}}
@Pipe({name:'goodDate',standalone:true,pure:false})
export class GoodDatePipe implements PipeTransform {private readonly locale=inject(GoodLocaleService);transform(value:Date|string|number,options?:Intl.DateTimeFormatOptions):string{return this.locale.date(value,options);}}
