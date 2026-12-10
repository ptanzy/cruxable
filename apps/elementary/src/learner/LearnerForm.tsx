import type { Profile } from '../../../../packages/learner-data/src/contracts';
import type { ReactNode } from 'react';
import { LearnerAvatar } from './IdentityIcons';

export const levels = {'grade-1':'First grade', independent:'Independent learning'} as const;
export const relationships = {self:'Myself', manager:'Someone I manage'} as const;
const icons = {star:'Star', rocket:'Rocket', blocks:'Blocks'} as const;

export type LearnerDetails = Pick<Profile,'alias'|'level'|'icon'>;
export const newLearnerDetails: LearnerDetails = {alias:'', level:'grade-1', icon:'star'};

export function LearnerFields({value,onChange,relationship,onRelationshipChange}:{
  value:LearnerDetails;
  onChange:(value:LearnerDetails)=>void;
  relationship:keyof typeof relationships|undefined;
  onRelationshipChange:((role:keyof typeof relationships)=>void)|undefined;
}) {
  return <>
    {onRelationshipChange&&<fieldset className="identity-choice">
      <legend>Who will learn?</legend>
      <div className="identity-columns">{Object.entries(relationships).map(([role,label])=>
        <label className="choice-tile" key={role}>
          <input type="radio" name="learner-relationship" checked={role===relationship}
            onChange={()=>onRelationshipChange(role==='self'?'self':'manager')}/>{label}
        </label>)}</div>
    </fieldset>}
    <div className="identity-columns">
      <label>Nickname<input required value={value.alias} onChange={e=>onChange({...value,alias:Array.from(e.target.value).slice(0,32).join('')})}/></label>
      <label>Learning level<select value={value.level} onChange={e=>onChange({...value,level:e.target.value==='independent'?'independent':'grade-1'})}>
        {Object.entries(levels).map(([code,label])=><option key={code} value={code}>{label}</option>)}
      </select></label>
    </div>
    <fieldset className="identity-choice icon-options">
      <legend>Profile icon</legend>
      <div className="wu06-row">{(Object.keys(icons) as Profile['icon'][]).map(icon=>
        <label className="choice-tile icon-option" key={icon}>
          <input type="radio" name="learner-icon" checked={icon===value.icon} aria-label={icons[icon]}
            onChange={()=>onChange({...value,icon})}/>
          <LearnerAvatar icon={icon}/>
        </label>)}</div>
    </fieldset>
  </>;
}

export function SectionHeading({title,description,actions,headingRef}:{
  title:string;description:string;actions?:ReactNode;headingRef?:React.Ref<HTMLHeadingElement>;
}) {
  return <div className="account-section-heading">
    <div><h3 ref={headingRef} tabIndex={-1}>{title}</h3><p>{description}</p></div>
    {actions}
  </div>;
}
