import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import GlobalSearchModal from '../components/GlobalSearchModal';
import PlatformNavigatorChatbot from '../components/PlatformNavigatorChatbot';
import Realistic3DLogo from '../components/Realistic3DLogo';
import ScholarAvatar, { detectGenderFromName } from '../components/ScholarAvatar';
import { ALL_PORTALS, GPREC_PORTALS } from '../utils/portalMapping';
import { isGprecPlacementSubdomain, isTpoSubdomain, isGprecOnlySubdomain, isAllowedGprecPlacementTab } from '../utils/placementSubdomain';
import { 
  Search, Bell, Sparkles, AlertCircle, Menu, Camera, Save, X, Flame, 
  Coins, Sun, Moon, ArrowLeft, ArrowRight, GraduationCap, LogOut, Code, Users, Home, Power, ShoppingCart,
  Bot, Award, HelpCircle, BookOpen, CheckSquare, UserCheck, Rocket, FileText,
  Building2, Check, Plus, Layers, Trophy, CheckCircle2, TrendingUp, Download, 
  FileSpreadsheet, Activity, ChevronRight, Terminal, Star, Target, Code2, GitFork, Briefcase, Sliders,
  MessageSquare, MessageCircle, PanelLeftClose, PanelLeftOpen, Compass
} from 'lucide-react';

import { auth, db, storage } from '../config/firebase';
import { supabase } from '../config/supabase';
import { updateProfile } from 'firebase/auth';
import { doc, setDoc, collection, onSnapshot, getDocs, query, where } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useToast } from '../context/ToastContext';
import { useGamification } from '../context/GamificationContext';
import { useTheme } from '../context/ThemeContext';
import { FRAMES, ALL_ACHIEVEMENTS, getPlacementTier } from '../services/gamificationService';
import { DEFAULT_COLLEGES, resolveCollegeLogo, mergeCollegesWithDefaults } from '../data/collegesData';

const QUICK_FEATURES = [
  { id: 'dashboard', label: 'Today (Hub)', icon: Home, highlight: true },
  { id: 'compass', label: 'Student OS', icon: Compass, highlight: true },
  { id: 'coding-practice', label: 'Code Arena', icon: Code },
  { id: 'ai-commander', label: 'Placement', icon: Briefcase },
  { id: 'learning-hub', label: 'Learnverse', icon: BookOpen },
  { id: 'previous-papers', label: 'Papers & Predictor', icon: FileText, highlight: true },
  { id: 'projects', label: 'Buildverse', icon: Rocket },
  { id: 'resume', label: 'AI Resume PDF', icon: FileText },
  { id: 'test-portal', label: 'Tests Hub', icon: Award },
  { id: 'doubts', label: 'Doubt Solver', icon: HelpCircle },
  { id: 'marketplace', label: 'Marketplace', icon: ShoppingCart },
  { id: 'clubs', label: 'Clubs & CAD', icon: Users },
  { id: 'attendance', label: 'Attendance', icon: UserCheck },
];

export default function MainLayout({ children, activeTab, setActiveTab, user, onUpdateUser, onLogout, onExitApp }) {
  const isIntern = user?.role === 'intern' || 
                   user?.isIntern || 
                   Boolean(user?.internRoleId) || 
                   (user?.email || '').toLowerCase().includes('intern') ||
                   activeTab === 'intern-portal';
  const { addToast } = useToast();
  const { theme, toggleTheme } = useTheme();
  const [showGlobalSearch, setShowGlobalSearch] = useState(false);
  const [showNavigatorBot, setShowNavigatorBot] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showCountdown, setShowCountdown] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('lumixora_sidebar_collapsed') === 'true';
    } catch (_) {
      return false;
    }
  });

  const toggleSidebarCollapsed = () => {
    setSidebarCollapsed(prev => {
      const next = !prev;
      try {
        localStorage.setItem('lumixora_sidebar_collapsed', String(next));
      } catch (_) {}
      return next;
    });
  };
  const [cursorGlowEnabled, setCursorGlowEnabled] = useState(() => {
    try {
      const userActive = localStorage.getItem('lumixora_companion_v2_active');
      const savedGlow = localStorage.getItem('lumixora_cursor_glow');
      const savedMode = localStorage.getItem('lumixora_cursor_mode');
      return userActive === 'true' && savedGlow === 'true' && savedMode && savedMode !== 'off';
    } catch (e) {
      return false;
    }
  });

  const [cursorStyle, setCursorStyle] = useState(() => {
    try {
      return localStorage.getItem('lumixora_cursor_mode') || 'off';
    } catch (e) {
      return 'off';
    }
  });

  const [showCursorMenu, setShowCursorMenu] = useState(false);
  const [cursorTab, setCursorTab] = useState('all');
  const [cursorSearch, setCursorSearch] = useState('');

  const ALL_CURSOR_STYLES = [
    { id: 'naruto', name: '🦊 Naruto Nine-Tails Rasengan', desc: 'Nine-Tails fox red chakra flames & spinning blue Rasengan orb!', cat: 'cartoons' },
    { id: 'goku', name: '⚡ Goku Super Saiyan Kamehameha', desc: 'Fiery golden Super Saiyan aura with lightning arcs & Kamehameha beam!', cat: 'cartoons' },
    { id: 'oggy', name: '🐱🪳 Oggy & Cockroaches Chase', desc: 'Oggy chases Joey, Dee Dee & Marky with flyswatter pop stars!', cat: 'cartoons' },
    { id: 'kdrama', name: '🌸 K-Drama Romantic Hearts', desc: 'Glowing pink hearts, falling Sakura cherry blossom petals & romantic aura!', cat: 'cartoons' },
    { id: 'spiderman', name: '🕷️ Spider-Man Web Launcher', desc: 'Neon red & blue web threads with spider-sense pulse rings!', cat: 'cartoons' },
    { id: 'spongebob', name: '🧽 SpongeBob & Jellyfish Bubble', desc: 'SpongeBob flying on jellyfish emitting ocean bubbles & Krabby Patty stars!', cat: 'cartoons' },
    { id: 'demon_slayer', name: '⚔️ Demon Slayer Sun Breathing', desc: 'Rengoku Sun Breathing golden-red fire dragon blade trail!', cat: 'cartoons' },
    { id: 'cinema_drama', name: '🎬 Cinema & K-Pop Drama Spotlight', desc: 'Golden Hollywood spotlight beam, camera flash sparkles & musical notes!', cat: 'cartoons' },
    { id: 'tom_and_jerry', name: '🐱🐭 Tom & Jerry Cartoon Chase', desc: 'Tom & Jerry chase across screen with cartoon sparks', cat: 'cartoons' },
    { id: 'pikachu', name: '⚡ Pikachu Electrical Surge', desc: 'Pikachu runs beside cursor with yellow electrical sparks', cat: 'cartoons' },
    { id: 'doraemon', name: '🌀 Doraemon Magic Gadgets', desc: 'Doraemon flies on Bamboo Copter emitting magic sparkles', cat: 'cartoons' },
    { id: 'shinchan', name: '🕶️ Shinchan Mischief Runner', desc: 'Shinchan scurries emitting Action Kamen laser beams', cat: 'cartoons' },
    { id: 'ben10', name: '🛸 Ben 10 Omnitrix Matrix', desc: 'Ben 10 with glowing green Omnitrix pulse aura', cat: 'cartoons' },
    { id: 'bheem', name: '🦾 Chhota Bheem Power Ladoo', desc: 'Chhota Bheem with golden Ladoo energy rings', cat: 'cartoons' },
    { id: 'quantum_plasma', name: '🌌 Cyber Quantum Plasma Dragon', desc: 'Glowing cyan & purple energy rings, orbital laser trail & plasma sparks!', cat: 'cyber' },
    { id: 'fire_phoenix', name: '🔥 Golden Phoenix Fire Stream', desc: 'Spinning golden flames, fiery embers & sparkling stardust tail!', cat: 'cyber' },
    { id: 'matrix_rain', name: '🌌 Cyberpunk Matrix Rain', desc: 'Falling green digital matrix code stream', cat: 'cyber' },
    { id: 'neon_spotlight', name: '✨ Cosmic Fluid Spotlight', desc: 'Fluid multi-color ambient lighting', cat: 'cyber' },
    { id: 'fluid_comet', name: '⚡ Fluid Neon Comet Trail', desc: 'Silky glowing laser ribbon with stardust', cat: 'minimal' },
    { id: 'magnetic_ring', name: '🎯 Minimal Magnetic Ring', desc: 'Clean dot with elastic glass follower ring', cat: 'minimal' }
  ];

  const filteredCursorStyles = ALL_CURSOR_STYLES.filter(s => {
    const matchesCat = cursorTab === 'all' || s.cat === cursorTab;
    const matchesSearch = !cursorSearch || s.name.toLowerCase().includes(cursorSearch.toLowerCase()) || s.desc.toLowerCase().includes(cursorSearch.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleSelectCursorStyle = (styleId) => {
    if (styleId === 'off') {
      setCursorGlowEnabled(false);
      try { localStorage.setItem('lumixora_cursor_glow', 'false'); } catch(e){}
      window.dispatchEvent(new CustomEvent('lumixora_cursor_glow_toggle', { detail: { enabled: false } }));
      addToast({ message: 'Visual effects turned OFF', type: 'info' });
    } else {
      setCursorGlowEnabled(true);
      setCursorStyle(styleId);
      try {
        localStorage.setItem('lumixora_companion_v2_active', 'true');
        localStorage.setItem('lumixora_cursor_glow', 'true');
        localStorage.setItem('lumixora_cursor_mode', styleId);
      } catch(e){}
      window.dispatchEvent(new CustomEvent('lumixora_cursor_glow_toggle', { detail: { enabled: true, mode: styleId } }));
      const found = ALL_CURSOR_STYLES.find(s => s.id === styleId);
      addToast({ message: `Effect Activated: ${found?.name || styleId}`, type: 'success' });
    }
    setShowCursorMenu(false);
  };

  const toggleCursorGlow = () => {
    setShowCursorMenu(prev => !prev);
  };

  // Multi-Campus B2B Switcher State for Super Admin / Founder
  const [showCampusMenu, setShowCampusMenu] = useState(false);
  const [campusesList, setCampusesList] = useState(DEFAULT_COLLEGES);
  const [activeCampusId, setActiveCampusId] = useState(() => localStorage.getItem('lumixora_active_campus_id') || 'all');
  const [activeCampusName, setActiveCampusName] = useState(() => localStorage.getItem('lumixora_active_campus_name') || 'All Campuses (HQ)');

  // Sync campuses in real-time
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'college_tenants'), (snap) => {
      const fetched = [];
      snap.forEach(d => {
        if (d.id === 'init') return;
        const data = d.data();
        if (!data.is_deleted && !data.isDeleted) {
          fetched.push({ id: d.id, ...data });
        }
      });
      const allCampuses = mergeCollegesWithDefaults(fetched);
      setCampusesList(allCampuses);
    }, () => {});

    const handleCampusEvt = (e) => {
      if (e.detail) {
        setActiveCampusId(e.detail.campusId || 'all');
        setActiveCampusName(e.detail.campusName || 'All Campuses (HQ)');
      }
    };
    window.addEventListener('lumixora_campus_changed', handleCampusEvt);

    return () => {
      unsub();
      window.removeEventListener('lumixora_campus_changed', handleCampusEvt);
    };
  }, []);

  // Global Ctrl+K / Cmd+K Search trigger
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setShowGlobalSearch(prev => !prev);
      }
    };
    const handleOpenSearchEvent = () => setShowGlobalSearch(true);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('lumixora_open_search', handleOpenSearchEvent);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('lumixora_open_search', handleOpenSearchEvent);
    };
  }, []);

  const handleSelectCampus = (campusId, campusName) => {
    setActiveCampusId(campusId);
    setActiveCampusName(campusName);
    localStorage.setItem('lumixora_active_campus_id', campusId);
    localStorage.setItem('lumixora_active_campus_name', campusName);
    window.dispatchEvent(new CustomEvent('lumixora_campus_changed', { detail: { campusId, campusName } }));
    setShowCampusMenu(false);
    addToast({ message: `Campus context switched to: ${campusName}`, type: 'success' });
  };

  // Sync notifications from local storage and handle real-time events
  React.useEffect(() => {
    const loadNotifications = () => {
      try {
        const saved = localStorage.getItem('lumixora_notifications');
        let list = saved ? JSON.parse(saved) : [];
        if (!list.some(n => n.id === 'profile-audit-alert')) {
          list = [
            {
              id: 'profile-audit-alert',
              text: '📋 Action Required: Please review & verify your profile details (Roll No, Branch, Year, Semester, Section, Mobile) for accurate placement dossiers.',
              time: 'Important',
              unread: true,
              action: 'open_profile_settings'
            },
            ...list
          ];
        }
        setNotifications(list);
      } catch (e) {
        console.error("Failed to load notifications:", e);
      }
    };

    loadNotifications();

    const handleNotificationsUpdate = () => {
      loadNotifications();
    };

    const handleAppNotification = (e) => {
      addToast({ message: e.detail.message, type: e.detail.type || 'info' });
    };

    window.addEventListener('lumixora_notifications_updated', handleNotificationsUpdate);
    window.addEventListener('lumixora_app_notification', handleAppNotification);
    return () => {
      window.removeEventListener('lumixora_notifications_updated', handleNotificationsUpdate);
      window.removeEventListener('lumixora_app_notification', handleAppNotification);
    };
  }, []);

  const markAllNotificationsRead = () => {
    const updated = notifications.map(n => ({ ...n, unread: false }));
    setNotifications(updated);
    try {
      localStorage.setItem('lumixora_notifications', JSON.stringify(updated));
    } catch (e) {}
  };

  // Profile Edit & Progress states
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileModalTab, setProfileModalTab] = useState('progress'); // 'progress' | 'history' | 'settings'
  const [showAuditBanner, setShowAuditBanner] = useState(() => !localStorage.getItem('lumixora_audit_banner_dismissed'));
  
  // Comprehensive Registration & Profile Fields
  const [editName, setEditName] = useState('');
  const [editRollNumber, setEditRollNumber] = useState('');
  const [editDepartment, setEditDepartment] = useState('CSE');
  const [editCollege, setEditCollege] = useState('');
  const [editYear, setEditYear] = useState('1st Year');
  const [editSemester, setEditSemester] = useState('1');
  const [editSection, setEditSection] = useState('A');
  const [editQualification, setEditQualification] = useState('B.Tech');
  const [editPlace, setEditPlace] = useState('Kurnool');
  const [editGender, setEditGender] = useState('male');
  const [editMobileNumber, setEditMobileNumber] = useState('');
  const [editCgpa, setEditCgpa] = useState('9.0');
  const [editCareerGoal, setEditCareerGoal] = useState('Placement');
  const [editInterests, setEditInterests] = useState([]);
  const [editActivePortals, setEditActivePortals] = useState([]);
  const [editLearningStyle, setEditLearningStyle] = useState('Practical');
  const [editWeakSubjects, setEditWeakSubjects] = useState('None');
  const [editLeetcode, setEditLeetcode] = useState('');
  const [editHackerrank, setEditHackerrank] = useState('');
  const [editGithub, setEditGithub] = useState('');
  const [editLinkedin, setEditLinkedin] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [progressLoading, setProgressLoading] = useState(false);
  const [myProgressStats, setMyProgressStats] = useState({
    tasksCount: 0,
    javaTasksCount: 0,
    testsCount: 0,
    avgAccuracy: 0,
    placementScore: 0,
    tasksList: [],
    testsList: []
  });

  const cleanScholarName = (str) => {
    if (!str || typeof str !== 'string') return 'Scholar';
    let cleaned = str;
    if (cleaned.includes('{')) {
      cleaned = cleaned.split('{')[0].trim();
    }
    cleaned = cleaned.replace(/[\{\}":;]/g, '').trim();
    return cleaned || 'Scholar';
  };

  // Mandatory Profile Name/Roll Prompt if user is named 'Scholar'
  const [showNameUpdatePrompt, setShowNameUpdatePrompt] = useState(false);
  const [newNameInput, setNewNameInput] = useState('');
  const [newRollInput, setNewRollInput] = useState('');
  const [isUpdatingName, setIsUpdatingName] = useState(false);

  useEffect(() => {
    if (user && user.role !== 'founder') {
      const clean = cleanScholarName(user.name);
      const isDefault = !clean || clean.toLowerCase() === 'scholar' || clean.toLowerCase() === 'student';
      if (isDefault) {
        setShowNameUpdatePrompt(true);
        if (user.email && user.email.endsWith('@gprec.ac.in')) {
          setNewRollInput(user.email.split('@')[0].toUpperCase());
        }
      }
    }
  }, [user]);

  const handleQuickNameUpdate = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!newNameInput.trim()) {
      addToast({ message: 'Please enter your official full name.', type: 'warning' });
      return;
    }

    setIsUpdatingName(true);
    try {
      const cleanName = newNameInput.trim();
      const cleanRoll = (newRollInput.trim() || (user?.email && user.email.endsWith('@gprec.ac.in') ? user.email.split('@')[0] : '')).toUpperCase();
      const uid = user?.id || user?.uid || user?.email;

      const updatedFields = {
        name: cleanName,
        cleanName: cleanName,
        displayName: cleanName,
        rollNumber: cleanRoll,
        roll_number: cleanRoll
      };

      // 1. Update Supabase
      if (supabase && typeof supabase.from === 'function') {
        await supabase.from('users').update(updatedFields).match(user?.id ? { id: user.id } : { email: user?.email }).catch(() => {});
      }

      // 2. Update Firestore
      if (db && uid) {
        await Promise.allSettled([
          setDoc(doc(db, 'users', uid), updatedFields, { merge: true }),
          setDoc(doc(db, 'Users', uid), updatedFields, { merge: true })
        ]);
      }

      // 3. Update localStorage & Active User State
      const updatedUser = {
        ...user,
        ...updatedFields
      };
      localStorage.setItem('lumixora_user', JSON.stringify(updatedUser));
      if (onUpdateUser) onUpdateUser(updatedUser);

      setShowNameUpdatePrompt(false);
      addToast({ message: `Welcome, ${cleanName}! Official profile updated successfully.`, type: 'success' });
    } catch (err) {
      console.error(err);
      addToast({ message: 'Failed to update name. Please try again.', type: 'error' });
    } finally {
      setIsUpdatingName(false);
    }
  };

  const getScholarInitials = (nameStr) => {
    const clean = cleanScholarName(nameStr);
    if (!clean || clean === 'Scholar' || clean === 'Student') return 'S';
    const parts = clean.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const parseUserProfile = (fullName) => {
    let rawStr = fullName || '';
    let name = cleanScholarName(rawStr);
    let metadata = { 
      qualification: 'B.Tech', 
      college: 'GPREC', 
      department: 'CSE',
      branch: 'CSE',
      place: 'Kurnool, AP', 
      gender: localStorage.getItem('lumixora_student_gender') || detectGenderFromName(name) || 'male',
      year: '1st Year', 
      sem: '1',
      sec: 'A',
      rollNumber: '',
      mobileNumber: '',
      cgpa: '9.0',
      careerGoal: 'Placement',
      learningStyle: 'Practical',
      weakSubjects: 'None',
      avatarUrl: '',
      leetcodeUser: localStorage.getItem('lumixora_leetcode_user') || '',
      hackerrankUser: localStorage.getItem('lumixora_hackerrank_user') || '',
      githubUser: localStorage.getItem('lumixora_github_user') || '',
      linkedinUser: localStorage.getItem('lumixora_linkedin_user') || ''
    };

    if (rawStr.includes('{')) {
      const idx = rawStr.indexOf('{');
      const jsonStr = rawStr.substring(idx).trim();
      try {
        const rawJson = JSON.parse(jsonStr);
        if (rawJson && typeof rawJson === 'object') {
          Object.keys(rawJson).forEach(k => {
            const lowerK = k.toLowerCase();
            if (lowerK === 'qualification') metadata.qualification = rawJson[k];
            if (lowerK === 'college') metadata.college = rawJson[k];
            if (lowerK === 'department') metadata.department = rawJson[k];
            if (lowerK === 'branch') metadata.branch = rawJson[k];
            if (lowerK === 'place') metadata.place = rawJson[k];
            if (lowerK === 'gender' || lowerK === 'sex') metadata.gender = rawJson[k];
            if (lowerK === 'year') metadata.year = rawJson[k];
            if (lowerK === 'sem' || lowerK === 'semester') metadata.sem = rawJson[k];
            if (lowerK === 'sec' || lowerK === 'section') metadata.sec = rawJson[k];
            if (lowerK === 'rollnumber' || lowerK === 'roll_number') metadata.rollNumber = rawJson[k];
            if (lowerK === 'mobilenumber' || lowerK === 'phone') metadata.mobileNumber = rawJson[k];
            if (lowerK === 'cgpa') metadata.cgpa = rawJson[k];
            if (lowerK === 'careergoal') metadata.careerGoal = rawJson[k];
            if (lowerK === 'learningstyle') metadata.learningStyle = rawJson[k];
            if (lowerK === 'weaksubjects') metadata.weakSubjects = rawJson[k];
            if (lowerK === 'avatarurl' || lowerK === 'photourl') metadata.avatarUrl = rawJson[k];
            if (lowerK === 'leetcodeuser') metadata.leetcodeUser = rawJson[k];
            if (lowerK === 'hackerrankuser') metadata.hackerrankUser = rawJson[k];
            if (lowerK === 'githubuser') metadata.githubUser = rawJson[k];
            if (lowerK === 'linkedinuser') metadata.linkedinUser = rawJson[k];
          });
        }
      } catch (e) {}
    }

    // Direct properties on user object always take highest priority!
    if (user) {
      if (user.department) { metadata.department = user.department; metadata.branch = user.department; }
      else if (user.branch) { metadata.branch = user.branch; metadata.department = user.branch; }
      if (user.college || user.collegeName) metadata.college = user.college || user.collegeName;
      if (user.rollNumber || user.roll_number) metadata.rollNumber = user.rollNumber || user.roll_number;
      if (user.year || user.yearOfStudy) metadata.year = user.year || user.yearOfStudy;
      if (user.sem || user.semester) metadata.sem = user.sem || user.semester;
      if (user.sec || user.section) metadata.sec = user.sec || user.section;
      if (user.qualification) metadata.qualification = user.qualification;
      if (user.place) metadata.place = user.place;
      if (user.gender) metadata.gender = user.gender;
      if (user.mobileNumber || user.phone) metadata.mobileNumber = user.mobileNumber || user.phone;
      if (user.cgpa) metadata.cgpa = user.cgpa;
      if (user.careerGoal) metadata.careerGoal = user.careerGoal;
      if (user.learningStyle) metadata.learningStyle = user.learningStyle;
      if (user.weakSubjects) metadata.weakSubjects = user.weakSubjects;
      if (user.avatarUrl || user.photoURL) metadata.avatarUrl = user.avatarUrl || user.photoURL;
    }

    return { name: name || 'Scholar', ...metadata };
  };

  const { profile: gamifyProfile } = useGamification() || {};
  const profile = parseUserProfile(user?.name);
  const frameConfig = FRAMES.find(f => f.id === (gamifyProfile?.currentFrame || 'none')) || FRAMES[0];
  const avatarSrc = gamifyProfile?.avatarUrl || profile.avatarUrl;

  const openProfileModal = async () => {
    const prof = parseUserProfile(user?.name);
    setEditName(prof.name);
    setEditRollNumber(prof.rollNumber || user?.rollNumber || user?.roll_number || '');
    setEditDepartment(prof.department || prof.branch || user?.department || user?.branch || 'CSE');
    setEditCollege(prof.college || user?.college || 'GPREC');
    setEditYear(prof.year || user?.year || '1st Year');
    setEditSemester(prof.sem || user?.sem || user?.semester || '1');
    setEditSection(prof.sec || user?.sec || user?.section || 'A');
    setEditQualification(prof.qualification || user?.qualification || 'B.Tech');
    setEditPlace(prof.place || user?.place || 'Kurnool');
    setEditGender(prof.gender || localStorage.getItem('lumixora_student_gender') || detectGenderFromName(prof.name) || 'male');
    setEditMobileNumber(prof.mobileNumber || user?.mobileNumber || user?.phone || '');
    setEditCgpa(prof.cgpa || user?.cgpa || '9.0');
    setEditCareerGoal(prof.careerGoal || user?.careerGoal || 'Placement');
    setEditInterests(Array.isArray(user?.interests) ? user.interests : (Array.isArray(prof.interests) ? prof.interests : []));
    const isGprecUser = isGprecPlacementSubdomain(user);
    const rawPortals = Array.isArray(user?.activePortals) ? user.activePortals : (Array.isArray(prof.activePortals) ? prof.activePortals : []);
    const defaultSupport = isGprecUser ? ['contact', 'report-bug'] : ['contribute', 'contact', 'report-bug'];
    const defaultPortals = isGprecUser
      ? ['ai-commander', 'interview', 'coding-practice', ...defaultSupport]
      : ['dashboard', 'learning-hub', 'previous-papers', 'doubts', 'ai-commander', 'interview', 'coding-practice', ...defaultSupport];
    const initialPortals = rawPortals.length > 0 
      ? Array.from(new Set([...rawPortals, ...defaultSupport]))
      : defaultPortals;
    setEditActivePortals(isGprecUser ? initialPortals.filter(id => isAllowedGprecPlacementTab(id)) : initialPortals);
    setEditLearningStyle(prof.learningStyle || user?.learningStyle || 'Practical');
    setEditWeakSubjects(prof.weakSubjects || user?.weakSubjects || 'None');
    setEditLeetcode(localStorage.getItem('lumixora_leetcode_user') || prof.leetcodeUser || '');
    setEditHackerrank(localStorage.getItem('lumixora_hackerrank_user') || prof.hackerrankUser || '');
    setEditGithub(localStorage.getItem('lumixora_github_user') || prof.githubUser || '');
    setEditLinkedin(localStorage.getItem('lumixora_linkedin_user') || prof.linkedinUser || '');
    setAvatarUrl(prof.avatarUrl || '');
    setImageFile(null);
    setShowProfileModal(true);
    setProfileModalTab('progress');

    // Fetch user progress live
    setProgressLoading(true);
    try {
      const uId = user?.uid || user?.id || user?.email || 'default';
      const uEmail = (user?.email || '').toLowerCase().trim();
      const uName = cleanScholarName(user?.name || '').toLowerCase().trim();

      // 1. Fetch completed tasks & solved coding problems
      let completed = [];

      // A. Load from Local Browser Storage (localStorage)
      try {
        const localKeys = [
          `lumixora_submissions_${uId}`,
          `lumixora_submissions_${user?.id}`,
          `lumixora_submissions_${user?.uid}`
        ];
        localKeys.forEach(k => {
          if (!k) return;
          const raw = localStorage.getItem(k);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
              parsed.forEach(sub => {
                if ((sub.status === 'Accepted' || sub.status === 'Passed' || sub.passed) && !completed.some(c => c.problemId === sub.problemId || c.id === sub.id)) {
                  completed.push({
                    id: sub.id || sub.problemId || Date.now(),
                    subject: 'Code Arena',
                    dayLabel: sub.problemTitle || sub.title || 'Coding Challenge',
                    taskId: `Solved (${(sub.language || 'Code').toUpperCase()})`,
                    problemId: sub.problemId,
                    status: 'Accepted'
                  });
                }
              });
            }
          }
        });
      } catch (e) {}

      // B. Load from Packed User Metadata JSON
      try {
        if (user?.name && user.name.includes('{')) {
          const meta = JSON.parse(user.name.slice(user.name.indexOf('{')));
          if (Array.isArray(meta.submissions)) {
            meta.submissions.forEach(sub => {
              if ((sub.status === 'Accepted' || sub.status === 'Passed' || sub.passed) && !completed.some(c => c.problemId === sub.problemId || c.id === sub.id)) {
                completed.push({
                  id: sub.id || sub.problemId || Date.now(),
                  subject: 'Code Arena',
                  dayLabel: sub.problemTitle || sub.title || 'Coding Challenge',
                  taskId: `Solved (${(sub.language || 'Code').toUpperCase()})`,
                  problemId: sub.problemId,
                  status: 'Accepted'
                });
              }
            });
          }
        }
      } catch (e) {}

      // C. Load from Supabase coding_submissions table
      if (supabase && typeof supabase.from === 'function') {
        try {
          const { data: sbSubs } = await supabase
            .from('coding_submissions')
            .select('*')
            .or(`user_email.eq.${uEmail},user_id.eq.${uId}`);
          
          if (sbSubs && Array.isArray(sbSubs)) {
            sbSubs.forEach(sub => {
              if ((sub.status === 'Accepted' || sub.status === 'Passed' || sub.passed) && !completed.some(c => c.problemId === sub.problem_id || c.id === sub.id)) {
                completed.push({
                  id: sub.id || sub.problem_id || Date.now(),
                  subject: 'Code Arena',
                  dayLabel: sub.problem_title || sub.problemTitle || 'Coding Challenge',
                  taskId: `Solved (${(sub.language || 'Code').toUpperCase()})`,
                  problemId: sub.problem_id,
                  status: 'Accepted'
                });
              }
            });
          }
        } catch (sbErr) {}
      }

      // D. Load from Firestore completed_tasks
      if (db) {
        try {
          const compSnap = await getDocs(collection(db, 'completed_tasks'));
          compSnap.forEach(d => {
            const data = d.data();
            const taskUser = (data.userId || '').toLowerCase().trim();
            const taskName = (data.userName || '').toLowerCase().trim();
            if (taskUser === uId.toLowerCase() || taskUser === uEmail || (uName && taskName.includes(uName))) {
              if (!completed.some(c => c.id === d.id)) {
                completed.push({ id: d.id, ...data });
              }
            }
          });
        } catch (e) {}
      }

      // 2. Fetch test submissions
      let tests = [];
      if (db) {
        try {
          const testSnap = await getDocs(collection(db, 'test_results'));
          testSnap.forEach(d => {
            const data = d.data();
            const sEmail = (data.user_email || data.email || data.userId || '').toLowerCase().trim();
            const sName = (data.user_name || data.user || data.name || '').toLowerCase().trim();
            if (sEmail === uEmail || sEmail === uId.toLowerCase() || (uName && sName.includes(uName))) {
              tests.push({ id: d.id, ...data });
            }
          });
        } catch (e) {}
      }

      const javaCount = completed.filter(t => (t.subject || '').toLowerCase().includes('java')).length;
      let totalScore = 0;
      let maxScore = 0;
      tests.forEach(t => {
        totalScore += parseInt(t.score || 0, 10) || 0;
        maxScore += parseInt(t.total_marks || t.totalQuestions || 10, 10) || 10;
      });

      const avgAccuracy = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : (tests.length > 0 ? 80 : 0);

      // Placement Readiness starts strictly at 0% when no work is done
      let placementScore = 0;
      if (completed.length > 0 || tests.length > 0 || (user?.xp && user.xp > 100)) {
        const codingScore = Math.min(45, (completed.length * 4) + (javaCount * 3));
        const testScore = Math.min(35, (tests.length * 8) + (maxScore > 0 ? (totalScore / maxScore) * 15 : 0));
        const auraScore = Math.min(20, Math.round(((user?.xp || 0) + (user?.coins || 0)) / 120));
        placementScore = Math.min(100, Math.round(codingScore + testScore + auraScore));
      }

      setMyProgressStats({
        tasksCount: completed.length,
        javaTasksCount: javaCount,
        testsCount: tests.length,
        avgAccuracy,
        placementScore,
        tasksList: completed,
        testsList: tests
      });
    } catch (err) {
      console.warn("Failed to fetch scholar progress:", err);
    } finally {
      setProgressLoading(false);
    }
  };

  const handleExportMyPDF = async () => {
    try {
      const [{ default: jsPDF }, autoTableModule] = await Promise.all([
        import('jspdf'),
        import('jspdf-autotable')
      ]);
      const autoTable = autoTableModule.default || autoTableModule;
      const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
      const prof = parseUserProfile(user?.name);
      
      // Background Header
      doc.setFillColor(7, 10, 19);
      doc.rect(0, 0, doc.internal.pageSize.width, doc.internal.pageSize.height, 'F');
      
      doc.setTextColor(45, 212, 191);
      doc.setFontSize(18);
      doc.text("VYOMRA STUDENT OS - VERIFIED SCHOLAR DOSSIER", 40, 45);
      
      doc.setFontSize(10);
      doc.setTextColor(156, 163, 175);
      doc.text(`Scholar: ${prof.name} | Email: ${user?.email || 'N/A'} | Generated: ${new Date().toLocaleDateString()}`, 40, 65);
      doc.text(`Institution: ${prof.college || 'GPREC'} | Year: ${prof.year} | Placement Readiness: ${myProgressStats.placementScore}%`, 40, 80);

      // Section 1: Progress Metrics
      const metricsData = [
        ['Assigned Tasks & Codes Completed', `${myProgressStats.tasksCount} Tasks (${myProgressStats.javaTasksCount} Java Track Days)`],
        ['Tests & Assessments Attempted', `${myProgressStats.testsCount} Assessments`],
        ['Average Assessment Accuracy', `${myProgressStats.avgAccuracy}%`],
        ['Placement Readiness Index', `${myProgressStats.placementScore}%`],
        ['Global Aura (AP) / Synaptic Energy (SC)', `${user?.xp || 100} AP • ${user?.coins || 100} SC`],
        ['Verification Status', 'ACTIVE & VERIFIED']
      ];

      autoTable(doc, {
        startY: 100,
        head: [['Performance Dimension', 'Verified Achievement Metric']],
        body: metricsData,
        theme: 'striped',
        headStyles: { fillColor: [20, 184, 166], textColor: 0, fontSize: 8.5, fontStyle: 'bold' },
        styles: { fontSize: 8, textColor: [229, 231, 235], fillColor: [15, 23, 42] },
        alternateRowStyles: { fillColor: [30, 41, 59] },
        margin: { left: 40, right: 40 }
      });

      // Section 2: Solved Tasks
      if (myProgressStats.tasksList.length > 0) {
        const tasksTable = myProgressStats.tasksList.slice(0, 50).map((t, i) => [
          i + 1,
          t.subject || 'Java Core & Advanced',
          t.dayLabel || 'Day 1',
          t.taskId || 'Task',
          'COMPLETED'
        ]);

        autoTable(doc, {
          startY: doc.lastAutoTable.finalY + 25,
          head: [['#', 'Subject / Track', 'Day / Module', 'Task Title / ID', 'Status']],
          body: tasksTable,
          theme: 'striped',
          headStyles: { fillColor: [147, 51, 234], textColor: 255, fontSize: 8, fontStyle: 'bold' },
          styles: { fontSize: 7.5, textColor: [229, 231, 235], fillColor: [15, 23, 42] },
          alternateRowStyles: { fillColor: [30, 41, 59] },
          margin: { left: 40, right: 40 }
        });
      }

      doc.save(`Vyomra_${prof.name.replace(/\s+/g, '_')}_Progress_Transcript.pdf`);
      addToast({ message: 'Downloaded your Verified Scholar Transcript PDF!', type: 'success' });
    } catch (e) {
      console.error(e);
      addToast({ message: 'Failed to generate PDF.', type: 'error' });
    }
  };

  const handleExportMyExcel = async () => {
    try {
      const XLSX = await import('xlsx');
      const wb = XLSX.utils.book_new();
      const prof = parseUserProfile(user?.name);

      const summary = [{
        'Scholar Name': prof.name,
        'Email': user?.email || 'N/A',
        'College': prof.college || 'GPREC',
        'Year': prof.year,
        'Tasks Completed': myProgressStats.tasksCount,
        'Java Track Days': myProgressStats.javaTasksCount,
        'Tests Attempted': myProgressStats.testsCount,
        'Average Accuracy': `${myProgressStats.avgAccuracy}%`,
        'Placement Readiness': `${myProgressStats.placementScore}%`,
        'Global Aura (AP)': user?.xp || 100,
        'Synaptic Energy (SC)': user?.coins || 100
      }];
      const wsSum = XLSX.utils.json_to_sheet(summary);
      XLSX.utils.book_append_sheet(wb, wsSum, 'Scholar Profile');

      const tasksRows = myProgressStats.tasksList.map((t, i) => ({
        '#': i + 1,
        'Subject': t.subject || 'Java Core & Advanced',
        'Day / Timeline': t.dayLabel || 'Day 1',
        'Task ID': t.taskId || 'Task',
        'Status': 'COMPLETED'
      }));
      const wsTasks = XLSX.utils.json_to_sheet(tasksRows.length > 0 ? tasksRows : [{ 'Status': 'No tasks yet' }]);
      XLSX.utils.book_append_sheet(wb, wsTasks, 'Solved Tasks & Codes');

      const testsRows = myProgressStats.testsList.map((t, i) => ({
        '#': i + 1,
        'Test Title': t.test_title || t.testTitle || 'Assessment',
        'Score': t.score || 0,
        'Total': t.total_marks || t.totalQuestions || 10,
        'Accuracy': t.accuracy ? `${t.accuracy}%` : 'N/A'
      }));
      const wsTests = XLSX.utils.json_to_sheet(testsRows.length > 0 ? testsRows : [{ 'Status': 'No test attempts yet' }]);
      XLSX.utils.book_append_sheet(wb, wsTests, 'Test Submissions');

      XLSX.writeFile(wb, `Vyomra_${prof.name.replace(/\s+/g, '_')}_Activity_Log.xlsx`);
      addToast({ message: 'Exported your complete Activity Log to Excel!', type: 'success' });
    } catch (e) {
      console.error(e);
      addToast({ message: 'Failed to generate Excel file.', type: 'error' });
    }
  };

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setAvatarUrl(URL.createObjectURL(file));
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!editName.trim()) {
      addToast({ message: 'Name cannot be empty.', type: 'warning' });
      return;
    }

    setIsSaving(true);
    try {
      let finalAvatarUrl = avatarUrl;

      // 1. Upload profile image to Firebase Storage if a new file is chosen
      if (imageFile) {
        try {
          const storageRef = ref(storage, `avatars/${user?.id || user?.uid || Date.now()}_${imageFile.name}`);
          await uploadBytes(storageRef, imageFile);
          finalAvatarUrl = await getDownloadURL(storageRef);
        } catch (uploadErr) {
          console.warn("Avatar upload warning:", uploadErr);
        }
      }

      // Save platform handles & gender to localStorage for 100% persistent retention on refresh
      localStorage.setItem('lumixora_student_gender', editGender);
      localStorage.setItem('lumixora_leetcode_user', editLeetcode.trim());
      localStorage.setItem('lumixora_hackerrank_user', editHackerrank.trim());
      localStorage.setItem('lumixora_github_user', editGithub.trim());
      localStorage.setItem('lumixora_linkedin_user', editLinkedin.trim());

      const cleanName = editName.trim();
      const cleanRollNumber = editRollNumber.trim().toUpperCase();
      const cleanDept = editDepartment.trim() || 'CSE';
      const cleanCollege = editCollege.trim() || 'GPREC';
      const cleanQualification = editQualification.trim() || 'B.Tech';
      const cleanPlace = editPlace.trim() || 'Kurnool';
      const cleanMobile = editMobileNumber.trim();
      const cleanCgpa = editCgpa.trim() || '9.0';
      const cleanGoal = editCareerGoal || 'Placement';
      const cleanLearning = editLearningStyle || 'Practical';
      const cleanWeak = editWeakSubjects.trim() || 'None';

      const finalActivePortals = isGprecPlacementSubdomain(user) 
        ? Array.from(new Set([...editActivePortals.filter(id => isAllowedGprecPlacementTab(id)), 'contact', 'report-bug']))
        : Array.from(new Set([...editActivePortals, 'contribute', 'contact', 'report-bug']));

      const packedMetadata = {
        qualification: cleanQualification,
        college: cleanCollege,
        department: cleanDept,
        branch: cleanDept,
        place: cleanPlace,
        gender: editGender,
        year: editYear,
        sem: editSemester,
        sec: editSection,
        rollNumber: cleanRollNumber,
        mobileNumber: cleanMobile,
        cgpa: cleanCgpa,
        careerGoal: cleanGoal,
        interests: editInterests,
        activePortals: finalActivePortals,
        onboardingCompleted: true,
        learningStyle: cleanLearning,
        weakSubjects: cleanWeak,
        avatarUrl: finalAvatarUrl || user?.avatarUrl,
        leetcodeUser: editLeetcode.trim(),
        hackerrankUser: editHackerrank.trim(),
        githubUser: editGithub.trim(),
        linkedinUser: editLinkedin.trim()
      };

      const updatedUser = {
        ...user,
        name: cleanName,
        displayName: cleanName,
        full_name: cleanName,
        gender: editGender,
        rollNumber: cleanRollNumber,
        roll_number: cleanRollNumber,
        department: cleanDept,
        branch: cleanDept,
        college: cleanCollege,
        collegeName: cleanCollege,
        year: editYear,
        yearOfStudy: editYear,
        sem: editSemester,
        semester: editSemester,
        sec: editSection,
        section: editSection,
        qualification: cleanQualification,
        place: cleanPlace,
        mobileNumber: cleanMobile,
        phone: cleanMobile,
        cgpa: cleanCgpa,
        careerGoal: cleanGoal,
        interests: editInterests,
        activePortals: finalActivePortals,
        onboardingCompleted: true,
        learningStyle: cleanLearning,
        weakSubjects: cleanWeak,
        leetcodeUser: editLeetcode.trim(),
        hackerrankUser: editHackerrank.trim(),
        githubUser: editGithub.trim(),
        linkedinUser: editLinkedin.trim(),
        avatarUrl: finalAvatarUrl || user?.avatarUrl,
        photoURL: finalAvatarUrl || user?.photoURL
      };

      // 2. Persist to localStorage immediately
      localStorage.setItem('lumixora_user', JSON.stringify(updatedUser));

      // 3. Update Firebase Auth
      if (auth.currentUser) {
        try {
          await updateProfile(auth.currentUser, {
            displayName: cleanName,
            photoURL: finalAvatarUrl || auth.currentUser.photoURL
          });
        } catch (authErr) {
          console.warn("Auth update warning:", authErr);
        }
      }

      // 4. Update Supabase database
      if (supabase && typeof supabase.from === 'function') {
        try {
          const userEmail = (user?.email || '').toLowerCase().trim();
          if (userEmail) {
            await supabase.from('users').update({
              name: cleanName,
              full_name: cleanName,
              college: cleanCollege,
              year: editYear,
              department: cleanDept,
              branch: cleanDept,
              roll_number: cleanRollNumber,
              avatar_url: finalAvatarUrl || null
            }).eq('email', userEmail);
          }
        } catch (sbErr) {
          console.warn("Supabase profile sync warning:", sbErr);
        }
      }

      // 5. Update Firestore database
      const uIds = [user?.id, user?.uid, auth.currentUser?.uid, user?.email].filter(Boolean);
      for (const uid of uIds) {
        try {
          await setDoc(doc(db, 'users', String(uid)), { 
            name: cleanName,
            displayName: cleanName,
            ...packedMetadata
          }, { merge: true });

          await setDoc(doc(db, 'Users', String(uid)), { 
            name: cleanName,
            displayName: cleanName,
            ...packedMetadata
          }, { merge: true });
        } catch (dbErr) {
          console.warn("Firestore sync warning:", dbErr);
        }
      }

      // 6. Update React parent state & notify components
      if (onUpdateUser) {
        onUpdateUser(updatedUser);
      }
      window.dispatchEvent(new CustomEvent('lumixora_user_updated', { detail: updatedUser }));

      addToast({ message: 'All profile and academic details saved successfully!', type: 'success' });
      setShowProfileModal(false);
    } catch (err) {
      console.error(err);
      addToast({ message: 'Failed to update profile. Please try again.', type: 'error' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-primary-bg flex pb-16 lg:pb-0">
      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        user={user} 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
        onLogout={onLogout}
        onExitApp={onExitApp}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={toggleSidebarCollapsed}
      />

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col min-h-screen w-full transition-all duration-300 ease-in-out ${sidebarCollapsed ? "lg:pl-0" : "lg:pl-[260px]"} bg-[var(--bg-main)]`}>
        {/* Top Header Bar (Fixed & pinned at top on all scrolls) */}
        <header className={`fixed top-0 right-0 left-0 ${sidebarCollapsed ? "lg:left-0" : "lg:left-[260px]"} h-16 lg:h-20 bg-[var(--bg-sidebar)]/95 backdrop-blur-xl text-[var(--text-main)] border-b border-[var(--border-color)] px-4 lg:px-6 flex items-center justify-between z-40 shadow-sm transition-all duration-300 ease-in-out`}>
          {/* Left: Hamburger + Back Button + Welcome */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Mobile Hamburger */}
            <button 
              type="button"
              onClick={() => {
                if (window.innerWidth < 1024) {
                  setSidebarOpen(!sidebarOpen);
                } else {
                  toggleSidebarCollapsed();
                }
              }}
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="w-10 h-10 rounded-2xl bg-[var(--bg-card)]/90 hover:bg-[var(--bg-card-hover)] border border-[var(--border-color)] flex items-center justify-center text-[var(--text-main)] hover:text-brand-primary transition-all cursor-pointer shadow-xs group"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="w-5 h-5 group-hover:scale-105 transition-transform" />
              ) : (
                <PanelLeftClose className="w-5 h-5 group-hover:scale-105 transition-transform" />
              )}
            </button>

            {/* Native App Back Button */}
            {activeTab !== 'dashboard' && activeTab !== 'founder-portal' && activeTab !== 'ai-commander' && activeTab !== 'tpo-dashboard' && (
              <button
                onClick={() => {
                  const isOff = isTpoSubdomain() || user?.isOfficer || user?.isDean || user?.email === 'dean.placements@gprec.ac.in' || user?.email === 'srikanth.csm@gprec.ac.in';
                  if (isOff) {
                    setActiveTab('tpo-dashboard');
                  } else if (isGprecPlacementSubdomain()) {
                    setActiveTab('ai-commander');
                  } else if (user?.role === 'founder') {
                    setActiveTab('founder-portal');
                  } else {
                    setActiveTab('dashboard');
                  }
                }}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white font-extrabold text-xs tracking-wide flex items-center gap-1.5 border border-white/10 cursor-pointer shadow-sm"
              >
                <ArrowLeft className="w-4 h-4 text-brand-teal" />
                <span>Back</span>
              </button>
            )}

            <div className="hidden xl:block">
              <h2 className="text-sm font-semibold text-[var(--text-main)] flex items-center gap-1.5 tracking-wide">
                {isGprecPlacementSubdomain() ? (
                  <>
                    <span className="text-amber-400 font-extrabold">🏛️ GPREC Placement Suite</span>
                    <span className="text-xs text-gray-400 font-normal">| {profile.name || 'Scholar'}</span>
                  </>
                ) : (
                  <>
                    Welcome back, {profile.name ? profile.name.split(' ')[0].charAt(0).toUpperCase() + profile.name.split(' ')[0].slice(1).toLowerCase() : 'Student'} <span className="animate-bounce">👋</span>
                  </>
                )}
              </h2>
              <p className="text-[10px] text-[var(--text-secondary)] font-semibold tracking-wide mt-0.5">
                {isTpoSubdomain() ? 'Official Institutional T&P Command & Administration Center' : (isGprecPlacementSubdomain() ? 'Official Institutional Placement Command Center' : 'Explore your personalized academic portal')}
              </p>
            </div>
          </div>

                                {/* Middle: Sleek Global Spotlight Search Bar (Ctrl+K) */}
          <div className="flex-1 max-w-xl mx-2 md:mx-6 min-w-0">
            <button
              onClick={() => setShowGlobalSearch(true)}
              className="w-full flex items-center justify-between px-4 py-2 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-cyan-500/40 text-[var(--text-secondary)] hover:text-white transition-all shadow-inner group cursor-pointer"
              title="Search portals, notes, doubts, and tracks (Ctrl+K)"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Search className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform shrink-0" />
                <span className="text-xs font-medium truncate text-gray-300">
                  Search portals, notes, doubts, career tracks...
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0 ml-2">
                <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 text-[10px] font-mono font-bold bg-white/10 text-cyan-300 rounded-lg border border-white/10">
                  Ctrl+K
                </kbd>
              </div>
            </button>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* Super Admin B2B Campus Switcher */}
            {(user?.role === 'founder' || user?.email?.toLowerCase() === 'founder@lumixora.com'  ) && (
              <div className="relative">
                <button
                  onClick={() => setShowCampusMenu(!showCampusMenu)}
                  className="px-3 py-2 rounded-xl bg-gradient-to-r from-amber-400/10 via-brand-teal/10 to-purple-600/10 hover:from-amber-400/20 hover:to-brand-teal/20 border border-amber-400/40 text-xs font-extrabold text-amber-300 flex items-center gap-2 transition-all shadow-sm cursor-pointer"
                  title="Switch Active Licensed Campus"
                >
                  <Building2 className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="hidden md:inline max-w-[130px] truncate">{activeCampusName}</span>
                  <span className="text-[9px] bg-amber-400/20 text-amber-400 border border-amber-400/30 px-1.5 py-0.5 rounded font-black uppercase">
                    B2B
                  </span>
                </button>

                {showCampusMenu && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowCampusMenu(false)} />
                    <div className="absolute right-0 mt-2 w-76 max-w-[calc(100vw-2rem)] glass-panel bg-[#12121e] border border-white/15 rounded-2xl shadow-2xl overflow-hidden z-50 p-2 space-y-1 backdrop-blur-xl">
                      <div className="px-3 py-2 border-b border-white/10 flex items-center justify-between">
                        <span className="text-[11px] font-black text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-amber-400" /> Switch Campus View
                        </span>
                        <span className="text-[10px] font-bold text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full">
                          {campusesList.length} Campuses
                        </span>
                      </div>

                      <button
                        onClick={() => handleSelectCampus('all', 'All Campuses (Enterprise HQ)')}
                        className={`w-full p-2.5 rounded-xl text-xs font-bold text-left flex items-center justify-between transition-all cursor-pointer ${
                          activeCampusId === 'all'
                            ? 'bg-amber-400/20 text-amber-400 border border-amber-400/30'
                            : 'text-gray-300 hover:bg-white/5'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-base">🌐</span>
                          <div>
                            <p className="font-extrabold text-white text-xs">All Campuses (Global HQ)</p>
                            <p className="text-[10px] text-gray-400">Enterprise Overview</p>
                          </div>
                        </div>
                        {activeCampusId === 'all' && <Check className="w-4 h-4 text-amber-400" />}
                      </button>

                      {campusesList.map(c => (
                        <button
                          key={c.id}
                          onClick={() => handleSelectCampus(c.id, c.shortName || c.name)}
                          className={`w-full p-2.5 rounded-xl text-xs font-bold text-left flex items-center justify-between transition-all cursor-pointer ${
                            activeCampusId === c.id
                              ? 'bg-brand-teal/20 text-brand-teal border border-brand-teal/30'
                              : 'text-gray-300 hover:bg-white/5'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            {c.logo && (c.logo.startsWith('/') || c.logo.startsWith('http') || c.logo.includes('.png')) ? (
                              <img src={c.logo} alt={c.name} className="w-5 h-5 object-contain rounded-full inline-block" />
                            ) : (
                              <span className="text-base">{c.logo || '🏛️'}</span>
                            )}
                            <div className="max-w-[170px] truncate">
                              <p className="font-extrabold text-white text-xs truncate">{c.shortName || c.name}</p>
                              <p className="text-[10px] text-gray-400 truncate">{c.code || c.id} • {c.licenseTier || 'Pro'}</p>
                            </div>
                          </div>
                          {activeCampusId === c.id && <Check className="w-4 h-4 text-brand-teal" />}
                        </button>
                      ))}

                      <div className="pt-2 border-t border-white/10">
                        <button
                          onClick={() => {
                            setShowCampusMenu(false);
                            setActiveTab('founder-portal');
                          }}
                          className="w-full py-2 bg-gradient-to-r from-brand-pink/20 to-purple-600/20 hover:from-brand-pink/30 hover:to-purple-600/30 border border-brand-pink/30 text-brand-pink text-xs font-extrabold rounded-xl text-center flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" /> Onboard / License New College
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Visual Effects & Mascot Themes Selector */}
            <div className="relative">
              <button
                onClick={toggleCursorGlow}
                title="Select Visual Effects & Mascot Themes"
                className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                  cursorGlowEnabled
                    ? 'bg-gradient-to-br from-emerald-500/20 via-purple-500/20 to-pink-500/20 border-emerald-400/50 text-[#00f5d4] shadow-[0_0_15px_rgba(0,245,212,0.3)]'
                    : 'bg-[var(--bg-card)] border-[var(--border-color)] text-[var(--text-secondary)] hover:text-brand-primary hover:bg-[var(--bg-card-hover)]'
                }`}
              >
                <Sparkles className={`w-4 h-4 ${cursorGlowEnabled ? 'text-[#00f5d4] animate-pulse' : ''}`} />
              </button>

              {showCursorMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowCursorMenu(false)} />
                  <div className="absolute right-0 mt-2 w-88 max-w-[calc(100vw-2rem)] glass-panel bg-[#10111e] border border-white/20 rounded-2xl shadow-2xl overflow-hidden z-50 p-3 space-y-2 backdrop-blur-2xl animate-fade-in">
                    {/* Header Title & Badge */}
                    <div className="pb-2 border-b border-white/10 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-amber-400 animate-spin" style={{ animationDuration: '4s' }} />
                        <span className="text-xs font-black text-white uppercase tracking-wider">
                          20 Student Visual Effects
                        </span>
                      </div>
                      <span className="text-[10px] text-brand-teal bg-brand-teal/15 border border-brand-teal/30 px-2.5 py-0.5 rounded-full font-extrabold">
                        {cursorGlowEnabled ? '✨ Active' : 'OFF'}
                      </span>
                    </div>

                    {/* Search Bar */}
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Search 20 themes (Naruto, Goku, Oggy, K-Drama...)"
                        value={cursorSearch}
                        onChange={(e) => setCursorSearch(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-brand-teal/50 transition-colors"
                      />
                      {cursorSearch && (
                        <button
                          onClick={() => setCursorSearch('')}
                          className="absolute right-2.5 top-1.5 text-xs text-gray-400 hover:text-white"
                        >
                          ✕
                        </button>
                      )}
                    </div>

                    {/* Category Filter Tabs */}
                    <div className="flex items-center gap-1 overflow-x-auto pb-1 text-[10px] font-bold no-scrollbar">
                      <button
                        onClick={() => setCursorTab('all')}
                        className={`px-2.5 py-1 rounded-lg shrink-0 transition-all cursor-pointer ${
                          cursorTab === 'all' ? 'bg-brand-teal text-black font-black' : 'bg-white/5 text-gray-400 hover:text-white'
                        }`}
                      >
                        All (20)
                      </button>
                      <button
                        onClick={() => setCursorTab('cartoons')}
                        className={`px-2.5 py-1 rounded-lg shrink-0 transition-all cursor-pointer ${
                          cursorTab === 'cartoons' ? 'bg-brand-pink text-white font-black' : 'bg-white/5 text-gray-400 hover:text-white'
                        }`}
                      >
                        Cartoons & Dramas (14)
                      </button>
                      <button
                        onClick={() => setCursorTab('cyber')}
                        className={`px-2.5 py-1 rounded-lg shrink-0 transition-all cursor-pointer ${
                          cursorTab === 'cyber' ? 'bg-brand-purple text-white font-black' : 'bg-white/5 text-gray-400 hover:text-white'
                        }`}
                      >
                        Cyber & Energy (4)
                      </button>
                      <button
                        onClick={() => setCursorTab('minimal')}
                        className={`px-2.5 py-1 rounded-lg shrink-0 transition-all cursor-pointer ${
                          cursorTab === 'minimal' ? 'bg-white/20 text-white font-black' : 'bg-white/5 text-gray-400 hover:text-white'
                        }`}
                      >
                        Minimal (2)
                      </button>
                    </div>

                    {/* Scrollable Theme Items */}
                    <div className="max-h-96 overflow-y-auto space-y-1 custom-scrollbar pr-1">
                      <button
                        onClick={() => handleSelectCursorStyle('off')}
                        className={`w-full p-2.5 rounded-xl text-xs font-bold text-left flex items-center justify-between transition-all cursor-pointer ${
                          !cursorGlowEnabled
                            ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                            : 'text-gray-400 hover:bg-white/5'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-sm">🚫</span>
                          <div>
                            <p className="font-extrabold text-xs">Disable Visual Effects</p>
                            <p className="text-[10px] text-gray-500">Standard clean cursor</p>
                          </div>
                        </div>
                        {!cursorGlowEnabled && <Check className="w-4 h-4 text-red-400" />}
                      </button>

                      {filteredCursorStyles.length === 0 ? (
                        <div className="p-4 text-center text-xs text-gray-500">
                          No matching themes found for "{cursorSearch}".
                        </div>
                      ) : (
                        filteredCursorStyles.map(style => (
                          <button
                            key={style.id}
                            onClick={() => handleSelectCursorStyle(style.id)}
                            className={`w-full p-2.5 rounded-xl text-xs font-bold text-left flex items-center justify-between transition-all cursor-pointer ${
                              cursorGlowEnabled && cursorStyle === style.id
                                ? 'bg-gradient-to-r from-brand-pink/20 to-purple-600/20 text-brand-pink border border-brand-pink/40 shadow-sm'
                                : 'text-gray-300 hover:bg-white/5'
                            }`}
                          >
                            <div className="flex items-start gap-2.5">
                              <span className="text-base mt-0.5">{style.name.split(' ')[0]}</span>
                              <div>
                                <p className="font-extrabold text-white text-xs leading-snug">{style.name.split(' ').slice(1).join(' ')}</p>
                                <p className="text-[10px] text-gray-400 leading-tight mt-0.5">{style.desc}</p>
                              </div>
                            </div>
                            {cursorGlowEnabled && cursorStyle === style.id && <Check className="w-4 h-4 text-brand-pink shrink-0 ml-1" />}
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Dark / Light Mode Toggle */}
            <button
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="w-10 h-10 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] flex items-center justify-center text-[var(--text-secondary)] hover:text-brand-primary hover:bg-[var(--bg-card-hover)] transition-all cursor-pointer"
            >
              {theme === 'dark'
                ? <Sun className="w-4 h-4" />
                : <Moon className="w-4 h-4" />}
            </button>

            {/* Notification Center */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="w-10 h-10 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] flex items-center justify-center text-[var(--text-secondary)] hover:text-brand-primary hover:bg-[var(--bg-card-hover)] transition-all cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {notifications.some(n => n.unread) && (
                  <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-brand-orange shadow-sm"></span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-3 w-80 glass-panel border border-border-glass rounded-2xl shadow-xl overflow-hidden z-30">
                  <div className="p-4 border-b border-border-glass flex items-center justify-between bg-white/5">
                    <span className="text-xs font-bold text-gray-200">Recent Notifications</span>
                    <button 
                      onClick={markAllNotificationsRead} 
                      className="text-[10px] text-brand-teal font-semibold hover:underline bg-transparent border-none cursor-pointer"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center text-xs text-gray-500">
                        <AlertCircle className="w-6 h-6 mx-auto mb-2 text-gray-600" />
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map(n => (
                        <div 
                          key={n.id} 
                          onClick={() => {
                            if (n.action === 'open_profile_settings' || (n.text && n.text.toLowerCase().includes('profile'))) {
                              setShowNotifications(false);
                              openProfileModal();
                              setProfileModalTab('settings');
                            }
                          }}
                          className="p-3 border-b border-border-glass hover:bg-white/5 flex items-start gap-3 transition-colors cursor-pointer"
                        >
                          <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${n.unread ? 'bg-brand-teal animate-pulse' : 'bg-gray-600'}`}></div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[11px] text-gray-300 leading-snug">{n.text}</p>
                            <div className="flex items-center justify-between mt-1">
                              <span className="text-[9px] text-gray-500 block">{n.time}</span>
                              {n.action === 'open_profile_settings' && (
                                <span className="text-[9px] text-brand-teal font-extrabold hover:underline">Update Now &rarr;</span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar trigger */}
            <button 
              onClick={openProfileModal}
              className="flex items-center gap-3 p-1 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-brand-teal transition-all cursor-pointer"
            >
              <ScholarAvatar
                avatarUrl={profile.avatarUrl}
                gender={profile.gender}
                name={profile.name}
                className="w-9 h-9"
                rounded="rounded-xl"
                border={frameConfig.border || 'border-white/10'}
              />
            </button>
          </div>
        </header>

        {/* Fixed Header Height Spacer */}
        <div className="h-16 lg:h-20 shrink-0 w-full" aria-hidden="true" />

        {/* Main Body View */}
        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto">
          {/* Profile Audit & Correction Banner for all users */}
          {showAuditBanner && (
            <div className="mb-6 p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-amber-500/15 via-brand-teal/15 to-purple-600/15 border border-amber-400/30 text-white shadow-xl backdrop-blur-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 animate-fade-in relative overflow-hidden">
              <div className="absolute top-0 right-0 w-60 h-60 bg-amber-400/10 rounded-full blur-3xl pointer-events-none"></div>
              
              <div className="flex items-start sm:items-center gap-3.5 relative z-10">
                <div className="w-11 h-11 rounded-2xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center shrink-0 text-xl shadow-md">
                  📢
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-extrabold text-white text-sm md:text-base">Official Scholar Profile Verification & Audit</h4>
                    <span className="bg-amber-400/20 text-amber-300 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border border-amber-400/40">Action Required</span>
                  </div>
                  <p className="text-xs text-gray-300 mt-1 leading-relaxed max-w-3xl">
                    Please review and correct your details (Roll Number, Branch/Dept, Year of Study, Semester, Section, Mobile, Placement Target, LeetCode handles) to ensure verified college transcripts and recruiter dossiers stay 100% accurate.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0 self-end md:self-auto relative z-10">
                <button
                  onClick={() => {
                    openProfileModal();
                    setProfileModalTab('settings');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-brand-teal to-brand-blue text-black font-extrabold text-xs shadow-lg hover:opacity-95 transition-all flex items-center gap-2 cursor-pointer active:scale-95"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Review & Update Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => {
                    setShowAuditBanner(false);
                    localStorage.setItem('lumixora_audit_banner_dismissed', 'true');
                  }}
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all cursor-pointer border border-white/10"
                  title="Dismiss notice"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
          {children}
        </main>
      </div>

                  {/* Mobile App Bottom Navigation Bar */}
      {!isIntern && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0b0b14]/95 backdrop-blur-xl border-t border-white/10 px-2 py-2 flex justify-around items-center text-white shadow-2xl">
          <button
            onClick={() => setActiveTab(user?.role === 'founder' ? 'founder-portal' : 'dashboard')}
            className={`flex flex-col items-center gap-0.5 text-[9px] font-bold cursor-pointer ${activeTab === 'dashboard' || activeTab === 'founder-portal' ? 'text-brand-pink' : 'text-gray-400'}`}
          >
            <Home className="w-4 h-4" />
            <span>Home</span>
          </button>

          <button
            onClick={() => setActiveTab('coding-practice')}
            className={`flex flex-col items-center gap-0.5 text-[9px] font-bold cursor-pointer ${activeTab === 'coding-practice' || activeTab === 'code-editor' ? 'text-brand-teal' : 'text-gray-400'}`}
          >
            <Code className="w-4 h-4" />
            <span>Arena</span>
          </button>

          <button
            onClick={() => setActiveTab('clubs')}
            className={`flex flex-col items-center gap-0.5 text-[9px] font-bold cursor-pointer ${activeTab === 'clubs' ? 'text-brand-purple' : 'text-gray-400'}`}
          >
            <Users className="w-4 h-4" />
            <span>Clubs</span>
          </button>

          <button
            onClick={() => setActiveTab('ai-commander')}
            className={`flex flex-col items-center gap-0.5 text-[9px] font-bold cursor-pointer ${activeTab === 'ai-commander' ? 'text-brand-pink' : 'text-gray-400'}`}
          >
            <Briefcase className="w-4 h-4" />
            <span>Placement</span>
          </button>

          <button
            onClick={() => setSidebarOpen(true)}
            className="flex flex-col items-center gap-0.5 text-[9px] font-bold text-gray-400 cursor-pointer"
          >
            <Menu className="w-4 h-4" />
            <span>Menu</span>
          </button>
        </div>
      )}

{/* Scholar Profile & Verified Progress Center Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-xl z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl p-6 sm:p-7 border border-slate-800 bg-[#0d111c] text-slate-100 shadow-2xl relative flex flex-col my-8 max-h-[90vh] overflow-hidden animate-fade-in">

            {/* Modal Header */}
            <div className="flex items-start justify-between pb-5 border-b border-slate-800/80 relative z-10 shrink-0">
              <div className="flex items-center gap-3.5">
                <ScholarAvatar
                  avatarUrl={avatarUrl || profile.avatarUrl}
                  gender={editGender || profile.gender}
                  name={editName || profile.name}
                  className="w-12 h-12"
                  rounded="rounded-xl"
                  border="border border-slate-700/80"
                />
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg font-bold text-white tracking-tight">
                      {cleanScholarName(user?.name || user?.displayName)}
                    </h2>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-950/60 text-emerald-400 text-[11px] font-semibold border border-emerald-800/40">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      Verified Scholar
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-950/60 text-indigo-300 text-[11px] font-semibold border border-indigo-800/40">
                      {(editGender || profile.gender) === 'female' ? '👩 3D Female Scholar' : (editGender || profile.gender) === 'tech' ? '⚡ Tech Crest' : '👨 3D Male Scholar'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    {user?.email || 'N/A'} • <span className="text-slate-300 font-medium">{editCollege || 'GPREC'} ({editYear || '1st Year'})</span>
                  </p>
                </div>
              </div>

              <button 
                onClick={() => setShowProfileModal(false)}
                className="w-8 h-8 rounded-lg bg-slate-800/60 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer shrink-0 flex items-center justify-center"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Segmented Control Tabs */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-950/80 border border-slate-800/80 text-xs font-medium my-4 overflow-x-auto shrink-0 select-none">
              <button
                onClick={() => setProfileModalTab('progress')}
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all whitespace-nowrap flex items-center justify-center gap-1.5 cursor-pointer ${
                  profileModalTab === 'progress'
                    ? 'bg-slate-800 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
                }`}
              >
                <Activity className="w-3.5 h-3.5" />
                Progress & Stats
              </button>
              <button
                onClick={() => setProfileModalTab('history')}
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all whitespace-nowrap flex items-center justify-center gap-1.5 cursor-pointer ${
                  profileModalTab === 'history'
                    ? 'bg-slate-800 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Solved Codes ({myProgressStats.tasksCount + myProgressStats.testsCount})
              </button>
              <button
                onClick={() => setProfileModalTab('badges')}
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all whitespace-nowrap flex items-center justify-center gap-1.5 cursor-pointer ${
                  profileModalTab === 'badges'
                    ? 'bg-slate-800 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
                }`}
              >
                <Award className="w-3.5 h-3.5" />
                Placement Tier
              </button>
              <button
                onClick={() => setProfileModalTab('settings')}
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all whitespace-nowrap flex items-center justify-center gap-1.5 cursor-pointer ${
                  profileModalTab === 'settings'
                    ? 'bg-slate-800 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                Edit Profile
              </button>
              <button
                onClick={() => setProfileModalTab('portals')}
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all whitespace-nowrap flex items-center justify-center gap-1.5 cursor-pointer ${
                  profileModalTab === 'portals'
                    ? 'bg-slate-800 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                {isGprecPlacementSubdomain(user) ? 'Modules' : 'Portals'}
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto pt-1 space-y-5 relative z-10 pr-1">
              {profileModalTab === 'progress' && (
                <div className="space-y-5 animate-fade-in">
                  {/* 4 Core Progress Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
                      <span className="text-[11px] font-medium text-slate-400 block">Placement Readiness</span>
                      <span className="text-2xl font-bold text-white mt-1 block">{myProgressStats.placementScore}%</span>
                      <span className={`text-[11px] font-medium mt-1 flex items-center gap-1 ${
                        myProgressStats.placementScore >= 75 
                          ? 'text-emerald-400' 
                          : myProgressStats.placementScore >= 55 
                            ? 'text-indigo-400' 
                            : 'text-amber-400'
                      }`}>
                        {myProgressStats.placementScore >= 75 
                          ? '● Drive Ready' 
                          : myProgressStats.placementScore >= 55 
                            ? '● Advancing' 
                            : '● Foundation'}
                      </span>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
                      <span className="text-[11px] font-medium text-slate-400 block">Codes Solved</span>
                      <span className="text-2xl font-bold text-white mt-1 block">{myProgressStats.tasksCount}</span>
                      <span className="text-[11px] text-slate-400 font-medium mt-1 block">{myProgressStats.javaTasksCount} Java Days</span>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
                      <span className="text-[11px] font-medium text-slate-400 block">Tests Attempted</span>
                      <span className="text-2xl font-bold text-white mt-1 block">{myProgressStats.testsCount}</span>
                      <span className="text-[11px] text-slate-400 font-medium mt-1 block">Avg: {myProgressStats.avgAccuracy}%</span>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
                      <span className="text-[11px] font-medium text-slate-400 block">Scholar Points</span>
                      <span className="text-2xl font-bold text-white mt-1 block">{user?.xp || 100}</span>
                      <span className="text-[11px] text-slate-400 font-medium mt-1 block">{user?.coins || 100} SC Energy</span>
                    </div>
                  </div>

                  {/* Tracks & Progress Bars */}
                  <div className="space-y-4 bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 sm:p-5">
                    <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-indigo-400" /> Curriculum Tracks Progress
                    </h3>

                    {/* Java 30-Day Master Track */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-slate-200">30-Day Java Master Track (Basic to Advanced)</span>
                        <span className="text-indigo-400 font-mono font-semibold">{myProgressStats.javaTasksCount} / 30 Days ({Math.min(100, Math.round((myProgressStats.javaTasksCount / 30) * 100))}%)</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div 
                          className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                          style={{ width: `${Math.max(5, Math.min(100, (myProgressStats.javaTasksCount / 30) * 100))}%` }}
                        />
                      </div>
                    </div>

                    {/* Placement Readiness Progress Bar */}
                    <div className="space-y-1.5 pt-1">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-slate-200">Campus Placement & Aptitude Readiness</span>
                        <span className="text-emerald-400 font-mono font-semibold">{myProgressStats.placementScore}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div 
                          className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                          style={{ width: `${myProgressStats.placementScore}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Personal Export Buttons */}
                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      onClick={handleExportMyPDF}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
                    >
                      <Download className="w-4 h-4" /> Download Verified Transcript (.pdf)
                    </button>
                    <button
                      onClick={handleExportMyExcel}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
                    >
                      <FileSpreadsheet className="w-4 h-4" /> Export Activity Log (.xlsx)
                    </button>
                  </div>
                </div>
              )}

              {profileModalTab === 'history' && (
                <div className="space-y-4 animate-fade-in">
                  <h3 className="text-xs font-bold text-gray-300 uppercase tracking-widest">Completed Daily Tasks & Coding</h3>
                  {myProgressStats.tasksList.length === 0 ? (
                    <div className="p-8 text-center bg-white/[0.02] border border-white/5 rounded-2xl text-xs text-gray-500">
                      No daily tasks marked completed yet. Visit <span className="text-brand-teal font-bold">{isGprecPlacementSubdomain(user) ? 'Code Arena & 30D Java' : 'Assigned Tasks'}</span> to complete your Java 30-day track!
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                      {myProgressStats.tasksList.map((t, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="w-6 h-6 rounded-lg bg-brand-teal/20 text-brand-teal text-xs font-bold flex items-center justify-center">
                              #{idx + 1}
                            </span>
                            <div>
                              <p className="text-xs font-bold text-white">{t.subject || 'Java Track'} • <span className="text-brand-teal">{t.dayLabel || 'Day 1'}</span></p>
                              <p className="text-[10px] text-gray-400">{t.taskId || 'Task Complete'}</p>
                            </div>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold border border-emerald-500/20">
                            COMPLETED
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <h3 className="text-xs font-bold text-gray-300 uppercase tracking-widest pt-3">Test Submissions & Scores</h3>
                  {myProgressStats.testsList.length === 0 ? (
                    <div className="p-6 text-center bg-white/[0.02] border border-white/5 rounded-2xl text-xs text-gray-500">
                      No test attempts recorded yet.
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                      {myProgressStats.testsList.map((ts, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between">
                          <div>
                            <p className="text-xs font-bold text-white">{ts.test_title || ts.testTitle || 'Exam Assessment'}</p>
                            <p className="text-[10px] text-gray-400">Score: {ts.score || 0} / {ts.total_marks || ts.totalQuestions || 10}</p>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 text-[10px] font-bold border border-amber-500/20">
                            {ts.accuracy ? `${ts.accuracy}%` : 'Attempted'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              
              {profileModalTab === 'badges' && (
                <div className="space-y-6 animate-fade-in">
                  {/* Placement Tier Card */}
                  {(() => {
                    const tier = getPlacementTier(myProgressStats.placementScore);
                    return (
                      <div className={`p-5 rounded-2xl border ${tier.borderColor} ${tier.bgSoft} flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Current Placement Rank</span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-black tracking-wider bg-black/40 ${tier.textColor} border border-white/10`}>
                              {tier.badge}
                            </span>
                          </div>
                          <h3 className={`text-lg font-black bg-gradient-to-r ${tier.color} bg-clip-text text-transparent`}>
                            {tier.tier}
                          </h3>
                          <p className="text-xs text-gray-300 leading-relaxed max-w-xl">
                            {tier.desc}
                          </p>
                        </div>
                        <div className="text-right sm:border-l sm:border-white/10 sm:pl-5 shrink-0">
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Readiness Score</span>
                          <span className="text-3xl font-black text-white font-mono">{myProgressStats.placementScore}%</span>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Badges Grid */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-xs font-bold text-gray-200 uppercase tracking-wider flex items-center gap-2">
                        <Award className="w-4 h-4 text-amber-400" />
                        <span>Achievement Badges & Skills Earned</span>
                      </h4>
                      <span className="text-[11px] font-bold text-brand-teal">
                        {(gamifyProfile?.badges || ['first_login']).length} / {ALL_ACHIEVEMENTS.length} Unlocked
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
                      {ALL_ACHIEVEMENTS.map(badge => {
                        const userBadges = gamifyProfile?.badges || ['first_login'];
                        const isUnlocked = userBadges.includes(badge.id);
                        return (
                          <div
                            key={badge.id}
                            className={`p-3.5 rounded-2xl border flex items-center gap-3.5 transition-all ${
                              isUnlocked
                                ? 'bg-white/[0.04] border-white/10 text-white'
                                : 'bg-white/[0.01] border-white/5 text-gray-500 opacity-60'
                            }`}
                          >
                            <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0 border ${
                              isUnlocked
                                ? 'bg-amber-400/10 border-amber-400/30 shadow-md shadow-amber-500/10'
                                : 'bg-white/5 border-white/5 grayscale'
                            }`}>
                              {badge.icon}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-1">
                                <h5 className={`text-xs font-bold truncate ${isUnlocked ? 'text-white' : 'text-gray-400'}`}>
                                  {badge.name}
                                </h5>
                                <span className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded ${
                                  isUnlocked ? 'bg-amber-400/20 text-amber-300' : 'bg-white/5 text-gray-500'
                                }`}>
                                  +{badge.xpReward} AP
                                </span>
                              </div>
                              <p className="text-[10px] text-gray-400 leading-snug line-clamp-2 mt-0.5">
                                {badge.desc}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {profileModalTab === 'settings' && (
                <form onSubmit={handleSaveProfile} className="space-y-4 animate-fade-in">
                  <div className="flex flex-col items-center gap-3 mb-4 p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80">
                    <div className="relative group">
                      <ScholarAvatar
                        avatarUrl={avatarUrl || profile.avatarUrl}
                        gender={editGender}
                        name={editName || profile.name}
                        className="w-20 h-20"
                        rounded="rounded-2xl"
                        border="border-2 border-indigo-500/40"
                        showRing={true}
                      />
                      <label 
                        className="absolute inset-0 bg-black/60 rounded-2xl opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer text-white"
                        title="Upload Custom Photo"
                      >
                        <Camera className="w-6 h-6" />
                        <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                      </label>
                    </div>

                    {/* Gender & Avatar Quick Selector */}
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => { setEditGender('male'); setAvatarUrl(''); setImageFile(null); }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                          !avatarUrl && editGender === 'male'
                            ? 'bg-indigo-600 text-white shadow-sm ring-1 ring-indigo-400'
                            : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        <span>👨 3D Male Scholar</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => { setEditGender('female'); setAvatarUrl(''); setImageFile(null); }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                          !avatarUrl && editGender === 'female'
                            ? 'bg-purple-600 text-white shadow-sm ring-1 ring-purple-400'
                            : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        <span>👩 3D Female Scholar</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => { setEditGender('tech'); setAvatarUrl(''); setImageFile(null); }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                          !avatarUrl && editGender === 'tech'
                            ? 'bg-emerald-600 text-white shadow-sm ring-1 ring-emerald-400'
                            : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        <span>⚡ Tech Crest</span>
                      </button>

                      <label className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                        avatarUrl 
                          ? 'bg-indigo-600 text-white shadow-sm ring-1 ring-indigo-400' 
                          : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}>
                        <Camera className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Upload Photo</span>
                        <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                      </label>
                    </div>

                    <span className="text-[11px] text-slate-400">
                      {avatarUrl ? 'Custom photo uploaded' : `Active Avatar: ${editGender === 'female' ? '3D Female Scholar' : editGender === 'tech' ? 'Lumixora Tech Crest' : '3D Male Scholar'}`}
                    </span>
                  </div>

                  {/* Section 1: Basic Identity */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 pb-1 border-b border-white/5">
                      <GraduationCap className="w-3.5 h-3.5 text-brand-teal" />
                      <span className="text-[11px] font-black text-white uppercase tracking-wider">Academic Identity</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Full Name</label>
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          required
                          placeholder="e.g. Mohammed Sowban"
                          className="w-full bg-[#111118] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-gray-200 focus:outline-none focus:border-brand-teal transition-all font-semibold"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-brand-teal block mb-1">Roll Number / Student ID</label>
                        <input
                          type="text"
                          value={editRollNumber}
                          onChange={(e) => setEditRollNumber(e.target.value)}
                          placeholder="e.g. 249XA33106"
                          className="w-full bg-[#111118] border border-brand-teal/30 rounded-xl px-3.5 py-2 text-xs text-brand-teal font-mono uppercase focus:outline-none focus:border-brand-teal transition-all font-bold"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Branch / Department</label>
                        <input
                          type="text"
                          value={editDepartment}
                          onChange={(e) => setEditDepartment(e.target.value)}
                          placeholder="e.g. CSE (AI & ML), ECE, MECH"
                          className="w-full bg-[#111118] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-gray-200 focus:outline-none focus:border-brand-teal transition-all font-semibold"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">College / Institution</label>
                        <input
                          type="text"
                          value={editCollege}
                          onChange={(e) => setEditCollege(e.target.value)}
                          placeholder="e.g. G. Pulla Reddy Engineering College"
                          className="w-full bg-[#111118] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-gray-200 focus:outline-none focus:border-brand-purple transition-all font-semibold"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Year</label>
                        <select
                          value={editYear}
                          onChange={(e) => setEditYear(e.target.value)}
                          className="w-full bg-[#111118] border border-white/10 rounded-xl px-2.5 py-2 text-xs text-gray-200 focus:outline-none focus:border-white/20 transition-all cursor-pointer font-medium"
                        >
                          <option value="1st Year">1st Year</option>
                          <option value="2nd Year">2nd Year</option>
                          <option value="3rd Year">3rd Year</option>
                          <option value="4th Year">4th Year</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Semester</label>
                        <select
                          value={editSemester}
                          onChange={(e) => setEditSemester(e.target.value)}
                          className="w-full bg-[#111118] border border-white/10 rounded-xl px-2.5 py-2 text-xs text-gray-200 focus:outline-none focus:border-white/20 transition-all cursor-pointer font-medium"
                        >
                          {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
                            <option key={s} value={String(s)}>Sem {s}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Section</label>
                        <input
                          type="text"
                          value={editSection}
                          onChange={(e) => setEditSection(e.target.value)}
                          placeholder="e.g. A"
                          className="w-full bg-[#111118] border border-white/10 rounded-xl px-2.5 py-2 text-xs text-gray-200 uppercase text-center focus:outline-none focus:border-brand-teal transition-all font-bold"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 block mb-1">Gender</label>
                        <select
                          value={editGender}
                          onChange={(e) => setEditGender(e.target.value)}
                          className="w-full bg-[#111118] border border-indigo-500/30 rounded-xl px-2.5 py-2 text-xs text-indigo-200 focus:outline-none focus:border-indigo-400 transition-all cursor-pointer font-medium"
                        >
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                          <option value="tech">Tech Emblem</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Degree / Qualification</label>
                        <input
                          type="text"
                          value={editQualification}
                          onChange={(e) => setEditQualification(e.target.value)}
                          placeholder="e.g. B.Tech, M.Tech, MCA"
                          className="w-full bg-[#111118] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-gray-200 focus:outline-none focus:border-brand-purple transition-all"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Place / City</label>
                        <input
                          type="text"
                          value={editPlace}
                          onChange={(e) => setEditPlace(e.target.value)}
                          placeholder="e.g. Kurnool, AP"
                          className="w-full bg-[#111118] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-gray-200 focus:outline-none focus:border-brand-blue transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Contact & Career Targets */}
                  <div className="space-y-3 pt-2">
                    <div className="flex items-center gap-2 pb-1 border-b border-white/5">
                      <Sparkles className="w-3.5 h-3.5 text-brand-purple" />
                      <span className="text-[11px] font-black text-white uppercase tracking-wider">Contact & Career Roadmap</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Mobile / WhatsApp Number</label>
                        <input
                          type="text"
                          value={editMobileNumber}
                          onChange={(e) => setEditMobileNumber(e.target.value)}
                          placeholder="e.g. +91 9876543210"
                          className="w-full bg-[#111118] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-gray-200 focus:outline-none focus:border-brand-teal transition-all font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Target CGPA</label>
                        <input
                          type="text"
                          value={editCgpa}
                          onChange={(e) => setEditCgpa(e.target.value)}
                          placeholder="e.g. 9.0"
                          className="w-full bg-[#111118] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-gray-200 focus:outline-none focus:border-brand-teal transition-all font-mono font-bold"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Career Goal</label>
                        <select
                          value={editCareerGoal}
                          onChange={(e) => setEditCareerGoal(e.target.value)}
                          className="w-full bg-[#111118] border border-white/10 rounded-xl px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-brand-purple transition-all cursor-pointer"
                        >
                          <option value="Placement">Campus Placement (Software Engineer)</option>
                          <option value="Higher Studies">Higher Studies (MS / M.Tech)</option>
                          <option value="GATE / PSU">GATE / PSU Examination</option>
                          <option value="Tech Startup">Tech Startup Founder</option>
                          <option value="AI / ML Research">AI / ML Research</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Learning Style</label>
                        <select
                          value={editLearningStyle}
                          onChange={(e) => setEditLearningStyle(e.target.value)}
                          className="w-full bg-[#111118] border border-white/10 rounded-xl px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-brand-blue transition-all cursor-pointer"
                        >
                          <option value="Practical">Practical / Hands-on Coding</option>
                          <option value="Theory First">Theory & Core Concepts First</option>
                          <option value="Project Driven">Project-Driven Building</option>
                          <option value="Competitive">Competitive Coding</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Focus / Weak Subjects (For AI Twin)</label>
                      <input
                        type="text"
                        value={editWeakSubjects}
                        onChange={(e) => setEditWeakSubjects(e.target.value)}
                        placeholder="e.g. Data Structures, Operating Systems, DBMS"
                        className="w-full bg-[#111118] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-gray-200 focus:outline-none focus:border-brand-purple transition-all"
                      />
                    </div>
                  </div>

                  {/* Section 3: Developer & Coding Profiles */}
                  <div className="space-y-3 pt-2">
                    <div className="flex items-center gap-2 pb-1 border-b border-white/5">
                      <Code className="w-3.5 h-3.5 text-amber-400" />
                      <span className="text-[11px] font-black text-white uppercase tracking-wider">Coding & Tech Handles</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block mb-1">LeetCode Username</label>
                        <input
                          type="text"
                          value={editLeetcode}
                          onChange={(e) => setEditLeetcode(e.target.value)}
                          placeholder="e.g. leet_coder"
                          className="w-full bg-[#111118] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-gray-200 focus:outline-none focus:border-amber-400 transition-all font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 block mb-1">HackerRank Username</label>
                        <input
                          type="text"
                          value={editHackerrank}
                          onChange={(e) => setEditHackerrank(e.target.value)}
                          placeholder="e.g. hr_coder"
                          className="w-full bg-[#111118] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-gray-200 focus:outline-none focus:border-emerald-400 transition-all font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-gray-300 block mb-1">GitHub Profile Username</label>
                        <input
                          type="text"
                          value={editGithub}
                          onChange={(e) => setEditGithub(e.target.value)}
                          placeholder="e.g. github_scholar"
                          className="w-full bg-[#111118] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-gray-200 focus:outline-none focus:border-white/30 transition-all font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-brand-blue block mb-1">LinkedIn Profile Username</label>
                        <input
                          type="text"
                          value={editLinkedin}
                          onChange={(e) => setEditLinkedin(e.target.value)}
                          placeholder="e.g. in/scholar-name"
                          className="w-full bg-[#111118] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-gray-200 focus:outline-none focus:border-brand-blue transition-all font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSaving}
                    className="w-full py-3.5 rounded-xl font-bold text-xs tracking-wide bg-gradient-to-r from-brand-teal to-brand-blue text-black hover:opacity-90 transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-4"
                  >
                    {isSaving ? <span>Saving Verified Details...</span> : <span>Save All Profile Changes</span>}
                  </button>
                </form>
              )}

              {profileModalTab === 'portals' && (() => {
                const isGprecSub = isGprecPlacementSubdomain(user);
                const activePortalsList = isGprecSub ? GPREC_PORTALS : ALL_PORTALS;
                return (
                  <div className="space-y-4 animate-fade-in">
                    {/* Header info */}
                    <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between gap-3">
                      <div>
                        <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider">
                          {isGprecSub ? 'Customize GPREC Placement Modules' : 'Customize Visible Portals'}
                        </h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {isGprecSub 
                            ? 'Select which official placement modules appear in your sidebar.'
                            : 'Choose which portals appear in your sidebar. All tools remain accessible anytime via Spotlight (Ctrl+K).'}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setEditActivePortals(activePortalsList.map(p => p.id))}
                          className="px-2.5 py-1 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 text-xs font-medium border border-indigo-500/30 transition-colors cursor-pointer"
                        >
                          Select All
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditActivePortals(isGprecSub 
                            ? ['ai-commander', 'interview', 'coding-practice', 'contact', 'report-bug'] 
                            : ['dashboard', 'learning-hub', 'previous-papers', 'doubts', 'ai-commander', 'interview', 'coding-practice', 'contribute', 'contact', 'report-bug']
                          )}
                          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition-colors cursor-pointer"
                        >
                          Reset
                        </button>
                      </div>
                    </div>

                    {/* Portals Checklist Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[380px] overflow-y-auto pr-1 custom-scrollbar">
                      {activePortalsList.map(portal => {
                        const isChecked = editActivePortals.includes(portal.id);
                        return (
                          <div
                            key={portal.id}
                            onClick={() => {
                              setEditActivePortals(prev => 
                                prev.includes(portal.id) 
                                  ? prev.filter(id => id !== portal.id) 
                                  : [...prev, portal.id]
                              );
                            }}
                            className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all select-none ${
                              isChecked
                                ? 'bg-indigo-950/30 border-indigo-500/40 text-slate-100 shadow-xs'
                                : 'bg-slate-950/40 border-slate-800/60 text-slate-400 hover:bg-slate-900/60 hover:text-slate-200'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0 pr-2">
                              <span className={`w-2 h-2 rounded-full shrink-0 ${isChecked ? 'bg-indigo-400 shadow-xs' : 'bg-slate-600'}`} />
                              <span className="text-xs font-semibold truncate">{portal.label}</span>
                            </div>

                            {/* Modern Toggle Pill */}
                            <div className={`w-8 h-4.5 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                              isChecked ? 'bg-indigo-600 justify-end' : 'bg-slate-800 justify-start'
                            }`}>
                              <div className="w-3.5 h-3.5 rounded-full bg-white shadow-xs" />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Save Button */}
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={handleSaveProfile}
                      className="w-full py-3 rounded-xl font-semibold text-xs tracking-wide bg-indigo-600 hover:bg-indigo-500 text-white transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-3"
                    >
                      {isSaving ? <span>Saving Settings...</span> : <span>Save Workspace Portals</span>}
                    </button>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* Mandatory Official Student Name & Roll Update Modal */}
      {showNameUpdatePrompt && (
        <div className="fixed inset-0 z-[999999] bg-black/85 backdrop-blur-2xl flex items-center justify-center p-4">
          <div className="max-w-md w-full glass-panel bg-[#0e0e1a] border-2 border-amber-400/50 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5 animate-fade-in">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400/20 to-orange-500/20 border border-amber-400/50 flex items-center justify-center text-3xl mx-auto shadow-xl shadow-amber-400/20">
              🎓
            </div>
            <div className="text-center space-y-1.5">
              <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                Action Required
              </span>
              <h3 className="text-lg sm:text-xl font-black text-white font-sora pt-1">
                Enter Official Student Details
              </h3>
              <p className="text-xs text-gray-300 leading-relaxed">
                Your account is currently named <span className="text-amber-300 font-bold font-mono">"Scholar"</span>. Please enter your official full name and college roll number for placement dossiers & verified exam records.
              </p>
            </div>

            <form onSubmit={handleQuickNameUpdate} className="space-y-4 pt-1">
              <div>
                <label className="text-[11px] font-bold text-gray-300 uppercase tracking-wider block mb-1.5">
                  Full Name (As per College Records) *
                </label>
                <input
                  type="text"
                  required
                  value={newNameInput}
                  onChange={(e) => setNewNameInput(e.target.value)}
                  placeholder="e.g. Bugulu Akshaya / Rahul Sharma"
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/20 text-white text-xs font-semibold focus:border-amber-400 focus:outline-none transition-all"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-gray-300 uppercase tracking-wider block mb-1.5">
                  College Roll Number *
                </label>
                <input
                  type="text"
                  required
                  value={newRollInput}
                  onChange={(e) => setNewRollInput(e.target.value.toUpperCase())}
                  placeholder="e.g. 249XA33106"
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/20 text-white text-xs font-semibold focus:border-amber-400 focus:outline-none uppercase font-mono transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={isUpdatingName || !newNameInput.trim()}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-600 hover:from-amber-300 hover:to-orange-400 text-black font-black text-xs uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-xl shadow-orange-500/25 mt-2"
              >
                {isUpdatingName ? (
                  <span>Saving Official Records...</span>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Save & Continue to Platform</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Floating AI Platform Navigator Chatbot Launcher (Hidden on gprec placement subdomain) */}
      {!isGprecPlacementSubdomain(user) && (
        <div className="fixed bottom-5 right-5 z-40 select-none">
          <button
            onClick={() => setShowNavigatorBot(true)}
            title="Chat with Lumix AI Assistant"
            aria-label="Open AI Chatbot"
            className="group relative flex items-center cursor-pointer"
          >
            {/* Hover Tooltip Pill - ONLY shows on hover so it occupies 0 permanent screen space */}
            <div className="absolute right-full mr-3 hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/90 dark:bg-slate-900/95 text-white text-xs font-semibold border border-indigo-500/30 shadow-xl backdrop-blur-md opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all duration-200 pointer-events-none whitespace-nowrap">
              <Bot className="w-3.5 h-3.5 text-indigo-400" />
              <span>Ask Lumix AI</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse ml-0.5" />
            </div>

            {/* Compact Chatbot Floating Circle */}
            <div className="relative w-12 h-12 sm:w-13 sm:h-13 rounded-full p-[2px] bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 shadow-[0_8px_25px_rgba(99,102,241,0.35)] group-hover:shadow-[0_12px_32px_rgba(168,85,247,0.5)] group-hover:scale-105 active:scale-95 transition-all duration-300">
              {/* Outer ambient glow */}
              <div className="absolute -inset-0.5 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 opacity-40 blur-sm group-hover:opacity-75 transition duration-300 pointer-events-none" />

              {/* Bot Button Body */}
              <div className="relative w-full h-full rounded-full bg-slate-900 dark:bg-[#0B0F19] flex items-center justify-center overflow-hidden">
                {/* Subtle sheen */}
                <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/20 via-transparent to-purple-500/20 pointer-events-none" />

                {/* Robot Chatbot Icon */}
                <div className="relative z-10 text-white transition-transform duration-300 group-hover:scale-110">
                  <Bot className="w-6 h-6 text-white drop-shadow-[0_2px_6px_rgba(99,102,241,0.6)]" />
                  <Sparkles className="w-2.5 h-2.5 text-amber-300 absolute -top-1 -right-1 animate-pulse" />
                </div>

                {/* Online Indicator Badge */}
                <span className="absolute top-1 right-1 flex h-2.5 w-2.5 z-20">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400 ring-1.5 ring-slate-900" />
                </span>
              </div>
            </div>
          </button>
        </div>
      )}

      {/* Lumixora Platform Navigator Chatbot Modal */}
      <PlatformNavigatorChatbot
        isOpen={showNavigatorBot}
        onClose={() => setShowNavigatorBot(false)}
        onNavigate={(tab) => {
          setActiveTab(tab);
          setShowNavigatorBot(false);
        }}
        user={user}
      />

      {/* Global Command / Spotlight Search Modal */}
      <GlobalSearchModal 
        isOpen={showGlobalSearch} 
        onClose={() => setShowGlobalSearch(false)} 
        onSelectTab={(tab) => setActiveTab(tab)} 
      />
    </div>
  );
}

