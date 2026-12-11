const fs = require('fs');
const html = fs.readFileSync('folder_all_sem.html', 'utf8');

// Find all data-item-id or aria-label that represents an item
const itemRegex = /aria-label="([^"]+)"/g;
let m;
const allLabels = [];
while ((m = itemRegex.exec(html)) !== null) {
  const lbl = m[1];
  if (lbl.includes('PDF') || lbl.includes('folder') || lbl.includes('Word') || lbl.includes('Excel') || lbl.includes('Presentation')) {
    allLabels.push(lbl);
  }
}
console.log('All Drive item labels (' + allLabels.length + '):');
allLabels.forEach((l, idx) => console.log(`${idx + 1}. ${l}`));
