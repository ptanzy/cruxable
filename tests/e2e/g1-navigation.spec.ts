import {expect,test} from '@playwright/test';
test('G1-01 separate catalogs, current link, history and scoped artwork',async({page,baseURL})=>{
    const requests:string[]=[];page.on('request',r=>requests.push(r.url()));
    await page.goto('/#/math');
    await expect(page.getByRole('heading',{level:1})).toHaveText('First Grade Mathematics');
    await expect(page.locator('.math-hero .hub-guides')).toBeVisible();
    await expect(page.locator('.activity-card')).toHaveCount(0);
    expect(requests.some(url=>url.includes('-thumbnail-'))).toBe(false);
    await page.getByRole('link',{name:'Learn',exact:true}).click();
    await expect(page.getByRole('heading',{level:1})).toBeFocused();
    const modes=page.getByRole('navigation',{name:'Math modes'});
    await expect(modes.getByRole('link',{name:'Learn'})).toHaveAttribute('aria-current','page');
    await modes.getByRole('link',{name:'Explore'}).click();
    await expect(modes.getByRole('link',{name:'Explore'})).toHaveAttribute('aria-current','page');
    await page.goBack();await expect(modes.getByRole('link',{name:'Learn'})).toHaveAttribute('aria-current','page');
    await modes.getByRole('link',{name:'Play'}).click();
    await expect(page.locator('.activity-card')).toHaveCount(7);
    await page.setViewportSize({width:320,height:640});
    await page.locator('.activity-card').last().scrollIntoViewIfNeeded();
    expect((await modes.boundingBox())?.y).toBeGreaterThanOrEqual(0);
    expect((await modes.boundingBox())?.y).toBeLessThan(100);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await modes.getByRole('link',{name:'Learn'}).click();
    await page.reload();await expect(modes.getByRole('link',{name:'Learn'})).toHaveAttribute('aria-current','page');
    await page.goto('/#/math/number-builder');await expect(page.getByRole('heading',{level:1})).toHaveText('Number Builder');
    await expect(modes).toHaveCount(0);
    expect(requests.every(url=>new URL(url).origin===new URL(baseURL!).origin)).toBe(true);
});

test('G1-01 Play catalog restores its previous scroll position after a game',async({page})=>{
    await page.setViewportSize({width:800,height:640});
    await page.goto('/#/math/play');
    const cards=page.locator('.activity-card');await expect(cards).toHaveCount(7);
    const last=cards.last();await last.scrollIntoViewIfNeeded();
    await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(100);
    const launch=last.getByRole('link',{name:'Play Now — Number Explorer'});
    await launch.scrollIntoViewIfNeeded();
    // Wait for the scroll listener rather than relying on a fixed delay.
    await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    const before=await page.evaluate(()=>scrollY);
    await launch.click();await expect(page.getByRole('heading',{level:1})).toHaveText('Number Explorer');
    await page.goBack();await expect(cards).toHaveCount(7);
    await expect.poll(async()=>Math.abs(await page.evaluate(()=>scrollY)-before)).toBeLessThanOrEqual(2);
});

// Dedicated scenes remain scoped to Learn/Explore; no game-specific art is loaded by the Play catalog.
test('R05 dedicated environment assets are selected by mode, not loaded in the shell',async({page})=>{
 const sceneRequests:string[]=[];page.on('request',r=>{if(/learn-classroom-environment-|explore-discovery-environment-/.test(r.url()))sceneRequests.push(r.url());});
 await page.goto('/#/math');await expect(page.locator('.math-hero')).toBeVisible();expect(sceneRequests).toEqual([]);
 await page.goto('/#/math/learn');await expect(page.locator('.g1-catalog-banner')).toHaveCSS('background-image',/learn-classroom-environment-/);
 await expect.poll(()=>sceneRequests.some(u=>u.includes('learn-classroom-environment-'))).toBe(true);expect(sceneRequests.some(u=>u.includes('explore-discovery-environment-'))).toBe(false);
 await page.goto('/#/math/explore');await expect(page.locator('.g1-catalog-banner')).toHaveCSS('background-image',/explore-discovery-environment-/);
 await expect.poll(()=>sceneRequests.some(u=>u.includes('explore-discovery-environment-'))).toBe(true);
});

test('R06 new adventures load illustrated cards and share normal authenticated catalog launch',async({page})=>{
 test.setTimeout(120000);await page.goto('/');await page.locator('.wu06-entry > button').click();await page.getByRole('button',{name:'Manage account (synthetic)'}).click();await page.getByRole('button',{name:'Sign in with synthetic identity'}).click();
 await page.getByRole('button',{name:'Device access',exact:true}).click();await page.getByRole('button',{name:'Activate this device'}).click();await page.getByRole('button',{name:'Learner profiles',exact:true}).click();await page.getByRole('button',{name:'Add learner',exact:true}).click();await page.getByRole('group',{name:'Create a learner profile'}).getByLabel('Nickname').fill('Quest Tester');await page.getByRole('button',{name:'Create learner'}).click();await page.getByRole('button',{name:'Device access',exact:true}).click();await page.getByRole('switch',{name:'Allow learner access for Quest Tester'}).click();await page.getByRole('button',{name:'Back to learner selection'}).click();await page.getByRole('button',{name:'Select Quest Tester',exact:true}).click();await expect(page.getByRole('dialog')).toHaveCount(0);
 const saved=()=>expect(page.getByRole('region',{name:'Save status'})).toContainText('Progress saved on this device.');
 for(const [id,title] of [['treasure-map','Treasure Map'],['number-post','Number Post'],['number-balancer','Number Balancer']] as const){
  await page.goto('/#/math/play');const card=page.locator('.g1-quest-card').filter({has:page.getByRole('heading',{name:title,exact:true})});await expect(card.locator('img')).toHaveAttribute('src',new RegExp(`${id}-thumbnail-`));await card.getByRole('link',{name:`Play Now — ${title}`,exact:true}).click();await saved();await expect(page.getByRole('region',{name:'Adventure recovery'})).toHaveCount(0);const first=await page.locator('.g1-quest .g1-target').first().textContent();await page.goto('/#/math/play');await card.getByRole('link',{name:`Continue Playing — ${title}`,exact:true}).click();await saved();await expect(page.locator('.g1-quest .g1-target').first()).toHaveText(first!);await page.goto('/#/math/play');await card.getByRole('link',{name:`Start New — ${title}`,exact:true}).click();await expect(page.getByRole('dialog')).toBeVisible();await page.getByRole('dialog').getByRole('button',{name:'Cancel',exact:true}).click();await expect(card.getByRole('link',{name:`Continue Playing — ${title}`,exact:true})).toBeVisible();await card.getByRole('link',{name:`Start New — ${title}`,exact:true}).click();await page.getByRole('dialog').getByRole('button',{name:'Start New',exact:true}).click();await saved();await expect(page.getByRole('region',{name:'Adventure recovery'})).toHaveCount(0);
 }
});
