with open('src/pages/CodingPractice.jsx', 'r', encoding='utf-8') as f:
    txt = f.read()

start = txt.find("viewMode === 'leaderboard'")
print(txt[start:start+1800])
