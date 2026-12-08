import { fail, integer, ok } from '../result';
import type { Result } from '../result';
export type Group = Readonly<{ id: number; value: number }>;
export const groupValue = (v: unknown): v is number => integer(v, 1, 10);
export const groupTotal = (groups: readonly Group[]) => groups.reduce((n,g)=>n+g.value,0);
export type Assembly = Readonly<{ target:number; supply:readonly Group[]; loaded:readonly Group[]; finished:Group|null }>;
export function assembly(target:unknown, values:readonly unknown[]):Result<Assembly> {
    if(!integer(target,2,10)||!Array.isArray(values)||values.length>20||!Array.from(values).every(v=>groupValue(v)&&v<target))return fail('INVALID_INVENTORY','assembly');
    const supply=Object.freeze(values.map((v,i)=>Object.freeze({id:i,value:v as number})));
    if(groupTotal(supply)>20||new Set(values).size>4||!solvable(values as readonly number[],target))return fail('INVALID_INVENTORY','assembly');
    return ok(Object.freeze({target,supply,loaded:Object.freeze([]),finished:null}));
}
/** Independent of identity: finite subset sums with at least two pieces. */
export function solvable(values:readonly number[], target:number):boolean {
    if(!integer(target,2,10)||values.length>20||!Array.from(values).every(v=>groupValue(v)&&v<target))return false;
    let sums=new Set([0]);
    for(const v of values){const next=new Set(sums);for(const sum of sums)if(sum+v<=target)next.add(sum+v);sums=next;}
    return sums.has(target);
}
export function moveGroup(s:Assembly, id:unknown, into:boolean):Result<Assembly>{
    if(s.finished||!integer(id,0,19)||typeof into!=='boolean')return fail('INVALID_MOVE','assembly');
    const from=into?s.supply:s.loaded;const piece=from.find(p=>p.id===id);
    if(!piece||(into&&groupTotal(s.loaded)+piece.value>10))return fail('INVALID_MOVE','assembly');
    const remaining=Object.freeze(from.filter(p=>p.id!==id));
    const dest=Object.freeze([...(into?s.loaded:s.supply),piece].sort((a,b)=>a.id-b.id));
    return ok(Object.freeze({...s,supply:into?remaining:dest,loaded:into?dest:remaining}));
}
export function assemble(s:Assembly):Result<Assembly>{
    if(s.finished||s.loaded.length<2||groupTotal(s.loaded)!==s.target)return fail('OBJECTIVE_NOT_MET','assembly');
    return ok(Object.freeze({...s,loaded:Object.freeze([]),finished:Object.freeze({id:20,value:s.target})}));
}
export function separate(value:unknown,boundary:unknown):Result<readonly [number,number]>{
    if(!integer(value,2,10)||!integer(boundary,1,value-1))return fail('INVALID_BOUNDARY','separation');
    return ok(Object.freeze([boundary,value-boundary] as const));
}
