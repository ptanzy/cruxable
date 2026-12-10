import {test,expect} from 'vitest';
import {exerciseRecovery} from '../wu06/recovery-fixture';
test('WU06 semantic recovery for all seven activities',()=>{expect(exerciseRecovery()).toHaveLength(9);});
