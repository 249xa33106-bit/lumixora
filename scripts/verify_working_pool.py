import urllib.request
import json
import re

candidates = [
    # Kunal Kushwaha Java & DSA
    ("Kunal Java", "https://www.youtube.com/watch?v=wn49bRJ88No"),
    ("Kunal Git", "https://www.youtube.com/watch?v=apGV9Kg7ics"),
    ("Kunal DSA Playlist", "https://www.youtube.com/playlist?list=PL9gnSGHSqcnr_DxHsP7AW9ftq0AtAyYqJ"),
    
    # Gate Smashers DBMS
    ("GS DBMS Playlist", "https://www.youtube.com/playlist?list=PLxCzCOWd7aiFAN6I8C9AzFiPrgPM6wDLq"), # test variation
    ("GS ER Model", "https://www.youtube.com/watch?v=QpdhBUYk7Kk"),
    ("GS Relational Algebra", "https://www.youtube.com/watch?v=4YilEjkNPrQ"),
    ("GS Normalization", "https://www.youtube.com/watch?v=5fs1PRflmD8"),
    ("GS Transactions ACID", "https://www.youtube.com/watch?v=a3fI_j8B_rM"),
    ("GS 2PL Concurrency", "https://www.youtube.com/watch?v=07PX8NO74nk"),
    ("GS Indexing", "https://www.youtube.com/watch?v=aZjYr87r1b8"),
    
    # Gate Smashers OS
    ("GS OS Playlist", "https://www.youtube.com/playlist?list=PLxCzCOWd7aiGz9donHRrE9I3Mwn6XdP8p"),
    ("GS CPU Scheduling", "https://www.youtube.com/watch?v=ewabbnyXzTI"),
    ("GS Round Robin", "https://www.youtube.com/watch?v=TxjIlNYRZ5E"),
    ("GS Process Sync Semaphore", "https://www.youtube.com/watch?v=ukM_zzrIeXs"),
    ("GS Bankers Algorithm", "https://www.youtube.com/watch?v=T0FXvTHcYi4"),
    ("GS Paging", "https://www.youtube.com/watch?v=pJ6myTV3ca8"),
    ("GS Page Replacement", "https://www.youtube.com/watch?v=8XFEb8pQ2n4"),
    ("GS Disk Scheduling", "https://www.youtube.com/watch?v=9_zW7L_v8K4"),
    
    # AI & ML (Gate Smashers / NPTEL)
    ("GS AI Playlist", "https://www.youtube.com/playlist?list=PLxCzCOWd7aiHGhUL4eyP_eM-JbB_k_UuV"),
    ("GS BFS DFS AI", "https://www.youtube.com/watch?v=pcK_iYp1s68"),
    ("GS A* Search", "https://www.youtube.com/watch?v=tvghPn_l_4k"),
    ("GS Minimax", "https://www.youtube.com/watch?v=zD_UPm_zH-M"),

    # Verified universal alternatives
    ("freeCodeCamp Python", "https://www.youtube.com/watch?v=rfscVS0vtbw"),
    ("freeCodeCamp SQL", "https://www.youtube.com/watch?v=HXV3zeQKqGY"),
    ("freeCodeCamp DSA", "https://www.youtube.com/watch?v=8hly31xKli0"),
    ("freeCodeCamp Git", "https://www.youtube.com/watch?v=RGOj5yH7evk"),
    ("freeCodeCamp Java", "https://www.youtube.com/watch?v=A74TOX803D0"),
    ("Neso OS", "https://www.youtube.com/watch?v=vBURTt97EkA"),
    ("Abdul Bari Algorithms", "https://www.youtube.com/watch?v=0IAPZzGSbME"),
    ("Abdul Bari Dynamic Programming", "https://www.youtube.com/watch?v=5dRGRueKU3M")
]

results = []
for label, url in candidates:
    try:
        req = urllib.request.Request(f'https://www.youtube.com/oembed?url={url}&format=json', headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=5) as res:
            data = json.loads(res.read().decode())
            results.append((label, url, True, data.get('title')))
    except Exception as e:
        results.append((label, url, False, str(e)))

for label, url, ok, info in results:
    status = "OK" if ok else "FAIL"
    print(f'[{status}] {label}: {info}')
