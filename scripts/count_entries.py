import re

with open('src/data/hackathonsData.js', 'r', encoding='utf-8') as f:
    h = f.read()
with open('src/data/internshipsData.js', 'r', encoding='utf-8') as f:
    i = f.read()

h_ids = re.findall(r"id:\s*['\"]([^'\"]+)['\"]", h)
i_ids = re.findall(r"id:\s*['\"]([^'\"]+)['\"]", i)

print(f"Total Hackathons: {len(h_ids)} (Unique: {len(set(h_ids))})")
print(f"Total Internships: {len(i_ids)} (Unique: {len(set(i_ids))})")
