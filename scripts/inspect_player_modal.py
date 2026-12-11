with open('src/pages/VideoPortal.jsx', 'r', encoding='utf-8') as f:
    txt = f.read()

start = txt.find('activeVideo && (')
content = txt[start:start+1800]
with open('scripts/player_modal_snippet.txt', 'w', encoding='utf-8') as out:
    out.write(content)

print('Saved scripts/player_modal_snippet.txt')
