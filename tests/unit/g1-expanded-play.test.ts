import assert from 'node:assert/strict';
import {test} from 'vitest';
import {createExpandedPlay,defaultExpandedConfig,encodeExpandedRecovery,expandedEdit,restoreExpandedPlay,validateExpandedTransition,expandedFamilies,generateExpanded,maxRoundActions,validateExpandedConfig} from '../../packages/learning-foundations/src/adapter/expanded-play';
import type {ExpandedAction,ExpandedConfig,ExpandedTask} from '../../packages/learning-foundations/src/adapter/expanded-play';
import {total} from '../../packages/learning-foundations/src/domain/index';
import {boundedJson} from '../../packages/learner-data/src/contracts';
import type {Result} from '../../packages/learning-foundations/src/runtime/index';
const unwrap=<T>(r:Result<T>):T=>{if(!r.ok)throw Error(JSON.stringify(r.error));return r.value;};
const active=(c:ExpandedConfig)=>unwrap(unwrap(createExpandedPlay(c)).dispatch({type:'start'}));
type Game=ReturnType<typeof active>;
const act=(s:Game,a:ExpandedAction)=>unwrap(s.dispatch({type:'action',action:a}));
const actions=(s:Game,seq:readonly ExpandedAction[])=>seq.reduce(act,s);
const recovery=(s:Game)=>({phase:s.snapshot.phase,state:encodeExpandedRecovery(s.snapshot.state)});
function solve(s:Game):Game{
 const t=s.snapshot.state.problems[s.snapshot.state.index]!.task;
 const move=(from:'left'|'right',d:1|10,count:number)=>{if(count>0)s=act(s,['move',from,d,count]);};
 const add=(d:1|10,count:number)=>{while(count>0){const n=Math.min(count,10);s=act(s,['piece',d,n]);count-=n;}};
 const num=(n:number)=>{s=act(s,['number',n]);};
 switch(t.kind){
 case 'compose':add(10,Math.floor(t.target/10));add(1,t.target%10);s=act(s,['check']);assert.equal(s.snapshot.state.passed,false);s=act(s,['trade','left','ten-to-ones']);break;
 case 'join':move('right',10,Math.floor(t.right/10));move('right',1,t.right%10);if(t.left%10+t.right%10>=10)s=act(s,['trade','left','ones-to-ten']);break;
 case 'split':if(t.target%10<t.right%10)s=act(s,['trade','left','ten-to-ones']);move('left',10,Math.floor(t.right/10));move('left',1,t.right%10);break;
 case 'frame':{const amount=t.add??10-t.given;for(let i=t.given;i<t.given+amount;i++)s=act(s,['cell',i]);num(t.add===null?amount:t.given+amount);break;}
 case 'jump':if(t.missing==='start')s=act(s,['start',t.start]);s=act(s,['jump',t.delta]);if(t.missing==='end')num(t.start+t.delta);break;
 case 'truth':s=act(s,['truth',t.left+t.right===t.claimed]);break;
 case 'missing':num(t.sum-(t.otherSide??t.left));break;
 case 'compare':s=act(s,['relation',t.left===t.right?'=':t.left<t.right?'<':'>']);break;
 case 'order':for(const n of [...t.numbers].sort((a,b)=>a-b))s=act(s,['pick',n]);break;
 case 'sequence':num(t.start+3*t.delta);break;
 }
 s=act(s,['check']);assert.equal(s.snapshot.state.passed,true,JSON.stringify(t));return s;
}
test('expanded config: separately versioned bounded trusted modes, reject executable or malformed data',()=>{
 for(const family of expandedFamilies){const c=defaultExpandedConfig(family,0xffffffff);assert.equal(c.count,5);assert.equal(validateExpandedConfig(c).ok,true);for(const v of [{...c,modeVersion:2},{...c,count:21},{...c,seed:-1},{...c,support:'unknown'},{...c,source:'javascript:'},{...c,family:'constructor'},{...c,get count(){throw Error('accessor');}}])assert.equal(validateExpandedConfig(v).ok,false);}
});
test('all seven families: deterministic tasks, reachable correct witnesses, explicit completion and recovery',()=>{
 let tasks=0;
 for(const family of expandedFamilies)for(const seed of [0,1,19,0xffffffff]){
  const c={...defaultExpandedConfig(family,seed),count:20};const generated=unwrap(generateExpanded(c));assert.deepEqual(generated,unwrap(generateExpanded(c)));assert.equal(new Set(generated.map(p=>p.id)).size,20);assert.equal(generated.length,20);
  let s=active(c);
  for(let i=0;i<c.count;i++){
   assert.equal(s.dispatch({type:'complete'}).ok,false);assert.equal(s.dispatch({type:'action',action:['next']}).ok,false);
   s=solve(s);tasks++;assert.equal(s.snapshot.state.completed,i+1);assert.equal(s.dispatch({type:'action',action:['check']}).ok,false);
   assert.equal(s.dispatch({type:'action',action:['hint']}).ok,false);
   if(i===0||i===c.count-1){const raw=recovery(s);boundedJson(raw);assert.deepEqual(unwrap(createExpandedPlay(c,raw)).snapshot,s.snapshot);}
   s=act(s,['next']);
  }
  s=unwrap(s.dispatch({type:'complete'}));assert.equal(s.snapshot.phase,'completed');assert.deepEqual(unwrap(createExpandedPlay(c,recovery(s))).snapshot,s.snapshot);boundedJson(recovery(s));
 }
 assert.equal(tasks,560);
});
test('first five tasks include bridge/complement, regroup/no-regroup, signed ten jumps, and decade sequences',()=>{
 const tasks=(family:ExpandedConfig['family'])=>unwrap(generateExpanded(defaultExpandedConfig(family,23))).map(p=>p.task);
 const joins=tasks('factory-build').filter((t):t is Extract<ExpandedTask,{kind:'join'}>=>t.kind==='join');assert.ok(joins.some(t=>t.left%10+t.right%10>=10));assert.ok(joins.some(t=>t.left%10+t.right%10<10));
 const splits=tasks('factory-break').filter((t):t is Extract<ExpandedTask,{kind:'split'}>=>t.kind==='split');assert.ok(splits.some(t=>t.target%10<t.right%10));assert.ok(splits.some(t=>t.target%10>=t.right%10));
 const frames=tasks('make-ten').filter((t):t is Extract<ExpandedTask,{kind:'frame'}>=>t.kind==='frame');assert.ok(frames.some(t=>t.add===null));assert.ok(frames.some(t=>t.add!==null&&t.given+t.add>10));
 const jumps=tasks('number-jump').filter((t):t is Extract<ExpandedTask,{kind:'jump'}>=>t.kind==='jump');assert.ok(jumps.some(t=>t.delta===10));assert.ok(jumps.some(t=>t.delta===-10));assert.ok(jumps.some(t=>t.missing==='start'));assert.ok(jumps.some(t=>t.missing==='end'));
 assert.ok(tasks('number-explorer').some(t=>t.kind==='sequence'&&Math.abs(t.delta)===10));
});
test('piece moves conserve totals; factory cannot create pieces, builder requires a different composition after a real trade',()=>{
 let s=active(defaultExpandedConfig('factory-build',2));let b=s.snapshot.state.board;assert.equal(b.kind,'pieces');if(b.kind!=='pieces')throw Error();const n=total(b.piles.left)+total(b.piles.right);
 assert.equal(s.dispatch({type:'action',action:['piece',1,1]}).ok,false);assert.equal(s.dispatch({type:'action',action:['move','right',5,1]}).ok,false);
 s=act(s,['move','right',10,1]);b=s.snapshot.state.board;if(b.kind!=='pieces')throw Error();assert.equal(total(b.piles.left)+total(b.piles.right),n);
 s=active(defaultExpandedConfig('number-builder',1));const t=s.snapshot.state.problems[0]!.task;if(t.kind!=='compose')throw Error();let remaining=Math.floor(t.target/10);while(remaining){const n=Math.min(10,remaining);s=act(s,['piece',10,n]);remaining-=n;}if(t.target%10)s=act(s,['piece',1,t.target%10]);
 s=actions(s,[['check'],['check']]);assert.equal(s.snapshot.state.completed,0);assert.equal(s.dispatch({type:'action',action:['piece',1,1]}).ok,false);const captured=s.snapshot.state.board;s=act(s,['reset']);assert.deepEqual(s.snapshot.state.board,captured);s=actions(s,[['trade','left','ten-to-ones'],['trade','left','ones-to-ten'],['check']]);assert.equal(s.snapshot.state.completed,0);s=actions(s,[['trade','left','ten-to-ones'],['check']]);assert.equal(s.snapshot.state.completed,1);
});
test('fixed frame counters and supply cannot be changed; wrong quantity cannot complete a round',()=>{
 let s=active(defaultExpandedConfig('make-ten',9));const t=s.snapshot.state.problems[0]!.task;if(t.kind!=='frame')throw Error();assert.equal(s.dispatch({type:'action',action:['cell',0]}).ok,false);s=act(s,['check']);assert.equal(s.snapshot.state.passed,false);s=solve(s);assert.equal(s.snapshot.state.passed,true);
 s=act(s,['next']);const bridge=s.snapshot.state.problems[1]!.task;if(bridge.kind!=='frame'||bridge.add===null)throw Error();for(let i=bridge.given;i<bridge.given+bridge.add;i++)s=act(s,['cell',i]);assert.equal(s.dispatch({type:'action',action:['cell',bridge.given+bridge.add]}).ok,false);
});
test('wrong answers, reset, hints and forged recovery are handled fail closed',()=>{
 const c=defaultExpandedConfig('balance-it',8);let s=active(c);const t=s.snapshot.state.problems[0]!.task;if(t.kind!=='truth')throw Error();s=actions(s,[['truth',t.left+t.right!==t.claimed],['check'],['hint'],['reset']]);assert.equal(s.snapshot.state.hintSeen,true);assert.equal(s.snapshot.state.checks,1);assert.equal(s.snapshot.state.passed,false);const raw=recovery(s);assert.deepEqual(unwrap(createExpandedPlay(c,raw)).snapshot,s.snapshot);
 assert.equal(createExpandedPlay({...c,seed:9},raw).ok,false);assert.equal(createExpandedPlay(defaultExpandedConfig('number-builder',8),raw).ok,false);
 for(const rounds of [[[['next']]],[[['check']],[['hint']]],[[['truth',true,'extra']]],[[['hint'],['hint']]],[[['number',121]]],[[['__proto__']]],[[['hint']],[]]])assert.equal(createExpandedPlay(c,{phase:'active',state:{config:c,rounds}}).ok,false);
 assert.equal(createExpandedPlay(c,{...raw,phase:'completed'}).ok,false);assert.equal(createExpandedPlay(c,{phase:'active',state:{...raw.state,completed:5}}).ok,false);
});
test('action budget reserves Next; max-count recovery remains within 64KiB',()=>{
 const c={...defaultExpandedConfig('balance-it',10),count:20};let s=active(c);
 for(let i=0;i<c.count;i++){
  // Fill the budget with ordinary resets, leaving room for a response, Check and Next.
  for(let j=0;j<maxRoundActions-3;j++)s=act(s,['reset']);s=solve(s);assert.equal(s.snapshot.state.rounds[i]!.length,maxRoundActions-1);s=act(s,['next']);assert.equal(s.snapshot.state.rounds[i]!.length,maxRoundActions);
 }
 s=unwrap(s.dispatch({type:'complete'}));const raw=recovery(s);boundedJson(raw);assert.deepEqual(unwrap(createExpandedPlay(c,raw)).snapshot,s.snapshot);
});

test('expanded checkpoint boundary: final Next completes atomically and terminal-active recovery fails',()=>{
 for(const family of expandedFamilies){const c={...defaultExpandedConfig(family,47),count:1};let s=solve(active(c));s=unwrap(expandedEdit(s,['next']));assert.equal(s.snapshot.phase,'completed');assert.deepEqual(unwrap(restoreExpandedPlay(c,recovery(s))).snapshot,s.snapshot);assert.equal(restoreExpandedPlay(c,{...recovery(s),phase:'active'}).ok,false);assert.equal(restoreExpandedPlay(c,{...recovery(s),phase:'suspended'}).ok,false);}
});
test('ordered triples vary presentation and include nonconsecutive values',()=>{
 const permutations=new Set<string>();let wide=false;
 for(let seed=0;seed<40;seed++){const t=unwrap(generateExpanded(defaultExpandedConfig('number-explorer',seed)))[1]!.task;if(t.kind!=='order')throw Error();const sorted=[...t.numbers].sort((a,b)=>a-b);permutations.add(t.numbers.map(n=>sorted.indexOf(n)).join(''));wide=wide||sorted[2]!-sorted[0]!>2;}
 assert.equal(permutations.size,6);assert.equal(wide,true);
});

test('acknowledged expanded history cannot be replaced with another valid log',()=>{
 const c={...defaultExpandedConfig('balance-it',43),count:1};let a=active(c);const t=a.snapshot.state.problems[0]!.task;if(t.kind!=='truth')throw Error();
 const first=act(a,['hint']),other=act(a,['truth',true]);assert.equal(validateExpandedTransition(c,recovery(a),recovery(first)).ok,true);assert.equal(validateExpandedTransition(c,recovery(first),recovery(other)).ok,false);assert.equal(validateExpandedTransition(c,recovery(first),recovery(first)).ok,false);
 a=act(first,['truth',t.left+t.right===t.claimed]);assert.equal(validateExpandedTransition(c,recovery(first),recovery(a)).ok,true);const passed=act(a,['check']);assert.equal(validateExpandedTransition(c,recovery(first),recovery(passed)).ok,false);assert.equal(validateExpandedTransition(c,recovery(a),recovery(passed)).ok,true);const done=unwrap(expandedEdit(passed,['next']));assert.equal(validateExpandedTransition(c,recovery(passed),recovery(done)).ok,true);assert.equal(validateExpandedTransition(c,recovery(done),recovery(a)).ok,false);
});
test('composition trade history at action budget remains compact and recovers exactly',()=>{
 const c={...defaultExpandedConfig('number-builder',0),count:20};let s=active(c);
 for(let i=0;i<c.count;i++){const t=s.snapshot.state.problems[i]!.task;if(t.kind!=='compose')throw Error();let n=Math.floor(t.target/10);while(n>0){const d=Math.min(n,10);s=act(s,['piece',10,d]);n-=d;}if(t.target%10)s=act(s,['piece',1,t.target%10]);s=act(s,['check']);
  while(s.snapshot.state.rounds[i]!.length<=maxRoundActions-5){s=act(s,['trade','left','ten-to-ones']);s=act(s,['trade','left','ones-to-ten']);}
  s=actions(s,[['trade','left','ten-to-ones'],['check']]);assert.equal(s.snapshot.state.passed,true);s=unwrap(expandedEdit(s,['next']));
 }
 const raw=recovery(s);boundedJson(raw);assert.deepEqual(unwrap(restoreExpandedPlay(c,raw)).snapshot,s.snapshot);
});
