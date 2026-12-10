export { encodeAdventureRecovery } from './adventure';
import { defaultJump, create, definition, generate, validate } from './adventure';
import type { JumpConfig } from './adventure';
export type { State, Action, Problem, Board, JumpConfig } from './adventure';
export const defaultNumberJumpConfig=defaultJump;
export const generateNumberJump=(c:unknown)=>generate('number-jump',c);
export const validateNumberJumpConfig=(c:unknown)=>validate('number-jump',c);
export const numberJumpDefinition=(c:JumpConfig)=>definition('number-jump',c);
export const createNumberJump=(v:unknown,recovery?:unknown)=>create('number-jump',v,recovery);
