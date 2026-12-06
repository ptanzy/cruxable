import { fail, ok, record } from '../result';
import type { Result } from '../result';
const LIMIT = 16 * 1024;
const encoder = new TextEncoder();
/** Bound and copy plain data; no accessors are read. Use JSON text at untrusted boundaries. */
export function plainJson(input: unknown): Result<unknown> {
    let value = input;
    if (typeof value === 'string') {
        if (value.length > LIMIT || encoder.encode(value).length > LIMIT) return fail('LIMIT_EXCEEDED', '$');
        try { value = JSON.parse(value) as unknown; } catch { return fail('MALFORMED_JSON', '$'); }
    }
    let budget = LIMIT;
    const ancestors = new Set<object>();
    function visit(v: unknown, depth: number, path: string): Result<unknown> {
        if (depth > 8 || --budget < 0) return fail('LIMIT_EXCEEDED', path);
        if (typeof v === 'string') {
            if (v.length > 256 || (budget -= encoder.encode(JSON.stringify(v)).length) < 0) return fail('LIMIT_EXCEEDED', path);
            return ok(v);
        }
        if (v === null || typeof v === 'boolean') return ok(v);
        if (typeof v === 'number') return Number.isFinite(v) ? ok(v) : fail('INVALID_TYPE', path);
        if (typeof v !== 'object') return fail('INVALID_TYPE', path);
        if (ancestors.has(v)) return fail('INVALID_TYPE', path);
        ancestors.add(v);
        try {
            if (Array.isArray(v)) {
                if (Object.getPrototypeOf(v) !== Array.prototype || v.length > 32 || Reflect.ownKeys(v).length !== v.length + 1) return fail('LIMIT_EXCEEDED', path);
                const out: unknown[] = [];
                for (let i = 0; i < v.length; i++) {
                    const d = Object.getOwnPropertyDescriptor(v, String(i));
                    if (!d?.enumerable || !Object.hasOwn(d, 'value')) return fail('INVALID_TYPE', `${path}.${i}`);
                    const r = visit(d.value, depth+1, `${path}.${i}`); if (!r.ok) return r;
                    out.push(r.value);
                }
                return ok(Object.freeze(out));
            }
            if (!record(v)) return fail('INVALID_TYPE', path);
            const own = Object.keys(v);
            if (own.length > 32) return fail('LIMIT_EXCEEDED', path);
            const out: Record<string, unknown> = {};
            for (const k of own) {
                if (k.length > 80 || (budget -= encoder.encode(JSON.stringify(k)).length) < 0) return fail('LIMIT_EXCEEDED', path);
                const r = visit(v[k], depth+1, `${path}.${k}`); if (!r.ok) return r;
                out[k] = r.value;
            }
            return ok(Object.freeze(out));
        } finally { ancestors.delete(v); }
    }
    try {
        const result = visit(value, 0, '$');
        if (!result.ok) return result;
        // Exact serialized bound for programmatic data, after bounded safe copying.
        if (encoder.encode(JSON.stringify(result.value)).length > LIMIT) return fail('LIMIT_EXCEEDED', '$');
        return result;
    } catch { return fail('INVALID_TYPE', '$'); }
}
