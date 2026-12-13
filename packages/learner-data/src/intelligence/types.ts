import type {Coverage,Observation,Opportunity} from '../../../intelligence-contracts/src/types';
export type IntelligenceQuery=Readonly<{learnerId:string;criterionId:string;fromCreated:number|null;toCreated:number|null;maxRows:number;maxBytes:number}>;
export type IntelligenceSnapshot=Readonly<{status:'available'|'unavailable';learnerId:string;criterionId:string;asOf:number;generation:string|null;authorityEpoch:number|null;coverage:Coverage;observations:readonly Observation[];groups:readonly Opportunity[]}>;

export const deadlineMs=1000;
export function emptySnapshot(q:IntelligenceQuery,reason:Coverage['reasons'][number],visited=0,asOf=Date.now(),generation:string|null=null,authorityEpoch:number|null=null):IntelligenceSnapshot{
 return {status:reason==='authority-change'?'unavailable':'available',learnerId:q.learnerId,criterionId:q.criterionId,asOf,generation,authorityEpoch,coverage:{status:'limited',visited,omitted:null,unsupported:null,invalid:null,reasons:[reason]},observations:[],groups:[]};
}

export type CertificationProgress=Readonly<{status:'working'|'complete'|'limited'|'unavailable';checked:number;total:number|null}>;
