import {useLayoutEffect,useRef,useState} from 'react';
import {usePointer} from '../activity-shared/pointer';
import {digitValue} from '../../../../packages/learning-foundations/src/adapter/number-quests';
import type {BalanceOperands} from '../../../../packages/learning-foundations/src/adapter/number-quests';
import './digit-transfer.css';
const range=(n:number)=>Array.from({length:n},(_,i)=>i);
export function Quantity({n}:{n:number}){return <div className="g1-quest-quantity" role="img" aria-label={`${Math.floor(n/10)} tens and ${n%10} ones`}>{range(Math.floor(n/10)).map(i=><span key={`t${i}`} className="g1-quest-ten" aria-hidden="true">{range(10).map(j=><i key={j}/>)}</span>)}{range(n%10).map(i=><span className="g1-one" key={`o${i}`} aria-hidden="true"/>)}{n===0&&<span>No pieces</span>}</div>;}
type Props={numbers:BalanceOperands;target:number;guided:boolean;collapse:boolean;disabled:boolean;identity:string;prior:BalanceOperands|null;onMove:(from:0|1,place:1|10|100)=>void;onUndo:()=>void;canUndo:boolean};
export default function DigitTransferBoard({numbers,target,guided,collapse,disabled,identity,prior,onMove,onUndo,canUndo}:Props){
 const [picked,setPicked]=useState<{from:0|1;place:1|10|100}|null>(null);
 const [visual,setVisual]=useState(true);
 const refs=useRef<HTMLDivElement>(null),focusAfter=useRef(false);
 const finished=collapse&&(guided?numbers[1]===0:numbers.includes(0));
 const move=(from:0|1,place:1|10|100)=>{if(disabled||finished||guided&&from!==1||digitValue(numbers[from],place)===0)return;focusAfter.current=refs.current?.contains(document.activeElement)??false;setPicked(null);onMove(from,place);};
 const pointer=usePointer(!disabled&&!finished,identity,
 (item)=>move(item.id===0?0:1,item.value as 1|10|100),
 (item)=>setPicked({from:item.id===0?0:1,place:item.value as 1|10|100}));
 useLayoutEffect(()=>{if(disabled)return;if(picked&&digitValue(numbers[picked.from],picked.place)===0)setPicked(null);if(focusAfter.current){focusAfter.current=false;const focus=finished?refs.current?.closest('section')?.querySelector<HTMLButtonElement>('.g1-primary'):refs.current?.querySelector<HTMLButtonElement>('.g1-balancer-digit:enabled');if(document.activeElement===document.body||refs.current?.contains(document.activeElement))focus?.focus({preventScroll:true});}},[numbers,disabled,picked,finished]);
 const moving=pointer.preview?.item,receiving=moving?1-moving.id:picked?1-picked.from:null;
 const last=prior,movedValue=last&&last[0]+last[1]===target?Math.abs(numbers[0]-last[0]):0;
 const movedTo=last&&numbers[0]>last[0]?0:1;
 return <><p>{guided?'Drag digits to the first number.':'Move digits. Keep both sides equal.'}</p><div className="g1-input-row"><button aria-pressed={visual} disabled={disabled} onClick={()=>setVisual(v=>!v)}>{visual?'Hide pieces':'Show pieces'}</button></div>
 <div className={`g1-balancer-equation${finished?' consolidated':''}`} ref={refs} role="group" aria-label="Move digits between the two addends">
 {numbers.map((n,i)=>{const side=i===0?0:1;if(finished&&n===0)return null;const source=!finished&&(!guided||side===1),destination=!finished&&(!guided||side===0);return <div key={side} className={`g1-balancer-term term-${side}${destination&&receiving===side?' g1-balancer-drop-ready':''}${destination&&receiving===side&&pointer.preview?.over?' g1-balancer-drop-over':''}`} {...(destination?{'data-w4-drop':`balancer-${side}`,'data-w4-disabled':disabled}:{})}>
 <div className={`g1-balancer-digits${movedValue>0&&movedTo===side?' g1-balancer-arrived':''}`} key={`${side}:${n}`}>{([100,10,1] as const).filter(place=>place<=Math.max(n,1)).map(place=>{const value=digitValue(n,place);return source&&value!==0?<button key={place} className="g1-balancer-digit g1-drag-handle" aria-label={`Move ${value} from ${side===0?'first':'second'} number`} aria-pressed={picked?.from===side&&picked?.place===place} disabled={disabled} {...pointer.handlers({kind:'group',id:side,value:place,from:`balancer-${side}`,to:`balancer-${1-side}`})}>{value/place}</button>:<span key={place} className="g1-balancer-static-digit">{value/place}</span>;})}</div>
 {visual&&<Quantity n={n}/>}
 {destination&&<button className="g1-balancer-receive" disabled={disabled||!picked||picked.from===side} onClick={()=>{if(picked&&picked.from!==side)move(picked.from,picked.place);}}>Move here</button>}</div>;})}
 {!finished&&<strong className="g1-balancer-plus" aria-hidden="true">+</strong>}<strong className="g1-balancer-equals" aria-hidden="true">=</strong><div className="g1-balancer-fixed" role="group" aria-label={`Fixed answer ${target}`}><strong>{target}</strong><span>Fixed</span>{visual&&<Quantity n={target}/>}</div></div>
 {pointer.preview&&<div className="g1-drag-preview g1-balancer-ghost" aria-hidden="true" style={{left:pointer.preview.x,top:pointer.preview.y}}><strong>{digitValue(numbers[pointer.preview.item.id===0?0:1],pointer.preview.item.value as 1|10|100)}</strong>{visual&&<Quantity n={digitValue(numbers[pointer.preview.item.id===0?0:1],pointer.preview.item.value as 1|10|100)}/>}</div>}
 <p className="g1-target" role="status">{finished?`${target} = ${target}`:`${numbers[0]} + ${numbers[1]} = ${target}`}</p>
 {movedValue>0&&<p className="g1-balancer-transfer" key={`${identity}:${numbers.join(':')}`}><span>{movedValue} moved {movedTo===0?'←':'→'}. Same total!</span></p>}
 <button disabled={disabled||!canUndo} onClick={()=>{setPicked(null);onUndo();}}>Undo move</button></>;
}
