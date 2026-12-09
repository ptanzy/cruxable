import { fail, id, integer, keys, ok, record } from '../result';
import type { Result } from '../result';
import type { KindDescriptor, Registry } from '../runtime/index';
import { plainJson } from './json';
export { createSkillCatalog, skills, factorySkills, adventureSkills } from './skills';
export type { Skill } from './skills';
export { plainJson } from './json';
/** Shared fixture envelope; kind-specific config and text/locale policy are injected. */
export type Envelope<C> = Readonly<{ schemaVersion: number; contentId: string; contentVersion: number; activityId: string; kind: string; generatorVersion: number; locale: string; skillIds: readonly string[]; provenance: Readonly<{ origin: string; reviewStatus: string }>; instructionKey: string; feedbackKey: string; config: C }>;
export interface EnvelopePolicy {
    readonly generatorVersion: number;
    readonly locales: readonly string[];
    readonly instructionKeys: readonly string[];
    readonly feedbackKeys: readonly string[];
    readonly skillCatalog: Readonly<{ has(skillId: string): boolean }>;
}
const fields = ['schemaVersion','contentId','contentVersion','activityId','kind','generatorVersion','locale','skillIds','provenance','instructionKey','feedbackKey','config'] as const;
export function validateEnvelope<C>(input: unknown, registry: Registry, descriptor: KindDescriptor<C>, policy: EnvelopePolicy): Result<Envelope<C>> {
    const parsed = plainJson(input); if (!parsed.ok) return parsed;
    const v = parsed.value;
    if (!record(v)) return fail('INVALID_TYPE', '$');
    const shape = keys(v, fields, '$'); if (!shape.ok) return shape;
    const registered = registry.resolve(v.kind, v.schemaVersion); if (!registered.ok) return registered;
    if (!integer(v.contentVersion, 1, 2147483647)) return fail('OUT_OF_RANGE', 'contentVersion');
    if (v.generatorVersion !== policy.generatorVersion) return fail('UNSUPPORTED_VERSION', 'generatorVersion');
    if (!id(v.contentId)) return fail('INVALID_ID', 'contentId');
    if (!id(v.activityId)) return fail('INVALID_ID', 'activityId');
    if (typeof v.locale !== 'string' || !policy.locales.includes(v.locale)) return fail('UNSUPPORTED_LOCALE', 'locale');
    if (typeof v.instructionKey !== 'string' || !policy.instructionKeys.includes(v.instructionKey)) return fail('UNKNOWN_KEY', 'instructionKey');
    if (typeof v.feedbackKey !== 'string' || !policy.feedbackKeys.includes(v.feedbackKey)) return fail('UNKNOWN_KEY', 'feedbackKey');
    if (!Array.isArray(v.skillIds) || v.skillIds.length < 1 || v.skillIds.length > 8) return fail('INVALID_TYPE', 'skillIds');
    const ids: string[] = [];
    for (const s of v.skillIds as unknown[]) {
        if (!id(s) || !policy.skillCatalog.has(s)) return fail('UNKNOWN_SKILL', `skillIds.${ids.length}`);
        if (ids.includes(s)) return fail('DUPLICATE_ID', `skillIds.${ids.length}`);
        ids.push(s);
    }
    if (!record(v.provenance)) return fail('INVALID_TYPE', 'provenance');
    const p = keys(v.provenance, ['origin','reviewStatus'], 'provenance'); if (!p.ok) return p;
    if (v.provenance.origin !== 'original-cruxable' || v.provenance.reviewStatus !== 'synthetic-only') return fail('UNSUPPORTED_PROVENANCE', 'provenance');
    const config = registry.validate(descriptor, v.kind, v.schemaVersion, v.config); if (!config.ok) return config;
    return ok(Object.freeze({ schemaVersion: descriptor.schemaVersion, contentId: v.contentId, contentVersion: v.contentVersion, activityId: v.activityId, kind: descriptor.kind, generatorVersion: policy.generatorVersion, locale: v.locale, skillIds: Object.freeze(ids), provenance: Object.freeze({ origin: 'original-cruxable', reviewStatus: 'synthetic-only' }), instructionKey: v.instructionKey, feedbackKey: v.feedbackKey, config: config.value }));
}
