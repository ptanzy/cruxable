import {test,expect} from 'vitest';
import {advanceState,validState,validPartition,partitionKey,stateStamp} from '../../packages/learner-data/src/intelligence/certification-state';
import type {CertificationState,Mutation,Totals} from '../../packages/learner-data/src/intelligence/certification-state';
const id='learner-1',total:Totals={sessions:5,evidence:100,completions:0};
const base:CertificationState={key:[id,'state'],version:1,incarnation:'original-incarnation',revision:4,history:8,build:{id:'original-build',history:8,last:'last-session',done:total,total,complete:true,dirty:[]}};
const mutation=(overrides:Partial<Mutation>={}):Mutation=>({report:false,history:false,reset:false,erase:false,dirty:new Set(),...overrides});
test('certified state has closed shape, correct learner identity and complete inventory',()=>{
 expect(validState(base,id)).toBe(true);expect(validState(base,'other')).toBe(false);expect(validState({...base,version:99},id)).toBe(false);expect(validState({...base,extra:true},id)).toBe(false);
 for(const b of [{...base.build!,history:7},{...base.build!,done:{...total,evidence:99}},{...base.build!,dirty:['a']},{...base.build!,dirty:['a','a']},{...base.build!,total:{...total,sessions:100001}}])expect(validState({...base,build:b},id)).toBe(false);
});
test('report revision and history revision are distinct; completed data cert survives authority-only changes',()=>{
 const checkpoint=advanceState(base,id,mutation({history:true}));expect(checkpoint.revision).toBe(base.revision);expect(checkpoint.history).toBe(base.history+1);expect(checkpoint.build?.complete).toBe(true);expect(stateStamp(checkpoint)).toBe(stateStamp(base));
 const authority=advanceState(base,id,mutation({report:true}));expect(authority.revision).toBe(base.revision+1);expect(authority.build?.complete).toBe(true);expect(stateStamp(authority)===stateStamp(base)).toBe(false);
});
test('dirty-session repair is bounded and never claims complete during repair',()=>{
 const first=advanceState(base,id,mutation({report:true,history:true,dirty:new Set(['session-a'])}));expect(first.build?.complete).toBe(false);expect(first.build?.dirty).toEqual(['session-a']);expect(first.build?.done).toEqual(total);expect(validState(first,id)).toBe(true);
 const second=advanceState(first,id,mutation({report:true,history:true,dirty:new Set(['session-a','session-b'])}));expect(second.build?.dirty).toEqual(['session-a','session-b']);expect(second.build?.complete).toBe(false);expect(validState(second,id)).toBe(true);
 const overflow=advanceState(second,id,mutation({report:true,history:true,dirty:new Set(Array.from({length:129},(_,i)=>`s-${i}`))}));expect(overflow.build).toBeNull();
});
test('interrupted initial census, restore and version changes cannot retain stale trust',()=>{
 const partial:CertificationState={...base,build:{...base.build!,done:{sessions:1,evidence:20,completions:0},last:'first-session',complete:false}};
 expect(validState(partial,id)).toBe(true);expect(advanceState(partial,id,mutation({history:true})).build).toBeNull();expect(advanceState(base,id,mutation({report:true,history:true,reset:true})).build).toBeNull();
 const newVersion=advanceState({...base,version:2},id,mutation({report:true}));expect(newVersion.build).toBeNull();expect(newVersion.incarnation===base.incarnation).toBe(false);
 const exhausted=advanceState({...base,revision:Number.MAX_SAFE_INTEGER},id,mutation({report:true}));expect(exhausted.build).toBeNull();expect(exhausted.incarnation===base.incarnation).toBe(false);
});
test('partition identities bind learner, session, build and policy version with bounded counts',()=>{
 const p={key:partitionKey(id,'s','build'),version:1,buildId:'build',evidence:20,completions:0};expect(validPartition(p,id,'s','build')).toBe(true);expect(validPartition(p,id,'s','other')).toBe(false);expect(validPartition(p,'other','s','build')).toBe(false);expect(validPartition({...p,version:2},id,'s','build')).toBe(false);expect(validPartition({...p,evidence:4096},id,'s','build')).toBe(false);
});
