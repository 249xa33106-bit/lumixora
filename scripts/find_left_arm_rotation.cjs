const { chromium } = require('playwright');
const path = require('path');

async function findLeftArmRotation() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  await page.goto('http://[::1]:5175/#mentor', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('canvas', { timeout: 15000 });
  await page.waitForTimeout(3000);

  // We test setting Bip01_L_UpperArm and Bip01_R_UpperArm directly
  const testCases = [
    { name: 'test_1_pos', lx: 0.5, ly: 1.4, lz: 0.7, rx: 0.5, ry: -1.4, rz: 0.7 },
    { name: 'test_2_neg', lx: 0.5, ly: 1.4, lz: -0.7, rx: 0.5, ry: -1.4, rz: 0.7 },
    { name: 'test_3_flip', lx: -0.5, ly: 1.4, lz: 0.7, rx: 0.5, ry: -1.4, rz: 0.7 },
    { name: 'test_4_zero', lx: 0.0, ly: 1.4, lz: 0.0, rx: 0.5, ry: -1.4, rz: 0.7 },
    { name: 'test_5_natural', lx: 0.5, ly: 1.4, lz: -1.4, rx: 0.5, ry: -1.4, rz: 0.7 },
    { name: 'test_6_rot', lx: 0.5, ly: -1.4, lz: -0.7, rx: 0.5, ry: -1.4, rz: 0.7 }
  ];

  for (const tc of testCases) {
    await page.evaluate((c) => {
      const char = window.__luminaCharacter;
      if (char) {
        char.traverse(b => {
          if (b.name === 'Bip01_L_UpperArm') b.rotation.set(c.lx, c.ly, c.lz);
          if (b.name === 'Bip01_R_UpperArm') b.rotation.set(c.rx, c.ry, c.rz);
          if (b.name === 'Bip01_L_Forearm') b.rotation.set(0, 0, 0);
          if (b.name === 'Bip01_R_Forearm') b.rotation.set(0, 0, 0);
        });
      }
    }, tc);

    await page.waitForTimeout(300);
    const shotPath = path.resolve(`C:/Users/moham/.gemini/antigravity/brain/4661aa39-a5c8-4add-8a24-d10ee1415e5c/${tc.name}.png`);
    await page.screenshot({ path: shotPath });
    console.log(`Saved ${tc.name}`);
  }

  await browser.close();
}

findLeftArmRotation();
