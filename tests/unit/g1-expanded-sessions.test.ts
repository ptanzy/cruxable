import assert from 'node:assert/strict';
import {test} from 'vitest';
import {expandedSessions,expandedFamily,expandedSessionFamilies,isSessionOnly,ordinaryVersions} from '../../packages/learner-data/src/session-only';
import {activities,boundedJson,checkEvidence,checkCompletion} from '../../packages/learner-data/src/contracts';
import type {Session,Json,Evidence,Completion} from '../../packages/learner-data/src/contracts';
import {expandedCodec,validateOrdinaryStart,validateOrdinaryTransition,validateOrdinaryProof,validateOrdinarySession} from '../../packages/learner-data/src/session-only-codec';
import {defaultExpandedConfig,expandedEdit,expandedFamilies} from '../../packages/learning-foundations/src/adapter/expanded-play';
import type {ExpandedAction} from '../../packages/learning-foundations/src/adapter/expanded-play';
import {resolveRoute,activityForRoute,gameForRoute} from '../../apps/elementary/src/routes';
import {expandedHref,expandedTitle} from '../../apps/elementary/src/expanded-play-catalog';
import {learningCheckpoint} from '../../apps/elementary/src/learner/evidence-draft';
import {makeBackup,readBackup} from '../../packages/learner-data/src/backup';
import type {LearnerBackup} from '../../packages/learner-data/src/backup';
import {verifyDraft} from '../../packages/learner-data/src/intelligence/reader';
import type {ReadDraft} from '../../packages/learner-data/src/intelligence/reader';
import type {IntelligenceQuery} from '../../packages/learner-data/src/intelligence/types';
const json=(v:unknown):Json=>{boundedJson(v);return v;};
const make=(id:typeof expandedSessions[number],raw?:unknown):Session=>{const c=expandedCodec(expandedFamily(id));return {id:`s-${id}`,learnerId:'learner-a',activity:id,versions:ordinaryVersions(id),revision:0,status:'active',snapshot:json(raw??c.encode(c.fresh()))};};
const completion=(s:Session):Completion=>({id:'completion',learnerId:s.learnerId,sessionId:s.id,scope:'activity',challengeId:'activity'});
const evidence=(s:Session):Evidence=>({id:'fake',learnerId:s.learnerId,sessionId:s.id,activity:s.activity,versions:s.versions,skill:'math.number.compose',challengeId:'fake',ordinal:1,outcome:'correct',assisted:false,observation:{},created:1});
test('expanded IDs are exact and distinct from original game slots, routes and evidence',()=>{
 assert.deepEqual(expandedSessionFamilies,expandedFamilies);assert.equal(activities.length,7);assert.equal(new Set([...activities,...expandedSessions]).size,14);
 for(const id of expandedSessions){const f=expandedFamily(id);const route=resolveRoute(expandedHref(f));assert.equal(route,id);assert.equal(activityForRoute(route),id);assert.equal(gameForRoute(route),null);assert.equal(resolveRoute(`#/math/${f}`),f);assert.equal(resolveRoute(`#/math/learn/${id}`),'unknown');assert.equal(resolveRoute(`#/math/play/${id}/extra`),'unknown');assert.match(expandedTitle(id),/More Challenges/);assert.equal(isSessionOnly(id),true);const s=make(id);validateOrdinaryStart(s);validateOrdinaryProof(s,[],[]);assert.throws(()=>checkEvidence(evidence(s),s));assert.throws(()=>checkCompletion(completion(s),s));}
});
test('expanded recovery preserves seed and rejects cross-family, unsupported visual policy and prepopulated starts',()=>{
 for(const id of expandedSessions){const f=expandedFamily(id),c=expandedCodec(f),config=defaultExpandedConfig(f,0xdecafbad);const a=c.freshWithConfig(config),s=make(id,c.encode(a));assert.deepEqual(c.restore(s.snapshot).snapshot,a.snapshot);validateOrdinaryStart(s);assert.throws(()=>c.freshWithConfig({...config,support:'independent'}));assert.throws(()=>c.restore({phase:'active',state:{config:{...config,support:'independent'},rounds:[[]]}}));const result=expandedEdit(a,['hint']);if(!result.ok)throw Error(result.error.code);const advanced={...s,snapshot:json(c.encode(result.value))};validateOrdinarySession(advanced);assert.throws(()=>validateOrdinaryStart(advanced));assert.throws(()=>validateOrdinarySession({...s,snapshot:make(id==='expanded-balance-it'?'expanded-number-jump':'expanded-balance-it').snapshot}));}
});
test('expanded ordinary saves prove one action and atomic completion without evidence',()=>{
 const id='expanded-balance-it',c=expandedCodec('balance-it');let a=c.freshWithConfig({...defaultExpandedConfig('balance-it',42),count:1}),s=make(id,c.encode(a));validateOrdinaryStart(s);
 const edit=(action:ExpandedAction)=>{const r=expandedEdit(a,action);if(!r.ok)throw Error(r.error.code);const checkpoint=learningCheckpoint(s,c.encode(r.value),c.finished(r.value));const next:Session={...s,revision:s.revision+1,snapshot:checkpoint.snapshot,status:checkpoint.status};validateOrdinaryTransition(s,next);validateOrdinaryProof(next,[],checkpoint.completions??[]);assert.equal(checkpoint.evidence,undefined);a=r.value;s=next;};
 const t=a.snapshot.state.problems[0]!.task;if(t.kind!=='truth')throw Error('task');edit(['hint']);const original=s;const replacement=c.freshWithConfig({...defaultExpandedConfig('balance-it',43),count:1});const changed=expandedEdit(replacement,['hint']);if(!changed.ok)throw Error(changed.error.code);assert.throws(()=>validateOrdinaryTransition(s,{...s,revision:s.revision+1,snapshot:json(c.encode(changed.value))}));edit(['truth',t.left+t.right===t.claimed]);edit(['check']);assert.throws(()=>validateOrdinaryTransition(original,{...s,revision:original.revision+1}));edit(['next']);assert.equal(s.status,'completed');assert.throws(()=>validateOrdinaryProof(s,[],[]));assert.throws(()=>validateOrdinaryProof(s,[evidence(s)],[completion(s)]));assert.throws(()=>validateOrdinaryProof(s,[],[{...completion(s),scope:'challenge'}]));
});
test('expanded backup round-trip and mandatory census proof reject forged history',async()=>{
 const sessions=expandedSessions.map(id=>make(id));const b:LearnerBackup={format:'cruxable-learner-backup',schemaVersion:1,profile:{id:'learner-a',alias:'Synthetic',level:'grade-1',icon:'star',created:0,updated:0},sessions,evidence:[],completions:[]};assert.deepEqual(await readBackup(JSON.stringify(await makeBackup(b)),validateOrdinaryProof),b);
 const q:IntelligenceQuery={learnerId:'learner-a',criterionId:'math.observed.number-builder.required',fromCreated:null,toCreated:null,maxRows:256,maxBytes:65536};const draft:ReadDraft={snapshot:{status:'available',learnerId:q.learnerId,criterionId:q.criterionId,asOf:Date.now(),generation:'generation',authorityEpoch:0,coverage:{status:'complete-selected-slice',visited:sessions.length,omitted:0,unsupported:0,invalid:0,reasons:[]},observations:[],groups:[]},proofs:sessions.map(session=>({session,events:[],completions:[]}))};const read=(d:ReadDraft)=>verifyDraft(d,q,validateOrdinaryProof,performance.now(),()=>true,new AbortController().signal);assert.equal((await read(draft)).coverage.status,'complete-selected-slice');const first=draft.proofs[0]!;assert.equal((await read({...draft,proofs:[{...first,session:{...first.session,snapshot:{}}},...draft.proofs.slice(1)]})).coverage.status,'limited');
});
