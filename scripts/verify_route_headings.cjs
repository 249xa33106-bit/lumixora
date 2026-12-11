const { chromium } = require('playwright');

async function checkHeadings() {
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

  const routes = [
    { hash: '#ai-commander', label: 'AI Placement Commander' },
    { hash: '#boloclass', label: 'BoloClass' },
    { hash: '#interview', label: 'AI Mock Interview' },
    { hash: '#student-offers', label: 'Student Perks' },
    { hash: '#hackathons', label: 'Hackathons' },
    { hash: '#coding-practice', label: 'Coding Practice' },
    { hash: '#verify', label: 'Verification' },
    { hash: '#tech-pulse', label: 'TechPulse' }
  ];

  for (const r of routes) {
    await page.goto(`http://localhost:5176/${r.hash}`, { waitUntil: 'load' });
    await page.waitForTimeout(2000);
    const text = await page.evaluate(() => {
      const h1 = document.querySelector('h1')?.innerText || '';
      const h2 = document.querySelector('h2')?.innerText || '';
      const bodySnippet = document.body.innerText.split('\n').filter(Boolean).slice(0, 6).join(' | ');
      return { h1, h2, bodySnippet };
    });
    console.log(`\nRoute: ${r.hash} (${r.label})`);
    console.log(`H1: "${text.h1}" | H2: "${text.h2}"`);
    console.log(`Preview: ${text.bodySnippet.slice(0, 150)}...`);
  }

  await browser.close();
}

checkHeadings().catch(console.error);
