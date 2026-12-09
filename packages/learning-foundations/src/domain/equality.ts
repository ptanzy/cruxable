import { fail, integer, ok, record, keys } from '../result';
import type { Result } from '../result';
export type Side='left'|'right';
export type Location=Side|'supply';
export type Weight=Readonly<{id:number;value:number;location:Location;fixed:boolean}>;
export type Balance=Readonly<{editable:Side;pieces:readonly Weight[]}>;
export const panTotal=(s:Balance,side:Location)=>s.pieces.reduce((n,p)=>n+(p.location===side?p.value:0),0);
export const relation=(a:number,b:number)=>a===b?0:a>b?1:-1;
function safeArray(v:unknown,max:number):v is readonly unknown[]{return Array.isArray(v)&&Object.getPrototypeOf(v)===Array.prototype&&v.length<=max&&Reflect.ownKeys(v).length===v.length+1&&Array.from({length:v.length},(_,i)=>Object.getOwnPropertyDescriptor(v,String(i))).every(d=>d?.enumerable===true&&Object.hasOwn(d,'value'));}
export function balance(editable:Side,pieces:readonly Weight[]):Result<Balance>{
 if(!['left','right'].includes(editable)||!safeArray(pieces,60))return fail('INVALID_BALANCE','balance');
 const ids=new Set<number>();for(const p of pieces){if(!record(p)||!keys(p,['id','value','location','fixed'],'piece').ok||!integer(p.id,0,59)||!integer(p.value,1,10)||!['left','right','supply'].includes(p.location as string)||typeof p.fixed!=='boolean'||ids.has(p.id)||(p.fixed?p.location==='supply':p.location!=='supply'&&p.location!==editable))return fail('INVALID_PIECE','pieces');ids.add(p.id);}
 const s=Object.freeze({editable,pieces:Object.freeze(pieces.map(p=>Object.freeze({...p})))});if(['left','right','supply'].some(l=>panTotal(s,l as Location)>20)||s.pieces.filter(p=>!p.fixed).reduce((n,p)=>n+p.value,0)>20)return fail('CAPACITY','balance');return ok(s);
}
export function moveWeight(s:Balance,id:number,to:Location):Result<Balance>{if(!record(s)||!keys(s,['editable','pieces'],'balance').ok)return fail('INVALID_BALANCE','balance');const checked=balance(s.editable,s.pieces);if(!checked.ok)return checked;const p=s.pieces.find(p=>p.id===id);if(!p||p.fixed||p.location===to||!(to==='supply'||to===s.editable))return fail('INVALID_MOVE','action');return balance(s.editable,s.pieces.map(p=>p.id===id?{...p,location:to}:p));}
export function composition(total:number,values:readonly number[]):readonly number[]|null{if(!integer(total,0,20)||!safeArray(values,10)||!values.length||!Array.from(values).every(v=>integer(v,1,10)))return null;const dp:(number[]|undefined)[]=Array(21);dp[0]=[];for(let n=1;n<=total;n++)for(const v of values)if(n>=v&&dp[n-v]){dp[n]=[...dp[n-v]!,v];break;}return dp[total]??null;}
