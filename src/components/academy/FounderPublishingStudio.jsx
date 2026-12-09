import React, { useEffect, useRef, useState } from 'react';
import {
  Upload, Link2, Sparkles, CheckCircle2, AlertTriangle, ShieldCheck,
  History, RotateCcw, Eye, FileText, Globe, Lock, StopCircle, RefreshCw,
  Save, Send, Flag, Loader2, X, Image as ImageIcon
} from 'lucide-react';
import {
  extractLocalAcademicFile,
  importDocumentFromGoogleDrive,
  smartFormatExtractedNotes,
  generateStructuredUnitNotes,
} from '../../services/academicNotesEngine';
import {
  buildUnitNoteKey,
  checkDuplicateImportHash,
  loadAcademicErrorReports,
  loadNoteVersions,
  resolveAcademicErrorReport,
  saveAcademyUnitNote,
  uploadAcademicFileToStorage,
} from '../../services/resourceAcademyStore';
import AcademicMarkdownRenderer from './AcademicMarkdownRenderer';
import NativePdfReader from './NativePdfReader';
import { isFounderEmail } from '../../utils/authSecurity';

export default function FounderPublishingStudio({
  user,
  subject,
  unit,
  currentNoteRecord,
  onNoteSaved,
  onClose,
}) {
  const actorEmail = (user?.email || '').toLowerCase().trim();
  const isFounder = user?.role === 'founder' || isFounderEmail(actorEmail);

  const [studioTab, setStudioTab] = useState('import'); // 'import' | 'verify' | 'versions' | 'reports'
  const [driveUrl, setDriveUrl] = useState(currentNoteRecord?.drive_url || '');
  const [oauthToken, setOauthToken] = useState('');
  const [importMode, setImportMode] = useState(currentNoteRecord?.import_mode || 'smart_formatting');
  const [officialSyllabus, setOfficialSyllabus] = useState(
    currentNoteRecord?.official_syllabus || unit?.summary || ''
  );

  // Draft working state
  const [draftMarkdown, setDraftMarkdown] = useState(
    currentNoteRecord?.smart_markdown || ''
  );
  const [enhancedMarkdown, setEnhancedMarkdown] = useState(
    currentNoteRecord?.ai_enhanced_markdown || ''
  );
  const [extractedImages, setExtractedImages] = useState(
    currentNoteRecord?.extracted_images_json || []
  );
  const [originalPages, setOriginalPages] = useState(
    currentNoteRecord?.original_pages_json || []
  );
  const [warnings, setWarnings] = useState(
    currentNoteRecord?.extraction_warnings_json || []
  );
  const [sourceHash, setSourceHash] = useState(currentNoteRecord?.source_hash || '');
  const [originalDocUrl, setOriginalDocUrl] = useState(currentNoteRecord?.original_document_url || '');
  const [rawPdfBase64, setRawPdfBase64] = useState(null);
  const [status, setStatus] = useState(currentNoteRecord?.status || 'draft');
  const [sourceType, setSourceType] = useState(currentNoteRecord?.source_type || 'curated');
  const [driveMeta, setDriveMeta] = useState(null);

  // Pipeline Execution State
  const [busy, setBusy] = useState(false);
  const [stageMsg, setStageMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [duplicateAlert, setDuplicateAlert] = useState(null);
  const [versions, setVersions] = useState([]);
  const [errorReports, setErrorReports] = useState([]);
  const [sidePreviewMode, setSidePreviewMode] = useState('rendered'); // 'rendered' | 'editor'
  const abortRef = useRef(null);

  const noteKey = buildUnitNoteKey(subject?.id, unit?.id);

  useEffect(() => {
    if (studioTab === 'versions') {
      loadNoteVersions(noteKey).then(setVersions);
    } else if (studioTab === 'reports') {
      loadAcademicErrorReports().then(setErrorReports);
    }
  }, [studioTab, noteKey]);

  if (!isFounder) {
    return (
      <div className="p-6 rounded-2xl border border-rose-500/30 bg-rose-950/20 text-xs text-rose-200">
        Founder or Authorized Faculty Editor privileges are required to access the Publishing Studio.
      </div>
    );
  }

  const processExtractedResult = async (res, originType, originUrl = '') => {
    if (!res?.ok) {
      setErrorMsg(res?.message || 'Document extraction failed.');
      return;
    }

    // Duplicate detection via SHA-256 checksum
    if (res.sha256) {
      const dup = await checkDuplicateImportHash(res.sha256);
      if (dup && dup.id !== noteKey) {
        setDuplicateAlert(dup);
      } else {
        setDuplicateAlert(null);
      }
      setSourceHash(res.sha256);
    }

    setSourceType(originType);
    setDriveMeta(res.driveMetadata || { name: res.filename, pageCount: res.pageCount });
    setOriginalPages(res.pages || []);
    setExtractedImages(res.extractedImages || []);
    setWarnings(res.warnings || []);
    if (res.rawPdfBase64) setRawPdfBase64(res.rawPdfBase64);
    if (originUrl) setOriginalDocUrl(originUrl);

    if (importMode === 'preserve_original') {
      setDraftMarkdown(res.markdown || '');
    } else if (importMode === 'ai_enhanced') {
      setStageMsg('Applying Smart Formatting & AI Enhancements while preserving original figures...');
      abortRef.current = new AbortController();
      const formatted = await smartFormatExtractedNotes({
        extractedMarkdown: res.markdown || '',
        extractedImages: res.extractedImages || [],
        subject,
        unitTitle: `${unit?.unitNumber}: ${unit?.topicTitle || unit?.title}`,
        mode: 'smart_formatting',
        onToken: (partial) => setDraftMarkdown(partial),
        signal: abortRef.current.signal,
      });
      setDraftMarkdown(formatted);
      const enhanced = await smartFormatExtractedNotes({
        extractedMarkdown: formatted,
        extractedImages: res.extractedImages || [],
        subject,
        unitTitle: `${unit?.unitNumber}: ${unit?.topicTitle || unit?.title}`,
        mode: 'ai_enhanced',
        onToken: (partial) => setEnhancedMarkdown(partial),
        signal: abortRef.current.signal,
      });
      setEnhancedMarkdown(enhanced);
    } else {
      // Smart Formatting (Default Mode)
      setStageMsg('Transforming extracted document into structured ChatGPT-style notes...');
      abortRef.current = new AbortController();
      const formatted = await smartFormatExtractedNotes({
        extractedMarkdown: res.markdown || '',
        extractedImages: res.extractedImages || [],
        subject,
        unitTitle: `${unit?.unitNumber}: ${unit?.topicTitle || unit?.title}`,
        mode: 'smart_formatting',
        onToken: (partial) => setDraftMarkdown(partial),
        signal: abortRef.current.signal,
      });
      setDraftMarkdown(formatted);
    }

    setStatus('draft');
    setStudioTab('verify');
    setStageMsg('');
  };

  const handleDriveImport = async (e) => {
    e.preventDefault();
    if (!driveUrl.trim() || busy) return;
    setBusy(true);
    setErrorMsg('');
    setDuplicateAlert(null);
    try {
      const res = await importDocumentFromGoogleDrive({
        url: driveUrl.trim(),
        oauthToken: oauthToken.trim(),
        actorEmail,
        actorRole: user?.role || 'founder',
        onStage: (_, msg) => setStageMsg(msg),
      });
      await processExtractedResult(res, 'google_drive', driveUrl.trim());
    } catch (err) {
      setErrorMsg(err?.message || 'Google Drive import failed.');
    } finally {
      setBusy(false);
      setStageMsg('');
    }
  };

  const handleLocalFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || busy) return;
    setBusy(true);
    setErrorMsg('');
    setDuplicateAlert(null);
    try {
      let publicUrl = '';
      try {
        publicUrl = await uploadAcademicFileToStorage(subject?.id || 'general', file);
      } catch {
        // Storage bucket upload optional offline
      }
      const res = await extractLocalAcademicFile({
        file,
        actorEmail,
        actorRole: user?.role || 'founder',
        onStage: (_, msg) => setStageMsg(msg),
      });
      await processExtractedResult(res, 'local_upload', publicUrl);
    } catch (err) {
      setErrorMsg(err?.message || 'Local document upload failed.');
    } finally {
      setBusy(false);
      setStageMsg('');
    }
  };

  const handleGenerateCompleteAiUnit = async () => {
    if (busy) return;
    setBusy(true);
    setErrorMsg('');
    abortRef.current = new AbortController();
    try {
      const md = await generateStructuredUnitNotes({
        institution: currentNoteRecord?.institution || 'GPREC (Autonomous)',
        scheme: subject?.scheme || 'Scheme-2026',
        branch: subject?.branch || 'CSE',
        semester: subject?.semester || 'Sem 1',
        subject,
        unit: { ...unit, summary: officialSyllabus },
        learningMode: 'detailed',
        onTopicProgress: (p) => setStageMsg(`Generating Topic ${p.currentIndex}/${p.totalSteps}: ${p.topicTitle}`),
        onStreamUpdate: (partial) => setDraftMarkdown(partial),
        signal: abortRef.current.signal,
      });
      setDraftMarkdown(md);
      setSourceType('ai_generated');
      setStatus('draft');
      setStudioTab('verify');
    } catch (err) {
      if (err?.name !== 'AbortError') {
        setErrorMsg(err?.message || 'AI generation failed.');
      }
    } finally {
      setBusy(false);
      setStageMsg('');
    }
  };

  const handleStopJob = () => {
    abortRef.current?.abort();
    setBusy(false);
    setStageMsg('Generation stopped by founder.');
  };

  const handlePersistNote = async (targetStatus) => {
    // Safety block: do not publish empty or unverified low-confidence content blindly
    if (targetStatus === 'published' && (!draftMarkdown.trim() && importMode !== 'preserve_original')) {
      setErrorMsg('Cannot publish empty notes. Import a document or generate syllabus notes first.');
      return;
    }

    setBusy(true);
    setErrorMsg('');
    try {
      const payload = {
        ...(currentNoteRecord || {}),
        institution: currentNoteRecord?.institution || 'GPREC (Autonomous)',
        scheme: subject?.scheme || 'Scheme-2026',
        branch: subject?.branch || 'CSE',
        semester: subject?.semester || 'Sem 1',
        subject_id: subject?.id,
        subject_code: subject?.code || 'SUB',
        subject_name: subject?.name || 'Academic Subject',
        unit_id: unit?.id || 'unit-1',
        unit_number: unit?.unitNumber || 'Unit 1',
        unit_title: unit?.topicTitle || unit?.title || 'Unit Notes',
        official_syllabus: officialSyllabus,
        source_type: sourceType,
        drive_file_id: driveMeta?.id || currentNoteRecord?.drive_file_id || null,
        drive_url: driveUrl || currentNoteRecord?.drive_url || null,
        drive_modified_time: driveMeta?.modifiedTime || null,
        source_hash: sourceHash || null,
        import_mode: importMode,
        original_document_url: originalDocUrl || null,
        page_count: originalPages.length || currentNoteRecord?.page_count || 0,
        smart_markdown: draftMarkdown,
        ai_enhanced_markdown: enhancedMarkdown,
        original_pages_json: originalPages,
        extracted_images_json: extractedImages,
        extraction_warnings_json: warnings,
        status: targetStatus,
        verified_by: targetStatus === 'verified' || targetStatus === 'published' ? actorEmail : currentNoteRecord?.verified_by || null,
      };

      const saved = await saveAcademyUnitNote(
        payload,
        actorEmail,
        user?.role || 'founder',
        `Saved as ${targetStatus} via Founder Publishing Studio (${importMode})`
      );
      setStatus(targetStatus);
      onNoteSaved?.(saved.record);
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to save unit note.');
    } finally {
      setBusy(false);
    }
  };

  const handleRestoreVersion = (ver) => {
    setDraftMarkdown(ver.smart_markdown || '');
    setEnhancedMarkdown(ver.ai_enhanced_markdown || '');
    setExtractedImages(ver.extracted_images_json || []);
    setImportMode(ver.import_mode || 'smart_formatting');
    setStatus('draft');
    setStudioTab('verify');
  };

  return (
    <div className="rounded-2xl border border-teal-500/35 bg-[#0b101b] text-gray-100 shadow-2xl overflow-hidden my-6">
      {/* Studio Header */}
      <div className="px-5 py-4 border-b border-white/10 bg-[#0f1625] flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-teal-400">
            <ShieldCheck className="w-4 h-4" />
            <span>Founder Academic Publishing Studio</span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] ${
              status === 'published'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : status === 'verified'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
            }`}>
              {status.toUpperCase()}
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-0.5">
            {subject?.code} · {unit?.unitNumber}: {unit?.topicTitle || unit?.title}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {['import', 'verify', 'versions', 'reports'].map((tabId) => (
            <button
              key={tabId}
              type="button"
              onClick={() => setStudioTab(tabId)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize cursor-pointer ${
                studioTab === tabId ? 'bg-teal-500 text-black' : 'bg-white/5 text-gray-300 hover:bg-white/10'
              }`}
            >
              {tabId === 'import'
                ? '1. Drive & AI Ingest'
                : tabId === 'verify'
                ? '2. Side-by-Side Verify & Edit'
                : tabId === 'versions'
                ? '3. Versions'
                : '4. Error Reports'}
            </button>
          ))}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Live Progress & Errors */}
      {stageMsg && (
        <div className="px-5 py-2.5 bg-teal-500/10 border-b border-teal-500/20 flex items-center justify-between gap-3 text-xs text-teal-300">
          <div className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            <span>{stageMsg}</span>
          </div>
          {busy && (
            <button
              type="button"
              onClick={handleStopJob}
              className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/40 font-bold flex items-center gap-1 cursor-pointer"
            >
              <StopCircle className="w-3.5 h-3.5" /> Stop
            </button>
          )}
        </div>
      )}

      {errorMsg && (
        <div className="px-5 py-3 bg-rose-500/10 border-b border-rose-500/30 flex items-start gap-2 text-xs text-rose-300">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {duplicateAlert && (
        <div className="px-5 py-2.5 bg-amber-500/10 border-b border-amber-500/30 flex items-center gap-2 text-xs text-amber-300">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            Duplicate checksum detected: matching content was previously imported under{' '}
            <strong>{duplicateAlert.subject_name} — {duplicateAlert.unit_title}</strong> (v{duplicateAlert.version}).
          </span>
        </div>
      )}

      {/* TAB 1: GOOGLE DRIVE / FILE UPLOAD / AI GENERATOR */}
      {studioTab === 'import' && (
        <div className="p-5 space-y-5">
          {/* Import Mode Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { id: 'preserve_original', title: 'Preserve Original', desc: 'Display original PDF pages natively via PDF.js without altering layout' },
              { id: 'smart_formatting', title: 'Smart Formatting (Default)', desc: 'Convert to clean ChatGPT-style notes while keeping all original figures & values' },
              { id: 'ai_enhanced', title: 'AI Enhanced Notes', desc: 'Keep verified original notes + separate labeled AI examples & practice' },
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setImportMode(mode.id)}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                  importMode === mode.id
                    ? 'bg-teal-500/15 border-teal-400 text-white'
                    : 'bg-white/[0.03] border-white/10 text-gray-400 hover:border-white/25'
                }`}
              >
                <div className="text-xs font-bold text-teal-300 mb-1">{mode.title}</div>
                <div className="text-[11px] leading-relaxed">{mode.desc}</div>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Google Drive URL Form */}
            <form onSubmit={handleDriveImport} className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <Link2 className="w-4 h-4 text-teal-400" />
                <span>Import from Google Drive / Google Docs</span>
              </div>
              <input
                type="url"
                value={driveUrl}
                onChange={(e) => setDriveUrl(e.target.value)}
                placeholder="https://drive.google.com/file/d/... or https://docs.google.com/document/d/..."
                className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:border-teal-400 outline-none"
                required
              />
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">
                  Optional Google OAuth Access Token (only required for private restricted Drive files)
                </label>
                <input
                  type="password"
                  value={oauthToken}
                  onChange={(e) => setOauthToken(e.target.value)}
                  placeholder="ya29.... (leave blank for Anyone-with-link files)"
                  className="w-full px-3 py-1.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white focus:border-teal-400 outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-black text-xs font-black flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{busy ? 'Importing & Extracting...' : 'Fetch & Extract Google Drive Document'}</span>
              </button>
            </form>

            {/* Local File Upload + AI Generator */}
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <Upload className="w-4 h-4 text-teal-400" />
                <span>Upload Local PDF / DOCX / Markdown / Image</span>
              </div>
              <label className="block border border-dashed border-white/20 hover:border-teal-400 rounded-xl p-4 text-center cursor-pointer transition-colors">
                <input
                  type="file"
                  accept=".pdf,.docx,.txt,.md,.png,.jpg,.jpeg"
                  onChange={handleLocalFileUpload}
                  className="hidden"
                  disabled={busy}
                />
                <FileText className="w-6 h-6 mx-auto text-gray-400 mb-1.5" />
                <span className="text-xs font-semibold text-gray-300 block">Click to select PDF, DOCX, Markdown, or Scanned Image</span>
                <span className="text-[10px] text-gray-500">Extracts text, tables, equations, original embedded figures &amp; page fallbacks</span>
              </label>

              <div className="pt-2 border-t border-white/10 space-y-2">
                <label className="text-[10px] text-gray-400 block font-bold uppercase tracking-wider">
                  Official Syllabus Topics for AI Generation
                </label>
                <textarea
                  rows={2}
                  value={officialSyllabus}
                  onChange={(e) => setOfficialSyllabus(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:border-teal-400 outline-none"
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleGenerateCompleteAiUnit}
                  className="w-full py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                  <span>Generate Complete Multi-Stage AI Unit Notes</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SIDE-BY-SIDE VERIFICATION & MARKDOWN EDITOR */}
      {studioTab === 'verify' && (
        <div className="p-5 space-y-4">
          {warnings.length > 0 && (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1.5 text-xs text-amber-200">
              <div className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span>Extraction Alerts &amp; Low-Confidence Flags ({warnings.length})</span>
              </div>
              <ul className="list-disc pl-5 space-y-0.5 text-[11px]">
                {warnings.map((w, idx) => (
                  <li key={idx}>Page {w.page}: {w.message}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Left: Original Source Pages / Figures / PDF */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-gray-300">
                <span>Original Source Context ({originalPages.length || 0} pages, {extractedImages.length} figures)</span>
              </div>

              {rawPdfBase64 || originalDocUrl ? (
                <NativePdfReader
                  pdfBase64={rawPdfBase64}
                  pdfUrl={originalDocUrl}
                  title={driveMeta?.name || unit?.unitNumber || 'Source PDF'}
                  theme="oled"
                />
              ) : (
                <div className="p-4 rounded-xl bg-black/40 border border-white/10 max-h-[420px] overflow-y-auto text-xs space-y-3">
                  {originalPages.length === 0 ? (
                    <p className="text-gray-500">No external source PDF attached for this draft. Editing AI/curated notes directly.</p>
                  ) : (
                    originalPages.map((pg) => (
                      <div key={pg.page} className="pb-3 border-b border-white/10">
                        <div className="text-[10px] font-mono text-teal-400 mb-1">
                          Page {pg.page} · Confidence: {pg.confidence}
                        </div>
                        <p className="whitespace-pre-wrap text-gray-300 text-[11px]">{pg.text || '[Visual/Scanned Page]'}</p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {extractedImages.length > 0 && (
                <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
                  <div className="text-[11px] font-bold text-gray-300 flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-teal-400" />
                    <span>Preserved Original Figures (click to insert into Markdown)</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 max-h-40 overflow-y-auto">
                    {extractedImages.map((img) => (
                      <button
                        key={img.id}
                        type="button"
                        onClick={() => setDraftMarkdown((prev) => `${prev}\n\n![${img.caption}](academy-fig://${img.id})\n*${img.caption}*\n`)}
                        className="p-1.5 rounded-lg bg-black/50 border border-white/10 hover:border-teal-400 text-left cursor-pointer"
                      >
                        <img src={img.dataUrl} alt={img.caption} className="h-14 w-full object-contain rounded" />
                        <span className="text-[9px] text-gray-400 block truncate mt-1">P.{img.page}: {img.caption}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right: Transformed Markdown + Preview */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-300">Formatted Academic Notes (Markdown + KaTeX)</span>
                <div className="flex gap-1 bg-white/5 p-0.5 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setSidePreviewMode('rendered')}
                    className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${sidePreviewMode === 'rendered' ? 'bg-teal-500 text-black' : 'text-gray-300'}`}
                  >
                    Rendered Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => setSidePreviewMode('editor')}
                    className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${sidePreviewMode === 'editor' ? 'bg-teal-500 text-black' : 'text-gray-300'}`}
                  >
                    Edit Source
                  </button>
                </div>
              </div>

              {sidePreviewMode === 'editor' ? (
                <textarea
                  rows={18}
                  value={draftMarkdown}
                  onChange={(e) => setDraftMarkdown(e.target.value)}
                  className="w-full p-3.5 rounded-xl bg-black/60 border border-white/15 font-mono text-xs text-gray-100 focus:border-teal-400 outline-none leading-relaxed"
                />
              ) : (
                <div className="p-4 rounded-xl bg-[#0e1422] border border-white/10 max-h-[520px] overflow-y-auto">
                  {draftMarkdown ? (
                    <AcademicMarkdownRenderer markdown={draftMarkdown} extractedImages={extractedImages} theme="oled" fontSize="small" />
                  ) : (
                    <p className="text-xs text-gray-500 py-10 text-center">No draft notes loaded yet. Use Tab 1 to import or generate.</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Publishing Action Footer */}
          <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
            <div className="text-[11px] text-gray-400">
              Changes are versioned automatically on save. Unverified drafts remain hidden from students.
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => handlePersistNote('draft')}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" /> Save Draft
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handlePersistNote('verified')}
                className="px-3.5 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Mark Verified
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handlePersistNote('published')}
                className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-black text-xs font-black flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" /> Publish to Students
              </button>
              {status === 'published' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handlePersistNote('unpublished')}
                  className="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 text-xs font-bold cursor-pointer"
                >
                  Unpublish
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: VERSION HISTORY */}
      {studioTab === 'versions' && (
        <div className="p-5 space-y-3">
          {versions.length === 0 ? (
            <p className="text-xs text-gray-400">No cloud snapshot history found for this unit yet.</p>
          ) : (
            versions.map((v) => (
              <div key={v.id} className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-bold text-white">
                    Version v{v.version} · <span className="text-teal-400">{v.status}</span> ({v.import_mode})
                  </div>
                  <div className="text-[11px] text-gray-400 mt-0.5">
                    {v.change_summary} · by {v.actor_email} · {new Date(v.created_at).toLocaleString()}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRestoreVersion(v)}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Restore
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 4: STUDENT REPORTED ACADEMIC ERRORS */}
      {studioTab === 'reports' && (
        <div className="p-5 space-y-3">
          {errorReports.length === 0 ? (
            <p className="text-xs text-gray-400">No student-reported academic errors in queue.</p>
          ) : (
            errorReports.map((rep) => (
              <div key={rep.id} className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <Flag className="w-3.5 h-3.5 text-amber-400" />
                    {rep.subject_name} · {rep.unit_title}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-white/10 uppercase font-mono">
                    {rep.status}
                  </span>
                </div>
                {rep.quoted_excerpt && (
                  <p className="text-[11px] italic text-gray-400 border-l-2 border-amber-400/50 pl-2">
                    &ldquo;{rep.quoted_excerpt}&rdquo;
                  </p>
                )}
                <p className="text-gray-200">{rep.description}</p>
                <div className="flex items-center justify-between text-[11px] text-gray-400 pt-1">
                  <span>Reported by {rep.reporter_name} ({rep.reporter_email})</span>
                  {rep.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await resolveAcademicErrorReport(rep.id, 'resolved', 'Corrected and verified', actorEmail);
                          setErrorReports((prev) => prev.map((r) => (r.id === rep.id ? { ...r, status: 'resolved' } : r)));
                        }}
                        className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 font-bold cursor-pointer"
                      >
                        Mark Resolved
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await resolveAcademicErrorReport(rep.id, 'dismissed', 'Reviewed — matches official reference', actorEmail);
                          setErrorReports((prev) => prev.map((r) => (r.id === rep.id ? { ...r, status: 'dismissed' } : r)));
                        }}
                        className="px-2.5 py-1 rounded bg-white/10 text-gray-300 font-bold cursor-pointer"
                      >
                        Dismiss
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
