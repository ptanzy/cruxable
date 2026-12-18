import LearnClassroom from './LearnClassroom';
import {ComposePieces} from './LearnPieces';
import LearnCounters from './LearnCounters';
import NumberEntry from './NumberEntry';
import {useState,useLayoutEffect,useRef} from 'react';
import type {ReactNode} from 'react';
import {lessonDefinition} from '../../../../packages/learning-foundations/src/adapter/starter-lessons';
import type {Task,LessonAction,LessonStep,StepProgress,Response} from '../../../../packages/learning-foundations/src/adapter/starter-lessons';
import type {LessonActivity} from './checkpoint';
import {ArithmeticExample,ArithmeticResponseForm} from './ArithmeticLesson';
import type {ArithmeticResponse} from '../../../../packages/learning-foundations/src/adapter/starter-lessons';
import './number-lab.css';
import {lessonFeedback,checkedFrame} from './lesson-feedback';

const range=(n:number)=>Array.from({length:n},(_,i)=>i);
function Dots({count,tone='blue'}:{count:number;tone?:'blue'|'gold'}){return <span className={`g1-dots ${tone}`} role="group" aria-label="Counters">{range(count).map(i=><span key={i} role="img" aria-label="Counter"/>)}</span>;}
function Pieces({tens,ones}:{tens:number;ones:number}){return <span className="g1-pieces" role="img" aria-label={`${tens} tens and ${ones} ones`}>{range(tens).map(i=><span className="g1-ten" key={`t${i}`} aria-hidden="true">{range(10).map(j=><i key={j}/>)}</span>)}{range(ones).map(i=><span className="g1-one" key={`o${i}`} aria-hidden="true"/>)}{tens===0&&ones===0&&<span className="g1-zero-pieces" aria-hidden="true">0</span>}</span>;}
function NumberChoice({label,value,max=20,onChange,disabled}:{label:string;value:number|null;max?:number;onChange:(n:number|null)=>void;disabled:boolean}){return <NumberEntry label={label} value={value} onChange={onChange} max={max} disabled={disabled}/>;}
function QuantityModel({number}:{number:number}){return <Pieces tens={Math.floor(number/10)} ones={number%10}/>;}
function Sequence({start,delta,reveal=false}:{start:number;delta:1|-1;reveal?:boolean}){return <div className="g1-sequence" role="group" aria-label={delta===1?'Count forward':'Count back'}>{range(4).map(i=><span key={i}>{i===3&&!reveal?'?':start+i*delta}</span>)}</div>;}
/** A demonstration has local draft state only. No submit, hint, or completion action. */
function Example({task}:{task:Task}){
 const [selected,setSelected]=useState<number[]>([]),[n,setN]=useState(0),[order,setOrder]=useState<number[]>([]),[traded,setTraded]=useState(false);
 const reset=()=>{setSelected([]);setN(0);setOrder([]);setTraded(false);};
 const again=<button className="g1-lesson-secondary" onClick={reset}>Reset example</button>;
 switch(task.kind){
 case 'count':case 'group':case 'join':{
  const size=task.kind==='join'?task.left+task.right:task.objects;
  const goal=task.kind==='group'?10:size;
  const chosen=task.kind==='join'?[...range(task.left),...selected.filter(i=>i>=task.left)]:selected;
  const toggle=(i:number)=>{setTraded(false);setSelected(old=>old.includes(i)?old.filter(x=>x!==i):old.length<goal?[...old,i]:old);};
  return <>{!traded&&<CounterBoard task={task} selected={chosen} disabled={false} onToggle={toggle} showQuantities/>}<p role="status">{chosen.length} {task.kind==='join'?'together':task.kind==='group'?'in your group':'counted'}.</p>{task.kind==='join'&&<p className="g1-target">{task.left} + {chosen.length-task.left} = {chosen.length}</p>}{task.kind==='group'?<><button disabled={selected.length!==10||traded} onClick={()=>setTraded(true)}>Trade ten ones</button>{traded&&<><Pieces tens={1} ones={size-10}/><p>10 ones make 1 ten.</p></>}</>:task.kind!=='join'&&chosen.length===goal&&<p className="g1-target">{size} in all.</p>}{again}</>;
 }
 case 'decimal':return <><Pieces tens={traded?Math.floor(task.target/10):0} ones={traded?task.target%10:task.target}/><button disabled={traded} onClick={()=>setTraded(true)}>Trade ten ones</button><p role="status">{traded?`${Math.floor(task.target/10)} ${task.target>=20?'tens':'ten'} and ${task.target%10} ones make ${task.target}.`:`${task.target} ones. Make a ten.`}</p>{again}</>;
 case 'partners':{
  const toggle=(i:number)=>setSelected(old=>old.includes(i)?old.filter(x=>x!==i):[...old,i]);
  const counter=(i:number)=>({id:i,label:`Move counter ${i+1} to ${selected.includes(i)?'second':'first'} group`,to:selected.includes(i)?'second':'first',gold:!selected.includes(i),selected:selected.includes(i)});
  return <><p className="g1-target">{task.target}</p><LearnCounters label="Move counters between groups" trays={[{id:'first',label:'First group',counters:range(task.target).filter(i=>selected.includes(i)).map(counter)},{id:'second',label:'Second group',counters:range(task.target).filter(i=>!selected.includes(i)).map(counter)}]} disabled={false} identity={selected.join(',')} onMove={toggle}/><p role="status" className="g1-target">{selected.length} + {task.target-selected.length} = {task.target}</p>{again}</>;
 }
 case 'cardinality':return <><div className="g1-demo-split" role="group" aria-label="Count the counters">{range(task.objects).map(i=><button key={i} aria-label={`Count counter ${i+1}`} aria-pressed={selected.includes(i)} onClick={()=>setSelected(old=>old.includes(i)?old.filter(x=>x!==i):[...old,i])}>{selected.includes(i)?'✓':''}</button>)}</div><p role="status">{selected.length} counted.{selected.length===task.objects?' All counted!':''}</p>{again}</>;
 case 'match-quantity':return <><p className="g1-target">{task.target}</p><div className="g1-quantity-choices" role="group" aria-label="Compare pieces">{task.choices.map((v,i)=><button key={i} aria-pressed={n===i+1} onClick={()=>setN(i+1)}><QuantityModel number={v}/></button>)}</div>{n>0&&<p role="status">These make {task.choices[n-1]}. {task.choices[n-1]===task.target?'They match!':'Look at the tens and ones.'}</p>}{again}</>;
 case 'write-number':return <><QuantityModel number={task.quantity}/><button disabled={n===1} onClick={()=>setN(1)}>Show the number</button>{n===1&&<p className="g1-target">{task.quantity}</p>}{again}</>;
 case 'sequence':return <><div className="g1-sequence" role="group" aria-label="Count the steps">{range(n+1).map(i=><span key={i}>{task.start+i*task.delta}</span>)}</div><button disabled={n===3} onClick={()=>setN(v=>v+1)}>{task.delta===1?'One more':'One less'}</button>{again}</>;
 case 'order-three':return <><div className="g1-sequence" aria-label="Your order">{range(3).map(i=><span key={i}>{order[i]??'?'}</span>)}</div><div className="g1-input-row">{task.numbers.map(v=><button key={v} disabled={order.includes(v)} onClick={()=>setOrder(old=>[...old,v])}>{v}</button>)}</div>{order.length===3&&<p role="status">{order[0]!<order[1]!&&order[1]!<order[2]!?'Smallest to biggest!':'Try smallest first.'}</p>}{again}</>;
 case 'equal':return <><div className="g1-demo-match" role="group" aria-label="Match counters one to one">{range(task.target).map(i=><div key={i}><span className="g1-demo-fixed-counter" aria-hidden="true"/><button aria-label={`Match counter ${i+1}`} aria-pressed={selected.includes(i)} onClick={()=>setSelected(old=>old.includes(i)?old.filter(x=>x!==i):[...old,i])}>{selected.includes(i)?'':'?'}</button></div>)}</div><p role="status">{task.target} and {selected.length}. {selected.length===task.target?'Same amount!':''}</p>{again}</>;
 default:return <ArithmeticExample task={task}/>;
 }}
/** Counters retain identity across the place and supply areas. */
function CounterBoard({task,selected,disabled,onToggle,showQuantities=false}:{task:Extract<Task,{kind:'count'|'group'|'join'}>;selected:readonly number[];disabled:boolean;onToggle:(i:number)=>void;showQuantities?:boolean}){
 const size=task.kind==='join'?task.left+task.right:task.objects,objects=range(size);
 if(task.kind==='join'){const together=objects.filter(i=>i<task.left||selected.includes(i)),supply=objects.filter(i=>i>=task.left&&!selected.includes(i));const make=(i:number)=>({id:i,label:`Counter ${i+1}`,to:together.includes(i)?'source':'chosen',gold:i>=task.left,fixed:i<task.left});return <LearnCounters trays={[{id:'chosen',label:'Together',quantity:showQuantities?together.length:undefined,counters:together.map(make)},{id:'source',label:'Add these',quantity:showQuantities?supply.length:undefined,counters:supply.map(make)}]} disabled={disabled} identity={together.join(',')} onMove={onToggle}/>;}
 const home=(_i:number)=>'source';
 const counter=(i:number)=>({id:i,label:`Counter ${i+1}`,to:selected.includes(i)?home(i):'chosen',selected:selected.includes(i)});
 const available=objects.filter(i=>!selected.includes(i));
 const trays=[{id:'chosen',label:task.kind==='group'?'Your group':'Counted',counters:objects.filter(i=>selected.includes(i)).map(counter)},{id:'source',label:task.kind==='group'?'Loose ones':'Count these',counters:available.map(counter)}];
 return <>{size===0&&<p>No counters</p>}<LearnCounters trays={trays} disabled={disabled} identity={selected.join(',')} onMove={onToggle}/></>;
}
function LearnEqual({amount,setAmount,disabled}:{amount:number;setAmount:(n:number)=>void;disabled:boolean}){
 const [ids,setIds]=useState(()=>range(amount));
 const move=(i:number)=>{if(disabled||i===20&&ids.length>=20)return;const next=i===20?[...ids,range(20).find(n=>!ids.includes(n))!]:ids.filter(n=>n!==i);setIds(next);setAmount(next.length);};
 return <LearnCounters label="Match counters" disabled={disabled} identity={ids.join(',')} trays={[{id:'placed',label:'Place here',counters:ids.map(i=>({id:i,label:`Return counter ${i+1}`,to:'supply',gold:true}))},{id:'supply',label:'From here',counters:amount===20?[]:[{id:20,label:'Add one',to:'placed',gold:true}]}]} onMove={move}/>;
}
function ResponseForm({step,progress,busy,act}:{step:LessonStep;progress:StepProgress;busy:boolean;act:(a:LessonAction)=>void}){
 const task=step.task;const last=progress.submissions.at(-1)?.response;
 const [selected,setSelected]=useState<number[]>(()=>last&&'selected'in last?[...last.selected]:[]);
 const [number,setNumber]=useState<number|null>(()=>last?('numeral'in last?last.numeral:'leftover'in last?last.leftover:null):null);
 const [tens,setTens]=useState(()=>last&&'tens'in last?last.tens:0),[ones,setOnes]=useState(()=>last&&'ones'in last?last.ones:0);
 const [first,setFirst]=useState<number[]|null>(()=>last&&'first'in last?range(last.first):null),[second,setSecond]=useState<number[]|null>(()=>last&&'second'in last?range(last.second):null);
 const [amount,setAmount]=useState(()=>last&&'amount'in last?last.amount:0);
 const [choice,setChoice]=useState<number|null>(()=>last&&'choice'in last?last.choice:null);
 const [order,setOrder]=useState<number[]>(()=>last&&'order'in last?[...last.order]:[]);
 const disabled=busy||progress.passed||progress.submissions.length>=32;
 const attempt=progress.submissions.at(-1),explanation=lessonFeedback(task,attempt),frame=checkedFrame(task,attempt);
 const footer=(check:ReactNode)=><><div className="g1-feedback" role="status">{progress.passed?'You did it!':progress.submissions.length>=32?'Try this lesson again.':progress.submissions.length?'Try again.':''}</div>{explanation&&<div className="g1-checked-feedback"><p className="g1-checked-explanation" role="status">{explanation}</p>{frame&&<div className="g1-mini-frame g1-feedback-frame" role="img" aria-label={`Last check: ${frame.given+frame.added} filled, ${frame.target-frame.given-frame.added} empty`}>{range(frame.target).map(i=><span key={i} className={i<frame.given?'given':i<frame.given+frame.added?'extra':'empty'} aria-hidden="true">{i<frame.given?'●':i<frame.given+frame.added?'◆':'?'}</span>)}</div>}</div>}{'hint'in step&&<><button className="g1-lesson-secondary" disabled={disabled||progress.hintSeen} onClick={()=>act({type:'hint'})}>Show a hint</button>{progress.hintSeen&&<p>{step.hint}</p>}</>}{check}</>;
 let response:Response|null=null;let controls;
 if(task.kind==='count'||task.kind==='group'||task.kind==='join'){
  const toggle=(i:number)=>setSelected(old=>old.includes(i)?old.filter(n=>n!==i):[...old,i]);
  const chosen=task.kind==='join'?[...range(task.left),...selected.filter(i=>i>=task.left)]:selected;
  controls=<div className="g1-answer-layout"><div className="g1-answer-model"><CounterBoard task={task} selected={chosen} disabled={disabled} onToggle={toggle} showQuantities={step.purpose==='guided'}/>{task.kind==='join'&&step.purpose==='guided'&&<p className="g1-target">{task.left} + {chosen.length-task.left} = {chosen.length}</p>}{task.kind==='group'?<p>Pick ten. How many are left?</p>:<p>{task.kind==='join'?'Add the counters. How many in all?':'Tap each one. How many in all?'}</p>}</div><NumberChoice label={task.kind==='group'?'Left over':'How many?'} value={number} onChange={setNumber} disabled={disabled}/></div>;
  if(number!==null)response=task.kind==='group'?{selected,leftover:number}:{selected:chosen,numeral:number};
 }else if(task.kind==='decimal'){
  controls=<><p className="g1-target">{task.target}</p><ComposePieces tens={tens} ones={ones} setTens={setTens} setOnes={setOnes} max={20} disabled={disabled}/></>;response={tens,ones};
 }else if(task.kind==='partners'){
  const split=(label:string,ids:number[]|null,set:(v:number[])=>void)=>{const picked=ids??[];const counter=(i:number)=>({id:i,label:`Move counter ${i+1} to ${picked.includes(i)?'second':'first'} group`,to:picked.includes(i)?'second':'first',gold:!picked.includes(i)});return <section className="g1-pan" aria-label={label}><h3>{label}</h3><LearnCounters disabled={disabled} identity={picked.join(',')} trays={[{id:'first',label:'First group',counters:picked.map(counter)},{id:'second',label:'Second group',counters:range(task.target).filter(i=>!picked.includes(i)).map(counter)}]} onMove={i=>set(picked.includes(i)?picked.filter(n=>n!==i):[...picked,i])}/>{ids===null&&<button disabled={disabled} onClick={()=>set([])}>Keep all in second group</button>}</section>;};
  controls=<><p className="g1-target">{task.target}</p>{split('First split',first,setFirst)}{split('Another split',second,setSecond)}</>;if(first!==null&&second!==null)response={first:first.length,second:second.length};
 }else if(task.kind==='cardinality'){
  controls=<div className="g1-answer-layout"><div className="g1-answer-model"><div className={`g1-cardinality ${task.objects===12?'spread':''}`}>{task.objects===0?<p>No counters</p>:<Dots count={task.objects}/>}</div></div><NumberChoice label="How many?" value={number} onChange={setNumber} disabled={disabled}/></div>;
  if(number!==null)response={numeral:number};
 }else if(task.kind==='match-quantity'){
  controls=<><p className="g1-target">{task.target}</p><div className="g1-quantity-choices" role="group" aria-label="Pick the matching pieces">{task.choices.map((n,i)=><button key={i} aria-pressed={choice===i} disabled={disabled} onClick={()=>setChoice(i)}><span>Choice {i+1}</span><QuantityModel number={n}/></button>)}</div></>;
  if(choice!==null)response={choice};
 }else if(task.kind==='write-number'){
  controls=<div className="g1-answer-layout"><div className="g1-answer-model"><QuantityModel number={task.quantity}/></div><NumberEntry label="Write the number" value={number} onChange={setNumber} max={120} disabled={disabled}/></div>;
  if(number!==null)response={numeral:number};
 }else if(task.kind==='sequence'){
  controls=<div className="g1-answer-layout"><div className="g1-answer-model"><Sequence start={task.start} delta={task.delta}/></div><NumberChoice label="Next number" max={120} value={number} onChange={setNumber} disabled={disabled}/></div>;
  if(number!==null)response={numeral:number};
 }else if(task.kind==='order-three'){
  controls=<><p>Smallest first.</p><div className="g1-sequence" aria-label="Your order">{range(3).map(i=><span key={i}>{order[i]??'?'}</span>)}</div><div className="g1-input-row">{task.numbers.map(n=><button key={n} disabled={disabled||order.includes(n)} onClick={()=>setOrder(old=>[...old,n])}>{n}</button>)}<button disabled={disabled||order.length===0} onClick={()=>setOrder(old=>old.slice(0,-1))}>Undo</button></div></>;
  if(order.length===3)response={order};
 }else if(task.kind==='equal'){
  controls=<><div className="g1-pan"><p>Match these.</p><Dots count={task.target}/></div><LearnEqual amount={amount} setAmount={setAmount} disabled={disabled}/></>;response={amount};
 }else{
  return <ArithmeticResponseForm task={task} initial={last as ArithmeticResponse|undefined} disabled={disabled} passed={progress.passed} supported={step.purpose==='guided'||progress.hintSeen} onSubmit={response=>act({type:'submit',response})} footer={footer}/>;
 }
 return <>{controls}{footer(!progress.passed&&<button className="g1-primary" disabled={disabled||response===null} onClick={()=>{if(response!==null)act({type:'submit',response});}}>Check</button>)}</>;
}
/** Size follows the actual mathematical representation, not the catalog group. */
function lessonWorkspace(kind:Task['kind'],response:boolean):'compact'|'standard'|'wide'{
 if(kind==='walk'||kind==='missing'||kind==='regroup'||kind==='partners'||kind==='turn'||kind==='family')return 'wide';
 if(response&&['count','cardinality','write-number','sequence'].includes(kind))return 'standard';
 if(kind==='count'||kind==='cardinality'||kind==='decimal'||kind==='write-number'||kind==='order-three'||kind==='sequence'||kind==='complement'||kind==='equal')return 'compact';
 return 'standard';
}
/** Controlled presentation: no storage writes and no evidence production. */
export default function LessonView({value,busy,act,replay,restart}:{value:LessonActivity;busy:boolean;act:(action:LessonAction)=>void;replay:()=>void;restart:()=>void}){
 const {state,phase}=value.snapshot;const def=lessonDefinition(state.config);const step=def.steps[state.cursor],progress=state.steps[state.cursor];
 const stepHeading=useRef<HTMLHeadingElement>(null),nextButton=useRef<HTMLButtonElement>(null),previousCursor=useRef(state.cursor),previousPassed=useRef(progress?.passed??false),pendingNext=useRef(false);
 useLayoutEffect(()=>{const passed=progress?.passed??false;if(previousCursor.current!==state.cursor){pendingNext.current=false;stepHeading.current?.focus({preventScroll:true});}else if(passed&&!previousPassed.current)pendingNext.current=true;
  if(pendingNext.current&&!busy){pendingNext.current=false;if(document.activeElement===document.body)nextButton.current?.focus({preventScroll:true});}previousCursor.current=state.cursor;previousPassed.current=passed;
 },[state.cursor,progress?.passed,busy]);
 return <LearnClassroom title={def.title} progress={phase==='completed'?def.steps.length:state.cursor} total={def.steps.length} completed={phase==='completed'} workspace={step?lessonWorkspace(step.task.kind,step.purpose==='guided'||step.purpose==='independent'):'compact'} prompt={<div className="g1-lesson-prompt">{phase==='completed'?<h2 ref={stepHeading} tabIndex={-1}>Great work!</h2>:step&&<><h2 ref={stepHeading} tabIndex={-1}>{step.purpose==='demonstrate'?'Try with me.':step.text}</h2>{step.purpose==='demonstrate'&&<p>{def.steps[1]?.text}</p>}{step.purpose==='independent'&&<p className="g1-stage-cue">Your turn.</p>}</>}</div>}>{phase==='completed'?<><p>Lesson complete.</p><button disabled={busy} onClick={replay}>Try again</button></>:step&&progress?<>{step.purpose==='demonstrate'||step.purpose==='connect'?<Example key={state.cursor} task={step.task}/>:<ResponseForm key={state.cursor} step={step} progress={progress} busy={busy} act={act}/>} {(step.purpose==='demonstrate'||step.purpose==='connect'||progress.passed)&&<button ref={nextButton} className="g1-primary" disabled={busy} onClick={()=>act({type:'advance'})}>{state.cursor===def.steps.length-1?'Finish':'Next'}</button>}{!progress.passed&&progress.submissions.length>=32&&<><p>This step is full. You can start again.</p><button className="g1-primary" disabled={busy} onClick={restart}>Start new lesson</button></>}</>:null}</LearnClassroom>;
}
