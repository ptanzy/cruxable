import type {CSSProperties} from 'react';
import { createFactoryBreak, defaultFactoryBreakConfig, factoryBreakDefinition } from '@cruxable/learning-foundations/factory-break';
import Practice,{Actions,highlight,started} from '../activity-shared/Practice';
import type { BoardProps } from '../activity-shared/Practice';
import { Piece } from '../activity-shared/pieces';
import { FactoryMachine } from '../activity-shared/FactoryMachine';
import background from '../assets/artwork/factory-environment.webp';
function Board({state:s,problem:p,send,pointer,active,pending,outputs}:BoardProps){
    if(p.kind!=='factory-break'||s.board.kind!=='factory-break')throw Error('Wrong activity');const b=s.board;
    const position=(id:number)=>send({type:'boundary',id});
    return <><FactoryMachine mode="separation" operated={!!b.parts} state={s} outputs={outputs}><section className={`w4-chamber${highlight(pointer,'separator-load')}`} data-w4-drop="separator-load" aria-label="Separation area">
        {b.parts?<>{s.phase==='retry'&&<div className="w4-bed w4-separated">{b.parts.map((v,i)=><Piece key={i} value={v} previous={[p.target]}/>)}</div>}<p className="w4-equation">{b.parts[0]} + {b.parts[1]} = {p.target}</p></>:b.loaded?<>
        <div className="w4-separator-track" style={{'--split-count':p.target} as CSSProperties}><div className={`w4-rail${highlight(pointer,'rail')}`} data-w4-drop="rail" aria-label="Separator rail" onClick={e=>{if(e.target!==e.currentTarget)return;const r=e.currentTarget.getBoundingClientRect();const i=Math.round((e.clientX-r.left)/r.width*p.target);if(i>0&&i<p.target)position(i);}}>
        <button data-w4-focus="separator" className="w4-handle" style={{left:b.boundary===null?'0%':`${b.boundary/p.target*100}%`}} role="slider" aria-disabled={pending||!active} aria-label="Move separator" aria-valuemin={0} aria-valuemax={p.target-1} aria-valuenow={b.boundary??0} aria-valuetext={b.boundary===null?'Not selected':`After ${b.boundary} units`} {...pointer.handlers({kind:'separator',id:0,value:1,from:'rail',to:'rail'})} onKeyDown={e=>{if(pending){if(['Home','End','ArrowLeft','ArrowRight'].includes(e.key))e.preventDefault();return;}if(e.key==='Home'||e.key==='End'){e.preventDefault();position(e.key==='Home'?1:p.target-1);}else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();position(Math.max(1,Math.min(p.target-1,(b.boundary??(e.key==='ArrowRight'?0:p.target))+(e.key==='ArrowRight'?1:-1))));}}}>↔</button>
        </div><div className="w4-linear"><Piece value={p.target}/>{b.boundary!==null&&<span className="w4-cut" aria-hidden="true" style={{left:`${b.boundary/p.target*100}%`}}/>}</div></div>
        <p className="w4-equation">{b.boundary===null?'Choose a space between blocks.':`${b.boundary} + ${p.target-b.boundary} = ${p.target}`}</p></>:<div className="w4-bed"><p>Load your piece here.</p></div>}
    </section></FactoryMachine><div className={`w4-dock${active?'':' w4-inactive-dock'}`} inert={!active}>{!b.loaded&&<section className="w4-supply"><h3>Your piece</h3><button className="w4-manip" aria-disabled={pending} aria-label={`Load piece of ${p.target}`} {...pointer.handlers({kind:'original',id:0,value:p.target,from:'supply',to:'separator-load'})}><Piece value={p.target}/></button></section>}{b.loaded&&<p className="w4-instruction">Drag the golden handle, tap the rail, or use arrow keys to choose a separation.</p>}<Actions pending={pending} state={s} send={send} activate="Check Number" disabled={!b.loaded||b.boundary===null}/></div></>;
}
export default function FactoryBreak(){return <Practice activity="factory-break" create={(seed,recovery)=>started(createFactoryBreak(factoryBreakDefinition(defaultFactoryBreakConfig(seed)),recovery),recovery!==undefined)} render={props=><Board {...props}/>} background={background}/>;}

import {practiceCodec,validatePracticeBackup} from '../activity-shared/recovery';
import type {SemanticBackupValidator} from '../../../../packages/learner-data/src/backup';
export const validateBackup:SemanticBackupValidator=(s,e,c)=>validatePracticeBackup(practiceCodec((seed,recovery)=>started(createFactoryBreak(factoryBreakDefinition(defaultFactoryBreakConfig(seed)),recovery),recovery!==undefined),()=>0),s,e,c);
