const fs = require('fs');

function parseDriveHtml(filename) {
  console.log(`\n=================== PARSING ${filename} ===================`);
  const html = fs.readFileSync(filename, 'utf8');

  // Extract title
  const titleTag = html.match(/<title>([^<]+)<\/title>/);
  console.log('Title:', titleTag ? titleTag[1] : 'Unknown');

  // Extract aria-label="... Shared folder" or "... PDF"
  const folderMatches = [];
  const folderRegex = /aria-label="([^"]+?)\s+(?:Shared folder|folder)"/gi;
  let m;
  while ((m = folderRegex.exec(html)) !== null) {
    folderMatches.push(m[1]);
  }
  console.log('Subfolders found:', folderMatches.length);
  folderMatches.forEach(f => console.log('  📁 ' + f));

  // Extract all files
  const fileMatches = [];
  const fileRegex = /aria-label="([^"]+?\.(?:pdf|docx|doc|pptx|ppt|xlsx|zip))\s+(?:PDF|Microsoft|Word|Presentation)?"/gi;
  while ((m = fileRegex.exec(html)) !== null) {
    fileMatches.push(m[1].trim());
  }

  // Also extract with string search for extensions
  const extRegex = /"([^"]+?\.(?:pdf|docx|doc|pptx|ppt|xlsx|zip))"/gi;
  while ((m = extRegex.exec(html)) !== null) {
    if (!m[1].startsWith('http') && !m[1].includes('/') && m[1].length < 120) {
      fileMatches.push(m[1].trim());
    }
  }

  const uniqueFiles = Array.from(new Set(fileMatches));
  console.log('Files found:', uniqueFiles.length);
  uniqueFiles.forEach(f => console.log('  📄 ' + f));

  return { folders: folderMatches, files: uniqueFiles };
}

parseDriveHtml('folder_all_sem.html');
parseDriveHtml('folder_sem3_4.html');
parseDriveHtml('folder_5th_csm.html');
