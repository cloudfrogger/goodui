import assert from'node:assert/strict';import{mkdtempSync,readFileSync,writeFileSync,rmSync}from'node:fs';import{tmpdir}from'node:os';import{join}from'node:path';import{pathToFileURL}from'node:url';import ts from'typescript';
const temporary=mkdtempSync(join(tmpdir(),'goodui-navigation-'));
try{
 for(const [name,path] of [['navigation','angular/projects/goodui/src/lib/mobile-navigation-utils.ts'],['records','homepage/src/app/examples/patient-record-data.ts'],['themes','angular/projects/goodui/src/lib/theme-presets.ts']])writeFileSync(join(temporary,name+'.mjs'),ts.transpileModule(readFileSync(path,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText);
 const {goodMobileRouteMatches:matches,goodMobileNavBadge:badge}=await import(pathToFileURL(join(temporary,'navigation.mjs')));
 assert(matches('/','/'));assert(!matches('/showcase','/'));assert(matches('/showcase/patient-record?x=1#item','/showcase'));assert(!matches('/showcase/patient-record','/showcase',true));assert(!matches('/showcased','/showcase'));assert(matches('/catalog/?x=1','/catalog',true));assert(matches('/components/mobile-navigation','/components'));
 assert.equal(badge(0,'de-DE'),'0');assert.equal(badge(1000,'de-DE'),'1.000');assert.equal(badge(undefined,'de-DE'),'');assert.equal(badge(null,'de-DE'),'');assert.equal(badge('Neu','de-DE'),'Neu');
 const {patientRecordMarkers:markers,PATIENT_RECORD_SEED:seed}=await import(pathToFileURL(join(temporary,'records.mjs')));
 assert.deepEqual(markers({kind:'treatment'}).map(m=>m.id),['clinical']);assert.deepEqual(markers({kind:'billing'}).map(m=>m.id),['billing']);assert.deepEqual(markers({kind:'payment'}).map(m=>m.id),['payment']);assert.deepEqual(markers({kind:'conversation'}),[]);assert.deepEqual(markers({kind:'treatment',markers:[]}),[]);
 assert.deepEqual(markers(seed.find(e=>e.id==='E-017')).map(m=>m.id),['communication','followup']);assert.deepEqual(markers(seed.find(e=>e.id==='E-014')),[]);
 const before=JSON.stringify(seed);seed.forEach(markers);assert.equal(JSON.stringify(seed),before);assert.equal(markers({kind:'treatment'})[0].color,'blue');
 const {GOOD_THEME_PRESETS:themes}=await import(pathToFileURL(join(temporary,'themes.mjs')));
 const css=readFileSync('angular/projects/goodui/src/styles.css','utf8');const luminance=hex=>{const values=hex.slice(1).match(/../g).map(c=>parseInt(c,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return values[0]*.2126+values[1]*.7152+values[2]*.0722;};
 let pairs=0;for(const theme of themes)for(const mode of ['light','dark'])for(const color of ['blue','teal','amber']){
  const rules=[...css.matchAll(new RegExp('([^{}]*\\.good-record-marker-block\\[data-color="'+color+'"\\][^{}]*)\\{([^}]*)\\}','g'))];const rule=rules.find(r=>mode==='dark'?r[1].includes('[data-theme="dark"]'):!r[1].includes('[data-theme="dark"]'));assert(rule?.[2].includes('--good-record-marker-'+color), 'Categorical markers must not inherit monochrome theme marker tokens');const hex=rule?.[2].match(/#[0-9a-f]{6}/i)?.[0];assert(hex);const l1=luminance(hex),l2=luminance(theme[mode].surface);assert((Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05)>=3,`${theme.id}/${mode}/${color} marker contrast`);pairs++;
 }
 assert(readFileSync('homepage/src/app/app.html','utf8').includes('<good-mobile-navigation'));
 console.log(`Verified route boundaries, nested/exact navigation, badge localization, immutable marker defaults/overrides and ${pairs} categorical marker contrast pairs across all themes.`);
}finally{rmSync(temporary,{recursive:true,force:true});}
