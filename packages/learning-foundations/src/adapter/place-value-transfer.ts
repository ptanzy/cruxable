import {fail,integer,ok} from '../result';
import type {Result} from '../result';
export type BalanceOperands=readonly [number,number];
/** The selected digit denotes its full place value, never just its face value. */
export function digitValue(n:number,place:1|10|100):number{return Math.floor(n/place)%10*place;}
export function transferDigit(operands:BalanceOperands,from:0|1,place:1|10|100):Result<BalanceOperands>{
 if(!integer(operands[0],0,120)||!integer(operands[1],0,120)||operands[0]+operands[1]>120||!integer(from,0,1)||![1,10,100].includes(place))return fail('INVALID_DIGIT_TRANSFER','action');
 const value=digitValue(operands[from],place);if(value===0)return fail('EMPTY_PLACE','action');
 return ok(Object.freeze(from===0?[operands[0]-value,operands[1]+value]:[operands[0]+value,operands[1]-value]) as BalanceOperands);
}
