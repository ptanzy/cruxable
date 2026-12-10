import {boundedJson,exact,requireThat} from '../../../../packages/learner-data/src/contracts';
import {encodeAdventureRecovery} from '@cruxable/learning-foundations/number-jump';
import type {ActivityCodec} from '../learner/codec';
import type {Activity} from '@cruxable/learning-foundations/runtime';
import type {State,Action} from '@cruxable/learning-foundations/number-jump';
type Game=Activity<State,Action,Readonly<{completed:number;count:number}>>;
export type AdventureView={game:Game;notice:string;reset:number;guide:'boy'|'girl'};
export function adventureCodec(create:(seed:number,recovery?:unknown)=>Game,randomSeed:()=>number):ActivityCodec<AdventureView>{return {
 fresh:()=>({game:create(randomSeed()),notice:'',reset:0,guide:Math.random()<.5?'boy':'girl'}),
 encode:v=>({version:1,guide:v.guide,game:encodeAdventureRecovery(v.game.snapshot.state)}),
 restore(raw){boundedJson(raw);exact(raw,['version','guide','game']);const v=raw as {version:unknown;guide:unknown;game:unknown};requireThat(v.version===1&&(v.guide==='boy'||v.guide==='girl'),'INVALID_PRESENTATION');const data=v.game as {config?:{seed?:unknown}};const seed=data?.config?.seed;requireThat(typeof seed==='number'&&Number.isInteger(seed)&&seed>=0&&seed<=0xffffffff,'INVALID_SEED');return {game:create(seed,{phase:'active',state:v.game}),notice:'',reset:0,guide:v.guide};},
 finished:v=>v.game.snapshot.state.phase==='finished'
};}

import type {Completion,Evidence,Session} from '../../../../packages/learner-data/src/contracts';
import {checkFlags,checkOutcome,integer,numbers,proofObservation,same,subsetValues,sum,validateProof} from '../learner/backup-proof';
export function validateAdventureBackup(codec:ActivityCodec<AdventureView>,session:Session,events:readonly Evidence[],completions:readonly Completion[]){
 const view=codec.restore(session.snapshot),s=view.game.snapshot.state;
 const attempts=s.problems.slice(0,s.index+1).map((p,index)=>({id:p.id,index,required:true,correct:index<s.completed}));
 const history=validateProof(session,events,completions,attempts,codec.finished(view),(e,a,prior)=>{const p=s.problems[a.index]!;let o:Record<string,unknown>;
  if(p.kind==='number-jump'&&'jumpSizes'in s.config){o=proofObservation(e,['mode','start','target','requiredDisplacement','submittedEnd','submittedDistance','signedJumps','trailStart','trailMayBeTruncated']);const jumps=o.signedJumps;requireThat(o.mode===p.mode&&o.start===p.start&&o.target===p.goal&&o.requiredDisplacement===p.goal-p.start&&integer(o.submittedEnd,s.config.min,s.config.max)&&integer(o.trailStart,s.config.min,s.config.max)&&numbers(jumps,-5,5,64)&&typeof o.trailMayBeTruncated==='boolean'&&o.trailMayBeTruncated===(jumps.length===64)&&(o.trailMayBeTruncated||o.trailStart===p.start)&&(o.submittedDistance===null||p.mode==='distance'&&integer(o.submittedDistance,0,20))&&e.skill==='math.number.line','INVALID_JUMP_EVIDENCE');let end=o.trailStart;for(const delta of jumps){requireThat(s.config.jumpSizes.includes(Math.abs(delta))&&s.config.directions.includes(delta>0?'forward':'backward'),'INVALID_JUMP');end+=delta;requireThat(integer(end,s.config.min,s.config.max),'INVALID_JUMP');}requireThat(end===o.submittedEnd,'INVALID_JUMP_END');checkOutcome(e,end===p.goal&&(p.mode!=='distance'||o.submittedDistance===Math.abs(p.goal-p.start)));}
  else if(p.kind==='balance-it'){o=proofObservation(e,['mode','editableSide','fixedSideGroups','editableSideGroups','left','right','comparison']);const fixed=p.given.filter(w=>w.fixed&&w.location!==p.editable).map(w=>w.value),onEditable=p.given.filter(w=>w.fixed&&w.location===p.editable).map(w=>w.value),available=p.given.filter(w=>!w.fixed).map(w=>w.value);const actual=o.editableSideGroups;requireThat(o.mode===p.mode&&o.editableSide===p.editable&&same(o.fixedSideGroups,fixed)&&numbers(actual,1,10,60)&&subsetValues(onEditable,actual)&&subsetValues(actual,[...onEditable,...available])&&e.skill==='math.number.equality','INVALID_BALANCE_EVIDENCE');const l=p.editable==='left'?sum(actual):sum(fixed),r=p.editable==='right'?sum(actual):sum(fixed);requireThat(l<=20&&r<=20&&o.left===l&&o.right===r&&o.comparison===Math.sign(l-r),'INVALID_BALANCE_TOTAL');checkOutcome(e,l===r);}
  else if(p.kind==='number-explorer'){o=proofObservation(e,['mode','values','submitted','direction','gap','step']);const submitted=o.submitted;const skill=p.mode==='comparison'?'math.number.compare':p.mode==='ordering'?'math.number.order':'math.number.sequence';requireThat(o.mode===p.mode&&same(o.values,p.values)&&o.direction===(p.mode==='sequence'?null:p.direction)&&o.gap===(p.mode==='sequence'?p.gap:null)&&o.step===(p.mode==='sequence'?p.step:null)&&e.skill===skill&&numbers(submitted,0,20,p.mode==='ordering'?p.values.length:1)&&new Set(submitted).size===submitted.length&&submitted.every(n=>(p.mode==='sequence'?p.choices:p.values).includes(n)),'INVALID_EXPLORER_EVIDENCE');const expected=p.mode==='ordering'?[...p.values].sort((a,b)=>p.direction==='ascending'?a-b:b-a):[p.mode==='sequence'?p.values[p.gap]!:p.direction==='ascending'?Math.min(...p.values):Math.max(...p.values)];checkOutcome(e,same(submitted,expected));}
  else throw Error('INVALID_ACTIVITY');checkFlags(e,o,prior);
 });
 const list=history.get(s.problems[s.index]!.id)??[];requireThat(s.checks===Math.min(1000000,list.filter(e=>e.outcome!=='hint').length)&&s.assisted===list.some(e=>e.outcome==='hint'),'INVALID_ATTEMPT_COUNTERS');
}
