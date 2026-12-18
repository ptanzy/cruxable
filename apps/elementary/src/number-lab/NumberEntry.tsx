import {useState} from 'react';

/** Numeric production rather than choosing from a 121-item list. The parent
 * receives null for an unfinished or out-of-range draft, so Check stays fenced. */
export default function NumberEntry({label,value,onChange,max,disabled}:{label:string;value:number|null;onChange:(n:number|null)=>void;max:number;disabled:boolean}){
 const [draft,setDraft]=useState(value===null?'':String(value));
 const valid=/^(0|[1-9][0-9]{0,2})$/.test(draft)&&Number(draft)<=max;
 const change=(s:string)=>{if(!/^\d{0,3}$/.test(s))return;setDraft(s);onChange(/^(0|[1-9][0-9]{0,2})$/.test(s)&&Number(s)<=max?Number(s):null);};
 return <div className="g1-number-entry"><label className="g1-input">{label}<input className="g1-digit-input" type="text" inputMode="numeric" maxLength={3} value={draft} onChange={e=>change(e.target.value)} disabled={disabled} aria-invalid={draft!==''&&!valid}/></label><div className="g1-digit-pad" role="group" aria-label={`${label} keypad`}>{[1,2,3,4,5,6,7,8,9,0].map(n=><button key={n} disabled={disabled||draft.length===3} onClick={()=>change(draft+String(n))}>{n}</button>)}<button disabled={disabled||draft===''} onClick={()=>change(draft.slice(0,-1))}>Erase</button><button disabled={disabled||draft===''} onClick={()=>change('')}>Clear</button></div>{draft!==''&&!valid&&<p>Use 0 to {max}. No extra zeros at the start.</p>}</div>;
}
