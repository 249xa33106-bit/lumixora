const fs = require('fs');

let src = fs.readFileSync('src/pages/LandingPage.jsx', 'utf8');

// 1. Replace Header Logo
const oldHeaderLogo = `          {/* Logo */}
          <div className="flex items-center gap-3 cursor-pointer shrink-0" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#101A35] via-[#7553E8] to-[#08BFD0] flex items-center justify-center shadow-md p-0.5">
              <div className="w-full h-full bg-[#101A35] rounded-[14px] flex items-center justify-center">
                <span className="font-black text-lg text-transparent bg-clip-text bg-gradient-to-r from-[#08BFD0] to-white">L</span>
              </div>
            </div>
            <div>
              <span className="text-xl font-black tracking-tight text-[#101A35] font-sora block">LUMIXORA</span>
              <span className="text-[9px] font-bold tracking-widest text-[#7553E8] uppercase block -mt-1">Placement Intelligence</span>
            </div>
          </div>`;

const newHeaderLogo = `          {/* Logo */}
          <div className="flex items-center gap-3 cursor-pointer shrink-0" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="w-11 h-11 rounded-2xl bg-[#0B0F1C] border border-white/10 flex items-center justify-center shadow-md overflow-hidden p-0.5 hover:scale-105 transition-transform">
              <img 
                src="/lumixora_logo_icon.png" 
                alt="Lumixora" 
                className="w-full h-full object-cover rounded-[14px]" 
              />
            </div>
            <div>
              <span className="text-xl font-black tracking-tight text-[#101A35] font-sora block">LUMIXORA</span>
              <span className="text-[9px] font-bold tracking-widest text-[#7553E8] uppercase block -mt-1">Placement Intelligence</span>
            </div>
          </div>`;

if (src.includes(oldHeaderLogo)) {
  src = src.replace(oldHeaderLogo, newHeaderLogo);
  console.log('Replaced header logo in LandingPage.jsx');
} else {
  console.log('oldHeaderLogo not found directly, replacing regex');
  src = src.replace(/\{\/\* Logo \*\/\}[\s\S]*?Placement Intelligence<\/span>\s*<\/div>\s*<\/div>/, newHeaderLogo);
}

// 2. Replace Footer Logo
const oldFooterLogo = `              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-[#7553E8] to-[#08BFD0] flex items-center justify-center font-black text-white text-base">
                  L
                </div>
                <span className="text-xl font-black text-white font-sora">LUMIXORA</span>
              </div>`;

const newFooterLogo = `              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-black/60 border border-white/10 flex items-center justify-center shadow-md overflow-hidden p-0.5">
                  <img 
                    src="/lumixora_logo_icon.png" 
                    alt="Lumixora" 
                    className="w-full h-full object-cover rounded-[14px]" 
                  />
                </div>
                <div>
                  <span className="text-xl font-black text-white font-sora block">LUMIXORA</span>
                  <span className="text-[9px] font-bold tracking-widest text-[#08BFD0] uppercase block -mt-0.5">A Product of VYOMRA</span>
                </div>
              </div>`;

if (src.includes(oldFooterLogo)) {
  src = src.replace(oldFooterLogo, newFooterLogo);
  console.log('Replaced footer logo in LandingPage.jsx');
} else {
  console.log('oldFooterLogo not found directly, replacing regex');
  src = src.replace(/<div className="flex items-center gap-3">\s*<div className="w-9 h-9[\s\S]*?<span className="text-xl font-black text-white font-sora">LUMIXORA<\/span>\s*<\/div>/, newFooterLogo);
}

fs.writeFileSync('src/pages/LandingPage.jsx', src, 'utf8');
console.log('LandingPage.jsx updated with new 3D cap logo!');
