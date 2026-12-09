import {useLayoutEffect,useRef} from 'react';
import type {ReactNode} from 'react';
import './piece-slot.css';
/** Presentation only: availability and all mutations belong to the activity. */
export function PieceSlot({name,remaining,placed,canAdd,active=true,add,remove,children,empty}:{name:string;remaining:number;placed:number;canAdd:boolean;active?:boolean;add:()=>void;remove:()=>void;children:ReactNode;empty?:ReactNode}){
 const root=useRef<HTMLDivElement>(null),last=useRef<'add'|'remove'|null>(null),plus=useRef<HTMLButtonElement>(null),minus=useRef<HTMLButtonElement>(null);
 const showAdd=remaining>0,showRemove=placed>0;
 useLayoutEffect(()=>{if(last.current==='add'&&!showAdd){minus.current?.focus();last.current=null;}else if(last.current==='remove'&&!showRemove){plus.current?.focus();last.current=null;}},[showAdd,showRemove]);
 return <div className="crx-piece-slot" ref={root} role="group" aria-label={`${name}. ${remaining} available, ${placed} placed.`}>
 <button ref={minus} type="button" className={`crx-piece-step ${showRemove?'':'crx-step-hidden'}`} disabled={!active||!showRemove} aria-label={`Remove ${name}`} onFocus={()=>{last.current='remove';}} onBlur={()=>{last.current=null;}} onClick={()=>remove()}>−</button>
 <div className={`crx-piece-object ${showAdd?'':'crx-piece-empty'}`}>{showAdd?children:<span className="crx-empty-shape" role="img" aria-label={`No ${name} available`}>{empty??children}</span>}</div>
 <button ref={plus} type="button" className={`crx-piece-step ${showAdd?'':'crx-step-hidden'}`} disabled={!active||!showAdd||!canAdd} aria-label={`Add ${name}`} onFocus={()=>{last.current='add';}} onBlur={()=>{last.current=null;}} onClick={()=>add()}>+</button></div>;
}
