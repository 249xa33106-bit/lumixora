const { chromium } = require('playwright');

async function inspectMainContent() {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await context.newPage();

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

  const testList = [
    { hash: '#ai-commander', label: 'AI Placement Commander' },
    { hash: '#boloclass', label: 'BoloClass' },
    { hash: '#interview', label: 'AI Mock Interview' },
    { hash: '#student-offers', label: 'Student Perks' },
    { hash: '#hackathons', label: 'Hackathons' },
    { hash: '#coding-practice', label: 'Coding Practice' }
  ];

  for (const t of testList) {
    await page.goto(`http://localhost:5176/${t.hash}`, { waitUntil: 'load' });
    await page.waitForTimeout(3000);

    const data = await page.evaluate(() => {
      // Find portal main headings inside main content area
      const headings = Array.from(document.querySelectorAll('main h1, main h2, main h3, h2, h3'))
        .map(el => el.innerText.trim())
        .filter(t => t.length > 0 && !t.includes('Welcome back'));
      return headings.slice(0, 5);
    });

    console.log(`\nPortal: ${t.hash} (${t.label})`);
    console.log('Headings in view:', data);
  }

  await browser.close();
}

inspectMainContent().catch(console.error);
