import {checkSession, checkEvidence, checkCompletion, requireThat, sameVersions} from '../../../../packages/learner-data/src/contracts';
import type {Change, Completion, Evidence, Json, Session} from '../../../../packages/learner-data/src/contracts';
import type {LearnerAccess, LearnerRepository} from '../../../../packages/learner-data/src/repository';

/** One settled semantic commit at a time. Owned by a single mounted activity,
 * never by a global learner identity. Retry retains the exact operation payload.
 * UI must await leave() before switching identity and must surface a failure. */
export type SaveStatus = 'saved'|'saving'|'unsaved'|'closed';
export type Checkpoint = {snapshot:Json; status:'active'|'completed'; evidence?:Evidence; completions?:Completion[]};
export class SessionSave {
    private committed:Session;
    private pending:Change|undefined;
    private running:Promise<boolean>|undefined;
    private closed=false;
    private readonly listeners=new Set<(status:SaveStatus)=>void>();
    constructor(private readonly repository:Pick<LearnerRepository,'commit'>,private readonly access:LearnerAccess,session:Session) {
        checkSession(session);requireThat(session.learnerId===access.learnerId&&session.status==='active','INVALID_SESSION');
        this.committed=structuredClone(session);
    }
    session():Session {return structuredClone(this.committed);}
    status():SaveStatus {return this.closed?'closed':this.running?'saving':this.pending?'unsaved':'saved';}
    observe(listener:(status:SaveStatus)=>void):()=>void {this.listeners.add(listener);try{listener(this.status());}catch{this.listeners.delete(listener);throw new Error('SAVE_OBSERVER_FAILED');}return ()=>this.listeners.delete(listener);}
    private publish(){for(const listener of this.listeners){try{listener(this.status());}catch{/* reporting must not prevent a commit */}}}
    save(checkpoint:Checkpoint):Promise<boolean> {
        requireThat(!this.closed&&!this.pending&&!this.running&&this.committed.status==='active','SAVE_BUSY');
        const s:Session={...this.committed,revision:this.committed.revision+1,status:checkpoint.status,snapshot:structuredClone(checkpoint.snapshot)};
        checkSession(s);requireThat(sameVersions(s.versions,this.committed.versions),'VERSION_MISMATCH');
        const change:Change={operationId:crypto.randomUUID(),expectedRevision:this.committed.revision,session:s};
        if(checkpoint.evidence){checkEvidence(checkpoint.evidence,s);change.evidence=structuredClone(checkpoint.evidence);}
        if(checkpoint.completions){requireThat(checkpoint.completions.length<=2,'INVALID_COMPLETION');for(const c of checkpoint.completions)checkCompletion(c,s);change.completions=structuredClone(checkpoint.completions);}
        if(s.status==='completed')requireThat(change.completions?.some(c=>c.scope==='activity'),'MISSING_COMPLETION');
        this.pending=change;return this.retry();
    }
    retry():Promise<boolean> {
        requireThat(!this.closed,'SESSION_CLOSED');
        if(this.running)return this.running;
        const change=this.pending;if(!change)return Promise.resolve(true);
        // Defer entry into the repository until running is set, including synchronous throws.
        const run=Promise.resolve().then(()=>this.repository.commit(this.access,structuredClone(change))).then(revision=>{
            requireThat(revision===change.session.revision,'INVALID_ACKNOWLEDGEMENT');
            this.committed=change.session;this.pending=undefined;return true;
        }).catch(()=>false).finally(()=>{this.running=undefined;this.publish();});
        this.running=run;this.publish();return run;
    }
    /** Do not silently discard a pending checkpoint or reassign its owner. */
    async leave():Promise<boolean> {
        if(this.closed)return true;
        if(this.running)await this.running;
        if(this.pending)return false;
        this.closed=true;this.publish();this.listeners.clear();return true;
    }
    /** Explicit, confirmed loss of an uncommitted local change only; never deletes records. */
    discardFailedChange():void {
        requireThat(!this.closed&&!this.running&&this.pending,'NO_FAILED_SAVE');
        this.pending=undefined;this.closed=true;this.publish();this.listeners.clear();
    }
}
