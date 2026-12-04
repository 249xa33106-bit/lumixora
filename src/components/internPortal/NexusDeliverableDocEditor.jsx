import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  FileText, Download, Printer, Plus, Trash2, Sparkles,
  ZoomIn, ZoomOut, RotateCcw, Save, Upload, Palette, Link2,
  CheckCircle2, ArrowRight, X, Image as ImageIcon, Edit3, Layout, Type, Eraser
} from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { buildDeliverableDocxBytes } from '../../utils/exportDeliverableDocx';

const ACCENT_PRESETS = [
  { id: 'teal', name: 'Lumixora Teal', hex: '#0E847B', dark: '#071C20', lightBg: '#F0FDFA' },
  { id: 'navy', name: 'Obsidian Navy', hex: '#1E293B', dark: '#0F172A', lightBg: '#F8FAFC' },
  { id: 'cobalt', name: 'Cobalt Tech', hex: '#1D4ED8', dark: '#172554', lightBg: '#EFF6FF' },
  { id: 'indigo', name: 'Royal Indigo', hex: '#6D28D9', dark: '#3B0764', lightBg: '#F5F3FF' },
  { id: 'amber', name: 'Founder Gold', hex: '#B45309', dark: '#451A03', lightBg: '#FFFBEB' }
];

const FONT_PRESETS = [
  { id: 'sans', label: 'Modern Sans', family: "'Inter', 'Segoe UI', Arial, sans-serif" },
  { id: 'serif', label: 'Editorial Serif', family: "'Georgia', 'Times New Roman', serif" },
  { id: 'mono', label: 'Tech Mono', family: "'Consolas', 'Courier New', monospace" }
];

const TRACK_STARTERS = {
  software_testing: {
    trackLabel: 'Software Testing & QA',
    toolsUsed: 'Playwright, Chrome DevTools, Postman, Lighthouse, Jira',
    scopeCovered: 'Authentication Flows, Intern Portal, Placement Modules & Mobile Breakpoints (375px–1440px)',
    problemStatement: 'Execute comprehensive QA validation across target Lumixora production flows, verify boundary conditions, and document reproducible defects categorized by S1–S4 severity.',
    executiveSummary: 'Completed end-to-end positive, negative, and responsive viewport testing across desktop and mobile devices. Logged edge-case findings with reproduction steps and verified fix behavior.',
    executionSteps: '1. Mapped functional requirements and edge-case boundaries.\n2. Executed manual + automated Playwright/Postman assertions.\n3. Documented reproducible S1–S4 findings with annotated visual evidence.',
    blockersNotes: 'Documented responsive overflow edge cases on narrow mobile viewports (375px) and token-expiry edge states.',
    ledgerRows: [
      { id: 'r1', item: 'Auth Login & Role Routing Flow', expected: 'Valid session tokens route cleanly without console errors', observed: 'Passed across Chrome & Edge; token persists on reload', status: 'Pass' },
      { id: 'r2', item: 'Boundary & Empty Form Validation', expected: 'Empty or malformed URLs blocked with inline warnings', observed: 'Inline validation alerts triggered correctly', status: 'Pass' },
      { id: 'r3', item: 'Mobile Breakpoint Audit (375px)', expected: 'Zero horizontal scrollbars or overlapping action pills', observed: 'Verified clean flex wrapping across primary cards', status: 'Pass' }
    ],
    keyFindings: [
      'Verified core authentication boundaries, invalid URL guards, and local/cloud synchronization paths with zero console errors.',
      'Confirmed responsive grid adaptation cleanly across 375px mobile, 768px tablet, and 1440px desktop viewports.'
    ]
  },
  research: {
    trackLabel: 'Research & Architecture',
    toolsUsed: 'System Design RFCs, PostgreSQL, Firestore, Latency Benchmarks',
    scopeCovered: 'Data Models, API Latency Benchmarks, Security Isolation & Edge Deployment Architecture',
    problemStatement: 'Evaluate technical feasibility, scalability bottlenecks, and architectural trade-offs for Lumixora platform subsystems.',
    executiveSummary: 'Synthesized comparative benchmarks and designed a normalized system architecture detailing data flow contracts, cost trade-offs, and phased rollout steps.',
    executionSteps: '1. Reviewed existing codebase schemas and telemetry constraints.\n2. Benchmarked latency, cold-start overhead, and query complexity.\n3. Drafted actionable engineering RFC roadmap.',
    blockersNotes: 'Evaluated read/write throughput quotas and edge caching invalidation strategies.',
    ledgerRows: [
      { id: 'r1', item: 'Schema & Index Design Audit', expected: 'O(log N) indexed queries with zero full-table scans', observed: 'Composite keys verified on target collections', status: 'Complete' },
      { id: 'r2', item: 'Edge Latency Benchmark', expected: 'P95 API latency under 150ms across regions', observed: 'Measured ~82ms median response on edge worker', status: 'Complete' },
      { id: 'r3', item: 'Security & Isolation Review', expected: 'Strict tenant & role isolation rules enforced', observed: 'Verified role claims & origin checks', status: 'Pass' }
    ],
    keyFindings: [
      'Composite indexing eliminates full-collection scans and keeps median read latency below 90ms at edge.',
      'Recommended strict hostname isolation and schema versioning for zero-downtime migrations.'
    ]
  },
  marketing: {
    trackLabel: 'Marketing & Growth Strategy',
    toolsUsed: 'LinkedIn Analytics, Campus Outreach CRM, Canva, Google Analytics',
    scopeCovered: 'Engineering Student Cohort Activation, Peer Channels & Referral Funnel Metrics',
    problemStatement: 'Design and execute high-conversion campus outreach and digital campaigns driving verified student onboarding onto Lumixora.',
    executiveSummary: 'Launched targeted campus peer loops and technical LinkedIn posts, tracking clicks, signups, and direct student feedback to refine messaging.',
    executionSteps: '1. Defined engineering cohort persona and value hooks.\n2. Distributed campaign assets across WhatsApp study groups & LinkedIn.\n3. Logged signup conversion funnel metrics & student objections.',
    blockersNotes: 'Identified need for 30-second video walkthroughs to convert first-time visitors faster.',
    ledgerRows: [
      { id: 'r1', item: 'Campus Peer Outreach Messages', expected: 'Reach 150+ target B.Tech students across 3 branches', observed: 'Reached 210 students via verified branch groups', status: 'Complete' },
      { id: 'r2', item: 'LinkedIn Technical Post & Funnel', expected: 'Track link clicks and profile engagement', observed: 'Generated 1,450+ impressions and 42 portal clicks', status: 'Complete' },
      { id: 'r3', item: 'Student Feedback Collection', expected: 'Collect minimum 10 qualitative user insights', observed: 'Compiled 14 student responses & feature requests', status: 'Pass' }
    ],
    keyFindings: [
      'Direct peer walkthroughs converted 3.2x better than broadcast links in WhatsApp engineering groups.',
      'Recommended featuring short 30-second Placement & Lab demo clips in Week 02 outreach.'
    ]
  },
  content_creation: {
    trackLabel: 'Content Creation & Visual Media',
    toolsUsed: 'Figma, Canva, Markdown Docs, Screen Studio / OBS',
    scopeCovered: 'Concept Explainers, Technical Infographics & Student Onboarding Walkthroughs',
    problemStatement: 'Create clear, visually engaging, syllabus-aligned engineering explainer assets and walkthrough documentation for Lumixora learners.',
    executiveSummary: 'Produced structured concept storyboards, clean visual infographics, and step-by-step onboarding guides verified for typography contrast and beginner clarity.',
    executionSteps: '1. Structured hook, core concept intuition, and real-world code example.\n2. Designed high-resolution dark/light consistent visual slides.\n3. Reviewed readability across mobile and desktop screens.',
    blockersNotes: 'Adjusted diagram font sizing (>16px) so mobile viewers read labels without zooming.',
    ledgerRows: [
      { id: 'r1', item: 'Storyboard & Explainer Script', expected: 'Concise 3-part narrative aligned with B.Tech syllabus', observed: 'Completed full scene-by-scene script & hooks', status: 'Complete' },
      { id: 'r2', item: 'Visual Infographic & Asset Pack', expected: 'Crisp high-contrast vector / PNG diagrams', observed: 'Exported 4 high-resolution visual plates', status: 'Complete' },
      { id: 'r3', item: 'Peer Readability QA Check', expected: 'Zero typo or contrast defects on mobile viewports', observed: 'Approved cleanly on 375px & desktop viewports', status: 'Pass' }
    ],
    keyFindings: [
      'Structured 3-step visual breakdown improved peer comprehension scores in cohort feedback checks.',
      'Maintained >=16px diagram typography and dark/light brand token consistency across all slides.'
    ]
  }
};

function deriveTaskTailoredFields(task, starter, fallbackWeek, blank = false) {
  const defaultHeaders = ['Module / Focus Area', 'Expected Criteria', 'Observed Output & Evidence', 'Status'];

  if (!task || !task.title) {
    return {
      sprintWeek: fallbackWeek || 'Week 01',
      missionTitle: blank ? '[Enter Assigned Mission / Task Title]' : 'Weekly Sprint Deliverable Report',
      deliverablesExpected: 'Verified Deliverable PDF Report (Google Drive Viewer Link)',
      scopeCovered: blank ? '[List portals, pages, modules, or campaigns covered]' : starter.scopeCovered,
      toolsUsed: blank ? '[List frameworks, dev/QA/design/analytics tools used]' : starter.toolsUsed,
      problemStatement: blank ? '[State mission objective and expected deliverables in 2–4 sentences]' : starter.problemStatement,
      executiveSummary: blank ? '[Summarize the concrete work you built, tested, researched, or produced in this sprint]' : starter.executiveSummary,
      executionSteps: blank ? '1. [Step one executed...]\n2. [Step two executed...]\n3. [Verification & documentation completed...]' : starter.executionSteps,
      blockersNotes: blank ? '[Note any bugs, edge cases, constraints, or user feedback observed]' : starter.blockersNotes,
      section3Title: 'Verification Matrix & Observed Results',
      tableHeaders: defaultHeaders,
      ledgerRows: blank
        ? [
            { id: 'b1', item: '[Deliverable / Test Case 01]', expected: '[Target / Expected Outcome]', observed: '[Observed Result / Metric]', status: 'Pass' },
            { id: 'b2', item: '[Deliverable / Test Case 02]', expected: '[Target / Expected Outcome]', observed: '[Observed Result / Metric]', status: 'Complete' }
          ]
        : starter.ledgerRows.map(r => ({ ...r })),
      keyFindings: blank
        ? ['[Key finding or verifiable insight #1]', '[Actionable recommendation or takeaway #2]']
        : [...starter.keyFindings]
    };
  }

  const taskTitle = String(task.title).trim();
  const sprintWeek = task.week || task.sprint || fallbackWeek || 'Week 01';
  const rawDeliv = String(
    task.deliverables || task.submissionRequirements || task.deliverable || 'Verified Deliverable PDF Report (Google Drive Link)'
  )
    .replace(/\.([A-Z])/g, '. $1')
    .replace(/\s{2,}/g, ' ')
    .trim();
  const uniqueDelivSentences = Array.from(new Set(rawDeliv.split(/\.\s+/).map(s => s.replace(/\.$/, '').trim()).filter(Boolean)));
  const deliverables = uniqueDelivSentences.join('. ') + (rawDeliv.endsWith('.') ? '.' : '');
  const desc = String(task.description || task.tagline || `Complete deliverables for ${taskTitle}.`).trim();
  const corpus = `${taskTitle} ${desc} ${deliverables}`.toLowerCase();

  const rawSkills = Array.isArray(task.skills)
    ? task.skills.map(s => String(s).trim()).filter(Boolean)
    : String(task.skills || '').split(',').map(s => s.trim()).filter(Boolean);

  const isUxAudit = /ui\/ux|product experience|ux audit|usability|accessibility|navigation|responsiveness|improvement|redesign/i.test(corpus);
  const isResearch = !isUxAudit && /research|architecture|rfc|benchmark|latency|schema|database|system design|competitor/i.test(corpus);
  const isGrowth = !isUxAudit && /marketing|outreach|linkedin|campus|campaign|funnel|conversion|content|video|infographic|storyboard/i.test(corpus);

  let inferredTools = starter.toolsUsed;
  if (rawSkills.length > 0) {
    inferredTools = rawSkills.join(', ');
  } else if (isUxAudit) {
    inferredTools = 'UI/UX Heuristic Audit, Chrome DevTools, Responsive Breakpoints (375px–1440px), WCAG Contrast Check, Navigation Flow Audit';
  } else if (isResearch) {
    inferredTools = 'System Architecture RFC, Comparative Benchmarks, Schema Audit, Telemetry Analysis';
  } else if (isGrowth) {
    inferredTools = 'LinkedIn Analytics, Campus Outreach CRM, Figma / Canva, Conversion Tracking';
  }

  const clauses = desc
    .replace(/\r?\n/g, '. ')
    .split(/(?<=[.;])\s+/)
    .map(c => c.replace(/^[0-9]+[.)]\s*/, '').trim())
    .filter(c => c.length > 10);

  let scopeCovered = task.tagline ? `${taskTitle} — ${task.tagline}` : `End-to-end scope covering ${taskTitle}`;
  let executiveSummary = `Executed "${taskTitle}" for ${sprintWeek} (${task.estimatedHours || '8–10 hours'} sprint scope) and compiled all required outputs: ${deliverables}.`;
  let executionSteps = '';
  let blockersNotes = `Validated all submission criteria ahead of sprint deadline (${task.dueDate || 'Week End'}) with annotated visual evidence.`;
  let section3Title = 'Verification Matrix & Observed Results';
  let tableHeaders = defaultHeaders;
  let ledgerRows = [];
  let keyFindings = [];

  if (isUxAudit) {
    scopeCovered = 'Overall UI/UX Polish, Navigation Architecture, Mobile/Desktop Responsiveness, Accessibility & Core User Flows';
    executiveSummary = blank
      ? `[Summarize the 5 UX/product improvements you identified for "${taskTitle}", covering problem, proposed solution, and student benefit.]`
      : `Conducted a structured end-to-end product experience audit across Lumixora portals evaluating UI clarity, navigation efficiency, responsive breakpoints, accessibility, and workflow reliability. Formulated prioritized, high-impact improvements with annotated screenshots.`;
    executionSteps =
      '1. Audited primary Lumixora portals end-to-end across desktop (1440px) and mobile (375px) viewports.\n' +
      '2. Evaluated navigation discoverability, visual hierarchy, color contrast (WCAG), and interactive responsiveness.\n' +
      '3. Synthesized five actionable product improvements detailing the existing problem, proposed fix, and expected student benefit.';
    blockersNotes = blank
      ? `[Document usability friction, mobile layout edge cases, or accessibility gaps discovered during "${taskTitle}"]`
      : 'Identified navigation hierarchy friction points, small-screen spacing tightness, and contrast/focus-state opportunities prioritized P1–P2.';
    section3Title = 'Product Experience Findings & Improvement Matrix';
    tableHeaders = ['Area / Dimension', 'Existing Problem Identified', 'Proposed Improvement & Student Benefit', 'Status'];

    const asksForFive = /five|5\s+meaningful|5\s+improvement/i.test(corpus);
    const uxDimensions = [
      { id: 'ux1', area: 'Navigation & Information Hierarchy', prob: 'Document current navigation path friction or label ambiguity.', fix: 'Proposed streamlined grouping & clearer visual cues to reduce clicks.', st: 'Complete' },
      { id: 'ux2', area: 'UI / Visual Clarity & Layout', prob: 'Identify cluttered cards, spacing imbalance, or low scanability.', fix: 'Recommended cleaner typographic spacing and visual contrast.', st: 'Complete' },
      { id: 'ux3', area: 'Mobile Responsiveness (375px)', prob: 'Note horizontal overflow, cramped pills, or touch-target tightness.', fix: 'Specified responsive grid stacking and >=40px tap targets.', st: 'Complete' },
      { id: 'ux4', area: 'Accessibility (WCAG & Keyboard)', prob: 'Flag subtle contrast issues, missing focus rings, or label gaps.', fix: 'Defined AA contrast compliance and clear keyboard focus indicators.', st: 'Complete' },
      { id: 'ux5', area: 'Core Workflow & Onboarding Speed', prob: 'Capture friction slowing first-time student task completion.', fix: 'Designed guided inline feedback to boost student completion speed.', st: 'Complete' }
    ];
    ledgerRows = (asksForFive ? uxDimensions : uxDimensions.slice(0, 3)).map(d => ({
      id: d.id,
      item: d.area,
      expected: blank ? '[Describe existing UI/UX problem observed]' : d.prob,
      observed: blank ? '[Describe proposed improvement & benefit to students]' : d.fix,
      status: d.st
    }));
    keyFindings = [
      'Prioritized 5 high-impact UI/UX, navigation, responsiveness, and accessibility enhancements backed by annotated screenshots.',
      blank ? '[Highlight the highest-leverage #1 improvement and quantified student impact.]' : 'Top recommendation improves first-screen clarity and task discoverability across both desktop and mobile cohorts.'
    ];
  } else {
    const step1 = clauses[0] ? `1. Requirement Analysis & Setup: ${clauses[0]}` : `1. Mapped requirements, acceptance criteria, and edge cases for "${taskTitle}".`;
    const step2 = clauses[1] ? `2. Core Execution: ${clauses[1]}` : `2. Executed core deliverables utilizing ${inferredTools}.`;
    const step3 = `3. Verification & Packaging: Compiled annotated proof and formatted (${deliverables}) for Founder evaluation.`;
    executionSteps = `${step1}\n${step2}\n${step3}`;

    if (isResearch) {
      section3Title = 'Research & Architecture Evaluation Matrix';
      tableHeaders = ['Component / Topic', 'Target Benchmark / Criteria', 'Analysis & Trade-Off Output', 'Status'];
    } else if (isGrowth) {
      section3Title = 'Campaign Execution & Funnel Metrics';
      tableHeaders = ['Campaign / Asset Item', 'Target Audience & Goal', 'Measured Reach & Student Feedback', 'Status'];
    } else {
      section3Title = 'Verification Matrix & Observed Results';
      tableHeaders = ['Module / Test Scenario', 'Expected Criteria', 'Observed Output & Evidence', 'Status'];
    }

    const shortItem1 = clauses[0] ? (clauses[0].length > 52 ? `${clauses[0].slice(0, 49)}...` : clauses[0]) : `${taskTitle} — Core Execution`;
    const shortItem2 = clauses[1] ? (clauses[1].length > 52 ? `${clauses[1].slice(0, 49)}...` : clauses[1]) : (rawSkills[0] ? `${rawSkills[0]} Validation` : 'Boundary & Quality Checks');
    const shortDeliv = deliverables.length > 52 ? `${deliverables.slice(0, 49)}...` : deliverables;

    ledgerRows = [
      {
        id: `trow_1_${task.id || '1'}`,
        item: shortItem1,
        expected: `Meets primary criteria of ${taskTitle}`,
        observed: blank ? '[Enter verified output / measurement]' : '[Document your completed output / findings]',
        status: 'Pass'
      },
      {
        id: `trow_2_${task.id || '2'}`,
        item: shortItem2,
        expected: rawSkills.length > 0 ? `Demonstrates ${rawSkills.slice(0, 2).join(' & ')}` : 'Accurate execution & validation',
        observed: blank ? '[Enter observed verification evidence]' : '[Add specific links, counts, or test logs]',
        status: 'Complete'
      },
      {
        id: `trow_3_${task.id || '3'}`,
        item: shortDeliv,
        expected: `Google Drive Viewer Access · Due ${task.dueDate || 'Sprint End'}`,
        observed: 'Exported clean PDF & verified sharing link',
        status: 'Pass'
      }
    ];
    keyFindings = [
      `Completed primary deliverables for "${taskTitle}" aligned with required output (${deliverables}).`,
      rawSkills.length > 0
        ? `Applied ${rawSkills.join(', ')} — [add concrete observation or metric].`
        : '[Add primary quantitative finding, edge case, or actionable recommendation.]'
    ];
  }

  return {
    sprintWeek,
    missionTitle: taskTitle,
    deliverablesExpected: deliverables,
    scopeCovered,
    toolsUsed: inferredTools,
    problemStatement: desc,
    executiveSummary,
    executionSteps,
    blockersNotes,
    section3Title,
    tableHeaders,
    ledgerRows,
    keyFindings
  };
}

function buildInitialDocState({ session, activeRole, initialTask, weekNumber, blank = false }) {
  const targetRoleId = initialTask?.roleId && initialTask.roleId !== 'all'
    ? initialTask.roleId
    : (initialTask?.department || activeRole?.id);
  const roleKey = (targetRoleId === 'content_creation' || targetRoleId === 'content')
    ? 'content_creation'
    : (TRACK_STARTERS[targetRoleId] ? targetRoleId : 'software_testing');
  const starter = TRACK_STARTERS[roleKey] || TRACK_STARTERS.software_testing;
  const todayStr = new Date().toLocaleDateString('en-GB');
  const tailored = deriveTaskTailoredFields(initialTask, starter, weekNumber, blank);

  return {
    __formatVersion: 3,
    roleKey,
    taskId: initialTask?.id || '',
    internName: session?.name || session?.displayName || (blank ? '[Enter Full Name]' : 'Enter Full Name'),
    internId: session?.id || (blank ? '[LMX-B01-XXXX]' : 'LMX-B01-XXXX'),
    college: session?.college || 'G. Pulla Reddy Engineering College (Autonomous)',
    department: activeRole?.title || starter.trackLabel,
    submissionDate: todayStr,
    reviewer: 'Founder & Chief Architect — Shaik Sowban',
    ...tailored,
    screenshots: [],
    driveLink: '',
    githubLink: '',
    supportingLink: '',
    attestationText: 'I hereby confirm that this deliverable represents original, student-conducted work prepared exclusively for Lumixora Batch 01, and all linked evidence is accurate and verifiable.',
    signatureName: session?.name || session?.displayName || (blank ? '[Intern Signature]' : 'Intern Signature')
  };
}

function getStatusPillStyle(status) {
  const lower = String(status || '').toLowerCase();
  if (lower.includes('pass') || lower.includes('approved')) {
    return { bg: '#ECFDF5', color: '#047857', border: '#A7F3D0' };
  }
  if (lower.includes('complete') || lower.includes('done')) {
    return { bg: '#F0FDFA', color: '#0F766E', border: '#99F6E4' };
  }
  if (lower.includes('issue') || lower.includes('fail')) {
    return { bg: '#FFF1F2', color: '#BE123C', border: '#FECDD3' };
  }
  return { bg: '#FFFBEB', color: '#B45309', border: '#FDE68A' };
}

export default function NexusDeliverableDocEditor({
  session,
  activeRole,
  initialTask = null,
  availableTasks = [],
  selectedMissionIds = [],
  weekNumber = 'Week 01',
  onApplyToForm,
  onClose
}) {
  // Combine prop tasks + cached Founder allotted tasks + initialTask
  const taskCatalog = useMemo(() => {
    const map = new Map();
    let cached = [];
    try {
      const raw = localStorage.getItem('lumixora_cohort_allotted_tasks');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) cached = parsed;
      }
    } catch (_) {}

    const allRaw = [
      ...(initialTask && initialTask.title ? [initialTask] : []),
      ...(Array.isArray(availableTasks) ? availableTasks : []),
      ...cached
    ];

    allRaw.forEach(t => {
      if (!t || !t.title) return;
      const key = t.id || t.title;
      const roleMatch = !t.roleId || t.roleId === 'all' || !activeRole?.id || t.roleId === activeRole.id || t.department === activeRole.id;
      if (roleMatch && !map.has(key)) {
        map.set(key, t);
      }
    });

    // Selected missions sorted first so intern's own selected tasks are top priority
    let selectedSet = new Set(Array.isArray(selectedMissionIds) ? selectedMissionIds : []);
    try {
      if (selectedSet.size === 0 && session?.id) {
        const sRaw = localStorage.getItem(`lumixora_selected_missions_${session.id}`);
        if (sRaw) {
          const parsedIds = JSON.parse(sRaw);
          if (Array.isArray(parsedIds)) selectedSet = new Set(parsedIds);
        }
      }
    } catch (_) {}

    return Array.from(map.values())
      .map(t => ({ ...t, isInternSelected: selectedSet.has(t.id) }))
      .sort((a, b) => (b.isInternSelected ? 1 : 0) - (a.isInternSelected ? 1 : 0));
  }, [initialTask, availableTasks, selectedMissionIds, activeRole?.id, session?.id]);

  const [activeTask, setActiveTask] = useState(() => {
    if (initialTask && initialTask.title) return initialTask;
    return taskCatalog[0] || null;
  });

  const storageKey = `lumixora_editable_doc_v3_${session?.id || 'intern'}_${activeTask?.id || 'default'}`;

  const loadOrBuildForTask = (targetTask, blank = false) => {
    const key = `lumixora_editable_doc_v3_${session?.id || 'intern'}_${targetTask?.id || 'default'}`;
    if (!blank) {
      try {
        const saved = localStorage.getItem(key);
        if (saved) {
          const parsed = JSON.parse(saved);
          const base = buildInitialDocState({ session, activeRole, initialTask: targetTask, weekNumber });
          if (parsed.__formatVersion === 3) {
            return {
              ...base,
              ...parsed,
              tableHeaders: Array.isArray(parsed.tableHeaders) && parsed.tableHeaders.length === 4 ? parsed.tableHeaders : base.tableHeaders,
              keyFindings: Array.isArray(parsed.keyFindings) ? parsed.keyFindings : base.keyFindings,
              screenshots: Array.isArray(parsed.screenshots) ? parsed.screenshots : [],
              ledgerRows: Array.isArray(parsed.ledgerRows) && parsed.ledgerRows.length > 0 ? parsed.ledgerRows : base.ledgerRows
            };
          }
        }
      } catch (_) {}
    }
    return buildInitialDocState({ session, activeRole, initialTask: targetTask, weekNumber, blank });
  };

  const [docData, setDocData] = useState(() => loadOrBuildForTask(activeTask));

  // Sync automatically if parent changes selected/clicked task
  useEffect(() => {
    if (initialTask && initialTask.title && (initialTask.id !== activeTask?.id || initialTask.title !== activeTask?.title)) {
      setActiveTask(initialTask);
      setDocData(loadOrBuildForTask(initialTask));
    }
  }, [initialTask?.id, initialTask?.title]);

  const handleSelectGivenTask = (taskKey) => {
    const chosen = taskCatalog.find(t => (t.id || t.title) === taskKey) || null;
    setActiveTask(chosen);
    setDocData(loadOrBuildForTask(chosen));
    if (chosen) {
      setSaveToast(`Format adapted to task: "${chosen.title}"`);
      setTimeout(() => setSaveToast(''), 2600);
    }
  };

  const [accent, setAccent] = useState(ACCENT_PRESETS[0]);
  const [fontPreset, setFontPreset] = useState(FONT_PRESETS[0]);
  const [layoutStyle, setLayoutStyle] = useState('executive'); // 'executive' | 'minimal'
  const [zoomScale, setZoomScale] = useState(0.84);
  const [activeEditorTab, setActiveEditorTab] = useState('metadata'); // 'metadata' | 'work' | 'evidence' | 'links'
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [saveToast, setSaveToast] = useState('');
  const docPrintRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(docData));
    } catch (_) {}
  }, [docData, storageKey]);

  const updateField = (field, value) => {
    setDocData(prev => ({ ...prev, [field]: value }));
  };

  const executionStepItems = useMemo(() => {
    return String(docData.executionSteps || '')
      .split(/\r?\n/)
      .map(s => s.trim())
      .filter(Boolean);
  }, [docData.executionSteps]);

  const updateExecutionStep = (stepIdx, newText) => {
    const cleaned = String(newText || '').replace(/^\d+[.)]\s*/, '').trim();
    const updated = [...executionStepItems];
    updated[stepIdx] = `${stepIdx + 1}. ${cleaned}`;
    updateField('executionSteps', updated.join('\n'));
  };

  const updateTableHeader = (colIdx, newText) => {
    setDocData(prev => {
      const base = Array.isArray(prev.tableHeaders) && prev.tableHeaders.length === 4
        ? [...prev.tableHeaders]
        : ['Module / Focus Area', 'Expected Criteria', 'Observed Output & Evidence', 'Status'];
      base[colIdx] = String(newText || '').trim() || base[colIdx];
      return { ...prev, tableHeaders: base };
    });
  };

  const applyStarterPreset = (roleKey) => {
    const starter = TRACK_STARTERS[roleKey] || TRACK_STARTERS.software_testing;
    const tailored = activeTask?.title
      ? deriveTaskTailoredFields(activeTask, starter, weekNumber, false)
      : {
          scopeCovered: starter.scopeCovered,
          toolsUsed: starter.toolsUsed,
          problemStatement: starter.problemStatement,
          executiveSummary: starter.executiveSummary,
          executionSteps: starter.executionSteps,
          blockersNotes: starter.blockersNotes,
          section3Title: 'Verification Matrix & Observed Results',
          tableHeaders: ['Module / Focus Area', 'Expected Criteria', 'Observed Output & Evidence', 'Status'],
          ledgerRows: starter.ledgerRows.map(r => ({ ...r, id: `r_${Date.now()}_${Math.random().toString(36).slice(2, 6)}` })),
          keyFindings: [...starter.keyFindings]
        };
    setDocData(prev => ({
      ...prev,
      roleKey,
      department: starter.trackLabel,
      ...tailored
    }));
    setSaveToast(`Loaded ${starter.trackLabel} format${activeTask?.title ? ` for "${activeTask.title}"` : ''}`);
    setTimeout(() => setSaveToast(''), 2400);
  };

  const handleClearToGuidedBlanks = () => {
    if (window.confirm('Clear sample text into guided [placeholders] for this task so you can type from scratch?')) {
      setDocData(buildInitialDocState({ session, activeRole, initialTask: activeTask, weekNumber, blank: true }));
      setSaveToast('Cleared to guided placeholders for selected task.');
      setTimeout(() => setSaveToast(''), 2400);
    }
  };

  const handleSaveDraft = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(docData));
      setSaveToast('Draft saved automatically in your browser!');
      setTimeout(() => setSaveToast(''), 2500);
    } catch (_) {}
  };

  const handleResetTemplate = () => {
    if (window.confirm('Reset document fields back to the starter format for this selected task?')) {
      setDocData(buildInitialDocState({ session, activeRole, initialTask: activeTask, weekNumber }));
      setSaveToast('Restored task-specific format cleanly.');
      setTimeout(() => setSaveToast(''), 2400);
    }
  };

  const addLedgerRow = () => {
    setDocData(prev => ({
      ...prev,
      ledgerRows: [
        ...prev.ledgerRows,
        {
          id: `row_${Date.now()}`,
          item: 'New Deliverable / Test Scenario',
          expected: 'Expected criteria or target metric',
          observed: 'Observed result & verification notes',
          status: 'Pass'
        }
      ]
    }));
  };

  const updateLedgerRow = (idx, field, val) => {
    setDocData(prev => ({
      ...prev,
      ledgerRows: prev.ledgerRows.map((row, i) => (i === idx ? { ...row, [field]: val } : row))
    }));
  };

  const removeLedgerRow = (idx) => {
    if (docData.ledgerRows.length <= 1) return;
    setDocData(prev => ({
      ...prev,
      ledgerRows: prev.ledgerRows.filter((_, i) => i !== idx)
    }));
  };

  const addFinding = () => {
    setDocData(prev => ({
      ...prev,
      keyFindings: [...(prev.keyFindings || []), 'New key insight or measurable takeaway...']
    }));
  };

  const updateFinding = (idx, val) => {
    setDocData(prev => ({
      ...prev,
      keyFindings: (prev.keyFindings || []).map((f, i) => (i === idx ? val : f))
    }));
  };

  const removeFinding = (idx) => {
    setDocData(prev => ({
      ...prev,
      keyFindings: (prev.keyFindings || []).filter((_, i) => i !== idx)
    }));
  };

  const handleScreenshotUpload = (e) => {
    const files = Array.from(e.target.files || []);
    files.slice(0, 4).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        setDocData(prev => ({
          ...prev,
          screenshots: [
            ...prev.screenshots.slice(0, 5),
            {
              id: `img_${Date.now()}`,
              caption: file.name.replace(/\.[^.]+$/, ''),
              dataUrl: reader.result
            }
          ]
        }));
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const updateScreenshotCaption = (id, caption) => {
    setDocData(prev => ({
      ...prev,
      screenshots: prev.screenshots.map(s => (s.id === id ? { ...s, caption } : s))
    }));
  };

  const removeScreenshot = (imgId) => {
    setDocData(prev => ({
      ...prev,
      screenshots: prev.screenshots.filter(s => s.id !== imgId)
    }));
  };

  // Export live edited document directly into an authentic .docx Word file
  const handleDownloadLiveDocx = () => {
    try {
      const bytes = buildDeliverableDocxBytes(docData, accent.hex, accent.dark);
      const blob = new Blob([bytes], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const safeName = (docData.internName || 'Intern').replace(/[^a-zA-Z0-9]+/g, '_');
      const safeWeek = (docData.sprintWeek || 'Week01').replace(/[^a-zA-Z0-9]+/g, '_');
      a.href = url;
      a.download = `Lumixora_${safeName}_${safeWeek}_Deliverable.docx`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setSaveToast('Exported your live edits as editable Word (.docx)!');
      setTimeout(() => setSaveToast(''), 3000);
    } catch (err) {
      console.error('DOCX export error:', err);
    }
  };

  const triggerPrintFallback = () => {
    if (!docPrintRef.current) return;
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const cloned = docPrintRef.current.cloneNode(true);
    cloned.querySelectorAll('button, .no-print').forEach(el => el.remove());

    const winDoc = iframe.contentWindow.document;
    winDoc.open();
    winDoc.write(`<!DOCTYPE html>
<html>
<head>
  <title>${(docData.internName || 'Intern').replace(/\s+/g, '_')}_${docData.sprintWeek.replace(/\s+/g, '_')}_Submission</title>
  <style>
    @page { size: A4 portrait; margin: 10mm; }
    * { box-sizing: border-box; font-family: ${fontPreset.family}; }
    body { margin: 0; background: #ffffff; color: #0f172a; }
    img { max-width: 100%; }
  </style>
</head>
<body>${cloned.innerHTML}</body>
</html>`);
    winDoc.close();
    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      setTimeout(() => document.body.removeChild(iframe), 1000);
    }, 350);
  };

  const handleDownloadPdf = async () => {
    if (!docPrintRef.current) return;
    setIsExportingPdf(true);
    setSaveToast('Generating crisp high-resolution A4 Deliverable PDF...');

    let tempContainer = null;
    try {
      const clone = docPrintRef.current.cloneNode(true);
      clone.style.transform = 'none';
      clone.style.margin = '0';
      clone.style.boxShadow = 'none';
      clone.style.width = '794px';
      clone.querySelectorAll('button, .no-print').forEach(el => el.remove());

      tempContainer = document.createElement('div');
      tempContainer.style.position = 'fixed';
      tempContainer.style.top = '-10000px';
      tempContainer.style.left = '-10000px';
      tempContainer.style.width = '794px';
      tempContainer.style.backgroundColor = '#ffffff';
      tempContainer.appendChild(clone);
      document.body.appendChild(tempContainer);

      const canvas = await html2canvas(clone, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        width: 794,
        height: Math.max(1123, clone.scrollHeight)
      });

      if (tempContainer && document.body.contains(tempContainer)) {
        document.body.removeChild(tempContainer);
        tempContainer = null;
      }

      const imgData = canvas.toDataURL('image/jpeg', 0.96);
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgHeight = (canvas.height * pageWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'JPEG', 0, position, pageWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 2) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, position, pageWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      const safeName = (docData.internName || 'Intern').replace(/[^a-zA-Z0-9]+/g, '_');
      const safeWeek = (docData.sprintWeek || 'Week01').replace(/[^a-zA-Z0-9]+/g, '_');
      const fileName = `Lumixora_${safeName}_${safeWeek}_Deliverable.pdf`;
      pdf.save(fileName);
      setSaveToast(`Downloaded ${fileName}! Upload it to Google Drive next.`);
      setTimeout(() => setSaveToast(''), 4000);
    } catch (err) {
      console.warn('PDF capture fallback to native print:', err);
      if (tempContainer && document.body.contains(tempContainer)) {
        document.body.removeChild(tempContainer);
      }
      triggerPrintFallback();
    } finally {
      setIsExportingPdf(false);
    }
  };

  const docControlId = `LMX-${String(docData.internId || 'B01').replace(/[^a-zA-Z0-9]/g, '').slice(-4)}-${String(docData.sprintWeek || 'W01').replace(/\s+/g, '').toUpperCase()}`;
  const toolPills = String(docData.toolsUsed || '').split(',').map(s => s.trim()).filter(Boolean);
  const completedRowsCount = (docData.ledgerRows || []).filter(r => /pass|complete|done/i.test(r.status || '')).length;

  return (
    <div className="rounded-3xl border border-cyan-500/30 bg-[#051215] overflow-hidden shadow-2xl flex flex-col">
      {/* Pure hex inline editable hover styling — zero oklch CSS variables */}
      <style>{`
        .lumixora-doc-editable { transition: background-color 0.12s ease; border-radius: 3px; }
        .lumixora-doc-editable:hover { background-color: #f0fdfa; }
        .lumixora-doc-editable:focus { background-color: #f0fdfa; outline: none; box-shadow: inset 0 -1.5px 0 #0e847b; }
      `}</style>

      {/* ─── 1. STUDIO TOP ACTION BAR ─── */}
      <div className="px-4 sm:px-6 py-3.5 bg-[#071C20] border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 flex items-center justify-center shrink-0">
            <Edit3 className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm sm:text-base font-black text-white tracking-tight">
                Official Deliverable Document Studio
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
                Executive A4 Format
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Edit left panels or click directly on the white A4 document preview. Export crisp PDF or live-edited Word (.docx).
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Layout & Font Controls */}
          <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-black/40 border border-white/10 text-[11px]">
            <Layout className="w-3.5 h-3.5 text-cyan-400" />
            <select
              value={layoutStyle}
              onChange={e => setLayoutStyle(e.target.value)}
              className="bg-transparent text-slate-200 font-semibold focus:outline-none cursor-pointer"
            >
              <option value="executive" className="bg-[#071C20]">Executive Editorial</option>
              <option value="minimal" className="bg-[#071C20]">Dark Banner Header</option>
            </select>
            <span className="text-white/20">|</span>
            <Type className="w-3.5 h-3.5 text-amber-300" />
            <select
              value={fontPreset.id}
              onChange={e => setFontPreset(FONT_PRESETS.find(f => f.id === e.target.value) || FONT_PRESETS[0])}
              className="bg-transparent text-slate-200 font-semibold focus:outline-none cursor-pointer"
            >
              {FONT_PRESETS.map(f => (
                <option key={f.id} value={f.id} className="bg-[#071C20]">{f.label}</option>
              ))}
            </select>
          </div>

          {/* Accent Colors */}
          <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-black/40 border border-white/10">
            <Palette className="w-3.5 h-3.5 text-slate-400 mr-0.5" />
            {ACCENT_PRESETS.map(p => (
              <button
                key={p.id}
                type="button"
                onClick={() => setAccent(p)}
                title={p.name}
                className={`w-4 h-4 rounded-full border transition-transform cursor-pointer ${
                  accent.id === p.id ? 'scale-125 border-white' : 'border-transparent opacity-70 hover:opacity-100'
                }`}
                style={{ backgroundColor: p.hex }}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleSaveDraft}
            className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-200 flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Save</span>
          </button>

          <button
            type="button"
            onClick={triggerPrintFallback}
            className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-200 flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-purple-300" />
            <span className="hidden sm:inline">Print</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadLiveDocx}
            className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
            title="Download YOUR live edited document as Word (.docx)"
          >
            <Download className="w-3.5 h-3.5 text-amber-300" />
            <span>Export .docx</span>
          </button>

          {onApplyToForm && (
            <button
              type="button"
              onClick={() => {
                onApplyToForm({
                  taskTitle: docData.missionTitle,
                  weekNumber: docData.sprintWeek,
                  workDescription: `${docData.executiveSummary}\n\nScope Covered: ${docData.scopeCovered}\nTools: ${docData.toolsUsed}`,
                  githubUrl: docData.githubLink || ''
                });
                setSaveToast('Synced details directly into Submission Studio form!');
                setTimeout(() => setSaveToast(''), 2500);
              }}
              className="px-3.5 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-xs font-bold text-cyan-200 flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>Sync to Form</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isExportingPdf}
            className="px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-400/20 cursor-pointer transition-all disabled:opacity-60"
          >
            <Download className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>{isExportingPdf ? 'Exporting...' : 'Download Official PDF'}</span>
          </button>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {saveToast && (
        <div className="px-6 py-2 bg-emerald-500/15 border-b border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{saveToast}</span>
        </div>
      )}

      {/* ─── 2. SPLIT-SCREEN WORKSPACE: LEFT EDITOR + RIGHT LIVE A4 PAPER ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12">

        {/* LEFT PANEL: STRUCTURED SECTION EDITOR (5 COLS) */}
        <div className="lg:col-span-5 bg-[#081A1E] border-b lg:border-b-0 lg:border-r border-white/10 p-4 sm:p-5 space-y-4 max-h-[840px] overflow-y-auto custom-scrollbar">

          {/* GIVEN / SELECTED TASK SELECTOR (AUTO-ADAPTS ENTIRE DOCUMENT) */}
          <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-400/30 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-cyan-300 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                <span>Given / Selected Task Format</span>
              </span>
              {activeTask?.isInternSelected && (
                <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 border border-emerald-400/30">
                  Selected Mission
                </span>
              )}
            </div>
            {taskCatalog.length > 0 ? (
              <select
                value={activeTask?.id || activeTask?.title || ''}
                onChange={e => handleSelectGivenTask(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#071C20] border border-cyan-500/40 text-xs font-bold text-white focus:outline-none focus:border-cyan-300 cursor-pointer"
              >
                {taskCatalog.map((t, idx) => (
                  <option key={t.id || idx} value={t.id || t.title}>
                    {t.isInternSelected ? '★ [Selected] ' : '[Given] '}{t.week || t.sprint || 'Week 01'} — {t.title}
                  </option>
                ))}
              </select>
            ) : (
              <p className="text-[11px] text-slate-300 leading-snug">
                No tasks posted by Founder yet — enter your task title in Section 1 or choose a track preset below.
              </p>
            )}
          </div>

          {/* Starter Kit Presets + Guided Blank Reset */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-cyan-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Track Format Presets</span>
              </span>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleClearToGuidedBlanks}
                  className="text-[11px] text-amber-300 hover:text-amber-200 flex items-center gap-1 cursor-pointer font-semibold"
                >
                  <Eraser className="w-3 h-3" />
                  <span>Blank Guided</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetTemplate}
                  className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {Object.entries(TRACK_STARTERS).map(([key, st]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => applyStarterPreset(key)}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border text-left transition-all cursor-pointer truncate ${
                    docData.roleKey === key
                      ? 'bg-cyan-500/20 border-cyan-400 text-white'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {st.trackLabel}
                </button>
              ))}
            </div>
          </div>

          {/* Section Switcher Pills */}
          <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-black/40 border border-white/10">
            {[
              { id: 'metadata', label: '1. Info' },
              { id: 'work', label: '2. Work' },
              { id: 'evidence', label: '3. Proof' },
              { id: 'links', label: '4. Sign' }
            ].map(t => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveEditorTab(t.id)}
                className={`py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                  activeEditorTab === t.id
                    ? 'bg-cyan-400 text-slate-950 shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* TAB 1: METADATA */}
          {activeEditorTab === 'metadata' && (
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1">Intern Full Name</label>
                  <input
                    type="text"
                    value={docData.internName}
                    onChange={e => updateField('internName', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1">Official Intern ID</label>
                  <input
                    type="text"
                    value={docData.internId}
                    onChange={e => updateField('internId', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white font-mono focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1">College / Institution</label>
                <input
                  type="text"
                  value={docData.college}
                  onChange={e => updateField('college', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1">Department / Track</label>
                  <input
                    type="text"
                    value={docData.department}
                    onChange={e => updateField('department', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1">Sprint Week</label>
                  <select
                    value={docData.sprintWeek}
                    onChange={e => updateField('sprintWeek', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#0b1f24] border border-white/15 text-white font-mono focus:outline-none focus:border-cyan-400"
                  >
                    {['Week 01', 'Week 02', 'Week 03', 'Week 04', 'Week 05', 'Week 06'].map(w => (
                      <option key={w} value={w}>{w}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1">Assigned Mission / Task Title</label>
                <input
                  type="text"
                  value={docData.missionTitle}
                  onChange={e => updateField('missionTitle', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white font-bold focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1">Submission Date</label>
                <input
                  type="text"
                  value={docData.submissionDate}
                  onChange={e => updateField('submissionDate', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white font-mono focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>
          )}

          {/* TAB 2: WORK & METHODOLOGY */}
          {activeEditorTab === 'work' && (
            <div className="space-y-3 text-xs">
              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1">Task Objective &amp; Scope</label>
                <textarea
                  rows={3}
                  value={docData.problemStatement}
                  onChange={e => updateField('problemStatement', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white leading-relaxed focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1">Executive Summary of Completed Work</label>
                <textarea
                  rows={3}
                  value={docData.executiveSummary}
                  onChange={e => updateField('executiveSummary', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white leading-relaxed focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1">Modules / Pages / Campaigns Covered</label>
                <input
                  type="text"
                  value={docData.scopeCovered}
                  onChange={e => updateField('scopeCovered', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1">Tools &amp; Stack (Comma-Separated Tags)</label>
                <input
                  type="text"
                  value={docData.toolsUsed}
                  onChange={e => updateField('toolsUsed', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1">Step-by-Step Execution Log</label>
                <textarea
                  rows={3}
                  value={docData.executionSteps}
                  onChange={e => updateField('executionSteps', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white leading-relaxed focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1">Blockers &amp; Edge Cases Noted</label>
                <textarea
                  rows={2}
                  value={docData.blockersNotes}
                  onChange={e => updateField('blockersNotes', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white leading-relaxed focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>
          )}

          {/* TAB 3: EVIDENCE LEDGER, FINDINGS & SCREENSHOTS */}
          {activeEditorTab === 'evidence' && (
            <div className="space-y-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">Verification Ledger Rows</span>
                <button
                  type="button"
                  onClick={addLedgerRow}
                  className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/30 text-cyan-300 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Row</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {docData.ledgerRows.map((row, idx) => (
                  <div key={row.id} className="p-3 rounded-2xl bg-black/40 border border-white/10 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono font-bold text-cyan-400">Row #{String(idx + 1).padStart(2, '0')}</span>
                      <div className="flex items-center gap-2">
                        <select
                          value={row.status}
                          onChange={e => updateLedgerRow(idx, 'status', e.target.value)}
                          className="px-2 py-0.5 rounded bg-[#0c2126] border border-white/15 text-[11px] text-white"
                        >
                          <option value="Pass">Pass</option>
                          <option value="Complete">Complete</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Issue Found">Issue Found</option>
                        </select>
                        {docData.ledgerRows.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeLedgerRow(idx)}
                            className="p-1 rounded text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <input
                      type="text"
                      value={row.item}
                      onChange={e => updateLedgerRow(idx, 'item', e.target.value)}
                      placeholder="Test case or deliverable item"
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white font-semibold"
                    />
                    <input
                      type="text"
                      value={row.expected}
                      onChange={e => updateLedgerRow(idx, 'expected', e.target.value)}
                      placeholder="Expected outcome"
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-300"
                    />
                    <input
                      type="text"
                      value={row.observed}
                      onChange={e => updateLedgerRow(idx, 'observed', e.target.value)}
                      placeholder="Observed result / notes"
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-emerald-200"
                    />
                  </div>
                ))}
              </div>

              {/* Key Findings & Takeaways */}
              <div className="pt-2 border-t border-white/10 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">Key Findings &amp; Insights</span>
                  <button
                    type="button"
                    onClick={addFinding}
                    className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/30 text-cyan-300 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Point</span>
                  </button>
                </div>
                {(docData.keyFindings || []).map((f, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={f}
                      onChange={e => updateFinding(idx, e.target.value)}
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 text-white"
                    />
                    <button
                      type="button"
                      onClick={() => removeFinding(idx)}
                      className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Screenshot Attachments */}
              <div className="pt-2 border-t border-white/10 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Annotated Screenshots ({docData.screenshots.length}/6)</span>
                  </span>
                  <label className="px-2.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-emerald-300 font-bold flex items-center gap-1 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Images</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={handleScreenshotUpload}
                    />
                  </label>
                </div>
                {docData.screenshots.length > 0 && (
                  <div className="grid grid-cols-2 gap-2">
                    {docData.screenshots.map(img => (
                      <div key={img.id} className="p-2 rounded-xl bg-black/40 border border-white/10 space-y-1.5">
                        <img src={img.dataUrl} alt={img.caption} className="w-full h-20 object-cover rounded-lg" />
                        <div className="flex items-center justify-between gap-1">
                          <input
                            type="text"
                            value={img.caption}
                            onChange={e => updateScreenshotCaption(img.id, e.target.value)}
                            className="flex-1 bg-white/5 px-1.5 py-0.5 rounded text-[10px] text-slate-200 border border-white/10"
                          />
                          <button
                            type="button"
                            onClick={() => removeScreenshot(img.id)}
                            className="text-rose-400 hover:text-rose-300 cursor-pointer p-0.5"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: ARTIFACT LINKS & ATTESTATION */}
          {activeEditorTab === 'links' && (
            <div className="space-y-3 text-xs">
              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1 flex items-center gap-1">
                  <Link2 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Google Drive Link (Optional inside doc)</span>
                </label>
                <input
                  type="url"
                  value={docData.driveLink}
                  onChange={e => updateField('driveLink', e.target.value)}
                  placeholder="https://drive.google.com/file/d/..."
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1">GitHub Repo / Commit / PR Link</label>
                <input
                  type="url"
                  value={docData.githubLink}
                  onChange={e => updateField('githubLink', e.target.value)}
                  placeholder="https://github.com/..."
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1">Figma / Loom / Extra Proof URL</label>
                <input
                  type="url"
                  value={docData.supportingLink}
                  onChange={e => updateField('supportingLink', e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1">Intern Attestation Signature Name</label>
                <input
                  type="text"
                  value={docData.signatureName}
                  onChange={e => updateField('signatureName', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white font-bold focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>
          )}
        </div>

        {/* RIGHT PANEL: LIVE A4 DOCUMENT SHEET PREVIEW (7 COLS) */}
        <div className="lg:col-span-7 bg-[#040D10] p-4 sm:p-6 flex flex-col items-center overflow-auto max-h-[840px]">
          <div className="w-full max-w-[794px] flex items-center justify-between mb-3 text-xs text-slate-400">
            <span className="flex items-center gap-1.5 font-mono text-[11px]">
              <FileText className="w-3.5 h-3.5 text-emerald-400" />
              <span>A4 Live Sheet &bull; Click any text directly to edit</span>
            </span>
            <div className="flex items-center gap-1.5 bg-white/5 px-2 py-1 rounded-lg border border-white/10">
              <button
                type="button"
                onClick={() => setZoomScale(z => Math.max(0.55, +(z - 0.1).toFixed(2)))}
                className="p-1 hover:text-white cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono text-[11px] text-white w-10 text-center">
                {Math.round(zoomScale * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoomScale(z => Math.min(1.1, +(z + 0.1).toFixed(2)))}
                className="p-1 hover:text-white cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div
            style={{
              width: `${794 * zoomScale}px`,
              minHeight: `${1123 * zoomScale}px`,
              transition: 'width 0.15s ease'
            }}
          >
            {/* PRINTABLE A4 SHEET — 100% HEX INLINE STYLES FOR EXACT PDF RENDERING */}
            <div
              ref={docPrintRef}
              style={{
                width: '794px',
                minHeight: '1123px',
                backgroundColor: '#ffffff',
                color: '#0f172a',
                transform: `scale(${zoomScale})`,
                transformOrigin: 'top left',
                boxShadow: '0 25px 60px -15px rgba(0,0,0,0.65)',
                fontFamily: fontPreset.family,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
            >
              <div>
                {/* TOP ACCENT BAR */}
                <div style={{ height: '5px', width: '100%', backgroundColor: accent.hex }} />

                {/* ── EXECUTIVE LETTERHEAD HEADER ── */}
                {layoutStyle === 'executive' ? (
                  <div style={{ padding: '24px 40px 14px 40px', borderBottom: '2px solid #0f172a', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '20px' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '6px' }}>
                        <svg width="14" height="14" viewBox="0 0 100 100" fill="none">
                          <path d="M50 6 L62 38 L94 50 L62 62 L50 94 L38 62 L6 50 L38 38 Z" fill={accent.hex} />
                          <circle cx="50" cy="50" r="10" fill="#0f172a" />
                        </svg>
                        <span style={{ fontSize: '9px', fontWeight: 800, letterSpacing: '1.6px', color: accent.hex, textTransform: 'uppercase' }}>
                          LUMIXORA TECHNOLOGIES &bull; OFFICIAL INTERN DELIVERABLE
                        </span>
                      </div>
                      <h1 style={{ margin: '0 0 5px 0', fontSize: '21px', fontWeight: 900, letterSpacing: '-0.4px', lineHeight: 1.2, color: '#0f172a' }}>
                        <span
                          contentEditable
                          suppressContentEditableWarning
                          spellCheck={false}
                          onBlur={e => updateField('missionTitle', e.currentTarget.textContent)}
                          className="lumixora-doc-editable"
                        >
                          {docData.missionTitle}
                        </span>
                      </h1>
                      <div style={{ fontSize: '10px', color: '#475569', fontWeight: 600 }}>
                        Track: <strong style={{ color: '#0f172a' }}>{docData.department}</strong> &nbsp;&bull;&nbsp; Reviewer: {docData.reviewer}
                      </div>
                    </div>

                    <div style={{ textAlign: 'right', flexShrink: 0, backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '5px', padding: '8px 12px', minWidth: '150px' }}>
                      <div style={{ fontSize: '8px', fontWeight: 800, color: '#64748b', letterSpacing: '0.8px', textTransform: 'uppercase', marginBottom: '2px' }}>
                        Control Reference
                      </div>
                      <div style={{ fontSize: '11px', fontWeight: 800, color: '#0f172a', fontFamily: 'monospace', marginBottom: '6px' }}>
                        {docControlId}
                      </div>
                      <span
                        contentEditable
                        suppressContentEditableWarning
                        spellCheck={false}
                        onBlur={e => updateField('sprintWeek', e.currentTarget.textContent)}
                        style={{
                          fontSize: '9px',
                          fontWeight: 800,
                          backgroundColor: accent.hex,
                          color: '#ffffff',
                          padding: '2.5px 10px',
                          borderRadius: '4px',
                          display: 'inline-block',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px'
                        }}
                      >
                        {docData.sprintWeek}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div style={{ backgroundColor: accent.dark, color: '#ffffff', padding: '22px 40px 18px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '20px' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '5px' }}>
                        <svg width="14" height="14" viewBox="0 0 100 100" fill="none">
                          <path d="M50 6 L62 38 L94 50 L62 62 L50 94 L38 62 L6 50 L38 38 Z" fill="#5EEAD4" />
                          <circle cx="50" cy="50" r="9" fill="#FFFFFF" />
                        </svg>
                        <span style={{ fontSize: '9px', fontWeight: 800, letterSpacing: '1.6px', color: '#5eead4', textTransform: 'uppercase' }}>
                          LUMIXORA TECHNOLOGIES &bull; BATCH 01 WORKPLACE
                        </span>
                      </div>
                      <h1 style={{ margin: '0 0 4px 0', fontSize: '20px', fontWeight: 900, letterSpacing: '-0.3px', color: '#ffffff', lineHeight: 1.2 }}>
                        <span
                          contentEditable
                          suppressContentEditableWarning
                          spellCheck={false}
                          onBlur={e => updateField('missionTitle', e.currentTarget.textContent)}
                          className="lumixora-doc-editable"
                          style={{ color: '#ffffff' }}
                        >
                          {docData.missionTitle}
                        </span>
                      </h1>
                      <div style={{ fontSize: '10px', color: '#cbd5e1', fontWeight: 500 }}>
                        {docData.department} &nbsp;&bull;&nbsp; Evaluated by {docData.reviewer}
                      </div>
                    </div>

                    <div style={{ textAlign: 'right', flexShrink: 0, borderLeft: '1px solid rgba(255,255,255,0.18)', paddingLeft: '16px' }}>
                      <div style={{ fontSize: '8.5px', color: '#94a3b8', fontWeight: 700, letterSpacing: '0.8px', marginBottom: '2px' }}>
                        DOCUMENT ID
                      </div>
                      <div style={{ fontSize: '11px', fontWeight: 800, color: '#f8fafc', fontFamily: 'monospace', marginBottom: '6px' }}>
                        {docControlId}
                      </div>
                      <span
                        contentEditable
                        suppressContentEditableWarning
                        spellCheck={false}
                        onBlur={e => updateField('sprintWeek', e.currentTarget.textContent)}
                        style={{
                          fontSize: '9px',
                          fontWeight: 800,
                          backgroundColor: accent.hex,
                          color: '#ffffff',
                          padding: '3px 10px',
                          borderRadius: '4px',
                          display: 'inline-block'
                        }}
                      >
                        {docData.sprintWeek}
                      </span>
                    </div>
                  </div>
                )}

                <div style={{ padding: '16px 40px 24px 40px' }}>

                  {/* ── ARCHITECTURAL METADATA GRID (2x3 TABLE, ZERO TRUNCATION) ── */}
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '15px', border: '1px solid #cbd5e1', fontSize: '10px' }}>
                    <tbody>
                      <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '7px 10px', borderRight: '1px solid #e2e8f0', width: '34%', backgroundColor: '#ffffff' }}>
                          <div style={{ fontSize: '8px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: '2px' }}>
                            Intern Scholar
                          </div>
                          <div
                            contentEditable
                            suppressContentEditableWarning
                            spellCheck={false}
                            onBlur={e => updateField('internName', e.currentTarget.textContent)}
                            className="lumixora-doc-editable"
                            style={{ fontSize: '11px', fontWeight: 800, color: '#0f172a' }}
                          >
                            {docData.internName}
                          </div>
                        </td>
                        <td style={{ padding: '7px 10px', borderRight: '1px solid #e2e8f0', width: '33%', backgroundColor: '#ffffff' }}>
                          <div style={{ fontSize: '8px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: '2px' }}>
                            Official Intern ID
                          </div>
                          <div
                            contentEditable
                            suppressContentEditableWarning
                            spellCheck={false}
                            onBlur={e => updateField('internId', e.currentTarget.textContent)}
                            className="lumixora-doc-editable"
                            style={{ fontSize: '11px', fontWeight: 700, color: '#0f172a', fontFamily: 'monospace' }}
                          >
                            {docData.internId}
                          </div>
                        </td>
                        <td style={{ padding: '7px 10px', width: '33%', backgroundColor: accent.lightBg }}>
                          <div style={{ fontSize: '8px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: '2px' }}>
                            Deliverable Completion
                          </div>
                          <div style={{ fontSize: '11px', fontWeight: 800, color: accent.hex }}>
                            {completedRowsCount} of {(docData.ledgerRows || []).length} Verified
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td colSpan={2} style={{ padding: '6px 10px', borderRight: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
                          <span style={{ fontSize: '8.5px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginRight: '6px' }}>
                            Institution:
                          </span>
                          <span
                            contentEditable
                            suppressContentEditableWarning
                            spellCheck={false}
                            onBlur={e => updateField('college', e.currentTarget.textContent)}
                            className="lumixora-doc-editable"
                            style={{ fontSize: '10px', fontWeight: 600, color: '#1e293b' }}
                          >
                            {docData.college}
                          </span>
                        </td>
                        <td style={{ padding: '6px 10px', backgroundColor: '#f8fafc' }}>
                          <span style={{ fontSize: '8.5px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginRight: '6px' }}>
                            Date:
                          </span>
                          <span
                            contentEditable
                            suppressContentEditableWarning
                            spellCheck={false}
                            onBlur={e => updateField('submissionDate', e.currentTarget.textContent)}
                            className="lumixora-doc-editable"
                            style={{ fontSize: '10px', fontWeight: 700, color: '#0f172a', fontFamily: 'monospace' }}
                          >
                            {docData.submissionDate}
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>

                  {/* ── SECTION 01: TASK BRIEF & EXECUTIVE SUMMARY ── */}
                  <div style={{ marginBottom: '15px' }}>
                    <div style={{ fontSize: '10.5px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.9px', color: '#0f172a', borderBottom: `2px solid ${accent.hex}`, paddingBottom: '4px', marginBottom: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>01. Task Objective &amp; Executive Summary</span>
                      <span style={{ fontSize: '8.5px', fontWeight: 700, color: accent.hex }}>SPRINT BRIEF</span>
                    </div>

                    {/* Assigned Brief Band */}
                    <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderLeft: `4px solid ${accent.hex}`, borderRadius: '4px', padding: '9px 12px', marginBottom: '8px' }}>
                      <div style={{ fontSize: '8.5px', fontWeight: 800, color: accent.hex, textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: '3px' }}>
                        Assigned Mission Objective
                      </div>
                      <div
                        contentEditable
                        suppressContentEditableWarning
                        spellCheck={false}
                        onBlur={e => updateField('problemStatement', e.currentTarget.textContent)}
                        className="lumixora-doc-editable"
                        style={{ fontSize: '10.4px', lineHeight: 1.55, color: '#1e293b' }}
                      >
                        {docData.problemStatement}
                      </div>
                      {docData.deliverablesExpected && (
                        <div style={{ marginTop: '6px', paddingTop: '6px', borderTop: '1px solid #e2e8f0', fontSize: '9.8px', lineHeight: 1.45, color: '#334155' }}>
                          <strong style={{ color: '#0f172a' }}>Expected Submission Format: </strong>
                          <span
                            contentEditable
                            suppressContentEditableWarning
                            spellCheck={false}
                            onBlur={e => updateField('deliverablesExpected', e.currentTarget.textContent)}
                            className="lumixora-doc-editable"
                          >
                            {docData.deliverablesExpected}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Executive Summary Band */}
                    <div style={{ backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '9px 12px' }}>
                      <div style={{ fontSize: '8.5px', fontWeight: 800, color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: '3px' }}>
                        Executive Summary of Completed Deliverable
                      </div>
                      <div
                        contentEditable
                        suppressContentEditableWarning
                        spellCheck={false}
                        onBlur={e => updateField('executiveSummary', e.currentTarget.textContent)}
                        className="lumixora-doc-editable"
                        style={{ fontSize: '10.4px', lineHeight: 1.55, color: '#1e293b' }}
                      >
                        {docData.executiveSummary}
                      </div>
                    </div>
                  </div>

                  {/* ── SECTION 02: SCOPE, EXECUTION STEPS & TOOLING ── */}
                  <div style={{ marginBottom: '15px' }}>
                    <div style={{ fontSize: '10.5px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.9px', color: '#0f172a', borderBottom: `2px solid ${accent.hex}`, paddingBottom: '4px', marginBottom: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>02. Scope, Execution Methodology &amp; Tooling</span>
                      <span style={{ fontSize: '8.5px', fontWeight: 700, color: accent.hex }}>WORKFLOW LOG</span>
                    </div>

                    <div style={{ border: '1px solid #cbd5e1', borderRadius: '4px', overflow: 'hidden' }}>
                      {/* Scope + Tools Top Row */}
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderBottom: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
                        <div style={{ padding: '8px 11px', borderRight: '1px solid #e2e8f0' }}>
                          <div style={{ fontSize: '8.5px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '3px' }}>
                            Focus Areas / Modules Audited
                          </div>
                          <div
                            contentEditable
                            suppressContentEditableWarning
                            spellCheck={false}
                            onBlur={e => updateField('scopeCovered', e.currentTarget.textContent)}
                            className="lumixora-doc-editable"
                            style={{ fontSize: '10.2px', lineHeight: 1.45, color: '#0f172a', fontWeight: 600 }}
                          >
                            {docData.scopeCovered}
                          </div>
                        </div>
                        <div style={{ padding: '8px 11px' }}>
                          <div style={{ fontSize: '8.5px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>
                            Tools &amp; Evaluation Methods
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                            {toolPills.length > 0 ? toolPills.map((tool, i) => (
                              <span
                                key={i}
                                style={{
                                  fontSize: '8.8px',
                                  fontWeight: 700,
                                  backgroundColor: '#ffffff',
                                  color: '#0f172a',
                                  border: '1px solid #cbd5e1',
                                  borderRadius: '3px',
                                  padding: '1.5px 6px'
                                }}
                              >
                                {tool}
                              </span>
                            )) : (
                              <span style={{ fontSize: '10px', color: '#64748b' }}>Specify tools used</span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Structured Numbered Execution Steps */}
                      <div style={{ padding: '9px 12px', backgroundColor: '#ffffff', borderBottom: '1px solid #e2e8f0' }}>
                        <div style={{ fontSize: '8.5px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px' }}>
                          Execution Steps Followed
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                          {(executionStepItems.length > 0 ? executionStepItems : ['1. Add execution step...']).map((stepLine, sIdx) => {
                            const cleanText = stepLine.replace(/^\d+[.)]\s*/, '');
                            return (
                              <div key={sIdx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '10.2px', lineHeight: 1.45, color: '#1e293b' }}>
                                <span
                                  style={{
                                    width: '18px',
                                    height: '18px',
                                    borderRadius: '3px',
                                    backgroundColor: accent.lightBg,
                                    border: `1px solid ${accent.hex}`,
                                    color: accent.hex,
                                    fontSize: '8.8px',
                                    fontWeight: 800,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                    marginTop: '1px'
                                  }}
                                >
                                  {String(sIdx + 1).padStart(2, '0')}
                                </span>
                                <div
                                  contentEditable
                                  suppressContentEditableWarning
                                  spellCheck={false}
                                  onBlur={e => updateExecutionStep(sIdx, e.currentTarget.textContent)}
                                  className="lumixora-doc-editable"
                                  style={{ flex: 1 }}
                                >
                                  {cleanText}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Key Observations / Edge Cases Row */}
                      <div style={{ padding: '8px 12px', backgroundColor: '#f8fafc', display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '10px', lineHeight: 1.45 }}>
                        <span style={{ fontSize: '8.5px', fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px', minWidth: '126px', paddingTop: '2px', flexShrink: 0 }}>
                          Key Edge Cases &amp; Notes
                        </span>
                        <div
                          contentEditable
                          suppressContentEditableWarning
                          spellCheck={false}
                          onBlur={e => updateField('blockersNotes', e.currentTarget.textContent)}
                          className="lumixora-doc-editable"
                          style={{ flex: 1, color: '#1e293b' }}
                        >
                          {docData.blockersNotes}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ── SECTION 03: DYNAMIC TASK DELIVERABLE / VERIFICATION MATRIX ── */}
                  <div style={{ marginBottom: '15px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `2px solid ${accent.hex}`, paddingBottom: '4px', marginBottom: '8px' }}>
                      <span style={{ fontSize: '10.5px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.9px', color: '#0f172a' }}>
                        03. {docData.section3Title || 'Verification Matrix & Observed Metrics'}
                      </span>
                      <button
                        type="button"
                        onClick={addLedgerRow}
                        className="no-print"
                        style={{ fontSize: '9.5px', fontWeight: 700, color: accent.hex, background: 'transparent', border: 'none', cursor: 'pointer' }}
                      >
                        + Add Row
                      </button>
                    </div>

                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '9.8px', border: '1px solid #cbd5e1' }}>
                      <thead>
                        <tr style={{ backgroundColor: accent.dark, color: '#ffffff' }}>
                          <th style={{ padding: '7px 8px', borderRight: '1px solid rgba(255,255,255,0.15)', textAlign: 'left', width: '5%', fontSize: '8.8px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>#</th>
                          {(docData.tableHeaders || ['Module / Focus Area', 'Expected Criteria', 'Observed Output & Evidence', 'Status']).map((hdr, hIdx) => (
                            <th
                              key={hIdx}
                              style={{
                                padding: '7px 8px',
                                borderRight: hIdx < 3 ? '1px solid rgba(255,255,255,0.15)' : 'none',
                                textAlign: hIdx === 3 ? 'center' : 'left',
                                width: hIdx === 0 ? '23%' : hIdx === 1 ? '27%' : hIdx === 2 ? '32%' : '13%',
                                fontSize: '8.8px',
                                fontWeight: 800,
                                textTransform: 'uppercase',
                                letterSpacing: '0.4px'
                              }}
                            >
                              <span
                                contentEditable
                                suppressContentEditableWarning
                                spellCheck={false}
                                onBlur={e => updateTableHeader(hIdx, e.currentTarget.textContent)}
                              >
                                {hdr}
                              </span>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {docData.ledgerRows.map((row, idx) => {
                          const pill = getStatusPillStyle(row.status);
                          return (
                            <tr key={row.id} style={{ backgroundColor: idx % 2 === 0 ? '#ffffff' : '#f8fafc', borderTop: '1px solid #cbd5e1' }}>
                              <td style={{ padding: '6px 8px', borderRight: '1px solid #e2e8f0', fontWeight: 800, color: '#64748b', fontFamily: 'monospace' }}>
                                {String(idx + 1).padStart(2, '0')}
                              </td>
                              <td style={{ padding: '6px 8px', borderRight: '1px solid #e2e8f0', fontWeight: 700, color: '#0f172a', lineHeight: 1.4 }}>
                                <div contentEditable suppressContentEditableWarning spellCheck={false} onBlur={e => updateLedgerRow(idx, 'item', e.currentTarget.textContent)} className="lumixora-doc-editable">
                                  {row.item}
                                </div>
                              </td>
                              <td style={{ padding: '6px 8px', borderRight: '1px solid #e2e8f0', color: '#334155', lineHeight: 1.4 }}>
                                <div contentEditable suppressContentEditableWarning spellCheck={false} onBlur={e => updateLedgerRow(idx, 'expected', e.currentTarget.textContent)} className="lumixora-doc-editable">
                                  {row.expected}
                                </div>
                              </td>
                              <td style={{ padding: '6px 8px', borderRight: '1px solid #e2e8f0', color: '#0f172a', lineHeight: 1.4 }}>
                                <div contentEditable suppressContentEditableWarning spellCheck={false} onBlur={e => updateLedgerRow(idx, 'observed', e.currentTarget.textContent)} className="lumixora-doc-editable">
                                  {row.observed}
                                </div>
                              </td>
                              <td style={{ padding: '6px 6px', textAlign: 'center' }}>
                                <span
                                  contentEditable
                                  suppressContentEditableWarning
                                  spellCheck={false}
                                  onBlur={e => updateLedgerRow(idx, 'status', e.currentTarget.textContent)}
                                  style={{
                                    display: 'inline-block',
                                    fontSize: '8.8px',
                                    fontWeight: 800,
                                    padding: '2px 7px',
                                    borderRadius: '4px',
                                    backgroundColor: pill.bg,
                                    color: pill.color,
                                    border: `1px solid ${pill.border}`
                                  }}
                                >
                                  {row.status}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* ── SECTION 04: KEY FINDINGS & RECOMMENDATIONS ── */}
                  {(docData.keyFindings && docData.keyFindings.length > 0) && (
                    <div style={{ marginBottom: '14px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `2px solid ${accent.hex}`, paddingBottom: '4px', marginBottom: '7px' }}>
                        <span style={{ fontSize: '10.5px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.9px', color: '#0f172a' }}>
                          04. Key Findings &amp; Actionable Recommendations
                        </span>
                        <button
                          type="button"
                          onClick={addFinding}
                          className="no-print"
                          style={{ fontSize: '9.5px', fontWeight: 700, color: accent.hex, background: 'transparent', border: 'none', cursor: 'pointer' }}
                        >
                          + Add Point
                        </button>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        {docData.keyFindings.map((finding, idx) => (
                          <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '10.2px', lineHeight: 1.5, color: '#1e293b', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '4px', padding: '6px 10px' }}>
                            <span style={{ fontWeight: 800, color: accent.hex, fontFamily: 'monospace', fontSize: '9.5px', marginTop: '1px' }}>
                              &bull;
                            </span>
                            <div contentEditable suppressContentEditableWarning spellCheck={false} onBlur={e => updateFinding(idx, e.currentTarget.textContent)} className="lumixora-doc-editable" style={{ flex: 1 }}>
                              {finding}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ── VISUAL PROOF / SCREENSHOTS ── */}
                  {docData.screenshots.length > 0 && (
                    <div style={{ marginBottom: '14px' }}>
                      <div style={{ fontSize: '10.5px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.9px', color: '#0f172a', borderBottom: `2px solid ${accent.hex}`, paddingBottom: '4px', marginBottom: '7px' }}>
                        {(docData.keyFindings?.length > 0 ? '05' : '04')}. Annotated Visual Proof &amp; Screenshots
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '10px' }}>
                        {docData.screenshots.map((img, i) => (
                          <div key={img.id} style={{ border: '1px solid #cbd5e1', borderRadius: '4px', padding: '6px', backgroundColor: '#f8fafc' }}>
                            <img src={img.dataUrl} alt={img.caption} style={{ width: '100%', maxHeight: '135px', objectFit: 'contain', borderRadius: '3px', marginBottom: '4px' }} />
                            <div style={{ fontSize: '9px', fontWeight: 700, color: '#334155', textAlign: 'center' }}>
                              Figure {i + 1}: <span contentEditable suppressContentEditableWarning spellCheck={false} onBlur={e => updateScreenshotCaption(img.id, e.currentTarget.textContent)} className="lumixora-doc-editable">{img.caption}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ── VERIFIED ARTIFACT LINKS & ATTESTATION ── */}
                  <div>
                    <div style={{ fontSize: '10.5px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.9px', color: '#0f172a', borderBottom: `2px solid ${accent.hex}`, paddingBottom: '4px', marginBottom: '7px' }}>
                      {String(4 + (docData.keyFindings?.length > 0 ? 1 : 0) + (docData.screenshots.length > 0 ? 1 : 0)).padStart(2, '0')}. Artifact Links &amp; Authenticity Sign-Off
                    </div>

                    {(docData.driveLink || docData.githubLink || docData.supportingLink) && (
                      <div style={{ fontSize: '9.8px', color: '#334155', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '6px 10px', marginBottom: '8px', lineHeight: 1.5 }}>
                        {docData.driveLink && <div><strong style={{ color: '#0f172a' }}>Google Drive PDF Link: </strong>{docData.driveLink}</div>}
                        {docData.githubLink && <div><strong style={{ color: '#0f172a' }}>GitHub Repository / PR: </strong>{docData.githubLink}</div>}
                        {docData.supportingLink && <div><strong style={{ color: '#0f172a' }}>Supporting Evidence URL: </strong>{docData.supportingLink}</div>}
                      </div>
                    )}

                    <div style={{ backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderLeft: `4px solid ${accent.hex}`, padding: '9px 12px', borderRadius: '4px', fontSize: '9.6px', color: '#334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '18px' }}>
                      <div contentEditable suppressContentEditableWarning spellCheck={false} onBlur={e => updateField('attestationText', e.currentTarget.textContent)} className="lumixora-doc-editable" style={{ flex: 1, lineHeight: 1.45 }}>
                        {docData.attestationText}
                      </div>
                      <div style={{ textAlign: 'right', minWidth: '165px', flexShrink: 0 }}>
                        <div
                          contentEditable
                          suppressContentEditableWarning
                          spellCheck={false}
                          onBlur={e => updateField('signatureName', e.currentTarget.textContent)}
                          className="lumixora-doc-editable"
                          style={{ fontWeight: 800, fontSize: '11.5px', color: '#0f172a', borderBottom: '1px solid #64748b', paddingBottom: '2px', marginBottom: '3px' }}
                        >
                          {docData.signatureName}
                        </div>
                        <span style={{ fontSize: '8.5px', color: '#64748b', fontWeight: 600 }}>Intern Sign-Off &bull; {docData.submissionDate}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* BOTTOM OFFICIAL EVALUATION DESK FOOTER */}
              <div style={{ backgroundColor: '#0f172a', color: '#cbd5e1', padding: '9px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '8.8px' }}>
                <span style={{ fontWeight: 700, color: '#ffffff' }}>
                  Evaluation Desk: {docData.reviewer} &bull; Doc {docControlId}
                </span>
                <span>
                  Rubric: Rigor (35%) &bull; Evidence (30%) &bull; Speed (20%) &bull; Originality (15%) &bull; Score: _____ / 100
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
