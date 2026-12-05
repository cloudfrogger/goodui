/** Keep already formatted strings intact for existing consumers; format numeric values centrally. */
export function formatGoodMetricValue(value:string|number,locale:string,precision?:number):string {
 if(typeof value==='string')return value;
 const digits=precision===undefined||!Number.isFinite(precision)?undefined:Math.max(0,Math.min(20,Math.trunc(precision)));
 return new Intl.NumberFormat(locale,digits===undefined?{}:{minimumFractionDigits:digits,maximumFractionDigits:digits}).format(value);
}
