with open('src/layouts/MainLayout.jsx', 'r', encoding='utf-8') as f:
    src = f.read()

# 1. Import PlatformNavigatorChatbot
old_import = "import GlobalSearchModal from '../components/GlobalSearchModal';"
new_import = "import GlobalSearchModal from '../components/GlobalSearchModal';\nimport PlatformNavigatorChatbot from '../components/PlatformNavigatorChatbot';"

if old_import in src:
    src = src.replace(old_import, new_import)
    print('Added import for PlatformNavigatorChatbot')

# 2. Add state for showNavigatorBot
old_state = "const [showGlobalSearch, setShowGlobalSearch] = useState(false);"
new_state = "const [showGlobalSearch, setShowGlobalSearch] = useState(false);\n  const [showNavigatorBot, setShowNavigatorBot] = useState(false);"

if old_state in src:
    src = src.replace(old_state, new_state)
    print('Added state for showNavigatorBot')

# 3. Add Floating Navigator Bot Button and Modal at the end of the JSX
old_end = '''      {/* Global Command / Spotlight Search Modal */}
      <GlobalSearchModal 
        isOpen={showGlobalSearch} 
        onClose={() => setShowGlobalSearch(false)} 
        onSelectTab={(tab) => setActiveTab(tab)} 
      />
    </div>
  );
}'''

new_end = '''      {/* Floating AI Platform Navigator Chatbot Launcher */}
      <div className="fixed bottom-6 right-6 z-40 flex items-center gap-3">
        {/* Helper Tooltip Prompt */}
        <div 
          onClick={() => setShowNavigatorBot(true)}
          className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-[#0A0E1A]/90 hover:bg-[#0e1424] border border-cyan-500/30 text-white shadow-xl cursor-pointer backdrop-blur-md transition-all hover:scale-105 group"
        >
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          <span className="text-xs font-bold text-gray-200 group-hover:text-cyan-300">
            Need help finding a portal?
          </span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-cyan-300">
            Ask AI
          </span>
        </div>

        {/* Floating Action Button */}
        <button
          onClick={() => setShowNavigatorBot(true)}
          title="Open Lumixora Navigator Bot"
          className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#101A35] via-[#0284c7] to-[#06b6d4] p-0.5 shadow-2xl hover:scale-110 active:scale-95 transition-all duration-300 cursor-pointer flex items-center justify-center relative group"
        >
          <div className="w-full h-full bg-[#0A0E1A] rounded-[14px] flex items-center justify-center relative overflow-hidden group-hover:bg-[#0c1322] transition-colors">
            <img 
              src="/lumixora_logo_icon.png" 
              alt="Lumixora Navigator" 
              className="w-8 h-8 object-contain filter drop-shadow-[0_0_8px_rgba(56,189,248,0.6)]" 
            />
            <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-[#0A0E1A]" />
            </span>
          </div>
        </button>
      </div>

      {/* Lumixora Platform Navigator Chatbot Modal */}
      <PlatformNavigatorChatbot
        isOpen={showNavigatorBot}
        onClose={() => setShowNavigatorBot(false)}
        onNavigate={(tab) => {
          setActiveTab(tab);
          setShowNavigatorBot(false);
        }}
        user={user}
      />

      {/* Global Command / Spotlight Search Modal */}
      <GlobalSearchModal 
        isOpen={showGlobalSearch} 
        onClose={() => setShowGlobalSearch(false)} 
        onSelectTab={(tab) => setActiveTab(tab)} 
      />
    </div>
  );
}'''

if old_end in src:
    src = src.replace(old_end, new_end)
    print('Added PlatformNavigatorChatbot floating launcher and modal into MainLayout!')
else:
    print('old_end target not found directly')

with open('src/layouts/MainLayout.jsx', 'w', encoding='utf-8') as f:
    f.write(src)

print('Updated src/layouts/MainLayout.jsx successfully!')
