import React, { useState } from 'react';
import LuminaReal3DScene from '../components/Lumina3DClassroom/LuminaReal3DScene';

/**
 * 🌟 Lumixora Crystal Emblem
 */
function LumixoraFlowerEmblem({ className = "w-5 h-5" }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <defs>
        <linearGradient id="lumina3dEmblem" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e9d5ff" />
          <stop offset="50%" stopColor="#c084fc" />
          <stop offset="100%" stopColor="#7e22ce" />
        </linearGradient>
      </defs>
      <path d="M50 8 C42 24, 42 38, 50 48 C58 38, 58 24, 50 8 Z" fill="url(#lumina3dEmblem)" />
      <path d="M50 92 C42 76, 42 62, 50 52 C58 62, 58 76, 50 92 Z" fill="url(#lumina3dEmblem)" />
      <path d="M8 50 C24 42, 38 42, 48 50 C38 58, 24 58, 8 50 Z" fill="url(#lumina3dEmblem)" />
      <path d="M92 50 C76 42, 62 42, 52 50 C62 58, 76 58, 92 50 Z" fill="url(#lumina3dEmblem)" />
      <circle cx="50" cy="50" r="5" fill="#ffffff" />
    </svg>
  );
}

export default function PersonalMentor({ user, setActiveTab: setPlatformTab, onBackHome }) {
  const studentName = user?.name || user?.displayName || 'Scholar';
  const [language, setLanguage] = useState('en'); // 'en' | 'te' | 'hi'

  return (
    <div className="fixed inset-0 z-50 bg-[#090614] text-white flex flex-col justify-between overflow-hidden select-none">

      {/* ─── 1. MINIMAL STUDIO HEADER (Lumixora Branding + Language + Exit Studio) ─── */}
      <header className="absolute top-0 left-0 right-0 z-40 px-6 py-3 flex items-center justify-between pointer-events-none">

        {/* Brand */}
        <div className="flex items-center gap-3 pointer-events-auto px-3.5 py-1.5 rounded-full bg-black/55 border border-white/15 backdrop-blur-md shadow-lg">
          <div className="w-8 h-8 rounded-full bg-purple-900/60 border border-purple-400/30 flex items-center justify-center">
            <LumixoraFlowerEmblem className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-black tracking-widest uppercase text-white font-sans block leading-tight">LUMIXORA</span>
            <p className="text-[10px] text-purple-200/85 font-medium tracking-tight leading-tight">Lumina Human Intelligence</p>
          </div>
        </div>

        {/* Right Controls: Language Selector & Exit Studio */}
        <div className="flex items-center gap-2.5 pointer-events-auto">
          <select
            aria-label="Conversation Language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="px-3 py-1.5 rounded-full text-xs font-semibold bg-black/60 border border-white/20 text-gray-200 backdrop-blur-md cursor-pointer focus:outline-none"
          >
            <option value="en">English</option>
            <option value="te">తెలుగు (Telugu)</option>
            <option value="hi">हिन्दी (Hindi)</option>
          </select>

          <button
            onClick={() => {
              if (onBackHome) onBackHome();
              else if (setPlatformTab) setPlatformTab('dashboard');
              else window.location.hash = '';
            }}
            className="px-4 py-1.5 rounded-full text-xs font-bold transition-all bg-black/60 hover:bg-black/90 border border-white/20 text-gray-200 hover:text-white cursor-pointer backdrop-blur-md"
          >
            ← Exit Studio
          </button>
        </div>

      </header>

      {/* ─── 2. FULL-SCREEN 3D HUMAN & CLASSROOM STAGE ─── */}
      <main className="w-full h-full absolute inset-0">
        <LuminaReal3DScene studentName={studentName} language={language} />
      </main>

    </div>
  );
}
