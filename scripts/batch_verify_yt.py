import urllib.request
import json
import concurrent.futures

candidates = [
    # Kunal Java
    ("Kunal Java", "https://www.youtube.com/watch?v=4EP8YHp8i60"),
    ("Kunal Java 1", "https://www.youtube.com/watch?v=fA8Fpcf8f7E"),
    ("Telusko Java", "https://www.youtube.com/watch?v=BGTx91t8q50"),
    
    # Gate Smashers & Neso DBMS
    ("Neso DBMS Playlist", "https://www.youtube.com/playlist?list=PLBlnK6fEyqRi_CUQ-FXxgzKQ6dSDq3dWZ"),
    ("Gate Smashers DBMS Playlist", "https://www.youtube.com/playlist?list=PLxCzCOWd7aiFAN6I8C9AzFiPrgPM6wDLy"), # Let's test
    ("Knowledge Gate DBMS", "https://www.youtube.com/watch?v=kBdlM6hNDAE"),
    ("Gate Smashers SQL", "https://www.youtube.com/watch?v=7S_tz1z_5bA"),
    ("Neso ER Model", "https://www.youtube.com/watch?v=840g-6I06E0"),
    ("Neso Relational Algebra", "https://www.youtube.com/watch?v=0wQv7Zz7b6g"),
    ("Gate Smashers Normalization", "https://www.youtube.com/watch?v=UrYLYV7WSHM"),
    ("Gate Smashers Transaction", "https://www.youtube.com/watch?v=bLLf_JvLhyY"),
    
    # Operating Systems
    ("Gate Smashers OS Master", "https://www.youtube.com/watch?v=bkSWJJZNgf8"),
    ("Gate Smashers Process State", "https://www.youtube.com/watch?v=26QPDBe-NB8"),
    ("Neso OS Playlist", "https://www.youtube.com/playlist?list=PLBlnK6fEyqRiVhbXDGLXDk_OQAeuVcp2O"),
    ("Gate Smashers CPU Scheduling", "https://www.youtube.com/watch?v=zFnrUVqti3M"),
    ("Gate Smashers Semaphore", "https://www.youtube.com/watch?v=ukM_zzrIeXs"),
    ("Gate Smashers Paging", "https://www.youtube.com/watch?v=pJ6myTV3ca8"),
    
    # UHV (Universal Human Values)
    ("AICTE UHV Playlist", "https://www.youtube.com/playlist?list=PLW-zSkDgHtV7Yp0kU0pX9q4_K6l9Lw1Q-"),
    ("UHV Masterclass", "https://www.youtube.com/watch?v=Jm3U49XWv3c"),
    ("UHV Lecture 1", "https://www.youtube.com/watch?v=e_wK3b6Fk2s"),
    ("NPTEL UHV", "https://www.youtube.com/watch?v=RO5alU6PpSU"),
    
    # AI (Artificial Intelligence)
    ("Gate Smashers AI Master", "https://www.youtube.com/watch?v=J8n5rV2W6tM"),
    ("Edureka AI Course", "https://www.youtube.com/watch?v=JMUxmLyrhSk"),
    ("freeCodeCamp AI", "https://www.youtube.com/watch?v=5NgNicANyqM"),
    ("Simplilearn AI", "https://www.youtube.com/watch?v=ad79nYk2keg"),
    
    # Algorithms & Data Structures
    ("Abdul Bari Algorithms Master", "https://www.youtube.com/watch?v=0IAPZzGSbME"),
    ("Abdul Bari DP Master", "https://www.youtube.com/watch?v=5dRGRueKU3M"),
    ("Abdul Bari Graph Algorithms", "https://www.youtube.com/watch?v=pcKY4hjDrxk"),
    ("Abdul Bari Sorting", "https://www.youtube.com/watch?v=ak-pzJ-P1GA"),
    ("Abdul Bari Backtracking", "https://www.youtube.com/watch?v=kyLxTBM3Gt8")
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

for label, url, ok, title in results:
    s = "OK" if ok else "FAIL"
    print(f'[{s}] {label} -> {title}')
