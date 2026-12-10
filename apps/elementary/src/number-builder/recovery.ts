import {createNumberBuilderComposition,encodeNumberBuilderRecovery,observe,syntheticEnvelope} from '@cruxable/learning-foundations/composition';
import {validateQuantity,total} from '@cruxable/learning-foundations/quantity';
import type {Quantity} from '@cruxable/learning-foundations/quantity';
import {createSession} from './session';
import type {Session,AttemptObservation,Guide} from './session';
import {boundedJson,exact,requireThat} from '../../../../packages/learner-data/src/contracts';
import type {Json} from '../../../../packages/learner-data/src/contracts';
const definition=Object.freeze({...syntheticEnvelope,contentId:'crx.math.number-builder.synthetic',activityId:'crx.math.number-builder'});
const seedAt=(seed:number,index:number)=>(seed+Math.imul(index,2654435761))>>>0;
const isCount=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0;
const object=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const sameQuantity=(a:Quantity,b:Quantity)=>a.ones===b.ones&&a.fives===b.fives&&a.tens===b.tens;
const same=(a:unknown,b:unknown):boolean=>{if(a===b)return true;if(Array.isArray(a)&&Array.isArray(b))return a.length===b.length&&a.every((x,i)=>same(x,b[i]));if(object(a)&&object(b))return Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>Object.hasOwn(b,k)&&same(a[k],b[k]));return false;};
export function encodeNumberBuilderSession(s:Session):Json {
 const value={version:1,seed:s.seed,count:s.count,index:s.index,guide:s.guide,completed:s.completed,alternate:s.alternate,alternateUsed:s.alternateUsed,original:s.original,observations:s.observations,attempt:s.attempt,phase:s.phase,game:{phase:s.game.snapshot.phase,state:encodeNumberBuilderRecovery(s.game.snapshot.state)}};
 const copy:unknown=structuredClone(value);boundedJson(copy);return copy;
}
function decodeAttempt(v:unknown,index:number,expected:Session,alternate:boolean,original:Quantity|null):AttemptObservation{
 exact(v,['challenge','attempt','problemId','target','support','disposition','assisted','checks','incorrectChecks','resets','quantity','observedTotal','differentComposition']);requireThat(object(v),'INVALID_ATTEMPT');
 const o=observe(expected.game.snapshot.state),q=validateQuantity(v.quantity,expected.game.snapshot.state.problem.constraints);
 requireThat(q.ok&&v.challenge===index+1&&v.attempt===(alternate?'alternate':'required')&&v.problemId===expected.attempt.problemId&&v.target===o.target&&v.support==='running-total'&&['open','correct','skipped'].includes(v.disposition as string)&&typeof v.assisted==='boolean'&&isCount(v.checks)&&isCount(v.incorrectChecks)&&isCount(v.resets)&&v.incorrectChecks<=v.checks&&v.observedTotal===total(q.value),'INVALID_ATTEMPT');
 const disposition=v.disposition as AttemptObservation['disposition'];const correct=disposition==='correct';
 requireThat(correct?(v.checks>=1&&v.incorrectChecks===v.checks-1&&total(q.value)===o.target):v.checks===v.incorrectChecks,'INVALID_ATTEMPT');
 requireThat(disposition!=='skipped'||alternate,'INVALID_ATTEMPT');
 const differentComposition=correct&&alternate&&original?!sameQuantity(q.value,original):null;requireThat(v.differentComposition===differentComposition,'INVALID_ATTEMPT');
 return Object.freeze({challenge:index+1,attempt:alternate?'alternate':'required',problemId:expected.attempt.problemId,target:o.target,support:'running-total',disposition,assisted:v.assisted,checks:v.checks,incorrectChecks:v.incorrectChecks,resets:v.resets,quantity:q.value,observedTotal:total(q.value),differentComposition});
}
/** Semantic recovery does not dispatch existing checks, generate evidence, or call UI callbacks. */
export function restoreNumberBuilderSession(input:unknown):Session{
 boundedJson(input);exact(input,['version','seed','count','index','guide','completed','alternate','alternateUsed','original','observations','attempt','phase','game']);requireThat(object(input),'INVALID_SNAPSHOT');
 const v=input;requireThat(v.version===1&&isCount(v.seed)&&v.seed<=0xffffffff&&isCount(v.count)&&v.count>=1&&v.count<=20&&isCount(v.index)&&v.index<v.count&&isCount(v.completed)&&v.completed<=v.count&&(v.guide==='boy'||v.guide==='girl')&&typeof v.alternate==='boolean'&&v.alternateUsed===v.alternate&&Array.isArray(v.observations)&&v.observations.length<=v.count*2&&['playing','success','finished'].includes(v.phase as string),'INVALID_SNAPSHOT');
 const guide:Guide=v.guide,phase=v.phase as Session['phase'];const initial=createSession(v.seed,v.count,guide==='boy'?0:0.75);
 const expected=(index:number)=>createSession(seedAt(v.seed as number,index),v.count,guide==='boy'?0:0.75);
 let required=0;const observations:AttemptObservation[]=[];let lastRequired:AttemptObservation|undefined;let currentRequired:AttemptObservation|undefined;let currentAlternate:AttemptObservation|undefined;
 for(const raw of v.observations){requireThat(object(raw),'INVALID_ATTEMPT');const isAlternate=raw.attempt==='alternate';const index=isAlternate?required-1:required;requireThat(index>=0&&index<=v.index&&(!isAlternate||observations.at(-1)?.attempt==='required'),'INVALID_ATTEMPT_ORDER');
  const decoded=decodeAttempt(raw,index,expected(index),isAlternate,lastRequired?.quantity??null);requireThat(isAlternate?decoded.disposition!=='open':decoded.disposition==='correct','INVALID_ATTEMPT_ORDER');observations.push(decoded);
  if(!isAlternate){required++;lastRequired=decoded;if(index===v.index)currentRequired=decoded;}else if(index===v.index)currentAlternate=decoded;
 }
 requireThat(required===v.completed&&v.completed===v.index+(phase==='playing'&&!v.alternate?0:1)&& (phase!=='finished'||v.completed===v.count)&&(!v.alternate||!!currentRequired)&&(!currentAlternate||v.alternate),'INVALID_PROGRESS');
 const original=currentRequired?.quantity??null;requireThat(same(v.original,original),'INVALID_ORIGINAL');
 const attempt=decodeAttempt(v.attempt,v.index,expected(v.index),v.alternate,original);
 if(phase==='playing'){requireThat(attempt.disposition==='open'&&!currentAlternate,'INVALID_ATTEMPT');}
 else if(v.alternate&&currentAlternate?.disposition==='skipped'){requireThat(phase==='finished'&&attempt.disposition==='open'&&same({...attempt,disposition:'skipped'},currentAlternate),'INVALID_ATTEMPT');}
 else requireThat(attempt.disposition==='correct'&&same(attempt,v.alternate?currentAlternate:currentRequired),'INVALID_ATTEMPT');
 const game=createNumberBuilderComposition(definition,seedAt(v.seed,v.index),v.game);requireThat(game.ok,'INVALID_GAME');
 const expectedGamePhase=attempt.disposition==='correct'?'completed':'active';requireThat(game.value.snapshot.phase===expectedGamePhase&&sameQuantity(observe(game.value.snapshot.state).quantity,attempt.quantity),'INVALID_GAME');
 return Object.freeze({...initial,index:v.index,completed:v.completed,guide,alternate:v.alternate,alternateUsed:v.alternate,original,observations:Object.freeze(observations),attempt,outcome:v.completed===v.count?Object.freeze({requiredCompleted:v.completed,requiredCount:v.count}):null,game:game.value,phase,pose:phase==='playing'?'presenting':'celebrating',message:phase==='finished'?`You made all ${v.count} numbers!`:phase==='success'?`You made ${attempt.target}!`:'Continue making the number.',flavor:phase==='playing'?'KEEP ON COOKING!':'LET’S GO!'});
}
