import {isSessionOnly} from '../../../../packages/learner-data/src/session-only';
import type {SemanticBackupValidator} from '../../../../packages/learner-data/src/backup';
/** Management-only dynamic access to the real activity validators. No game
 * imports another game and the shell never eagerly loads mathematical adapters. */
export const validateBackupSession:SemanticBackupValidator=async(s,e,c)=>{
 if(isSessionOnly(s.activity)){(await import('../../../../packages/learner-data/src/session-only-codec')).validateOrdinaryProof(s,e,c);return;}
 const validator=await (s.activity==='number-builder'?import('../number-builder/NumberBuilder'):s.activity==='factory-build'?import('../factory-build/FactoryBuild'):s.activity==='factory-break'?import('../factory-break/FactoryBreak'):s.activity==='make-ten'?import('../make-ten/MakeTen'):s.activity==='number-jump'?import('../number-jump/NumberJump'):s.activity==='balance-it'?import('../balance-it/BalanceIt'):import('../number-explorer/NumberExplorer'));
 await validator.validateBackup(s,e,c);
};
