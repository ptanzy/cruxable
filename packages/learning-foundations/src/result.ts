/** Stable machine-readable failures; presentation supplies localized feedback. */
export type Failure = Readonly<{ code: string; path: string }>;
export type Result<T> = Readonly<{ ok: true; value: T }> | Readonly<{ ok: false; error: Failure }>;
export const ok = <T>(value: T): Result<T> => Object.freeze({ ok: true, value });
export const fail = (code: string, path: string): Result<never> => Object.freeze({ ok: false, error: Object.freeze({ code, path }) });
export const integer = (v: unknown, min: number, max: number): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= min && v <= max;
export const id = (v: unknown): v is string => typeof v === 'string' && v.length <= 80 && /^[a-z][a-z0-9-]*(\.[a-z0-9-]+)*$/.test(v);
/** Inspect ordinary data without reading accessor properties. Proxies are not a trust boundary. */
export function record(v: unknown): v is Record<string, unknown> {
    if (v === null || typeof v !== 'object') return false;
    const proto: unknown = Object.getPrototypeOf(v);
    if (proto !== Object.prototype && proto !== null) return false;
    return Reflect.ownKeys(v).every(k => typeof k === 'string' && !['__proto__', 'constructor', 'prototype'].includes(k) && Object.getOwnPropertyDescriptor(v, k)?.enumerable === true && Object.hasOwn(Object.getOwnPropertyDescriptor(v, k) ?? {}, 'value'));
}
export function keys(v: Record<string, unknown>, expected: readonly string[], path: string): Result<true> {
    for (const key of Object.keys(v)) if (!expected.includes(key)) return fail('UNKNOWN_FIELD', `${path}.${key}`);
    for (const key of expected) if (!Object.hasOwn(v, key)) return fail('MISSING_FIELD', `${path}.${key}`);
    return ok(true);
}
