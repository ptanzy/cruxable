/** Synthetic real IndexedDB fixture; never part of the production build. */
import {SyntheticAdultAuth} from '../../../packages/identity/src/index';
import {LearnerRepository} from '../../../packages/learner-data/src/repository';
import {boundedJson,isLegacyActivity} from '../../../packages/learner-data/src/contracts';
import type {Json,Session,IntelligenceQuery} from '../../../packages/learner-data/src/contracts';
import {ordinaryVersions} from '../../../packages/learner-data/src/session-only';
import {defaultExpandedConfig,expandedEdit} from '../../../packages/learning-foundations/src/adapter/expanded-play';
import {defaultQuestConfig,questEdit} from '../../../packages/learning-foundations/src/adapter/number-quests';
import {questCodec,expandedCodec,lessonCodec,toolCodec,lessonEdit,toolEdit,validateOrdinaryProof} from '../../../packages/learner-data/src/session-only-codec';
import {lessonDefinition} from '../../../packages/learning-foundations/src/adapter/starter-lessons';
import type {Result} from '../../../packages/learning-foundations/src/runtime/index';
import {readBackup} from '../../../packages/learner-data/src/backup';
import type {SemanticBackupValidator} from '../../../packages/learner-data/src/backup';
import {checkpointVersions} from '../../../apps/elementary/src/learner/versions';
import {learningCheckpoint} from '../../../apps/elementary/src/learner/evidence-draft';
import {SessionSave} from '../../../apps/elementary/src/learner/session-save';
import {createSession} from '../../../apps/elementary/src/number-builder/session';
import {dispatchNumberBuilderEvidence} from '../../../apps/elementary/src/number-builder/evidence';
import {encodeNumberBuilderSession} from '../../../apps/elementary/src/number-builder/recovery';
import {validateNumberBuilderBackup} from '../../../apps/elementary/src/number-builder/backup-proof';
function assert(ok:unknown,message:string):asserts ok {if(!ok)throw Error(message);}
const get=<T>(r:Result<T>):T=>{if(!r.ok)throw Error(r.error.code);return r.value;};
const json=(v:unknown):Json=>{boundedJson(v);return v;};
const proof:SemanticBackupValidator=(s,e,c)=>{if(s.activity==='number-builder')validateNumberBuilderBackup(s,e,c);else{assert(!isLegacyActivity(s.activity),'unexpected legacy identity');validateOrdinaryProof(s,e,c);}};
async function rejects(run:()=>Promise<unknown>){let rejected=false;try{await run();}catch{rejected=true;}assert(rejected,'expected rejection');}
export async function exerciseOrdinarySessions(){
 const name=`crx-g1-fixture-${crypto.randomUUID()}`,repo=await LearnerRepository.open(name),auth=new SyntheticAdultAuth('adult-a');const checks:string[]=[];
 try{
  await auth.signIn();const actor=auth.access();await repo.register(actor);await auth.reauthenticate();await repo.activateDevice(actor);
  const profile=await repo.createProfile(actor,{alias:'Synthetic G1',icon:'star',level:'grade-1'},'manager');await auth.reauthenticate();await repo.provision(actor,profile.id,true);const access=await repo.unlock(profile.id);
  const original=createSession(2,1,0),legacy=await repo.start(access,'number-builder',encodeNumberBuilderSession(original),checkpointVersions('number-builder'));
  const legacySaver=new SessionSave(repo,access,legacy),next=dispatchNumberBuilderEvidence(original,{type:'hint'});assert(next.evidence,'legacy hint');assert(await legacySaver.save(learningCheckpoint(legacy,encodeNumberBuilderSession(next.session),false,next.evidence)),'legacy evidence save');
  const q:IntelligenceQuery={learnerId:profile.id,criterionId:'math.observed.number-builder.required',fromCreated:null,toCreated:null,maxRows:256,maxBytes:65536};
  const read=()=>repo.readIntelligenceEvidence(actor,profile.id,q,undefined,proof);
  const checkSlice=async()=>{const snapshot=await read();assert(snapshot.coverage.status==='complete-selected-slice'&&snapshot.observations.length===1&&snapshot.observations[0]?.outcome==='hint','legacy slice preserved');return snapshot;};
  const certify=async()=>{for(let i=0;i<20;i++){const p=await repo.prepareIntelligenceHistory(actor,profile.id,proof);if(p.status==='complete')return;assert(p.status==='working','certification '+p.status);}throw Error('certification limit');};
  await checkSlice();await certify();const prior=await checkSlice();checks.push('legacy-certified-before-expansion');
  const lc=lessonCodec('same-amount'),tc=toolCodec('number-chart');let lesson=lc.fresh(),tool=tc.fresh();
  const l=await repo.start(access,'lesson-same-amount',json(lc.encode(lesson)),ordinaryVersions('lesson-same-amount'));
  const t=await repo.start(access,'explore-number-chart',json(tc.encode(tool)),ordinaryVersions('explore-number-chart'));
  assert(!await repo.intelligenceSnapshotCurrent(actor,prior),'new session invalidates old inventory');const ls=new SessionSave(repo,access,l),ts=new SessionSave(repo,access,t);
  tool=get(toolEdit(tool,{type:'chart-mode',mode:'patterns'}));assert(await ts.save(learningCheckpoint(t,tc.encode(tool),false)),'chart mode save');tool=get(toolEdit(tool,{type:'interval',interval:7}));assert(await ts.save(learningCheckpoint(ts.session(),tc.encode(tool),false)),'tool save');
  lesson=get(lessonEdit(lesson,{type:'advance'}));assert(await ls.save(learningCheckpoint(l,lc.encode(lesson),false)),'lesson save');
  const restoredTool=await repo.resume(access,t.activity),restoredLesson=await repo.resume(access,l.activity);assert(restoredTool&&restoredLesson&&tc.restore(restoredTool.snapshot).snapshot.state.config.contentId==='number-chart'&&lc.restore(restoredLesson.snapshot).snapshot.state.cursor===1,'distinct recovered slots');
  assert((await repo.activityCards(access,[l.activity,t.activity,'number-builder'])).every(row=>row.active),'all three active');checks.push('independent-slots-and-recovery');
  await rejects(()=>repo.start(access,'lesson-groups-of-ten',json(tc.encode(tool)),ordinaryVersions('lesson-groups-of-ten')));
  const bad=ts.session();await rejects(()=>repo.start(access,'explore-number-chart',json(tc.encode(tool)),ordinaryVersions('explore-number-chart'),{id:bad.id,revision:bad.revision}));
  const unrelated=get(toolEdit(get(toolEdit(tc.fresh(),{type:'chart-mode',mode:'patterns'})),{type:'interval',interval:3}));await rejects(()=>repo.commit(access,{operationId:'unrelated',expectedRevision:bad.revision,session:{...bad,revision:bad.revision+1,snapshot:json(tc.encode(unrelated))}}));assert((await repo.resume(access,t.activity))?.revision===bad.revision,'invalid transition kept prior state');
  await rejects(()=>repo.commit(access,{operationId:'bad',expectedRevision:bad.revision,session:{...bad,revision:bad.revision+1,snapshot:{phase:'active',state:{}}}}));
  await rejects(()=>repo.commit(access,{operationId:'bad-evidence',expectedRevision:bad.revision,session:{...bad,revision:bad.revision+1},evidence:{id:'forged',learnerId:profile.id,sessionId:bad.id,activity:bad.activity,versions:bad.versions,skill:'math.number.compose',challengeId:'fake',ordinal:bad.revision+1,outcome:'correct',assisted:false,observation:{},created:Date.now()}}));checks.push('reject-forged-progress-and-evidence');
  await checkSlice();await certify();await checkSlice();checks.push('mixed-census-and-dirty-repair');
  for(const step of lessonDefinition(lesson.snapshot.state.config).steps.slice(1)){
   if(step.purpose==='guided'||step.purpose==='independent'){assert(step.task.kind==='equal','equal task');lesson=get(lessonEdit(lesson,{type:'submit',response:{amount:step.task.target}}));assert(await ls.save(learningCheckpoint(ls.session(),lc.encode(lesson),false)),'lesson response');}
   lesson=get(lessonEdit(lesson,{type:'advance'}));assert(await ls.save(learningCheckpoint(ls.session(),lc.encode(lesson),lc.finished(lesson))),'lesson step');
  }
  assert(lc.finished(lesson)&&!await repo.resume(access,l.activity),'lesson terminal');assert((await repo.activityCards(access,[l.activity]))[0]?.completed,'lesson card complete');assert(await repo.resume(access,t.activity),'explore remains active');
  await certify();await checkSlice();checks.push('completion-does-not-project-evidence');
  // Expanded Number Builder and the original game use separate slots and proof rules.
  const ec=expandedCodec('number-builder');let expanded=ec.freshWithConfig({...defaultExpandedConfig('number-builder',2),count:1});
  const es=await repo.start(access,'expanded-number-builder',json(ec.encode(expanded)),ordinaryVersions('expanded-number-builder'));const saver=new SessionSave(repo,access,es);
  expanded=get(expandedEdit(expanded,['piece',10,1]));assert(await saver.save(learningCheckpoint(es,ec.encode(expanded),false)),'expanded move save');
  const expandedSaved=await repo.resume(access,es.activity);assert(expandedSaved&&ec.restore(expandedSaved.snapshot).snapshot.state.rounds[0]?.length===1,'expanded slot restored');assert((await repo.resume(access,'number-builder'))?.id===legacy.id,'original slot retained');
  const forged=get(expandedEdit(ec.freshWithConfig({...defaultExpandedConfig('number-builder',3),count:1}),['piece',10,1]));await rejects(()=>repo.commit(access,{operationId:'forged-expanded',expectedRevision:expandedSaved.revision,session:{...expandedSaved,revision:expandedSaved.revision+1,snapshot:json(ec.encode(forged))}}));
  await certify();await checkSlice();checks.push('expanded-ordinary-slot-and-legacy-proof');
  for(const id of ['treasure-map','number-post'] as const){const qc=questCodec(id);let game=qc.freshWithConfig(defaultQuestConfig(id,42));const qs=await repo.start(access,id,json(qc.encode(game)),ordinaryVersions(id)),save=new SessionSave(repo,access,qs);const target=game.snapshot.state.problems[0]!.task.target;
   game=get(questEdit(game,['select',target]));assert(await save.save(learningCheckpoint(qs,qc.encode(game),false)),'quest choice saved');game=get(questEdit(game,['check']));assert(await save.save(learningCheckpoint(save.session(),qc.encode(game),false)),'quest check saved');const resumed=await repo.resume(access,id);assert(resumed&&qc.restore(resumed.snapshot).snapshot.state.passed,'quest restored exact progress');}
  await certify();await checkSlice();checks.push('new-quests-save-recovery-and-legacy-proof');
  const bc=questCodec('number-balancer');let balancer=bc.freshWithConfig(defaultQuestConfig('number-balancer',42));const bs=await repo.start(access,'number-balancer',json(bc.encode(balancer)),ordinaryVersions('number-balancer')),bsave=new SessionSave(repo,access,bs);
  balancer=get(questEdit(balancer,['move',1,10]));assert(await bsave.save(learningCheckpoint(bs,bc.encode(balancer),false)),'digit transfer saved');const resumedBalancer=await repo.resume(access,'number-balancer');assert(resumedBalancer&&JSON.stringify(bc.restore(resumedBalancer.snapshot).snapshot.state.balance?.operands)==='[40,4]','digit transfer restored');
  const wrongHistory=get(questEdit(bc.freshWithConfig(defaultQuestConfig('number-balancer',42)),['move',1,1]));await rejects(()=>repo.commit(access,{operationId:'alternate-balancer',expectedRevision:resumedBalancer.revision,session:{...resumedBalancer,revision:resumedBalancer.revision+1,snapshot:json(bc.encode(wrongHistory))}}));
  await certify();await checkSlice();checks.push('balancer-session-isolation-and-exact-move');
  const xc=toolCodec('number-balancer');let explore=xc.fresh();const xs=await repo.start(access,'explore-number-balancer',json(xc.encode(explore)),ordinaryVersions('explore-number-balancer')),xsave=new SessionSave(repo,access,xs);
  explore=get(toolEdit(explore,{type:'digit-transfer',from:0,place:10}));assert(await xsave.save(learningCheckpoint(xs,xc.encode(explore),false)),'bidirectional explore saved');const restoredExplore=await repo.resume(access,'explore-number-balancer');assert(restoredExplore&&JSON.stringify(xc.restore(restoredExplore.snapshot).snapshot.state.current)==='{"tool":"number-balancer","operands":[0,44],"target":44}','explore exact recovery');assert((await repo.resume(access,'number-balancer'))?.id===bs.id,'Play slot unaffected');await certify();await checkSlice();checks.push('balancer-explore-independent-slot');
  const restartCodec=questCodec('number-post'),oldPost=await repo.resume(access,'number-post');assert(oldPost,'post slot before restart');const freshPost=json(restartCodec.encode(restartCodec.freshWithConfig(defaultQuestConfig('number-post',43))));
  await rejects(()=>repo.start(access,'number-post',freshPost,ordinaryVersions('number-post'),{id:oldPost.id,revision:oldPost.revision-1}));assert((await repo.resume(access,'number-post'))?.id===oldPost.id,'stale restart retained acknowledged slot');
  const restarted=await repo.start(access,'number-post',freshPost,ordinaryVersions('number-post'),{id:oldPost.id,revision:oldPost.revision});assert(restarted.id!==oldPost.id&&restarted.revision===0&&(await repo.resume(access,'number-post'))?.id===restarted.id,'restart uses new slot');assert((await repo.resume(access,'number-builder'))?.id===legacy.id,'restart preserves original slot');await certify();await checkSlice();checks.push('ordinary-restart-fenced-and-abandoned');
  await auth.reauthenticate();const envelope=await repo.exportProfile(actor,profile.id),backup=await readBackup(JSON.stringify(envelope),proof);assert(backup.sessions.length===9&&backup.evidence.length===1&&backup.completions.length===1,'mixed backup exact inventory');assert(backup.sessions.some(s=>s.id===oldPost.id&&s.status==='abandoned'&&s.revision===oldPost.revision+1),'restart retains abandoned record');assert(backup.completions[0]?.sessionId===l.id,'lesson completion only');
  const second=await repo.createProfile(actor,{alias:'Other synthetic',icon:'star',level:'grade-1'},'manager');await auth.reauthenticate();await repo.provision(actor,second.id,true);const other=await repo.unlock(second.id);assert(!await repo.resume(other,t.activity)&&!await repo.resume(other,'number-balancer')&&!await repo.resume(other,'explore-number-balancer'),'other learner isolated');await rejects(()=>repo.commit(other,{operationId:'foreign',expectedRevision:bad.revision,session:{...bad,revision:bad.revision+1}}));checks.push('backup-and-learner-isolation');
  // Rebuild must replay ordinary semantic proof, not merely count an unobserved session.
  const raw=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open(name);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
  const write=(s:Session)=>new Promise<void>((resolve,reject)=>{const tx=raw.transaction('sessions','readwrite');tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error);tx.objectStore('sessions').put(s);});
  try{const intact=ts.session();await write({...intact,snapshot:{}});await repo.prepareIntelligenceHistory(actor,profile.id,proof,undefined,true);const refused=await read();assert(refused.coverage.status==='limited'&&!refused.observations.length,'invalid ordinary record refused');await write(intact);await certify();await checkSlice();}finally{raw.close();}checks.push('malformed-ordinary-history-fails-closed');
  return {checks};
 }finally{auth.dispose();repo.close();indexedDB.deleteDatabase(name);}
}
