import type {ReactNode} from 'react';
import './explore-workshop.css';
import ActivityHeader from '../activity-chrome/ActivityHeader';
import workshop from '../assets/artwork/explore-discovery-environment.webp';

/** A presentation-only discovery bench. No progress, timers or reward state. */
export default function ExploreWorkshop({title,tool,instruction,children,actions}:{title:string;tool:string;instruction:string;children:ReactNode;actions:ReactNode}){
 return <section className="g1-workspace g1-explore-workshop" data-tool={tool} aria-label={title} style={{backgroundImage:`url(${workshop})`}}>
  <ActivityHeader mode="Explore" title={title}><p className="g1-explore-prompt">{instruction}</p></ActivityHeader>
  <div className="g1-explore-shelf" aria-hidden="true"/>
  <div className="g1-explore-bench">{children}</div>
  <footer className="g1-explore-actions">{actions}</footer>
 </section>;
}
