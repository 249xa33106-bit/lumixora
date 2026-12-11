import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowRight, ChevronRight, ChevronDown, CheckCircle2,
  BookOpen, Code, Hammer, Award, Briefcase,
  Sparkles, Film, Brain, Target, Layers,
  Users, Building2, GraduationCap, Shield,
  Send, Menu, X, ExternalLink, Compass
} from 'lucide-react';
import { supabase } from '../config/supabase';
import { callAICompletion } from '../services/aiService';
import CampusAmbassadorModal from '../components/CampusAmbassadorModal';
import OurTeamPortal from './OurTeamPortal';
import PlacementGapDiagnosticModal from '../components/PlacementGapDiagnosticModal';
import LandingCodeCinema from '../components/landing/LandingCodeCinema';

const JOURNEY_STAGES = [
  {
    id: 'learn',
    number: '01',
    title: 'LEARN',
    subtitle: 'Build foundational knowledge',
    icon: BookOpen,
    description:
      'Master university curricula and core engineering concepts with structured notes, AI-powered doubt solving, and interactive classroom sessions.',
    highlights: ['Curated University Notes & Syllabus', 'AI Solver & Notes AI', 'Boloclass & SpeakVerse Labs'],
    ctaLabel: 'Explore Learnverse'
  },
  {
    id: 'build',
    number: '02',
    title: 'BUILD',
    subtitle: 'Create real-world projects',
    icon: Hammer,
    description:
      'Turn theory into production-grade software. Follow guided project architectures, collaborate with peers, and ship portfolio-ready work.',
    highlights: ['Guided Full-Stack & AI Projects', 'CodeCinema Architecture Visuals', 'Team & Squad Workspaces'],
    ctaLabel: 'Explore Buildverse'
  },
  {
    id: 'prove',
    number: '03',
    title: 'PROVE',
    subtitle: 'Demonstrate verified skills',
    icon: Award,
    description:
      'Earn cryptographic proof-of-skill credentials, complete coding challenges, and build an evidence-backed Career Twin profile.',
    highlights: ['Verified Skill Credentials', 'Code Arena Benchmarks', 'Live Career Twin Readiness Score'],
    ctaLabel: 'Explore Codeverse'
  },
  {
    id: 'prepare',
    number: '04',
    title: 'PREPARE',
    subtitle: 'Become placement-ready',
    icon: Target,
    description:
      'Train with company-specific aptitude tests, AI mock interviews, and resume intelligence tailored to top engineering recruiters.',
    highlights: ['AI Mock Interviews', 'Aptitude & Company Papers', 'Resume Intelligence'],
    ctaLabel: 'Open Placement Commander'
  },
  {
    id: 'connect',
    number: '05',
    title: 'CONNECT',
    subtitle: 'Discover opportunities',
    icon: Briefcase,
    description:
      'Get matched with internships, hackathons, campus drives, and hiring partners based on your verified skills and project evidence.',
    highlights: ['Curated Internships & Hackathons', 'Campus Placement Drives', 'Direct Recruiter Visibility'],
    ctaLabel: 'Explore Connectverse'
  }
];

const ECOSYSTEM_MODULES = [
  {
    id: 'learnverse',
    name: 'LEARNVERSE',
    tagline: 'Learning & Academic Support',
    description: 'Structured semester notes, syllabus-aligned resources, AI Solver, Notes AI, Boloclass, and SpeakVerse.',
    accent: 'border-[#C89B3C]/40 bg-[#FAF8F5]'
  },
  {
    id: 'codeverse',
    name: 'CODEVERSE',
    tagline: 'Coding Practice & Code Arena',
    description: 'Interactive coding practice, algorithmic benchmarks, and CodeCinema visual architecture breakdowns.',
    accent: 'border-[#2D5BFF]/30 bg-[#FAF8F5]'
  },
  {
    id: 'buildverse',
    name: 'BUILDVERSE',
    tagline: 'Projects & Practical Development',
    description: 'Curated project suggestions, milestone tracking, and real-world engineering builds.',
    accent: 'border-[#0B1B3B]/20 bg-[#FAF8F5]'
  },
  {
    id: 'careerverse',
    name: 'CAREERVERSE',
    tagline: 'Career & Placement Preparation',
    description: 'Placement Commander, Aptitude Tests, AI Mock Interviews, and Resume Intelligence.',
    accent: 'border-[#C89B3C]/40 bg-[#FAF8F5]'
  },
  {
    id: 'connectverse',
    name: 'CONNECTVERSE',
    tagline: 'Opportunities & Networking',
    description: 'Verified opportunities, hackathons, campus ambassador leadership, and achievements.',
    accent: 'border-[#2D5BFF]/30 bg-[#FAF8F5]'
  }
];

const SUPPORTING_FEATURES = [
  'AI Solver',
  'Notes AI',
  'SpeakVerse',
  'Boloclass',
  'Aptitude Tests',
  'AI Mock Interviews',
  'Resume Intelligence',
  'Project Suggestions',
  'Opportunities',
  'Gamification & Achievements'
];

export default function LandingPage({ onLoginClick }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [showTeamPortal, setShowTeamPortal] = useState(false);
  const [showDiagnosticModal, setShowDiagnosticModal] = useState(false);
  const [showAmbassadorModal, setShowAmbassadorModal] = useState(() => {
    if (typeof window !== 'undefined' && window.location.hash) {
      const h = window.location.hash.toLowerCase();
      return h === '#ambassador' || h === '#campus-ambassador' || h === '#apply-ambassador' || h === '#ca';
    }
    return false;
  });

  // Section 02: Interactive 5-stage journey
  const [activeStageId, setActiveStageId] = useState('learn');
  const activeStage = JOURNEY_STAGES.find((s) => s.id === activeStageId) || JOURNEY_STAGES[0];

  // Section 03: Interactive Career Twin & AI Mentor
  const [activeCompetency, setActiveCompetency] = useState('Problem Solving');
  const [mentorInput, setMentorInput] = useState('');
  const [mentorHistory, setMentorHistory] = useState([
    {
      sender: 'mentor',
      text: "Hello! I'm your Lumixora AI Career Mentor. Ask me how to prepare for software engineering placements, structure a project, or close skill gaps."
    }
  ]);
  const [isMentorTyping, setIsMentorTyping] = useState(false);
  const mentorScrollRef = useRef(null);

  useEffect(() => {
    if (mentorScrollRef.current) {
      mentorScrollRef.current.scrollTop = mentorScrollRef.current.scrollHeight;
    }
  }, [mentorHistory, isMentorTyping]);

  // Section 05: Audience perspective tabs
  const [selectedAudience, setSelectedAudience] = useState('students');

  // Live Supabase platform statistics
  const [liveStats, setLiveStats] = useState({
    usersCount: 450,
    notesCount: 1195,
    collegesCount: 7,
    campusesLabel: 'GPREC, RGUKT & Partner Campuses'
  });

  useEffect(() => {
    async function fetchLiveStats() {
      try {
        const [usersRes, notesRes] = await Promise.all([
          supabase.from('users').select('college'),
          supabase.from('notes').select('*', { count: 'exact', head: true })
        ]);
        if (usersRes.data) {
          const rawColleges = usersRes.data.map((u) => (u.college || '').trim()).filter((c) => c && c.length > 2);
          const uniqueColleges = new Set(rawColleges);
          setLiveStats({
            usersCount: usersRes.data.length,
            notesCount: notesRes.count || 1195,
            collegesCount: Math.max(uniqueColleges.size, 5),
            campusesLabel: 'GPREC, RGUKT, AU & Partner Colleges'
          });
        }
      } catch (err) {
        console.error('Error fetching live stats:', err);
      }
    }
    fetchLiveStats();
  }, []);

  useEffect(() => {
    const handleHashCheck = () => {
      if (typeof window !== 'undefined' && window.location.hash) {
        const h = window.location.hash.toLowerCase();
        if (h === '#ambassador' || h === '#campus-ambassador' || h === '#apply-ambassador' || h === '#ca') {
          setShowAmbassadorModal(true);
        }
      }
    };
    window.addEventListener('hashchange', handleHashCheck);
    return () => window.removeEventListener('hashchange', handleHashCheck);
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const refCode = urlParams.get('ref') || urlParams.get('referral') || urlParams.get('ca');
        if (refCode) {
          localStorage.setItem('lumixora_referral_code', refCode.trim().toUpperCase());
          if (typeof onLoginClick === 'function') onLoginClick('student');
        }
      } catch {
        // ignore
      }
    }
  }, [onLoginClick]);

  const scrollToSection = (id) => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const sendMentorQuery = async (userMsg, historyBeforeSend) => {
    setIsMentorTyping(true);
    try {
      const conversationContext = historyBeforeSend
        .filter((m) => !m.isError)
        .slice(-6)
        .map((m) => ({
          role: m.sender === 'user' ? 'user' : 'assistant',
          content: m.text
        }));

      const reply = await callAICompletion({
        messages: [
          {
            role: 'system',
            content:
              'You are the Lumixora AI Career Mentor on lumixora.in. Answer the student\'s actual message naturally and directly in 2-3 concise sentences. Respond warmly to greetings, and give specific, practical advice on engineering placements, DSA, projects, resumes, and mock interviews.'
          },
          ...conversationContext,
          { role: 'user', content: userMsg }
        ],
        maxTokens: 280
      });
      const replyText = typeof reply === 'string' ? reply.trim() : (reply?.text || reply?.content || '').trim();
      if (!replyText) {
        throw new Error('Live AI Mentor service returned an empty response');
      }
      setMentorHistory((prev) => [
        ...prev,
        {
          sender: 'mentor',
          text: replyText
        }
      ]);
    } catch {
      setMentorHistory((prev) => [
        ...prev,
        {
          sender: 'mentor',
          isError: true,
          retryText: userMsg,
          text: 'Could not reach the live AI Career Mentor right now. Please try again.'
        }
      ]);
    } finally {
      setIsMentorTyping(false);
    }
  };

  const handleMentorSend = async (e) => {
    e?.preventDefault();
    if (!mentorInput.trim() || isMentorTyping) return;
    const userMsg = mentorInput.trim();
    setMentorInput('');
    const baseHistory = mentorHistory.filter((m) => !m.isError);
    setMentorHistory([...baseHistory, { sender: 'user', text: userMsg }]);
    await sendMentorQuery(userMsg, baseHistory);
  };

  const handleMentorRetry = async (retryText) => {
    if (!retryText || isMentorTyping) return;
    const cleaned = mentorHistory.filter((m) => !m.isError);
    setMentorHistory(cleaned);
    await sendMentorQuery(retryText, cleaned.slice(0, -1));
  };

  const triggerStudentAuth = () => {
    if (typeof onLoginClick === 'function') onLoginClick('student');
  };

  const triggerTeamAuth = () => {
    if (typeof onLoginClick === 'function') onLoginClick('team');
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#0B1B3B] font-['Plus_Jakarta_Sans','Inter',sans-serif] selection:bg-[#C89B3C]/20 selection:text-[#0B1B3B]">
      {/* NAVIGATION */}
      <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#0B1B3B]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => scrollToSection('hero')}
            className="flex items-center gap-2.5 shrink-0 cursor-pointer"
          >
            <img
              src="/lumixora_logo_3d.png"
              alt="Lumixora Logo"
              className="w-8 h-8 object-contain"
            />
            <span className="font-['Playfair_Display',Georgia,serif] text-xl font-bold tracking-tight text-[#0B1B3B]">
              LUMIXORA
            </span>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#0B1B3B]/80">
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenDropdown(openDropdown === 'platform' ? null : 'platform')}
                className="flex items-center gap-1 hover:text-[#0B1B3B] transition-colors cursor-pointer py-2"
              >
                Platform <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {openDropdown === 'platform' && (
                <div className="absolute top-full left-0 mt-1 w-56 bg-white border border-[#0B1B3B]/10 rounded-xl shadow-lg py-2 z-50">
                  <button
                    type="button"
                    onClick={() => scrollToSection('journey')}
                    className="w-full text-left px-4 py-2 text-sm hover:bg-[#FAF8F5] text-[#0B1B3B] cursor-pointer"
                  >
                    Five-Stage Journey
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('ecosystem')}
                    className="w-full text-left px-4 py-2 text-sm hover:bg-[#FAF8F5] text-[#0B1B3B] cursor-pointer"
                  >
                    Complete Ecosystem
                  </button>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenDropdown(openDropdown === 'experiences' ? null : 'experiences')}
                className="flex items-center gap-1 hover:text-[#0B1B3B] transition-colors cursor-pointer py-2"
              >
                Experiences <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {openDropdown === 'experiences' && (
                <div className="absolute top-full left-0 mt-1 w-56 bg-white border border-[#0B1B3B]/10 rounded-xl shadow-lg py-2 z-50">
                  <button
                    type="button"
                    onClick={() => scrollToSection('experiences')}
                    className="w-full text-left px-4 py-2 text-sm hover:bg-[#FAF8F5] text-[#0B1B3B] cursor-pointer"
                  >
                    Career Twin & CodeCinema
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('experiences')}
                    className="w-full text-left px-4 py-2 text-sm hover:bg-[#FAF8F5] text-[#0B1B3B] cursor-pointer"
                  >
                    AI Mentor & Placement Commander
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedAudience('students');
                scrollToSection('trust');
              }}
              className="hover:text-[#0B1B3B] transition-colors cursor-pointer"
            >
              For Students
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedAudience('colleges');
                scrollToSection('trust');
              }}
              className="hover:text-[#0B1B3B] transition-colors cursor-pointer"
            >
              For Colleges
            </button>
            <button
              type="button"
              onClick={() => setShowTeamPortal(true)}
              className="hover:text-[#0B1B3B] transition-colors cursor-pointer"
            >
              About Us
            </button>
          </nav>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onLoginClick?.('intern')}
              className="px-3.5 py-2 rounded-lg border border-[#C89B3C]/50 text-xs font-semibold text-[#0B1B3B] hover:bg-[#C89B3C]/10 transition-colors cursor-pointer"
            >
              Intern Login
            </button>
            <button
              type="button"
              onClick={triggerStudentAuth}
              className="px-4 py-2 text-sm font-semibold text-[#0B1B3B] hover:text-[#2D5BFF] transition-colors cursor-pointer"
            >
              Login
            </button>
            <button
              type="button"
              onClick={triggerStudentAuth}
              className="px-5 py-2.5 rounded-lg bg-[#0B1B3B] text-white text-sm font-semibold hover:bg-[#132B5C] transition-colors cursor-pointer"
            >
              Get Started
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-2 rounded-lg border border-[#0B1B3B]/15 text-[#0B1B3B] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-[#0B1B3B]/10 px-4 py-4 space-y-3">
            <button type="button" onClick={() => scrollToSection('journey')} className="block w-full text-left py-2 text-sm font-medium text-[#0B1B3B]">
              Platform & Journey
            </button>
            <button type="button" onClick={() => scrollToSection('experiences')} className="block w-full text-left py-2 text-sm font-medium text-[#0B1B3B]">
              Signature Experiences
            </button>
            <button type="button" onClick={() => { setSelectedAudience('students'); scrollToSection('trust'); }} className="block w-full text-left py-2 text-sm font-medium text-[#0B1B3B]">
              For Students
            </button>
            <button type="button" onClick={() => { setSelectedAudience('colleges'); scrollToSection('trust'); }} className="block w-full text-left py-2 text-sm font-medium text-[#0B1B3B]">
              For Colleges
            </button>
            <button type="button" onClick={() => { setMobileMenuOpen(false); setShowTeamPortal(true); }} className="block w-full text-left py-2 text-sm font-medium text-[#0B1B3B]">
              About Us
            </button>
            <div className="pt-2 border-t border-[#0B1B3B]/10 flex flex-wrap gap-2">
              <button type="button" onClick={() => onLoginClick?.('intern')} className="flex-1 py-2.5 rounded-lg border border-[#C89B3C]/50 text-xs font-semibold text-[#0B1B3B]">
                Intern Login
              </button>
              <button type="button" onClick={triggerStudentAuth} className="flex-1 py-2.5 rounded-lg border border-[#0B1B3B]/20 text-sm font-semibold text-[#0B1B3B]">
                Login
              </button>
              <button type="button" onClick={triggerStudentAuth} className="flex-1 py-2.5 rounded-lg bg-[#0B1B3B] text-white text-sm font-semibold">
                Get Started
              </button>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* SECTION 01 — HERO */}
        <section id="hero" className="py-16 lg:py-24 border-b border-[#0B1B3B]/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7 space-y-7">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#C89B3C]/40 text-xs font-semibold tracking-wide uppercase text-[#0B1B3B]">
                  <span className="w-2 h-2 rounded-full bg-[#C89B3C]" />
                  Autonomous Student Ecosystem
                </div>

                <h1 className="font-['Playfair_Display',Georgia,serif] text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.1] tracking-tight text-[#0B1B3B]">
                  Don&apos;t Just Learn Skills.
                  <br />
                  <span className="text-[#2D5BFF]">Become the Talent</span> Companies Are Looking For.
                </h1>

                <p className="text-lg sm:text-xl text-[#475569] max-w-2xl leading-relaxed">
                  Lumixora brings learning, skill development, real-world projects and placement preparation into one intelligent student ecosystem.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={triggerStudentAuth}
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-[#0B1B3B] text-white text-sm font-semibold hover:bg-[#132B5C] transition-colors cursor-pointer"
                  >
                    Start Your Journey
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('journey')}
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-white border border-[#0B1B3B]/20 text-[#0B1B3B] text-sm font-semibold hover:border-[#0B1B3B]/50 transition-colors cursor-pointer"
                  >
                    Explore Platform
                  </button>
                </div>

                {/* Compact, credible platform statistics */}
                <div className="pt-6 border-t border-[#0B1B3B]/10 grid grid-cols-3 gap-6 max-w-xl">
                  <div>
                    <div className="font-['Playfair_Display',Georgia,serif] text-2xl sm:text-3xl font-bold text-[#0B1B3B]">
                      {liveStats.usersCount}+
                    </div>
                    <div className="text-xs text-[#64748B] font-medium mt-0.5">Active Students</div>
                  </div>
                  <div>
                    <div className="font-['Playfair_Display',Georgia,serif] text-2xl sm:text-3xl font-bold text-[#0B1B3B]">
                      {liveStats.notesCount}+
                    </div>
                    <div className="text-xs text-[#64748B] font-medium mt-0.5">Curated Notes & Labs</div>
                  </div>
                  <div>
                    <div className="font-['Playfair_Display',Georgia,serif] text-2xl sm:text-3xl font-bold text-[#0B1B3B]">
                      {liveStats.collegesCount}+
                    </div>
                    <div className="text-xs text-[#64748B] font-medium mt-0.5">Partner Campuses</div>
                  </div>
                </div>
              </div>

              {/* Campus-Verified Readiness Card */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-[#0B1B3B]/10 bg-white shadow-xl p-6 sm:p-8 space-y-6">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#C89B3C]">
                      Campus-Verified Readiness
                    </p>
                    <h2 className="font-['Playfair_Display',Georgia,serif] text-2xl font-bold text-[#0B1B3B] mt-1">
                      From Classroom to Career
                    </h2>
                    <p className="text-sm text-[#475569] mt-2 leading-relaxed">
                      {liveStats.campusesLabel}
                    </p>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-[#0B1B3B]/10">
                    {[
                      { stage: '01 · Learn', detail: 'Structured notes, AI Solver & Boloclass' },
                      { stage: '02 · Build', detail: 'Real-world projects & CodeCinema' },
                      { stage: '03 · Prepare', detail: 'Placement Commander & AI Mock Interviews' }
                    ].map((row) => (
                      <div key={row.stage} className="p-3 rounded-xl bg-[#FAF8F5] border border-[#0B1B3B]/10">
                        <div className="text-xs font-bold text-[#0B1B3B]">{row.stage}</div>
                        <div className="text-xs text-[#64748B] mt-0.5">{row.detail}</div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowDiagnosticModal(true)}
                    className="w-full py-3 rounded-lg bg-[#0B1B3B] text-white text-xs font-semibold hover:bg-[#132B5C] transition-colors cursor-pointer"
                  >
                    Check Your Placement Readiness →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 02 — THE LUMIXORA JOURNEY */}
        <section id="journey" className="py-20 bg-white border-b border-[#0B1B3B]/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mb-12">
              <p className="text-xs font-bold uppercase tracking-widest text-[#C89B3C] mb-3">
                The Lumixora Journey
              </p>
              <h2 className="font-['Playfair_Display',Georgia,serif] text-3xl sm:text-4xl font-bold text-[#0B1B3B]">
                One Journey. Five Powerful Stages.
              </h2>
            </div>

            {/* Connected 5-stage horizontal pathway */}
            <div className="relative">
              <div className="hidden lg:block absolute top-8 left-10 right-10 h-px bg-[#0B1B3B]/15" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 relative">
                {JOURNEY_STAGES.map((stage) => {
                  const Icon = stage.icon;
                  const isActive = stage.id === activeStageId;
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      onClick={() => setActiveStageId(stage.id)}
                      className={`text-left p-5 rounded-xl border transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#0B1B3B] text-white border-[#0B1B3B] shadow-md'
                          : 'bg-[#FAF8F5] text-[#0B1B3B] border-[#0B1B3B]/10 hover:border-[#C89B3C]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <span
                          className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                            isActive ? 'bg-[#C89B3C] text-[#0B1B3B]' : 'bg-white text-[#0B1B3B] border border-[#0B1B3B]/10'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className={`text-xs font-bold ${isActive ? 'text-[#C89B3C]' : 'text-[#64748B]'}`}>
                          {stage.number}
                        </span>
                      </div>
                      <div className="text-sm font-bold tracking-wide">{stage.title}</div>
                      <div className={`text-xs mt-1 ${isActive ? 'text-white/80' : 'text-[#475569]'}`}>
                        {stage.subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Stage Detail Panel */}
            <div className="mt-8 p-6 sm:p-8 rounded-2xl bg-[#FAF8F5] border border-[#0B1B3B]/10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-3">
                <div className="text-xs font-bold uppercase tracking-widest text-[#C89B3C]">
                  Stage {activeStage.number} — {activeStage.title}
                </div>
                <h3 className="font-['Playfair_Display',Georgia,serif] text-2xl font-bold text-[#0B1B3B]">
                  {activeStage.subtitle}
                </h3>
                <p className="text-[#475569] leading-relaxed">{activeStage.description}</p>
              </div>
              <div className="lg:col-span-5 space-y-3">
                <ul className="space-y-2">
                  {activeStage.highlights.map((item) => (
                    <li key={item} className="flex items-center gap-2.5 text-sm font-medium text-[#0B1B3B]">
                      <CheckCircle2 className="w-4 h-4 text-[#C89B3C] shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={triggerStudentAuth}
                  className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2D5BFF] hover:underline cursor-pointer"
                >
                  {activeStage.ctaLabel} <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 03 — SIGNATURE EXPERIENCES */}
        <section id="experiences" className="py-20 border-b border-[#0B1B3B]/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mb-12">
              <p className="text-xs font-bold uppercase tracking-widest text-[#C89B3C] mb-3">
                Signature Experiences
              </p>
              <h2 className="font-['Playfair_Display',Georgia,serif] text-3xl sm:text-4xl font-bold text-[#0B1B3B]">
                Meet the Intelligence Behind Lumixora.
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* 1. Career Twin */}
              <article className="bg-white rounded-2xl border border-[#0B1B3B]/10 overflow-hidden flex flex-col">
                <div className="p-6 sm:p-8 space-y-4 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#2D5BFF]">01 / Career Twin</span>
                    <Compass className="w-5 h-5 text-[#C89B3C]" />
                  </div>
                  <h3 className="font-['Playfair_Display',Georgia,serif] text-2xl font-bold text-[#0B1B3B]">
                    Career Twin
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    AI-powered career-readiness insights that benchmark your problem-solving, projects, and interview readiness in real time.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {['Problem Solving', 'System Design', 'Projects'].map((comp) => (
                      <button
                        key={comp}
                        type="button"
                        onClick={() => setActiveCompetency(comp)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                          activeCompetency === comp
                            ? 'bg-[#0B1B3B] text-white'
                            : 'bg-[#FAF8F5] text-[#475569] border border-[#0B1B3B]/10'
                        }`}
                      >
                        {comp}
                      </button>
                    ))}
                  </div>
                  <div className="rounded-xl border border-[#0B1B3B]/10 bg-[#0B1B3B] text-white p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-[11px] uppercase tracking-wider text-[#C89B3C] font-bold">
                          Career Twin · {activeCompetency}
                        </div>
                        <div className="text-lg font-bold mt-0.5">
                          {activeCompetency === 'Problem Solving' && '78% Placement Readiness'}
                          {activeCompetency === 'System Design' && '84% Architecture Readiness'}
                          {activeCompetency === 'Projects' && '91% Portfolio Evidence'}
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-md bg-white/10 text-xs font-semibold text-[#C89B3C]">
                        Live Twin
                      </span>
                    </div>
                    <div className="space-y-2 text-xs">
                      {[
                        { label: 'Technical Skills', pct: activeCompetency === 'Problem Solving' ? 92 : activeCompetency === 'System Design' ? 88 : 94 },
                        { label: 'Communication', pct: 85 },
                        { label: 'Aptitude & Logic', pct: activeCompetency === 'Problem Solving' ? 80 : 84 }
                      ].map((bar) => (
                        <div key={bar.label} className="space-y-1">
                          <div className="flex justify-between text-white/80">
                            <span>{bar.label}</span>
                            <span className="font-semibold text-white">{bar.pct}%</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                            <div className="h-full rounded-full bg-[#C89B3C]" style={{ width: `${bar.pct}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="px-6 sm:px-8 py-4 bg-[#FAF8F5] border-t border-[#0B1B3B]/10">
                  <button
                    type="button"
                    onClick={triggerStudentAuth}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1B3B] hover:text-[#2D5BFF] cursor-pointer"
                  >
                    Explore Career Twin <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>

              {/* 2. CodeCinema */}
              <article className="bg-white rounded-2xl border border-[#0B1B3B]/10 overflow-hidden flex flex-col">
                <div className="p-6 sm:p-8 space-y-4 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#2D5BFF]">02 / CodeCinema</span>
                    <Film className="w-5 h-5 text-[#C89B3C]" />
                  </div>
                  <h3 className="font-['Playfair_Display',Georgia,serif] text-2xl font-bold text-[#0B1B3B]">
                    CodeCinema
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    Transform complex source code into visual architectures so students understand data flow, modules, and system boundaries.
                  </p>
                  <div className="rounded-xl border border-[#0B1B3B]/10 bg-[#0B1B3B] text-white p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#C89B3C]">
                        CodeCinema · Architecture Engine
                      </span>
                      <span className="px-2 py-0.5 rounded bg-white/10 text-[10px] font-semibold text-white/90">
                        Visual Flow
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center text-xs">
                      <div className="p-2.5 rounded-lg bg-white/5 border border-white/10">
                        <div className="font-bold text-white">1. Parse</div>
                        <div className="text-[11px] text-white/70 mt-0.5">Source Code</div>
                      </div>
                      <div className="p-2.5 rounded-lg bg-white/5 border border-white/10">
                        <div className="font-bold text-[#C89B3C]">2. Map</div>
                        <div className="text-[11px] text-white/70 mt-0.5">Data &amp; Modules</div>
                      </div>
                      <div className="p-2.5 rounded-lg bg-white/5 border border-white/10">
                        <div className="font-bold text-white">3. Play</div>
                        <div className="text-[11px] text-white/70 mt-0.5">Step-by-Step</div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="px-6 sm:px-8 py-4 bg-[#FAF8F5] border-t border-[#0B1B3B]/10">
                  <button
                    type="button"
                    onClick={triggerStudentAuth}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1B3B] hover:text-[#2D5BFF] cursor-pointer"
                  >
                    Explore CodeCinema <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>

              {/* 3. AI Career Mentor */}
              <article className="bg-white rounded-2xl border border-[#0B1B3B]/10 overflow-hidden flex flex-col">
                <div className="p-6 sm:p-8 space-y-4 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#2D5BFF]">03 / AI Career Mentor</span>
                    <Brain className="w-5 h-5 text-[#C89B3C]" />
                  </div>
                  <h3 className="font-['Playfair_Display',Georgia,serif] text-2xl font-bold text-[#0B1B3B]">
                    AI Career Mentor
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    Personalized academic and career guidance available 24/7 — from debugging assignments to planning placement sprints.
                  </p>

                  <div className="rounded-xl border border-[#0B1B3B]/10 bg-[#FAF8F5] p-3.5 space-y-3">
                    <div
                      ref={mentorScrollRef}
                      style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(11, 27, 59, 0.2) transparent' }}
                      className="h-44 overflow-y-auto pr-1 space-y-2.5 text-xs [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-[#0B1B3B]/20 [&::-webkit-scrollbar-thumb]:rounded-full"
                    >
                      {mentorHistory.map((msg, idx) => (
                        <div
                          key={idx}
                          className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`w-fit max-w-[85%] px-3 py-2 rounded-xl leading-relaxed break-words ${
                              msg.sender === 'user'
                                ? 'bg-[#0B1B3B] text-white rounded-br-sm'
                                : msg.isError
                                  ? 'bg-rose-50 text-rose-800 border border-rose-200 rounded-bl-sm'
                                  : 'bg-white text-[#0B1B3B] border border-[#0B1B3B]/10 rounded-bl-sm shadow-xs'
                            }`}
                          >
                            <p>{msg.text}</p>
                            {msg.isError && msg.retryText && (
                              <button
                                type="button"
                                onClick={() => handleMentorRetry(msg.retryText)}
                                className="mt-1.5 inline-flex items-center gap-1 font-semibold text-rose-700 hover:underline cursor-pointer"
                              >
                                Retry
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                      {isMentorTyping && (
                        <div className="flex justify-start">
                          <div className="w-fit px-3 py-1.5 rounded-xl rounded-bl-sm bg-white border border-[#0B1B3B]/10 text-[11px] text-[#64748B] italic">
                            Mentor is thinking...
                          </div>
                        </div>
                      )}
                    </div>
                    <form onSubmit={handleMentorSend} className="flex gap-2">
                      <input
                        type="text"
                        value={mentorInput}
                        onChange={(e) => setMentorInput(e.target.value)}
                        placeholder="Ask about placements, DSA, or projects..."
                        className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-white border border-[#0B1B3B]/15 text-xs text-[#0B1B3B] focus:outline-none focus:border-[#2D5BFF]"
                      />
                      <button
                        type="submit"
                        disabled={!mentorInput.trim() || isMentorTyping}
                        aria-label="Send message to AI Mentor"
                        className="px-3 py-2 rounded-lg bg-[#0B1B3B] text-white hover:bg-[#132B5C] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shrink-0"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  </div>
                </div>
                <div className="px-6 sm:px-8 py-4 bg-[#FAF8F5] border-t border-[#0B1B3B]/10">
                  <button
                    type="button"
                    onClick={triggerStudentAuth}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1B3B] hover:text-[#2D5BFF] cursor-pointer"
                  >
                    Explore AI Career Mentor <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>

              {/* 4. Placement Commander */}
              <article className="bg-white rounded-2xl border border-[#0B1B3B]/10 overflow-hidden flex flex-col">
                <div className="p-6 sm:p-8 space-y-4 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#2D5BFF]">04 / Placement Commander</span>
                    <Target className="w-5 h-5 text-[#C89B3C]" />
                  </div>
                  <h3 className="font-['Playfair_Display',Georgia,serif] text-2xl font-bold text-[#0B1B3B]">
                    Placement Commander
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    Intelligent placement preparation combining company-specific papers, aptitude sprints, AI mock interviews, and resume scoring.
                  </p>
                  <div className="rounded-xl border border-[#0B1B3B]/10 bg-[#FAF8F5] p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs font-semibold text-[#0B1B3B]">
                      <span>Placement Readiness Breakdown</span>
                      <span className="text-[#C89B3C] font-bold">Target: Tier-1 Tech</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      {[
                        { label: 'Aptitude Sprints', value: '92% Accuracy' },
                        { label: 'AI Mock Interviews', value: '8.6 / 10 Score' },
                        { label: 'Resume Intelligence', value: 'ATS Verified' },
                        { label: 'Company Papers', value: '24+ Drives' }
                      ].map((metric) => (
                        <div key={metric.label} className="p-3 rounded-lg bg-white border border-[#0B1B3B]/10">
                          <div className="text-[11px] text-[#64748B] font-medium">{metric.label}</div>
                          <div className="text-xs font-bold text-[#0B1B3B] mt-0.5">{metric.value}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="px-6 sm:px-8 py-4 bg-[#FAF8F5] border-t border-[#0B1B3B]/10 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setShowDiagnosticModal(true)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1B3B] hover:text-[#2D5BFF] cursor-pointer"
                  >
                    Explore Placement Commander <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* SECTION 04 — COMPLETE ECOSYSTEM */}
        <section id="ecosystem" className="py-20 bg-white border-b border-[#0B1B3B]/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mb-12">
              <p className="text-xs font-bold uppercase tracking-widest text-[#C89B3C] mb-3">
                Complete Ecosystem
              </p>
              <h2 className="font-['Playfair_Display',Georgia,serif] text-3xl sm:text-4xl font-bold text-[#0B1B3B]">
                Everything Students Need. One Connected Platform.
              </h2>
            </div>

            {/* 5 Connected Modules */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {ECOSYSTEM_MODULES.map((mod) => (
                <div
                  key={mod.id}
                  className={`p-5 rounded-xl border ${mod.accent} transition-colors`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold tracking-wide text-[#0B1B3B]">{mod.name}</h3>
                    <span className="text-xs font-semibold text-[#2D5BFF]">{mod.tagline}</span>
                  </div>
                  <p className="text-xs text-[#475569] mt-2 leading-relaxed">{mod.description}</p>
                </div>
              ))}
            </div>

            {/* Supporting Features Grouped Intelligently */}
            <div className="mt-10 p-6 rounded-2xl bg-[#FAF8F5] border border-[#0B1B3B]/10">
              <div className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-4">
                Integrated Capabilities Across the Ecosystem
              </div>
              <div className="flex flex-wrap gap-2.5">
                {SUPPORTING_FEATURES.map((feat) => (
                  <span
                    key={feat}
                    className="px-3.5 py-1.5 rounded-lg bg-white border border-[#0B1B3B]/10 text-xs font-semibold text-[#0B1B3B]"
                  >
                    {feat}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 05 — TRUST, COMMUNITY AND MISSION */}
        <section id="trust" className="py-20 border-b border-[#0B1B3B]/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-widest text-[#C89B3C] mb-3">
                  Trust, Community & Mission
                </p>
                <h2 className="font-['Playfair_Display',Georgia,serif] text-3xl sm:text-4xl font-bold text-[#0B1B3B]">
                  Built Around Real Progress. Designed for Real Opportunities.
                </h2>
              </div>

              {/* Audience Perspectives */}
              <div className="inline-flex p-1 rounded-xl bg-white border border-[#0B1B3B]/10 self-start">
                {[
                  { id: 'students', label: 'For Students' },
                  { id: 'colleges', label: 'For Colleges' },
                  { id: 'employers', label: 'For Employers' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedAudience(tab.id)}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      selectedAudience === tab.id
                        ? 'bg-[#0B1B3B] text-white'
                        : 'text-[#475569] hover:text-[#0B1B3B]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* Mission & Founder Story */}
              <div className="lg:col-span-6 bg-white rounded-2xl border border-[#0B1B3B]/10 p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <img
                      src="/founder_sowban.png"
                      alt="Shaik Sowban — Founder & CEO of Lumixora"
                      className="w-16 h-16 rounded-full object-cover border-2 border-[#C89B3C]"
                    />
                    <div>
                      <h3 className="font-['Playfair_Display',Georgia,serif] text-xl font-bold text-[#0B1B3B]">
                        Shaik Sowban
                      </h3>
                      <p className="text-xs font-semibold text-[#64748B]">Founder & CEO, Lumixora (VYOMRA)</p>
                    </div>
                  </div>

                  {selectedAudience === 'students' && (
                    <p className="text-sm text-[#475569] leading-relaxed">
                      &ldquo;Students don&apos;t lack talent — they lack a connected system that turns daily classroom learning into verified projects and placement confidence. Lumixora bridges that gap.&rdquo;
                    </p>
                  )}
                  {selectedAudience === 'colleges' && (
                    <p className="text-sm text-[#475569] leading-relaxed">
                      &ldquo;For institutions and TPO cells, Lumixora provides structured curriculum support, real-time placement readiness telemetry, and campus-wide assessment infrastructure.&rdquo;
                    </p>
                  )}
                  {selectedAudience === 'employers' && (
                    <p className="text-sm text-[#475569] leading-relaxed">
                      &ldquo;For hiring teams, Lumixora replaces unverified resumes with Career Twin readiness scores, real project repositories, and benchmarked problem-solving evidence.&rdquo;
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t border-[#0B1B3B]/10 flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => setShowAmbassadorModal(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#FAF8F5] border border-[#C89B3C]/50 text-xs font-bold text-[#0B1B3B] hover:bg-[#C89B3C]/10 transition-colors cursor-pointer"
                  >
                    <Users className="w-4 h-4 text-[#C89B3C]" />
                    Join Campus Ambassador Programme
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowTeamPortal(true)}
                    className="text-xs font-semibold text-[#2D5BFF] hover:underline cursor-pointer"
                  >
                    Meet Our Team →
                  </button>
                </div>
              </div>

              {/* Verified Partner Campuses */}
              <div className="lg:col-span-6 bg-white rounded-2xl border border-[#0B1B3B]/10 overflow-hidden flex flex-col">
                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-5">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-3">
                      Student Community Across Campuses ({liveStats.usersCount}+ Students · {liveStats.notesCount}+ Resources)
                    </div>
                    <div className="flex flex-wrap items-center gap-5">
                      <img src="/gprec_logo.png" alt="GPREC" className="h-9 object-contain" />
                      <img src="/rgukt_logo.png" alt="RGUKT" className="h-9 object-contain" />
                      <img src="/vitap_logo.png" alt="VIT-AP" className="h-9 object-contain" />
                      <img src="/svce_logo.png" alt="SVCE" className="h-9 object-contain" />
                      <img src="/annamacharya_logo.png" alt="Annamacharya" className="h-9 object-contain" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 06 — FINAL CALL TO ACTION */}
        <section className="py-20 bg-[#0B1B3B] text-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
            <h2 className="font-['Playfair_Display',Georgia,serif] text-3xl sm:text-5xl font-bold leading-tight">
              Your Future Won&apos;t Build Itself.
            </h2>
            <p className="text-base sm:text-lg text-white/80 max-w-2xl mx-auto">
              Start building the skills, evidence and confidence that move your career forward.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <button
                type="button"
                onClick={triggerStudentAuth}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-[#C89B3C] text-[#0B1B3B] text-sm font-bold hover:bg-[#D4AF37] transition-colors cursor-pointer"
              >
                Get Started Now
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={triggerTeamAuth}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg border border-white/25 text-white text-sm font-semibold hover:bg-white/10 transition-colors cursor-pointer"
              >
                For Institutions &amp; Colleges
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-[#07132B] text-white/80 border-t border-white/10 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-white/10">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <img src="/lumixora_logo_3d.png" alt="Lumixora" className="w-7 h-7 object-contain" />
                <span className="font-['Playfair_Display',Georgia,serif] text-lg font-bold text-white">
                  LUMIXORA
                </span>
              </div>
              <p className="text-xs text-white/60 leading-relaxed">
                Autonomous Student Ecosystem by VYOMRA — connecting learning, projects, and placements.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#C89B3C] mb-3">Platform</h4>
              <ul className="space-y-2 text-xs">
                <li><button type="button" onClick={() => scrollToSection('journey')} className="hover:text-white cursor-pointer">Five-Stage Journey</button></li>
                <li><button type="button" onClick={() => scrollToSection('experiences')} className="hover:text-white cursor-pointer">Signature Experiences</button></li>
                <li><button type="button" onClick={() => scrollToSection('ecosystem')} className="hover:text-white cursor-pointer">Complete Ecosystem</button></li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#C89B3C] mb-3">Company</h4>
              <ul className="space-y-2 text-xs">
                <li><button type="button" onClick={() => setShowTeamPortal(true)} className="hover:text-white cursor-pointer">About Us</button></li>
                <li><button type="button" onClick={() => setShowAmbassadorModal(true)} className="hover:text-white cursor-pointer">Careers &amp; Ambassadors</button></li>
                <li><a href="/privacy.html" className="hover:text-white">Privacy Policy</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#C89B3C] mb-3">Connect</h4>
              <ul className="space-y-2 text-xs">
                <li><a href="mailto:contact@lumixora.in" className="hover:text-white">contact@lumixora.in</a></li>
                <li><button type="button" onClick={triggerStudentAuth} className="hover:text-white cursor-pointer">Student Login</button></li>
                <li><button type="button" onClick={triggerTeamAuth} className="hover:text-white cursor-pointer">Institution / Team Login</button></li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
            <span>© {new Date().getFullYear()} Lumixora by VYOMRA. All rights reserved.</span>
            <span>Built for engineering students &amp; institutions.</span>
          </div>
        </div>
      </footer>

      {/* Preserved Modals */}
      {showAmbassadorModal && (
        <CampusAmbassadorModal onClose={() => setShowAmbassadorModal(false)} />
      )}
      {showTeamPortal && (
        <OurTeamPortal onClose={() => setShowTeamPortal(false)} />
      )}
      {showDiagnosticModal && (
        <PlacementGapDiagnosticModal
          isOpen={showDiagnosticModal}
          onClose={() => setShowDiagnosticModal(false)}
          onStartJourney={triggerStudentAuth}
        />
      )}
    </div>
  );
}
