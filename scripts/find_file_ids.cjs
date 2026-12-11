const fs = require('fs');
const html = fs.readFileSync('folder_all_sem.html', 'utf8');

// Find aria-label="... PDF Shared" and check preceding or following strings for drive file ID
const regex = /aria-label="([^"]+?\s+PDF\s+Shared)"[^>]*ssk='[^']*?:([a-zA-Z0-9_-]{25,})/gi;
let m;
const filesWithIds = [];
while ((m = regex.exec(html)) !== null) {
  filesWithIds.push({ title: m[1].replace(/\s+PDF\s+Shared$/i, ''), id: m[2] });
}

console.log('Found with ssk ID regex:', filesWithIds.length);
if (filesWithIds.length === 0) {
  // Let's search around an aria-label
  const idx = html.indexOf('aria-label="ADVANCED DATA STRUCTURES AND ALGORITHMS ANALYSIS (ADSA) PDF Shared"');
  if (idx !== -1) {
    console.log('Snippet around ADSA:');
    console.log(html.substring(Math.max(0, idx - 200), Math.min(html.length, idx + 300)));
  }
} else {
  filesWithIds.slice(0, 15).forEach(f => console.log(f.id, '->', f.title));
}
