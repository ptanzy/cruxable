import assert from 'node:assert/strict';
import {test} from 'vitest';
import {createExpandedPlay,defaultExpandedConfig,expandedEdit,restoreExpandedPlay,encodeExpandedRecovery,expandedFamilies} from '../../packages/learning-foundations/src/adapter/expanded-play';
import type {ExpandedAction,ExpandedFamily} from '../../packages/learning-foundations/src/adapter/expanded-play';
import type {Result} from '../../packages/learning-foundations/src/runtime/index';
import {checkedScene} from '../../apps/elementary/src/number-lab/expanded-feedback';
const unwrap=<T>(r:Result<T>):T=>{if(!r.ok)throw Error(JSON.stringify(r.error));return r.value;};
const start=(family:ExpandedFamily,seed=1)=>unwrap(unwrap(createExpandedPlay(defaultExpandedConfig(family,seed))).dispatch({type:'start'}));
const act=(g:ReturnType<typeof start>,a:ExpandedAction)=>unwrap(expandedEdit(g,a));
const state=(g:ReturnType<typeof start>)=>g.snapshot.state;
test('expanded feedback is absent until Check, invalidated by later edits and derived on recovery',()=>{
 for(const family of expandedFamilies){let g=start(family);assert.equal(checkedScene(state(g)),null);const t=state(g).problems[0]!.task;
  const a:ExpandedAction=t.kind==='compose'?['piece',10,1]:t.kind==='join'?['move','right',10,1]:t.kind==='split'?['move','left',10,1]:t.kind==='frame'?['cell',t.given]:t.kind==='jump'?['jump',t.delta]:t.kind==='truth'?['truth',false]:t.kind==='compare'?['relation','=']:['hint'];
  g=act(g,a);assert.equal(checkedScene(state(g)),null);g=act(g,['check']);const checked=checkedScene(state(g));assert.ok(checked,family);
  const recovered=unwrap(restoreExpandedPlay(state(g).config,{phase:g.snapshot.phase,state:encodeExpandedRecovery(state(g))}));assert.deepEqual(checkedScene(state(recovered)),checked);
  if(!state(g).passed){g=act(g,['reset']);assert.equal(checkedScene(state(g)),null);}
 }
});
test('checked scale reports actual side totals for truth questions, not the selected truth value',()=>{
 const balances=new Set<string>();for(let seed=0;seed<100;seed++){let g=start('balance-it',seed);const t=state(g).problems[0]!.task;assert.equal(t.kind,'truth');if(t.kind!=='truth')throw Error();
  g=act(g,['truth',t.left+t.right!==t.claimed]);assert.equal(checkedScene(state(g)),null);g=act(g,['check']);const scene=checkedScene(state(g));assert.ok(scene);const side=t.left+t.right===t.claimed?'equal':t.left+t.right>t.claimed?'left':'right';assert.equal(scene.balance,side);assert.equal(scene.text,`${t.left+t.right} on the left. ${t.claimed} on the right.`);assert.equal(scene.label,undefined);balances.add(side);
 }assert.equal(balances.size,3);
});
test('completed factory consequence appears only after canonical conserved order is checked',()=>{
 let g=start('factory-build',3);const t=state(g).problems[0]!.task;if(t.kind!=='join')throw Error();const tens=Math.floor(t.right/10),ones=t.right%10;
 if(tens)g=act(g,['move','right',10,tens]);if(ones)g=act(g,['move','right',1,ones]);if(t.left%10+ones>=10)g=act(g,['trade','left','ones-to-ten']);assert.equal(checkedScene(state(g)),null);assert.equal(state(g).completed,0);g=act(g,['check']);assert.equal(state(g).completed,1);assert.deepEqual(checkedScene(state(g)),{text:`${t.left+t.right} here. 0 there. ${t.left+t.right} in all.`,label:'Order ready!'});
});
test('missing-value scale and explorer order/sequence consequences reflect checked responses only',()=>{
 let game=start('balance-it',17);const first=state(game).problems[0]!.task;if(first.kind!=='truth')throw Error();game=act(act(act(game,['truth',first.left+first.right===first.claimed]),['check']),['next']);const t=state(game).problems[1]!.task;if(t.kind!=='missing')throw Error();assert.equal(checkedScene(state(game)),null);game=act(game,['check']);assert.equal(checkedScene(state(game)),null);const n=t.sum-(t.otherSide??t.left);game=act(game,['number',n-1]);assert.equal(checkedScene(state(game)),null);game=act(game,['check']);assert.equal(checkedScene(state(game))?.balance,t.otherSide===null?'right':'left');game=act(game,['number',n]);assert.equal(checkedScene(state(game)),null);game=act(game,['check']);assert.equal(checkedScene(state(game))?.balance,'equal');assert.equal(state(game).completed,2);
 let g=start('number-explorer',9);const compare=state(g).problems[0]!.task;if(compare.kind!=='compare')throw Error();g=act(act(act(g,['relation',compare.left===compare.right?'=':compare.left<compare.right?'<':'>']),['check']),['next']);const order=state(g).problems[1]!.task;if(order.kind!=='order')throw Error();const sorted=[...order.numbers].sort((a,b)=>a-b);for(const n of [...sorted].reverse())g=act(g,['pick',n]);assert.equal(checkedScene(state(g)),null);g=act(g,['check']);assert.equal(checkedScene(state(g))?.text,`Your path: ${[...sorted].reverse().join(' → ')}.`);assert.equal(checkedScene(state(g))?.label,undefined);g=act(g,['reset']);for(const n of sorted)g=act(g,['pick',n]);g=act(g,['check']);assert.equal(checkedScene(state(g))?.label,'Path open!');g=act(g,['next']);const seq=state(g).problems[2]!.task;if(seq.kind!=='sequence')throw Error();const answer=seq.start+3*seq.delta;g=act(g,['number',answer]);assert.equal(checkedScene(state(g)),null);g=act(g,['check']);assert.equal(checkedScene(state(g))?.label,'Next stepping stone found!');
});
