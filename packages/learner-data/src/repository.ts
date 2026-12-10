import type {AdultAccess, Identity} from '../../identity/src/index';
import {googleDevelopmentProvider,isGoogleDevelopmentSubject} from '../../identity/src/index';
import {checkCompletion,checkEvidence,checkProfile,checkSession,sameVersions,requireThat,validActivity,validId,maxBackupBytes,maxBackupRecords} from './contracts';
import type {ActivityId,Change,ContentVersion,Evidence,Json,Profile,Session,Completion} from './contracts';
import {canAttempt,checkPinRecord,comparePin,makePin,recordAttempt,validPin} from './pin';
import type {Pin} from './pin';
import {makeBackup,readBackup,validateBackupPayload} from './backup';
import type {BackupEnvelope,LearnerBackup,SemanticBackupValidator} from './backup';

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
type Store='accounts'|'profiles'|'relationships'|'pins'|'device'|'sessions'|'slots'|'evidence'|'completions'|'operations';
const stores:Store[]=['accounts','profiles','relationships','pins','device','sessions','slots','evidence','completions','operations'];
function request<T>(r:IDBRequest<T>):Promise<T>{return new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error??new Error('STORAGE_REQUEST_FAILED'));});}
function get<T>(tx:IDBTransaction,s:Store,key:IDBValidKey):Promise<T|undefined>{return request(tx.objectStore(s).get(key));}
function indexGet<T>(tx:IDBTransaction,s:Store,index:string,key:IDBValidKey):Promise<T|undefined>{return request(tx.objectStore(s).index(index).get(key));}
function put(tx:IDBTransaction,s:Store,value:unknown){return request(tx.objectStore(s).put(value));}
function add(tx:IDBTransaction,s:Store,value:unknown){return request(tx.objectStore(s).add(value));}
function del(tx:IDBTransaction,s:Store,key:IDBValidKey){return request(tx.objectStore(s).delete(key));}
async function removeLearnerRows(tx:IDBTransaction,s:Store,id:string){
  await new Promise<void>((resolve,reject)=>{
    const store=tx.objectStore(s);const cursor=store.index('learner').openKeyCursor(IDBKeyRange.only(id));
    cursor.onerror=()=>reject(cursor.error??new Error('STORAGE_CURSOR_FAILED'));
    cursor.onsuccess=()=>{const row=cursor.result;if(!row){resolve();return;}const deletion=store.delete(row.primaryKey);deletion.onerror=()=>reject(deletion.error??new Error('STORAGE_DELETE_FAILED'));deletion.onsuccess=()=>row.continue();};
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
async function digest(v:unknown){const bytes=new TextEncoder().encode(JSON.stringify(v));return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');}
export class LearnerRepository {
  private grants=new WeakMap<LearnerAccess,Grant>();
  private constructor(private db:IDBDatabase){db.onversionchange=()=>this.close();}
  static open(name='cruxable-wu06-synthetic'):Promise<LearnerRepository>{
    return new Promise((resolve,reject)=>{
      const r=indexedDB.open(name,3);let failed=false;const timer=setTimeout(()=>{failed=true;try{r.transaction?.abort();}catch{/* already finished */}reject(new Error('STORAGE_OPEN_TIMEOUT'));},15000);
      r.onupgradeneeded=event=>{if(failed){r.transaction?.abort();return;}if(event.oldVersion===0)createSchema(r.result);else if(event.oldVersion===1||event.oldVersion===2)upgradeToV3(r.result,r.transaction!,event.oldVersion);else r.transaction?.abort();};
      r.onblocked=()=>{clearTimeout(timer);failed=true;reject(new Error('STORAGE_UPGRADE_BLOCKED'));};
      r.onerror=()=>{clearTimeout(timer);reject(r.error??new Error('STORAGE_OPEN_FAILED'));};
      r.onsuccess=()=>{clearTimeout(timer);if(failed){r.result.close();return;}resolve(new LearnerRepository(r.result));};
    });
  }
  close(){this.grants=new WeakMap();this.db.close();}
  private validateIdentity(identity:Identity){
    const synthetic = identity.provider==='synthetic-wu06' &&
      (identity.subject==='adult-a'||identity.subject==='adult-b');
    const google = identity.provider===googleDevelopmentProvider && isGoogleDevelopmentSubject(identity.subject);
    requireThat(synthetic||google,'UNSUPPORTED_PROVIDER');
  }
  private async run<T>(names:Store[],mode:IDBTransactionMode,work:(tx:IDBTransaction)=>Promise<T>):Promise<T>{
    const tx=this.db.transaction(names,mode);
    const timer=setTimeout(()=>{try{tx.abort();}catch{/* already finished */}},15000);
    const done=new Promise<void>((resolve,reject)=>{tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error??new Error('STORAGE_ABORTED'));});
    // Attach rejection handler immediately; await the original promise before reporting success.
    void done.catch(()=>{});
    try {const [value]=await Promise.all([work(tx),done]);return value;}
    catch(error){try{tx.abort();}catch{/* already finished */}await done.catch(()=>{});throw error;}finally{clearTimeout(timer);}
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
      requireThat(actor.current(),'AUTH_REQUIRED');await put(tx,'device',{id:d.id,accountId:d.accountId,epoch:d.epoch,...(id?{trustedLearnerId:id}:{})});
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
    const s:Session={id:crypto.randomUUID(),learnerId:access.learnerId,activity,revision:0,status:'active',snapshot:structuredClone(snapshot),versions:structuredClone(versions)};checkSession(s);
    return this.run(['device','relationships','slots','sessions'],'readwrite',async tx=>{const g=await this.checkGrant(tx,access);requireThat(g.learnerId===s.learnerId,'ACCESS_DENIED');const key=[g.learnerId,activity];const slot=await get<Slot>(tx,'slots',key);if(slot){requireThat(slot.sessionId===abandon?.id,'RESUME_EXISTS');const old=await get<Session>(tx,'sessions',slot.sessionId);requireThat(old&&old.learnerId===g.learnerId&&old.activity===activity&&old.status==='active'&&old.revision===abandon?.revision,'STALE_SESSION');checkSession(old);await put(tx,'sessions',{...old,status:'abandoned',revision:old.revision+1});}else requireThat(abandon===undefined,'STALE_SESSION');await add(tx,'sessions',s);await put(tx,'slots',{learnerId:g.learnerId,activity,sessionId:s.id});return s;});
  }
  async commit(access:LearnerAccess,input:Change):Promise<number>{
    const change=structuredClone(input);const s=change.session;checkSession(s);
    requireThat(validId(change.operationId)&&Number.isSafeInteger(change.expectedRevision)&&s.revision===change.expectedRevision+1&&s.status!=='abandoned','INVALID_CHANGE');
    if(change.evidence){checkEvidence(change.evidence,s);requireThat(change.evidence.ordinal===s.revision,'INVALID_EVIDENCE_ORDINAL');}
    requireThat((change.completions?.length??0)<=2,'INVALID_COMPLETION');
    for(const c of change.completions??[]){checkCompletion(c,s);requireThat(c.scope==='challenge'?change.evidence?.outcome==='correct'&&change.evidence.challengeId===c.challengeId:s.status==='completed'&&c.challengeId==='activity','INVALID_COMPLETION');}
    if(s.status==='completed')requireThat(change.completions?.some(c=>c.scope==='activity'),'MISSING_COMPLETION');
    const fingerprint=await digest(change);
    return this.run(['device','relationships','slots','sessions','evidence','completions','operations'],'readwrite',async tx=>{
      const g=await this.checkGrant(tx,access);requireThat(g.learnerId===s.learnerId,'ACCESS_DENIED');
      const retry=await get<Operation>(tx,'operations',change.operationId);if(retry){requireThat(retry.learnerId===g.learnerId&&retry.sessionId===s.id&&retry.digest===fingerprint,'OPERATION_CONFLICT');return retry.revision;}
      const slot=await get<Slot>(tx,'slots',[g.learnerId,s.activity]);const old=await get<Session>(tx,'sessions',s.id);
      requireThat(slot?.sessionId===s.id&&old?.learnerId===g.learnerId&&old.activity===s.activity&&old.status==='active'&&old.revision===change.expectedRevision,'STALE_SESSION');
      checkSession(old);requireThat(sameVersions(old.versions,s.versions),'VERSION_MISMATCH');if(change.evidence)await add(tx,'evidence',change.evidence);
      for(const c of change.completions??[])await add(tx,'completions',c);
      await put(tx,'sessions',s);if(s.status==='completed')await del(tx,'slots',[g.learnerId,s.activity]);
      await recordOperation(tx,{id:change.operationId,learnerId:g.learnerId,sessionId:s.id,digest:fingerprint,revision:s.revision});return s.revision;
    });
  }
  async readEvidence(actor:AdultAccess,id:string,limit=100,afterId?:string):Promise<Evidence[]>{
    requireThat(Number.isInteger(limit)&&limit>=1&&limit<=100&&(afterId===undefined||validId(afterId)),'INVALID_LIMIT');return this.run(['accounts','relationships','evidence','sessions'],'readonly',async tx=>{await this.owner(tx,actor,id);const rows:Evidence[]=await request(tx.objectStore('evidence').index('learnerPage').getAll(IDBKeyRange.bound([id,afterId??''],[id,'\uffff'],afterId!==undefined,false),limit));for(const e of rows){const session=await get<Session>(tx,'sessions',e.sessionId);requireThat(session&&session.learnerId===id,'INVALID_EVIDENCE');checkSession(session);checkEvidence(e,session);}requireThat(actor.current(),'AUTH_REQUIRED');return rows;});
  }
  async exportProfile(actor:AdultAccess,id:string):Promise<BackupEnvelope>{
    requireThat(actor.consumeFresh(),'REAUTH_REQUIRED');
    const payload=await this.run(['accounts','relationships','profiles','sessions','evidence','completions'],'readonly',async tx=>{
      await this.owner(tx,actor,id);const profile=await get<Profile>(tx,'profiles',id);requireThat(profile,'INVALID_PROFILE');checkProfile(profile);let records=0,bytes=0;
      async function readRows<T>(store:'sessions'|'evidence'|'completions'):Promise<T[]>{return new Promise((resolve,reject)=>{const out:T[]=[];const cursor=tx.objectStore(store).index('learner').openCursor(IDBKeyRange.only(id));cursor.onerror=()=>reject(cursor.error??Error('STORAGE_CURSOR_FAILED'));cursor.onsuccess=()=>{try{const row=cursor.result;if(!row){resolve(out);return;}bytes+=new TextEncoder().encode(JSON.stringify(row.value)).length;requireThat(++records<=maxBackupRecords&&bytes<=maxBackupBytes&&actor.current(),'BACKUP_LIMIT_OR_AUTH');out.push(row.value as T);row.continue();}catch(error){reject(error);}};});}
      const sessions=await readRows<Session>('sessions'),evidence=await readRows<Evidence>('evidence'),completions=await readRows<Completion>('completions');requireThat(actor.current(),'AUTH_REQUIRED');const b:LearnerBackup={format:'cruxable-learner-backup',schemaVersion:1,profile,sessions,evidence,completions};return b;
    });const result=await makeBackup(payload);requireThat(actor.current(),'AUTH_REQUIRED');return result;
  }
  /** Restores only a validated backup, never a merge. The app must supply the trusted
   * activity validators and explicit user confirmation; the local POC is not a trust boundary against hostile same-origin code. */
  async restoreProfile(actor:AdultAccess,text:string,semantic:SemanticBackupValidator,options:{replace:boolean;confirmUnprotected:true;replacementBaseline?:LearnerBackup}):Promise<Profile>{
    requireThat(options.confirmUnprotected===true&&actor.consumeFresh(),'REAUTH_REQUIRED');const b=await readBackup(text,semantic);requireThat(actor.current(),'AUTH_REQUIRED');const id=b.profile.id;
    return this.run(stores,'readwrite',async tx=>{const account=await this.account(tx,actor);const old=await get<Profile>(tx,'profiles',id),link=await singleLink(tx,id);
      if(old||link){requireThat(options.replace&&old&&link?.accountId===account.id&&options.replacementBaseline,'RESTORE_CONFLICT');const prior=validateBackupPayload(options.replacementBaseline);requireThat(prior.profile.id===id&&JSON.stringify(prior.profile)===JSON.stringify(old),'STALE_RESTORE_BASELINE');
        // Recovery export must still describe the exact current records; any concurrent write requires another export.
        for(const name of ['sessions','evidence','completions'] as const){const expected=new Map(prior[name].map(row=>[row.id,JSON.stringify(row)]));const current=tx.objectStore(name).index('learner');requireThat(await request(current.count(id))===expected.size,'STALE_RESTORE_BASELINE');for(const [key,value] of expected){const row=await request(tx.objectStore(name).get(key));requireThat(row&&JSON.stringify(row)===value,'STALE_RESTORE_BASELINE');}}
        for(const name of ['sessions','slots','evidence','completions','operations'] as const)await removeLearnerRows(tx,name,id);await del(tx,'pins',id);}
      else {requireThat(!options.replace,'RESTORE_CONFLICT');const count=await request(tx.objectStore('relationships').index('account').count(account.id));requireThat(count<100,'PROFILE_LIMIT');}
      requireThat(actor.current(),'AUTH_REQUIRED');const device=await get<Device>(tx,'device','device');if(device?.trustedLearnerId===id)await put(tx,'device',{id:device.id,accountId:device.accountId,epoch:device.epoch});await put(tx,'profiles',b.profile);await put(tx,'relationships',{learnerId:id,accountId:account.id,role:link?.role??'manager',provisioned:false,epoch:(link?.epoch??0)+1,generation:crypto.randomUUID()});
      for(const session of b.sessions){await add(tx,'sessions',session);if(session.status==='active')await add(tx,'slots',{learnerId:id,activity:session.activity,sessionId:session.id});}
      for(const e of b.evidence)await add(tx,'evidence',e);for(const c of b.completions)await add(tx,'completions',c);requireThat(actor.current(),'AUTH_REQUIRED');return b.profile;
    });
  }
  async deleteProfile(actor:AdultAccess,id:string){
    requireThat(actor.consumeFresh(),'REAUTH_REQUIRED');return this.run(stores,'readwrite',async tx=>{await this.owner(tx,actor,id);for(const name of ['sessions','slots','evidence','completions','operations'] as const)await removeLearnerRows(tx,name,id);requireThat(actor.current(),'AUTH_REQUIRED');await removeLearnerRows(tx,'relationships',id);for(const name of ['pins','profiles'] as const)await del(tx,name,id);const d=await get<Device>(tx,'device','device');if(d?.trustedLearnerId===id)await put(tx,'device',{id:d.id,accountId:d.accountId,epoch:d.epoch});});
  }
}
