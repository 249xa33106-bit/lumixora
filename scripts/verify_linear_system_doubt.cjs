const { chromium } = require('playwright');
const path = require('path');

(async () => {
  console.log('🚀 Launching Chromium to test Lumina linear system doubt solving...');
  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const context = await browser.newContext({
    viewport: { width: 1400, height: 900 }
  });

  const page = await context.newPage();

  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log(`[Browser Console Error] ${msg.text()}`);
    }
  });

  try {
    console.log('Navigating to http://localhost:5175/#mentor ...');
    await page.goto('http://localhost:5175/#mentor', { waitUntil: 'domcontentloaded', timeout: 30000 });

    await page.waitForSelector('canvas', { timeout: 15000 });
    console.log('✅ 3D Canvas located on screen.');

    // Wait until loading overlay is gone and Ask Doubt button is visible
    console.log('Waiting for Lumina 3D model and scene to finish loading...');
    const askBtn = page.locator('#btn-ask-doubt');
    await askBtn.waitFor({ state: 'visible', timeout: 30000 });
    await page.waitForTimeout(1000);

    // Click "Ask Any Doubt & Write"
    console.log('Clicking Ask Doubt button...');
    await askBtn.click();

    await page.waitForTimeout(1000);

    // Type the exact doubt: "A+B=4, A+2B=8 FIND A & B"
    console.log('Typing: "A+B=4, A+2B=8 FIND A & B" into doubt input...');
    const input = page.locator('input[placeholder*="Ask anything"]').last();
    await input.fill('A+B=4, A+2B=8 FIND A & B');

    // Submit by pressing Enter
    await input.press('Enter');
    console.log('✅ Doubt submitted via Enter key.');

    // Wait for analysis, writing on board, and pointing action
    console.log('Waiting 6s for Lumina to write step-by-step on board...');
    await page.waitForTimeout(6500);

    // Capture screenshot of the verified classroom
    const artifactDir = path.resolve(process.env.USERPROFILE || 'C:/Users/moham', '.gemini/antigravity/brain/4661aa39-a5c8-4add-8a24-d10ee1415e5c');
    const screenshotPath = path.join(artifactDir, 'verified_linear_system_solution.png');
    
    await page.screenshot({ path: screenshotPath, fullPage: false });
    console.log(`📸 Screenshot successfully captured at: ${screenshotPath}`);

  } catch (err) {
    console.error('❌ Verification script error:', err);
  } finally {
    await browser.close();
    console.log('🏁 Browser closed.');
  }
})();
