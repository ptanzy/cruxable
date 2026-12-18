import { createFactoryBuild, defaultFactoryBuildConfig, factoryBuildDefinition } from '@cruxable/learning-foundations/factory-build';
import { groupTotal } from '@cruxable/learning-foundations/number-groups';
import type { Group } from '@cruxable/learning-foundations/number-groups';
import Practice,{Actions,highlight,started} from '../activity-shared/Practice';
import type { BoardProps } from '../activity-shared/Practice';
import { Piece } from '../activity-shared/pieces';
import {PieceSlot,PieceTray} from '../activity-shared/PieceSlot';
import { FactoryMachine } from '../activity-shared/FactoryMachine';
import background from '../assets/artwork/factory-environment.webp';
function Board({state:s,problem:p,send,pointer,active,pending,outputs}:BoardProps){
    if(p.kind!=='factory-build'||s.board.kind!=='factory-build')throw Error('Wrong activity');
    const a=s.board.assembly,total=groupTotal(a.loaded);
    // Last edit snapshot can omit the last piece. Successful input equation uses the original inventory minus remaining supply.
    const used=p.values.filter((_,i)=>!a.supply.some(x=>x.id===i));
    const group=(g:Group,from:'supply'|'loaded')=><button key={g.id} data-w4-focus={`group-${g.id}`} className="w4-manip" aria-label={`${from==='supply'?'Load':'Return'} piece of ${g.value}, piece ${g.id+1}`} disabled={!active} aria-disabled={!active||pending} {...pointer.handlers({kind:'group',dragFirst:true,id:g.id,value:g.value,from,to:from==='supply'?'loaded':'supply'})}><Piece value={g.value}/></button>;
    return <><FactoryMachine mode="assembly" operated={!!a.finished} state={s} outputs={outputs}><section className={`w4-chamber${highlight(pointer,'loaded')}`} data-w4-drop="loaded" data-w4-disabled={!active||pending} aria-label="Assembly area"><div className="w4-chamber-title"><strong>Assembly area</strong><span>{a.finished?a.finished.value:total} / {p.target}</span></div><div className="w4-bed">{a.finished?null:a.loaded.length?a.loaded.map(g=>group(g,'loaded')):<p>Drag smaller pieces here.</p>}</div><p className="w4-equation">{a.finished?`${used.join(' + ')} = ${a.finished.value}`:a.loaded.length?`${a.loaded.map(g=>g.value).join(' + ')} = ${total}`:'0'}</p></section></FactoryMachine>
    <div className={`w4-dock${active?'':' w4-inactive-dock'}`} inert={!active}><section className={`w4-supply${highlight(pointer,'supply')}`} data-w4-drop="supply" aria-label="Available pieces"><PieceTray pending={pending} active={active}>{[...new Set(p.values)].sort((a,b)=>a-b).map(v=>{const adds=a.supply.filter(g=>g.value===v),removes=a.loaded.filter(g=>g.value===v);return <PieceSlot pending={pending} key={v} name={`${v}-unit piece`} remaining={adds.length} placed={removes.length} canAdd={total+v<=10} add={()=>adds[0]&&send({type:'load',id:adds[0].id})} remove={()=>removes.at(-1)&&send({type:'unload',id:removes.at(-1)!.id})} empty={<Piece value={v}/>}>{adds[0]?group(adds[0],'supply'):<Piece value={v}/>}</PieceSlot>;})}</PieceTray></section><Actions pending={pending} state={s} send={send} activate="Check Number" /></div>
    </>;
}
export default function FactoryBuild(){return <Practice activity="factory-build" create={(seed,recovery)=>started(createFactoryBuild(factoryBuildDefinition(defaultFactoryBuildConfig(seed)),recovery),recovery!==undefined)} render={props=><Board {...props}/>} background={background}/>;}

import {practiceCodec,validatePracticeBackup} from '../activity-shared/recovery';
import type {SemanticBackupValidator} from '../../../../packages/learner-data/src/backup';
export const validateBackup:SemanticBackupValidator=(s,e,c)=>validatePracticeBackup(practiceCodec((seed,recovery)=>started(createFactoryBuild(factoryBuildDefinition(defaultFactoryBuildConfig(seed)),recovery),recovery!==undefined),()=>0),s,e,c);
