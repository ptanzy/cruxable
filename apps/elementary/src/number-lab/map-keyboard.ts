/** Spatial keyboard navigation, not a mathematical response. Never wraps a
 * row when moving horizontally. Enter/Space remain native button activation. */
export function mapKeyboardTarget(number:number,key:string,wholeGrid=false):number|null{
 if(!Number.isInteger(number)||number<1||number>120)return null;
 const rowStart=Math.floor((number-1)/10)*10+1,rowEnd=rowStart+9;
 switch(key){
 case 'ArrowLeft':return Math.max(rowStart,number-1);
 case 'ArrowRight':return Math.min(rowEnd,number+1);
 case 'ArrowUp':return number>10?number-10:number;
 case 'ArrowDown':return number<=110?number+10:number;
 case 'Home':return wholeGrid?1:rowStart;
 case 'End':return wholeGrid?120:rowEnd;
 default:return null;
 }
}
