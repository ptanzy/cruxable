import {useState,useMemo} from 'react';
import {useActivitySession} from '../learner/use-session';
import {isLessonSession,lessonContent,toolContent} from '../../../../packages/learner-data/src/session-only';
import type {LessonSessionId,ToolSessionId} from '../../../../packages/learner-data/src/session-only';
import {lessonCodec,toolCodec,lessonEdit,toolEdit} from './checkpoint';
import LessonView from './LessonView';
import NumberLabView from './NumberLabView';
function Lesson({id}:{id:LessonSessionId}){
 const codec=useMemo(()=>lessonCodec(lessonContent(id),true),[id]);const session=useActivitySession(id,codec);
 return session.wrap(<LessonView value={session.value} busy={session.busy} act={action=>session.change(old=>{const r=lessonEdit(old,action);return {value:r.ok?r.value:old};})} replay={()=>session.replay(codec.fresh())} restart={session.restart}/>);
}
function Tool({id}:{id:ToolSessionId}){
 const codec=useMemo(()=>toolCodec(toolContent(id),true),[id]);const session=useActivitySession(id,codec);const [message,setMessage]=useState('');
 return session.wrap(<NumberLabView value={session.value} busy={session.busy} message={message} act={action=>session.change(old=>{const r=toolEdit(old,action);setMessage(r.ok?action.type==='submit-discovery'?'You found a way!':'':'Try a different way.');return {value:r.ok?r.value:old};})}/>);
}
export default function LearningActivity({id}:{id:LessonSessionId|ToolSessionId}){return isLessonSession(id)?<Lesson key={id} id={id}/>:<Tool key={id} id={id}/>;}
