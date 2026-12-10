import {requireThat} from './contracts';
export type Pin = {version:1; salt:number[]; verifier:number[]; failures:number; blockedUntil:number; lastAttempt:number; revision:number};
const iterations = 600000;
export const validPin = (pin:string) => /^[0-9]{4,6}$/.test(pin);
async function derive(pin:string,salt:Uint8Array):Promise<Uint8Array> {
  requireThat(validPin(pin),'INVALID_PIN');
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt: new Uint8Array(salt),iterations},key,256));
}
export async function makePin(pin:string,revision:number):Promise<Pin> {
  const salt=crypto.getRandomValues(new Uint8Array(16)); const verifier=await derive(pin,salt);
  return {version:1,salt:[...salt],verifier:[...verifier],failures:0,blockedUntil:0,lastAttempt:0,revision};
}
export function checkPinRecord(p:Pin) {
  const bytes=(v:number[],len:number)=>Array.isArray(v)&&v.length===len&&v.every(n=>Number.isInteger(n)&&n>=0&&n<=255);
  requireThat(p.version===1&&bytes(p.salt,16)&&bytes(p.verifier,32)&&Number.isSafeInteger(p.revision)&&p.revision>=0&&Number.isSafeInteger(p.failures)&&p.failures>=0&&p.failures<=20&&Number.isSafeInteger(p.blockedUntil)&&p.blockedUntil>=0&&Number.isSafeInteger(p.lastAttempt)&&p.lastAttempt>=0,'INVALID_PIN_RECORD');
}
export async function comparePin(pin:string,p:Pin):Promise<boolean> {
  checkPinRecord(p); const actual=await derive(pin,Uint8Array.from(p.salt));
  let diff=0; for (let i=0;i<32;i++) diff|=actual[i]!^p.verifier[i]!; return diff===0;
}
export function canAttempt(p:Pin, now:number):boolean {return now>=p.lastAttempt&&now>=p.blockedUntil;}
export function recordAttempt(p:Pin, success:boolean, now:number):Pin {
  const failures=success?0:Math.min(20,p.failures+1);
  return {...p,failures,lastAttempt:now,blockedUntil:failures<5?0:now+Math.min(300000,1000*2**(failures-5)),revision:p.revision+1};
}
