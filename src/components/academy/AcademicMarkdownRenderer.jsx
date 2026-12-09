import React, { useEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeHighlight from 'rehype-highlight';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import mermaid from 'mermaid';
import { Copy, Check, Maximize2, X, Image as ImageIcon } from 'lucide-react';
import EducationalDiagramRenderer from './EducationalDiagramRenderer';

// Extend rehype-sanitize schema cleanly so KaTeX MathML/HTML spans & highlight classes survive sanitization safely
const ACADEMIC_SANITIZE_SCHEMA = {
  ...defaultSchema,
  tagNames: [
    ...(defaultSchema.tagNames || []),
    'math', 'semantics', 'mrow', 'mi', 'mo', 'mn', 'mtext', 'mspace',
    'msup', 'msub', 'msubsup', 'mfrac', 'msqrt', 'mroot', 'mtable', 'mtr', 'mtd',
    'mover', 'munder', 'munderover', 'annotation', 'span', 'div', 'figure', 'figcaption',
  ],
  attributes: {
    ...defaultSchema.attributes,
    '*': [...(defaultSchema.attributes?.['*'] || []), 'className', 'ariaHidden', 'aria-hidden'],
    span: ['className', 'style', 'ariaHidden', 'aria-hidden'],
    div: ['className', 'style'],
    math: ['xmlns', 'display'],
    annotation: ['encoding'],
    code: ['className'],
    img: ['src', 'alt', 'title', 'width', 'height'],
  },
  protocols: {
    ...defaultSchema.protocols,
    src: ['https', 'http', 'data', 'academy-fig'],
  },
};

function normalizeLatexDelimiters(mdText) {
  if (!mdText) return '';
  return mdText
    .replace(/\r\n/g, '\n')
    // Convert \[ ... \] display math to $$ ... $$
    .replace(/\\\[([\s\S]*?)\\\]/g, (_, inner) => `\n\n$$\n${inner.trim()}\n$$\n\n`)
    // Convert \( ... \) inline math to $ ... $
    .replace(/\\\(([\s\S]*?)\\\)/g, (_, inner) => `$${inner.trim()}$`);
}

function MermaidDiagramBlock({ code, theme }) {
  const containerRef = useRef(null);
  const [svgHtml, setSvgHtml] = useState('');
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    let active = true;
    try {
      mermaid.initialize({
        startOnLoad: false,
        theme: theme === 'paper' ? 'default' : theme === 'sepia' ? 'neutral' : 'dark',
        securityLevel: 'strict',
        flowchart: { useMaxWidth: true, htmlLabels: false, curve: 'basis' },
      });
      const id = `acad_mm_${Math.random().toString(36).slice(2, 9)}`;
      mermaid
        .render(id, code.trim())
        .then(({ svg }) => {
          if (active) setSvgHtml(svg);
        })
        .catch(() => {
          if (active) setSvgHtml('');
        });
    } catch {
      // Fallback renders raw clean block
    }
    return () => {
      active = false;
    };
  }, [code, theme]);

  if (!svgHtml) {
    return (
      <pre className="my-4 p-4 rounded-xl border border-white/10 bg-black/30 text-xs font-mono overflow-x-auto">
        {code}
      </pre>
    );
  }

  return (
    <>
      <div
        ref={containerRef}
        onClick={() => setZoomed(true)}
        className="my-5 p-4 rounded-xl border border-black/10 dark:border-white/10 bg-black/10 overflow-x-auto cursor-zoom-in relative group break-inside-avoid"
      >
        <button
          type="button"
          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity px-2 py-1 rounded-lg bg-black/70 text-white text-[10px] font-bold flex items-center gap-1"
        >
          <Maximize2 className="w-3 h-3" /> Expand
        </button>
        <div className="flex justify-center" dangerouslySetInnerHTML={{ __html: svgHtml }} />
      </div>

      {zoomed && (
        <div
          className="fixed inset-0 z-[90] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setZoomed(false)}
        >
          <div
            className="w-full max-w-4xl bg-[#0e1422] border border-white/15 rounded-2xl p-6 max-h-[90vh] overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end mb-3">
              <button
                type="button"
                onClick={() => setZoomed(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex justify-center" dangerouslySetInnerHTML={{ __html: svgHtml }} />
          </div>
        </div>
      )}
    </>
  );
}

function CodeBlockWithCopy({ className, children, isLight }) {
  const [copied, setCopied] = useState(false);
  const rawText = String(children || '').replace(/\n$/, '');
  const langMatch = /language-([a-zA-Z0-9_-]+)/.exec(className || '');
  const lang = langMatch?.[1] || '';

  const handleCopy = () => {
    navigator.clipboard?.writeText(rawText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className={`my-5 rounded-xl border overflow-hidden break-inside-avoid ${
        isLight ? 'bg-slate-900 border-slate-300 text-slate-100' : 'bg-[#070b14] border-white/10 text-gray-100'
      }`}
    >
      <div className="px-4 py-1.5 bg-white/[0.04] border-b border-white/10 flex items-center justify-between text-[11px] font-mono text-gray-400">
        <span className="uppercase tracking-wider">{lang || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1 hover:text-white transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-xs sm:text-[13px] leading-relaxed font-mono">
        <code className={className}>{children}</code>
      </pre>
    </div>
  );
}

export default function AcademicMarkdownRenderer({
  markdown = '',
  extractedImages = [],
  theme = 'oled',
  fontSize = 'medium',
  searchHighlight = '',
}) {
  const [zoomedImage, setZoomedImage] = useState(null);
  const isLight = theme === 'paper' || theme === 'sepia';

  const normalizedMarkdown = useMemo(() => normalizeLatexDelimiters(markdown), [markdown]);

  const imageMap = useMemo(() => {
    const map = new Map();
    (extractedImages || []).forEach((img) => {
      if (img?.id) map.set(img.id, img);
    });
    return map;
  }, [extractedImages]);

  const sizeClass = {
    small: 'text-[14px] leading-[1.72]',
    medium: 'text-[15.5px] leading-[1.8]',
    large: 'text-[17px] leading-[1.85]',
  }[fontSize] || 'text-[15.5px] leading-[1.8]';

  const textColor = isLight
    ? theme === 'sepia'
      ? 'text-[#2b1f11]'
      : 'text-slate-800'
    : 'text-[#e5e7eb]';

  const headingColor = isLight
    ? theme === 'sepia'
      ? 'text-[#1c1309]'
      : 'text-slate-900'
    : 'text-white';

  const mutedBorder = isLight
    ? theme === 'sepia'
      ? 'border-[#d8c89f]'
      : 'border-slate-200'
    : 'border-white/10';

  return (
    <div className={`academic-editorial-doc font-inter ${sizeClass} ${textColor} max-w-none`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[
          [rehypeKatex, { throwOnError: false, strict: false }],
          rehypeHighlight,
          [rehypeSanitize, ACADEMIC_SANITIZE_SCHEMA],
        ]}
        components={{
          h1: ({ children }) => {
            const id = String(children).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
            return (
              <h1 id={id} className={`text-2xl sm:text-3xl font-extrabold tracking-tight mt-8 mb-4 pb-3 border-b ${mutedBorder} ${headingColor}`}>
                {children}
              </h1>
            );
          },
          h2: ({ children }) => {
            const id = String(children).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
            return (
              <h2 id={id} className={`text-xl sm:text-2xl font-bold tracking-tight mt-9 mb-3 pb-2 border-b ${mutedBorder} ${headingColor} scroll-mt-20`}>
                {children}
              </h2>
            );
          },
          h3: ({ children }) => {
            const id = String(children).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
            return (
              <h3 id={id} className={`text-base sm:text-lg font-bold mt-6 mb-2 ${isLight ? 'text-teal-800' : 'text-teal-300'} scroll-mt-20`}>
                {children}
              </h3>
            );
          },
          h4: ({ children }) => (
            <h4 className={`text-sm sm:text-base font-bold mt-4 mb-1.5 ${headingColor}`}>
              {children}
            </h4>
          ),
          p: ({ children }) => {
            const flat = React.Children.toArray(children)
              .map((c) => (typeof c === 'string' ? c : ''))
              .join('')
              .trim();
            // Render special diagram directive paragraphs cleanly: [[diagram:key|Title|Caption]]
            const diagMatch = flat.match(/^\[\[diagram:([a-z0-9-]+)(?:\|([^|\]]+))?(?:\|([^\]]+))?\]\]$/i);
            if (diagMatch) {
              return (
                <EducationalDiagramRenderer
                  diagramKey={diagMatch[1]}
                  customTitle={diagMatch[2]}
                  customCaption={diagMatch[3]}
                  theme={theme}
                />
              );
            }
            return <p className="my-3.5">{children}</p>;
          },
          ul: ({ children }) => <ul className="my-3 pl-6 list-disc space-y-1.5">{children}</ul>,
          ol: ({ children }) => <ol className="my-3 pl-6 list-decimal space-y-1.5">{children}</ol>,
          li: ({ children }) => <li className="pl-1">{children}</li>,
          hr: () => <hr className={`my-8 border-t ${mutedBorder}`} />,
          strong: ({ children }) => {
            const txt = String(children || '');
            // Highlight boxed final answers visually
            if (/^(?:final\s+answer|boxed\s+answer|answer)\s*:/i.test(txt)) {
              return (
                <strong className={`font-extrabold ${isLight ? 'text-teal-800' : 'text-teal-300'}`}>
                  {children}
                </strong>
              );
            }
            return <strong className={`font-bold ${headingColor}`}>{children}</strong>;
          },
          blockquote: ({ children }) => (
            <blockquote
              className={`my-5 pl-4 pr-4 py-3 border-l-4 rounded-r-xl break-inside-avoid ${
                isLight
                  ? theme === 'sepia'
                    ? 'border-amber-700 bg-[#ede2c8] text-[#2b1f11]'
                    : 'border-teal-600 bg-teal-50/70 text-slate-800'
                  : 'border-teal-400 bg-teal-500/[0.07] text-gray-200'
              }`}
            >
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className={`my-6 overflow-x-auto rounded-xl border ${mutedBorder} break-inside-avoid`}>
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className={isLight ? 'bg-slate-100 text-slate-900' : 'bg-white/[0.06] text-teal-300'}>
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className={`px-4 py-3 font-bold border-b ${mutedBorder} text-xs uppercase tracking-wider`}>
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className={`px-4 py-2.5 border-b ${mutedBorder} align-top`}>{children}</td>
          ),
          code: ({ inline, className, children, ...props }) => {
            const lang = /language-([a-zA-Z0-9_-]+)/.exec(className || '')?.[1];
            if (!inline && lang === 'mermaid') {
              return <MermaidDiagramBlock code={String(children)} theme={theme} />;
            }
            if (!inline && (className || String(children).includes('\n'))) {
              return <CodeBlockWithCopy className={className} isLight={isLight}>{children}</CodeBlockWithCopy>;
            }
            return (
              <code
                className={`px-1.5 py-0.5 rounded font-mono text-[0.88em] ${
                  isLight ? 'bg-slate-100 text-teal-800 border border-slate-200' : 'bg-white/10 text-teal-300'
                }`}
                {...props}
              >
                {children}
              </code>
            );
          },
          img: ({ src, alt }) => {
            let resolvedSrc = src || '';
            let resolvedCaption = alt || 'Academic Figure';
            if (resolvedSrc.startsWith('academy-fig://')) {
              const figId = resolvedSrc.replace('academy-fig://', '');
              const entry = imageMap.get(figId);
              if (entry?.dataUrl) {
                resolvedSrc = entry.dataUrl;
                resolvedCaption = entry.caption || resolvedCaption;
              } else {
                return (
                  <div className={`my-4 p-4 rounded-xl border ${mutedBorder} flex items-center gap-2 text-xs opacity-75`}>
                    <ImageIcon className="w-4 h-4" />
                    <span>Figure reference ({figId}): {resolvedCaption}</span>
                  </div>
                );
              }
            }
            if (!resolvedSrc) return null;
            return (
              <figure className={`my-6 rounded-xl border ${mutedBorder} overflow-hidden break-inside-avoid`}>
                <img
                  src={resolvedSrc}
                  alt={resolvedCaption}
                  onClick={() => setZoomedImage({ src: resolvedSrc, caption: resolvedCaption })}
                  className="max-h-[420px] w-auto mx-auto object-contain p-2 cursor-zoom-in"
                />
                <figcaption className={`px-4 py-2 text-xs border-t ${mutedBorder} opacity-80 flex items-center justify-between`}>
                  <span>{resolvedCaption}</span>
                  <button
                    type="button"
                    onClick={() => setZoomedImage({ src: resolvedSrc, caption: resolvedCaption })}
                    className="text-[11px] font-semibold underline cursor-pointer ml-3"
                  >
                    Zoom
                  </button>
                </figcaption>
              </figure>
            );
          },
        }}
      >
        {normalizedMarkdown}
      </ReactMarkdown>

      {zoomedImage && (
        <div
          className="fixed inset-0 z-[95] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setZoomedImage(null)}
        >
          <div className="max-w-5xl max-h-[92vh] bg-[#0e1422] border border-white/15 rounded-2xl overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between text-xs text-white font-bold">
              <span>{zoomedImage.caption}</span>
              <button
                type="button"
                onClick={() => setZoomedImage(null)}
                className="p-1 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 overflow-auto flex justify-center">
              <img src={zoomedImage.src} alt={zoomedImage.caption} className="max-h-[80vh] object-contain" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
