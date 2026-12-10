import {exact,requireThat,sameVersions} from '../../../../packages/learner-data/src/contracts';
import type {Completion,Evidence,Session} from '../../../../packages/learner-data/src/contracts';
import {checkpointVersions} from './versions';
export type AttemptProof={id:string;required:boolean;index:number;correct:boolean};
export const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
export const integer=(v:unknown,min:number,max:number):v is number=>typeof v==='number'&&Number.isInteger(v)&&v>=min&&v<=max;
export function numbers(v:unknown,min:number,max:number,length:number):v is number[]{return Array.isArray(v)&&v.length<=length&&v.every(n=>integer(n,min,max));}
export const sum=(v:readonly number[])=>v.reduce((a,b)=>a+b,0);
export function subsetValues(v:readonly number[],available:readonly number[]){const remaining=[...available];return v.every(n=>{const i=remaining.indexOf(n);if(i<0)return false;remaining.splice(i,1);return true;});}
export function proofObservation(e:Evidence,keys:readonly string[],extraFlags:readonly string[]=[]):Record<string,unknown>{const all=['kind',...keys,'hintExposed','priorIncorrectFeedback',...extraFlags];exact(e.observation,all);const o=e.observation as Record<string,unknown>;requireThat(o.hintExposed===true||o.hintExposed===false,'INVALID_HINT_FLAG');requireThat(o.priorIncorrectFeedback===true||o.priorIncorrectFeedback===false,'INVALID_FEEDBACK_FLAG');requireThat(o.kind===e.activity,'INVALID_OBSERVATION_KIND');return o;}
export function checkOutcome(e:Evidence,correct:boolean){requireThat(e.outcome==='hint'||(e.outcome==='correct')===correct,'INVALID_OBSERVATION_OUTCOME');}
/** Each observation is checked against the generated problem, and its ordinal,
 * assistance and completion consistency are checked against the session history. */
export function validateProof(s:Session,events:readonly Evidence[],completions:readonly Completion[],attempts:readonly AttemptProof[],finished:boolean,check:(event:Evidence,attempt:AttemptProof,prior:readonly Evidence[])=>void){
 requireThat(sameVersions(s.versions,checkpointVersions(s.activity))&&((s.status==='completed')===finished),'INVALID_SESSION_VERSION_OR_STATUS');
 const history=new Map<string,Evidence[]>();let last=-1;const byId=new Map(attempts.map(a=>[a.id,a]));
 for(const event of events){const a=byId.get(event.challengeId);requireThat(a&&a.index>=last,'INVALID_ATTEMPT_ORDER');last=a.index;const prior=history.get(a.id)??[];requireThat(!prior.some(e=>e.outcome==='correct'),'EVENT_AFTER_COMPLETION');check(event,a,prior);prior.push(event);history.set(a.id,prior);}
 const challengeIds=new Set(completions.filter(c=>c.scope==='challenge').map(c=>c.challengeId));
 for(const attempt of attempts){const correct=(history.get(attempt.id)??[]).some(e=>e.outcome==='correct');requireThat(correct===attempt.correct,'MISSING_OR_EXTRA_CORRECT_EVIDENCE');requireThat(challengeIds.has(attempt.id)===(attempt.correct&&attempt.required),'MISSING_OR_EXTRA_CHALLENGE_COMPLETION');challengeIds.delete(attempt.id);}
 requireThat(challengeIds.size===0,'UNKNOWN_COMPLETION');
 return history;
}
export function checkFlags(e:Evidence,o:Record<string,unknown>,prior:readonly Evidence[]){const hint=e.outcome==='hint'||prior.some(p=>p.outcome==='hint'),incorrect=prior.some(p=>p.outcome==='incorrect');requireThat(o.hintExposed===hint&&o.priorIncorrectFeedback===incorrect&&e.assisted===(hint||incorrect),'INVALID_ASSISTANCE');}
