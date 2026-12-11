with open('src/data/syllabusVideosData.js', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i, l in enumerate(lines):
    if '"subjectName":' in l:
        print(f'Line {i+1}: {l.strip()}')
