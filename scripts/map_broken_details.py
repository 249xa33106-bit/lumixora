import re
import urllib.request
import json

with open('src/data/syllabusVideosData.js', 'r', encoding='utf-8') as f:
    lines = f.readlines()

video_entries = []
cur_subject = "Unknown"
cur_unit = "Unknown"

for i, l in enumerate(lines):
    if 'subjectName' in l:
        m = re.search(r'[\'"]([^\'"]+)[\'"]\s*,?$', l.split(':')[1].strip())
        if m: cur_subject = m.group(1)
    if 'unitTitle' in l:
        m = re.search(r'[\'"]([^\'"]+)[\'"]\s*,?$', l.split(':')[1].strip())
        if m: cur_unit = m.group(1)
    if '"url":' in l or "'url':" in l:
        m = re.search(r'https?://[^\s"\'`]+', l)
        if m:
            url = m.group(0)
            # title is usually preceding
            title = "Video"
            for prev_l in lines[max(0, i-4):i]:
                if 'title' in prev_l:
                    tm = re.search(r'[\'"]([^\'"]+)[\'"]\s*,?$', prev_l.split(':')[1].strip())
                    if tm: title = tm.group(1)
            video_entries.append((i+1, cur_subject, cur_unit, title, url))

with open('scripts/broken_urls.txt', 'r', encoding='utf-8') as f:
    broken_set = set([x.strip() for x in f if x.strip()])

broken_entries = [v for v in video_entries if v[4] in broken_set]
print(f'Total video links: {len(video_entries)}')
print(f'Broken video links to replace: {len(broken_entries)}')

with open('scripts/broken_details.txt', 'w', encoding='utf-8') as out:
    for line_no, subj, unit, title, url in broken_entries:
        out.write(f'Line {line_no} | {subj} | {title} | {url}\n')

print('Saved scripts/broken_details.txt')
