export type Route = 'home' | 'math' | 'number-builder' | 'factory-build' | 'factory-break' | 'make-ten' | 'unknown';
export function resolveRoute(hash: string): Route {
    if (hash === '' || hash === '#' || hash === '#/')
        return 'home';
    if (hash === '#/math')
        return 'math';
    if (hash === '#/math/number-builder') return 'number-builder';
    if (hash === '#/math/factory-build') return 'factory-build';
    if (hash === '#/math/factory-break') return 'factory-break';
    if (hash === '#/math/make-ten') return 'make-ten';
    return 'unknown';
}
