import {useLayoutEffect,useRef} from 'react';
import type {ReactNode} from 'react';
/** Native top layer and inert background, with explicit sequential focus wrapping. */
export default function Modal({children,onDismiss,labelledBy,size='large'}:{children:ReactNode;onDismiss:()=>void;labelledBy:string;size?:'small'|'medium'|'large'|'workspace'}){
 const ref=useRef<HTMLDialogElement>(null);
 useLayoutEffect(()=>{const dialog=ref.current;if(!dialog)return;const previous=document.activeElement;dialog.showModal();
  const cycle=(event:KeyboardEvent)=>{if(event.key!=='Tab'||event.defaultPrevented||!dialog.open||!dialog.matches(':modal'))return;
   const tabs=Array.from(dialog.querySelectorAll<HTMLElement>('a[href],button,input,select,textarea,summary,[tabindex],[contenteditable="true"]')).filter(el=>el.tabIndex>=0&&!el.matches(':disabled')&&!el.closest('[inert],[hidden]')&&el.getClientRects().length>0&&getComputedStyle(el).visibility==='visible');
   const first=tabs[0],last=tabs[tabs.length-1],active=document.activeElement;
   if(!first||!last){event.preventDefault();dialog.querySelector<HTMLElement>('[tabindex="-1"]')?.focus();return;}
   if(!tabs.includes(active as HTMLElement)||(!event.shiftKey&&active===last)||(event.shiftKey&&active===first)){event.preventDefault();(event.shiftKey?last:first).focus();}
  };document.addEventListener('keydown',cycle,true);
  return()=>{document.removeEventListener('keydown',cycle,true);if(dialog.open)dialog.close();if(previous instanceof HTMLElement&&previous.isConnected)previous.focus();};},[]);
 return <dialog ref={ref} className={`crx-modal crx-modal-${size}`} aria-labelledby={labelledBy} onCancel={e=>{e.preventDefault();onDismiss();}}>{children}</dialog>;
}
