path = 'src/pages/FounderPortal.jsx'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

# Replace lines 629 to 680
target = """                // Each confirmed payment notification represents a verified captured payment transaction
                const paymentUniqueKey = `pay_${n.id}`;
                const cleanPayName = cleanScholarName(meta.name || n.title, payEmail || `Scholar ${n.id}`);

                mergedMap.set(paymentUniqueKey, {
                  id: paymentUniqueKey,
                  uid: paymentUniqueKey,
                  name: cleanPayName,
                  email: payEmail || `scholar_${n.id}@lumixora.in`,
                  college: meta.college || 'Sri Venkateshwara College Of Engineering',
                  rawCollege: meta.college || '',
                  department: meta.department || 'CSE',
                  branch: meta.department || 'CSE',
                  year: meta.year || '1st Year',
                  sem: '1',
                  sec: 'A',
                  rollNumber: meta.rollNumber || '',
                  place: meta.place || '',
                  qualification: 'B.Tech',
                  role: meta.role || 'user',
                  xp: 100,
                  level: 1,
                  coins: 100,
                  streak: 1,
                  created_at: n.created_at ? new Date(n.created_at).toLocaleDateString() : new Date().toLocaleDateString(),
                  created_at_raw: n.created_at ? new Date(n.created_at).getTime() : Date.now(),
                  loginCount: 1,
                  lastLoginDate: n.created_at || new Date().toISOString(),
                  source: 'Payment Verified',
                  oneTimeFeePaid: true,
                  feePaid: true,
                  feeAmount: feeAmt,
                  feeTxId: feeTx || `UTR-${n.id}`,
                  feePaidAt: paidAt,
                  badges: ['Fee Verified'],
                  is_blocked: false,
                  is_approved: true,
                  isApproved: true,
                  is_deleted: false,
                  metadata: meta
                });

                // Also update the underlying student record if already in mergedMap
                if (payEmail && mergedMap.has(payEmail)) {
                  const existingU = mergedMap.get(payEmail);
                  existingU.oneTimeFeePaid = true;
                  existingU.feePaid = true;
                  existingU.feeAmount = feeAmt;
                  if (feeTx) existingU.feeTxId = feeTx;
                  if (paidAt) existingU.feePaidAt = paidAt;
                }
                return;"""

replacement = """                // Update the student account if already in mergedMap, or add if new
                if (payEmail && mergedMap.has(payEmail)) {
                  const existingU = mergedMap.get(payEmail);
                  existingU.oneTimeFeePaid = true;
                  existingU.feePaid = true;
                  existingU.feeAmount = feeAmt;
                  if (feeTx) existingU.feeTxId = feeTx;
                  if (paidAt) existingU.feePaidAt = paidAt;
                  if (meta.college) existingU.college = meta.college;
                } else if (payEmail) {
                  // Only add as a standalone entry if the student does not already exist in users
                  const cleanPayName = cleanScholarName(meta.name || n.title, payEmail);
                  mergedMap.set(payEmail, {
                    id: `user_${n.id}`,
                    uid: `user_${n.id}`,
                    name: cleanPayName,
                    email: payEmail,
                    college: meta.college || 'G. Pulla Reddy Engineering College (Autonomous)',
                    rawCollege: meta.college || '',
                    department: meta.department || 'CSE',
                    branch: meta.department || 'CSE',
                    year: meta.year || '1st Year',
                    sem: '1',
                    sec: 'A',
                    rollNumber: meta.rollNumber || '',
                    place: meta.place || '',
                    qualification: 'B.Tech',
                    role: meta.role || 'user',
                    xp: 100,
                    level: 1,
                    coins: 100,
                    streak: 1,
                    created_at: n.created_at ? new Date(n.created_at).toLocaleDateString() : new Date().toLocaleDateString(),
                    created_at_raw: n.created_at ? new Date(n.created_at).getTime() : Date.now(),
                    loginCount: 1,
                    lastLoginDate: n.created_at || new Date().toISOString(),
                    source: 'Payment Verified',
                    oneTimeFeePaid: true,
                    feePaid: true,
                    feeAmount: feeAmt,
                    feeTxId: feeTx || `UTR-${n.id}`,
                    feePaidAt: paidAt,
                    badges: ['Fee Verified'],
                    is_blocked: false,
                    is_approved: true,
                    isApproved: true,
                    is_deleted: false,
                    metadata: meta
                  });
                }
                return;"""

text_unix = text.replace('\r\n', '\n')
target_unix = target.replace('\r\n', '\n')
replacement_unix = replacement.replace('\r\n', '\n')

if target_unix in text_unix:
    text_unix = text_unix.replace(target_unix, replacement_unix, 1)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text_unix)
    print("FounderPortal.jsx successfully updated to deduplicate payment entries by student email!")
else:
    print("Could not find target block in FounderPortal.jsx")
