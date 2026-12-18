import type {ArithmeticTask} from '../../packages/learning-foundations/src/adapter/starter-lessons';
import {familyFacts} from '../../packages/learning-foundations/src/adapter/starter-lessons';
export function arithmeticAnswer(t:ArithmeticTask):unknown{
 switch(t.kind){
 case 'compose':return {tens:Math.floor(t.target/10),ones:t.target%10};
 case 'split':return {first:1,second:t.target-1};
 case 'shift-ten':return {numeral:t.start+t.delta};
 case 'compare':return {relation:t.left===t.right?'=':t.left<t.right?'<':'>'};
 case 'difference':return {relation:t.left===t.right?'=':t.left<t.right?'<':'>',difference:Math.abs(t.left-t.right)};
 case 'take':return {removed:Array.from({length:t.remove},(_,i)=>i),numeral:t.objects-t.remove};
 case 'walk':return {moves:t.delta,numeral:t.start+t.delta};
 case 'complement':return {numeral:t.target-t.given};
 case 'bridge':return {toTen:10-t.left,rest:t.right-(10-t.left),numeral:t.left+t.right};
 case 'regroup':{const n=t.op==='+'?t.left+t.right:t.left-t.right;return {exchanges:t.op==='+'?(t.left%10+t.right%10>=10?1:0):(t.left%10<t.right%10?1:0),tens:Math.floor(n/10),ones:n%10};}
 case 'missing':{const val=(e:readonly [number|null,'+'|'-',number|null],n:number)=>(e[0]??n)+(e[1]==='+'?1:-1)*(e[2]??n);const match=(n:number)=>val(t.left,n)===(typeof t.right==='object'&&t.right!==null?val(t.right,n):t.right??n);const answers=Array.from({length:121},(_,i)=>i).filter(match);if(answers.length!==1)throw Error('Ambiguous task');return {numeral:answers[0]};}
 case 'turn':return {numeral:t.left+t.right,sameSubtraction:t.left===t.right};
 case 'family':{const a=t.left,b=t.right,c=a+b;const expected=new Set([`${a} + ${b} = ${c}`,`${b} + ${a} = ${c}`,`${c} − ${a} = ${b}`,`${c} − ${b} = ${a}`]);return {facts:familyFacts(t).flatMap((f,i)=>expected.has(f.text)?[i]:[])};}
 }
}
export function arithmeticWrong(t:ArithmeticTask):unknown{
 switch(t.kind){
 case 'compose':return {tens:0,ones:0};
 case 'split':return {first:0,second:t.target};
 case 'shift-ten':return {numeral:(t.start+t.delta+1)%121};
 case 'compare':case 'difference':{const relation=t.left===t.right?'<':'=';return t.kind==='compare'?{relation}:{relation,difference:Math.abs(t.left-t.right)};}
 case 'take':return {removed:[],numeral:t.objects};
 case 'walk':return {moves:0,numeral:t.start};
 case 'complement':return {numeral:0};
 case 'bridge':return {toTen:0,rest:t.right,numeral:t.left+t.right};
 case 'regroup':{const a=arithmeticAnswer(t) as {exchanges:number;tens:number;ones:number};return t.op==='-'?{exchanges:0,tens:Math.floor(t.left/10),ones:t.left%10}:{...a,ones:(a.ones+1)%10};}
 case 'missing':return {numeral:((arithmeticAnswer(t) as {numeral:number}).numeral+1)%121};
 case 'turn':return {numeral:t.left+t.right,sameSubtraction:t.left!==t.right};
 case 'family':return {facts:[]};
 }
}
