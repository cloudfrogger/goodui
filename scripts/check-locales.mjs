import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdtempSync,rmSync,readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import ts from 'typescript';
const temporary=mkdtempSync(join(tmpdir(),'goodui-locales-'));
try{
 const compile=(path,name)=>{const source=readFileSync(path,'utf8');writeFileSync(join(temporary,name+'.mjs'),ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText.replaceAll("'@cloudfrogger/goodui'","'./definition.mjs'"));};
 compile('angular/projects/goodui/src/lib/locale-definition.ts','definition');
 compile('angular/projects/goodui/src/lib/locale-messages.ts','controls');
 compile('homepage/src/app/i18n/messages.ts','studio');
 const {GOOD_LANGUAGES,GOOD_LOCALES,canonicalGoodLocale,goodLocaleForLanguage,goodTranslations}=await import(pathToFileURL(join(temporary,'definition.mjs')));
 const {GOOD_LOCALE_MESSAGES}=await import(pathToFileURL(join(temporary,'controls.mjs')));
 const {STUDIO_TRANSLATIONS}=await import(pathToFileURL(join(temporary,'studio.mjs')));
 const coverage=JSON.parse(readFileSync('homepage/src/app/i18n/coverage.json','utf8'));
 assert.equal(canonicalGoodLocale('DE-at'),'de-AT');assert.throws(()=>canonicalGoodLocale('invalid_locale'));
 assert.equal(goodLocaleForLanguage('en','en-GB'),'en-GB');assert.equal(goodLocaleForLanguage('de-CH','de-DE'),'de-CH');assert.equal(goodLocaleForLanguage('hu','de-DE'),'hu-HU');assert.equal(goodLocaleForLanguage('ar','en-US'),'ar-GB');
 assert.equal(GOOD_LOCALES.find(l=>l.value==='ar-GB').region,'GB');
 assert.deepEqual(GOOD_LOCALES.filter(l=>l.region==='CH').map(l=>l.value),['de-CH','fr-CH']);
 for(const c of GOOD_LOCALES){assert.equal(canonicalGoodLocale(c.value),c.value);assert.equal(new Intl.Locale(c.value).region,c.region);assert(c.languageName);}
 assert.equal(new Set(GOOD_LOCALES.map(l=>l.value)).size,GOOD_LOCALES.length);
 for(const l of GOOD_LANGUAGES){assert(l.nativeName&&l.englishName);assert(!('region' in l));assert(!('iconSrc' in l));}
 assert.equal(GOOD_LANGUAGES.find(l=>l.value==='hu').nativeName,'Magyar');
 const collisions=goodTranslations([['Original','Alias','H','F','A'],['Alias','Other','H2','F2','A2']]);assert.equal(collisions.en.Alias,'Other','Original keys must win over English aliases.');
 for(const language of coverage.languages){
  for(const key of coverage.appKeys){assert(STUDIO_TRANSLATIONS[language]?.[key],`Missing ${language}: ${key}`);const parameters=text=>[...text.matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort();assert.deepEqual(parameters(STUDIO_TRANSLATIONS[language][key]),parameters(key),`Parameter mismatch ${language}: ${key}`);}
  for(const key of coverage.controlKeys)assert(GOOD_LOCALE_MESSAGES[language]?.[key],`Missing control ${language}: ${key}`);
 }
 assert.equal(STUDIO_TRANSLATIONS.en['Patient anlegen'],'Create patient');assert.equal(STUDIO_TRANSLATIONS.hu['Patient anlegen'],'Páciens létrehozása');assert.equal(STUDIO_TRANSLATIONS.ar['Sprache'],'اللغة');
 for(const locale of GOOD_LOCALES.map(l=>l.value)){
  const d=new Intl.DateTimeFormat(locale,{dateStyle:'medium'}).format(new Date(2026,11,4));assert(d.length);
  assert(new Intl.NumberFormat(locale).format(1234.5).length);
 }
 const missing=new Set();
 function walk(dir){for(const entry of readdirSync(dir,{withFileTypes:true})){const path=join(dir,entry.name);if(entry.isDirectory()){if(entry.name!=='i18n')walk(path);}else if(/\.(ts|html)$/.test(path)&&!path.endsWith('.generated.ts')){const source=readFileSync(path,'utf8');for(const match of source.matchAll(/'([^'\n]+)'\s*\|\s*goodT/g)){const key=match[1].replaceAll('&amp;','&').replaceAll('&lt;','<').replaceAll('&gt;','>');if(!STUDIO_TRANSLATIONS.en[key]&&!GOOD_LOCALE_MESSAGES.en[key]&&!/^[↑↓↕·\s]+$/.test(key))missing.add(key);}}}}
 walk('homepage/src/app');assert.deepEqual([...missing],[],'Explicit app UI messages must be translated.');
 console.log(`Verified ${GOOD_LOCALES.length} locales, ${GOOD_LANGUAGES.length} language choices, ${coverage.appKeys.length} app messages and ${coverage.controlKeys.length} shared messages in ${coverage.languages.length} languages; locale IDs, regional preservation, catalog collision handling and explicit-template coverage.`);
}finally{rmSync(temporary,{recursive:true,force:true});}
