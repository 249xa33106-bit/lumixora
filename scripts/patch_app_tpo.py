import re

with open('src/App.jsx', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Update activeTab default state
old_active_tab_regex = re.compile(
    r"const \[activeTab, setActiveTab\] = useState\(\(\) => \{[\s\S]*?return 'dashboard';\s*\}\);",
    re.MULTILINE
)

new_active_tab = """const [activeTab, setActiveTab] = useState(() => {
    if (typeof window !== 'undefined') {
      const pathname = window.location.pathname.toLowerCase();
      if (pathname === '/verify' || pathname.startsWith('/verify/')) return 'verify';
      if (isTpoSubdomain()) {
        if (window.location.hash) {
          const hash = window.location.hash.replace(/^#\\/?/, '').trim().toLowerCase().split('/')[0];
          if (['tpo-dashboard', 'student-database', 'student-placement-db', 'placement-database', 'faculty-portal', 'contact', 'report-bug'].includes(hash)) return hash;
        }
        return 'tpo-dashboard';
      }
      if (window.location.hash) {
        const hash = window.location.hash.replace(/^#\\/?/, '').trim().toLowerCase().split('/')[0];
        if (['verify', 'verify-cert', 'cert-verify', 'credential-verify'].includes(hash)) return 'verify';
        if (['ai-commander', 'placement', 'placements', 'speakverse', 'tech-pulse', 'tech-news', 'jobs-radar', 'tech-radar', 'interview', 'coding-practice', 'resume'].includes(hash)) return hash;
      }
      if (isGprecPlacementSubdomain()) {
        return 'ai-commander';
      }
    }
    return 'dashboard';
  });"""

content, count1 = old_active_tab_regex.subn(new_active_tab, content, count=1)
print(f"Patched activeTab: {count1}")

# 2. Update renderContent to enforce TPO restriction
old_render_start = "const renderContent = () => {\n    switch (activeTab) {"
new_render_start = """const renderContent = () => {
    // 0. Dedicated TPO & Faculty Subdomain Enforcer: SHOW ONLY TPO AND FACULTY
    if (isTpoSubdomain()) {
      switch (activeTab) {
        case 'student-database':
        case 'student-placement-db':
        case 'placement-database':
          return <StudentPlacementDatabase user={user} setActiveTab={handleTabChange} />;
        case 'faculty-portal':
          return <FacultyPortal user={user} setActiveTab={handleTabChange} />;
        case 'contact':
          return <ContactUs user={user} />;
        case 'report-bug':
          return <ReportBug user={user} />;
        case 'tpo-dashboard':
        case 'tpo-analytics':
        case 'placement-officer':
        default:
          return <GprecTpoPortal user={user} setActiveTab={handleTabChange} />;
      }
    }

    switch (activeTab) {"""

if old_render_start in content:
    content = content.replace(old_render_start, new_render_start, 1)
    print("Patched renderContent directly")
else:
    # Try with CRLF
    old_render_start_crlf = "const renderContent = () => {\r\n    switch (activeTab) {"
    if old_render_start_crlf in content:
        content = content.replace(old_render_start_crlf, new_render_start.replace("\n", "\r\n"), 1)
        print("Patched renderContent with CRLF")
    else:
        print("Failed to find renderContent")

# 3. Update case 'clubs'
old_clubs = "case 'clubs':\n      case 'clubs-portal':\n      case 'all-clubs':\n        return <ClubsPortal user={user} />;"
new_clubs = """case 'clubs':
      case 'clubs-portal':
      case 'all-clubs':
        if (isTpoSubdomain()) return <GprecTpoPortal user={user} setActiveTab={handleTabChange} />;
        if (isGprecPlacementSubdomain()) return <AiPlacementCommander user={user} setActiveTab={handleTabChange} />;
        return <ClubsPortal user={user} />;"""

if old_clubs in content:
    content = content.replace(old_clubs, new_clubs, 1)
    print("Patched clubs directly")
else:
    old_clubs_crlf = old_clubs.replace("\n", "\r\n")
    if old_clubs_crlf in content:
        content = content.replace(old_clubs_crlf, new_clubs.replace("\n", "\r\n"), 1)
        print("Patched clubs with CRLF")
    else:
        print("Failed to find clubs")

# 4. Update handleHashChange for TPO
old_hash_regex = re.compile(r"const handleHashChange = \(\) => \{\s*const hash = window\.location\.hash\.substring\(1\);[^\n]*\n\s*if \(hash\) \{\s*const parts = hash\.split\('/'\);\s*const tab = parts\[0\];")

new_hash_code = """const handleHashChange = () => {
      const hash = window.location.hash.substring(1); // remove '#'
      if (hash) {
        const parts = hash.split('/');
        const tab = parts[0];
        if (isTpoSub) {
          if (['tpo-dashboard', 'tpo-analytics', 'placement-officer', 'student-database', 'student-placement-db', 'placement-database', 'faculty-portal', 'contact', 'report-bug'].includes(tab)) {
            setActiveTab(tab);
          } else {
            setActiveTab('tpo-dashboard');
            window.location.hash = 'tpo-dashboard';
          }
          return;
        }"""

content, count4 = old_hash_regex.subn(new_hash_code, content, count=1)
print(f"Patched handleHashChange: {count4}")

with open('src/App.jsx', 'w', encoding='utf-8') as f:
    f.write(content)
print("Finished patching src/App.jsx")
