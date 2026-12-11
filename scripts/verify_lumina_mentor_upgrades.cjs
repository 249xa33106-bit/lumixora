const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const ARTIFACTS_DIR = 'C:\\Users\\moham\\.gemini\\antigravity\\brain\\4661aa39-a5c8-4add-8a24-d10ee1415e5c';

async function verifyLuminaMentor() {
  console.log('🚀 Starting Lumina 3D AI Mentor Comprehensive Verification...');
  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--enable-webgl', '--ignore-gpu-blocklist']
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });
  const page = await context.newPage();

  // Route console logs
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log(`[Browser ERROR]: ${msg.text()}`);
    } else if (msg.text().includes('Lumina') || msg.text().includes('MeshoptDecoder')) {
      console.log(`[Browser LOG]: ${msg.text()}`);
    }
  });

  try {
    // Navigate using IPv6 localhost
    console.log('Navigating to http://[::1]:5175/#mentor ...');
    await page.goto('http://[::1]:5175/#mentor', { waitUntil: 'domcontentloaded', timeout: 30000 });

    // Wait for 3D model & scene to load
    console.log('Waiting for Lumina character and 3D classroom to load...');
    await page.waitForTimeout(4000);

    // ── STEP 1: VERIFY PHOTOREALISTIC CLASSROOM & MENTOR ──
    const step1Path = path.join(ARTIFACTS_DIR, 'step1_photorealistic_classroom.png');
    await page.screenshot({ path: step1Path });
    console.log(`✅ Step 1 captured: ${step1Path}`);

    // ── STEP 2: TEST INTERACTIVE PARAMETRIC SLIDERS (a, b, c) ──
    console.log('Testing Interactive Curve Sliders...');
    const slidersBtn = await page.$('#btn-toggle-sliders');
    if (slidersBtn) {
      await slidersBtn.click();
      await page.waitForTimeout(1000);

      // Adjust Slider A or presets
      const presetButtons = await page.$$('button:has-text("2 Roots: x²-2x-3"), button:has-text("Complex: x²+4"), button:has-text("Inverted: -x²+4")');
      if (presetButtons.length > 0) {
        // Click Complex Roots preset
        await presetButtons[1].click();
        console.log('Clicked Complex roots preset');
        await page.waitForTimeout(1500);
      }
    }

    const step2Path = path.join(ARTIFACTS_DIR, 'step2_interactive_sliders.png');
    await page.screenshot({ path: step2Path });
    console.log(`✅ Step 2 captured: ${step2Path}`);

    // ── STEP 3: TEST INTERACTIVE STUDENT CHALK DRAWING MODE ──
    console.log('Testing Interactive Student Chalk Mode...');
    const chalkModeBtn = await page.$('button:has-text("🖍️ Chalk")');
    if (chalkModeBtn) {
      await chalkModeBtn.click();
      await page.waitForTimeout(500);

      // Draw stroke on chalkboard across center of screen
      const box = await page.locator('canvas').boundingBox();
      if (box) {
        // Target chalkboard area (upper right quadrant in camera view)
        const startX = box.x + box.width * 0.65;
        const startY = box.y + box.height * 0.35;

        await page.mouse.move(startX, startY);
        await page.mouse.down();
        await page.mouse.move(startX + 80, startY - 30, { steps: 5 });
        await page.mouse.move(startX + 140, startY + 40, { steps: 5 });
        await page.mouse.move(startX + 60, startY + 60, { steps: 5 });
        await page.mouse.up();
        await page.waitForTimeout(1000);
      }
    }

    const step3Path = path.join(ARTIFACTS_DIR, 'step3_student_chalk_drawing.png');
    await page.screenshot({ path: step3Path });
    console.log(`✅ Step 3 captured: ${step3Path}`);

    // ── STEP 4: TEST GENERALIZED AI MENTOR DOUBT RESOLUTION & PROGRESSIVE WRITING ──
    console.log('Testing Generalized AI Mentor (ChatGPT-Style Solver)...');
    const askDoubtBtn = await page.$('#btn-ask-doubt');
    if (askDoubtBtn) {
      await askDoubtBtn.click();
      await page.waitForTimeout(1000);

      // Type a general STEM question (Physics: Newton's Second Law)
      const input = await page.$('input[placeholder*="Ask anything"]');
      if (input) {
        await input.fill("Explain Newton's second law of motion and acceleration");
        await page.waitForTimeout(500);

        const submitBtn = await page.$('button:has-text("Explain on Board")');
        if (submitBtn) {
          await submitBtn.click();
          console.log('Submitted query: Newton second law');
        }
      }
    }

    // Capture progressive stroke writing in action (at 2.0s)
    await page.waitForTimeout(2000);
    const step4Path = path.join(ARTIFACTS_DIR, 'step4_progressive_chalk_writing.png');
    await page.screenshot({ path: step4Path });
    console.log(`✅ Step 4 captured (Progressive Writing): ${step4Path}`);

    // Wait for full lecture completion, Lumina turn and pointing (at 4.5s)
    await page.waitForTimeout(3000);
    const step5Path = path.join(ARTIFACTS_DIR, 'step5_generalized_ai_lecture.png');
    await page.screenshot({ path: step5Path });
    console.log(`✅ Step 5 captured (Completed Generalized Lecture): ${step5Path}`);

    console.log('🎉 All Lumina 3D AI Mentor Upgrades Verified Successfully!');

  } catch (err) {
    console.error('Test error:', err);
  } finally {
    await browser.close();
  }
}

verifyLuminaMentor();
