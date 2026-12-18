import {isSessionOnly,ordinaryVersions} from '../../../../packages/learner-data/src/session-only';
import type {ActivityId,ContentVersion} from '../../../../packages/learner-data/src/contracts';
/** Version of the WU06 checkpoint envelope, not a change to mathematical content. */
export function checkpointVersions(activity:ActivityId):ContentVersion{return isSessionOnly(activity)?ordinaryVersions(activity):{contentId:`crx.math.${activity}.synthetic`,contentVersion:1,generatorVersion:activity==='number-jump'?2:1,adapterVersion:1,configVersion:1};}
