import type {IntelligenceSnapshot} from '../../../../packages/learner-data/src/intelligence/types';
import type {Observation} from '../../../../packages/intelligence-contracts/src/types';
export function supportClass(row:Observation){return row.support.recordedAssisted?'recorded-support':row.support.hintExposed===false&&row.support.priorIncorrectFeedback===false&&row.support.priorCorrectFeedback===false?'recorded-clear':'unknown';}
// These are recorded check counts, not inferred mastery or independent answers.
// Submission presence is a separate dimension: an empty check is not a response.
export function describe(snapshot:IntelligenceSnapshot){
 const unsupported=snapshot.coverage.reasons.includes('unsupported-version');
 if(snapshot.status!=='available'||snapshot.coverage.status!=='complete-selected-slice')return {status:unsupported?'unsupported' as const:'limited' as const,conditions:[],opportunities:null,hints:null,alternates:null};
 const eligible=new Set(snapshot.groups.filter(x=>x.complete).map(x=>x.groupRef));
 const rows=snapshot.observations.filter(x=>eligible.has(x.groupRef));
 const conditions=new Map<string,{representation:string;mode:string;support:ReturnType<typeof supportClass>;correct:number;incorrect:number;submitted:number;submittedCorrect:number;absent:number;unknown:number;groups:Set<string>}>();
 const checked=rows.filter(row=>row.outcome!=='hint');
 for(const row of checked){const support=supportClass(row),key=[row.representation,row.mode,support].join('|');let c=conditions.get(key);if(!c){c={representation:row.representation,mode:row.mode,support,correct:0,incorrect:0,submitted:0,submittedCorrect:0,absent:0,unknown:0,groups:new Set()};conditions.set(key,c);}c.groups.add(row.groupRef);if(row.outcome==='correct')c.correct++;else c.incorrect++;if(row.responsePresent===true){c.submitted++;if(row.outcome==='correct')c.submittedCorrect++;}else if(row.responsePresent===false)c.absent++;else c.unknown++;}
 const result=[...conditions.entries()].sort(([a],[b])=>a<b?-1:a>b?1:0).map(([,x])=>({...x,groups:x.groups.size,checked:x.correct+x.incorrect}));
 // Local historical rows have no independently known comparability; mixed
 // recorded results must not imply a contradiction or regression in knowledge.
 const contrary=checked.some(a=>checked.some(b=>a.outcome!==b.outcome));
 const comparable=checked.some(a=>checked.some(b=>a.outcome!==b.outcome&&a.groupRef!==b.groupRef&&a.mode===b.mode&&a.role===b.role&&a.representation===b.representation&&a.support.intrinsicCue===b.support.intrinsicCue&&supportClass(a)===supportClass(b)&&a.support.hintExposed===b.support.hintExposed&&a.support.priorIncorrectFeedback===b.support.priorIncorrectFeedback&&a.support.priorCorrectFeedback===b.support.priorCorrectFeedback&&a.comparabilityRef!==null&&a.comparabilityRef===b.comparabilityRef&&a.novelty==='known-fresh'&&b.novelty==='known-fresh'&&a.accessContext==='recorded'&&b.accessContext==='recorded'&&a.responsePresent===true&&b.responsePresent===true));
 const hasSubmission=checked.some(x=>x.responsePresent===true);
 const status=!checked.length?'insufficient':!hasSubmission?'unsupported':comparable?'mixed':contrary?'incomparable':'observed';
 return {status,conditions:result,opportunities:new Set(checked.map(x=>x.groupRef)).size,hints:rows.filter(x=>x.outcome==='hint').length,alternates:checked.filter(x=>x.role==='alternate').length};
}
