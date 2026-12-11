const { initializeApp, deleteApp } = require('firebase/app');
const { getFirestore, collection, getDocs, terminate } = require('firebase/firestore');
const fs = require('fs');

const INTERNSHIP_FIREBASE_CONFIG = {
  projectId: 'gen-lang-client-0259867406',
  appId: '1:970102319170:web:8a771bf1024e6496ee25db',
  apiKey: 'AIzaSyB4guCbdEhkn1OMGvnuSBfb0Owm2iJYFoA',
  authDomain: 'gen-lang-client-0259867406.firebaseapp.com',
  firestoreDatabaseId: 'ai-studio-internshipapplic-0e39c329-1f8d-4dad-860c-99676d3dbce3',
  storageBucket: 'gen-lang-client-0259867406.firebasestorage.app',
  messagingSenderId: '970102319170'
};

async function run() {
  const app = initializeApp(INTERNSHIP_FIREBASE_CONFIG, 'app_' + Date.now());
  const db = getFirestore(app, INTERNSHIP_FIREBASE_CONFIG.firestoreDatabaseId);
  console.log('Querying Firestore applications...');
  const snap = await getDocs(collection(db, 'applications'));
  console.log('Total documents retrieved:', snap.size);
  
  const results = [];
  snap.forEach(d => {
    results.push({ docId: d.id, ...d.data() });
  });

  fs.writeFileSync('scripts/real_firestore_applications.json', JSON.stringify(results, null, 2));
  console.log('SUCCESS! Wrote', results.length, 'records to scripts/real_firestore_applications.json');
  
  await terminate(db);
  await deleteApp(app);
  process.exit(0);
}

run().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
