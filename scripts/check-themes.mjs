import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

// Exercise the actual exported data contracts, without a DOM or Angular test adapter.
const temporary=mkdtempSync(join(tmpdir(),'goodui-themes-'));
try {
  for(const name of ['theme-definition','theme-presets']) {
    const source=readFileSync(`angular/projects/goodui/src/lib/${name}.ts`,'utf8');
    const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
    writeFileSync(join(temporary,`${name}.mjs`),js.replaceAll("'./theme-definition'","'./theme-definition.mjs'"));
  }
  const {mergeGoodThemes,resolveGoodTheme,goodThemeVariables}=await import(pathToFileURL(join(temporary,'theme-definition.mjs')));
  const {GOOD_THEME_PRESETS}=await import(pathToFileURL(join(temporary,'theme-presets.mjs')));
  const presets=mergeGoodThemes([],GOOD_THEME_PRESETS);
  const custom={...presets[0],id:'my-brand',name:'My brand',dark:{...presets[0].dark,primary:{...presets[0].dark.primary,color:'#91baff'}}};
  const extended=mergeGoodThemes(presets,[custom]);
  assert.equal(extended.length,presets.length+1);
  assert.equal(resolveGoodTheme(extended,'my-brand'),custom);
  assert.equal(resolveGoodTheme(extended,'removed-theme').id,'carbon');
  assert.equal(resolveGoodTheme(presets,'shadcn').id,'ink');
  assert.equal(presets.find(t=>t.id==='ink').name,'Ink');
  assert.equal(resolveGoodTheme(presets,'evergreen').id,'fruit-pop');
  assert.equal(resolveGoodTheme(presets,'aubergine').id,'high-contrast');
  assert.throws(()=>mergeGoodThemes(presets,[{...custom,contrast:'unknown'}]),/Invalid GoodUI contrast/);
  assert.throws(()=>mergeGoodThemes(presets,[presets[0]]),/already registered/);
  assert.throws(()=>mergeGoodThemes(presets,[{...custom,id:'bad id'}]),/requires an id/);
  assert.throws(()=>mergeGoodThemes(presets,[{...custom,dark:{...custom.dark,canvas:'red'}}]),/Invalid canvas/);
  const mapped=goodThemeVariables(custom.dark);
  assert.equal(mapped['--studio-accent'],'#91baff');
  assert.equal(mapped['--good-color-brand'],'#91baff');
  assert.equal(mapped['--good-color-marker-violet'],'#91baff');
  assert.equal(mapped['--good-badge-warning-light-foreground'],custom.dark.tertiary.ink);
  const luminance=hex=>hex.slice(1).match(/../g).map(s=>parseInt(s,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
  let pairs=0;
  for(const theme of presets) for(const mode of ['light','dark']) {
    const p=theme[mode];
    const checks=[[p.text,p.canvas],[p.text,p.surface],[p.muted,p.surface],...[p.primary,p.secondary,p.tertiary].flatMap(a=>[[a.ink,a.soft],[a.onColor,a.color]])];
    for(const [fg,bg] of checks) {
      const values=[luminance(fg),luminance(bg)].sort((a,b)=>a-b);
      const ratio=(values[1]+.05)/(values[0]+.05);
      assert(ratio>=4.5,`${theme.id}/${mode}: ${fg} on ${bg}: ${ratio.toFixed(2)} contrast`);
      pairs++;
    }
  }
  // The form sheet adds a filled control surface; its actual text roles must remain readable.
  const mix=(a,b,weight)=>'#'+a.slice(1).match(/../g).map((part,i)=>Math.round(parseInt(part,16)*weight+parseInt(b.slice(1).match(/../g)[i],16)*(1-weight)).toString(16).padStart(2,'0')).join('');
  let sheetPairs=0;
  for(const theme of presets)for(const mode of ['light','dark']){
    const p=theme[mode],background=theme.contrast==='high'?p.surface:mix(p.text,p.surface,.05);
    const placeholder=theme.contrast==='high'?p.muted:mix(p.text,p.muted,.18);
    for(const ink of [p.text,placeholder]){
      const values=[luminance(ink),luminance(background)].sort((a,b)=>a-b),ratio=(values[1]+.05)/(values[0]+.05);
      assert(ratio>=4.5,`Form sheet/${theme.id}/${mode}: ${ink} on ${background}: ${ratio.toFixed(2)} contrast`);
      sheetPairs++;
    }
  }
  console.log(`Form sheet: ${sheetPairs} text/placeholder contrast pairs >= 4.5:1.`);
  const hc=presets.find(theme=>theme.id==='high-contrast');
  const audit=[];
  const inspect=(mode,kind,foreground,background,threshold)=>{
    const values=[luminance(foreground),luminance(background)].sort((a,b)=>a-b);
    const ratio=(values[1]+.05)/(values[0]+.05);
    assert(ratio>=threshold,`High Contrast/${mode}/${kind}: ${foreground} on ${background}: ${ratio.toFixed(3)} < ${threshold}`);
    audit.push({mode,kind,foreground,background,ratio:Number(ratio.toFixed(3)),threshold});
  };
  for(const mode of ['light','dark']){
    const p=hc[mode],base=[p.canvas,p.surface,p.subtle],accents=[p.primary,p.secondary,p.tertiary];
    const surfaces=[...base,...accents.map(a=>a.soft)];
    for(const ink of [p.text,p.muted])for(const bg of surfaces)inspect(mode,'text',ink,bg,7);
    for(const accent of accents){
      for(const bg of [...base,accent.soft])inspect(mode,'text',accent.ink,bg,7);
      inspect(mode,'text',accent.onColor,accent.color,7);
      if(accent.hover)inspect(mode,'text',accent.onColor,accent.hover,7);
      for(const bg of base)inspect(mode,'non-text',accent.color,bg,3);
    }
    for(const bg of base)inspect(mode,'boundary',p.border,bg,3);
    for(const bg of surfaces)inspect(mode,'focus',p.primary.color,bg,3);
  }
  const textPairs=audit.filter(p=>p.kind==='text'),uiPairs=audit.filter(p=>p.kind!=='text');
  const report={theme:hc.id,standard:'WCAG 2.2',scope:'Declared palette pairs only; not a whole-application conformance assessment.',
    textPairs:textPairs.length,textMinimum:Math.min(...textPairs.map(p=>p.ratio)),
    uiPairs:uiPairs.length,uiMinimum:Math.min(...uiPairs.map(p=>p.ratio)),pairs:audit};
  writeFileSync('homepage/public/high-contrast-report.json',JSON.stringify(report,null,2)+'\n');
  console.log(`High Contrast: ${report.textPairs} text pairs >= 7:1 (minimum ${report.textMinimum}); ${report.uiPairs} boundary/graphic/focus pairs >= 3:1 (minimum ${report.uiMinimum}).`);
  console.log(`Verified ${presets.length} extensible themes, custom registration, fallback, validation, token aliases and ${pairs} contrast pairs.`);
} finally {rmSync(temporary,{recursive:true,force:true});}
