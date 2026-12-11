import urllib.request
import re
import concurrent.futures

with open('src/data/syllabusVideosData.js', 'r', encoding='utf-8') as f:
    txt = f.read()

urls = re.findall(r'https?://[^\s"\'`]+', txt)
yt_urls = list(set([u for u in urls if 'youtube.com' in u or 'youtu.be' in u]))

def check_url(url):
    try:
        # If it's a playlist
        if 'playlist?list=' in url:
            # Check playlist via simple request or oembed
            oembed_url = f'https://www.youtube.com/oembed?url={url}&format=json'
        else:
            oembed_url = f'https://www.youtube.com/oembed?url={url}&format=json'
        req = urllib.request.Request(oembed_url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=6) as response:
            return url, response.status == 200
    except Exception as e:
        return url, False

results = {}
with concurrent.futures.ThreadPoolExecutor(max_workers=10) as executor:
    futures = [executor.submit(check_url, u) for u in yt_urls]
    for future in concurrent.futures.as_completed(futures):
        url, ok = future.result()
        results[url] = ok

dead_urls = [u for u, ok in results.items() if not ok]
print(f'Total URLs tested: {len(results)}')
print(f'Working URLs: {len(results) - len(dead_urls)}')
print(f'Broken / Unavailable URLs: {len(dead_urls)}')
print('\nList of Broken URLs:')
for u in dead_urls:
    print(u)
