import type {QuestState} from '../../../../packages/learning-foundations/src/adapter/number-quests';
import {needsAddress} from '../../../../packages/learning-foundations/src/adapter/number-quests';

/** Presentation only: committed moves, never the unvisited answer. */
export function mapTrail(s:QuestState):readonly number[]{
 const t=s.problems[s.index]?.task;
 if(t?.kind!=='map')return [];
 if(s.config.modeVersion===3){const prior=s.problems.slice(0,s.index).map(p=>p.task.target);return s.passed?[...prior,t.target]:prior;}
 if(s.path.length)return s.path;
 return s.passed?[t.target]:[];
}
export function checkedQuest(s:QuestState):{status:string;detail:string}|null{
 const t=s.problems[s.index]?.task;
 if(!t||s.rounds[s.index]?.at(-1)?.[0]!=='check')return null;
 if(t.kind==='balancer')return {status:s.passed?'Both sides match!':'Keep moving digits.',detail:s.passed?`${t.target} = ${t.target}.`:'The total stays the same.'};
 if(t.kind==='map'){
  if(t.mode==='blank')return {status:s.passed?'Treasure found!':'Try again.',detail:s.passed?`You filled ${s.entry}.`:`You wrote ${s.entry}. Look at the numbers beside the blank.`};
  const trail=mapTrail(s),at=trail.at(-1);
  if(s.passed)return {status:s.config.modeVersion===3&&s.index+1<s.config.count?'Good move!':'Treasure found!',detail:`You reached ${at}.`};
  if(s.selection===null&&at!==undefined&&trail.length>1)return {status:'Good move!',detail:`You reached ${at}. Follow the next clue.`};
  if(s.selection!==null){
   const delta=at===undefined?null:s.selection-at;
   return {status:'Try again.',detail:delta===null?`You chose ${s.selection}. Look at the clue.`:`From ${at} to ${s.selection}: ${delta>0?'+':''}${delta}. Look at the clue.`};
  }
  return null;
 }
 if(s.passed)return {status:'Mail delivered!',detail:`Delivered to ${s.selection}.`};
 if(needsAddress(t)&&s.addressChecked&&s.selection===null)return {status:'Address ready!',detail:`Address ${s.entry} is ready. Find its mailbox.`};
 if(needsAddress(t)&&!s.addressChecked)return {status:'Try again.',detail:`You wrote ${s.entry}. Check the hundreds, tens and ones.`};
 return s.selection===null?null:{status:'Try again.',detail:`Mailbox ${s.selection}. Match its number to the parcel.`};
}
