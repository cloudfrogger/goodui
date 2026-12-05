/** Native sequential focus is kept at 0; -1 is for deliberate programmatic focus. */
export function goodControlTabIndex(value:unknown):0|-1{return Number(value)===-1?-1:0;}
export function goodDescriptionIds(...values:(string|null|undefined|false)[]):string|null{return [...new Set(values.filter(Boolean).flatMap(v=>String(v).trim().split(/\s+/)).filter(Boolean))].join(' ')||null;}
export interface GoodKeyEvent {key:string;ctrlKey:boolean;altKey:boolean;shiftKey:boolean;metaKey:boolean;repeat?:boolean;isComposing?:boolean;getModifierState?:(key:string)=>boolean;}
/** Global character shortcuts require a modifier; never capture AltGr, composition or repeats. */
export function goodShortcutMatches(event:GoodKeyEvent,shortcut:string):boolean{
 const parts=shortcut.trim().split('+').map(p=>p.trim().toLowerCase()).filter(Boolean),key=parts.pop();
 if(!key||event.repeat||event.isComposing||event.getModifierState?.('AltGraph'))return false;
 const has=(...names:string[])=>parts.some(p=>names.includes(p));
 if(!has('alt','control','ctrl','meta','command','cmd')&&key.length===1)return false;
 if(parts.some(p=>!['alt','control','ctrl','meta','command','cmd','shift'].includes(p)))return false;
 return event.key.toLowerCase()===key&&event.ctrlKey===has('control','ctrl')&&event.altKey===has('alt')&&event.metaKey===has('meta','command','cmd')&&event.shiftKey===has('shift');
}
