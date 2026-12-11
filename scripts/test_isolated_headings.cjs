const { chromium } = require('playwright');

async function testIsolatedPages() {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });

  const testList = [
    { hash: '#ai-commander', label: 'AI Placement Commander' },
    { hash: '#boloclass', label: 'BoloClass' },
    { hash: '#interview', label: 'AI Mock Interview' },
    { hash: '#student-offers', label: 'Student Perks' },
    { hash: '#hackathons', label: 'Hackathons' },
    { hash: '#coding-practice', label: 'Coding Practice' },
    { hash: '#verify', label: 'Proof-of-Skill' }
  ];

  for (const t of testList) {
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

    // Directly open the URL with the specific hash in a clean fresh page
    await page.goto(`http://localhost:5176/${t.hash}`, { waitUntil: 'load' });
    await page.waitForTimeout(3500);

    const headings = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('main h1, main h2, main h3, h2, h3'))
        .map(el => el.innerText.trim())
        .filter(text => text.length > 0 && !text.includes('Welcome back'))
        .slice(0, 4);
    });

    console.log(`\nIsolated Portal: ${t.hash} (${t.label})`);
    console.log('Headings:', headings);

    await context.close();
  }

  await browser.close();
}

testIsolatedPages().catch(console.error);
