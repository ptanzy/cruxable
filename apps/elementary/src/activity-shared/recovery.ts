import {boundedJson,exact,requireThat} from '../../../../packages/learner-data/src/contracts';
import {encodePracticeRecovery} from '@cruxable/learning-foundations/factory-build';
import type {ActivityCodec} from '../learner/codec';
import type {Activity} from '@cruxable/learning-foundations/runtime';
import type {State,Action} from '@cruxable/learning-foundations/factory-build';
type Game=Activity<State,Action,Readonly<{completed:number;count:number}>>;
type Output=Readonly<{order:number;values:readonly number[]}>;
export type PracticeView={game:Game;notice:string;outputs:readonly Output[];guide:'boy'|'girl'};
export function practiceCodec(create:(seed:number,recovery?:unknown)=>Game,randomSeed:()=>number):ActivityCodec<PracticeView>{return {
 fresh:()=>({game:create(randomSeed()),notice:'',outputs:[],guide:Math.random()<.5?'boy':'girl'}),
 encode:v=>({version:1,guide:v.guide,game:encodePracticeRecovery(v.game.snapshot.state),outputs:v.outputs}),
 restore(raw){boundedJson(raw);exact(raw,['version','guide','game','outputs']);const v=raw as {version:unknown;guide:unknown;game:unknown;outputs:unknown};requireThat(v.version===1&&(v.guide==='boy'||v.guide==='girl')&&Array.isArray(v.outputs)&&v.outputs.length<=2,'INVALID_PRESENTATION');
  const data=v.game as {config?:{seed?:unknown}};const seed=data?.config?.seed;requireThat(typeof seed==='number'&&Number.isInteger(seed)&&seed>=0&&seed<=0xffffffff,'INVALID_SEED');
  const game=create(seed,{phase:'active',state:v.game});const s=game.snapshot.state;const factory=s.problems[0]?.kind!=='make-ten';const count=factory?Math.min(2,s.completed):0;requireThat(v.outputs.length===count,'INVALID_OUTPUTS');
  const outputs:Output[]=v.outputs.map((rawOutput,i)=>{exact(rawOutput,['order','values']);const o=rawOutput as Output;const order=s.completed-count+i;const p=s.problems[order];requireThat(o.order===order&&Array.isArray(o.values)&&p,'INVALID_OUTPUT');if(p.kind==='factory-build')requireThat(o.values.length===1&&o.values[0]===p.target,'INVALID_OUTPUT');else if(p.kind==='factory-break')requireThat(o.values.length===2&&((o.values[0]===p.pair[0]&&o.values[1]===p.pair[1])||(o.values[1]===p.pair[0]&&o.values[0]===p.pair[1])),'INVALID_OUTPUT');else throw Error('INVALID_OUTPUT');return {order,values:[...o.values]};});
  return {game,notice:'',outputs,guide:v.guide};},
 finished:v=>v.game.snapshot.state.phase==='finished'
};}

import type {Completion,Evidence,Session} from '../../../../packages/learner-data/src/contracts';
import {checkFlags,checkOutcome,integer,numbers,proofObservation,same,subsetValues,sum,validateProof} from '../learner/backup-proof';
/** Validate exported evidence with the original generated problem, not with the
 * submitted outcome flag. This validates consistency, not authenticity. */
export function validatePracticeBackup(codec:ActivityCodec<PracticeView>,session:Session,events:readonly Evidence[],completions:readonly Completion[]){
 const view=codec.restore(session.snapshot),s=view.game.snapshot.state;
 const attempts=s.problems.slice(0,s.index+1).map((p,index)=>({id:p.id,index,required:true,correct:index<s.completed}));
 const history=validateProof(session,events,completions,attempts,codec.finished(view),(e,a,prior)=>{const p=s.problems[a.index]!;let o:Record<string,unknown>;
  if(p.kind==='factory-build'){o=proofObservation(e,['target','components','total']);requireThat(o.target===p.target&&numbers(o.components,1,10,20)&&subsetValues(o.components,p.values)&&o.total===sum(o.components)&&e.skill==='math.number.compose','INVALID_BUILD_EVIDENCE');checkOutcome(e,o.total===p.target);}
  else if(p.kind==='factory-break'){o=proofObservation(e,['sourceTotal','requestedPair','submittedPair']);requireThat(o.sourceTotal===p.target&&same(o.requestedPair,p.pair)&&e.skill==='math.number.decompose','INVALID_BREAK_EVIDENCE');const pair=o.submittedPair;requireThat(pair===null?e.outcome==='hint':numbers(pair,1,19,2)&&pair.length===2&&sum(pair)===p.target,'INVALID_SUBMITTED_PAIR');checkOutcome(e,Array.isArray(pair)&&(same(pair,p.pair)||same(pair,[p.pair[1],p.pair[0]])));}
  else{o=proofObservation(e,['given','added','total','target']);requireThat(o.given===p.given&&o.target===10&&integer(o.total,p.given,15)&&o.added===o.total-p.given&&e.skill==='math.number.make-ten','INVALID_TEN_EVIDENCE');checkOutcome(e,o.total===10);}
  checkFlags(e,o,prior);
 });
 for(const output of view.outputs){const problem=s.problems[output.order]!;if(problem.kind==='factory-break'){const checked=(history.get(problem.id)??[]).find(e=>e.outcome==='correct');requireThat(checked&&same((checked.observation as Record<string,unknown>).submittedPair,output.values),'INVALID_OUTPUT_HISTORY');}}
 for(const a of attempts){const obs=a.index===s.index?s.observation:s.observations[a.index]!;const list=history.get(a.id)??[];requireThat(obs.checks===Math.min(1000000,list.filter(e=>e.outcome!=='hint').length)&&obs.incorrect===Math.min(1000000,list.filter(e=>e.outcome==='incorrect').length)&&obs.assisted===list.some(e=>e.outcome==='hint'),'INVALID_ATTEMPT_COUNTERS');}
}
