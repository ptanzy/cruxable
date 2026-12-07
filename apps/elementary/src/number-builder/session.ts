import { createNumberBuilderComposition, syntheticEnvelope, observe } from '@cruxable/learning-foundations/composition';
import type { NumberBuilderAction, CompositionOutcome, CompositionState } from '@cruxable/learning-foundations/composition';
import type { Quantity } from '@cruxable/learning-foundations/quantity';
import type { Activity, Result } from '@cruxable/learning-foundations/runtime';

export type Guide = 'boy' | 'girl';
export type Pose = 'presenting' | 'thinking' | 'thumbs-up' | 'celebrating';
export const defaultChallengeCount = 5;
export function validateChallengeCount(value: unknown): number {
    if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > 20) throw new Error('Challenge count must be an integer from 1 to 20.');
    return value;
}
export function selectGuide(random: number): Guide {
    if (!Number.isFinite(random) || random < 0 || random >= 1) throw new Error('Invalid guide random value');
    return random < .5 ? 'boy' : 'girl';
}
const unwrap = <T>(r: Result<T>): T => { if (!r.ok) throw new Error(`${r.error.code}: ${r.error.path}`); return r.value; };
type Game = Activity<CompositionState, NumberBuilderAction, CompositionOutcome>;
const definition = Object.freeze({ ...syntheticEnvelope, contentId: 'crx.math.number-builder.synthetic', activityId: 'crx.math.number-builder' });
function start(seed: number): Game { return unwrap(unwrap(createNumberBuilderComposition(definition, seed)).dispatch({ type: 'start' })); }
export type AttemptObservation = Readonly<{
    challenge: number; attempt: 'required' | 'alternate'; problemId: string; target: number;
    support: 'running-total'; disposition: 'open' | 'correct' | 'skipped'; assisted: boolean; checks: number; incorrectChecks: number; resets: number;
    quantity: Quantity; observedTotal: number; differentComposition: boolean | null;
}>;
export type ActivityOutcome = Readonly<{ requiredCompleted: number; requiredCount: number }>;
export type Session = Readonly<{
    seed: number; count: number; index: number; guide: Guide; game: Game;
    completed: number; alternate: boolean; alternateUsed: boolean; original: Quantity | null;
    observations: readonly AttemptObservation[]; attempt: AttemptObservation;
    outcome: ActivityOutcome | null; message: string; flavor: string; pose: Pose; phase: 'playing' | 'success' | 'finished';
}>;
const seedAt = (seed: number, index: number) => (seed + Math.imul(index, 2654435761)) >>> 0;
function attempt(game: Game, index: number, alternate: boolean): AttemptObservation {
    const o = observe(game.snapshot.state);
    return Object.freeze({ challenge: index + 1, attempt: alternate ? 'alternate' : 'required', problemId: game.snapshot.state.problem.id, target: o.target,
        support: 'running-total', disposition: 'open', assisted: false, checks: 0, incorrectChecks: 0, resets: 0, quantity: o.quantity, observedTotal: o.total, differentComposition: null });
}
export function createSession(seed: number, count: unknown = defaultChallengeCount, random = Math.random()): Session {
    const n = validateChallengeCount(count), guide = selectGuide(random), game = start(seed);
    return Object.freeze({ seed, count: n, guide, game, index: 0, completed: 0, alternate: false, alternateUsed: false, original: null,
        observations: Object.freeze([]), attempt: attempt(game, 0, false), outcome: null, message: 'Choose tens, fives and ones to make the number.', flavor: 'LET’S GET INTO IT!', pose: 'presenting', phase: 'playing' });
}
export type SessionAction = { type: 'math'; action: NumberBuilderAction } | { type: 'hint' | 'check' | 'alternate' | 'next' | 'skip-alternate' };
const different = (a: Quantity, b: Quantity) => a.ones !== b.ones || a.fives !== b.fives || a.tens !== b.tens;
const frozen = (s: Session, changes: Partial<Session>): Session => Object.freeze({ ...s, ...changes });
const updateAttempt = (s: Session, changes: Partial<AttemptObservation>) => Object.freeze({ ...s.attempt, ...changes });
const errors: Record<string, string> = { INSUFFICIENT_SUPPLY: 'There are not enough pieces for that move.', CAP_EXCEEDED: 'My number can hold up to 120 units.', NO_HISTORY: 'There is no move to undo.' };
function finishOrNext(s: Session): Session {
    if (s.completed === s.count) return frozen(s, { phase: 'finished', pose: 'celebrating', message: `You made all ${s.count} numbers!`, flavor: 'THAT’S A W!', outcome: s.outcome ?? Object.freeze({ requiredCompleted: s.completed, requiredCount: s.count }) });
    const index = s.index + 1, game = start(seedAt(s.seed, index));
    return frozen(s, { index, game, phase: 'playing', alternate: false, alternateUsed: false, original: null, attempt: attempt(game, index, false), message: 'Choose pieces to make the next number.', flavor: 'SKILL MAXXING!', pose: 'presenting' });
}
export function transition(s: Session, action: SessionAction): Session {
    if (s.phase === 'finished') return s;
    if (action.type === 'next' && s.phase === 'success') return finishOrNext(s);
    if (action.type === 'skip-alternate' && s.phase === 'playing' && s.alternate) {
        // An unfinished optional attempt is still evidence, not an outcome.
        return finishOrNext(frozen(s, { observations: Object.freeze([...s.observations, updateAttempt(s, { disposition: 'skipped' })]) }));
    }
    if (action.type === 'alternate' && s.phase === 'success' && !s.alternateUsed) {
        const game = start(seedAt(s.seed, s.index));
        return frozen(s, { game, alternate: true, alternateUsed: true, attempt: attempt(game, s.index, true), phase: 'playing', message: 'Can you make it another way? Try different groups of pieces.', flavor: 'SWITCH IT UP!', pose: 'presenting' });
    }
    if (s.phase !== 'playing') return s;
    const o = observe(s.game.snapshot.state);
    if (action.type === 'hint') {
        const diff = o.target - o.total;
        return frozen(s, { attempt: updateAttempt(s, { assisted: true }), pose: 'thinking', flavor: '', message: diff > 0 ? `You need ${diff} more units in My number.` : diff < 0 ? `Take away ${-diff} units from My number.` : 'Your total matches. Check your number when you are ready.' });
    }
    if (action.type === 'math') {
        // Basic Number Builder permits only composition, not transfers or regrouping.
        const a = action.action;
        if (!a || (a.type !== 'undo' && a.type !== 'reset-piles' && ((a.type !== 'add' && a.type !== 'remove') || a.pile !== 'left'))) return s;
        const r = s.game.dispatch({ type: 'action', action: a });
        if (!r.ok) return frozen(s, { message: errors[r.error.code] ?? 'That move is not available.', flavor: '', pose: 'presenting' });
        const next = observe(r.value.snapshot.state);
        const progress = Math.abs(next.target - next.total) < Math.abs(o.target - o.total) && next.total > 0 && next.total <= next.target;
        const milestone = progress && next.total >= Math.ceil(next.target / 2) && o.total < Math.ceil(next.target / 2);
        return frozen(s, { game: r.value, attempt: updateAttempt(s, { quantity: next.quantity, observedTotal: next.total, resets: s.attempt.resets + (action.action.type === 'reset-piles' ? 1 : 0) }), message: `My number: ${next.total}.`, pose: milestone ? 'thumbs-up' : 'presenting', flavor: milestone ? 'KEEP ON COOKING!' : '' });
    }
    if (action.type !== 'check') return s;
    const r = s.game.dispatch({ type: 'complete' });
    const checked = updateAttempt(s, { disposition: r.ok ? 'correct' : 'open', checks: s.attempt.checks + 1, incorrectChecks: s.attempt.incorrectChecks + (r.ok ? 0 : 1), differentComposition: r.ok && s.alternate && s.original ? different(o.quantity, s.original) : null });
    if (!r.ok) return frozen(s, { attempt: checked, message: o.total < o.target ? `You have ${o.total}. Make ${o.target} by adding more units.` : `You have ${o.total}. Make ${o.target} by taking units away.`, pose: 'thinking', flavor: '' });
    const completed = s.completed + (s.alternate ? 0 : 1);
    const outcome = s.outcome ?? (completed === s.count ? Object.freeze({ requiredCompleted: completed, requiredCount: s.count }) : null);
    return frozen(s, { game: r.value, attempt: checked, observations: Object.freeze([...s.observations, checked]), original: s.alternate ? s.original : o.quantity,
        completed, outcome, phase: 'success', message: `You made ${o.target}!${s.alternate ? checked.differentComposition ? ' That is a different way.' : ' That is the same group of pieces. It is still correct.' : ''}`, flavor: 'LET’S GO!', pose: 'celebrating' });
}
