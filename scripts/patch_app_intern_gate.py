import re

# 1. Patch src/App.jsx
app_path = 'src/App.jsx'
with open(app_path, 'r', encoding='utf-8') as f:
    app_code = f.read()

# Replace the showLogin === 'intern' block
old_app_block = """    if (showLogin) {
      if (showLogin === 'intern') {
        return (
          <ThemeProvider>
            <ToastProvider>
              <CursorGlow />
              <button 
                onClick={() => setShowLogin(null)} 
                className="fixed top-6 right-6 z-[99999] group px-4 py-2 bg-zinc-950/80 hover:bg-zinc-900 text-zinc-300 hover:text-white text-xs font-mono font-semibold rounded-full backdrop-blur-2xl transition-all border border-white/20 flex items-center gap-2 shadow-2xl cursor-pointer"
                title="Return to Lumixora Home"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-zinc-400 group-hover:text-white" />
                <span>Back to Home</span>
              </button>
              <div className="min-h-screen bg-[#06080e] text-slate-100 p-2 md:p-6 space-y-4">
                <div className="max-w-[1720px] mx-auto space-y-4">
                  <LumixoraInternPortal user={user} setActiveTab={handleTabChange} onBackHome={() => setShowLogin(null)} />
                </div>
              </div>
              {renderUpdateModal()}
            </ToastProvider>
          </ThemeProvider>
        );
      }"""

new_app_block = """    if (showLogin) {
      if (showLogin === 'intern') {
        return (
          <ThemeProvider>
            <ToastProvider>
              <CursorGlow />
              <button 
                onClick={() => {
                  try {
                    localStorage.removeItem('lumixora_intern_active_session');
                    sessionStorage.removeItem('lumixora_intern_active_session');
                  } catch (e) {}
                  setShowLogin(null);
                }} 
                className="fixed top-6 right-6 z-[99999] group px-4 py-2 bg-zinc-950/80 hover:bg-zinc-900 text-zinc-300 hover:text-white text-xs font-mono font-semibold rounded-full backdrop-blur-2xl transition-all border border-white/20 flex items-center gap-2 shadow-2xl cursor-pointer"
                title="Return to Lumixora Home"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-zinc-400 group-hover:text-white" />
                <span>Back to Home</span>
              </button>
              <div className="min-h-screen bg-[#06080e] text-slate-100 p-2 md:p-6 space-y-4">
                <div className="max-w-[1720px] mx-auto space-y-4">
                  <LumixoraInternPortal 
                    user={user} 
                    setActiveTab={handleTabChange} 
                    onBackHome={() => {
                      try {
                        localStorage.removeItem('lumixora_intern_active_session');
                        sessionStorage.removeItem('lumixora_intern_active_session');
                      } catch (e) {}
                      setShowLogin(null);
                    }} 
                    forceLogin={true} 
                  />
                </div>
              </div>
              {renderUpdateModal()}
            </ToastProvider>
          </ThemeProvider>
        );
      }"""

# Also patch lowerHash.includes('intern-portal') around line 1813
old_hash_block = """    if (lowerHash.includes('intern-portal') || lowerHash.includes('intern-workspace') || lowerHash.includes('interns') || lowerHash.includes('intern-hub') || lowerHash.includes('intern-login')) {
      return (
        <ThemeProvider>
          <ToastProvider>
            <div className="min-h-screen bg-[#06080e] text-slate-100 p-2 md:p-6 space-y-4">
              <div className="max-w-[1720px] mx-auto space-y-4">
                <LumixoraInternPortal 
                  user={user} 
                  setActiveTab={handleTabChange} 
                />
              </div>
            </div>
            {renderUpdateModal()}
          </ToastProvider>
        </ThemeProvider>
      );
    }"""

new_hash_block = """    if (lowerHash.includes('intern-portal') || lowerHash.includes('intern-workspace') || lowerHash.includes('interns') || lowerHash.includes('intern-hub') || lowerHash.includes('intern-login')) {
      return (
        <ThemeProvider>
          <ToastProvider>
            <div className="min-h-screen bg-[#06080e] text-slate-100 p-2 md:p-6 space-y-4">
              <div className="max-w-[1720px] mx-auto space-y-4">
                <LumixoraInternPortal 
                  user={user} 
                  setActiveTab={handleTabChange} 
                  onBackHome={() => {
                    try {
                      localStorage.removeItem('lumixora_intern_active_session');
                      sessionStorage.removeItem('lumixora_intern_active_session');
                    } catch (e) {}
                    window.location.hash = '';
                    handleTabChange('dashboard');
                  }}
                  forceLogin={lowerHash.includes('intern-login')}
                />
              </div>
            </div>
            {renderUpdateModal()}
          </ToastProvider>
        </ThemeProvider>
      );
    }"""

# Normalize line endings for replacement
app_code_norm = app_code.replace('\r\n', '\n')
if old_app_block.replace('\r\n', '\n') in app_code_norm:
    app_code_norm = app_code_norm.replace(old_app_block.replace('\r\n', '\n'), new_app_block)
    print("Replaced old_app_block in App.jsx")
else:
    print("Warning: old_app_block not matched in App.jsx")

if old_hash_block.replace('\r\n', '\n') in app_code_norm:
    app_code_norm = app_code_norm.replace(old_hash_block.replace('\r\n', '\n'), new_hash_block)
    print("Replaced old_hash_block in App.jsx")
else:
    print("Warning: old_hash_block not matched in App.jsx")

with open(app_path, 'w', encoding='utf-8') as f:
    f.write(app_code_norm)
print("Finished patching src/App.jsx")
