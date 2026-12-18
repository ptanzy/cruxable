/** Ordinary educational progress identities. These are not WU07 mappings.
 * Keep the catalog bounded and versioned; unknown identities fail closed. */
export const lessonContents=Object.freeze(['count-the-objects','groups-of-ten','tens-and-ones','number-partners','put-together','same-amount','how-many','read-the-number','write-the-number','count-on-and-back','numbers-to-120','make-a-number','break-apart-a-number','ten-more-and-ten-less','compare-numbers','take-away','count-on','count-back','make-five-and-ten','adding-with-tens-and-ones','taking-away-with-tens-and-ones','add-and-subtract-tens','more-or-less','find-the-missing-number','turn-it-around','addition-and-subtraction-families'] as const);
export const toolContents=Object.freeze(['number-pieces','number-frames','number-chart','balance-tool','number-rack','number-line','number-balancer'] as const);
export type LessonContent=typeof lessonContents[number];
export type ToolContent=typeof toolContents[number];
export type LessonSessionId=`lesson-${LessonContent}`;
export type ToolSessionId=`explore-${ToolContent}`;
// Separate variant identities; original game slots and evidence mappings remain unchanged.
export const expandedSessionFamilies=Object.freeze(['number-builder','factory-build','factory-break','make-ten','number-jump','balance-it','number-explorer'] as const);
export type ExpandedSessionFamily=typeof expandedSessionFamilies[number];
export type ExpandedSessionId=`expanded-${ExpandedSessionFamily}`;
export const expandedSessions=Object.freeze(expandedSessionFamilies.map((id):ExpandedSessionId=>`expanded-${id}`));
export function isExpandedSession(id:unknown):id is ExpandedSessionId{return expandedSessions.some(v=>v===id);}
export function expandedFamily(id:ExpandedSessionId):ExpandedSessionFamily{return id.slice(9) as ExpandedSessionFamily;}
export const questSessions=Object.freeze(['treasure-map','number-post','number-balancer'] as const);
export type QuestSessionId=typeof questSessions[number];
export function isQuestSession(id:unknown):id is QuestSessionId{return questSessions.some(v=>v===id);}
export type SessionOnlyId=LessonSessionId|ToolSessionId|ExpandedSessionId|QuestSessionId;
export const lessonSessions=Object.freeze(lessonContents.map((id):LessonSessionId=>`lesson-${id}`));
export const toolSessions=Object.freeze(toolContents.map((id):ToolSessionId=>`explore-${id}`));
export function isLessonSession(id:unknown):id is LessonSessionId{return lessonSessions.some(v=>v===id);}
export function isToolSession(id:unknown):id is ToolSessionId{return toolSessions.some(v=>v===id);}
export function isSessionOnly(id:unknown):id is SessionOnlyId{return isLessonSession(id)||isToolSession(id)||isExpandedSession(id)||isQuestSession(id);}
export function lessonContent(id:LessonSessionId):LessonContent{return id.slice(7) as LessonContent;}
export function toolContent(id:ToolSessionId):ToolContent{return id.slice(8) as ToolContent;}
export function ordinaryVersions(id:SessionOnlyId){return {contentId:`crx.math.${id}.synthetic`,contentVersion:1,generatorVersion:1,adapterVersion:1,configVersion:1};}
