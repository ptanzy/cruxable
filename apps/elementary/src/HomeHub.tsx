import { ActionLink } from '@cruxable/ui';
import background from './assets/artwork/elementary-hub.webp';
import duo from './assets/artwork/duo-waving.webp';
const subjects = ['Mathematics','English','Science','Social Studies','Computer Science','Financial Skills','Interpersonal Skills','Brain Gymnasium'] as const;
const symbols = ['+','book','flask','globe','code','coin','people','brain'] as const;
function SubjectIcon({ index }: {index:number}) {
    const symbol = symbols[index];
    return <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        {symbol==='+'?<path d="M10 14h12m-6-6v12m12-6h12M10 30l12 12m0-12L10 42m18-6h12m-6-5h.1m-.1 10h.1"/>:symbol==='book'?<path d="M24 12C17 7 9 8 5 10v27c7-3 13-2 19 2 6-4 12-5 19-2V10c-8-2-12-2-19 2v27"/>:symbol==='flask'?<path d="M18 6h12m-9 0v14L8 38q-2 5 4 5h24q6 0 4-5L27 20V6M14 30h20"/>:symbol==='globe'?<><circle cx="24" cy="24" r="19"/><ellipse cx="24" cy="24" rx="9" ry="19"/><path d="M5 24h38M10 13h28M10 35h28"/></>:symbol==='code'?<path d="M17 12L5 24l12 12m14-24 12 12-12 12M27 8l-6 32"/>:symbol==='coin'?<><ellipse cx="24" cy="15" rx="16" ry="7"/><path d="M8 15v9c0 9 32 9 32 0v-9M8 24v9c0 9 32 9 32 0v-9"/></>:symbol==='people'?<><circle cx="24" cy="13" r="6"/><circle cx="9" cy="20" r="4"/><circle cx="39" cy="20" r="4"/><path d="M13 41v-9a11 11 0 0 1 22 0v9zM5 38v-8q0-5 8-5m22 0q8 0 8 5v8"/></>:<path d="M24 10C17 1 8 8 10 16 1 18 2 30 10 32c-1 10 10 14 14 5 4 9 15 5 14-5 8-2 9-14 0-16 2-8-7-15-14-6v27M10 16l7 5m21-5-7 5M10 32l7-4m21 4-7-4"/>}
    </svg>;
}
export default function HomeHub({guest,onSetup}:{guest:boolean;onSetup:()=>void}) {
    return <><section className="hub-hero" style={{backgroundImage:`url(${background})`}}><div className="hub-welcome"><p className="eyebrow">Your learning adventure</p><h2>Explore. Learn. Grow.</h2><p>Choose a learning area to get started.</p><ActionLink href="#/math">Explore math</ActionLink></div><img className="hub-guides" src={duo} width="830" height="840" alt=""/></section>{guest&&<aside className="save-invitation"><div><h2>Save your adventures</h2><p>Set up a learner profile to save progress and play again on this device.</p></div><button onClick={onSetup}>Get started</button></aside>}<section className="destinations"><h2>Learning areas</h2><div className="subject-grid">{subjects.map((s,i)=><article className={`subject-card subject-${i}`} key={s}><SubjectIcon index={i}/><h3>{s}</h3>{i===0?<a className="subject-link" href="#/math" aria-label="Open Mathematics">Open learning area</a>:<span className="planned-label">Planned · not available</span>}</article>)}</div></section></>;
}
