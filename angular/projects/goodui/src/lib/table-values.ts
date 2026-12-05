export function goodTableValueEmpty(value:unknown):boolean{return value===null||value===undefined||value==='';}
export type GoodTableValueFormat='text'|'number'|'currency'|'date'|'datetime'|'time';
export interface GoodTableValueOptions {format?:GoodTableValueFormat;currency?:string;minimumFractionDigits?:number;maximumFractionDigits?:number;}
/** Shared by Basic and Advanced; sorting and filtering continue to use original values. */
export function formatGoodTableValue(value:unknown,locale:string,options:GoodTableValueOptions={}):string {
 if(value===null||value===undefined||value==='')return '—';
 const format=options.format??'text';if(format==='text')return String(value);
 if(format==='number'||format==='currency'){
  if(typeof value!=='number'||!Number.isFinite(value))return '—';
  return new Intl.NumberFormat(locale,{...(format==='currency'?{style:'currency',currency:options.currency??'EUR'}:{}),minimumFractionDigits:options.minimumFractionDigits,maximumFractionDigits:options.maximumFractionDigits}).format(value);
 }
 const date=value instanceof Date?value:new Date(typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)?value+'T12:00:00':value as string|number);
 if(!Number.isFinite(+date))return '—';
 return new Intl.DateTimeFormat(locale,format==='time'?{timeStyle:'short'}:format==='date'?{dateStyle:'medium'}:{dateStyle:'medium',timeStyle:'short'}).format(date);
}
export function goodTableColumnBounds(meta:{minWidth?:number;maxWidth?:number}):{min:number;max:number}{
 const min=Number.isFinite(meta.minWidth)?Math.max(56,Math.min(1600,meta.minWidth!)):80;
 const max=Number.isFinite(meta.maxWidth)?Math.max(min,Math.min(2400,meta.maxWidth!)):Math.max(min,1000);
 return {min,max};
}
export function goodTableColumnKey(key:string,current:number,min:number,max:number,shift=false,rtl=false):number|null {
 const step=shift?40:10;const next=key==='Home'?min:key==='End'?max:key==='ArrowLeft'?current+(rtl?step:-step):key==='ArrowRight'?current+(rtl?-step:step):null;
 return next===null?null:Math.max(min,Math.min(max,next));
}
