import React, { useEffect, useMemo, useState } from 'react';
import {
  Search, BookOpen, ChevronRight, Map, Clock, Shield, Plus, Trash2,
  Edit2, X, Video, Layers, Bookmark, PlayCircle, Sparkles,
  CheckCircle2, AlertCircle, Building2, Compass, GraduationCap, Upload
} from 'lucide-react';
import SubjectPage from './SubjectPage';
import VideoPortal from './VideoPortal';
import NotesPlatform from './NotesPlatform';
import PostNotesModal from '../components/academy/PostNotesModal';
import { useData } from '../context/DataContext';
import { isFounderEmail } from '../utils/authSecurity';
import { loadStudentAcademyState, saveStudentAcademyState } from '../services/resourceAcademyStore';

const INSTITUTIONS = ['GPREC (Autonomous)', 'JNTUA Affiliated', 'JNTUH Affiliated', 'Autonomous Engineering'];
const BRANCHES = ['CSE', 'CSM', 'ECE', 'EEE', 'Civil', 'Mechanical'];
const SEMESTERS = ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6', 'Sem 7', 'Sem 8'];
const SCHEMES = [
  { id: 'Scheme-2026', label: 'Scheme-2026 (Autonomous)' },
  { id: '2023 Scheme', label: 'Scheme-2023 (Autonomous)' },
  { id: 'Future Regulations', label: 'Future / Custom Regulations' },
  { id: 'All', label: 'All Curricula' },
];

function detectBranch(user) {
  const raw = user?.branch || user?.department || '';
  const ub = String(raw).toUpperCase().trim();
  if (!ub) return '';
  if (ub === 'CIVIL') return 'Civil';
  if (ub === 'MECHANICAL' || ub === 'MECH') return 'Mechanical';
  if (BRANCHES.includes(ub)) return ub;
  return '';
}

function detectSemester(user) {
  const raw = user?.semester || user?.sem || '';
  const num = String(raw).replace(/[^0-9]/g, '');
  if (num && Number(num) >= 1 && Number(num) <= 8) return `Sem ${num}`;
  return '';
}

function getUnitProgressSummary(subject) {
  try {
    const saved = JSON.parse(localStorage.getItem(`lumixora_unit_progress_${subject.id}`) || '{}');
    const completedCount = Object.values(saved).filter(Boolean).length;
    const totalUnits = Array.isArray(subject.syllabus) && subject.syllabus.length > 0 ? subject.syllabus.length : 5;
    return { completedCount, totalUnits };
  } catch {
    return { completedCount: 0, totalUnits: Array.isArray(subject.syllabus) ? Math.max(subject.syllabus.length, 1) : 5 };
  }
}

export default function LearningHub({ user, setActiveTab, initialTab = 'videos' }) {
  const { hubSubjects, addHubSubject, updateHubSubject, deleteHubSubject } = useData();
  const [activeHubView, setActiveHubView] = useState(
    initialTab === 'resources' || initialTab === 'notes' ? 'resources' : 'videos'
  );

  const detectedBranch = detectBranch(user);
  const detectedSem = detectSemester(user);
  const detectedInstitution = user?.institution || user?.college || '';

  const [studentState, setStudentState] = useState(null);
  const [showProfilePrompt, setShowProfilePrompt] = useState(false);

  const [selectedInstitution, setSelectedInstitution] = useState(detectedInstitution || 'GPREC (Autonomous)');
  const [selectedScheme, setSelectedScheme] = useState('All');
  const [selectedBranch, setSelectedBranch] = useState(detectedBranch || 'CSE');
  const [selectedSem, setSelectedSem] = useState(detectedSem || 'Sem 5');

  const [categoryFilter, setCategoryFilter] = useState('all'); // 'all' | 'theory' | 'labs'
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSubject, setActiveSubject] = useState(null);
  const [initialUnitId, setInitialUnitId] = useState(null);

  const isUserFounder = user?.role === 'founder' || isFounderEmail(user?.email);
  const [isFounderMode, setIsFounderMode] = useState(false);
  const [postNotesModalOpen, setPostNotesModalOpen] = useState(false);
  const [postNotesTargetSubject, setPostNotesTargetSubject] = useState(null);

  // Modal State for adding/editing subject & syllabus units
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [subjectForm, setSubjectForm] = useState({
    name: '',
    code: '',
    credits: 3,
    difficulty: 'Medium',
    scheme: 'Scheme-2026',
    branch: 'CSE',
    semester: 'Sem 1',
    syllabusText: '',
  });

  // Load persisted student academic state (cross-device resume, bookmarks, profile)
  useEffect(() => {
    let active = true;
    loadStudentAcademyState(user?.email).then((st) => {
      if (!active) return;
      setStudentState(st);

      const hasProfileBranch = Boolean(st.branch || detectedBranch);
      const hasProfileSem = Boolean(st.semester || detectedSem);

      if (st.institution || detectedInstitution) {
        setSelectedInstitution(st.institution || detectedInstitution);
      }
      if (st.scheme) setSelectedScheme(st.scheme);
      if (st.branch || detectedBranch) setSelectedBranch(st.branch || detectedBranch);
      if (st.semester || detectedSem) setSelectedSem(st.semester || detectedSem);

      // Prompt transparently when academic profile info is incomplete instead of silently guessing
      if ((!hasProfileBranch || !hasProfileSem) && !localStorage.getItem('lx_profile_prompt_dismissed')) {
        setShowProfilePrompt(true);
      }
    });
    return () => {
      active = false;
    };
  }, [user?.email, detectedBranch, detectedSem, detectedInstitution]);

  // Hash synchronization for deep-linked subjects
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#/learning-hub/subject-')) {
        const subId = hash.replace('#/learning-hub/subject-', '');
        const matched = hubSubjects.find((s) => String(s.id) === subId);
        if (matched) setActiveSubject(matched);
      } else if (hash === '#/learning-hub' || hash === 'learning-hub') {
        setActiveSubject(null);
      }
    };
    window.addEventListener('hashchange', handleHash);
    handleHash();
    return () => window.removeEventListener('hashchange', handleHash);
  }, [hubSubjects]);

  const handleSelectSubject = async (subject, unitId = null) => {
    setInitialUnitId(unitId);
    setActiveSubject(subject);
    window.location.hash = `#/learning-hub/subject-${subject.id}`;

    // Update recently studied trail
    const existingRecent = (studentState?.recent_subjects || []).filter((id) => id !== subject.id);
    const updatedRecent = [subject.id, ...existingRecent].slice(0, 6);
    const updated = await saveStudentAcademyState(user?.email, {
      last_subject_id: subject.id,
      last_unit_id: unitId || studentState?.last_unit_id || '',
      recent_subjects: updatedRecent,
    });
    setStudentState(updated);
  };

  const handleBackFromSubject = () => {
    setActiveSubject(null);
    setInitialUnitId(null);
    window.location.hash = '#/learning-hub';
    loadStudentAcademyState(user?.email).then(setStudentState);
  };

  const handleSaveAcademicProfile = async (e) => {
    e.preventDefault();
    const updated = await saveStudentAcademyState(user?.email, {
      institution: selectedInstitution,
      scheme: selectedScheme,
      branch: selectedBranch,
      semester: selectedSem,
    });
    setStudentState(updated);
    setShowProfilePrompt(false);
  };

  // Curriculum Filtering
  const matchesFilterSet = useMemo(() => {
    return hubSubjects.filter((sub) => {
      const branchMatch =
        sub.branch === selectedBranch ||
        (Array.isArray(sub.branchesApplicable) && sub.branchesApplicable.includes(selectedBranch));
      const semMatch =
        sub.semester === selectedSem ||
        (Array.isArray(sub.semestersApplicable) && sub.semestersApplicable.includes(selectedSem));
      const schemeMatch =
        selectedScheme === 'All' ||
        (selectedScheme === 'Scheme-2026' &&
          (sub.scheme === 'Scheme-2026' || (!sub.scheme && (sub.semester === 'Sem 1' || sub.semester === 'Sem 2')))) ||
        (selectedScheme === '2023 Scheme' && (sub.scheme === '2023 Scheme' || !sub.scheme)) ||
        (selectedScheme === 'Future Regulations' && sub.scheme === 'Future Regulations');

      return branchMatch && semMatch && schemeMatch;
    });
  }, [hubSubjects, selectedBranch, selectedSem, selectedScheme]);

  const isLabSubject = (sub) => {
    const n = (sub.name || '').toLowerCase();
    return n.includes('lab') || n.includes('workshop') || n.includes('practice') || (sub.category || '').toLowerCase().includes('lab');
  };

  const theoryCount = matchesFilterSet.filter((s) => !isLabSubject(s)).length;
  const labCount = matchesFilterSet.filter((s) => isLabSubject(s)).length;

  const filteredSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    // When searching by topic/code globally across the whole curriculum, also search syllabus topics
    const basePool = q.length >= 2 ? hubSubjects : matchesFilterSet;

    return basePool.filter((sub) => {
      const catOk =
        categoryFilter === 'all' ||
        (categoryFilter === 'labs' && isLabSubject(sub)) ||
        (categoryFilter === 'theory' && !isLabSubject(sub));
      if (!catOk) return false;

      if (!q) return true;
      const inTitle = (sub.name || '').toLowerCase().includes(q);
      const inCode = (sub.code || '').toLowerCase().includes(q);
      const inSyllabus = Array.isArray(sub.syllabus) && sub.syllabus.some((u) => u.toLowerCase().includes(q));
      return inTitle || inCode || inSyllabus;
    });
  }, [hubSubjects, matchesFilterSet, searchQuery, categoryFilter]);

  // Continuity & Revision Insights
  const resumeSubject = useMemo(
    () => hubSubjects.find((s) => s.id === studentState?.last_subject_id) || null,
    [hubSubjects, studentState?.last_subject_id]
  );

  const recentSubjects = useMemo(
    () =>
      (studentState?.recent_subjects || [])
        .map((id) => hubSubjects.find((s) => s.id === id))
        .filter(Boolean)
        .slice(0, 4),
    [hubSubjects, studentState?.recent_subjects]
  );

  const bookmarkedTopics = studentState?.bookmarks_json || [];

  const recommendedRevision = useMemo(() => {
    const pool = matchesFilterSet.length > 0 ? matchesFilterSet : hubSubjects;
    const inProgress = pool.filter((sub) => {
      const { completedCount, totalUnits } = getUnitProgressSummary(sub);
      return completedCount > 0 && completedCount < totalUnits;
    });
    if (inProgress.length > 0) return inProgress.slice(0, 2);
    return pool.slice(0, 2);
  }, [matchesFilterSet, hubSubjects]);

  // Modal handlers
  const handleOpenAddModal = () => {
    setIsEditing(false);
    setSubjectForm({
      name: '',
      code: '',
      credits: 3,
      difficulty: 'Medium',
      scheme: selectedScheme === 'All' ? 'Scheme-2026' : selectedScheme,
      branch: selectedBranch,
      semester: selectedSem,
      syllabusText: 'Unit I: Foundations & Principles\nUnit II: Core Methodology\nUnit III: Applications & Analysis',
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (e, subject) => {
    e.stopPropagation();
    setIsEditing(true);
    setEditingId(subject.id);
    setSubjectForm({
      name: subject.name,
      code: subject.code,
      credits: subject.credits,
      difficulty: subject.difficulty || 'Medium',
      scheme: subject.scheme || 'Scheme-2026',
      branch: subject.branch || selectedBranch,
      semester: subject.semester || selectedSem,
      syllabusText: Array.isArray(subject.syllabus) ? subject.syllabus.join('\n') : '',
    });
    setIsModalOpen(true);
  };

  const handleSaveSubject = async (e) => {
    e.preventDefault();
    const syllabusArr = subjectForm.syllabusText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name: subjectForm.name,
      code: subjectForm.code,
      credits: Number(subjectForm.credits) || 3,
      difficulty: subjectForm.difficulty,
      scheme: subjectForm.scheme,
      branch: subjectForm.branch,
      semester: subjectForm.semester,
      syllabus: syllabusArr,
    };

    if (isEditing) {
      await updateHubSubject(editingId, payload);
    } else {
      await addHubSubject(payload);
    }
    setIsModalOpen(false);
  };

  const handleDeleteSubject = async (e, id) => {
    e.stopPropagation();
    if (window.confirm('Delete this subject from Resource Academy?')) {
      await deleteHubSubject(id);
    }
  };

  if (activeSubject) {
    return (
      <SubjectPage
        subject={activeSubject}
        initialUnitId={initialUnitId}
        institution={selectedInstitution}
        onBack={handleBackFromSubject}
        onNavigateBranchSem={(b, s) => {
          setActiveSubject(null);
          window.location.hash = '#/learning-hub';
          if (b) setSelectedBranch(b);
          if (s) setSelectedSem(s);
        }}
        onSwitchTab={setActiveTab}
        user={user}
      />
    );
  }

  return (
    <div className="learning-hub-theme space-y-6 animate-fade-in pb-14 max-w-6xl mx-auto p-4 sm:p-6 md:p-8 rounded-2xl">
      {/* Top Bar: Clean Horizontal Navigation & Academic Context */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-2 bg-[#FFFFFF] rounded-[12px] border border-[#BDBDBD]">
        <div className="inline-flex p-1 bg-[#EAEAEA] rounded-[8px] gap-1">
          <button
            type="button"
            onClick={() => { setActiveHubView('resources'); setActiveSubject(null); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-[6px] text-xs font-bold transition-colors cursor-pointer ${
              activeHubView === 'resources' ? 'bg-[#004B8D] text-white' : 'text-[#626975] hover:text-[#172633]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Resource Academy &amp; Notes</span>
          </button>

          <button
            type="button"
            onClick={() => { setActiveHubView('videos'); setActiveSubject(null); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-[6px] text-xs font-bold transition-colors cursor-pointer ${
              activeHubView === 'videos' ? 'bg-[#004B8D] text-white' : 'text-[#626975] hover:text-[#172633]'
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            <span>Academic Video Lectures</span>
          </button>
        </div>

        <div className="flex items-center gap-2.5 px-2 justify-between sm:justify-end">
          <button
            type="button"
            onClick={() => setShowProfilePrompt((v) => !v)}
            className="text-xs font-medium text-[#626975] hover:text-[#172633] flex items-center gap-1.5 cursor-pointer"
            title="Update academic institution, branch & semester"
          >
            <Building2 className="w-3.5 h-3.5 text-[#004B8D]" />
            <span>{selectedInstitution} · {selectedBranch} · {selectedSem}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPostNotesTargetSubject(filteredSubjects[0] || hubSubjects[0] || null);
              setPostNotesModalOpen(true);
            }}
            className="px-3.5 py-1.5 rounded-[6px] bg-[#FF6600] hover:bg-[#e55b00] text-white text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Post / Drive Link</span>
          </button>

          {isUserFounder && (
            <button
              type="button"
              onClick={() => setIsFounderMode(!isFounderMode)}
              className={`px-3 py-1.5 rounded-[6px] border text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                isFounderMode
                  ? 'bg-[#004B8D] text-white border-[#004B8D]'
                  : 'bg-[#FFFFFF] border-[#BDBDBD] text-[#172633] hover:border-[#004B8D]'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>{isFounderMode ? 'Founder Studio: ON' : 'Founder Mode'}</span>
            </button>
          )}
        </div>
      </div>

      {activeHubView === 'videos' ? (
        <VideoPortal user={user} setActiveTab={setActiveTab} />
      ) : (
        <div className="space-y-6">
          {/* Transparent Academic Profile Verification Banner (when incomplete or edited) */}
          {showProfilePrompt && (
            <form
              onSubmit={handleSaveAcademicProfile}
              className="p-5 rounded-[12px] border border-[#BDBDBD] bg-[#FFFFFF] space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <GraduationCap className="w-5 h-5 text-[#004B8D] mt-0.5 shrink-0" />
                  <div>
                    <h3 className="text-sm font-bold text-[#172633]">Confirm Your Academic Profile</h3>
                    <p className="text-xs text-[#626975] mt-0.5">
                      Select your exact institution, regulation, branch, and semester so Resource Academy displays your official syllabus.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    localStorage.setItem('lx_profile_prompt_dismissed', '1');
                    setShowProfilePrompt(false);
                  }}
                  className="text-gray-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="text-[11px] text-gray-400 block mb-1">Institution</label>
                  <select
                    value={selectedInstitution}
                    onChange={(e) => setSelectedInstitution(e.target.value)}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    {INSTITUTIONS.map((inst) => <option key={inst} value={inst}>{inst}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-gray-400 block mb-1">Regulation / Scheme</label>
                  <select
                    value={selectedScheme}
                    onChange={(e) => setSelectedScheme(e.target.value)}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    {SCHEMES.map((sch) => <option key={sch.id} value={sch.id}>{sch.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-gray-400 block mb-1">Branch</label>
                  <select
                    value={selectedBranch}
                    onChange={(e) => setSelectedBranch(e.target.value)}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    {BRANCHES.map((b) => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-gray-400 block mb-1">Semester</label>
                  <select
                    value={selectedSem}
                    onChange={(e) => setSelectedSem(e.target.value)}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    {SEMESTERS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-black text-xs font-extrabold cursor-pointer"
                >
                  Save Academic Profile
                </button>
              </div>
            </form>
          )}

          {/* Resume Learning & Personalized Continuity Bar */}
          {(resumeSubject || recentSubjects.length > 0 || bookmarkedTopics.length > 0) && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {resumeSubject && (
                <div className="p-4 rounded-2xl border border-white/10 bg-[#0e1422] flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-teal-400 block">
                      Resume Learning
                    </span>
                    <h4 className="text-sm font-bold text-white truncate mt-0.5">{resumeSubject.name}</h4>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      {resumeSubject.code} · {resumeSubject.semester}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectSubject(resumeSubject, studentState?.last_unit_id)}
                    className="px-3.5 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-black text-xs font-extrabold flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <PlayCircle className="w-3.5 h-3.5" /> Resume
                  </button>
                </div>
              )}

              {recentSubjects.length > 0 && (
                <div className="p-4 rounded-2xl border border-white/10 bg-[#0e1422] space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
                    Recently Studied
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {recentSubjects.map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => handleSelectSubject(sub)}
                        className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-semibold text-gray-200 cursor-pointer"
                      >
                        {sub.code}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {bookmarkedTopics.length > 0 ? (
                <div className="p-4 rounded-2xl border border-white/10 bg-[#0e1422] space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1">
                    <Bookmark className="w-3 h-3" /> Bookmarked Topics ({bookmarkedTopics.length})
                  </span>
                  <div className="space-y-1 max-h-16 overflow-y-auto">
                    {bookmarkedTopics.slice(0, 3).map((bm, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          const target = hubSubjects.find((s) => s.id === bm.subjectId);
                          if (target) handleSelectSubject(target, bm.unitId);
                        }}
                        className="block w-full text-left text-[11px] text-gray-300 hover:text-teal-300 truncate cursor-pointer"
                      >
                        • {bm.subjectCode}: {bm.unitTitle}
                      </button>
                    ))}
                  </div>
                </div>
              ) : recommendedRevision.length > 0 && (
                <div className="p-4 rounded-2xl border border-white/10 bg-[#0e1422] space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-teal-400 flex items-center gap-1">
                    <Compass className="w-3 h-3" /> Recommended Revision
                  </span>
                  <div className="space-y-1">
                    {recommendedRevision.map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => handleSelectSubject(sub)}
                        className="block w-full text-left text-[11px] text-gray-300 hover:text-white truncate cursor-pointer"
                      >
                        → {sub.code}: {sub.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Unified Clean Filter Toolbar */}
          <div className="bg-[#0e1422] border border-white/10 rounded-2xl p-4">
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1.5 bg-black/40 border border-white/10 px-3 py-1.5 rounded-xl">
                  <Layers className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                  <select
                    value={selectedScheme}
                    onChange={(e) => setSelectedScheme(e.target.value)}
                    className="bg-transparent text-xs font-bold text-white outline-none cursor-pointer"
                  >
                    {SCHEMES.map((sch) => (
                      <option key={sch.id} value={sch.id} className="bg-[#111827] text-white">
                        {sch.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1.5 bg-[#FFFFFF] border border-[#BDBDBD] px-3 py-1.5 rounded-[8px]">
                  <span className="text-[11px] text-[#626975]">Branch:</span>
                  <select
                    value={selectedBranch}
                    onChange={(e) => setSelectedBranch(e.target.value)}
                    className="bg-transparent text-xs font-bold text-[#004B8D] outline-none cursor-pointer"
                  >
                    {BRANCHES.map((b) => (
                      <option key={b} value={b} className="bg-[#FFFFFF] text-[#172633]">{b}</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1.5 bg-[#FFFFFF] border border-[#BDBDBD] px-3 py-1.5 rounded-[8px]">
                  <span className="text-[11px] text-[#626975]">Sem:</span>
                  <select
                    value={selectedSem}
                    onChange={(e) => setSelectedSem(e.target.value)}
                    className="bg-transparent text-xs font-bold text-[#172633] outline-none cursor-pointer"
                  >
                    {SEMESTERS.map((s) => (
                      <option key={s} value={s} className="bg-[#FFFFFF] text-[#172633]">{s}</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center p-1 bg-[#EAEAEA] rounded-[8px] text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setCategoryFilter('all')}
                    className={`px-2.5 py-1 rounded-[6px] cursor-pointer ${categoryFilter === 'all' ? 'bg-[#004B8D] text-white' : 'text-[#626975] hover:text-[#172633]'}`}
                  >
                    All ({matchesFilterSet.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setCategoryFilter('theory')}
                    className={`px-2.5 py-1 rounded-[6px] cursor-pointer ${categoryFilter === 'theory' ? 'bg-[#004B8D] text-white' : 'text-[#626975] hover:text-[#172633]'}`}
                  >
                    Theory ({theoryCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setCategoryFilter('labs')}
                    className={`px-2.5 py-1 rounded-[6px] cursor-pointer ${categoryFilter === 'labs' ? 'bg-[#004B8D] text-white' : 'text-[#626975] hover:text-[#172633]'}`}
                  >
                    Labs ({labCount})
                  </button>
                </div>
              </div>

              <div className="relative w-full lg:w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#626975]" />
                <input
                  type="text"
                  placeholder="Search subjects, codes (IQTA, CS202) or unit topics..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#FFFFFF] border border-[#BDBDBD] rounded-[8px] pl-9 pr-8 py-2 text-xs text-[#172633] placeholder-[#626975] focus:outline-none focus:border-[#004B8D]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#626975] hover:text-[#172633] text-xs cursor-pointer"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
          </div>

          {selectedScheme === '2023 Scheme' ? (
            <NotesPlatform
              user={user}
              setActiveTab={setActiveTab}
              initialBranch={selectedBranch}
              initialSem={selectedSem}
            />
          ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2 text-sm font-bold text-[#172633]">
                <BookOpen className="w-4 h-4 text-[#004B8D]" />
                <span>
                  {searchQuery.trim().length >= 2
                    ? `Search Results for "${searchQuery}"`
                    : `${selectedInstitution} · ${selectedBranch} · ${selectedSem}`}
                </span>
                <span className="text-xs font-normal text-[#626975]">({filteredSubjects.length} subjects)</span>
              </div>

              {isFounderMode && (
                <button
                  type="button"
                  onClick={handleOpenAddModal}
                  className="text-xs bg-[#FF6600] hover:bg-[#e55b00] text-white px-3.5 py-1.5 rounded-[6px] flex items-center gap-1.5 font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Subject
                </button>
              )}
            </div>

            {filteredSubjects.length === 0 ? (
              <div className="bg-[#FFFFFF] p-12 rounded-[12px] flex flex-col items-center justify-center text-center border border-[#BDBDBD]">
                <Map className="w-9 h-9 text-[#626975] mb-3" />
                <h3 className="text-sm font-bold text-[#172633]">No subjects match this filter</h3>
                <p className="text-xs text-[#626975] mt-1 max-w-md">
                  Try selecting All Curricula or another Semester (for example, IQTA is in Sem 5 under 2023 Scheme).
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredSubjects.map((subject) => {
                  const isLab = isLabSubject(subject);
                  const { completedCount, totalUnits } = getUnitProgressSummary(subject);
                  const pct = Math.round((completedCount / Math.max(totalUnits, 1)) * 100);

                  return (
                    <div
                      key={subject.id}
                      onClick={() => handleSelectSubject(subject)}
                      className="bg-[#FFFFFF] border border-[#BDBDBD] hover:border-[#004B8D] p-5 rounded-[12px] transition-colors cursor-pointer group flex flex-col justify-between min-h-[190px] relative"
                    >
                      {isFounderMode && (
                        <div className="absolute top-3 right-3 flex items-center gap-1 z-10">
                          <button
                            type="button"
                            onClick={(e) => handleOpenEditModal(e, subject)}
                            className="w-6 h-6 rounded-[6px] bg-[#004B8D] text-white flex items-center justify-center cursor-pointer"
                            title="Edit subject & syllabus"
                          >
                            <Edit2 className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteSubject(e, subject.id)}
                            className="w-6 h-6 rounded-[6px] bg-rose-600 text-white flex items-center justify-center cursor-pointer"
                            title="Delete subject"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      )}

                      <div>
                        <div className="flex items-center gap-2 mb-2.5 flex-wrap">
                          <span className="text-[10px] font-bold bg-[#004B8D]/10 text-[#004B8D] border border-[#004B8D]/25 px-2 py-0.5 rounded-[6px] font-mono uppercase">
                            {subject.code || 'SUB'}
                          </span>
                          <span className="text-[10px] text-[#626975] font-medium">
                            {subject.scheme || 'Scheme-2026'}
                          </span>
                          {isLab && (
                            <span className="text-[9px] font-bold bg-[#376A9B]/15 text-[#376A9B] border border-[#376A9B]/30 px-1.5 py-0.5 rounded-[6px] uppercase">
                              Lab
                            </span>
                          )}
                        </div>

                        <h3 className="text-base font-bold text-[#172633] group-hover:text-[#004B8D] transition-colors line-clamp-2 leading-snug">
                          {subject.name}
                        </h3>
                        {subject.description && (
                          <p className="text-[11px] text-[#626975] line-clamp-2 mt-1.5 leading-relaxed">
                            {subject.description}
                          </p>
                        )}
                      </div>

                      <div className="pt-3 mt-3 border-t border-[#EAEAEA] space-y-2">
                        <div className="flex items-center justify-between text-[11px] text-[#626975]">
                          <div className="flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5 text-[#376A9B]" />
                            <span>{subject.credits || 3} Credits</span>
                            <span>·</span>
                            <span>{totalUnits} Units</span>
                          </div>
                          <div className="flex items-center gap-1 text-[#FF6600] font-bold">
                            <span>Study</span>
                            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                          </div>
                        </div>

                        {completedCount > 0 && (
                          <div className="w-full h-1.5 rounded-full bg-[#EAEAEA] overflow-hidden">
                            <div className="h-full bg-[#004B8D]" style={{ width: `${pct}%` }} />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          )}
        </div>
      )}

      {/* Subject Add / Edit Modal (Founder Mode) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#0e1422] border border-white/15 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Shield className="w-4 h-4 text-teal-400" />
                {isEditing ? 'Edit Subject & Official Syllabus' : 'Add Subject to Resource Academy'}
              </h3>
              <button type="button" onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveSubject} className="p-5 space-y-4">
              <div>
                <label className="text-[11px] text-gray-400 block mb-1">Subject Name</label>
                <input
                  type="text"
                  value={subjectForm.name}
                  onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
                  placeholder="e.g. Introduction to Quantum Technologies"
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                  required
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] text-gray-400 block mb-1">Code</label>
                  <input
                    type="text"
                    value={subjectForm.code}
                    onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] text-gray-400 block mb-1">Credits</label>
                  <input
                    type="number"
                    value={subjectForm.credits}
                    onChange={(e) => setSubjectForm({ ...subjectForm, credits: parseInt(e.target.value, 10) || 3 })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] text-gray-400 block mb-1">Scheme</label>
                  <select
                    value={subjectForm.scheme}
                    onChange={(e) => setSubjectForm({ ...subjectForm, scheme: e.target.value })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    {SCHEMES.filter((s) => s.id !== 'All').map((s) => (
                      <option key={s.id} value={s.id}>{s.id}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-gray-400 block mb-1">Branch</label>
                  <select
                    value={subjectForm.branch}
                    onChange={(e) => setSubjectForm({ ...subjectForm, branch: e.target.value })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    {BRANCHES.map((b) => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-gray-400 block mb-1">Semester</label>
                  <select
                    value={subjectForm.semester}
                    onChange={(e) => setSubjectForm({ ...subjectForm, semester: e.target.value })}
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    {SEMESTERS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-[11px] text-gray-400 block mb-1">Unit-wise Official Syllabus (one unit per line)</label>
                <textarea
                  rows={4}
                  value={subjectForm.syllabusText}
                  onChange={(e) => setSubjectForm({ ...subjectForm, syllabusText: e.target.value })}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 text-gray-300 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-teal-500 text-black text-xs font-extrabold cursor-pointer"
                >
                  Save Subject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Post Notes Modal (Upload File, Paste Drive Link, or Write Markdown) */}
      {postNotesModalOpen && (
        <PostNotesModal
          isOpen={postNotesModalOpen}
          onClose={() => setPostNotesModalOpen(false)}
          user={user}
          subjects={hubSubjects}
          initialSubject={postNotesTargetSubject}
          onPosted={(_, sub, unit) => {
            if (sub) handleSelectSubject(sub, unit?.id);
          }}
        />
      )}
    </div>
  );
}
