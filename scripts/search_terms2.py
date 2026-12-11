import os

dirs_to_check = ['src', 'public', 'demo_production', 'EDUPLUS', 'speakverse', 'functions', 'archive', 'scripts', 'tests']
terms = [
    'daily engagement',
    'engagement intelligence',
    'active scholars',
    'grand & diagnostic',
    'verified revenue',
    'top campuses',
    'vs 4 yesterday',
    'fee collections',
    'daily snapshot',
    'executive daily',
    '15 scholars unlocked',
    '1 active scholars',
    'today\'s registrations'
]

for d in dirs_to_check:
    if not os.path.exists(d):
        continue
    for root, dirs, files in os.walk(d):
        for f in files:
            if f.endswith(('.jsx', '.js', '.html', '.json', '.php', '.py', '.txt', '.css')):
                p = os.path.join(root, f)
                try:
                    with open(p, 'r', encoding='utf-8', errors='ignore') as fp:
                        c = fp.read().lower()
                        for t in terms:
                            if t in c:
                                print(f'Found "{t}" in {p}')
                except Exception as e:
                    pass
print('Done searching')
