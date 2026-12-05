import assert from'node:assert/strict';import{mkdtempSync,readFileSync,writeFileSync,rmSync}from'node:fs';import{tmpdir}from'node:os';import{join}from'node:path';import{pathToFileURL}from'node:url';import ts from'typescript';
const temporary=mkdtempSync(join(tmpdir(),'goodui-record-'));
try{
 for(const [name,path] of [['table','angular/projects/goodui/src/lib/table-values.ts'],['record','homepage/src/app/examples/patient-record-data.ts']])writeFileSync(join(temporary,name+'.mjs'),ts.transpileModule(readFileSync(path,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText);
 const {formatGoodTableValue:format,goodTableValueEmpty:empty,goodTableColumnKey:key,goodTableColumnBounds:bounds}=await import(pathToFileURL(join(temporary,'table.mjs')));
 const {PATIENT_RECORD_SEED:seed,filterPatientRecords:filter,recordBalance:balance,recordInvoiceBalances:invoices}=await import(pathToFileURL(join(temporary,'record.mjs')));
 for(const value of [0,false,'0'])assert.equal(empty(value),false);for(const value of [null,undefined,''])assert.equal(empty(value),true);
 assert.equal(format(1234.5,'de-DE',{format:'number'}),'1.234,5');assert.equal(format(1234.5,'en-US',{format:'number'}),'1,234.5');
 assert.equal(format(120,'de-DE',{format:'currency',currency:'EUR'}),new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR'}).format(120));
 assert.equal(format('2026-12-05','de-DE',{format:'date'}),'05.12.2026');assert.equal(format(null,'de-DE',{format:'currency'}),'—');assert.equal(format(NaN,'en-US',{format:'number'}),'—');assert.equal(format('bad-date','en-US',{format:'date'}),'—');assert.equal(format(0,'en-US',{format:'number'}),'0');
 assert.deepEqual(bounds({}),{min:80,max:1000});assert.deepEqual(bounds({minWidth:200,maxWidth:100}),{min:200,max:200});
 assert.equal(key('ArrowRight',160,80,400),170);assert.equal(key('ArrowLeft',160,80,400,true),120);assert.equal(key('ArrowRight',160,80,400,false,true),150);assert.equal(key('Home',160,80,400),80);assert.equal(key('End',160,80,400),400);assert.equal(key('ArrowLeft',80,80,400),80);assert.equal(key('Tab',160,80,400),null);
 const base={kind:'all',search:'',from:'',to:'',status:'all',order:'newest'};
 assert.equal(new Set(seed.map(e=>e.id)).size,seed.length);assert.equal(seed.length,18);assert.deepEqual(balance(seed),{billed:36500,paid:31500,open:5000});assert.equal(invoices(seed).get('RE-2026-104'),5000);
 const all=filter(seed,base);assert.equal(all.length,seed.length);assert(all.every((e,i)=>!i||all[i-1].at>=e.at));
 assert.equal(filter(seed,{...base,status:'open'}).length,1);assert.equal(filter(seed,{...base,status:'draft'}).length,1);
 assert(filter(seed,{...base,kind:'finance'}).every(e=>e.kind==='billing'||e.kind==='payment'));
 assert.equal(filter(seed,{...base,search:'RE-2026-104'}).length,2);assert.equal(filter(seed,{...base,kind:'conversation',search:'Unterlagen erläutert'}).length,1);
 assert(filter(seed,{...base,from:'2026-12-03',to:'2026-12-03'}).every(e=>e.at.startsWith('2026-12-03')));assert.equal(filter(seed,{...base,from:'2027-01-01'}).length,0);
 const paid=[...seed,{id:'TEST',at:'2026-12-05T12:00:00',kind:'payment',title:'Demo',text:'Demo',author:'Demo',status:'final',amountCents:5000,invoiceId:'RE-2026-104'}];assert.equal(balance(paid).open,0);assert.equal(filter(paid,{...base,status:'open'}).length,0);assert.equal(balance(seed).open,5000,'Derived ledger must not mutate source records.');
 for(const invoice of seed.filter(e=>e.kind==='billing'))assert.equal(Math.round(invoice.lines.reduce((sum,line)=>sum+line.total,0)*100),invoice.amountCents);
 console.log('Verified shared table formatting, width limits, keyboard/RTL resizing, 18 fictitious records, chronology, compound/date/type filters, integer-cent balances and invoice/payment allocation.');
}finally{rmSync(temporary,{recursive:true,force:true});}
