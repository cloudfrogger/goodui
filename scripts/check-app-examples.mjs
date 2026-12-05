import {readFileSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import ts from 'typescript';
import {inspectGoodUiTemplate} from './component-only-policy.mjs';
const catalog=JSON.parse(readFileSync('homepage/public/goodui-catalog.json','utf8'));
const selectors=new Set(catalog.families.flatMap(f=>f.selectors).filter(s=>/^good-[\w-]+$/.test(s)));
let count=0;
for(const file of [...readdirSync('homepage/src/app/examples').map(entry=>'homepage/src/app/examples/'+entry),...readdirSync('homepage/src/app').filter(entry=>entry.endsWith('-guide.ts')).map(entry=>'homepage/src/app/'+entry)]){
 const entry=file;if(entry.endsWith('.html')){const errors=inspectGoodUiTemplate(readFileSync(file,'utf8'),file,selectors);assert.deepEqual(errors,[]);count++;}
 if(entry.endsWith('.ts')&&!entry.endsWith('.generated.ts')){
  const source=readFileSync(file,'utf8'),ast=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true);
  function walk(node){if(ts.isPropertyAssignment(node)&&node.name.getText(ast)==='template'&&ts.isStringLiteralLike(node.initializer)){assert.deepEqual(inspectGoodUiTemplate(node.initializer.text,file,selectors),[]);count++;}if(ts.isPropertyAssignment(node)&&['styles','styleUrl','styleUrls'].includes(node.name.getText(ast)))assert.fail(file+' definiert eigenes CSS.');ts.forEachChild(node,walk);}walk(ast);
 }
}
for(const name of readdirSync('homepage/src/app/examples').filter(entry=>entry.endsWith('.html')).map(entry=>entry.slice(0,-5))){
 const file=`homepage/src/app/examples/${name}.html`,template=readFileSync(file,'utf8'),logic=readFileSync(`homepage/src/app/examples/${name}.ts`,'utf8');
 assert(template.includes('<good-workspace '),`${name}: bounded GoodUI workspace fehlt.`);
 assert(logic.includes('GoodFillHostDirective'),`${name}: routed host height chain fehlt.`);
 assert(!/var\(--|\.querySelector(?:All)?\b|\.classList\b|document\.createElement|\.innerHTML\s*=/.test(logic),`${name}: DOM-/CSS-Arbeit gehört in GoodUI.`);
 assert(!/\bheight\s*=|\bminHeight\s*=\s*["'].*(?:vh|px)/.test(template),`${name}: eigene Viewport-Berechnung.`);
}
// Exercise the guard itself, including violations hidden in structural blocks.
for(const bad of ['<span class="x">39 min</span>','@if (open) {<div goodDetailRow><dt>X</dt><dd>Y</dd></div>}','<good-button [class.active]="x" />','<good-stack [style.gap.px]="8" />','<good-fake />','<form goodForm></form>','<good-stack [attr.class]="x" />'])assert(inspectGoodUiTemplate(bad,'fixture',selectors).length,`Guard ließ ${bad} durch.`);
assert.deepEqual(inspectGoodUiTemplate('@if (visible) {<good-stack>@for (item of items; track item.id) {<good-metric [value]="item.value" unit="km" />}</good-stack>}','valid fixture',selectors),[]);
console.log(`Verified ${count} actual Angular templates: registered GoodUI elements only, no native presentation markup, CSS bindings, local styles, or consumer DOM rendering in all applications. Policy rejection fixtures passed.`);
