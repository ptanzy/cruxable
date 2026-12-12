import {describe,it,expect} from 'vitest';
import {exerciseIntegrated} from '../wu06/integrated-fixture';
describe('WU06 checkpoint and backup round trips',()=>{it('covers all seven actual adapters',async()=>{expect(await exerciseIntegrated()).toHaveLength(7);},15_000);});
