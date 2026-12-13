import {useEffect,useRef,useState} from 'react';
import type {AdultAuth} from '../../../../packages/identity/src/index';
import type {Profile} from '../../../../packages/learner-data/src/contracts';
import type {LearnerRepository} from '../../../../packages/learner-data/src/repository';
import type {AssessmentView,ReportedSupport} from '../../../../packages/learner-data/src/assessment';
import {equalityTasks,correctChoice} from '../../../../packages/intelligence-contracts/src/assessment';
import type {AssessmentPhase,Choice,EqualityTask} from '../../../../packages/intelligence-contracts/src/assessment';
import {accessSignalKey} from '../learner/continuity';
const names:Record<AssessmentPhase,string>={check:'Initial check',application:'Fresh application',reassessment:'Reassessment'};
function Dots({count,label,compact=false}:{count:number;label:string;compact?:boolean}){
 return <span aria-label={`${label}: ${Array.from({length:count},()=> 'dot').join(', ')}`} role="img" style={{display:'inline-block',maxWidth:compact?'3.5rem':'12rem',overflowWrap:'anywhere',fontSize:'1.6rem',lineHeight:1.4,letterSpacing:'.2em'}}>{'●'.repeat(count)}</span>;
}
function Task({task}:{task:EqualityTask}){
 return task.demand.representation==='concrete'?<div><p><Dots count={task.left[0]!} label="First group"/></p><p><Dots count={task.right[0]!} label="Second group" compact/></p></div>:<p style={{fontSize:'1.5rem'}}>{task.left.join(' + ')} = {task.right.join(' + ')}</p>;
}
/** Minimal adult-presented workflow. This is the actual shared component, not a
 * parallel assessment engine. It is admitted only for the isolated B2 operator. */
export default function EqualityWorkspace({repo,auth,profiles}:{repo:LearnerRepository;auth:AdultAuth;profiles:readonly Profile[]}){
 const [id,setId]=useState(''),[rows,setRows]=useState<AssessmentView[]>([]),[loaded,setLoaded]=useState(false),[busy,setBusy]=useState(false),[status,setStatus]=useState('Choose a fictional learner.'),[choice,setChoice]=useState<Choice|null>(null),[support,setSupport]=useState<ReportedSupport>('unknown'),[teach,setTeach]=useState(false),[step,setStep]=useState(0);
 const ticket=useRef(0),inFlight=useRef(false),heading=useRef<HTMLHeadingElement>(null),current=useRef(id);current.current=id;
 function invalidate(message:string){ticket.current++;inFlight.current=false;setBusy(false);setLoaded(false);setRows([]);setChoice(null);setSupport('unknown');setTeach(false);setStep(0);setStatus(message);}
 useEffect(()=>{const reset=()=>invalidate('Access or records may have changed. Load the learner again.');const storage=(e:StorageEvent)=>{if(e.key===accessSignalKey||e.key===null)reset();};const hidden=()=>{if(document.visibilityState==='hidden')reset();};const stop=auth.observe(reset);
  window.addEventListener('storage',storage);window.addEventListener('focus',reset);window.addEventListener('pageshow',reset);document.addEventListener('visibilitychange',hidden);
  return()=>{ticket.current++;inFlight.current=false;stop();window.removeEventListener('storage',storage);window.removeEventListener('focus',reset);window.removeEventListener('pageshow',reset);document.removeEventListener('visibilitychange',hidden);};},[auth,repo]);
 useEffect(()=>{if(id&&!profiles.some(p=>p.id===id)){invalidate('Learner unavailable.');setId('');}},[profiles,id]);
 // Periodic bounded access/read refresh while a view is displayed; changes from
 // another tab invalidate the whole view rather than mixing evidence.
 useEffect(()=>{if(!loaded||!id)return;let disposed=false;let timer:ReturnType<typeof setTimeout>|undefined;
  const refresh=async()=>{if(disposed)return;if(inFlight.current){timer=setTimeout(()=>void refresh(),500);return;}const seq=ticket.current;try{const actor=auth.access();const latest=await repo.listAssessments(actor,id);if(disposed||ticket.current!==seq||inFlight.current)return;if(!actor.current()||JSON.stringify(latest)!==JSON.stringify(rows)){invalidate('Records changed. Load the learner again.');return;}}catch{if(!disposed&&ticket.current===seq)invalidate('Assessment access unavailable.');return;}if(!disposed)timer=setTimeout(()=>void refresh(),500);};timer=setTimeout(()=>void refresh(),500);return()=>{disposed=true;clearTimeout(timer);};},[loaded,id,rows,auth,repo]);
 async function action(work:(actor:ReturnType<AdultAuth['access']>,learner:string)=>Promise<void>,success:string){
  if(!id||!profiles.some(p=>p.id===id)||inFlight.current)return;const learner=id,seq=++ticket.current;inFlight.current=true;setBusy(true);setStatus('Saving or checking records…');
  try{const actor=auth.access();await work(actor,learner);const latest=await repo.listAssessments(actor,learner);if(ticket.current!==seq||current.current!==learner||!actor.current())return;setRows(latest);setLoaded(true);setChoice(null);setSupport('unknown');setTeach(false);setStatus(success);heading.current?.focus();}
  catch{if(ticket.current===seq)invalidate('Could not complete the request. Load the learner to check what was saved. No answer feedback is shown.');}
  finally{if(ticket.current===seq){inFlight.current=false;setBusy(false);}}
 }
 const active=rows.find(r=>r.status==='active');const task=active?equalityTasks(active.phase)[active.answered]:undefined;
 const latest=(phase:AssessmentPhase)=>rows.filter(r=>r.phase===phase&&r.status==='completed').sort((a,b)=>(b.closedAt??0)-(a.closedAt??0))[0];
 const check=latest('check'),application=latest('application');
 useEffect(()=>{if(active&&task)heading.current?.focus();},[active?.assignmentId,active?.answered]);
 function start(phase:AssessmentPhase,priorId:string|null){void action(async(actor,learner)=>{await repo.startAssessment(actor,learner,crypto.randomUUID(),phase,priorId);},'Assessment ready.');}
 if(!repo.assessmentDevelopmentEnabled||auth.mode!=='synthetic')return null;
 return <section aria-label="Equality workspace" className="identity-card" aria-busy={busy}>
  <h3>Learning Compass — Equality</h3><p>Local operator testing only. Use fictional learners. Assessment evidence is provisional; no diagnostic or mastery conclusion is made.</p>
  <label>Assessment learner<select value={id} disabled={busy} onChange={e=>{invalidate('Load the selected learner.');setId(e.target.value);}}><option value="">Choose a learner</option>{profiles.map(p=><option key={p.id} value={p.id}>{p.alias}</option>)}</select></label>
  <button type="button" disabled={!id||busy} onClick={()=>void action(async()=>{},'Learner loaded.')}>Load assessments</button><p role="status">{status}</p>
  {loaded&&active&&task&&<div>
   <h4 ref={heading} tabIndex={-1}>Same amount?</h4><p>{active.answered+1} of {equalityTasks(active.phase).length}</p><Task task={task}/>
   <fieldset disabled={busy}><legend>Choose an answer</legend>{(['yes','no'] as const).map(v=><label key={v}><input type="radio" name={`answer-${active.assignmentId}`} checked={choice===v} onChange={()=>setChoice(v)}/>{v==='yes'?'Yes':'No'}</label>)}</fieldset>
   <label>Adult: assistance for this response<select disabled={busy} value={support} onChange={e=>setSupport(e.target.value as ReportedSupport)}><option value="unknown">Unknown</option><option value="none-reported">None reported</option><option value="assisted">Assistance given</option></select></label>
   <button type="button" disabled={busy||choice===null} onClick={()=>{if(choice!==null)void action(async(actor,learner)=>{await repo.answerAssessment(actor,learner,active.assignmentId,task.id,choice,support);},'Response saved.');}}>Submit answer</button>
   <button type="button" disabled={busy} onClick={()=>{if(window.confirm('Cancel this set? Submitted responses are retained, but no feedback is shown.'))void action(async(actor,learner)=>{await repo.cancelAssessment(actor,learner,active.assignmentId);},'Assessment canceled.');}}>Cancel set</button>
   <p>Answers are shown only after the whole set has been saved.</p>
  </div>}
  {loaded&&!active&&<div>
   <button type="button" disabled={busy} onClick={()=>start('check',null)}>{rows.some(r=>r.phase==='check')?'Repeat initial check':'Start initial check'}</button>
   <button type="button" disabled={busy} onClick={()=>{setTeach(v=>!v);setStep(0);}}>Explore equal groups</button>
   {teach&&<div aria-label="Teaching example"><h4>{step===0?'Look. Same amount!':step===1?'They match!':'Different parts. Same amount.'}</h4>
    {step<2?<div><p><Dots count={2} label="First group"/></p><p><Dots count={2} label="Second group" compact/></p>{step===1&&<p>2 = 2</p>}</div>:<div><p><Dots count={1} label="One dot"/> + <Dots count={2} label="Two dots"/></p><p><Dots count={3} label="Three dots"/></p><p>1 + 2 = 3</p></div>}
    <button type="button" disabled={step===0} onClick={()=>setStep(v=>v-1)}>Back</button><button type="button" onClick={()=>step<2?setStep(v=>v+1):setTeach(false)}>{step<2?'Next':'Done'}</button>
   </div>}
   <p>For guided practice, close this workspace, choose the same fictional learner and play Balance It. Its live totals and scale are instructional cues, not independent assessment evidence. Return here to continue.</p>
   <button type="button" disabled={busy||!check} onClick={()=>start('application',check!.assignmentId)}>{rows.some(r=>r.phase==='application')?'Repeat application':'Start fresh application'}</button>
   <button type="button" disabled={busy||!application} onClick={()=>start('reassessment',application!.assignmentId)}>{rows.some(r=>r.phase==='reassessment')?'Repeat reassessment':'Start reassessment'}</button>
   <h4>Assessment history</h4>{rows.length===0?<p>No sets recorded.</p>:<ul>{rows.map(row=><li key={row.assignmentId}><strong>{names[row.phase]}</strong> — {row.status}, {row.answered} responses, {row.exposure==='first-set'?'first presentation in this ledger':'repeated set'}.
    {row.status==='completed'&&<details><summary>Recorded answers</summary><ol>{row.responses.map((r,i)=><li key={r.taskId}><Task task={equalityTasks(row.phase)[i]!}/>Recorded: {r.choice}. Expected: {correctChoice(equalityTasks(row.phase)[i]!)}. {r.correct?'Correct':'Incorrect'}. Assistance: {r.support}.</li>)}</ol></details>}</li>)}</ul>}
   <p>Novel items, recorded assistance and correct responses are descriptive facts, not proof of independent understanding, transfer or retention.</p>
  </div>}
 </section>;
}
