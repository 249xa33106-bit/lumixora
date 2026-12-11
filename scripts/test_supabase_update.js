import { supabase } from '../src/config/supabase.js';

async function testUpdate() {
  const email = '259xa33022@gprec.ac.in';
  console.log(`Testing Supabase update for ${email}...`);
  const { data: rows, error: selectErr } = await supabase.from('users').select('*').ilike('email', email);
  if (selectErr) {
    console.error('Select error:', selectErr);
    return;
  }
  console.log('Selected rows:', rows);

  if (rows && rows.length > 0) {
    const raw = rows[0].name || '';
    let meta = {};
    if (raw.includes('{')) {
      try { meta = JSON.parse(raw.substring(raw.indexOf('{'))); } catch(e) {}
    }
    const clean = raw.includes('{') ? raw.split('{')[0].trim() : raw;
    const paymentRecord = {
      oneTimeFeePaid: true,
      feeAmount: 10,
      feePaidAt: new Date().toISOString(),
      feeTxId: 'RZP-pay_TvKPvg5GEUsewz',
      status: 'verified',
      paymentMethod: 'Razorpay',
      currency: 'INR'
    };
    const updatedMeta = { ...meta, ...paymentRecord };
    const updatedPacked = `${clean} ${JSON.stringify(updatedMeta)}`;

    const { data: updateData, error: updateErr } = await supabase
      .from('users')
      .update({ name: updatedPacked })
      .ilike('email', email);

    if (updateErr) {
      console.error('Update error:', updateErr);
    } else {
      console.log('Update success! Result:', updateData);
    }
  }
}

testUpdate().catch(console.error);
