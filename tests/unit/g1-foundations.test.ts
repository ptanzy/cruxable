import assert from 'node:assert/strict';
import { test } from 'vitest';
import {arithmeticAnswer,arithmeticWrong} from './g1-arithmetic-fixtures';
import {arithmeticTasks,evaluateArithmetic,familyFacts} from '../../packages/learning-foundations/src/adapter/starter-lessons';
import {createStarterLesson,lessonDefinition,starterLessonIds,validateLessonConfig} from '../../packages/learning-foundations/src/adapter/starter-lessons';
import type {LessonAction,Task,StarterLessonId} from '../../packages/learning-foundations/src/adapter/starter-lessons';
import {createNumberLab,chartCells,frameCounts,comparePans,discoveryComplete,lineWindow,lineDeltas,maxLineJumps,starterToolIds,validateToolConfig} from '../../packages/learning-foundations/src/adapter/number-lab';
import type {StarterToolId,WorkspaceAction} from '../../packages/learning-foundations/src/adapter/number-lab';
import type {Result} from '../../packages/learning-foundations/src/runtime/index';
const unwrap=<T>(r:Result<T>):T=>{if(!r.ok)throw Error(JSON.stringify(r.error));return r.value;};
const cfg=<T extends StarterLessonId|StarterToolId>(contentId:T)=>({contentId,contentVersion:1 as const});
const range=(n:number)=>Array.from({length:n},(_,i)=>i);
const correct=(t:Task):unknown=>{
    switch(t.kind){
        case 'count':return {selected:range(t.objects),numeral:t.objects};
        case 'join':return {selected:range(t.left+t.right),numeral:t.left+t.right};
        case 'group':return {selected:range(10),leftover:t.objects-10};
        case 'decimal':return {tens:Math.floor(t.target/10),ones:t.target%10};
        case 'partners':return {first:1,second:2};
        case 'equal':return {amount:t.target};
        case 'cardinality':return {numeral:t.objects};
        case 'write-number':return {numeral:t.quantity};
        case 'sequence':return {numeral:t.start+3*t.delta};
        case 'match-quantity':return {choice:t.choices.indexOf(t.target)};
        case 'order-three':return {order:[...t.numbers].sort((a,b)=>a-b)};
        default:return arithmeticAnswer(t);
    }
};
const activeLesson=(id:StarterLessonId)=>unwrap(unwrap(createStarterLesson(cfg(id))).dispatch({type:'start'}));
const activeTool=(id:StarterToolId)=>unwrap(unwrap(createNumberLab(cfg(id))).dispatch({type:'start'}));
test('G1: trusted lesson and tool configs refuse extra fields, versions, unknown IDs and executable objects',()=>{
    for(const id of starterLessonIds)assert.equal(validateLessonConfig(cfg(id)).ok,true);
    for(const id of starterToolIds)assert.equal(validateToolConfig(cfg(id)).ok,true);
    for(const fn of [validateLessonConfig,validateToolConfig])for(const v of [null,{},cfg('constructor' as StarterLessonId),{...cfg('same-amount'),contentVersion:2},{...cfg('number-pieces'),contentVersion:2},{...cfg('same-amount'),script:()=>1},{...cfg('number-pieces'),script:'alert(1)'},Object.create({contentId:'number-pieces',contentVersion:1}),{get contentId(){throw Error('accessor called');},contentVersion:1}])assert.equal(fn(v).ok,false);
});
test('G1: all 26 lessons require guided and two distinct independent tasks; recovery is deterministic',()=>{
    let tasks=0;
    for(const id of starterLessonIds){
        let a=activeLesson(id);const def=lessonDefinition(cfg(id));
        const independent=def.steps.filter(s=>s.purpose==='independent');assert.equal(independent.length,2);assert.notDeepEqual(independent[0]!.task,independent[1]!.task);
        const apply=(action:LessonAction)=>{a=unwrap(a.dispatch({type:'action',action}));};
        for(const s of def.steps){
            assert.equal(a.dispatch({type:'complete'}).ok,false);
            if(s.purpose==='guided'||s.purpose==='independent'){
                tasks++;assert.equal(a.dispatch({type:'action',action:{type:'advance'}}).ok,false);
                apply({type:'submit',response:correct(s.task)});assert.equal(a.snapshot.state.steps[a.snapshot.state.cursor]!.passed,true);
                assert.equal(a.dispatch({type:'action',action:{type:'submit',response:correct(s.task)}}).ok,false);
            } else assert.equal(a.dispatch({type:'action',action:{type:'submit',response:correct(s.task)}}).ok,false);
            apply({type:'advance'});
            const recovered=unwrap(createStarterLesson(cfg(id),JSON.parse(JSON.stringify(a.snapshot))));assert.deepEqual(recovered.snapshot,a.snapshot);
        }
        a=unwrap(a.dispatch({type:'complete'}));assert.equal(a.snapshot.phase,'completed');
        const recovered=unwrap(createStarterLesson(cfg(id),{phase:a.snapshot.phase,state:JSON.parse(JSON.stringify(a.snapshot.state))}));assert.deepEqual(recovered.snapshot,a.snapshot);
        assert.equal(a.dispatch({type:'complete'}).ok,false);
        assert.ok(new TextEncoder().encode(JSON.stringify(a.snapshot)).length<65536);
    }
    assert.equal(tasks,78);
});
test('G1: count responses reject duplicate/out-of-range objects, zero works, hint and retry order survives recovery',()=>{
    let a=activeLesson('count-the-objects');const apply=(action:LessonAction)=>{a=unwrap(a.dispatch({type:'action',action}));};
    apply({type:'advance'});
    for(const selected of [[0,0,1,2,3],[0,1,2,3,5],[-1],Array(5)])assert.equal(a.dispatch({type:'action',action:{type:'submit',response:{selected,numeral:5}}}).ok,false);
    apply({type:'submit',response:{selected:range(4),numeral:4}});apply({type:'hint'});apply({type:'submit',response:{selected:range(5),numeral:5}});
    const p=a.snapshot.state.steps[1]!;assert.deepEqual(p.submissions.map(s=>[s.correct,s.hintSeen,s.priorSubmission]),[[false,false,false],[true,true,true]]);
    const copy=JSON.parse(JSON.stringify(a.snapshot));assert.deepEqual(unwrap(createStarterLesson(cfg('count-the-objects'),copy)).snapshot,a.snapshot);
    for(const mutator of [(x:any)=>x.state.steps[1].submissions[0].correct=true,(x:any)=>x.state.steps[1].submissions[0].priorSubmission=true,(x:any)=>x.state.steps[1].hintSeen=false,(x:any)=>x.state.cursor=5,(x:any)=>x.state.steps[4].passed=true,(x:any)=>x.phase='completed']){
        const bad=JSON.parse(JSON.stringify(copy));mutator(bad);assert.equal(createStarterLesson(cfg('count-the-objects'),bad).ok,false);
    }
    assert.equal(createStarterLesson(cfg('same-amount'),copy).ok,false);
    apply({type:'advance'});apply({type:'advance'});apply({type:'submit',response:{selected:range(7),numeral:7}});apply({type:'advance'});apply({type:'submit',response:{selected:[],numeral:0}});assert.equal(a.snapshot.state.steps[4]!.passed,true);
});
test('G1: grouping exactly ten, canonical decimal representation and unordered partner alternatives',()=>{
    for(const [id,incorrect,right] of [
        ['groups-of-ten',{selected:range(9),leftover:3},{selected:range(10).map(i=>i+2),leftover:2}],
        ['tens-and-ones',{tens:0,ones:14},{tens:1,ones:4}],
        ['number-partners',{first:1,second:4},{first:0,second:2}],
        ['put-together',{selected:range(6),numeral:5},{selected:range(6),numeral:6}],
        ['same-amount',{amount:4},{amount:5}]
    ] as const){
        let a=activeLesson(id);a=unwrap(a.dispatch({type:'action',action:{type:'advance'}}));
        a=unwrap(a.dispatch({type:'action',action:{type:'submit',response:incorrect}}));assert.equal(a.snapshot.state.steps[1]!.passed,false);
        a=unwrap(a.dispatch({type:'action',action:{type:'submit',response:right}}));assert.equal(a.snapshot.state.steps[1]!.passed,true);
    }
    for(let first=0;first<=5;first++)for(let second=0;second<=5;second++){
        let a=activeLesson('number-partners');a=unwrap(a.dispatch({type:'action',action:{type:'advance'}}));
        a=unwrap(a.dispatch({type:'action',action:{type:'submit',response:{first,second}}}));
        assert.equal(a.snapshot.state.steps[1]!.passed,first!==second&&first+second!==5);
    }
});
test('G1: retry bound fails safely; incomplete and forged lesson recovery refused',()=>{
    let a=activeLesson('same-amount');a=unwrap(a.dispatch({type:'action',action:{type:'advance'}}));
    for(let i=0;i<32;i++)a=unwrap(a.dispatch({type:'action',action:{type:'submit',response:{amount:0}}}));
    assert.equal(a.dispatch({type:'action',action:{type:'submit',response:{amount:5}}}).ok,false);
    assert.deepEqual(unwrap(createStarterLesson(cfg('same-amount'),a.snapshot)).snapshot,a.snapshot);
    assert.equal(a.dispatch({type:'reset'}).ok,true);
});
test('G1: chart all 1000 exact multiple relations, ordinary 120, invalid input refusal',()=>{
    for(let k=1;k<=10;k++){
        const cells=unwrap(chartCells('patterns',k));const expected=Array.from({length:Math.floor(100/k)},(_,i)=>(i+1)*k);
        assert.deepEqual(cells.map(c=>c.number),range(100).map(i=>i+1));assert.deepEqual(cells.filter(c=>c.highlighted).map(c=>c.number),expected);
    }
    const ordinary=unwrap(chartCells('ordinary',1));assert.equal(ordinary.length,120);assert.equal(ordinary.at(-1)!.number,120);assert.ok(ordinary.every(c=>!c.highlighted));
    for(const k of [0,11,1.5,NaN,'3',null])assert.equal(chartCells('patterns',k).ok,false);
    let a=activeTool('number-chart');assert.equal(a.dispatch({type:'action',action:{type:'interval',interval:3}}).ok,false);
    a=unwrap(a.dispatch({type:'action',action:{type:'chart-mode',mode:'patterns'}}));a=unwrap(a.dispatch({type:'action',action:{type:'interval',interval:3}}));
    assert.equal(a.dispatch({type:'action',action:{type:'submit-discovery'}}).ok,false);
    assert.deepEqual(unwrap(createNumberLab(cfg('number-chart'),a.snapshot)).snapshot,a.snapshot);
});
const quantity=(pile:'left'|'right',denomination:1|5|10,count:number):WorkspaceAction=>({type:'quantity',action:{type:'add',pile,denomination,count}});
test('G1: number pieces conserve quantity, reject five, duplicate discovery and over-cap, remain active after success',()=>{
    let a=activeTool('number-pieces');const apply=(action:WorkspaceAction)=>{a=unwrap(a.dispatch({type:'action',action}));};
    apply(quantity('left',1,14));apply({type:'submit-discovery'});
    assert.equal(a.dispatch({type:'action',action:{type:'submit-discovery'}}).ok,false);
    assert.equal(a.dispatch({type:'action',action:quantity('right',5,1)}).ok,false);
    assert.equal(a.dispatch({type:'action',action:quantity('right',1,7)}).ok,false);
    apply({type:'quantity',action:{type:'exchange',pile:'left',recipe:'ones-to-ten'}});apply({type:'submit-discovery'});
    assert.equal(discoveryComplete(a.snapshot.state),true);assert.equal(a.snapshot.phase,'active');assert.equal(a.dispatch({type:'complete'}).ok,false);
    apply({type:'undo'});apply({type:'reset-workspace'});assert.equal(discoveryComplete(a.snapshot.state),true);
    assert.deepEqual(unwrap(createNumberLab(cfg('number-pieces'),a.snapshot)).snapshot,a.snapshot);
    const bad=JSON.parse(JSON.stringify(a.snapshot));bad.state.discoveries[1]=bad.state.discoveries[0];assert.equal(createNumberLab(cfg('number-pieces'),bad).ok,false);
});
test('G1: frame occupancy and color counts, two distinct splits not swapped duplicates',()=>{
    let a=activeTool('number-frames');const apply=(action:WorkspaceAction)=>{a=unwrap(a.dispatch({type:'action',action}));};
    for(let i=0;i<10;i++)apply({type:'cell',index:i,color:i<4?1:2});apply({type:'submit-discovery'});
    const w=a.snapshot.state.current;if(w.tool!=='number-frames')throw Error('wrong tool');assert.deepEqual(frameCounts(w.cells),{first:4,second:6,total:10});
    for(let i=0;i<10;i++)apply({type:'cell',index:i,color:i<4?2:1});assert.equal(a.dispatch({type:'action',action:{type:'submit-discovery'}}).ok,false);
    apply({type:'cell',index:0,color:1});apply({type:'submit-discovery'});assert.equal(discoveryComplete(a.snapshot.state),true);
    assert.equal(a.dispatch({type:'action',action:{type:'cell',index:20,color:1}}).ok,false);
    assert.deepEqual(unwrap(createNumberLab(cfg('number-frames'),a.snapshot)).snapshot,a.snapshot);
});
test('G1: balance pans independently editable and bounded; comparison and distinct equalities',()=>{
    let a=activeTool('balance-tool');const apply=(action:WorkspaceAction)=>{a=unwrap(a.dispatch({type:'action',action}));};
    assert.equal(a.dispatch({type:'action',action:{type:'submit-discovery'}}).ok,false);
    apply(quantity('left',10,2));apply(quantity('right',5,4));
    const w=a.snapshot.state.current;if(w.tool!=='balance-tool')throw Error('wrong tool');assert.equal(comparePans(w.piles),0);apply({type:'submit-discovery'});
    assert.equal(a.dispatch({type:'action',action:quantity('right',1,1)}).ok,false);
    apply({type:'quantity',action:{type:'exchange',pile:'right',recipe:'fives-to-ten'}});apply({type:'submit-discovery'});assert.equal(discoveryComplete(a.snapshot.state),true);
    assert.deepEqual(unwrap(createNumberLab(cfg('balance-tool'),a.snapshot)).snapshot,a.snapshot);
    const bad=JSON.parse(JSON.stringify(a.snapshot));bad.state.current.piles.right.tens=3;assert.equal(createNumberLab(cfg('balance-tool'),bad).ok,false);
});
test('G1: undo recovery validates the actual edit and rejects fabricated predecessors',()=>{
    let a=activeTool('number-pieces');a=unwrap(a.dispatch({type:'action',action:quantity('left',1,4)}));
    const original=JSON.parse(JSON.stringify(a.snapshot));assert.deepEqual(unwrap(createNumberLab(cfg('number-pieces'),original)).snapshot,a.snapshot);
    const wrongAction=JSON.parse(JSON.stringify(original));wrongAction.state.previous.action.action.count=3;
    assert.equal(createNumberLab(cfg('number-pieces'),wrongAction).ok,false);
    const wrongState=JSON.parse(JSON.stringify(original));wrongState.state.previous.workspace.piles.left.ones=3;
    assert.equal(createNumberLab(cfg('number-pieces'),wrongState).ok,false);
    const undone=unwrap(a.dispatch({type:'action',action:{type:'undo'}}));assert.deepEqual(undone.snapshot.state.current,activeTool('number-pieces').snapshot.state.current);
    assert.equal(undone.dispatch({type:'action',action:{type:'undo'}}).ok,false);
});

test('G1-02 rack: all 121 arrangements, bounds, ten discoveries and undo recovery',()=>{
    const action=(a:ReturnType<typeof activeTool>,action:WorkspaceAction)=>unwrap(a.dispatch({type:'action',action}));
    for(let x=0;x<=10;x++)for(let y=0;y<=10;y++){
        let a=activeTool('number-rack');if(x)a=action(a,{type:'rack-row',row:0,count:x});if(y)a=action(a,{type:'rack-row',row:1,count:y});
        assert.deepEqual(a.snapshot.state.current,{tool:'number-rack',rows:[x,y]});
        assert.deepEqual(unwrap(createNumberLab(cfg('number-rack'),a.snapshot)).snapshot,a.snapshot);
        assert.equal(a.dispatch({type:'action',action:{type:'submit-discovery'}}).ok,x+y===10);
    }
    let a=activeTool('number-rack');a=action(a,{type:'rack-row',row:0,count:2});a=action(a,{type:'rack-row',row:1,count:8});a=action(a,{type:'submit-discovery'});
    a=action(a,{type:'rack-row',row:0,count:8});a=action(a,{type:'rack-row',row:1,count:2});assert.equal(a.dispatch({type:'action',action:{type:'submit-discovery'}}).ok,false);
    a=action(a,{type:'rack-row',row:0,count:5});a=action(a,{type:'rack-row',row:1,count:5});a=action(a,{type:'submit-discovery'});assert.ok(discoveryComplete(a.snapshot.state));
    a=action(a,{type:'undo'});a=action(a,{type:'reset-workspace'});assert.deepEqual(a.snapshot.state.current,{tool:'number-rack',rows:[0,0]});assert.equal(a.snapshot.phase,'active');assert.ok(discoveryComplete(a.snapshot.state));
    for(const bad of [{type:'rack-row',row:2,count:5},{type:'rack-row',row:0,count:11},{type:'rack-row',row:1,count:-1},{type:'rack-row',row:0,count:1.5},{type:'rack-row',row:0,count:3,extra:1}])assert.equal(a.dispatch({type:'action',action:bad as WorkspaceAction}).ok,false);
});
test('G1-02 line: all 968 position/jump cases, no wrapping, bounded visible window',()=>{
    for(let pos=0;pos<=120;pos++){
        const window=lineWindow(pos);assert.equal(window.length,11);assert.ok(window.includes(pos));assert.ok(window.every((n,i)=>n>=0&&n<=120&&(i===0||n===window[i-1]!+1)));
        let a=activeTool('number-line');if(pos)a=unwrap(a.dispatch({type:'action',action:{type:'line-start',start:pos}}));
        for(const delta of lineDeltas){const result=a.dispatch({type:'action',action:{type:'line-jump',delta}});assert.equal(result.ok,pos+delta>=0&&pos+delta<=120);if(result.ok){assert.deepEqual(result.value.snapshot.state.current,{tool:'number-line',start:pos,position:pos+delta,jumps:[delta]});assert.deepEqual(unwrap(createNumberLab(cfg('number-line'),result.value.snapshot)).snapshot,result.value.snapshot);}}
    }
    for(const n of [-1,121,1.5,NaN])assert.throws(()=>lineWindow(n));
});
test('G1-02 line: meaningful distinct positive paths, bounded trail and tampered recovery refusal',()=>{
    let a=activeTool('number-line');const apply=(action:WorkspaceAction)=>{a=unwrap(a.dispatch({type:'action',action}));};
    apply({type:'line-jump',delta:10});apply({type:'submit-discovery'});apply({type:'line-start',start:0});apply({type:'line-jump',delta:5});apply({type:'line-jump',delta:5});apply({type:'submit-discovery'});assert.ok(discoveryComplete(a.snapshot.state));assert.equal(a.snapshot.phase,'active');
    const raw=JSON.parse(JSON.stringify(a.snapshot));raw.state.current.position=11;assert.equal(createNumberLab(cfg('number-line'),raw).ok,false);
    const invalidTrail=JSON.parse(JSON.stringify(a.snapshot));invalidTrail.state.current.jumps=[-1,1,10];assert.equal(createNumberLab(cfg('number-line'),invalidTrail).ok,false);
    apply({type:'line-start',start:60});for(let i=0;i<maxLineJumps;i++)apply({type:'line-jump',delta:i%2===0?1:-1});assert.equal(a.dispatch({type:'action',action:{type:'line-jump',delta:1}}).ok,false);assert.deepEqual(unwrap(createNumberLab(cfg('number-line'),a.snapshot)).snapshot,a.snapshot);apply({type:'undo'});apply({type:'line-jump',delta:-1});apply({type:'reset-workspace'});assert.ok(discoveryComplete(a.snapshot.state));
    let b=activeTool('number-line');const move=(action:WorkspaceAction)=>{b=unwrap(b.dispatch({type:'action',action}));};for(const delta of [5,2,2,1])move({type:'line-jump',delta});move({type:'submit-discovery'});move({type:'line-start',start:0});for(const delta of [1,2,5,2])move({type:'line-jump',delta});assert.equal(b.dispatch({type:'action',action:{type:'submit-discovery'}}).ok,false);
});
test('G1-02 Numbers: zero, reversed digits, 105, 120, sequence and ordering validators',()=>{
    const examples=[['how-many',{numeral:8},{numeral:9}],['read-the-number',{choice:0},{choice:2}],['write-the-number',{numeral:4},{numeral:40}],['count-on-and-back',{numeral:21},{numeral:15}],['numbers-to-120',{order:[101,100,99]},{order:[99,100,101]}]] as const;
    for(const [id,wrong,right] of examples){let a=activeLesson(id);const apply=(action:LessonAction)=>{a=unwrap(a.dispatch({type:'action',action}));};apply({type:'advance'});apply({type:'submit',response:wrong});assert.equal(a.snapshot.state.steps[1]!.passed,false);apply({type:'submit',response:right});assert.equal(a.snapshot.state.steps[1]!.passed,true);apply({type:'advance'});apply({type:'advance'});for(let i=3;i<=4;i++){const step=lessonDefinition(a.snapshot.state.config).steps[i]!;apply({type:'submit',response:correct(step.task)});assert.ok(a.snapshot.state.steps[i]!.passed);apply({type:'advance'});}}
    let a=activeLesson('numbers-to-120');a=unwrap(a.dispatch({type:'action',action:{type:'advance'}}));for(const order of [[99,99,101],[99,100,102],[99,100],[99,100,101,102]])assert.equal(a.dispatch({type:'action',action:{type:'submit',response:{order}}}).ok,false);
});

test('G1-02 all fifteen arithmetic topics: every authored example independently solved; wrong guided and independent answers rejected',()=>{
 let examples=0;
 for(const [id,topic] of Object.entries(arithmeticTasks)){
  for(const task of topic.tasks){const good=arithmeticAnswer(task),bad=arithmeticWrong(task);const checked=evaluateArithmetic(task,good as Record<string,unknown>),wrong=evaluateArithmetic(task,bad as Record<string,unknown>);assert.ok(checked.ok&&checked.value.correct,id);assert.ok(wrong.ok&&!wrong.value.correct,id);assert.equal(evaluateArithmetic(task,{...(good as object),extra:true}).ok,false);examples++;}
 }
 assert.equal(examples,60);
});
test('G1-02 composition and split accept equivalent constructive alternatives and reject invalid totals',()=>{
 for(let target=2;target<=120;target++){
  for(let tens=0;tens<=Math.floor(target/10);tens++){const result=evaluateArithmetic({kind:'compose',target},{tens,ones:target-tens*10});assert.ok(result.ok&&result.value.correct);}
  for(let first=1;first<target;first++){const result=evaluateArithmetic({kind:'split',target},{first,second:target-first});assert.ok(result.ok&&result.value.correct);}
  assert.equal(evaluateArithmetic({kind:'split',target},{first:1,second:target}).ok,false);
 }
 assert.equal(evaluateArithmetic({kind:'compose',target:120},{tens:12,ones:1}).ok,false);
});
test('G1-02 decimal operation validators cover every nonnegative subtraction and bounded sum through 100',()=>{
 let count=0;
 for(let a=0;a<=100;a++)for(let b=0;b<=100;b++)for(const op of ['+','-'] as const){const n=op==='+'?a+b:a-b;if(n<0||n>100)continue;const t={kind:'regroup',left:a,right:b,op} as const;const good=arithmeticAnswer(t) as Record<string,unknown>;const check=evaluateArithmetic(t,good);assert.ok(check.ok&&check.value.correct);const wrong=evaluateArithmetic(t,{...good,exchanges:1-Number(good.exchanges)});assert.ok(!wrong.ok||!wrong.value.correct);count++;}
 assert.equal(count,10302);
});
test('G1-02 fact families deduplicate equal parts, reject unrelated true facts and reject duplicate indices',()=>{
 for(const [a,b] of [[0,8],[4,4],[2,5],[0,0]] as const){const t={kind:'family',left:a,right:b} as const;const facts=familyFacts(t),good=arithmeticAnswer(t) as {facts:number[]};assert.equal(new Set(facts.map(f=>f.text)).size,facts.length);assert.equal(good.facts.length,a===b?2:4);const wrong=facts.findIndex(f=>!f.member);assert.ok(wrong>=0);const check=evaluateArithmetic(t,{facts:[...good.facts,wrong]});assert.ok(check.ok&&!check.value.correct);assert.equal(evaluateArithmetic(t,{facts:[...good.facts,good.facts[0]]}).ok,false);}
});
test('G1-02 take-away identities, bridge conservation, signed walk boundaries and unique missing values',()=>{
 for(const bad of [{removed:[1,1],numeral:3},{removed:[6],numeral:3},{removed:[-1],numeral:3}])assert.equal(evaluateArithmetic({kind:'take',objects:5,remove:2},bad).ok,false);
 assert.equal(evaluateArithmetic({kind:'walk',start:0,delta:1},{moves:-1,numeral:0}).ok,false);
 assert.equal(evaluateArithmetic({kind:'bridge',left:8,right:5},{toTen:3,rest:2,numeral:13}).ok,false);
 const bridge=evaluateArithmetic({kind:'bridge',left:8,right:5},{toTen:2,rest:2,numeral:13});assert.ok(bridge.ok&&!bridge.value.correct);
 for(const task of arithmeticTasks['find-the-missing-number'].tasks){let correct=0;for(let n=0;n<=120;n++){const v=evaluateArithmetic(task,{numeral:n});if(v.ok&&v.value.correct)correct++;}assert.equal(correct,1);}
});
