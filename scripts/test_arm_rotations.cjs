const { chromium } = require('playwright');

async function testAllArmBones() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  await page.goto('http://[::1]:5175/#mentor', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('canvas', { timeout: 15000 });
  await page.waitForTimeout(3500);

  const boneData = await page.evaluate(() => {
    const char = window.__luminaCharacter;
    const bones = {};
    if (char) {
      char.traverse(c => {
        if (c.isBone && (c.name.includes('Arm') || c.name.includes('Forearm') || c.name.includes('Hand') || c.name.includes('Clavicle'))) {
          bones[c.name] = {
            rot: { x: c.rotation.x.toFixed(3), y: c.rotation.y.toFixed(3), z: c.rotation.z.toFixed(3) }
          };
        }
      });
    }
    return bones;
  });

  console.log('All Arm Bones:', JSON.stringify(boneData, null, 2));
  await browser.close();
}

testAllArmBones();
