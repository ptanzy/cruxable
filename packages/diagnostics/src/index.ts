/** Fixed allowlist: never forward raw Error objects, URLs, user data or stacks. */
export const codes = ['UNCAUGHT_ERROR','UNHANDLED_REJECTION','RENDER_FAILED','SAVE_FAILED','RESTORE_FAILED','MIGRATION_FAILED','AUTH_FAILED','RESOURCE_FAILED','ROUTE_TIMING','SAVE_TIMING'] as const;
export type Code=typeof codes[number];
type Incident={code:Code;count:number;maxDurationMs?:number};
export class Diagnostics {
  private items=new Map<Code,Incident>();
  private recording=false;
  record(code:Code, duration?:number):void {
    if(this.recording || !codes.includes(code))return;
    this.recording=true;
    try {
      const old=this.items.get(code); const count=Math.min(1000000,(old?.count??0)+1);
      const next:Incident={code,count};
      if(typeof duration==='number'&&Number.isFinite(duration)&&duration>=0)next.maxDurationMs=Math.max(old?.maxDurationMs??0,Math.min(600000,Math.round(duration/10)*10));
      else if(old?.maxDurationMs!==undefined)next.maxDurationMs=old.maxDurationMs;
      this.items.set(code,next);
    } catch { /* best effort */ } finally {this.recording=false;}
  }
  report(){return {schemaVersion:1,incidents:[...this.items.values()].map(i=>({...i}))};}
  clear(){this.items.clear();}
  install(target:Window):()=>void {
    const error=(event:Event)=>this.record(event.target===target?'UNCAUGHT_ERROR':'RESOURCE_FAILED');
    const rejection=()=>this.record('UNHANDLED_REJECTION');
    target.addEventListener('error',error,true);target.addEventListener('unhandledrejection',rejection);
    return ()=>{target.removeEventListener('error',error,true);target.removeEventListener('unhandledrejection',rejection);};
  }
}
