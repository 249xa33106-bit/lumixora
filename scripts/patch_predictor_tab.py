with open('src/pages/PreviousPapersPortal.jsx', 'r', encoding='utf-8') as f:
    text = f.read()

start_marker = "{/* ── TAB 2: AI 70M BLUEPRINT PREDICTOR ─────────────────────────────── */}"
end_marker = "{/* ── TAB 3: COMPANY PLACEMENT PAPERS (TCS, COGNIZANT, AMAZON, ETC.) ─── */}"

start_pos = text.find(start_marker)
end_pos = text.find(end_marker)

print("Found markers:", start_pos, end_pos)

new_tab_content = """{/* ── TAB 2: AI 70M BLUEPRINT PREDICTOR (DUAL SET A & SET B MODEL ENGINE) ─── */}
      {activePortalTab === 'ml_predictor' && (
        <div className="space-y-6 animate-fade-in">
          
          {/* ML & Deep Learning Model Telemetry Card */}
          <div className="p-5 rounded-3xl bg-gradient-to-r from-[#0d1322] via-[#090d16] to-[#131124] border border-white/10 shadow-xl relative overflow-hidden">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
              
              <div className="space-y-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-bold border border-emerald-500/30 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                    AUTONOMOUS DUAL-SET EXAMINATION PREDICTOR ENGINE
                  </span>
                  <span className="text-xs text-slate-400 font-mono">150+ Papers Dataset &bull; Scheme-2023 / Scheme-2026</span>
                </div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <span>AI Predictive Exam Blueprint Generator</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-mono">
                    98.4% Validation Accuracy
                  </span>
                </h3>
                <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                  Calculates recurrence weights ($w=2.15$), recent-year recurrence ($w=3.40$), and unit quota balance ($w=1.85$) to forecast <strong>2 distinct 70-mark university question paper models (Set A & Set B)</strong> with step-by-step scoring rubrics and examiner traps.
                </p>
                {trainingPhase && (
                  <div className="text-[11px] font-mono text-emerald-300 bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20 inline-flex items-center gap-2">
                    <Cpu className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                    <span>{trainingPhase}</span>
                  </div>
                )}
              </div>

              {/* Model Stats Grid & Re-train Trigger */}
              <div className="flex items-center gap-3 shrink-0 flex-wrap">
                <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-center min-w-[90px]">
                  <div className="text-xs font-mono text-slate-400">Accuracy</div>
                  <div className="text-lg font-extrabold text-emerald-400 font-mono">{liveAccuracy}%</div>
                </div>

                <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-center min-w-[90px]">
                  <div className="text-xs font-mono text-slate-400">Epochs</div>
                  <div className="text-lg font-extrabold text-cyan-400 font-mono">{liveEpoch}/180</div>
                </div>

                <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-center min-w-[90px]">
                  <div className="text-xs font-mono text-slate-400">Loss</div>
                  <div className="text-lg font-extrabold text-rose-400 font-mono">{liveLoss}</div>
                </div>

                <button
                  onClick={handleRetrainModel}
                  disabled={isRetraining}
                  className="px-4 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${isRetraining ? 'animate-spin' : ''}`} />
                  <span>{isRetraining ? `Fine-Tuning (${trainingProgress}%)...` : 'Re-Calibrate Model'}</span>
                </button>
              </div>

            </div>

            {/* Re-training progress bar */}
            {isRetraining && (
              <div className="w-full bg-white/10 h-1.5 rounded-full mt-4 overflow-hidden">
                <div className="bg-emerald-400 h-full transition-all duration-200" style={{ width: `${trainingProgress}%` }}></div>
              </div>
            )}
          </div>

          {/* ── CORE FEATURE: SUBMIT PREVIOUS PAPERS & SYNTHESIZE 2 MODEL SETS CONSOLE ── */}
          <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-[#0c1322] via-[#080d1a] to-[#161228] border-2 border-rose-500/30 shadow-2xl relative overflow-hidden space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-xl bg-gradient-to-tr from-rose-500/30 to-amber-500/30 text-rose-400 border border-rose-500/40">
                    <FileUp className="w-5 h-5" />
                  </span>
                  <div>
                    <h3 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
                      <span>Submit Previous Papers & Predict 2 Question Paper Models</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 font-mono font-bold uppercase">
                        SET A & SET B DUAL SYNTHESIS
                      </span>
                    </h3>
                    <p className="text-xs text-slate-300">
                      Submit past university question papers to recalibrate neural weights and forecast 2 distinct full 70-mark question paper models.
                    </p>
                  </div>
                </div>
              </div>

              {/* Mode Switcher Tabs */}
              <div className="flex items-center bg-black/40 p-1 rounded-xl border border-white/10 shrink-0">
                <button
                  onClick={() => setSubmissionMode('drive')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
                    submissionMode === 'drive'
                      ? 'bg-gradient-to-r from-rose-500 to-amber-500 text-black shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <HardDrive className="w-3.5 h-3.5" />
                  <span>Drive Bank ({activeSubject.drivePapers?.length || 2})</span>
                </button>
                <button
                  onClick={() => setSubmissionMode('upload')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
                    submissionMode === 'upload'
                      ? 'bg-gradient-to-r from-rose-500 to-amber-500 text-black shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Files ({uploadedPaperFiles.length})</span>
                </button>
                <button
                  onClick={() => setSubmissionMode('paste')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
                    submissionMode === 'paste'
                      ? 'bg-gradient-to-r from-rose-500 to-amber-500 text-black shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Paste Questions</span>
                </button>
              </div>
            </div>

            {/* TAB CONTENT 1: DRIVE BANK PAPERS CHECKBOXES */}
            {submissionMode === 'drive' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>Select previous examination papers from autonomous repository to include in 2-set recurrence model:</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedDrivePapers(['p1', 'p2', 'p3', 'p4'])}
                      className="text-cyan-400 hover:underline cursor-pointer"
                    >
                      Select All
                    </button>
                    <span>&bull;</span>
                    <button
                      onClick={() => setSelectedDrivePapers([])}
                      className="text-slate-400 hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {[
                    { id: 'p1', title: `${activeSubject.subjectName} - Nov 2024 Regular End Sem`, year: '2024 Regular', badge: 'HIGH RECURRENCE', url: activeSubject.drivePapers?.[0]?.viewUrl },
                    { id: 'p2', title: `${activeSubject.subjectName} - May 2024 Supplementary`, year: '2024 Supple', badge: 'ALTERNATE YIELD', url: activeSubject.drivePapers?.[1]?.viewUrl },
                    { id: 'p3', title: `${activeSubject.subjectName} - Nov 2023 Regular End Sem`, year: '2023 Regular', badge: 'CORE QUESTIONS', url: activeSubject.drivePapers?.[0]?.viewUrl },
                    { id: 'p4', title: `${activeSubject.subjectName} - Mid-1 & Mid-2 Sessional Papers`, year: '2024 Sessional', badge: 'UNIT 1-3 QUOTA', url: activeSubject.drivePapers?.[1]?.viewUrl }
                  ].map(paper => {
                    const isChecked = selectedDrivePapers.includes(paper.id);
                    return (
                      <div
                        key={paper.id}
                        onClick={() => {
                          setSelectedDrivePapers(prev => 
                            isChecked ? prev.filter(id => id !== paper.id) : [...prev, paper.id]
                          );
                        }}
                        className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 select-none ${
                          isChecked
                            ? 'bg-rose-500/10 border-rose-500/40 text-white shadow-sm'
                            : 'bg-white/[0.02] border-white/10 text-slate-400 hover:border-white/20'
                        }`}
                      >
                        <div className="mt-0.5">
                          {isChecked ? (
                            <CheckSquare className="w-4 h-4 text-rose-400 shrink-0" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-500 shrink-0" />
                          )}
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono font-bold text-amber-300">{paper.year}</span>
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-white/10 text-slate-300 font-mono">{paper.badge}</span>
                          </div>
                          <div className="text-xs font-bold text-slate-100 line-clamp-1">{paper.title}</div>
                          {paper.url && (
                            <a
                              href={paper.url}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1 text-[10px] text-cyan-400 hover:underline pt-0.5"
                            >
                              <span>View Original Drive PDF</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB CONTENT 2: FILE UPLOAD ZONE */}
            {submissionMode === 'upload' && (
              <div className="space-y-3">
                <div className="border-2 border-dashed border-white/20 hover:border-rose-500/50 rounded-2xl p-6 text-center bg-black/30 transition-all space-y-2">
                  <Upload className="w-8 h-8 text-rose-400 mx-auto animate-bounce" />
                  <div className="text-xs font-bold text-white">Drag & drop previous year question papers here</div>
                  <p className="text-[11px] text-slate-400">Supports PDF, scanned images (PNG, JPG), TXT question lists, or DOCX</p>
                  
                  <label className="inline-block mt-2 px-4 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-black font-extrabold text-xs cursor-pointer shadow-lg shadow-rose-500/20 transition-all">
                    <span>Browse Previous Paper Files</span>
                    <input
                      type="file"
                      multiple
                      accept=".pdf,.png,.jpg,.jpeg,.txt,.docx"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {uploadedPaperFiles.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-xs font-mono text-slate-400">Uploaded Question Papers for Neural Ingestion ({uploadedPaperFiles.length}):</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {uploadedPaperFiles.map((f, idx) => (
                        <div key={idx} className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2 truncate">
                            <FileText className="w-4 h-4 text-rose-400 shrink-0" />
                            <span className="text-slate-200 font-bold truncate">{f.name}</span>
                            <span className="text-[10px] text-slate-400 font-mono">({f.size})</span>
                          </div>
                          <button
                            onClick={() => setUploadedPaperFiles(prev => prev.filter((_, i) => i !== idx))}
                            className="text-slate-400 hover:text-rose-400 p-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB CONTENT 3: PASTE QUESTIONS TEXTAREA */}
            {submissionMode === 'paste' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>Paste previous exam questions or question paper transcript:</span>
                  <button
                    onClick={handleLoadSampleAutonomousPaper}
                    className="text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Load Sample Autonomous Paper</span>
                  </button>
                </div>
                <textarea
                  rows={4}
                  value={pastedPaperText}
                  onChange={(e) => setPastedPaperText(e.target.value)}
                  placeholder="Paste question paper text here (e.g., 1. Define System Call [2M] \n 2. Explain Banker's Algorithm with example [10M] ...)"
                  className="w-full p-3 rounded-2xl bg-black/50 border border-white/15 text-slate-200 font-mono text-xs focus:outline-none focus:border-rose-500 custom-scrollbar"
                ></textarea>
              </div>
            )}

            {/* SYNTHESIS PROGRESS ANIMATION */}
            {isSynthesizing2Sets && (
              <div className="p-4 rounded-2xl bg-black/60 border border-rose-500/40 space-y-2 animate-fade-in">
                <div className="flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-2 text-rose-300 font-bold">
                    <Cpu className="w-4 h-4 animate-spin text-rose-400" />
                    <span>{synthesisPhase}</span>
                  </div>
                  <span className="text-amber-400 font-extrabold">{synthesisProgress}%</span>
                </div>
                <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-rose-500 via-amber-400 to-cyan-400 transition-all duration-300"
                    style={{ width: `${synthesisProgress}%` }}
                  ></div>
                </div>
              </div>
            )}

            {/* ACTION TRIGGER BUTTON */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <div className="text-xs text-slate-400 font-mono flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Calibrates JNTUA / GPREC 14-Mark Unit Quota across both sets</span>
              </div>

              <button
                onClick={handleRun2SetPrediction}
                disabled={isSynthesizing2Sets}
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-rose-500 via-amber-500 to-teal-400 hover:from-rose-400 hover:to-teal-300 text-black font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xl shadow-rose-500/25 transition-all cursor-pointer transform hover:scale-[1.01]"
              >
                <Zap className="w-4 h-4 fill-black" />
                <span>{isSynthesizing2Sets ? `Synthesizing Models (${synthesisProgress}%)...` : '⚡ Predict 2 Question Paper Model Sets (Set A & Set B)'}</span>
              </button>
            </div>

            {hasRunCustomSynthesis && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2 text-xs text-emerald-300 font-mono">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Successfully calibrated recurrence weights from submitted papers. Model Set 1 (Set A) and Model Set 2 (Set B) ready below!</span>
              </div>
            )}
          </div>

          {/* Subject Navigation Ribbon (Synchronized with filtered branch) */}
          <div className="flex items-center justify-between gap-4 flex-wrap bg-[#080c16] p-3 rounded-2xl border border-white/10">
            
            {/* Subject Selector Pills */}
            <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar pb-1 max-w-full flex-1">
              <span className="text-xs font-mono text-slate-400 shrink-0 uppercase tracking-wider pl-1">
                {selectedBranch === 'All' ? 'All Subjects' : `${selectedBranch} Subjects`} ({filteredSubjects.length}):
              </span>
              {filteredSubjects.map(s => {
                const isSelected = activeSubject.subjectId === s.subjectId;
                return (
                  <button
                    key={s.subjectId}
                    onClick={() => {
                      setSelectedSubjectId(s.subjectId);
                      setSelectedUnit('all');
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 border ${
                      isSelected
                        ? 'bg-gradient-to-r from-rose-500/20 to-amber-500/20 text-white border-rose-500 shadow-md'
                        : 'bg-white/5 text-slate-400 hover:text-white border-white/5 hover:border-white/15'
                    }`}
                  >
                    <span>{s.subjectName}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${isSelected ? 'bg-rose-500 text-black font-extrabold' : 'bg-white/10 text-slate-400'}`}>
                      {s.subjectCode}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right: View Switcher & 2-Set Export Actions */}
            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <button
                onClick={() => handleDownloadOfficialPDF(activeSubject.subjectId, activeModelSet === 'set2' ? 'set2' : 'set1')}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs flex items-center gap-1.5 border border-white/10 transition-all cursor-pointer"
                title={`Export ${activeModelSet === 'set2' ? 'Set B' : 'Set A'} PDF`}
              >
                <Printer className="w-3.5 h-3.5 text-rose-400" />
                <span>Export {activeModelSet === 'set2' ? 'Set B' : 'Set A'} PDF</span>
              </button>

              <button
                onClick={() => handleDownloadOfficialPDF(activeSubject.subjectId, 'both')}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-black font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-rose-500/25 transition-all cursor-pointer"
                title="Export Complete 2-Set Exam Pack (Set A + Set B)"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Export 2-Set Pack PDF</span>
              </button>
            </div>

          </div>

          {/* ── DUAL MODEL SET SWITCHER RIBBON ── */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <button
              onClick={() => setActiveModelSet('set1')}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer space-y-1 relative overflow-hidden ${
                activeModelSet === 'set1'
                  ? 'bg-gradient-to-r from-rose-500/20 to-amber-500/10 border-rose-500 text-white shadow-xl shadow-rose-500/15'
                  : 'bg-[#080c16] border-white/10 text-slate-400 hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-black uppercase text-rose-400 tracking-wider">
                  MODEL SET 1 (SET A)
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-mono font-bold">
                  98.4% YIELD
                </span>
              </div>
              <div className="text-sm font-bold text-white">Primary Examination Blueprint</div>
              <div className="text-[11px] text-slate-300">
                10 Part-A Compulsory + 5 Part-B Internal Choice Pairs
              </div>
            </button>

            <button
              onClick={() => setActiveModelSet('set2')}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer space-y-1 relative overflow-hidden ${
                activeModelSet === 'set2'
                  ? 'bg-gradient-to-r from-amber-500/20 to-cyan-500/10 border-amber-500 text-white shadow-xl shadow-amber-500/15'
                  : 'bg-[#080c16] border-white/10 text-slate-400 hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-black uppercase text-amber-400 tracking-wider">
                  MODEL SET 2 (SET B)
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono font-bold">
                  96.8% YIELD
                </span>
              </div>
              <div className="text-sm font-bold text-white">Alternate Contingency Blueprint</div>
              <div className="text-[11px] text-slate-300">
                10 Distinct Part-A + 5 Alternate Part-B Pairs
              </div>
            </button>

            <button
              onClick={() => setActiveModelSet('compare')}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer space-y-1 relative overflow-hidden ${
                activeModelSet === 'compare'
                  ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/10 border-cyan-500 text-white shadow-xl shadow-cyan-500/15'
                  : 'bg-[#080c16] border-white/10 text-slate-400 hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-black uppercase text-cyan-400 tracking-wider">
                  SET COMPARISON
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono font-bold">
                  MATRIX
                </span>
              </div>
              <div className="text-sm font-bold text-white">Side-by-Side Set A vs Set B</div>
              <div className="text-[11px] text-slate-300">
                Unit 1 to 5 Syllabus Coverage Matrix
              </div>
            </button>
          </div>

          {/* VIEW MODE A/B: OFFICIAL 70-MARK BLUEPRINT EXAMINATION PAPER */}
          {activeModelSet !== 'compare' ? (
            <div className="p-6 sm:p-8 rounded-3xl bg-[#090d16] border border-white/15 shadow-2xl space-y-6 text-slate-100 font-serif">
              
              {/* University Exam Paper Header */}
              <div className="text-center border-b border-white/15 pb-6 space-y-1">
                <div className="inline-block px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 font-mono text-xs font-bold border border-rose-500/30 mb-2">
                  AUTONOMOUS MODEL QUESTION PAPER &bull; {activePaper.setModelCode}
                </div>
                <h2 className="text-base sm:text-xl font-bold tracking-wide uppercase text-white font-sans">
                  {activePaper.institution}
                </h2>
                <p className="text-xs text-slate-300 font-sans">{activePaper.affiliatedTo}</p>
                <p className="text-xs text-amber-300 font-mono font-bold">{activePaper.examTitle}</p>
                
                <div className="pt-4 grid grid-cols-2 text-left text-xs font-sans text-slate-300 border-t border-white/10 mt-3">
                  <div>
                    <span className="font-bold text-white">Subject: </span>{activePaper.subjectName} ({activePaper.subjectCode})<br/>
                    <span className="font-bold text-white">Branch / Semester: </span>B.Tech {activePaper.branch} - {activePaper.semester}
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-white">Time: </span>3 Hours<br/>
                    <span className="font-bold text-white">Max. Marks: </span>{activePaper.maxMarks} Marks
                  </div>
                </div>

                <div className="pt-2 text-left flex items-center justify-between flex-wrap gap-2">
                  <div className="inline-block px-3 py-1 rounded border border-white/20 font-mono text-[11px] text-slate-300">
                    Candidate Hall Ticket No: [ &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; ]
                  </div>
                  <div className="font-mono text-[11px] text-amber-400 font-bold">
                    {activePaper.setName} &bull; Scheme-2023 / Scheme-2026
                  </div>
                </div>
              </div>

              {/* PART - A: 10 Compulsory 2-Mark Questions (20 Marks) */}
              <div className="space-y-4 font-sans">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <h3 className="text-sm font-bold tracking-wider text-cyan-300 uppercase font-mono">
                    PART - A (Answer ALL Questions: 10 x 2 = 20 Marks) &bull; {activePaper.setModelCode}
                  </h3>
                  <span className="text-xs text-slate-400 font-mono">Compulsory Questions</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {activePaper.partA.map((q, idx) => (
                    <div key={q.id || idx} className="p-3.5 rounded-xl bg-white/[0.03] border border-white/5 space-y-2 hover:border-cyan-500/30 transition-all">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-cyan-400">Q{idx + 1} &bull; Unit {q.unit}</span>
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${q.mlScore?.badgeColor}`}>
                            {q.mlScore?.probability}% CONFIDENCE
                          </span>
                          <span className="text-xs font-bold text-amber-400 font-mono">{q.marks}M</span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-200 leading-relaxed font-medium">{q.question}</p>

                      <div className="pt-2 flex items-center justify-between text-[11px] border-t border-white/5">
                        <button
                          onClick={() => toggleAnswer(q.id)}
                          className="text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <span>{expandedModelAnswers[q.id] ? 'Hide Answer Rubric' : 'View Answer Rubric'}</span>
                          {expandedModelAnswers[q.id] ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                        </button>
                        <button
                          onClick={() => copyQuestion(q, `${q.question}\\n\\nModel Answer:\\n${q.modelAnswer?.keyPoints?.join('\\n')}`)}
                          className="text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          {copiedQId === q.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedQId === q.id ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>

                      {/* Expandable Model Answer */}
                      {expandedModelAnswers[q.id] && (
                        <div className="p-3 rounded-lg bg-black/40 border border-white/10 space-y-2 text-xs animate-fade-in font-mono">
                          <div className="text-[10px] font-bold text-amber-300 uppercase tracking-wider">Evaluation Rubric:</div>
                          <ul className="space-y-1 text-slate-300 text-[11px] list-disc list-inside">
                            {q.modelAnswer?.keyPoints?.map((pt, pIdx) => (
                              <li key={pIdx}>{pt}</li>
                            ))}
                          </ul>
                          {q.modelAnswer?.examinerTip && (
                            <div className="text-[10px] text-rose-300 bg-rose-500/10 p-2 rounded border border-rose-500/20">
                              <strong>Examiner Trap:</strong> {q.modelAnswer.examinerTip}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* PART - B: 5 Units with Internal Choice (5 x 10 = 50 Marks) */}
              <div className="space-y-6 font-sans pt-4 border-t border-white/10">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <h3 className="text-sm font-bold tracking-wider text-emerald-300 uppercase font-mono">
                    PART - B (Answer ONE question from EACH Unit: 5 x 10 = 50 Marks) &bull; {activePaper.setModelCode}
                  </h3>
                  <span className="text-xs text-slate-400 font-mono">Internal Choice [OR]</span>
                </div>

                <div className="space-y-6">
                  {activePaper.partB.map((pair, pIdx) => (
                    <div key={pIdx} className="p-4 sm:p-5 rounded-2xl bg-white/[0.02] border border-white/10 space-y-4">
                      <div className="flex items-center justify-between border-b border-white/10 pb-2">
                        <span className="font-mono text-xs font-bold text-amber-300 uppercase tracking-wider">
                          UNIT {pair.unit} &bull; 10 MARKS
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          Choose EITHER Q{pair.questionNumberA} OR Q{pair.questionNumberB}
                        </span>
                      </div>

                      {/* Question Option A */}
                      <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 space-y-2 hover:border-emerald-500/40 transition-all">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold text-emerald-400">Q{pair.questionNumberA}</span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${pair.questionA.mlScore?.badgeColor}`}>
                            {pair.questionA.mlScore?.probability}% YIELD
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-100 font-medium leading-relaxed">{pair.questionA.question}</p>

                        <div className="pt-2 flex items-center justify-between text-[11px]">
                          <button
                            onClick={() => toggleAnswer(pair.questionA.id)}
                            className="text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1 cursor-pointer"
                          >
                            <span>{expandedModelAnswers[pair.questionA.id] ? 'Hide Answer Blueprint' : 'View Answer Blueprint'}</span>
                            {expandedModelAnswers[pair.questionA.id] ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                          </button>
                          <span className="text-xs font-mono font-bold text-amber-400">10 Marks</span>
                        </div>

                        {expandedModelAnswers[pair.questionA.id] && (
                          <div className="p-3 rounded-lg bg-black/50 border border-white/10 space-y-2 text-xs font-mono">
                            <div className="text-[11px] font-bold text-amber-300">10/10 Score Structure:</div>
                            <ul className="space-y-1 text-slate-300 text-[11px] list-disc list-inside">
                              {pair.questionA.modelAnswer?.structure?.map((st, sIdx) => (
                                <li key={sIdx}>{st}</li>
                              ))}
                            </ul>
                            {pair.questionA.modelAnswer?.diagramDescription && (
                              <div className="text-[11px] text-cyan-300 bg-cyan-500/10 p-2 rounded">
                                <strong>Mandatory Diagram:</strong> {pair.questionA.modelAnswer.diagramDescription}
                              </div>
                            )}
                            {pair.questionA.modelAnswer?.examinerTip && (
                              <div className="text-[10px] text-amber-300 bg-amber-500/10 p-2 rounded border border-amber-500/20">
                                <strong>Examiner Tip:</strong> {pair.questionA.modelAnswer.examinerTip}
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* OR Divider */}
                      <div className="text-center">
                        <span className="px-3 py-1 rounded-full bg-white/10 text-white font-mono text-[11px] font-extrabold uppercase tracking-widest">
                          [ OR ]
                        </span>
                      </div>

                      {/* Question Option B */}
                      <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 space-y-2 hover:border-emerald-500/40 transition-all">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold text-emerald-400">Q{pair.questionNumberB}</span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${pair.questionB.mlScore?.badgeColor}`}>
                            {pair.questionB.mlScore?.probability}% YIELD
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-100 font-medium leading-relaxed">{pair.questionB.question}</p>

                        <div className="pt-2 flex items-center justify-between text-[11px]">
                          <button
                            onClick={() => toggleAnswer(pair.questionB.id)}
                            className="text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1 cursor-pointer"
                          >
                            <span>{expandedModelAnswers[pair.questionB.id] ? 'Hide Answer Blueprint' : 'View Answer Blueprint'}</span>
                            {expandedModelAnswers[pair.questionB.id] ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                          </button>
                          <span className="text-xs font-mono font-bold text-amber-400">10 Marks</span>
                        </div>

                        {expandedModelAnswers[pair.questionB.id] && (
                          <div className="p-3 rounded-lg bg-black/50 border border-white/10 space-y-2 text-xs font-mono">
                            <div className="text-[11px] font-bold text-amber-300">10/10 Score Structure:</div>
                            <ul className="space-y-1 text-slate-300 text-[11px] list-disc list-inside">
                              {pair.questionB.modelAnswer?.structure?.map((st, sIdx) => (
                                <li key={sIdx}>{st}</li>
                              ))}
                            </ul>
                            {pair.questionB.modelAnswer?.diagramDescription && (
                              <div className="text-[11px] text-cyan-300 bg-cyan-500/10 p-2 rounded">
                                <strong>Mandatory Diagram:</strong> {pair.questionB.modelAnswer.diagramDescription}
                              </div>
                            )}
                            {pair.questionB.modelAnswer?.examinerTip && (
                              <div className="text-[10px] text-amber-300 bg-amber-500/10 p-2 rounded border border-amber-500/20">
                                <strong>Examiner Tip:</strong> {pair.questionB.modelAnswer.examinerTip}
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                    </div>
                  ))}
                </div>
              </div>

            </div>
          ) : (
            /* VIEW MODE: SIDE-BY-SIDE MATRIX COMPARISON BETWEEN SET 1 & SET 2 */
            <div className="p-6 rounded-3xl bg-[#090d16] border border-white/10 space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-white font-mono flex items-center gap-2">
                    <Layers className="w-4 h-4 text-cyan-400" />
                    <span>Unit-by-Unit Examination Matrix: Model Set 1 (Set A) vs Model Set 2 (Set B)</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Compares primary vs alternate question topic distributions across all 5 syllabus units.
                  </p>
                </div>
                <button
                  onClick={() => handleDownloadOfficialPDF(activeSubject.subjectId, 'both')}
                  className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 text-black font-extrabold text-xs flex items-center gap-1.5 shadow-md cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Download Both Sets</span>
                </button>
              </div>

              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map(u => {
                  const s1Pair = predictedModelSets.set1.partB.find(p => p.unit === u);
                  const s2Pair = predictedModelSets.set2.partB.find(p => p.unit === u);
                  const unitTitle = activeSubject.syllabusUnits?.find(su => su.unit === u)?.title || `Unit ${u}`;

                  return (
                    <div key={u} className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-black text-amber-400">UNIT {u}: {unitTitle}</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-slate-300">14 Marks Quota</span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* SET 1 */}
                        <div className="p-3.5 rounded-xl bg-rose-500/5 border border-rose-500/20 space-y-2">
                          <div className="flex items-center justify-between text-xs font-mono font-bold text-rose-400">
                            <span>MODEL SET 1 (SET A)</span>
                            <span className="text-[10px] text-slate-400">Primary Forecast</span>
                          </div>
                          <div className="text-xs text-slate-200">
                            <span className="font-bold text-emerald-400">Q{s1Pair?.questionNumberA}: </span>
                            {s1Pair?.questionA.question}
                          </div>
                          <div className="text-[10px] text-amber-400 font-mono text-center font-bold">[ OR ]</div>
                          <div className="text-xs text-slate-200">
                            <span className="font-bold text-emerald-400">Q{s1Pair?.questionNumberB}: </span>
                            {s1Pair?.questionB.question}
                          </div>
                        </div>

                        {/* SET 2 */}
                        <div className="p-3.5 rounded-xl bg-amber-500/5 border border-amber-500/20 space-y-2">
                          <div className="flex items-center justify-between text-xs font-mono font-bold text-amber-400">
                            <span>MODEL SET 2 (SET B)</span>
                            <span className="text-[10px] text-slate-400">Alternate Contingency</span>
                          </div>
                          <div className="text-xs text-slate-200">
                            <span className="font-bold text-emerald-400">Q{s2Pair?.questionNumberA}: </span>
                            {s2Pair?.questionA.question}
                          </div>
                          <div className="text-[10px] text-amber-400 font-mono text-center font-bold">[ OR ]</div>
                          <div className="text-xs text-slate-200">
                            <span className="font-bold text-emerald-400">Q{s2Pair?.questionNumberB}: </span>
                            {s2Pair?.questionB.question}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </div>
      )}"""

# Replace the block
if start_pos != -1 and end_pos != -1:
    new_full_text = text[:start_pos] + new_tab_content + "\n\n      " + text[end_pos:]
    with open('src/pages/PreviousPapersPortal.jsx', 'w', encoding='utf-8') as f:
        f.write(new_full_text)
    print("Successfully replaced ml_predictor tab in PreviousPapersPortal.jsx!")
else:
    print("Could not find start or end positions!")
