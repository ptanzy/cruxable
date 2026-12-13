import {boundedJson,exact,requireThat,validId} from './contracts';
import {correctChoice,equalityTasks,equalityVersion,phases} from '../../intelligence-contracts/src/assessment';
import type {AssessmentPhase,Choice} from '../../intelligence-contracts/src/assessment';
export const assessmentStore='assessmentLedger' as const;
export const maxAssessments=128,maxAssessmentBytes=2048;
export const isAssessmentLabName=(name:string)=>/^cruxable-b2-lab-[a-zA-Z0-9-]{1,80}$/.test(name);
export type ReportedSupport='none-reported'|'assisted'|'unknown';
export type AssessmentResponse={taskId:string;choice:Choice;support:ReportedSupport;correct:boolean;submittedAt:number};
export type AssessmentRecord={assignmentId:string;learnerId:string;sequence:number;contentVersion:1;phase:AssessmentPhase;priorId:string|null;exposure:'first-set'|'repeated-set';status:'active'|'completed'|'canceled';created:number;closedAt:number|null;responses:AssessmentResponse[]};
export type AssessmentView=Omit<AssessmentRecord,'responses'>&{answered:number;responses:readonly AssessmentResponse[]};
const timestamp=(n:unknown):n is number=>Number.isSafeInteger(n)&&typeof n==='number'&&n>=0;
export function checkAssessment(raw:unknown):AssessmentRecord{
 boundedJson(raw,maxAssessmentBytes);exact(raw,['assignmentId','learnerId','sequence','contentVersion','phase','priorId','exposure','status','created','closedAt','responses']);
 const r=raw as AssessmentRecord;
 requireThat(validId(r.assignmentId)&&validId(r.learnerId)&&Number.isSafeInteger(r.sequence)&&r.sequence>=1&&r.sequence<=maxAssessments&&r.contentVersion===equalityVersion&&phases.includes(r.phase)&&['first-set','repeated-set'].includes(r.exposure)&&['active','completed','canceled'].includes(r.status)&&timestamp(r.created),'INVALID_ASSESSMENT');
 requireThat(r.phase==='check'?r.priorId===null:validId(r.priorId)&&r.priorId!==r.assignmentId,'INVALID_ASSESSMENT_LINEAGE');
 const tasks=equalityTasks(r.phase);requireThat(Array.isArray(r.responses)&&r.responses.length<=tasks.length,'INVALID_ASSESSMENT');let last=r.created;
 r.responses.forEach((response,i)=>{exact(response,['taskId','choice','support','correct','submittedAt']);const t=tasks[i]!;
  requireThat(response.taskId===t.id&&['yes','no'].includes(response.choice)&&['none-reported','assisted','unknown'].includes(response.support)&&typeof response.correct==='boolean'&&response.correct===(correctChoice(t)===response.choice)&&timestamp(response.submittedAt)&&response.submittedAt>=last,'INVALID_ASSESSMENT_RESPONSE');last=response.submittedAt;});
 requireThat(r.status==='active'?r.closedAt===null&&r.responses.length<tasks.length:timestamp(r.closedAt)&&r.closedAt>=last&&(r.status==='completed'?r.responses.length===tasks.length:r.responses.length<tasks.length),'INVALID_ASSESSMENT_STATUS');
 return r;
}
/** Complete scope, not a partial list. Check history consistency independent of UI. */
export function checkAssessmentHistory(raw:unknown,learnerId:string,allowActive=true):AssessmentRecord[]{
 requireThat(Array.isArray(raw)&&raw.length<=maxAssessments,'ASSESSMENT_LIMIT');const rows=raw.map(checkAssessment);const byId=new Map(rows.map(r=>[r.assignmentId,r]));
 requireThat(byId.size===rows.length&&rows.every(r=>r.learnerId===learnerId)&&rows.filter(r=>r.status==='active').length<=(allowActive?1:0),'INVALID_ASSESSMENT_HISTORY');
 const ordered=[...rows].sort((a,b)=>a.sequence-b.sequence),seen=new Set<AssessmentPhase>();
 for(let i=0;i<ordered.length;i++){const r=ordered[i]!,previous=ordered[i-1];
  requireThat(r.sequence===i+1&&(!previous||previous.closedAt!==null&&previous.closedAt<=r.created),'INVALID_ASSESSMENT_SEQUENCE');
  requireThat(r.exposure===(seen.has(r.phase)?'repeated-set':'first-set'),'INVALID_ASSESSMENT_EXPOSURE');seen.add(r.phase);
  if(r.priorId!==null){const p=byId.get(r.priorId);requireThat(p?.status==='completed'&&p.sequence<r.sequence&&p.phase===phases[phases.indexOf(r.phase)-1]&&p.closedAt!==null&&p.closedAt<=r.created,'INVALID_ASSESSMENT_LINEAGE');}
 }
 return ordered;
}
export function assessmentView(r:AssessmentRecord):AssessmentView{
 // Never return a correctness-bearing response while related items are open.
 return {...r,answered:r.responses.length,responses:r.status==='completed'?r.responses.map(x=>({...x})):[]};
}
export function newAssessment(learnerId:string,assignmentId:string,phase:AssessmentPhase,priorId:string|null,history:readonly AssessmentRecord[],now:number):AssessmentRecord{
 const r:AssessmentRecord={assignmentId,learnerId,sequence:history.length+1,contentVersion:equalityVersion,phase,priorId,exposure:history.some(x=>x.phase===phase)?'repeated-set':'first-set',status:'active',created:now,closedAt:null,responses:[]};
 checkAssessmentHistory([...history,r],learnerId);return r;
}
export function submitAssessment(r:AssessmentRecord,taskId:string,choice:Choice,support:ReportedSupport,now:number):AssessmentRecord{
 checkAssessment(r);const existing=r.responses.find(x=>x.taskId===taskId);
 if(existing){requireThat(existing.choice===choice&&existing.support===support,'ASSESSMENT_RESPONSE_CONFLICT');return r;}
 requireThat(r.status==='active','ASSESSMENT_CLOSED');const tasks=equalityTasks(r.phase),t=tasks[r.responses.length];requireThat(t?.id===taskId,'ASSESSMENT_OUT_OF_ORDER');
 const responses=[...r.responses,{taskId,choice,support,correct:correctChoice(t)===choice,submittedAt:now}];const done=responses.length===tasks.length;
 return checkAssessment({...r,responses,status:done?'completed':'active',closedAt:done?now:null});
}
export function cancelAssessment(r:AssessmentRecord,now:number):AssessmentRecord{
 checkAssessment(r);requireThat(r.status!=='completed','ASSESSMENT_CLOSED');return r.status==='canceled'?r:checkAssessment({...r,status:'canceled',closedAt:now});
}
