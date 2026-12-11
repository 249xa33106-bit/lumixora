with open('src/pages/CodingPractice.jsx', 'r', encoding='utf-8') as f:
    txt = f.read()

start = txt.find("leaderboardData")
if start != -1:
    print(txt[start-50:start+1200])
else:
    print('leaderboardData not found, looking for getDocs or supabase')
    for l in txt.splitlines():
        if 'supabase' in l or 'collection' in l or 'leaderboard' in l:
            print(l[:80])
