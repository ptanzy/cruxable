import type {SessionOnlyId} from '../../../packages/learner-data/src/session-only';
export const lessonCards=[
 {id:'lesson-count-the-objects',title:'Count the Objects',description:'Count each one.',symbol:'●●●'},
 {id:'lesson-groups-of-ten',title:'Groups of Ten',description:'Make a group of ten.',symbol:'10'},
 {id:'lesson-tens-and-ones',title:'Tens and Ones',description:'Make a number.',symbol:'10 + 1'},
 {id:'lesson-number-partners',title:'Number Partners',description:'Find two ways.',symbol:'3 + 2'},
 {id:'lesson-put-together',title:'Add Together',description:'Join two groups.',symbol:'+'},
 {id:'lesson-same-amount',title:'Same Amount',description:'Make equal groups.',symbol:'='},
 {id:'lesson-how-many',title:'How Many?',description:'Count the counters.',symbol:'●?'},
 {id:'lesson-read-the-number',title:'Read the Number',description:'Match the pieces.',symbol:'42'},
 {id:'lesson-write-the-number',title:'Write the Number',description:'Write the number.',symbol:'123'},
 {id:'lesson-count-on-and-back',title:'Count On and Back',description:'Find the next number.',symbol:'↔'},
 {id:'lesson-numbers-to-120',title:'Numbers to 120',description:'Put numbers in order.',symbol:'120'},
 {id:'lesson-make-a-number',title:'Make a Number',description:'Make the number.',symbol:'10 + 5'},
 {id:'lesson-break-apart-a-number',title:'Break Apart a Number',description:'Split the number.',symbol:'20 → 10 + 10'},
 {id:'lesson-ten-more-and-ten-less',title:'Ten More and Ten Less',description:'Add or take ten.',symbol:'±10'},
 {id:'lesson-compare-numbers',title:'Compare Numbers',description:'Which is more?',symbol:'< = >'},
 {id:'lesson-take-away',title:'Take Away',description:'Move some away.',symbol:'−'},
 {id:'lesson-count-on',title:'Count On',description:'Jump forward.',symbol:'→'},
 {id:'lesson-count-back',title:'Count Back',description:'Jump back.',symbol:'←'},
 {id:'lesson-make-five-and-ten',title:'Make Five and Ten',description:'Fill the frame.',symbol:'5 · 10'},
 {id:'lesson-adding-with-tens-and-ones',title:'Adding with Tens and Ones',description:'Join and trade.',symbol:'+'},
 {id:'lesson-taking-away-with-tens-and-ones',title:'Taking Away with Tens and Ones',description:'Trade and take away.',symbol:'−'},
 {id:'lesson-add-and-subtract-tens',title:'Add and Subtract Tens',description:'Move tens.',symbol:'10'},
 {id:'lesson-more-or-less',title:'More or Less',description:'Compare the groups.',symbol:'↔'},
 {id:'lesson-find-the-missing-number',title:'Find the Missing Number',description:'Fill the gap.',symbol:'?'},
 {id:'lesson-turn-it-around',title:'Turn It Around',description:'Swap the numbers.',symbol:'↔'},
 {id:'lesson-addition-and-subtraction-families',title:'Addition and Subtraction Families',description:'Find the matching facts.',symbol:'+ −'}
] as const satisfies readonly Card[];
export const toolCards=[
 {id:'explore-number-pieces',title:'Number Pieces',description:'Make numbers with pieces.',symbol:'▦'},
 {id:'explore-number-frames',title:'Number Frames',description:'Fill the frames.',symbol:'▥'},
 {id:'explore-number-chart',title:'Number Chart',description:'Find number patterns.',symbol:'123'},
 {id:'explore-balance-tool',title:'Balance Tool',description:'Make both sides equal.',symbol:'='},
 {id:'explore-number-rack',title:'Number Rack',description:'Slide the beads.',symbol:'●●◆◆'},
 {id:'explore-number-line',title:'Number Line',description:'Jump along numbers.',symbol:'↔'},
 {id:'explore-number-balancer',title:'Number Balancer',description:'Move digits. Keep the total.',symbol:'='}
] as const satisfies readonly Card[];
export type Card={id:SessionOnlyId;title:string;description:string;symbol:string};
export function ordinaryCard(id:SessionOnlyId):Card|undefined{return [...lessonCards,...toolCards].find(c=>c.id===id);}

/** Each visible page fits the existing seven-slot repository read cap.
 * Keep this purely catalog metadata, not an activity/authoring definition. */
const unitSpecs=[
 {title:'Numbers',ids:['lesson-count-the-objects','lesson-how-many','lesson-read-the-number','lesson-write-the-number','lesson-count-on-and-back','lesson-numbers-to-120']},
 {title:'Tens and Ones',ids:['lesson-groups-of-ten','lesson-tens-and-ones','lesson-make-a-number','lesson-break-apart-a-number','lesson-ten-more-and-ten-less','lesson-compare-numbers']},
 {title:'Adding and Taking Away',ids:['lesson-put-together','lesson-take-away','lesson-count-on','lesson-count-back','lesson-make-five-and-ten','lesson-adding-with-tens-and-ones','lesson-taking-away-with-tens-and-ones','lesson-add-and-subtract-tens']},
 {title:'Number Relationships',ids:['lesson-same-amount','lesson-more-or-less','lesson-find-the-missing-number','lesson-number-partners','lesson-turn-it-around','lesson-addition-and-subtraction-families']}
] as const satisfies readonly {title:string;ids:readonly SessionOnlyId[]}[];
export const lessonPages=Object.freeze(unitSpecs.flatMap(unit=>{
 const cards=unit.ids.map(id=>{const c=ordinaryCard(id);if(!c)throw Error('Missing lesson card');return c;});
 return Array.from({length:Math.ceil(cards.length/7)},(_,i)=>Object.freeze({title:unit.title+(cards.length>7?` · ${i+1}`:''),cards:Object.freeze(cards.slice(i*7,(i+1)*7))}));
}));
