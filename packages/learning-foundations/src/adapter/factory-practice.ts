import {shape,array,matches,count,uniqueInts} from './recovery-json';
import { fail, integer, keys, ok, record } from '../result';
import type { Result } from '../result';
import { assembly, assemble, groupTotal, moveGroup, separate } from '../domain/number-groups';
import type { Assembly } from '../domain/number-groups';
import { makeTenBoard, makeTenTotal, setMakeTenCell } from '../domain/make-ten-board';
import type { MakeTenBoard } from '../domain/make-ten-board';
import { createSkillCatalog, plainJson, skills, factorySkills, validateEnvelope } from '../content/index';
import { createActivity, createRegistry } from '../runtime/index';
import type { ActivityDescriptor } from '../runtime/index';
export type GameKind='factory-build'|'factory-break'|'make-ten';
export type Difficulty='progressive'|'introductory'|'developing'|'standard';
export type Config=Readonly<{count:number; seed:number; difficulty:Difficulty; allowedValues:readonly number[]; targets:readonly number[]}>;
export type BuildProblem=Readonly<{kind:'factory-build';id:string;target:number;values:readonly number[]}>;
export type BreakProblem=Readonly<{kind:'factory-break';id:string;target:number;pair:readonly [number,number]}>;
export type TenProblem=Readonly<{kind:'make-ten';id:string;given:number}>;
export type Problem=BuildProblem|BreakProblem|TenProblem;
type Candidate=Omit<BuildProblem,'id'>|Omit<BreakProblem,'id'>|Omit<TenProblem,'id'>;
const freeze=Object.freeze;
const unwrap=<T>(r:Result<T>):T=>{if(!r.ok)throw Error(`${r.error.code}: ${r.error.path}`);return r.value;};
const range=(a:number,b:number)=>Array.from({length:b-a+1},(_,i)=>a+i);
export const defaultConfig=(kind:GameKind,seed:number):Config=>freeze({count:5,seed,difficulty:'progressive',allowedValues:freeze(kind==='factory-build'?range(1,9):kind==='factory-break'?range(1,10):range(1,9)),targets:freeze(kind==='make-ten'?range(1,9):range(2,10))});
const difficulties:readonly Difficulty[]=['progressive','introductory','developing','standard'];
function sortedValues(v:unknown,min:number,max:number):readonly number[]|null{
    if(!Array.isArray(v)||!v.length||v.length>10||!v.every(x=>integer(x,min,max))||new Set(v).size!==v.length)return null;
    return freeze([...v as number[]].sort((a,b)=>a-b));
}
/** Enumerate nondecreasing partitions, target <=10; finite and small. */
function partitions(target:number, allowed:readonly number[]):number[][]{
    const out:number[][]=[];
    function visit(left:number,from:number,p:number[]){if(!left){if(p.length>=2&&new Set(p).size<=4)out.push(p);return;}for(let i=from;i<allowed.length;i++){const v=allowed[i]!;if(v>left)break;visit(left-v,i,[...p,v]);}}
    visit(target,0,[]);return out;
}
function candidates(kind:GameKind,c:Config,d:Exclude<Difficulty,'progressive'>):Candidate[]{
    const out:Candidate[]=[];
    if(kind==='factory-build'){
        for(const target of c.targets){
            const allowed=c.allowedValues.filter(v=>v<target&&(d==='standard'||(d==='developing'?v<=5:v===1||v===5)));
            for(const solution of partitions(target,allowed)){
                const values=[...solution];
                // Deterministic, bounded distractors. Never introduce an unapproved type.
                for(const v of allowed){if(values.reduce((a,b)=>a+b,0)+v<=20&&new Set([...values,v]).size<=4&&(!values.includes(v)||v===1))values.push(v);if(values.length>=12)break;}
                out.push(freeze({kind,target,values:freeze(values.sort((a,b)=>a-b))}));
            }
        }
    }else if(kind==='factory-break'){
        for(const target of c.targets){if(d==='introductory'&&target>5)continue;for(let a=1;a<=target-a;a++){const b=target-a;if(c.allowedValues.includes(a)&&c.allowedValues.includes(b)&&(d!=='developing'||a<=5))out.push(freeze({kind,target,pair:freeze([a,b] as const)}));}}
    }else for(const given of c.targets)if(c.allowedValues.includes(given)&&(d==='standard'||(d==='introductory'?given>=7:given>=5)))out.push(freeze({kind,given}));
    // Multiple solutions can lead to the same supply. Avoid adjacent duplicate problems.
    return [...new Map(out.map(p=>[JSON.stringify(p),p])).values()];
}
export function validateConfig(kind:GameKind,input:unknown):Result<Config>{
    const r=plainJson(input);if(!r.ok)return r;const v=r.value;if(!record(v))return fail('INVALID_TYPE','config');
    const shape=keys(v,['count','seed','difficulty','allowedValues','targets'],'config');if(!shape.ok)return shape;
    if(!integer(v.count,1,20)||!integer(v.seed,0,0xffffffff)||!difficulties.includes(v.difficulty as Difficulty))return fail('OUT_OF_RANGE','config');
    const allowedValues=sortedValues(v.allowedValues,1,kind==='factory-break'?10:9),targets=sortedValues(v.targets,kind==='make-ten'?1:2,kind==='make-ten'?9:10);
    if(!allowedValues||!targets)return fail('INVALID_VALUES','config');
    const c:Config=freeze({count:v.count,seed:v.seed,difficulty:v.difficulty as Difficulty,allowedValues,targets});
    const pool=candidates(kind,c,c.difficulty==='progressive'?'standard':c.difficulty);
    if(!pool.length||targets.some(t=>!pool.some(p=>('target'in p?p.target:p.given)===t)))return fail('UNSOLVABLE_CONFIG','config.targets');
    return ok(c);
}
const introBuild:readonly [number,readonly number[]][]=[[5,[1,1,1,1,1,1]],[10,[5,5,5]],[10,Array(10).fill(1) as number[]],[5,[1,2,3,3]],[8,[3,4,4,5]]];
const introBreak:readonly [number,number][]=[[2,1],[5,2],[6,2],[10,5],[10,3]];
function opening(kind:GameKind,c:Config,i:number):Candidate|null{
    if(i>=5||c.difficulty!=='progressive')return null;
    if(kind==='factory-build'){const [target,values]=introBuild[i]!;if(c.targets.includes(target)&&values.every(v=>c.allowedValues.includes(v)))return freeze({kind,target,values:freeze([...values])});}
    else if(kind==='factory-break'){const [target,a]=introBreak[i]!;if(c.targets.includes(target)&&c.allowedValues.includes(a)&&c.allowedValues.includes(target-a))return freeze({kind,target,pair:freeze([a,target-a] as const)});}
    else {const given=9-i;if(c.targets.includes(given)&&c.allowedValues.includes(given))return freeze({kind,given});}
    return null;
}
function hash(seed:number,index:number){let x=(seed+Math.imul(index+1,0x9e3779b9))>>>0;x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return (x^(x>>>15))>>>0;}
export function generate(kind:GameKind,input:unknown):Result<readonly Problem[]>{
    const r=validateConfig(kind,input);if(!r.ok)return r;const c=r.value;const problems:Problem[]=[];let last='';
    for(let i=0;i<c.count;i++){
        let pool=candidates(kind,c,c.difficulty==='progressive'?(i<2?'introductory':i<4?'developing':'standard'):c.difficulty);
        if(!pool.length)pool=candidates(kind,c,'standard');
        const different=pool.filter(p=>JSON.stringify(p)!==last);if(different.length)pool=different;
        const first=opening(kind,c,i);const p=first&&JSON.stringify(first)!==last?first:pool[hash(c.seed,i)%pool.length]!;last=JSON.stringify(p);
        problems.push(freeze({...p,id:`crx.math.${kind}.${c.seed}.${i+1}`}));
    }
    return ok(freeze(problems));
}
export type Board=Readonly<{kind:'factory-build';assembly:Assembly}|{kind:'factory-break';loaded:boolean;boundary:number|null;parts:readonly [number,number]|null}|{kind:'make-ten';frame:MakeTenBoard}>;
function board(p:Problem):Board{
    if(p.kind==='factory-build')return freeze({kind:p.kind,assembly:unwrap(assembly(p.target,p.values))});
    if(p.kind==='factory-break')return freeze({kind:p.kind,loaded:true,boundary:null,parts:null});
    return freeze({kind:p.kind,frame:unwrap(makeTenBoard(p.given))});
}
export type Observation=Readonly<{problemId:string;checks:number;incorrect:number;assisted:boolean;resets:number}>;
const observation=(p:Problem):Observation=>freeze({problemId:p.id,checks:0,incorrect:0,assisted:false,resets:0});
export type State=Readonly<{config:Config;problems:readonly Problem[];index:number;completed:number;phase:'playing'|'retry'|'success'|'finished';board:Board;history:readonly Board[];observation:Observation;observations:readonly Observation[];message:string}>;
export type Action=Readonly<{type:'load'|'unload'|'boundary'|'fill'|'empty';id:number}|{type:'load-original'|'check'|'retry'|'undo'|'reset'|'hint'|'next'}>;
const replace=(s:State,p:Partial<State>)=>freeze({...s,...p});
const observe=(s:State,p:Partial<Observation>)=>freeze({...s.observation,...p});
const inc=(n:number)=>Math.min(n+1,1000000);
const edit=(s:State,b:Board,message:string)=>replace(s,{board:b,history:freeze([...s.history.slice(-119),s.board]),message});
export const currentProblem=(s:State):Problem=>s.problems[s.index]!;
const startMessage=(kind:GameKind)=>kind==='factory-build'?'Put smaller pieces into the machine.':kind==='factory-break'?'Choose where to separate the piece.':'Add counters to make exactly 10.';
export function transition(s:State,a:Action):Result<State>{
    if(!record(a))return fail('INVALID_ACTION','action');
    const shape=keys(a,['load','unload','boundary','fill','empty'].includes(a.type)?['type','id']:['type'],'action');if(!shape.ok)return shape;
    const p=currentProblem(s),b=s.board;
    if(s.phase==='success'&&a.type==='next'){
        if(s.completed===s.config.count)return ok(replace(s,{phase:'finished',message:`You completed all ${s.completed} challenges!`}));
        const index=s.index+1,next=s.problems[index]!;return ok(replace(s,{index,phase:'playing',board:board(next),history:freeze([]),observation:observation(next),message:startMessage(next.kind)}));
    }
    if(s.phase==='retry'&&(a.type==='retry'||a.type==='reset'))return ok(replace(s,{phase:'playing',board:board(p),history:freeze([]),observation:observe(s,{resets:inc(s.observation.resets)}),message:'Try again. The original piece is ready.'}));
    if(s.phase!=='playing')return fail('INVALID_TRANSITION','action');
    if(a.type==='undo'){const last=s.history.at(-1);return last?ok(replace(s,{board:last,history:freeze(s.history.slice(0,-1)),message:'Last move undone.'})):fail('NO_HISTORY','action');}
    if(a.type==='reset')return ok(replace(s,{board:board(p),history:freeze([]),observation:observe(s,{resets:inc(s.observation.resets)}),message:startMessage(p.kind)}));
    if(a.type==='hint'){
        const message=b.kind==='factory-build'?`The machine needs ${b.assembly.target}. You have ${groupTotal(b.assembly.loaded)}.`:b.kind==='factory-break'&&p.kind==='factory-break'?`Count ${p.pair[0]} units from one end.`:b.kind==='make-ten'?(makeTenTotal(b.frame)>10?`Try removing ${makeTenTotal(b.frame)-10} counters.`:makeTenTotal(b.frame)===10?'You have ten. Check your number.':`You need ${10-makeTenTotal(b.frame)} more counters.`):'Try another way.';
        return ok(replace(s,{observation:observe(s,{assisted:true}),message}));
    }
    if(a.type==='check'){
        let correct=false, next=b, message='Try another way.',phase:State['phase']='playing';
        if(b.kind==='factory-build'){
            const r=assemble(b.assembly);if(r.ok){correct=true;next=freeze({kind:b.kind,assembly:r.value});message=`You made a piece of ${b.assembly.target}!`;}
            else message=`You have ${groupTotal(b.assembly.loaded)}. The machine needs ${b.assembly.target}.`;
        }else if(b.kind==='factory-break'&&p.kind==='factory-break'){
            if(!b.loaded||b.boundary===null)return fail('INVALID_BOUNDARY','action');
            const r=separate(p.target,b.boundary);if(!r.ok)return r;
            const [a,c]=r.value;correct=(a===p.pair[0]&&c===p.pair[1])||(c===p.pair[0]&&a===p.pair[1]);next=freeze({...b,parts:r.value});phase=correct?'success':'retry';message=correct?`You made a ${a} and a ${c}!`:`${a} and ${c} still make ${p.target}! Can you make a ${p.pair[0]} and a ${p.pair[1]} instead?`;
        }else if(b.kind==='make-ten'){const total=makeTenTotal(b.frame);correct=total===10;message=correct?`You added ${10-b.frame.given}! ${b.frame.given} and ${10-b.frame.given} make ten.`:total>10?`You have ${total}. That's more than ten. Try taking some away.`:`You have ${total}. Try adding more to make ten.`;}
        const obs=observe(s,{checks:inc(s.observation.checks),incorrect:correct?s.observation.incorrect:inc(s.observation.incorrect)});
        return ok(replace(s,{board:next,phase:correct?'success':phase,completed:s.completed+(correct?1:0),observation:obs,observations:correct?freeze([...s.observations,obs]):s.observations,message}));
    }
    if(b.kind==='factory-build'&&(a.type==='load'||a.type==='unload')){const r=moveGroup(b.assembly,a.id,a.type==='load');return r.ok?ok(edit(s,freeze({kind:b.kind,assembly:r.value}),`Loaded ${groupTotal(r.value.loaded)} units.`)):r;}
    if(b.kind==='factory-break'&&p.kind==='factory-break'){
        if(a.type==='load-original'&&!b.loaded)return ok(edit(s,freeze({...b,loaded:true}),'Choose where to separate the piece.'));
        if(a.type==='boundary'&&b.loaded&&integer(a.id,1,p.target-1)&&a.id!==b.boundary)return ok(edit(s,freeze({...b,boundary:a.id}),`Separate into ${a.id} and ${p.target-a.id}.`));
    }
    if(b.kind==='make-ten'&&(a.type==='fill'||a.type==='empty')){const r=setMakeTenCell(b.frame,a.id,a.type==='fill');return r.ok?ok(edit(s,freeze({kind:b.kind,frame:r.value}),`You have ${makeTenTotal(r.value)} counters.`)):r;}
    return fail('INVALID_ACTION','action');
}
const skillFor=(kind:GameKind)=>kind==='factory-build'?'math.number.compose':kind==='factory-break'?'math.number.decompose':'math.number.make-ten';
export function syntheticDefinition(kind:GameKind,config:Config){return freeze({schemaVersion:1,contentId:`crx.math.${kind}.synthetic`,contentVersion:1,activityId:`crx.math.${kind}`,kind:`math.${kind}`,generatorVersion:1,locale:'en-US',skillIds:freeze([skillFor(kind)]),provenance:freeze({origin:'original-cruxable',reviewStatus:'synthetic-only'}),instructionKey:`math.${kind}.target`,feedbackKey:`math.${kind}.feedback`,config});}
export function createPractice(kind:GameKind,input:unknown,recovery?:unknown){
    const descriptor:ActivityDescriptor<Config,State,Action,Readonly<{completed:number;count:number}>>=freeze({kind:`math.${kind}`,schemaVersion:1,validate:(v:unknown)=>validateConfig(kind,v),initial(c:Config){const r=generate(kind,c);if(!r.ok)return r;const p=r.value[0]!;return ok(freeze({config:c,problems:r.value,index:0,completed:0,phase:'playing' as const,board:board(p),history:freeze([]),observation:observation(p),observations:freeze([]),message:startMessage(kind)}));},step:transition,restore:restorePractice,complete(s:State){return s.phase==='finished'?ok(freeze({completed:s.completed,count:s.config.count})):fail('OBJECTIVE_NOT_MET','state');}});
    const registry=createRegistry([descriptor]);if(!registry.ok)return registry;
    const catalog=createSkillCatalog([...skills,...factorySkills]);if(!catalog.ok)return catalog;
    const envelope=validateEnvelope(input,registry.value,descriptor,{generatorVersion:1,locales:['en-US'],instructionKeys:[`math.${kind}.target`],feedbackKeys:[`math.${kind}.feedback`],skillCatalog:catalog.value});if(!envelope.ok)return envelope;
    if(envelope.value.activityId!==`crx.math.${kind}`||envelope.value.skillIds.length!==1||envelope.value.skillIds[0]!==skillFor(kind))return fail('INVALID_ID','activity');
    return createActivity(registry.value,descriptor,envelope.value.config,recovery);
}

/** Compact semantic recovery: consumed parts are derived from the original supply,
 * and histories retain only the mutable fields, not repeated generated content. */
type CompactBoard=Readonly<{kind:'factory-build';loaded:readonly number[];finished:boolean}|{kind:'factory-break';boundary:number|null;checked:boolean}|{kind:'make-ten';mask:number}>;
function compactBoard(b:Board,p:Problem):CompactBoard {
    if(b.kind==='factory-build'&&p.kind===b.kind)return {kind:b.kind,loaded:b.assembly.finished?p.values.map((_,i)=>i).filter(i=>!b.assembly.supply.some(x=>x.id===i)):b.assembly.loaded.map(x=>x.id),finished:!!b.assembly.finished};
    if(b.kind==='factory-break'&&p.kind===b.kind)return {kind:b.kind,boundary:b.boundary,checked:b.parts!==null};
    if(b.kind==='make-ten'&&p.kind===b.kind)return {kind:b.kind,mask:b.frame.cells.reduce((n,v,i)=>n+(v?2**i:0),0)};
    throw Error('INVALID_SNAPSHOT');
}
export function encodePracticeRecovery(s:State){const p=currentProblem(s);return {version:1,config:s.config,problems:s.problems,index:s.index,completed:s.completed,phase:s.phase,board:compactBoard(s.board,p),history:s.history.map(b=>compactBoard(b,p)),observation:s.observation,observations:s.observations};}
function decodeBoard(v:unknown,p:Problem,checked:boolean):Board|null {
    if(p.kind==='factory-build'&&shape(v,['kind','loaded','finished'])&&v.kind===p.kind&&typeof v.finished==='boolean'&&(!v.finished||checked)&&uniqueInts(v.loaded,0,p.values.length-1,20)){
        let a=unwrap(assembly(p.target,p.values));for(const id of v.loaded){const next=moveGroup(a,id,true);if(!next.ok)return null;a=next.value;}
        if(v.finished){const done=assemble(a);if(!done.ok)return null;a=done.value;}
        return freeze({kind:p.kind,assembly:a});
    }
    if(p.kind==='factory-break'&&shape(v,['kind','boundary','checked'])&&v.kind===p.kind&&typeof v.checked==='boolean'&&(!v.checked||checked)&&(v.boundary===null||integer(v.boundary,1,p.target-1))){
        if(v.checked&&v.boundary===null)return null;const parts=v.checked?unwrap(separate(p.target,v.boundary)):null;return freeze({kind:p.kind,loaded:true,boundary:v.boundary,parts});
    }
    if(p.kind==='make-ten'&&shape(v,['kind','mask'])&&v.kind===p.kind&&integer(v.mask,0,32767)){
        let b=unwrap(makeTenBoard(p.given));for(let i=0;i<p.given;i++)if((v.mask&(1<<i))===0)return null;for(let i=p.given;i<15;i++)if(v.mask&(1<<i))b=unwrap(setMakeTenCell(b,i,true));return freeze({kind:p.kind,frame:b});
    }
    return null;
}
function decodeObservation(v:unknown,p:Problem,correct:boolean):Observation|null{
    if(!shape(v,['problemId','checks','incorrect','assisted','resets'])||v.problemId!==p.id||!count(v.checks)||!count(v.incorrect)||!count(v.resets)||typeof v.assisted!=='boolean'||v.incorrect>v.checks)return null;
    if(correct?(v.checks<1||v.incorrect<v.checks-1||(v.incorrect===v.checks&&v.checks<1000000)):v.incorrect!==v.checks)return null;
    return freeze({problemId:p.id,checks:v.checks,incorrect:v.incorrect,assisted:v.assisted,resets:v.resets});
}
function adjacent(a:Board,b:Board,p:Problem):boolean {
    const x=compactBoard(a,p),y=compactBoard(b,p);
    if(x.kind==='factory-build'&&y.kind===x.kind)return x.loaded.filter(i=>!y.loaded.includes(i)).length+y.loaded.filter(i=>!x.loaded.includes(i)).length===1;
    if(x.kind==='factory-break'&&y.kind===x.kind)return y.boundary!==null&&x.boundary!==y.boundary;
    if(x.kind==='make-ten'&&y.kind===x.kind){const d=x.mask^y.mask;return d>0&&(d&(d-1))===0;}
    return false;
}
function restorePractice(initial:State,v:unknown):Result<State>{
    const invalid=()=>fail('INVALID_SNAPSHOT','snapshot');
    if(!shape(v,['version','config','problems','index','completed','phase','board','history','observation','observations'])||v.version!==1||!matches(v.config,initial.config)||!matches(v.problems,initial.problems)||!integer(v.index,0,initial.config.count-1)||!integer(v.completed,0,initial.config.count)||!['playing','retry','success','finished'].includes(v.phase as string))return invalid();
    const phase=v.phase as State['phase'],success=phase==='success'||phase==='finished';if(v.completed!==v.index+(success?1:0)||(phase==='finished'&&v.completed!==initial.config.count))return invalid();
    const p=initial.problems[v.index]!;const b=decodeBoard(v.board,p,true);if(!b)return invalid();
    const correct=b.kind==='factory-build'?!!b.assembly.finished:b.kind==='factory-break'&&p.kind===b.kind?!!b.parts&&b.parts.every((n,i)=>n===p.pair[i]||n===p.pair[1-i]):b.kind==='make-ten'&&makeTenTotal(b.frame)===10;
    if(success&&!correct)return invalid();if(!success&&b.kind==='factory-build'&&b.assembly.finished)return invalid();
    if(b.kind==='factory-break'&&((phase==='playing'&&b.parts!==null)||(phase==='retry'&&(!b.parts||correct))))return invalid();if(phase==='retry'&&b.kind!=='factory-break')return invalid();
    const obs=decodeObservation(v.observation,p,success);if(!obs||(phase==='retry'&&obs.incorrect<1))return invalid();
    if(!array(v.observations,20)||v.observations.length!==v.completed||!array(v.history,120))return invalid();
    const observations:Observation[]=[];for(let i=0;i<v.observations.length;i++){const x=decodeObservation(v.observations[i],initial.problems[i]!,true);if(!x)return invalid();observations.push(x);}if(success&&!matches(v.observation,observations.at(-1)))return invalid();
    const history:Board[]=[];for(const row of v.history){const x=decodeBoard(row,p,false);if(!x||(history.length&&!adjacent(history.at(-1)!,x,p)))return invalid();history.push(x);}if(history.length&&!adjacent(history.at(-1)!,b,p))return invalid();
    const message=phase==='finished'?`You completed all ${v.completed} challenges!`:phase==='success'?'Correct! Continue when you are ready.':phase==='retry'?'Try another separation.':startMessage(p.kind);
    return ok(freeze({...initial,index:v.index,completed:v.completed,phase,board:b,history:freeze(history),observation:obs,observations:freeze(observations),message}));
}
