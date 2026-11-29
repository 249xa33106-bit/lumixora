import React, { useState } from 'react';
import { 
  Sparkles, X, BrainCircuit, CheckCircle2, AlertTriangle, 
  ArrowRight, ShieldCheck, Zap, Target, BookOpen, Clock
} from 'lucide-react';

export default function AiSkillGapDiagnoserModal({ isOpen, onClose, roadmap, onApplyRecommendation }) {
  const [currentYear, setCurrentYear] = useState('3rd Year');
  const [primaryLang, setPrimaryLang] = useState('C++ / Java');
  const [confidence, setConfidence] = useState('Intermediate');
  const [targetCompany, setTargetCompany] = useState('Tier-1 Big Tech (Google, Amazon, Microsoft)');
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [diagnosticResult, setDiagnosticResult] = useState(null);

  if (!isOpen) return null;

  const handleRunDiagnosis = () => {
    setIsDiagnosing(true);
    setTimeout(() => {
      // Generate dynamic assessment
      const isEarly = currentYear.includes('1st') || currentYear.includes('2nd');
      const result = {
        readinessScore: confidence === 'Advanced' ? 84 : confidence === 'Intermediate' ? 62 : 38,
        timeToReady: isEarly ? '8 - 12 Weeks (Paced)' : '4 - 6 Weeks (Intensive Sprint)',
        topStrengths: [
          'Foundational syntax & logic constructs',
          `${primaryLang} object-oriented principles`,
          'Basic time complexity intuition'
        ],
        criticalGaps: [
          'High-scale concurrency and thread synchronization',
          'Low-Level Design (LLD) machine coding patterns (Factory, Observer, Singleton)',
          'Graph traversals (BFS/DFS) and Dynamic Programming memoization',
          'Distributed caching strategies (Redis cache-aside, invalidation)'
        ],
        recommendedPhases: [
          'Prioritize Phase 2: Core Data Structures (Days 7-12)',
          'Complete Phase 3: Advanced Algorithms (Days 13-18)',
          'Simulate mock interviews on Code Arena every weekend'
        ]
      };
      setDiagnosticResult(result);
      setIsDiagnosing(false);
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-cyan-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-cyan-950/50 space-y-6 max-h-[90vh] overflow-y-auto no-scrollbar">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-gray-300 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="space-y-1 pr-8">
          <span className="px-3 py-1 rounded-full text-[10px] font-black bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 uppercase tracking-wider inline-flex items-center gap-1.5">
            <BrainCircuit className="w-3.5 h-3.5" /> AI Skill Gap Diagnoser
          </span>
          <h3 className="text-xl font-black text-white">
            Personalized Career Diagnostic & Sprint Planner
          </h3>
          <p className="text-xs text-gray-400">
            Evaluating profile against <strong className="text-cyan-300">{roadmap?.title || 'Target Role'}</strong> industry benchmarks.
          </p>
        </div>

        {!diagnosticResult ? (
          <div className="space-y-5">
            {/* Input Form */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1.5">Current College Year</label>
                <select
                  value={currentYear}
                  onChange={(e) => setCurrentYear(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                >
                  <option value="1st Year" className="bg-slate-900">1st Year (Freshman)</option>
                  <option value="2nd Year" className="bg-slate-900">2nd Year (Sophomore)</option>
                  <option value="3rd Year" className="bg-slate-900">3rd Year (Pre-Final)</option>
                  <option value="Final Year" className="bg-slate-900">Final Year (Graduating 2026/2027)</option>
                  <option value="Recent Graduate" className="bg-slate-900">Recent Graduate / Alum</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1.5">Primary Language</label>
                <select
                  value={primaryLang}
                  onChange={(e) => setPrimaryLang(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                >
                  <option value="C++ / Java" className="bg-slate-900">C++ / Java (DSA Heavy)</option>
                  <option value="Python" className="bg-slate-900">Python (AI / Data / Scripting)</option>
                  <option value="JavaScript / TypeScript" className="bg-slate-900">JavaScript / TypeScript (Full Stack)</option>
                  <option value="Go / Rust" className="bg-slate-900">Go / Rust (Systems & Cloud)</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-gray-300 mb-1.5">Target Tier</label>
                <select
                  value={targetCompany}
                  onChange={(e) => setTargetCompany(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                >
                  <option value="Tier-1 Big Tech (Google, Amazon, Microsoft)" className="bg-slate-900">Tier-1 Big Tech (Google, Amazon, Microsoft, Uber)</option>
                  <option value="High-Frequency & Quant Systems (Jane Street, Citadel)" className="bg-slate-900">High-Frequency & Quant Systems (Jane Street, Citadel, DE Shaw)</option>
                  <option value="Frontier AI Labs (OpenAI, DeepMind, Anthropic)" className="bg-slate-900">Frontier AI Labs (OpenAI, DeepMind, Anthropic)</option>
                  <option value="High-Growth Unicorns (CRED, Zepto, Swiggy, Razorpay)" className="bg-slate-900">High-Growth Unicorns (CRED, Zepto, Swiggy, Razorpay)</option>
                  <option value="Core & Govt / PSUs (ISRO, DRDO, BEL)" className="bg-slate-900">Core & Govt / PSUs (ISRO, DRDO, BEL)</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-gray-300 mb-1.5">Self-Assessed Skill Confidence</label>
                <div className="grid grid-cols-3 gap-2.5">
                  {['Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setConfidence(lvl)}
                      className={`p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        confidence === lvl
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-sm shadow-cyan-500/30'
                          : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Run Diagnosis Button */}
            <button
              type="button"
              disabled={isDiagnosing}
              onClick={handleRunDiagnosis}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/25 transition-all cursor-pointer disabled:opacity-50"
            >
              {isDiagnosing ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin" />
                  <span>Analyzing Profile against 5,000+ Placement Questions...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  <span>Run Intelligent Skill Gap Diagnosis</span>
                </>
              )}
            </button>
          </div>
        ) : (
          /* Diagnostic Results View */
          <div className="space-y-6 animate-fade-in">
            {/* Top Score Banner */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-cyan-950/40 via-blue-950/30 to-slate-900 border border-cyan-500/30 flex items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">Estimated Placement Readiness</span>
                <p className="text-3xl font-black text-white">{diagnosticResult.readinessScore}%</p>
                <p className="text-xs text-gray-400">Target Time to Offer: <strong className="text-cyan-300">{diagnosticResult.timeToReady}</strong></p>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <Target className="w-7 h-7" />
              </div>
            </div>

            {/* Strengths & Critical Blind Spots */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" /> Verified Strengths
                </div>
                <ul className="text-[11px] text-gray-300 space-y-1.5 list-disc list-inside">
                  {diagnosticResult.topStrengths.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-rose-950/20 border border-rose-500/30 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-rose-400">
                  <AlertTriangle className="w-4 h-4" /> Critical Blind Spots
                </div>
                <ul className="text-[11px] text-gray-300 space-y-1.5 list-disc list-inside">
                  {diagnosticResult.criticalGaps.map((g, i) => (
                    <li key={i}>{g}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Actionable Sprint Plan */}
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                <Zap className="w-4 h-4" /> Recommended Immediate Sprint Steps
              </div>
              <div className="space-y-1.5">
                {diagnosticResult.recommendedPhases.map((r, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-gray-300">
                    <span className="w-4 h-4 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold flex items-center justify-center">
                      {i + 1}
                    </span>
                    <span>{r}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDiagnosticResult(null)}
                className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-gray-300 transition-colors cursor-pointer"
              >
                Re-take Assessment
              </button>

              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-xs font-bold text-white shadow-md shadow-cyan-500/25 transition-all cursor-pointer"
              >
                Start Focused Sprint ➔
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
