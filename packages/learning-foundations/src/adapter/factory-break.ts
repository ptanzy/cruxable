import { createPractice, defaultConfig, generate, syntheticDefinition } from './factory-practice';
export { currentProblem, encodePracticeRecovery } from './factory-practice';
export type { Action, State, Config, Problem, Board } from './factory-practice';
export const defaultFactoryBreakConfig=(seed:number)=>defaultConfig('factory-break',seed);
export const generateFactoryBreak=(input:unknown)=>generate('factory-break',input);
export const createFactoryBreak=(input:unknown,recovery?:unknown)=>createPractice('factory-break',input,recovery);
export const factoryBreakDefinition=(config:ReturnType<typeof defaultFactoryBreakConfig>)=>syntheticDefinition('factory-break',config);
