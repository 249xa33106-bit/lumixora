import re

with open('src/data/roadmapsData.js', 'r', encoding='utf-8') as f:
    text = f.read()

matches = re.findall(r"id:\s*['\"]([^'\"]+)['\"]\s*,\s*title:\s*['\"]([^'\"]+)['\"]", text)
print(f"Total roadmaps: {len(matches)}")
for idx, (rid, title) in enumerate(matches, 1):
    print(f"{idx}. {rid} -> {title}")
