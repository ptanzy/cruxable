import { fail, integer, keys, ok, record } from '../result';
import type { Result } from '../result';
import { MAX_TOTAL, quantity, validateConstraints } from './index';
import type { Constraints, Quantity } from './index';
export type CompositionConfig = Constraints & Readonly<{ minTarget: number; maxTarget: number }>;
export type CompositionProblem = Readonly<{ id: string; target: number; witness: Quantity; seed: number; constraints: Constraints }>;
/** DP predecessor: ascending denomination tie-breaker, at most 121 entries. */
function predecessors(c: CompositionConfig): number[] {
    const prev = Array<number>(c.maxTotal + 1).fill(0); prev[0] = -1;
    for (let n = 1; n <= c.maxTotal; n++) for (const d of c.denominations) {
        if (n >= d && prev[n-d] !== 0) { prev[n] = d; break; }
    }
    return prev;
}
function targets(c: CompositionConfig, prev: readonly number[]): number[] {
    const result: number[] = [];
    for (let n = c.minTarget; n <= c.maxTarget; n++) if (prev[n] !== 0) result.push(n);
    return result;
}
export function validateCompositionConfig(input: unknown): Result<CompositionConfig> {
    if (!record(input)) return fail('INVALID_TYPE', 'config');
    const shape = keys(input, ['minTarget','maxTarget','denominations','maxTotal'], 'config'); if (!shape.ok) return shape;
    const constraints = validateConstraints({ denominations: input.denominations, maxTotal: input.maxTotal });
    if (!constraints.ok) return fail(constraints.error.code, constraints.error.path.replace('constraints', 'config'));
    if (!integer(input.minTarget, 0, MAX_TOTAL) || !integer(input.maxTarget, input.minTarget, constraints.value.maxTotal)) return fail('OUT_OF_RANGE', 'config.targetRange');
    const c = Object.freeze({ ...constraints.value, minTarget: input.minTarget, maxTarget: input.maxTarget });
    if (!targets(c, predecessors(c)).length) return fail('UNSATISFIABLE', 'config.targetRange');
    return ok(c);
}
export function generateComposition(c: CompositionConfig, identity: Readonly<{ contentId: string; contentVersion: number; generatorVersion: 1 }>, seed: unknown): Result<CompositionProblem> {
    if (!integer(seed, 0, 4294967295)) return fail('OUT_OF_RANGE', 'seed');
    const prev = predecessors(c), feasible = targets(c, prev);
    const next = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const target = feasible[next % feasible.length];
    if (target === undefined) return fail('UNSATISFIABLE', 'config.targetRange');
    let remaining = target, ones = 0, fives = 0, tens = 0;
    while (remaining > 0) {
        const d = prev[remaining];
        if (d === 1) ones++; else if (d === 5) fives++; else if (d === 10) tens++; else return fail('UNSATISFIABLE', 'config.targetRange');
        remaining -= d;
    }
    return ok(Object.freeze({ id: JSON.stringify([identity.contentId, identity.contentVersion, identity.generatorVersion, c.minTarget, c.maxTarget, c.maxTotal, c.denominations, seed]), target, witness: quantity(ones, fives, tens), seed, constraints: Object.freeze({ denominations: c.denominations, maxTotal: c.maxTotal }) }));
}
