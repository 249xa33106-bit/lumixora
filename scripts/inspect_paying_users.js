import { supabase } from '../src/config/supabase.js';

async function checkUsers() {
  const emails = [
    '259xa33022@gprec.ac.in',
    '259xa33320@gprec.ac.in',
    '259xa04138@gprec.ac.in',
    '259xa33079@gprec.ac.in'
  ];

  console.log('Querying Supabase for recent paying students...');
  const { data, error } = await supabase.from('users').select('*').in('email', emails);
  if (error) {
    console.error('Supabase query error:', error);
    return;
  }
  console.log(`Found ${data.length} records in users table:`);
  data.forEach(u => {
    console.log(`- Email: ${u.email}`);
    console.log(`  Raw Name: ${u.name}`);
    console.log(`  Role: ${u.role}, is_approved: ${u.is_approved}`);
  });

  const { data: notifs, error: nErr } = await supabase.from('founder_notifications').select('*').order('id', { ascending: false }).limit(20);
  if (nErr) console.error('Notifs error:', nErr);
  else {
    console.log(`\nLast ${notifs.length} notifications:`);
    notifs.forEach(n => console.log(`[${n.id}] [${n.type}] ${n.title} -> ${n.message}`));
  }
}

checkUsers().catch(console.error);
