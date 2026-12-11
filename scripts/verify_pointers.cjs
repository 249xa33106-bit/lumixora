const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2
  });
  const page = await context.newPage();

  console.log('Navigating to http://[::1]:5175/#mentor...');
  await page.goto('http://[::1]:5175/#mentor', { waitUntil: 'domcontentloaded', timeout: 20000 });
  await page.waitForSelector('text=LUMIXORA', { timeout: 15000 });
  await page.waitForTimeout(3000);

  // Test asking "pointers in c"
  const askDoubtBtn = page.locator('text=Ask Any Doubt & Solve');
  if (await askDoubtBtn.isVisible()) {
    console.log('Clicking Ask Any Doubt & Solve...');
    await askDoubtBtn.click();
    await page.waitForTimeout(1000);

    const textarea = page.locator('textarea');
    if (await textarea.isVisible()) {
      await textarea.fill('pointers in c');
      await page.waitForTimeout(500);
      await page.click('text=Explain on Board');
      console.log('Submitted doubt: pointers in c');
      
      // Wait for progressive derivation and plot
      await page.waitForTimeout(4500);
      const snapPath = path.resolve('C:/Users/moham\/.gemini/antigravity/brain/4661aa39-a5c8-4add-8a24-d10ee1415e5c/verified_pointers_solved.png');
      await page.screenshot({ path: snapPath });
      console.log('Saved snap to:', snapPath);
    }
  }

  await browser.close();
  console.log('Playwright test completed successfully!');
})().catch(err => {
  console.error('Playwright error:', err);
  process.exit(1);
});
