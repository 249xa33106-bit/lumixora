import re

portal_path = 'src/pages/LumixoraInternPortal.jsx'
with open(portal_path, 'r', encoding='utf-8') as f:
    code = f.read()

# Normalize CRLF
code_norm = code.replace('\r\n', '\n')

# 1. Ensure ArrowLeft is imported
if 'ArrowLeft' not in code_norm:
    code_norm = code_norm.replace(
        "Sparkles, Shield, User, Users, ArrowRight,",
        "Sparkles, Shield, User, Users, ArrowLeft, ArrowRight,"
    )
    print("Added ArrowLeft to imports")

# 2. Update function signature
old_fn_sig = "export default function LumixoraInternPortal({ user, setActiveTab }) {"
new_fn_sig = "export default function LumixoraInternPortal({ user, setActiveTab, onBackHome, forceLogin = false }) {"
if old_fn_sig in code_norm:
    code_norm = code_norm.replace(old_fn_sig, new_fn_sig, 1)
    print("Updated function signature")
else:
    print("Warning: old_fn_sig not found")

# 3. Update session state initialization
old_session_block = """  // Intern Session State
  const [session, setSession] = useState(() => {
    try {
      const saved = localStorage.getItem('lumixora_intern_active_session');
      if (saved) return JSON.parse(saved);
    } catch (_) {}
    return null;
  });"""

new_session_block = """  // Intern Session State (Strict Authentication Gate)
  const [session, setSession] = useState(() => {
    // If login is forced or user opened from landing page, always require explicit login
    if (forceLogin) {
      try {
        localStorage.removeItem('lumixora_intern_active_session');
        sessionStorage.removeItem('lumixora_intern_active_session');
      } catch (_) {}
      return null;
    }
    // If authenticated via main auth as intern
    if (user?.isIntern || user?.role === 'intern') {
      return {
        id: user.refId || user.id,
        name: user.name,
        roleId: user.internRoleId || user.roleId || 'software_testing',
        roleTitle: user.internRoleTitle || user.roleTitle || 'Lumixora Intern',
        college: user.college || 'G. Pulla Reddy Engineering College (Autonomous)',
        branch: user.branch || user.department || 'B.Tech',
        lead: user.mentor || user.lead || 'Usha Eswari',
        email: user.email
      };
    }
    // Only check active tab session; clear stale localStorage dummies
    try {
      const saved = sessionStorage.getItem('lumixora_intern_active_session');
      if (saved) return JSON.parse(saved);
    } catch (_) {}
    return null;
  });"""

if old_session_block in code_norm:
    code_norm = code_norm.replace(old_session_block, new_session_block, 1)
    print("Updated session state initialization")
else:
    print("Warning: old_session_block not found")

# 4. Update submissions state initialization
old_sub_init = """  // Real Submissions State (persisted per intern in localStorage)
  const [submissions, setSubmissions] = useState(() => {
    try {
      const active = localStorage.getItem('lumixora_intern_active_session');
      if (active) {
        const parsed = JSON.parse(active);
        const saved = localStorage.getItem(`lumixora_intern_submissions_${parsed.id}`);
        return saved ? JSON.parse(saved) : [];
      }
    } catch (_) {}
    return [];
  });"""

new_sub_init = """  // Real Submissions State (persisted per intern in localStorage)
  const [submissions, setSubmissions] = useState(() => {
    try {
      const active = sessionStorage.getItem('lumixora_intern_active_session');
      if (active) {
        const parsed = JSON.parse(active);
        const saved = localStorage.getItem(`lumixora_intern_submissions_${parsed.id}`);
        return saved ? JSON.parse(saved) : [];
      }
    } catch (_) {}
    return [];
  });"""

if old_sub_init in code_norm:
    code_norm = code_norm.replace(old_sub_init, new_sub_init, 1)
    print("Updated submissions state initialization")

# 5. Update handleLoginSubmit and handleLogout
old_login_logout = """    const validPass = ['LUMIXORA2026', 'LMX@2026', 'PASS2026', 'INTERN2026'];
    if (!validPass.includes(cleanPass.toUpperCase()) && !cleanPass.startsWith('LMX@')) {
      setLoginError('Invalid Passcode. Please verify your confidential passcode or contact your track lead.');
      return;
    }

    const userSession = {
      id: matched.refId || matched.id,
      name: matched.name,
      roleId: matched.roleId,
      roleTitle: matched.roleTitle,
      college: matched.college,
      branch: matched.branch,
      lead: matched.lead,
      email: matched.email
    };

    setSession(userSession);
    try {
      localStorage.setItem('lumixora_intern_active_session', JSON.stringify(userSession));
    } catch (_) {}

    // Instant Mobile Push Notification to Founder Shaik Sowban
    notifyFounder({
      type: 'INTERN_LOGIN',
      userName: matched.name,
      userEmail: matched.email,
      role: matched.roleTitle,
      college: matched.college
    });
  };

  const handleLogout = () => {
    setSession(null);
    try {
      localStorage.removeItem('lumixora_intern_active_session');
    } catch (_) {}
  };"""

new_login_logout = """    const validPass = ['LUMIXORA2026', 'LMX@2026', 'PASS2026', 'INTERN2026', 'LMX@BATCH01'];
    const passMatches = 
      validPass.includes(cleanPass.toUpperCase()) ||
      cleanPass.startsWith('LMX@') ||
      (matched.passcode && cleanPass.toUpperCase() === matched.passcode.toUpperCase()) ||
      (matched.accessPin && cleanPass === matched.accessPin);

    if (!passMatches) {
      setLoginError('Invalid Passcode. Please verify your confidential passcode or contact your track lead.');
      return;
    }

    const userSession = {
      id: matched.refId || matched.id,
      name: matched.name,
      roleId: matched.roleId,
      roleTitle: matched.roleTitle,
      college: matched.college,
      branch: matched.branch,
      lead: matched.lead,
      email: matched.email
    };

    setSession(userSession);
    try {
      localStorage.removeItem('lumixora_intern_active_session');
      sessionStorage.setItem('lumixora_intern_active_session', JSON.stringify(userSession));
    } catch (_) {}

    // Instant Mobile Push Notification to Founder Shaik Sowban
    notifyFounder({
      type: 'INTERN_LOGIN',
      userName: matched.name,
      userEmail: matched.email,
      role: matched.roleTitle,
      college: matched.college
    });
  };

  const handleLogout = () => {
    setSession(null);
    try {
      localStorage.removeItem('lumixora_intern_active_session');
      sessionStorage.removeItem('lumixora_intern_active_session');
    } catch (_) {}
    if (typeof onBackHome === 'function') {
      onBackHome();
    }
  };"""

if old_login_logout in code_norm:
    code_norm = code_norm.replace(old_login_logout, new_login_logout, 1)
    print("Updated handleLoginSubmit and handleLogout")
else:
    print("Warning: old_login_logout not found")

# 6. Add Back to Home button on the login screen
old_login_screen_head = """  if (!session) {
    return (
      <div className="min-h-screen bg-[#06080f] text-white p-4 sm:p-8 flex flex-col justify-center items-center relative overflow-hidden font-sans">
        
        {/* Ambient Figma AI Gradient Orbs */}"""

new_login_screen_head = """  if (!session) {
    return (
      <div className="min-h-screen bg-[#06080f] text-white p-4 sm:p-8 flex flex-col justify-center items-center relative overflow-hidden font-sans">
        
        {/* Return to Lumixora Home Button */}
        {onBackHome && (
          <button
            onClick={onBackHome}
            className="fixed top-6 left-6 z-50 px-4 py-2 bg-zinc-950/80 hover:bg-zinc-900 text-zinc-300 hover:text-white text-xs font-mono font-semibold rounded-full backdrop-blur-2xl transition-all border border-white/20 flex items-center gap-2 shadow-2xl cursor-pointer"
            title="Return to Lumixora Home"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-zinc-400 group-hover:text-white" />
            <span>Back to Home</span>
          </button>
        )}

        {/* Ambient Figma AI Gradient Orbs */}"""

if old_login_screen_head in code_norm:
    code_norm = code_norm.replace(old_login_screen_head, new_login_screen_head, 1)
    print("Added Back to Home button on login screen")
else:
    print("Warning: old_login_screen_head not found")

with open(portal_path, 'w', encoding='utf-8') as f:
    f.write(code_norm)
print("Finished patching LumixoraInternPortal.jsx")
