const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs } = require('firebase/firestore');

const INTERNSHIP_FIREBASE_CONFIG = {
  projectId: 'gen-lang-client-0259867406',
  appId: '1:970102319170:web:8a771bf1024e6496ee25db',
  apiKey: 'AIzaSyB4guCbdEhkn1OMGvnuSBfb0Owm2iJYFoA',
  authDomain: 'gen-lang-client-0259867406.firebaseapp.com',
  firestoreDatabaseId: 'ai-studio-internshipapplic-0e39c329-1f8d-4dad-860c-99676d3dbce3'
};

async function checkAll() {
  const app = initializeApp(INTERNSHIP_FIREBASE_CONFIG, 'inspect_all');
  const db = getFirestore(app, INTERNSHIP_FIREBASE_CONFIG.firestoreDatabaseId);
  const snap = await getDocs(collection(db, 'applications'));
  
  const allApps = [];
  snap.forEach(d => {
    const data = d.data();
    allApps.push({
      docId: d.id,
      name: data.fullName || data.name,
      email: data.email,
      phone: data.phone,
      college: data.college,
      branch: data.branch,
      currentYear: data.currentYear,
      roleApplied: data.roleApplied || data.roleTitle || data.roleId || data.role,
      status: data.status,
      decision: data.decision,
      selected: data.selected,
      refId: data.refId
    });
  });

  console.log('TOTAL APPS:', allApps.length);
  const accepted = allApps.filter(a => (a.status || '').toLowerCase() === 'accepted');
  console.log('ACCEPTED COUNT:', accepted.length);
  accepted.forEach((a, i) => {
    console.log(`${i+1}. [${a.status}] ${a.name} (${a.email}) - ${a.roleApplied}`);
  });

  const others = allApps.filter(a => (a.status || '').toLowerCase() !== 'accepted');
  console.log('\nOTHER STATUS COUNT:', others.length);
  others.forEach((a, i) => {
    console.log(`${i+1}. [${a.status}] ${a.name} (${a.email}) - ${a.roleApplied}`);
  });
}
checkAll().catch(console.error);
