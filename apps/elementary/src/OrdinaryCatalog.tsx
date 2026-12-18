import {CatalogBanner,CatalogIllustration} from './CatalogVisual';
import {useEffect,useState} from 'react';
import {useLearner} from './learner/context';
import type {SessionOnlyId} from '../../../packages/learner-data/src/session-only';
import type {ActivityId} from '../../../packages/learner-data/src/contracts';
import {useCatalogScroll} from './catalog-scroll';
import ModeNav from './ModeNav';
import {lessonPages,toolCards} from './ordinary-catalog-data';
import Modal from './learner/Modal';
import type {Registered} from './learner/context';
let lastLearnPage=0; // Non-sensitive, tab-local browsing preference.
type Row={activity:ActivityId;active?:{id:string;revision:number};completed:boolean};
export default function OrdinaryCatalog({mode,art}:{mode:'learn'|'explore';art:string}){
 const [page,setPage]=useState(()=>mode==='learn'?lastLearnPage:0);
 const cards=mode==='learn'?lessonPages[page]!.cards:toolCards;
 const {registered,launch}=useLearner();
 const [result,setResult]=useState<{owner:Registered;cards:typeof cards;retry:number;rows:Row[]|null}|null>(null),[retry,setRetry]=useState(0);
 // Match the exact authority and query before displaying progress, even
 // during the render before a new effect starts. Never show stale rows.
 const current=result?.owner===registered&&result?.cards===cards&&result?.retry===retry?result:null;
 const data=current?.rows??null,failed=current!==null&&data===null;
 const [confirm,setConfirm]=useState<{activity:SessionOnlyId;title:string;owner:Registered;learnerId:string;expected:{id:string;revision:number}}|null>(null);
 useEffect(()=>{let live=true;setResult(null);if(registered)void registered.repository.activityCards(registered.access,cards.map(c=>c.id)).then(rows=>{if(live)setResult({owner:registered,cards,retry,rows:rows.map(row=>({activity:row.activity,completed:row.completed,...(row.active?{active:{id:row.active.id,revision:row.active.revision}}:{})}))});},()=>{if(live)setResult({owner:registered,cards,retry,rows:null});});return()=>{live=false;};},[registered,cards,retry]);
 useCatalogScroll(mode,!registered||data!==null);
 const noun=mode==='learn'?'lesson':'workspace';
 const href=(id:SessionOnlyId)=>`#/math/${mode}/${id}`;
 return <div className="math-catalog"><ModeNav current={mode}/><CatalogBanner mode={mode} art={art}/><section className="destinations"><h2>{mode==='learn'?'Choose a lesson':'Number Lab'}</h2>
 {mode==='learn'&&<><div className="g1-unit-nav" role="group" aria-label="Lesson units">{lessonPages.map((unit,i)=><button key={i} aria-pressed={page===i} onClick={()=>{setConfirm(null);lastLearnPage=i;setPage(i);}}>{unit.title}</button>)}</div><h3>{lessonPages[page]!.title}</h3></>}
 {registered&&!data&&(failed?<p role="alert">Saved progress could not be read. <button onClick={()=>setRetry(v=>v+1)}>Retry</button></p>:<p role="status">Checking saved progress…</p>)}
 <div className="g1-catalog-grid">{cards.map(c=>{const row=data?.find(r=>r.activity===c.id),saved=row?.active,label=saved?'Continue':row?.completed?'Try Again':mode==='learn'?'Learn':'Explore';
 return <article className="g1-catalog-card" key={c.id}><CatalogIllustration id={c.id} symbol={c.symbol}/><h3>{c.title}</h3><p>{c.description}</p>{saved&&<p>Saved on this device</p>}{row?.completed&&<p>Lesson complete</p>}
 {(!registered||row)&&<div className="activity-launch"><a className="action-link" href={href(c.id)} aria-label={`${label} — ${c.title}`} onClick={event=>{if(registered&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey)launch.current={activity:c.id,learnerId:registered.access.learnerId,kind:saved?'continue':'new',...(saved?{expected:saved}:{})};}}>{label}</a>{saved&&<button className="secondary-launch" onClick={()=>{if(registered)setConfirm({activity:c.id,title:c.title,owner:registered,learnerId:registered.access.learnerId,expected:saved});}}>Start New</button>}</div>}</article>;
 })}</div></section>{confirm&&registered===confirm.owner&&<Modal labelledBy="new-learning-title" size="small" onDismiss={()=>setConfirm(null)}><section className="launch-confirm"><h2 id="new-learning-title">Start a new {noun}?</h2><p>{confirm.title}: your unfinished {noun} will be kept as abandoned.</p><div className="wu06-row"><button onClick={()=>setConfirm(null)}>Cancel</button><button onClick={()=>{if(registered!==confirm.owner){setConfirm(null);return;}launch.current={activity:confirm.activity,learnerId:confirm.learnerId,kind:'new',expected:confirm.expected};setConfirm(null);window.location.hash=href(confirm.activity);}}>Start New</button></div></section></Modal>}</div>;
}
