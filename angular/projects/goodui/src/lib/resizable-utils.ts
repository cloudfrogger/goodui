export function goodClampSplit(value:number,min=20,max=80):number {return Math.max(min,Math.min(max,Number.isFinite(value)?value:50));}
export function goodResizableKey(key:string,split:number,direction:'horizontal'|'vertical',min:number,max:number,shift=false,rtl=false):number|null {
 const step=shift?10:2;
 switch(key){
  case 'Home':return min;case 'End':return max;
  case 'ArrowLeft':return direction==='horizontal'?goodClampSplit(split+(rtl?step:-step),min,max):null;
  case 'ArrowRight':return direction==='horizontal'?goodClampSplit(split+(rtl?-step:step),min,max):null;
  case 'ArrowUp':return direction==='vertical'?goodClampSplit(split-step,min,max):null;
  case 'ArrowDown':return direction==='vertical'?goodClampSplit(split+step,min,max):null;
  default:return null;
 }
}
