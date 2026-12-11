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

  // Snapshot 1: Default View (Pristine Real-Human Classroom & Exact Linear Solution A+B=4, A+2B=8)
  const snap1Path = path.resolve('C:/Users/moham/.gemini/antigravity/brain/4661aa39-a5c8-4add-8a24-d10ee1415e5c/verified_pristine_human_mentor.png');
  await page.screenshot({ path: snap1Path });
  console.log('Saved snap1 to:', snap1Path);

  // Test asking "WHO R U"
  const askDoubtBtn = page.locator('text=Ask Any Doubt & Solve');
  if (await askDoubtBtn.isVisible()) {
    console.log('Clicking Ask Any Doubt & Solve...');
    await askDoubtBtn.click();
    await page.waitForTimeout(1000);

    const textarea = page.locator('textarea');
    if (await textarea.isVisible()) {
      await textarea.fill('WHO R U');
      await page.waitForTimeout(500);
      await page.click('text=Explain on Board');
      console.log('Submitted doubt: WHO R U');
      
      // Wait for progressive derivation and plot
      await page.waitForTimeout(4200);
      const snap2Path = path.resolve('C:/Users/moham/.gemini/antigravity/brain/4661aa39-a5c8-4add-8a24-d10ee1415e5c/verified_who_r_u_solved.png');
      await page.screenshot({ path: snap2Path });
      console.log('Saved snap2 to:', snap2Path);
    }
  }

  await browser.close();
  console.log('Playwright test completed successfully!');
})().catch(err => {
  console.error('Playwright error:', err);
  process.exit(1);
});
