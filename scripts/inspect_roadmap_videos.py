with open('src/data/roadmapVideosMap.js', 'r', encoding='utf-8') as f:
    txt = f.read()

import re
urls = re.findall(r'https?://[^\s"\'`]+', txt)
yt_urls = [u for u in urls if 'youtube.com' in u or 'youtu.be' in u]
print('Total YouTube URLs in roadmapVideosMap.js:', len(yt_urls))
for u in yt_urls[:10]:
    print('-', u)
