import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import fs from 'fs';

const INTERNSHIP_FIREBASE_CONFIG = {
  projectId: "gen-lang-client-0259867406",
  appId: "1:970102319170:web:8a771bf1024e6496ee25db",
  apiKey: "AIzaSyB4guCbdEhkn1OMGvnuSBfb0Owm2iJYFoA",
  authDomain: "gen-lang-client-0259867406.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-internshipapplic-0e39c329-1f8d-4dad-860c-99676d3dbce3"
};

async function syncSelected() {
  const app = initializeApp(INTERNSHIP_FIREBASE_CONFIG, 'sync_selected_' + Date.now());
  const db = getFirestore(app, INTERNSHIP_FIREBASE_CONFIG.firestoreDatabaseId);
  const snap = await getDocs(collection(db, 'applications'));
  
  const allDocs = [];
  snap.forEach(d => {
    allDocs.push({ id: d.id, ...d.data() });
  });

  console.log(`Fetched ${allDocs.length} applications from Firestore.`);
  
  const selectedDocs = allDocs.filter(d => (d.status || '').toLowerCase() === 'accepted');
  console.log(`Found ${selectedDocs.length} accepted / selected interns.`);

  // Save raw snapshot of statuses
  fs.writeFileSync('scripts/firestore_applications_dump.json', JSON.stringify(allDocs, null, 2));
  console.log('Saved dump to scripts/firestore_applications_dump.json');
}

syncSelected().catch(console.error);
