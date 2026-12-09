import { fail, id, ok } from '../result';
import type { Result } from '../result';
export type Skill = Readonly<{ id: string; subject: string; grade: number; catalogVersion: number; label: string; description: string; source: string; sourceVersion: string; mapping: string; reviewStatus: 'provisional'; reviewer: null }>;
const source = 'https://case.georgiastandards.org/e9dd7229-3558-4df2-85c6-57b8938f6180/4f177102-822b-4856-bac5-1aa958c5a353';
const common = { subject: 'mathematics', grade: 1, catalogVersion: 1, source, sourceVersion: 'Georgia CASE SY2023–24', reviewStatus: 'provisional', reviewer: null } as const;
export const skills: readonly Skill[] = Object.freeze([
    Object.freeze({ ...common, id: 'math.number.compose', label: 'Compose numbers', description: 'Represent the same whole number using groups.', mapping: 'Tentative NR.1.2 / NR.1.3' }),
    Object.freeze({ ...common, id: 'math.number.group-five', label: 'Group by five', description: 'Use groups of five as a counting strategy.', mapping: 'Supporting strategy; no standalone standard claimed' }),
    Object.freeze({ ...common, id: 'math.number.place-value', label: 'Tens and ones', description: 'Distinguish tens and ones in decimal representation.', mapping: 'Tentative NR.1.3' })
]);
/** WU04 extensions; the composition-v1 catalogue remains exact. */
export const factorySkills: readonly Skill[] = Object.freeze([
    Object.freeze({ ...common, id: 'math.number.decompose', label: 'Decompose numbers', description: 'Separate a group into smaller groups.', mapping: 'Provisional synthetic practice' }),
    Object.freeze({ ...common, id: 'math.number.make-ten', label: 'Make ten', description: 'Find the complement to ten.', mapping: 'Provisional synthetic practice' })
]);
export function createSkillCatalog(entries: readonly Skill[]): Result<Readonly<{ has(skillId: string): boolean }>> {
    const ids = new Set<string>();
    for (const entry of entries) {
        if (!id(entry.id)) return fail('INVALID_ID', 'skills.id');
        if (ids.has(entry.id)) return fail('DUPLICATE_ID', 'skills.id');
        ids.add(entry.id);
    }
    return ok(Object.freeze({ has: (skillId: string) => ids.has(skillId) }));
}

export const adventureSkills: readonly Skill[] = Object.freeze([
Object.freeze({...common,id:'math.number.line',label:'Number-line reasoning',description:'Number-line reasoning',mapping:'Provisional synthetic practice'}),
Object.freeze({...common,id:'math.number.equality',label:'Mathematical equality',description:'Mathematical equality',mapping:'Provisional synthetic practice'}),
Object.freeze({...common,id:'math.number.compare',label:'Numerical comparison',description:'Numerical comparison',mapping:'Provisional synthetic practice'}),
Object.freeze({...common,id:'math.number.order',label:'Numerical ordering',description:'Numerical ordering',mapping:'Provisional synthetic practice'}),
Object.freeze({...common,id:'math.number.sequence',label:'Numerical sequences',description:'Numerical sequences',mapping:'Provisional synthetic practice'})]);
