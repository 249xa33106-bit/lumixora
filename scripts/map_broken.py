import json
import re

with open('src/data/syllabusVideosData.js', 'r', encoding='utf-8') as f:
    txt = f.read()

# Load dead_urls from previous task output or read from scripts/audit_all_videos.py results
# Let's see all subjects that contain broken URLs
with open('scripts/broken_urls.txt', 'r', encoding='utf-8') as f:
    broken = set([line.strip() for line in f if line.strip()])

print(f'Total broken URLs: {len(broken)}')
