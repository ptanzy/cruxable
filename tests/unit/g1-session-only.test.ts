import assert from 'node:assert/strict';
import {test} from 'vitest';
import {activities,validActivity,checkSession,checkEvidence,checkCompletion,boundedJson} from '../../packages/learner-data/src/contracts';
import type {Session,Evidence,Completion,Json} from '../../packages/learner-data/src/contracts';
import {lessonContents,toolContents,lessonSessions,toolSessions,ordinaryVersions,isLessonSession,lessonContent,toolContent,isSessionOnly} from '../../packages/learner-data/src/session-only';
import type {LessonSessionId,ToolSessionId} from '../../packages/learner-data/src/session-only';
import {lessonCodec,toolCodec,lessonEdit,toolEdit,validateOrdinaryProof,validateOrdinarySession,validateOrdinaryStart,validateOrdinaryTransition} from '../../packages/learner-data/src/session-only-codec';
import {lessonDefinition,starterLessonIds} from '../../packages/learning-foundations/src/adapter/starter-lessons';
import {starterToolIds} from '../../packages/learning-foundations/src/adapter/number-lab';
import {resolveRoute,activityForRoute,gameForRoute} from '../../apps/elementary/src/routes';
import {lessonCards,toolCards,lessonPages} from '../../apps/elementary/src/ordinary-catalog-data';
import {checkpointVersions} from '../../apps/elementary/src/learner/versions';
import {learningCheckpoint} from '../../apps/elementary/src/learner/evidence-draft';
import {makeBackup,readBackup,validateBackupPayload} from '../../packages/learner-data/src/backup';
import type {LearnerBackup} from '../../packages/learner-data/src/backup';
import {SessionSave} from '../../apps/elementary/src/learner/session-save';
import {verifyDraft} from '../../packages/learner-data/src/intelligence/reader';
import type {ReadDraft} from '../../packages/learner-data/src/intelligence/reader';
import type {IntelligenceQuery} from '../../packages/learner-data/src/intelligence/types';
const json=(v:unknown):Json=>{boundedJson(v);return v;};
function fresh(id:LessonSessionId|ToolSessionId):Session{
 const snapshot=isLessonSession(id)?lessonCodec(lessonContent(id)).encode(lessonCodec(lessonContent(id)).fresh()):toolCodec(toolContent(id)).encode(toolCodec(toolContent(id)).fresh());
 return {id:`s-${id}`,learnerId:'learner-a',activity:id,versions:ordinaryVersions(id),revision:0,status:'active',snapshot:json(snapshot)};
}
function completed():Session{
 const c=lessonCodec('same-amount');let a=c.fresh();
 for(const step of lessonDefinition(a.snapshot.state.config).steps){if(step.purpose==='guided'||step.purpose==='independent'){assert.equal(step.task.kind,'equal');if(step.task.kind!=='equal')throw Error('task');const r=lessonEdit(a,{type:'submit',response:{amount:step.task.target}});if(!r.ok)throw Error(r.error.code);a=r.value;}
 const r=lessonEdit(a,{type:'advance'});if(!r.ok)throw Error(r.error.code);a=r.value;}
 return {...fresh('lesson-same-amount'),status:'completed',revision:8,snapshot:json(c.encode(a))};
}
const completion=(s:Session):Completion=>({id:'completion',learnerId:s.learnerId,sessionId:s.id,scope:'activity',challengeId:'activity'});
const evidence=(s:Session):Evidence=>({id:'fake-evidence',learnerId:s.learnerId,sessionId:s.id,activity:s.activity,versions:s.versions,skill:'math.number.compose',challengeId:'fake',ordinal:1,outcome:'correct',assisted:false,observation:{},created:1});
function backup(sessions:Session[],completions:Completion[]=[]):LearnerBackup{return {format:'cruxable-learner-backup',schemaVersion:1,profile:{id:'learner-a',alias:'Synthetic',icon:'star',level:'grade-1',created:0,updated:0},sessions,evidence:[],completions};}
test('G1 ordinary identities match content catalog, route and version; legacy game list unchanged',()=>{
 assert.deepEqual(lessonContents,starterLessonIds);assert.deepEqual(toolContents,starterToolIds);assert.deepEqual(lessonCards.map(c=>c.id),lessonSessions);assert.deepEqual(toolCards.map(c=>c.id),toolSessions);
 assert.equal(activities.length,7);assert.equal(new Set([...activities,...lessonSessions,...toolSessions]).size,40);
 for(const id of [...lessonSessions,...toolSessions]){const mode=isLessonSession(id)?'learn':'explore';const route=resolveRoute(`#/math/${mode}/${id}`);assert.equal(route,id);assert.equal(activityForRoute(route),id);assert.equal(gameForRoute(route),null);assert.equal(resolveRoute(`#/math/${mode==='learn'?'explore':'learn'}/${id}`),'unknown');assert.equal(resolveRoute(`#/math/${id}`),'unknown');assert.equal(resolveRoute(`#/math/${mode}/${id}/extra`),'unknown');assert.deepEqual(checkpointVersions(id),ordinaryVersions(id));assert.equal(validActivity(id),true);}
 for(const route of ['#/math/learn','#/math/explore','#/math/play'])assert.equal(activityForRoute(resolveRoute(route)),null);
 for(const id of ['lesson-unknown','explore-unknown','__proto__','lesson-constructor','learn'])assert.equal(validActivity(id),false);
});
test('G1 ordinary sessions reject wrong identity, version, malformed state and unsupported completion',()=>{
 for(const id of [...lessonSessions,...toolSessions]){const s=fresh(id);validateOrdinaryProof(s,[],[]);assert.throws(()=>validateOrdinarySession({...s,versions:{...s.versions,configVersion:2}}));assert.throws(()=>validateOrdinarySession({...s,snapshot:{phase:'active',state:{}}}));assert.throws(()=>validateOrdinarySession({...s,status:'completed'}));assert.throws(()=>validateOrdinarySession({...s,snapshot:fresh(id===lessonSessions[0]?lessonSessions[1]!:lessonSessions[0]!).snapshot}));assert.throws(()=>checkEvidence(evidence(s),s));assert.throws(()=>checkCompletion(completion(s),s));assert.throws(()=>validateOrdinaryProof(s,[evidence(s)],[]));assert.throws(()=>validateOrdinaryProof(s,[],[completion(s)]));validateOrdinaryProof({...s,status:'abandoned'},[],[]);}
 const s=completed(),c=completion(s);validateOrdinaryProof(s,[],[c]);assert.throws(()=>validateOrdinaryProof(s,[],[]));assert.throws(()=>validateOrdinaryProof(s,[],[c,c]));assert.throws(()=>validateOrdinaryProof(s,[],[{...c,scope:'challenge'}]));assert.throws(()=>validateOrdinaryProof(s,[],[{...c,challengeId:'wrong'}]));assert.throws(()=>validateOrdinarySession({...s,status:'abandoned'}));
});
test('G1 ordinary checkpoint only emits ordinary activity completion; no challenge or evidence',()=>{
 const s=completed(),old=fresh('lesson-same-amount');const active=learningCheckpoint(old,old.snapshot,false);assert.deepEqual(active,{snapshot:old.snapshot,status:'active'});
 const final=learningCheckpoint(old,s.snapshot,true);assert.equal(final.status,'completed');assert.equal(final.evidence,undefined);assert.equal(final.completions?.length,1);assert.equal(final.completions?.[0]?.scope,'activity');validateOrdinaryProof({...old,status:'completed',revision:1,snapshot:s.snapshot},[],final.completions??[]);
 assert.throws(()=>learningCheckpoint(old,old.snapshot,false,{challengeId:'forged',skill:'math.number.compose',outcome:'correct',assisted:false,challengeCompleted:true,observation:{}}));
 assert.throws(()=>learningCheckpoint(fresh('explore-number-chart'),fresh('explore-number-chart').snapshot,true));
});
test('G1 ordinary backups preserve all identities, reject foreign/duplicate/forged records and replay semantic proofs',async()=>{
 const sessions=[...lessonSessions.filter(id=>id!=='lesson-same-amount').map(fresh),...toolSessions.map(fresh),completed()];const b=backup(sessions,[completion(sessions.at(-1)!)]);const envelope=await makeBackup(b);assert.deepEqual(await readBackup(JSON.stringify(envelope),validateOrdinaryProof),b);
 assert.throws(()=>validateBackupPayload({...b,sessions:[...sessions,{...sessions[0],id:'another'}]}));assert.throws(()=>validateBackupPayload({...b,evidence:[evidence(sessions[0]!)]}));assert.throws(()=>validateBackupPayload({...b,completions:[]}));assert.throws(()=>validateBackupPayload({...b,sessions:[{...sessions[0],learnerId:'foreign'},...sessions.slice(1)]}));
 const forged=await makeBackup({...b,sessions:[{...sessions[0]!,snapshot:fresh('explore-number-chart').snapshot},...sessions.slice(1)]});await assert.rejects(readBackup(JSON.stringify(forged),validateOrdinaryProof));
});
test('G1 ordinary save coordinator retains exact retry and identity',async()=>{
 const s=fresh('explore-number-chart');const attempts:unknown[]=[];let reject=true;
 const saver=new SessionSave({commit:async(access,change)=>{assert.equal(access.learnerId,s.learnerId);assert.equal(change.session.activity,s.activity);assert.equal(change.evidence,undefined);attempts.push(structuredClone(change));if(reject)throw Error('test');return change.session.revision;}},{learnerId:s.learnerId},s);
 assert.equal(await saver.save(learningCheckpoint(s,s.snapshot,false)),false);assert.equal(await saver.leave(),false);reject=false;assert.equal(await saver.retry(),true);assert.deepEqual(attempts[0],attempts[1]);assert.equal(saver.session().revision,1);assert.equal(await saver.leave(),true);
 assert.throws(()=>new SessionSave({commit:async()=>0},{learnerId:'foreign'},s));
});
test('G1 ordinary proof is mandatory for a complete selected slice; malformed ordinary state cannot be silently ignored',async()=>{
 const q:IntelligenceQuery={learnerId:'learner-a',criterionId:'math.observed.number-builder.required',fromCreated:null,toCreated:null,maxRows:256,maxBytes:65536};
 const s=fresh('explore-number-chart');const draft:ReadDraft={snapshot:{status:'available',learnerId:q.learnerId,criterionId:q.criterionId,asOf:Date.now(),generation:'generation',authorityEpoch:0,coverage:{status:'complete-selected-slice',visited:1,omitted:0,unsupported:0,invalid:0,reasons:[]},observations:[],groups:[]},proofs:[{session:s,events:[],completions:[]}]};
 const read=(d:ReadDraft,validator?:typeof validateOrdinaryProof)=>verifyDraft(d,q,validator,performance.now(),()=>true,new AbortController().signal);
 assert.equal((await read(draft,validateOrdinaryProof)).coverage.status,'complete-selected-slice');assert.equal((await read(draft)).coverage.status,'limited');assert.equal((await read({...draft,proofs:[{session:{...s,snapshot:{}},events:[],completions:[]}]},validateOrdinaryProof)).coverage.status,'limited');assert.equal((await read({...draft,proofs:[{session:s,events:[evidence(s)],completions:[]}]},validateOrdinaryProof)).coverage.status,'limited');
});

test('G1 ordinary start accepts only trusted initial state; backup proof is distinct',()=>{
 for(const id of [...lessonSessions,...toolSessions])validateOrdinaryStart(fresh(id));
 const s=fresh('lesson-same-amount'),c=lessonCodec('same-amount'),r=lessonEdit(c.fresh(),{type:'advance'});if(!r.ok)throw Error(r.error.code);
 const advanced={...s,snapshot:json(c.encode(r.value))};validateOrdinarySession(advanced);assert.throws(()=>validateOrdinaryStart(advanced),/INVALID_INITIAL_STATE/);assert.throws(()=>validateOrdinaryStart({...s,revision:1}));assert.throws(()=>validateOrdinaryStart(completed()));
 const t=fresh('explore-number-chart'),tc=toolCodec('number-chart'),edit=toolEdit(tc.fresh(),{type:'chart-mode',mode:'patterns'});if(!edit.ok)throw Error(edit.error.code);assert.throws(()=>validateOrdinaryStart({...t,snapshot:json(tc.encode(edit.value))}),/INVALID_INITIAL_STATE/);
});
test('G1 ordinary lesson transition validates single action and rejects valid history replacement',()=>{
 const c=lessonCodec('same-amount');let a=c.fresh(),s=fresh('lesson-same-amount');
 const edit=(action:Parameters<typeof lessonEdit>[1])=>{const r=lessonEdit(a,action);if(!r.ok)throw Error(r.error.code);const next:Session={...s,revision:s.revision+1,status:c.finished(r.value)?'completed':'active',snapshot:json(c.encode(r.value))};validateOrdinaryTransition(s,next);a=r.value;s=next;};
 edit({type:'advance'});edit({type:'submit',response:{amount:4}});edit({type:'hint'});edit({type:'submit',response:{amount:5}});
 const before=s;const other=c.fresh();let alternative=lessonEdit(other,{type:'advance'});if(!alternative.ok)throw Error(alternative.error.code);alternative=lessonEdit(alternative.value,{type:'submit',response:{amount:5}});if(!alternative.ok)throw Error(alternative.error.code);
 const unrelated={...s,revision:s.revision+1,snapshot:json(c.encode(alternative.value))};validateOrdinarySession(unrelated);assert.throws(()=>validateOrdinaryTransition(s,unrelated),/INVALID_TRANSITION/);
 assert.throws(()=>validateOrdinaryTransition(s,{...s,revision:s.revision+1}),/INVALID_TRANSITION/);
 assert.throws(()=>validateOrdinaryTransition(s,{...completed(),id:s.id,revision:s.revision+1}),/INVALID_TRANSITION/);
 edit({type:'advance'});edit({type:'advance'});edit({type:'submit',response:{amount:6}});edit({type:'advance'});edit({type:'submit',response:{amount:8}});edit({type:'advance'});assert.equal(s.status,'completed');
 assert.throws(()=>validateOrdinaryTransition(s,{...s,revision:s.revision+1}),/INVALID_TRANSITION/);assert.equal(before.status,'active');
});
test('G1 ordinary workspace transitions prove prior edits, undo, reset and discoveries',()=>{
 const c=toolCodec('number-pieces');let a=c.fresh(),s=fresh('explore-number-pieces');
 const edit=(action:Parameters<typeof toolEdit>[1])=>{const r=toolEdit(a,action);if(!r.ok)throw Error(r.error.code);const next={...s,revision:s.revision+1,snapshot:json(c.encode(r.value))};validateOrdinaryTransition(s,next);a=r.value;s=next;};
 const add=(count:number)=>({type:'quantity',action:{type:'add',pile:'left',denomination:1,count}} as const);
 edit(add(10));edit(add(4));edit({type:'submit-discovery'});edit({type:'quantity',action:{type:'exchange',pile:'left',recipe:'ones-to-ten'}});edit({type:'submit-discovery'});edit({type:'undo'});edit({type:'reset-workspace'});assert.equal(a.snapshot.state.discoveries.length,2);
 const forged={...s,revision:s.revision+1,snapshot:json(c.encode(c.fresh()))};validateOrdinarySession(forged);assert.throws(()=>validateOrdinaryTransition(s,forged),/INVALID_TRANSITION/);
 const t=fresh('explore-number-chart'),tc=toolCodec('number-chart');const mode=toolEdit(tc.fresh(),{type:'chart-mode',mode:'patterns'});if(!mode.ok)throw Error(mode.error.code);const seven=toolEdit(mode.value,{type:'interval',interval:7});if(!seven.ok)throw Error(seven.error.code);
 const skipped={...t,revision:1,snapshot:json(tc.encode(seven.value))};validateOrdinarySession(skipped);assert.throws(()=>validateOrdinaryTransition(t,skipped),/INVALID_TRANSITION/);
 const intermediate={...t,revision:1,snapshot:json(tc.encode(mode.value))};validateOrdinaryTransition(t,intermediate);validateOrdinaryTransition(intermediate,{...skipped,revision:2});
});

test('G1-02 grouped lesson catalog: every lesson exactly once, bounded per-query pages',()=>{
 const grouped=lessonPages.flatMap(p=>p.cards.map(c=>c.id));assert.equal(new Set(grouped).size,26);assert.deepEqual([...grouped].sort(),[...lessonSessions].sort());assert.ok(lessonPages.every(p=>p.cards.length>0&&p.cards.length<=7));assert.equal(lessonPages[0]!.title,'Numbers');assert.equal(lessonPages[0]!.cards.length,6);
});

test('G1-02 rack and line ordinary saves require one actual action and preserve discoveries',()=>{
 for(const id of ['explore-number-rack','explore-number-line'] as const){
  const c=toolCodec(toolContent(id));let a=c.fresh(),s=fresh(id);
  const edit=(action:Parameters<typeof toolEdit>[1])=>{const r=toolEdit(a,action);if(!r.ok)throw Error(r.error.code);const next={...s,revision:s.revision+1,snapshot:json(c.encode(r.value))};validateOrdinaryTransition(s,next);a=r.value;s=next;};
  validateOrdinaryStart(s);
  const first=id==='explore-number-rack'?{type:'rack-row',row:0,count:5} as const:{type:'line-jump',delta:5} as const;
  const second=id==='explore-number-rack'?{type:'rack-row',row:1,count:5} as const:{type:'line-jump',delta:5} as const;
  const x=toolEdit(a,first);if(!x.ok)throw Error(x.error.code);const y=toolEdit(x.value,second);if(!y.ok)throw Error(y.error.code);
  assert.throws(()=>validateOrdinaryTransition(s,{...s,revision:1,snapshot:json(c.encode(y.value))}),/INVALID_TRANSITION/);
  edit(first);edit(second);edit({type:'submit-discovery'});edit({type:'reset-workspace'});validateOrdinaryProof(s,[],[]);
  assert.throws(()=>validateOrdinaryTransition(s,{...s,revision:s.revision+1,snapshot:json(c.encode(c.fresh()))}),/INVALID_TRANSITION/);
  assert.equal(a.snapshot.state.discoveries.length,1);assert.equal(c.finished(a),false);
 }
});

test('frame move is one acknowledged session edit, not two writes or replacement history',()=>{
 const c=toolCodec('number-frames');let a=c.fresh(),s=fresh('explore-number-frames');
 const edit=(action:Parameters<typeof toolEdit>[1])=>{const r=toolEdit(a,action);if(!r.ok)throw Error(r.error.code);const next:Session={...s,revision:s.revision+1,snapshot:json(c.encode(r.value))};validateOrdinaryTransition(s,next);validateOrdinaryProof(next,[],[]);a=r.value;s=next;};
 edit({type:'cell',index:0,color:2});const old=s;edit({type:'frame-move',from:0,to:12});assert.equal(s.revision,2);assert.deepEqual(c.restore(s.snapshot).snapshot,a.snapshot);const cleared=toolEdit(c.restore(old.snapshot),{type:'cell',index:0,color:0});assert.ok(cleared.ok);const added=toolEdit(cleared.value,{type:'cell',index:12,color:2});assert.ok(added.ok);const other={...s,snapshot:json(c.encode(added.value))};validateOrdinarySession(other);assert.throws(()=>validateOrdinaryTransition(old,other),/INVALID_TRANSITION/);edit({type:'undo'});assert.deepEqual(a.snapshot.state.current,c.restore(old.snapshot).snapshot.state.current);
});
