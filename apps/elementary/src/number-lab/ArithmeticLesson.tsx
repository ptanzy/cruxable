import {ComposePieces,LearnPieces} from './LearnPieces';
import LearnCounters from './LearnCounters';
import NumberEntry from './NumberEntry';
import {useState} from 'react';
import type {ReactNode} from 'react';
import {arithmeticValue,familyFacts,missingMatches,regroupExchanges,subtractionPieces} from '../../../../packages/learning-foundations/src/adapter/starter-lessons';
import type {ArithmeticTask,ArithmeticResponse} from '../../../../packages/learning-foundations/src/adapter/starter-lessons';
const range=(n:number)=>Array.from({length:n},(_,i)=>i);
const sign=(n:number)=>n<0?'−':'+';
function Pieces({tens,ones,tone='blue'}:{tens:number;ones:number;tone?:'blue'|'gold'}){return <span className={`g1-pieces g1-arithmetic-${tone}`} role="img" aria-label={`${tens} tens and ${ones} ones`}>{range(tens).map(i=><span className="g1-ten" key={`t${i}`} aria-hidden="true">{range(10).map(j=><i key={j}/>)}</span>)}{range(ones).map(i=><span className="g1-one" key={`o${i}`} aria-hidden="true"/>)}{tens===0&&ones===0&&<span className="g1-zero-pieces" aria-hidden="true">0</span>}</span>;}
function Quantity({value,tone='blue'}:{value:number;tone?:'blue'|'gold'}){return <Pieces tens={Math.floor(value/10)} ones={value%10} tone={tone}/>;}
function Dots({count,tone='blue'}:{count:number;tone?:'blue'|'gold'}){return <span className={`g1-dots ${tone}`} role="group" aria-label={`${count} counters`}>{range(count).map(i=><span key={i} role="img" aria-label="Counter"/>)}</span>;}
function Pair({left,right,small=false}:{left:number;right:number;small?:boolean}){return <div className="g1-arithmetic-pair"><div><p>{left}</p>{small?<Dots count={left}/>:<Quantity value={left}/>}</div><div><p>{right}</p>{small?<Dots count={right} tone="gold"/>:<Quantity value={right} tone="gold"/>}</div></div>;}
function equation(t:Extract<ArithmeticTask,{kind:'missing'}>,answer?:number){const term=(n:number|null)=>n??answer??'?';const expression=(e:typeof t.left)=>`${term(e[0])} ${e[1]==='-'?'−':'+'} ${term(e[2])}`;return `${expression(t.left)} = ${typeof t.right==='object'&&t.right!==null?expression(t.right):term(t.right as number|null)}`;}
function EquationModel({task,answer}:{task:Extract<ArithmeticTask,{kind:'missing'}>;answer?:number}){
 const term=(n:number|null)=><span className="g1-equation-term">{n===null&&answer===undefined?<span className="g1-target">?</span>:<><span>{n??answer}</span><Dots count={n??answer??0}/></>}</span>;
 const expression=(e:typeof task.left)=><div className="g1-equation-side">{term(e[0])}<strong>{e[1]==='-'?'−':'+'}</strong>{term(e[2])}</div>;
 return <div className="g1-equation-model">{expression(task.left)}<strong>=</strong>{typeof task.right==='object'&&task.right!==null?expression(task.right):term(task.right as number|null)}</div>;
}
function RegroupModel({task,exchange}:{task:Extract<ArithmeticTask,{kind:'regroup'}>;exchange:number}){
 const a=task.left,b=task.right;
 // Display the actual representation before/after an explicitly chosen exchange.
 // Do not change the authored operands or silently exchange on behalf of the child.
 const tens=task.op==='+'?Math.floor(a/10)+Math.floor(b/10)+exchange:Math.floor(a/10)-exchange;
 const ones=task.op==='+'?a%10+b%10-10*exchange:a%10+10*exchange;
 return <div className="g1-arithmetic-model"><div><p>{task.op==='+'?'Joined pieces':'Start with'}</p><Pieces tens={tens} ones={ones}/></div>{task.op==='-'&&<div><p>Take away</p><Quantity value={b} tone="gold"/></div>}</div>;
}
/** One conserved inventory. The right tray contains exactly the unjoined part;
 * exchanging is legal only after it is empty. The response remains the admitted
 * {exchanges,tens,ones} shape, so legacy checked records are recoverable. */
export function AdditionRegroup({task,disabled=false,passed=false,initial,submit,footer}:{task:Extract<ArithmeticTask,{kind:'regroup'}>;disabled?:boolean;passed?:boolean;initial?:ArithmeticResponse|undefined;submit?:(r:ArithmeticResponse)=>void;footer?:(check:ReactNode)=>ReactNode}){
 const a=task.left,b=task.right,at=Math.floor(a/10),ao=a%10,bt=Math.floor(b/10),bo=b%10;
 const restored=passed&&initial&&'exchanges'in initial?initial:null;
 const [remaining,setRemaining]=useState(()=>restored?{tens:0,ones:0}:{tens:bt,ones:bo});
 const [exchange,setExchange]=useState(()=>restored?.exchanges??0);
 const joined=remaining.tens===0&&remaining.ones===0;
 const tens=at+bt-remaining.tens+exchange,ones=ao+bo-remaining.ones-10*exchange;
 const reset=()=>{setRemaining({tens:bt,ones:bo});setExchange(0);};
 const canMove=(from:'left'|'right',v:10|1)=>exchange===0&&(from==='right'?(v===10?remaining.tens:remaining.ones)>0:(v===10?remaining.tens<bt:remaining.ones<bo));
 const check=submit&&!passed?<button className="g1-primary" disabled={disabled||!joined} onClick={()=>submit({exchanges:exchange,tens,ones})}>Check</button>:null;
 return <><p className="g1-target">{a} + {b} = {submit&&!passed?'?':joined?String(a+b):'?'}</p><p>{joined?'Trade ten ones if you can.':`Add ${b} to ${a}.`}</p><LearnPieces left={{tens,ones}} right={remaining} labels={['Together','Add these']} disabled={disabled} canMove={canMove} showQuantities={!submit} onMove={(from,v)=>{if(!canMove(from,v))return;const d=from==='right'?-1:1;setRemaining(q=>v===10?{...q,tens:q.tens+d}:{...q,ones:q.ones+d});}}/><p role="status">{tens} tens and {ones} ones.</p><div className="g1-input-row"><button disabled={disabled||!joined||exchange!==0||ones<10} onClick={()=>setExchange(1)}>Trade ten ones</button><button disabled={disabled||exchange===0} onClick={()=>setExchange(0)}>Undo trade</button></div>{!submit&&joined&&<p className="g1-target">{tens*10} + {ones} = {a+b}</p>}{footer?footer(check):<button className="g1-lesson-secondary" onClick={reset}>Reset example</button>}</>;
}
/** Local example actions: no learner response is emitted by this component. */
export function ArithmeticExample({task:t}:{task:ArithmeticTask}){
 const [n,setN]=useState(0),[selected,setSelected]=useState<number[]>([]),[exchange,setExchange]=useState(0),[show,setShow]=useState(false);
 const reset=<button className="g1-lesson-secondary" onClick={()=>{setN(0);setSelected([]);setExchange(0);setShow(false);}}>Reset example</button>;
 switch(t.kind){
 case 'compose':{const tens=Math.floor(t.target/10)-n;return <><p className="g1-target">{t.target}</p><Pieces tens={tens} ones={t.target%10+10*n}/><div className="g1-input-row"><button disabled={tens===0} onClick={()=>setN(v=>v+1)}>Trade a ten</button><button disabled={n===0} onClick={()=>setN(v=>v-1)}>Trade ten ones</button></div><p role="status">{tens} tens and {t.target%10+10*n} ones. Same amount!</p>{reset}</>;}
 case 'split':return <><p className="g1-target">{t.target}</p><div className="g1-arithmetic-pair"><div><p>First group</p><Quantity value={n}/></div><div><p>Second group</p><Quantity value={t.target-n} tone="gold"/></div></div><div className="g1-input-row">{[-10,-1,1,10].map(d=><button key={d} disabled={n+d<0||n+d>t.target} onClick={()=>setN(v=>v+d)}>{d<0?`Move ${-d} to second`:`Move ${d} to first`}</button>)}</div><p role="status">{n} + {t.target-n} = {t.target}</p>{reset}</>;
 case 'shift-ten':{const step=t.delta<0?-10:10,done=n===Math.abs(t.delta)/10,now=t.start+n*step;return <><Quantity value={now}/><p className="g1-target" role="status">{now}</p><button disabled={done} onClick={()=>setN(v=>v+1)}>{step>0?'Add a ten':'Take a ten'}</button>{done&&<p>{t.start} {sign(t.delta)} {Math.abs(t.delta)} = {now}</p>}{reset}</>;}
 case 'compare':case 'difference':return <><Pair left={t.left} right={t.right} small={t.kind==='difference'}/><button disabled={show} onClick={()=>setShow(true)}>Compare</button>{show&&<><p className="g1-target">{t.left} {t.left===t.right?'=':t.left<t.right?'<':'>'} {t.right}</p>{t.kind==='difference'&&<><div className="g1-demo-match" role="group" aria-label="Paired counters and extras">{range(Math.max(t.left,t.right)).map(i=><div key={i}><span className={i<t.left?'g1-demo-fixed-counter':'g1-demo-empty'}>{''}</span><span className={i<t.right?'g1-demo-fixed-counter gold':'g1-demo-empty'}>{''}</span></div>)}</div><p>{Math.abs(t.left-t.right)} more.</p></>}</>}{reset}</>;
 case 'take':{const toggle=(i:number)=>setSelected(old=>old.includes(i)?old.filter(x=>x!==i):old.length<t.remove?[...old,i]:old);return <><p>Take away {t.remove}.</p><LearnCounters label="Move counters" disabled={false} identity={selected.join(',')} trays={[{id:'left',label:'Left',quantity:t.objects-selected.length,counters:range(t.objects).filter(i=>!selected.includes(i)).map(i=>({id:i,label:`Move counter ${i+1}`,to:'away'}))},{id:'away',label:'Taken away',quantity:selected.length,counters:selected.map(i=>({id:i,label:`Return counter ${i+1}`,to:'left',gold:true,selected:true}))}]} onMove={toggle}/><p role="status">{selected.length} taken away. {t.objects-selected.length} left.</p><p className="g1-target">{t.objects} − {selected.length} = {t.objects-selected.length}</p>{reset}</>;}
 case 'walk':{const delta=Math.sign(t.delta)*n;return <><WalkLine start={t.start} moves={delta}/><button disabled={n===Math.abs(t.delta)} onClick={()=>setN(v=>v+1)}>{t.delta>0?'Forward one':'Back one'}</button><p role="status">At {t.start+delta}. {n} jumps.</p>{n===Math.abs(t.delta)&&<p>{t.start} {sign(t.delta)} {Math.abs(t.delta)} = {t.start+delta}</p>}{reset}</>;}
 case 'complement':return <><p>Make {t.target}.</p><InteractiveFrame target={t.target} given={t.given} selected={selected} onToggle={i=>setSelected(old=>old.includes(i)?old.filter(x=>x!==i):[...old,i])} disabled={false}/><p role="status">{t.given+selected.length} filled. {t.target-t.given-selected.length} empty.</p>{t.given+selected.length===t.target&&<p className="g1-target">{t.given} + {selected.length} = {t.target}</p>}{reset}</>;
 case 'bridge':return <><p className="g1-target">{t.left} + {t.right}</p><InteractiveFrame target={10} given={t.left} selected={selected} onToggle={i=>setSelected(old=>old.includes(i)?old.filter(x=>x!==i):[...old,i])} disabled={false}/><p>Left over</p><Dots count={t.right-selected.length} tone="gold"/><p role="status">{t.left+selected.length} in the frame. {t.right-selected.length} left.</p>{selected.length===10-t.left&&<p className="g1-target">10 + {t.right-selected.length} = {t.left+t.right}</p>}{reset}</>;
 case 'regroup':{if(t.op==='+')return <AdditionRegroup task={t}/>;const need=regroupExchanges(t);return <><p className="g1-target">{t.left} − {t.right}</p><RegroupModel task={t} exchange={exchange}/>{need===1&&<button disabled={exchange===1} onClick={()=>setExchange(1)}>Trade a ten</button>}<button disabled={show||exchange!==need} onClick={()=>setShow(true)}>Show the result</button>{show&&<><Quantity value={arithmeticValue(t.left,t.op,t.right)}/><p>{t.left} − {t.right} = {arithmeticValue(t.left,t.op,t.right)}</p></>}{reset}</>;}
 case 'missing':{const answer=range(121).find(v=>missingMatches(t,v));return <><EquationModel task={t} {...(show&&answer!==undefined?{answer}:{})}/><p className="g1-target">{equation(t,show?answer:undefined)}</p><button disabled={show} onClick={()=>setShow(true)}>Show the missing number</button>{show&&<p>Both sides match.</p>}{reset}</>;}
 case 'turn':return <><Pair left={show?t.right:t.left} right={show?t.left:t.right} small/><p className="g1-target">{show?t.right:t.left} + {show?t.left:t.right} = {t.left+t.right}</p><button onClick={()=>setShow(v=>!v)}>Swap the groups</button><p>Same total. Taking away is different.</p>{reset}</>;
 case 'family':return <><Pair left={t.left} right={t.right} small/><Dots count={t.left+t.right}/><button disabled={n===familyFacts(t).filter(f=>f.member).length} onClick={()=>setN(v=>v+1)}>Show a matching fact</button><div className="g1-sequence">{familyFacts(t).filter(f=>f.member).slice(0,n).map(f=><span key={f.text}>{f.text}</span>)}</div>{reset}</>;
 }
}
function InteractiveFrame({target,given,selected,onToggle,disabled}:{target:number;given:number;selected:readonly number[];onToggle:(i:number)=>void;disabled:boolean}){
 return <div className="g1-mini-frame g1-interactive-frame" role="group" aria-label="Fill the frame">{range(target).map(i=>i<given?<span key={i} className="given" role="img" aria-label={`Cell ${i+1}: fixed counter`}>●</span>:<button key={i} type="button" aria-label={`Cell ${i+1}: ${selected.includes(i)?'added counter':'empty'}`} aria-pressed={selected.includes(i)} disabled={disabled} onClick={()=>onToggle(i)}>{selected.includes(i)?'◆':''}</button>)}</div>;
}
function WalkLine({start,moves,onMove,disabled=false}:{start:number;moves:number;onMove?:(n:number)=>void;disabled?:boolean}){const end=start+moves,first=Math.min(12,Math.max(0,end-4));return <div className="g1-walk" role={onMove?'group':'img'} aria-label={`Number line, start ${start}, marker ${end}`}>{range(9).map(i=>first+i).map(n=>onMove?<button key={n} type="button" className={n===end?'marker':n===start?'start':''} aria-label={`Jump to ${n}`} aria-current={n===end?'location':undefined} disabled={disabled||Math.abs(n-end)!==1} onClick={()=>onMove(n-start)}>{n}</button>:<span key={n} className={n===end?'marker':n===start?'start':''}>{n}</span>)}</div>;}

function Numeric({label,value,set,disabled,max=120}:{label:string;value:number|null;set:(n:number|null)=>void;disabled:boolean;max?:number}){return <NumberEntry label={label} value={value} onChange={set} max={max} disabled={disabled}/>;}
type Props={task:ArithmeticTask;initial:ArithmeticResponse|undefined;disabled:boolean;supported:boolean;passed:boolean;onSubmit:(r:ArithmeticResponse)=>void;footer:(check:ReactNode)=>ReactNode};
/** Local draft is deliberately not persisted; only a meaningful checked response is saved. */
export function ArithmeticResponseForm({task:t,initial:last,disabled,supported,passed,onSubmit,footer}:Props){
 const [number,setNumber]=useState<number|null>(()=>last&&'numeral'in last?last.numeral:null);
 const [tens,setTens]=useState(()=>last&&'tens'in last?last.tens:t.kind==='regroup'&&t.op==='-'?Math.floor(t.left/10):0),[ones,setOnes]=useState(()=>last&&'ones'in last?last.ones:t.kind==='regroup'&&t.op==='-'?t.left%10:0);
 const [first,setFirst]=useState(()=>last&&'first'in last?last.first:0);
 const [second,setSecond]=useState(()=>last&&'second'in last?last.second:t.kind==='split'?t.target:0);
 const [removed,setRemoved]=useState<readonly number[]>(()=>last&&'removed'in last?last.removed:[]);
 const [moves,setMoves]=useState(()=>last&&'moves'in last?last.moves:0);
 const [relation,setRelation]=useState<'<'|'='|'>'|null>(()=>last&&'relation'in last?last.relation:null);
 const [diff,setDiff]=useState<number|null>(()=>last&&'difference'in last?last.difference:null);
 const [bridgeCells,setBridgeCells]=useState<number[]>(()=>t.kind==='bridge'&&last&&'toTen'in last?range(last.toTen).map(i=>i+t.left):[]);
 const toTen=bridgeCells.length;
 const [rest,setRest]=useState<number|null>(()=>last&&'rest'in last?last.rest:null);
 const [exchanges,setExchanges]=useState(()=>last&&'exchanges'in last?last.exchanges:0);
 const [same,setSame]=useState<boolean|null>(()=>last&&'sameSubtraction'in last?last.sameSubtraction:null);
 const [frameCells,setFrameCells]=useState<number[]>(()=>t.kind==='complement'&&last&&'numeral'in last?range(last.numeral).map(i=>i+t.given):[]);
 const [facts,setFacts]=useState<readonly number[]>(()=>last&&'facts'in last?last.facts:[]);
 let response:ArithmeticResponse|null=null;let controls;
 switch(t.kind){
 case 'compose':{
  controls=<><p className="g1-target">{t.target}</p><ComposePieces tens={tens} ones={ones} setTens={setTens} setOnes={setOnes} max={120} disabled={disabled}/><button disabled={disabled||ones<10} onClick={()=>{setOnes(ones-10);setTens(tens+1);}}>Trade ten ones</button><button disabled={disabled||tens===0} onClick={()=>{setTens(tens-1);setOnes(ones+10);}}>Trade a ten</button></>;response={tens,ones};break;
 }
 case 'split':{
  const move=(delta:number)=>{setFirst(first+delta);setSecond(second-delta);};
  controls=<><p className="g1-target">{t.target}</p><LearnPieces left={{tens:Math.floor(first/10),ones:first%10}} right={{tens:Math.floor(second/10),ones:second%10}} labels={['First group','Second group']} disabled={disabled} canMove={(from,v)=>{const n=from==='left'?first:second;return v===10?n>=10:n%10>0;}} onMove={(from,v)=>move(from==='left'?-v:v)}/><div className="g1-control-dock"><details><summary>More controls</summary><div className="g1-input-row">{[-10,-1,1,10].map(d=><button key={d} disabled={disabled||first+d<0||second-d<0} onClick={()=>move(d)}>{d<0?`Move ${-d} to second`:`Move ${d} to first`}</button>)}</div></details></div>{first>=10&&first%10===0&&<button disabled={disabled} onClick={()=>move(-1)}>Split a ten and move one to second</button>}{second>=10&&second%10===0&&<button disabled={disabled} onClick={()=>move(1)}>Split a ten and move one to first</button>}<p>Put some in each group.</p></>;response={first,second};break;
 }
 case 'shift-ten':{
  controls=<><p className="g1-target">{t.start} {sign(t.delta)} {Math.abs(t.delta)} = ?</p>{supported&&<div className="g1-arithmetic-pair"><div><p>Start</p><Quantity value={t.start}/></div><div><p>{t.delta<0?'Take away':'Add'}</p><Quantity value={Math.abs(t.delta)} tone="gold"/></div></div>}<Numeric label="Answer" value={number} set={setNumber} disabled={disabled}/></>;if(number!==null)response={numeral:number};break;
 }
 case 'compare':case 'difference':{
  controls=<><Pair left={t.left} right={t.right} small={t.kind==='difference'}/><div className="g1-input-row" role="group" aria-label="Pick the sign">{(['<','=','>'] as const).map((v,i)=><button key={v} aria-pressed={v===relation} aria-label={['Less than','Equal to','Greater than'][i]} disabled={disabled} onClick={()=>setRelation(v)}>{v}</button>)}</div>{t.kind==='difference'&&<Numeric label="How many more?" value={diff} set={setDiff} disabled={disabled} max={20}/>}</>;if(relation!==null)response=t.kind==='compare'?{relation}:diff!==null?{relation,difference:diff}:null;break;
 }
 case 'take':{
  const toggle=(i:number)=>setRemoved(old=>old.includes(i)?old.filter(n=>n!==i):[...old,i]);
  controls=<div className="g1-answer-layout"><div className="g1-answer-model"><p>Take away {t.remove}.</p><LearnCounters disabled={disabled} identity={removed.join(',')} trays={[{id:'left',label:'Left',quantity:supported?t.objects-removed.length:undefined,counters:range(t.objects).filter(i=>!removed.includes(i)).map(i=>({id:i,label:`Counter ${i+1}`,to:'away'}))},{id:'away',label:'Taken away',quantity:supported?removed.length:undefined,counters:removed.map(i=>({id:i,label:`Counter ${i+1}`,to:'left',gold:true,selected:true}))}]} onMove={toggle}/>{supported&&<p className="g1-target">{t.objects} − {removed.length} = {t.objects-removed.length}</p>}</div><Numeric label="How many are left?" value={number} set={setNumber} disabled={disabled} max={20}/></div>;if(number!==null)response={removed,numeral:number};break;
 }
 case 'walk':{
  controls=<><p>Start at {t.start}. Jump {Math.abs(t.delta)} {t.delta<0?'back':'forward'}.</p><WalkLine start={t.start} moves={moves} onMove={setMoves} disabled={disabled}/><button disabled={disabled||moves===0} onClick={()=>setMoves(0)}>Start again</button><div className="g1-control-dock"><details><summary>More controls</summary><div className="g1-input-row"><button disabled={disabled||t.start+moves===0} onClick={()=>setMoves(moves-1)}>Back one</button><button disabled={disabled||t.start+moves===20} onClick={()=>setMoves(moves+1)}>Forward one</button></div></details></div><Numeric label="Where did you land?" value={number} set={setNumber} disabled={disabled} max={20}/></>;if(number!==null)response={moves,numeral:number};break;
 }
 case 'complement':{
  controls=<><p>Make {t.target}.</p><InteractiveFrame target={t.target} given={t.given} selected={frameCells} onToggle={i=>setFrameCells(old=>old.includes(i)?old.filter(x=>x!==i):[...old,i])} disabled={disabled}/><p>Added: {frameCells.length}</p></>;response={numeral:frameCells.length};break;
 }
 case 'bridge':{
  controls=<><p className="g1-target">{t.left} + {t.right}</p><InteractiveFrame target={10} given={t.left} selected={bridgeCells} onToggle={i=>setBridgeCells(old=>old.includes(i)?old.filter(n=>n!==i):old.length<t.right?[...old,i]:old)} disabled={disabled}/><p>Left over</p><Dots count={t.right-toTen} tone="gold"/><Numeric label="Left over" value={rest} set={setRest} disabled={disabled} max={t.right}/><Numeric label="How many in all?" value={number} set={setNumber} disabled={disabled} max={20}/></>;if(rest!==null&&number!==null)response={toTen,rest,numeral:number};break;
 }
 case 'regroup':{
  if(t.op==='-'){
   const inventory=subtractionPieces(t.left,exchanges,tens,ones);
   if(!inventory)throw Error('INVALID_SUBTRACTION_BOARD');
   const untouched=inventory.takenTens===0&&inventory.takenOnes===0;
   const restorePieces=()=>{setTens(inventory.availableTens);setOnes(inventory.availableOnes);};
   controls=<><p className="g1-target">{t.left} − {t.right} = ?</p><p>Move {t.right} to the other tray.</p><div className="g1-subtraction-board"><LearnPieces left={{tens,ones}} right={{tens:inventory.takenTens,ones:inventory.takenOnes}} labels={['Left','Taken away']} showQuantities={supported} disabled={disabled} canMove={(from,v)=>(from==='left'?(v===10?tens:ones):(v===10?inventory.takenTens:inventory.takenOnes))>0} onMove={(from,v)=>{const delta=from==='left'?-1:1;if(v===10)setTens(tens+delta);else setOnes(ones+delta);}}/></div><div className="g1-input-row"><button disabled={disabled||!untouched||exchanges===1||tens===0} onClick={()=>{setExchanges(1);setTens(tens-1);setOnes(ones+10);}}>Trade a ten</button><button disabled={disabled||!untouched||exchanges===0} onClick={()=>{setExchanges(0);setTens(tens+1);setOnes(ones-10);}}>Undo trade</button><button disabled={disabled||untouched} onClick={restorePieces}>Return all pieces</button></div></>;
   response={exchanges,tens,ones};break;
  }
  return <AdditionRegroup task={t} disabled={disabled} passed={passed} initial={last} submit={onSubmit} footer={footer}/>;
 }
 case 'missing':{
  controls=<><p className="g1-target">{equation(t)}</p>{supported&&<EquationModel task={t}/>}<Numeric label="Missing number" value={number} set={setNumber} disabled={disabled} max={20}/>{supported&&number!==null&&<p>{equation(t,number)}</p>}</>;if(number!==null)response={numeral:number};break;
 }
 case 'turn':{
  controls=<><Pair left={t.left} right={t.right} small/><Pair left={t.right} right={t.left} small/><p className="g1-target">{t.left} + {t.right} = {t.right} + {t.left} = ?</p><Numeric label="Total" value={number} set={setNumber} disabled={disabled} max={20}/><p>Can {t.left} − {t.right} and {t.right} − {t.left} both give the same amount?</p><div className="g1-input-row"><button aria-pressed={same===true} disabled={disabled} onClick={()=>setSame(true)}>Yes</button><button aria-pressed={same===false} disabled={disabled} onClick={()=>setSame(false)}>No</button></div></>;if(number!==null&&same!==null)response={numeral:number,sameSubtraction:same};break;
 }
 case 'family':{
  controls=<><Pair left={t.left} right={t.right} small/><p>Pick all facts that match these parts and the whole.</p><div className="g1-input-row" role="group" aria-label="Number facts">{familyFacts(t).map((f,i)=><button key={f.text} disabled={disabled} aria-pressed={facts.includes(i)} onClick={()=>setFacts(old=>old.includes(i)?old.filter(n=>n!==i):[...old,i])}>{f.text}</button>)}</div></>;response={facts};break;
 }
 }
 return <>{controls}{footer(!passed&&<button className="g1-primary" disabled={disabled||response===null} onClick={()=>{if(response!==null)onSubmit(response);}}>Check</button>)}</>;
}
