import re

with open('src/data/syllabusVideosData.js', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i in range(560, len(lines)):
    if 'url' in lines[i]:
        print(f'{i+1}: {lines[i].strip()}')
        if i > 700:
            break
