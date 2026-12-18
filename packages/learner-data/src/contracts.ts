import {isSessionOnly,isToolSession,ordinaryVersions} from './session-only';
import type {SessionOnlyId} from './session-only';
export const activities = ['number-builder','factory-build','factory-break','make-ten','number-jump','balance-it','number-explorer'] as const;
export type LegacyActivityId = typeof activities[number];
export type ActivityId = LegacyActivityId|SessionOnlyId;
export const isLegacyActivity=(v:unknown):v is LegacyActivityId=>activities.some(a=>a===v);
export type Json = null | boolean | number | string | Json[] | {[key:string]:Json};
export type Profile = {id:string; alias:string; level:'grade-1'|'independent'; icon:'star'|'rocket'|'blocks'; created:number; updated:number};
export type ContentVersion = {contentId:string; contentVersion:number; generatorVersion:number; adapterVersion:number; configVersion:number};
export type Session = {versions:ContentVersion;id:string; learnerId:string; activity:ActivityId; revision:number; status:'active'|'completed'|'abandoned'; snapshot:Json};
export type Evidence = {versions:ContentVersion;id:string; learnerId:string; sessionId:string; activity:ActivityId; skill:string; challengeId:string; ordinal:number; outcome:'correct'|'incorrect'|'hint'; assisted:boolean; observation:Json; created:number};
export type Completion = {id:string; learnerId:string; sessionId:string; challengeId:string; scope:'challenge'|'activity'};
export type Change = {operationId:string; expectedRevision:number; session:Session; evidence?:Evidence; completions?:Completion[]};
export const maxSnapshot = 65536;
export const maxBackupBytes = 10*1024*1024;
export const maxBackupRecords = 50000;
export const validId = (v:unknown):v is string => typeof v==='string' && /^[a-zA-Z0-9_.:-]{1,100}$/.test(v);
export const validAlias = (v:unknown):v is string => typeof v==='string' && v===v.trim() && [...v].length>=1 && [...v].length<=32 && !/[\p{Cc}\p{Cf}]/u.test(v);
export const validActivity = (v:unknown):v is ActivityId => isLegacyActivity(v)||isSessionOnly(v);
export function requireThat(ok:unknown, code:string): asserts ok { if (!ok) throw new Error(code); }
export function boundedJson(value:unknown, maxBytes=maxSnapshot): asserts value is Json {
  let nodes=0;
  function visit(v:unknown, depth:number):void {
    requireThat(++nodes<=100000 && depth<=32,'INVALID_JSON');
    if (v===null || typeof v==='boolean') return;
    if (typeof v==='number') { requireThat(Number.isFinite(v),'INVALID_JSON'); return; }
    if (typeof v==='string') { requireThat(v.length<=65536,'INVALID_JSON'); return; }
    requireThat(typeof v==='object' && v!==null,'INVALID_JSON');
    if (Array.isArray(v)) {
      requireThat(Object.getPrototypeOf(v)===Array.prototype&&v.length<=100000&&Reflect.ownKeys(v).length===v.length+1,'INVALID_JSON');
      for(let i=0;i<v.length;i++){const d=Object.getOwnPropertyDescriptor(v,String(i));requireThat(d?.enumerable&&Object.hasOwn(d,'value'),'INVALID_JSON');visit(d.value,depth+1);}return;
    }
    requireThat(Object.getPrototypeOf(v)===Object.prototype || Object.getPrototypeOf(v)===null,'INVALID_JSON');
    for (const key of Reflect.ownKeys(v)) { requireThat(typeof key==='string'&&key.length<=128 && !['__proto__','constructor','prototype'].includes(key),'INVALID_JSON'); const d=Object.getOwnPropertyDescriptor(v,key);requireThat(d?.enumerable&&Object.hasOwn(d,'value'),'INVALID_JSON');visit(d.value,depth+1); }
  }
  visit(value,0);
  requireThat(new TextEncoder().encode(JSON.stringify(value)).length<=maxBytes,'DATA_TOO_LARGE');
}
export function exact(value:unknown,keys:readonly string[]) {
  requireThat(value!==null&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).length===keys.length&&keys.every(k=>Object.prototype.hasOwnProperty.call(value,k)),'INVALID_SHAPE');
}
export function checkProfile(p:Profile) {
  exact(p,['id','alias','level','icon','created','updated']);
  requireThat(validId(p.id)&&validAlias(p.alias)&&['grade-1','independent'].includes(p.level)&&['star','rocket','blocks'].includes(p.icon)&&Number.isSafeInteger(p.created)&&Number.isSafeInteger(p.updated)&&p.created>=0&&p.updated>=p.created,'INVALID_PROFILE');
}
export function checkVersions(v:ContentVersion) {
  exact(v,['contentId','contentVersion','generatorVersion','adapterVersion','configVersion']);
  requireThat(validId(v.contentId)&&[v.contentVersion,v.generatorVersion,v.adapterVersion,v.configVersion].every(n=>Number.isSafeInteger(n)&&n>=1&&n<=2147483647),'INVALID_VERSION');
}
export function sameVersions(a:ContentVersion,b:ContentVersion) {return a.contentId===b.contentId&&a.contentVersion===b.contentVersion&&a.generatorVersion===b.generatorVersion&&a.adapterVersion===b.adapterVersion&&a.configVersion===b.configVersion;}
export function checkSession(s:Session) {
  exact(s,['versions','id','learnerId','activity','revision','status','snapshot']);
  requireThat(validId(s.id)&&validId(s.learnerId)&&validActivity(s.activity)&&Number.isSafeInteger(s.revision)&&s.revision>=0&&['active','completed','abandoned'].includes(s.status),'INVALID_SESSION'); checkVersions(s.versions); boundedJson(s.snapshot);
  if(isSessionOnly(s.activity)){requireThat(sameVersions(s.versions,ordinaryVersions(s.activity)),'UNSUPPORTED_VERSION');requireThat(!isToolSession(s.activity)||s.status!=='completed','INVALID_SESSION');}
}
const skills:Record<LegacyActivityId,readonly string[]>={'number-builder':['math.number.compose'],'factory-build':['math.number.compose'],'factory-break':['math.number.decompose'],'make-ten':['math.number.make-ten'],'number-jump':['math.number.line'],'balance-it':['math.number.equality'],'number-explorer':['math.number.compare','math.number.order','math.number.sequence']};
export function checkEvidence(e:Evidence,s:Session) {
  exact(e,['versions','id','learnerId','sessionId','activity','skill','challengeId','ordinal','outcome','assisted','observation','created']);
  requireThat(validId(e.id)&&e.learnerId===s.learnerId&&e.sessionId===s.id&&e.activity===s.activity&&isLegacyActivity(s.activity)&&skills[s.activity].includes(e.skill)&&validId(e.challengeId)&&Number.isSafeInteger(e.ordinal)&&e.ordinal>=1&&['correct','incorrect','hint'].includes(e.outcome)&&typeof e.assisted==='boolean'&&Number.isSafeInteger(e.created),'INVALID_EVIDENCE'); checkVersions(e.versions); requireThat(sameVersions(e.versions,s.versions),'VERSION_MISMATCH'); boundedJson(e.observation,8192);
}
export function checkCompletion(c:Completion,s:Session) {
  exact(c,['id','learnerId','sessionId','challengeId','scope']);
  requireThat(validId(c.id)&&c.learnerId===s.learnerId&&c.sessionId===s.id&&validId(c.challengeId)&&['challenge','activity'].includes(c.scope),'INVALID_COMPLETION');
  if(isSessionOnly(s.activity))requireThat(!isToolSession(s.activity)&&s.status==='completed'&&c.scope==='activity'&&c.challengeId==='activity','INVALID_COMPLETION');
}
export type {IntelligenceQuery,IntelligenceSnapshot} from './intelligence/types';

/** A proof may cooperatively cancel; synchronous legacy codecs remain valid. */
export type IntelligenceProofValidator=(session:Session,evidence:readonly Evidence[],completions:readonly Completion[],signal:AbortSignal)=>void|Promise<void>;
