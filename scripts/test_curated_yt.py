import urllib.request
import json

test_urls = [
    ("gbV_G7u_g_Y", "https://www.youtube.com/watch?v=gbV_G7u_g_Y"),
    ("ER Diagram Gate Smashers", "https://www.youtube.com/watch?v=QpdhBUYk7Kk"),
    ("freeCodeCamp SQL", "https://www.youtube.com/watch?v=HXV3zeQKqGY"),
    ("freeCodeCamp Python", "https://www.youtube.com/watch?v=rfscVS0vtbw")
]

for label, url in test_urls:
    try:
        req = urllib.request.Request(f'https://www.youtube.com/oembed?url={url}&format=json', headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=5) as res:
            data = json.loads(res.read().decode())
            print(f'{label}: SUCCESS ({data.get("title")})')
    except Exception as e:
        print(f'{label}: FAILED ({e})')
