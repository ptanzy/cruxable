/** Presentation helpers only. The workspace engine remains authoritative. */
export function rackSlide(count:number,index:number,dx:number):number|null{
 if(!Number.isInteger(count)||count<0||count>10||!Number.isInteger(index)||index<0||index>9||!Number.isFinite(dx))return null;
 // Pulling one bead moves its contiguous group; a drag in the wrong direction does nothing.
 return index>=count&&dx<=-8?index+1:index<count&&dx>=8?index:null;
}
export function jumpWindow(position:number):readonly number[]{
 if(!Number.isInteger(position)||position<0||position>120)throw Error('INVALID_LINE_POSITION');
 const first=Math.min(100,Math.max(0,position-10));return Array.from({length:21},(_,i)=>first+i);
}
export function jumpArc(position:number,delta:number,first:number):Readonly<{from:number;to:number;mid:number;rise:number}>|null{
 if(![-10,-5,-2,-1,1,2,5,10].includes(delta)||!Number.isInteger(position)||!Number.isInteger(first)||first<0||first>100||position<first||position>first+20||position-delta<first||position-delta>first+20)return null;
 const from=5+10*(position-delta-first),to=5+10*(position-first);
 return {from,to,mid:(from+to)/2,rise:Math.min(24,7+Math.abs(delta)*2)};
}
