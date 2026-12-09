import { fail, integer, ok } from '../result';
import type { Result } from '../result';

// Activity-specific board: the public ten-frame domain remains exactly ten cells.
export const MAKE_TEN_CAPACITY=15;
export type MakeTenBoard=Readonly<{given:number;cells:readonly boolean[]}>;
export function makeTenBoard(given:unknown):Result<MakeTenBoard>{
    if(!integer(given,1,9))return fail('INVALID_GIVEN','frame');
    return ok(Object.freeze({given,cells:Object.freeze(Array.from({length:MAKE_TEN_CAPACITY},(_,i)=>i<given))}));
}
export const makeTenTotal=(b:MakeTenBoard)=>b.cells.filter(Boolean).length;
export function setMakeTenCell(b:MakeTenBoard,index:unknown,filled:boolean):Result<MakeTenBoard>{
    if(!integer(index,b.given,MAKE_TEN_CAPACITY-1)||typeof filled!=='boolean'||b.cells[index]===filled)return fail('INVALID_CELL','frame');
    return ok(Object.freeze({...b,cells:Object.freeze(b.cells.map((v,i)=>i===index?filled:v))}));
}
