with open('src/pages/LandingPage.jsx', 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Clean import
text = text.replace("import PartnerShowcase from '../components/PartnerShowcase';\n", "")
text = text.replace("import PartnerShowcase from '../components/PartnerShowcase';\r\n", "")

# 2. Clean separate section
text = text.replace("<PartnerShowcase />", "")
# Also remove comments around PartnerShowcase if present
text = text.replace("{/* ── OUR PARTNERS: INSTITUTIONS & HIRING NETWORK ── */}", "")

with open('src/pages/LandingPage.jsx', 'w', encoding='utf-8') as f:
    f.write(text)

print("LandingPage updated successfully without standalone PartnerShowcase!")
