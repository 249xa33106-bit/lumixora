const { chromium } = require('playwright');

(async () => {
  const b = await chromium.launch({ headless: true });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  p.on('pageerror', e => errors.push(e.message));

  await p.goto('http://127.0.0.1:5175/', { waitUntil: 'domcontentloaded', timeout: 25000 });
  await p.waitForSelector('header', { timeout: 15000 });

  await p.click('header button:has-text("Intern")');
  await p.waitForTimeout(1000);

  await p.fill('input[placeholder*="LMX-"]', 'founder@lumixora.com');
  await p.fill('input[type="password"]', 'FOUNDER2026');
  await p.click('button[type="submit"]');
  await p.waitForTimeout(1500);

  // 1. Test top bar "+ Post Weekly Task"
  await p.click('button:has-text("Post Weekly Task")');
  await p.waitForTimeout(500);
  await p.fill('input[placeholder*="Master Test Plan"]', 'Top Bar Task Test');
  await p.fill('textarea[placeholder*="Describe what interns"]', 'Testing top bar Post Weekly Task');
  await p.click('button:has-text("Publish Task to Interns")');
  await p.waitForTimeout(1000);

  await p.click('button:has-text("Weekly Missions")');
  await p.waitForTimeout(800);
  console.log('TOP_BAR_TASK_COUNT:', await p.locator('text=Top Bar Task Test').count());

  // 2. Test "+ Post Task" inside Weekly Missions
  await p.click('button:has-text("Post Task")');
  await p.waitForTimeout(500);

  await p.fill('input[placeholder*="Master Test Strategy"]', 'Verify Week 01 Task Visibility');
  await p.fill('textarea[placeholder*="Outline the problem scope"]', 'Test posting a task in Week 01 and verifying it renders immediately.');
  await p.click('button[type="submit"]:has-text("Post Mission")');
  await p.waitForTimeout(1500);

  const stored = await p.evaluate(() => localStorage.getItem('lumixora_cohort_allotted_tasks'));
  const week1Text = await p.locator('button:has-text("Week 01")').first().innerText();
  const bodyHasTitle = await p.locator('text=Verify Week 01 Task Visibility').count();

  console.log('STORED_TASKS:', stored);
  console.log('WEEK1_CARD:', JSON.stringify(week1Text));
  console.log('TITLE_RENDERED_COUNT:', bodyHasTitle);
  console.log('CONSOLE_ERRORS:', JSON.stringify(errors));

  await p.screenshot({ path: 'C:/Users/moham/.gemini/antigravity/brain/4661aa39-a5c8-4add-8a24-d10ee1415e5c/verified_intern_post_task.png' });
  await b.close();
})();
