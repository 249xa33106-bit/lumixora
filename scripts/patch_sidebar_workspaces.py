with open('src/components/Sidebar.jsx', 'r', encoding='utf-8') as f:
    code = f.read()

# 1. Define TAB_TO_WORKSPACE mapping
tab_map_code = """
const TAB_TO_WORKSPACE = {
  'dashboard': 'academics',
  'learning-hub': 'academics',
  'doubts': 'academics',
  'my-academics': 'academics',
  'courses': 'academics',
  'tests': 'academics',
  'bolo-class': 'academics',
  'simulations': 'academics',
  'attendance': 'academics',

  'ai-placement': 'career',
  'speakverse': 'career',
  'interviews': 'career',
  'techpulse': 'career',
  'coding-practice': 'career',
  'certificates': 'career',
  'internships': 'career',
  'referrals': 'career',
  'roadmap': 'career',

  'perks': 'social',
  'marketplace': 'social',
  'clubs': 'social',
  'projects': 'social',
  'hackathons': 'social',

  'notes-contribute': 'support',
  'contact': 'support',
  'report-bug': 'support',
  'founder-portal': 'support',
  'team-workspace': 'support',
  'intern-portal': 'support',
  'faculty-portal': 'support',
};
"""

# Insert TAB_TO_WORKSPACE before export default function Sidebar
if 'const TAB_TO_WORKSPACE' not in code:
    code = code.replace('export default function Sidebar', tab_map_code + '\nexport default function Sidebar')

# 2. Add selectedWorkspace state
old_search_state = "const [menuSearchQuery, setMenuSearchQuery] = useState('');"
new_search_state = """const [menuSearchQuery, setMenuSearchQuery] = useState('');
  const [selectedWorkspace, setSelectedWorkspace] = useState(() => {
    try {
      const saved = localStorage.getItem('lumixora_sidebar_workspace');
      if (saved) return saved;
    } catch (_) {}
    return 'all';
  });

  const handleSelectWorkspace = (wsId) => {
    setSelectedWorkspace(wsId);
    try {
      localStorage.setItem('lumixora_sidebar_workspace', wsId);
    } catch (_) {}
  };"""

if 'const [selectedWorkspace' not in code:
    code = code.replace(old_search_state, new_search_state)

# 3. Update filteredSections logic to filter by selectedWorkspace
old_filtered_sections_start = "  const filteredSections = useMemo(() => {\n    let sections = menuSections;"
new_filtered_sections_start = """  const filteredSections = useMemo(() => {
    let sections = menuSections;

    // Filter by Workspace Mode when active and not searching
    if (!isGprecSubdomain && !isTpo && selectedWorkspace !== 'all' && !menuSearchQuery.trim()) {
      if (selectedWorkspace === 'support') {
        sections = sections.filter(sec => sec.key === 'support' || sec.key === 'admin');
      } else {
        sections = sections.filter(sec => sec.key === selectedWorkspace);
      }
    }"""

if old_filtered_sections_start in code:
    code = code.replace(old_filtered_sections_start, new_filtered_sections_start)

# Update dependencies in filteredSections
code = code.replace(
    "[menuSections, menuSearchQuery, userActivePortals, showAllPortals]);",
    "[menuSections, menuSearchQuery, userActivePortals, showAllPortals, selectedWorkspace, isGprecSubdomain, isTpo]);"
)

# 4. Update handleTabClick to auto-sync workspace
old_handle_tab = """  const handleTabClick = (tabId) => {
    if (isGprecSubdomain && !isAllowedGprecPlacementTab(tabId)) {
      setActiveTab('ai-commander');
    } else {
      setActiveTab(tabId);
    }
    if (onClose) onClose();
  };"""

new_handle_tab = """  const handleTabClick = (tabId) => {
    if (isGprecSubdomain && !isAllowedGprecPlacementTab(tabId)) {
      setActiveTab('ai-commander');
    } else {
      setActiveTab(tabId);
      const ws = TAB_TO_WORKSPACE[tabId];
      if (ws && selectedWorkspace !== 'all') {
        handleSelectWorkspace(ws);
      }
    }
    if (onClose) onClose();
  };"""

if old_handle_tab in code:
    code = code.replace(old_handle_tab, new_handle_tab)

# 5. Insert Workspace Segmented Pills in the JSX right under Quick Menu Search
target_jsx = """{/* Quick Menu Search & Personalized Toggle */}"""
workspace_pills_jsx = """{/* ─── 4 Workspace Mode Segmented Control (Academics / Career / Campus / More / All) ─── */}
        {!isGprecSubdomain && !isTpo && (
          <div className="px-3 pt-2.5 pb-1 bg-black/20 border-b border-white/5 space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-gray-400 px-1">
              <span>Workspaces</span>
              <span className="text-[9px] font-mono font-bold text-cyan-400">
                {selectedWorkspace === 'all' ? 'All Portals' : selectedWorkspace.toUpperCase()}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1 p-1 bg-white/[0.04] border border-white/10 rounded-2xl">
              {[
                { id: 'all', label: 'All', icon: Sparkles },
                { id: 'academics', label: 'Study', icon: GraduationCap },
                { id: 'career', label: 'Career', icon: Rocket },
                { id: 'social', label: 'Campus', icon: Users },
                { id: 'support', label: 'More', icon: Settings },
              ].map(ws => {
                const isWsActive = selectedWorkspace === ws.id;
                const Icon = ws.icon;
                return (
                  <button
                    key={ws.id}
                    type="button"
                    onClick={() => handleSelectWorkspace(ws.id)}
                    className={`py-1.5 px-0.5 rounded-xl text-[10px] font-black transition-all flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                      isWsActive
                        ? 'bg-gradient-to-r from-cyan-500/25 to-blue-600/25 text-cyan-300 border border-cyan-500/40 shadow-xs'
                        : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
                    }`}
                    title={`Switch to ${ws.label} Workspace`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${isWsActive ? 'text-cyan-400' : 'text-gray-400'}`} />
                    <span className="truncate tracking-tight text-[9px]">{ws.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        """

if '{/* Quick Menu Search & Personalized Toggle */}' in code and 'Workspace Mode Segmented Control' not in code:
    code = code.replace(target_jsx, workspace_pills_jsx + target_jsx)

with open('src/components/Sidebar.jsx', 'w', encoding='utf-8') as f:
    f.write(code)

print('Successfully patched Sidebar.jsx!')
