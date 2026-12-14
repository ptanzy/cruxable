/** Subject-neutral normalized evidence v1. Public data contract only; no protected policy.
 * Authority, catalog eligibility and evaluator provenance must be established upstream.
 * The B3 candidate has no runtime transport or real-learner authorization. */
export const reasoningSchema='crx.intelligence.reasoning.v1' as const;
export const reasoningMaxRows=256,reasoningMaxBytes=65536;
export type ReasoningSupport='controlled'|'reported-clear'|'supported'|'unknown';
export type ReasoningExposure='fresh'|'repeated'|'unknown';
export type ReasoningContrast='affirmative'|'negative'|'none';
export type ReasoningAccess='known'|'unknown';
export type ReasoningObservation={
 id:string;sequence:number;objective:string;aspect:string;representation:string;task:string;family:string;opportunity:string;version:number;demands:string[];
 outcome:'demonstrated'|'difficulty'|'partial'|'missing'|'exposure';support:ReasoningSupport;exposure:ReasoningExposure;purpose:'assessment'|'practice'|'teaching'|'exploration';
 response:string;contrast:ReasoningContrast;access:ReasoningAccess;comparison:string;
};
export type ReasoningAssessment={id:string;objective:string;aspects:string[];representation:string;demands:string[];format:string;available:boolean;support:ReasoningSupport;access:ReasoningAccess;version:number;items:{task:string;family:string;contrast:ReasoningContrast;exposure:ReasoningExposure}[]};
export type ReasoningRequest={schema:typeof reasoningSchema;coverage:'complete'|'limited';objectives:string[];observations:ReasoningObservation[];catalog:ReasoningAssessment[]};
/** Output data shapes only. The protected evaluator owns interpretation and policy. */
export type ReasoningFinding={objective:string;aspect:string;representation:string;condition:'controlled'|'recorded'|'supported'|'missing'|'exposure';status:'demonstrated'|'difficulty'|'partial'|'mixed'|'incomparable'|'insufficient'|'exposure-only';evidence:string[]};
export type ReasoningHypothesis={status:'plausible'|'weakened';supporting:string[];contrary:string[]};
export type ReasoningRequirement={objective:string;aspects:string[];representation:string;excludeDemands:string[];format:string;minItems:number;contrast:boolean;support:'controlled';access:'known';freshness:'fresh';evidence:string[];reason:string};
export type ReasoningDecision={status:'matched'|'unmet';assessments:string[]};
export type ReasoningChange={objective:string;aspect:string;representation:string;comparison:string;status:'later-success'|'later-difficulty';earlier:string;later:string};
export type ReasoningResult={schema:typeof reasoningSchema;status:'ok'|'limited'|'insufficient';findings:Record<string,ReasoningFinding>;hypotheses:Record<string,ReasoningHypothesis>;requirements:Record<string,ReasoningRequirement>;decisions:Record<string,ReasoningDecision>;dispositions:Record<string,'investigate'|'insufficient-evidence'|'resolve-access-or-defer'|'no-immediate-investigation'>;changes:ReasoningChange[];limitations:string[]};

/** R06 explicit event/evaluation contract. Fictional engineering input only.
 * No authenticated producer, actual learner projection, persistence or runtime transport.
 * Do not fabricate attempt lineage from v1. All references and sequence streams are scoped
 * to the supplied fictional snapshot and validated by the protected boundary. */
export const reasoningProvenanceSchema='crx.intelligence.reasoning.provenance.v2' as const;
export type ReasoningEncounter={id:string;sequence:number;task:string;version:number;family:string;representation:string;purpose:ReasoningObservation['purpose'];exposure:ReasoningExposure};
export type ReasoningResponseEvent={id:string;opportunity:string;sequence:number;kind:'submitted'|'no-response';support:ReasoningSupport;access:ReasoningAccess};
export type ReasoningFeedbackEvent={id:string;opportunity:string;sequence:number;afterAttempt:string;kind:'hint'|'feedback'|'instruction'|'unknown'};
export type ReasoningCriterionEvaluation={id:string;evaluationId:string;opportunity:string;attempt:string;evaluationSequence:number;ingestionSequence:number;supersedes:string;rubric:string;rubricVersion:number;objective:string;aspect:string;demands:string[];comparison:string;contrast:ReasoningContrast;outcome:ReasoningObservation['outcome'];response:string;support:ReasoningSupport;access:ReasoningAccess};
export type ReasoningProvenanceRequest={schema:typeof reasoningProvenanceSchema;origin:'fictional';coverage:ReasoningRequest['coverage'];objectives:string[];encounters:ReasoningEncounter[];attempts:ReasoningResponseEvent[];feedback:ReasoningFeedbackEvent[];evaluations:ReasoningCriterionEvaluation[];catalog:ReasoningAssessment[]};
export type ReasoningProvenanceFinding=Omit<ReasoningFinding,'condition'>&{condition:ReasoningFinding['condition']|'superseded'};
export type ReasoningProvenanceResult=Omit<ReasoningResult,'schema'|'findings'>&{schema:typeof reasoningProvenanceSchema;findings:Record<string,ReasoningProvenanceFinding>};
