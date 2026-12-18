import { fail, integer, ok, record, keys } from '../result';
import type { Result } from '../result';
import { createActivity, createRegistry } from '../runtime/index';
import type { ActivityDescriptor } from '../runtime/index';
import { plainJson } from '../content/json';
import { array, uniqueInts, matches } from './recovery-json';
import { arithmeticTasks, evaluateArithmetic } from './arithmetic-lessons';
import type { ArithmeticTask, ArithmeticResponse } from './arithmetic-lessons';
// Keep the existing admitted public lesson boundary; the arithmetic implementation is private.
export { arithmeticTasks, arithmeticValue, evaluateArithmetic, familyFacts, missingMatches, regroupExchanges, subtractionPieces } from './arithmetic-lessons';
export type { ArithmeticTask, ArithmeticResponse } from './arithmetic-lessons';

// Only trusted authored fixtures are admitted. No executable or arbitrary step definitions.
export const starterLessonIds = Object.freeze(['count-the-objects','groups-of-ten','tens-and-ones','number-partners','put-together','same-amount','how-many','read-the-number','write-the-number','count-on-and-back','numbers-to-120','make-a-number','break-apart-a-number','ten-more-and-ten-less','compare-numbers','take-away','count-on','count-back','make-five-and-ten','adding-with-tens-and-ones','taking-away-with-tens-and-ones','add-and-subtract-tens','more-or-less','find-the-missing-number','turn-it-around','addition-and-subtraction-families'] as const);
export type StarterLessonId = typeof starterLessonIds[number];
export type LessonConfig = Readonly<{ contentId: StarterLessonId; contentVersion: 1 }|{contentId:StarterLessonId;contentVersion:2;seed:number}>;
export type Task = Readonly<
    { kind:'count'; objects:number } | { kind:'group'; objects:number } |
    { kind:'decimal'; target:number } | { kind:'partners'; target:number } |
    { kind:'join'; left:number; right:number } | { kind:'equal'; target:number } |
    {kind:'cardinality';objects:number} | {kind:'match-quantity';target:number;choices:readonly [number,number,number]} |
    {kind:'write-number';quantity:number} | {kind:'sequence';start:number;delta:1|-1} | {kind:'order-three';numbers:readonly [number,number,number]} | ArithmeticTask
>;
export type LessonStep = Readonly<{ id:string; purpose:'demonstrate'|'connect'; text:string; task:Task } |
    { id:string; purpose:'guided'|'independent'; text:string; hint:string; task:Task }>;
export type LessonDefinition = Readonly<{ title:string; objective:string; steps:readonly LessonStep[] }>;
function definition(title:string, objective:string, text:string, hint:string, demo:Task, guided:Task, first:Task, second:Task):LessonDefinition {
    const step = (s:LessonStep):LessonStep => Object.freeze({...s,task:Object.freeze(s.task)});
    return Object.freeze({title,objective,steps:Object.freeze([
        step({id:'show',purpose:'demonstrate',text:'Watch first.',task:demo}),
        step({id:'guided',purpose:'guided',text,hint,task:guided}),
        step({id:'connect',purpose:'connect',text:'See the numbers.',task:demo}),
        step({id:'try-one',purpose:'independent',text,hint,task:first}),
        step({id:'try-two',purpose:'independent',text,hint,task:second})
    ])});
}
const count=(objects:number):Task=>({kind:'count',objects});
const group=(objects:number):Task=>({kind:'group',objects});
const decimal=(target:number):Task=>({kind:'decimal',target});
const partners=(target:number):Task=>({kind:'partners',target});
const join=(left:number,right:number):Task=>({kind:'join',left,right});
const equal=(target:number):Task=>({kind:'equal',target});
const cardinality=(objects:number):Task=>({kind:'cardinality',objects});
const matchQuantity=(target:number,choices:[number,number,number]):Task=>({kind:'match-quantity',target,choices:Object.freeze(choices)});
const writeNumber=(quantity:number):Task=>({kind:'write-number',quantity});
const sequence=(start:number,delta:1|-1):Task=>({kind:'sequence',start,delta});
const orderThree=(numbers:[number,number,number]):Task=>({kind:'order-three',numbers:Object.freeze(numbers)});
const definitions:Readonly<Record<StarterLessonId,LessonDefinition>>=Object.freeze({
    'count-the-objects':definition('Count the Objects','One-to-one counting and cardinality','Count each one.','Tap each one once.',count(3),count(5),count(7),count(0)),
    'groups-of-ten':definition('Groups of Ten','Group ten ones and conserve quantity','Make a group of ten.','Pick ten ones.',group(10),group(12),group(13),group(16)),
    'tens-and-ones':definition('Tens and Ones','Represent a quantity in decimal tens and ones','Make the number.','Use a ten for ten ones.',decimal(11),decimal(14),decimal(18),decimal(20)),
    'number-partners':definition('Number Partners','Find distinct unordered decompositions','Find two ways.','Split the same number two ways.',partners(4),partners(5),partners(8),partners(9)),
    'put-together':definition('Add Together','Join two quantities and find the sum','Add them together.','Move each one into the group.',join(3,2),join(2,4),join(4,3),join(5,3)),
    'same-amount':definition('Same Amount','Construct a set equal in quantity','Make the same amount.','Match one to one.',equal(3),equal(5),equal(6),equal(8)),
    'how-many':definition('How Many?','Cardinality across different layouts','How many?','Count each one once.',cardinality(4),cardinality(9),cardinality(12),cardinality(0)),
    'read-the-number':definition('Read the Number','Match numeral to represented quantity','Find the number.','Look at the tens and ones.',matchQuantity(12,[21,12,10]),matchQuantity(42,[24,40,42]),matchQuantity(100,[10,100,110]),matchQuantity(120,[102,12,120])),
    'write-the-number':definition('Write the Number','Produce numerals from quantities','Write the number.','Count tens and ones.',writeNumber(23),writeNumber(40),writeNumber(105),writeNumber(120)),
    'count-on-and-back':definition('Count On and Back','Continue forward and backward from arbitrary numbers','What comes next?','Look at how the numbers change.',sequence(4,1),sequence(18,-1),sequence(98,1),sequence(3,-1)),
    'numbers-to-120':definition('Numbers to 120','Order numerals across decade boundaries','Put them in order.','Start with the smallest.',orderThree([18,16,17]),orderThree([101,99,100]),orderThree([120,118,119]),orderThree([60,59,58])),
    ...Object.fromEntries(Object.entries(arithmeticTasks).map(([id,d])=>[id,definition(d.title,d.objective,d.text,d.hint,...d.tasks)])) as Record<keyof typeof arithmeticTasks,LessonDefinition>
});
export function validateLessonConfig(input:unknown):Result<LessonConfig> {
    const p=plainJson(input); if(!p.ok)return p; const v=p.value;
    if(!record(v)||typeof v.contentId!=='string'||!Object.hasOwn(definitions,v.contentId))return fail('INVALID_LESSON','config');
    const contentId=v.contentId as StarterLessonId;
    if(v.contentVersion===1&&keys(v,['contentId','contentVersion'],'config').ok)return ok(Object.freeze({contentId,contentVersion:1}));
    if(v.contentVersion===2&&keys(v,['contentId','contentVersion','seed'],'config').ok&&integer(v.seed,0,0xffffffff))return ok(Object.freeze({contentId,contentVersion:2,seed:v.seed}));
    return fail('INVALID_LESSON','config');
}
// Version 2 varies independent practice, while retaining the deliberate first
// demonstration, supported example and concrete-to-symbolic connection.
// Each pool preserves the authored objective and special cases (zero, equality,
// crossing a decade, regroup/no regroup, and a missing operand's position).
const hash=(n:number)=>{let x=n>>>0;x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return (x^(x>>>15))>>>0;};
function variants(t:Task):readonly Task[]{
 const ints=(lo:number,hi:number)=>Array.from({length:hi-lo+1},(_,i)=>lo+i);
 switch(t.kind){
 case 'count':case 'cardinality':return t.objects===0?[t]:ints(1,Math.min(20,t.objects+3)).filter(n=>n>=Math.max(1,t.objects-3)).map(objects=>({...t,objects}));
 case 'group':return ints(11,19).map(objects=>({...t,objects}));
 case 'decimal':return ints(11,20).map(target=>({...t,target}));
 case 'partners':return ints(4,10).map(target=>({...t,target}));
 case 'join':return ints(2,8).flatMap(left=>ints(1,7).filter(right=>left+right<=15).map(right=>({...t,left,right})));
 case 'equal':return ints(3,12).map(target=>({...t,target}));
 case 'match-quantity':{const targets=t.target>=100?ints(100,120):ints(10,99);return targets.map(target=>{const other=target===120?119:target+1,near=target>=10?target-10:target+10;const values=[target,other,near] as [number,number,number];const shift=target%3;return {...t,target,choices:Object.freeze([values[shift]!,values[(shift+1)%3]!,values[(shift+2)%3]!] as const)};});}
 case 'write-number':return (t.quantity>=100?ints(100,120):ints(10,99)).map(quantity=>({...t,quantity}));
 case 'sequence':return ints(Math.max(t.delta<0?3:0,t.start-8),Math.min(t.delta>0?117:120,t.start+8)).map(start=>({...t,start}));
 case 'order-three':return ints(Math.max(0,Math.min(...t.numbers)-9),Math.min(118,Math.min(...t.numbers)+9)).map(n=>({...t,numbers:Object.freeze([n+2,n,n+1] as const)}));
 case 'compose':case 'split':return (t.target>=100?ints(100,120):ints(Math.max(11,t.target-9),Math.min(99,t.target+9))).map(target=>({...t,target}));
 case 'shift-ten':return ints(Math.max(0,-t.delta,t.start-20),Math.min(120,120-t.delta,t.start+20)).filter(start=>t.start%10===0?start%10===0:true).map(start=>({...t,start}));
 case 'compare':case 'difference':{const max=t.kind==='difference'?12:120,rel=Math.sign(t.left-t.right);return ints(Math.max(0,t.left-6),Math.min(max,t.left+6)).flatMap(left=>ints(Math.max(0,t.right-6),Math.min(max,t.right+6)).filter(right=>Math.sign(left-right)===rel).map(right=>({...t,left,right})));}
 case 'take':return ints(Math.max(3,t.objects-3),Math.min(15,t.objects+3)).flatMap(objects=>(t.remove===t.objects?[objects]:ints(1,objects-1)).map(remove=>({...t,objects,remove})));
 case 'walk':return ints(0,20).flatMap(start=>ints(1,7).map(n=>Math.sign(t.delta)*n).filter(delta=>start+delta>=0&&start+delta<=20&&(t.start+t.delta===0?start+delta===0:t.start+t.delta===20?start+delta===20:true)).map(delta=>({...t,start,delta})));
 case 'complement':return ints(1,t.target-1).map(given=>({...t,given}));
 case 'bridge':return ints(6,9).flatMap(left=>ints(11-left,9).map(right=>({...t,left,right})));
 case 'regroup':{const trade=t.op==='+'?t.left%10+t.right%10>=10:t.left%10<t.right%10;return ints(Math.max(10,t.left-9),Math.min(99,t.left+9)).flatMap(left=>ints(Math.max(1,t.right-9),Math.min(99,t.right+9)).filter(right=>(t.op==='+'?left+right<=100:left>=right)&&(t.op==='+'?left%10+right%10>=10:left%10<right%10)===trade).map(right=>({...t,left,right})));}
 case 'missing':{const results:Task[]=[];for(let a=2;a<=9;a++)for(let b=1;b<=9;b++){const total=a+b;if(Array.isArray(t.right)){const c=Math.min(total-1,a+1);results.push({...t,left:Object.freeze([a,'+',b] as const),right:Object.freeze([c,'+',null] as const)});}else if(t.left[0]===null){results.push({...t,left:Object.freeze([null,'+',b] as const),right:total});}else if(t.left[2]===null){results.push({...t,left:Object.freeze([total,'-',null] as const),right:a});}else results.push({...t,left:Object.freeze([a,'+',b] as const),right:null});}return results;}
 case 'turn':case 'family':return ints(0,9).flatMap(left=>ints(1,9).filter(right=>(t.left===t.right?left===right:t.left===0?left===0:left>0&&left!==right)&&left+right<=18).map(right=>({...t,left,right})));
 }
}
export function lessonDefinition(c:LessonConfig):LessonDefinition{
 const base=definitions[c.contentId];if(c.contentVersion===1)return base;
 const seen=new Set(base.steps.filter(s=>s.purpose!=='independent').map(s=>JSON.stringify(s.task)));
 const steps=base.steps.map((step,i)=>{if(step.purpose!=='independent')return step;const pool=variants(step.task),fresh=pool.filter(t=>!seen.has(JSON.stringify(t))),choices=fresh.length?fresh:pool;const task=Object.freeze(choices[hash(c.seed+Math.imul(i+1,0x9e3779b9))%choices.length]??step.task);seen.add(JSON.stringify(task));return Object.freeze({...step,task});});
 return Object.freeze({...base,steps:Object.freeze(steps)});
}
// A submit represents one explicit learner response, even when several criteria are checked.
export type Response = Readonly<
    { selected:readonly number[]; numeral:number } | { selected:readonly number[]; leftover:number } |
    { tens:number; ones:number } | { first:number; second:number } | { amount:number } | {numeral:number} | {choice:number} | {order:readonly number[]} | ArithmeticResponse
>;
export type LessonAction = Readonly<{type:'advance'|'hint'}|{type:'submit'; response:unknown}>;
export type Submission=Readonly<{response:Response;correct:boolean;hintSeen:boolean;priorSubmission:boolean}>;
export type StepProgress=Readonly<{hintSeen:boolean;submissions:readonly Submission[];passed:boolean}>;
export type LessonState=Readonly<{config:LessonConfig;cursor:number;steps:readonly StepProgress[]}>;
export type LessonOutcome=Readonly<LessonConfig & {completedSteps:number}>;
const MAX_SUBMISSIONS=32;
function evaluate(t:Task,input:unknown):Result<Readonly<{response:Response;correct:boolean}>> {
    const p=plainJson(input); if(!p.ok)return p; const v=p.value;
    if(!record(v))return fail('INVALID_RESPONSE','response');
    const number=(x:unknown):x is number=>integer(x,0,20);
    switch(t.kind){
        case 'count': case 'join': {
            const n=t.kind==='count'?t.objects:t.left+t.right;
            if(!keys(v,['selected','numeral'],'response').ok||!uniqueInts(v.selected,0,n-1,n)||!integer(v.numeral,0,20))return fail('INVALID_RESPONSE','response');
            return ok(Object.freeze({response:Object.freeze({selected:Object.freeze([...v.selected]),numeral:v.numeral}),correct:v.selected.length===n&&v.numeral===n}));
        }
        case 'group': {
            if(!keys(v,['selected','leftover'],'response').ok||!uniqueInts(v.selected,0,t.objects-1,t.objects)||!integer(v.leftover,0,20))return fail('INVALID_RESPONSE','response');
            return ok(Object.freeze({response:Object.freeze({selected:Object.freeze([...v.selected]),leftover:v.leftover}),correct:v.selected.length===10&&v.leftover===t.objects-10}));
        }
        case 'decimal': {
            if(!keys(v,['tens','ones'],'response').ok||!integer(v.tens,0,2)||!integer(v.ones,0,20)||v.tens*10+v.ones>20)return fail('INVALID_RESPONSE','response');
            return ok(Object.freeze({response:Object.freeze({tens:v.tens,ones:v.ones}),correct:v.tens===Math.floor(t.target/10)&&v.ones===t.target%10}));
        }
        case 'partners': {
            if(!keys(v,['first','second'],'response').ok||!integer(v.first,0,t.target)||!integer(v.second,0,t.target))return fail('INVALID_RESPONSE','response');
            const canonical=(n:number)=>Math.min(n,t.target-n);
            return ok(Object.freeze({response:Object.freeze({first:v.first,second:v.second}),correct:canonical(v.first)!==canonical(v.second)}));
        }
        case 'cardinality':case 'write-number':case 'sequence':{
            if(!keys(v,['numeral'],'response').ok||!integer(v.numeral,0,120))return fail('INVALID_RESPONSE','response');
            const expected=t.kind==='cardinality'?t.objects:t.kind==='write-number'?t.quantity:t.start+3*t.delta;
            return ok(Object.freeze({response:Object.freeze({numeral:v.numeral}),correct:v.numeral===expected}));
        }
        case 'match-quantity':{
            if(!keys(v,['choice'],'response').ok||!integer(v.choice,0,2))return fail('INVALID_RESPONSE','response');
            return ok(Object.freeze({response:Object.freeze({choice:v.choice}),correct:t.choices[v.choice]===t.target}));
        }
        case 'order-three':{
            if(!keys(v,['order'],'response').ok||!uniqueInts(v.order,0,120,3)||v.order.length!==3||!v.order.every(n=>t.numbers.some(x=>x===n)))return fail('INVALID_RESPONSE','response');
            return ok(Object.freeze({response:Object.freeze({order:Object.freeze([...v.order])}),correct:v.order[0]!<v.order[1]!&&v.order[1]!<v.order[2]!}));
        }
        case 'equal': {
            if(!keys(v,['amount'],'response').ok||!number(v.amount))return fail('INVALID_RESPONSE','response');
            const amount=v.amount;
            return ok(Object.freeze({response:Object.freeze({amount}),correct:amount===t.target}));
        }
        default:return evaluateArithmetic(t,v);
    }
}
const progress=():StepProgress=>Object.freeze({hintSeen:false,submissions:Object.freeze([]),passed:false});
const initial=(config:LessonConfig):LessonState=>Object.freeze({config,cursor:0,steps:Object.freeze(lessonDefinition(config).steps.map(progress))});
function replace(s:LessonState,p:StepProgress):LessonState{return Object.freeze({...s,steps:Object.freeze(s.steps.map((v,i)=>i===s.cursor?Object.freeze(p):v))});}
function transition(s:LessonState,a:unknown):Result<LessonState>{
    const step=lessonDefinition(s.config).steps[s.cursor], p=s.steps[s.cursor];
    if(!step||!p||!record(a))return fail('INVALID_LESSON_ACTION','action');
    if(a.type==='advance'&&keys(a,['type'],'action').ok){
        if((step.purpose==='guided'||step.purpose==='independent')&&!p.passed)return fail('RESPONSE_REQUIRED','step');
        return ok(Object.freeze({...s,cursor:s.cursor+1}));
    }
    if(step.purpose==='demonstrate'||step.purpose==='connect'||p.passed)return fail('INVALID_LESSON_ACTION','action');
    if(a.type==='hint'&&keys(a,['type'],'action').ok)return ok(replace(s,{...p,hintSeen:true}));
    if(a.type!=='submit'||!keys(a,['type','response'],'action').ok)return fail('INVALID_LESSON_ACTION','action');
    if(p.submissions.length>=MAX_SUBMISSIONS)return fail('RETRY_LIMIT','step');
    const checked=evaluate(step.task,a.response);if(!checked.ok)return checked;
    const submission=Object.freeze({...checked.value,hintSeen:p.hintSeen,priorSubmission:p.submissions.length>0});
    return ok(replace(s,{...p,passed:submission.correct,submissions:Object.freeze([...p.submissions,submission])}));
}
// Rebuild through trusted transitions. Never accept a claimed correct result or cursor as authority.
function restore(start:LessonState,input:unknown):Result<LessonState>{
    const invalid=()=>fail('INVALID_LESSON_RECOVERY','state');
    if(!record(input)||!keys(input,['config','cursor','steps'],'state').ok)return invalid();
    const c=validateLessonConfig(input.config);if(!c.ok||!matches(c.value,start.config))return invalid();
    const size=start.steps.length;
    if(!integer(input.cursor,0,size)||!array(input.steps,size)||input.steps.length!==size)return invalid();
    let s=start;
    for(let i=0;i<size;i++){
        const raw=input.steps[i];
        if(!record(raw)||!keys(raw,['hintSeen','submissions','passed'],'step').ok||typeof raw.hintSeen!=='boolean'||typeof raw.passed!=='boolean'||!array(raw.submissions,MAX_SUBMISSIONS))return invalid();
        if(i>input.cursor){if(raw.hintSeen||raw.passed||raw.submissions.length)return invalid();continue;}
        for(const sub of raw.submissions){
            if(!record(sub)||!keys(sub,['response','correct','hintSeen','priorSubmission'],'submission').ok||typeof sub.correct!=='boolean'||typeof sub.hintSeen!=='boolean'||typeof sub.priorSubmission!=='boolean')return invalid();
            if(sub.hintSeen&&!s.steps[i]!.hintSeen){const h=transition(s,{type:'hint'});if(!h.ok)return invalid();s=h.value;}
            const next=transition(s,{type:'submit',response:sub.response});if(!next.ok)return invalid();s=next.value;
            const actual=s.steps[i]!.submissions.at(-1)!;
            if(actual.correct!==sub.correct||actual.hintSeen!==sub.hintSeen||actual.priorSubmission!==sub.priorSubmission)return invalid();
        }
        if(raw.hintSeen&&!s.steps[i]!.hintSeen){const h=transition(s,{type:'hint'});if(!h.ok)return invalid();s=h.value;}
        const actual=s.steps[i]!;if(actual.hintSeen!==raw.hintSeen||actual.passed!==raw.passed)return invalid();
        if(i<input.cursor){const next=transition(s,{type:'advance'});if(!next.ok)return invalid();s=next.value;}
    }
    return s.cursor===input.cursor?ok(s):invalid();
}
const descriptor:ActivityDescriptor<LessonConfig,LessonState,LessonAction,LessonOutcome>=Object.freeze({
    kind:'g1-starter-lesson',schemaVersion:1,validate:validateLessonConfig,initial:(c:LessonConfig)=>ok(initial(c)),step:transition,
    complete:(s:LessonState)=>s.cursor===s.steps.length?ok(Object.freeze({...s.config,completedSteps:s.cursor})):fail('LESSON_INCOMPLETE','step'),restore
});
const registry=createRegistry([descriptor]);
export const createStarterLesson=(input:unknown,recovery?:unknown)=>registry.ok?createActivity(registry.value,descriptor,input,recovery):registry;

/** Public bounded recovery-data comparison for the ordinary session codec. */
export {matches as sameRecoveryData} from './recovery-json';
