import {isLessonSession,isToolSession,isSessionOnly} from '../../../../packages/learner-data/src/session-only';
import {useEffect,useRef,useState} from 'react';
import type {ReactNode} from 'react';
import {boundedJson,requireThat,sameVersions} from '../../../../packages/learner-data/src/contracts';
import type {ActivityId,Session,Json} from '../../../../packages/learner-data/src/contracts';
import {useLearner} from './context';
import {SessionSave} from './session-save';
import {learningCheckpoint} from './evidence-draft';
import type {EvidenceDraft} from './evidence-draft';
import {checkpointVersions} from './versions';
import {diagnostics} from './diagnostic-service';
import type {ActivityCodec} from './codec';
type Phase='loading'|'choose'|'starting'|'ready'|'saving'|'unsaved'|'error';
type Transition<T>={value:T;evidence?:EvidenceDraft};
/** All writes begin at the accepted game-action boundary, never inside a React updater or effect.
 * Registered play starts only after an acknowledged start or validated resume. */
export function useActivitySession<T>(activity:ActivityId,codec:ActivityCodec<T>){
 const {registered,fence,launch}=useLearner();
 const noun=isLessonSession(activity)?'lesson':isToolSession(activity)?'workspace':'adventure';
 const back=isLessonSession(activity)?'#/math/learn':isToolSession(activity)?'#/math/explore':'#/math/play';
 const fenceEpoch=useRef(fence.epoch);
 function block(value:boolean){if(fenceEpoch.current===fence.epoch)fence.blocked=value;}
 const [value,setValue]=useState(codec.fresh);const current=useRef(value);
 const [phase,setPhase]=useState<Phase>(registered?'loading':'ready');const state=useRef(phase);
 const [saved,setSaved]=useState<Session|undefined>();const existing=useRef<Session|undefined>(undefined);
 const save=useRef<SessionSave|undefined>(undefined);const live=useRef(false);
 const [problem,setProblem]=useState('');const replaying=useRef(false);
 function status(p:Phase){state.current=p;if(live.current)setPhase(p);}
 function assign(v:T){current.current=v;if(live.current)setValue(v);}
 function fail(message:string){setProblem(message);status('error');}
 function read(){if(!registered)return;status('loading');setProblem('');existing.current=undefined;setSaved(undefined);
  const ticket={active:true};void registered.repository.resume(registered.access,activity).then(s=>{if(!ticket.active||!live.current)return;existing.current=s;setSaved(s);status('choose');
    const intent=launch.current;if(!intent||intent.activity!==activity||intent.learnerId!==registered.access.learnerId)return;launch.current=null;
    if(intent.kind==='restore'){if(s)continued();return;}
    if(intent.expected?.id!==s?.id||intent.expected?.revision!==s?.revision){setProblem(`The saved ${noun==='adventure'?'game':noun} changed. Review your options before continuing.`);return;}
    if(intent.kind==='continue'){if(s)continued();}else void startNew(undefined,true);},()=>{if(ticket.active&&live.current){diagnostics.record('RESTORE_FAILED');fail('Saved play could not be read. Nothing was changed.');}});return ()=>{ticket.active=false;};}
 useEffect(()=>{live.current=true;const cancel=read();return ()=>{live.current=false;cancel?.();};},[registered,activity]);
 function snapshot(v:T):Json{const raw=codec.encode(v);boundedJson(raw);return raw;}
 function continued(){if(!registered||state.current!=='choose'||!existing.current)return;
  try{const s=existing.current;requireThat(sameVersions(s.versions,checkpointVersions(activity)),'UNSUPPORTED_VERSION');const restored=codec.restore(s.snapshot);requireThat(!codec.finished(restored),'INVALID_SESSION');save.current=new SessionSave(registered.repository,registered.access,s);assign(restored);status('ready');}
  catch{diagnostics.record('RESTORE_FAILED');setProblem(`This saved ${noun} cannot be restored safely. It has not been deleted. You may start a new ${noun} or return home.`);}}
 async function startNew(replayValue?:T,confirmed=false,replacing?:Session){if(!registered||!['choose','ready'].includes(state.current))return;
  const old=state.current==='choose'?existing.current:replacing;
  if(old&&!confirmed&&!window.confirm(`Start a new ${noun}? The old unfinished ${noun} will be kept as abandoned.`))return;
  const next=replayValue??codec.fresh();replaying.current=replayValue!==undefined;status('starting');block(true);setProblem('');
  try{const s=await registered.repository.start(registered.access,activity,snapshot(next),checkpointVersions(activity),old&&{id:old.id,revision:old.revision});
   if(!live.current)return;save.current=new SessionSave(registered.repository,registered.access,s);existing.current=undefined;setSaved(undefined);assign(next);replaying.current=false;status('ready');}
  catch{if(live.current){diagnostics.record('SAVE_FAILED');fail(`A new ${noun} could not be saved. Return home or reload the saved ${noun}.`);}}
  finally{replaying.current=false;block(false);}}
 function settle(ok:boolean,started:number){diagnostics.record('SAVE_TIMING',performance.now()-started);if(!ok)diagnostics.record('SAVE_FAILED');if(live.current)status(ok?'ready':'unsaved');block(!ok);}
 function change(step:(old:T)=>Transition<T>){if(state.current!=='ready')return;
  const old=current.current;const next=step(old);
  if(!registered){assign(next.value);return;}
  const coordinator=save.current;if(!coordinator)return;
  try{const raw=snapshot(next.value);if(!next.evidence&&JSON.stringify(raw)===JSON.stringify(snapshot(old))){assign(next.value);return;}
   const checkpoint=learningCheckpoint(coordinator.session(),raw,codec.finished(next.value),next.evidence);
   const started=performance.now();block(true);status('saving');const run=coordinator.save(checkpoint);assign(next.value);void run.then(ok=>settle(ok,started));}
  catch{diagnostics.record('SAVE_FAILED');block(false);fail('This change could not be prepared for saving. Reload to recover the last saved state.');}}
 function retry(){if(state.current!=='unsaved'||!save.current)return;status('saving');const started=performance.now();void save.current.retry().then(ok=>settle(ok,started));}
 function discard(){if(state.current!=='unsaved'||!save.current||!window.confirm('Leave without retrying this unsaved change? Previously saved records are kept.'))return;
  save.current.discardFailedChange();block(false);status('error');setProblem(`Unsaved change discarded. Return home or reload the saved ${noun}.`);}
 function replay(next:T){if(!registered){assign(next);return;}if(state.current==='ready'&&save.current?.session().status==='completed')void startNew(next);}
 // Only the new ordinary activities may restart an active session in place.
 // The existing repository start transaction checks the acknowledged ID and
 // revision, then atomically abandons the old slot. No deletion or write bypass.
 function restart(){if(!isSessionOnly(activity)||state.current!=='ready')return;
  if(!registered){if(window.confirm(`Start a new ${noun}?`))assign(codec.fresh());return;}
  const old=save.current?.session();if(!old||old.status!=='active')return;
  if(!window.confirm(`Start a new ${noun}? The old unfinished ${noun} will be kept as abandoned.`))return;
  void startNew(codec.fresh(),true,old);
 }
 const gate=registered&&phase!=='ready'&&phase!=='saving'&&phase!=='unsaved'&&!(phase==='starting'&&replaying.current)?<section className="wu06-panel" aria-label={`${noun[0]!.toUpperCase()}${noun.slice(1)} recovery`}>
  <h2>{phase==='loading'||phase==='starting'?`Preparing your ${noun}…`:phase==='choose'?`Choose your ${noun}`:`${noun[0]!.toUpperCase()}${noun.slice(1)} unavailable`}</h2>
  {problem&&<p role="alert">{problem}</p>}{phase==='choose'&&<>{saved&&<button onClick={continued}>Continue {noun}</button>} <button onClick={()=>void startNew()}>{saved?`Start new ${noun}`:`Start ${noun}`}</button></>}
  {phase==='error'&&<button onClick={()=>{save.current=undefined;read();}}>Reload saved {noun}</button>}
  {phase!=='starting'&&<a href={back}>{noun==='lesson'?'Back to Learn':noun==='workspace'?'Back to Explore':'Back to Play'}</a>}</section>:null;
 function wrap(children:ReactNode){return <>{gate??<>{registered&&<section className="wu06-save" aria-label="Save status"><p role="status">{phase==='starting'?`Preparing your next ${noun}…`:phase==='saving'?'Saving your progress…':phase==='unsaved'?'Progress not saved. Retry or leave without this change.':'Progress saved on this device.'}</p>{phase==='unsaved'&&<><button onClick={retry}>Retry save</button> <button onClick={discard}>Leave without saving this change</button></>}</section>}{children}</>}</>;}
 return {value,change,replay,restart,wrap,registered:!!registered,busy:phase!=='ready'};
}
