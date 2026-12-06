import { fail, integer, keys, ok, record } from '../result';
import type { Result } from '../result';
export type { Result, Failure } from '../result';
export type Denomination = 1 | 5 | 10;
export type Quantity = Readonly<{ ones: number; fives: number; tens: number }>;
export type Piles = Readonly<{ left: Quantity; right: Quantity }>;
export type Pile = keyof Piles;
export type Constraints = Readonly<{ denominations: readonly Denomination[]; maxTotal: number }>;
export const MAX_TOTAL = 120;
const denominations = [1, 5, 10] as const;
const fields = ['ones', 'fives', 'tens'] as const;
const field = (d: Denomination): keyof Quantity => d === 1 ? 'ones' : d === 5 ? 'fives' : 'tens';
export const isDenomination = (d: unknown): d is Denomination => d === 1 || d === 5 || d === 10;
export const quantity = (ones = 0, fives = 0, tens = 0): Quantity => Object.freeze({ ones, fives, tens });
export const total = (q: Quantity): number => q.ones + 5 * q.fives + 10 * q.tens;
export const decimal = (q: Quantity) => Object.freeze({ hundreds: Math.floor(total(q) / 100), tens: Math.floor(total(q) / 10) % 10, ones: total(q) % 10, tensCount: Math.floor(total(q) / 10) });
export const emptyPiles = (): Piles => Object.freeze({ left: quantity(), right: quantity() });
export function validateConstraints(input: unknown): Result<Constraints> {
    if (!record(input)) return fail('INVALID_TYPE', 'constraints');
    const shape = keys(input, ['denominations', 'maxTotal'], 'constraints'); if (!shape.ok) return shape;
    const ds = input.denominations;
    if (!Array.isArray(ds) || ds.length < 1 || ds.length > 3 || Object.getPrototypeOf(ds) !== Array.prototype || Reflect.ownKeys(ds).length !== ds.length + 1) return fail('INVALID_DENOMINATIONS', 'constraints.denominations');
    const sorted: Denomination[] = [];
    for (let i = 0; i < ds.length; i++) {
        const desc = Object.getOwnPropertyDescriptor(ds, String(i));
        const d: unknown = desc?.enumerable && Object.hasOwn(desc, 'value') ? desc.value : undefined;
        if (!isDenomination(d)) return fail('INVALID_DENOMINATION', `constraints.denominations.${i}`);
        if (sorted.includes(d)) return fail('DUPLICATE_ID', `constraints.denominations.${i}`);
        sorted.push(d);
    }
    if (!integer(input.maxTotal, 0, MAX_TOTAL)) return fail('OUT_OF_RANGE', 'constraints.maxTotal');
    return ok(Object.freeze({ denominations: Object.freeze(sorted.sort((a,b) => a-b)), maxTotal: input.maxTotal }));
}
export function validateQuantity(input: unknown, c: Constraints, path = 'quantity'): Result<Quantity> {
    if (!record(input)) return fail('INVALID_TYPE', path);
    const shape = keys(input, fields, path); if (!shape.ok) return shape;
    const { ones, fives, tens } = input;
    if (!integer(ones, 0, MAX_TOTAL) || !integer(fives, 0, MAX_TOTAL) || !integer(tens, 0, MAX_TOTAL)) return fail('INVALID_COUNT', path);
    const q = quantity(ones, fives, tens);
    if (total(q) > c.maxTotal) return fail('CAP_EXCEEDED', path);
    for (const d of denominations) if (q[field(d)] && !c.denominations.includes(d)) return fail('FORBIDDEN_DENOMINATION', `${path}.${field(d)}`);
    return ok(q);
}
/** Checked total at an unknown-input boundary. `total`/`decimal` take validated quantities. */
export function checkedTotal(input: unknown, constraints: unknown): Result<number> {
    const c = validateConstraints(constraints); if (!c.ok) return c;
    const q = validateQuantity(input, c.value); return q.ok ? ok(total(q.value)) : q;
}
export function validatePiles(input: unknown, c: Constraints): Result<Piles> {
    if (!record(input)) return fail('INVALID_TYPE', 'piles');
    const shape = keys(input, ['left', 'right'], 'piles'); if (!shape.ok) return shape;
    const l = validateQuantity(input.left, c, 'piles.left'); if (!l.ok) return l;
    const r = validateQuantity(input.right, c, 'piles.right'); if (!r.ok) return r;
    if (total(l.value) + total(r.value) > c.maxTotal) return fail('CAP_EXCEEDED', 'piles');
    return ok(Object.freeze({ left: l.value, right: r.value }));
}
export const recipes = Object.freeze({
    'ones-to-five': [1, 5, 5, 1] as const, 'five-to-ones': [5, 1, 1, 5] as const,
    'fives-to-ten': [5, 2, 10, 1] as const, 'ten-to-fives': [10, 1, 5, 2] as const,
    'ones-to-ten': [1, 10, 10, 1] as const, 'ten-to-ones': [10, 1, 1, 10] as const
});
// Prevent mutation of nested public recipe arrays.
for (const recipe of Object.values(recipes)) Object.freeze(recipe);
export type Recipe = keyof typeof recipes;
export type QuantityAction = Readonly<{ type: 'add' | 'remove'; pile: Pile; denomination: Denomination; count: number } | { type: 'transfer'; from: Pile; to: Pile; denomination: Denomination; count: number } | { type: 'exchange'; pile: Pile; recipe: Recipe }>;
const isPile = (v: unknown): v is Pile => v === 'left' || v === 'right';
const change = (q: Quantity, d: Denomination, delta: number): Quantity => Object.freeze({ ...q, [field(d)]: q[field(d)] + delta });
export function applyQuantityAction(state: unknown, action: unknown, constraints: unknown): Result<Piles> {
    const c = validateConstraints(constraints); if (!c.ok) return c;
    const s = validatePiles(state, c.value); if (!s.ok) return s;
    if (!record(action)) return fail('INVALID_TYPE', 'action');
    const a = action;
    let next: Piles;
    if (a.type === 'exchange') {
        const shape = keys(a, ['type','pile','recipe'], 'action'); if (!shape.ok) return shape;
        if (!isPile(a.pile)) return fail('INVALID_PILE', 'action.pile');
        if (typeof a.recipe !== 'string' || !Object.hasOwn(recipes, a.recipe)) return fail('UNKNOWN_RECIPE', 'action.recipe');
        const [from, n, to, m] = recipes[a.recipe as Recipe];
        if (!c.value.denominations.includes(from) || !c.value.denominations.includes(to)) return fail('FORBIDDEN_DENOMINATION', 'action.recipe');
        const q = s.value[a.pile];
        if (q[field(from)] < n) return fail('INSUFFICIENT_SUPPLY', 'action.recipe');
        next = { ...s.value, [a.pile]: change(change(q, from, -n), to, m) };
    } else if (a.type === 'add' || a.type === 'remove' || a.type === 'transfer') {
        const transfer = a.type === 'transfer';
        const shape = keys(a, transfer ? ['type','from','to','denomination','count'] : ['type','pile','denomination','count'], 'action'); if (!shape.ok) return shape;
        if (!isDenomination(a.denomination) || !c.value.denominations.includes(a.denomination)) return fail('FORBIDDEN_DENOMINATION', 'action.denomination');
        if (!integer(a.count, 1, MAX_TOTAL)) return fail('INVALID_COUNT', 'action.count');
        const d = a.denomination, count = a.count;
        if (transfer) {
            if (!isPile(a.from) || !isPile(a.to) || a.from === a.to) return fail('INVALID_PILE', 'action.from');
            if (s.value[a.from][field(d)] < count) return fail('INSUFFICIENT_SUPPLY', 'action.count');
            next = { ...s.value, [a.from]: change(s.value[a.from], d, -count), [a.to]: change(s.value[a.to], d, count) };
        } else {
            if (!isPile(a.pile)) return fail('INVALID_PILE', 'action.pile');
            if (a.type === 'add' && total(s.value.left) + total(s.value.right) + d * count > c.value.maxTotal) return fail('CAP_EXCEEDED', 'piles');
            if (a.type === 'remove' && s.value[a.pile][field(d)] < count) return fail('INSUFFICIENT_SUPPLY', 'action.count');
            next = { ...s.value, [a.pile]: change(s.value[a.pile], d, a.type === 'add' ? count : -count) };
        }
    } else return fail('UNKNOWN_ACTION', 'action.type');
    return validatePiles(next, c.value);
}
export type History = Readonly<{ initial: Piles; current: Piles; previous: readonly Piles[] }>;
export function createHistory(initial: unknown, constraints: unknown): Result<History> {
    const c = validateConstraints(constraints); if (!c.ok) return c;
    const s = validatePiles(initial, c.value); if (!s.ok) return s;
    return ok(Object.freeze({ initial: s.value, current: s.value, previous: Object.freeze([]) }));
}
export function advance(h: History, action: unknown, constraints: Constraints): Result<History> {
    const r = applyQuantityAction(h.current, action, constraints); if (!r.ok) return r;
    return ok(Object.freeze({ initial: h.initial, current: r.value, previous: Object.freeze([...h.previous.slice(-119), h.current]) }));
}
export function undo(h: History): Result<History> {
    const current = h.previous.at(-1); if (!current) return fail('NO_HISTORY', 'history');
    return ok(Object.freeze({ initial: h.initial, current, previous: Object.freeze(h.previous.slice(0, -1)) }));
}
export const reset = (h: History): History => Object.freeze({ initial: h.initial, current: h.initial, previous: Object.freeze([]) });
export const equalsTarget = (q: Quantity, target: number): boolean => total(q) === target;
