/** Local certification metadata only. No answers, educational conclusions or private data.
 * Version is also the certification-policy version; bump when mappings/proof policy change. */
import {requireThat,validId} from '../contracts';
export const certificationStore='intelligenceMeta';
export const certificationVersion=1;
export const certificationSessionLimit=100000;
export type Totals={sessions:number;evidence:number;completions:number};
export type Build={id:string;history:number;last:string|null;done:Totals;total:Totals;complete:boolean;dirty:string[]};
export type CertificationState={key:[string,'state'];version:1;incarnation:string;revision:number;history:number;build:Build|null};
export type Partition={key:[string,'partition',string,string];version:1;buildId:string;evidence:number;completions:number};
const natural=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0;
const object=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const exact=(v:Record<string,unknown>,keys:string[])=>Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
export function validTotals(v:unknown):v is Totals{return object(v)&&exact(v,['sessions','evidence','completions'])&&natural(v.sessions)&&v.sessions<=certificationSessionLimit&&natural(v.evidence)&&natural(v.completions);}
export function equalTotals(a:Totals,b:Totals){return a.sessions===b.sessions&&a.evidence===b.evidence&&a.completions===b.completions;}
export function validState(v:unknown,id:string):v is CertificationState{
 if(!object(v)||!exact(v,['key','version','incarnation','revision','history','build'])||!Array.isArray(v.key)||v.key.length!==2||v.key[0]!==id||v.key[1]!=='state'||v.version!==certificationVersion||!validId(v.incarnation)||!natural(v.revision)||!natural(v.history))return false;
 if(v.build===null)return true;const b=v.build;
 return object(b)&&exact(b,['id','history','last','done','total','complete','dirty'])&&validId(b.id)&&natural(b.history)&&b.history<=v.history&&(b.last===null||validId(b.last))&&validTotals(b.done)&&validTotals(b.total)&&typeof b.complete==='boolean'&&Array.isArray(b.dirty)&&b.dirty.length<=128&&b.dirty.every(validId)&&new Set(b.dirty).size===b.dirty.length&&(!b.dirty.length?b.done.sessions<=b.total.sessions&&b.done.evidence<=b.total.evidence&&b.done.completions<=b.total.completions:true)&&(!b.complete||b.dirty.length===0&&equalTotals(b.done,b.total)&&b.history===v.history)&&(!b.complete&&!b.dirty.length?(b.done.sessions===0)===(b.last===null)&&b.done.sessions<b.total.sessions:true);
}
export function newState(id:string):CertificationState{return {key:[id,'state'],version:certificationVersion,incarnation:crypto.randomUUID(),revision:0,history:0,build:null};}
export function stateKey(id:string):[string,'state']{return [id,'state'];}
const buildKey=(buildId:string)=>`v${certificationVersion}-${buildId}`;
export function partitionKey(id:string,session:string,buildId:string):[string,'partition',string,string]{return [id,'partition',buildKey(buildId),session];}
export function buildRange(id:string,buildId:string){return IDBKeyRange.bound([id,'partition',buildKey(buildId),''],[id,'partition',buildKey(buildId),'\uffff']);}
export function partitionRange(id:string){return IDBKeyRange.bound([id,'partition',''],[id,'partition','\uffff']);}
export function validPartition(v:unknown,id:string,sid:string,buildId:string):v is Partition{
 return object(v)&&exact(v,['key','version','buildId','evidence','completions'])&&Array.isArray(v.key)&&v.key.length===4&&v.key[0]===id&&v.key[1]==='partition'&&v.key[2]===buildKey(buildId)&&v.key[3]===sid&&v.version===certificationVersion&&v.buildId===buildId&&natural(v.evidence)&&natural(v.completions)&&v.evidence+v.completions<4096;
}
export function stateStamp(s:CertificationState|undefined){return s?`${s.incarnation}:${s.revision}:${s.build?.complete?s.build.id:'-'}`:'uncertified';}
export type Mutation={report:boolean;history:boolean;reset:boolean;erase:boolean;dirty:Set<string>};
export function advanceState(raw:unknown,id:string,m:Mutation):CertificationState{
 const s=validState(raw,id)?raw:newState(id);
 // On exhaustion rotate the incarnation rather than allowing a reused stamp.
 if(s.revision>=Number.MAX_SAFE_INTEGER||s.history>=Number.MAX_SAFE_INTEGER)return newState(id);
 const history=s.history+Number(m.history),revision=s.revision+Number(m.report);
 let build=s.build;
 if(m.reset)build=null;
 else if(build){
  if(build.complete||build.dirty.length){
   const dirty=[...new Set([...build.dirty,...m.dirty])].sort();
   build=dirty.length>128?null:{...build,history,dirty,complete:dirty.length===0};
  }else if(m.report||m.history)build=null; // interrupted first census cannot certify
 }
 return {...s,revision,history,build};
}
const deviceKey=['global','device'];
export async function deviceStamp(tx:IDBTransaction):Promise<string>{
 const raw:unknown=await metaRequest(tx.objectStore(certificationStore).get(deviceKey));
 requireThat(raw===undefined||object(raw)&&exact(raw,['key','version','stamp'])&&raw.version===certificationVersion&&Array.isArray(raw.key)&&raw.key.length===2&&raw.key[0]==='global'&&raw.key[1]==='device'&&validId(raw.stamp),'INVALID_CERTIFICATION');
 return raw===undefined?'uncertified-device':(raw as {stamp:string}).stamp;
}
export async function bumpDevice(tx:IDBTransaction){await metaRequest(tx.objectStore(certificationStore).put({key:deviceKey,version:certificationVersion,stamp:crypto.randomUUID()}));}
export function metaRequest<T>(r:IDBRequest<T>):Promise<T>{return new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error??Error('STORAGE_READ'));});}
export async function readState(tx:IDBTransaction,id:string):Promise<CertificationState|undefined>{const raw:unknown=await metaRequest(tx.objectStore(certificationStore).get(stateKey(id)));requireThat(raw===undefined||validState(raw,id),'INVALID_CERTIFICATION');return raw as CertificationState|undefined;}
