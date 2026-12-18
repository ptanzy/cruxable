import assert from 'node:assert/strict';
import {test} from 'vitest';
import {starterLessonIds,lessonDefinition,createStarterLesson,missingMatches} from '../../packages/learning-foundations/src/adapter/starter-lessons';
import type {Task,LessonConfig} from '../../packages/learning-foundations/src/adapter/starter-lessons';
import {arithmeticAnswer} from './g1-arithmetic-fixtures';
import {newQuestConfig,generateQuests,questEdit,needsAddress,digitValue} from '../../packages/learning-foundations/src/adapter/number-quests';
import {discoveryTarget,starterToolIds} from '../../packages/learning-foundations/src/adapter/number-lab';
import {lessonCodec,lessonEdit,toolCodec,toolEdit,questCodec,validateOrdinaryStart,validateOrdinaryTransition} from '../../packages/learner-data/src/session-only-codec';
import {ordinaryVersions} from '../../packages/learner-data/src/session-only';
import {boundedJson} from '../../packages/learner-data/src/contracts';
import type {Session,Json} from '../../packages/learner-data/src/contracts';
import {mapTrail} from '../../apps/elementary/src/number-lab/quest-scene';
const get=<T>(v:{ok:true;value:T}|{ok:false;error:unknown}):T=>{if(!v.ok)throw Error(JSON.stringify(v.error));return v.value;};
const range=(n:number)=>Array.from({length:n},(_,i)=>i);
const json=(v:unknown):Json=>{boundedJson(v);return v;};
function answer(t:Task):unknown{switch(t.kind){
 case 'count':return {selected:range(t.objects),numeral:t.objects};
 case 'join':return {selected:range(t.left+t.right),numeral:t.left+t.right};
 case 'group':return {selected:range(10),leftover:t.objects-10};
 case 'decimal':return {tens:Math.floor(t.target/10),ones:t.target%10};
 case 'partners':return {first:1,second:2};
 case 'equal':return {amount:t.target};
 case 'cardinality':return {numeral:t.objects};
 case 'write-number':return {numeral:t.quantity};
 case 'sequence':return {numeral:t.start+3*t.delta};
 case 'match-quantity':return {choice:t.choices.indexOf(t.target)};
 case 'order-three':return {order:[...t.numbers].sort((a,b)=>a-b)};
 default:return arithmeticAnswer(t);
}}
test('R06 all 26 seeded independent lesson pools are deterministic, varied, solvable and recover exactly; legacy config remains fixed',()=>{
 let completed=0;for(const id of starterLessonIds){const seen=new Set<string>();const c=lessonCodec(id);for(const seed of range(48)){
 const config:LessonConfig={contentId:id,contentVersion:2,seed};const d=lessonDefinition(config);assert.deepEqual(d,lessonDefinition(config));seen.add(JSON.stringify(d.steps.slice(3)));assert.notDeepEqual(d.steps[3]!.task,d.steps[4]!.task);
 let a=c.freshWithConfig(config);for(const step of d.steps){if(step.purpose==='guided'||step.purpose==='independent'){if(step.task.kind==='missing')assert.ok(range(121).filter(n=>missingMatches(step.task as Extract<Task,{kind:'missing'}>,n)).length===1);a=get(lessonEdit(a,{type:'submit',response:answer(step.task)}));assert.ok(a.snapshot.state.steps[a.snapshot.state.cursor]!.passed,`${id} ${seed} ${JSON.stringify(step.task)}`);}
 a=get(lessonEdit(a,{type:'advance'}));assert.deepEqual(c.restore(c.encode(a)).snapshot,a.snapshot);}
 assert.equal(a.snapshot.phase,'completed');completed++;
 const changed={...config,seed:seed+1};const initial=c.freshWithConfig(config);assert.equal(createStarterLesson(changed,c.encode(initial)).ok,false);
 }assert.ok(seen.size>1,`${id} did not vary`);assert.deepEqual(c.restore(c.encode(c.fresh())).snapshot,c.fresh().snapshot);}
  assert.equal(completed,26*48);
}, 30_000);
test('R06 seeded quest routes are bounded, continuous, recoverable and have no early trail disclosure; post place order is not canonical',()=>{
 let solved=0;for(const seed of range(128)){for(const family of ['treasure-map','number-post','number-balancer'] as const){const config=newQuestConfig(family,seed),codec=questCodec(family),problems=get(generateQuests(config));assert.deepEqual(problems,get(generateQuests(config)));let a=codec.freshWithConfig(config);for(let i=0;i<config.count;i++){const t=problems[i]!.task;if(t.kind==='map'){
 assert.ok(t.target>=1&&t.target<=120);assert.equal(t.start,i?problems[i-1]!.task.target:null);assert.deepEqual(mapTrail(a.snapshot.state),problems.slice(0,i).map(p=>p.task.target));if(i)assert.equal(t.target,t.start!+t.clues[0]!);a=get(questEdit(a,['select',t.target]));assert.equal(mapTrail(a.snapshot.state).includes(t.target),false);a=get(questEdit(a,['check']));assert.deepEqual(mapTrail(a.snapshot.state),problems.slice(0,i+1).map(p=>p.task.target));
 }else if(t.kind==='post'){if(t.mode==='digits'){assert.ok(t.placeOrder);assert.deepEqual([...t.placeOrder].sort((a,b)=>a-b),[1,10,100]);assert.notDeepEqual(t.placeOrder,[100,10,1]);}assert.ok(t.options.includes(t.target));if(needsAddress(t)){for(const d of String(t.target))a=get(questEdit(a,['digit',Number(d)]));a=get(questEdit(a,['check']));}a=get(questEdit(a,['select',t.target]));a=get(questEdit(a,['check']));}
 else{for(const place of [100,10,1] as const)if(digitValue(a.snapshot.state.balance!.operands[1],place))a=get(questEdit(a,['move',1,place]));a=get(questEdit(a,['check']));}
 assert.ok(a.snapshot.state.passed,`${family} ${seed} ${i}`);assert.deepEqual(codec.restore(codec.encode(a)).snapshot,a.snapshot);a=get(questEdit(a,['next']));solved++;}assert.equal(a.snapshot.phase,'completed');assert.deepEqual(codec.restore(codec.encode(a)).snapshot,a.snapshot);}}
 assert.equal(solved,128*3*5);
});
test('R06 Explore challenges are seeded, preserve free workspace and have distinct next goals and checked recovery',()=>{
 for(const id of starterToolIds){const c=toolCodec(id),config={contentId:id,contentVersion:2 as const,seed:17};const a=c.freshWithConfig(config),target=discoveryTarget(config);if(target===null){assert.equal(toolEdit(a,{type:'new-discovery'}).ok,false);continue;}const b=get(toolEdit(a,{type:'new-discovery'}));assert.notEqual(discoveryTarget(config,b.snapshot.state.challengeIndex),target);assert.deepEqual(b.snapshot.state.current,a.snapshot.state.current);assert.deepEqual(c.restore(c.encode(b)).snapshot,b.snapshot);const activity=`explore-${id}` as const;const s:Session={id:'session-x',learnerId:'learner-a',activity,versions:ordinaryVersions(activity),revision:0,status:'active',snapshot:json(c.encode(a))};validateOrdinaryStart(s);validateOrdinaryTransition(s,{...s,revision:1,snapshot:json(c.encode(b))});assert.throws(()=>validateOrdinaryStart({...s,snapshot:json(c.encode(b))}));assert.equal(toolEdit(c.fresh(),{type:'new-discovery'}).ok,false);}
});
