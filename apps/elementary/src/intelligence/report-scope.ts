/** Inclusive local date/time bounds, with whole-day defaults. Do not silently
 * normalize invalid or nonexistent local wall-clock dates/times. */
export function localBound(date:string,time:string,end:boolean):number|null{
 if(!date){if(time)throw Error('INVALID_DATE_RANGE');return null;}
 const d=/^(\d{4})-(\d{2})-(\d{2})$/.exec(date),t=/^(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?$/.exec(time||(end?'23:59:59.999':'00:00:00.000'));
 if(!d||!t)throw Error('INVALID_DATE_RANGE');
 const [year,month,day]=d.slice(1).map(Number),hour=Number(t[1]),minute=Number(t[2]),second=Number(t[3]??0),ms=Number((t[4]??'').padEnd(3,'0'));
 const value=new Date(`${date}T${t[1]}:${t[2]}:${String(second).padStart(2,'0')}.${String(ms).padStart(3,'0')}`),stamp=value.getTime();
 if(!Number.isSafeInteger(stamp)||stamp<0||value.getFullYear()!==year||value.getMonth()+1!==month||value.getDate()!==day||value.getHours()!==hour||value.getMinutes()!==minute||value.getSeconds()!==second||value.getMilliseconds()!==ms)throw Error('INVALID_DATE_RANGE');return stamp;
}
export const preparationBudgetMs=60000;

export type PreparationStep=Readonly<{status:'working'|'complete'|'limited'|'unavailable';checked:number;total:number|null}>;
export type PreparationResult='complete'|'limited'|'paused'|'canceled';
/** A cooperative foreground invocation limit, independent of the repository's
 * one-second step limit. Return on abort even when a proof ignores its signal;
 * the repository owns transaction rollback and only committed steps persist. */
export async function runForegroundPreparation(controller:AbortController,step:(signal:AbortSignal,first:boolean)=>Promise<PreparationStep>,active:()=>boolean,onProgress:(p:PreparationStep)=>void,budgetMs=preparationBudgetMs):Promise<PreparationResult>{
 const started=performance.now(),signal=controller.signal;let paused=false;
 const pause=()=>{paused=true;controller.abort();};
 const stoppedResult=():PreparationResult=>paused?'paused':'canceled';
 let stop=()=>{};
 const stopped=new Promise<PreparationResult>(resolve=>{stop=()=>resolve(stoppedResult());signal.addEventListener('abort',stop,{once:true});if(signal.aborted)stop();});
 const timer=setTimeout(pause,budgetMs);
 const work=async():Promise<PreparationResult>=>{let first=true;while(active()&&!signal.aborted){
  if(performance.now()-started>=budgetMs){pause();return 'paused';}
  const p=await step(signal,first);first=false;
  if(signal.aborted||!active())return stoppedResult();
  if(performance.now()-started>=budgetMs){pause();return 'paused';}
  if(p.status==='complete')return 'complete';if(p.status!=='working')return 'limited';
  onProgress(p);await new Promise<void>(resolve=>setTimeout(resolve,0));
 }return stoppedResult();};
 try{return await Promise.race([work(),stopped]);}finally{clearTimeout(timer);signal.removeEventListener('abort',stop);}
}
