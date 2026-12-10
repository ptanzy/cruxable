import {useLayoutEffect,useRef} from 'react';
import type {ReactNode} from 'react';
import './piece-slot.css';
/** Presentation only: availability and all mutations belong to the activity. */
export function PieceSlot({name,remaining,placed,canAdd,active=true,pending=false,add,remove,children,empty}:{name:string;remaining:number;placed:number;canAdd:boolean;active?:boolean;pending?:boolean;add:()=>void;remove:()=>void;children:ReactNode;empty?:ReactNode}){
 const root=useRef<HTMLDivElement>(null),last=useRef<'add'|'remove'|null>(null),plus=useRef<HTMLButtonElement>(null),minus=useRef<HTMLButtonElement>(null);
 const showAdd=remaining>0,showRemove=placed>0;
 useLayoutEffect(()=>{const intent=last.current;last.current=null;const focused=document.activeElement;if(intent==='add'&&!showAdd&&(focused===plus.current||focused===document.body))minus.current?.focus({preventScroll:true});else if(intent==='remove'&&!showRemove&&(focused===minus.current||focused===document.body))plus.current?.focus({preventScroll:true});},[remaining,placed]);
 return <div className="crx-piece-slot" ref={root} role="group" aria-label={`${name}. ${remaining} available, ${placed} placed.`}>
 <button ref={minus} type="button" className={`crx-piece-step ${showRemove?'':'crx-step-hidden'}`} disabled={!active||!showRemove} aria-disabled={pending||!active||!showRemove} aria-label={`Remove ${name}`} onClick={()=>{if(!pending&&active&&showRemove){last.current=document.activeElement===minus.current?'remove':null;remove();}}}>−</button>
 <div className={`crx-piece-object ${showAdd?'':'crx-piece-empty'}`}>{showAdd?children:<span className="crx-empty-shape" role="img" aria-label={`No ${name} available`}>{empty??children}</span>}</div>
 <button ref={plus} type="button" className={`crx-piece-step ${showAdd?'':'crx-step-hidden'}`} disabled={!active||!showAdd||!canAdd} aria-disabled={pending||!active||!showAdd||!canAdd} aria-label={`Add ${name}`} onClick={()=>{if(!pending&&active&&showAdd&&canAdd){last.current=document.activeElement===plus.current?'add':null;add();}}}>+</button></div>;
}
