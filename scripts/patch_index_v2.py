with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()

target = """    <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=20261103_3d_gemini" />
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png?v=20261103_3d_gemini" />
    <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png?v=20261103_3d_gemini" />
    <link rel="shortcut icon" href="/favicon.ico?v=20261103_3d_gemini" />
    <link rel="apple-touch-icon" sizes="180x180" href="/lumixora_logo_3d.png?v=20261103_3d_gemini" />"""

replacement = """    <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=20261103_hd_clean" />
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png?v=20261103_hd_clean" />
    <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png?v=20261103_hd_clean" />
    <link rel="shortcut icon" href="/favicon.ico?v=20261103_hd_clean" />
    <link rel="apple-touch-icon" sizes="180x180" href="/lumixora_logo_3d.png?v=20261103_hd_clean" />"""

if target in content:
    content = content.replace(target, replacement, 1)
    with open('index.html', 'w', encoding='utf-8') as f:
        f.write(content)
    print("SUCCESS")
else:
    print("TARGET NOT FOUND")
