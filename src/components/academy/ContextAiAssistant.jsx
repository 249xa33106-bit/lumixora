import React, { useState } from 'react';
import {
  Sparkles, X, Send, Loader2, Languages, Lightbulb, Calculator,
  GitFork, HelpCircle, Layers, GraduationCap, ShieldCheck
} from 'lucide-react';
import { askContextAcademicAssistant } from '../../services/academicNotesEngine';
import AcademicMarkdownRenderer from './AcademicMarkdownRenderer';

const QUICK_ACTIONS = [
  { id: 'explain', label: 'Explain This', icon: Lightbulb },
  { id: 'simplify', label: 'Simplify', icon: Sparkles },
  { id: 'telugu', label: 'Explain in Telugu', icon: Languages },
  { id: 'hindi', label: 'Explain in Hindi', icon: Languages },
  { id: 'example', label: 'Another Example', icon: Layers },
  { id: 'derivation', label: 'Show Derivation', icon: Calculator },
  { id: 'solve', label: 'Solve Step-by-Step', icon: Calculator },
  { id: 'diagram', label: 'Generate Diagram', icon: GitFork },
  { id: 'questions', label: 'Practice Questions', icon: HelpCircle },
  { id: 'flashcards', label: 'Create Flashcards', icon: Layers },
  { id: 'exam', label: 'Exam Answer Format', icon: GraduationCap },
];

export default function ContextAiAssistant({
  isOpen,
  onClose,
  selectedText = '',
  subject,
  unit,
  theme = 'oled',
  onOpen3DMentor,
}) {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeAction, setActiveAction] = useState(null);
  const [messages, setMessages] = useState([]);

  if (!isOpen) return null;

  const isLight = theme === 'paper' || theme === 'sepia';

  const runAction = async (actionId, customQ = '') => {
    if (loading) return;
    setLoading(true);
    setActiveAction(actionId);
    const label = QUICK_ACTIONS.find((a) => a.id === actionId)?.label || customQ;

    setMessages((prev) => [
      ...prev,
      { role: 'user', text: customQ || label, excerpt: selectedText?.slice(0, 140) },
    ]);

    try {
      const res = await askContextAcademicAssistant({
        action: actionId,
        selectedText: selectedText || `${unit?.unitNumber}: ${unit?.topicTitle || unit?.title}\n${unit?.summary || ''}`,
        subject,
        unit,
        customQuestion: customQ,
      });
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: res.reply, sympyVerified: res.sympyVerified },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: `Error: ${err?.message || 'Unable to generate explanation right now.'}` },
      ]);
    } finally {
      setLoading(false);
      setActiveAction(null);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    const q = question.trim();
    setQuestion('');
    runAction('custom', q);
  };

  return (
    <div className="fixed inset-y-0 right-0 z-[85] w-full sm:w-[440px] flex flex-col shadow-2xl border-l border-white/15 bg-[#0b101b] text-gray-100 animate-fade-in">
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-white/10 flex items-center justify-between bg-[#0f1625]">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-extrabold text-teal-400">
            <Sparkles className="w-4 h-4" />
            <span>Lumixora AI Professor</span>
          </div>
          <p className="text-[11px] text-gray-400 truncate mt-0.5">
            {subject?.code} · {unit?.unitNumber}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {onOpen3DMentor && (
            <button
              type="button"
              onClick={onOpen3DMentor}
              className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-semibold text-gray-200 cursor-pointer"
            >
              3D Mentor
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Selected Excerpt Context */}
      {selectedText && (
        <div className="px-4 py-2.5 bg-teal-500/10 border-b border-teal-500/20 text-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-teal-400 block mb-1">
            Selected Context
          </span>
          <p className="text-gray-200 line-clamp-3 italic">&ldquo;{selectedText}&rdquo;</p>
        </div>
      )}

      {/* Action Chips */}
      <div className="px-4 py-3 border-b border-white/10 flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
        {QUICK_ACTIONS.map((act) => {
          const Icon = act.icon;
          const busy = loading && activeAction === act.id;
          return (
            <button
              key={act.id}
              type="button"
              disabled={loading}
              onClick={() => runAction(act.id)}
              className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-teal-500/20 border border-white/10 hover:border-teal-500/40 text-[11px] font-semibold text-gray-200 flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {busy ? <Loader2 className="w-3 h-3 animate-spin text-teal-400" /> : <Icon className="w-3 h-3 text-teal-400" />}
              <span>{act.label}</span>
            </button>
          );
        })}
      </div>

      {/* Thread */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-10 text-xs text-gray-400 space-y-2">
            <Sparkles className="w-7 h-7 mx-auto text-teal-400 opacity-80" />
            <p className="font-semibold text-gray-200">Grounded Academic Doubt &amp; Concept Tutor</p>
            <p className="max-w-xs mx-auto leading-relaxed">
              Highlight any paragraph, equation, or problem in your notes—or click an action above—to get step-by-step explanations in English, Telugu, or Hindi.
            </p>
          </div>
        )}

        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`rounded-xl p-3.5 text-xs ${
              m.role === 'user'
                ? 'bg-teal-500/15 border border-teal-500/30 text-teal-100 ml-6'
                : 'bg-white/[0.04] border border-white/10 text-gray-100'
            }`}
          >
            {m.role === 'user' ? (
              <div className="font-semibold">{m.text}</div>
            ) : (
              <div className="space-y-2">
                {m.sympyVerified && (
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold">
                    <ShieldCheck className="w-3 h-3" /> SymPy Verified Calculation
                  </div>
                )}
                <AcademicMarkdownRenderer markdown={m.text} theme="oled" fontSize="small" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-teal-400 px-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Consulting verified curriculum &amp; SymPy math engine...</span>
          </div>
        )}
      </div>

      {/* Question Input */}
      <form onSubmit={handleSubmit} className="p-3 border-t border-white/10 bg-[#0f1625] flex gap-2">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask AI Professor about this unit..."
          className="flex-1 px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs text-white placeholder-gray-500 focus:border-teal-400 outline-none"
        />
        <button
          type="submit"
          disabled={loading || !question.trim()}
          className="px-3.5 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-black text-xs font-bold flex items-center gap-1 disabled:opacity-40 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
