import {SyntheticAdultAuth} from '../../../packages/identity/src/index';
import {LearnerRepository} from '../../../packages/learner-data/src/repository';
import {assessmentStore} from '../../../packages/learner-data/src/assessment';
import {makeBackup,readBackup} from '../../../packages/learner-data/src/backup';
import {createSession} from '../../../apps/elementary/src/number-builder/session';
import {encodeNumberBuilderSession} from '../../../apps/elementary/src/number-builder/recovery';
import {dispatchNumberBuilderEvidence} from '../../../apps/elementary/src/number-builder/evidence';
import {validateNumberBuilderBackup} from '../../../apps/elementary/src/number-builder/backup-proof';
import {checkpointVersions} from '../../../apps/elementary/src/learner/versions';
import {learningCheckpoint} from '../../../apps/elementary/src/learner/evidence-draft';
import {SessionSave} from '../../../apps/elementary/src/learner/session-save';
import type {AdultAccess} from '../../../packages/identity/src/index';
function assert(v:unknown,m:string):asserts v{if(!v)throw Error(m);}
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const req=<T>(r:IDBRequest<T>)=>new Promise<T>((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
async function rejects(fn:()=>unknown,message:string){try{await fn();}catch{return;}throw Error('Expected refusal: '+message);}
// Inspect disposable fixtures only. A rejected management operation must leave
// every durable store unchanged, not just the number of assessment records.
async function snapshot(name:string):Promise<unknown>{
 const db=await req(indexedDB.open(name));try{const names=Array.from(db.objectStoreNames);const tx=db.transaction(names,'readonly');const done=new Promise<void>((resolve,reject)=>{tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error);});const rows=await Promise.all(names.map(async n=>[n,await req(tx.objectStore(n).getAll())]));await done;return rows;}finally{db.close();}
}
async function deniedUnchanged(name:string,fn:()=>Promise<unknown>,message:string){
 const before=await snapshot(name);let error:unknown;try{await fn();}catch(e){error=e;}
 assert(error instanceof Error&&error.message==='ACCESS_DENIED',message+' must refuse on authority, got '+String(error));assert(same(await snapshot(name),before),message+' must leave every store unchanged');
}
export async function exerciseLedger(){
 const name=`cruxable-b2-lab-${crypto.randomUUID()}`,otherName=`cruxable-b2-lab-${crypto.randomUUID()}`;let repo:LearnerRepository|undefined,peer:LearnerRepository|undefined,ordinary:LearnerRepository|undefined;const a=new SyntheticAdultAuth('adult-a'),b=new SyntheticAdultAuth('adult-b');const checks:string[]=[];const pass=(name:string)=>checks.push(name);
 const fresh=async()=>{await a.reauthenticate();return a.access();};const freshB=async()=>{await b.reauthenticate();return b.access();};
 const semantic=validateNumberBuilderBackup;
 try{
  // Seed a v4 profile through the real repository; no direct fake ledger data.
  await a.signIn();await b.signIn();const actor=a.access(),foreign=b.access();repo=await LearnerRepository.open(name);await repo.register(foreign);await repo.register(actor);await repo.activateDevice(await fresh());const p=await repo.createProfile(actor,{alias:'Old v4 fixture',level:'grade-1',icon:'star'},'manager');await repo.provision(await fresh(),p.id,true);
  const access=await repo.unlock(p.id);const game=createSession(1,1,0);const session=await repo.start(access,'number-builder',encodeNumberBuilderSession(game),checkpointVersions('number-builder'));const saver=new SessionSave(repo,access,session);const transition=dispatchNumberBuilderEvidence(game,{type:'hint'});assert(transition.evidence,'real hint evidence');assert(await saver.save(learningCheckpoint(session,encodeNumberBuilderSession(transition.session),false,transition.evidence)),'legacy save');assert(await saver.leave(),'legacy checkpoint durable');
  const oldBackup=await repo.exportProfile(await fresh(),p.id);assert(oldBackup.payload.schemaVersion===1&&oldBackup.payload.sessions.length===1&&oldBackup.payload.evidence.length===1,'old backup version and records');await repo.lockDevice(await fresh());assert(same((await repo.exportProfile(await fresh(),p.id)).payload,oldBackup.payload),'legacy v1 export remains available while locked');await repo.activateDevice(await fresh());await rejects(()=>repo!.startAssessment(actor,p.id,'not-enabled','check',null),'v4 gate');repo.close();repo=undefined;
  await rejects(()=>LearnerRepository.open('cruxable-wu06-synthetic',true,true),'ordinary DB migration refused');
  const create=IDBDatabase.prototype.createObjectStore;try{IDBDatabase.prototype.createObjectStore=function(this:IDBDatabase,n:string,options?:IDBObjectStoreParameters){if(n===assessmentStore)throw Error('Injected migration failure');return create.call(this,n,options);};await rejects(()=>LearnerRepository.open(name,true,true),'atomic upgrade failure');}finally{IDBDatabase.prototype.createObjectStore=create;}
  const legacy=await req(indexedDB.open(name));assert(legacy.version===4&&!legacy.objectStoreNames.contains(assessmentStore),'v4 preserved after abort');legacy.close();
  repo=await LearnerRepository.open(name,true,true);assert(same(await repo.listManaged(actor),[p]),'profile survived v5 upgrade');const migrated=await repo.exportProfile(await fresh(),p.id);assert(migrated.payload.schemaVersion===2&&migrated.payload.assessments.length===0&&same(migrated.payload.sessions,oldBackup.payload.sessions)&&same(migrated.payload.evidence,oldBackup.payload.evidence),'legacy gameplay records preserved');const raw=await req(indexedDB.open(name));assert(raw.version===5&&raw.objectStoreNames.contains(assessmentStore)&&raw.objectStoreNames.contains('intelligenceMeta'),'one additive store');raw.close();pass('migration-and-release-fence');
  await rejects(()=>repo!.listAssessments(foreign,p.id),'cross account');const liveActor:AdultAccess={identity:{provider:'firebase-google:cruxable-dev',subject:'fictional'},current:()=>true,consumeFresh:()=>true};await rejects(()=>repo!.listAssessments(liveActor,p.id),'live provider');pass('authority');
  const started=await repo.startAssessment(actor,p.id,'first','check',null);assert(started.answered===0&&started.responses.length===0,'no answers initially');await rejects(()=>repo!.startAssessment(actor,p.id,'second','check',null),'one active');
  peer=await LearnerRepository.open(name,true,true);const conflict=await Promise.allSettled([repo.answerAssessment(actor,p.id,'first','c1','no','none-reported'),peer.answerAssessment(actor,p.id,'first','c1','yes','none-reported')]);assert(conflict.filter(x=>x.status==='fulfilled').length===1,'one concurrent first response wins');const winner=conflict[0]!.status==='fulfilled'?'no':'yes';const replay=await repo.answerAssessment(actor,p.id,'first','c1',winner,'none-reported');assert(replay.answered===1&&replay.responses.length===0,'exact replay and hidden answer');await rejects(()=>repo!.answerAssessment(actor,p.id,'first','c1',winner==='yes'?'no':'yes','none-reported'),'conflict');await rejects(async()=>repo!.exportProfile(await fresh(),p.id),'pending export');
  peer.close();peer=undefined;repo.close();repo=await LearnerRepository.open(name,true,true);const resumed=(await repo.listAssessments(actor,p.id))[0];assert(resumed?.answered===1&&resumed.responses.length===0,'reload preserves first response without feedback');pass('first-response-concurrency-recovery');
  const responses=['no','yes','no','no','yes'] as const;for(let i=0;i<responses.length;i++){const view=await repo.answerAssessment(actor,p.id,'first',`c${i+2}`,responses[i]!,i===0?'assisted':'none-reported');assert(view.responses.length===(i===4?6:0),'feedback only after set');}const done=(await repo.listAssessments(actor,p.id))[0]!;assert(done.status==='completed'&&done.responses[0]?.choice===winner&&done.responses[1]?.support==='assisted','original and support preserved');pass('set-feedback');
  const beforeApplication=await repo.exportProfile(await fresh(),p.id);const application=await repo.startAssessment(actor,p.id,'application','application','first');assert(application.exposure==='first-set','new application set');await rejects(async()=>repo!.restoreProfile(await fresh(),JSON.stringify(beforeApplication),semantic,{replace:true,confirmUnprotected:true,replacementBaseline:beforeApplication.payload}),'pending replacement');await repo.cancelAssessment(actor,p.id,'application');const repeat=await repo.startAssessment(actor,p.id,'application-2','application','first');assert(repeat.exposure==='repeated-set','cancel counts as exposure');await repo.cancelAssessment(actor,p.id,'application-2');pass('lineage-and-exposure');
  const backup=await repo.exportProfile(await fresh(),p.id);assert(backup.payload.schemaVersion===2&&backup.payload.assessments.length===3,'v2 complete');const decoded=await readBackup(JSON.stringify(backup),semantic);assert(same(decoded,backup.payload),'v2 roundtrip');
  // A v1 recovery snapshot cannot silently erase newer assessment history.
  await rejects(async()=>repo!.restoreProfile(await fresh(),JSON.stringify(oldBackup),semantic,{replace:true,confirmUnprotected:true,replacementBaseline:oldBackup.payload}),'stale v1 replacement');
  ordinary=await LearnerRepository.open(otherName);await ordinary.register(actor);await rejects(async()=>ordinary!.restoreProfile(await fresh(),JSON.stringify(backup),semantic,{replace:false,confirmUnprotected:true}),'v2 normal restore');ordinary.close();ordinary=undefined;
  peer=await LearnerRepository.open(otherName,true,true);await peer.register(actor);await peer.register(foreign);
  // Imports have no learner grant yet; require the active device for this adult.
  const deniedImport=async(label:string)=>{for(const incoming of [oldBackup,backup])await deniedUnchanged(otherName,async()=>peer!.restoreProfile(await fresh(),JSON.stringify(incoming),semantic,{replace:false,confirmUnprotected:true}),label+' import v'+incoming.payload.schemaVersion);};
  await deniedImport('locked device');await peer.activateDevice(await freshB());await deniedImport('other account device');await peer.activateDevice(await fresh());await peer.restoreProfile(await fresh(),JSON.stringify(oldBackup),semantic,{replace:false,confirmUnprotected:true});await peer.provision(await fresh(),p.id,true);const recoveredV1=await peer.exportProfile(await fresh(),p.id);assert(recoveredV1.payload.schemaVersion===2&&recoveredV1.payload.assessments.length===0,'v1 remains compatible');
  await peer.restoreProfile(await fresh(),JSON.stringify(backup),semantic,{replace:true,confirmUnprotected:true,replacementBaseline:recoveredV1.payload});await rejects(()=>peer!.listAssessments(actor,p.id),'restored access not provisioned');await peer.provision(await fresh(),p.id,true);assert(same((await peer.exportProfile(await fresh(),p.id)).payload,backup.payload),'restore exact history');
  // Authorized new v2 import, like v1 import, must leave the new learner unprovisioned.
  await peer.deleteProfile(await fresh(),p.id);await peer.restoreProfile(await fresh(),JSON.stringify(backup),semantic,{replace:false,confirmUnprotected:true});await deniedUnchanged(otherName,async()=>peer!.exportProfile(await fresh(),p.id),'unprovisioned import export');await peer.provision(await fresh(),p.id,true);assert(same((await peer.exportProfile(await fresh(),p.id)).payload,backup.payload),'new v2 import exact history');
  const tampered=structuredClone(backup.payload);assert(tampered.schemaVersion===2,'v2');tampered.assessments[0]!.learnerId='foreign';await rejects(()=>makeBackup(tampered),'foreign scope');pass('backup-restore');
  // Fresh reauthentication is necessary but not sufficient. Use a valid recovery
  // snapshot in every replacement attempt so denial cannot be a stale-backup false pass.
  const deniedManagement=async(label:string)=>{
    await deniedUnchanged(name,async()=>repo!.exportProfile(await fresh(),p.id),label+' export');
    await deniedUnchanged(name,async()=>repo!.restoreProfile(await fresh(),JSON.stringify(backup),semantic,{replace:true,confirmUnprotected:true,replacementBaseline:backup.payload}),label+' replacement');
    await deniedUnchanged(name,async()=>repo!.deleteProfile(await fresh(),p.id),label+' deletion');
  };
  await repo.lockDevice(await fresh());await deniedManagement('locked device');await repo.activateDevice(await fresh());assert(same((await repo.exportProfile(await fresh(),p.id)).payload,backup.payload),'unlock preserves complete recovery snapshot');
  await repo.provision(await fresh(),p.id,false);await rejects(()=>repo!.listAssessments(actor,p.id),'revoked');await deniedManagement('revoked learner');await repo.provision(await fresh(),p.id,true);
  await repo.activateDevice(await freshB());await deniedManagement('device changed account');await repo.activateDevice(await fresh());assert(same((await repo.exportProfile(await fresh(),p.id)).payload,backup.payload),'all refused management operations preserve recovery snapshot');
  // Force a lock/unlock during the asynchronous backup checksum. The old grant
  // must not authorize releasing the envelope after the transaction has ended.
  const originalDigest=crypto.subtle.digest;let crossed=false;let racedError:unknown;
  try{crypto.subtle.digest=async(algorithm,data)=>{crossed=true;await repo!.lockDevice(await fresh());await repo!.activateDevice(await fresh());return originalDigest.call(crypto.subtle,algorithm,data);};try{await repo.exportProfile(await fresh(),p.id);}catch(e){racedError=e;}}finally{crypto.subtle.digest=originalDigest;}
  assert(crossed&&racedError instanceof Error&&racedError.message==='ACCESS_DENIED','stale export grant after checksum must be refused');assert(same((await repo.exportProfile(await fresh(),p.id)).payload,backup.payload),'intervening lock preserves recovery snapshot');pass('management-authority');
  await repo.deleteProfile(await fresh(),p.id);const inspect=await req(indexedDB.open(name));assert(await req(inspect.transaction(assessmentStore).objectStore(assessmentStore).index('learner').count(p.id))===0,'assessment deletion');inspect.close();assert((await repo.listManaged(actor)).length===0,'profile removed');pass('revocation-delete');
  return checks;
 }finally{repo?.close();peer?.close();ordinary?.close();a.dispose();b.dispose();await req(indexedDB.deleteDatabase(name));await req(indexedDB.deleteDatabase(otherName));}
}
