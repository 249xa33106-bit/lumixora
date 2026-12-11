# Update LandingPage.jsx with Realistic3DLogo
with open('src/pages/LandingPage.jsx', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add import
old_import = "import OurTeamPortal from './OurTeamPortal';"
new_import = "import OurTeamPortal from './OurTeamPortal';\nimport Realistic3DLogo from '../components/Realistic3DLogo';"
assert old_import in content, "old_import not found"
content = content.replace(old_import, new_import, 1)

# 2. Update Header Logo
header_logo_old = """          {/* Logo */}
          <div className="flex items-center gap-3 cursor-pointer shrink-0" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="w-12 h-12 flex items-center justify-center hover:scale-105 transition-transform">
              <img 
                src="/lumixora_logo_icon.png" 
                alt="Lumixora" 
                className="w-full h-full object-contain filter drop-shadow-[0_2px_10px_rgba(16,26,53,0.15)]" 
              />
            </div>
            <div>
              <span className="text-xl font-black tracking-tight text-[#101A35] font-sora block">LUMIXORA</span>
              <span className="text-[9px] font-bold tracking-widest text-[#7553E8] uppercase block -mt-1">Placement Intelligence</span>
            </div>
          </div>"""

header_logo_new = """          {/* 3D Realistic Attractive Logo */}
          <div className="flex items-center gap-3 cursor-pointer shrink-0" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <Realistic3DLogo size="md" />
            <div>
              <span className="text-xl font-black tracking-tight text-[#101A35] font-sora block">LUMIXORA</span>
              <span className="text-[9px] font-bold tracking-widest text-[#7553E8] uppercase block -mt-1">Placement Intelligence</span>
            </div>
          </div>"""
assert header_logo_old in content, "header_logo_old not found"
content = content.replace(header_logo_old, header_logo_new, 1)

# 3. Update Footer Logo
footer_logo_old = """              <div className="flex items-center gap-3">
                <div className="w-12 h-12 flex items-center justify-center p-1 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15">
                  <img 
                    src="/lumixora_logo_icon.png" 
                    alt="Lumixora" 
                    className="w-full h-full object-contain filter drop-shadow-[0_2px_10px_rgba(255,255,255,0.2)]" 
                  />
                </div>
                <div>
                  <span className="text-xl font-black text-white font-sora block">LUMIXORA</span>
                  <span className="text-[9px] font-bold tracking-widest text-[#08BFD0] uppercase block -mt-0.5">A Product of VYOMRA</span>
                </div>
              </div>"""

footer_logo_new = """              <div className="flex items-center gap-3">
                <Realistic3DLogo size="md" />
                <div>
                  <span className="text-xl font-black text-white font-sora block">LUMIXORA</span>
                  <span className="text-[9px] font-bold tracking-widest text-[#08BFD0] uppercase block -mt-0.5">A Product of VYOMRA</span>
                </div>
              </div>"""
assert footer_logo_old in content, "footer_logo_old not found"
content = content.replace(footer_logo_old, footer_logo_new, 1)

with open('src/pages/LandingPage.jsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("SUCCESSFULLY_UPDATED_LANDING_PAGE")
