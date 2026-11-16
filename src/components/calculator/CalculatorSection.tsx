import React, { useState, useEffect } from 'react';
import { 
  Calculator as CalcIcon, 
  Search, 
  Sparkles, 
  Layers, 
  CheckCircle2, 
  AlertCircle, 
  RotateCcw, 
  Copy, 
  ShieldCheck,
  ChevronRight,
  Globe
} from 'lucide-react';
import { FORMULA_REGISTRY } from '../../lib/calculator/formulaRegistry';
import { registry } from '../../lib/calculator/engine';
import { CalculationInput, CalculationEngineResult, FormulaCategory, Unit } from '../../lib/calculator/types';
import { MathRenderer, MathTextRenderer, MathEngineMode, getPreferredMathEngine, setPreferredMathEngine } from '../common/MathRenderer';

interface CalculatorSectionProps {
  initialFormulaId?: string;
  onOpenWorkbenchPreset?: (presetId: string) => void;
}

export const CalculatorSection: React.FC<CalculatorSectionProps> = ({
  initialFormulaId,
  onOpenWorkbenchPreset
}) => {
  const [selectedFormulaId, setSelectedFormulaId] = useState<string>(initialFormulaId || 'ohms_law_v');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [inputValues, setInputValues] = useState<Record<string, { value: number; unit: Unit }>>({});
  const [sigFigs, setSigFigs] = useState<number>(4);
  const [calcResult, setCalcResult] = useState<CalculationEngineResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [mathEngine, setMathEngine] = useState<MathEngineMode>(() => getPreferredMathEngine());

  const handleEngineSwitch = (mode: MathEngineMode) => {
    setMathEngine(mode);
    setPreferredMathEngine(mode);
  };

  useEffect(() => {
    if (initialFormulaId && FORMULA_REGISTRY[initialFormulaId]) {
      setSelectedFormulaId(initialFormulaId);
    }
  }, [initialFormulaId]);

  const activeFormula = FORMULA_REGISTRY[selectedFormulaId] || FORMULA_REGISTRY['ohms_law_v'];

  // Initialize defaults whenever formula changes
  useEffect(() => {
    if (!activeFormula) return;
    const initialInputs: Record<string, { value: number; unit: Unit }> = {};

    activeFormula.variables.forEach(v => {
      // sensible defaults
      let defVal = 10;
      if (v.symbol === 'I' || v.symbol === 'IB' || v.symbol === 'Iled') defVal = 20;
      if (v.symbol === 'V' || v.symbol === 'Vin' || v.symbol === 'Vsupply') defVal = 5;
      if (v.symbol === 'Vled') defVal = 2;
      if (v.symbol === 'R' || v.symbol === 'R1' || v.symbol === 'R2' || v.symbol === 'Rin' || v.symbol === 'Rf') defVal = 10;
      if (v.symbol === 'C') defVal = 100;
      if (v.symbol === 'L') defVal = 10;
      if (v.symbol === 'beta') defVal = 100;
      if (v.symbol === 'N') defVal = 10;
      if (v.symbol === 'Vref') defVal = 3.3;

      initialInputs[v.symbol] = {
        value: defVal,
        unit: v.defaultUnit
      };
    });

    setInputValues(initialInputs);
  }, [selectedFormulaId]);

  // Recalculate automatically when inputs change
  useEffect(() => {
    if (!activeFormula || Object.keys(inputValues).length === 0) return;

    const handler = registry[selectedFormulaId];
    if (handler) {
      const formattedInputs: Record<string, CalculationInput> = {};
      activeFormula.variables.forEach(v => {
        const inp = inputValues[v.symbol];
        if (inp) {
          formattedInputs[v.symbol] = {
            name: v.name,
            value: inp.value,
            unit: inp.unit
          };
        }
      });

      const res = handler.func(formattedInputs, sigFigs);
      setCalcResult(res);
    }
  }, [inputValues, selectedFormulaId, sigFigs]);

  const handleInputChange = (symbol: string, val: number) => {
    setInputValues(prev => ({
      ...prev,
      [symbol]: {
        ...prev[symbol],
        value: val
      }
    }));
  };

  const handleUnitChange = (symbol: string, unit: Unit) => {
    setInputValues(prev => ({
      ...prev,
      [symbol]: {
        ...prev[symbol],
        unit
      }
    }));
  };

  const copyResult = () => {
    if (!calcResult?.record) return;
    navigator.clipboard.writeText(
      `${activeFormula.name}\nResult: ${calcResult.record.engineeringResult}\nSubstitution: ${calcResult.record.substitution}\nSource: ${calcResult.record.sourceCitation || 'Standard Physics'}`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const categories = [
    { id: 'ALL', label: 'All (40+ Formulas)' },
    { id: 'ELECTRICAL_BASICS', label: 'Basics & Power' },
    { id: 'CAPACITORS_TIMING', label: 'Capacitors & Timing' },
    { id: 'RC_RL_FILTERS', label: 'RC/RL Filters' },
    { id: 'RLC_RESONANCE', label: 'RLC Resonance' },
    { id: 'DIODES_LEDS', label: 'Diodes & LEDs' },
    { id: 'TRANSISTORS_BJT_MOSFET', label: 'Transistors (BJT/FET)' },
    { id: 'OP_AMPS', label: 'Op-Amps' },
    { id: 'ADC_DAC', label: 'ADC / DAC' }
  ];

  const formulaList = Object.values(FORMULA_REGISTRY).filter(f => {
    if (selectedCategory !== 'ALL' && f.category !== selectedCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return f.name.toLowerCase().includes(q) || f.description.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-amber-950/30 to-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            <span>Deterministic Local Engineering Engine — Zero Hallucinations</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Engineering Calculation & Analysis Engine
          </h1>
          <p className="text-base sm:text-lg text-slate-300 leading-relaxed font-sans">
            Calculate rigorous circuit parameters with SI unit normalization, mathematical derivation traces, significant figure control, and authentic textbook citations.
          </p>
        </div>
      </div>

      {/* 2. Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Formula Selector & Search (4 Cols) */}
        <div className="lg:col-span-4 space-y-4">
          
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search 40+ formulas..."
              className="w-full bg-slate-900 border border-slate-700 rounded-2xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          {/* Categories Pills */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1 rounded-xl text-[11px] font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-amber-500 text-slate-950 font-bold'
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Formula List */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-2 space-y-1.5 max-h-[580px] overflow-y-auto">
            {formulaList.map((formula) => {
              const isSelected = selectedFormulaId === formula.id;
              return (
                <button
                  key={formula.id}
                  id={`select-formula-${formula.id}`}
                  onClick={() => setSelectedFormulaId(formula.id)}
                  className={`w-full text-left p-3 rounded-xl border transition-all flex flex-col ${
                    isSelected
                      ? 'bg-amber-500/15 border-amber-500/40 text-amber-300 shadow-sm'
                      : 'bg-slate-950/40 border-transparent text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold truncate max-w-[220px]">{formula.name}</span>
                    <ChevronRight className={`w-3.5 h-3.5 ${isSelected ? 'text-amber-400' : 'text-slate-600'}`} />
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono mt-1 truncate">{formula.plainEquation}</span>
                </button>
              );
            })}
          </div>

        </div>

        {/* Right Column: Active Formula Calculator & Trace (8 Cols) */}
        <div className="lg:col-span-8 space-y-6">
          
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
            
            {/* Active Formula Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
              <div>
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                  {activeFormula.category.replace(/_/g, ' ')}
                </span>
                <h2 className="text-2xl font-extrabold text-white mt-1">
                  {activeFormula.name}
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 mt-1">
                  {activeFormula.description}
                </p>
              </div>

              {/* Sig Figs Selector */}
              <div className="flex items-center gap-2 shrink-0 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-xs">
                <span className="text-slate-400">Sig Figs:</span>
                {[3, 4, 6].map(sf => (
                  <button
                    key={sf}
                    onClick={() => setSigFigs(sf)}
                    className={`px-2 py-0.5 rounded font-mono font-bold ${sigFigs === sf ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}
                  >
                    {sf}
                  </button>
                ))}
              </div>
            </div>

            {/* LaTeX / KaTeX / MathJax Equation Hero */}
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-3 shadow-inner">
              <div className="flex items-center justify-between text-[10px] text-slate-400">
                <span className="font-mono uppercase tracking-wider text-amber-400/90 font-semibold">
                  Constitutive Formula (LaTeX • KaTeX • MathJax)
                </span>
                <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded-lg border border-slate-800">
                  {(['auto', 'katex', 'mathjax', 'latex'] as MathEngineMode[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => handleEngineSwitch(mode)}
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase transition-colors ${
                        mathEngine === mode
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-center text-2xl sm:text-3xl text-white font-mono overflow-x-auto py-1">
                <MathRenderer latex={activeFormula.latexEquation} block={true} engine={mathEngine} />
              </div>
            </div>

            {/* Parameter Input Fields Grid */}
            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Input Circuit Variables:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activeFormula.variables.map((variable) => {
                  const currentInp = inputValues[variable.symbol] || { value: 0, unit: variable.defaultUnit };
                  return (
                    <div key={variable.symbol} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-white flex items-center gap-1.5">
                          <span className="font-mono text-amber-400 text-sm">[{variable.symbol}]</span>
                          <span>{variable.name}</span>
                        </label>
                        <span className="text-[10px] text-slate-500">{variable.description}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          id={`calc-input-${variable.symbol}`}
                          type="number"
                          step="any"
                          value={currentInp.value}
                          onChange={(e) => handleInputChange(variable.symbol, parseFloat(e.target.value) || 0)}
                          className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white font-mono font-bold focus:outline-none focus:border-amber-500"
                        />

                        <select
                          value={currentInp.unit}
                          onChange={(e) => handleUnitChange(variable.symbol, e.target.value as Unit)}
                          className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-2 text-xs font-mono font-semibold text-amber-300 focus:outline-none focus:border-amber-500"
                        >
                          {variable.acceptedUnits.map((u) => (
                            <option key={u} value={u}>{u}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Computed Results Hero Card */}
            {calcResult?.record && (
              <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border border-emerald-500/40 rounded-2xl p-6 shadow-xl space-y-4">
                
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Exact Deterministic Output
                  </span>

                  <button
                    onClick={copyResult}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <div className="text-center py-2">
                  <div className="text-3xl sm:text-4xl font-extrabold text-emerald-300 font-mono tracking-tight">
                    {calcResult.record.engineeringResult}
                  </div>
                  <p className="text-xs text-slate-400 mt-1 font-mono">
                    Raw SI: {calcResult.record.result} | Scientific: {calcResult.record.scientificResult}
                  </p>
                </div>

                {/* Model & Assumptions (Engineering Mandate) */}
                <div className="pt-4 border-t border-slate-800 space-y-3">
                  <p className="text-xs font-semibold text-sky-400 uppercase tracking-wider">
                    Model & Assumptions:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
                      <span className="font-bold text-slate-300">Analytical Model</span>
                      <p className="text-slate-400">{activeFormula.name}</p>
                    </div>
                    {activeFormula.assumptions && activeFormula.assumptions.length > 0 && (
                      <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
                        <span className="font-bold text-slate-300">Assumptions</span>
                        <ul className="list-disc list-inside text-slate-400">
                          {activeFormula.assumptions.map((a, i) => <li key={i}>{a}</li>)}
                        </ul>
                      </div>
                    )}
                  </div>
                  {activeFormula.limitations && activeFormula.limitations.length > 0 && (
                    <div className="p-3 rounded-xl bg-amber-950/20 border border-amber-500/20 space-y-1">
                      <span className="font-bold text-amber-500 text-[11px] uppercase tracking-wider">Warnings & Limitations</span>
                      <ul className="list-disc list-inside text-amber-200/80 text-xs">
                        {activeFormula.limitations.map((l, i) => <li key={i}>{l}</li>)}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Mathematical Trace Steps */}
                <div className="pt-4 border-t border-slate-800 space-y-2">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Mathematical Derivation Trace:
                  </p>
                  <div className="space-y-2">
                    {calcResult.record.trace.map((t) => (
                      <div key={t.stepNumber} className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800 text-xs flex items-start gap-2.5">
                        <span className="font-bold text-amber-400 font-mono">{t.stepNumber}.</span>
                        <div className="flex-1">
                          <span className="font-semibold text-slate-200">{t.label}: </span>
                          <MathTextRenderer text={t.description} className="text-slate-300" engine={mathEngine} />
                          {t.intermediateResult && (
                            <div className="font-mono text-emerald-400 mt-0.5">
                              <MathTextRenderer text={t.intermediateResult} engine={mathEngine} />
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Punjabi Translation Explanation */}
                {calcResult.record.punjabiSummary && (
                  <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-500/20 text-xs text-emerald-200 space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-400">
                      <Globe className="w-3.5 h-3.5" />
                      <span>ਪੰਜਾਬੀ ਵਿਆਖਿਆ (Punjabi Translation)</span>
                    </div>
                    <p>{calcResult.record.punjabiSummary}</p>
                  </div>
                )}

                {/* Source Citation */}
                {calcResult.record.sourceCitation && (
                  <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-800/80">
                    📚 Source Citation: <strong>{calcResult.record.sourceCitation}</strong>
                  </div>
                )}

              </div>
            )}

            {calcResult?.error && (
              <div className="p-4 rounded-xl bg-red-950/40 border border-red-500/40 text-xs text-red-200 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{calcResult.error}</span>
              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
};
