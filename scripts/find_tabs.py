import re

with open('src/App.jsx', 'r', encoding='utf-8') as f:
    app = f.read()

cases = re.findall(r"case\s+['\"]([^'\"]+)['\"]:", app)
print('Tabs in App.jsx:', cases)
