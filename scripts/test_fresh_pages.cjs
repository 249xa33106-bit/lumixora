const { chromium } = require('playwright');

async function testFreshPages() {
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
    // Open a fresh context and page so useState initializes directly from the hash!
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

    await page.goto(`http://localhost:5176/${t.hash}`, { waitUntil: 'load' });
    await page.waitForTimeout(3000);

    const info = await page.evaluate(() => {
      const h1 = document.querySelector('h1')?.innerText || '';
      const h2 = document.querySelector('h2')?.innerText || '';
      const text = document.body.innerText.slice(0, 400).replace(/\n+/g, ' | ');
      return { h1, h2, text };
    });

    console.log(`\nTesting ${t.hash} (${t.label}):`);
    console.log(`H1: "${info.h1}" | H2: "${info.h2}"`);
    console.log(`Text: ${info.text.slice(0, 160)}...`);

    await context.close();
  }

  await browser.close();
}

testFreshPages().catch(console.error);
