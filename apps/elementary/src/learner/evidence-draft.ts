import type {Json} from '../../../../packages/learner-data/src/contracts';
/** An observation from a checked activity transition, not a DOM event.
 * Persistence assigns learner/session IDs, the operation identity and ordinal. */
export type EvidenceDraft = Readonly<{
    challengeId:string;
    skill:string;
    outcome:'correct'|'incorrect'|'hint';
    assisted:boolean;
    challengeCompleted:boolean;
    observation:Json;
}>;

import {boundedJson,checkEvidence,checkCompletion,requireThat} from '../../../../packages/learner-data/src/contracts';
import type {Session,Completion,Evidence} from '../../../../packages/learner-data/src/contracts';
import type {Checkpoint} from './session-save';
/** Called by trusted activity adapters after a settled transition; never by raw UI events.
 * A registered session provides the IDs. Guest activities never call this function. */
export function learningCheckpoint(session:Session,snapshot:unknown,finished:boolean,draft?:EvidenceDraft):Checkpoint{
    boundedJson(snapshot);requireThat(session.status==='active','INVALID_SESSION');
    const next:Session={...session,snapshot,revision:session.revision+1,status:finished?'completed':'active'};
    const checkpoint:Checkpoint={snapshot,status:finished?'completed':'active'};const completions:Completion[]=[];
    const completion=(scope:Completion['scope'],challengeId:string):Completion=>({id:crypto.randomUUID(),learnerId:session.learnerId,sessionId:session.id,scope,challengeId});
    if(draft){
        requireThat(!draft.challengeCompleted||draft.outcome==='correct','INVALID_COMPLETION');
        const evidence:Evidence={id:crypto.randomUUID(),versions:session.versions,learnerId:session.learnerId,sessionId:session.id,activity:session.activity,skill:draft.skill,challengeId:draft.challengeId,ordinal:next.revision,outcome:draft.outcome,assisted:draft.assisted,observation:draft.observation,created:Date.now()};
        checkEvidence(evidence,next);checkpoint.evidence=evidence;
        if(draft.challengeCompleted)completions.push(completion('challenge',draft.challengeId));
    }
    if(finished)completions.push(completion('activity','activity'));
    for(const c of completions)checkCompletion(c,next);
    if(completions.length)checkpoint.completions=completions;
    return checkpoint;
}
