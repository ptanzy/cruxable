import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, MouseEvent as ReactMouseEvent, DragEvent as ReactDragEvent } from 'react';
import { total } from '@cruxable/learning-foundations/quantity';
import type { Denomination, Quantity } from '@cruxable/learning-foundations/quantity';
import { observe } from '@cruxable/learning-foundations/composition';
import type { NumberBuilderAction } from '@cruxable/learning-foundations/composition';
import { createSession, transition } from './session';
import type { SessionAction } from './session';
import { guides } from './art';
import workshop from '../assets/artwork/workshop.webp';
import './number-builder.css';
import {PieceSlot} from '../activity-shared/PieceSlot';

const denominations = [10, 5, 1] as const;
const names = { 1: 'one', 5: 'five', 10: 'ten' } as const;
const count = (q: Quantity, d: Denomination) => d === 1 ? q.ones : d === 5 ? q.fives : q.tens;
const pieces = (q: Quantity): Denomination[] => denominations.flatMap(d => Array<Denomination>(count(q, d)).fill(d));
const randomSeed = () => Math.floor(Math.random() * 4294967296);
function Token({ value }: { value: Denomination }) {
    return <span className={`token token-${value}`} aria-hidden="true"><span className="segments">{Array.from({length:value},(_,i)=><i key={i}/>)}</span><b>{value}</b></span>;
}
type Origin = 'supply' | 'tray';
type Gesture = { id:number; from:Origin; denomination:Denomination; x:number; y:number; moved:boolean; source:HTMLElement };
type Preview = { from:Origin; denomination:Denomination; x:number; y:number; over:boolean };
const dragThreshold = 8;

export default function NumberBuilder() {
    const [s,setSession] = useState(()=>createSession(randomSeed()));
    const [preview,setPreview] = useState<Preview|null>(null);
    const gesture = useRef<Gesture|null>(null);
    const suppressClick = useRef(false);
    const tray = useRef<HTMLElement>(null);
    const supply = useRef<HTMLElement>(null);
    const targetHeading = useRef<HTMLHeadingElement>(null);
    const successHeading = useRef<HTMLHeadingElement>(null);
    const prior = useRef({phase:s.phase,index:s.index,alternate:s.alternate});
    const send = (a:SessionAction)=>setSession(old=>transition(old,a));
    const math = (action:NumberBuilderAction)=>send({type:'math',action});
    const state = s.game.snapshot.state, q = state.history.current.left, o = observe(state);
    const active = s.phase === 'playing', available = state.problem.constraints.maxTotal-total(q);
    const tokens = pieces(q);
    const add = (d:Denomination)=>{if(active && available>=d) math({type:'add',pile:'left',denomination:d,count:1});};
    const remove = (d:Denomination)=>{if(active && count(q,d)>0) math({type:'remove',pile:'left',denomination:d,count:1});};
    function cancelGesture() {
        const g=gesture.current; gesture.current=null;
        if(g){suppressClick.current=true; if(g.source.hasPointerCapture(g.id))g.source.releasePointerCapture(g.id);}
        setPreview(null);
    }
    useEffect(()=>{
        const blur=()=>cancelGesture();
        const escape=(e:KeyboardEvent)=>{if(e.key==='Escape'&&gesture.current)cancelGesture();};
        window.addEventListener('blur',blur);window.addEventListener('keydown',escape);
        return ()=>{window.removeEventListener('blur',blur);window.removeEventListener('keydown',escape);const g=gesture.current;gesture.current=null;if(g?.source.hasPointerCapture(g.id))g.source.releasePointerCapture(g.id);};
    },[]);
    useEffect(()=>{
        const p=prior.current;
        if(p.phase!==s.phase||p.index!==s.index||p.alternate!==s.alternate){
            cancelGesture();
            (s.phase==='playing'?targetHeading:successHeading).current?.focus();
        }
        prior.current={phase:s.phase,index:s.index,alternate:s.alternate};
    },[s.phase,s.index,s.alternate]);
    function destination(from:Origin,x:number,y:number):boolean {
        const node=from==='supply'?tray.current:supply.current;
        if(!node)return false;
        const hit=document.elementFromPoint(x,y);
        return hit!==null && node.contains(hit);
    }
    function startPointer(e:ReactPointerEvent<HTMLElement>,from:Origin,d:Denomination){
        if(!active||!e.isPrimary||e.button!==0||gesture.current||(from==='supply'?available<d:count(q,d)===0))return;
        suppressClick.current=false;
        const source=e.currentTarget;
        try{source.setPointerCapture(e.pointerId);}catch{return;}
        gesture.current={id:e.pointerId,from,denomination:d,x:e.clientX,y:e.clientY,moved:false,source};
    }
    function movePointer(e:ReactPointerEvent<HTMLElement>){
        const g=gesture.current;if(!g||g.id!==e.pointerId)return;
        if(!g.moved&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<dragThreshold)return;
        g.moved=true;suppressClick.current=true;
        setPreview({from:g.from,denomination:g.denomination,x:e.clientX,y:e.clientY,over:destination(g.from,e.clientX,e.clientY)});
    }
    function finishPointer(e:ReactPointerEvent<HTMLElement>){
        const g=gesture.current;if(!g||g.id!==e.pointerId)return;
        // A final move can arrive only at release. Never turn a canceled/outside drag into a tap.
        const moved=g.moved||Math.hypot(e.clientX-g.x,e.clientY-g.y)>=dragThreshold;
        gesture.current=null;setPreview(null);
        if(g.source.hasPointerCapture(g.id))g.source.releasePointerCapture(g.id);
        // Pointer taps are also resolved here: browser touch-click synthesis may be
        // suppressed after a preceding drag or cancellation. Keyboard/AT click remains native.
        suppressClick.current=true;
        if(moved){if(active&&destination(g.from,e.clientX,e.clientY)){if(g.from==='supply')add(g.denomination);else remove(g.denomination);}}
        else if(active&&e.pointerType!=='mouse'){const hit=document.elementFromPoint(e.clientX,e.clientY);if(hit&&g.source.contains(hit)){if(g.from==='supply')add(g.denomination);else remove(g.denomination);}}else suppressClick.current=false;
    }
    function cancelPointer(e:ReactPointerEvent<HTMLElement>){if(gesture.current?.id===e.pointerId)cancelGesture();}
    function pieceClick(e:ReactMouseEvent<HTMLButtonElement>,from:Origin,d:Denomination){
        if(gesture.current)return;
        if(e.detail!==0&&suppressClick.current){suppressClick.current=false;return;}
        if(e.detail===0||e.detail===2){if(from==='supply')add(d);else remove(d);}
    }
    const handlers=(from:Origin,d:Denomination)=>({onPointerDown:(e:ReactPointerEvent<HTMLElement>)=>startPointer(e,from,d),onPointerMove:movePointer,onPointerUp:finishPointer,onPointerCancel:cancelPointer,onLostPointerCapture:cancelPointer,onDragStart:(e:ReactDragEvent)=>e.preventDefault()});
    const replay=()=>{cancelGesture();setSession(createSession(randomSeed(),s.count));};
    return <div className="workshop" style={{backgroundImage:`linear-gradient(180deg,rgba(17,30,65,.12),rgba(17,30,65,.25)),url(${workshop})`}}>
        <div className="activity-top"><a className="back-link" href="#/math">← Mathematics</a><div className="challenge-progress" aria-label={`${s.completed} of ${s.count} challenges completed`}><span>Challenge {s.index+1} of {s.count}</span><progress max={s.count} value={s.completed} aria-label="Required challenges completed"/></div></div>
        {s.phase==='finished'?<section className="finish-panel"><h2 ref={successHeading} tabIndex={-1}>Activity complete!</h2><p className="flavor">{s.flavor}</p><p>{s.message}</p><div className="celebration-duo"><img src={guides.boy.celebrating} width="700" height="840" alt=""/><img src={guides.girl.celebrating} width="700" height="840" alt=""/></div><p>All {s.count} required challenges completed.</p><div className="finish-actions"><button type="button" className="primary-button" onClick={replay}>Play again</button><a className="action-link" href="#/math">Back to mathematics</a></div></section>:<>
            <section className="target-banner"><span className="target-number" aria-hidden="true">{o.target}</span><div><h2 ref={targetHeading} tabIndex={-1}>Make the Number {o.target}</h2><p>{s.alternate?'Try a different grouping. This is optional.':'Choose tens, fives and ones to make the number.'}</p></div></section>
            <div className="game-layout"><aside className="guide-panel"><div className="guide-speech" role="status" aria-live="polite" aria-atomic="true"><p className="flavor">{s.flavor}</p><p>{s.message}</p></div><img data-testid="activity-guide" data-guide={s.guide} src={guides[s.guide][s.pose]} width="700" height="840" draggable={false} alt=""/></aside>
            <div className="game-board"><section ref={tray} className={`tray primary-tray${preview?.from==='supply'?preview.over?' drop-ready drop-over':' drop-ready':''}`} aria-label="My number">
                <div className="tray-title"><h3>My number</h3><span className="total-chip" data-testid="my-total">Total <strong>{total(q)}</strong></span></div>
                <p className="tray-summary">{q.tens} tens, {q.fives} fives, {q.ones} ones</p>
                <div className="piece-bed">{tokens.length?tokens.map((d,i)=><button type="button" className={active?'placed-piece':'placed-piece locked'} key={`${d}-${i}`} disabled={!active} aria-label={`Return ${names[d]}`} {...handlers('tray',d)} onClick={e=>pieceClick(e,'tray',d)}><Token value={d}/></button>):<span className="empty-tray">Add pieces here</span>}</div>
                <p className="equation" data-testid="left-equation">{tokens.length?`${tokens.join(' + ')} = ${total(q)}`:'0 = 0'}</p>
            </section></div></div>
            {active?<>
                <section className="tool-dock" aria-label="Number Builder tools">
                    <section ref={supply} className={`supply-zone${preview?.from==='tray'?preview.over?' drop-ready drop-over':' drop-ready':''}`} aria-label="Choose pieces">
                        <div className="supply-title"><h3>Choose pieces</h3><small>Drag pieces to make your number. Double-click or use the small controls instead.</small></div>
                        <div className="crx-piece-tray">{denominations.map(d=><PieceSlot key={d} name={`${names[d]} (${d}) piece`} remaining={Math.floor(available/d)} placed={count(q,d)} canAdd={available>=d} add={()=>add(d)} remove={()=>remove(d)} empty={<Token value={d}/>}><button type="button" className="supply-piece" {...handlers('supply',d)} aria-label={`Add ${names[d]}`} aria-disabled={available<d} onClick={e=>pieceClick(e,'supply',d)}><Token value={d}/></button></PieceSlot>)}</div>
                    </section>
                    <div className="control-row"><button type="button" aria-disabled={state.history.previous.length===0} onClick={()=>{if(state.history.previous.length)math({type:'undo'});}}>Undo</button><button type="button" onClick={()=>math({type:'reset-piles'})}>Reset</button><button type="button" onClick={()=>send({type:'hint'})}>Hint</button><button type="button" className="primary-button" onClick={()=>send({type:'check'})}>Check Number</button></div>
                    {s.alternate&&<button type="button" onClick={()=>send({type:'skip-alternate'})}>Skip optional practice</button>}
                </section>

            </>:<section className="success-panel"><h2 ref={successHeading} tabIndex={-1}>{s.message}</h2>{!s.alternateUsed&&<p>Can you make it another way?</p>}<div className="success-actions">{!s.alternateUsed&&<button type="button" onClick={()=>send({type:'alternate'})}>Try another way</button>}<button type="button" className="primary-button" onClick={()=>send({type:'next'})}>{s.completed===s.count?'Finish activity':'Next challenge'}</button></div></section>}
        </>}
        {preview&&<div className="drag-preview" data-testid="drag-preview" aria-hidden="true" style={{left:preview.x,top:preview.y}}><Token value={preview.denomination}/></div>}
        <p className="engineering-note">Engineering POC · Synthetic practice · No profile, rewards or saved learning records.</p>
    </div>;
}
