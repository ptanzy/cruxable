import {fail,integer,keys,ok,record} from '../result';
import type {Result} from '../result';
import {createActivity,createRegistry} from '../runtime/index';
import type {Activity,ActivityDescriptor} from '../runtime/index';
import {array,matches} from './recovery-json';
import {transferDigit} from './place-value-transfer';
import type {BalanceOperands} from './place-value-transfer';
export {digitValue,transferDigit} from './place-value-transfer';
export type {BalanceOperands} from './place-value-transfer';

/** Versioned, ordinary-progress adventures. No legacy evidence or reward authority. */
export const questFamilies=Object.freeze(['treasure-map','number-post','number-balancer'] as const);
export type QuestFamily=typeof questFamilies[number];
export type QuestConfig=Readonly<{family:QuestFamily;modeVersion:1|2|3;seed:number;count:number;support:'visual'}>;
const freeze=Object.freeze;
export const defaultQuestConfig=(family:QuestFamily,seed:number):QuestConfig=>freeze({family,modeVersion:family==='number-balancer'?2:1,seed,count:5,support:'visual'});
/** Version 3 is used only for new sessions; v1/v2 replay exactly as authored. */
export const newQuestConfig=(family:QuestFamily,seed:number):QuestConfig=>freeze({...defaultQuestConfig(family,seed),modeVersion:3});
export function validateQuestConfig(v:unknown):Result<QuestConfig>{
 if(!record(v)||!keys(v,['family','modeVersion','seed','count','support'],'config').ok||!questFamilies.some(f=>f===v.family)||(v.modeVersion!==1&&v.modeVersion!==3&&!(v.family==='number-balancer'&&v.modeVersion===2))||!integer(v.seed,0,0xffffffff)||!integer(v.count,1,20)||v.support!=='visual')return fail('INVALID_QUEST_CONFIG','config');
 return ok(freeze({family:v.family as QuestFamily,modeVersion:v.modeVersion as 1|2|3,seed:v.seed,count:v.count,support:'visual'}));
}
export type MapTask=Readonly<{kind:'map';mode:'find'|'neighbor'|'ten'|'blank'|'path';start:number|null;target:number;clues:readonly number[]}>;
export type PostTask=Readonly<{kind:'post';mode:'read'|'quantity'|'fix'|'write'|'digits';target:number;options:readonly number[];wrongAddress:number|null;placeOrder?:readonly (1|10|100)[]}>;
export type BalancerTask=Readonly<{kind:'balancer';target:number;operands:BalanceOperands}>;
export type BalanceBoard=Readonly<{operands:BalanceOperands;undo:readonly BalanceOperands[]}>;
export type QuestTask=MapTask|PostTask|BalancerTask;
function balancerTask(index:number,h:number):BalancerTask{
 const stages:readonly (readonly BalanceOperands[])[]=[[[30,14]],[[20,13],[42,26]],[[27,18],[54,36]],[[29,31],[9,8]],[[70,46],[100,20]]];
 const choices=stages[index%stages.length]!;const pair=choices[h%choices.length]!;
 return freeze({kind:'balancer',target:pair[0]+pair[1],operands:freeze([...pair]) as BalanceOperands});
}
export type QuestProblem=Readonly<{id:string;task:QuestTask}>;
const hash=(n:number)=>{let x=n>>>0;x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return (x^(x>>>15))>>>0;};
const reversed=(n:number)=>Number(String(n).split('').reverse().join(''));
function mailboxes(target:number,seed:number):readonly number[]{
 const values=new Set<number>([target]);
 for(const n of [reversed(target),target===100?10:target===120?102:target+10,target-1,target+1,target-10,0,120])if(integer(n,0,120)&&values.size<4)values.add(n);
 const a=[...values];for(let i=a.length-1;i>0;i--){const j=hash(seed+i)%(i+1);[a[i],a[j]]=[a[j]!,a[i]!];}return freeze(a);
}
function mapTask(index:number,h:number):MapTask{
 switch(index%5){
 case 0:return freeze({kind:'map',mode:'find',start:null,target:[1,24,42,99,100,120][h%6]!,clues:freeze([])});
 case 1:{const choices=[10,11,29,30,99,100,119,120];const start=choices[h%choices.length]!,delta=start===120?-1:start===119?1:h%2===0?1:-1;return freeze({kind:'map',mode:'neighbor',start,target:start+delta,clues:freeze([delta])});}
 case 2:{const start=11+h%100,delta=h%2===0?10:-10;return freeze({kind:'map',mode:'ten',start,target:start+delta,clues:freeze([delta])});}
 case 3:return freeze({kind:'map',mode:'blank',start:null,target:2+h%118,clues:freeze([])});
 default:{// Includes a numerical +1 across a row, never a visual right-edge wrap instruction.
 const start=[10,20,30,40,50,60,70,80,90,100][h%10]!,clues=freeze(h%2===0?[1,10,-1]:[1,-1,10]);return freeze({kind:'map',mode:'path',start,target:clues.reduce((n,d)=>n+d,start),clues});}
 }
}
function postTask(index:number,h:number):PostTask{
 const mode=(['read','quantity','fix','write','digits'] as const)[index%5]!;
 const examples=mode==='read'?[24,42,100,10,120]:mode==='quantity'?[0,13,42,100,120]:mode==='fix'?[24,42,105,120,100]:mode==='write'?[0,40,99,100,120]:[24,42,101,102,120];
 const target=index<5?examples[h%examples.length]!:h%121;
 const options=mailboxes(target,h),wrongAddress=mode==='fix'?options.find(n=>n!==target)!:null;
 return freeze({kind:'post',mode,target,options,wrongAddress});
}
function journey(c:QuestConfig):readonly MapTask[]{
 const first=1+hash(c.seed)%120;let at=first;const seen=new Set([at]);const tasks:MapTask[]=[freeze({kind:'map',mode:'find',start:null,target:at,clues:freeze([])})];
 // First grade: initial moves use one or more tens and single steps. Later
 // clues mix tens and ones without asking for multiplication or negative numbers.
 for(let i=1;i<c.count;i++){
  const h=hash(c.seed+Math.imul(i,0x9e3779b9)),moves=i===1?[10,20,-10,-20]:i===2?[-10,10,-20,20]:i===3?[1,-1,2,-2]:[10,-10,20,-20,1,-1,5,-5,11,-11,15,-15,25,-25];
  const legal=moves.filter(d=>at+d>=1&&at+d<=120),fresh=legal.filter(d=>!seen.has(at+d)),choices=fresh.length?fresh:legal;
  const d=choices[h%choices.length]!;const target=at+d;tasks.push(freeze({kind:'map',mode:'path',start:at,target,clues:freeze([d])}));seen.add(target);at=target;
 }return freeze(tasks);
}
const orders=freeze([[1,10,100],[1,100,10],[10,1,100],[10,100,1],[100,1,10]] as const);
function variedPost(index:number,h:number,previous:readonly number[]):PostTask{
 const base=postTask(index,h),pool=Array.from({length:121},(_,i)=>i).filter(n=>!previous.includes(n)&&(base.mode!=='digits'||n>=10));
 const target=pool[h%pool.length]!,options=mailboxes(target,h);return freeze({...base,target,options,wrongAddress:base.mode==='fix'?options.find(n=>n!==target)!:null,...(base.mode==='digits'?{placeOrder:orders[hash(h+17)%orders.length]!}:{})});
}
function variedBalancer(h:number,seen:Set<string>):BalancerTask{
 // A bounded walk through 70*41 legal pairs guarantees a new pair for a
 // session of at most 20 rounds; prefer the seeded pair when available.
 for(let i=0;i<2870;i++){const n=(hash(h)+i)%2870,a=10+Math.floor(n/41),b=1+n%41,key=`${a}:${b}`;if(seen.has(key))continue;seen.add(key);return freeze({kind:'balancer',target:a+b,operands:freeze([a,b]) as BalanceOperands});}throw Error('BALANCER_POOL_EXHAUSTED');
}
export function generateQuests(input:unknown):Result<readonly QuestProblem[]>{
 const checked=validateQuestConfig(input);if(!checked.ok)return checked;const c=checked.value;
 const route=c.modeVersion===3&&c.family==='treasure-map'?journey(c):null,previous:number[]=[],seenPairs=new Set<string>();
 return ok(freeze(Array.from({length:c.count},(_,i)=>{const h=hash(c.seed+Math.imul(i+1,0x9e3779b9));const task=c.family==='treasure-map'?(route?.[i]??mapTask(i,h)):c.family==='number-post'?(c.modeVersion===3?variedPost(i,h,previous):postTask(i,h)):(c.modeVersion===3?variedBalancer(h,seenPairs):balancerTask(i,h));previous.push(task.target);return freeze({id:`crx.math.${c.family}.v${c.modeVersion}.${c.seed}.${i+1}`,task});})));
}
export type QuestAction=Readonly<['select',number]|['digit',number]|['move',0|1,1|10|100]|['undo']|['erase']|['clear']|['check']|['hint']|['next']>;
export const maxQuestActions=64;
export type QuestState=Readonly<{config:QuestConfig;problems:readonly QuestProblem[];index:number;completed:number;passed:boolean;hintSeen:boolean;checks:number;selection:number|null;entry:string;addressChecked:boolean;path:readonly number[];rounds:readonly (readonly QuestAction[])[];balance:BalanceBoard|null}>;
function freshBoard(task:QuestTask){return {passed:false,hintSeen:false,checks:0,selection:null,entry:'',addressChecked:false,path:freeze(task.kind==='map'&&task.start!==null?[task.start]:[]),balance:task.kind==='balancer'?freeze({operands:task.operands,undo:freeze([])}):null};}
function initial(config:QuestConfig):Result<QuestState>{const p=generateQuests(config);return p.ok?ok(freeze({config,problems:p.value,index:0,completed:0,...freshBoard(p.value[0]!.task),rounds:freeze([freeze([])])})):p;}
const bad=()=>fail('INVALID_QUEST_ACTION','action');
function validAction(v:unknown):v is QuestAction{
 if(!array(v,3)||v.length===0)return false;
 if(v[0]==='move')return v.length===3&&integer(v[1],0,1)&&(v[2]===1||v[2]===10||v[2]===100);
 if(v[0]==='undo')return v.length===1;
 return v[0]==='select'?v.length===2&&integer(v[1],0,120):v[0]==='digit'?v.length===2&&integer(v[1],0,9):v.length===1&&['erase','clear','check','hint','next'].some(a=>a===v[0]);
}
export function needsAddress(t:PostTask){return t.mode==='fix'||t.mode==='write'||t.mode==='digits';}
export function currentMapClue(t:MapTask,path:readonly number[]):number|null{return t.clues[path.length-1]??null;}
function step(s:QuestState,input:QuestAction):Result<QuestState>{
 if(!validAction(input)||s.index>=s.config.count)return bad();const a=freeze([...input]) as QuestAction;
 const last=s.rounds.at(-1)!;if(last.length>=maxQuestActions||(last.length===maxQuestActions-1&&a[0]!=='next'))return fail('ROUND_ACTION_LIMIT','action');
 const rounds=freeze([...s.rounds.slice(0,-1),freeze([...last,a])]),t=s.problems[s.index]!.task;
 const change=(p:Partial<QuestState>)=>ok(freeze({...s,...p,rounds}));
 if(a[0]==='next'){
  if(!s.passed)return bad();const index=s.index+1;
  return index===s.config.count?change({index}):ok(freeze({...s,index,...freshBoard(s.problems[index]!.task),rounds:freeze([...rounds,freeze([])])}));
 }
 if(s.passed)return bad();
 if(a[0]==='hint')return s.hintSeen?bad():change({hintSeen:true});
 if(t.kind==='balancer'){
  const board=s.balance!;
  if(a[0]==='move'){if(s.config.modeVersion!==1&&a[1]!==1)return fail('GUIDED_TRANSFER_DIRECTION','action');const next=transferDigit(board.operands,a[1],a[2]);return next.ok?change({balance:freeze({operands:next.value,undo:freeze([...board.undo,board.operands])})}):next;}
  if(a[0]==='undo'){const prior=board.undo.at(-1);return prior?change({balance:freeze({operands:prior,undo:freeze(board.undo.slice(0,-1))})}):bad();}
  if(a[0]!=='check')return bad();
  const passed=(s.config.modeVersion!==1?board.operands[1]===0:board.operands.includes(0))&&board.operands[0]+board.operands[1]===t.target;
  return change({checks:s.checks+1,passed,completed:s.completed+(passed?1:0)});
 }
 const entering=t.kind==='map'?t.mode==='blank':needsAddress(t)&&!s.addressChecked;
 if(a[0]==='digit')return entering&&s.entry.length<3?change({entry:s.entry+String(a[1])}):bad();
 if(a[0]==='erase'||a[0]==='clear')return entering&&s.entry.length>0?change({entry:a[0]==='clear'?'':s.entry.slice(0,-1)}):bad();
 if(a[0]==='select'){
  if(entering||s.selection===a[1]||(t.kind==='map'?a[1]<1:!t.options.includes(a[1])))return bad();
  return change({selection:a[1]});
 }
 if(a[0]!=='check')return bad();
 const checks=s.checks+1;
 const pass=()=>change({checks,passed:true,completed:s.completed+1});
 if(entering){if(!s.entry.length)return bad();if(s.entry!==String(t.target))return change({checks});return t.kind==='map'?pass():change({checks,addressChecked:true});}
 if(s.selection===null)return bad();
 if(t.kind==='map'&&t.clues.length){const d=currentMapClue(t,s.path),at=s.path.at(-1);if(d===null||at===undefined||s.selection!==at+d)return change({checks});const path=freeze([...s.path,s.selection]);return path.length===t.clues.length+1?change({checks,path,passed:true,completed:s.completed+1}):change({checks,path,selection:null});}
 return s.selection===t.target?pass():change({checks});
}
export type QuestOutcome=Readonly<{family:QuestFamily;modeVersion:1|2|3;completed:number}>;
export type QuestRecovery=Readonly<{config:QuestConfig;rounds:readonly (readonly QuestAction[])[]}>;
function restore(base:QuestState,input:unknown):Result<QuestState>{
 const invalid=()=>fail('INVALID_QUEST_RECOVERY','snapshot');
 if(!record(input)||!keys(input,['config','rounds'],'snapshot').ok||!matches(input.config,base.config)||!array(input.rounds,base.config.count)||input.rounds.length===0)return invalid();
 let state=base;for(let i=0;i<input.rounds.length;i++){const actions=input.rounds[i];if(!array(actions,maxQuestActions)||state.index!==i)return invalid();for(const a of actions){if(!validAction(a)||state.index!==i)return invalid();const r=step(state,a);if(!r.ok)return invalid();state=r.value;}}
 return matches(input.rounds,state.rounds)?ok(state):invalid();
}
const descriptor:ActivityDescriptor<QuestConfig,QuestState,QuestAction,QuestOutcome>=freeze({kind:'g1-number-quests',schemaVersion:1,validate:validateQuestConfig,initial,step,restore,complete:(s:QuestState)=>s.index===s.config.count&&s.completed===s.config.count?ok(freeze({family:s.config.family,modeVersion:s.config.modeVersion,completed:s.completed})):fail('QUEST_INCOMPLETE','state')});
const registry=createRegistry([descriptor]);
export const createQuest=(config:unknown,recovery?:unknown)=>registry.ok?createActivity(registry.value,descriptor,config,recovery):registry;
export const encodeQuestRecovery=(s:QuestState):QuestRecovery=>freeze({config:s.config,rounds:s.rounds});
export type QuestActivity=Activity<QuestState,QuestAction,QuestOutcome>;
export function questEdit(value:QuestActivity,action:QuestAction):Result<QuestActivity>{const r=value.dispatch({type:'action',action});return r.ok&&r.value.snapshot.state.index===r.value.snapshot.state.config.count?r.value.dispatch({type:'complete'}):r;}
export function restoreQuest(config:unknown,input:unknown):Result<QuestActivity>{
 if(!record(input)||!keys(input,['phase','state'],'snapshot').ok||(input.phase!=='active'&&input.phase!=='completed'))return fail('INVALID_QUEST_RECOVERY','snapshot');const r=createQuest(config,input);if(!r.ok)return r;const {phase,state}=r.value.snapshot;return (phase==='completed')===(state.index===state.config.count)?r:fail('INVALID_QUEST_RECOVERY','phase');
}
export function validateQuestTransition(config:unknown,prior:unknown,next:unknown):Result<true>{
 const a=restoreQuest(config,prior),b=restoreQuest(config,next);if(!a.ok)return a;if(!b.ok)return b;
 const before=a.value.snapshot,after=b.value.snapshot,actions=after.state.rounds[before.state.index],last=actions?.at(-1);
 if(before.phase!=='active'||!actions||!last||actions.length!==before.state.rounds[before.state.index]!.length+1)return fail('INVALID_QUEST_TRANSITION','snapshot');
 const r=questEdit(a.value,last);return r.ok&&r.value.snapshot.phase===after.phase&&matches(encodeQuestRecovery(r.value.snapshot.state),encodeQuestRecovery(after.state))?ok(true):fail('INVALID_QUEST_TRANSITION','snapshot');
}
