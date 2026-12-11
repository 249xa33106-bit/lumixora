import urllib.request
import re

with open('src/data/syllabusVideosData.js', 'r', encoding='utf-8') as f:
    txt = f.read()

urls = re.findall(r'https?://[^\s"\'`]+', txt)
yt_urls = list(set([u for u in urls if 'youtube.com' in u or 'youtu.be' in u]))

print(f'Checking {len(yt_urls)} unique YouTube URLs...')

# Let's test checking oembed for sample URLs
def check_yt(url):
    try:
        oembed_url = f'https://www.youtube.com/oembed?url={url}&format=json'
        req = urllib.request.Request(oembed_url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=5) as response:
            return response.status == 200
    except urllib.error.HTTPError as e:
        return False
    except Exception as e:
        return False

# Test the most repeated one: 356_pioFiss
print('Testing 356_pioFiss:', check_yt('https://www.youtube.com/watch?v=356_pioFiss'))
print('Testing freeCodeCamp:', check_yt('https://www.youtube.com/watch?v=83e6yWJ_05s'))
