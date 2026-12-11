const fs = require('fs');

function extractFilesWithIds(filename, sourceFolder) {
  if (!fs.existsSync(filename)) return [];
  const html = fs.readFileSync(filename, 'utf8');

  // Match aria-label="... PDF Shared" and ssk='...:<fileId>-0-16'
  const regex = /aria-label="([^"]+?)\s+(?:PDF|Shared|folder|Microsoft|Word|Presentation)?[^"]*"[^>]*ssk='[^']*?:([a-zA-Z0-9_-]{25,})(?:-[0-9-]+)?'/gi;
  let m;
  const items = [];
  const seen = new Set();
  while ((m = regex.exec(html)) !== null) {
    const rawTitle = m[1]
      .replace(/&amp;/g, '&')
      .replace(/&#39;/g, "'")
      .replace(/\s+PDF\s+Shared$/i, '')
      .replace(/\s+Shared\s+folder$/i, '')
      .replace(/\s+PDF$/i, '')
      .trim();
    const id = m[2].split('-')[0];
    if (id && rawTitle && !seen.has(id)) {
      seen.add(id);
      items.push({
        title: rawTitle,
        id,
        sourceFolder,
        viewUrl: `https://drive.google.com/file/d/${id}/view?usp=drivesdk`,
        downloadUrl: `https://drive.google.com/uc?export=download&id=${id}`
      });
    }
  }

  // Also match fallback pattern for drive_dump.html:
  const fallbackRegex = /"([^"]+?\.(?:pdf|docx|doc|pptx|xlsx))"[^>]*?([a-zA-Z0-9_-]{28,34})/g;
  while ((m = fallbackRegex.exec(html)) !== null) {
    const rawTitle = m[1].replace(/\\u0026/g, '&');
    const id = m[2];
    if (!seen.has(id) && !seen.has(rawTitle)) {
      seen.add(id);
      items.push({
        title: rawTitle,
        id,
        sourceFolder,
        viewUrl: `https://drive.google.com/file/d/${id}/view?usp=drivesdk`,
        downloadUrl: `https://drive.google.com/uc?export=download&id=${id}`
      });
    }
  }

  return items;
}

const allPapers = [
  ...extractFilesWithIds('folder_all_sem.html', 'NEW MATERIALS ALL SEM UPTO 5 (Scheme-23 / Scheme-26)'),
  ...extractFilesWithIds('folder_sem3_4.html', '2ND YEAR SEM 3, 4 (Scheme-23 / R20)'),
  ...extractFilesWithIds('drive_dump.html', 'LUMIXORA ROOT MATERIALS (All Branches & Schemes)'),
  ...extractFilesWithIds('folder_5th_csm.html', '5TH SEM CSM')
];

console.log('Total extracted papers & materials across all drive folders:', allPapers.length);

fs.writeFileSync('src/data/driveExtractedMaterials.json', JSON.stringify(allPapers, null, 2));
console.log('Saved to src/data/driveExtractedMaterials.json');

allPapers.forEach((p, i) => {
  console.log(`${i + 1}. [${p.sourceFolder}] ${p.title} -> ID: ${p.id}`);
});
