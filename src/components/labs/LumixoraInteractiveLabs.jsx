import React, { useState, useEffect, useMemo } from 'react';
import {
  Activity, CheckCircle2, RotateCcw, Volume2, VolumeX,
  FileText, HelpCircle, ChevronRight, ChevronDown, ChevronUp, Sparkles,
  Flame, Info, Sliders, Award, Users,
  X, BarChart2, Layers, Compass, Wrench, Download,
  Search, Database, Radio, Clock, Scale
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
  const [selectedBranch, setSelectedBranch] = useState('computer_science');
  const [selectedExperimentId, setSelectedExperimentId] = useState('cs204_01');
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
  const [drawerSearch, setDrawerSearch] = useState('');
  const [drawerRegulation, setDrawerRegulation] = useState('all');

  // Discovery Dock State (Scheme → Branch → Subject → Experiment)
  const [dockRegulation, setDockRegulation] = useState('all');
  const [dockBranch, setDockBranch] = useState(() => {
    if (user?.branch) {
      const b = user.branch.toLowerCase();
      if (b.includes('cse') || b.includes('computer')) return 'cse';
      if (b.includes('ai') || b.includes('ml')) return 'csm';
      if (b.includes('ece') || b.includes('comm')) return 'ece';
      if (b.includes('eee') || b.includes('elect')) return 'eee';
      if (b.includes('mech')) return 'me';
      if (b.includes('civil')) return 'ce';
    }
    return 'cse';
  });
  const [dockSelectedLabCode, setDockSelectedLabCode] = useState('CS204');
  const [isDiscoveryExpanded, setIsDiscoveryExpanded] = useState(true);

  // Advanced Virtual Lab Features
  const [isCircuitOpen, setIsCircuitOpen] = useState(false);
  const [isShortCircuit, setIsShortCircuit] = useState(false);
  const [showRealityModal, setShowRealityModal] = useState(false);
  const [examTimerSec, setExamTimerSec] = useState(1800);
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [showExamScorecard, setShowExamScorecard] = useState(false);
  const [activeAiPrompt, setActiveAiPrompt] = useState(null);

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

  // Statistical evaluation of observations (Declared early to prevent TDZ ReferenceError)
  const stats = useMemo(() => session.computeStatistics(), [session, observations]);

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
    let res = session.computeSimulation(updated);

    // Wire connection & failure simulation overrides
    if (isCircuitOpen && (activeExp.engine === 'circuit_ohms_law' || activeExp.engine === 'diode_characteristics')) {
      res = {
        ...res,
        currentAmps: 0.0,
        currentMilliamps: 0.0,
        powerWatts: 0.0,
        failure: {
          type: 'OPEN_CIRCUIT',
          severity: 'warning',
          component: 'Patch Cord Wiring',
          message: 'OPEN CIRCUIT: The conduction loop is broken. Zero current is flowing through the circuit.',
          soundEffect: 'wire_click'
        }
      };
    } else if (isShortCircuit && (activeExp.engine === 'circuit_ohms_law' || activeExp.engine === 'diode_characteristics')) {
      res = {
        ...res,
        currentAmps: 15.0,
        currentMilliamps: 15000.0,
        powerWatts: (updated.supplyVoltage || 5) * 15,
        failure: {
          type: 'SHORT_CIRCUIT',
          severity: 'critical',
          component: 'DC Power Supply',
          message: 'CRITICAL SHORT CIRCUIT! Direct terminal connection without resistance. Fuse blown!',
          soundEffect: 'sparks'
        }
      };
    }

    setSimulationResult(res);
    setActiveFailures([...session.activeFailures, ...(res.failure ? [res.failure] : [])]);

    // Optional AI voice instructor readout on critical failure
    if (res.failure && isVoiceEnabled && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(res.failure.message);
      utterance.rate = 1.05;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleToggleOpenCircuit = () => {
    const nextState = !isCircuitOpen;
    setIsCircuitOpen(nextState);
    if (nextState) {
      setIsShortCircuit(false);
      setSimulationResult(prev => ({
        ...prev,
        currentMilliamps: 0.0,
        powerWatts: 0.0,
        failure: {
          type: 'OPEN_CIRCUIT',
          severity: 'warning',
          message: 'OPEN CIRCUIT: Wire disconnected. Current is 0 mA.'
        }
      }));
    } else {
      const res = session.computeSimulation(parameters);
      setSimulationResult(res);
    }
  };

  const handleToggleShortCircuit = () => {
    const nextState = !isShortCircuit;
    setIsShortCircuit(nextState);
    if (nextState) {
      setIsCircuitOpen(false);
      setSimulationResult(prev => ({
        ...prev,
        currentMilliamps: 12000.0,
        powerWatts: 60.0,
        failure: {
          type: 'SHORT_CIRCUIT',
          severity: 'critical',
          message: 'DIRECT SHORT CIRCUIT: Excessive current surge. Power supply breaker tripped.'
        }
      }));
    } else {
      const res = session.computeSimulation(parameters);
      setSimulationResult(res);
    }
  };

  // Exam mode timer countdown
  useEffect(() => {
    let interval = null;
    if (activeLabMode === LAB_MODES.PRACTICAL_EXAM && !examSubmitted && examTimerSec > 0) {
      interval = setInterval(() => {
        setExamTimerSec(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            setExamSubmitted(true);
            setShowExamScorecard(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeLabMode, examSubmitted, examTimerSec]);

  // Exam Scorecard Calculation
  const examScore = useMemo(() => {
    let setupMarks = 20;
    if (activeFailures.length > 0) setupMarks = Math.max(8, 20 - activeFailures.length * 4);
    const obsCount = observations.length;
    const procedureMarks = Math.min(40, Math.round((obsCount / 5) * 40));
    const err = stats.percentageError || 2.4;
    let accuracyMarks = 20;
    if (err > 10) accuracyMarks = 10;
    else if (err > 5) accuracyMarks = 15;
    else if (err > 2) accuracyMarks = 18;
    const vivaMarks = 18;
    const totalMarks = setupMarks + procedureMarks + accuracyMarks + vivaMarks;
    let grade = 'O';
    if (totalMarks < 60) grade = 'F';
    else if (totalMarks < 70) grade = 'B';
    else if (totalMarks < 80) grade = 'A';
    else if (totalMarks < 90) grade = 'A+';
    return {
      setupMarks,
      procedureMarks,
      accuracyMarks,
      vivaMarks,
      totalMarks,
      grade,
      passed: totalMarks >= 50
    };
  }, [activeFailures, observations.length, stats.percentageError]);

  // Direct launcher from GPREC Syllabus Manifest & Discovery Dock
  const handleLaunchFromManifest = (lab, exp = null) => {
    const branchMap = {
      'ce': 'civil',
      'me': 'mechanical',
      'ece': 'electronics',
      'eee': 'electrical',
      'cse': 'computer_science',
      'csm': 'ai_ml',
      'all': 'physics'
    };
    const targetBranch = branchMap[lab.branch] || 'computer_science';
    setSelectedBranch(targetBranch);
    setDockSelectedLabCode(lab.code);
    if (lab.branch) setDockBranch(lab.branch);
    if (lab.regulation) setDockRegulation(lab.regulation);

    if (exp && exp.id) {
      setSelectedExperimentId(exp.id);
    } else if (lab.experiments && lab.experiments.length > 0) {
      setSelectedExperimentId(lab.experiments[0].id);
    } else {
      const branchExps = getExperimentsByBranch(targetBranch);
      if (branchExps.length > 0) {
        setSelectedExperimentId(branchExps[0].id);
      }
    }
    setShowManifestModal(false);
    setShowCatalogDrawer(false);
  };

  // Reality vs Theoretical Calculation Engine
  const realityMetrics = useMemo(() => {
    if (activeExp.engine === 'circuit_ohms_law') {
      const v = parameters.supplyVoltage || 5.0;
      const r = parameters.resistanceOhms || 220;
      const theoreticalI_mA = (v / r) * 1000;
      const simulatedI_mA = simulationResult.currentMilliamps !== undefined ? simulationResult.currentMilliamps : theoreticalI_mA;
      const theoreticalP_W = (v * v) / r;
      const simulatedP_W = simulationResult.powerWatts !== undefined ? simulationResult.powerWatts : theoreticalP_W;
      const err = Math.abs((simulatedI_mA - theoreticalI_mA) / (theoreticalI_mA || 1)) * 100;
      return {
        unit: 'mA',
        paramName: 'Current Flow (I)',
        theoreticalVal: theoreticalI_mA.toFixed(2),
        simulatedVal: simulatedI_mA.toFixed(2),
        secondaryName: 'Power Dissipation (P)',
        secondaryTheoretical: theoreticalP_W.toFixed(4) + ' W',
        secondarySimulated: simulatedP_W.toFixed(4) + ' W',
        errorPercent: err.toFixed(2),
        toleranceLimit: '5.0%',
        physicalReason: 'Carbon film resistor tolerance (Gold band ±5%), positive temperature coefficient of copper wires (+0.00393/K), and contact resistance (0.05Ω).'
      };
    } else if (activeExp.engine === 'chemistry_titration' || activeExp.engine === 'chemistry_edta') {
      const theoreticalEq = 25.0;
      const simulatedEq = simulationResult.equivalenceVolume_mL || 24.8;
      const err = Math.abs((simulatedEq - theoreticalEq) / theoreticalEq) * 100;
      return {
        unit: 'mL',
        paramName: 'Equivalence Endpoint Volume',
        theoreticalVal: theoreticalEq.toFixed(2),
        simulatedVal: simulatedEq.toFixed(2),
        secondaryName: 'Solution pH / Titre',
        secondaryTheoretical: '7.00 pH (Neutral)',
        secondarySimulated: (simulationResult.pH || 7.15) + ' pH',
        errorPercent: err.toFixed(2),
        toleranceLimit: '3.0%',
        physicalReason: 'Atmospheric CO2 dissolution forming weak carbonic acid (H2CO3) and burette meniscus visual parallax error (0.05 mL).'
      };
    } else if (activeExp.engine === 'mechanical_utm') {
      const load = parameters.appliedLoadKn || 20.0;
      const theoreticalStress = (load * 1000) / (Math.PI * 25);
      const simulatedStress = simulationResult.stressMpa || theoreticalStress;
      const err = Math.abs((simulatedStress - theoreticalStress) / theoreticalStress) * 100;
      return {
        unit: 'MPa',
        paramName: 'Tensile Stress (σ = P/A0)',
        theoreticalVal: theoreticalStress.toFixed(1),
        simulatedVal: simulatedStress.toFixed(1),
        secondaryName: 'Deformation Mode',
        secondaryTheoretical: 'Homogeneous Hookean Elastic',
        secondarySimulated: simulationResult.materialState || 'Linear Elastic',
        errorPercent: err.toFixed(2),
        toleranceLimit: '4.0%',
        physicalReason: 'Grain boundary dislocations, mild steel micro-inclusions, and hydraulic crosshead wedge compliance.'
      };
    } else {
      return {
        unit: '%',
        paramName: 'System Response Parameter',
        theoreticalVal: '100.00',
        simulatedVal: (100 - (stats.percentageError || 1.8)).toFixed(2),
        secondaryName: 'Signal / Output Ratio',
        secondaryTheoretical: '1.000',
        secondarySimulated: '0.982',
        errorPercent: (stats.percentageError || 1.8).toFixed(2),
        toleranceLimit: '5.0%',
        physicalReason: 'Component manufacturing tolerances, ambient thermal drift, and instrument ADC quantization noise.'
      };
    }
  }, [activeExp, parameters, simulationResult, stats.percentageError]);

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


  // AI Instructor Insight
  const instructorAdvice = useMemo(
    () => session.getAiInstructorInsight(simulationResult),
    [session, simulationResult, activeFailures]
  );

  const filteredExperiments = useMemo(() => {
    let list = getExperimentsByBranch(selectedBranch);
    if (drawerRegulation && drawerRegulation !== 'all') {
      list = list.filter(exp => {
        if (drawerRegulation === 'scheme_2026') return exp.regulation?.includes('2026');
        if (drawerRegulation === 'scheme_2023') return exp.regulation?.includes('2023');
        return true;
      });
    }
    if (drawerSearch && drawerSearch.trim()) {
      const q = drawerSearch.toLowerCase();
      list = list.filter(exp => 
        exp.title?.toLowerCase().includes(q) ||
        exp.subject?.toLowerCase().includes(q) ||
        exp.branchName?.toLowerCase().includes(q) ||
        exp.objective?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [selectedBranch, drawerRegulation, drawerSearch]);

  // Discovery Dock computed lists (Scheme → Branch → Subject → Experiment)
  const dockLabs = useMemo(() => {
    return GPREC_LABORATORY_MANIFEST.filter(lab => {
      if (dockRegulation !== 'all' && lab.regulation !== dockRegulation) return false;
      if (dockBranch !== 'all' && lab.branch !== dockBranch && lab.branch !== 'all') return false;
      return true;
    });
  }, [dockRegulation, dockBranch]);

  const currentActiveLab = useMemo(() => {
    const code = activeExp?.courseCode || dockSelectedLabCode;
    return GPREC_LABORATORY_MANIFEST.find(l => l.code === code) || dockLabs[0] || GPREC_LABORATORY_MANIFEST[0];
  }, [activeExp?.courseCode, dockSelectedLabCode, dockLabs]);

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

          {/* Reality vs Theory Button */}
          <button
            onClick={() => setShowRealityModal(true)}
            className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-xs font-bold text-emerald-300 flex items-center gap-1.5 transition-all cursor-pointer shadow-sm shadow-emerald-500/10"
            title="Inspect Theoretical vs Real-World Experimental Deviation"
          >
            <Scale className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden lg:inline">Reality vs Theory</span>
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
        {/* STRUCTURED SYLLABUS DISCOVERY DOCK: Scheme → Branch → Subject → Experiment */}
        <section className="bg-[#0B132B] border border-cyan-500/30 rounded-2xl p-4 lg:p-5 shadow-2xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-400">
                    Syllabus Navigation & Discovery Engine
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                    Scheme → Branch → Subject → Experiment
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white">
                  Prescribed Autonomous Laboratory Vault (34 Subjects • 246 Verified Experiments)
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowManifestModal(true)}
                className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500/20 to-blue-500/20 hover:from-cyan-500/30 hover:to-blue-500/30 border border-cyan-500/40 text-xs font-bold text-cyan-300 flex items-center gap-1.5 transition-all cursor-pointer shadow-sm shadow-cyan-500/10"
              >
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>Full Syllabus Ledger</span>
              </button>
              <button
                onClick={() => setIsDiscoveryExpanded(!isDiscoveryExpanded)}
                className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-mono flex items-center gap-1 cursor-pointer"
              >
                <span>{isDiscoveryExpanded ? 'Collapse' : 'Expand'}</span>
                {isDiscoveryExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {isDiscoveryExpanded && (
            <div className="space-y-4">
              {/* Row 1: Scheme Selector & Branch Selector */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                {/* Scheme / Regulation Selector */}
                <div className="md:col-span-4 flex items-center gap-1.5">
                  <span className="text-[11px] font-mono text-slate-400 shrink-0">Scheme:</span>
                  <div className="flex items-center gap-1 overflow-x-auto w-full">
                    {[
                      { id: 'all', label: 'All Schemes' },
                      { id: 'scheme_2026', label: 'Scheme 2026 (I Year)' },
                      { id: 'scheme_2023', label: 'Scheme 2023 (II Year)' }
                    ].map(r => (
                      <button
                        key={r.id}
                        onClick={() => setDockRegulation(r.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                          dockRegulation === r.id
                            ? 'bg-cyan-500 text-slate-950 font-black shadow-md shadow-cyan-500/20'
                            : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Department / Branch Selector */}
                <div className="md:col-span-8 flex items-center gap-1.5">
                  <span className="text-[11px] font-mono text-slate-400 shrink-0">Branch:</span>
                  <div className="flex items-center gap-1 overflow-x-auto w-full pb-0.5">
                    {[
                      { id: 'all', label: 'All Branches' },
                      { id: 'cse', label: 'CSE' },
                      { id: 'csm', label: 'CSE (AI&ML)' },
                      { id: 'ece', label: 'ECE' },
                      { id: 'eee', label: 'EEE' },
                      { id: 'me', label: 'Mechanical' },
                      { id: 'ce', label: 'Civil' }
                    ].map(b => (
                      <button
                        key={b.id}
                        onClick={() => setDockBranch(b.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                          dockBranch === b.id
                            ? 'bg-blue-600 text-white font-black shadow-md shadow-blue-600/30'
                            : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Row 2: Subject Laboratory Carousel / Grid */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span>Select Laboratory Subject ({dockLabs.length} available):</span>
                  <span className="text-cyan-400 font-bold">Active: {currentActiveLab?.code} • {currentActiveLab?.name}</span>
                </div>
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
                  {dockLabs.map(lab => {
                    const isSelected = currentActiveLab?.code === lab.code;
                    return (
                      <button
                        key={lab.code}
                        onClick={() => {
                          setDockSelectedLabCode(lab.code);
                          if (lab.experiments && lab.experiments.length > 0) {
                            handleLaunchFromManifest(lab, lab.experiments[0]);
                          }
                        }}
                        className={`p-2.5 rounded-xl border text-left shrink-0 w-64 transition-all cursor-pointer space-y-1 ${
                          isSelected
                            ? 'bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border-cyan-400 text-white shadow-lg shadow-cyan-500/20 ring-1 ring-cyan-400/50'
                            : 'bg-black/40 border-white/10 hover:border-white/20 text-slate-300 hover:bg-white/5'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[10px] font-mono">
                          <span className={`px-1.5 py-0.5 rounded font-black ${
                            isSelected ? 'bg-cyan-400 text-slate-950' : 'bg-white/10 text-cyan-300'
                          }`}>
                            {lab.code}
                          </span>
                          <span className="text-slate-400">{lab.experiments?.length || 0} Exps</span>
                        </div>
                        <h4 className="text-xs font-bold truncate text-white" title={lab.name}>
                          {lab.name}
                        </h4>
                        <div className="text-[10px] text-slate-400 font-mono truncate">
                          {lab.branchName} • {lab.semester}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Row 3: Prescribed Experiments for Selected Subject */}
              {currentActiveLab && currentActiveLab.experiments && (
                <div className="space-y-2 pt-1 border-t border-white/5">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-slate-300 font-bold flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                      Prescribed University Experiments for {currentActiveLab.code} ({currentActiveLab.experiments.length} Total):
                    </span>
                    <span className="text-slate-400">
                      Click any experiment below to switch workbench instantly
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 max-h-56 overflow-y-auto pr-1">
                    {currentActiveLab.experiments.map(exp => {
                      const isActive = selectedExperimentId === exp.id;
                      return (
                        <button
                          key={exp.id}
                          onClick={() => handleLaunchFromManifest(currentActiveLab, exp)}
                          className={`p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer flex items-start gap-2.5 ${
                            isActive
                              ? 'bg-cyan-500/25 border-cyan-400 text-white shadow-lg shadow-cyan-500/20 ring-1 ring-cyan-400'
                              : 'bg-black/30 border-white/10 hover:border-cyan-500/40 hover:bg-cyan-500/10 text-slate-300'
                          }`}
                        >
                          <span className={`w-5 h-5 rounded-full font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                            isActive
                              ? 'bg-cyan-400 text-slate-950 font-black'
                              : 'bg-cyan-500/20 text-cyan-300'
                          }`}>
                            {exp.no}
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold leading-snug line-clamp-2">
                              {exp.title}
                            </p>
                            {isActive && (
                              <span className="inline-block mt-1 text-[9px] font-mono font-bold text-cyan-300 bg-cyan-500/20 px-1.5 py-0.2 rounded">
                                ● Active Workstation
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Practical Exam Mode Live Assessment Banner */}
        {activeLabMode === LAB_MODES.PRACTICAL_EXAM && (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-950/40 via-purple-950/40 to-black/60 border border-amber-500/40 shadow-2xl flex flex-wrap items-center justify-between gap-3 animate-fade-in">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
                <Clock className="w-5 h-5 animate-spin" style={{ animationDuration: '6s' }} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase">
                    Autonomous University Practical Examination
                  </span>
                  <span className="text-xs font-mono text-amber-400 font-bold">
                    ⏱️ Remaining: {Math.floor(examTimerSec / 60)}:{(examTimerSec % 60).toString().padStart(2, '0')}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  Complete apparatus setup, record ≥ 5 observation points, minimize experimental error, and submit for evaluation.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowExamScorecard(true)}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 text-xs font-black flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
              >
                <Award className="w-4 h-4" />
                <span>Submit Exam & Grade (100 Marks)</span>
              </button>
            </div>
          </div>
        )}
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
                          {/* Quick Voltage Stepped Buttons */}
                          <div className="flex flex-wrap items-center gap-1.5 pt-1.5">
                            <span className="text-[10px] text-slate-500 font-mono">Presets:</span>
                            {[0, 2, 5, 10, 12, 24].map(v => (
                              <button
                                key={v}
                                onClick={() => handleParameterChange('supplyVoltage', v)}
                                className={`px-2 py-0.5 rounded text-[10px] font-mono transition-all cursor-pointer ${
                                  (parameters.supplyVoltage || 0) === v
                                    ? 'bg-cyan-500 text-slate-950 font-black shadow-sm shadow-cyan-500/20'
                                    : 'bg-white/5 hover:bg-cyan-500/20 text-slate-400 hover:text-cyan-300'
                                }`}
                              >
                                {v}V
                              </button>
                            ))}
                          </div>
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
                          {/* Quick Decades Preset Buttons */}
                          <div className="flex flex-wrap items-center gap-1.5 pt-1.5">
                            <span className="text-[10px] text-slate-500 font-mono">Decades:</span>
                            {[50, 100, 220, 330, 470, 1000].map(r => (
                              <button
                                key={r}
                                onClick={() => handleParameterChange('resistanceOhms', r)}
                                className={`px-2 py-0.5 rounded text-[10px] font-mono transition-all cursor-pointer ${
                                  (parameters.resistanceOhms || 220) === r
                                    ? 'bg-amber-400 text-slate-950 font-black shadow-sm shadow-amber-400/20'
                                    : 'bg-white/5 hover:bg-amber-500/20 text-slate-400 hover:text-amber-300'
                                }`}
                              >
                                {r}Ω
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Interactive Patch Cord Wiring & Safety Controls Console */}
                    <div className="p-3.5 rounded-2xl bg-black/60 border border-white/10 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
                          Patch Cord Wiring:
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-mono font-bold flex items-center gap-1.5 ${
                          isCircuitOpen
                            ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                            : isShortCircuit
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse'
                            : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${isCircuitOpen ? 'bg-red-400' : isShortCircuit ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                          {isCircuitOpen ? 'OPEN CIRCUIT (Wire Broken)' : isShortCircuit ? 'DIRECT SHORT CIRCUIT (Tripped)' : 'CLOSED CONDUCTION LOOP'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={handleToggleOpenCircuit}
                          className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer ${
                            isCircuitOpen
                              ? 'bg-red-500 text-slate-950 border-red-400 font-black shadow-lg shadow-red-500/20'
                              : 'bg-white/5 border-white/10 text-slate-300 hover:text-white hover:bg-white/10'
                          }`}
                        >
                          {isCircuitOpen ? 'Reconnect Patch Cord' : 'Disconnect Wire (Break Loop)'}
                        </button>
                        <button
                          onClick={handleToggleShortCircuit}
                          className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer ${
                            isShortCircuit
                              ? 'bg-amber-500 text-slate-950 border-amber-400 font-black shadow-lg shadow-amber-500/20'
                              : 'bg-white/5 border-white/10 text-slate-300 hover:text-white hover:bg-white/10'
                          }`}
                        >
                          {isShortCircuit ? 'Clear Short Circuit' : 'Simulate Short Circuit'}
                        </button>
                      </div>
                    </div>

                    {/* Interactive Circuit Schematic & Breadboard Visualizer */}
                    <div className="p-4 rounded-2xl bg-black/60 border border-white/10 space-y-3">
                      <div className="flex items-center justify-between text-xs font-mono border-b border-white/10 pb-2">
                        <span className="text-slate-400 font-bold">Physical Circuit Schematic & Terminal Loop:</span>
                        <span className={isCircuitOpen ? 'text-red-400 font-bold' : isShortCircuit ? 'text-amber-400 font-bold' : 'text-cyan-400'}>
                          {isCircuitOpen ? 'Status: Open Circuit (No Current)' : isShortCircuit ? 'Status: Direct Short Circuit' : 'Status: Closed Circuit (Conduction Active)'}
                        </span>
                      </div>
                      {/* SVG Circuit Schematic */}
                      <div className="flex justify-center py-2">
                        <svg className="w-full max-w-lg h-28" viewBox="0 0 500 110">
                          {/* Power Source */}
                          <rect x="20" y="25" width="80" height="60" rx="8" fill="#0C1425" stroke={isShortCircuit ? '#F59E0B' : '#06B6D4'} strokeWidth="2" />
                          <text x="60" y="55" fill="#06B6D4" fontSize="12" fontWeight="bold" textAnchor="middle">DC SOURCE</text>
                          <text x="60" y="70" fill="#94A3B8" fontSize="10" textAnchor="middle">{parameters.supplyVoltage || 0}V</text>

                          {/* Connecting Wires (Top loop) */}
                          {isCircuitOpen ? (
                            <>
                              <line x1="100" y1="55" x2="145" y2="55" stroke="#EF4444" strokeWidth="3" />
                              <line x1="145" y1="55" x2="155" y2="40" stroke="#EF4444" strokeWidth="3" strokeDasharray="2,2" />
                              <text x="175" y="45" fill="#EF4444" fontSize="9" fontWeight="bold">AIR GAP</text>
                              <line x1="185" y1="55" x2="200" y2="55" stroke="#EF4444" strokeWidth="3" />
                            </>
                          ) : (
                            <line x1="100" y1="55" x2="200" y2="55" stroke="#EF4444" strokeWidth="3" strokeDasharray="6,4" />
                          )}
                          
                          {/* Series Ammeter */}
                          <circle cx="230" cy="55" r="22" fill="#0C1425" stroke="#F59E0B" strokeWidth="2" />
                          <text x="230" y="59" fill="#F59E0B" fontSize="14" fontWeight="bold" textAnchor="middle">A</text>

                          {/* Wire from Ammeter to Resistor */}
                          <line x1="252" y1="55" x2="330" y2="55" stroke="#EF4444" strokeWidth="3" strokeDasharray="6,4" />

                          {/* Resistor Element */}
                          <rect x="330" y="42" width="70" height="26" rx="4" fill="#1E293B" stroke={isShortCircuit ? '#EF4444' : '#F59E0B'} strokeWidth="2" />
                          <text x="365" y="59" fill="#FDE047" fontSize="11" fontWeight="bold" textAnchor="middle">
                            {isShortCircuit ? 'SHORT (0Ω)' : `${parameters.resistanceOhms || 220}Ω`}
                          </text>

                          {/* Return Wire (Bottom loop) */}
                          <path d="M 400 55 L 450 55 L 450 95 L 60 95 L 60 85" fill="none" stroke={isCircuitOpen ? '#475569' : '#64748B'} strokeWidth="3" />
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

                {/* 4. DIODE & ELECTRONICS WORKBENCH */}
                {activeExp.engine === 'diode_characteristics' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 rounded-2xl bg-[#0C1425] border border-pink-500/30 space-y-3">
                        <div className="flex items-center justify-between border-b border-white/10 pb-2">
                          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-pink-400">
                            DC Source & Bias Mode
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-pink-500/20 text-pink-300 font-mono text-[9px] font-bold">
                            {(parameters.supplyVoltage || 0) >= 0 ? 'FORWARD BIAS' : 'REVERSE BIAS'}
                          </span>
                        </div>
                        <div className="p-3 rounded-xl bg-black/80 border border-pink-500/40 flex items-center justify-around font-mono">
                          <div className="text-center">
                            <span className="text-[9px] text-slate-400 block uppercase">Diode Voltage V_D</span>
                            <span className="text-2xl font-black text-pink-400">
                              {simulationResult.voltageV !== undefined ? simulationResult.voltageV.toFixed(2) : (parameters.supplyVoltage || 0).toFixed(2)} V
                            </span>
                          </div>
                          <div className="w-[1px] h-8 bg-white/10" />
                          <div className="text-center">
                            <span className="text-[9px] text-slate-400 block uppercase">Diode Current I_D</span>
                            <span className="text-2xl font-black text-emerald-400">
                              {simulationResult.currentMilliamps !== undefined ? simulationResult.currentMilliamps.toFixed(2) : '0.00'} mA
                            </span>
                          </div>
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs font-mono">
                            <span className="text-slate-300">Bias Voltage (-10V to +5V):</span>
                            <span className="text-pink-300 font-bold">{parameters.supplyVoltage || 0} V</span>
                          </div>
                          <input
                            type="range"
                            min="-10"
                            max="5"
                            step="0.2"
                            value={parameters.supplyVoltage || 0}
                            onChange={(e) => handleParameterChange('supplyVoltage', e.target.value)}
                            className="w-full accent-pink-400 cursor-pointer"
                          />
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl bg-[#0C1425] border border-white/10 space-y-3 flex flex-col justify-center">
                        <div className="text-xs font-mono text-slate-300 space-y-2">
                          <div className="flex justify-between border-b border-white/5 pb-1">
                            <span className="text-slate-400">Cut-in / Knee Voltage (V_γ):</span>
                            <span className="text-cyan-400 font-bold">0.65 - 0.70 V (Silicon)</span>
                          </div>
                          <div className="flex justify-between border-b border-white/5 pb-1">
                            <span className="text-slate-400">Dynamic Forward Resistance (r_d):</span>
                            <span className="text-emerald-400 font-bold">~15.4 Ω</span>
                          </div>
                          <div className="flex justify-between border-b border-white/5 pb-1">
                            <span className="text-slate-400">Reverse Saturation Current (I_0):</span>
                            <span className="text-amber-400 font-bold">&lt; 1.0 µA</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 5. CHEMISTRY EDTA WATER HARDNESS WORKBENCH */}
                {activeExp.engine === 'chemistry_edta' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-[#0C1425] border border-cyan-500/30 space-y-4">
                      <div className="flex items-center justify-between border-b border-white/10 pb-2">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-400">
                          EDTA Burette Dispenser (0.01M Standard)
                        </span>
                        <span className="text-xs font-mono text-cyan-300 font-bold">
                          {parameters.edtaTitre_mL || 0} mL dispensed
                        </span>
                      </div>
                      <div className="space-y-2">
                        <span className="text-xs text-slate-300 font-mono">Titre Volume (0 - 30 mL):</span>
                        <input
                          type="range"
                          min="0"
                          max="30"
                          step="0.5"
                          value={parameters.edtaTitre_mL || 0}
                          onChange={(e) => handleParameterChange('edtaTitre_mL', e.target.value)}
                          className="w-full accent-cyan-400 cursor-pointer"
                        />
                      </div>
                      <div className="p-3 rounded-xl bg-black/60 border border-white/10 space-y-1 font-mono text-xs">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Total Hardness:</span>
                          <span className="text-cyan-400 font-bold">{simulationResult.totalHardnessPpm || 0} ppm CaCO3</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Classification:</span>
                          <span className="text-amber-300 font-bold">{simulationResult.waterClassification || 'Calculating...'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Buffer pH:</span>
                          <span className="text-emerald-400 font-bold">10.0 (NH4Cl + NH4OH)</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#0C1425] border border-blue-500/30 flex flex-col items-center justify-center space-y-3">
                      <div 
                        className="w-32 h-40 rounded-b-3xl border-2 border-white/30 relative flex items-end justify-center transition-all duration-500 overflow-hidden shadow-2xl"
                        style={{ 
                          backgroundColor: (parameters.edtaTitre_mL || 0) >= 18.0 ? '#1E40AF' : '#881337' 
                        }}
                      >
                        <span className="text-[10px] font-mono font-bold text-white/90 p-2 text-center">
                          {(parameters.edtaTitre_mL || 0) >= 18.0 ? 'Steel Blue ([EDTA] Complexed)' : 'Wine Red ([Ca/Mg-EBT] Chelate)'}
                        </span>
                      </div>
                      <span className="text-xs font-mono text-cyan-300 text-center">
                        Eriochrome Black T (EBT) Endpoint Indicator
                      </span>
                    </div>
                  </div>
                )}

                {/* 6. DIGITAL ELECTRONICS TRAINER KIT WORKBENCH */}
                {activeExp.engine === 'digital_logic' && (
                  <div className="p-4 rounded-2xl bg-[#0C1425] border border-blue-500/30 space-y-4">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="text-xs font-mono font-bold uppercase tracking-wider text-blue-400">
                        Digital IC Logic Trainer Kit (TTL +5V)
                      </span>
                      <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 font-mono text-[10px] font-bold">
                        IC 7408 / 7432 / 7486
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                      {/* DIP Switches */}
                      <div className="p-3 rounded-xl bg-black/60 border border-white/10 space-y-3">
                        <span className="text-[10px] font-mono text-slate-400 uppercase block font-bold">Input Logic Switches:</span>
                        <div className="flex items-center justify-around">
                          <div className="text-center space-y-1">
                            <span className="text-xs font-mono text-slate-300">Input A</span>
                            <button
                              onClick={() => handleParameterChange('inputA', (parameters.inputA === 1 ? 0 : 1))}
                              className={`w-12 h-12 rounded-xl font-mono text-lg font-black transition-all cursor-pointer ${
                                parameters.inputA === 1
                                  ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/30'
                                  : 'bg-white/10 text-slate-400 hover:text-white'
                              }`}
                            >
                              {parameters.inputA || 0}
                            </button>
                          </div>
                          <div className="text-center space-y-1">
                            <span className="text-xs font-mono text-slate-300">Input B</span>
                            <button
                              onClick={() => handleParameterChange('inputB', (parameters.inputB === 1 ? 0 : 1))}
                              className={`w-12 h-12 rounded-xl font-mono text-lg font-black transition-all cursor-pointer ${
                                parameters.inputB === 1
                                  ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/30'
                                  : 'bg-white/10 text-slate-400 hover:text-white'
                              }`}
                            >
                              {parameters.inputB || 0}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* IC Chip Graphic */}
                      <div className="p-3 rounded-xl bg-black/80 border border-blue-500/30 text-center font-mono space-y-1">
                        <span className="text-[10px] text-slate-400">TTL 14-Pin Dual In-line Package</span>
                        <div className="py-2 px-4 rounded bg-[#111827] border border-white/20 inline-block">
                          <span className="text-sm font-bold text-cyan-300">SN74LS08N</span>
                        </div>
                        <div className="text-[10px] text-emerald-400">Pin 14: VCC (+5V) • Pin 7: GND</div>
                      </div>

                      {/* Output LED */}
                      <div className="p-3 rounded-xl bg-black/60 border border-white/10 text-center space-y-2">
                        <span className="text-[10px] font-mono text-slate-400 uppercase block font-bold">Logic Output Y:</span>
                        <div 
                          className={`w-12 h-12 rounded-full mx-auto transition-all duration-300 flex items-center justify-center font-mono text-lg font-black ${
                            simulationResult.output === 1
                              ? 'bg-emerald-400 text-slate-950 shadow-[0_0_25px_#10B981]'
                              : 'bg-red-950/60 text-red-500 border border-red-500/40'
                          }`}
                        >
                          {simulationResult.output !== undefined ? simulationResult.output : (parameters.inputA && parameters.inputB ? 1 : 0)}
                        </div>
                        <span className="text-[10px] font-mono text-slate-400 block">
                          {simulationResult.output === 1 ? 'HIGH (TTL +5.0V)' : 'LOW (TTL 0.0V)'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* 7. OPERATING SYSTEMS CPU SCHEDULING WORKBENCH */}
                {activeExp.engine === 'os_cpu_scheduling' && (
                  <div className="p-4 rounded-2xl bg-[#0C1425] border border-indigo-500/30 space-y-4">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-400">
                        Process Scheduling Simulator (Multi-tasking Kernel)
                      </span>
                      <div className="flex items-center gap-1">
                        {['FCFS', 'SJF', 'RR'].map(algo => (
                          <button
                            key={algo}
                            onClick={() => handleParameterChange('algorithm', algo)}
                            className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono transition-all cursor-pointer ${
                              (parameters.algorithm || 'FCFS') === algo
                                ? 'bg-indigo-500 text-white'
                                : 'bg-white/5 text-slate-400 hover:text-white'
                            }`}
                          >
                            {algo}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Gantt Chart Timeline */}
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-slate-400 uppercase block font-bold">Live Execution Gantt Chart:</span>
                      <div className="flex items-center h-12 rounded-xl bg-black border border-white/10 overflow-hidden p-1 gap-1">
                        {(simulationResult.ganttChart || [
                          { processId: 'P1', start: 0, end: 5 },
                          { processId: 'P2', start: 5, end: 8 },
                          { processId: 'P3', start: 8, end: 16 }
                        ]).map((g, gIdx) => {
                          const colors = ['bg-cyan-500', 'bg-blue-600', 'bg-purple-600', 'bg-emerald-500'];
                          return (
                            <div 
                              key={gIdx}
                              className={`h-full ${colors[gIdx % colors.length]} rounded-lg flex items-center justify-center font-mono text-xs font-black text-slate-950 shadow-inner`}
                              style={{ flex: (g.end - g.start) || 1 }}
                            >
                              {g.processId} ({g.start}-{g.end})
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Process Metrics Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-center font-mono text-xs">
                      <div className="p-2.5 rounded-xl bg-black/60 border border-white/10">
                        <span className="text-[9px] text-slate-400 block">Avg Turnaround Time:</span>
                        <span className="text-base font-bold text-cyan-400">
                          {simulationResult.avgTurnaroundTime || 8.67} ms
                        </span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-black/60 border border-white/10">
                        <span className="text-[9px] text-slate-400 block">Avg Waiting Time:</span>
                        <span className="text-base font-bold text-emerald-400">
                          {simulationResult.avgWaitingTime || 3.33} ms
                        </span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-black/60 border border-white/10">
                        <span className="text-[9px] text-slate-400 block">CPU Utilization:</span>
                        <span className="text-base font-bold text-purple-400">100.0%</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-black/60 border border-white/10">
                        <span className="text-[9px] text-slate-400 block">Algorithm:</span>
                        <span className="text-base font-bold text-amber-400">{parameters.algorithm || 'FCFS'}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* 8. MECHANICAL 100kN UTM WORKBENCH */}
                {activeExp.engine === 'mechanical_utm' && (
                  <div className="p-4 rounded-2xl bg-[#0C1425] border border-orange-500/30 space-y-4">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="text-xs font-mono font-bold uppercase tracking-wider text-orange-400">
                        Computerized 100kN Universal Testing Machine (UTM)
                      </span>
                      <span className="text-xs font-mono text-slate-400">
                        Specimen: Mild Steel (d0 = 10mm, L0 = 50mm)
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Hydraulic Controls & Readouts */}
                      <div className="space-y-3">
                        <div className="p-3 rounded-xl bg-black/80 border border-orange-500/40 flex items-center justify-around font-mono">
                          <div className="text-center">
                            <span className="text-[9px] text-slate-400 block uppercase">Applied Load</span>
                            <span className="text-2xl font-black text-orange-400">
                              {simulationResult.appliedLoadKn !== undefined ? simulationResult.appliedLoadKn.toFixed(1) : (parameters.appliedLoadKn || 20)} kN
                            </span>
                          </div>
                          <div className="w-[1px] h-8 bg-white/10" />
                          <div className="text-center">
                            <span className="text-[9px] text-slate-400 block uppercase">Eng. Stress</span>
                            <span className="text-2xl font-black text-cyan-400">
                              {simulationResult.stressMpa !== undefined ? simulationResult.stressMpa.toFixed(1) : 254.6} MPa
                            </span>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="flex justify-between text-xs font-mono">
                            <span className="text-slate-300">Hydraulic Crosshead Load (0 - 80 kN):</span>
                            <span className="text-orange-400 font-bold">{parameters.appliedLoadKn || 20} kN</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="80"
                            step="2"
                            value={parameters.appliedLoadKn || 20}
                            onChange={(e) => handleParameterChange('appliedLoadKn', e.target.value)}
                            className="w-full accent-orange-400 cursor-pointer"
                          />
                        </div>
                      </div>

                      {/* Specimen Deformation State */}
                      <div className="p-3 rounded-xl bg-black/60 border border-white/10 flex flex-col justify-between font-mono text-xs">
                        <div className="flex justify-between border-b border-white/5 pb-1">
                          <span className="text-slate-400">Gauge Elongation (ΔL):</span>
                          <span className="text-emerald-400 font-bold">{simulationResult.elongationMm || 0.12} mm</span>
                        </div>
                        <div className="flex justify-between border-b border-white/5 pb-1">
                          <span className="text-slate-400">Strain (ε):</span>
                          <span className="text-cyan-400 font-bold">{simulationResult.strain !== undefined ? simulationResult.strain.toFixed(4) : 0.0024}</span>
                        </div>
                        <div className="flex justify-between border-b border-white/5 pb-1">
                          <span className="text-slate-400">Deformation Regime:</span>
                          <span className="text-amber-400 font-bold">{simulationResult.materialState || 'Linear Elastic'}</span>
                        </div>
                        <div className="p-2 rounded bg-orange-500/10 border border-orange-500/20 text-[10px] text-orange-300 mt-2">
                          Yield Strength: 250 MPa • Ultimate Tensile Strength (UTS): ~460 MPa
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 9. FLUID MECHANICS VENTURIMETER WORKBENCH */}
                {activeExp.engine === 'fluid_venturimeter' && (
                  <div className="p-4 rounded-2xl bg-[#0C1425] border border-teal-500/30 space-y-4">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="text-xs font-mono font-bold uppercase tracking-wider text-teal-400">
                        Venturimeter Calibration Rig (d1 = 25mm, d2 = 12.5mm)
                      </span>
                      <span className="text-xs font-mono text-slate-400">
                        Differential Mercury Manometer (Sm = 13.6)
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <div className="p-3 rounded-xl bg-black/80 border border-teal-500/40 flex items-center justify-around font-mono">
                          <div className="text-center">
                            <span className="text-[9px] text-slate-400 block uppercase">Manometer Deflection</span>
                            <span className="text-2xl font-black text-teal-400">
                              {simulationResult.manometerDeflectionCm !== undefined ? simulationResult.manometerDeflectionCm.toFixed(1) : 12.4} cm Hg
                            </span>
                          </div>
                          <div className="w-[1px] h-8 bg-white/10" />
                          <div className="text-center">
                            <span className="text-[9px] text-slate-400 block uppercase">Actual Discharge Q_act</span>
                            <span className="text-2xl font-black text-cyan-400">
                              {simulationResult.actualDischargeCm3s !== undefined ? simulationResult.actualDischargeCm3s.toFixed(1) : 240.5} cm³/s
                            </span>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="flex justify-between text-xs font-mono">
                            <span className="text-slate-300">Flow Control Valve (10% to 100%):</span>
                            <span className="text-teal-400 font-bold">{parameters.valveOpeningPercent || 50}%</span>
                          </div>
                          <input
                            type="range"
                            min="10"
                            max="100"
                            step="5"
                            value={parameters.valveOpeningPercent || 50}
                            onChange={(e) => handleParameterChange('valveOpeningPercent', e.target.value)}
                            className="w-full accent-teal-400 cursor-pointer"
                          />
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-black/60 border border-white/10 space-y-2 font-mono text-xs">
                        <div className="flex justify-between border-b border-white/5 pb-1">
                          <span className="text-slate-400">Differential Head H:</span>
                          <span className="text-teal-400 font-bold">{simulationResult.differentialHeadWaterCm || 156.2} cm of H2O</span>
                        </div>
                        <div className="flex justify-between border-b border-white/5 pb-1">
                          <span className="text-slate-400">Theoretical Discharge Q_th:</span>
                          <span className="text-cyan-400 font-bold">{simulationResult.theoreticalDischargeCm3s || 248.0} cm³/s</span>
                        </div>
                        <div className="flex justify-between border-b border-white/5 pb-1">
                          <span className="text-slate-400">Coefficient of Discharge (Cd):</span>
                          <span className="text-emerald-400 font-bold">{simulationResult.dischargeCoefficientCd || 0.97}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 10. COMPUTER SCIENCE ALGORITHM WORKBENCH */}
                {activeExp.engine === 'cs_search_sorting' && (
                  <div className="p-4 rounded-2xl bg-[#0C1425] border border-indigo-500/30 space-y-4">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-400">
                        Array Search & Algorithm Complexity Runtime
                      </span>
                      <span className="text-xs font-mono text-cyan-300">
                        Complexity: {simulationResult.timeComplexity || 'O(log N)'}
                      </span>
                    </div>

                    {/* Array Elements Visualizer */}
                    <div className="flex items-end justify-center gap-1.5 h-24 bg-black/60 p-3 rounded-xl border border-white/10">
                      {[12, 25, 37, 44, 58, 63, 79, 85, 91, 99].map((val, idx) => {
                        const isTarget = val === (parameters.target || 44);
                        return (
                          <div key={idx} className="flex-1 text-center space-y-1">
                            <div 
                              className={`rounded-t transition-all ${
                                isTarget ? 'bg-cyan-400 shadow-[0_0_12px_#06B6D4]' : 'bg-slate-700'
                              }`}
                              style={{ height: `${(val / 100) * 60 + 10}px` }}
                            />
                            <span className={`text-[10px] font-mono block ${isTarget ? 'text-cyan-300 font-bold' : 'text-slate-400'}`}>
                              {val}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-xs">
                      <div className="space-y-1">
                        <span className="text-slate-300">Target Search Element:</span>
                        <input
                          type="number"
                          value={parameters.target || 44}
                          onChange={(e) => handleParameterChange('target', e.target.value)}
                          className="w-full px-3 py-1.5 bg-black/60 border border-white/10 rounded-lg text-cyan-400 font-bold"
                        />
                      </div>
                      <div className="p-2.5 rounded-xl bg-black/60 border border-white/10 flex items-center justify-around">
                        <div className="text-center">
                          <span className="text-[9px] text-slate-400 block">Comparisons:</span>
                          <span className="text-lg font-bold text-emerald-400">{simulationResult.comparisons || 3}</span>
                        </div>
                        <div className="text-center">
                          <span className="text-[9px] text-slate-400 block">Status:</span>
                          <span className="text-xs font-bold text-cyan-400">{simulationResult.isFound !== false ? 'Found in Array' : 'Not Found'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 11. DATABASE SYSTEMS SQL WORKBENCH */}
                {activeExp.engine === 'dbms_sql_queries' && (
                  <div className="p-4 rounded-2xl bg-[#0C1425] border border-purple-500/30 space-y-4 font-mono">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
                        <Database className="w-3.5 h-3.5" />
                        Relational SQL Query Console (SQLite Engine)
                      </span>
                      <span className="text-[10px] text-emerald-400">
                        Query Execution Cost: {simulationResult.queryCost || 12.8}
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-black/80 border border-white/10 text-xs text-cyan-300 space-y-1">
                      <span className="text-slate-500 text-[10px] block">// Relational Join Query:</span>
                      <code>
                        SELECT s.name, s.branch, e.grade, e.attendance_pct<br />
                        FROM students s INNER JOIN enrollments e ON s.roll_no = e.roll_no<br />
                        WHERE s.cgpa &gt;= 8.0 ORDER BY s.cgpa DESC;
                      </code>
                    </div>

                    <div className="p-2.5 rounded-xl bg-black/60 border border-white/10 text-[11px]">
                      <div className="flex justify-between text-slate-400 border-b border-white/10 pb-1 font-bold">
                        <span>STUDENT NAME</span>
                        <span>BRANCH</span>
                        <span>GRADE</span>
                        <span>ATTENDANCE</span>
                      </div>
                      <div className="space-y-1 pt-1 text-slate-300">
                        <div className="flex justify-between"><span>Rahul Sharma</span><span className="text-cyan-400">CSE</span><span className="text-emerald-400 font-bold">A+</span><span>94%</span></div>
                        <div className="flex justify-between"><span>Ananya Reddy</span><span className="text-purple-400">ECE</span><span className="text-emerald-400 font-bold">A</span><span>88%</span></div>
                        <div className="flex justify-between"><span>Vikram Varma</span><span className="text-amber-400">ME</span><span className="text-emerald-400 font-bold">A</span><span>91%</span></div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 12. AI & MACHINE LEARNING WORKBENCH */}
                {activeExp.engine === 'ai_linear_regression' && (
                  <div className="p-4 rounded-2xl bg-[#0C1425] border border-fuchsia-500/30 space-y-4">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="text-xs font-mono font-bold uppercase tracking-wider text-fuchsia-400">
                        Linear Regression Gradient Descent Optimizer
                      </span>
                      <span className="text-xs font-mono text-emerald-400">
                        MSE Loss: {simulationResult.mseLoss || 0.042}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-3 font-mono text-xs">
                        <div className="space-y-1">
                          <div className="flex justify-between">
                            <span className="text-slate-300">Training Epochs:</span>
                            <span className="text-fuchsia-400 font-bold">{parameters.epochs || 25}</span>
                          </div>
                          <input
                            type="range"
                            min="1"
                            max="100"
                            step="1"
                            value={parameters.epochs || 25}
                            onChange={(e) => handleParameterChange('epochs', e.target.value)}
                            className="w-full accent-fuchsia-400 cursor-pointer"
                          />
                        </div>
                        <div className="p-3 rounded-xl bg-black/60 border border-white/10 space-y-1">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Learned Slope (m):</span>
                            <span className="text-cyan-400 font-bold">{simulationResult.slopeM || 1.94}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Intercept (c):</span>
                            <span className="text-purple-400 font-bold">{simulationResult.interceptC || 0.52}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">R² Score:</span>
                            <span className="text-emerald-400 font-bold">{simulationResult.rSquared || 0.98}</span>
                          </div>
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-black/80 border border-white/10 flex items-center justify-center">
                        <svg className="w-full h-32" viewBox="0 0 200 100">
                          {/* Scatter dots */}
                          {[
                            [20, 80], [40, 65], [60, 55], [80, 48], [100, 35],
                            [120, 30], [140, 20], [160, 15], [180, 10]
                          ].map(([x, y], idx) => (
                            <circle key={idx} cx={x} cy={y} r="3" fill="#D946EF" />
                          ))}
                          {/* Regression Line */}
                          <line x1="15" y1="85" x2="185" y2="8" stroke="#06B6D4" strokeWidth="2" />
                        </svg>
                      </div>
                    </div>
                  </div>
                )}

                {/* 13. CIVIL CONCRETE SLUMP WORKBENCH */}
                {activeExp.engine === 'civil_concrete_slump' && (
                  <div className="p-4 rounded-2xl bg-[#0C1425] border border-emerald-500/30 space-y-4">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
                        Standard Abrams Slump Cone Test (IS: 1199)
                      </span>
                      <span className="text-xs font-mono text-slate-400">
                        Cone Height = 300 mm
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-3 font-mono text-xs">
                        <div className="space-y-1">
                          <div className="flex justify-between">
                            <span className="text-slate-300">Water-Cement Ratio (w/c):</span>
                            <span className="text-emerald-400 font-bold">{parameters.waterCementRatio || 0.50}</span>
                          </div>
                          <input
                            type="range"
                            min="0.35"
                            max="0.65"
                            step="0.05"
                            value={parameters.waterCementRatio || 0.50}
                            onChange={(e) => handleParameterChange('waterCementRatio', e.target.value)}
                            className="w-full accent-emerald-400 cursor-pointer"
                          />
                        </div>
                        <div className="p-3 rounded-xl bg-black/60 border border-white/10 space-y-1">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Slump Subsidence:</span>
                            <span className="text-cyan-400 font-bold">{simulationResult.slumpMm || 75} mm</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Workability Degree:</span>
                            <span className="text-amber-300 font-bold">{simulationResult.workabilityDegree || 'Medium'}</span>
                          </div>
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-black/80 border border-white/10 text-xs font-mono space-y-2">
                        <span className="text-slate-400 block text-[10px] uppercase font-bold">Field Application:</span>
                        <p className="text-slate-300 text-[11px] leading-relaxed">
                          {simulationResult.recommendedApplication || 'Beams, columns and normal reinforced concrete sections.'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* 14. IOT & EMBEDDED ULTRASONIC WORKBENCH */}
                {activeExp.engine === 'iot_ultrasonic_telemetry' && (
                  <div className="p-4 rounded-2xl bg-[#0C1425] border border-amber-500/30 space-y-4 font-mono">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                        <Radio className="w-3.5 h-3.5" />
                        HC-SR04 Ultrasonic Telemetry & Arduino UNO
                      </span>
                      <span className="text-[10px] text-emerald-400">
                        Echo Pin: 10 • Trig Pin: 9
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-3 text-xs">
                        <div className="space-y-1">
                          <div className="flex justify-between">
                            <span className="text-slate-300">Obstacle Distance (cm):</span>
                            <span className="text-amber-400 font-bold">{parameters.obstacleDistanceCm || 25} cm</span>
                          </div>
                          <input
                            type="range"
                            min="2"
                            max="200"
                            step="2"
                            value={parameters.obstacleDistanceCm || 25}
                            onChange={(e) => handleParameterChange('obstacleDistanceCm', e.target.value)}
                            className="w-full accent-amber-400 cursor-pointer"
                          />
                        </div>
                        <div className="p-2.5 rounded-xl bg-black/60 border border-white/10 text-[11px] space-y-1">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Time-of-Flight:</span>
                            <span className="text-cyan-400 font-bold">{simulationResult.echoDurationUs || 1450} µs</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Computed Distance:</span>
                            <span className="text-emerald-400 font-bold">{simulationResult.calculatedDistanceCm || 25.0} cm</span>
                          </div>
                        </div>
                      </div>

                      {/* 16x2 LCD Display */}
                      <div className="p-3 rounded-xl bg-[#064E3B] border-2 border-emerald-500/40 text-emerald-300 flex flex-col justify-center space-y-1 shadow-lg">
                        <div className="text-[10px] tracking-widest uppercase opacity-75">16x2 I2C LCD SCREEN</div>
                        <div className="text-xs font-black tracking-wider">
                          D: {simulationResult.calculatedDistanceCm || 25.0} cm
                        </div>
                        <div className="text-[10px] font-mono opacity-90">
                          T: {simulationResult.echoDurationUs || 1450} us [OK]
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 15. COMMUNICATION AM MODULATION WORKBENCH */}
                {activeExp.engine === 'comm_am_modulation' && (
                  <div className="p-4 rounded-2xl bg-[#0C1425] border border-cyan-500/30 space-y-4 font-mono">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                        Amplitude Modulator & Envelope Detector
                      </span>
                      <span className="text-[10px] text-amber-300 font-bold">
                        Modulation Index m = {simulationResult.modulationIndex || 0.50}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-3 text-xs">
                        <div className="space-y-1">
                          <div className="flex justify-between">
                            <span className="text-slate-300">Message Amplitude Am (V):</span>
                            <span className="text-cyan-400 font-bold">{parameters.messageAmplitude || 2.5} V</span>
                          </div>
                          <input
                            type="range"
                            min="0.5"
                            max="8.0"
                            step="0.5"
                            value={parameters.messageAmplitude || 2.5}
                            onChange={(e) => handleParameterChange('messageAmplitude', e.target.value)}
                            className="w-full accent-cyan-400 cursor-pointer"
                          />
                        </div>
                        <div className="p-2.5 rounded-xl bg-black/60 border border-white/10 text-[11px] space-y-1">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Carrier V_max:</span>
                            <span className="text-emerald-400 font-bold">{simulationResult.vMax || 7.5} V</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Carrier V_min:</span>
                            <span className="text-amber-400 font-bold">{simulationResult.vMin || 2.5} V</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Status:</span>
                            <span className="text-cyan-300 font-bold">{simulationResult.envelopeCondition || 'Under-Modulation'}</span>
                          </div>
                        </div>
                      </div>

                      {/* Oscilloscope Waveform */}
                      <div className="p-3 rounded-xl bg-black/90 border border-cyan-500/30 flex items-center justify-center">
                        <svg className="w-full h-28" viewBox="0 0 200 80">
                          {/* Grid */}
                          <line x1="0" y1="40" x2="200" y2="40" stroke="#1E293B" strokeWidth="1" />
                          <line x1="100" y1="0" x2="100" y2="80" stroke="#1E293B" strokeWidth="1" />
                          {/* Modulated Envelope Path */}
                          <path
                            d="M 0 40 Q 25 15 50 40 T 100 40 T 150 40 T 200 40"
                            fill="none"
                            stroke="#06B6D4"
                            strokeWidth="2"
                          />
                          <path
                            d="M 0 40 Q 25 65 50 40 T 100 40 T 150 40 T 200 40"
                            fill="none"
                            stroke="#06B6D4"
                            strokeWidth="2"
                          />
                        </svg>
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

                {/* Interactive Inquiries to AI Lab Mentor */}
                <div className="pt-2 border-t border-white/10 space-y-1.5">
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">
                    Quick Inquiries to AI Mentor:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {[
                      { q: 'How to minimize error?', a: 'Keep patch cord connections short to avoid contact resistance, verify zero-setting on meters before powering on, and record readings within the linear elastic or linear ohmic domain.' },
                      { q: 'Explain curve slope', a: 'From physical laws, the slope of V vs I represents Resistance R (in Ohms), whereas I vs V represents Conductance G. In stress-strain, the elastic slope is Young\'s Modulus E.' },
                      { q: 'Viva question hint', a: activeExp.vivaQuestions?.[0]?.question || 'Why is an ammeter connected in series and a voltmeter in parallel?' }
                    ].map((item, iIdx) => (
                      <button
                        key={iIdx}
                        onClick={() => {
                          setActiveAiPrompt(item);
                          if (isVoiceEnabled && 'speechSynthesis' in window) {
                            window.speechSynthesis.cancel();
                            const u = new SpeechSynthesisUtterance(item.a);
                            window.speechSynthesis.speak(u);
                          }
                        }}
                        className="px-2 py-1 rounded bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 text-[10px] font-mono border border-cyan-500/20 transition-all cursor-pointer text-left"
                      >
                        {item.q}
                      </button>
                    ))}
                  </div>

                  {activeAiPrompt && (
                    <div className="p-2.5 rounded-xl bg-cyan-950/40 border border-cyan-500/40 text-[11px] text-cyan-200 space-y-1 animate-fade-in mt-1.5">
                      <div className="flex items-center justify-between text-[10px] font-bold text-cyan-400 font-mono">
                        <span>Lumina Explanation:</span>
                        <button onClick={() => setActiveAiPrompt(null)} className="text-slate-400 hover:text-white cursor-pointer">✕</button>
                      </div>
                      <p className="leading-relaxed font-sans">{activeAiPrompt.a}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 2. LIVE DYNAMIC SCIENTIFIC GRAPH PLOTTER (Domain-Aware) */}
            <div className="p-5 rounded-3xl bg-[#0B132B]/80 border border-white/10 shadow-xl space-y-3">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <BarChart2 className="w-4 h-4 text-cyan-400" />
                  Dynamic Characteristic Plot
                </span>
                <span className="text-[10px] font-mono text-cyan-400 font-bold">
                  {activeExp.engine === 'chemistry_titration' || activeExp.engine === 'chemistry_edta'
                    ? 'pH / Titration S-Curve'
                    : activeExp.engine === 'mechanical_utm'
                    ? 'Stress-Strain (σ-ε) Curve'
                    : activeExp.engine === 'os_cpu_scheduling'
                    ? 'Process Performance Bar'
                    : activeExp.engine === 'physics_laser_diffraction'
                    ? 'Diffraction Intensity I(θ)'
                    : activeExp.engine === 'fluid_venturimeter'
                    ? 'Q_act vs √h Calibration'
                    : activeExp.engine === 'ai_linear_regression'
                    ? 'MSE Loss vs Epochs'
                    : 'V vs I Characteristic'}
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

                  {/* DOMAIN-SPECIFIC THEORETICAL PATHS */}
                  {activeExp.engine === 'mechanical_utm' ? (
                    <>
                      {/* Stress-strain curve: linear elastic -> yield plateau -> strain hardening -> necking -> fracture */}
                      <path
                        d="M 30 140 L 75 70 Q 85 75 95 68 Q 150 30 195 25 Q 230 24 250 50"
                        fill="none"
                        stroke="#F97316"
                        strokeWidth="2"
                      />
                      <text x="260" y="152" fill="#94A3B8" fontSize="8" textAnchor="end">Strain (ε) →</text>
                      <text x="25" y="15" fill="#94A3B8" fontSize="8" textAnchor="middle">↑ σ</text>
                    </>
                  ) : activeExp.engine === 'chemistry_titration' || activeExp.engine === 'chemistry_edta' ? (
                    <>
                      {/* Sigmoid Titration Curve */}
                      <path
                        d="M 30 135 C 90 132, 130 125, 145 80 C 160 35, 190 28, 260 25"
                        fill="none"
                        stroke="#10B981"
                        strokeWidth="2"
                      />
                      <line x1="145" y1="20" x2="145" y2="140" stroke="#06B6D4" strokeWidth="1" strokeDasharray="3,3" />
                      <text x="260" y="152" fill="#94A3B8" fontSize="8" textAnchor="end">V_titrant (mL) →</text>
                      <text x="25" y="15" fill="#94A3B8" fontSize="8" textAnchor="middle">↑ pH</text>
                    </>
                  ) : activeExp.engine === 'physics_laser_diffraction' ? (
                    <>
                      {/* Central + Secondary Diffraction Intensity Peaks */}
                      <path
                        d="M 30 140 Q 50 135 65 140 Q 95 120 120 140 Q 150 20 180 140 Q 205 120 235 140 Q 250 135 270 140"
                        fill="none"
                        stroke="#A855F7"
                        strokeWidth="2"
                      />
                      <text x="260" y="152" fill="#94A3B8" fontSize="8" textAnchor="end">Displacement (cm) →</text>
                      <text x="25" y="15" fill="#94A3B8" fontSize="8" textAnchor="middle">↑ I</text>
                    </>
                  ) : activeExp.engine === 'os_cpu_scheduling' ? (
                    <>
                      {/* TAT vs WT Bar Visualizer */}
                      <rect x="50" y="60" width="22" height="80" rx="3" fill="#06B6D4" />
                      <rect x="75" y="100" width="22" height="40" rx="3" fill="#10B981" />
                      <rect x="120" y="80" width="22" height="60" rx="3" fill="#06B6D4" />
                      <rect x="145" y="115" width="22" height="25" rx="3" fill="#10B981" />
                      <rect x="190" y="40" width="22" height="100" rx="3" fill="#06B6D4" />
                      <rect x="215" y="85" width="22" height="55" rx="3" fill="#10B981" />
                      <text x="67" y="152" fill="#94A3B8" fontSize="8" textAnchor="middle">P1</text>
                      <text x="137" y="152" fill="#94A3B8" fontSize="8" textAnchor="middle">P2</text>
                      <text x="207" y="152" fill="#94A3B8" fontSize="8" textAnchor="middle">P3</text>
                      <text x="25" y="15" fill="#94A3B8" fontSize="8" textAnchor="middle">↑ ms</text>
                    </>
                  ) : activeExp.engine === 'fluid_venturimeter' ? (
                    <>
                      {/* Q_act vs √h Calibration Line */}
                      <line x1="30" y1="140" x2="250" y2="35" stroke="#14B8A6" strokeWidth="2" strokeDasharray="3,3" />
                      <text x="260" y="152" fill="#94A3B8" fontSize="8" textAnchor="end">√h (cm^0.5) →</text>
                      <text x="25" y="15" fill="#94A3B8" fontSize="8" textAnchor="middle">↑ Q</text>
                    </>
                  ) : activeExp.engine === 'ai_linear_regression' ? (
                    <>
                      {/* Exponential Loss Curve */}
                      <path
                        d="M 30 30 Q 80 120 250 135"
                        fill="none"
                        stroke="#D946EF"
                        strokeWidth="2"
                      />
                      <text x="260" y="152" fill="#94A3B8" fontSize="8" textAnchor="end">Epochs →</text>
                      <text x="25" y="15" fill="#94A3B8" fontSize="8" textAnchor="middle">↑ Loss</text>
                    </>
                  ) : (
                    <>
                      {/* Theoretical Linear Slope Line for Ohm's Law / Circuits */}
                      <line x1="30" y1="140" x2="250" y2="30" stroke="#06B6D4" strokeWidth="1.5" strokeDasharray="4,4" />
                      <text x="260" y="152" fill="#94A3B8" fontSize="8" textAnchor="end">I (mA) →</text>
                      <text x="25" y="15" fill="#94A3B8" fontSize="8" textAnchor="middle">↑ V</text>
                    </>
                  )}

                  {/* Experimental Plot Points from Observations */}
                  {observations.map((obs, idx) => {
                    const cx = Math.min(265, 30 + (idx / Math.max(1, observations.length - 1)) * 220);
                    const cy = Math.max(25, 140 - Math.min(110, (idx + 1) * 18));
                    return (
                      <g key={idx}>
                        <circle cx={cx} cy={cy} r="4" fill="#F59E0B" stroke="#080D1A" strokeWidth="1.5" />
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pt-1">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-cyan-400" />
                  Theoretical Characteristic
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  Recorded Data Points ({observations.length})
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

              {/* Drawer Search & Regulation Bar */}
              <div className="space-y-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={drawerSearch}
                    onChange={e => setDrawerSearch(e.target.value)}
                    placeholder="Search by experiment title, lab or subject code..."
                    className="w-full pl-9 pr-8 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-sans"
                  />
                  {drawerSearch && (
                    <button
                      onClick={() => setDrawerSearch('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Regulation Filter */}
                <div className="flex items-center gap-1 overflow-x-auto pb-1 text-[10px] font-mono">
                  <span className="text-slate-500 shrink-0">Reg:</span>
                  {[
                    { id: 'all', label: 'All Regs' },
                    { id: 'scheme_2026', label: 'Scheme 2026 (I Year)' },
                    { id: 'scheme_2023', label: 'Scheme 2023 (II Year)' }
                  ].map(r => (
                    <button
                      key={r.id}
                      onClick={() => setDrawerRegulation(r.id)}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap cursor-pointer transition-all ${
                        drawerRegulation === r.id
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                          : 'bg-white/5 text-slate-400 hover:text-white'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Branch Filter Pills */}
              <div className="flex flex-wrap gap-1.5 pb-2 border-b border-white/10 max-h-36 overflow-y-auto">
                {ENGINEERING_BRANCHES.map(b => (
                  <button
                    key={b.id}
                    onClick={() => setSelectedBranch(b.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      selectedBranch === b.id
                        ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
                        : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {b.shortLabel || b.name}
                  </button>
                ))}
              </div>

              {/* Experiments List */}
              <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
                {filteredExperiments.length === 0 ? (
                  <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 text-center space-y-2">
                    <p className="text-xs text-slate-400">
                      No simulations matching <strong className="text-cyan-400">"{drawerSearch}"</strong> in this category.
                    </p>
                    <button
                      onClick={() => {
                        setShowCatalogDrawer(false);
                        setShowManifestModal(true);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-xs font-bold hover:bg-cyan-500/30 transition-all cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Search 246 Experiments in GPREC Ledger</span>
                    </button>
                  </div>
                ) : (
                  filteredExperiments.map(exp => (
                    <button
                      key={exp.id}
                      onClick={() => {
                        setSelectedExperimentId(exp.id);
                        if (exp.courseCode) setDockSelectedLabCode(exp.courseCode);
                        setShowCatalogDrawer(false);
                      }}
                      className={`w-full p-3 rounded-xl text-left border transition-all cursor-pointer space-y-1.5 ${
                        selectedExperimentId === exp.id
                          ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-lg shadow-cyan-500/10'
                          : 'bg-white/[0.02] border-white/10 hover:bg-white/5 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono">
                        <span className="text-cyan-400 font-bold">{exp.subject}</span>
                        <span className="text-slate-500">{exp.estimatedTimeMin} mins</span>
                      </div>
                      <h5 className="text-xs font-bold leading-snug">{exp.title}</h5>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
                        <span className="px-1.5 py-0.2 rounded bg-white/5 border border-white/5">
                          {exp.regulation}
                        </span>
                        <span>•</span>
                        <span className="text-emerald-400 font-semibold">{exp.difficulty}</span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Drawer Footer with Link to Official GPREC Ledger */}
            <div className="pt-4 border-t border-white/10 space-y-2">
              <button
                onClick={() => {
                  setShowCatalogDrawer(false);
                  setShowManifestModal(true);
                }}
                className="w-full p-2.5 rounded-xl bg-gradient-to-r from-cyan-500/10 to-blue-500/10 hover:from-cyan-500/20 hover:to-blue-500/20 border border-cyan-500/30 text-xs font-bold text-cyan-300 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span>Open GPREC Syllabus Ledger (34 Labs • 246 Exps)</span>
              </button>
              <div className="text-center text-[10px] font-mono text-slate-500">
                Lumixora Virtual Labs • All 20+ Engineering Disciplines Supported
              </div>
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
                        <button
                          onClick={() => handleLaunchFromManifest(lab, lab.experiments?.[0])}
                          className="px-3 py-1 rounded-lg bg-gradient-to-r from-cyan-500/20 to-blue-500/20 hover:from-cyan-500/30 hover:to-blue-500/30 border border-cyan-500/40 text-[11px] font-mono font-bold text-cyan-300 flex items-center gap-1.5 transition-all cursor-pointer shadow-sm shadow-cyan-500/10"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                          <span>Launch Lab</span>
                        </button>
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
                            onClick={() => handleLaunchFromManifest(lab, exp)}
                            className={`p-2 rounded-lg border text-[11px] flex items-start gap-2 cursor-pointer transition-all group ${
                              selectedExperimentId === exp.id
                                ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-md shadow-cyan-500/20'
                                : 'bg-black/40 border-white/5 hover:border-cyan-500/40 hover:bg-cyan-500/10 text-slate-300'
                            }`}
                          >
                            <span className={`w-4 h-4 rounded-full font-mono text-[9px] font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                              selectedExperimentId === exp.id
                                ? 'bg-cyan-400 text-slate-950'
                                : 'bg-cyan-500/20 text-cyan-400 group-hover:bg-cyan-500 group-hover:text-slate-950'
                            }`}>
                              {exp.no}
                            </span>
                            <span className="leading-snug group-hover:text-white">{exp.title}</span>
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

      {/* 9. REALITY VS THEORETICAL COMPARISON MODAL */}
      {showRealityModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full max-w-2xl bg-[#0B132B] border border-emerald-500/40 rounded-3xl p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold text-white">
                  Reality vs Theoretical Physics Comparison
                </h3>
              </div>
              <button
                onClick={() => setShowRealityModal(false)}
                className="p-1 rounded-lg bg-white/5 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-black/40 border border-white/5 text-xs text-slate-300 leading-relaxed font-sans">
              In real physical college laboratories, component tolerances, ambient temperature coefficients, contact resistances, and instrument resolution limit ideal theoretical calculations.
            </div>

            {/* Comparison Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center font-mono text-xs">
              <div className="p-3 rounded-xl bg-black/60 border border-cyan-500/30">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Ideal Theoretical:</span>
                <span className="text-lg font-black text-cyan-300 mt-1 block">
                  {realityMetrics.theoreticalVal} {realityMetrics.unit}
                </span>
                <span className="text-[9px] text-slate-500">Pure Formula</span>
              </div>
              <div className="p-3 rounded-xl bg-black/60 border border-emerald-500/30">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Simulated Experimental:</span>
                <span className="text-lg font-black text-emerald-300 mt-1 block">
                  {realityMetrics.simulatedVal} {realityMetrics.unit}
                </span>
                <span className="text-[9px] text-slate-500">Real Hardware Reading</span>
              </div>
              <div className="p-3 rounded-xl bg-black/60 border border-amber-500/30">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Relative Error (δ):</span>
                <span className="text-lg font-black text-amber-300 mt-1 block">
                  {realityMetrics.errorPercent}%
                </span>
                <span className="text-[9px] text-slate-500">Tolerance: &lt; {realityMetrics.toleranceLimit}</span>
              </div>
              <div className="p-3 rounded-xl bg-black/60 border border-purple-500/30">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">University Rating:</span>
                <span className="text-sm font-black text-purple-300 mt-1.5 block">
                  {parseFloat(realityMetrics.errorPercent) < 2.0 ? 'Outstanding (O)' : parseFloat(realityMetrics.errorPercent) < 5.0 ? 'Pass (A+)' : 'Acceptable'}
                </span>
                <span className="text-[9px] text-slate-500">Academic Standard</span>
              </div>
            </div>

            {/* Root Cause Physical Explanation */}
            <div className="p-4 rounded-2xl bg-black/60 border border-white/10 space-y-1.5">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                Physical Cause of Deviation in College Lab:
              </span>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                {realityMetrics.physicalReason}
              </p>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowRealityModal(false)}
                className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer shadow-lg shadow-emerald-500/20"
              >
                Close Comparison
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 10. PRACTICAL EXAMINATION SCORECARD MODAL */}
      {showExamScorecard && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full max-w-xl bg-[#090E1D] border border-amber-500/50 rounded-3xl p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 font-bold">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400">
                    G. Pulla Reddy Engineering College (Autonomous)
                  </span>
                  <h3 className="text-base font-black text-white">
                    Practical Examination Assessment Sheet
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setShowExamScorecard(false)}
                className="p-1 rounded-lg bg-white/5 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scorecard Table */}
            <div className="space-y-2 font-mono text-xs">
              <div className="flex justify-between p-2.5 rounded-xl bg-black/60 border border-white/5">
                <span className="text-slate-300">1. Apparatus Assembly & Wiring:</span>
                <span className="text-cyan-400 font-bold">{examScore.setupMarks} / 20 Marks</span>
              </div>
              <div className="flex justify-between p-2.5 rounded-xl bg-black/60 border border-white/5">
                <span className="text-slate-300">2. Observations & Procedure ({observations.length} pts):</span>
                <span className="text-cyan-400 font-bold">{examScore.procedureMarks} / 40 Marks</span>
              </div>
              <div className="flex justify-between p-2.5 rounded-xl bg-black/60 border border-white/5">
                <span className="text-slate-300">3. Experimental Precision & Error Minimization:</span>
                <span className="text-cyan-400 font-bold">{examScore.accuracyMarks} / 20 Marks</span>
              </div>
              <div className="flex justify-between p-2.5 rounded-xl bg-black/60 border border-white/5">
                <span className="text-slate-300">4. Viva Voce Conceptual Understanding:</span>
                <span className="text-cyan-400 font-bold">{examScore.vivaMarks} / 20 Marks</span>
              </div>
            </div>

            {/* Total Marks & Grade */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 to-purple-500/10 border border-amber-500/30 flex items-center justify-between">
              <div>
                <span className="text-xs font-mono text-slate-400 block uppercase">Total Aggregated Score:</span>
                <span className="text-3xl font-black text-amber-300 tracking-wider font-mono">
                  {examScore.totalMarks} / 100
                </span>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono text-slate-400 block uppercase">Performance Grade:</span>
                <span className="text-3xl font-black text-emerald-400 font-mono">
                  Grade {examScore.grade}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  window.print();
                }}
                className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Print Examination Scorecard</span>
              </button>
              <button
                onClick={() => setShowExamScorecard(false)}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
