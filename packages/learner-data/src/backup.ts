import {boundedJson,checkCompletion,checkEvidence,checkProfile,checkSession,exact,maxBackupBytes,maxBackupRecords,requireThat} from './contracts';
import type {Completion,Evidence,Profile,Session} from './contracts';
import {checkAssessmentHistory} from './assessment';
import type {AssessmentRecord} from './assessment';
type BackupBase={format:'cruxable-learner-backup';profile:Profile;sessions:Session[];evidence:Evidence[];completions:Completion[]};
export type LearnerBackup=BackupBase&({schemaVersion:1}|{schemaVersion:2;assessments:AssessmentRecord[]});
export type BackupEnvelope={payload:LearnerBackup;checksum:string};
export type SemanticBackupValidator=(session:Session,evidence:readonly Evidence[],completions:readonly Completion[])=>void|Promise<void>;
const hash=async(value:unknown)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(value)))),b=>b.toString(16).padStart(2,'0')).join('');
const unique=(set:Set<string>,id:string)=>{requireThat(!set.has(id),'DUPLICATE_BACKUP_RECORD');set.add(id);};
/** Shape, scope, referential integrity, uniqueness and bounded size. Semantic
 * validation is separate and mandatory before restoring into the repository. */
export function validateBackupPayload(raw:unknown):LearnerBackup{
 boundedJson(raw,maxBackupBytes);const b=raw as LearnerBackup;exact(raw,['format','schemaVersion','profile','sessions','evidence','completions',...(b?.schemaVersion===2?['assessments']:[])]);
 requireThat(b.format==='cruxable-learner-backup'&&(b.schemaVersion===1||b.schemaVersion===2)&&Array.isArray(b.sessions)&&Array.isArray(b.evidence)&&Array.isArray(b.completions)&&b.sessions.length+b.evidence.length+b.completions.length<=maxBackupRecords,'INVALID_BACKUP');checkProfile(b.profile);
 if(b.schemaVersion===2){const assessments=checkAssessmentHistory(b.assessments,b.profile.id,false);requireThat(b.sessions.length+b.evidence.length+b.completions.length+assessments.length<=maxBackupRecords,'INVALID_BACKUP');}
 const sessions=new Map<string,Session>(),slots=new Set<string>(),evidenceIds=new Set<string>(),attempts=new Set<string>(),ordinals=new Set<string>(),completionIds=new Set<string>(),scopes=new Set<string>(),correct=new Set<string>(),finished=new Set<string>();
 for(const s of b.sessions){checkSession(s);requireThat(s.learnerId===b.profile.id&&!sessions.has(s.id),'INVALID_BACKUP_SESSION');sessions.set(s.id,s);if(s.status==='active')unique(slots,s.activity);}
 for(const e of b.evidence){const s=sessions.get(e.sessionId);requireThat(s,'ORPHAN_EVIDENCE');checkEvidence(e,s);requireThat(e.ordinal<=s.revision&&e.created>=0,'INVALID_EVIDENCE');unique(evidenceIds,e.id);unique(attempts,`${e.sessionId}\0${e.challengeId}\0${e.ordinal}`);unique(ordinals,`${e.sessionId}\0${e.ordinal}`);if(e.outcome==='correct')unique(correct,`${e.sessionId}\0${e.challengeId}`);}
 for(const c of b.completions){const s=sessions.get(c.sessionId);requireThat(s,'ORPHAN_COMPLETION');checkCompletion(c,s);unique(completionIds,c.id);unique(scopes,`${c.sessionId}\0${c.scope}\0${c.challengeId}`);if(c.scope==='activity'){requireThat(s.status==='completed'&&c.challengeId==='activity','INVALID_COMPLETION');finished.add(s.id);}else requireThat(correct.has(`${c.sessionId}\0${c.challengeId}`),'INVALID_COMPLETION');}
 for(const s of sessions.values())requireThat((s.status==='completed')===finished.has(s.id),'MISSING_COMPLETION');
 return b;
}
export async function makeBackup(payload:LearnerBackup):Promise<BackupEnvelope>{const b=structuredClone(validateBackupPayload(payload));const envelope={payload:b,checksum:await hash(b)};boundedJson(envelope,maxBackupBytes);return envelope;}
export async function readBackup(text:string,semantic:SemanticBackupValidator):Promise<LearnerBackup>{
 requireThat(new TextEncoder().encode(text).length<=maxBackupBytes,'DATA_TOO_LARGE');const raw:unknown=JSON.parse(text);boundedJson(raw,maxBackupBytes);exact(raw,['payload','checksum']);const envelope=raw as BackupEnvelope;requireThat(typeof envelope.checksum==='string'&&/^[0-9a-f]{64}$/.test(envelope.checksum),'INVALID_CHECKSUM');const b=validateBackupPayload(envelope.payload);requireThat(await hash(b)===envelope.checksum,'CHECKSUM_MISMATCH');
 const evidence=new Map<string,Evidence[]>(),completions=new Map<string,Completion[]>();for(const e of b.evidence){const list=evidence.get(e.sessionId)??[];list.push(e);evidence.set(e.sessionId,list);}for(const c of b.completions){const list=completions.get(c.sessionId)??[];list.push(c);completions.set(c.sessionId,list);}for(const s of b.sessions)await semantic(s,(evidence.get(s.id)??[]).sort((a,b)=>a.ordinal-b.ordinal),completions.get(s.id)??[]);return b;
}
