import type {ActivityId} from '../../../../packages/learner-data/src/contracts';
/** Tab-local selection hint only: never a credential or an authorization grant. */
const key='cruxable.wu06.selected-learner';
const lockedKey='cruxable.wu06.learner-locked';
export const accessSignalKey='cruxable.wu06.access-change';
export function rememberedLocked(){try{return sessionStorage.getItem(lockedKey)==='yes';}catch{return true;}}
/** Cross-tab invalidation signal contains no identity, PIN or educational data. */
export function signalAccessChange(){try{localStorage.setItem(accessSignalKey,crypto.randomUUID());}catch{/* grant checks still apply */}}
export function rememberedLearner():string|null {try{const id=sessionStorage.getItem(key);return id&&/^[a-zA-Z0-9_.:-]{1,100}$/.test(id)?id:null;}catch{return null;}}
export function rememberLearner(id:string|null,locked=false){try{if(id){sessionStorage.setItem(key,id);if(locked)sessionStorage.setItem(lockedKey,'yes');else sessionStorage.removeItem(lockedKey);}else{sessionStorage.removeItem(key);sessionStorage.removeItem(lockedKey);}}catch{/* storage unavailable: no persistence */}}
export type LaunchIntent={activity:ActivityId;learnerId:string;kind:'continue'|'new'|'restore';expected?:{id:string;revision:number}};

// Only a discovery hint: never an identity or credential. Existing r03 management actions already set the signal.
const guestKey='cruxable.wu06.explicit-guest';
export function hasReturningDeviceHint(){try{return !!localStorage.getItem(accessSignalKey)&&sessionStorage.getItem(guestKey)!=='yes';}catch{return false;}}
export function rememberGuestChoice(){try{sessionStorage.setItem(guestKey,'yes');}catch{/* optional hint */}}
export function clearGuestChoice(){try{sessionStorage.removeItem(guestKey);}catch{/* optional hint */}}
