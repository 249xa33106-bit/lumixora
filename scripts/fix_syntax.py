with open('src/data/hackathonsData.js', 'r', encoding='utf-8') as f:
    text = f.read()

# Fix 'Asia's Largest Techno-Management' -> "Asia's Largest Techno-Management"
text = text.replace("'Asia's Largest Techno-Management'", '"Asia\'s Largest Techno-Management"')
# Also check for any other pattern like 'South India's or similar
text = text.replace("'South India's", '"South India\'s')
text = text.replace("'Nation's", '"Nation\'s')
text = text.replace("'America's", '"America\'s')
text = text.replace("'Texas A&M's", '"Texas A&M\'s')
text = text.replace("'UT Austin's", '"UT Austin\'s')
text = text.replace("'Stanford's", '"Stanford\'s')
text = text.replace("'Houston's", '"Houston\'s')
text = text.replace("'Harvard's", '"Harvard\'s')

with open('src/data/hackathonsData.js', 'w', encoding='utf-8') as f:
    f.write(text)

with open('src/data/internshipsData.js', 'r', encoding='utf-8') as f:
    itext = f.read()

itext = itext.replace("'India's", '"India\'s')
itext = itext.replace("'World's", '"World\'s')

with open('src/data/internshipsData.js', 'w', encoding='utf-8') as f:
    f.write(itext)

print('Syntax fixes applied!')
