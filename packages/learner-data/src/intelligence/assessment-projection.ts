import {reasoningSchema,reasoningMaxRows,reasoningMaxBytes} from '../../../intelligence-contracts/src/reasoning';
import type {ReasoningRequest,ReasoningObservation} from '../../../intelligence-contracts/src/reasoning';
import {equalityTasks,correctChoice} from '../../../intelligence-contracts/src/assessment';
import {checkAssessmentHistory} from '../assessment';
import {requireThat} from '../contracts';
import {validateRequest} from '../../../intelligence-contracts/src/wire';
/** Pure mapping of previously scoped records. Not an authority check, query or
 * transport. B3 callers may use only disposable fictional fixtures. No runtime
 * imports. The current B2 contract does not establish independent support,
 * access conditions, or actual novelty outside the authored set. */
const target='math.number.equality';
const base=(coverage:ReasoningRequest['coverage']):ReasoningRequest=>({schema:reasoningSchema,coverage,objectives:[target],observations:[],catalog:[]});
/** Optional practice is the already validated WU07A descriptive request, bound
 * by the caller to the same subject. The B3 test harness is the only caller.
 * The learnerRef check is correlation, not proof of authority. */
export function projectEqualityHistory(raw:unknown,learnerId:string,practice?:{request:unknown;learnerRef:string}):ReasoningRequest{
 const history=checkAssessmentHistory(raw,learnerId);
 if(history.some(r=>r.status!=='completed'))return base('limited'); // no open/canceled response disclosure
 const rows:{at:number;order:number;row:ReasoningObservation}[]=[];
 for(const r of history){
  const tasks=equalityTasks(r.phase);
  for(const [i,response] of r.responses.entries()){
   const t=tasks[i]!;const id=`assessment-${r.sequence}-${t.id}`;
   rows.push({at:response.submittedAt,order:rows.length,row:{id,sequence:0,objective:target,aspect:t.demand.aspect,representation:t.demand.representation,task:`equality-v${r.contentVersion}-${t.id}`,family:t.demand.aspect,opportunity:id,version:r.contentVersion,demands:[...t.demand.supporting],outcome:response.correct?'demonstrated':'difficulty',support:response.support==='assisted'?'supported':response.support==='none-reported'?'reported-clear':'unknown',exposure:r.exposure==='repeated-set'?'repeated':'unknown',purpose:'assessment',response:response.choice,contrast:correctChoice(t)==='yes'?'affirmative':'negative',access:'unknown',comparison:`equality-v${r.contentVersion}-${t.demand.aspect}`}});
  }
 }
 if(practice){
  const p=validateRequest(practice.request);requireThat(p.learnerRef===practice.learnerRef&&p.scope.criterionIds.every(x=>x==='math.observed.balance-it.match'||x==='math.observed.balance-it.missing')&&p.observations.every(x=>x.activity==='balance-it'),'INVALID_REASONING_SCOPE');
  if(p.coverage.status!=='complete-selected-slice'||p.scope.fromCreated!==null||p.scope.toCreated!==null||p.observations.some(x=>x.availableAt===null||x.availableAt!==x.created))return base('limited');
  // Stable opaque aliases, with opportunity/task identity preserved across retries.
  const tasks=new Map<string,string>(),opps=new Map<string,string>();
  const alias=(m:Map<string,string>,key:string,prefix:string)=>{let v=m.get(key);if(v===undefined){v=`${prefix}-${m.size+1}`;m.set(key,v);}return v;};
  for(const o of p.observations){
   // Hints themselves are not submitted answers; all balance attempts remain
   // supported because the registered activity exposes live totals/relation.
   if(o.outcome==='hint')continue;
   const id=`practice-${rows.length+1}`;
   rows.push({at:o.created,order:rows.length,row:{id,sequence:0,objective:target,aspect:`balance-${o.mode}`,representation:o.representation,task:alias(tasks,o.taskRef,'balance-task'),family:`balance-${o.mode}`,opportunity:alias(opps,o.groupRef,'balance-opportunity'),version:o.versions.contentVersion,demands:['quantity-comparison'],outcome:o.responsePresent===true?(o.outcome==='correct'?'demonstrated':'difficulty'):'missing',support:'supported',exposure:o.novelty==='known-repeated'?'repeated':'unknown',purpose:'practice',response:o.responsePresent===true?'submitted':'',contrast:'none',access:'unknown',comparison:`balance-v${o.versions.contentVersion}-${o.mode}`}});
  }
 }
 if(rows.length>reasoningMaxRows)return base('limited');
 rows.sort((a,b)=>a.at-b.at||a.order-b.order);
 const result:ReasoningRequest={...base('complete'),observations:rows.map((x,i)=>({...x.row,sequence:i+1}))};
 return new TextEncoder().encode(JSON.stringify(result)).byteLength<=reasoningMaxBytes?result:base('limited');
}
