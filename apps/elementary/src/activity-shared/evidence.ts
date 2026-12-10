import type {State, Action} from '@cruxable/learning-foundations/factory-build';
import type {Activity} from '@cruxable/learning-foundations/runtime';
import {groupTotal} from '@cruxable/learning-foundations/number-groups';
import {makeTenTotal} from '@cruxable/learning-foundations/make-ten';
import type {EvidenceDraft} from '../learner/evidence-draft';
type Game=Activity<State,Action,Readonly<{completed:number;count:number}>>;
/** Dispatch once, deriving correctness from the trusted transition and submitted
 * board before the machine consumes it. No observations for ordinary moves. */
export function dispatchPracticeEvidence(game:Game,action:Action){
    const result=game.dispatch({type:'action',action});
    if(!result.ok)return {result};
    if(action.type!=='check'&&action.type!=='hint')return {result};
    const before=game.snapshot.state,after=result.value.snapshot.state;
    const p=before.problems[before.index]!,b=before.board;
    const outcome=action.type==='hint'?'hint':after.completed>before.completed?'correct':'incorrect';
    const flags={hintExposed:after.observation.assisted,priorIncorrectFeedback:before.observation.incorrect>0};
    const common={challengeId:p.id,outcome,assisted:flags.hintExposed||flags.priorIncorrectFeedback,challengeCompleted:outcome==='correct'} as const;
    let evidence:EvidenceDraft;
    if(p.kind==='factory-build'&&b.kind===p.kind){evidence={...common,skill:'math.number.compose',observation:{kind:p.kind,target:p.target,components:b.assembly.loaded.map(x=>x.value),total:groupTotal(b.assembly.loaded),...flags}};}
    else if(p.kind==='factory-break'&&b.kind===p.kind){evidence={...common,skill:'math.number.decompose',observation:{kind:p.kind,sourceTotal:p.target,requestedPair:[...p.pair],submittedPair:b.boundary===null?null:[b.boundary,p.target-b.boundary],...flags}};}
    else if(p.kind==='make-ten'&&b.kind===p.kind){const total=makeTenTotal(b.frame);evidence={...common,skill:'math.number.make-ten',observation:{kind:p.kind,given:p.given,added:total-p.given,total,target:10,...flags}};}
    else throw new Error('INVALID_ACTIVITY_STATE');
    return {result,evidence};
}
