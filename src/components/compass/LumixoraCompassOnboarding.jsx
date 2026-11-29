import React, { useState, useMemo } from 'react';
import { 
  Sparkles, Compass, CheckCircle2, ArrowRight, 
  Clock, Award, Check, X, Lightbulb
} from 'lucide-react';
import { 
  CAREER_ROLES, 
  saveStoredCompassProfile, 
  getStoredCompassProfile,
  generateFourYearEvolutionRoadmap
} from '../../services/compassEvolutionEngine';
import { useToast } from '../../context/ToastContext';

const YEARS = ['Year 1', 'Year 2', 'Year 3', 'Year 4'];

const BRANCHES = [
  { id: 'CSE', label: 'Computer Science (CSE)' },
  { id: 'CSM', label: 'AI & Machine Learning (CSM)' },
  { id: 'CSD', label: 'Data Science (CSD)' },
  { id: 'IT', label: 'Information Technology (IT)' },
  { id: 'ECE', label: 'Electronics & Communication (ECE)' },
  { id: 'EEE', label: 'Electrical & Electronics (EEE)' },
  { id: 'Mechanical', label: 'Mechanical Engineering (ME)' },
  { id: 'Civil', label: 'Civil Engineering (CE)' }
];

const EXPERIENCE_LEVELS = [
  {
    id: 'none',
    title: 'I have never coded before',
    desc: 'Starting from scratch. Need visual logic, step-by-step algorithms, and C/Python basics.',
    badge: 'Zero to One'
  },
  {
    id: 'basics',
    title: 'I know some programming basics',
    desc: 'Understand loops, functions, and conditional syntax, but want to build real projects.',
    badge: 'Explorer'
  },
  {
    id: 'projects',
    title: 'I have built small projects',
    desc: 'Built web pages, scripts, or basic apps. Ready for advanced DSA, APIs, and frameworks.',
    badge: 'Builder'
  },
  {
    id: 'advanced',
    title: 'I am comfortable with advanced programming',
    desc: 'Confident in algorithms, databases, and design patterns. Aiming for Tier-1 placements.',
    badge: 'Specialist'
  }
];

export default function LumixoraCompassOnboarding({ isOpen, onClose, user, onComplete }) {
  const { addToast } = useToast();
  const existingProfile = useMemo(() => {
    try {
      if (typeof getStoredCompassProfile === 'function') {
        return getStoredCompassProfile(user);
      }
    } catch (_) {}
    return null;
  }, [user]);

  const [selectedYear, setSelectedYear] = useState(existingProfile?.year || 'Year 1');
  const [selectedBranch, setSelectedBranch] = useState(existingProfile?.branch || 'CSE');
  const [selectedExp, setSelectedExp] = useState(existingProfile?.experienceLevel || 'basics');
  const [selectedRole, setSelectedRole] = useState(existingProfile?.targetRole || 'ai_ml');
  const [dailyMinutes, setDailyMinutes] = useState(existingProfile?.dailyMinutes || 45);
  const [isGenerating, setIsGenerating] = useState(false);
  const [_previewRoadmap, setPreviewRoadmap] = useState(null);

  if (!isOpen) return null;

  const currentRoleObj = CAREER_ROLES.find(r => r.id === selectedRole) || CAREER_ROLES[0];

  const handleGenerateRoadmap = () => {
    setIsGenerating(true);
    setTimeout(() => {
      const updatedProfile = {
        year: selectedYear,
        branch: selectedBranch,
        experienceLevel: selectedExp,
        targetRole: selectedRole,
        dailyMinutes: Number(dailyMinutes),
        onboardingCompleted: true,
        updatedAt: new Date().toISOString()
      };

      saveStoredCompassProfile(updatedProfile);
      const generated = generateFourYearEvolutionRoadmap(updatedProfile);
      setPreviewRoadmap(generated);
      setIsGenerating(false);

      if (onComplete) {
        onComplete(updatedProfile);
      }
      addToast({
        message: `🧭 Compass Roadmap configured: ${currentRoleObj.title} (${selectedYear})!`,
        type: 'success'
      });
      onClose();
    }, 600);
  };

  const getStartingMilestone = () => {
    if (selectedRole === 'discovery') {
      return '14-Day Career Discovery: Complete Day 1 micro-project in Web vs AI vs Hardware';
    }
    if (selectedYear === 'Year 1') {
      return selectedExp === 'none' 
        ? 'Foundation: Computational Logic, Memory Layout & C/Python Hello World'
        : 'Foundation: 2 Mini-Projects & Git Version Control Mastery';
    }
    if (selectedYear === 'Year 2') {
      return 'Acceleration: Master Top 50 DSA Algorithms & Relational SQL Engines';
    }
    if (selectedYear === 'Year 3') {
      return `Specialist: Architect Distributed Capstone Project for ${currentRoleObj.title}`;
    }
    return 'Placement Launch: 95+ ATS Resume Optimization & Tier-1 Product Mock Drills';
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div 
        className="relative w-full max-w-4xl my-auto rounded-3xl bg-gradient-to-b from-[#0F172A] via-[#0B132B] to-[#070D1E] border border-cyan-500/30 shadow-2xl shadow-cyan-950/50 p-6 sm:p-8 text-white overflow-hidden max-h-[90vh] overflow-y-auto custom-scrollbar"
        onClick={e => e.stopPropagation()}
      >
        {/* Subtle Ambient Radial Lighting */}
        <div className="absolute -top-32 -right-32 w-80 h-80 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-32 w-80 h-80 rounded-full bg-purple-500/10 blur-3xl pointer-events-none" />

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all cursor-pointer z-10"
          title="Dismiss onboarding"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-bold uppercase tracking-wider mb-2">
            <Compass className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '8s' }} />
            <span>Lumixora Compass™ · Student Evolution Engine</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black font-sora tracking-tight text-white">
            Design your future. Your journey begins here.
          </h2>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
            One student. One ecosystem. Multiple futures. Compass analyzes your academic stage, background, and availability to map out your personalized path to Tier-1 industry readiness.
          </p>
        </div>

        {/* Section 1: Academic Year & Branch */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
          {/* Year Selection */}
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center justify-between">
              <span>Which year are you studying in?</span>
              <span className="text-[11px] text-cyan-400 font-normal">Semester mapped</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {YEARS.map(year => (
                <button
                  key={year}
                  type="button"
                  onClick={() => setSelectedYear(year)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all text-center cursor-pointer ${
                    selectedYear === year
                      ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/30 scale-[1.02]'
                      : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/5'
                  }`}
                >
                  {year}
                </button>
              ))}
            </div>
          </div>

          {/* Branch Selection */}
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-3">
              Your Engineering Branch
            </label>
            <select
              value={selectedBranch}
              onChange={e => setSelectedBranch(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-sm text-white font-medium focus:outline-none focus:border-cyan-400 transition-all cursor-pointer"
            >
              {BRANCHES.map(b => (
                <option key={b.id} value={b.id} className="bg-slate-900 text-white">
                  {b.label}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-400 mt-2">
              All branches supported (CSE, CSM, CSD, ECE, EEE, Mech, Civil) with customized role adaptations.
            </p>
          </div>
        </div>

        {/* Section 2: Current Programming Experience */}
        <div className="mb-6">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-3">
            Current Programming Experience
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {EXPERIENCE_LEVELS.map(exp => {
              const isSelected = selectedExp === exp.id;
              return (
                <div
                  key={exp.id}
                  onClick={() => setSelectedExp(exp.id)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer relative ${
                    isSelected
                      ? 'bg-cyan-500/10 border-cyan-400 shadow-md shadow-cyan-500/10'
                      : 'bg-white/[0.02] border-white/10 hover:border-white/20 hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      {isSelected ? <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" /> : <div className="w-3.5 h-3.5 rounded-full border border-slate-500 shrink-0" />}
                      {exp.title}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-white/10 text-slate-300 shrink-0">
                      {exp.badge}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 ml-5 leading-relaxed">
                    {exp.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Section 3: Target Career Role */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
              What would you like to become?
            </label>
            <span className="text-[11px] text-amber-300 flex items-center gap-1">
              <Lightbulb className="w-3 h-3" /> Reversible anytime without losing earned skills
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 max-h-56 overflow-y-auto pr-1 custom-scrollbar">
            {CAREER_ROLES.map(role => {
              const isSelected = selectedRole === role.id;
              const isDiscovery = role.id === 'discovery';
              return (
                <div
                  key={role.id}
                  onClick={() => setSelectedRole(role.id)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'border-cyan-400 bg-cyan-500/15 shadow-md shadow-cyan-500/10'
                      : isDiscovery
                      ? 'border-amber-500/40 bg-amber-500/5 hover:bg-amber-500/10'
                      : 'border-white/10 bg-white/[0.02] hover:bg-white/[0.05]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-xs font-bold text-white line-clamp-1">{role.title}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
                    </div>
                    <p className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed mb-2">
                      {role.description}
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-cyan-300 font-semibold pt-1 border-t border-white/5">
                    <span>{role.category}</span>
                    <span className="text-slate-400">{role.startingSalaryRange.split('–')[0]}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Section 4: Daily Learning Commitment Slider */}
        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 mb-6">
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              <span>Daily Learning Commitment:</span>
              <span className="text-cyan-400 text-sm font-black font-mono">
                {dailyMinutes} minutes / day ({((dailyMinutes) / 60).toFixed(1)} hrs)
              </span>
            </label>
            <span className="text-[11px] text-slate-400">Adaptive scheduling</span>
          </div>

          <input
            type="range"
            min={15}
            max={180}
            step={15}
            value={dailyMinutes}
            onChange={e => setDailyMinutes(Number(e.target.value))}
            className="w-full h-2 rounded-lg bg-slate-800 accent-cyan-400 cursor-pointer"
          />

          <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1.5 px-0.5">
            <span>15 — 15 min</span>
            <span>45 — 45 min</span>
            <span>90 — 1.5 hrs</span>
            <span>120 — 2 hrs</span>
            <span>180 — 3 hrs</span>
          </div>
        </div>

        {/* Section 5: Personalized Starting Point Preview Card */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-cyan-950/40 via-slate-900 to-purple-950/30 border border-cyan-500/30 shadow-lg mb-6">
          <div className="text-[11px] font-mono text-cyan-400 uppercase tracking-widest font-black mb-1">
            ✦ YOUR PERSONALIZED STARTING POINT
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm font-black text-white mb-2">
            <span>{selectedYear}</span>
            <span className="text-slate-500">·</span>
            <span>{selectedBranch}</span>
            <span className="text-slate-500">·</span>
            <span className="text-cyan-300">{dailyMinutes} min/day</span>
            <span className="text-slate-500">·</span>
            <span className="text-purple-300">{currentRoleObj.title}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-black/30 border border-white/5 text-xs text-slate-300 flex items-start gap-2">
            <Award className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <div>
              <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider block">Recommended First Milestone</span>
              <span className="font-semibold text-white">{getStartingMilestone()}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-bold text-slate-400 hover:text-white transition-all cursor-pointer"
          >
            I'll Configure Later
          </button>
          
          <button
            type="button"
            disabled={isGenerating}
            onClick={handleGenerateRoadmap}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-400 via-teal-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-cyan-400/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin" />
                <span>Computing Your Evolution Graph...</span>
              </>
            ) : (
              <>
                <span>Generate My Evolution Roadmap</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
