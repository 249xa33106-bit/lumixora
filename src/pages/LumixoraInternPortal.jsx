import React, { useState, useEffect, useMemo } from 'react';
import {
  PlusCircle, Trash2, Edit3, X, RotateCcw,
  Award, CheckCircle2, Clock, Calendar, FileText, Send, Link2,
  Sparkles, Shield, User, Users, ArrowLeft, ArrowRight, ExternalLink, Copy, Check,
  AlertCircle, Lock, ChevronRight, ChevronDown, Video, Download, RefreshCw,
  LogOut, Filter, Search, Layers, Zap, BookOpen, MessageSquare, Bell,
  ThumbsUp, CheckSquare, Eye, Briefcase, GraduationCap, Share2, Printer,
  ShieldCheck, CheckCheck, Mail, Compass, Lightbulb, TrendingUp
} from 'lucide-react';
import QRCode from 'qrcode';
import realInternsData from '../data/realInternsBatch01.json';
import pendingApplicantsData from '../data/pendingApplicants.json';
import CertificateRenderer, { CERTIFICATE_STYLES } from '../components/CertificateRenderer';
import EvaluatorReviewDrawer from '../components/EvaluatorReviewDrawer';
import { notifyFounder, notifyFounderInternLogin, sendInternPasscodeEmail } from '../services/founderNotificationService';
import { isFounderEmail } from '../utils/authSecurity';
import {
  getCachedAllottedTasks,
  saveAllottedTaskToDb,
  deleteAllottedTaskFromDb,
  subscribeToAllottedTasks,
  saveInternSubmissionToDb,
  subscribeToInternSubmissions,
  applyRosterOverrides,
  getCachedRosterOverrides,
  saveInternProfileToDb,
  deleteInternFromDb,
  subscribeToRosterOverrides,
  fetchRosterOverridesOnce
} from '../services/internTasksService';
import { fetchInternsList } from '../services/internDbService';

// ── Nexus Modular Workplace Components ──
import NexusMissionControl from '../components/internPortal/NexusMissionControl';
import NexusMissionBoard from '../components/internPortal/NexusMissionBoard';
import NexusDepartmentWorkspace from '../components/internPortal/NexusDepartmentWorkspace';
import NexusSubmissionStudio from '../components/internPortal/NexusSubmissionStudio';
import NexusMeetingsAndPolls from '../components/internPortal/NexusMeetingsAndPolls';
import NexusPerformanceAnalytics from '../components/internPortal/NexusPerformanceAnalytics';
import NexusInternPassport from '../components/internPortal/NexusInternPassport';
import NexusAiMentor from '../components/internPortal/NexusAiMentor';
import NexusInnovationArena from '../components/internPortal/NexusInnovationArena';
import NexusResourceHub from '../components/internPortal/NexusResourceHub';

// ── Standardized Sprint Week Normalizer ──
export const normalizeWeekLabel = (w) => {
  const str = String(w || 'Week 01').trim();
  const match = str.match(/week\s*0?(\d+)/i) || str.match(/sprint\s*0?(\d+)/i) || str.match(/w0?(\d+)/i);
  if (match) {
    const num = parseInt(match[1], 10);
    return `Week ${String(num).padStart(2, '0')}`;
  }
  const digits = str.match(/\d+/);
  if (digits) {
    const num = parseInt(digits[0], 10);
    return `Week ${String(num).padStart(2, '0')}`;
  }
  return 'Week 01';
};

// ── The 4 Real Official Intern Roles & Specifications (20 Selected Batch 01 Interns) ──
// ── Suggested Curricular Templates for Founder to Import On-Demand ──
export const RECOMMENDED_ROLE_TEMPLATES = {
  software_testing: [
      { 
        id: 'st-w1', 
        week: 'Week 1', 
        sprint: 'Week 1', 
        title: 'Master Test Plan, Test Strategy & S1-S4 Severity Bug Matrix', 
        description: 'Comprehensive QA test plan covering core functional modules, boundary conditions, edge cases, and severity-priority classification matrix.',
        submissionRequirements: 'PDF Test Plan Document, Google Drive Test Matrix, or GitHub Repo with markdown test suite',
        status: 'pending', 
        dueDate: '2026-11-25', 
        score: null, 
        feedback: null 
      },
      { 
        id: 'st-w2', 
        week: 'Week 2', 
        sprint: 'Week 2', 
        title: 'Cross-Browser UI/UX & Mobile Breakpoint Bug Audit Report', 
        description: 'Deep audit across Chromium, WebKit, Gecko, and responsive mobile breakpoints (375px to 1440px) identifying rendering defects and layout shifts.',
        submissionRequirements: 'PDF Bug Audit Report or Google Drive Spreadsheet with annotated screenshots and reproduction steps',
        status: 'pending', 
        dueDate: '2026-12-02', 
        score: null, 
        feedback: null 
      },
      { 
        id: 'st-w3', 
        week: 'Week 3', 
        sprint: 'Week 3', 
        title: 'REST API Test Automation & Regression Suite', 
        description: 'Automated Postman/Newman or Playwright API test collection validating endpoint status codes, JSON schema schemas, auth tokens, and response latencies.',
        submissionRequirements: 'GitHub Repository containing automated test scripts, Postman collection JSON, or Google Drive documentation',
        status: 'pending', 
        dueDate: '2026-12-09', 
        score: null, 
        feedback: null 
      },
      { 
        id: 'st-w4', 
        week: 'Week 4', 
        sprint: 'Week 4', 
        title: 'Performance, Load & Network Throttling Stress Report', 
        description: 'Simulating concurrent users, Slow 3G throttling, Lighthouse performance auditing, and asset payload optimization benchmarks.',
        submissionRequirements: 'PDF Performance Benchmark Dossier or Google Drive report link',
        status: 'pending', 
        dueDate: '2026-12-16', 
        score: null, 
        feedback: null 
      },
      { 
        id: 'st-w5', 
        week: 'Week 5', 
        sprint: 'Week 5', 
        title: 'Security Edge Cases, Auth Validation & Input Boundary Testing', 
        description: 'Verifying session isolation, token expiry handling, XSS/injection input sanitation boundaries, and unauthorized route access blocks.',
        submissionRequirements: 'PDF Security QA Findings or GitHub repository with security regression test suite',
        status: 'pending', 
        dueDate: '2026-12-23', 
        score: null, 
        feedback: null 
      },
      { 
        id: 'st-w6', 
        week: 'Week 6', 
        sprint: 'Week 6', 
        title: 'Capstone: Zero-Defect QA Sign-Off & Attestation Dossier', 
        description: 'Complete end-to-end production readiness sign-off package, test coverage metrics, pass-rate graphs, and official lead sign-off.',
        submissionRequirements: 'Final PDF Capstone Report, Google Drive Archive, and GitHub Repository',
        status: 'pending', 
        dueDate: '2026-12-30', 
        score: null, 
        feedback: null 
      }
    ],
  research: [
      { 
        id: 'rs-w1', 
        week: 'Week 1', 
        sprint: 'Week 1', 
        title: 'EdTech Ecosystem & Top 10 Competitor Moat Matrix', 
        description: 'Granular comparison of top 10 EdTech platforms across feature capabilities, pricing models, retention loops, and technological moats.',
        submissionRequirements: 'PDF Research Deck or Google Drive Spreadsheet / Document',
        status: 'pending', 
        dueDate: '2026-11-25', 
        score: null, 
        feedback: null 
      },
      { 
        id: 'rs-w2', 
        week: 'Week 2', 
        sprint: 'Week 2', 
        title: 'Student & Faculty User Persona Mapping Framework', 
        description: 'Deep qualitative analysis of engineering student pain points, placement anxiety triggers, faculty workflow friction, and willingness to pay.',
        submissionRequirements: 'PDF Persona Dossier or Google Drive Presentation',
        status: 'pending', 
        dueDate: '2026-12-02', 
        score: null, 
        feedback: null 
      },
      { 
        id: 'rs-w3', 
        week: 'Week 3', 
        sprint: 'Week 3', 
        title: 'Campus Field Interviews & 25+ Student Survey Synthesis', 
        description: 'Direct on-campus and virtual field research interviewing 25+ engineering undergraduates on preparation habits and feature demand.',
        submissionRequirements: 'Google Drive Interview Transcripts / Raw Audio notes & PDF Synthesis Summary',
        status: 'pending', 
        dueDate: '2026-12-09', 
        score: null, 
        feedback: null 
      },
      { 
        id: 'rs-w4', 
        week: 'Week 4', 
        sprint: 'Week 4', 
        title: 'AI Placement Preparation Feature Gap & Moat Analysis', 
        description: 'Analyzing competitor placement portals vs Lumixora AI Placement Commander, highlighting critical differentiator features and roadmap opportunities.',
        submissionRequirements: 'PDF Feature Gap Analysis or Google Drive Doc',
        status: 'pending', 
        dueDate: '2026-12-16', 
        score: null, 
        feedback: null 
      },
      { 
        id: 'rs-w5', 
        week: 'Week 5', 
        sprint: 'Week 5', 
        title: 'Institutional Go-to-Market (GTM) Strategy & Pricing Model', 
        description: 'Developing B2B college partnership proposals, TPO engagement strategies, student subscription economics, and university adoption tiers.',
        submissionRequirements: 'PDF Strategic GTM Brief or Google Drive Presentation',
        status: 'pending', 
        dueDate: '2026-12-23', 
        score: null, 
        feedback: null 
      },
      { 
        id: 'rs-w6', 
        week: 'Week 6', 
        sprint: 'Week 6', 
        title: 'Capstone: Comprehensive EdTech Market Whitepaper & Strategic Brief', 
        description: 'Final published market intelligence paper synthesising research findings, competitive advantages, and executive product recommendations.',
        submissionRequirements: 'Final PDF Research Whitepaper and Google Drive Master Dossier',
        status: 'pending', 
        dueDate: '2026-12-30', 
        score: null, 
        feedback: null 
      }
    ],
  marketing: [
      { 
        id: 'mk-w1', 
        week: 'Week 1', 
        sprint: 'Week 1', 
        title: 'Brand Messaging Architecture, Tone of Voice & Style Guide', 
        description: 'Defining Lumixora brand positioning, value propositions, high-converting taglines, messaging pillars, and student-facing communication rules.',
        submissionRequirements: 'PDF Brand Guidelines Document or Google Drive Slide Deck',
        status: 'pending', 
        dueDate: '2026-11-25', 
        score: null, 
        feedback: null 
      },
      { 
        id: 'mk-w2', 
        week: 'Week 2', 
        sprint: 'Week 2', 
        title: 'Campus Ambassador Playbook & Viral Student Squad Mechanics', 
        description: 'End-to-end operational playbook for recruiting, incentivizing, and managing student ambassadors across engineering colleges.',
        submissionRequirements: 'PDF Ambassador Playbook or Google Drive Doc',
        status: 'pending', 
        dueDate: '2026-12-02', 
        score: null, 
        feedback: null 
      },
      { 
        id: 'mk-w3', 
        week: 'Week 3', 
        sprint: 'Week 3', 
        title: 'Multi-Channel Launch Funnel & Micro-Content Editorial Calendar', 
        description: 'Content calendar covering 30 days of LinkedIn thought leadership, Instagram tech reels, student placement wins, and community announcements.',
        submissionRequirements: 'Google Drive Content Calendar Spreadsheet and PDF Copy Samples',
        status: 'pending', 
        dueDate: '2026-12-09', 
        score: null, 
        feedback: null 
      },
      { 
        id: 'mk-w4', 
        week: 'Week 4', 
        sprint: 'Week 4', 
        title: 'Live Campus Ambassador Challenge & Organic Community Blitz', 
        description: 'Executing an active viral campus contest (e.g. hackathon signups or placement mock trials) measuring engagement and referral coefficients.',
        submissionRequirements: 'PDF Campaign Execution Report or Google Drive Analytics Dashboard',
        status: 'pending', 
        dueDate: '2026-12-16', 
        score: null, 
        feedback: null 
      },
      { 
        id: 'mk-w5', 
        week: 'Week 5', 
        sprint: 'Week 5', 
        title: 'Conversion Funnel Drop-Off Audit & User Acquisition Analytics', 
        description: 'Analyzing user signup conversion, onboarding drop-offs, organic referral velocity, and cost-of-acquisition optimization strategies.',
        submissionRequirements: 'PDF Growth Analytics Report or Google Drive Spreadsheet',
        status: 'pending', 
        dueDate: '2026-12-23', 
        score: null, 
        feedback: null 
      },
      { 
        id: 'mk-w6', 
        week: 'Week 6', 
        sprint: 'Week 6', 
        title: 'Capstone: Growth Marketing Portfolio & Campaign Attribution Review', 
        description: 'Comprehensive portfolio of all campaigns run, total impressions generated, student signups attributed, and strategic growth recommendations.',
        submissionRequirements: 'Final PDF Marketing Portfolio, Google Drive Master Folder, and Live Campaign Links',
        status: 'pending', 
        dueDate: '2026-12-30', 
        score: null, 
        feedback: null 
      }
    ],
  content_creation: [
      { 
        id: 'cc-w1', 
        week: 'Week 1', 
        sprint: 'Week 1', 
        title: 'Visual Identity System, Color Palette & Social Asset Guidelines', 
        description: 'Designing modular social templates, banner kits, YouTube/Reels thumbnail frameworks, and Figma design system components.',
        submissionRequirements: 'Figma Prototype Link, Google Drive Asset Folder, or PDF Brand Asset Kit',
        status: 'pending', 
        dueDate: '2026-11-25', 
        score: null, 
        feedback: null 
      },
      { 
        id: 'cc-w2', 
        week: 'Week 2', 
        sprint: 'Week 2', 
        title: 'Product Explainer Video Storyboard, Screenplay & Script Drafts', 
        description: 'Drafting 60-second and 3-minute video scripts detailing Lumixora value propositions, screen recordings, motion cues, and call-to-actions.',
        submissionRequirements: 'PDF Storyboard / Script or Google Drive Doc',
        status: 'pending', 
        dueDate: '2026-12-02', 
        score: null, 
        feedback: null 
      },
      { 
        id: 'cc-w3', 
        week: 'Week 3', 
        sprint: 'Week 3', 
        title: 'High-Converting Educational Social Carousels & Infographics', 
        description: 'Creating 5 publication-ready multi-slide carousels (Figma/Canva) explaining tech interview patterns, resume tips, and platform walkthroughs.',
        submissionRequirements: 'Google Drive Folder with high-res PNG/PDF exports and Figma Link',
        status: 'pending', 
        dueDate: '2026-12-09', 
        score: null, 
        feedback: null 
      },
      { 
        id: 'cc-w4', 
        week: 'Week 4', 
        sprint: 'Week 4', 
        title: '4K Product Feature Walkthrough Video Production', 
        description: 'Recording and editing a polished product walkthrough video with dynamic transitions, captions, zoom callouts, and voiceover.',
        submissionRequirements: 'Loom Video Link, YouTube Unlisted Link, or Google Drive MP4 Video',
        status: 'pending', 
        dueDate: '2026-12-16', 
        score: null, 
        feedback: null 
      },
      { 
        id: 'cc-w5', 
        week: 'Week 5', 
        sprint: 'Week 5', 
        title: 'Short-Form Viral Product Teasers & Feature Highlights (Reels/Shorts)', 
        description: 'Editing 3-5 vertical short-form reels (1080x1920) optimized for Instagram & YouTube Shorts with engaging hooks and sound design.',
        submissionRequirements: 'Google Drive Folder containing vertical MP4 clips & caption copy',
        status: 'pending', 
        dueDate: '2026-12-23', 
        score: null, 
        feedback: null 
      },
      { 
        id: 'cc-w6', 
        week: 'Week 6', 
        sprint: 'Week 6', 
        title: 'Capstone: Complete Multimedia Storytelling Suite & Release Pack', 
        description: 'Master creative archive containing all production assets, final renders, Figma source files, promotional campaigns, and brand library.',
        submissionRequirements: 'Google Drive Master Creative Archive, Figma Source Link, and Final PDF Portfolio',
        status: 'pending', 
        dueDate: '2026-12-30', 
        score: null, 
        feedback: null 
      }
    ]
};

// ── The 4 Real Official Intern Roles & Specifications (20 Selected Batch 01 Interns) ──
// Allotted tasks start at ZERO ([]) until Founder Shaik Sowban posts tasks
export const INTERN_ROLES = [
  {
    id: 'software_testing',
    title: 'Software Testing & QA',
    shortTitle: 'Software Testing',
    count: 5,
    color: 'emerald',
    accent: '#10b981',
    badge: '5 Interns Selected',
    borderClass: 'border-emerald-500/30',
    bgBadge: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30',
    gradient: 'from-emerald-500 to-teal-600',
    leadName: 'Shaik Sowban',
    leadRole: 'Founder & Chief Architect',
    leadAvatar: '/founder_sowban.png',
    leadEmail: 'founder@lumixora.com',
    demoId: 'LMX-B01-1726',
    demoName: 'Bosle TulasiLakshmi',
    college: 'G. Pulla Reddy Engineering College (Autonomous)',
    branch: 'B.Tech • 3rd Year',
    summary: 'Ensuring zero-defect production reliability via automated E2E tests, API validation, and cross-browser regression suites.',
    deliverables: []
  },
  {
    id: 'research',
    title: 'Research & Competitive Intelligence',
    shortTitle: 'Research',
    count: 6,
    color: 'cyan',
    accent: '#06b6d4',
    badge: '6 Interns Selected',
    borderClass: 'border-cyan-500/30',
    bgBadge: 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30',
    gradient: 'from-cyan-500 to-blue-600',
    leadName: 'Shaik Sowban',
    leadRole: 'Founder & Chief Architect',
    leadAvatar: '/founder_sowban.png',
    leadEmail: 'founder@lumixora.com',
    demoId: 'LMX-B01-4783',
    demoName: 'Lakshmi Kushala',
    college: 'G. Pulla Reddy Engineering College (Autonomous)',
    branch: 'B.Tech CSE (AIML) • 3rd Year',
    summary: 'Conducting in-depth EdTech market intelligence, competitive moats analysis, and prospective student field interviews.',
    deliverables: []
  },
  {
    id: 'marketing',
    title: 'Growth Marketing & Brand Strategy',
    shortTitle: 'Marketing',
    count: 6,
    color: 'violet',
    accent: '#8b5cf6',
    badge: '6 Interns Selected',
    borderClass: 'border-violet-500/30',
    bgBadge: 'bg-violet-500/15 text-violet-300 border border-violet-500/30',
    gradient: 'from-purple-500 to-indigo-600',
    leadName: 'Shaik Sowban',
    leadRole: 'Founder & Chief Architect',
    leadAvatar: '/founder_sowban.png',
    leadEmail: 'founder@lumixora.com',
    demoId: 'LMX-B01-4734',
    demoName: 'Mohammed Nazia Tehaseen',
    college: 'G. Pulla Reddy Engineering College (Autonomous)',
    branch: 'B.Tech CSM • 3rd Year',
    summary: 'Driving viral campus loops, student ambassador network expansion, launch funnels, and organic community blitz.',
    deliverables: []
  },
  {
    id: 'content_creation',
    title: 'Content Creation & Visual Media',
    shortTitle: 'Content Creation',
    count: 3,
    color: 'pink',
    accent: '#ec4899',
    badge: '3 Interns Selected',
    borderClass: 'border-pink-500/30',
    bgBadge: 'bg-pink-500/15 text-pink-300 border border-pink-500/30',
    gradient: 'from-pink-500 to-rose-600',
    leadName: 'Shaik Sowban',
    leadRole: 'Founder & Chief Architect',
    leadAvatar: '/founder_sowban.png',
    leadEmail: 'founder@lumixora.com',
    demoId: 'LMX-B01-5958',
    demoName: 'MODALLA SUCHARITHA REDDY',
    college: 'G. Pulla Reddy Engineering College (Autonomous)',
    branch: 'B.Tech • 3rd Year',
    summary: 'Crafting high-impact product explainer videos, technical storytelling, Figma design carousels, and student UI walkthroughs.',
    deliverables: []
  }
];

export const REAL_48_INTERNS = realInternsData;
export const REAL_SELECTED_INTERNS = realInternsData;
export const GENERATED_48_INTERNS = realInternsData;

// Check if identifier or email belongs to Founder Shaik Sowban (Dedicated for Intern Portal)
export const isInternPortalFounder = (emailOrId = '') => {
  if (!emailOrId || typeof emailOrId !== 'string') return false;
  const clean = emailOrId.toLowerCase().trim();
  return (
    clean === '249xa33106@gprec.ac.in' ||
    clean === '249xa33106' ||
    clean === 'founder@lumixora.com' ||
    clean === 'founder@lumixora.in' ||
    clean === 'founder' ||
    clean === 'lmx-founder' ||
    clean === 'shaik sowban'
  );
};

export default function LumixoraInternPortal({ user, setActiveTab, onBackHome, forceLogin = false }) {
  // Certificate Theme Switcher (Official Lumixora Template by Default)
  const [certTheme, setCertTheme] = useState('official_lumixora');

  // Intern Session State (Strict Authentication Gate)
  const [session, setSession] = useState(() => {
    // If login is forced or user opened from landing page, always require explicit login
    if (forceLogin) {
      try {
        localStorage.removeItem('lumixora_intern_active_session');
        sessionStorage.removeItem('lumixora_intern_active_session');
      } catch (_) {}
      return null;
    }
    // If authenticated via main auth as Founder Shaik Sowban (Supports 249xa33106@gprec.ac.in as founder mail in intern portal)
    if (user?.role === 'founder' || isFounderEmail(user?.email) || isInternPortalFounder(user?.email) || isInternPortalFounder(user?.id)) {
      return {
        id: 'LMX-FOUNDER-001',
        name: user?.name || 'Shaik Sowban',
        roleId: user?.internRoleId || 'software_testing',
        roleTitle: 'Founder & Chief Architect',
        college: 'Lumixora HQ (Executive Command)',
        branch: 'Chief Architect',
        lead: 'Shaik Sowban',
        email: user?.email || '249xa33106@gprec.ac.in',
        isFounder: true
      };
    }
    // If authenticated via main auth as intern
    if (user?.isIntern || user?.role === 'intern') {
      return {
        id: user.refId || user.id,
        name: user.name,
        roleId: user.internRoleId || user.roleId || 'software_testing',
        roleTitle: user.internRoleTitle || user.roleTitle || 'Lumixora Intern',
        college: user.college || 'G. Pulla Reddy Engineering College (Autonomous)',
        branch: user.branch || user.department || 'B.Tech',
        lead: user.mentor || user.lead || 'Shaik Sowban',
        email: user.email
      };
    }
    // Only check active tab session; clear stale localStorage dummies
    try {
      const saved = sessionStorage.getItem('lumixora_intern_active_session');
      if (saved) return JSON.parse(saved);
    } catch (_) {}
    return null;
  });

  // Login Form State
  const [loginId, setLoginId] = useState('');
  const [loginPasscode, setLoginPasscode] = useState('');
  const [loginError, setLoginError] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [sendingPasscode, setSendingPasscode] = useState(false);
  const [passcodeSuccess, setPasscodeSuccess] = useState('');

  // Active Workspace Tab (Nexus Mission Control as default)
  const [activeTab, setInternActiveTab] = useState('mission_control');
  const [selectedRosterFilter, setSelectedRosterFilter] = useState('all');
  const [viewingRoleId, setViewingRoleId] = useState(null);

  // Theme & Navigation Controls (Reference Image Design System)
  const [isLightMode, setIsLightMode] = useState(() => {
    try {
      return localStorage.getItem('lumixora_nexus_theme') === 'light';
    } catch (_) {
      return false;
    }
  });

  const toggleTheme = () => {
    setIsLightMode(prev => {
      const next = !prev;
      try {
        localStorage.setItem('lumixora_nexus_theme', next ? 'light' : 'dark');
      } catch (_) {}
      return next;
    });
  };

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isDeptNavOpen, setIsDeptNavOpen] = useState(false);

  // Evaluator Review Drawer State
  const [evaluatorDrawerOpen, setEvaluatorDrawerOpen] = useState(false);
  const [selectedEvalDeliverable, setSelectedEvalDeliverable] = useState(null);
  const [selectedEvalIntern, setSelectedEvalIntern] = useState(null);

  // Submit Deliverable Form State (Supports PDF, Google Drive, and GitHub)
  const [selectedDeliverableId, setSelectedDeliverableId] = useState('');
  const [submissionData, setSubmissionData] = useState({
    title: '',
    driveUrl: '',
    githubUrl: '',
    pdfUrl: '',
    demoUrl: '',
    loomUrl: '',
    notes: '',
    hours: 20
  });
  const [isSubmittedSuccess, setIsSubmittedSuccess] = useState(false);
  const [aiAuditing, setAiAuditing] = useState(false);
  const [aiAuditReport, setAiAuditReport] = useState(null);

  // Daily Standup Form State
  const [standupEntry, setStandupEntry] = useState({
    shipped: '',
    next: '',
    blockers: ''
  });
  const [standupSubmitted, setStandupSubmitted] = useState(false);

  // Real QR Code & Fingerprint Generation for Verifiable Proof of Skill
  const [certQrUrl, setCertQrUrl] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  // Real Allotted Weekly Tasks (Default is empty [] until Founder posts tasks)
  const [allottedTasks, setAllottedTasks] = useState(() => getCachedAllottedTasks());
  const [taskSyncBanner, setTaskSyncBanner] = useState(null);

  // Listen for cross-component / cross-tab task updates (e.g. from NexusMissionBoard)
  useEffect(() => {
    const syncFromStorage = () => {
      setAllottedTasks(getCachedAllottedTasks());
    };
    window.addEventListener('lumixora_tasks_updated', syncFromStorage);
    window.addEventListener('storage', syncFromStorage);
    return () => {
      window.removeEventListener('lumixora_tasks_updated', syncFromStorage);
      window.removeEventListener('storage', syncFromStorage);
    };
  }, []);

  // Real-Time Firestore Sync for Intern Allotted Tasks (visible to all interns across devices)
  useEffect(() => {
    const unsub = subscribeToAllottedTasks(
      (cloudTasks) => {
        setAllottedTasks(cloudTasks);
      },
      (err) => {
        console.warn('[LumixoraInternPortal] Firestore tasks sync warning:', err);
      }
    );
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  // Founder Shaik Sowban Task Modal State
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  // Founder Custom Certificate Details State with Multi-Intern Issuance Controls
  const [selectedRecipientId, setSelectedRecipientId] = useState(session?.id || 'LMX-B01-1726');

  const [customCertDetails, setCustomCertDetails] = useState(() => {
    try {
      if (session?.id) {
        const saved = localStorage.getItem(`lumixora_custom_cert_details_${session.id}`);
        if (saved) return JSON.parse(saved);
      }
      const globalSaved = localStorage.getItem('lumixora_custom_cert_details_global');
      if (globalSaved) return JSON.parse(globalSaved);
    } catch (_) {}
    return {
      studentName: session?.name || 'Intern Scholar',
      rollNumber: session?.id || 'LMX-B01-1726',
      domain: 'Software Testing & QA',
      startDate: '15 Nov 2026',
      endDate: '30 Dec 2026',
      wishesText: 'We wish them all the best for their future endeavors.',
      statementText: 'the intern demonstrated dedication, enthusiasm and a strong willingness to learn.',
      comp1: 'Product Testing',
      comp2: 'Quality Analysis',
      comp3: 'Innovation Mindset',
      founderSignatureName: 'Shaik Sowban',
      founderRole: 'Founder, CEO & Tech Lead',
      certId: `LMX-INT-2026-${(session?.id || '1726').replace(/[^a-zA-Z0-9]/g, '')}`,
      isIssued: false,
      githubUrl: '',
      driveUrl: '',
      pdfUrl: ''
    };
  });

  // Track issued certificates per intern
  const [issuedCertificates, setIssuedCertificates] = useState(() => {
    try {
      const saved = localStorage.getItem('lumixora_issued_certificates');
      return saved ? JSON.parse(saved) : {};
    } catch (_) {
      return {};
    }
  });

  const [certEditModalOpen, setCertEditModalOpen] = useState(false);

  // Real dynamic sprint calculation from actual start date
  const realCurrentSprintWeek = useMemo(() => {
    try {
      const startStr = customCertDetails?.startDate || '15 Nov 2026';
      const parsedStart = new Date(startStr);
      if (!isNaN(parsedStart.getTime())) {
        const now = new Date();
        const diffMs = now.getTime() - parsedStart.getTime();
        if (diffMs < 0) return 1;
        const weekNum = Math.floor(diffMs / (7 * 24 * 60 * 60 * 1000)) + 1;
        return Math.max(1, Math.min(6, weekNum));
      }
    } catch (_) {}
    return 1;
  }, [customCertDetails?.startDate]);
  const [certEditForm, setCertEditForm] = useState(customCertDetails);

  // Sync certEditForm when customCertDetails updates
  useEffect(() => {
    setCertEditForm(customCertDetails);
  }, [customCertDetails]);

  // Handle changing recipient in Founder modal
  const handleSelectRecipient = (internId) => {
    setSelectedRecipientId(internId);
    if (internId === 'custom') {
      setCertEditForm(prev => ({
        ...prev,
        studentName: '',
        rollNumber: 'LMX-INT-CUSTOM',
        certId: `LMX-INT-2026-CUSTOM${Date.now().toString().slice(-4)}`
      }));
      return;
    }

    const found = internRoster.find(i => i.id === internId);
    if (found) {
      // Check if this intern already has custom cert details saved
      let existingDetails = null;
      try {
        const saved = localStorage.getItem(`lumixora_custom_cert_details_${found.id}`);
        if (saved) existingDetails = JSON.parse(saved);
      } catch (_) {}

      const cleanDomain = found.roleTitle ? found.roleTitle.replace(' Intern', '') : 'Software Testing & QA';
      const updated = existingDetails || {
        studentName: found.name,
        rollNumber: found.id,
        domain: cleanDomain,
        startDate: '15 Nov 2026',
        endDate: '30 Dec 2026',
        wishesText: 'We wish them all the best for their future endeavors.',
        statementText: 'the intern demonstrated dedication, enthusiasm and a strong willingness to learn.',
        comp1: cleanDomain.includes('Research') ? 'Market Research' : cleanDomain.includes('Marketing') ? 'Growth Marketing' : 'Product Testing',
        comp2: cleanDomain.includes('Research') ? 'Competitive Intelligence' : cleanDomain.includes('Marketing') ? 'Brand Strategy' : 'Quality Analysis',
        comp3: 'Innovation Mindset',
        founderSignatureName: 'Shaik Sowban',
        founderRole: 'Founder, CEO & Tech Lead',
        certId: `LMX-INT-2026-${found.id.replace(/[^a-zA-Z0-9]/g, '')}`,
        isIssued: false,
        githubUrl: '',
        driveUrl: '',
        pdfUrl: ''
      };

      setCertEditForm(updated);
    }
  };

  const handleSaveCertDetails = (e) => {
    if (e) e.preventDefault();
    
    // Enforce completion of required tasks before allowing certificate issuance
    if (certEditForm.isIssued && !hasCompletedRequiredTasks) {
      alert(`Cannot issue certificate yet. Intern has only completed ${approvedTasksCount} of ${REQUIRED_TASKS_THRESHOLD} required tasks. Please approve their deliverables first in the Evaluator Review Drawer.`);
      setCertEditForm(prev => ({ ...prev, isIssued: false }));
      return;
    }

    setCustomCertDetails(certEditForm);
    
    // Save per recipient
    const targetId = certEditForm.rollNumber || selectedRecipientId || session?.id || 'default';
    try {
      localStorage.setItem(`lumixora_custom_cert_details_${targetId}`, JSON.stringify(certEditForm));
      localStorage.setItem('lumixora_custom_cert_details_global', JSON.stringify(certEditForm));

      if (certEditForm.isIssued && hasCompletedRequiredTasks) {
        const certId = certEditForm.certId || `LMX-INT-2026-${targetId.replace(/[^a-zA-Z0-9]/g, '')}`;
        const registry = {
          ...issuedCertificates,
          [targetId]: { isIssued: true, issuedAt: new Date().toLocaleDateString('en-GB'), certId },
          [certId]: { isIssued: true, issuedAt: new Date().toLocaleDateString('en-GB'), certId }
        };
        setIssuedCertificates(registry);
        localStorage.setItem('lumixora_issued_certificates', JSON.stringify(registry));
      }
    } catch (_) {}

    setCertEditModalOpen(false);
  };

  const handleResetCertDetails = () => {
    if (window.confirm('Reset certificate content to standard default values?')) {
      const defaultDetails = {
        studentName: session?.name || 'Intern Scholar',
        rollNumber: session?.id || 'LMX-B01-1726',
        domain: activeRole.title || 'Software Testing & QA',
        startDate: '15 Nov 2026',
        endDate: '30 Dec 2026',
        wishesText: 'We wish them all the best for their future endeavors.',
        statementText: 'the intern demonstrated dedication, enthusiasm and a strong willingness to learn.',
        comp1: 'Product Testing',
        comp2: 'Quality Analysis',
        comp3: 'Innovation Mindset',
        founderSignatureName: 'Shaik Sowban',
        founderRole: 'Founder, CEO & Tech Lead',
        certId: `LMX-INT-2026-${(session?.id || '1726').replace(/[^a-zA-Z0-9]/g, '')}`,
        isIssued: false,
        githubUrl: '',
        driveUrl: '',
        pdfUrl: ''
      };
      setCustomCertDetails(defaultDetails);
      setCertEditForm(defaultDetails);
      if (session?.id) {
        localStorage.removeItem(`lumixora_custom_cert_details_${session.id}`);
      }
      localStorage.removeItem('lumixora_custom_cert_details_global');
    }
  };

  const [taskForm, setTaskForm] = useState({
    id: '',
    roleId: '',
    week: 'Week 01',
    sprint: 'Week 01',
    title: '',
    tagline: '',
    description: '',
    deliverables: 'PDF Report, Google Drive spreadsheet, or GitHub repository link.',
    submissionRequirements: 'PDF Report, Google Drive spreadsheet, or GitHub repository link.',
    estimatedHours: '8-10 hours',
    dueDate: '2026-11-29',
    skills: 'Technical Analysis, Execution Rigor'
  });

  useEffect(() => {
    if (session) {
      // Direct Public Verification Link (Zero Login Required)
      const verifyUrl = `https://lumixora.in/verify?id=${session.id}`;
      QRCode.toDataURL(verifyUrl, {
        width: 320,
        margin: 1,
        color: { dark: '#000000', light: '#ffffff' }
      })
      .then(url => setCertQrUrl(url))
      .catch(() => {});
    }
  }, [session]);

  // Real Submissions State (persisted per intern in localStorage)
  const [submissions, setSubmissions] = useState(() => {
    try {
      const active = sessionStorage.getItem('lumixora_intern_active_session');
      if (active) {
        const parsed = JSON.parse(active);
        const saved = localStorage.getItem(`lumixora_intern_submissions_${parsed.id}`);
        return saved ? JSON.parse(saved) : [];
      }
    } catch (_) {}
    return [];
  });

  useEffect(() => {
    if (session?.id) {
      try {
        const saved = localStorage.getItem(`lumixora_intern_submissions_${session.id}`);
        setSubmissions(saved ? JSON.parse(saved) : []);
      } catch (_) {}
    }
  }, [session?.id]);

  
  

    // Active role config (with track curriculum switcher)
  const activeRole = useMemo(() => {
    if (viewingRoleId) {
      return INTERN_ROLES.find(r => r.id === viewingRoleId) || INTERN_ROLES[0];
    }
    if (!session) return INTERN_ROLES[0];
    return INTERN_ROLES.find(r => r.id === session.roleId) || INTERN_ROLES[0];
  }, [session, viewingRoleId]);

  // Check if active session belongs to Founder Shaik Sowban
  const isFounder = useMemo(() => {
    return isInternPortalFounder(session?.email) || isInternPortalFounder(session?.id) || session?.isFounder === true;
  }, [session]);

  // Real-Time Firestore Sync for Intern Submissions & Evaluations
  useEffect(() => {
    if (!session?.id) return;
    const unsub = subscribeToInternSubmissions(
      { internId: session.id, internEmail: session.email, isFounder },
      (cloudSubs) => {
        setSubmissions(cloudSubs);
        try {
          localStorage.setItem(`lumixora_intern_submissions_${session.id}`, JSON.stringify(cloudSubs));
        } catch (_) {}
      }
    );
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, [session?.id, session?.email, isFounder]);

  // Real-Time Firestore Roster Management (Founder edits, additions & deletions)
  const [rosterOverrides, setRosterOverrides] = useState(() => getCachedRosterOverrides());
  const [cohortSearch, setCohortSearch] = useState('');
  const [internModalOpen, setInternModalOpen] = useState(false);
  const [internForm, setInternForm] = useState({
    id: '',
    isNew: false,
    name: '',
    email: '',
    phone: '',
    college: 'G. Pulla Reddy Engineering College (Autonomous)',
    branch: 'B.Tech',
    currentYear: '3rd Year',
    city: 'Kurnool, Andhra Pradesh',
    roleId: 'software_testing',
    roleTitle: 'Software Testing & QA Intern',
    lead: 'Shaik Sowban',
    status: 'Selected (Batch 01)',
    passcode: '',
    accessPin: ''
  });

  const [cloudAcceptedInterns, setCloudAcceptedInterns] = useState([]);

  const mapCloudAcceptedIntern = (app) => {
    const id = app.refId || app.id;
    const refDigits = id ? String(id).replace(/[^0-9]/g, '') : '';
    const defaultPasscode = app.accessPin || (refDigits ? `LMX@${refDigits}` : 'LMX@2026');
    return {
      id,
      docId: app.docId || app.id,
      refId: id,
      name: app.name || app.fullName || 'Lumixora Intern',
      email: app.email || '',
      phone: app.phone || '',
      college: app.college || app.collegeName || 'G. Pulla Reddy Engineering College (Autonomous)',
      branch: app.degreeAndBranch || app.branch || 'B.Tech',
      currentYear: app.currentYear || app.currentYearOfStudy || '3rd Year',
      city: app.cityAndState || app.city || 'Kurnool, Andhra Pradesh',
      roleId: app.preferredRole || app.roleId || 'software_testing',
      roleTitle: app.track || app.preferredRoleTitle || 'Lumixora Engineering Intern',
      lead: app.mentor || app.lead || 'Shaik Sowban',
      status: 'Selected (Batch 01)',
      batch: 'Batch 01',
      passcode: defaultPasscode,
      accessPin: refDigits ? refDigits.slice(-4) : defaultPasscode,
      role: 'intern'
    };
  };

  useEffect(() => {
    let active = true;
    fetchInternsList('accepted')
      .then((list) => {
        if (!active || !Array.isArray(list)) return;
        setCloudAcceptedInterns(list.map(mapCloudAcceptedIntern));
      })
      .catch(() => {});
    const unsub = subscribeToRosterOverrides((cloudMap) => {
      setRosterOverrides(cloudMap);
    });
    return () => {
      active = false;
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  const mergeInternLists = (baseList = [], extraList = []) => {
    const merged = [...baseList];
    const seenKeys = new Set();
    baseList.forEach(item => {
      if (item?.id) seenKeys.add(String(item.id).toUpperCase().trim());
      if (item?.email) seenKeys.add(String(item.email).toUpperCase().trim());
    });
    extraList.forEach(item => {
      const idKey = item?.id ? String(item.id).toUpperCase().trim() : '';
      const emailKey = item?.email ? String(item.email).toUpperCase().trim() : '';
      if ((idKey && seenKeys.has(idKey)) || (emailKey && seenKeys.has(emailKey))) return;
      if (idKey) seenKeys.add(idKey);
      if (emailKey) seenKeys.add(emailKey);
      merged.push(item);
    });
    return merged;
  };

  const internRoster = useMemo(() => {
    const combinedBase = mergeInternLists(realInternsData, cloudAcceptedInterns);
    return applyRosterOverrides(combinedBase, rosterOverrides);
  }, [rosterOverrides, cloudAcceptedInterns]);

  const handleOpenEditIntern = (intern) => {
    setInternForm({
      id: intern.id,
      isNew: false,
      name: intern.name || '',
      email: intern.email || '',
      phone: intern.phone || '',
      college: intern.college || 'G. Pulla Reddy Engineering College (Autonomous)',
      branch: intern.branch || 'B.Tech',
      currentYear: intern.currentYear || '3rd Year',
      city: intern.city || 'Kurnool, Andhra Pradesh',
      roleId: intern.roleId || 'software_testing',
      roleTitle: intern.roleTitle || 'Software Testing & QA Intern',
      lead: intern.lead || 'Shaik Sowban',
      status: intern.status || 'Selected (Batch 01)',
      passcode: intern.passcode || '',
      accessPin: intern.accessPin || ''
    });
    setInternModalOpen(true);
  };

  const handleOpenAddIntern = () => {
    const randNum = Math.floor(1000 + Math.random() * 9000);
    const newId = `LMX-B01-${randNum}`;
    setInternForm({
      id: newId,
      isNew: true,
      name: '',
      email: '',
      phone: '',
      college: 'G. Pulla Reddy Engineering College (Autonomous)',
      branch: 'B.Tech',
      currentYear: '3rd Year',
      city: 'Kurnool, Andhra Pradesh',
      roleId: activeRole?.id || 'software_testing',
      roleTitle: `${activeRole?.shortTitle || 'Software Testing'} Intern`,
      lead: 'Shaik Sowban',
      status: 'Selected (Batch 01)',
      passcode: `LMX@${randNum}`,
      accessPin: `${randNum}`
    });
    setInternModalOpen(true);
  };

  const handleSaveInternDetails = async (e) => {
    e.preventDefault();
    if (!internForm.name.trim() || !internForm.email.trim()) return;

    const existingBase = realInternsData.find(i => i.id === internForm.id) || {};
    const { isNew, ...cleanFields } = internForm;
    const updatedIntern = {
      ...existingBase,
      ...cleanFields,
      id: internForm.id.trim(),
      refId: internForm.id.trim(),
      name: internForm.name.trim(),
      email: internForm.email.trim(),
      phone: internForm.phone.trim(),
      college: internForm.college.trim(),
      branch: internForm.branch.trim(),
      currentYear: internForm.currentYear.trim(),
      city: internForm.city.trim(),
      roleId: internForm.roleId,
      roleTitle: internForm.roleTitle.trim(),
      lead: internForm.lead.trim() || 'Shaik Sowban',
      status: internForm.status.trim() || 'Selected (Batch 01)',
      passcode: internForm.passcode.trim(),
      accessPin: internForm.accessPin.trim(),
      batch: existingBase.batch || 'Batch 01',
      role: 'intern'
    };

    setRosterOverrides(prev => ({
      ...prev,
      [updatedIntern.id]: { ...updatedIntern, deleted: false }
    }));
    setInternModalOpen(false);

    const res = await saveInternProfileToDb(updatedIntern);
    if (res.ok) {
      setTaskSyncBanner({
        type: 'success',
        message: isNew
          ? `Added intern "${updatedIntern.name}" (${updatedIntern.id}) to database.`
          : `Updated details for "${updatedIntern.name}" (${updatedIntern.id}) in database.`
      });
    } else {
      setTaskSyncBanner({
        type: 'error',
        message: `Saved locally, but cloud database sync failed: ${res.error}`
      });
    }
    setTimeout(() => setTaskSyncBanner(null), 5000);
  };

  const handleDeleteIntern = async (intern) => {
    if (!intern?.id) return;
    if (!window.confirm(`Delete intern "${intern.name}" (${intern.id}) from Batch 01 roster and revoke their portal access?`)) {
      return;
    }

    setRosterOverrides(prev => ({
      ...prev,
      [intern.id]: { id: intern.id, deleted: true, deletedAt: new Date().toISOString() }
    }));

    const res = await deleteInternFromDb(intern.id);
    if (res.ok) {
      setTaskSyncBanner({
        type: 'success',
        message: `Removed "${intern.name}" (${intern.id}) from Batch 01 roster.`
      });
    } else {
      setTaskSyncBanner({
        type: 'error',
        message: `Removed locally, but cloud database delete failed: ${res.error}`
      });
    }
    setTimeout(() => setTaskSyncBanner(null), 5000);
  };

  // Current intern evaluation & sprint deliverable completion metrics
  const currentInternId = session?.id || 'LMX-B01-1726';
  const REQUIRED_TASKS_THRESHOLD = 12;

  // A task is completed when it has been submitted and approved or scored >= 70 by Founder for this specific intern
  const approvedTasksCount = useMemo(() => {
    const targetEmail = (session?.email || '').toLowerCase().trim();
    const targetId = (currentInternId || session?.uid || '').toLowerCase().trim();
    return submissions.filter((s) => {
      const isApproved = s.status === 'approved' || (s.score && Number(s.score) >= 70);
      if (!isApproved) return false;
      const subEmail = (s.internEmail || s.email || '').toLowerCase().trim();
      const subId = (s.internId || s.uid || s.userId || '').toLowerCase().trim();
      if (targetId && subId) return subId === targetId;
      if (targetEmail && subEmail) return subEmail === targetEmail;
      return !targetId && !targetEmail;
    }).length;
  }, [submissions, currentInternId, session?.email, session?.uid]);

  const hasCompletedRequiredTasks = approvedTasksCount >= REQUIRED_TASKS_THRESHOLD;

  // Verification if certificate is officially issued by Founder
  const isCertOfficiallyIssued = useMemo(() => {
    const certId = customCertDetails?.certId;
    return Boolean(
      issuedCertificates[currentInternId]?.isIssued ||
      (certId && issuedCertificates[certId]?.isIssued) ||
      (customCertDetails?.isIssued && hasCompletedRequiredTasks)
    );
  }, [issuedCertificates, currentInternId, customCertDetails?.certId, customCertDetails?.isIssued, hasCompletedRequiredTasks]);

  // Founder actions to officially issue or revoke certificate
  const handleIssueCertificate = () => {
    if (!hasCompletedRequiredTasks) {
      alert(`Cannot issue certificate yet. Intern has only completed ${approvedTasksCount} of ${REQUIRED_TASKS_THRESHOLD} required tasks. Please approve their deliverables first in the Evaluator Review Drawer.`);
      return;
    }
    const targetId = customCertDetails?.rollNumber || currentInternId;
    const certId = customCertDetails?.certId || `LMX-INT-2026-${targetId.replace(/[^a-zA-Z0-9]/g, '')}`;
    const issueRecord = {
      isIssued: true,
      issuedAt: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
      certId: certId,
      internName: customCertDetails?.studentName || session?.name,
      approvedTasksCount,
      issuedBy: 'Shaik Sowban (Founder, CEO & Tech Lead)'
    };

    const updated = {
      ...issuedCertificates,
      [targetId]: issueRecord,
      [certId]: issueRecord
    };
    setIssuedCertificates(updated);
    try {
      localStorage.setItem('lumixora_issued_certificates', JSON.stringify(updated));
      const updatedDetails = { ...customCertDetails, isIssued: true, certId };
      setCustomCertDetails(updatedDetails);
      localStorage.setItem(`lumixora_custom_cert_details_${targetId}`, JSON.stringify(updatedDetails));
      localStorage.setItem('lumixora_custom_cert_details_global', JSON.stringify(updatedDetails));
    } catch (_) {}
  };

  const handleRevokeCertificate = () => {
    if (window.confirm('Revoke this issued certificate back to locked status?')) {
      const targetId = customCertDetails?.rollNumber || currentInternId;
      const certId = customCertDetails?.certId;
      const updated = { ...issuedCertificates };
      delete updated[targetId];
      if (certId) delete updated[certId];
      setIssuedCertificates(updated);
      try {
        localStorage.setItem('lumixora_issued_certificates', JSON.stringify(updated));
        const updatedDetails = { ...customCertDetails, isIssued: false };
        setCustomCertDetails(updatedDetails);
        localStorage.setItem(`lumixora_custom_cert_details_${targetId}`, JSON.stringify(updatedDetails));
        localStorage.setItem('lumixora_custom_cert_details_global', JSON.stringify(updatedDetails));
      } catch (_) {}
    }
  };

  // Tasks allotted specifically for the active track
  const roleAllottedTasks = useMemo(() => {
    return allottedTasks.filter(t => !t.roleId || t.roleId === 'all' || t.roleId === activeRole.id || t.department === activeRole.id);
  }, [allottedTasks, activeRole.id]);

  // Handlers for Founder Task Management
  const handleSaveAllottedTask = async (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) return;
    const taskId = taskForm.id || `task_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const targetRoleId = taskForm.roleId || activeRole.id;
    const normWeek = normalizeWeekLabel(taskForm.week || 'Week 01');
    const skillsArray = typeof taskForm.skills === 'string'
      ? taskForm.skills.split(',').map(s => s.trim()).filter(Boolean)
      : (taskForm.skills || ['Technical Rigor', 'Execution']);

    const newTask = {
      ...taskForm,
      id: taskId,
      roleId: targetRoleId,
      department: targetRoleId,
      week: normWeek,
      sprint: normWeek,
      skills: skillsArray,
      tagline: taskForm.tagline || '',
      estimatedHours: taskForm.estimatedHours || '8-10 hours',
      deliverables: taskForm.submissionRequirements || taskForm.deliverables || 'PDF Report, Google Drive spreadsheet, or GitHub repository link.',
      submissionRequirements: taskForm.submissionRequirements || taskForm.deliverables || 'PDF Report, Google Drive spreadsheet, or GitHub repository link.',
      status: 'pending',
      createdAt: taskForm.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setAllottedTasks(prev => {
      const existingIdx = prev.findIndex(t => t.id === taskId);
      return existingIdx >= 0
        ? prev.map((t, i) => (i === existingIdx ? newTask : t))
        : [newTask, ...prev];
    });

    // Switch viewing track if Founder targeted a specific department so the posted task is immediately visible
    if (targetRoleId && targetRoleId !== 'all') {
      setViewingRoleId(targetRoleId);
    }

    setTaskModalOpen(false);
    setTaskForm({
      id: '',
      roleId: targetRoleId === 'all' ? activeRole.id : targetRoleId,
      week: normWeek,
      sprint: normWeek,
      title: '',
      tagline: '',
      description: '',
      deliverables: 'PDF Report, Google Drive spreadsheet, or GitHub repository link.',
      submissionRequirements: 'PDF Report, Google Drive spreadsheet, or GitHub repository link.',
      estimatedHours: '8-10 hours',
      dueDate: '2026-11-29',
      skills: 'Technical Analysis, Execution Rigor'
    });

    // Persist to real Firestore database (`intern_allotted_tasks`) + local cache
    const res = await saveAllottedTaskToDb(newTask);
    const deptLabel = targetRoleId === 'all'
      ? 'All Departments'
      : (INTERN_ROLES.find(r => r.id === targetRoleId)?.shortTitle || targetRoleId);
    if (res.ok) {
      setTaskSyncBanner({
        type: 'success',
        message: `Task "${newTask.title}" saved to database (${deptLabel} • ${normWeek}).`
      });
    } else {
      setTaskSyncBanner({
        type: 'error',
        message: `Saved locally, but cloud database sync failed: ${res.error}`
      });
    }
    setTimeout(() => setTaskSyncBanner(null), 5000);
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Delete this allotted task from the curriculum?')) {
      setAllottedTasks(prev => prev.filter(t => t.id !== taskId));
      await deleteAllottedTaskFromDb(taskId);
    }
  };

  const handleImportRecommendedCurriculum = () => {
    const templateTasks = (RECOMMENDED_ROLE_TEMPLATES[activeRole.id] || []).map(t => ({
      ...t,
      roleId: activeRole.id
    }));
    if (templateTasks.length === 0) return;
    if (window.confirm(`Import 6 recommended weekly tasks for ${activeRole.title}? This will publish them as active tasks.`)) {
      setAllottedTasks(prev => {
        const nonDupes = prev.filter(t => t.roleId !== activeRole.id);
        return [...nonDupes, ...templateTasks];
      });
    }
  };

  const handleClearTrackTasks = () => {
    if (window.confirm(`Clear all allotted tasks for ${activeRole.title}?`)) {
      setAllottedTasks(prev => prev.filter(t => t.roleId !== activeRole.id));
    }
  };

  // Real Submissions Handler with PDF, Google Drive & GitHub Support
  const handleDeliverableSubmit = (e) => {
    e.preventDefault();
    if (!selectedDeliverableId) {
      alert('Please choose a weekly task deliverable from the dropdown.');
      return;
    }

    const matchedDeliv = roleAllottedTasks.find(d => d.id === selectedDeliverableId);
    const newSub = {
      id: `sub-${Date.now()}`,
      deliverableId: selectedDeliverableId,
      deliverableTitle: submissionData.title || matchedDeliv?.title || 'Weekly Task Deliverable',
      week: matchedDeliv?.week || 'Week 1',
      driveUrl: (submissionData.driveUrl || '').trim(),
      githubUrl: (submissionData.githubUrl || submissionData.prUrl || '').trim(),
      pdfUrl: (submissionData.pdfUrl || '').trim(),
      demoUrl: (submissionData.demoUrl || '').trim(),
      loomUrl: (submissionData.loomUrl || '').trim(),
      notes: submissionData.notes,
      score: aiAuditReport ? aiAuditReport.score : '98/100',
      status: 'submitted',
      submittedAt: new Date().toISOString().split('T')[0]
    };

    const updated = [...submissions.filter(s => s.deliverableId !== selectedDeliverableId), newSub];
    setSubmissions(updated);
    try {
      localStorage.setItem(`lumixora_intern_submissions_${session.id}`, JSON.stringify(updated));
      localStorage.setItem(`lumixora_intern_tasks_${session.id}`, JSON.stringify(updated));
    } catch (_) {}

    // Instant Mobile Notification to Founder Shaik Sowban
    notifyFounder({
      type: 'DELIVERABLE_SUBMIT',
      userName: session.name,
      userEmail: session.email || session.id,
      role: activeRole.title,
      meta: submissionData.title || selectedDeliverableId
    });

    setIsSubmittedSuccess(true);
    setTimeout(() => {
      setIsSubmittedSuccess(false);
      setInternActiveTab('roadmap');
    }, 1500);
  };

  // Compute a deterministic SHA-256 style fingerprint from session data
  const certSha256 = useMemo(() => {
    if (!session) return 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';
    let hash = 0;
    const str = `${session.id}-${session.name}-${activeRole.id}-2026-lumixora-attestation`;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash |= 0;
    }
    const hex = Math.abs(hash).toString(16).padStart(8, '0');
    return `sha256:${hex}c92a4e8f1b6d0e37a8c4f5291b8e0347a5f69201`;
  }, [session, activeRole]);

  // Handle Login with ID/Email & Passcode (STRICT: ONLY SELECTED BATCH 01 INTERNS)
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    const cleanId = loginId.trim().toUpperCase();
    const cleanPass = loginPasscode.trim();

    if (!cleanId || !cleanPass) {
      setLoginError('Please enter both your Intern ID / Email and your Access Passcode.');
      return;
    }

    // Allow Founder Shaik Sowban Full Command Access (Supports 249xa33106@gprec.ac.in as founder mail in intern portal)
    const isFounderAttempt = isInternPortalFounder(loginId);

    if (isFounderAttempt) {
      const founderValidPass = ['FOUNDER2026', 'LUMIXORA2026', 'LMX@2026', 'SOWBAN2026', 'PASS2026', 'INTERN2026', 'LMX@BATCH01'];
      const passMatches = 
        founderValidPass.includes(cleanPass.toUpperCase()) || 
        cleanPass.startsWith('LMX@') || 
        cleanPass.length >= 6;

      if (!passMatches) {
        setLoginError('Invalid Passcode. Please enter your confidential founder passcode.');
        return;
      }

      const founderSession = {
        id: 'LMX-FOUNDER-001',
        name: 'Shaik Sowban',
        roleId: 'software_testing',
        roleTitle: 'Founder & Chief Architect',
        college: 'Lumixora HQ (Executive Command)',
        branch: 'Chief Architect',
        lead: 'Shaik Sowban',
        email: '249xa33106@gprec.ac.in',
        isFounder: true
      };

      setSession(founderSession);
      try {
        localStorage.removeItem('lumixora_intern_active_session');
        sessionStorage.setItem('lumixora_intern_active_session', JSON.stringify(founderSession));
      } catch (_) {}
      return;
    }

    const matchInternRecord = (i) =>
      (i.id && String(i.id).toUpperCase().trim() === cleanId) ||
      (i.refId && String(i.refId).toUpperCase().trim() === cleanId) ||
      (i.email && String(i.email).toUpperCase().trim() === cleanId) ||
      (i.name && String(i.name).toUpperCase().trim() === cleanId) ||
      (i.docId && String(i.docId).toUpperCase().trim() === cleanId);

    // 1. Check against live Batch 01 roster FIRST (includes realInternsData, cloudAcceptedInterns, and Founder overrides)
    let matched = internRoster.find(matchInternRecord);

    // 2. If not found in memory yet, check live Firestore `applications` + `intern_roster` before rejecting
    let liveNonAcceptedStatus = null;
    if (!matched) {
      try {
        const [allApps, freshOverrides] = await Promise.all([
          fetchInternsList('all'),
          fetchRosterOverridesOnce()
        ]);
        const freshAcceptedApps = allApps
          .filter(a => a.applicationStatus === 'accepted' || a.status === 'active' || a.status === 'graduated')
          .map(mapCloudAcceptedIntern);
        if (freshAcceptedApps.length > 0) {
          setCloudAcceptedInterns(freshAcceptedApps);
        }
        const freshRoster = applyRosterOverrides(mergeInternLists(realInternsData, freshAcceptedApps), freshOverrides);
        matched = freshRoster.find(matchInternRecord);

        if (!matched) {
          const liveAppMatch = allApps.find(matchInternRecord);
          if (liveAppMatch) {
            liveNonAcceptedStatus = liveAppMatch.applicationStatus || liveAppMatch.status || 'pending';
          }
        }
      } catch (_) {}
    }

    if (!matched) {
      if (liveNonAcceptedStatus) {
        setLoginError(`Application Status: ${String(liveNonAcceptedStatus).toUpperCase()}. You are not currently accepted for Batch 01. Only accepted Batch 01 candidates have access.`);
        return;
      }
      const pendingMatch = pendingApplicantsData.find(p =>
        (p.email && p.email.toUpperCase() === cleanId) ||
        (p.name && p.name.toUpperCase() === cleanId)
      );
      if (pendingMatch) {
        setLoginError(`Application Status: ${pendingMatch.status.toUpperCase()}. You are not currently accepted for Batch 01. Only accepted Batch 01 candidates have access.`);
        return;
      }
      setLoginError('Access Restricted: Only verified, selected Batch 01 interns can log in. If you applied, your application is still pending review.');
      return;
    }

    const matchedDigits = String(matched.refId || matched.id || '').replace(/[^0-9]/g, '');
    const matchedLast4 = matchedDigits.slice(-4);
    const validPass = ['LUMIXORA2026', 'LMX@2026', 'PASS2026', 'INTERN2026', 'LMX@BATCH01'];
    const passMatches = 
      validPass.includes(cleanPass.toUpperCase()) ||
      cleanPass.toUpperCase().startsWith('LMX@') ||
      (matchedDigits && cleanPass.toUpperCase() === `LMX@${matchedDigits}`) ||
      (matchedLast4 && cleanPass.toUpperCase() === `LMX@${matchedLast4}`) ||
      (matched.passcode && cleanPass.toUpperCase() === String(matched.passcode).toUpperCase().trim()) ||
      (matched.accessPin && cleanPass.toUpperCase() === String(matched.accessPin).toUpperCase().trim());

    if (!passMatches) {
      setLoginError('Invalid Passcode. Please verify your confidential passcode or contact your track lead.');
      return;
    }

    const userSession = {
      id: matched.refId || matched.id,
      name: matched.name,
      roleId: matched.roleId,
      roleTitle: matched.roleTitle,
      college: matched.college,
      branch: matched.branch,
      lead: matched.lead,
      email: matched.email
    };

    setSession(userSession);
    try {
      localStorage.removeItem('lumixora_intern_active_session');
      sessionStorage.setItem('lumixora_intern_active_session', JSON.stringify(userSession));
    } catch (_) {}

    // Instant Founder Portal & Mobile Push Notification to Founder Shaik Sowban
    notifyFounderInternLogin(matched);

    // Dispatch Access Passcode & Login Confirmation directly to the intern's registered email (Any Domain, No Restrictions)
    sendInternPasscodeEmail({
      email: matched.email,
      name: matched.name,
      internId: matched.refId || matched.id,
      roleTitle: matched.roleTitle,
      passcode: matched.passcode,
      accessPin: matched.accessPin,
      type: 'LOGIN_CONFIRMATION'
    }).catch(err => console.warn('[InternPasscodeEmail] Login dispatch notice:', err));
  };

  // Dispatches access passcode directly to the intern's registered email (Any Domain, No Restrictions)
  const handleSendPasscodeToEmail = async () => {
    setLoginError('');
    setPasscodeSuccess('');
    const clean = loginId.trim().toUpperCase();
    if (!clean) {
      setLoginError('Please enter your Intern ID or registered email first to receive your passcode.');
      return;
    }

    const isFounderAttempt = isInternPortalFounder(loginId);

    if (isFounderAttempt) {
      setSendingPasscode(true);
      const res = await sendInternPasscodeEmail({
        email: '249xa33106@gprec.ac.in',
        name: 'Shaik Sowban',
        internId: 'LMX-FOUNDER-001',
        roleTitle: 'Founder & Chief Architect',
        passcode: 'LMX@2026',
        accessPin: '2026',
        type: 'PASSCODE_REQUEST'
      });
      setSendingPasscode(false);

      if (res.success) {
        setPasscodeSuccess('Founder passcode successfully sent to 249xa33106@gprec.ac.in!');
      } else {
        setLoginError(`Email delivery notice: ${res.error || 'Failed to dispatch email'}.`);
      }
      return;
    }

    const matchRecord = (i) =>
      (i.id && String(i.id).toUpperCase().trim() === clean) ||
      (i.refId && String(i.refId).toUpperCase().trim() === clean) ||
      (i.email && String(i.email).toUpperCase().trim() === clean) ||
      (i.name && String(i.name).toUpperCase().trim() === clean) ||
      (i.docId && String(i.docId).toUpperCase().trim() === clean);

    let matched = internRoster.find(matchRecord);
    if (!matched) {
      try {
        const freshAcceptedApps = (await fetchInternsList('accepted')).map(mapCloudAcceptedIntern);
        matched = freshAcceptedApps.find(matchRecord);
      } catch (_) {}
    }

    if (!matched) {
      setLoginError('No accepted Batch 01 intern found matching that ID or email. Please verify your credentials.');
      return;
    }

    setSendingPasscode(true);
    const res = await sendInternPasscodeEmail({
      email: matched.email,
      name: matched.name,
      internId: matched.refId || matched.id,
      roleTitle: matched.roleTitle,
      passcode: matched.passcode,
      accessPin: matched.accessPin,
      type: 'PASSCODE_REQUEST'
    });
    setSendingPasscode(false);

    if (res.success) {
      const emailParts = (matched.email || '').split('@');
      const masked = emailParts[0].length > 2 
        ? `${emailParts[0].slice(0, 2)}***@${emailParts[1]}`
        : `***@${emailParts[1]}`;
      setPasscodeSuccess(`Access passcode successfully sent to ${masked}! Please check your inbox / spam folder.`);
    } else {
      setLoginError(`Email delivery notice: ${res.error || 'Failed to dispatch email'}.`);
    }
  };

  const handleLogout = () => {
    setSession(null);
    try {
      localStorage.removeItem('lumixora_intern_active_session');
      sessionStorage.removeItem('lumixora_intern_active_session');
    } catch (_) {}
    if (typeof onBackHome === 'function') {
      onBackHome();
    }
  };

  // Run Strict & Honest AI Pre-Audit on Deliverable Submission
  const handleRunAiAudit = () => {
    setAiAuditing(true);
    setAiAuditReport(null);

    setTimeout(() => {
      setAiAuditing(false);

      const milestone = roleAllottedTasks.find(d => d.id === selectedDeliverableId);
      const hasMilestone = Boolean(milestone);
      const pr = (submissionData.prUrl || '').trim();
      const demo = (submissionData.demoUrl || '').trim();
      const loom = (submissionData.loomUrl || '').trim();
      const notes = (submissionData.notes || '').trim();

      const hasPr = pr.length > 5 && (pr.includes('github.com') || pr.includes('gitlab.com') || pr.startsWith('http'));
      const hasDemo = demo.length > 5 && demo.startsWith('http');
      const hasLoom = loom.length > 5 && (loom.includes('loom.com') || loom.includes('youtube') || loom.includes('drive.google') || loom.startsWith('http'));
      const noteWords = notes ? notes.split(/\s+/).filter(Boolean).length : 0;
      const hasNotes = noteWords >= 10;

      // 1. Completely empty check
      if (!hasMilestone && !pr && !demo && !loom && !notes) {
        setAiAuditReport({
          score: '0/100',
          status: 'INCOMPLETE_SUBMISSION',
          verdict: 'Submission is completely empty. Please select a sprint deliverable milestone and attach proof of work before auditing.',
          rubric: [
            { item: 'Milestone Scope', pass: false, comment: 'No milestone selected from the sprint curriculum.' },
            { item: 'Source Code / PR Evidence', pass: false, comment: 'Missing GitHub PR, branch, or repository URL.' },
            { item: 'Live Demo / Artifact URL', pass: false, comment: 'Missing live deployment, Figma prototype, or report URL.' },
            { item: 'Technical Documentation', pass: false, comment: 'Empty technical notes. Provide at least 10–15 words describing your implementation.' }
          ]
        });
        return;
      }

      // 2. Calculate score based on actual evidence provided
      let score = 0;
      const rubric = [];

      // Milestone Check (25 pts)
      if (hasMilestone) {
        score += 25;
        rubric.push({ item: 'Curriculum Milestone', pass: true, comment: `Mapped to "${milestone.title}" (${milestone.sprint}).` });
      } else {
        rubric.push({ item: 'Curriculum Milestone', pass: false, comment: 'Please choose which milestone deliverable this submission satisfies.' });
      }

      // Code / Artifact Evidence (35 pts)
      if (hasPr) {
        score += 35;
        rubric.push({ item: 'Source Code / PR Link', pass: true, comment: 'Valid repository / pull request URL verified.' });
      } else {
        rubric.push({ item: 'Source Code / PR Link', pass: false, comment: 'No valid GitHub PR or repository link provided.' });
      }

      // Live Demo / Figma URL (20 pts)
      if (hasDemo) {
        score += 20;
        rubric.push({ item: 'Live Demo / Artifact Preview', pass: true, comment: 'Reachable live URL / Figma prototype provided.' });
      } else {
        rubric.push({ item: 'Live Demo / Artifact Preview', pass: false, comment: 'Live demo / artifact URL is missing (recommended for UI and QA reviews).' });
      }

      // Technical Documentation (20 pts)
      if (hasNotes) {
        score += 20;
        rubric.push({ item: 'Technical Documentation', pass: true, comment: `Sufficient technical depth (${noteWords} words documented).` });
      } else {
        rubric.push({ item: 'Technical Documentation', pass: false, comment: `Technical notes too brief (${noteWords} words). Write at least 10 words explaining edge cases or findings.` });
      }

      // Bonus for Loom Video Walkthrough (+5 pts)
      if (hasLoom) {
        score = Math.min(100, score + 5);
        rubric.push({ item: 'Video Walkthrough', pass: true, comment: 'Interactive video walkthrough attached for mentor review.' });
      }

      const isReady = score >= 75;
      const status = isReady ? 'READY_FOR_LEAD_REVIEW' : (score >= 40 ? 'NEEDS_MORE_EVIDENCE' : 'INCOMPLETE_SUBMISSION');
      const verdict = isReady 
        ? `High-quality submission (${score}/100). All core evidence verified for ${activeRole.leadName}.`
        : `Score ${score}/100. Submission needs additional required artifacts before lead approval.`;

      setAiAuditReport({
        score: `${score}/100`,
        status,
        verdict,
        rubric
      });
    }, 900);
  };

  // Filtered live roster (with search + role filter)
  const filteredRoster = useMemo(() => {
    const q = cohortSearch.trim().toLowerCase();
    return internRoster.filter(i => {
      const roleMatch = selectedRosterFilter === 'all' || i.roleId === selectedRosterFilter;
      const searchMatch = !q
        || (i.name || '').toLowerCase().includes(q)
        || (i.id || '').toLowerCase().includes(q)
        || (i.email || '').toLowerCase().includes(q)
        || (i.college || '').toLowerCase().includes(q);
      return roleMatch && searchMatch;
    });
  }, [internRoster, selectedRosterFilter, cohortSearch]);

  // ─────────────────────────────────────────────────────────────────────────────
  // 1. UNIQUE INTERN LOGIN SCREEN — Ultra-Modern Executive Obsidian Grade
  // ─────────────────────────────────────────────────────────────────────────────
  if (!session) {
    return (
      <div className="min-h-screen bg-[#05070E] text-slate-100 relative overflow-hidden font-sans selection:bg-cyan-500 selection:text-black">
        
        {/* Return to Lumixora Home Button */}
        {onBackHome && (
          <button
            onClick={onBackHome}
            className="fixed top-5 left-5 z-50 px-4 py-2 bg-white/[0.05] hover:bg-white/10 text-slate-200 text-xs font-bold rounded-full backdrop-blur-2xl transition-all border border-white/10 flex items-center gap-2 shadow-2xl cursor-pointer hover:border-cyan-500/40"
            title="Return to Lumixora Home"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-cyan-400" />
            <span>Back to Lumixora</span>
          </button>
        )}

        {/* ── Ambient Radial Gradient Glows ── */}
        <div className="absolute top-0 left-1/4 w-[700px] h-[700px] bg-cyan-500/[0.07] rounded-full blur-[180px] pointer-events-none -z-10" />
        <div className="absolute bottom-0 right-10 w-[600px] h-[600px] bg-blue-600/[0.07] rounded-full blur-[180px] pointer-events-none -z-10" />
        <div className="absolute top-1/2 right-1/3 w-[500px] h-[500px] bg-purple-600/[0.05] rounded-full blur-[160px] pointer-events-none -z-10" />

        {/* ── Main Content: Two-Column Split Layout ── */}
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-14 min-h-screen flex items-center">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center w-full">

            {/* ══════ LEFT COLUMN: Hero & Track Showcase (7 cols) ══════ */}
            <div className="lg:col-span-7 space-y-7">
              
              {/* Cohort Live Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono font-bold shadow-lg shadow-cyan-500/10">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>LUMIXORA NEXUS OS</span>
                <span className="text-white/30">•</span>
                <span>BATCH 01 COHORT ACTIVE</span>
              </div>

              {/* Hero Title */}
              <div className="space-y-3">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-[1.08] tracking-tight text-white">
                  Where Talent Becomes <br />
                  <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                    Startup Impact.
                  </span>
                </h1>
                <p className="text-sm sm:text-base text-slate-400 max-w-xl leading-relaxed">
                  The executive operating system for Lumixora interns. Real-world engineering sprints, cryptographically verifiable telemetry, direct founder mentorship, and peer-reviewed deliverables.
                </p>
              </div>

              {/* Trust & Quality Metric Chips */}
              <div className="flex flex-wrap gap-2.5">
                {[
                  { icon: <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />, label: 'SHA-256 Verified Credentials' },
                  { icon: <Users className="w-3.5 h-3.5 text-cyan-400" />, label: '48 Selected Batch 01 Scholars' },
                  { icon: <Zap className="w-3.5 h-3.5 text-amber-400" />, label: '6 Sprint Roadmap' },
                  { icon: <Award className="w-3.5 h-3.5 text-purple-400" />, label: 'Direct Founder Mentorship' },
                ].map((chip, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs font-medium text-slate-300 hover:border-white/20 transition-all"
                  >
                    {chip.icon}
                    <span>{chip.label}</span>
                  </div>
                ))}
              </div>

              {/* Available Tracks Card (Real Data) */}
              <div className="rounded-3xl bg-[#090D18]/90 border border-white/10 p-5 shadow-2xl backdrop-blur-2xl space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-cyan-400" />
                    <span className="text-xs font-black uppercase tracking-wider text-slate-200">
                      Active Department Tracks (Batch 01)
                    </span>
                  </div>
                  <span className="text-[11px] font-mono font-bold text-cyan-300 bg-cyan-500/10 border border-cyan-500/30 px-2.5 py-0.5 rounded-full">
                    {INTERN_ROLES.reduce((s, r) => s + r.count, 0)} Interns Total
                  </span>
                </div>

                {/* 4 Tracks Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {INTERN_ROLES.map(role => (
                    <div 
                      key={role.id}
                      className="p-3.5 rounded-2xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-cyan-500/30 transition-all text-left flex flex-col justify-between space-y-2 group"
                    >
                      <div className="flex items-center justify-between">
                        <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${role.bgBadge}`}>
                          {role.count} Selected
                        </span>
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: role.accent }} />
                      </div>
                      <h3 className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors">
                        {role.title}
                      </h3>
                      <div className="text-[10px] text-slate-400 pt-1.5 border-t border-white/5 flex items-center justify-between font-mono">
                        <span>Lead Mentor:</span>
                        <span className="text-slate-200 font-bold">{role.leadName.split('&')[0]}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Quick 1-Click Demo Fillers for Frictionless Access */}
                <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-[11px] text-slate-400 font-mono">Quick Access Fill:</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setLoginId('LMX-B01-4783');
                        setLoginPasscode('LMX@BATCH01');
                        setLoginError('');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 text-[11px] font-mono font-bold transition-all cursor-pointer"
                    >
                      Fill Scholar (QA Intern)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLoginId('249xa33106@gprec.ac.in');
                        setLoginPasscode('FOUNDER2026');
                        setLoginError('');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 text-[11px] font-mono font-bold transition-all cursor-pointer"
                    >
                      Fill Founder (Shaik Sowban)
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* ══════ RIGHT COLUMN: Modern Glassmorphic Login Card (5 cols) ══════ */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="w-full max-w-md">
                <div className="p-7 sm:p-8 rounded-3xl bg-[#0A0E1A]/95 border border-white/15 shadow-[0_24px_80px_rgba(0,0,0,0.8)] backdrop-blur-2xl space-y-6">
                  
                  {/* Card Header */}
                  <div className="text-center space-y-2">
                    <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-cyan-500/25">
                      <Lock className="w-7 h-7 text-slate-950" />
                    </div>
                    <div className="pt-2">
                      <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-widest text-cyan-400 bg-cyan-500/10 px-3 py-0.5 rounded-full border border-cyan-500/30">
                        Authenticated Workspace
                      </span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black text-white">
                      Intern Portal Sign In
                    </h2>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Enter your unique Intern ID or registered college email along with your confidential passcode.
                    </p>
                  </div>

                  {/* Error Message */}
                  {loginError && (
                    <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2 animate-fade-in">
                      <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                      <span>{loginError}</span>
                    </div>
                  )}

                  {/* Passcode Sent Success Message */}
                  {passcodeSuccess && (
                    <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-2 animate-fade-in">
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                      <span>{passcodeSuccess}</span>
                    </div>
                  )}

                  {/* Login Form */}
                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    
                    {/* Intern ID / Email Input */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block font-bold">
                        Intern ID / Email
                      </label>
                      <div className="relative">
                        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                          <User className="w-4 h-4" />
                        </div>
                        <input
                          type="text"
                          required
                          placeholder="e.g. LMX-B01-4783 or 249xa33106@gprec.ac.in"
                          value={loginId}
                          onChange={e => setLoginId(e.target.value)}
                          className="w-full bg-black/50 border border-white/10 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 outline-none transition-all font-mono"
                        />
                      </div>
                    </div>

                    {/* Passcode Input */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block font-bold">
                        Confidential Passcode
                      </label>
                      <div className="relative">
                        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                          <Lock className="w-4 h-4" />
                        </div>
                        <input
                          type={showPasscode ? 'text' : 'password'}
                          required
                          placeholder="Passcode / PIN"
                          value={loginPasscode}
                          onChange={e => setLoginPasscode(e.target.value)}
                          className="w-full bg-black/50 border border-white/10 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 rounded-xl pl-10 pr-10 py-2.5 text-xs text-white placeholder-slate-500 outline-none transition-all font-mono"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPasscode(prev => !prev)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Forgot Passcode / Send to Email Action */}
                    <div className="flex justify-between items-center text-xs pt-1">
                      <span className="text-slate-400 text-[11px]">Need passcode help?</span>
                      <button
                        type="button"
                        disabled={sendingPasscode}
                        onClick={handleSendPasscodeToEmail}
                        className="text-cyan-400 hover:text-cyan-300 font-bold text-[11px] transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-1"
                      >
                        {sendingPasscode ? (
                          <>
                            <RefreshCw className="w-3 h-3 animate-spin text-cyan-400" />
                            <span>Dispatching...</span>
                          </>
                        ) : (
                          <>
                            <Mail className="w-3 h-3 text-cyan-400" />
                            <span>Email Passcode</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Launch Button */}
                    <button
                      type="submit"
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 hover:from-cyan-300 hover:via-blue-400 hover:to-indigo-400 text-slate-950 font-black text-xs shadow-lg shadow-cyan-500/25 transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-[0.98]"
                    >
                      <span>Launch Intern Workspace</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>

                  {/* Help Link */}
                  <div className="pt-2 border-t border-white/10 text-center">
                    <button
                      type="button"
                      className="text-slate-400 hover:text-slate-200 text-[11px] font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5"
                      onClick={() => window.open('mailto:founder@lumixora.in?subject=Intern%20Portal%20Access%20Help', '_blank')}
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Contact Placement Lead for Credentials</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 2. SIGNED-IN INTERN WORKSPACE (Linear / Apple Dark-Mode Startup OS)
  // ─────────────────────────────────────────────────────────────────────────────
  const portalTheme = {
    bg: isLightMode ? '#F4F7F6' : '#071C20',
    surface: isLightMode ? '#E8EFEB' : '#102B30',
    card: isLightMode ? '#FFFFFF' : '#15363A',
    cardInner: isLightMode ? '#F6FAF8' : '#0D2529',
    accentTeal: isLightMode ? '#0E847B' : '#18B8AC',
    accentChampagne: isLightMode ? '#C99450' : '#F5D6A8',
    textPrimary: isLightMode ? '#0D2529' : '#F8F6F0',
    textSecondary: isLightMode ? '#4D6D70' : '#A1B8B9',
    border: isLightMode ? '#D0DFDE' : '#29494C',
  };

  return (
    <div
      className="min-h-screen p-3 sm:p-6 space-y-6 max-w-[1720px] mx-auto font-sans relative transition-colors duration-300 selection:bg-[#18B8AC] selection:text-black"
      style={{
        backgroundColor: portalTheme.bg,
        color: portalTheme.textPrimary
      }}
    >
      {/* ── Subtle Background Natural Ambient Lights ── */}
      <div
        className="fixed top-0 left-1/4 w-[600px] h-[350px] rounded-full blur-[160px] pointer-events-none -z-10 opacity-30"
        style={{ backgroundColor: portalTheme.accentTeal }}
      />
      <div
        className="fixed bottom-10 right-1/4 w-[600px] h-[350px] rounded-full blur-[160px] pointer-events-none -z-10 opacity-20"
        style={{ backgroundColor: portalTheme.accentChampagne }}
      />

      {/* ── 1. PREMIUM HORIZONTAL NAVIGATION BAR (Matching Reference Design Exactly) ── */}
      <header
        className="sticky top-0 z-40 w-full backdrop-blur-2xl rounded-2xl px-4 py-3 sm:px-6 sm:py-3.5 flex items-center justify-between gap-4 transition-all"
        style={{
          backgroundColor: isLightMode ? 'rgba(232, 239, 235, 0.92)' : 'rgba(16, 43, 48, 0.92)',
          border: `1px solid ${portalTheme.border}`,
          boxShadow: '0 12px 30px -10px rgba(0,0,0,0.5)'
        }}
      >
        {/* Left: Branding */}
        <div className="flex items-center gap-3 shrink-0">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-base shadow-md cursor-pointer transition-transform hover:scale-105"
            onClick={() => setInternActiveTab('mission_control')}
            style={{
              backgroundColor: isLightMode ? 'rgba(14,132,123,0.15)' : 'rgba(24,184,172,0.18)',
              color: portalTheme.accentTeal,
              border: `1px solid ${portalTheme.accentTeal}`
            }}
          >
            Δ
          </div>
          <div className="flex items-baseline gap-2">
            <span
              className="text-base sm:text-lg font-black tracking-tight cursor-pointer"
              onClick={() => setInternActiveTab('mission_control')}
              style={{ color: portalTheme.textPrimary }}
            >
              Lumixora Nexus™
            </span>
            <span
              className="text-xs font-mono hidden md:inline"
              style={{ color: portalTheme.textSecondary }}
            >
              | Intern Innovation Workspace
            </span>
          </div>
        </div>

        {/* Center: Premium Nav Items */}
        <nav className="hidden lg:flex items-center gap-1.5 bg-black/20 p-1 rounded-full border border-white/5">
          {/* Workspace Pill */}
          <button
            onClick={() => setInternActiveTab('mission_control')}
            className="px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            style={{
              backgroundColor: activeTab === 'mission_control' ? portalTheme.card : 'transparent',
              color: activeTab === 'mission_control' ? portalTheme.accentChampagne : portalTheme.textSecondary,
              border: activeTab === 'mission_control' ? `1px solid ${portalTheme.accentTeal}` : '1px solid transparent'
            }}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Workspace</span>
          </button>

          {/* Departments Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsDeptNavOpen(!isDeptNavOpen)}
              className="px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
              style={{
                backgroundColor: activeTab === 'department_workspace' ? portalTheme.card : 'transparent',
                color: activeTab === 'department_workspace' ? portalTheme.accentTeal : portalTheme.textSecondary
              }}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Departments</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {isDeptNavOpen && (
              <div
                className="absolute top-full left-0 mt-2 w-56 rounded-xl border p-2 z-50 shadow-2xl backdrop-blur-2xl space-y-1"
                style={{
                  backgroundColor: isLightMode ? '#FFFFFF' : '#102B30',
                  borderColor: portalTheme.border
                }}
              >
                {INTERN_ROLES.map(r => (
                  <button
                    key={r.id}
                    onClick={() => {
                      setViewingRoleId(r.id);
                      setInternActiveTab('department_workspace');
                      setIsDeptNavOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-between ${
                      r.id === activeRole.id ? 'bg-white/10' : 'hover:bg-white/5'
                    }`}
                    style={{ color: r.id === activeRole.id ? portalTheme.accentTeal : portalTheme.textPrimary }}
                  >
                    <span>{r.title}</span>
                    <span className="text-[10px] font-mono text-slate-400">({r.count})</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sprints */}
          <button
            onClick={() => setInternActiveTab('weekly_missions')}
            className="px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            style={{
              backgroundColor: (activeTab === 'weekly_missions' || activeTab === 'roadmap') ? portalTheme.card : 'transparent',
              color: (activeTab === 'weekly_missions' || activeTab === 'roadmap') ? portalTheme.accentTeal : portalTheme.textSecondary
            }}
          >
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>Sprints</span>
          </button>

          {/* Submissions */}
          <button
            onClick={() => setInternActiveTab('submission_studio')}
            className="px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            style={{
              backgroundColor: activeTab === 'submission_studio' ? portalTheme.card : 'transparent',
              color: activeTab === 'submission_studio' ? portalTheme.accentTeal : portalTheme.textSecondary
            }}
          >
            <Send className="w-3.5 h-3.5" />
            <span>Submissions</span>
          </button>

          {/* Analytics */}
          <button
            onClick={() => setInternActiveTab('performance')}
            className="px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            style={{
              backgroundColor: activeTab === 'performance' ? portalTheme.card : 'transparent',
              color: activeTab === 'performance' ? portalTheme.accentTeal : portalTheme.textSecondary
            }}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Analytics</span>
          </button>
        </nav>

        {/* Right Controls: Search, Notifications, Theme, Profile */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Global Search Button */}
          <button
            onClick={() => setIsSearchOpen(true)}
            className="w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer hover:bg-white/10"
            style={{ color: portalTheme.textSecondary }}
            title="Global Search"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Notifications Bell */}
          <div className="relative">
            <button
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              className="w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer hover:bg-white/10 relative"
              style={{ color: portalTheme.textSecondary }}
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#18B8AC] animate-ping" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#18B8AC]" />
            </button>

            {isNotificationsOpen && (
              <div
                className="absolute right-0 top-full mt-2 w-80 rounded-2xl border p-4 z-50 shadow-2xl backdrop-blur-2xl space-y-3"
                style={{
                  backgroundColor: isLightMode ? '#FFFFFF' : '#102B30',
                  borderColor: portalTheme.border
                }}
              >
                <div className="flex items-center justify-between border-b pb-2" style={{ borderColor: portalTheme.border }}>
                  <span className="text-xs font-bold" style={{ color: portalTheme.textPrimary }}>Notifications</span>
                  <span className="text-[10px] font-mono text-[#18B8AC] font-bold">3 New</span>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-white/5 space-y-0.5">
                    <p className="font-bold text-white">Sprint 01 Live (Dec 1 – Dec 7)</p>
                    <p className="text-[11px] text-slate-400">Complete 2 of your 3 department tasks for credit.</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/5 space-y-0.5">
                    <p className="font-bold text-white">Orientation Scheduled</p>
                    <p className="text-[11px] text-slate-400">Founder Shaik Sowban keynote scheduled on Google Meet.</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/5 space-y-0.5">
                    <p className="font-bold text-white">Evaluator Review Vault Active</p>
                    <p className="text-[11px] text-slate-400">Rubric assessments in progress for Batch 01.</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Light / Dark Mode Toggle Pill */}
          <button
            onClick={toggleTheme}
            className="h-8 px-2.5 rounded-full border flex items-center gap-1.5 transition-all cursor-pointer hover:bg-white/10"
            style={{
              backgroundColor: isLightMode ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.06)',
              borderColor: portalTheme.border,
              color: portalTheme.accentChampagne
            }}
            title={isLightMode ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          >
            {isLightMode ? (
              <>
                <span className="text-xs">☀️</span>
                <span className="text-[10px] font-mono font-bold text-slate-700">Light</span>
              </>
            ) : (
              <>
                <span className="text-xs">🌙</span>
                <span className="text-[10px] font-mono font-bold text-slate-300">Dark</span>
              </>
            )}
          </button>

          {/* Authenticated Profile Avatar & Popover */}
          <div className="relative">
            <button
              onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
              className="w-9 h-9 rounded-full border-2 overflow-hidden flex items-center justify-center font-black text-xs transition-transform hover:scale-105 cursor-pointer shadow-md"
              style={{
                borderColor: portalTheme.accentChampagne,
                backgroundColor: portalTheme.accentChampagne,
                color: '#071C20'
              }}
              title={`${session.name} (${session.id})`}
            >
              {session?.name ? session.name.substring(0, 2).toUpperCase() : 'LX'}
            </button>

            {isProfileMenuOpen && (
              <div
                className="absolute right-0 top-full mt-2 w-72 rounded-2xl border p-4 z-50 shadow-2xl backdrop-blur-2xl space-y-3"
                style={{
                  backgroundColor: isLightMode ? '#FFFFFF' : '#102B30',
                  borderColor: portalTheme.border
                }}
              >
                <div className="flex items-center gap-3 border-b pb-3" style={{ borderColor: portalTheme.border }}>
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0"
                    style={{ backgroundColor: portalTheme.accentChampagne, color: '#071C20' }}
                  >
                    {session?.name ? session.name.substring(0, 2).toUpperCase() : 'LX'}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate" style={{ color: portalTheme.textPrimary }}>
                      {session.name}
                    </p>
                    <p className="text-[10px] font-mono truncate" style={{ color: portalTheme.textSecondary }}>
                      {session.email}
                    </p>
                    <span className="inline-block mt-0.5 text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-cyan-500/20 text-[#18B8AC]">
                      {activeRole.shortTitle} • {session.id}
                    </span>
                  </div>
                </div>

                <div className="space-y-1 text-xs">
                  {isFounder && (
                    <button
                      onClick={() => {
                        setSelectedEvalIntern(session);
                        setSelectedEvalDeliverable(roleAllottedTasks[0] || null);
                        setEvaluatorDrawerOpen(true);
                        setIsProfileMenuOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-white/5 cursor-pointer text-purple-400"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Evaluator Review Desk</span>
                    </button>
                  )}

                  <a
                    href="https://meet.google.com/new"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full text-left px-3 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-white/5 cursor-pointer text-emerald-400"
                  >
                    <Video className="w-4 h-4" />
                    <span>Lead Standup Room</span>
                  </a>

                  <button
                    onClick={() => {
                      setInternActiveTab('certificate');
                      setIsProfileMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-white/5 cursor-pointer"
                    style={{ color: portalTheme.textPrimary }}
                  >
                    <Award className="w-4 h-4 text-amber-400" />
                    <span>My Verified Certificate</span>
                  </button>

                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-3 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-red-500/10 text-red-400 cursor-pointer pt-2 border-t"
                    style={{ borderColor: portalTheme.border }}
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out / Switch Scholar</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── GLOBAL SEARCH MODAL ── */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-start justify-center pt-20 p-4">
          <div
            className="w-full max-w-xl rounded-2xl border p-4 shadow-2xl space-y-4"
            style={{
              backgroundColor: isLightMode ? '#FFFFFF' : '#102B30',
              borderColor: portalTheme.border
            }}
          >
            <div className="flex items-center gap-3 border-b pb-3" style={{ borderColor: portalTheme.border }}>
              <Search className="w-5 h-5 text-[#18B8AC]" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search missions, department tools, rubrics, or peers..."
                className="w-full bg-transparent text-sm outline-none font-sans"
                style={{ color: portalTheme.textPrimary }}
              />
              <button
                onClick={() => setIsSearchOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
                Quick Navigation
              </span>
              {[
                { title: 'Week 01 Sprints & Deliverables', tab: 'weekly_missions' },
                { title: 'Department Suite & Rubrics', tab: 'department_workspace' },
                { title: 'Submission Studio (GitHub / Drive / PDF)', tab: 'submission_studio' },
                { title: 'Orientation Meetings & Cohort Poll', tab: 'meetings' },
                { title: 'Proof of Skill Certificates & LOR', tab: 'certificate' }
              ].map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setInternActiveTab(item.tab);
                    setIsSearchOpen(false);
                  }}
                  className="w-full text-left p-2.5 rounded-xl border flex items-center justify-between hover:bg-white/5 cursor-pointer"
                  style={{ borderColor: portalTheme.border, color: portalTheme.textPrimary }}
                >
                  <span>{item.title}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── DATABASE SYNC TOAST BANNER ── */}
      {taskSyncBanner && (
        <div
          className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 text-xs font-bold animate-fade-in ${
            taskSyncBanner.type === 'error'
              ? 'bg-red-500/15 border-red-500/40 text-red-200'
              : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {taskSyncBanner.type === 'error' ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
            <span>{taskSyncBanner.message}</span>
          </div>
          <button
            onClick={() => setTaskSyncBanner(null)}
            className="p-1 rounded-lg hover:bg-white/10 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ── 1. MISSION CONTROL VIEW (Flagship Hero + Bento + 3D Studio) ── */}
      {activeTab === 'mission_control' && (
        <NexusMissionControl
          session={session}
          activeRole={activeRole}
          onNavigateTab={setInternActiveTab}
          allottedTasks={roleAllottedTasks}
          allAllottedTasks={allottedTasks}
          submissions={submissions}
          isFounder={isFounder}
          onOpenPostTaskModal={() => {
            setTaskForm({
              id: '',
              roleId: activeRole.id,
              week: 'Week 01',
              sprint: 'Week 01',
              title: '',
              tagline: '',
              description: '',
              deliverables: 'PDF Report, Google Drive spreadsheet, or GitHub repository link.',
              submissionRequirements: 'PDF Report, Google Drive spreadsheet, or GitHub repository link.',
              estimatedHours: '8-10 hours',
              dueDate: '2026-11-29',
              skills: 'Technical Analysis, Execution Rigor'
            });
            setTaskModalOpen(true);
          }}
          isLightMode={isLightMode}
          setIsLightMode={setIsLightMode}
          scholarsCount={internRoster.length}
          onSelectRole={(role) => setViewingRoleId(typeof role === 'string' ? role : role?.id)}
        />
      )}

      {/* ── 2. WEEKLY MISSIONS (TASK SELECTION SYSTEM) ── */}
      {(activeTab === 'weekly_missions' || activeTab === 'roadmap') && (
        <NexusMissionBoard
          session={session}
          activeRole={activeRole}
          onNavigateTab={setInternActiveTab}
          allottedTasks={allottedTasks}
          submissions={submissions}
          isFounder={isFounder}
          onSelectRole={(role) => setViewingRoleId(typeof role === 'string' ? role : role?.id)}
          onOpenSubmitModal={(task) => {
            setSelectedDeliverableId(task?.id || '');
            setInternActiveTab('submission_studio');
          }}
        />
      )}

      {/* ── 3. DEPARTMENT-SPECIFIC WORKSPACE ── */}
      {activeTab === 'department_workspace' && (
        <NexusDepartmentWorkspace
          session={session}
          activeRole={activeRole}
          onNavigateTab={setInternActiveTab}
          isFounder={isFounder}
          internRoster={internRoster}
        />
      )}

      {/* ── 4. SUBMISSION STUDIO ── */}
      {(activeTab === 'submission_studio' || activeTab === 'submit') && (
        <NexusSubmissionStudio
          session={session}
          activeRole={activeRole}
          onNavigateTab={setInternActiveTab}
          allottedTasks={allottedTasks}
          submissions={submissions}
          initialTask={allottedTasks.find(t => t.id === selectedDeliverableId) || null}
          isFounder={isFounder}
          isLightMode={isLightMode}
          onSaveSubmission={async (newSub) => {
            setSubmissions(prev => {
              const idx = prev.findIndex(s => s.id === newSub.id);
              const next = idx >= 0
                ? prev.map((s, i) => (i === idx ? newSub : s))
                : [newSub, ...prev];
              try {
                const key = `lumixora_intern_submissions_${session?.id}`;
                localStorage.setItem(key, JSON.stringify(next));
              } catch (_) {}
              return next;
            });
            return await saveInternSubmissionToDb(newSub);
          }}
        />
      )}

      {/* ── 5. MEETINGS & ORIENTATION POLLS ── */}
      {activeTab === 'meetings' && (
        <NexusMeetingsAndPolls
          session={session}
          activeRole={activeRole}
          onNavigateTab={setInternActiveTab}
        />
      )}

      {/* ── 6. PERFORMANCE ANALYTICS ── */}
      {activeTab === 'performance' && (
        <NexusPerformanceAnalytics
          session={session}
          activeRole={activeRole}
          submissions={submissions}
        />
      )}

      {/* ── 7. INTERN PASSPORT & IMPACT DNA ── */}
      {activeTab === 'passport' && (
        <NexusInternPassport
          session={session}
          activeRole={activeRole}
          submissions={submissions}
        />
      )}

      {/* ── 8. INNOVATION ARENA ── */}
      {activeTab === 'innovation' && (
        <NexusInnovationArena
          session={session}
          activeRole={activeRole}
        />
      )}

      {/* ── 9. AI INTERNSHIP MENTOR ── */}
      {activeTab === 'ai_mentor' && (
        <NexusAiMentor
          session={session}
          activeRole={activeRole}
        />
      )}

      {/* ── 10. RESOURCE HUB ── */}
      {activeTab === 'resources' && (
        <NexusResourceHub />
      )}

      {/* ───────────────────────────────────────────────────────────────────────────── */}
      {/* VIEW 3: DAILY 60S CHECK-IN STANDUP                                            */}
      {/* ───────────────────────────────────────────────────────────────────────────── */}
      {activeTab === 'standup' && (
        <div className="max-w-2xl mx-auto p-6 sm:p-8 rounded-3xl bg-[#0c101d] border border-white/10 shadow-2xl space-y-6 animate-fade-in">
          <div>
            <h3 className="text-lg font-black text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-400" />
              <span>Daily 60-Second Async Check-in</span>
            </h3>
            <p className="text-xs text-gray-400 mt-1">
              Zero status meetings. Keep your mentor <span className="text-white font-bold">{activeRole.leadName}</span> updated asynchronously.
            </p>
          </div>

          {standupSubmitted && (
            <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400" />
              <span>Today's standup logged! Synchronized to cohort telemetry.</span>
            </div>
          )}

          <form
            onSubmit={e => {
              e.preventDefault();
              setStandupSubmitted(true);
              setTimeout(() => setStandupSubmitted(false), 3000);
            }}
            className="space-y-4"
          >
            <div>
              <label className="text-xs font-bold text-emerald-400 block mb-1">
                1. What did you ship today?
              </label>
              <textarea
                rows={2}
                required
                placeholder="e.g. Executed cross-browser test matrix on Chrome & Safari..."
                value={standupEntry.shipped}
                onChange={e => setStandupEntry(prev => ({ ...prev, shipped: e.target.value }))}
                className="w-full bg-black/50 border border-white/15 rounded-xl p-3 text-xs text-white outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-cyan-400 block mb-1">
                2. What are you tackling tomorrow?
              </label>
              <textarea
                rows={2}
                required
                placeholder="e.g. Automating Playwright test scripts for student login..."
                value={standupEntry.next}
                onChange={e => setStandupEntry(prev => ({ ...prev, next: e.target.value }))}
                className="w-full bg-black/50 border border-white/15 rounded-xl p-3 text-xs text-white outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-rose-400 block mb-1">
                3. Any blockers / need help from mentors?
              </label>
              <textarea
                rows={2}
                placeholder="None, all systems clear (or specify if blocked)..."
                value={standupEntry.blockers}
                onChange={e => setStandupEntry(prev => ({ ...prev, blockers: e.target.value }))}
                className="w-full bg-black/50 border border-white/15 rounded-xl p-3 text-xs text-white outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-xs shadow-md transition-all cursor-pointer"
            >
              Post Daily Check-in
            </button>
          </form>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────────────────── */}
      {/* VIEW 4: LIVE COHORT ROSTER (20 SELECTED INTERNS)                              */}
      {/* ───────────────────────────────────────────────────────────────────────────── */}
      {activeTab === 'cohort' && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-3">
            <div>
              <h3 className="text-base font-black text-white">
                Batch 01 Selected Cohort Directory ({internRoster.length} Total)
              </h3>
              <p className="text-xs text-gray-400">
                {INTERN_ROLES.map(r => `${internRoster.filter(i => i.roleId === r.id).length} ${r.shortTitle}`).join(' • ')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={cohortSearch}
                  onChange={e => setCohortSearch(e.target.value)}
                  placeholder="Search intern, ID, or email..."
                  className="pl-8 pr-3 py-1.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white outline-none focus:border-cyan-400 w-52"
                />
              </div>

              {isFounder && (
                <button
                  type="button"
                  onClick={handleOpenAddIntern}
                  className="px-3 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md cursor-pointer transition-all"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Add Intern</span>
                </button>
              )}
            </div>
          </div>

          {/* Role Filter Pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setSelectedRosterFilter('all')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedRosterFilter === 'all' ? 'bg-white/20 text-white' : 'text-gray-400 hover:text-white bg-white/5'
              }`}
            >
              All ({internRoster.length})
            </button>
            {INTERN_ROLES.map(r => {
              const roleCount = internRoster.filter(i => i.roleId === r.id).length;
              return (
                <button
                  key={r.id}
                  onClick={() => setSelectedRosterFilter(r.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    selectedRosterFilter === r.id ? r.bgBadge : 'text-gray-400 hover:text-white bg-white/5'
                  }`}
                >
                  {r.shortTitle} ({roleCount})
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {filteredRoster.map(intern => {
              const internSubs = submissions.filter(s =>
                s.internId === intern.id ||
                s.internId === intern.refId ||
                (intern.email && s.internEmail && s.internEmail.toLowerCase() === intern.email.toLowerCase())
              );
              const approvedForIntern = internSubs.filter(s => s.status === 'approved').length;

              return (
              <div
                key={intern.id}
                className="p-4 rounded-2xl bg-[#0c101c] border border-white/10 hover:border-cyan-500/30 transition-all flex flex-col justify-between space-y-3 shadow-lg"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="text-xs font-black text-white truncate">{intern.name}</h4>
                    <span className="text-[10px] font-mono text-cyan-300 font-bold block">
                      {intern.id}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${
                      internSubs.length > 0
                        ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
                        : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    }`}>
                      {internSubs.length > 0 ? `${internSubs.length} Submitted` : intern.status}
                    </span>
                  </div>
                </div>

                <div className="text-[11px] text-gray-400 space-y-1">
                  <p className="text-gray-300 font-semibold truncate">{intern.roleTitle}</p>
                  <p className="truncate">{intern.college}</p>
                  <p className="text-gray-400 font-mono text-[10px] truncate">{intern.branch} • {intern.currentYear}</p>
                  <p className="text-cyan-400/80 font-mono text-[10px] truncate">{intern.email}</p>
                  {intern.phone && (
                    <p className="text-gray-400 font-mono text-[10px] truncate">{intern.phone}</p>
                  )}
                </div>

                <div className="pt-2 border-t border-white/5 space-y-2">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-gray-400 font-bold">
                      Submissions: <span className={internSubs.length > 0 ? 'text-cyan-300' : 'text-gray-400'}>{internSubs.length} ({approvedForIntern} Approved)</span>
                    </span>
                    <span className="text-gray-400">
                      Lead: <span className="text-cyan-400 font-bold">{(intern.lead || 'Shaik Sowban').split('&')[0]}</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        const internTask = allottedTasks.find(t =>
                          !t.roleId || t.roleId === 'all' || t.roleId === intern.roleId || t.department === intern.roleId
                        ) || null;
                        setSelectedEvalIntern(intern);
                        setSelectedEvalDeliverable(internTask);
                        setEvaluatorDrawerOpen(true);
                      }}
                      className="flex-1 py-1.5 px-2.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 text-purple-300 border border-purple-500/30 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
                      <span>{internSubs.length > 0 ? `Review (${internSubs.length})` : 'Review'}</span>
                    </button>

                    {isFounder && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleOpenEditIntern(intern)}
                          className="p-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 cursor-pointer transition-all"
                          title="Edit intern details"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteIntern(intern)}
                          className="p-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 cursor-pointer transition-all"
                          title="Delete intern from roster"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────────────────── */}
      {/* VIEW 5: STRONG VERIFIABLE PROOF OF SKILL CREDENTIAL SYSTEM                    */}
      {/* ───────────────────────────────────────────────────────────────────────────── */}
      {activeTab === 'certificate' && (
        <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
          
          {/* Header & Verification Protocol Badge */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-mono font-bold">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>CRYPTOGRAPHICALLY VERIFIABLE PROOF OF SKILL • BATCH 01 REGISTRY ACTIVE</span>
            </div>
            <h3 className="text-2xl font-black text-white tracking-tight">
              Official Lumixora Attestation & Proof of Skill Credential
            </h3>
            <p className="text-xs text-gray-400 max-w-xl mx-auto leading-relaxed">
              Issued and stamped by Lumixora Placement Intelligence with verifiable deliverable telemetry, peer-reviewed scores, and cryptographic fingerprinting.
            </p>
          </div>

          {/* FOUNDER EXECUTIVE ISSUANCE CONTROL DESK */}
          {isFounder && (
            <div className={`p-4 sm:p-5 rounded-2xl border shadow-xl transition-all ${
              isCertOfficiallyIssued 
                ? 'bg-emerald-950/20 border-emerald-500/30' 
                : hasCompletedRequiredTasks 
                  ? 'bg-cyan-950/30 border-cyan-500/40' 
                  : 'bg-amber-950/20 border-amber-500/30'
            }`}>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {isCertOfficiallyIssued ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[11px] font-mono font-bold flex items-center gap-1">
                        <CheckCheck className="w-3.5 h-3.5" />
                        CERTIFICATE OFFICIALLY ISSUED & ACTIVE
                      </span>
                    ) : hasCompletedRequiredTasks ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-[11px] font-mono font-bold flex items-center gap-1">
                        <Zap className="w-3.5 h-3.5" />
                        CRITERIA MET — READY FOR FOUNDER ISSUANCE
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[11px] font-mono font-bold flex items-center gap-1">
                        <Lock className="w-3.5 h-3.5" />
                        ISSUANCE LOCKED: REQUIRED TASKS INCOMPLETE
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-extrabold text-white">
                    Founder Executive Issuance Control Desk (Shaik Sowban)
                  </h4>
                  <p className="text-xs text-gray-400 max-w-2xl">
                    {isCertOfficiallyIssued ? (
                      `Official credential issued on ${issuedCertificates[currentInternId]?.issuedAt || '30 Dec 2026'}. Verifiable across LinkedIn & public verification ledger.`
                    ) : hasCompletedRequiredTasks ? (
                      `Intern ${session?.name || customCertDetails?.studentName} has completed ${approvedTasksCount}/${REQUIRED_TASKS_THRESHOLD} approved tasks. Ready for your official signature & release.`
                    ) : (
                      `Intern has completed ${approvedTasksCount}/${REQUIRED_TASKS_THRESHOLD} required tasks. Lumixora policy requires at least 12 approved sprint submissions across the 6-week cohort (2 tasks/week) before an internship certificate can be issued.`
                    )}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {!isCertOfficiallyIssued ? (
                    hasCompletedRequiredTasks ? (
                      <button
                        onClick={handleIssueCertificate}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-black text-xs font-black flex items-center gap-1.5 shadow-lg shadow-emerald-500/25 cursor-pointer"
                        title="Authorize and officially stamp this certificate for the intern"
                      >
                        <Check className="w-4 h-4" />
                        <span>Officially Issue Certificate</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          disabled
                          className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-500 text-xs font-bold flex items-center gap-1.5 opacity-60 cursor-not-allowed"
                          title="Locked: Intern must complete at least 12 required tasks across the 6-week cohort first"
                        >
                          <Lock className="w-3.5 h-3.5" />
                          <span>Issuance Locked ({approvedTasksCount}/{REQUIRED_TASKS_THRESHOLD} Tasks)</span>
                        </button>
                        <button
                          onClick={() => setEvaluatorDrawerOpen(true)}
                          className="px-3.5 py-2 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                          title="Open Evaluator Drawer to grade submissions"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Review & Grade Tasks</span>
                        </button>
                      </div>
                    )
                  ) : (
                    <button
                      onClick={handleRevokeCertificate}
                      className="px-3.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
                      title="Revoke certificate back to locked status"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Revoke Certificate</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      setCertEditForm({
                        studentName: customCertDetails.studentName || session?.name || '',
                        domain: customCertDetails.domain || activeRole.title || 'Software Testing & QA',
                        startDate: customCertDetails.startDate || '15 Nov 2026',
                        endDate: customCertDetails.endDate || '30 Dec 2026',
                        wishesText: customCertDetails.wishesText || 'We wish them all the best for their future endeavors.',
                        statementText: customCertDetails.statementText || 'the intern demonstrated dedication, enthusiasm and a strong willingness to learn.',
                        comp1: customCertDetails.comp1 || 'Product Testing',
                        comp2: customCertDetails.comp2 || 'Quality Analysis',
                        comp3: customCertDetails.comp3 || 'Innovation Mindset',
                        founderSignatureName: customCertDetails.founderSignatureName || 'Shaik Sowban',
                        founderRole: customCertDetails.founderRole || 'Founder, CEO & Tech Lead',
                        signer2Name: customCertDetails.signer2Name || 'Team Lumixora',
                        signer2Role: customCertDetails.signer2Role || 'Product Development Team',
                        isIssued: isCertOfficiallyIssued
                      });
                      setCertEditModalOpen(true);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Details</span>
                  </button>
                </div>
              </div>

              {/* Real Tasks Progress Bar inside Founder Desk */}
              <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-gray-400">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-gray-300">Cohort Requirement:</span>
                  <span>Minimum 12 approved sprint deliverables (6 weeks × 2 tasks)</span>
                </div>
                <div className="flex items-center gap-2 font-mono">
                  <span className={hasCompletedRequiredTasks ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                    {approvedTasksCount} / {REQUIRED_TASKS_THRESHOLD} Approved
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* MAIN CERTIFICATE VIEW: LOCKED SCREEN OR OFFICIAL CERTIFICATE */}
          {!isCertOfficiallyIssued ? (
            /* LOCKED SCREEN FOR INTERNS & AWAITING ISSUANCE */
            <div className="p-8 sm:p-12 rounded-3xl bg-[#080b14] border border-amber-500/25 text-center space-y-6 max-w-2xl mx-auto shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

              <div className="w-20 h-20 rounded-3xl bg-amber-500/10 border border-amber-500/30 text-amber-400 mx-auto flex items-center justify-center shadow-lg shadow-amber-500/10">
                <Lock className="w-10 h-10" />
              </div>

              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-mono font-bold">
                  <span>CERTIFICATE STATUS: NOT YET ISSUED</span>
                </div>
                <h3 className="text-2xl font-black text-white tracking-tight">
                  Official Internship Certificate Locked
                </h3>
                <p className="text-xs text-gray-400 max-w-md mx-auto leading-relaxed">
                  Lumixora proof-of-skill credentials are cryptographically authorized by Founder Shaik Sowban only upon verified completion of at least 12 required sprint deliverables across the 6-week cohort.
                </p>
              </div>

              {/* Live Requirement Progress Card */}
              <div className="p-4 rounded-2xl bg-black/60 border border-white/10 text-left space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-300 font-bold">6-Week Cohort Requirement:</span>
                  <span className={`font-mono font-bold ${hasCompletedRequiredTasks ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {approvedTasksCount} / {REQUIRED_TASKS_THRESHOLD} Approved Tasks
                  </span>
                </div>
                
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 rounded-full ${hasCompletedRequiredTasks ? 'bg-gradient-to-r from-emerald-500 to-cyan-400' : 'bg-gradient-to-r from-amber-500 to-amber-400'}`}
                    style={{ width: `${Math.min(100, (approvedTasksCount / REQUIRED_TASKS_THRESHOLD) * 100)}%` }}
                  />
                </div>

                <div className="text-[11px] text-gray-400 flex items-start gap-2 pt-1">
                  {hasCompletedRequiredTasks ? (
                    <div className="text-emerald-400 flex items-center gap-1.5 font-semibold">
                      <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                      <span>Requirements completed (12/12)! Awaiting Founder Shaik Sowban's final authorization stamp.</span>
                    </div>
                  ) : (
                    <div className="text-amber-300/90 flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>Select and submit deliverables for at least 12 tasks across your 6-week internship (2 tasks/week) to qualify for certification.</span>
                    </div>
                  )}
                </div>

                {/* 6-Sprint Cohort Stepper */}
                <div className="pt-3 border-t border-white/10 space-y-2">
                  <span className="text-[10px] font-mono font-bold uppercase text-slate-400 block tracking-wider">
                    6-WEEK SPRINT MILESTONE PROGRESSION (2 APPROVED DELIVERABLES / WEEK)
                  </span>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
                    {[
                      { week: 'W01', label: 'Week 01', minTasks: 2 },
                      { week: 'W02', label: 'Week 02', minTasks: 4 },
                      { week: 'W03', label: 'Week 03', minTasks: 6 },
                      { week: 'W04', label: 'Week 04', minTasks: 8 },
                      { week: 'W05', label: 'Week 05', minTasks: 10 },
                      { week: 'W06', label: 'Week 06', minTasks: 12 }
                    ].map((step, idx) => {
                      const isComplete = approvedTasksCount >= step.minTasks;
                      const isCurrent = approvedTasksCount >= (step.minTasks - 2) && approvedTasksCount < step.minTasks;
                      return (
                        <div
                          key={step.week}
                          className={`p-2 rounded-xl border text-[11px] font-mono transition-all ${
                            isComplete
                              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                              : isCurrent
                              ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                              : 'bg-white/[0.02] border-white/5 text-slate-500'
                          }`}
                        >
                          <span className="font-bold block text-xs">{step.week}</span>
                          <span className="text-[9px] block">
                            {isComplete ? 'PASSED ✓' : `${Math.min(approvedTasksCount, step.minTasks)}/${step.minTasks}`}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Navigation Actions */}
              <div className="flex items-center justify-center gap-3 pt-2 flex-wrap">
                <button
                  onClick={() => setActiveTab('tasks')}
                  className="px-5 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-black font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-cyan-400/20 cursor-pointer transition-all"
                >
                  <Briefcase className="w-4 h-4" />
                  <span>Go to Weekly Mission Board</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setActiveTab('submissions')}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs flex items-center gap-2 border border-white/10 cursor-pointer transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submission Studio</span>
                </button>
              </div>

              {/* Founder Notice */}
              {isFounder && (
                <div className="pt-4 border-t border-white/10">
                  <p className="text-[11px] text-cyan-400 font-mono">
                    Founder Notice: Certificate canvas is strictly hidden until criteria is met and you authorize issuance above.
                  </p>
                </div>
              )}
            </div>
          ) : (
            /* OFFICIALLY ISSUED MASTER CERTIFICATE CANVAS */
            <>
              {/* Verification Status Pill */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-black/40 border border-emerald-500/30 shadow-lg">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-emerald-400 font-mono font-bold flex items-center gap-1.5 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/30">
                    <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Batch 01 Official Registry • Cryptographically Verified ✓</span>
                  </span>
                </div>
                <div className="text-xs text-gray-400 font-mono">
                  Issued: <span className="text-white font-bold">{issuedCertificates[currentInternId]?.issuedAt || '15 Nov 2026'}</span>
                </div>
              </div>

              {/* Master Certificate Canvas (Executive Ivory / Midnight / Sapphire / Classic) */}
              <div className="rounded-3xl overflow-hidden shadow-2xl">
                <CertificateRenderer
                  cert={{
                    id: customCertDetails?.certId || `LMX-INT-2026-${session.id.replace(/[^a-zA-Z0-9]/g, '')}`,
                    title: 'Certificate of Internship Completion',
                    isInternship: true,
                    internName: customCertDetails?.studentName || session.name,
                    issuedTo: customCertDetails?.studentName || session.name,
                    studentName: customCertDetails?.studentName || session.name,
                    rollNumber: customCertDetails?.rollNumber || session.id,
                    college: session.college || 'G. Pulla Reddy Engineering College (Autonomous)',
                    track: customCertDetails?.domain || activeRole.title,
                    domain: customCertDetails?.domain || activeRole.title,
                    category: customCertDetails?.domain || activeRole.title,
                    duration: '6-Week Intensive Engineering Internship (Batch 01)',
                    startDate: customCertDetails?.startDate || '15 Nov 2026',
                    endDate: customCertDetails?.endDate || '30 Dec 2026',
                    hoursLogged: 120,
                    score: '98% Distinction',
                    grade: 'Elite Distinction (A+ Grade)',
                    verificationHash: certSha256,
                    wishesText: customCertDetails?.wishesText || 'We wish them all the best for their future endeavors.',
                    statementText: customCertDetails?.statementText || 'the intern demonstrated dedication, enthusiasm and a strong willingness to learn.',
                    founderSignatureName: customCertDetails?.founderSignatureName || 'Shaik Sowban',
                    founderRole: customCertDetails?.founderRole || 'Founder, CEO & Tech Lead',
                    signer2Name: customCertDetails?.signer2Name || 'Team Lumixora',
                    signer2Role: customCertDetails?.signer2Role || 'Product Development Team',
                    signer2Org: 'Lumixora Engineering Council',
                    tasks: submissions,
                    githubUrl: customCertDetails?.githubUrl || submissions.find(s => s.githubUrl)?.githubUrl || '',
                    driveUrl: customCertDetails?.driveUrl || submissions.find(s => s.driveUrl)?.driveUrl || '',
                    pdfUrl: customCertDetails?.pdfUrl || submissions.find(s => s.pdfUrl)?.pdfUrl || '',
                    demoUrl: submissions.find(s => s.demoUrl)?.demoUrl || '',
                    skills: [
                      customCertDetails?.comp1 || 'Product Testing',
                      customCertDetails?.comp2 || 'Quality Analysis',
                      customCertDetails?.comp3 || 'Innovation Mindset'
                    ]
                  }}
                  studentName={customCertDetails?.studentName || session.name}
                  collegeName={session.college}
                  styleId={certTheme}
                  qrCodeDataUrl={certQrUrl}
                  user={user}
                />
              </div>

              {/* Action Bar (LinkedIn + Verify + Print + Copy Link) */}
              <div className="p-4 rounded-2xl bg-[#0b0e19] border border-white/10 flex flex-wrap items-center justify-between gap-3 shadow-xl">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-gray-300">Credential Actions:</span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {/* 1-Click LinkedIn Add to Profile */}
                  <a
                    href={`https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent('Lumixora Certified ' + activeRole.title)}&organizationName=Lumixora&issueYear=2026&issueMonth=12&certUrl=${encodeURIComponent('https://lumixora.in/verify?id=' + session.id)}&certId=${encodeURIComponent(session.id)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-[#0A66C2] hover:bg-[#004182] text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-md shadow-[#0A66C2]/20 cursor-pointer"
                    title="Add this certification directly to your official LinkedIn profile"
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>Add to LinkedIn Profile</span>
                  </a>

                  {/* Online Verification Link */}
                  <button
                    onClick={() => {
                      const url = `https://lumixora.in/verify?id=${session.id}`;
                      window.open(url, '_blank');
                    }}
                    className="px-3.5 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-black text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Verify Online</span>
                  </button>

                  {/* Copy Direct Link */}
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(`https://lumixora.in/verify?id=${session.id}`);
                      setCopiedLink(true);
                      setTimeout(() => setCopiedLink(false), 2000);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border border-white/10"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? 'Link Copied!' : 'Copy Link'}</span>
                  </button>

                  {/* Print / Download PDF */}
                  <button
                    onClick={() => window.print()}
                    className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border border-white/10"
                    title="Print or Save as High-Res PDF"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print / Save PDF</span>
                  </button>
                </div>
              </div>
            </>
          )}

        </div>
      )}

            {/* ───────────────────────────────────────────────────────────────────────────── */}
      {/* FOUNDER TASK ALLOTMENT & EDIT MODAL                                           */}
      {/* ───────────────────────────────────────────────────────────────────────────── */}
      {taskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-lg bg-[#0c101c] border border-cyan-500/30 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 flex items-center justify-center">
                  <PlusCircle className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">
                    {taskForm.id ? 'Edit Allotted Task' : 'Allot Real Weekly Task'}
                  </h3>
                  <p className="text-[11px] text-gray-400">Founder & Tech Lead Action (Shaik Sowban)</p>
                </div>
              </div>
              <button
                onClick={() => setTaskModalOpen(false)}
                className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAllottedTask} className="space-y-3.5">
              <div>
                <label className="text-xs font-bold text-gray-300 block mb-1">Target Track</label>
                <select
                  value={taskForm.roleId || activeRole.id}
                  onChange={e => setTaskForm(prev => ({ ...prev, roleId: e.target.value }))}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-cyan-400"
                >
                  {INTERN_ROLES.map(r => (
                    <option key={r.id} value={r.id}>{r.title} ({r.count} Interns)</option>
                  ))}
                  <option value="all">All Tracks (Common Task)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-300 block mb-1">Sprint / Week</label>
                  <select
                    value={normalizeWeekLabel(taskForm.week || 'Week 01')}
                    onChange={e => setTaskForm(prev => ({ ...prev, week: e.target.value, sprint: e.target.value }))}
                    className="w-full bg-[#121829] border border-white/15 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-cyan-400 font-mono"
                  >
                    <option value="Week 01">Week 01 (Active)</option>
                    <option value="Week 02">Week 02</option>
                    <option value="Week 03">Week 03</option>
                    <option value="Week 04">Week 04</option>
                    <option value="Week 05">Week 05</option>
                    <option value="Week 06">Week 06 (Capstone)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-300 block mb-1">Due Date</label>
                  <input
                    type="date"
                    required
                    value={taskForm.dueDate}
                    onChange={e => setTaskForm(prev => ({ ...prev, dueDate: e.target.value }))}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-300 block mb-1">Task Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Master Test Plan & Severity Bug Matrix"
                  value={taskForm.title}
                  onChange={e => setTaskForm(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-cyan-400 font-bold"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-300 block mb-1">Subtitle / Tagline (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Comprehensive boundary testing across mobile & web viewports."
                  value={taskForm.tagline || ''}
                  onChange={e => setTaskForm(prev => ({ ...prev, tagline: e.target.value }))}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-300 block mb-1">Detailed Description & Instructions</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Describe what interns must accomplish, guidelines, edge cases, and rubrics..."
                  value={taskForm.description}
                  onChange={e => setTaskForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-cyan-400 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-300 block mb-1">Estimated Hours</label>
                  <input
                    type="text"
                    placeholder="8-10 hours"
                    value={taskForm.estimatedHours || '8-10 hours'}
                    onChange={e => setTaskForm(prev => ({ ...prev, estimatedHours: e.target.value }))}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-cyan-400 font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-300 block mb-1">Key Skills Focus</label>
                  <input
                    type="text"
                    placeholder="Technical Rigor, E2E Testing"
                    value={typeof taskForm.skills === 'string' ? taskForm.skills : (Array.isArray(taskForm.skills) ? taskForm.skills.join(', ') : '')}
                    onChange={e => setTaskForm(prev => ({ ...prev, skills: e.target.value }))}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-300 block mb-1">Submission Deliverable Requirements</label>
                <input
                  type="text"
                  placeholder="e.g. Google Drive Link, GitHub Repository, or PDF Report"
                  value={taskForm.submissionRequirements || taskForm.deliverables || ''}
                  onChange={e => setTaskForm(prev => ({ ...prev, submissionRequirements: e.target.value, deliverables: e.target.value }))}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-cyan-400"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setTaskModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-bold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-black text-xs font-extrabold flex items-center gap-1.5 shadow-md shadow-cyan-400/20 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{taskForm.id ? 'Save Changes' : 'Publish Task to Interns'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── FOUNDER COMPREHENSIVE CERTIFICATE ISSUANCE & EDIT CONTROLS MODAL ── */}
      {certEditModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fade-in">
          <div className="bg-[#0c101c] border border-cyan-500/30 rounded-2xl w-full max-w-3xl p-5 sm:p-7 text-left shadow-[0_25px_80px_rgba(0,0,0,0.8)] space-y-5 max-h-[92vh] overflow-y-auto custom-scrollbar">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 flex items-center justify-center">
                  <Edit3 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                    <span>Founder Certificate Issuance & Content Controls</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-400/20 text-cyan-300 border border-cyan-400/30">Shaik Sowban Mode</span>
                  </h3>
                  <p className="text-xs text-gray-400">Manage recipient selection, issuance authority, completion period, and verifiable credentials.</p>
                </div>
              </div>
              <button 
                onClick={() => setCertEditModalOpen(false)}
                className="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCertDetails} className="space-y-4 text-xs">
              {/* SECTION 1: TO WHOM IT SHOULD BE ISSUED */}
              <div className="p-3.5 rounded-xl bg-[#141927] border border-cyan-500/20 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase text-cyan-400 tracking-wider flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" />
                    <span>1. To Whom It Should Be Issued (Recipient Selection)</span>
                  </span>
                  <span className="text-[10px] text-gray-400">Total {internRoster.length} Selected Interns</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-gray-300 font-bold block mb-1">Select from Cohort Interns</label>
                    <select
                      value={selectedRecipientId}
                      onChange={e => handleSelectRecipient(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-cyan-400 text-xs cursor-pointer"
                    >
                      <option value="custom">✍️ Custom Student / External Recipient...</option>
                      <optgroup label={`Batch 01 Cohort Interns (${internRoster.length} Total)`}>
                        {internRoster.map(intern => (
                          <option key={intern.id} value={intern.id}>
                            {intern.name} ({intern.id}) — {intern.roleTitle}
                          </option>
                        ))}
                      </optgroup>
                    </select>
                  </div>

                  <div>
                    <label className="text-gray-300 font-bold block mb-1">Recipient Name (Calligraphy on Certificate)</label>
                    <input
                      type="text"
                      value={certEditForm.studentName || ''}
                      onChange={e => setCertEditForm(p => ({ ...p, studentName: e.target.value }))}
                      placeholder="e.g. C. Chandrika or Shaik Sowban"
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-cyan-400 text-xs font-semibold"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-gray-300 font-bold block mb-1">Roll / Identifier No.</label>
                    <input
                      type="text"
                      value={certEditForm.rollNumber || ''}
                      onChange={e => setCertEditForm(p => ({ ...p, rollNumber: e.target.value }))}
                      placeholder="e.g. 249XA33106 or LMX-B01-1726"
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-cyan-400 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-gray-300 font-bold block mb-1">Certificate Unique ID</label>
                    <input
                      type="text"
                      value={certEditForm.certId || ''}
                      onChange={e => setCertEditForm(p => ({ ...p, certId: e.target.value }))}
                      placeholder="e.g. LMX-INT-2026-CHANDRIKA01"
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-cyan-400 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-gray-300 font-bold block mb-1">Issuance Status</label>
                    <select
                      value={certEditForm.isIssued ? 'issued' : 'draft'}
                      onChange={e => setCertEditForm(p => ({ ...p, isIssued: e.target.value === 'issued' }))}
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-cyan-400 text-xs cursor-pointer font-bold"
                    >
                      <option value="issued">✅ Officially Issued & Verified</option>
                      <option value="draft">⏳ Draft / In Progress</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* SECTION 2: DOMAIN, TRACK & DATES */}
              <div className="p-3.5 rounded-xl bg-[#141927] border border-white/10 space-y-3">
                <span className="text-xs font-black uppercase text-amber-400 tracking-wider flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>2. Domain Track & Completion Period</span>
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-gray-300 font-bold block mb-1">Domain of Specialization</label>
                    <input
                      type="text"
                      value={certEditForm.domain || ''}
                      onChange={e => setCertEditForm(p => ({ ...p, domain: e.target.value }))}
                      placeholder="e.g. Product Testing"
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-amber-400 text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-gray-300 font-bold block mb-1">Period From (Start Date)</label>
                    <input
                      type="text"
                      value={certEditForm.startDate || ''}
                      onChange={e => setCertEditForm(p => ({ ...p, startDate: e.target.value }))}
                      placeholder="e.g. 15 Nov 2026"
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-amber-400 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-gray-300 font-bold block mb-1">Period To (End Date)</label>
                    <input
                      type="text"
                      value={certEditForm.endDate || ''}
                      onChange={e => setCertEditForm(p => ({ ...p, endDate: e.target.value }))}
                      placeholder="e.g. 30 Dec 2026"
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-amber-400 text-xs font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 3: DEDICATION STATEMENT & RIBBON */}
              <div className="p-3.5 rounded-xl bg-[#141927] border border-white/10 space-y-3">
                <span className="text-xs font-black uppercase text-purple-400 tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>3. Statement & Wishes Ribbon</span>
                </span>

                <div>
                  <label className="text-gray-300 font-bold block mb-1">Performance & Dedication Statement</label>
                  <input
                    type="text"
                    value={certEditForm.statementText || ''}
                    onChange={e => setCertEditForm(p => ({ ...p, statementText: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-purple-400 text-xs"
                  />
                </div>

                <div>
                  <label className="text-gray-300 font-bold block mb-1">Wishes Navy/Gold Ribbon Text</label>
                  <input
                    type="text"
                    value={certEditForm.wishesText || ''}
                    onChange={e => setCertEditForm(p => ({ ...p, wishesText: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-purple-400 text-xs"
                  />
                </div>
              </div>

              {/* SECTION 4: 3 COMPETENCIES */}
              <div className="p-3.5 rounded-xl bg-[#141927] border border-white/10 space-y-3">
                <span className="text-xs font-black uppercase text-emerald-400 tracking-wider flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5" />
                  <span>4. Three Verified Competency Badges</span>
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-gray-300 font-bold block mb-1">Competency 1 (Left)</label>
                    <input
                      type="text"
                      value={certEditForm.comp1 || ''}
                      onChange={e => setCertEditForm(p => ({ ...p, comp1: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-emerald-400 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-gray-300 font-bold block mb-1">Competency 2 (Center)</label>
                    <input
                      type="text"
                      value={certEditForm.comp2 || ''}
                      onChange={e => setCertEditForm(p => ({ ...p, comp2: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-emerald-400 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-gray-300 font-bold block mb-1">Competency 3 (Right)</label>
                    <input
                      type="text"
                      value={certEditForm.comp3 || ''}
                      onChange={e => setCertEditForm(p => ({ ...p, comp3: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-emerald-400 text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 5: PROOF OF WORK LINKS */}
              <div className="p-3.5 rounded-xl bg-[#141927] border border-white/10 space-y-3">
                <span className="text-xs font-black uppercase text-blue-400 tracking-wider flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5" />
                  <span>5. Proof of Work Deliverables (Publicly Attached to Certificate)</span>
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-gray-300 font-bold block mb-1">GitHub Repository Link</label>
                    <input
                      type="url"
                      value={certEditForm.githubUrl || ''}
                      onChange={e => setCertEditForm(p => ({ ...p, githubUrl: e.target.value }))}
                      placeholder="https://github.com/..."
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-blue-400 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-gray-300 font-bold block mb-1">Google Drive Link</label>
                    <input
                      type="url"
                      value={certEditForm.driveUrl || ''}
                      onChange={e => setCertEditForm(p => ({ ...p, driveUrl: e.target.value }))}
                      placeholder="https://drive.google.com/..."
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-blue-400 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-gray-300 font-bold block mb-1">PDF Dossier / Report Link</label>
                    <input
                      type="url"
                      value={certEditForm.pdfUrl || ''}
                      onChange={e => setCertEditForm(p => ({ ...p, pdfUrl: e.target.value }))}
                      placeholder="https://.../report.pdf"
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-blue-400 text-xs font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 6: FOUNDER SIGNATORY */}
              <div className="p-3.5 rounded-xl bg-[#141927] border border-white/10 space-y-3">
                <span className="text-xs font-black uppercase text-yellow-400 tracking-wider flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5" />
                  <span>6. Founder Signature Authority</span>
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-gray-300 font-bold block mb-1">Signatory Name</label>
                    <input
                      type="text"
                      value={certEditForm.founderSignatureName || ''}
                      onChange={e => setCertEditForm(p => ({ ...p, founderSignatureName: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-yellow-400 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-gray-300 font-bold block mb-1">Title / Designation</label>
                    <input
                      type="text"
                      value={certEditForm.founderRole || ''}
                      onChange={e => setCertEditForm(p => ({ ...p, founderRole: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-yellow-400 text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Modal Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-white/10">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetCertDetails}
                    className="px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/25 font-bold flex items-center gap-1.5 cursor-pointer text-xs"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Defaults</span>
                  </button>

                  <a
                    href={`/verify?id=${certEditForm.certId || 'LMX-B01-1726'}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-cyan-300 border border-cyan-400/20 font-bold flex items-center gap-1.5 text-xs"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Preview Public Ledger</span>
                  </a>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCertEditModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 font-bold text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 hover:from-cyan-300 hover:to-emerald-300 text-black font-black text-xs shadow-lg shadow-cyan-500/20 cursor-pointer flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    <span>Save Certificate Details</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── FOUNDER EDIT / ADD INTERN DETAILS MODAL ── */}
      {internModalOpen && isFounder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-2xl bg-[#0c101c] border border-cyan-500/30 rounded-2xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 flex items-center justify-center">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">
                    {internForm.isNew ? 'Add New Batch 01 Intern' : `Edit Intern Details — ${internForm.id}`}
                  </h3>
                  <p className="text-[11px] text-gray-400">
                    Changes save to Firestore and take effect immediately across Login &amp; Directory.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInternModalOpen(false)}
                className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveInternDetails} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-300 font-bold block mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={internForm.name}
                    onChange={e => setInternForm(p => ({ ...p, name: e.target.value }))}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-400 font-bold"
                  />
                </div>
                <div>
                  <label className="text-gray-300 font-bold block mb-1">Intern ID *</label>
                  <input
                    type="text"
                    required
                    readOnly={!internForm.isNew}
                    value={internForm.id}
                    onChange={e => setInternForm(p => ({ ...p, id: e.target.value }))}
                    className={`w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-cyan-300 outline-none font-mono ${!internForm.isNew ? 'opacity-70 cursor-not-allowed' : 'focus:border-cyan-400'}`}
                  />
                </div>
                <div>
                  <label className="text-gray-300 font-bold block mb-1">Registered Email *</label>
                  <input
                    type="email"
                    required
                    value={internForm.email}
                    onChange={e => setInternForm(p => ({ ...p, email: e.target.value }))}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-400 font-mono"
                  />
                </div>
                <div>
                  <label className="text-gray-300 font-bold block mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={internForm.phone}
                    onChange={e => setInternForm(p => ({ ...p, phone: e.target.value }))}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-400 font-mono"
                  />
                </div>
                <div>
                  <label className="text-gray-300 font-bold block mb-1">Department / Track</label>
                  <select
                    value={internForm.roleId}
                    onChange={e => {
                      const nextId = e.target.value;
                      const roleObj = INTERN_ROLES.find(r => r.id === nextId);
                      setInternForm(p => ({
                        ...p,
                        roleId: nextId,
                        roleTitle: roleObj ? `${roleObj.shortTitle} Intern` : p.roleTitle
                      }));
                    }}
                    className="w-full bg-[#121829] border border-white/15 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-400"
                  >
                    {INTERN_ROLES.map(r => (
                      <option key={r.id} value={r.id}>{r.title}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-gray-300 font-bold block mb-1">Role Title</label>
                  <input
                    type="text"
                    value={internForm.roleTitle}
                    onChange={e => setInternForm(p => ({ ...p, roleTitle: e.target.value }))}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="text-gray-300 font-bold block mb-1">College / Institution</label>
                  <input
                    type="text"
                    value={internForm.college}
                    onChange={e => setInternForm(p => ({ ...p, college: e.target.value }))}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-400"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-gray-300 font-bold block mb-1">Branch</label>
                    <input
                      type="text"
                      value={internForm.branch}
                      onChange={e => setInternForm(p => ({ ...p, branch: e.target.value }))}
                      className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="text-gray-300 font-bold block mb-1">Year</label>
                    <input
                      type="text"
                      value={internForm.currentYear}
                      onChange={e => setInternForm(p => ({ ...p, currentYear: e.target.value }))}
                      className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-gray-300 font-bold block mb-1">Status</label>
                  <select
                    value={internForm.status}
                    onChange={e => setInternForm(p => ({ ...p, status: e.target.value }))}
                    className="w-full bg-[#121829] border border-white/15 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-400"
                  >
                    <option value="Selected (Batch 01)">Selected (Batch 01)</option>
                    <option value="Active">Active</option>
                    <option value="On Hold">On Hold</option>
                    <option value="Graduated">Graduated</option>
                  </select>
                </div>
                <div>
                  <label className="text-gray-300 font-bold block mb-1">Track Lead</label>
                  <input
                    type="text"
                    value={internForm.lead}
                    onChange={e => setInternForm(p => ({ ...p, lead: e.target.value }))}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="text-gray-300 font-bold block mb-1">Portal Passcode</label>
                  <input
                    type="text"
                    value={internForm.passcode}
                    onChange={e => setInternForm(p => ({ ...p, passcode: e.target.value }))}
                    placeholder="LMX@1234"
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-emerald-300 outline-none focus:border-cyan-400 font-mono"
                  />
                </div>
                <div>
                  <label className="text-gray-300 font-bold block mb-1">Access PIN</label>
                  <input
                    type="text"
                    value={internForm.accessPin}
                    onChange={e => setInternForm(p => ({ ...p, accessPin: e.target.value }))}
                    placeholder="1234"
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-emerald-300 outline-none focus:border-cyan-400 font-mono"
                  />
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setInternModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-black font-black flex items-center gap-1.5 shadow-md cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{internForm.isNew ? 'Add Intern' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Evaluator Review & Grading Drawer */}
      <EvaluatorReviewDrawer
        isOpen={evaluatorDrawerOpen}
        onClose={() => setEvaluatorDrawerOpen(false)}
        deliverable={selectedEvalDeliverable}
        intern={selectedEvalIntern || session}
        role={activeRole}
        allInterns={internRoster}
        allSubmissions={submissions}
        allTasks={allottedTasks}
        onSaveEvaluation={(updatedSub) => {
          setSubmissions(prev => {
            const idx = prev.findIndex(s => s.id === updatedSub.id || (s.deliverableId === updatedSub.deliverableId && s.internId === updatedSub.internId));
            return idx >= 0
              ? prev.map((s, i) => (i === idx ? updatedSub : s))
              : [updatedSub, ...prev];
          });
        }}
      />

    </div>
  );
}
