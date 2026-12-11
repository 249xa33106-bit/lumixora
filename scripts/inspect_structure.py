import json
import re

with open('src/data/syllabusVideosData.js', 'r', encoding='utf-8') as f:
    txt = f.read()

# Let's inspect the structure of INITIAL_SYLLABUS_VIDEOS
start = txt.find('export const INITIAL_SYLLABUS_VIDEOS = {')
print('Found INITIAL_SYLLABUS_VIDEOS at:', start)
print(txt[start:start+1200])
