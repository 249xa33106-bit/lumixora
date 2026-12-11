const { chromium } = require('playwright');
const path = require('path');

async function testZeroRot() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  await page.goto('http://[::1]:5175/#mentor', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('canvas', { timeout: 15000 });
  await page.waitForTimeout(3000);

  // Take screenshot
  const shotPath = path.resolve('C:/Users/moham/.gemini/antigravity/brain/4661aa39-a5c8-4add-8a24-d10ee1415e5c/zero_test.png');
  await page.screenshot({ path: shotPath });
  console.log('Saved');
  await browser.close();
}

testZeroRot();
