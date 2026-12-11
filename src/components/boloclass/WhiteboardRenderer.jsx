import React from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { marked } from 'marked';
import DOMPurify from 'dompurify';

function renderMathInText(raw) {
  if (!raw) return '';
  // Replace display math \[...\] or $$...$$ first
  let out = String(raw).replace(/\\\[([\s\S]+?)\\\]|\$\$([\s\S]+?)\$\$/g, (_, m1, m2) => {
    const expr = (m1 || m2 || '').trim();
    try {
      return katex.renderToString(expr, { displayMode: true, throwOnError: false });
    } catch (_) {
      return expr;
    }
  });
  // Replace inline math $...$
  out = out.replace(/\$([^$\n]+?)\$/g, (_, expr) => {
    try {
      return katex.renderToString(expr.trim(), { displayMode: false, throwOnError: false });
    } catch (_) {
      return expr;
    }
  });
  return out;
}

export function SubjectVisualDiagram({ visualType, visualCards, title }) {
  if (visualType === 'python_datatypes') {
    const cards = [
      { type: 'int', example: '25', desc: 'Whole numbers' },
      { type: 'float', example: '25.5', desc: 'Decimal numbers' },
      { type: 'str', example: '"Hello"', desc: 'Text values' },
      { type: 'bool', example: 'True', desc: 'True or False' },
    ];
    return (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" role="img" aria-label="Python Data Types classification">
        {cards.map((c) => (
          <div key={c.type} className="p-3.5 bg-[#FFFCF4] border border-[#31AAA9]/40 rounded text-center space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#238F90] block">{c.type}</span>
            <div className="text-base font-mono font-bold text-[#202124]">{c.example}</div>
            <span className="text-[11px] text-[#686868] block">{c.desc}</span>
          </div>
        ))}
      </div>
    );
  }

  if (Array.isArray(visualCards) && visualCards.length > 0) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="img" aria-label={title || 'Concept visualization'}>
        {visualCards.slice(0, 4).map((card, i) => (
          <div key={i} className="p-3.5 bg-[#FFFCF4] border border-[#31AAA9]/40 rounded space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#238F90] block">{card.label}</span>
            <div className="text-sm font-semibold text-[#202124]">{card.value}</div>
            {card.caption && <span className="text-[11px] text-[#686868] block">{card.caption}</span>}
          </div>
        ))}
      </div>
    );
  }
  if (visualType === 'stack_heap') {
    return (
      <svg viewBox="0 0 640 165" className="w-full max-w-xl mx-auto" role="img" aria-label="Stack and Heap memory diagram">
        <rect x="16" y="14" width="240" height="136" rx="6" fill="#FFFCF4" stroke="#31AAA9" strokeWidth="1.5" />
        <text x="32" y="38" fill="#171615" fontSize="12" fontWeight="700">STACK (Working Desk)</text>
        <rect x="32" y="52" width="208" height="32" rx="4" fill="#F8E0A4" />
        <text x="44" y="72" fill="#171615" fontSize="11" fontWeight="600">int count = 42</text>
        <rect x="32" y="96" width="208" height="32" rx="4" fill="#F8E0A4" />
        <text x="44" y="116" fill="#171615" fontSize="11" fontWeight="600">String name → 0x4A9</text>

        <line x1="256" y1="112" x2="374" y2="82" stroke="#31AAA9" strokeWidth="2" strokeDasharray="4 3" />
        <polygon points="374,82 365,78 367,87" fill="#31AAA9" />

        <rect x="380" y="14" width="244" height="136" rx="6" fill="#FFFCF4" stroke="#6C1A1A" strokeWidth="1.5" />
        <text x="396" y="38" fill="#6C1A1A" fontSize="12" fontWeight="700">HEAP (Storage Cupboard)</text>
        <rect x="396" y="56" width="212" height="58" rx="4" fill="#F8E0A4" fillOpacity="0.45" stroke="#6C1A1A" strokeWidth="1" />
        <text x="410" y="80" fill="#171615" fontSize="11" fontWeight="700">0x4A9 : String Object</text>
        <text x="410" y="98" fill="#5C5852" fontSize="11">"Lumixora"</text>
      </svg>
    );
  }

  if (visualType === 'math_slope') {
    return (
      <svg viewBox="0 0 520 170" className="w-full max-w-lg mx-auto" role="img" aria-label="Derivative tangent slope diagram">
        <line x1="40" y1="145" x2="480" y2="145" stroke="#171615" strokeOpacity="0.3" strokeWidth="1.5" />
        <line x1="60" y1="15" x2="60" y2="155" stroke="#171615" strokeOpacity="0.3" strokeWidth="1.5" />
        <path d="M 60 145 Q 200 135 360 25" fill="none" stroke="#31AAA9" strokeWidth="2.5" />
        <line x1="150" y1="138" x2="340" y2="30" stroke="#A82020" strokeWidth="1.8" strokeDasharray="5 4" />
        <circle cx="245" cy="84" r="5" fill="#6C1A1A" />
        <text x="256" y="82" fill="#6C1A1A" fontSize="11" fontWeight="700">Instantaneous Slope f'(x)</text>
      </svg>
    );
  }

  if (visualType === 'circuit') {
    return (
      <svg viewBox="0 0 520 150" className="w-full max-w-lg mx-auto" role="img" aria-label="Ohm's Law circuit diagram">
        <rect x="90" y="25" width="340" height="100" rx="6" fill="none" stroke="#171615" strokeWidth="2" />
        <rect x="65" y="55" width="50" height="40" rx="4" fill="#F8E0A4" stroke="#6C1A1A" strokeWidth="1.5" />
        <text x="77" y="79" fill="#6C1A1A" fontSize="11" fontWeight="700">V (12V)</text>
        <rect x="215" y="10" width="90" height="30" rx="4" fill="#FFFCF4" stroke="#31AAA9" strokeWidth="1.5" />
        <text x="235" y="29" fill="#31AAA9" fontSize="11" fontWeight="700">R (4 Ω)</text>
        <text x="230" y="142" fill="#171615" fontSize="11" fontWeight="600">Current I = V / R</text>
      </svg>
    );
  }

  return (
    <div className="p-4 border border-[#171615]/10 bg-[#F8E0A4]/20 rounded text-xs text-[#171615]">
      <span className="font-semibold text-[#31AAA9] uppercase tracking-wider text-[10px] block mb-1">
        Concept Visual
      </span>
      <span className="font-medium">{title}</span>
    </div>
  );
}

export default function WhiteboardRenderer({ markdown, visualType, visualCards, title }) {
  const withMath = renderMathInText(markdown || '');
  const html = DOMPurify.sanitize(marked.parse(withMath));

  return (
    <div className="space-y-6">
      <style>{`
        .boloclass-prose { color: #303030; }
        .boloclass-prose h1, .boloclass-prose h2, .boloclass-prose h3, .boloclass-prose h4, .boloclass-prose strong { color: #202124; }
        .boloclass-prose p, .boloclass-prose li, .boloclass-prose td { color: #303030; }
        .boloclass-prose th { color: #202124; border-bottom: 1px solid rgba(32,33,36,0.15); }
        .boloclass-prose code { color: #8B2020; background: #FFFCF4; padding: 0.1rem 0.3rem; border-radius: 3px; }
      `}</style>
      <div
        className="boloclass-prose prose prose-sm max-w-none leading-relaxed overflow-x-auto"
        dangerouslySetInnerHTML={{ __html: html }}
      />
      <div className="pt-2 overflow-x-auto">
        <SubjectVisualDiagram visualType={visualType} visualCards={visualCards} title={title} />
      </div>
    </div>
  );
}
