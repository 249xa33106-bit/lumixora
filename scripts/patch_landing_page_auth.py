import re

# 1. Update src/pages/LandingPage.jsx
landing_path = 'src/pages/LandingPage.jsx'
with open(landing_path, 'r', encoding='utf-8') as f:
    landing_code = f.read()

target = """  const handleAuth = (type = 'student') => {
    if (typeof onLoginClick === 'function') {
      onLoginClick(type);
    }
  };"""

replacement = """  const handleAuth = (type = 'student') => {
    if (type === 'intern') {
      try {
        localStorage.removeItem('lumixora_intern_active_session');
        sessionStorage.removeItem('lumixora_intern_active_session');
      } catch (e) {}
    }
    if (typeof onLoginClick === 'function') {
      onLoginClick(type);
    }
  };"""

if target in landing_code:
    landing_code = landing_code.replace(target, replacement, 1)
    with open(landing_path, 'w', encoding='utf-8') as f:
        f.write(landing_code)
    print("Successfully patched LandingPage.jsx (exact match)")
else:
    # Try normalized CRLF
    normalized_landing = landing_code.replace('\r\n', '\n')
    if target in normalized_landing:
        normalized_landing = normalized_landing.replace(target, replacement, 1)
        with open(landing_path, 'w', encoding='utf-8') as f:
            f.write(normalized_landing)
        print("Successfully patched LandingPage.jsx (normalized match)")
    else:
        print("Could not find target in LandingPage.jsx")
