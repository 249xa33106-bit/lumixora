const { chromium } = require('playwright');
const path = require('path');

const ARTIFACTS_DIR = 'C:\\Users\\moham\\.gemini\\antigravity\\brain\\4661aa39-a5c8-4add-8a24-d10ee1415e5c';

async function testQuicksortLecture() {
  console.log('Testing Quicksort lecture with full diagram view...');
  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--enable-webgl', '--ignore-gpu-blocklist']
  });

  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  await page.goto('http://[::1]:5175/#mentor', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(3500);

  // Click ask doubt
  const askBtn = await page.$('#btn-ask-doubt');
  if (askBtn) {
    await askBtn.click();
    await page.waitForTimeout(800);

    const input = await page.$('input[placeholder*="Ask anything"]');
    if (input) {
      await input.fill("Explain Quicksort algorithm and divide and conquer");
      await page.waitForTimeout(400);

      const submitBtn = await page.$('button:has-text("Explain on Board")');
      if (submitBtn) await submitBtn.click();
    }
  }

  // Wait 4.5 seconds for complete writing and diagram rendering
  await page.waitForTimeout(4500);

  const outPath = path.join(ARTIFACTS_DIR, 'step6_quicksort_tree_lecture.png');
  await page.screenshot({ path: outPath });
  console.log(`✅ Captured Quicksort lecture: ${outPath}`);

  await browser.close();
}

testQuicksortLecture();
