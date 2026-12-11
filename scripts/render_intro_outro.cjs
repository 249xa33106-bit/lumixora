const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const SCENES_DIR = path.join(__dirname, '..', 'demo_production', 'rendered_scenes');
if (!fs.existsSync(SCENES_DIR)) fs.mkdirSync(SCENES_DIR, { recursive: true });

async function renderIntroOutro() {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });

  // 1. Scene 1: Cold Open (8 seconds)
  const introHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          width: 1920px;
          height: 1080px;
          background: #040714;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', system-ui, sans-serif;
        }
        .stars {
          position: absolute;
          inset: 0;
          background-image: radial-gradient(circle at 50% 50%, rgba(6,182,212,0.15) 0%, transparent 60%);
        }
        .content {
          position: relative;
          z-index: 10;
          text-align: center;
          max-width: 1400px;
          padding: 0 40px;
        }
        .quote {
          font-size: 76px;
          font-weight: 800;
          letter-spacing: -0.03em;
          color: #ffffff;
          line-height: 1.15;
          text-shadow: 0 0 60px rgba(255,255,255,0.25);
          animation: floatIn 8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .sub {
          margin-top: 24px;
          font-size: 24px;
          font-weight: 500;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: rgba(6,182,212,0.9);
          opacity: 0.85;
        }
        @keyframes floatIn {
          0% { opacity: 0; transform: scale(0.95) translateY(20px); filter: blur(8px); }
          25% { opacity: 1; transform: scale(1) translateY(0); filter: blur(0px); }
          85% { opacity: 1; transform: scale(1.02); filter: blur(0px); }
          100% { opacity: 0.85; transform: scale(1.03); }
        }
      </style>
    </head>
    <body>
      <div class="stars"></div>
      <div class="content">
        <h1 class="quote">What if your potential<br/>had no limits?</h1>
        <div class="sub">A Question for the Future of Education</div>
      </div>
    </body>
    </html>
  `;

  const introDir = path.join(SCENES_DIR, 'raw_scene_01');
  if (!fs.existsSync(introDir)) fs.mkdirSync(introDir, { recursive: true });
  
  const ctx1 = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    recordVideo: { dir: introDir, size: { width: 1920, height: 1080 } }
  });
  const page1 = await ctx1.newPage();
  await page1.setContent(introHtml);
  await page1.waitForTimeout(8000);
  await ctx1.close();

  const files1 = fs.readdirSync(introDir).filter(f => f.endsWith('.webm'));
  if (files1.length > 0) {
    fs.copyFileSync(path.join(introDir, files1[0]), path.join(SCENES_DIR, 'scene_01_cold_open.webm'));
    console.log('Scene 1 recorded.');
  }

  // 2. Scene 2: Brand Reveal (7 seconds)
  const brandHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          width: 1920px;
          height: 1080px;
          background: #040714;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', system-ui, sans-serif;
        }
        .aurora {
          position: absolute;
          width: 800px;
          height: 800px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(117,83,232,0.3) 0%, rgba(8,191,208,0.2) 40%, transparent 70%);
          filter: blur(80px);
          animation: pulse 4s ease-in-out infinite alternate;
        }
        @keyframes pulse {
          0% { transform: scale(0.9); opacity: 0.6; }
          100% { transform: scale(1.15); opacity: 0.9; }
        }
        .content {
          position: relative;
          z-index: 10;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .logo-ring {
          width: 180px;
          height: 180px;
          border-radius: 46px;
          background: linear-gradient(135deg, #08BFD0, #7553E8);
          padding: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 0 80px rgba(8,191,208,0.45);
          margin-bottom: 32px;
        }
        .logo-inner {
          width: 100%;
          height: 100%;
          background: #060B1E;
          border-radius: 42px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .logo-symbol {
          font-size: 88px;
          font-weight: 900;
          background: linear-gradient(135deg, #ffffff, #67e8f9);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .brand-title {
          font-size: 84px;
          font-weight: 900;
          letter-spacing: 0.08em;
          color: #ffffff;
          line-height: 1;
        }
        .attribution {
          margin-top: 14px;
          font-size: 26px;
          font-weight: 700;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          background: linear-gradient(to right, #08BFD0, #a855f7);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .tagline {
          margin-top: 18px;
          font-size: 24px;
          color: #94a3b8;
          font-weight: 500;
          letter-spacing: 0.04em;
        }
      </style>
    </head>
    <body>
      <div class="aurora"></div>
      <div class="content">
        <div class="logo-ring">
          <div class="logo-inner">
            <span class="logo-symbol">L</span>
          </div>
        </div>
        <h1 class="brand-title">LUMIXORA</h1>
        <div class="attribution">A Product of Vyomra</div>
        <p class="tagline">One ecosystem. Endless possibilities.</p>
      </div>
    </body>
    </html>
  `;

  const brandDir = path.join(SCENES_DIR, 'raw_scene_02');
  if (!fs.existsSync(brandDir)) fs.mkdirSync(brandDir, { recursive: true });
  
  const ctx2 = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    recordVideo: { dir: brandDir, size: { width: 1920, height: 1080 } }
  });
  const page2 = await ctx2.newPage();
  await page2.setContent(brandHtml);
  await page2.waitForTimeout(7000);
  await ctx2.close();

  const files2 = fs.readdirSync(brandDir).filter(f => f.endsWith('.webm'));
  if (files2.length > 0) {
    fs.copyFileSync(path.join(brandDir, files2[0]), path.join(SCENES_DIR, 'scene_02_intro_brand.webm'));
    console.log('Scene 2 recorded.');
  }

  // 3. Scene 9: Outro Finale (14 seconds)
  const outroHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          width: 1920px;
          height: 1080px;
          background: #030611;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', system-ui, sans-serif;
        }
        .bg-keyframe {
          position: absolute;
          inset: 0;
          background: url('file:///C:/Users/moham/OneDrive/Documents/startup/public/lumixora_promo_keyframe.jpg') center/cover no-repeat;
          opacity: 0.35;
          filter: blur(2px);
          transform: scale(1.05);
          animation: drift 14s ease-out forwards;
        }
        @keyframes drift {
          0% { transform: scale(1.05); }
          100% { transform: scale(1.12); }
        }
        .overlay {
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at 50% 50%, rgba(3,6,17,0.7) 0%, rgba(3,6,17,0.95) 80%);
        }
        .content {
          position: relative;
          z-index: 10;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .logo-symbol {
          font-size: 72px;
          font-weight: 900;
          letter-spacing: 0.1em;
          color: #ffffff;
          margin-bottom: 12px;
          text-shadow: 0 0 40px rgba(6,182,212,0.6);
        }
        .main-tagline {
          font-size: 68px;
          font-weight: 900;
          letter-spacing: -0.02em;
          background: linear-gradient(135deg, #ffffff 0%, #67e8f9 50%, #c084fc 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          line-height: 1.15;
          margin-bottom: 24px;
        }
        .attribution {
          font-size: 26px;
          font-weight: 700;
          letter-spacing: 0.25em;
          text-transform: uppercase;
          color: #f59e0b;
          margin-bottom: 28px;
        }
        .website-pill {
          padding: 16px 44px;
          border-radius: 9999px;
          background: rgba(255,255,255,0.08);
          border: 1px solid rgba(255,255,255,0.25);
          backdrop-filter: blur(20px);
          font-size: 28px;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: #ffffff;
          box-shadow: 0 0 50px rgba(8,191,208,0.3);
        }
      </style>
    </head>
    <body>
      <div class="bg-keyframe"></div>
      <div class="overlay"></div>
      <div class="content">
        <div class="logo-symbol">LUMIXORA</div>
        <h1 class="main-tagline">YOUR POTENTIAL.<br/>WITHOUT LIMITS.</h1>
        <div class="attribution">A Product of Vyomra</div>
        <div class="website-pill">lumixora.in</div>
      </div>
    </body>
    </html>
  `;

  const outroDir = path.join(SCENES_DIR, 'raw_scene_09');
  if (!fs.existsSync(outroDir)) fs.mkdirSync(outroDir, { recursive: true });
  
  const ctx3 = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    recordVideo: { dir: outroDir, size: { width: 1920, height: 1080 } }
  });
  const page3 = await ctx3.newPage();
  await page3.setContent(outroHtml);
  await page3.waitForTimeout(14000);
  await ctx3.close();

  const files3 = fs.readdirSync(outroDir).filter(f => f.endsWith('.webm'));
  if (files3.length > 0) {
    fs.copyFileSync(path.join(outroDir, files3[0]), path.join(SCENES_DIR, 'scene_09_outro_finale.webm'));
    console.log('Scene 9 recorded.');
  }

  await browser.close();
  console.log('All intro and outro scenes rendered.');
}

renderIntroOutro().catch(console.error);
