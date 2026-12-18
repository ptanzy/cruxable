import {test,expect} from '@playwright/test';
import type {Page} from '@playwright/test';
import {readFile} from 'node:fs/promises';

const googleFixture = 'http://127.0.0.1:5176/tests/wu06/google-account-center.html';
async function openAccount(page:Page){
  await page.locator('header .account-trigger').click();
}
const googleSignIn = (page:Page) => page.getByRole('button',{name:'Sign in with Google'});
const accountNavigation = (page:Page) => page.getByRole('navigation',{name:'Account Center sections'});
const calls = (page:Page) => page.evaluate(() => window.googleAuthProbe.calls);

test('WU06 sign-in cancellation restores the header, learner chooser or onboarding opener', async ({page}) => {
  await page.goto(googleFixture);
  const learner=page.locator('.wu06-entry > button');
  const account=page.locator('header .account-trigger');
  const dialog=page.getByRole('dialog');
  const chooser=page.getByRole('dialog',{name:'Choose a learner'});
  const start=page.getByRole('button',{name:'Get started'});
  expect(await calls(page)).toMatchObject({connections:0,signIns:0});

  await account.click();
  await expect(googleSignIn(page)).toBeEnabled();
  await expect(dialog.getByRole('button',{name:'Back to learner selection'})).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(account).toBeFocused();

  await learner.click();
  await chooser.getByRole('button',{name:'Manage account'}).click();
  await dialog.getByRole('button',{name:'Cancel',exact:true}).click();
  await expect(chooser.getByRole('button',{name:'Manage account'})).toBeFocused();
  await chooser.getByRole('button',{name:'Close',exact:true}).click();
  await expect(learner).toBeFocused();

  await start.click();
  await dialog.getByRole('button',{name:'Close',exact:true}).click();
  await expect(start).toBeFocused();
  await start.click();
  await googleSignIn(page).click();
  await expect(page.getByRole('dialog',{name:'Set up a learner'})).toBeVisible();
  expect(await calls(page)).toMatchObject({connections:1,signIns:1,reauthentications:0,signOuts:0});
});

test('WU06 account surfaces fit desktop, tablet and a narrow enlarged-text viewport', async ({page},testInfo) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(googleFixture);
  await openAccount(page);
  await googleSignIn(page).click();
  const dialog=page.getByRole('dialog',{name:'Account Center'});
  await expect(dialog.getByRole('heading',{name:'Create your first learner'})).toBeVisible();
  const empty=dialog.getByRole('button',{name:'Set up a learner'});
  await expect(empty).toHaveCount(1);
  const desktopBox=await dialog.boundingBox();
  await dialog.getByRole('button',{name:'Data & backups'}).click();
  await expect(dialog.getByRole('button',{name:'Export learner backup'})).toHaveCount(0);
  await expect(dialog.getByRole('button',{name:'Delete learner…'})).toBeDisabled();
  await expect(dialog.getByLabel('Choose a JSON backup')).toBeEnabled();
  expect((await dialog.boundingBox())?.height).toBe(desktopBox?.height);
  await dialog.getByRole('button',{name:'System health'}).click();
  await expect(dialog.getByText('Maximum recorded', {exact:false})).toBeVisible();
  const advanced=dialog.locator('details');
  await expect(advanced).not.toHaveAttribute('open','');
  await advanced.locator('summary').click();
  await expect(advanced).toHaveAttribute('open','');
  await dialog.getByRole('button',{name:'Clear local diagnostics'}).click();
  await expect(dialog.getByText('No measurements yet.')).toBeVisible();

  for(const width of [768,320]){
    await page.setViewportSize({width,height:width===320?540:768});
    if(width===320)await page.addStyleTag({content:'html { font-size: 200%; }'});
    await expect(dialog).toBeVisible();
    expect(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
    expect(await dialog.locator('.identity-modal-body').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
  }
  const overview=dialog.getByRole('button',{name:'Overview',exact:true});
  if(testInfo.project.name==='tablet')await overview.tap();
  else await overview.click();
  await empty.click();
  const setup=page.getByRole('dialog',{name:'Set up a learner'});
  await setup.getByLabel('Nickname').fill('Responsive learner');
  await setup.getByRole('radio',{name:'Rocket'}).check();
  await expect(setup.getByRole('radio',{name:'Rocket'})).toBeChecked();
  const trust=setup.getByRole('checkbox',{name:'Automatically select this learner on this personal device'});
  await trust.check();
  await setup.getByLabel('Optional learner PIN').fill('2468');
  await expect(trust).toBeDisabled();
  await expect(trust).not.toBeChecked();
  expect(await setup.locator('.identity-modal-body').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
  const submit=setup.getByRole('button',{name:'Create learner and enable local access'});
  await submit.click({trial:true});
  await expect(submit).toBeInViewport();
  page.once('dialog',discard=>void discard.accept());
  await page.keyboard.press('Escape');
  await expect(dialog.getByRole('heading',{name:'Overview'})).toBeFocused();
  expect(await calls(page)).toMatchObject({signIns:1,reauthentications:1});
});

test('WU06 Account Center keeps the same Google session across chooser, close, return and setup navigation', async ({page}) => {
  await page.goto(googleFixture);
  const account=page.locator('header .account-trigger');
  await expect(account).toHaveAccessibleName('Sign in to manage learners');
  await page.locator('.wu06-entry > button').click();
  await page.getByRole('button',{name:'Manage account',exact:true}).click();
  await googleSignIn(page).click();
  await page.getByRole('button',{name:'Learner profiles',exact:true}).click();
  await page.getByRole('button',{name:'Add learner',exact:true}).click();
  await page.getByRole('group',{name:'Create a learner profile'}).getByLabel('Nickname').fill('Navigation learner');
  await page.getByRole('button',{name:'Create learner',exact:true}).click();
  await expect(page.getByRole('button',{name:'Edit profile for Navigation learner'})).toBeVisible();

  await page.getByRole('button',{name:'Back to learner selection'}).click();
  await expect(page.getByRole('heading',{name:'Choose a learner'})).toBeVisible();
  await page.getByRole('button',{name:'Manage account',exact:true}).click();
  await expect(accountNavigation(page)).toBeVisible();
  await expect(page.getByRole('button',{name:'Edit profile for Navigation learner'})).toBeVisible();
  await page.getByRole('button',{name:'Close',exact:true}).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(account).toHaveAccessibleName('Account Center');
  await expect(page.locator('.wu06-entry')).toContainText('Progress not saved');
  await openAccount(page);
  await expect(accountNavigation(page)).toBeVisible();
  await expect(googleSignIn(page)).toHaveCount(0);
  await page.getByRole('button',{name:'Return to learning'}).click();

  await page.getByRole('button',{name:'Get started'}).click();
  await expect(page.getByRole('heading',{name:'Set up a learner'})).toBeVisible();
  await page.getByRole('button',{name:'Cancel',exact:true}).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Get started'})).toBeFocused();
  await openAccount(page);
  await expect(accountNavigation(page)).toBeVisible();
  expect(await calls(page)).toEqual({connections:1,signIns:1,reauthentications:0,signOuts:0,disposals:0});
});

test('WU06 a closed Account Center still honors idle lock, provider revocation and explicit sign-out', async ({page}) => {
  await page.clock.install();
  await page.goto(googleFixture);
  await openAccount(page);
  await googleSignIn(page).click();
  await expect(accountNavigation(page)).toBeVisible();
  await page.getByRole('button',{name:'Close',exact:true}).click();
  await page.clock.fastForward(15 * 60_000);
  await expect(page.locator('header .account-trigger')).toHaveAccessibleName('Unlock account management');
  await openAccount(page);
  await expect(googleSignIn(page)).toBeEnabled();
  expect(await calls(page)).toMatchObject({connections:1,signIns:1,signOuts:1});

  await googleSignIn(page).click();
  await expect(accountNavigation(page)).toBeVisible();
  await page.getByRole('button',{name:'Return to learning'}).click();
  await page.evaluate(() => window.googleAuthProbe.revokeProviderSession());
  await expect(page.locator('header .account-trigger')).toHaveAccessibleName('Unlock account management');
  await openAccount(page);
  await expect(googleSignIn(page)).toBeEnabled();
  expect(await calls(page)).toMatchObject({connections:1,signIns:2,signOuts:2});

  await googleSignIn(page).click();
  await page.getByRole('button',{name:'Sign out of management'}).click();
  await page.getByRole('button',{name:'Close',exact:true}).click();
  await expect(page.locator('header .account-trigger')).toHaveAccessibleName('Sign in to manage learners');
  await openAccount(page);
  await expect(googleSignIn(page)).toBeEnabled();
  expect(await calls(page)).toEqual({connections:1,signIns:3,reauthentications:0,signOuts:3,disposals:0});
});

test('WU06 shared repository keeps provider ownership separate and local PIN usable offline', async ({page}) => {
  await page.goto('http://127.0.0.1:5176/tests/wu06/google-development.html');
  await expect(page.getByRole('status')).toHaveText('Ready');
  await page.context().setOffline(true);
  const result = await page.evaluate(() => {
    const fixture = window as Window & { exerciseGoogleDevelopment?: () => Promise<string> };
    return fixture.exerciseGoogleDevelopment?.();
  });
  expect(result).toBe('provider namespaces isolated in the shared repository');
});

test('WU06 unified Account Center creates a protected learner that saves progress and exports a backup', async ({page}) => {
  test.setTimeout(90000);
  const local = 'http://127.0.0.1:5176';
  const external: string[] = [];
  await page.route('**/*', route => {
    const origin = new URL(route.request().url()).origin;
    if (origin === local) return route.continue();
    external.push(origin);
    return route.abort();
  });
  await page.goto(googleFixture);
  const learner = page.locator('.wu06-entry');
  await expect(learner).toContainText('Progress not saved');
  await openAccount(page);
  await expect(page.getByRole('button',{name:'Sign in with synthetic identity'})).toHaveCount(0);
  await page.getByRole('button',{name:'Sign in with Google'}).click();
  await page.getByRole('button',{name:'Set up a learner'}).click();
  await expect(page.getByText('Google will ask you to confirm your account before enabling learner access on this device.')).toBeVisible();
  await page.getByLabel('Nickname').fill('Unified Learner');
  await page.getByLabel('Optional learner PIN').fill('2468');
  await page.getByRole('button',{name:'Create learner and enable local access'}).click();
  await page.getByRole('button',{name:'Select Unified Learner'}).click();
  await page.getByLabel('PIN for Unified Learner').fill('2468');
  await page.getByRole('button',{name:'Unlock learner'}).click();
  await expect(learner).toContainText('Unified Learner');
  await expect(page.locator('header .account-trigger')).toHaveAccessibleName('Account Center');
  await learner.getByRole('button').click();
  await page.getByRole('button',{name:'Lock learner',exact:true}).click();
  await expect(learner).toContainText('Learner locked');
  await page.getByRole('button',{name:'Select Unified Learner'}).click();
  await page.getByLabel('PIN for Unified Learner').fill('2468');
  await page.getByRole('button',{name:'Unlock learner'}).click();
  await expect(learner).toContainText('Unified Learner');
  await openAccount(page);
  await expect(accountNavigation(page)).toBeVisible();
  expect(await calls(page)).toEqual({connections:1,signIns:1,reauthentications:1,signOuts:0,disposals:0});
  await page.getByRole('button',{name:'Return to learning'}).click();

  await page.getByRole('link',{name:'Mathematics',exact:true}).click();await page.getByRole('link',{name:'Play',exact:true}).click();
  await page.getByRole('link',{name:'Play Now — Number Builder'}).click();
  const saved = page.getByRole('region',{name:'Save status'});
  await expect(saved).toContainText('Progress saved on this device.');
  await page.getByRole('button',{name:'More controls',exact:true}).press('Enter');await page.getByRole('button',{name:'Add one (1) piece',exact:true}).click();
  await expect(page.getByTestId('my-total')).toHaveText('Total 1');
  await expect(saved).toContainText('Progress saved on this device.');
  await page.reload();
  await page.getByLabel('PIN for Unified Learner').fill('2468');
  await page.getByRole('button',{name:'Unlock learner'}).click();
  await expect(page.getByTestId('my-total')).toHaveText('Total 1');

  await openAccount(page);
  await expect(googleSignIn(page)).toBeEnabled();
  expect(await calls(page)).toMatchObject({signIns:0,reauthentications:0});
  await page.getByRole('button',{name:'Sign in with Google'}).click();
  await page.getByRole('button',{name:'Data & backups'}).click();
  await page.getByRole('combobox',{name:'Profile',exact:true}).selectOption({label:'Unified Learner'});
  page.once('dialog', dialog => void dialog.accept());
  const [download] = await Promise.all([
    page.waitForEvent('download'), page.getByRole('button',{name:'Export learner backup'}).click(),
  ]);
  const backup = await readFile(await download.path(), 'utf8');
  expect(JSON.parse(backup).payload.profile.alias).toBe('Unified Learner');
  expect(backup).not.toContain('browser-fixture-adult');
  expect(backup).not.toContain('firebase-google:');
  expect(external).toEqual([]);
});
test('WU06 synthetic repository: actual IndexedDB, PIN recovery, transaction races, diagnostic privacy',async({page})=>{
  test.setTimeout(60000);
  const external:string[]=[];
  await page.route('**/*',async route=>{const url=new URL(route.request().url());if(url.origin!=='http://127.0.0.1:5176'){external.push(url.origin);await route.abort();}else await route.continue();});
  await page.goto('http://127.0.0.1:5176/tests/wu06/');
  await expect(page.locator('#result')).not.toHaveText('Running',{timeout:45000});
  const result=JSON.parse(await page.locator('#result').innerText());
  expect(result.error).toBeUndefined();
  expect(result.pass).toHaveLength(14);
  expect(external).toEqual([]);
});

test('WU06 r04 actual IndexedDB migration, bounded retry, revoked writes, atomic setup and restore fencing',async({page})=>{
 test.setTimeout(90000);await page.goto('http://127.0.0.1:5176/tests/wu06/hardening.html');
 await expect(page.locator('#result')).not.toHaveText('Running',{timeout:80000});const result=JSON.parse(await page.locator('#result').innerText());expect(result.error).toBeUndefined();expect(result.pass).toHaveLength(8);
});
