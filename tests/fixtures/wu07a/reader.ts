/** Synthetic actual-adapter/IndexedDB fixture. No learner data from outside the lab. */
import {SyntheticAdultAuth} from '../../../packages/identity/src/index';
import {LearnerRepository} from '../../../packages/learner-data/src/repository';
import type {ActivityId,IntelligenceQuery} from '../../../packages/learner-data/src/contracts';
import type {SemanticBackupValidator} from '../../../packages/learner-data/src/backup';
import {criteria} from '../../../packages/intelligence-contracts/src/catalog';
import {describe} from '../../../apps/elementary/src/intelligence/describe';
import {checkpointVersions} from '../../../apps/elementary/src/learner/versions';
import {learningCheckpoint} from '../../../apps/elementary/src/learner/evidence-draft';
import type {EvidenceDraft} from '../../../apps/elementary/src/learner/evidence-draft';
import {SessionSave} from '../../../apps/elementary/src/learner/session-save';
import type {ActivityCodec} from '../../../apps/elementary/src/learner/codec';
import {createSession} from '../../../apps/elementary/src/number-builder/session';
import type {SessionAction} from '../../../apps/elementary/src/number-builder/session';
import {dispatchNumberBuilderEvidence} from '../../../apps/elementary/src/number-builder/evidence';
import {encodeNumberBuilderSession,restoreNumberBuilderSession} from '../../../apps/elementary/src/number-builder/recovery';
import {validateNumberBuilderBackup} from '../../../apps/elementary/src/number-builder/backup-proof';
import {dispatchPracticeEvidence} from '../../../apps/elementary/src/activity-shared/evidence';
import {practiceCodec,validatePracticeBackup} from '../../../apps/elementary/src/activity-shared/recovery';
import type {PracticeView} from '../../../apps/elementary/src/activity-shared/recovery';
import {dispatchAdventureEvidence} from '../../../apps/elementary/src/adventure-shared/evidence';
import {adventureCodec,validateAdventureBackup} from '../../../apps/elementary/src/adventure-shared/recovery';
import type {AdventureView} from '../../../apps/elementary/src/adventure-shared/recovery';
import {createFactoryBuild,defaultFactoryBuildConfig,factoryBuildDefinition} from '@cruxable/learning-foundations/factory-build';
import type {Action as PracticeAction} from '@cruxable/learning-foundations/factory-build';
import {createFactoryBreak,defaultFactoryBreakConfig,factoryBreakDefinition} from '@cruxable/learning-foundations/factory-break';
import {createMakeTen,defaultMakeTenConfig,makeTenDefinition} from '@cruxable/learning-foundations/make-ten';
import {createNumberJump,defaultNumberJumpConfig,numberJumpDefinition} from '@cruxable/learning-foundations/number-jump';
import type {Action as AdventureAction} from '@cruxable/learning-foundations/number-jump';
import {createBalanceIt,defaultBalanceItConfig,balanceItDefinition} from '@cruxable/learning-foundations/balance-it';
import {createNumberExplorer,defaultNumberExplorerConfig,numberExplorerDefinition} from '@cruxable/learning-foundations/number-explorer';
import type {Activity,Result} from '@cruxable/learning-foundations/runtime';
import {boundedJson} from '../../../packages/learner-data/src/contracts';
const assert=(ok:unknown,msg:string)=>{if(!ok)throw Error(msg);};
const get=<T>(r:Result<T>):T=>{if(!r.ok)throw Error(r.error.code);return r.value;};
const start=<S,A,O>(r:Result<Activity<S,A,O>>,restored:boolean)=>{const g=get(r);return restored?g:get(g.dispatch({type:'start'}));};
export async function exerciseReader(){
 const name=`crx-wu07a-fixture-${crypto.randomUUID()}`,repo=await LearnerRepository.open(name),a=new SyntheticAdultAuth('adult-a'),b=new SyntheticAdultAuth('adult-b');
 const passed:string[]=[];
 try{
  await a.signIn();const actor=a.access();await repo.register(actor);await a.reauthenticate();await repo.activateDevice(actor);
  const learner=await repo.createProfile(actor,{alias:'Fixture learner',icon:'star',level:'grade-1'},'manager');await a.reauthenticate();await repo.provision(actor,learner.id,true);const access=await repo.unlock(learner.id);
  const proofs=new Map<string,SemanticBackupValidator>();let time=1000;
  const proof:SemanticBackupValidator=(s,e,c)=>{const v=proofs.get(s.id);if(!v)throw Error('missing fixture proof');return v(s,e,c);};
  async function run<T,A>(id:ActivityId,codec:ActivityCodec<T>,steps:(v:T)=>A[],dispatch:(v:T,act:A)=>{value:T;evidence?:EvidenceDraft},verify:SemanticBackupValidator){
   let value=codec.fresh();const raw=codec.encode(value);boundedJson(raw);const prior=await repo.resume(access,id);const session=await repo.start(access,id,raw,checkpointVersions(id),prior?{id:prior.id,revision:prior.revision}:undefined);proofs.set(session.id,verify);const saver=new SessionSave(repo,access,session);
   for(const action of steps(value)){const next=dispatch(value,action);const checkpoint=learningCheckpoint(saver.session(),codec.encode(next.value),codec.finished(next.value),next.evidence);if(checkpoint.evidence)checkpoint.evidence.created=time++;assert(await saver.save(checkpoint),'durable save');value=next.value;}
   await saver.leave();
  }
  const n={fresh:()=>createSession(1,1,0),encode:encodeNumberBuilderSession,restore:restoreNumberBuilderSession,finished:(v:ReturnType<typeof createSession>)=>v.phase==='finished'};
  await run('number-builder',n,(v):SessionAction[]=>[{type:'check'},{type:'hint'},...(v.attempt.target?[{type:'math' as const,action:{type:'add' as const,pile:'left' as const,denomination:1 as const,count:v.attempt.target}}]:[]),{type:'check'},{type:'alternate'},...(v.attempt.target?[{type:'math' as const,action:{type:'add' as const,pile:'left' as const,denomination:1 as const,count:v.attempt.target}}]:[]),{type:'check'}],(v,act)=>{const r=dispatchNumberBuilderEvidence(v,act);return {value:r.session,...(r.evidence?{evidence:r.evidence}:{})};},validateNumberBuilderBackup);
  const pc=[['factory-build',practiceCodec((seed,r)=>start(createFactoryBuild(factoryBuildDefinition(defaultFactoryBuildConfig(seed)),r),r!==undefined),()=>1)],['factory-break',practiceCodec((seed,r)=>start(createFactoryBreak(factoryBreakDefinition({...defaultFactoryBreakConfig(seed),difficulty:'standard',targets:[6],allowedValues:[1,2,3,4,5],count:1}),r),r!==undefined),()=>1)],['make-ten',practiceCodec((seed,r)=>start(createMakeTen(makeTenDefinition(defaultMakeTenConfig(seed)),r),r!==undefined),()=>1)]] as const;
  for(const [id,codec] of pc)await run(id,codec,(v):PracticeAction[]=>{const p=v.game.snapshot.state.problems[0]!;if(p.kind==='factory-break')return [{type:'hint'},{type:'boundary',id:[1,2,3,4,5].find(x=>x!==p.pair[0]&&x!==p.pair[1])!},{type:'check'}];return [{type:'hint'},{type:'check'}];},(v:PracticeView,act:PracticeAction)=>{const r=dispatchPracticeEvidence(v.game,act);return {value:{...v,game:get(r.result)},...(r.evidence?{evidence:r.evidence}:{})};},(s,e,c)=>validatePracticeBackup(codec,s,e,c));
  const ac=[...(['movement','distance'] as const).map(mode=>['number-jump',adventureCodec((seed,r)=>start(createNumberJump(numberJumpDefinition({...defaultNumberJumpConfig(seed),modes:[mode],count:1}),r),r!==undefined),()=>1)] as const),...(['match','missing'] as const).map(mode=>['balance-it',adventureCodec((seed,r)=>start(createBalanceIt(balanceItDefinition({...defaultBalanceItConfig(seed),modes:[mode],count:1}),r),r!==undefined),()=>1)] as const),...(['comparison','ordering','sequence'] as const).map(mode=>['number-explorer',adventureCodec((seed,r)=>start(createNumberExplorer(numberExplorerDefinition({...defaultNumberExplorerConfig(seed),modes:[mode],count:1}),r),r!==undefined),()=>1)] as const)];
  for(const [id,codec] of ac)await run(id,codec,():AdventureAction[]=>[{type:'hint'},{type:'check'}],(v:AdventureView,act:AdventureAction)=>{const r=dispatchAdventureEvidence(v.game,act);return {value:{...v,game:get(r.result)},...(r.evidence?{evidence:r.evidence}:{})};},(s,e,c)=>validateAdventureBackup(codec,s,e,c));
  const query=(criterionId:string):IntelligenceQuery=>({learnerId:learner.id,criterionId,fromCreated:null,toCreated:null,maxRows:256,maxBytes:65536});
  let count=0;for(const criterion of criteria){const q=query(criterion.criterionId),snapshot=await repo.readIntelligenceEvidence(actor,learner.id,q,undefined,proof),summary=describe(snapshot);assert(snapshot.coverage.status==='complete-selected-slice',`${criterion.mode}: ${JSON.stringify(snapshot.coverage)}`);assert(snapshot.observations.length>=2,`actual observations ${criterion.mode}`);assert(summary.opportunities!==null&&summary.conditions.reduce((n,c)=>n+c.checked,0)===snapshot.observations.filter(o=>o.outcome!=='hint').length,`recorded check totals ${criterion.mode}`);assert(snapshot.observations.every(o=>o.availableAt===null&&o.novelty==='unknown'),'historical unknowns');if(criterion.activity==='number-builder')assert(summary.opportunities===1&&summary.alternates===1,'alternate is one opportunity');count+=snapshot.observations.length;passed.push(criterion.mode);}
  const all=await repo.readEvidence(actor,learner.id);assert(count===all.length,'reader vs all actual durable evidence');
  const q=query(criteria[0]!.criterionId);const capped=await repo.readIntelligenceEvidence(actor,learner.id,{...q,maxRows:1},undefined,proof);assert(capped.coverage.status==='limited'&&capped.observations.length===0,'row cap suppresses all counts');
  const bytes=await repo.readIntelligenceEvidence(actor,learner.id,{...q,maxBytes:1024},undefined,proof);assert(bytes.coverage.status==='limited'&&!bytes.observations.length,'byte cap');
  const partial=await repo.readIntelligenceEvidence(actor,learner.id,{...q,fromCreated:1002},undefined,proof);assert(partial.coverage.reasons.includes('incomplete-group'),'date boundary cannot hide retry');
  const absentProof=await repo.readIntelligenceEvidence(actor,learner.id,q);assert(absentProof.coverage.status==='limited'&&!absentProof.observations.length,'codec required');
  // Developer fault injections target the actual IndexedDB, not a mock index.
  const rawDB=await new Promise<IDBDatabase>((resolve,reject)=>{const req=indexedDB.open(name);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});
  async function changeRecord(row:unknown,removeId?:string){await new Promise<void>((resolve,reject)=>{const tx=rawDB.transaction('evidence','readwrite');tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error);if(removeId)tx.objectStore('evidence').delete(removeId);else tx.objectStore('evidence').put(row);});}
  try{
   const original=all.find(e=>e.activity==='make-ten')!;const target=query('math.observed.make-ten.ten-frame');
   for(const field of ['skill','learnerId','sessionId'] as const){const damaged:Record<string,unknown>={...original};delete damaged[field];await changeRecord(damaged);const slice=await repo.readIntelligenceEvidence(actor,learner.id,target,undefined,proof);assert(slice.coverage.status==='limited'&&!slice.observations.length,`invisible index ${field}`);await changeRecord(original);}
   await changeRecord(null,original.id);const missing=await repo.readIntelligenceEvidence(actor,learner.id,target,undefined,proof);assert(missing.coverage.status==='limited'&&!missing.observations.length,'missing proof event');await changeRecord(original);
  }finally{rawDB.close();}
  // Certify the same actual seven adapters and 12 modes, then compare the
  // bounded certified projection against the original independent census.
  let certStatus='working';for(let i=0;i<proofs.size+2&&certStatus==='working';i++)certStatus=(await repo.prepareIntelligenceHistory(actor,learner.id,proof)).status;
  assert(certStatus==='complete','actual-adapter certification');const certifiedCriteria:string[]=[];let certifiedCount=0;
  for(const criterion of criteria){const snapshot=await repo.readIntelligenceEvidence(actor,learner.id,query(criterion.criterionId),undefined,proof);assert(snapshot.coverage.status==='complete-selected-slice'&&snapshot.observations.length>=2,`certified ${criterion.mode}`);certifiedCriteria.push(criterion.mode);certifiedCount+=snapshot.observations.length;}
  assert(certifiedCount===count,'certified projection preserves actual observations');const certifiedPartial=await repo.readIntelligenceEvidence(actor,learner.id,{...q,fromCreated:1002},undefined,proof);assert(certifiedPartial.coverage.reasons.includes('incomplete-group'),'certified date boundary cannot hide retry');
  const empty=await repo.createProfile(actor,{alias:'Empty fixture',icon:'star',level:'grade-1'},'manager');const clean=await repo.readIntelligenceEvidence(actor,empty.id,{...q,learnerId:empty.id},undefined,proof);assert(clean.coverage.status==='complete-selected-slice'&&!clean.observations.length,'normal empty control');
  let canceled=false;const started=performance.now();const late=await repo.readIntelligenceEvidence(actor,learner.id,q,undefined,(_s,_e,_c,signal)=>new Promise<void>(resolve=>{const timer=setTimeout(resolve,1500);signal.addEventListener('abort',()=>{canceled=true;clearTimeout(timer);resolve();},{once:true});}));
  assert(late.coverage.reasons.includes('deadline')&&!late.observations.length&&canceled&&performance.now()-started<1200,'delayed proof deadline and cooperative cancellation');
  await b.signIn();await repo.register(b.access());const foreign=await repo.readIntelligenceEvidence(b.access(),learner.id,q,undefined,proof);assert(foreign.status==='unavailable'&&!foreign.observations.length,'other adult denied');
  // Registration of B locks the device. Restore A's device before testing revocation.
  await a.reauthenticate();await repo.activateDevice(actor);
  assert((await repo.managementAccess(actor)).deviceAuthorized,'A device reactivated');let committed=false;
  const revoked=await repo.readIntelligenceEvidence(actor,learner.id,q,undefined,async(s,e,c)=>{await proof(s,e,c);if(!committed){await a.reauthenticate();committed=await repo.provision(actor,learner.id,false);}});assert(committed&&!(await repo.managementAccess(actor)).learners.find(l=>l.id===learner.id)?.configured,'revocation actually committed');assert(revoked.status==='unavailable','authority changes during validation');
  const abort=new AbortController();abort.abort();assert((await repo.readIntelligenceEvidence(actor,learner.id,q,abort.signal,proof)).status==='unavailable','aborted reader');
  return {criteria:passed,certifiedCriteria,observations:count,checks:['actual-adapter-proof','all-row-replay','alternate-family','row-cap','byte-cap','date-group','missing-proof','wrong-adult','epoch-change','abort','malformed-index','missing-event','empty-control','deadline-cancellation']};
 }finally{a.dispose();b.dispose();repo.close();indexedDB.deleteDatabase(name);}
}
