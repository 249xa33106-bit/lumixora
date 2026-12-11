const fs = require('fs');
const html = fs.readFileSync('folder_all_sem.html', 'utf8');

console.log('Size of folder_all_sem.html:', html.length);

// Look for data-initial-data or window['_initData']
const matches = [];
const extRegex = /"([^"]+\.(?:pdf|docx|doc|pptx|ppt|xlsx|zip))"/gi;
let m;
while ((m = extRegex.exec(html)) !== null) {
  matches.push(m[1]);
}
console.log('ext matches:', matches.length);
if (matches.length > 0) {
  console.log(Array.from(new Set(matches)));
}

// Search for any subfolder names or subject names in folder_all_sem.html
const subfolderRegex = /aria-label="([^"]+)"/gi;
const ariaLabels = [];
while ((m = subfolderRegex.exec(html)) !== null) {
  ariaLabels.push(m[1]);
}
console.log('aria-labels:', ariaLabels.length);
console.log(Array.from(new Set(ariaLabels)).filter(a => !a.includes('Google') && !a.includes('Drive') && a.length > 2).slice(0, 50));

// Search for any strings containing "SEM" or "Scheme" or "B.Tech" or "Branch"
const strRegex = /"([^"\\]*(?:SEM|Sem|Scheme|CSE|ECE|EEE|Civil|Mech|CSM|CSD|IT|Year|Subject|Notes|Paper)[^"\\]*)"/gi;
const semStrings = [];
while ((m = strRegex.exec(html)) !== null) {
  if (m[1].length < 100) semStrings.push(m[1]);
}
console.log('Semantic matches (' + semStrings.length + '):');
console.log(Array.from(new Set(semStrings)).slice(0, 50));
