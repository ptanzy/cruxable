import { expect, test } from 'vitest';
import { mappings, mappingFor, knowledgeNodes, knowledgeRelations } from '../../packages/intelligence-contracts/src/catalog';

// Reference inventory authored from the accepted WU07A task boundaries, not
// from a mappingFor invocation. It is a provisional engineering expectation.
const reference = [
 ['number-builder','required','number-builder.required','tokens'],
 ['number-builder','alternate','number-builder.required','tokens'],
 ['factory-build','assembly','factory-build.assembly','groups'],
 ['factory-break','specified-split','factory-break.specified-split','split-machine'],
 ['make-ten','ten-frame','make-ten.ten-frame','ten-frame'],
 ['number-jump','movement','number-jump.movement','number-line'],
 ['number-jump','distance','number-jump.distance','number-line'],
 ['balance-it','match','balance-it.match','balance'],
 ['balance-it','missing','balance-it.missing','balance'],
 ['number-explorer','comparison','number-explorer.comparison','numerals'],
 ['number-explorer','ordering','number-explorer.ordering','numerals'],
 ['number-explorer','sequence','number-explorer.sequence','number-sequence'],
] as const;

test('authored A reference covers each activity mode, criterion and representation', () => {
 expect(mappings).toHaveLength(reference.length);
 for (const [activity,mode,criterion,representation] of reference) {
  const id = `math.observed.${criterion}`;
  expect(mappingFor(activity,mode)).toMatchObject({activity,mode,criterionId:id,representation});
  expect(knowledgeNodes.find(node=>node.id===id)?.kind).toBe('criterion');
  expect(knowledgeRelations.filter(r=>r.to===id&&r.kind==='criterion-of')).toHaveLength(1);
 }
 expect(mappingFor('balance-it','ten-frame')).toBeUndefined();
 expect(mappingFor('number-explorer','missing')).toBeUndefined();
});
