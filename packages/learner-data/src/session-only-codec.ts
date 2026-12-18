import {checkSession,checkCompletion} from './contracts';
import type {Session,Evidence,Completion} from './contracts';
import {isSessionOnly,isLessonSession,isToolSession,isExpandedSession,isQuestSession,lessonContent,toolContent,expandedFamily} from './session-only';
import {createStarterLesson,lessonDefinition,validateLessonConfig} from '../../learning-foundations/src/adapter/starter-lessons';
import type {StarterLessonId,LessonAction,LessonConfig} from '../../learning-foundations/src/adapter/starter-lessons';
import {createNumberLab,validateToolConfig} from '../../learning-foundations/src/adapter/number-lab';
import type {StarterToolId,WorkspaceAction,ToolConfig} from '../../learning-foundations/src/adapter/number-lab';
import type {Result} from '../../learning-foundations/src/runtime/index';
import {boundedJson,exact,requireThat,sameVersions} from './contracts';
import {sameRecoveryData as matches} from '../../learning-foundations/src/adapter/starter-lessons';
import {createExpandedPlay,defaultExpandedConfig,encodeExpandedRecovery,restoreExpandedPlay,validateExpandedConfig,validateExpandedTransition} from '../../learning-foundations/src/adapter/expanded-play';
import type {ExpandedActivity,ExpandedConfig,ExpandedFamily} from '../../learning-foundations/src/adapter/expanded-play';
import {createQuest,newQuestConfig,encodeQuestRecovery,restoreQuest,validateQuestConfig,validateQuestTransition} from '../../learning-foundations/src/adapter/number-quests';
import type {QuestActivity,QuestConfig,QuestFamily} from '../../learning-foundations/src/adapter/number-quests';
type ActivityCodec<T>={fresh:()=>T;encode:(value:T)=>unknown;restore:(raw:unknown)=>T;finished:(value:T)=>boolean};

function unwrap<T>(result:Result<T>):T {if(!result.ok)throw Error(result.error.code);return result.value;}
export type LessonActivity=ReturnType<typeof lessonCodec> extends ActivityCodec<infer T>?T:never;
export type ToolActivity=ReturnType<typeof toolCodec> extends ActivityCodec<infer T>?T:never;
/** Versioned ordinary session codec. No educational evidence projection. */
export function lessonCodec(contentId:StarterLessonId,varied=false){
 function configFor(raw:unknown):LessonConfig{const c=unwrap(validateLessonConfig(raw));requireThat(c.contentId===contentId,'INVALID_IDENTITY');return c;}
 const freshWithConfig=(config:LessonConfig)=>unwrap(unwrap(createStarterLesson(configFor(config))).dispatch({type:'start'}));
 const fresh=()=>freshWithConfig(varied?{contentId,contentVersion:2,seed:crypto.getRandomValues(new Uint32Array(1))[0]!}:{contentId,contentVersion:1});
 type T=ReturnType<typeof fresh>;
 return {fresh,freshWithConfig,encode(value:T){const {phase,state}=value.snapshot;boundedJson({phase,state});requireThat(phase==='active'||phase==='completed','INVALID_PHASE');configFor(state.config);return {phase,state};},
 restore(raw:unknown):T{boundedJson(raw);exact(raw,['phase','state']);requireThat(raw!==null&&typeof raw==='object'&&!Array.isArray(raw),'INVALID_SHAPE');const stateRaw=raw.state;requireThat(stateRaw!==null&&typeof stateRaw==='object'&&!Array.isArray(stateRaw),'INVALID_SHAPE');const restored=unwrap(createStarterLesson(configFor(stateRaw.config),raw));const {phase,state}=restored.snapshot;requireThat(phase==='active'||phase==='completed','INVALID_PHASE');requireThat((phase==='completed')===(state.cursor===lessonDefinition(state.config).steps.length),'INVALID_PHASE');return restored;},finished:(value:T)=>value.snapshot.phase==='completed'} satisfies ActivityCodec<T>&{freshWithConfig:(c:LessonConfig)=>T};
}
export function toolCodec(contentId:StarterToolId,varied=false){
 function configFor(raw:unknown):ToolConfig{const c=unwrap(validateToolConfig(raw));requireThat(c.contentId===contentId,'INVALID_IDENTITY');return c;}
 const freshWithConfig=(config:ToolConfig)=>unwrap(unwrap(createNumberLab(configFor(config))).dispatch({type:'start'}));
 const fresh=()=>freshWithConfig(varied?{contentId,contentVersion:2,seed:crypto.getRandomValues(new Uint32Array(1))[0]!}:{contentId,contentVersion:1});
 type T=ReturnType<typeof fresh>;
 return {fresh,freshWithConfig,encode(value:T){const {phase,state}=value.snapshot;requireThat(phase==='active','INVALID_PHASE');configFor(state.config);const raw={phase,state};boundedJson(raw);return raw;},restore(raw:unknown):T{boundedJson(raw);exact(raw,['phase','state']);requireThat(raw!==null&&typeof raw==='object'&&!Array.isArray(raw),'INVALID_SHAPE');const state=raw.state;requireThat(state!==null&&typeof state==='object'&&!Array.isArray(state),'INVALID_SHAPE');const restored=unwrap(createNumberLab(configFor(state.config),raw));requireThat(restored.snapshot.phase==='active','INVALID_PHASE');return restored;},finished:(_value:T)=>false} satisfies ActivityCodec<T>&{freshWithConfig:(c:ToolConfig)=>T};
}
/** Expanded play is ordinary progress only. Its seed is saved, not inferred
 * from an activity ID. Only the visual variant is admitted to public play. */
export function expandedCodec(family:ExpandedFamily){
 function freshWithConfig(config:ExpandedConfig):ExpandedActivity{return unwrap(unwrap(createExpandedPlay(configFor(config))).dispatch({type:'start'}));}
 function configFor(value:unknown):ExpandedConfig{const config=unwrap(validateExpandedConfig(value));requireThat(config.family===family&&config.support==='visual','INVALID_IDENTITY');return config;}
 const fresh=()=>freshWithConfig(defaultExpandedConfig(family,crypto.getRandomValues(new Uint32Array(1))[0]!));
 return {fresh,freshWithConfig,encode(value:ExpandedActivity){const {phase,state}=value.snapshot;configFor(state.config);requireThat(phase==='active'||phase==='completed','INVALID_PHASE');const raw={phase,state:encodeExpandedRecovery(state)};boundedJson(raw);return raw;},
 restore(raw:unknown):ExpandedActivity{boundedJson(raw);exact(raw,['phase','state']);requireThat(raw!==null&&typeof raw==='object'&&!Array.isArray(raw),'INVALID_SHAPE');const state=raw.state;requireThat(state!==null&&typeof state==='object'&&!Array.isArray(state),'INVALID_SHAPE');return unwrap(restoreExpandedPlay(configFor(state.config),raw));},finished:(value:ExpandedActivity)=>value.snapshot.phase==='completed'} satisfies ActivityCodec<ExpandedActivity>&{freshWithConfig:(config:ExpandedConfig)=>ExpandedActivity};
}
/** New adventures share ordinary authority and semantic recovery, not WU07 mappings. */
export function questCodec(family:QuestFamily){
 function configFor(value:unknown):QuestConfig{const c=unwrap(validateQuestConfig(value));requireThat(c.family===family,'INVALID_IDENTITY');return c;}
 function freshWithConfig(c:QuestConfig):QuestActivity{return unwrap(unwrap(createQuest(configFor(c))).dispatch({type:'start'}));}
 const fresh=()=>freshWithConfig(newQuestConfig(family,crypto.getRandomValues(new Uint32Array(1))[0]!));
 return {fresh,freshWithConfig,encode(value:QuestActivity){const {phase,state}=value.snapshot;configFor(state.config);requireThat(phase==='active'||phase==='completed','INVALID_PHASE');const raw={phase,state:encodeQuestRecovery(state)};boundedJson(raw);return raw;},
 restore(raw:unknown):QuestActivity{boundedJson(raw);exact(raw,['phase','state']);requireThat(raw!==null&&typeof raw==='object'&&!Array.isArray(raw),'INVALID_SHAPE');const state=raw.state;requireThat(state!==null&&typeof state==='object'&&!Array.isArray(state),'INVALID_SHAPE');return unwrap(restoreQuest(configFor(state.config),raw));},finished:(value:QuestActivity)=>value.snapshot.phase==='completed'} satisfies ActivityCodec<QuestActivity>&{freshWithConfig:(config:QuestConfig)=>QuestActivity};
}
/** Final lesson advance and terminal completion are a single session transition. */
export function lessonEdit(value:LessonActivity,action:LessonAction):Result<LessonActivity>{
 const result=value.dispatch({type:'action',action});if(!result.ok)return result;
 return result.value.snapshot.state.cursor===lessonDefinition(result.value.snapshot.state.config).steps.length?result.value.dispatch({type:'complete'}):result;
}
export function toolEdit(value:ToolActivity,action:WorkspaceAction):Result<ToolActivity>{return value.dispatch({type:'action',action});}

/** Same semantic validator used on persisted ordinary writes and backup/census proof. */
export function validateOrdinarySession(s:Session){
 checkSession(s);requireThat(isSessionOnly(s.activity),'INVALID_IDENTITY');
 if(isLessonSession(s.activity)){const codec=lessonCodec(lessonContent(s.activity));const value=codec.restore(s.snapshot);requireThat(codec.finished(value)===(s.status==='completed'),'INVALID_SESSION');}
 else if(isExpandedSession(s.activity)){const c=expandedCodec(expandedFamily(s.activity));requireThat(c.finished(c.restore(s.snapshot))===(s.status==='completed'),'INVALID_SESSION');}
 else if(isQuestSession(s.activity)){const c=questCodec(s.activity);requireThat(c.finished(c.restore(s.snapshot))===(s.status==='completed'),'INVALID_SESSION');}
 else {requireThat(isToolSession(s.activity),'INVALID_IDENTITY');toolCodec(toolContent(s.activity)).restore(s.snapshot);}
}
export function validateOrdinaryProof(s:Session,events:readonly Evidence[],completions:readonly Completion[]){
 validateOrdinarySession(s);requireThat(events.length===0,'INVALID_EVIDENCE');
 requireThat(completions.length===Number(s.status==='completed'),'INVALID_COMPLETION');
 for(const c of completions)checkCompletion(c,s);
}

/** A new ordinary session starts from the trusted initial state, never a
 * pre-completed or pre-populated snapshot. Backup restoration is a separate
 * authorized import path with full semantic validation. */
export function validateOrdinaryStart(s:Session){
 validateOrdinarySession(s);requireThat(s.status==='active'&&s.revision===0,'INVALID_SESSION');
 if(isLessonSession(s.activity)){const c=lessonCodec(lessonContent(s.activity)),value=c.restore(s.snapshot);requireThat(matches(value.snapshot,c.freshWithConfig(value.snapshot.state.config).snapshot),'INVALID_INITIAL_STATE');}
 else if(isExpandedSession(s.activity)){const c=expandedCodec(expandedFamily(s.activity)),value=c.restore(s.snapshot);requireThat(matches(c.encode(value),c.encode(c.freshWithConfig(value.snapshot.state.config))),'INVALID_INITIAL_STATE');}
 else if(isQuestSession(s.activity)){const c=questCodec(s.activity),value=c.restore(s.snapshot);requireThat(matches(c.encode(value),c.encode(c.freshWithConfig(value.snapshot.state.config))),'INVALID_INITIAL_STATE');}
 else{requireThat(isToolSession(s.activity),'INVALID_IDENTITY');const c=toolCodec(toolContent(s.activity)),value=c.restore(s.snapshot);requireThat(matches(value.snapshot,c.freshWithConfig(value.snapshot.state.config).snapshot),'INVALID_INITIAL_STATE');}
}
/** Prove one accepted ordinary action against the acknowledged prior state.
 * Independent semantic validity of two snapshots is not a transition proof:
 * otherwise a valid but unrelated state can replace earlier responses or
 * manufacture discoveries. Called synchronously inside the write transaction. */
export function validateOrdinaryTransition(old:Session,next:Session){
 requireThat(isSessionOnly(old.activity)&&old.activity===next.activity&&old.id===next.id&&old.learnerId===next.learnerId&&old.status==='active'&&next.status!=='abandoned'&&next.revision===old.revision+1&&sameVersions(old.versions,next.versions),'INVALID_TRANSITION');
 validateOrdinarySession(old);validateOrdinarySession(next);
 if(isLessonSession(old.activity)){
  const c=lessonCodec(lessonContent(old.activity)),before=c.restore(old.snapshot),after=c.restore(next.snapshot);
  const i=before.snapshot.state.cursor,prior=before.snapshot.state.steps[i],updated=after.snapshot.state.steps[i];
  requireThat(prior&&updated,'INVALID_TRANSITION');
  const actions:LessonAction[]=[{type:'advance'},{type:'hint'}];
  const last=updated.submissions.at(-1);if(last&&updated.submissions.length===prior.submissions.length+1)actions.push({type:'submit',response:last.response});
  requireThat(!matches(after.snapshot,before.snapshot)&&actions.some(a=>{const r=lessonEdit(before,a);return r.ok&&matches(r.value.snapshot,after.snapshot); }),'INVALID_TRANSITION');
 }else if(isExpandedSession(old.activity)){const c=expandedCodec(expandedFamily(old.activity)),before=c.restore(old.snapshot);requireThat(validateExpandedTransition(before.snapshot.state.config,old.snapshot,next.snapshot).ok,'INVALID_TRANSITION');
 }else if(isQuestSession(old.activity)){const c=questCodec(old.activity),before=c.restore(old.snapshot);requireThat(validateQuestTransition(before.snapshot.state.config,old.snapshot,next.snapshot).ok,'INVALID_TRANSITION');
 }else{
  requireThat(isToolSession(old.activity),'INVALID_IDENTITY');const c=toolCodec(toolContent(old.activity)),before=c.restore(old.snapshot),after=c.restore(next.snapshot);
  const actions:WorkspaceAction[]=[{type:'undo'},{type:'reset-workspace'},{type:'submit-discovery'},{type:'new-discovery'}];
  // restore() has already replayed and validated this bounded action.
  if(after.snapshot.state.previous)actions.push(after.snapshot.state.previous.action as WorkspaceAction);
  requireThat(!matches(after.snapshot,before.snapshot)&&actions.some(a=>{const r=toolEdit(before,a);return r.ok&&matches(r.value.snapshot,after.snapshot); }),'INVALID_TRANSITION');
 }
}
