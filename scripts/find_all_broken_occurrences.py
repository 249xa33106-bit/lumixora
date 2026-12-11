import re

with open('src/data/syllabusVideosData.js', 'r', encoding='utf-8') as f:
    lines = f.readlines()

with open('scripts/broken_urls.txt', 'r', encoding='utf-8') as f:
    broken_set = set([x.strip() for x in f if x.strip()])

all_broken_occurrences = []

for i, l in enumerate(lines):
    for b in broken_set:
        if b in l:
            # find title in previous 5 lines
            t = "Video"
            for prev_l in lines[max(0, i-5):i]:
                if 'title' in prev_l:
                    t = prev_l.strip()
            all_broken_occurrences.append((i+1, b, t))

print(f'Total occurrences of broken URLs: {len(all_broken_occurrences)}')
with open('scripts/all_broken_occurrences.txt', 'w', encoding='utf-8') as out:
    for line_no, url, t in all_broken_occurrences:
        out.write(f'Line {line_no}: {url} | {t}\n')

print('Saved scripts/all_broken_occurrences.txt')
