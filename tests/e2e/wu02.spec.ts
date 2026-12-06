import { test, expect } from '@playwright/test';
const fixture='http://127.0.0.1:5176/tests/harness/';
test('WU02 same native action path for pointer, Enter, Space and touch',async({page},info)=>{
    await page.goto(fixture); const button=(name:string)=>page.getByRole('button',{name,exact:true});const total=page.getByTestId('total');
    await button('Start').click();await expect(total).toHaveText('Total: 0');
    const add=button('Add one');await add.click();await expect(total).toHaveText('Total: 1');await add.focus();await page.keyboard.press('Enter');await expect(total).toHaveText('Total: 2');await page.keyboard.press('Space');await expect(total).toHaveText('Total: 3');
    if(info.project.name==='tablet')await add.tap();else await add.click();await expect(total).toHaveText('Total: 4');await add.click();await expect(total).toHaveText('Total: 5');
    await button('Exchange five ones').click();await expect(total).toHaveText('Total: 5');await expect(page.getByText('Pieces: 0 tens, 1 fives, 0 ones.')).toBeVisible();await button('Add five').click();await expect(total).toHaveText('Total: 10');await button('Complete').click();await expect(page.getByRole('status')).toContainText('completed');
    await button('Reset').click();await expect(total).toHaveText('Total: 0');await expect(button('Reset')).toBeFocused();await expect(button('Add one')).toHaveAttribute('aria-disabled','true');
});
test('WU02 keyboard, error, undo, suspend/resume, no external requests or overflow',async({page})=>{
    const external:string[]=[], errors:string[]=[];const origin=new URL(fixture).origin;
    await page.route('**/*',async route=>{if(new URL(route.request().url()).origin!==origin){external.push(route.request().url());await route.abort();}else await route.continue();});page.on('pageerror',error=>errors.push(error.message));
    await page.setViewportSize({width:320,height:640});await page.emulateMedia({reducedMotion:'reduce'});await page.goto(fixture);
    const button=(name:string)=>page.getByRole('button',{name,exact:true});await page.keyboard.press('Tab');await expect(button('Start')).toBeFocused();await page.keyboard.press('Enter');await expect(button('Start')).toBeFocused();await page.keyboard.press('Tab');await expect(button('Add one')).toBeFocused();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    const dimensions=await button('Add one').boundingBox();expect(dimensions?.height).toBeGreaterThanOrEqual(44);expect(dimensions?.width).toBeGreaterThanOrEqual(44);
    expect(await button('Add one').evaluate(e=>getComputedStyle(e).outlineStyle)).toBe('solid');
    await button('Remove five').click();await expect(page.getByRole('status')).toHaveText('Not enough pieces for that action.');await expect(page.getByTestId('total')).toHaveText('Total: 0');await button('Add five').click();await button('Suspend').click();await expect(button('Add five')).toHaveAttribute('aria-disabled','true');await button('Resume').click();await expect(page.getByTestId('total')).toHaveText('Total: 5');await button('Undo').click();await expect(page.getByTestId('total')).toHaveText('Total: 0');
    await button('Complete').click();await expect(page.getByRole('status')).toHaveText('The total does not match the target.');
    expect(external).toEqual([]);expect(errors).toEqual([]);
});
test('WU02 computed contrast and enlarged layout proxy',async({page})=>{
    await page.setViewportSize({width:640,height:900});await page.goto(fixture);
    const button=page.getByRole('button',{name:'Start',exact:true});
    const contrast=await button.evaluate(e=>{const style=getComputedStyle(e);const lum=(value:string)=>{const rgb=value.match(/[\d.]+/g)?.slice(0,3).map(Number);if(!rgb||rgb.length!==3)throw Error('Unexpected color');const linear=rgb.map(x=>{const n=x/255;return n<=0.04045?n/12.92:((n+0.055)/1.055)**2.4;});return .2126*linear[0]!+.7152*linear[1]!+.0722*linear[2]!;};const a=lum(style.color),b=lum(style.backgroundColor);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);});
    expect(contrast).toBeGreaterThanOrEqual(4.5);
    // CSS zoom is only a layout proxy; actual browser zoom is a separate manual gate.
    await page.evaluate(()=>{document.documentElement.style.zoom='2';});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
    await button.click();await expect(page.getByRole('button',{name:'Add one',exact:true})).toBeVisible();
});
