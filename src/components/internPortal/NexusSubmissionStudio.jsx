import React, { useState, useEffect, useMemo } from 'react';
import {
  Send, FileText, CheckCircle2, AlertCircle,
  ExternalLink, Clock, Eye, Check,
  AlertTriangle, Save, Award, Download, Edit3,
  FolderCheck, HelpCircle, Sparkles, Search, Users, Mail
} from 'lucide-react';
import { notifyFounderInternDeliverable } from '../../services/founderNotificationService';
import { sendEmail } from '../../services/lumixoraEmailService';
import NexusDeliverableDocEditor from './NexusDeliverableDocEditor';

// Standardized Sprint Week Normalizer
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

// Authentic SVG Github Icon (avoids invalid lucide-react brand imports)
function Github({ className = "w-4 h-4", style = {} }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 24" fill="currentColor">
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

/**
 * Official Lumixora Nexus Department Configurations
 * Includes assigned repositories, specific PDF guidelines, and default 3-task pools
 */
export const DEPARTMENTS = [
  {
    id: 'software_testing',
    title: 'Software Testing',
    badge: 'QA & Engineering',
    repo: 'vyomra-labs/lumixora-testing',
    guidelines: [
      { label: 'Target Module / View Under Test', detail: 'Specific portal, authentication flow, or API endpoint evaluated.' },
      { label: 'Test Scenarios Executed', detail: 'Positive, negative, boundary value, and edge-case test matrices.' },
      { label: 'Pass / Fail Execution Ledger', detail: 'Summary of test cases executed with concrete evidence and logs.' },
      { label: 'Reproducible Bug Reports', detail: 'Step-by-step reproduction, observed vs. expected behavior, and severity.' },
      { label: 'Quality Verdict & Screenshots', detail: 'Annotated screenshots and final production readiness sign-off.' }
    ],
    defaultWeeklyTasks: [
      {
        id: 'st-w1-1',
        title: 'Core Platform & Virtual Labs Functional Regression Test Suite',
        priority: 'High',
        deliverable: 'Task PDF (Test Matrix, Bug Tickets & Pass/Fail Sign-off)'
      },
      {
        id: 'st-w1-2',
        title: 'Authentication & Session Edge Cases Penetration Audit',
        priority: 'High',
        deliverable: 'Task PDF (Boundary Analysis, Security Checks & Vulnerability Notes)'
      },
      {
        id: 'st-w1-3',
        title: 'Mobile & Responsive Breakpoint Usability Inspection',
        priority: 'Medium',
        deliverable: 'Task PDF (Device Matrix, Layout Glitches & UX Recommendations)'
      }
    ]
  },
  {
    id: 'research',
    title: 'Research',
    badge: 'Architecture & AI',
    repo: 'vyomra-labs/lumixora-research',
    guidelines: [
      { label: 'Problem Statement & Research Goals', detail: 'Core architectural hypothesis or technical bottleneck addressed.' },
      { label: 'Technical Literature & RFC Benchmarks', detail: 'Comparative evaluation of competing frameworks, tools, or papers.' },
      { label: 'System Architecture & Data Flows', detail: 'Structural diagrams, database schemas, and interface contracts.' },
      { label: 'Feasibility, Trade-offs & Security', detail: 'Analysis of latency, compute cost, scalability, and security posture.' },
      { label: 'Concrete Engineering Recommendations', detail: 'Actionable step-by-step roadmap for Lumixora implementation.' }
    ],
    defaultWeeklyTasks: [
      {
        id: 'res-w1-1',
        title: 'Distributed Vector Embeddings & Real-time AI RAG Architecture RFC',
        priority: 'High',
        deliverable: 'Task PDF (System RFC, Data Flow Diagrams & Latency Analysis)'
      },
      {
        id: 'res-w1-2',
        title: 'Multi-Tenant University Placement Analytics Database Schema',
        priority: 'High',
        deliverable: 'Task PDF (ERD, Query Benchmarks & Scalability Feasibility Study)'
      },
      {
        id: 'res-w1-3',
        title: 'Cloudflare Workers vs Edge Runtime Performance Benchmark',
        priority: 'Medium',
        deliverable: 'Task PDF (Cold-start Benchmarks, Resource Footprint & Cost Model)'
      }
    ]
  },
  {
    id: 'marketing',
    title: 'Marketing',
    badge: 'Growth & Campus',
    repo: 'vyomra-labs/lumixora-marketing',
    guidelines: [
      { label: 'Target University Cohort & Persona', detail: 'Demographic, branch, and student profile targeted in this sprint.' },
      { label: 'Distribution & Channel Strategy', detail: 'WhatsApp communities, LinkedIn, peer circles, and college tech clubs.' },
      { label: 'Measurable Reach & Traction Metrics', detail: 'Impressions, link clicks, active student signups, and referral volume.' },
      { label: 'Student Feedback & Adoption Objections', detail: 'Direct student quotes, common queries, and user friction points.' },
      { label: 'Next Sprint Growth Recommendations', detail: 'Actionable tactics to double student engagement and campus momentum.' }
    ],
    defaultWeeklyTasks: [
      {
        id: 'mkt-w1-1',
        title: 'Campus Ambassador Activation & Engineering Cohort Launch Strategy',
        priority: 'High',
        deliverable: 'Task PDF (Outreach Plan, Message Templates & Signup Funnel)'
      },
      {
        id: 'mkt-w1-2',
        title: 'LinkedIn & Social Media Technical Thought-Leadership Campaign',
        priority: 'High',
        deliverable: 'Task PDF (3 Post Frameworks, Carousel Graphics & Traction Log)'
      },
      {
        id: 'mkt-w1-3',
        title: 'College Tech Club & Hackathon Collaboration Blueprint',
        priority: 'Medium',
        deliverable: 'Task PDF (Event Pitch Deck, Student Value Proposition & Follow-up Plan)'
      }
    ]
  },
  {
    id: 'content',
    title: 'Content Creation',
    badge: 'Education & Media',
    repo: 'vyomra-labs/lumixora-content',
    guidelines: [
      { label: 'Educational Concept / Topic Brief', detail: 'Clear technical concept aligned with engineering curriculum syllabus.' },
      { label: 'Script Narrative & Storyboard Breakdown', detail: 'Hook, concept introduction, step-by-step code walk, and conclusion.' },
      { label: 'Visual & Graphic Assets Summary', detail: 'Infographics, slide decks, diagrams, or recorded video previews.' },
      { label: 'Pedagogical Quality & Accessibility', detail: 'Clarity for first-year vs senior students, font legibility, and pacing.' },
      { label: 'Peer Review & Engagement Signals', detail: 'Feedback from peer interns and engagement on published content.' }
    ],
    defaultWeeklyTasks: [
      {
        id: 'cnt-w1-1',
        title: 'Interactive Engineering Concept Video & Visual Explainer Script',
        priority: 'High',
        deliverable: 'Task PDF (Storyboard, Scene-by-Scene Script & Asset Links)'
      },
      {
        id: 'cnt-w1-2',
        title: 'Full-Stack Developer Learning Roadmap & Technical Infographic Kit',
        priority: 'High',
        deliverable: 'Task PDF (High-Res Infographics, Curriculum Alignment & Guide)'
      },
      {
        id: 'cnt-w1-3',
        title: 'Lumixora Platform Feature Walkthrough & Student Onboarding Guide',
        priority: 'Medium',
        deliverable: 'Task PDF (Documentation Deck, Step-by-Step Screenshots & Tips)'
      }
    ]
  }
];

export const SPRINT_WEEKS = [
  'Week 01', 'Week 02', 'Week 03', 'Week 04', 'Week 05', 'Week 06', 'Week 07', 'Week 08'
];

/**
 * NexusSubmissionStudio
 * Simplified, professional, and department-specific Weekly Task Submission system.
 * Rule: Per week the founder posts 3 tasks; interns can select any 2 out of 3.
 */
export default function NexusSubmissionStudio({
  session,
  activeRole,
  onNavigateTab: _onNavigateTab,
  allottedTasks = [],
  submissions = [],
  onSaveSubmission,
  initialTask = null,
  isFounder = false,
  isLightMode = false
}) {
  // Theme definition adhering to Lumixora Nexus color palette
  const theme = useMemo(() => isLightMode ? {
    bg: '#F8F6F0',
    surface: '#FFFFFF',
    card: '#F0ECE1',
    border: '#D8D0C0',
    textPrimary: '#071C20',
    textSecondary: '#4A6265',
    accentTeal: '#0E847B',
    accentChampagne: '#C99E5C',
    inputBg: '#FFFFFF',
    inputBorder: '#D8D0C0'
  } : {
    bg: '#071C20',
    surface: '#102B30',
    card: '#15363A',
    border: '#29494C',
    textPrimary: '#F8F6F0',
    textSecondary: '#A1B8B9',
    accentTeal: '#18B8AC',
    accentChampagne: '#F5D6A8',
    inputBg: 'rgba(7, 28, 32, 0.75)',
    inputBorder: '#29494C'
  }, [isLightMode]);

  // Active Department
  const initialDeptId = useMemo(() => {
    if (activeRole?.id) {
      const match = DEPARTMENTS.find(d => d.id === activeRole.id || activeRole.id.includes(d.id));
      if (match) return match.id;
    }
    return 'software_testing';
  }, [activeRole]);

  const [selectedDeptId, setSelectedDeptId] = useState(initialDeptId);
  const activeDepartment = useMemo(() => {
    return DEPARTMENTS.find(d => d.id === selectedDeptId) || DEPARTMENTS[0];
  }, [selectedDeptId]);

  // Form State
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const draftKey = `lumixora_task_submission_draft_${session?.id || 'guest'}`;

  const [formData, setFormData] = useState(() => {
    try {
      const saved = localStorage.getItem(draftKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return {
            taskTitle: initialTask?.title || parsed.taskTitle || '',
            weekNumber: parsed.weekNumber || 'Week 01',
            submissionDate: parsed.submissionDate || todayStr,
            workDescription: parsed.workDescription || '',
            driveUrl: parsed.driveUrl || '',
            isAccessConfirmed: parsed.isAccessConfirmed || false,
            commitMessage: parsed.commitMessage || '',
            githubUrl: parsed.githubUrl || ''
          };
        }
      }
    } catch {
      // fallback
    }
    return {
      taskTitle: initialTask?.title || '',
      weekNumber: 'Week 01',
      submissionDate: todayStr,
      workDescription: '',
      driveUrl: '',
      isAccessConfirmed: false,
      commitMessage: '',
      githubUrl: ''
    };
  });

  // Selected task id among the 3 weekly tasks
  const [selectedTaskObjId, setSelectedTaskObjId] = useState(initialTask?.id || '');
  const [showDocBuilder, setShowDocBuilder] = useState(false);

  // Dynamic 3-Task Pool for selected Department and Week — SHOW ONLY FOUNDER POSTED TASKS
  const weeklyTaskPool = useMemo(() => {
    const sWeek = normalizeWeekLabel(formData.weekNumber || 'Week 01');
    const founderTasks = (allottedTasks || []).filter(t => {
      const roleMatch = !t.roleId || t.roleId === 'all' || t.roleId === selectedDeptId || t.department === selectedDeptId;
      const tWeek = normalizeWeekLabel(t.week || t.sprint || 'Week 01');
      return roleMatch && tWeek === sWeek;
    });

    // Per instruction: "show as i posted omly" — DO NOT merge default/dummy tasks
    return founderTasks.slice(0, 3);
  }, [allottedTasks, selectedDeptId, formData.weekNumber]);

  // Sync initial task or auto-select when department/week pool updates
  useEffect(() => {
    if (initialTask?.title) {
      if (initialTask.roleId && initialTask.roleId !== 'all') {
        const match = DEPARTMENTS.find(d => d.id === initialTask.roleId);
        if (match) setSelectedDeptId(match.id);
      }
      if (initialTask.week || initialTask.sprint) {
        const normW = normalizeWeekLabel(initialTask.week || initialTask.sprint);
        setFormData(prev => ({ ...prev, weekNumber: normW, taskTitle: initialTask.title }));
      } else {
        setFormData(prev => ({ ...prev, taskTitle: initialTask.title }));
      }
      setSelectedTaskObjId(initialTask.id || '');
    } else if (weeklyTaskPool.length > 0 && !weeklyTaskPool.some(t => t.title === formData.taskTitle)) {
      setFormData(prev => ({ ...prev, taskTitle: weeklyTaskPool[0].title }));
      setSelectedTaskObjId(weeklyTaskPool[0].id);
    }
  }, [initialTask, weeklyTaskPool]);

  // Auto-generate commit message when task title or week changes if commit message empty
  useEffect(() => {
    if (formData.taskTitle && (!formData.commitMessage || formData.commitMessage.startsWith(formData.weekNumber))) {
      setFormData(prev => ({
        ...prev,
        commitMessage: `${prev.weekNumber} - ${prev.taskTitle}`
      }));
    }
  }, [formData.taskTitle, formData.weekNumber]);

  // Update form helper
  const updateField = (field, val) => {
    setFormData(prev => {
      const next = { ...prev, [field]: val };
      return next;
    });
  };

  // Status & Feedback States
  const [saveDraftMessage, setSaveDraftMessage] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(null);
  const [submittingTask, setSubmittingTask] = useState(false);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);

  // Founder Inbox Mode & Filters
  const [founderViewMode, setFounderViewMode] = useState(() => (isFounder ? 'inbox' : 'form'));
  const [inboxSearch, setInboxSearch] = useState('');
  const [inboxDeptFilter, setInboxDeptFilter] = useState('all');
  const [inboxStatusFilter, setInboxStatusFilter] = useState('all');

  useEffect(() => {
    if (isFounder) {
      setFounderViewMode(prev => prev || 'inbox');
    } else {
      setFounderViewMode('form');
    }
  }, [isFounder]);

  const filteredSubmissions = useMemo(() => {
    const q = inboxSearch.trim().toLowerCase();
    return (submissions || []).filter((sub) => {
      const deptMatch = inboxDeptFilter === 'all' || sub.department === inboxDeptFilter;
      const statusNorm = sub.status || 'submitted';
      const statusMatch = inboxStatusFilter === 'all' || statusNorm === inboxStatusFilter;
      const searchMatch = !q
        || (sub.internName || '').toLowerCase().includes(q)
        || (sub.internId || '').toLowerCase().includes(q)
        || (sub.internEmail || '').toLowerCase().includes(q)
        || (sub.taskTitle || sub.title || '').toLowerCase().includes(q)
        || (sub.id || sub.submissionId || '').toLowerCase().includes(q);
      return deptMatch && statusMatch && searchMatch;
    });
  }, [submissions, inboxSearch, inboxDeptFilter, inboxStatusFilter]);

  // Evaluator Review Modal State (For Founder / Mentors)
  const [evaluatingSub, setEvaluatingSub] = useState(null);
  const [mailingSubId, setMailingSubId] = useState(null);
  const [mailedSubIds, setMailedSubIds] = useState({});
  const [isBulkMailing, setIsBulkMailing] = useState(false);

  const handleBulkMailPastToFounder = async () => {
    const evaluated = submissions.filter(s => s.score != null || s.numericScore != null || s.feedback);
    if (evaluated.length === 0) {
      alert('No evaluated submissions found to mail.');
      return;
    }
    setIsBulkMailing(true);
    let sentCount = 0;
    for (const sub of evaluated) {
      const statusLabel = String(sub.status || 'evaluated').replace(/_/g, ' ').toUpperCase();
      const internName = sub.internName || 'Intern';
      const taskTitle = sub.taskTitle || 'Internship Deliverable';
      const evaluator = sub.evaluatedBy || 'Shaik Sowban (Founder)';
      const score = sub.score ?? sub.numericScore ?? 0;
      const feedback = sub.feedback || 'Reviewed by Founder.';
      try {
        await sendEmail({
          to: '249xa33106@gprec.ac.in',
          toName: 'Founder (Past Evaluation Copy)',
          senderType: 'academic',
          priority: 'P1_URGENT_SECURITY',
          customSubject: `[Lumixora Past Eval] ${internName}: ${taskTitle} (${score}/100 - ${statusLabel})`,
          customHtml: `
            <div style="font-family: Inter, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; color: #0f172a;">
              <h2 style="margin: 0 0 8px; color: #004B8D;">Lumixora Internship Evaluation</h2>
              <p style="margin: 0 0 16px; color: #475569; font-size: 14px;">Intern: <strong>${internName}</strong> (${sub.internEmail || sub.email || 'N/A'}) • Evaluated by <strong>${evaluator}</strong>.</p>
              <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 16px; margin-bottom: 16px;">
                <p style="margin: 0 0 6px; font-size: 13px;"><strong>Task:</strong> ${taskTitle}</p>
                <p style="margin: 0 0 6px; font-size: 13px;"><strong>Sprint:</strong> ${sub.week || 'Week 01'}</p>
                <p style="margin: 0 0 6px; font-size: 13px;"><strong>Status:</strong> ${statusLabel}</p>
                <p style="margin: 0; font-size: 16px; color: #FF6600;"><strong>Score:</strong> ${score} / 100</p>
              </div>
              <div style="background: #fff7ed; border-left: 4px solid #FF6600; padding: 12px 16px; border-radius: 4px; margin-bottom: 16px;">
                <p style="margin: 0 0 4px; font-size: 12px; font-weight: bold; color: #9a3412;">Founder Feedback</p>
                <p style="margin: 0; font-size: 14px; color: #1e293b; white-space: pre-line;">${feedback}</p>
              </div>
            </div>
          `,
          customText: `Intern: ${internName} (${sub.internEmail || sub.email || 'N/A'})\nTask: ${taskTitle} (${sub.week || 'Week 01'})\nStatus: ${statusLabel}\nScore: ${score} / 100\n\nFeedback:\n${feedback}`
        });
        sentCount++;
      } catch (_) {}
    }
    setIsBulkMailing(false);
    alert(`Sent ${sentCount} past evaluation email(s) to 249xa33106@gprec.ac.in!`);
  };

  const handleQuickMailIntern = async (sub) => {
    const recipientEmail = (sub.internEmail || sub.email || sub.userEmail || '').trim();
    if (!recipientEmail || !recipientEmail.includes('@')) {
      alert(`No valid email found for ${sub.internName || 'this intern'}.`);
      return;
    }

    setMailingSubId(sub.id);
    const statusLabel = String(sub.status || 'evaluated').replace(/_/g, ' ').toUpperCase();
    const internName = sub.internName || 'Intern';
    const taskTitle = sub.taskTitle || 'Internship Deliverable';
    const evaluator = sub.evaluatedBy || 'Shaik Sowban (Founder)';
    const score = sub.score ?? sub.numericScore ?? 0;
    const feedback = sub.feedback || 'Reviewed by Founder.';

    try {
      const mailPayload = {
        toName: internName,
        senderType: 'academic',
        priority: 'P1_URGENT_SECURITY',
        customSubject: `[Lumixora] Evaluation Result: ${taskTitle} (${score}/100 - ${statusLabel})`,
        customHtml: `
          <div style="font-family: Inter, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; color: #0f172a;">
            <h2 style="margin: 0 0 8px; color: #004B8D;">Lumixora Internship Evaluation</h2>
            <p style="margin: 0 0 16px; color: #475569; font-size: 14px;">Hello <strong>${internName}</strong>, your submission has been evaluated by <strong>${evaluator}</strong>.</p>
            <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 16px; margin-bottom: 16px;">
              <p style="margin: 0 0 6px; font-size: 13px;"><strong>Task:</strong> ${taskTitle}</p>
              <p style="margin: 0 0 6px; font-size: 13px;"><strong>Sprint:</strong> ${sub.week || 'Week 01'}</p>
              <p style="margin: 0 0 6px; font-size: 13px;"><strong>Status:</strong> ${statusLabel}</p>
              <p style="margin: 0; font-size: 16px; color: #FF6600;"><strong>Score:</strong> ${score} / 100</p>
            </div>
            <div style="background: #fff7ed; border-left: 4px solid #FF6600; padding: 12px 16px; border-radius: 4px; margin-bottom: 16px;">
              <p style="margin: 0 0 4px; font-size: 12px; font-weight: bold; color: #9a3412;">Founder Feedback</p>
              <p style="margin: 0; font-size: 14px; color: #1e293b; white-space: pre-line;">${feedback}</p>
            </div>
            <p style="margin: 0; font-size: 12px; color: #64748b;">Log in to your Lumixora Intern Portal to view full details.</p>
          </div>
        `,
        customText: `Hello ${internName},\n\nYour submission "${taskTitle}" (${sub.week || 'Week 01'}) has been evaluated by ${evaluator}.\nStatus: ${statusLabel}\nScore: ${score} / 100\n\nFeedback:\n${feedback}\n\n— Lumixora`
      };

      const res = await sendEmail({ ...mailPayload, to: recipientEmail });
      if (recipientEmail.toLowerCase() !== '249xa33106@gprec.ac.in') {
        sendEmail({ ...mailPayload, to: '249xa33106@gprec.ac.in' }).catch(() => {});
      }

      if (res?.success) {
        setMailedSubIds(prev => ({ ...prev, [sub.id]: true }));
      } else {
        alert(res?.error || 'Failed to send email.');
      }
    } catch (err) {
      alert(err.message || 'Failed to send email.');
    } finally {
      setMailingSubId(null);
    }
  };
  const [evalScore, setEvalScore] = useState(85);
  const [evalFeedback, setEvalFeedback] = useState('');
  const [evalStatus, setEvalStatus] = useState('approved');

  // Calculation of completed tasks for current week: Interns can complete 2 out of 3
  const weekSubmissions = useMemo(() => {
    return submissions.filter(s => {
      const wMatch = (s.week || s.weekNumber || '').toLowerCase().replace(/\s+/g, '') === formData.weekNumber.toLowerCase().replace(/\s+/g, '');
      const dMatch = !s.department || s.department === selectedDeptId;
      return wMatch && dMatch;
    });
  }, [submissions, formData.weekNumber, selectedDeptId]);

  const completedCountForWeek = weekSubmissions.length;
  const isWeekQuotaReached = completedCountForWeek >= 2;

  // Google Drive URL validation
  const isDriveUrlValid = useMemo(() => {
    if (!formData.driveUrl) return false;
    const url = formData.driveUrl.trim().toLowerCase();
    return url.includes('drive.google.com') || url.includes('docs.google.com');
  }, [formData.driveUrl]);

  // GitHub URL validation (Optional)
  const isGithubUrlValid = useMemo(() => {
    if (!formData.githubUrl) return true;
    const url = formData.githubUrl.trim().toLowerCase();
    return url.includes('github.com');
  }, [formData.githubUrl]);

  // Save Draft Action
  const handleSaveDraft = () => {
    try {
      localStorage.setItem(draftKey, JSON.stringify(formData));
      setSaveDraftMessage('Draft saved locally. You can resume anytime.');
      setTimeout(() => setSaveDraftMessage(''), 3000);
    } catch {
      setSaveDraftMessage('Could not save draft to browser storage.');
      setTimeout(() => setSaveDraftMessage(''), 3000);
    }
  };

  // Handle Form Submission
  const handleSubmitTask = async (e) => {
    if (e) e.preventDefault();
    if (submittingTask) return;
    setSubmitError('');

    // Mandatory validations
    if (!formData.taskTitle.trim()) {
      setSubmitError('Please enter or select an assigned Task Title.');
      return;
    }
    if (!formData.weekNumber) {
      setSubmitError('Please select a valid Week Number.');
      return;
    }
    if (!formData.submissionDate) {
      setSubmitError('Please select the Submission Date.');
      return;
    }
    if (!formData.workDescription.trim() || formData.workDescription.trim().length < 15) {
      setSubmitError('Please provide a brief Work Description (at least 15 characters).');
      return;
    }
    if (!formData.driveUrl.trim()) {
      setSubmitError('Google Drive PDF link is mandatory. Please upload your PDF to Drive and paste the link.');
      return;
    }
    if (!isDriveUrlValid) {
      setSubmitError('Please enter a valid Google Drive URL (e.g. https://drive.google.com/file/d/... or sharing link).');
      return;
    }
    if (!formData.isAccessConfirmed) {
      setSubmitError('Please confirm that your Google Drive PDF is set to "Anyone with the link can view".');
      return;
    }
    if (formData.githubUrl && !isGithubUrlValid) {
      setSubmitError('If provided, GitHub link must be a valid github.com commit or pull request URL.');
      return;
    }

    setSubmittingTask(true);

    // Generate unique verifiable submission ID
    const generatedId = `NEXUS-SUB-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;
    const submissionTimestamp = new Date().toISOString();

    const newSubmission = {
      id: generatedId,
      submissionId: generatedId,
      deliverableId: selectedTaskObjId || `task_${Date.now()}`,
      taskId: selectedTaskObjId || `task_${Date.now()}`,
      taskTitle: formData.taskTitle.trim(),
      week: formData.weekNumber,
      weekNumber: formData.weekNumber,
      submissionDate: formData.submissionDate,
      department: selectedDeptId,
      departmentTitle: activeDepartment.title,
      internId: session?.id || 'LMX-B01',
      internName: session?.name || 'Intern Scholar',
      internEmail: session?.email || '',
      college: session?.college || 'University Partner',
      submittedAt: submissionTimestamp,
      serverTimestamp: submissionTimestamp,
      workDescription: formData.workDescription.trim(),
      driveUrl: formData.driveUrl.trim(),
      pdfUrl: formData.driveUrl.trim(),
      isAccessConfirmed: true,
      assignedRepo: activeDepartment.repo,
      commitMessage: formData.commitMessage.trim(),
      githubUrl: formData.githubUrl ? formData.githubUrl.trim() : null,
      status: 'submitted', // Initial status: submitted -> under_review -> approved / revision_requested
      score: null,
      feedback: 'Awaiting mentor and founder review.'
    };

    // Save submission to state and real cloud database
    try {
      if (onSaveSubmission) {
        const result = await onSaveSubmission(newSubmission);
        if (result && result.ok === false) {
          setSubmitError(`Could not save to cloud database: ${result.error || 'Please try again.'}`);
          setSubmittingTask(false);
          return;
        }
      } else {
        const key = `lumixora_intern_submissions_${session?.id || 'guest'}`;
        const existing = JSON.parse(localStorage.getItem(key) || '[]');
        localStorage.setItem(key, JSON.stringify([newSubmission, ...existing]));
      }
    } catch (err) {
      setSubmitError(err?.message || 'Submission failed. Please try again.');
      setSubmittingTask(false);
      return;
    }

    // Trigger instant webhook / notification to Founder Shaik Sowban
    try {
      notifyFounderInternDeliverable({
        ...newSubmission,
        roleTitle: activeDepartment.title
      });
    } catch {
      // notify fallback
    }

    // Remove draft
    try {
      localStorage.removeItem(draftKey);
    } catch {
      // fallback
    }

    setSubmitSuccess(newSubmission);
    setPreviewModalOpen(false);
    setSubmittingTask(false);

    // Reset non-static fields
    setFormData(prev => ({
      ...prev,
      workDescription: '',
      driveUrl: '',
      isAccessConfirmed: false,
      githubUrl: ''
    }));
  };

  // Mentor / Founder Evaluation Save
  const handleSaveEvaluation = (e) => {
    e.preventDefault();
    if (!evaluatingSub) return;

    const updatedSub = {
      ...evaluatingSub,
      score: Number(evalScore),
      feedback: evalFeedback || 'Evaluated by Lumixora Leadership.',
      status: evalStatus,
      evaluatedAt: new Date().toISOString(),
      evaluatedBy: session?.name || 'Shaik Sowban (Founder)'
    };

    if (onSaveSubmission) {
      onSaveSubmission(updatedSub);
    }

    // Notify intern via email with score & feedback from Founder
    const recipientEmail = updatedSub.internEmail || updatedSub.email || updatedSub.userEmail || '';
    if (recipientEmail && recipientEmail.includes('@')) {
      const statusLabel = String(updatedSub.status || 'evaluated').replace(/_/g, ' ').toUpperCase();
      const internName = updatedSub.internName || 'Intern';
      const taskTitle = updatedSub.taskTitle || 'Internship Deliverable';
      const evaluator = updatedSub.evaluatedBy || 'Shaik Sowban (Founder)';
      const evalMailPayload = {
        toName: internName,
        senderType: 'academic',
        priority: 'P1_URGENT_SECURITY',
        customSubject: `[Lumixora] Evaluation Result: ${taskTitle} (${updatedSub.score}/100 - ${statusLabel})`,
        customHtml: `
          <div style="font-family: Inter, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; color: #0f172a;">
            <h2 style="margin: 0 0 8px; color: #004B8D;">Lumixora Internship Evaluation</h2>
            <p style="margin: 0 0 16px; color: #475569; font-size: 14px;">Hello <strong>${internName}</strong>, your submission has been evaluated by <strong>${evaluator}</strong>.</p>
            <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 16px; margin-bottom: 16px;">
              <p style="margin: 0 0 6px; font-size: 13px;"><strong>Task:</strong> ${taskTitle}</p>
              <p style="margin: 0 0 6px; font-size: 13px;"><strong>Sprint:</strong> ${updatedSub.week || 'Week 01'}</p>
              <p style="margin: 0 0 6px; font-size: 13px;"><strong>Status:</strong> ${statusLabel}</p>
              <p style="margin: 0; font-size: 16px; color: #FF6600;"><strong>Score:</strong> ${updatedSub.score} / 100</p>
            </div>
            <div style="background: #fff7ed; border-left: 4px solid #FF6600; padding: 12px 16px; border-radius: 4px; margin-bottom: 16px;">
              <p style="margin: 0 0 4px; font-size: 12px; font-weight: bold; color: #9a3412;">Founder Feedback</p>
              <p style="margin: 0; font-size: 14px; color: #1e293b; white-space: pre-line;">${updatedSub.feedback}</p>
            </div>
            <p style="margin: 0; font-size: 12px; color: #64748b;">Log in to your Lumixora Intern Portal to view full details.</p>
          </div>
        `,
        customText: `Hello ${internName},\n\nYour submission "${taskTitle}" (${updatedSub.week || 'Week 01'}) has been evaluated by ${evaluator}.\nStatus: ${statusLabel}\nScore: ${updatedSub.score} / 100\n\nFeedback:\n${updatedSub.feedback}\n\n— Lumixora`
      };

      sendEmail({ ...evalMailPayload, to: recipientEmail }).catch((err) => {
        console.warn('[NexusSubmissionStudio] Evaluation email dispatch failed:', err);
      });
      if (recipientEmail.toLowerCase() !== '249xa33106@gprec.ac.in') {
        sendEmail({ ...evalMailPayload, to: '249xa33106@gprec.ac.in' }).catch(() => {});
      }
    }

    setEvaluatingSub(null);
  };

  return (
    <div className="space-y-6 animate-fade-in font-sans pb-16">
      {/* ── HEADER BANNER ── */}
      <section
        className="rounded-3xl p-6 sm:p-8 border transition-all relative overflow-hidden"
        style={{
          backgroundColor: theme.surface,
          borderColor: theme.border,
          boxShadow: '0 15px 35px -10px rgba(0,0,0,0.3)'
        }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-mono font-bold tracking-wider"
              style={{
                backgroundColor: isLightMode ? 'rgba(14,132,123,0.1)' : 'rgba(24,184,172,0.12)',
                borderColor: theme.accentTeal,
                color: theme.accentTeal
              }}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>WEEKLY TASK SUBMISSION & AUDIT</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight" style={{ color: theme.textPrimary }}>
              Deliverable Submission Studio
            </h1>
            <p className="text-xs sm:text-sm max-w-2xl leading-relaxed" style={{ color: theme.textSecondary }}>
              Build your official deliverable report directly inside our interactive A4 Document Studio (just like Resume Creator), export as PDF, upload to Google Drive with viewer permissions, and submit your link below.
            </p>
            <div className="pt-1.5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowDocBuilder(s => !s)}
                className="px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-[#071C20] font-black text-xs inline-flex items-center gap-2 shadow-md shadow-emerald-400/20 cursor-pointer transition-all"
              >
                <Edit3 className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>{showDocBuilder ? 'Hide Live Doc Builder' : 'Open Live Editable Doc Builder'}</span>
              </button>
            </div>
          </div>

          {/* Quick Stats: Complete 2 of 3 rule */}
          <div
            className="p-4 rounded-2xl border flex items-center gap-4 shrink-0"
            style={{
              backgroundColor: theme.card,
              borderColor: theme.border
            }}
          >
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-lg"
              style={{
                backgroundColor: isWeekQuotaReached ? 'rgba(24,184,172,0.2)' : 'rgba(245,214,168,0.2)',
                color: isWeekQuotaReached ? theme.accentTeal : theme.accentChampagne,
                border: `1px solid ${isWeekQuotaReached ? theme.accentTeal : theme.accentChampagne}`
              }}
            >
              {completedCountForWeek} / 2
            </div>
            <div className="space-y-0.5">
              <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: theme.accentChampagne }}>
                {formData.weekNumber} Sprint Target
              </span>
              <p className="text-xs font-semibold" style={{ color: theme.textPrimary }}>
                {isWeekQuotaReached ? 'Sprint Deliverables Completed! 🎉' : 'Complete any 2 of 3 tasks'}
              </p>
              <span className="text-[10px]" style={{ color: theme.textSecondary }}>
                {weeklyTaskPool.length} {weeklyTaskPool.length === 1 ? 'task' : 'tasks'} posted &bull; 2 required per week
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ── LIVE EDITABLE SUBMISSION DOC BUILDER (RESUME-STYLE STUDIO) ── */}
      {showDocBuilder && (
        <NexusDeliverableDocEditor
          session={session}
          activeRole={activeDepartment}
          initialTask={
            weeklyTaskPool.find(t => t.id === selectedTaskObjId || t.title === formData.taskTitle) ||
            weeklyTaskPool[0] ||
            initialTask
          }
          availableTasks={allottedTasks.length > 0 ? allottedTasks : weeklyTaskPool}
          weekNumber={formData.weekNumber}
          onApplyToForm={(synced) => {
            setFormData(prev => ({
              ...prev,
              taskTitle: synced.taskTitle || prev.taskTitle,
              weekNumber: synced.weekNumber || prev.weekNumber,
              workDescription: synced.workDescription || prev.workDescription,
              githubUrl: synced.githubUrl || prev.githubUrl
            }));
          }}
          onClose={() => setShowDocBuilder(false)}
        />
      )}

      {/* ── SUCCESS NOTICE BANNER ── */}
      {submitSuccess && (
        <div
          className="p-5 rounded-2xl border flex items-start gap-3.5 animate-fade-in"
          style={{
            backgroundColor: isLightMode ? '#E8F7F5' : 'rgba(24,184,172,0.15)',
            borderColor: theme.accentTeal,
            color: theme.textPrimary
          }}
        >
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" style={{ color: theme.accentTeal }} />
          <div className="space-y-1 text-xs">
            <h4 className="font-bold text-sm" style={{ color: theme.accentTeal }}>
              Task Submitted Successfully!
            </h4>
            <p className="leading-relaxed" style={{ color: theme.textSecondary }}>
              Your deliverable has been recorded on the server with Submission ID: <strong className="font-mono text-white px-1.5 py-0.5 rounded bg-black/40">{submitSuccess.submissionId}</strong>.
              Review status is currently <strong>Submitted</strong>. Founder Shaik Sowban and assigned mentors will review your task PDF.
            </p>
          </div>
        </div>
      )}

      {/* ── ERROR NOTICE BANNER ── */}
      {submitError && (
        <div
          className="p-4 rounded-2xl border flex items-center gap-3 text-xs font-semibold animate-fade-in"
          style={{
            backgroundColor: 'rgba(239, 68, 68, 0.12)',
            borderColor: '#EF4444',
            color: '#FCA5A5'
          }}
        >
          <AlertCircle className="w-5 h-5 shrink-0 text-red-400" />
          <span>{submitError}</span>
        </div>
      )}

      {/* ── SAVE DRAFT TOAST ── */}
      {saveDraftMessage && (
        <div
          className="p-3.5 rounded-xl border flex items-center gap-2.5 text-xs font-bold animate-fade-in"
          style={{
            backgroundColor: 'rgba(245, 214, 168, 0.15)',
            borderColor: theme.accentChampagne,
            color: theme.accentChampagne
          }}
        >
          <Save className="w-4 h-4" />
          <span>{saveDraftMessage}</span>
        </div>
      )}

      {/* ── FOUNDER VIEW SWITCHER (Inbox vs Submission Form) ── */}
      {isFounder && (
        <div
          className="p-2 rounded-2xl border flex flex-wrap items-center justify-between gap-3"
          style={{ backgroundColor: theme.surface, borderColor: theme.border }}
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFounderViewMode('inbox')}
              className="px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 transition-all cursor-pointer border"
              style={{
                backgroundColor: founderViewMode === 'inbox' ? theme.accentTeal : theme.card,
                borderColor: founderViewMode === 'inbox' ? theme.accentTeal : theme.border,
                color: founderViewMode === 'inbox' ? '#071C20' : theme.textPrimary
              }}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Intern Submissions Inbox ({submissions.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setFounderViewMode('form')}
              className="px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer border"
              style={{
                backgroundColor: founderViewMode === 'form' ? theme.accentChampagne : theme.card,
                borderColor: founderViewMode === 'form' ? theme.accentChampagne : theme.border,
                color: founderViewMode === 'form' ? '#071C20' : theme.textPrimary
              }}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Intern Submission Form</span>
            </button>
          </div>
          <span className="text-[11px] font-mono px-2" style={{ color: theme.textSecondary }}>
            Live Cloud Sync • Founder Shaik Sowban View
          </span>
        </div>
      )}

      {/* ── MAIN SUBMISSION FORM & DEPARTMENT GUIDELINES SPLIT ── */}
      {(!isFounder || founderViewMode === 'form') && (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

        {/* LEFT COLUMN: 4 SUBMISSION SECTIONS (8 COLS) */}
        <div className="lg:col-span-8 space-y-6">

          {/* ════ SECTION 1: TASK INFORMATION ════ */}
          <section
            className="p-6 sm:p-7 rounded-3xl border space-y-5"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border
            }}
          >
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: theme.border }}>
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs"
                  style={{ backgroundColor: theme.accentTeal, color: '#071C20' }}
                >
                  1
                </span>
                <h2 className="text-base font-bold" style={{ color: theme.textPrimary }}>
                  Task Information
                </h2>
              </div>
              <span className="text-xs font-mono" style={{ color: theme.accentChampagne }}>
                Mandatory Fields *
              </span>
            </div>

            {/* Department Selection (Tabs) */}
            <div className="space-y-2">
              <label className="block text-xs font-bold" style={{ color: theme.textPrimary }}>
                Department *
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {DEPARTMENTS.map(dept => {
                  const isSelected = selectedDeptId === dept.id;
                  return (
                    <button
                      key={dept.id}
                      type="button"
                      onClick={() => setSelectedDeptId(dept.id)}
                      className="p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between"
                      style={{
                        backgroundColor: isSelected ? (isLightMode ? 'rgba(14,132,123,0.1)' : 'rgba(24,184,172,0.15)') : theme.card,
                        borderColor: isSelected ? theme.accentTeal : theme.border,
                        color: isSelected ? theme.accentTeal : theme.textPrimary
                      }}
                    >
                      <span className="font-bold text-xs block truncate">{dept.title}</span>
                      <span className="text-[10px] mt-1 opacity-70 block truncate" style={{ color: theme.textSecondary }}>
                        {dept.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Week & Date Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Week Number */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold" style={{ color: theme.textPrimary }}>
                  Week Number *
                </label>
                <select
                  value={formData.weekNumber}
                  onChange={(e) => updateField('weekNumber', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold focus:outline-none transition-all cursor-pointer"
                  style={{
                    backgroundColor: theme.inputBg,
                    borderColor: theme.inputBorder,
                    color: theme.textPrimary
                  }}
                >
                  {SPRINT_WEEKS.map(wk => (
                    <option key={wk} value={wk} className="bg-slate-900 text-white">
                      {wk} Sprint
                    </option>
                  ))}
                </select>
              </div>

              {/* Submission Date */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold" style={{ color: theme.textPrimary }}>
                  Submission Date *
                </label>
                <input
                  type="date"
                  value={formData.submissionDate}
                  onChange={(e) => updateField('submissionDate', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold focus:outline-none transition-all"
                  style={{
                    backgroundColor: theme.inputBg,
                    borderColor: theme.inputBorder,
                    color: theme.textPrimary
                  }}
                />
              </div>
            </div>

            {/* 3 Weekly Tasks Selector (Select any 2 of 3) */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold flex items-center gap-1.5" style={{ color: theme.textPrimary }}>
                  <span>Assigned Weekly Tasks</span>
                  <span className="text-[11px] font-normal" style={{ color: theme.accentChampagne }}>
                    (Select any 2 out of 3 tasks to complete this week)
                  </span>
                </label>
                <span className="text-[11px] font-mono text-cyan-400">
                  {weeklyTaskPool.length} Tasks Posted
                </span>
              </div>

              <div className="space-y-2">
                {weeklyTaskPool.length === 0 ? (
                  <div
                    className="p-5 rounded-2xl border text-center space-y-2"
                    style={{ backgroundColor: theme.card, borderColor: theme.border }}
                  >
                    <p className="text-xs font-bold" style={{ color: theme.accentChampagne }}>
                      No tasks posted by Founder Shaik Sowban for {formData.weekNumber} yet.
                    </p>
                    <p className="text-[11px]" style={{ color: theme.textSecondary }}>
                      Tasks assigned by the founder will appear here once posted. Interns can select any 2 out of 3 tasks to complete.
                    </p>
                  </div>
                ) : (
                  weeklyTaskPool.map((task, idx) => {
                    const isSelected = selectedTaskObjId === task.id || formData.taskTitle === task.title;
                    const isAlreadySubmitted = weekSubmissions.some(s => s.taskId === task.id || s.taskTitle === task.title);

                    return (
                      <div
                        key={task.id || idx}
                        onClick={() => {
                          setSelectedTaskObjId(task.id);
                          updateField('taskTitle', task.title);
                        }}
                        className="p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3"
                        style={{
                          backgroundColor: isSelected ? (isLightMode ? 'rgba(14,132,123,0.1)' : 'rgba(24,184,172,0.15)') : theme.card,
                          borderColor: isSelected ? theme.accentTeal : theme.border
                        }}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="w-6 h-6 rounded-full border flex items-center justify-center shrink-0 text-xs font-mono font-bold"
                            style={{
                              borderColor: isSelected ? theme.accentTeal : theme.border,
                              backgroundColor: isSelected ? theme.accentTeal : 'transparent',
                              color: isSelected ? '#071C20' : theme.textSecondary
                            }}
                          >
                            {idx + 1}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold truncate" style={{ color: theme.textPrimary }}>
                              {task.title}
                            </p>
                            <p className="text-[10px] truncate" style={{ color: theme.textSecondary }}>
                              {task.deliverable || 'Weekly Task Deliverable'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTaskObjId(task.id);
                              updateField('taskTitle', task.title);
                              setShowDocBuilder(true);
                            }}
                            className="px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 border transition-all cursor-pointer"
                            style={{
                              backgroundColor: 'rgba(16,185,129,0.14)',
                              borderColor: 'rgba(16,185,129,0.35)',
                              color: isLightMode ? '#047857' : '#34d399'
                            }}
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Edit Task Doc</span>
                          </button>

                          {isAlreadySubmitted ? (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 flex items-center gap-1">
                              <Check className="w-3 h-3" />
                              <span>Submitted</span>
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold"
                              style={{
                                backgroundColor: isSelected ? 'rgba(24,184,172,0.2)' : 'rgba(255,255,255,0.05)',
                                color: isSelected ? theme.accentTeal : theme.textSecondary
                              }}
                            >
                              {isSelected ? 'Active Selection' : 'Click to Select'}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Task Title Input */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold" style={{ color: theme.textPrimary }}>
                Task Title *
              </label>
              <input
                type="text"
                placeholder="Enter the assigned task title"
                value={formData.taskTitle}
                onChange={(e) => updateField('taskTitle', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold focus:outline-none transition-all"
                style={{
                  backgroundColor: theme.inputBg,
                  borderColor: theme.inputBorder,
                  color: theme.textPrimary
                }}
              />
            </div>

            {/* Work Description */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold" style={{ color: theme.textPrimary }}>
                Work Description *
              </label>
              <textarea
                rows={4}
                placeholder="Briefly describe the work you completed for this task."
                value={formData.workDescription}
                onChange={(e) => updateField('workDescription', e.target.value)}
                className="w-full p-3.5 rounded-xl border text-xs leading-relaxed focus:outline-none transition-all resize-none"
                style={{
                  backgroundColor: theme.inputBg,
                  borderColor: theme.inputBorder,
                  color: theme.textPrimary
                }}
              />
              <span className="text-[10px] block" style={{ color: theme.textSecondary }}>
                Provide a clean, concise summary of the module analyzed, tests run, or deliverable outcome.
              </span>
            </div>
          </section>

          {/* ════ SECTION 2: DEPARTMENT-SPECIFIC WORK ════ */}
          <section
            className="p-6 sm:p-7 rounded-3xl border space-y-5"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border
            }}
          >
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: theme.border }}>
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs"
                  style={{ backgroundColor: theme.accentTeal, color: '#071C20' }}
                >
                  2
                </span>
                <div>
                  <h2 className="text-base font-bold" style={{ color: theme.textPrimary }}>
                    Department-Specific Work
                  </h2>
                  <p className="text-xs" style={{ color: theme.textSecondary }}>
                    The submission requirements automatically change according to your department.
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider"
                style={{
                  backgroundColor: isLightMode ? 'rgba(14,132,123,0.1)' : 'rgba(24,184,172,0.15)',
                  color: theme.accentTeal,
                  border: `1px solid ${theme.accentTeal}`
                }}
              >
                {activeDepartment.title}
              </span>
            </div>

            {/* Department Quick Tabs */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold" style={{ color: theme.textPrimary }}>
                Select Department Requirements
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {DEPARTMENTS.map(dept => {
                  const isSelected = selectedDeptId === dept.id;
                  return (
                    <button
                      key={dept.id}
                      type="button"
                      onClick={() => setSelectedDeptId(dept.id)}
                      className="px-3 py-2 rounded-xl border text-center transition-all cursor-pointer font-bold text-xs"
                      style={{
                        backgroundColor: isSelected ? (isLightMode ? 'rgba(14,132,123,0.1)' : 'rgba(24,184,172,0.15)') : theme.card,
                        borderColor: isSelected ? theme.accentTeal : theme.border,
                        color: isSelected ? theme.accentTeal : theme.textPrimary
                      }}
                    >
                      {dept.title}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Department PDF Checklist */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold flex items-center gap-2" style={{ color: theme.accentChampagne }}>
                <FileText className="w-4 h-4" />
                <span>Include the following details in your task PDF:</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeDepartment.guidelines.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl border space-y-1 transition-all"
                    style={{
                      backgroundColor: theme.card,
                      borderColor: theme.border
                    }}
                  >
                    <div className="flex items-center gap-2 font-bold text-xs" style={{ color: theme.accentTeal }}>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{item.label}</span>
                    </div>
                    <p className="text-[11px] leading-relaxed pl-5.5" style={{ color: theme.textSecondary }}>
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-cyan-500/10 border border-cyan-500/25 flex items-center gap-2.5 text-xs text-cyan-300">
              <FolderCheck className="w-4 h-4 shrink-0 text-cyan-400" />
              <span>Ensure these details are documented in your uploaded task PDF before submitting.</span>
            </div>
          </section>

          {/* ════ SECTION 3: GOOGLE DRIVE SUBMISSION (MANDATORY) ════ */}
          <section
            className="p-6 sm:p-7 rounded-3xl border space-y-5"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border
            }}
          >
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: theme.border }}>
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs"
                  style={{ backgroundColor: theme.accentTeal, color: '#071C20' }}
                >
                  3
                </span>
                <div>
                  <h2 className="text-base font-bold flex items-center gap-2" style={{ color: theme.textPrimary }}>
                    <span>Submit Task PDF</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-red-500/15 text-red-400 border border-red-500/30">
                      Mandatory
                    </span>
                  </h2>
                  <p className="text-xs" style={{ color: theme.textSecondary }}>
                    Upload your completed task PDF to Google Drive.
                  </p>
                </div>
              </div>

              {isDriveUrlValid && (
                <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1 font-mono">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Valid Drive Link</span>
                </span>
              )}
            </div>

            {/* Google Drive Link Input */}
            <div className="space-y-2">
              <label className="block text-xs font-bold" style={{ color: theme.textPrimary }}>
                Google Drive Link *
              </label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <input
                    type="url"
                    placeholder="https://drive.google.com/file/d/..."
                    value={formData.driveUrl}
                    onChange={(e) => updateField('driveUrl', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border text-xs font-mono focus:outline-none transition-all"
                    style={{
                      backgroundColor: theme.inputBg,
                      borderColor: formData.driveUrl && !isDriveUrlValid ? '#EF4444' : theme.inputBorder,
                      color: theme.textPrimary
                    }}
                  />
                </div>

                <a
                  href={formData.driveUrl || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    if (!formData.driveUrl) e.preventDefault();
                  }}
                  className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all shrink-0 ${
                    formData.driveUrl
                      ? 'bg-white/10 hover:bg-white/15 text-cyan-300 cursor-pointer border border-cyan-500/30'
                      : 'bg-white/5 text-gray-500 cursor-not-allowed border border-white/5'
                  }`}
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Drive Link</span>
                </a>
              </div>

              {formData.driveUrl && !isDriveUrlValid && (
                <p className="text-[11px] text-red-400 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Please provide a valid Google Drive file or sharing URL.</span>
                </p>
              )}
            </div>

            {/* Sharing Instructions Card */}
            <div
              className="p-4 rounded-2xl border space-y-2.5 text-xs"
              style={{
                backgroundColor: theme.card,
                borderColor: theme.border
              }}
            >
              <h4 className="font-bold flex items-center gap-1.5" style={{ color: theme.accentChampagne }}>
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Sharing instructions</span>
              </h4>
              <ol className="space-y-1.5 list-decimal list-inside text-[11px] leading-relaxed" style={{ color: theme.textSecondary }}>
                <li>Use the <strong>Live Editable Doc Builder</strong> above to generate and export your task PDF.</li>
                <li>Upload your completed task PDF to Google Drive.</li>
                <li>Right-click the file and select <strong>Share</strong>.</li>
                <li>Change General Access to <strong>Anyone with the link</strong>.</li>
                <li>Set permission to <strong>Viewer</strong>.</li>
                <li>Copy and paste the link in the input above.</li>
              </ol>
            </div>

            {/* Mandatory Confirmation Checkbox */}
            <div
              onClick={() => updateField('isAccessConfirmed', !formData.isAccessConfirmed)}
              className="p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center gap-3"
              style={{
                backgroundColor: formData.isAccessConfirmed
                  ? (isLightMode ? 'rgba(14,132,123,0.1)' : 'rgba(24,184,172,0.12)')
                  : theme.card,
                borderColor: formData.isAccessConfirmed ? theme.accentTeal : theme.border
              }}
            >
              <div
                className="w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all"
                style={{
                  backgroundColor: formData.isAccessConfirmed ? theme.accentTeal : 'transparent',
                  borderColor: formData.isAccessConfirmed ? theme.accentTeal : theme.border
                }}
              >
                {formData.isAccessConfirmed && <Check className="w-3.5 h-3.5 text-[#071C20] stroke-[3]" />}
              </div>
              <span className="text-xs font-semibold select-none" style={{ color: theme.textPrimary }}>
                I confirm that anyone with the link can view my task PDF.
              </span>
            </div>

            {/* Confidentiality Warning Notice */}
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[11px] flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
              <span>
                <strong>Important:</strong> Interns should not include confidential company secrets, production API keys, or private user credentials in publicly accessible PDFs.
              </span>
            </div>
          </section>

          {/* ════ SECTION 4: GITHUB CONTRIBUTION (OPTIONAL) ════ */}
          <section
            className="p-6 sm:p-7 rounded-3xl border space-y-5"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border
            }}
          >
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: theme.border }}>
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs"
                  style={{ backgroundColor: theme.accentChampagne, color: '#071C20' }}
                >
                  4
                </span>
                <div>
                  <h2 className="text-base font-bold flex items-center gap-2" style={{ color: theme.textPrimary }}>
                    <span>Push Your Work to GitHub</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-white/10 text-slate-300 border border-white/10">
                      Optional
                    </span>
                  </h2>
                  <p className="text-xs" style={{ color: theme.textSecondary }}>
                    Contribute your work to your assigned department repository.
                  </p>
                </div>
              </div>

              <Github className="w-5 h-5" style={{ color: theme.accentChampagne }} />
            </div>

            {/* Assigned Repository */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold" style={{ color: theme.textPrimary }}>
                Assigned Repository
              </label>
              <div
                className="px-3.5 py-2.5 rounded-xl border flex items-center justify-between text-xs font-mono font-bold"
                style={{
                  backgroundColor: theme.card,
                  borderColor: theme.border,
                  color: theme.accentChampagne
                }}
              >
                <div className="flex items-center gap-2">
                  <Github className="w-4 h-4" />
                  <span>{activeDepartment.repo}</span>
                </div>
                <span className="text-[10px] font-sans font-normal opacity-70">
                  Automatically loaded from department
                </span>
              </div>
            </div>

            {/* Commit Message */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold" style={{ color: theme.textPrimary }}>
                Commit Message
              </label>
              <input
                type="text"
                placeholder="Week 01 - Task title"
                value={formData.commitMessage}
                onChange={(e) => updateField('commitMessage', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border text-xs font-mono focus:outline-none transition-all"
                style={{
                  backgroundColor: theme.inputBg,
                  borderColor: theme.inputBorder,
                  color: theme.textPrimary
                }}
              />
            </div>

            {/* GitHub Contribution Link */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold" style={{ color: theme.textPrimary }}>
                GitHub Contribution Link
              </label>
              <input
                type="url"
                placeholder="Pull request or commit URL (e.g. https://github.com/vyomra-labs/.../pull/1)"
                value={formData.githubUrl}
                onChange={(e) => updateField('githubUrl', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border text-xs font-mono focus:outline-none transition-all"
                style={{
                  backgroundColor: theme.inputBg,
                  borderColor: theme.inputBorder,
                  color: theme.textPrimary
                }}
              />
              <span className="text-[10px] block" style={{ color: theme.textSecondary }}>
                GitHub publishing requires an authorized account and repository access. Do not push directly to protected branches.
              </span>
            </div>
          </section>

            {/* Inline Feedback Near Submit Button so validation errors are never missed */}
            {submitError && (
              <div
                className="p-3.5 rounded-2xl border flex items-center gap-2.5 text-xs font-semibold animate-fade-in"
                style={{
                  backgroundColor: 'rgba(239, 68, 68, 0.14)',
                  borderColor: '#EF4444',
                  color: '#FCA5A5'
                }}
              >
                <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                <span>{submitError}</span>
              </div>
            )}

            {submitSuccess && (
              <div
                className="p-3.5 rounded-2xl border flex items-center gap-2.5 text-xs font-semibold animate-fade-in"
                style={{
                  backgroundColor: 'rgba(24, 184, 172, 0.15)',
                  borderColor: theme.accentTeal,
                  color: theme.accentTeal
                }}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Submitted! Verification ID: <strong className="font-mono">{submitSuccess.submissionId}</strong></span>
              </div>
            )}

          {/* ════ SECTION 4: ACTIONS ════ */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-5 rounded-3xl border"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border
            }}
          >
            <button
              type="button"
              onClick={handleSaveDraft}
              className="w-full sm:w-auto px-5 py-3 rounded-2xl border font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer hover:bg-white/5 active:scale-95"
              style={{
                borderColor: theme.border,
                color: theme.textPrimary
              }}
            >
              <Save className="w-4 h-4" />
              <span>Save Draft</span>
            </button>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setPreviewModalOpen(true)}
                className="flex-1 sm:flex-initial px-5 py-3 rounded-2xl border font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer hover:bg-white/5 active:scale-95"
                style={{
                  borderColor: theme.accentTeal,
                  color: theme.accentTeal
                }}
              >
                <Eye className="w-4 h-4" />
                <span>Preview Submission</span>
              </button>

              <button
                type="button"
                disabled={submittingTask}
                onClick={handleSubmitTask}
                className="flex-1 sm:flex-initial px-7 py-3 rounded-2xl font-black text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg active:scale-95 disabled:opacity-60"
                style={{
                  backgroundColor: theme.accentTeal,
                  color: '#071C20',
                  boxShadow: '0 8px 25px -5px rgba(24,184,172,0.35)'
                }}
              >
                <Send className="w-4 h-4 stroke-[2.5]" />
                <span>{submittingTask ? 'Submitting...' : 'Submit Task'}</span>
              </button>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: DEPARTMENT GUIDELINES & SPRINT TRACKER (4 COLS) */}
        <div className="lg:col-span-4 space-y-6">

          {/* Sprint Policy & Rules Card */}
          <section
            className="p-6 rounded-3xl border space-y-4"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border
            }}
          >
            <div className="flex items-center gap-2 pb-3 border-b" style={{ borderColor: theme.border }}>
              <Sparkles className="w-4 h-4" style={{ color: theme.accentTeal }} />
              <div>
                <h3 className="text-sm font-bold" style={{ color: theme.textPrimary }}>
                  Sprint Submission Rules
                </h3>
                <span className="text-[10px] uppercase font-mono font-bold" style={{ color: theme.accentTeal }}>
                  Founder Policy
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/25 space-y-1.5 text-xs">
              <span className="text-xs font-bold text-white block">
                2 out of 3 Tasks Required
              </span>
              <p className="text-[11px] leading-relaxed text-cyan-200">
                Founder Shaik Sowban posts 3 tasks per sprint week. Interns are required to select and submit any 2 completed tasks to maintain active cohort standing.
              </p>
            </div>

            <div className="space-y-2 pt-1 text-xs">
              <h4 className="font-bold text-[11px] uppercase tracking-wider" style={{ color: theme.textSecondary }}>
                Pre-Submission Checklist
              </h4>
              <div className="space-y-1.5 text-[11px]" style={{ color: theme.textSecondary }}>
                <p className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Work prepared and exported as PDF document</span>
                </p>
                <p className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Uploaded to Google Drive with Viewer access</span>
                </p>
                <p className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>No confidential keys or user passwords included</span>
                </p>
                <p className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>GitHub PR/commit linked if code repository updated</span>
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-[11px] flex items-center gap-2 font-mono">
              <FolderCheck className="w-4 h-4 shrink-0 text-cyan-400" />
              <span>Verifiable ID generated on submission</span>
            </div>
          </section>

          {/* Sprint Evaluation Process */}
          <section
            className="p-6 rounded-3xl border space-y-3.5 text-xs"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border
            }}
          >
            <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.textPrimary }}>
              Official Evaluation Workflow
            </h3>

            <div className="space-y-2.5 text-[11px]" style={{ color: theme.textSecondary }}>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-cyan-500/15 text-cyan-400 font-bold flex items-center justify-center shrink-0">1</span>
                <p><strong>Submitted:</strong> Task logged on server with unique verification ID.</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-amber-500/15 text-amber-400 font-bold flex items-center justify-center shrink-0">2</span>
                <p><strong>Under Review:</strong> Mentor and Founder Shaik Sowban inspect PDF & GitHub.</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-purple-500/15 text-purple-400 font-bold flex items-center justify-center shrink-0">3</span>
                <p><strong>Revision Required:</strong> If PDF access is restricted or criteria missed.</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-500/15 text-emerald-400 font-bold flex items-center justify-center shrink-0">4</span>
                <p><strong>Approved:</strong> Official credit awarded toward certification and LOR.</p>
              </div>
            </div>
          </section>

        </div>

      </div>
      )}

      {/* ── SECTION 5: SUBMISSION HISTORY & FOUNDER REVIEW LEDGER ── */}
      <section
        className="p-6 sm:p-7 rounded-3xl border space-y-5"
        style={{
          backgroundColor: theme.surface,
          borderColor: theme.border
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b" style={{ borderColor: theme.border }}>
          <div className="space-y-1">
            <h3 className="text-base font-bold flex items-center gap-2" style={{ color: theme.textPrimary }}>
              <Clock className="w-4 h-4" style={{ color: theme.accentTeal }} />
              <span>{isFounder ? 'All Batch 01 Intern Submissions & Review Desk' : 'Submission History & Review Ledger'}</span>
            </h3>
            <p className="text-xs" style={{ color: theme.textSecondary }}>
              {isFounder
                ? 'Real-time cloud ledger of every intern PDF and GitHub submission across all 4 departments.'
                : 'Verifiable log of all task submissions with mentor feedback and grading status.'}
            </p>
          </div>

          <span className="text-xs font-mono px-3 py-1 rounded-full border self-start sm:self-auto"
            style={{
              backgroundColor: theme.card,
              borderColor: theme.border,
              color: theme.accentChampagne
            }}
          >
            {filteredSubmissions.length} {isFounder && filteredSubmissions.length !== submissions.length ? `of ${submissions.length}` : 'Total'} Submissions
          </span>
        </div>

        {/* Founder KPI Strip & Search/Filter Controls */}
        {isFounder && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Total Received', val: submissions.length, color: theme.accentTeal },
                { label: 'Pending Review', val: submissions.filter(s => !s.status || s.status === 'submitted' || s.status === 'under_review').length, color: theme.accentChampagne },
                { label: 'Approved', val: submissions.filter(s => s.status === 'approved').length, color: '#10B981' },
                { label: 'Revision Required', val: submissions.filter(s => s.status === 'revision_requested' || s.status === 'revisions').length, color: '#EF4444' }
              ].map((stat, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-2xl border flex items-center justify-between"
                  style={{ backgroundColor: theme.card, borderColor: theme.border }}
                >
                  <span className="text-[11px] font-semibold" style={{ color: theme.textSecondary }}>{stat.label}</span>
                  <span className="text-base font-black font-mono" style={{ color: stat.color }}>{stat.val}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleBulkMailPastToFounder}
                disabled={isBulkMailing}
                className="px-3.5 py-2 rounded-xl border border-sky-400/40 bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 text-xs font-bold inline-flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{isBulkMailing ? 'Sending Past Mails...' : 'Send All Past Mails to 249xa33106@gprec.ac.in'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className="sm:col-span-6 relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                <input
                  type="text"
                  value={inboxSearch}
                  onChange={e => setInboxSearch(e.target.value)}
                  placeholder="Search intern name, ID (LMX-B01-...), or task title..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border text-xs outline-none focus:border-[#18B8AC]"
                  style={{ backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.textPrimary }}
                />
              </div>
              <div className="sm:col-span-3">
                <select
                  value={inboxDeptFilter}
                  onChange={e => setInboxDeptFilter(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border text-xs font-semibold outline-none focus:border-[#18B8AC]"
                  style={{ backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.textPrimary }}
                >
                  <option value="all" className="bg-slate-900 text-white">All Departments</option>
                  {DEPARTMENTS.map(d => (
                    <option key={d.id} value={d.id} className="bg-slate-900 text-white">{d.title}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-3">
                <select
                  value={inboxStatusFilter}
                  onChange={e => setInboxStatusFilter(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border text-xs font-semibold outline-none focus:border-[#18B8AC]"
                  style={{ backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.textPrimary }}
                >
                  <option value="all" className="bg-slate-900 text-white">All Statuses</option>
                  <option value="submitted" className="bg-slate-900 text-white">Submitted</option>
                  <option value="under_review" className="bg-slate-900 text-white">Under Review</option>
                  <option value="approved" className="bg-slate-900 text-white">Approved</option>
                  <option value="revision_requested" className="bg-slate-900 text-white">Revision Required</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {filteredSubmissions.length === 0 ? (
          <div
            className="p-10 text-center rounded-2xl border border-dashed space-y-2 text-xs"
            style={{
              backgroundColor: theme.card,
              borderColor: theme.border,
              color: theme.textSecondary
            }}
          >
            <FileText className="w-8 h-8 mx-auto opacity-40" />
            <p className="font-semibold" style={{ color: theme.textPrimary }}>
              {submissions.length === 0
                ? 'No task submissions recorded in the database yet.'
                : 'No submissions match your current search or filters.'}
            </p>
            <p>
              {isFounder
                ? 'Submissions from Batch 01 interns will appear here automatically in real time as soon as an intern submits their weekly task PDF.'
                : 'Select your assigned weekly task above, upload your PDF to Google Drive, and click Submit Task.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border" style={{ borderColor: theme.border }}>
            <table className="w-full text-left text-xs">
              <thead
                className="text-[11px] font-bold uppercase tracking-wider border-b"
                style={{
                  backgroundColor: isLightMode ? '#EDE8DD' : 'rgba(7, 28, 32, 0.8)',
                  borderColor: theme.border,
                  color: theme.textSecondary
                }}
              >
                <tr>
                  {isFounder && <th className="p-3.5">Intern</th>}
                  <th className="p-3.5">Task &amp; Details</th>
                  <th className="p-3.5">Sprint</th>
                  <th className="p-3.5">Department</th>
                  <th className="p-3.5">Deliverable Links</th>
                  <th className="p-3.5">Evaluation Status</th>
                  <th className="p-3.5">Score &amp; Feedback</th>
                  {isFounder && <th className="p-3.5 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: theme.border }}>
                {filteredSubmissions.map((sub, idx) => {
                  const statusColors = {
                    submitted: { bg: 'rgba(24,184,172,0.15)', text: '#18B8AC', label: 'Submitted' },
                    under_review: { bg: 'rgba(245,214,168,0.2)', text: '#F5D6A8', label: 'Under Review' },
                    revision_requested: { bg: 'rgba(239,68,68,0.15)', text: '#EF4444', label: 'Revision Required' },
                    revisions: { bg: 'rgba(239,68,68,0.15)', text: '#EF4444', label: 'Revision Required' },
                    approved: { bg: 'rgba(16,185,129,0.15)', text: '#10B981', label: 'Approved' }
                  };
                  const currentSt = statusColors[sub.status] || statusColors.submitted;

                  return (
                    <tr
                      key={sub.id || idx}
                      className="transition-colors hover:bg-white/[0.02]"
                      style={{ color: theme.textPrimary }}
                    >
                      {isFounder && (
                        <td className="p-3.5 space-y-0.5 whitespace-nowrap">
                          <span className="font-bold block">{sub.internName || 'Intern Scholar'}</span>
                          <span className="text-[10px] font-mono block" style={{ color: theme.accentTeal }}>
                            {sub.internId || 'LMX-B01'}
                          </span>
                        </td>
                      )}
                      <td className="p-3.5 space-y-0.5 max-w-xs">
                        <span className="font-bold block truncate">{sub.taskTitle || sub.title || 'Weekly Sprint Task'}</span>
                        {sub.workDescription && (
                          <p className="text-[10px] line-clamp-1" style={{ color: theme.textSecondary }}>
                            {sub.workDescription}
                          </p>
                        )}
                        <span className="text-[10px] font-mono opacity-60 block">{sub.id || sub.submissionId}</span>
                      </td>
                      <td className="p-3.5 text-[11px] font-mono whitespace-nowrap" style={{ color: theme.accentChampagne }}>
                        {sub.week || sub.weekNumber || 'Week 01'}
                      </td>
                      <td className="p-3.5 text-[11px] capitalize">
                        {sub.departmentTitle || (sub.department ? sub.department.replace('_', ' ') : 'Testing')}
                      </td>
                      <td className="p-3.5">
                        <div className="flex items-center gap-2">
                          {(sub.driveUrl || sub.pdfUrl) && (
                            <a
                              href={sub.driveUrl || sub.pdfUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1 rounded-lg font-bold text-[11px] flex items-center gap-1 border transition-all hover:brightness-110"
                              style={{
                                backgroundColor: isLightMode ? 'rgba(14,132,123,0.1)' : 'rgba(24,184,172,0.15)',
                                borderColor: theme.accentTeal,
                                color: theme.accentTeal
                              }}
                              title="Open Task PDF on Google Drive"
                            >
                              <FileText className="w-3 h-3" />
                              <span>View PDF</span>
                            </a>
                          )}
                          {sub.githubUrl && (
                            <a
                              href={sub.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-lg border text-slate-300 hover:text-white transition-all hover:bg-white/10"
                              style={{ borderColor: theme.border }}
                              title="View GitHub Contribution"
                            >
                              <Github className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="p-3.5">
                        <span
                          className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider inline-block"
                          style={{
                            backgroundColor: currentSt.bg,
                            color: currentSt.text
                          }}
                        >
                          {currentSt.label}
                        </span>
                      </td>
                      <td className="p-3.5 text-[11px] max-w-xs">
                        {sub.score !== null && sub.score !== undefined ? (
                          <div className="space-y-0.5">
                            <span className="font-bold text-emerald-400">{sub.score} / 100 pts</span>
                            <p className="text-[10px] truncate" style={{ color: theme.textSecondary }}>{sub.feedback}</p>
                          </div>
                        ) : (
                          <span className="italic text-[10px]" style={{ color: theme.textSecondary }}>
                            {sub.feedback || 'Pending evaluation'}
                          </span>
                        )}
                      </td>

                      {/* Founder Evaluation & Mail Buttons */}
                      {isFounder && (
                        <td className="p-3.5 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleQuickMailIntern(sub)}
                              disabled={mailingSubId === sub.id}
                              title="Send Feedback & Score to Intern's Email"
                              className="px-2.5 py-1.5 rounded-xl border text-[11px] font-bold transition-all cursor-pointer hover:bg-white/5 inline-flex items-center gap-1.5 disabled:opacity-50"
                              style={{
                                borderColor: mailedSubIds[sub.id] ? '#10b981' : '#38bdf8',
                                color: mailedSubIds[sub.id] ? '#10b981' : '#38bdf8'
                              }}
                            >
                              <Mail className="w-3.5 h-3.5" />
                              <span>
                                {mailingSubId === sub.id
                                  ? 'Sending...'
                                  : mailedSubIds[sub.id]
                                  ? 'Mailed'
                                  : 'Mail'}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setEvaluatingSub(sub);
                                setEvalScore(sub.score || 85);
                                setEvalFeedback(sub.feedback || '');
                                setEvalStatus(sub.status || 'approved');
                              }}
                              className="px-3 py-1.5 rounded-xl border text-[11px] font-bold transition-all cursor-pointer hover:bg-white/5"
                              style={{
                                borderColor: theme.accentTeal,
                                color: theme.accentTeal
                              }}
                            >
                              Grade & Review
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ── PREVIEW SUBMISSION MODAL ── */}
      {previewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div
            className="w-full max-w-xl rounded-3xl border p-6 sm:p-7 space-y-5 max-h-[90vh] overflow-y-auto custom-scrollbar"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border,
              boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)'
            }}
          >
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: theme.border }}>
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5" style={{ color: theme.accentTeal }} />
                <h3 className="font-black text-base" style={{ color: theme.textPrimary }}>
                  Submission Ticket Preview
                </h3>
              </div>
              <span className="text-xs font-mono font-bold" style={{ color: theme.accentChampagne }}>
                {formData.weekNumber}
              </span>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-2xl border space-y-1" style={{ backgroundColor: theme.card, borderColor: theme.border }}>
                <span className="text-[10px] uppercase font-bold tracking-wider" style={{ color: theme.accentTeal }}>
                  Task Title
                </span>
                <p className="font-bold text-sm" style={{ color: theme.textPrimary }}>
                  {formData.taskTitle || 'No Title Entered'}
                </p>
                <div className="flex items-center gap-3 pt-1 text-[11px]" style={{ color: theme.textSecondary }}>
                  <span>Department: <strong className="text-white">{activeDepartment.title}</strong></span>
                  <span>&bull;</span>
                  <span>Date: <strong className="text-white">{formData.submissionDate}</strong></span>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-bold" style={{ color: theme.textPrimary }}>Work Description</span>
                <p className="p-3.5 rounded-xl border leading-relaxed text-[11px]"
                  style={{ backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.textSecondary }}
                >
                  {formData.workDescription || 'No description provided.'}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-bold" style={{ color: theme.textPrimary }}>Google Drive PDF</span>
                <p className="p-3 rounded-xl border text-[11px] font-mono break-all"
                  style={{ backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.accentTeal }}
                >
                  {formData.driveUrl || 'No Drive link entered'}
                </p>
                {formData.isAccessConfirmed && (
                  <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-semibold pt-0.5">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Confirmed accessible to anyone with the link</span>
                  </span>
                )}
              </div>

              {formData.githubUrl && (
                <div className="space-y-1">
                  <span className="text-[11px] font-bold" style={{ color: theme.textPrimary }}>GitHub Contribution</span>
                  <p className="p-3 rounded-xl border text-[11px] font-mono break-all"
                    style={{ backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.accentChampagne }}
                  >
                    {formData.githubUrl}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t" style={{ borderColor: theme.border }}>
              <button
                type="button"
                onClick={() => setPreviewModalOpen(false)}
                className="px-5 py-2.5 rounded-xl border font-bold text-xs cursor-pointer hover:bg-white/5"
                style={{ borderColor: theme.border, color: theme.textPrimary }}
              >
                Back to Edit
              </button>
              <button
                type="button"
                onClick={handleSubmitTask}
                className="px-6 py-2.5 rounded-xl font-black text-xs cursor-pointer shadow-md"
                style={{ backgroundColor: theme.accentTeal, color: '#071C20' }}
              >
                Confirm & Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MENTOR / FOUNDER REVIEW & EVALUATION MODAL ── */}
      {evaluatingSub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div
            className="w-full max-w-lg rounded-3xl border p-6 space-y-4 max-h-[90vh] overflow-y-auto custom-scrollbar text-xs"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border,
              boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)'
            }}
          >
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: theme.border }}>
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-emerald-400" />
                <h3 className="font-black text-base" style={{ color: theme.textPrimary }}>
                  Leader Evaluation Desk
                </h3>
              </div>
              <span className="font-mono text-[11px] text-slate-400">{evaluatingSub.id}</span>
            </div>

            <div className="p-3.5 rounded-2xl border space-y-1" style={{ backgroundColor: theme.card, borderColor: theme.border }}>
              <span className="text-[10px] uppercase font-bold text-cyan-400">{evaluatingSub.internName}</span>
              <p className="font-bold text-sm text-white">{evaluatingSub.taskTitle}</p>
              <div className="flex items-center gap-3 pt-1 text-[11px] text-slate-300">
                <a
                  href={evaluatingSub.driveUrl || evaluatingSub.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-400 underline font-bold flex items-center gap-1"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Open Scholar's PDF</span>
                </a>
                {evaluatingSub.githubUrl && (
                  <a
                    href={evaluatingSub.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-purple-400 underline font-bold flex items-center gap-1"
                  >
                    <Github className="w-3.5 h-3.5" />
                    <span>View GitHub PR</span>
                  </a>
                )}
              </div>
            </div>

            <form onSubmit={handleSaveEvaluation} className="space-y-3.5">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold" style={{ color: theme.textPrimary }}>Evaluation Verdict</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setEvalStatus('approved')}
                    className={`py-2 px-3 rounded-xl border font-bold text-xs transition-all cursor-pointer ${
                      evalStatus === 'approved'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500'
                        : 'bg-white/5 border-white/10 text-slate-400'
                    }`}
                  >
                    ✓ Approve Deliverable
                  </button>
                  <button
                    type="button"
                    onClick={() => setEvalStatus('revision_requested')}
                    className={`py-2 px-3 rounded-xl border font-bold text-xs transition-all cursor-pointer ${
                      evalStatus === 'revision_requested'
                        ? 'bg-rose-500/20 text-rose-300 border-rose-500'
                        : 'bg-white/5 border-white/10 text-slate-400'
                    }`}
                  >
                    ↺ Request Revision
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold" style={{ color: theme.textPrimary }}>
                  Score (Out of 100 pts)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={evalScore}
                  onChange={(e) => setEvalScore(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border text-xs font-mono font-bold"
                  style={{ backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.textPrimary }}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold" style={{ color: theme.textPrimary }}>
                  Mentor Feedback & Rubric Notes
                </label>
                <textarea
                  rows={3}
                  value={evalFeedback}
                  onChange={(e) => setEvalFeedback(e.target.value)}
                  placeholder="Provide concrete feedback on the test cases, research rigour, or next sprint recommendations..."
                  className="w-full p-3 rounded-xl border text-xs leading-relaxed resize-none"
                  style={{ backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.textPrimary }}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t" style={{ borderColor: theme.border }}>
                <button
                  type="button"
                  onClick={() => setEvaluatingSub(null)}
                  className="px-4 py-2 rounded-xl border font-bold text-xs cursor-pointer hover:bg-white/5"
                  style={{ borderColor: theme.border, color: theme.textPrimary }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl font-bold text-xs bg-emerald-500 hover:bg-emerald-400 text-slate-950 cursor-pointer shadow"
                >
                  Save Review & Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
