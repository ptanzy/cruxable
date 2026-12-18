import type {ReactNode} from 'react';
import ActivityHeader from '../activity-chrome/ActivityHeader';
import academy from '../assets/artwork/learn-classroom-environment.webp';
import boy from '../assets/artwork/boy-presenting.webp';
import girl from '../assets/artwork/girl-presenting.webp';
import './learn-classroom.css';

/** Presentation only. Dedicated classroom artwork, independent of lesson state. */
export default function LearnClassroom({title,progress,total,completed,workspace,prompt,children}:{title:string;progress:number;total:number;completed:boolean;workspace:'compact'|'standard'|'wide';prompt:ReactNode;children:ReactNode}){
 const guide=Array.from(title).reduce((sum,c)=>sum+c.charCodeAt(0),0)%2===0?boy:girl;
 return <section className={`g1-workspace g1-learn-classroom g1-lesson-${workspace}`} aria-label={title} style={{backgroundImage:`url(${academy})`}}>
  <ActivityHeader mode="Learn" title={title} progress={{value:progress,total,label:'Lesson steps complete',description:completed?'Lesson finished':`Step ${progress+1} of ${total}`}}>{prompt}</ActivityHeader>
  <div className="g1-classroom-scene" aria-hidden="true"/>
  <div className="g1-classroom-layout"><aside className="g1-classroom-guide" aria-hidden="true"><img src={guide} alt="" draggable={false}/></aside><div className="g1-classroom-surface">{children}</div></div>
 </section>;
}
