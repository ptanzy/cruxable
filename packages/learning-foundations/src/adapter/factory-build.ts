import { createPractice, defaultConfig, generate, syntheticDefinition } from './factory-practice';
export { currentProblem, encodePracticeRecovery } from './factory-practice';
export type { Action, State, Config, Problem, Board } from './factory-practice';
export const defaultFactoryBuildConfig=(seed:number)=>defaultConfig('factory-build',seed);
export const generateFactoryBuild=(input:unknown)=>generate('factory-build',input);
export const createFactoryBuild=(input:unknown,recovery?:unknown)=>createPractice('factory-build',input,recovery);
export const factoryBuildDefinition=(config:ReturnType<typeof defaultFactoryBuildConfig>)=>syntheticDefinition('factory-build',config);
