with open('src/App.jsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Add import
old_import = "import Realistic3DLogo"
if old_import not in content:
    content = "import Realistic3DLogo from './components/Realistic3DLogo';\n" + content

# Replace 4 standalone instances
old_tag1 = '<img src="/lumixora_logo_icon.png" alt="Lumixora Logo" className="w-9 h-9 rounded-2xl object-cover" />'
new_tag1 = '<Realistic3DLogo size="sm" />'
content = content.replace(old_tag1, new_tag1)

old_tag2 = '<img src="/lumixora_logo_icon.png" alt="Lumixora Logo" className="w-10 h-10 rounded-2xl object-cover border border-cyan-500/30" />'
new_tag2 = '<Realistic3DLogo size="md" />'
content = content.replace(old_tag2, new_tag2)

with open('src/App.jsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("SUCCESSFULLY_UPDATED_APP_JSX")
