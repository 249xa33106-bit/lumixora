const { chromium } = require('playwright');
const path = require('path');

async function verifyLinearSystemAdvancement() {
  console.log('🚀 Launching Chromium to test Lumina Real-Human & Linear Solver advancements...');
  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });
  const page = await context.newPage();

  page.on('console', msg => {
    if (msg.type() === 'error') console.log('Browser Error:', msg.text());
  });

  try {
    console.log('Navigating to http://[::1]:5175/#mentor ...');
    await page.goto('http://[::1]:5175/#mentor', { waitUntil: 'domcontentloaded', timeout: 30000 });

    // Wait for canvas
    await page.waitForSelector('canvas', { timeout: 15000 });
    console.log('✅ 3D Canvas located on screen.');

    // Wait for classroom to load
    await page.waitForTimeout(4000);

    const idlePath = path.resolve('C:/Users/moham/.gemini/antigravity/brain/4661aa39-a5c8-4add-8a24-d10ee1415e5c/verified_lumina_relaxed_idle_posture.png');
    await page.screenshot({ path: idlePath, fullPage: true });
    console.log(`📸 Relaxed human idle stance captured: ${idlePath}`);

    // Click Ask Any Doubt button
    const askBtn = await page.waitForSelector('#btn-ask-doubt', { timeout: 8000 });
    await askBtn.click();
    console.log('Clicking Ask Doubt button...');

    // Wait for doubt input textarea / input
    await page.waitForTimeout(1000);
    const inputSelector = 'textarea, input[type="text"]';
    await page.waitForSelector(inputSelector, { timeout: 5000 });
    
    // Type user's exact question: "A+B=4, A+2B=8 FIND A & B"
    const inputField = await page.$(inputSelector);
    await inputField.fill('A+B=4, A+2B=8 FIND A & B');
    console.log('Filled question: "A+B=4, A+2B=8 FIND A & B"');

    // Click submit button
    const submitBtn = await page.$('button:has-text("Ask Lumina"), button:has-text("Explain"), button:has-text("Submit"), button[type="submit"]');
    if (submitBtn) {
      await submitBtn.click();
      console.log('Clicked submit button.');
    } else {
      await inputField.press('Enter');
      console.log('Pressed Enter to submit.');
    }

    // Wait for progressive stroke writing (5 stages take ~4.5 seconds)
    console.log('Waiting for progressive chalkboard writing and explanation...');
    await page.waitForTimeout(5500);

    const solvedPath = path.resolve('C:/Users/moham/.gemini/antigravity/brain/4661aa39-a5c8-4add-8a24-d10ee1415e5c/verified_linear_system_chalkboard_solved.png');
    await page.screenshot({ path: solvedPath, fullPage: true });
    console.log(`📸 Solved linear system chalkboard captured: ${solvedPath}`);

  } catch (err) {
    console.error('❌ Verification failed:', err);
  } finally {
    await browser.close();
    console.log('🏁 Browser closed.');
  }
}

verifyLinearSystemAdvancement();
