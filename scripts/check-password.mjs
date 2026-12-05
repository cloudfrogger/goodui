import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';import {join} from 'node:path';import {pathToFileURL} from 'node:url';import ts from 'typescript';
const temporary=mkdtempSync(join(tmpdir(),'goodui-password-'));
try{
 const source=readFileSync('angular/projects/goodui/src/lib/password-strength.ts','utf8');
 writeFileSync(join(temporary,'password.mjs'),ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText);
 const {evaluateGoodPassword:check,estimateGoodPasswordEntropy:estimate}=await import(pathToFileURL(join(temporary,'password.mjs')));
 assert.equal(check('').valid,true);assert.equal(check('',{minLength:1}).valid,false);
 assert.equal(check('A😀é ١',{minLength:5,minDigits:1,minSpecial:1,minUppercase:1,minLowercase:1}).valid,true,'Unicode code points and classes must be recognized.');
 assert.equal(check('A😀é ١',{minLength:6}).valid,false,'Emoji must count as one code point.');
 assert.equal(check('abc   ',{minSpecial:1}).valid,false,'Whitespace is allowed but is not a special character.');
 assert.equal(check('Example42!',{minLength:10,minDigits:2,minSpecial:1,minUppercase:1,minLowercase:1,requiredCharacters:['!']}).valid,true);
 assert.equal(check('Example42?',{requiredCharacters:['!']}).valid,false);
 assert.equal(check('Example42!',{requiredCharacters:['!','@']}).valid,false,'Every required literal must occur.');
 assert.equal(check('a',{minLength:1,minDigits:1}).valid,false,'Configured rules combine with AND.');
 assert.equal(check('x',{minEntropy:60},()=>59.9).valid,false);assert.equal(check('x',{minEntropy:60},()=>60).valid,true);
 for(const rules of [{minLength:NaN},{minEntropy:Infinity},{minDigits:-1},{minLength:1.2},{requiredCharacters:['']}])assert.equal(check('anything',rules).valid,false,'Invalid policy must fail closed.');
 assert.equal(check('x',{minEntropy:1},()=>NaN).valid,false);assert.equal(check('x',{},()=>{throw Error('Unavailable');}).valid,false);
 for(const weak of ['aaaaaaaaaaaaaaaaaaaaaaaa','Password1!','P@ssw0rd1!','qwerty','1234567890','0987654321','abcdabcdabcdabcd'])assert(estimate(weak)<40,`Predictable pattern was rated too highly: ${weak}`);
 assert(estimate('tQ8!vR2@pZ5#nL7%')>80);assert.equal(estimate(''),0);
 const assessment=check('Never-Emit-This!42',{minLength:30});assert(!JSON.stringify(assessment).includes('Never-Emit-This'),'Assessments must not expose passwords.');
 assert(Number.isFinite(estimate('x'.repeat(100000))));assert(check('x'.repeat(1000),{minLength:1000}).valid,'Length validation must not truncate at the estimator sample limit.');
 console.log('Verified password policies, Unicode, whitespace, literal requirements, combined validation, entropy boundaries, predictable patterns, custom estimators, fail-closed configuration and assessment privacy.');
}finally{rmSync(temporary,{recursive:true,force:true});}
