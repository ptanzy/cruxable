import { useEffect, useRef, useState } from 'react';
import type { PointerEvent, MouseEvent } from 'react';
export type DragItem=Readonly<{kind:'group'|'original'|'counter'|'separator'|'cell';id:number;value:number;from:string;to:string;dragFirst?:boolean}>;
export type Preview=Readonly<{item:DragItem;x:number;y:number;over:boolean}>;
type Gesture={id:number;item:DragItem;source:HTMLElement;x:number;y:number;moved:boolean};
function target(item:DragItem,x:number,y:number):HTMLElement|null{
    const hit=document.elementFromPoint(x,y);const node=hit?.closest<HTMLElement>('[data-w4-drop]');
    return node?.dataset.w4Drop===item.to&&node.dataset.w4Disabled!=='true'?node:null;
}
/** A pointer tap is resolved on release, even if a previous canceled drag suppressed click synthesis. */
export function usePointer(active:boolean,identity:string,drop:(item:DragItem,node:HTMLElement,x:number)=>void,tap:(item:DragItem,keyboard?:boolean)=>void){
    const gesture=useRef<Gesture|null>(null),[preview,setPreview]=useState<Preview|null>(null);
    const suppress=useRef(false);
    function release(){const g=gesture.current;gesture.current=null;if(g?.source.hasPointerCapture(g.id))g.source.releasePointerCapture(g.id);}
    function cancel(){if(gesture.current)suppress.current=true;release();setPreview(null);}
    useEffect(()=>{const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')cancel();};window.addEventListener('blur',cancel);window.addEventListener('keydown',escape);return()=>{window.removeEventListener('blur',cancel);window.removeEventListener('keydown',escape);release();};},[]);
    useEffect(()=>{cancel();},[active,identity]);
    return {preview,cancel,handlers(item:DragItem){return {
        onPointerDown(e:PointerEvent<HTMLElement>){if(!active||!e.isPrimary||e.button!==0||gesture.current)return;const source=e.currentTarget;try{source.setPointerCapture(e.pointerId);}catch{return;}suppress.current=false;gesture.current={id:e.pointerId,item,source,x:e.clientX,y:e.clientY,moved:false};},
        onPointerMove(e:PointerEvent<HTMLElement>){const g=gesture.current;if(!g||g.id!==e.pointerId)return;if(!g.moved&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<8)return;g.moved=true;suppress.current=true;if(g.item.kind!=='cell')setPreview({item:g.item,x:e.clientX,y:e.clientY,over:!!target(g.item,e.clientX,e.clientY)});},
        onPointerUp(e:PointerEvent<HTMLElement>){const g=gesture.current;if(!g||g.id!==e.pointerId)return;const moved=g.moved||Math.hypot(e.clientX-g.x,e.clientY-g.y)>=8;suppress.current=true;release();setPreview(null);if(!active)return;if(moved){const node=target(g.item,e.clientX,e.clientY);if(node)drop(g.item,node,e.clientX);}else{const hit=document.elementFromPoint(e.clientX,e.clientY);if(hit&&g.source.contains(hit)){if(!g.item.dragFirst||e.pointerType!=='mouse')tap(g.item);else suppress.current=false;}}},
        onPointerCancel(e:PointerEvent<HTMLElement>){if(gesture.current?.id===e.pointerId)cancel();},
        onLostPointerCapture(e:PointerEvent<HTMLElement>){if(gesture.current?.id===e.pointerId)cancel();},
        onClick(e:MouseEvent<HTMLElement>){if(!active||gesture.current)return;if(e.detail!==0&&suppress.current){suppress.current=false;return;}if(!item.dragFirst||e.detail===0||e.detail===2)tap(item,e.detail===0);}
    };}};
}
export type PointerControls=ReturnType<typeof usePointer>;
