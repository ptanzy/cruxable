import {SyntheticAdultAuth} from '../../packages/identity/src/index';
import {LearnerRepository} from '../../packages/learner-data/src/repository';
import {Diagnostics} from '../../packages/diagnostics/src/index';
import {boundedJson} from '../../packages/learner-data/src/contracts';
import type {Change,Evidence} from '../../packages/learner-data/src/contracts';
const assert=(condition:unknown,message:string)=>{if(!condition)throw new Error(message);};
async function rejects(fn:()=>Promise<unknown>,message:string){try{await fn();}catch{return;}throw new Error(`Expected failure: ${message}`);}
export function createV1Schema(db:IDBDatabase){
  db.createObjectStore('accounts',{keyPath:'id'}).createIndex('identity',['provider','subject'],{unique:true});
  db.createObjectStore('profiles',{keyPath:'id'});
  const links=db.createObjectStore('links',{keyPath:'learnerId'});links.createIndex('account','accountId');
  db.createObjectStore('pins',{keyPath:'learnerId'});db.createObjectStore('device',{keyPath:'id'});
  const sessions=db.createObjectStore('sessions',{keyPath:'id'});sessions.createIndex('learner','learnerId');sessions.createIndex('activity',['learnerId','activity']);
  const slots=db.createObjectStore('slots',{keyPath:['learnerId','activity']});slots.createIndex('learner','learnerId');
  const evidence=db.createObjectStore('evidence',{keyPath:'id'});evidence.createIndex('learner','learnerId');evidence.createIndex('learnerPage',['learnerId','id']);evidence.createIndex('session','sessionId');evidence.createIndex('attempt',['sessionId','challengeId','ordinal'],{unique:true});evidence.createIndex('skill',['learnerId','skill','created']);
  const completions=db.createObjectStore('completions',{keyPath:'id'});completions.createIndex('learner','learnerId');completions.createIndex('scope',['sessionId','scope','challengeId'],{unique:true});
  db.createObjectStore('operations',{keyPath:'id'}).createIndex('learner','learnerId');
}
async function verifyV1Upgrade(){
 const name=`crx-wu06-v1-${crypto.randomUUID()}`;
 const versions={contentId:'crx.math.make-ten.synthetic',contentVersion:1,generatorVersion:1,adapterVersion:1,configVersion:1};
 let old:IDBDatabase|undefined,repo:LearnerRepository|undefined;
 try{
 old=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open(name,1);r.onupgradeneeded=()=>{createV1Schema(r.result);const tx=r.transaction!;const put=(store:string,value:unknown)=>tx.objectStore(store).put(value);
 put('accounts',{id:'old-account',provider:'synthetic-wu06',subject:'adult-a'});put('profiles',{id:'old-learner',alias:'Old Explorer',level:'grade-1',icon:'star',created:1,updated:1});put('links',{learnerId:'old-learner',accountId:'old-account',role:'manager',provisioned:true,epoch:1});put('device',{id:'device',accountId:'old-account',epoch:1});
 put('sessions',{id:'old-active',learnerId:'old-learner',activity:'make-ten',revision:2,status:'active',snapshot:{fixture:true},versions});put('slots',{learnerId:'old-learner',activity:'make-ten',sessionId:'old-active'});
 put('sessions',{id:'old-completed',learnerId:'old-learner',activity:'number-builder',revision:3,status:'completed',snapshot:{fixture:true},versions:{...versions,contentId:'crx.math.number-builder.synthetic'}});
 put('completions',{id:'old-completion',learnerId:'old-learner',sessionId:'old-completed',challengeId:'activity',scope:'activity'});
 };r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});old.close();old=undefined;
 repo=await LearnerRepository.open(name);const access=await repo.unlock('old-learner');const rows=await repo.activityCards(access,['make-ten','number-builder','number-jump']);
 assert(rows[0]?.active?.id==='old-active'&&rows[0].active.revision===2,'migration preserved active checkpoint');assert(rows[1]?.completed===true&&!rows[1].active,'migration indexed prior completed session');assert(rows[2]?.completed===false&&!rows[2].active,'no invented completion');
 }finally{old?.close();repo?.close();indexedDB.deleteDatabase(name);}
}
export async function exerciseFoundation():Promise<string[]> {
  const names:string[]=[]; const pass=(name:string)=>names.push(name);
  await verifyV1Upgrade();pass('v1-to-v3 migration preserves saved sessions and completion lookup');
  const dbName=`crx-wu06-fixture-${crypto.randomUUID()}`;
  const a=new SyntheticAdultAuth('adult-a'),b=new SyntheticAdultAuth('adult-b');
  let db=await LearnerRepository.open(dbName);let peer:LearnerRepository|undefined;
  try {
    await a.signIn();const actor=a.access();const account=await db.register(actor);
    assert(account===await db.register(actor),'stable mapping');pass('stable synthetic identity');
    const p=await db.createProfile(actor,{alias:'Explorer',level:'grade-1',icon:'rocket'},'manager');
    const q=await db.createProfile(actor,{alias:'Independent',level:'independent',icon:'star'},'self');
    await db.updateProfile(actor,p.id,{alias:'Renamed',level:'grade-1',icon:'blocks'});
    assert((await db.listManaged(actor)).some(x=>x.id===p.id&&x.alias==='Renamed'),'stable learner id');
    assert((await db.listProvisioned()).length===0,'default locked');
    await rejects(()=>db.activateDevice(actor),'fresh device authorization');await a.reauthenticate();await db.activateDevice(actor);
    await a.reauthenticate();await db.provision(actor,p.id,true);await a.reauthenticate();await db.provision(actor,q.id,true);
    pass('profile creation, self-managed profile, rename and explicit provisioning');
    await a.reauthenticate();await db.resetPin(actor,p.id,'1234');
    await rejects(()=>db.unlock(p.id,'0000'),'wrong pin');
    const access=await db.unlock(p.id,'1234'),other=await db.unlock(q.id);
    assert((await db.listProvisioned()).find(x=>x.id===p.id)?.protected,'PIN status');pass('PIN check and separate learner access');
    const versions={contentId:'crx.math.make-ten.synthetic',contentVersion:1,generatorVersion:1,adapterVersion:1,configVersion:1};
    const s=await db.start(access,'make-ten',{fixture:true,added:2},versions);
    await rejects(()=>db.start(access,'make-ten',{fixture:true},versions),'one active slot');
    const qSession=await db.start(other,'make-ten',{fixture:true,added:0},versions);
    assert(qSession.id!==s.id,'distinct session');assert((await db.activityCards(access,['make-ten']))[0]?.active?.id===s.id,'card uses correct learner');assert((await db.activityCards(other,['make-ten']))[0]?.active?.id===qSession.id,'card isolation');
    const e:Evidence={versions,id:'attempt-1',learnerId:p.id,sessionId:s.id,activity:'make-ten',skill:'math.number.make-ten',challengeId:'challenge-1',ordinal:1,outcome:'correct',assisted:false,observation:{given:7,added:3,total:10},created:Date.now()};
    const change:Change={operationId:'operation-1',expectedRevision:0,session:{...s,revision:1,snapshot:{fixture:true,added:3}},evidence:e,completions:[{id:'completion-1',learnerId:p.id,sessionId:s.id,challengeId:e.challengeId,scope:'challenge'}]};
    assert(await db.commit(access,change)===1,'commit result');assert(await db.commit(access,change)===1,'idempotent retry');
    assert((await db.readEvidence(actor,p.id)).length===1,'single evidence row');
    await rejects(()=>db.commit(other,change),'foreign access');
    await rejects(()=>db.commit(access,{...change,operationId:'stale-op'}),'stale revision');
    await rejects(()=>db.commit(access,{...change,operationId:'different-op',expectedRevision:1,evidence:{...e,ordinal:2},session:{...change.session,revision:2}}),'duplicate evidence rollback');
    assert((await db.resume(access,'make-ten'))?.revision===1,'rollback preserved checkpoint');
    pass('atomic evidence/checkpoint/completion, replay and rollback');
    peer=await LearnerRepository.open(dbName);const peerAccess=await peer.unlock(p.id,'1234');
    const c1:Change={operationId:'race-a',expectedRevision:1,session:{...change.session,revision:2,snapshot:{fixture:true,added:4}}};
    const c2:Change={operationId:'race-b',expectedRevision:1,session:{...change.session,revision:2,snapshot:{fixture:true,added:5}}};
    const results=await Promise.allSettled([db.commit(access,c1),peer.commit(peerAccess,c2)]);assert(results.filter(r=>r.status==='fulfilled').length===1,'one CAS winner');pass('competing connections reject stale write');
    await a.reauthenticate();await db.resetPin(actor,p.id,'5678');
    await rejects(()=>db.resume(access,'make-ten'),'old grant invalidated');await rejects(()=>peer!.resume(peerAccess,'make-ten'),'peer grant invalidated');
    await rejects(()=>db.unlock(p.id,'1234'),'old pin fails');const recovered=await db.unlock(p.id,'5678');
    assert((await db.resume(recovered,'make-ten'))?.revision===2,'PIN recovery preserved session');assert((await db.readEvidence(actor,p.id)).length===1,'PIN recovery preserved evidence');pass('master PIN recovery preserves data and revokes existing grants');
    db.close();db=await LearnerRepository.open(dbName);const reopened=await db.unlock(p.id,'5678');assert((await db.resume(reopened,'make-ten'))?.revision===2,'reopen data');pass('durable IndexedDB reopen');
    await b.signIn();const otherAdult=b.access();await db.register(otherAdult);assert((await db.listProvisioned()).length===0,'switch locks old selection');await rejects(()=>db.resume(reopened,'make-ten'),'old device grant invalid');await rejects(()=>db.readEvidence(otherAdult,p.id),'foreign adult read');await b.reauthenticate();await rejects(()=>db.resetPin(otherAdult,p.id,null),'foreign adult reset');pass('account switching and foreign adult isolation');
    await a.reauthenticate();await db.activateDevice(actor);const selected=await db.unlock(p.id,'5678');
    const prior=await db.resume(selected,'make-ten');assert(prior,'saved state');await rejects(()=>db.start(selected,'make-ten',{fixture:true},versions,{id:s.id,revision:0}),'stale abandon');
    const next=await db.start(selected,'make-ten',{fixture:true},versions,{id:s.id,revision:2});assert(next.id!==s.id,'fresh session');assert((await db.readEvidence(actor,p.id)).length===1,'abandon preserves evidence');pass('explicit revision-checked abandonment');
    await a.reauthenticate();await db.deleteProfile(actor,p.id);await rejects(()=>db.resume(selected,'make-ten'),'deleted grant invalid');assert((await db.listManaged(actor)).length===1,'other learner preserved');pass('scoped deletion');
    const diag=new Diagnostics(),cleanup=diag.install(window);for(let i=0;i<1000;i++)diag.record('SAVE_FAILED');
    // Unknown payloads are dropped at ingestion, even at an untyped JS call site.
    diag.record('PRIVATE_SENTINEL' as never);window.dispatchEvent(new ErrorEvent('error',{message:'PRIVATE_SENTINEL'}));cleanup();window.dispatchEvent(new ErrorEvent('error',{message:'PRIVATE_SENTINEL'}));
    const report=JSON.stringify(diag.report());assert(!report.includes('PRIVATE_SENTINEL')&&report.length<1000,'allowlist and bounded report');assert(diag.report().incidents.find(x=>x.code==='SAVE_FAILED')?.count===1000,'aggregate');assert(diag.report().incidents.find(x=>x.code==='UNCAUGHT_ERROR')?.count===1,'cleanup');pass('sanitized diagnostic aggregation and listener cleanup');
    let invalid=false;try{boundedJson(JSON.parse('{"__proto__":{"unsafe":true}}'));}catch{invalid=true;}assert(invalid,'prototype reject');pass('bounded JSON rejects dangerous property');
    a.signOut();await rejects(()=>db.listManaged(actor),'signed-out capability');pass('stale adult capability rejected');
    return names;
  } finally {a.dispose();b.dispose();peer?.close();db.close();indexedDB.deleteDatabase(dbName);}
}
