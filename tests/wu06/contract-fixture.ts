import {SyntheticAdultAuth} from '../../packages/identity/src/index';
import {boundedJson,checkProfile,checkSession,checkVersions} from '../../packages/learner-data/src/contracts';
import {makePin,comparePin,recordAttempt,canAttempt} from '../../packages/learner-data/src/pin';
import {Diagnostics} from '../../packages/diagnostics/src/index';
const assert=(v:unknown,m:string)=>{if(!v)throw new Error(m);};
const rejects=(fn:()=>unknown,m:string)=>{try{fn();}catch{return;}throw new Error(m);};
export async function exerciseContracts(){
  let now=1000;
  const auth=new SyntheticAdultAuth('adult-a',()=>now);
  const passed:string[]=[];
  try {
    await auth.signIn();const a=auth.access();assert(a.current(),'current');assert(!a.consumeFresh(),'no fresh token');await auth.reauthenticate();assert(a.consumeFresh()&&!a.consumeFresh(),'one-action reauth');passed.push('fresh authorization is one-use');
    await auth.reauthenticate();now+=300001;assert(!a.consumeFresh(),'expiry');now+=900001;assert(!a.current(),'idle expiry');passed.push('reauth and idle expiry');
    await auth.signIn();const next=auth.access();assert(next.current()&&!a.current(),'generation');auth.signOut();assert(!next.current(),'signout');passed.push('stale access invalidation');
    const p=await makePin('1234',0),q=await makePin('1234',0);assert(JSON.stringify(p.salt)!==JSON.stringify(q.salt),'unique salts');assert(await comparePin('1234',p)&&!await comparePin('0000',p),'verification');assert(!JSON.stringify(p).includes('"1234"'),'no plaintext');passed.push('native Web Crypto PBKDF2 and unique salts');
    let record=p;for(let i=0;i<5;i++)record=recordAttempt(record,false,1000);assert(!canAttempt(record,1000)&&canAttempt(record,2000)&&!canAttempt(record,999),'cooldown');record=recordAttempt(record,true,2000);assert(record.failures===0&&record.blockedUntil===0,'reset');passed.push('PIN cooldown and clock rollback');
    rejects(()=>boundedJson(JSON.parse('{"constructor":{}}')),'unsafe key');rejects(()=>boundedJson({a:'x'.repeat(65536)}),'oversize');rejects(()=>boundedJson({a:Infinity}),'nonfinite');passed.push('bounded JSON validation');
    const profile={id:'learner-test',alias:'Explorer',level:'grade-1' as const,icon:'rocket' as const,created:1,updated:1};checkProfile(profile);rejects(()=>checkProfile({...profile,alias:'\u202Ebad'}),'bidi');rejects(()=>checkProfile({...profile,email:'synthetic@example.invalid'} as typeof profile),'unknown field');passed.push('profile field allowlist');
    const versions={contentId:'crx.math.make-ten.synthetic',contentVersion:1,generatorVersion:1,adapterVersion:1,configVersion:1};checkVersions(versions);rejects(()=>checkVersions({...versions,generatorVersion:0}),'invalid version');checkSession({id:'session-test',learnerId:'learner-test',activity:'make-ten',revision:0,status:'active',versions,snapshot:{fixture:true}});passed.push('versioned session contract');
    const diagnostics=new Diagnostics();for(let i=0;i<1000;i++)diagnostics.record('SAVE_FAILED');diagnostics.record('PRIVATE_SENTINEL' as never);diagnostics.record('SAVE_TIMING',83);assert(!JSON.stringify(diagnostics.report()).includes('PRIVATE_SENTINEL'),'redaction');assert(diagnostics.report().incidents.find(v=>v.code==='SAVE_FAILED')?.count===1000,'aggregation');assert(diagnostics.report().incidents.find(v=>v.code==='SAVE_TIMING')?.maxDurationMs===80,'quantized time');passed.push('allowlisted, bounded diagnostic aggregation');
    return passed;
  } finally {auth.dispose();}
}
