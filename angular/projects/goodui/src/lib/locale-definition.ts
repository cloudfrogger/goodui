export interface GoodLanguageChoice {value:string;nativeName:string;englishName:string;}
export interface GoodLocaleChoice {value:string;region:string;languageName:string;}
export const GOOD_LANGUAGES:readonly GoodLanguageChoice[]=[
 {value:'de',nativeName:'Deutsch',englishName:'German'},
 {value:'en',nativeName:'English',englishName:'English'},
 {value:'hu',nativeName:'Magyar',englishName:'Hungarian'},
 {value:'de-AT',nativeName:'Österreichisches Deutsch',englishName:'Austrian German'},
 {value:'de-CH',nativeName:'Schweizer Hochdeutsch',englishName:'Swiss Standard German'},
 {value:'fr',nativeName:'Français',englishName:'French'},
 {value:'ar',nativeName:'العربية',englishName:'Arabic'},
];
export const GOOD_LOCALES:readonly GoodLocaleChoice[]=[
 {value:'en-US',region:'US',languageName:'Englisch'},
 {value:'en-GB',region:'GB',languageName:'Englisch'},
 {value:'ar-GB',region:'GB',languageName:'Arabisch'},
 {value:'de-DE',region:'DE',languageName:'Deutsch'},
 {value:'de-AT',region:'AT',languageName:'Österreichisch'},
 {value:'de-CH',region:'CH',languageName:'Deutsch'},
 {value:'fr-CH',region:'CH',languageName:'Französisch'},
 {value:'hu-HU',region:'HU',languageName:'Ungarisch'},
];

export type GoodTranslationRow = readonly [de: string, en: string, hu: string, fr: string, ar: string];
export type GoodTranslations = Readonly<Record<string, Readonly<Record<string, string>>>>;
export function goodTranslations(rows: readonly GoodTranslationRow[]): GoodTranslations {
  const result: Record<string, Record<string,string>> = {de:{},en:{},hu:{},fr:{},ar:{}};
  for(const row of rows)for(const [i,language] of ['de','en','hu','fr','ar'].entries())result[language][row[0]]=row[i];
  for(const row of rows)for(const [i,language] of ['de','en','hu','fr','ar'].entries())result[language][row[1]]??=row[i];
  return result;
}
export function canonicalGoodLocale(value:string):string {return Intl.getCanonicalLocales(value)[0] || 'en-US';}

export function goodLocaleForLanguage(language:string,currentLocale:string):string {
 if(['de-AT','de-CH'].includes(language))return language;
 if(new Intl.Locale(currentLocale).language===language)return canonicalGoodLocale(currentLocale);
 return canonicalGoodLocale(({de:'de-DE',en:'en-US',hu:'hu-HU',fr:'fr-CH',ar:'ar-GB'} as Record<string,string>)[language] || language);
}
