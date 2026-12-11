const fs = require('fs');
const html = fs.readFileSync('drive_dump.html', 'utf8');

const regex = /\["([a-zA-Z0-9_-]{25,})",\["([^"]+)"/g;
let m;
const items = [];
while ((m = regex.exec(html)) !== null) {
  items.push({ id: m[1], name: m[2] });
}
console.log('Found with id+name:', items.length);
items.forEach(it => console.log(it.id, '->', it.name));

// Also let's find occurrences of folder IDs near "5TH SEM CSM" and "NEW MATERIALS ALL SEM UPTO 5"
function findNear(term) {
  const idx = html.indexOf(term);
  if (idx !== -1) {
    console.log('\n--- Found near ' + term + ' ---');
    console.log(html.substring(Math.max(0, idx - 300), Math.min(html.length, idx + 300)));
  }
}

findNear('2ND YEAR SEM 3 ,4');
findNear('5TH SEM CSM');
findNear('NEW MATERIALS ALL SEM UPTO 5');
