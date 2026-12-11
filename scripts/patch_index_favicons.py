with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()

old_link = '    <link rel="icon" type="image/png" href="/lumixora_logo_icon.png" />'
new_links = '''    <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=20261103" />
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png?v=20261103" />
    <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png?v=20261103" />
    <link rel="shortcut icon" href="/favicon.ico?v=20261103" />
    <link rel="apple-touch-icon" sizes="180x180" href="/lumixora_logo_icon.png?v=20261103" />'''

if old_link in content:
    content = content.replace(old_link, new_links)
    with open('index.html', 'w', encoding='utf-8') as f:
        f.write(content)
    print('index.html successfully updated with high-res favicon links!')
else:
    print('old_link not found')
