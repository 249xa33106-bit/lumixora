# Patch NexusMissionBoard.jsx to cleanly gate future sprint weeks
file_path = "src/components/internPortal/NexusMissionBoard.jsx"
with open(file_path, "r", encoding="utf-8") as f:
    code = f.read()

old_banner_and_cards = """      {/* ── HEADER BANNER: Apple-inspired precision ── */}
      <div className="rounded-3xl bg-[#090d18] border border-white/10 p-6 sm:p-7 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-black uppercase tracking-wider text-cyan-400">
              {activeRole?.shortTitle?.toUpperCase()} · {selectedSprintWeek}
            </span>
            <span className="text-white/30">•</span>
            <span className="text-xs font-bold text-slate-300">Choose your missions</span>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              ({selectedMissions.length}/2 selected)
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Weekly Mission Board
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
            Founder Shaik Sowban has assigned 3 targeted missions for this sprint. Select any two to execute, download standardized templates, and upload verified deliverables.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 shrink-0 self-start md:self-auto">
          {!isConfirmed ? (
            <button
              onClick={handleConfirmMissions}
              disabled={selectedMissions.length !== 2}
              className={`px-5 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all cursor-pointer ${
                selectedMissions.length === 2
                  ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/25'
                  : 'bg-white/10 text-slate-500 cursor-not-allowed border border-white/5'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Confirm Weekly Missions ({selectedMissions.length}/2)</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-emerald-400 font-bold flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Missions Locked (Sprint in Progress)</span>
              </span>
              <button
                onClick={handleUnlockMissions}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 text-xs transition-all cursor-pointer"
                title="Change mission selections"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {confirmFeedback && (
        <div className={`p-3.5 rounded-2xl text-xs font-semibold flex items-center gap-2 animate-fade-in ${
          isConfirmed
            ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-200'
            : 'bg-amber-500/15 border border-amber-500/30 text-amber-200'
        }`}>
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{confirmFeedback}</span>
        </div>
      )}

      {/* ── 3 MISSION SELECTION CARDS ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">"""

new_banner_and_cards = """      {/* ── ACTIVE SPRINT BANNER & CONTROLS (Only for Active Week 01) ── */}
      {selectedSprintWeek === 'Week 01' ? (
        <>
          <div className="rounded-3xl bg-[#090d18] border border-white/10 p-6 sm:p-7 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono font-black uppercase tracking-wider text-cyan-400">
                  {activeRole?.shortTitle?.toUpperCase()} · WEEK 01 (ACTIVE SPRINT)
                </span>
                <span className="text-white/30">•</span>
                <span className="text-xs font-bold text-slate-300">Choose your missions</span>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  ({selectedMissions.length}/2 selected)
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                Weekly Mission Board
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
                Founder Shaik Sowban has assigned 3 targeted missions for this sprint. Select any two to execute, download standardized templates, and upload verified deliverables.
              </p>
            </div>

            {/* Action Controls */}
            <div className="flex items-center gap-2 shrink-0 self-start md:self-auto">
              {!isConfirmed ? (
                <button
                  onClick={handleConfirmMissions}
                  disabled={selectedMissions.length !== 2}
                  className={`px-5 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all cursor-pointer ${
                    selectedMissions.length === 2
                      ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/25'
                      : 'bg-white/10 text-slate-500 cursor-not-allowed border border-white/5'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirm Weekly Missions ({selectedMissions.length}/2)</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-emerald-400 font-bold flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>Missions Locked (Sprint in Progress)</span>
                  </span>
                  <button
                    onClick={handleUnlockMissions}
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 text-xs transition-all cursor-pointer"
                    title="Change mission selections"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {confirmFeedback && (
            <div className={`p-3.5 rounded-2xl text-xs font-semibold flex items-center gap-2 animate-fade-in ${
              isConfirmed
                ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-200'
                : 'bg-amber-500/15 border border-amber-500/30 text-amber-200'
            }`}>
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{confirmFeedback}</span>
            </div>
          )}

          {/* ── 3 MISSION SELECTION CARDS ── */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">"""

# Replace in code
if old_banner_and_cards in code:
    code = code.replace(old_banner_and_cards, new_banner_and_cards)
    print("Top banner and cards opening replaced!")
else:
    print("Warning: could not find old_banner_and_cards")

# Now close the conditional block where cards end
cards_end = """        })}
      </div>"""

cards_end_with_lock = """        })}
          </div>
        </>
      ) : (
        /* ── SPRINT LOCKED HORIZON SCREEN FOR FUTURE WEEKS ── */
        <div className="p-8 sm:p-12 rounded-3xl bg-[#090d18] border border-white/10 text-center space-y-6 max-w-2xl mx-auto shadow-2xl animate-fade-in relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-40 h-40 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 mx-auto flex items-center justify-center">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-mono font-bold px-3 py-1 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 uppercase tracking-widest">
              {selectedSprintWeek} · SPRINT HORIZON LOCKED
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-white">
              {SPRINT_ROADMAP.find(s => s.week === selectedSprintWeek)?.title}
            </h2>
            <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
              {SPRINT_ROADMAP.find(s => s.week === selectedSprintWeek)?.desc}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-black/60 border border-white/10 text-left space-y-2.5 max-w-md mx-auto text-xs">
            <div className="flex items-center justify-between text-gray-400 font-mono text-[11px]">
              <span>SCHEDULED SPRINT WINDOW</span>
              <span className="text-cyan-300 font-bold">{SPRINT_ROADMAP.find(s => s.week === selectedSprintWeek)?.startDate} – {SPRINT_ROADMAP.find(s => s.week === selectedSprintWeek)?.endDate}</span>
            </div>
            <p className="text-[11px] text-gray-400 leading-normal">
              Weekly missions for {selectedSprintWeek} will be assigned by Founder Shaik Sowban following Week 01 deliverable evaluations and orientation kickoff.
            </p>
          </div>

          <div className="pt-2">
            <button
              onClick={() => setSelectedSprintWeek('Week 01')}
              className="px-6 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-black font-extrabold text-xs inline-flex items-center gap-2 shadow-lg shadow-cyan-400/20 cursor-pointer transition-all"
            >
              <span>Return to Active Week 01 Missions</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}"""

if cards_end in code:
    code = code.replace(cards_end, cards_end_with_lock, 1)
    print("Cards end replaced with sprint lock view!")
else:
    print("Warning: could not find cards_end")

with open(file_path, "w", encoding="utf-8") as f:
    f.write(code)

print("NexusMissionBoard.jsx patch finished!")
