const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const BASE_URL = 'https://lumixora.pages.dev';
const OUTPUT_DIR = path.join(__dirname, '..', 'demo_production', 'raw_videos');

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

async function recordScene(browser, name, url, actionsFn, durationMs = 8000) {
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
  
  // Set localStorage demo user session so all dashboards and tools are fully accessible without login prompts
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
  
  // Find the generated webm video file and rename it cleanly
  const files = fs.readdirSync(sceneDir).filter(f => f.endsWith('.webm'));
  if (files.length > 0) {
    const rawFile = path.join(sceneDir, files[0]);
    const finalFile = path.join(OUTPUT_DIR, `${name}.webm`);
    fs.copyFileSync(rawFile, finalFile);
    console.log(`Saved authentic recording: ${finalFile}`);
  }
}

async function runAllRecordings() {
  console.log('Launching headless Chromium for 1080p60 cinematic screen capture...');
  const browser = await chromium.launch({
    headless: true,
    args: ['--enable-webgl', '--no-sandbox', '--disable-setuid-sandbox']
  });

  // Scene 3: AI Placement Commander
  await recordScene(browser, 'scene_03_ai_commander', `${BASE_URL}/#ai-commander`, async (page) => {
    await page.waitForTimeout(2000);
    // Smooth scroll down to reveal ATS match score gauge and radar
    await page.evaluate(() => {
      window.scrollBy({ top: 380, behavior: 'smooth' });
    });
    await page.waitForTimeout(3000);
    await page.evaluate(() => {
      window.scrollBy({ top: 400, behavior: 'smooth' });
    });
    await page.waitForTimeout(3000);
  });

  // Scene 4: BoloClass
  await recordScene(browser, 'scene_04_boloclass', `${BASE_URL}/#boloclass`, async (page) => {
    await page.waitForTimeout(2000);
    // Click lesson or interactive prompt
    const interactivePill = page.locator('button, [role="button"]').first();
    if (await interactivePill.isVisible()) {
      await interactivePill.hover();
    }
    await page.waitForTimeout(2000);
    await page.evaluate(() => {
      window.scrollBy({ top: 250, behavior: 'smooth' });
    });
    await page.waitForTimeout(4000);
  });

  // Scene 5: AI Mock Interview Room
  await recordScene(browser, 'scene_05_mock_interview', `${BASE_URL}/#interview`, async (page) => {
    await page.waitForTimeout(2500);
    await page.evaluate(() => {
      window.scrollBy({ top: 300, behavior: 'smooth' });
    });
    await page.waitForTimeout(4500);
  });

  // Scene 6: Student Perks & Marketplace
  await recordScene(browser, 'scene_06_student_perks', `${BASE_URL}/#student-offers`, async (page) => {
    await page.waitForTimeout(2000);
    await page.evaluate(() => {
      window.scrollBy({ top: 400, behavior: 'smooth' });
    });
    await page.waitForTimeout(2500);
    await page.evaluate(() => {
      window.scrollBy({ top: 350, behavior: 'smooth' });
    });
    await page.waitForTimeout(2500);
  });

  // Scene 7: Hackathon Command Radar
  await recordScene(browser, 'scene_07_hackathons', `${BASE_URL}/#hackathons`, async (page) => {
    await page.waitForTimeout(2000);
    await page.evaluate(() => {
      window.scrollBy({ top: 350, behavior: 'smooth' });
    });
    await page.waitForTimeout(3000);
    await page.evaluate(() => {
      window.scrollBy({ top: 400, behavior: 'smooth' });
    });
    await page.waitForTimeout(2500);
  });

  // Scene 8: Montage Tools (Code Editor & Verification)
  await recordScene(browser, 'scene_08_code_editor', `${BASE_URL}/#coding-practice`, async (page) => {
    await page.waitForTimeout(2500);
    await page.evaluate(() => {
      window.scrollBy({ top: 300, behavior: 'smooth' });
    });
    await page.waitForTimeout(4000);
  });

  await recordScene(browser, 'scene_08_verification', `${BASE_URL}/#verify`, async (page) => {
    await page.waitForTimeout(2500);
    await page.evaluate(() => {
      window.scrollBy({ top: 300, behavior: 'smooth' });
    });
    await page.waitForTimeout(4000);
  });

  await browser.close();
  console.log('\nAll authentic screen recordings captured successfully!');
}

runAllRecordings().catch(console.error);
