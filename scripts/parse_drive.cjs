const fs = require('fs');
const html = fs.readFileSync('drive_dump.html', 'utf8');

console.log('Searching for filenames, folders, schemes...');

const stringRegex = /"([^"\\]{3,100}\.(?:pdf|docx|doc|zip|rar|pptx))"/gi;
const files = [];
let m;
while ((m = stringRegex.exec(html)) !== null) {
  files.push(m[1]);
}
console.log('File extension matches count:', files.length);
if (files.length > 0) {
  console.log(Array.from(new Set(files)));
}

// Look for data chunks
const subNames = html.match(/"([^"]*(?:Scheme|Regulation|Semester|Sem|B\.Tech|Branch|CSE|CSM|CSD|ECE|EEE|Civil|Mechanical|Mathematics|Physics|Chemistry|English|Data Structure|Operating System|Database|Network|Compiler|Python|Java|Algorithm|Lab)[^"]*)"/gi);
if (subNames) {
  const unique = Array.from(new Set(subNames)).map(s => s.replace(/^"|"$/g, '')).filter(s => s.length < 80);
  console.log('Specific academic/subject string matches (' + unique.length + '):');
  console.log(unique);
}

// Let's inspect any JSON arrays in the page
const scriptTags = html.match(/<script\b[^>]*>([\s\S]*?)<\/script>/gi) || [];
console.log('Script tags count:', scriptTags.length);
for (let i = 0; i < scriptTags.length; i++) {
  const sc = scriptTags[i];
  if (sc.includes('LUMIXORA') || sc.includes('Scheme') || sc.includes('SEM 3')) {
    console.log('Interesting script tag found at index', i, 'length:', sc.length);
    // Find all strings in this script
    const strMatches = sc.match(/"([^"\\]{3,80})"/g) || [];
    const interesting = strMatches.filter(s => /Scheme|Sem|CSE|ECE|EEE|Civil|Mech|CSM|CSD|Paper|Material|Notes|Question|Syllabus/i.test(s));
    console.log('Interesting strings in script', i, ':', Array.from(new Set(interesting)));
  }
}
