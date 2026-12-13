import {test} from 'vitest';
import {contractCases} from '../fixtures/wu07b/assessment-contract';
for(const c of contractCases)test(c.name,c.run);
