import {useRef} from 'react';
/** Pointer play should not scroll to a distant heading on routine transitions.
 * Keyboard navigation and intentional completion/replay reveal the focused heading minimally. */
export function useActivityFocus(){
 const keyboard=useRef(false);
 const events={onPointerDownCapture:()=>{keyboard.current=false;},onKeyDownCapture:()=>{keyboard.current=true;}};
 function handoff(node:HTMLElement|null,deliberate=false){if(!node)return;node.focus({preventScroll:true});if(keyboard.current||deliberate){const b=node.getBoundingClientRect();if(b.top<0||b.bottom>window.innerHeight)node.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});}}
 return {events,handoff};
}
