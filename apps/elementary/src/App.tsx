import {assessmentDatabase} from './learner/assessment-development';
import { Component, lazy, Suspense, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { ActionLink, Panel } from '@cruxable/ui';
import { resolveRoute, activityForRoute } from './routes';
import { copy } from './strings';
import {isExpandedSession,isQuestSession,isLessonSession,isToolSession} from '../../../packages/learner-data/src/session-only';
import {questTitles} from './quest-catalog';
import {expandedTitle} from './expanded-play-catalog';
import {ordinaryCard} from './ordinary-catalog-data';
import {LearnerContext} from './learner/context';
import type {Registered} from './learner/context';
import type {AccountAuthentication} from './learner/account-authentication';
import {createAccountSession} from './learner/account-authentication';
import {rememberedLearner,rememberLearner,rememberedLocked,accessSignalKey,hasReturningDeviceHint,rememberGuestChoice,clearGuestChoice} from './learner/continuity';
import type {LaunchIntent} from './learner/continuity';
import type {ActivityId} from '../../../packages/learner-data/src/contracts';
import {diagnostics} from './learner/diagnostic-service';
import {LearnerAvatar, LockIcon, ManagerAvatar} from './learner/IdentityIcons';
const ProfilePanel=lazy(()=>import('./learner/ProfilePanel'));
const validateBackupSession: import('../../../packages/learner-data/src/backup').SemanticBackupValidator =
  async (...args) => (await import('./learner/backup-validation')).validateBackupSession(...args);
const HomeHub = lazy(() => import('./HomeHub'));
const MathHub = lazy(() => import('./MathHub'));
const LearnCatalog = lazy(() => import('./LearnCatalog'));
const ExploreCatalog = lazy(() => import('./ExploreCatalog'));
const PlayCatalog = lazy(() => import('./PlayCatalog'));
const NumberQuests = lazy(() => import('./number-lab/NumberQuests'));
const ExpandedPlay = lazy(() => import('./number-lab/ExpandedPlay'));
const LearningActivity = lazy(() => import('./number-lab/LearningActivity'));
const NumberBuilder = lazy(() => import('./number-builder/NumberBuilder'));
const FactoryBuild = lazy(() => import('./factory-build/FactoryBuild'));
const FactoryBreak = lazy(() => import('./factory-break/FactoryBreak'));
const MakeTen = lazy(() => import('./make-ten/MakeTen'));
const NumberJump = lazy(() => import('./number-jump/NumberJump'));
const BalanceIt = lazy(() => import('./balance-it/BalanceIt'));
const NumberExplorer = lazy(() => import('./number-explorer/NumberExplorer'));
class RouteBoundary extends Component<{children: ReactNode;fallback?:ReactNode},{failed:boolean}> {
    state={failed:false};
    static getDerivedStateFromError(){return {failed:true};}
    componentDidCatch(){diagnostics.record('RENDER_FAILED');}
    render(){return this.state.failed?(this.props.fallback??<Panel><h2>We couldn’t load this activity.</h2><p>Return home or reload the page to try again.</p><ActionLink href="#/">Back to home</ActionLink></Panel>):this.props.children;}
}
export function App({authentication}:{authentication:AccountAuthentication}) {
    const [accountSession]=useState(()=>createAccountSession(authentication));
    const managementStatus=useSyncExternalStore(accountSession.subscribe,accountSession.status);
    const accountLabel=managementStatus==='authenticated'?'Account Center':managementStatus==='locked'?'Unlock account management':'Sign in to manage learners';
    useEffect(()=>()=>accountSession.dispose(),[accountSession]);
    const [hash, setHash] = useState(() => window.location.hash);
    const heading = useRef<HTMLHeadingElement>(null);
    const [registered,setRegistered]=useState<Registered|null>(null),[profiles,setProfiles]=useState<'choose'|'manage'|'setup'|null>(null),[navMessage,setNavMessage]=useState('');
    const initialHint=useRef(rememberedLearner());
    const returning=useRef(!initialHint.current&&hasReturningDeviceHint());
    const startupChooser=useRef(false);
    const [restoring,setRestoring]=useState(!!initialHint.current||returning.current),[locked,setLocked]=useState<string|null>(null),[checking,setChecking]=useState(false),[scopeVersion,setScopeVersion]=useState(0);
    const launch=useRef<LaunchIntent|null>(null);
    const currentScope=useRef<Registered|null>(null);
    const profileButton=useRef<HTMLButtonElement>(null);
    const panelOpener=useRef<HTMLElement|null>(null);
    const validation=useRef(0);
    const fence=useRef({blocked:false,epoch:0}).current;
    const acceptedHash=useRef(hash);
    const routeStart=useRef(performance.now());
    function dispose(scope:Registered|null){if(scope){scope.repository.lockLearner(scope.access);scope.repository.close();}}
    function activate(scope:Registered|null){const old=currentScope.current;currentScope.current=scope;if(old!==scope){fence.epoch++;fence.blocked=false;dispose(old);}setRegistered(scope);setScopeVersion(v=>v+1);rememberLearner(scope?.access.learnerId??null);if(scope)clearGuestChoice();}
    function activityFor(h:string):ActivityId|null{return activityForRoute(resolveRoute(h));}
    function choose(scope:Registered|null){if(fence.blocked){dispose(scope);setNavMessage('Resolve the pending save before changing learners.');return;}validation.current++;setChecking(false);const previous=currentScope.current?.access.learnerId??locked;const activity=activityFor(acceptedHash.current);launch.current=null;
        if(scope&&previous===scope.access.learnerId&&activity){launch.current={activity,learnerId:scope.access.learnerId,kind:'restore'};}
        else if(activity){const catalog=isLessonSession(activity)?'#/math/learn':isToolSession(activity)?'#/math/explore':'#/math/play';history.replaceState(null,'',catalog);acceptedHash.current=catalog;setHash(catalog);}
        if(!scope)rememberGuestChoice();startupChooser.current=false;activate(scope);setLocked(null);setProfiles(null);setNavMessage('');}
    function openPanel(mode:'choose'|'manage'|'setup'){if(fence.blocked){setNavMessage('Resolve the pending save before switching or managing learners.');return;}panelOpener.current=document.activeElement instanceof HTMLElement?document.activeElement:null;setProfiles(mode);setNavMessage('');}
    function lockLearner(){const scope=currentScope.current;if(!scope||!scope.protected||fence.blocked)return;const id=scope.access.learnerId;activate(null);rememberLearner(id,true);setLocked(id);}
    function invalidate(scope:Registered){const id=scope.access.learnerId;activate(null);rememberLearner(id,true);setLocked(id);setNavMessage('Learner access changed. Any unsaved work may have been lost. Choose an available learner or play as guest.');}
    async function checkCurrentScope(){const scope=currentScope.current;if(!scope)return;const token=validation.current;
        try{await scope.repository.currentProfile(scope.access);}catch{if(token===validation.current&&currentScope.current===scope)invalidate(scope);}}
    function closePanel(){if(checking)return;const scope=currentScope.current;if(!scope){if(startupChooser.current){rememberGuestChoice();startupChooser.current=false;}setProfiles(null);return;}
        const token=++validation.current;setChecking(true);void scope.repository.currentProfile(scope.access).then(p=>{if(token!==validation.current||currentScope.current!==scope)return;scope.alias=p.alias;scope.icon=p.icon;setRegistered(scope);},()=>{if(token===validation.current&&currentScope.current===scope)invalidate(scope);}).finally(()=>{if(token===validation.current){setChecking(false);setProfiles(null);}});}
    useEffect(()=>{const hint=initialHint.current;if(!hint&&!returning.current)return;let live=true;
        void import('../../../packages/learner-data/src/repository').then(async({LearnerRepository})=>{const assessmentDb=assessmentDatabase(authentication.kind==='synthetic');const repository=await LearnerRepository.open(assessmentDb,authentication.kind==='synthetic',assessmentDb!==undefined);let retained=false;try{const rows=await repository.listProvisioned();if(!live)return;
            const preferred=hint??await repository.trustedStartupLearner();if(!live)return;const p=rows.find(row=>row.id===preferred);
            if(hint&&(!p||p.protected||rememberedLocked())){setLocked(hint);setProfiles('choose');return;}
            if(!p){if(rows.length){startupChooser.current=true;setProfiles('choose');}return;}
            if(p.protected){startupChooser.current=true;setProfiles('choose');return;}
            const access=hint?await repository.unlock(p.id):await repository.unlockTrustedStartup(p.id);if(!live){repository.lockLearner(access);return;}const scope={repository,access,alias:p.alias,icon:p.icon,protected:p.protected};const activity=activityFor(acceptedHash.current);if(activity)launch.current={activity,learnerId:p.id,kind:'restore'};retained=true;activate(scope);
        }finally{if(!retained)repository.close();}}).catch(error=>{if(live){if(hint){setLocked(hint);setProfiles('choose');}setNavMessage(error instanceof Error&&error.message==='STORAGE_UPGRADE_BLOCKED'?'Close other Cruxable tabs and retry learner access. Guest play remains available.':'Could not check saved learner access. Choose a learner or play as guest.');}}).finally(()=>{if(live)setRestoring(false);});
        return()=>{live=false;};},[]);
    useEffect(()=>diagnostics.install(window),[]);
    useEffect(()=>{const check=()=>{void checkCurrentScope();};
      const storage=(e:StorageEvent)=>{if(e.key===accessSignalKey)check();};
      window.addEventListener('storage',storage);window.addEventListener('focus',check);window.addEventListener('pageshow',check);
      return()=>{window.removeEventListener('storage',storage);window.removeEventListener('focus',check);window.removeEventListener('pageshow',check);};},[]);
    const panelWasOpen=useRef(false);
    useEffect(()=>{if(panelWasOpen.current&&!profiles&&!checking&&!restoring){panelOpener.current?.focus();if(!panelOpener.current||document.activeElement!==panelOpener.current)profileButton.current?.focus();panelOpener.current=null;}panelWasOpen.current=!!profiles||checking||restoring;},[profiles,checking,restoring]);
    const panelOpen=useRef(false);panelOpen.current=!!profiles||restoring||checking||!!locked;
    const previousHash = useRef(hash);
    const route = resolveRoute(hash);
    const title = route==='home'?copy.welcome:route==='math'?copy.mathTitle:route==='learn'?'Learn Math':route==='explore'?'Explore Math':route==='play'?'Play Math':isQuestSession(route)?questTitles[route]:isExpandedSession(route)?expandedTitle(route):isLessonSession(route)||isToolSession(route)?ordinaryCard(route)?.title??copy.unknown:route==='number-builder'?'Number Builder':route==='factory-build'?'The Factory: Build It Up':route==='factory-break'?'The Factory: Break It Down':route==='make-ten'?'Make Ten':route==='number-jump'?'Number Jump':route==='balance-it'?'Balance It':route==='number-explorer'?'Number Explorer':copy.unknown;
    useEffect(() => {
        const onChange = () => {if(fence.blocked||panelOpen.current){if(window.location.hash!==acceptedHash.current)history.replaceState(null,'',acceptedHash.current||'#/');setNavMessage('Close learner management or resolve the pending save before leaving.');return;}acceptedHash.current=window.location.hash;setHash(acceptedHash.current);if(launch.current&&activityFor(acceptedHash.current)!==launch.current.activity)launch.current=null;setProfiles(null);setNavMessage('');routeStart.current=performance.now();};
        const beforeUnload=(event:BeforeUnloadEvent)=>{if(fence.blocked){event.preventDefault();event.returnValue='';}};
        window.addEventListener('beforeunload',beforeUnload);
        window.addEventListener('hashchange', onChange);
        return () => {window.removeEventListener('hashchange', onChange);window.removeEventListener('beforeunload',beforeUnload);};
    }, []);
    useEffect(() => {
        document.title = `${title} | ${copy.brand}`;
        if (previousHash.current !== hash) heading.current?.focus();
        previousHash.current = hash;diagnostics.record('ROUTE_TIMING',performance.now()-routeStart.current);
    }, [hash,title]);
    return <LearnerContext.Provider value={{registered,fence,launch}}>
    <a className="skip" inert={!!profiles} href="#main-content" onClick={event => { event.preventDefault(); document.getElementById('main-content')?.focus(); }}>{copy.skip}</a>
    <header className="header" inert={!!profiles}><div className="header-inner"><div className="identity"><span aria-hidden="true" className="brand-mark">C</span><div><strong>{copy.brand}</strong><span>{copy.tagline}</span></div></div>
    <nav aria-label="Main navigation"><a href="#/" aria-current={route==='home'?'page':undefined}>{copy.home}</a><a href="#/math" aria-current={route==='math'?'page':undefined}>{copy.math}</a></nav>
    <div className="header-accounts">
      <div className="wu06-entry" aria-label="Active learner">
        <button ref={profileButton} type="button" aria-haspopup="dialog" disabled={restoring||checking} onClick={()=>openPanel('choose')}>
          {locked?<span className="learner-avatar avatar-guest"><LockIcon/></span>:<LearnerAvatar icon={registered?.icon}/>}
          <span className="learner-trigger-copy">
            <strong>{restoring?'Restoring learner…':registered?registered.alias:locked?'Learner locked':'Guest'}</strong>
            {!restoring&&<small>{registered?'Saves on this device':locked?'Unlock to resume':'Progress not saved'}</small>}
          </span>
          <span className="learner-chevron" aria-hidden="true">⌄</span>
        </button>
      </div>
      <button type="button" className="account-trigger" aria-haspopup="dialog" aria-label={accountLabel} title={accountLabel} disabled={restoring||checking} onClick={()=>openPanel('manage')}>
        <ManagerAvatar status={managementStatus}/>
      </button>
    </div></div></header>
    <main inert={!!profiles} id="main-content" tabIndex={-1} className={`main route-${route}`}><p className="eyebrow">{copy.product} · First grade · Engineering POC</p><h1 ref={heading} tabIndex={-1}>{title}</h1>
    {navMessage&&<p role="alert">{navMessage}</p>}
    {restoring?<p role="status">Checking learner access…</p>:locked?<section className="wu06-panel locked-landing"><h2>Learner access is locked</h2><p>Unlock an available learner, choose another learner or continue as guest.</p><button onClick={()=>openPanel('choose')}>Choose learner</button> <button onClick={()=>openPanel('manage')}>Manage account</button> <button onClick={()=>choose(null)}>Play as guest</button></section>:null}
    <div hidden={restoring||!!locked}>
    {!restoring&&!locked&&    <RouteBoundary key={`${route}:${scopeVersion}`}><Suspense fallback={<p role="status">Loading learning space…</p>}>{route==='home'?<HomeHub guest={!registered} onSetup={()=>openPanel('setup')}/>:route==='math'?<MathHub/>:route==='learn'?<LearnCatalog/>:route==='explore'?<ExploreCatalog/>:route==='play'?<PlayCatalog/>:isQuestSession(route)?<NumberQuests id={route}/>:isExpandedSession(route)?<ExpandedPlay id={route}/>:isLessonSession(route)||isToolSession(route)?<LearningActivity id={route}/>:route==='number-builder'?<NumberBuilder/>:route==='factory-build'?<FactoryBuild/>:route==='factory-break'?<FactoryBreak/>:route==='make-ten'?<MakeTen/>:route==='number-jump'?<NumberJump/>:route==='balance-it'?<BalanceIt/>:route==='number-explorer'?<NumberExplorer/>:<Panel><p>{copy.unknownBody}</p><ActionLink href="#/">{copy.back}</ActionLink></Panel>}</Suspense></RouteBoundary>}</div></main>
            {profiles&&<RouteBoundary key={profiles} fallback={<Panel><p role="alert">Learner access could not be opened.</p><button onClick={closePanel}>Close</button></Panel>}><Suspense fallback={<Panel><p role="status">Loading learner access…</p><button onClick={closePanel}>Cancel</button></Panel>}><ProfilePanel validateBackupSession={validateBackupSession} accountSession={accountSession} initialMode={profiles} initialLearner={locked} activeLearner={registered?.access.learnerId??null} onLockLearner={registered?.protected?lockLearner:undefined} notice={locked?navMessage:''} onSelect={choose} onGuest={()=>choose(null)} onClose={closePanel} onAccessChange={checkCurrentScope}/></Suspense></RouteBoundary>}
    <footer className="footer">{copy.brand} · {copy.tagline} · Synthetic practice, not yet approved for instructional release.</footer></LearnerContext.Provider>;
}
