export type Route = 'home' | 'math' | 'number-builder' | 'factory-build' | 'factory-break' | 'make-ten' | 'number-jump' | 'balance-it' | 'number-explorer' | 'unknown';
export function resolveRoute(hash: string): Route {
    if (hash === '' || hash === '#' || hash === '#/')
        return 'home';
    if (hash === '#/math')
        return 'math';
    if (hash === '#/math/number-builder') return 'number-builder';
    if (hash === '#/math/factory-build') return 'factory-build';
    if (hash === '#/math/factory-break') return 'factory-break';
    if (hash === '#/math/make-ten') return 'make-ten';
    if (hash === '#/math/number-jump') return 'number-jump';
    if (hash === '#/math/balance-it') return 'balance-it';
    if (hash === '#/math/number-explorer') return 'number-explorer';
    return 'unknown';
}
