import os

terms = ['Total Ecosystem', 'Grand & Diagnostic', 'Verified Revenue', 'Pulla Reddy', 'Engagement Intelligence', 'Daily Engagement', 'Diagnostic Tests', 'Executive Daily', '15 Scholars Unlocked']

for root, dirs, files in os.walk('.'):
    if any(ignore in root for ignore in ['node_modules', '.git', 'dist', '.gemini']):
        continue
    for f in files:
        if f.endswith(('.jsx', '.js', '.tsx', '.ts', '.html', '.json')):
            p = os.path.join(root, f)
            try:
                with open(p, 'r', encoding='utf-8', errors='ignore') as fp:
                    content = fp.read().lower()
                    for term in terms:
                        if term.lower() in content:
                            print(f'Match "{term}" in {p}')
            except Exception as e:
                pass
