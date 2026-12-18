import {expandedFamily} from '../../../packages/learner-data/src/session-only';
import type {ExpandedSessionId,ExpandedSessionFamily} from '../../../packages/learner-data/src/session-only';
export const expandedLabels:Readonly<Record<ExpandedSessionFamily,string>>=Object.freeze({'number-builder':'Number Builder','factory-build':'The Factory: Build It Up','factory-break':'The Factory: Break It Down','make-ten':'Make Ten','number-jump':'Number Jump','balance-it':'Balance It','number-explorer':'Number Explorer'});
export function expandedTitle(id:ExpandedSessionId){return `${expandedLabels[expandedFamily(id)]} — More Challenges`;}
export function expandedHref(family:ExpandedSessionFamily){return `#/math/play/expanded-${family}`;}
