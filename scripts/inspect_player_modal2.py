with open('src/pages/VideoPortal.jsx', 'r', encoding='utf-8') as f:
    txt = f.read()

start = txt.find('activeVideo && (')
content = txt[start+800:start+2500]
with open('scripts/player_modal_snippet2.txt', 'w', encoding='utf-8') as out:
    out.write(content)

print('Saved snippet 2')
