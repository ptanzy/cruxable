import {isSessionOnly} from './session-only';
import type {AdultAccess, Identity} from '../../identity/src/index';
import {googleDevelopmentProvider,isGoogleDevelopmentSubject} from '../../identity/src/index';
import {checkCompletion,checkEvidence,checkProfile,checkSession,sameVersions,requireThat,validActivity,validId,maxBackupBytes,maxBackupRecords} from './contracts';
import type {ActivityId,Change,ContentVersion,Evidence,Json,Profile,Session,Completion,IntelligenceProofValidator} from './contracts';
import {canAttempt,checkPinRecord,comparePin,makePin,recordAttempt,validPin} from './pin';
import type {Pin} from './pin';
import {makeBackup,readBackup,validateBackupPayload} from './backup';
import type {BackupEnvelope,LearnerBackup,SemanticBackupValidator} from './backup';
import type {IntelligenceQuery,IntelligenceSnapshot} from './intelligence/types';
import {deadlineMs,emptySnapshot} from './intelligence/types';
import {certificationStore,stateKey,partitionRange,buildRange,advanceState,validState,readState,stateStamp,deviceStamp,bumpDevice} from './intelligence/certification-state';
import type {Mutation} from './intelligence/certification-state';
import type {CertificationProgress} from './intelligence/types';
import {assessmentStore,maxAssessments,isAssessmentLabName,checkAssessmentHistory,assessmentView,newAssessment,submitAssessment,cancelAssessment} from './assessment';
import type {AssessmentRecord,AssessmentView,ReportedSupport} from './assessment';
import type {AssessmentPhase,Choice} from '../../intelligence-contracts/src/assessment';

type Account={id:string;provider:string;subject:string};
type Link={learnerId:string;accountId:string;role:'manager'|'self';provisioned:boolean;epoch:number;generation:string};
type Device={id:'device';accountId:string;epoch:number;trustedLearnerId?:string};
type PinRow=Pin&{learnerId:string};
type Slot={learnerId:string;activity:ActivityId;sessionId:string};
type Operation={id:string;learnerId:string;sessionId:string;digest:string;revision:number;order:number};
/** Bounded acknowledgement history per learner, not educational history. */
export const operationTailLimit=128;
export type ManagementAccessStatus=Readonly<{deviceAuthorized:boolean;learners:readonly {id:string;role:Link['role'];configured:boolean;effective:boolean;protected:boolean}[]}>;
export type LearnerAccess=Readonly<{learnerId:string}>;
type Grant={learnerId:string;accountId:string;epoch:number;deviceEpoch:number;generation:string};
type Store='accounts'|'profiles'|'relationships'|'pins'|'device'|'sessions'|'slots'|'evidence'|'completions'|'operations'|typeof certificationStore|typeof assessmentStore;
const stores:Store[]=['accounts','profiles','relationships','pins','device','sessions','slots','evidence','completions','operations'];
function request<T>(r:IDBRequest<T>):Promise<T>{return new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error??new Error('STORAGE_REQUEST_FAILED'));});}
function get<T>(tx:IDBTransaction,s:Store,key:IDBValidKey):Promise<T|undefined>{return request(tx.objectStore(s).get(key));}
function indexGet<T>(tx:IDBTransaction,s:Store,index:string,key:IDBValidKey):Promise<T|undefined>{return request(tx.objectStore(s).index(index).get(key));}
// Collect actual mutations inside the transaction. Metadata maintenance must
// finish before the transaction commits; notifications are post-commit only.
type MutationBatch={learners:Map<string,Mutation>;device:boolean;notify:boolean};
const mutations=new WeakMap<IDBTransaction,MutationBatch>();
const trackedStores=new Set<Store>(['profiles','relationships','device','sessions','evidence','completions']);
function note(tx:IDBTransaction,s:Store,value:unknown,operation:'put'|'add'|'delete'|'bulk',learner?:string){
 const batch=mutations.get(tx);if(!batch||!trackedStores.has(s))return;
 if(s==='device'){batch.device=true;batch.notify=true;return;}
 const row=value as {id?:string;learnerId?:string;sessionId?:string;status?:string}|null;
 const id=learner??(s==='profiles'?(operation==='delete'?value:row?.id):row?.learnerId);
 requireThat(validId(id),'INVALID_CERTIFICATION_SCOPE');
 let m=batch.learners.get(id);if(!m){m={report:false,history:false,reset:false,erase:false,dirty:new Set()};batch.learners.set(id,m);}
 if(operation==='bulk'||s==='profiles'&&operation==='delete'){m.reset=true;m.history=true;}
 if(s==='profiles'&&operation==='delete')m.erase=true;
 if(s==='sessions'){
  m.history=true;
  if(operation==='add'||row?.status==='abandoned'){if(validId(row?.id))m.dirty.add(row.id);else m.reset=true;m.report=true;}
 }else if(s==='evidence'||s==='completions'){
  m.history=true;m.report=true;if(validId(row?.sessionId))m.dirty.add(row.sessionId);else m.reset=true;
 }else m.report=true;
 if(operation==='bulk')m.report=true;
 batch.notify ||= m.report;
}
function put(tx:IDBTransaction,s:Store,value:unknown){note(tx,s,value,'put');return request(tx.objectStore(s).put(value));}
function add(tx:IDBTransaction,s:Store,value:unknown){note(tx,s,value,'add');return request(tx.objectStore(s).add(value));}
function del(tx:IDBTransaction,s:Store,key:IDBValidKey){note(tx,s,key,'delete');return request(tx.objectStore(s).delete(key));}
async function maintainCertification(tx:IDBTransaction,batch:MutationBatch,enabled:boolean){
 const store=tx.objectStore(certificationStore);
 if(batch.device)await bumpDevice(tx);
 for(const [id,m] of batch.learners){
  const key=stateKey(id);
  if(m.erase){await request(store.delete(partitionRange(id)));await request(store.delete(key));continue;}
  const raw:unknown=await request(store.get(key));
  // Non-synthetic operation never creates a learner certificate. It still
  // invalidates any pre-existing metadata if the same local DB is reopened.
  if(raw===undefined&&(!enabled||!m.report))continue;
  // Ordinary checkpoints do not rewrite completed/absent certifications.
  // In-flight initial/dirty proofs still get a durable history fence.
  if(!m.report&&!m.reset&&validState(raw,id)&&(!raw.build||raw.build.complete))continue;
  if(m.reset)await request(store.delete(partitionRange(id)));
  await request(store.put(advanceState(raw,id,m)));
 }
}
async function removeLearnerRows(tx:IDBTransaction,s:Store,id:string){
  await new Promise<void>((resolve,reject)=>{
    const store=tx.objectStore(s);const cursor=store.index('learner').openKeyCursor(IDBKeyRange.only(id));let noted=false;
    cursor.onerror=()=>reject(cursor.error??new Error('STORAGE_CURSOR_FAILED'));
    cursor.onsuccess=()=>{const row=cursor.result;if(!row){resolve();return;}if(!noted){try{note(tx,s,null,'bulk',id);noted=true;}catch(e){reject(e);return;}}const deletion=store.delete(row.primaryKey);deletion.onerror=()=>reject(deletion.error??new Error('STORAGE_DELETE_FAILED'));deletion.onsuccess=()=>row.continue();};
  });
}
function createSchema(db:IDBDatabase){
  db.createObjectStore('accounts',{keyPath:'id'}).createIndex('identity',['provider','subject'],{unique:true});
  db.createObjectStore('profiles',{keyPath:'id'});
  createRelationships(db);
  db.createObjectStore('pins',{keyPath:'learnerId'});db.createObjectStore('device',{keyPath:'id'});
  const sessions=db.createObjectStore('sessions',{keyPath:'id'});sessions.createIndex('learner','learnerId');sessions.createIndex('activity',['learnerId','activity']);sessions.createIndex('activityStatus',['learnerId','activity','status']);
  const slots=db.createObjectStore('slots',{keyPath:['learnerId','activity']});slots.createIndex('learner','learnerId');
  const evidence=db.createObjectStore('evidence',{keyPath:'id'});evidence.createIndex('learner','learnerId');evidence.createIndex('learnerPage',['learnerId','id']);evidence.createIndex('session','sessionId');evidence.createIndex('attempt',['sessionId','challengeId','ordinal'],{unique:true});evidence.createIndex('skill',['learnerId','skill','created']);
  const completions=db.createObjectStore('completions',{keyPath:'id'});completions.createIndex('learner','learnerId');completions.createIndex('scope',['sessionId','scope','challengeId'],{unique:true});
  const operations=db.createObjectStore('operations',{keyPath:'id'});operations.createIndex('learner','learnerId');operations.createIndex('learnerOrder',['learnerId','order'],{unique:true});
}
function createRelationships(db:IDBDatabase){
  const links=db.createObjectStore('relationships',{keyPath:['learnerId','accountId']});
  links.createIndex('account','accountId');links.createIndex('learner','learnerId');
  return links;
}
/** V1/V2 had one link per learner and no operation ordering. Upgrade is atomic.
 * Legacy acknowledgements have no chronology; retain a deterministic bounded tail. */
function upgradeToV3(db:IDBDatabase,tx:IDBTransaction,oldVersion:number){
  if(oldVersion===1)tx.objectStore('sessions').createIndex('activityStatus',['learnerId','activity','status']);
  const target=createRelationships(db);const cursor=tx.objectStore('links').openCursor();
  cursor.onsuccess=()=>{const row=cursor.result;if(!row){db.deleteObjectStore('links');return;}
    target.add({...row.value,generation:crypto.randomUUID()});row.continue();};
  const ops=tx.objectStore('operations');ops.createIndex('learnerOrder',['learnerId','order'],{unique:true});
  const scan=ops.index('learner').openCursor();let learner:string|undefined;let order=0;let tail:IDBValidKey[]=[];
  scan.onsuccess=()=>{const row=scan.result;if(!row)return;const op=row.value as Omit<Operation,'order'>;
    if(op.learnerId!==learner){learner=op.learnerId;order=0;tail=[];}
    row.update({...op,order:++order});tail.push(row.primaryKey);
    if(tail.length>operationTailLimit)ops.delete(tail.shift()!);row.continue();};
}
/** Future cardinality is supported by the store; current policy deliberately fails closed
 * if more than one relationship exists for a learner. No new authority is implied. */
async function singleLink(tx:IDBTransaction,id:string):Promise<Link|undefined>{
  const rows:Link[]=await request(tx.objectStore('relationships').index('learner').getAll(id,2));
  requireThat(rows.length<=1,'UNSUPPORTED_RELATIONSHIP_POLICY');return rows[0];
}
async function recordOperation(tx:IDBTransaction,op:Omit<Operation,'order'>){
  const store=tx.objectStore('operations'),index=store.index('learnerOrder');
  const range=IDBKeyRange.bound([op.learnerId,0],[op.learnerId,Number.MAX_SAFE_INTEGER]);
  const newest=await request(index.openKeyCursor(range,'prev'));const order=newest?Number((newest.key as IDBValidKey[])[1])+1:1;
  requireThat(Number.isSafeInteger(order),'OPERATION_ORDER_LIMIT');await add(tx,'operations',{...op,order});
  let excess=await request(index.count(range))-operationTailLimit;
  while(excess-->0){const oldest=await request(index.openKeyCursor(range));requireThat(oldest,'INVALID_OPERATION_HISTORY');await del(tx,'operations',oldest.primaryKey);}
}
const intelligenceSignal='cruxable.wu07a.evidence-change';
// No identity, learner ID or data crosses this advisory transport. A receiver
// always rechecks durable local state; no notification is an authorization.
let intelligenceRevision=0;
let intelligenceSender:string|undefined;
function senderRef(){return intelligenceSender??=crypto.randomUUID();}
export function intelligenceViewRevision(){return intelligenceRevision;}
function signalIntelligenceChange(){
 intelligenceRevision++;
 // Local notification must not depend on storage availability.
 try{globalThis.dispatchEvent?.(new Event(intelligenceSignal));}catch{/* observer failure */}
 try{globalThis.localStorage?.setItem(intelligenceSignal,crypto.randomUUID());}catch{/* advisory storage signal */}
 // The channel is independent of storage and has no permanent publisher.
 if(typeof window!=='undefined'&&typeof BroadcastChannel!=='undefined'){
  let channel:BroadcastChannel|undefined;try{channel=new BroadcastChannel(intelligenceSignal);channel.postMessage(senderRef());}catch{/* advisory channel */}finally{channel?.close();}
 }
}
export function observeIntelligenceChannel(invalidate:()=>void):()=>void{
 let channel:BroadcastChannel|undefined;
 try{if(typeof BroadcastChannel!=='undefined'){channel=new BroadcastChannel(intelligenceSignal);const local=senderRef();channel.onmessage=e=>{if(e.data!==local)invalidate();};channel.onmessageerror=invalidate;}}catch{/* durable fallback remains active */}
 return()=>channel?.close();
}
type ReportFence={actor:AdultAccess;profile:string;device:string;stamp:string;deviceStamp:string;certified:boolean;evidenceCount:number|null;completionCount:number|null};
async function digest(v:unknown){const bytes=new TextEncoder().encode(JSON.stringify(v));return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');}
export class LearnerRepository {
  private grants=new WeakMap<LearnerAccess,Grant>();
  private reportFences=new WeakMap<IntelligenceSnapshot,ReportFence>();
  private constructor(private db:IDBDatabase,private intelligenceEnabled:boolean,readonly assessmentDevelopmentEnabled:boolean){db.onversionchange=()=>this.close();}
  static open(name='cruxable-wu06-synthetic',intelligenceEnabled=true,assessmentDevelopment=false):Promise<LearnerRepository>{
    // Release fence: the approved v5 migration is exercised only in explicitly
    // selected disposable databases. Ordinary accounts/DBs retain v4 until release.
    requireThat(!assessmentDevelopment||(intelligenceEnabled&&isAssessmentLabName(name)),'ASSESSMENT_DEVELOPMENT_ONLY');
    return new Promise((resolve,reject)=>{
      const r=indexedDB.open(name,assessmentDevelopment?5:4);let failed=false;let blockedTimer:ReturnType<typeof setTimeout>|undefined;
      const clearTimers=()=>{clearTimeout(timer);clearTimeout(blockedTimer);};
      const fail=(code:string)=>{if(failed)return;failed=true;clearTimers();try{r.transaction?.abort();}catch{/* already finished */}reject(new Error(code));};
      const timer=setTimeout(()=>fail('STORAGE_OPEN_TIMEOUT'),15000);
      // A blocked event can be transient while a close-pending connection drains
      // its transaction. Wait on this one open request, never queue more opens.
      // A still-active old writer is refused after a bounded grace period.
      r.onblocked=()=>{if(!failed&&blockedTimer===undefined)blockedTimer=setTimeout(()=>fail('STORAGE_UPGRADE_BLOCKED'),1000);};
      r.onupgradeneeded=event=>{clearTimeout(blockedTimer);if(failed){r.transaction?.abort();return;}try{if(event.oldVersion===0)createSchema(r.result);else if(event.oldVersion===1||event.oldVersion===2)upgradeToV3(r.result,r.transaction!,event.oldVersion);else if(event.oldVersion!==3&&event.oldVersion!==4){fail('STORAGE_OPEN_FAILED');return;}if(event.oldVersion<4)r.result.createObjectStore(certificationStore,{keyPath:'key'});if(assessmentDevelopment&&event.oldVersion<5)r.result.createObjectStore(assessmentStore,{keyPath:'assignmentId'}).createIndex('learner','learnerId');}catch{fail('STORAGE_OPEN_FAILED');}};
      r.onerror=()=>{clearTimers();if(!failed){failed=true;reject(r.error??new Error('STORAGE_OPEN_FAILED'));}};
      r.onsuccess=()=>{clearTimers();if(failed){r.result.close();return;}resolve(new LearnerRepository(r.result,intelligenceEnabled,assessmentDevelopment));};
    });
  }
  close(){this.grants=new WeakMap();this.reportFences=new WeakMap();this.db.close();}
  private validateIdentity(identity:Identity){
    const synthetic = identity.provider==='synthetic-wu06' &&
      (identity.subject==='adult-a'||identity.subject==='adult-b');
    const google = identity.provider===googleDevelopmentProvider && isGoogleDevelopmentSubject(identity.subject);
    requireThat(synthetic||(!this.assessmentDevelopmentEnabled&&google),'UNSUPPORTED_PROVIDER');
  }
  private async run<T>(names:Store[],mode:IDBTransactionMode,work:(tx:IDBTransaction)=>Promise<T>,timeoutMs=15000,signal?:AbortSignal):Promise<T>{
    const track=mode==='readwrite'&&names.some(s=>trackedStores.has(s));
    const tx=this.db.transaction(track&&!names.includes(certificationStore)?[...names,certificationStore]:names,mode);
    const batch:MutationBatch={learners:new Map(),device:false,notify:false};if(track)mutations.set(tx,batch);
    const cancel=()=>{try{tx.abort();}catch{/* already finished */}};
    const timer=setTimeout(cancel,timeoutMs);signal?.addEventListener('abort',cancel,{once:true});if(signal?.aborted)cancel();
    const done=new Promise<void>((resolve,reject)=>{tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error??new Error('STORAGE_ABORTED'));});
    // Attach rejection handler immediately; await the original promise before reporting success.
    void done.catch(()=>{});
    try {const [value]=await Promise.all([(async()=>{const value=await work(tx);if(track&&(batch.device||batch.learners.size))await maintainCertification(tx,batch,this.intelligenceEnabled);return value;})(),done]);if(this.intelligenceEnabled&&batch.notify)signalIntelligenceChange();return value;}
    catch(error){try{tx.abort();}catch{/* already finished */}await done.catch(()=>{});throw error;}finally{mutations.delete(tx);clearTimeout(timer);signal?.removeEventListener('abort',cancel);}
  }
  private async account(tx:IDBTransaction,actor:AdultAccess):Promise<Account>{
    requireThat(actor.current(),'AUTH_REQUIRED');this.validateIdentity(actor.identity);
    const account=await indexGet<Account>(tx,'accounts','identity',[actor.identity.provider,actor.identity.subject]);
    requireThat(account&&actor.current(),'AUTH_REQUIRED');return account;
  }
  private async owner(tx:IDBTransaction,actor:AdultAccess,id:string){
    const account=await this.account(tx,actor);const link=await singleLink(tx,id);
    requireThat(link&&link.accountId===account.id&&actor.current(),'ACCESS_DENIED');return link;
  }
  async register(actor:AdultAccess):Promise<string>{
    this.validateIdentity(actor.identity);requireThat(actor.current(),'AUTH_REQUIRED');
    return this.run(['accounts','device'],'readwrite',async tx=>{
      let account=await indexGet<Account>(tx,'accounts','identity',[actor.identity.provider,actor.identity.subject]);
      requireThat(actor.current(),'AUTH_REQUIRED');
      if(!account){account={id:crypto.randomUUID(),provider:actor.identity.provider,subject:actor.identity.subject};await add(tx,'accounts',account);}
      const device=await get<Device>(tx,'device','device');requireThat(actor.current(),'AUTH_REQUIRED');
      if(device?.accountId!==account.id)await put(tx,'device',{id:'device',accountId:'',epoch:(device?.epoch??0)+1});
      return account.id;
    });
  }
  async createProfile(actor:AdultAccess,input:Pick<Profile,'alias'|'level'|'icon'>,role:'manager'|'self'):Promise<Profile>{
    requireThat(role==='manager'||role==='self','INVALID_ROLE');
    const profile:Profile={id:crypto.randomUUID(),alias:input.alias.trim(),level:input.level,icon:input.icon,created:Date.now(),updated:Date.now()};checkProfile(profile);
    return this.run(['accounts','profiles','relationships'],'readwrite',async tx=>{
      const account=await this.account(tx,actor);const count=await request(tx.objectStore('relationships').index('account').count(account.id));requireThat(count<100,'PROFILE_LIMIT');await add(tx,'profiles',profile);requireThat(actor.current(),'AUTH_REQUIRED');
      await add(tx,'relationships',{learnerId:profile.id,accountId:account.id,role,provisioned:false,epoch:0,generation:crypto.randomUUID()});return profile;
    });
  }
  /** One explicit, fresh management action. No half-created profile on failed setup. */
  async setupLearner(actor:AdultAccess,input:Pick<Profile,'alias'|'level'|'icon'>,role:'manager'|'self',pin:string|null,trustSingle:boolean):Promise<Profile>{
    requireThat(actor.consumeFresh(),'REAUTH_REQUIRED');requireThat(role==='manager'||role==='self','INVALID_ROLE');requireThat(!trustSingle||pin===null,'INVALID_TRUST_PREFERENCE');
    const now=Date.now(),profile:Profile={...input,alias:input.alias.trim(),id:crypto.randomUUID(),created:now,updated:now};checkProfile(profile);
    const verifier=pin===null?null:await makePin(pin,1);
    return this.run(['accounts','profiles','relationships','pins','device'],'readwrite',async tx=>{
      const account=await this.account(tx,actor);const d=await get<Device>(tx,'device','device');requireThat(!d?.accountId||d.accountId===account.id,'DEVICE_LOCKED');
      const links:Link[]=await request(tx.objectStore('relationships').index('account').getAll(account.id,101));requireThat(links.length<100,'PROFILE_LIMIT');
      requireThat(!trustSingle||!links.some(l=>l.provisioned),'INVALID_TRUST_PREFERENCE');requireThat(actor.current(),'AUTH_REQUIRED');
      await add(tx,'profiles',profile);await add(tx,'relationships',{learnerId:profile.id,accountId:account.id,role,provisioned:true,epoch:1,generation:crypto.randomUUID()});
      if(verifier)await add(tx,'pins',{...verifier,learnerId:profile.id});
      requireThat(actor.current(),'AUTH_REQUIRED');await put(tx,'device',{id:'device',accountId:account.id,epoch:d?.accountId===account.id?d.epoch:(d?.epoch??0)+1,...(trustSingle?{trustedLearnerId:profile.id}:{})});return profile;
    });
  }
  private async trustedInTransaction(tx:IDBTransaction):Promise<string|undefined>{
    const d=await get<Device>(tx,'device','device');if(!d?.accountId||!d.trustedLearnerId)return undefined;
    const links:Link[]=await request(tx.objectStore('relationships').index('account').getAll(d.accountId,101));const enabled=links.filter(l=>l.provisioned);
    if(links.length>100||enabled.length!==1||enabled[0]?.learnerId!==d.trustedLearnerId)return undefined;
    await singleLink(tx,d.trustedLearnerId);return await get(tx,'pins',d.trustedLearnerId)?undefined:d.trustedLearnerId;
  }
  async trustedStartupLearner():Promise<string|undefined>{return this.run(['device','relationships','pins'],'readonly',tx=>this.trustedInTransaction(tx));}
  async unlockTrustedStartup(id:string):Promise<LearnerAccess>{
    const grant=await this.run(['device','relationships','pins'],'readonly',async tx=>{requireThat(await this.trustedInTransaction(tx)===id,'INVALID_TRUST_PREFERENCE');return this.deviceGrant(tx,id);});
    const access=Object.freeze({learnerId:id});this.grants.set(access,grant);return access;
  }
  async setTrustedStartup(actor:AdultAccess,id:string|null){
    requireThat(actor.consumeFresh(),'REAUTH_REQUIRED');return this.run(['accounts','device','relationships','pins'],'readwrite',async tx=>{
      const account=await this.account(tx,actor),d=await get<Device>(tx,'device','device');requireThat(d?.accountId===account.id,'DEVICE_LOCKED');
      if(id){const link=await this.owner(tx,actor,id);const links:Link[]=await request(tx.objectStore('relationships').index('account').getAll(account.id,101));requireThat(links.length<=100&&links.filter(l=>l.provisioned).length===1&&link.provisioned&&!await get(tx,'pins',id),'INVALID_TRUST_PREFERENCE');}
      requireThat(actor.current(),'AUTH_REQUIRED');if((d.trustedLearnerId??null)===id)return;await put(tx,'device',{id:d.id,accountId:d.accountId,epoch:d.epoch,...(id?{trustedLearnerId:id}:{})});
    });
  }
  async listManaged(actor:AdultAccess):Promise<Profile[]>{
    return this.run(['accounts','relationships','profiles'],'readonly',async tx=>{
      const account=await this.account(tx,actor);const links:Link[]=await request(tx.objectStore('relationships').index('account').getAll(account.id,101));requireThat(links.length<=100,'PROFILE_LIMIT');
      const result:Profile[]=[];for(const link of links){await singleLink(tx,link.learnerId);const p=await get<Profile>(tx,'profiles',link.learnerId);requireThat(p,'INVALID_PROFILE');checkProfile(p);result.push(p);}requireThat(actor.current(),'AUTH_REQUIRED');return result;
    });
  }
  /** Authenticated, account-scoped status; unlike the chooser, configured permissions survive device lock. */
  async managementAccess(actor:AdultAccess):Promise<ManagementAccessStatus>{
    return this.run(['accounts','device','relationships','profiles','pins'],'readonly',async tx=>{
      const account=await this.account(tx,actor),d=await get<Device>(tx,'device','device');const deviceAuthorized=d?.accountId===account.id;
      const links:Link[]=await request(tx.objectStore('relationships').index('account').getAll(account.id,101));requireThat(links.length<=100,'PROFILE_LIMIT');
      const learners:ManagementAccessStatus['learners'][number][]=[];for(const l of links){await singleLink(tx,l.learnerId);const p=await get<Profile>(tx,'profiles',l.learnerId);requireThat(p,'INVALID_PROFILE');checkProfile(p);learners.push({id:p.id,role:l.role,configured:l.provisioned,effective:deviceAuthorized&&l.provisioned,protected:!!await get(tx,'pins',p.id)});}requireThat(actor.current(),'AUTH_REQUIRED');return {deviceAuthorized,learners};
    });
  }
  async updateProfile(actor:AdultAccess,id:string,input:Pick<Profile,'alias'|'level'|'icon'>,expected?:Pick<Profile,'alias'|'level'|'icon'>){
    return this.run(['accounts','relationships','profiles'],'readwrite',async tx=>{await this.owner(tx,actor,id);const old=await get<Profile>(tx,'profiles',id);requireThat(old,'INVALID_PROFILE');checkProfile(old);const profile:Profile={...old,alias:input.alias.trim(),level:input.level,icon:input.icon,updated:Math.max(old.updated,Date.now())};checkProfile(profile);requireThat(actor.current(),'AUTH_REQUIRED');if(profile.alias===old.alias&&profile.level===old.level&&profile.icon===old.icon)return old;if(expected)requireThat(expected.alias===old.alias&&expected.level===old.level&&expected.icon===old.icon,'PROFILE_CHANGED');await put(tx,'profiles',profile);return profile;});
  }
  async activateDevice(actor:AdultAccess){
    requireThat(actor.consumeFresh(),'REAUTH_REQUIRED');
    return this.run(['accounts','device'],'readwrite',async tx=>{const account=await this.account(tx,actor);const d=await get<Device>(tx,'device','device');requireThat(actor.current(),'AUTH_REQUIRED');if(d?.accountId===account.id)return false;await put(tx,'device',{id:'device',accountId:account.id,epoch:(d?.epoch??0)+1});return true;});
  }
  async provision(actor:AdultAccess,id:string,enabled:boolean){
    requireThat(actor.consumeFresh(),'REAUTH_REQUIRED');
    return this.run(['accounts','relationships','device'],'readwrite',async tx=>{const link=await this.owner(tx,actor,id);const device=await get<Device>(tx,'device','device');requireThat(device?.accountId===link.accountId&&actor.current(),'DEVICE_LOCKED');if(link.provisioned===enabled)return false;await put(tx,'relationships',{...link,provisioned:enabled,epoch:link.epoch+1});if(device.trustedLearnerId)await put(tx,'device',{id:device.id,accountId:device.accountId,epoch:device.epoch});return true;});
  }
  async lockDevice(actor:AdultAccess){
    requireThat(actor.consumeFresh(),'REAUTH_REQUIRED');
    return this.run(['accounts','device'],'readwrite',async tx=>{const account=await this.account(tx,actor);const d=await get<Device>(tx,'device','device');requireThat(actor.current(),'AUTH_REQUIRED');if(!d?.accountId)return false;requireThat(d.accountId===account.id,'DEVICE_LOCKED');await put(tx,'device',{id:'device',accountId:'',epoch:d.epoch+1});return true;});
  }
  async listProvisioned():Promise<{id:string;alias:string;icon:Profile['icon'];protected:boolean}[]>{
    return this.run(['device','relationships','profiles','pins'],'readonly',async tx=>{const d=await get<Device>(tx,'device','device');if(!d?.accountId)return[];const links:Link[]=await request(tx.objectStore('relationships').index('account').getAll(d.accountId,101));requireThat(links.length<=100,'PROFILE_LIMIT');const result=[];for(const l of links){await singleLink(tx,l.learnerId);if(!l.provisioned)continue;const p=await get<Profile>(tx,'profiles',l.learnerId);requireThat(p,'INVALID_PROFILE');checkProfile(p);result.push({id:p.id,alias:p.alias,icon:p.icon,protected:!!await get(tx,'pins',p.id)});}return result;});
  }
  private async deviceGrant(tx:IDBTransaction,id:string):Promise<Grant>{
    const d=await get<Device>(tx,'device','device');const l=await singleLink(tx,id);requireThat(d&&l?.provisioned&&d.accountId===l.accountId,'ACCESS_DENIED');return {learnerId:id,accountId:l.accountId,epoch:l.epoch,deviceEpoch:d.epoch,generation:l.generation};
  }
  private sameGrant(a:Grant,b:Grant){return a.learnerId===b.learnerId&&a.accountId===b.accountId&&a.epoch===b.epoch&&a.deviceEpoch===b.deviceEpoch&&a.generation===b.generation;}
  private async checkGrant(tx:IDBTransaction,access:LearnerAccess):Promise<Grant>{const g=this.grants.get(access);requireThat(g&&this.sameGrant(g,await this.deviceGrant(tx,g.learnerId)),'ACCESS_DENIED');return g;}
  lockLearner(access:LearnerAccess){this.grants.delete(access);}
  async unlock(id:string,pin?:string):Promise<LearnerAccess>{
    const initial=await this.run(['device','relationships','pins'],'readonly',async tx=>({grant:await this.deviceGrant(tx,id),pin:await get<PinRow>(tx,'pins',id)}));
    let success=true;if(initial.pin){checkPinRecord(initial.pin);requireThat(canAttempt(initial.pin,Date.now()),'PIN_COOLDOWN');requireThat(typeof pin==='string'&&/^[0-9]{4,6}$/.test(pin),'PIN_REQUIRED');success=await comparePin(pin,initial.pin);}
    const grant=await this.run(['device','relationships','pins'],'readwrite',async tx=>{const g=await this.deviceGrant(tx,id);const current=await get<PinRow>(tx,'pins',id);requireThat(this.sameGrant(g,initial.grant)&&current?.revision===initial.pin?.revision,'STALE_ACCESS');if(current){requireThat(canAttempt(current,Date.now()),'PIN_COOLDOWN');await put(tx,'pins',{...recordAttempt(current,success,Date.now()),learnerId:id});}return g;});
    requireThat(success,'INCORRECT_PIN');const access=Object.freeze({learnerId:id});this.grants.set(access,grant);return access;
  }
  async resetPin(actor:AdultAccess,id:string,pin:string|null){
    requireThat(actor.consumeFresh(),'REAUTH_REQUIRED');const next=pin===null?null:await makePin(pin,0);
    return this.run(['accounts','relationships','pins','device'],'readwrite',async tx=>{const l=await this.owner(tx,actor,id);requireThat(actor.current(),'AUTH_REQUIRED');if(next){const old=await get<PinRow>(tx,'pins',id);await put(tx,'pins',{...next,revision:(old?.revision??0)+1,learnerId:id});}else await del(tx,'pins',id);await put(tx,'relationships',{...l,epoch:l.epoch+1});const d=await get<Device>(tx,'device','device');if(d?.trustedLearnerId===id)await put(tx,'device',{id:d.id,accountId:d.accountId,epoch:d.epoch});});
  }
  async changeOwnPin(id:string,oldPin:string,newPin:string){
    requireThat(validPin(newPin),'INVALID_PIN');
    // Reject an unprotected learner before attempting a change. Unlock verifies the old PIN once.
    await this.run(['device','relationships','pins'],'readonly',async tx=>{await this.deviceGrant(tx,id);requireThat(await get(tx,'pins',id),'PIN_REQUIRED');});
    const access=await this.unlock(id,oldPin);
    try{
      const initial=await this.run(['device','relationships','pins'],'readonly',async tx=>{await this.checkGrant(tx,access);const pin=await get<PinRow>(tx,'pins',id);requireThat(pin,'PIN_REQUIRED');return pin;});
      const next=await makePin(newPin,initial.revision+1);
      await this.run(['device','relationships','pins'],'readwrite',async tx=>{await this.checkGrant(tx,access);const current=await get<PinRow>(tx,'pins',id);const link=await singleLink(tx,id);requireThat(current?.revision===initial.revision&&link,'STALE_ACCESS');await put(tx,'pins',{...next,learnerId:id});await put(tx,'relationships',{...link,epoch:link.epoch+1});});
    }finally{this.lockLearner(access);}
  }
  /** Revalidate a live grant without exposing protected profile data to another account. */
  async currentProfile(access:LearnerAccess):Promise<Profile>{
    return this.run(['device','relationships','profiles'],'readonly',async tx=>{const g=await this.checkGrant(tx,access);const p=await get<Profile>(tx,'profiles',g.learnerId);requireThat(p,'INVALID_PROFILE');checkProfile(p);return p;});
  }
  /** Seven bounded slot reads and indexed completion counts; no history scan. */
  async activityCards(access:LearnerAccess,ids:readonly ActivityId[]):Promise<{activity:ActivityId;active?:Session;completed:boolean}[]>{
    requireThat(ids.length<=7&&ids.every(validActivity),'INVALID_ACTIVITY');
    return this.run(['device','relationships','slots','sessions'],'readonly',async tx=>{const g=await this.checkGrant(tx,access);const result:{activity:ActivityId;active?:Session;completed:boolean}[]=[];
      for(const activity of ids){const slot=await get<Slot>(tx,'slots',[g.learnerId,activity]);if(slot){const active=await get<Session>(tx,'sessions',slot.sessionId);requireThat(active&&active.learnerId===g.learnerId&&active.activity===activity&&active.status==='active','INVALID_SESSION');checkSession(active);result.push({activity,active,completed:false});}
        else{const completed=await request(tx.objectStore('sessions').index('activityStatus').count([g.learnerId,activity,'completed']));result.push({activity,completed:completed>0});}}
      return result;});
  }
  async resume(access:LearnerAccess,activity:ActivityId):Promise<Session|undefined>{
    requireThat(validActivity(activity),'INVALID_ACTIVITY');return this.run(['device','relationships','slots','sessions'],'readonly',async tx=>{const g=await this.checkGrant(tx,access);const slot=await get<Slot>(tx,'slots',[g.learnerId,activity]);if(!slot)return undefined;const s=await get<Session>(tx,'sessions',slot.sessionId);requireThat(s&&s.learnerId===g.learnerId&&s.activity===activity&&s.status==='active','INVALID_SESSION');checkSession(s);return s;});
  }
  async start(access:LearnerAccess,activity:ActivityId,snapshot:Json,versions:ContentVersion,abandon?:{id:string;revision:number}):Promise<Session>{
    const s:Session={id:crypto.randomUUID(),learnerId:access.learnerId,activity,revision:0,status:'active',snapshot:structuredClone(snapshot),versions:structuredClone(versions)};checkSession(s);if(isSessionOnly(s.activity)) (await import('./session-only-codec')).validateOrdinaryStart(s);
    return this.run(['device','relationships','slots','sessions'],'readwrite',async tx=>{const g=await this.checkGrant(tx,access);requireThat(g.learnerId===s.learnerId,'ACCESS_DENIED');const key=[g.learnerId,activity];const slot=await get<Slot>(tx,'slots',key);if(slot){requireThat(slot.sessionId===abandon?.id,'RESUME_EXISTS');const old=await get<Session>(tx,'sessions',slot.sessionId);requireThat(old&&old.learnerId===g.learnerId&&old.activity===activity&&old.status==='active'&&old.revision===abandon?.revision,'STALE_SESSION');checkSession(old);await put(tx,'sessions',{...old,status:'abandoned',revision:old.revision+1});}else requireThat(abandon===undefined,'STALE_SESSION');await add(tx,'sessions',s);await put(tx,'slots',{learnerId:g.learnerId,activity,sessionId:s.id});return s;});
  }
  async commit(access:LearnerAccess,input:Change):Promise<number>{
    const change=structuredClone(input);const s=change.session;checkSession(s);
    const ordinary=isSessionOnly(s.activity)?await import('./session-only-codec'):undefined;
    ordinary?.validateOrdinaryProof(s,change.evidence?[change.evidence]:[],change.completions??[]);
    requireThat(validId(change.operationId)&&Number.isSafeInteger(change.expectedRevision)&&s.revision===change.expectedRevision+1&&s.status!=='abandoned','INVALID_CHANGE');
    if(change.evidence){checkEvidence(change.evidence,s);requireThat(change.evidence.ordinal===s.revision,'INVALID_EVIDENCE_ORDINAL');}
    requireThat((change.completions?.length??0)<=2,'INVALID_COMPLETION');
    for(const c of change.completions??[]){checkCompletion(c,s);requireThat(c.scope==='challenge'?change.evidence?.outcome==='correct'&&change.evidence.challengeId===c.challengeId:s.status==='completed'&&c.challengeId==='activity','INVALID_COMPLETION');}
    if(s.status==='completed')requireThat(change.completions?.some(c=>c.scope==='activity'),'MISSING_COMPLETION');
    const fingerprint=await digest(change);
    const revision=await this.run(['device','relationships','slots','sessions','evidence','completions','operations'],'readwrite',async tx=>{
      const g=await this.checkGrant(tx,access);requireThat(g.learnerId===s.learnerId,'ACCESS_DENIED');
      const retry=await get<Operation>(tx,'operations',change.operationId);if(retry){requireThat(retry.learnerId===g.learnerId&&retry.sessionId===s.id&&retry.digest===fingerprint,'OPERATION_CONFLICT');return retry.revision;}
      const slot=await get<Slot>(tx,'slots',[g.learnerId,s.activity]);const old=await get<Session>(tx,'sessions',s.id);
      requireThat(slot?.sessionId===s.id&&old?.learnerId===g.learnerId&&old.activity===s.activity&&old.status==='active'&&old.revision===change.expectedRevision,'STALE_SESSION');
      checkSession(old);requireThat(sameVersions(old.versions,s.versions),'VERSION_MISMATCH');ordinary?.validateOrdinaryTransition(old,s);if(change.evidence)await add(tx,'evidence',change.evidence);
      for(const c of change.completions??[])await add(tx,'completions',c);
      await put(tx,'sessions',s);if(s.status==='completed')await del(tx,'slots',[g.learnerId,s.activity]);
      await recordOperation(tx,{id:change.operationId,learnerId:g.learnerId,sessionId:s.id,digest:fingerprint,revision:s.revision});return s.revision;
    });
    return revision;
  }
  async readEvidence(actor:AdultAccess,id:string,limit=100,afterId?:string):Promise<Evidence[]>{
    requireThat(Number.isInteger(limit)&&limit>=1&&limit<=100&&(afterId===undefined||validId(afterId)),'INVALID_LIMIT');return this.run(['accounts','relationships','evidence','sessions'],'readonly',async tx=>{await this.owner(tx,actor,id);const rows:Evidence[]=await request(tx.objectStore('evidence').index('learnerPage').getAll(IDBKeyRange.bound([id,afterId??''],[id,'\uffff'],afterId!==undefined,false),limit));for(const e of rows){const session=await get<Session>(tx,'sessions',e.sessionId);requireThat(session&&session.learnerId===id,'INVALID_EVIDENCE');checkSession(session);checkEvidence(e,session);}requireThat(actor.current(),'AUTH_REQUIRED');return rows;});
  }
  /** One bounded, explicitly requested certification step. Partial progress
   * is durable; no proof payload is retained and no real-provider build exists. */
  async prepareIntelligenceHistory(actor:AdultAccess,id:string,validator:IntelligenceProofValidator,signal?:AbortSignal,rebuild=false):Promise<CertificationProgress>{
    const unavailable:CertificationProgress={status:'unavailable',checked:0,total:null};
    if(!this.intelligenceEnabled||actor.identity.provider!=='synthetic-wu06'||!actor.current()||!validId(id)||signal?.aborted)return unavailable;
    const started=performance.now(),controller=new AbortController();const remaining=()=>deadlineMs-(performance.now()-started);
    const current=()=>actor.current()&&!signal?.aborted&&!controller.signal.aborted;
    let timer:ReturnType<typeof setTimeout>|undefined;let external=()=>{};
    const stopped=new Promise<CertificationProgress>(resolve=>{external=()=>{controller.abort();resolve(unavailable);};signal?.addEventListener('abort',external,{once:true});timer=setTimeout(()=>{controller.abort();resolve({status:'limited',checked:0,total:null});},Math.max(1,remaining()));if(signal?.aborted)external();});
    const names:Store[]=['accounts','relationships','profiles','device','sessions','evidence','completions',certificationStore];
    const work=async():Promise<CertificationProgress>=>{
      try{
        const cert=await import('./intelligence/certification');
        const guard=()=>{requireThat(current()&&remaining()>0,'CERTIFICATION_STOPPED');};guard();
        const prepared=await this.run(names,'readwrite',async tx=>{
          const link=await this.owner(tx,actor,id);guard();
          const [profile,device]=await Promise.all([get<Profile>(tx,'profiles',id),deviceStamp(tx)]);
          requireThat(profile,'INVALID_PROFILE');checkProfile(profile);guard();
          const step=await cert.prepareStep(tx,id,guard,rebuild);guard();return {link,device,step};
        },Math.max(1,remaining()),controller.signal);
        guard();const {step,link,device}=prepared;
        if(step.kind==='ready')return step.progress;
        await validator(step.proof.session,step.proof.events,step.proof.completions,controller.signal);guard();
        const checkAuthority=async(tx:IDBTransaction)=>{const final=await this.owner(tx,actor,id);requireThat(final.generation===link.generation&&final.epoch===link.epoch&&await deviceStamp(tx)===device,'STALE_ACCESS');guard();};
        try{return await this.run(names,'readwrite',async tx=>{
          await checkAuthority(tx);const result=await cert.commitStep(tx,id,step,guard);guard();return result;
        },Math.max(1,remaining()),controller.signal);}catch(error){
          // The failed commit transaction has rolled back. Repair only the exact
          // failed derived build, never a concurrent replacement or source data.
          if(!cert.recoverableCertificationError(error))throw error;guard();
          return await this.run(names,'readwrite',async tx=>{await checkAuthority(tx);const latest=await readState(tx,id);requireThat(latest&&JSON.stringify(latest)===JSON.stringify(step.state),'STALE_CERTIFICATION');return cert.resetCertification(tx,id,guard);},Math.max(1,remaining()),controller.signal);
        }
      }catch(error){if(remaining()<=0)return {status:'limited',checked:0,total:null};const code=error instanceof Error?error.message:'';return !current()||['AUTH_REQUIRED','ACCESS_DENIED','STALE_ACCESS','UNSUPPORTED_PROVIDER','UNSUPPORTED_RELATIONSHIP_POLICY'].includes(code)?unavailable:{status:'limited',checked:0,total:null};}
    };
    try{return await Promise.race([work(),stopped]);}finally{clearTimeout(timer);signal?.removeEventListener('abort',external);controller.abort();}
  }

  /** Synthetic-only local descriptive slice. Existing adult ownership remains the
   * authority; a learner grant or PIN alone is never sufficient. The validator
   * is the existing trusted activity proof adapter, not caller-supplied data. */
  async readIntelligenceEvidence(actor:AdultAccess,id:string,query:IntelligenceQuery,signal?:AbortSignal,validator?:IntelligenceProofValidator):Promise<IntelligenceSnapshot>{
    const started=performance.now();
    const unavailable=()=>emptySnapshot(query,'authority-change');
    const deadline=()=>emptySnapshot(query,'deadline');
    if(!this.intelligenceEnabled||actor.identity.provider!=='synthetic-wu06'||!actor.current()||signal?.aborted)return unavailable();
    const viewRevision=intelligenceViewRevision();
    const controller=new AbortController();const current=()=>actor.current()&&!signal?.aborted&&!controller.signal.aborted;
    const remaining=()=>deadlineMs-(performance.now()-started);
    if(remaining()<=0)return deadline();
    let timer:ReturnType<typeof setTimeout>|undefined;
    let cancelExternal:()=>void=()=>{};
    const stop=new Promise<IntelligenceSnapshot>(resolve=>{
      cancelExternal=()=>{controller.abort();resolve(unavailable());};signal?.addEventListener('abort',cancelExternal,{once:true});
      timer=setTimeout(()=>{controller.abort();resolve(deadline());},remaining());if(signal?.aborted)cancelExternal();
    });
    const work=async():Promise<IntelligenceSnapshot>=>{
      try{
        const reader=await import('./intelligence/reader');
        if(remaining()<=0)return deadline();if(!current()||!reader.validQuery(query,id))return unavailable();
        const {draft,profile,device,stamp,deviceRevision}=await this.run(['accounts','relationships','profiles','device','sessions','evidence','completions',certificationStore],'readonly',async tx=>{
          const link=await this.owner(tx,actor,id);requireThat(current(),'AUTH_REQUIRED');
          const [p,deviceRecord,state,deviceRevision]=await Promise.all([
            get<Profile>(tx,'profiles',id),get<Device>(tx,'device','device'),readState(tx,id),deviceStamp(tx)
          ]);requireThat(current(),'AUTH_REQUIRED');requireThat(p,'INVALID_PROFILE');checkProfile(p);
          const device=JSON.stringify(deviceRecord??null),stamp=stateStamp(state);
          const result=state?.build?.complete?await reader.collectCertified(tx,query,link,state,current,controller.signal,started):await reader.collect(tx,query,link,current,controller.signal,started);
          const final=await this.owner(tx,actor,id);requireThat(current()&&final.generation===link.generation&&final.epoch===link.epoch,'STALE_ACCESS');return {draft:result,profile:JSON.stringify(p),device,stamp,deviceRevision};
        },Math.max(1,remaining()),controller.signal);
        const snapshot=await reader.verifyDraft(draft,query,validator,started,current,controller.signal);
        if(remaining()<=0)return deadline();if(snapshot.status==='unavailable'||!current())return unavailable();
        const fresh=await this.run(['accounts','relationships','profiles','device','sessions','evidence','completions',certificationStore],'readonly',async tx=>{
          const link=await this.owner(tx,actor,id);if(link.generation!==snapshot.generation||link.epoch!==snapshot.authorityEpoch)return false;
          const [profileRecord,deviceRecord,latest,latestDeviceRevision]=await Promise.all([
            get<Profile>(tx,'profiles',id),get<Device>(tx,'device','device'),readState(tx,id),deviceStamp(tx)
          ]);
          if(!current()||JSON.stringify(profileRecord)!==profile||JSON.stringify(deviceRecord??null)!==device||
             stateStamp(latest)!==stamp||latestDeviceRevision!==deviceRevision)return false;
          const fence=draft.fence;
          if(snapshot.coverage.status==='complete-selected-slice'){
            if(!fence)return false;
            // Both paths must independently reconcile the final transaction's
            // inventory, but never repeat equivalent count queries in it.
            const total=fence.sessionCount!==undefined
              ? latest?.build?.complete?await reader.certifiedTotals(tx,id,latest,()=>requireThat(current()&&remaining()>0,'CERTIFICATION_STOPPED')):null
              : await reader.inventory(tx,id,()=>requireThat(current()&&remaining()>0,'CERTIFICATION_STOPPED'));
            if(!total||total.sessions!==(fence.sessionCount??fence.sessions.length)||total.evidence!==fence.evidenceCount||total.completions!==fence.completionCount)return false;
            // Issue bounded selected-session checks concurrently in this same
            // readonly snapshot. A trusted write changes the durable fence.
            const selected=await Promise.all(fence.sessions.map(async proof=>{const session=await get<Session>(tx,'sessions',proof.id);return !!session&&session.learnerId===id&&session.revision===proof.revision;}));if(selected.some(ok=>!ok))return false;
          }
          return current();
        },Math.max(1,remaining()),controller.signal);
        if(remaining()<=0)return deadline();if(!fresh||!current()||viewRevision!==intelligenceViewRevision())return unavailable();
        const f=snapshot.coverage.status==='complete-selected-slice'?draft.fence:undefined;
        this.reportFences.set(snapshot,{actor,profile,device,stamp,deviceStamp:deviceRevision,certified:f?.sessionCount!==undefined,evidenceCount:f?.evidenceCount??null,completionCount:f?.completionCount??null});return snapshot;
      }catch{return remaining()<=0?deadline():unavailable();}
    };
    try{return await Promise.race([work(),stop]);}finally{clearTimeout(timer);signal?.removeEventListener('abort',cancelExternal);controller.abort();}
  }

  /** A short periodic check while a synthetic report is visible. Repository
   * writes append evidence/completions or replace them with a new generation.
   * Durable per-learner revision and device stamp complement advisory signals.
   * Not instantaneous or a defense against hostile same-origin raw replacement. */
  async intelligenceSnapshotCurrent(actor:AdultAccess,snapshot:IntelligenceSnapshot,signal?:AbortSignal):Promise<boolean>{
    const fence=this.reportFences.get(snapshot);if(!fence||fence.actor!==actor||!this.intelligenceEnabled||actor.identity.provider!=='synthetic-wu06'||!actor.current()||signal?.aborted)return false;
    try{return await this.run(['accounts','relationships','profiles','device','evidence','completions',certificationStore],'readonly',async tx=>{
      const link=await this.owner(tx,actor,snapshot.learnerId);
      if(link.generation!==snapshot.generation||link.epoch!==snapshot.authorityEpoch)return false;
      const [profileRecord,deviceRecord,state,revision]=await Promise.all([
        get<Profile>(tx,'profiles',snapshot.learnerId),get<Device>(tx,'device','device'),readState(tx,snapshot.learnerId),deviceStamp(tx)
      ]);
      if(!actor.current()||signal?.aborted||JSON.stringify(profileRecord)!==fence.profile||
         JSON.stringify(deviceRecord??null)!==fence.device||stateStamp(state)!==fence.stamp||revision!==fence.deviceStamp)return false;
      const checks:Promise<boolean>[]=[];
      if(fence.certified){const build=state?.build,store=tx.objectStore(certificationStore);if(!build?.complete)return false;checks.push(Promise.all([request(store.count(partitionRange(snapshot.learnerId))),request(store.count(buildRange(snapshot.learnerId,build.id)))]).then(([all,current])=>all===build.total.sessions&&current===build.total.sessions));}
      for(const [name,expected] of [['evidence',fence.evidenceCount],['completions',fence.completionCount]] as const){
        if(expected===null)continue;const store=tx.objectStore(name),idx=store.index('learner');
        checks.push(Promise.all([request(store.count()),request(idx.count()),request(idx.count(snapshot.learnerId))]).then(([all,indexed,scoped])=>all===indexed&&scoped===expected));
      }
      return (await Promise.all(checks)).every(Boolean)&&actor.current()&&!signal?.aborted;
    },500,signal);}catch{return false;}
  }

  // Assessment operations are adult-presented in B2. No learner or guest grant
  // can invoke them. The same ledger/schema is intended for later qualified use.
  private assessmentGate(actor:AdultAccess){requireThat(this.assessmentDevelopmentEnabled&&actor.identity.provider==='synthetic-wu06'&&actor.current(),'ASSESSMENT_DEVELOPMENT_ONLY');}
  // A new import has no learner grant yet, but must have an active adult device.
  private async assessmentDeviceAuthority(tx:IDBTransaction,actor:AdultAccess):Promise<void>{
    this.assessmentGate(actor);const account=await this.account(tx,actor);const device=await get<Device>(tx,'device','device');requireThat(device?.accountId===account.id&&actor.current(),'ACCESS_DENIED');
  }
  private async assessmentAuthority(tx:IDBTransaction,actor:AdultAccess,id:string):Promise<Grant>{
    this.assessmentGate(actor);requireThat(validId(id),'INVALID_LEARNER');const link=await this.owner(tx,actor,id);const grant=await this.deviceGrant(tx,id);requireThat(link.accountId===grant.accountId&&actor.current()&&await get(tx,'profiles',id),'ACCESS_DENIED');return grant;
  }
  private async assessmentRows(tx:IDBTransaction,id:string):Promise<AssessmentRecord[]>{
    const rows:unknown=await request(tx.objectStore(assessmentStore).index('learner').getAll(id,maxAssessments+1));return checkAssessmentHistory(rows,id);
  }
  private async assessmentRun<T>(actor:AdultAccess,id:string,mode:IDBTransactionMode,work:(tx:IDBTransaction,history:AssessmentRecord[])=>Promise<T>):Promise<T>{
    this.assessmentGate(actor);const result=await this.run(['accounts','device','relationships','profiles',assessmentStore],mode,async tx=>{
      await this.assessmentAuthority(tx,actor,id);const rows=await this.assessmentRows(tx,id);const result=await work(tx,rows);await this.assessmentAuthority(tx,actor,id);return result;
    });requireThat(actor.current(),'AUTH_REQUIRED');return result;
  }
  async listAssessments(actor:AdultAccess,id:string):Promise<AssessmentView[]>{
    return this.assessmentRun(actor,id,'readonly',async(_tx,rows)=>rows.map(assessmentView));
  }
  async startAssessment(actor:AdultAccess,id:string,assignmentId:string,phase:AssessmentPhase,priorId:string|null):Promise<AssessmentView>{
    return this.assessmentRun(actor,id,'readwrite',async(tx,rows)=>{
      const prior=rows.find(r=>r.assignmentId===assignmentId);
      if(prior){requireThat(prior.phase===phase&&prior.priorId===priorId,'ASSESSMENT_ASSIGNMENT_CONFLICT');return assessmentView(prior);}
      requireThat(rows.length<maxAssessments,'ASSESSMENT_LIMIT');requireThat(!rows.some(r=>r.status==='active'),'ASSESSMENT_PENDING');
      const next=newAssessment(id,assignmentId,phase,priorId,rows,Date.now());await add(tx,assessmentStore,next);return assessmentView(next);
    });
  }
  async answerAssessment(actor:AdultAccess,id:string,assignmentId:string,taskId:string,choice:Choice,support:ReportedSupport):Promise<AssessmentView>{
    return this.assessmentRun(actor,id,'readwrite',async(tx,rows)=>{
      const row=rows.find(r=>r.assignmentId===assignmentId);requireThat(row,'ASSESSMENT_UNAVAILABLE');
      const next=submitAssessment(row,taskId,choice,support,Date.now());if(next!==row){checkAssessmentHistory(rows.map(r=>r===row?next:r),id);await put(tx,assessmentStore,next);}return assessmentView(next);
    });
  }
  async cancelAssessment(actor:AdultAccess,id:string,assignmentId:string):Promise<AssessmentView>{
    return this.assessmentRun(actor,id,'readwrite',async(tx,rows)=>{
      const row=rows.find(r=>r.assignmentId===assignmentId);requireThat(row,'ASSESSMENT_UNAVAILABLE');const next=cancelAssessment(row,Date.now());if(next!==row)await put(tx,assessmentStore,next);return assessmentView(next);
    });
  }
  private learnerStores():Store[]{return this.assessmentDevelopmentEnabled?[...stores,assessmentStore]:stores;}
  async exportProfile(actor:AdultAccess,id:string):Promise<BackupEnvelope>{
    requireThat(actor.consumeFresh(),'REAUTH_REQUIRED');
    let assessmentGrant:Grant|undefined;
    const payload=await this.run(['accounts','relationships','profiles','sessions','evidence','completions',...(this.assessmentDevelopmentEnabled?['device',assessmentStore] as const:[])],'readonly',async tx=>{
      await this.owner(tx,actor,id);if(this.assessmentDevelopmentEnabled)assessmentGrant=await this.assessmentAuthority(tx,actor,id);const profile=await get<Profile>(tx,'profiles',id);requireThat(profile,'INVALID_PROFILE');checkProfile(profile);let records=0,bytes=0;
      async function readRows<T>(store:'sessions'|'evidence'|'completions'):Promise<T[]>{return new Promise((resolve,reject)=>{const out:T[]=[];const cursor=tx.objectStore(store).index('learner').openCursor(IDBKeyRange.only(id));cursor.onerror=()=>reject(cursor.error??Error('STORAGE_CURSOR_FAILED'));cursor.onsuccess=()=>{try{const row=cursor.result;if(!row){resolve(out);return;}bytes+=new TextEncoder().encode(JSON.stringify(row.value)).length;requireThat(++records<=maxBackupRecords&&bytes<=maxBackupBytes&&actor.current(),'BACKUP_LIMIT_OR_AUTH');out.push(row.value as T);row.continue();}catch(error){reject(error);}};});}
      const sessions=await readRows<Session>('sessions'),evidence=await readRows<Evidence>('evidence'),completions=await readRows<Completion>('completions');requireThat(actor.current(),'AUTH_REQUIRED');const base={format:'cruxable-learner-backup' as const,profile,sessions,evidence,completions};
      if(this.assessmentDevelopmentEnabled){const assessments=await this.assessmentRows(tx,id);requireThat(!assessments.some(r=>r.status==='active'),'ASSESSMENT_PENDING');checkAssessmentHistory(assessments,id,false);await this.assessmentAuthority(tx,actor,id);return {...base,schemaVersion:2 as const,assessments};}
      return {...base,schemaVersion:1 as const};
    });const result=await makeBackup(payload);
    // Backup validation/checksum is asynchronous outside IndexedDB. Recheck the
    // same grant before returning the envelope, including intervening lock/revoke.
    if(this.assessmentDevelopmentEnabled)await this.run(['accounts','device','relationships','profiles'],'readonly',async tx=>{
      const current=await this.assessmentAuthority(tx,actor,id);requireThat(assessmentGrant&&this.sameGrant(assessmentGrant,current),'ACCESS_DENIED');
    });
    requireThat(actor.current(),'AUTH_REQUIRED');return result;
  }
  /** Restores only a validated backup, never a merge. The app must supply the trusted
   * activity validators and explicit user confirmation; the local POC is not a trust boundary against hostile same-origin code. */
  async restoreProfile(actor:AdultAccess,text:string,semantic:SemanticBackupValidator,options:{replace:boolean;confirmUnprotected:true;replacementBaseline?:LearnerBackup}):Promise<Profile>{
    requireThat(options.confirmUnprotected===true&&actor.consumeFresh(),'REAUTH_REQUIRED');const b=await readBackup(text,semantic);requireThat(actor.current(),'AUTH_REQUIRED');if(this.assessmentDevelopmentEnabled)this.assessmentGate(actor);else requireThat(b.schemaVersion===1,'ASSESSMENT_DEVELOPMENT_ONLY');const id=b.profile.id;
    return this.run(this.learnerStores(),'readwrite',async tx=>{const account=await this.account(tx,actor);if(this.assessmentDevelopmentEnabled)await this.assessmentDeviceAuthority(tx,actor);const old=await get<Profile>(tx,'profiles',id),link=await singleLink(tx,id);
      if(old||link){requireThat(options.replace&&old&&link?.accountId===account.id&&options.replacementBaseline,'RESTORE_CONFLICT');if(this.assessmentDevelopmentEnabled)await this.assessmentAuthority(tx,actor,id);const prior=validateBackupPayload(options.replacementBaseline);requireThat(prior.profile.id===id&&JSON.stringify(prior.profile)===JSON.stringify(old),'STALE_RESTORE_BASELINE');
        // Recovery export must still describe the exact current records; any concurrent write requires another export.
        for(const name of ['sessions','evidence','completions'] as const){const expected=new Map(prior[name].map(row=>[row.id,JSON.stringify(row)]));const current=tx.objectStore(name).index('learner');requireThat(await request(current.count(id))===expected.size,'STALE_RESTORE_BASELINE');for(const [key,value] of expected){const row=await request(tx.objectStore(name).get(key));requireThat(row&&JSON.stringify(row)===value,'STALE_RESTORE_BASELINE');}}
        if(this.assessmentDevelopmentEnabled){const rows=await this.assessmentRows(tx,id);requireThat(!rows.some(r=>r.status==='active'),'ASSESSMENT_PENDING');checkAssessmentHistory(rows,id,false);const expected=new Map((prior.schemaVersion===2?prior.assessments:[]).map(r=>[r.assignmentId,JSON.stringify(r)]));requireThat(rows.length===expected.size&&rows.every(r=>expected.get(r.assignmentId)===JSON.stringify(r)),'STALE_RESTORE_BASELINE');await this.assessmentAuthority(tx,actor,id);await removeLearnerRows(tx,assessmentStore,id);}
        for(const name of ['sessions','slots','evidence','completions','operations'] as const)await removeLearnerRows(tx,name,id);await del(tx,'pins',id);}
      else {requireThat(!options.replace,'RESTORE_CONFLICT');const count=await request(tx.objectStore('relationships').index('account').count(account.id));requireThat(count<100,'PROFILE_LIMIT');}
      if(this.assessmentDevelopmentEnabled)await this.assessmentDeviceAuthority(tx,actor);requireThat(actor.current(),'AUTH_REQUIRED');const device=await get<Device>(tx,'device','device');if(device?.trustedLearnerId===id)await put(tx,'device',{id:device.id,accountId:device.accountId,epoch:device.epoch});await put(tx,'profiles',b.profile);await put(tx,'relationships',{learnerId:id,accountId:account.id,role:link?.role??'manager',provisioned:false,epoch:(link?.epoch??0)+1,generation:crypto.randomUUID()});
      for(const session of b.sessions){await add(tx,'sessions',session);if(session.status==='active')await add(tx,'slots',{learnerId:id,activity:session.activity,sessionId:session.id});}
      for(const e of b.evidence)await add(tx,'evidence',e);for(const c of b.completions)await add(tx,'completions',c);if(b.schemaVersion===2)for(const r of b.assessments)await add(tx,assessmentStore,r);if(this.assessmentDevelopmentEnabled)await this.assessmentDeviceAuthority(tx,actor);requireThat(actor.current(),'AUTH_REQUIRED');return b.profile;
    });
  }
  async deleteProfile(actor:AdultAccess,id:string){
    requireThat(actor.consumeFresh(),'REAUTH_REQUIRED');return this.run(this.learnerStores(),'readwrite',async tx=>{await this.owner(tx,actor,id);if(this.assessmentDevelopmentEnabled){await this.assessmentAuthority(tx,actor,id);await removeLearnerRows(tx,assessmentStore,id);}for(const name of ['sessions','slots','evidence','completions','operations'] as const)await removeLearnerRows(tx,name,id);if(this.assessmentDevelopmentEnabled)await this.assessmentAuthority(tx,actor,id);requireThat(actor.current(),'AUTH_REQUIRED');await removeLearnerRows(tx,'relationships',id);for(const name of ['pins','profiles'] as const)await del(tx,name,id);const d=await get<Device>(tx,'device','device');if(d?.trustedLearnerId===id)await put(tx,'device',{id:d.id,accountId:d.accountId,epoch:d.epoch});if(this.assessmentDevelopmentEnabled)await this.assessmentDeviceAuthority(tx,actor);});
  }
}
