import React, { useState } from 'react';
import { Maximize2, X, Atom, Activity, Cpu, Compass } from 'lucide-react';

/**
 * Scientifically accurate, vector-crisp educational diagrams for Resource Academy.
 * Supports click-to-expand zoom lightbox, proper labels, captions, and theme adaptation.
 */

const DIAGRAM_CATALOG = {
  'photoelectric-effect': {
    title: 'Photoelectric Effect & Stopping Potential',
    caption: 'Fig 1.1: Photon emission above threshold frequency (f₀) and linear kinetic energy law KE_max = hf - φ.',
    source: 'Lumixora Quantum Optics Vector Engine',
  },
  'wave-particle-duality': {
    title: 'Wave-Particle Duality & Double-Slit Interference',
    caption: 'Fig 1.2: de Broglie matter waves (λ = h/mv) producing interference fringes even at single-electron intensity.',
    source: 'Lumixora Wave Mechanics Schematic',
  },
  'heisenberg-uncertainty': {
    title: 'Heisenberg Uncertainty Principle: Wave Packet Localization',
    caption: 'Fig 1.3: Confining a wave packet in position space (small Δx) widens its momentum spread (large Δp) satisfying Δx·Δp ≥ ħ/2.',
    source: 'Lumixora Fourier & Quantum Mechanics Diagram',
  },
  'potential-well': {
    title: 'Particle in a 1D Infinite Potential Well (0 ≤ x ≤ L)',
    caption: 'Fig 1.4: Quantized energy levels Eₙ = n²h²/(8mL²), stationary wavefunctions ψₙ(x), and probability densities |ψₙ(x)|².',
    source: 'Lumixora Schrödinger Solver Schematic',
  },
  'qubit-bloch-superposition': {
    title: 'Qubit Bloch Sphere & Superposition State',
    caption: 'Fig 1.5: Pure qubit state |ψ⟩ = cos(θ/2)|0⟩ + e^(iφ)sin(θ/2)|1⟩ mapped onto the unit Bloch sphere.',
    source: 'Lumixora Quantum Computing Visualization',
  },
  'entanglement-bell-state': {
    title: 'Quantum Entanglement Circuit (Bell State |Φ⁺⟩)',
    caption: 'Fig 1.6: Hadamard (H) + CNOT gate network transforming |00⟩ into maximally entangled state (|00⟩ + |11⟩)/√2.',
    source: 'Lumixora Quantum Circuit Engine',
  },
  'decoherence-decay': {
    title: 'Quantum Coherence vs. Environmental Decoherence',
    caption: 'Fig 1.7: Exponential phase coherence decay over relaxation time T₂ due to thermal & electromagnetic noise coupling.',
    source: 'Lumixora Open Quantum Systems Plot',
  },
};

function renderVectorGraphic(kind, isLight) {
  const strokeMain = isLight ? '#0f172a' : '#e2e8f0';
  const strokeMuted = isLight ? '#64748b' : '#94a3b8';
  const accentTeal = isLight ? '#0f766e' : '#2dd4bf';
  const accentBlue = isLight ? '#1d4ed8' : '#60a5fa';
  const accentAmber = isLight ? '#b45309' : '#fbbf24';
  const accentRose = isLight ? '#be123c' : '#fb7185';
  const panelBg = isLight ? '#f8fafc' : '#0b101b';

  switch (kind) {
    case 'photoelectric-effect':
      return (
        <svg viewBox="0 0 680 260" className="w-full h-auto" role="img" aria-label="Photoelectric Effect Diagram">
          <rect x="0" y="0" width="680" height="260" rx="14" fill={panelBg} />
          {/* Left: Metal Plate & Photons */}
          <rect x="40" y="65" width="38" height="145" rx="6" fill={accentBlue} fillOpacity="0.22" stroke={accentBlue} strokeWidth="2" />
          <text x="59" y="228" textAnchor="middle" fill={strokeMuted} fontSize="11" fontWeight="600">Metal (φ)</text>

          {/* Incident Photon Rays */}
          <path d="M125 35 Q110 52 98 62 T82 88" fill="none" stroke={accentAmber} strokeWidth="2.5" strokeDasharray="4 3" />
          <polygon points="79,92 89,89 82,81" fill={accentAmber} />
          <text x="148" y="45" fill={accentAmber} fontSize="12" fontWeight="700">Photon E = hf</text>

          {/* Emitted Electrons */}
          <line x1="80" y1="115" x2="180" y2="105" stroke={accentTeal} strokeWidth="2" />
          <circle cx="185" cy="105" r="7" fill={accentTeal} />
          <text x="185" y="109" textAnchor="middle" fill="#000" fontSize="9" fontWeight="800">e⁻</text>
          <text x="140" y="132" fill={accentTeal} fontSize="11" fontWeight="600">KE_max = hf − φ</text>

          <line x1="80" y1="160" x2="165" y2="160" stroke={accentTeal} strokeWidth="2" />
          <circle cx="170" cy="160" r="7" fill={accentTeal} />
          <text x="170" y="164" textAnchor="middle" fill="#000" fontSize="9" fontWeight="800">e⁻</text>

          {/* Right: KE_max vs Frequency Graph */}
          <line x1="340" y1="210" x2="640" y2="210" stroke={strokeMain} strokeWidth="1.8" />
          <line x1="360" y1="235" x2="360" y2="35" stroke={strokeMain} strokeWidth="1.8" />
          <text x="635" y="228" textAnchor="end" fill={strokeMuted} fontSize="11">Frequency (f)</text>
          <text x="370" y="45" fill={strokeMuted} fontSize="11">KE_max (eV)</text>

          {/* Threshold f0 */}
          <line x1="455" y1="165" x2="615" y2="55" stroke={accentTeal} strokeWidth="3" />
          <line x1="360" y1="230" x2="455" y2="165" stroke={strokeMuted} strokeWidth="1.5" strokeDasharray="4 4" />
          <circle cx="455" cy="210" r="4" fill={accentRose} />
          <text x="455" y="226" textAnchor="middle" fill={accentRose} fontSize="11" fontWeight="700">f₀ (Threshold)</text>
          <text x="335" y="232" textAnchor="end" fill={strokeMuted} fontSize="10">−φ</text>
          <text x="530" y="95" fill={accentTeal} fontSize="11" fontWeight="700">Slope = h</text>
        </svg>
      );

    case 'heisenberg-uncertainty':
      return (
        <svg viewBox="0 0 680 250" className="w-full h-auto" role="img" aria-label="Heisenberg Uncertainty Principle Diagram">
          <rect x="0" y="0" width="680" height="250" rx="14" fill={panelBg} />
          {/* Left: Narrow Position Localization */}
          <text x="165" y="30" textAnchor="middle" fill={strokeMain} fontSize="13" fontWeight="700">Localized Wave Packet (Small Δx)</text>
          <line x1="35" y1="140" x2="295" y2="140" stroke={strokeMuted} strokeWidth="1.2" />
          <path d="M40 140 Q120 140 135 120 Q150 45 165 45 Q180 45 195 120 Q210 140 290 140" fill="none" stroke={accentTeal} strokeWidth="3" />
          <line x1="138" y1="175" x2="192" y2="175" stroke={accentRose} strokeWidth="2" />
          <text x="165" y="195" textAnchor="middle" fill={accentRose} fontSize="11" fontWeight="700">Δx tiny</text>
          <text x="165" y="222" textAnchor="middle" fill={strokeMuted} fontSize="11">Position well-defined</text>

          {/* Center Conjugate Relation */}
          <text x="340" y="128" textAnchor="middle" fill={accentAmber} fontSize="16" fontWeight="800">⟺</text>
          <text x="340" y="150" textAnchor="middle" fill={accentAmber} fontSize="10" fontWeight="700">Δx·Δp ≥ ħ/2</text>

          {/* Right: Broad Momentum Spectrum */}
          <text x="515" y="30" textAnchor="middle" fill={strokeMain} fontSize="13" fontWeight="700">Wide Momentum Spread (Large Δp)</text>
          <line x1="385" y1="140" x2="645" y2="140" stroke={strokeMuted} strokeWidth="1.2" />
          <path d="M390 136 Q450 85 515 75 Q580 85 640 136" fill="none" stroke={accentBlue} strokeWidth="3" />
          <line x1="415" y1="175" x2="615" y2="175" stroke={accentBlue} strokeWidth="2" />
          <text x="515" y="195" textAnchor="middle" fill={accentBlue} fontSize="11" fontWeight="700">Δp huge</text>
          <text x="515" y="222" textAnchor="middle" fill={strokeMuted} fontSize="11">Superposition of many wavelengths λ = h/p</text>
        </svg>
      );

    case 'potential-well':
      return (
        <svg viewBox="0 0 680 280" className="w-full h-auto" role="img" aria-label="1D Infinite Potential Well">
          <rect x="0" y="0" width="680" height="280" rx="14" fill={panelBg} />
          {/* Infinite Walls */}
          <line x1="120" y1="30" x2="120" y2="235" stroke={strokeMain} strokeWidth="3.5" />
          <line x1="360" y1="30" x2="360" y2="235" stroke={strokeMain} strokeWidth="3.5" />
          <line x1="120" y1="235" x2="360" y2="235" stroke={strokeMain} strokeWidth="3.5" />
          <text x="72" y="120" textAnchor="middle" fill={strokeMuted} fontSize="12" fontWeight="700">V = ∞</text>
          <text x="408" y="120" textAnchor="middle" fill={strokeMuted} fontSize="12" fontWeight="700">V = ∞</text>
          <text x="240" y="255" textAnchor="middle" fill={strokeMuted} fontSize="11">x = 0 ←—— Width L ——→ x = L</text>

          {/* n = 1 */}
          <line x1="120" y1="205" x2="360" y2="205" stroke={strokeMuted} strokeDasharray="3 3" strokeWidth="1" />
          <path d="M120 205 Q240 155 360 205" fill="none" stroke={accentTeal} strokeWidth="2.8" />
          <text x="445" y="209" fill={accentTeal} fontSize="11" fontWeight="700">n = 1 : E₁ = h²/(8mL²)</text>

          {/* n = 2 */}
          <line x1="120" y1="145" x2="360" y2="145" stroke={strokeMuted} strokeDasharray="3 3" strokeWidth="1" />
          <path d="M120 145 Q180 100 240 145 Q300 190 360 145" fill="none" stroke={accentBlue} strokeWidth="2.8" />
          <text x="445" y="149" fill={accentBlue} fontSize="11" fontWeight="700">n = 2 : E₂ = 4E₁ (Node at L/2)</text>

          {/* n = 3 */}
          <line x1="120" y1="75" x2="360" y2="75" stroke={strokeMuted} strokeDasharray="3 3" strokeWidth="1" />
          <path d="M120 75 Q160 38 200 75 Q240 112 280 75 Q320 38 360 75" fill="none" stroke={accentAmber} strokeWidth="2.8" />
          <text x="445" y="79" fill={accentAmber} fontSize="11" fontWeight="700">n = 3 : E₃ = 9E₁</text>
        </svg>
      );

    case 'qubit-bloch-superposition':
      return (
        <svg viewBox="0 0 680 260" className="w-full h-auto" role="img" aria-label="Qubit Bloch Sphere">
          <rect x="0" y="0" width="680" height="260" rx="14" fill={panelBg} />
          {/* Sphere */}
          <circle cx="190" cy="130" r="88" fill={accentTeal} fillOpacity="0.06" stroke={strokeMuted} strokeWidth="1.5" />
          <ellipse cx="190" cy="130" rx="88" ry="26" fill="none" stroke={strokeMuted} strokeDasharray="4 4" strokeWidth="1.2" />
          {/* Axes */}
          <line x1="190" y1="28" x2="190" y2="232" stroke={strokeMain} strokeWidth="1.4" />
          <line x1="90" y1="130" x2="290" y2="130" stroke={strokeMuted} strokeWidth="1.2" />
          <text x="190" y="20" textAnchor="middle" fill={accentTeal} fontSize="13" fontWeight="800">|0⟩ (+z)</text>
          <text x="190" y="248" textAnchor="middle" fill={accentRose} fontSize="13" fontWeight="800">|1⟩ (−z)</text>
          <text x="298" y="134" fill={accentBlue} fontSize="12" fontWeight="700">|+⟩</text>
          {/* State Vector */}
          <line x1="190" y1="130" x2="246" y2="70" stroke={accentAmber} strokeWidth="3.2" />
          <circle cx="246" cy="70" r="5.5" fill={accentAmber} />
          <text x="256" y="68" fill={accentAmber} fontSize="12" fontWeight="800">|ψ⟩</text>

          {/* Right Formula Panel */}
          <rect x="355" y="45" width="290" height="170" rx="12" fill={isLight ? '#e2e8f0' : '#131b2e'} stroke={accentTeal} strokeOpacity="0.4" />
          <text x="375" y="75" fill={strokeMain} fontSize="13" fontWeight="800">Qubit Superposition State</text>
          <text x="375" y="105" fill={accentTeal} fontSize="13" fontWeight="700">|ψ⟩ = α|0⟩ + β|1⟩</text>
          <text x="375" y="132" fill={strokeMuted} fontSize="11.5">• Normalization: |α|² + |β|² = 1</text>
          <text x="375" y="156" fill={strokeMuted} fontSize="11.5">• P(0) = |α|²  |  P(1) = |β|²</text>
          <text x="375" y="182" fill={accentAmber} fontSize="11.5">• Hadamard Gate: H|0⟩ = (|0⟩+|1⟩)/√2</text>
        </svg>
      );

    case 'entanglement-bell-state':
      return (
        <svg viewBox="0 0 680 230" className="w-full h-auto" role="img" aria-label="Bell State Circuit">
          <rect x="0" y="0" width="680" height="230" rx="14" fill={panelBg} />
          {/* Quantum wires */}
          <text x="42" y="84" fill={strokeMain} fontSize="14" fontWeight="700">q₀: |0⟩</text>
          <text x="42" y="164" fill={strokeMain} fontSize="14" fontWeight="700">q₁: |0⟩</text>
          <line x1="110" y1="80" x2="430" y2="80" stroke={strokeMain} strokeWidth="2.2" />
          <line x1="110" y1="160" x2="430" y2="160" stroke={strokeMain} strokeWidth="2.2" />
          {/* H Gate */}
          <rect x="165" y="55" width="48" height="50" rx="8" fill={accentTeal} fillOpacity="0.2" stroke={accentTeal} strokeWidth="2.5" />
          <text x="189" y="86" textAnchor="middle" fill={accentTeal} fontSize="18" fontWeight="900">H</text>
          {/* CNOT */}
          <line x1="295" y1="80" x2="295" y2="176" stroke={accentBlue} strokeWidth="2.5" />
          <circle cx="295" cy="80" r="7" fill={accentBlue} />
          <circle cx="295" cy="160" r="16" fill="none" stroke={accentBlue} strokeWidth="2.5" />
          <line x1="279" y1="160" x2="311" y2="160" stroke={accentBlue} strokeWidth="2.5" />
          {/* Output State */}
          <rect x="445" y="58" width="210" height="122" rx="12" fill={isLight ? '#e2e8f0' : '#131b2e'} stroke={accentBlue} strokeOpacity="0.4" />
          <text x="462" y="88" fill={accentBlue} fontSize="13" fontWeight="800">|Φ⁺⟩ = (|00⟩ + |11⟩) / √2</text>
          <text x="462" y="116" fill={strokeMuted} fontSize="11.5">• P(00) = 50%  |  P(11) = 50%</text>
          <text x="462" y="138" fill={strokeMuted} fontSize="11.5">• P(01) = 0%   |  P(10) = 0%</text>
          <text x="462" y="162" fill={accentAmber} fontSize="11">Cannot be factored as |q₀⟩ ⊗ |q₁⟩</text>
        </svg>
      );

    case 'decoherence-decay':
      return (
        <svg viewBox="0 0 680 230" className="w-full h-auto" role="img" aria-label="Quantum Decoherence Plot">
          <rect x="0" y="0" width="680" height="230" rx="14" fill={panelBg} />
          <line x1="70" y1="190" x2="620" y2="190" stroke={strokeMain} strokeWidth="1.8" />
          <line x1="70" y1="190" x2="70" y2="30" stroke={strokeMain} strokeWidth="1.8" />
          <text x="615" y="210" textAnchor="end" fill={strokeMuted} fontSize="11">Time (t)</text>
          <text x="82" y="42" fill={strokeMuted} fontSize="11">Coherence |ρ₀₁(t)|</text>
          {/* Ideal Coherent Oscillation */}
          <path d="M70 55 C140 55 210 55 280 55 C350 55 420 55 590 55" fill="none" stroke={accentTeal} strokeWidth="2" strokeDasharray="5 4" />
          <text x="595" y="50" textAnchor="end" fill={accentTeal} fontSize="11" fontWeight="700">Isolated System (Coherent)</text>
          {/* Exponential Decoherence Decay */}
          <path d="M70 55 Q170 72 260 125 T590 184" fill="none" stroke={accentRose} strokeWidth="3" />
          <text x="340" y="135" fill={accentRose} fontSize="11.5" fontWeight="700">Decoherence Envelope ~ e^(-t / T₂)</text>
          <line x1="250" y1="190" x2="250" y2="115" stroke={accentAmber} strokeDasharray="3 3" strokeWidth="1.5" />
          <text x="250" y="208" textAnchor="middle" fill={accentAmber} fontSize="11" fontWeight="700">T₂ Coherence Time</text>
        </svg>
      );

    case 'wave-particle-duality':
    default:
      return (
        <svg viewBox="0 0 680 240" className="w-full h-auto" role="img" aria-label="Wave-Particle Duality">
          <rect x="0" y="0" width="680" height="240" rx="14" fill={panelBg} />
          <circle cx="90" cy="120" r="10" fill={accentAmber} />
          <text x="90" y="152" textAnchor="middle" fill={accentAmber} fontSize="11" fontWeight="700">Electron Source</text>
          {/* Wavefronts */}
          <path d="M135 80 Q150 120 135 160" fill="none" stroke={accentTeal} strokeWidth="2" />
          <path d="M165 65 Q185 120 165 175" fill="none" stroke={accentTeal} strokeWidth="2" />
          {/* Double Slit Barrier */}
          <rect x="240" y="30" width="12" height="58" fill={strokeMain} />
          <rect x="240" y="106" width="12" height="28" fill={strokeMain} />
          <rect x="240" y="152" width="12" height="58" fill={strokeMain} />
          <text x="246" y="226" textAnchor="middle" fill={strokeMuted} fontSize="11">Double Slit</text>
          {/* Interference Waves */}
          <line x1="255" y1="97" x2="490" y2="120" stroke={accentBlue} strokeWidth="1.5" strokeDasharray="4 3" />
          <line x1="255" y1="143" x2="490" y2="120" stroke={accentTeal} strokeWidth="1.5" strokeDasharray="4 3" />
          <line x1="255" y1="97" x2="490" y2="65" stroke={accentBlue} strokeWidth="1.2" strokeDasharray="4 3" />
          <line x1="255" y1="143" x2="490" y2="175" stroke={accentTeal} strokeWidth="1.2" strokeDasharray="4 3" />
          {/* Screen Fringes */}
          <rect x="495" y="35" width="10" height="170" fill={strokeMuted} />
          <path d="M512 45 Q540 65 512 85 Q575 120 512 155 Q540 175 512 195" fill="none" stroke={accentAmber} strokeWidth="3" />
          <text x="585" y="118" fill={accentAmber} fontSize="12" fontWeight="700">Interference</text>
          <text x="585" y="135" fill={strokeMuted} fontSize="11">λ = h / (mv)</text>
        </svg>
      );
  }
}

export default function EducationalDiagramRenderer({ diagramKey, customTitle, customCaption, theme = 'oled' }) {
  const [zoomed, setZoomed] = useState(false);
  const meta = DIAGRAM_CATALOG[diagramKey] || {
    title: customTitle || 'Scientific Concept Diagram',
    caption: customCaption || 'Interactive academic schematic generated for conceptual visualization.',
    source: 'Lumixora Academic Diagram Engine',
  };
  const isLight = theme === 'paper' || theme === 'sepia';

  return (
    <>
      <figure
        className={`my-6 rounded-xl border overflow-hidden transition-all break-inside-avoid ${
          isLight
            ? 'bg-slate-50 border-slate-200 text-slate-800'
            : 'bg-[#0b101b] border-white/10 text-gray-200'
        }`}
      >
        <div
          className={`px-4 py-2.5 flex items-center justify-between border-b ${
            isLight ? 'border-slate-200 bg-slate-100/70' : 'border-white/10 bg-white/[0.03]'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-bold">
            <Atom className={`w-4 h-4 ${isLight ? 'text-teal-700' : 'text-teal-400'}`} />
            <span>{customTitle || meta.title}</span>
          </div>
          <button
            type="button"
            onClick={() => setZoomed(true)}
            className={`px-2 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
              isLight ? 'hover:bg-slate-200 text-slate-700' : 'hover:bg-white/10 text-gray-300'
            }`}
            title="Expand diagram to inspect details"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Expand</span>
          </button>
        </div>

        <div className="p-3 cursor-zoom-in" onClick={() => setZoomed(true)}>
          {renderVectorGraphic(diagramKey, isLight)}
        </div>

        <figcaption
          className={`px-4 py-2.5 text-xs border-t flex flex-col sm:flex-row sm:items-center justify-between gap-1 ${
            isLight ? 'border-slate-200 text-slate-600 bg-white' : 'border-white/10 text-gray-400 bg-black/20'
          }`}
        >
          <span className="font-medium">{customCaption || meta.caption}</span>
          <span className="text-[10px] opacity-75 shrink-0">{meta.source}</span>
        </figcaption>
      </figure>

      {zoomed && (
        <div
          className="fixed inset-0 z-[90] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setZoomed(false)}
        >
          <div
            className="w-full max-w-4xl bg-[#0e1422] border border-white/15 rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-teal-400" />
                <span>{customTitle || meta.title}</span>
              </div>
              <button
                type="button"
                onClick={() => setZoomed(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6">{renderVectorGraphic(diagramKey, false)}</div>
            <div className="px-5 py-3 border-t border-white/10 text-xs text-gray-300 flex items-center justify-between">
              <span>{customCaption || meta.caption}</span>
              <span className="text-gray-500">{meta.source}</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
