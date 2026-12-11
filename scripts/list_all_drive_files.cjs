const fs = require('fs');
const html = fs.readFileSync('drive_dump.html', 'utf8');

const regex = /"([^"]+\.(?:pdf|docx|doc|pptx|ppt|xlsx|txt))"/gi;
const allFiles = new Set();
let m;
while ((m = regex.exec(html)) !== null) {
  allFiles.add(m[1]);
}
console.log('Total files found:', allFiles.size);
for (const f of allFiles) {
  console.log('-', f);
}
