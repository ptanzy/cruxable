import { useEffect, useRef, useState } from 'react';
import type { PointerEvent, MouseEvent, DragEvent } from 'react';
export type DragItem=Readonly<{kind:'group'|'original'|'counter'|'separator'|'cell';id:number;value:number;from:string;to:string;dragFirst?:boolean}>;
export type Preview=Readonly<{item:DragItem;x:number;y:number;over:boolean}>;
type Gesture={id:number;item:DragItem;source:HTMLElement;x:number;y:number;moved:boolean;cancelled:boolean};
function target(item:DragItem,x:number,y:number):HTMLElement|null{
    const hit=document.elementFromPoint(x,y);const node=hit?.closest<HTMLElement>('[data-w4-drop]');
    return node?.dataset.w4Drop===item.to&&node.dataset.w4Disabled!=='true'?node:null;
}
// A successful drop can synchronously change the source button into a different
// control before Chromium dispatches its compatibility click. The replacement
// control may not use this hook at all (empty frame cell or old line marker).
// Consume that click in native capture, rather than relying on the old React
// onClick closure. A fresh physical pointerdown or blur disarms the fence.
let clearClickFence:(()=>void)|undefined;
function fenceReleaseClick(){
 clearClickFence?.();
 const clear=()=>{window.removeEventListener('click',click,true);window.removeEventListener('pointerdown',clear,true);window.removeEventListener('blur',clear,true);if(clearClickFence===clear)clearClickFence=undefined;};
 const click=(event:globalThis.MouseEvent)=>{if(event.detail===0)return;clear();event.preventDefault();event.stopImmediatePropagation();};
 clearClickFence=clear;window.addEventListener('click',click,true);window.addEventListener('pointerdown',clear,true);window.addEventListener('blur',clear,true);
}
/** A pointer tap is resolved on release, even if a previous canceled drag suppressed click synthesis. */
export function usePointer(active:boolean,identity:string,drop:(item:DragItem,node:HTMLElement,x:number)=>void,tap:(item:DragItem,keyboard?:boolean)=>void){
    const gesture=useRef<Gesture|null>(null),[preview,setPreview]=useState<Preview|null>(null);
    const suppress=useRef(false);
    function release(){const g=gesture.current;gesture.current=null;if(g?.source.hasPointerCapture(g.id))g.source.releasePointerCapture(g.id);}
    function cancel(){if(gesture.current){suppress.current=true;fenceReleaseClick();}release();setPreview(null);}
    useEffect(()=>{const escape=(e:KeyboardEvent)=>{if(e.key==='Escape'&&gesture.current){/* Keep capture until physical release, so the destination cannot receive a stray click. */gesture.current.cancelled=true;suppress.current=true;setPreview(null);}};window.addEventListener('blur',cancel);window.addEventListener('keydown',escape);return()=>{window.removeEventListener('blur',cancel);window.removeEventListener('keydown',escape);release();};},[]);
    useEffect(()=>{cancel();},[active,identity]);
    return {preview,cancel,handlers(item:DragItem){return {
        onPointerDown(e:PointerEvent<HTMLElement>){if(!active||!e.isPrimary||e.button!==0||gesture.current)return;const source=e.currentTarget;try{source.setPointerCapture(e.pointerId);}catch{return;}suppress.current=false;gesture.current={id:e.pointerId,item,source,x:e.clientX,y:e.clientY,moved:false,cancelled:false};},
        onPointerMove(e:PointerEvent<HTMLElement>){const g=gesture.current;if(!g||g.id!==e.pointerId||g.cancelled)return;if(!g.moved&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<8)return;g.moved=true;suppress.current=true;if(g.item.kind!=='cell')setPreview({item:g.item,x:e.clientX,y:e.clientY,over:!!target(g.item,e.clientX,e.clientY)});},
        onPointerUp(e:PointerEvent<HTMLElement>){const g=gesture.current;if(!g||g.id!==e.pointerId)return;const moved=g.moved||Math.hypot(e.clientX-g.x,e.clientY-g.y)>=8;const hit=document.elementFromPoint(e.clientX,e.clientY);const nativeTap=active&&!g.cancelled&&!moved&&g.item.dragFirst&&e.pointerType==='mouse'&&!!hit&&g.source.contains(hit);const node=active&&!g.cancelled&&moved?target(g.item,e.clientX,e.clientY):null;suppress.current=!nativeTap;if(!nativeTap)fenceReleaseClick();release();setPreview(null);if(!active||g.cancelled)return;if(moved){if(node)drop(g.item,node,e.clientX);}else if(hit&&g.source.contains(hit)&&!nativeTap)tap(g.item);},
        onDragStart(e:DragEvent<HTMLElement>){e.preventDefault();},
        onPointerCancel(e:PointerEvent<HTMLElement>){if(gesture.current?.id===e.pointerId)cancel();},
        onLostPointerCapture(e:PointerEvent<HTMLElement>){if(gesture.current?.id===e.pointerId)cancel();},
        onClick(e:MouseEvent<HTMLElement>){if(!active||gesture.current)return;if(e.detail!==0&&suppress.current){suppress.current=false;return;}if(!item.dragFirst||e.detail===0||e.detail===2)tap(item,e.detail===0);}
    };}};
}
export type PointerControls=ReturnType<typeof usePointer>;
