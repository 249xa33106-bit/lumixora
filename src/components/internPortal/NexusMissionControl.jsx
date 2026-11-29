import React, { useState, useMemo } from 'react';
import {
  Sparkles, Calendar, ArrowRight, Award,
  TrendingUp, Users, Send,
  Video, ChevronRight, Compass, Check,
  Plus, X, MessageSquare, Play, Layers,
  ChevronDown, Box, CheckSquare, Square
} from 'lucide-react';
import Lumixora3DEmblemCanvas from './Lumixora3DEmblemCanvas';

export default function NexusMissionControl({
  session,
  activeRole,
  onNavigateTab,
  _allottedTasks = [],
  submissions = [],
  _selectedMissions = [],
  isFounder: propIsFounder,
  onOpenPostTaskModal,
  isLightMode = false,
  _setIsLightMode,
  onSelectRole
}) {
  // Founder identification
  const isFounder = useMemo(() => {
    if (propIsFounder !== undefined) return Boolean(propIsFounder);
    const email = (session?.email || '').toLowerCase().trim();
    const id = (session?.id || '').toLowerCase().trim();
    return (
      session?.isFounder === true ||
      session?.role === 'founder' ||
      email.includes('sowban') ||
      email.includes('founder') ||
      email.includes('249xa33106') ||
      id.includes('founder') ||
      id.includes('249xa33106')
    );
  }, [propIsFounder, session]);

  // Video modal for "The Lumixora Journey - Intern Edition"
  const [showVideoModal, setShowVideoModal] = useState(false);

  // Department dropdown toggle
  const [showDeptDropdown, setShowDeptDropdown] = useState(false);

  // Interactive Checklist states for "This Week's Focus"
  const [checkedFocusTasks, setCheckedFocusTasks] = useState(() => {
    try {
      const saved = localStorage.getItem(`lumixora_focus_tasks_${session?.id || 'guest'}`);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const toggleFocusTask = (taskId) => {
    const next = { ...checkedFocusTasks, [taskId]: !checkedFocusTasks[taskId] };
    setCheckedFocusTasks(next);
    try {
      localStorage.setItem(`lumixora_focus_tasks_${session?.id || 'guest'}`, JSON.stringify(next));
    } catch {}
  };

  // Real-time calculation of authentic stats
  const completedCount = submissions.filter(s => s.status === 'approved' || (s.score && Number(s.score) >= 70)).length;
  const submittedCount = submissions.length;
  const tasksDisplay = `${completedCount} / 2`;
  const deliverablesPercent = Math.min(100, Math.round((completedCount / 2) * 100));

  // 4 Department Tracks Specification
  const ALL_DEPARTMENTS = [
    {
      id: 'software_testing',
      name: 'Software Testing',
      shortTitle: 'Software Testing',
      leadName: 'Shaik Sowban',
      leadRole: 'Founder & System Architect',
      leadAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      badge: 'Engineering Track',
      color: '#18B8AC',
      focusTasks: [
        { id: 'st_task_1', title: 'Test assigned module and report issues', priority: 'High', priorityColor: '#F5D6A8' },
        { id: 'st_task_2', title: 'Create a test scenario & documentation', priority: 'Medium', priorityColor: '#18B8AC' }
      ]
    },
    {
      id: 'research',
      name: 'Research & Architecture',
      shortTitle: 'Research',
      leadName: 'Shaik Sowban',
      leadRole: 'Founder & Principal Researcher',
      leadAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      badge: 'Product Strategy Track',
      color: '#8B5CF6',
      focusTasks: [
        { id: 'rs_task_1', title: 'Analyze Top 10 EdTech competitive moats', priority: 'High', priorityColor: '#F5D6A8' },
        { id: 'rs_task_2', title: 'Synthesize student placement retention loops', priority: 'Medium', priorityColor: '#18B8AC' }
      ]
    },
    {
      id: 'marketing',
      name: 'Campus Marketing',
      shortTitle: 'Marketing',
      leadName: 'Shaik Sowban',
      leadRole: 'Founder & Growth Director',
      leadAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      badge: 'Growth Track',
      color: '#F59E0B',
      focusTasks: [
        { id: 'mk_task_1', title: 'Coordinate Rayalaseema campus ambassador drive', priority: 'High', priorityColor: '#F5D6A8' },
        { id: 'mk_task_2', title: 'Draft weekly outreach sprint newsletter', priority: 'Medium', priorityColor: '#18B8AC' }
      ]
    },
    {
      id: 'content_creation',
      name: 'Content Creation',
      shortTitle: 'Content Creation',
      leadName: 'Shaik Sowban',
      leadRole: 'Founder & Creative Director',
      leadAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      badge: 'Media Track',
      color: '#EC4899',
      focusTasks: [
        { id: 'cc_task_1', title: 'Produce Lumixora 60s feature showcase reel', priority: 'High', priorityColor: '#F5D6A8' },
        { id: 'cc_task_2', title: 'Design student community announcement visual kit', priority: 'Medium', priorityColor: '#18B8AC' }
      ]
    }
  ];

  const currentDept = ALL_DEPARTMENTS.find(d => d.id === activeRole?.id) || ALL_DEPARTMENTS[0];
  const focusTasks = currentDept.focusTasks;

  // Real-time timeline calculations (Week 01 starts Dec 1, 2026)
  const timelineStages = [
    {
      id: 'allocation',
      title: 'Task Allocation',
      date: 'Dec 1',
      status: 'completed',
      detail: 'Sprint tasks allotted across all 4 departments'
    },
    {
      id: 'in_progress',
      title: 'In Progress',
      date: 'Dec 1 – Dec 6',
      status: 'active',
      detail: 'Complete 2 out of 3 assigned deliverables'
    },
    {
      id: 'submission',
      title: 'Submission',
      date: 'Dec 6',
      status: submittedCount >= 2 ? 'completed' : 'upcoming',
      detail: 'Deliverable links submitted to review vault'
    },
    {
      id: 'evaluation',
      title: 'Evaluation',
      date: 'Dec 7',
      status: completedCount >= 2 ? 'completed' : 'upcoming',
      detail: 'Founder Shaik Sowban rubric assessment & score'
    }
  ];

  // Colors mapping based on theme
  const theme = {
    bg: isLightMode ? '#F4F7F6' : '#071C20',
    surface: isLightMode ? '#E8EFEB' : '#102B30',
    card: isLightMode ? '#FFFFFF' : '#15363A',
    cardInner: isLightMode ? '#F6FAF8' : '#0D2529',
    accentTeal: isLightMode ? '#0E847B' : '#18B8AC',
    accentChampagne: isLightMode ? '#C99450' : '#F5D6A8',
    textPrimary: isLightMode ? '#0D2529' : '#F8F6F0',
    textSecondary: isLightMode ? '#4D6D70' : '#A1B8B9',
    border: isLightMode ? '#D0DFDE' : '#29494C',
    borderHover: isLightMode ? '#A9C4C2' : '#3C6468',
  };

  return (
    <div
      className="space-y-6 transition-colors duration-300 font-sans pb-12"
      style={{ color: theme.textPrimary }}
    >
      {/* ── 1. HERO SECTION: 3D Innovation Studio ── */}
      <section
        className="relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10 transition-all duration-300"
        style={{
          backgroundColor: theme.surface,
          border: `1px solid ${theme.border}`,
          boxShadow: '0 20px 40px -15px rgba(0,0,0,0.45)'
        }}
      >
        {/* Natural Atmospheric Ambient Lighting Backdrops */}
        <div
          className="absolute -top-24 -left-24 w-96 h-96 rounded-full blur-[140px] pointer-events-none opacity-40"
          style={{ backgroundColor: theme.accentTeal }}
        />
        <div
          className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full blur-[140px] pointer-events-none opacity-30"
          style={{ backgroundColor: theme.accentChampagne }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Headline, Subtitle, & Executive Actions */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-mono font-bold tracking-wider"
              style={{
                backgroundColor: isLightMode ? 'rgba(14,132,123,0.1)' : 'rgba(24,184,172,0.12)',
                borderColor: theme.accentTeal,
                color: theme.accentTeal
              }}
            >
              <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: theme.accentTeal }} />
              <span>Intern Command Center</span>
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.15]" style={{ color: theme.textPrimary }}>
                Build • Collaborate • <span style={{ color: theme.accentTeal }} className="italic font-serif">Deliver</span>
              </h1>
              <p className="text-sm sm:text-base max-w-xl leading-relaxed" style={{ color: theme.textSecondary }}>
                The unified intern workspace to plan, work, submit, and grow with Lumixora.
              </p>
            </div>

            {/* Actions: Post Weekly Task (Founder) & Explore Workspace */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {isFounder ? (
                <button
                  onClick={onOpenPostTaskModal}
                  className="px-6 py-3 rounded-full font-bold text-sm flex items-center gap-2 transition-all cursor-pointer shadow-lg hover:brightness-105 active:scale-95"
                  style={{
                    backgroundColor: theme.accentChampagne,
                    color: '#071C20',
                    boxShadow: '0 8px 24px -6px rgba(245,214,168,0.3)'
                  }}
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>Post Weekly Task</span>
                </button>
              ) : (
                <button
                  onClick={() => onNavigateTab('weekly_missions')}
                  className="px-6 py-3 rounded-full font-bold text-sm flex items-center gap-2 transition-all cursor-pointer shadow-lg hover:brightness-105 active:scale-95"
                  style={{
                    backgroundColor: theme.accentChampagne,
                    color: '#071C20',
                    boxShadow: '0 8px 24px -6px rgba(245,214,168,0.3)'
                  }}
                >
                  <Sparkles className="w-4 h-4 stroke-[2.5]" />
                  <span>Submit Weekly Mission</span>
                </button>
              )}

              <button
                onClick={() => onNavigateTab('department_workspace')}
                className="px-6 py-3 rounded-full font-semibold text-sm flex items-center gap-2 border transition-all cursor-pointer hover:bg-white/5 active:scale-95"
                style={{
                  backgroundColor: isLightMode ? '#FFFFFF' : 'rgba(21,54,58,0.5)',
                  borderColor: theme.border,
                  color: theme.textPrimary
                }}
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Explore Workspace</span>
              </button>
            </div>
          </div>

          {/* Right Column: Real 3D Emblem WebGL Experience */}
          <div className="lg:col-span-5 flex items-center justify-center relative">
            <Lumixora3DEmblemCanvas isLightMode={isLightMode} />
          </div>
        </div>
      </section>

      {/* ── 2. PERFORMANCE OVERVIEW: 4 Dimensional Metric Cards ── */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Scholars */}
        <div
          className="p-5 rounded-2xl border transition-all hover:-translate-y-0.5 duration-200"
          style={{
            backgroundColor: theme.card,
            borderColor: theme.border,
            boxShadow: '0 8px 20px -8px rgba(0,0,0,0.3)'
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{
                backgroundColor: isLightMode ? 'rgba(14,132,123,0.12)' : 'rgba(24,184,172,0.15)',
                color: theme.accentTeal
              }}
            >
              <Users className="w-5 h-5" />
            </div>
            {/* Sparkline curve preview */}
            <svg className="w-14 h-6 overflow-visible" viewBox="0 0 56 24">
              <path
                d="M 2 18 Q 14 20, 24 10 T 44 8 T 54 4"
                fill="none"
                stroke={theme.accentTeal}
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="space-y-0.5">
            <div className="text-2xl sm:text-3xl font-black tracking-tight" style={{ color: theme.textPrimary }}>
              20
            </div>
            <div className="text-xs font-semibold" style={{ color: theme.textSecondary }}>
              Selected Scholars
            </div>
            <div className="text-[11px] font-mono font-bold pt-1 flex items-center gap-1" style={{ color: theme.accentTeal }}>
              <span>Batch 01 Active Cohort</span>
            </div>
          </div>
        </div>

        {/* Metric 2: Departments */}
        <div
          className="p-5 rounded-2xl border transition-all hover:-translate-y-0.5 duration-200"
          style={{
            backgroundColor: theme.card,
            borderColor: theme.border,
            boxShadow: '0 8px 20px -8px rgba(0,0,0,0.3)'
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{
                backgroundColor: isLightMode ? 'rgba(201,148,80,0.15)' : 'rgba(245,214,168,0.15)',
                color: theme.accentChampagne
              }}
            >
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="space-y-0.5">
            <div className="text-2xl sm:text-3xl font-black tracking-tight" style={{ color: theme.textPrimary }}>
              4
            </div>
            <div className="text-xs font-semibold" style={{ color: theme.textSecondary }}>
              Departments
            </div>
            <div className="text-[11px] font-mono pt-1" style={{ color: theme.textSecondary }}>
              Testing • Research • Mkting • Content
            </div>
          </div>
        </div>

        {/* Metric 3: Active Sprint */}
        <div
          className="p-5 rounded-2xl border transition-all hover:-translate-y-0.5 duration-200"
          style={{
            backgroundColor: theme.card,
            borderColor: theme.border,
            boxShadow: '0 8px 20px -8px rgba(0,0,0,0.3)'
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{
                backgroundColor: isLightMode ? 'rgba(14,132,123,0.12)' : 'rgba(24,184,172,0.15)',
                color: theme.accentTeal
              }}
            >
              <Calendar className="w-5 h-5" />
            </div>
            <span
              className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider"
              style={{
                backgroundColor: isLightMode ? 'rgba(14,132,123,0.15)' : 'rgba(24,184,172,0.2)',
                color: theme.accentTeal,
                border: `1px solid ${theme.accentTeal}`
              }}
            >
              Live
            </span>
          </div>
          <div className="space-y-0.5">
            <div className="text-2xl sm:text-3xl font-black tracking-tight" style={{ color: theme.textPrimary }}>
              Week 01
            </div>
            <div className="text-xs font-semibold" style={{ color: theme.textSecondary }}>
              Active Sprint
            </div>
            <div className="text-[11px] font-mono pt-1" style={{ color: theme.textSecondary }}>
              Dec 1 – Dec 7, 2026
            </div>
          </div>
        </div>

        {/* Metric 4: Sprint Deliverables */}
        <div
          className="p-5 rounded-2xl border transition-all hover:-translate-y-0.5 duration-200"
          style={{
            backgroundColor: theme.card,
            borderColor: theme.border,
            boxShadow: '0 8px 20px -8px rgba(0,0,0,0.3)'
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{
                backgroundColor: isLightMode ? 'rgba(14,132,123,0.12)' : 'rgba(24,184,172,0.15)',
                color: theme.accentTeal
              }}
            >
              <Box className="w-5 h-5" />
            </div>
            {/* Circular progress badge */}
            <div
              className="w-7 h-7 rounded-full border-2 flex items-center justify-center text-[10px] font-mono font-bold"
              style={{
                borderColor: completedCount >= 2 ? theme.accentTeal : theme.border,
                color: completedCount >= 2 ? theme.accentTeal : theme.textSecondary
              }}
            >
              {deliverablesPercent}%
            </div>
          </div>
          <div className="space-y-0.5">
            <div className="text-2xl sm:text-3xl font-black tracking-tight" style={{ color: theme.textPrimary }}>
              {tasksDisplay}
            </div>
            <div className="text-xs font-semibold" style={{ color: theme.textSecondary }}>
              Sprint Deliverables
            </div>
            <div className="text-[11px] font-mono pt-1" style={{ color: completedCount >= 2 ? theme.accentTeal : theme.accentChampagne }}>
              {completedCount >= 2 ? 'Sprint quota fulfilled ✓' : `${2 - completedCount} more needed this week`}
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. MIDDLE BENTO ROW + SPRINT TIMELINE WIDGET ── */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column (8 cols): 3 Bento Workspace Cards */}
        <div className="lg:col-span-8 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Card A: Your Department */}
            <div
              className="p-5 rounded-2xl border flex flex-col justify-between space-y-4 relative"
              style={{
                backgroundColor: theme.card,
                borderColor: theme.border,
                boxShadow: '0 8px 20px -8px rgba(0,0,0,0.3)'
              }}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-mono font-black"
                    style={{
                      backgroundColor: isLightMode ? 'rgba(14,132,123,0.12)' : 'rgba(24,184,172,0.15)',
                      color: theme.accentTeal
                    }}
                  >
                    &lt;/&gt;
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: isLightMode ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.06)',
                      color: theme.textSecondary
                    }}
                  >
                    {currentDept.badge}
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="text-xs font-medium uppercase tracking-wider font-mono" style={{ color: theme.textSecondary }}>
                    Your Department
                  </span>
                  {/* Department Switcher Dropdown */}
                  <div className="relative">
                    <button
                      onClick={() => setShowDeptDropdown(!showDeptDropdown)}
                      className="text-lg font-black flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
                      style={{ color: theme.textPrimary }}
                    >
                      <span>{currentDept.name}</span>
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    </button>

                    {showDeptDropdown && (
                      <div
                        className="absolute top-full left-0 mt-2 w-64 rounded-xl border p-2 z-30 shadow-2xl backdrop-blur-xl space-y-1"
                        style={{
                          backgroundColor: isLightMode ? '#FFFFFF' : '#102B30',
                          borderColor: theme.border
                        }}
                      >
                        {ALL_DEPARTMENTS.map(d => (
                          <button
                            key={d.id}
                            onClick={() => {
                              if (onSelectRole) onSelectRole(d);
                              setShowDeptDropdown(false);
                            }}
                            className={`w-full text-left px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-between ${
                              currentDept.id === d.id ? 'bg-white/10' : 'hover:bg-white/5'
                            }`}
                            style={{ color: currentDept.id === d.id ? theme.accentTeal : theme.textPrimary }}
                          >
                            <span>{d.name}</span>
                            {currentDept.id === d.id && <Check className="w-3.5 h-3.5" />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Mentor Block Footer */}
              <div
                className="pt-3 border-t flex items-center justify-between"
                style={{ borderColor: isLightMode ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.06)' }}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-8 h-8 rounded-full border-2 overflow-hidden flex items-center justify-center font-bold text-xs"
                    style={{ borderColor: theme.accentChampagne, backgroundColor: theme.accentChampagne, color: '#071C20' }}
                  >
                    SS
                  </div>
                  <div>
                    <span className="text-xs font-bold block" style={{ color: theme.textPrimary }}>
                      {currentDept.leadName}
                    </span>
                    <span className="text-[10px] font-mono block" style={{ color: theme.textSecondary }}>
                      Department Mentor
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => onNavigateTab('ai_mentor')}
                  className="px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 border transition-all cursor-pointer hover:bg-white/5"
                  style={{
                    borderColor: theme.border,
                    color: theme.textPrimary
                  }}
                >
                  <MessageSquare className="w-3 h-3 text-cyan-400" />
                  <span>Chat</span>
                </button>
              </div>
            </div>

            {/* Card B: This Week's Focus */}
            <div
              className="p-5 rounded-2xl border flex flex-col justify-between space-y-4"
              style={{
                backgroundColor: theme.card,
                borderColor: theme.border,
                boxShadow: '0 8px 20px -8px rgba(0,0,0,0.3)'
              }}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => onNavigateTab('weekly_missions')}
                    className="flex items-center gap-2 font-black text-sm hover:underline cursor-pointer"
                    style={{ color: theme.textPrimary }}
                  >
                    <span className="text-base">🎯</span>
                    <span>This Week's Focus</span>
                    <ArrowRight className="w-3.5 h-3.5" style={{ color: theme.accentTeal }} />
                  </button>
                  <span className="text-[10px] font-mono" style={{ color: theme.textSecondary }}>
                    2 tasks required
                  </span>
                </div>

                {/* Focus Tasks Checklist */}
                <div className="space-y-2.5">
                  {focusTasks.map(task => {
                    const isChecked = Boolean(checkedFocusTasks[task.id]);
                    return (
                      <div
                        key={task.id}
                        onClick={() => toggleFocusTask(task.id)}
                        className="p-2.5 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition-all hover:bg-white/5"
                        style={{
                          backgroundColor: isLightMode ? '#F9FBFA' : '#0D2529',
                          borderColor: isChecked ? theme.accentTeal : theme.border
                        }}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {isChecked ? (
                            <CheckSquare className="w-4 h-4 shrink-0" style={{ color: theme.accentTeal }} />
                          ) : (
                            <Square className="w-4 h-4 shrink-0 text-slate-500" />
                          )}
                          <span
                            className={`text-xs font-semibold leading-snug truncate ${isChecked ? 'line-through opacity-60' : ''}`}
                            style={{ color: theme.textPrimary }}
                          >
                            {task.title}
                          </span>
                        </div>
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-mono font-bold shrink-0"
                          style={{
                            backgroundColor: task.priority === 'High' ? 'rgba(245,214,168,0.2)' : 'rgba(24,184,172,0.2)',
                            color: task.priority === 'High' ? theme.accentChampagne : theme.accentTeal
                          }}
                        >
                          {task.priority}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between text-[11px] font-mono" style={{ color: theme.textSecondary }}>
                <span>Sprint progress: {completedCount}/2 verified</span>
                <button
                  onClick={() => onNavigateTab('weekly_missions')}
                  className="font-bold hover:underline"
                  style={{ color: theme.accentTeal }}
                >
                  View all missions →
                </button>
              </div>
            </div>
          </div>

          {/* Card C: The Lumixora Journey (Intern Edition Media Showcase) */}
          <div
            className="relative overflow-hidden rounded-2xl border p-6 sm:p-7 shadow-xl flex flex-col justify-between min-h-[190px] group cursor-pointer"
            onClick={() => setShowVideoModal(true)}
            style={{
              borderColor: theme.border,
              background: `linear-gradient(135deg, rgba(7,28,32,0.85) 0%, rgba(16,43,48,0.7) 100%), url('https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200&auto=format&fit=crop&q=80') center/cover no-repeat`
            }}
          >
            <div className="relative z-10 space-y-1 max-w-md">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-300 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-500/30">
                Flagship Documentary · Batch 01
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                The Lumixora Journey
              </h3>
              <p className="text-xs text-slate-300 font-mono">
                Intern Edition • Build. Collaborate. Deliver.
              </p>
            </div>

            {/* Play Button Indicator */}
            <div className="relative z-10 flex items-center gap-3 pt-4">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center transition-all group-hover:scale-110 shadow-lg shadow-cyan-500/30"
                style={{ backgroundColor: theme.accentChampagne, color: '#071C20' }}
              >
                <Play className="w-5 h-5 fill-current ml-0.5" />
              </div>
              <span className="text-xs font-bold text-white group-hover:underline">
                Watch Orientation Keynote (4 mins)
              </span>
            </div>
          </div>
        </div>

        {/* Right Column (4 cols): Week 01 Sprint Vertical Timeline Widget */}
        <div
          className="lg:col-span-4 p-6 rounded-2xl border flex flex-col justify-between space-y-6"
          style={{
            backgroundColor: theme.card,
            borderColor: theme.border,
            boxShadow: '0 12px 30px -10px rgba(0,0,0,0.35)'
          }}
        >
          <div className="space-y-4">
            {/* Timeline Header */}
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: theme.border }}>
              <div className="flex items-center gap-2.5">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{
                    backgroundColor: isLightMode ? 'rgba(14,132,123,0.12)' : 'rgba(24,184,172,0.15)',
                    color: theme.accentTeal
                  }}
                >
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold" style={{ color: theme.textPrimary }}>
                    Week 01 Sprint
                  </h4>
                  <span className="text-[11px] font-mono" style={{ color: theme.textSecondary }}>
                    Dec 1 – Dec 7
                  </span>
                </div>
              </div>

              <span
                className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full"
                style={{
                  backgroundColor: isLightMode ? 'rgba(14,132,123,0.1)' : 'rgba(24,184,172,0.15)',
                  color: theme.accentTeal
                }}
              >
                Sprint 1/6
              </span>
            </div>

            {/* Vertical Stepper Timeline */}
            <div className="space-y-4 relative pl-6 before:content-[''] before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#29494C]">
              {timelineStages.map((stage) => {
                const isCompleted = stage.status === 'completed';
                const isActive = stage.status === 'active';

                return (
                  <div key={stage.id} className="relative group">
                    {/* Stepper Dot */}
                    <div
                      className={`absolute -left-6 top-1 w-5 h-5 rounded-full flex items-center justify-center border-2 transition-all ${
                        isCompleted
                          ? 'bg-[#18B8AC] border-[#18B8AC] text-slate-950'
                          : isActive
                          ? 'bg-[#15363A] border-[#18B8AC] ring-4 ring-[#18B8AC]/20'
                          : 'bg-[#102B30] border-[#29494C] text-slate-500'
                      }`}
                    >
                      {isCompleted ? (
                        <Check className="w-3 h-3 stroke-[3]" />
                      ) : isActive ? (
                        <div className="w-1.5 h-1.5 rounded-full bg-[#18B8AC] animate-ping" />
                      ) : null}
                    </div>

                    {/* Stepper Content */}
                    <div className="space-y-0.5">
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-xs font-bold ${isActive ? 'text-white font-black' : ''}`}
                          style={{ color: isActive ? theme.accentTeal : theme.textPrimary }}
                        >
                          {stage.title}
                        </span>
                        <span className="text-[10px] font-mono" style={{ color: theme.textSecondary }}>
                          {stage.date}
                        </span>
                      </div>
                      <p className="text-[11px] leading-snug" style={{ color: theme.textSecondary }}>
                        {stage.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer Progress Indicator */}
          <div
            className="p-3.5 rounded-xl border space-y-2"
            style={{
              backgroundColor: isLightMode ? '#F9FBFA' : '#0D2529',
              borderColor: theme.border
            }}
          >
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="font-semibold" style={{ color: theme.textSecondary }}>Sprint Deliverables:</span>
              <span className="font-bold" style={{ color: theme.accentTeal }}>{tasksDisplay} Completed</span>
            </div>
            <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${deliverablesPercent}%`,
                  backgroundColor: theme.accentTeal
                }}
              />
            </div>
            <p className="text-[10px] text-center font-mono" style={{ color: theme.textSecondary }}>
              {completedCount >= 2 ? 'Sprint minimum reached! Outstanding work.' : '2 approved submissions needed for passing credit.'}
            </p>
          </div>
        </div>
      </section>

      {/* ── 4. BOTTOM SECTION: "Your Workspace" Feature Dock ── */}
      <section className="space-y-4 pt-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-5 rounded-full" style={{ backgroundColor: theme.accentTeal }} />
            <h3 className="text-base sm:text-lg font-bold tracking-tight" style={{ color: theme.textPrimary }}>
              Your Workspace
            </h3>
          </div>
          <button
            onClick={() => onNavigateTab('weekly_missions')}
            className="text-xs font-mono font-bold flex items-center gap-1 hover:underline cursor-pointer"
            style={{ color: theme.accentTeal }}
          >
            <span>View All</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Horizontal Scrollable Workspace Feature Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9 gap-3">
          {[
            { id: 'mission_control', label: 'Mission Control', icon: Compass, active: true },
            { id: 'weekly_missions', label: 'Weekly Missions', icon: Calendar },
            { id: 'department_workspace', label: 'Department Suite', icon: Layers },
            { id: 'submission_studio', label: 'Submission Studio', icon: Send },
            { id: 'meetings', label: 'Meetings & Polls', icon: Video },
            { id: 'cohort', label: 'Batch Directory', icon: Users },
            { id: 'certificate', label: 'Certificates', icon: Award },
            { id: 'performance', label: 'Growth Analytics', icon: TrendingUp },
            { id: 'ai_mentor', label: 'AI Mentor', icon: Sparkles }
          ].map(feature => {
            const Icon = feature.icon;
            const isCardActive = feature.active;

            return (
              <button
                key={feature.id}
                onClick={() => onNavigateTab(feature.id)}
                className={`p-3.5 rounded-2xl border text-center flex flex-col items-center justify-center gap-2 transition-all cursor-pointer group hover:-translate-y-1 ${
                  isCardActive ? 'ring-1' : ''
                }`}
                style={{
                  backgroundColor: isCardActive ? (isLightMode ? 'rgba(14,132,123,0.1)' : 'rgba(24,184,172,0.15)') : theme.card,
                  borderColor: isCardActive ? theme.accentTeal : theme.border,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110"
                  style={{
                    backgroundColor: isCardActive ? theme.accentTeal : (isLightMode ? '#F0F4F2' : '#102B30'),
                    color: isCardActive ? '#071C20' : theme.textSecondary
                  }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span
                  className="text-xs font-bold leading-tight"
                  style={{ color: isCardActive ? theme.textPrimary : theme.textSecondary }}
                >
                  {feature.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ── 5. VIDEO MODAL: The Lumixora Journey ── */}
      {showVideoModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div
            className="w-full max-w-2xl rounded-3xl p-6 border shadow-2xl space-y-4"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border
            }}
          >
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: theme.border }}>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" style={{ color: theme.accentTeal }} />
                <h3 className="text-base font-bold" style={{ color: theme.textPrimary }}>
                  The Lumixora Journey — Intern Edition
                </h3>
              </div>
              <button
                onClick={() => setShowVideoModal(false)}
                className="p-1 rounded-lg hover:bg-white/10 cursor-pointer"
                style={{ color: theme.textSecondary }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black/80 flex flex-col items-center justify-center relative p-6 text-center space-y-3">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center shadow-2xl animate-pulse"
                style={{ backgroundColor: theme.accentChampagne, color: '#071C20' }}
              >
                <Play className="w-7 h-7 fill-current ml-1" />
              </div>
              <div className="space-y-1">
                <h4 className="text-lg font-black text-white">Batch 01 Official Cohort Kickoff</h4>
                <p className="text-xs text-slate-400 font-mono">
                  Orientation manifesto & capstone engineering briefing by Founder Shaik Sowban
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 text-xs" style={{ color: theme.textSecondary }}>
              <span>Recorded live on Google Meet</span>
              <button
                onClick={() => setShowVideoModal(false)}
                className="px-4 py-2 rounded-xl font-bold cursor-pointer"
                style={{ backgroundColor: theme.accentTeal, color: '#071C20' }}
              >
                Back to Workspace
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
