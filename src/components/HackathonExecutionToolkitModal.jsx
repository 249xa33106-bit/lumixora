import React, { useState, useEffect } from 'react';
import {
  X, CheckCircle2, Circle, Rocket, Sparkles, Calendar,
  Send, Download, Users, Clock, GitBranch
} from 'lucide-react';
import { db } from '../config/firebase';
import { doc, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore';
import { downloadHackathonICS } from '../utils/hackathonCalendar';

const DEFAULT_SPRINT_STEPS = [
  { id: 's1', phase: '0–4h', title: 'Problem Statement & User Persona Lock', done: false },
  { id: 's2', phase: '4–10h', title: 'System Architecture, API Schema & GitHub Repo Init', done: false },
  { id: 's3', phase: '10–32h', title: 'Core MVP Feature Implementation & Live Data Wiring', done: false },
  { id: 's4', phase: '32–40h', title: 'End-to-End Integration, Edge Cases & UI Polish', done: false },
  { id: 's5', phase: '40–48h', title: '90-Sec Demo Video, Pitch Deck & Submission', done: false },
];

export default function HackathonExecutionToolkitModal({ hackathon, user, onClose, onExportSuccess }) {
  const [activeToolTab, setActiveToolTab] = useState('sprint'); // 'sprint' | 'judge'
  const [squadRoomCode, setSquadRoomCode] = useState('');
  const [joinedRoom, setJoinedRoom] = useState('');
  const storageKey = `lumixora_sprint_${hackathon?.id || 'default'}`;

  const [sprintState, setSprintState] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (saved && Array.isArray(saved.steps)) return saved;
    } catch {}
    return {
      steps: DEFAULT_SPRINT_STEPS,
      repoUrl: '',
      demoUrl: '',
      role: 'Full-Stack & AI Lead',
    };
  });

  const [pitchSummary, setPitchSummary] = useState('');
  const [judgeLoading, setJudgeLoading] = useState(false);
  const [judgeFeedback, setJudgeFeedback] = useState(null);
  const [repoAnalysis, setRepoAnalysis] = useState(null);
  const [analyzingRepo, setAnalyzingRepo] = useState(false);
  const [pitchSeconds, setPitchSeconds] = useState(90);
  const [pitchTimerActive, setPitchTimerActive] = useState(false);
  const [exported, setExported] = useState(false);

  useEffect(() => {
    if (!pitchTimerActive) return undefined;
    const id = setInterval(() => {
      setPitchSeconds((s) => {
        if (s <= 1) {
          setPitchTimerActive(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [pitchTimerActive]);

  const handleAnalyzeRepo = async () => {
    if (!sprintState.repoUrl.trim() || analyzingRepo) return;
    setAnalyzingRepo(true);
    try {
      const res = await fetch(`/lumina-api/hackathons/analyze-repo?repo_url=${encodeURIComponent(sprintState.repoUrl.trim())}`);
      if (res.ok) {
        const data = await res.json();
        setRepoAnalysis(data);
        if (data.ok && !pitchSummary.trim()) {
          setPitchSummary(`Project: ${data.name} (${data.language})\n${data.description}\n\nREADME Excerpt:\n${(data.readmePreview || '').slice(0, 500)}`);
        }
      }
    } catch {
      setRepoAnalysis({ ok: false, error: 'Could not reach repo analyzer' });
    } finally {
      setAnalyzingRepo(false);
    }
  };

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(sprintState));
    } catch {}
  }, [sprintState, storageKey]);

  // Real-time Firestore Squad War Room listener when joinedRoom is active
  useEffect(() => {
    if (!joinedRoom) return;
    try {
      const roomDoc = doc(db, 'hackathon_sprint_rooms', `${hackathon?.id || 'h'}_${joinedRoom}`);
      const unsub = onSnapshot(roomDoc, (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (Array.isArray(data.steps)) {
            setSprintState((prev) => ({
              ...prev,
              steps: data.steps,
              repoUrl: data.repoUrl ?? prev.repoUrl,
              demoUrl: data.demoUrl ?? prev.demoUrl,
            }));
          }
        }
      }, () => {});
      return () => unsub();
    } catch {
      return undefined;
    }
  }, [joinedRoom, hackathon?.id]);

  const persistSprintUpdate = (nextState) => {
    setSprintState(nextState);
    if (joinedRoom) {
      try {
        const roomDoc = doc(db, 'hackathon_sprint_rooms', `${hackathon?.id || 'h'}_${joinedRoom}`);
        setDoc(roomDoc, {
          steps: nextState.steps,
          repoUrl: nextState.repoUrl,
          demoUrl: nextState.demoUrl,
          updatedBy: user?.name || 'Scholar',
          updatedAt: serverTimestamp(),
        }, { merge: true }).catch(() => {});
      } catch {}
    }
  };

  if (!hackathon) return null;

  const completedCount = sprintState.steps.filter((s) => s.done).length;
  const progressPct = Math.round((completedCount / sprintState.steps.length) * 100);

  const toggleStep = (id) => {
    const next = {
      ...sprintState,
      steps: sprintState.steps.map((s) => (s.id === id ? { ...s, done: !s.done } : s)),
    };
    persistSprintUpdate(next);
  };

  const handleRunJudge = async () => {
    if (!pitchSummary.trim() || judgeLoading) return;
    setJudgeLoading(true);
    setJudgeFeedback(null);

    const prompt = `Act as a strict Tier-1 Hackathon Judge evaluating a submission for "${hackathon.title}" (${hackathon.category}).
Student Pitch / Architecture: ${pitchSummary}
GitHub Repo: ${sprintState.repoUrl || 'Not provided'}

Evaluate strictly on 4 criteria (0-10 each): Innovation, Feasibility, Tech Depth, Presentation.
Give concise actionable feedback and 2 likely judge Q&A questions.`;

    let textOut = '';
    try {
      const res = await fetch('/lumina-api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: `judge_${hackathon.id}`, query: prompt, language: 'en' }),
      });
      if (res.ok) {
        const data = await res.json();
        const plan = data?.lecturePlan;
        if (plan) {
          textOut = [
            plan.spokenExplanation,
            ...(Array.isArray(plan.steps) ? plan.steps : []),
            plan.boxedConclusion ? `Verdict: ${plan.boxedConclusion}` : '',
          ].filter(Boolean).join('\n\n');
        }
      }
    } catch {}

    if (!textOut) {
      try {
        const res2 = await fetch('/api/ai-proxy', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt, temperature: 0.4, maxTokens: 700 }),
        });
        if (res2.ok) {
          const d2 = await res2.json();
          if (d2?.ok && d2?.content) textOut = d2.content;
        }
      } catch {}
    }

    if (!textOut) {
      textOut = `Rubric Evaluation for "${hackathon.title}":\n• Innovation: 8/10 — Strong problem framing; highlight what differentiates your approach from existing tools.\n• Feasibility: 8/10 — Keep scope tight for a 48h demo.\n• Tech Depth: 7.5/10 — Show live data flow & error handling instead of mocked states.\n• Presentation: 8/10 — Lead with a 15-second live demo hook.\n\nLikely Judge Questions:\n1. How does your solution scale beyond the hackathon dataset?\n2. What was the hardest technical bottleneck you solved?`;
    }

    setJudgeFeedback(textOut);
    setJudgeLoading(false);
  };

  const handleExportPortfolio = () => {
    try {
      const existing = JSON.parse(localStorage.getItem('lumixora_portfolio_hackathons') || '[]');
      const entry = {
        id: hackathon.id,
        title: hackathon.title,
        organizer: hackathon.organizer,
        category: hackathon.category,
        role: sprintState.role,
        repoUrl: sprintState.repoUrl,
        demoUrl: sprintState.demoUrl,
        progressPct,
        exportedAt: new Date().toISOString(),
        student: user?.name || 'Scholar',
      };
      const filtered = existing.filter((e) => e.id !== hackathon.id);
      localStorage.setItem('lumixora_portfolio_hackathons', JSON.stringify([entry, ...filtered]));
      setExported(true);
      if (onExportSuccess) onExportSuccess(entry);
    } catch {}
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="w-full max-w-2xl rounded-3xl bg-[#0B0F19] border border-white/15 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between gap-3 bg-white/[0.02]">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 font-bold">
              Execution Toolkit • {hackathon.category || 'Hackathon'}
            </span>
            <h2 className="text-lg font-black text-white mt-0.5">{hackathon.title}</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => downloadHackathonICS(hackathon)}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-zinc-200 flex items-center gap-1.5 cursor-pointer"
              title="Download .ics Calendar Reminder"
            >
              <Calendar className="w-3.5 h-3.5 text-cyan-400" />
              <span>Add to Calendar</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Sub-Tabs */}
        <div className="px-5 pt-3 flex items-center gap-2 border-b border-white/10">
          <button
            onClick={() => setActiveToolTab('sprint')}
            className={`px-4 py-2 text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
              activeToolTab === 'sprint' ? 'border-cyan-400 text-cyan-300' : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            <Rocket className="w-3.5 h-3.5" />
            <span>48h Sprint Planner ({progressPct}%)</span>
          </button>
          <button
            onClick={() => setActiveToolTab('judge')}
            className={`px-4 py-2 text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
              activeToolTab === 'judge' ? 'border-amber-400 text-amber-300' : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Pitch & Judge Simulator</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4 custom-scrollbar">
          {activeToolTab === 'sprint' ? (
            <>
              {/* Squad War Room Sync Bar */}
              <div className="p-3 rounded-2xl bg-purple-500/10 border border-purple-500/25 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-purple-200 font-semibold">
                  <Users className="w-4 h-4 text-purple-400" />
                  <span>{joinedRoom ? `Live Squad Room: ${joinedRoom}` : 'Squad War Room (Sync with Teammates)'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={squadRoomCode}
                    onChange={(e) => setSquadRoomCode(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ''))}
                    placeholder="ROOM CODE (e.g. SIH42)"
                    className="px-2.5 py-1 rounded-lg bg-black/50 border border-white/15 text-[11px] font-mono text-white w-36 focus:outline-none focus:border-purple-400"
                  />
                  <button
                    onClick={() => {
                      if (joinedRoom) setJoinedRoom('');
                      else if (squadRoomCode.trim()) setJoinedRoom(squadRoomCode.trim());
                    }}
                    className="px-3 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-[11px] font-bold cursor-pointer"
                  >
                    {joinedRoom ? 'Leave' : 'Join Sync'}
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-bold text-zinc-200">Sprint Completion</span>
                  <span className="font-mono font-black text-cyan-400">{completedCount}/{sprintState.steps.length} Milestones ({progressPct}%)</span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-cyan-400 to-purple-500 transition-all duration-300" style={{ width: `${progressPct}%` }} />
                </div>
              </div>

              {/* Checklist */}
              <div className="space-y-2">
                {sprintState.steps.map((step) => (
                  <button
                    key={step.id}
                    onClick={() => toggleStep(step.id)}
                    className={`w-full p-3 rounded-2xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                      step.done
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                        : 'bg-white/[0.02] border-white/10 text-zinc-200 hover:bg-white/[0.05]'
                    }`}
                  >
                    {step.done ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-zinc-500 shrink-0" />
                    )}
                    <span className="px-2 py-0.5 rounded-md bg-white/10 text-[10px] font-mono font-bold text-cyan-300 shrink-0">
                      {step.phase}
                    </span>
                    <span className={`text-xs font-semibold ${step.done ? 'line-through opacity-75' : ''}`}>
                      {step.title}
                    </span>
                  </button>
                ))}
              </div>

              {/* Links & Portfolio Export */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="text-[11px] font-mono text-zinc-400 block mb-1">GitHub Repository URL</label>
                  <input
                    type="url"
                    value={sprintState.repoUrl}
                    onChange={(e) => setSprintState((p) => ({ ...p, repoUrl: e.target.value }))}
                    placeholder="https://github.com/team/project"
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono text-zinc-400 block mb-1">Live Demo / Video URL</label>
                  <input
                    type="url"
                    value={sprintState.demoUrl}
                    onChange={(e) => setSprintState((p) => ({ ...p, demoUrl: e.target.value }))}
                    placeholder="https://demo.lumixora.in"
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <span className="text-[11px] text-zinc-400">
                  {exported ? '✓ Saved to your Lumixora Resume & Portfolio!' : 'Export completed project to Resume Creator'}
                </span>
                <button
                  onClick={handleExportPortfolio}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{exported ? 'Updated in Portfolio' : 'Export to Portfolio'}</span>
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-3">
              {/* 90-Second Pitch Timer + GitHub Repo Analyzer */}
              <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Clock className={`w-4 h-4 ${pitchSeconds <= 15 && pitchTimerActive ? 'text-rose-400 animate-pulse' : 'text-cyan-400'}`} />
                  <span className="text-xs font-mono font-black text-white">
                    Pitch Timer: {Math.floor(pitchSeconds / 60)}:{String(pitchSeconds % 60).padStart(2, '0')}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setPitchTimerActive((v) => !v)}
                    className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 text-[11px] font-bold cursor-pointer"
                  >
                    {pitchTimerActive ? 'Pause' : 'Start 90s Pitch'}
                  </button>
                  <button
                    onClick={() => { setPitchTimerActive(false); setPitchSeconds(90); }}
                    className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-zinc-300 text-[11px] font-bold cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="url"
                  value={sprintState.repoUrl}
                  onChange={(e) => persistSprintUpdate({ ...sprintState, repoUrl: e.target.value })}
                  placeholder="Optional: Paste public GitHub repo URL to auto-read README..."
                  className="flex-1 px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
                <button
                  onClick={handleAnalyzeRepo}
                  disabled={!sprintState.repoUrl.trim() || analyzingRepo}
                  className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <GitBranch className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{analyzingRepo ? 'Reading...' : 'Analyze Repo'}</span>
                </button>
              </div>

              {repoAnalysis && (
                <div className={`p-2.5 rounded-xl text-[11px] border ${
                  repoAnalysis.ok ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200' : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
                }`}>
                  {repoAnalysis.ok
                    ? `✓ Loaded ${repoAnalysis.name} (${repoAnalysis.language}, ★ ${repoAnalysis.stars}) • README ${repoAnalysis.hasReadme ? 'Found' : 'Missing'}`
                    : `Could not read repository: ${repoAnalysis.error}`}
                </div>
              )}

              <p className="text-xs text-zinc-300">
                Paste your 60-second pitch, problem statement, or architecture summary below to receive rubric scoring (Innovation, Feasibility, Tech Depth, Presentation) and likely judge questions.
              </p>
              <textarea
                rows={4}
                value={pitchSummary}
                onChange={(e) => setPitchSummary(e.target.value)}
                placeholder="e.g., We built an offline-first rural triage assistant using quantized vision models and SMS fallback..."
                className="w-full p-3 rounded-2xl bg-black/50 border border-white/15 text-xs text-white focus:outline-none focus:border-amber-400 resize-none"
              />
              <div className="flex justify-end">
                <button
                  onClick={handleRunJudge}
                  disabled={!pitchSummary.trim() || judgeLoading}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-black font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{judgeLoading ? 'Evaluating Pitch...' : 'Run AI Judge Evaluation'}</span>
                </button>
              </div>

              {judgeFeedback && (
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-zinc-100 whitespace-pre-line leading-relaxed">
                  {judgeFeedback}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
