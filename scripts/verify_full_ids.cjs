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

const list1 = extractWithFullIds('folder_all_sem.html', 'NEW MATERIALS ALL SEM UPTO 5');
const list2 = extractWithFullIds('folder_sem3_4.html', '2ND YEAR SEM 3, 4');
const list3 = extractWithFullIds('folder_5th_csm.html', '5TH SEM CSM');

console.log('list1:', list1.length);
console.log('list2:', list2.length);
console.log('list3:', list3.length);

const all = [...list1, ...list2, ...list3];
console.log('Total papers with verified full IDs:', all.length);

all.slice(0, 15).forEach(item => {
  console.log(`[${item.id}] -> ${item.title} (${item.source})`);
});
