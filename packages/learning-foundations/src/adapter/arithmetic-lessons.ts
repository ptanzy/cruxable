import {fail,integer,keys,ok} from '../result';
import type {Result} from '../result';
import {uniqueInts} from './recovery-json';

type Op='+'|'-';
type Relation='<'|'='|'>';
type Term=number|null;
type Expression=readonly [Term,Op,Term];
type EquationRight=Term|Expression;
export type ArithmeticTask=Readonly<
 {kind:'compose';target:number}|{kind:'split';target:number}|
 {kind:'shift-ten';start:number;delta:number}|
 {kind:'compare'|'difference';left:number;right:number}|
 {kind:'take';objects:number;remove:number}|
 {kind:'walk';start:number;delta:number}|
 {kind:'complement';given:number;target:5|10}|
 {kind:'bridge';left:number;right:number}|
 {kind:'regroup';left:number;right:number;op:Op}|
 {kind:'missing';left:Expression;right:EquationRight}|
 {kind:'turn';left:number;right:number}|
 {kind:'family';left:number;right:number}
>;
/** Subtraction uses a single conserved inventory. A trade is allowed only before
 * removing pieces; the final pair describes the remaining physical pieces. */
export function subtractionPieces(left:number,exchanges:number,tens:number,ones:number){
 if(!integer(left,0,100)||!integer(exchanges,0,1)||!integer(tens,0,10)||!integer(ones,0,19)||exchanges>Math.floor(left/10))return null;
 const availableTens=Math.floor(left/10)-exchanges,availableOnes=left%10+10*exchanges;
 if(tens>availableTens||ones>availableOnes)return null;
 return Object.freeze({availableTens,availableOnes,takenTens:availableTens-tens,takenOnes:availableOnes-ones});
}
export type ArithmeticResponse=Readonly<
 {tens:number;ones:number}|{first:number;second:number}|{numeral:number}|
 {relation:Relation}|{relation:Relation;difference:number}|
 {removed:readonly number[];numeral:number}|{moves:number;numeral:number}|
 {toTen:number;rest:number;numeral:number}|{exchanges:number;tens:number;ones:number}|
 {numeral:number;sameSubtraction:boolean}|{facts:readonly number[]}
>;
type Authored=Readonly<{title:string;objective:string;text:string;hint:string;tasks:readonly [ArithmeticTask,ArithmeticTask,ArithmeticTask,ArithmeticTask]}>;
const topic=(title:string,objective:string,text:string,hint:string,...tasks:[ArithmeticTask,ArithmeticTask,ArithmeticTask,ArithmeticTask]):Authored=>Object.freeze({title,objective,text,hint,tasks:Object.freeze(tasks.map(t=>Object.freeze(t))) as Authored['tasks']});
const compose=(target:number):ArithmeticTask=>({kind:'compose',target});
const split=(target:number):ArithmeticTask=>({kind:'split',target});
const shift=(start:number,delta:number):ArithmeticTask=>({kind:'shift-ten',start,delta});
const compare=(left:number,right:number):ArithmeticTask=>({kind:'compare',left,right});
const difference=(left:number,right:number):ArithmeticTask=>({kind:'difference',left,right});
const take=(objects:number,remove:number):ArithmeticTask=>({kind:'take',objects,remove});
const walk=(start:number,delta:number):ArithmeticTask=>({kind:'walk',start,delta});
const complement=(given:number,target:5|10):ArithmeticTask=>({kind:'complement',given,target});
const bridge=(left:number,right:number):ArithmeticTask=>({kind:'bridge',left,right});
const regroup=(left:number,op:Op,right:number):ArithmeticTask=>({kind:'regroup',left,op,right});
const missing=(left:Expression,right:EquationRight):ArithmeticTask=>({kind:'missing',left:Object.freeze(left),right:typeof right==='object'&&right!==null?Object.freeze(right):right});
const turn=(left:number,right:number):ArithmeticTask=>({kind:'turn',left,right});
const family=(left:number,right:number):ArithmeticTask=>({kind:'family',left,right});
export const arithmeticTasks=Object.freeze({
 'make-a-number':topic('Make a Number','Construct equivalent quantities','Make the number.','Ten ones are worth one ten.',compose(14),compose(23),compose(40),compose(105)),
 'break-apart-a-number':topic('Break Apart a Number','Conserve total while partitioning','Split the number.','Move pieces to the other group.',split(14),split(25),split(40),split(105)),
 'ten-more-and-ten-less':topic('Ten More and Ten Less','Add or subtract a decade without changing ones','Find the number.','Change the tens.',shift(24,10),shift(38,-10),shift(69,10),shift(100,-10)),
 'compare-numbers':topic('Compare Numbers','Compare quantities including equality','Pick the sign.','Compare the tens first.',compare(24,42),compare(62,26),compare(70,70),compare(99,100)),
 'take-away':topic('Take Away','Remove a specified subset and find remainder','Take some away.','Move the ones you take away.',take(6,2),take(9,4),take(12,5),take(8,8)),
 'count-on':topic('Count On','Add by counting forward from a known quantity','Jump forward.','Start at the first number.',walk(4,3),walk(8,5),walk(13,4),walk(16,4)),
 'count-back':topic('Count Back','Subtract by counting backward from a known quantity','Jump back.','Start at the first number.',walk(7,-3),walk(13,-5),walk(16,-7),walk(5,-5)),
 'make-five-and-ten':topic('Make Five and Ten','Complements and bridge-ten decomposition','Fill the gap.','Fill a frame before using the rest.',complement(3,5),complement(6,10),complement(2,5),bridge(8,5)),
 'adding-with-tens-and-ones':topic('Adding with Tens and Ones','Join decimal quantities and exchange when required','Join the pieces.','Trade ten ones for one ten.',regroup(23,'+',14),regroup(28,'+',17),regroup(42,'+',36),regroup(56,'+',38)),
 'taking-away-with-tens-and-ones':topic('Taking Away with Tens and Ones','Subtract decimal quantities and exchange when required','Take away the pieces.','Trade a ten for ten ones if needed.',regroup(37,'-',14),regroup(42,'-',17),regroup(86,'-',35),regroup(60,'-',27)),
 'add-and-subtract-tens':topic('Add and Subtract Tens','Change a quantity by multiple tens','Move tens.','Count in tens.',shift(20,30),shift(80,-40),shift(60,40),shift(50,-50)),
 'more-or-less':topic('More or Less','Compare quantities and quantify the difference','Which has more? How many more?','Pair the ones.',difference(5,3),difference(4,7),difference(9,9),difference(12,5)),
 'find-the-missing-number':topic('Find the Missing Number','Solve for a missing start, change or result on either side','Fill the box.','Make both sides the same.',missing([null,'+',4],9),missing([9,'-',null],5),missing([6,'+',7],null),missing([5,'+',7],[8,'+',null])),
 'turn-it-around':topic('Turn It Around','Addition is invariant under operand reversal; subtraction generally is not','Turn the numbers around.','Try joining the groups in both orders.',turn(5,2),turn(7,3),turn(8,4),turn(6,6)),
 'addition-and-subtraction-families':topic('Addition and Subtraction Families','Select distinct related inverse facts','Pick the matching facts.','Use the two parts and the whole.',family(2,5),family(3,6),family(4,4),family(0,8))
});
export const relationOf=(a:number,b:number):Relation=>a===b?'=':a<b?'<':'>';
export const regroupExchanges=(t:Extract<ArithmeticTask,{kind:'regroup'}>)=>t.op==='+'?Number(t.left%10+t.right%10>=10):Number(t.left%10<t.right%10);
export const arithmeticValue=(a:number,op:Op,b:number)=>op==='+'?a+b:a-b;
const exprValue=(e:Expression,n:number)=>arithmeticValue(e[0]??n,e[1],e[2]??n);
export const missingMatches=(t:Extract<ArithmeticTask,{kind:'missing'}>,n:number)=>exprValue(t.left,n)===(Array.isArray(t.right)?exprValue(t.right as Expression,n):t.right??n);
export function familyFacts(t:Extract<ArithmeticTask,{kind:'family'}>):readonly Readonly<{text:string;member:boolean}>[]{
 const a=t.left,b=t.right,c=a+b;
 const valid=[`${a} + ${b} = ${c}`,`${b} + ${a} = ${c}`,`${c} − ${a} = ${b}`,`${c} − ${b} = ${a}`];
 // Deduplicate equal parts and zero identities, and include wrong facts, not labels.
 const wrong=[`${a} + ${b} = ${c+1}`,`${c} − ${a} = ${b+1}`,`${c+1} + 1 = ${c+2}`];
 return Object.freeze([...new Set([valid[0]!,wrong[0]!,...valid.slice(1),wrong[1]!,wrong[2]!])].map(text=>Object.freeze({text,member:valid.includes(text)})));
}
export function evaluateArithmetic(t:ArithmeticTask,v:Record<string,unknown>):Result<Readonly<{response:ArithmeticResponse;correct:boolean}>>{
 const invalid=()=>fail('INVALID_RESPONSE','response');
 const shape=(fields:string[])=>keys(v,fields,'response').ok;
 const result=(response:ArithmeticResponse,correct:boolean)=>ok(Object.freeze({response:Object.freeze(response),correct}));
 switch(t.kind){
 case 'compose':{
  if(!shape(['tens','ones'])||!integer(v.tens,0,12)||!integer(v.ones,0,120)||v.tens*10+v.ones>120)return invalid();
  return result({tens:v.tens,ones:v.ones},v.tens*10+v.ones===t.target);
 }
 case 'split':{
  if(!shape(['first','second'])||!integer(v.first,0,120)||!integer(v.second,0,120)||v.first+v.second!==t.target)return invalid();
  return result({first:v.first,second:v.second},v.first>0&&v.second>0&&v.first+v.second===t.target);
 }
 case 'shift-ten':case 'complement':case 'missing':{
  if(!shape(['numeral'])||!integer(v.numeral,0,t.kind==='complement'?t.target-t.given:120))return invalid();
  return result({numeral:v.numeral},t.kind==='shift-ten'?v.numeral===t.start+t.delta:t.kind==='complement'?v.numeral===t.target-t.given:missingMatches(t,v.numeral));
 }
 case 'compare':case 'difference':{
  if(!shape(t.kind==='compare'?['relation']:['relation','difference'])||!(v.relation==='<'||v.relation==='='||v.relation==='>'))return invalid();
  const correct=v.relation===relationOf(t.left,t.right);
  if(t.kind==='compare')return result({relation:v.relation},correct);
  if(!integer(v.difference,0,120))return invalid();return result({relation:v.relation,difference:v.difference},correct&&v.difference===Math.abs(t.left-t.right));
 }
 case 'take':{
  if(!shape(['removed','numeral'])||!uniqueInts(v.removed,0,t.objects-1,t.objects)||!integer(v.numeral,0,20))return invalid();
  return result({removed:Object.freeze([...v.removed]),numeral:v.numeral},v.removed.length===t.remove&&v.numeral===t.objects-t.remove);
 }
 case 'walk':{
  if(!shape(['moves','numeral'])||!integer(v.moves,-20,20)||!integer(v.numeral,0,20)||t.start+v.moves<0||t.start+v.moves>20)return invalid();
  return result({moves:v.moves,numeral:v.numeral},v.moves===t.delta&&v.numeral===t.start+t.delta);
 }
 case 'bridge':{
  if(!shape(['toTen','rest','numeral'])||!integer(v.toTen,0,Math.min(t.right,10-t.left))||!integer(v.rest,0,t.right)||!integer(v.numeral,0,20))return invalid();
  return result({toTen:v.toTen,rest:v.rest,numeral:v.numeral},t.left+v.toTen===10&&v.toTen+v.rest===t.right&&v.numeral===t.left+t.right);
 }
 case 'regroup':{
  if(!shape(['exchanges','tens','ones'])||!integer(v.exchanges,0,1)||!integer(v.tens,0,10)||!integer(v.ones,0,19)||v.tens*10+v.ones>100)return invalid();
  if(v.exchanges===1&&(t.op==='+'?t.left%10+t.right%10<10:t.left<10))return invalid();
  if(t.op==='-'&&!subtractionPieces(t.left,v.exchanges,v.tens,v.ones))return invalid();
  const total=arithmeticValue(t.left,t.op,t.right);
  return result({exchanges:v.exchanges,tens:v.tens,ones:v.ones},v.exchanges===regroupExchanges(t)&&v.tens===Math.floor(total/10)&&v.ones===total%10);
 }
 case 'turn':{
  if(!shape(['numeral','sameSubtraction'])||!integer(v.numeral,0,20)||typeof v.sameSubtraction!=='boolean')return invalid();
  return result({numeral:v.numeral,sameSubtraction:v.sameSubtraction},v.numeral===t.left+t.right&&v.sameSubtraction===(t.left===t.right));
 }
 case 'family':{
  const facts=familyFacts(t);if(!shape(['facts'])||!uniqueInts(v.facts,0,facts.length-1,facts.length))return invalid();
  const selected=[...v.facts].sort((a,b)=>a-b);return result({facts:Object.freeze(selected)},facts.every((f,i)=>selected.includes(i)===f.member));
 }
 }
}
