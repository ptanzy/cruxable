import assert from 'node:assert/strict';
import {test} from 'vitest';
import {createNumberLab,frameCounts,lineDeltas} from '../../packages/learning-foundations/src/adapter/number-lab';
import type {WorkspaceAction} from '../../packages/learning-foundations/src/adapter/number-lab';
import {rackSlide,jumpWindow,jumpArc} from '../../apps/elementary/src/number-lab/manipulative-geometry';
import type {Result} from '../../packages/learning-foundations/src/runtime/index';
const unwrap=<T>(r:Result<T>):T=>{if(!r.ok)throw Error(JSON.stringify(r.error));return r.value;};
const cfg={contentId:'number-frames',contentVersion:1} as const;
test('frame transfer is atomic, conserves colors and replays exact undo for all distinct slots',()=>{
 const start=unwrap(unwrap(createNumberLab(cfg)).dispatch({type:'start'}));let cases=0;
 for(const color of [1,2] as const)for(let from=0;from<20;from++){
  const a=unwrap(start.dispatch({type:'action',action:{type:'cell',index:from,color}}));
  for(let to=0;to<20;to++){
   const result=a.dispatch({type:'action',action:{type:'frame-move',from,to}});
   if(from===to){assert.equal(result.ok,false);continue;}
   const b=unwrap(result),before=a.snapshot.state.current,after=b.snapshot.state.current;assert.ok(before.tool==='number-frames'&&after.tool==='number-frames');assert.equal(after.cells[from],0);assert.equal(after.cells[to],color);assert.deepEqual(frameCounts(before.cells),frameCounts(after.cells));
   const recovered=unwrap(createNumberLab(cfg,JSON.parse(JSON.stringify(b.snapshot))));assert.deepEqual(recovered.snapshot,b.snapshot);assert.deepEqual(unwrap(recovered.dispatch({type:'action',action:{type:'undo'}})).snapshot.state.current,before);
   cases++;
  }
 }
 assert.equal(cases,760);console.log('G1_FRAME_TRANSFERS',cases);
});
test('frame transfer rejects occupied destinations, empty sources, malformed coordinates and forged recovery',()=>{
 let a=unwrap(unwrap(createNumberLab(cfg)).dispatch({type:'start'}));const apply=(action:WorkspaceAction)=>{a=unwrap(a.dispatch({type:'action',action}));};apply({type:'cell',index:0,color:1});apply({type:'cell',index:1,color:2});
 for(const action of [{type:'frame-move',from:0,to:1},{type:'frame-move',from:2,to:3},{type:'frame-move',from:0,to:20},{type:'frame-move',from:0,to:-1},{type:'frame-move',from:0.1,to:3},{type:'frame-move',from:0,to:3,color:2}])assert.equal(a.dispatch({type:'action',action} as never).ok,false);
 apply({type:'frame-move',from:0,to:3});const forged=JSON.parse(JSON.stringify(a.snapshot));forged.state.current.cells[3]=2;assert.equal(createNumberLab(cfg,forged).ok,false);
 const rack=unwrap(unwrap(createNumberLab({contentId:'number-rack',contentVersion:1})).dispatch({type:'start'}));assert.equal(rack.dispatch({type:'action',action:{type:'frame-move',from:0,to:1}}).ok,false);
});
test('rack slides move contiguous beads only in the valid direction',()=>{
 for(let count=0;count<=10;count++)for(let i=0;i<10;i++){
  assert.equal(rackSlide(count,i,-50),i>=count?i+1:null);assert.equal(rackSlide(count,i,50),i<count?i:null);assert.equal(rackSlide(count,i,7),null);assert.equal(rackSlide(count,i,-7),null);
 }assert.equal(rackSlide(0,10,-20),null);assert.equal(rackSlide(1,0,NaN),null);
});
test('number line shows every legal destination and exact latest jump arc at every position',()=>{
 let cases=0;for(let n=0;n<=120;n++){
  const points=jumpWindow(n);assert.equal(points.length,21);assert.ok(points[0]!>=0&&points.at(-1)!<=120&&points.includes(n));
  for(const d of lineDeltas)if(n+d>=0&&n+d<=120){assert.ok(points.includes(n+d));const next=jumpWindow(n+d);const arc=jumpArc(n+d,d,next[0]!);assert.ok(arc);assert.equal(arc.to-arc.from,d*10);assert.equal(arc.mid,(arc.to+arc.from)/2);cases++;}
 }assert.equal(cases,932);assert.equal(jumpArc(10,3,0),null);assert.equal(jumpArc(0,10,0),null);console.log('G1_VISIBLE_JUMPS',cases);
});
