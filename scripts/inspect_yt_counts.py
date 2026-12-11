import re
from collections import Counter

with open('src/data/syllabusVideosData.js', 'r', encoding='utf-8') as f:
    txt = f.read()

urls = re.findall(r'https?://[^\s"\'`]+', txt)
yt_urls = [u for u in urls if 'youtube.com' in u or 'youtu.be' in u]
counts = Counter(yt_urls)

print(f'Total YouTube URLs: {len(yt_urls)}')
print(f'Unique YouTube URLs: {len(counts)}')
print('\nMost common YouTube URLs:')
for u, c in counts.most_common(20):
    print(f'  {c}x: {u}')
