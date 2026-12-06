import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Panel } from '../../packages/ui/src/index';
import '../../packages/ui/src/tokens.css';
import { createComposition, observe, syntheticEnvelope } from '../../packages/learning-foundations/src/adapter/index';
import type { CompositionAction, CompositionOutcome, CompositionState } from '../../packages/learning-foundations/src/adapter/index';
import type { Activity, Command } from '../../packages/learning-foundations/src/runtime/index';
import './style.css';
type Session = Activity<CompositionState,CompositionAction,CompositionOutcome>;
const create = () => { const r=createComposition({...syntheticEnvelope,config:{...syntheticEnvelope.config,minTarget:10,maxTarget:10}},0); if(!r.ok)throw Error('Invalid test fixture');return r.value; };
const errors:Record<string,string>={INSUFFICIENT_SUPPLY:'Not enough pieces for that action.',OBJECTIVE_NOT_MET:'The total does not match the target.',INVALID_TRANSITION:'Start or resume the fixture first.',ALREADY_COMPLETED:'The fixture is already complete.',NO_HISTORY:'No action to undo.',CAP_EXCEEDED:'The quantity limit would be exceeded.'};
function Harness(){
    const [session,setSession]=useState<Session>(create); const [message,setMessage]=useState('Ready to start.');
    const phase=session.snapshot.phase, observation=observe(session.snapshot.state);
    const dispatch=(command:Command<CompositionAction>)=>{const result=session.dispatch(command); if(!result.ok){setMessage(errors[result.error.code]??'That action is not available.');return;}setSession(result.value);const next=observe(result.value.snapshot.state);setMessage(`Total ${next.total}. ${result.value.snapshot.phase}.`);};
    const control=(label:string,command:Command<CompositionAction>,enabled:boolean,reason='Start or resume the fixture first.')=><button type="button" aria-disabled={!enabled} aria-describedby={!enabled?'reason':undefined} onClick={()=>{if(enabled)dispatch(command);else setMessage(reason);}}>{label}</button>;
    const active=phase==='active';
    return <main><h1>WU02 synthetic test fixture</h1><p>Engineering verification only. Not an instructional game.</p><Panel><h2>Composition interaction</h2><p>Target: {observation.target}</p><p data-testid="total">Total: {observation.total}</p><p>Pieces: {observation.quantity.tens} tens, {observation.quantity.fives} fives, {observation.quantity.ones} ones.</p><p>State: {phase}</p><div className="controls">
    {control('Start',{type:'start'},phase==='ready','Reset to start again.')}
    {control('Add one',{type:'action',action:{type:'add',pile:'left',denomination:1,count:1}},active)}
    {control('Add five',{type:'action',action:{type:'add',pile:'left',denomination:5,count:1}},active)}
    {control('Remove five',{type:'action',action:{type:'remove',pile:'left',denomination:5,count:1}},active)}
    {control('Exchange five ones',{type:'action',action:{type:'exchange',pile:'left',recipe:'ones-to-five'}},active)}
    {control('Undo',{type:'action',action:{type:'undo'}},active)}
    {control('Suspend',{type:'suspend'},active)}
    {control('Resume',{type:'resume'},phase==='suspended','Suspend first to resume.')}
    {control('Complete',{type:'complete'},active)}
    {control('Reset',{type:'reset'},true)}
    </div><p id="reason">Unavailable controls require the indicated fixture state. Start to act, suspend to resume, reset to start again.</p><p role="status" aria-live="polite" aria-atomic="true">{message}</p></Panel></main>;
}
const root=document.getElementById('root');if(!root)throw Error('Missing fixture root');createRoot(root).render(<Harness/>);
