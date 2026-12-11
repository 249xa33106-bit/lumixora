const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const BASE_URL = 'https://lumixora.pages.dev';
const OUTPUT_DIR = path.join(__dirname, '..', 'demo_production', 'raw_videos');

async function fixCodeEditor() {
  const sceneDir = path.join(OUTPUT_DIR, 'scene_08_code_editor_fixed');
  if (!fs.existsSync(sceneDir)) fs.mkdirSync(sceneDir, { recursive: true });

  const browser = await chromium.launch({
    headless: true,
    args: ['--enable-webgl', '--no-sandbox']
  });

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
        xp: 4850
      }));
    } catch (e) {}
  });

  console.log('Navigating to coding practice with domcontentloaded...');
  await page.goto(`${BASE_URL}/#coding-practice`, { waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.waitForTimeout(2000);
  await page.evaluate(() => {
    window.scrollBy({ top: 350, behavior: 'smooth' });
  });
  await page.waitForTimeout(4000);

  await context.close();
  await browser.close();

  const files = fs.readdirSync(sceneDir).filter(f => f.endsWith('.webm'));
  if (files.length > 0) {
    const rawFile = path.join(sceneDir, files[0]);
    const finalFile = path.join(OUTPUT_DIR, 'scene_08_code_editor.webm');
    fs.copyFileSync(rawFile, finalFile);
    console.log(`Successfully fixed scene_08_code_editor.webm (${fs.statSync(finalFile).size} bytes)`);
  }
}

fixCodeEditor().catch(console.error);
