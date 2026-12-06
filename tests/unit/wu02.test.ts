import assert from 'node:assert/strict';
import { test } from 'vitest';
import { advance, applyQuantityAction, createHistory, checkedTotal, decimal, emptyPiles, equalsTarget, quantity, recipes, reset, total, undo, validateQuantity } from '../../packages/learning-foundations/src/domain/index';
import type { Constraints, Denomination, Piles, Quantity, QuantityAction, Recipe, Result } from '../../packages/learning-foundations/src/domain/index';
import { createComposition, generateProblem, observe, syntheticEnvelope, validateComposition } from '../../packages/learning-foundations/src/adapter/index';
import { createSkillCatalog, plainJson, skills } from '../../packages/learning-foundations/src/content/index';
import { createActivity, createRegistry, fail, ok } from '../../packages/learning-foundations/src/runtime/index';
import type { Activity, ActivityDescriptor, Command } from '../../packages/learning-foundations/src/runtime/index';
const unwrap = <T>(r: Result<T>): T => { if (!r.ok) throw new Error(JSON.stringify(r.error)); return r.value; };
const reject = (r: Result<unknown>, code?: string) => { assert.equal(r.ok, false); if (!r.ok) { assert.ok(r.error.path); if (code) assert.equal(r.error.code, code); } };
const c: Constraints = Object.freeze({ denominations: Object.freeze([1,5,10] as const), maxTotal: 120 });
const pile = (left: Quantity, right = quantity()): Piles => Object.freeze({ left, right });
const add = (denomination: Denomination, count = 1): QuantityAction => ({ type: 'add', pile: 'left', denomination, count });
const remove = (denomination: Denomination, count = 1): QuantityAction => ({ type: 'remove', pile: 'left', denomination, count });
const exchange = (recipe: Recipe): QuantityAction => ({ type: 'exchange', pile: 'left', recipe });
const independent = (q: Quantity) => q.ones + q.fives * 5 + q.tens * 10;
const subsets: readonly Denomination[][] = [[1],[5],[10],[1,5],[1,10],[5,10],[1,5,10]];
const envelope = (minTarget: number, maxTarget: number, denominations: readonly number[] = [1,5,10], maxTotal = 120) => ({ ...syntheticEnvelope, config: { minTarget, maxTarget, denominations, maxTotal } });
const cfg = (min: number, max: number, ds: readonly number[] = [1,5,10]) => unwrap(validateComposition(envelope(min,max,ds)));
const next = (seed: number) => (Math.imul(1664525,seed)+1013904223) >>> 0;
const recipeOracle = [
    ['ones-to-five','five-to-ones','ones',5,'fives',1], ['five-to-ones','ones-to-five','fives',1,'ones',5],
    ['fives-to-ten','ten-to-fives','fives',2,'tens',1], ['ten-to-fives','fives-to-ten','tens',1,'fives',2],
    ['ones-to-ten','ten-to-ones','ones',10,'tens',1], ['ten-to-ones','ones-to-ten','tens',1,'ones',10]
] as const;
test('M01 F01/F02: all bounded triples, decimal digits and equivalent representations', () => {
    let triples = 0; const seen = new Set<number>();
    for (let t=0;t<=12;t++) for (let f=0;f<=24;f++) for (let o=0;o<=120;o++) {
        const n=10*t+5*f+o; if(n>120) continue;
        const q=quantity(o,f,t); triples++; seen.add(n);
        assert.equal(total(unwrap(validateQuantity(q,c))),n); assert.equal(unwrap(checkedTotal(q,c)),n); assert.equal(equalsTarget(q,n),true);
        assert.deepEqual(decimal(q),{hundreds: Math.floor(n/100),tens: Math.floor(n/10)%10,ones:n%10,tensCount:Math.floor(n/10)});
    }
    assert.equal(seen.size,121); assert.equal(triples,7059);
    for(const q of [quantity(17),quantity(2,3),quantity(2,1,1)]) assert.equal(total(q),17);
});
test('M02 exhaustive legal exchanges and inverses for every bounded triple', () => {
    for(let t=0;t<=12;t++) for(let f=0;f<=24;f++) for(let o=0;o<=120;o++) {
        if(10*t+5*f+o>120) continue;
        const q=quantity(o,f,t), s=pile(q);
        for(const [r,rev,from,n,to,m] of recipeOracle) {
            const result=applyQuantityAction(s,exchange(r),c);
            if(q[from]<n) { reject(result,'INSUFFICIENT_SUPPLY'); continue; }
            const p=unwrap(result); assert.equal(independent(p.left),independent(q));
            assert.deepEqual(p.left,{...q,[from]:q[from]-n,[to]:q[to]+m});
            assert.deepEqual(unwrap(applyQuantityAction(p,exchange(rev),c)),s);
        }
    }
});
test('M02 open add/remove and closed transfer preserve their explicit invariants', () => {
    const initial=pile(quantity(0,3),quantity(2));
    const moved=unwrap(applyQuantityAction(initial,{type:'transfer',from:'left',to:'right',denomination:5,count:2},c));
    assert.deepEqual(moved,pile(quantity(0,1),quantity(2,2))); assert.equal(independent(moved.left)+independent(moved.right),17);
    assert.deepEqual(initial,pile(quantity(0,3),quantity(2)));
    const s=pile(quantity(0,0,1)); const a=unwrap(applyQuantityAction(s,add(5),c)); assert.equal(total(a.left),15); assert.deepEqual(unwrap(applyQuantityAction(a,remove(5),c)),s);
    for(const ds of subsets) for(const d of ds) for(let n=0;n<=120;n++) {
        const constraints={denominations:ds,maxTotal:120}; const p=pile(quantity(d===1?n:0,d===5?n:0,d===10?n:0));
        if(n*d>120) continue;
        const r=applyQuantityAction(p,add(d),constraints);
        if((n+1)*d>120) reject(r,'CAP_EXCEEDED'); else assert.equal(independent(unwrap(r).left),n*d+d);
        if(n) assert.equal(independent(unwrap(applyQuantityAction(p,remove(d),constraints)).left),(n-1)*d); else reject(applyQuantityAction(p,remove(d),constraints));
    }
});
test('M03 invalid count, state, action, cap, supply and denomination reject atomically', () => {
    const s=emptyPiles(); const invalid=[NaN,Infinity,-1,0,1.5,Number.MAX_SAFE_INTEGER+1,'1'];
    for(const count of invalid) reject(applyQuantityAction(s,{...add(1),count},c));
    for(const count of invalid.filter(x=>x!==0)) reject(applyQuantityAction(pile({ones:count as number,fives:0,tens:0}),add(1),c));
    for(const a of [null,{}, {type:'warp'}, {...add(1),extra:true}, {type:'exchange',pile:'left',recipe:'constructor'}, {type:'transfer',from:'left',to:'left',denomination:1,count:1},remove(1),exchange('ones-to-five')]) reject(applyQuantityAction(s,a,c));
    reject(checkedTotal(quantity(121),c)); reject(applyQuantityAction(pile(quantity(120)),add(1),c)); reject(applyQuantityAction(s,add(5),{denominations:[1],maxTotal:120}));
    reject(applyQuantityAction(pile(quantity(80),quantity(41)),add(1),c));
    reject(applyQuantityAction(s,exchange('ones-to-five'),{denominations:[1],maxTotal:120}));
    assert.deepEqual(s,emptyPiles());
});
test('M04 history exact undo/reset and oldest snapshot eviction', () => {
    const start=unwrap(createHistory(emptyPiles(),c)); let h=start;
    for(let i=0;i<125;i++) h=unwrap(advance(h,i%2===0?add(1):remove(1),c));
    assert.equal(h.previous.length,120); const before=h; reject(advance(h,remove(5),c)); assert.equal(h,before);
    for(let i=0;i<120;i++) h=unwrap(undo(h)); reject(undo(h)); assert.equal(total(h.current.left),1);
    assert.deepEqual(reset(h),start);
    const mutable={left:{ones:1,fives:0,tens:0},right:{ones:0,fives:0,tens:0}};
    const copied=unwrap(createHistory(mutable,c)); mutable.left.ones=99; assert.equal(copied.initial.left.ones,1);
});
test('M05 F13 alternative strategies including overshoot, explicit completion', () => {
    const run=(actions: readonly QuantityAction[])=>{
        let a=unwrap(createComposition(envelope(17,17),0)); a=unwrap(a.dispatch({type:'start'}));
        for(const action of actions) a=unwrap(a.dispatch({type:'action',action}));
        assert.equal(observe(a.snapshot.state).total,17); assert.equal(a.snapshot.phase,'active');
        return unwrap(a.dispatch({type:'complete'})).snapshot;
    };
    for(const a of [[add(1,17)],[add(5,3),add(1,2)],[add(10,2),remove(10),add(5),add(1,2)]]) assert.equal(run(a).phase,'completed');
});
test('C01 malformed JSON, resource limits and dangerous programmatic values',()=>{
    for(const v of ['{',' '.repeat(16385), '{"__proto__":{}}','{"constructor":1}',null,[],()=>1, new Date(),{bad:undefined},{bad:Infinity},{bad:Array(33).fill(0)},{bad:'x'.repeat(257)},{bad: Array(32).fill(Array(32).fill('x'.repeat(100)))}, {bad:Symbol('x')}]) reject(validateComposition(v));
    let depth:unknown=0; for(let i=0;i<10;i++) depth={a:depth}; reject(plainJson(depth));
    const cycle:Record<string,unknown>={};cycle.self=cycle;reject(plainJson(cycle));
    let touched=false;const accessor=Object.defineProperty({},'kind',{enumerable:true,get(){touched=true;throw Error('getter');}});reject(validateComposition(accessor)); assert.equal(touched,false);
    const arr=Object.defineProperty([1], '0',{enumerable:true,get(){touched=true;return 1;}});reject(validateComposition(envelope(1,1,arr)));assert.equal(touched,false);
    reject(plainJson({bad:Array(2)})); reject(plainJson({bad:{prototype:1}}));
});
test('C02 golden seeds, fixed zero/120, seed boundary and replay',()=>{
    const e=cfg(0,20);
    for(const seed of [0,1,4294967295]) {const p=unwrap(generateProblem(e,seed));const expected=Number((1664525n*BigInt(seed)+1013904223n)%4294967296n%21n);assert.equal(p.target,expected); assert.equal(independent(p.witness),p.target); assert.deepEqual(p,unwrap(generateProblem(e,seed)));}
    for(const n of [0,120]) {const p=unwrap(generateProblem(cfg(n,n),0));assert.equal(p.target,n);assert.equal(total(p.witness),n);}
    for(const seed of [-1,4294967296,1.1,'0',NaN]) reject(generateProblem(e,seed));
});
test('C03 all seven denomination subsets and 121 fixed targets vs independent oracle',()=>{
    for(const ds of subsets) for(let n=0;n<=120;n++) {
        let possible=false;
        for(let o=0;o<=(ds.includes(1)?n:0);o++) for(let f=0;f<=(ds.includes(5)?Math.floor(n/5):0);f++) for(let t=0;t<=(ds.includes(10)?Math.floor(n/10):0);t++) if(o+5*f+10*t===n) possible=true;
        const result=validateComposition(envelope(n,n,ds));assert.equal(result.ok,possible,`${ds}/${n}`);
        if(result.ok){const p=unwrap(generateProblem(result.value,123));assert.equal(total(p.witness),n);assert.ok(ds.includes(1)||p.witness.ones===0);assert.ok(ds.includes(5)||p.witness.fives===0);assert.ok(ds.includes(10)||p.witness.tens===0);}
    }
    assert.equal(unwrap(generateProblem(cfg(1,6,[5,10]),7)).target,5);reject(validateComposition(envelope(1,4,[5,10])),'UNSATISFIABLE');
});
test('C04 canonical identity and 256 seeds across valid configurations',()=>{
    for(const ds of subsets){const a=cfg(0,120,ds),b=unwrap(validateComposition(JSON.stringify({...envelope(0,120,[...ds].reverse()),config:{maxTotal:120,denominations:[...ds].reverse(),maxTarget:120,minTarget:0}})));
        for(let seed=0;seed<256;seed++){const p=unwrap(generateProblem(a,seed));assert.deepEqual(p,unwrap(generateProblem(b,seed)),`seed ${seed} / ${ds}`);assert.equal(independent(p.witness),p.target);assert.notEqual(p.id,unwrap(generateProblem(a,seed+1)).id);}}
    assert.notEqual(unwrap(generateProblem(cfg(0,20),0)).id,unwrap(generateProblem(cfg(0,21),0)).id);
    const mutable=envelope(0,20);const copy=unwrap(validateComposition(mutable));mutable.config.maxTarget=0;assert.equal(copy.config.maxTarget,20);assert.ok(Object.isFrozen(copy.config.denominations));
});
test('C05 strict metadata versions, references, keys, configuration and asset boundary',()=>{
    const bad=[{schemaVersion:2},{generatorVersion:2},{contentVersion:0},{contentVersion:2147483648},{kind:'../x'},{contentId:'BAD'},{activityId:''},{locale:'en-GB'},{instructionKey:'<script>'},{feedbackKey:'https://example.org'},{skillIds:['unknown']},{skillIds:['math.number.compose','math.number.compose']},{skillIds:[]},{provenance:{origin:'remote',reviewStatus:'synthetic-only'}},{assets:[]},{config:{...syntheticEnvelope.config,maxTarget:-1}},{config:{...syntheticEnvelope.config,maxTotal:121}},{config:{...syntheticEnvelope.config,denominations:[1,1]}},{config:{...syntheticEnvelope.config,denominations:[]}}];
    for(const patch of bad) reject(validateComposition({...syntheticEnvelope,...patch}));
    const version2=unwrap(validateComposition({...syntheticEnvelope,contentVersion:2}));assert.notEqual(unwrap(generateProblem(version2,0)).id,unwrap(generateProblem(cfg(0,20),0)).id);
});
test('C06 1,000 reproducible sequences with independent arithmetic invariants',()=>{
    for(let seed=0;seed<1000;seed++){
        let rng=seed;let h=unwrap(createHistory(emptyPiles(),c));const trace:QuantityAction[]=[];
        try{for(let step=0;step<24;step++){
            rng=next(rng);const d=([1,5,10] as const)[rng%3]!;rng=next(rng);const k=rng%5; const count=(rng>>>8)%8+1;
            const action:QuantityAction=k===0?add(d,count):k===1?remove(d,count):k===2?exchange(recipeOracle[(rng>>>16)%6]![0]):{type:'transfer',from:k===3?'left':'right',to:k===3?'right':'left',denomination:d,count};trace.push(action);
            const previous=h;const sum=independent(h.current.left)+independent(h.current.right);const result=advance(h,action,c);
            if(result.ok){h=result.value;const after=independent(h.current.left)+independent(h.current.right);assert.equal(after,sum+(action.type==='add'?d*count:action.type==='remove'?-d*count:0));assert.ok(after>=0&&after<=120);assert.deepEqual(unwrap(undo(h)).current,previous.current);}else{assert.equal(h,previous);}
        }assert.deepEqual(reset(h).current,emptyPiles());}catch(e){throw new Error(`seed ${seed}, actions ${JSON.stringify(trace)}`,{cause:e});}
    }
});
test('L01 skill catalog stable IDs, metadata and duplicate rejection',()=>{
    assert.deepEqual(skills.map(s=>s.id),['math.number.compose','math.number.group-five','math.number.place-value']);
    const cat=unwrap(createSkillCatalog(skills));for(const s of skills){assert.equal(cat.has(s.id),true);assert.equal(s.grade,1);assert.equal(s.subject,'mathematics');assert.equal(s.catalogVersion,1);assert.equal(s.reviewStatus,'provisional');assert.equal(s.reviewer,null);assert.ok(s.source.startsWith('https://case.georgiastandards.org/'));}
    assert.equal(cat.has('unknown'),false);reject(createSkillCatalog([...skills,skills[0]!]),'DUPLICATE_ID');
});
const textDescriptor: ActivityDescriptor<string,string,string,{acknowledged:string}> = Object.freeze({kind:'synthetic.text',schemaVersion:1,validate:(x:unknown)=>typeof x==='string'?ok(x):fail('INVALID_TYPE','text'),initial:()=>ok(''),step:(_s:string,a:string)=>typeof a==='string'?ok(a):fail('INVALID_TYPE','text'),complete:(s:string)=>s==='hello'?ok(Object.freeze({acknowledged:s})):fail('OBJECTIVE_NOT_MET','text')});
test('R01 explicit registry, duplicate, unknown, wrong version, wrong descriptor',()=>{
    const other={...textDescriptor,kind:'synthetic.other'};const reg=unwrap(createRegistry([textDescriptor,other]));
    assert.equal(unwrap(reg.resolve('synthetic.text',1)).kind,'synthetic.text');reject(reg.resolve('constructor',1),'UNKNOWN_KIND');reject(reg.resolve('synthetic.text',2),'UNSUPPORTED_VERSION');reject(createRegistry([textDescriptor,textDescriptor]),'DUPLICATE_ID');reject(reg.validate(other,'synthetic.text',1,'hello'),'DESCRIPTOR_MISMATCH');reject(createActivity(reg,textDescriptor,1));
});
test('R02 all phase transitions, invalid action, explicit zero completion and reset',()=>{
    const ready=unwrap(createComposition(envelope(0,0),0));const active=unwrap(ready.dispatch({type:'start'}));const suspended=unwrap(active.dispatch({type:'suspend'}));const completed=unwrap(active.dispatch({type:'complete'}));
    const allowed={ready:['start','reset'],active:['action','suspend','complete','reset'],suspended:['resume','reset'],completed:['reset']};
    const commands: Command<QuantityAction>[]=[{type:'start'},{type:'suspend'},{type:'resume'},{type:'complete'},{type:'reset'},{type:'action',action:add(1)}];
    for(const a of [ready,active,suspended,completed]) for(const cmd of commands){const r=a.dispatch(cmd);assert.equal(r.ok,allowed[a.snapshot.phase].includes(cmd.type),`${a.snapshot.phase}/${cmd.type}`);if(cmd.type==='reset')assert.deepEqual(unwrap(r).snapshot,ready.snapshot);}
    reject(active.dispatch({type:'action',action:remove(1)}));assert.equal(observe(active.snapshot.state).total,0);assert.deepEqual(unwrap(suspended.dispatch({type:'resume'})).snapshot,active.snapshot);reject(completed.dispatch({type:'complete'}),'ALREADY_COMPLETED');
});
test('R03 same runtime accepts nonnumeric synthetic outcomes without curriculum or rewards',()=>{
    const reg=unwrap(createRegistry([textDescriptor]));let a:Activity<string,string,{acknowledged:string}>=unwrap(createActivity(reg,textDescriptor,'hello'));a=unwrap(a.dispatch({type:'start'}));reject(a.dispatch({type:'complete'}));a=unwrap(a.dispatch({type:'action',action:'hello'}));a=unwrap(a.dispatch({type:'suspend'}));a=unwrap(a.dispatch({type:'resume'}));a=unwrap(a.dispatch({type:'complete'}));assert.deepEqual(a.snapshot,{phase:'completed',state:'hello',outcome:{acknowledged:'hello'}});assert.equal(unwrap(a.dispatch({type:'reset'})).snapshot.state,'');
});
test('recipe inventory cannot be modified',()=>{assert.ok(Object.isFrozen(recipes));for(const r of Object.values(recipes))assert.ok(Object.isFrozen(r));});
test('P02 deterministic microbenchmark: 5 repetitions of 10k generations and transitions',()=>{
    const e=cfg(0,20);const initial=emptyPiles();const valid=add(1);const invalid=remove(1);
    const generate=(n:number)=>{for(let i=0;i<n;i++){const p=generateProblem(e,i);if(!p.ok)throw Error('generation failed');}};
    const actions=(n:number)=>{for(let i=0;i<n;i++){const r=applyQuantityAction(initial,i%2?invalid:valid,c);if(r.ok!==(i%2===0))throw Error('transition expectation failed');}};
    generate(1000);actions(1000);const g:number[]=[],a:number[]=[];
    for(let i=0;i<5;i++){let start=performance.now();generate(10000);g.push(performance.now()-start);start=performance.now();actions(10000);a.push(performance.now()-start);}
    const summarize=(xs:number[])=>({repeatsMs:xs.map(x=>Number(x.toFixed(3))),medianMs:Number([...xs].sort((x,y)=>x-y)[2]!.toFixed(3)),maxMs:Number(Math.max(...xs).toFixed(3))});
    console.log('WU02_BENCHMARK '+JSON.stringify({generation:summarize(g),transitions:summarize(a)}));
});
