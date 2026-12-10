import {useEffect,useState} from 'react';
import {useLearner} from './learner/context';
import Modal from './learner/Modal';
import type {ActivityId,Session,Json} from '../../../packages/learner-data/src/contracts';
import {sameVersions} from '../../../packages/learner-data/src/contracts';
import {checkpointVersions} from './learner/versions';
import background from './assets/artwork/mathematics-hub.webp';
import duo from './assets/artwork/duo-waving.webp';
import thumbnail from './assets/artwork/number-builder-thumbnail.webp';
import build from './assets/artwork/factory-build-thumbnail.webp';
import split from './assets/artwork/factory-break-thumbnail.webp';
import ten from './assets/artwork/make-ten-thumbnail.webp';
import jump from './assets/artwork/number-jump-thumbnail.webp';
import balance from './assets/artwork/balance-it-thumbnail.webp';
import explorer from './assets/artwork/number-explorer-thumbnail.webp';
const cards:readonly {id:ActivityId;title:string;skill:string;description:string;image:string}[]=[
{id:'number-builder',title:'Number Builder',skill:'Number composition',description:'Make numbers with groups of tens, fives and ones.',image:thumbnail},
{id:'factory-build',title:'The Factory: Build It Up',skill:'Grouping',description:'Join smaller pieces to make a bigger piece.',image:build},
{id:'factory-break',title:'The Factory: Break It Down',skill:'Decomposition',description:'Separate a piece into smaller groups.',image:split},
{id:'make-ten',title:'Make Ten',skill:'Number bonds',description:'Fill the ten-frame to make ten.',image:ten},
{id:'number-jump',title:'Number Jump',skill:'Number lines',description:'Jump forward and backward across sky platforms.',image:jump},
{id:'balance-it',title:'Balance It',skill:'Equality',description:'Make both sides of the scale equal.',image:balance},
{id:'number-explorer',title:'Number Explorer',skill:'Number relationships',description:'Discover numbers, order and patterns.',image:explorer}];
type CardState={activity:ActivityId;active?:{id:string;revision:number;summary:ReturnType<typeof progress>};completed:boolean};
function object(v:Json|undefined):{[key:string]:Json}|undefined{return v&&typeof v==='object'&&!Array.isArray(v)?v:undefined;}
function progress(s:Session){if(!sameVersions(s.versions,checkpointVersions(s.activity)))return null;const root=object(s.snapshot),game=object(root?.game),config=object(game?.config);const count=s.activity==='number-builder'?root?.count:config?.count;const completed=s.activity==='number-builder'?root?.completed:game?.completed;
 return typeof count==='number'&&typeof completed==='number'&&Number.isInteger(count)&&count>=1&&count<=20&&Number.isInteger(completed)&&completed>=0&&completed<=count?{count,completed}:null;}
export default function MathHub() {
 const {registered,launch}=useLearner();
 const [confirmation,setConfirmation]=useState<{activity:ActivityId;title:string;learnerId:string;expected:{id:string;revision:number}}|null>(null);
 const [data,setData]=useState<CardState[]|null>(null),[failed,setFailed]=useState(false),[retry,setRetry]=useState(0);
 useEffect(()=>{let live=true;if(registered){setData(null);setFailed(false);void registered.repository.activityCards(registered.access,cards.map(c=>c.id)).then(rows=>{if(live)setData(rows.map(row=>({activity:row.activity,completed:row.completed,...(row.active?{active:{id:row.active.id,revision:row.active.revision,summary:progress(row.active)}}:{})})));},()=>{if(live)setFailed(true);});}return()=>{live=false;};},[registered,retry]);
 return <><section className="hub-hero math-hero" style={{backgroundImage:`url(${background})`}}><div className="hub-welcome"><p className="eyebrow">First grade · Mathematics</p><h2>Discover the world of numbers</h2><p>Practice making numbers in different ways.</p></div><img className="hub-guides" src={duo} width="830" height="840" alt=""/></section><section className="destinations"><h2>Choose an activity</h2>
 {registered&&!data&&(failed?<p role="alert">Saved activities could not be read. <button onClick={()=>setRetry(v=>v+1)}>Retry</button></p>:<p role="status">Checking saved activities…</p>)}
 {cards.map(a=>{const state=data?.find(s=>s.activity===a.id),saved=state?.active,summary=saved?.summary;const label=saved?'Continue Playing':state?.completed?'Play Again':'Play Now';
 function prepare(kind:'continue'|'new'){if(registered)launch.current={activity:a.id,learnerId:registered.access.learnerId,kind,...(saved?{expected:{id:saved.id,revision:saved.revision}}:{})};}
 return <article key={a.id} className="activity-card" style={{marginTop:'1rem'}}><img src={a.image} width="640" height="360" alt=""/><div><p className="eyebrow">{a.skill}</p><h3>{a.title}</h3><p>{a.description}</p>
 {saved&&<div className="activity-progress"><p>{summary?`${summary.completed} of ${summary.count} challenges completed`:'Unfinished game saved on this device'}</p>{summary&&<progress aria-label={`${a.title} challenge progress`} max={summary.count} value={summary.completed}/>}</div>}
 {(!registered||state)&&<div className="activity-launch"><a className="action-link" href={`#/math/${a.id}`} aria-label={`${label} — ${a.title}`} onClick={event=>{if(!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey)prepare(saved?'continue':'new');}}>{label}</a>{saved&&<a className="secondary-launch" href={`#/math/${a.id}`} aria-label={`Start New — ${a.title}`} onClick={event=>{if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;event.preventDefault();if(registered)setConfirmation({activity:a.id,title:a.title,learnerId:registered.access.learnerId,expected:{id:saved.id,revision:saved.revision}});}}>Start New</a>}</div>}</div></article>;})}<p className="notice">More learning activities are planned but not available yet.</p></section>{confirmation&&<Modal labelledBy="new-game-title" size="small" onDismiss={()=>setConfirmation(null)}><section className="launch-confirm"><h2 id="new-game-title">Start a new game?</h2><p>{confirmation.title}: your unfinished game will be marked abandoned. Previous learning records are kept.</p><div className="wu06-row"><button onClick={()=>setConfirmation(null)}>Cancel</button><button className="confirm-primary" onClick={()=>{if(registered?.access.learnerId!==confirmation.learnerId){setConfirmation(null);return;}launch.current={activity:confirmation.activity,learnerId:confirmation.learnerId,kind:'new',expected:confirmation.expected};setConfirmation(null);window.location.hash=`#/math/${confirmation.activity}`;}}>Start New</button></div></section></Modal>}</>;
}
