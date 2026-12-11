const { chromium } = require('playwright');

async function checkActiveAction() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  await page.goto('http://[::1]:5175/#mentor', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('canvas', { timeout: 15000 });
  await page.waitForTimeout(3000);

  const status = await page.evaluate(() => {
    // Check mixer
    const char = window.__luminaCharacter;
    return {
      hasChar: !!char
    };
  });

  console.log('Status:', status);
  await browser.close();
}

checkActiveAction();
