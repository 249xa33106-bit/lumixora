const fs = require('fs');

let content = fs.readFileSync('src/layouts/MainLayout.jsx', 'utf8');

// 1. Add VoiceNavigator import and Mic to lucide-react
if (!content.includes("import VoiceNavigator from '../components/VoiceNavigator';")) {
  content = content.replace(
    "import PlatformNavigatorChatbot from '../components/PlatformNavigatorChatbot';",
    "import PlatformNavigatorChatbot from '../components/PlatformNavigatorChatbot';\nimport VoiceNavigator from '../components/VoiceNavigator';"
  );
}

if (!content.includes(', Mic } from \'lucide-react\'') && !content.includes(', Mic,') && !content.includes(', Mic\n')) {
  content = content.replace(
    'Briefcase, Sliders',
    'Briefcase, Sliders, Mic'
  );
}

// 2. Add showVoiceNavigator state
if (!content.includes('const [showVoiceNavigator, setShowVoiceNavigator] = useState(false);')) {
  content = content.replace(
    'const [showNavigatorBot, setShowNavigatorBot] = useState(false);',
    'const [showNavigatorBot, setShowNavigatorBot] = useState(false);\n  const [showVoiceNavigator, setShowVoiceNavigator] = useState(false);'
  );
}

// 3. Add Alt+V keyboard shortcut
if (!content.includes("e.altKey && (e.key === 'v' || e.key === 'V')")) {
  content = content.replace(
    "if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {\n        e.preventDefault();\n        setShowGlobalSearch(prev => !prev);\n      }",
    "if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {\n        e.preventDefault();\n        setShowGlobalSearch(prev => !prev);\n      }\n      if (e.altKey && (e.key === 'v' || e.key === 'V')) {\n        e.preventDefault();\n        setShowVoiceNavigator(prev => !prev);\n      }"
  );
}

// 4. Add Voice Nav button in top navbar next to Spotlight Search
const searchBarRegex = /{\/\* Middle: Sleek Global Spotlight Search Bar \(Ctrl\+K\) \*\/}[\s\S]*?<\/div>[\s\S]*?<\/div>/;
const oldSearchBlock = `{/* Middle: Sleek Global Spotlight Search Bar (Ctrl+K) */}
          <div className="flex-1 max-w-xl mx-2 md:mx-6 min-w-0">
            <button
              onClick={() => setShowGlobalSearch(true)}
              className="w-full flex items-center justify-between px-4 py-2 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-cyan-500/40 text-[var(--text-secondary)] hover:text-white transition-all shadow-inner group cursor-pointer"
              title="Search portals, notes, doubts, and tracks (Ctrl+K)"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Search className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform shrink-0" />
                <span className="text-xs font-medium truncate text-gray-300">
                  Search portals, notes, doubts, career tracks...
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0 ml-2">
                <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 text-[10px] font-mono font-bold bg-white/10 text-cyan-300 rounded-lg border border-white/10">
                  Ctrl+K
                </kbd>
              </div>
            </button>
          </div>`;

const newSearchBlock = `{/* Middle: Sleek Global Spotlight Search Bar (Ctrl+K) & Voice Navigation */}
          <div className="flex-1 max-w-xl mx-2 md:mx-6 min-w-0 flex items-center gap-2">
            <button
              onClick={() => setShowGlobalSearch(true)}
              className="flex-1 flex items-center justify-between px-4 py-2 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-cyan-500/40 text-[var(--text-secondary)] hover:text-white transition-all shadow-inner group cursor-pointer min-w-0"
              title="Search portals, notes, doubts, and tracks (Ctrl+K)"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Search className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform shrink-0" />
                <span className="text-xs font-medium truncate text-gray-300">
                  Search portals, notes, doubts, career tracks...
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0 ml-2">
                <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 text-[10px] font-mono font-bold bg-white/10 text-cyan-300 rounded-lg border border-white/10">
                  Ctrl+K
                </kbd>
              </div>
            </button>

            {/* Voice Command Navigator Trigger Button */}
            <button
              onClick={() => setShowVoiceNavigator(true)}
              className="px-3 py-2 rounded-2xl bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-purple-500/10 hover:from-cyan-500/25 hover:to-blue-500/25 border border-cyan-500/40 hover:border-cyan-400 text-cyan-300 hover:text-white flex items-center gap-1.5 transition-all shadow-inner group cursor-pointer shrink-0"
              title="Voice-Controlled Navigation System (Alt+V)"
            >
              <Mic className="w-4 h-4 text-cyan-400 group-hover:scale-115 group-hover:text-cyan-200 transition-transform" />
              <span className="hidden lg:inline text-xs font-bold tracking-wide">Voice Nav</span>
              <kbd className="hidden md:inline-flex items-center px-1.5 py-0.5 text-[9px] font-mono font-bold bg-cyan-400/20 text-cyan-200 rounded border border-cyan-400/30">
                Alt+V
              </kbd>
            </button>
          </div>`;

// Replace search block normalized for CRLF
const normalizedContent = content.replace(/\r\n/g, '\n');
const normalizedOldSearchBlock = oldSearchBlock.replace(/\r\n/g, '\n');
if (normalizedContent.includes(normalizedOldSearchBlock)) {
  content = normalizedContent.replace(normalizedOldSearchBlock, newSearchBlock);
} else {
  console.log('Search block exact match not found, trying regex');
}

// 5. Add floating Voice Nav button next to Navigator Bot
const oldFloatingBlock = `<div className="fixed bottom-6 right-6 z-40 flex items-center gap-3">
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
        >`;

const newFloatingBlock = `<div className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5">
        {/* Helper Voice Tooltip Prompt */}
        <div 
          onClick={() => setShowVoiceNavigator(true)}
          className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-[#0A0E1A]/90 hover:bg-[#0e1424] border border-cyan-500/30 text-white shadow-xl cursor-pointer backdrop-blur-md transition-all hover:scale-105 group"
          title="Voice Navigation (Alt+V)"
        >
          <Mic className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
          <span className="text-xs font-bold text-gray-200 group-hover:text-cyan-300">
            Voice Nav
          </span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-cyan-300">
            Alt+V
          </span>
        </div>

        {/* Floating Voice Mic Action Button */}
        <button
          onClick={() => setShowVoiceNavigator(true)}
          title="Voice-Controlled Navigation (Alt+V)"
          className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#0284c7] to-[#06b6d4] p-0.5 shadow-2xl hover:scale-110 active:scale-95 transition-all duration-300 cursor-pointer flex items-center justify-center group"
        >
          <div className="w-full h-full bg-[#0A0E1A] rounded-[14px] flex items-center justify-center group-hover:bg-[#0c1322] transition-colors">
            <Mic className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" />
          </div>
        </button>

        {/* Floating Action Button */}
        <button
          onClick={() => setShowNavigatorBot(true)}
          title="Open Lumixora Navigator Bot"
          className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#101A35] via-[#0284c7] to-[#06b6d4] p-0.5 shadow-2xl hover:scale-110 active:scale-95 transition-all duration-300 cursor-pointer flex items-center justify-center relative group"
        >`;

const normalizedOldFloatingBlock = oldFloatingBlock.replace(/\r\n/g, '\n');
if (content.includes(normalizedOldFloatingBlock)) {
  content = content.replace(normalizedOldFloatingBlock, newFloatingBlock);
} else {
  console.log('Floating block exact match not found');
}

// 6. Render VoiceNavigator at the bottom of MainLayout
const oldBottomBlock = `      {/* Global Command / Spotlight Search Modal */}
      <GlobalSearchModal 
        isOpen={showGlobalSearch} 
        onClose={() => setShowGlobalSearch(false)} 
        onSelectTab={(tab) => setActiveTab(tab)} 
      />
    </div>`;

const newBottomBlock = `      {/* Lumixora Voice-Controlled Navigation System */}
      <VoiceNavigator
        isOpen={showVoiceNavigator}
        onClose={() => setShowVoiceNavigator(false)}
        onNavigate={(tab) => {
          setActiveTab(tab);
          setShowVoiceNavigator(false);
        }}
        onToggleTheme={toggleTheme}
        onOpenSearch={() => {
          setShowVoiceNavigator(false);
          setShowGlobalSearch(true);
        }}
        activeTab={activeTab}
      />

      {/* Global Command / Spotlight Search Modal */}
      <GlobalSearchModal 
        isOpen={showGlobalSearch} 
        onClose={() => setShowGlobalSearch(false)} 
        onSelectTab={(tab) => setActiveTab(tab)} 
      />
    </div>`;

const normalizedOldBottomBlock = oldBottomBlock.replace(/\r\n/g, '\n');
if (content.includes(normalizedOldBottomBlock)) {
  content = content.replace(normalizedOldBottomBlock, newBottomBlock);
} else {
  console.log('Bottom block exact match not found');
}

fs.writeFileSync('src/layouts/MainLayout.jsx', content, 'utf8');
console.log('Successfully patched MainLayout.jsx with VoiceNavigator!');
