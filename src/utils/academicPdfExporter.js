/**
 * Lumixora Professional Academic PDF Exporter
 * Produces print-clean, selectable-text, multi-page academic PDFs from the rendered
 * continuous notes document (preserving KaTeX equations, SVG diagrams, tables, code blocks,
 * Lumixora header, curriculum metadata, and page numbers with intelligent page-break control).
 */

export function exportAcademicNotesToPdf({
  sourceElement,
  subject,
  unit,
  institution = 'GPREC (Autonomous)',
  scheme = 'Scheme-2026',
  scholarName = 'Scholar',
}) {
  if (!sourceElement) {
    window.print();
    return false;
  }

  const printWin = window.open('', '_blank', 'width=1024,height=820');
  if (!printWin) {
    // Popup blocked fallback: use native window.print()
    window.print();
    return false;
  }

  // Clone KaTeX & Google Fonts stylesheets from parent document so math renders identically
  const styleTags = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
    .map((node) => node.outerHTML)
    .join('\n');

  const safeTitle = `${subject?.code || 'LMX'} — ${subject?.name || 'Subject Notes'} (${unit?.unitNumber || 'Unit'})`;
  const clonedContent = sourceElement.cloneNode(true);
  // Strip any interactive no-print buttons inside content clone
  clonedContent.querySelectorAll('.no-print, .print\\:hidden, button').forEach((btn) => {
    if (!btn.closest('pre')) {
      btn.remove();
    }
  });

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${safeTitle.replace(/</g, '&lt;')}</title>
  ${styleTags}
  <style>
    @page {
      size: A4 portrait;
      margin: 18mm 16mm 18mm 16mm;
      @bottom-right {
        content: "Page " counter(page) " of " counter(pages);
        font-family: 'Inter', sans-serif;
        font-size: 9pt;
        color: #475569;
      }
      @bottom-left {
        content: "Lumixora Resource Academy • Verified Academic Study Material";
        font-family: 'Inter', sans-serif;
        font-size: 9pt;
        color: #64748b;
      }
    }
    html, body {
      background: #ffffff !important;
      color: #0f172a !important;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif !important;
      margin: 0;
      padding: 0;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .pdf-cover-banner {
      border: 1.5px solid #cbd5e1;
      border-top: 5px solid #0d9488;
      border-radius: 10px;
      padding: 16px 20px;
      margin-bottom: 22px;
      background: #f8fafc !important;
    }
    .pdf-brand-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }
    .pdf-brand {
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #0f766e;
    }
    .pdf-meta {
      font-size: 11px;
      color: #475569;
    }
    .pdf-body {
      max-width: 100% !important;
      color: #0f172a !important;
    }
    .pdf-body * {
      color: inherit;
    }
    .pdf-body h1, .pdf-body h2, .pdf-body h3, .pdf-body h4 {
      color: #0f172a !important;
      page-break-after: avoid !important;
      break-after: avoid !important;
    }
    .pdf-body pre, .pdf-body table, .pdf-body figure, .pdf-body blockquote, .pdf-body .katex-display {
      page-break-inside: avoid !important;
      break-inside: avoid !important;
    }
    .pdf-body table {
      width: 100%;
      border-collapse: collapse;
    }
    .pdf-body th {
      background: #f1f5f9 !important;
      color: #0f172a !important;
      border: 1px solid #cbd5e1 !important;
    }
    .pdf-body td {
      border: 1px solid #e2e8f0 !important;
      color: #1e293b !important;
    }
    .pdf-body code {
      background: #f1f5f9 !important;
      color: #0f766e !important;
    }
    .pdf-body pre {
      background: #0f172a !important;
      color: #e2e8f0 !important;
      border-radius: 8px;
    }
    .pdf-body svg {
      max-width: 100% !important;
      height: auto !important;
    }
  </style>
</head>
<body>
  <div class="pdf-cover-banner">
    <div class="pdf-brand-row">
      <div class="pdf-brand">LUMIXORA RESOURCE ACADEMY • VERIFIED ACADEMIC NOTES</div>
      <div class="pdf-meta">${scheme} · ${subject?.branch || 'CSE'} · ${subject?.semester || ''}</div>
    </div>
    <h1 style="margin: 4px 0 6px; font-size: 20px; font-weight: 800; color: #0f172a;">
      ${subject?.code ? `${subject.code} — ` : ''}${subject?.name || 'Academic Subject'}
    </h1>
    <div style="font-size: 13px; font-weight: 600; color: #0f766e; margin-bottom: 4px;">
      ${unit?.unitNumber || 'Unit I'}: ${unit?.topicTitle || unit?.title || ''}
    </div>
    <div class="pdf-meta">
      Institution: ${institution} · Prepared for: ${scholarName} · Generated: ${new Date().toLocaleDateString('en-IN')}
    </div>
  </div>

  <div class="pdf-body">
    ${clonedContent.innerHTML}
  </div>

  <script>
    window.addEventListener('load', () => {
      setTimeout(() => {
        window.focus();
        window.print();
      }, 450);
    });
  </script>
</body>
</html>`;

  printWin.document.open();
  printWin.document.write(html);
  printWin.document.close();
  return true;
}
