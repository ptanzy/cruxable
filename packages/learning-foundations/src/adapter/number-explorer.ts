export { encodeAdventureRecovery } from './adventure';
import { defaultExplorer, create, definition, generate, validate } from './adventure';
import type { ExplorerConfig } from './adventure';
export type { State, Action, Problem, Board, ExplorerConfig } from './adventure';
export const defaultNumberExplorerConfig=defaultExplorer;
export const generateNumberExplorer=(c:unknown)=>generate('number-explorer',c);
export const validateNumberExplorerConfig=(c:unknown)=>validate('number-explorer',c);
export const numberExplorerDefinition=(c:ExplorerConfig)=>definition('number-explorer',c);
export const createNumberExplorer=(v:unknown,recovery?:unknown)=>create('number-explorer',v,recovery);
