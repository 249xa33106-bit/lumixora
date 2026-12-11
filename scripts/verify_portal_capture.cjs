const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const LOCAL_URL = 'http://localhost:5176';
const SNAP_DIR = path.join(__dirname, '..', 'demo_production', 'portal_snapshots');
if (!fs.existsSync(SNAP_DIR)) fs.mkdirSync(SNAP_DIR, { recursive: true });

async function verifyAllPortals() {
  console.log('--- Launching Chromium to Verify All 8 Real Lumixora Portals ---');
  const browser = await chromium.launch({
    headless: true,
    args: ['--enable-webgl', '--no-sandbox']
  });

  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 2
  });

  const page = await context.newPage();

  // Inject full authorized session
  await page.addInitScript(() => {
    localStorage.setItem('lumixora_isAuthenticated', 'true');
    localStorage.setItem('lumixora_token', 'founder_master_token_2026');
    localStorage.setItem('lumixora_user', JSON.stringify({
      uid: 'founder_admin_001',
      name: 'Shaik Sowban',
      email: 'founder@lumixora.com',
      role: 'founder',
      oneTimeFeePaid: true,
      verified: true,
      xp: 12500,
      streak: 42
    }));
  });

  const portals = [
    { id: '01_ai_commander', hash: '#ai-commander', desc: 'AI Placement Commander' },
    { id: '02_boloclass', hash: '#boloclass', desc: 'BoloClass Bilingual Voice Tutor' },
    { id: '03_interview', hash: '#interview', desc: 'AI Mock Interview Room' },
    { id: '04_student_perks', hash: '#student-offers', desc: 'Student Perks Marketplace' },
    { id: '05_hackathons', hash: '#hackathons', desc: 'Hackathon Command Radar' },
    { id: '06_coding_practice', hash: '#coding-practice', desc: 'Monaco Coding Practice' },
    { id: '07_verify', hash: '#verify', desc: 'Proof-of-Skill Cryptographic Verification' },
    { id: '08_tech_pulse', hash: '#tech-pulse', desc: 'TechPulse Recruiter Radar' }
  ];

  const results = [];

  for (const p of portals) {
    console.log(`\nNavigating to ${p.desc} (${p.hash})...`);
    try {
      await page.goto(`${LOCAL_URL}/${p.hash}`, { waitUntil: 'load', timeout: 15000 });
      // Wait for React to render and animations to settle
      await page.waitForTimeout(3000);

      const snapFile = path.join(SNAP_DIR, `${p.id}.png`);
      await page.screenshot({ path: snapFile });
      const stat = fs.statSync(snapFile);
      console.log(`✓ Captured ${p.desc}: ${snapFile} (${(stat.size / 1024).toFixed(1)} KB)`);
      results.push({ id: p.id, name: p.desc, file: snapFile, size: stat.size, status: 'OK' });
    } catch (err) {
      console.error(`✗ Error on ${p.desc}:`, err.message);
      results.push({ id: p.id, name: p.desc, error: err.message, status: 'FAILED' });
    }
  }

  await browser.close();
  console.log('\n--- Portal Verification Summary ---');
  console.table(results);
}

verifyAllPortals().catch(console.error);
