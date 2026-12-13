import {lazy,Suspense} from 'react';
import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import type {AdultAuth,AdultAccess} from '../../../../packages/identity/src/index';
import {intelligenceViewRevision,observeIntelligenceChannel} from '../../../../packages/learner-data/src/repository';
import type {LearnerRepository} from '../../../../packages/learner-data/src/repository';
import type {SemanticBackupValidator} from '../../../../packages/learner-data/src/backup';
import type {Profile,IntelligenceSnapshot} from '../../../../packages/learner-data/src/contracts';
import {criteria} from '../../../../packages/intelligence-contracts/src/catalog';
import {describe} from './describe';
import {localBound,runForegroundPreparation} from './report-scope';
import {accessSignalKey} from '../learner/continuity';
const EqualityWorkspace=lazy(()=>import('./EqualityWorkspace'));
const evidenceSignal='cruxable.wu07a.evidence-change';
const reasonLabels:Record<string,string>={'row-cap':'The selected records exceed the report limit.','byte-cap':'The selected records exceed the size limit.','scan-cap':'The history scan reached its limit.','deadline':'The read exceeded its time limit.','incomplete-group':'An opportunity extends outside the selected window.','unsupported-version':'Some records use an unsupported version.','invalid-record':'Some records could not be validated.','authority-change':'Access changed. Refresh only if still authorized.','availability-unknown':'Historical availability is unknown.'};
export default function LearningProgress({repo,auth,profiles,validator}:{repo:LearnerRepository;auth:AdultAuth;profiles:readonly Profile[];validator:SemanticBackupValidator}){
 const [learner,setLearner]=useState(''),[criterion,setCriterion]=useState(''),[fromDate,setFromDate]=useState(''),[toDate,setToDate]=useState(''),[fromTime,setFromTime]=useState(''),[toTime,setToTime]=useState(''),[admission,setAdmission]=useState<{snapshot:IntelligenceSnapshot;actor:AdultAccess;revision:number;sequence:number}|null>(null),[status,setStatus]=useState('Choose a learner and a recorded activity.'),[busy,setBusy]=useState(false);
 const operation=useRef<AbortController|null>(null),sequence=useRef(0);
 function clear(message:string){sequence.current++;operation.current?.abort();operation.current=null;setAdmission(null);setBusy(false);setStatus(message);}
 useEffect(()=>{
  const invalidate=()=>clear('Records or access may have changed. Refresh to view a new snapshot.');
  const storage=(e:StorageEvent)=>{if(e.key===accessSignalKey||e.key===evidenceSignal||e.key===null)invalidate();};
  const unobserve=auth.observe(()=>invalidate());const unchannel=observeIntelligenceChannel(invalidate);
  window.addEventListener('storage',storage);window.addEventListener('focus',invalidate);window.addEventListener('pageshow',invalidate);window.addEventListener(evidenceSignal,invalidate);document.addEventListener('visibilitychange',invalidate);
  return()=>{sequence.current++;operation.current?.abort();unobserve();unchannel();window.removeEventListener('storage',storage);window.removeEventListener('focus',invalidate);window.removeEventListener('pageshow',invalidate);window.removeEventListener(evidenceSignal,invalidate);document.removeEventListener('visibilitychange',invalidate);};
 },[auth,repo]);
 useEffect(()=>{if(learner&&!profiles.some(p=>p.id===learner)){clear('Learner is no longer available.');setLearner('');}},[profiles,learner]);
 async function refresh(){
  clear('Reading checked local records…');if(!profiles.some(p=>p.id===learner)||!criteria.some(c=>c.criterionId===criterion))return;
  const ticket=sequence.current,revision=intelligenceViewRevision(),controller=new AbortController();operation.current=controller;setBusy(true);
  try{const actor=auth.access();let fromCreated:number|null,toCreated:number|null;
    try{fromCreated=localBound(fromDate,fromTime,false);toCreated=localBound(toDate,toTime,true);if(fromCreated!==null&&toCreated!==null&&fromCreated>toCreated)throw Error('INVALID_DATE_RANGE');}catch{setStatus('Choose a valid date and time range.');return;}
    const result=await repo.readIntelligenceEvidence(actor,learner,{learnerId:learner,criterionId:criterion,fromCreated,toCreated,maxRows:256,maxBytes:65536},controller.signal,validator);
    if(ticket!==sequence.current||controller.signal.aborted)return;
    if(!actor.current()||revision!==intelligenceViewRevision()||result.status==='unavailable'){setStatus('Report unavailable. Check account access and refresh.');return;}
    // Check the durable binding again immediately before admission. Limited
    // deadline results contain no counts and need no freshness endorsement.
    if(result.generation!==null&&!await repo.intelligenceSnapshotCurrent(actor,result,controller.signal)){if(ticket===sequence.current)clear('Records or access may have changed. Refresh to view a new snapshot.');return;}
    if(ticket!==sequence.current||controller.signal.aborted||!actor.current()||revision!==intelligenceViewRevision())return;
    setAdmission({snapshot:result,actor,revision,sequence:ticket});setStatus('Snapshot loaded.');
  }catch{if(ticket===sequence.current)setStatus('Report unavailable. Check account access and refresh.');}finally{if(ticket===sequence.current)setBusy(false);}
 }
 async function prepareHistory(rebuild=false){
  clear('Preparing local history…');if(!profiles.some(p=>p.id===learner))return;
  const ticket=sequence.current,controller=new AbortController();operation.current=controller;setBusy(true);
  try{const actor=auth.access();
   const result=await runForegroundPreparation(controller,(signal,first)=>repo.prepareIntelligenceHistory(actor,learner,validator,signal,rebuild&&first),()=>ticket===sequence.current&&actor.current(),p=>setStatus(p.total===null?'Updating changed history…':`Prepared ${p.checked} of ${p.total} sessions.`));
   if(ticket!==sequence.current||result==='canceled')return;
   if(result==='paused'){setStatus('Preparation paused. Continue preparation to resume.');return;}
   if(!actor.current()||controller.signal.aborted)return;
   setStatus(result==='complete'?'Local history prepared. Refresh to view a selected date range.':'History could not be fully prepared. Counts remain limited.');
  }catch{if(ticket===sequence.current&&!controller.signal.aborted)setStatus('History preparation unavailable.');}finally{if(ticket===sequence.current)setBusy(false);}
 }
 const admitted=()=>admission!==null&&auth.mode==='synthetic'&&admission.sequence===sequence.current&&admission.revision===intelligenceViewRevision()&&admission.actor.current()&&profiles.some(p=>p.id===learner)&&admission.snapshot.learnerId===learner&&admission.snapshot.criterionId===criterion&&document.visibilityState!=='hidden';
 // Recheck the captured actor and view ticket at render and layout admission.
 // This is an as-of snapshot, not continuous cross-tab authorization.
 const snapshot=admitted()?admission!.snapshot:null;
 useLayoutEffect(()=>{if(admission&&!admitted())clear('Records or access may have changed. Refresh to view a new snapshot.');});
 // Independent currentness fallback when both advisory transports fail.
 // One bounded query at a time, only while an admitted synthetic report is
 // displayed. A timer also clears on a stalled IDB read; no polling in play.
 useEffect(()=>{
  if(!admission||admission.snapshot.generation===null)return;
  const controller=new AbortController();let next:ReturnType<typeof setTimeout>|undefined,guard:ReturnType<typeof setTimeout>|undefined;let disposed=false;
  const invalidate=()=>{if(!disposed&&admission.sequence===sequence.current){controller.abort();clear('Records or access may have changed. Refresh to view a new snapshot.');}};
  const check=async()=>{
   if(disposed||admission.sequence!==sequence.current)return;
   if(document.visibilityState==='hidden'){invalidate();return;}
   guard=setTimeout(invalidate,600);
   const current=await repo.intelligenceSnapshotCurrent(admission.actor,admission.snapshot,controller.signal).catch(()=>false);
   clearTimeout(guard);if(disposed||controller.signal.aborted||admission.sequence!==sequence.current)return;
   if(!current){invalidate();return;}next=setTimeout(()=>void check(),500);
  };
  next=setTimeout(()=>void check(),500);
  return()=>{disposed=true;controller.abort();clearTimeout(next);clearTimeout(guard);};
 },[admission,repo]);
 const result=snapshot?describe(snapshot):null;
 return <div className="identity-card" aria-busy={busy}>
  {repo.assessmentDevelopmentEnabled&&auth.mode==='synthetic'&&<Suspense fallback={<p role="status">Loading assessment workspace…</p>}><EqualityWorkspace repo={repo} auth={auth} profiles={profiles}/></Suspense>}
  <p><strong>Synthetic technical preview.</strong> Use test learner profiles only. Educational interpretations are not reviewed or enabled for real learners.</p>
  <label>Learner<select aria-label="Learner" value={learner} onChange={e=>{clear('Select an activity and refresh.');setLearner(e.target.value);}}><option value="">Select a learner</option>{profiles.map(p=><option value={p.id} key={p.id}>{p.alias}</option>)}</select></label>
  <label>Recorded activity<select aria-label="Recorded activity" value={criterion} onChange={e=>{clear('Refresh to view the selected activity.');setCriterion(e.target.value);}}><option value="">Select an activity</option>{criteria.map(c=><option key={c.criterionId} value={c.criterionId}>{c.label}</option>)}</select></label>
  <label>From date (optional)<input aria-label="From date" type="date" value={fromDate} onChange={e=>{clear('Refresh to view the selected dates.');setFromDate(e.target.value);}}/></label>
  <label>To date (optional)<input aria-label="To date" type="date" value={toDate} onChange={e=>{clear('Refresh to view the selected dates.');setToDate(e.target.value);}}/></label>
  <label>From time (optional)<input aria-label="From time" type="time" step="0.001" value={fromTime} onChange={e=>{clear('Refresh to view the selected time range.');setFromTime(e.target.value);}}/></label>
  <label>To time (optional)<input aria-label="To time" type="time" step="0.001" value={toTime} onChange={e=>{clear('Refresh to view the selected time range.');setToTime(e.target.value);}}/></label>
  <p>Times use this device’s local clock and include the selected endpoints. Leave times blank for whole days. Select a date for each time. A narrow window must still include complete opportunities.</p>
  <p>For long histories, prepare local records before selecting a narrow date and time range. Preparation checks records; it does not assess mastery.</p>
  <button type="button" disabled={busy||!learner} onClick={()=>void prepareHistory()}>Prepare or continue history</button>
  <button type="button" disabled={busy||!learner} onClick={()=>void prepareHistory(true)}>Rebuild local history checks</button>
  <p>Rebuild restarts derived history checks only. Original learning records are kept.</p>
  {busy&&<button type="button" onClick={()=>clear('Canceled. Completed preparation steps are retained.')}>Cancel</button>}
  <button type="button" disabled={busy||!learner||!criterion} onClick={()=>void refresh()}>Refresh learning progress</button>
  <p role="status">{status}</p>
  {snapshot&&result&&<div>
   <h4>Recorded checks</h4><p>As of {new Date(snapshot.asOf).toLocaleString()}. Selected local records only; a best-effort snapshot, not a live or complete learning history. Access and record changes trigger clearing or a bounded local recheck.</p>
   {result.opportunities===null?<p>Counts unavailable. The selected records could not be fully examined.</p>:result.status==='insufficient'?<p>No eligible checked responses in this slice.</p>:<>
    {result.status==='unsupported'&&<p>Recorded checks exist, but a submitted response could not be established.</p>}
    {result.status==='mixed'&&<p>Mixed recorded outcomes under matching recorded conditions.</p>}
    {result.status==='incomparable'&&<p>Different outcomes were recorded; comparable assessment conditions have not been established.</p>}
    <p>{result.opportunities} recorded opportunities · {result.hints} hint events · {result.alternates} alternate checks. Retries and alternates are not independent opportunities.</p>
    <ul>{result.conditions.map(c=><li key={`${c.mode}-${c.representation}-${c.support}`}><strong>{c.mode} · {c.representation}</strong>: {c.checked} recorded checks; {c.correct} marked correct and {c.incorrect} marked incorrect. {c.submitted} checks with recorded responses ({c.submittedCorrect} correct), {c.absent} without a response, {c.unknown} with response presence unknown. {c.support==='recorded-support'?'Recorded support or feedback':c.support==='recorded-clear'?'All recorded support flags explicitly false':'Support unknown'}. {c.groups} opportunities within this condition.</li>)}</ul>
    <p>Conditions may differ. Independent recall, conceptual mastery and cause of difficulty were not assessed.</p>
   </>}
   {snapshot.coverage.reasons.length>0&&<ul>{snapshot.coverage.reasons.map(r=><li key={r}>{reasonLabels[r]}</li>)}</ul>}
  </div>}
 </div>;
}
