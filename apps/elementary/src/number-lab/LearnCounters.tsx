import {useId,useLayoutEffect,useRef} from 'react';
import {usePointer} from '../activity-shared/pointer';
import type {DragItem} from '../activity-shared/pointer';

type Counter=Readonly<{id:number;label:string;to:string;gold?:boolean;selected?:boolean;fixed?:boolean}>;
type Tray=Readonly<{id:string;label:string;quantity?:number|undefined;counters:readonly Counter[]}>;
/** Move the displayed counter, not a duplicate. Parent owns the draft and
 * supplies the legal destination. A pointer tap, keyboard activation and drag
 * take the same path, and a moved focused counter is restored by identity. */
export default function LearnCounters({trays,disabled,onMove,identity,label='Counters'}:{trays:readonly Tray[];disabled:boolean;onMove:(id:number)=>void;identity:string;label?:string}){
 const root=useRef<HTMLDivElement>(null),pending=useRef<number|null>(null),prefix=useId();
 const destination=(id:string)=>`${prefix}:${id}`;
 const move=(item:DragItem)=>{if(disabled)return;const source=trays.find(t=>t.id===item.from)?.counters.find(c=>c.id===item.id&&destination(c.to)===item.to);if(!source||source.fixed)return;const button=root.current?.querySelector(`[data-counter="${item.id}"]`);if(document.activeElement===button)pending.current=item.id;onMove(item.id);};
 const pointer=usePointer(!disabled,identity,(item,node)=>{if(root.current?.contains(node))move(item);},move);
 useLayoutEffect(()=>{const id=pending.current;pending.current=null;if(id===null||document.activeElement!==document.body)return;(root.current?.querySelector<HTMLButtonElement>(`button[data-counter="${id}"]:not(:disabled)`)??root.current?.querySelector<HTMLButtonElement>('button:not(:disabled)'))?.focus({preventScroll:true});},[identity]);
 return <div ref={root} className="g1-counter-area g1-counter-board g1-learn-counter-board" role="group" aria-label={label}>{trays.map(tray=><section key={tray.id} className={`g1-learn-counter-tray${pointer.preview?.item.to===destination(tray.id)?' g1-drag-target':''}`} aria-label={tray.label} data-w4-drop={destination(tray.id)} data-w4-disabled={disabled}><h3>{tray.quantity!==undefined&&<strong className="g1-live-quantity" >{tray.quantity}</strong>}{tray.label}</h3><div className="g1-counter-row">{tray.counters.map(c=><button type="button" key={c.id} data-counter={c.id} className={`g1-counter g1-drag-handle${c.fixed?' g1-fixed-counter':''}${c.gold?' gold':''}`} aria-label={c.label} aria-pressed={c.selected??false} disabled={disabled||c.fixed} {...pointer.handlers({kind:'counter',id:c.id,value:1,from:tray.id,to:destination(c.to)})}><span aria-hidden="true">{c.selected?'✓':''}</span></button>)}{tray.counters.length===0&&<span className="g1-empty-tray">Empty</span>}</div></section>)}{pointer.preview&&<div className="g1-drag-preview g1-counter-preview" aria-hidden="true" style={{left:pointer.preview.x,top:pointer.preview.y}}/>}</div>;
}
