import type { Profile } from '../../../../packages/learner-data/src/contracts';

export function PersonIcon() {
  return <svg className="account-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="8" r="4"/><path d="M4 21v-3a8 8 0 0 1 16 0v3"/>
  </svg>;
}

export function LockIcon() {
  return <svg className="account-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>
  </svg>;
}

const symbols = {star:'★', rocket:'↗', blocks:'▦'};

export function LearnerAvatar({icon}:{icon?:Profile['icon']|undefined}) {
  return <span className={`learner-avatar avatar-${icon ?? 'guest'}`} aria-hidden="true">{icon ? symbols[icon] : <PersonIcon/>}</span>;
}

export function ManagerAvatar({status}:{status:'authenticated'|'signed-out'|'locked'}) {
  return <span className={`manager-avatar manager-${status}`} aria-hidden="true">
    {status === 'signed-out' ? <PersonIcon/> : 'AM'}
    {status === 'locked' && <span className="manager-lock"><LockIcon/></span>}
  </span>;
}
