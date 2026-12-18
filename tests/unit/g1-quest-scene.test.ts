import assert from 'node:assert/strict';
import {test} from 'vitest';
import {createQuest,defaultQuestConfig,questEdit,restoreQuest,encodeQuestRecovery,needsAddress,currentMapClue} from '../../packages/learning-foundations/src/adapter/number-quests';
import type {QuestAction,QuestFamily,QuestActivity} from '../../packages/learning-foundations/src/adapter/number-quests';
import type {Result} from '../../packages/learning-foundations/src/runtime/index';
import {checkedQuest,mapTrail} from '../../apps/elementary/src/number-lab/quest-scene';
const unwrap=<T>(r:Result<T>):T=>{if(!r.ok)throw Error(JSON.stringify(r.error));return r.value;};
const start=(f:QuestFamily,seed:number)=>unwrap(unwrap(createQuest(defaultQuestConfig(f,seed))).dispatch({type:'start'}));
const act=(g:QuestActivity,a:QuestAction)=>unwrap(questEdit(g,a));
const s=(g:QuestActivity)=>g.snapshot.state;
const recover=(g:QuestActivity)=>unwrap(restoreQuest(s(g).config,{phase:g.snapshot.phase,state:encodeQuestRecovery(s(g))}));
function enter(g:QuestActivity,n:number){for(const d of String(n))g=act(g,['digit',Number(d)]);return g;}
test('map trail reveals only checked destinations and preserves repeated stops and recovery',()=>{
 for(let seed=0;seed<32;seed++){let g=start('treasure-map',seed);for(let i=0;i<5;i++){
  const t=s(g).problems[i]!.task;if(t.kind!=='map')throw Error();assert.equal(checkedQuest(s(g)),null);assert.deepEqual(mapTrail(s(g)),t.start===null?[]:[t.start]);
  if(t.mode==='blank'){g=enter(g,t.target===1?2:1);assert.equal(checkedQuest(s(g)),null);g=act(g,['check']);assert.equal(checkedQuest(s(g))?.status,'Try again.');assert.deepEqual(mapTrail(s(g)),[]);g=act(g,['clear']);assert.equal(checkedQuest(s(g)),null);g=act(enter(g,t.target),['check']);}
  else if(t.clues.length){for(const d of t.clues){const at=s(g).path.at(-1)!;assert.equal(currentMapClue(t,s(g).path),d);const wrong=at;g=act(g,['select',wrong]);g=act(g,['check']);assert.equal(checkedQuest(s(g))?.detail,`From ${at} to ${wrong}: 0. Look at the clue.`);const before=[...mapTrail(s(g))];g=act(g,['select',at+d]);assert.equal(checkedQuest(s(g)),null);assert.deepEqual(mapTrail(s(g)),before);g=act(g,['check']);assert.deepEqual(mapTrail(s(g)),[...before,at+d]);assert.deepEqual(mapTrail(s(recover(g))),mapTrail(s(g)));}}
  else{g=act(g,['select',t.target===1?2:1]);g=act(g,['check']);assert.equal(checkedQuest(s(g))?.status,'Try again.');assert.deepEqual(mapTrail(s(g)),[]);g=act(g,['select',t.target]);assert.deepEqual(mapTrail(s(g)),[]);g=act(g,['check']);}
  assert.equal(checkedQuest(s(g))?.status,'Treasure found!');assert.equal(mapTrail(s(g)).at(-1),t.target);assert.deepEqual(checkedQuest(s(recover(g))),checkedQuest(s(g)));assert.equal(s(g).completed,i+1);g=act(g,['next']);
 }assert.equal(checkedQuest(s(g)),null);}
});
test('post feedback distinguishes address check, selection and delivery, with no draft consequence',()=>{
 for(let seed=0;seed<32;seed++){let g=start('number-post',seed);for(let i=0;i<5;i++){
  const t=s(g).problems[i]!.task;if(t.kind!=='post')throw Error();assert.equal(checkedQuest(s(g)),null);
  if(needsAddress(t)){g=act(enter(g,t.target===0?1:0),['check']);assert.equal(checkedQuest(s(g))?.status,'Try again.');g=act(g,['clear']);assert.equal(checkedQuest(s(g)),null);g=act(enter(g,t.target),['check']);assert.equal(checkedQuest(s(g))?.status,'Address ready!');assert.equal(s(g).completed,i);assert.deepEqual(checkedQuest(s(recover(g))),checkedQuest(s(g)));}
  const wrong=t.options.find(n=>n!==t.target)!;g=act(g,['select',wrong]);assert.equal(checkedQuest(s(g)),null);g=act(g,['check']);assert.deepEqual(checkedQuest(s(g)),{status:'Try again.',detail:`Mailbox ${wrong}. Match its number to the parcel.`});assert.equal(s(g).completed,i);g=act(g,['select',t.target]);assert.equal(checkedQuest(s(g)),null);g=act(g,['check']);assert.deepEqual(checkedQuest(s(g)),{status:'Mail delivered!',detail:`Delivered to ${t.target}.`});assert.deepEqual(checkedQuest(s(recover(g))),checkedQuest(s(g)));assert.equal(s(g).completed,i+1);g=act(g,['next']);
 }assert.equal(checkedQuest(s(g)),null);}
});

test('Number Balancer checked feedback survives recovery and disappears on an edit',()=>{
 let g=start('number-balancer',42);assert.equal(checkedQuest(s(g)),null);g=act(g,['check']);assert.deepEqual(checkedQuest(s(g)),{status:'Keep moving digits.',detail:'The total stays the same.'});assert.deepEqual(checkedQuest(s(recover(g))),checkedQuest(s(g)));g=act(g,['move',1,10]);assert.equal(checkedQuest(s(g)),null);g=act(g,['move',1,1]);assert.equal(checkedQuest(s(g)),null);g=act(g,['check']);assert.deepEqual(checkedQuest(s(g)),{status:'Both sides match!',detail:'44 = 44.'});assert.deepEqual(checkedQuest(s(recover(g))),checkedQuest(s(g)));
});
