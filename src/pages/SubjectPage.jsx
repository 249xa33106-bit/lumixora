import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft, BookOpen, CheckCircle2, ChevronRight, ChevronLeft, Sparkles,
  Download, Copy, Check, Eye, Layers, Compass, Sliders, Calculator, GitFork,
  CheckSquare, Volume2, VolumeX, Printer, RefreshCw, Bookmark, BookmarkCheck,
  Maximize2, Minimize2, Flag, Search, List, Shield, FlaskConical, StopCircle,
  Zap, AlertCircle, RotateCcw, Lightbulb, FileCheck2, HelpCircle as QuizIcon, X, Bot, Upload
} from 'lucide-react';
import mermaid from 'mermaid';
import { W3SCHOOLS_SYLLABUS_CATALOG } from '../data/w3schoolsSyllabusCatalog';
import { findVerifiedBenchmarkUnit } from '../data/iqtaBenchmarkUnit1';
import AdvancedDocumentViewerModal from '../components/AdvancedDocumentViewerModal';
import { useGamification } from '../context/GamificationContext';
import { cleanSpeechText } from '../utils/teluguAudioEngine.js';
import {
  LEARNING_MODES,
  generateStructuredUnitNotes,
  smartFormatExtractedNotes,
  verifyMathViaSymPy,
} from '../services/academicNotesEngine';
import {
  loadAcademyUnitNote,
  loadStudentAcademyState,
  saveAcademyUnitNote,
  saveStudentAcademyState,
  submitAcademicErrorReport,
} from '../services/resourceAcademyStore';
import { exportAcademicNotesToPdf } from '../utils/academicPdfExporter';
import AcademicMarkdownRenderer from '../components/academy/AcademicMarkdownRenderer';
import NativePdfReader from '../components/academy/NativePdfReader';
import ContextAiAssistant from '../components/academy/ContextAiAssistant';
import FounderPublishingStudio from '../components/academy/FounderPublishingStudio';
import PostNotesModal from '../components/academy/PostNotesModal';
import { isFounderEmail } from '../utils/authSecurity';

export default function SubjectPage({
  subject,
  initialUnitId = null,
  institution = 'GPREC (Autonomous)',
  onBack,
  onNavigateBranchSem,
  onSwitchTab,
  user,
}) {
  const { awardXP } = useGamification() || {};
  const actorEmail = (user?.email || '').toLowerCase().trim();
  const isFounder = user?.role === 'founder' || isFounderEmail(actorEmail);
  const [postNotesOpen, setPostNotesOpen] = useState(false);

  const courseCode = subject.code ? subject.code.toUpperCase() : '';
  const [liveCatalog, setLiveCatalog] = useState(null);

  useEffect(() => {
    fetch('/w3schoolsSyllabusCatalog.json')
      .then((res) => res.json())
      .then((data) => {
        if (data && data[courseCode]) setLiveCatalog(data[courseCode]);
      })
      .catch(() => {});
  }, [courseCode]);

  const catalogData = useMemo(() => {
    return (
      liveCatalog ||
      W3SCHOOLS_SYLLABUS_CATALOG[courseCode] || {
        code: courseCode,
        title: subject.name,
        isLab: (subject.name || '').toLowerCase().includes('lab'),
        cos: subject.courseOutcomes || [],
        textbooks: subject.textbooks || [],
        references: subject.references || [],
        units: (subject.syllabus && subject.syllabus.length > 0
          ? subject.syllabus
          : [`Unit I: Core Foundations of ${subject.name}`]
        ).map((s, idx) => ({
          id: `unit-${idx + 1}`,
          unitNumber: `Unit ${idx + 1}`,
          title: s.includes(':') ? s.split(':')[0].trim() : `Unit ${idx + 1}`,
          topicTitle: s.includes(':') ? s.split(':').slice(1).join(':').trim() : s,
          summary: s,
          sections: [
            { title: `Core Concepts of Unit ${idx + 1}`, content: `Syllabus topics: ${s}` },
          ],
        })),
      }
    );
  }, [liveCatalog, courseCode, subject]);

  const units = catalogData.units || [];
  const [selectedUnitIndex, setSelectedUnitIndex] = useState(() => {
    if (initialUnitId && units.length > 0) {
      const idx = units.findIndex((u) => u.id === initialUnitId);
      return idx >= 0 ? idx : 0;
    }
    return 0;
  });

  const activeUnit = units[selectedUnitIndex] || units[0] || {
    id: 'unit-1',
    unitNumber: 'Unit 1',
    title: 'Unit 1',
    topicTitle: subject.name,
    summary: subject.description || '',
    sections: [],
  };

  // Reading Experience State
  const [readingView, setReadingView] = useState('smart'); // 'smart' | 'original' | 'enhanced'
  const [learningMode, setLearningMode] = useState('detailed');
  const [activeTool, setActiveTool] = useState('reader'); // 'reader' | 'visualizer' | 'flashcards' | 'cheatSheet' | 'solver' | 'visuals' | 'problems'
  const [readerTheme, setReaderTheme] = useState('paper'); // 'paper' | 'oled' | 'sepia'
  const [fontSize, setFontSize] = useState('medium');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [chapterDrawerOpen, setChapterDrawerOpen] = useState(false);
  const [noteSearchQuery, setNoteSearchQuery] = useState('');
  const [copiedNotes, setCopiedNotes] = useState(false);

  // Persisted Unit Note Payload (from Supabase / IndexedDB / Benchmark)
  const [unitNoteRecord, setUnitNoteRecord] = useState(null);
  const [loadingNote, setLoadingNote] = useState(false);
  const [streamingMd, setStreamingMd] = useState('');
  const [genProgress, setGenProgress] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const abortGenRef = useRef(null);

  // Student Continuity State
  const [studentState, setStudentState] = useState(null);
  const [completedUnits, setCompletedUnits] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(`lumixora_unit_progress_${subject.id}`) || '{}');
    } catch {
      return {};
    }
  });

  // Selection -> Context AI Assistant / Highlight / Error Report
  const [selectedExcerpt, setSelectedExcerpt] = useState('');
  const [selectionBarPos, setSelectionBarPos] = useState(null);
  const [aiAssistantOpen, setAiAssistantOpen] = useState(false);
  const [founderStudioOpen, setFounderStudioOpen] = useState(false);

  // Error Report Modal
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [errorCategory, setErrorCategory] = useState('factual_or_math');
  const [errorDescription, setErrorDescription] = useState('');
  const [errorSubmittedMsg, setErrorSubmittedMsg] = useState('');

  // Legacy PDF Modal (Fixed prop compatibility: viewingUrl)
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewingUrl, setViewingUrl] = useState('');
  const [viewingTitle, setViewingTitle] = useState('Academic Note');

  // Existing Tool States (Visualizer, Flashcards, Quiz, Solver, Flowcharts, Audio)
  const [quizAnswers, setQuizAnswers] = useState({});
  const [revealedSolutions, setRevealedSolutions] = useState({});
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [cardStats, setCardStats] = useState({ known: 0, review: 0 });
  const [matrixA11, setMatrixA11] = useState(1.5);
  const [matrixA12, setMatrixA12] = useState(0.5);
  const [matrixA21, setMatrixA21] = useState(0.0);
  const [matrixA22, setMatrixA22] = useState(1.2);
  const [vectorX, setVectorX] = useState(1.0);
  const [vectorY, setVectorY] = useState(1.0);
  const [lmvtA, setLmvtA] = useState(-1.5);
  const [lmvtB, setLmvtB] = useState(2.0);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [solverInput, setSolverInput] = useState('');
  const [solverResult, setSolverResult] = useState(null);
  const [isSolving, setIsSolving] = useState(false);

  const readerContainerRef = useRef(null);
  const printableBodyRef = useRef(null);
  const mermaidRef = useRef(null);

  // Load Student Continuity State
  useEffect(() => {
    loadStudentAcademyState(user?.email).then((st) => {
      setStudentState(st);
      if (st?.preferred_learning_mode) setLearningMode(st.preferred_learning_mode);
    });
  }, [user?.email]);

  // Load Published/Verified Unit Note (or Verified Benchmark Unit)
  useEffect(() => {
    let active = true;
    async function fetchUnitContent() {
      setLoadingNote(true);
      setStreamingMd('');
      const stored = await loadAcademyUnitNote(subject.id, activeUnit.id, isFounder);
      if (!active) return;
      if (stored) {
        setUnitNoteRecord(stored);
        if (stored.import_mode === 'preserve_original' && !stored.smart_markdown) {
          setReadingView('original');
        } else {
          setReadingView('smart');
        }
      } else {
        const benchmark = findVerifiedBenchmarkUnit(subject, activeUnit);
        setUnitNoteRecord(benchmark);
        setReadingView('smart');
      }
      setLoadingNote(false);
    }
    fetchUnitContent();
    return () => {
      active = false;
    };
  }, [subject, activeUnit.id, isFounder]);

  // Save last reading unit automatically
  useEffect(() => {
    if (subject?.id && activeUnit?.id) {
      saveStudentAcademyState(user?.email, {
        last_subject_id: subject.id,
        last_unit_id: activeUnit.id,
      });
    }
  }, [subject?.id, activeUnit?.id, user?.email]);

  // Stop narration when switching unit
  useEffect(() => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setIsPlayingAudio(false);
    setFlashcardIndex(0);
    setIsFlipped(false);
  }, [activeUnit?.id]);

  // Render Mermaid Flowchart in Tools -> Flowcharts
  useEffect(() => {
    if (activeUnit?.flowchart && activeTool === 'visuals') {
      try {
        mermaid.initialize({
          startOnLoad: false,
          theme: readerTheme === 'paper' ? 'default' : readerTheme === 'sepia' ? 'neutral' : 'dark',
          securityLevel: 'strict',
          flowchart: { useMaxWidth: true, htmlLabels: false, curve: 'basis' },
        });
      } catch {}
      const timer = setTimeout(async () => {
        try {
          if (mermaidRef.current) {
            mermaidRef.current.innerHTML = '';
            const { svg } = await mermaid.render(`mm_${Date.now()}`, activeUnit.flowchart);
            if (mermaidRef.current) mermaidRef.current.innerHTML = svg;
          }
        } catch {}
      }, 80);
      return () => clearTimeout(timer);
    }
  }, [activeUnit?.id, activeUnit?.flowchart, activeTool, readerTheme]);

  // Construct Fallback Markdown from catalog sections if no custom/benchmark markdown exists yet
  const fallbackCatalogMarkdown = useMemo(() => {
    if (!activeUnit) return '';
    const lines = [
      `# ${activeUnit.unitNumber}: ${activeUnit.topicTitle || activeUnit.title}`,
      '',
      `> **Official Syllabus Topics:** ${activeUnit.summary || subject.description || 'Core Curriculum'}`,
      '',
      '---',
      '',
    ];
    if (activeUnit.formulaRibbon?.length) {
      lines.push('## Key Formulas & Rules', '', '| Formula | Name | Exam Note |', '| :--- | :--- | :--- |');
      activeUnit.formulaRibbon.forEach((f) => {
        lines.push(`| $${f.formula}$ | **${f.name}** | ${f.note || ''} |`);
      });
      lines.push('', '---', '');
    }
    (activeUnit.sections || []).forEach((sec, idx) => {
      lines.push(`## ${idx + 1}. ${sec.title}`, '', sec.content || '', '');
    });
    if (activeUnit.sampleCode) {
      lines.push('## Interactive Verification Code', '', '```python', activeUnit.sampleCode, '```', '');
    }
    return lines.join('\n');
  }, [activeUnit, subject.description]);

  // Active Markdown displayed in continuous reader
  const displayedMarkdown = useMemo(() => {
    if (streamingMd) return streamingMd;
    if (readingView === 'enhanced') {
      const variant = unitNoteRecord?.mode_variants_json?.[learningMode];
      if (variant) return variant;
      if (unitNoteRecord?.ai_enhanced_markdown) return unitNoteRecord.ai_enhanced_markdown;
    }
    if (unitNoteRecord?.smart_markdown) return unitNoteRecord.smart_markdown;
    return fallbackCatalogMarkdown;
  }, [streamingMd, readingView, learningMode, unitNoteRecord, fallbackCatalogMarkdown]);

  // Extract headings from displayed markdown for Collapsible Chapter/Topic Index
  const tableOfContents = useMemo(() => {
    const out = [];
    const lines = (displayedMarkdown || '').split('\n');
    for (const ln of lines) {
      const m = ln.match(/^(#{1,3})\s+(.+)$/);
      if (m) {
        const text = m[2].replace(/[*`$]/g, '').trim();
        const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        out.push({ level: m[1].length, text, id });
      }
    }
    return out;
  }, [displayedMarkdown]);

  // Filtered Markdown when student searches inside notes
  const searchMatchedSections = useMemo(() => {
    const q = noteSearchQuery.trim().toLowerCase();
    if (!q) return [];
    return tableOfContents.filter((h) => h.text.toLowerCase().includes(q));
  }, [noteSearchQuery, tableOfContents]);

  // Generate AI Unit Notes (Topic-by-topic with SSE streaming — never overwrites verified original!)
  const handleGenerateUnitNotes = async (targetMode = learningMode) => {
    if (isGenerating) return;
    setIsGenerating(true);
    setStreamingMd('');
    setActiveTool('reader');
    abortGenRef.current = new AbortController();

    try {
      let resultMd = '';
      if (unitNoteRecord?.smart_markdown && targetMode !== 'detailed') {
        // Generate or enhance mode variant on top of verified source notes cleanly
        setGenProgress({ currentIndex: 1, totalSteps: 1, topicTitle: `Adapting verified notes to ${targetMode} mode...` });
        resultMd = await smartFormatExtractedNotes({
          extractedMarkdown: unitNoteRecord.smart_markdown,
          extractedImages: unitNoteRecord.extracted_images_json || [],
          subject,
          unitTitle: `${activeUnit.unitNumber}: ${activeUnit.topicTitle || activeUnit.title}`,
          mode: 'ai_enhanced',
          onToken: (partial) => setStreamingMd(partial),
          signal: abortGenRef.current.signal,
        });
      } else {
        resultMd = await generateStructuredUnitNotes({
          institution,
          scheme: subject.scheme || 'Scheme-2026',
          branch: subject.branch || 'CSE',
          semester: subject.semester || 'Sem 1',
          subject,
          unit: activeUnit,
          learningMode: targetMode,
          onTopicProgress: (p) => setGenProgress(p),
          onStreamUpdate: (partial) => setStreamingMd(partial),
          signal: abortGenRef.current.signal,
        });
      }

      if (resultMd && !abortGenRef.current.signal.aborted) {
        const baseRecord = unitNoteRecord || {
          institution,
          scheme: subject.scheme || 'Scheme-2026',
          branch: subject.branch || 'CSE',
          semester: subject.semester || 'Sem 1',
          subject_id: subject.id,
          subject_code: subject.code || 'SUB',
          subject_name: subject.name,
          unit_id: activeUnit.id,
          unit_number: activeUnit.unitNumber,
          unit_title: activeUnit.topicTitle || activeUnit.title,
          official_syllabus: activeUnit.summary || '',
          source_type: 'ai_generated',
          status: isFounder ? 'published' : 'draft',
        };
        const updatedRecord = {
          ...baseRecord,
          smart_markdown: baseRecord.smart_markdown || resultMd,
          ai_enhanced_markdown: targetMode === 'detailed' && !baseRecord.smart_markdown ? baseRecord.ai_enhanced_markdown || '' : resultMd,
          mode_variants_json: {
            ...(baseRecord.mode_variants_json || {}),
            [targetMode]: resultMd,
          },
        };
        setUnitNoteRecord(updatedRecord);
        setReadingView(targetMode === 'detailed' && !baseRecord.smart_markdown ? 'smart' : 'enhanced');
        setStreamingMd('');
        await saveAcademyUnitNote(updatedRecord, user?.email || 'scholar@lumixora.in', user?.role || 'user', `Generated ${targetMode} notes`);
        awardXP?.(15, 'Comprehensive Unit Notes Generated!');
      }
    } catch (err) {
      if (err?.name !== 'AbortError') {
        console.error('AI generation error:', err);
      }
    } finally {
      setIsGenerating(false);
      setGenProgress(null);
    }
  };

  // Text selection listener for floating Context AI Assistant & Highlights
  const handleReaderMouseUp = () => {
    const sel = window.getSelection?.();
    const txt = sel?.toString().trim() || '';
    if (txt.length >= 6 && txt.length <= 2000) {
      setSelectedExcerpt(txt);
      try {
        const rect = sel.getRangeAt(0).getBoundingClientRect();
        setSelectionBarPos({
          top: Math.max(64, rect.top - 48),
          left: Math.min(window.innerWidth - 320, Math.max(16, rect.left)),
        });
      } catch {
        setSelectionBarPos(null);
      }
    } else {
      setSelectionBarPos(null);
    }
  };

  // Bookmark & Highlight Actions
  const isBookmarked = Boolean(
    (studentState?.bookmarks_json || []).some((b) => b.subjectId === subject.id && b.unitId === activeUnit.id)
  );

  const handleToggleBookmark = async () => {
    const existing = studentState?.bookmarks_json || [];
    const next = isBookmarked
      ? existing.filter((b) => !(b.subjectId === subject.id && b.unitId === activeUnit.id))
      : [
          {
            subjectId: subject.id,
            subjectCode: subject.code,
            unitId: activeUnit.id,
            unitTitle: activeUnit.topicTitle || activeUnit.title,
            savedAt: new Date().toISOString(),
          },
          ...existing,
        ];
    const updated = await saveStudentAcademyState(user?.email, { bookmarks_json: next });
    setStudentState(updated);
  };

  const handleSaveHighlight = async () => {
    if (!selectedExcerpt) return;
    const key = `${subject.id}::${activeUnit.id}`;
    const currentList = studentState?.highlights_json?.[key] || [];
    const nextMap = {
      ...(studentState?.highlights_json || {}),
      [key]: [{ text: selectedExcerpt, savedAt: new Date().toISOString() }, ...currentList].slice(0, 30),
    };
    const updated = await saveStudentAcademyState(user?.email, { highlights_json: nextMap });
    setStudentState(updated);
    setSelectionBarPos(null);
  };

  const toggleUnitComplete = async (unitId) => {
    const updated = { ...completedUnits, [unitId]: !completedUnits[unitId] };
    setCompletedUnits(updated);
    try {
      localStorage.setItem(`lumixora_unit_progress_${subject.id}`, JSON.stringify(updated));
    } catch {}
    await saveStudentAcademyState(user?.email, {
      completed_units_json: { ...(studentState?.completed_units_json || {}), [`${subject.id}::${unitId}`]: updated[unitId] },
    });
    if (!completedUnits[unitId]) awardXP?.(25, 'Unit Study Milestone Completed!');
  };

  const toggleAudioNarration = () => {
    if (isPlayingAudio) {
      window.speechSynthesis?.cancel();
      setIsPlayingAudio(false);
      return;
    }
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const narrationText = `${subject.name}, ${activeUnit.unitNumber}: ${activeUnit.topicTitle || activeUnit.title}. ${cleanSpeechText(displayedMarkdown.slice(0, 1200))}`;
    const u = new SpeechSynthesisUtterance(narrationText);
    u.onend = () => setIsPlayingAudio(false);
    u.onerror = () => setIsPlayingAudio(false);
    window.speechSynthesis.speak(u);
    setIsPlayingAudio(true);
  };

  const toggleFullscreen = () => {
    if (!readerContainerRef.current) return;
    if (!document.fullscreenElement) {
      readerContainerRef.current.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Real SymPy Numerical Solver
  const handleSolveNumerical = async (e) => {
    e.preventDefault();
    const query = solverInput.trim();
    if (!query) return;
    setIsSolving(true);
    try {
      const symRes = await verifyMathViaSymPy({ expression: query });
      if (symRes?.ok && (symRes.steps || symRes.boxedAnswer || symRes.boxedConclusion)) {
        setSolverResult({
          verified: true,
          steps: symRes.steps || [`Symbolic Expression: ${symRes.formula || query}`, `Simplified: ${symRes.simplified || ''}`],
          finalAns: symRes.boxedConclusion || symRes.boxedAnswer,
          tips: 'Verified deterministically using SymPy symbolic algebra engine.',
        });
      } else {
        setSolverResult({
          verified: false,
          steps: [
            `1. Governing relation & boundary assumptions extracted for: "${query}".`,
            `2. Apply standard symbolic or physical conservation law with consistent SI units.`,
            `3. Check local Python server (/lumina-api/notes/verify-math) or use AI Context Solver for natural-language derivations.`,
          ],
          finalAns: 'Run expression syntax (e.g. "solve x^2 - 5*x + 6 = 0" or "d/dx [x^3 - 3*x]") for SymPy exact verification.',
          tips: 'Include explicit operators (*, ^) for exact symbolic checking.',
        });
      }
      awardXP?.(15, 'Numerical Verification Complete!');
    } finally {
      setIsSolving(false);
    }
  };

  const handleOpenPdfModal = (title, url) => {
    const unitNum = selectedUnitIndex + 1;
    const matchNote = subject?.notes?.find(
      (n) =>
        n.unit?.toLowerCase().includes(`unit ${unitNum}`) ||
        n.title?.toLowerCase().includes(`unit ${unitNum}`)
    );
    const targetUrl = url || unitNoteRecord?.original_document_url || matchNote?.fileUrl || subject?.notes?.[0]?.fileUrl || '';
    if (!targetUrl) return;
    setViewingTitle(title || matchNote?.title || `${subject.code} Course Notes`);
    setViewingUrl(targetUrl);
    setViewerOpen(true);
  };

  const handleSubmitErrorReport = async (e) => {
    e.preventDefault();
    if (!errorDescription.trim()) return;
    await submitAcademicErrorReport({
      subjectId: subject.id,
      subjectName: subject.name,
      unitId: activeUnit.id,
      unitTitle: `${activeUnit.unitNumber}: ${activeUnit.topicTitle || activeUnit.title}`,
      quotedExcerpt: selectedExcerpt,
      issueCategory: errorCategory,
      description: errorDescription,
      reporterEmail: user?.email,
      reporterName: user?.name || user?.displayName,
    });
    setErrorSubmittedMsg('Submitted to Founder Academic Review queue. Thank you!');
    setErrorDescription('');
    setTimeout(() => {
      setErrorSubmittedMsg('');
      setErrorModalOpen(false);
    }, 1500);
  };

  // True Editorial Themes (Clean Paper, Midnight OLED, Warm Book)
  const themeStyles = {
    paper: {
      outer: 'bg-[#FFFFFF] text-[#172633] border-[#BDBDBD]',
      chrome: 'bg-[#F7F8FA] border-[#BDBDBD] text-[#172633]',
      subtle: 'text-[#626975]',
      btn: 'bg-[#FFFFFF] hover:bg-[#EAEAEA] border-[#BDBDBD] text-[#172633]',
      activePill: 'bg-[#004B8D] text-white',
    },
    oled: {
      outer: 'bg-[#0a0d13] text-[#e5e7eb] border-white/10',
      chrome: 'bg-[#0f1520] border-white/10 text-gray-200',
      subtle: 'text-gray-400',
      btn: 'bg-white/5 hover:bg-white/10 border-white/10 text-gray-300',
      activePill: 'bg-teal-500 text-black font-bold',
    },
    sepia: {
      outer: 'bg-[#fbf7ee] text-[#2b1f11] border-[#e2d6b5]',
      chrome: 'bg-[#f4ecd8] border-[#d8c89f] text-[#2b1f11]',
      subtle: 'text-[#705c43]',
      btn: 'bg-[#efe4c8] hover:bg-[#e5d6b0] border-[#d8c89f] text-[#2b1f11]',
      activePill: 'bg-[#433422] text-[#fbf7ee]',
    },
  }[readerTheme];

  const formulaSheetRows = unitNoteRecord?.formula_sheet_json?.length
    ? unitNoteRecord.formula_sheet_json
    : (activeUnit.formulaRibbon || []).map((f) => ({ name: f.name, latex: f.formula, note: f.note }));

  const examBank = unitNoteRecord?.exam_bank_json || {};
  const highlightsForUnit = studentState?.highlights_json?.[`${subject.id}::${activeUnit.id}`] || [];

  // Sandbox computations preserved
  const transformedX = (matrixA11 * vectorX + matrixA12 * vectorY).toFixed(2);
  const transformedY = (matrixA21 * vectorX + matrixA22 * vectorY).toFixed(2);
  const matrixDet = (matrixA11 * matrixA22 - matrixA12 * matrixA21).toFixed(2);
  const matrixTrace = (matrixA11 + matrixA22).toFixed(2);
  const f_curve = (x) => Math.pow(x, 3) - 3 * x;
  const fA = f_curve(lmvtA);
  const fB = f_curve(lmvtB);
  const secantSlope = lmvtB !== lmvtA ? (fB - fA) / (lmvtB - lmvtA) : 0;
  const c_sq = (secantSlope + 3) / 3;
  const c_val = c_sq >= 0 ? Math.sqrt(c_sq).toFixed(2) : 'Complex';
  const flashcards = activeUnit.flashcards || [
    { front: `Core principle of ${activeUnit.topicTitle || activeUnit.title}?`, back: activeUnit.summary || 'Refer to verified definitions and equations in Smart Notes.' },
  ];

  return (
    <div ref={readerContainerRef} className={`learning-hub-theme pb-20 animate-fade-in rounded-2xl p-4 sm:p-6 ${isFullscreen ? 'overflow-y-auto bg-[#EAEAEA]' : ''}`}>
      {/* Minimal Editorial Top Header */}
      <div className="max-w-[960px] mx-auto mb-5 flex flex-col gap-3 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="w-9 h-9 rounded-[8px] bg-[#FFFFFF] border border-[#BDBDBD] flex items-center justify-center text-[#172633] hover:border-[#004B8D] cursor-pointer shrink-0"
              title="Back to Curriculum Explorer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] text-[#626975] flex-wrap">
                <button type="button" onClick={onBack} className="hover:text-[#004B8D] cursor-pointer">Resource Academy</button>
                <ChevronRight className="w-3 h-3" />
                <button type="button" onClick={() => onNavigateBranchSem?.(subject.branch, subject.semester)} className="hover:text-[#004B8D] cursor-pointer">
                  {subject.branch} · {subject.semester}
                </button>
                <ChevronRight className="w-3 h-3" />
                <span className="text-[#004B8D] font-semibold">{subject.code}</span>
              </div>
              <h1 className="text-lg sm:text-xl font-extrabold text-[#172633] truncate">{subject.name}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {onSwitchTab && (
              <button
                type="button"
                onClick={() => onSwitchTab('simulations')}
                className="px-3 py-1.5 rounded-[6px] bg-[#FFFFFF] hover:bg-[#EAEAEA] border border-[#BDBDBD] text-xs font-semibold text-[#172633] flex items-center gap-1.5 cursor-pointer"
                title="Open Interactive STEM Labs"
              >
                <FlaskConical className="w-3.5 h-3.5 text-[#004B8D]" />
                <span className="hidden sm:inline">Interactive Labs</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setPostNotesOpen(true)}
              className="px-3 py-1.5 rounded-[6px] bg-[#004B8D] hover:bg-[#003b70] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Post / Drive Link</span>
            </button>
            <button
              type="button"
              onClick={() => setAiAssistantOpen(true)}
              className="px-3 py-1.5 rounded-[6px] bg-[#FF6600] hover:bg-[#e55b00] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Professor</span>
            </button>
            {isFounder && (
              <button
                type="button"
                onClick={() => setFounderStudioOpen((v) => !v)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                  founderStudioOpen ? 'bg-amber-400 text-black border-amber-300' : 'bg-white/5 border-white/15 text-gray-200'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>{founderStudioOpen ? 'Close Studio' : 'Founder Studio'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Founder Publishing Studio (Inline when toggled by Founder) */}
        {founderStudioOpen && isFounder && (
          <FounderPublishingStudio
            user={user}
            subject={subject}
            unit={activeUnit}
            currentNoteRecord={unitNoteRecord}
            onNoteSaved={(saved) => setUnitNoteRecord(saved)}
            onClose={() => setFounderStudioOpen(false)}
          />
        )}

        {/* Primary Document Container (960px Optimal Editorial Width) */}
        <div className={`rounded-2xl border shadow-xl overflow-hidden transition-colors ${themeStyles.outer}`}>
          {/* Minimal Reading Toolbar */}
          <div className={`px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2 ${themeStyles.chrome}`}>
            {/* Left: Collapsible Chapter Index + 3 Primary Reading Modes */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => setChapterDrawerOpen(true)}
                className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${themeStyles.btn}`}
              >
                <List className="w-3.5 h-3.5" />
                <span>Chapters ({selectedUnitIndex + 1}/{units.length})</span>
              </button>

              <div className="h-4 w-px bg-current opacity-15 mx-0.5" />

              {[
                { id: 'smart', label: 'Smart Notes' },
                { id: 'original', label: 'Original Document' },
                { id: 'enhanced', label: 'AI Enhanced' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => { setActiveTool('reader'); setReadingView(m.id); }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                    activeTool === 'reader' && readingView === m.id ? themeStyles.activePill : `${themeStyles.btn} border`
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Right: Search, Themes, Font Size, Audio, Bookmark, PDF, Mark Studied, Report Error */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <div className="relative hidden md:block">
                <Search className="w-3 h-3 absolute left-2.5 top-1/2 -translate-y-1/2 opacity-50" />
                <input
                  type="text"
                  value={noteSearchQuery}
                  onChange={(e) => setNoteSearchQuery(e.target.value)}
                  placeholder="Jump to heading..."
                  className={`pl-7 pr-2 py-1 rounded-lg border text-xs w-36 outline-none bg-transparent`}
                />
              </div>

              {/* Theme Switcher */}
              <div className="flex items-center rounded-lg border border-current/15 overflow-hidden text-[11px] font-semibold">
                <button type="button" onClick={() => setReaderTheme('paper')} className={`px-2 py-1 cursor-pointer ${readerTheme === 'paper' ? themeStyles.activePill : ''}`} title="Clean Paper">Paper</button>
                <button type="button" onClick={() => setReaderTheme('oled')} className={`px-2 py-1 cursor-pointer ${readerTheme === 'oled' ? themeStyles.activePill : ''}`} title="Midnight OLED">OLED</button>
                <button type="button" onClick={() => setReaderTheme('sepia')} className={`px-2 py-1 cursor-pointer ${readerTheme === 'sepia' ? themeStyles.activePill : ''}`} title="Warm Book Sepia">Sepia</button>
              </div>

              {/* Font Size */}
              <select
                value={fontSize}
                onChange={(e) => setFontSize(e.target.value)}
                className={`px-2 py-1 rounded-lg border text-[11px] font-semibold bg-transparent cursor-pointer`}
                title="Adjust reading font size"
              >
                <option value="small" className="text-black">A-</option>
                <option value="medium" className="text-black">A</option>
                <option value="large" className="text-black">A+</option>
              </select>

              <button type="button" onClick={toggleAudioNarration} className={`p-1.5 rounded-lg border cursor-pointer ${themeStyles.btn}`} title="Audio Narration">
                {isPlayingAudio ? <VolumeX className="w-3.5 h-3.5 text-rose-500" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>

              <button type="button" onClick={handleToggleBookmark} className={`p-1.5 rounded-lg border cursor-pointer ${themeStyles.btn}`} title="Bookmark Unit">
                {isBookmarked ? <BookmarkCheck className="w-3.5 h-3.5 text-amber-500" /> : <Bookmark className="w-3.5 h-3.5" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(displayedMarkdown);
                  setCopiedNotes(true);
                  setTimeout(() => setCopiedNotes(false), 1800);
                }}
                className={`p-1.5 rounded-lg border cursor-pointer ${themeStyles.btn}`}
                title="Copy Markdown Content"
              >
                {copiedNotes ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              </button>

              <button
                type="button"
                onClick={() =>
                  exportAcademicNotesToPdf({
                    sourceElement: printableBodyRef.current,
                    subject,
                    unit: activeUnit,
                    institution,
                    scheme: subject.scheme || 'Scheme-2026',
                    scholarName: user?.name || user?.displayName || 'Scholar',
                  })
                }
                className="px-2.5 py-1 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                title="Download Formatted Academic PDF"
              >
                <Download className="w-3.5 h-3.5" />
                <span>PDF</span>
              </button>

              <button type="button" onClick={toggleFullscreen} className={`p-1.5 rounded-lg border cursor-pointer ${themeStyles.btn}`} title="Fullscreen">
                {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>

              <button type="button" onClick={() => setErrorModalOpen(true)} className={`p-1.5 rounded-lg border cursor-pointer ${themeStyles.btn}`} title="Report Academic Error">
                <Flag className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Search Matches Quick Jump Strip */}
          {searchMatchedSections.length > 0 && (
            <div className={`px-4 py-2 border-b text-xs flex items-center gap-2 flex-wrap ${themeStyles.chrome}`}>
              <span className="font-semibold opacity-70">Matches:</span>
              {searchMatchedSections.map((h, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-2 py-0.5 rounded bg-teal-500/15 text-teal-600 dark:text-teal-300 font-semibold cursor-pointer"
                >
                  {h.text}
                </button>
              ))}
            </div>
          )}

          {/* Preserved Learning Tools Bar (Separate from Continuous Reading Pane) */}
          <div className={`px-4 py-2 border-b flex items-center justify-between gap-2 flex-wrap text-xs ${themeStyles.chrome}`}>
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { id: 'reader', label: 'Continuous Notes', icon: BookOpen },
                { id: 'visualizer', label: '2D Sandbox', icon: Sliders },
                { id: 'flashcards', label: 'Flashcards', icon: Layers },
                { id: 'cheatSheet', label: '2-Min Cheat Sheet', icon: FileCheck2 },
                { id: 'solver', label: 'SymPy Solver', icon: Calculator },
                { id: 'visuals', label: 'Flowcharts', icon: GitFork },
                { id: 'problems', label: 'Solved Problems', icon: CheckSquare },
              ].map((tool) => {
                const Icon = tool.icon;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => setActiveTool(tool.id)}
                    className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1.5 cursor-pointer ${
                      activeTool === tool.id ? themeStyles.activePill : 'opacity-75 hover:opacity-100'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tool.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => toggleUnitComplete(activeUnit.id)}
              className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                completedUnits[activeUnit.id]
                  ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-500/40'
                  : `${themeStyles.btn} border`
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{completedUnits[activeUnit.id] ? 'Studied ✓' : 'Mark as Studied'}</span>
            </button>
          </div>

          {/* 5 AI Learning Modes Selector + Multi-Stage Generation Bar (Only visible in Reader View) */}
          {activeTool === 'reader' && (
            <div className={`px-5 py-2.5 border-b flex flex-wrap items-center justify-between gap-2 text-xs ${themeStyles.chrome}`}>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-semibold opacity-70 mr-1">Learning Mode:</span>
                {LEARNING_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    title={m.desc}
                    onClick={() => {
                      setLearningMode(m.id);
                      saveStudentAcademyState(user?.email, { preferred_learning_mode: m.id });
                      if (m.id !== 'detailed') setReadingView('enhanced');
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                      learningMode === m.id ? themeStyles.activePill : `${themeStyles.btn} border`
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                {isGenerating ? (
                  <button
                    type="button"
                    onClick={() => abortGenRef.current?.abort()}
                    className="px-3 py-1 rounded-lg bg-rose-500/20 text-rose-500 border border-rose-500/40 text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <StopCircle className="w-3.5 h-3.5" /> Stop Generating
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleGenerateUnitNotes(learningMode)}
                    className="px-3 py-1 rounded-lg bg-teal-500/15 hover:bg-teal-500/25 border border-teal-500/35 text-teal-600 dark:text-teal-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Bot className="w-3.5 h-3.5" />
                    <span>
                      {unitNoteRecord?.mode_variants_json?.[learningMode]
                        ? `Regenerate (${LEARNING_MODES.find((m) => m.id === learningMode)?.label})`
                        : unitNoteRecord?.smart_markdown && learningMode !== 'detailed'
                        ? `Adapt to ${LEARNING_MODES.find((m) => m.id === learningMode)?.label}`
                        : 'Generate Complete Unit Notes'}
                    </span>
                  </button>
                )}

                {subject?.notes?.length > 0 && (
                  <button
                    type="button"
                    onClick={() => handleOpenPdfModal(`${subject.code} Exam Bank & Original Notes`, '')}
                    className={`px-2.5 py-1 rounded-lg border text-xs font-semibold flex items-center gap-1 cursor-pointer ${themeStyles.btn}`}
                  >
                    <Eye className="w-3.5 h-3.5" /> Exam Bank PDF
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Streaming Generation Live Progress Indicator */}
          {genProgress && (
            <div className="px-5 py-2 bg-teal-500/10 border-b border-teal-500/20 text-xs text-teal-600 dark:text-teal-300 flex items-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0" />
              <span>
                Pipeline Stage {genProgress.currentIndex}/{genProgress.totalSteps}:{' '}
                <strong>{genProgress.topicTitle}</strong>
              </span>
            </div>
          )}

          {/* MAIN CONTENT BODY */}
          <div className="p-6 sm:p-10 md:px-14" onMouseUp={handleReaderMouseUp}>
            {activeTool === 'reader' && (
              <div ref={printableBodyRef} id="study-guide-reading-pane">
                {/* Original Document Native PDF.js Reader */}
                {readingView === 'original' ? (
                  <div className="space-y-4">
                    <NativePdfReader
                      pdfUrl={unitNoteRecord?.original_document_url || subject?.notes?.[0]?.fileUrl || ''}
                      title={`${subject.code} — ${activeUnit.unitNumber} Original Document`}
                      theme={readerTheme}
                    />
                    {unitNoteRecord?.extracted_images_json?.length > 0 && (
                      <div className="pt-4 border-t border-current/10 space-y-3">
                        <h3 className="text-sm font-bold">Preserved Visual Figures ({unitNoteRecord.extracted_images_json.length})</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {unitNoteRecord.extracted_images_json.map((img) => (
                            <figure key={img.id} className="rounded-xl border border-current/15 overflow-hidden p-2">
                              <img src={img.dataUrl} alt={img.caption} className="max-h-64 w-auto mx-auto object-contain" />
                              <figcaption className="text-xs opacity-80 pt-2 text-center">
                                {img.caption} (Page {img.page})
                              </figcaption>
                            </figure>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  /* Continuous ChatGPT-Grade Markdown + KaTeX + SVG Diagrams Document */
                  <div className="space-y-8">
                    {readingView === 'enhanced' && (
                      <div className="px-4 py-2.5 rounded-xl border border-teal-500/30 bg-teal-500/10 text-xs flex items-center justify-between gap-2">
                        <span>
                          Viewing <strong>{LEARNING_MODES.find((m) => m.id === learningMode)?.label}</strong>{' '}
                          {unitNoteRecord?.smart_markdown ? '(Verified original notes remain safely preserved)' : ''}
                        </span>
                      </div>
                    )}

                    {loadingNote ? (
                      <div className="py-16 text-center text-xs opacity-70">Loading verified academic notes...</div>
                    ) : (
                      <AcademicMarkdownRenderer
                        markdown={displayedMarkdown}
                        extractedImages={unitNoteRecord?.extracted_images_json || []}
                        theme={readerTheme}
                        fontSize={fontSize}
                      />
                    )}

                    {/* Student Saved Highlights for this Unit */}
                    {highlightsForUnit.length > 0 && (
                      <div className="pt-6 border-t border-current/15 space-y-2">
                        <h3 className="text-sm font-bold">Your Saved Highlights ({highlightsForUnit.length})</h3>
                        <ul className="space-y-1.5 text-xs">
                          {highlightsForUnit.map((h, i) => (
                            <li key={i} className="pl-3 border-l-2 border-amber-400 opacity-90 italic">
                              &ldquo;{h.text}&rdquo;
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* End-of-Unit Examination Preparation System */}
                    {(examBank.twoMark?.length > 0 || examBank.fiveAndTenMark?.length > 0 || activeUnit.microQuiz?.length > 0) && (
                      <section className="pt-8 border-t border-current/15 space-y-6">
                        <h2 className="text-xl font-extrabold">Examination Preparation Bank</h2>

                        {examBank.twoMark?.length > 0 && (
                          <div className="space-y-3">
                            <h3 className="text-base font-bold">Short Answer Questions (2 Marks)</h3>
                            <div className="space-y-3">
                              {examBank.twoMark.map((item, idx) => (
                                <div key={idx} className="pb-3 border-b border-current/10 text-sm space-y-1">
                                  <div className="flex items-center justify-between gap-2">
                                    <strong>{idx + 1}. {item.q}</strong>
                                    <span className="text-[10px] px-2 py-0.5 rounded border border-current/20 opacity-75 shrink-0">{item.tag}</span>
                                  </div>
                                  <p className="opacity-85">{item.a}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {examBank.fiveAndTenMark?.length > 0 && (
                          <div className="space-y-3">
                            <h3 className="text-base font-bold">Long &amp; Analytical Questions (5 / 10 Marks)</h3>
                            <div className="space-y-3">
                              {examBank.fiveAndTenMark.map((item, idx) => (
                                <div key={idx} className="p-4 rounded-xl border border-current/15 text-sm space-y-1.5">
                                  <div className="flex items-center justify-between gap-2">
                                    <strong>{idx + 1}. {item.q}</strong>
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-500/15 text-teal-600 dark:text-teal-300 shrink-0">
                                      {item.marks} · {item.tag}
                                    </span>
                                  </div>
                                  <p className="text-xs whitespace-pre-line opacity-85">{item.outline}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {examBank.unsolvedPractice?.length > 0 && (
                          <div className="space-y-2">
                            <h3 className="text-base font-bold">Unsolved Practice Numericals [AI Practice]</h3>
                            <ol className="list-decimal pl-5 space-y-1.5 text-sm opacity-90">
                              {examBank.unsolvedPractice.map((p, i) => <li key={i}>{p}</li>)}
                            </ol>
                          </div>
                        )}

                        {/* Unit Mock Active Recall Quiz */}
                        {activeUnit.microQuiz?.length > 0 && (
                          <div className="space-y-3 pt-4">
                            <h3 className="text-base font-bold flex items-center gap-2">
                              <QuizIcon className="w-4 h-4 text-teal-500" /> Unit Mock Self-Check
                            </h3>
                            {activeUnit.microQuiz.map((quiz, qIdx) => {
                              const answerKey = `${activeUnit.id}_${qIdx}`;
                              const curr = quizAnswers[answerKey];
                              return (
                                <div key={qIdx} className="p-4 rounded-xl border border-current/15 space-y-2.5 text-sm">
                                  <p className="font-semibold">{qIdx + 1}. {quiz.question}</p>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    {quiz.options.map((opt, optIdx) => {
                                      const isCorrect = quiz.correct === optIdx;
                                      const isSelected = curr?.selected === optIdx;
                                      return (
                                        <button
                                          key={optIdx}
                                          type="button"
                                          disabled={!!curr}
                                          onClick={() => {
                                            setQuizAnswers((p) => ({ ...p, [answerKey]: { selected: optIdx, isCorrect } }));
                                            if (isCorrect) awardXP?.(10, 'Concept Quiz Passed!');
                                          }}
                                          className={`px-3 py-2 rounded-lg border text-xs text-left cursor-pointer ${
                                            curr
                                              ? isCorrect
                                                ? 'border-emerald-500 bg-emerald-500/15 font-bold'
                                                : isSelected
                                                ? 'border-rose-500 bg-rose-500/15 line-through'
                                                : 'border-current/10 opacity-60'
                                              : 'border-current/15 hover:border-teal-500'
                                          }`}
                                        >
                                          {opt}
                                        </button>
                                      );
                                    })}
                                  </div>
                                  {curr && <p className="text-xs opacity-85 pt-1">Explanation: {quiz.explanation}</p>}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </section>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* PRESERVED TOOL 1: 2D MATHEMATICAL VISUALIZER SANDBOX */}
            {activeTool === 'visualizer' && (
              <div className="space-y-6">
                <div className="p-4 rounded-xl border border-current/15 space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h3 className="text-sm font-bold flex items-center gap-2"><Zap className="w-4 h-4 text-teal-500" /> Linear Transformation Sandbox: Y = A·X</h3>
                    <span className="text-xs font-mono">det(A) = {matrixDet} · Trace = {matrixTrace}</span>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                    <div className="lg:col-span-5 space-y-3 text-xs">
                      <div className="grid grid-cols-2 gap-2">
                        <label>a₁₁ ({matrixA11})<input type="range" min="-3" max="3" step="0.1" value={matrixA11} onChange={(e) => setMatrixA11(parseFloat(e.target.value))} className="w-full" /></label>
                        <label>a₁₂ ({matrixA12})<input type="range" min="-3" max="3" step="0.1" value={matrixA12} onChange={(e) => setMatrixA12(parseFloat(e.target.value))} className="w-full" /></label>
                        <label>a₂₁ ({matrixA21})<input type="range" min="-3" max="3" step="0.1" value={matrixA21} onChange={(e) => setMatrixA21(parseFloat(e.target.value))} className="w-full" /></label>
                        <label>a₂₂ ({matrixA22})<input type="range" min="-3" max="3" step="0.1" value={matrixA22} onChange={(e) => setMatrixA22(parseFloat(e.target.value))} className="w-full" /></label>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <label>x ({vectorX})<input type="range" min="-3" max="3" step="0.1" value={vectorX} onChange={(e) => setVectorX(parseFloat(e.target.value))} className="w-full" /></label>
                        <label>y ({vectorY})<input type="range" min="-3" max="3" step="0.1" value={vectorY} onChange={(e) => setVectorY(parseFloat(e.target.value))} className="w-full" /></label>
                      </div>
                      <div className="p-3 rounded-lg bg-black/20 font-mono">Y = [{transformedX}, {transformedY}]ᵀ</div>
                    </div>
                    <div className="lg:col-span-7 flex justify-center">
                      <div className="w-full max-w-[300px] aspect-square bg-[#FFFFFF] rounded-[12px] border border-[#BDBDBD] p-2">
                        <svg viewBox="-120 -120 240 240" className="w-full h-full">
                          <line x1="-120" y1="0" x2="120" y2="0" stroke="#BDBDBD" />
                          <line x1="0" y1="-120" x2="0" y2="120" stroke="#BDBDBD" />
                          <line x1="0" y1="0" x2={vectorX * 30} y2={-vectorY * 30} stroke="#376A9B" strokeWidth="2.5" />
                          <line x1="0" y1="0" x2={transformedX * 30} y2={-transformedY * 30} stroke="#FF6600" strokeWidth="3" strokeDasharray="4 2" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-current/15 space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h3 className="text-sm font-bold flex items-center gap-2"><Compass className="w-4 h-4 text-amber-500" /> Lagrange Mean Value Theorem (LMVT)</h3>
                    <span className="text-xs font-mono">Slope m = {secantSlope.toFixed(2)} · c = {c_val}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <label>Interval a ({lmvtA})<input type="range" min="-2.5" max="0" step="0.1" value={lmvtA} onChange={(e) => setLmvtA(parseFloat(e.target.value))} className="w-full" /></label>
                    <label>Interval b ({lmvtB})<input type="range" min="0.5" max="2.5" step="0.1" value={lmvtB} onChange={(e) => setLmvtB(parseFloat(e.target.value))} className="w-full" /></label>
                  </div>
                </div>
              </div>
            )}

            {/* PRESERVED TOOL 2: MEMORY FLASHCARDS */}
            {activeTool === 'flashcards' && (
              <div className="space-y-5 flex flex-col items-center">
                <div className="text-xs font-bold">Card {flashcardIndex + 1} / {flashcards.length} · ✓ {cardStats.known} Known · ↺ {cardStats.review} Review</div>
                <div
                  onClick={() => setIsFlipped(!isFlipped)}
                  className="w-full max-w-lg min-h-[200px] p-8 rounded-2xl border border-current/20 flex items-center justify-center text-center cursor-pointer select-none"
                >
                  <p className="text-base font-bold leading-relaxed whitespace-pre-line">
                    {isFlipped ? flashcards[flashcardIndex].back : flashcards[flashcardIndex].front}
                  </p>
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => { setCardStats((p) => ({ ...p, review: p.review + 1 })); setIsFlipped(false); setFlashcardIndex((p) => (p + 1) % flashcards.length); }} className="px-4 py-2 rounded-xl border border-current/20 text-xs font-bold flex items-center gap-1 cursor-pointer">
                    <RotateCcw className="w-3.5 h-3.5" /> Review Again
                  </button>
                  <button type="button" onClick={() => { setCardStats((p) => ({ ...p, known: p.known + 1 })); awardXP?.(5, 'Flashcard Mastered!'); setIsFlipped(false); setFlashcardIndex((p) => (p + 1) % flashcards.length); }} className="px-4 py-2 rounded-xl bg-teal-500 text-black text-xs font-extrabold flex items-center gap-1 cursor-pointer">
                    <Check className="w-3.5 h-3.5" /> Got It (+5 XP)
                  </button>
                </div>
              </div>
            )}

            {/* PRESERVED TOOL 3: 2-MIN CHEAT SHEET */}
            {activeTool === 'cheatSheet' && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold">2-Minute Formula &amp; Exam Rules Sheet</h3>
                {formulaSheetRows.length === 0 ? (
                  <p className="text-sm opacity-75">Switch to Smart Notes or Generate Complete Unit Notes to build a unit formula sheet.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {formulaSheetRows.map((f, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl border border-current/15 text-xs space-y-1">
                        <div className="font-bold">{f.name}</div>
                        <AcademicMarkdownRenderer markdown={`$$${f.latex}$$`} theme={readerTheme} fontSize="small" />
                        {f.note && <div className="opacity-75">{f.note}</div>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* PRESERVED TOOL 4: SYMPY VERIFIED NUMERICAL SOLVER */}
            {activeTool === 'solver' && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold">Deterministic SymPy Mathematical Solver</h3>
                <form onSubmit={handleSolveNumerical} className="space-y-3">
                  <textarea
                    rows={3}
                    value={solverInput}
                    onChange={(e) => setSolverInput(e.target.value)}
                    placeholder="e.g. d/dx [x^3 - 3*x]   OR   2*x + y = 7, x - y = 2   OR   integrate x^2"
                    className="w-full p-3.5 rounded-xl border border-current/20 bg-transparent font-mono text-xs outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isSolving || !solverInput.trim()}
                    className="px-4 py-2 rounded-xl bg-teal-500 text-black text-xs font-extrabold cursor-pointer disabled:opacity-50"
                  >
                    {isSolving ? 'Computing with SymPy...' : 'Verify & Solve'}
                  </button>
                </form>
                {solverResult && (
                  <div className="p-4 rounded-xl border border-current/15 space-y-2 text-xs">
                    {solverResult.steps.map((st, idx) => <div key={idx}>{st}</div>)}
                    <div className="p-3 rounded-lg bg-teal-500/15 font-bold">{solverResult.finalAns}</div>
                    {solverResult.tips && <div className="opacity-75">{solverResult.tips}</div>}
                  </div>
                )}
              </div>
            )}

            {/* PRESERVED TOOL 5: FLOWCHARTS */}
            {activeTool === 'visuals' && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold">{activeUnit.flowchartTitle || 'Unit Architecture & Decision Flowchart'}</h3>
                {activeUnit.flowchart ? (
                  <div ref={mermaidRef} className="p-4 rounded-xl border border-current/15 flex justify-center overflow-x-auto min-h-[220px]" />
                ) : (
                  <p className="text-sm opacity-75">Concept diagrams are embedded directly inside Smart Notes.</p>
                )}
              </div>
            )}

            {/* PRESERVED TOOL 6: SOLVED PROBLEMS */}
            {activeTool === 'problems' && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold">Solved Problems (Active Recall)</h3>
                {(activeUnit.solvedProblems || []).map((prob, pIdx) => {
                  const open = !!revealedSolutions[pIdx];
                  return (
                    <div key={pIdx} className="p-4 rounded-xl border border-current/15 space-y-3 text-xs">
                      <div className="font-bold text-sm">{pIdx + 1}. {prob.title}</div>
                      <p className="font-mono whitespace-pre-wrap opacity-90">{prob.question}</p>
                      <button
                        type="button"
                        onClick={() => setRevealedSolutions((p) => ({ ...p, [pIdx]: !p[pIdx] }))}
                        className="px-3 py-1.5 rounded-lg border border-current/20 font-bold cursor-pointer"
                      >
                        {open ? 'Hide Steps' : 'Reveal Derivation Steps'}
                      </button>
                      {open && (
                        <div className="space-y-1.5 pt-2">
                          {(prob.steps || []).map((s, si) => <div key={si}>• {s}</div>)}
                          <div className="font-bold pt-1">Answer: {prob.solution}</div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Bottom Previous / Next Unit Navigation */}
            <div className="mt-10 pt-6 border-t border-current/10 flex items-center justify-between gap-4 print:hidden">
              <button
                type="button"
                disabled={selectedUnitIndex === 0}
                onClick={() => { setSelectedUnitIndex((p) => Math.max(0, p - 1)); setActiveTool('reader'); }}
                className={`px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-30 ${themeStyles.btn}`}
              >
                <ChevronLeft className="w-4 h-4" /> Previous Unit
              </button>
              <button
                type="button"
                disabled={selectedUnitIndex >= units.length - 1}
                onClick={() => { setSelectedUnitIndex((p) => Math.min(units.length - 1, p + 1)); setActiveTool('reader'); }}
                className="px-4 py-2 rounded-xl bg-teal-500 text-black text-xs font-extrabold flex items-center gap-1.5 cursor-pointer disabled:opacity-30"
              >
                Next Unit <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible Floating Chapter & Topic Index Drawer (Replaces Permanent Sidebar) */}
      {chapterDrawerOpen && (
        <div className="fixed inset-0 z-[80] bg-black/60 backdrop-blur-xs flex" onClick={() => setChapterDrawerOpen(false)}>
          <div className="w-80 max-w-[85vw] bg-[#0e1422] border-r border-white/15 h-full p-5 overflow-y-auto space-y-5 text-gray-100" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-sm font-bold text-white">Units &amp; Topic Index</h3>
              <button type="button" onClick={() => setChapterDrawerOpen(false)} className="text-gray-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Official Units</div>
              {units.map((u, idx) => (
                <button
                  key={u.id || idx}
                  type="button"
                  onClick={() => {
                    setSelectedUnitIndex(idx);
                    setChapterDrawerOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-colors flex items-center justify-between cursor-pointer ${
                    idx === selectedUnitIndex ? 'bg-teal-500 text-black font-bold' : 'bg-white/5 hover:bg-white/10 text-gray-200'
                  }`}
                >
                  <span className="truncate">{u.unitNumber}: {u.topicTitle || u.title}</span>
                  {completedUnits[u.id] && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              ))}
            </div>

            {tableOfContents.length > 0 && (
              <div className="space-y-1 pt-3 border-t border-white/10">
                <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">Active Unit Headings</div>
                {tableOfContents.map((h, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setChapterDrawerOpen(false);
                      setTimeout(() => document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth' }), 60);
                    }}
                    className={`block w-full text-left py-1 text-xs text-gray-300 hover:text-teal-300 truncate cursor-pointer ${
                      h.level === 3 ? 'pl-4 text-[11px] text-gray-400' : 'font-semibold'
                    }`}
                  >
                    {h.text}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Selection Floating Bar */}
      {selectionBarPos && selectedExcerpt && (
        <div
          style={{ top: `${selectionBarPos.top}px`, left: `${selectionBarPos.left}px` }}
          className="fixed z-[82] bg-[#0e1422] border border-teal-500/40 rounded-xl shadow-2xl px-2 py-1.5 flex items-center gap-1.5 text-xs text-white"
        >
          <button
            type="button"
            onClick={() => { setAiAssistantOpen(true); setSelectionBarPos(null); }}
            className="px-2.5 py-1 rounded-lg bg-teal-500 text-black font-bold flex items-center gap-1 cursor-pointer"
          >
            <Sparkles className="w-3 h-3" /> Ask AI Professor
          </button>
          <button
            type="button"
            onClick={handleSaveHighlight}
            className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 font-semibold cursor-pointer"
          >
            Highlight
          </button>
          <button
            type="button"
            onClick={() => { setErrorModalOpen(true); setSelectionBarPos(null); }}
            className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 font-semibold cursor-pointer"
          >
            Report Issue
          </button>
        </div>
      )}

      {/* Selection-Grounded AI Professor Drawer */}
      <ContextAiAssistant
        isOpen={aiAssistantOpen}
        onClose={() => setAiAssistantOpen(false)}
        selectedText={selectedExcerpt}
        subject={subject}
        unit={activeUnit}
        theme={readerTheme}
        onOpen3DMentor={onSwitchTab ? () => onSwitchTab('mentor') : undefined}
      />

      {/* Student Report Academic Error Modal */}
      {errorModalOpen && (
        <div className="fixed inset-0 z-[90] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0e1422] border border-white/15 rounded-2xl w-full max-w-md p-5 space-y-4 text-gray-100">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Flag className="w-4 h-4 text-amber-400" /> Report Academic Error
              </h3>
              <button type="button" onClick={() => setErrorModalOpen(false)} className="text-gray-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmitErrorReport} className="space-y-3 text-xs">
              {selectedExcerpt && (
                <div className="p-2.5 rounded-lg bg-black/40 border border-white/10 italic text-gray-300 line-clamp-3">
                  &ldquo;{selectedExcerpt}&rdquo;
                </div>
              )}
              <div>
                <label className="text-gray-400 block mb-1">Issue Category</label>
                <select
                  value={errorCategory}
                  onChange={(e) => setErrorCategory(e.target.value)}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white"
                >
                  <option value="factual_or_math">Incorrect Calculation / Theory</option>
                  <option value="broken_equation">Broken Equation / Formatting</option>
                  <option value="missing_diagram">Missing or Unclear Diagram</option>
                  <option value="syllabus_mismatch">Syllabus Coverage Issue</option>
                  <option value="typo">Typographical Error</option>
                </select>
              </div>
              <div>
                <label className="text-gray-400 block mb-1">Describe the correction needed</label>
                <textarea
                  rows={3}
                  required
                  value={errorDescription}
                  onChange={(e) => setErrorDescription(e.target.value)}
                  placeholder="Describe the exact equation, unit, or concept error..."
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white"
                />
              </div>
              {errorSubmittedMsg && <div className="text-emerald-400 font-semibold">{errorSubmittedMsg}</div>}
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setErrorModalOpen(false)} className="px-4 py-2 rounded-xl bg-white/5 text-gray-300 font-semibold cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-teal-500 text-black font-extrabold cursor-pointer">Submit Report</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Fixed AdvancedDocumentViewerModal prop (`viewingUrl`) */}
      {viewerOpen && viewingUrl && (
        <AdvancedDocumentViewerModal
          isOpen={viewerOpen}
          onClose={() => setViewerOpen(false)}
          viewingUrl={viewingUrl}
          title={viewingTitle}
          subject={subject}
          user={user}
        />
      )}

      {/* Post Notes Modal directly inside active Subject */}
      {postNotesOpen && (
        <PostNotesModal
          isOpen={postNotesOpen}
          onClose={() => setPostNotesOpen(false)}
          user={user}
          subjects={[subject]}
          initialSubject={subject}
          initialUnit={activeUnit}
          onPosted={(saved) => {
            if (saved) setUnitNoteRecord(saved);
          }}
        />
      )}
    </div>
  );
}
