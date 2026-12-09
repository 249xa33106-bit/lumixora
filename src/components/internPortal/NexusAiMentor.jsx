import React, { useState, useRef } from 'react';
import {
  Sparkles, Send
} from 'lucide-react';

export default function NexusAiMentor({
  session,
  activeRole
}) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: `Hello ${session?.name ? session.name.split(' ')[0] : 'Scholar'}! I am Lumina, your AI Internship Mentor for the ${activeRole?.title || 'Engineering'} Department.\n\nI am here to help you unpack complex sprint briefs, navigate rubrics, and brainstorm methodology—without solving assignments for you. What are you working on today?`
    }
  ]);

  const [inputPrompt, setInputPrompt] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const sessionIdRef = useRef(`intern_mentor_${session?.id || session?.name || Date.now()}`);

  // Quick suggestion chips customized by department
  const SUGGESTION_PROMPTS = {
    software_testing: [
      'How do I structure my S1 to S4 severity criteria for web applications?',
      'What boundary conditions should I test in authentication and session expiry?',
      'How to document reproduction steps in cross-browser audits?'
    ],
    research: [
      'What are the key technological moats distinguishing Lumixora in EdTech?',
      'How should I structure a 25-scholar qualitative interview synthesis?',
      'What metrics do college TPOs look for when evaluating placement software?'
    ],
    marketing: [
      'Give me high-converting hooks for engineering students facing placement season.',
      'How do I calculate viral referral coefficients for campus ambassador squads?',
      'What are the core messaging pillars of Lumixora Student OS?'
    ],
    content_creation: [
      'What visual pacing works best for a 60-second tech product explainer reel?',
      'Tips for designing 1080x1350 LinkedIn carousel slides that retain attention.',
      'How should I showcase Lumixora AI 3D Classroom in graphic assets?'
    ]
  };

  const chips = SUGGESTION_PROMPTS[activeRole?.id] || SUGGESTION_PROMPTS.software_testing;

  const handleSendMessage = async (textToSend) => {
    const query = (textToSend || inputPrompt).trim();
    if (!query || isThinking) return;

    const userMsg = { role: 'user', text: query };
    const updatedHistory = [...messages, userMsg];
    setMessages(updatedHistory);
    setInputPrompt('');
    setIsThinking(true);

    const systemContext = [
      `You are Lumina, the AI Internship Mentor at Lumixora (built by Vyomra).`,
      `Official Company Facts: Lumixora's Founder & CEO is Shaik Sowban. Lumixora is an AI-powered Student OS, 3D Classroom, Coding Arena, and Placement Intelligence platform.`,
      `Current Intern: ${session?.name || 'Scholar'} | Department: ${activeRole?.title || 'Engineering'}.`,
      `Answer the intern's question directly, accurately, and concisely. If they ask about Lumixora, the Founder (Shaik Sowban), tasks, rubrics, software testing, research, marketing, or technical concepts, answer specifically without generic filler.`
    ].join('\n');

    let reply = '';

    // 1. Try local FastAPI /lumina-api/ask (with live Gemini + session memory)
    try {
      const res = await fetch('/lumina-api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionIdRef.current,
          query: `${systemContext}\n\nIntern Question: ${query}`,
          language: 'en'
        })
      });
      if (res.ok) {
        const data = await res.json();
        const plan = data?.lecturePlan;
        if (plan) {
          const stepsText = Array.isArray(plan.steps) && plan.steps.length > 0
            ? `\n\n${plan.steps.join('\n')}`
            : '';
          reply = `${plan.spokenExplanation || ''}${stepsText}${plan.boxedConclusion ? `\n\n**Takeaway:** ${plan.boxedConclusion}` : ''}`.trim();
        }
      }
    } catch {
      // Fallback to /api/ai-proxy
    }

    // 2. Try production Cloudflare Pages /api/ai-proxy
    if (!reply) {
      try {
        const proxyRes = await fetch('/api/ai-proxy', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: systemContext,
            messages: updatedHistory.slice(-8).map(m => ({
              role: m.role === 'assistant' ? 'assistant' : 'user',
              content: m.text
            })),
            temperature: 0.4,
            maxTokens: 900
          })
        });
        if (proxyRes.ok) {
          const proxyData = await proxyRes.json();
          if (proxyData?.ok && proxyData?.content) {
            reply = proxyData.content;
          }
        }
      } catch {
        // Fallback to direct factual knowledge
      }
    }

    // 3. Accurate offline fallback only if both AI gateways are unreachable
    if (!reply) {
      const lower = query.toLowerCase();
      if (lower.includes('founder') || lower.includes('ceo') || lower.includes('who created') || lower.includes('who built') || lower.includes('sowban')) {
        reply = `**Shaik Sowban** is the Founder & CEO of **Lumixora** (Vyomra).\n\nAs an intern in the **${activeRole?.title || 'Engineering'}** department, your weekly deliverables are reviewed directly by the Founder review desk.`;
      } else if (lower.includes('s1') || lower.includes('severity') || lower.includes('bug')) {
        reply = `For an S1-S4 Severity Classification:\n\n• **S1 (Blocker):** Total system failure with no workaround (e.g., login failure, payment crash, data loss).\n• **S2 (Critical):** Core functional module broken with an awkward workaround.\n• **S3 (Major):** Non-blocking functional glitch or noticeable UI layout defect.\n• **S4 (Minor / Cosmetic):** Typo, misaligned badge, or slight color mismatch.`;
      } else if (lower.includes('moat') || lower.includes('competitor') || lower.includes('edtech')) {
        reply = `Lumixora's three proprietary pillars are:\n1. **Integrated Student OS** (Notes, 3D Classrooms, Coding Arena, Placement Commander).\n2. **Curriculum-Matched ML Predictors** mapped to university and company placement syllabi.\n3. **Real-Time Voice & 3D Interactive Pedagogy** (SpeakVerse & Lumina 3D Classroom).`;
      } else {
        reply = `I couldn't reach the live AI gateway right now, so here is a quick check: make sure the Lumina backend server is running, or try again in a moment so I can give you a full answer for **"${query}"**.`;
      }
    }

    setMessages(prev => [...prev, { role: 'assistant', text: reply }]);
    setIsThinking(false);
  };

  return (
    <div className="space-y-6 animate-fade-in font-sans">
      {/* ── HEADER ── */}
      <div className="rounded-3xl bg-[#090d18] border border-white/10 p-6 sm:p-7 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-black uppercase tracking-wider text-amber-400">
              INTEGRATED AI ASSIGNMENT GUIDE
            </span>
            <span className="text-white/30">•</span>
            <span className="text-xs font-bold text-slate-300">Lumina 3D Pedagogy</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            AI Internship Mentor
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
            Lumina guides you through weekly assignments, rubric standards, and methodology without doing the work for you.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-bold self-start md:self-auto">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>Active Mentor Engine</span>
        </div>
      </div>

      {/* ── CHAT CONTAINER ── */}
      <div className="rounded-3xl bg-[#0a0e19] border border-white/10 shadow-xl overflow-hidden flex flex-col h-[520px]">
        
        {/* Messages Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 custom-scrollbar">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center shrink-0 mt-0.5">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                </div>
              )}
              <div
                className={`max-w-xl p-4 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                  msg.role === 'user'
                    ? 'bg-cyan-500 text-slate-950 font-medium rounded-tr-xs'
                    : 'bg-white/[0.04] border border-white/10 text-slate-200 rounded-tl-xs'
                }`}
              >
                {msg.text}
              </div>
              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-cyan-500/20 text-cyan-300 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  {session?.name ? session.name.substring(0, 2).toUpperCase() : 'ME'}
                </div>
              )}
            </div>
          ))}

          {isThinking && (
            <div className="flex items-center gap-2 text-xs text-amber-400 font-semibold p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 w-fit">
              <Sparkles className="w-4 h-4 animate-spin" />
              <span>Lumina is thinking...</span>
            </div>
          )}
        </div>

        {/* Suggestion Chips */}
        <div className="p-3 bg-black/40 border-t border-white/5 flex items-center gap-2 overflow-x-auto custom-scrollbar">
          {chips.map((chip, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(chip)}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white text-xs whitespace-nowrap transition-all cursor-pointer shrink-0"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Prompt Input Box */}
        <div className="p-4 bg-black/60 border-t border-white/10">
          <form
            onSubmit={e => {
              e.preventDefault();
              handleSendMessage(inputPrompt);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="Ask Lumina for guidance on your weekly tasks, rubrics or methodology..."
              value={inputPrompt}
              onChange={e => setInputPrompt(e.target.value)}
              className="flex-1 bg-white/[0.05] border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400 transition-all"
            />
            <button
              type="submit"
              disabled={!inputPrompt.trim()}
              className="p-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
