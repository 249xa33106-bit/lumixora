import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';
import {
  ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Search, Maximize2, Minimize2,
  Download, FileText, Loader2, AlertCircle, RotateCcw
} from 'lucide-react';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

function base64ToUint8Array(b64) {
  const clean = b64.replace(/^data:[^;]+;base64,/, '');
  const bin = atob(clean);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export default function NativePdfReader({
  pdfBase64 = null,
  pdfUrl = '',
  title = 'Original Academic Document',
  theme = 'oled',
  allowDownload = true,
}) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [pdfDoc, setPdfDoc] = useState(null);
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(1.15);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [searchMatches, setSearchMatches] = useState([]);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const isLight = theme === 'paper' || theme === 'sepia';

  // Load PDF from base64 or direct HTTPS URL
  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!pdfBase64 && !pdfUrl) {
        setPdfDoc(null);
        return;
      }
      setLoading(true);
      setError('');
      try {
        let task;
        if (pdfBase64) {
          task = pdfjsLib.getDocument({ data: base64ToUint8Array(pdfBase64) });
        } else if (pdfUrl.includes('drive.google.com')) {
          // Cross-origin Drive links cannot be fetched anonymously in browser without proxy
          setPdfDoc(null);
          setLoading(false);
          return;
        } else {
          task = pdfjsLib.getDocument({ url: pdfUrl, withCredentials: false });
        }
        const doc = await task.promise;
        if (!cancelled) {
          setPdfDoc(doc);
          setNumPages(doc.numPages);
          setCurrentPage(1);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err?.message || 'Unable to load native PDF stream directly.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [pdfBase64, pdfUrl]);

  // Render active page cleanly on canvas
  useEffect(() => {
    let active = true;
    async function renderPage() {
      if (!pdfDoc || !canvasRef.current) return;
      try {
        const page = await pdfDoc.getPage(currentPage);
        if (!active) return;
        const viewport = page.getViewport({ scale: zoom });
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const ratio = window.devicePixelRatio || 1;
        canvas.width = Math.floor(viewport.width * ratio);
        canvas.height = Math.floor(viewport.height * ratio);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        await page.render({ canvasContext: ctx, viewport }).promise;
      } catch {
        // Ignore cancelled render
      }
    }
    renderPage();
    return () => {
      active = false;
    };
  }, [pdfDoc, currentPage, zoom]);

  const handleSearchDocument = async (e) => {
    e?.preventDefault();
    const q = searchTerm.trim().toLowerCase();
    if (!q || !pdfDoc) {
      setSearchMatches([]);
      return;
    }
    const matches = [];
    for (let p = 1; p <= pdfDoc.numPages; p++) {
      const page = await pdfDoc.getPage(p);
      const tc = await page.getTextContent();
      const txt = tc.items.map((it) => it.str).join(' ');
      if (txt.toLowerCase().includes(q)) {
        matches.push(p);
      }
    }
    setSearchMatches(matches);
    if (matches.length > 0) setCurrentPage(matches[0]);
  };

  const handleDownload = () => {
    if (!allowDownload) return;
    if (pdfBase64) {
      const bytes = base64ToUint8Array(pdfBase64);
      const blob = new Blob([bytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${title.replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } else if (pdfUrl) {
      window.open(pdfUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Fallback notice when only a raw Drive link exists without extracted bytes yet
  if (!pdfDoc && !loading && pdfUrl && pdfUrl.includes('drive.google.com') && !pdfBase64) {
    return (
      <div className={`rounded-2xl border p-8 text-center space-y-3 ${isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-[#0b101b] border-white/10 text-gray-200'}`}>
        <FileText className="w-10 h-10 mx-auto text-teal-400" />
        <h4 className="text-base font-bold">Original Document Stored on Google Drive</h4>
        <p className="text-xs opacity-80 max-w-md mx-auto">
          Use Founder Studio &ldquo;Import from Google Drive&rdquo; to ingest and cache original PDF bytes into Lumixora’s native PDF.js reader.
        </p>
        {allowDownload && (
          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-500 text-black text-xs font-bold"
          >
            <Download className="w-3.5 h-3.5" /> Open Source Link
          </a>
        )}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`rounded-2xl border overflow-hidden flex flex-col ${
        isLight ? 'bg-slate-100 border-slate-200 text-slate-900' : 'bg-[#090d16] border-white/10 text-gray-100'
      }`}
    >
      {/* Reader Control Bar */}
      <div className={`px-3 py-2.5 border-b flex flex-wrap items-center justify-between gap-2 ${isLight ? 'bg-white border-slate-200' : 'bg-[#0e1422] border-white/10'}`}>
        <div className="flex items-center gap-2 text-xs font-bold">
          <FileText className="w-4 h-4 text-teal-400 shrink-0" />
          <span className="truncate max-w-[180px] sm:max-w-[260px]">{title}</span>
          {numPages > 0 && (
            <span className="text-[11px] font-mono opacity-75">
              Page {currentPage} / {numPages}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {pdfDoc && (
            <form onSubmit={handleSearchDocument} className="flex items-center gap-1 mr-1">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 opacity-60" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Find in PDF..."
                  className={`pl-7 pr-2 py-1 rounded-lg text-xs border w-28 sm:w-36 outline-none ${
                    isLight ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-black/40 border-white/15 text-white'
                  }`}
                />
              </div>
              {searchMatches.length > 0 && (
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-teal-500/20 text-teal-400">
                  {searchMatches.length} pg
                </span>
              )}
            </form>
          )}

          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 cursor-pointer"
            title="Previous Page"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={currentPage >= numPages}
            onClick={() => setCurrentPage((p) => Math.min(numPages, p + 1))}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 cursor-pointer"
            title="Next Page"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.15).toFixed(2))))}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 cursor-pointer"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-[11px] font-mono px-1">{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))))}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 cursor-pointer"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1.15)}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 cursor-pointer"
            title="Reset Zoom"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 cursor-pointer"
            title="Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {allowDownload && (pdfBase64 || pdfUrl) && (
            <button
              type="button"
              onClick={handleDownload}
              className="px-2.5 py-1 rounded-lg bg-teal-500 text-black text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Download</span>
            </button>
          )}
        </div>
      </div>

      {/* PDF Canvas Viewport */}
      <div className="overflow-auto max-h-[75vh] p-4 flex justify-center items-start min-h-[420px]">
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 gap-2 text-xs opacity-75">
            <Loader2 className="w-6 h-6 animate-spin text-teal-400" />
            <span>Rendering original document via PDF.js...</span>
          </div>
        )}
        {!loading && error && (
          <div className="flex flex-col items-center justify-center py-16 text-center gap-2 text-xs text-rose-400 max-w-md">
            <AlertCircle className="w-6 h-6" />
            <span>{error}</span>
          </div>
        )}
        {!loading && !error && pdfDoc && (
          <canvas ref={canvasRef} className="shadow-2xl rounded-lg border border-black/15" />
        )}
      </div>
    </div>
  );
}
