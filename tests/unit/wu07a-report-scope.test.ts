import {test,expect} from 'vitest';
import {localBound,preparationBudgetMs,runForegroundPreparation} from '../../apps/elementary/src/intelligence/report-scope';
import type {PreparationStep} from '../../apps/elementary/src/intelligence/report-scope';

test('local report endpoints are inclusive to milliseconds, and whole-day defaults remain',()=>{
 const date='2026-06-15';
 expect(localBound(date,'',false)).toBe(new Date(`${date}T00:00:00.000`).getTime());
 expect(localBound(date,'',true)).toBe(new Date(`${date}T23:59:59.999`).getTime());
 expect(localBound(date,'12:34:56.789',true)).toBe(new Date(`${date}T12:34:56.789`).getTime());
 expect(localBound(date,'12:34:56.789',false)).toBe(localBound(date,'12:34:56.789',true));
 expect(localBound('','',false)).toBeNull();
 for(const [d,t] of [['','12:00'],['2026-02-30','12:00'],[date,'24:00'],[date,'12:60'],[date,'12:00:61']])expect(()=>localBound(d!,t!,false)).toThrow('INVALID_DATE_RANGE');
});

test('invocation-wide preparation timeout aborts unfinished step, retains completed progress and ignores late completion',async()=>{
 expect(preparationBudgetMs).toBe(60000);
 const controller=new AbortController();let release!:(v:PreparationStep)=>void;let calls=0;const progress:number[]=[];
 const pending=new Promise<PreparationStep>(resolve=>release=resolve);
 const result=await runForegroundPreparation(controller,async(signal,first)=>{expect(signal).toBe(controller.signal);calls++;expect(first).toBe(calls===1);if(first)return {status:'working',checked:1,total:2};return pending;},()=>true,p=>progress.push(p.checked),25);
 expect(result).toBe('paused');expect(controller.signal.aborted).toBe(true);expect(calls).toBe(2);expect(progress).toEqual([1]);
 release({status:'complete',checked:2,total:2});await Promise.resolve();await Promise.resolve();expect(progress).toEqual([1]);
 const resumed=await runForegroundPreparation(new AbortController(),async()=>({status:'complete',checked:2,total:2}),()=>true,()=>{},1000);expect(resumed).toBe('complete');
});

test('external cancellation is not presented as timeout or completion',async()=>{
 const controller=new AbortController();let release!:(v:PreparationStep)=>void;const pending=new Promise<PreparationStep>(resolve=>release=resolve);let calls=0;
 const run=runForegroundPreparation(controller,()=>{calls++;return pending;},()=>true,()=>{throw Error('unexpected progress');},1000);
 controller.abort();expect(await run).toBe('canceled');expect(calls).toBe(1);release({status:'complete',checked:1,total:1});
});
