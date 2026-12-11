import urllib.request
import re

with open('src/data/syllabusVideosData.js', 'r', encoding='utf-8') as f:
    txt = f.read()

# Let's extract all oneShotVideo and playlistUrl to see working ones per subject
subjects = []
current_subject = None

for line in txt.splitlines():
    if '"subjectName":' in line:
        current_subject = line.split('"subjectName":')[1].strip(' ",')
    if '"url":' in line and current_subject:
        url_match = re.search(r'https?://[^\s"\'`]+', line)
        if url_match:
            subjects.append((current_subject, url_match.group(0)))

print(f'Total video mappings: {len(subjects)}')
# Group by subject
from collections import defaultdict
sub_videos = defaultdict(list)
for sub, url in subjects:
    sub_videos[sub].append(url)

print('Unique subjects:', len(sub_videos))
for sub, urls in list(sub_videos.items())[:10]:
    print(f'{sub}: {len(urls)} videos')
