import assert from 'node:assert/strict';
import {test} from 'vitest';
import {evaluateArithmetic,subtractionPieces} from '../../packages/learning-foundations/src/adapter/starter-lessons';
import {mapKeyboardTarget} from '../../apps/elementary/src/number-lab/map-keyboard';

test('subtraction trays conserve every available piece across the bounded inventory',()=>{
 let states=0;
 for(let left=0;left<=100;left++)for(let trade=0;trade<=Math.min(1,Math.floor(left/10));trade++){
  const availableTens=Math.floor(left/10)-trade,availableOnes=left%10+10*trade;
  for(let tens=0;tens<=availableTens;tens++)for(let ones=0;ones<=availableOnes;ones++){
   const board=subtractionPieces(left,trade,tens,ones);assert.ok(board);
   assert.equal(10*(tens+board.takenTens)+ones+board.takenOnes,left);states++;
  }
  assert.equal(subtractionPieces(left,trade,availableTens+1,0),null);
  assert.equal(subtractionPieces(left,trade,0,availableOnes+1),null);
 }
 assert.equal(subtractionPieces(5,1,0,15),null);assert.equal(subtractionPieces(42,1,-1,5),null);assert.equal(subtractionPieces(42,0,2,5),null);
 const task={kind:'regroup',left:42,op:'-',right:17} as const;
 assert.equal(evaluateArithmetic(task,{exchanges:0,tens:2,ones:5}).ok,false);
 const partial=evaluateArithmetic(task,{exchanges:1,tens:3,ones:12});assert.ok(partial.ok&&!partial.value.correct);
 const correct=evaluateArithmetic(task,{exchanges:1,tens:2,ones:5});assert.ok(correct.ok&&correct.value.correct);
 assert.deepEqual(subtractionPieces(42,1,2,5),{availableTens:3,availableOnes:12,takenTens:1,takenOnes:7});
 assert.ok(states>0);console.log('G1_SUBTRACTION_STATES',states);
});
test('map keyboard movement has no horizontal row wrap and never changes a task response',()=>{
 let cases=0;
 for(let n=1;n<=120;n++){
  const row=Math.floor((n-1)/10),col=(n-1)%10;
  for(const [key,want] of [['ArrowLeft',col===0?n:n-1],['ArrowRight',col===9?n:n+1],['ArrowUp',row===0?n:n-10],['ArrowDown',row===11?n:n+10],['Home',row*10+1],['End',row*10+10]] as const){assert.equal(mapKeyboardTarget(n,key),want);cases++;}
  assert.equal(mapKeyboardTarget(n,'Home',true),1);assert.equal(mapKeyboardTarget(n,'End',true),120);cases+=2;
  for(const key of ['Enter',' ','Tab','a'])assert.equal(mapKeyboardTarget(n,key),null);
 }
 assert.equal(mapKeyboardTarget(0,'End'),null);assert.equal(mapKeyboardTarget(121,'Home'),null);assert.equal(mapKeyboardTarget(1.5,'ArrowLeft'),null);assert.equal(cases,960);
});
