import {requireThat} from '../../../../packages/learner-data/src/contracts';
import type {Completion,Evidence,Session} from '../../../../packages/learner-data/src/contracts';
import {validateQuantity,total} from '@cruxable/learning-foundations/quantity';
import {createSession} from './session';
import {restoreNumberBuilderSession} from './recovery';
import {checkOutcome,proofObservation,same,validateProof} from '../learner/backup-proof';
import type {AttemptProof} from '../learner/backup-proof';
export function validateNumberBuilderBackup(session:Session,events:readonly Evidence[],completions:readonly Completion[]){
 const s=restoreNumberBuilderSession(session.snapshot);const attempts:AttemptProof[]=[];
 for(let i=0;i<=s.index;i++){attempts.push({id:`number-builder-${i+1}`,required:true,index:i*2,correct:i<s.completed});if(s.observations.some(o=>o.challenge===i+1&&o.attempt==='alternate')||i===s.index&&s.alternate)attempts.push({id:`number-builder-${i+1}-alternate`,required:false,index:i*2+1,correct:s.observations.some(o=>o.challenge===i+1&&o.attempt==='alternate'&&o.disposition==='correct')});}
 const history=validateProof(session,events,completions,attempts,s.phase==='finished',(e,a,prior)=>{
  const index=Math.floor(a.index/2),base=createSession((s.seed+Math.imul(index,2654435761))>>>0,s.count,0);const o=proofObservation(e,['problemId','attempt','target','quantity','total','differentComposition'],['priorCorrectFeedback']);const q=validateQuantity(o.quantity,base.game.snapshot.state.problem.constraints);requireThat(q.ok&&o.problemId===base.attempt.problemId&&o.target===base.attempt.target&&o.attempt===(a.required?'required':'alternate')&&o.total===total(q.value)&&e.skill==='math.number.compose','INVALID_COMPOSITION_EVIDENCE');checkOutcome(e,o.total===o.target);
  const original=s.observations.find(o=>o.challenge===index+1&&o.attempt==='required');const inherited=a.required?undefined:original;requireThat(a.required||inherited,'INVALID_ALTERNATE');const hint=e.outcome==='hint'||prior.some(e=>e.outcome==='hint')||!!inherited?.assisted,incorrect=prior.some(e=>e.outcome==='incorrect')||(inherited?.incorrectChecks??0)>0;
  requireThat(o.hintExposed===hint&&o.priorIncorrectFeedback===incorrect&&o.priorCorrectFeedback===!a.required&&e.assisted===(hint||incorrect||!a.required),'INVALID_ASSISTANCE');requireThat(o.differentComposition===(e.outcome==='correct'&&inherited?!same(q.value,inherited.quantity):null),'INVALID_COMPOSITION_VARIATION');
 });
 for(const a of attempts){const index=Math.floor(a.index/2);const obs=s.observations.find(o=>o.challenge===index+1&&o.attempt===(a.required?'required':'alternate'))??s.attempt;const list=history.get(a.id)??[];requireThat(obs.checks===list.filter(e=>e.outcome!=='hint').length&&obs.incorrectChecks===list.filter(e=>e.outcome==='incorrect').length&&obs.assisted===list.some(e=>e.outcome==='hint'),'INVALID_ATTEMPT_COUNTERS');}
}
