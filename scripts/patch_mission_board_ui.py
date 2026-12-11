# -*- coding: utf-8 -*-
with open("src/components/internPortal/NexusMissionBoard.jsx", "r", encoding="utf-8") as f:
    text = f.read()

# 1. Update Roadmap Pills logic to compute dynamic status based on activeSprintWeek
old_pills = """        {/* Horizontal Sprint Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 pt-1">
          {SPRINT_ROADMAP.map((sprint) => {
            const isCurrent = sprint.week === selectedSprintWeek;
            const isActive = sprint.status === 'active';
            const isLocked = sprint.status === 'locked' || sprint.status === 'upcoming';
            return (
              <button
                key={sprint.week}
                onClick={() => setSelectedSprintWeek(sprint.week)}
                className={`p-3 rounded-2xl text-left transition-all border cursor-pointer relative ${
                  isCurrent
                    ? 'bg-cyan-500/15 border-cyan-400 shadow-md shadow-cyan-500/10'
                    : 'bg-white/[0.03] border-white/5 hover:border-white/15'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-mono font-bold ${isCurrent ? 'text-cyan-300' : 'text-slate-400'}`}>
                    {sprint.week}
                  </span>
                  {isActive ? (
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                  ) : (
                    <Lock className="w-3 h-3 text-slate-500" />
                  )}
                </div>
                <p className="text-xs font-bold text-white mt-1 truncate">
                  {sprint.title}
                </p>
                <span className={`text-[10px] font-mono block mt-0.5 ${isActive ? 'text-cyan-400 font-bold' : 'text-slate-400'}`}>
                  {sprint.sub}
                </span>
              </button>
            );
          })}
        </div>"""

new_pills = """        {/* Horizontal Sprint Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 pt-1">
          {SPRINT_ROADMAP.map((sprint) => {
            const isCurrent = sprint.week === selectedSprintWeek;
            const isCohortActive = sprint.week === activeSprintWeek;
            const activeNum = SPRINT_ROADMAP.find(s => s.week === activeSprintWeek)?.num || 1;
            const isPast = sprint.num < activeNum;
            const isLocked = sprint.num > activeNum;

            return (
              <button
                key={sprint.week}
                onClick={() => setSelectedSprintWeek(sprint.week)}
                className={`p-3 rounded-2xl text-left transition-all border cursor-pointer relative ${
                  isCurrent
                    ? 'bg-cyan-500/15 border-cyan-400 shadow-md shadow-cyan-500/10'
                    : 'bg-white/[0.03] border-white/5 hover:border-white/15'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-mono font-bold ${isCurrent ? 'text-cyan-300' : 'text-slate-400'}`}>
                    {sprint.week}
                  </span>
                  {isCohortActive ? (
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" title="Active Cohort Sprint" />
                  ) : isPast ? (
                    <span className="text-[10px] text-emerald-400 font-bold">✓</span>
                  ) : (
                    <Lock className="w-3 h-3 text-slate-500" />
                  )}
                </div>
                <p className="text-xs font-bold text-white mt-1 truncate">
                  {sprint.title}
                </p>
                <span className={`text-[10px] font-mono block mt-0.5 ${isCohortActive ? 'text-emerald-400 font-bold' : isPast ? 'text-cyan-300' : 'text-slate-400'}`}>
                  {isCohortActive ? 'Active Sprint' : isPast ? 'Archived' : sprint.sub}
                </span>
              </button>
            );
          })}
        </div>

        {/* Founder Sprint Control Desk Bar */}
        {isFounder && (
          <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-amber-200">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              <span className="font-mono font-bold uppercase tracking-wider text-[11px]">FOUNDER SPRINT OVERRIDE:</span>
              <span>Cohort is on <strong className="text-white">{activeSprintWeek}</strong>. You are previewing <strong className="text-cyan-300">{selectedSprintWeek}</strong>.</span>
            </div>
            {selectedSprintWeek !== activeSprintWeek ? (
              <button
                onClick={() => {
                  setActiveSprintWeek(selectedSprintWeek);
                  try {
                    localStorage.setItem('lumixora_active_sprint_week', selectedSprintWeek);
                  } catch (_) {}
                }}
                className="px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-[11px] flex items-center gap-1.5 shadow-md shadow-amber-500/20 cursor-pointer transition-all shrink-0"
              >
                <span>Activate {selectedSprintWeek} for Entire Cohort</span>
              </button>
            ) : (
              <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-bold border border-emerald-500/30">
                CURRENTLY LIVE FOR COHORT
              </span>
            )}
          </div>
        )}"""

text = text.replace(old_pills, new_pills)

# 2. Update the conditional render from `selectedSprintWeek === 'Week 01'` to `isWeekAccessible`
old_condition_top = """        {/* Preview Objective Banner if future week clicked */}
        {selectedSprintWeek !== 'Week 01' && (
          <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-200 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-blue-300" />
              <span>
                <strong>{selectedSprintWeek} Objectives Preview</strong>: {SPRINT_ROADMAP.find(s => s.week === selectedSprintWeek)?.desc}
              </span>
            </div>
            <button
              onClick={() => setSelectedSprintWeek('Week 01')}
              className="px-2.5 py-1 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 text-[11px] font-bold text-white transition-all"
            >
              Back to Active Week 01
            </button>
          </div>
        )}
      </div>

      {/* ── ACTIVE SPRINT BANNER & CONTROLS (Only for Active Week 01) ── */}
      {selectedSprintWeek === 'Week 01' ? ("""

new_condition_top = """        {/* Preview Objective Banner if viewing non-active week */}
        {selectedSprintWeek !== activeSprintWeek && !isFounder && (
          <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-200 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-blue-300" />
              <span>
                <strong>{selectedSprintWeek} Objectives Preview</strong>: {SPRINT_ROADMAP.find(s => s.week === selectedSprintWeek)?.desc}
              </span>
            </div>
            <button
              onClick={() => setSelectedSprintWeek(activeSprintWeek)}
              className="px-2.5 py-1 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 text-[11px] font-bold text-white transition-all"
            >
              Back to Active {activeSprintWeek}
            </button>
          </div>
        )}
      </div>

      {/* ── ACTIVE SPRINT BANNER & CONTROLS ── */}
      {(selectedSprintWeek === activeSprintWeek || isFounder) ? ("""

text = text.replace(old_condition_top, new_condition_top)

# 3. Update the sprint banner title to show dynamic week
old_banner_title = """                <span className="text-[11px] font-mono font-black uppercase tracking-wider text-cyan-400">
                  {activeRole?.shortTitle?.toUpperCase()} · WEEK 01 (ACTIVE SPRINT)
                </span>"""

new_banner_title = """                <span className="text-[11px] font-mono font-black uppercase tracking-wider text-cyan-400">
                  {activeRole?.shortTitle?.toUpperCase()} · {selectedSprintWeek.toUpperCase()} {selectedSprintWeek === activeSprintWeek ? '(ACTIVE SPRINT)' : '(PREVIEW / SPRINT DESK)'}
                </span>"""

text = text.replace(old_banner_title, new_banner_title)

# 4. Update the locked horizon return button
old_return_btn = """            <button
              onClick={() => setSelectedSprintWeek('Week 01')}
              className="px-6 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-black font-extrabold text-xs inline-flex items-center gap-2 shadow-lg shadow-cyan-400/20 cursor-pointer transition-all"
            >
              <span>Return to Active Week 01 Missions</span>
              <ArrowRight className="w-4 h-4" />
            </button>"""

new_return_btn = """            <button
              onClick={() => setSelectedSprintWeek(activeSprintWeek)}
              className="px-6 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-black font-extrabold text-xs inline-flex items-center gap-2 shadow-lg shadow-cyan-400/20 cursor-pointer transition-all"
            >
              <span>Return to Active {activeSprintWeek} Missions</span>
              <ArrowRight className="w-4 h-4" />
            </button>"""

text = text.replace(old_return_btn, new_return_btn)

with open("src/components/internPortal/NexusMissionBoard.jsx", "w", encoding="utf-8") as f:
    f.write(text)

print("NexusMissionBoard UI patched successfully with dynamic activeSprintWeek & Founder controls!")
