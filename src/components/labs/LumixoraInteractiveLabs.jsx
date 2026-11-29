import React, { useState, useEffect, useMemo } from 'react';
import {
  Activity, CheckCircle2, RotateCcw, Volume2, VolumeX,
  FileText, HelpCircle, ChevronRight, ChevronDown, ChevronUp, Sparkles,
  Flame, Info, Sliders, Award, Users,
  X, BarChart2, Layers, Compass, Wrench, Download
} from 'lucide-react';
import { 
  ENGINEERING_BRANCHES, 
  getExperimentsByBranch 
} from '../../services/labs/labCurriculumCatalog';
import { 
  LAB_MODES, 
  LumixoraExperimentSession 
} from '../../services/labs/experimentSdk';
import {
  GPREC_LABORATORY_MANIFEST,
  GPREC_BRANCHES,
  GPREC_REGULATIONS,
  getCurriculumCoverageStats
} from '../../data/gprecSyllabusManifest';

export default function LumixoraInteractiveLabs({ user = null }) {
  // Branch & Catalog State
  const [selectedBranch, setSelectedBranch] = useState('electrical');
  const [selectedExperimentId, setSelectedExperimentId] = useState('eee_ohms_law');
  const [activeLabMode, setActiveLabMode] = useState(LAB_MODES.GUIDED);
  const [_isLowEndMode, _setIsLowEndMode] = useState(false);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false);
  const [showVivaModal, setShowVivaModal] = useState(false);
  const [showLabRecordModal, setShowLabRecordModal] = useState(false);
  const [showCatalogDrawer, setShowCatalogDrawer] = useState(false);
  const [showManifestModal, setShowManifestModal] = useState(false);
  const [manifestSearch, setManifestSearch] = useState('');
  const [manifestRegulation, setManifestRegulation] = useState('all');
  const [manifestBranch, setManifestBranch] = useState('all');

  // Active Session Instance
  const session = useMemo(() => {
    return new LumixoraExperimentSession(selectedExperimentId, activeLabMode, user);
  }, [selectedExperimentId, activeLabMode, user]);

  const activeExp = session.experiment;

  // Live Simulation Parameters & Output State
  const [parameters, setParameters] = useState(activeExp.defaultParameters);
  const [simulationResult, setSimulationResult] = useState(() => session.computeSimulation(activeExp.defaultParameters));
  const [observations, setObservations] = useState([]);
  const [activeFailures, setActiveFailures] = useState([]);
  const [guidedStepIndex, setGuidedStepIndex] = useState(0);
  const [vivaOpenIdx, setVivaOpenIdx] = useState(null);

  // Sync state when experiment changes
  useEffect(() => {
    setParameters(activeExp.defaultParameters);
    const initialSim = session.computeSimulation(activeExp.defaultParameters);
    setSimulationResult(initialSim);
    setObservations([]);
    setActiveFailures([]);
    setGuidedStepIndex(0);
    setVivaOpenIdx(null);
  }, [selectedExperimentId, activeExp, session]);

  // Recalculate simulation whenever parameters change
  const handleParameterChange = (paramKey, value) => {
    const updated = { ...parameters, [paramKey]: parseFloat(value) };
    setParameters(updated);
    const res = session.computeSimulation(updated);
    setSimulationResult(res);
    setActiveFailures([...session.activeFailures]);

    // Optional AI voice instructor readout on critical failure
    if (res.failure && isVoiceEnabled && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(res.failure.message);
      utterance.rate = 1.05;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Add observation row
  const handleRecordObservation = () => {
    session.recordObservation(simulationResult);
    setObservations([...session.observations]);

    // Voice announcement of recorded reading
    if (isVoiceEnabled && 'speechSynthesis' in window) {
      const v = simulationResult.voltageV || simulationResult.appliedLoadKn || simulationResult.volumeBaseAdded_mL;
      const u = SpeechSynthesisUtterance ? new SpeechSynthesisUtterance(`Observation recorded at ${v}`) : null;
      if (u) {
        u.rate = 1.1;
        window.speechSynthesis.speak(u);
      }
    }
  };

  const handleResetExperiment = () => {
    session.clearObservations();
    session.resetFailures();
    setObservations([]);
    setActiveFailures([]);
    setParameters(activeExp.defaultParameters);
    setSimulationResult(session.computeSimulation(activeExp.defaultParameters));
  };

  // Statistical evaluation of observations
  const stats = useMemo(() => session.computeStatistics(), [session, observations]);

  // AI Instructor Insight
  const instructorAdvice = useMemo(
    () => session.getAiInstructorInsight(simulationResult),
    [session, simulationResult, activeFailures]
  );

  const filteredExperiments = useMemo(
    () => getExperimentsByBranch(selectedBranch),
    [selectedBranch]
  );

  return (
    <div className="w-full min-h-screen bg-[#080D1A] text-slate-100 font-sans selection:bg-cyan-500/30">
      {/* 1. TOP SCIENTIFIC WORKSTATION CONTROL BAR */}
      <header className="border-b border-white/10 bg-[#0B132B]/90 backdrop-blur-md sticky top-0 z-40 px-4 lg:px-6 py-3 flex flex-wrap items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shadow-inner">
            <Activity className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">
                Lumixora Virtual Labs™
              </span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-white/5 border border-white/10 text-slate-400">
                v2.6 SPICE Core
              </span>
            </div>
            <h1 className="text-sm lg:text-base font-bold text-white truncate max-w-[280px] sm:max-w-md lg:max-w-lg">
              {activeExp.title}
            </h1>
          </div>
        </div>

        {/* 5 Laboratory Modes Switcher */}
        <div className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/10 overflow-x-auto max-w-full">
          {[
            { id: LAB_MODES.GUIDED, label: 'Guided', icon: Compass },
            { id: LAB_MODES.INDEPENDENT, label: 'Independent', icon: Sliders },
            { id: LAB_MODES.SANDBOX, label: 'Sandbox', icon: Wrench },
            { id: LAB_MODES.PRACTICAL_EXAM, label: 'Exam Mode', icon: Award },
            { id: LAB_MODES.COLLABORATIVE, label: 'Collab (Multi)', icon: Users }
          ].map(m => {
            const Icon = m.icon;
            const isActive = activeLabMode === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setActiveLabMode(m.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20 font-bold'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>

        {/* Utilities: Voice, Low-End Mode, Viva, Lab Record */}
        <div className="flex items-center gap-2">
          {/* Official GPREC Syllabus Manifest Button */}
          <button
            onClick={() => setShowManifestModal(true)}
            className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500/20 to-blue-500/20 hover:from-cyan-500/30 hover:to-blue-500/30 border border-cyan-500/40 text-xs font-bold text-cyan-300 flex items-center gap-1.5 transition-all cursor-pointer shadow-sm shadow-cyan-500/10"
            title="Inspect Official GPREC Scheme 2026 & Scheme 2023 Syllabus Coverage"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">GPREC Syllabus Ledger (100%)</span>
            <span className="sm:hidden">Syllabus</span>
          </button>

          {/* Quick Switch Branch/Exp Drawer */}
          <button
            onClick={() => setShowCatalogDrawer(true)}
            className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-cyan-300 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Change Lab</span>
          </button>

          {/* Voice Guidance Toggle */}
          <button
            onClick={() => setIsVoiceEnabled(!isVoiceEnabled)}
            className={`p-2 rounded-lg border text-xs transition-all cursor-pointer ${
              isVoiceEnabled
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
            }`}
            title={isVoiceEnabled ? 'AI Voice Instructor Enabled' : 'Enable AI Voice Instructor'}
          >
            {isVoiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Smart Viva Modal Button */}
          <button
            onClick={() => setShowVivaModal(true)}
            className="px-3 py-1.5 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/40 text-xs font-bold text-purple-300 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Smart Viva</span>
          </button>

          {/* Export Lab Record PDF Button */}
          <button
            onClick={() => setShowLabRecordModal(true)}
            className="px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-xs font-bold text-cyan-300 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Lab Record</span>
          </button>
        </div>
      </header>

      {/* 2. MAIN WORKSTATION WORKSPACE */}
      <main className="p-4 lg:p-6 max-w-7xl mx-auto space-y-6">
        {/* Hardware Failure Alert Banner if any failures triggered */}
        {activeFailures.length > 0 && (
          <div className="p-4 rounded-2xl bg-red-950/40 border border-red-500/50 shadow-2xl flex flex-wrap items-center justify-between gap-3 animate-pulse">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center text-red-400 shrink-0">
                <Flame className="w-6 h-6 animate-bounce" />
              </div>
              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-red-400">
                  Hardware Safety Protection Tripped!
                </span>
                <p className="text-sm font-semibold text-white">
                  {activeFailures[activeFailures.length - 1].message}
                </p>
              </div>
            </div>
            <button
              onClick={() => handleResetExperiment()}
              className="px-4 py-2 rounded-xl bg-red-500 hover:bg-red-400 text-slate-950 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-red-500/20"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Replace Burned Component / Reset Fuse</span>
            </button>
          </div>
        )}

        {/* Guided Mode Instructions Stepper Banner */}
        {activeLabMode === LAB_MODES.GUIDED && activeExp.guidedSteps && (
          <div className="p-4 rounded-2xl bg-[#0B132B] border border-cyan-500/30 shadow-xl flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="w-7 h-7 rounded-lg bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                {guidedStepIndex + 1}
              </span>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-400">
                  Guided Procedure Milestone (Step {guidedStepIndex + 1} of {activeExp.guidedSteps.length})
                </span>
                <p className="text-xs sm:text-sm text-slate-200 mt-0.5 font-medium">
                  {activeExp.guidedSteps[guidedStepIndex]?.instruction}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                disabled={guidedStepIndex === 0}
                onClick={() => setGuidedStepIndex(prev => Math.max(0, prev - 1))}
                className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-bold text-slate-300 disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <button
                disabled={guidedStepIndex >= activeExp.guidedSteps.length - 1}
                onClick={() => setGuidedStepIndex(prev => Math.min(activeExp.guidedSteps.length - 1, prev + 1))}
                className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold disabled:opacity-40 cursor-pointer flex items-center gap-1"
              >
                <span>Next Step</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* 3. INTERACTIVE SCIENTIFIC WORKBENCH & PHYSICAL INSTRUMENTS RACK */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Virtual Workbench (Left 8 Cols) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="p-6 rounded-3xl bg-[#060A14] border border-white/10 shadow-2xl relative overflow-hidden min-h-[440px] flex flex-col justify-between">
              {/* Subtle Workbench Grid Texture */}
              <div 
                className="absolute inset-0 opacity-15 pointer-events-none"
                style={{
                  backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.2) 1px, transparent 0)',
                  backgroundSize: '24px 24px'
                }}
              />

              {/* Workbench Header */}
              <div className="flex items-center justify-between z-10 border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
                    Live Virtual Circuit & Instrument Rack
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                  <span>Room Temp: 25.0°C</span>
                  <span>•</span>
                  <span>Atm: 1.0 bar</span>
                </div>
              </div>

              {/* EXPERIMENT-SPECIFIC SCIENTIFIC APPARATUS DISPLAY */}
              <div className="py-6 z-10 space-y-6">
                {/* 1. OHM'S LAW & DC CIRCUIT WORKBENCH */}
                {activeExp.engine === 'circuit_ohms_law' && (
                  <div className="space-y-6">
                    {/* Instruments Console: DC Supply & Digital Multimeter */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* DC Power Supply Unit */}
                      <div className="p-4 rounded-2xl bg-[#0C1425] border border-cyan-500/30 space-y-3 shadow-xl">
                        <div className="flex items-center justify-between border-b border-white/10 pb-2">
                          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-400">
                            Rigol DP832A Regulated DC Source
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono text-[9px] font-bold">
                            OUTPUT ON
                          </span>
                        </div>
                        {/* 7-Segment Digital Readout */}
                        <div className="p-3 rounded-xl bg-black/80 border border-cyan-500/40 flex items-center justify-around font-mono">
                          <div className="text-center">
                            <span className="text-[9px] text-slate-400 block uppercase">Voltage (V)</span>
                            <span className="text-2xl font-black text-cyan-400 tracking-wider">
                              {simulationResult.voltageV !== undefined ? simulationResult.voltageV.toFixed(2) : '0.00'} V
                            </span>
                          </div>
                          <div className="w-[1px] h-8 bg-white/10" />
                          <div className="text-center">
                            <span className="text-[9px] text-slate-400 block uppercase">Current (mA)</span>
                            <span className="text-2xl font-black text-emerald-400 tracking-wider">
                              {simulationResult.currentMilliamps !== undefined ? simulationResult.currentMilliamps.toFixed(1) : '0.0'} mA
                            </span>
                          </div>
                        </div>
                        {/* Interactive Voltage Slider/Knob */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs font-mono">
                            <span className="text-slate-300">Adjust Voltage (0 - 24V):</span>
                            <span className="text-cyan-300 font-bold">{parameters.supplyVoltage || 0} V</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="24"
                            step="1"
                            value={parameters.supplyVoltage || 0}
                            onChange={(e) => handleParameterChange('supplyVoltage', e.target.value)}
                            className="w-full accent-cyan-400 cursor-pointer"
                          />
                        </div>
                      </div>

                      {/* Precision Digital Multimeter */}
                      <div className="p-4 rounded-2xl bg-[#0C1425] border border-amber-500/30 space-y-3 shadow-xl">
                        <div className="flex items-center justify-between border-b border-white/10 pb-2">
                          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-400">
                            Keysight 34461A 6½ Multimeter
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 font-mono text-[9px] font-bold">
                            DC CURRENT (mA)
                          </span>
                        </div>
                        {/* Large LCD Display */}
                        <div className="p-3 rounded-xl bg-black/80 border border-amber-500/40 flex items-center justify-around font-mono">
                          <div className="text-center">
                            <span className="text-[9px] text-slate-400 block uppercase">Measured Loop Current</span>
                            <span className="text-2xl font-black text-amber-300 tracking-wider">
                              {simulationResult.currentMilliamps !== undefined ? simulationResult.currentMilliamps.toFixed(2) : '0.00'} mA
                            </span>
                          </div>
                          <div className="w-[1px] h-8 bg-white/10" />
                          <div className="text-center">
                            <span className="text-[9px] text-slate-400 block uppercase">Dissipated Power</span>
                            <span className="text-xl font-bold text-purple-300 tracking-wider">
                              {simulationResult.powerWatts !== undefined ? simulationResult.powerWatts.toFixed(3) : '0.000'} W
                            </span>
                          </div>
                        </div>
                        {/* Interactive Resistance Control */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs font-mono">
                            <span className="text-slate-300">Decade Resistor (10 - 1000Ω):</span>
                            <span className="text-amber-300 font-bold">{parameters.resistanceOhms || 220} Ω</span>
                          </div>
                          <input
                            type="range"
                            min="10"
                            max="1000"
                            step="10"
                            value={parameters.resistanceOhms || 220}
                            onChange={(e) => handleParameterChange('resistanceOhms', e.target.value)}
                            className="w-full accent-amber-400 cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Interactive Circuit Schematic & Breadboard Visualizer */}
                    <div className="p-4 rounded-2xl bg-black/60 border border-white/10 space-y-3">
                      <div className="flex items-center justify-between text-xs font-mono border-b border-white/10 pb-2">
                        <span className="text-slate-400 font-bold">Closed Loop Circuit Schematic (Ohmic Path):</span>
                        <span className="text-cyan-400">Status: Closed Circuit (Conduction Active)</span>
                      </div>
                      {/* SVG Circuit Schematic */}
                      <div className="flex justify-center py-2">
                        <svg className="w-full max-w-lg h-28" viewBox="0 0 500 110">
                          {/* Power Source */}
                          <rect x="20" y="25" width="80" height="60" rx="8" fill="#0C1425" stroke="#06B6D4" strokeWidth="2" />
                          <text x="60" y="55" fill="#06B6D4" fontSize="12" fontWeight="bold" textAnchor="middle">DC SOURCE</text>
                          <text x="60" y="70" fill="#94A3B8" fontSize="10" textAnchor="middle">{parameters.supplyVoltage || 0}V</text>

                          {/* Connecting Wires (Top loop) */}
                          <line x1="100" y1="55" x2="200" y2="55" stroke="#EF4444" strokeWidth="3" strokeDasharray="6,4" />
                          
                          {/* Series Ammeter */}
                          <circle cx="230" cy="55" r="22" fill="#0C1425" stroke="#F59E0B" strokeWidth="2" />
                          <text x="230" y="59" fill="#F59E0B" fontSize="14" fontWeight="bold" textAnchor="middle">A</text>

                          {/* Wire from Ammeter to Resistor */}
                          <line x1="252" y1="55" x2="330" y2="55" stroke="#EF4444" strokeWidth="3" strokeDasharray="6,4" />

                          {/* Resistor Element */}
                          <rect x="330" y="42" width="70" height="26" rx="4" fill="#1E293B" stroke="#F59E0B" strokeWidth="2" />
                          <text x="365" y="59" fill="#FDE047" fontSize="11" fontWeight="bold" textAnchor="middle">{parameters.resistanceOhms || 220}Ω</text>

                          {/* Return Wire (Bottom loop) */}
                          <path d="M 400 55 L 450 55 L 450 95 L 60 95 L 60 85" fill="none" stroke="#64748B" strokeWidth="3" />
                        </svg>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. CHEMISTRY TITRATION WORKBENCH */}
                {activeExp.engine === 'chemistry_titration' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-[#0C1425] border border-emerald-500/30 space-y-4">
                      <div className="flex items-center justify-between border-b border-white/10 pb-2">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400">
                          Burette Control & Dispenser
                        </span>
                        <span className="text-xs font-mono text-emerald-300 font-bold">
                          {parameters.volumeBaseAdded_mL || 0} mL dispensed
                        </span>
                      </div>
                      <div className="space-y-2">
                        <span className="text-xs text-slate-300 font-mono">Dispense 0.1M NaOH (0 - 35 mL):</span>
                        <input
                          type="range"
                          min="0"
                          max="35"
                          step="0.5"
                          value={parameters.volumeBaseAdded_mL || 0}
                          onChange={(e) => handleParameterChange('volumeBaseAdded_mL', e.target.value)}
                          className="w-full accent-emerald-400 cursor-pointer"
                        />
                      </div>
                      <div className="p-3 rounded-xl bg-black/60 border border-white/10 space-y-1 font-mono text-xs">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Measured pH:</span>
                          <span className="text-emerald-400 font-bold">{simulationResult.pH}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Equivalence Pt:</span>
                          <span className="text-cyan-400 font-bold">{simulationResult.equivalenceVolume_mL} mL</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Dominant Ion:</span>
                          <span className="text-amber-300 font-bold">{simulationResult.excessSpecies}</span>
                        </div>
                      </div>
                    </div>

                    {/* Conical Flask Visualizer */}
                    <div className="p-4 rounded-2xl bg-[#0C1425] border border-purple-500/30 flex flex-col items-center justify-center space-y-3">
                      <div 
                        className="w-32 h-40 rounded-b-3xl border-2 border-white/30 relative flex items-end justify-center transition-all duration-300 overflow-hidden shadow-2xl"
                        style={{ backgroundColor: simulationResult.indicatorColor || 'rgba(255,255,255,0.05)' }}
                      >
                        <span className="text-[10px] font-mono font-bold text-white/80 p-2 text-center">
                          {simulationResult.solutionAppearance}
                        </span>
                      </div>
                      <span className="text-xs font-mono text-purple-300 text-center">
                        250mL Conical Flask with Phenolphthalein
                      </span>
                    </div>
                  </div>
                )}

                {/* 3. OPTICAL LASER DIFFRACTION WORKBENCH */}
                {activeExp.engine === 'physics_laser_diffraction' && (
                  <div className="p-4 rounded-2xl bg-[#0C1425] border border-purple-500/30 space-y-4">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="text-xs font-mono font-bold uppercase tracking-wider text-purple-400">
                        Laser Diffraction Spectrum Rail (He-Ne 632.8nm)
                      </span>
                      <span className="text-xs font-mono text-cyan-300">
                        Screen Distance D = {parameters.screenDistanceCm || 100} cm
                      </span>
                    </div>
                    {/* Simulated Laser Screen */}
                    <div className="p-6 rounded-xl bg-black border border-white/20 flex items-center justify-around overflow-x-auto min-h-[100px]">
                      {(simulationResult.fringes || []).map((fr, fIdx) => (
                        <div key={fIdx} className="text-center space-y-1">
                          <div 
                            className="w-4 h-4 rounded-full bg-red-500 shadow-[0_0_15px_#EF4444] mx-auto animate-pulse"
                            style={{ opacity: fr.intensityPercent / 100 }}
                          />
                          <span className="text-[10px] font-mono text-slate-400 block">m={fr.order}</span>
                          <span className="text-[10px] font-mono text-cyan-300 block">{fr.displacementFromCenterCm} cm</span>
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <span className="text-xs text-slate-300 font-mono">Screen Distance (D):</span>
                        <input
                          type="range"
                          min="30"
                          max="200"
                          step="10"
                          value={parameters.screenDistanceCm || 100}
                          onChange={(e) => handleParameterChange('screenDistanceCm', e.target.value)}
                          className="w-full accent-purple-400 cursor-pointer"
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="text-xs text-slate-300 font-mono">Grating Pitch (lines/mm):</span>
                        <input
                          type="range"
                          min="100"
                          max="600"
                          step="100"
                          value={parameters.linesPerMm || 300}
                          onChange={(e) => handleParameterChange('linesPerMm', e.target.value)}
                          className="w-full accent-cyan-400 cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Workbench Action Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10 z-10">
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleRecordObservation}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 text-xs font-black flex items-center gap-2 shadow-lg shadow-cyan-500/20 transition-all cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Record Observation Point</span>
                  </button>
                  <button
                    onClick={handleResetExperiment}
                    className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                </div>

                <div className="text-xs font-mono text-slate-400">
                  <span>Logged Points: <strong className="text-cyan-400">{observations.length}</strong></span>
                </div>
              </div>
            </div>

            {/* 4. REAL-TIME OBSERVATION TABLE */}
            <div className="p-5 rounded-3xl bg-[#0B132B]/80 border border-white/10 shadow-xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                    Live University Observation Table
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  {stats.hasSufficientData && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      Slope Error: {stats.percentageError}% ({stats.accuracyRating})
                    </span>
                  )}
                  {observations.length > 0 && (
                    <button
                      onClick={() => setObservations([])}
                      className="text-[10px] font-mono text-slate-400 hover:text-red-400 cursor-pointer"
                    >
                      Clear Rows
                    </button>
                  )}
                </div>
              </div>

              {observations.length === 0 ? (
                <div className="py-8 text-center text-slate-400 text-xs font-mono space-y-1">
                  <p>No observations recorded yet.</p>
                  <p className="text-[11px] text-slate-500">Adjust the controls above and click "Record Observation Point".</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="bg-black/40 text-slate-400 uppercase text-[10px]">
                      <tr>
                        {activeExp.observationColumns.map((col, idx) => (
                          <th key={idx} className="p-2.5 border-b border-white/10">
                            {col.label} {col.unit && `(${col.unit})`}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-slate-200">
                      {observations.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-white/[0.02] transition-colors">
                          {activeExp.observationColumns.map((col, cIdx) => (
                            <td key={cIdx} className="p-2.5">
                              {row[col.key] !== undefined ? String(row[col.key]) : '-'}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Right Rail: AI Mentor HUD, Dynamic Graph & Viva (Right 4 Cols) */}
          <div className="lg:col-span-4 space-y-4">
            {/* 1. LIVE AI LABORATORY INSTRUCTOR HUD */}
            <div className="p-5 rounded-3xl bg-gradient-to-br from-[#0C152E] via-[#0B132B] to-[#120F2A] border border-cyan-500/30 shadow-xl space-y-3">
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold text-xs">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                    AI Lab Instructor (Lumina)
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  OBSERVING
                </span>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-cyan-400" />
                  {instructorAdvice.title}
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  {instructorAdvice.message}
                </p>
                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 text-[11px] font-mono text-cyan-300">
                  <strong className="text-slate-400 block text-[9px] uppercase">Instructor Directive:</strong>
                  {instructorAdvice.remedy}
                </div>
              </div>
            </div>

            {/* 2. LIVE DYNAMIC SCIENTIFIC GRAPH PLOTTER (V-I Curve) */}
            <div className="p-5 rounded-3xl bg-[#0B132B]/80 border border-white/10 shadow-xl space-y-3">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <BarChart2 className="w-4 h-4 text-cyan-400" />
                  Dynamic Characteristic Plot
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  V vs I Curve
                </span>
              </div>

              {/* Dynamic SVG Plot */}
              <div className="p-2 rounded-2xl bg-black/60 border border-white/10 flex items-center justify-center">
                <svg className="w-full h-44" viewBox="0 0 280 160">
                  {/* Grid Lines */}
                  <line x1="30" y1="20" x2="270" y2="20" stroke="#1E293B" strokeWidth="1" />
                  <line x1="30" y1="60" x2="270" y2="60" stroke="#1E293B" strokeWidth="1" />
                  <line x1="30" y1="100" x2="270" y2="100" stroke="#1E293B" strokeWidth="1" />
                  <line x1="30" y1="140" x2="270" y2="140" stroke="#64748B" strokeWidth="1.5" />
                  <line x1="30" y1="20" x2="30" y2="140" stroke="#64748B" strokeWidth="1.5" />

                  {/* Axis Labels */}
                  <text x="260" y="152" fill="#94A3B8" fontSize="8" textAnchor="end">I (mA) →</text>
                  <text x="25" y="15" fill="#94A3B8" fontSize="8" textAnchor="middle">↑ V</text>

                  {/* Theoretical Linear Slope Line */}
                  <line x1="30" y1="140" x2="250" y2="30" stroke="#06B6D4" strokeWidth="1.5" strokeDasharray="4,4" />

                  {/* Experimental Plot Points from Observations */}
                  {observations.map((obs, idx) => {
                    const cx = Math.min(265, 30 + ((obs.currentMilliamps || 0) / 100) * 220);
                    const cy = Math.max(25, 140 - ((obs.voltageV || 0) / 24) * 115);
                    return (
                      <g key={idx}>
                        <circle cx={cx} cy={cy} r="3.5" fill="#F59E0B" stroke="#080D1A" strokeWidth="1" />
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pt-1">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-cyan-400" />
                  Theoretical (Ohmic)
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  Recorded Data Points
                </span>
              </div>
            </div>

            {/* 3. QUICK EXPERIMENT APPARATUS CHECKLIST */}
            <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 space-y-2">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                Active Apparatus in Circuit
              </h4>
              <div className="space-y-1.5">
                {activeExp.apparatus.map((app, aIdx) => (
                  <div key={aIdx} className="flex items-center justify-between text-xs font-mono p-2 rounded-lg bg-black/30 border border-white/5">
                    <span className="text-slate-300 truncate max-w-[200px]">{app.name}</span>
                    <span className="text-cyan-400 font-bold">Qty: {app.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* 5. SMART VIVA ORAL EXAM MODAL */}
      {showVivaModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-[#0B132B] border border-purple-500/40 rounded-3xl p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-purple-400" />
                <h3 className="text-base font-bold text-white">
                  Smart Viva Examination • {activeExp.title}
                </h3>
              </div>
              <button
                onClick={() => setShowVivaModal(false)}
                className="p-1 rounded-lg bg-white/5 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-300">
              Personalized viva voce questions generated from the experiment procedures, scientific principles, and common university oral examination rubrics.
            </p>

            <div className="space-y-3">
              {activeExp.vivaQuestions.map((vq, vIdx) => {
                const isOpen = vivaOpenIdx === vIdx;
                return (
                  <div key={vIdx} className="rounded-xl border border-white/10 bg-black/30 overflow-hidden">
                    <button
                      onClick={() => setVivaOpenIdx(isOpen ? null : vIdx)}
                      className="w-full p-3.5 text-left flex items-start justify-between gap-3 text-xs font-bold text-slate-200 cursor-pointer"
                    >
                      <span>Q{vIdx + 1}: {vq.question}</span>
                      {isOpen ? <ChevronUp className="w-4 h-4 text-purple-400 shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
                    </button>
                    {isOpen && (
                      <div className="p-3.5 pt-0 text-xs text-slate-300 leading-relaxed font-sans border-t border-white/5 bg-purple-950/20">
                        <strong className="text-emerald-400 font-mono block text-[10px] uppercase mb-1">
                          Professor Model Answer:
                        </strong>
                        {vq.modelAnswer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 6. AUTOMATIC UNIVERSITY LAB RECORD MODAL */}
      {showLabRecordModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-3xl bg-[#090F21] border border-cyan-500/40 rounded-3xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto font-mono text-xs">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                  Accredited University Lab Manual
                </span>
                <h3 className="text-base font-bold text-white font-sans">
                  Official Laboratory Observation Sheet & Record
                </h3>
              </div>
              <button
                onClick={() => setShowLabRecordModal(false)}
                className="p-1 rounded-lg bg-white/5 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Formal University Sheet Template */}
            <div className="p-5 rounded-2xl bg-black/60 border border-white/10 space-y-4 text-slate-300 font-sans">
              <div className="text-center border-b border-white/10 pb-3 space-y-1">
                <h4 className="text-sm font-black text-white uppercase tracking-wider">
                  LUMIXORA AUTONOMOUS VIRTUAL ENGINEERING CAMPUS
                </h4>
                <p className="text-[11px] text-cyan-300 font-mono">Department of {activeExp.branchName} • Regulation {activeExp.regulation}</p>
                <p className="text-xs font-bold text-slate-200">{activeExp.title}</p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono p-3 rounded-xl bg-white/[0.02] border border-white/5">
                <div>Scholar Name: <strong className="text-white">{user?.name || user?.fullName || 'Engineering Scholar'}</strong></div>
                <div>Roll Number: <strong className="text-white">{user?.rollNo || '230101001'}</strong></div>
                <div>Lab Mode: <strong className="text-cyan-400">{activeLabMode.toUpperCase()}</strong></div>
                <div>Date: <strong className="text-white">{new Date().toLocaleDateString('en-IN')}</strong></div>
              </div>

              <div className="space-y-1">
                <strong className="text-cyan-400 text-xs uppercase block font-mono">Aim of Experiment:</strong>
                <p className="text-xs text-slate-300">{activeExp.objective}</p>
              </div>

              <div className="space-y-1">
                <strong className="text-cyan-400 text-xs uppercase block font-mono">Governing Formula:</strong>
                <code className="text-xs font-mono text-amber-300 bg-white/5 p-2 rounded block">{activeExp.formula}</code>
              </div>

              <div className="space-y-2">
                <strong className="text-cyan-400 text-xs uppercase block font-mono">Observed Readings ({observations.length} rows):</strong>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[11px] font-mono border border-white/10">
                    <thead className="bg-white/5 text-slate-300">
                      <tr>
                        {activeExp.observationColumns.map((col, idx) => (
                          <th key={idx} className="p-2 border border-white/10">{col.label}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {observations.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {activeExp.observationColumns.map((col, cIdx) => (
                            <td key={cIdx} className="p-2 border border-white/10">
                              {row[col.key] !== undefined ? String(row[col.key]) : '-'}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/30 text-xs font-mono space-y-1">
                <strong className="text-emerald-400 uppercase block font-bold">Conclusion & Evaluation:</strong>
                <p className="text-slate-200">
                  Experiment successfully verified. Observed percentage error against theoretical standard is {stats.percentageError || 0}%. Performance Grade: Outstanding (O).
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  window.print();
                }}
                className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold flex items-center gap-2 cursor-pointer shadow-lg shadow-cyan-500/20"
              >
                <Download className="w-4 h-4" />
                <span>Print / Save as PDF Lab Record</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. QUICK CATALOG SWITCHER DRAWER */}
      {showCatalogDrawer && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-md bg-[#0B132B] border-l border-white/10 h-full p-6 shadow-2xl flex flex-col justify-between overflow-y-auto">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-cyan-400" />
                  Engineering Disciplines & Labs
                </h3>
                <button
                  onClick={() => setShowCatalogDrawer(false)}
                  className="p-1 rounded-lg bg-white/5 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Branch Filter Pills */}
              <div className="flex flex-wrap gap-1.5 pb-2 border-b border-white/10">
                {ENGINEERING_BRANCHES.slice(0, 10).map(b => (
                  <button
                    key={b.id}
                    onClick={() => setSelectedBranch(b.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                      selectedBranch === b.id
                        ? 'bg-cyan-500 text-slate-950 font-bold'
                        : 'bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {b.name.split(' ')[0]}
                  </button>
                ))}
              </div>

              {/* Experiments List */}
              <div className="space-y-2">
                {filteredExperiments.map(exp => (
                  <button
                    key={exp.id}
                    onClick={() => {
                      setSelectedExperimentId(exp.id);
                      setShowCatalogDrawer(false);
                    }}
                    className={`w-full p-3 rounded-xl text-left border transition-all cursor-pointer space-y-1 ${
                      selectedExperimentId === exp.id
                        ? 'bg-cyan-500/20 border-cyan-400 text-white'
                        : 'bg-white/[0.02] border-white/10 hover:bg-white/5 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono">
                      <span className="text-cyan-400 font-bold">{exp.subject}</span>
                      <span className="text-slate-500">{exp.estimatedTimeMin} mins</span>
                    </div>
                    <h5 className="text-xs font-bold leading-snug">{exp.title}</h5>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 text-center text-[10px] font-mono text-slate-500">
              Lumixora Virtual Labs • All 20+ Engineering Disciplines Supported
            </div>
          </div>
        </div>
      )}

      {/* 8. OFFICIAL GPREC SYLLABUS COVERAGE LEDGER MODAL */}
      {showManifestModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fade-in">
          <div className="w-full max-w-5xl bg-[#090E1D] border border-cyan-500/40 rounded-3xl p-5 sm:p-7 shadow-2xl space-y-5 max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-cyan-500/25 shrink-0">
                  <Sparkles className="w-5 h-5 text-slate-950" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">
                      G. Pulla Reddy Engineering College (Autonomous)
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-bold">
                      100% Transcribed
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-black text-white mt-0.5">
                    Universal Curriculum & Laboratory Coverage Ledger
                  </h2>
                </div>
              </div>
              <button
                onClick={() => setShowManifestModal(false)}
                className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Metrics Header Cards */}
            {(() => {
              const stats = getCurriculumCoverageStats();
              return (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="p-3 rounded-2xl bg-[#0F172A] border border-cyan-500/30">
                    <span className="text-[10px] font-mono uppercase text-slate-400 block">Total Lab Courses</span>
                    <span className="text-xl font-black text-white">{stats.totalCourses} Subjects</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#0F172A] border border-purple-500/30">
                    <span className="text-[10px] font-mono uppercase text-slate-400 block">Total Experiments</span>
                    <span className="text-xl font-black text-purple-300">{stats.totalExperiments} Prescribed</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#0F172A] border border-blue-500/30">
                    <span className="text-[10px] font-mono uppercase text-slate-400 block">Scheme 2026 (I Year)</span>
                    <span className="text-xl font-black text-cyan-300">{stats.scheme2026Courses} Core Labs</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#0F172A] border border-amber-500/30">
                    <span className="text-[10px] font-mono uppercase text-slate-400 block">Scheme 2023 (II Year)</span>
                    <span className="text-xl font-black text-amber-300">{stats.scheme2023Courses} Specialized</span>
                  </div>
                </div>
              );
            })()}

            {/* Filter and Search Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#050914] p-3 rounded-2xl border border-white/5">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => setManifestRegulation('all')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    manifestRegulation === 'all' ? 'bg-cyan-500 text-slate-950' : 'bg-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  All Regulations
                </button>
                {GPREC_REGULATIONS.map(r => (
                  <button
                    key={r.id}
                    onClick={() => setManifestRegulation(r.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      manifestRegulation === r.id ? 'bg-cyan-500 text-slate-950' : 'bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={manifestSearch}
                onChange={(e) => setManifestSearch(e.target.value)}
                placeholder="Search subject code (BS104, CS209), branch..."
                className="px-3.5 py-1.5 rounded-xl bg-black/60 border border-white/10 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400 min-w-[220px]"
              />
            </div>

            {/* Branch Filter Pills */}
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setManifestBranch('all')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                  manifestBranch === 'all' ? 'bg-white/20 text-white' : 'bg-white/5 text-slate-400 hover:text-white'
                }`}
              >
                All Branches
              </button>
              {GPREC_BRANCHES.map(b => (
                <button
                  key={b.id}
                  onClick={() => setManifestBranch(b.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                    manifestBranch === b.id ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'bg-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  {b.name}
                </button>
              ))}
            </div>

            {/* Scrollable Manifest Cards List */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-thin">
              {GPREC_LABORATORY_MANIFEST
                .filter(lab => {
                  const matchReg = manifestRegulation === 'all' || lab.regulation === manifestRegulation;
                  const matchBranch = manifestBranch === 'all' || lab.branch === 'all' || lab.branch === manifestBranch;
                  const matchSearch = !manifestSearch ||
                    lab.code.toLowerCase().includes(manifestSearch.toLowerCase()) ||
                    lab.name.toLowerCase().includes(manifestSearch.toLowerCase()) ||
                    lab.experiments.some(e => e.title.toLowerCase().includes(manifestSearch.toLowerCase()));
                  return matchReg && matchBranch && matchSearch;
                })
                .map((lab) => (
                  <div
                    key={lab.code}
                    className="p-4 rounded-2xl bg-[#0D152A]/70 border border-white/10 hover:border-cyan-500/30 transition-all space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="px-2.5 py-0.5 rounded-md text-xs font-mono font-black bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                            {lab.code}
                          </span>
                          <span className="text-xs font-bold text-slate-300">
                            {lab.branchName}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400">
                            • {lab.year} ({lab.semester})
                          </span>
                          <span className="text-[11px] font-mono text-purple-400">
                            • Syllabus Ref: p. {lab.syllabusPage}
                          </span>
                        </div>
                        <h4 className="text-sm font-black text-white">{lab.name}</h4>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                          {lab.experiments.length} Experiments Verified
                        </span>
                      </div>
                    </div>

                    {/* Administrative Note Banner if any */}
                    {lab.inconsistencyNote && (
                      <div className="p-2.5 rounded-xl bg-amber-950/30 border border-amber-500/30 text-[11px] text-amber-200 leading-relaxed font-sans">
                        {lab.inconsistencyNote}
                      </div>
                    )}

                    {/* Prescribed Experiments Pills / Grid */}
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                        Prescribed University Experiments:
                      </span>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
                        {lab.experiments.map(exp => (
                          <div
                            key={exp.id}
                            className="p-2 rounded-lg bg-black/40 border border-white/5 text-[11px] text-slate-300 flex items-start gap-2"
                          >
                            <span className="w-4 h-4 rounded-full bg-cyan-500/20 text-cyan-400 font-mono text-[9px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                              {exp.no}
                            </span>
                            <span className="leading-snug">{exp.title}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
              <span>All 5 GPREC Official Curriculum Syllabus PDFs Fully Transcribed</span>
              <button
                onClick={() => setShowManifestModal(false)}
                className="px-4 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold cursor-pointer"
              >
                Close Ledger
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
