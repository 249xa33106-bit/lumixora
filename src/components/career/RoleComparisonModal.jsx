import React, { useState } from 'react';
import { X, Scale, ArrowRight, Check, DollarSign, Flame, Building2 } from 'lucide-react';
import { ROADMAPS } from '../../data/roadmapsData';
import { CAREER_MARKET_INTEL } from '../../data/careerMarketIntel';

export default function RoleComparisonModal({ isOpen, onClose, onSelectRoadmap }) {
  const [roleA, setRoleA] = useState('it-placements');
  const [roleB, setRoleB] = useState('ai-ml');

  if (!isOpen) return null;

  const rA = ROADMAPS.find(r => r.id === roleA) || ROADMAPS[0];
  const rB = ROADMAPS.find(r => r.id === roleB) || ROADMAPS[1];
  const intelA = CAREER_MARKET_INTEL[roleA] || CAREER_MARKET_INTEL['it-placements'];
  const intelB = CAREER_MARKET_INTEL[roleB] || CAREER_MARKET_INTEL['it-placements'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-cyan-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto no-scrollbar">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-gray-300 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="space-y-1 pr-8">
          <span className="px-3 py-1 rounded-full text-[10px] font-black bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 uppercase tracking-wider inline-flex items-center gap-1.5">
            <Scale className="w-3.5 h-3.5" /> Career Role Matchup
          </span>
          <h3 className="text-xl font-black text-white">Compare High-Demand Tech Career Tracks</h3>
          <p className="text-xs text-gray-400">
            Compare compensation bands, hiring velocity, core skill distributions, and daily milestones side-by-side.
          </p>
        </div>

        {/* Role Selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-300 mb-1.5">Track A</label>
            <select
              value={roleA}
              onChange={(e) => setRoleA(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
            >
              {ROADMAPS.map(r => (
                <option key={r.id} value={r.id} className="bg-slate-900">{r.title}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-300 mb-1.5">Track B</label>
            <select
              value={roleB}
              onChange={(e) => setRoleB(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
            >
              {ROADMAPS.map(r => (
                <option key={r.id} value={r.id} className="bg-slate-900">{r.title}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Side-by-Side Comparison Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {/* Card A */}
          <div className="p-5 rounded-2xl bg-white/[0.03] border border-cyan-500/30 space-y-4">
            <div className="flex items-center gap-3">
              <span className={`p-2.5 rounded-xl bg-white/5 ${rA.color}`}>
                <rA.icon className="w-5 h-5" />
              </span>
              <div>
                <h4 className="text-base font-black text-white">{rA.title}</h4>
                <span className="text-[10px] text-gray-400">30-Day Accelerated Track</span>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1.5 border-b border-white/5">
                <span className="text-gray-400">Fresher CTC (India):</span>
                <span className="font-bold text-emerald-400">{intelA.fresherCTC}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-white/5">
                <span className="text-gray-400">Mid-Level / SDE-2:</span>
                <span className="font-bold text-cyan-400">{intelA.midCTC}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-white/5">
                <span className="text-gray-400">Global Remote / US:</span>
                <span className="font-bold text-amber-400">{intelA.globalUSD}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-white/5">
                <span className="text-gray-400">Hiring Velocity:</span>
                <span className="font-bold text-rose-400">{intelA.hiringVelocity}/100 🔥</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-gray-400">Top Recruiters:</span>
              <p className="text-xs text-gray-200">{intelA.topCompanies.join(', ')}</p>
            </div>

            <button
              type="button"
              onClick={() => {
                onSelectRoadmap(rA.id);
                onClose();
              }}
              className="w-full py-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 text-xs font-bold transition-all cursor-pointer"
            >
              Select & Launch {rA.title} ➔
            </button>
          </div>

          {/* Card B */}
          <div className="p-5 rounded-2xl bg-white/[0.03] border border-purple-500/30 space-y-4">
            <div className="flex items-center gap-3">
              <span className={`p-2.5 rounded-xl bg-white/5 ${rB.color}`}>
                <rB.icon className="w-5 h-5" />
              </span>
              <div>
                <h4 className="text-base font-black text-white">{rB.title}</h4>
                <span className="text-[10px] text-gray-400">30-Day Accelerated Track</span>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1.5 border-b border-white/5">
                <span className="text-gray-400">Fresher CTC (India):</span>
                <span className="font-bold text-emerald-400">{intelB.fresherCTC}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-white/5">
                <span className="text-gray-400">Mid-Level / SDE-2:</span>
                <span className="font-bold text-cyan-400">{intelB.midCTC}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-white/5">
                <span className="text-gray-400">Global Remote / US:</span>
                <span className="font-bold text-amber-400">{intelB.globalUSD}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-white/5">
                <span className="text-gray-400">Hiring Velocity:</span>
                <span className="font-bold text-rose-400">{intelB.hiringVelocity}/100 🔥</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-gray-400">Top Recruiters:</span>
              <p className="text-xs text-gray-200">{intelB.topCompanies.join(', ')}</p>
            </div>

            <button
              type="button"
              onClick={() => {
                onSelectRoadmap(rB.id);
                onClose();
              }}
              className="w-full py-2.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/40 text-purple-300 text-xs font-bold transition-all cursor-pointer"
            >
              Select & Launch {rB.title} ➔
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
