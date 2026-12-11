with open('src/pages/CodingPractice.jsx', 'r', encoding='utf-8') as f:
    src = f.read()

# 1. Import StoryCodingArena
old_import = "import AptitudeArena from '../components/AptitudeArena';"
new_import = "import AptitudeArena from '../components/AptitudeArena';\nimport StoryCodingArena from '../components/StoryCodingArena';"

if old_import in src:
    src = src.replace(old_import, new_import)
    print('Imported StoryCodingArena')

# 2. Add Tab Button for Problem #36 Story Quest Arena
old_tab_buttons = '''        <button
          onClick={() => setViewMode('problems')}
          className={`px-6 py-3 text-xs font-bold uppercase tracking-wide border-b-2 transition-all cursor-pointer ${
            viewMode === 'problems' ? 'border-brand-teal text-brand-teal' : 'border-transparent text-gray-500 hover:text-white'
          }`}
        >
          Coding Problems
        </button>'''

new_tab_buttons = '''        <button
          onClick={() => setViewMode('story-quests')}
          className={`px-6 py-3 text-xs font-bold uppercase tracking-wide border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            viewMode === 'story-quests' ? 'border-cyan-400 text-cyan-400 shadow-sm' : 'border-transparent text-gray-500 hover:text-white'
          }`}
        >
          <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
          <span>Story Quests (Problem #36)</span>
          <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 font-mono border border-cyan-500/30">
            NEW
          </span>
        </button>
        <button
          onClick={() => setViewMode('problems')}
          className={`px-6 py-3 text-xs font-bold uppercase tracking-wide border-b-2 transition-all cursor-pointer ${
            viewMode === 'problems' ? 'border-brand-teal text-brand-teal' : 'border-transparent text-gray-500 hover:text-white'
          }`}
        >
          Coding Problems
        </button>'''

if old_tab_buttons in src:
    src = src.replace(old_tab_buttons, new_tab_buttons)
    print('Added Story Quests Tab Button')

# 3. Render StoryCodingArena when viewMode === 'story-quests'
old_view_render = '''      {viewMode === 'aptitude' && (
        <AptitudeArena user={user} isFounder={isFounder} />
      )}'''

new_view_render = '''      {viewMode === 'story-quests' && (
        <StoryCodingArena user={user} />
      )}

      {viewMode === 'aptitude' && (
        <AptitudeArena user={user} isFounder={isFounder} />
      )}'''

if old_view_render in src:
    src = src.replace(old_view_render, new_view_render)
    print('Rendered StoryCodingArena component in viewMode')

with open('src/pages/CodingPractice.jsx', 'w', encoding='utf-8') as f:
    f.write(src)

print('Updated CodingPractice.jsx successfully!')
