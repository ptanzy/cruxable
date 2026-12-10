import {observe} from '@cruxable/learning-foundations/composition';
import {transition} from './session';
import type {Session,SessionAction} from './session';
import type {EvidenceDraft} from '../learner/evidence-draft';
export function dispatchNumberBuilderEvidence(session:Session,action:SessionAction):{session:Session;evidence?:EvidenceDraft}{
    const next=transition(session,action);
    if(next===session||session.phase!=='playing'||(action.type!=='check'&&action.type!=='hint'))return {session:next};
    const submitted=observe(session.game.snapshot.state);
    const outcome=action.type==='hint'?'hint':next.phase==='success'?'correct':'incorrect';
    const required=session.alternate?session.observations.find(x=>x.challenge===session.index+1&&x.attempt==='required'):undefined;
    const flags={hintExposed:next.attempt.assisted||!!required?.assisted,priorIncorrectFeedback:session.attempt.incorrectChecks>0||(required?.incorrectChecks??0)>0,priorCorrectFeedback:!!required};
    // Composition problem IDs are JSON tuples, not valid durable identifiers.
    // The session-scoped index is stable; required and alternate are distinct attempts.
    const challengeId=`number-builder-${session.index+1}${session.alternate?'-alternate':''}`;
    return {session:next,evidence:{challengeId,skill:'math.number.compose',outcome,assisted:flags.hintExposed||flags.priorIncorrectFeedback||flags.priorCorrectFeedback,challengeCompleted:outcome==='correct'&&!session.alternate,observation:{kind:'number-builder',problemId:session.attempt.problemId,attempt:session.alternate?'alternate':'required',target:submitted.target,quantity:{...submitted.quantity},total:submitted.total,differentComposition:next.attempt.differentComposition,...flags}}};
}
