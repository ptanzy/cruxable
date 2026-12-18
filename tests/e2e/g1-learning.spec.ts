import {test,expect} from '@playwright/test';
import {lessonCards,toolCards} from '../../apps/elementary/src/ordinary-catalog-data';
test('G1 ordinary sessions: actual IndexedDB, legacy certification, backup, isolation and fail-closed recovery',async({page})=>{
 test.setTimeout(120000);await page.goto('http://127.0.0.1:5176/tests/fixtures/g1/session-only.html');const result=page.locator('#result');await expect(result).not.toHaveText('running',{timeout:110000});const output=await result.textContent();expect(output).not.toContain('FAIL');expect(JSON.parse(output!).checks).toHaveLength(12);expect(JSON.parse(output!).checks).toContain('ordinary-restart-fenced-and-abandoned');expect(JSON.parse(output!).checks).toContain('balancer-session-isolation-and-exact-move');expect(JSON.parse(output!).checks).toContain('balancer-explore-independent-slot');
});
test('G1 guest lesson, Number Patterns, both catalogs and narrow layout',async({page})=>{
 await page.goto('/#/math/learn');await expect(page.locator('.g1-catalog-card')).toHaveCount(6);await page.getByRole('link',{name:'Learn — Count the Objects'}).click();await expect(page.getByRole('heading',{level:1})).toHaveText('Count the Objects');await page.getByRole('button',{name:'Next',exact:true}).click();
 for(let i=1;i<=5;i++)await page.getByRole('button',{name:`Counter ${i}`,exact:true}).click();await page.getByRole('textbox',{name:'How many?',exact:true}).fill('5');await page.getByRole('button',{name:'Check',exact:true}).click();await expect(page.getByText('You did it!',{exact:true})).toBeVisible();await expect(page.getByRole('region',{name:'Save status'})).toHaveCount(0);
 await page.getByRole('link',{name:'Back to Learn'}).click();await page.getByRole('navigation',{name:'Math modes'}).getByRole('link',{name:'Explore'}).click();await expect(page.locator('.g1-catalog-card')).toHaveCount(7);await page.getByRole('link',{name:'Explore — Number Chart'}).click();await expect(page.locator('.g1-chart li')).toHaveCount(120);await page.getByRole('button',{name:'Patterns',exact:true}).click();await page.getByRole('button',{name:'7',exact:true}).click();await expect(page.locator('.g1-chart li')).toHaveCount(100);await expect(page.locator('.g1-chart .marked')).toHaveCount(14);await expect(page.locator('.g1-chart .marked').first()).toContainText('7');await page.setViewportSize({width:320,height:640});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByRole('link',{name:'Back to Explore'}).click();await page.getByRole('link',{name:'Explore — Number Frames'}).click();await page.getByRole('button',{name:'Frame 1, cell 1: empty'}).click();await expect(page.getByRole('button',{name:'Frame 1, cell 1: blue counter'})).toBeVisible();await page.getByRole('button',{name:'Undo',exact:true}).click();await expect(page.getByRole('button',{name:'Frame 1, cell 1: empty'})).toBeVisible();
});
test('G1 registered learner keeps lesson and chart sessions separate across reload and guest switch',async({page})=>{
 test.setTimeout(120000);await page.goto('/');await page.locator('.wu06-entry > button').click();await page.getByRole('button',{name:'Manage account (synthetic)'}).click();await page.getByRole('button',{name:'Sign in with synthetic identity'}).click();
 await page.getByRole('button',{name:'Device access',exact:true}).click();await page.getByRole('button',{name:'Activate this device'}).click();await page.getByRole('button',{name:'Learner profiles',exact:true}).click();await page.getByRole('button',{name:'Add learner',exact:true}).click();await page.getByRole('group',{name:'Create a learner profile'}).getByLabel('Nickname').fill('G1 Tester');await page.getByRole('button',{name:'Create learner'}).click();await page.getByRole('button',{name:'Device access',exact:true}).click();await page.getByRole('switch',{name:'Allow learner access for G1 Tester'}).click();await expect(page.getByRole('switch',{name:'Allow learner access for G1 Tester'})).toHaveAttribute('aria-checked','true');await page.getByRole('button',{name:'Back to learner selection'}).click();await page.getByRole('button',{name:'Select G1 Tester',exact:true}).click();await expect(page.getByRole('dialog')).toHaveCount(0);
 const saved=()=>expect(page.getByRole('region',{name:'Save status'})).toContainText('Progress saved on this device.');
 await page.getByRole('link',{name:'Mathematics',exact:true}).click();await page.getByRole('link',{name:'Learn',exact:true}).click();await page.getByRole('link',{name:'Learn — Count the Objects'}).click();await saved();await page.getByRole('button',{name:'Next',exact:true}).click();await saved();await expect(page.getByText('Step 2 of 5')).toBeVisible();await page.getByRole('link',{name:'Back to Learn'}).click();await expect(page.getByRole('link',{name:'Continue — Count the Objects'})).toBeVisible();
 await page.getByRole('navigation',{name:'Math modes'}).getByRole('link',{name:'Explore'}).click();await page.getByRole('link',{name:'Explore — Number Chart'}).click();await saved();await page.getByRole('button',{name:'Patterns',exact:true}).click();await saved();await page.getByRole('button',{name:'7',exact:true}).click();await saved();await expect(page.locator('.g1-chart .marked')).toHaveCount(14);
 await page.reload();await saved();await expect(page.locator('.g1-chart .marked')).toHaveCount(14);await page.getByRole('link',{name:'Back to Explore'}).click();await page.getByRole('navigation',{name:'Math modes'}).getByRole('link',{name:'Learn'}).click();await page.getByRole('link',{name:'Continue — Count the Objects'}).click();await saved();await expect(page.getByText('Step 2 of 5')).toBeVisible();
 await page.locator('.wu06-entry > button').click();await page.getByRole('button',{name:'Play as guest'}).click();await expect(page.getByRole('heading',{level:1})).toHaveText('Learn Math');await page.getByRole('link',{name:'Learn — Count the Objects'}).click();await expect(page.getByText('Step 1 of 5')).toBeVisible();await expect(page.getByRole('region',{name:'Save status'})).toHaveCount(0);
});
test('G1 concrete counter movement conserves objects and preserves keyboard focus',async({page})=>{
 await page.goto('/#/math/learn/lesson-groups-of-ten');await page.getByRole('button',{name:'Next',exact:true}).click();
 const board=page.locator('.g1-counter-board');await expect(board.getByRole('button')).toHaveCount(12);const first=board.getByRole('button',{name:'Counter 1',exact:true});await first.focus();await first.press('Enter');await expect(first).toHaveAttribute('aria-pressed','true');await expect(first).toBeFocused();await expect(board.getByRole('button')).toHaveCount(12);
 await first.press('Space');await expect(first).toHaveAttribute('aria-pressed','false');await expect(first).toBeFocused();
 for(let i=1;i<=10;i++)await board.getByRole('button',{name:`Counter ${i}`,exact:true}).click();await expect(board.locator('button[aria-pressed=true]')).toHaveCount(10);await expect(board.getByRole('button')).toHaveCount(12);await page.getByRole('textbox',{name:'Left over',exact:true}).fill('2');await page.getByRole('button',{name:'Check',exact:true}).click();await expect(page.getByText('You did it!',{exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Next',exact:true})).toBeFocused();await page.getByRole('button',{name:'Next',exact:true}).click();await expect(page.getByRole('heading',{name:'See the numbers.'})).toBeFocused();
});

test('G1-02 grouped Numbers, rack and line interactions',async({page})=>{
 await page.goto('/#/math/learn');await expect(page.getByRole('button',{name:'Numbers',exact:true})).toHaveAttribute('aria-pressed','true');await expect(page.locator('.g1-catalog-card')).toHaveCount(6);await page.getByRole('button',{name:'Tens and Ones',exact:true}).click();await expect(page.locator('.g1-catalog-card')).toHaveCount(6);await page.getByRole('button',{name:'Numbers',exact:true}).click();await page.getByRole('link',{name:'Learn — Write the Number'}).click();await page.getByRole('button',{name:'Next',exact:true}).click();await page.getByRole('button',{name:'4',exact:true}).click();await page.getByRole('button',{name:'0',exact:true}).click();await page.getByRole('button',{name:'Check',exact:true}).click();await expect(page.getByText('You did it!',{exact:true})).toBeVisible();
 await page.goto('/#/math/explore/explore-number-rack');await page.getByRole('region',{name:'Rack row 1',exact:true}).getByText('More controls',{exact:true}).click();await page.getByRole('region',{name:'Rack row 2',exact:true}).getByText('More controls',{exact:true}).click();await page.getByRole('button',{name:'Move five left in row 1'}).click();await page.getByRole('button',{name:'Move five left in row 2'}).click();await expect(page.getByText('5 + 5 = 10',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Undo',exact:true}).click();await expect(page.getByText('5 + 0 = 5',{exact:true})).toBeVisible();await page.getByText('Try a challenge',{exact:true}).click();const target=Number((await page.locator('.g1-discovery p').first().textContent())!.match(/\d+/)![0]);await page.getByRole('button',{name:`Row 2, bead ${target-5}: right`,exact:true}).click();await expect(page.getByText(`5 + ${target-5} = ${target}`,{exact:true})).toBeVisible();await page.getByRole('button',{name:'Check my way'}).click();await expect(page.getByText('1 of 2 ways found')).toBeVisible();page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'New challenge',exact:true}).click();await expect(page.getByText('0 of 2 ways found')).toBeVisible();await expect(page.getByText(`5 + ${target-5} = ${target}`,{exact:true})).toBeVisible();
 await page.goto('/#/math/explore/explore-number-line');await page.getByText('More controls',{exact:true}).click();await expect(page.getByRole('button',{name:'Jump 1 back'})).toBeDisabled();await page.getByRole('button',{name:'Jump 10 forward'}).click();await expect(page.getByText('At 10',{exact:true})).toBeVisible();await page.getByLabel('Start at').selectOption('120');await page.getByRole('button',{name:'Go',exact:true}).click();await expect(page.getByText('At 120',{exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Jump 1 forward'})).toBeDisabled();await page.getByRole('button',{name:'Jump 10 back'}).click();await expect(page.getByText('At 110',{exact:true})).toBeVisible();await page.setViewportSize({width:320,height:640});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('G1-02 arithmetic catalogs, explicit exchange and missing-value responses',async({page})=>{
 await page.goto('/#/math/learn');await page.getByRole('button',{name:'Adding and Taking Away · 1',exact:true}).click();await expect(page.locator('.g1-catalog-card')).toHaveCount(7);await page.getByRole('button',{name:'Adding and Taking Away · 2',exact:true}).click();await expect(page.locator('.g1-catalog-card')).toHaveCount(1);
 await page.goto('/#/math/learn/lesson-adding-with-tens-and-ones');await page.getByRole('button',{name:'Next',exact:true}).click();const together=page.getByRole('region',{name:'Together',exact:true}),add=page.getByRole('region',{name:'Add these',exact:true}),trade=page.getByRole('button',{name:'Trade ten ones',exact:true});await expect(trade).toBeDisabled();await add.getByRole('button',{name:'Move ten 1 from Add these',exact:true}).click();for(let i=0;i<7;i++)await add.getByRole('button',{name:'Move one 1 from Add these',exact:true}).click();await expect(together.getByRole('group',{name:'3 tens and 15 ones'})).toBeVisible();await page.getByRole('button',{name:'Check',exact:true}).click();await expect(page.getByText('Try again.',{exact:true})).toBeVisible();await trade.click();await expect(together.getByRole('group',{name:'4 tens and 5 ones'})).toBeVisible();await page.getByRole('button',{name:'Check',exact:true}).click();await expect(page.getByText('You did it!',{exact:true})).toBeVisible();
 await page.goto('/#/math/learn/lesson-find-the-missing-number');await page.getByRole('button',{name:'Next',exact:true}).click();await page.getByRole('region',{name:'Find the Missing Number',exact:true}).getByRole('textbox',{name:'Missing number'}).fill('3');await page.getByRole('button',{name:'Check',exact:true}).click();await expect(page.getByText('Try again.',{exact:true})).toBeVisible();await page.getByRole('region',{name:'Find the Missing Number',exact:true}).getByRole('textbox',{name:'Missing number'}).fill('4');await page.getByRole('button',{name:'Check',exact:true}).click();await expect(page.getByText('You did it!',{exact:true})).toBeVisible();
});

test('G1 regroup subtraction moves conserved pieces and supports correction',async({page})=>{
 await page.goto('/#/math/learn/lesson-taking-away-with-tens-and-ones');await page.getByRole('button',{name:'Next',exact:true}).click();const board=page.locator('.g1-subtraction-board');
 await expect(board.getByRole('group',{name:'4 tens and 2 ones'})).toBeVisible();await page.getByRole('button',{name:'Trade a ten',exact:true}).click();await expect(board.getByRole('group',{name:'3 tens and 12 ones'})).toBeVisible();
 await board.getByRole('button',{name:'Move ten 1 from Left',exact:true}).click();await expect(page.getByRole('button',{name:'Undo trade'})).toBeDisabled();for(let i=0;i<7;i++)await board.getByRole('button',{name:'Move one 1 from Left',exact:true}).click();
 await expect(board.getByRole('group',{name:'2 tens and 5 ones'})).toBeVisible();await expect(board.getByRole('group',{name:'1 tens and 7 ones'})).toBeVisible();await board.getByRole('button',{name:'Move one 1 from Taken away',exact:true}).click();await page.getByRole('button',{name:'Check',exact:true}).click();await expect(page.getByText('Try again.',{exact:true})).toBeVisible();await board.getByRole('button',{name:'Move one 1 from Left',exact:true}).click();await page.getByRole('button',{name:'Check',exact:true}).click();await expect(page.getByText('You did it!',{exact:true})).toBeVisible();
});
test('G1 guest lesson retry cap offers confirmed restart without leaving activity',async({page})=>{
 test.setTimeout(120000);await page.goto('/#/math/learn/lesson-same-amount');await page.getByRole('button',{name:'Next',exact:true}).click();const check=page.getByRole('button',{name:'Check',exact:true});for(let i=0;i<32;i++)await check.click();const restart=page.getByRole('button',{name:'Start new lesson',exact:true});await expect(restart).toBeVisible();page.once('dialog',d=>d.dismiss());await restart.click();await expect(restart).toBeVisible();page.once('dialog',d=>d.accept());await restart.click();await expect(page.getByText('Step 1 of 5')).toBeVisible();await expect(page.getByRole('region',{name:'Save status'})).toHaveCount(0);
});

test('Number Rack keeps all ten beads on each rail at narrow widths',async({page})=>{
 await page.setViewportSize({width:320,height:640});await page.goto('/#/math/explore/explore-number-rack');const row=page.getByRole('region',{name:'Rack row 1',exact:true});await expect(row.getByRole('button',{name:/Row 1, bead/})).toHaveCount(10);await row.getByText('More controls',{exact:true}).click();await row.getByRole('button',{name:'Move five left in row 1'}).click();await expect(row.getByText('Left: 5 · Right: 5',{exact:true})).toBeVisible();await expect(row.getByRole('button',{name:/Row 1, bead.*left/})).toHaveCount(5);
 const geometry=await row.locator('.g1-rack-scroll').evaluate(el=>({scrollWidth:el.scrollWidth,clientWidth:el.clientWidth,rows:new Set([...el.querySelectorAll('button')].map(b=>Math.round(b.getBoundingClientRect().y))).size}));expect(geometry.rows).toBe(1);expect(geometry.scrollWidth).toBeGreaterThan(geometry.clientWidth);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('R02 interactive Learn examples conserve counters, reset between steps and do not submit answers',async({page})=>{
 await page.goto('/#/math/learn/lesson-groups-of-ten');const board=page.locator('.g1-counter-board');await expect(board.getByRole('button')).toHaveCount(10);const trade=page.getByRole('button',{name:'Trade ten ones',exact:true});await expect(trade).toBeDisabled();for(let i=1;i<=10;i++)await board.getByRole('button',{name:`Counter ${i}`,exact:true}).click();await trade.click();await expect(board).toHaveCount(0);await expect(page.getByRole('img',{name:'1 tens and 0 ones',exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Check',exact:true})).toHaveCount(0);await page.getByRole('button',{name:'Reset example'}).click();await expect(board.getByRole('button')).toHaveCount(10);await page.getByRole('button',{name:'Next',exact:true}).click();await expect(board.getByRole('button')).toHaveCount(12);await expect(board.locator('button[aria-pressed=true]')).toHaveCount(0);
});
test('R02 frame cells and checked feedback preserve independent response boundaries',async({page})=>{
 await page.goto('/#/math/learn/lesson-make-five-and-ten');await page.getByRole('button',{name:'Cell 4: empty',exact:true}).click();await expect(page.getByText('4 filled. 1 empty.',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Next',exact:true}).click();const explanation=page.locator('.g1-checked-explanation');await expect(explanation).toHaveCount(0);await page.getByRole('button',{name:'Cell 7: empty',exact:true}).click();await page.getByRole('button',{name:'Cell 8: empty',exact:true}).click();await page.getByRole('button',{name:'Cell 9: empty',exact:true}).click();await page.getByRole('button',{name:'Check',exact:true}).click();await expect(explanation).toHaveText('9 filled. 1 empty.');await expect(page.getByRole('img',{name:'Last check: 9 filled, 1 empty',exact:true})).toBeVisible();await page.getByRole('button',{name:'Cell 10: empty',exact:true}).click();await expect(explanation).toHaveText('9 filled. 1 empty.');await page.getByRole('button',{name:'Check',exact:true}).click();await expect(page.getByText('You did it!',{exact:true})).toBeVisible();await expect(explanation).toHaveCount(0);
});
test('R02 large number input uses bounded production and keypad instead of a long dropdown',async({page})=>{
 await page.goto('/#/math/learn/lesson-count-on-and-back');await page.getByRole('button',{name:'Next',exact:true}).click();const answer=page.getByRole('textbox',{name:'Next number',exact:true});const check=page.getByRole('button',{name:'Check',exact:true});await answer.fill('121');await expect(check).toBeDisabled();await answer.fill('015');await expect(check).toBeDisabled();await page.getByRole('button',{name:'Clear',exact:true}).click();const pad=page.getByRole('group',{name:'Next number keypad',exact:true});await pad.getByRole('button',{name:'1',exact:true}).click();await pad.getByRole('button',{name:'5',exact:true}).click();await expect(answer).toHaveValue('15');await check.click();await expect(page.getByText('You did it!',{exact:true})).toBeVisible();await page.setViewportSize({width:320,height:640});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('Explore chart separates manual marks from mathematical patterns and offers spatial keyboard navigation',async({page})=>{
 await page.goto('/#/math/explore/explore-number-chart');const chart=page.getByRole('list',{name:'Numbers, 1 to 120'});const number=(n:number)=>chart.getByRole('button',{name:`Number ${n}`,exact:true});await number(10).focus();await number(10).press('ArrowRight');await expect(number(10)).toBeFocused();await number(10).press('ArrowDown');await expect(number(20)).toBeFocused();await number(20).press('Enter');await expect(number(20)).toHaveAttribute('aria-pressed','true');await page.getByRole('button',{name:'Patterns',exact:true}).click();await page.getByRole('button',{name:'7',exact:true}).click();await expect(page.locator('.g1-chart .marked')).toHaveCount(14);await expect(page.getByRole('button',{name:'Number 20',exact:true})).toHaveAttribute('aria-pressed','true');await page.getByRole('button',{name:'Clear marks',exact:true}).click();await expect(page.getByRole('button',{name:'Number 20',exact:true})).toHaveAttribute('aria-pressed','false');await expect(page.locator('.g1-chart .marked')).toHaveCount(14);
});

test('Learn partner splits accept different concrete partitions, without submitting on movement',async({page})=>{
 await page.goto('/#/math/learn/lesson-number-partners');await page.getByRole('button',{name:'Next',exact:true}).click();const first=page.getByRole('region',{name:'First split',exact:true}),second=page.getByRole('region',{name:'Another split',exact:true}),check=page.getByRole('button',{name:'Check',exact:true});await expect(check).toBeDisabled();await first.getByRole('button',{name:'Move counter 1 to first group',exact:true}).press('Enter');await expect(check).toBeDisabled();await second.getByRole('button',{name:'Move counter 1 to first group',exact:true}).click();await second.getByRole('button',{name:'Move counter 2 to first group',exact:true}).click();await expect(first.getByRole('region',{name:'First group',exact:true}).getByRole('button')).toHaveCount(1);await expect(second.getByRole('region',{name:'First group',exact:true}).getByRole('button')).toHaveCount(2);await expect(first.locator('[data-counter]')).toHaveCount(5);await expect(second.locator('[data-counter]')).toHaveCount(5);await expect(page.getByText('You did it!',{exact:true})).toHaveCount(0);await check.click();await expect(page.getByText('You did it!',{exact:true})).toBeVisible();
});

// Presentation-only shell covers every real Learn route, without changing the
// existing independent-response, learner recovery or progress assertions.
test('R03 classroom is shared by all 26 Learn routes and not Explore or Play',async({page})=>{
 test.setTimeout(120000);
 for(const card of lessonCards){
  await page.goto(`/#/math/learn/${card.id}`);
  const classroom=page.getByRole('region',{name:card.title,exact:true});
  await expect(classroom).toHaveClass(/g1-learn-classroom/);
  await expect(classroom.locator('.g1-classroom-scene')).toHaveAttribute('aria-hidden','true');
  await expect(classroom.locator('.g1-activity-header')).toBeVisible();
  await expect(classroom.locator('.g1-activity-title')).toHaveText(card.title);
  await expect(classroom).toHaveCSS('background-image',/learn-classroom-environment-/);
  await expect(classroom.locator('.g1-classroom-surface')).toHaveCSS('background-color','rgb(255, 253, 248)');
  await expect(classroom.getByRole('link',{name:'Back to Learn'})).toBeVisible();
  await expect(classroom.getByRole('progressbar',{name:'Lesson steps complete'})).toHaveAttribute('value','0');
  await expect(classroom.locator('.g1-lesson-prompt h2')).toBeVisible();
  await expect(classroom.getByRole('button',{name:'Next',exact:true})).toBeVisible();
  await page.setViewportSize({width:320,height:640});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.setViewportSize({width:1024,height:768});
  await classroom.getByRole('button',{name:'Next',exact:true}).click();
  await expect(classroom.getByRole('progressbar',{name:'Lesson steps complete'})).toHaveAttribute('value','1');
  await expect(classroom.getByRole('button',{name:'Check',exact:true})).toBeVisible();
  await expect(classroom.getByRole('button',{name:'Show a hint',exact:true})).toBeVisible();
  await expect(classroom.locator('.g1-lesson-prompt h2')).toBeFocused();
  await page.setViewportSize({width:320,height:640});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.setViewportSize({width:1024,height:768});
 }
 await page.goto('/#/math/learn/lesson-count-the-objects');
 await page.getByRole('button',{name:'Next',exact:true}).click();
 await expect(page.getByText('Step 2 of 5',{exact:true})).toBeVisible();
 await expect(page.getByRole('progressbar',{name:'Lesson steps complete'})).toHaveAttribute('value','1');
 await expect(page.locator('.g1-lesson-prompt h2')).toBeFocused();
 await page.goto('/#/math/explore/explore-number-chart');await expect(page.locator('.g1-chart')).toBeVisible();await expect(page.locator('.g1-learn-classroom')).toHaveCount(0);
 await page.goto('/#/math/play/expanded-number-builder');await expect(page.locator('.g1-play-scene')).toBeVisible();await expect(page.locator('.g1-learn-classroom')).toHaveCount(0);
});

// Preserve Explore as a free workspace, not a lesson or a scored Play session.
test('R03 Explore workshop is shared by all seven tools with optional challenges',async({page})=>{
 test.setTimeout(120000);
 for(const card of toolCards){
  await page.goto(`/#/math/explore/${card.id}`);
  const workshop=page.getByRole('region',{name:card.title,exact:true});
  await expect(workshop).toHaveClass(/g1-explore-workshop/);
  await expect(workshop.locator('.g1-explore-shelf')).toHaveAttribute('aria-hidden','true');
  await expect(workshop.locator('.g1-activity-header')).toBeVisible();
  await expect(workshop.locator('.g1-activity-title')).toHaveText(card.title);
  await expect(workshop).toHaveCSS('background-image',/explore-discovery-environment-/);
  await expect(workshop.locator('.g1-explore-prompt')).toBeVisible();
  await expect(workshop.getByRole('link',{name:'Back to Explore'})).toBeVisible();
  await expect(workshop.locator('.g1-explore-bench')).toBeVisible();
  await expect(workshop.getByRole('button',{name:'Clear',exact:true})).toBeVisible();
  await expect(workshop.getByRole('progressbar')).toHaveCount(0);
  if(card.id!=='explore-number-chart'&&card.id!=='explore-number-balancer'){
   const challenge=workshop.locator('details.g1-discovery');await expect(challenge).not.toHaveAttribute('open','');
   await expect(challenge.getByRole('button',{name:'Check my way',includeHidden:true})).toBeHidden();
  }
  await page.setViewportSize({width:320,height:640});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.setViewportSize({width:1024,height:768});
 }
 await page.goto('/#/math/explore/explore-number-frames');
 const frames=page.locator('.g1-frames'),supply=page.locator('.g1-explore-supply');
 expect(await frames.evaluate(el=>!!(el.compareDocumentPosition(document.querySelector('.g1-explore-supply')!)&Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
 await expect(supply.getByRole('heading',{name:'From here'})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Place here'})).toBeVisible();
 await page.getByRole('button',{name:'Frame 1, cell 1: empty',exact:true}).click();
 await expect(page.getByRole('button',{name:'Frame 1, cell 1: blue counter',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Undo',exact:true}).click();await expect(page.getByRole('button',{name:'Frame 1, cell 1: empty',exact:true})).toBeVisible();
 await page.goto('/#/math/explore/explore-number-rack');const row=page.getByRole('region',{name:'Rack row 1',exact:true});
 await expect(row.getByRole('button',{name:'Move five left in row 1',includeHidden:true})).toBeHidden();
 await row.getByRole('button',{name:'Row 1, bead 5: right',exact:true}).press('Enter');await expect(row.getByText('Left: 5 · Right: 5')).toBeVisible();
 await row.getByText('More controls',{exact:true}).press('Enter');await row.getByRole('button',{name:'Move five right in row 1'}).click();await expect(row.getByText('Left: 0 · Right: 10')).toBeVisible();
 await page.goto('/#/math/explore/explore-number-line');await expect(page.getByRole('button',{name:'Jump 10 forward',includeHidden:true})).toBeHidden();
 await page.getByRole('button',{name:'Jump to 10',exact:true}).press('Enter');await expect(page.getByText('At 10',{exact:true})).toBeVisible();
 await page.getByText('More controls',{exact:true}).press('Enter');await page.getByRole('button',{name:'Jump 10 back'}).click();await expect(page.getByText('At 0',{exact:true})).toBeVisible();
 await page.goto('/#/math/learn/lesson-count-the-objects');await expect(page.locator('.g1-learn-classroom')).toBeVisible();await expect(page.locator('.g1-explore-workshop')).toHaveCount(0);
 await page.goto('/#/math/play/expanded-number-builder');await expect(page.locator('.g1-play-scene')).toBeVisible();await expect(page.locator('.g1-explore-workshop')).toHaveCount(0);
});

// Layout and action placement must not replace the response boundary.
test('R05 Learn model and keypad reflow with stable actions and correct numeric production',async({page})=>{
 await page.setViewportSize({width:1440,height:1000});await page.goto('/#/math/learn/lesson-groups-of-ten');
 const surface=page.locator('.g1-classroom-surface'),reset=surface.getByRole('button',{name:'Reset example',exact:true}),next=surface.getByRole('button',{name:'Next',exact:true});
 await expect(reset).toBeVisible();await expect(next).toBeVisible();
 const r=await reset.boundingBox(),n=await next.boundingBox();if(!r||!n)throw Error('missing example actions');expect(Math.abs(r.y-n.y)).toBeLessThanOrEqual(2);expect(r.x+r.width).toBeLessThan(n.x);
 await next.click();const model=surface.locator('.g1-answer-model'),pad=surface.locator('.g1-number-entry'),hint=surface.getByRole('button',{name:'Show a hint',exact:true}),check=surface.getByRole('button',{name:'Check',exact:true});
 await expect(model).toBeVisible();await expect(pad).toBeVisible();await expect(check).toBeDisabled();
 const m=await model.boundingBox(),d=await pad.boundingBox();if(!m||!d)throw Error('missing response geometry');expect(m.x+m.width).toBeLessThanOrEqual(d.x);
 await page.setViewportSize({width:320,height:640});const ms=await model.boundingBox(),ds=await pad.boundingBox();if(!ms||!ds)throw Error('missing narrow response geometry');expect(ms.y+ms.height).toBeLessThanOrEqual(ds.y);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 for(let i=1;i<=10;i++)await model.getByRole('button',{name:`Counter ${i}`,exact:true}).click();await pad.getByRole('button',{name:'2',exact:true}).click();await expect(pad.getByRole('textbox',{name:'Left over',exact:true})).toHaveValue('2');await expect(hint).toBeEnabled();await expect(check).toBeEnabled();await expect(surface.getByText('You did it!',{exact:true})).toHaveCount(0);await check.click();await expect(surface.getByText('You did it!',{exact:true})).toBeVisible();await expect(surface.getByRole('button',{name:'Next',exact:true})).toBeFocused();
});

 test('R06 Add Together and Take Away expose two conserved trays and live guided totals',async({page})=>{
 await page.goto('/#/math/learn/lesson-put-together');await expect(page.getByRole('heading',{level:1})).toHaveText('Add Together');const board=page.locator('.g1-learn-counter-board'),together=board.getByRole('region',{name:'Together',exact:true}),add=board.getByRole('region',{name:'Add these',exact:true});await expect(board.locator('.g1-learn-counter-tray')).toHaveCount(2);await expect(together.locator('.g1-live-quantity')).toHaveText('3');await expect(add.locator('.g1-live-quantity')).toHaveText('2');await expect(add.locator('button span')).toHaveText(['','']);await add.getByRole('button',{name:'Counter 4',exact:true}).click();await expect(together.locator('.g1-live-quantity')).toHaveText('4');await expect(add.locator('.g1-live-quantity')).toHaveText('1');await expect(page.getByText('3 + 1 = 4',{exact:true})).toBeVisible();await together.getByRole('button',{name:'Counter 4',exact:true}).press('Enter');await expect(add.locator('.g1-live-quantity')).toHaveText('2');
 await page.goto('/#/math/learn/lesson-take-away');const left=page.getByRole('region',{name:'Left',exact:true}),away=page.getByRole('region',{name:'Taken away',exact:true});await expect(left.locator('.g1-live-quantity')).toHaveText('6');await expect(away.locator('.g1-live-quantity')).toHaveText('0');await left.getByRole('button',{name:'Move counter 1',exact:true}).click();await expect(left.locator('.g1-live-quantity')).toHaveText('5');await expect(away.locator('.g1-live-quantity')).toHaveText('1');await expect(page.getByText('6 − 1 = 5',{exact:true})).toBeVisible();
 });
