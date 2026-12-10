import {makeBackup,readBackup} from '../../packages/learner-data/src/backup';
import type {LearnerBackup,SemanticBackupValidator} from '../../packages/learner-data/src/backup';
import type {ActivityId,Change,Session} from '../../packages/learner-data/src/contracts';
import {boundedJson} from '../../packages/learner-data/src/contracts';
import {learningCheckpoint} from '../../apps/elementary/src/learner/evidence-draft';
import type {EvidenceDraft} from '../../apps/elementary/src/learner/evidence-draft';
import type {ActivityCodec} from '../../apps/elementary/src/learner/codec';
import {SessionSave} from '../../apps/elementary/src/learner/session-save';
import {checkpointVersions} from '../../apps/elementary/src/learner/versions';
import {practiceCodec,validatePracticeBackup} from '../../apps/elementary/src/activity-shared/recovery';
import type {PracticeView} from '../../apps/elementary/src/activity-shared/recovery';
import {adventureCodec,validateAdventureBackup} from '../../apps/elementary/src/adventure-shared/recovery';
import type {AdventureView} from '../../apps/elementary/src/adventure-shared/recovery';
import {dispatchPracticeEvidence} from '../../apps/elementary/src/activity-shared/evidence';
import {dispatchAdventureEvidence} from '../../apps/elementary/src/adventure-shared/evidence';
import {dispatchNumberBuilderEvidence} from '../../apps/elementary/src/number-builder/evidence';
import {createSession} from '../../apps/elementary/src/number-builder/session';
import type {SessionAction} from '../../apps/elementary/src/number-builder/session';
import {encodeNumberBuilderSession,restoreNumberBuilderSession} from '../../apps/elementary/src/number-builder/recovery';
import {validateNumberBuilderBackup} from '../../apps/elementary/src/number-builder/backup-proof';
import {createFactoryBuild,defaultFactoryBuildConfig,factoryBuildDefinition} from '@cruxable/learning-foundations/factory-build';
import type {Action as PracticeAction} from '@cruxable/learning-foundations/factory-build';
import {createFactoryBreak,defaultFactoryBreakConfig,factoryBreakDefinition} from '@cruxable/learning-foundations/factory-break';
import {createMakeTen,defaultMakeTenConfig,makeTenDefinition} from '@cruxable/learning-foundations/make-ten';
import {createNumberJump,defaultNumberJumpConfig,numberJumpDefinition} from '@cruxable/learning-foundations/number-jump';
import type {Action as AdventureAction} from '@cruxable/learning-foundations/number-jump';
import {createBalanceIt,defaultBalanceItConfig,balanceItDefinition} from '@cruxable/learning-foundations/balance-it';
import {createNumberExplorer,defaultNumberExplorerConfig,numberExplorerDefinition} from '@cruxable/learning-foundations/number-explorer';
import type {Activity,Result} from '@cruxable/learning-foundations/runtime';
const get=<T>(r:Result<T>):T=>{if(!r.ok)throw Error(r.error.code+':'+r.error.path);return r.value;};
const assert=(v:unknown,m:string)=>{if(!v)throw Error(m);};
function start<S,A,O>(r:Result<Activity<S,A,O>>,restored:boolean){const game=get(r);return restored?game:get(game.dispatch({type:'start'}));}
function subset(values:readonly {id:number;value:number}[],target:number){let sums=new Map<number,number[]>([[0,[]]]);for(const v of values){const next=new Map(sums);for(const [n,ids] of sums)if(n+v.value<=target)next.set(n+v.value,[...ids,v.id]);sums=next;}const result=sums.get(target);if(!result)throw Error('No solution');return result;}
const profile={id:'learner-integrated',alias:'Synthetic explorer',level:'grade-1' as const,icon:'star' as const,created:1,updated:1};
async function rejects(f:()=>Promise<unknown>){try{await f();return false;}catch{return true;}}
async function run<T,A>(activity:ActivityId,codec:ActivityCodec<T>,step:(v:T,a:A)=>{value:T;evidence?:EvidenceDraft},actions:(v:T)=>A[],proof:SemanticBackupValidator){
 let value=codec.fresh();const snapshot=codec.encode(value);boundedJson(snapshot);let initial:Session={id:'session-'+activity,learnerId:profile.id,activity,revision:0,status:'active',snapshot,versions:checkpointVersions(activity)};
 const b:LearnerBackup={format:'cruxable-learner-backup',schemaVersion:1,profile,sessions:[],evidence:[],completions:[]};const saver=new SessionSave({async commit(_access,change:Change){assert(change.session.learnerId===profile.id&&change.expectedRevision===initial.revision,'captured identity and revision');initial=structuredClone(change.session);if(change.evidence)b.evidence.push(change.evidence);if(change.completions)b.completions.push(...change.completions);return change.session.revision;}},{learnerId:profile.id},initial);
 let total=0;while(!codec.finished(value)){for(const a of actions(value)){const next=step(value,a);const raw=codec.encode(next.value);assert(++total<1000,'bounded progression');if(JSON.stringify(raw)!==JSON.stringify(codec.encode(value))||next.evidence){assert(await saver.save(learningCheckpoint(saver.session(),raw,codec.finished(next.value),next.evidence)),'save acknowledged');}value=codec.restore(JSON.parse(JSON.stringify(raw)));assert(JSON.stringify(codec.encode(value))===JSON.stringify(raw),'restored envelope round trip');}}
 b.sessions=[saver.session()];assert(await saver.leave(),'leave completed');const envelope=await makeBackup(b);const restored=await readBackup(JSON.stringify(envelope),proof);assert(restored.sessions[0]?.status==='completed'&&restored.completions.filter(c=>c.scope==='activity').length===1&&restored.completions.filter(c=>c.scope==='challenge').length===5,'backup completion');
 const tampered=structuredClone(envelope);tampered.checksum='0'.repeat(64);assert(await rejects(()=>readBackup(JSON.stringify(tampered),proof)),'checksum rejected');
 const bad=structuredClone(b);const e=bad.evidence[0]!;e.observation={kind:'corrupt',privateSentinel:'not permitted'};const forged=await makeBackup(bad);assert(await rejects(()=>readBackup(JSON.stringify(forged),proof)),'semantic evidence rejected even with valid checksum');
 return `${activity}: ${total} settled transitions; ${b.evidence.length} evidence records; ${b.completions.length} completions; round trip and forged backup rejected`;
}
function practiceStep(old:PracticeView,a:PracticeAction){const {result,evidence}=dispatchPracticeEvidence(old.game,a);const game=get(result);const before=old.game.snapshot.state,after=game.snapshot.state;let outputs=old.outputs;if(after.completed>before.completed){const b=after.board;const values=b.kind==='factory-build'&&b.assembly.finished?[b.assembly.finished.value]:b.kind==='factory-break'&&b.parts?[...b.parts]:null;if(values)outputs=[...outputs,{order:after.index,values}].slice(-2);}return {value:{...old,game,outputs},...(evidence?{evidence}:{})};}
function practiceActions(v:PracticeView):PracticeAction[]{const s=v.game.snapshot.state,p=s.problems[s.index]!,b=s.board;if(s.phase==='success')return [{type:'next'}];if(p.kind==='factory-build'&&b.kind===p.kind)return [{type:'hint'},...subset(b.assembly.supply,p.target).map(id=>({type:'load' as const,id})),{type:'check'}];if(p.kind==='factory-break')return [{type:'hint'},{type:'boundary',id:p.pair[1]},{type:'check'}];if(p.kind==='make-ten')return [{type:'hint'},...Array.from({length:10-p.given},(_,i)=>({type:'fill' as const,id:p.given+i})),{type:'check'}];throw Error('unexpected practice state');}
function adventureStep(old:AdventureView,a:AdventureAction){const {result,evidence}=dispatchAdventureEvidence(old.game,a);return {value:{...old,game:get(result)},...(evidence?{evidence}:{})};}
function adventureActions(v:AdventureView):AdventureAction[]{const s=v.game.snapshot.state,p=s.problems[s.index]!;if(s.phase==='success')return [{type:'next'}];if(p.kind==='number-jump')return [{type:'hint'},...Array.from({length:Math.abs(p.goal-p.start)},()=>({type:'jump' as const,distance:1,direction:p.goal>p.start?'forward' as const:'backward' as const})),...(p.mode==='distance'?[{type:'answer' as const,value:Math.abs(p.goal-p.start)}]:[]),{type:'check'}];if(p.kind==='balance-it'){const fixed=p.given.filter(w=>w.fixed&&w.location===p.editable).reduce((n,w)=>n+w.value,0);return [{type:'hint'},...subset(p.given.filter(w=>!w.fixed),p.target-fixed).map(id=>({type:'move' as const,id,to:p.editable})),{type:'check'}];}const values=p.mode==='ordering'?[...p.values].sort((a,b)=>p.direction==='ascending'?a-b:b-a):[p.mode==='sequence'?p.values[p.gap]!:p.direction==='ascending'?Math.min(...p.values):Math.max(...p.values)];return [{type:'hint'},...values.map(value=>({type:'answer' as const,value})),{type:'check'}];}
export async function exerciseIntegrated(){const passed:string[]=[];
 const n={fresh:()=>createSession(1,5,0),encode:encodeNumberBuilderSession,restore:restoreNumberBuilderSession,finished:(s:ReturnType<typeof createSession>)=>s.phase==='finished'};
 passed.push(await run('number-builder',n,(v,a:SessionAction)=>{const r=dispatchNumberBuilderEvidence(v,a);return {value:r.session,...(r.evidence?{evidence:r.evidence}:{})};},(v):SessionAction[]=>v.phase==='success'?[{type:'next'}]:[{type:'hint'},...(v.attempt.target?[{type:'math' as const,action:{type:'add' as const,pile:'left' as const,denomination:1 as const,count:v.attempt.target}}]:[]),{type:'check'}],validateNumberBuilderBackup));
 const pc=[['factory-build',practiceCodec((seed,r)=>start(createFactoryBuild(factoryBuildDefinition(defaultFactoryBuildConfig(seed)),r),r!==undefined),()=>1)],['factory-break',practiceCodec((seed,r)=>start(createFactoryBreak(factoryBreakDefinition(defaultFactoryBreakConfig(seed)),r),r!==undefined),()=>1)],['make-ten',practiceCodec((seed,r)=>start(createMakeTen(makeTenDefinition(defaultMakeTenConfig(seed)),r),r!==undefined),()=>1)]] as const;
 for(const [id,codec] of pc)passed.push(await run(id,codec,practiceStep,practiceActions,(s,e,c)=>validatePracticeBackup(codec,s,e,c)));
 const ac=[['number-jump',adventureCodec((seed,r)=>start(createNumberJump(numberJumpDefinition(defaultNumberJumpConfig(seed)),r),r!==undefined),()=>1)],['balance-it',adventureCodec((seed,r)=>start(createBalanceIt(balanceItDefinition(defaultBalanceItConfig(seed)),r),r!==undefined),()=>1)],['number-explorer',adventureCodec((seed,r)=>start(createNumberExplorer(numberExplorerDefinition(defaultNumberExplorerConfig(seed)),r),r!==undefined),()=>1)]] as const;
 for(const [id,codec] of ac)passed.push(await run(id,codec,adventureStep,adventureActions,(s,e,c)=>validateAdventureBackup(codec,s,e,c)));
 return passed;}
