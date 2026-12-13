import {test,expect} from '@playwright/test';
test('WU07A real checked adapters, durable IndexedDB, scoped projection and authority',async({page})=>{
 test.setTimeout(120000);await page.goto('http://127.0.0.1:5176/tests/fixtures/wu07a/reader.html');const result=page.locator('#result');await expect(result).not.toHaveText('running',{timeout:110000});const text=await result.textContent();expect(text).not.toContain('FAIL');const output=JSON.parse(text!);expect(output.criteria).toHaveLength(11);expect(output.certifiedCriteria).toHaveLength(11);expect(output.checks).toHaveLength(14);expect(output.observations).toBeGreaterThanOrEqual(22);
});
