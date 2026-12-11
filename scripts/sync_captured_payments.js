import { supabase } from '../src/config/supabase.js';

// The verified paying students from Razorpay dashboard screenshot:
const paidStudents = [
  {
    email: '259xa33022@gprec.ac.in',
    name: 'CHALLA VYSHNAVI',
    paymentId: 'pay_TvKPvg5GEUsewz',
    rrn: '617334045262',
    date: '2026-11-02T13:46:00.000Z'
  },
  {
    email: '259xa33320@gprec.ac.in',
    name: 'VADIGALA LOKESH',
    paymentId: 'pay_Tv1DYUxLld6o0l',
    rrn: '812200096071',
    date: '2026-11-01T18:59:00.000Z'
  },
  {
    email: '259xa04138@gprec.ac.in',
    name: 'Student 259XA04138',
    paymentId: 'pay_TuvQmfUXOMcWEz',
    rrn: '006493285752',
    date: '2026-11-01T13:20:00.000Z'
  },
  {
    email: '259xa33079@gprec.ac.in',
    name: 'GAJULA ANUSHA',
    paymentId: 'pay_Tu8rVAc8mVLav5',
    rrn: '630391036735',
    date: '2026-10-30T13:49:00.000Z'
  }
];

async function syncAllPaidUsers() {
  console.log('Synchronizing all captured Razorpay payments into Supabase...');

  for (const student of paidStudents) {
    const { data: rows } = await supabase.from('users').select('*').ilike('email', student.email);
    if (rows && rows.length > 0) {
      const u = rows[0];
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
        feeAmount: 10,
        feePaidAt: student.date,
        feeTxId: `RZP-${student.paymentId}`,
        paymentMethod: 'Razorpay UPI',
        bankRrn: student.rrn,
        status: 'verified'
      };
      const updatedPacked = `${clean} ${JSON.stringify(updatedMeta)}`;

      await supabase.from('users').update({
        name: updatedPacked,
        is_approved: true
      }).ilike('email', student.email);

      console.log(`Updated Supabase user record for ${student.email}`);
    }

    // Insert a confirmed payment notification in founder_notifications so it shows in Revenue Manager
    const { data: existingNotif } = await supabase
      .from('founder_notifications')
      .select('id')
      .ilike('message', `%${student.paymentId}%`);

    if (!existingNotif || existingNotif.length === 0) {
      await supabase.from('founder_notifications').insert([{
        title: `College Fee Received: ${student.name}`,
        message: `${student.name} · CSE (GPREC) · Tx: RZP-${student.paymentId} (RRN: ${student.rrn})`,
        type: 'payment',
        created_at: student.date,
        meta: {
          name: student.name,
          email: student.email,
          college: 'G. Pulla Reddy Engineering College (Autonomous)',
          department: 'CSE',
          amount: 10,
          txId: `RZP-${student.paymentId}`,
          paymentId: student.paymentId,
          bankRrn: student.rrn,
          paidAt: student.date,
          status: 'verified'
        }
      }]);
      console.log(`Inserted payment notification for ${student.name}`);
    }
  }

  console.log('All payments successfully synchronized!');
}

syncAllPaidUsers().catch(console.error);
