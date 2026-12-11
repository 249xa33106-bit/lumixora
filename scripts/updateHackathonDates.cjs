const fs = require('fs');

const hack = fs.readFileSync('src/data/hackathonsData.js', 'utf8');

const replacements = [
  // 1. National & Govt
  { id: 'sih-2026', deadline: '2026-11-25', start: '2026-12-10' },
  { id: 'kavach-cybersecurity', deadline: '2026-11-30', start: '2026-12-15' },
  { id: 'samsung-solve-for-tomorrow', deadline: '2026-11-20', start: '2026-12-05' },

  // 2. Big Tech
  { id: 'google-solution-challenge', deadline: '2026-12-15', start: '2027-01-10' },
  { id: 'google-girl-hackathon', deadline: '2026-11-18', start: '2026-11-28' },
  { id: 'gsoc-2026', deadline: '2026-12-30', start: '2027-01-15' },
  { id: 'flipkart-grid', deadline: '2026-10-15', start: '2026-10-25' }, // Closed (completed)
  { id: 'amazon-wow-hackon', deadline: '2026-11-28', start: '2026-12-08' },
  { id: 'microsoft-imagine-cup', deadline: '2027-01-20', start: '2027-02-05' },
  { id: 'walmart-sparkathon', deadline: '2026-11-04', start: '2026-11-12' }, // Closing Soon!
  { id: 'uber-hack-tag', deadline: '2026-11-15', start: '2026-11-24' },
  { id: 'apple-swift-challenge', deadline: '2027-02-15', start: '2027-02-25' },
  { id: 'adobe-gensolve', deadline: '2026-11-03', start: '2026-11-10' }, // Closing Soon!
  { id: 'meta-hacker-cup', deadline: '2026-10-10', start: '2026-10-20' }, // Closed (completed)
  { id: 'ibm-call-for-code', deadline: '2026-12-10', start: '2026-12-20' },

  // 3. Quantitative / FinTech
  { id: 'jpmorgan-code-for-good', deadline: '2026-10-20', start: '2026-10-28' }, // Closed (completed)
  { id: 'goldman-sachs-engineering', deadline: '2026-11-22', start: '2026-12-02' },
  { id: 'morgan-stanley-code-to-connect', deadline: '2026-11-16', start: '2026-11-26' },

  // 4. IT Giants & Campus
  { id: 'tcs-codevita-global', deadline: '2026-11-30', start: '2026-12-12' },
  { id: 'infosys-hackwithinfy', deadline: '2026-11-10', start: '2026-11-20' },
  { id: 'capgemini-tech-challenge', deadline: '2026-12-05', start: '2026-12-15' },

  // 5. Web3 & Blockchain
  { id: 'ethindia-devfolio', deadline: '2026-11-26', start: '2026-12-06' },
  { id: 'solana-radar-hackathon', deadline: '2026-11-14', start: '2026-11-22' },
  { id: 'polygon-buidlathon', deadline: '2026-12-02', start: '2026-12-12' },

  // 6. Collegiate Global
  { id: 'hackmit-mit', deadline: '2026-10-25', start: '2026-11-01' }, // Closed
  { id: 'calhacks-berkeley', deadline: '2026-11-02', start: '2026-11-08' }, // Closing Soon!
  { id: 'mlh-global-season', deadline: '2027-01-31', start: '2027-02-10' },
  { id: 'treehacks-stanford', deadline: '2027-01-15', start: '2027-02-14' },
  { id: 'kaggle-grand-ai-challenge', deadline: '2026-12-25', start: '2027-01-05' }
];

let updated = hack;
let count = 0;
for (const r of replacements) {
  const pattern = new RegExp(`(id:\\s*['"]${r.id}['"][\\s\\S]*?deadline:\\s*['"])([^'"]+)(['"][\\s\\S]*?startDate:\\s*['"])([^'"]+)(['"])`);
  if (pattern.test(updated)) {
    updated = updated.replace(pattern, `$1${r.deadline}$3${r.start}$5`);
    count++;
  } else {
    console.log('Not matched:', r.id);
  }
}

fs.writeFileSync('src/data/hackathonsData.js', updated, 'utf8');
console.log(`Updated ${count} hackathons successfully!`);
