import { test } from 'vitest';
import assert from 'node:assert/strict';
import { assembly, assemble, groupTotal, groupValue, moveGroup, separate } from '../../packages/learning-foundations/src/domain/number-groups';
import { frame, frameTotal, setCell } from '../../packages/learning-foundations/src/domain/ten-frame';
import { createFactoryBuild, defaultFactoryBuildConfig, factoryBuildDefinition, generateFactoryBuild } from '../../packages/learning-foundations/src/adapter/factory-build';
import { createFactoryBreak, defaultFactoryBreakConfig, factoryBreakDefinition, generateFactoryBreak } from '../../packages/learning-foundations/src/adapter/factory-break';
import { createMakeTen, defaultMakeTenConfig, makeTenDefinition, generateMakeTen } from '../../packages/learning-foundations/src/adapter/make-ten';
import type { State, Action, Config } from '../../packages/learning-foundations/src/adapter/factory-build';
import type { Result } from '../../packages/learning-foundations/src/runtime/index';
const get=<T>(r:Result<T>):T=>{if(!r.ok)throw Error(`${r.error.code}: ${r.error.path}`);return r.value;};
const initial=(r:ReturnType<typeof createFactoryBuild>)=>get(get(r).dispatch({type:'start'}));
type Game=ReturnType<typeof initial>;
const act=(g:Game,a:Action)=>get(g.dispatch({type:'action',action:a}));
function solution(values:readonly number[],target:number):number[]|null{
    function choose(i:number,left:number,selected:number[]):number[]|null{if(left===0)return selected.length>=2?selected:null;if(i===values.length||left<0)return null;return choose(i+1,left-values[i]!,[...selected,i])??choose(i+1,left,selected);}
    return choose(0,target,[]);
}
function solve(g:Game):Game{const s=g.snapshot.state,p=s.problems[s.index]!;if(p.kind==='factory-build'){for(const id of solution(p.values,p.target)!)g=act(g,{type:'load',id});}else if(p.kind==='factory-break'){g=act(g,{type:'boundary',id:p.pair[1]});}else for(let i=p.given;i<10;i++)g=act(g,{type:'fill',id:i});return act(g,{type:'check'});}

test('WU04 M01 exact group bounds and strict invalid input',()=>{
    for(let i=1;i<=10;i++)assert.equal(groupValue(i),true);
    for(const v of [0,-1,11,1.1,NaN,Infinity,'5',null,undefined])assert.equal(groupValue(v),false);
    for(const values of [[2],[1,2],[0,1,1],[1,NaN],[1,1,11],Array(21).fill(1),Array(2)])assert.equal(assembly(2,values).ok,false);
    assert.equal(assembly(10,[1,2,3,4,5]).ok,false);assert.equal(assembly(10,[9,9,9]).ok,false);
});
test('WU04 M02 exhaustive bounded inventory multisets and selected submultisets',()=>{
    let inventoryCases=0,selectionCases=0;
    for(let target=2;target<=10;target++){
        function inventories(next:number,left:number,values:number[]){
            if(values.length>=2){
                const witness=solution(values,target),r=assembly(target,values);assert.equal(r.ok,!!witness);inventoryCases++;
                if(r.ok){const original=r.value;
                    function selections(from:number,loaded:number,state:typeof original){
                        const done=assemble(state);assert.equal(done.ok,loaded===target&&state.loaded.length>=2);selectionCases++;
                        if(done.ok){assert.equal(done.value.finished?.value,loaded);assert.equal(groupTotal(done.value.supply)+done.value.finished!.value,groupTotal(original.supply));assert.equal(done.value.loaded.length,0);}
                        for(let i=from;i<values.length;i++){if(i>from&&values[i]===values[i-1])continue;const value=values[i]!;if(loaded+value>10)continue;const nextState=get(moveGroup(state,i,true));assert.equal(groupTotal(nextState.loaded),loaded+value);assert.equal(groupTotal(nextState.supply)+groupTotal(nextState.loaded),groupTotal(original.supply));selections(i+1,loaded+value,nextState);}
                    }
                    selections(0,0,original);
                }
            }
            for(let v=next;v<target&&v<=left;v++){const a=[...values,v];if(new Set(a).size<=4)inventories(v,left-v,a);}
        }
        inventories(1,20,[]);
    }
    assert.ok(inventoryCases>1000&&selectionCases>10000);console.log('WU04_ASSEMBLY_ENUMERATION '+JSON.stringify({inventoryCases,selectionCases}));
});
test('WU04 M02 physical piece identity, over-cap, duplicate and return',()=>{
    let s=get(assembly(8,[3,4,4,5]));const before=s;s=get(moveGroup(s,1,true));assert.equal(moveGroup(s,1,true).ok,false);assert.equal(moveGroup(s,99,true).ok,false);s=get(moveGroup(s,2,true));assert.equal(moveGroup(s,3,true).ok,false);assert.deepEqual(get(moveGroup(get(moveGroup(s,2,false)),1,false)),before);assert.equal(get(assemble(s)).finished?.value,8);s=get(moveGroup(get(moveGroup(before,0,true)),3,true));assert.equal(get(assemble(s)).finished?.value,8);
});
test('WU04 M03 all 45 split boundaries and invalid positions',()=>{
    let count=0;for(let n=2;n<=10;n++){for(let k=1;k<n;k++){assert.deepEqual(get(separate(n,k)),[k,n-k]);count++;}for(const k of [0,n,-1,1.5,NaN,Infinity])assert.equal(separate(n,k).ok,false);}assert.equal(count,45);
});
test('WU04 M04 all 1022 ten-frame occupancy subsets, immutability and exact totals',()=>{
    let count=0;for(let given=1;given<=9;given++){const base=get(frame(given));for(let mask=0;mask<2**(10-given);mask++){let f=base;let added=0;for(let i=given;i<10;i++)if(mask&(1<<(i-given))){f=get(setCell(f,i,true));added++;assert.equal(setCell(f,i,true).ok,false);}assert.equal(frameTotal(f),given+added);for(let i=0;i<given;i++)assert.equal(setCell(f,i,false).ok,false);for(let i=given;i<10;i++)if(f.cells[i])f=get(setCell(f,i,false));assert.deepEqual(f,base);count++;}}assert.equal(count,1022);for(const v of [0,10,NaN,-1,Infinity])assert.equal(frame(v).ok,false);assert.equal(setCell(get(frame(5)),10,true).ok,false);
});
const games=[{kind:'build',config:defaultFactoryBuildConfig,definition:factoryBuildDefinition,create:createFactoryBuild,generate:generateFactoryBuild},{kind:'break',config:defaultFactoryBreakConfig,definition:factoryBreakDefinition,create:createFactoryBreak,generate:generateFactoryBreak},{kind:'ten',config:defaultMakeTenConfig,definition:makeTenDefinition,create:createMakeTen,generate:generateMakeTen}] as const;
test('WU04 G01/G02 deterministic solvable progressive and restricted generation',()=>{
    for(const g of games){for(const seed of [0,1,19,123456,0xffffffff]){const config={...g.config(seed),count:20};const p=get(g.generate(config));assert.deepEqual(p,get(g.generate(config)));assert.equal(p.length,20);assert.equal(new Set(p.map(x=>x.id)).size,20);for(let i=0;i<p.length;i++){const v=p[i]!;if(v.kind==='factory-build'){assert.ok(solution(v.values,v.target));assert.ok(v.values.reduce((a,b)=>a+b,0)<=20);assert.ok(new Set(v.values).size<=4);assert.ok(v.values.every(x=>x<v.target));}else if(v.kind==='factory-break'){assert.equal(v.pair[0]+v.pair[1],v.target);}else assert.ok(v.given>=1&&v.given<=9);if(i){const {id:_,...a}=v;const {id:__,...b}=p[i-1]!;assert.notDeepEqual(a,b);}}}}
    const constrained={...defaultFactoryBuildConfig(7),allowedValues:[1,5],targets:[5,10],count:20};for(const p of get(generateFactoryBuild(constrained)))if(p.kind==='factory-build')assert.ok(p.values.every(v=>v===1||v===5));
    for(const difficulty of ['introductory','developing','standard'] as const){const c={...defaultFactoryBuildConfig(9),difficulty,targets:[5,10],count:10};for(const p of get(generateFactoryBuild(c)))if(p.kind==='factory-build')assert.ok(p.values.every(v=>difficulty==='standard'||(difficulty==='developing'?v<=5:v===1||v===5)));}
});
test('WU04 G03 strict config and envelope validation',()=>{
    for(const g of games){const c=g.config(1);for(const v of [{...c,count:0},{...c,count:21},{...c,seed:-1},{...c,seed:2**32},{...c,seed:NaN},{...c,difficulty:'unknown'},{...c,allowedValues:[1,1]},{...c,allowedValues:[]},{...c,targets:[1.5]},{...c,extra:true},{...c,allowedValues:Array(33).fill(1)},null,'{"bad":true}'])assert.equal(g.generate(v).ok,false);const e=g.definition(c);assert.equal(g.create({...e,activityId:'wrong'}).ok,false);assert.equal(g.create({...e,skillIds:['math.number.place-value']}).ok,false);assert.equal(g.create({...e,schemaVersion:2}).ok,false);assert.equal(g.create({...e,config:{...c,script:'x'}}).ok,false);}
    assert.equal(generateFactoryBuild({...defaultFactoryBuildConfig(0),allowedValues:[4],targets:[5]}).ok,false);assert.equal(generateFactoryBreak({...defaultFactoryBreakConfig(0),allowedValues:[2],targets:[5]}).ok,false);assert.equal(generateMakeTen({...defaultMakeTenConfig(0),allowedValues:[1],targets:[2]}).ok,false);
});
test('WU04 G04 all three sessions count 1/5/20 explicit checks, no duplicate completion, fresh replay',()=>{
    for(const g of games)for(const count of [1,5,20]){let activity=initial(g.create(g.definition({...g.config(19),count})));for(let i=0;i<count;i++){assert.equal(activity.snapshot.state.completed,i);activity=solve(activity);assert.equal(activity.snapshot.state.completed,i+1);assert.equal(activity.dispatch({type:'action',action:{type:'check'}}).ok,false);activity=act(activity,{type:'next'});}assert.equal(activity.snapshot.state.phase,'finished');const done=get(activity.dispatch({type:'complete'}));assert.equal(done.snapshot.phase,'completed');assert.equal(done.dispatch({type:'complete'}).ok,false);const fresh=initial(g.create(g.definition({...g.config(20),count})));assert.equal(fresh.snapshot.state.completed,0);assert.notEqual(fresh.snapshot.state.problems[0]!.id,done.snapshot.state.problems[0]!.id);}
});
test('WU04 M05/G05 wrong split is valid math, retry original, hints/attempts survive reset',()=>{
    const config={...defaultFactoryBreakConfig(3),targets:[10],count:1};let a=initial(createFactoryBreak(factoryBreakDefinition(config)));const p=a.snapshot.state.problems[0]!;if(p.kind!=='factory-break')throw Error('wrong problem');const wrong=Array.from({length:9},(_,i)=>i+1).find(v=>v!==p.pair[0]&&v!==p.pair[1])!;
    assert.equal(a.dispatch({type:'action',action:{type:'check'}}).ok,false);assert.equal(a.dispatch({type:'action',action:{type:'load-original'}}).ok,false);assert.equal(a.dispatch({type:'action',action:{type:'check'}}).ok,false);a=act(a,{type:'hint'});a=act(a,{type:'boundary',id:wrong});a=act(a,{type:'check'});assert.equal(a.snapshot.state.phase,'retry');assert.equal(a.snapshot.state.completed,0);assert.equal(a.snapshot.state.observation.incorrect,1);a=act(a,{type:'retry'});assert.deepEqual(a.snapshot.state.board,{kind:'factory-break',loaded:true,boundary:null,parts:null});assert.equal(a.snapshot.state.observation.assisted,true);assert.equal(a.snapshot.state.observation.incorrect,1);a=solve(a);assert.equal(a.snapshot.state.completed,1);assert.equal(a.snapshot.state.observations[0]?.assisted,true);
});
test('WU04 M05 bounded history and reset preserves prior completion',()=>{
    let g=initial(createMakeTen(makeTenDefinition(defaultMakeTenConfig(3))));g=solve(g);g=act(g,{type:'next'});const p=g.snapshot.state.problems[1]!;if(p.kind!=='make-ten')throw Error('wrong kind');for(let i=0;i<140;i++){g=act(g,{type:'fill',id:p.given});g=act(g,{type:'empty',id:p.given});}assert.equal(g.snapshot.state.history.length,120);g=act(g,{type:'undo'});g=act(g,{type:'hint'});g=act(g,{type:'reset'});assert.equal(g.snapshot.state.completed,1);assert.equal(g.snapshot.state.observation.assisted,true);assert.equal(g.snapshot.state.history.length,0);
});
test('WU04 invalid action fails closed and valid incomplete check preserves editable board',()=>{
    let g=initial(createFactoryBuild(factoryBuildDefinition(defaultFactoryBuildConfig(1))));const s=g.snapshot.state;assert.equal(g.dispatch({type:'action',action:{type:'load',id:999}}).ok,false);assert.equal(g.snapshot.state,s);g=act(g,{type:'check'});assert.equal(g.snapshot.state.phase,'playing');assert.equal(g.snapshot.state.board,s.board);assert.equal(g.snapshot.state.observation.incorrect,1);
});

test('WU05 R4 Make Ten supports 15 cells without changing the ten-frame contract',()=>{
    for(let given=1;given<=9;given++){
        const config={...defaultMakeTenConfig(0),targets:[given],count:1};
        let g=initial(createMakeTen(makeTenDefinition(config)));
        const initialBoard=g.snapshot.state.board;
        if(initialBoard.kind!=='make-ten')throw Error('wrong board');
        assert.equal(initialBoard.frame.cells.length,15);
        assert.equal(get(frame(given)).cells.length,10);
        const denied=(a:Action)=>assert.equal(g.dispatch({type:'action',action:a}).ok,false);
        for(let i=0;i<given;i++)denied({type:'empty',id:i});
        for(const i of [-1,15,16,NaN,1.5])denied({type:'fill',id:i});
        for(let i=given;i<15;i++){
            g=act(g,{type:'fill',id:i});denied({type:'fill',id:i});
            assert.equal(g.snapshot.state.phase,'playing');assert.equal(g.snapshot.state.completed,0);
            if(i>=10){g=act(g,{type:'check'});assert.equal(g.snapshot.state.phase,'playing');assert.match(g.snapshot.state.message,/more than ten/);}
        }
        denied({type:'fill',id:15});
        g=act(g,{type:'hint'});assert.match(g.snapshot.state.message,/removing 5 counters/);
        g=act(g,{type:'empty',id:14});denied({type:'empty',id:14});g=act(g,{type:'undo'});
        const full=g.snapshot.state.board;if(full.kind!=='make-ten')throw Error('wrong board');assert.equal(full.frame.cells.filter(Boolean).length,15);
        g=act(g,{type:'reset'});assert.deepEqual(g.snapshot.state.board,initialBoard);
        // A noncontiguous valid representation must still be assessed by total, not by full rows.
        for(let i=given;i<10;i++)g=act(g,{type:'fill',id:i});
        g=act(g,{type:'empty',id:9});g=act(g,{type:'fill',id:14});
        assert.equal(g.snapshot.state.phase,'playing');g=act(g,{type:'check'});assert.equal(g.snapshot.state.phase,'success');assert.equal(g.snapshot.state.completed,1);
        denied({type:'empty',id:14});g=act(g,{type:'next'});assert.equal(g.snapshot.state.phase,'finished');
    }
});
