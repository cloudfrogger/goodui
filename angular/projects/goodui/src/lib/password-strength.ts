/** Lightweight, local policy evaluation. Bits are a heuristic, not measured entropy. */
export interface GoodPasswordRules {
 minLength?:number; minEntropy?:number; minDigits?:number; minSpecial?:number;
 minUppercase?:number; minLowercase?:number;
 /** Every listed literal must occur; e.g. ['!'] requires an exclamation mark. */
 requiredCharacters?:readonly string[];
}
export type GoodPasswordRuleId='minLength'|'minEntropy'|'minDigits'|'minSpecial'|'minUppercase'|'minLowercase'|'requiredCharacters'|'configuration';
export interface GoodPasswordRequirement {id:GoodPasswordRuleId;minimum:number;actual:number;met:boolean;characters?:readonly string[];}
export interface GoodPasswordAssessment {entropyBits:number;score:0|1|2|3|4;valid:boolean;length:number;requirements:readonly GoodPasswordRequirement[];}
/** Custom synchronous estimators return estimated bits. No passwords are included in assessment events. */
export type GoodPasswordEstimator=(password:string)=>number;
const COMMON=['password','passwort','qwerty','qwertz','azerty','letmein','welcome','willkommen','admin','administrator','iloveyou','changeme','secret','geheim','sunshine','monkey','dragon','football','login'];
const normalize=(value:string)=>value.toLowerCase().replace(/[@430157$!]/g,c=>({'@':'a','4':'a','3':'e','0':'o','1':'i','5':'s','7':'t','$':'s','!':'i'}[c]!));
const ROWS=['0123456789','abcdefghijklmnopqrstuvwxyz','qwertyuiop','asdfghjkl','zxcvbnm','qwertzuiop','asdfghjklö','yxcvbnm'];
/** Bounded to 512 code points; no dictionary downloads, network calls or persistent state. */
export function estimateGoodPasswordEntropy(password:string):number {
 const chars:string[]=[];for(const char of password){chars.push(char);if(chars.length===512)break;}if(!chars.length)return 0;
 const sample=chars.join('');let pool=0;
 if(/\p{Ll}/u.test(sample))pool+=26;if(/\p{Lu}/u.test(sample))pool+=26;if(/\p{Nd}/u.test(sample))pool+=10;
 if(/[^\p{L}\p{N}\s]/u.test(sample))pool+=33;if(/\s/u.test(sample))pool+=1;
 if(/\p{L}/u.test(sample)&&!/[a-zA-Z]/.test(sample))pool=Math.max(pool,64);
 const perCharacter=Math.log2(Math.max(pool,2));let bits=chars.length*perCharacter;
 // Discount repeated complete patterns using a linear prefix table.
 const prefix=new Uint16Array(chars.length);
 for(let i=1,j=0;i<chars.length;i++){while(j&&chars[i]!==chars[j])j=prefix[j-1];if(chars[i]===chars[j])j++;prefix[i]=j;}
 const period=chars.length-prefix[chars.length-1];
 if(period<chars.length&&chars.length%period===0)bits=Math.min(bits,period*perCharacter+Math.log2(chars.length/period));
 // A long run of one character contributes little beyond choosing the character and run length.
 bits-=Math.max(0,chars.length-new Set(chars).size*3)*perCharacter*.75;
 const normalized=normalize(sample);
 let remaining=normalized;
 for(const word of COMMON){if(remaining.includes(word)){remaining=remaining.split(word).join('~');bits-=Math.max(0,word.length*perCharacter-8);}}
 // Discount ascending, descending and keyboard sequences, without expensive regular expressions.
 for(const row of ROWS){for(const sequence of [normalize(row),normalize(Array.from(row).reverse().join(''))]){
  for(let size=sequence.length;size>=4;size--)for(let start=0;start+size<=sequence.length;start++){
   const run=sequence.slice(start,start+size);if(remaining.includes(run)){remaining=remaining.split(run).join('~');bits-=Math.max(0,size*perCharacter-8);}
  }
 }}
 return Math.round(Math.max(0,Math.min(256,bits))*10)/10;
}
export function evaluateGoodPassword(password:string,rules:GoodPasswordRules={},estimator:GoodPasswordEstimator=estimateGoodPasswordEntropy):GoodPasswordAssessment {
 const chars=Array.from(password),requirements:GoodPasswordRequirement[]=[];
 let estimated:number;try{estimated=estimator(password);}catch{estimated=NaN;}
 const entropyBits=Number.isFinite(estimated)?Math.max(0,estimated):0;
 const counts={minLength:chars.length,minEntropy:entropyBits,minDigits:chars.filter(c=>/\p{Nd}/u.test(c)).length,minSpecial:chars.filter(c=>/[^\p{L}\p{N}\s]/u.test(c)).length,minUppercase:chars.filter(c=>/\p{Lu}/u.test(c)).length,minLowercase:chars.filter(c=>/\p{Ll}/u.test(c)).length};
 let configurationError=!Number.isFinite(estimated);
 for(const id of Object.keys(counts) as (keyof typeof counts)[]){const minimum=rules[id];if(minimum===undefined)continue;
  if(!Number.isFinite(minimum)||minimum<0||(id!=='minEntropy'&&!Number.isInteger(minimum))){configurationError=true;continue;}
  if(minimum>0)requirements.push({id,minimum,actual:counts[id],met:counts[id]>=minimum});
 }
 if(rules.requiredCharacters?.length){const valid=rules.requiredCharacters.every(c=>typeof c==='string'&&c.length>0);configurationError ||= !valid;
  if(valid)requirements.push({id:'requiredCharacters',minimum:rules.requiredCharacters.length,actual:rules.requiredCharacters.filter(c=>password.includes(c)).length,met:rules.requiredCharacters.every(c=>password.includes(c)),characters:rules.requiredCharacters});
 }
 if(configurationError)requirements.push({id:'configuration',minimum:1,actual:0,met:false});
 const score:0|1|2|3|4=!password||entropyBits<25?0:entropyBits<40?1:entropyBits<60?2:entropyBits<80?3:4;
 return {entropyBits,score,length:chars.length,valid:requirements.every(r=>r.met),requirements};
}
