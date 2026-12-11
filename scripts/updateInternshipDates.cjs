const fs = require('fs');

const intern = fs.readFileSync('src/data/internshipsData.js', 'utf8');

const replacements = [
  // 1. Global Big Tech & FAANG
  { id: 'google-sde-intern', deadline: '2026-11-20' },
  { id: 'google-step-intern', deadline: '2026-11-15' },
  { id: 'microsoft-sde-intern', deadline: '2026-11-28' },
  { id: 'microsoft-research-fellow', deadline: '2026-12-15' },
  { id: 'amazon-sde-intern', deadline: '2026-11-18' },
  { id: 'nvidia-software-intern', deadline: '2026-12-05' },
  { id: 'apple-swe-intern', deadline: '2026-11-25' },
  { id: 'meta-swe-intern', deadline: '2027-01-10' },

  // 2. High-Frequency Trading & FinTech
  { id: 'tower-research-intern', deadline: '2026-10-18' }, // Closed (completed)
  { id: 'de-shaw-sde-intern', deadline: '2026-10-22' },    // Closed (completed)
  { id: 'graviton-research-intern', deadline: '2026-11-04' }, // Closing Soon!
  { id: 'goldman-sachs-summer-analyst', deadline: '2026-11-12' },
  { id: 'morgan-stanley-tech-analyst', deadline: '2026-11-16' },
  { id: 'american-express-intern', deadline: '2026-11-30' },

  // 3. High-Growth Unicorns
  { id: 'uber-swe-intern', deadline: '2026-11-22' },
  { id: 'swiggy-sde-intern', deadline: '2026-11-03' }, // Closing Soon!
  { id: 'zomato-sde-intern', deadline: '2026-10-20' }, // Closed (completed)
  { id: 'razorpay-eng-intern', deadline: '2026-11-26' },
  { id: 'cred-backend-intern', deadline: '2026-11-14' },
  { id: 'flipkart-runway-intern', deadline: '2026-11-24' },

  // 4. Global Enterprise Software & Cloud
  { id: 'atlassian-swe-intern', deadline: '2026-11-19' },
  { id: 'salesforce-futureforce-intern', deadline: '2026-12-08' },
  { id: 'adobe-research-sde-intern', deadline: '2026-11-05' }, // Closing Soon!
  { id: 'oracle-oci-intern', deadline: '2026-12-01' },

  // 5. Hardware, Semiconductor & Deep Tech
  { id: 'samsung-sri-intern', deadline: '2026-11-25' },
  { id: 'qualcomm-intern', deadline: '2026-11-15' },
  { id: 'amd-vlsi-software-intern', deadline: '2026-12-10' },
  { id: 'isro-research-intern', deadline: '2026-12-20' },

  // 6. National Competitions & Research Programs
  { id: 'cisco-ideathon-intern', deadline: '2026-11-30' },
  { id: 'iit-bombay-surp-intern', deadline: '2027-01-25' }
];

let updated = intern;
let count = 0;
for (const r of replacements) {
  const pattern = new RegExp(`(id:\\s*['"]${r.id}['"][\\s\\S]*?deadline:\\s*['"])([^'"]+)(['"])`);
  if (pattern.test(updated)) {
    updated = updated.replace(pattern, `$1${r.deadline}$3`);
    count++;
  } else {
    console.log('Not matched:', r.id);
  }
}

fs.writeFileSync('src/data/internshipsData.js', updated, 'utf8');
console.log(`Updated ${count} internships successfully!`);
