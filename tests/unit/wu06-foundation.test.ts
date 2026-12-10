import {test,expect} from 'vitest';
import {exerciseContracts} from '../wu06/contract-fixture';
test('WU06 synthetic identity, PIN, versioned record and diagnostic contracts',async()=>{
  expect(await exerciseContracts()).toHaveLength(9);
},15000);
