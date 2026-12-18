import type {QuestSessionId} from '../../../packages/learner-data/src/session-only';
export const questTitles:Readonly<Record<QuestSessionId,string>>=Object.freeze({'treasure-map':'Treasure Map','number-post':'Number Post','number-balancer':'Number Balancer'});
export function questHref(id:QuestSessionId){return `#/math/play/${id}`;}
