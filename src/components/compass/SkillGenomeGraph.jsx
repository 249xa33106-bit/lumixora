import React, { useState, useMemo } from 'react';
import { 
  GitFork, Sparkles, CheckCircle2, Clock, ArrowRight, ShieldCheck, 
  Layers, Search, Code2, Terminal, Lock, BookOpen, AlertCircle, Zap,
  ChevronRight
} from 'lucide-react';
import { SKILL_GENOME, getStoredSkillMastery, updateStoredSkillMastery } from '../../services/compassEvolutionEngine';
import { getDiagnosticAssessment, recordLearningAttempt } from '../../services/compass/learningDnaService';
import { useToast } from '../../context/ToastContext';

// 6 Progressive Verification States as specified in Master Architecture
const STATUS_META = {
  not_started: { label: 'Not Started', color: 'text-slate-400 bg-slate-800/40 border-slate-700/50', icon: Lock },
  learning: { label: 'Learning', color: 'text-amber-300 bg-amber-500/15 border-amber-500/30', icon: Clock },
  practicing: { label: 'Practicing', color: 'text-blue-300 bg-blue-500/15 border-blue-500/30', icon: Terminal },
  proficient: { label: 'Proficient', color: 'text-purple-300 bg-purple-500/15 border-purple-500/30', icon: Sparkles },
  mastered: { label: 'Mastered', color: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30', icon: CheckCircle2 },
  industry_validated: { label: 'Industry Validated', color: 'text-cyan-300 bg-cyan-500/20 border-cyan-400/50', icon: ShieldCheck }
};

export default function SkillGenomeGraph({ setActiveTab }) {
  const { addToast } = useToast();
  const [skillMastery, setSkillMastery] = useState(() => getStoredSkillMastery());
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSkillId, setSelectedSkillId] = useState('python_core');
  
  // Diagnostic Modal State
  const [isDiagnosticOpen, setIsDiagnosticOpen] = useState(false);
  const [diagnosticData, setDiagnosticData] = useState(null);
  const [diagnosticAnswer, setDiagnosticAnswer] = useState(null);
  const [diagnosticResult, setDiagnosticResult] = useState(null);

  const categories = ['all', 'Languages', 'Algorithms & Systems', 'Web & Cloud', 'AI & Machine Learning'];

  // Enriched skill list with normalized 6-tier status
  const enrichedSkills = useMemo(() => {
    return SKILL_GENOME.map(skill => {
      let status = skillMastery[skill.id] || 'not_started';
      // Normalize legacy states
      if (status === 'mastered') status = 'mastered';
      else if (status === 'learning') status = 'learning';
      else if (status === 'upcoming') status = 'not_started';

      return {
        ...skill,
        status
      };
    });
  }, [skillMastery]);

  const filteredSkills = useMemo(() => {
    return enrichedSkills.filter(skill => {
      const matchCat = selectedCategory === 'all' || skill.category === selectedCategory;
      const matchStatus = selectedStatus === 'all' || skill.status === selectedStatus;
      const matchSearch = skill.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        skill.description?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchStatus && matchSearch;
    });
  }, [enrichedSkills, selectedCategory, selectedStatus, searchQuery]);

  const activeSkill = useMemo(() => {
    return enrichedSkills.find(s => s.id === selectedSkillId) || enrichedSkills[0];
  }, [enrichedSkills, selectedSkillId]);

  // Downstream skills that depend on this skill
  const dependentSkills = useMemo(() => {
    if (!activeSkill) return [];
    return enrichedSkills.filter(s => s.prerequisites && s.prerequisites.includes(activeSkill.id));
  }, [enrichedSkills, activeSkill]);

  const handleUpdateStatus = (newStatus) => {
    updateStoredSkillMastery(activeSkill.id, newStatus);
    setSkillMastery(getStoredSkillMastery());
    addToast({
      message: `Skill status updated to "${STATUS_META[newStatus]?.label || newStatus}"`,
      type: 'success'
    });
  };

  const handleStartDiagnostic = () => {
    const diag = getDiagnosticAssessment(activeSkill.id);
    setDiagnosticData(diag);
    setDiagnosticAnswer(null);
    setDiagnosticResult(null);
    setIsDiagnosticOpen(true);
  };

  const handleCompleteDiagnostic = () => {
    if (diagnosticAnswer === null) return;
    const q = diagnosticData.questions[0];
    const isCorrect = diagnosticAnswer === q.correctIndex;

    setDiagnosticResult({
      success: isCorrect,
      message: isCorrect 
        ? '🏆 Mastery verified! You demonstrated senior understanding and advanced straight to Industry Validated.'
        : 'Prerequisite gaps detected. We recommend completing the Foundationverse chapter.'
    });

    if (isCorrect) {
      handleUpdateStatus('industry_validated');
      recordLearningAttempt(activeSkill.id, true, 'diagnostic', { conceptTitle: activeSkill.name });
    }
  };

  return (
    <div className="min-h-screen bg-[#070D1E] text-slate-100 p-4 sm:p-8 font-sans">
      {/* Top Header */}
      <div className="max-w-7xl mx-auto mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-[#0F172A] via-[#101A38] to-[#0A1128] border border-cyan-500/30 shadow-xl shadow-cyan-950/20">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-bold uppercase tracking-wider mb-2">
              <GitFork className="w-3.5 h-3.5 text-cyan-400" />
              <span>Skill Genome™ 2.0 · Competency Universe</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              Interactive Skill Dependency Matrix
            </h1>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Every skill node connects prerequisites, practical projects, and downstream professional unlocks. Progress from <strong>Not Started</strong> to <strong>Industry Validated</strong> based on real code evidence.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab && setActiveTab('foundationverse')}
              className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-lg shadow-cyan-500/20 cursor-pointer"
            >
              <Code2 className="w-4 h-4" />
              <span>Foundationverse</span>
            </button>
            <button
              onClick={() => setActiveTab && setActiveTab('compass')}
              className="px-4 py-2.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/40 text-purple-300 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Layers className="w-4 h-4" />
              <span>Mission Control</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="max-w-7xl mx-auto mb-6 flex flex-col gap-3 bg-[#0B132B]/60 p-4 rounded-2xl border border-white/10">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Categories */}
          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                    : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                }`}
              >
                {cat === 'all' ? 'All Domains' : cat}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search competencies, tools..."
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-[#030712] border border-white/10 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        {/* Status Filters */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-white/5">
          <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 mr-1">Status:</span>
          <button
            onClick={() => setSelectedStatus('all')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
              selectedStatus === 'all'
                ? 'bg-white/20 text-white border border-white/30'
                : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            All States
          </button>
          {Object.keys(STATUS_META).map(key => {
            const meta = STATUS_META[key];
            const isSel = selectedStatus === key;
            return (
              <button
                key={key}
                onClick={() => setSelectedStatus(key)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer border ${
                  isSel
                    ? meta.color + ' ring-1 ring-cyan-400/50'
                    : 'border-transparent text-slate-400 hover:text-slate-200 bg-white/5'
                }`}
              >
                {meta.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Graph Matrix & Active Node Inspector */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Skill Nodes Matrix (7 Cols) */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {filteredSkills.length} Verified Competencies
            </span>
            <div className="flex items-center gap-2 text-[11px] text-slate-400">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400" /> Mastered</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-cyan-400" /> Validated</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[750px] overflow-y-auto pr-1 scrollbar-thin">
            {filteredSkills.map(skill => {
              const meta = STATUS_META[skill.status] || STATUS_META.not_started;
              const Icon = meta.icon;
              const isSelected = activeSkill.id === skill.id;

              return (
                <div
                  key={skill.id}
                  onClick={() => setSelectedSkillId(skill.id)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                    isSelected
                      ? 'bg-cyan-500/15 border-cyan-400 shadow-lg shadow-cyan-500/15 scale-[1.01]'
                      : 'bg-[#0B132B]/70 border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-mono uppercase text-slate-400 block">{skill.category}</span>
                      <h4 className="text-sm font-black text-white mt-0.5">{skill.name}</h4>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1 ${meta.color}`}>
                      <Icon className="w-2.5 h-2.5" />
                      <span>{meta.label}</span>
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                    {skill.description}
                  </p>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-white/5">
                    <span>{skill.estimatedHours || 20} Hours</span>
                    <span className="text-cyan-400 font-bold flex items-center gap-1">
                      Inspect DNA <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Node Inspector & Prerequisite Dependency Tree (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 rounded-3xl bg-[#0B132B]/90 border border-cyan-500/30 backdrop-blur-md shadow-2xl space-y-5 sticky top-8">
            {/* Inspector Header */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-mono">
                  {activeSkill.category}
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border flex items-center gap-1 ${STATUS_META[activeSkill.status]?.color}`}>
                  {STATUS_META[activeSkill.status]?.label}
                </span>
              </div>
              <h2 className="text-2xl font-black text-white">{activeSkill.name}</h2>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">{activeSkill.description}</p>
            </div>

            {/* Quick Status Adjuster (6-tier) */}
            <div className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Update Competency Stage
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {Object.keys(STATUS_META).map(key => (
                  <button
                    key={key}
                    onClick={() => handleUpdateStatus(key)}
                    className={`px-2 py-1.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer truncate ${
                      activeSkill.status === key
                        ? 'bg-cyan-500 text-slate-950 shadow-sm'
                        : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {STATUS_META[key].label}
                  </button>
                ))}
              </div>
            </div>

            {/* Prerequisite Chain */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" />
                Required Prerequisites
              </span>
              {activeSkill.prerequisites && activeSkill.prerequisites.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {activeSkill.prerequisites.map(prereqId => (
                    <button
                      key={prereqId}
                      onClick={() => setSelectedSkillId(prereqId)}
                      className="px-2.5 py-1 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono font-medium hover:bg-amber-500/20 cursor-pointer flex items-center gap-1"
                    >
                      <span>{prereqId}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  ))}
                </div>
              ) : (
                <span className="text-xs text-slate-400 italic">Foundational Node (Zero prerequisites needed)</span>
              )}
            </div>

            {/* Downstream Unlocked Skills */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" />
                Unlocks Downstream Technologies
              </span>
              {dependentSkills.length > 0 ? (
                <div className="space-y-1.5">
                  {dependentSkills.map(dep => (
                    <div
                      key={dep.id}
                      onClick={() => setSelectedSkillId(dep.id)}
                      className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-medium text-slate-200 hover:border-cyan-400 cursor-pointer flex items-center justify-between"
                    >
                      <span>{dep.name}</span>
                      <span className="text-[10px] text-cyan-400 font-bold">{dep.category}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <span className="text-xs text-slate-400 italic">Terminal Specialization Node</span>
              )}
            </div>

            {/* Action Buttons */}
            <div className="pt-2 space-y-2">
              <button
                onClick={handleStartDiagnostic}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-purple-600/20 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Fast-Track: Diagnostic Assessment</span>
              </button>

              <button
                onClick={() => setActiveTab && setActiveTab('foundationverse')}
                className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md shadow-cyan-500/20 cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>Learn in Foundationverse</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Diagnostic Fast-Track Modal */}
      {isDiagnosticOpen && diagnosticData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="max-w-lg w-full p-6 rounded-3xl bg-[#0B132B] border border-purple-500/40 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400 font-mono">
                  Skill Fast-Track Verification
                </span>
                <h3 className="text-base font-black text-white">{diagnosticData.title}</h3>
              </div>
              <button
                onClick={() => setIsDiagnosticOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <p className="text-sm font-bold text-slate-200">
                {diagnosticData.questions[0].prompt}
              </p>

              <div className="space-y-2">
                {diagnosticData.questions[0].options.map((opt, idx) => (
                  <button
                    key={idx}
                    onClick={() => setDiagnosticAnswer(idx)}
                    className={`w-full p-3 rounded-xl border text-xs font-medium text-left transition-all cursor-pointer flex items-center justify-between ${
                      diagnosticAnswer === idx
                        ? 'bg-purple-500/30 border-purple-400 text-white'
                        : 'bg-white/5 border-white/10 text-slate-300 hover:border-white/20'
                    }`}
                  >
                    <span>{opt}</span>
                    {diagnosticAnswer === idx && <CheckCircle2 className="w-4 h-4 text-purple-300" />}
                  </button>
                ))}
              </div>

              {diagnosticResult && (
                <div className={`p-3 rounded-xl text-xs font-medium ${diagnosticResult.success ? 'bg-emerald-950/40 text-emerald-300 border border-emerald-500/30' : 'bg-red-950/40 text-red-300 border border-red-500/30'}`}>
                  {diagnosticResult.message}
                </div>
              )}

              <button
                onClick={handleCompleteDiagnostic}
                disabled={diagnosticAnswer === null}
                className="w-full py-2.5 rounded-xl bg-purple-500 hover:bg-purple-400 disabled:opacity-40 text-white font-black text-xs uppercase tracking-wider shadow-md shadow-purple-500/20 cursor-pointer"
              >
                Submit Diagnostic Verification
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
