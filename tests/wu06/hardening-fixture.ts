import {SyntheticAdultAuth} from '../../packages/identity/src/index';
import {LearnerRepository,operationTailLimit} from '../../packages/learner-data/src/repository';
import {makePin} from '../../packages/learner-data/src/pin';
import type {Change,Session,Evidence} from '../../packages/learner-data/src/contracts';
import {createV1Schema} from './foundation-fixture';
function assert(condition:unknown,message:string):asserts condition{if(!condition)throw Error(message);}
async function rejects(fn:()=>Promise<unknown>,code?:string){try{await fn();}catch(e){if(code)assert(e instanceof Error&&e.message===code,`Expected ${code}, got ${String(e)}`);return;}throw Error(`Expected rejection: ${code??'operation'}`);}
function req<T>(r:IDBRequest<T>){return new Promise<T>((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
function transactionDone(t:IDBTransaction){return new Promise<void>((resolve,reject)=>{t.oncomplete=()=>resolve();t.onabort=()=>reject(t.error??Error('aborted'));});}
const versions={contentId:'crx.math.make-ten.synthetic',contentVersion:1,generatorVersion:1,adapterVersion:1,configVersion:1};
function change(s:Session,n:number):Change{return {operationId:crypto.randomUUID(),expectedRevision:s.revision,session:{...s,revision:s.revision+1,snapshot:{fixture:true,n}}};}
const input={alias:'Hardening learner',level:'grade-1',icon:'star'} as const;
async function openRaw(name:string){return req(indexedDB.open(name));}
async function count(name:string,store:string,index:string,key:IDBValidKey){const raw=await openRaw(name);try{return await req(raw.transaction(store).objectStore(store).index(index).count(key));}finally{raw.close();}}
async function migration(){
 const name=`crx-r4-migration-${crypto.randomUUID()}`;let old:IDBDatabase|undefined,repo:LearnerRepository|undefined;
 const a=new SyntheticAdultAuth('adult-a');try{
  const pin=await makePin('1234',5);const open=indexedDB.open(name,2);open.onupgradeneeded=()=>{createV1Schema(open.result);const t=open.transaction!;t.objectStore('sessions').createIndex('activityStatus',['learnerId','activity','status']);
   const put=(s:string,v:unknown)=>t.objectStore(s).put(v);
   put('accounts',{id:'account',provider:'synthetic-wu06',subject:'adult-a'});put('profiles',{...input,id:'learner',created:1,updated:1});put('links',{learnerId:'learner',accountId:'account',role:'manager',provisioned:true,epoch:8});put('pins',{...pin,learnerId:'learner'});put('device',{id:'device',accountId:'account',epoch:9});
   put('sessions',{id:'active',learnerId:'learner',activity:'make-ten',revision:200,status:'active',snapshot:{fixture:true},versions});put('slots',{learnerId:'learner',activity:'make-ten',sessionId:'active'});
   put('evidence',{id:'evidence',learnerId:'learner',sessionId:'active',activity:'make-ten',versions,skill:'math.number.make-ten',challengeId:'challenge-1',ordinal:1,outcome:'correct',assisted:false,observation:{given:7,added:3,total:10},created:1});put('completions',{id:'completion',learnerId:'learner',sessionId:'active',challengeId:'challenge-1',scope:'challenge'});
   for(let i=0;i<operationTailLimit+10;i++)put('operations',{id:`op-${String(i).padStart(4,'0')}`,learnerId:'learner',sessionId:'active',revision:i+1,digest:'0'.repeat(64)});
  };old=await req(open);
  // An uncooperative old tab blocks upgrade; the failed request must abort once unblocked.
  await rejects(()=>LearnerRepository.open(name),'STORAGE_UPGRADE_BLOCKED');old.close();old=undefined;
  // Queue behind the aborted request; read the original version before an explicit retry.
  const before=await openRaw(name);assert(before.version===2&&before.objectStoreNames.contains('links'),'blocked upgrade changed original schema');before.close();
  repo=await LearnerRepository.open(name);await a.signIn();const actor=a.access();assert(await repo.register(actor)==='account','account mapping preserved');await rejects(()=>repo!.unlock('learner','9999'),'INCORRECT_PIN');const grant=await repo.unlock('learner','1234');assert((await repo.resume(grant,'make-ten'))?.revision===200,'session revision preserved');assert((await repo.readEvidence(actor,'learner')).length===1,'evidence preserved');
  await a.reauthenticate();const backup=await repo.exportProfile(actor,'learner');assert(backup.payload.completions.length===1,'completion preserved');assert(await count(name,'operations','learner','learner')===operationTailLimit,'legacy tail capped');
  const raw=await openRaw(name);try{assert(raw.version===4&&raw.objectStoreNames.contains('intelligenceMeta')&&!raw.objectStoreNames.contains('links'),'old store removed');const tx=raw.transaction('relationships','readwrite');const done=transactionDone(tx);tx.objectStore('relationships').add({learnerId:'learner',accountId:'future-account',role:'manager',provisioned:true,epoch:1,generation:'future'});await done;}finally{raw.close();}
  await rejects(()=>repo!.currentProfile(grant),'UNSUPPORTED_RELATIONSHIP_POLICY');await rejects(()=>repo!.listManaged(actor),'UNSUPPORTED_RELATIONSHIP_POLICY');
 }finally{old?.close();repo?.close();a.dispose();indexedDB.deleteDatabase(name);}
}
async function managementStatus(){
 const name=`crx-r5-management-${crypto.randomUUID()}`,a=new SyntheticAdultAuth('adult-a'),b=new SyntheticAdultAuth('adult-b'),r=await LearnerRepository.open(name);
 try{await a.signIn();const actor=a.access();await r.register(actor);let view=await r.managementAccess(actor);assert(!view.deviceAuthorized&&!view.learners.length,'no learners, device locked');
  await a.reauthenticate();assert(await r.activateDevice(actor),'activate without profile');assert((await r.managementAccess(actor)).deviceAuthorized,'device active');
  const p=await r.createProfile(actor,input,'manager'),q=await r.createProfile(actor,{...input,alias:'Other profile'},'manager');
  await a.reauthenticate();assert(await r.provision(actor,p.id,true),'explicit provision');await a.reauthenticate();await r.setTrustedStartup(actor,p.id);const grant=await r.unlockTrustedStartup(p.id);
  await a.reauthenticate();assert(!await r.activateDevice(actor),'repeat device activation no-op');await a.reauthenticate();assert(!await r.provision(actor,p.id,true),'repeat permission no-op');assert(await r.trustedStartupLearner()===p.id,'no-op retains trust');assert((await r.currentProfile(grant)).id===p.id,'no-op retains existing grant');
  const same=await r.updateProfile(actor,p.id,{...input,alias:` ${input.alias} `});assert(same.updated===p.updated,'unchanged profile timestamp preserved');
  const edited=await r.updateProfile(actor,p.id,{...input,alias:'Renamed'},p);assert(edited.alias==='Renamed','valid edit');await rejects(()=>r.updateProfile(actor,p.id,{...input,alias:'Stale rename'},p),'PROFILE_CHANGED');assert((await r.currentProfile(grant)).alias==='Renamed','stale edit rejected');
  await a.reauthenticate();assert(await r.lockDevice(actor),'lock device');view=await r.managementAccess(actor);assert(!view.deviceAuthorized&&view.learners.some(x=>x.id===p.id&&x.configured&&!x.effective)&&view.learners.some(x=>x.id===q.id&&!x.configured&&!x.effective),'configured and effective distinguished');await rejects(()=>r.currentProfile(grant),'ACCESS_DENIED');
  await a.reauthenticate();assert(!await r.lockDevice(actor),'repeat lock no-op');await a.reauthenticate();assert(await r.activateDevice(actor),'reactivate device');view=await r.managementAccess(actor);assert(view.learners.some(x=>x.id===p.id&&x.effective)&&view.learners.some(x=>x.id===q.id&&!x.effective),'reactivation restores only configured permissions');assert(await r.trustedStartupLearner()===undefined,'lock clears trust; explicit opt-in required');
  await b.signIn();const other=b.access();await r.register(other);view=await r.managementAccess(other);assert(!view.deviceAuthorized&&!view.learners.length,'other account cannot enumerate profiles');await b.reauthenticate();await rejects(()=>r.provision(other,p.id,true),'ACCESS_DENIED');a.signOut();await rejects(()=>r.managementAccess(actor),'AUTH_REQUIRED');
 }finally{a.dispose();b.dispose();r.close();indexedDB.deleteDatabase(name);}
}
export async function exerciseHardening(){
 const passed:string[]=[];await managementStatus();passed.push('account-scoped configured/effective access, no-op writes, trust/grant preservation and stale profile edit fence');await migration();passed.push('v2 blocked upgrade, atomic retry, migrated PIN/evidence/completion/operation tail, future cardinality fails closed');
 const name=`crx-r4-hardening-${crypto.randomUUID()}`;const a=new SyntheticAdultAuth('adult-a');const r=await LearnerRepository.open(name);let peer:LearnerRepository|undefined;
 try{await a.signIn();const actor=a.access();await r.register(actor);
  await a.reauthenticate();await rejects(()=>r.setupLearner(actor,input,'manager','abc',false),'INVALID_PIN');assert((await r.listManaged(actor)).length===0,'invalid setup left partial profile');
  await a.reauthenticate();const p=await r.setupLearner(actor,input,'manager',null,true);assert(await r.trustedStartupLearner()===p.id,'explicit preference');let grant=await r.unlockTrustedStartup(p.id);
  await a.reauthenticate();const q=await r.setupLearner(actor,{...input,alias:'Other learner'},'self','2468',false);assert(await r.trustedStartupLearner()===undefined,'second learner clears trust');await rejects(()=>r.unlockTrustedStartup(p.id),'INVALID_TRUST_PREFERENCE');await rejects(()=>r.unlock(q.id),'PIN_REQUIRED');
  const old=await r.unlock(q.id,'2468');await rejects(()=>r.changeOwnPin(q.id,'0000','9876'),'INCORRECT_PIN');await r.changeOwnPin(q.id,'2468','9876');await rejects(()=>r.currentProfile(old),'ACCESS_DENIED');await rejects(()=>r.unlock(q.id,'2468'),'INCORRECT_PIN');assert((await r.currentProfile(await r.unlock(q.id,'9876'))).id===q.id,'new PIN works');passed.push('atomic setup, trusted preference, protected selection and own PIN change');
  let s=await r.start(grant,'make-ten',{fixture:true},versions);let oldest:Change|undefined,latest:Change|undefined;
  for(let i=0;i<operationTailLimit+6;i++){const c=change(s,i);assert(await r.commit(grant,c)===c.session.revision,'commit');oldest??=c;latest=c;s=c.session;}
  assert(await count(name,'operations','learner',p.id)===operationTailLimit,'operation tail bounded');assert(oldest&&latest,'test payloads');peer=await LearnerRepository.open(name);const peerGrant=await peer.unlock(p.id);assert(await peer.commit(peerGrant,latest)===s.revision,'ambiguous ack exact retry from peer');await rejects(()=>r.commit(grant,oldest!),'STALE_SESSION');assert((await r.resume(grant,'make-ten'))?.revision===s.revision,'evicted replay did not mutate');
  const next=await r.start(grant,'make-ten',{fixture:true},versions,{id:s.id,revision:s.revision});const nextChange=change(next,1);await r.commit(grant,nextChange);s=nextChange.session;assert(await count(name,'operations','learner',p.id)===operationTailLimit,'bounded across sessions');passed.push('bounded operation tail across sessions; exact retry and stale replay');
  // Inject a quota-class error at the final write; real IndexedDB transaction must roll back earlier writes.
  const originalAdd=IDBObjectStore.prototype.add;const c=change(s,2);const e:Evidence={id:'quota-evidence',learnerId:p.id,sessionId:s.id,activity:'make-ten',versions,skill:'math.number.make-ten',challengeId:'challenge-1',ordinal:c.session.revision,outcome:'incorrect',assisted:false,observation:{given:7,added:1,total:8},created:Date.now()};c.evidence=e;
  try{IDBObjectStore.prototype.add=function(this:IDBObjectStore,value:unknown,key?:IDBValidKey){if(this.name==='operations')throw new DOMException('Injected quota failure','QuotaExceededError');return originalAdd.call(this,value,key);};await rejects(()=>r.commit(grant,c),'Injected quota failure');}finally{IDBObjectStore.prototype.add=originalAdd;}
  assert((await r.resume(grant,'make-ten'))?.revision===s.revision,'quota abort rolled back session');assert((await r.readEvidence(actor,p.id)).length===0,'quota abort rolled back evidence');assert(await r.commit(grant,c)===c.session.revision,'retry after abort');s=c.session;passed.push('injected quota-class fault aborts actual transaction and retry succeeds');
  // Pause the digest before the transaction begins, revoke from a separate connection, then release.
  const digest=SubtleCrypto.prototype.digest;let release!:()=>void,entered!:()=>void;const gate=new Promise<void>(resolve=>release=resolve),ready=new Promise<void>(resolve=>entered=resolve);
  const pendingChange=change(s,3);let pending:Promise<number>|undefined;
  try{SubtleCrypto.prototype.digest=async function(this:SubtleCrypto,algorithm:AlgorithmIdentifier,data:BufferSource){entered();await gate;return digest.call(this,algorithm,data);};pending=peer.commit(peerGrant,pendingChange);void pending.catch(()=>{});await ready;await a.reauthenticate();await r.provision(actor,p.id,false);release();await rejects(()=>pending!,'ACCESS_DENIED');}finally{release();SubtleCrypto.prototype.digest=digest;}
  await a.reauthenticate();await r.provision(actor,p.id,true);grant=await r.unlock(p.id);assert((await r.resume(grant,'make-ten'))?.revision===s.revision,'revoked queued commit did not mutate');passed.push('cross-connection revocation during pending commit');
  // Real storage backup/replace race, deletion, and re-creation of the same learner ID.
  await a.reauthenticate();const backup=await r.exportProfile(actor,p.id);const changed=change(s,4);await r.commit(grant,changed);s=changed.session;
  const options={replace:true,confirmUnprotected:true as const,replacementBaseline:backup.payload};const semantic=()=>{}; // synthetic fixture only; existing integrated tests exercise real activity validators
  await a.reauthenticate();await rejects(()=>r.restoreProfile(actor,JSON.stringify(backup),semantic,options),'STALE_RESTORE_BASELINE');
  await a.reauthenticate();const recovery=await r.exportProfile(actor,p.id);await a.reauthenticate();await r.restoreProfile(actor,JSON.stringify(backup),semantic,{...options,replacementBaseline:recovery.payload});await rejects(()=>r.currentProfile(grant),'ACCESS_DENIED');
  await a.reauthenticate();await r.provision(actor,p.id,true);const beforeDelete=await r.unlock(p.id);const restored=await r.resume(beforeDelete,'make-ten');assert(restored,'restored session');const stale=change(restored,5);
  await a.reauthenticate();await r.deleteProfile(actor,p.id);await rejects(()=>r.commit(beforeDelete,stale),'ACCESS_DENIED');assert((await r.listManaged(actor)).some(x=>x.id===q.id),'other learner survived deletion');
  await a.reauthenticate();await r.restoreProfile(actor,JSON.stringify(backup),semantic,{replace:false,confirmUnprotected:true});await a.reauthenticate();await r.provision(actor,p.id,true);await rejects(()=>r.commit(beforeDelete,stale),'ACCESS_DENIED');assert((await r.resume(await r.unlock(p.id),'make-ten'))?.revision===restored.revision,'old grant did not resurrect after restoring same learner ID');passed.push('stale restore rejection, replacement, deletion isolation and grant generation fence');
  peer.close();await rejects(()=>peer!.listProvisioned());passed.push('closed database refuses reads');return passed;
 }finally{a.dispose();peer?.close();r.close();indexedDB.deleteDatabase(name);}
}
