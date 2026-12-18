import assert from 'node:assert/strict';
import {test} from 'vitest';
import {arithmeticAnswer,arithmeticWrong} from './g1-arithmetic-fixtures';
import {lessonCodec,lessonEdit,toolCodec,toolEdit} from '../../apps/elementary/src/number-lab/checkpoint';
import {starterLessonIds,lessonDefinition} from '../../packages/learning-foundations/src/adapter/starter-lessons';
import type {Task} from '../../packages/learning-foundations/src/adapter/starter-lessons';
import {starterToolIds} from '../../packages/learning-foundations/src/adapter/number-lab';
import type {Result} from '../../packages/learning-foundations/src/runtime/index';
const get=<T>(r:Result<T>):T=>{if(!r.ok)throw Error(r.error.code);return r.value;};
const range=(n:number)=>Array.from({length:n},(_,i)=>i);
function answer(t:Task){switch(t.kind){case 'count':return {selected:range(t.objects),numeral:t.objects};case 'group':return {selected:range(10),leftover:t.objects-10};case 'join':return {selected:range(t.left+t.right),numeral:t.left+t.right};case 'decimal':return {tens:Math.floor(t.target/10),ones:t.target%10};case 'partners':return {first:1,second:2};case 'equal':return {amount:t.target};case 'cardinality':return {numeral:t.objects};case 'write-number':return {numeral:t.quantity};case 'sequence':return {numeral:t.start+3*t.delta};case 'match-quantity':return {choice:t.choices.indexOf(t.target)};case 'order-three':return {order:[...t.numbers].sort((a,b)=>a-b)};default:return arithmeticAnswer(t);}}
test('G1 codecs: all 26 lessons restore after each step and finish atomically',()=>{for(const id of starterLessonIds){const c=lessonCodec(id);let a=c.fresh();for(const s of lessonDefinition(a.snapshot.state.config).steps){if(s.purpose==='guided'||s.purpose==='independent'){a=get(lessonEdit(a,{type:'hint'}));a=get(lessonEdit(a,{type:'submit',response:answer(s.task)}));assert.equal(a.snapshot.state.steps[a.snapshot.state.cursor]!.submissions.at(-1)!.hintSeen,true);a=c.restore(JSON.parse(JSON.stringify(c.encode(a))));}a=get(lessonEdit(a,{type:'advance'}));a=c.restore(JSON.parse(JSON.stringify(c.encode(a))));}assert.equal(c.finished(a),true);assert.equal(lessonEdit(a,{type:'advance'}).ok,false);assert.equal(c.finished(c.fresh()),false);}});
test('G1 codecs: reject cross-content, forged completion, suspended and extra envelope fields',()=>{for(const id of starterLessonIds){const c=lessonCodec(id),a=c.fresh(),raw=c.encode(a);for(const other of starterLessonIds){if(other!==id){assert.throws(()=>lessonCodec(other).restore(raw));assert.throws(()=>lessonCodec(other).encode(a));}}for(const phase of ['ready','completed','suspended'])assert.throws(()=>c.restore({...raw,phase}));assert.throws(()=>c.restore({...raw,outcome:{completedSteps:5}}));assert.throws(()=>c.restore({...raw,extra:'x'.repeat(65536)}));assert.throws(()=>c.restore({...raw,state:{...a.snapshot.state,cursor:5}}));}});
test('G1 codecs: all tools have distinct identity, bounded snapshots and nonterminal recovery',()=>{for(const id of starterToolIds){const c=toolCodec(id),a=c.fresh();const b=get(toolEdit(a,id==='number-chart'?{type:'chart-mode',mode:'patterns'}:id==='number-frames'?{type:'cell',index:0,color:1}:id==='number-rack'?{type:'rack-row',row:0,count:5}:id==='number-line'?{type:'line-jump',delta:1}:id==='number-balancer'?{type:'digit-transfer',from:0,place:10}:{type:'quantity',action:{type:'add',pile:'left',denomination:1,count:1}}));const raw=c.encode(b),restored=c.restore(JSON.parse(JSON.stringify(raw)));assert.deepEqual(restored.snapshot,b.snapshot);assert.equal(c.finished(restored),false);assert.ok(new TextEncoder().encode(JSON.stringify(raw)).length<65536);assert.deepEqual(get(toolEdit(restored,{type:'undo'})).snapshot.state.current,a.snapshot.state.current);if(raw===null||typeof raw!=='object'||Array.isArray(raw))throw Error('Expected encoded tool envelope');assert.throws(()=>c.restore({...raw,phase:'completed'}));for(const other of starterToolIds)if(other!==id)assert.throws(()=>toolCodec(other).restore(raw));}});
test('G1 codecs: a completed lesson cannot be restored as active at terminal cursor',()=>{const c=lessonCodec('same-amount');let a=c.fresh();for(const s of lessonDefinition(a.snapshot.state.config).steps){if(s.purpose==='guided'||s.purpose==='independent')a=get(lessonEdit(a,{type:'submit',response:answer(s.task)}));a=get(lessonEdit(a,{type:'advance'}));}assert.throws(()=>c.restore({...c.encode(a),phase:'active'}));});
test('G1 bounded histories: all 26 lessons recover at maximum retries within 64 KiB',()=>{
 for(const id of starterLessonIds){
  const c=lessonCodec(id);let a=c.fresh();
  for(const step of lessonDefinition(a.snapshot.state.config).steps){
   if(step.purpose==='guided'||step.purpose==='independent'){
    const t=step.task,valid=answer(t);let invalid:unknown;
    switch(t.kind){case 'count':invalid={selected:range(t.objects),numeral:(t.objects+1)%21};break;case 'join':invalid={selected:range(t.left+t.right),numeral:(t.left+t.right+1)%21};break;case 'group':invalid={selected:range(10),leftover:(t.objects-10+1)%21};break;case 'decimal':invalid={tens:0,ones:0};break;case 'partners':invalid={first:1,second:t.target-1};break;case 'equal':invalid={amount:(t.target+1)%21};break;case 'cardinality':invalid={numeral:(t.objects+1)%121};break;case 'write-number':invalid={numeral:(t.quantity+1)%121};break;case 'sequence':invalid={numeral:(t.start+3*t.delta+1)%121};break;case 'match-quantity':invalid={choice:(t.choices.indexOf(t.target)+1)%3};break;case 'order-three':invalid={order:[...t.numbers].sort((a,b)=>b-a)};break;default:invalid=arithmeticWrong(t);}
    for(let i=0;i<31;i++)a=get(lessonEdit(a,{type:'submit',response:invalid}));
    a=get(lessonEdit(a,{type:'hint'}));a=get(lessonEdit(a,{type:'submit',response:valid}));
    assert.equal(a.snapshot.state.steps[a.snapshot.state.cursor]!.submissions.length,32);
    assert.equal(lessonEdit(a,{type:'submit',response:valid}).ok,false);
   }
   a=get(lessonEdit(a,{type:'advance'}));
  }
  const raw=c.encode(a);assert.ok(new TextEncoder().encode(JSON.stringify(raw)).length<65536);assert.deepEqual(c.restore(JSON.parse(JSON.stringify(raw))).snapshot,a.snapshot);
 }
 const c=lessonCodec('same-amount');let a=get(lessonEdit(c.fresh(),{type:'advance'}));for(let i=0;i<32;i++)a=get(lessonEdit(a,{type:'submit',response:{amount:0}}));assert.equal(lessonEdit(a,{type:'advance'}).ok,false);assert.equal(lessonEdit(a,{type:'submit',response:{amount:5}}).ok,false);assert.equal(c.restore(c.encode(a)).snapshot.state.steps[1]!.submissions.length,32);
});
