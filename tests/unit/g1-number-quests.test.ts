import assert from 'node:assert/strict';
import {test} from 'vitest';
import {createQuest,defaultQuestConfig,generateQuests,questEdit,encodeQuestRecovery,restoreQuest,validateQuestTransition,questFamilies,needsAddress,currentMapClue,maxQuestActions} from '../../packages/learning-foundations/src/adapter/number-quests';
import type {QuestAction,QuestActivity,QuestConfig,MapTask,PostTask} from '../../packages/learning-foundations/src/adapter/number-quests';
import type {Result} from '../../packages/learning-foundations/src/runtime/index';
import {questCodec,validateOrdinaryStart,validateOrdinaryTransition,validateOrdinaryProof,validateOrdinarySession} from '../../packages/learner-data/src/session-only-codec';
import {questSessions,isSessionOnly,ordinaryVersions} from '../../packages/learner-data/src/session-only';
import {activities,boundedJson,checkEvidence} from '../../packages/learner-data/src/contracts';
import type {Session,Json,Evidence} from '../../packages/learner-data/src/contracts';
import {resolveRoute,activityForRoute,gameForRoute} from '../../apps/elementary/src/routes';
import {questHref} from '../../apps/elementary/src/quest-catalog';
import {learningCheckpoint} from '../../apps/elementary/src/learner/evidence-draft';
import {makeBackup,readBackup} from '../../packages/learner-data/src/backup';
import type {LearnerBackup} from '../../packages/learner-data/src/backup';
import {verifyDraft} from '../../packages/learner-data/src/intelligence/reader';
import type {ReadDraft} from '../../packages/learner-data/src/intelligence/reader';
import type {IntelligenceQuery} from '../../packages/learner-data/src/intelligence/types';
const originalFamilies=['treasure-map','number-post'] as const;
const unwrap=<T>(r:Result<T>):T=>{if(!r.ok)throw Error(JSON.stringify(r.error));return r.value;};
const start=(c:QuestConfig)=>unwrap(unwrap(createQuest(c)).dispatch({type:'start'}));
const raw=(a:QuestActivity)=>({phase:a.snapshot.phase,state:encodeQuestRecovery(a.snapshot.state)});
const act=(a:QuestActivity,x:QuestAction)=>unwrap(questEdit(a,x));
const enter=(a:QuestActivity,n:string)=>[...n].reduce((v,d)=>act(v,['digit',Number(d)]),a);
const task=(a:QuestActivity)=>a.snapshot.state.problems[a.snapshot.state.index]!.task;
function solve(a:QuestActivity){const t=task(a);if(t.kind==='map'){
 if(t.mode==='blank')return act(enter(a,String(t.target)),['check']);
 if(t.clues.length){for(const d of t.clues){a=act(a,['select',a.snapshot.state.path.at(-1)!+d]);a=act(a,['check']);}return a;}
 }else if(t.kind==='post'&&needsAddress(t)){a=act(enter(a,String(t.target)),['check']);assert.equal(a.snapshot.state.addressChecked,true);assert.equal(a.snapshot.state.passed,false);}
 return act(act(a,['select',t.target]),['check']);}
const json=(v:unknown):Json=>{boundedJson(v);return v;};
const record=(a:QuestActivity):Session=>({id:`session-${a.snapshot.state.config.family}`,learnerId:'learner-a',activity:a.snapshot.state.config.family,versions:ordinaryVersions(a.snapshot.state.config.family),revision:0,status:'active',snapshot:json(raw(a))});
test('deterministic quest generation: valid bounds, distinct mailboxes, row crossings and boundary numbers',()=>{
 let cases=0;const maps=new Set<string>(),posts=new Set<string>(),targets=new Set<number>();for(const family of originalFamilies)for(let seed=0;seed<256;seed++){
 const c={...defaultQuestConfig(family,seed),count:20};const p=unwrap(generateQuests(c));assert.deepEqual(p,unwrap(generateQuests(c)));assert.equal(new Set(p.map(x=>x.id)).size,20);
 for(const {task:t} of p){cases++;targets.add(t.target);if(t.kind==='map'){maps.add(t.mode);assert.ok(t.target>=1&&t.target<=120);if(t.start!==null){let n=t.start;for(const d of t.clues){n+=d;assert.ok(n>=1&&n<=120);}assert.equal(n,t.target);if(t.mode==='path'){assert.equal(t.start%10,0);assert.equal(t.clues[0],1);}}}else if(t.kind==='post'){posts.add(t.mode);assert.ok(t.target>=0&&t.target<=120);assert.equal(t.options.length,4);assert.equal(new Set(t.options).size,4);assert.ok(t.options.includes(t.target));assert.ok(t.options.every(n=>n>=0&&n<=120));if(t.mode==='fix'){assert.notEqual(t.wrongAddress,t.target);assert.ok(t.options.includes(t.wrongAddress!));}}}}
 assert.equal(cases,10240);assert.equal(maps.size,5);assert.equal(posts.size,5);for(const n of [0,10,24,42,99,100,120])assert.ok(targets.has(n));
});
test('all generated rounds are constructively solvable and recover without trusting stored success',()=>{
 let rounds=0;for(const f of originalFamilies)for(const seed of [0,1,42,0xffffffff]){const c={...defaultQuestConfig(f,seed),count:20};let a=start(c);for(let i=0;i<c.count;i++){a=solve(a);assert.equal(a.snapshot.state.passed,true);assert.equal(a.snapshot.state.completed,i+1);assert.deepEqual(unwrap(restoreQuest(c,raw(a))).snapshot,a.snapshot);a=act(a,['next']);rounds++;}assert.equal(a.snapshot.phase,'completed');assert.deepEqual(unwrap(restoreQuest(c,raw(a))).snapshot,a.snapshot);assert.equal(restoreQuest(c,{...raw(a),phase:'active'}).ok,false);boundedJson(raw(a));}assert.equal(rounds,160);
});
test('Treasure Map wrong cell cannot skip clues, +1 crosses row numerically, blank does not accept a leading zero',()=>{
 const c=defaultQuestConfig('treasure-map',42);let a=start(c);for(let i=0;i<3;i++)a=act(solve(a),['next']);const blank=task(a) as MapTask;assert.equal(blank.mode,'blank');assert.equal(questEdit(a,['select',blank.target]).ok,false);if(blank.target<100){a=enter(a,'0'+String(blank.target));a=act(a,['check']);assert.equal(a.snapshot.state.passed,false);a=act(a,['clear']);}a=act(solve(a),['next']);const t=task(a) as MapTask;assert.equal(t.mode,'path');const n=t.start!;a=act(act(a,['select',n]),['check']);assert.deepEqual(a.snapshot.state.path,[n]);assert.equal(a.snapshot.state.passed,false);assert.equal(questEdit(a,['next']).ok,false);assert.equal(currentMapClue(t,a.snapshot.state.path),1);a=act(act(a,['select',n+1]),['check']);assert.deepEqual(a.snapshot.state.path,[n,n+1]);assert.equal(a.snapshot.state.completed,4);assert.deepEqual(unwrap(restoreQuest(c,raw(a))).snapshot,a.snapshot);
});
test('Number Post rejects wrong address, mailbox before address check and wrong delivery',()=>{
 const c=defaultQuestConfig('number-post',17);let a=start(c);a=act(solve(a),['next']);a=act(solve(a),['next']);const t=task(a) as PostTask;assert.equal(t.mode,'fix');assert.equal(questEdit(a,['select',t.target]).ok,false);a=act(enter(a,String(t.wrongAddress)),['check']);assert.equal(a.snapshot.state.addressChecked,false);a=act(a,['clear']);a=act(enter(a,String(t.target)),['check']);assert.equal(a.snapshot.state.addressChecked,true);assert.equal(a.snapshot.state.passed,false);assert.equal(questEdit(a,['digit',0]).ok,false);a=act(act(a,['select',t.wrongAddress!]),['check']);assert.equal(a.snapshot.state.passed,false);a=act(act(a,['select',t.target]),['check']);assert.equal(a.snapshot.state.passed,true);assert.deepEqual(unwrap(restoreQuest(c,raw(a))).snapshot,a.snapshot);
});
test('quest recovery bounds and single-action transition proof reject alternate histories',()=>{
 for(const f of originalFamilies){const c=defaultQuestConfig(f,0),a=start(c),b=act(a,['hint']),t=task(a),v=t.kind==='map'?t.target:t.target,other=act(a,['select',v]);assert.equal(validateQuestTransition(c,raw(a),raw(b)).ok,true);assert.equal(validateQuestTransition(c,raw(b),raw(other)).ok,false);assert.equal(validateQuestTransition(c,raw(a),raw(solve(a))).ok,false);assert.equal(restoreQuest(c,{phase:'completed',state:raw(a).state}).ok,false);assert.equal(restoreQuest(c,{phase:'active',state:{config:c,rounds:[Array.from({length:maxQuestActions+1},()=>['hint'])]}}).ok,false);assert.equal(restoreQuest(c,{phase:'active',state:{config:c,rounds:[[['select',121]]]}}).ok,false);assert.equal(createQuest({...c,support:'independent'}).ok,false);}
});
test('new game session identity, ordinary completion, backup and mandatory census',async()=>{
 assert.deepEqual(questSessions,questFamilies);assert.deepEqual(questFamilies,[...originalFamilies,'number-balancer']);assert.equal(activities.length,7);
 const sessions:Session[]=[];for(const id of originalFamilies){assert.equal(resolveRoute(questHref(id)),id);assert.equal(gameForRoute(id),null);assert.equal(activityForRoute(id),id);assert.equal(resolveRoute(`#/math/${id}`),'unknown');assert.equal(resolveRoute(`#/math/learn/${id}`),'unknown');assert.equal(isSessionOnly(id),true);
 const c=questCodec(id);let a=c.freshWithConfig({...defaultQuestConfig(id,42),count:1}),s=record(a);validateOrdinaryStart(s);sessions.push(s);validateOrdinaryProof(s,[],[]);assert.throws(()=>validateOrdinarySession({...s,activity:id==='treasure-map'?'number-post':'treasure-map',versions:ordinaryVersions(id==='treasure-map'?'number-post':'treasure-map')}));
 const t=task(a);for(const action of [['hint'],['select',t.target],['check'],['next']] as const){const next=act(a,action);const cp=learningCheckpoint(s,c.encode(next),c.finished(next));const updated:Session={...s,revision:s.revision+1,status:cp.status,snapshot:cp.snapshot};validateOrdinaryTransition(s,updated);validateOrdinaryProof(updated,[],cp.completions??[]);assert.equal(cp.evidence,undefined);a=next;s=updated;}assert.equal(s.status,'completed');assert.throws(()=>validateOrdinaryProof(s,[],[]));const fake:Evidence={id:'fake',learnerId:s.learnerId,sessionId:s.id,activity:id,versions:s.versions,skill:'math.number.compose',challengeId:'fake',ordinal:1,outcome:'correct',assisted:false,observation:{},created:1};assert.throws(()=>checkEvidence(fake,s));}
 const b:LearnerBackup={format:'cruxable-learner-backup',schemaVersion:1,profile:{id:'learner-a',alias:'Synthetic',level:'grade-1',icon:'star',created:0,updated:0},sessions,evidence:[],completions:[]};assert.deepEqual(await readBackup(JSON.stringify(await makeBackup(b)),validateOrdinaryProof),b);
 const q:IntelligenceQuery={learnerId:'learner-a',criterionId:'math.observed.number-builder.required',fromCreated:null,toCreated:null,maxRows:256,maxBytes:65536};const draft:ReadDraft={snapshot:{status:'available',learnerId:q.learnerId,criterionId:q.criterionId,asOf:Date.now(),generation:'generation',authorityEpoch:0,coverage:{status:'complete-selected-slice',visited:sessions.length,omitted:0,unsupported:0,invalid:0,reasons:[]},observations:[],groups:[]},proofs:sessions.map(session=>({session,events:[],completions:[]}))};const read=(d:ReadDraft)=>verifyDraft(d,q,validateOrdinaryProof,performance.now(),()=>true,new AbortController().signal);assert.equal((await read(draft)).coverage.status,'complete-selected-slice');const first=draft.proofs[0]!;assert.equal((await read({...draft,proofs:[{...first,session:{...first.session,snapshot:{}}},...draft.proofs.slice(1)]})).coverage.status,'limited');
});
