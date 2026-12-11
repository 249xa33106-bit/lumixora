import re

with open('src/data/syllabusVideosData.js', 'r', encoding='utf-8') as f:
    txt = f.read()

# Let's find all subject codes and names
matches = re.findall(r'subjectCode:\s*[\'"]([^\'"]+)[\'"].*?subjectName:\s*[\'"]([^\'"]+)[\'"]', txt, re.DOTALL)
if not matches:
    matches = re.findall(r'"subjectCode":\s*"([^"]+)".*?"subjectName":\s*"([^"]+)"', txt, re.DOTALL)

# Let's search line by line
subjects = []
lines = txt.splitlines()
for i, l in enumerate(lines):
    if 'subjectCode' in l:
        code = re.search(r'[\'"]([^\'"]+)[\'"]\s*,?$', l.split(':')[1].strip())
        # search next 5 lines for subjectName
        name = ''
        for next_l in lines[i:i+6]:
            if 'subjectName' in next_l:
                name_match = re.search(r'[\'"]([^\'"]+)[\'"]\s*,?$', next_l.split(':')[1].strip())
                if name_match:
                    name = name_match.group(1)
                break
        if code and name:
            subjects.append((code.group(1), name))

print(f'Total subjects found: {len(subjects)}')
for c, n in subjects:
    print(f'- [{c}] {n}')
