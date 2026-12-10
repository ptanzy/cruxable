import type {State, Action} from '@cruxable/learning-foundations/number-jump';
import type {Activity} from '@cruxable/learning-foundations/runtime';
import {panTotal} from '@cruxable/learning-foundations/equality';
import type {EvidenceDraft} from '../learner/evidence-draft';
type Game=Activity<State,Action,Readonly<{completed:number;count:number}>>;
export function dispatchAdventureEvidence(game:Game,action:Action){
    const result=game.dispatch({type:'action',action});
    if(!result.ok)return {result};
    if(action.type!=='check'&&action.type!=='hint')return {result};
    const before=game.snapshot.state,after=result.value.snapshot.state;
    const p=before.problems[before.index]!,b=before.board;
    const outcome=action.type==='hint'?'hint':after.completed>before.completed?'correct':'incorrect';
    // Every accepted check before success was incorrect; reset and undo preserve checks.
    const flags={hintExposed:after.assisted,priorIncorrectFeedback:before.checks>0};
    const common={challengeId:p.id,outcome,assisted:flags.hintExposed||flags.priorIncorrectFeedback,challengeCompleted:outcome==='correct'} as const;
    let evidence:EvidenceDraft;
    if(p.kind==='number-jump'&&b.kind===p.kind){const trail=b.line.trail;const signedJumps=trail.slice(1).map((n,i)=>n-trail[i]!);evidence={...common,skill:'math.number.line',observation:{kind:p.kind,mode:p.mode,start:p.start,target:p.goal,requiredDisplacement:p.goal-p.start,submittedEnd:b.line.position,submittedDistance:b.answer,signedJumps,trailStart:trail[0]!,trailMayBeTruncated:trail.length===65,...flags}};}
    else if(p.kind==='balance-it'&&b.kind===p.kind){const pieces=b.balance.pieces;const fixedSide=p.editable==='left'?'right':'left';const left=panTotal(b.balance,'left'),right=panTotal(b.balance,'right');evidence={...common,skill:'math.number.equality',observation:{kind:p.kind,mode:p.mode,editableSide:p.editable,fixedSideGroups:pieces.filter(x=>x.location===fixedSide).map(x=>x.value),editableSideGroups:pieces.filter(x=>x.location===p.editable).map(x=>x.value),left,right,comparison:Math.sign(left-right),...flags}};}
    else if(p.kind==='number-explorer'&&b.kind===p.kind){const skill=p.mode==='comparison'?'math.number.compare':p.mode==='ordering'?'math.number.order':'math.number.sequence';evidence={...common,skill,observation:{kind:p.kind,mode:p.mode,values:[...p.values],submitted:[...b.answer],direction:p.mode==='sequence'?null:p.direction,gap:p.mode==='sequence'?p.gap:null,step:p.mode==='sequence'?p.step:null,...flags}};}
    else throw new Error('INVALID_ACTIVITY_STATE');
    return {result,evidence};
}
