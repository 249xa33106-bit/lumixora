with open('src/pages/LandingPage.jsx', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add PartnerShowcase import
old_import = "import CyberHoloGlobe3D from '../components/CyberHoloGlobe3D';"
new_import = "import CyberHoloGlobe3D from '../components/CyberHoloGlobe3D';\nimport PartnerShowcase from '../components/PartnerShowcase';"
if old_import in content and 'PartnerShowcase' not in content:
    content = content.replace(old_import, new_import, 1)

# 2. Add PartnerShowcase right after the Hero section
target_section = """          {/* ── 3D CYBER HOLO-GLOBE & LIVE CAMPUS NETWORK ── */}
          <div className="mt-12 max-w-5xl mx-auto">
            <CyberHoloGlobe3D />
          </div>

        </div>
      </section>"""

replacement_section = """          {/* ── 3D CYBER HOLO-GLOBE & LIVE CAMPUS NETWORK ── */}
          <div className="mt-12 max-w-5xl mx-auto">
            <CyberHoloGlobe3D />
          </div>

        </div>
      </section>

      {/* ── OUR PARTNERS: INSTITUTIONS & HIRING NETWORK ── */}
      <PartnerShowcase />"""

if target_section in content:
    content = content.replace(target_section, replacement_section, 1)
    with open('src/pages/LandingPage.jsx', 'w', encoding='utf-8') as f:
        f.write(content)
    print("SUCCESSFULLY_INSERTED_PARTNERS")
else:
    print("TARGET NOT FOUND")
