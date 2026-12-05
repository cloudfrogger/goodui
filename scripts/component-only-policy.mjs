import {parseTemplate} from '@angular/compiler';
/** Inspect the Angular AST, including @if/@for/@switch, templates and defer blocks. */
export function inspectGoodUiTemplate(source,file,selectors){
 const parsed=parseTemplate(source,file,{preserveWhitespaces:false}),errors=(parsed.errors??[]).map(e=>String(e));
 const visited=new WeakSet();
 function visit(value){if(!value||typeof value!=='object'||visited.has(value))return;visited.add(value);
  if(Array.isArray(value)){for(const item of value)visit(item);return;}
  if(Array.isArray(value.attributes)&&Array.isArray(value.inputs)){
   const tag=value.name??value.tagName;
   if(tag&&!['ng-container','ng-template'].includes(tag)&&!selectors.has(tag))errors.push(`${file}:${value.sourceSpan?.start?.line+1}: Element <${tag}> ist keine registrierte GoodUI-Komponente.`);
   for(const a of value.attributes)if(['class','style'].includes(a.name))errors.push(`${file}: Keine Darstellungsattribute: ${a.name}.`);
   for(const a of value.inputs){const binding=a.sourceSpan?.toString()??'';if(['class','style','ngClass','ngStyle','attr.class','attr.style','innerHTML'].includes(a.name)||/^\[(?:class(?:\.|\])|style(?:\.|\])|attr\.(?:class|style)(?:\.|\]))/.test(binding))errors.push(`${file}: Keine Darstellungsbindung: ${binding}.`);}
  }
  for(const key of ['children','branches','cases','nodes','placeholder','loading','error','empty'])visit(value[key]);
 }
 visit(parsed.nodes);return errors;
}
