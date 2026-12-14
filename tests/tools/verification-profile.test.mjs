import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

// Guard the candidate's serial execution profile against silently dropping
// stages or changing anything other than file/browser worker concurrency.
test('serial verification preserves all default stages and test commands', () => {
  const { scripts } = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
  const expand = stages => stages.split(' && ').flatMap(stage => stage === 'npm test' ? scripts.test.split(' && ') : [stage]);
  const expected = expand(scripts.verify).map(stage => {
    if (stage === 'npm run test:unit') return stage + ' -- --maxWorkers=1';
    if (stage === 'npm run test:e2e') return stage + ' -- --workers=1';
    return stage;
  });
  assert.deepEqual(expand(scripts['verify:serial']), expected);
  assert.equal(scripts['test:unit'], 'vitest run');
  assert.equal(scripts['test:e2e'], 'playwright test');
  assert.deepEqual(expected, ['npm run typecheck', 'npm run test:unit -- --maxWorkers=1', 'npm run test:tools', 'npm run test:architecture', 'npm run build', 'npm run check:budget', 'npm run check:auth-build', 'npm run check:licenses', 'npm run test:e2e -- --workers=1', 'npm run check:audit']);
});
