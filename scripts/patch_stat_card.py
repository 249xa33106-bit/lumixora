with open('src/pages/LandingPage.jsx', 'r', encoding='utf-8') as f:
    content = f.read()

old_stat_card = """            <div className="p-6 rounded-3xl bg-white border border-gray-200/80 shadow-xs">
              <span className="text-4xl font-black text-[#00B987] font-mono block">2 Campuses</span>
              <span className="text-xs text-gray-500 font-bold uppercase tracking-wider mt-1 block">GPREC & Ashoka Pilot Network</span>
            </div>"""

new_stat_card = """            <div className="p-6 rounded-3xl bg-white border border-gray-200/80 shadow-xs flex flex-col items-center justify-center">
              <span className="text-4xl font-black text-[#00B987] font-mono block tracking-tight">2+</span>
              <span className="text-xs font-black text-[#00B987] uppercase tracking-wider mt-0.5 block">Campuses</span>
              <span className="text-[11px] text-gray-500 font-bold uppercase tracking-wider mt-1.5 block">GPREC & Ashoka Pilot Network</span>
            </div>"""

assert old_stat_card in content, "old_stat_card not found"
content = content.replace(old_stat_card, new_stat_card, 1)

with open('src/pages/LandingPage.jsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("STAT_CARD_ALIGNMENT_FIXED")
