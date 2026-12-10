import {SessionSave} from '../../apps/elementary/src/learner/session-save';
import type {Change, Session} from '../../packages/learner-data/src/contracts';
import type {LearnerAccess} from '../../packages/learner-data/src/repository';
const assert=(v:unknown,m:string)=>{if(!v)throw new Error(m);};
function throws(fn:()=>unknown){try{fn();}catch{return true;}return false;}
const session:Session={id:'session-a',learnerId:'learner-a',activity:'make-ten',revision:0,status:'active',versions:{contentId:'crx.math.make-ten.synthetic',contentVersion:1,adapterVersion:1,configVersion:1,generatorVersion:1},snapshot:{fixture:0}};
export async function exerciseSessionSave(){
 const access=Object.freeze({learnerId:'learner-a'}),received:{access:LearnerAccess;change:Change}[]=[];
 let resolve!: (v:number)=>void, reject!: (v:Error)=>void;
 const repository={commit(a:LearnerAccess,c:Change){received.push({access:a,change:c});return new Promise<number>((yes,no)=>{resolve=yes;reject=no;});}};
 const s=new SessionSave(repository,access,session);const events:string[]=[];s.observe(v=>events.push(v));
 const passed:string[]=[];
 assert(throws(()=>new SessionSave(repository,{learnerId:'learner-b'},session)),'foreign learner');passed.push('captured learner scope');
 const snapshot={fixture:1};const first=s.save({snapshot,status:'active'});snapshot.fixture=999;
 assert(s.status()==='saving'&&s.session().revision===0,'pending is not saved');assert(throws(()=>s.save({snapshot,status:'active'})),'busy fence');await Promise.resolve();assert(received[0]?.change.session.snapshot&&JSON.stringify(received[0].change.session.snapshot)==='{"fixture":1}','captured snapshot');passed.push('single pending commit and immutable capture');
 reject(new Error('PRIVATE_SENTINEL'));assert(!await first&&s.status()==='unsaved'&&s.session().revision===0,'failed save');assert(!await s.leave(),'failed save blocks leave');passed.push('failure retains checkpoint and blocks navigation');
 const retry=s.retry();await Promise.resolve();assert(JSON.stringify(received[0])===JSON.stringify(received[1]),'exact retry payload');assert(s.retry()===retry,'one retry');resolve(1);assert(await retry&&s.status()==='saved'&&s.session().revision===1,'ack');passed.push('idempotent retry and acknowledgement');
 const second=s.save({snapshot:{fixture:2},status:'active'});const leave=s.leave();await Promise.resolve();assert(received[2]?.access===access&&received[2]?.change.expectedRevision===1,'captured context and revision');resolve(2);assert(await second&&await leave&&s.status()==='closed','drain');assert(throws(()=>s.save({snapshot,status:'active'})),'closed writer');passed.push('drain before leaving and closed fence');
 const f=new SessionSave({commit:async()=>{throw new Error('FAIL');}},access,session);assert(!await f.save({snapshot,status:'active'}),'failed');f.discardFailedChange();assert(f.status()==='closed'&&f.session().revision===0,'discard only uncommitted');passed.push('explicit discard preserves last committed state');
 assert(events.join(',')==='saved,saving,unsaved,saving,saved,saving,saved,closed','status sequence');return passed;
}
