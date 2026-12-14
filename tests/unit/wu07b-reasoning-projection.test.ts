import {test,expect} from 'vitest';
import {bridge,projectionCases} from '../fixtures/wu07b/reasoning-projection';
import fixture from '../fixtures/wu07b/b3-bridge.json';
for(const c of projectionCases)test(c.name,c.run);
test('B3 projection matches pinned fictional bridge input',()=>expect(bridge()).toEqual(fixture));
