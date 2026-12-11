const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();

  const consoleErrors = [];
  const failedRequests = [];
  const apiResponses = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => consoleErrors.push(err.message));
  page.on('requestfailed', (req) => failedRequests.push(`${req.url()} -> ${req.failure()?.errorText}`));
  page.on('response', async (res) => {
    if (res.url().includes('/lumina-api/ask')) {
      try {
        const json = await res.json();
        apiResponses.push({
          status: res.status(),
          provider: json.provider,
          verified: json.verified,
          latency_ms: json.latency_ms,
          conclusion: json.lecturePlan?.boxedConclusion,
          spoken: json.lecturePlan?.spokenExplanation?.slice(0, 100),
        });
      } catch {}
    }
  });

  await page.goto('http://localhost:5175/#mentor', { waitUntil: 'domcontentloaded', timeout: 20000 });
  await page.waitForSelector('canvas', { timeout: 15000 });
  await page.waitForTimeout(3000);

  // Test 1: Verify 3D canvas exists and NO static lumina_chalkboard_classroom.jpg image is rendered
  const hasCanvas = await page.locator('canvas').count();
  const hasStaticMentorImg = await page.locator('img[src*="lumina_chalkboard_classroom"]').count();
  console.log('TEST1_CANVAS_COUNT:', hasCanvas, 'STATIC_IMG_COUNT:', hasStaticMentorImg);

  // Test 2: Verified Math via SymPy + Live AI ("A+B=4, A+2B=8")
  await page.click('#btn-ask-doubt');
  await page.waitForTimeout(400);
  await page.fill('input[placeholder*="Ask anything"]', 'A+B=4, A+2B=8');
  await page.click('button:has-text("Explain on Board")');
  await page.waitForTimeout(7500);

  const snapMath = path.resolve('C:/Users/moham/.gemini/antigravity/brain/4661aa39-a5c8-4add-8a24-d10ee1415e5c/verified_3d_lumina_track_a.png');
  await page.screenshot({ path: snapMath });

  // Test 3: Unscripted Live AI Question ("Why does ice float on water?")
  await page.click('#btn-ask-doubt');
  await page.waitForTimeout(400);
  await page.fill('input[placeholder*="Ask anything"]', 'Why does ice float on water?');
  await page.click('button:has-text("Explain on Board")');
  await page.waitForTimeout(6500);

  // Test 4: Dance Activity
  await page.click('button[title="Performance & Activities Menu"]');
  await page.waitForTimeout(400);
  const danceBtn = page.locator('button:has-text("Dance")');
  if (await danceBtn.isVisible()) {
    await danceBtn.click();
    await page.waitForTimeout(1500);
  }

  console.log('API_RESPONSES:', JSON.stringify(apiResponses));
  console.log('CONSOLE_ERRORS:', JSON.stringify(consoleErrors));
  console.log('FAILED_REQUESTS:', JSON.stringify(failedRequests));

  await browser.close();
})().catch((err) => {
  console.error('TEST_ERROR:', err);
  process.exit(1);
});
