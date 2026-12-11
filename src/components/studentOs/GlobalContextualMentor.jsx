import React, { useState } from 'react';
import { X, Sparkles, ArrowRight, Box, MessageSquare, BookOpen, Code, Briefcase, Compass } from 'lucide-react';

const CONTEXT_GUIDANCE = {
  dashboard: {
    label: 'Home · Compass',
    tip: 'Focus on your Next Best Action first, then complete your 3 daily priorities before exploring new modules.',
    actions: [
      { label: 'Start 20-min Neural Networks Lab', tab: 'simulations' },
      { label: 'Resume Python OOP in CodeCinema', tab: 'code-cinema' },
    ],
  },
  learn: {
    label: 'Learn · Academic Mastery',
    tip: 'Pair conceptual reading in Resource Academy with visual walkthroughs in CodeCinema for faster retention.',
    actions: [
      { label: 'Open Resource Academy', tab: 'notes' },
      { label: 'Open CodeCinema', tab: 'code-cinema' },
    ],
  },
  build: {
    label: 'Build · Applied Engineering',
    tip: 'Verify theory with hands-on Interactive Labs, then solidify problem-solving in Coding Practice or Hackathons.',
    actions: [
      { label: 'Launch Interactive Labs', tab: 'simulations' },
      { label: 'Open Coding Arena', tab: 'coding-practice' },
    ],
  },
  career: {
    label: 'Career · Placement Readiness',
    tip: 'Keep your Resume Builder updated with verified projects, run the ATS check, and practice in Mock Interview.',
    actions: [
      { label: 'Open Resume Builder', tab: 'resume' },
      { label: 'Open AI Mock Interview', tab: 'mock-interview' },
    ],
  },
  explore: {
    label: 'Explore · Opportunities',
    tip: 'Track emerging tech trends on TechPulse Radar and claim verified Student Perks.',
    actions: [
      { label: 'Open TechPulse Radar', tab: 'tech-pulse' },
      { label: 'View Student Perks', tab: 'offers' },
    ],
  },
};

export default function GlobalContextualMentor({ isOpen, onClose, activeDestination, activeTab, onNavigate, isDark }) {
  const [question, setQuestion] = useState('');
  const [reply, setReply] = useState(null);

  if (!isOpen) return null;

  const ctx = CONTEXT_GUIDANCE[activeDestination] || CONTEXT_GUIDANCE.dashboard;

  const handleAsk = (e) => {
    e.preventDefault();
    const q = question.trim();
    if (!q) return;
    // Level 1-2 Deterministic Contextual Guidance before invoking heavy 3D/Generative AI
    const lower = q.toLowerCase();
    if (lower.includes('resume') || lower.includes('ats') || lower.includes('interview')) {
      setReply('You can update your evidence-backed Resume and run a Mock Interview directly from Career. Want me to open it?');
    } else if (lower.includes('python') || lower.includes('code') || lower.includes('dsa')) {
      setReply('Try practicing one targeted problem in Coding Practice or reviewing OOP concepts in CodeCinema.');
    } else if (lower.includes('lab') || lower.includes('experiment') || lower.includes('neural')) {
      setReply('Interactive 3D Labs let you run hands-on experiments and automatically update your Skill DNA.');
    } else {
      setReply(`Based on your current view (${ctx.label}), ${ctx.tip}`);
    }
    setQuestion('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[2px]" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-md h-full flex flex-col justify-between border-l shadow-2xl p-6 ${
          isDark
            ? 'bg-neutral-950 border-neutral-800 text-neutral-100'
            : 'bg-white border-neutral-200 text-neutral-900'
        }`}
      >
        <div className="space-y-5 overflow-y-auto pr-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isDark ? 'bg-neutral-800 text-neutral-100' : 'bg-neutral-100 text-neutral-900'}`}>
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold tracking-tight">Lumixora AI Mentor</h3>
                <p className={`text-xs ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>
                  Context: {ctx.label} ({activeTab})
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                isDark ? 'hover:bg-neutral-800 text-neutral-400' : 'hover:bg-neutral-100 text-neutral-500'
              }`}
              aria-label="Close AI Mentor"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className={`p-4 rounded-xl border text-sm leading-relaxed ${
            isDark ? 'bg-neutral-900/70 border-neutral-800 text-neutral-300' : 'bg-neutral-50 border-neutral-200 text-neutral-700'
          }`}>
            {ctx.tip}
          </div>

          <div className="space-y-2">
            <p className={`text-xs font-medium uppercase tracking-wider ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>
              Contextual Actions
            </p>
            <div className="space-y-2">
              {ctx.actions.map((act) => (
                <button
                  key={act.tab}
                  type="button"
                  onClick={() => {
                    onNavigate(act.tab);
                    onClose();
                  }}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-left text-sm font-medium flex items-center justify-between transition-colors cursor-pointer ${
                    isDark
                      ? 'bg-neutral-900 border-neutral-800 hover:bg-neutral-800 text-neutral-100'
                      : 'bg-white border-neutral-200 hover:bg-neutral-50 text-neutral-900'
                  }`}
                >
                  <span>{act.label}</span>
                  <ArrowRight className="w-4 h-4 opacity-60" />
                </button>
              ))}
            </div>
          </div>

          {/* On-demand 3D Mentor Launch */}
          <div className={`p-4 rounded-xl border space-y-3 ${
            isDark ? 'bg-neutral-900/50 border-neutral-800' : 'bg-neutral-50 border-neutral-200'
          }`}>
            <div className="flex items-center gap-2 text-xs font-medium">
              <Box className="w-4 h-4 opacity-75" />
              <span>Interactive 3D Classroom (On-Demand)</span>
            </div>
            <p className={`text-xs ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
              Load the full 3D AI Mentor environment only when you want voice &amp; chalkboard explanations.
            </p>
            <button
              type="button"
              onClick={() => {
                onNavigate('mentor');
                onClose();
              }}
              className={`w-full py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                isDark
                  ? 'bg-neutral-100 text-neutral-900 hover:bg-white'
                  : 'bg-neutral-900 text-white hover:bg-neutral-800'
              }`}
            >
              Launch 3D AI Mentor
            </button>
          </div>

          {reply && (
            <div className={`p-3.5 rounded-xl border text-sm ${
              isDark ? 'bg-neutral-900 border-neutral-700 text-neutral-200' : 'bg-neutral-100 border-neutral-300 text-neutral-800'
            }`}>
              {reply}
            </div>
          )}
        </div>

        <form onSubmit={handleAsk} className="pt-4 border-t border-neutral-800/20 flex items-center gap-2">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask anything about this screen..."
            className={`flex-1 px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none ${
              isDark
                ? 'bg-neutral-900 border-neutral-800 text-neutral-100 placeholder-neutral-500 focus:border-neutral-600'
                : 'bg-neutral-50 border-neutral-200 text-neutral-900 placeholder-neutral-400 focus:border-neutral-400'
            }`}
          />
          <button
            type="submit"
            className={`px-3.5 py-2.5 rounded-xl text-sm font-medium cursor-pointer transition-colors ${
              isDark ? 'bg-neutral-100 text-neutral-900 hover:bg-white' : 'bg-neutral-900 text-white hover:bg-neutral-800'
            }`}
          >
            Ask
          </button>
        </form>
      </div>
    </div>
  );
}
