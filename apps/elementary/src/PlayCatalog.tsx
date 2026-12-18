import {CatalogBanner} from './CatalogVisual';
import adventure from './assets/artwork/mathematics-hub.webp';
import {questTitles,questHref} from './quest-catalog';
import {questSessions} from '../../../packages/learner-data/src/session-only';
import {expandedHref} from './expanded-play-catalog';
import type {LegacyActivityId} from '../../../packages/learner-data/src/contracts';
import {useCatalogScroll} from './catalog-scroll';
import {useEffect,useState} from 'react';
import {useLearner} from './learner/context';
import type {Registered} from './learner/context';
import Modal from './learner/Modal';
import type {ActivityId,Session,Json} from '../../../packages/learner-data/src/contracts';
import {sameVersions} from '../../../packages/learner-data/src/contracts';
import {checkpointVersions} from './learner/versions';
import ModeNav from './ModeNav';
import thumbnail from './assets/artwork/number-builder-thumbnail.webp';
import build from './assets/artwork/factory-build-thumbnail.webp';
import split from './assets/artwork/factory-break-thumbnail.webp';
import ten from './assets/artwork/make-ten-thumbnail.webp';
import jump from './assets/artwork/number-jump-thumbnail.webp';
import balance from './assets/artwork/balance-it-thumbnail.webp';
import explorer from './assets/artwork/number-explorer-thumbnail.webp';
import treasure from './assets/artwork/treasure-map-thumbnail.webp';
import post from './assets/artwork/number-post-thumbnail.webp';
import balancer from './assets/artwork/number-balancer-thumbnail.webp';
const questArt={ 'treasure-map':treasure,'number-post':post,'number-balancer':balancer } as const;
const cards:readonly {id:LegacyActivityId;title:string;skill:string;description:string;image:string}[]=[
{id:'number-builder',title:'Number Builder',skill:'Number composition',description:'Make numbers with groups of tens, fives and ones.',image:thumbnail},
{id:'factory-build',title:'The Factory: Build It Up',skill:'Grouping',description:'Join smaller pieces to make a bigger piece.',image:build},
{id:'factory-break',title:'The Factory: Break It Down',skill:'Decomposition',description:'Separate a piece into smaller groups.',image:split},
{id:'make-ten',title:'Make Ten',skill:'Number bonds',description:'Fill the ten-frame to make ten.',image:ten},
{id:'number-jump',title:'Number Jump',skill:'Number lines',description:'Jump forward and backward across sky platforms.',image:jump},
{id:'balance-it',title:'Balance It',skill:'Equality',description:'Make both sides of the scale equal.',image:balance},
{id:'number-explorer',title:'Number Explorer',skill:'Number relationships',description:'Discover numbers, order and patterns.',image:explorer}];
type CardState={activity:ActivityId;active?:{id:string;revision:number;summary:ReturnType<typeof progress>};completed:boolean};
function object(v:Json|undefined):{[key:string]:Json}|undefined{return v&&typeof v==='object'&&!Array.isArray(v)?v:undefined;}
function progress(s:Session){if(!sameVersions(s.versions,checkpointVersions(s.activity)))return null;const root=object(s.snapshot),game=object(root?.game),config=object(game?.config),ordinary=object(root?.state),questConfig=object(ordinary?.config);const count=s.activity==='number-builder'?root?.count:config?.count??questConfig?.count;const completed=s.activity==='number-builder'?root?.completed:game?.completed;
 return typeof count==='number'&&typeof completed==='number'&&Number.isInteger(count)&&count>=1&&count<=20&&Number.isInteger(completed)&&completed>=0&&completed<=count?{count,completed}:null;}
export default function PlayCatalog() {
 const {registered,launch}=useLearner();
 const [confirmation,setConfirmation]=useState<{activity:ActivityId;title:string;owner:Registered;learnerId:string;expected:{id:string;revision:number}}|null>(null);
 const [result,setResult]=useState<{owner:Registered;retry:number;rows:CardState[]|null}|null>(null),[retry,setRetry]=useState(0);
 const current=result?.owner===registered&&result?.retry===retry?result:null;
 const data=current?.rows??null,failed=current!==null&&data===null;
 useEffect(()=>{let live=true;setResult(null);if(registered){void Promise.all([registered.repository.activityCards(registered.access,cards.map(c=>c.id)),registered.repository.activityCards(registered.access,questSessions)]).then(groups=>groups.flat()).then(async rows=>{const questCodec=(await import('../../../packages/learner-data/src/session-only-codec')).questCodec;const mapped=rows.map(row=>{let summary=row.active?progress(row.active):null;if(row.active&&questSessions.some(id=>id===row.activity)&&sameVersions(row.active.versions,checkpointVersions(row.active.activity))){try{const v=questCodec(row.activity as typeof questSessions[number]).restore(row.active.snapshot).snapshot.state;summary={count:v.config.count,completed:v.completed};}catch{summary=null;}}return {activity:row.activity,completed:row.completed,...(row.active?{active:{id:row.active.id,revision:row.active.revision,summary}}:{})};});if(live)setResult({owner:registered,retry,rows:mapped});}).catch(()=>{if(live)setResult({owner:registered,retry,rows:null});});}return()=>{live=false;};},[registered,retry]);
 useCatalogScroll('play',!registered||data!==null);
 return <div className="math-catalog"><ModeNav current="play"/><CatalogBanner mode="play" art={adventure}/><section className="destinations"><h2>Choose an activity</h2>
 {registered&&!data&&(failed?<p role="alert">Saved activities could not be read. <button onClick={()=>setRetry(v=>v+1)}>Retry</button></p>:<p role="status">Checking saved activities…</p>)}
 {cards.map(a=>{const state=data?.find(s=>s.activity===a.id),saved=state?.active,summary=saved?.summary;const label=saved?'Continue Playing':state?.completed?'Play Again':'Play Now';
 function prepare(kind:'continue'|'new'){if(registered)launch.current={activity:a.id,learnerId:registered.access.learnerId,kind,...(saved?{expected:{id:saved.id,revision:saved.revision}}:{})};}
 return <article key={a.id} className="activity-card" style={{marginTop:'1rem'}}><img src={a.image} width="640" height="360" alt=""/><div><p className="eyebrow">{a.skill}</p><h3>{a.title}</h3><p>{a.description}</p>
 {saved&&<div className="activity-progress"><p>{summary?`${summary.completed} of ${summary.count} challenges completed`:'Unfinished game saved on this device'}</p>{summary&&<progress aria-label={`${a.title} challenge progress`} max={summary.count} value={summary.completed}/>}</div>}
 {(!registered||state)&&<div className="activity-launch"><a className="action-link" href={`#/math/${a.id}`} aria-label={`${label} — ${a.title}`} onClick={event=>{if(!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey)prepare(saved?'continue':'new');}}>{label}</a>{saved&&<a className="secondary-launch" href={`#/math/${a.id}`} aria-label={`Start New — ${a.title}`} onClick={event=>{if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;event.preventDefault();if(registered)setConfirmation({activity:a.id,title:a.title,owner:registered,learnerId:registered.access.learnerId,expected:{id:saved.id,revision:saved.revision}});}}>Start New</a>}</div>}<a className="secondary-launch g1-expanded-link" href={expandedHref(a.id)} aria-label={`More Challenges — ${a.title}`}>More Challenges</a></div></article>;})}<section className="g1-quest-catalog" aria-label="New adventures"><h3>New adventures</h3>{questSessions.map(id=>{const state=data?.find(s=>s.activity===id),saved=state?.active,summary=saved?.summary,title=questTitles[id],label=saved?'Continue Playing':state?.completed?'Play Again':'Play Now';function prepare(kind:'continue'|'new'){if(registered)launch.current={activity:id,learnerId:registered.access.learnerId,kind,...(saved?{expected:{id:saved.id,revision:saved.revision}}:{})};}return <article className="g1-quest-card" key={id}><img src={questArt[id]} width="640" height="360" alt=""/><div><h3>{title}</h3><p>{id==='treasure-map'?'Follow number clues. Find treasure.':id==='number-post'?'Find the address. Deliver the mail.':'Move digits. Keep both sides equal.'}</p>{saved&&<div className="activity-progress"><p>{summary?`${summary.completed} of ${summary.count} ${id==='treasure-map'?'clues':id==='number-post'?'deliveries':'challenges'} completed`:'Unfinished game saved on this device'}</p>{summary&&<progress aria-label={`${title} challenge progress`} max={summary.count} value={summary.completed}/>}</div>}{(!registered||state)&&<div className="activity-launch"><a className="action-link" href={questHref(id)} aria-label={`${label} — ${title}`} onClick={event=>{if(!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey)prepare(saved?'continue':'new');}}>{label}</a>{saved&&<a className="secondary-launch" href={questHref(id)} aria-label={`Start New — ${title}`} onClick={event=>{if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;event.preventDefault();if(registered)setConfirmation({activity:id,title,owner:registered,learnerId:registered.access.learnerId,expected:{id:saved.id,revision:saved.revision}});}}>Start New</a>}</div>}</div></article>;})}</section><p className="notice">More learning activities are planned but not available yet.</p></section>{confirmation&&registered===confirmation.owner&&<Modal labelledBy="new-game-title" size="small" onDismiss={()=>setConfirmation(null)}><section className="launch-confirm"><h2 id="new-game-title">Start a new game?</h2><p>{confirmation.title}: your unfinished game will be marked abandoned. Previous learning records are kept.</p><div className="wu06-row"><button onClick={()=>setConfirmation(null)}>Cancel</button><button className="confirm-primary" onClick={()=>{if(registered!==confirmation.owner||registered?.access.learnerId!==confirmation.learnerId){setConfirmation(null);return;}launch.current={activity:confirmation.activity,learnerId:confirmation.learnerId,kind:'new',expected:confirmation.expected};setConfirmation(null);window.location.hash=questSessions.some(id=>id===confirmation.activity)?questHref(confirmation.activity as typeof questSessions[number]):`#/math/${confirmation.activity}`;}}>Start New</button></div></section></Modal>}</div>;
}
