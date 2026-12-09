import AdvancedDocumentViewerModal from '../components/AdvancedDocumentViewerModal';
import SyllabusPodcastModal from '../components/SyllabusPodcastModal';
import ExamPredictorModal from '../components/ExamPredictorModal';
import React, { useState, useEffect } from 'react';
import { FileText, Search, Upload, Plus, Download, Sparkles, Eye, X, BookOpen, Brain, ListCollapse, AlertTriangle, Loader2, Edit3, Trash2, RefreshCw, Building2, Headphones, Target } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { useGamification } from '../context/GamificationContext';
import { generateNoteEnhancement } from '../services/aiService';
import { db } from '../config/firebase';
import { collection, addDoc } from 'firebase/firestore';
import * as pdfjsLib from 'pdfjs-dist';
import { marked } from 'marked';
import mermaid from 'mermaid';
// Use the legacy worker which is compatible with Vite's standard bundler config for ES modules
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';
import CompanyPlacementPapers from './CompanyPlacementPapers';
import { ALL_CURATED_NOTES } from '../data/allCuratedNotes';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;
mermaid.initialize({ startOnLoad: false, theme: 'dark' });

export default function NotesPlatform({ user, setActiveTab, initialBranch, initialSem }) {
  // ── All state hooks first ──────────────────────────────────────────
  const [subPortal, setSubPortal] = useState('semester'); // 'semester' | 'company_drives'
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBranch, setFilterBranch] = useState(initialBranch || 'All');
  const [filterSem, setFilterSem] = useState(initialSem || 'All');
  const [resourceTypeFilter, setResourceTypeFilter] = useState('all'); // 'all' | 'notes' | 'papers'
  const [viewMode, setViewMode] = useState('library');
  const [showEnhancer, setShowEnhancer] = useState(false);
  const [activeNoteForEnhance, setActiveNoteForEnhance] = useState(null);
  const [linkInput, setLinkInput] = useState('');
  const [linkTitle, setLinkTitle] = useState('');
  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewNoteTitle, setPreviewNoteTitle] = useState('Academic Note');
  const [isEditingNote, setIsEditingNote] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', branch: 'CSE', semester: 'Sem 1', fileUrl: '' });
  const [noteOpenTime, setNoteOpenTime] = useState(null);
  const [activeNoteForTimeTracking, setActiveNoteForTimeTracking] = useState(null);

  // ── 🎙️ AI Podcast & 🎯 Exam Predictor Modals State ──
  const [showPodcastModal, setShowPodcastModal] = useState(false);
  const [podcastTopic, setPodcastTopic] = useState('Operating Systems');
  const [podcastSubject, setPodcastSubject] = useState('Computer Science');

  const [showExamPredictorModal, setShowExamPredictorModal] = useState(false);
  const [examTopic, setExamTopic] = useState('Operating Systems');
  const [examSubject, setExamSubject] = useState('Computer Science');

  const handleOpenPodcast = (note) => {
    setPodcastTopic(note.title || 'Engineering Core');
    setPodcastSubject(note.subject || 'Computer Science');
    setShowPodcastModal(true);
  };

  const handleOpenExamPredictor = (note) => {
    setExamTopic(note.title || 'Engineering Core');
    setExamSubject(note.subject || 'Computer Science');
    setShowExamPredictorModal(true);
  };

  useEffect(() => {
    if (activeNoteForEnhance?.aiEnhancement?.status === 'complete') {
      setTimeout(() => {
        try { mermaid.contentLoaded(); } catch (e) { console.warn("Mermaid render failed", e); }
      }, 100);
    }
  }, [activeNoteForEnhance?.aiEnhancement?.status]);

  // ── Context hooks ──────────────────────────────────────────────────
  const { notes, addNote, updateNote, deleteNote, uploadFile, loading } = useData();
  const { addToast } = useToast();
  const { setIsStudying } = useGamification();

  // ── Constants ──────────────────────────────────────────────────────
  const branches = ['All', 'CSE', 'CSM', 'ECE', 'EEE', 'Civil', 'Mechanical'];
  const semesters = ['All', 'Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6', 'Sem 7', 'Sem 8'];

  // ── Effects ────────────────────────────────────────────────────────
  useEffect(() => {
    const handlePopState = () => {
      setPreviewUrl(null);
      setShowEnhancer(false);
      setIsEditingNote(null);
    };
    if (previewUrl || showEnhancer || isEditingNote) {
      window.history.pushState({ modal: true }, '');
      window.addEventListener('popstate', handlePopState);
    }
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [previewUrl, showEnhancer, isEditingNote]);

  useEffect(() => {
    if (setIsStudying) {
      setIsStudying(!!previewUrl || showEnhancer);
    }
    return () => {
      if (setIsStudying) setIsStudying(false);
    };
  }, [previewUrl, showEnhancer, setIsStudying]);

  // Track note reading time and save to Firestore when closed
  useEffect(() => {
    const isOpened = !!previewUrl || showEnhancer;
    
    if (isOpened) {
      setNoteOpenTime(Date.now());
      if (showEnhancer && activeNoteForEnhance) {
        setActiveNoteForTimeTracking(activeNoteForEnhance);
      } else if (previewUrl) {
        const matched = notes.find(n => getEmbedUrl(n.fileUrl) === previewUrl);
        if (matched) {
          setActiveNoteForTimeTracking(matched);
        }
      }
    } else {
      if (noteOpenTime && activeNoteForTimeTracking && user?.id) {
        const durationSeconds = Math.round((Date.now() - noteOpenTime) / 1000);
        const durationMinutes = Math.max(1, Math.round(durationSeconds / 60));
        
        const logNotesReadDoc = async () => {
          try {
            await addDoc(collection(db, 'Users', user.id, 'NotesRead'), {
              subjectId: activeNoteForTimeTracking.subject || 'general',
              noteId: activeNoteForTimeTracking.id,
              title: activeNoteForTimeTracking.title,
              readDuration: durationMinutes,
              date: new Date().toISOString().split('T')[0]
            });
            addToast({ message: `Logged ${durationMinutes}m note reading!`, type: 'success' });
          } catch (err) {
            console.error("Error logging note reading to Firestore:", err);
          }
        };
        logNotesReadDoc();
      }
      setNoteOpenTime(null);
      setActiveNoteForTimeTracking(null);
    }
  }, [previewUrl, showEnhancer, activeNoteForEnhance, activeNoteForTimeTracking, addToast, noteOpenTime, notes, user?.id]);

  // ── Helpers ────────────────────────────────────────────────────────
  const getEmbedUrl = (url) => {
    if (!url) return '';
    if (url.includes('drive.google.com/file/d/')) {
      return url.replace(/\/(view|edit).*/, '/preview');
    }
    return url;
  };

  const handleCloseModal = () => {
    if (window.history.state && window.history.state.modal) {
      window.history.back();
    } else {
      setPreviewUrl(null);
      setShowEnhancer(false);
      setIsEditingNote(null);
    }
  };


  const handleEnhanceClick = (note) => {
    setActiveNoteForEnhance(note);
    setShowEnhancer(true);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const fileExt = file.name.split('.').pop().toLowerCase();
    
    // Early check for unsupported formats (DOCX/PPTX)
    if (['doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx'].includes(fileExt)) {
      addToast({ message: 'Word, Excel, and PowerPoint files are not yet supported. Please upload a PDF or plain text file.', type: 'error' });
      return;
    }

    // Clean up the title (remove extension, strip trailing dots, fallback to Untitled)
    const rawTitle = file.name.replace(/\.[^/.]+$/, "").replace(/\.+$/, "").trim();
    const finalTitle = rawTitle || "Untitled Document";

    // Upload file to Supabase Storage
    let fileUrl = '';
    try {
      const path = `notes/${Date.now()}_${file.name}`;
      fileUrl = await uploadFile(path, file);
    } catch (_err) { console.error("Error in NotesPlatform:", _err);
      addToast({ message: 'Failed to upload PDF to cloud. Continuing with local processing...', type: 'error' });
    }

    // 1. Instantly create the note with a "generating" state
    const initialNoteData = {
      title: finalTitle,
      subject: `${filterBranch === 'All' ? 'CSE' : filterBranch} - ${filterSem === 'All' ? 'Sem 1' : filterSem}`,
      size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
      downloads: 0,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      type: fileExt === 'pdf' ? 'PDF Document' : 'Text File',
      fileUrl: fileUrl,
      aiEnhancement: {
        status: 'generating',
        summary: 'Newly uploaded file. Summary is being generated automatically by Vyomra AI. Please wait a moment...',
        concepts: ['Analyzing text content...', 'Extracting core key terms...'],
        questions: [{ q: 'AI is thinking...', a: 'Generating practice material.' }]
      }
    };
    
    const savedNote = await addNote(initialNoteData);
    addToast({ message: 'File uploaded successfully! Processing...', type: 'success' });

    const processExtractedText = async (textContent) => {
      let finalContent = textContent;
      // Prevent huge payloads from crashing the API (limit to ~40k chars)
      if (finalContent && finalContent.length > 40000) {
        finalContent = finalContent.substring(0, 40000) + "\n...[Content Truncated due to size constraints]";
      }
      
      try {
        // 3. Call AI Service
        const enhancedData = await generateNoteEnhancement(finalContent);
        
        // 4. Update the note in the database
        const newAiData = { status: 'complete', ...enhancedData };
        await updateNote(savedNote.id, { aiEnhancement: newAiData });
        setActiveNoteForEnhance(prev => prev?.id === savedNote.id ? { ...prev, aiEnhancement: newAiData } : prev);
        addToast({ message: 'AI Enhancement complete!', type: 'success' });
      } catch (error) {
        console.error("AI Generation failed:", error);
        const errorData = {
          status: 'error',
          summary: error.message || 'Failed to generate AI summary. Please check your API key or file format.',
          concepts: ['Error'],
          questions: []
        };
        await updateNote(savedNote.id, { aiEnhancement: errorData });
        setActiveNoteForEnhance(prev => prev?.id === savedNote.id ? { ...prev, aiEnhancement: errorData } : prev);
        addToast({ message: 'AI Enhancement failed. Please try again.', type: 'error' });
      }
    };

    // 2. Read file content based on type
    if (fileExt === 'pdf' || file.type === 'application/pdf') {
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const typedarray = new Uint8Array(event.target.result);
          const pdf = await pdfjsLib.getDocument({ data: typedarray }).promise;
          
          let fullText = '';
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContentPage = await page.getTextContent();
            const pageText = textContentPage.items.map(item => item.str).join(' ');
            fullText += pageText + '\n\n';
          }
          
          await processExtractedText(fullText);
        } catch (err) {
          console.error("PDF Parsing failed:", err);
          const errorData = {
            status: 'error',
            summary: err.message || "Failed to parse the PDF file. The file might be corrupted or protected.",
            concepts: ['Error'],
            questions: []
          };
          await updateNote(savedNote.id, { aiEnhancement: errorData });
          setActiveNoteForEnhance(prev => prev?.id === savedNote.id ? { ...prev, aiEnhancement: errorData } : prev);
          addToast({ message: 'PDF Extraction failed.', type: 'error' });
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      const reader = new FileReader();
      reader.onload = async (event) => {
        await processExtractedText(event.target.result);
      };
      reader.readAsText(file);
    }
  };

  const handleLinkSubmit = async (e) => {
    e.preventDefault();
    if (!linkInput.trim() || !linkTitle.trim()) return;
    
    const initialNoteData = {
      title: linkTitle.trim(),
      subject: `${filterBranch === 'All' ? 'CSE' : filterBranch} - ${filterSem === 'All' ? 'Sem 1' : filterSem}`,
      size: `-- MB`,
      downloads: 0,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      type: 'Drive Link',
      fileUrl: linkInput.trim(),
      aiEnhancement: {
        status: 'error',
        summary: 'AI Enhancement is not available for external drive links.',
        concepts: [],
        questions: []
      }
    };
    
    await addNote(initialNoteData);
    addToast({ message: 'Drive Link added successfully!', type: 'success' });
    setLinkInput('');
    setLinkTitle('');
  };

  const handleDownloadStudySet = (note) => {
    if (!note || !note.aiEnhancement || note.aiEnhancement.status !== 'complete') return;
    
    const { title } = note;
    const { summary, concepts, questions } = note.aiEnhancement;
    
    let content = `VYOMRA AI STUDY SET: ${title}\n`;
    content += `Generated on: ${new Date().toLocaleDateString()}\n`;
    content += `=====================================================\n\n`;
    
    content += `[ STRUCTURED SUMMARY ]\n`;
    content += `${summary}\n\n`;
    
    content += `[ CORE ACADEMIC CONCEPTS ]\n`;
    (concepts || []).forEach(c => content += `- ${c}\n`);
    content += `\n`;
    
    content += `[ PRACTICE QUESTIONS ]\n`;
    (questions || []).forEach((q, i) => {
      content += `Q${i+1}: ${q.q || ''}\n`;
      content += `A${i+1}: ${q.a || ''}\n\n`;
    });
    
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_study_set.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    addToast({ message: 'Study set downloaded successfully!', type: 'success' });
  };

  const handleDownloadClick = async (note) => {
    let downloadedSomething = false;
    
    if (note.fileUrl) {
      const link = document.createElement('a');
      link.href = note.fileUrl;
      link.target = '_blank';
      link.download = note.title;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      addToast({ message: 'Original note download started!', type: 'success' });
      downloadedSomething = true;
    }
    
    if (note.aiEnhancement && note.aiEnhancement.status === 'complete') {
      setTimeout(() => {
        handleDownloadStudySet(note);
      }, note.fileUrl ? 500 : 0);
      downloadedSomething = true;
    }
    
    if (downloadedSomething) {
      try {
        const currentDownloads = parseInt(note.downloads || 0, 10);
        await updateNote(note.id, { downloads: currentDownloads + 1 });
      } catch (err) {
        console.error("Error updating download count:", err);
      }
    } else {
      addToast({ message: 'No downloadable content available for this note.', type: 'error' });
    }
  };

  const handleDeleteClick = async (note) => {
    if (viewMode === 'library') {
      if (window.confirm(`Move "${note.title}" to Recycle Bin?`)) {
        await updateNote(note.id, { isDeleted: true });
        addToast({ message: 'Note moved to Recycle Bin', type: 'success' });
      }
    } else {
      if (window.confirm(`Permanently delete "${note.title}"? This cannot be undone.`)) {
        await deleteNote(note.id);
        addToast({ message: 'Note permanently deleted', type: 'success' });
      }
    }
  };

  const handleRestoreClick = async (note) => {
    await updateNote(note.id, { isDeleted: false });
    addToast({ message: 'Note restored to Library', type: 'success' });
  };

  const handleEditClick = (note) => {
    setIsEditingNote(note);
    let noteBranch = note.subject;
    let noteSem = 'Sem 1';
    if (note.subject && note.subject.includes(' - ')) {
      [noteBranch, noteSem] = note.subject.split(' - ');
    } else {
      noteBranch = 'CSE'; // Fallback
    }
    setEditForm({ title: note.title, branch: noteBranch, semester: noteSem, fileUrl: note.fileUrl || '' });
  };

  const handleSaveEdit = async () => {
    if (!editForm.title.trim()) {
      addToast({ message: 'Title cannot be empty', type: 'error' });
      return;
    }
    await updateNote(isEditingNote.id, {
      title: editForm.title.trim(),
      subject: `${editForm.branch} - ${editForm.semester}`,
      fileUrl: editForm.fileUrl.trim()
    });
    addToast({ message: 'Note updated successfully', type: 'success' });
    setIsEditingNote(null);
  };

  // Combine Supabase cloud notes with master verified curriculum & drive notes
  const combinedNotes = React.useMemo(() => {
    const existingIds = new Set((notes || []).map(n => n.id));
    const existingTitles = new Set((notes || []).map(n => n.title?.toLowerCase().trim()));
    const extraCurated = ALL_CURATED_NOTES.filter(cn => 
      !existingIds.has(cn.id) && !existingTitles.has(cn.title?.toLowerCase().trim())
    );
    return [...(notes || []), ...extraCurated];
  }, [notes]);

  const filteredNotes = (combinedNotes || []).filter((n) => {
    if (!n) return false;
    // Exclude code arena custom problems
    if (n.type === 'code_arena_problem' || n.category === 'code_arena_problem') return false;

    const isTrash = !!n.isDeleted;
    if (viewMode === 'library' && isTrash) return false;
    if (viewMode === 'trash' && !isTrash) return false;

    const query = searchTerm.toLowerCase();
    const matchesSearch = !searchTerm || 
                          n.title.toLowerCase().includes(query) ||
                          (n.subjectName && n.subjectName.toLowerCase().includes(query)) ||
                          (n.subjectCode && n.subjectCode.toLowerCase().includes(query)) ||
                          (n.unit && n.unit.toLowerCase().includes(query));
    
    let noteBranch = n.branch || n.subject;
    let noteSem = n.semester || 'Sem 1';
    if (n.subject && n.subject.includes(' - ')) {
      const parts = n.subject.split(' - ');
      noteBranch = parts[0];
      noteSem = parts[1] || 'Sem 1';
    }

    const matchesBranch = filterBranch === 'All' 
      || noteBranch === filterBranch
      || (n.branchesApplicable && n.branchesApplicable.includes(filterBranch))
      || (n.branch && n.branch === filterBranch);

    const matchesSem = filterSem === 'All' 
      || noteSem === filterSem
      || (n.semestersApplicable && n.semestersApplicable.includes(filterSem))
      || (n.semester && n.semester === filterSem);

    const isPaper = /paper|mid|end\s*sem|pyq|question/i.test(`${n.title || ''} ${n.unit || ''} ${n.category || ''} ${n.type || ''}`);
    const matchesResourceType =
      resourceTypeFilter === 'all' ||
      (resourceTypeFilter === 'papers' && isPaper) ||
      (resourceTypeFilter === 'notes' && !isPaper);

    return matchesSearch && matchesBranch && matchesSem && matchesResourceType;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Top Subportal Toggle Switch: Semester Mid/End Papers vs Company Placement Drives */}
      <div className="flex flex-wrap items-center gap-3 p-1.5 bg-black/40 border border-white/10 rounded-2xl w-fit">
        <button
          onClick={() => setSubPortal('semester')}
          className={`px-5 py-2.5 rounded-xl font-extrabold text-xs flex items-center gap-2 transition-all cursor-pointer ${
            subPortal === 'semester'
              ? 'bg-brand-teal text-black shadow-md'
              : 'text-gray-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <BookOpen className="w-4 h-4" /> 🎓 Semester Mid & End Exam Papers
        </button>
        <button
          onClick={() => setSubPortal('company_drives')}
          className={`px-5 py-2.5 rounded-xl font-extrabold text-xs flex items-center gap-2 transition-all cursor-pointer ${
            subPortal === 'company_drives'
              ? 'bg-brand-teal text-black shadow-md'
              : 'text-gray-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Building2 className="w-4 h-4 text-purple-400" /> 🏢 Company Placement Drives (TCS, Accenture, etc.)
          <span className="text-[9px] bg-brand-pink/20 text-brand-pink border border-brand-pink/40 px-1.5 py-0.2 rounded font-black uppercase">HOT</span>
        </button>
      </div>

      {/* SUBPORTAL 2: COMPANY PLACEMENT DRIVES */}
      {subPortal === 'company_drives' && (
        <CompanyPlacementPapers user={user} setActiveTab={setActiveTab} />
      )}

      {/* SUBPORTAL 1: SEMESTER PAPERS & NOTES */}
      {subPortal === 'semester' && (
        <>
          {/* Search and Filters Header — Design B: Compact Dropdowns Bar (Matches LearningHub) */}
          <div className="bg-[#0e1422]/95 border border-white/10 rounded-2xl p-4 shadow-xl backdrop-blur-xl">
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
              
              {/* Left Side: Compact Dropdown Selectors & Founder View Mode */}
              <div className="flex flex-wrap items-center gap-2.5">
                {/* View Toggle (Library vs Trash) - Founders Only */}
                {user?.role === 'founder' && (
                  <div className="flex items-center bg-black/40 border border-white/10 p-1 rounded-xl">
                    <button
                      onClick={() => setViewMode('library')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${viewMode === 'library' ? 'bg-brand-teal text-black shadow-md' : 'text-gray-400 hover:text-white'}`}
                    >
                      Library
                    </button>
                    <button
                      onClick={() => setViewMode('trash')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${viewMode === 'trash' ? 'bg-red-500/20 text-red-400 shadow-md' : 'text-gray-400 hover:text-white'}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Trash
                    </button>
                  </div>
                )}

                {/* Notes vs Question Papers Filter */}
                <div className="flex bg-black/40 p-1 rounded-xl border border-white/10">
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'notes', label: 'Notes' },
                    { id: 'papers', label: 'Question Papers' }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setResourceTypeFilter(opt.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        resourceTypeFilter === opt.id ? 'bg-teal-500 text-black shadow-md' : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {/* Branch Select Dropdown */}
                <div className="flex items-center gap-1.5 bg-black/40 border border-white/10 px-3 py-2 rounded-xl shadow-xs">
                  <span className="text-[11px] text-gray-400 font-medium">Branch:</span>
                  <select
                    value={filterBranch}
                    onChange={(e) => setFilterBranch(e.target.value)}
                    className="bg-transparent text-xs font-bold text-teal-300 focus:outline-none cursor-pointer pr-1"
                  >
                    {branches.map(b => (
                      <option key={b} value={b} className="bg-[#111827] text-white">
                        {b === 'All' ? 'All Branches' : b}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Semester Select Dropdown */}
                <div className="flex items-center gap-1.5 bg-black/40 border border-white/10 px-3 py-2 rounded-xl shadow-xs">
                  <span className="text-[11px] text-gray-400 font-medium">Sem:</span>
                  <select
                    value={filterSem}
                    onChange={(e) => setFilterSem(e.target.value)}
                    className="bg-transparent text-xs font-bold text-teal-300 focus:outline-none cursor-pointer pr-1"
                  >
                    {semesters.map(s => (
                      <option key={s} value={s} className="bg-[#111827] text-white">
                        {s === 'All' ? 'All Semesters' : s}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Reset Filters indicator if active */}
                {(filterBranch !== 'All' || filterSem !== 'All') && (
                  <button
                    onClick={() => { setFilterBranch('All'); setFilterSem('All'); }}
                    className="text-[10px] text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 px-2.5 py-1.5 rounded-lg transition-all cursor-pointer font-medium"
                    title="Reset to All"
                  >
                    Reset ✕
                  </button>
                )}
              </div>

              {/* Right Side: AI Quick Triggers & Full-Size Search Bar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                {/* AI Audio Podcast Button */}
                <button
                  onClick={() => {
                    setPodcastTopic(filterBranch !== 'All' ? `${filterBranch} Core Curriculum (${filterSem})` : 'Operating Systems: Process Synchronization & Deadlocks');
                    setPodcastSubject(filterBranch !== 'All' ? filterBranch : 'Computer Science');
                    setShowPodcastModal(true);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500/15 to-indigo-500/15 border border-cyan-500/30 hover:border-cyan-400 text-cyan-300 hover:text-white font-mono text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm group shrink-0"
                  title="Generate 5-min NotebookLM-style Audio Recap"
                >
                  <Headphones className="w-3.5 h-3.5 text-cyan-400 group-hover:scale-110 transition-transform" />
                  <span className="font-bold">AI Audio Podcast</span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-200 border border-cyan-500/30 font-bold">AUDIO</span>
                </button>

                {/* Exam Predictor Button */}
                <button
                  onClick={() => {
                    setExamTopic(filterBranch !== 'All' ? `${filterBranch} - ${filterSem} Core Paper` : 'Operating Systems & DBMS Core Theory');
                    setExamSubject(filterBranch !== 'All' ? filterBranch : 'Computer Science');
                    setShowExamPredictorModal(true);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-rose-500/15 to-amber-500/15 border border-rose-500/30 hover:border-rose-400 text-rose-300 hover:text-white font-mono text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm group shrink-0"
                  title="Predict High-Probability 2M, 5M & 10M Exam Questions"
                >
                  <Target className="w-3.5 h-3.5 text-rose-400 group-hover:scale-110 transition-transform" />
                  <span className="font-bold">Exam Predictor</span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-200 border border-rose-500/30 font-bold">96% YIELD</span>
                </button>

                {/* Search Input — Generous width, never truncated! */}
                <div className="relative w-full sm:w-64">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search notes, formulas..."
                    className="w-full pl-9 pr-8 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-brand-teal/50 transition-colors"
                  />
                  <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-gray-500" />
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm('')}
                      className="absolute right-2.5 top-2.5 text-xs text-gray-400 hover:text-white"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

      {/* Main Grid: Upload Area + Notes Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Upload Notes Drag & Drop Box - Only show in Library mode for Founders */}
        {viewMode === 'library' && user?.role === 'founder' && (
          <div className="glass-panel p-6 rounded-2xl flex flex-col justify-center items-center border border-white/10 hover:border-white/10 bg-brand-teal/5 transition-all duration-300 h-64 relative overflow-hidden gap-4">
            
            {/* File Upload Section */}
            <div className="w-full flex-1 flex flex-col justify-center items-center relative group border-2 border-dashed border-white/10 rounded-xl">
              <input
                type="file"
                id="notes-file-upload"
                onChange={handleFileUpload}
                className="hidden"
              />
              <label 
                htmlFor="notes-file-upload"
                className="flex flex-col items-center justify-center cursor-pointer text-center w-full h-full p-2"
              >
                <div className="w-10 h-10 rounded-full bg-brand-teal/10 flex items-center justify-center text-brand-teal group-hover:scale-110 transition-transform duration-300 mb-2">
                  <Upload className="w-5 h-5" />
                </div>
                <h4 className="text-xs font-bold text-gray-200">Upload File</h4>
              </label>
            </div>

            <div className="w-full flex items-center gap-2">
              <div className="h-[1px] flex-1 bg-white/10"></div>
              <span className="text-[10px] text-gray-500 font-bold">OR</span>
              <div className="h-[1px] flex-1 bg-white/10"></div>
            </div>

            {/* Drive Link Section */}
            <form onSubmit={handleLinkSubmit} className="w-full flex flex-col gap-2">
              <input 
                type="text" 
                value={linkTitle}
                onChange={(e) => setLinkTitle(e.target.value)}
                placeholder="Document Title (e.g., 2023 Previous Paper)" 
                className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-brand-teal outline-none" 
                required
              />
              <div className="w-full flex gap-2">
                <input 
                  type="url" 
                  value={linkInput}
                  onChange={(e) => setLinkInput(e.target.value)}
                  placeholder="Paste Drive Link..." 
                  className="flex-1 bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-brand-teal outline-none" 
                  required
                />
                <button 
                  type="submit"
                  className="bg-brand-teal text-black px-3 py-2 rounded-lg text-xs font-bold hover:brightness-110 transition-all shrink-0"
                >
                  Add Link
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Notes Cards */}
        {loading ? (
          Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="glass-panel p-6 rounded-2xl flex flex-col justify-between h-64 animate-pulse">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-20 h-5 bg-brand-blue/10 rounded"></div>
                  <div className="w-12 h-3 bg-white/5 rounded"></div>
                </div>
                <div className="w-4/5 h-6 bg-white/10 rounded"></div>
                <div className="w-1/2 h-4 bg-white/5 rounded"></div>
              </div>
              <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-4">
                <div className="w-24 h-3 bg-white/5 rounded"></div>
                <div className="flex gap-2">
                  <div className="w-9 h-9 bg-brand-purple/10 rounded-lg"></div>
                  <div className="w-9 h-9 bg-white/5 rounded-lg"></div>
                </div>
              </div>
            </div>
          ))
        ) : filteredNotes.length === 0 ? (
          <div className="text-center text-gray-500 py-4 col-span-full italic">
            {viewMode === 'library' ? "No notes found. Upload one!" : "Your recycle bin is empty."}
          </div>
        ) : filteredNotes.map((note) => (
          <div key={note.id} className="glass-panel glass-panel-hover p-6 rounded-2xl flex flex-col justify-between h-64">
            
            {/* Note Content Header */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[9px] bg-brand-blue/15 text-brand-blue border border-white/10 px-2 py-0.5 rounded font-bold tracking-wide">
                  {note.subject}
                </span>
                <span className="text-[10px] text-gray-500 font-semibold">{note.size || '-- MB'}</span>
              </div>
              <h4 className="text-sm font-bold text-gray-100 leading-normal line-clamp-2">
                {note.title}
              </h4>
              <div className="flex items-center gap-2 text-[10px] text-gray-500 font-semibold">
                <span>{note.type || 'Uploaded File'}</span>
                <span className="flex items-center">•</span>
                <span>{note.downloads || 0} downloads</span>
              </div>
            </div>

            {/* Actions Footer */}
            <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-2">
              <span className="text-[10px] text-gray-500 font-medium">Uploaded {note.date}</span>
              <div className="flex items-center gap-1.5">
                <button 
                  onClick={() => handleEnhanceClick(note)}
                  className="p-2 rounded-lg bg-brand-purple/10 border border-white/10 text-brand-pink hover:bg-brand-purple hover:text-white transition-all duration-300 flex items-center justify-center cursor-pointer relative group/btn"
                  title="Enhance notes with Vyomra AI"
                >
                  <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                </button>

                {/* AI Audio Podcast Recap */}
                <button 
                  onClick={() => handleOpenPodcast(note)}
                  className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 hover:bg-cyan-500 hover:text-black transition-all duration-300 flex items-center justify-center cursor-pointer"
                  title="Listen to Syllabus AI Podcast Recap"
                >
                  <Headphones className="w-3.5 h-3.5" />
                </button>

                {/* Exam Predictor */}
                <button 
                  onClick={() => handleOpenExamPredictor(note)}
                  className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500 hover:text-black transition-all duration-300 flex items-center justify-center cursor-pointer"
                  title="Predict High-Probability Exam Questions"
                >
                  <Target className="w-3.5 h-3.5" />
                </button>

                {/* View Original PDF Button */}
                {note.fileUrl && (
                  <button 
                    onClick={() => {
                      setPreviewNoteTitle(note.title);
                      setPreviewUrl(getEmbedUrl(note.fileUrl));
                    }}
                    className="p-2 rounded-lg bg-brand-blue/10 border border-white/10 text-brand-blue hover:bg-brand-blue hover:text-black transition-all duration-300 flex items-center justify-center cursor-pointer"
                    title="View Original Document"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                )}

                {/* Edit Button - Library Only & Founder Only */}
                {viewMode === 'library' && user?.role === 'founder' && (
                  <button 
                    onClick={() => handleEditClick(note)}
                    title="Edit Note"
                    className="p-2 rounded-lg bg-white/5 border border-white/5 hover:border-white/10 text-gray-400 hover:text-brand-teal transition-all duration-300 flex items-center justify-center cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                )}

                {/* Restore Button - Trash Only & Founder Only */}
                {viewMode === 'trash' && user?.role === 'founder' && (
                  <button 
                    onClick={() => handleRestoreClick(note)}
                    title="Restore Note"
                    className="p-2 rounded-lg bg-white/5 border border-white/5 hover:border-green-400/40 text-gray-400 hover:text-green-400 transition-all duration-300 flex items-center justify-center cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                )}
                
                {/* Delete Button - Founder Only */}
                {user?.role === 'founder' && (
                  <button 
                    onClick={() => handleDeleteClick(note)}
                    title={viewMode === 'library' ? "Move to Trash" : "Permanently Delete"}
                    className="p-2 rounded-lg bg-white/5 border border-white/5 hover:border-red-500/40 text-gray-400 hover:text-red-400 transition-all duration-300 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}

                {/* Download Button */}
                {(() => {
                  const hasFile = !!note.fileUrl;
                  const hasStudySet = note.aiEnhancement?.status === 'complete';
                  const canDownload = hasFile || hasStudySet;
                  const titleText = (hasFile && hasStudySet) 
                    ? "Download Note & Study Set" 
                    : hasFile 
                      ? "Download Note" 
                      : hasStudySet 
                        ? "Download Study Set" 
                        : "No downloadable file available";
                  return (
                    <button 
                      onClick={() => handleDownloadClick(note)}
                      disabled={!canDownload}
                      title={titleText}
                      className={`p-2 rounded-lg border transition-all duration-300 flex items-center justify-center ${
                        canDownload
                          ? 'bg-white/5 border-white/5 hover:border-white/10 text-gray-400 hover:text-brand-blue cursor-pointer'
                          : 'bg-black/10 border-transparent text-gray-600 cursor-not-allowed'
                      }`}
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  );
                })()}
              </div>
            </div>

          </div>
        ))}
      </div>

      {/* AI Notes Enhancer Modal */}
      {showEnhancer && activeNoteForEnhance && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-2xl glass-panel rounded-3xl overflow-hidden border border-border-glass shadow-2xl relative animate-scale-in">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-border-glass bg-gradient-to-r from-brand-purple/10 to-brand-teal/5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-brand-pink/20 flex items-center justify-center text-brand-pink animate-pulse-glow">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-100 tracking-tight">Vyomra AI Notes Enhancer</h3>
                  <span className="text-[10px] text-gray-400 truncate max-w-[280px] block font-medium">{activeNoteForEnhance.title}</span>
                </div>
              </div>
              <button 
                onClick={handleCloseModal}
                className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 overflow-y-auto max-h-[480px]">
              
              {activeNoteForEnhance.aiEnhancement.status === 'error' ? (
                <div className="flex flex-col items-center justify-center py-10 space-y-4 text-center">
                  <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center text-red-400">
                    <AlertTriangle className="w-8 h-8" />
                  </div>
                  <h4 className="text-lg font-bold text-gray-200">Enhancement Failed</h4>
                  <p className="text-sm text-gray-400 max-w-sm">
                    {activeNoteForEnhance.aiEnhancement.summary || "There was a problem generating the AI enhancement. Please check your API key and try uploading the file again."}
                  </p>
                  {activeNoteForEnhance.type === 'Drive Link' ? (
                    <p className="text-xs text-brand-blue mt-4 font-semibold px-4 py-2 bg-brand-blue/10 rounded-lg border border-white/10">
                      Tip: If you want AI summaries and practice questions, upload the document as a PDF or Text file instead of a Drive Link.
                    </p>
                  ) : (
                    <p className="text-xs text-brand-pink mt-4 font-semibold px-4 py-2 bg-brand-pink/10 rounded-lg border border-white/10">
                      Tip: Re-upload the file to retry now that the API is fixed!
                    </p>
                  )}
                </div>
              ) : activeNoteForEnhance.aiEnhancement.status === 'generating' ? (
                <div className="flex flex-col items-center justify-center py-12 space-y-6 text-center">
                  <div className="relative">
                    <div className="absolute inset-0 bg-brand-teal blur-xl opacity-20 rounded-full animate-pulse-glow"></div>
                    <Loader2 className="w-12 h-12 text-brand-teal animate-spin relative" />
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-lg font-bold text-gray-200 animate-pulse">AI is reading your document...</h4>
                    <p className="text-sm text-gray-400">Extracting key concepts, generating practice questions, and writing a structured summary.</p>
                  </div>
                </div>
              ) : (
                <>
                  {/* Outline / Summary Section */}
                  <div className="space-y-2 text-left animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                    <h4 className="text-xs font-bold text-brand-teal tracking-wide flex items-center gap-2">
                      <BookOpen className="w-4 h-4" />
                      <span>Structured Summary Outline</span>
                    </h4>
                    <div 
                      className="text-sm text-gray-300 leading-relaxed font-normal p-4 rounded-xl bg-white/5 border border-white/5 prose prose-invert max-w-none"
                      dangerouslySetInnerHTML={{ __html: marked.parse(activeNoteForEnhance.aiEnhancement.summary || '') }}
                    />
                  </div>

                  {/* Core Concepts */}
                  <div className="space-y-2 text-left animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                    <h4 className="text-xs font-bold text-brand-blue tracking-wide flex items-center gap-2">
                      <Brain className="w-4 h-4" />
                      <span>Core Academic Concepts</span>
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {activeNoteForEnhance.aiEnhancement.concepts.map((concept, idx) => (
                        <span 
                          key={idx}
                          className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/5 text-[11px] font-semibold text-gray-300 flex items-center gap-2"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-brand-blue"></span>
                          <span>{concept}</span>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Practice Q&A */}
                  <div className="space-y-2 text-left animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
                    <h4 className="text-xs font-bold text-brand-purple tracking-wide flex items-center gap-2">
                      <ListCollapse className="w-4 h-4" />
                      <span>AI-Generated Practice Questions</span>
                    </h4>
                    <div className="space-y-3">
                      {(activeNoteForEnhance?.aiEnhancement?.questions || []).map((item, idx) => (
                          <div key={idx} className="bg-white/5 border border-white/5 rounded-xl p-4 transition-all hover:bg-white/10">
                            <p 
                              className="text-sm font-semibold text-gray-200 mb-2 prose prose-invert max-w-none"
                              dangerouslySetInnerHTML={{ __html: `Q: ${marked.parseInline(item.q || '')}` }}
                            />
                            <div 
                              className="text-xs text-gray-400 prose prose-invert max-w-none"
                              dangerouslySetInnerHTML={{ __html: `<strong>A:</strong> ${marked.parseInline(item.a || '')}` }}
                            />
                          </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

            </div>

            {/* Modal Footer Actions */}
            <div className="p-4 border-t border-border-glass bg-black/20 flex items-center justify-end gap-3">
              <button 
                onClick={handleCloseModal}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-400 hover:text-gray-200 transition-colors cursor-pointer"
              >
                Close Summary
              </button>
              <button 
                onClick={() => handleDownloadStudySet(activeNoteForEnhance)}
                disabled={activeNoteForEnhance.aiEnhancement.status !== 'complete'}
                className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
                  activeNoteForEnhance.aiEnhancement.status === 'complete' 
                    ? 'bg-brand-teal text-brand-dark hover:brightness-110' 
                    : 'bg-white/5 text-gray-500 cursor-not-allowed'
                }`}
              >
                <Download className="w-4 h-4" />
                <span>Download Study Set</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Edit Note Modal */}
      {isEditingNote && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-brand-dark border border-white/10 rounded-2xl w-full max-w-md overflow-hidden animate-scale-in">
            <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/5">
              <h3 className="font-bold text-gray-200">Edit Note Details</h3>
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-400">Note Title</label>
                <input 
                  type="text" 
                  value={editForm.title}
                  onChange={(e) => setEditForm(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-gray-200 focus:border-brand-teal outline-none transition-colors"
                />
              </div>
              
              <div className="flex gap-4">
                <div className="space-y-1.5 flex-1">
                  <label className="text-xs font-semibold text-gray-400">Branch</label>
                  <select 
                    value={editForm.branch}
                    onChange={(e) => setEditForm(prev => ({ ...prev, branch: e.target.value }))}
                    className="w-full bg-brand-dark border border-white/10 rounded-xl px-4 py-2.5 text-sm text-gray-200 focus:border-brand-teal outline-none transition-colors appearance-none"
                  >
                    {branches.filter(b => b !== 'All').map(b => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5 flex-1">
                  <label className="text-xs font-semibold text-gray-400">Semester</label>
                  <select 
                    value={editForm.semester}
                    onChange={(e) => setEditForm(prev => ({ ...prev, semester: e.target.value }))}
                    className="w-full bg-brand-dark border border-white/10 rounded-xl px-4 py-2.5 text-sm text-gray-200 focus:border-brand-teal outline-none transition-colors appearance-none"
                  >
                    {semesters.filter(s => s !== 'All').map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-400">Document URL (Optional)</label>
                <input 
                  type="url" 
                  value={editForm.fileUrl}
                  onChange={(e) => setEditForm(prev => ({ ...prev, fileUrl: e.target.value }))}
                  placeholder="https://drive.google.com/..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-gray-200 focus:border-brand-teal outline-none transition-colors"
                />
              </div>
            </div>
            
            <div className="p-4 border-t border-white/10 flex justify-end gap-3 bg-black/20">
              <button 
                onClick={handleCloseModal}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-gray-400 hover:text-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleSaveEdit}
                className="px-6 py-2 rounded-xl text-sm font-bold bg-brand-teal text-black hover:brightness-110 transition-all shadow-sm"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
      </>
      )}

      {/* Advanced Academic Document Viewer Modal */}
      <AdvancedDocumentViewerModal
        isOpen={Boolean(previewUrl)}
        onClose={handleCloseModal}
        viewingUrl={previewUrl}
        viewingType="pdf"
        title={previewNoteTitle}
        subject={{ name: previewNoteTitle }}
        user={user}
      />

      {/* Syllabus-to-Podcast AI Audio Overview Modal */}
      <SyllabusPodcastModal
        isOpen={showPodcastModal}
        onClose={() => setShowPodcastModal(false)}
        initialTopic={podcastTopic}
        initialSubject={podcastSubject}
      />

      {/* High-Probability Exam Question Predictor Modal */}
      <ExamPredictorModal
        isOpen={showExamPredictorModal}
        onClose={() => setShowExamPredictorModal(false)}
        initialTopic={examTopic}
        initialSubject={examSubject}
      />
</div>
  );
}
