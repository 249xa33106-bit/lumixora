import { supabase } from '../src/config/supabase.js';
import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, setDoc, query, where } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBkQ11RXGZP89xbnuW2TTwP9Tji8Ts7VmQ",
  authDomain: "lumixora-93cca.firebaseapp.com",
  projectId: "lumixora-93cca",
  storageBucket: "lumixora-93cca.firebasestorage.app",
  messagingSenderId: "832924827489",
  appId: "1:832924827489:web:6a78c5a60677d8caee4f20",
  measurementId: "G-4X115LLTX6"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const db = getFirestore(app);

const student = {
  email: '269xa05526@gprec.ac.in',
  upperEmail: '269XA05526@gprec.ac.in',
  name: 'Keshava Reddy',
  paymentId: 'pay_TzfB14FOkNIoHi',
  bankRrn: '618108507754',
  date: '2026-11-13T12:41:00.000Z',
  amount: 10,
  college: 'G. Pulla Reddy Engineering College (Autonomous)',
  department: 'CSE'
};

async function syncKeshavaPayment() {
  console.log('--- 1. Updating Supabase User ---');
  const { data: rows, error: selectErr } = await supabase
    .from('users')
    .select('*')
    .ilike('email', student.email);

  if (selectErr) console.error('Supabase select error:', selectErr);

  if (rows && rows.length > 0) {
    for (const u of rows) {
      const raw = u.name || '';
      let meta = {};
      if (raw.includes('{')) {
        try { meta = JSON.parse(raw.substring(raw.indexOf('{'))); } catch(e) {}
      }
      const clean = raw.includes('{') ? raw.split('{')[0].trim() : raw;
      const updatedMeta = {
        ...meta,
        oneTimeFeePaid: true,
        feePaid: true,
        registrationFeePaid: true,
        is_fee_paid: true,
        feeAmount: student.amount,
        feePaidAt: student.date,
        feeTxId: `RZP-${student.paymentId}`,
        paymentMethod: 'Razorpay UPI',
        bankRrn: student.bankRrn,
        status: 'verified'
      };
      const updatedPacked = `${clean || student.name} ${JSON.stringify(updatedMeta)}`;

      const { error: updateErr } = await supabase.from('users').update({
        name: updatedPacked,
        is_approved: true
      }).eq('id', u.id);

      if (updateErr) console.error(`Error updating user ${u.id}:`, updateErr);
      else console.log(`✓ Updated Supabase user record for ${u.email} (ID: ${u.id})`);
    }
  } else {
    console.log('No Supabase user found with email:', student.email);
  }

  console.log('--- 2. Updating Supabase founder_notifications ---');
  const { data: existingNotif } = await supabase
    .from('founder_notifications')
    .select('id')
    .ilike('message', `%${student.paymentId}%`);

  if (!existingNotif || existingNotif.length === 0) {
    const { error: notifErr } = await supabase.from('founder_notifications').insert([{
      title: `College Fee Received: ${student.name}`,
      message: `${student.name} · CSE (GPREC) · Tx: RZP-${student.paymentId} (RRN: ${student.bankRrn})`,
      type: 'payment',
      created_at: student.date,
      meta: {
        name: student.name,
        email: student.email,
        college: student.college,
        department: student.department,
        amount: student.amount,
        txId: `RZP-${student.paymentId}`,
        paymentId: student.paymentId,
        bankRrn: student.bankRrn,
        paidAt: student.date,
        status: 'verified'
      }
    }]);
    if (notifErr) console.error('Error inserting founder_notifications:', notifErr);
    else console.log('✓ Inserted payment notification into founder_notifications');
  } else {
    console.log('Payment notification already exists in founder_notifications');
  }

  console.log('--- 3. Updating Firebase Firestore ---');
  try {
    const updateData = {
      oneTimeFeePaid: true,
      feePaid: true,
      registrationFeePaid: true,
      is_fee_paid: true,
      feeTxId: `RZP-${student.paymentId}`,
      bankRrn: student.bankRrn,
      paymentMethod: 'Razorpay UPI',
      paidAmount: student.amount,
      paidAt: student.date
    };

    const q1 = query(collection(db, 'users'), where('email', '==', student.email));
    const snap1 = await getDocs(q1);
    snap1.forEach(async (d) => {
      await setDoc(doc(db, 'users', d.id), updateData, { merge: true });
      console.log(`✓ Updated Firestore user (lowercase) ID: ${d.id}`);
    });

    const q2 = query(collection(db, 'users'), where('email', '==', student.upperEmail));
    const snap2 = await getDocs(q2);
    snap2.forEach(async (d) => {
      await setDoc(doc(db, 'users', d.id), updateData, { merge: true });
      console.log(`✓ Updated Firestore user (uppercase) ID: ${d.id}`);
    });

    if (snap1.size === 0 && snap2.size === 0) {
      console.log('No user document in Firestore with email:', student.email);
    }
  } catch (fbErr) {
    console.error('Firestore update error:', fbErr);
  }

  console.log('--- Verification complete ---');
  process.exit(0);
}

syncKeshavaPayment().catch(err => {
  console.error(err);
  process.exit(1);
});
