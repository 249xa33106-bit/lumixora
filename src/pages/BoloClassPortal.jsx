import React, { useState, useEffect, useRef } from 'react';
import {
  Play, Pause, Volume2, VolumeX, ArrowLeft, ArrowRight,
  MessageCircleQuestion, Code2, BookOpen, CheckCircle2,
  Sparkles, RotateCcw, Send, X
} from 'lucide-react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { useToast } from '../context/ToastContext';
import { useGamification } from '../context/GamificationContext';
import { callAICompletion } from '../services/aiService';
import { saveQuizScoreToSupabase, saveBoloClassDataToSupabase } from '../services/supabaseDataSyncService';
import { recordStudentActivityEvent } from '../services/compass/studentOsEngine';
import { generateValidatedLesson } from '../services/boloclass/lessonGenerator';
import WhiteboardRenderer from '../components/boloclass/WhiteboardRenderer';
import SubjectWorkspace from '../components/boloclass/SubjectWorkspace';

// ─── Curated Curriculum Lessons (Clean, Single-Professor Structure) ───────────
const DEFAULT_LESSONS = [
  {
    id: 'java-memory-fundamentals',
    subject: 'Computer Science',
    category: 'programming',
    title: 'Understanding memory management.',
    subtitle: 'Lecture 01 · Java fundamentals',
    concepts: [
      {
        id: 'c1',
        title: 'How does Java store data?',
        analogy: 'Think of the stack as your working desk and the heap as your storage cupboard. References tell you where objects are stored.',
        explanation:
          'When a Java program runs, it splits memory into two main regions: the **Stack** and the **Heap**.\n\n' +
          '- **Stack Memory** holds method calls and primitive local variables (`int`, `double`, `boolean`). It is fast, ordered (LIFO), and automatically cleared when a method finishes.\n' +
          '- **Heap Memory** stores objects and arrays created with `new`. Variables on the stack hold a **reference** (address) pointing to the actual object in the heap.',
        visualType: 'stack_heap',
        code: `int count = 42; // Stored directly on the Stack\nString name = new String("Lumixora"); // Reference on Stack -> Object on Heap`,
        checkpoint: null,
      },
      {
        id: 'c2',
        title: 'The 8 primitive data types',
        analogy: 'Primitives are like standardized shipping boxes—each has a fixed size so the CPU knows how much space to reserve immediately.',
        explanation:
          'Java defines **8 primitive types** stored directly by value:\n\n' +
          '| Type | Size | Purpose |\n| :--- | :--- | :--- |\n' +
          '| `byte` / `short` | 1B / 2B | Small whole numbers |\n' +
          '| `int` / `long` | 4B / 8B | Standard & large integers (`L` suffix for long) |\n' +
          '| `float` / `double` | 4B / 8B | Decimal numbers (`double` is default) |\n' +
          '| `char` | 2B | Single UTF-16 Unicode character |\n' +
          '| `boolean` | 1-bit | `true` or `false` |',
        visualType: 'primitives',
        code: `int students = 1200;\ndouble gpa = 9.15;\nchar grade = 'A';\nboolean active = true;`,
        checkpoint: {
          question: 'Where are local primitive variables like `int age = 20;` stored at runtime?',
          options: [
            'Directly on the thread Stack frame',
            'Inside the Garbage-Collected Heap',
            'In the permanent class metadata pool',
          ],
          correct: 0,
          reteach:
            'Think back to the desk analogy: small, fixed-size values like `int age = 20` sit right on your working desk (the Stack) so the CPU can grab them instantly without searching the storage cupboard (Heap).',
        },
      },
      {
        id: 'c3',
        title: 'Type casting: widening vs. narrowing',
        analogy: 'Pouring water from a small cup into a large jug is safe (widening). Pouring from a jug into a small cup risks spilling data (narrowing).',
        explanation:
          '- **Widening (Implicit)**: Converting a smaller type to a larger type (`int` → `double`). Java does this automatically with zero data loss.\n' +
          '- **Narrowing (Explicit)**: Converting a larger type to a smaller type (`double` → `int`). You must write `(int)` explicitly because fractional precision is truncated.',
        visualType: 'casting',
        code: `int score = 95;\ndouble precise = score;        // Widening: 95.0\nint rounded = (int) 95.87;     // Narrowing: 95 (decimal truncated)`,
        checkpoint: {
          question: 'What is the value of `x` after `int x = (int) 7.9;`?',
          options: ['8', '7', 'Compilation error'],
          correct: 1,
          reteach:
            'Explicit narrowing cast `(int)` does not round to the nearest integer—it simply drops everything after the decimal point. So `7.9` becomes `7`.',
        },
      },
    ],
  },
  {
    id: 'calculus-derivatives-intuition',
    subject: 'Mathematics',
    category: 'mathematics',
    title: 'Derivatives as instantaneous rate of change.',
    subtitle: 'Lecture 01 · Applied Calculus',
    concepts: [
      {
        id: 'm1',
        title: 'Why do we need derivatives?',
        analogy: 'Average speed is your total trip divided by total time. A derivative is what your car speedometer reads at one exact second.',
        explanation:
          'A **derivative** measures how fast a quantity changes at a single instant.\n\n' +
          '- Average rate of change between two points: $\\frac{f(x+h) - f(x)}{h}$\n' +
          '- Instantaneous rate of change as $h \\to 0$: $f\'(x) = \\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h}$',
        visualType: 'math_slope',
        code: `f(x) = x^2\nf'(x) = 2x  ->  At x = 3, the instantaneous slope is 6.`,
        checkpoint: {
          question: 'If $f(x) = x^2$, what is the slope of the tangent line at $x = 4$?',
          options: ['4', '8', '16'],
          correct: 1,
          reteach:
            'Using the power rule, the derivative of $x^2$ is $2x$. Plugging in $x = 4$ gives $2(4) = 8$.',
        },
      },
    ],
  },
  {
    id: 'ohm-law-circuits',
    subject: 'Engineering & Electronics',
    category: 'engineering',
    title: 'Voltage, current, and resistance in circuits.',
    subtitle: 'Lecture 01 · Circuit Fundamentals',
    concepts: [
      {
        id: 'e1',
        title: 'Understanding Ohm’s Law ($V = I \\cdot R$)',
        analogy: 'Think of voltage as water pressure in a pipe, current as the flow rate of water, and resistance as a narrow section of the pipe.',
        explanation:
          'Every basic electrical circuit obeys **Ohm’s Law**:\n\n' +
          '- **Voltage ($V$)** in Volts: Electrical potential difference pushing charge.\n' +
          '- **Current ($I$)** in Amperes: Rate of charge flow ($I = V / R$).\n' +
          '- **Resistance ($R$)** in Ohms ($\\Omega$): Opposition to current flow.',
        visualType: 'circuit',
        code: `Given V = 12V and R = 4Ω:\nI = V / R = 12 / 4 = 3 Amperes`,
        checkpoint: {
          question: 'If voltage stays at 10V and resistance doubles from 2Ω to 4Ω, what happens to current?',
          options: ['It doubles to 10A', 'It halves from 5A to 2.5A', 'It stays 5A'],
          correct: 1,
          reteach:
            'Current is inversely proportional to resistance ($I = V / R$). Doubling the resistance cuts the flow of current in half: $10 / 4 = 2.5\\text{A}$.',
        },
      },
    ],
  },
];

function VisualConceptDiagram({ type, title }) {
  if (type === 'stack_heap') {
    return (
      <svg viewBox="0 0 640 170" className="w-full max-w-xl mx-auto" role="img" aria-label="Stack and Heap memory diagram">
        <rect x="16" y="16" width="240" height="138" rx="6" fill="#FFFCF4" stroke="#31AAA9" strokeWidth="1.5" />
        <text x="32" y="40" fill="#171615" fontSize="12" fontWeight="700">STACK (Working Desk)</text>
        <rect x="32" y="54" width="208" height="32" rx="4" fill="#F8E0A4" />
        <text x="44" y="74" fill="#171615" fontSize="11" fontWeight="600">int count = 42</text>
        <rect x="32" y="98" width="208" height="32" rx="4" fill="#F8E0A4" />
        <text x="44" y="118" fill="#171615" fontSize="11" fontWeight="600">String name → 0x4A9</text>

        <line x1="256" y1="114" x2="374" y2="85" stroke="#31AAA9" strokeWidth="2" strokeDasharray="4 3" />
        <polygon points="374,85 365,81 367,90" fill="#31AAA9" />

        <rect x="380" y="16" width="244" height="138" rx="6" fill="#FFFCF4" stroke="#6C1A1A" strokeWidth="1.5" />
        <text x="396" y="40" fill="#6C1A1A" fontSize="12" fontWeight="700">HEAP (Storage Cupboard)</text>
        <rect x="396" y="58" width="212" height="58" rx="4" fill="#F8E0A4" fillOpacity="0.45" stroke="#6C1A1A" strokeWidth="1" />
        <text x="410" y="82" fill="#171615" fontSize="11" fontWeight="700">0x4A9 : String Object</text>
        <text x="410" y="100" fill="#5C5852" fontSize="11">"Lumixora"</text>
      </svg>
    );
  }

  return (
    <div className="p-4 border border-[#171615]/10 bg-[#F8E0A4]/20 rounded-md text-xs text-[#171615]">
      <span className="font-semibold text-[#31AAA9] uppercase tracking-wider text-[10px] block mb-1">
        Visual Model
      </span>
      <span className="font-medium">{title}</span>
    </div>
  );
}

export default function BoloClassPortal({ setActiveTab }) {
  const { addToast } = useToast?.() || {};
  const { user } = useGamification?.() || {};

  const [lessons, setLessons] = useState(() => {
    try {
      const saved = localStorage.getItem('boloclass_refined_lessons_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {}
    return DEFAULT_LESSONS;
  });

  const [activeLesson, setActiveLesson] = useState(lessons[0]);
  const [conceptIdx, setConceptIdx] = useState(0);
  const [level, setLevel] = useState('zero'); // 'zero' | 'basics' | 'advanced'
  const [isPlaying, setIsPlaying] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [activePanel, setActivePanel] = useState(null); // null | 'ask' | 'practice' | 'notes'

  // Custom topic generation
  const [topicInput, setTopicInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState('');

  // Ask Professor
  const [questionInput, setQuestionInput] = useState('');
  const [professorAnswer, setProfessorAnswer] = useState('');
  const [isAsking, setIsAsking] = useState(false);

  // Practice / Checkpoint
  const [selectedOption, setSelectedOption] = useState(null);
  const [checkpointFeedback, setCheckpointFeedback] = useState(null);
  const [practiceCode, setPracticeCode] = useState('');

  // Smart Notebook
  const [notes, setNotes] = useState(() => {
    try {
      return localStorage.getItem(`boloclass_notes_${activeLesson?.id}`) || '';
    } catch (_) {
      return '';
    }
  });

  const concepts = activeLesson?.concepts || [];
  const currentConcept = concepts[conceptIdx] || concepts[0];
  const speechRef = useRef(null);

  useEffect(() => {
    setPracticeCode(currentConcept?.code || '');
    setSelectedOption(null);
    setCheckpointFeedback(null);
  }, [activeLesson?.id, conceptIdx]);

  useEffect(() => {
    try {
      localStorage.setItem(`boloclass_notes_${activeLesson?.id}`, notes);
    } catch (_) {}
  }, [notes, activeLesson?.id]);

  // Simple, clean Web Speech synthesis for Prof. Vyomra
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    if (isPlaying && voiceEnabled && currentConcept) {
      const textToRead = `${currentConcept.title}. ${currentConcept.analogy}`;
      const utter = new SpeechSynthesisUtterance(textToRead);
      utter.rate = 0.98;
      utter.pitch = 0.95;
      utter.onend = () => setIsPlaying(false);
      speechRef.current = utter;
      window.speechSynthesis.speak(utter);
    }

    return () => {
      window.speechSynthesis.cancel();
    };
  }, [isPlaying, voiceEnabled, conceptIdx, activeLesson?.id]);

  const handleGenerateTopic = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    const topic = topicInput.trim();
    if (!topic || isGenerating) return;
    setIsGenerating(true);
    setGenerationError('');

    const result = await generateValidatedLesson(topic, level);
    if (result.ok && result.lesson) {
      const updated = [result.lesson, ...lessons];
      setLessons(updated);
      setActiveLesson(result.lesson);
      setConceptIdx(0);
      setTopicInput('');
      try {
        localStorage.setItem('boloclass_refined_lessons_v1', JSON.stringify(updated));
      } catch (_) {}
      if (user?.id) {
        saveBoloClassDataToSupabase(user.id, updated).catch(() => {});
      }
      addToast?.({ message: `Prepared lecture: ${result.lesson.title}`, type: 'success' });
    } else {
      setGenerationError(result.error || 'Could not generate a complete lesson. Please retry.');
    }
    setIsGenerating(false);
  };

  const handleAskProfessor = async (e) => {
    e.preventDefault();
    const q = questionInput.trim();
    if (!q || isAsking) return;
    setIsPlaying(false); // Pause lecture naturally
    setIsAsking(true);

    try {
      const prompt = `You are Prof. Vyomra teaching "${currentConcept?.title}" (${activeLesson?.title}). Answer this student question clearly in 2-3 sentences using a simple analogy: "${q}"`;
      const ans = await callAICompletion(prompt, { maxTokens: 250 });
      setProfessorAnswer(ans || `Great question. Regarding "${q}", remember: ${currentConcept?.analogy}`);
    } catch (_) {
      setProfessorAnswer(`Great question. In the context of "${currentConcept?.title}", ${currentConcept?.analogy}`);
    } finally {
      setQuestionInput('');
      setIsAsking(false);
    }
  };

  const handleCheckAnswer = (idx) => {
    if (!currentConcept?.checkpoint) return;
    setSelectedOption(idx);
    const isCorrect = idx === currentConcept.checkpoint.correct;
    if (isCorrect) {
      setCheckpointFeedback({ ok: true, text: 'Correct. You have mastered this concept.' });
      recordStudentActivityEvent({
        eventId: `bolo_${activeLesson.id}_${currentConcept.id}`,
        type: 'verified',
        title: `${activeLesson.title}: ${currentConcept.title}`,
        targetTab: 'boloclass',
        progressPct: Math.round(((conceptIdx + 1) / concepts.length) * 100),
      });
      if (user?.id) {
        saveQuizScoreToSupabase(user.id, activeLesson.id, 100).catch(() => {});
      }
    } else {
      setCheckpointFeedback({
        ok: false,
        text: currentConcept.checkpoint.reteach,
      });
    }
  };

  const renderedWhiteboard = DOMPurify.sanitize(marked.parse(currentConcept?.explanation || ''));

  const professorStatus = isGenerating
    ? 'Preparing lesson'
    : isAsking
      ? 'Answering doubt'
      : isPlaying
        ? 'Speaking'
        : currentConcept?.checkpoint && !checkpointFeedback?.ok
          ? 'Waiting for student response'
          : 'Explaining concept';

  return (
    <div
      className="min-h-screen bg-[#FFFCF4] text-[#303030] px-4 sm:px-8 pt-6 pb-28 sm:pb-16"
      style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Minimal Top Navigation */}
        <header className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#171615]/10">
          <div className="flex items-center gap-3">
            {setActiveTab && (
              <button
                type="button"
                onClick={() => setActiveTab('learn')}
                className="p-1.5 rounded border border-[#171615]/15 hover:bg-[#F8E0A4]/30 cursor-pointer"
                aria-label="Back to Learn"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-widest text-[#31AAA9] block">
                LUMIXORA / LEARNING
              </span>
              <span className="text-lg font-bold tracking-tight" style={{ fontFamily: "'Manrope', sans-serif" }}>
                BoloClass
              </span>
            </div>
          </div>

          {/* Choose Subject or Custom Topic */}
          <form onSubmit={handleGenerateTopic} className="flex items-center gap-2 flex-1 max-w-md">
            <input
              type="text"
              value={topicInput}
              onChange={(e) => setTopicInput(e.target.value)}
              placeholder="What do you want to learn today?"
              className="flex-1 px-3 py-1.5 text-sm bg-white border border-[#171615]/15 rounded focus:outline-none focus:border-[#31AAA9]"
            />
            <button
              type="submit"
              disabled={isGenerating}
              className="px-3.5 py-1.5 text-xs font-semibold bg-[#31AAA9] text-white rounded hover:opacity-90 cursor-pointer disabled:opacity-50"
            >
              {isGenerating ? 'Preparing...' : 'Teach Me'}
            </button>
          </form>
        </header>

        {generationError && (
          <div className="p-3.5 bg-[#A82020]/10 border border-[#A82020]/30 rounded text-xs text-[#A82020] flex items-center justify-between gap-3">
            <span className="font-medium">{generationError}</span>
            <button
              type="button"
              onClick={handleGenerateTopic}
              className="px-3 py-1 rounded bg-[#A82020] text-white font-semibold cursor-pointer shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {/* Lesson Selector & Level Personalization */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            {lessons.slice(0, 4).map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => {
                  setActiveLesson(l);
                  setConceptIdx(0);
                  setIsPlaying(false);
                }}
                className={`px-3 py-1.5 rounded border cursor-pointer transition-colors ${
                  activeLesson?.id === l.id
                    ? 'bg-[#F8E0A4]/50 border-[#171615]/30 font-semibold'
                    : 'bg-white border-[#171615]/10 text-[#5C5852] hover:border-[#31AAA9]'
                }`}
              >
                {l.subject}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 border border-[#171615]/10 bg-white rounded p-0.5">
            {[
              { id: 'zero', label: 'Start from zero' },
              { id: 'basics', label: 'Know the basics' },
              { id: 'advanced', label: 'Advanced' },
            ].map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                onClick={() => setLevel(lvl.id)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer ${
                  level === lvl.id ? 'bg-[#31AAA9] text-white' : 'text-[#5C5852] hover:text-[#171615]'
                }`}
              >
                {lvl.label}
              </button>
            ))}
          </div>
        </div>

        {/* Classroom Header & Concept Progress */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-[#8B2020]">
              CLASSROOM / {activeLesson?.subject}
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#202124]" style={{ fontFamily: "'Manrope', sans-serif" }}>
              {activeLesson?.title}
            </h1>
            <p className="text-xs text-[#686868]">{activeLesson?.subtitle}</p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 bg-[#F8E0A4]/50 border border-[#202124]/10 text-[#202124] rounded">
            {conceptIdx + 1} of {concepts.length} concepts
          </span>
        </div>

        {/* Compact Prof. Vyomra Presence + Minimal Playback */}
        <div className="p-4 bg-white border border-[#202124]/10 rounded-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-[#202124]">Prof. Vyomra</span>
              <span className="text-[11px] px-2 py-0.5 rounded bg-[#238F90]/12 text-[#238F90] font-semibold">
                {professorStatus}
              </span>
            </div>
            <p className="text-sm text-[#686868] italic">&ldquo;{currentConcept?.analogy}&rdquo;</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="px-3 py-1.5 rounded bg-[#31AAA9] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Pause' : 'Listen'}</span>
            </button>
            <button
              type="button"
              onClick={() => setVoiceEnabled((v) => !v)}
              className="p-1.5 rounded border border-[#171615]/15 text-[#5C5852] hover:text-[#171615] cursor-pointer"
              aria-label="Toggle voice"
            >
              {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Large Central Intelligent Whiteboard */}
        <main className="p-6 sm:p-8 bg-white border border-[#202124]/12 rounded-md space-y-6">
          <h2 className="text-xl font-bold tracking-tight text-[#202124]" style={{ fontFamily: "'Manrope', sans-serif" }}>
            {currentConcept?.title}
          </h2>

          <WhiteboardRenderer
            markdown={currentConcept?.explanation || ''}
            visualType={currentConcept?.visualType}
            visualCards={currentConcept?.visualCards}
            title={currentConcept?.title}
          />

          {currentConcept?.checkpoint && (
            <div className="pt-5 border-t border-[#171615]/10 space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6C1A1A]">
                Concept Checkpoint
              </span>
              <p className="text-sm font-semibold">{currentConcept.checkpoint.question}</p>
              <div className="space-y-2">
                {currentConcept.checkpoint.options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleCheckAnswer(idx)}
                    className={`w-full text-left px-3.5 py-2 rounded border text-xs font-medium cursor-pointer transition-colors ${
                      selectedOption === idx
                        ? idx === currentConcept.checkpoint.correct
                          ? 'bg-[#31AAA9]/15 border-[#31AAA9] text-[#171615]'
                          : 'bg-[#A82020]/10 border-[#A82020] text-[#A82020]'
                        : 'bg-[#FFFCF4] border-[#171615]/15 hover:border-[#31AAA9]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {checkpointFeedback && (
                <div
                  className={`p-3 rounded text-xs font-medium border ${
                    checkpointFeedback.ok
                      ? 'bg-[#31AAA9]/10 border-[#31AAA9]/40 text-[#171615]'
                      : 'bg-[#A82020]/10 border-[#A82020]/30 text-[#A82020]'
                  }`}
                >
                  {checkpointFeedback.text}
                </div>
              )}
            </div>
          )}
        </main>

        {/* Only Three Primary Contextual Interactions + Next Concept */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActivePanel(activePanel === 'ask' ? null : 'ask')}
              className={`px-3.5 py-2 rounded border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                activePanel === 'ask' ? 'bg-[#31AAA9] text-white border-[#31AAA9]' : 'bg-white border-[#171615]/15'
              }`}
            >
              <MessageCircleQuestion className="w-3.5 h-3.5" />
              <span>Ask Professor</span>
            </button>
            <button
              type="button"
              onClick={() => setActivePanel(activePanel === 'practice' ? null : 'practice')}
              className={`px-3.5 py-2 rounded border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                activePanel === 'practice' ? 'bg-[#31AAA9] text-white border-[#31AAA9]' : 'bg-white border-[#171615]/15'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Practice</span>
            </button>
            <button
              type="button"
              onClick={() => setActivePanel(activePanel === 'notes' ? null : 'notes')}
              className={`px-3.5 py-2 rounded border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                activePanel === 'notes' ? 'bg-[#31AAA9] text-white border-[#31AAA9]' : 'bg-white border-[#171615]/15'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>My Notes</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={conceptIdx === 0}
              onClick={() => setConceptIdx((i) => Math.max(0, i - 1))}
              className="px-3 py-2 rounded border border-[#171615]/15 bg-white text-xs font-medium disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={conceptIdx >= concepts.length - 1}
              onClick={() => setConceptIdx((i) => Math.min(concepts.length - 1, i + 1))}
              className="px-3.5 py-2 rounded bg-[#6C1A1A] text-white text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
            >
              <span>Next Concept</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Contextual Panel: Ask Professor / Practice / My Notes */}
        {activePanel === 'ask' && (
          <section className="p-5 bg-white border border-[#171615]/12 rounded-md space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">Ask Prof. Vyomra</h3>
              <button type="button" onClick={() => setActivePanel(null)} className="text-[#5C5852] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAskProfessor} className="flex gap-2">
              <input
                type="text"
                value={questionInput}
                onChange={(e) => setQuestionInput(e.target.value)}
                placeholder="Ask about this concept..."
                className="flex-1 px-3 py-2 text-xs border border-[#171615]/15 rounded focus:outline-none focus:border-[#31AAA9]"
              />
              <button
                type="submit"
                disabled={isAsking}
                className="px-3.5 py-2 rounded bg-[#31AAA9] text-white text-xs font-semibold cursor-pointer"
              >
                {isAsking ? 'Thinking...' : 'Ask'}
              </button>
            </form>
            {professorAnswer && (
              <div className="p-3 bg-[#FFFCF4] border border-[#171615]/10 rounded text-xs leading-relaxed">
                {professorAnswer}
              </div>
            )}
          </section>
        )}

        {activePanel === 'practice' && (
          <section className="p-5 bg-white border border-[#171615]/12 rounded-md space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">Subject Practice Workspace ({activeLesson?.subject})</h3>
              <button type="button" onClick={() => setActivePanel(null)} className="text-[#5C5852] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <SubjectWorkspace
              category={activeLesson?.category}
              subject={activeLesson?.subject}
              code={practiceCode}
              onChangeCode={setPracticeCode}
            />
          </section>
        )}

        {activePanel === 'notes' && (
          <section className="p-5 bg-white border border-[#171615]/12 rounded-md space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">Smart Notebook</h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const generated = [
                      `# ${activeLesson?.title}`,
                      `Subject: ${activeLesson?.subject}`,
                      '',
                      ...concepts.map((c, i) => `## ${i + 1}. ${c.title}\nAnalogy: ${c.analogy}\n${c.code ? `\nExample:\n${c.code}` : ''}`),
                    ].join('\n\n');
                    setNotes(generated);
                  }}
                  className="px-2.5 py-1 rounded bg-[#F8E0A4]/60 border border-[#171615]/15 text-[11px] font-semibold cursor-pointer"
                >
                  Auto-Organize Notes
                </button>
                <button type="button" onClick={() => setActivePanel(null)} className="text-[#5C5852] cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <textarea
              rows={6}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Write your key takeaways, formulas, or questions here (auto-saved)..."
              className="w-full p-3 text-xs bg-[#FFFCF4] border border-[#171615]/15 rounded focus:outline-none focus:border-[#31AAA9]"
            />
          </section>
        )}
      </div>
    </div>
  );
}
