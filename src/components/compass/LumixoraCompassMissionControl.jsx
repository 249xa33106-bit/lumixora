import React, { useState, useMemo, useEffect } from 'react';
import { 
  Compass, CheckCircle2, Circle, Flame, Sparkles, Trophy, 
  ArrowRight, Clock, Target, Shield, BookOpen, Terminal, 
  Bot, Code2, Sliders, Calendar, AlertTriangle, Check
} from 'lucide-react';
import { 
  getStoredCompassProfile, 
  generateFourYearEvolutionRoadmap,
  getStoredDailyMissions,
  toggleStoredDailyMission,
  computeStudentReadinessProfile,
  getStoredSkillMastery
} from '../../services/compassEvolutionEngine';
import { 
  getStoredLearningDna, 
  getDueSpacedRepetitionReviews, 
  completeSpacedReview 
} from '../../services/compass/learningDnaService';
import { 
  isExamShieldActive, 
  toggleExamShieldMode, 
  getAcademicSemesterSubjects,
  CAREER_UNIVERSITIES 
} from '../../services/compass/careerUniversitiesService';
import { 
  getStoredBuildverseProjects, 
  toggleProjectMilestone 
} from '../../services/compass/buildverseService';
import { useToast } from '../../context/ToastContext';

// Primary 6 Pillars from Master Architecture
const PRIMARY_PILLARS = [
  { id: 'today', label: 'Today', icon: Target },
  { id: 'journey', label: 'My Journey', icon: Compass },
  { id: 'learn', label: 'Learn', icon: BookOpen },
  { id: 'build', label: 'Build', icon: Terminal },
  { id: 'career', label: 'Career', icon: Trophy },
  { id: 'campus', label: 'Campus', icon: Calendar }
];

export default function LumixoraCompassMissionControl({ user, setActiveTab, initialPillar = 'today' }) {
  const { addToast } = useToast();

  const [activePillar, setActivePillar] = useState(initialPillar);

  useEffect(() => {
    if (initialPillar) setActivePillar(initialPillar);
  }, [initialPillar]);
  const [profile, setProfile] = useState(() => {
    try {
      if (typeof getStoredCompassProfile === 'function') {
        return getStoredCompassProfile(user);
      }
    } catch (_) {}
    return {
      year: user?.year || user?.yearOfStudy || 'Year 1',
      branch: user?.department || user?.branch || 'CSE',
      experienceLevel: 'basics',
      targetRole: 'ai_ml',
      dailyMinutes: 45,
      onboardingCompleted: false,
      startedAt: new Date().toISOString()
    };
  });
  const [learningDna, setLearningDna] = useState(() => {
    try {
      if (typeof getStoredLearningDna === 'function') return getStoredLearningDna();
    } catch (_) {}
    return null;
  });
  const [dailyMissions, setDailyMissions] = useState(() => {
    try {
      if (typeof getStoredDailyMissions === 'function') return getStoredDailyMissions(profile);
    } catch (_) {}
    return [];
  });
  const [skillMastery, setSkillMastery] = useState(() => {
    try {
      if (typeof getStoredSkillMastery === 'function') return getStoredSkillMastery();
    } catch (_) {}
    return {};
  });
  const [examShieldOn, setExamShieldOn] = useState(() => {
    try {
      if (typeof isExamShieldActive === 'function') return isExamShieldActive();
    } catch (_) {}
    return false;
  });
  const [spacedReviews, setSpacedReviews] = useState(() => {
    try {
      if (typeof getDueSpacedRepetitionReviews === 'function') return getDueSpacedRepetitionReviews();
    } catch (_) {}
    return [];
  });
  const [buildverseTiers, setBuildverseTiers] = useState(() => {
    try {
      if (typeof getStoredBuildverseProjects === 'function') return getStoredBuildverseProjects();
    } catch (_) {}
    return [];
  });

  // Listeners for multi-system sync
  useEffect(() => {
    const handleProfileUpdate = () => {
      try {
        const p = typeof getStoredCompassProfile === 'function' ? getStoredCompassProfile(user) : null;
        if (p) {
          setProfile(p);
          if (typeof getStoredDailyMissions === 'function') setDailyMissions(getStoredDailyMissions(p));
        }
        if (typeof getStoredLearningDna === 'function') setLearningDna(getStoredLearningDna());
        if (typeof getStoredSkillMastery === 'function') setSkillMastery(getStoredSkillMastery());
        if (typeof getStoredBuildverseProjects === 'function') setBuildverseTiers(getStoredBuildverseProjects());
      } catch (err) {
        console.warn('Error syncing compass profile update:', err);
      }
    };

    const handleShieldUpdate = () => {
      try {
        if (typeof isExamShieldActive === 'function') setExamShieldOn(isExamShieldActive());
      } catch (_) {}
    };

    const handleSpacedUpdate = () => {
      try {
        if (typeof getDueSpacedRepetitionReviews === 'function') setSpacedReviews(getDueSpacedRepetitionReviews());
      } catch (_) {}
    };

    window.addEventListener('lumixora_compass_profile_updated', handleProfileUpdate);
    window.addEventListener('lumixora_compass_missions_updated', handleProfileUpdate);
    window.addEventListener('lumixora_exam_shield_updated', handleShieldUpdate);
    window.addEventListener('lumixora_spaced_repetition_updated', handleSpacedUpdate);
    window.addEventListener('lumixora_buildverse_updated', handleProfileUpdate);

    return () => {
      window.removeEventListener('lumixora_compass_profile_updated', handleProfileUpdate);
      window.removeEventListener('lumixora_compass_missions_updated', handleProfileUpdate);
      window.removeEventListener('lumixora_exam_shield_updated', handleShieldUpdate);
      window.removeEventListener('lumixora_spaced_repetition_updated', handleSpacedUpdate);
      window.removeEventListener('lumixora_buildverse_updated', handleProfileUpdate);
    };
  }, [user]);

  // Derived Roadmap & Readiness Profile
  const roadmap = useMemo(() => generateFourYearEvolutionRoadmap(profile), [profile]);
  const readiness = useMemo(() => computeStudentReadinessProfile(profile, skillMastery), [profile, skillMastery]);
  const academicSubjects = useMemo(() => getAcademicSemesterSubjects(profile.year, profile.branch), [profile]);

  const completedMissionsCount = dailyMissions.filter(m => m.completed).length;
  const missionProgressPct = Math.round((completedMissionsCount / Math.max(1, dailyMissions.length)) * 100);
  const remainingMinutes = Math.max(0, (profile.dailyMinutes || 60) - (completedMissionsCount * 15));

  const handleToggleMission = (missionId) => {
    toggleStoredDailyMission(missionId);
    setDailyMissions(getStoredDailyMissions(profile));
    addToast({
      message: 'Mission progress saved to your Learning DNA!',
      type: 'success'
    });
  };

  const handleToggleExamShield = () => {
    const next = toggleExamShieldMode();
    setExamShieldOn(next);
    addToast({
      message: next 
        ? '🛡️ Academic Exam Shield Activated! Daily missions reprioritized for upcoming exams.' 
        : '🚀 Exam Shield Deactivated. Restored standard professional career evolution path.',
      type: 'info'
    });
  };

  const handleSolveSpacedReview = (conceptId) => {
    completeSpacedReview(conceptId, 100);
    setSpacedReviews(getDueSpacedRepetitionReviews());
    addToast({
      message: 'Spaced recall mission completed! Retention curve reset.',
      type: 'success'
    });
  };

  const handleToggleMilestone = (projId, mileId) => {
    toggleProjectMilestone(projId, mileId);
    setBuildverseTiers(getStoredBuildverseProjects());
    addToast({
      message: 'Project milestone recorded!',
      type: 'success'
    });
  };

  return (
    <div className="min-h-screen bg-[#070D1E] text-slate-100 p-4 sm:p-8 font-sans">
      {/* ─── Master Hero Cockpit (Bento HUD with Kinetic Depth) ─── */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="relative rounded-3xl p-6 sm:p-8 mesh-gradient border border-white/10 overflow-hidden shadow-2xl">
          {/* Ambient light effect */}
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-indigo-500/10 filter blur-3xl animate-glow pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            
            {/* Left: Target Role Evolution & Context */}
            <div className="max-w-2xl space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-widest bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                  Lumixora Compass™ Engine
                </span>
                <span className="text-xs text-slate-400 font-medium">
                  {profile.year || '1st Year'} • {profile.branch || 'CSE'}
                </span>
                {examShieldOn && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 border border-amber-500/40 text-amber-300 flex items-center gap-1">
                    <Shield className="w-3 h-3" /> Exam Shield Active
                  </span>
                )}
              </div>

              <div>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                  {profile.targetRoleTitle || 'Full-Stack Software Architect'}
                </h2>
                <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                  Personalized 4-year evolution towards Tier-1 tech readiness. Connecting academic subjects, hands-on programming, system design, and verified portfolio credentials.
                </p>
              </div>

              {/* Quick Actions Bar */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button 
                  onClick={() => setActivePillar('today')}
                  className="px-4 py-2.5 rounded-xl font-bold text-xs bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all cursor-pointer"
                >
                  <span>⚡ Continue Today's Mission</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button 
                  onClick={() => setActivePillar('career')}
                  className="px-4 py-2.5 rounded-xl font-bold text-xs glass-card hover:bg-white/10 text-slate-200 border-white/10 flex items-center gap-2 transition-all cursor-pointer"
                >
                  <Target className="w-3.5 h-3.5 text-indigo-400" />
                  <span>🎯 Change Career Goal</span>
                </button>
                <div className="text-[11px] text-slate-400 flex items-center gap-1 ml-1">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                  <span>Next Milestone: <strong>DSA Pointer Mastery Exam</strong></span>
                </div>
              </div>
            </div>

            {/* Right: Telemetry Trio (Visual Progress Ring + Metrics) */}
            <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-black/40 border border-white/10 backdrop-blur-md self-start lg:self-auto min-w-[280px] sm:min-w-[320px]">
              
              {/* Streak Pill */}
              <div className="flex flex-col items-center justify-center p-3 rounded-xl bg-white/[0.02] border border-white/5">
                <div className="flex items-center gap-1 text-amber-400 font-extrabold text-lg">
                  <Flame className="w-4 h-4 fill-current" />
                  <span>{profile.streakDays || 7}d</span>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1">Streak</span>
                <span className="text-[9px] text-emerald-400 font-semibold mt-0.5">+2d Best</span>
              </div>

              {/* Readiness Arc */}
              <div className="flex flex-col items-center justify-center p-3 rounded-xl bg-white/[0.02] border border-white/5 relative">
                <div className="relative w-12 h-12 flex items-center justify-center">
                  <svg className="w-12 h-12 transform -rotate-90">
                    <circle cx="24" cy="24" r="20" stroke="rgba(255,255,255,0.1)" strokeWidth="3" fill="none" />
                    <circle 
                      cx="24" 
                      cy="24" 
                      r="20" 
                      stroke="url(#cyanGrad)" 
                      strokeWidth="3" 
                      strokeDasharray="125" 
                      strokeDashoffset={125 - (125 * (readiness.overallReadiness || 48)) / 100} 
                      strokeLinecap="round" 
                      fill="none" 
                    />
                    <defs>
                      <linearGradient id="cyanGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#38BDF8" />
                        <stop offset="100%" stopColor="#818CF8" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <span className="absolute text-xs font-extrabold text-white">{readiness.overallReadiness || 48}%</span>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1">Readiness</span>
              </div>

              {/* Mastered Badges */}
              <div className="flex flex-col items-center justify-center p-3 rounded-xl bg-white/[0.02] border border-white/5">
                <span className="text-purple-400 font-extrabold text-lg">{learningDna.totalConceptsMastered || 24}</span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1">Mastered</span>
                <span className="text-[9px] text-indigo-300 font-semibold mt-0.5">Level 3</span>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ─── 6 Primary Navigation Pillars ─── */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-white/10">
          {PRIMARY_PILLARS.map(p => {
            const Icon = p.icon;
            const isActive = activePillar === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setActivePillar(p.id)}
                className={`px-5 py-3 rounded-2xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-lg shadow-purple-500/20 scale-[1.02]'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{p.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── PILLAR CONTENT SWITCHER ─── */}
      <div className="max-w-7xl mx-auto">
        {/* 1. TODAY: Daily Mission Control & Spaced Repetition */}
        {activePillar === 'today' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
            {/* Left 8 Cols: Daily Missions Checklist */}
            <div className="lg:col-span-8 space-y-4">
              <div className="p-6 rounded-3xl bg-[#0B132B]/80 border border-white/10 backdrop-blur-md shadow-xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400 font-mono">
                      Daily Learning Objectives
                    </span>
                    <h3 className="text-lg font-black text-white">Today's Evolution Missions</h3>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-mono text-cyan-300 font-bold">
                      {remainingMinutes} mins remaining today
                    </span>
                    <div className="w-36 h-2 bg-white/10 rounded-full mt-1 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-purple-500 to-cyan-400 transition-all duration-500" style={{ width: `${missionProgressPct}%` }} />
                    </div>
                  </div>
                </div>

                {/* Mission Items */}
                <div className="space-y-2.5">
                  {dailyMissions.map(m => (
                    <div
                      key={m.id}
                      onClick={() => handleToggleMission(m.id)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                        m.completed 
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' 
                          : 'bg-white/[0.02] border-white/10 text-slate-200 hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <button className="text-current focus:outline-none">
                          {m.completed ? <CheckCircle2 className="w-5 h-5 text-emerald-400" /> : <Circle className="w-5 h-5 text-slate-500" />}
                        </button>
                        <div>
                          <span className={`text-xs font-bold block ${m.completed ? 'line-through opacity-70' : ''}`}>
                            {m.title}
                          </span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">
                            {m.desc} • {m.timeEst}
                          </span>
                        </div>
                      </div>

                      <span className="text-[10px] font-mono px-2 py-1 rounded bg-black/30 border border-white/10 text-purple-300 shrink-0">
                        +{m.xpReward} XP
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Spaced Repetition Active Recall Queue */}
              <div className="p-6 rounded-3xl bg-[#0B132B]/80 border border-amber-500/30 backdrop-blur-md shadow-xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-400" />
                    <h3 className="text-sm font-black uppercase tracking-wider text-white">
                      Spaced Repetition Review Queue (Ebbinghaus Forgetting Prevention)
                    </h3>
                  </div>
                  <span className="text-xs text-amber-300 font-mono font-bold">
                    {spacedReviews.length} Due Today
                  </span>
                </div>

                {spacedReviews.length > 0 ? (
                  <div className="space-y-2">
                    {spacedReviews.map(rev => (
                      <div key={rev.conceptId} className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between gap-3">
                        <div>
                          <span className="text-xs font-bold text-white block">{rev.conceptTitle}</span>
                          <span className="text-[10px] text-amber-300/80">Interval: Every {rev.intervalDays} days • Retention strength: {rev.retentionStrength}%</span>
                        </div>
                        <button
                          onClick={() => handleSolveSpacedReview(rev.conceptId)}
                          className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs cursor-pointer"
                        >
                          Verify Recall
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 text-center text-xs text-slate-400">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 mx-auto mb-1 opacity-70" />
                    All active recall intervals are up-to-date! No knowledge decay detected today.
                  </div>
                )}
              </div>
            </div>

            {/* Right 4 Cols: Lumina AI Mentor Holographic Pod & Learning DNA */}
            <div className="lg:col-span-4 space-y-4">
              {/* Lumina 3D AI Mentor Holographic Pod */}
              <div className="glass-card rounded-3xl p-6 border-white/10 flex flex-col justify-between space-y-4 relative overflow-hidden shadow-2xl">
                <div className="absolute -top-12 -right-12 w-36 h-36 rounded-full bg-purple-500/15 filter blur-2xl pointer-events-none" />

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-purple-500/30">
                        <Bot className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-extrabold text-white">Lumina AI Mentor</h4>
                        <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-semibold font-mono">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          <span>Live Context Active</span>
                        </div>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                      VOICE & 3D
                    </span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5 space-y-2.5">
                    <p className="text-xs text-slate-300 italic leading-relaxed">
                      "Hey scholar! I noticed you solved 4 array problems yesterday. Ready to conquer pointer dereferencing today? I have a 3D memory box prepared for you."
                    </p>
                    
                    {/* Simulated Audio Waveform Visualizer */}
                    <div className="flex items-center gap-1 py-1 px-2 rounded-lg bg-white/[0.02]">
                      <span className="w-1 h-3 bg-purple-400 rounded-full animate-pulse" />
                      <span className="w-1 h-5 bg-indigo-400 rounded-full animate-pulse" style={{ animationDelay: '0.1s' }} />
                      <span className="w-1 h-2 bg-purple-300 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
                      <span className="w-1 h-6 bg-cyan-400 rounded-full animate-pulse" style={{ animationDelay: '0.15s' }} />
                      <span className="w-1 h-4 bg-indigo-300 rounded-full animate-pulse" style={{ animationDelay: '0.05s' }} />
                      <span className="w-1 h-2 bg-purple-400 rounded-full animate-pulse" />
                      <span className="text-[10px] text-slate-400 font-mono ml-auto">Audio Co-Pilot Ready</span>
                    </div>
                  </div>
                </div>

                {/* Quick Interactive Prompts */}
                <div className="space-y-1.5">
                  <button 
                    onClick={() => setActiveTab && setActiveTab('mentor')}
                    className="w-full text-left p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] text-[11px] text-slate-300 hover:text-white transition-colors border border-white/5 flex items-center justify-between group cursor-pointer"
                  >
                    <span>"Explain pointer vs reference simply"</span>
                    <span className="text-indigo-400 group-hover:translate-x-1 transition-transform">→</span>
                  </button>
                  <button 
                    onClick={() => setActiveTab && setActiveTab('academy')}
                    className="w-full text-left p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] text-[11px] text-slate-300 hover:text-white transition-colors border border-white/5 flex items-center justify-between group cursor-pointer"
                  >
                    <span>"Show 3D Memory Stack Visualizer"</span>
                    <span className="text-cyan-400 group-hover:translate-x-1 transition-transform">→</span>
                  </button>
                  <button
                    onClick={() => setActiveTab && setActiveTab('mentor')}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 hover:opacity-90 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-purple-600/25 cursor-pointer mt-1"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>Launch Lumina Interactive Session</span>
                  </button>
                </div>
              </div>

              {/* Learning DNA Snapshot */}
              <div className="p-6 rounded-3xl bg-[#0B132B]/80 border border-white/10 shadow-xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-cyan-400">Learning DNA™ Telemetry</span>
                  <span className="text-[10px] font-mono text-slate-400">Velocity: {learningDna.learningVelocityIndex}x</span>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <span className="text-slate-400 text-[10px] block">Demonstrated Strengths</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {learningDna.strengths.map(s => (
                        <span key={s} className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[10px]">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="text-slate-400 text-[10px] block">Target Growth Focus</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {learningDna.growthAreas.map(g => (
                        <span key={g} className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10px]">
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. MY JOURNEY: 4-Year Evolution Roadmap Matrix */}
        {activePillar === 'journey' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#0B132B]/80 border border-white/10">
              <div>
                <h3 className="text-xl font-black text-white">Four-Year Professional Evolution Roadmap</h3>
                <p className="text-xs text-slate-300 mt-1">
                  Adjusted dynamically to your target role: <strong className="text-cyan-400">{profile.targetRoleTitle}</strong>.
                </p>
              </div>
              <button
                onClick={() => window.dispatchEvent(new CustomEvent('lumixora_open_onboarding'))}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Re-calibrate Evolution Goals</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {roadmap.map(phase => (
                <div key={phase.year} className="p-5 rounded-3xl bg-[#0B132B]/70 border border-white/10 space-y-3 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-purple-400 font-bold block">
                      Year {phase.year} • {phase.semesters}
                    </span>
                    <h4 className="text-base font-black text-white mt-0.5">{phase.title}</h4>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">{phase.description}</p>
                  </div>

                  <div className="pt-3 border-t border-white/5 space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Target Outcomes
                    </span>
                    <ul className="text-xs text-slate-200 space-y-1">
                      {phase.targetOutcomes.map((out, idx) => (
                        <li key={idx} className="flex items-center gap-1.5">
                          <Check className="w-3 h-3 text-cyan-400 shrink-0" />
                          <span>{out}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. LEARN: Foundationverse Integration */}
        {activePillar === 'learn' && (
          <div className="space-y-6 text-center py-10 animate-fade-in p-8 rounded-3xl bg-[#0B132B]/70 border border-white/10">
            <Code2 className="w-12 h-12 text-cyan-400 mx-auto mb-2" />
            <h3 className="text-2xl font-black text-white">Foundationverse™ Programming Academy</h3>
            <p className="text-xs text-slate-300 max-w-lg mx-auto">
              Complete beginner-to-advanced instruction across C, C++, Python, Java, TypeScript, SQL, Go, and Rust with interactive code sandboxes and 3D memory models.
            </p>
            <button
              onClick={() => setActiveTab && setActiveTab('foundationverse')}
              className="px-6 py-3 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider inline-flex items-center gap-2 shadow-lg shadow-cyan-500/20 cursor-pointer"
            >
              <Terminal className="w-4 h-4" />
              <span>Launch Foundationverse Academy</span>
            </button>
          </div>
        )}

        {/* 4. BUILD: Buildverse Guided Project Blueprints */}
        {activePillar === 'build' && (
          <div className="space-y-6 animate-fade-in">
            <div className="p-6 rounded-3xl bg-[#0B132B]/80 border border-white/10">
              <h3 className="text-xl font-black text-white">Buildverse™ Guided Engineering Project Hub</h3>
              <p className="text-xs text-slate-300 mt-1">
                Progress from introductory CLI tools to distributed production microservices. Every completed project earns verified portfolio proof.
              </p>
            </div>

            <div className="space-y-6">
              {buildverseTiers.map(tier => (
                <div key={tier.tierId} className="space-y-3">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-black uppercase tracking-wider text-purple-400">
                      {tier.tierTitle} ({tier.targetYear})
                    </span>
                    <span className="text-[11px] text-slate-400">{tier.projects.length} Projects</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {tier.projects.map(proj => (
                      <div key={proj.id} className="p-5 rounded-3xl bg-[#0B132B]/80 border border-white/10 space-y-4">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-[10px] font-mono text-cyan-400 uppercase">{proj.category}</span>
                            <h4 className="text-base font-black text-white mt-0.5">{proj.title}</h4>
                          </div>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/5 border border-white/10 text-slate-300">
                            {proj.difficulty}
                          </span>
                        </div>

                        <p className="text-xs text-slate-300 leading-relaxed">{proj.problemStatement}</p>

                        {/* Tech Stack */}
                        <div className="flex flex-wrap gap-1.5">
                          {proj.techStack.map(t => (
                            <span key={t} className="px-2 py-0.5 rounded bg-purple-500/10 border border-purple-500/30 text-purple-300 text-[10px] font-mono">
                              {t}
                            </span>
                          ))}
                        </div>

                        {/* Milestones Checklist */}
                        <div className="space-y-2 pt-2 border-t border-white/5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                            Milestones Checklist
                          </span>
                          <div className="space-y-1.5">
                            {proj.milestones.map(m => (
                              <div
                                key={m.id}
                                onClick={() => handleToggleMilestone(proj.id, m.id)}
                                className="flex items-center gap-2 text-xs cursor-pointer text-slate-300 hover:text-white"
                              >
                                {m.completed ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> : <Circle className="w-4 h-4 text-slate-500 shrink-0" />}
                                <span className={m.completed ? 'line-through opacity-70' : ''}>{m.title}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Verified Credential Badge */}
                        <div className="p-3 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-between text-xs">
                          <span className="text-[11px] text-slate-400">Portfolio Proof:</span>
                          <span className="font-bold text-amber-300">{proj.verifiedBadge}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. CAREER: 24 Career Universities & Tier-1 Placement Alignment */}
        {activePillar === 'career' && (
          <div className="space-y-6 animate-fade-in">
            <div className="p-6 rounded-3xl bg-[#0B132B]/80 border border-white/10">
              <h3 className="text-xl font-black text-white">24 Professional Career Universities</h3>
              <p className="text-xs text-slate-300 mt-1">
                Role-specific learning environments with calibrated Tier-1 company hiring expectations.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {CAREER_UNIVERSITIES.map(u => (
                <div key={u.id} className="p-5 rounded-3xl bg-[#0B132B]/80 border border-white/10 space-y-3 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-purple-400 uppercase font-bold">{u.category}</span>
                    <h4 className="text-base font-black text-white mt-0.5">{u.title}</h4>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">{u.tagline}</p>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-white/5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 text-[10px]">Salary Benchmark:</span>
                      <span className="font-bold text-emerald-400 font-mono">{u.targetSalaryRange}</span>
                    </div>

                    <div>
                      <span className="text-slate-400 text-[10px] block mb-1">Target Companies:</span>
                      <div className="flex flex-wrap gap-1">
                        {u.targetFirms.map(f => (
                          <span key={f} className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] text-slate-300">
                            {f}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. CAMPUS: Academic Calendar & Exam Shield Mode */}
        {activePillar === 'campus' && (
          <div className="space-y-6 animate-fade-in">
            {/* Exam Shield Toggle Hero */}
            <div className="p-6 rounded-3xl bg-gradient-to-r from-amber-950/40 via-[#101A38] to-[#0B132B] border border-amber-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Shield className="w-5 h-5 text-amber-400" />
                  <h3 className="text-lg font-black text-white">Academic Exam Shield Mode</h3>
                </div>
                <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
                  When enabled during university exams, Compass pauses non-critical programming missions and prioritizes your semester subjects, question predictors, and revision formula sheets.
                </p>
              </div>

              <button
                onClick={handleToggleExamShield}
                className={`px-5 py-2.5 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
                  examShieldOn
                    ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/30'
                    : 'bg-white/10 text-white hover:bg-white/15'
                }`}
              >
                <span>{examShieldOn ? 'Deactivate Exam Shield' : 'Activate Exam Shield'}</span>
              </button>
            </div>

            {/* University Semester Subjects */}
            <div className="space-y-3">
              <span className="text-xs font-black uppercase tracking-wider text-slate-400 px-1 block">
                Current Semester Subjects ({profile.year} • {profile.branch})
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {academicSubjects.map(sub => (
                  <div key={sub.code} className="p-5 rounded-3xl bg-[#0B132B]/80 border border-white/10 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-mono text-cyan-400 font-bold block">{sub.code}</span>
                      <h4 className="text-sm font-black text-white mt-0.5">{sub.name}</h4>
                      <span className="text-[10px] text-slate-400 mt-1 block">
                        {sub.papersAvailable} Previous Papers Available
                      </span>
                    </div>

                    <button
                      onClick={() => setActiveTab && setActiveTab('previous-papers')}
                      className="px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 text-xs font-bold cursor-pointer"
                    >
                      View Papers
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
