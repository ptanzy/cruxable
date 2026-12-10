import {shape,array,matches} from './recovery-json';
import {validateQuantity,quantity} from '../domain/index';
import { keys, record } from '../result';
import { advance, createHistory, emptyPiles, equalsTarget, total, undo, reset } from '../domain/index';
import type { History, QuantityAction } from '../domain/index';
import { generateComposition, validateCompositionConfig } from '../domain/composition';
import type { CompositionConfig, CompositionProblem } from '../domain/composition';
import { createSkillCatalog, skills, validateEnvelope } from '../content/index';
import type { Envelope } from '../content/index';
import { createActivity, createRegistry, fail, ok } from '../runtime/index';
import type { ActivityDescriptor, KindDescriptor, Registry, Result } from '../runtime/index';
export type { CompositionConfig, CompositionProblem } from '../domain/composition';
export const compositionKind: KindDescriptor<CompositionConfig> = Object.freeze({ kind: 'math.quantity-composition', schemaVersion: 1, validate: validateCompositionConfig });
export const syntheticEnvelope = Object.freeze({ schemaVersion: 1, contentId: 'crx.math.composition.fixture', contentVersion: 1, activityId: 'crx.math.composition', kind: compositionKind.kind, generatorVersion: 1, locale: 'en-US', skillIds: Object.freeze(['math.number.compose']), provenance: Object.freeze({ origin: 'original-cruxable', reviewStatus: 'synthetic-only' }), instructionKey: 'math.compose.target', feedbackKey: 'math.compose.feedback', config: Object.freeze({ minTarget: 0, maxTarget: 20, denominations: Object.freeze([1,5,10]), maxTotal: 120 }) });
export function validateComposition(input: unknown): Result<Envelope<CompositionConfig>> {
    const registry = createRegistry([compositionKind]); if (!registry.ok) return registry;
    const catalog = createSkillCatalog(skills); if (!catalog.ok) return catalog;
    return validateEnvelope(input, registry.value, compositionKind, { generatorVersion: 1, locales: ['en-US'], instructionKeys: ['math.compose.target'], feedbackKeys: ['math.compose.feedback'], skillCatalog: catalog.value });
}
export function generateProblem(envelope: Envelope<CompositionConfig>, seed: unknown): Result<CompositionProblem> {
    if (envelope.generatorVersion !== 1) return fail('UNSUPPORTED_VERSION', 'generatorVersion');
    return generateComposition(envelope.config, { contentId: envelope.contentId, contentVersion: envelope.contentVersion, generatorVersion: 1 }, seed);
}
export type CompositionState = Readonly<{ definition: Envelope<CompositionConfig>; problem: CompositionProblem; history: History }>;
export type CompositionAction = QuantityAction | Readonly<{ type: 'undo' }>;
export type NumberBuilderAction = CompositionAction | Readonly<{ type: 'reset-piles' }>;
export type CompositionOutcome = Readonly<{ problemId: string; target: number; observedTotal: number }>;
export function observe(state: CompositionState) {
    const q = state.history.current.left;
    return Object.freeze({ quantity: q, total: total(q), target: state.problem.target, matchesTarget: equalsTarget(q, state.problem.target) });
}
/** Synthetic proof adapter. No public game, score, event pipeline or persistence. */
export function createComposition(input: unknown, seed: unknown) { return createAdapter<CompositionAction>(input, seed, false); }
/** Production two-pile composition. The synthetic adapter remains one-pile. */
export function createNumberBuilderComposition(input: unknown, seed: unknown, recovery?:unknown) { return createAdapter<NumberBuilderAction>(input, seed, true, recovery); }
function createAdapter<A extends NumberBuilderAction>(input: unknown, seed: unknown, twoPiles: boolean,recovery?:unknown) {
    const content = validateComposition(input); if (!content.ok) return content;
    const generated = generateProblem(content.value, seed); if (!generated.ok) return generated;
    const problem = generated.value, definition = content.value;
    const descriptor: ActivityDescriptor<CompositionConfig, CompositionState, A, CompositionOutcome> = Object.freeze({
        ...compositionKind,
        initial() {
            const h = createHistory(emptyPiles(), problem.constraints);
            return h.ok ? ok(Object.freeze({ definition, problem, history: h.value })) : h;
        },
        restore(initial:CompositionState,value:unknown) { return twoPiles?restoreComposition(initial,value):fail('INVALID_SNAPSHOT','snapshot'); },
        step(state: CompositionState, action: A) {
            // Composition uses one open pile. Transfers belong to independent kernel proof.
            if (!record(action)) return fail('INVALID_TYPE', 'action');
            if (action.type === 'undo' || action.type === 'reset-piles') { const shape = keys(action, ['type'], 'action'); if (!shape.ok) return shape; }
            if (!twoPiles && (action.type === 'reset-piles' || (action.type !== 'undo' && (action.type === 'transfer' || !('pile' in action) || action.pile !== 'left')))) return fail('UNSUPPORTED_ACTION', 'action');
            const h = action.type === 'undo' ? undo(state.history) : action.type === 'reset-piles' ? ok(reset(state.history)) : advance(state.history, action, problem.constraints);
            return h.ok ? ok(Object.freeze({ definition, problem, history: h.value })) : h;
        },
        complete(state: CompositionState) {
            const observation = observe(state);
            return observation.matchesTarget ? ok(Object.freeze({ problemId: problem.id, target: observation.target, observedTotal: observation.total })) : fail('OBJECTIVE_NOT_MET', 'state');
        }
    });
    const registry: Result<Registry> = createRegistry([descriptor]); if (!registry.ok) return registry;
    return createActivity(registry.value, descriptor, content.value.config,recovery);
}

/** WU06 basic Number Builder uses one editable pile; restore only its permitted moves. */
export function encodeNumberBuilderRecovery(s:CompositionState){return {version:1,problem:s.problem,current:s.history.current.left,previous:s.history.previous.map(x=>x.left)};}
function restoreComposition(initial:CompositionState,v:unknown):Result<CompositionState>{
    const invalid=()=>fail('INVALID_SNAPSHOT','snapshot');
    if(!shape(v,['version','problem','current','previous'])||v.version!==1||!matches(v.problem,initial.problem)||!array(v.previous,120))return invalid();
    const current=validateQuantity(v.current,initial.problem.constraints);if(!current.ok)return invalid();
    const previous=[];for(const value of v.previous){const q=validateQuantity(value,initial.problem.constraints);if(!q.ok)return invalid();previous.push(q.value);}
    const sequence=[...previous,current.value];for(let i=1;i<sequence.length;i++){const a=sequence[i-1]!,b=sequence[i]!;if(([a.ones!==b.ones,a.fives!==b.fives,a.tens!==b.tens].filter(Boolean).length)!==1)return invalid();}
    const piles=(left:ReturnType<typeof quantity>)=>Object.freeze({left,right:quantity()});
    return ok(Object.freeze({...initial,history:Object.freeze({initial:initial.history.initial,current:piles(current.value),previous:Object.freeze(previous.map(piles))})}));
}
