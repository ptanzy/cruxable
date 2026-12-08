import { fail, integer, ok } from '../result';
import type { Result } from '../result';
export type Frame=Readonly<{given:number; cells:readonly boolean[]}>;
export function frame(given:unknown):Result<Frame>{
    if(!integer(given,1,9))return fail('INVALID_GIVEN','frame');
    return ok(Object.freeze({given,cells:Object.freeze(Array.from({length:10},(_,i)=>i<given))}));
}
export const frameTotal=(f:Frame)=>f.cells.filter(Boolean).length;
export function setCell(f:Frame,index:unknown,filled:boolean):Result<Frame>{
    if(!integer(index,f.given,9)||typeof filled!=='boolean'||f.cells[index]===filled)return fail('INVALID_CELL','frame');
    return ok(Object.freeze({...f,cells:Object.freeze(f.cells.map((v,i)=>i===index?filled:v))}));
}
