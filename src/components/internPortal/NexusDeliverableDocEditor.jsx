import React, { useState, useEffect, useRef } from 'react';
import {
  FileText, Download, Printer, Plus, Trash2, Check, Sparkles,
  ZoomIn, ZoomOut, RotateCcw, Save, Upload, Palette, Link2,
  CheckCircle2, ArrowRight, X, Image as ImageIcon, Edit3
} from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

const ACCENT_PRESETS = [
  { id: 'teal', name: 'Lumixora Teal', hex: '#0E847B', dark: '#071C20' },
  { id: 'navy', name: 'Obsidian Navy', hex: '#0F172A', dark: '#020617' },
  { id: 'cobalt', name: 'Cobalt Tech', hex: '#1D4ED8', dark: '#1E3A8A' },
  { id: 'indigo', name: 'Royal Indigo', hex: '#6D28D9', dark: '#4C1D95' },
  { id: 'amber', name: 'Founder Gold', hex: '#B45309', dark: '#451A03' }
];

const TRACK_STARTERS = {
  software_testing: {
    trackLabel: 'Software Testing & QA',
    toolsUsed: 'Playwright, Chrome DevTools, Postman, Lighthouse, Jira / Sheets',
    scopeCovered: 'Authentication Flows, Intern Portal, Placement Modules & Mobile Breakpoints (375px–1440px)',
    problemStatement: 'Execute comprehensive QA validation across target Lumixora production flows, verify boundary conditions, and document reproducible defects categorized by S1–S4 severity.',
    executiveSummary: 'Completed end-to-end positive, negative, and responsive viewport testing across desktop and mobile devices. Logged edge-case findings with reproduction steps and verified fix behavior.',
    executionSteps: '1. Mapped functional requirements and edge-case boundaries.\n2. Executed manual + automated Playwright/Postman assertions.\n3. Documented reproducible S1–S4 findings with annotated visual evidence.',
    blockersNotes: 'Documented responsive overflow edge cases on narrow mobile viewports (375px) and token-expiry edge states.',
    ledgerRows: [
      { id: 'r1', item: 'Auth Login & Role Routing Flow', expected: 'Valid session tokens route cleanly without console errors', observed: 'Passed across Chrome & Edge; token persists on reload', status: 'Pass' },
      { id: 'r2', item: 'Boundary & Empty Form Validation', expected: 'Empty or malformed URLs blocked with inline warnings', observed: 'Inline validation alerts triggered correctly', status: 'Pass' },
      { id: 'r3', item: 'Mobile Breakpoint Audit (375px)', expected: 'Zero horizontal scrollbars or overlapping action pills', observed: 'Verified clean flex wrapping across primary cards', status: 'Pass' }
    ]
  },
  research: {
    trackLabel: 'Research & Architecture',
    toolsUsed: 'System Design RFCs, PostgreSQL / Firestore, Benchmarks, Architecture Diagrams',
    problemStatement: 'Evaluate technical feasibility, scalability bottlenecks, and architectural trade-offs for Lumixora platform subsystems.',
    scopeCovered: 'Data Models, API Latency Benchmarks, Security Isolation & Edge Deployment Architecture',
    executiveSummary: 'Synthesized comparative benchmarks and designed a normalized system architecture detailing data flow contracts, cost trade-offs, and phased rollout steps.',
    executionSteps: '1. Reviewed existing codebase schemas and telemetry constraints.\n2. Benchmarked latency, cold-start overhead, and query complexity.\n3. Drafted actionable engineering RFC roadmap.',
    blockersNotes: 'Evaluated read/write throughput quotas and edge caching invalidation strategies.',
    ledgerRows: [
      { id: 'r1', item: 'Schema & Index Design Audit', expected: 'O(log N) indexed queries with zero full-table scans', observed: 'Composite keys verified on target collections', status: 'Complete' },
      { id: 'r2', item: 'Edge Latency Benchmark', expected: 'P95 API latency under 150ms across regions', observed: 'Measured ~82ms median response on edge worker', status: 'Complete' },
      { id: 'r3', item: 'Security & Isolation Review', expected: 'Strict tenant & role isolation rules enforced', observed: 'Verified role claims & origin checks', status: 'Pass' }
    ]
  },
  marketing: {
    trackLabel: 'Marketing & Growth Strategy',
    toolsUsed: 'LinkedIn Analytics, Campus Outreach CRM, Canva, Google Forms & Sheets',
    scopeCovered: 'Engineering Student Cohort Activation, Peer Channels & Referral Funnel Metrics',
    problemStatement: 'Design and execute high-conversion campus outreach and digital campaigns driving verified student onboarding onto Lumixora.',
    executiveSummary: 'Launched targeted campus peer loops and technical LinkedIn posts, tracking clicks, signups, and direct student feedback to refine messaging.',
    executionSteps: '1. Defined engineering cohort persona and value hooks.\n2. Distributed campaign assets across WhatsApp study groups & LinkedIn.\n3. Logged signup conversion funnel metrics & student objections.',
    blockersNotes: 'Identified need for 30-second video walkthroughs to convert first-time visitors faster.',
    ledgerRows: [
      { id: 'r1', item: 'Campus Peer Outreach Messages', expected: 'Reach 150+ target B.Tech students across 3 branches', observed: 'Reached 210 students via verified branch groups', status: 'Complete' },
      { id: 'r2', item: 'LinkedIn Technical Post & Funnel', expected: 'Track link clicks and profile engagement', observed: 'Generated 1,450+ impressions and 42 portal clicks', status: 'Complete' },
      { id: 'r3', item: 'Student Feedback Collection', expected: 'Collect minimum 10 qualitative user insights', observed: 'Compiled 14 student responses & feature requests', status: 'Pass' }
    ]
  },
  content_creation: {
    trackLabel: 'Content Creation & Visual Media',
    toolsUsed: 'Figma, Canva, Markdown Docs, Screen Studio / OBS, Pedagogical Frameworks',
    scopeCovered: 'Concept Explainers, Technical Infographics & Student Onboarding Walkthroughs',
    problemStatement: 'Create clear, visually engaging, syllabus-aligned engineering explainer assets and walkthrough documentation for Lumixora learners.',
    executiveSummary: 'Produced structured concept storyboards, clean visual infographics, and step-by-step onboarding guides verified for typography contrast and beginner clarity.',
    executionSteps: '1. Structured hook, core concept intuition, and real-world code example.\n2. Designed high-resolution dark/light consistent visual slides.\n3. Reviewed readability across mobile and desktop screens.',
    blockersNotes: 'Adjusted diagram font sizing (>16px) so mobile viewers read labels without zooming.',
    ledgerRows: [
      { id: 'r1', item: 'Storyboard & Explainer Script', expected: 'Concise 3-part narrative aligned with B.Tech syllabus', observed: 'Completed full scene-by-scene script & hooks', status: 'Complete' },
      { id: 'r2', item: 'Visual Infographic & Asset Pack', expected: 'Crisp high-contrast vector / PNG diagrams', observed: 'Exported 4 high-resolution visual plates', status: 'Complete' },
      { id: 'r3', item: 'Peer Readability QA Check', expected: 'Zero typo or contrast defects on mobile viewports', observed: 'Approved cleanly on 375px & desktop viewports', status: 'Pass' }
    ]
  }
};

function buildInitialDocState({ session, activeRole, initialTask, weekNumber }) {
  const roleKey = (activeRole?.id === 'content_creation' || activeRole?.id === 'content')
    ? 'content_creation'
    : (TRACK_STARTERS[activeRole?.id] ? activeRole.id : 'software_testing');
  const starter = TRACK_STARTERS[roleKey] || TRACK_STARTERS.software_testing;
  const todayStr = new Date().toLocaleDateString('en-GB');

  return {
    roleKey,
    internName: session?.name || session?.displayName || 'Enter Full Name',
    internId: session?.id || 'LMX-B01-XXXX',
    college: session?.college || 'G. Pulla Reddy Engineering College (Autonomous)',
    department: activeRole?.title || starter.trackLabel,
    sprintWeek: weekNumber || initialTask?.week || initialTask?.sprint || 'Week 01',
    missionTitle: initialTask?.title || 'Weekly Sprint Deliverable Report',
    submissionDate: todayStr,
    reviewer: 'Founder & Chief Architect — Shaik Sowban',
    scopeCovered: starter.scopeCovered,
    toolsUsed: starter.toolsUsed,
    problemStatement: initialTask?.description || starter.problemStatement,
    executiveSummary: starter.executiveSummary,
    executionSteps: starter.executionSteps,
    blockersNotes: starter.blockersNotes,
    ledgerRows: starter.ledgerRows.map(r => ({ ...r })),
    screenshots: [], // { id, caption, dataUrl }
    driveLink: '',
    githubLink: '',
    supportingLink: '',
    attestationText: 'I hereby confirm that this deliverable represents original, student-conducted work prepared exclusively for Lumixora Batch 01, and all linked evidence is accurate and verifiable.',
    signatureName: session?.name || session?.displayName || 'Intern Signature'
  };
}

export default function NexusDeliverableDocEditor({
  session,
  activeRole,
  initialTask = null,
  weekNumber = 'Week 01',
  onApplyToForm,
  onClose
}) {
  const storageKey = `lumixora_editable_doc_${session?.id || 'intern'}_${initialTask?.id || 'default'}`;

  const [docData, setDocData] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Refresh mission title if user explicitly opened builder for a different task
        if (initialTask?.title && parsed.missionTitle !== initialTask.title) {
          return {
            ...parsed,
            missionTitle: initialTask.title,
            sprintWeek: weekNumber || initialTask.week || parsed.sprintWeek,
            problemStatement: initialTask.description || parsed.problemStatement
          };
        }
        return parsed;
      }
    } catch (_) {}
    return buildInitialDocState({ session, activeRole, initialTask, weekNumber });
  });

  const [accent, setAccent] = useState(ACCENT_PRESETS[0]);
  const [zoomScale, setZoomScale] = useState(0.84);
  const [activeEditorTab, setActiveEditorTab] = useState('metadata'); // 'metadata' | 'work' | 'evidence' | 'links'
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [saveToast, setSaveToast] = useState('');
  const docPrintRef = useRef(null);

  // Auto-save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(docData));
    } catch (_) {}
  }, [docData, storageKey]);

  const updateField = (field, value) => {
    setDocData(prev => ({ ...prev, [field]: value }));
  };

  const applyStarterPreset = (roleKey) => {
    const starter = TRACK_STARTERS[roleKey] || TRACK_STARTERS.software_testing;
    setDocData(prev => ({
      ...prev,
      roleKey,
      department: starter.trackLabel,
      scopeCovered: starter.scopeCovered,
      toolsUsed: starter.toolsUsed,
      problemStatement: starter.problemStatement,
      executiveSummary: starter.executiveSummary,
      executionSteps: starter.executionSteps,
      blockersNotes: starter.blockersNotes,
      ledgerRows: starter.ledgerRows.map(r => ({ ...r, id: `r_${Date.now()}_${Math.random().toString(36).slice(2, 6)}` }))
    }));
    setSaveToast(`Loaded ${starter.trackLabel} starter template`);
    setTimeout(() => setSaveToast(''), 2400);
  };

  const handleSaveDraft = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(docData));
      setSaveToast('Draft saved automatically in your browser!');
      setTimeout(() => setSaveToast(''), 2600);
    } catch (_) {}
  };

  const handleResetTemplate = () => {
    if (window.confirm('Reset all document fields back to the clean official template?')) {
      const fresh = buildInitialDocState({ session, activeRole, initialTask, weekNumber });
      setDocData(fresh);
      setSaveToast('Template reset cleanly.');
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
              id: `img_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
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

  const removeScreenshot = (imgId) => {
    setDocData(prev => ({
      ...prev,
      screenshots: prev.screenshots.filter(s => s.id !== imgId)
    }));
  };

  // Seamless iframe vector print fallback (matches ResumeCreator pattern)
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
    cloned.querySelectorAll('button, .print\\:hidden').forEach(el => el.remove());

    const winDoc = iframe.contentWindow.document;
    winDoc.open();
    winDoc.write(`<!DOCTYPE html>
<html>
<head>
  <title>${(docData.internName || 'Intern').replace(/\s+/g, '_')}_${docData.sprintWeek.replace(/\s+/g, '_')}_Submission</title>
  <style>
    @page { size: A4 portrait; margin: 10mm; }
    * { box-sizing: border-box; font-family: 'Inter', 'Segoe UI', Arial, sans-serif; }
    body { margin: 0; background: #ffffff; color: #0f172a; }
    img { max-width: 100%; }
    .no-print { display: none !important; }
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

  // High-resolution A4 PDF Export via html2canvas + jsPDF (multi-page safe)
  const handleDownloadPdf = async () => {
    if (!docPrintRef.current) return;
    setIsExportingPdf(true);
    setSaveToast('Generating high-resolution A4 Deliverable PDF...');

    let tempContainer = null;
    try {
      const clone = docPrintRef.current.cloneNode(true);
      clone.style.transform = 'none';
      clone.style.margin = '0';
      clone.style.boxShadow = 'none';
      clone.style.width = '794px';
      clone.querySelectorAll('button, .print\\:hidden').forEach(el => el.remove());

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

  const inlineEditableClass =
    'hover:bg-sky-50 focus:bg-sky-50 focus:outline-none focus:ring-1 focus:ring-sky-400 rounded px-0.5 transition-colors cursor-text';

  return (
    <div className="rounded-3xl border border-cyan-500/30 bg-[#051215] overflow-hidden shadow-2xl flex flex-col">

      {/* ─── 1. STUDIO TOP ACTION BAR (MATCHING RESUME PORTAL) ─── */}
      <div className="px-4 sm:px-6 py-3.5 bg-[#071C20] border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 flex items-center justify-center shrink-0">
            <Edit3 className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-black text-white tracking-tight">
                Official Deliverable Document Studio
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
                Live Inline Edit
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Edit fields on the left OR click directly on the white A4 document preview, then export PDF to upload on Google Drive.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Accent Colors */}
          <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-black/40 border border-white/10">
            <Palette className="w-3.5 h-3.5 text-slate-400 mr-1" />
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
            title="Print or Save PDF via Browser"
          >
            <Printer className="w-3.5 h-3.5 text-purple-300" />
            <span className="hidden sm:inline">Print</span>
          </button>

          <a
            href="./templates/Lumixora_Official_Intern_Submission_Format.docx"
            download="Lumixora_Official_Intern_Submission_Format.docx"
            className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer no-underline"
            title="Download Blank Word/Google Docs (.docx)"
          >
            <Download className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden md:inline">.docx Template</span>
          </a>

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
              title="Close Document Studio"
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

      {/* ─── 2. SPLIT-SCREEN WORKSPACE: LEFT FORM EDITOR + RIGHT LIVE A4 PAPER ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12">

        {/* LEFT PANEL: STRUCTURED SECTION EDITOR (5 COLS) */}
        <div className="lg:col-span-5 bg-[#081A1E] border-b lg:border-b-0 lg:border-r border-white/10 p-4 sm:p-5 space-y-4 max-h-[820px] overflow-y-auto custom-scrollbar">

          {/* Starter Kit Presets + Section Tabs */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-cyan-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Department Starter Presets</span>
              </span>
              <button
                type="button"
                onClick={handleResetTemplate}
                className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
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
                <label className="text-[11px] font-bold text-slate-300 block mb-1">Task Objective & Scope</label>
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
                <label className="text-[11px] font-bold text-slate-300 block mb-1">Tools, Frameworks & Stack Used</label>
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
                <label className="text-[11px] font-bold text-slate-300 block mb-1">Blockers & Edge Cases Noted</label>
                <textarea
                  rows={2}
                  value={docData.blockersNotes}
                  onChange={e => updateField('blockersNotes', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white leading-relaxed focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>
          )}

          {/* TAB 3: EVIDENCE LEDGER & SCREENSHOTS */}
          {activeEditorTab === 'evidence' && (
            <div className="space-y-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">Metrics / Test / Output Rows</span>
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

              {/* Screenshot Attachments */}
              <div className="pt-2 border-t border-white/10 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Attach Screenshots / Proof ({docData.screenshots.length}/6)</span>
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
                      <div key={img.id} className="p-2 rounded-xl bg-black/40 border border-white/10 space-y-1">
                        <img src={img.dataUrl} alt={img.caption} className="w-full h-20 object-cover rounded-lg" />
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] text-slate-300 truncate">{img.caption}</span>
                          <button
                            type="button"
                            onClick={() => removeScreenshot(img.id)}
                            className="text-rose-400 hover:text-rose-300 cursor-pointer"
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
        <div className="lg:col-span-7 bg-[#040D10] p-4 sm:p-6 flex flex-col items-center overflow-auto max-h-[820px]">
          {/* Preview Toolbar */}
          <div className="w-full max-w-[794px] flex items-center justify-between mb-3 text-xs text-slate-400">
            <span className="flex items-center gap-1.5 font-mono text-[11px]">
              <FileText className="w-3.5 h-3.5 text-emerald-400" />
              <span>A4 Live Preview &bull; Click any text on page to edit directly</span>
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

          {/* Scaled A4 Wrapper */}
          <div
            style={{
              width: `${794 * zoomScale}px`,
              minHeight: `${1123 * zoomScale}px`,
              transition: 'width 0.15s ease'
            }}
          >
            {/* ACTUAL PRINTABLE A4 DOCUMENT (USES PURE HEX INLINE STYLES SO HTML2CANVAS IS 100% BUG-FREE) */}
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
                fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif",
                padding: '38px 42px'
              }}
            >
              {/* TOP BRAND BANNER */}
              <div
                style={{
                  backgroundColor: accent.dark,
                  color: '#ffffff',
                  padding: '20px 24px',
                  borderRadius: '10px',
                  borderBottom: `4px solid ${accent.hex}`,
                  marginBottom: '18px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '1.8px', color: '#5eead4', textTransform: 'uppercase' }}>
                    LUMIXORA NEXUS INNOVATION WORKPLACE
                  </span>
                  <span
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={e => updateField('sprintWeek', e.currentTarget.textContent)}
                    style={{
                      fontSize: '10px',
                      fontWeight: 800,
                      backgroundColor: accent.hex,
                      color: '#ffffff',
                      padding: '3px 10px',
                      borderRadius: '999px'
                    }}
                  >
                    {docData.sprintWeek}
                  </span>
                </div>
                <h1 style={{ margin: '0 0 4px 0', fontSize: '20px', fontWeight: 900, letterSpacing: '-0.3px', color: '#f8fafc' }}>
                  OFFICIAL INTERN DELIVERABLE SUBMISSION
                </h1>
                <div
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={e => updateField('missionTitle', e.currentTarget.textContent)}
                  style={{ fontSize: '13px', fontWeight: 600, color: '#fde68a' }}
                >
                  {docData.missionTitle}
                </div>
              </div>

              {/* SECTION 1: METADATA GRID */}
              <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '16px', fontSize: '11px' }}>
                <tbody>
                  {[
                    [
                      { label: 'Intern Name', field: 'internName', val: docData.internName },
                      { label: 'Intern ID', field: 'internId', val: docData.internId }
                    ],
                    [
                      { label: 'Department Track', field: 'department', val: docData.department },
                      { label: 'Submission Date', field: 'submissionDate', val: docData.submissionDate }
                    ],
                    [
                      { label: 'Institution', field: 'college', val: docData.college },
                      { label: 'Evaluation Desk', field: 'reviewer', val: docData.reviewer }
                    ]
                  ].map((pair, rIdx) => (
                    <tr key={rIdx}>
                      {pair.map((cell, cIdx) => (
                        <React.Fragment key={cIdx}>
                          <td
                            style={{
                              width: '17%',
                              backgroundColor: '#f1f5f9',
                              color: '#334155',
                              fontWeight: 700,
                              padding: '6px 9px',
                              border: '1px solid #cbd5e1'
                            }}
                          >
                            {cell.label}
                          </td>
                          <td
                            style={{
                              width: '33%',
                              backgroundColor: '#ffffff',
                              color: '#0f172a',
                              fontWeight: 600,
                              padding: '6px 9px',
                              border: '1px solid #cbd5e1'
                            }}
                          >
                            <span
                              contentEditable
                              suppressContentEditableWarning
                              onBlur={e => updateField(cell.field, e.currentTarget.textContent)}
                              className={inlineEditableClass}
                            >
                              {cell.val}
                            </span>
                          </td>
                        </React.Fragment>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* SECTION 2: OBJECTIVE & EXECUTIVE SUMMARY */}
              <div style={{ marginBottom: '15px' }}>
                <div style={{ fontSize: '11.5px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.8px', color: accent.hex, borderBottom: `2px solid ${accent.hex}`, paddingBottom: '3px', marginBottom: '7px' }}>
                  01. Task Objective &amp; Executive Summary
                </div>
                <div style={{ fontSize: '11px', lineHeight: 1.55, color: '#1e293b', marginBottom: '6px' }}>
                  <strong style={{ color: '#0f172a' }}>Assigned Scope &amp; Objective: </strong>
                  <span
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={e => updateField('problemStatement', e.currentTarget.textContent)}
                    className={inlineEditableClass}
                  >
                    {docData.problemStatement}
                  </span>
                </div>
                <div style={{ fontSize: '11px', lineHeight: 1.55, color: '#1e293b' }}>
                  <strong style={{ color: '#0f172a' }}>Completed Work Summary: </strong>
                  <span
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={e => updateField('executiveSummary', e.currentTarget.textContent)}
                    className={inlineEditableClass}
                  >
                    {docData.executiveSummary}
                  </span>
                </div>
              </div>

              {/* SECTION 3: EXECUTION METHODOLOGY & TOOLS */}
              <div style={{ marginBottom: '15px' }}>
                <div style={{ fontSize: '11.5px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.8px', color: accent.hex, borderBottom: `2px solid ${accent.hex}`, paddingBottom: '3px', marginBottom: '7px' }}>
                  02. Execution Methodology, Scope &amp; Tools
                </div>
                <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '9px 12px', fontSize: '10.8px', lineHeight: 1.55, color: '#1e293b' }}>
                  <div style={{ marginBottom: '4px' }}>
                    <strong>Modules / Focus Areas: </strong>
                    <span contentEditable suppressContentEditableWarning onBlur={e => updateField('scopeCovered', e.currentTarget.textContent)} className={inlineEditableClass}>
                      {docData.scopeCovered}
                    </span>
                  </div>
                  <div style={{ marginBottom: '4px' }}>
                    <strong>Tools &amp; Stack: </strong>
                    <span contentEditable suppressContentEditableWarning onBlur={e => updateField('toolsUsed', e.currentTarget.textContent)} className={inlineEditableClass}>
                      {docData.toolsUsed}
                    </span>
                  </div>
                  <div style={{ marginBottom: '4px', whiteSpace: 'pre-line' }}>
                    <strong>Execution Process: </strong>
                    <span contentEditable suppressContentEditableWarning onBlur={e => updateField('executionSteps', e.currentTarget.textContent)} className={inlineEditableClass}>
                      {docData.executionSteps}
                    </span>
                  </div>
                  <div>
                    <strong>Findings / Edge Cases: </strong>
                    <span contentEditable suppressContentEditableWarning onBlur={e => updateField('blockersNotes', e.currentTarget.textContent)} className={inlineEditableClass}>
                      {docData.blockersNotes}
                    </span>
                  </div>
                </div>
              </div>

              {/* SECTION 4: OBSERVATIONS, METRICS & DELIVERABLE LEDGER */}
              <div style={{ marginBottom: '15px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `2px solid ${accent.hex}`, paddingBottom: '3px', marginBottom: '7px' }}>
                  <span style={{ fontSize: '11.5px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.8px', color: accent.hex }}>
                    03. Deliverable Evidence &amp; Verification Ledger
                  </span>
                  <button
                    type="button"
                    onClick={addLedgerRow}
                    className="print:hidden"
                    style={{ fontSize: '10px', fontWeight: 700, color: accent.hex, background: 'transparent', border: 'none', cursor: 'pointer' }}
                  >
                    + Add Row
                  </button>
                </div>

                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10.5px' }}>
                  <thead>
                    <tr style={{ backgroundColor: accent.hex, color: '#ffffff' }}>
                      <th style={{ padding: '6px 7px', border: '1px solid #cbd5e1', textAlign: 'left', width: '5%' }}>#</th>
                      <th style={{ padding: '6px 7px', border: '1px solid #cbd5e1', textAlign: 'left', width: '28%' }}>Item / Test Scenario</th>
                      <th style={{ padding: '6px 7px', border: '1px solid #cbd5e1', textAlign: 'left', width: '26%' }}>Expected Criteria</th>
                      <th style={{ padding: '6px 7px', border: '1px solid #cbd5e1', textAlign: 'left', width: '30%' }}>Observed Output</th>
                      <th style={{ padding: '6px 7px', border: '1px solid #cbd5e1', textAlign: 'center', width: '11%' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {docData.ledgerRows.map((row, idx) => (
                      <tr key={row.id} style={{ backgroundColor: idx % 2 === 0 ? '#ffffff' : '#f8fafc' }}>
                        <td style={{ padding: '6px 7px', border: '1px solid #cbd5e1', fontWeight: 700, color: '#475569' }}>
                          {String(idx + 1).padStart(2, '0')}
                        </td>
                        <td style={{ padding: '6px 7px', border: '1px solid #cbd5e1', fontWeight: 600 }}>
                          <span contentEditable suppressContentEditableWarning onBlur={e => updateLedgerRow(idx, 'item', e.currentTarget.textContent)} className={inlineEditableClass}>
                            {row.item}
                          </span>
                        </td>
                        <td style={{ padding: '6px 7px', border: '1px solid #cbd5e1', color: '#334155' }}>
                          <span contentEditable suppressContentEditableWarning onBlur={e => updateLedgerRow(idx, 'expected', e.currentTarget.textContent)} className={inlineEditableClass}>
                            {row.expected}
                          </span>
                        </td>
                        <td style={{ padding: '6px 7px', border: '1px solid #cbd5e1', color: '#0f172a' }}>
                          <span contentEditable suppressContentEditableWarning onBlur={e => updateLedgerRow(idx, 'observed', e.currentTarget.textContent)} className={inlineEditableClass}>
                            {row.observed}
                          </span>
                        </td>
                        <td style={{ padding: '6px 7px', border: '1px solid #cbd5e1', textAlign: 'center', fontWeight: 700, color: '#047857' }}>
                          <span contentEditable suppressContentEditableWarning onBlur={e => updateLedgerRow(idx, 'status', e.currentTarget.textContent)} className={inlineEditableClass}>
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* EMBEDDED SCREENSHOTS (IF UPLOADED BY INTERN) */}
              {docData.screenshots.length > 0 && (
                <div style={{ marginBottom: '15px' }}>
                  <div style={{ fontSize: '11.5px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.8px', color: accent.hex, borderBottom: `2px solid ${accent.hex}`, paddingBottom: '3px', marginBottom: '8px' }}>
                    04. Annotated Visual Proof &amp; Screenshots
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '10px' }}>
                    {docData.screenshots.map(img => (
                      <div key={img.id} style={{ border: '1px solid #cbd5e1', borderRadius: '6px', padding: '6px', backgroundColor: '#f8fafc' }}>
                        <img src={img.dataUrl} alt={img.caption} style={{ width: '100%', maxHeight: '140px', objectFit: 'contain', borderRadius: '4px', marginBottom: '4px' }} />
                        <div style={{ fontSize: '9.5px', fontWeight: 600, color: '#334155', textAlign: 'center' }}>{img.caption}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ARTIFACT LINKS & ATTESTATION */}
              <div style={{ marginBottom: '14px' }}>
                <div style={{ fontSize: '11.5px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.8px', color: accent.hex, borderBottom: `2px solid ${accent.hex}`, paddingBottom: '3px', marginBottom: '7px' }}>
                  {docData.screenshots.length > 0 ? '05' : '04'}. Supporting Artifact Links &amp; Authenticity Attestation
                </div>
                <div style={{ fontSize: '10.5px', color: '#334155', marginBottom: '8px', lineHeight: 1.5 }}>
                  {docData.driveLink && (
                    <div><strong>Google Drive Link: </strong>{docData.driveLink}</div>
                  )}
                  {docData.githubLink && (
                    <div><strong>GitHub Contribution: </strong>{docData.githubLink}</div>
                  )}
                  {docData.supportingLink && (
                    <div><strong>Additional Proof: </strong>{docData.supportingLink}</div>
                  )}
                  {!docData.driveLink && !docData.githubLink && !docData.supportingLink && (
                    <div style={{ color: '#64748b', fontStyle: 'italic' }}>
                      Optional: Add GitHub PR / Figma / Supporting URLs in Section 4 on the left before exporting PDF.
                    </div>
                  )}
                </div>

                <div style={{ backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderLeft: `4px solid ${accent.hex}`, padding: '8px 12px', borderRadius: '4px', fontSize: '10px', color: '#1e293b', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
                  <span contentEditable suppressContentEditableWarning onBlur={e => updateField('attestationText', e.currentTarget.textContent)} className={inlineEditableClass}>
                    {docData.attestationText}
                  </span>
                  <div style={{ textAlign: 'right', minWidth: '150px', flexShrink: 0 }}>
                    <div
                      contentEditable
                      suppressContentEditableWarning
                      onBlur={e => updateField('signatureName', e.currentTarget.textContent)}
                      style={{ fontWeight: 800, fontSize: '11.5px', color: '#0f172a', borderBottom: '1px solid #94a3b8', paddingBottom: '2px', marginBottom: '2px' }}
                    >
                      {docData.signatureName}
                    </div>
                    <span style={{ fontSize: '9px', color: '#64748b' }}>Intern Sign-Off &bull; {docData.submissionDate}</span>
                  </div>
                </div>
              </div>

              {/* OFFICIAL RUBRIC STAMP FOOTER */}
              <div style={{ borderTop: '1px dashed #cbd5e1', paddingTop: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '9.5px', color: '#64748b' }}>
                <span>Lumixora Batch 01 Official Submission Format &bull; Exported cleanly for Evaluation</span>
                <span>Score Rubric: Rigor (35%) &bull; Evidence (30%) &bull; Speed (20%) &bull; Originality (15%)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
