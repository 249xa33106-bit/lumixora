const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const LOCAL_URL = 'http://localhost:5176';
const VIDEO_DIR = path.join(__dirname, '..', 'demo_production', 'authentic_videos');
const PREVIEWS_DIR = path.join(__dirname, '..', 'demo_production', 'scene_previews');

if (!fs.existsSync(VIDEO_DIR)) fs.mkdirSync(VIDEO_DIR, { recursive: true });
if (!fs.existsSync(PREVIEWS_DIR)) fs.mkdirSync(PREVIEWS_DIR, { recursive: true });

async function recordPortal(browser, config) {
  console.log(`\n======================================================`);
  console.log(`RECORDING: ${config.name} (${config.hash})`);
  console.log(`Duration: ${config.durationSec}s | Target: ${config.id}.webm`);
  console.log(`======================================================`);

  const tempDir = path.join(VIDEO_DIR, `temp_${config.id}`);
  if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1.5,
    recordVideo: {
      dir: tempDir,
      size: { width: 1920, height: 1080 }
    }
  });

  const page = await context.newPage();

  // Full authenticated founder/scholar credentials with zero payment gates
  await page.addInitScript(() => {
    localStorage.setItem('lumixora_isAuthenticated', 'true');
    localStorage.setItem('lumixora_user', JSON.stringify({
      uid: 'founder_001',
      name: 'Shaik Sowban',
      email: 'founder@lumixora.com',
      role: 'founder',
      oneTimeFeePaid: true
    }));
  });

  console.log(`Navigating to ${LOCAL_URL}/${config.hash}...`);
  await page.goto(`${LOCAL_URL}/${config.hash}`, { waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.waitForTimeout(3000);

  // Perform genuine, smooth cinematic interactions
  if (config.interact) {
    await config.interact(page);
  } else {
    // Default cinematic scroll
    await page.evaluate(() => window.scrollBy({ top: 250, behavior: 'smooth' }));
    await page.waitForTimeout(config.durationSec * 1000 - 3000);
  }

  // Capture representative middle frame for verification
  const previewPath = path.join(PREVIEWS_DIR, `${config.id}_preview.png`);
  await page.screenshot({ path: previewPath });
  console.log(`Captured preview frame: ${previewPath} (${fs.statSync(previewPath).size} bytes)`);

  await context.close();

  // Move video file
  const vFiles = fs.readdirSync(tempDir).filter(f => f.endsWith('.webm'));
  if (vFiles.length > 0) {
    const rawFile = path.join(tempDir, vFiles[0]);
    const finalFile = path.join(VIDEO_DIR, `${config.id}.webm`);
    fs.copyFileSync(rawFile, finalFile);
    console.log(`Saved authentic recording: ${finalFile} (${fs.statSync(finalFile).size} bytes)`);
  }
}

async function runAllRecordings() {
  const browser = await chromium.launch({
    headless: true,
    args: ['--enable-webgl', '--no-sandbox']
  });

  const SCENES = [
    {
      id: 'scene_03_ai_commander',
      name: 'AI Placement Commander',
      hash: '#ai-commander',
      durationSec: 10,
      interact: async (page) => {
        await page.waitForTimeout(1500);
        // Smooth scroll to showcase ATS gauge, radar, and company readiness
        await page.evaluate(() => window.scrollBy({ top: 380, behavior: 'smooth' }));
        await page.waitForTimeout(2500);
        await page.evaluate(() => window.scrollBy({ top: 300, behavior: 'smooth' }));
        await page.waitForTimeout(3000);
      }
    },
    {
      id: 'scene_04_boloclass',
      name: 'BoloClass Multi-Agent AI Classroom',
      hash: '#boloclass',
      durationSec: 10,
      interact: async (page) => {
        await page.waitForTimeout(1500);
        // Interact with classroom player & debate mode
        const debateButton = page.locator('button:has-text("Debate"), button:has-text("Classmate"), button:has-text("Lecture")').first();
        if (await debateButton.isVisible()) {
          await debateButton.click().catch(() => {});
        }
        await page.waitForTimeout(2000);
        await page.evaluate(() => window.scrollBy({ top: 320, behavior: 'smooth' }));
        await page.waitForTimeout(3500);
      }
    },
    {
      id: 'scene_05_mock_interview',
      name: 'AI Mock Interview Room',
      hash: '#interview',
      durationSec: 10,
      interact: async (page) => {
        await page.waitForTimeout(1500);
        // Smooth scroll through hiring standards and questions
        await page.evaluate(() => window.scrollBy({ top: 350, behavior: 'smooth' }));
        await page.waitForTimeout(3000);
        await page.evaluate(() => window.scrollBy({ top: 250, behavior: 'smooth' }));
        await page.waitForTimeout(2500);
      }
    },
    {
      id: 'scene_06_student_perks',
      name: 'Student Perks Marketplace ($14,500+ Value)',
      hash: '#student-offers',
      durationSec: 9,
      interact: async (page) => {
        await page.waitForTimeout(1500);
        // Scroll through verified benefit passes
        await page.evaluate(() => window.scrollBy({ top: 360, behavior: 'smooth' }));
        await page.waitForTimeout(2500);
        await page.evaluate(() => window.scrollBy({ top: 300, behavior: 'smooth' }));
        await page.waitForTimeout(2000);
      }
    },
    {
      id: 'scene_07_hackathons',
      name: 'Hackathon Command Radar (SIH & Contests)',
      hash: '#hackathons',
      durationSec: 9,
      interact: async (page) => {
        await page.waitForTimeout(1500);
        // Scroll through live hackathon countdowns and prize cards
        await page.evaluate(() => window.scrollBy({ top: 400, behavior: 'smooth' }));
        await page.waitForTimeout(2500);
        await page.evaluate(() => window.scrollBy({ top: 350, behavior: 'smooth' }));
        await page.waitForTimeout(2000);
      }
    },
    {
      id: 'scene_08_coding_practice',
      name: 'Monaco Algorithmic Code Arena',
      hash: '#coding-practice',
      durationSec: 7,
      interact: async (page) => {
        await page.waitForTimeout(1500);
        await page.evaluate(() => window.scrollBy({ top: 280, behavior: 'smooth' }));
        await page.waitForTimeout(3500);
      }
    },
    {
      id: 'scene_08_verify',
      name: 'Proof-of-Skill Cryptographic Verification',
      hash: '#verify',
      durationSec: 6,
      interact: async (page) => {
        await page.waitForTimeout(1500);
        await page.evaluate(() => window.scrollBy({ top: 260, behavior: 'smooth' }));
        await page.waitForTimeout(3000);
      }
    }
  ];

  for (const s of SCENES) {
    await recordPortal(browser, s);
  }

  await browser.close();
  console.log('\nAll authentic video recordings and preview frames captured successfully!');
}

runAllRecordings().catch(console.error);
