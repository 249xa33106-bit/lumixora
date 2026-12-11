with open('src/layouts/MainLayout.jsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Add import
old_import = "import PlatformNavigatorChatbot from '../components/PlatformNavigatorChatbot';"
new_import = "import PlatformNavigatorChatbot from '../components/PlatformNavigatorChatbot';\nimport Realistic3DLogo from '../components/Realistic3DLogo';"
if old_import in content:
    content = content.replace(old_import, new_import, 1)

old_img_block = """            <img 
              src="/lumixora_logo_icon.png" 
              alt="Lumixora Navigator" 
              className="w-8 h-8 object-contain filter drop-shadow-[0_0_8px_rgba(56,189,248,0.6)]" 
            />"""

new_img_block = """            <Realistic3DLogo size="sm" interactive={false} />"""

if old_img_block in content:
    content = content.replace(old_img_block, new_img_block, 1)
    with open('src/layouts/MainLayout.jsx', 'w', encoding='utf-8') as f:
        f.write(content)
    print("SUCCESSFULLY_UPDATED_MAINLAYOUT")
else:
    print("old_img_block NOT FOUND")
