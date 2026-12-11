import re

with open('src/data/syllabusVideosData.js', 'r', encoding='utf-8') as f:
    txt = f.read()

urls = re.findall(r'https?://[^\s"\'`]+', txt)
print(f'Total URLs in syllabusVideosData.js: {len(urls)}')
print('Sample 15 URLs:')
for u in urls[:15]:
    print(u)
