import {fail,integer,keys,ok,record} from '../result';
import type {Result} from '../result';
import {applyQuantityAction,emptyPiles,quantity,total} from '../domain/index';
import type {Denomination,Pile,Piles,Quantity,Recipe} from '../domain/index';
import {createActivity,createRegistry} from '../runtime/index';
import type {ActivityDescriptor} from '../runtime/index';
import {array,matches} from './recovery-json';
import {lineDeltas} from './number-lab';

/** New opt-in modes only. Original adapters, content IDs, seeds and evidence stay unchanged. */
export const expandedFamilies=Object.freeze(['number-builder','factory-build','factory-break','make-ten','number-jump','balance-it','number-explorer'] as const);
export type ExpandedFamily=typeof expandedFamilies[number];
export type ExpandedConfig=Readonly<{family:ExpandedFamily;modeVersion:1;seed:number;count:number;support:'visual'|'independent'}>;
export const defaultExpandedConfig=(family:ExpandedFamily,seed:number):ExpandedConfig=>Object.freeze({family,modeVersion:1,seed,count:5,support:'visual'});
export function validateExpandedConfig(v:unknown):Result<ExpandedConfig>{
 if(!record(v)||!keys(v,['family','modeVersion','seed','count','support'],'config').ok||!expandedFamilies.some(f=>f===v.family)||v.modeVersion!==1||!integer(v.seed,0,0xffffffff)||!integer(v.count,1,20)||(v.support!=='visual'&&v.support!=='independent'))return fail('INVALID_EXPANDED_CONFIG','config');
 return ok(Object.freeze({family:v.family as ExpandedFamily,modeVersion:1,seed:v.seed,count:v.count,support:v.support}));
}
export type ExpandedTask=Readonly<
 {kind:'compose';target:number}|{kind:'join';left:number;right:number}|{kind:'split';target:number;right:number}|
 {kind:'frame';given:number;add:number|null}|{kind:'jump';start:number;delta:number;missing:'start'|'end'}|
 {kind:'truth';left:number;right:number;claimed:number}|{kind:'missing';left:number;sum:number;otherSide:number|null}|
 {kind:'compare';left:number;right:number}|{kind:'order';numbers:readonly [number,number,number]}|{kind:'sequence';start:number;delta:1|-1|10|-10}
>;
export type ExpandedProblem=Readonly<{id:string;task:ExpandedTask}>;
const freeze=Object.freeze;
const hash=(n:number)=>{let x=n>>>0;x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return (x^(x>>>15))>>>0;};
/** A bounded pool of distinct, solvable tasks, not unbounded rejection sampling. */
function taskPool(family:ExpandedFamily,index:number):readonly ExpandedTask[]{
 const out:ExpandedTask[]=[];
 switch(family){
 case 'number-builder':for(let target=10;target<=120;target++)out.push({kind:'compose',target});break;
 case 'factory-build':for(let left=11;left<=80;left++)for(let right=10;right<=Math.min(99,100-left);right++)if(Number(left%10+right%10>=10)===index%2)out.push({kind:'join',left,right});break;
 case 'factory-break':for(let target=20;target<=100;target++)for(let right=10;right<target;right++)if(Number(target%10<right%10)===index%2)out.push({kind:'split',target,right});break;
 case 'make-ten':for(let given=1;given<=9;given++)if(index%2===0)out.push({kind:'frame',given,add:null});else for(let add=11-given;add<=10;add++)out.push({kind:'frame',given,add});break;
 case 'number-jump':for(let start=0;start<=120;start++)for(const delta of lineDeltas)if(start+delta>=0&&start+delta<=120&&(index%4<2?delta>0:delta<0)&&(index%5===2||index%5===4?Math.abs(delta)===10:Math.abs(delta)<10))out.push({kind:'jump',start,delta,missing:index%2===0?'end':'start'});break;
 case 'balance-it':for(let left=1;left<=49;left++)for(let right=1;right<=Math.min(20,100-left);right++){
  if(index%2===0){for(const difference of [-1,0,1])out.push({kind:'truth',left,right,claimed:left+right+difference});}
  else out.push({kind:'missing',left,sum:left+right,otherSide:index%4===1?null:Math.min(10,left+right-1)});
 }break;
 case 'number-explorer':if(index%5===0||index%5===4){for(let left=0;left<=100;left++)for(const right of new Set([left,100-left,(left+1)%101,(left+10)%101,left<100?(left%10)*10+Math.floor(left/10):10]))out.push({kind:'compare',left,right});}
  else if(index%5===1){for(let n=0;n<=98;n++){const a=n,b=n+1,c=Math.min(100,n+2+n%11);for(const numbers of [[a,b,c],[a,c,b],[b,a,c],[b,c,a],[c,a,b],[c,b,a]] as const)out.push({kind:'order',numbers:freeze(numbers)});}}
  else for(const delta of (index%5===2?[1,-1]:[10,-10]) as readonly (1|-1|10|-10)[])for(let start=0;start<=100;start++)if(start+3*delta>=0&&start+3*delta<=100)out.push({kind:'sequence',start,delta});break;
 }
 return out;
}
export function generateExpanded(input:unknown):Result<readonly ExpandedProblem[]>{
 const c=validateExpandedConfig(input);if(!c.ok)return c;const {family,seed,count}=c.value;
 const out:ExpandedProblem[]=[];const seen=new Set<string>();const pools=new Map<number,readonly ExpandedTask[]>();
 const period=family==='number-builder'?1:family==='number-jump'?20:family==='balance-it'?4:family==='number-explorer'?5:2;
 for(let i=0;i<count;i++){
  const key=i%period;let pool=pools.get(key);if(!pool){pool=taskPool(family,key);pools.set(key,pool);}
  const offset=hash(seed+Math.imul(i+1,0x9e3779b9))%pool.length;
  // The nine complement tasks may recur in 20-round sessions, never consecutively.
  let task=pool[offset]!;for(let j=0;j<pool.length;j++){const candidate=pool[(offset+j)%pool.length]!;if(!seen.has(JSON.stringify(candidate))){task=candidate;break;}}
  seen.add(JSON.stringify(task));out.push(freeze({id:`crx.math.${family}.expanded-v1.${seed}.${i+1}`,task:freeze(task)}));
 }
 return ok(freeze(out));
}
// Compact bounded command tuples make recovery replayable without trusting derived counters.
export type ExpandedAction=Readonly<
 ['piece',Denomination,number]|['trade',Pile,Recipe]|['move',Pile,Denomination,number]|['cell',number]|
 ['start',number]|['jump',number]|['number',number]|['truth',boolean]|['relation','<'|'='|'>']|['pick',number]|
 ['hint']|['check']|['reset']|['next']
>;
export const maxRoundActions=64;
const decimal=(n:number)=>quantity(n%10,0,Math.floor(n/10));
const canonical=(q:Quantity)=>q.ones<10&&q.fives===0;
const constraint=(maxTotal:number,allowFives=false)=>({denominations:allowFives?[1,5,10]:[1,10],maxTotal});
type PieceBoard=Readonly<{kind:'pieces';piles:Piles;first:Quantity|null;traded:boolean}>;
type FrameBoard=Readonly<{kind:'frame';cells:readonly boolean[];answer:number|null}>;
type JumpBoard=Readonly<{kind:'jump';start:number|null;position:number|null;trail:readonly number[];answer:number|null}>;
type AnswerBoard=Readonly<{kind:'answer';number:number|null;truth:boolean|null;relation:'<'|'='|'>'|null;order:readonly number[]}>;
export type ExpandedBoard=PieceBoard|FrameBoard|JumpBoard|AnswerBoard;
function board(task:ExpandedTask):ExpandedBoard{
 switch(task.kind){
 case 'compose':return freeze({kind:'pieces',piles:emptyPiles(),first:null,traded:false});
 case 'join':return freeze({kind:'pieces',piles:freeze({left:decimal(task.left),right:decimal(task.right)}),first:null,traded:false});
 case 'split':return freeze({kind:'pieces',piles:freeze({left:decimal(task.target),right:quantity()}),first:null,traded:false});
 case 'frame':return freeze({kind:'frame',cells:freeze(Array.from({length:20},(_,i)=>i<task.given)),answer:null});
 case 'jump':{const start=task.missing==='start'?null:task.start;return freeze({kind:'jump',start,position:start,trail:freeze([]),answer:null});}
 default:return freeze({kind:'answer',number:null,truth:null,relation:null,order:freeze([])});
 }
}
export type ExpandedState=Readonly<{config:ExpandedConfig;problems:readonly ExpandedProblem[];index:number;completed:number;passed:boolean;hintSeen:boolean;checks:number;board:ExpandedBoard;rounds:readonly (readonly ExpandedAction[])[]}>;
function initial(config:ExpandedConfig):Result<ExpandedState>{const p=generateExpanded(config);return p.ok?ok(freeze({config,problems:p.value,index:0,completed:0,passed:false,hintSeen:false,checks:0,board:board(p.value[0]!.task),rounds:freeze([freeze([])])})):p;}
const bad=()=>fail('INVALID_EXPANDED_ACTION','action');
const pile=(v:unknown):v is Pile=>v==='left'||v==='right';
const denom=(v:unknown):v is Denomination=>v===1||v===5||v===10;
function validAction(v:unknown):v is ExpandedAction{
 if(!array(v,4)||v.length===0)return false;
 switch(v[0]){
 case 'hint':case 'check':case 'reset':case 'next':return v.length===1;
 case 'piece':return v.length===3&&denom(v[1])&&integer(v[2],-10,10)&&v[2]!==0;
 case 'trade':return v.length===3&&pile(v[1])&&typeof v[2]==='string'&&['ones-to-five','five-to-ones','fives-to-ten','ten-to-fives','ones-to-ten','ten-to-ones'].includes(v[2]);
 case 'move':return v.length===4&&pile(v[1])&&denom(v[2])&&integer(v[3],1,10);
 case 'cell':return v.length===2&&integer(v[1],0,19);
 case 'start':case 'number':case 'pick':return v.length===2&&integer(v[1],0,120);
 case 'jump':return v.length===2&&lineDeltas.some(n=>n===v[1]);
 case 'truth':return v.length===2&&typeof v[1]==='boolean';
 case 'relation':return v.length===2&&(v[1]==='<'||v[1]==='='||v[1]==='>');
 default:return false;
 }
}
function correct(t:ExpandedTask,b:ExpandedBoard):boolean{
 switch(t.kind){
 case 'compose':return b.kind==='pieces'&&total(b.piles.left)===t.target&&b.first!==null&&b.traded&&!matches(b.first,b.piles.left);
 case 'join':return b.kind==='pieces'&&total(b.piles.left)===t.left+t.right&&total(b.piles.right)===0&&canonical(b.piles.left)&&(t.left%10+t.right%10<10||b.traded);
 case 'split':return b.kind==='pieces'&&total(b.piles.right)===t.right&&total(b.piles.left)===t.target-t.right&&canonical(b.piles.left)&&canonical(b.piles.right)&&(t.target%10>=t.right%10||b.traded);
 case 'frame':{const target=t.add===null?10:t.given+t.add;return b.kind==='frame'&&b.cells.slice(0,10).every(Boolean)&&b.cells.filter(Boolean).length===target&&b.answer===(t.add===null?10-t.given:target);}
 case 'jump':return b.kind==='jump'&&b.start===t.start&&b.position===t.start+t.delta&&b.trail.length>0&&(t.missing==='start'||b.answer===t.start+t.delta);
 case 'truth':return b.kind==='answer'&&b.truth===(t.left+t.right===t.claimed);
 case 'missing':return b.kind==='answer'&&b.number===(t.otherSide===null?t.sum-t.left:t.sum-t.otherSide);
 case 'compare':return b.kind==='answer'&&b.relation===(t.left===t.right?'=':t.left<t.right?'<':'>');
 case 'order':return b.kind==='answer'&&matches(b.order,[...t.numbers].sort((a,b)=>a-b));
 case 'sequence':return b.kind==='answer'&&b.number===t.start+3*t.delta;
 }
}
function edit(t:ExpandedTask,b:ExpandedBoard,a:ExpandedAction):Result<ExpandedBoard>{
 if(b.kind==='pieces'){
  const isCompose=t.kind==='compose';let move:unknown;
  if(a[0]==='piece'&&isCompose&&b.first===null)move={type:a[2]>0?'add':'remove',pile:'left',denomination:a[1],count:Math.abs(a[2])};
  else if(a[0]==='trade'&&(!isCompose||a[1]==='left'))move={type:'exchange',pile:a[1],recipe:a[2]};
  else if(a[0]==='move'&&!isCompose)move={type:'transfer',from:a[1],to:a[1]==='left'?'right':'left',denomination:a[2],count:a[3]};else return bad();
  const r=applyQuantityAction(b.piles,move,constraint(isCompose?120:100,isCompose));if(!r.ok)return r;
  return ok(freeze({...b,piles:r.value,traded:b.traded||a[0]==='trade'}));
 }
 if(t.kind==='frame'&&b.kind==='frame'){
  if(a[0]==='number'&&a[1]<=20)return ok(freeze({...b,answer:a[1]}));
  if(a[0]!=='cell'||a[1]<t.given)return bad();const cells=freeze(b.cells.map((v,i)=>i===a[1]?!v:v));
  if(cells.filter(Boolean).length-t.given>(t.add??10))return bad();return ok(freeze({...b,cells}));
 }
 if(t.kind==='jump'&&b.kind==='jump'){
  if(a[0]==='start'&&t.missing==='start')return ok(freeze({...b,start:a[1],position:a[1],trail:freeze([]),answer:null}));
  if(a[0]==='number'&&t.missing==='end')return ok(freeze({...b,answer:a[1]}));
  if(a[0]!=='jump'||b.position===null||b.trail.length>=32||!integer(b.position+a[1],0,120))return bad();return ok(freeze({...b,position:b.position+a[1],trail:freeze([...b.trail,a[1]])}));
 }
 if(b.kind==='answer'){
  if(a[0]==='number'&&(t.kind==='missing'||t.kind==='sequence')&&a[1]<=100)return ok(freeze({...b,number:a[1]}));
  if(a[0]==='truth'&&t.kind==='truth')return ok(freeze({...b,truth:a[1]}));
  if(a[0]==='relation'&&t.kind==='compare')return ok(freeze({...b,relation:a[1]}));
  if(a[0]==='pick'&&t.kind==='order'&&t.numbers.includes(a[1])&&!b.order.includes(a[1]))return ok(freeze({...b,order:freeze([...b.order,a[1]])}));
 }
 return bad();
}
function step(s:ExpandedState,input:ExpandedAction):Result<ExpandedState>{
 if(!validAction(input)||s.index>=s.config.count)return bad();const a=freeze([...input]) as ExpandedAction;
 const last=s.rounds.at(-1)!;if(last.length>=maxRoundActions||(last.length===maxRoundActions-1&&a[0]!=='next'))return fail('ROUND_ACTION_LIMIT','action');
 const rounds=freeze([...s.rounds.slice(0,-1),freeze([...last,a])]);const t=s.problems[s.index]!.task;
 const change=(p:Partial<ExpandedState>)=>ok(freeze({...s,...p,rounds}));
 if(a[0]==='next'){
  if(!s.passed)return bad();const index=s.index+1;
  if(index===s.config.count)return change({index});
  return ok(freeze({...s,index,passed:false,hintSeen:false,checks:0,board:board(s.problems[index]!.task),rounds:freeze([...rounds,freeze([])])}));
 }
 if(s.passed)return bad();
 if(a[0]==='hint')return s.hintSeen?bad():change({hintSeen:true});
 if(a[0]==='reset'){
  const fresh=board(t);return change({board:s.board.kind==='pieces'&&fresh.kind==='pieces'&&s.board.first!==null?freeze({...fresh,first:s.board.first,piles:freeze({left:s.board.first,right:quantity()})}):fresh});
 }
 if(a[0]==='check'){
  const b=s.board;
  if(t.kind==='compose'&&b.kind==='pieces'&&b.first===null&&total(b.piles.left)===t.target)return change({checks:s.checks+1,board:freeze({...b,first:b.piles.left,traded:false})});
  const passed=correct(t,b);return change({checks:s.checks+1,passed,completed:s.completed+Number(passed)});
 }
 const r=edit(t,s.board,a);return r.ok&&!matches(r.value,s.board)?change({board:r.value}):r.ok?bad():r;
}
export type ExpandedOutcome=Readonly<{family:ExpandedFamily;modeVersion:1;completed:number}>;
export type ExpandedRecovery=Readonly<{config:ExpandedConfig;rounds:readonly (readonly ExpandedAction[])[]}>;
/** Restore derives boards, checked responses and completion from bounded command logs. */
function restore(base:ExpandedState,input:unknown):Result<ExpandedState>{
 const invalid=()=>fail('INVALID_EXPANDED_RECOVERY','snapshot');
 if(!record(input)||!keys(input,['config','rounds'],'snapshot').ok||!matches(input.config,base.config)||!array(input.rounds,base.config.count)||input.rounds.length===0)return invalid();
 let state=base;
 for(let i=0;i<input.rounds.length;i++){
  const actions=input.rounds[i];if(!array(actions,maxRoundActions)||state.index!==i)return invalid();
  for(const a of actions){if(!validAction(a)||state.index!==i)return invalid();const r=step(state,a);if(!r.ok)return invalid();state=r.value;}
 }
 return matches(input.rounds,state.rounds)?ok(state):invalid();
}
const descriptor:ActivityDescriptor<ExpandedConfig,ExpandedState,ExpandedAction,ExpandedOutcome>=freeze({kind:'g1-expanded-play',schemaVersion:1,validate:validateExpandedConfig,initial,step,restore,complete:(s:ExpandedState)=>s.index===s.config.count&&s.completed===s.config.count?ok(freeze({family:s.config.family,modeVersion:1,completed:s.completed})):fail('EXPANDED_INCOMPLETE','state')});
const registry=createRegistry([descriptor]);
export const createExpandedPlay=(config:unknown,recovery?:unknown)=>registry.ok?createActivity(registry.value,descriptor,config,recovery):registry;
export function encodeExpandedRecovery(s:ExpandedState):ExpandedRecovery{return freeze({config:s.config,rounds:s.rounds});}

/** Final Next and activity completion form one accepted save transition.
 * Recovery never accepts an active snapshot at the terminal cursor. */
export type ExpandedActivity=import('../runtime/index').Activity<ExpandedState,ExpandedAction,ExpandedOutcome>;
export function expandedEdit(value:ExpandedActivity,action:ExpandedAction):Result<ExpandedActivity>{
 const next=value.dispatch({type:'action',action});if(!next.ok)return next;
 return next.value.snapshot.state.index===next.value.snapshot.state.config.count?next.value.dispatch({type:'complete'}):next;
}
export function restoreExpandedPlay(config:unknown,input:unknown):Result<ExpandedActivity>{
 if(!record(input)||!keys(input,['phase','state'],'snapshot').ok||(input.phase!=='active'&&input.phase!=='completed'))return fail('INVALID_EXPANDED_RECOVERY','snapshot');
 const result=createExpandedPlay(config,input);if(!result.ok)return result;
 const {phase,state}=result.value.snapshot;
 return (phase==='completed')===(state.index===state.config.count)?result:fail('INVALID_EXPANDED_RECOVERY','phase');
}

/** Used by the future ordinary-session boundary: a valid independent log is
 * not enough to overwrite an acknowledged log. Prove precisely one action. */
export function validateExpandedTransition(config:unknown,prior:unknown,next:unknown):Result<true>{
 const before=restoreExpandedPlay(config,prior);if(!before.ok)return before;
 const after=restoreExpandedPlay(config,next);if(!after.ok)return after;
 const a=before.value,b=after.value;
 if(a.snapshot.phase!=='active')return fail('INVALID_EXPANDED_TRANSITION','snapshot');
 const state=a.snapshot.state,updated=b.snapshot.state;
 const actions=updated.rounds[state.index],last=actions?.at(-1);
 if(!actions||!last||actions.length!==state.rounds[state.index]!.length+1)return fail('INVALID_EXPANDED_TRANSITION','snapshot');
 const replay=expandedEdit(a,last);
 return replay.ok&&replay.value.snapshot.phase===b.snapshot.phase&&matches(encodeExpandedRecovery(replay.value.snapshot.state),encodeExpandedRecovery(updated))?ok(true):fail('INVALID_EXPANDED_TRANSITION','snapshot');
}
