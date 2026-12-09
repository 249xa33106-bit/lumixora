import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  FileText, Download, Printer, Trash2, ZoomIn, ZoomOut,
  RotateCcw, Save, Upload, Palette, Link2, CheckCircle2,
  AlertCircle, ArrowRight, X, Image as ImageIcon, Edit3, Layout, Type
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

function formatDateReadable(raw) {
  if (!raw) return 'Sprint End';
  const d = new Date(raw);
  if (!isNaN(d.getTime())) {
    return d.toLocaleDateString('en-GB');
  }
  return String(raw);
}

function resolveTaskNumber(task, taskCatalog = []) {
  if (task?.taskNumber) return String(task.taskNumber);
  if (task?.number) return `Task #${String(task.number).padStart(2, '0')}`;
  const idx = taskCatalog.findIndex(t => (t.id && t.id === task?.id) || (t.title && t.title === task?.title));
  if (idx >= 0) return `Task #${String(idx + 1).padStart(2, '0')}`;
  const idMatch = String(task?.id || '').match(/(\d+)$/);
  if (idMatch && idMatch[1].length <= 2) {
    return `Task #${idMatch[1].padStart(2, '0')}`;
  }
  return 'Task #01';
}

function buildSimpleDocState({ session, activeRole, initialTask, taskCatalog = [], weekNumber }) {
  const todayStr = new Date().toLocaleDateString('en-GB');
  const taskName = initialTask?.title ? String(initialTask.title).trim() : '';
  const sprintWeek = initialTask?.week || initialTask?.sprint || weekNumber || 'Week 01';
  const taskNumber = resolveTaskNumber(initialTask, taskCatalog);
  const dueDate = initialTask?.dueDate ? formatDateReadable(initialTask.dueDate) : 'Sprint End';
  const deptTitle = activeRole?.title || initialTask?.department || 'Lumixora Engineering Track';

  return {
    __formatVersion: 5,
    taskId: initialTask?.id || '',
    taskNumber,
    taskName,
    department: deptTitle,
    internName: session?.name || session?.displayName || '',
    internId: session?.id || '',
    sprintWeek,
    submissionDate: todayStr,
    dueDate,
    reviewer: 'Founder & Chief Architect — Shaik Sowban',
    // Intern-filled work fields (always start empty — filled as per task)
    whatTheyDid: '',
    whereTheyDid: '',
    proofOfWork: '',
    researchLinks: '',
    githubLink: '',
    driveLink: '',
    otherWorkLinks: '',
    screenshots: [],
    attestationText: 'I hereby confirm that this deliverable represents my original, verified work completed for Lumixora Batch 01.',
    signatureName: session?.name || session?.displayName || ''
  };
}

function getCompletionStatus(docData) {
  const missing = [];
  if (!String(docData.taskName || '').trim()) missing.push('Task Name');
  if (!String(docData.internName || '').trim()) missing.push('Intern Name');
  if (!String(docData.whatTheyDid || '').trim()) missing.push('What You Did');
  if (!String(docData.whereTheyDid || '').trim()) missing.push('Where You Did It');
  if (!String(docData.proofOfWork || '').trim() && (!docData.screenshots || docData.screenshots.length === 0)) {
    missing.push('Proof of Work');
  }
  const hasWorkLink = Boolean(
    String(docData.githubLink || '').trim() ||
    String(docData.driveLink || '').trim() ||
    String(docData.otherWorkLinks || '').trim() ||
    String(docData.researchLinks || '').trim()
  );
  if (!hasWorkLink && (!docData.screenshots || docData.screenshots.length === 0)) {
    missing.push('GitHub / Drive / Research Link or Screenshot');
  }

  const total = 4;
  const done =
    (String(docData.whatTheyDid || '').trim() ? 1 : 0) +
    (String(docData.whereTheyDid || '').trim() ? 1 : 0) +
    (String(docData.proofOfWork || '').trim() || (docData.screenshots?.length > 0) ? 1 : 0) +
    (hasWorkLink || (docData.screenshots?.length > 0) ? 1 : 0);

  return {
    complete: missing.length === 0,
    missing,
    done,
    total,
    pct: Math.round((done / total) * 100)
  };
}

function EditableBlock({ value, placeholder, onSave, className = 'lumixora-doc-editable', style = {} }) {
  const isEmpty = !String(value || '').trim();
  return (
    <div
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      onFocus={e => {
        if (isEmpty) e.currentTarget.textContent = '';
      }}
      onBlur={e => {
        const text = (e.currentTarget.textContent || '').trim();
        if (text === placeholder) return;
        if (!text && isEmpty) {
          e.currentTarget.textContent = placeholder;
          return;
        }
        onSave(text);
      }}
      className={className}
      style={{
        whiteSpace: 'pre-wrap',
        ...style,
        ...(isEmpty ? { color: '#94a3b8', fontStyle: 'italic' } : {})
      }}
    >
      {isEmpty ? placeholder : value}
    </div>
  );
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
      .map((t, idx) => ({
        ...t,
        taskNumber: t.taskNumber || `Task #${String(idx + 1).padStart(2, '0')}`,
        isInternSelected: selectedSet.has(t.id)
      }))
      .sort((a, b) => (b.isInternSelected ? 1 : 0) - (a.isInternSelected ? 1 : 0));
  }, [initialTask, availableTasks, selectedMissionIds, activeRole?.id, session?.id]);

  const [activeTask, setActiveTask] = useState(() => {
    if (initialTask && initialTask.title) return initialTask;
    return taskCatalog[0] || null;
  });

  const storageKey = `lumixora_simple_doc_v5_${session?.id || 'intern'}_${activeTask?.id || 'default'}`;

  const loadOrBuildForTask = (targetTask) => {
    const key = `lumixora_simple_doc_v5_${session?.id || 'intern'}_${targetTask?.id || 'default'}`;
    const base = buildSimpleDocState({ session, activeRole, initialTask: targetTask, taskCatalog, weekNumber });
    try {
      const saved = localStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.__formatVersion === 5) {
          return {
            ...base,
            ...parsed,
            // Keep auto-fields synchronized unless explicitly edited on non-empty values
            taskName: parsed.taskName || base.taskName,
            taskNumber: parsed.taskNumber || base.taskNumber,
            department: parsed.department || base.department,
            internName: parsed.internName || base.internName,
            dueDate: parsed.dueDate || base.dueDate,
            screenshots: Array.isArray(parsed.screenshots) ? parsed.screenshots : []
          };
        }
      }
    } catch (_) {}
    return base;
  };

  const [docData, setDocData] = useState(() => loadOrBuildForTask(activeTask));
  const [validationError, setValidationError] = useState('');
  const [accent, setAccent] = useState(ACCENT_PRESETS[0]);
  const [fontPreset, setFontPreset] = useState(FONT_PRESETS[0]);
  const [layoutStyle, setLayoutStyle] = useState('executive');
  const [zoomScale, setZoomScale] = useState(0.84);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [saveToast, setSaveToast] = useState('');
  const docPrintRef = useRef(null);

  const completion = useMemo(() => getCompletionStatus(docData), [docData]);

  useEffect(() => {
    if (initialTask && initialTask.title && (initialTask.id !== activeTask?.id || initialTask.title !== activeTask?.title)) {
      setActiveTask(initialTask);
      setDocData(loadOrBuildForTask(initialTask));
      setValidationError('');
    }
  }, [initialTask?.id, initialTask?.title]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(docData));
    } catch (_) {}
  }, [docData, storageKey]);

  const handleSelectGivenTask = (taskKey) => {
    const chosen = taskCatalog.find(t => (t.id || t.title) === taskKey) || null;
    setActiveTask(chosen);
    setDocData(loadOrBuildForTask(chosen));
    setValidationError('');
    if (chosen) {
      setSaveToast(`Loaded task details for "${chosen.title}". Fill in your work below.`);
      setTimeout(() => setSaveToast(''), 2600);
    }
  };

  const updateField = (field, value) => {
    setValidationError('');
    setDocData(prev => ({ ...prev, [field]: value }));
  };

  const handleSaveDraft = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(docData));
      setSaveToast('Draft saved automatically in your browser!');
      setTimeout(() => setSaveToast(''), 2500);
    } catch (_) {}
  };

  const handleResetTemplate = () => {
    if (window.confirm('Clear your typed entries for this task and keep auto-filled task details?')) {
      setDocData(buildSimpleDocState({ session, activeRole, initialTask: activeTask, taskCatalog, weekNumber }));
      setValidationError('');
      setSaveToast('Cleared entries cleanly.');
      setTimeout(() => setSaveToast(''), 2400);
    }
  };

  const handleScreenshotUpload = (e) => {
    const files = Array.from(e.target.files || []);
    files.slice(0, 4).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        setValidationError('');
        setDocData(prev => ({
          ...prev,
          screenshots: [
            ...prev.screenshots.slice(0, 5),
            {
              id: `img_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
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

  const ensureCompletedBeforeExport = () => {
    if (completion.complete) {
      setValidationError('');
      return true;
    }
    setValidationError(`Please fill in before exporting or syncing: ${completion.missing.join(', ')}`);
    return false;
  };

  const handleDownloadLiveDocx = () => {
    if (!ensureCompletedBeforeExport()) return;
    try {
      const bytes = buildDeliverableDocxBytes(docData, accent.hex, accent.dark);
      const blob = new Blob([bytes], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const safeName = (docData.internName || 'Intern').replace(/[^a-zA-Z0-9]+/g, '_');
      const safeTask = (docData.taskNumber || 'Task').replace(/[^a-zA-Z0-9]+/g, '_');
      a.href = url;
      a.download = `Lumixora_${safeName}_${safeTask}.docx`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setSaveToast('Exported your deliverable as Word (.docx)!');
      setTimeout(() => setSaveToast(''), 3000);
    } catch (err) {
      console.error('DOCX export error:', err);
    }
  };

  const triggerPrintFallback = (skipValidation = false) => {
    if (!skipValidation && !ensureCompletedBeforeExport()) return;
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
  <title>${(docData.internName || 'Intern').replace(/\s+/g, '_')}_${(docData.taskNumber || 'Task').replace(/\s+/g, '_')}</title>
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
    if (!ensureCompletedBeforeExport()) return;
    if (!docPrintRef.current) return;
    setIsExportingPdf(true);
    setSaveToast('Generating crisp A4 Deliverable PDF...');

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
      const safeTask = (docData.taskNumber || 'Task').replace(/[^a-zA-Z0-9]+/g, '_');
      const fileName = `Lumixora_${safeName}_${safeTask}_Deliverable.pdf`;
      pdf.save(fileName);
      setSaveToast(`Downloaded ${fileName}! Upload it to Google Drive next.`);
      setTimeout(() => setSaveToast(''), 4000);
    } catch (err) {
      console.warn('PDF capture fallback to native print:', err);
      if (tempContainer && document.body.contains(tempContainer)) {
        document.body.removeChild(tempContainer);
      }
      triggerPrintFallback(true);
    } finally {
      setIsExportingPdf(false);
    }
  };

  const docControlId = `LMX-${String(docData.internId || 'B01').replace(/[^a-zA-Z0-9]/g, '').slice(-4)}-${String(docData.taskNumber || 'T01').replace(/[^a-zA-Z0-9]/g, '').toUpperCase()}`;

  return (
    <div className="rounded-3xl border border-cyan-500/30 bg-[#051215] overflow-hidden shadow-2xl flex flex-col">
      <style>{`
        .lumixora-doc-editable { transition: background-color 0.12s ease; border-radius: 3px; }
        .lumixora-doc-editable:hover { background-color: #f0fdfa; }
        .lumixora-doc-editable:focus { background-color: #f0fdfa; outline: none; box-shadow: inset 0 -1.5px 0 #0e847b; }
      `}</style>

      {/* ─── TOP ACTION BAR ─── */}
      <div className="px-4 sm:px-6 py-3.5 bg-[#071C20] border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 flex items-center justify-center shrink-0">
            <Edit3 className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm sm:text-base font-black text-white tracking-tight">
                Simple Deliverable Document Studio
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
                Auto-Task + Simple A4 PDF
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Task details fill automatically. Fill what you did, where, proof of work, and your research/work links.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
            onClick={() => triggerPrintFallback(false)}
            className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-200 flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-purple-300" />
            <span className="hidden sm:inline">Print</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadLiveDocx}
            className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-amber-300" />
            <span>Export .docx</span>
          </button>

          {onApplyToForm && (
            <button
              type="button"
              onClick={() => {
                if (!ensureCompletedBeforeExport()) return;
                const combinedWork = [
                  `What Was Done:\n${docData.whatTheyDid}`,
                  `Where It Was Done:\n${docData.whereTheyDid}`,
                  `Proof of Work:\n${docData.proofOfWork}`,
                  docData.researchLinks ? `Links of Research:\n${docData.researchLinks}` : '',
                  docData.driveLink ? `Google Drive Link: ${docData.driveLink}` : '',
                  docData.otherWorkLinks ? `Other Links: ${docData.otherWorkLinks}` : ''
                ].filter(Boolean).join('\n\n');
                onApplyToForm({
                  taskTitle: docData.taskName,
                  weekNumber: docData.sprintWeek,
                  workDescription: combinedWork,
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

      {validationError && (
        <div className="px-6 py-2.5 bg-amber-500/15 border-b border-amber-500/35 text-amber-200 text-xs font-semibold flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-300 shrink-0" />
            <span>{validationError}</span>
          </div>
          <button
            type="button"
            onClick={() => setValidationError('')}
            className="text-amber-300 hover:text-white p-0.5 cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ─── SPLIT-SCREEN: SIMPLE FORM (LEFT) + LIVE A4 SHEET (RIGHT) ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12">

        {/* LEFT PANEL: SIMPLE INTERN SUBMISSION FORM */}
        <div className="lg:col-span-5 bg-[#081A1E] border-b lg:border-b-0 lg:border-r border-white/10 p-4 sm:p-5 space-y-4 max-h-[840px] overflow-y-auto custom-scrollbar text-xs">

          {/* 1. AUTO-FILLED TASK SELECTOR */}
          <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-400/30 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-cyan-300 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                <span>Select Assigned Task (Auto-Fills Details)</span>
              </span>
              <button
                type="button"
                onClick={handleResetTemplate}
                className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Clear</span>
              </button>
            </div>

            {taskCatalog.length > 0 && (
              <select
                value={activeTask?.id || activeTask?.title || ''}
                onChange={e => handleSelectGivenTask(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#071C20] border border-cyan-500/40 text-xs font-bold text-white focus:outline-none focus:border-cyan-300 cursor-pointer"
              >
                {taskCatalog.map((t, idx) => (
                  <option key={t.id || idx} value={t.id || t.title}>
                    {resolveTaskNumber(t, taskCatalog)} ({t.week || t.sprint || 'Week 01'}) — {t.title}
                  </option>
                ))}
              </select>
            )}

            {/* Auto-Populated Read/Edit Task & Intern Info */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">Task Number (Auto)</label>
                <input
                  type="text"
                  value={docData.taskNumber}
                  onChange={e => updateField('taskNumber', e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/15 text-cyan-300 font-mono font-bold focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">Department (Auto)</label>
                <input
                  type="text"
                  value={docData.department}
                  onChange={e => updateField('department', e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/15 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div className="col-span-2">
                <label className="text-[10px] font-bold text-slate-400 block mb-1">Task Name (Auto)</label>
                <input
                  type="text"
                  value={docData.taskName}
                  onChange={e => updateField('taskName', e.target.value)}
                  placeholder="Task title will auto-fill when selected"
                  className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/15 text-white font-bold focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">Intern Name (Auto)</label>
                <input
                  type="text"
                  value={docData.internName}
                  onChange={e => updateField('internName', e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/15 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">Sub. Date</label>
                  <input
                    type="text"
                    value={docData.submissionDate}
                    onChange={e => updateField('submissionDate', e.target.value)}
                    className="w-full px-2 py-1.5 rounded-lg bg-black/40 border border-white/15 text-white font-mono text-[11px] focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">Due Date</label>
                  <input
                    type="text"
                    value={docData.dueDate}
                    onChange={e => updateField('dueDate', e.target.value)}
                    className="w-full px-2 py-1.5 rounded-lg bg-black/40 border border-white/15 text-amber-300 font-mono text-[11px] focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Completion Meter */}
          <div className="p-2.5 rounded-xl bg-black/40 border border-white/10 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-bold text-slate-300">Intern Submission Progress</span>
              <span className={`font-mono font-black ${completion.complete ? 'text-emerald-400' : 'text-amber-300'}`}>
                {completion.done}/{completion.total} ({completion.pct}%)
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${completion.complete ? 'bg-emerald-400' : 'bg-cyan-400'}`}
                style={{ width: `${completion.pct}%` }}
              />
            </div>
          </div>

          {/* 2. WHAT THEY DID */}
          <div>
            <label className="text-[11px] font-bold text-white block mb-1">
              1. What You Did *
            </label>
            <textarea
              rows={3}
              value={docData.whatTheyDid}
              onChange={e => updateField('whatTheyDid', e.target.value)}
              placeholder={`Explain clearly what you built, tested, researched, or created for "${docData.taskName || 'this task'}"...`}
              className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white placeholder-slate-500 leading-relaxed focus:outline-none focus:border-cyan-400"
            />
          </div>

          {/* 3. WHERE THEY DID IT */}
          <div>
            <label className="text-[11px] font-bold text-white block mb-1">
              2. Where You Did It *
            </label>
            <input
              type="text"
              value={docData.whereTheyDid}
              onChange={e => updateField('whereTheyDid', e.target.value)}
              placeholder="e.g. AuthPortal, LearningHub (#learning-hub), Mobile 375px, LinkedIn, Figma..."
              className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          {/* 4. PROOF OF WORK + SCREENSHOTS */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-white">
                3. Proof of Work *
              </label>
              <label className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-emerald-300 font-bold flex items-center gap-1 cursor-pointer text-[11px]">
                <Upload className="w-3 h-3" />
                <span>Add Screenshots ({docData.screenshots.length}/6)</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleScreenshotUpload}
                />
              </label>
            </div>
            <textarea
              rows={3}
              value={docData.proofOfWork}
              onChange={e => updateField('proofOfWork', e.target.value)}
              placeholder="Summarize test results, outputs, metrics, or observations proving your completed work..."
              className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white placeholder-slate-500 leading-relaxed focus:outline-none focus:border-cyan-400"
            />
            {docData.screenshots.length > 0 && (
              <div className="grid grid-cols-2 gap-2">
                {docData.screenshots.map(img => (
                  <div key={img.id} className="p-2 rounded-xl bg-black/40 border border-white/10 space-y-1.5">
                    <img src={img.dataUrl} alt={img.caption} className="w-full h-16 object-cover rounded-lg" />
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

          {/* 5. LINKS OF RESEARCH */}
          <div>
            <label className="text-[11px] font-bold text-white block mb-1 flex items-center gap-1">
              <Link2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>4. Links of Research</span>
            </label>
            <textarea
              rows={2}
              value={docData.researchLinks}
              onChange={e => updateField('researchLinks', e.target.value)}
              placeholder="Paste reference articles, competitor docs, Notion notes, or research URLs (one per line)..."
              className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white placeholder-slate-500 font-mono text-[11px] focus:outline-none focus:border-cyan-400"
            />
          </div>

          {/* 6. LINKS OF WORKS (GITHUB, DRIVE, LIVE URLS) */}
          <div className="space-y-2 p-3 rounded-2xl bg-black/35 border border-white/10">
            <span className="text-[11px] font-bold text-cyan-300 block">
              5. Links of Works (GitHub, Google Drive, Demo) *
            </span>
            <div>
              <label className="text-[10px] font-semibold text-slate-400 block mb-1">GitHub Link (Repo / PR / Commit)</label>
              <input
                type="url"
                value={docData.githubLink}
                onChange={e => updateField('githubLink', e.target.value)}
                placeholder="https://github.com/..."
                className="w-full px-3 py-1.5 rounded-lg bg-black/40 border border-white/15 text-white placeholder-slate-500 font-mono text-[11px] focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-slate-400 block mb-1">Google Drive Link (PDF / Folder / Video)</label>
              <input
                type="url"
                value={docData.driveLink}
                onChange={e => updateField('driveLink', e.target.value)}
                placeholder="https://drive.google.com/..."
                className="w-full px-3 py-1.5 rounded-lg bg-black/40 border border-white/15 text-white placeholder-slate-500 font-mono text-[11px] focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-slate-400 block mb-1">Other Work Links (Figma / Loom / Live Site)</label>
              <input
                type="text"
                value={docData.otherWorkLinks}
                onChange={e => updateField('otherWorkLinks', e.target.value)}
                placeholder="https://figma.com/... or https://loom.com/..."
                className="w-full px-3 py-1.5 rounded-lg bg-black/40 border border-white/15 text-white placeholder-slate-500 font-mono text-[11px] focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          {/* 7. INTERN SIGN-OFF */}
          <div>
            <label className="text-[11px] font-bold text-slate-300 block mb-1">Intern Sign-Off Name</label>
            <input
              type="text"
              value={docData.signatureName}
              onChange={e => updateField('signatureName', e.target.value)}
              placeholder="Your full name"
              className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white font-bold focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        {/* RIGHT PANEL: CLEAN LIVE A4 DOCUMENT PREVIEW */}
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
                <div style={{ height: '5px', width: '100%', backgroundColor: accent.hex }} />

                {/* HEADER */}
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
                        {docData.taskName || 'Weekly Task Deliverable'}
                      </h1>
                      <div style={{ fontSize: '10px', color: '#475569', fontWeight: 600 }}>
                        Department: <strong style={{ color: '#0f172a' }}>{docData.department}</strong> &nbsp;&bull;&nbsp; Reviewer: {docData.reviewer}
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
                        {docData.taskNumber} &bull; {docData.sprintWeek}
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
                        {docData.taskName || 'Weekly Task Deliverable'}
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
                        {docData.taskNumber} &bull; {docData.sprintWeek}
                      </span>
                    </div>
                  </div>
                )}

                <div style={{ padding: '18px 40px 24px 40px' }}>

                  {/* CLEAN 2x3 METADATA TABLE */}
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '18px', border: '1px solid #cbd5e1', fontSize: '10px' }}>
                    <tbody>
                      <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '8px 11px', borderRight: '1px solid #e2e8f0', width: '34%', backgroundColor: '#ffffff' }}>
                          <div style={{ fontSize: '8px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: '2px' }}>
                            Intern Name
                          </div>
                          <div style={{ fontSize: '11px', fontWeight: 800, color: '#0f172a' }}>
                            {docData.internName || '—'}
                            {docData.internId ? <span style={{ fontSize: '9.5px', fontWeight: 600, color: '#64748b', fontFamily: 'monospace' }}> ({docData.internId})</span> : null}
                          </div>
                        </td>
                        <td style={{ padding: '8px 11px', borderRight: '1px solid #e2e8f0', width: '34%', backgroundColor: '#ffffff' }}>
                          <div style={{ fontSize: '8px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: '2px' }}>
                            Department
                          </div>
                          <div style={{ fontSize: '11px', fontWeight: 700, color: '#0f172a' }}>
                            {docData.department || '—'}
                          </div>
                        </td>
                        <td style={{ padding: '8px 11px', width: '32%', backgroundColor: accent.lightBg }}>
                          <div style={{ fontSize: '8px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: '2px' }}>
                            Task Number
                          </div>
                          <div style={{ fontSize: '11px', fontWeight: 800, color: accent.hex, fontFamily: 'monospace' }}>
                            {docData.taskNumber || 'Task #01'}
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td style={{ padding: '7px 11px', borderRight: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
                          <span style={{ fontSize: '8.5px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '1px' }}>
                            Task Name
                          </span>
                          <span style={{ fontSize: '10.2px', fontWeight: 700, color: '#0f172a' }}>
                            {docData.taskName || '—'}
                          </span>
                        </td>
                        <td style={{ padding: '7px 11px', borderRight: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
                          <span style={{ fontSize: '8.5px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '1px' }}>
                            Submission Date
                          </span>
                          <span style={{ fontSize: '10.2px', fontWeight: 700, color: '#0f172a', fontFamily: 'monospace' }}>
                            {docData.submissionDate || '—'}
                          </span>
                        </td>
                        <td style={{ padding: '7px 11px', backgroundColor: '#f8fafc' }}>
                          <span style={{ fontSize: '8.5px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '1px' }}>
                            Due Date
                          </span>
                          <span style={{ fontSize: '10.2px', fontWeight: 700, color: '#b45309', fontFamily: 'monospace' }}>
                            {docData.dueDate || 'Sprint End'}
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>

                  {/* 01. WHAT WAS DONE */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontSize: '10.5px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.9px', color: '#0f172a', borderBottom: `2px solid ${accent.hex}`, paddingBottom: '4px', marginBottom: '8px' }}>
                      01. What Was Done
                    </div>
                    <div style={{ backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderLeft: `4px solid ${accent.hex}`, borderRadius: '4px', padding: '10px 12px' }}>
                      <EditableBlock
                        value={docData.whatTheyDid}
                        placeholder="[To be filled by intern — describe what you built, tested, researched, or created for this task]"
                        onSave={val => updateField('whatTheyDid', val)}
                        style={{ fontSize: '10.5px', lineHeight: 1.55, color: '#1e293b' }}
                      />
                    </div>
                  </div>

                  {/* 02. WHERE IT WAS DONE */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontSize: '10.5px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.9px', color: '#0f172a', borderBottom: `2px solid ${accent.hex}`, paddingBottom: '4px', marginBottom: '8px' }}>
                      02. Where It Was Done
                    </div>
                    <div style={{ backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '10px 12px' }}>
                      <EditableBlock
                        value={docData.whereTheyDid}
                        placeholder="[To be filled by intern — specify the portal, module, page, channel, or platform worked on]"
                        onSave={val => updateField('whereTheyDid', val)}
                        style={{ fontSize: '10.5px', lineHeight: 1.5, color: '#0f172a', fontWeight: 600 }}
                      />
                    </div>
                  </div>

                  {/* 03. PROOF OF WORK (+ SCREENSHOTS) */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontSize: '10.5px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.9px', color: '#0f172a', borderBottom: `2px solid ${accent.hex}`, paddingBottom: '4px', marginBottom: '8px' }}>
                      03. Proof of Work
                    </div>
                    <div style={{ backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '10px 12px' }}>
                      <EditableBlock
                        value={docData.proofOfWork}
                        placeholder="[To be filled by intern — summarize concrete test outputs, metrics, or verification evidence]"
                        onSave={val => updateField('proofOfWork', val)}
                        style={{ fontSize: '10.5px', lineHeight: 1.55, color: '#1e293b' }}
                      />
                      {docData.screenshots.length > 0 && (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '10px', marginTop: '10px', paddingTop: '10px', borderTop: '1px solid #e2e8f0' }}>
                          {docData.screenshots.map((img, i) => (
                            <div key={img.id} style={{ border: '1px solid #cbd5e1', borderRadius: '4px', padding: '6px', backgroundColor: '#f8fafc' }}>
                              <img src={img.dataUrl} alt={img.caption} style={{ width: '100%', maxHeight: '130px', objectFit: 'contain', borderRadius: '3px', marginBottom: '4px' }} />
                              <div style={{ fontSize: '9px', fontWeight: 700, color: '#334155', textAlign: 'center' }}>
                                Proof {i + 1}: {img.caption}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 04. LINKS OF RESEARCH */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontSize: '10.5px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.9px', color: '#0f172a', borderBottom: `2px solid ${accent.hex}`, paddingBottom: '4px', marginBottom: '8px' }}>
                      04. Links of Research
                    </div>
                    <div style={{ backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '9px 12px' }}>
                      <EditableBlock
                        value={docData.researchLinks}
                        placeholder="[Optional — paste research articles, docs, or reference links]"
                        onSave={val => updateField('researchLinks', val)}
                        style={{ fontSize: '9.8px', lineHeight: 1.55, color: '#0f172a', fontFamily: 'monospace' }}
                      />
                    </div>
                  </div>

                  {/* 05. LINKS OF WORKS (GITHUB, DRIVE, OTHER) */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontSize: '10.5px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.9px', color: '#0f172a', borderBottom: `2px solid ${accent.hex}`, paddingBottom: '4px', marginBottom: '8px' }}>
                      05. Links of Works (GitHub, Drive &amp; Demo)
                    </div>
                    <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #cbd5e1', fontSize: '9.8px' }}>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #e2e8f0', backgroundColor: '#ffffff' }}>
                          <td style={{ padding: '7px 10px', width: '28%', fontWeight: 800, color: '#0f172a', borderRight: '1px solid #e2e8f0' }}>
                            GitHub Link
                          </td>
                          <td style={{ padding: '7px 10px', fontFamily: 'monospace', color: docData.githubLink ? '#0f172a' : '#94a3b8', wordBreak: 'break-all' }}>
                            {docData.githubLink || '—'}
                          </td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
                          <td style={{ padding: '7px 10px', width: '28%', fontWeight: 800, color: '#0f172a', borderRight: '1px solid #e2e8f0' }}>
                            Google Drive Link
                          </td>
                          <td style={{ padding: '7px 10px', fontFamily: 'monospace', color: docData.driveLink ? '#0f172a' : '#94a3b8', wordBreak: 'break-all' }}>
                            {docData.driveLink || '—'}
                          </td>
                        </tr>
                        <tr style={{ backgroundColor: '#ffffff' }}>
                          <td style={{ padding: '7px 10px', width: '28%', fontWeight: 800, color: '#0f172a', borderRight: '1px solid #e2e8f0' }}>
                            Other Work Links
                          </td>
                          <td style={{ padding: '7px 10px', fontFamily: 'monospace', color: docData.otherWorkLinks ? '#0f172a' : '#94a3b8', wordBreak: 'break-all' }}>
                            {docData.otherWorkLinks || '—'}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* 06. ATTESTATION & SIGN-OFF */}
                  <div style={{ backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderLeft: `4px solid ${accent.hex}`, padding: '10px 12px', borderRadius: '4px', fontSize: '9.6px', color: '#334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '18px' }}>
                    <div style={{ flex: 1, lineHeight: 1.45 }}>
                      {docData.attestationText}
                    </div>
                    <div style={{ textAlign: 'right', minWidth: '165px', flexShrink: 0 }}>
                      <div style={{ fontWeight: 800, fontSize: '11.5px', color: '#0f172a', borderBottom: '1px solid #64748b', paddingBottom: '2px', marginBottom: '3px' }}>
                        {docData.signatureName || docData.internName || '—'}
                      </div>
                      <span style={{ fontSize: '8.5px', color: '#64748b', fontWeight: 600 }}>
                        Intern Sign-Off &bull; {docData.submissionDate}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* FOOTER */}
              <div style={{ backgroundColor: '#0f172a', color: '#cbd5e1', padding: '9px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '8.8px' }}>
                <span style={{ fontWeight: 700, color: '#ffffff' }}>
                  Evaluation Desk: {docData.reviewer} &bull; Doc {docControlId}
                </span>
                <span>
                  {docData.taskNumber} &bull; {docData.department} &bull; Score: _____ / 100
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
