const { chromium } = require('playwright');
const path = require('path');

async function testAnimClips() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  await page.goto('http://[::1]:5175/#mentor', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('canvas', { timeout: 15000 });
  await page.waitForTimeout(3000);

  // In the browser, check what tracks are in anim_idle and anim_point
  const animInfo = await page.evaluate(() => {
    // Check actions
    return {
      hasMixer: !!window.__luminaCharacter
    };
  });
  console.log('Anim info:', animInfo);

  await browser.close();
}

testAnimClips();
