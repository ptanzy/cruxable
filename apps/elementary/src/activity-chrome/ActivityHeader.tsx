import type {ReactNode} from 'react';
import './activity-header.css';

type Mode='Learn'|'Explore'|'Play';
type Progress=Readonly<{value:number;total:number;label:string;description:string}>;
/** Shared visual chrome, with one DOM navigation/progress path at every width. */
export default function ActivityHeader({mode,title,progress,children}:{mode:Mode;title?:string;progress?:Progress;children?:ReactNode}){
 return <header className={`g1-activity-header g1-header-${mode.toLowerCase()}`}>
  <a className="g1-activity-back" href={`#/math/${mode.toLowerCase()}`} aria-label={`Back to ${mode}`}>← {mode}</a>
  {title&&(mode==='Explore'?<h2 className="g1-activity-title">{title}</h2>:<p className="g1-activity-title">{title}</p>)}
  {progress&&<div className="g1-activity-progress"><span className="g1-progress-copy">{progress.description}</span><progress aria-label={progress.label} value={progress.value} max={progress.total}/>{progress.total<=10&&<span className="g1-progress-dots" aria-hidden="true">{Array.from({length:progress.total},(_,i)=><i key={i} className={i<progress.value?'done':i===progress.value?'current':''}/>)}</span>}</div>}
  {children}
 </header>;
}
