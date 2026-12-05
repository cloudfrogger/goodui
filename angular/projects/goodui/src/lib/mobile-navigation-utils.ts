export function goodMobileRouteMatches(url:string,path:string,exact=false):boolean{
 const clean=(value:string)=>value.split(/[?#]/)[0].replace(/\/+$/,'')||'/';const current=clean(url),target=clean(path);
 return current===target||(!exact&&target!=='/'&&current.startsWith(target+'/'));
}
export function goodMobileNavBadge(value:string|number|null|undefined,locale:string):string{
 return value===null||value===undefined?'':typeof value==='number'?new Intl.NumberFormat(locale).format(value):value;
}
