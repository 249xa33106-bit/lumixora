import React, { useMemo, useState } from 'react';
import {
  X, Upload, Link2, FileText, Sparkles, CheckCircle2, AlertTriangle, Loader2, Send
} from 'lucide-react';
import { isFounderEmail } from '../../utils/authSecurity';
import {
  extractLocalAcademicFile,
  importDocumentFromGoogleDrive,
  smartFormatExtractedNotes,
} from '../../services/academicNotesEngine';
import {
  saveAcademyUnitNote,
  uploadAcademicFileToStorage,
} from '../../services/resourceAcademyStore';
import AcademicMarkdownRenderer from './AcademicMarkdownRenderer';

export default function PostNotesModal({
  isOpen,
  onClose,
  user,
  subjects = [],
  initialSubject = null,
  initialUnit = null,
  onPosted,
}) {
  const actorEmail = (user?.email || '').toLowerCase().trim();
  const isFounderOrFaculty =
    user?.role === 'founder' ||
    user?.role === 'faculty' ||
    isFounderEmail(actorEmail);

  const [selectedSubjectId, setSelectedSubjectId] = useState(
    initialSubject?.id || subjects[0]?.id || ''
  );
  const selectedSubject = useMemo(
    () => subjects.find((s) => s.id === selectedSubjectId) || initialSubject || subjects[0] || null,
    [subjects, selectedSubjectId, initialSubject]
  );

  const unitOptions = useMemo(() => {
    if (Array.isArray(selectedSubject?.syllabus) && selectedSubject.syllabus.length > 0) {
      return selectedSubject.syllabus.map((s, idx) => ({
        id: `unit-${idx + 1}`,
        unitNumber: `Unit ${idx + 1}`,
        title: s.includes(':') ? s.split(':')[0].trim() : `Unit ${idx + 1}`,
        topicTitle: s.includes(':') ? s.split(':').slice(1).join(':').trim() : s,
        summary: s,
      }));
    }
    return [
      { id: 'unit-1', unitNumber: 'Unit 1', title: 'Unit 1', topicTitle: selectedSubject?.name || 'Core Unit', summary: '' },
    ];
  }, [selectedSubject]);

  const [selectedUnitId, setSelectedUnitId] = useState(initialUnit?.id || 'unit-1');
  const activeUnit = unitOptions.find((u) => u.id === selectedUnitId) || initialUnit || unitOptions[0];

  const [sourceMode, setSourceMode] = useState('drive'); // 'drive' | 'file' | 'write'
  const [importMode, setImportMode] = useState('smart_formatting'); // 'smart_formatting' | 'preserve_original' | 'ai_enhanced'
  const [driveUrl, setDriveUrl] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [manualMarkdown, setManualMarkdown] = useState('');
  const [extractedResult, setExtractedResult] = useState(null);
  const [formattedMarkdown, setFormattedMarkdown] = useState('');
  const [busy, setBusy] = useState(false);
  const [stageMsg, setStageMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleFilePick = async (e) => {
    const file = e.target.files?.[0];
    if (!file || busy) return;
    setBusy(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      setStageMsg(`Uploading & extracting ${file.name}...`);
      let publicUrl = '';
      try {
        publicUrl = await uploadAcademicFileToStorage(selectedSubject?.id || 'general', file);
      } catch {
        // Fallback if storage unavailable
      }
      const res = await extractLocalAcademicFile({
        file,
        actorEmail: actorEmail || 'scholar@lumixora.in',
        actorRole: isFounderOrFaculty ? 'founder' : (user?.role || 'user'),
        onStage: (_, m) => setStageMsg(m),
      });
      if (!res?.ok) throw new Error(res?.message || 'Could not extract document');
      setExtractedResult({ ...res, uploadedUrl: publicUrl });
      if (!customTitle) setCustomTitle(file.name.replace(/\.[^/.]+$/, ''));

      if (importMode === 'preserve_original') {
        setFormattedMarkdown(res.markdown || '');
      } else {
        setStageMsg('Formatting extracted content into ChatGPT-quality notes...');
        const md = await smartFormatExtractedNotes({
          extractedMarkdown: res.markdown || '',
          extractedImages: res.extractedImages || [],
          subject: selectedSubject,
          unitTitle: customTitle || `${activeUnit.unitNumber}: ${activeUnit.topicTitle}`,
          mode: importMode,
          onToken: (partial) => setFormattedMarkdown(partial),
        });
        setFormattedMarkdown(md || res.markdown || '');
      }
    } catch (err) {
      setErrorMsg(err?.message || 'File extraction failed.');
    } finally {
      setBusy(false);
      setStageMsg('');
    }
  };

  const handleDriveFetch = async () => {
    if (!driveUrl.trim() || busy) return;
    setBusy(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await importDocumentFromGoogleDrive({
        url: driveUrl.trim(),
        actorEmail: actorEmail || 'scholar@lumixora.in',
        actorRole: isFounderOrFaculty ? 'founder' : (user?.role || 'user'),
        onStage: (_, m) => setStageMsg(m),
      });
      if (!res?.ok) throw new Error(res?.message || 'Google Drive import failed.');
      setExtractedResult({ ...res, uploadedUrl: driveUrl.trim() });
      if (!customTitle && res.driveMetadata?.name) setCustomTitle(res.driveMetadata.name);

      if (importMode === 'preserve_original') {
        setFormattedMarkdown(res.markdown || '');
      } else {
        setStageMsg('Formatting Drive document into clean academic notes...');
        const md = await smartFormatExtractedNotes({
          extractedMarkdown: res.markdown || '',
          extractedImages: res.extractedImages || [],
          subject: selectedSubject,
          unitTitle: customTitle || `${activeUnit.unitNumber}: ${activeUnit.topicTitle}`,
          mode: importMode,
          onToken: (partial) => setFormattedMarkdown(partial),
        });
        setFormattedMarkdown(md || res.markdown || '');
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Drive import failed.');
    } finally {
      setBusy(false);
      setStageMsg('');
    }
  };

  const handlePublishPost = async (e) => {
    e.preventDefault();
    if (!selectedSubject || busy) return;
    const finalMd = sourceMode === 'write' ? manualMarkdown : (formattedMarkdown || extractedResult?.markdown || '');
    if (!finalMd.trim() && importMode !== 'preserve_original') {
      setErrorMsg('Please upload a file, import from Drive, or enter note content before posting.');
      return;
    }

    setBusy(true);
    setErrorMsg('');
    try {
      const record = {
        institution: 'GPREC (Autonomous)',
        scheme: selectedSubject.scheme || 'Scheme-2026',
        branch: selectedSubject.branch || 'CSE',
        semester: selectedSubject.semester || 'Sem 1',
        subject_id: selectedSubject.id,
        subject_code: selectedSubject.code || 'SUB',
        subject_name: selectedSubject.name,
        unit_id: activeUnit.id,
        unit_number: activeUnit.unitNumber,
        unit_title: customTitle.trim() || activeUnit.topicTitle || activeUnit.title,
        official_syllabus: activeUnit.summary || '',
        source_type: sourceMode === 'drive' ? 'google_drive' : sourceMode === 'file' ? 'local_upload' : 'curated',
        drive_url: sourceMode === 'drive' ? driveUrl.trim() : null,
        source_hash: extractedResult?.sha256 || null,
        import_mode: importMode,
        original_document_url: extractedResult?.uploadedUrl || null,
        page_count: extractedResult?.pageCount || 1,
        smart_markdown: finalMd,
        ai_enhanced_markdown: importMode === 'ai_enhanced' ? finalMd : '',
        original_pages_json: extractedResult?.pages || [],
        extracted_images_json: extractedResult?.extractedImages || [],
        extraction_warnings_json: extractedResult?.warnings || [],
        status: 'published',
        verified_by: isFounderOrFaculty ? (actorEmail || 'founder@lumixora.com') : null,
      };

      const saved = await saveAcademyUnitNote(
        record,
        actorEmail || 'scholar@lumixora.in',
        isFounderOrFaculty ? 'founder' : (user?.role || 'user'),
        `Posted notes for ${selectedSubject.code} ${activeUnit.unitNumber}`
      );
      setSuccessMsg('Notes posted successfully!');
      onPosted?.(saved.record, selectedSubject, activeUnit);
      setTimeout(() => {
        onClose();
      }, 900);
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to post notes.');
    } finally {
      setBusy(false);
    }
  };

  const previewMd = sourceMode === 'write' ? manualMarkdown : formattedMarkdown;

  return (
    <div className="fixed inset-0 z-[92] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#0e1422] border border-white/15 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-gray-100">
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between bg-[#11192a]">
          <div>
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <Upload className="w-4 h-4 text-teal-400" />
              <span>Post Academic Notes to Resource Academy</span>
            </h3>
            <p className="text-[11px] text-gray-400 mt-0.5">
              Upload PDF / DOCX / Markdown, paste a Google Drive link, or write notes with KaTeX math.
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handlePublishPost} className="p-5 overflow-y-auto space-y-4 text-xs">
          {/* Subject & Unit Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] text-gray-400 block mb-1">Subject</label>
              <select
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id} className="bg-[#111827]">
                    {s.code} — {s.name} ({s.semester})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] text-gray-400 block mb-1">Target Unit</label>
              <select
                value={selectedUnitId}
                onChange={(e) => setSelectedUnitId(e.target.value)}
                className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white"
              >
                {unitOptions.map((u) => (
                  <option key={u.id} value={u.id} className="bg-[#111827]">
                    {u.unitNumber}: {u.topicTitle}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] text-gray-400 block mb-1">Notes Title (optional)</label>
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder={`${activeUnit?.unitNumber}: Complete Notes`}
                className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="text-[11px] text-gray-400 block mb-1">Processing Mode</label>
              <select
                value={importMode}
                onChange={(e) => setImportMode(e.target.value)}
                className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white"
              >
                <option value="smart_formatting">Smart Formatting (ChatGPT Style)</option>
                <option value="preserve_original">Preserve Original Document</option>
                <option value="ai_enhanced">AI Enhanced Notes</option>
              </select>
            </div>
          </div>

          {/* Source Switcher (Drive Link & File Upload always highlighted) */}
          <div className="flex gap-1.5 bg-white/5 p-1 rounded-xl border border-white/10">
            {[
              { id: 'drive', label: 'Google Drive Link', icon: Link2 },
              { id: 'file', label: 'Upload PDF / DOCX / Image', icon: Upload },
              { id: 'write', label: 'Write Markdown + LaTeX', icon: FileText },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSourceMode(tab.id)}
                  className={`flex-1 py-2 px-3 rounded-lg font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                    sourceMode === tab.id ? 'bg-teal-500 text-black' : 'text-gray-300 hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {sourceMode === 'drive' && (
            <div className="p-4 rounded-xl bg-black/40 border border-teal-500/30 space-y-2.5">
              <label className="text-[11px] font-bold text-teal-300 block">
                Paste Google Drive PDF or Google Docs URL
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="url"
                  value={driveUrl}
                  onChange={(e) => setDriveUrl(e.target.value)}
                  placeholder="https://drive.google.com/file/d/... or https://docs.google.com/document/d/..."
                  className="flex-1 bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-white focus:border-teal-400 outline-none"
                />
                <button
                  type="button"
                  disabled={busy || !driveUrl.trim()}
                  onClick={handleDriveFetch}
                  className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 font-extrabold text-black cursor-pointer disabled:opacity-50 shrink-0"
                >
                  Fetch &amp; Format Drive File
                </button>
              </div>
              <p className="text-[10px] text-gray-400">
                Works with &ldquo;Anyone with the link (Viewer)&rdquo; Google Drive PDFs, Docs, or DOCX files.
              </p>
            </div>
          )}

          {sourceMode === 'file' && (
            <label className="block border border-dashed border-white/25 hover:border-teal-400 rounded-xl p-6 text-center cursor-pointer transition-colors">
              <input
                type="file"
                accept=".pdf,.docx,.txt,.md,.png,.jpg,.jpeg"
                onChange={handleFilePick}
                className="hidden"
                disabled={busy}
              />
              <Upload className="w-7 h-7 mx-auto text-teal-400 mb-2" />
              <div className="font-bold text-white">Click to upload PDF, DOCX, Markdown, or Image</div>
              <div className="text-[11px] text-gray-400 mt-1">
                Extracts pages, equations, tables &amp; original diagrams cleanly
              </div>
            </label>
          )}

          {sourceMode === 'write' && (
            <textarea
              rows={8}
              value={manualMarkdown}
              onChange={(e) => setManualMarkdown(e.target.value)}
              placeholder="# Unit Notes&#10;Write Markdown with inline $E=hf$ or display equations $$\\Delta x \\Delta p \\ge \\frac{\\hbar}{2}$$"
              className="w-full p-3.5 rounded-xl bg-black/50 border border-white/15 font-mono text-xs text-white"
            />
          )}

          {stageMsg && (
            <div className="p-3 rounded-xl bg-teal-500/10 border border-teal-500/30 text-teal-300 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span>{stageMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 flex items-center gap-2 font-bold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {previewMd && (
            <div className="rounded-xl border border-white/10 bg-[#0b101b] p-4 max-h-60 overflow-y-auto space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-teal-400">
                Live Preview
              </div>
              <AcademicMarkdownRenderer
                markdown={previewMd.slice(0, 6000)}
                extractedImages={extractedResult?.extractedImages || []}
                theme="oled"
                fontSize="small"
              />
            </div>
          )}

          <div className="pt-2 flex justify-end gap-2 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white/5 text-gray-300 font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="px-5 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-black font-extrabold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{busy ? 'Working...' : 'Post Notes Now'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
