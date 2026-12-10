import Realistic3DLogo from './components/Realistic3DLogo';
import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Capacitor } from '@capacitor/core';
import MainLayout from './layouts/MainLayout';
import StudentOsShell from './components/studentOs/StudentOsShell';
import Dashboard from './pages/Dashboard';
const StudentOsHome = lazy(() => import('./pages/StudentOsHome'));
const StudentOsHubs = lazy(() => import('./pages/StudentOsHubs'));
const AllPortalsView = lazy(() => import('./pages/AllPortalsView'));
const DoubtSolving = lazy(() => import('./pages/DoubtSolving'));
const NotesPlatform = lazy(() => import('./pages/NotesPlatform'));
const TaskManager = lazy(() => import('./pages/TaskManager'));
const AuthPortal = lazy(() => import('./pages/AuthPortal'));
const LandingPage = lazy(() => import('./pages/LandingPage'));
const LearningHub = lazyWithRetry(() => import('./pages/LearningHub'));
const ContributeNotes = lazy(() => import('./pages/ContributeNotes'));
const ContactUs = lazy(() => import('./pages/ContactUs'));
import { DataProvider } from './context/DataContext';
import { ToastProvider } from './context/ToastContext';
import { GamificationProvider } from './context/GamificationContext';
import { ThemeProvider } from './context/ThemeContext';
const CodingPractice = lazy(() => import('./pages/CodingPractice'));
const CodeEditorPage = lazy(() => import('./pages/CodeEditorPage'));
const PersonalMentor = lazy(() => import('./pages/PersonalMentor'));
import { isValidInstitutionalEmail, isGprecScholar, hasPaidCollegeFee, isAnjum, isExemptFromPayment, KNOWN_PAID_EMAILS, isTeammateEmail, isTeammateUser } from './data/collegesData';
import CollegeAccessFeeModal from './components/CollegeAccessFeeModal';
import { signOut, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from './config/firebase';
import { supabase } from './config/supabase';
import { checkAppUpdate, isVersionOutdated, CURRENT_VERSION } from './services/updateService';
import { Lock, RefreshCw, LogOut, ShieldCheck, AlertTriangle, ArrowLeft } from 'lucide-react';
import { checkUserAccessStatus, cleanScholarName, isFounderEmail } from './utils/authSecurity';
import { claimSingleActiveSession, releaseSingleActiveSession, subscribeSingleActiveSession } from './services/singleSessionService';
import { cloudSync } from './services/cloudSyncService';
const ReportBug = lazy(() => import('./pages/ReportBug'));
const FounderPortal = lazy(() => import('./pages/FounderPortal'));
import FounderLoginModal from './components/FounderLoginModal';
import { recordSessionHeartbeat, recordUserLogin } from './services/userActivityLogService';
const TestPortal = lazy(() => import('./pages/TestPortal'));
const AttendancePortal = lazy(() => import('./pages/AttendancePortal'));
const StudentOffersPortal = lazy(() => import('./pages/StudentOffersPortal'));
const Marketplace = lazy(() => import('./pages/Marketplace'));
const CareerRoadmap = lazy(() => import('./pages/CareerRoadmap'));
import { lazyWithRetry } from './utils/lazyWithRetry';
const SimulationPortal = lazy(() => import('./pages/SimulationPortal'));
const AiPlacementCommander = lazyWithRetry(() => import('./pages/AiPlacementCommander'));
const LumixoraPlacementCommander = lazy(() => import('./pages/LumixoraPlacementCommander'));
const LumixoraTechPulse = lazy(() => import('./pages/LumixoraTechPulse'));
const ClubsPortal = lazy(() => import('./pages/ClubsPortal'));
const FacultyPortal = lazyWithRetry(() => import('./pages/FacultyPortal'));
const HackathonPortal = lazy(() => import('./pages/HackathonPortal'));
const GrievancePortal = lazy(() => import('./pages/GrievancePortal'));
const ProjectShowcase = lazy(() => import('./pages/ProjectShowcase'));
const ResumeCreator = lazy(() => import('./pages/ResumeCreator'));
const TeamWorkspacePortal = lazy(() => import('./pages/TeamWorkspacePortal'));
const OurTeamPortal = lazy(() => import('./pages/OurTeamPortal'));
const AlumniReferralBridge = lazy(() => import('./pages/AlumniReferralBridge'));
const PreviousPapersPortal = lazy(() => import('./pages/PreviousPapersPortal'));
const CodeCinema = lazy(() => import('./pages/CodeCinema'));
const CompanyPlacementPapers = lazy(() => import('./pages/CompanyPlacementPapers'));
const AptitudeArena = lazy(() => import('./components/AptitudeArena'));
import PlatformTourModal from './components/PlatformTourModal';
import CinematicIntro from './components/CinematicIntro';
import TomAndJerryIntro from './components/TomAndJerryIntro';
import CursorGlow from './components/CursorGlow';
const AiMockInterviewRoom = lazy(() => import('./pages/AiMockInterviewRoom'));
const ProofOfSkillCertificates = lazy(() => import('./pages/ProofOfSkillCertificates'));
const PublicCertificateVerification = lazy(() => import('./pages/PublicCertificateVerification'));
const CoursesPortal = lazy(() => import('./pages/CoursesPortal'));
const BoloClassPortal = lazy(() => import('./pages/BoloClassPortal'));
// EduPulsePortal removed
// RelayPortal removed
const InternshipPortal = lazy(() => import('./pages/InternshipPortal'));
const InternWorkspacePortal = lazy(() => import('./pages/InternWorkspacePortal'));
const LumixoraInternPortal = lazy(() => import('./pages/LumixoraInternPortal'));
// ProjectVerse removed
import StudentOnboardingModal from './components/StudentOnboardingModal';
import CursorCompanionModal from './components/CursorCompanionModal';
const SpeakVersePortal = lazy(() => import('./pages/SpeakVersePortal'));
const TechPulsePortal = lazyWithRetry(() => import('./pages/TechPulsePortal'));
const GprecPlacementLanding = lazyWithRetry(() => import('./components/GprecPlacementLanding'));
import GprecPlacementLoginModal from './components/GprecPlacementLoginModal';
const GprecTpoPortal = lazyWithRetry(() => import('./pages/GprecTpoPortal'));
const StudentPlacementDatabase = lazyWithRetry(() => import('./pages/StudentPlacementDatabase'));
import { isGprecPlacementSubdomain, isTpoSubdomain, isGprecOnlySubdomain, GPREC_PLACEMENT_PORTALS, isAllowedGprecPlacementTab } from './utils/placementSubdomain';
import { isCampusSubdomain } from './utils/campusSubdomain';
import { getStoredCampusProfile, logoutCampusScholar } from './services/campusAuthService';
const TpoPortalLanding = lazyWithRetry(() => import('./pages/TpoPortalLanding'));
const CampusPlacementLanding = lazyWithRetry(() => import('./components/CampusPlacementLanding'));
import CampusPlacementLoginModal from './components/CampusPlacementLoginModal';
const CampusPlacementCommander = lazyWithRetry(() => import('./pages/CampusPlacementCommander'));
const LumixoraStudentOsPortal = lazy(() => import('./pages/LumixoraStudentOsPortal'));
const LumixoraCompassMissionControl = lazy(() => import('./components/compass/LumixoraCompassMissionControl'));
const FoundationverseAcademy = lazy(() => import('./components/compass/FoundationverseAcademy'));
const SkillGenomeGraph = lazy(() => import('./components/compass/SkillGenomeGraph'));
import LumixoraCompassOnboarding from './components/compass/LumixoraCompassOnboarding';


// Instant silent Suspense Fallback (Zero loading screen, instant render)
function PortalFallback() {
  return null;
}

function App() {
  const isGprecSubdomain = isGprecPlacementSubdomain();
  const [showIntro, setShowIntro] = useState(false);
  const [showTomAndJerryIntro, setShowTomAndJerryIntro] = useState(false);
  const [showCompanionModal, setShowCompanionModal] = useState(false);
  const [activeTab, setActiveTab] = useState(() => {
    if (typeof window !== 'undefined') {
      const pathname = window.location.pathname.toLowerCase();
      if (pathname === '/verify' || pathname.startsWith('/verify/')) return 'verify';
      if (isTpoSubdomain()) {
        if (window.location.hash) {
          const hash = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase().split('/')[0];
          if (['tpo-dashboard', 'student-database', 'student-placement-db', 'placement-database', 'faculty-portal', 'contact', 'report-bug'].includes(hash)) return hash;
        }
        return 'tpo-dashboard';
      }
      if (isCampusSubdomain()) {
        if (window.location.hash) {
          const hash = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase().split('/')[0];
          if (hash) return hash;
        }
        return 'campus-commander';
      }
      if (isGprecPlacementSubdomain()) {
        if (window.location.hash) {
          const hash = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase().split('/')[0];
          if (hash === 'tpo-dashboard' || hash.startsWith('tpo') || !isAllowedGprecPlacementTab(hash)) {
            try { window.location.hash = 'ai-commander'; } catch (e) {}
            return 'ai-commander';
          }
          if (isAllowedGprecPlacementTab(hash)) return hash;
        }
        return 'ai-commander';
      }
      if (window.location.hash) {
        const hash = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase().split('/')[0];
        if (['verify', 'verify-cert', 'cert-verify', 'credential-verify'].includes(hash)) return 'verify';
        if (['student-os', 'compass', 'foundationverse', 'skill-genome', 'previous-papers', 'company-papers', 'papers', 'code-cinema', 'cinema', 'speakverse', 'tech-pulse', 'tech-news', 'jobs-radar', 'tech-radar', 'interview', 'coding-practice', 'code-editor', 'resume', 'courses', 'boloclass', 'notes', 'learning-hub', 'videos', 'video-lectures', 'video-portal', 'hackathons', 'simulations', 'test-portal', 'future-twin', 'career-roadmap', 'internships', 'intern-portal', 'student-offers', 'clubs', 'marketplace', 'ai-commander', 'contact', 'mentor', 'personal-mentor', 'lumina', 'report-bug', 'team-workspace', 'our-team'].includes(hash)) return hash;
      }
    }
    return 'dashboard';
  });
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const saved = localStorage.getItem('lumixora_user');
    if (saved) {
      try {
        const u = JSON.parse(saved);
        if (u && (u.email || u.name)) return true;
      } catch (e) {}
    }
    return localStorage.getItem('lumixora_isAuthenticated') === 'true';
  });
  const [currentHash, setCurrentHash] = useState(() => typeof window !== 'undefined' ? window.location.hash.toLowerCase() : '');

  useEffect(() => {
    const handleHashSync = () => {
      if (typeof window !== 'undefined') {
        setCurrentHash(window.location.hash.toLowerCase());
      }
    };
    window.addEventListener('hashchange', handleHashSync);
    return () => window.removeEventListener('hashchange', handleHashSync);
  }, []);
  const [lockedAccountInfo, setLockedAccountInfo] = useState(() => {
    const saved = localStorage.getItem('lumixora_user');
    if (saved) {
      try {
        const u = JSON.parse(saved);
        const access = checkUserAccessStatus(u);
        if (!access.allowed) {
          return {
            email: u.email,
            name: cleanScholarName(u.name || u.displayName),
            role: u.role || 'faculty',
            department: u.department || u.branch || 'CSE',
            reason: access.reason,
            message: access.message
          };
        }
      } catch (e) {}
    }
    return null;
  });

  const [user, setUser] = useState(() => {
    if (isCampusSubdomain()) {
      const campusProfile = getStoredCampusProfile();
      if (campusProfile && (campusProfile.email || campusProfile.name)) {
        return campusProfile;
      }
    }
    const saved = localStorage.getItem('lumixora_user');
    if (saved) {
      try {
        const u = JSON.parse(saved);
        if (u && (u.email || u.name)) {
          // Zero-Friction Teammate Auto-Promotion: elevated directly on load
          if (u.role !== 'founder' && !isFounderEmail(u.email) && (isTeammateEmail(u.email) || isTeammateUser(u))) {
            if (u.role !== 'teammate') {
              u.role = 'teammate';
              try { localStorage.setItem('lumixora_user', JSON.stringify(u)); } catch (e) {}
            }
          }
          return u;
        }
      } catch (e) {}
    }
    return null;
  });
  const [selectedProblem, setSelectedProblem] = useState(null);
  const [updateInfo, setUpdateInfo] = useState(null);
  const [showLogin, setShowLogin] = useState(null); // null, 'student', or 'faculty'
  const [showGprecLogin, setShowGprecLogin] = useState(false);
  const [showCampusLogin, setShowCampusLogin] = useState(false);
  const [showFounderLogin, setShowFounderLogin] = useState(false);
  const [gprecLoginRole, setGprecLoginRole] = useState(isTpoSubdomain() ? 'officer' : 'student');

  const [showExitModal, setShowExitModal] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Trigger personalized onboarding questionnaire ONLY ONCE when newly logged in or registered
  useEffect(() => {
    if (isAuthenticated && user) {
      const cleanEmail = (user.email || '').toLowerCase().trim();
      const userId = user.id || user.uid || cleanEmail;
      if (!userId) return;

      const isFounder = user.role === 'founder' || cleanEmail === 'founder@lumixora.com';
      const isOfficer = user.isOfficer || user.isDean || cleanEmail === 'dean.placements@gprec.ac.in' || cleanEmail === 'srikanth.csm@gprec.ac.in';
      const isFaculty = user.role === 'faculty' || user.role === 'mentor';
      const isPlacementSub = isGprecPlacementSubdomain();

      // Never prompt founders, faculty, placement officers, or on isolated GPREC placement subdomain
      if (isFounder || isOfficer || isFaculty || isPlacementSub) return;

      // Check localStorage & user record to ensure it is asked strictly ONCE
      const completedKey = `lumixora_onboarding_completed_${userId}`;
      const emailCompletedKey = cleanEmail ? `lumixora_onboarding_completed_${cleanEmail}` : null;
      const isSessionShown = sessionStorage.getItem(`lumixora_onboarding_session_${userId}`) === 'true';

      const hasCompleted = 
        user.onboardingCompleted === true ||
        localStorage.getItem(completedKey) === 'true' ||
        (emailCompletedKey && localStorage.getItem(emailCompletedKey) === 'true') ||
        isSessionShown;

      if (!hasCompleted) {
        sessionStorage.setItem(`lumixora_onboarding_session_${userId}`, 'true');
        const timer = setTimeout(() => {
          setShowOnboarding(true);
        }, 800);
        return () => clearTimeout(timer);
      }
    }
  }, [isAuthenticated, user?.onboardingCompleted, user?.role, user?.email, user?.id, user?.uid]);

  const handleDismissOnboarding = (prefData = null) => {
    if (!user) {
      setShowOnboarding(false);
      return;
    }
    const cleanEmail = (user.email || '').toLowerCase().trim();
    const userId = user.id || user.uid || cleanEmail;

    // Permanently record completion in localStorage so it is never shown again
    try {
      if (userId) localStorage.setItem(`lumixora_onboarding_completed_${userId}`, 'true');
      if (cleanEmail) localStorage.setItem(`lumixora_onboarding_completed_${cleanEmail}`, 'true');
      sessionStorage.setItem(`lumixora_onboarding_session_${userId}`, 'true');
    } catch (e) {}

    const updatedUser = {
      ...user,
      onboardingCompleted: true,
      ...(prefData ? {
        careerGoal: prefData.careerGoal,
        interests: prefData.interests,
        activePortals: prefData.activePortals,
      } : {})
    };

    // 1. Update React state & local storage cache instantly
    handleUpdateUser(updatedUser);
    setShowOnboarding(false);

    // 2. Perform live database network calls asynchronously in parallel without blocking UI
    (async () => {
      const syncTasks = [];

      // Supabase Live Database Sync
      if (supabase && typeof supabase.from === 'function' && cleanEmail) {
        const cleanName = cleanScholarName(user.name || user.displayName || 'Scholar');
        const packedMeta = {
          qualification: user.qualification || 'B.Tech',
          college: user.college || 'GPREC',
          department: user.department || 'CSE',
          branch: user.branch || 'CSE',
          place: user.place || 'Kurnool',
          year: user.year || '1st Year',
          sem: user.sem || '1',
          sec: user.sec || 'A',
          rollNumber: user.rollNumber || user.roll_number || '',
          mobileNumber: user.mobileNumber || user.phone || '',
          cgpa: user.cgpa || '9.0',
          careerGoal: prefData?.careerGoal || user.careerGoal || 'Placement',
          interests: prefData?.interests || user.interests || [],
          activePortals: prefData?.activePortals || user.activePortals || null,
          onboardingCompleted: true
        };

        syncTasks.push(
          supabase.from('users').update({
            name: `${cleanName} ${JSON.stringify(packedMeta)}`
          }).eq('email', cleanEmail).catch(err => console.warn('Supabase onboarding sync warning:', err))
        );
      }

      // Firestore Live Database Sync (single canonical UID call)
      const primaryUid = user?.id || user?.uid || auth.currentUser?.uid || cleanEmail;
      if (primaryUid) {
        syncTasks.push(
          setDoc(doc(db, 'users', String(primaryUid)), {
            ...(prefData ? {
              careerGoal: prefData.careerGoal,
              interests: prefData.interests,
              activePortals: prefData.activePortals,
            } : {}),
            onboardingCompleted: true
          }, { merge: true }).catch(err => console.warn('Firestore onboarding sync warning:', err))
        );
      }

      await Promise.allSettled(syncTasks);
    })();
  };

  // Trigger guided platform tour on first login
  useEffect(() => {
    if (isAuthenticated && user) {
      const userId = user.id || user.uid || user.email;
      const tourKey = `lumixora_tour_completed_${userId}`;
      const tourDone = localStorage.getItem(tourKey);
      const isFounder = user.role === 'founder' || user.email?.toLowerCase() === 'founder@lumixora.com';
      
      // Never show generic tour on GPREC placement, Campus, or TPO subdomain
      if (isGprecPlacementSubdomain() || isCampusSubdomain()) {
        if (userId) {
          localStorage.setItem(`lumixora_tour_completed_${userId}`, 'true');
        }
        return;
      }

      // If student/scholar and haven't completed the tour yet
      if (!tourDone && !isFounder) {
        const timer = setTimeout(() => {
          setShowTour(true);
        }, 1200);
        return () => clearTimeout(timer);
      }
    }
  }, [isAuthenticated, user]);

  const handleCloseTour = () => {
    if (user) {
      const userId = user.id || user.uid || user.email;
      localStorage.setItem(`lumixora_tour_completed_${userId}`, 'true');
    }
    setShowTour(false);
    const email = (user?.email || '').toLowerCase().trim();
    const isF = user?.role === 'founder' || email === 'founder@lumixora.com';
    const isOff = user?.isOfficer || user?.isDean || email === 'dean.placements@gprec.ac.in' || email === 'srikanth.csm@gprec.ac.in';
    const homeTab = isF ? 'founder-portal' : (isGprecPlacementSubdomain() ? 'ai-commander' : ((isTpoSubdomain() || isOff) ? 'tpo-dashboard' : 'dashboard'));
    handleTabChange(homeTab);
  };

  const handleUpdateUser = (updatedUser) => {
    setUser(updatedUser);
    if (updatedUser) {
      localStorage.setItem('lumixora_user', JSON.stringify(updatedUser));
    }
  };

  // Sync real-time profile updates
  useEffect(() => {
    const handleUserUpdateEvent = (e) => {
      if (e.detail) {
        setUser(e.detail);
        localStorage.setItem('lumixora_user', JSON.stringify(e.detail));
      }
    };
    window.addEventListener('lumixora_user_updated', handleUserUpdateEvent);
    return () => window.removeEventListener('lumixora_user_updated', handleUserUpdateEvent);
  }, []);

  // Hydrate and sync latest profile from Supabase & Firestore on app refresh
  useEffect(() => {
    if (!isAuthenticated || !user?.email) return;

    const hydrateLatestProfile = async () => {
      try {
        const uEmail = (user.email || '').toLowerCase().trim();
        const uidsToTry = [user.id, user.uid, auth.currentUser?.uid, uEmail].filter(Boolean);

        // 1. Fetch latest from Firestore across candidate UIDs
        let remoteDoc = null;
        if (db) {
          for (const targetUid of uidsToTry) {
            try {
              const [s1, s2] = await Promise.allSettled([
                getDoc(doc(db, 'users', String(targetUid))),
                getDoc(doc(db, 'Users', String(targetUid)))
              ]);
              if (s1.status === 'fulfilled' && s1.value.exists()) {
                remoteDoc = s1.value.data();
                break;
              } else if (s2.status === 'fulfilled' && s2.value.exists()) {
                remoteDoc = s2.value.data();
                break;
              }
            } catch (e) {}
          }
        }

        // 2. Fetch latest from Supabase
        let sbDoc = null;
        if (supabase && typeof supabase.from === 'function') {
          try {
            const { data } = await supabase.from('users').select('*').eq('email', uEmail).maybeSingle();
            if (data) sbDoc = data;
          } catch (e) {}
        }

        let parsedSb = {};
        if (sbDoc?.name && sbDoc.name.includes('{')) {
          try {
            parsedSb = JSON.parse(sbDoc.name.slice(sbDoc.name.indexOf('{')));
          } catch (e) {}
        }

        // Safe helper: prioritize local user edits over empty/stale remote values
        const pickVal = (localVal, remoteVal, defaultVal = '') => {
          const lStr = String(localVal || '').trim();
          const rStr = String(remoteVal || '').trim();
          if (lStr && lStr !== 'Scholar' && lStr !== 'Student') {
            return localVal;
          }
          if (rStr && rStr !== 'Scholar' && rStr !== 'Student') {
            return remoteVal;
          }
          return localVal || remoteVal || defaultVal;
        };

        const resolvedName = pickVal(user.name || user.displayName, remoteDoc?.name || remoteDoc?.displayName || (sbDoc?.name && !sbDoc.name.includes('{') ? sbDoc.name : null), 'Scholar');
        const resolvedRoll = pickVal(user.rollNumber || user.roll_number, remoteDoc?.rollNumber || sbDoc?.roll_number || parsedSb.rollNumber, '');
        const resolvedDept = pickVal(user.department || user.branch, remoteDoc?.department || remoteDoc?.branch || sbDoc?.department || sbDoc?.branch || parsedSb.department || parsedSb.branch, 'CSM');
        const resolvedCollege = pickVal(user.college || user.collegeName, remoteDoc?.college || sbDoc?.college || parsedSb.college, 'GPREC');
        const resolvedYear = pickVal(user.year || user.yearOfStudy, remoteDoc?.year || sbDoc?.year || parsedSb.year, '1st Year');
        const resolvedSem = pickVal(user.sem || user.semester, remoteDoc?.sem || parsedSb.sem, '1');
        const resolvedSec = pickVal(user.sec || user.section, remoteDoc?.sec || parsedSb.sec, 'A');
        const resolvedQual = pickVal(user.qualification, remoteDoc?.qualification || parsedSb.qualification, 'B.Tech');
        const resolvedPlace = pickVal(user.place, remoteDoc?.place || parsedSb.place, 'Kurnool');
        const resolvedMobile = pickVal(user.mobileNumber || user.phone, remoteDoc?.mobileNumber || parsedSb.mobileNumber, '');
        const resolvedCgpa = pickVal(user.cgpa, remoteDoc?.cgpa || parsedSb.cgpa, '9.0');
        const resolvedLeetcode = pickVal(user.leetcodeUser, localStorage.getItem('lumixora_leetcode_user') || remoteDoc?.leetcodeUser || parsedSb.leetcodeUser, '');
        const resolvedHackerrank = pickVal(user.hackerrankUser, localStorage.getItem('lumixora_hackerrank_user') || remoteDoc?.hackerrankUser || parsedSb.hackerrankUser, '');
        const resolvedGithub = pickVal(user.githubUser, localStorage.getItem('lumixora_github_user') || remoteDoc?.githubUser || parsedSb.githubUser, '');
        const isPaidUser = Boolean(
          user.oneTimeFeePaid ||
          user.feePaid ||
          parsedSb.oneTimeFeePaid ||
          parsedSb.feePaid ||
          remoteDoc?.oneTimeFeePaid ||
          remoteDoc?.feePaid ||
          (KNOWN_PAID_EMAILS && KNOWN_PAID_EMAILS.has(uEmail)) || (uEmail === '249xa33112@gprec.ac.in') || (uEmail === '249xa04050@gprec.ac.in')
        );

        const resolvedFeeTx = user.feeTxId || parsedSb.feeTxId || remoteDoc?.feeTxId || (isPaidUser ? 'UTR-317827902237' : '');

        const freshUser = {
          ...user,
          ...(parsedSb || {}),
          ...(remoteDoc || {}),
          oneTimeFeePaid: isPaidUser,
          feePaid: isPaidUser,
          feeTxId: resolvedFeeTx,
          name: resolvedName,
          displayName: resolvedName,
          full_name: resolvedName,
          rollNumber: resolvedRoll,
          roll_number: resolvedRoll,
          department: resolvedDept,
          branch: resolvedDept,
          college: resolvedCollege,
          collegeName: resolvedCollege,
          year: resolvedYear,
          yearOfStudy: resolvedYear,
          sem: resolvedSem,
          semester: resolvedSem,
          sec: resolvedSec,
          section: resolvedSec,
          qualification: resolvedQual,
          place: resolvedPlace,
          mobileNumber: resolvedMobile,
          phone: resolvedMobile,
          cgpa: resolvedCgpa,
          leetcodeUser: resolvedLeetcode,
          hackerrankUser: resolvedHackerrank,
          githubUser: resolvedGithub,
          linkedinUser: resolvedLinkedin,
          careerGoal: user.careerGoal || remoteDoc?.careerGoal || parsedSb.careerGoal || 'Placement',
          interests: Array.isArray(user.interests) ? user.interests : (Array.isArray(remoteDoc?.interests) ? remoteDoc.interests : (Array.isArray(parsedSb.interests) ? parsedSb.interests : [])),
          activePortals: Array.isArray(user.activePortals) ? user.activePortals : (Array.isArray(remoteDoc?.activePortals) ? remoteDoc.activePortals : (Array.isArray(parsedSb.activePortals) ? parsedSb.activePortals : null)),
          onboardingCompleted: user.onboardingCompleted ?? remoteDoc?.onboardingCompleted ?? parsedSb.onboardingCompleted ?? false,
          avatarUrl: user.avatarUrl || remoteDoc?.avatarUrl || sbDoc?.avatar_url || ''
        };

        // Rehydrate local storage cache for offline/instant UI rendering
        const uid = user.id || user.uid || uEmail;
        if (uid) {
          if (Array.isArray(parsedSb.submissions)) {
            localStorage.setItem(`lumixora_submissions_${uid}`, JSON.stringify(parsedSb.submissions));
          }
          if (Array.isArray(parsedSb.solvedProblems)) {
            localStorage.setItem(`lumixora_solved_${uid}`, JSON.stringify(parsedSb.solvedProblems));
          }
        }

        const accessCheck = checkUserAccessStatus(freshUser);
        if (!accessCheck.allowed) {
          console.warn("[Security Gate] hydrateLatestProfile rejected unauthorized user:", freshUser.email, accessCheck.reason);
          setUser(null);
          setIsAuthenticated(false);
          localStorage.removeItem('lumixora_user');
          localStorage.removeItem('lumixora_isAuthenticated');
          signOut(auth).catch(() => {});
          supabase.auth.signOut().catch(() => {});
          setLockedAccountInfo({
            email: freshUser.email,
            name: cleanScholarName(freshUser.name),
            role: freshUser.role || 'faculty',
            department: freshUser.department || freshUser.branch || 'CSE',
            reason: accessCheck.reason,
            message: accessCheck.message
          });
          return;
        }

        setUser(freshUser);
        localStorage.setItem('lumixora_user', JSON.stringify(freshUser));
      } catch (err) {
        console.warn('Profile hydration notice:', err);
      }
    };

    hydrateLatestProfile();
  }, [isAuthenticated]);

  // Allow re-opening tour on demand from Dashboard or Profile
  useEffect(() => {
    const handleOpenTourEvent = () => setShowTour(true);
    const handleOpenOnboardingEvent = () => setShowOnboarding(true);
    const handleOpenTjEvent = () => setShowTomAndJerryIntro(true);
    window.addEventListener('lumixora_open_tour', handleOpenTourEvent);
    window.addEventListener('lumixora_open_onboarding', handleOpenOnboardingEvent);
    window.addEventListener('lumixora_open_tom_and_jerry_intro', handleOpenTjEvent);
    window.addEventListener('lumixora_open_journey_video', handleOpenTjEvent);
    return () => {
      window.removeEventListener('lumixora_open_tour', handleOpenTourEvent);
      window.removeEventListener('lumixora_open_onboarding', handleOpenOnboardingEvent);
      window.removeEventListener('lumixora_open_tom_and_jerry_intro', handleOpenTjEvent);
      window.removeEventListener('lumixora_open_journey_video', handleOpenTjEvent);
    };
  }, []);

  // Self-healing Capgo default channel configuration on native platforms
  useEffect(() => {
    const initCapgo = async () => {
      try {
        if (Capacitor.isNativePlatform()) {
          const { CapacitorUpdater } = await import('@capgo/capacitor-updater');
          await CapacitorUpdater.notifyAppReady();
          await CapacitorUpdater.setChannel({ name: 'production' });
          console.log("Capgo default channel set to production programmatically and notified ready.");
        }
      } catch (e) {
        console.warn("Failed to set Capgo channel programmatically:", e);
      }
    };
    initCapgo();
  }, []);

  // Native Android hardware back button handler
  useEffect(() => {
    let listener = null;
    const setupBackButton = async () => {
      try {
        const { App: CapApp } = await import('@capacitor/app');
        listener = await CapApp.addListener('backButton', () => {
          const email = (user?.email || '').toLowerCase().trim();
          const isF = user?.role === 'founder' || email === 'founder@lumixora.com' ;
          const isTeammate = user?.role === 'teammate' || user?.role === 'team' || user?.role === 'team_member' || email.endsWith('@lumixora.com');
          const rootTab = isF ? 'founder-portal' : 'dashboard';

          if (activeTab !== rootTab) {
            handleTabChange(rootTab);
          } else {
            setShowExitModal(true);
          }
        });
      } catch (e) {
        // Fallback for browser back navigation
      }
    };

    setupBackButton();

    return () => {
      if (listener && listener.remove) {
        listener.remove();
      }
    };
  }, [activeTab, user]);

  const handleConfirmExitApp = async () => {
    try {
      const { App: CapApp } = await import('@capacitor/app');
      await CapApp.exitApp();
    } catch (e) {
      setShowExitModal(false);
    }
  };

  // Save pending join link intent or handle direct #login / #portal for unauthenticated users
  useEffect(() => {
    if (!isAuthenticated) {
      const checkHash = () => {
        const hash = window.location.hash.substring(1);
        if (hash.startsWith('join-group/')) {
          sessionStorage.setItem('lumixora_pending_join', hash);
          setShowLogin('student');
        } else if (hash === 'login' || hash === 'portal' || hash === 'select-portal' || hash === 'auth') {
          setShowLogin('student');
        }
      };
      checkHash();
      window.addEventListener('hashchange', checkHash);
      return () => window.removeEventListener('hashchange', checkHash);
    }
  }, [isAuthenticated]);

  // SPA hash history router for native feeling & back button support
  useEffect(() => {
    if (!isAuthenticated) return;

    const email = (user?.email || '').toLowerCase().trim();
    const isF = user?.role === 'founder' || email === 'founder@lumixora.com' ;
    const isTeammate = user?.role === 'teammate' || user?.role === 'team' || user?.role === 'team_member' || email.endsWith('@lumixora.com');
    const isIntern = user?.role === 'intern' || user?.isIntern || Boolean(user?.internRoleId);
    const isTpoSub = isTpoSubdomain();
    const isGprecSub = isGprecPlacementSubdomain();
    const isOfficer = user?.isOfficer || user?.isDean || user?.email === 'dean.placements@gprec.ac.in' || user?.email === 'srikanth.csm@gprec.ac.in';
    const defaultHomeTab = isIntern
      ? 'intern-portal'
      : (isGprecSub 
        ? 'ai-commander' 
        : ((isTpoSub || isOfficer) ? 'tpo-dashboard' : (isF ? 'founder-portal' : 'dashboard')));

    if (isIntern) {
      if (activeTab !== 'intern-portal') {
        setActiveTab('intern-portal');
        window.location.hash = 'intern-portal';
      }
    }

    const handleHashChange = () => {
      const hash = window.location.hash.substring(1); // remove '#'
      if (isIntern) {
        setActiveTab('intern-portal');
        window.location.hash = 'intern-portal';
        return;
      }
      if (hash) {
        const parts = hash.split('/');
        const tab = parts[0];
        if (isTpoSub) {
          if (['tpo-dashboard', 'tpo-analytics', 'placement-officer', 'student-database', 'student-placement-db', 'placement-database', 'faculty-portal', 'contact', 'report-bug'].includes(tab)) {
            setActiveTab(tab);
          } else {
            setActiveTab('tpo-dashboard');
            window.location.hash = 'tpo-dashboard';
          }
          return;
        }
        if (isGprecSub) {
          if (tab === 'tpo-dashboard' || tab.startsWith('tpo') || !isAllowedGprecPlacementTab(tab)) {
            setActiveTab('ai-commander');
            window.location.hash = 'ai-commander';
            return;
          }
          if (isAllowedGprecPlacementTab(tab)) {
            if (['tech-news', 'jobs-radar', 'tech-radar'].includes(tab)) {
              setActiveTab('tech-pulse');
            } else if (['tests', 'assignments', 'tests-assignments'].includes(tab)) {
              setActiveTab('test-portal');
            } else {
              setActiveTab(tab);
            }
          } else {
            setActiveTab('ai-commander');
            window.location.hash = 'ai-commander';
          }
          return;
        }
        
        if (['dashboard', 'code-cinema', 'cinema', 'tpo-dashboard', 'tpo-analytics', 'placement-officer', 'student-database', 'student-placement-db', 'placement-database', 'tech-pulse', 'tech-news', 'jobs-radar', 'tech-radar', 'courses', 'courses-portal', 'all-courses', 'boloclass', 'bolo-class', 'openmaic', 'openmaic-classroom', 'ai-classroom', 'interactive-classroom', 'interview', 'mock-interview', 'certificates', 'proof-of-skill', 'badges', 'verify-cert', 'cert-verify', 'alumni-referrals', 'ai-commander', 'future-twin', 'twin', 'careerverse', 'coding-practice', 'code-editor', 'doubts', 'learning-hub', 'videos', 'video-lectures', 'video-portal', 'notes', 'tasks', 'contribute', 'notes-contribute', 'contribute-notes', 'contact', 'mentor', 'personal-mentor', 'lumina', 'report-bug', 'life-replay', 'founder-portal', 'team-portal', 'team-workspace', 'team-os', 'faculty-portal', 'test-portal', 'tests', 'assignments', 'tests-assignments', 'attendance', 'marketplace', 'simulation', 'internships', 'internship', 'internship-portal', 'apply-internship', 'intern-portal', 'interns', 'intern-workspace', 'clubs', 'clubs-portal', 'all-clubs', 'hackathons', 'hackathon'].includes(tab)) {
          if (['tech-news', 'jobs-radar', 'tech-radar'].includes(tab)) {
            setActiveTab('tech-pulse');
          } else if (['tests', 'assignments', 'tests-assignments'].includes(tab)) {
            setActiveTab('test-portal');
          } else if (['internship', 'internship-portal', 'apply-internship'].includes(tab)) {
            setActiveTab('internships');
          } else if (['notes-contribute', 'contribute-notes'].includes(tab)) {
            setActiveTab('contribute');
          } else if (['intern-portal', 'interns', 'intern-workspace'].includes(tab)) {
            setActiveTab('intern-portal');
          } else if (['personal-mentor', 'lumina'].includes(tab)) {
            setActiveTab('mentor');
          } else {
            setActiveTab(tab);
          }
        }
      } else {
        setActiveTab(defaultHomeTab);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    
    // Initial check on load
    if (!window.location.hash || window.location.hash === '#dashboard') {
      window.location.hash = defaultHomeTab;
      setActiveTab(defaultHomeTab);
    } else {
      handleHashChange();
    }

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [isAuthenticated, user]);

  const handleTabChange = (newTab) => {
    let resolvedTab = newTab;
    if (isGprecPlacementSubdomain()) {
      if (!isAllowedGprecPlacementTab(newTab)) {
        console.warn('Blocked navigation to unrelated portal on GPREC placement suite:', newTab);
        resolvedTab = 'ai-commander';
      }
    }
    setActiveTab(resolvedTab);
    window.location.hash = resolvedTab;
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const checkUpdates = async () => {
      // Do NOT show update popup on web platform
      if (!Capacitor.isNativePlatform()) return;
      const dismissed = sessionStorage.getItem('lumixora_update_dismissed');
      const info = await checkAppUpdate();
      if (isVersionOutdated(CURRENT_VERSION, info.latestVersion)) {
        if (!dismissed || info.mandatory) {
          setUpdateInfo({ ...info, show: true });
        }
      }
    };
    checkUpdates();
  }, []);

  const handleWebUpdateRefresh = async () => {
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map(k => caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map(r => r.unregister()));
      }
      localStorage.setItem('lumixora_active_ver', updateInfo?.latestVersion || CURRENT_VERSION);
    } catch (e) {}
    window.location.reload(true);
  };

  const renderUpdateModal = () => {
    return null;
  };

  const renderExitModal = () => {
    if (!showExitModal) return null;

    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[99999] flex items-center justify-center p-4">
        <div className="glass-panel w-full max-w-xs rounded-3xl p-6 border border-white/10 relative overflow-hidden bg-gradient-to-br from-red-500/10 via-black to-transparent text-center space-y-4 shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 text-2xl mx-auto animate-pulse">
            
          </div>

          <div>
            <h2 className="text-base font-bold text-gray-100">Exit VYOMRA App?</h2>
            <p className="text-xs text-gray-400 mt-1">Are you sure you want to close the application?</p>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setShowExitModal(false)}
              className="flex-1 bg-white/5 hover:bg-white/10 text-gray-300 font-bold py-2.5 rounded-xl text-xs transition-colors border border-white/10 cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmExitApp}
              className="flex-1 bg-red-500 hover:bg-red-600 text-white font-extrabold py-2.5 rounded-xl text-xs transition-all shadow-md cursor-pointer"
            >
              Exit App
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderLockedAccountModal = () => {
    if (!lockedAccountInfo) return null;

    const isPendingApproval = lockedAccountInfo.reason === 'faculty_pending';
    const isMultiDeviceKick = lockedAccountInfo.reason === 'multi_device';

    return (
      <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-[999999] flex items-center justify-center p-4 animate-fade-in">
        <div className="glass-panel w-full max-w-md rounded-3xl p-6 md:p-8 border border-orange-500/30 bg-[#0d1117] text-center space-y-5 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-24 -left-24 w-48 h-48 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-red-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="w-16 h-16 rounded-2xl bg-orange-500/15 border border-orange-500/30 flex items-center justify-center text-orange-400 mx-auto shadow-lg shadow-orange-500/10">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-1.5">
            <span className="px-3 py-1 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30 text-[10px] font-mono font-bold uppercase tracking-wider">
              {isMultiDeviceKick ? 'SINGLE-DEVICE SESSION LOCK' : (isPendingApproval ? 'LOCKED / PENDING APPROVAL' : 'ACCOUNT ACCESS SUSPENDED')}
            </span>
            <h2 className="text-lg md:text-xl font-black text-white font-sora pt-1">
              {isMultiDeviceKick
                ? 'Signed Out — Signed In Elsewhere'
                : (isPendingApproval ? 'Faculty Account Pending Founder Approval' : 'Account Access Blocked')}
            </h2>
            <p className="text-xs text-gray-400 leading-relaxed max-w-sm mx-auto">
              {lockedAccountInfo.message || (isPendingApproval 
                ? 'Your registration has been submitted and is currently in the Founder Security Approval Queue.'
                : 'Your access has been suspended by the administrator.')
              }
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 text-left space-y-1.5 font-mono text-xs text-gray-300">
            <div className="flex justify-between">
              <span className="text-gray-500">Name:</span>
              <strong className="text-white font-bold">{lockedAccountInfo.name || 'Scholar'}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Email:</span>
              <span className="text-orange-400 font-bold truncate max-w-[200px]">{lockedAccountInfo.email}</span>
            </div>
            {isMultiDeviceKick ? (
              <div className="flex justify-between pt-1 border-t border-white/5">
                <span className="text-gray-500">New Device:</span>
                <span className="text-orange-400 font-bold">{lockedAccountInfo.deviceLabel || 'Another Device'}</span>
              </div>
            ) : (
              <>
                <div className="flex justify-between">
                  <span className="text-gray-500">Role:</span>
                  <span className="text-gray-300 uppercase">{lockedAccountInfo.role || 'Faculty'}</span>
                </div>
                {lockedAccountInfo.department && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Department:</span>
                    <span className="text-gray-300">{lockedAccountInfo.department}</span>
                  </div>
                )}
                <div className="flex justify-between pt-1 border-t border-white/5">
                  <span className="text-gray-500">Security Status:</span>
                  <span className="text-orange-400 font-bold uppercase">{isPendingApproval ? 'Awaiting Approval' : 'Locked'}</span>
                </div>
              </>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2 pt-2">
            {isPendingApproval && (
              <button
                onClick={async () => {
                  try {
                    const { data } = await supabase.from('users').select('*').ilike('email', lockedAccountInfo.email);
                    if (data && data.length > 0 && (data[0].is_approved === true || data[0].isApproved === true)) {
                      setLockedAccountInfo(null);
                      handleLogin({ ...data[0], role: data[0].role || 'faculty' });
                    } else {
                      alert('Account checked: Your faculty access is still in the Pending Approval Queue. Please wait for Founder sign-off.');
                    }
                  } catch (e) {
                    alert('Unable to reach verification service. Please try again.');
                  }
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Check Approval Status</span>
              </button>
            )}

            <button
              onClick={() => {
                const wasMultiDevice = isMultiDeviceKick;
                setLockedAccountInfo(null);
                setUser(null);
                setIsAuthenticated(false);
                localStorage.removeItem('lumixora_user');
                localStorage.removeItem('lumixora_isAuthenticated');
                signOut(auth).catch(() => {});
                supabase.auth.signOut().catch(() => {});
                if (wasMultiDevice) setShowLogin('student');
              }}
              className="flex-1 py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{isMultiDeviceKick ? 'Sign In Again' : 'Back to Login'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  useEffect(() => {
    if (user) {
      const access = checkUserAccessStatus(user);
      if (!access.allowed && (access.reason === 'blocked' || access.reason === 'faculty_pending')) {
        setUser(null);
        setIsAuthenticated(false);
        localStorage.removeItem('lumixora_user');
        localStorage.removeItem('lumixora_isAuthenticated');
        signOut(auth).catch(() => {});
        supabase.auth.signOut().catch(() => {});
        setLockedAccountInfo({
          email: user.email,
          name: cleanScholarName(user.name || user.displayName),
          role: user.role || 'faculty',
          department: user.department || user.branch || 'CSE',
          reason: access.reason,
          message: access.message
        });
        return;
      }
      localStorage.setItem('lumixora_user', JSON.stringify(user));
      localStorage.setItem('lumixora_isAuthenticated', 'true');
    }
  }, [user]);

  // Strict Single-Session Enforcement (Option 2: Instant Kickout when signed in elsewhere)
  useEffect(() => {
    if (!isAuthenticated || !user?.email || isCampusSubdomain() || isGprecPlacementSubdomain()) {
      return undefined;
    }

    const unsubscribe = subscribeSingleActiveSession(user, (kickInfo) => {
      const kickedEmail = user.email;
      const kickedName = cleanScholarName(user.name || user.displayName);
      const kickedRole = user.role || 'student';

      setUser(null);
      setIsAuthenticated(false);
      setShowLogin('student');
      try {
        localStorage.removeItem('lumixora_user');
        localStorage.removeItem('lumixora_isAuthenticated');
        localStorage.removeItem('lumixora_single_session_id');
      } catch (e) {}
      try { logoutCampusScholar(); } catch (e) {}
      signOut(auth).catch(() => {});
      supabase.auth.signOut().catch(() => {});

      setLockedAccountInfo({
        email: kickedEmail,
        name: kickedName,
        role: kickedRole,
        deviceLabel: kickInfo?.deviceLabel || 'Another device',
        issuedAt: kickInfo?.issuedAt || new Date().toISOString(),
        reason: 'multi_device',
        message: `You were signed out because this credential was just logged in on ${kickInfo?.deviceLabel || 'another device'}. Only 1 active session is permitted per credential.`
      });
    });

    return unsubscribe;
  }, [isAuthenticated, user?.email, user?.role]);

  useEffect(() => {
    if (isAuthenticated || user) {
      localStorage.setItem('lumixora_isAuthenticated', 'true');
    }
  }, [isAuthenticated, user]);

  // Automated background payment check for users who might have just paid on Razorpay
  useEffect(() => {
    if (!user || isExemptFromPayment(user) || hasPaidCollegeFee(user) || user?.role === 'intern' || user?.isIntern) return;
    const email = (user.email || '').toLowerCase().trim();
    if (!email) return;

    let isMounted = true;
    const verifyRemotePayment = async () => {
      try {
        const resp = await fetch(`/api/check-payment?email=${encodeURIComponent(email)}`);
        if (resp.ok) {
          const data = await resp.json();
          if (data && data.paid && isMounted) {
            console.log('[App Gate] Remote Razorpay payment detected for:', email);
            const updated = { ...user, oneTimeFeePaid: true, feePaid: true, feeTxId: data.txId || 'RZP-VERIFIED' };
            setUser(updated);
            localStorage.setItem('lumixora_user', JSON.stringify(updated));
            localStorage.setItem(`lumixora_fee_paid_${email}`, 'true');
          }
        }
      } catch (e) {}
    };

    verifyRemotePayment();
    // Poll twice shortly after login in case Razorpay is completing webhook
    const timer1 = setTimeout(verifyRemotePayment, 3000);
    const timer2 = setTimeout(verifyRemotePayment, 8000);

    return () => {
      isMounted = false;
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [user]);

  // Listen for Firebase Auth changes (handles Google OAuth redirect on page load seamlessly)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const email = (fbUser.email || '').toLowerCase().trim();
        const isF = email === 'founder@lumixora.com'  ;
        
        // Institutional verification check: all scholars permitted

        const cleanName = fbUser.displayName || email.split('@')[0];

        // ⚡ STRICT DB ACCESS CHECK BEFORE LOGGING IN:
        let dbUser = null;
        try {
          const { data: sbUsers } = await supabase.from('users').select('*').ilike('email', email);
          if (sbUsers && sbUsers.length > 0) {
            let unpackedData = {};
            const rawName = sbUsers[0].name || '';
            if (rawName.includes('{')) {
              try {
                unpackedData = JSON.parse(rawName.substring(rawName.indexOf('{')));
              } catch (e) {}
            }
            dbUser = { ...unpackedData, ...sbUsers[0] };
          }
        } catch (syncErr) {
          console.warn("Supabase user query notice:", syncErr);
        }

        if (!dbUser && db) {
          try {
            const [s1, s2] = await Promise.allSettled([
              getDoc(doc(db, 'users', fbUser.uid)),
              getDoc(doc(db, 'Users', fbUser.uid))
            ]);
            if (s1.status === 'fulfilled' && s1.value.exists()) {
              dbUser = s1.value.data();
            } else if (s2.status === 'fulfilled' && s2.value.exists()) {
              dbUser = s2.value.data();
            }
          } catch (fsErr) {
            console.warn("Firestore user query notice:", fsErr);
          }
        }

        const candidateUser = dbUser || {
          id: fbUser.uid,
          uid: fbUser.uid,
          name: cleanName,
          email: email,
          role: isF ? 'founder' : 'user',
          is_approved: true,
          isApproved: true
        };

        const accessStatus = checkUserAccessStatus(candidateUser);
        if (!accessStatus.allowed) {
          console.warn(`[Security Gate] Access denied for ${email}: ${accessStatus.reason}`);
          try { await signOut(auth); } catch (e) {}
          try { await supabase.auth.signOut(); } catch (e) {}
          setUser(null);
          setIsAuthenticated(false);
          localStorage.removeItem('lumixora_user');
          localStorage.removeItem('lumixora_isAuthenticated');
          setLockedAccountInfo({
            email,
            name: cleanScholarName(candidateUser.name || cleanName),
            role: candidateUser.role || 'faculty',
            department: candidateUser.department || candidateUser.branch || 'CSE',
            reason: accessStatus.reason,
            message: accessStatus.message
          });
          return;
        }

        // Access is granted!
        setLockedAccountInfo(null);
        const resolvedProfile = {
          id: fbUser.uid,
          uid: fbUser.uid,
          name: cleanScholarName(candidateUser.name || cleanName),
          email: email,
          ...candidateUser,
          role: isF ? 'founder' : (candidateUser.role || 'user'),
          emailVerified: true
        };

        handleLogin(resolvedProfile);

        if (!dbUser) {
          if (isExemptFromPayment(resolvedProfile) || hasPaidCollegeFee(resolvedProfile)) {
            supabase.from('users').upsert([resolvedProfile], { onConflict: 'email' }).catch(() => {});
          }
        }
      }
    });

    // Also listen for Supabase OAuth events
    const { data: sbAuthListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const sbEmail = (session.user.email || '').toLowerCase().trim();
        if (!sbEmail) return;

        const isF = sbEmail === 'founder@lumixora.com'  ;

        const rawName = session.user.user_metadata?.full_name || session.user.user_metadata?.name || sbEmail.split('@')[0];
        const cleanName = rawName.includes('{') ? rawName.split('{')[0].trim() : rawName;

        try {
          const { data: existing } = await supabase.from('users').select('*').ilike('email', sbEmail);
          let userProfile;
          if (existing && existing.length > 0) {
            let unpackedData = {};
            const dbName = existing[0].name || '';
            if (dbName.includes('{')) {
              try {
                unpackedData = JSON.parse(dbName.substring(dbName.indexOf('{')));
              } catch (e) {}
            }
            userProfile = {
              ...unpackedData,
              ...existing[0],
              id: session.user.id,
              uid: session.user.id,
              name: (dbName.includes('{') ? dbName.split('{')[0].trim() : dbName) || cleanName,
              emailVerified: true,
              role: isF ? 'founder' : (existing[0].role || 'user')
            };
          } else {
            userProfile = {
              id: session.user.id,
              uid: session.user.id,
              name: cleanName,
              email: sbEmail,
              password: 'google_oauth_managed',
              qualification: 'B.Tech',
              college: 'GPREC',
              place: 'Kurnool',
              year: '1st Year',
              cgpa: '9.0',
              targetCGPA: '9.0',
              careerGoal: 'Placement',
              department: 'CSE',
              sem: '1',
              sec: 'A',
              learningStyle: 'Practical',
              weakSubjects: 'None',
              strongSubjects: 'None',
              subjects: 'Computer Science',
              xp: 50,
              coins: 100,
              level: 1,
              streak: 1,
              longestStreak: 1,
              streakFreezeCount: 1,
              badges: ['first_login', 'institutional_verified'],
              purchasedThemes: ['default'],
              purchasedFrames: ['none'],
              currentTheme: 'default',
              currentFrame: 'none',
              created_at: new Date().toISOString(),
              role: isF ? 'founder' : 'user',
              emailVerified: true,
              is_approved: true,
              isApproved: true
            };
            if (isExemptFromPayment(userProfile) || hasPaidCollegeFee(userProfile)) {
              await supabase.from('users').upsert([userProfile], { onConflict: 'email' });
            }
          }

          const accessStatus = checkUserAccessStatus(userProfile);
          if (!accessStatus.allowed) {
            console.warn(`[Security Gate] Access denied for ${sbEmail}: ${accessStatus.reason}`);
            await supabase.auth.signOut().catch(() => {});
            try { await signOut(auth); } catch (e) {}
            setUser(null);
            setIsAuthenticated(false);
            localStorage.removeItem('lumixora_user');
            localStorage.removeItem('lumixora_isAuthenticated');
            setLockedAccountInfo({
              email: sbEmail,
              name: cleanScholarName(userProfile.name || cleanName),
              role: userProfile.role || 'faculty',
              department: userProfile.department || userProfile.branch || 'CSE',
              reason: accessStatus.reason,
              message: accessStatus.message
            });
            return;
          }

          setLockedAccountInfo(null);
          handleLogin(userProfile);
        } catch (e) {
          console.warn("Supabase auth session sync notice:", e);
        }
      }
    });

    return () => {
      unsubscribe();
      sbAuthListener?.subscription?.unsubscribe();
    };
  }, []);

  // Heartbeat Telemetry for active sessions and Founder Audit tracking
  useEffect(() => {
    if (!isAuthenticated || !user) return;
    recordSessionHeartbeat(user);
    const interval = setInterval(() => {
      recordSessionHeartbeat(user);
    }, 120000); // 2 minutes
    return () => clearInterval(interval);
  }, [isAuthenticated, user]);
  const handleLogin = (userData) => {
    if (!userData) return;

    if (!isCampusSubdomain() && !userData?.isCampusScholar) {
      const accessStatus = checkUserAccessStatus(userData);
      if (!accessStatus.allowed) {
        console.warn("[Security Gate] handleLogin rejected unauthorized user:", userData.email, accessStatus.reason);
        setUser(null);
        setIsAuthenticated(false);
        localStorage.removeItem('lumixora_user');
        localStorage.removeItem('lumixora_isAuthenticated');
        try { signOut(auth); } catch (e) {}
        try { supabase.auth.signOut(); } catch (e) {}
        setLockedAccountInfo({
          email: userData.email,
          name: cleanScholarName(userData.name || userData.displayName),
          role: userData.role || 'faculty',
          department: userData.department || userData.branch || 'CSE',
          reason: accessStatus.reason,
          message: accessStatus.message
        });
        return;
      }
    }

    const email = (userData?.email || '').toLowerCase().trim();
    const isF = userData?.role === 'founder' || isFounderEmail(email);
    const isTeammate = userData?.role === 'teammate' || userData?.role === 'team' || userData?.role === 'team_member' || isTeammateEmail(email) || isTeammateUser(userData);
    const isFeeSatisfied = isExemptFromPayment(userData) || hasPaidCollegeFee(userData) || userData?.role === 'intern' || userData?.isIntern;
                
    const { _singleSessionClaimed, ...cleanUserData } = userData || {};
    const finalizedUser = {
      ...cleanUserData,
      role: isF ? 'founder' : (isTeammate ? 'teammate' : (cleanUserData.role || 'user')),
      emailVerified: true,
      oneTimeFeePaid: isFeeSatisfied
    };

    setLockedAccountInfo(null);
    if (!_singleSessionClaimed && !isCampusSubdomain() && !isGprecPlacementSubdomain()) {
      claimSingleActiveSession(finalizedUser).catch(() => {});
    }

    setUser(finalizedUser);
    setIsAuthenticated(true);
    setShowLogin(null);
    if (isTeammate && !isF) {
      setActiveTab('team-workspace');
      window.location.hash = 'team-workspace';
    }
    localStorage.setItem('lumixora_user', JSON.stringify(finalizedUser));
    localStorage.setItem('lumixora_isAuthenticated', 'true');
    if (isFeeSatisfied && finalizedUser.email) {
      try {
        localStorage.setItem(`lumixora_fee_paid_${finalizedUser.email.toLowerCase().trim()}`, 'true');
      } catch (e) {}
    }

    if (finalizedUser.email) {
      cloudSync.loadAll(finalizedUser.email).then(() => {
        cloudSync.migrateFromLocalStorage(finalizedUser.email);
      }).catch(() => {});
    }

    // Telemetry: Record login event for Founder Login Audit Manager & active sessions
    try {
      const activePortal = isGprecPlacementSubdomain() ? 'Placement Suite' : (isCampusSubdomain() ? 'Campus Commander' : 'Lumixora Core');
      recordUserLogin(finalizedUser, activePortal).catch(() => {});
    } catch (_) {}

    const isInternUser = finalizedUser?.role === 'intern' || finalizedUser?.isIntern || Boolean(finalizedUser?.internRoleId) || (finalizedUser?.email || '').toLowerCase().includes('intern');

    if (isF) {
      setActiveTab('founder-portal');
      window.location.hash = 'founder-portal';
    } else if (isInternUser) {
      setActiveTab('intern-portal');
      window.location.hash = 'intern-portal';
    } else if (finalizedUser?.isOfficer || finalizedUser?.isDean || finalizedUser?.email === 'dean.placements@gprec.ac.in' || finalizedUser?.email === 'srikanth.csm@gprec.ac.in') {
      setActiveTab('tpo-dashboard');
      window.location.hash = 'tpo-dashboard';
    } else if (isCampusSubdomain()) {
      setActiveTab('campus-commander');
      window.location.hash = 'campus-commander';
    } else if (isGprecPlacementSubdomain()) {
      setActiveTab('ai-commander');
      window.location.hash = 'ai-commander';
    } else {
      setActiveTab('dashboard');
      try {
        window.location.hash = 'dashboard';
      } catch (e) {}
    }
  };

  const handleLogout = () => {
    const currentUser = user;
    setUser(null);
    setIsAuthenticated(false);
    releaseSingleActiveSession(currentUser).catch(() => {});
    logoutCampusScholar();
    try {
      localStorage.removeItem('lumixora_user');
      localStorage.removeItem('lumixora_isAuthenticated');
    } catch (e) {}
    signOut(auth).catch((err) => console.warn("Firebase signout error:", err));
    supabase.auth.signOut().catch(() => {});
  };

  const renderContent = () => {
    const isF = user?.role === 'founder' || user?.email?.toLowerCase() === 'founder@lumixora.com';
    if (isF && (activeTab === 'founder-portal' || activeTab === 'founder-audit' || activeTab === 'logins')) {
      return <FounderPortal user={user} setActiveTab={handleTabChange} />;
    }

    if (isCampusSubdomain()) {
      return <CampusPlacementCommander user={user} setActiveTab={handleTabChange} onLogout={handleLogout} />;
    }

    if (isGprecPlacementSubdomain() && !isAllowedGprecPlacementTab(activeTab)) {
      return <AiPlacementCommander user={user} setActiveTab={handleTabChange} />;
    }
    // 0. Dedicated TPO & Faculty Subdomain Enforcer: SHOW ONLY TPO AND FACULTY
    if (isTpoSubdomain()) {
      switch (activeTab) {
        case 'student-database':
        case 'student-placement-db':
        case 'placement-database':
          return <StudentPlacementDatabase user={user} setActiveTab={handleTabChange} />;
        case 'faculty-portal':
          return <FacultyPortal user={user} setActiveTab={handleTabChange} />;
        case 'contact':
          return <ContactUs user={user} />;
        case 'report-bug':
          return <ReportBug user={user} />;
        case 'tpo-dashboard':
        case 'tpo-analytics':
        case 'placement-officer':
        default:
          return <GprecTpoPortal user={user} setActiveTab={handleTabChange} />;
      }
    }

    // 1. Dedicated GPREC Placement Suite Enforcer: SHOW ONLY PLACEMENT PORTALS
    if (isGprecPlacementSubdomain()) {
      switch (activeTab) {
        case 'ai-commander':
        case 'placement-commander':
          return <AiPlacementCommander user={user} setActiveTab={handleTabChange} initialNav={activeTab} embedded={!isGprecOnlySubdomain(user)} onLogout={handleLogout} />;
        case 'tech-pulse':
        case 'tech-news':
        case 'jobs-radar':
        case 'tech-radar':
          return <AiPlacementCommander user={user} setActiveTab={handleTabChange} initialNav="tech_pulse" embedded={!isGprecOnlySubdomain(user)} onLogout={handleLogout} />;
        case 'speakverse':
        case 'speak-verse':
        case 'lumixora-speakverse':
        case 'speaking-coach':
          return <SpeakVersePortal user={user} setActiveTab={handleTabChange} />;
        case 'interview':
        case 'mock-interview':
        case 'ai-interview':
        case 'interview-room':
          return <AiMockInterviewRoom user={user} setActiveTab={handleTabChange} />;
        case 'coding-practice':
          return <CodingPractice setSelectedProblem={setSelectedProblem} setActiveTab={setActiveTab} user={user} />;
        case 'code-cinema':
        case 'cinema':
          return <CodeCinema setActiveTab={handleTabChange} user={user} />;
        case 'code-editor':
          return <CodeEditorPage problem={selectedProblem} setActiveTab={setActiveTab} user={user} />;
        case 'test-portal':
        case 'tests':
        case 'assignments':
        case 'tests-assignments':
          return <TestPortal user={user} setActiveTab={handleTabChange} />;
        case 'previous-papers':
        case 'company-papers':
        case 'placement-papers':
          return <PreviousPapersPortal user={user} setActiveTab={handleTabChange} setSelectedProblem={setSelectedProblem} />;
        case 'aptitude-arena':
        case 'aptitude':
          return <AptitudeArena user={user} isFounder={user?.role === "founder"} />;
        case 'resume':
        case 'ai-resume':
          return <ResumeCreator user={user} setActiveTab={handleTabChange} />;
        case 'certificates':
        case 'proof-of-skill':
        case 'badges':
        case 'credentials':
          return <ProofOfSkillCertificates user={user} setActiveTab={handleTabChange} />;
        case 'alumni':
        case 'alumni-referrals':
        case 'alumni-bridge':
        case 'referrals':
          return <AlumniReferralBridge user={user} setActiveTab={handleTabChange} />;
        case 'career-roadmap':
        case 'career-roles':
          return <CareerRoadmap user={user} setActiveTab={handleTabChange} />;
        case 'future-twin':
        case 'twin':
        case 'ai-twin':
        case 'ai-future-twin':
          return <AiPlacementCommander user={user} setActiveTab={handleTabChange} />;
        case 'internships':
        case 'internship':
          return <InternshipPortal user={user} setActiveTab={handleTabChange} />;
        case 'tpo-dashboard':
        case 'tpo-analytics':
        case 'placement-officer':
          if (user?.isOfficer || user?.isDean || user?.email === 'dean.placements@gprec.ac.in' || user?.email === 'srikanth.csm@gprec.ac.in') {
            return <GprecTpoPortal user={user} setActiveTab={handleTabChange} />;
          }
          return <AiPlacementCommander user={user} setActiveTab={handleTabChange} />;
        case 'student-database':
        case 'student-placement-db':
        case 'placement-database':
          if (user?.isOfficer || user?.isDean || user?.email === 'dean.placements@gprec.ac.in' || user?.email === 'srikanth.csm@gprec.ac.in') {
            return <StudentPlacementDatabase user={user} setActiveTab={handleTabChange} />;
          }
          return <AiPlacementCommander user={user} setActiveTab={handleTabChange} />;
        case 'faculty-portal':
          if (user?.isOfficer || user?.isDean || user?.role === 'faculty') {
            return <FacultyPortal user={user} setActiveTab={handleTabChange} />;
          }
          return <AiPlacementCommander user={user} setActiveTab={handleTabChange} />;
        case 'contact':
          return <ContactUs user={user} />;
        case 'report-bug':
          return <ReportBug user={user} />;
        case 'verify':
        case 'verify-cert':
        case 'cert-verify':
          return <PublicCertificateVerification onBack={() => handleTabChange("ai-commander")} />;
        default:
          // Unrelated portals (tasks, doubts, notes, clubs, games, courses, simulations, attendance, dashboard, etc.)
          // CAN NEVER RENDER ON GPREC PLACEMENT SUBDOMAIN! Redirect to Placement Commander!
          return <AiPlacementCommander user={user} setActiveTab={handleTabChange} />;
      }
    }

    switch (activeTab) {
      case 'dashboard':
      case 'home': {
        const isOff = user?.isOfficer || user?.isDean || user?.email === 'dean.placements@gprec.ac.in' || user?.email === 'srikanth.csm@gprec.ac.in';
        if (isOff) return <GprecTpoPortal user={user} setActiveTab={handleTabChange} />;
        if (isCampusSubdomain()) {
          return <CampusPlacementCommander user={user} setActiveTab={handleTabChange} onLogout={handleLogout} />;
        }
        if (isGprecPlacementSubdomain()) {
          return <AiPlacementCommander user={user} setActiveTab={handleTabChange} />;
        }
        return <StudentOsHome user={user} setActiveTab={handleTabChange} />;
      }
      case 'learn':
      case 'build':
      case 'career':
      case 'explore':
        return <StudentOsHubs destination={activeTab} setActiveTab={handleTabChange} />;
      case 'all-portals':
        return <AllPortalsView setActiveTab={handleTabChange} />;
      case 'interview':
      case 'mock-interview':
      case 'ai-interview':
      case 'interview-room':
        return <AiMockInterviewRoom user={user} setActiveTab={handleTabChange} />;
      case 'certificates':
      case 'proof-of-skill':
      case 'badges':
      case 'credentials':
        return <ProofOfSkillCertificates user={user} setActiveTab={handleTabChange} />;
      case 'alumni':
      case 'alumni-referrals':
      case 'alumni-bridge':
      case 'referrals':
        return <AlumniReferralBridge user={user} setActiveTab={handleTabChange} />;
      case 'compass':
      case 'evolution':
      case 'mission-control':
      case 'journey':
      case 'my-journey':
      case 'student-os':
        return <LumixoraStudentOsPortal user={user} setActiveTab={handleTabChange} onOpenOnboarding={() => setShowOnboarding(true)} />;
      case 'foundationverse':
      case 'programming-academy':
      case 'academy':
      case 'code-academy':
        return <FoundationverseAcademy user={user} setActiveTab={handleTabChange} />;
      case 'skill-genome':
      case 'genome':
      case 'skills-graph':
      case 'skill-graph':
        return <SkillGenomeGraph user={user} setActiveTab={handleTabChange} />;
      case 'ai-commander':
      case 'placement-commander':
      case 'future-twin':
      case 'twin':
      case 'ai-twin':
      case 'ai-future-twin':
      case 'careerverse':
        return <LumixoraPlacementCommander user={user} setActiveTab={handleTabChange} onLogout={handleLogout} />;
      case 'tech-pulse':
      case 'tech-news':
      case 'jobs-radar':
      case 'tech-radar':
        return <LumixoraTechPulse user={user} setActiveTab={handleTabChange} />;
      case 'coding-practice':
        return <CodingPractice setSelectedProblem={setSelectedProblem} setActiveTab={setActiveTab} user={user} />;
      case 'code-cinema':
      case 'cinema':
        return <CodeCinema setActiveTab={handleTabChange} user={user} />;
      case 'code-editor':
        return <CodeEditorPage problem={selectedProblem} setActiveTab={setActiveTab} user={user} />;
      case 'hackathons':
        return <HackathonPortal user={user} setActiveTab={handleTabChange} />;
      case 'doubts':
        return <DoubtSolving user={user} />;
      case 'notes':
        return <NotesPlatform user={user} setActiveTab={handleTabChange} />;
      case 'previous-papers':
      case 'drive-papers':
      case 'placement-papers':
      case 'company-papers':
        return <PreviousPapersPortal user={user} setActiveTab={handleTabChange} setSelectedProblem={setSelectedProblem} />;
      case 'videos':
      case 'video-lectures':
      case 'video-portal':
        return <LearningHub user={user} setActiveTab={handleTabChange} initialTab="videos" />;
      case 'tasks':
        return <TaskManager user={user} />;
      case 'courses':
      case 'courses-portal':
      case 'all-courses':
      case 'curriculum-portal':
        return <CoursesPortal user={user} setActiveTab={handleTabChange} />;
      case 'boloclass':
      case 'openmaic':
      case 'openmaic-classroom':
      case 'ai-classroom':
      case 'interactive-classroom':
        return <BoloClassPortal user={user} setActiveTab={handleTabChange} />;
      case 'edupulse':
      case 'eduplus':
      case 'test-to-action':
        return <Dashboard user={user} setActiveTab={handleTabChange} />;
      case 'speakverse':
      case 'speak-verse':
      case 'lumixora-speakverse':
      case 'speaking-coach':
        return <SpeakVersePortal user={user} setActiveTab={handleTabChange} />;
      case 'projectverse':
      case 'project-verse':
      case 'projects-hub':
        return <ProjectShowcase user={user} setActiveTab={handleTabChange} />;
      case 'relay':
      case 'lumixora-relay':
      case 'fusion':
      case 'project-dna':
        return <Dashboard user={user} setActiveTab={handleTabChange} />;
      case 'internship':
      case 'internships':
      case 'internship-portal':
      case 'apply-internship':
        return <InternshipPortal user={user} setActiveTab={handleTabChange} />;
      case 'intern-portal':
      case 'interns':
      case 'intern-workspace':
      case 'intern-hub':
      case 'intern-cohort':
        return <LumixoraInternPortal user={user} setActiveTab={handleTabChange} />;
      case 'learning-hub':
      case 'learning':
      case 'resource-academy':
      case 'subjects':
      case 'curriculum':
        return <LearningHub user={user} setActiveTab={handleTabChange} initialTab="resources" />;
      case 'career-roadmap':
        return <CareerRoadmap user={user} />;
      case 'aptitude':
      case 'aptitude-arena':
        return <AptitudeArena user={user} isFounder={user?.role === 'founder'} />;
      case 'simulations':
      case 'simulation':
        return <SimulationPortal user={user} />;
      case 'contribute':
      case 'notes-contribute':
      case 'contribute-notes':
        return <ContributeNotes user={user} setActiveTab={handleTabChange} />;
      case 'contact':
        return <ContactUs user={user} />;
      case 'mentor':
      case 'personal-mentor':
      case 'lumina':
        return <PersonalMentor user={user} setActiveTab={handleTabChange} />;
      case 'study-with-me':
      case 'study-room':
        return <Dashboard user={user} setActiveTab={handleTabChange} />;
      case 'portfolio':
      case 'scholar-portfolio':
      case 'projects':
      case 'project-showcase':
        return <ProjectShowcase user={user} setActiveTab={handleTabChange} />;
      case 'grievance':
      case 'grievances':
        return <GrievancePortal user={user} setActiveTab={handleTabChange} />;
      case 'report-bug':
        return <ReportBug user={user} />;
      case 'life-replay':
        return <Dashboard user={user} setActiveTab={handleTabChange} />;
      case 'test-portal':
      case 'tests':
      case 'assignments':
      case 'tests-assignments':
        return <TestPortal user={user} setActiveTab={handleTabChange} />;
      case 'assigned-tasks':
        return <Dashboard user={user} setActiveTab={handleTabChange} />;
      case 'attendance':
        return <AttendancePortal user={user} />;
      case 'resume':
      case 'resume-creator':
      case 'resume-builder':
        return <ResumeCreator user={user} setActiveTab={handleTabChange} />;
      case 'clubs':
      case 'clubs-portal':
      case 'all-clubs':
        if (isTpoSubdomain()) return <GprecTpoPortal user={user} setActiveTab={handleTabChange} />;
        if (isGprecPlacementSubdomain()) return <AiPlacementCommander user={user} setActiveTab={handleTabChange} />;
        return <ClubsPortal user={user} setActiveTab={handleTabChange} />;
      case 'cad':
      case 'cad-club':
      case 'cad-english-club':
      case 'cad&englishclub':
      case 'cadenglishclub':
        return <ClubsPortal user={user} setActiveTab={handleTabChange} />;
      case 'marketplace':
        return <Marketplace user={user} setActiveTab={handleTabChange} />;
      case 'student-offers':
      case 'student-perks':
      case 'perks':
      case 'offers':
      case 'tools':
      case 'developer-pack':
      case 'student-discounts':
        return <StudentOffersPortal user={user} setActiveTab={handleTabChange} />;
      case 'community':
        return <ClubsPortal user={user} setActiveTab={handleTabChange} />;
      case 'verify':
      case 'verify-cert':
      case 'cert-verify':
      case 'credential-verify':
        const certHash = window.location.hash.substring(1);
        const certIdFromHash = certHash.split('/')[1] || '';
        return <PublicCertificateVerification certId={certIdFromHash} onBack={() => handleTabChange('dashboard')} />;
      case 'team-workspace':
      case 'team-os':
      case 'team-portal':
      case 'teammate-portal':
        return <TeamWorkspacePortal user={user} setActiveTab={handleTabChange} />;
      case 'our-team':
      case 'team':
      case 'team-leads':
      case 'lumixora-team':
      case 'team-members':
      case 'core-team':
        return <OurTeamPortal user={user} setActiveTab={handleTabChange} />;
      case 'tpo-dashboard':
      case 'tpo-analytics':
      case 'placement-officer':
        return <GprecTpoPortal user={user} setActiveTab={handleTabChange} />;
      case 'student-database':
      case 'student-placement-db':
      case 'placement-database':
        return <StudentPlacementDatabase user={user} setActiveTab={handleTabChange} />;
      case 'faculty-portal':
        const isFacultyUser = user?.role === 'faculty' || user?.role === 'mentor' || user?.role === 'founder' || user?.email?.toLowerCase() === 'founder@lumixora.com' || user?.isOfficer || user?.isDean || user?.email === 'dean.placements@gprec.ac.in' || user?.email === 'srikanth.csm@gprec.ac.in';
        if (isFacultyUser) {
          return <FacultyPortal user={user} setActiveTab={handleTabChange} />;
        }
        return <Dashboard setActiveTab={setActiveTab} user={user} />;
      case 'founder-portal':
        const isF = user?.role === 'founder' || 
                    user?.email?.toLowerCase() === 'founder@lumixora.com'  ;
        if (isF) {
          return <FounderPortal user={user} setActiveTab={handleTabChange} />;
        }
        return <Dashboard setActiveTab={setActiveTab} user={user} />;
      default:
        const isOffDefault = user?.isOfficer || user?.isDean || user?.email === 'dean.placements@gprec.ac.in' || user?.email === 'srikanth.csm@gprec.ac.in';
        if (isOffDefault) return <GprecTpoPortal user={user} setActiveTab={handleTabChange} />;
        if (isGprecPlacementSubdomain()) return <AiPlacementCommander user={user} setActiveTab={handleTabChange} />;
        return <Dashboard setActiveTab={handleTabChange} user={user} />;
    }
  };

  if (lockedAccountInfo && !isCampusSubdomain()) {
    return (
      <ThemeProvider>
        <ToastProvider>
          <CursorGlow />
          {renderLockedAccountModal()}
        </ToastProvider>
      </ThemeProvider>
    );
  }

  if (!isAuthenticated) {
    const lowerHash = currentHash;
    // Direct standalone access to Founder Executive Console (#founder-login, #founder-portal, #founder)
    if (isGprecPlacementSubdomain() && (lowerHash.includes('founder-login') || lowerHash.includes('founder-portal') || lowerHash.includes('founder'))) {
      return (
        <ThemeProvider>
          <ToastProvider>
            <CursorGlow />
            <FounderLoginModal 
              isOpen={true} 
              onClose={() => { window.location.hash = ''; }} 
              onLoginSuccess={(founderUser) => {
                handleLogin(founderUser);
                setActiveTab('founder-portal');
              }} 
            />
          </ToastProvider>
        </ThemeProvider>
      );
    }

    
    // Public Lumixora Credential Verification URL (lumixora.in/verify, #verify, #verify-cert/...)
    const isVerifyPath = typeof window !== 'undefined' && (
      window.location.pathname.toLowerCase() === '/verify' ||
      window.location.pathname.toLowerCase().startsWith('/verify/')
    );
    if (isVerifyPath || lowerHash.includes('verify') || lowerHash.includes('cert-verify')) {
      return (
        <ThemeProvider>
          <ToastProvider>
            <CursorGlow />
            <PublicCertificateVerification onBack={() => { 
              if (typeof window !== 'undefined' && window.location.pathname.toLowerCase().startsWith('/verify')) {
                window.location.href = '/';
              } else {
                window.location.hash = ''; 
              }
            }} />
          </ToastProvider>
        </ThemeProvider>
      );
    }

    // Direct standalone access to BoloClass AI Classroom or boloclass subdomain
    const isBoloClassSubdomain = typeof window !== 'undefined' && window.location.hostname.toLowerCase().includes('boloclass');
    if (isBoloClassSubdomain || lowerHash.includes('boloclass') || lowerHash.includes('openmaic') || lowerHash.includes('ai-classroom')) {
      return (
        <ThemeProvider>
          <ToastProvider>
            <CursorGlow />
            <div className="min-h-screen bg-[#06070c] text-white p-2 md:p-6 space-y-4">
              <div className="flex items-center justify-between gap-4 p-3 rounded-2xl bg-black/60 border border-white/10 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <Realistic3DLogo size="sm" />
                  <div>
                    <span className="text-sm font-black text-white font-sora">Lumixora BoloClass</span>
                    <span className="ml-2 px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[10px] font-black border border-purple-500/30 uppercase">
                      AI Classroom
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a 
                    href="https://lumixora.in"
                    className="px-3.5 py-1.5 bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-bold rounded-xl transition-all border border-white/10 cursor-pointer flex items-center gap-1"
                  >
                    â† Lumixora Main
                  </a>
                  <button 
                    onClick={() => setShowLogin('student')} 
                    className="px-4 py-1.5 bg-gradient-to-r from-purple-500 to-indigo-500 hover:opacity-95 text-white text-xs font-black rounded-xl transition-all shadow-lg cursor-pointer"
                  >
                    Student Login
                  </button>
                </div>
              </div>
              <BoloClassPortal user={user || { name: 'Scholar Guest', email: 'guest_scholar' }} setActiveTab={handleTabChange} />
            </div>
            {renderUpdateModal()}
          </ToastProvider>
        </ThemeProvider>
      );
    }

    // Direct standalone access to All Courses & Diplomas
    if (lowerHash.includes('courses') || lowerHash.includes('all-courses')) {
      return (
        <ThemeProvider>
          <ToastProvider>
            <CursorGlow />
            <div className="min-h-screen bg-[#030712] text-white p-2 md:p-6 space-y-4">
              <div className="flex items-center justify-between gap-4 p-3 rounded-2xl bg-black/60 border border-white/10 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <Realistic3DLogo size="sm" />
                  <div>
                    <span className="text-sm font-black text-white font-sora">Lumixora Courses</span>
                    <span className="ml-2 px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px] font-black border border-cyan-500/30 uppercase">
                      Curricula & Diplomas
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => { window.location.hash = ''; }} 
                    className="px-3.5 py-1.5 bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-bold rounded-xl transition-all border border-white/10 cursor-pointer"
                  >
                    â† Home
                  </button>
                  <button 
                    onClick={() => setShowLogin('student')} 
                    className="px-4 py-1.5 bg-gradient-to-r from-cyan-400 to-blue-600 hover:opacity-95 text-black text-xs font-black rounded-xl transition-all shadow-lg cursor-pointer"
                  >
                    Student Login
                  </button>
                </div>
              </div>
              <CoursesPortal user={user || { name: 'Scholar Guest', email: 'guest_scholar' }} setActiveTab={handleTabChange} />
            </div>
            {renderUpdateModal()}
          </ToastProvider>
        </ThemeProvider>
      );
    }

    // Direct standalone access to Proof-of-Skill Certificates
    if (lowerHash.includes('certificates') || lowerHash.includes('proof-of-skill')) {
      return (
        <ThemeProvider>
          <ToastProvider>
            <CursorGlow />
            <div className="min-h-screen bg-[#030712] text-white p-2 md:p-6 space-y-4">
              <div className="flex items-center justify-between gap-4 p-3 rounded-2xl bg-black/60 border border-white/10 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <Realistic3DLogo size="sm" />
                  <div>
                    <span className="text-sm font-black text-white font-sora">Lumixora Certificates</span>
                    <span className="ml-2 px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-black border border-emerald-500/30 uppercase">
                      Proof-of-Skill
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => { window.location.hash = ''; }} 
                    className="px-3.5 py-1.5 bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-bold rounded-xl transition-all border border-white/10 cursor-pointer"
                  >
                    â† Home
                  </button>
                  <button 
                    onClick={() => setShowLogin('student')} 
                    className="px-4 py-1.5 bg-gradient-to-r from-emerald-400 to-cyan-500 hover:opacity-95 text-black text-xs font-black rounded-xl transition-all shadow-lg cursor-pointer"
                  >
                    Student Login
                  </button>
                </div>
              </div>
              <ProofOfSkillCertificates user={user || { name: 'Scholar Guest', email: 'guest_scholar' }} setActiveTab={handleTabChange} />
            </div>
            {renderUpdateModal()}
          </ToastProvider>
        </ThemeProvider>
      );
    }

    // Direct standalone public access to LUMIXORA INTERN PORTAL & UNIQUE LOGIN SYSTEM
    if (lowerHash.includes('intern-portal') || lowerHash.includes('intern-workspace') || lowerHash.includes('interns') || lowerHash.includes('intern-hub') || lowerHash.includes('intern-login')) {
      return (
        <ThemeProvider>
          <ToastProvider>
            <div className="min-h-screen bg-[#06080e] text-slate-100 p-2 md:p-6 space-y-4">
              <div className="max-w-[1720px] mx-auto space-y-4">
                <LumixoraInternPortal 
                  user={user} 
                  setActiveTab={handleTabChange} 
                  onBackHome={() => {
                    try {
                      localStorage.removeItem('lumixora_intern_active_session');
                      sessionStorage.removeItem('lumixora_intern_active_session');
                    } catch (e) {}
                    window.location.hash = '';
                    handleTabChange('dashboard');
                  }}
                  forceLogin={lowerHash.includes('intern-login')}
                />
              </div>
            </div>
            {renderUpdateModal()}
          </ToastProvider>
        </ThemeProvider>
      );
    }

    // Direct standalone public access to LUMIXORA INTERNSHIP PORTAL (Batch 01)
    if (lowerHash.includes('internship') || lowerHash.includes('apply-internship')) {
      return (
        <ThemeProvider>
          <ToastProvider>
            <div className="min-h-screen bg-[#F7F8FC] text-[#17172B] p-2 md:p-6 space-y-4">
              <div className="max-w-7xl mx-auto space-y-4">
                <InternshipPortal user={user || { name: 'Guest Candidate', email: 'applicant@lumixora.in', role: 'student' }} setActiveTab={handleTabChange} />
              </div>
            </div>
            {renderUpdateModal()}
          </ToastProvider>
        </ThemeProvider>
      );
    }

    // Direct standalone public access to Lumina - Personal AI Mentor (#mentor, #personal-mentor, #lumina)
    if (lowerHash.includes('mentor') || lowerHash.includes('lumina')) {
      return (
        <ThemeProvider>
          <ToastProvider>
            <PersonalMentor 
              user={user || { name: 'Scholar Guest', email: 'guest@lumixora.in', role: 'student' }} 
              setActiveTab={handleTabChange} 
              onBackHome={() => {
                window.location.hash = '';
                handleTabChange('dashboard');
              }}
            />
            {renderUpdateModal()}
          </ToastProvider>
        </ThemeProvider>
      );
    }


    if (showLogin) {
      if (showLogin === 'intern') {
        return (
          <ThemeProvider>
            <ToastProvider>
              <CursorGlow />
              <button 
                onClick={() => {
                  try {
                    localStorage.removeItem('lumixora_intern_active_session');
                    sessionStorage.removeItem('lumixora_intern_active_session');
                  } catch (e) {}
                  setShowLogin(null);
                }} 
                className="fixed top-6 right-6 z-[99999] group px-4 py-2 bg-zinc-950/80 hover:bg-zinc-900 text-zinc-300 hover:text-white text-xs font-mono font-semibold rounded-full backdrop-blur-2xl transition-all border border-white/20 flex items-center gap-2 shadow-2xl cursor-pointer"
                title="Return to Lumixora Home"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-zinc-400 group-hover:text-white" />
                <span>Back to Home</span>
              </button>
              <div className="min-h-screen bg-[#06080e] text-slate-100 p-2 md:p-6 space-y-4">
                <div className="max-w-[1720px] mx-auto space-y-4">
                  <LumixoraInternPortal 
                    user={user} 
                    setActiveTab={handleTabChange} 
                    onBackHome={() => {
                      try {
                        localStorage.removeItem('lumixora_intern_active_session');
                        sessionStorage.removeItem('lumixora_intern_active_session');
                      } catch (e) {}
                      setShowLogin(null);
                    }} 
                    forceLogin={true} 
                  />
                </div>
              </div>
              {renderUpdateModal()}
            </ToastProvider>
          </ThemeProvider>
        );
      }
      return (
        <ThemeProvider>
          <ToastProvider>
            <CursorGlow />
            <button 
              onClick={() => setShowLogin(null)} 
              className="fixed bottom-6 right-6 z-[99999] group px-4 py-2 bg-zinc-950/70 hover:bg-zinc-900/90 text-zinc-400 hover:text-white text-xs font-mono font-semibold tracking-wider uppercase rounded-full backdrop-blur-2xl transition-all duration-300 border border-white/[0.08] hover:border-white/20 flex items-center gap-2 shadow-2xl hover:scale-105 active:scale-95 cursor-pointer"
              title="Return to Lumixora Home"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-zinc-400 group-hover:text-white group-hover:-translate-x-0.5 transition-all" />
              <span>Back to Home</span>
            </button>
            <Suspense fallback={<PortalFallback />}><AuthPortal onLogin={handleLogin} mode={showLogin} onBackHome={() => setShowLogin(null)} /></Suspense>
            {renderLockedAccountModal()}
            {renderUpdateModal()}
          </ToastProvider>
        </ThemeProvider>
      );
    }
    // 0. Dedicated TPO & Faculty Command Center Landing Page (when visiting tpo.lumixora.in without being logged in)
    if (isTpoSubdomain()) {
      return (
        <ThemeProvider>
          <ToastProvider>
            <CursorGlow />
            <Suspense fallback={<PortalFallback />}>
              <TpoPortalLanding 
                onLoginClick={(role) => {
                  setGprecLoginRole(role || 'officer');
                  setShowGprecLogin(true);
                }}
              />
            </Suspense>
            <GprecPlacementLoginModal
              isOpen={showGprecLogin}
              defaultRole={gprecLoginRole || "officer"}
              hideOfficerTab={false}
              onClose={() => setShowGprecLogin(false)}
              onLoginSuccess={(verifiedUser) => {
                setShowGprecLogin(false);
                handleLogin(verifiedUser);
              }}
            />
            {renderUpdateModal()}
          </ToastProvider>
        </ThemeProvider>
      );
    }

    // Campus Universal Placement Suite Landing Page (when visiting campus.lumixora.in without being logged in)
    if (isCampusSubdomain()) {
      return (
        <ThemeProvider>
          <ToastProvider>
            <CursorGlow />
            <Suspense fallback={<PortalFallback />}>
              <CampusPlacementLanding
                onEnterPortal={(portalId) => {
                  setShowCampusLogin(true);
                }}
                onLoginClick={() => {
                  setShowCampusLogin(true);
                }}
              />
            </Suspense>
            <CampusPlacementLoginModal
              isOpen={showCampusLogin}
              onClose={() => setShowCampusLogin(false)}
              onLoginSuccess={(verifiedUser) => {
                setShowCampusLogin(false);
                handleLogin(verifiedUser);
              }}
            />
            {renderUpdateModal()}
          </ToastProvider>
        </ThemeProvider>
      );
    }

    // GPREC Placement Suite Landing Page (when visiting gprec.lumixora.in without being logged in)
    if (isGprecPlacementSubdomain()) {
      return (
        <ThemeProvider>
          <ToastProvider>
            <CursorGlow />
            <Suspense fallback={<PortalFallback />}>
              <GprecPlacementLanding 
                onEnterPlacement={(portalId) => {
                  if (portalId === 'founder-login') {
                    setShowFounderLogin(true);
                    return;
                  }
                  setActiveTab(portalId || 'ai-commander');
                  setGprecLoginRole(portalId === 'tpo-dashboard' ? 'officer' : 'student');
                  setShowGprecLogin(true);
                }}
                onLoginClick={(role) => {
                  if (role === 'founder') {
                    setShowFounderLogin(true);
                    return;
                  }
                  setGprecLoginRole(role || 'student');
                  setShowGprecLogin(true);
                }}
              />
            </Suspense>
            <GprecPlacementLoginModal
              isOpen={showGprecLogin}
              defaultRole="student"
              hideOfficerTab={true}
              onClose={() => setShowGprecLogin(false)}
              onLoginSuccess={(verifiedUser) => {
                handleLogin(verifiedUser);
              }}
            />
            <FounderLoginModal 
              isOpen={showFounderLogin} 
              onClose={() => setShowFounderLogin(false)} 
              onLoginSuccess={(founderUser) => {
                handleLogin(founderUser);
                setActiveTab('founder-portal');
              }} 
            />
            {renderUpdateModal()}
          </ToastProvider>
        </ThemeProvider>
      );
    }

    return (
      <ThemeProvider>
        <ToastProvider>
          <CursorGlow />
          <Suspense fallback={<PortalFallback />}><LandingPage onLoginClick={(type) => setShowLogin(type || 'student')} /></Suspense>
          {renderLockedAccountModal()}
          {renderUpdateModal()}
        </ToastProvider>
      </ThemeProvider>
    );
  }



  // ZERO-TOLERANCE SECURITY GATE: Completely block mounting or rendering of any workspace/data if unpaid
  if (user && !isExemptFromPayment(user) && !hasPaidCollegeFee(user) && user?.role !== 'intern' && !user?.isIntern && !isCampusSubdomain()) {
    return (
      <ThemeProvider>
        <ToastProvider>
          <CursorGlow />
          {renderLockedAccountModal()}
          <div className="fixed inset-0 bg-[#07070d] flex items-center justify-center p-4 z-[999999]">
            <CollegeAccessFeeModal
              isOpen={true}
              user={user}
              college={user.college || user.collegeName}
              mode="gate"
              onSuccess={(updatedUser) => {
                const finalized = { ...user, ...updatedUser, oneTimeFeePaid: true };
                setUser(finalized);
                localStorage.setItem('lumixora_user', JSON.stringify(finalized));
                if (finalized.email) {
                  try {
                    localStorage.setItem(`lumixora_fee_paid_${finalized.email.toLowerCase().trim()}`, 'true');
                  } catch (e) {}
                }
              }}
              onLogout={handleLogout}
            />
          </div>
        </ToastProvider>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <ToastProvider>
        <CursorGlow />
        {renderLockedAccountModal()}
        <GamificationProvider user={user} activeTab={activeTab}>
          <DataProvider>
            {showIntro && !isGprecPlacementSubdomain(user) && !isCampusSubdomain() && (
              <CinematicIntro onComplete={() => setShowIntro(false)} />
            )}
            <CursorCompanionModal
              isOpen={showCompanionModal}
              onClose={() => setShowCompanionModal(false)}
              onSelect={(styleId) => {
                try {
                  localStorage.setItem('lumixora_companion_decided', 'true');
                  if (styleId === 'off') {
                    localStorage.removeItem('lumixora_companion_v2_active');
                    localStorage.setItem('lumixora_cursor_glow', 'false');
                    localStorage.setItem('lumixora_cursor_mode', 'off');
                    window.dispatchEvent(new CustomEvent('lumixora_cursor_glow_toggle', { detail: { enabled: false, mode: 'off' } }));
                  } else {
                    localStorage.setItem('lumixora_companion_v2_active', 'true');
                    localStorage.setItem('lumixora_cursor_glow', 'true');
                    localStorage.setItem('lumixora_cursor_mode', styleId);
                    window.dispatchEvent(new CustomEvent('lumixora_cursor_glow_toggle', { detail: { enabled: true, mode: styleId } }));
                  }
                } catch (e) {}
              }}
            />
            {showTomAndJerryIntro && !isGprecPlacementSubdomain(user) && !isCampusSubdomain() && (
              <TomAndJerryIntro onClose={() => setShowTomAndJerryIntro(false)} onComplete={() => setShowTomAndJerryIntro(false)} />
            )}
            {(
              user?.role === 'intern' || 
              user?.isIntern || 
              Boolean(user?.internRoleId) || 
              (user?.email || '').toLowerCase().includes('intern') ||
              ['intern-portal', 'interns', 'intern-workspace', 'intern-hub', 'intern-cohort'].includes(activeTab) ||
              (typeof window !== 'undefined' && Boolean(localStorage.getItem('lumixora_intern_active_session') || sessionStorage.getItem('lumixora_intern_active_session')))
            ) ? (
              <div className="min-h-screen bg-[#06080e] text-slate-100 p-2 md:p-6 space-y-4">
                <div className="max-w-[1720px] mx-auto space-y-4">
                  <Suspense fallback={<PortalFallback />}>
                    <LumixoraInternPortal 
                      user={user} 
                      setActiveTab={handleTabChange} 
                      onLogout={handleLogout} 
                      onBackHome={() => {
                        handleTabChange('dashboard');
                      }}
                    />
                  </Suspense>
                </div>
              </div>
            ) : ['mentor', 'personal-mentor', 'lumina'].includes(activeTab) ? (
              <Suspense fallback={<PortalFallback />}>
                <PersonalMentor 
                  user={user} 
                  setActiveTab={handleTabChange} 
                  onBackHome={() => handleTabChange('dashboard')} 
                />
              </Suspense>
            ) : isGprecPlacementSubdomain() ? (
              <Suspense fallback={<PortalFallback />}>
                <AiPlacementCommander 
                  user={user} 
                  setActiveTab={handleTabChange} 
                  initialNav={activeTab} 
                  onLogout={handleLogout} 
                  embedded={false} 
                />
              </Suspense>
            ) : isCampusSubdomain() ? (
              <Suspense fallback={<PortalFallback />}>
                <CampusPlacementCommander 
                  user={user} 
                  setActiveTab={handleTabChange} 
                  onLogout={handleLogout} 
                />
              </Suspense>
            ) : (user?.role === 'intern' || user?.isIntern || Boolean(user?.internRoleId) || isFounderEmail(user?.email) || ['founder-portal', 'faculty-portal', 'intern-portal'].includes(activeTab)) ? (
              <MainLayout activeTab={activeTab} setActiveTab={handleTabChange} user={user} onUpdateUser={handleUpdateUser} onLogout={handleLogout} onExitApp={() => setShowExitModal(true)}>
                <Suspense fallback={<PortalFallback />}>
                  {renderContent()}
                </Suspense>
              </MainLayout>
            ) : (
              <StudentOsShell activeTab={activeTab} setActiveTab={handleTabChange} user={user} onLogout={handleLogout}>
                <Suspense fallback={<PortalFallback />}>
                  {renderContent()}
                </Suspense>
              </StudentOsShell>
            )}
            {renderUpdateModal()}
            {renderExitModal()}
            {!isGprecPlacementSubdomain(user) && !isCampusSubdomain() && (
              <PlatformTourModal isOpen={showTour} onClose={handleCloseTour} onNavigateTab={handleTabChange} user={user} />
            )}
            {!isGprecPlacementSubdomain(user) && !isCampusSubdomain() && (
              <LumixoraCompassOnboarding
                isOpen={showOnboarding}
                onClose={() => handleDismissOnboarding()}
                user={user}
                onComplete={(prefs) => handleDismissOnboarding(prefs)}
              />
            )}
          </DataProvider>
        </GamificationProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;







