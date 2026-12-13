import {test,expect} from '@playwright/test';
test('B2 durable ledger migration authority recovery and backups',async({page})=>{
 test.setTimeout(120000);await page.goto('http://127.0.0.1:5176/tests/fixtures/wu07b/ledger.html');const result=page.locator('#result');await expect(result).not.toHaveText('running',{timeout:110000});const raw=await result.textContent();expect(raw).not.toContain('FAIL');expect(JSON.parse(raw!)).toEqual(['migration-and-release-fence','authority','first-response-concurrency-recovery','set-feedback','lineage-and-exposure','backup-restore','management-authority','revocation-delete']);
});
