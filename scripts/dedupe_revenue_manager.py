path = 'src/components/FounderRevenueManager.jsx'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

target = """  // Extract paid users strictly (those who paid the ₹10 or ₹5 fee with valid Tx/UTR)
  const paidUsers = useMemo(() => {
    const list = usersList.filter(u => {
      if (u.is_deleted) return false;
      const isPaid = Boolean(
        u.oneTimeFeePaid === true ||
        u.feePaid === true ||
        (u.feeTxId && u.feeTxId !== 'GPREC-FREE' && !u.feeTxId.includes('FREE')) ||
        (u.metadata?.oneTimeFeePaid === true) ||
        (u.metadata?.feePaid === true) ||
        (u.metadata?.feeTxId && !u.metadata.feeTxId.includes('FREE'))
      );
      return isPaid;
    });

    // Sort by payment date descending (most recent first)
    list.sort((a, b) => {
      const dateA = a.feePaidAt ? new Date(a.feePaidAt).getTime() : (a.created_at_raw || 0);
      const dateB = b.feePaidAt ? new Date(b.feePaidAt).getTime() : (b.created_at_raw || 0);
      return dateB - dateA;
    });

    return list;
  }, [usersList]);"""

replacement = """  // Extract paid users strictly (those who paid the ₹10 or ₹5 fee with valid Tx/UTR)
  // Deduplicates entries by scholar email so each payment transaction displays exactly once
  const paidUsers = useMemo(() => {
    const emailMap = new Map();

    usersList.forEach(u => {
      if (u.is_deleted) return;
      const isPaid = Boolean(
        u.oneTimeFeePaid === true ||
        u.feePaid === true ||
        (u.feeTxId && u.feeTxId !== 'GPREC-FREE' && !u.feeTxId.includes('FREE')) ||
        (u.metadata?.oneTimeFeePaid === true) ||
        (u.metadata?.feePaid === true) ||
        (u.metadata?.feeTxId && !u.metadata.feeTxId.includes('FREE'))
      );
      if (!isPaid) return;

      const emailKey = (u.email || u.id || '').toLowerCase().trim();
      if (!emailKey) return;

      const existing = emailMap.get(emailKey);
      if (!existing) {
        emailMap.set(emailKey, u);
      } else {
        // Keep the record with full roll number / better metadata
        const existingHasRoll = Boolean(existing.rollNumber || (existing.name && existing.name.match(/^[0-9]/)));
        const newHasRoll = Boolean(u.rollNumber || (u.name && u.name.match(/^[0-9]/)));
        if (!existingHasRoll && newHasRoll) {
          emailMap.set(emailKey, { ...existing, ...u });
        } else {
          emailMap.set(emailKey, { ...u, ...existing });
        }
      }
    });

    const list = Array.from(emailMap.values());

    // Sort by payment date descending (most recent first)
    list.sort((a, b) => {
      const dateA = a.feePaidAt ? new Date(a.feePaidAt).getTime() : (a.created_at_raw || 0);
      const dateB = b.feePaidAt ? new Date(b.feePaidAt).getTime() : (b.created_at_raw || 0);
      return dateB - dateA;
    });

    return list;
  }, [usersList]);"""

text_unix = text.replace('\r\n', '\n')
target_unix = target.replace('\r\n', '\n')
replacement_unix = replacement.replace('\r\n', '\n')

if target_unix in text_unix:
    text_unix = text_unix.replace(target_unix, replacement_unix, 1)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text_unix)
    print("FounderRevenueManager.jsx successfully updated with deduplication by scholar email!")
else:
    print("Could not find target block in FounderRevenueManager.jsx")
