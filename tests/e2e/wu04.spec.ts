import { expect, test } from '@playwright/test';
import type { Page, Locator } from '@playwright/test';
async function enter(page:Page,game:'factory-build'|'factory-break'|'make-ten'){
    await page.goto(`/#/math/${game}`);await expect(page.locator(`.route-${game} .w4-scene`)).toBeVisible();
}
const equation=(page:Page)=>page.locator('.w4-equation');
const progress=(page:Page)=>page.getByRole('progressbar',{name:'Challenges completed'});
async function key(page:Page,element:Locator,which='Enter'){await element.focus();await page.keyboard.press(which);}
async function drag(page:Page,source:Locator,destination:Locator,touch:boolean,options:{ratio?:number;cancel?:boolean;valid?:boolean}={}){
    await destination.scrollIntoViewIfNeeded();await source.scrollIntoViewIfNeeded();const a=await source.boundingBox(),b=await destination.boundingBox();if(!a||!b)throw Error('Missing drag geometry');
    const from={x:a.x+a.width/2,y:a.y+a.height/2},to={x:b.x+b.width*(options.ratio??.5),y:b.y+b.height/2};
    const ghost=page.getByTestId('w4-drag-preview');const mid=(i:number)=>({x:from.x+(to.x-from.x)*i/8,y:from.y+(to.y-from.y)*i/8});
    const check=async()=>{await expect(ghost).toBeVisible();if(options.valid!==false)await expect(page.locator('.w4-over').first()).toBeVisible();else await expect(page.locator('.w4-over')).toHaveCount(0);};
    if(touch){const client=await page.context().newCDPSession(page);try{await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[from]});for(let i=1;i<=8;i++)await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[mid(i)]});await check();await client.send('Input.dispatchTouchEvent',{type:options.cancel?'touchCancel':'touchEnd',touchPoints:[]});}finally{await client.detach();}}
    else{await page.mouse.move(from.x,from.y);await page.mouse.down();for(let i=1;i<=8;i++){const m=mid(i);await page.mouse.move(m.x,m.y);}await check();if(options.cancel)await page.keyboard.press('Escape');await page.mouse.up();}
    await expect(ghost).toHaveCount(0);
}
test('WU04 hub navigation and lazy artwork, all three routes, back and refresh',async({page,baseURL})=>{
    const urls:string[]=[],errors:string[]=[];page.on('request',r=>urls.push(r.url()));page.on('pageerror',e=>errors.push(e.message));
    await page.goto('/');await expect(page.getByRole('link',{name:'Explore math'})).toBeVisible();expect(urls.some(u=>/FactoryBuild-|FactoryBreak-|MakeTen-|factory-environment-/.test(u))).toBe(false);
    await page.getByRole('link',{name:'Explore math'}).click();await page.getByRole('link',{name:'Play',exact:true}).click();await expect(page.locator('.activity-card')).toHaveCount(7);expect(urls.some(u=>/factory-environment-|boy-thinking-|girl-thinking-/.test(u))).toBe(false);
    for(const title of ['The Factory: Build It Up','The Factory: Break It Down','Make Ten']){await page.getByRole('link',{name:`Play Now — ${title}`,exact:true}).click();await expect(page.getByRole('heading',{level:1})).toHaveText(title);await expect(page.locator('.w4-scene')).toBeVisible();await page.reload();await expect(page.locator('.w4-scene')).toBeVisible();await page.getByRole('link',{name:'Mathematics',exact:true}).click();await page.getByRole('link',{name:'Play',exact:true}).click();await expect(page.locator('.activity-card')).toHaveCount(7);}
    expect(urls.every(u=>new URL(u).origin===new URL(baseURL!).origin)).toBe(true);expect(errors).toEqual([]);
});
test('WU04 Build It Up actual load/return pointer and touch, cancellation, tap and keyboard alternatives',async({page},info)=>{
    await enter(page,'factory-build');const touch=info.project.name==='tablet',supply=page.getByRole('region',{name:'Available pieces'}),chamber=page.getByRole('region',{name:'Assembly area'}),bed=chamber.locator('.w4-bed'),one=supply.getByRole('button',{name:/Load piece of 1,/}).first();
    await drag(page,one,bed,touch);await expect(equation(page)).toHaveText('1 = 1');await expect(bed.locator('.w4-units i')).toHaveCount(1);
    await drag(page,bed.getByRole('button').first(),supply,touch);await expect(equation(page)).toHaveText('0');await drag(page,one,bed,touch,{cancel:true});await expect(equation(page)).toHaveText('0');
    await drag(page,one,page.locator('.w4-actions'),touch,{valid:false});await expect(equation(page)).toHaveText('0');
    if(touch)await one.tap();else await one.dblclick();await expect(equation(page)).toHaveText('1 = 1');await key(page,one);await expect(equation(page)).toHaveText('1 + 1 = 2');
    await page.getByRole('button',{name:'Check Number'}).click();await expect(progress(page)).toHaveAttribute('value','0');await expect(page.getByRole('status')).toHaveText('You have 2. The machine needs 5.');
    await expect(page.locator('.w4-extra')).toHaveCount(0);await page.getByRole('button',{name:'More controls',exact:true}).press('Enter');await key(page,supply.getByRole('button',{name:'Remove 1-unit piece',exact:true}));await expect(equation(page)).toHaveText('1 = 1');await key(page,page.getByRole('button',{name:'Undo',exact:true}));await expect(equation(page)).toHaveText('1 + 1 = 2');await key(page,page.getByRole('button',{name:'Reset',exact:true}));await expect(equation(page)).toHaveText('0');
});
test('WU04 Build It Up five explicit orders, alternate combination and over-cap conservation',async({page})=>{
    test.setTimeout(60000);await enter(page,'factory-build');const guide=await page.getByTestId('w4-guide').getAttribute('data-guide');const supply=page.getByRole('region',{name:'Available pieces'});
    const selections=[[1,1,1,1,1],[5,5],[1,1,1,1,1,1,1,1,1,1],[2,3],[4,4]];
    for(let i=0;i<5;i++){await expect(page.getByTestId('w4-guide')).toHaveAttribute('data-guide',guide!);for(const v of selections[i]!)await key(page,supply.getByRole('button',{name:new RegExp(`Load piece of ${v},`)}).first());if(i===1){await key(page,supply.getByRole('button',{name:/Load piece of 5,/}).first());await expect(equation(page)).toHaveText('5 + 5 = 10');await expect(page.getByRole('status')).toContainText('does not fit');}
        await key(page,page.getByRole('button',{name:'Check Number'}));await expect(progress(page)).toHaveAttribute('value',String(i+1));await expect(page.getByRole('heading',{name:/You made a piece of/})).toBeFocused();await key(page,page.getByRole('button',{name:i===4?'Finish activity':'Next challenge'}));}
    await expect(page.getByRole('heading',{name:/You completed all 5 challenges/})).toBeFocused();await key(page,page.getByRole('button',{name:'Play again'}));await expect(progress(page)).toHaveAttribute('value','0');
});
test('WU04 Break It Down preloaded, draggable snapping, incorrect valid split and reverse order',async({page},info)=>{
    await enter(page,'factory-break');const touch=info.project.name==='tablet';const activate=page.getByRole('button',{name:'Check Number'});await expect(activate).toBeDisabled();
    const slider=page.getByRole('slider',{name:'Move separator'});await expect(slider).toHaveAttribute('aria-valuenow','0');await expect(activate).toBeDisabled();
    await drag(page,slider,page.locator('.w4-rail'),touch);await expect(slider).toHaveAttribute('aria-valuenow','1');await key(page,activate);await expect(equation(page)).toHaveText('1 + 1 = 2');await key(page,page.getByRole('button',{name:'Next challenge'}));
    await key(page,slider,'Home');await key(page,activate);await expect(equation(page)).toHaveText('1 + 4 = 5');await expect(progress(page)).toHaveAttribute('value','1');await key(page,page.getByRole('button',{name:'Try again'}));await expect(slider).toHaveAttribute('aria-valuenow','0');await key(page,slider,'ArrowRight');await key(page,slider,'ArrowRight');await key(page,slider,'ArrowRight');await expect(slider).toHaveAttribute('aria-valuenow','3');await key(page,activate);await expect(equation(page)).toHaveText('3 + 2 = 5');await expect(progress(page)).toHaveAttribute('value','2');
});
test('WU04 Break It Down all five orders by keyboard and replay',async({page})=>{
    test.setTimeout(60000);await enter(page,'factory-break');const boundaries=[1,2,2,5,3];
    for(let i=0;i<5;i++){const slider=page.getByRole('slider');await expect(slider).toBeVisible();for(let j=0;j<boundaries[i]!;j++)await key(page,slider,'ArrowRight');await key(page,page.getByRole('button',{name:'Check Number'}));await expect(progress(page)).toHaveAttribute('value',String(i+1));await key(page,page.getByRole('button',{name:i===4?'Finish activity':'Next challenge'}));}
    await expect(page.getByRole('heading',{name:/You completed all 5 challenges/})).toBeFocused();await key(page,page.getByRole('button',{name:'Play again'}));await expect(progress(page)).toHaveAttribute('value','0');
});
test('WU04 Make Ten drag and return counter, fixed cells, explicit check and five keyboard complements',async({page},info)=>{
    test.setTimeout(60000);await enter(page,'make-ten');const touch=info.project.name==='tablet',supply=page.getByRole('region',{name:'Counter supply'}),source=page.getByRole('button',{name:'Choose a counter'}),empty=page.getByRole('button',{name:'Add counter to cell 10'});
    await expect(page.getByRole('img',{name:/given counter/})).toHaveCount(9);await expect(equation(page)).toHaveText('9 + 0 = 9');await page.getByRole('button',{name:'Check Number'}).click();await expect(progress(page)).toHaveAttribute('value','0');
    await drag(page,source,empty,touch);await expect(equation(page)).toHaveText('9 + 1 = 10');await expect(progress(page)).toHaveAttribute('value','0');await drag(page,page.getByRole('button',{name:'Remove counter from cell 10'}),supply,touch);await expect(equation(page)).toHaveText('9 + 0 = 9');
    if(touch)await empty.tap();else await empty.click();await expect(equation(page)).toHaveText('9 + 1 = 10');await key(page,page.getByRole('button',{name:'Check Number'}));await expect(progress(page)).toHaveAttribute('value','1');await key(page,page.getByRole('button',{name:'Next challenge'}));
    for(let i=1;i<5;i++){for(let j=0;j<=i;j++)await key(page,page.getByRole('button',{name:/Add counter to cell/}).first());await expect(page.locator('.w4-cells .w4-counter')).toHaveCount(10);await key(page,page.getByRole('button',{name:'Check Number'}));await expect(progress(page)).toHaveAttribute('value',String(i+1));await key(page,page.getByRole('button',{name:i===4?'Finish activity':'Next challenge'}));}
    await expect(page.getByRole('heading',{name:/You completed all 5 challenges/})).toBeFocused();await key(page,page.getByRole('button',{name:'Play again'}));await expect(progress(page)).toHaveAttribute('value','0');
});
test('WU04 responsive reduced motion, navigation cleanup, selected guide assets and feedback smoke',async({page,baseURL})=>{
    test.setTimeout(60000);const urls:string[]=[],errors:string[]=[];page.on('request',r=>urls.push(r.url()));page.on('pageerror',e=>errors.push(e.message));await page.emulateMedia({reducedMotion:'reduce'});
    for(const viewport of [{width:1280,height:800},{width:1024,height:768},{width:768,height:1024},{width:320,height:640}]){await page.setViewportSize(viewport);for(const game of ['factory-build','factory-break','make-ten'] as const){const start=performance.now();await enter(page,game);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);const guide=await page.getByTestId('w4-guide').getAttribute('data-guide');await expect(page.locator('.w4-guide img')).toHaveAttribute('src',new RegExp(`${guide}-presenting-`));expect(await page.locator('.w4-guide img').evaluate(e=>getComputedStyle(e).animationName)).toBe('none');const t=performance.now();await key(page,page.getByRole('button',{name:'Hint',exact:true}));await expect(page.getByRole('status')).not.toBeEmpty();console.log('WU04_BROWSER_SMOKE '+JSON.stringify({game,viewport,navigationAndHarnessMs:t-start,feedbackAndHarnessMs:performance.now()-t}));await page.getByRole('link',{name:'Mathematics',exact:true}).click();await page.getByRole('link',{name:'Play',exact:true}).click();await expect(page.locator('.activity-card')).toHaveCount(7);}}
    expect(errors).toEqual([]);expect(urls.every(u=>new URL(u).origin===new URL(baseURL!).origin)).toBe(true);
});
test('WU04 rapid activation, navigation interruption and contrast smoke',async({page})=>{
    await enter(page,'factory-build');const supply=page.getByRole('region',{name:'Available pieces'});
    for(let i=0;i<5;i++)await key(page,supply.getByRole('button',{name:/Load piece of 1,/}).first());
    await page.getByRole('button',{name:'Check Number'}).evaluate((e:HTMLElement)=>{e.click();e.click();e.click();});
    await expect(progress(page)).toHaveAttribute('value','1');await expect(page.locator('.w4-output .w4-units i')).toHaveCount(5);
    await page.getByRole('link',{name:'Mathematics',exact:true}).click();await page.getByRole('link',{name:'Play',exact:true}).click();await expect(page.locator('.activity-card')).toHaveCount(7);
    await page.getByRole('link',{name:'Play Now — The Factory: Build It Up',exact:true}).click();await expect(progress(page)).toHaveAttribute('value','0');await expect(equation(page)).toHaveText('0');
    const ratio=await page.locator('.w4-live').evaluate(e=>{const c=(s:string)=>s.match(/\d+(?:\.\d+)?/g)!.slice(0,3).map(Number).map(n=>n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);const l=(s:string)=>{const a=c(s);return .2126*a[0]!+.7152*a[1]!+.0722*a[2]!;};const s=getComputedStyle(e),a=l(s.color),b=l(s.backgroundColor);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);});
    expect(ratio).toBeGreaterThanOrEqual(4.5);
});

test('WU05 R3 factory belt bounds, exact slot progression, target pair preserved',async({page})=>{await page.emulateMedia({reducedMotion:'reduce'});await enter(page,'factory-break');const slots=page.locator('.w4-belt-slot');await expect(page.locator('.w4-output')).toHaveCount(0);await expect(page.locator('.w4-incoming')).toHaveCount(2);for(const [width,height] of [[1280,800],[768,1024],[320,640]] as const){await page.setViewportSize({width,height});expect(await page.locator('.w4-belt-stage').evaluate(el=>{const r=el.getBoundingClientRect(),c=el.querySelector('.w4-belt-center')!.getBoundingClientRect();return [...el.querySelectorAll('.w4-belt-slot')].every(n=>{const b=n.getBoundingClientRect();return Math.abs(b.bottom-r.bottom)<2&&b.left>=r.left-1&&b.right<=r.right+1&&(b.right<=c.left||b.left>=c.right);});})).toBe(true);}await page.setViewportSize({width:1280,height:800});for(const [i,boundary] of [1,2,2,5,3].entries()){const slider=page.getByRole('slider');for(let j=0;j<boundary;j++)await key(page,slider,'ArrowRight');await key(page,page.getByRole('button',{name:'Check Number'}));await expect(page.locator('.w4-output')).toHaveCount(Math.min(i+1,2));await expect(page.locator('.w4-incoming')).toHaveCount(Math.max(0,Math.min(2,3-i)));await expect(slots).toHaveCount(Math.min(i+1,2)+Math.max(0,Math.min(2,3-i)));await key(page,page.getByRole('button',{name:i===4?'Finish activity':'Next challenge'}));}});

test('WU05 R4 Make Ten extra row, overfill, exact check, recovery and narrow layout',async({page},info)=>{
    test.setTimeout(60000);await page.setViewportSize({width:1280,height:1000});await enter(page,'make-ten');
    const supply=page.getByRole('region',{name:'Counter supply'}),plus=supply.locator('button[aria-label="Add counter"]'),minus=supply.getByRole('button',{name:'Remove counter',exact:true});
    const extra=page.getByRole('group',{name:'Extra row, cells 11 to 15'}),check=page.getByRole('button',{name:'Check Number'});
    await expect(extra.locator('.w4-cell')).toHaveCount(5);await expect(page.locator('.w4-cells .w4-cell')).toHaveCount(15);
    await page.getByRole('button',{name:'More controls',exact:true}).press('Enter');await key(page,plus);await expect(equation(page)).toHaveText('9 + 1 = 10');await expect(progress(page)).toHaveAttribute('value','0');
    await drag(page,supply.getByRole('button',{name:'Choose a counter'}),extra.getByRole('button',{name:'Add counter to cell 11'}),info.project.name==='tablet');
    await expect(equation(page)).toHaveText('9 + 2 = 11');await key(page,check);await expect(page.getByRole('status')).toContainText('more than ten');await expect(progress(page)).toHaveAttribute('value','0');
    for(let i=12;i<=15;i++)await key(page,plus);
    await expect(equation(page)).toHaveText('9 + 6 = 15');await expect(plus).toBeHidden();await expect(plus).toBeDisabled();await expect(supply.getByRole('img',{name:'No counter available'})).toBeVisible();
    await key(page,check);await expect(progress(page)).toHaveAttribute('value','0');
    await key(page,page.getByRole('button',{name:'Hint'}));await expect(page.getByRole('status')).toContainText('removing 5 counters');
    await drag(page,extra.getByRole('button',{name:'Remove counter from cell 15'}),supply,info.project.name==='tablet');await expect(equation(page)).toHaveText('9 + 5 = 14');await expect(plus).toBeVisible();
    await key(page,page.getByRole('button',{name:'Undo'}));await expect(equation(page)).toHaveText('9 + 6 = 15');
    await page.setViewportSize({width:320,height:640});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    expect(await extra.evaluate(e=>{const r=e.getBoundingClientRect();return [...e.querySelectorAll('.w4-cell')].every(c=>{const b=c.getBoundingClientRect();return b.left>=r.left-1&&b.right<=r.right+1;});})).toBe(true);
    await key(page,page.getByRole('button',{name:'Reset'}));await expect(equation(page)).toHaveText('9 + 0 = 9');await expect(extra.locator('.w4-counter')).toHaveCount(0);
    for(let i=0;i<6;i++)await key(page,plus);for(let i=0;i<5;i++)await key(page,minus);
    await expect(equation(page)).toHaveText('9 + 1 = 10');await expect(progress(page)).toHaveAttribute('value','0');await key(page,check);await expect(progress(page)).toHaveAttribute('value','1');
    await key(page,page.getByRole('button',{name:'Next challenge'}));await expect(extra.locator('.w4-counter')).toHaveCount(0);await expect(page.getByRole('img',{name:/given counter/})).toHaveCount(8);
});
