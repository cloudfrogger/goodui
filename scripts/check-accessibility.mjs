import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';import{join}from'node:path';import{pathToFileURL}from'node:url';import ts from'typescript';
const temporary=mkdtempSync(join(tmpdir(),'goodui-a11y-'));
try{
 for(const name of ['accessibility-utils','resizable-utils'])writeFileSync(join(temporary,name+'.mjs'),ts.transpileModule(readFileSync('angular/projects/goodui/src/lib/'+name+'.ts','utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText);
 const{goodControlTabIndex,goodDescriptionIds,goodShortcutMatches}=await import(pathToFileURL(join(temporary,'accessibility-utils.mjs')));
 const{goodClampSplit,goodResizableKey}=await import(pathToFileURL(join(temporary,'resizable-utils.mjs')));
 assert.equal(goodDescriptionIds('external hint','hint error',false,null),'external hint error');assert.equal(goodDescriptionIds('  '),null);
 for(const input of [1,99,Infinity,NaN,'4',undefined,null])assert.equal(goodControlTabIndex(input),0);assert.equal(goodControlTabIndex(-1),-1);assert.equal(goodControlTabIndex('-1'),-1);
 const base={key:'e',ctrlKey:false,altKey:true,shiftKey:true,metaKey:false};
 assert(goodShortcutMatches(base,'Alt+Shift+E'));assert(!goodShortcutMatches({...base,repeat:true},'Alt+Shift+E'));assert(!goodShortcutMatches({...base,isComposing:true},'Alt+Shift+E'));assert(!goodShortcutMatches({...base,getModifierState:key=>key==='AltGraph'},'Alt+Shift+E'));
 assert(!goodShortcutMatches({...base,altKey:false,shiftKey:false},'E'));assert(!goodShortcutMatches({...base,altKey:false},'Shift+E'));assert(!goodShortcutMatches(base,'Alt+Unknown+E'));
 assert(!goodShortcutMatches({...base,ctrlKey:true},'Alt+Shift+E'));assert(goodShortcutMatches({key:'F6',ctrlKey:false,altKey:false,shiftKey:false,metaKey:false},'F6'));
 assert.equal(goodClampSplit(150,0,90),90);assert.equal(goodClampSplit(-50,0,90),0);assert.equal(goodClampSplit(NaN,0,90),50);
 assert.equal(goodResizableKey('ArrowDown',35,'vertical',0,90),37);assert.equal(goodResizableKey('ArrowDown',35,'vertical',0,90,true),45);
 assert.equal(goodResizableKey('ArrowRight',38,'horizontal',0,90,false,false),40);assert.equal(goodResizableKey('ArrowRight',38,'horizontal',0,90,false,true),36);
 assert.equal(goodResizableKey('ArrowLeft',38,'horizontal',0,90,false,true),40);assert.equal(goodResizableKey('ArrowRight',38,'vertical',0,90),null);
 assert.equal(goodResizableKey('Home',38,'horizontal',0,90),0);assert.equal(goodResizableKey('End',38,'vertical',0,90),90);assert.equal(goodResizableKey('ArrowUp',0,'vertical',0,90),0);assert.equal(goodResizableKey('Tab',38,'horizontal',0,90),null);
 console.log('Verified shortcut modifiers, AltGr/composition/repeat protection, native tab order, description ID merging, split bounds, arrow keys, Home/End, acceleration and RTL directions.');
}finally{rmSync(temporary,{recursive:true,force:true});}
