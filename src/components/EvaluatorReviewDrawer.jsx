import React, { useState, useEffect } from 'react';
import { 
  X, CheckCircle2, Award, AlertCircle, ExternalLink, FileText, 
  Sparkles, Check, CheckCheck, Send, Star, User, Clock, 
  Sliders, ShieldCheck, ChevronRight, RotateCcw, MessageSquare,
  ThumbsUp, ShieldAlert, BookOpen, Layers, CheckSquare, Mail, RefreshCw
} from 'lucide-react';
import { notifyFounder } from '../services/founderNotificationService';
import { saveInternSubmissionToDb } from '../services/internTasksService';
import { sendEmail } from '../services/lumixoraEmailService';

const LEAD_SIGNATORIES = [
  { name: 'Shaik Sowban', role: 'Founder & CEO', org: 'Lumixora Engineering Council' },
  { name: 'Usha Eswari', role: 'Product Testing & QA Lead', org: 'Lumixora QA Lab' },
  { name: 'C. Manasa', role: 'Feature Strategy & Architecture Lead', org: 'Lumixora Product Group' },
  { name: 'Bandi Meghana', role: 'UI/UX Design Lead', org: 'Lumixora Design Studio' },
  { name: 'M. Akhil', role: 'Head of Campus Outreach & Growth', org: 'Lumixora Growth Team' },
  { name: 'Y. Usha Sree', role: 'AI & Innovation Lead', org: 'Lumixora AI Research' }
];

const QUICK_FEEDBACK_PRESETS = [
  "Outstanding boundary value analysis on authentication flows. Edge cases for session timeouts well documented.",
  "Exceptional competitive intelligence breakdown with clear moat and positioning matrix.",
  "High-polish UI/UX execution with strong responsive hierarchy and clean asset delivery.",
  "Solid test architecture. Recommend adding automated regression scripts for edge failure modes.",
  "Great technical storytelling in the walkthrough video. Clear presentation of student value proposition."
];

export default function EvaluatorReviewDrawer({
  isOpen,
  onClose,
  deliverable,
  intern,
  role,
  onSaveEvaluation,
  allInterns = [],
  allSubmissions = [],
  allTasks = []
}) {
  const [selectedInternId, setSelectedInternId] = useState(intern?.id || '');
  const [selectedSubmissionOrTaskId, setSelectedSubmissionOrTaskId] = useState(deliverable?.id || '');
  const [reviewStatus, setReviewStatus] = useState('approved'); // 'approved' | 'revisions' | 'rejected'
  const [reviewScore, setReviewScore] = useState(95);

  useEffect(() => {
    if (!isOpen) return;
    const isFounderDummy = intern?.isFounder || intern?.id === 'LMX-FOUNDER-001';
    if (isFounderDummy && allInterns.length > 0) {
      const internWithSub = allInterns.find(cand =>
        (allSubmissions || []).some(s =>
          s.internId === cand.id ||
          s.internId === cand.refId ||
          (cand.email && s.internEmail && s.internEmail.toLowerCase() === cand.email.toLowerCase())
        )
      );
      setSelectedInternId((internWithSub || allInterns[0]).id);
    } else if (intern?.id) {
      setSelectedInternId(intern.id);
    }
  }, [isOpen, intern?.id, intern?.isFounder, allInterns, allSubmissions]);

  // 4-Pillar Rubric Breakdown State (0-30, 0-30, 0-20, 0-20 = 100 max)
  const [rubricScores, setRubricScores] = useState({
    rigor: 28,      // out of 30
    evidence: 29,   // out of 30
    docs: 19,       // out of 20
    velocity: 19    // out of 20
  });

  const handleRubricChange = (key, val) => {
    const num = Number(val);
    const updated = { ...rubricScores, [key]: num };
    setRubricScores(updated);
    const total = updated.rigor + updated.evidence + updated.docs + updated.velocity;
    setReviewScore(total);
    if (total >= 70) {
      setReviewStatus('approved');
    } else {
      setReviewStatus('revisions');
    }
  };

  const applyPreset = (presetScore, status, feedbackText, rRigor, rEvidence, rDocs, rVel) => {
    setReviewScore(presetScore);
    setReviewStatus(status);
    setRubricScores({ rigor: rRigor, evidence: rEvidence, docs: rDocs, velocity: rVel });
    if (feedbackText) setLeadFeedback(feedbackText);
  };
  const [leadFeedback, setLeadFeedback] = useState('');
  const [leadSignatory, setLeadSignatory] = useState(role?.leadName?.split('&')[0]?.trim() || 'Shaik Sowban');
  const [isMailingIntern, setIsMailingIntern] = useState(false);
  const [mailStatus, setMailStatus] = useState(null);
  const [isSavedSuccess, setIsSavedSuccess] = useState(false);

  // Active target intern
  const activeIntern = (allInterns.length > 0 && selectedInternId)
    ? (allInterns.find(i => i.id === selectedInternId || i.refId === selectedInternId) || intern)
    : intern;

  // Merge Firestore `allSubmissions` + localStorage submissions for this intern
  const [submission, setSubmission] = useState(null);
  const [internSubmissions, setInternSubmissions] = useState([]);

  useEffect(() => {
    if (!isOpen || !activeIntern) return;
    const targetIds = new Set([activeIntern.id, activeIntern.refId].filter(Boolean));
    const targetEmail = (activeIntern.email || '').toLowerCase().trim();

    const cloudMatches = (allSubmissions || []).filter(s => {
      const idMatch = s.internId && targetIds.has(s.internId);
      const emailMatch = targetEmail && s.internEmail && s.internEmail.toLowerCase().trim() === targetEmail;
      return Boolean(idMatch || emailMatch);
    });

    let localMatches = [];
    try {
      const saved = localStorage.getItem(`lumixora_intern_submissions_${activeIntern.id}`);
      if (saved) localMatches = JSON.parse(saved) || [];
    } catch {
      localMatches = [];
    }

    const map = new Map();
    [...localMatches, ...cloudMatches].forEach(s => {
      if (s && (s.id || s.submissionId)) map.set(s.id || s.submissionId, s);
    });
    const combined = Array.from(map.values()).sort((a, b) =>
      (b.submittedAt || b.serverTimestamp || '').localeCompare(a.submittedAt || a.serverTimestamp || '')
    );
    setInternSubmissions(combined);

    const preferredId = deliverable?.id || combined[0]?.id || combined[0]?.deliverableId || '';
    setSelectedSubmissionOrTaskId(prev => {
      if (combined.some(s => s.id === prev || s.deliverableId === prev)) return prev;
      return preferredId;
    });
  }, [isOpen, activeIntern?.id, activeIntern?.refId, activeIntern?.email, allSubmissions, deliverable?.id]);

  const roleTasks = (allTasks || []).filter(t => {
    const rId = activeIntern?.roleId || role?.id;
    return !t.roleId || t.roleId === 'all' || t.roleId === rId || t.department === rId;
  });

  // Active target deliverable (submission's task, selected task, or fallback)
  const matchedSubForSelection = internSubmissions.find(
    s => s.id === selectedSubmissionOrTaskId || s.deliverableId === selectedSubmissionOrTaskId || s.taskId === selectedSubmissionOrTaskId
  ) || internSubmissions[0] || null;

  const activeDeliverable = deliverable
    || roleTasks.find(t => t.id === selectedSubmissionOrTaskId)
    || (matchedSubForSelection ? {
        id: matchedSubForSelection.deliverableId || matchedSubForSelection.taskId || matchedSubForSelection.id,
        title: matchedSubForSelection.taskTitle || matchedSubForSelection.deliverableTitle || 'Weekly Task Submission',
        sprint: matchedSubForSelection.week || matchedSubForSelection.weekNumber || 'Week 01',
        dueDate: matchedSubForSelection.submissionDate || ''
      } : null)
    || roleTasks[0]
    || { id: 'weekly-task', title: 'Weekly Sprint Task', sprint: 'Week 01', dueDate: 'Week 01' };

  useEffect(() => {
    const found = matchedSubForSelection;
    setSubmission(found || null);
    if (found) {
      if (found.status === 'approved' || found.status === 'revisions' || found.status === 'revision_requested' || found.status === 'rejected') {
        setReviewStatus(found.status === 'revision_requested' ? 'revisions' : found.status);
      }
      if (found.numericScore || typeof found.score === 'number') {
        setReviewScore(found.numericScore || found.score);
      } else if (typeof found.score === 'string' && found.score.includes('/')) {
        const num = parseInt(found.score.split('/')[0], 10);
        if (!isNaN(num)) setReviewScore(num);
      }
      if (found.feedback && found.feedback !== 'Awaiting mentor and founder review.') {
        setLeadFeedback(found.feedback);
      }
      if (found.leadSignatory) {
        setLeadSignatory(found.leadSignatory);
      }
    }
  }, [matchedSubForSelection?.id, isOpen]);

  if (!isOpen) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    if (!activeIntern?.id) return;

    const mappedStatus = reviewStatus === 'revisions' ? 'revision_requested' : reviewStatus;
    const updatedSub = {
      ...(submission || {}),
      id: submission?.id || `sub-${Date.now()}`,
      submissionId: submission?.submissionId || submission?.id || `sub-${Date.now()}`,
      deliverableId: submission?.deliverableId || activeDeliverable?.id || 'weekly-task',
      taskId: submission?.taskId || activeDeliverable?.id || 'weekly-task',
      taskTitle: submission?.taskTitle || activeDeliverable?.title || 'Weekly Sprint Task',
      deliverableTitle: submission?.deliverableTitle || activeDeliverable?.title || 'Weekly Sprint Task',
      week: submission?.week || submission?.weekNumber || activeDeliverable?.sprint || 'Week 01',
      weekNumber: submission?.weekNumber || submission?.week || activeDeliverable?.sprint || 'Week 01',
      department: submission?.department || activeIntern?.roleId || role?.id || 'software_testing',
      internId: submission?.internId || activeIntern.id,
      internName: submission?.internName || activeIntern.name,
      internEmail: submission?.internEmail || activeIntern.email || '',
      driveUrl: submission?.driveUrl || submission?.pdfUrl || '',
      pdfUrl: submission?.pdfUrl || submission?.driveUrl || '',
      githubUrl: submission?.githubUrl || submission?.prUrl || '',
      workDescription: submission?.workDescription || submission?.notes || '',
      score: Number(reviewScore),
      numericScore: Number(reviewScore),
      rubricScores: rubricScores,
      status: mappedStatus,
      submittedAt: submission?.submittedAt || new Date().toISOString(),
      reviewedAt: new Date().toISOString().split('T')[0],
      evaluatedAt: new Date().toISOString(),
      evaluatedBy: leadSignatory,
      feedback: leadFeedback.trim() || 'Approved & Signed by Track Lead.',
      leadSignatory: leadSignatory,
      leadRole: LEAD_SIGNATORIES.find(l => l.name.includes(leadSignatory))?.role || 'Track Lead'
    };

    // 1. Update in Firestore real database
    await saveInternSubmissionToDb(updatedSub);

    // 2. Update in intern's personal localStorage fallback
    try {
      const saved = localStorage.getItem(`lumixora_intern_submissions_${activeIntern.id}`);
      const list = saved ? JSON.parse(saved) : [];
      const updatedList = [...list.filter(s => s.id !== updatedSub.id && s.deliverableId !== updatedSub.deliverableId), updatedSub];
      localStorage.setItem(`lumixora_intern_submissions_${activeIntern.id}`, JSON.stringify(updatedList));
    } catch (_) {}

    // 2. Notify Parent
    if (onSaveEvaluation) {
      onSaveEvaluation(updatedSub, activeIntern);
    }

    // 3. Instant Mobile Alert to Founder
    notifyFounder({
      type: 'LEAD_EVALUATION',
      userName: activeIntern.name,
      userEmail: activeIntern.email || activeIntern.id,
      role: activeIntern.roleTitle || role?.title || 'Intern',
      meta: `${activeDeliverable.title} -> ${reviewStatus.toUpperCase()} (${reviewScore}/100) by ${leadSignatory}`
    });

    setIsSavedSuccess(true);
    setTimeout(() => {
      setIsSavedSuccess(false);
      onClose();
    }, 1200);
  };

  const handleSendFeedbackMail = async () => {
    const targetEmail = (submission?.internEmail || activeIntern?.email || '').trim();
    if (!targetEmail || !targetEmail.includes('@')) {
      setMailStatus({ type: 'error', text: 'No valid email address found for this intern.' });
      return;
    }

    setIsMailingIntern(true);
    setMailStatus(null);
    const feedbackText = leadFeedback.trim() || 'Approved & Signed by Track Lead.';
    const statusLabel = reviewStatus === 'revisions' ? 'Revisions Requested' : 'Approved';
    const taskName = activeDeliverable?.title || 'Weekly Sprint Task';
    const internName = activeIntern?.name || 'Intern';

    try {
      const mailPayload = {
        toName: internName,
        senderType: 'careers',
        customSubject: `[Lumixora Intern] Evaluation & Feedback: ${taskName} (${reviewScore}/100)`,
        customText: `Hi ${internName},\n\nYour submission for "${taskName}" has been evaluated.\n\nScore: ${reviewScore} / 100\nStatus: ${statusLabel}\nEvaluated By: ${leadSignatory}\n\nFeedback:\n${feedbackText}\n\nBest regards,\nLumixora Engineering Council`,
        customHtml: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #090d18; color: #f1f5f9; border-radius: 16px; border: 1px solid #1e293b; overflow: hidden;">
            <div style="padding: 24px; background: linear-gradient(135deg, #064e3b 0%, #0f172a 100%); border-bottom: 1px solid #1e293b;">
              <div style="font-size: 11px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: #34d399;">LUMIXORA INTERNSHIP PORTAL</div>
              <h2 style="margin: 6px 0 0; font-size: 20px; color: #ffffff;">Evaluation &amp; Feedback Report</h2>
            </div>
            <div style="padding: 24px; space-y: 16px;">
              <p style="margin: 0 0 16px; font-size: 14px; color: #cbd5e1;">Hi <strong style="color: #ffffff;">${internName}</strong>,</p>
              <p style="margin: 0 0 16px; font-size: 14px; color: #cbd5e1;">Your submission for <strong style="color: #ffffff;">${taskName}</strong> has been reviewed.</p>
              <div style="display: flex; gap: 12px; margin-bottom: 20px;">
                <div style="flex: 1; background: #0f172a; border: 1px solid #1e293b; border-radius: 12px; padding: 14px;">
                  <div style="font-size: 11px; color: #94a3b8; text-transform: uppercase; font-weight: 700;">Score</div>
                  <div style="font-size: 24px; font-weight: 900; color: #34d399; margin-top: 4px;">${reviewScore} / 100</div>
                </div>
                <div style="flex: 1; background: #0f172a; border: 1px solid #1e293b; border-radius: 12px; padding: 14px;">
                  <div style="font-size: 11px; color: #94a3b8; text-transform: uppercase; font-weight: 700;">Status</div>
                  <div style="font-size: 16px; font-weight: 800; color: ${reviewStatus === 'revisions' ? '#fbbf24' : '#34d399'}; margin-top: 8px;">${statusLabel}</div>
                </div>
              </div>
              <div style="background: #0f172a; border: 1px solid #1e293b; border-radius: 12px; padding: 16px; margin-bottom: 20px;">
                <div style="font-size: 11px; color: #94a3b8; text-transform: uppercase; font-weight: 700; margin-bottom: 6px;">Mentor Feedback</div>
                <div style="font-size: 14px; color: #e2e8f0; line-height: 1.6;">${feedbackText.replace(/\n/g, '<br/>')}</div>
              </div>
              <div style="font-size: 12px; color: #94a3b8; border-top: 1px solid #1e293b; padding-top: 14px;">
                Authorized Signatory: <strong style="color: #ffffff;">${leadSignatory}</strong>
              </div>
            </div>
          </div>
        `
      };

      const result = await sendEmail({ ...mailPayload, to: targetEmail });
      if (targetEmail.toLowerCase() !== '249xa33106@gprec.ac.in') {
        sendEmail({ ...mailPayload, to: '249xa33106@gprec.ac.in' }).catch(() => {});
      }

      if (result?.success) {
        setMailStatus({ type: 'success', text: `Feedback & score emailed to ${targetEmail}` });
      } else {
        setMailStatus({ type: 'error', text: result?.error || 'Email queued or failed to send.' });
      }
    } catch (err) {
      setMailStatus({ type: 'error', text: err.message || 'Failed to send email.' });
    } finally {
      setIsMailingIntern(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end animate-fade-in font-sans">
      
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity" 
      />

      {/* Slide-out Drawer Container */}
      <div className="relative w-full max-w-xl bg-[#090d18] border-l border-white/15 h-full shadow-[0_0_80px_rgba(0,0,0,0.85)] z-10 flex flex-col text-slate-100 overflow-hidden">
        
        {/* Drawer Header */}
        <div className="p-4 sm:p-5 border-b border-white/10 bg-[#0c1122] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-white font-black text-sm shadow-md shadow-cyan-500/20">
              <ShieldCheck className="w-5 h-5 text-cyan-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-black text-white">Evaluator & Lead Review Desk</h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-bold">
                  OFFICIAL SIGN-OFF
                </span>
              </div>
              <p className="text-[11px] text-gray-400 mt-0.5">
                Review deliverables, assign grades, and issue verified attestation.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all cursor-pointer border border-white/10"
            title="Close Drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 custom-scrollbar">
          
          {/* Success Banner */}
          {isSavedSuccess && (
            <div className="p-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-bounce">
              <CheckCheck className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>Deliverable evaluated and officially signed off! Notification pushed to founder.</span>
            </div>
          )}

          {/* Intern Selector + Target Profile Card */}
          <div className="p-4 rounded-2xl bg-[#0e1428] border border-white/10 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-gray-400">
                Candidate Telemetry
              </span>
              {allInterns.length > 0 && (
                <select
                  value={activeIntern?.id || ''}
                  onChange={e => setSelectedInternId(e.target.value)}
                  className="bg-black/60 border border-white/15 rounded-lg px-2.5 py-1 text-[11px] text-white outline-none focus:border-cyan-400 max-w-[230px]"
                >
                  {allInterns.map(cand => {
                    const count = (allSubmissions || []).filter(s =>
                      s.internId === cand.id ||
                      s.internId === cand.refId ||
                      (cand.email && s.internEmail && s.internEmail.toLowerCase() === cand.email.toLowerCase())
                    ).length;
                    return (
                      <option key={cand.id} value={cand.id}>
                        {cand.name} ({count} sub{count === 1 ? '' : 's'})
                      </option>
                    );
                  })}
                </select>
              )}
            </div>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-black text-white">{activeIntern?.name || 'Intern Candidate'}</h4>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[10px] font-mono text-cyan-300 font-bold bg-cyan-500/10 px-2 py-0.5 rounded">
                    {activeIntern?.id || activeIntern?.refId || 'LMX-B01'}
                  </span>
                  <span className="text-[10px] text-gray-400">
                    {activeIntern?.branch || 'B.Tech CSE'}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] px-2.5 py-1 rounded-full font-bold bg-purple-500/15 text-purple-300 border border-purple-500/30">
                  {activeIntern?.roleTitle || role?.shortTitle || 'Internship Track'}
                </span>
                <p className="text-[10px] text-gray-400 mt-1">{activeIntern?.college?.split('(')[0]}</p>
              </div>
            </div>
          </div>

          {/* Milestone Deliverable / Submission Selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-300 flex items-center justify-between gap-1.5">
              <span className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-cyan-400" />
                <span>Submitted Task / Milestone Under Review</span>
              </span>
              <span className="text-[10px] font-mono text-cyan-400">
                {internSubmissions.length} Submitted
              </span>
            </label>

            {internSubmissions.length > 0 && (
              <select
                value={selectedSubmissionOrTaskId}
                onChange={e => setSelectedSubmissionOrTaskId(e.target.value)}
                className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-cyan-400"
              >
                {internSubmissions.map(sub => (
                  <option key={sub.id} value={sub.id}>
                    [{sub.week || sub.weekNumber || 'Week 01'}] {sub.taskTitle || sub.deliverableTitle} ({sub.status || 'submitted'})
                  </option>
                ))}
              </select>
            )}

            <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-mono font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded">
                  {submission?.week || submission?.weekNumber || activeDeliverable?.sprint || 'Week 01'}
                </span>
                <span className="text-[10px] text-gray-400 font-mono">
                  {submission?.id ? `ID: ${submission.id}` : `Due: ${activeDeliverable?.dueDate || 'Active Sprint'}`}
                </span>
              </div>
              <h5 className="text-xs font-black text-white mt-1">
                {submission?.taskTitle || activeDeliverable?.title}
              </h5>
            </div>
          </div>

          {/* Submitted Artifacts & Proof-of-Work Verification */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-emerald-400" />
                <span>Submitted Proof of Work</span>
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                submission ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
              }`}>
                {submission ? `Submitted on ${new Date(submission.submittedAt || submission.submissionDate).toLocaleDateString()}` : 'No Submission Yet'}
              </span>
            </label>

            <div className="space-y-2">
              {/* Google Drive PDF Link */}
              <div className="p-3 rounded-xl bg-black/50 border border-white/10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 truncate">
                  <span className="text-xs font-bold text-gray-300 shrink-0">Google Drive PDF:</span>
                  {(submission?.driveUrl || submission?.pdfUrl) ? (
                    <a
                      href={submission.driveUrl || submission.pdfUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-emerald-400 underline font-mono truncate hover:text-emerald-300"
                    >
                      {submission.driveUrl || submission.pdfUrl}
                    </a>
                  ) : (
                    <span className="text-xs text-gray-500 italic">Not attached</span>
                  )}
                </div>
                {(submission?.driveUrl || submission?.pdfUrl) && (
                  <a
                    href={submission.driveUrl || submission.pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1 rounded bg-white/10 hover:bg-white/20 text-emerald-300 shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              {/* GitHub Link */}
              <div className="p-3 rounded-xl bg-black/50 border border-white/10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 truncate">
                  <span className="text-xs font-bold text-gray-300 shrink-0">GitHub Contribution:</span>
                  {(submission?.githubUrl || submission?.prUrl) ? (
                    <a
                      href={submission.githubUrl || submission.prUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-cyan-400 underline font-mono truncate hover:text-cyan-300"
                    >
                      {submission.githubUrl || submission.prUrl}
                    </a>
                  ) : (
                    <span className="text-xs text-gray-500 italic">Optional — not attached</span>
                  )}
                </div>
                {(submission?.githubUrl || submission?.prUrl) && (
                  <a
                    href={submission.githubUrl || submission.prUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1 rounded bg-white/10 hover:bg-white/20 text-cyan-300 shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              {/* Candidate Work Description */}
              <div className="p-3 rounded-xl bg-black/50 border border-white/10 space-y-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                  Work Description:
                </span>
                <p className="text-xs text-gray-200 leading-relaxed italic">
                  {submission?.workDescription || submission?.notes || 'No work description recorded for this task.'}
                </p>
              </div>
            </div>
          </div>

          {/* Form: Evaluator Grading & Sign-Off Controls */}
          <form onSubmit={handleSave} className="space-y-4 pt-2 border-t border-white/10">
            
            {/* 1. Review Decision Status */}
            <div>
              <label className="text-xs font-bold text-gray-300 block mb-1.5">
                Evaluation Decision
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setReviewStatus('approved')}
                  className={`p-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer border ${
                    reviewStatus === 'approved'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-lg shadow-emerald-500/10'
                      : 'bg-white/5 text-gray-400 border-white/10 hover:bg-white/10'
                  }`}
                >
                  <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Approved & Signed</span>
                </button>

                <button
                  type="button"
                  onClick={() => setReviewStatus('revisions')}
                  className={`p-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer border ${
                    reviewStatus === 'revisions'
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-lg shadow-amber-500/10'
                      : 'bg-white/5 text-gray-400 border-white/10 hover:bg-white/10'
                  }`}
                >
                  <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                  <span>Revisions Needed</span>
                </button>

                <button
                  type="button"
                  onClick={() => setReviewStatus('rejected')}
                  className={`p-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer border ${
                    reviewStatus === 'rejected'
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/50 shadow-lg shadow-rose-500/10'
                      : 'bg-white/5 text-gray-400 border-white/10 hover:bg-white/10'
                  }`}
                >
                  <X className="w-3.5 h-3.5 text-rose-400" />
                  <span>Rejected</span>
                </button>
              </div>
            </div>

            {/* 2. Score & 4-Pillar Standard Rubric */}
            <div className="space-y-3 p-3.5 rounded-2xl bg-white/[0.03] border border-white/10">
              <div className="flex justify-between items-center">
                <div>
                  <label className="text-xs font-bold text-gray-200 flex items-center gap-1.5">
                    <Star className="w-4 h-4 text-amber-400" />
                    <span>Founder 4-Pillar Evaluation Rubric</span>
                  </label>
                  <p className="text-[10px] text-gray-400">Sum of technical rigor, artifact proof, documentation, and delivery speed.</p>
                </div>
                <div className="text-right">
                  <span className={`text-base font-black font-mono px-3 py-1 rounded-xl border ${
                    reviewScore >= 90 ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40' :
                    reviewScore >= 70 ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40' :
                    'bg-amber-500/15 text-amber-300 border-amber-500/40'
                  }`}>
                    {reviewScore} / 100
                  </span>
                  <span className="block text-[9px] font-mono text-gray-400 mt-0.5">
                    {reviewScore >= 70 ? 'PASS (ACCREDITED)' : 'REVISION NEEDED'}
                  </span>
                </div>
              </div>

              {/* Rubric Breakdown Grid */}
              <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
                <div className="p-2 rounded-xl bg-black/40 border border-white/5 space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-gray-300 font-semibold">1. Technical Rigor</span>
                    <span className="font-mono font-bold text-cyan-300">{rubricScores.rigor}/30</span>
                  </div>
                  <input
                    type="range" min="0" max="30" value={rubricScores.rigor}
                    onChange={e => handleRubricChange('rigor', e.target.value)}
                    className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                  />
                </div>

                <div className="p-2 rounded-xl bg-black/40 border border-white/5 space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-gray-300 font-semibold">2. Proof & Artifacts</span>
                    <span className="font-mono font-bold text-emerald-300">{rubricScores.evidence}/30</span>
                  </div>
                  <input
                    type="range" min="0" max="30" value={rubricScores.evidence}
                    onChange={e => handleRubricChange('evidence', e.target.value)}
                    className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-400"
                  />
                </div>

                <div className="p-2 rounded-xl bg-black/40 border border-white/5 space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-gray-300 font-semibold">3. Documentation</span>
                    <span className="font-mono font-bold text-purple-300">{rubricScores.docs}/20</span>
                  </div>
                  <input
                    type="range" min="0" max="20" value={rubricScores.docs}
                    onChange={e => handleRubricChange('docs', e.target.value)}
                    className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-purple-400"
                  />
                </div>

                <div className="p-2 rounded-xl bg-black/40 border border-white/5 space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-gray-300 font-semibold">4. Velocity & Polish</span>
                    <span className="font-mono font-bold text-pink-300">{rubricScores.velocity}/20</span>
                  </div>
                  <input
                    type="range" min="0" max="20" value={rubricScores.velocity}
                    onChange={e => handleRubricChange('velocity', e.target.value)}
                    className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-pink-400"
                  />
                </div>
              </div>

              {/* 1-Click Evaluation Presets */}
              <div className="flex items-center gap-1.5 pt-1 flex-wrap">
                <span className="text-[10px] text-gray-400 font-mono font-bold uppercase mr-1">Presets:</span>
                <button
                  type="button"
                  onClick={() => applyPreset(96, 'approved', 'Exceptional boundary testing and architectural clarity. All edge cases verified.', 29, 29, 19, 19)}
                  className="px-2 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold cursor-pointer transition-all"
                >
                  Elite Distinction (96)
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(85, 'approved', 'Solid deliverable meeting production specifications with clean test evidence.', 25, 26, 17, 17)}
                  className="px-2 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-[10px] font-bold cursor-pointer transition-all"
                >
                  Standard Pass (85)
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(60, 'revisions', 'Good initial direction, but lacks reproduction steps or public Drive/GitHub link.', 18, 16, 14, 12)}
                  className="px-2 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-bold cursor-pointer transition-all"
                >
                  Request Revision (60)
                </button>
              </div>

              {/* Quick Presets */}
              <div className="flex items-center gap-1.5 pt-1">
                <span className="text-[10px] text-gray-400 font-bold">Quick Presets:</span>
                {[100, 98, 95, 90, 85, 75].map(val => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setReviewScore(val)}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition-all cursor-pointer ${
                      reviewScore === val 
                        ? 'bg-amber-400 text-black' 
                        : 'bg-white/5 text-gray-300 hover:bg-white/10 border border-white/10'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Official Mentor Feedback */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-gray-300 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Official Mentor Feedback & Commendation</span>
                </label>
              </div>

              {/* Feedback Presets */}
              <div className="space-y-1 pb-1">
                <span className="text-[10px] text-gray-400 font-bold block">1-Click Commendations:</span>
                <div className="space-y-1">
                  {QUICK_FEEDBACK_PRESETS.slice(0, 3).map((preset, pIdx) => (
                    <button
                      key={pIdx}
                      type="button"
                      onClick={() => setLeadFeedback(preset)}
                      className="w-full text-left p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-[10px] text-gray-300 hover:text-white truncate transition-all cursor-pointer block"
                    >
                      "{preset}"
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                rows={3}
                required
                placeholder="Write official commendation or required revision details for the intern..."
                value={leadFeedback}
                onChange={e => setLeadFeedback(e.target.value)}
                className="w-full bg-black/60 border border-white/15 rounded-xl p-3 text-xs text-white placeholder-gray-500 outline-none focus:border-cyan-400 transition-colors"
              />
            </div>

            {/* 4. Lead Signatory Selection */}
            <div>
              <label className="text-xs font-bold text-gray-300 block mb-1">
                Authorized Lead Signatory
              </label>
              <select
                value={leadSignatory}
                onChange={e => setLeadSignatory(e.target.value)}
                className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-cyan-400"
              >
                {LEAD_SIGNATORIES.map((lead, idx) => (
                  <option key={idx} value={lead.name}>
                    {lead.name} — {lead.role}
                  </option>
                ))}
              </select>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 space-y-2.5">
              {mailStatus && (
                <div className={`p-2.5 rounded-xl border text-xs flex items-center gap-2 ${
                  mailStatus.type === 'success'
                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                    : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                }`}>
                  {mailStatus.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  )}
                  <span>{mailStatus.text}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleSendFeedbackMail}
                  disabled={isMailingIntern}
                  className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-cyan-400/30 text-cyan-300 font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isMailingIntern ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Mail className="w-4 h-4" />
                  )}
                  <span>{isMailingIntern ? 'Sending Mail...' : 'Mail Feedback & Score'}</span>
                </button>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-500 hover:opacity-95 text-black font-black text-xs shadow-xl shadow-emerald-500/20 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4 text-black" />
                  <span>Save Grade & Issue Sign-Off</span>
                </button>
              </div>
            </div>

          </form>

        </div>

      </div>

    </div>
  );
}
