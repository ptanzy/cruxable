import {useEffect,useState} from 'react';
import {guides} from '../activity-shared/art';
import type {ReactNode} from 'react';
import './play-chrome.css';
import ActivityHeader from '../activity-chrome/ActivityHeader';
/** Presentation only: no task generation, evidence or persistence. */
export function PlayTop({index,count,completed,title}:{index:number;count:number;completed:number;title:string}){
 return <ActivityHeader mode="Play" title={title} progress={{value:completed,total:count,label:'Challenges completed',description:`Challenge ${Math.min(index+1,count)} of ${count}`}}/>;
}
export function PlayActions({children}:{children:ReactNode}){return <div className="g1-play-actions" role="group" aria-label="Game controls">{children}</div>;}

export type SceneArt='workshop'|'factory'|'jump'|'explorer'|'plain';
export type GuideMood='presenting'|'thinking'|'thumbs-up'|'celebrating';
const backgrounds={workshop:()=>import('./scene-art/workshop'),factory:()=>import('./scene-art/factory'),jump:()=>import('./scene-art/jump'),explorer:()=>import('./scene-art/explorer')};
const phrases:Record<GuideMood,string>={presenting:'LET’S GET INTO IT!',thinking:'KEEP ON COOKING!','thumbs-up':'SKILL MAXXING!',celebrating:'LET’S GO!'};
/** The saved seed determines guide identity, without adding recovery fields. Art
 * loading is decorative and never gates interaction or changes the math state. */
export function PlayScene({seed,scene,mood,className,top,heading,children}:{seed:number;scene:SceneArt;mood:GuideMood;className:string;top:ReactNode;heading:ReactNode;children:ReactNode}){
 const guide=seed%2===0?'boy':'girl';
 const [background,setBackground]=useState<{scene:SceneArt;url:string}|null>(null);
 useEffect(()=>{let live=true;if(scene!=='plain')void backgrounds[scene]().then(m=>{if(live)setBackground({scene,url:m.default});},()=>{/* Keep the readable fallback. */});return ()=>{live=false;};},[scene]);
 const url=background?.scene===scene?background.url:undefined;
 return <section className={`g1-workspace g1-play-scene ${className}`} data-scene={scene} style={url?{backgroundImage:`url(${url})`}:undefined}>
 {top}{heading}<div className="g1-play-layout"><aside className="g1-play-guide" data-guide={guide} data-pose={mood} data-testid="g1-play-guide"><div className="g1-guide-speech"><strong>{phrases[mood]}</strong></div><img src={guides[guide][mood]} alt="" draggable={false}/></aside><section className="g1-play-board" aria-label="Playing area">{children}</section></div></section>;
}
