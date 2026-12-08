import type { CSSProperties } from 'react';
export const palette=Object.freeze([
    ['#65DCB0','#19764B','#A3F5C8'],['#FF9191','#B52E3A','#FFC3C3'],['#C99AFF','#7136B7','#DFC3FF'],['#FFB36B','#BD5617','#FFD2A4'],['#FFDC85','#B96D09','#FFDF99'],['#74E7E9','#087F88','#B8F7F7'],['#FF9FCF','#AF397B','#FFCAE7'],['#A3A8FF','#4346AF','#C9CBFF'],['#D4AF86','#805331','#F4D2AB'],['#58ABFF','#1151A3','#A8DDFF']
] as const);
export function Piece({value,previous}:{value:number;previous?:readonly number[]}){
    const colors=palette[value-1];if(!colors)throw Error('Invalid piece value');
    const before=previous?.flatMap((v,g)=>Array.from({length:v},()=>({colors:palette[v-1]!,group:g})));
    return <span className={`w4-piece${previous?' w4-transform':''}`} data-value={value} aria-hidden="true" style={{'--piece-light':colors[0],'--piece-dark':colors[1],'--piece-edge':colors[2]} as CSSProperties}><span className="w4-units">{Array.from({length:value},(_,i)=><i key={i} style={before?.[i]?{'--old-light':before[i]!.colors[0],'--old-dark':before[i]!.colors[1],'--old-edge':before[i]!.colors[2],'--join-offset':`${previous && previous.length>1 ? (before[i]!.group-(previous.length-1)/2)*3 : 0}px`} as CSSProperties:undefined}/>)}</span><b>{value}</b></span>;
}
export function Counter({given=false}:{given?:boolean}){return <span aria-hidden="true" className={`w4-counter ${given?'given':'added'}`}><span>{given?'':'✓'}</span></span>;}
