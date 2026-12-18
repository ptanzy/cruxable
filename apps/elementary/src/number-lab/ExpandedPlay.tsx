import {QuantityStepper,TransferControl} from './QuantityControls';
import {PlayTop,PlayActions,PlayScene} from './PlayChrome';
import type {SceneArt} from './PlayChrome';
import {useLayoutEffect,useMemo,useRef,useState} from 'react';
import {expandedFamily} from '../../../../packages/learner-data/src/session-only';
import type {ExpandedSessionId} from '../../../../packages/learner-data/src/session-only';
import {expandedCodec} from '../../../../packages/learner-data/src/session-only-codec';
import {expandedEdit,maxRoundActions} from '../../../../packages/learning-foundations/src/adapter/expanded-play';
import type {ExpandedAction,ExpandedActivity,ExpandedBoard,ExpandedTask} from '../../../../packages/learning-foundations/src/adapter/expanded-play';
import {recipes,total} from '../../../../packages/learning-foundations/src/domain/index';
import type {Denomination,Pile,Quantity,Recipe} from '../../../../packages/learning-foundations/src/domain/index';
import {expandedLabels} from '../expanded-play-catalog';
import {useActivitySession} from '../learner/use-session';
import {usePointer} from '../activity-shared/pointer';
import type {DragItem} from '../activity-shared/pointer';
import {jumpArc,jumpWindow} from './manipulative-geometry';
import {checkedScene} from './expanded-feedback';
import type {CheckedScene} from './expanded-feedback';
import './number-lab.css';
import './expanded-play.css';
const scenes:Record<ExpandedActivity['snapshot']['state']['config']['family'],SceneArt>={'number-builder':'workshop','factory-build':'factory','factory-break':'factory','make-ten':'plain','number-jump':'jump','balance-it':'workshop','number-explorer':'explorer'};
const range=(n:number)=>Array.from({length:n},(_,i)=>i);
const count=(q:Quantity,d:Denomination)=>d===1?q.ones:d===5?q.fives:q.tens;
const names={1:'ones',5:'fives',10:'tens'},singular={1:'one',5:'five',10:'ten'};
const trades:readonly [Recipe,string][]=[['ones-to-ten','10 ones → 1 ten'],['ten-to-ones','1 ten → 10 ones'],['ones-to-five','5 ones → 1 five'],['five-to-ones','1 five → 5 ones'],['fives-to-ten','2 fives → 1 ten'],['ten-to-fives','1 ten → 2 fives']];
type Controls={disabled:boolean;act:(a:ExpandedAction)=>void};
function Pieces({q}:{q:Quantity}){return <div className="g1-pieces" role="img" aria-label={`${q.tens} tens, ${q.fives} fives, ${q.ones} ones`}>{([10,5,1] as const).flatMap(d=>range(count(q,d)).map(i=><span className={`g1-piece g1-piece-${d}`} key={`${d}-${i}`} aria-hidden="true">{range(d).map(j=><i key={j}/>)}</span>))}{total(q)===0&&<span aria-hidden="true">Empty</span>}</div>;}
function Trays({task,board,disabled,act,visual}:Controls&{task:Extract<ExpandedTask,{kind:'compose'|'join'|'split'}>;board:Extract<ExpandedBoard,{kind:'pieces'}>;visual:boolean}){
 const compose=task.kind==='compose',pans:readonly Pile[]=compose?['left']:['left','right'];
 const labelFor=(p:Pile)=>compose?'Place here':task.kind==='join'?(p==='left'?'Together':'Supply'):(p==='left'?'Keep here':'Move here');
 const denoms:readonly Denomination[]=compose?[10,5,1]:[10,1];
 const sum=total(board.piles.left)+total(board.piles.right);
 const transfer=(item:DragItem)=>{
  const d=item.value;if(d!==1&&d!==5&&d!==10)return;
  if(compose){if(board.first!==null)return;if(item.from==='supply')act(['piece',d,1]);else if(item.from==='left')act(['piece',d,-1]);}
  else if((item.from==='left'||item.from==='right')&&d!==5)act(['move',item.from,d,1]);
 };
 const pointer=usePointer(!disabled,`${task.kind}:${JSON.stringify(board)}`,(item)=>transfer(item),transfer);
 const piece=(d:Denomination,i:number,from:string,to:string,label:string,inactive:boolean)=><button key={`${d}-${i}`} className={`g1-piece g1-piece-${d} g1-lab-piece g1-drag-handle`} disabled={inactive} aria-label={label} {...pointer.handlers({kind:'group',id:i,value:d,from,to})}>{range(d).map(j=><i key={j} aria-hidden="true"/>)}</button>;
 return <><p>{compose?'Drag pieces to your tray.':'Move pieces to the other tray.'}</p>
 <div className={`g1-pans g1-game-trays${compose?' compose':''}`}>{pans.map(p=>{const q=board.piles[p],label=labelFor(p);return <section key={p} className={`g1-pan${pointer.preview?.item.to===p?' g1-drag-target':''}`} aria-label={label} data-w4-drop={p} data-w4-disabled={disabled||compose&&board.first!==null}><h3>{label}</h3><div className="g1-pieces g1-game-pieces" role="group" aria-label={compose?'Placed pieces':`${label} pieces`}>{denoms.flatMap(d=>range(count(q,d)).map(i=>piece(d,i,p,compose?'supply':p==='left'?'right':'left',compose?`Return ${singular[d]} piece ${i+1}`:`Move ${singular[d]} piece ${i+1} from ${label}`,disabled||compose&&board.first!==null)))}{total(q)===0&&<span>Empty</span>}</div>{visual&&<p>{total(q)} in all</p>}

 <div className="g1-input-row">{trades.filter(([key])=>compose||key==='ones-to-ten'||key==='ten-to-ones').map(([key,labelText])=>{const [from,need]=recipes[key];return <button key={key} disabled={disabled||count(q,from)<need} onClick={()=>act(['trade',p,key])} aria-label={`${labelText} in ${label}`}>{labelText}</button>;})}</div></section>;})}</div>{compose&&<section className={`g1-supply-station${pointer.preview?.item.to==='supply'?' g1-drag-target':''}`} aria-label="From here" data-w4-drop="supply" data-w4-disabled={disabled||board.first!==null}><h3>From here</h3><div className="g1-supply-pieces">{denoms.map(d=><div key={d}>{piece(d,0,'supply','left',`Take ${singular[d]} from supply`,disabled||board.first!==null||sum+d>120)}<span>{d}</span></div>)}</div></section>}<div className="g1-control-dock"><details className="g1-piece-controls"><summary>More controls</summary>{pans.map(p=>{const q=board.piles[p],label=labelFor(p);return <section key={p} aria-label={`${label} controls`}><h3>{label}</h3><div className="g1-quantity-controls">{denoms.map(d=>compose?<QuantityStepper key={d} value={d} count={count(q,d)} remove={{label:`Remove 1 ${singular[d]}`,disabled:disabled||board.first!==null||count(q,d)===0,run:()=>act(['piece',d,-1])}} add={{label:`Add 1 ${singular[d]}`,disabled:disabled||board.first!==null||sum+d>120,run:()=>act(['piece',d,1])}}/>:<TransferControl key={d} value={d} count={count(q,d)} label={`${names[d]} in ${label}`}><button disabled={disabled||count(q,d)===0} onClick={()=>act(['move',p,d,1])} aria-label={`Move 1 ${singular[d]} from ${label}`}>Move 1</button><button disabled={disabled||count(q,d)<2} onClick={()=>act(['move',p,d,Math.min(10,count(q,d))])} aria-label={`Move up to ten ${names[d]} from ${label}`}>Move {Math.min(10,count(q,d))}</button></TransferControl>)}</div>{compose&&<button disabled={disabled||board.first!==null||sum+10>120} onClick={()=>act(['piece',1,10])}>Add 10 ones</button>}</section>;})}</details></div>{pointer.preview&&<div className="g1-drag-preview" aria-hidden="true" style={{left:pointer.preview.x,top:pointer.preview.y}}><Pieces q={{ones:Number(pointer.preview.item.value===1),fives:Number(pointer.preview.item.value===5),tens:Number(pointer.preview.item.value===10)}}/></div>}{compose&&board.first!==null&&<p role="status">Trade pieces. Make it another way.</p>}</>;
}
function NumberInput({label,value,max,disabled,select}: {label:string;value:number|null;max:number;disabled:boolean;select:(n:number)=>void}){return <label className="g1-input">{label}<select disabled={disabled} value={value??''} onChange={e=>{if(e.target.value!=='')select(Number(e.target.value));}}><option value="" disabled>Choose</option>{range(max+1).map(n=><option key={n} value={n}>{n}</option>)}</select></label>;}
function Frame({task,board,disabled,act}:Controls&{task:Extract<ExpandedTask,{kind:'frame'}>;board:Extract<ExpandedBoard,{kind:'frame'}>}){
 const cap=task.add??10,used=board.cells.filter(Boolean).length-task.given,visible=task.add===null?10:20;
 const empty=(i:number)=>i>=task.given&&i<visible&&!board.cells[i]&&used<cap;
 const pointer=usePointer(!disabled&&used<cap,`${task.given}:${task.add}:${JSON.stringify(board.cells)}`,(item,node)=>{const i=Number(node.dataset.cell);if(item.from==='supply'&&Number.isInteger(i)&&empty(i))act(['cell',i]);},()=>{const i=range(visible).find(empty);if(i!==undefined)act(['cell',i]);});
 return <><div className="g1-counter-station"><button className="g1-drag-handle g1-frame-supply" disabled={disabled||used>=cap} aria-label="Add one counter" {...pointer.handlers({kind:'counter',id:0,value:1,from:'supply',to:'game-frame'})}>◆</button><p>Drag a counter. {task.add!==null?`${cap-used} left.`:''}</p></div><div className="g1-frames">{range(visible/10).map(row=><div className="g1-frame" key={row} role="group" aria-label={`Frame ${row+1}`}>{range(10).map(col=>{const i=row*10+col,given=i<task.given;return <button key={i} className={`${given?'color-1':board.cells[i]?'color-2':''}${pointer.preview&&empty(i)?' g1-frame-drop':''}`} aria-label={`Cell ${i+1}${given?', given':''}`} aria-pressed={board.cells[i]} data-w4-drop="game-frame" data-cell={i} data-w4-disabled={disabled||!empty(i)} disabled={disabled||given||!board.cells[i]&&!empty(i)} onClick={()=>act(['cell',i])}>{board.cells[i]?(given?'●':'◆'):'○'}</button>;})}</div>)}</div>{pointer.preview&&<div className="g1-drag-preview g1-counter-preview color-2" aria-hidden="true" style={{left:pointer.preview.x,top:pointer.preview.y}}>◆</div>}<NumberInput label={task.add===null?'How many more?':'How many in all?'} value={board.answer} max={20} disabled={disabled} select={n=>act(['number',n])}/></>;
}
function Line({task,board,disabled,act}:Controls&{task:Extract<ExpandedTask,{kind:'jump'}>;board:Extract<ExpandedBoard,{kind:'jump'}>}){
 const position=board.position,numbers=jumpWindow(position??0),first=numbers[0]!,last=board.trail.at(-1),arc=position!==null&&last!==undefined?jumpArc(position,last,first):null;
 const legal=(n:number)=>position!==null&&board.trail.length<32&&[-10,-5,-2,-1,1,2,5,10].includes(n-position);
 const pointer=usePointer(!disabled&&position!==null&&board.trail.length<32,`${position}:${board.trail.length}`,(item,node)=>{const n=Number(node.dataset.number);if(position!==null&&item.from==='marker'&&legal(n))act(['jump',n-position]);},()=>{});
 return <>{task.missing==='start'&&<NumberInput label="Start at" value={board.start} max={120} disabled={disabled} select={n=>act(['start',n])}/>}<div className="g1-line-scroll"><div className="g1-line-track">{arc&&<svg className="g1-line-arc" viewBox="0 0 210 38" aria-hidden="true"><path d={`M${arc.from} 34 Q${arc.mid} ${34-arc.rise*2} ${arc.to} 34`} fill="none" stroke="#30569a" strokeWidth="1.5"/><text x={arc.mid} y="8" textAnchor="middle" fontSize="5" fill="#234d85">{last!>0?`+${last}`:last}</text></svg>}<ol className="g1-line-window g1-line-manipulative" aria-label="Number line">{numbers.map(n=><li key={n} aria-current={n===position?'true':undefined}>{n===position?<button className="g1-drag-handle" disabled={disabled||board.trail.length>=32} aria-label={`Move marker at ${n}`} {...pointer.handlers({kind:'group',id:n,value:n,from:'marker',to:'game-line'})}>◆ {n}</button>:<button data-w4-drop="game-line" data-number={n} data-w4-disabled={disabled||!legal(n)} disabled={disabled||!legal(n)} aria-label={`Jump to ${n}`} onClick={()=>{if(position!==null&&legal(n))act(['jump',n-position]);}}>{n}</button>}</li>)}</ol></div></div>{pointer.preview&&<div className="g1-drag-preview" aria-hidden="true" style={{left:pointer.preview.x,top:pointer.preview.y}}>◆</div>}<p aria-live="polite">{position===null?'Choose a start.':`At ${position}`}</p><div className="g1-input-row">{[-10,-5,-2,-1,1,2,5,10].map(d=><button key={d} disabled={disabled||position===null||position+d<0||position+d>120||board.trail.length>=32} onClick={()=>act(['jump',d])}>{d>0?`+${d}`:d}</button>)}</div>{board.trail.length>0&&<p>Jumps: {board.trail.map(d=>d>0?`+${d}`:d).join(', ')}</p>}{task.missing==='end'&&<NumberInput label="End at" value={board.answer} max={120} disabled={disabled} select={n=>act(['number',n])}/>}</>;
}
function Scale({balance}:{balance:CheckedScene['balance']}){
 const angle=balance==='left'?-7:balance==='right'?7:0;
 return <svg className="g1-expanded-scale" viewBox="0 0 240 125" role="img" aria-label={balance==='left'?'Left side is heavier':balance==='right'?'Right side is heavier':balance==='equal'?'Both sides balance':'Scale before checking'} data-balance={balance??'neutral'}><path d="M120 35 V108 M88 114 H152" stroke="#5777a6" strokeWidth="7" strokeLinecap="round"/><g transform={`rotate(${angle} 120 35)`}><path d="M25 35 H215" stroke="#5777a6" strokeWidth="7" strokeLinecap="round"/><path d="M48 35 15 83 H81 Z M192 35 159 83 H225 Z" fill="none" stroke="#5777a6" strokeWidth="2"/><rect x="12" y="80" width="72" height="8" rx="3" fill="#d6ae61"/><rect x="156" y="80" width="72" height="8" rx="3" fill="#d6ae61"/></g><circle cx="120" cy="35" r="7" fill="#d6ae61"/></svg>;
}
function OrderPath({task,board,disabled,act}:Controls&{task:Extract<ExpandedTask,{kind:'order'}>;board:Extract<ExpandedBoard,{kind:'answer'}>}){
 const pick=(item:DragItem)=>{if(task.numbers.includes(item.value)&&!board.order.includes(item.value))act(['pick',item.value]);};
 const pointer=usePointer(!disabled&&board.order.length<3,board.order.join(','),(item)=>pick(item),pick);
 return <><div className="g1-input-row g1-path-supply">{task.numbers.map(n=><button key={n} className="g1-drag-handle" disabled={disabled||board.order.includes(n)} {...pointer.handlers({kind:'group',id:n,value:n,from:'supply',to:'order-next'})}>{n}</button>)}</div><div className="g1-sequence g1-order-path" aria-label="Your order">{range(3).map(i=><span key={i} className={i===board.order.length&&pointer.preview?'g1-drag-target':''} data-w4-drop={i===board.order.length?'order-next':undefined} data-w4-disabled={disabled}>{board.order[i]??'?'}</span>)}</div>{pointer.preview&&<div className="g1-drag-preview" aria-hidden="true" style={{left:pointer.preview.x,top:pointer.preview.y}}>{pointer.preview.item.value}</div>}</>;
}
function DecimalPieces({n}:{n:number}){return <Pieces q={{ones:n%10,fives:0,tens:Math.floor(n/10)}}/>;}
function Answers({task,board,disabled,act,scene}:Controls&{task:ExpandedTask;board:Extract<ExpandedBoard,{kind:'answer'}>;scene:CheckedScene|null}){
 switch(task.kind){
 case 'truth':return <><Scale balance={scene?.balance}/><div className="g1-input-row">{[true,false].map(v=><button key={String(v)} aria-pressed={board.truth===v} disabled={disabled} onClick={()=>act(['truth',v])}>{v?'True':'False'}</button>)}</div></>;
 case 'compare':return <><div className="g1-pans"><section className="g1-pan"><h3>{task.left}</h3><DecimalPieces n={task.left}/></section><section className="g1-pan"><h3>{task.right}</h3><DecimalPieces n={task.right}/></section></div><div className="g1-input-row">{(['<','=','>'] as const).map(v=><button key={v} aria-pressed={board.relation===v} disabled={disabled} onClick={()=>act(['relation',v])} aria-label={v==='<'?'Less than':v==='>'?'Greater than':'Equal to'}>{v}</button>)}</div></>;
 case 'order':return <OrderPath task={task} board={board} disabled={disabled} act={act}/>;
 case 'missing':return <><Scale balance={scene?.balance}/><NumberInput label="Missing number" value={board.number} max={100} disabled={disabled} select={n=>act(['number',n])}/></>;
 case 'sequence':return <NumberInput label="Missing number" value={board.number} max={100} disabled={disabled} select={n=>act(['number',n])}/>;
 default:return null;
 }
}
function prompt(t:ExpandedTask):string{switch(t.kind){
 case 'compose':return `Make the Number ${t.target}`;
 case 'join':return `Join ${t.left} and ${t.right}.`;
 case 'split':return `Split ${t.target}. Move ${t.right}.`;
 case 'frame':return t.add===null?`Make ten. Start with ${t.given}.`:`Add ${t.add} to ${t.given}. Fill ten first.`;
 case 'jump':return t.missing==='start'?`Start at ?. Jump ${t.delta>0?'+':''}${t.delta} to ${t.start+t.delta}.`:`Start at ${t.start}. Jump ${t.delta>0?'+':''}${t.delta}.`;
 case 'truth':return `${t.left} + ${t.right} = ${t.claimed}`;
 case 'missing':return t.otherSide===null?`${t.left} + ? = ${t.sum}`:`${t.left} + ${t.sum-t.left} = ${t.otherSide} + ?`;
 case 'compare':return `${t.left}  ?  ${t.right}`;
 case 'order':return 'Smallest to biggest.';
 case 'sequence':return `${t.start}, ${t.start+t.delta}, ${t.start+2*t.delta}, ?`;
}}
function hint(t:ExpandedTask):string{switch(t.kind){case 'compose':return 'Make tens and ones. Trade pieces to make it another way.';case 'join':return 'Move all the pieces together. Trade ten ones for a ten.';case 'split':return 'Move pieces. Trade a ten if you need more ones.';case 'frame':return 'Fill the first frame, then the next.';case 'jump':return 'Forward adds. Backward takes away.';case 'truth':case 'missing':return 'Both sides must have the same amount.';case 'compare':return 'Compare tens first, then ones.';case 'order':return 'Pick the smallest number left.';case 'sequence':return 'Look at the change between numbers.';}}
function View({value,busy,act,replay,restart,message}:{value:ExpandedActivity;busy:boolean;act:(a:ExpandedAction)=>void;replay:()=>void;restart:()=>void;message:string}){
 const s=value.snapshot.state,done=value.snapshot.phase==='completed',task=s.problems[s.index]?.task,b=s.board;
 const limit=(s.rounds.at(-1)?.length??0)>=maxRoundActions-1,disabled=busy||s.passed||limit,scene=busy?null:checkedScene(s);
 const heading=useRef<HTMLHeadingElement>(null),next=useRef<HTMLButtonElement>(null);const was=useRef({index:s.index,passed:s.passed,done});
 useLayoutEffect(()=>{if(!busy){if(done!==was.current.done||s.index!==was.current.index)heading.current?.focus();else if(s.passed&&!was.current.passed)next.current?.focus();was.current={index:s.index,passed:s.passed,done};}},[busy,s.index,s.passed,done]);
 return <PlayScene seed={s.config.seed} scene={scenes[s.config.family]} mood={done?'celebrating':s.passed?'thumbs-up':s.hintSeen||scene?'thinking':'presenting'} className={`g1-expanded g1-game-${s.config.family}`} top={<PlayTop title={expandedLabels[s.config.family]} index={s.index} count={s.config.count} completed={s.completed}/>} heading={<header className="g1-game-heading"><p className="eyebrow">More Challenges</p><h2 ref={heading} tabIndex={-1}>{done?'You did it!':expandedLabels[s.config.family]}</h2></header>}>
 {done?<section className="g1-play-completion"><strong>LET’S GO!</strong><p>All {s.config.count} challenges complete.</p><button className="g1-primary g1-play-finish" disabled={busy} onClick={replay}>Play Again</button><a href="#/math/play">Choose another activity</a></section>:task&&<><p className="g1-target">{prompt(task)}</p>{task.kind==='truth'&&<p>Is it true?</p>}
 {b.kind==='pieces'&&(task.kind==='compose'||task.kind==='join'||task.kind==='split')&&<Trays key={`${s.config.seed}:${s.index}`} task={task} board={b} disabled={disabled} act={act} visual={s.config.support==='visual'}/>}
 {b.kind==='frame'&&task.kind==='frame'&&<Frame task={task} board={b} disabled={disabled} act={act}/>}
 {b.kind==='jump'&&task.kind==='jump'&&<Line task={task} board={b} disabled={disabled} act={act}/>}
 {b.kind==='answer'&&<Answers task={task} board={b} disabled={disabled} act={act} scene={scene}/>}
 {scene&&<div className={`g1-game-result${s.passed?' completed':''}`} role="region" aria-label="Last checked result"><p>{scene.text}</p>{scene.label&&<div className="g1-game-outcome"><strong>{scene.label}</strong>{s.passed&&b.kind==='pieces'&&<div className="g1-dispatch-track" aria-label="Finished pieces">{(task.kind==='split'?[b.piles.left,b.piles.right]:[b.piles.left]).map((q,i)=><div key={i} className="g1-dispatch-crate"><Pieces q={q}/><strong>{total(q)}</strong></div>)}</div>}</div>}</div>}
 <p className="g1-feedback" role="status">{s.passed?'Great work!':message}</p>{s.hintSeen&&<p>{hint(task)}</p>}
 {s.passed?<PlayActions><button ref={next} className="g1-primary" disabled={busy} onClick={()=>act(['next'])}>{s.index+1===s.config.count?'Finish':'Next'}</button></PlayActions>:limit?<><p role="alert">This round is full. Start a new adventure when you are ready.</p><button className="g1-primary" disabled={busy} onClick={restart}>Start new adventure</button></>:<PlayActions><button disabled={busy} onClick={()=>act(['reset'])}>Reset round</button><button disabled={busy||s.hintSeen} onClick={()=>act(['hint'])}>Hint</button><button className="g1-primary" disabled={busy} onClick={()=>act(['check'])}>Check</button></PlayActions>}</>}
 </PlayScene>;
}
export default function ExpandedPlay({id}:{id:ExpandedSessionId}){
 const codec=useMemo(()=>expandedCodec(expandedFamily(id)),[id]),session=useActivitySession(id,codec),[message,setMessage]=useState('');
 return session.wrap(<View value={session.value} busy={session.busy} message={message} restart={()=>{setMessage('');session.restart();}} replay={()=>{setMessage('');session.replay(codec.fresh());}} act={a=>session.change(old=>{const r=expandedEdit(old,a);setMessage(!r.ok?'Try a different move.':a[0]==='check'&&!r.value.snapshot.state.passed?r.value.snapshot.state.board.kind==='pieces'&&r.value.snapshot.state.board.first!==null&&old.snapshot.state.board.kind==='pieces'&&old.snapshot.state.board.first===null?'Now make it another way!':'Try again.':'');return {value:r.ok?r.value:old};})}/>);
}
