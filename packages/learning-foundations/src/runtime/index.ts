import { fail, id, integer, keys, ok, record } from '../result';
import type { Result } from '../result';
export { ok, fail } from '../result';
export type { Result, Failure } from '../result';
/** Registered handlers are trusted code, never deserialized from content. */
export interface KindDescriptor<C> {
    readonly kind: string;
    readonly schemaVersion: number;
    validate(input: unknown): Result<C>;
}
export interface ActivityDescriptor<C, S, A, O> extends KindDescriptor<C> {
    initial(config: C): Result<S>;
    step(state: S, action: A): Result<S>;
    complete(state: S): Result<O>;
}
export interface Registry {
    resolve(kind: unknown, version: unknown): Result<Readonly<{ kind: string; schemaVersion: number }>>;
    validate<C>(descriptor: KindDescriptor<C>, kind: unknown, version: unknown, config: unknown): Result<C>;
}
export function createRegistry(descriptors: readonly KindDescriptor<unknown>[]): Result<Registry> {
    const kinds = new Map<string, Readonly<{ version: number; descriptor: KindDescriptor<unknown>; validate: (input: unknown) => Result<unknown> }>>();
    for (const descriptor of descriptors) {
        if (!id(descriptor.kind) || !integer(descriptor.schemaVersion, 1, 2147483647)) return fail('INVALID_DESCRIPTOR', 'registry');
        if (kinds.has(descriptor.kind)) return fail('DUPLICATE_ID', 'registry.kind');
        kinds.set(descriptor.kind, Object.freeze({ version: descriptor.schemaVersion, descriptor, validate: descriptor.validate }));
    }
    const resolve = (kind: unknown, version: unknown): Result<Readonly<{ kind: string; schemaVersion: number }>> => {
        if (typeof kind !== 'string' || !kinds.has(kind)) return fail('UNKNOWN_KIND', 'kind');
        const entry = kinds.get(kind)!;
        return version === entry.version ? ok(Object.freeze({ kind, schemaVersion: entry.version })) : fail('UNSUPPORTED_VERSION', 'schemaVersion');
    };
    return ok(Object.freeze({ resolve, validate<C>(descriptor: KindDescriptor<C>, kind: unknown, version: unknown, config: unknown): Result<C> {
        const r = resolve(kind, version); if (!r.ok) return r;
        const entry = kinds.get(r.value.kind);
        if (entry?.descriptor !== descriptor || entry.validate !== descriptor.validate) return fail('DESCRIPTOR_MISMATCH', 'kind');
        return descriptor.validate(config);
    } }));
}
export type Phase = 'ready' | 'active' | 'suspended' | 'completed';
export type Snapshot<S, O> = Readonly<{ phase: 'ready' | 'active' | 'suspended'; state: S } | { phase: 'completed'; state: S; outcome: O }>;
export type Command<A> = Readonly<{ type: 'start' | 'suspend' | 'resume' | 'complete' | 'reset' } | { type: 'action'; action: A }>;
/** State and outcome ownership: trusted descriptors return immutable values and pure transitions. */
export interface Activity<S, A, O> {
    readonly snapshot: Snapshot<S,O>;
    dispatch(command: Command<A>): Result<Activity<S,A,O>>;
}
export function createActivity<C,S,A,O>(registry: Registry, descriptor: ActivityDescriptor<C,S,A,O>, input: unknown): Result<Activity<S,A,O>> {
    const validated = registry.validate(descriptor, descriptor.kind, descriptor.schemaVersion, input); if (!validated.ok) return validated;
    const initial = descriptor.initial(validated.value);
    const step = descriptor.step.bind(descriptor), complete = descriptor.complete.bind(descriptor); if (!initial.ok) return initial;
    function make(snapshot: Snapshot<S,O>): Activity<S,A,O> {
        const frozen = Object.freeze(snapshot);
        return Object.freeze({ snapshot: frozen, dispatch(command: Command<A>): Result<Activity<S,A,O>> {
            if (!record(command)) return fail('INVALID_TYPE', 'command');
            const shape = keys(command, command.type === 'action' ? ['type','action'] : ['type'], 'command');
            if (!shape.ok) return shape;
            const { phase, state } = frozen;
            const transition = (next: Snapshot<S,O>) => ok(make(next));
            switch (command.type) {
                case 'reset': return transition({ phase: 'ready', state: initialState });
                case 'start': if (phase === 'ready') return transition({ phase: 'active', state }); break;
                case 'suspend': if (phase === 'active') return transition({ phase: 'suspended', state }); break;
                case 'resume': if (phase === 'suspended') return transition({ phase: 'active', state }); break;
                case 'action': if (phase === 'active') {
                    const stepped = step(state, command.action);
                    return stepped.ok ? transition({ phase: 'active', state: stepped.value }) : stepped;
                } break;
                case 'complete': if (phase === 'completed') return fail('ALREADY_COMPLETED', 'command.type');
                    if (phase === 'active') {
                        const outcome = complete(state);
                        return outcome.ok ? transition({ phase: 'completed', state, outcome: outcome.value }) : outcome;
                    } break;
            }
            return fail('INVALID_TRANSITION', 'command.type');
        } });
    }
    const initialState = initial.value;
    return ok(make({ phase: 'ready', state: initialState }));
}
