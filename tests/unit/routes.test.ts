import { expect, test } from 'vitest';
import { resolveRoute, gameForRoute, isMathMode } from '../../apps/elementary/src/routes';
test.each(['', '#', '#/'])('home: %s', (hash) => expect(resolveRoute(hash)).toBe('home'));
test('math preview', () => expect(resolveRoute('#/math')).toBe('math'));
test.each(['#/math/extra', '#/not-found', '#main-content', '#/MATH'])('fallback: %s', hash => expect(resolveRoute(hash)).toBe('unknown'));

test('Number Builder route', () => expect(resolveRoute('#/math/number-builder')).toBe('number-builder'));
test.each(['factory-build','factory-break','make-ten'])('WU04 lazy route: %s', name => expect(resolveRoute(`#/math/${name}`)).toBe(name));

test.each(['number-jump','balance-it','number-explorer'])('WU05 lazy route: %s', name => expect(resolveRoute(`#/math/${name}`)).toBe(name));

 test.each(['learn','explore','play'] as const)('catalog route is never a saved game: %s', mode => {
     const route=resolveRoute(`#/math/${mode}`);
     expect(route).toBe(mode);expect(isMathMode(route)).toBe(true);expect(gameForRoute(route)).toBeNull();
 });
 test.each(['number-builder','factory-build','factory-break','make-ten','number-jump','balance-it','number-explorer'] as const)('legacy game identity: %s', id => expect(gameForRoute(resolveRoute(`#/math/${id}`))).toBe(id));
 test.each(['#/math/learn/other','#/math/play/','#/math/__proto__','#/math?play'])('invalid catalog URL: %s', hash=>expect(gameForRoute(resolveRoute(hash))).toBeNull());
