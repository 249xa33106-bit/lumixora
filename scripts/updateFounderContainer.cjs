const fs = require('fs');

let src = fs.readFileSync('src/pages/LandingPage.jsx', 'utf8');

const oldTarget = `<div className="w-32 h-32 sm:w-40 sm:h-40 rounded-full p-1 bg-gradient-to-tr from-[#7553E8] via-[#08BFD0] to-[#00B987] shrink-0 shadow-lg">
              <img
                src="/founder_sowban.png"
                alt="Shaik Sowban"
                className="w-full h-full object-cover rounded-full bg-slate-900"
                onError={(e) => { e.target.src = '/favicon.png'; }}
              />
            </div>`;

const newTarget = `<div className="w-36 h-36 sm:w-48 sm:h-48 rounded-full shrink-0 shadow-2xl relative group">
              <img
                src="/founder_sowban.png"
                alt="Shaik Sowban - Founder"
                className="w-full h-full object-contain rounded-full transform transition-transform duration-500 group-hover:scale-105"
                onError={(e) => { e.target.src = '/favicon.png'; }}
              />
            </div>`;

if (src.includes(oldTarget)) {
  src = src.replace(oldTarget, newTarget);
  fs.writeFileSync('src/pages/LandingPage.jsx', src, 'utf8');
  console.log('Updated founder container in LandingPage.jsx');
} else {
  console.log('Target not matched exactly, replacing normalized');
  src = src.replace(/<div className="w-32 h-32[\s\S]*?<\/div>\s*<\/div>/, newTarget);
  fs.writeFileSync('src/pages/LandingPage.jsx', src, 'utf8');
  console.log('Normalized replaced');
}
