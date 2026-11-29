import React, { useState } from 'react';
import { 
  Compass, Target, BookOpen, Terminal, Trophy, Calendar, 
  GitFork, Shield, Sparkles, Layers, Sliders, ArrowLeft, ArrowRight, Activity
} from 'lucide-react';
import LumixoraCompassMissionControl from '../components/compass/LumixoraCompassMissionControl';
import FoundationverseAcademy from '../components/compass/FoundationverseAcademy';
import SkillGenomeGraph from '../components/compass/SkillGenomeGraph';
import LumixoraInteractiveLabs from '../components/labs/LumixoraInteractiveLabs';

const SUB_PORTALS = [
  { id: 'mission_control', label: 'Mission Control (Today)', icon: Target, desc: 'Daily Missions & Spaced Repetition' },
  { id: 'virtual_labs', label: 'Virtual Labs™ (20+ Branches)', icon: Activity, desc: 'Interactive Workstations & AI Instructor' },
  { id: 'academy', label: 'Foundationverse™ Academy', icon: BookOpen, desc: 'Interactive Code Runner & 3D Memory' },
  { id: 'skill_genome', label: 'Skill Genome™ 2.0', icon: GitFork, desc: '6-Tier Competency & Prerequisite Graph' },
  { id: 'journey_map', label: '4-Year Evolution Roadmap', icon: Compass, desc: 'Semester-by-Semester Milestones' },
  { id: 'buildverse', label: 'Buildverse™ Projects Hub', icon: Terminal, desc: 'Progressive Engineering Blueprints' },
  { id: 'campus_shield', label: 'Campus & Exam Shield', icon: Calendar, desc: 'Academic Subjects & Exam Mode' }
];

export default function LumixoraStudentOsPortal({ user, setActiveTab }) {
  const [activeSubPortal, setActiveSubPortal] = useState('mission_control');

  return (
    <div className="min-h-screen bg-[#05070B] text-slate-100 font-sans pb-16 animate-fade-in">
      {/* ─── Unified Segmented Dock Header ─── */}
      <div className="border-b border-white/10 bg-[#07090E]/90 backdrop-blur-xl sticky top-0 z-40 px-4 sm:px-8 py-3 shadow-2xl">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-cyan-400 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25 shrink-0">
              <Compass className="w-5 h-5 text-white animate-spin-slow" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold text-white tracking-tight">
                  Lumixora Student OS
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  Autonomous Engine
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Live Workspace</span>
                <span className="text-slate-600">/</span>
                <span className="text-indigo-400 font-semibold">{user?.department || user?.branch || 'Computer Science & Engineering'}</span>
              </div>
            </div>
          </div>

          {/* Quick Sub-Portal Mode Pills */}
          <div className="flex items-center gap-1 overflow-x-auto p-1 rounded-xl bg-black/40 border border-white/5 scrollbar-none">
            {SUB_PORTALS.map(sub => {
              const Icon = sub.icon;
              const isActive = activeSubPortal === sub.id;
              return (
                <button
                  key={sub.id}
                  onClick={() => setActiveSubPortal(sub.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/30 border border-indigo-400/30'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                  title={sub.desc}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{sub.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ─── Active Sub-Portal Workspace Container ─── */}
      <div className="pt-2">
        {activeSubPortal === 'mission_control' && (
          <LumixoraCompassMissionControl user={user} setActiveTab={setActiveTab} />
        )}

        {activeSubPortal === 'virtual_labs' && (
          <LumixoraInteractiveLabs user={user} />
        )}

        {activeSubPortal === 'academy' && (
          <FoundationverseAcademy user={user} setActiveTab={setActiveTab} />
        )}

        {activeSubPortal === 'skill_genome' && (
          <SkillGenomeGraph setActiveTab={setActiveTab} />
        )}

        {activeSubPortal === 'journey_map' && (
          <div className="max-w-7xl mx-auto p-4 sm:p-8">
            <LumixoraCompassMissionControl user={user} setActiveTab={setActiveTab} />
          </div>
        )}

        {activeSubPortal === 'buildverse' && (
          <div className="max-w-7xl mx-auto p-4 sm:p-8">
            <LumixoraCompassMissionControl user={user} setActiveTab={setActiveTab} />
          </div>
        )}

        {activeSubPortal === 'campus_shield' && (
          <div className="max-w-7xl mx-auto p-4 sm:p-8">
            <LumixoraCompassMissionControl user={user} setActiveTab={setActiveTab} />
          </div>
        )}
      </div>
    </div>
  );
}
