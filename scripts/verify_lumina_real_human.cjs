const { chromium } = require('playwright');
const path = require('path');

(async () => {
  console.log('🚀 Launching Chromium to test Lumina Real-Human Advancements...');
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
    console.log('Navigating to http://[::1]:5175/#mentor ...');
    await page.goto('http://[::1]:5175/#mentor', { waitUntil: 'domcontentloaded', timeout: 35000 });

    await page.waitForSelector('canvas', { timeout: 20000 });
    console.log('✅ 3D Canvas located on screen.');

    const askBtn = page.locator('#btn-ask-doubt');
    await askBtn.waitFor({ state: 'visible', timeout: 35000 });
    console.log('✅ Lumina model and classroom loaded.');

    const artifactDir = path.resolve(process.env.USERPROFILE || 'C:/Users/moham', '.gemini/antigravity/brain/4661aa39-a5c8-4add-8a24-d10ee1415e5c');

    // Capture Step 1: Living Human Idle Stance
    console.log('Waiting 2s to observe breathing & postural sway...');
    await page.waitForTimeout(2000);
    const idlePath = path.join(artifactDir, 'lumina_human_idle_living.png');
    await page.screenshot({ path: idlePath, fullPage: false });
    console.log(`📸 Living idle stance captured: ${idlePath}`);

    // Click "Ask Any Doubt & Write"
    console.log('Clicking Ask Doubt button...');
    await askBtn.click();
    await page.waitForTimeout(1000);

    // Ask math doubt: "A+B=4, A+2B=8 FIND A & B"
    console.log('Submitting doubt...');
    const input = page.locator('input[placeholder*="Ask anything"]').last();
    await input.fill('A+B=4, A+2B=8 FIND A & B');
    await input.press('Enter');

    // Wait for Lumina to analyze, write on board, and turn to speak
    console.log('Waiting for writing and spoken explanation...');
    await page.waitForTimeout(7000);

    const speakingPath = path.join(artifactDir, 'lumina_human_speaking_gesture.png');
    await page.screenshot({ path: speakingPath, fullPage: false });
    console.log(`📸 Real-human speaking gesture & board captured: ${speakingPath}`);

  } catch (err) {
    console.error('❌ Verification script error:', err);
  } finally {
    await browser.close();
    console.log('🏁 Browser closed.');
  }
})();
