import {isLessonSession,isToolSession,isExpandedSession,isQuestSession,isSessionOnly} from '../../../packages/learner-data/src/session-only';
import type {SessionOnlyId} from '../../../packages/learner-data/src/session-only';
export type MathMode = 'learn' | 'explore' | 'play';
export type GameRoute = 'number-builder' | 'factory-build' | 'factory-break' | 'make-ten' | 'number-jump' | 'balance-it' | 'number-explorer';
export type Route = 'home' | 'math' | MathMode | GameRoute | SessionOnlyId | 'unknown';
export function resolveRoute(hash: string): Route {
    if (hash === '' || hash === '#' || hash === '#/')
        return 'home';
    if (hash === '#/math')
        return 'math';
    if (hash === '#/math/learn') return 'learn';
    if (hash === '#/math/explore') return 'explore';
    if (hash === '#/math/play') return 'play';
    if (hash === '#/math/number-builder') return 'number-builder';
    if (hash === '#/math/factory-build') return 'factory-build';
    if (hash === '#/math/factory-break') return 'factory-break';
    if (hash === '#/math/make-ten') return 'make-ten';
    if (hash === '#/math/number-jump') return 'number-jump';
    if (hash === '#/math/balance-it') return 'balance-it';
    if (hash === '#/math/number-explorer') return 'number-explorer';
    const id=hash.split('/').at(-1);
    if(isLessonSession(id)&&hash===`#/math/learn/${id}`)return id;
    if(isToolSession(id)&&hash===`#/math/explore/${id}`)return id;
    if((isExpandedSession(id)||isQuestSession(id))&&hash===`#/math/play/${id}`)return id;
    return 'unknown';
}

export function gameForRoute(route: Route): GameRoute | null {
    switch (route) {
        case 'number-builder': case 'factory-build': case 'factory-break': case 'make-ten':
        case 'number-jump': case 'balance-it': case 'number-explorer': return route;
        default: return null;
    }
}
export function isMathMode(route: Route): route is MathMode {
    return route === 'learn' || route === 'explore' || route === 'play';
}

export function activityForRoute(route:Route):GameRoute|SessionOnlyId|null{return isSessionOnly(route)?route:gameForRoute(route);}
