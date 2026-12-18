import { expect, test } from '@playwright/test';
test('preview navigation, history, refresh and fallback', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Welcome to Cruxable!');
    await page.getByRole('link', { name: 'Explore math' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('First Grade Mathematics');
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
    await expect(page.getByRole('link', { name: 'Mathematics', exact: true })).toHaveAttribute('aria-current', 'page');
    await page.goBack();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Welcome to Cruxable!');
    await page.goForward();
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('First Grade Mathematics');
    await page.goto('/#/unknown');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('We couldn’t find that page.');
    await page.getByRole('link', { name: 'Back to home' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Welcome to Cruxable!');
});
test('keyboard skip link, focus, no overflow or third-party requests', async ({ page, browser, baseURL }) => {
    if (!baseURL) throw new Error('Playwright baseURL must be configured.');
    const appOrigin = new URL(baseURL).origin;
    const external: string[] = [];
    const errors: string[] = [];
    page.on('request', request => {
        const url = new URL(request.url());
        if (url.origin !== appOrigin || !['http:', 'https:'].includes(url.protocol))
            external.push(request.url());
    });
    page.on('pageerror', error => errors.push(error.message));
    await page.setViewportSize({ width: 320, height: 640 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('main')).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const link = page.getByRole('link', { name: 'Explore math' });
    expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await link.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(external).toEqual([]);
    expect(errors).toEqual([]);
    console.log(`Chromium ${browser.version()}`);
});
test('subject navigation by touch on tablet and pointer on desktop', async ({ page }, info) => {
    await page.goto('/');
    const link = page.getByRole('link', { name: 'Explore math' });
    if (info.project.name === 'tablet')
        await link.tap();
    else
        await link.click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('First Grade Mathematics');
    // G1-01 keeps the subject landing separate from the playable catalog.
    await page.getByRole('link', {name:'Play',exact:true}).click();
    await expect(page.getByRole('link', { name: 'Play Now — Number Builder' })).toBeVisible();
    await expect(page.getByText('More learning activities are planned but not available yet.')).toBeVisible();
    await expect(page.getByRole('link', {name:'Play Now — The Factory: Build It Up'})).toBeVisible();
    await expect(page.getByRole('link', {name:'Play Now — The Factory: Break It Down'})).toBeVisible();
    await expect(page.getByRole('link', {name:'Play Now — Make Ten'})).toBeVisible();
    for(const title of ['Number Jump','Balance It','Number Explorer'])await expect(page.getByRole('link',{name:`Play Now — ${title}`,exact:true})).toBeVisible();
});
