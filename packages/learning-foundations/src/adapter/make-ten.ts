import { createPractice, defaultConfig, generate, syntheticDefinition } from './factory-practice';
export { currentProblem, encodePracticeRecovery } from './factory-practice';
export type { Action, State, Config, Problem, Board } from './factory-practice';
export const defaultMakeTenConfig=(seed:number)=>defaultConfig('make-ten',seed);
export const generateMakeTen=(input:unknown)=>generate('make-ten',input);
export const createMakeTen=(input:unknown,recovery?:unknown)=>createPractice('make-ten',input,recovery);
export const makeTenDefinition=(config:ReturnType<typeof defaultMakeTenConfig>)=>syntheticDefinition('make-ten',config);
export { MAKE_TEN_CAPACITY, makeTenTotal } from '../domain/make-ten-board';
