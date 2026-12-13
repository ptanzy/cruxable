/** Explicit, resumable synthetic-only certification. Every step validates at
 * most one bounded session outside its read transaction, then fences the
 * result in a second transaction. Only complete, independently counted
 * inventories are admitted. Dirty repair never claims complete early. */
import {requireThat,validId} from '../contracts';
import type {Session} from '../contracts';
import {certificationStore,certificationVersion,readState,newState,stateKey,validState,partitionKey,partitionRange,buildRange,metaRequest,validPartition,equalTotals,validTotals} from './certification-state';
import type {Build,CertificationState,Partition,Totals} from './certification-state';
import {inventory,sessionProof,ProofBudget,certifiedTotals} from './reader';
import type {Proof} from './reader';
import type {CertificationProgress} from './types';
export type Step={kind:'ready';progress:CertificationProgress}|{kind:'proof';state:CertificationState;proof:Proof;previous:Partition|null;repair:boolean;visited:number};
const zero=():Totals=>({sessions:0,evidence:0,completions:0});
const progress=(b:Build):CertificationProgress=>({status:b.complete?'complete':'working',checked:b.done.sessions,total:b.complete||!b.dirty.length?b.total.sessions:null});
async function nextSession(tx:IDBTransaction,id:string,last:string|null,guard:()=>void):Promise<Session|undefined>{
 return new Promise((resolve,reject)=>{const r=tx.objectStore('sessions').index('learner').openCursor(IDBKeyRange.only(id));r.onerror=()=>reject(Error('STORAGE_READ'));r.onsuccess=()=>{try{guard();const c=r.result;if(!c){resolve(undefined);return;}requireThat(validId(c.primaryKey),'INVALID_RECORD');if(last!==null&&c.primaryKey<last){c.continuePrimaryKey(id,last);return;}if(c.primaryKey===last){c.continue();return;}resolve(c.value as Session);}catch(e){reject(e);}};});
}
export function recoverableCertificationError(error:unknown):boolean{
 return error instanceof Error&&['INVALID_CERTIFICATION','INVALID_RECORD'].includes(error.message);
}
/** Explicit recovery discards only derived metadata. Rotating incarnation
 * invalidates admitted snapshots, even if old revision values repeat. A
 * separate invocation validates source again; no previous totals are trusted. */
export async function resetCertification(tx:IDBTransaction,id:string,guard:()=>void):Promise<CertificationProgress>{
 guard();const store=tx.objectStore(certificationStore);await metaRequest(store.delete(partitionRange(id)));await metaRequest(store.put(newState(id)));guard();return {status:'working',checked:0,total:null};
}
export async function prepareStep(tx:IDBTransaction,id:string,guard:()=>void,rebuild=false):Promise<Step>{
 guard();const store=tx.objectStore(certificationStore);const rawState:unknown=await metaRequest(store.get(stateKey(id)));
 const reset=async():Promise<Step>=>({kind:'ready',progress:await resetCertification(tx,id,guard)});
 if(rebuild||rawState!==undefined&&!validState(rawState,id))return reset();
 let state=validState(rawState,id)?rawState:newState(id);
 if(state.build?.complete){try{await certifiedTotals(tx,id,state,guard);}catch(error){if(!recoverableCertificationError(error))throw error;return reset();}return {kind:'ready',progress:progress(state.build)};}
 if(!state.build){const total=await inventory(tx,id,guard);await metaRequest(store.delete(partitionRange(id)));state={...state,build:{id:crypto.randomUUID(),history:state.history,last:null,done:zero(),total,complete:total.sessions===0&&total.evidence===0&&total.completions===0,dirty:[]}};await metaRequest(store.put(state));}
 const b=state.build!;if(b.history!==state.history)return reset();if(b.complete)return {kind:'ready',progress:progress(b)};
 const repair=b.dirty.length>0;let session:Session|undefined;let previous:Partition|null=null;
 if(repair){const sid=b.dirty[0]!;session=await metaRequest(tx.objectStore('sessions').get(sid));if(!session)return reset();const raw:unknown=await metaRequest(store.get(partitionKey(id,sid,b.id)));if(raw!==undefined&&!validPartition(raw,id,sid,b.id))return reset();previous=raw as Partition|undefined??null;}
 else{session=await nextSession(tx,id,b.last,guard);if(!session||await metaRequest(store.get(partitionKey(id,session.id,b.id)))!==undefined)return reset();}
 const budget=new ProofBudget(guard),proof=await sessionProof(tx,session,id,budget,Date.now());guard();return {kind:'proof',state,proof,previous,repair,visited:budget.visited};
}
export async function commitStep(tx:IDBTransaction,id:string,step:Extract<Step,{kind:'proof'}>,guard:()=>void):Promise<CertificationProgress>{
 guard();const store=tx.objectStore(certificationStore),state=await readState(tx,id);requireThat(state&&JSON.stringify(state)===JSON.stringify(step.state),'STALE_CERTIFICATION');const b=state.build!;
 const p=step.proof;const current:Session|undefined=await metaRequest(tx.objectStore('sessions').get(p.session.id));requireThat(current&&JSON.stringify(current)===JSON.stringify(p.session),'STALE_CERTIFICATION');
 // Re-read the exact bounded proof material before persisting trust. Trusted
 // writers are fenced by state; this additionally catches same-session raw
 // replacement during the asynchronous proof. It is not a hostile DB defense.
 const budget=new ProofBudget(guard);budget.visited=step.visited;budget.visit();
 const unchanged=async<T extends {id:string}>(index:IDBIndex,range:IDBKeyRange,expected:readonly T[])=>{const rows=new Map(expected.map(e=>[e.id,e]));await budget.scan(index,range,v=>{const e=v as T;requireThat(rows.has(e.id)&&JSON.stringify(rows.get(e.id))===JSON.stringify(e),'STALE_CERTIFICATION');rows.delete(e.id);});requireThat(rows.size===0,'STALE_CERTIFICATION');};
 await unchanged(tx.objectStore('evidence').index('session'),IDBKeyRange.only(current.id),p.events);
 await unchanged(tx.objectStore('completions').index('scope'),IDBKeyRange.bound([current.id,''],[current.id,'\uffff']),p.completions);
 const key=partitionKey(id,p.session.id,b.id),raw=await metaRequest(store.get(key));requireThat(JSON.stringify(raw??null)===JSON.stringify(step.previous),'STALE_CERTIFICATION');
 const done:Totals={sessions:b.done.sessions+Number(step.previous===null),evidence:b.done.evidence-(step.previous?.evidence??0)+p.events.length,completions:b.done.completions-(step.previous?.completions??0)+p.completions.length};requireThat(validTotals(done),'SCAN_CAP');
 const partition:Partition={key,version:certificationVersion,buildId:b.id,evidence:p.events.length,completions:p.completions.length};await metaRequest(store.put(partition));
 let next:Build={...b,done,last:step.repair?b.last:p.session.id,dirty:step.repair?b.dirty.slice(1):b.dirty};
 if(step.repair?next.dirty.length===0:done.sessions===b.total.sessions){
  const total=await inventory(tx,id,guard);requireThat(equalTotals(done,total)&&await metaRequest(store.count(partitionRange(id)))===total.sessions&&await metaRequest(store.count(buildRange(id,b.id)))===total.sessions,'INVALID_RECORD');next={...next,total,complete:true};
 }else if(!step.repair){requireThat(done.sessions<b.total.sessions&&done.evidence<=b.total.evidence&&done.completions<=b.total.completions,'INVALID_RECORD');}
 guard();await metaRequest(store.put({...state,build:next}));guard();return progress(next);
}
