export type Route = 'home' | 'math' | 'unknown';
export function resolveRoute(hash: string): Route {
    if (hash === '' || hash === '#' || hash === '#/')
        return 'home';
    if (hash === '#/math')
        return 'math';
    return 'unknown';
}
