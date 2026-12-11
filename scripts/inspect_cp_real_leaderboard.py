with open('src/pages/CodingPractice.jsx', 'r', encoding='utf-8') as f:
    txt = f.read()

start = txt.find("supabase.from('users').select('*')")
print(txt[start-100:start+1200])
