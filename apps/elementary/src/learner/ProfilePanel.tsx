import {lazy,Suspense,useEffect,useLayoutEffect,useRef,useState,useSyncExternalStore} from 'react';
import type {ReactNode} from 'react';
import type {AccountSession} from './account-authentication';
import type {AdultAuth} from '../../../../packages/identity/src/index';
import type {ManagementAccessStatus} from '../../../../packages/learner-data/src/repository';
import {LearnerRepository} from '../../../../packages/learner-data/src/repository';
import {assessmentDatabase} from './assessment-development';
import {readBackup} from '../../../../packages/learner-data/src/backup';
import type {LearnerBackup,SemanticBackupValidator} from '../../../../packages/learner-data/src/backup';
import {maxBackupBytes,validAlias} from '../../../../packages/learner-data/src/contracts';
import type {Profile} from '../../../../packages/learner-data/src/contracts';
import type {Registered} from './context';
import {diagnostics} from './diagnostic-service';
import {accessSignalKey,signalAccessChange} from './continuity';
import Modal from './Modal';
import './management.css';
import {AccountIcon,LearnerAccessControl} from './AccountControls';
import {LearnerAvatar,LockIcon,ManagerAvatar} from './IdentityIcons';
import {LearnerFields,SectionHeading,levels,relationships,newLearnerDetails} from './LearnerForm';
import type {LearnerDetails} from './LearnerForm';
import googleSignInImage from './google-signin-light.png?inline';

type GoogleConnection = 'loading' | 'ready' | 'unavailable';
type Props = {
  accountSession:AccountSession;
  validateBackupSession:SemanticBackupValidator;
  onSelect:(scope:Registered)=>void;
  onClose:()=>void;
  onGuest:()=>void;
  onLockLearner:(()=>void)|undefined;
  onAccessChange:()=>Promise<void>;
  activeLearner:string|null;
  notice:string;
  initialMode:'choose'|'manage'|'setup';
  initialLearner?:string|null;
};
type Provisioned = Awaited<ReturnType<LearnerRepository['listProvisioned']>>[number];
type LearnerDraft = {kind:'guided'|'add'; details:LearnerDetails; role:'manager'|'self'; pin:string; trust:boolean}
  | {kind:'edit'; details:LearnerDetails; base:Profile};
const LearningProgress=lazy(()=>import('../intelligence/LearningProgress'));
const sections = {overview:'Overview',learners:'Learner profiles',device:'Device access',security:'Security',backups:'Data & backups',progress:'Learning Progress',health:'System health'};
type Section = keyof typeof sections;
const messages:Record<string,string> = {
  STORAGE_UPGRADE_BLOCKED:'Close other Cruxable tabs, then reopen learner access. You can still play as guest.',
  STORAGE_OPEN_TIMEOUT:'Local storage took too long to open. Close other tabs and retry.',
  PIN_COOLDOWN:'Too many attempts. Try again later or ask your account manager.',
  INCORRECT_PIN:'That PIN did not match.',PIN_REQUIRED:'Enter a 4–6 digit PIN.',
  DEVICE_LOCKED:'This account cannot enable access on the device in its current state. Check device access.',
  AUTH_REQUIRED:'Sign in again to continue.',
  AUTH_CONFIGURATION:'Google Sign-In is unavailable. Check the adult development configuration.',
  AUTH_CANCELLED:'Sign-in was cancelled.',
  AUTH_POPUP_BLOCKED:'The browser blocked the sign-in window. Allow popups and try again.',
  AUTH_NETWORK:'Could not reach Google. Check your connection and try again.',
  AUTH_ACCOUNT_CHANGED:'The selected Google account did not match. Sign in again.',
  AUTH_BUSY:'Authentication is still finishing. Try again.',
  AUTH_PROVIDER_FAILED:'Google authentication failed. Try again.',
  REAUTH_REQUIRED:'Confirm your adult account again.',
  INVALID_PROFILE:'Enter a valid nickname (1–32 characters).',
  PROFILE_CHANGED:'Profile details changed in another tab. Discard your edits to load the latest details, then try again.',
  PROFILE_LIMIT:'This device has reached its profile limit.',
  ASSESSMENT_DEVELOPMENT_ONLY:'Assessment backups are available only in the isolated operator environment.',
  ASSESSMENT_PENDING:'Resolve or cancel the open assessment before exporting or replacing this learner.',
  INVALID_ASSESSMENT_HISTORY:'Assessment history could not be validated. No records were replaced.',
  RESTORE_CONFLICT:'Restore conflicts with existing local records. No merge was performed.',
  STALE_RESTORE_BASELINE:'Records changed after the backup. Export a new backup before replacing.',
  DATA_TOO_LARGE:'The data exceeds the supported local size limit.',
  INVALID_PIN:'Enter a 4–6 digit PIN.',
  INVALID_TRUST_PREFERENCE:'Automatic selection requires exactly one unprotected learner on this device.',
};
function friendly(error:unknown) {
  return error instanceof Error&&messages[error.message]||'The request could not be completed. Check local storage and try again.';
}
function downloadJson(value:unknown,name:string) {
  const url=URL.createObjectURL(new Blob([JSON.stringify(value)],{type:'application/json'}));
  const link=document.createElement('a');
  link.href=url;
  link.download=name;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function newDraft(kind:'guided'|'add'):LearnerDraft {
  return {kind, details:newLearnerDetails, role:'manager', pin:'', trust:false};
}
function changed(draft:LearnerDraft|null) {
  if (!draft) return false;
  const baseline=draft.kind==='edit'?draft.base:newLearnerDetails;
  const {alias,level,icon}=draft.details;
  return alias.trim()!==baseline.alias||level!==baseline.level||icon!==baseline.icon||
    (draft.kind!=='edit'&&(draft.role!=='manager'||!!draft.pin||draft.trust));
}
function Status({children,tone='neutral'}:{children:ReactNode;tone?:'neutral'|'positive'|'caution'}) {
  return <span className={'identity-status status-'+tone}>{children}</span>;
}

export default function ProfilePanel({
  accountSession,validateBackupSession,onSelect,onClose,onGuest,onLockLearner,onAccessChange,
  activeLearner,notice,initialMode,initialLearner
}:Props) {
  const google=accountSession.kind==='google';
  const synthetic=accountSession.kind==='synthetic';
  const repo=useRef<LearnerRepository|undefined>(undefined);
  const auth=useRef<AdultAuth|undefined>(undefined);
  const unsubscribe=useRef<(()=>void)|undefined>(undefined);
  const generation=useRef(0);
  const refreshSequence=useRef(0);
  const live=useRef(false);
  const transferred=useRef(false);
  const busyRef=useRef(false);
  const [busy,setBusy]=useState(false);
  const [ready,setReady]=useState(false);
  const [connection,setConnection]=useState<GoogleConnection>('loading');
  const [mode,setMode]=useState<'choose'|'manage'>(initialMode==='choose'?'choose':'manage');
  const [fromChooser,setFromChooser]=useState(false);
  const sessionStatus=useSyncExternalStore(accountSession.subscribe,accountSession.status);
  const signed=sessionStatus==='authenticated';
  const [account,setAccount]=useState<'adult-a'|'adult-b'>('adult-a');
  const [section,setSection]=useState<Section>('overview');
  const [draft,setDraft]=useState<LearnerDraft|null>(()=>initialMode==='setup'?newDraft('guided'):null);
  const [profiles,setProfiles]=useState<Profile[]>([]);
  const [provisioned,setProvisioned]=useState<Provisioned[]>([]);
  const [accessStatus,setAccessStatus]=useState<ManagementAccessStatus|null>(null);
  const [trusted,setTrusted]=useState<string|undefined>();
  const [message,setMessage]=useState('');
  const [target,setTarget]=useState('');
  const [pinTarget,setPinTarget]=useState('');
  const [deleteOpen,setDeleteOpen]=useState(false);
  const [deleteTarget,setDeleteTarget]=useState('');
  const [pin,setPin]=useState('');
  const [newPin,setNewPin]=useState('');
  const [unlockId,setUnlockId]=useState(initialLearner??'');
  const [changeId,setChangeId]=useState('');
  const [backup,setBackup]=useState<{text:string;data:LearnerBackup}|null>(null);
  const [replacement,setReplacement]=useState<LearnerBackup>();
  const targetProfile=profiles.find(p=>p.id===target);
  const deleteProfile=profiles.find(p=>p.id===deleteTarget);
  const bodyRef=useRef<HTMLDivElement>(null);
  const titleRef=useRef<HTMLHeadingElement>(null);
  const headingRef=useRef<HTMLHeadingElement>(null);
  const manageButton=useRef<HTMLButtonElement>(null);
  const returnChooserFocus=useRef(false);
  const statusFor=(id:string)=>accessStatus?.learners.find(row=>row.id===id);

  useEffect(()=>{
    live.current=true;
    const id=++generation.current;
    const assessmentDb=assessmentDatabase(synthetic);
    void LearnerRepository.open(assessmentDb,synthetic,assessmentDb!==undefined).then(r=>{
      if(!live.current||generation.current!==id){r.close();return;}
      repo.current=r;
      setReady(true);
    },error=>{
      if(live.current&&generation.current===id)setMessage(
        error instanceof Error&&messages[error.message]||'Local storage is unavailable. You can still play as guest.'
      );
    });
    return ()=>{
      live.current=false;
      generation.current++;
      if(!transferred.current)repo.current?.close();
      repo.current=undefined;
    };
  },[]);

  function clearPrivateState() {
    setProfiles([]);setAccessStatus(null);setTarget('');setPinTarget('');
    setPin('');setDeleteOpen(false);setDeleteTarget('');setBackup(null);setReplacement(undefined);
    setDraft(form=>form?.kind==='guided'?newDraft('guided'):null);
  }

  function observeProvider(provider:AdultAuth) {
    unsubscribe.current?.();
    auth.current=provider;
    unsubscribe.current=provider.observe(state=>{
      if(!live.current)return;
      if(state.status==='authenticated'){
        if(synthetic)setAccount(state.identity.subject==='adult-b'?'adult-b':'adult-a');
      }else{
        refreshSequence.current++;
        clearPrivateState();
      }
    });
  }

  useEffect(()=>{
    if(mode!=='manage')return;
    let cancelled=false;
    const provider=accountSession.current();
    if(provider){
      observeProvider(provider);
      if(google)setConnection('ready');
    }else if(google){
      setConnection('loading');
      void accountSession.connect().then(connected=>{
        if(cancelled)return;
        observeProvider(connected);
        setConnection('ready');
      },()=>{if(!cancelled)setConnection('unavailable');});
    }
    return ()=>{
      cancelled=true;
      unsubscribe.current?.();
      unsubscribe.current=undefined;
      auth.current=undefined;
    };
  },[accountSession,google,mode]);

  async function refresh(r:LearnerRepository,a?:AdultAuth) {
    const sequence=++refreshSequence.current;
    const actor=a?.state().status==='authenticated'?a.access():null;
    const rows=await r.listProvisioned();
    const preference=await r.trustedStartupLearner();
    const managed=actor?await r.listManaged(actor):[];
    const status=actor?await r.managementAccess(actor):null;
    if(!live.current||sequence!==refreshSequence.current)return;
    setProvisioned(rows);
    setTrusted(preference);
    if(actor&&auth.current===a&&actor.current()){
      setProfiles(managed);
      setAccessStatus(status);
    }
  }

  useEffect(()=>{
    if(!ready)return;
    let active=true;
    const update=()=>{
      if(!active||busyRef.current||!repo.current)return;
      void refresh(repo.current,mode==='manage'&&signed?auth.current:undefined).catch(()=>{
        if(!active)return;
        setAccessStatus(null);
        setMessage(mode==='manage'?'Access status could not be refreshed. Close and reopen Account Center to retry.':'Learner profiles could not be read.');
      });
    };
    const storage=(e:StorageEvent)=>{if(e.key===accessSignalKey)update();};
    window.addEventListener('storage',storage);
    window.addEventListener('focus',update);
    update();
    return ()=>{
      active=false;
      window.removeEventListener('storage',storage);
      window.removeEventListener('focus',update);
    };
  },[mode,ready,signed]);

  function task(operation:(r:LearnerRepository)=>Promise<void>) {
    if(!repo.current||busyRef.current)return;
    busyRef.current=true;
    setBusy(true);
    setMessage('');
    const id=generation.current;
    void operation(repo.current).catch(error=>{
      diagnostics.record('AUTH_FAILED');
      if(!live.current||id!==generation.current)return;
      setMessage(friendly(error));
      if(error instanceof Error&&error.message==='PROFILE_CHANGED'&&repo.current)
        void refresh(repo.current,auth.current).catch(()=>{});
    }).finally(()=>{
      busyRef.current=false;
      if(live.current&&id===generation.current)setBusy(false);
    });
  }

  function signedActor() {
    const a=auth.current;
    if(!a||a.state().status!=='authenticated')throw Error('AUTH_REQUIRED');
    return a;
  }
  async function fresh() {
    const a=signedActor();
    await a.reauthenticate();
    return a.access();
  }
  function signIn() {
    task(async r=>{
      const provider=google?accountSession.current():await accountSession.connect(account);
      if(!provider)throw Error('AUTH_CONFIGURATION');
      if(!live.current)return;
      observeProvider(provider);
      try {
        await provider.signIn();
        await r.register(provider.access());
        signalAccessChange();
        await onAccessChange();
        await refresh(r,provider);
      }catch(error){
        provider.signOut();
        throw error;
      }
    });
  }
  function signOut() {
    accountSession.signOut();
    setSection('overview');
    setMessage('Signed out of management. Learners with device access can still use their profiles.');
  }
  function management(operation:(r:LearnerRepository)=>Promise<void|boolean>) {
    task(async r=>{
      const modified=await operation(r);
      if(modified!==false){signalAccessChange();await onAccessChange();}
      await refresh(r,auth.current);
    });
  }
  function setLearnerPermission(id:string,enabled:boolean) {
    if(!accessStatus?.deviceAuthorized)return;
    if(!enabled&&!window.confirm('Remove access for this learner on this device? Saved progress is kept.'))return;
    management(async r=>{
      const modified=await r.provision(await fresh(),id,enabled);
      setMessage(enabled?'Learner access enabled.':'Learner access revoked.');
      return modified;
    });
  }
  function permissionControl(profile:Profile) {
    return <LearnerAccessControl profile={profile} status={statusFor(profile.id)} deviceAuthorized={accessStatus?.deviceAuthorized??false}
      busy={busy} onChange={enabled=>setLearnerPermission(profile.id,enabled)}/>;
  }
  function toggleDevice() {
    if(!accessStatus)return;
    const active=accessStatus.deviceAuthorized;
    if(active&&!window.confirm('Lock learning on this device for all learners? Saved progress and individual access permissions are kept.'))return;
    management(async r=>{
      const modified=active?await r.lockDevice(await fresh()):await r.activateDevice(await fresh());
      setMessage(active?'Device locked.':'Device activated.');
      return modified;
    });
  }

  function select(p:Provisioned) {
    const credential=pin;
    setPin('');
    task(async r=>{
      const access=await r.unlock(p.id,p.protected?credential:undefined);
      if(!live.current){r.lockLearner(access);return;}
      transferred.current=true;
      onSelect({repository:r,access,alias:p.alias,icon:p.icon,protected:p.protected});
    });
  }
  function changePin(id:string) {
    const old=pin,next=newPin;
    setPin('');setNewPin('');
    task(async r=>{
      await r.changeOwnPin(id,old,next);
      signalAccessChange();
      await onAccessChange();
      await refresh(r);
      if(live.current){setChangeId('');setMessage('PIN changed. Unlock again using the new PIN.');}
    });
  }
  function saveLearner(form:LearnerDraft) {
    management(async r=>{
      if(form.kind==='edit'){
        await r.updateProfile(signedActor().access(),form.base.id,form.details,form.base);
        setMessage('Profile updated.');
      }else if(form.kind==='guided'){
        await r.setupLearner(await fresh(),form.details,form.role,form.pin||null,form.trust&&canTrustSetup);
        openChooser();
        setMessage('Learner created and enabled on this device. Choose the profile to start saving progress.');
      }else{
        await r.createProfile(signedActor().access(),form.details,form.role);
        setMessage('Learner created. Choose device access and PIN protection when you’re ready.');
      }
      setDraft(null);
    });
  }
  function exportLearner() {
    if(!targetProfile||!window.confirm('Export this learner’s educational records? This JSON file is not encrypted. Keep it private.'))return;
    task(async r=>{
      const envelope=await r.exportProfile(await fresh(),target);
      if(live.current){downloadJson(envelope,'cruxable-learner-backup.json');setMessage('Backup exported. Store it securely.');}
    });
  }
  function inspectBackup(file:File|undefined) {
    setBackup(null);setReplacement(undefined);
    if(!file)return;
    task(async()=>{
      const actor=signedActor().access();
      if(file.size>maxBackupBytes)throw Error('DATA_TOO_LARGE');
      const text=await file.text();
      const data=await readBackup(text,validateBackupSession);
      if(data.schemaVersion===2&&!repo.current?.assessmentDevelopmentEnabled)throw Error('ASSESSMENT_DEVELOPMENT_ONLY');
      if(live.current&&actor.current())setBackup({text,data});
    });
  }
  function restoreLearner() {
    if(!backup)return;
    const candidate=backup;
    const existing=profiles.find(p=>p.id===candidate.data.profile.id);
    if(!replacement&&!window.confirm(existing?'Replace all local records for this learner? A recovery backup will be downloaded first.':'Restore a new local learner with the original learner ID under this local account?'))return;
    if(!replacement&&!window.confirm('The restored learner will be unprovisioned with no PIN. Set a new PIN or deliberately leave it unprotected before allowing local access. Continue?'))return;
    management(async r=>{
      let replacementBaseline=replacement;
      if(existing&&!replacementBaseline){
        const previous=await r.exportProfile(await fresh(),existing.id);
        if(!live.current)return;
        downloadJson(previous,'cruxable-recovery-before-replacement.json');
        replacementBaseline=previous.payload;
        if(google){
          setReplacement(previous.payload);
          setMessage('Save the recovery backup, then confirm replacement.');
          return false;
        }
        if(!window.confirm('Confirm replacement after saving the recovery backup.'))return;
      }
      const p=await r.restoreProfile(await fresh(),candidate.text,validateBackupSession,{replace:!!existing,confirmUnprotected:true,...(replacementBaseline?{replacementBaseline}:{})});
      if(live.current){
        setBackup(null);
        setReplacement(undefined);
        setTarget(p.id);
        setMessage('Learner restored. Allow local access only after choosing PIN protection.');
      }
    });
  }
  function deleteLearner() {
    if(!deleteProfile||!window.confirm('Permanently delete '+deleteProfile.alias+' and all their local records? External copies will not be deleted.'))return;
    management(async r=>{
      await r.deleteProfile(await fresh(),deleteProfile.id);
      if(target===deleteProfile.id)setTarget('');
      setDeleteTarget('');
      setDeleteOpen(false);
      setMessage('Learner deleted from this device.');
    });
  }

  function clearLearnerPrompt() {
    setUnlockId('');setChangeId('');setPin('');setNewPin('');
  }
  function openChooser(restoreFocus=false) {
    returnChooserFocus.current=restoreFocus;
    clearLearnerPrompt();
    clearPrivateState();
    setDraft(null);
    setFromChooser(false);
    setMode('choose');
    setMessage('');
  }
  function openManagement() {
    clearLearnerPrompt();
    setFromChooser(true);
    setMode('manage');
    setMessage('');
  }
  function navigateSection(next:Section, learnerForPin='') {
    if(next===section&&draft===null)return;
    if(busyRef.current||!discardAllowed())return;
    setDraft(null);setSection(next);setMessage('');setPin('');setPinTarget(learnerForPin);setDeleteOpen(false);setDeleteTarget('');
    setBackup(null);setReplacement(undefined);
  }
  function beginForm(form:LearnerDraft) {
    setDraft(form);
    setMessage('');
  }
  function discardAllowed() {
    return !changed(draft)||window.confirm('Discard unsaved learner profile changes?');
  }
  function dismiss() {
    if(busyRef.current)return;
    if(mode==='manage'&&!signed&&fromChooser){openChooser(true);return;}
    if(mode==='manage'&&signed&&draft){
      if(!discardAllowed())return;
      if(initialMode==='setup'&&draft.kind==='guided'){onClose();return;}
      setDraft(null);
      setMessage('');
      return;
    }
    onClose();
  }

  const selected=mode==='choose'?provisioned.find(p=>p.protected&&p.id===(changeId||unlockId)):undefined;
  const showForm=mode==='manage'&&signed&&draft;
  const workspace=mode==='manage'&&signed&&!draft;
  const signInView=mode==='manage'&&!signed;
  const canTrustSetup=!!accessStatus&&!accessStatus.learners.some(row=>row.configured)&&!provisioned.length;
  const lockedSession=sessionStatus==='locked';
  const bodyKey=mode==='choose'?'chooser':signInView?'signin':showForm?showForm.kind:'workspace';
  const dialogTitle=mode==='choose'?'Choose a learner':showForm
    ? {guided:'Set up a learner',add:'Add learner',edit:'Edit learner profile'}[showForm.kind]:'Account Center';

  useLayoutEffect(()=>{
    if(bodyRef.current)bodyRef.current.scrollTop=0;
    if(mode==='choose'&&returnChooserFocus.current){
      returnChooserFocus.current=false;
      manageButton.current?.focus();
    }else{
      titleRef.current?.focus();
    }
  },[bodyKey,mode]);
  useLayoutEffect(()=>{
    if(workspace){
      if(bodyRef.current)bodyRef.current.scrollTop=0;
      headingRef.current?.focus();
    }
  },[section,workspace]);
  useEffect(()=>{
    if(selected)bodyRef.current?.querySelector<HTMLInputElement>('.pin-card input')?.focus();
  },[selected?.id,changeId]);
  useEffect(()=>{
    if(draft?.kind==='guided'&&draft.trust&&!canTrustSetup)
      setDraft(current=>current?.kind==='guided'?{...current,trust:false}:current);
  },[draft,canTrustSetup]);

  const setupButton=<button className="identity-primary" disabled={busy||!accessStatus} onClick={()=>beginForm(newDraft('guided'))}>Set up a learner</button>;
  const addButton=<button className="identity-primary" disabled={busy||!accessStatus} onClick={()=>beginForm(newDraft('add'))}>Add learner</button>;
  const picker=<label>Profile<select value={targetProfile?.id??''} onChange={e=>setTarget(e.target.value)}>
    <option value="">Select a profile</option>
    {profiles.map(p=><option key={p.id} value={p.id}>{p.alias}</option>)}
  </select></label>;
  const effective=accessStatus?.learners.filter(p=>p.effective)??[];
  const adultStatus=google?'Signed in with Google':account==='adult-a'?'Synthetic account A':'Synthetic account B';
  const deviceText=accessStatus?accessStatus.deviceAuthorized?'Activated':'Locked':'Status unavailable';
  const report=section==='health'&&workspace?diagnostics.report():null;
  const timing=report?.incidents.find(item=>item.code==='ROUTE_TIMING'&&item.maxDurationMs!==undefined);
  const feedback=<>
    {message&&<p className="identity-feedback" role={/failed|unavailable|could not|did not match|too many|try again|conflict|exceeds|enter a valid|sign in again|confirm your/i.test(message)?'alert':'status'}>{message}</p>}
    {busy&&<p className="identity-working" role="status">Working…</p>}
  </>;

  function diagnosticAction(action:'export'|'clear') {
    task(async()=>{
      const actor=await fresh();
      if(!actor.consumeFresh())throw Error('REAUTH_REQUIRED');
      if(action==='export')downloadJson(diagnostics.report(),'cruxable-diagnostics.json');
      else{diagnostics.clear();setMessage('Local diagnostics cleared.');}
    });
  }

  return <Modal labelledBy="learner-dialog-title" size={workspace?'workspace':signInView?'medium':'large'} onDismiss={dismiss}>
    <section className={'wu06-management surface-'+bodyKey}>
      <header className="identity-modal-header">
        <div><p className="identity-kicker">Cruxable · {mode==='choose'||showForm?'Learning profiles':'Account settings'}</p>
          <h2 ref={titleRef} tabIndex={-1} id="learner-dialog-title">{dialogTitle}</h2></div>
        <button className="modal-close" disabled={busy} onClick={dismiss} aria-label="Close">×</button>
      </header>
      <div className="identity-modal-body" ref={bodyRef}>
        {(workspace||showForm)&&<p className="identity-dev-notice">Development preview · Use fictional learner data</p>}
        {notice&&mode==='choose'&&<p className="identity-feedback" role="status">{notice}</p>}
        {!workspace&&feedback}
        {!ready&&!message&&<p role="status">Opening local storage…</p>}
        {mode==='choose'&&<>
          <h3>Who’s learning today?</h3>
          {ready&&!provisioned.length&&<p>No learner profiles are available on this device yet. You can still play as a guest.</p>}
          {selected?<div className="pin-card identity-card">
            <LearnerAvatar icon={selected.icon}/>
            <h3>{selected.alias}</h3>
            {changeId?<form onSubmit={e=>{e.preventDefault();changePin(selected.id);}}>
              <label>Current PIN for {selected.alias}<input type="password" inputMode="numeric" autoComplete="off" maxLength={6} value={pin} onChange={e=>setPin(e.target.value)}/></label>
              <label>New learner PIN<input type="password" inputMode="numeric" autoComplete="off" maxLength={6} value={newPin} onChange={e=>setNewPin(e.target.value)}/></label>
              <button className="identity-primary" disabled={busy} type="submit">Save new learner PIN</button>
            </form>:<form onSubmit={e=>{e.preventDefault();select(selected);}}>
              <label>PIN for {selected.alias}<input type="password" inputMode="numeric" autoComplete="off" maxLength={6} value={pin} onChange={e=>setPin(e.target.value)}/></label>
              <button className="identity-primary" disabled={busy} type="submit">Unlock learner</button>
            </form>}
            <div className="wu06-row">
              <button disabled={busy} onClick={()=>{clearLearnerPrompt();setMessage('');}}>Choose another learner</button>
              {!changeId&&<button disabled={busy} onClick={()=>{setChangeId(selected.id);setUnlockId('');setPin('');setMessage('');}}>Change learner PIN</button>}
            </div>
          </div>:<div className="learner-grid">
            {provisioned.map(p=><button type="button" className="learner-card" key={p.id} disabled={busy}
              aria-label={'Select '+p.alias} aria-describedby={'learner-note-'+p.id}
              onClick={()=>{setPin('');setMessage('');if(p.id===activeLearner){dismiss();return;}if(p.protected)setUnlockId(p.id);else select(p);}}>
              <LearnerAvatar icon={p.icon}/><strong>{p.alias}</strong>
              <span className="learner-card-note" id={'learner-note-'+p.id}>
                {p.id===activeLearner?'Current learner':p.protected?'PIN protected':'Ready to learn'}
              </span>
            </button>)}
            <button className="learner-card learner-guest" disabled={busy} aria-label="Play as guest" aria-describedby="guest-progress" onClick={onGuest}>
              <LearnerAvatar/><strong>Guest</strong><span id="guest-progress" className="learner-card-note">Progress not saved</span>
            </button>
          </div>}
          <div className="chooser-management identity-row">
            <div><strong>For account managers</strong><p>Create profiles or change access on this device.</p></div>
            <button ref={manageButton} disabled={busy} onClick={openManagement}>{synthetic?'Manage account (synthetic)':'Manage account'}</button>
          </div>
        </>}

        {signInView&&<div className="identity-signin">
          <span className="signin-symbol"><AccountIcon name="security"/></span>
          <h3>{lockedSession?'Unlock account management':'Sign in to manage learners'}</h3>
          <p>{lockedSession?'Confirm your account to manage learners again.':'Manage profiles, device access and saved learning records.'}</p>
          {synthetic&&<>
            <label>Synthetic test identity<select value={account} onChange={e=>setAccount(e.target.value==='adult-b'?'adult-b':'adult-a')}>
              <option value="adult-a">Synthetic account A</option><option value="adult-b">Synthetic account B</option>
            </select></label>
            <button className="identity-primary" disabled={!ready||busy} onClick={signIn}>Sign in with synthetic identity</button>
            <p className="identity-muted">Synthetic accounts are for automated testing.</p>
          </>}
          {google&&<>
            <button className="google-signin" aria-label="Sign in with Google" disabled={!ready||busy||connection!=='ready'} onClick={signIn}>
              <img src={googleSignInImage} alt=""/>
            </button>
            {connection==='loading'&&<p role="status">Preparing Google Sign-In…</p>}
            {connection==='unavailable'&&<p role="status">Google Sign-In is unavailable. Check the local development configuration or continue as Guest.</p>}
          </>}
          {accountSession.kind==='unavailable'&&<p>Adult sign-in is unavailable in this preview.</p>}
          <p className="signin-notice">For adult account managers · Development preview<br/>Use fictional learner data.</p>
        </div>}

        {showForm&&<form id="learner-details-form" onSubmit={e=>{e.preventDefault();if(changed(showForm)&&validAlias(showForm.details.alias.trim()))saveLearner(showForm);}}>
          <p className="identity-form-intro">{showForm.kind==='guided'?'Create a local profile and prepare it for learning on this device.':
            showForm.kind==='add'?'Create a profile. You can enable device access and set a PIN separately.':'Update the nickname, learning level or icon.'}</p>
          <fieldset className="learner-details identity-plain" disabled={busy} aria-label={showForm.kind==='add'?'Create a learner profile':'Learner details'}>
            <LearnerFields value={showForm.details} onChange={details=>setDraft({...showForm,details})}
              relationship={showForm.kind==='edit'?undefined:showForm.role}
              onRelationshipChange={showForm.kind==='edit'?undefined:role=>setDraft({...showForm,role})}/>
          </fieldset>
          {showForm.kind==='guided'&&<fieldset className="setup-protection identity-plain" disabled={busy}>
            <legend>Access and protection</legend>
            <div className="identity-columns">
              <label>Optional learner PIN (4–6 digits)
                <input type="password" inputMode="numeric" maxLength={6} pattern="[0-9]{4,6}" autoComplete="off"
                  aria-describedby="pin-guidance" value={showForm.pin} onChange={e=>setDraft({...showForm,pin:e.target.value,trust:false})}/>
              </label>
              <p id="pin-guidance">Recommended for shared devices. A PIN does not encrypt learning records.</p>
            </div>
            <p className="setup-access-note">{accessStatus?.deviceAuthorized?'This will enable access for the new learner on this device.':
              'This will activate a locked device for this account and enable access for the new learner.'}
              {google&&<span>Google will ask you to confirm your account before enabling learner access on this device.</span>}
            </p>
            <label className="trust-option">
              <input type="checkbox" checked={showForm.trust&&canTrustSetup} disabled={!!showForm.pin||!canTrustSetup}
                aria-describedby="trust-guidance" onChange={e=>setDraft({...showForm,trust:e.target.checked})}/>
              Automatically select this learner on this personal device
            </label>
            <p id="trust-guidance" className="identity-muted">
              {showForm.pin?'Automatic selection is unavailable when the learner has a PIN.':!canTrustSetup?
                'Automatic selection requires one unprotected learner with access on this device.':'Off by default. Choose this only on a personal device.'}
            </p>
          </fieldset>}
          {showForm.kind==='edit'&&<>
            <p className="identity-muted">{changed(showForm)?'Unsaved changes':'No unsaved changes'}</p>
            <h3>Access on this device</h3>
            {permissionControl(showForm.base)}
            <div className="wu06-row edit-links">
              <button type="button" disabled={busy} onClick={()=>navigateSection('device')}>Manage all device access</button>
              <button type="button" disabled={busy} onClick={()=>{
                navigateSection('security',showForm.base.id);
              }}>Manage PIN</button>
            </div>
          </>}
        </form>}

        {workspace&&<div className="account-layout">
          <aside className="account-sidebar">
            <div className="account-identity">
              <ManagerAvatar status="authenticated"/><div><strong>Account manager</strong><small>{adultStatus}</small></div>
            </div>
            <nav className="account-nav" aria-label="Account Center sections">
              {(Object.keys(sections) as Section[]).filter(key=>key!=='progress'||synthetic).map(key=>
                <button key={key} disabled={busy} aria-current={section===key?'page':undefined} onClick={()=>navigateSection(key)}>
                  <AccountIcon name={key}/>{sections[key]}
                </button>)}
            </nav>
            <button className="sign-out" disabled={busy} onClick={signOut}>Sign out of management</button>
          </aside>
          <div className="account-content">
            {feedback}
            {section==='overview'&&<section>
              <SectionHeading title="Overview" description="Manage learning profiles and access on this device." headingRef={headingRef}/>
              <div className="identity-columns">
                <div className="identity-card"><h4>Learner profiles</h4>
                  <div className="identity-stat">{accessStatus?<><strong>{profiles.length}</strong><span>{profiles.length?'Associated with this account':'No profiles yet'}</span></>:'Checking profiles…'}</div>
                </div>
                <div className="identity-card"><h4>Device access</h4>
                  <div className="identity-stat"><Status tone={accessStatus?.deviceAuthorized?'positive':'caution'}>{deviceText}</Status>
                    {accessStatus&&<span>{effective.length} {effective.length===1?'learner':'learners'} available</span>}
                  </div>
                </div>
              </div>
              {accessStatus&&(profiles.length===0?<div className="identity-empty overview-empty">
                <LearnerAvatar/><h4>Create your first learner</h4><p>Set up a profile and enable learning on this device.</p>{setupButton}
              </div>:<div className="identity-actions">
                <button className="identity-primary" disabled={busy} onClick={()=>navigateSection('learners')}>Manage learner profiles</button>
              </div>)}
              <p className="identity-muted">Progress stays on this device. Cloud synchronization is not enabled.</p>
            </section>}

            {section==='learners'&&<section>
              <SectionHeading title="Learner profiles" description="View and manage learners associated with this account."
                headingRef={headingRef} actions={profiles.length>0?addButton:undefined}/>
              {!profiles.length&&accessStatus&&<div className="identity-empty">
                <h4>No learner profiles yet</h4><p>Add a profile before setting device access or PIN protection.</p>{addButton}
              </div>}
              <div className="identity-list">
                {profiles.map(profile=>{
                  const status=statusFor(profile.id);
                  return <div className="identity-card identity-row" key={profile.id}>
                    <div className="identity-with-icon"><LearnerAvatar icon={profile.icon}/><div>
                      <strong>{profile.alias}</strong>
                      <p>{levels[profile.level]}{status&&(' · '+relationships[status.role])}</p>
                      {status&&<small className={status.protected?'identity-positive':undefined}>{status.protected?'PIN protected':'No PIN configured'}</small>}
                    </div></div>
                    <button disabled={busy} aria-label={'Edit profile for '+profile.alias} onClick={()=>beginForm({kind:'edit',details:profile,base:profile})}>Edit profile</button>
                  </div>;
                })}
              </div>
            </section>}

            {section==='device'&&<section aria-label="Device access">
              <SectionHeading title="Device access" description="Choose who can use saved learning profiles on this browser." headingRef={headingRef}/>
              <div className="identity-card identity-row"><div><h4>This device</h4>
                <p>{accessStatus?accessStatus.deviceAuthorized?'Learners with access allowed can use this device.':
                  'Saved learner access is blocked while this device is locked. Configured permissions and progress are kept.':
                  'Check the device status before changing access.'}</p>
                <Status tone={accessStatus?.deviceAuthorized?'positive':'caution'}>{accessStatus&&!accessStatus.deviceAuthorized?'Device locked':deviceText}</Status>
              </div>
                <button disabled={busy||!accessStatus} onClick={toggleDevice}>{accessStatus?.deviceAuthorized?'Lock this device':'Activate this device'}</button>
              </div>
              <h4 className="identity-subheading">Learner permissions</h4>
              {profiles.length>0?<><div className="identity-list">
                {profiles.map(profile=><div key={profile.id}>{permissionControl(profile)}</div>)}
              </div>
                {accessStatus&&<p>{effective.length} of {profiles.length} {profiles.length===1?'learner':'learners'} can use saved profiles on this device.</p>}
                {accessStatus&&!accessStatus.deviceAuthorized&&<p className="identity-note">Activate this device to adjust individual learner permissions.</p>}
              </>:accessStatus&&<div className="identity-empty"><p>Set up a learner to manage device access.</p>{setupButton}</div>}
              {provisioned.length===1&&!provisioned[0]?.protected&&accessStatus?.deviceAuthorized&&
                <div className="identity-card identity-row"><p>Personal-device preference: {trusted?'automatic learner selection':'choose a learner at startup'}.</p>
                  <button disabled={busy} onClick={()=>management(async r=>{
                    await r.setTrustedStartup(await fresh(),trusted?null:provisioned[0]!.id);
                    setMessage('Startup preference updated.');
                  })}>{trusted?'Ask who is learning at startup':'Trust this single unprotected learner for automatic selection'}</button>
                </div>}
            </section>}

            {section==='security'&&<section>
              <SectionHeading title="Security" description="Review account authentication and manage local learner PINs." headingRef={headingRef}/>
              <div className="identity-card identity-row"><div><h4>Account authentication</h4><p>{google?'Google account signed in':adultStatus}</p></div><Status tone="positive">Active</Status></div>
              <h4 className="identity-subheading">Learner PIN protection</h4>
              {!profiles.length&&accessStatus&&<div className="identity-empty"><p>Set up a learner to use PIN protection on this device.</p>{setupButton}</div>}
              <div className="identity-list">{profiles.map(profile=>{
                const status=statusFor(profile.id);
                const open=pinTarget===profile.id;
                return <div className="identity-card" key={profile.id}>
                  <div className="identity-row">
                    <div className="identity-with-icon"><LockIcon/><div><strong>{profile.alias}</strong>
                      <p>{status?.protected?'PIN protection enabled':status?'PIN protection not enabled':'PIN status unavailable'}</p></div></div>
                    <button disabled={busy||!status} aria-expanded={open} aria-controls={open?'manage-pin-form':undefined}
                      aria-label={(status?.protected?'Manage PIN for ':'Set PIN for ')+profile.alias}
                      onClick={()=>{setPinTarget(open?'':profile.id);setPin('');setMessage('');}}>{status?.protected?'Manage PIN':'Set PIN'}</button>
                  </div>
                  {open&&<form id="manage-pin-form" className="identity-inline-form" onSubmit={e=>{
                    e.preventDefault();
                    const value=pin;
                    setPin('');
                    management(async r=>{await r.resetPin(await fresh(),profile.id,value);setMessage('PIN updated.');});
                  }}>
                    <label>New PIN (4–6 digits)<input type="password" inputMode="numeric" autoComplete="off" maxLength={6}
                      pattern="[0-9]{4,6}" required value={pin} onChange={e=>setPin(e.target.value)}/></label>
                    <div className="wu06-row">
                      <button disabled={busy||!status}>Set or reset PIN</button>
                      {status?.protected&&<button type="button" disabled={busy} onClick={()=>{
                        setPin('');
                        if(window.confirm('Remove local PIN protection for this learner?'))
                          management(async r=>{await r.resetPin(await fresh(),profile.id,null);setMessage('PIN removed.');});
                      }}>Remove PIN</button>}
                    </div>
                  </form>}
                </div>;
              })}</div>
              <p className="identity-muted">A learner PIN controls local access. It does not encrypt learning records.</p>
            </section>}

            {section==='backups'&&<section>
              <SectionHeading title="Data &amp; backups" description="Export, restore or remove local learning records." headingRef={headingRef}/>
              <fieldset className="identity-card identity-backup-card" disabled={busy}>
                <legend>Export learner data</legend>
                <p>Create a portable backup of a learner’s saved records.</p>
                {profiles.length>0?<div className="identity-row">{picker}<button disabled={!targetProfile} onClick={exportLearner}>Export learner backup</button></div>:
                  <p className="identity-muted">A learner profile is needed to export a backup.</p>}
              </fieldset>
              <fieldset className="identity-card identity-backup-card" disabled={busy}>
                <legend>Restore a learner backup</legend>
                <p>Only local Cruxable practice records are restored. Use only backups you are authorized to manage.</p>
                <label>Choose a JSON backup<input type="file" accept="application/json,.json" onChange={e=>{
                  const file=e.target.files?.[0];e.target.value='';inspectBackup(file);
                }}/></label>
                <p className="identity-muted">A checksum detects corruption, not ownership or authenticity.</p>
                {backup&&<>
                  <p>Validated backup: {backup.data.profile.alias} · {backup.data.sessions.length} adventures · {backup.data.evidence.length} observations · {backup.data.completions.length} completions{backup.data.schemaVersion===2?` · ${backup.data.assessments.length} assessment sets`:''}.</p>
                  <div className="wu06-row">
                    <button onClick={restoreLearner}>{replacement?'Confirm replacement':'Review and restore'}</button>
                    <button onClick={()=>{setBackup(null);setReplacement(undefined);}}>Cancel restore</button>
                  </div>
                </>}
              </fieldset>
              <div className="identity-card danger-zone">
                <div className="identity-row"><div><h4>Delete learner data</h4><p>Permanently remove a learner and their local records. External copies are kept.</p></div>
                  <button disabled={busy||!profiles.length} aria-expanded={deleteOpen} onClick={()=>{setDeleteOpen(open=>!open);setDeleteTarget('');}}>Delete learner…</button>
                </div>
                {deleteOpen&&<fieldset className="identity-inline-form identity-plain" disabled={busy}>
                  <legend>Select a learner to delete</legend>
                  <label>Learner to delete<select value={deleteProfile?.id??''} onChange={e=>setDeleteTarget(e.target.value)}>
                    <option value="">Select a profile</option>
                    {profiles.map(p=><option key={p.id} value={p.id}>{p.alias}</option>)}
                  </select></label>
                  <button disabled={!deleteProfile} onClick={deleteLearner}>Delete learner and local records</button>
                </fieldset>}
              </div>
            </section>}

            {section==='progress'&&synthetic&&<section>
              <SectionHeading title="Learning Progress" description="Local, provisional observations from checked activities." headingRef={headingRef}/>
              {repo.current&&auth.current&&<Suspense fallback={<p role="status">Loading learning progress…</p>}><LearningProgress key={account} repo={repo.current} auth={auth.current} profiles={profiles} validator={validateBackupSession}/></Suspense>}
            </section>}
            {section==='health'&&<section>
              <SectionHeading title="System health" description="Review local diagnostics for troubleshooting." headingRef={headingRef}/>
              <div className="identity-columns">
                <div className="identity-card"><h4>Local storage</h4><Status tone={ready?'positive':'caution'}>{ready?'Available':'Unavailable'}</Status>
                  <p>{ready?'Storage opened successfully.':'Storage could not be opened.'}</p>
                </div>
                <div className="identity-card"><h4>Route timing</h4>
                  {timing?<><strong className="timing-value">{timing.maxDurationMs} ms</strong><p>Maximum recorded · {timing.count} {timing.count===1?'sample':'samples'}</p></>:
                    <p>No measurements yet.</p>}
                </div>
              </div>
              <div className="identity-note"><strong>Diagnostic privacy</strong><p>Diagnostics stay on this device. No telemetry is transmitted.</p></div>
              <details className="identity-card"><summary>Advanced diagnostics</summary>
                <p>CPU, GPU and browser memory are not measured.</p>
                {report?.incidents.length?<ul>{report.incidents.map(i=><li key={i.code}>
                  {i.code} · {i.count}{i.maxDurationMs===undefined?'':' · maximum '+i.maxDurationMs+' ms'}
                </li>)}</ul>:<p>No diagnostic events recorded.</p>}
              </details>
              <div className="wu06-row identity-actions">
                <button disabled={busy} onClick={()=>diagnosticAction('export')}>Export sanitized diagnostics</button>
                <button disabled={busy} onClick={()=>diagnosticAction('clear')}>Clear local diagnostics</button>
              </div>
            </section>}
          </div>
        </div>}
      </div>
      <footer className="identity-modal-footer">
        {workspace?<>
          {fromChooser&&<button disabled={busy} onClick={()=>openChooser(true)}>Back to learner selection</button>}
          <button className="footer-end" disabled={busy} onClick={dismiss}>Return to learning</button>
        </>:showForm?<>
          <button disabled={busy} onClick={dismiss}>Cancel</button>
          {showForm.kind==='edit'&&changed(showForm)&&<button disabled={busy} onClick={()=>{
            const latest=profiles.find(p=>p.id===showForm.base.id)??showForm.base;
            beginForm({kind:'edit',details:latest,base:latest});
          }}>Discard changes</button>}
          <button className="identity-primary footer-end" type="submit" form="learner-details-form"
            disabled={busy||!ready||!validAlias(showForm.details.alias.trim())||!changed(showForm)}>
            {showForm.kind==='guided'?'Create learner and enable local access':showForm.kind==='add'?'Create learner':'Save profile details'}
          </button>
        </>:<>
          {mode==='choose'&&activeLearner&&onLockLearner&&<button disabled={busy} onClick={onLockLearner}>Lock learner</button>}
          <button className="footer-end" disabled={busy} onClick={dismiss}>Cancel</button>
        </>}
      </footer>
    </section>
  </Modal>;
}
