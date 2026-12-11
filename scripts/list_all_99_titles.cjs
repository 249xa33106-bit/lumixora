const fs = require('fs');

function extractWithFullIds(filename, sourceName) {
  if (!fs.existsSync(filename)) return [];
  const html = fs.readFileSync(filename, 'utf8');

  const regex = /aria-label="([^"]+?)\s+(?:PDF\s+Shared|Shared\s+folder|PDF)"[^>]*ssk='[^']*?:([a-zA-Z0-9_-]{28,45})-0-[0-9]+'/gi;
  let m;
  const list = [];
  const seen = new Set();
  while ((m = regex.exec(html)) !== null) {
    const rawTitle = m[1]
      .replace(/&amp;/g, '&')
      .replace(/&#39;/g, "'")
      .trim();
    const id = m[2];
    if (id && !seen.has(id)) {
      seen.add(id);
      list.push({ title: rawTitle, id, source: sourceName });
    }
  }
  return list;
}

const all = [
  ...extractWithFullIds('folder_all_sem.html', 'NEW MATERIALS ALL SEM UPTO 5'),
  ...extractWithFullIds('folder_sem3_4.html', '2ND YEAR SEM 3, 4'),
  ...extractWithFullIds('folder_5th_csm.html', '5TH SEM CSM')
];

console.log('--- ALL TITLES ---');
all.forEach((item, i) => {
  console.log(`${i+1}. [${item.id}] ${item.title}`);
});
