import {requestShape,responseShape,errorShape,observationShape} from './shapes';
import type {Shape} from './shapes';
import type {AnalysisRequest,AnalysisResponse,AnalysisError,Observation} from './types';
import {maxBytes} from './types';
import {mappingFor,versionMatches,criterionMappings} from './catalog';
const fail=():never=>{throw new Error('INVALID_INTELLIGENCE_CONTRACT');};
const ref=/^[A-Za-z0-9_.-]{1,96}$/;
const safe=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0;
const obj=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&(Object.getPrototypeOf(v)===Object.prototype||Object.getPrototypeOf(v)===null);
function shape(v:unknown,s:Shape):boolean{
 if(typeof s==='string')return s==='ref'?typeof v==='string'&&ref.test(v):s==='nat'?safe(v):s==='pos'?safe(v)&&v>0:s==='bool'&&typeof v==='boolean';
 if(Array.isArray(s)){
  const [kind,t,min,max]=s;
  if(kind==='enum')return s.slice(1).includes(v);
  if(kind==='null')return v===null||shape(v,t as Shape);
  if(kind==='array')return Array.isArray(v)&&v.length>=Number(min)&&v.length<=Number(max)&&v.every(x=>shape(x,t as Shape));
  return false;
 }
 const fields=s as Record<string,Shape>;
 return obj(v)&&Object.keys(v).length===Object.keys(fields).length&&Object.entries(fields).every(([k,t])=>Object.hasOwn(v,k)&&shape(v[k],t));
}
function unique<T>(a:readonly T[]){return new Set(a).size===a.length;}
// Decode without JSON.parse's duplicate-key last-wins behavior. All string values
// in this closed protocol are ASCII enums/references; reject surrogate escapes too.
export function strictDecode(bytes:Uint8Array):unknown{
 if(bytes.byteLength>maxBytes||bytes.byteLength===0)fail();
 const text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes);let at=0;
 const ws=()=>{while(at<text.length&&/[\t\n\r ]/.test(text[at]!))at++;};
 function str():string{
  if(text[at++]!=='"')fail();const start=at-1;
  while(at<text.length){const c=text[at++]!;if(c==='\\'){at++;continue;}if(c==='"'){const value:unknown=JSON.parse(text.slice(start,at));if(typeof value!=='string'||/[^\x20-\x7e]/.test(value))fail();return value as string;}}
  return fail();
 }
 function value(depth:number):unknown{
  if(depth>12)fail();ws();const c=text[at];
  if(c==='"')return str();
  if(c==='{'){at++;ws();const out:Record<string,unknown>=Object.create(null);if(text[at]==='}'){at++;return out;}for(;;){ws();const k=str();if(Object.hasOwn(out,k))fail();ws();if(text[at++]!==':')fail();out[k]=value(depth+1);ws();const d=text[at++];if(d==='}')return out;if(d!==',')fail();}}
  if(c==='['){at++;ws();const out:unknown[]=[];if(text[at]===']'){at++;return out;}for(;;){out.push(value(depth+1));ws();const d=text[at++];if(d===']')return out;if(d!==',')fail();}}
  const m=/^(?:true|false|null|(?:0|[1-9]\d*))/.exec(text.slice(at));if(!m)return fail();at+=m[0].length;const result:unknown=JSON.parse(m[0]);if(typeof result==='number'&&!Number.isSafeInteger(result))fail();return result;
 }
 const result=value(0);ws();if(at!==text.length)fail();return result;
}
export function validateObservation(value:unknown):value is Observation{
 if(!shape(value,observationShape))return false;const r=value as Observation;const m=mappingFor(r.activity,r.mode);
 return !!m&&m.criterionId===r.criterionId&&m.representation===r.representation&&versionMatches(r.versions,m)&&r.ordinal>0&&(r.availableAt===null||r.availableAt>=r.created)&&(r.role===(r.mode==='alternate'?'alternate':'required'))&&(r.comparabilityRef===null||r.comparabilityRef===r.criterionId)&&(!r.support.recordedAssisted? r.support.hintExposed!==true&&r.support.priorIncorrectFeedback!==true&&r.support.priorCorrectFeedback!==true:true);
}
function validBinding(r:AnalysisRequest|AnalysisResponse){
 const {scope,coverage}=r;return [r.mappingVersion,r.catalogVersion,r.evaluatorVersion,r.policyVersion].every(x=>x===1)&&r.expiresAt>=r.asOf&&unique(scope.criterionIds)&&scope.criterionIds.every(x=>criterionMappings(x).length>0)&&(scope.fromCreated===null||scope.toCreated===null||scope.fromCreated<=scope.toCreated)&&unique(coverage.reasons)&&(coverage.status!=='complete-selected-slice'||(coverage.omitted===0&&coverage.unsupported===0&&coverage.invalid===0&&coverage.reasons.every(x=>x==='availability-unknown')));
}
export function validateRequest(v:unknown):AnalysisRequest{
 if(!shape(v,requestShape))return fail();const r=v as AnalysisRequest;if(!validBinding(r)||r.coverage.visited<r.observations.length)return fail();
 const byRow=new Map<string,Observation>(),groups=new Set<string>(),ordinals=new Set<string>();
 for(const row of r.observations){const ord=row.sessionRef+'|'+row.ordinal;if(!validateObservation(row)||byRow.has(row.rowRef)||ordinals.has(ord)||!r.scope.criterionIds.includes(row.criterionId)||row.created>r.asOf||(row.availableAt!==null&&row.availableAt>r.asOf)||(row.availableAt===null&&!r.coverage.reasons.includes('availability-unknown'))||(r.scope.fromCreated!==null&&row.created<r.scope.fromCreated)||(r.scope.toCreated!==null&&row.created>r.scope.toCreated))return fail();byRow.set(row.rowRef,row);ordinals.add(ord);}
 const assigned=new Set<string>();
 for(const g of r.groups){if(groups.has(g.groupRef)||!r.scope.criterionIds.includes(g.criterionId)||(!g.complete&&r.coverage.status==='complete-selected-slice'))return fail();groups.add(g.groupRef);let session:string|undefined;for(const id of g.rowRefs){const row=byRow.get(id);if(!row||assigned.has(id)||row.groupRef!==g.groupRef||row.criterionId!==g.criterionId||(session!==undefined&&session!==row.sessionRef))return fail();session=row.sessionRef;assigned.add(id);}}
 if(assigned.size!==byRow.size)return fail();return r;
}
function stable(v:unknown):string{if(Array.isArray(v))return '['+v.map(stable).join(',')+']';if(obj(v))return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+stable(v[k])).join(',')+'}';return JSON.stringify(v);}
function supportClass(row:Observation){return row.support.recordedAssisted?'recorded-support':row.support.hintExposed===false&&row.support.priorIncorrectFeedback===false&&row.support.priorCorrectFeedback===false?'recorded-clear':'unknown';}
// Public compatibility invariants, not a private diagnostic model. A mixed
// finding must cite two submitted, opposing, distinct and compatible opportunities.
function comparable(a:Observation,b:Observation){
 return a.outcome!==b.outcome&&a.groupRef!==b.groupRef&&a.criterionId===b.criterionId&&a.mode===b.mode&&a.role===b.role&&a.representation===b.representation&&supportClass(a)===supportClass(b)&&a.support.intrinsicCue===b.support.intrinsicCue&&a.support.hintExposed===b.support.hintExposed&&a.support.priorIncorrectFeedback===b.support.priorIncorrectFeedback&&a.support.priorCorrectFeedback===b.support.priorCorrectFeedback&&a.comparabilityRef!==null&&a.comparabilityRef===b.comparabilityRef&&a.novelty==='known-fresh'&&b.novelty==='known-fresh'&&a.accessContext==='recorded'&&b.accessContext==='recorded'&&a.responsePresent===true&&b.responsePresent===true;
}
export function validateResponse(v:unknown,request:AnalysisRequest,now:number):AnalysisResponse|AnalysisError{
 if(!safe(now)||now>=request.expiresAt)return fail();
 if(shape(v,errorShape))return v as AnalysisError;
 if(!shape(v,responseShape))return fail();const r=v as AnalysisResponse;if(!validBinding(r))return fail();
 const {observations,groups,...binding}=request;const {findings,status,...received}=r;
 if(stable(binding)!==stable(received))return fail();const byRow=new Map(observations.map(x=>[x.rowRef,x]));const eligible=new Set(groups.filter(g=>g.complete).map(g=>g.groupRef));const seen=new Set<string>();const findingKeys=new Set<string>();
 const checked=observations.filter(x=>x.outcome!=='hint'&&eligible.has(x.groupRef));const coveredCriteria=new Set<string>();
 for(const f of findings){const key=[f.criterionId,f.representation,f.supportClass].join('|');if(findingKeys.has(key)||!r.scope.criterionIds.includes(f.criterionId)||!unique(f.reasonCodes)||!unique(f.evidenceRefs))return fail();findingKeys.add(key);coveredCriteria.add(f.criterionId);
  const counts=[f.checkedCount,f.correctCount,f.incorrectCount,f.eligibleGroupCount];const known=counts.every(x=>x!==null);if(!known&&counts.some(x=>x!==null))return fail();if(!known&&f.evidenceRefs.length)return fail();
  let correct=0,incorrect=0,submitted=0;const gids=new Set<string>(),cited:Observation[]=[];for(const id of f.evidenceRefs){const row=byRow.get(id);if(!row||seen.has(id)||!eligible.has(row.groupRef)||row.outcome==='hint'||row.criterionId!==f.criterionId||row.representation!==f.representation)return fail();const cls=supportClass(row);if(cls!==f.supportClass)return fail();seen.add(id);cited.push(row);gids.add(row.groupRef);if(row.responsePresent===true)submitted++;if(row.outcome==='correct')correct++;else incorrect++;}
  if(!known){if(!['limited','unavailable'].includes(status)||f.status!=='limited')return fail();}
  else if(!cited.length){
   if(f.status!=='insufficient'||f.supportClass!=='unknown'||checked.some(x=>x.criterionId===f.criterionId)||!f.reasonCodes.includes('no-evidence')||f.reasonCodes.some(x=>x!=='no-evidence'&&x!=='independence-not-assessed'))return fail();
  }else{
   const contrary=cited.some(a=>checked.some(b=>a.criterionId===b.criterionId&&a.outcome!==b.outcome));
   const compatible=cited.some(a=>cited.some(b=>comparable(a,b)));
   // Distinguish opposite recorded outcomes from compatible submitted evidence.
   // Cross-condition opposite rows can justify incomparable, never mixed.
   const expected=submitted===0?'unsupported':compatible?'mixed':contrary?'incomparable':'observed';
   if(f.status!==expected||f.reasonCodes.includes('incomparable')!==(expected==='incomparable')||f.reasonCodes.some(x=>!['independence-not-assessed','recorded-support','availability-unknown','incomparable'].includes(x))||(f.reasonCodes.includes('recorded-support')&&f.supportClass!=='recorded-support')||(f.reasonCodes.includes('availability-unknown')&&!cited.some(x=>x.availableAt===null)))return fail();
  }
  if(known&&(!f.reasonCodes.includes('independence-not-assessed')||!criterionMappings(f.criterionId).some(m=>m.representation===f.representation)||f.checkedCount!==correct+incorrect||f.correctCount!==correct||f.incorrectCount!==incorrect||f.eligibleGroupCount!==gids.size||r.coverage.status!=='complete-selected-slice'))return fail();
 }
 if(status==='limited'||status==='unavailable'){if(findings.some(f=>f.checkedCount!==null||f.evidenceRefs.length))return fail();}
 if(status==='insufficient'&&(r.coverage.status!=='complete-selected-slice'||observations.some(x=>x.outcome!=='hint'&&eligible.has(x.groupRef))||findings.some(f=>f.status!=='insufficient'||f.checkedCount!==0)))return fail();
 if(status==='ok'&&(r.coverage.status!=='complete-selected-slice'||!checked.length||seen.size!==checked.length||coveredCriteria.size!==r.scope.criterionIds.length))return fail();
 if(status==='insufficient'&&coveredCriteria.size!==r.scope.criterionIds.length)return fail();return r;
}
export function decodeRequest(bytes:Uint8Array){return validateRequest(strictDecode(bytes));}
