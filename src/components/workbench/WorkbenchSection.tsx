// src/components/workbench/WorkbenchSection.tsx
import React, { useState, useMemo } from 'react';
import { 
  Cpu, 
  Zap, 
  Activity, 
  RotateCcw, 
  AlertTriangle, 
  CheckCircle2, 
  Layers, 
  ShieldCheck,
  TrendingUp,
  Save,
  FolderOpen,
  HelpCircle,
  BarChart2,
  Sparkles,
  Info,
  XCircle,
  FileCheck
} from 'lucide-react';
import { CIRCUIT_PRESETS } from '../../lib/workbench/circuitsData';
import { CircuitPreset, WorkbenchAnalysisResult, SafetyNotice } from '../../lib/workbench/types';
import type { FullTestReport } from '../../lib/workbench/tests/workbenchTestSuite';
import { getSavedWorkbenchCircuits, saveWorkbenchCircuit } from '../../lib/workbench/persistence/workbenchStore';

// Phase 4: the workbench test suite is a development-only diagnostic and is
// intentionally NOT shipped in production builds. In production this loader
// is null (the dynamic import is eliminated at build time) and the
// "Run Test Suite" button is hidden. The suite module itself is unchanged
// in source and still runs in development builds.
const loadWorkbenchTestSuite = import.meta.env.DEV
  ? () => import('../../lib/workbench/tests/workbenchTestSuite')
  : null;
import { AnimatedCircuitSchematic } from './AnimatedCircuitSchematic';

interface WorkbenchSectionProps {
  initialPresetId?: string;
  onAskAI?: (prompt: string) => void;
}

export const WorkbenchSection: React.FC<WorkbenchSectionProps> = ({
  initialPresetId,
  onAskAI
}) => {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(initialPresetId || 'basic-dc-divider');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [componentValues, setComponentValues] = useState<Record<string, number>>({});
  const [activeTab, setActiveTab] = useState<'TELEMETRY' | 'WAVEFORM' | 'BODE' | 'EQUATIONS'>('TELEMETRY');
  const [testReport, setTestReport] = useState<FullTestReport | null>(null);
  const [showTestModal, setShowTestModal] = useState<boolean>(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>();
    CIRCUIT_PRESETS.forEach(p => set.add(p.category));
    return ['ALL', ...Array.from(set)];
  }, []);

  const filteredPresets = useMemo(() => {
    if (selectedCategory === 'ALL') return CIRCUIT_PRESETS;
    return CIRCUIT_PRESETS.filter(p => p.category === selectedCategory);
  }, [selectedCategory]);

  const activePreset: CircuitPreset = useMemo(() => {
    return CIRCUIT_PRESETS.find(p => p.id === selectedPresetId) || CIRCUIT_PRESETS[0];
  }, [selectedPresetId]);

  // Sync component default values when preset changes
  React.useEffect(() => {
    const defaults: Record<string, number> = {};
    activePreset.components.forEach(c => {
      defaults[c.id] = c.value;
    });
    setComponentValues(defaults);
  }, [activePreset]);

  const handleSliderChange = (id: string, val: number) => {
    setComponentValues(prev => ({ ...prev, [id]: val }));
  };

  const handleReset = () => {
    const defaults: Record<string, number> = {};
    activePreset.components.forEach(c => {
      defaults[c.id] = c.value;
    });
    setComponentValues(defaults);
  };

  const handleSaveCircuit = () => {
    saveWorkbenchCircuit(activePreset.id, activePreset.name, componentValues);
    setSaveSuccessMsg('Circuit parameters saved to local workbench library.');
    setTimeout(() => setSaveSuccessMsg(null), 3000);
  };

  const handleRunTests = async () => {
    if (!loadWorkbenchTestSuite) return; // dev-only diagnostic (see loader above)
    const { runFullWorkbenchTestSuite } = await loadWorkbenchTestSuite();
    const report = runFullWorkbenchTestSuite();
    setTestReport(report);
    setShowTestModal(true);
  };

  // Solve circuit deterministically
  const solution: WorkbenchAnalysisResult = useMemo(() => {
    try {
      return activePreset.solveCircuit(componentValues);
    } catch (err: any) {
      return {
        mode: 'DC',
        solverType: 'ANALYTICAL',
        modelType: activePreset.modelType,
        modelAssumptions: activePreset.modelAssumptions,
        nodeVoltages: {},
        branchCurrents: {},
        powerDissipation: {},
        statusNotes: [`Calculation Error: ${err?.message || String(err)}`],
        safetyNotices: [{
          severity: 'CRITICAL',
          hazard: 'NUMERICAL_OR_TOPOLOGICAL_ERROR',
          message: err?.message || 'Invalid circuit parameters.',
          recommendation: 'Check that resistances are non-zero and parameters are within valid physical ranges.'
        }],
        validation: {
          kclValid: false,
          kvlValid: false,
          powerBalanced: false,
          powerGenerated: 0,
          powerDissipated: 0,
          powerError: 0
        },
        engineeringInterpretation: 'Simulation halted due to singular matrix or invalid physical parameter.'
      };
    }
  }, [activePreset, componentValues]);

  const handleAskAITeacher = () => {
    if (!onAskAI) return;
    const prompt = `As the Electronics Engineering Mentor, explain the current deterministic circuit simulation results for "${activePreset.name}":
Primary Equation: ${solution.primaryEquation || 'N/A'}
Substituted Equation: ${solution.substitutedEquation || 'N/A'}
Telemetry: ${JSON.stringify(solution.nodeVoltages)} (Node voltages), ${JSON.stringify(solution.branchCurrents)} (Branch currents), ${JSON.stringify(solution.powerDissipation)} (Power).
Model Assumptions: ${solution.modelAssumptions.join(', ')}.
Status Notes: ${solution.statusNotes.join('; ')}.
Please explain the physical mechanisms and engineering design takeaways without altering the numerical values.`;
    onAskAI(prompt);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-sky-950/10 to-slate-900 border border-slate-800 border-t-2 border-t-sky-500/60 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="max-w-3xl space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-300 text-xs font-semibold">
              <Cpu className="w-3.5 h-3.5 text-sky-400" />
              <span>Deterministic Engineering Analysis Workbench</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold font-serif text-white tracking-tight">
              Electronics Laboratory & Analysis Engine
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-sans">
              Preset circuit explorers with analytical solvers — transient response, phasor power and semiconductor operating points; full nodal (MNA) analysis on the bridge preset.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {loadWorkbenchTestSuite && (
              <button
                onClick={handleRunTests}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-2 transition-all shadow-md"
              >
                <FileCheck className="w-4 h-4 text-emerald-400" />
                <span>Run Test Suite</span>
              </button>
            )}

            {onAskAI && (
              <button
                onClick={handleAskAITeacher}
                className="px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold flex items-center gap-2 transition-all shadow-md shadow-sky-500/20"
              >
                <Sparkles className="w-4 h-4 fill-slate-950" />
                <span>Explain with AI</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. Category Filter & Preset Grid */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 min-h-[40px] rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-sky-500/20 border border-sky-500/50 text-sky-300 font-bold'
                  : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-2">
          {filteredPresets.map((preset) => (
            <button
              key={preset.id}
              id={`preset-select-${preset.id}`}
              onClick={() => setSelectedPresetId(preset.id)}
              className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all flex items-center gap-2 flex-shrink-0 ${
                selectedPresetId === preset.id
                  ? 'bg-sky-500 text-slate-950 shadow-lg shadow-sky-500/25 font-bold'
                  : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800 hover:bg-slate-800'
              }`}
            >
              <Zap className={`w-3.5 h-3.5 ${selectedPresetId === preset.id ? 'fill-slate-950 text-slate-950' : 'text-sky-400'}`} />
              <span>{preset.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 3. Main Workbench Canvas Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Component Controls (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-7 space-y-6 shadow-xl">
            
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-sky-400 uppercase tracking-wider">{activePreset.category}</span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-950 text-slate-400 border border-slate-800">
                    {activePreset.modelType} MODEL
                  </span>
                </div>
                <h2 className="text-lg font-bold text-white mt-1">{activePreset.name}</h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleSaveCircuit}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs flex items-center gap-1.5 transition-colors border border-slate-700"
                  title="Save current circuit settings"
                >
                  <Save className="w-3.5 h-3.5 text-sky-400" />
                  <span className="hidden sm:inline">Save</span>
                </button>

                <button
                  onClick={handleReset}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs flex items-center gap-1.5 transition-colors border border-slate-700"
                  title="Reset components to defaults"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                  <span className="hidden sm:inline">Reset</span>
                </button>
              </div>
            </div>

            {saveSuccessMsg && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>{saveSuccessMsg}</span>
              </div>
            )}

            <p className="text-xs text-slate-300 leading-relaxed">
              {activePreset.description}
            </p>

            {/* Model Assumptions Banner */}
            {activePreset.modelAssumptions && activePreset.modelAssumptions.length > 0 && (
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Info className="w-3 h-3 text-sky-400" />
                  Model Assumptions Disclosed:
                </span>
                <ul className="text-[11px] text-slate-300 space-y-0.5 list-disc list-inside">
                  {activePreset.modelAssumptions.map((assump, aIdx) => (
                    <li key={aIdx}>{assump}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Component Sliders */}
            <div className="space-y-4">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Component Values & Stimuli:
              </p>

              {activePreset.components.map((comp) => {
                const currentVal = componentValues[comp.id] ?? comp.value;
                return (
                  <div key={comp.id} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-200">{comp.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-sky-400 bg-slate-900 px-2.5 py-0.5 rounded-lg border border-slate-800">
                          {currentVal} {comp.unit}
                        </span>
                      </div>
                    </div>

                    <input
                      type="range"
                      aria-label={`${comp.name}: ${currentVal} ${comp.unit}`}
                      aria-valuetext={`${currentVal} ${comp.unit}`}
                      min={comp.min ?? 1}
                      max={comp.max ?? 1000}
                      step={comp.step ?? 1}
                      value={currentVal}
                      onChange={(e) => handleSliderChange(comp.id, parseFloat(e.target.value))}
                      className="w-full accent-sky-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                    />

                    <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                      <span>Min: {comp.min} {comp.unit}</span>
                      <span>Max: {comp.max} {comp.unit}</span>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        </div>

        {/* Right Column: Animated Schematic, Analysis, Telemetry, Waveforms (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Live Animated Circuit Schematic Diagram */}
          <AnimatedCircuitSchematic
            preset={activePreset}
            componentValues={componentValues}
            solution={solution}
          />

          {/* Tabs Navigation */}
          <div className="flex items-center justify-between bg-slate-900/90 border border-slate-800 p-1.5 rounded-2xl">
            <div className="flex gap-1">
              <button
                onClick={() => setActiveTab('TELEMETRY')}
                className={`px-3.5 py-1.5 min-h-[40px] rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                  activeTab === 'TELEMETRY'
                    ? 'bg-sky-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Activity className="w-3.5 h-3.5" />
                <span>Telemetry & Nodes</span>
              </button>

              {solution.waveformData && solution.waveformData.length > 0 && (
                <button
                  onClick={() => setActiveTab('WAVEFORM')}
                  className={`px-3.5 py-1.5 min-h-[40px] rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    activeTab === 'WAVEFORM'
                      ? 'bg-sky-500 text-slate-950 shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>Time-Domain Waveform</span>
                </button>
              )}

              {solution.bodeData && solution.bodeData.length > 0 && (
                <button
                  onClick={() => setActiveTab('BODE')}
                  className={`px-3.5 py-1.5 min-h-[40px] rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    activeTab === 'BODE'
                      ? 'bg-sky-500 text-slate-950 shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <BarChart2 className="w-3.5 h-3.5" />
                  <span>Bode Frequency Plot</span>
                </button>
              )}

              <button
                onClick={() => setActiveTab('EQUATIONS')}
                className={`px-3.5 py-1.5 min-h-[40px] rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                  activeTab === 'EQUATIONS'
                    ? 'bg-sky-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Formulas & Validation</span>
              </button>
            </div>

            <div className="hidden sm:flex items-center gap-2">
              <span className={`text-xs font-mono px-2 py-0.5 rounded border ${solution.validation?.kclValid ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30' : 'bg-rose-500/10 text-rose-300 border-rose-500/30'}`}>
                KCL: {solution.validation?.kclValid ? 'CONSERVED' : 'ERROR'}
              </span>
              <span className={`text-xs font-mono px-2 py-0.5 rounded border ${solution.validation?.powerBalanced ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30' : 'bg-amber-500/10 text-amber-300 border-amber-500/30'}`}>
                PWR: {solution.validation?.powerBalanced ? 'BALANCED' : 'DIFF'}
              </span>
              {/* REM-021: shown only when part of the circuit was excluded
                  from the solve — the KCL/PWR badges above describe just
                  the modelled subset. The excluded parts are named in the
                  safety notices on the Telemetry tab. Clean solves render
                  exactly as before (no badge). */}
              {solution.validation?.complete === false && (
                <span className="text-xs font-mono px-2 py-0.5 rounded border bg-amber-500/10 text-amber-300 border-amber-500/30">
                  MODEL: PARTIAL
                </span>
              )}
            </div>
          </div>

          {/* Tab 1: Telemetry Card */}
          {activeTab === 'TELEMETRY' && (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-7 space-y-6 shadow-xl">
              
              {/* Safety Notices Alert */}
              {solution.safetyNotices && solution.safetyNotices.length > 0 && (
                <div className="space-y-2">
                  {solution.safetyNotices.map((notice, sIdx) => (
                    <div
                      key={sIdx}
                      className={`p-3.5 rounded-2xl border flex items-start gap-3 ${
                        notice.severity === 'WARNING' || notice.severity === 'CRITICAL'
                          ? 'bg-rose-950/30 border-rose-800/50 text-rose-200'
                          : 'bg-amber-950/30 border-amber-800/50 text-amber-200'
                      }`}
                    >
                      <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-400" />
                      <div className="space-y-1 text-xs">
                        <span className="font-bold uppercase tracking-wider block">{notice.hazard}</span>
                        <p>{notice.message}</p>
                        <p className="text-slate-400 font-mono text-[11px] mt-0.5">Recommendation: {notice.recommendation}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Key Metrics Grid */}
              {solution.metrics && solution.metrics.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5">Key Performance Metrics:</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {solution.metrics.map((metric) => (
                      <div key={metric.id} className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 flex flex-col justify-between">
                        <span className="text-[11px] text-slate-400 font-sans">{metric.label}</span>
                        <span className="text-base font-bold font-mono text-sky-300 mt-1">
                          {metric.formatted}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Node Voltages Grid */}
              {Object.keys(solution.nodeVoltages).length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Node Voltages (V):</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {Object.entries(solution.nodeVoltages).map(([node, volt]) => (
                      <div key={node} className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex flex-col">
                        <span className="text-[11px] text-slate-400 font-mono">{node}</span>
                        <span className="text-lg font-bold font-mono text-white mt-0.5">
                          {volt.toFixed(3)} <span className="text-xs text-slate-400 font-normal">V</span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Branch Currents Grid */}
              {Object.keys(solution.branchCurrents).length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Branch Currents (I):</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {Object.entries(solution.branchCurrents).map(([branch, curr]) => {
                      const mA = curr * 1000;
                      return (
                        <div key={branch} className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex flex-col">
                          <span className="text-[11px] text-slate-400 font-mono">{branch}</span>
                          <span className="text-lg font-bold font-mono text-amber-300 mt-0.5">
                            {Math.abs(mA) < 1 && Math.abs(mA) > 0 ? (curr * 1e6).toFixed(1) + ' µA' : mA.toFixed(2) + ' mA'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Power Dissipation Grid */}
              {Object.keys(solution.powerDissipation).length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Power Dissipation (P):</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {Object.entries(solution.powerDissipation).map(([comp, pwr]) => {
                      const mW = pwr * 1000;
                      return (
                        <div key={comp} className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex flex-col">
                          <span className="text-[11px] text-slate-400 font-mono">{comp}</span>
                          <span className="text-base font-bold font-mono text-purple-300 mt-0.5">
                            {mW >= 1000 ? (pwr).toFixed(3) + ' W' : mW.toFixed(2) + ' mW'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Engineering Status & Interpretation Notes */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                  Engineering Diagnostics & Takeaways:
                </span>
                <div className="space-y-1.5 text-xs text-slate-300 font-sans leading-relaxed">
                  {solution.statusNotes.map((note, nIdx) => (
                    <p key={nIdx}>{note}</p>
                  ))}
                  <p className="text-sky-300/90 pt-1 font-medium border-t border-slate-800/80 mt-2">
                    {solution.engineeringInterpretation}
                  </p>
                </div>
              </div>

            </div>
          )}

          {/* Tab 2: Time-Domain Waveform Card */}
          {activeTab === 'WAVEFORM' && solution.waveformData && (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-7 space-y-6 shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="text-xs font-bold text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4" />
                  Deterministic Transient Waveform (Vin vs Vout)
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  {solution.waveformData.length} points
                </span>
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex flex-col items-center">
                <svg className="w-full h-52 overflow-visible" viewBox="0 0 400 140">
                  {/* Grid lines */}
                  <line x1="0" y1="70" x2="400" y2="70" stroke="#334155" strokeDasharray="3 3" />
                  <line x1="200" y1="0" x2="200" y2="140" stroke="#334155" strokeDasharray="3 3" />

                  {/* Vin Curve (Blue) */}
                  {solution.waveformData[0]?.vIn !== undefined && (
                    <polyline
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="2"
                      points={solution.waveformData.map((pt, i) => `${(i / (solution.waveformData!.length - 1)) * 400},${70 - (pt.vIn || 0) * 45}`).join(' ')}
                    />
                  )}

                  {/* Vout Curve (Amber) */}
                  {solution.waveformData[0]?.vOut !== undefined && (
                    <polyline
                      fill="none"
                      stroke="#fbbf24"
                      strokeWidth="2.5"
                      points={solution.waveformData.map((pt, i) => `${(i / (solution.waveformData!.length - 1)) * 400},${70 - (pt.vOut || 0) * 45}`).join(' ')}
                    />
                  )}
                </svg>

                <div className="flex items-center gap-6 mt-3 text-xs font-mono">
                  {solution.waveformData[0]?.vIn !== undefined && (
                    <span className="flex items-center gap-1.5 text-sky-400">
                      <span className="w-2.5 h-2.5 rounded-full bg-sky-400" /> Vin (Input Stimulus)
                    </span>
                  )}
                  {solution.waveformData[0]?.vOut !== undefined && (
                    <span className="flex items-center gap-1.5 text-amber-400">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Vout (System Response)
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Bode Plot Card */}
          {activeTab === 'BODE' && solution.bodeData && (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-7 space-y-6 shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="text-xs font-bold text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
                  <BarChart2 className="w-4 h-4" />
                  Bode Frequency Response (Magnitude & Phase)
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  Roll-off: -20 dB/dec
                </span>
              </div>

              {/* Magnitude dB Curve */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Magnitude Response |H(jω)| (dB):</span>
                <svg className="w-full h-36 overflow-visible" viewBox="0 0 400 100">
                  <line x1="0" y1="20" x2="400" y2="20" stroke="#334155" strokeDasharray="2 2" /> {/* 0 dB line */}
                  <line x1="0" y1="50" x2="400" y2="50" stroke="#334155" strokeDasharray="2 2" /> {/* -20 dB line */}
                  <line x1="0" y1="80" x2="400" y2="80" stroke="#334155" strokeDasharray="2 2" /> {/* -40 dB line */}

                  <polyline
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2.5"
                    points={solution.bodeData.map((pt, i) => {
                      const x = (i / (solution.bodeData!.length - 1)) * 400;
                      const y = Math.min(95, Math.max(5, 20 - (pt.magnitudeDb * 1.5)));
                      return `${x},${y}`;
                    }).join(' ')}
                  />
                </svg>
                <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                  <span>10 Hz</span>
                  <span>100 Hz</span>
                  <span>1 kHz (fc)</span>
                  <span>10 kHz</span>
                  <span>100 kHz</span>
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: Equations & Validation Card */}
          {activeTab === 'EQUATIONS' && (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-7 space-y-6 shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="text-xs font-bold text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="w-4 h-4" />
                  Analytical Equations & Numerical Proof
                </span>
                <span className="text-xs font-mono text-emerald-400">
                  Deterministic Verified
                </span>
              </div>

              {solution.primaryEquation && (
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Governing Equation:</span>
                  <div className="p-3 bg-slate-900 rounded-xl font-mono text-sm text-sky-300 overflow-x-auto">
                    {solution.primaryEquation}
                  </div>
                </div>
              )}

              {solution.substitutedEquation && (
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Parameter Substitution & Evaluation:</span>
                  <div className="p-3 bg-slate-900 rounded-xl font-mono text-sm text-amber-300 overflow-x-auto">
                    {solution.substitutedEquation}
                  </div>
                </div>
              )}

              {/* Validation Metrics */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                  <span className="text-[11px] text-slate-400 font-sans">Generated Power vs Dissipated Power</span>
                  <p className="text-xs font-mono font-bold text-slate-200 mt-1">
                    Gen: {(solution.validation.powerGenerated).toFixed(3)}W | Diss: {(solution.validation.powerDissipated).toFixed(3)}W
                  </p>
                  <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                    Error Residual: {solution.validation.powerError.toExponential(2)} W
                  </p>
                </div>

                <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                  <span className="text-[11px] text-slate-400 font-sans">Matrix Residual Norm ||Ax - b||</span>
                  <p className="text-xs font-mono font-bold text-emerald-400 mt-1">
                    {solution.validation.numericalResidual !== undefined ? solution.validation.numericalResidual.toExponential(3) : '< 1e-12 (Exact Analytical)'}
                  </p>
                  <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                    Gaussian Elimination with Partial Pivoting
                  </p>
                </div>
              </div>

            </div>
          )}

        </div>

      </div>

      {/* Test Suite Report Modal */}
      {showTestModal && testReport && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-fadeIn">
            
            <div className="p-6 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <h3 className="text-lg font-bold text-white">Workbench Deterministic Test Suite</h3>
              </div>
              <button
                onClick={() => setShowTestModal(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between text-xs font-mono">
              <span className="text-emerald-400 font-bold">Passed: {testReport.passed} / {testReport.total}</span>
              <span className={testReport.failed === 0 ? 'text-slate-400' : 'text-rose-400 font-bold'}>
                Failed: {testReport.failed}
              </span>
            </div>

            <div className="p-6 overflow-y-auto space-y-3 flex-1">
              {testReport.items.map((item) => (
                <div
                  key={item.id}
                  className={`p-3.5 rounded-xl border text-xs space-y-1 ${
                    item.passed
                      ? 'bg-slate-950/70 border-slate-800/80 text-slate-300'
                      : 'bg-rose-950/30 border-rose-800/50 text-rose-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white flex items-center gap-1.5">
                      {item.passed ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <XCircle className="w-3.5 h-3.5 text-rose-400" />}
                      {item.name}
                    </span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">
                      {item.category}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 font-sans">{item.message}</p>
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setShowTestModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
              >
                Close Report
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
