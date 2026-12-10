import {createContext,useContext} from 'react';
import type {LearnerAccess,LearnerRepository} from '../../../../packages/learner-data/src/repository';
import type {LaunchIntent} from './continuity';
import type {Profile} from '../../../../packages/learner-data/src/contracts';
export type Registered={repository:LearnerRepository;access:LearnerAccess;alias:string;icon:Profile['icon'];protected:boolean};
export type NavigationFence={blocked:boolean;epoch:number};
export type LearnerContextValue={registered:Registered|null;fence:NavigationFence;launch:{current:LaunchIntent|null}};
export const LearnerContext=createContext<LearnerContextValue>({registered:null,fence:{blocked:false,epoch:0},launch:{current:null}});
export const useLearner=()=>useContext(LearnerContext);
