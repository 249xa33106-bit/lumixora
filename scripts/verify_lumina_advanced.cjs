const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const b = await chromium.launch({ headless: true });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  p.on('pageerror', (e) => errors.push(e.message));

  await p.goto('http://127.0.0.1:5175/#mentor', { waitUntil: 'domcontentloaded', timeout: 25000 });
  await p.waitForSelector('canvas', { timeout: 30000 });
  await p.waitForTimeout(2500);

  await p.click('#btn-ask-doubt');
  await p.waitForTimeout(300);
  await p.fill('input[placeholder*="Ask anything"]', 'Explain the solar system and gravity');
  const askPromise = p.waitForResponse((r) => r.url().includes('/lumina-api/ask'), { timeout: 30000 });
  await p.click('button:has-text("Explain on Board")');
  const askRes = await askPromise;
  const json = await askRes.json();
  console.log('ASK_STATUS:', askRes.status(), 'PROVIDER:', json.provider, 'TITLE:', json.lecturePlan?.title);

  await p.waitForTimeout(4800);
  const out = path.resolve('C:/Users/moham/.gemini/antigravity/brain/4661aa39-a5c8-4add-8a24-d10ee1415e5c/verified_advanced_lumina.png');
  await p.screenshot({ path: out });
  console.log('CONSOLE_ERRORS:', JSON.stringify(errors));
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
