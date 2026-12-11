const { chromium } = require('playwright');
const path = require('path');

(async () => {
  console.log('🚀 Launching Chromium to test Video Portal with authenticated user...');
  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const context = await browser.newContext({
    viewport: { width: 1400, height: 900 }
  });

  const page = await context.newPage();

  // Inject authenticated scholar in localStorage
  await page.addInitScript(() => {
    const mockUser = {
      id: 'scholar-249xa33106',
      name: 'Shaik Mohammad',
      email: '249xa33106@gprec.ac.in',
      role: 'user',
      college: 'G. Pulla Reddy Engineering College (Autonomous)',
      collegeCode: 'GPREC',
      oneTimeFeePaid: true
    };
    localStorage.setItem('lumixora_user', JSON.stringify(mockUser));
    localStorage.setItem('lumixora_fee_paid_249xa33106@gprec.ac.in', 'true');
    localStorage.setItem('lumixora_intro_seen', 'true');
    localStorage.setItem('lumixora_companion_decided', 'true');
    localStorage.setItem('lumixora_tour_completed', 'true');
    localStorage.setItem('lumixora_tour_completed_scholar-249xa33106', 'true');
    localStorage.setItem('lumixora_tour_completed_249xa33106@gprec.ac.in', 'true');
    localStorage.setItem('lumixora_onboarding_completed_scholar-249xa33106', 'true');
    localStorage.setItem('lumixora_onboarding_completed_249xa33106@gprec.ac.in', 'true');
    localStorage.setItem('lumixora_last_watched_video', JSON.stringify({
      video: {
        id: 'mock-101',
        title: 'Fourier Transform & Frequency Domain Analysis',
        duration: '45m',
        unit: 'Unit 3: Transforms & Complex Variables',
        youtubeUrl: 'https://www.youtube.com/watch?v=spUNpyF58BY',
        notesCount: 4,
        quizCount: 5
      },
      subject: {
        id: 'math-101',
        name: 'Linear Algebra & Advanced Calculus',
        code: '20MA301',
        branch: 'CSE',
        thumbnail: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=600'
      },
      unit: 'Unit 3: Transforms & Complex Variables',
      timestamp: Date.now() - 3600000
    }));
  });

  const artifactDir = path.resolve(process.env.USERPROFILE || 'C:/Users/moham', '.gemini/antigravity/brain/4661aa39-a5c8-4add-8a24-d10ee1415e5c');

  try {
    console.log('Navigating to http://localhost:5175/#videos ...');
    await page.goto('http://localhost:5175/#videos');
    await page.waitForTimeout(5000);
    const debugPath = path.join(artifactDir, 'debug_nav.png');
    await page.screenshot({ path: debugPath });
    console.log(`📸 Debug nav screenshot captured: ${debugPath}`);

    // 1. Capture Main Directory with Status Filter Tabs
    console.log('Capturing main video directory...');
    const dirScreenshot = path.join(artifactDir, 'verified_videoportal_directory.png');
    await page.screenshot({ path: dirScreenshot, fullPage: false });
    console.log(`📸 Directory screenshot: ${dirScreenshot}`);

    // 2. Click the "Explore" button on the first subject card
    console.log('Clicking Explore on first subject card...');
    const exploreBtn = page.locator('button:has-text("Explore")').first();
    await exploreBtn.scrollIntoViewIfNeeded();
    await exploreBtn.click();
    await page.waitForTimeout(1500);

    // 3. Click the One-Shot Marathon banner or first Watch button to launch Lumina Cinema Player
    console.log('Clicking One-Shot Marathon banner...');
    const oneShotBanner = page.locator('text=One-Shot Marathon').first();
    await oneShotBanner.waitFor({ state: 'visible', timeout: 10000 });
    await oneShotBanner.click();
    await page.waitForSelector('text=Lumina AI Academic Tutor', { timeout: 10000 });
    await page.waitForTimeout(2000);

    // 4. Capture Lumina Cinema Player Modal (AI Doubts Tab)
    console.log('Capturing Lumina Cinema Player (AI Doubts)...');
    const playerScreenshot = path.join(artifactDir, 'verified_lumina_cinema_player.png');
    await page.screenshot({ path: playerScreenshot, fullPage: false });
    console.log(`📸 Cinema Player screenshot: ${playerScreenshot}`);

    // 5. Test switching to "Notes" tab
    console.log('Switching to Notes tab...');
    const notesTab = page.locator('button:has-text("Notes (")').first();
    if (await notesTab.isVisible()) {
      await notesTab.click();
      await page.waitForTimeout(1000);
      const notesScreenshot = path.join(artifactDir, 'verified_cinema_notes_tab.png');
      await page.screenshot({ path: notesScreenshot, fullPage: false });
      console.log(`📸 Notes tab screenshot: ${notesScreenshot}`);
    }

    // 6. Test switching to "Self-Check Quiz" tab
    console.log('Switching to Quiz tab...');
    const quizTab = page.locator('button:has-text("Quiz")').first();
    if (await quizTab.isVisible()) {
      await quizTab.click();
      await page.waitForTimeout(1000);
      const quizScreenshot = path.join(artifactDir, 'verified_cinema_quiz_tab.png');
      await page.screenshot({ path: quizScreenshot, fullPage: false });
      console.log(`📸 Quiz tab screenshot: ${quizScreenshot}`);
    }

  } catch (err) {
    console.error('❌ Verification script error:', err);
  } finally {
    await browser.close();
    console.log('🏁 Verification completed.');
  }
})();
