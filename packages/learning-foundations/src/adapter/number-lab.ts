import { fail, integer, keys, ok, record } from '../result';
import type { Result } from '../result';
import { applyQuantityAction, emptyPiles, total, validatePiles } from '../domain/index';
import type { Constraints, Piles } from '../domain/index';
import { relation } from '../domain/equality';
import { createActivity, createRegistry } from '../runtime/index';
import type { ActivityDescriptor } from '../runtime/index';
import { plainJson } from '../content/json';
import { array, matches } from './recovery-json';
import {transferDigit} from './place-value-transfer';
import type {BalanceOperands} from './place-value-transfer';

export const starterToolIds=Object.freeze(['number-pieces','number-frames','number-chart','balance-tool','number-rack','number-line','number-balancer'] as const);
export type StarterToolId=typeof starterToolIds[number];
export type ToolConfig=Readonly<{contentId:StarterToolId;contentVersion:1}|{contentId:StarterToolId;contentVersion:2;seed:number}>;
export type Cell=0|1|2;
export type Workspace=Readonly<
    {tool:'number-pieces'|'balance-tool';piles:Piles} |
    {tool:'number-frames';cells:readonly Cell[]} |
    {tool:'number-chart';mode:'ordinary'|'patterns';interval:number} |
    {tool:'number-rack';rows:readonly [number,number]} |
    {tool:'number-line';start:number;position:number;jumps:readonly number[]} |
    {tool:'number-balancer';operands:BalanceOperands;target:number}
>;
export type WorkspaceAction=Readonly<
    {type:'quantity';action:unknown}|{type:'cell';index:number;color:Cell}|{type:'frame-move';from:number;to:number}|
    {type:'chart-mode';mode:'ordinary'|'patterns'}|{type:'interval';interval:number}|
    {type:'rack-row';row:0|1;count:number}|{type:'line-start';start:number}|{type:'line-jump';delta:number}|
    {type:'equation-start';first:number;second:number}|{type:'digit-transfer';from:0|1;place:1|10|100}|
    {type:'undo'|'reset-workspace'|'submit-discovery'|'new-discovery'}
>;
type UndoEdit=Readonly<{workspace:Workspace;action:Readonly<Record<string,unknown>>}>;
export type WorkspaceState=Readonly<{config:ToolConfig;current:Workspace;previous:UndoEdit|null;discoveries:readonly Workspace[];challengeIndex?:number}>;
const piecesConstraints:Constraints=Object.freeze({denominations:Object.freeze([1,10] as const),maxTotal:20});
const balanceConstraints:Constraints=Object.freeze({denominations:Object.freeze([1,5,10] as const),maxTotal:40});
export const lineDeltas=Object.freeze([-10,-5,-2,-1,1,2,5,10] as const);
export const maxLineJumps=32;
export function lineWindow(position:number):readonly number[]{
    if(!integer(position,0,120))throw Error('INVALID_LINE_POSITION');
    const first=Math.min(110,Math.max(0,position-5));
    return Object.freeze(Array.from({length:11},(_,i)=>first+i));
}
export function validateToolConfig(input:unknown):Result<ToolConfig>{
    const p=plainJson(input);if(!p.ok)return p;const v=p.value;
    if(!record(v)||!starterToolIds.some(id=>id===v.contentId))return fail('INVALID_TOOL','config');
    const contentId=v.contentId as StarterToolId;
    if(v.contentVersion===1&&keys(v,['contentId','contentVersion'],'config').ok)return ok(Object.freeze({contentId,contentVersion:1}));
    if(v.contentVersion===2&&keys(v,['contentId','contentVersion','seed'],'config').ok&&integer(v.seed,0,0xffffffff))return ok(Object.freeze({contentId,contentVersion:2,seed:v.seed}));
    return fail('INVALID_TOOL','config');
}
function blank(tool:StarterToolId):Workspace{
    switch(tool){
        case 'number-pieces':case 'balance-tool':return Object.freeze({tool,piles:emptyPiles()});
        case 'number-frames':return Object.freeze({tool,cells:Object.freeze(Array<Cell>(20).fill(0))});
        case 'number-chart':return Object.freeze({tool,mode:'ordinary',interval:1});
        case 'number-rack':return Object.freeze({tool,rows:Object.freeze([0,0] as const)});
        case 'number-line':return Object.freeze({tool,start:0,position:0,jumps:Object.freeze([])});
        case 'number-balancer':return Object.freeze({tool,operands:Object.freeze([30,14] as const),target:44});
    }
}
function checkedWorkspace(tool:StarterToolId,input:unknown):Result<Workspace>{
    const invalid=()=>fail('INVALID_WORKSPACE','workspace');
    if(!record(input)||input.tool!==tool)return invalid();
    switch(tool){
        case 'number-pieces':case 'balance-tool':{
            if(!keys(input,['tool','piles'],'workspace').ok)return invalid();
            const checked=validatePiles(input.piles,tool==='number-pieces'?piecesConstraints:balanceConstraints);
            if(!checked.ok)return checked;
            if(total(checked.value.left)>20||total(checked.value.right)>20)return fail('CAP_EXCEEDED','pan');
            return ok(Object.freeze({tool,piles:checked.value}));
        }
        case 'number-frames':{
            if(!keys(input,['tool','cells'],'workspace').ok||!array(input.cells,20)||input.cells.length!==20||!input.cells.every((n):n is Cell=>n===0||n===1||n===2))return invalid();
            return ok(Object.freeze({tool,cells:Object.freeze([...input.cells])}));
        }
        case 'number-chart':{
            if(!keys(input,['tool','mode','interval'],'workspace').ok||(input.mode!=='ordinary'&&input.mode!=='patterns')||!integer(input.interval,1,10))return invalid();
            return ok(Object.freeze({tool,mode:input.mode,interval:input.interval}));
        }
        case 'number-rack':{
            if(!keys(input,['tool','rows'],'workspace').ok||!array(input.rows,2)||input.rows.length!==2||!integer(input.rows[0],0,10)||!integer(input.rows[1],0,10))return invalid();
            return ok(Object.freeze({tool,rows:Object.freeze([input.rows[0],input.rows[1]] as const)}));
        }
        case 'number-balancer':{
            if(!keys(input,['tool','operands','target'],'workspace').ok||!array(input.operands,2)||input.operands.length!==2||!integer(input.operands[0],0,120)||!integer(input.operands[1],0,120)||!integer(input.target,0,120)||input.operands[0]+input.operands[1]!==input.target)return invalid();
            return ok(Object.freeze({tool,operands:Object.freeze([input.operands[0],input.operands[1]] as const),target:input.target}));
        }
        case 'number-line':{
            if(!keys(input,['tool','start','position','jumps'],'workspace').ok||!integer(input.start,0,120)||!integer(input.position,0,120)||!array(input.jumps,maxLineJumps))return invalid();
            let position=input.start;const jumps:number[]=[];
            for(const d of input.jumps){if(typeof d!=='number'||!lineDeltas.some(n=>n===d)||!integer(position+d,0,120))return invalid();position+=d;jumps.push(d);}
            if(position!==input.position)return invalid();
            return ok(Object.freeze({tool,start:input.start,position,jumps:Object.freeze(jumps)}));
        }
    }
}
export function chartCells(mode:unknown,interval:unknown):Result<readonly Readonly<{number:number;highlighted:boolean}>[]>{
    if((mode!=='ordinary'&&mode!=='patterns')||!integer(interval,1,10))return fail('INVALID_CHART','chart');
    return ok(Object.freeze(Array.from({length:mode==='ordinary'?120:100},(_,i)=>Object.freeze({number:i+1,highlighted:mode==='patterns'&&(i+1)%interval===0}))));
}
export const frameCounts=(cells:readonly Cell[])=>Object.freeze({first:cells.filter(c=>c===1).length,second:cells.filter(c=>c===2).length,total:cells.filter(c=>c!==0).length});
export const comparePans=(piles:Piles)=>relation(total(piles.left),total(piles.right));
// Only a submitted, valid concrete configuration can count toward the two-way discovery.
// Canonical witnesses ignore slot/order, color swapping and moving unchanged pieces between trays.
/** Deterministic, bounded challenges. The workspace itself stays free-form. */
export function discoveryTarget(config:ToolConfig,index=0):number|null{
 const tool=config.contentId;
 if(config.contentVersion===1)return tool==='number-pieces'?14:tool==='number-frames'||tool==='number-rack'||tool==='number-line'?10:null;
 const pool=tool==='number-pieces'?[10,11,12,13,14,15,16,17,18,19,20]:tool==='number-frames'||tool==='number-rack'?[6,7,8,9,10,11,12,13,14,15]:tool==='number-line'?[5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20]:tool==='balance-tool'?[5,6,7,8,9,10,11,12,13,14,15]:null;
 return pool?pool[(config.seed%pool.length+index)%pool.length]!:null;
}
function discoveryKey(w:Workspace,config:ToolConfig,index=0):string|null{
 const target=discoveryTarget(config,index);
    switch(w.tool){
        case 'number-pieces':{
            if(total(w.piles.left)+total(w.piles.right)!==target)return null;
            return `pieces:${w.piles.left.tens+w.piles.right.tens}`;
        }
        case 'number-frames':{
            const c=frameCounts(w.cells);return c.total===target?`frames:${Math.min(c.first,c.second)}`:null;
        }
        case 'balance-tool':{
            const {left,right}=w.piles;if(total(left)===0||comparePans(w.piles)!==0||(target!==null&&total(left)!==target))return null;
            const parts=[left,right].map(q=>`${q.ones},${q.fives},${q.tens}`).sort();return `balance:${parts.join('|')}`;
        }
        case 'number-chart':case 'number-balancer':return null;
        case 'number-rack':return w.rows[0]+w.rows[1]===target?`rack:${Math.min(...w.rows)}`:null;
        case 'number-line':return w.start===0&&w.position===target&&w.jumps.every(n=>n>0)?`line:${[...w.jumps].sort((a,b)=>a-b).join(',')}`:null;
    }
}
export const discoveryComplete=(s:WorkspaceState)=>s.discoveries.length===2;
function change(w:Workspace,a:Record<string,unknown>):Result<Workspace>{
    switch(a.type){
        case 'quantity':{
            if((w.tool!=='number-pieces'&&w.tool!=='balance-tool')||!keys(a,['type','action'],'action').ok)return fail('INVALID_TOOL_ACTION','action');
            const p=applyQuantityAction(w.piles,a.action,w.tool==='number-pieces'?piecesConstraints:balanceConstraints);
            return p.ok?checkedWorkspace(w.tool,{...w,piles:p.value}):p;
        }
        case 'cell':{
            if(w.tool!=='number-frames'||!keys(a,['type','index','color'],'action').ok||!integer(a.index,0,19)||(a.color!==0&&a.color!==1&&a.color!==2))return fail('INVALID_CELL','action');
            return checkedWorkspace(w.tool,{...w,cells:w.cells.map((c,i)=>i===a.index?a.color:c)});
        }
        case 'frame-move':{
            if(w.tool!=='number-frames'||!keys(a,['type','from','to'],'action').ok||!integer(a.from,0,19)||!integer(a.to,0,19)||a.from===a.to||w.cells[a.from]===0||w.cells[a.to]!==0)return fail('INVALID_FRAME_MOVE','action');
            const color=w.cells[a.from]!;return checkedWorkspace(w.tool,{...w,cells:w.cells.map((c,i)=>i===a.from?0:i===a.to?color:c)});
        }
        case 'chart-mode':return w.tool==='number-chart'&&keys(a,['type','mode'],'action').ok?checkedWorkspace(w.tool,{...w,mode:a.mode}):fail('INVALID_TOOL_ACTION','action');
        case 'interval':return w.tool==='number-chart'&&w.mode==='patterns'&&keys(a,['type','interval'],'action').ok?checkedWorkspace(w.tool,{...w,interval:a.interval}):fail('INVALID_TOOL_ACTION','action');
        case 'rack-row':return w.tool==='number-rack'&&keys(a,['type','row','count'],'action').ok&&(a.row===0||a.row===1)&&integer(a.count,0,10)?checkedWorkspace(w.tool,{...w,rows:w.rows.map((n,i)=>i===a.row?a.count:n)}):fail('INVALID_RACK','action');
        case 'equation-start':return w.tool==='number-balancer'&&keys(a,['type','first','second'],'action').ok&&integer(a.first,0,120)&&integer(a.second,0,120)?checkedWorkspace(w.tool,{tool:w.tool,operands:[a.first,a.second],target:a.first+a.second}):fail('INVALID_EQUATION','action');
        case 'digit-transfer':{
            if(w.tool!=='number-balancer'||!keys(a,['type','from','place'],'action').ok||(a.from!==0&&a.from!==1)||(a.place!==1&&a.place!==10&&a.place!==100))return fail('INVALID_DIGIT_TRANSFER','action');
            const r=transferDigit(w.operands,a.from,a.place);return r.ok?checkedWorkspace(w.tool,{...w,operands:r.value}):r;
        }
        case 'line-start':return w.tool==='number-line'&&keys(a,['type','start'],'action').ok&&integer(a.start,0,120)?checkedWorkspace(w.tool,{tool:w.tool,start:a.start,position:a.start,jumps:[]}):fail('INVALID_LINE','action');
        case 'line-jump':return w.tool==='number-line'&&keys(a,['type','delta'],'action').ok&&typeof a.delta==='number'&&lineDeltas.some(n=>n===a.delta)&&w.jumps.length<maxLineJumps?checkedWorkspace(w.tool,{...w,position:w.position+a.delta,jumps:[...w.jumps,a.delta]}):fail('INVALID_JUMP','action');
        default:return fail('INVALID_TOOL_ACTION','action');
    }
}
function step(s:WorkspaceState,a:unknown):Result<WorkspaceState>{
    if(!record(a))return fail('INVALID_TOOL_ACTION','action');
    if(a.type==='undo'&&keys(a,['type'],'action').ok)return s.previous?ok(Object.freeze({...s,current:s.previous.workspace,previous:null})):fail('NO_HISTORY','workspace');
    if(a.type==='reset-workspace'&&keys(a,['type'],'action').ok)return ok(Object.freeze({...s,current:blank(s.config.contentId),previous:null}));
    if(a.type==='new-discovery'&&keys(a,['type'],'action').ok){if(s.config.contentVersion!==2||discoveryTarget(s.config)===null||(s.challengeIndex??0)>=10000)return fail('INVALID_TOOL_ACTION','action');return ok(Object.freeze({...s,challengeIndex:(s.challengeIndex??0)+1,discoveries:Object.freeze([])}));}
    if(a.type==='submit-discovery'&&keys(a,['type'],'action').ok){
        const key=discoveryKey(s.current,s.config,s.challengeIndex);
        if(key===null||discoveryComplete(s)||s.discoveries.some(w=>discoveryKey(w,s.config,s.challengeIndex)===key))return fail('NOT_NEW_DISCOVERY','discovery');
        return ok(Object.freeze({...s,discoveries:Object.freeze([...s.discoveries,s.current])}));
    }
    const copied=plainJson(a);if(!copied.ok)return copied;
    if(!record(copied.value))return fail('INVALID_TOOL_ACTION','action');
    const next=change(s.current,copied.value);if(!next.ok)return next;
    if(matches(next.value,s.current))return fail('NO_CHANGE','workspace');
    return ok(Object.freeze({...s,current:next.value,previous:Object.freeze({workspace:s.current,action:copied.value})}));
}
function restore(start:WorkspaceState,input:unknown):Result<WorkspaceState>{
    const invalid=()=>fail('INVALID_TOOL_RECOVERY','state');
    if(!record(input)||!keys(input,start.config.contentVersion===2?['config','current','previous','discoveries','challengeIndex']:['config','current','previous','discoveries'],'state').ok)return invalid();
    const c=validateToolConfig(input.config);if(!c.ok||!matches(c.value,start.config))return invalid();
    const index=c.value.contentVersion===2?input.challengeIndex:0;if(!integer(index,0,10000)||(discoveryTarget(c.value)===null&&index!==0))return invalid();
    const tool=c.value.contentId, current=checkedWorkspace(tool,input.current);if(!current.ok)return invalid();
    let previous:UndoEdit|null=null;
    if(input.previous!==null){
        if(!record(input.previous)||!keys(input.previous,['workspace','action'],'previous').ok)return invalid();
        const before=checkedWorkspace(tool,input.previous.workspace);if(!before.ok)return invalid();
        if(!record(input.previous.action))return invalid();
        const action=plainJson(input.previous.action);if(!action.ok||!record(action.value))return invalid();
        const replay=change(before.value,action.value);
        if(!replay.ok||matches(before.value,current.value)||!matches(replay.value,current.value))return invalid();
        previous=Object.freeze({workspace:before.value,action:action.value});
    }
    if(!array(input.discoveries,2))return invalid();
    const witnesses:Workspace[]=[];const seen=new Set<string>();
    for(const raw of input.discoveries){const w=checkedWorkspace(tool,raw);if(!w.ok)return invalid();const key=discoveryKey(w.value,c.value,index);if(key===null||seen.has(key))return invalid();seen.add(key);witnesses.push(w.value);}
    return ok(Object.freeze({config:c.value,current:current.value,previous,discoveries:Object.freeze(witnesses),...(c.value.contentVersion===2?{challengeIndex:index}:{})}));
}
// An Explore workspace is active even after discovery; only ordinary workspace reset is offered by UI.
const descriptor:ActivityDescriptor<ToolConfig,WorkspaceState,WorkspaceAction,never>=Object.freeze({
    kind:'g1-number-lab',schemaVersion:1,validate:validateToolConfig,
    initial:(config:ToolConfig)=>ok(Object.freeze({config,current:blank(config.contentId),previous:null,discoveries:Object.freeze([]),...(config.contentVersion===2?{challengeIndex:0}:{})})),
    step,complete:()=>fail('WORKSPACE_NONTERMINAL','workspace'),restore
});
const registry=createRegistry([descriptor]);
export const createNumberLab=(input:unknown,recovery?:unknown)=>registry.ok?createActivity(registry.value,descriptor,input,recovery):registry;
