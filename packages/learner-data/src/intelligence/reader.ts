import {isSessionOnly} from '../session-only';
import {checkEvidence,checkSession,checkCompletion,requireThat,validId} from '../contracts';
import type {Evidence,Session,Completion,IntelligenceProofValidator} from '../contracts';
import {criterionMappings,mappingFor,versionMatches,mappings} from '../../../intelligence-contracts/src/catalog';
import {validateObservation} from '../../../intelligence-contracts/src/wire';
import type {Observation,Opportunity,Coverage} from '../../../intelligence-contracts/src/types';
import type {IntelligenceQuery,IntelligenceSnapshot} from './types';
import {certificationStore,partitionKey,partitionRange,buildRange,metaRequest,validPartition,equalTotals,validTotals} from './certification-state';
import type {CertificationState,Totals} from './certification-state';
const scanLimit=4096;
import {deadlineMs,emptySnapshot} from './types';
const ref=(i:number,p:string)=>`${p}-${i+1}`;
const order=(a:Evidence,b:Evidence)=>a.created-b.created||(a.id<b.id?-1:a.id>b.id?1:0);
const member=(o:Evidence)=>`${o.sessionId}|${o.activity==='number-builder'?o.challengeId.replace(/-alternate$/,''):o.challengeId}`;
export function validQuery(q:IntelligenceQuery,id:string){
 const time=(v:number|null)=>v===null||Number.isSafeInteger(v)&&v>=0;
 return q.learnerId===id&&validId(id)&&criterionMappings(q.criterionId).length>0&&time(q.fromCreated)&&time(q.toCreated)&&(q.fromCreated===null||q.toCreated===null||q.fromCreated<=q.toCreated)&&Number.isSafeInteger(q.maxRows)&&q.maxRows>=1&&q.maxRows<=256&&Number.isSafeInteger(q.maxBytes)&&q.maxBytes>=1024&&q.maxBytes<=65536;
}
function modeOf(e:Evidence):string{
 const o=e.observation as Record<string,unknown>;
 if(!o||typeof o!=='object'||o.kind!==e.activity)throw Error('INVALID_RECORD');
 switch(e.activity){case 'number-builder':return String(o.attempt);case 'factory-build':return 'assembly';case 'factory-break':return 'specified-split';case 'make-ten':return 'ten-frame';default:return String(o.mode);}
}
function mapped(e:Evidence){const m=mappingFor(e.activity,modeOf(e));if(!m||m.skill!==e.skill||!versionMatches(e.versions,m))throw Error('UNSUPPORTED_VERSION');return m;}
const bool=(v:unknown):boolean|null=>typeof v==='boolean'?v:null;
export function projectRow(e:Evidence,rowRef:string,sessionRef:string,groupRef:string):Observation{
 const m=mapped(e),o=e.observation as Record<string,unknown>;
 const responsePresent=e.outcome==='hint'?null:e.activity==='factory-break'?o.submittedPair!==null:e.activity==='number-explorer'?Array.isArray(o.submitted)&&o.submitted.length>0:e.activity==='number-jump'&&m.mode==='distance'?o.submittedDistance!==null:true;
 const row:Observation={rowRef,sessionRef,groupRef,criterionId:m.criterionId,taskRef:`task-${groupRef}`,activity:m.activity,mode:m.mode,representation:m.representation,versions:e.versions,ordinal:e.ordinal,created:e.created,availableAt:null,outcome:e.outcome,role:m.mode==='alternate'?'alternate':'required',support:{recordedAssisted:e.assisted,hintExposed:bool(o.hintExposed),priorIncorrectFeedback:bool(o.priorIncorrectFeedback),priorCorrectFeedback:bool(o.priorCorrectFeedback),intrinsicCue:'visible'},responsePresent,novelty:'unknown',accessContext:'unknown',comparabilityRef:null};
 requireThat(validateObservation(row),'INVALID_RECORD');return row;
}
export type Proof={session:Session;events:Evidence[];completions:Completion[]};
export type ScopeFence={sessions:readonly {id:string;revision:number}[];evidenceCount:number;completionCount:number;sessionCount?:number};
export type ReadDraft={snapshot:IntelligenceSnapshot;proofs:Proof[];fence?:ScopeFence};
/** The skill index is an optimization, not a completeness proof. A bounded
 * independent learner/session census detects missing index members and missing
 * proof records. Native counts avoid a second materialization only after the
 * full independent census. Larger uncertified scopes still abstain. */
export async function collect(tx:IDBTransaction,q:IntelligenceQuery,authority:{generation:string;epoch:number},current:()=>boolean,signal:AbortSignal,started:number):Promise<ReadDraft>{
 const asOf=Date.now();let visited=0;
 const limited=(reason:Coverage['reasons'][number]):ReadDraft=>({snapshot:emptySnapshot(q,reason,visited,asOf,authority.generation,authority.epoch),proofs:[]});
 const stop=()=>{if(performance.now()-started>=deadlineMs)throw Error('DEADLINE');if(!current()||signal.aborted)throw Error('AUTHORITY_CHANGE');};
 const read=<T>(r:IDBRequest<T>)=>new Promise<T>((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(Error('STORAGE_READ'));});
 async function scan(index:IDBIndex,range:IDBKeyRange,accept:(v:unknown)=>void){await new Promise<void>((resolve,reject)=>{const request=index.openCursor(range);request.onerror=()=>reject(Error('STORAGE_READ'));request.onsuccess=()=>{try{stop();const c=request.result;if(!c){resolve();return;}if(visited>=scanLimit)throw Error('SCAN_CAP');visited++;accept(c.value);c.continue();}catch(e){reject(e);}};});}
 const selected:Evidence[]=[],sessions=new Map<string,Proof>(),scopeEvidence=new Set<string>(),scopeCompletions=new Set<string>();
 const window=(e:Evidence)=>(q.fromCreated===null||e.created>=q.fromCreated)&&(q.toCreated===null||e.created<=q.toCreated);
 try{
  stop();const mappings=criterionMappings(q.criterionId),activitySet=new Set<string>(mappings.map(m=>m.activity)),skills=new Set(mappings.map(m=>m.skill));
  const skillCounts=new Map<string,number>();
  // Count-only global checks reveal no foreign record contents. Unindexed
  // attribution is ambiguous, so no complete slice is allowed in that case.
  const counts=await Promise.all((['sessions','evidence','completions'] as const).map(async name=>{
   const store=tx.objectStore(name),idx=store.index('learner');
   const [total,indexed,scoped]=await Promise.all([read(store.count()),read(idx.count()),read(idx.count(q.learnerId))]);stop();requireThat(total===indexed,'INVALID_RECORD');return scoped;
  }));
  const [sessionCount,evidenceCount,completionCount]=counts as [number,number,number];
  // One materialized census plus two index counts per validated session.
  // Counts are bounded work too. No larger ceiling or index-only completeness.
  if(3*sessionCount+evidenceCount+completionCount+skills.size>scanLimit)throw Error('SCAN_CAP');
  let proofBytes=0;
  const addProof=(v:unknown)=>{proofBytes+=new TextEncoder().encode(JSON.stringify(v)).length;if(proofBytes>2*1024*1024)throw Error('BYTE_CAP');};
  await scan(tx.objectStore('sessions').index('learner'),IDBKeyRange.only(q.learnerId),v=>{
   const session=v as Session;checkSession(session);requireThat(session.learnerId===q.learnerId&&!sessions.has(session.id),'INVALID_RECORD');addProof(session);sessions.set(session.id,{session,events:[],completions:[]});
  });
  requireThat(sessions.size===sessionCount,'INVALID_RECORD');
  await scan(tx.objectStore('evidence').index('learner'),IDBKeyRange.only(q.learnerId),v=>{
   const e=v as Evidence,p=sessions.get(e.sessionId);requireThat(p&&!scopeEvidence.has(e.id),'INVALID_RECORD');checkEvidence(e,p.session);requireThat(e.ordinal<=p.session.revision&&e.created>=0&&e.created<=asOf,'INVALID_RECORD');const m=mapped(e);scopeEvidence.add(e.id);addProof(e);p.events.push(e);
   if(skills.has(e.skill)&&window(e))skillCounts.set(e.skill,(skillCounts.get(e.skill)??0)+1);
   if(m.criterionId===q.criterionId&&window(e)){if(selected.length>=q.maxRows)throw Error('ROW_CAP');selected.push(e);}
  });
  await scan(tx.objectStore('completions').index('learner'),IDBKeyRange.only(q.learnerId),v=>{const c=v as Completion,p=sessions.get(c.sessionId);requireThat(p&&!scopeCompletions.has(c.id),'INVALID_RECORD');checkCompletion(c,p.session);scopeCompletions.add(c.id);addProof(c);p.completions.push(c);});
  requireThat(scopeEvidence.size===evidenceCount&&scopeCompletions.size===completionCount,'INVALID_RECORD');
  const selectedIds=new Set(selected.map(e=>e.id)),wantedGroups=new Set(selected.map(member));
  // IDB indexes are derived atomically from record key paths. Every learner
  // row has already passed the shape, attribution and mapping checks. A valid
  // row necessarily occupies its derived index key. Equal native counts thus
  // exclude additional members, without cloning every row a second time.
  for(const skill of skills){
   const range=IDBKeyRange.bound([q.learnerId,skill,q.fromCreated??-Number.MAX_SAFE_INTEGER],[q.learnerId,skill,q.toCreated??Number.MAX_SAFE_INTEGER]);
   requireThat(await read(tx.objectStore('evidence').index('skill').count(range))===(skillCounts.get(skill)??0),'INVALID_RECORD');stop();
  }
  for(const [id,p] of sessions){
   const [eventCount,completeCount]=await Promise.all([
    read(tx.objectStore('evidence').index('session').count(id)),
    read(tx.objectStore('completions').index('scope').count(IDBKeyRange.bound([id,''],[id,'\uffff'])))
   ]);stop();requireThat(eventCount===p.events.length&&completeCount===p.completions.length,'INVALID_RECORD');
   for(const e of p.events)if(wantedGroups.has(member(e))&&!selectedIds.has(e.id))throw Error('INCOMPLETE_GROUP');
   p.events.sort((a,b)=>a.ordinal-b.ordinal);requireThat(new Set(p.events.map(e=>e.ordinal)).size===p.events.length,'INVALID_RECORD');
  }
  const fence:ScopeFence={sessions:[...sessions.values()].map(p=>({id:p.session.id,revision:p.session.revision})),evidenceCount,completionCount};
  stop();const rows:Observation[]=[],groups=new Map<string,Opportunity>(),sessionRefs=new Map<string,string>();
  for(const e of selected.sort(order)){
    if(!sessionRefs.has(e.sessionId))sessionRefs.set(e.sessionId,ref(sessionRefs.size,'session'));
    const key=member(e);if(!groups.has(key))groups.set(key,{groupRef:ref(groups.size,'group'),criterionId:q.criterionId,complete:true,rowRefs:[]});
    const group=groups.get(key)!;const row=projectRow(e,ref(rows.length,'row'),sessionRefs.get(e.sessionId)!,group.groupRef);group.rowRefs.push(row.rowRef);rows.push(row);
  }
  const snapshot:IntelligenceSnapshot={status:'available',learnerId:q.learnerId,criterionId:q.criterionId,asOf,generation:authority.generation,authorityEpoch:authority.epoch,coverage:{status:'complete-selected-slice',visited,omitted:0,unsupported:0,invalid:0,reasons:rows.length?['availability-unknown']:[]},observations:rows,groups:[...groups.values()]};
  // Reserve envelope headroom even though this local snapshot is never sent.
  if(new TextEncoder().encode(JSON.stringify(snapshot)).length+2048>q.maxBytes)return limited('byte-cap');
  // Ordinary session-only records have no rows to project, but must still
  // participate in the semantic proof and complete inventory fence.
  return {snapshot,proofs:[...sessions.values()].filter(p=>isSessionOnly(p.session.activity)||activitySet.has(p.session.activity)),fence};
 }catch(e){const code=e instanceof Error?e.message:'';const reason:Coverage['reasons'][number]=code==='AUTHORITY_CHANGE'?'authority-change':code==='DEADLINE'?'deadline':code==='SCAN_CAP'?'scan-cap':code==='ROW_CAP'?'row-cap':code==='BYTE_CAP'?'byte-cap':code==='INCOMPLETE_GROUP'?'incomplete-group':code==='UNSUPPORTED_VERSION'?'unsupported-version':'invalid-record';return limited(reason);}
}
/** Native count-only checks, independent of selected criterion. The full
 * certification census establishes semantic membership; counts alone never do. */
export async function inventory(tx:IDBTransaction,id:string,guard:()=>void):Promise<Totals>{
 const counts=await Promise.all((['sessions','evidence','completions'] as const).map(async name=>{
  const store=tx.objectStore(name),idx=store.index('learner');
  const [total,indexed,scoped]=await Promise.all([metaRequest(store.count()),metaRequest(idx.count()),metaRequest(idx.count(id))]);guard();requireThat(total===indexed,'INVALID_RECORD');return scoped;
 }));
 const total={sessions:counts[0]!,evidence:counts[1]!,completions:counts[2]!};requireThat(validTotals(total),'SCAN_CAP');
 const skill=tx.objectStore('evidence').index('skill');
 const allSkills=IDBKeyRange.bound([id,'',-Number.MAX_SAFE_INTEGER],[id,'\uffff',Number.MAX_SAFE_INTEGER]);
 requireThat(await metaRequest(skill.count(allSkills))===total.evidence,'INVALID_RECORD');guard();return total;
}
export class ProofBudget{
 visited=0;bytes=0;
 constructor(private guard:()=>void){}
 visit(){this.guard();if(++this.visited>scanLimit)throw Error('SCAN_CAP');}
 value(v:unknown){this.bytes+=new TextEncoder().encode(JSON.stringify(v)).length;if(this.bytes>2*1024*1024)throw Error('BYTE_CAP');}
 async scan(index:IDBIndex,range:IDBKeyRange,accept:(v:unknown)=>void){
  await new Promise<void>((resolve,reject)=>{const r=index.openCursor(range);r.onerror=()=>reject(Error('STORAGE_READ'));r.onsuccess=()=>{try{this.guard();const c=r.result;if(!c){resolve();return;}this.visit();accept(c.value);c.continue();}catch(e){reject(e);}};});
 }
}
export async function sessionProof(tx:IDBTransaction,session:Session,id:string,budget:ProofBudget,asOf:number):Promise<Proof>{
 budget.visit();checkSession(session);requireThat(session.learnerId===id,'INVALID_RECORD');budget.value(session);
 // New ordinary identities have no WU07 mapping. Their exact versions are
 // checked by checkSession; full semantic proof is still mandatory. Existing
 // mapped sessions keep the identical legacy mapping predicate.
 requireThat(isSessionOnly(session.activity)||mappings.some(m=>m.activity===session.activity&&versionMatches(session.versions,m)),'UNSUPPORTED_VERSION');
 const events:Evidence[]=[],completions:Completion[]=[];
 const idx=tx.objectStore('evidence').index('session'),ci=tx.objectStore('completions').index('scope'),cr=IDBKeyRange.bound([session.id,''],[session.id,'\uffff']);
 budget.visit();budget.visit();const [n,c]=await Promise.all([metaRequest(idx.count(session.id)),metaRequest(ci.count(cr))]);requireThat(n+c+budget.visited<=scanLimit,'SCAN_CAP');
 await budget.scan(idx,IDBKeyRange.only(session.id),v=>{const e=v as Evidence;checkEvidence(e,session);requireThat(e.ordinal<=session.revision&&e.created>=0&&e.created<=asOf,'INVALID_RECORD');projectRow(e,'row-1','session-1','group-1');budget.value(e);events.push(e);});
 await budget.scan(ci,cr,v=>{const c=v as Completion;checkCompletion(c,session);budget.value(c);completions.push(c);});
 requireThat(events.length===n&&completions.length===c&&new Set(events.map(e=>e.ordinal)).size===events.length,'INVALID_RECORD');
 const correct=new Set<string>();for(const e of events)if(e.outcome==='correct'){requireThat(!correct.has(e.challengeId),'INVALID_RECORD');correct.add(e.challengeId);}
 const activityCompletions=completions.filter(c=>c.scope==='activity');requireThat(activityCompletions.length===Number(session.status==='completed')&&activityCompletions.every(c=>c.challengeId==='activity'),'INVALID_RECORD');
 for(const c of completions)if(c.scope==='challenge')requireThat(correct.has(c.challengeId),'INVALID_RECORD');events.sort((a,b)=>a.ordinal-b.ordinal);return {session,events,completions};
}
export async function certifiedTotals(tx:IDBTransaction,id:string,state:CertificationState,guard:()=>void){
 const build=state.build;requireThat(build?.complete&&build.dirty.length===0&&build.history===state.history,'INVALID_CERTIFICATION');
 const store=tx.objectStore(certificationStore);const [total,all,current]=await Promise.all([inventory(tx,id,guard),metaRequest(store.count(partitionRange(id))),metaRequest(store.count(buildRange(id,build.id)))]);requireThat(equalTotals(total,build.total)&&equalTotals(total,build.done),'INVALID_RECORD');
 requireThat(all===total.sessions&&current===total.sessions,'INVALID_CERTIFICATION');guard();return total;
}
/** Certification is valid only for a trusted repository snapshot. Selected
 * sessions are independently replayed and their groups closed, including ties
 * and members outside the window. Unselected payloads are not materialized. */
export async function collectCertified(tx:IDBTransaction,q:IntelligenceQuery,authority:{generation:string;epoch:number},state:CertificationState,current:()=>boolean,signal:AbortSignal,started:number):Promise<ReadDraft>{
 const asOf=Date.now();const guard=()=>{if(performance.now()-started>=deadlineMs)throw Error('DEADLINE');if(!current()||signal.aborted)throw Error('AUTHORITY_CHANGE');};
 const budget=new ProofBudget(guard);const limited=(reason:Coverage['reasons'][number]):ReadDraft=>({snapshot:emptySnapshot(q,reason,budget.visited,asOf,authority.generation,authority.epoch),proofs:[]});
 const selected:Evidence[]=[],ids=new Set<string>(),proofs:Proof[]=[];const window=(e:Evidence)=>(q.fromCreated===null||e.created>=q.fromCreated)&&(q.toCreated===null||e.created<=q.toCreated);
 try{
  guard();const total=await certifiedTotals(tx,q.learnerId,state,guard),skills=new Set(criterionMappings(q.criterionId).map(m=>m.skill));
  for(const skill of skills){const range=IDBKeyRange.bound([q.learnerId,skill,q.fromCreated??-Number.MAX_SAFE_INTEGER],[q.learnerId,skill,q.toCreated??Number.MAX_SAFE_INTEGER]);
   await budget.scan(tx.objectStore('evidence').index('skill'),range,v=>{const e=v as Evidence;requireThat(e.learnerId===q.learnerId&&e.skill===skill&&window(e)&&validId(e.id)&&!ids.has(e.id),'INVALID_RECORD');const m=mapped(e);if(m.criterionId!==q.criterionId)return;requireThat(selected.length<q.maxRows,'ROW_CAP');budget.value(e);selected.push(e);ids.add(e.id);});
  }
  const wantedGroups=new Set(selected.map(member)),wantedSessions=new Set(selected.map(e=>e.sessionId)),found=new Set<string>();
  for(const sid of wantedSessions){guard();budget.visit();const partition:unknown=await metaRequest(tx.objectStore(certificationStore).get(partitionKey(q.learnerId,sid,state.build!.id)));requireThat(validPartition(partition,q.learnerId,sid,state.build!.id),'INVALID_CERTIFICATION');
   const session:Session|undefined=await metaRequest(tx.objectStore('sessions').get(sid));requireThat(session,'INVALID_RECORD');const proof=await sessionProof(tx,session,q.learnerId,budget,asOf);
   requireThat(proof.events.length===partition.evidence&&proof.completions.length===partition.completions,'INVALID_RECORD');
   for(const e of proof.events){const relevant=mapped(e).criterionId===q.criterionId&&window(e);if(relevant){requireThat(ids.has(e.id),'INVALID_RECORD');found.add(e.id);}if(wantedGroups.has(member(e))&&!ids.has(e.id))throw Error('INCOMPLETE_GROUP');}
   proofs.push(proof);
  }
  requireThat(found.size===ids.size,'INVALID_RECORD');guard();
  const rows:Observation[]=[],groups=new Map<string,Opportunity>(),sessionRefs=new Map<string,string>();
  for(const e of selected.sort(order)){if(!sessionRefs.has(e.sessionId))sessionRefs.set(e.sessionId,ref(sessionRefs.size,'session'));const key=member(e);if(!groups.has(key))groups.set(key,{groupRef:ref(groups.size,'group'),criterionId:q.criterionId,complete:true,rowRefs:[]});const group=groups.get(key)!;const row=projectRow(e,ref(rows.length,'row'),sessionRefs.get(e.sessionId)!,group.groupRef);group.rowRefs.push(row.rowRef);rows.push(row);}
  const snapshot:IntelligenceSnapshot={status:'available',learnerId:q.learnerId,criterionId:q.criterionId,asOf,generation:authority.generation,authorityEpoch:authority.epoch,coverage:{status:'complete-selected-slice',visited:budget.visited,omitted:0,unsupported:0,invalid:0,reasons:rows.length?['availability-unknown']:[]},observations:rows,groups:[...groups.values()]};
  if(new TextEncoder().encode(JSON.stringify(snapshot)).length+2048>q.maxBytes)return limited('byte-cap');
  return {snapshot,proofs,fence:{sessions:proofs.map(p=>({id:p.session.id,revision:p.session.revision})),sessionCount:total.sessions,evidenceCount:total.evidence,completionCount:total.completions}};
 }catch(e){const code=e instanceof Error?e.message:'';return limited(code==='AUTHORITY_CHANGE'?'authority-change':code==='DEADLINE'?'deadline':code==='SCAN_CAP'?'scan-cap':code==='ROW_CAP'?'row-cap':code==='BYTE_CAP'?'byte-cap':code==='INCOMPLETE_GROUP'?'incomplete-group':code==='UNSUPPORTED_VERSION'?'unsupported-version':'invalid-record');}
}
/** Use the original game backup codecs, not the recorded outcome alone. Proofs
 * never become report data. Validator absence/failure cannot enable counts. */
export async function verifyDraft(draft:ReadDraft,q:IntelligenceQuery,validator:IntelligenceProofValidator|undefined,started:number,current:()=>boolean,signal:AbortSignal):Promise<IntelligenceSnapshot>{
 const s=draft.snapshot;
 const unavailable=(reason:Coverage['reasons'][number])=>emptySnapshot(q,reason,s.coverage.visited,s.asOf,s.generation,s.authorityEpoch);
 if(performance.now()-started>=deadlineMs)return unavailable('deadline');if(!current()||signal.aborted)return unavailable('authority-change');if(s.coverage.status!=='complete-selected-slice')return s;
 if(draft.proofs.length&&!validator)return unavailable('invalid-record');
 try{for(const p of draft.proofs){if(performance.now()-started>=deadlineMs)return unavailable('deadline');if(!current()||signal.aborted)return unavailable('authority-change');await validator!(p.session,p.events,p.completions,signal);}}catch{return unavailable('invalid-record');}
 if(performance.now()-started>=deadlineMs)return unavailable('deadline');if(!current()||signal.aborted)return unavailable('authority-change');return s;
}
