import urllib.request
import json
import concurrent.futures

candidates = [
    # Top CS / Engineering video streams
    ("freeCodeCamp DSA Full", "https://www.youtube.com/watch?v=8hly31xKli0"),
    ("freeCodeCamp Java Full", "https://www.youtube.com/watch?v=A74TOX803D0"),
    ("freeCodeCamp Python Full", "https://www.youtube.com/watch?v=rfscVS0vtbw"),
    ("freeCodeCamp SQL Full", "https://www.youtube.com/watch?v=HXV3zeQKqGY"),
    ("freeCodeCamp Git Full", "https://www.youtube.com/watch?v=RGOj5yH7evk"),
    ("freeCodeCamp AI Harvard", "https://www.youtube.com/watch?v=5NgNicANyqM"),
    ("freeCodeCamp Web Dev", "https://www.youtube.com/watch?v=mU6anWqZJcc"),
    ("freeCodeCamp React", "https://www.youtube.com/watch?v=bMknfKXIFA8"),
    ("freeCodeCamp C++", "https://www.youtube.com/watch?v=vLnPwxZd34I"),
    ("freeCodeCamp C Language", "https://www.youtube.com/watch?v=KJgsSFOSQv0"),
    
    # Gate Smashers & Top Indian University Channels
    ("Abdul Bari Algo 1", "https://www.youtube.com/watch?v=0IAPZzGSbME"),
    ("Abdul Bari Graphs", "https://www.youtube.com/watch?v=pcKY4hjDrxk"),
    ("Abdul Bari DP", "https://www.youtube.com/watch?v=5dRGRueKU3M"),
    ("Knowledge Gate DBMS", "https://www.youtube.com/watch?v=kBdlM6hNDAE"),
    ("Gate Smashers SQL Master", "https://www.youtube.com/watch?v=7S_tz1z_5bA"),
    ("Gate Smashers Normalization", "https://www.youtube.com/watch?v=UrYLYV7WSHM"),
    ("Gate Smashers ER Model", "https://www.youtube.com/watch?v=QpdhBUYk7Kk"),
    ("Gate Smashers Relational Alg", "https://www.youtube.com/watch?v=4YilEjkNPrQ"),
    ("Gate Smashers Indexing", "https://www.youtube.com/watch?v=aZjYr87r1b8"),
    ("Gate Smashers OS Syllabus", "https://www.youtube.com/watch?v=bkSWJJZNgf8"),
    ("Neso Academy OS", "https://www.youtube.com/watch?v=vBURTt97EkA"),
    ("Edureka AI Course", "https://www.youtube.com/watch?v=JMUxmLyrhSk"),
    ("Telusko Java Tutorial", "https://www.youtube.com/watch?v=BGTx91t8q50"),
    ("Kunal Git Tutorial", "https://www.youtube.com/watch?v=apGV9Kg7ics"),
    ("Bro Code Java", "https://www.youtube.com/watch?v=xk4_1vDrzzo"),
    ("Bro Code Python", "https://www.youtube.com/watch?v=IXK_D6zXh0I"),
    ("Bro Code C++", "https://www.youtube.com/watch?v=-TkoO8Z0LEo")
]

def check(item):
    label, url = item
    try:
        req = urllib.request.Request(f'https://www.youtube.com/oembed?url={url}&format=json', headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=5) as res:
            data = json.loads(res.read().decode())
            return label, url, True, data.get('title')
    except Exception as e:
        return label, url, False, str(e)

with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
    results = list(ex.map(check, candidates))

print(f'Tested {len(results)} candidate links:')
for label, url, ok, title in results:
    s = "OK" if ok else "FAIL"
    print(f'[{s}] {label} -> {url}')
