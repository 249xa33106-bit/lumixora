with open('src/data/syllabusVideosData.js', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i, l in enumerate(lines):
    if l.strip().startswith('export const'):
        print(f'{i+1}: {l.strip()[:80]}')
