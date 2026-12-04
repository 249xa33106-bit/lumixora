import React, { useState, useEffect, useMemo } from 'react';
import {
  CheckCircle2, Circle, AlertCircle, Clock, Calendar, FileText, Send,
  ArrowRight, Sparkles, Layers, ShieldCheck, ChevronRight, Check,
  ExternalLink, RotateCcw, AlertTriangle, Eye, HelpCircle, Download,
  Copy, X, Lock, Flame, Compass, Target, BookmarkCheck, Plus, Edit3, Trash2,
  GitBranch, UploadCloud
} from 'lucide-react';
import {
  getCachedAllottedTasks,
  saveAllottedTaskToDb,
  deleteAllottedTaskFromDb
} from '../../services/internTasksService';
import NexusDeliverableDocEditor from './NexusDeliverableDocEditor';

const DEPARTMENT_TABS = [
  { id: 'all', label: 'All Departments' },
  { id: 'software_testing', label: 'Software Testing' },
  { id: 'research', label: 'Research' },
  { id: 'marketing', label: 'Marketing' },
  { id: 'content_creation', label: 'Content Creation' }
];

const normalizeWeekLabel = (w) => {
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

export default function NexusMissionBoard({
  session,
  activeRole,
  onNavigateTab,
  allottedTasks = [],
  submissions = [],
  onOpenSubmitModal,
  onSelectRole,
  isFounder: propIsFounder
}) {
  // Founder check (Recognizes all founder credentials & passed prop)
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

  // ── SPRINT ROADMAP (Weeks 1 to 6 — dynamically populated from Founder-posted tasks) ──
  const SPRINT_ROADMAP = [
    { week: 'Week 01', num: 1 },
    { week: 'Week 02', num: 2 },
    { week: 'Week 03', num: 3 },
    { week: 'Week 04', num: 4 },
    { week: 'Week 05', num: 5 },
    { week: 'Week 06', num: 6 },
  ];

  const [selectedSprintWeek, setSelectedSprintWeek] = useState('Week 01');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState(() => activeRole?.id || 'software_testing');
  const [boardToast, setBoardToast] = useState(null);

  useEffect(() => {
    if (activeRole?.id && selectedDeptFilter !== 'all') {
      setSelectedDeptFilter(activeRole.id);
    }
  }, [activeRole?.id]);

  // Real tasks state (Synced with Firestore/prop + localStorage cache)
  const [tasksList, setTasksList] = useState(() => {
    if (Array.isArray(allottedTasks) && allottedTasks.length > 0) return allottedTasks;
    return getCachedAllottedTasks();
  });

  // Sync whenever parent allottedTasks updates (including creations, edits, and deletions)
  useEffect(() => {
    if (Array.isArray(allottedTasks)) {
      setTasksList(allottedTasks);
    }
  }, [allottedTasks]);

  // Listen to window storage updates for instant cross-tab sync
  useEffect(() => {
    const handleStorage = () => {
      setTasksList(getCachedAllottedTasks());
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener('lumixora_tasks_updated', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('lumixora_tasks_updated', handleStorage);
    };
  }, []);

  const effectiveDeptId = isFounder ? selectedDeptFilter : (activeRole?.id || 'software_testing');

  // Filter tasks for active department (or All Departments for Founder) and selected sprint week
  const currentPool = useMemo(() => {
    const sWeek = normalizeWeekLabel(selectedSprintWeek);
    return tasksList.filter(t => {
      const matchDept = effectiveDeptId === 'all'
        || !t.roleId
        || t.roleId === 'all'
        || t.roleId === effectiveDeptId
        || t.department === effectiveDeptId;
      const tWeek = normalizeWeekLabel(t.week || t.sprint || 'Week 01');
      const matchWeek = tWeek === sWeek;
      return matchDept && matchWeek;
    });
  }, [tasksList, effectiveDeptId, selectedSprintWeek]);

  // Selected missions state (persisted per intern)
  const [selectedMissions, setSelectedMissions] = useState(() => {
    try {
      const saved = localStorage.getItem(`lumixora_selected_missions_${session?.id}`);
      if (saved) return JSON.parse(saved);
    } catch (_) {}
    return [];
  });

  const [isConfirmed, setIsConfirmed] = useState(() => {
    try {
      return localStorage.getItem(`lumixora_missions_confirmed_${session?.id}`) === 'true';
    } catch (_) {}
    return false;
  });

  const [confirmFeedback, setConfirmFeedback] = useState('');

  const toggleMissionSelection = (taskId) => {
    if (isConfirmed) return;
    setSelectedMissions(prev => {
      let updated;
      if (prev.includes(taskId)) {
        updated = prev.filter(id => id !== taskId);
      } else {
        if (prev.length >= 2) {
          updated = [prev[1], taskId];
        } else {
          updated = [...prev, taskId];
        }
      }
      try {
        localStorage.setItem(`lumixora_selected_missions_${session?.id}`, JSON.stringify(updated));
      } catch (_) {}
      return updated;
    });
  };

  const handleConfirmMissions = () => {
    if (selectedMissions.length < 1) {
      setConfirmFeedback('Please select at least 1 mission to confirm your sprint.');
      return;
    }
    setIsConfirmed(true);
    setConfirmFeedback('Weekly missions locked! Your sprint is in progress.');
    try {
      localStorage.setItem(`lumixora_missions_confirmed_${session?.id}`, 'true');
    } catch (_) {}
  };

  const handleUnlockMissions = () => {
    setIsConfirmed(false);
    setConfirmFeedback('Task selection unlocked. You can now adjust your chosen missions.');
    try {
      localStorage.setItem(`lumixora_missions_confirmed_${session?.id}`, 'false');
    } catch (_) {}
  };

  // Check submission status for a task
  const getTaskStatus = (taskId) => {
    const sub = submissions.find(s => s.deliverableId === taskId || s.taskId === taskId);
    if (!sub) {
      if (selectedMissions.includes(taskId)) {
        return { label: 'In Progress', color: 'text-amber-400 bg-amber-500/15 border-amber-500/30', isSelected: true };
      }
      return { label: 'Available Mission', color: 'text-slate-400 bg-white/5 border-white/10', isSelected: false };
    }
    if (sub.status === 'approved' || (sub.score && sub.score >= 80)) {
      return { label: 'Approved & Credited', color: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30', isSelected: true, sub };
    }
    if (sub.status === 'revision_requested') {
      return { label: 'Revision Required', color: 'text-rose-400 bg-rose-500/15 border-rose-500/30', isSelected: true, sub };
    }
    return { label: 'Under Review', color: 'text-cyan-400 bg-cyan-500/15 border-cyan-500/30', isSelected: true, sub };
  };

  // ── TEMPLATE GENERATOR & LIVE DOC BUILDER STATE ──
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [templateModalTask, setTemplateModalTask] = useState(null);
  const [docBuilderOpen, setDocBuilderOpen] = useState(false);
  const [docBuilderTask, setDocBuilderTask] = useState(null);
  const [copiedTemplate, setCopiedTemplate] = useState(false);
  const [copiedRich, setCopiedRich] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  // GitHub Push state (per-intern profile)
  const [ghUsername, setGhUsername] = useState(() => localStorage.getItem('lumixora_intern_gh_user') || '');
  const [ghRepo, setGhRepo] = useState(() => localStorage.getItem('lumixora_intern_gh_repo') || 'lumixora-internship-deliverables');
  const [ghBranch, setGhBranch] = useState('main');
  const [ghFilePath, setGhFilePath] = useState('');
  const [ghToken, setGhToken] = useState('');
  const [ghCommitMsg, setGhCommitMsg] = useState('');
  const [ghPushing, setGhPushing] = useState(false);
  const [ghPushResult, setGhPushResult] = useState(null);
  const [ghPushError, setGhPushError] = useState('');

  useEffect(() => {
    if (!templateModalOpen) return;
    const weekSlug = (templateModalTask?.week || selectedSprintWeek || 'Week 01').toLowerCase().replace(/\s+/g, '-');
    const titleSlug = (templateModalTask?.title || 'sprint-deliverable')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48);
    setGhFilePath(`${weekSlug}/${titleSlug || 'deliverable'}.md`);
    setGhCommitMsg(`docs(${weekSlug}): submit ${templateModalTask?.title || 'Lumixora weekly deliverable'}`);
    setGhPushError('');
    setGhPushResult(null);
  }, [templateModalOpen, templateModalTask, selectedSprintWeek]);

  // Generate standardized Markdown deliverable scaffold
  const generateScaffoldText = (task) => {
    const taskTitle = task?.title || 'Weekly Sprint Task';
    const weekLabel = task?.week || selectedSprintWeek;
    const track = activeRole?.title || 'Engineering & Operations Track';
    const author = `${session?.name || 'Intern Scholar'} (ID: ${session?.id || 'LMX-B01'})`;
    const dateStr = new Date().toLocaleDateString('en-GB');

    return `# LUMIXORA ENGINEERING & INNOVATION WORKPLACE
## Weekly Task Deliverable Document • ${weekLabel}
---
**Track / Department**: ${track}
**Task Title**: ${taskTitle}
**Author**: ${author}
**Submission Date**: ${dateStr}
**Evaluation Desk**: Founder Shaik Sowban

---

### 1. Task Objective & Context
Brief summary of the assigned weekly task, target objectives, and expected outcomes for Lumixora.

### 2. Department-Specific Work Executed
- **Scope & Modules Covered**: [Outline specific flows, pages, research queries, or creative assets]
- **Execution Methodology & Tools**: [Document testing steps, analytics tools, or design frameworks used]
- **Key Findings & Evidence**: [Summarize test results, research synthesis, campaign metrics, or design links]

### 3. Deliverable Links (Google Drive PDF)
- **Google Drive PDF Link**: [Paste your accessible Google Drive link with "Anyone with link" set to "Viewer"]
- **GitHub Contribution (Optional)**: [Pull Request or Commit URL if applicable]

### 4. Authenticity Sign-Off
I confirm that this deliverable represents original, student-conducted engineering and analytical work prepared for Lumixora.
`;
  };

  const handleDownloadPdf = async (task) => {
    setIsGeneratingPdf(true);
    try {
      const [{ default: jsPDF }] = await Promise.all([
        import('jspdf')
      ]);
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageWidth = doc.internal.pageSize.getWidth();
      const taskTitle = task?.title || 'Weekly Sprint Task';
      const weekLabel = task?.week || selectedSprintWeek;
      const track = activeRole?.title || 'Engineering & Operations Track';
      const author = `${session?.name || 'Intern Scholar'} (${session?.id || 'LMX-B01'})`;
      const dateStr = new Date().toLocaleDateString('en-GB');

      // Header Banner
      doc.setFillColor(7, 28, 32);
      doc.rect(0, 0, pageWidth, 32, 'F');
      doc.setTextColor(24, 184, 172);
      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'bold');
      doc.text('LUMIXORA NEXUS INNOVATION WORKSPACE', 14, 11);
      doc.setTextColor(248, 246, 240);
      doc.setFontSize(14);
      doc.text(`Weekly Task Deliverable • ${weekLabel}`, 14, 20);
      doc.setTextColor(245, 214, 168);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.text(`Department: ${track}  |  Author: ${author}  |  Date: ${dateStr}`, 14, 27);

      let y = 42;
      const addSection = (title, bodyText) => {
        if (y > 265) { doc.addPage(); y = 18; }
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10.5);
        doc.setTextColor(14, 132, 123);
        doc.text(title, 14, y);
        y += 5;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(40, 50, 60);
        const lines = doc.splitTextToSize(bodyText || '—', pageWidth - 28);
        doc.text(lines, 14, y);
        y += lines.length * 4.6 + 6;
      };

      addSection('1. Task Title & Objective', `${taskTitle}\nCompleted work aligned with assigned weekly sprint requirements.`);
      addSection('2. Scope & Execution Methodology', 'Summary of modules evaluated, test matrix or research synthesis conducted, and key outcomes.');
      addSection('3. Google Drive PDF Submission', 'Upload your completed task PDF to Google Drive. Set General Access to "Anyone with the link" and Permission to "Viewer".');
      addSection('4. Authenticity Attestation', 'I confirm all work herein represents verified, original output prepared for Lumixora.');

      const safeWeek = weekLabel.replace(/\s+/g, '_');
      doc.save(`Lumixora_${track.replace(/[^a-zA-Z0-9]/g, '_')}_${safeWeek}_Task.pdf`);
    } catch (_) {
      // fallback
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handlePushToGithub = async (e) => {
    e?.preventDefault();
    const owner = ghUsername.trim();
    const repo = ghRepo.trim();
    const token = ghToken.trim();
    const path = ghFilePath.trim().replace(/^\/+/, '');
    const branch = ghBranch.trim() || 'main';

    if (!owner || !repo || !token || !path) {
      setGhPushError('Please enter your GitHub Username, Repository Name, File Path, and Personal Access Token.');
      return;
    }

    localStorage.setItem('lumixora_intern_gh_user', owner);
    localStorage.setItem('lumixora_intern_gh_repo', repo);

    setGhPushing(true);
    setGhPushError('');
    setGhPushResult(null);

    try {
      const headers = {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json'
      };

      // 1. Check if repo exists; if 404, create it in the intern's GitHub account
      const repoCheck = await fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers });
      if (repoCheck.status === 404) {
        const createRes = await fetch('https://api.github.com/user/repos', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            name: repo,
            description: 'Official Lumixora Internship Sprint Deliverables & Engineering Reports',
            private: false,
            auto_init: true
          })
        });
        if (!createRes.ok) {
          const errData = await createRes.json().catch(() => ({}));
          throw new Error(errData.message || `Failed to create repository ${owner}/${repo}`);
        }
        // Brief pause so GitHub initializes default branch
        await new Promise(r => setTimeout(r, 1200));
      } else if (!repoCheck.ok) {
        const errData = await repoCheck.json().catch(() => ({}));
        throw new Error(errData.message || 'Unable to access GitHub repository. Check username & token permissions.');
      }

      // 2. Check if file already exists to get its sha for updating
      let existingSha;
      const fileCheck = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/contents/${path}?ref=${encodeURIComponent(branch)}`,
        { headers }
      );
      if (fileCheck.ok) {
        const existingData = await fileCheck.json();
        existingSha = existingData.sha;
      }

      // 3. Encode Markdown content safely to Base64
      const markdownContent = generateScaffoldText(templateModalTask);
      const base64Content = btoa(unescape(encodeURIComponent(markdownContent)));

      const putRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${path}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          message: ghCommitMsg.trim() || `docs: submit Lumixora deliverable (${path})`,
          content: base64Content,
          branch,
          ...(existingSha ? { sha: existingSha } : {})
        })
      });

      const putData = await putRes.json().catch(() => ({}));
      if (!putRes.ok) {
        throw new Error(putData.message || `GitHub push failed (${putRes.status})`);
      }

      const htmlUrl = putData?.content?.html_url || `https://github.com/${owner}/${repo}/blob/${branch}/${path}`;
      setGhPushResult({ htmlUrl, commitSha: putData?.commit?.sha?.slice(0, 7) || 'committed' });
    } catch (err) {
      setGhPushError(err?.message || 'Failed to push to GitHub.');
    } finally {
      setGhPushing(false);
    }
  };

  const copyFormattedTemplate = async (task) => {
    const taskTitle = task?.title || 'Weekly Sprint Task';
    const weekLabel = task?.week || selectedSprintWeek;
    const track = activeRole?.title || 'Engineering & Operations Track';
    const author = `${session?.name || 'Intern Scholar'} (ID: ${session?.id || 'LMX-B01'})`;
    const dateStr = new Date().toLocaleDateString('en-GB');

    const html = `
      <div style="font-family: Arial, sans-serif; color: #111827; line-height: 1.5;">
        <h1 style="margin-bottom: 4px; color: #071C20;">LUMIXORA NEXUS INNOVATION WORKSPACE</h1>
        <h2 style="margin-top: 0; color: #0E847B;">Weekly Task Deliverable &bull; ${weekLabel}</h2>
        <hr />
        <p><strong>Department / Track:</strong> ${track}<br/>
        <strong>Task Title:</strong> ${taskTitle}<br/>
        <strong>Author:</strong> ${author}<br/>
        <strong>Date:</strong> ${dateStr}<br/>
        <strong>Evaluation:</strong> Founder Review (Shaik Sowban)</p>
        <hr />
        <h3>1. Task Objective &amp; Context</h3>
        <p>Brief summary of the assigned weekly task and target objectives.</p>
        <h3>2. Department-Specific Work Executed</h3>
        <ul>
          <li><strong>Scope &amp; Modules:</strong> Specific flows, pages, or datasets evaluated</li>
          <li><strong>Execution Methodology:</strong> Steps taken and tools employed</li>
          <li><strong>Key Findings &amp; Evidence:</strong> Summary of results and outcomes</li>
        </ul>
        <h3>3. Deliverable Links</h3>
        <ul>
          <li><strong>Google Drive PDF Link:</strong> [Paste link with Anyone with link set to Viewer]</li>
          <li><strong>GitHub Contribution (Optional):</strong> [PR or Commit URL]</li>
        </ul>
        <h3>4. Authenticity Attestation</h3>
        <p>I confirm that all work herein represents verified, original output prepared for Lumixora.</p>
      </div>
    `;
    const plain = generateScaffoldText(task);
    try {
      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        await navigator.clipboard.write([
          new ClipboardItem({
            'text/html': new Blob([html], { type: 'text/html' }),
            'text/plain': new Blob([plain], { type: 'text/plain' })
          })
        ]);
      } else {
        await navigator.clipboard.writeText(plain);
      }
    } catch {
      await navigator.clipboard.writeText(plain);
    }
    setCopiedRich(true);
    setTimeout(() => setCopiedRich(false), 2500);
  };

  // ── FOUNDER TASK CREATOR / EDITOR MODAL STATE ──
  const [postTaskModalOpen, setPostTaskModalOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [taskForm, setTaskForm] = useState({
    title: '',
    roleId: activeRole?.id || 'software_testing',
    week: 'Week 01',
    tagline: '',
    description: '',
    deliverables: 'PDF Report, Google Drive spreadsheet, or GitHub repository link.',
    estimatedHours: '8-10 hours',
    dueDate: '2026-11-29',
    skills: 'Technical Analysis, Execution Rigor'
  });

  const handleOpenCreateTask = () => {
    setEditingTaskId(null);
    setTaskForm({
      title: '',
      roleId: activeRole?.id || 'software_testing',
      week: selectedSprintWeek,
      tagline: '',
      description: '',
      deliverables: 'PDF Report, Google Drive spreadsheet, or GitHub repository link.',
      estimatedHours: '8-10 hours',
      dueDate: '2026-11-29',
      skills: 'Technical Analysis, Execution Rigor'
    });
    setPostTaskModalOpen(true);
  };

  const handleOpenEditTask = (task) => {
    setEditingTaskId(task.id);
    setTaskForm({
      title: task.title || '',
      roleId: task.roleId || task.department || activeRole?.id || 'software_testing',
      week: task.week || task.sprint || selectedSprintWeek,
      tagline: task.tagline || '',
      description: task.description || '',
      deliverables: task.deliverables || task.submissionRequirements || '',
      estimatedHours: task.estimatedHours || '8-10 hours',
      dueDate: task.dueDate || '2026-11-29',
      skills: Array.isArray(task.skills) ? task.skills.join(', ') : (task.skills || '')
    });
    setPostTaskModalOpen(true);
  };

  const handleSaveTask = async (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) return;

    const skillsArray = typeof taskForm.skills === 'string'
      ? taskForm.skills.split(',').map(s => s.trim()).filter(Boolean)
      : taskForm.skills;

    const normWeek = normalizeWeekLabel(taskForm.week);
    const targetRoleId = taskForm.roleId || activeRole?.id || 'software_testing';
    let savedTaskObj;
    let updatedTasks;
    if (editingTaskId) {
      updatedTasks = tasksList.map(t => {
        if (t.id === editingTaskId) {
          savedTaskObj = {
            ...t,
            ...taskForm,
            roleId: targetRoleId,
            department: targetRoleId,
            week: normWeek,
            skills: skillsArray,
            sprint: normWeek,
            deliverables: taskForm.deliverables || 'PDF Report, Google Drive spreadsheet, or GitHub repository link.',
            submissionRequirements: taskForm.deliverables || 'PDF Report, Google Drive spreadsheet, or GitHub repository link.',
            updatedAt: new Date().toISOString()
          };
          return savedTaskObj;
        }
        return t;
      });
    } else {
      savedTaskObj = {
        id: `task_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        ...taskForm,
        roleId: targetRoleId,
        department: targetRoleId,
        week: normWeek,
        skills: skillsArray,
        sprint: normWeek,
        deliverables: taskForm.deliverables || 'PDF Report, Google Drive spreadsheet, or GitHub repository link.',
        submissionRequirements: taskForm.deliverables || 'PDF Report, Google Drive spreadsheet, or GitHub repository link.',
        status: 'pending',
        createdAt: new Date().toISOString()
      };
      updatedTasks = [savedTaskObj, ...tasksList];
    }

    setTasksList(updatedTasks);
    setSelectedSprintWeek(normWeek);
    setSelectedDeptFilter(targetRoleId);
    if (targetRoleId !== 'all' && onSelectRole) {
      onSelectRole(targetRoleId);
    }
    setPostTaskModalOpen(false);

    const res = savedTaskObj?.id
      ? await saveAllottedTaskToDb(savedTaskObj)
      : { ok: false, error: 'Missing task ID' };

    const deptLabel = DEPARTMENT_TABS.find(d => d.id === targetRoleId)?.label || targetRoleId;
    if (res.ok) {
      setBoardToast({
        type: 'success',
        message: `Task "${savedTaskObj.title}" saved to database (${deptLabel} • ${normWeek}).`
      });
    } else {
      setBoardToast({
        type: 'error',
        message: `Saved locally, but cloud database sync failed: ${res.error}`
      });
    }
    setTimeout(() => setBoardToast(null), 5000);
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Delete this mission?')) {
      const updated = tasksList.filter(t => t.id !== taskId);
      setTasksList(updated);
      await deleteAllottedTaskFromDb(taskId);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in font-sans">

      {/* ── DATABASE SYNC STATUS TOAST ── */}
      {boardToast && (
        <div
          className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 text-xs font-bold animate-fade-in ${
            boardToast.type === 'error'
              ? 'bg-red-500/15 border-red-500/40 text-red-200'
              : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {boardToast.type === 'error' ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
            <span>{boardToast.message}</span>
          </div>
          <button onClick={() => setBoardToast(null)} className="p-1 rounded-lg hover:bg-white/10 cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ── FOUNDER DEPARTMENT FILTER STRIP (Switch Departments & See Counts Instantly) ── */}
      {isFounder && (
        <div className="p-3 rounded-2xl bg-[#080c16] border border-white/10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold px-2">
              Department View:
            </span>
            {DEPARTMENT_TABS.map((dept) => {
              const count = tasksList.filter(t => {
                if (dept.id === 'all') return true;
                return t.roleId === dept.id || t.department === dept.id || t.roleId === 'all';
              }).length;
              const isActive = effectiveDeptId === dept.id;
              return (
                <button
                  key={dept.id}
                  type="button"
                  onClick={() => {
                    setSelectedDeptFilter(dept.id);
                    if (dept.id !== 'all' && onSelectRole) {
                      onSelectRole(dept.id);
                    }
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
                    isActive
                      ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-300'
                      : 'bg-white/[0.03] border-white/5 text-slate-400 hover:text-white hover:border-white/15'
                  }`}
                >
                  <span>{dept.label}</span>
                  <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                    count > 0 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/5 text-slate-500'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
      
      {/* ── SPRINT 1–6 TIMELINE ROADMAP BAR ── */}
      <div className="p-4 sm:p-5 rounded-3xl bg-[#080c16] border border-white/10 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-black uppercase text-white tracking-wider">
              6-Week Intensive Sprint Roadmap
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              Batch 01
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-bold hidden sm:inline">
              Selected Sprint: <strong className="text-white">{selectedSprintWeek}</strong>
            </span>
            {isFounder && (
              <button
                onClick={handleOpenCreateTask}
                className="px-3 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md shadow-cyan-500/20 cursor-pointer transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Post Task</span>
              </button>
            )}
          </div>
        </div>

        {/* 6 Sprint Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {SPRINT_ROADMAP.map((sprint) => {
            const isSelected = normalizeWeekLabel(selectedSprintWeek) === sprint.week;
            const sprintTasks = tasksList.filter(t => {
              const matchDept = effectiveDeptId === 'all'
                || !t.roleId
                || t.roleId === 'all'
                || t.roleId === effectiveDeptId
                || t.department === effectiveDeptId;
              return matchDept && normalizeWeekLabel(t.week || t.sprint || 'Week 01') === sprint.week;
            });
            const sprintTasksCount = sprintTasks.length;

            return (
              <button
                key={sprint.week}
                onClick={() => setSelectedSprintWeek(sprint.week)}
                className={`p-3 rounded-2xl text-left transition-all border cursor-pointer relative overflow-hidden ${
                  isSelected
                    ? 'bg-cyan-500/10 border-cyan-500/50 shadow-lg shadow-cyan-500/10 text-white'
                    : 'bg-white/[0.02] border-white/5 hover:border-white/20 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                  <span className={isSelected ? 'text-cyan-400 font-bold' : 'text-slate-500'}>
                    {sprint.week}
                  </span>
                  {sprintTasksCount > 0 ? (
                    <span className="px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 text-[9px] font-bold">
                      {sprintTasksCount} {sprintTasksCount === 1 ? 'task' : 'tasks'}
                    </span>
                  ) : (
                    <span className="text-slate-600 text-[9px]">0 tasks</span>
                  )}
                </div>
                <p className={`text-xs font-extrabold truncate ${isSelected ? 'text-white' : sprintTasksCount > 0 ? 'text-slate-200' : 'text-slate-500'}`}>
                  {sprintTasksCount > 0 ? sprintTasks[0].title : 'No Task Posted'}
                </p>
                <p className="text-[10px] text-slate-500 truncate mt-0.5">
                  {sprintTasksCount > 0 ? 'Posted by Founder' : 'Awaiting Founder'}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── HEADER BANNER: MISSION BOARD ── */}
      <div className="rounded-3xl bg-[#090d18] border border-white/10 p-6 sm:p-7 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-black uppercase tracking-wider text-cyan-400">
              {activeRole?.shortTitle?.toUpperCase() || 'COHORT'} · {selectedSprintWeek.toUpperCase()}
            </span>
            <span className="text-white/30">•</span>
            <span className="text-xs font-bold text-slate-300">Sprint Missions</span>
            {currentPool.length > 0 && (
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                ({selectedMissions.length}/{currentPool.length} selected)
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Weekly Mission Board
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
            {currentPool.length > 0
              ? `Founder Shaik Sowban has assigned ${currentPool.length} mission${currentPool.length === 1 ? '' : 's'} for ${selectedSprintWeek}. Select your tasks, download the standardized template, and upload verified deliverables.`
              : `Founder Shaik Sowban has not assigned tasks for ${selectedSprintWeek} yet. Use the official Lumixora Deliverable Template below to prepare and submit your work.`
            }
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 shrink-0 self-start md:self-auto flex-wrap">
          {/* Official Template Quick Action */}
          <button
            onClick={() => {
              setTemplateModalTask(currentPool[0] || null);
              setTemplateModalOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold text-xs flex items-center gap-1.5 border border-white/10 cursor-pointer transition-all"
          >
            <FileText className="w-4 h-4 text-cyan-400" />
            <span>Official Template</span>
          </button>

          {/* Founder Create Task Button */}
          {isFounder && (
            <button
              onClick={handleOpenCreateTask}
              className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-lg shadow-cyan-500/25 cursor-pointer transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>+ Post Mission</span>
            </button>
          )}

          {currentPool.length > 0 && (
            !isConfirmed ? (
              <button
                onClick={handleConfirmMissions}
                disabled={selectedMissions.length < 1}
                className={`px-5 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all cursor-pointer ${
                  selectedMissions.length >= 1
                    ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/25'
                    : 'bg-white/10 text-slate-500 cursor-not-allowed border border-white/5'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirm Missions ({selectedMissions.length})</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-emerald-400 font-bold flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Missions Locked</span>
                </span>
                <button
                  onClick={handleUnlockMissions}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 text-xs transition-all cursor-pointer"
                  title="Change mission selections"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            )
          )}
        </div>
      </div>

      {confirmFeedback && (
        <div className={`p-3.5 rounded-2xl text-xs font-semibold flex items-center gap-2 animate-fade-in ${
          isConfirmed
            ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-200'
            : 'bg-amber-500/15 border border-amber-500/30 text-amber-200'
        }`}>
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{confirmFeedback}</span>
        </div>
      )}

      {/* ── MISSION CARDS OR AWAITING FOUNDER TASKS STATE ── */}
      {currentPool.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {currentPool.map((task, index) => {
            const isSelected = selectedMissions.includes(task.id);
            const status = getTaskStatus(task.id);
            const missionNum = `Mission ${String(index + 1).padStart(2, '0')}`;
            return (
              <div
                key={task.id}
                onClick={() => !isConfirmed && toggleMissionSelection(task.id)}
                className={`rounded-3xl p-6 transition-all relative flex flex-col justify-between space-y-4 ${
                  isSelected
                    ? 'bg-gradient-to-b from-[#0f1424] to-[#0a0e1a] border-2 border-cyan-500/60 shadow-xl shadow-cyan-500/10'
                    : 'bg-[#090d17] border border-white/10 hover:border-white/20'
                } ${!isConfirmed ? 'cursor-pointer' : ''}`}
              >
                {/* Header Badge Row */}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/5 text-cyan-300 border border-white/10 uppercase tracking-widest font-bold">
                    {task.missionNumber || missionNum} &bull; {task.week || selectedSprintWeek}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${status.color}`}>
                      {status.label}
                    </span>
                    {isSelected && (
                      <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                    )}
                  </div>
                </div>

                {/* Title & Description */}
                <div className="space-y-2">
                  <h3 className="text-base font-extrabold text-white leading-snug">
                    {task.title}
                  </h3>
                  {task.tagline && (
                    <p className="text-xs text-cyan-300 font-medium">
                      {task.tagline}
                    </p>
                  )}
                  {task.description && (
                    <p className="text-xs text-slate-400 leading-relaxed line-clamp-4">
                      {task.description}
                    </p>
                  )}
                </div>

                {/* Deliverables Expected Box */}
                {(task.deliverables || task.submissionRequirements) && (
                  <div className="p-3 rounded-2xl bg-black/40 border border-white/5 space-y-1">
                    <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                      Deliverables Expected:
                    </span>
                    <p className="text-xs text-slate-300 font-medium leading-relaxed">
                      {task.deliverables || task.submissionRequirements}
                    </p>
                  </div>
                )}

                {/* Skills Chips */}
                {task.skills && (
                  <div className="flex flex-wrap gap-1.5">
                    {(Array.isArray(task.skills) ? task.skills : task.skills.split(',')).map((sk, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-lg bg-white/5 text-slate-400 border border-white/5"
                      >
                        {typeof sk === 'string' ? sk.trim() : sk}
                      </span>
                    ))}
                  </div>
                )}

                {/* Footer Time & Actions */}
                <div className="pt-2 border-t border-white/10 space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-cyan-400" />
                      <span>{task.estimatedHours || '8-10 hours'}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-purple-400" />
                      <span>Due {task.dueDate || '2026-11-29'}</span>
                    </span>
                  </div>

                  {/* Buttons */}
                  <div className="space-y-1.5" onClick={e => e.stopPropagation()}>
                    <button
                      onClick={() => {
                        setDocBuilderTask(task);
                        setDocBuilderOpen(true);
                      }}
                      className="w-full py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 font-bold text-xs flex items-center justify-center gap-2 border border-emerald-500/30 cursor-pointer transition-all shadow-sm"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Open Live Doc Builder (This Task)</span>
                    </button>

                    <button
                      onClick={() => {
                        setTemplateModalTask(task);
                        setTemplateModalOpen(true);
                      }}
                      className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-cyan-300 hover:text-white font-bold text-xs flex items-center justify-center gap-2 border border-cyan-500/20 cursor-pointer transition-all shadow-sm"
                    >
                      <FileText className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Get Official Lumixora Template</span>
                    </button>

                    <button
                      onClick={() => {
                        if (onOpenSubmitModal) {
                          onOpenSubmitModal(task);
                        } else if (onNavigateTab) {
                          onNavigateTab('submission_studio');
                        }
                      }}
                      className="w-full py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 font-bold text-xs flex items-center justify-center gap-2 border border-cyan-500/30 cursor-pointer transition-all shadow-sm hover:brightness-105 active:scale-95"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Submit Deliverable for {task.missionNumber || missionNum}</span>
                    </button>

                    {/* Founder Edit & Delete Controls */}
                    {isFounder && (
                      <div className="flex items-center justify-end gap-1 pt-1">
                        <button
                          onClick={() => handleOpenEditTask(task)}
                          className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white text-[11px] font-bold flex items-center gap-1"
                        >
                          <Edit3 className="w-3 h-3 text-cyan-400" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => handleDeleteTask(task.id)}
                          className="px-2 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-[11px] font-bold flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3 text-rose-400" />
                          <span>Delete</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* ── CLEAN AUTHENTIC STATE WHEN FOUNDER HAS NOT ASSIGNED TASKS YET ── */
        <div className="p-8 sm:p-12 rounded-3xl bg-[#090d18] border border-white/10 text-center space-y-6 max-w-2xl mx-auto shadow-2xl relative overflow-hidden">
          <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 mx-auto flex items-center justify-center">
            <Compass className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-mono font-bold px-3 py-1 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 uppercase tracking-widest">
              {selectedSprintWeek} · AWAITING FOUNDER SPRINT TASKS
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-white">
              No Missions Assigned Yet for {selectedSprintWeek}
            </h2>
            <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
              Founder Shaik Sowban has not assigned weekly tasks for the {activeRole?.title || 'Cohort'} track yet. You can use the official deliverable template below to prepare your findings or submit self-initiated project deliverables.
            </p>
          </div>

          <div className="flex items-center justify-center gap-3 flex-wrap pt-2">
            <button
              onClick={() => {
                setTemplateModalTask(null);
                setTemplateModalOpen(true);
              }}
              className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs inline-flex items-center gap-2 shadow-lg shadow-cyan-500/20 cursor-pointer transition-all"
            >
              <FileText className="w-4 h-4" />
              <span>Get Official Deliverable Template</span>
            </button>

            <button
              onClick={() => onNavigateTab && onNavigateTab('submission_studio')}
              className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs inline-flex items-center gap-2 border border-white/10 cursor-pointer transition-all"
            >
              <Send className="w-4 h-4 text-cyan-400" />
              <span>Submit Deliverable (Submission Studio)</span>
            </button>

            {isFounder && (
              <button
                onClick={handleOpenCreateTask}
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs inline-flex items-center gap-2 shadow-lg shadow-emerald-500/20 cursor-pointer transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>+ Post New Sprint Mission</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* ── PERMANENT STANDARDIZED TEMPLATE SECTION FOR INTERNS ── */}
      <div className="rounded-3xl bg-gradient-to-r from-[#0a0e1c] via-[#0d1326] to-[#0a0e1c] border border-cyan-500/30 p-6 sm:p-7 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-400 block">
                Standardized Delivery Framework
              </span>
              <h3 className="text-base sm:text-lg font-black text-white">
                Official Lumixora Deliverable Submission Template
              </h3>
              <p className="text-xs text-slate-400 max-w-xl mt-0.5">
                All Batch 01 deliverables must follow the standardized Lumixora startup scaffold. Download the editable Word / Google Docs (.docx) template below, fill in your work &amp; evidence, export as PDF, and upload to Google Drive.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => {
                const preferredTask = currentPool.find(t => selectedMissions.includes(t.id)) || currentPool[0] || null;
                setDocBuilderTask(preferredTask);
                setDocBuilderOpen(true);
              }}
              className="px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-400/20 cursor-pointer transition-all"
            >
              <Edit3 className="w-4 h-4" />
              <span>Open Live Doc Builder (Resume-Style)</span>
            </button>

            <a
              href="./templates/Lumixora_Official_Intern_Submission_Format.docx"
              download="Lumixora_Official_Intern_Submission_Format.docx"
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs flex items-center gap-1.5 border border-white/10 cursor-pointer transition-all no-underline"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>Blank .docx</span>
            </a>

            <button
              onClick={() => {
                navigator.clipboard.writeText(generateScaffoldText(currentPool[0] || null));
                setCopiedTemplate(true);
                setTimeout(() => setCopiedTemplate(false), 2500);
              }}
              className="px-4 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-black font-extrabold text-xs flex items-center gap-1.5 shadow-md shadow-cyan-400/20 cursor-pointer transition-all"
            >
              {copiedTemplate ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedTemplate ? 'Copied Scaffold!' : 'Copy Markdown'}</span>
            </button>

            <button
              onClick={() => {
                const blob = new Blob([generateScaffoldText(currentPool[0] || null)], { type: 'text/markdown' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `Lumixora_${activeRole?.id || 'intern'}_Deliverable_Template.md`;
                a.click();
              }}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs flex items-center gap-1.5 border border-white/10 cursor-pointer transition-all"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span>Download .md</span>
            </button>

            <button
              onClick={() => {
                setTemplateModalTask(currentPool[0] || null);
                setTemplateModalOpen(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white font-bold text-xs flex items-center gap-1.5 border border-white/10 cursor-pointer transition-all"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── WORKFLOW TIMELINE CARD: The 6-Stage Real Startup Loop ── */}
      <div className="rounded-3xl bg-[#0a0e18] border border-white/10 p-6 sm:p-7 shadow-xl space-y-4">
        <h3 className="text-xs font-black uppercase tracking-wider text-cyan-400">
          THE LUMIXORA TASK LIFECYCLE
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3 text-center">
          {[
            { step: '01', title: 'Founder Assigns', desc: 'Weekly Sprint Missions', active: true },
            { step: '02', title: 'Intern Selects', desc: 'Choose Missions or Pitch', active: true },
            { step: '03', title: 'Work in Progress', desc: 'Collaborate & Build', active: true },
            { step: '04', title: 'Submit Deliverable', desc: 'Drive / Git / PDF / Loom', active: true },
            { step: '05', title: 'Founder Reviews', desc: 'Rubric Scoring & Feedback', active: true },
            { step: '06', title: 'Approved & Credit', desc: 'Recorded to Skill Passport', active: true }
          ].map((item, i) => (
            <div key={i} className="p-3 rounded-2xl bg-white/[0.03] border border-white/5 space-y-1">
              <span className="text-[10px] font-mono font-bold text-cyan-400 block">{item.step}</span>
              <p className="text-xs font-bold text-white">{item.title}</p>
              <p className="text-[10px] text-slate-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── WEEKLY TASK PDF REQUIREMENTS & SUBMISSION GUIDE MODAL ── */}
      {templateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-2xl bg-[#091D22] border border-[#29494C] rounded-3xl p-6 sm:p-7 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto custom-scrollbar text-xs">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#29494C] pb-3 gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-cyan-500/10 text-[#18B8AC] border border-[#18B8AC]/30 flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-[#F8F6F0]">
                    Weekly Task PDF Guidelines
                  </h3>
                  <p className="text-[11px] text-[#A1B8B9]">
                    {templateModalTask?.title || 'Weekly Sprint Task'} &bull; {selectedSprintWeek}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setTemplateModalOpen(false)}
                className="text-gray-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Sprint Rule Reminder */}
            <div className="p-3.5 rounded-2xl bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <span className="text-[#F5D6A8] font-bold block text-xs">Sprint Deliverable Target: 2 Tasks</span>
                <span className="text-[11px] text-[#A1B8B9]">
                  Founder Shaik Sowban posts 3 tasks per week. Select and complete any 2 out of 3 tasks to earn full sprint credit.
                </span>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-[#18B8AC]/20 text-[#18B8AC] border border-[#18B8AC]/30 shrink-0">
                2 Required
              </span>
            </div>

            {/* Department-Specific Guidelines */}
            <div className="space-y-2.5">
              <h4 className="font-bold text-xs text-[#F8F6F0] flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Include the Following in Your Task PDF:</span>
              </h4>
              <div className="p-4 rounded-2xl bg-[#102B30] border border-[#29494C] space-y-2 text-[11px] text-[#A1B8B9] leading-relaxed">
                <p><strong className="text-white">1. Task Title & Scope:</strong> Clearly state the task name, module, and target objective.</p>
                <p><strong className="text-white">2. Methodology & Execution:</strong> Outline the steps taken, tools employed, and test matrix / analysis.</p>
                <p><strong className="text-white">3. Findings & Evidence:</strong> Include annotated screenshots, logs, data tables, or code references.</p>
                <p><strong className="text-white">4. Identified Blockers & Recommendations:</strong> Highlight any hurdles faced and actionable next steps.</p>
                <p><strong className="text-white">5. Authenticity Sign-off:</strong> Confirm the work represents original engineering/analytical effort.</p>
              </div>
            </div>

            {/* Google Drive Upload Instructions */}
            <div className="space-y-2.5">
              <h4 className="font-bold text-xs text-[#F5D6A8] flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Google Drive Submission Instructions:</span>
              </h4>
              <ol className="p-4 rounded-2xl bg-[#102B30] border border-[#29494C] space-y-1.5 list-decimal list-inside text-[11px] text-[#A1B8B9] leading-relaxed">
                <li>Upload your completed task PDF to Google Drive.</li>
                <li>Right-click the file and select <strong className="text-white">Share</strong>.</li>
                <li>Change General Access to <strong className="text-white">Anyone with the link</strong>.</li>
                <li>Set permission to <strong className="text-white">Viewer</strong>.</li>
                <li>Paste the sharing link into the Submission Studio.</li>
              </ol>
            </div>

            {/* Footer Actions */}
            <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-[#29494C]">
              <button
                type="button"
                onClick={() => setTemplateModalOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-[#29494C] text-[#A1B8B9] hover:text-white text-xs font-bold transition-all cursor-pointer hover:bg-white/5"
              >
                Close
              </button>

              <button
                type="button"
                onClick={() => {
                  setTemplateModalOpen(false);
                  setDocBuilderTask(templateModalTask || currentPool[0] || null);
                  setDocBuilderOpen(true);
                }}
                className="px-5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-[#071C20] font-black text-xs flex items-center gap-2 shadow-lg shadow-emerald-400/20 cursor-pointer transition-all"
              >
                <Edit3 className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Open Live Editable Doc Builder</span>
              </button>

              <a
                href="./templates/Lumixora_Official_Intern_Submission_Format.docx"
                download="Lumixora_Official_Intern_Submission_Format.docx"
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs flex items-center gap-2 cursor-pointer transition-all no-underline"
              >
                <Download className="w-3.5 h-3.5 text-cyan-300" />
                <span>Blank .docx</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  setTemplateModalOpen(false);
                  if (onOpenSubmitModal) {
                    onOpenSubmitModal(templateModalTask);
                  } else if (onNavigateTab) {
                    onNavigateTab('submission_studio');
                  }
                }}
                className="px-6 py-2.5 rounded-xl bg-[#18B8AC] hover:bg-[#159d93] text-[#071C20] font-black text-xs flex items-center gap-2 shadow-lg shadow-[#18B8AC]/25 cursor-pointer transition-all active:scale-95"
              >
                <Send className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Proceed to Submission Studio</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── LIVE RESUME-STYLE DELIVERABLE DOC BUILDER MODAL ── */}
      {docBuilderOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-7xl max-h-[95vh] overflow-y-auto custom-scrollbar">
            <NexusDeliverableDocEditor
              session={session}
              activeRole={activeRole}
              initialTask={docBuilderTask}
              availableTasks={tasksList}
              selectedMissionIds={selectedMissions}
              weekNumber={docBuilderTask?.week || selectedSprintWeek}
              onClose={() => setDocBuilderOpen(false)}
            />
          </div>
        </div>
      )}

      {/* ── FOUNDER POST / EDIT TASK MODAL ── */}
      {postTaskModalOpen && isFounder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-xl bg-[#0b0f1c] border border-cyan-500/30 rounded-3xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 flex items-center justify-center">
                  <Compass className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">
                    {editingTaskId ? 'Edit Sprint Mission' : 'Post New Sprint Mission'}
                  </h3>
                  <p className="text-[11px] text-gray-400">
                    Assign task for {activeRole?.title || 'Selected Track'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setPostTaskModalOpen(false)}
                className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTask} className="space-y-3.5 text-xs">
              <div>
                <label className="text-gray-300 font-bold block mb-1">Mission Title</label>
                <input
                  type="text"
                  required
                  value={taskForm.title}
                  onChange={e => setTaskForm({ ...taskForm, title: e.target.value })}
                  placeholder="e.g. Master Test Strategy & Production QA Plan"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-400 font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-300 font-bold block mb-1">Target Department</label>
                  <select
                    value={taskForm.roleId}
                    onChange={e => setTaskForm({ ...taskForm, roleId: e.target.value })}
                    className="w-full bg-[#121829] border border-white/10 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-400"
                  >
                    <option value="software_testing">Software Testing & QA</option>
                    <option value="research">Research & Competitive Intel</option>
                    <option value="marketing">Growth Marketing & Strategy</option>
                    <option value="content_creation">Content Creation & Visual Media</option>
                    <option value="all">All Departments</option>
                  </select>
                </div>

                <div>
                  <label className="text-gray-300 font-bold block mb-1">Sprint Week</label>
                  <select
                    value={taskForm.week}
                    onChange={e => setTaskForm({ ...taskForm, week: e.target.value })}
                    className="w-full bg-[#121829] border border-white/10 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-400 font-mono"
                  >
                    <option value="Week 01">Week 01 (Active)</option>
                    <option value="Week 02">Week 02</option>
                    <option value="Week 03">Week 03</option>
                    <option value="Week 04">Week 04</option>
                    <option value="Week 05">Week 05</option>
                    <option value="Week 06">Week 06 (Capstone)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-gray-300 font-bold block mb-1">Subtitle / Tagline (Optional)</label>
                <input
                  type="text"
                  value={taskForm.tagline}
                  onChange={e => setTaskForm({ ...taskForm, tagline: e.target.value })}
                  placeholder="e.g. Comprehensive boundary testing across mobile & web viewports."
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-gray-300 font-bold block mb-1">Detailed Description & Guidelines</label>
                <textarea
                  rows={3}
                  value={taskForm.description}
                  onChange={e => setTaskForm({ ...taskForm, description: e.target.value })}
                  placeholder="Outline the problem scope, expectations, tools to use, and acceptance criteria..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-400 leading-relaxed"
                />
              </div>

              <div>
                <label className="text-gray-300 font-bold block mb-1">Deliverables Expected</label>
                <input
                  type="text"
                  value={taskForm.deliverables}
                  onChange={e => setTaskForm({ ...taskForm, deliverables: e.target.value })}
                  placeholder="e.g. PDF Master Test Plan or Google Drive Spreadsheet matrix"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-300 font-bold block mb-1">Estimated Hours</label>
                  <input
                    type="text"
                    value={taskForm.estimatedHours}
                    onChange={e => setTaskForm({ ...taskForm, estimatedHours: e.target.value })}
                    placeholder="8-10 hours"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-400 font-mono"
                  />
                </div>
                <div>
                  <label className="text-gray-300 font-bold block mb-1">Due Date</label>
                  <input
                    type="date"
                    value={taskForm.dueDate}
                    onChange={e => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-400 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-gray-300 font-bold block mb-1">Skills (Comma-separated)</label>
                <input
                  type="text"
                  value={taskForm.skills}
                  onChange={e => setTaskForm({ ...taskForm, skills: e.target.value })}
                  placeholder="e.g. Test Planning, Boundary QA, Bug Tracking"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setPostTaskModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black shadow-md cursor-pointer transition-all"
                >
                  {editingTaskId ? 'Update Mission' : 'Post Mission'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
