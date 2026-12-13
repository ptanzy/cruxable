/** Versioned, provisional first relational-equality content. No diagnostic reasoning. */
export const equalityVersion=1 as const;
export const phases=['check','application','reassessment'] as const;
export type AssessmentPhase=typeof phases[number];
export type Choice='yes'|'no';
export type TaskDemandProfile=Readonly<{target:'math.number.equality';aspect:'same-value'|'symmetry'|'equivalent-expressions';supporting:readonly ('quantity-comparison'|'addition'|'symbol-recognition')[];representation:'concrete'|'symbolic';reading:'short-prompt';interaction:'binary-choice'}>;
export type EqualityTask=Readonly<{id:string;left:readonly number[];right:readonly number[];demand:TaskDemandProfile}>;
function task(id:string,left:number[],right:number[],aspect:TaskDemandProfile['aspect']):EqualityTask{
 const concrete=aspect==='same-value';
 return Object.freeze({id,left:Object.freeze(left),right:Object.freeze(right),demand:Object.freeze({target:'math.number.equality',aspect,supporting:Object.freeze(concrete?['quantity-comparison'] as const:['addition','symbol-recognition'] as const),representation:concrete?'concrete':'symbolic',reading:'short-prompt',interaction:'binary-choice'})});
}
// Six deliberately authored contrast items per set. Separate items, not random-seed
// repeats. Novel within this catalog does not prove generalization or retention.
const sets:Readonly<Record<AssessmentPhase,readonly EqualityTask[]>>=Object.freeze({
 check:Object.freeze([task('c1',[3],[3],'same-value'),task('c2',[4],[5],'same-value'),task('c3',[7],[3,4],'symmetry'),task('c4',[6],[2,3],'symmetry'),task('c5',[2,4],[3,2],'equivalent-expressions'),task('c6',[1,4],[2,3],'equivalent-expressions')]),
 application:Object.freeze([task('a1',[7],[5],'same-value'),task('a2',[6],[6],'same-value'),task('a3',[8],[5,3],'symmetry'),task('a4',[7],[2,4],'symmetry'),task('a5',[3,4],[5,2],'equivalent-expressions'),task('a6',[1,6],[4,4],'equivalent-expressions')]),
 reassessment:Object.freeze([task('r1',[4],[4],'same-value'),task('r2',[6],[7],'same-value'),task('r3',[9],[4,4],'symmetry'),task('r4',[8],[2,6],'symmetry'),task('r5',[3,5],[6,2],'equivalent-expressions'),task('r6',[2,5],[1,5],'equivalent-expressions')])
});
export function equalityTasks(phase:AssessmentPhase):readonly EqualityTask[]{return sets[phase];}
export function correctChoice(t:EqualityTask):Choice{return t.left.reduce((a,b)=>a+b,0)===t.right.reduce((a,b)=>a+b,0)?'yes':'no';}
export const equalityExperiences=Object.freeze([
 Object.freeze({id:'equality-bridge',version:1,purpose:'teaching',format:'exercise',support:'demonstration',target:'math.number.equality'}),
 Object.freeze({id:'balance-it',version:1,purpose:'practice',format:'game',support:'answer-cues',target:'math.number.equality'}),
 Object.freeze({id:'equality-check',version:1,purpose:'assessment',format:'exercise',support:'no-answer-cues',target:'math.number.equality'})
] as const);
