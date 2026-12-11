const fs = require('fs');
let c = fs.readFileSync('src/pages/TestPortal.jsx', 'utf8');
const searchStr = "addDoc(collection(db, 'test_results'), cleanResult).catch(() => {});";
const idx = c.indexOf(searchStr);
console.log('Found idx:', idx);
if (idx !== -1) {
  // Find where if (db) begins before idx
  const ifDbIdx = c.lastIndexOf("if (db) {", idx);
  // Find where the block closes after idx
  const endIdx = c.indexOf("const rawUid =", idx);
  console.log('ifDbIdx:', ifDbIdx, 'endIdx:', endIdx);
  const oldBlock = c.substring(ifDbIdx, endIdx);
  console.log('Old block:\n', oldBlock);

  const newBlock = `if (db) {
          addDoc(collection(db, 'test_results'), cleanResult).catch(() => {});
        }
        if (supabase && typeof supabase.from === 'function') {
          const sbRecord = {
            test_id: String(cleanResult.testId || cleanResult.id || Date.now()),
            test_title: cleanResult.testTitle || 'Diagnostic Assessment',
            user_name: cleanResult.user || 'Scholar',
            user_id: cleanResult.userId || null,
            user_email: (cleanResult.userEmail || '').toLowerCase().trim(),
            department: cleanResult.department || 'CSE',
            branch: cleanResult.branch || cleanResult.department || 'CSE',
            year: cleanResult.year || '1st Year',
            sem: cleanResult.sem || '1-1',
            sec: cleanResult.sec || 'A',
            roll_number: cleanResult.rollNumber || null,
            score: Number(cleanResult.score || 0),
            total: Number(cleanResult.total || 10),
            type: cleanResult.type || 'standard',
            flagged_for_tab_switch: Boolean(cleanResult.flaggedForTabSwitch),
            answers: cleanResult.answers || null,
            created_at: cleanResult.date || new Date().toISOString()
          };
          supabase.from('test_results').insert([sbRecord]).catch(err => {
            console.warn('Supabase test_results insert notice:', err);
          });
        }

        `;

  c = c.substring(0, ifDbIdx) + newBlock + c.substring(endIdx);
  fs.writeFileSync('src/pages/TestPortal.jsx', c, 'utf8');
  console.log('Successfully updated TestPortal.jsx!');
}
