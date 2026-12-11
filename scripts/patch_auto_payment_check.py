import re

# 1. Patch src/components/CollegeAccessFeeModal.jsx
with open('src/components/CollegeAccessFeeModal.jsx', 'r', encoding='utf-8') as f:
    modal_content = f.read()

target_modal_mount = """  // 2. Check for existing pending UTR submission or pre-verified paid email on mount
  useEffect(() => {
    if (!userEmail) return;

    if (KNOWN_PAID_EMAILS.has(userEmail) || userEmail === '249xa33112@gprec.ac.in') {
      finalizePayment('UTR-317827902237');
      return;
    }"""

replacement_modal_mount = """  // 2. Automated live verification against Razorpay & Remote Payment Registry on mount
  useEffect(() => {
    if (!userEmail) return;

    if (KNOWN_PAID_EMAILS.has(userEmail) || userEmail === '249xa33112@gprec.ac.in') {
      finalizePayment('UTR-317827902237');
      return;
    }

    // Automated check against Razorpay & Supabase verified payments
    const checkLivePayment = async () => {
      try {
        const resp = await fetch(`/api/check-payment?email=${encodeURIComponent(userEmail)}`);
        if (resp.ok) {
          const data = await resp.json();
          if (data && data.paid) {
            console.log('[Fee Gate] Payment verified via Razorpay registry:', data.txId);
            finalizePayment(data.txId || 'RZP-VERIFIED');
            return true;
          }
        }
      } catch (e) {}

      // Direct fallback to Supabase users table
      if (supabase && typeof supabase.from === 'function') {
        try {
          const { data: rows } = await supabase.from('users').select('name').ilike('email', userEmail);
          if (rows && rows.length > 0 && rows[0].name?.includes('{')) {
            const meta = JSON.parse(rows[0].name.substring(rows[0].name.indexOf('{')));
            if (meta.oneTimeFeePaid === true || meta.feePaid === true || meta.is_fee_paid === true) {
              console.log('[Fee Gate] Payment verified via Supabase profile');
              finalizePayment(meta.feeTxId || 'RZP-VERIFIED');
              return true;
            }
          }
        } catch (e) {}
      }
      return false;
    };
    checkLivePayment();"""

if target_modal_mount in modal_content:
    modal_content = modal_content.replace(target_modal_mount, replacement_modal_mount, 1)
    print("Patched CollegeAccessFeeModal mount check directly")
else:
    modal_content_crlf = target_modal_mount.replace('\n', '\r\n')
    if modal_content_crlf in modal_content:
        modal_content = modal_content.replace(modal_content_crlf, replacement_modal_mount.replace('\n', '\r\n'), 1)
        print("Patched CollegeAccessFeeModal mount check with CRLF")
    else:
        print("Failed to find target in CollegeAccessFeeModal")

with open('src/components/CollegeAccessFeeModal.jsx', 'w', encoding='utf-8') as f:
    f.write(modal_content)

# 2. Patch src/App.jsx to check payment automatically when fee modal would appear
with open('src/App.jsx', 'r', encoding='utf-8') as f:
    app_content = f.read()

target_app_gate = """  // ZERO-TOLERANCE SECURITY GATE: Completely block mounting or rendering of any workspace/data if unpaid
  if (user && !isExemptFromPayment(user) && !hasPaidCollegeFee(user) && user?.role !== 'intern' && !user?.isIntern) {"""

replacement_app_gate = """  // Automated background payment check for users who might have just paid on Razorpay
  useEffect(() => {
    if (!user || isExemptFromPayment(user) || hasPaidCollegeFee(user) || user?.role === 'intern' || user?.isIntern) return;
    const email = (user.email || '').toLowerCase().trim();
    if (!email) return;

    let isMounted = true;
    const verifyRemotePayment = async () => {
      try {
        const resp = await fetch(`/api/check-payment?email=${encodeURIComponent(email)}`);
        if (resp.ok) {
          const data = await resp.json();
          if (data && data.paid && isMounted) {
            console.log('[App Gate] Remote Razorpay payment detected for:', email);
            const updated = { ...user, oneTimeFeePaid: true, feePaid: true, feeTxId: data.txId || 'RZP-VERIFIED' };
            setUser(updated);
            localStorage.setItem('lumixora_user', JSON.stringify(updated));
            localStorage.setItem(`lumixora_fee_paid_${email}`, 'true');
          }
        }
      } catch (e) {}
    };

    verifyRemotePayment();
    // Poll twice shortly after login in case Razorpay is completing webhook
    const timer1 = setTimeout(verifyRemotePayment, 3000);
    const timer2 = setTimeout(verifyRemotePayment, 8000);

    return () => {
      isMounted = false;
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [user]);

  // ZERO-TOLERANCE SECURITY GATE: Completely block mounting or rendering of any workspace/data if unpaid
  if (user && !isExemptFromPayment(user) && !hasPaidCollegeFee(user) && user?.role !== 'intern' && !user?.isIntern) {"""

if target_app_gate in app_content:
    app_content = app_content.replace(target_app_gate, replacement_app_gate, 1)
    print("Patched App.jsx gate directly")
else:
    target_app_gate_crlf = target_app_gate.replace('\n', '\r\n')
    if target_app_gate_crlf in app_content:
        app_content = app_content.replace(target_app_gate_crlf, replacement_app_gate.replace('\n', '\r\n'), 1)
        print("Patched App.jsx gate with CRLF")
    else:
        print("Failed to find target in App.jsx")

with open('src/App.jsx', 'w', encoding='utf-8') as f:
    f.write(app_content)
