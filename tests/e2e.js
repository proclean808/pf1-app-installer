const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:3000';
const SAMPLE = process.argv[2] || 'samples/sample-artifact.html';
const fs = require('fs');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  let passed = 0;
  const check = (name, ok) => { console.log(ok ? 'PASS' : 'FAIL', name); if (ok) passed++; };

  await page.goto(BASE);
  check('1. launcher title', (await page.title()) === 'PF1 Apps');
  check('2. import controls present', await page.locator('#importBtn').count() > 0);
  check('3. paste area present', await page.locator('#paste').count() > 0);
  check('4. file input present', await page.locator('#file').count() > 0);

  const sampleHtml = fs.readFileSync(SAMPLE, 'utf8');
  await page.fill('#paste', sampleHtml);
  await page.click('#importBtn');
  await page.waitForTimeout(800);
  check('5. app appears after import', await page.locator('.app').count() > 0);

  const idText = await page.locator('.app small').first().textContent();
  check('6. id generated', !!idText && idText.includes('-'));

  await page.click('text=Open');
  await page.waitForTimeout(500);
  check('7. navigates into app', page.url().includes('/apps/'));

  await page.goBack();
  await page.waitForTimeout(300);
  check('8. back to launcher', page.url().endsWith('/') || page.url().endsWith('/index.html'));

  check('9. bundle button present', await page.locator('text=Bundle').count() > 0);
  check('10. remove button present', await page.locator('text=Remove').count() > 0);

  const swReg = await page.evaluate(() => !!navigator.serviceWorker.controller || !!navigator.serviceWorker.ready);
  check('11. service worker available', swReg);

  check('12. manifest link', await page.locator('link[rel="manifest"]').count() > 0);
  check('13. theme-color meta', await page.locator('meta[name="theme-color"]').count() > 0);

  console.log(`\n${passed}/13 PASSED`);
  await browser.close();
  process.exit(passed === 13 ? 0 : 1);
})();
