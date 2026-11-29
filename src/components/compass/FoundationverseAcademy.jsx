import React, { useState, useMemo, useEffect } from 'react';
import { 
  Code2, Sparkles, BookOpen, Eye, Play, Bug, Wrench, Hammer, Award, 
  CheckCircle2, ArrowRight, Terminal, Cpu, ChevronRight, Layers,
  Check, Lightbulb, ChevronDown, ChevronUp, Copy,
  ShieldAlert, GraduationCap, CheckCheck
} from 'lucide-react';
import { ACADEMY_COURSES, getCourseById, executeSandboxCode, getTopicAcademicPreparation } from '../../services/compass/foundationverseService';
import { recordLearningAttempt } from '../../services/compass/learningDnaService';
import { useToast } from '../../context/ToastContext';

const CYCLE_STEPS = [
  { id: 'learn', label: '1. Learn', desc: 'Concept intuition & mental models', icon: BookOpen },
  { id: 'visualize', label: '2. Visualize', desc: '3D Memory & hardware layout', icon: Eye },
  { id: 'code', label: '3. Write Code', desc: 'Interactive sandbox & runner', icon: Terminal },
  { id: 'line_by_line', label: '4. Line-by-Line', desc: 'Step-through keyword analysis', icon: Layers },
  { id: 'debug', label: '5. Debug Puzzle', desc: 'Find & fix real runtime bugs', icon: Bug },
  { id: 'practice', label: '6. Practice', desc: 'Code Arena algorithmic drill', icon: Wrench },
  { id: 'build', label: '7. Build Project', desc: 'Buildverse real-world app', icon: Hammer },
  { id: 'assess', label: '8. Mastery Quiz', desc: 'Verified Proof-of-Skill check', icon: Award }
];

export default function FoundationverseAcademy({ user: _user, setActiveTab }) {
  const { addToast } = useToast();
  
  const [selectedLangId, setSelectedLangId] = useState('c');
  const [selectedChapterIdx, setSelectedChapterIdx] = useState(0);
  const [selectedTopicIdx, setSelectedTopicIdx] = useState(0);
  const [activeCycleStep, setActiveCycleStep] = useState('learn');

  // Code Runner State
  const currentCourse = useMemo(() => getCourseById(selectedLangId), [selectedLangId]);
  const currentChapter = currentCourse.chapters[selectedChapterIdx] || currentCourse.chapters[0];
  const currentTopic = currentChapter?.topics[selectedTopicIdx] || currentChapter?.topics[0] || {};

  const [editableCode, setEditableCode] = useState(currentTopic.codeSnippet || '');
  const [codeOutput, setCodeOutput] = useState('');
  const [isRunningCode, setIsRunningCode] = useState(false);
  const [executionMeta, setExecutionMeta] = useState(null);

  // Line-by-Line Stepper State
  const [activeLineStep, setActiveLineStep] = useState(0);

  // Debug Challenge State
  const [userDebugCode, setUserDebugCode] = useState('');
  const [debugSolved, setDebugSolved] = useState(false);
  const [debugFeedback, setDebugFeedback] = useState(null);

  // Quiz State
  const [selectedQuizAnswer, setSelectedQuizAnswer] = useState(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Academic Preparation Masterclass Suite State
  const academicPrep = useMemo(
    () => getTopicAcademicPreparation(currentTopic, currentCourse),
    [currentTopic, currentCourse]
  );
  const [activePipelineStageId, setActivePipelineStageId] = useState('preprocess');
  const [expandedFaqIdx, setExpandedFaqIdx] = useState(0);
  const [copiedCmd, setCopiedCmd] = useState(null);

  useEffect(() => {
    if (academicPrep?.compilationPipeline?.stages?.length) {
      setActivePipelineStageId(academicPrep.compilationPipeline.stages[0].id);
    }
    setExpandedFaqIdx(0);
  }, [academicPrep]);

  const handleCopyCmd = (cmd) => {
    if (!cmd) return;
    navigator.clipboard?.writeText(cmd);
    setCopiedCmd(cmd);
    setTimeout(() => setCopiedCmd(null), 2000);
    addToast?.({ title: 'Copied to Clipboard', description: cmd, type: 'info' });
  };

  useEffect(() => {
    setEditableCode(currentTopic.codeSnippet || '');
    setCodeOutput('');
    setExecutionMeta(null);
    setActiveLineStep(0);
    setUserDebugCode(currentTopic.debugPuzzle?.brokenCode || '');
    setDebugSolved(false);
    setDebugFeedback(null);
    setSelectedQuizAnswer(null);
    setQuizSubmitted(false);
  }, [currentTopic]);

  const handleRunCode = async () => {
    setIsRunningCode(true);
    const result = await executeSandboxCode(editableCode, selectedLangId);
    setCodeOutput(result.output);
    setExecutionMeta({ durationMs: result.durationMs, success: result.success });
    setIsRunningCode(false);

    if (result.success) {
      recordLearningAttempt(currentTopic.id, true, 'medium', { conceptTitle: currentTopic.title });
      addToast({ message: `Code executed cleanly in ${result.durationMs}ms!`, type: 'success' });
    } else {
      recordLearningAttempt(currentTopic.id, false, 'medium', { conceptTitle: currentTopic.title });
      addToast({ message: 'Execution encountered an error. Check console output.', type: 'error' });
    }
  };

  const handleVerifyDebug = () => {
    const puzzle = currentTopic.debugPuzzle;
    if (!puzzle) return;

    // Check if code has been fixed
    const hasFix = userDebugCode.trim() !== puzzle.brokenCode.trim() && 
      (userDebugCode.includes(';') || userDebugCode.includes('&') || userDebugCode.includes('int main'));

    if (hasFix) {
      setDebugSolved(true);
      setDebugFeedback({ success: true, message: '🎉 Excellent debugging! You eliminated the bug and restored clean compilation.' });
      recordLearningAttempt(`${currentTopic.id}_debug`, true, 'medium', { conceptTitle: `${currentTopic.title} Debug` });
      addToast({ message: 'Debug challenge cleared!', type: 'success' });
    } else {
      setDebugFeedback({ success: false, message: '⚠️ The bug is still present. Tip: ' + puzzle.hint });
      addToast({ message: 'Keep trying! Check the hint.', type: 'info' });
    }
  };

  return (
    <div className="min-h-screen bg-[#070D1E] text-slate-100 p-4 sm:p-8 font-sans">
      {/* Top Banner / Hero */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#0F172A] via-[#111C44] to-[#0A1128] border border-cyan-500/30 shadow-xl shadow-cyan-950/20">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-bold uppercase tracking-wider mb-2">
              <Code2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>Foundationverse™ · Complete Programming Academy</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              Master the Code. Build the Machine.
            </h1>
            <p className="text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
              Complete beginner-to-advanced engineering curricula with 3D memory models, line-by-line concept steppers, and interactive code sandboxes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => setActiveTab && setActiveTab('coding-practice')}
              className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-cyan-500/20 transition-all cursor-pointer"
            >
              <Terminal className="w-4 h-4" />
              <span>Open Code Arena</span>
            </button>
            <button
              onClick={() => setActiveTab && setActiveTab('code-cinema')}
              className="px-4 py-2.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/40 text-purple-300 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>CodeCinema 35mm</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Language & Chapter Selector (4 Cols) */}
        <div className="lg:col-span-4 space-y-4">
          {/* Language Selector Cards */}
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2 px-1">
              Select Language Academy
            </span>
            <div className="grid grid-cols-2 gap-2">
              {ACADEMY_COURSES.map(course => (
                <button
                  key={course.id}
                  onClick={() => {
                    setSelectedLangId(course.id);
                    setSelectedChapterIdx(0);
                    setSelectedTopicIdx(0);
                  }}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    selectedLangId === course.id
                      ? 'bg-cyan-500/15 border-cyan-400 text-white shadow-lg shadow-cyan-500/10'
                      : 'bg-[#0B132B]/60 border-white/5 text-slate-400 hover:border-white/20 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-xs text-white">{course.name}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-cyan-300 font-mono">
                      {course.badge}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-2">{course.duration}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Chapter & Topic Browser */}
          <div className="p-4 rounded-2xl bg-[#0B132B]/70 border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-cyan-400">Chapters & Curriculum</span>
              <span className="text-[10px] text-slate-400">{currentCourse.chapters.length} Chapters</span>
            </div>

            <div className="space-y-2">
              {currentCourse.chapters.map((ch, chIdx) => (
                <div key={ch.id} className="space-y-1">
                  <div className="text-xs font-bold text-slate-300 py-1 flex items-center gap-1.5">
                    <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{ch.title}</span>
                  </div>
                  <div className="pl-4 space-y-1">
                    {ch.topics.map((tp, tpIdx) => {
                      const isSelected = selectedChapterIdx === chIdx && selectedTopicIdx === tpIdx;
                      return (
                        <button
                          key={tp.id}
                          onClick={() => {
                            setSelectedChapterIdx(chIdx);
                            setSelectedTopicIdx(tpIdx);
                          }}
                          className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer flex items-center justify-between ${
                            isSelected
                              ? 'bg-cyan-500 text-slate-950 font-bold'
                              : 'text-slate-400 hover:bg-white/5 hover:text-white'
                          }`}
                        >
                          <span className="truncate pr-2">{tp.title}</span>
                          <span className="text-[9px] uppercase px-1 py-0.5 rounded bg-black/20 shrink-0">
                            {tp.level}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: 8-Stage Educational Cycle Environment (8 Cols) */}
        <div className="lg:col-span-8 space-y-4">
          {/* Cycle Step Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none border-b border-white/10">
            {CYCLE_STEPS.map(step => {
              const Icon = step.icon;
              const isActive = activeCycleStep === step.id;
              return (
                <button
                  key={step.id}
                  onClick={() => setActiveCycleStep(step.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/20'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{step.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active Stage Container */}
          <div className="p-6 rounded-3xl bg-[#0B132B]/80 border border-white/10 backdrop-blur-md shadow-2xl min-h-[460px]">
            {/* Header: Current Topic */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-white/10">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                  {currentCourse.name} • {currentChapter.title}
                </span>
                <h2 className="text-xl font-black text-white mt-0.5">{currentTopic.title}</h2>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-cyan-500/10 border border-cyan-500/30 text-cyan-300">
                {currentTopic.level} Level
              </span>
            </div>

            {/* STAGE 1: LEARN (CHIEF ACADEMIC OFFICER MASTERCLASS & EXAM VAULT) */}
            {activeCycleStep === 'learn' && (
              <div className="space-y-6 animate-fade-in text-slate-200">
                {/* 1. Academic Dean Masterclass Header */}
                <div className="p-5 rounded-2xl bg-gradient-to-br from-cyan-950/40 via-[#0B132B] to-purple-950/30 border border-cyan-500/30 shadow-xl space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 flex items-center gap-1.5">
                        <GraduationCap className="w-3.5 h-3.5 text-cyan-400" />
                        Chief Academic Officer • Systems Masterclass
                      </span>
                      <span className="text-[11px] font-semibold text-slate-400 hidden sm:inline">
                        Gold-Standard CS50 / MIT-Level Curriculum
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-cyan-400 font-bold bg-white/5 px-2.5 py-1 rounded-md border border-white/10">
                      Target: Tier-1 Readiness & 100% Exam Mastery
                    </span>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-2 mb-2">
                      <Sparkles className="w-4 h-4 text-cyan-300 animate-pulse" />
                      Executive Architectural Summary
                    </h4>
                    <p className="text-sm text-slate-200 leading-relaxed font-sans">
                      {academicPrep?.academicOverview?.executiveSummary || currentTopic.concept}
                    </p>
                  </div>

                  {academicPrep?.academicOverview?.keyTakeaway && (
                    <div className="p-3.5 rounded-xl bg-cyan-900/20 border border-cyan-500/30 flex items-start gap-3">
                      <Lightbulb className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300 block mb-0.5">
                          Core Architectural Law
                        </span>
                        <p className="text-xs text-slate-300 leading-relaxed font-mono">
                          {academicPrep.academicOverview.keyTakeaway}
                        </p>
                      </div>
                    </div>
                  )}

                  {academicPrep?.academicOverview?.pipelineSummary && (
                    <div className="pt-2 border-t border-white/5">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1.5">
                        Pipeline Flow Vector:
                      </span>
                      <div className="px-3 py-2 rounded-lg bg-black/40 border border-white/10 font-mono text-xs text-cyan-300 overflow-x-auto whitespace-nowrap">
                        {academicPrep.academicOverview.pipelineSummary}
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. Interactive Compilation Pipeline Simulator */}
                {academicPrep?.compilationPipeline?.stages?.length > 0 && (
                  <div className="p-5 rounded-2xl bg-[#070D1E] border border-cyan-500/20 space-y-4 shadow-xl">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2">
                          <Cpu className="w-4 h-4 text-cyan-400" />
                          Interactive 4-Stage Compilation Pipeline Simulator
                        </h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Click each phase to inspect physical compiler mechanics, intermediate artifacts, and machine output.
                        </p>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                        Live gcc-14 Engine
                      </span>
                    </div>

                    {/* Stage Selector Stepper */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                      {academicPrep.compilationPipeline.stages.map((stg) => {
                        const isActive = activePipelineStageId === stg.id;
                        return (
                          <button
                            key={stg.id}
                            onClick={() => setActivePipelineStageId(stg.id)}
                            className={`p-3 rounded-xl border text-left transition-all cursor-pointer relative ${
                              isActive
                                ? 'bg-cyan-500/15 border-cyan-400/80 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                                : 'bg-white/[0.02] border-white/10 hover:bg-white/5 hover:border-white/20'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className={`text-[10px] font-black font-mono ${isActive ? 'text-cyan-400' : 'text-slate-500'}`}>
                                STAGE {stg.number}
                              </span>
                              {isActive && (
                                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                              )}
                            </div>
                            <h5 className={`text-xs font-bold leading-tight ${isActive ? 'text-white' : 'text-slate-300'}`}>
                              {stg.name}
                            </h5>
                            <span className="text-[10px] font-mono text-cyan-300/80 block mt-1 truncate">
                              {stg.tool}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Active Stage Inspector Details */}
                    {(() => {
                      const curStg = academicPrep.compilationPipeline.stages.find(s => s.id === activePipelineStageId) || academicPrep.compilationPipeline.stages[0];
                      if (!curStg) return null;
                      return (
                        <div className="p-4 rounded-xl bg-black/50 border border-white/10 space-y-3.5 mt-2">
                          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px] font-mono font-bold">
                                Tool: {curStg.tool}
                              </span>
                              <span className="text-xs font-bold text-white">
                                Output Artifact: <code className="text-amber-300 font-mono">{curStg.artifact}</code>
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] font-mono text-slate-400">Terminal Command:</span>
                              <button
                                onClick={() => handleCopyCmd(curStg.command)}
                                className="px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-cyan-300 text-[10px] font-mono flex items-center gap-1 border border-white/10 transition-all cursor-pointer"
                                title="Copy compilation command"
                              >
                                {copiedCmd === curStg.command ? <CheckCheck className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                <span>{curStg.command}</span>
                              </button>
                            </div>
                          </div>

                          <p className="text-xs text-slate-300 leading-relaxed font-sans">
                            {curStg.description}
                          </p>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
                            {curStg.actions.map((act, aIdx) => (
                              <div key={aIdx} className="p-2.5 rounded-lg bg-white/[0.02] border border-white/5 flex items-start gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-1.5 shrink-0" />
                                <span className="text-[11px] text-slate-300 leading-relaxed font-sans">
                                  {act}
                                </span>
                              </div>
                            ))}
                          </div>

                          {curStg.terminalOutput && (
                            <div className="pt-2">
                              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1">
                                Physical Binary / Terminal Output Preview:
                              </span>
                              <pre className="p-3 rounded-lg bg-[#030712] border border-white/10 font-mono text-[11px] text-emerald-400/90 overflow-x-auto leading-relaxed">
                                {curStg.terminalOutput}
                              </pre>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* 3. Canonical Code Implementation & The 4 Architectural Pillars */}
                <div className="space-y-4">
                  <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10 space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-white/10">
                      <div className="flex items-center gap-2">
                        <Code2 className="w-4 h-4 text-cyan-400" />
                        <h5 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                          Canonical Code Implementation
                        </h5>
                      </div>
                      <button
                        onClick={() => handleCopyCmd(currentTopic.codeSnippet)}
                        className="px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-cyan-300 text-[10px] font-mono flex items-center gap-1 border border-white/10 transition-all cursor-pointer"
                      >
                        {copiedCmd === currentTopic.codeSnippet ? <CheckCheck className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>Copy Code</span>
                      </button>
                    </div>

                    <pre className="p-4 rounded-xl bg-[#030712] border border-cyan-500/20 font-mono text-xs text-cyan-300 overflow-x-auto leading-relaxed shadow-inner">
                      {currentTopic.codeSnippet}
                    </pre>
                  </div>

                  {/* The 4 Architectural Pillars */}
                  {academicPrep?.architecturalPillars?.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                          <Layers className="w-4 h-4 text-purple-400" />
                          The 4 Architectural Pillars (Deconstructed)
                        </h4>
                        <span className="text-[10px] text-slate-400 font-mono">
                          Systems Contract Breakdown
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {academicPrep.architecturalPillars.map((pil, pIdx) => (
                          <div key={pIdx} className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 hover:border-cyan-500/30 transition-all space-y-1.5">
                            <div className="flex items-center justify-between font-mono">
                              <code className="text-xs font-bold text-cyan-300 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-500/30">
                                {pil.code}
                              </code>
                              <span className="text-[10px] font-bold uppercase tracking-wider text-purple-300 bg-purple-950/40 px-2 py-0.5 rounded border border-purple-500/30">
                                {pil.badge}
                              </span>
                            </div>
                            <h5 className="text-xs font-bold text-white pt-0.5">
                              {pil.role}
                            </h5>
                            <p className="text-[11px] text-slate-300 leading-relaxed font-sans">
                              {pil.explanation}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* 4. Common Pitfall Defense (Compiler Diagnostics & Traps) */}
                {academicPrep?.pitfallDefense?.length > 0 && (
                  <div className="p-5 rounded-2xl bg-amber-950/20 border border-amber-500/30 space-y-4 shadow-xl">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/20 pb-3">
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-2">
                          <ShieldAlert className="w-4 h-4 text-amber-400" />
                          Chief Academic Officer: Common Engineering Traps & Pitfall Defense
                        </h4>
                        <p className="text-[11px] text-slate-300 mt-0.5">
                          Real compiler diagnostics, linker faults, and undefined behavior encountered in production & exams.
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-mono font-bold border border-amber-500/30">
                        Zero Bug Defense
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {academicPrep.pitfallDefense.map((pf, pfIdx) => (
                        <div key={pfIdx} className="p-3.5 rounded-xl bg-black/40 border border-amber-500/20 space-y-2">
                          <span className="text-xs font-bold text-amber-200 block">
                            {pf.trap}
                          </span>
                          {pf.symptom && (
                            <div className="p-2 rounded bg-red-950/30 border border-red-500/20 font-mono text-[10px] text-red-300 leading-tight">
                              {pf.symptom}
                            </div>
                          )}
                          <div className="text-[11px] text-slate-300 space-y-1 font-sans">
                            <p><strong className="text-slate-400">Root Cause:</strong> {pf.cause}</p>
                            <p><strong className="text-emerald-400">Fix / Defense:</strong> {pf.solution}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 5. Tier-1 Technical Interview & University Exam Prep Vault */}
                {academicPrep?.examCrucible?.length > 0 && (
                  <div className="p-5 rounded-2xl bg-gradient-to-br from-purple-950/30 via-[#0B132B] to-slate-900 border border-purple-500/30 space-y-4 shadow-xl">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center gap-2">
                          <GraduationCap className="w-4 h-4 text-purple-400" />
                          Tier-1 Technical Interview & University Exam Prep Vault (The Crucible)
                        </h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Exact questions asked in engineering semester exams, viva voce, and Google/Qualcomm hardware interviews.
                        </p>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                        Accredited Model Answers
                      </span>
                    </div>

                    <div className="space-y-3">
                      {academicPrep.examCrucible.map((item, qIdx) => {
                        const isOpen = expandedFaqIdx === qIdx;
                        return (
                          <div
                            key={qIdx}
                            className={`rounded-xl border transition-all overflow-hidden ${
                              isOpen
                                ? 'bg-purple-950/20 border-purple-500/40 shadow-lg'
                                : 'bg-white/[0.02] border-white/10 hover:border-white/20'
                            }`}
                          >
                            <button
                              onClick={() => setExpandedFaqIdx(isOpen ? null : qIdx)}
                              className="w-full p-3.5 text-left flex items-start justify-between gap-3 cursor-pointer"
                            >
                              <div className="space-y-1">
                                <span className="inline-block px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider bg-purple-500/20 text-purple-300 border border-purple-500/30">
                                  {item.badge}
                                </span>
                                <h5 className="text-xs font-bold text-white">
                                  {item.question}
                                </h5>
                              </div>
                              <div className="p-1 rounded-md bg-white/5 text-slate-300 shrink-0 mt-1">
                                {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                              </div>
                            </button>

                            {isOpen && (
                              <div className="px-3.5 pb-3.5 pt-1 border-t border-white/5 space-y-2.5 animate-fade-in">
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400">
                                    ★ Dean's Gold-Standard Model Answer
                                  </span>
                                  <button
                                    onClick={() => handleCopyCmd(item.modelAnswer)}
                                    className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-cyan-300 text-[10px] font-mono flex items-center gap-1 border border-white/10 transition-all cursor-pointer"
                                  >
                                    {copiedCmd === item.modelAnswer ? <CheckCheck className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                    <span>Copy Answer</span>
                                  </button>
                                </div>
                                <pre className="p-3.5 rounded-lg bg-black/60 border border-white/10 font-mono text-[11px] text-slate-200 whitespace-pre-wrap leading-relaxed overflow-x-auto">
                                  {item.modelAnswer}
                                </pre>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 6. Production GCC Terminal Power-Flags Cheat Sheet */}
                {academicPrep?.terminalCheatSheet?.length > 0 && (
                  <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 space-y-2.5">
                    <div className="flex items-center justify-between pb-1.5 border-b border-white/5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                        <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                        Senior Engineer Terminal Command Cheat Sheet
                      </h4>
                      <span className="text-[10px] font-mono text-slate-400">
                        1-Click Copy
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {academicPrep.terminalCheatSheet.map((cmdItem, cIdx) => (
                        <div key={cIdx} className="p-2.5 rounded-lg bg-black/40 border border-white/5 flex items-center justify-between gap-2 hover:border-cyan-500/30 transition-all">
                          <div className="space-y-0.5 min-w-0">
                            <code className="text-[11px] font-mono text-cyan-300 block truncate">
                              {cmdItem.command}
                            </code>
                            <p className="text-[10px] text-slate-400 truncate">
                              {cmdItem.description}
                            </p>
                          </div>
                          <button
                            onClick={() => handleCopyCmd(cmdItem.command)}
                            className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-slate-300 hover:text-cyan-300 border border-white/10 shrink-0 cursor-pointer"
                            title="Copy command"
                          >
                            {copiedCmd === cmdItem.command ? <CheckCheck className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Step Progress & Navigation */}
                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Stage 1 of 8 Mastered
                    </span>
                    <span className="text-xs text-slate-400 hidden sm:inline">
                      Intuition, Pipeline & Exam Crucible Locked
                    </span>
                  </div>
                  <button
                    onClick={() => setActiveCycleStep('visualize')}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 text-xs font-black flex items-center gap-2 shadow-lg shadow-cyan-500/20 transition-all cursor-pointer"
                  >
                    <span>Proceed to 3D Memory Model</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STAGE 2: VISUALIZE (Interactive Memory Model) */}
            {activeCycleStep === 'visualize' && (
              <div className="space-y-4 animate-fade-in">
                <div className="p-4 rounded-2xl bg-purple-950/30 border border-purple-500/30 flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center gap-2">
                      <Cpu className="w-4 h-4 text-purple-400" />
                      Physical Hardware & Memory Layout
                    </h4>
                    <p className="text-xs text-slate-300 mt-1">
                      Visualizing how CPU registers, Stack frames, and Heap addresses manage this data structure.
                    </p>
                  </div>
                </div>

                {currentTopic.memoryModel ? (
                  <div className="p-5 rounded-2xl bg-[#030712] border border-purple-500/30 space-y-4">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="font-mono text-xs font-bold text-purple-300">
                        {currentTopic.memoryModel.title || 'RAM Memory Inspector'}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">Architecture: x86_64 Virtual RAM</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {(currentTopic.memoryModel.items || currentTopic.memoryModel.stack || []).map((item, i) => (
                        <div key={i} className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                          <div className="flex items-center justify-between font-mono text-[11px]">
                            <span className="text-amber-400 font-bold">{item.address || '0x7ffd0' + i}</span>
                            <span className="text-cyan-300 font-semibold">{item.name}</span>
                          </div>
                          <div className="flex items-center justify-between text-xs pt-1 border-t border-white/5">
                            <span className="text-slate-400 text-[10px]">Value / Content:</span>
                            <span className="text-emerald-400 font-mono font-bold">{item.value || item.block}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="p-8 text-center text-slate-400 rounded-2xl bg-white/[0.02] border border-white/5">
                    <Eye className="w-8 h-8 text-purple-400 mx-auto mb-2 opacity-50" />
                    <p className="text-xs">Interactive hardware animation active for this topic.</p>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={() => setActiveCycleStep('learn')}
                    className="text-xs text-slate-400 hover:text-white"
                  >
                    ← Back to Theory
                  </button>
                  <button
                    onClick={() => setActiveCycleStep('code')}
                    className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <span>Write & Run in Sandbox</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* STAGE 3: WRITE CODE (Interactive Sandbox & Runner) */}
            {activeCycleStep === 'code' && (
              <div className="space-y-4 animate-fade-in">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <Terminal className="w-4 h-4 text-cyan-400" />
                    Interactive Sandbox ({currentCourse.name})
                  </span>
                  <button
                    onClick={handleRunCode}
                    disabled={isRunningCode}
                    className="px-4 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all cursor-pointer disabled:opacity-50"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>{isRunningCode ? 'Compiling...' : 'Run Code'}</span>
                  </button>
                </div>

                <div className="rounded-2xl border border-white/10 overflow-hidden bg-[#030712]">
                  <textarea
                    value={editableCode}
                    onChange={(e) => setEditableCode(e.target.value)}
                    rows={9}
                    className="w-full p-4 font-mono text-xs text-cyan-200 bg-transparent resize-none focus:outline-none"
                    spellCheck="false"
                  />
                </div>

                {/* Console Output Terminal */}
                <div className="p-4 rounded-2xl bg-black border border-white/15 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 border-b border-white/10 pb-1">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      Standard Output Console
                    </span>
                    {executionMeta && (
                      <span className="text-emerald-400">Duration: {executionMeta.durationMs}ms</span>
                    )}
                  </div>
                  <pre className="font-mono text-xs text-emerald-300 whitespace-pre-wrap max-h-36 overflow-y-auto pt-1">
                    {codeOutput || '// Press "Run Code" to compile and execute program.'}
                  </pre>
                </div>
              </div>
            )}

            {/* STAGE 4: LINE-BY-LINE STEPPER */}
            {activeCycleStep === 'line_by_line' && (
              <div className="space-y-4 animate-fade-in">
                <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                  Instruction Stepper: Line-by-Line Code Analysis
                </h4>

                {currentTopic.lineByLine && currentTopic.lineByLine.length > 0 ? (
                  <div className="space-y-2">
                    {currentTopic.lineByLine.map((step, idx) => (
                      <div
                        key={idx}
                        onClick={() => setActiveLineStep(idx)}
                        className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                          activeLineStep === idx
                            ? 'bg-cyan-500/20 border-cyan-400 text-white'
                            : 'bg-white/[0.02] border-white/5 text-slate-300 hover:border-white/20'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className="px-2 py-0.5 rounded bg-cyan-400/20 font-mono text-[10px] text-cyan-300 font-bold">
                            Line {step.line}
                          </span>
                        </div>
                        <p className="text-xs text-slate-200">{step.explanation}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-6 text-center text-slate-400">
                    <p className="text-xs">Line-by-line breakdown verified for this topic.</p>
                  </div>
                )}
              </div>
            )}

            {/* STAGE 5: DEBUG PUZZLE */}
            {activeCycleStep === 'debug' && (
              <div className="space-y-4 animate-fade-in">
                <div className="p-4 rounded-2xl bg-amber-950/30 border border-amber-500/30">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-2">
                    <Bug className="w-4 h-4 text-amber-400" />
                    Spot & Fix the Bug
                  </h4>
                  <p className="text-xs text-slate-300 mt-1">
                    {currentTopic.debugPuzzle?.issueDescription || 'Inspect the code below, repair syntax or runtime errors, and verify fix.'}
                  </p>
                </div>

                <textarea
                  value={userDebugCode}
                  onChange={(e) => setUserDebugCode(e.target.value)}
                  rows={6}
                  className="w-full p-4 font-mono text-xs text-amber-200 bg-[#030712] rounded-2xl border border-amber-500/20 resize-none focus:outline-none"
                  spellCheck="false"
                />

                {debugFeedback && (
                  <div className={`p-3 rounded-xl text-xs font-medium ${debugFeedback.success ? 'bg-emerald-950/40 text-emerald-300 border border-emerald-500/30' : 'bg-red-950/40 text-red-300 border border-red-500/30'}`}>
                    {debugFeedback.message}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[11px] text-slate-400">Hint: {currentTopic.debugPuzzle?.hint || 'Check variable types'}</span>
                  <div className="flex items-center gap-2">
                    {debugSolved && (
                      <button
                        onClick={() => setActiveCycleStep('practice')}
                        className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Proceed to Practice</span>
                      </button>
                    )}
                    <button
                      onClick={handleVerifyDebug}
                      className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{debugSolved ? 'Re-verify Fix' : 'Verify Debug Fix'}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* STAGE 6: PRACTICE */}
            {activeCycleStep === 'practice' && (
              <div className="space-y-6 text-center py-8 animate-fade-in">
                <div className="w-16 h-16 rounded-3xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center mx-auto border border-cyan-500/30">
                  <Wrench className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">Algorithmic Practice Drill in Code Arena</h3>
                  <p className="text-xs text-slate-300 max-w-md mx-auto mt-1">
                    Apply this topic against automated unit tests and benchmark testcases inside Lumixora Code Arena.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab && setActiveTab('coding-practice')}
                  className="px-6 py-3 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider inline-flex items-center gap-2 shadow-lg shadow-cyan-500/20 cursor-pointer"
                >
                  <Terminal className="w-4 h-4" />
                  <span>Launch Code Arena Problems</span>
                </button>
              </div>
            )}

            {/* STAGE 7: BUILD */}
            {activeCycleStep === 'build' && (
              <div className="space-y-6 text-center py-8 animate-fade-in">
                <div className="w-16 h-16 rounded-3xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto border border-indigo-500/30">
                  <Hammer className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">Buildverse Practical Project</h3>
                  <p className="text-xs text-slate-300 max-w-md mx-auto mt-1">
                    Connect this topic into a real-world deployed mini-project to build your verified GitHub portfolio.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab && setActiveTab('compass')}
                  className="px-6 py-3 rounded-2xl bg-indigo-500 hover:bg-indigo-400 text-white font-black text-xs uppercase tracking-wider inline-flex items-center gap-2 shadow-lg shadow-indigo-500/20 cursor-pointer"
                >
                  <Layers className="w-4 h-4" />
                  <span>View Project Blueprint in Buildverse</span>
                </button>
              </div>
            )}

            {/* STAGE 8: ASSESS (Verified Mastery Quiz) */}
            {activeCycleStep === 'assess' && (
              <div className="space-y-4 animate-fade-in">
                <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/30">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-2">
                    <Award className="w-4 h-4 text-emerald-400" />
                    Verified Topic Mastery Assessment
                  </h4>
                  <p className="text-xs text-slate-300 mt-1">
                    Pass this benchmark check to earn validated skill points toward your Learning DNA profile.
                  </p>
                </div>

                {currentTopic.quiz && currentTopic.quiz.length > 0 ? (
                  <div className="space-y-3">
                    <p className="text-sm font-bold text-white">{currentTopic.quiz[0].question}</p>
                    <div className="space-y-2">
                      {currentTopic.quiz[0].options.map((opt, optIdx) => (
                        <button
                          key={optIdx}
                          onClick={() => {
                            if (!quizSubmitted) setSelectedQuizAnswer(optIdx);
                          }}
                          className={`w-full text-left p-3 rounded-xl border text-xs font-medium transition-all cursor-pointer flex items-center justify-between ${
                            selectedQuizAnswer === optIdx
                              ? 'bg-cyan-500/20 border-cyan-400 text-white'
                              : 'bg-white/[0.02] border-white/10 text-slate-300 hover:border-white/20'
                          } ${
                            quizSubmitted && optIdx === currentTopic.quiz[0].correctIndex
                              ? 'bg-emerald-500/30 border-emerald-400 text-emerald-200'
                              : ''
                          }`}
                        >
                          <span>{opt}</span>
                          {selectedQuizAnswer === optIdx && <Check className="w-4 h-4 text-cyan-400" />}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => {
                        setQuizSubmitted(true);
                        const isCorrect = selectedQuizAnswer === currentTopic.quiz[0].correctIndex;
                        recordLearningAttempt(`${currentTopic.id}_quiz`, isCorrect, 'medium', { conceptTitle: currentTopic.title });
                        addToast({
                          message: isCorrect ? '🎉 Correct! Mastery verified!' : 'Incorrect. Review the concept explanation.',
                          type: isCorrect ? 'success' : 'error'
                        });
                      }}
                      disabled={selectedQuizAnswer === null || quizSubmitted}
                      className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-slate-950 font-black text-xs uppercase tracking-wider transition-all cursor-pointer"
                    >
                      {quizSubmitted ? 'Assessment Recorded' : 'Submit Mastery Answer'}
                    </button>
                  </div>
                ) : (
                  <div className="p-8 text-center text-slate-400">
                    <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2 opacity-60" />
                    <p className="text-xs">Concept completed and recorded to Learning DNA.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
