import type {Task,Submission} from '../../../../packages/learning-foundations/src/adapter/starter-lessons';

/** Describe the checked attempt, never a live draft or an unsubmitted answer.
 * This is presentation only; the runtime is the sole authority on correctness. */
export function lessonFeedback(task:Task,attempt:Submission|undefined):string|null {
 if(!attempt||attempt.correct)return null;
 const r=attempt.response;
 switch(task.kind){
 case 'count':case 'join':
  if('selected'in r&&'numeral'in r){const count=task.kind==='count'?task.objects:task.left+task.right;return r.selected.length!==count?`${r.selected.length} moved. ${count-r.selected.length} still to move.`:`You moved ${r.selected.length}. You wrote ${r.numeral}. Count again.`;}break;
 case 'group':if('selected'in r&&'leftover'in r)return `${r.selected.length} in your group. ${task.objects-r.selected.length} left. Make a group of ten.`;break;
 case 'decimal':case 'compose':if('tens'in r&&'ones'in r)return `${r.tens} tens and ${r.ones} ones make ${10*r.tens+r.ones}. ${task.kind==='decimal'&&10*r.tens+r.ones===task.target?'Use a ten for ten ones.':'Match the number.'}`;break;
 case 'partners':if('first'in r&&'second'in r)return `${r.first} + ${task.target-r.first} and ${r.second} + ${task.target-r.second}. Try a different split, not just a swap.`;break;
 case 'equal':if('amount'in r)return `${r.amount} on your side. ${task.target} on the other. Match them.`;break;
 case 'cardinality':if('numeral'in r)return `You wrote ${r.numeral}. Count each one once.`;break;
 case 'write-number':if('numeral'in r)return `You wrote ${r.numeral}. Look at the tens and ones.`;break;
 case 'match-quantity':if('choice'in r)return `Your pieces make ${task.choices[r.choice]}. Match ${task.target}.`;break;
 case 'sequence':if('numeral'in r)return `You picked ${r.numeral}. ${task.delta===1?'Count one more.':'Count one less.'}`;break;
 case 'order-three':if('order'in r)return `${r.order.join(', ')}. Start with the smallest.`;break;
 case 'split':if('first'in r&&'second'in r)return `${r.first} + ${r.second} = ${task.target}. Put some in each group.`;break;
 case 'shift-ten':if('numeral'in r)return `You picked ${r.numeral}. ${task.delta>0?'Add':'Take away'} ${Math.abs(task.delta)/10} tens.`;break;
 case 'compare':case 'difference':if('relation'in r)return `${task.left} ${r.relation} ${task.right}. Match the pieces.${'difference'in r?` You counted ${r.difference} more.`:''}`;break;
 case 'take':if('removed'in r&&'numeral'in r)return `${r.removed.length} taken away. ${task.objects-r.removed.length} left. You wrote ${r.numeral}.`;break;
 case 'walk':if('moves'in r&&'numeral'in r)return `You landed on ${task.start+r.moves}. You wrote ${r.numeral}. Check your jumps.`;break;
 case 'complement':if('numeral'in r)return `${task.given+r.numeral} filled. ${task.target-task.given-r.numeral} empty.`;break;
 case 'bridge':if('toTen'in r&&'rest'in r&&'numeral'in r)return `${task.left+r.toTen} in the frame. ${task.right-r.toTen} left. You wrote ${r.rest} left and ${r.numeral} in all.`;break;
 case 'regroup':if('tens'in r&&'ones'in r&&'exchanges'in r){const n=10*r.tens+r.ones;return task.op==='-'?`${task.left-n} taken away. ${n} left. Check the pieces.`:`Your answer pieces make ${n}. Check the trade and the total.`;}break;
 case 'missing':if('numeral'in r){const n=r.numeral;const val=(e:typeof task.left)=>(e[0]??n)+(e[1]==='+'?1:-1)*(e[2]??n);const a=val(task.left),b=Array.isArray(task.right)?val(task.right as typeof task.left):task.right??r.numeral;return `${a} on the left. ${b} on the right. Make them match.`;}break;
 case 'turn':if('numeral'in r)return `You wrote ${r.numeral}. Adding and taking away work differently. Look at the two groups.`;break;
 case 'family':if('facts'in r)return `${r.facts.length} facts picked. Use the same two parts and whole.`;break;
 }
 return null;
}

/** A checked frame is a quantity model, not a reconstruction of draft cell
 * positions. Its count is exactly the normalized submitted response. */
export function checkedFrame(task:Task,attempt:Submission|undefined):Readonly<{target:number;given:number;added:number}>|null{
 if(!attempt||attempt.correct)return null;
 const r=attempt.response;
 if(task.kind==='complement'&&'numeral'in r)return {target:task.target,given:task.given,added:r.numeral};
 if(task.kind==='bridge'&&'toTen'in r)return {target:10,given:task.left,added:r.toTen};
 return null;
}
