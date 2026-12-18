import {useLayoutEffect,useRef} from 'react';
import {usePointer} from '../activity-shared/pointer';
import type {DragItem} from '../activity-shared/pointer';
import {PieceIcon,QuantityStepper} from './QuantityControls';
import type {PieceValue} from './QuantityControls';

type Counts=Readonly<{tens:number;ones:number}>;
type Side='left'|'right';
const values=[10,1] as const;
const count=(q:Counts,v:PieceValue)=>v===10?q.tens:q.ones;
const name=(v:PieceValue)=>v===10?'ten':'one';
const total=(q:Counts)=>10*q.tens+q.ones;
/** Presentation-only board: null right is a bounded supply, otherwise both
 * trays show actual inventory. All activation paths share the same move guard. */
export function LearnPieces({left,right=null,labels=['Place here','From here'],disabled,canMove,onMove,alternatives=true,showQuantities=false}:{left:Counts;right?:Counts|null;labels?:readonly [string,string];disabled:boolean;canMove:(from:Side,v:10|1)=>boolean;onMove:(from:Side,v:10|1)=>void;alternatives?:boolean;showQuantities?:boolean}){
 const root=useRef<HTMLDivElement>(null),restore=useRef<{side:Side;value:10|1}|null>(null);
 const move=(item:DragItem,keyboard?:boolean)=>{
  const from=item.from;if(disabled||(from!=='left'&&from!=='right')||(item.value!==10&&item.value!==1)||!canMove(from,item.value))return;
  if(keyboard)restore.current={side:from,value:item.value};onMove(from,item.value);
 };
 const pointer=usePointer(!disabled,`${left.tens}:${left.ones}:${right?.tens??'s'}:${right?.ones??'s'}`,(item,node)=>{if(root.current?.contains(node))move(item);},move);
 useLayoutEffect(()=>{const saved=restore.current;restore.current=null;if(!saved||document.activeElement!==document.body)return;const other=saved.side==='left'?'right':'left';const get=(side:Side)=>root.current?.querySelector<HTMLButtonElement>(`button[data-learn-side="${side}"][data-learn-value="${saved.value}"]:not(:disabled)`);(get(saved.side)??get(other)??root.current?.querySelector<HTMLButtonElement>('button:not(:disabled)'))?.focus({preventScroll:true});},[left.tens,left.ones,right?.tens,right?.ones]);
 const piece=(side:Side,v:10|1,i:number)=>{
  const supply=side==='right'&&right===null;
  const label=supply?`Add ${name(v)}`:`${right===null?'Return':'Move'} ${name(v)} ${i+1} from ${labels[side==='left'?0:1]}`;
  return <button key={`${v}:${i}`} type="button" className="g1-learn-piece g1-drag-handle" aria-label={label} data-learn-side={side} data-learn-value={v} disabled={disabled||!canMove(side,v)} {...pointer.handlers({kind:'group',id:i,value:v,from:side,to:side==='left'?'right':'left'})}><PieceIcon value={v}/></button>;
 };
 const tray=(side:Side,q:Counts|null)=>{const label=labels[side==='left'?0:1];return <section className={`g1-pan g1-learn-tray${pointer.preview?.item.to===side?' g1-drag-target':''}`} aria-label={label} data-w4-drop={side} data-w4-disabled={disabled}><h3>{showQuantities&&q!==null&&<strong className="g1-live-quantity">{total(q)}</strong>}{label}</h3><div className="g1-pieces" role="group" aria-label={q===null?'Available pieces':`${q.tens} tens and ${q.ones} ones`}>{values.flatMap(v=>Array.from({length:q===null?1:count(q,v)},(_,i)=>piece(side,v,i)))}{q!==null&&total(q)===0&&<span>Empty</span>}</div></section>;};
 return <div className="g1-learn-board" ref={root}><div className={`g1-learn-trays${right===null?'':' g1-learn-pair'}`}>{tray('left',left)}{tray('right',right)}</div>{right===null&&alternatives&&<div className="g1-control-dock"><details><summary>More controls</summary><div className="g1-quantity-controls">{values.map(v=><QuantityStepper key={v} value={v} count={count(left,v)} remove={{label:`Remove ${name(v)}`,disabled:disabled||!canMove('left',v),run:()=>onMove('left',v)}} add={{label:`Add ${name(v)} using controls`,disabled:disabled||!canMove('right',v),run:()=>onMove('right',v)}}/>)}</div></details></div>}{pointer.preview&&<div className="g1-drag-preview" aria-hidden="true" style={{left:pointer.preview.x,top:pointer.preview.y}}><PieceIcon value={pointer.preview.item.value===10?10:1}/></div>}</div>;
}
export function ComposePieces({tens,ones,setTens,setOnes,max,maxOnes=max,disabled}:{tens:number;ones:number;setTens:(n:number)=>void;setOnes:(n:number)=>void;max:number;maxOnes?:number;disabled:boolean}){
 const canMove=(side:Side,v:10|1)=>side==='left'?(v===10?tens:ones)>0:tens*10+ones+v<=max&&(v!==1||ones<maxOnes);
 return <LearnPieces left={{tens,ones}} disabled={disabled} canMove={canMove} onMove={(from,v)=>{if(!canMove(from,v))return;const d=from==='left'?-1:1;if(v===10)setTens(tens+d);else setOnes(ones+d);}}/>;
}
