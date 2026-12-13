import {createRoot} from 'react-dom/client';
import {SyntheticAdultAuth} from '../../../packages/identity/src/index';
import {LearnerRepository} from '../../../packages/learner-data/src/repository';
import type {SemanticBackupValidator} from '../../../packages/learner-data/src/backup';
import LearningProgress from '../../../apps/elementary/src/intelligence/LearningProgress';
import {createSession} from '../../../apps/elementary/src/number-builder/session';
import {encodeNumberBuilderSession,restoreNumberBuilderSession} from '../../../apps/elementary/src/number-builder/recovery';
import {dispatchNumberBuilderEvidence} from '../../../apps/elementary/src/number-builder/evidence';
import {validateNumberBuilderBackup} from '../../../apps/elementary/src/number-builder/backup-proof';
import {checkpointVersions} from '../../../apps/elementary/src/learner/versions';
import {learningCheckpoint} from '../../../apps/elementary/src/learner/evidence-draft';
import {SessionSave} from '../../../apps/elementary/src/learner/session-save';
import '../../../apps/elementary/src/learner/management.css';
const writerName=new URLSearchParams(location.search).get('writer');
if(writerName)await writer(writerName);else await reader();

async function writer(name:string){
 const repo=await LearnerRepository.open(name),auth=new SyntheticAdultAuth('adult-a');await auth.signIn();const actor=auth.access();
 const profile=(await repo.listManaged(actor))[0];if(!profile)throw Error('writer profile unavailable');
 async function observeWrites<T>(work:()=>Promise<T>,failStorage=false,failChannel=false){
  const originalStorage=Storage.prototype.setItem,originalChannel=BroadcastChannel.prototype.postMessage;let storage=0,channel=0,local=0;
  const event=()=>local++;window.addEventListener('cruxable.wu07a.evidence-change',event);
  Storage.prototype.setItem=function(key,value){if(key==='cruxable.wu07a.evidence-change'){storage++;if(failStorage)throw Error('fixture storage unavailable');}originalStorage.call(this,key,value);};
  BroadcastChannel.prototype.postMessage=function(value){channel++;if(failChannel)throw Error('fixture broadcast unavailable');originalChannel.call(this,value);};
  try{return {result:await work(),storage,channel,local};}finally{Storage.prototype.setItem=originalStorage;BroadcastChannel.prototype.postMessage=originalChannel;window.removeEventListener('cruxable.wu07a.evidence-change',event);}
 }
 async function checkpoint(checked:boolean){
  const access=await repo.unlock(profile!.id),session=await repo.resume(access,'number-builder');if(!session)throw Error('no active session');
  const value=restoreNumberBuilderSession(session.snapshot);const next=dispatchNumberBuilderEvidence(value,checked?{type:'check'}:{type:'math',action:{type:'add',pile:'left',denomination:1,count:1}});
  if(checked!==!!next.evidence)throw Error('unexpected evidence');const cp=learningCheckpoint(session,encodeNumberBuilderSession(next.session),next.session.phase==='finished',next.evidence);
  const change={operationId:crypto.randomUUID(),expectedRevision:session.revision,session:{...session,revision:session.revision+1,snapshot:cp.snapshot,status:cp.status},...(cp.evidence?{evidence:cp.evidence}:{}),...(cp.completions?{completions:cp.completions}:{})};
  const rev=await repo.commit(access,change);if(await repo.commit(access,change)!==rev)throw Error('idempotent replay failed');return rev;
 }
 Object.assign(window,{wu07aWriterLab:{
  ordinary:()=>observeWrites(()=>checkpoint(false)),
  noop:()=>observeWrites(async()=>{await auth.reauthenticate();return repo.provision(actor,profile.id,true);}),
  checked:()=>observeWrites(()=>checkpoint(true),true),
  revokeWithoutSignals:()=>observeWrites(async()=>{await auth.reauthenticate();if(!await repo.provision(actor,profile.id,false))throw Error('revocation not committed');return (await repo.managementAccess(actor)).learners[0]?.configured;},true,true)
 }});document.getElementById('ready')!.textContent='Writer ready';window.addEventListener('pagehide',()=>{auth.dispose();repo.close();},{once:true});
}

async function reader(){
 const name=`crx-wu07a-report-${crypto.randomUUID()}`,repo=await LearnerRepository.open(name),auth=new SyntheticAdultAuth('adult-a');
await auth.signIn();const actor=auth.access();await repo.register(actor);await auth.reauthenticate();await repo.activateDevice(actor);
const profile=await repo.createProfile(actor,{alias:'Recorded fixture',icon:'star',level:'grade-1'},'manager');await auth.reauthenticate();await repo.provision(actor,profile.id,true);
const access=await repo.unlock(profile.id);let value=createSession(1,1,0);const session=await repo.start(access,'number-builder',encodeNumberBuilderSession(value),checkpointVersions('number-builder'));const saver=new SessionSave(repo,access,session);
const next=dispatchNumberBuilderEvidence(value,{type:'check'});value=next.session;if(!next.evidence||!await saver.save(learningCheckpoint(saver.session(),encodeNumberBuilderSession(value),value.phase==='finished',next.evidence)))throw Error('fixture check not saved');await saver.leave();
let pause=false,entered=false,release:(()=>void)|undefined;
const validator:SemanticBackupValidator=async(s,e,c)=>{validateNumberBuilderBackup(s,e,c);if(pause){entered=true;await new Promise<void>(resolve=>release=resolve);}};
const root=createRoot(document.getElementById('root')!);root.render(<LearningProgress repo={repo} auth={auth} profiles={[profile]} validator={validator}/>);
const channel=new BroadcastChannel('cruxable.wu07a.evidence-change');let channelMessages=0;channel.onmessage=()=>channelMessages++;
const lab={databaseName:()=>name,async recordedTime(){const rows=await repo.readEvidence(auth.access(),profile.id);if(rows.length!==1)throw Error('expected one recorded check');return rows[0]!.created;},channelMessages:()=>channelMessages,pause(){pause=true;entered=false;},entered:()=>entered,release(){pause=false;release?.();release=undefined;},async sameIdentityTransition(){await auth.signIn();},async revokeWithStorageFailure(){const current=auth.access();await auth.reauthenticate();const original=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key==='cruxable.wu07a.evidence-change')throw Error('synthetic storage failure');original.call(this,key,value);};try{if(!await repo.provision(current,profile.id,false))throw Error('revocation not committed');}finally{Storage.prototype.setItem=original;}return (await repo.managementAccess(current)).learners[0]?.configured;}};
Object.assign(window,{wu07aReportLab:lab});document.getElementById('ready')!.textContent='Fixture ready';window.addEventListener('pagehide',()=>{lab.release();channel.close();root.unmount();auth.dispose();repo.close();indexedDB.deleteDatabase(name);},{once:true});
}
