import {useEffect} from 'react';
import type {MathMode} from './routes';
// At most three non-sensitive coordinates, held only in this tab's JS lifetime.
const positions:Partial<Record<MathMode,number>>={};
export function useCatalogScroll(mode:MathMode,ready:boolean){
 useEffect(()=>{
  if(!ready)return;
  let frame=0,restored=false;
  const active=()=>window.location.hash===`#/math/${mode}`;
  const save=()=>{if(restored&&active())positions[mode]=Math.max(0,window.scrollY);};
  const restore=()=>{if(!active())return;const top=Math.min(positions[mode]??0,Math.max(0,document.documentElement.scrollHeight-window.innerHeight));window.scrollTo({top,behavior:'instant'});restored=true;save();};
  frame=window.requestAnimationFrame(restore);
  window.addEventListener('scroll',save,{passive:true});
  return()=>{window.cancelAnimationFrame(frame);window.removeEventListener('scroll',save);};
 },[mode,ready]);
}
