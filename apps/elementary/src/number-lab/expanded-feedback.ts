import type {ExpandedState,ExpandedTask,ExpandedBoard} from '../../../../packages/learning-foundations/src/adapter/expanded-play';
import {total} from '../../../../packages/learning-foundations/src/domain/index';

export type CheckedScene=Readonly<{text:string;balance?:'left'|'right'|'equal';label?:string}>;
/** Display only the most recently acknowledged Check. Draft edits never reveal
 * comparison results. Derived presentation, not a new score or saved event. */
export function checkedScene(state:ExpandedState):CheckedScene|null{
 const task=state.problems[state.index]?.task;
 if(!task||state.rounds[state.index]?.at(-1)?.[0]!=='check')return null;
 return consequence(task,state.board,state.passed);
}
function consequence(t:ExpandedTask,b:ExpandedBoard,passed:boolean):CheckedScene|null{
 switch(t.kind){
 case 'compose':if(b.kind==='pieces')return {text:`Your pieces make ${total(b.piles.left)}.`,...(passed?{label:'Two ways made!'}:{})};break;
 case 'join':case 'split':if(b.kind==='pieces'){
  const left=total(b.piles.left),right=total(b.piles.right);
  return {text:`${left} here. ${right} there. ${left+right} in all.`,...(passed?{label:t.kind==='join'?'Order ready!':'Both orders ready!'}:{})};
 }break;
 case 'frame':if(b.kind==='frame'){
  const filled=b.cells.slice(0,10).filter(Boolean).length,extra=b.cells.slice(10).filter(Boolean).length;
  return {text:`${filled} in the first frame. ${10-filled} empty.${t.add===null?'':` ${extra} in the next frame.`}`,...(passed?{label:t.add===null?'Ten filled!':'Across ten!'}:{})};
 }break;
 case 'jump':if(b.kind==='jump'&&b.position!==null)return {text:`You landed at ${b.position}.`,...(passed?{label:'Landing reached!'}:{})};break;
 case 'truth':case 'missing':if(b.kind==='answer'){
  if(t.kind==='truth'&&b.truth===null||t.kind==='missing'&&b.number===null)return null;
  const left=t.kind==='truth'?t.left+t.right:t.otherSide===null?t.left+b.number!:t.sum;
  const right=t.kind==='truth'?t.claimed:t.otherSide===null?t.sum:t.otherSide+b.number!;
  const balance=left===right?'equal':left>right?'left':'right';
  return {text:`${left} on the left. ${right} on the right.`,balance,...(passed?{label:'Equation checked!'}:{})};
 }break;
 case 'compare':if(b.kind==='answer'&&b.relation!==null)return {text:`${Math.floor(t.left/10)} tens and ${t.left%10} ones. ${Math.floor(t.right/10)} tens and ${t.right%10} ones.`,...(passed?{label:'Comparison found!'}:{})};break;
 case 'order':if(b.kind==='answer'&&b.order.length>0)return {text:`Your path: ${b.order.join(' → ')}.`,...(passed?{label:'Path open!'}:{})};break;
 case 'sequence':if(b.kind==='answer'&&b.number!==null){const prior=t.start+2*t.delta,change=b.number-prior;return {text:`From ${prior} to ${b.number}: ${change>0?'+':''}${change}.`,...(passed?{label:'Next stepping stone found!'}:{})};}break;
 }
 return null;
}
