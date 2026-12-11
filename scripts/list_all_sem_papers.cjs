const fs = require('fs');
const html = fs.readFileSync('folder_all_sem.html', 'utf8');

const regex = /aria-label="([^"]+?\s+PDF\s+Shared)"/gi;
const papers = [];
let m;
while ((m = regex.exec(html)) !== null) {
  papers.push(m[1].replace(/\s+PDF\s+Shared$/i, '').trim());
}

console.log('Total PDF papers found in NEW MATERIALS ALL SEM UPTO 5:', papers.length);
const unique = Array.from(new Set(papers));
console.log('Unique titles count:', unique.length);
unique.forEach((p, idx) => {
  console.log(`${idx + 1}. ${p}`);
});
