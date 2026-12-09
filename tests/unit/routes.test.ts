import { expect, test } from 'vitest';
import { resolveRoute } from '../../apps/elementary/src/routes';
test.each(['', '#', '#/'])('home: %s', (hash) => expect(resolveRoute(hash)).toBe('home'));
test('math preview', () => expect(resolveRoute('#/math')).toBe('math'));
test.each(['#/math/extra', '#/not-found', '#main-content', '#/MATH'])('fallback: %s', hash => expect(resolveRoute(hash)).toBe('unknown'));

test('Number Builder route', () => expect(resolveRoute('#/math/number-builder')).toBe('number-builder'));
test.each(['factory-build','factory-break','make-ten'])('WU04 lazy route: %s', name => expect(resolveRoute(`#/math/${name}`)).toBe(name));

test.each(['number-jump','balance-it','number-explorer'])('WU05 lazy route: %s', name => expect(resolveRoute(`#/math/${name}`)).toBe(name));
