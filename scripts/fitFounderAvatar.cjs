const fs = require('fs');

let src = fs.readFileSync('src/pages/LandingPage.jsx', 'utf8');

const oldBlock = `<div className="w-36 h-36 sm:w-48 sm:h-48 rounded-full shrink-0 shadow-2xl relative group">
              <img
                src="/founder_sowban.png"
                alt="Shaik Sowban - Founder"
                className="w-full h-full object-contain rounded-full transform transition-transform duration-500 group-hover:scale-105"
                onError={(e) => { e.target.src = '/favicon.png'; }}
              />
            </div>`;

const newBlock = `<div className="w-44 h-44 sm:w-56 sm:h-56 shrink-0 relative group flex items-center justify-center">
              {/* Soft ambient backlight behind the transparent neon ring */}
              <div className="absolute inset-2 bg-gradient-to-tr from-[#7553E8]/40 via-[#08BFD0]/30 to-[#00B987]/30 rounded-full blur-xl group-hover:blur-2xl transition-all duration-500" />
              <img
                src="/founder_sowban.png"
                alt="Shaik Sowban - Founder"
                className="w-full h-full object-contain relative z-10 transform transition-transform duration-500 group-hover:scale-105 drop-shadow-[0_15px_35px_rgba(8,191,208,0.35)]"
                onError={(e) => { e.target.src = '/favicon.png'; }}
              />
            </div>`;

if (src.includes(oldBlock)) {
  src = src.replace(oldBlock, newBlock);
  fs.writeFileSync('src/pages/LandingPage.jsx', src, 'utf8');
  console.log('Fitted founder avatar perfectly in LandingPage.jsx');
} else {
  console.log('Old block not found');
}
