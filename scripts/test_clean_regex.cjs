const fs = require('fs');
const html = fs.readFileSync('folder_all_sem.html', 'utf8');

const regex = /aria-label="([^"]+?)\s+(?:PDF\s+Shared|Shared\s+folder|PDF)"[^>]*ssk='[^']*?:([a-zA-Z0-9_-]{25,})(?:-[0-9-]+)?'/gi;
let m;
let count = 0;
while ((m = regex.exec(html)) !== null) {
  count++;
  console.log(`${count}. [${m[2].split('-')[0]}] -> ${m[1]}`);
}
