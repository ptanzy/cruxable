import { useEffect, useRef } from 'react';
import ActivityHeader from '../activity-chrome/ActivityHeader';
import type { ReactNode } from 'react';
import type { Activity, Result } from '@cruxable/learning-foundations/runtime';
import type { State, Action, Problem } from '@cruxable/learning-foundations/factory-build';
import { guides } from './art';
import { Counter, Piece } from './pieces';
import { usePointer } from './pointer';
import type { DragItem, PointerControls } from './pointer';
import './practice.css';
import {useActivityFocus} from './activity-focus';
import {useActivitySession} from '../learner/use-session';
import {practiceCodec} from './recovery';
import {dispatchPracticeEvidence} from './evidence';
import type {ActivityId} from '../../../../packages/learner-data/src/contracts';
export type Game=Activity<State,Action,Readonly<{completed:number;count:number}>>;
export type Output=Readonly<{order:number;values:readonly number[]}>;
export type BoardProps={outputs:readonly Output[];state:State;problem:Problem;send:(a:Action)=>void;pointer:PointerControls;active:boolean;pending:boolean};
export const randomSeed=()=>Math.floor(Math.random()*0x100000000)>>>0;
export function started(r:Result<Game>,restored=false):Game{if(!r.ok)throw Error(r.error.code);if(restored)return r.value;const s=r.value.dispatch({type:'start'});if(!s.ok)throw Error(s.error.code);return s.value;}
export function highlight(pointer:PointerControls,to:string){return pointer.preview?.item.to===to?` w4-ready${pointer.preview.over?' w4-over':''}`:'';}
export function Actions({state,send,activate,disabled=false,pending=false}:{state:State;send:(a:Action)=>void;activate?:string;disabled?:boolean;pending?:boolean}){return <div className="w4-actions"><button disabled={!state.history.length} aria-disabled={pending||!state.history.length} onClick={()=>send({type:'undo'})}>Undo</button><button aria-disabled={pending} onClick={()=>send({type:'reset'})}>Reset</button><button aria-disabled={pending} onClick={()=>send({type:'hint'})}>Hint</button>{activate&&<button className="w4-primary" disabled={disabled} aria-disabled={pending||disabled} onClick={()=>send({type:'check'})}>{activate}</button>}</div>;}
export default function Practice({create,render,background,activity}:{create:(seed:number,recovery?:unknown)=>Game;activity:ActivityId;render:(props:BoardProps)=>ReactNode;background?:string}){
    const codec=practiceCodec(create,randomSeed);const play=useActivitySession(activity,codec);const view=play.value,guide=view.guide;
    const s=view.game.snapshot.state,p=s.problems[s.index]!;const active=s.phase==='playing',pending=play.busy;const focus=useActivityFocus();
    const focusNext=useRef<string|null>(null);const heading=useRef<HTMLHeadingElement>(null),result=useRef<HTMLHeadingElement>(null),prev=useRef(`${s.index}:${s.phase}`);
    // Functional updater ensures rapid repeated events observe committed state.
    function send(a:Action){play.change(old=>{const {result:r,evidence}=dispatchPracticeEvidence(old.game,a);if(!r.ok)return {value:{...old,notice:r.error.code==='INVALID_MOVE'?'That piece does not fit here. Try removing a piece.':r.error.code==='INVALID_BOUNDARY'?'Choose a space between the blocks.':'That move is not available.'}};let next=r.value;if(next.snapshot.state.phase==='finished'){const done=next.dispatch({type:'complete'});if(done.ok)next=done.value;}const before=old.game.snapshot.state,after=next.snapshot.state;let outputs=old.outputs;if(after.completed>before.completed){const b=after.board;const values=b.kind==='factory-build'&&b.assembly.finished?[b.assembly.finished.value]:b.kind==='factory-break'&&b.parts?[...b.parts]:null;if(values)outputs=[...outputs,{order:after.index,values}].slice(-2);}return {value:{...old,game:next,notice:'',outputs},...(evidence?{evidence}:{})};});}
    function tap(item:DragItem,keyboard=false){if(pending)return;if(item.kind==='group'){if(keyboard)focusNext.current=`group-${item.id}`;send({type:item.from==='supply'?'load':'unload',id:item.id});}else if(item.kind==='original'){if(keyboard)focusNext.current='separator';send({type:'load-original'});}else if(item.kind==='counter'){if(item.from==='frame')send({type:'empty',id:item.id});else if(s.board.kind==='make-ten'){const cell=s.board.frame.cells.indexOf(false);if(cell>=0)send({type:'fill',id:cell});}}else if(item.kind==='cell')send({type:'fill',id:item.id});else if(item.kind==='separator'&&s.board.kind==='factory-break'&&s.board.boundary===null)send({type:'boundary',id:1});}
    function drop(item:DragItem,node:HTMLElement,x:number){
        if(item.kind==='group'||item.kind==='original'){tap(item);return;}
        if(item.kind==='counter'){if(item.from==='frame')tap(item);else send({type:'fill',id:Number(node.dataset.cell)});return;}
        if(item.kind==='separator'&&p.kind==='factory-break'){const r=node.getBoundingClientRect();const i=Math.round((x-r.left)/r.width*p.target);if(i>0&&i<p.target)send({type:'boundary',id:i});}
    }
    const pointer=usePointer(active&&!pending,p.id,drop,tap);
    useEffect(()=>{const next=`${s.index}:${s.phase}`;if(prev.current!==next){const target=(active?heading:result).current;if(target){focus.handoff(target,s.phase==='finished'||prev.current.endsWith(':finished'));prev.current=next;}}},[s.index,s.phase,active]);
    useEffect(()=>{if(focusNext.current){document.querySelector<HTMLElement>(`[data-w4-focus="${focusNext.current}"]`)?.focus({preventScroll:true});focusNext.current=null;}},[view]);
    const pose=s.phase==='finished'?'celebrating':s.phase==='success'?'thumbs-up':s.observation.assisted||s.phase==='retry'?'thinking':'presenting';
    const props:BoardProps={outputs:view.outputs,state:s,problem:p,send,pointer,active,pending};
    const instruction=p.kind==='factory-build'?`Make a piece of ${p.target}!`:p.kind==='factory-break'?`Make a ${p.pair[0]} and a ${p.pair[1]}!`:'How many more to make 10?';
    return play.wrap(<div {...focus.events} data-action-pending={pending} className={`w4-scene ${background?'w4-factory':'w4-lab'}`} style={background?{backgroundImage:`url(${background})`}:undefined}>
        <div className="w4-top g1-original-top"><ActivityHeader mode="Play" title={p.kind==='factory-build'?'Build It Up':p.kind==='factory-break'?'Break It Down':'Make Ten'} progress={{value:s.completed,total:s.config.count,label:'Challenges completed',description:`Challenge ${Math.min(s.index+1,s.config.count)} of ${s.config.count} · ${s.completed} complete`}}/></div>
        {s.phase==='finished'?<section className="w4-success"><h2 ref={result} tabIndex={-1}>LET’S GO! {s.message}</h2><img className="w4-celebrate" src={guides[guide].celebrating} alt=""/><div className="w4-actions"><button className="w4-primary" aria-disabled={pending} onClick={()=>play.replay(codec.fresh())}>Play again</button><a href="#/math/play">Choose another activity</a></div></section>:<>
        <header className="w4-order"><div><h2 ref={heading} tabIndex={-1}>{instruction}</h2><p>{p.kind==='factory-build'?'Put smaller pieces together.':p.kind==='factory-break'?'Choose where to separate the piece.':'Add counters to make exactly 10.'}</p></div>{p.kind==='factory-build'?<Piece value={p.target}/>:p.kind==='factory-break'?<span className="w4-order-pieces"><Piece value={p.pair[0]}/><Piece value={p.pair[1]}/></span>:<strong className="w4-target">10</strong>}</header>
        <div className="w4-layout"><aside className="w4-guide" data-guide={guide} data-testid="w4-guide"><div className="w4-speech"><strong>{s.phase==='success'?'SKILL MAXXING!':s.index===0&&!s.history.length&&!s.observation.checks?'LET’S GET INTO IT!':'KEEP ON COOKING!'}</strong><p>{s.message}</p></div><img src={guides[guide][pose]} alt=""/></aside>
        <section className="w4-play" aria-label="Playing area">{render(props)}
        {s.phase==='success'?<section className="w4-success"><h2 ref={result} tabIndex={-1}>{s.message}</h2><button className="w4-primary" aria-disabled={pending} onClick={()=>send({type:'next'})}>{s.completed===s.config.count?'Finish activity':'Next challenge'}</button></section>:s.phase==='retry'?<section className="w4-success"><h2 ref={result} tabIndex={-1}>Try another separation</h2><button aria-disabled={pending} onClick={()=>send({type:'retry'})}>Try again</button></section>:null}<p className="w4-live" role="status" aria-live="polite">{view.notice||s.message}</p></section></div>
        </>}
        {pointer.preview&&<div className="w4-drag" data-testid="w4-drag-preview" aria-hidden="true" style={{left:pointer.preview.x,top:pointer.preview.y}}>{pointer.preview.item.kind==='counter'?<Counter/>:pointer.preview.item.kind==='separator'?<span className="w4-handle">↔</span>:<Piece value={pointer.preview.item.value}/>}</div>}
        <p className="w4-note">Engineering POC · Synthetic practice · {play.registered?'Local learner progress':'Guest play — progress is not saved.'}</p>
    </div>);
}
