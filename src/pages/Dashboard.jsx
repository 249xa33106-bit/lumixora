import React, { useState, useEffect, useMemo, useRef } from 'react';
import OmiverseGuidedOnboarding from '../components/dashboard/OmiverseGuidedOnboarding';
import {
  ArrowRight, Search, Pin, PinOff, Sun, Moon, Sparkles,
  ChevronDown, ChevronUp, Send, X, Loader2, Award, Download,
  Check, Clock
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { useGamification } from '../context/GamificationContext';
import { generateTwinResponse } from '../services/aiService';
import { getCollegeByEmail } from '../data/collegesData';
import VyomraProveModal from '../components/omiverse/VyomraProveModal';
import {
  PATHWAYS,
  PATHWAY_PORTALS,
  PORTAL_CATEGORIES,
  ALL_PORTALS,
  FOUR_YEAR_STAGES,
  SEMESTER_ROADMAP,
  computeNextMove,
  buildDigitalTwinSummary
} from '../services/omiverseEngine';

export default function Dashboard({ setActiveTab, user }) {
  const { tasks = [], doubts = [], notes = [], addTask } = useData();
  const [quickTaskInput, setQuickTaskInput] = useState('');
  const { addToast } = useToast();
  const { profile: gamifyProfile } = useGamification();
  const userId = user?.uid || user?.email || 'default';

  const [theme, setTheme] = useState(() => localStorage.getItem('lumixora_pastel_theme') || 'light');
  const [pathway, setPathway] = useState(() => localStorage.getItem(`lumixora_pathway_${userId}`) || '');
  const [activeCategory, setActiveCategory] = useState('all');
  const [expandedCat, setExpandedCat] = useState('academics');

  const detectedYear = useMemo(() => {
    const y = String(user?.year || '').toLowerCase();
    if (y.includes('2')) return 2;
    if (y.includes('3')) return 3;
    if (y.includes('4')) return 4;
    return 1;
  }, [user]);
  const [selectedYear, setSelectedYear] = useState(detectedYear);
  const [selectedSem, setSelectedSem] = useState((detectedYear - 1) * 2 + 1);
  const [dismissedNextId, setDismissedNextId] = useState(null);
  const [passportOpen, setPassportOpen] = useState(false);
  const [navMode, setNavMode] = useState('guided'); // 'guided' | 'roadmap' | 'explorer'
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [omiverseProfile, setOmiverseProfile] = useState(() => {
    try {
      const saved = localStorage.getItem(`lumixora_omiverse_profile_${userId}`);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Local completion state synced with real tasks
  const [checkedIds, setCheckedIds] = useState(() => {
    try {
      const saved = localStorage.getItem(`lumixora_checked_${userId}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Universal Ctrl+K Command + Compass AI
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const cmdInputRef = useRef(null);
  const [mentorOpen, setMentorOpen] = useState(false);
  const [mentorInput, setMentorInput] = useState('');
  const [mentorLoading, setMentorLoading] = useState(false);
  const [mentorMessages, setMentorMessages] = useState([
    { role: 'assistant', text: 'Compass AI ready. Ask what to study, build, or validate next.' }
  ]);
  const [isProveModalOpen, setIsProveModalOpen] = useState(false);

  const [pinnedIds, setPinnedIds] = useState(() => {
    try {
      const saved = localStorage.getItem(`lumixora_pinned_${userId}`);
      return saved ? JSON.parse(saved) : ['notes-platform', 'ai-commander', 'coding-practice', 'code-cinema'];
    } catch {
      return ['notes-platform', 'ai-commander', 'coding-practice', 'code-cinema'];
    }
  });

  const [recentIds, setRecentIds] = useState(() => {
    try {
      const saved = localStorage.getItem(`lumixora_recent_${userId}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const isDark = theme === 'dark';

  useEffect(() => {
    localStorage.setItem('lumixora_pastel_theme', theme);
  }, [theme]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen(prev => !prev);
      } else if (e.key === 'Escape' && cmdOpen) {
        setCmdOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cmdOpen]);

  useEffect(() => {
    if (cmdOpen) setTimeout(() => cmdInputRef.current?.focus(), 40);
    else setCmdQuery('');
  }, [cmdOpen]);

  const firstName = useMemo(() => {
    const raw = user?.displayName || user?.name || 'Scholar';
    const clean = raw.includes('{') ? raw.split('{')[0].trim() : raw.trim();
    return (clean.split(' ')[0] || 'Scholar').replace(/[{}"';:]/g, '');
  }, [user]);

  const collegeName = useMemo(() => {
    const matched = getCollegeByEmail(user?.email);
    return user?.college || matched?.shortName || matched?.name || 'Campus';
  }, [user]);

  const openPortal = (portalId) => {
    const nextRecent = [portalId, ...recentIds.filter(id => id !== portalId)].slice(0, 6);
    setRecentIds(nextRecent);
    try { localStorage.setItem(`lumixora_recent_${userId}`, JSON.stringify(nextRecent)); } catch {}
    setCmdOpen(false);
    setActiveTab(portalId);
  };

  const togglePin = (portalId, e) => {
    e?.stopPropagation();
    const next = pinnedIds.includes(portalId)
      ? pinnedIds.filter(id => id !== portalId)
      : [...pinnedIds, portalId].slice(0, 6);
    setPinnedIds(next);
    try { localStorage.setItem(`lumixora_pinned_${userId}`, JSON.stringify(next)); } catch {}
  };

  const toggleCheck = (id, e) => {
    e.stopPropagation();
    const next = checkedIds.includes(id)
      ? checkedIds.filter(x => x !== id)
      : [...checkedIds, id];
    setCheckedIds(next);
    try { localStorage.setItem(`lumixora_checked_${userId}`, JSON.stringify(next)); } catch {}
  };

  const selectPathway = (id) => {
    setPathway(id);
    try { localStorage.setItem(`lumixora_pathway_${userId}`, id); } catch {}
  };

  const currentStage = SEMESTER_ROADMAP[selectedSem] || FOUR_YEAR_STAGES[0];
  const nextMove = useMemo(
    () => computeNextMove({ tasks, recentIds, activeYear: selectedYear, pathway: pathway || 'exploratory', dismissedId: dismissedNextId }),
    [tasks, recentIds, selectedYear, pathway, dismissedNextId]
  );
  const skillDna = useMemo(
    () => buildDigitalTwinSummary({ tasks, notes, doubts, xp: gamifyProfile?.xp || 0 }),
    [tasks, notes, doubts, gamifyProfile?.xp]
  );

  // Real tasks mapped to portal priorities (empty state if none)
  const priorityItems = useMemo(() => {
    return tasks.slice(0, 4).map((t, i) => ({
      id: t.id || `task-${i}`,
      title: t.title || 'Study Task',
      category: t.subject || t.category || 'Academics',
      eta: t.eta || '15 min',
      tab: 'task-manager',
      done: Boolean(t.completed || checkedIds.includes(t.id || `task-${i}`))
    }));
  }, [tasks, checkedIds]);

  const completedCount = priorityItems.filter(p => p.done).length;
  const progressPct = priorityItems.length > 0 ? Math.round((completedCount / priorityItems.length) * 100) : 0;

  const filteredPortals = useMemo(() => {
    const q = cmdQuery.trim().toLowerCase();
    if (!q) return ALL_PORTALS.slice(0, 12);
    return ALL_PORTALS.filter(
      p => p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q) || p.categoryLabel.toLowerCase().includes(q)
    );
  }, [cmdQuery]);

  const handleAskMentor = async (e) => {
    e.preventDefault();
    const q = mentorInput.trim();
    if (!q || mentorLoading) return;
    setMentorMessages(prev => [...prev, { role: 'user', text: q }]);
    setMentorInput('');
    setMentorLoading(true);
    try {
      const historyPayload = [
        ...mentorMessages.map(m => ({ role: m.role, content: m.text })),
        { role: 'user', content: q }
      ];
      const reply = await generateTwinResponse(historyPayload, {
        name: firstName,
        college: collegeName,
        branch: user?.department || user?.branch || 'Engineering',
        year: `Year ${selectedYear} · Sem ${selectedSem}`,
        pathway: pathway || 'exploratory',
        xp: gamifyProfile?.xp || 0
      });
      setMentorMessages(prev => [...prev, { role: 'assistant', text: reply }]);
    } catch {
      addToast({ message: 'Compass AI is temporarily unavailable.', type: 'error' });
    } finally {
      setMentorLoading(false);
    }
  };

  const handleExportPassport = () => {
    const payload = {
      student: firstName,
      college: collegeName,
      stage: `Year ${selectedYear} · Sem ${selectedSem}`,
      pathway: pathway || 'exploratory',
      skillDna,
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lumixora-passport-${firstName.toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast({ message: 'Graduation Passport exported.', type: 'success' });
  };

  // Pastel Horizon Light Mode & Midnight Navy Dark Mode tokens
  const bgCanvas = isDark ? 'bg-[#101C2C] text-[#F4F0E2]' : 'bg-[#F4F0E2] text-[#142438]';
  const bgSurface = isDark ? 'bg-[#1C2D42] border-[#2A3F59]' : 'bg-[#FAF7EE] border-[#E5DEC9]';
  const bgElevated = isDark ? 'bg-[#152336]' : 'bg-[#F4F0E2]';
  const textHeading = isDark ? 'text-[#F4F0E2]' : 'text-[#142438]';
  const textSecondary = isDark ? 'text-[#A6C8E2]/80' : 'text-[#475569]';
  const primaryBtn = isDark ? 'bg-[#619DC6] text-[#101C2C] hover:bg-[#77B0D6]' : 'bg-[#28658F] text-white hover:bg-[#1F5173]';
  const welcomeBg = isDark ? 'bg-[#1C2D42] border-[#F4BAA3]/30' : 'bg-[#F4BAA3] border-[#E5A48B]';
  const prioritiesBg = isDark ? 'bg-[#1C2D42] border-[#A6C8E2]/30' : 'bg-[#A6C8E2] border-[#8FB7D6]';

  const handleAddQuickTask = (e) => {
    e.preventDefault();
    const title = quickTaskInput.trim();
    if (!title) return;
    if (typeof addTask === 'function') {
      addTask({ title, category: 'Study', eta: '15 min', completed: false });
      addToast({ message: 'Task added to Today’s Priorities.', type: 'success' });
    } else {
      addToast({ message: 'Opening Task Manager...', type: 'info' });
      openPortal('task-manager');
    }
    setQuickTaskInput('');
  };

  const visibleCategories = activeCategory === 'all'
    ? PORTAL_CATEGORIES
    : PORTAL_CATEGORIES.filter(c => c.id === activeCategory);

  return (
    <div
      className={`${bgCanvas} rounded-[20px] transition-colors duration-200 p-4 sm:p-6 pb-20`}
      style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
    >
      <div className="max-w-6xl mx-auto space-y-5">
        {/* Welcome Section (Soft Peach) + Learning Onboarding (Warm Ivory with Matte 3D Desk Illustration) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Soft Peach Welcome Card */}
          <div className={`lg:col-span-7 relative overflow-hidden p-6 rounded-[20px] border shadow-sm ${welcomeBg} flex flex-col justify-between gap-4`}>
            {/* Subtle layered abstract shapes */}
            <div className="pointer-events-none absolute -right-10 -top-10 w-44 h-44 rounded-full bg-[#A6C8E2]/35" />
            <div className="pointer-events-none absolute right-14 -bottom-12 w-32 h-32 rounded-full bg-[#F4F0E2]/35" />

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
              <div className={`text-[11px] font-bold uppercase tracking-[0.18em] ${isDark ? 'text-[#F4BAA3]' : 'text-[#142438]/75'}`}>
                Pastel Horizon · Year {selectedYear} · Sem {selectedSem}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setMentorOpen(true)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold cursor-pointer flex items-center gap-1 ${primaryBtn}`}
                >
                  <Sparkles className="w-3 h-3" /> Compass AI
                </button>
                <button
                  onClick={() => setPassportOpen(true)}
                  className={`p-1.5 rounded-xl border ${bgSurface} ${textHeading} cursor-pointer`}
                  title="Graduation Passport"
                >
                  <Award className="w-3.5 h-3.5 text-[#619DC6]" />
                </button>
                <button
                  onClick={() => setTheme(isDark ? 'light' : 'dark')}
                  className={`p-1.5 rounded-xl border ${bgSurface} ${textHeading} cursor-pointer`}
                  title="Toggle Light / Dark Mode"
                >
                  {isDark ? <Sun className="w-3.5 h-3.5 text-[#F4BAA3]" /> : <Moon className="w-3.5 h-3.5 text-[#28658F]" />}
                </button>
              </div>
            </div>
              <h1 className={`text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight ${textHeading}`} style={{ fontFamily: "'Manrope', system-ui, sans-serif" }}>
                Welcome back, {firstName}.
              </h1>
              <p className={`text-xs sm:text-sm max-w-lg ${isDark ? 'text-[#A6C8E2]' : 'text-[#142438]/80'}`}>
                Your four-year engineering journey, unified. Pick a semester, ask Compass AI, or jump right into learning.
              </p>

            {/* Integrated Compass AI Command Bar */}
            <div className="relative z-10 flex items-center gap-2">
              <button
                onClick={() => setCmdOpen(true)}
                className={`flex-1 px-4 py-2.5 rounded-2xl text-left text-xs flex items-center justify-between shadow-sm cursor-pointer ${isDark ? 'bg-[#101C2C] text-[#A6C8E2]' : 'bg-[#F4F0E2] text-[#475569]'}`}
              >
                <span>Ask Compass AI or jump to any of 36 portals...</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#28658F]" />
              </button>
            </div>
          </div>

          {/* Warm Ivory Learning Onboarding Card with Matte 3D Desk Illustration */}
          <div className={`lg:col-span-5 p-6 rounded-[20px] border shadow-sm ${bgSurface} flex items-center justify-between gap-4`}>
            <div className="space-y-3 flex-1">
              <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#619DC6]">
                {pathway ? `${pathway.replace('_', ' ')} Pathway` : 'Start Your Journey'}
              </div>
              <h2 className={`text-lg font-bold leading-snug ${textHeading}`} style={{ fontFamily: "'Manrope', system-ui, sans-serif" }}>
                Build real mastery step by step.
              </h2>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  onClick={() => openPortal('learning-hub')}
                  className={`px-4 py-2 rounded-2xl text-xs font-semibold cursor-pointer transition-all duration-150 ${primaryBtn}`}
                >
                  Start Learning
                </button>
                <button
                  onClick={() => openPortal('simulation-portal')}
                  className={`px-3.5 py-2 rounded-2xl text-xs font-semibold border cursor-pointer transition-all duration-150 ${isDark ? 'border-[#619DC6]/50 text-[#A6C8E2] hover:bg-[#101C2C]' : 'border-[#28658F]/30 text-[#142438] hover:bg-[#F4F0E2]'}`}
                >
                  Try 3D Labs
                </button>
              </div>
            </div>

            {/* Matte 3D Illustration: Laptop, Books, Desk Lamp */}
            <svg viewBox="0 0 120 110" className="w-24 h-24 shrink-0 hidden sm:block" aria-hidden="true">
              {/* Desk */}
              <rect x="10" y="88" width="100" height="8" rx="4" fill="#A6C8E2" />
              {/* Books stack */}
              <rect x="16" y="74" width="28" height="7" rx="2" fill="#F4BAA3" />
              <rect x="18" y="67" width="24" height="7" rx="2" fill="#619DC6" />
              {/* Laptop */}
              <rect x="48" y="54" width="40" height="28" rx="4" fill="#142438" />
              <rect x="52" y="58" width="32" height="20" rx="2" fill="#A6C8E2" />
              <path d="M42 82h52l4 6H38l4-6z" fill="#619DC6" />
              {/* Desk Lamp */}
              <path d="M96 88V48l-10-8" stroke="#142438" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <path d="M78 36l14 4-6 10-12-6 4-8z" fill="#F4BAA3" />
            </svg>
          </div>
        </section>

        {/* 4-Year & 8-Semester Roadmap + Today's Priorities (Powder Blue) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left 7 cols: 4-Year / 8-Semester Roadmap */}
          <div className={`lg:col-span-7 p-5 rounded-[20px] border shadow-sm ${bgSurface} space-y-4`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#619DC6]">
                  4-Year OS · {currentStage.phase}
                </div>
                <h2 className={`text-lg font-bold mt-0.5 ${textHeading}`} style={{ fontFamily: "'Manrope', system-ui, sans-serif" }}>
                  {currentStage.title || `Year ${selectedYear}: ${currentStage.phase}`}
                </h2>
              </div>
              <div className={`inline-flex items-center gap-1 p-1 rounded-2xl ${bgElevated}`}>
                {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
                  <button
                    key={s}
                    onClick={() => {
                      setSelectedSem(s);
                      setSelectedYear(Math.ceil(s / 2));
                    }}
                    className={`w-7 h-7 rounded-xl text-[11px] font-mono font-semibold cursor-pointer transition-all duration-150 ${
                      selectedSem === s ? primaryBtn : `${textSecondary} hover:opacity-100`
                    }`}
                  >
                    S{s}
                  </button>
                ))}
              </div>
            </div>

            <p className={`text-xs ${textSecondary}`}>{currentStage.outcome}</p>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {currentStage.milestones.map((m, idx) => (
                <button
                  key={m.step}
                  onClick={() => openPortal(m.tab)}
                  className={`p-3 rounded-2xl ${bgElevated} text-left hover:opacity-85 transition-opacity cursor-pointer`}
                >
                  <div className="text-[10px] font-mono font-bold text-[#619DC6]">
                    0{idx + 1} · {m.step.toUpperCase()}
                  </div>
                  <div className={`text-xs font-semibold mt-1 leading-snug ${textHeading}`}>{m.label}</div>
                </button>
              ))}
            </div>

            {/* Evidence-based Skill DNA (Clickable) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              {skillDna.map(item => (
                <button
                  key={item.label}
                  onClick={() => openPortal(item.tab)}
                  className={`p-2.5 rounded-xl ${bgElevated} text-left hover:opacity-85 transition-opacity cursor-pointer`}
                >
                  <div className={`text-[10px] ${textSecondary}`}>{item.label}</div>
                  <div className={`text-xs font-semibold mt-0.5 ${textHeading}`}>{item.value}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Right 5 cols: Today's Priorities (Powder Blue #A6C8E2) */}
          <div className={`lg:col-span-5 p-5 rounded-[20px] border shadow-sm ${prioritiesBg} flex flex-col justify-between gap-4`}>
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-bold uppercase tracking-[0.18em] ${isDark ? 'text-[#A6C8E2]' : 'text-[#142438]/70'}`}>
                    Today's Priorities
                  </span>
                  {pathway && (
                    <button
                      onClick={() => selectPathway('')}
                      className={`text-[10px] underline cursor-pointer ${isDark ? 'text-[#F4BAA3]' : 'text-[#142438]/80'}`}
                    >
                      Change pathway
                    </button>
                  )}
                </div>
                <h2 className={`text-lg font-bold ${textHeading}`} style={{ fontFamily: "'Manrope', system-ui, sans-serif" }}>
                  {priorityItems.length > 0 ? `${completedCount}/${priorityItems.length} completed` : (pathway ? `${pathway.replace('_', ' ')} focus` : nextMove.title)}
                </h2>
              </div>

              {/* Circular Progress Indicator */}
              <svg className="w-11 h-11 -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15" fill="none" stroke={isDark ? '#101C2C' : '#F4F0E2'} strokeWidth="3.5" />
                <circle
                  cx="18" cy="18" r="15" fill="none" stroke="#28658F" strokeWidth="3.5"
                  strokeDasharray={`${progressPct}, 100`} strokeLinecap="round"
                />
              </svg>
            </div>

            {priorityItems.length > 0 ? (
              <div className="space-y-2">
                {priorityItems.map(item => (
                  <div
                    key={item.id}
                    onClick={() => openPortal(item.tab)}
                    className={`p-3 rounded-2xl flex items-center justify-between gap-2 cursor-pointer transition-all duration-150 ${isDark ? 'bg-[#101C2C]' : 'bg-[#F4F0E2]'}`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <button
                        onClick={(e) => toggleCheck(item.id, e)}
                        className={`w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 cursor-pointer ${
                          item.done ? 'bg-[#28658F] border-[#28658F] text-white' : 'border-[#619DC6]'
                        }`}
                      >
                        {item.done && <Check className="w-3 h-3" />}
                      </button>
                      <div className="min-w-0">
                        <div className={`text-xs font-semibold truncate ${item.done ? 'line-through opacity-60' : textHeading}`}>
                          {item.title}
                        </div>
                        <div className={`text-[10px] ${textSecondary}`}>{item.category}</div>
                      </div>
                    </div>
                    <span className={`text-[10px] font-mono shrink-0 flex items-center gap-1 ${textSecondary}`}>
                      <Clock className="w-3 h-3" /> {item.eta}
                    </span>
                  </div>
                ))}
              </div>
            ) : !pathway ? (
              <div className={`p-4 rounded-2xl space-y-3 ${isDark ? 'bg-[#101C2C]' : 'bg-[#F4F0E2]'}`}>
                <p className={`text-xs ${textSecondary}`}>
                  Select your pathway to unlock tailored portals:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {PATHWAYS.map(p => (
                    <button
                      key={p.id}
                      onClick={() => selectPathway(p.id)}
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold cursor-pointer ${primaryBtn}`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {(PATHWAY_PORTALS[pathway] || PATHWAY_PORTALS.exploratory)
                  .map(pid => ALL_PORTALS.find(p => p.id === pid))
                  .filter(Boolean)
                  .map(portal => (
                    <div
                      key={portal.id}
                      onClick={() => openPortal(portal.id)}
                      className={`p-3 rounded-2xl flex items-center justify-between gap-2 cursor-pointer transition-all duration-150 ${isDark ? 'bg-[#101C2C] hover:bg-[#152336]' : 'bg-[#F4F0E2] hover:bg-[#EDE7D3]'}`}
                    >
                      <div className="min-w-0">
                        <div className={`text-xs font-semibold truncate ${textHeading}`}>{portal.name}</div>
                        <div className={`text-[10px] truncate ${textSecondary}`}>{portal.desc}</div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0 text-[#28658F]" />
                    </div>
                  ))}
              </div>
            )}

            {/* Inline Quick-Task Creator */}
            <form onSubmit={handleAddQuickTask} className="flex items-center gap-2 pt-1">
              <input
                value={quickTaskInput}
                onChange={(e) => setQuickTaskInput(e.target.value)}
                placeholder="+ Add quick study task..."
                className={`flex-1 px-3 py-2 rounded-xl text-xs outline-none ${isDark ? 'bg-[#101C2C] text-[#F4F0E2] placeholder:text-[#A6C8E2]/50' : 'bg-[#F4F0E2] text-[#142438] placeholder:text-[#475569]/70'}`}
              />
              <button type="submit" className={`px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer ${primaryBtn}`}>
                Add
              </button>
            </form>
          </div>
        </section>

        {/* ── 2. THE 6-STAGE ADAPTIVE OMIVERSE HUB (WITH STARTVERSE) ── */}
        <section className={`p-5 rounded-[20px] border shadow-sm ${bgSurface} space-y-4`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className={`text-[10px] font-bold uppercase tracking-[0.18em] ${textSecondary}`}>
                Zero-Knowledge Guided Operating System
              </span>
              <h2 className={`text-lg font-bold ${textHeading}`} style={{ fontFamily: "'Manrope', system-ui, sans-serif" }}>
                Omiverse Hub — {omiverseProfile?.knowledge === 'complete_beginner' ? 'Start at Startverse' : '6 Adaptive Stages'}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className={`inline-flex p-1 rounded-xl border ${isDark ? 'bg-[#101C2C] border-white/10' : 'bg-[#F4F0E2] border-[#142438]/10'}`}>
                {[
                  { id: 'guided', label: 'Guided Mode' },
                  { id: 'roadmap', label: 'Roadmap Mode' },
                  { id: 'explorer', label: 'Explorer Mode' }
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setNavMode(m.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      navMode === m.id ? primaryBtn : textSecondary
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowOnboarding(true)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${bgSurface} ${textHeading}`}
              >
                Personalize Journey
              </button>
            </div>
          </div>

          {omiverseProfile && (
            <div className={`p-3.5 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
              isDark ? 'bg-[#101C2C] border-[#619DC6]/30' : 'bg-[#F4F0E2] border-[#28658F]/25'
            }`}>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-lg bg-[#28658F] text-white font-bold">
                  Personalized Plan
                </span>
                <span className={`font-semibold ${textHeading}`}>
                  {omiverseProfile.year} · {omiverseProfile.branch}
                </span>
                <span className={textSecondary}>•</span>
                <span className={textSecondary}>
                  {omiverseProfile.knowledge === 'complete_beginner'
                    ? 'Complete Beginner'
                    : omiverseProfile.knowledge === 'some_basics'
                      ? 'Some Basics'
                      : 'Some Experience'}
                </span>
                <span className={textSecondary}>•</span>
                <span className={textSecondary}>{omiverseProfile.dailyMinutes} min/day</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  openPortal(
                    omiverseProfile.knowledge === 'complete_beginner'
                      ? 'mentor'
                      : omiverseProfile.knowledge === 'some_basics'
                        ? 'learning-hub'
                        : 'simulation'
                  )
                }
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${primaryBtn}`}
              >
                Start Recommended Step <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            {[
              { step: '01', name: 'Startverse', desc: 'Digital literacy, basics & guided first steps', tab: 'mentor' },
              { step: '02', name: 'Learnverse', desc: 'Notes, Syllabus, AI Solver & BoloClass', tab: 'learning-hub' },
              { step: '03', name: 'Codeverse', desc: 'Coding Practice, Code Arena & CodeCinema', tab: 'coding-practice' },
              { step: '04', name: 'Buildverse', desc: 'Real-World Projects & Portfolio', tab: 'simulation' },
              { step: '05', name: 'Careerverse', desc: 'Placement Commander, Resume & Mock Interviews', tab: 'placement-commander' },
              { step: '06', name: 'Connectverse', desc: 'Internships, Hackathons & Campus Drives', tab: 'internships' }
            ].map((v) => (
              <button
                key={v.step}
                type="button"
                onClick={() => openPortal(v.tab)}
                className={`text-left p-4 rounded-2xl border transition-all duration-150 cursor-pointer hover:-translate-y-0.5 ${
                  isDark ? 'bg-[#101C2C] border-white/10 hover:border-[#619DC6]' : 'bg-[#F4F0E2] border-[#142438]/10 hover:border-[#28658F]'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#28658F]">
                    Step {v.step}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#619DC6]" />
                </div>
                <div className={`text-sm font-bold ${textHeading}`}>{v.name}</div>
                <div className={`text-[11px] mt-1 leading-relaxed ${textSecondary}`}>{v.desc}</div>
              </button>
            ))}
          </div>

          {navMode === 'roadmap' && (
            <div className="pt-3 border-t border-[#142438]/10 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { yr: 'YEAR 01', title: 'Discover & Learn', sem: 'Sem 1–2 · Foundation', outcome: 'Confident beginner' },
                  { yr: 'YEAR 02', title: 'Explore & Develop', sem: 'Sem 3–4 · Skill Development', outcome: 'Skilled explorer' },
                  { yr: 'YEAR 03', title: 'Build & Specialize', sem: 'Sem 5–6 · Professional', outcome: 'Industry-ready builder' },
                  { yr: 'YEAR 04', title: 'Prepare & Achieve', sem: 'Sem 7–8 · Career Execution', outcome: 'Career-ready graduate' }
                ].map((y) => (
                  <div
                    key={y.yr}
                    className={`p-3.5 rounded-2xl border ${isDark ? 'bg-[#101C2C] border-white/10' : 'bg-[#F4F0E2] border-[#142438]/10'}`}
                  >
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#28658F]">{y.yr} · {y.sem}</div>
                    <div className={`text-sm font-bold mt-1 ${textHeading}`}>{y.title}</div>
                    <div className={`text-[11px] mt-1 ${textSecondary}`}>Outcome: {y.outcome}</div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-9 gap-2 pt-2">
                {[
                  { n: '01', title: 'Enter Lumixora', sub: 'Personalized onboarding', action: () => setShowOnboarding(true) },
                  { n: '02', title: 'Starting Point', sub: 'Knowledge & interests', action: () => setShowOnboarding(true) },
                  { n: '03', title: 'Your Roadmap', sub: 'Academic & career goals', tab: 'career-roadmap' },
                  { n: '04', title: 'Do Today', sub: 'One clear activity', tab: 'tasks' },
                  { n: '05', title: 'Learn → Practice', sub: 'Connected portals', tab: 'learning-hub' },
                  { n: '06', title: 'Build → Validate', sub: 'Measurable outcomes', tab: 'simulation' },
                  { n: '07', title: 'Student DNA', sub: 'Unified progress', action: () => setPassportOpen(true) },
                  { n: '08', title: 'Opportunities', sub: 'Placement intelligence', tab: 'placement-commander' },
                  { n: '09', title: 'Achieve Goals', sub: 'Jobs, MS or startup', tab: 'internships' }
                ].map((wf) => (
                  <button
                    key={wf.n}
                    type="button"
                    onClick={() => (wf.action ? wf.action() : openPortal(wf.tab))}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer transition-colors ${
                      isDark ? 'bg-[#101C2C] border-white/10 hover:border-[#619DC6]' : 'bg-[#F4F0E2] border-[#142438]/10 hover:border-[#28658F]'
                    }`}
                  >
                    <div className="text-[10px] font-bold text-[#28658F]">{wf.n}</div>
                    <div className={`text-[11px] font-bold mt-0.5 ${textHeading}`}>{wf.title}</div>
                    <div className={`text-[10px] mt-0.5 ${textSecondary}`}>{wf.sub}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        <OmiverseGuidedOnboarding
          isOpen={showOnboarding}
          onClose={() => setShowOnboarding(false)}
          initialProfile={omiverseProfile}
          onComplete={(prof) => {
            setOmiverseProfile(prof);
            try {
              localStorage.setItem(`lumixora_omiverse_profile_${userId}`, JSON.stringify(prof));
            } catch {
              // ignore
            }
          }}
        />

        {/* Smart Resume Strip (Recently Visited) */}
        {recentIds.length > 0 && (
          <section className="flex flex-wrap items-center gap-2">
            <span className={`text-[11px] font-semibold uppercase tracking-wider ${textSecondary}`}>
              Recently Visited:
            </span>
            {recentIds.slice(0, 4).map(id => ALL_PORTALS.find(p => p.id === id)).filter(Boolean).map(portal => (
              <button
                key={portal.id}
                onClick={() => openPortal(portal.id)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-medium ${bgSurface} ${textHeading} hover:opacity-85 cursor-pointer flex items-center gap-1.5`}
              >
                <span>{portal.name}</span>
                <ArrowRight className="w-3 h-3 text-[#619DC6]" />
              </button>
            ))}
          </section>
        )}

        {/* Pinned Portals */}
        {pinnedIds.length > 0 && (
          <section className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {pinnedIds.map(id => ALL_PORTALS.find(p => p.id === id)).filter(Boolean).map(portal => (
              <div
                key={portal.id}
                onClick={() => openPortal(portal.id)}
                className={`p-3 rounded-2xl border shadow-sm ${bgSurface} flex items-center justify-between gap-2 cursor-pointer`}
              >
                <div className="min-w-0">
                  <div className={`text-xs font-semibold truncate ${textHeading}`}>{portal.name}</div>
                  <div className={`text-[10px] truncate ${textSecondary}`}>{portal.categoryLabel}</div>
                </div>
                <button onClick={(e) => togglePin(portal.id, e)} className={`p-1 ${textSecondary} cursor-pointer`}>
                  <PinOff className="w-3 h-3" />
                </button>
              </div>
            ))}
          </section>
        )}

        {/* Connected 36-Portal Workspace */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className={`text-sm font-bold ${textHeading}`} style={{ fontFamily: "'Manrope', system-ui, sans-serif" }}>
              Connected Workspace <span className={`ml-2 text-xs font-normal ${textSecondary}`}>36 portals</span>
            </h2>
            <div className="flex flex-wrap gap-1">
              {[{ id: 'all', label: 'All' }, ...PORTAL_CATEGORIES].map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3 py-1 rounded-xl text-xs font-medium cursor-pointer transition-all duration-150 ${
                    activeCategory === cat.id ? primaryBtn : `${bgSurface} border ${textSecondary}`
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            {visibleCategories.map(cat => {
              const isExpanded = activeCategory !== 'all' || expandedCat === cat.id;
              return (
                <div key={cat.id} className={`rounded-[20px] border shadow-sm ${bgSurface} overflow-hidden`}>
                  <button
                    onClick={() => setExpandedCat(isExpanded && activeCategory === 'all' ? null : cat.id)}
                    className="w-full px-5 py-3.5 flex items-center justify-between text-left cursor-pointer"
                  >
                    <span className={`text-xs font-bold ${textHeading}`}>
                      {cat.label} <span className={`ml-2 font-normal ${textSecondary}`}>{cat.portals.length} tools</span>
                    </span>
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                  {isExpanded && (
                    <div className="px-5 pb-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 border-t border-current/10 pt-3">
                      {cat.portals.map(portal => {
                        const isPinned = pinnedIds.includes(portal.id);
                        return (
                          <div
                            key={portal.id}
                            onClick={() => openPortal(portal.id)}
                            className={`p-3 rounded-2xl ${bgElevated} flex items-center justify-between gap-2 cursor-pointer hover:opacity-90`}
                          >
                            <div className="min-w-0">
                              <div className={`text-xs font-semibold truncate ${textHeading}`}>{portal.name}</div>
                              <div className={`text-[11px] truncate ${textSecondary}`}>{portal.desc}</div>
                            </div>
                            <button
                              onClick={(e) => togglePin(portal.id, e)}
                              className={`p-1 rounded-lg shrink-0 cursor-pointer ${isPinned ? 'text-[#28658F]' : textSecondary}`}
                            >
                              <Pin className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Ctrl+K Command Palette */}
      {cmdOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center pt-20 px-4">
          <div className={`w-full max-w-xl rounded-[20px] border ${bgSurface} shadow-2xl overflow-hidden`}>
            <div className="flex items-center gap-3 px-4 py-3 border-b border-current/10">
              <Search className={`w-4 h-4 ${textSecondary}`} />
              <input
                ref={cmdInputRef}
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Search any of the 36 portals..."
                className="flex-1 bg-transparent text-sm outline-none"
              />
              <button onClick={() => setCmdOpen(false)} className="p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {filteredPortals.map(portal => (
                <button
                  key={portal.id}
                  onClick={() => openPortal(portal.id)}
                  className="w-full px-3 py-2 rounded-xl flex items-center justify-between text-left hover:bg-current/5 cursor-pointer"
                >
                  <div>
                    <div className={`text-xs font-semibold ${textHeading}`}>{portal.name}</div>
                    <div className={`text-[11px] ${textSecondary}`}>{portal.categoryLabel} · {portal.desc}</div>
                  </div>
                  <ArrowRight className={`w-3.5 h-3.5 ${textSecondary}`} />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Graduation Passport Modal */}
      {passportOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-[20px] border ${bgSurface} p-5 space-y-4 shadow-2xl`}>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#619DC6]">Graduation Passport</div>
                <h3 className={`text-base font-bold mt-0.5 ${textHeading}`}>{firstName} · {collegeName}</h3>
              </div>
              <button onClick={() => setPassportOpen(false)} className="p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              {skillDna.map(item => (
                <div key={item.label} className={`p-3 rounded-xl ${bgElevated} flex items-center justify-between text-xs`}>
                  <span className={textSecondary}>{item.label}</span>
                  <span className={`font-semibold ${textHeading}`}>{item.value}</span>
                </div>
              ))}
            </div>
            <button
              onClick={handleExportPassport}
              className={`w-full py-2.5 rounded-2xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${primaryBtn}`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Passport JSON</span>
            </button>
          </div>
        </div>
      )}

      {/* Integrated Compass AI Drawer */}
      {mentorOpen && (
        <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md border-l border-current/10 shadow-2xl flex flex-col">
          <div className={`flex-1 flex flex-col ${bgSurface} h-full`}>
            <div className="px-5 py-4 border-b border-current/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#619DC6]" />
                <span className={`text-sm font-bold ${textHeading}`}>Compass AI</span>
              </div>
              <button onClick={() => setMentorOpen(false)} className="p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {mentorMessages.map((m, i) => (
                <div key={i} className={`p-3 rounded-2xl text-xs leading-relaxed ${m.role === 'user' ? `${primaryBtn} ml-8` : `${bgElevated} mr-8 ${textHeading}`}`}>
                  {m.text}
                </div>
              ))}
              {mentorLoading && (
                <div className={`p-3 rounded-2xl text-xs ${bgElevated} mr-8 flex items-center gap-2`}>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Thinking...</span>
                </div>
              )}
            </div>
            <form onSubmit={handleAskMentor} className="p-4 border-t border-current/10 flex gap-2">
              <input
                value={mentorInput}
                onChange={(e) => setMentorInput(e.target.value)}
                placeholder="Ask Compass AI..."
                className={`flex-1 px-3 py-2 rounded-2xl text-xs outline-none ${bgElevated}`}
              />
              <button type="submit" className={`px-3 py-2 rounded-2xl ${primaryBtn} cursor-pointer`}>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      )}

      <VyomraProveModal
        isOpen={isProveModalOpen}
        onClose={() => setIsProveModalOpen(false)}
        onNavigateTab={setActiveTab}
        user={user}
      />
    </div>
  );
}
