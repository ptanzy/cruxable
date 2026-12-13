import {test,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {criteria,mappings,knowledgeNodes,knowledgeRelations,validateKnowledge,validateMappings} from '../../packages/intelligence-contracts/src/catalog';
import {decodeRequest,strictDecode,validateRequest,validateResponse} from '../../packages/intelligence-contracts/src/wire';
import {describe} from '../../apps/elementary/src/intelligence/describe';
import type {AnalysisResponse} from '../../packages/intelligence-contracts/src/types';
const raw=readFileSync('tests/fixtures/wu07a/request.json');const encoder=new TextEncoder();
const fixture=()=>decodeRequest(raw);
test('12 actual activity modes, 11 criterion labels, valid knowledge graph and no cyclic/advisory propagation',()=>{
 expect(mappings).toHaveLength(12);expect(criteria).toHaveLength(11);expect(new Set(mappings.map(x=>x.activity)).size).toBe(7);expect(validateKnowledge(knowledgeNodes,knowledgeRelations)).toBe(true);expect(validateKnowledge([...knowledgeNodes,knowledgeNodes[0]!],knowledgeRelations)).toBe(false);expect(validateKnowledge(knowledgeNodes,[...knowledgeRelations,{from:'missing',to:criteria[0]!.criterionId,kind:'advisory'}])).toBe(false);
});
test('closed request rejects duplicate escaped keys, noncanonical numbers, unknowns and stale availability',()=>{
 const text=raw.toString();for(const bad of [text.replace('"schema":','"sch\\u0065ma":"other","schema":'),text.replace('"schema":','"Schema":'),text.replace('"schema":','"extra":1,"schema":'),text.replace('"generation": 1','"generation": 1.0'),text.replace('"generation": 1','"generation": 9007199254740992'),text.replace('"availableAt": null','"availableAt": 1800000000000'),text.replace('"generatorVersion": 1','"generatorVersion": 2'),text.replace('"rowRef": "fixture-row-1"','"rowRef": "wrong-row"'),text+'{}','['.repeat(14)+'0'+']'.repeat(14)])expect(()=>decodeRequest(encoder.encode(bad))).toThrow();expect(()=>strictDecode(new Uint8Array([255]))).toThrow();expect(()=>strictDecode(new Uint8Array(65537))).toThrow();
});
test('response binding and support counts checked, no favorable omission or stale result',()=>{
 const r=fixture(),{observations,groups,...binding}=r;
 const response:AnalysisResponse={...binding,status:'ok',findings:observations.map((o,i)=>({criterionId:o.criterionId,status:'incomparable',representation:o.representation,supportClass:i?'recorded-support':'unknown',checkedCount:1,correctCount:i,incorrectCount:1-i,eligibleGroupCount:1,evidenceRefs:[o.rowRef],reasonCodes:['independence-not-assessed','incomparable']}))};
 expect(validateResponse(response,r,r.asOf)).toEqual(response);expect(()=>validateResponse({...response,queryRevision:2},r,r.asOf)).toThrow();expect(()=>validateResponse(response,r,r.expiresAt)).toThrow();expect(()=>validateResponse({...response,findings:response.findings.slice(1)},r,r.asOf)).toThrow();expect(()=>validateResponse({...response,findings:[{...response.findings[0]!,correctCount:1},response.findings[1]!]},r,r.asOf)).toThrow();
 expect(()=>validateRequest({...r,groups:[{...groups[0]!,complete:false}]})).toThrow();
});
test('public description counts checks and opportunities separately; limited slice has no denominator',()=>{
 const r=fixture(),s={status:'available' as const,learnerId:'fixture-learner',criterionId:r.scope.criterionIds[0]!,asOf:r.asOf,generation:'fixture',authorityEpoch:1,coverage:r.coverage,observations:r.observations,groups:r.groups};const output=describe(s);expect(output.opportunities).toBe(1);expect(output.conditions.reduce((n,c)=>n+c.checked,0)).toBe(2);expect(describe({...s,coverage:{...s.coverage,status:'limited'}}).opportunities).toBeNull();
});

test('runtime catalog kinds and mapping identity are checked',()=>{
 expect(validateMappings(mappings)).toBe(true);expect(validateMappings([...mappings,mappings[0]!])).toBe(false);
 expect(validateKnowledge([{...knowledgeNodes[0]!,kind:'invalid'} as unknown as typeof knowledgeNodes[number]],[])).toBe(false);
 expect(validateKnowledge(knowledgeNodes,[{...knowledgeRelations[0]!,kind:'invalid'} as unknown as typeof knowledgeRelations[number]])).toBe(false);
});
test('unknown support stays unknown and empty checks are not submitted responses',()=>{
 const r=fixture(),row=r.observations[0]!,s={status:'available' as const,learnerId:'fixture-learner',criterionId:row.criterionId,asOf:r.asOf,generation:'fixture',authorityEpoch:1,coverage:r.coverage,groups:[{...r.groups[0]!,rowRefs:[row.rowRef]}],observations:[row]};
 const unknown=describe(s);expect(unknown.conditions[0]!.support).toBe('unknown');expect(unknown.conditions[0]!.submitted).toBe(1);
 const clear=describe({...s,observations:[{...row,support:{...row.support,priorCorrectFeedback:false}}]});expect(clear.conditions[0]!.support).toBe('recorded-clear');
 for(const presence of [false,null]){const result=describe({...s,observations:[{...row,responsePresent:presence}]});expect(result.status).toBe('unsupported');expect(result.conditions[0]!.checked).toBe(1);expect(result.conditions[0]!.submitted).toBe(0);}
 const contrary=describe({...s,observations:r.observations,groups:r.groups});expect(contrary.status).toBe('incomparable');
});

test('R03 comparative conclusions require opposing compatible submitted opportunities and consistent reasons',()=>{
 const r0=fixture();const first={...r0.observations[0]!,support:{...r0.observations[0]!.support,recordedAssisted:false,hintExposed:false,priorIncorrectFeedback:false,priorCorrectFeedback:false},novelty:'known-fresh' as const,accessContext:'recorded' as const,responsePresent:true,comparabilityRef:r0.scope.criterionIds[0]!,outcome:'incorrect' as const};
 const second={...first,rowRef:'r03-row-2',sessionRef:'r03-session-2',groupRef:'r03-group-2',taskRef:'r03-task-2',outcome:'correct' as const};
 const r=validateRequest({...r0,observations:[first,second],groups:[{groupRef:first.groupRef,criterionId:first.criterionId,complete:true,rowRefs:[first.rowRef]},{groupRef:second.groupRef,criterionId:second.criterionId,complete:true,rowRefs:[second.rowRef]}]});
 const {observations,groups,...binding}=r;
 const mixed:AnalysisResponse={...binding,status:'ok',findings:[{criterionId:first.criterionId,representation:first.representation,supportClass:'recorded-clear',status:'mixed',checkedCount:2,correctCount:1,incorrectCount:1,eligibleGroupCount:2,evidenceRefs:[first.rowRef,second.rowRef],reasonCodes:['independence-not-assessed','availability-unknown']}]};
 expect(validateResponse(mixed,r,r.asOf)).toEqual(mixed);
 const f=mixed.findings[0]!;
 for(const bad of [{...f,status:'observed'},{...f,status:'incomparable'},{...f,reasonCodes:['independence-not-assessed','incomparable']},{...f,reasonCodes:['independence-not-assessed','no-evidence']},{...f,reasonCodes:['independence-not-assessed','recorded-support']},{...f,eligibleGroupCount:1},{...f,checkedCount:null,correctCount:null,incorrectCount:null,eligibleGroupCount:null,evidenceRefs:[]}])expect(()=>validateResponse({...mixed,findings:[bad]},r,r.asOf)).toThrow();
 for(const change of [{responsePresent:false},{responsePresent:null},{comparabilityRef:null},{novelty:'unknown' as const},{accessContext:'unknown' as const},{support:{...second.support,intrinsicCue:'none' as const}}]){
   const altered=validateRequest({...r,observations:[first,{...second,...change}]});
   expect(()=>validateResponse(mixed,altered,r.asOf)).toThrow();
   const incomparable:AnalysisResponse={...mixed,findings:[{...f,status:'incomparable',reasonCodes:['independence-not-assessed','incomparable']}]};expect(validateResponse(incomparable,altered,r.asOf)).toEqual(incomparable);
 }
 const retry=validateRequest({...r,observations:[first,{...second,groupRef:first.groupRef,sessionRef:first.sessionRef,ordinal:first.ordinal+1}],groups:[{...groups[0]!,rowRefs:[first.rowRef,second.rowRef]}]});expect(()=>validateResponse({...mixed,findings:[{...f,eligibleGroupCount:1}]},retry,r.asOf)).toThrow();
 const single=validateRequest({...r,observations:[first],groups:[groups[0]!]});const observed:AnalysisResponse={...mixed,findings:[{...f,status:'observed',checkedCount:1,correctCount:0,incorrectCount:1,eligibleGroupCount:1,evidenceRefs:[first.rowRef]}]};expect(validateResponse(observed,single,r.asOf)).toEqual(observed);expect(()=>validateResponse({...observed,findings:[{...observed.findings[0]!,status:'mixed'}]},single,r.asOf)).toThrow();
 const absent=validateRequest({...single,observations:[{...first,responsePresent:null}]});expect(()=>validateResponse(observed,absent,r.asOf)).toThrow();expect(validateResponse({...observed,findings:[{...observed.findings[0]!,status:'unsupported'}]},absent,r.asOf)).toBeTruthy();
});
