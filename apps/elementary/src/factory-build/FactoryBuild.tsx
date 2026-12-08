import { createFactoryBuild, defaultFactoryBuildConfig, factoryBuildDefinition } from '@cruxable/learning-foundations/factory-build';
import { groupTotal } from '@cruxable/learning-foundations/number-groups';
import type { Group } from '@cruxable/learning-foundations/number-groups';
import Practice,{Actions,highlight,started} from '../activity-shared/Practice';
import type { BoardProps } from '../activity-shared/Practice';
import { Piece } from '../activity-shared/pieces';
import { FactoryMachine } from '../activity-shared/FactoryMachine';
import background from '../assets/artwork/factory-environment.webp';
function Board({state:s,problem:p,send,pointer,active}:BoardProps){
    if(p.kind!=='factory-build'||s.board.kind!=='factory-build')throw Error('Wrong activity');
    const a=s.board.assembly,total=groupTotal(a.loaded);
    // Last edit snapshot can omit the last piece. Successful input equation uses the original inventory minus remaining supply.
    const used=p.values.filter((_,i)=>!a.supply.some(x=>x.id===i));
    const group=(g:Group,from:'supply'|'loaded')=><button key={g.id} data-w4-focus={`group-${g.id}`} className="w4-manip" aria-label={`${from==='supply'?'Load':'Return'} piece of ${g.value}, piece ${g.id+1}`} disabled={!active} {...pointer.handlers({kind:'group',id:g.id,value:g.value,from,to:from==='supply'?'loaded':'supply'})}><Piece value={g.value}/></button>;
    return <><FactoryMachine mode="assembly" operated={!!a.finished}><section className={`w4-chamber${highlight(pointer,'loaded')}`} data-w4-drop="loaded" data-w4-disabled={!active} aria-label="Assembly area"><div className="w4-chamber-title"><strong>Assembly area</strong><span>{a.finished?a.finished.value:total} / {p.target}</span></div><div className="w4-bed">{a.finished?<div className="w4-assembled"><Piece value={a.finished.value} previous={used}/></div>:a.loaded.length?a.loaded.map(g=>group(g,'loaded')):<p>Drag smaller pieces here.</p>}</div><p className="w4-equation">{a.finished?`${used.join(' + ')} = ${a.finished.value}`:a.loaded.length?`${a.loaded.map(g=>g.value).join(' + ')} = ${total}`:'0'}</p></section>{active&&<div className="w4-activate"><button className="w4-primary" onClick={()=>send({type:'check'})}>Build it up!</button></div>}</FactoryMachine>
    {active&&<><section className={`w4-supply${highlight(pointer,'supply')}`} data-w4-drop="supply" aria-label="Available pieces"><h3>Choose pieces</h3><p>Drag or tap to load. Return pieces here to remove.</p><div className="w4-bed">{a.supply.map(g=>group(g,'supply'))}{!a.supply.length&&<p>No pieces left in supply.</p>}</div></section><Actions state={s} send={send} /></>}
    </>;
}
function Extra({state:s,send}:BoardProps){if(s.board.kind!=='factory-build')return null;const a=s.board.assembly;return <><h3>Add or remove pieces</h3>{[...new Set([...a.supply,...a.loaded].map(g=>g.value))].sort((x,y)=>x-y).map(v=>{const add=a.supply.find(g=>g.value===v),remove=a.loaded.find(g=>g.value===v);return <div className="w4-extra-row" key={v}><Piece value={v}/><button disabled={!add||groupTotal(a.loaded)+v>10} onClick={()=>add&&send({type:'load',id:add.id})}>Add {v}</button><button disabled={!remove} onClick={()=>remove&&send({type:'unload',id:remove.id})}>Remove {v}</button></div>;})}</>;}
export default function FactoryBuild(){return <Practice create={seed=>started(createFactoryBuild(factoryBuildDefinition(defaultFactoryBuildConfig(seed))))} render={props=><Board {...props}/>} extra={props=><Extra {...props}/>} background={background}/>;}
