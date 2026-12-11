const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const BASE_URL = 'https://lumixora.pages.dev';
const OUTPUT_DIR = path.join(__dirname, '..', 'demo_production', 'raw_videos');

async function recordScene(browser, name, url, actionsFn, durationMs = 7000) {
  console.log(`\n--- Recording Scene: ${name} (${url}) ---`);
  const sceneDir = path.join(OUTPUT_DIR, name);
  if (!fs.existsSync(sceneDir)) fs.mkdirSync(sceneDir, { recursive: true });

  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 2,
    recordVideo: {
      dir: sceneDir,
      size: { width: 1920, height: 1080 }
    }
  });

  const page = await context.newPage();
  
  await page.addInitScript(() => {
    try {
      localStorage.setItem('lumixora_token', 'demo_token_authenticated_2026');
      localStorage.setItem('lumixora_user', JSON.stringify({
        uid: 'demo_user_101',
        name: 'Keshava Reddy',
        email: 'keshava.scholar@lumixora.in',
        role: 'student',
        verified: true,
        xp: 4850,
        streak: 14
      }));
    } catch (e) {}
  });

  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1500);

    if (actionsFn) {
      await actionsFn(page);
    } else {
      await page.waitForTimeout(durationMs);
    }
  } catch (err) {
    console.error(`Error during recording ${name}:`, err.message);
  }

  await context.close();
  
  const files = fs.readdirSync(sceneDir).filter(f => f.endsWith('.webm'));
  if (files.length > 0) {
    const rawFile = path.join(sceneDir, files[0]);
    const finalFile = path.join(OUTPUT_DIR, `${name}.webm`);
    fs.copyFileSync(rawFile, finalFile);
    console.log(`Saved authentic recording: ${finalFile}`);
  }
}

async function run() {
  const browser = await chromium.launch({
    headless: true,
    args: ['--enable-webgl', '--no-sandbox', '--disable-setuid-sandbox']
  });

  // Scene 8: Code Editor
  await recordScene(browser, 'scene_08_code_editor', `${BASE_URL}/#coding-practice`, async (page) => {
    await page.waitForTimeout(2000);
    await page.evaluate(() => {
      window.scrollBy({ top: 320, behavior: 'smooth' });
    });
    await page.waitForTimeout(3500);
  });

  // Scene 8b: Verification
  await recordScene(browser, 'scene_08_verification', `${BASE_URL}/#verify`, async (page) => {
    await page.waitForTimeout(2000);
    await page.evaluate(() => {
      window.scrollBy({ top: 300, behavior: 'smooth' });
    });
    await page.waitForTimeout(3500);
  });

  await browser.close();
  console.log('\nRemaining authentic screen recordings completed successfully!');
}

run().catch(console.error);
