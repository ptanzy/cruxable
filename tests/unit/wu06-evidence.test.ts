import {test,expect} from 'vitest';
import {exerciseEvidence} from '../wu06/evidence-fixture';
test('WU06 checked observations for seven math activities and all Explorer modes',()=>{expect(exerciseEvidence()).toHaveLength(9);});
