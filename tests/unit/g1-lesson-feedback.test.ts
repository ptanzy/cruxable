import assert from 'node:assert/strict';
import {test} from 'vitest';
import {createStarterLesson,lessonDefinition,starterLessonIds} from '../../packages/learning-foundations/src/adapter/starter-lessons';
import type {Task,LessonAction,Submission} from '../../packages/learning-foundations/src/adapter/starter-lessons';
import {lessonFeedback,checkedFrame} from '../../apps/elementary/src/number-lab/lesson-feedback';
import {arithmeticWrong} from './g1-arithmetic-fixtures';
function wrong(t:Task):unknown{switch(t.kind){
 case 'count':case 'join':return {selected:[],numeral:1};
 case 'group':return {selected:[],leftover:0};
 case 'decimal':return {tens:0,ones:0};
 case 'partners':return {first:0,second:t.target};
 case 'equal':return {amount:0};
 case 'cardinality':return {numeral:t.objects===0?1:0};
 case 'match-quantity':return {choice:t.choices.findIndex(n=>n!==t.target)};
 case 'write-number':return {numeral:0};
 case 'sequence':return {numeral:t.start};
 case 'order-three':return {order:[...t.numbers].sort((a,b)=>b-a)};
 default:return arithmeticWrong(t);
}}
const unwrap=<T>(r:{ok:true;value:T}|{ok:false;error:unknown}):T=>{if(!r.ok)throw Error(JSON.stringify(r.error));return r.value;};
test('all 26 guided lessons explain a checked incorrect answer, never an unsubmitted one',()=>{
 for(const id of starterLessonIds){const config={contentId:id,contentVersion:1 as const};let a=unwrap(unwrap(createStarterLesson(config)).dispatch({type:'start'}));const def=lessonDefinition(config);const step=def.steps[1]!;
 const apply=(action:LessonAction)=>{a=unwrap(a.dispatch({type:'action',action}));};
 assert.equal(lessonFeedback(def.steps[0]!.task,undefined),null);assert.equal(a.dispatch({type:'action',action:{type:'submit',response:wrong(def.steps[0]!.task)}}).ok,false);apply({type:'advance'});
 assert.equal(lessonFeedback(step.task,undefined),null);apply({type:'submit',response:wrong(step.task)});const checked=a.snapshot.state.steps[1]!.submissions[0]!;assert.equal(checked.correct,false,id);const before=JSON.stringify(a.snapshot);const message=lessonFeedback(step.task,checked);assert.ok(message&&message.length>0&&!message.includes('undefined'),id);assert.equal(JSON.stringify(a.snapshot),before);const restored=unwrap(createStarterLesson(config,JSON.parse(before)));assert.equal(lessonFeedback(step.task,restored.snapshot.state.steps[1]!.submissions[0]),message);assert.equal(lessonFeedback(step.task,{...checked,correct:true}),null);assert.equal(checked.priorSubmission,false);apply({type:'submit',response:wrong(step.task)});assert.equal(a.snapshot.state.steps[1]!.submissions[1]!.priorSubmission,true);
 }
});
const attempt=(response:Submission['response']):Submission=>({response,correct:false,hintSeen:false,priorSubmission:false});
test('feedback describes actual checked frame, subtraction and equation quantities',()=>{
 assert.equal(lessonFeedback({kind:'complement',given:6,target:10},attempt({numeral:3})),'9 filled. 1 empty.');
 assert.equal(lessonFeedback({kind:'take',objects:9,remove:4},attempt({removed:[0,1,2],numeral:5})),'3 taken away. 6 left. You wrote 5.');
 assert.equal(lessonFeedback({kind:'missing',left:[6,'+',null],right:10},attempt({numeral:3})),'9 on the left. 10 on the right. Make them match.');
 assert.equal(lessonFeedback({kind:'missing',left:[6,'+',4],right:[8,'+',null]},attempt({numeral:1})),'10 on the left. 9 on the right. Make them match.');
 assert.equal(lessonFeedback({kind:'regroup',left:42,right:17,op:'-'},attempt({exchanges:1,tens:2,ones:6})),'16 taken away. 26 left. Check the pieces.');
});

test('checked frame remains tied to the normalized attempt and is absent before submission or after success',()=>{
 const task={kind:'complement',given:6,target:10} as const;const submitted=attempt({numeral:3});assert.deepEqual(checkedFrame(task,submitted),{target:10,given:6,added:3});assert.equal(checkedFrame(task,undefined),null);assert.equal(checkedFrame(task,{...submitted,correct:true}),null);assert.deepEqual(checkedFrame({kind:'bridge',left:8,right:5},attempt({toTen:1,rest:4,numeral:13})),{target:10,given:8,added:1});
});
