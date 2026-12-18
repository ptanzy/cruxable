import assert from 'node:assert/strict';
import {test} from 'vitest';
import {defaultQuestConfig,digitValue,transferDigit,generateQuests,questEdit,encodeQuestRecovery,restoreQuest,validateQuestTransition} from '../../packages/learning-foundations/src/adapter/number-quests';
import type {QuestActivity,QuestAction} from '../../packages/learning-foundations/src/adapter/number-quests';
import {questCodec,toolCodec,toolEdit,validateOrdinarySession,validateOrdinaryStart,validateOrdinaryTransition,validateOrdinaryProof} from '../../packages/learner-data/src/session-only-codec';
import {ordinaryVersions} from '../../packages/learner-data/src/session-only';
import {boundedJson} from '../../packages/learner-data/src/contracts';
import type {Session,Json} from '../../packages/learner-data/src/contracts';
import {resolveRoute} from '../../apps/elementary/src/routes';
import {learningCheckpoint} from '../../apps/elementary/src/learner/evidence-draft';
import type {Result} from '../../packages/learning-foundations/src/runtime/index';
const unwrap=<T>(r:Result<T>):T=>{if(!r.ok)throw Error(JSON.stringify(r.error));return r.value;};
const raw=(a:QuestActivity)=>({phase:a.snapshot.phase,state:encodeQuestRecovery(a.snapshot.state)});
const edit=(a:QuestActivity,x:QuestAction)=>unwrap(questEdit(a,x));
const codec=questCodec('number-balancer');
const config={...defaultQuestConfig('number-balancer',42),modeVersion:1 as const};
const start=()=>codec.freshWithConfig(config);
const board=(a:QuestActivity)=>a.snapshot.state.balance!.operands;
test('both transfer directions, zero, regrouping and exact undo',()=>{
 let a=start();assert.deepEqual(board(a),[30,14]);assert.equal(questEdit(a,['move',0,1]).ok,false);assert.equal(questEdit(a,['select',44]).ok,false);
 a=edit(a,['move',1,10]);assert.deepEqual(board(a),[40,4]);a=edit(a,['check']);assert.equal(a.snapshot.state.passed,false);
 a=edit(a,['move',1,1]);assert.deepEqual(board(a),[44,0]);assert.equal(a.snapshot.state.passed,false);a=edit(a,['undo']);assert.deepEqual(board(a),[40,4]);a=edit(a,['move',1,1]);a=edit(a,['check']);assert.equal(a.snapshot.state.passed,true);
 let b=edit(start(),['move',0,10]);assert.deepEqual(board(b),[0,44]);b=edit(b,['check']);assert.equal(b.snapshot.state.passed,true);
 let c=edit(start(),['move',1,1]);assert.deepEqual(board(c),[34,10]);c=edit(c,['move',1,10]);assert.deepEqual(board(c),[44,0]);assert.equal(questEdit(c,['move',2 as 0,1]).ok,false);assert.equal(questEdit(c,['move',0,2 as 1]).ok,false);
 assert.deepEqual(unwrap(transferDigit([27,18],1,1)),[35,10]);assert.deepEqual(unwrap(transferDigit([70,46],0,10)),[0,116]);
});
test('every bounded two-addend transfer conserves the sum and transfers only the selected nonzero place',()=>{
 let cases=0;for(let a=0;a<=120;a++)for(let b=0;b<=120-a;b++)for(const from of [0,1] as const)for(const place of [1,10,100] as const){const pair=[a,b] as const;const v=Number(String(pair[from]).padStart(3,'0')[place===100?0:place===10?1:2])*place;const r=transferDigit(pair,from,place);assert.equal(digitValue(pair[from],place),v);assert.equal(r.ok,v>0);if(r.ok){assert.equal(r.value[0]+r.value[1],a+b);assert.equal(r.value[from],pair[from]-v);assert.equal(r.value[from===0?1:0],pair[from===0?1:0]+v);}cases++;}assert.equal(cases,44286);console.log('G1_BALANCER_TRANSFERS',cases);
});
test('seeded rounds can be solved from either direction, with replayed recovery and fixed target',()=>{
 let rounds=0;for(const seed of [0,1,42,0xffffffff])for(const from of [0,1] as const){const c={...defaultQuestConfig('number-balancer',seed),modeVersion:1 as const,count:20};let a=codec.freshWithConfig(c);const problems=unwrap(generateQuests(c));for(let i=0;i<c.count;i++){const t=problems[i]!.task;assert.equal(t.kind,'balancer');if(t.kind!=='balancer')throw Error();assert.equal(t.operands[0]+t.operands[1],t.target);for(const place of [100,10,1] as const)if(digitValue(board(a)[from],place))a=edit(a,['move',from,place]);assert.equal(board(a)[from],0);assert.equal(board(a)[1-from],t.target);a=edit(a,['check']);assert.deepEqual(unwrap(restoreQuest(c,raw(a))).snapshot,a.snapshot);a=edit(a,['next']);rounds++;}assert.equal(a.snapshot.phase,'completed');boundedJson(raw(a));}assert.equal(rounds,160);
});
test('ordinary session identity and one-action transition checks, malformed or replaced histories rejected',()=>{
 assert.equal(resolveRoute('#/math/play/number-balancer'),'number-balancer');assert.equal(resolveRoute('#/math/number-balancer'),'unknown');
 const c={...config,count:1};let a=codec.freshWithConfig(c);const json=(v:unknown):Json=>{boundedJson(v);return v;};let s:Session={id:'session-balancer',learnerId:'learner-a',activity:'number-balancer',versions:ordinaryVersions('number-balancer'),revision:0,status:'active',snapshot:json(raw(a))};validateOrdinaryStart(s);validateOrdinaryProof(s,[],[]);
 const alternative=edit(a,['move',0,10]);for(const action of [['move',1,10],['move',1,1],['check'],['next']] as const){const next=edit(a,action);const cp=learningCheckpoint(s,codec.encode(next),codec.finished(next));const updated:Session={...s,revision:s.revision+1,status:cp.status,snapshot:cp.snapshot};validateOrdinaryTransition(s,updated);validateOrdinaryProof(updated,[],cp.completions??[]);assert.equal(cp.evidence,undefined);assert.equal(validateQuestTransition(c,raw(alternative),raw(next)).ok,false);a=next;s=updated;}assert.equal(s.status,'completed');assert.throws(()=>validateOrdinaryProof(s,[],[]));assert.equal(restoreQuest(c,{phase:'active',state:{config:c,rounds:[[['move',2,10]]]}}).ok,false);
});

test('guided v2 accepts only the second addend as source, permits either digit order and exact undo',()=>{
 const c=defaultQuestConfig('number-balancer',42);assert.equal(c.modeVersion,2);let a=codec.freshWithConfig(c);assert.equal(questEdit(a,['move',0,10]).ok,false);assert.equal(questEdit(a,['move',1,100]).ok,false);a=edit(a,['move',1,1]);assert.deepEqual(board(a),[34,10]);assert.equal(questEdit(a,['move',0,1]).ok,false);a=edit(a,['undo']);assert.deepEqual(board(a),[30,14]);a=edit(a,['move',1,10]);a=edit(a,['move',1,1]);assert.deepEqual(board(a),[44,0]);assert.equal(questEdit(a,['move',0,10]).ok,false);a=edit(a,['check']);assert.equal(a.snapshot.state.passed,true);assert.deepEqual(unwrap(restoreQuest(c,raw(a))).snapshot,a.snapshot);
 assert.equal(restoreQuest(c,{phase:'active',state:{config:c,rounds:[[['move',0,10]]]}}).ok,false);assert.equal(restoreQuest(config,raw(a)).ok,false);
 assert.equal(generateQuests({...defaultQuestConfig('treasure-map',42),modeVersion:2}).ok,false);assert.equal(generateQuests({...defaultQuestConfig('number-post',42),modeVersion:2}).ok,false);
 const v1=edit(start(),['move',0,10]);assert.deepEqual(codec.restore(raw(v1)).snapshot,v1.snapshot);assert.equal(validateQuestTransition(c,raw(codec.freshWithConfig(c)),raw(v1)).ok,false);
});
test('all guided seeded rounds consolidate left and preserve original v1 challenge math',()=>{
 let rounds=0;for(const seed of [0,1,42,0xffffffff]){const c={...defaultQuestConfig('number-balancer',seed),count:20};let a=codec.freshWithConfig(c);const old=unwrap(generateQuests({...c,modeVersion:1}));for(let i=0;i<c.count;i++){const t=a.snapshot.state.problems[i]!.task;assert.deepEqual(t,old[i]!.task);assert.notEqual(a.snapshot.state.problems[i]!.id,old[i]!.id);for(const place of [1,10,100] as const)if(digitValue(board(a)[1],place))a=edit(a,['move',1,place]);assert.deepEqual(board(a),[t.target,0]);a=edit(a,['check']);assert.deepEqual(codec.restore(raw(a)).snapshot,a.snapshot);a=edit(a,['next']);rounds++;}assert.equal(a.snapshot.phase,'completed');}assert.equal(rounds,80);
});

test('Explore Number Balancer has a distinct nonterminal workspace with reversible transfers and a fixed target',()=>{
 const c=toolCodec('number-balancer'),start=c.fresh(),editTool=(a:typeof start,x:Parameters<typeof toolEdit>[1])=>unwrap(toolEdit(a,x));
 const left=editTool(start,{type:'digit-transfer',from:0,place:10});assert.deepEqual(left.snapshot.state.current,{tool:'number-balancer',operands:[0,44],target:44});
 const back=editTool(left,{type:'digit-transfer',from:1,place:1});assert.deepEqual(back.snapshot.state.current,{tool:'number-balancer',operands:[4,40],target:44});assert.deepEqual(c.restore(c.encode(back)).snapshot,back.snapshot);assert.deepEqual(editTool(back,{type:'undo'}).snapshot.state.current,left.snapshot.state.current);
 const changed=editTool(back,{type:'equation-start',first:70,second:46});assert.deepEqual(changed.snapshot.state.current,{tool:'number-balancer',operands:[70,46],target:116});assert.equal(toolEdit(changed,{type:'equation-start',first:100,second:21}).ok,false);assert.equal(toolEdit(changed,{type:'digit-transfer',from:0,place:1}).ok,false);assert.equal(toolEdit(changed,{type:'submit-discovery'}).ok,false);assert.equal(c.finished(changed),false);
 assert.equal(resolveRoute('#/math/explore/explore-number-balancer'),'explore-number-balancer');assert.throws(()=>codec.restore(c.encode(changed)));assert.throws(()=>c.restore(raw(codec.fresh())));
 const json=(v:unknown):Json=>{boundedJson(v);return v;};const s:Session={id:'explore-balancer',learnerId:'learner-a',activity:'explore-number-balancer',versions:ordinaryVersions('explore-number-balancer'),revision:0,status:'active',snapshot:json(c.encode(start))};validateOrdinaryStart(s);const next:Session={...s,revision:1,snapshot:json(c.encode(left))};validateOrdinaryTransition(s,next);validateOrdinaryProof(next,[],[]);assert.throws(()=>validateOrdinarySession({...next,status:'completed'}));assert.throws(()=>validateOrdinaryTransition(next,{...next,revision:2,snapshot:json(c.encode(changed))}));
 const forged=JSON.parse(JSON.stringify(c.encode(back)));forged.state.current.target=45;assert.throws(()=>c.restore(forged));
});
