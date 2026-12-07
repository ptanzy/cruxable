export type Route = 'home' | 'math' | 'number-builder' | 'unknown';
export function resolveRoute(hash: string): Route {
    if (hash === '' || hash === '#' || hash === '#/')
        return 'home';
    if (hash === '#/math')
        return 'math';
    if (hash === '#/math/number-builder') return 'number-builder';
    return 'unknown';
}
