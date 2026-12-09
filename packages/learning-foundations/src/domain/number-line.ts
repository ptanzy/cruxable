import { fail, integer, ok, record, keys } from '../result';
import type { Result } from '../result';
export type Direction='forward'|'backward';
export type Line=Readonly<{min:number;max:number;start:number;position:number;trail:readonly number[]}>;
function safeArray(v:unknown,max:number):v is readonly unknown[]{return Array.isArray(v)&&Object.getPrototypeOf(v)===Array.prototype&&v.length<=max&&Reflect.ownKeys(v).length===v.length+1&&Array.from({length:v.length},(_,i)=>Object.getOwnPropertyDescriptor(v,String(i))).every(d=>d?.enumerable===true&&Object.hasOwn(d,'value'));}
export const validBounds=(min:unknown,max:unknown):min is number=>integer(min,0,20)&&integer(max,0,20)&&min<=max;
export function line(min:number,max:number,start:number):Result<Line>{return validBounds(min,max)&&integer(start,min,max)?ok(Object.freeze({min,max,start,position:start,trail:Object.freeze([start])})):fail('INVALID_LINE','line');}
export function jump(s:Line,distance:number,direction:Direction,allowed:readonly number[]=[1,2,5]):Result<Line>{
 if(!record(s)||!keys(s,['min','max','start','position','trail'],'line').ok||!validBounds(s.min,s.max)||!integer(s.start,s.min,s.max)||!integer(s.position,s.min,s.max)||!safeArray(s.trail,65)||s.trail.length<1||!Array.from(s.trail).every(v=>integer(v,s.min,s.max))||s.trail.at(-1)!==s.position)return fail('INVALID_LINE','line');
 if(!integer(distance,1,5)||![1,2,5].includes(distance)||!safeArray(allowed,3)||!allowed.every(v=>[1,2,5].includes(v as number))||new Set(allowed).size!==allowed.length||!allowed.includes(distance)||!['forward','backward'].includes(direction))return fail('INVALID_JUMP','action');
 const position=s.position+(direction==='forward'?distance:-distance);if(!integer(position,s.min,s.max))return fail('OUT_OF_RANGE','action');
 return ok(Object.freeze({...s,position,trail:Object.freeze([...s.trail.slice(-64),position])}));
}
export const displacement=(s:Line)=>s.position-s.start;
export function reachable(min:number,max:number,start:number,sizes:readonly number[],directions:readonly Direction[]):readonly number[]{if(!validBounds(min,max)||!integer(start,min,max)||!safeArray(sizes,3)||!sizes.length||new Set(sizes).size!==sizes.length||!sizes.every(v=>[1,2,5].includes(v as number))||!safeArray(directions,2)||!directions.length||new Set(directions).size!==directions.length||!directions.every(v=>v==='forward'||v==='backward'))return [];const seen=new Set([start]),queue=[start];for(let i=0;i<queue.length;i++)for(const size of sizes)for(const d of directions){if(![1,2,5].includes(size)||!['forward','backward'].includes(d))continue;const v=queue[i]!+(d==='forward'?size:-size);if(v>=min&&v<=max&&!seen.has(v)){seen.add(v);queue.push(v);}}return Object.freeze(queue.sort((a,b)=>a-b));}
