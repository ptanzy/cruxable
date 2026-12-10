import {keys,record,integer} from '../result';
export const shape=(v:unknown,fields:readonly string[]):v is Record<string,unknown>=>record(v)&&keys(v,fields,'snapshot').ok;
export function array(v:unknown,limit:number):v is readonly unknown[]{return Array.isArray(v)&&Object.getPrototypeOf(v)===Array.prototype&&v.length<=limit&&Reflect.ownKeys(v).length===v.length+1&&Array.from({length:v.length},(_,i)=>Object.getOwnPropertyDescriptor(v,String(i))).every(d=>d?.enumerable&&Object.hasOwn(d,'value'));}
/** Equality of bounded, already parsed ordinary JSON against trusted generated data.
 * Object property order is immaterial. Reject accessors, exotic prototypes, symbols and extras. */
export function matches(input:unknown,expected:unknown):boolean {
    if(expected===null||typeof expected!=='object')return input===expected;
    if(Array.isArray(expected))return array(input,expected.length)&&input.length===expected.length&&expected.every((x,i)=>matches(input[i],x));
    if(!record(expected)||!shape(input,Object.keys(expected)))return false;
    return Object.keys(expected).every(k=>matches(input[k],expected[k]));
}
export const count=(v:unknown):v is number=>integer(v,0,1_000_000);
export function uniqueInts(v:unknown,min:number,max:number,limit:number):v is readonly number[]{return array(v,limit)&&v.every(n=>integer(n,min,max))&&new Set(v).size===v.length;}
