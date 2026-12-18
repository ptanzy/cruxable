import type {ReactNode} from 'react';

// The same unit geometry and colors as the manipulatives, not new image assets.
export type PieceValue=1|5|10;
export function PieceIcon({value}:{value:PieceValue}){
 return <span className={`g1-piece g1-piece-${value} g1-control-piece`} aria-hidden="true">{Array.from({length:value},(_,i)=><i key={i}/>)}</span>;
}
type Edit={label:string;disabled:boolean;run:()=>void};
export function QuantityStepper({value,count,remove,add,extra,label}:{value:PieceValue;count:number;remove:Edit;add:Edit;extra?:ReactNode;label?:string}){
 const name=label??(value===10?'Tens':value===5?'Fives':'Ones');
 return <div className="g1-quantity-chip" role="group" aria-label={name}>
  <button type="button" aria-label={remove.label} title={remove.label} disabled={remove.disabled} onClick={remove.run}>−</button>
  <span className="g1-chip-value"><PieceIcon value={value}/><strong>{count}<span className="g1-sr"> {count===1?'piece':'pieces'}</span></strong></span>
  <button type="button" aria-label={add.label} title={add.label} disabled={add.disabled} onClick={add.run}>+</button>
  {extra}
 </div>;
}
export function TransferControl({value,count,label,children}:{value:PieceValue;count:number;label:string;children:ReactNode}){
 return <div className="g1-quantity-chip g1-transfer-chip" role="group" aria-label={label}><span className="g1-chip-value"><PieceIcon value={value}/><strong>{count}<span className="g1-sr"> {count===1?'piece':'pieces'}</span></strong></span>{children}</div>;
}
