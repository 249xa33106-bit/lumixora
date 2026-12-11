with open('src/pages/LandingPage.jsx', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add CyberHoloGlobe3D import
old_import = "import Realistic3DLogo from '../components/Realistic3DLogo';"
new_import = "import Realistic3DLogo from '../components/Realistic3DLogo';\nimport CyberHoloGlobe3D from '../components/CyberHoloGlobe3D';"
if old_import in content and 'CyberHoloGlobe3D' not in content:
    content = content.replace(old_import, new_import, 1)

# 2. Place CyberHoloGlobe3D right below the Hero window container
target_insertion = """              </div>
            </div>
          </div>
        </div>
      </section>"""

replacement_insertion = """              </div>
            </div>
          </div>

          {/* ── 3D CYBER HOLO-GLOBE & LIVE CAMPUS NETWORK ── */}
          <div className="mt-12 max-w-5xl mx-auto">
            <CyberHoloGlobe3D />
          </div>

        </div>
      </section>"""

if target_insertion in content:
    content = content.replace(target_insertion, replacement_insertion, 1)
    with open('src/pages/LandingPage.jsx', 'w', encoding='utf-8') as f:
        f.write(content)
    print("SUCCESSFULLY_INSERTED_GLOBE")
else:
    print("TARGET NOT FOUND")
