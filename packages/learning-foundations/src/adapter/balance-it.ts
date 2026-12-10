export { encodeAdventureRecovery } from './adventure';
import { defaultBalance, create, definition, generate, validate } from './adventure';
import type { BalanceConfig } from './adventure';
export type { State, Action, Problem, Board, BalanceConfig } from './adventure';
export const defaultBalanceItConfig=defaultBalance;
export const generateBalanceIt=(c:unknown)=>generate('balance-it',c);
export const validateBalanceItConfig=(c:unknown)=>validate('balance-it',c);
export const balanceItDefinition=(c:BalanceConfig)=>definition('balance-it',c);
export const createBalanceIt=(v:unknown,recovery?:unknown)=>create('balance-it',v,recovery);
