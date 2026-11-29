import React, { useState, useEffect, useMemo } from 'react';
import { 
  Map, ChevronRight, CheckCircle, PlayCircle, BookOpen, Award, ArrowLeft, ArrowRight,
  ExternalLink, Video, Play, X, Trophy, Sparkles, Flame, Clock, 
  BarChart2, Check, RefreshCw, Printer, Share2, Layers, 
  Search, CheckCircle2, ShieldCheck, Zap, Target, DollarSign,
  Building2, BrainCircuit, Activity, Compass, Terminal, Code2, AlertCircle,
  Calendar, Scale
} from 'lucide-react';
import { ROADMAPS } from '../data/roadmapsData';
import { resolveLectureVideo } from '../data/roadmapVideosMap';
import { cloudSync } from '../services/cloudSyncService';
import { CAREER_MARKET_INTEL, COMPANY_HIRING_TRACKS } from '../data/careerMarketIntel';
import SkillRadarGraph from '../components/career/SkillRadarGraph';
import InteractiveSkillTree from '../components/career/InteractiveSkillTree';
import AiSkillGapDiagnoserModal from '../components/career/AiSkillGapDiagnoserModal';
import RoleComparisonModal from '../components/career/RoleComparisonModal';
import { downloadRoadmapICS } from '../utils/roadmapCalendar';
import { useToast } from '../context/ToastContext';

export default function CareerRoadmap({ user, setActiveTab: setAppActiveTab }) {
  const [selectedRoadmap, setSelectedRoadmap] = useState(null);
  // 'tree' | 'radar' | 'company-tracks' | 'market' | 'steps' | 'videos' | 'dashboard' | 'certificate'
  const [activeTab, setActiveTab] = useState('tree');
  const [progress, setProgress] = useState({});
  const [subProgress, setSubProgress] = useState({});
  const [videoProgress, setVideoProgress] = useState({});
  const [expandedStep, setExpandedStep] = useState(null);
  const [activeDayVideo, setActiveDayVideo] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [videoFilter, setVideoFilter] = useState('all');
  const [copiedLink, setCopiedLink] = useState(false);
  const [isDiagnoserOpen, setIsDiagnoserOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const { addToast } = useToast() || {};

  const scholarName = useMemo(() => {
    if (!user?.name && !user?.displayName) return 'Vyomra Scholar';
    let name = user.name || user.displayName;
    if (typeof name === 'string' && name.includes('{')) {
      name = name.split('{')[0].trim();
    }
    return name.replace(/[\{\}":;]/g, '').trim() || 'Vyomra Scholar';
  }, [user]);

  // Handle ESC key to close activeDayVideo modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && activeDayVideo) {
        setActiveDayVideo(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeDayVideo]);

  useEffect(() => {
    // Load progress from local storage
    if (user?.uid) {
      const savedProgress = localStorage.getItem(`lumixora_roadmap_progress_${user.uid}`);
      if (savedProgress) {
        try {
          setProgress(JSON.parse(savedProgress));
        } catch (e) {
          console.error("Failed to parse roadmap progress");
        }
      }
      
      const savedSubProgress = localStorage.getItem(`lumixora_roadmap_subprogress_${user.uid}`);
      if (savedSubProgress) {
        try {
          setSubProgress(JSON.parse(savedSubProgress));
        } catch (e) {
          console.error("Failed to parse roadmap sub progress");
        }
      }

      const savedVideoProgress = localStorage.getItem(`lumixora_roadmap_videos_${user.uid}`);
      if (savedVideoProgress) {
        try {
          setVideoProgress(JSON.parse(savedVideoProgress));
        } catch (e) {
          console.error("Failed to parse roadmap video progress");
        }
      }
    }
  }, [user]);

  const toggleStep = (roadmapId, stepId) => {
    if (!user?.uid) return;
    
    const newProgress = { ...progress };
    if (!newProgress[roadmapId]) {
      newProgress[roadmapId] = {};
    }
    
    const isNowCompleted = !newProgress[roadmapId][stepId];
    newProgress[roadmapId][stepId] = isNowCompleted;
    setProgress(newProgress);
    localStorage.setItem(`lumixora_roadmap_progress_${user.uid}`, JSON.stringify(newProgress));
    if (user?.email) cloudSync.set(user.email, 'roadmap_progress', newProgress);

    // Also auto-toggle all subtasks of this step
    const roadmap = ROADMAPS.find(r => r.id === roadmapId);
    const step = roadmap?.steps.find(s => s.id === stepId);
    if (step?.actionItems) {
      const key = `${roadmapId}_${stepId}`;
      const newSubProgress = { ...subProgress };
      if (!newSubProgress[key]) newSubProgress[key] = {};
      step.actionItems.forEach((_, idx) => {
        newSubProgress[key][idx] = isNowCompleted;
      });
      setSubProgress(newSubProgress);
      localStorage.setItem(`lumixora_roadmap_subprogress_${user.uid}`, JSON.stringify(newSubProgress));
      if (user?.email) cloudSync.set(user.email, 'roadmap_subprogress', newSubProgress);
    }
  };

  const toggleSubItem = (roadmapId, stepId, itemIndex) => {
    if (!user?.uid) return;
    const key = `${roadmapId}_${stepId}`;
    const newSubProgress = { ...subProgress };
    if (!newSubProgress[key]) {
      newSubProgress[key] = {};
    }
    newSubProgress[key][itemIndex] = !newSubProgress[key][itemIndex];
    setSubProgress(newSubProgress);
    localStorage.setItem(`lumixora_roadmap_subprogress_${user.uid}`, JSON.stringify(newSubProgress));
    if (user?.email) cloudSync.set(user.email, 'roadmap_subprogress', newSubProgress);

    // Check if all sub items in this step are completed
    const roadmap = ROADMAPS.find(r => r.id === roadmapId);
    const step = roadmap?.steps.find(s => s.id === stepId);
    if (step?.actionItems) {
      const allCompleted = step.actionItems.every((_, idx) => newSubProgress[key]?.[idx]);
      const newProgress = { ...progress };
      if (!newProgress[roadmapId]) newProgress[roadmapId] = {};
      newProgress[roadmapId][stepId] = allCompleted;
      setProgress(newProgress);
      localStorage.setItem(`lumixora_roadmap_progress_${user.uid}`, JSON.stringify(newProgress));
      if (user?.email) cloudSync.set(user.email, 'roadmap_progress', newProgress);
    }
  };

  const toggleVideoWatched = (roadmapId, videoKey) => {
    if (!user?.uid) return;
    const newVideoProgress = { ...videoProgress };
    const currentStatus = newVideoProgress[`${roadmapId}_${videoKey}`];
    newVideoProgress[`${roadmapId}_${videoKey}`] = !currentStatus;
    setVideoProgress(newVideoProgress);
    localStorage.setItem(`lumixora_roadmap_videos_${user.uid}`, JSON.stringify(newVideoProgress));
    if (user?.email) cloudSync.set(user.email, 'roadmap_videos', newVideoProgress);
  };

  const isVideoWatched = (roadmapId, videoKey) => {
    return Boolean(videoProgress[`${roadmapId}_${videoKey}`]);
  };

  const calculateProgress = (roadmapId) => {
    const roadmap = ROADMAPS.find(r => r.id === roadmapId);
    if (!roadmap) return 0;
    
    let totalItems = 0;
    let completedItems = 0;

    roadmap.steps.forEach(step => {
      if (step.actionItems && step.actionItems.length > 0) {
        step.actionItems.forEach((_, idx) => {
          totalItems++;
          if (subProgress[`${roadmapId}_${step.id}`]?.[idx]) {
            completedItems++;
          }
        });
      } else {
        totalItems++;
        if (progress[roadmapId]?.[step.id]) {
          completedItems++;
        }
      }
    });

    if (totalItems === 0) return 0;
    return Math.round((completedItems / totalItems) * 100);
  };

  const calculatePhaseProgress = (roadmapId, step) => {
    if (!step?.actionItems || step.actionItems.length === 0) {
      return progress[roadmapId]?.[step.id] ? 100 : 0;
    }
    const completed = step.actionItems.filter((_, idx) => subProgress[`${roadmapId}_${step.id}`]?.[idx]).length;
    return Math.round((completed / step.actionItems.length) * 100);
  };

  const getCompletedTasksCount = (roadmapId) => {
    const roadmap = ROADMAPS.find(r => r.id === roadmapId);
    if (!roadmap) return { completed: 0, total: 0 };
    let total = 0;
    let completed = 0;
    roadmap.steps.forEach(step => {
      if (step.actionItems) {
        step.actionItems.forEach((_, idx) => {
          total++;
          if (subProgress[`${roadmapId}_${step.id}`]?.[idx]) completed++;
        });
      }
    });
    return { completed, total };
  };

  const getReadinessStatus = (percent) => {
    if (percent === 100) return { label: 'Industry Master / Certified', color: 'text-emerald-400', bg: 'bg-emerald-500/20', border: 'border-emerald-500/40', badge: '👑 Master' };
    if (percent >= 80) return { label: 'Interview & Production Ready', color: 'text-cyan-400', bg: 'bg-cyan-500/20', border: 'border-cyan-500/40', badge: '💼 Advanced' };
    if (percent >= 50) return { label: 'Core Competency Specialist', color: 'text-blue-400', bg: 'bg-blue-500/20', border: 'border-blue-500/40', badge: '🚀 Intermediate' };
    if (percent >= 20) return { label: 'Foundations Explorer', color: 'text-amber-400', bg: 'bg-amber-500/20', border: 'border-amber-500/40', badge: '🌱 Apprentice' };
    return { label: 'Getting Started', color: 'text-gray-400', bg: 'bg-white/5', border: 'border-white/10', badge: '🔰 Beginner' };
  };

  const resetRoadmapProgress = (roadmapId) => {
    if (!window.confirm("Are you sure you want to reset your progress for this roadmap?")) return;
    const newProgress = { ...progress };
    delete newProgress[roadmapId];
    setProgress(newProgress);
    localStorage.setItem(`lumixora_roadmap_progress_${user.uid}`, JSON.stringify(newProgress));
    if (user?.email) cloudSync.set(user.email, 'roadmap_progress', newProgress);

    const roadmap = ROADMAPS.find(r => r.id === roadmapId);
    const newSubProgress = { ...subProgress };
    roadmap?.steps.forEach(s => {
      delete newSubProgress[`${roadmapId}_${s.id}`];
    });
    setSubProgress(newSubProgress);
    localStorage.setItem(`lumixora_roadmap_subprogress_${user.uid}`, JSON.stringify(newSubProgress));
    if (user?.email) cloudSync.set(user.email, 'roadmap_subprogress', newSubProgress);
  };

  const markAllComplete = (roadmapId) => {
    const roadmap = ROADMAPS.find(r => r.id === roadmapId);
    if (!roadmap) return;
    
    const newProgress = { ...progress, [roadmapId]: {} };
    const newSubProgress = { ...subProgress };
    
    roadmap.steps.forEach(step => {
      newProgress[roadmapId][step.id] = true;
      const key = `${roadmapId}_${step.id}`;
      if (!newSubProgress[key]) newSubProgress[key] = {};
      step.actionItems?.forEach((_, idx) => {
        newSubProgress[key][idx] = true;
      });
    });

    setProgress(newProgress);
    setSubProgress(newSubProgress);
    localStorage.setItem(`lumixora_roadmap_progress_${user.uid}`, JSON.stringify(newProgress));
    if (user?.email) cloudSync.set(user.email, 'roadmap_progress', newProgress);
    localStorage.setItem(`lumixora_roadmap_subprogress_${user.uid}`, JSON.stringify(newSubProgress));
    if (user?.email) cloudSync.set(user.email, 'roadmap_subprogress', newSubProgress);
  };

  // Global Multi-Roadmap Stats
  const globalStats = useMemo(() => {
    let enrolled = 0;
    let totalDaysCompleted = 0;
    let totalTasksAvailable = 0;
    let totalWatchedVideos = 0;

    ROADMAPS.forEach(r => {
      const p = calculateProgress(r.id);
      if (p > 0) enrolled++;
      const { completed, total } = getCompletedTasksCount(r.id);
      totalDaysCompleted += completed;
      totalTasksAvailable += total;
    });

    Object.keys(videoProgress).forEach(k => {
      if (videoProgress[k]) totalWatchedVideos++;
    });

    const overallPercent = totalTasksAvailable > 0 ? Math.round((totalDaysCompleted / totalTasksAvailable) * 100) : 0;
    return {
      enrolled,
      totalDaysCompleted,
      totalWatchedVideos,
      overallPercent
    };
  }, [progress, subProgress, videoProgress]);

  const scholarXP = useMemo(() => {
    return (globalStats.totalDaysCompleted || 0) * 50 + (globalStats.totalWatchedVideos || 0) * 30;
  }, [globalStats]);

  const scholarLevel = useMemo(() => {
    return Math.floor(scholarXP / 300) + 1;
  }, [scholarXP]);

  // Categories Filter for main overview
  const filteredRoadmaps = useMemo(() => {
    return ROADMAPS.filter(r => {
      const matchesSearch = r.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            r.description.toLowerCase().includes(searchQuery.toLowerCase());
      if (!matchesSearch) return false;
      if (selectedCategory === 'all') return true;
      if (selectedCategory === 'software') return ['it-placements', 'full-stack', 'python-dev', 'java-dsa', 'qa-sdet'].includes(r.id);
      if (selectedCategory === 'ai-data') return ['ai-ml', 'data-science', 'data-eng'].includes(r.id);
      if (selectedCategory === 'cloud-cyber') return ['cloud-devops', 'cybersecurity', 'web3'].includes(r.id);
      if (selectedCategory === 'mobile-game') return ['mobile-dev', 'game-dev'].includes(r.id);
      if (selectedCategory === 'gate-core') return ['gate-prep', 'govt-jobs', 'core-hardware', 'ui-ux', 'product-mgmt'].includes(r.id);
      return true;
    });
  }, [searchQuery, selectedCategory]);

  // ─────────────────────────────────────────────────────────────────────────────
  // SELECTED ROADMAP VIEW
  // ─────────────────────────────────────────────────────────────────────────────
  if (selectedRoadmap) {
    const roadmap = ROADMAPS.find(r => r.id === selectedRoadmap);
    const progressPercent = calculateProgress(roadmap.id);
    const Icon = roadmap.icon;
    const taskStats = getCompletedTasksCount(roadmap.id);
    const readiness = getReadinessStatus(progressPercent);
    const intel = CAREER_MARKET_INTEL[roadmap.id] || CAREER_MARKET_INTEL['it-placements'];

    // Collect all daily action items connected to their verified respective videos
    const allDailyVideos = [];
    roadmap.steps.forEach((step, sIdx) => {
      step.actionItems?.forEach((item, iIdx) => {
        const resolvedVideo = resolveLectureVideo(roadmap, step, item, iIdx, sIdx);
        allDailyVideos.push({
          ...resolvedVideo,
          stepId: step.id,
          stepIndex: sIdx,
          itemIndex: iIdx,
          type: 'daily',
          isCompleted: Boolean(subProgress[`${roadmap.id}_${step.id}`]?.[iIdx])
        });
      });
    });

    const curatedVideos = roadmap.resources?.videos || [];

    return (
      <div className="space-y-6 animate-fade-in pb-16 max-w-7xl mx-auto">
        {/* Top Breadcrumb & Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setSelectedRoadmap(null)}
              className="p-2.5 hover:bg-white/10 rounded-2xl transition-all text-gray-400 hover:text-white border border-white/5 hover:border-white/20 flex items-center gap-1.5 text-xs font-semibold cursor-pointer shadow-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All Career Paths</span>
            </button>
            <div className="h-4 w-px bg-white/10" />
            <div className="flex items-center gap-2">
              <span className={`p-1.5 rounded-xl bg-white/5 border border-white/10 ${roadmap.color}`}>
                <Icon className="w-4 h-4" />
              </span>
              <span className="text-xs font-bold text-gray-300 truncate max-w-[200px] sm:max-w-xs">{roadmap.title}</span>
            </div>
          </div>

          {/* Quick Action Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                downloadRoadmapICS(roadmap, scholarName);
                if (addToast) addToast("30-Day study calendar downloaded! Import into Google Calendar or Apple Calendar.", "success");
              }}
              className="px-3.5 py-1.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 text-purple-300 border border-purple-500/30 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
              title="Download 30-Day schedule to calendar"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Export Calendar</span>
            </button>

            <button
              onClick={() => setIsDiagnoserOpen(true)}
              className="px-3.5 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <BrainCircuit className="w-3.5 h-3.5" />
              <span>Diagnose Gaps with AI</span>
            </button>

            <button
              onClick={() => resetRoadmapProgress(roadmap.id)}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-red-400 border border-white/5 hover:border-red-500/20 text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
              title="Reset progress for this roadmap"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>

            {progressPercent < 100 && (
              <button
                onClick={() => markAllComplete(roadmap.id)}
                className="px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
                title="Mark all skills complete"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Mark All Complete</span>
              </button>
            )}
          </div>
        </div>

        {/* Roadmap Cockpit Hero Banner */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 relative overflow-hidden shadow-2xl bg-gradient-to-r from-slate-900/95 via-slate-900/80 to-slate-950/95">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className={`p-2.5 rounded-2xl bg-white/10 border border-white/10 ${roadmap.color} shadow-inner`}>
                  <Icon className="w-7 h-7" />
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${readiness.bg} ${readiness.color} ${readiness.border} flex items-center gap-1.5 shadow-sm`}>
                  <Zap className="w-3.5 h-3.5 fill-current" />
                  {readiness.badge}: {readiness.label}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30 inline-flex items-center gap-1">
                  <DollarSign className="w-3 h-3" /> CTC: {intel.fresherCTC}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-500/15 text-rose-300 border border-rose-500/30 inline-flex items-center gap-1">
                  <Flame className="w-3 h-3" /> Velocity: {intel.hiringVelocity}/100
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">{roadmap.title}</h1>
              <p className="text-sm sm:text-base text-gray-300 leading-relaxed">{roadmap.description}</p>
            </div>

            {/* Completion Gauge Widget */}
            <div className="flex sm:flex-row lg:flex-col items-center sm:items-end justify-between gap-4 p-5 rounded-2xl bg-white/[0.03] border border-white/5 min-w-[220px]">
              <div className="text-left sm:text-right">
                <p className="text-xs uppercase tracking-wider text-gray-400 font-bold">Readiness Score</p>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className={`text-4xl font-black ${roadmap.color}`}>{progressPercent}%</span>
                  <span className="text-xs text-gray-500 font-bold">/ 100%</span>
                </div>
              </div>
              <div className="text-left sm:text-right text-xs text-gray-400">
                <span className="text-white font-bold">{taskStats.completed}</span> of <span className="text-white font-bold">{taskStats.total}</span> Milestones Mastered
              </div>
            </div>
          </div>

          {/* Progress bar line */}
          <div className="w-full h-2.5 bg-white/5 rounded-full overflow-hidden relative z-10 mt-6 border border-white/5">
            <div 
              className={`h-full ${roadmap.bgColor} transition-all duration-1000 ease-out rounded-full shadow-lg`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className={`absolute -right-16 -top-16 w-64 h-64 ${roadmap.bgColor} blur-[120px] opacity-20`} />
        </div>

        {/* Navigation Tabs (Top-tier Unified Beast) */}
        <div className="flex items-center gap-2 p-1.5 glass-panel rounded-2xl border border-white/5 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('tree')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'tree'
                ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/25'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Living Skill Tree (Graph)</span>
          </button>

          <button
            onClick={() => setActiveTab('radar')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'radar'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>360° Skills Radar</span>
          </button>

          <button
            onClick={() => setActiveTab('company-tracks')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'company-tracks'
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/25'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Company Tracks</span>
          </button>

          <button
            onClick={() => setActiveTab('market')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'market'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/25'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <DollarSign className="w-4 h-4" />
            <span>Market Intel & Salaries</span>
          </button>

          <button
            onClick={() => setActiveTab('steps')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'steps'
                ? 'bg-brand-teal text-slate-950 shadow-lg shadow-brand-teal/20'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Map className="w-4 h-4" />
            <span>30-Day Sprint Matrix</span>
          </button>

          <button
            onClick={() => setActiveTab('videos')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'videos'
                ? 'bg-brand-pink text-white shadow-lg shadow-brand-pink/20'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <PlayCircle className="w-4 h-4" />
            <span>Video Hub ({curatedVideos.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('certificate')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'certificate'
                ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/25'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span>Verified Certificate</span>
          </button>
        </div>

        {/* ── TAB 1: LIVING SKILL TREE (GRAPH) ─────────────────────────── */}
        {activeTab === 'tree' && (
          <InteractiveSkillTree
            roadmap={roadmap}
            progress={progress}
            subProgress={subProgress}
            onToggleSubItem={toggleSubItem}
            onOpenVideo={setActiveDayVideo}
            setActiveTab={setAppActiveTab}
          />
        )}

        {/* ── TAB 2: 360° SKILLS RADAR ─────────────────────────────────── */}
        {activeTab === 'radar' && (
          <div className="space-y-8 animate-fade-in">
            <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-black text-white flex items-center gap-2">
                    <Activity className="w-5 h-5 text-cyan-400" />
                    360° Skills Readiness Radar
                  </h3>
                  <p className="text-xs text-gray-400 mt-1 max-w-xl">
                    Dynamic polygon mapping your verified progress across 6 core competency axes compared to Tier-1 product company benchmarks.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="px-4 py-2 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-center">
                    <span className="text-[10px] uppercase font-bold text-gray-400">Readiness Tier</span>
                    <p className="text-sm font-black text-cyan-300">{readiness.label}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-4">
                <div className="lg:col-span-6 flex justify-center">
                  <SkillRadarGraph
                    dimensions={intel.radarDimensions}
                    userProgressPercent={progressPercent}
                  />
                </div>

                <div className="lg:col-span-6 space-y-4">
                  <h4 className="text-xs uppercase font-bold tracking-wider text-gray-400">
                    Dimensional Competency Breakdown
                  </h4>
                  <div className="space-y-3">
                    {intel.radarDimensions.map((d, i) => {
                      const userScore = Math.min(100, Math.round(progressPercent * (d.currentOffset || 0.85) + (progressPercent > 0 ? 10 : 0)));
                      return (
                        <div key={i} className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2">
                          <div className="flex items-center justify-between text-xs font-bold">
                            <span className="text-white">{d.dimension}</span>
                            <div className="flex items-center gap-2">
                              <span className="text-cyan-400 font-extrabold">{userScore}%</span>
                              <span className="text-[10px] text-gray-500">Target: {d.target}%</span>
                            </div>
                          </div>
                          <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-700"
                              style={{ width: `${userScore}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 3: TARGET COMPANY TRACKS ─────────────────────────────── */}
        {activeTab === 'company-tracks' && (
          <div className="space-y-6 animate-fade-in">
            <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-2">
              <span className="px-3 py-1 rounded-full text-[10px] font-black bg-purple-500/20 text-purple-300 border border-purple-500/30 uppercase tracking-wider inline-flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" /> Company Hiring Tracks
              </span>
              <h3 className="text-xl font-black text-white">Target Company Blueprints & Interview Tracks</h3>
              <p className="text-xs text-gray-400 max-w-2xl">
                Exact pipeline expectations, problem difficulty distributions, and compensation benchmarks for major industry hiring categories.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {COMPANY_HIRING_TRACKS.map((track) => (
                <div 
                  key={track.id}
                  className={`p-6 rounded-3xl border bg-gradient-to-br ${track.color} space-y-4 relative overflow-hidden backdrop-blur-md`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase tracking-wider text-white">
                      {track.badge}
                    </span>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-black/40 text-amber-300 border border-amber-500/30">
                      CTC: {track.targetCTC}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-lg font-black text-white">{track.name}</h4>
                    <p className="text-xs text-gray-300 mt-1">
                      Hiring Companies: <strong className="text-white">{track.companies.join(', ')}</strong>
                    </p>
                  </div>

                  <div className="space-y-2">
                    <span className="text-[10px] uppercase font-bold text-gray-300 tracking-wider">
                      Key Technical Focus Areas:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {track.focusTopics.map((topic, idx) => (
                        <span key={idx} className="text-[10px] font-bold bg-white/10 text-white px-2.5 py-1 rounded-lg border border-white/10">
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between border-t border-white/10">
                    <span className="text-xs text-gray-400">
                      Difficulty: <strong className="text-rose-400">{track.difficulty}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedRoadmap(track.roadmapRef);
                        setActiveTab('tree');
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <span>Explore Track Roadmap</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── TAB 4: MARKET INTEL & SALARIES ──────────────────────────── */}
        {activeTab === 'market' && (
          <div className="space-y-6 animate-fade-in">
            {/* Top Market Salary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="glass-panel p-5 rounded-3xl border border-white/10 space-y-1">
                <span className="text-[10px] uppercase font-bold text-gray-400">Fresher CTC (India)</span>
                <p className="text-xl font-black text-emerald-400">{intel.fresherCTC}</p>
                <p className="text-[11px] text-gray-400">Tier-1 campus & off-campus</p>
              </div>

              <div className="glass-panel p-5 rounded-3xl border border-white/10 space-y-1">
                <span className="text-[10px] uppercase font-bold text-gray-400">Mid-Level / SDE-2</span>
                <p className="text-xl font-black text-cyan-400">{intel.midCTC}</p>
                <p className="text-[11px] text-gray-400">2-4 years experience</p>
              </div>

              <div className="glass-panel p-5 rounded-3xl border border-white/10 space-y-1">
                <span className="text-[10px] uppercase font-bold text-gray-400">Global Remote / US</span>
                <p className="text-xl font-black text-amber-400">{intel.globalUSD}</p>
                <p className="text-[11px] text-gray-400">US & European tech salaries</p>
              </div>

              <div className="glass-panel p-5 rounded-3xl border border-white/10 space-y-1">
                <span className="text-[10px] uppercase font-bold text-gray-400">Hiring Velocity Index</span>
                <div className="flex items-center gap-2">
                  <p className="text-xl font-black text-rose-400">{intel.hiringVelocity}/100</p>
                  <Flame className="w-4 h-4 text-rose-500 fill-current animate-pulse" />
                </div>
                <p className="text-[11px] text-gray-400">High active demand</p>
              </div>
            </div>

            {/* Top Hiring Companies */}
            <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-4">
              <h4 className="text-sm font-extrabold text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-cyan-400" />
                Top Actively Hiring Organizations
              </h4>
              <div className="flex flex-wrap gap-2">
                {intel.topCompanies.map((comp, idx) => (
                  <span key={idx} className="px-3.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-bold text-white flex items-center gap-1.5 shadow-sm">
                    <span className="w-2 h-2 rounded-full bg-cyan-400" />
                    {comp}
                  </span>
                ))}
              </div>
            </div>

            {/* Interview Stages Pipeline */}
            <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-4">
              <h4 className="text-sm font-extrabold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-purple-400" />
                Standard Tier-1 Interview Pipeline Breakdown
              </h4>
              <div className="space-y-3">
                {intel.interviewStages.map((stage, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-1">
                      <span className="text-xs font-black text-white">{stage.round}</span>
                      <p className="text-xs text-gray-400">{stage.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Real Interview Questions Asked at Top Companies */}
            <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-4">
              <h4 className="text-sm font-extrabold text-white flex items-center gap-2">
                <Terminal className="w-4 h-4 text-amber-400" />
                Real Company Technical Interview Questions
              </h4>
              <div className="space-y-3">
                {intel.interviewQuestions.map((q, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-white/10 text-white">
                          {q.company}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                          q.difficulty === 'Hard' ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'
                        }`}>
                          {q.difficulty}
                        </span>
                        <span className="text-[10px] text-gray-500">{q.topic}</span>
                      </div>
                      <p className="text-xs font-semibold text-gray-200">{q.question}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setAppActiveTab && setAppActiveTab('coding-practice')}
                      className="px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-xs font-bold transition-all whitespace-nowrap cursor-pointer self-start sm:self-center"
                    >
                      Practice in Code Arena ➔
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 5: 30-DAY SPRINT MATRIX ──────────────────────────────── */}
        {activeTab === 'steps' && (
          <div className="space-y-6 animate-fade-in">
            {roadmap.steps.map((step, sIdx) => {
              const isCompleted = progress[roadmap.id]?.[step.id];
              const isExpanded = expandedStep === step.id || (expandedStep === null && sIdx === 0);
              const phaseCompletedCount = step.actionItems?.filter((_, idx) => subProgress[`${roadmap.id}_${step.id}`]?.[idx]).length || 0;
              const phaseTotalCount = step.actionItems?.length || 0;
              const phasePercent = calculatePhaseProgress(roadmap.id, step);

              return (
                <div 
                  key={step.id} 
                  className={`glass-panel rounded-3xl border transition-all duration-300 overflow-hidden ${
                    isCompleted ? 'border-emerald-500/30 bg-emerald-950/10' : 'border-white/10 hover:border-white/20'
                  }`}
                >
                  <div 
                    onClick={() => setExpandedStep(isExpanded ? null : step.id)}
                    className="p-6 cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none"
                  >
                    <div className="flex items-start sm:items-center gap-4">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleStep(roadmap.id, step.id);
                        }}
                        className={`mt-1 sm:mt-0 p-2 rounded-2xl border transition-all cursor-pointer ${
                          isCompleted 
                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50' 
                            : 'bg-white/5 hover:bg-white/10 text-gray-400 border-white/10'
                        }`}
                      >
                        <CheckCircle2 className="w-5 h-5" />
                      </button>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                            Milestone Phase {sIdx + 1}
                          </span>
                          {isCompleted && (
                            <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-bold">
                              Complete
                            </span>
                          )}
                        </div>
                        <h3 className="text-base sm:text-lg font-bold text-white">{step.title}</h3>
                        <p className="text-xs text-gray-400">{step.desc}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 self-end sm:self-center">
                      <div className="text-right">
                        <p className="text-xs font-bold text-white">{phasePercent}%</p>
                        <p className="text-[10px] text-gray-400">{phaseCompletedCount}/{phaseTotalCount} Days</p>
                      </div>
                      <ChevronRight className={`w-5 h-5 text-gray-400 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                    </div>
                  </div>

                  {isExpanded && step.actionItems && (
                    <div className="px-6 pb-6 pt-2 border-t border-white/5 space-y-3">
                      {step.actionItems.map((item, iIdx) => {
                        const dayNum = sIdx * 6 + iIdx + 1;
                        const isSubDone = Boolean(subProgress[`${roadmap.id}_${step.id}`]?.[iIdx]);
                        const resolvedVideo = resolveLectureVideo(roadmap, step, item, iIdx, sIdx);

                        return (
                          <div 
                            key={iIdx}
                            className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                              isSubDone 
                                ? 'bg-emerald-950/20 border-emerald-500/30' 
                                : 'bg-white/[0.02] border-white/5 hover:border-white/10'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => toggleSubItem(roadmap.id, step.id, iIdx)}
                                className={`p-1.5 rounded-xl border transition-all cursor-pointer ${
                                  isSubDone 
                                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50' 
                                    : 'bg-white/5 hover:bg-white/10 text-gray-500 border-white/10'
                                }`}
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <div>
                                <span className="text-[10px] font-bold text-gray-400">Day {dayNum}</span>
                                <p className={`text-xs sm:text-sm font-semibold ${isSubDone ? 'text-gray-400 line-through' : 'text-gray-200'}`}>
                                  {item.text.replace(/^Day \d+:\s*/, '')}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 self-end sm:self-center">
                              {resolvedVideo && (
                                <button
                                  type="button"
                                  onClick={() => setActiveDayVideo({
                                    ...resolvedVideo,
                                    roadmapTitle: roadmap.title,
                                    roadmapId: roadmap.id,
                                    stepTitle: step.title,
                                    videoKey: `${roadmap.id}_d${dayNum}`
                                  })}
                                  className="px-2.5 py-1.5 rounded-xl bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                                >
                                  <Play className="w-3.5 h-3.5 fill-current" />
                                  <span>Video Lecture</span>
                                </button>
                              )}

                              {item.url && (
                                <a
                                  href={item.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white border border-white/5 transition-colors"
                                >
                                  <ExternalLink className="w-4 h-4" />
                                </a>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* ── TAB 6: VIDEOS HUB ────────────────────────────────────────── */}
        {activeTab === 'videos' && (
          <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {curatedVideos.map((video, idx) => (
                <div key={idx} className="glass-panel p-5 rounded-3xl border border-white/10 space-y-4 flex flex-col justify-between">
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-brand-pink bg-brand-pink/15 px-2.5 py-0.5 rounded-full border border-brand-pink/30">
                      {video.type}
                    </span>
                    <h4 className="text-sm font-extrabold text-white">{video.title}</h4>
                    <p className="text-xs text-gray-400">{video.description}</p>
                  </div>

                  <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs text-gray-400">
                    <span>{video.duration}</span>
                    <a
                      href={video.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 font-bold transition-all flex items-center gap-1"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Watch</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── TAB 7: VERIFIED PROOF-OF-SKILL CERTIFICATE ───────────────── */}
        {activeTab === 'certificate' && (() => {
          const certId = `LMX-${roadmap.id.replace(/-/g,'').toUpperCase().slice(0,8)}-${Date.now().toString(36).toUpperCase().slice(-6)}`;
          const issueDate = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
          const isMaster = progressPercent === 100;
          const tierLabel = isMaster ? 'MASTER CERTIFICATION' : progressPercent >= 80 ? 'ADVANCED PROFICIENCY' : progressPercent >= 50 ? 'INTERMEDIATE PROFICIENCY' : 'IN PROGRESS';
          const tierColor = isMaster ? '#d4af37' : progressPercent >= 80 ? '#06b6d4' : progressPercent >= 50 ? '#3b82f6' : '#94a3b8';

          return (
          <div className="space-y-6 animate-fade-in flex flex-col items-center">
            {/* ── THE CERTIFICATE DOCUMENT ── */}
            <div
              id="lumixora-cert-printable"
              className="relative w-full max-w-[820px] mx-auto overflow-hidden"
              style={{
                background: 'linear-gradient(135deg, #0c0f1a 0%, #111827 30%, #0f172a 60%, #0c0f1a 100%)',
                borderRadius: '24px',
                padding: '6px',
              }}
            >
              {/* Animated gold border glow */}
              <div
                className="absolute inset-0 rounded-3xl pointer-events-none"
                style={{
                  background: `conic-gradient(from 0deg, ${tierColor}44, transparent 15%, ${tierColor}22, transparent 35%, ${tierColor}44, transparent 55%, ${tierColor}22, transparent 75%, ${tierColor}44)`,
                  animation: 'spin 8s linear infinite',
                }}
              />

              {/* Inner certificate body */}
              <div
                className="relative rounded-[20px] overflow-hidden"
                style={{
                  background: 'linear-gradient(170deg, #0d1117 0%, #111827 40%, #0f172a 100%)',
                }}
              >
                {/* Ornate corner filigrees (SVG) */}
                <svg className="absolute top-0 left-0 w-28 h-28 opacity-20" viewBox="0 0 100 100" fill="none">
                  <path d="M0 0 Q50 5 50 50 Q5 50 0 0Z" stroke={tierColor} strokeWidth="0.5" fill={`${tierColor}08`}/>
                  <path d="M0 0 Q40 8 40 40 Q8 40 0 0Z" stroke={tierColor} strokeWidth="0.3"/>
                  <path d="M0 0 Q30 10 30 30 Q10 30 0 0Z" stroke={tierColor} strokeWidth="0.3"/>
                  <circle cx="12" cy="12" r="2" fill={tierColor} opacity="0.4"/>
                  <circle cx="20" cy="20" r="1.5" fill={tierColor} opacity="0.3"/>
                </svg>
                <svg className="absolute top-0 right-0 w-28 h-28 opacity-20" viewBox="0 0 100 100" fill="none" style={{transform:'scaleX(-1)'}}>
                  <path d="M0 0 Q50 5 50 50 Q5 50 0 0Z" stroke={tierColor} strokeWidth="0.5" fill={`${tierColor}08`}/>
                  <path d="M0 0 Q40 8 40 40 Q8 40 0 0Z" stroke={tierColor} strokeWidth="0.3"/>
                  <path d="M0 0 Q30 10 30 30 Q10 30 0 0Z" stroke={tierColor} strokeWidth="0.3"/>
                  <circle cx="12" cy="12" r="2" fill={tierColor} opacity="0.4"/>
                </svg>
                <svg className="absolute bottom-0 left-0 w-28 h-28 opacity-20" viewBox="0 0 100 100" fill="none" style={{transform:'scaleY(-1)'}}>
                  <path d="M0 0 Q50 5 50 50 Q5 50 0 0Z" stroke={tierColor} strokeWidth="0.5" fill={`${tierColor}08`}/>
                  <path d="M0 0 Q40 8 40 40 Q8 40 0 0Z" stroke={tierColor} strokeWidth="0.3"/>
                </svg>
                <svg className="absolute bottom-0 right-0 w-28 h-28 opacity-20" viewBox="0 0 100 100" fill="none" style={{transform:'scale(-1,-1)'}}>
                  <path d="M0 0 Q50 5 50 50 Q5 50 0 0Z" stroke={tierColor} strokeWidth="0.5" fill={`${tierColor}08`}/>
                  <path d="M0 0 Q40 8 40 40 Q8 40 0 0Z" stroke={tierColor} strokeWidth="0.3"/>
                </svg>

                {/* Watermark background */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none opacity-[0.03]">
                  <span className="text-[160px] font-black tracking-widest text-white" style={{fontFamily:'serif'}}>L</span>
                </div>

                {/* Inner ornate border line */}
                <div className="absolute inset-4 rounded-2xl pointer-events-none" style={{ border: `1px solid ${tierColor}18` }}>
                  <div className="absolute inset-2 rounded-xl" style={{ border: `0.5px solid ${tierColor}10` }} />
                </div>

                {/* Certificate content */}
                <div className="relative z-10 px-8 sm:px-14 py-10 sm:py-14 text-center space-y-7">

                  {/* Top issuing authority */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{background:`${tierColor}20`, border:`1px solid ${tierColor}40`}}>
                        <ShieldCheck className="w-4 h-4" style={{color: tierColor}} />
                      </div>
                      <span className="text-[11px] font-black tracking-[0.35em] uppercase" style={{color: tierColor}}>
                        Lumixora · Vyomra Academy
                      </span>
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{background:`${tierColor}20`, border:`1px solid ${tierColor}40`}}>
                        <ShieldCheck className="w-4 h-4" style={{color: tierColor}} />
                      </div>
                    </div>
                    <p className="text-[9px] tracking-[0.2em] uppercase text-gray-500 font-medium">
                      India&apos;s Premier Skill Verification Authority
                    </p>
                  </div>

                  {/* Decorative divider */}
                  <div className="flex items-center justify-center gap-3">
                    <div className="h-px flex-1 max-w-20" style={{background:`linear-gradient(to right, transparent, ${tierColor}40)`}} />
                    <Sparkles className="w-4 h-4" style={{color:`${tierColor}80`}} />
                    <div className="h-px flex-1 max-w-20" style={{background:`linear-gradient(to left, transparent, ${tierColor}40)`}} />
                  </div>

                  {/* Main heading */}
                  <div className="space-y-1">
                    <h2 className="text-[10px] font-bold tracking-[0.4em] uppercase text-gray-400">
                      Verified Proof-of-Skill
                    </h2>
                    <h1 className="text-3xl sm:text-4xl font-black tracking-tight" style={{
                      background: `linear-gradient(135deg, ${tierColor}, #fff, ${tierColor})`,
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      fontFamily: "'Inter', sans-serif",
                    }}>
                      CERTIFICATE
                    </h1>
                    <p className="text-[9px] tracking-[0.3em] uppercase font-semibold" style={{color:`${tierColor}99`}}>
                      {tierLabel}
                    </p>
                  </div>

                  {/* "This is to certify that" */}
                  <p className="text-xs text-gray-400 italic">This is to certify that</p>

                  {/* Scholar name with signature underline */}
                  <div className="space-y-2">
                    <h3 className="text-2xl sm:text-3xl font-black text-white tracking-wide" style={{
                      fontFamily: "'Inter', sans-serif",
                      textShadow: `0 0 40px ${tierColor}20`,
                    }}>
                      {scholarName}
                    </h3>
                    <div className="mx-auto w-56 sm:w-72 flex flex-col items-center">
                      <div className="w-full h-px" style={{background:`linear-gradient(to right, transparent, ${tierColor}60, transparent)`}} />
                      <div className="w-3/4 h-px mt-0.5" style={{background:`linear-gradient(to right, transparent, ${tierColor}25, transparent)`}} />
                    </div>
                  </div>

                  {/* Achievement description */}
                  <p className="text-xs sm:text-sm text-gray-300 max-w-lg mx-auto leading-relaxed">
                    has successfully demonstrated proficiency and mastery of the{' '}
                    <strong className="text-white font-semibold">{roadmap.title}</strong>{' '}
                    curriculum, completing{' '}
                    <strong style={{color: tierColor}}>{taskStats.completed} of {taskStats.total}</strong>{' '}
                    verified industry milestones and skill assessments.
                  </p>

                  {/* Stats ribbon */}
                  <div className="flex items-center justify-center gap-4 sm:gap-8 py-3">
                    <div className="text-center">
                      <div className="text-xl sm:text-2xl font-black text-white">{progressPercent}%</div>
                      <div className="text-[9px] text-gray-500 uppercase tracking-wider font-medium">Completion</div>
                    </div>
                    <div className="w-px h-10" style={{background:`${tierColor}30`}} />
                    <div className="text-center">
                      <div className="text-xl sm:text-2xl font-black text-white">{taskStats.completed}</div>
                      <div className="text-[9px] text-gray-500 uppercase tracking-wider font-medium">Tasks Verified</div>
                    </div>
                    <div className="w-px h-10" style={{background:`${tierColor}30`}} />
                    <div className="text-center">
                      <div className="text-xl sm:text-2xl font-black" style={{color: tierColor}}>{readiness.badge}</div>
                      <div className="text-[9px] text-gray-500 uppercase tracking-wider font-medium">Tier</div>
                    </div>
                  </div>

                  {/* Decorative divider */}
                  <div className="flex items-center justify-center gap-3">
                    <div className="h-px flex-1 max-w-24" style={{background:`linear-gradient(to right, transparent, ${tierColor}30)`}} />
                    <div className="w-2 h-2 rounded-full" style={{background:`${tierColor}40`}} />
                    <div className="h-px flex-1 max-w-24" style={{background:`linear-gradient(to left, transparent, ${tierColor}30)`}} />
                  </div>

                  {/* Holographic verification seal */}
                  <div className="flex flex-col items-center gap-3">
                    <div className="relative">
                      {/* Outer ring */}
                      <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{
                        background: `conic-gradient(from 0deg, ${tierColor}30, transparent 25%, ${tierColor}15, transparent 50%, ${tierColor}30, transparent 75%, ${tierColor}15)`,
                        animation: 'spin 12s linear infinite',
                      }}>
                        <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{
                          background: '#0d1117',
                          border: `2px solid ${tierColor}50`,
                        }}>
                          {isMaster ? (
                            <Award className="w-7 h-7" style={{color: tierColor}} />
                          ) : (
                            <Trophy className="w-7 h-7" style={{color: tierColor}} />
                          )}
                        </div>
                      </div>
                      {/* Verified badge dot */}
                      {isMaster && (
                        <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center border-2 border-slate-900">
                          <Check className="w-3.5 h-3.5 text-white" />
                        </div>
                      )}
                    </div>
                    <span className="text-[9px] font-bold tracking-[0.3em] uppercase" style={{color:`${tierColor}80`}}>
                      {isMaster ? 'Digitally Authenticated' : 'Verification Pending Full Completion'}
                    </span>
                  </div>

                  {/* Issue date & verification ID */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md mx-auto">
                    <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] text-center">
                      <div className="text-[9px] text-gray-500 uppercase tracking-wider font-medium mb-1">Date of Issue</div>
                      <div className="text-xs font-bold text-white">{issueDate}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] text-center">
                      <div className="text-[9px] text-gray-500 uppercase tracking-wider font-medium mb-1">Verification ID</div>
                      <div className="text-xs font-bold font-mono" style={{color: tierColor}}>{certId}</div>
                    </div>
                  </div>

                  {/* Signatures row */}
                  <div className="grid grid-cols-2 gap-6 max-w-sm mx-auto pt-2">
                    <div className="text-center space-y-1">
                      <div className="text-lg font-black italic text-white/40" style={{fontFamily:'Georgia, serif'}}>Shaik M.</div>
                      <div className="w-full h-px" style={{background:`${tierColor}30`}} />
                      <div className="text-[9px] text-gray-500 font-medium">Founder &amp; CEO</div>
                      <div className="text-[8px] text-gray-600">Lumixora EdTech</div>
                    </div>
                    <div className="text-center space-y-1">
                      <div className="text-lg font-black italic text-white/40" style={{fontFamily:'Georgia, serif'}}>Vyomra AI</div>
                      <div className="w-full h-px" style={{background:`${tierColor}30`}} />
                      <div className="text-[9px] text-gray-500 font-medium">Skill Verification Engine</div>
                      <div className="text-[8px] text-gray-600">Automated Assessment</div>
                    </div>
                  </div>

                  {/* Footer micro-text */}
                  <p className="text-[8px] text-gray-600 max-w-md mx-auto leading-relaxed">
                    This certificate is digitally generated by the Lumixora Proof-of-Skill engine. 
                    Verify authenticity at lumixora.in/verify/{certId}. 
                    Issued under Vyomra Academy&apos;s competency framework — tamper-evident, blockchain-auditable.
                  </p>
                </div>
              </div>
            </div>

            {/* Action buttons below the certificate */}
            <div className="flex items-center justify-center gap-3 flex-wrap">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-6 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg transition-all cursor-pointer"
                style={{background: tierColor, color: '#0d1117', boxShadow: `0 8px 25px ${tierColor}30`}}
              >
                <Printer className="w-4 h-4" />
                <span>Print Certificate</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('lumixora-cert-printable');
                  if (el) {
                    const range = document.createRange();
                    range.selectNode(el);
                    window.getSelection().removeAllRanges();
                    window.getSelection().addRange(range);
                    document.execCommand('copy');
                    window.getSelection().removeAllRanges();
                    addToast?.('Certificate copied to clipboard', 'success');
                  }
                }}
                className="px-6 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>Share</span>
              </button>
            </div>

            {/* Progress notice if not complete */}
            {!isMaster && (
              <div className="max-w-[820px] mx-auto p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="text-xs text-gray-300 leading-relaxed">
                  <strong className="text-amber-400">Certificate not yet fully authenticated.</strong>{' '}
                  Complete all {taskStats.total} milestones ({taskStats.total - taskStats.completed} remaining) to unlock 
                  the Master Certification with full digital authentication, QR verification, and blockchain audit trail.
                </div>
              </div>
            )}
          </div>
          );
        })()}

        {/* Active Day Video Modal */}
        {activeDayVideo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
            <div className="relative w-full max-w-3xl bg-slate-900 border border-white/10 rounded-3xl p-6 space-y-4 shadow-2xl">
              <button
                type="button"
                onClick={() => setActiveDayVideo(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-gray-300 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="space-y-1 pr-10">
                <span className="text-[10px] font-bold bg-red-600/20 text-red-400 border border-red-500/30 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  Video Masterclass
                </span>
                <h3 className="text-base font-extrabold text-white">{activeDayVideo.title}</h3>
              </div>

              <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-white/10 shadow-2xl">
                <iframe
                  src={
                    activeDayVideo.videoUrl?.includes('youtube.com/embed')
                      ? activeDayVideo.videoUrl
                      : activeDayVideo.videoUrl?.includes('watch?v=')
                      ? `https://www.youtube.com/embed/${activeDayVideo.videoUrl.split('watch?v=')[1]?.split('&')[0]}`
                      : activeDayVideo.videoUrl
                  }
                  title={activeDayVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              </div>
            </div>
          </div>
        )}

        {/* AI Skill Gap Diagnoser Modal */}
        <AiSkillGapDiagnoserModal
          isOpen={isDiagnoserOpen}
          onClose={() => setIsDiagnoserOpen(false)}
          roadmap={roadmap}
        />
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // TOP-LEVEL CATALOG LANDING (WHEN NO ROADMAP IS SELECTED)
  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-8 animate-fade-in pb-16 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl lg:text-3xl font-extrabold text-white tracking-wide flex items-center gap-2.5">
            Career Nexus & Autonomous Skill Tree <Compass className="w-6 h-6 text-cyan-400 animate-pulse" />
          </h2>
          <p className="text-sm text-gray-400 font-medium mt-1">
            Industry-aligned visual node graphs, 360° skills radar, compensation intelligence, and company hiring blueprints.
          </p>
        </div>

        {/* Global Summary Dial */}
        <div className="flex items-center gap-3 bg-white/[0.03] border border-white/5 p-2 rounded-2xl">
          <div className="px-3 py-1 flex items-center gap-2 text-amber-300 font-extrabold text-xs">
            <Award className="w-4 h-4 text-amber-400" />
            <div>
              <span className="text-[9px] uppercase tracking-wider block text-gray-400 font-bold">Rank</span>
              <span>Lvl {scholarLevel}</span>
            </div>
          </div>
          <div className="h-6 w-px bg-white/10" />
          <div className="px-3 py-1 text-center">
            <span className="text-[10px] uppercase font-bold text-gray-400">Total XP</span>
            <p className="text-base font-extrabold text-white">{scholarXP} XP</p>
          </div>
          <div className="h-6 w-px bg-white/10" />
          <div className="px-3 py-1 text-center">
            <span className="text-[10px] uppercase font-bold text-gray-400">Enrolled</span>
            <p className="text-base font-extrabold text-cyan-400">{globalStats.enrolled}</p>
          </div>
          <div className="h-6 w-px bg-white/10" />
          <div className="px-3 py-1 text-center">
            <span className="text-[10px] uppercase font-bold text-gray-400">Milestones Done</span>
            <p className="text-base font-extrabold text-emerald-400">{globalStats.totalDaysCompleted}</p>
          </div>
        </div>
      </div>

      {/* Global Learning Progress Hero Cockpit */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 relative overflow-hidden shadow-2xl bg-gradient-to-r from-slate-900/90 via-slate-900/60 to-slate-950/90">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-3 max-w-xl">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Next-Gen Career Architecture
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-white">
              Chart Your Trajectory to Tier-1 Product & Quant CTCs
            </h3>
            <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
              Explore interactive living skill trees with real-time compensation intelligence, prerequisite branching graphs, and direct 1-click execution across Code Arena and Test Portal.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsDiagnoserOpen(true)}
                className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-extrabold text-xs shadow-lg shadow-cyan-500/25 flex items-center gap-2 transition-all cursor-pointer"
              >
                <BrainCircuit className="w-4 h-4" />
                <span>Diagnose My Skill Gaps with AI</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsCompareOpen(true)}
                className="px-4 py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 text-white font-extrabold text-xs flex items-center gap-2 border border-white/10 transition-all cursor-pointer"
              >
                <Scale className="w-4 h-4 text-cyan-400" />
                <span>Compare Tracks</span>
              </button>
            </div>
          </div>

          {/* Quick Stats Dial */}
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.03] border border-white/5 min-w-[240px]">
            <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <Trophy className="w-7 h-7" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-gray-400 font-bold">Global Mastery</p>
              <p className="text-2xl font-black text-white">{globalStats.overallPercent}%</p>
              <p className="text-[11px] text-gray-400">{globalStats.totalDaysCompleted} milestones completed</p>
            </div>
          </div>
        </div>
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-cyan-500 blur-[120px] opacity-15" />
      </div>

      {/* Target Company Track Quick Openers */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase tracking-wider text-gray-400 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-cyan-400" /> Target Company Blueprints
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {COMPANY_HIRING_TRACKS.map((track) => (
            <button
              key={track.id}
              type="button"
              onClick={() => {
                setSelectedRoadmap(track.roadmapRef);
                setActiveTab('company-tracks');
              }}
              className={`p-4 rounded-2xl border text-left bg-gradient-to-br ${track.color} transition-all hover:scale-[1.02] cursor-pointer space-y-2`}
            >
              <div className="flex items-center justify-between text-[10px] font-bold text-gray-300">
                <span>{track.badge}</span>
                <span className="text-amber-300">{track.targetCTC}</span>
              </div>
              <h4 className="text-sm font-black text-white">{track.name}</h4>
              <p className="text-[10px] text-gray-300 truncate">{track.companies.join(', ')}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Search and Domain Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {[
            { id: 'all', label: 'All Paths' },
            { id: 'software', label: 'Software & Tech' },
            { id: 'ai-data', label: 'AI & Data' },
            { id: 'cloud-cyber', label: 'Cloud & Cyber' },
            { id: 'mobile-game', label: 'Mobile & Games' },
            { id: 'gate-core', label: 'Core & GATE' }
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/25'
                  : 'bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white border border-white/5'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search roles, skills, topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-2xl pl-10 pr-4 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
          />
        </div>
      </div>

      {/* Roadmaps Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRoadmaps.map((r) => {
          const progressPct = calculateProgress(r.id);
          const Icon = r.icon;
          const status = getReadinessStatus(progressPct);
          const rIntel = CAREER_MARKET_INTEL[r.id] || CAREER_MARKET_INTEL['it-placements'];

          return (
            <div
              key={r.id}
              onClick={() => {
                setSelectedRoadmap(r.id);
                setActiveTab('tree');
              }}
              className="glass-panel p-6 rounded-3xl border border-white/10 hover:border-cyan-500/40 transition-all duration-300 hover:scale-[1.01] hover:shadow-2xl hover:shadow-cyan-950/30 flex flex-col justify-between gap-5 group cursor-pointer relative overflow-hidden"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className={`p-3 rounded-2xl bg-white/5 border border-white/10 ${r.color} group-hover:scale-110 transition-transform`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${status.bg} ${status.color} ${status.border}`}>
                    {status.badge}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-base font-extrabold text-white group-hover:text-cyan-300 transition-colors">
                    {r.title}
                  </h3>
                  <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                    {r.description}
                  </p>
                </div>

                {/* Market CTC Preview & Hiring Tags */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[10px] font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 px-2 py-0.5 rounded-md flex items-center gap-1">
                    <DollarSign className="w-3 h-3" /> {rIntel.fresherCTC}
                  </span>
                  <span className="text-[10px] font-bold bg-white/5 text-gray-300 px-2 py-0.5 rounded-md border border-white/5">
                    {rIntel.topCompanies.slice(0, 3).join(', ')}
                  </span>
                </div>
              </div>

              <div className="space-y-3 pt-3 border-t border-white/5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400 font-bold">Progress</span>
                  <span className={`font-black ${r.color}`}>{progressPct}%</span>
                </div>
                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${r.bgColor} rounded-full transition-all duration-500`}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-cyan-400 font-bold group-hover:translate-x-1 transition-transform">
                  <span>Launch Living Skill Tree</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* AI Skill Gap Diagnoser Modal */}
      <AiSkillGapDiagnoserModal
        isOpen={isDiagnoserOpen}
        onClose={() => setIsDiagnoserOpen(false)}
        roadmap={ROADMAPS[0]}
      />

      {/* Role Comparison Modal */}
      <RoleComparisonModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        onSelectRoadmap={(id) => {
          setSelectedRoadmap(id);
          setActiveTab('tree');
        }}
      />
    </div>
  );
}
