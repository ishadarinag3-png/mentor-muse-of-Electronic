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
import { safeSetItem } from '../../lib/safeStorage';
import { scopedStorageKey } from '../../lib/userStorage';

// FA-011c: calculator inputs persist per formula in localStorage (same
// draft pattern as the lesson reader), so a refresh or tab switch does
// not wipe a half-finished calculation. Results are recomputed from the
// restored inputs by the existing recalculation effect.
const CALCULATOR_DRAFT_KEY = 'eem_calculator_draft_v1';

interface CalculatorDraft {
  formulaId: string;
  sigFigs: number;
  // FA-028: drafts store the RAW input string (not a coerced number),
  // so an emptied field stays empty across a refresh instead of
  // coming back as 0.
  inputsByFormula: Record<string, Record<string, { raw: string; unit: Unit }>>;
}

// FA-028: a field is usable only when its raw string is a non-empty,
// parseable number. Infinity (e.g. "1e999") is deliberately allowed
// through so the engine's own non-finite validation produces its
// error banner, exactly as typed overflow did before.
function parseRawInput(raw: string): number | null {
  const t = raw.trim();
  if (t === '') return null;
  const n = Number(t);
  return Number.isNaN(n) ? null : n;
}

// FA-067b/d: dropdowns DISPLAY the Ω / µ families used everywhere
// else in the app, while the option VALUE stays the parseable unit
// string the engine accepts ('ohm', 'uA', …).
const UNIT_DISPLAY_LABELS: Record<string, string> = {
  ohm: 'Ω', kOhm: 'kΩ', MOhm: 'MΩ', mOhm: 'mΩ', Gohm: 'GΩ',
  uV: 'µV', uA: 'µA', uF: 'µF', uH: 'µH', us: 'µs',
  uW: 'µW', uJ: 'µJ', uC: 'µC', uS: 'µS',
  // REM-009: display labels for the units the new Stage-0 formulas use.
  degC: '°C', perDegC: '/°C', 'degC/W': '°C/W', 'A/m2': 'A/m²', 'A/mm2': 'A/mm²',
  per_m3: '/m³', 'ohm*m': 'Ω·m', m2: 'm²', mm2: 'mm²'
};

function loadCalculatorDraft(): CalculatorDraft {
  const empty: CalculatorDraft = { formulaId: 'ohms_law_v', sigFigs: 4, inputsByFormula: {} };
  try {
    if (typeof window === 'undefined') return empty;
    const raw = localStorage.getItem(scopedStorageKey(CALCULATOR_DRAFT_KEY));
    if (!raw) return empty;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return empty;
    const p = parsed as Partial<CalculatorDraft>;
    const inputsByFormula: CalculatorDraft['inputsByFormula'] = {};
    if (p.inputsByFormula && typeof p.inputsByFormula === 'object') {
      for (const [fid, inputs] of Object.entries(p.inputsByFormula)) {
        if (!inputs || typeof inputs !== 'object') continue;
        const clean: Record<string, { raw: string; unit: Unit }> = {};
        for (const [sym, entry] of Object.entries(inputs as Record<string, unknown>)) {
          const e = entry as { raw?: unknown; value?: unknown; unit?: unknown };
          if (typeof e?.unit !== 'string') continue;
          // FA-028: current drafts store {raw}; pre-FA-028 drafts stored
          // {value:number} — migrate those by stringifying the number.
          if (typeof e?.raw === 'string') {
            clean[sym] = { raw: e.raw, unit: e.unit as Unit };
          } else if (typeof e?.value === 'number' && Number.isFinite(e.value)) {
            clean[sym] = { raw: String(e.value), unit: e.unit as Unit };
          }
        }
        if (Object.keys(clean).length > 0) inputsByFormula[fid] = clean;
      }
    }
    return {
      formulaId:
        typeof p.formulaId === 'string' && FORMULA_REGISTRY[p.formulaId] ? p.formulaId : 'ohms_law_v',
      sigFigs:
        typeof p.sigFigs === 'number' && p.sigFigs >= 1 && p.sigFigs <= 10 ? p.sigFigs : 4,
      inputsByFormula
    };
  } catch {
    return empty;
  }
}

interface CalculatorSectionProps {
  initialFormulaId?: string;
  onOpenWorkbenchPreset?: (presetId: string) => void;
}

export const CalculatorSection: React.FC<CalculatorSectionProps> = ({
  initialFormulaId,
  onOpenWorkbenchPreset
}) => {
  const [initialDraft] = useState<CalculatorDraft>(loadCalculatorDraft);
  const draftRef = React.useRef<CalculatorDraft>(initialDraft);
  const [selectedFormulaId, setSelectedFormulaId] = useState<string>(
    initialFormulaId && FORMULA_REGISTRY[initialFormulaId]
      ? initialFormulaId
      : initialDraft.formulaId || 'ohms_law_v'
  );
  // REM-009 (2026-12-03): an unresolvable lesson -> calculator link
  // used to be silently ignored and Ohm's law substituted. The
  // requested-but-missing id is now surfaced in an explicit notice
  // (rendered above the calculator) while a valid formula is shown.
  const [unavailableFormulaId, setUnavailableFormulaId] = useState<string | null>(
    initialFormulaId && !FORMULA_REGISTRY[initialFormulaId] ? initialFormulaId : null
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [inputValues, setInputValues] = useState<Record<string, { raw: string; unit: Unit }>>({});
  const [sigFigs, setSigFigs] = useState<number>(initialDraft.sigFigs);
  const [calcResult, setCalcResult] = useState<CalculationEngineResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [mathEngine, setMathEngine] = useState<MathEngineMode>(() => getPreferredMathEngine());

  const handleEngineSwitch = (mode: MathEngineMode) => {
    setMathEngine(mode);
    setPreferredMathEngine(mode);
  };

  useEffect(() => {
    if (!initialFormulaId) return;
    if (FORMULA_REGISTRY[initialFormulaId]) {
      setSelectedFormulaId(initialFormulaId);
      setUnavailableFormulaId(null);
    } else {
      // REM-009: never silently substitute another formula — say so.
      setUnavailableFormulaId(initialFormulaId);
    }
  }, [initialFormulaId]);

  const activeFormula = FORMULA_REGISTRY[selectedFormulaId] || FORMULA_REGISTRY['ohms_law_v'];

  // Initialize inputs whenever formula changes: the learner's persisted
  // draft for this formula wins over the built-in defaults (FA-011c).
  useEffect(() => {
    if (!activeFormula) return;
    const savedInputs = draftRef.current.inputsByFormula[selectedFormulaId];
    if (savedInputs && Object.keys(savedInputs).length > 0) {
      // Keep only variables the formula still declares.
      const restored: Record<string, { raw: string; unit: Unit }> = {};
      for (const v of activeFormula.variables) {
        if (savedInputs[v.symbol]) restored[v.symbol] = savedInputs[v.symbol];
      }
      if (Object.keys(restored).length > 0) {
        setInputValues(restored);
        return;
      }
    }
    const initialInputs: Record<string, { raw: string; unit: Unit }> = {};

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
        raw: String(defVal),
        unit: v.defaultUnit
      };
    });

    setInputValues(initialInputs);
  }, [selectedFormulaId]);

  // FA-011c: persist inputs (per formula), selected formula and sig-figs.
  useEffect(() => {
    if (Object.keys(inputValues).length === 0) return;
    draftRef.current = {
      formulaId: selectedFormulaId,
      sigFigs,
      inputsByFormula: {
        ...draftRef.current.inputsByFormula,
        [selectedFormulaId]: inputValues
      }
    };
    safeSetItem(scopedStorageKey(CALCULATOR_DRAFT_KEY), JSON.stringify(draftRef.current));
  }, [inputValues, selectedFormulaId, sigFigs]);

  // Recalculate automatically when inputs change.
  // FA-028: while ANY field is empty/invalid the result card is
  // suppressed (no more green "0 V" success for blank inputs) and the
  // field shows an inline "Enter a number" hint instead. Valid numbers
  // — including ones the engine will reject, like R ≤ 0 or overflow —
  // still reach the engine so its own validation banners render.
  useEffect(() => {
    if (!activeFormula || Object.keys(inputValues).length === 0) return;

    const handler = registry[selectedFormulaId];
    if (handler) {
      const formattedInputs: Record<string, CalculationInput> = {};
      let anyInvalid = false;
      activeFormula.variables.forEach(v => {
        const inp = inputValues[v.symbol];
        const parsed = inp ? parseRawInput(inp.raw) : null;
        if (!inp || parsed === null) {
          anyInvalid = true;
          return;
        }
        formattedInputs[v.symbol] = {
          name: v.name,
          value: parsed,
          unit: inp.unit
        };
      });
      if (anyInvalid) {
        setCalcResult(null);
        return;
      }

      const res = handler.func(formattedInputs, sigFigs);
      setCalcResult(res);
    }
  }, [inputValues, selectedFormulaId, sigFigs]);

  const handleInputChange = (symbol: string, raw: string) => {
    setInputValues(prev => ({
      ...prev,
      [symbol]: {
        ...prev[symbol],
        raw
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

  // FA-059: the count comes from the registry (39), never hard-coded.
  const formulaCount = Object.keys(FORMULA_REGISTRY).length;
  // FA-060: pills are built from the distinct categories actually
  // present in the registry — previously five categories (10 of 39
  // formulas) had no pill and were reachable only under "All".
  const CATEGORY_LABELS: Record<string, string> = {
    ELECTRICAL_BASICS: 'Basics & Power',
    CAPACITORS_TIMING: 'Capacitors & Timing',
    INDUCTORS_MAGNETICS: 'Inductors & Magnetics',
    AC_FREQUENCY: 'AC & Frequency',
    AC_IMPEDANCE: 'AC Impedance',
    RC_RL_FILTERS: 'RC/RL Filters',
    RLC_RESONANCE: 'RLC Resonance',
    DIODES_LEDS: 'Diodes & LEDs',
    TRANSISTORS_BJT_MOSFET: 'Transistors (BJT/FET)',
    OP_AMPS: 'Op-Amps',
    POWER_SUPPLIES: 'Power Supplies',
    ADC_DAC: 'ADC / DAC',
    NETWORK_THEOREMS: 'Network Theorems'
  };
  const CATEGORY_ORDER = [
    'ELECTRICAL_BASICS', 'CAPACITORS_TIMING', 'INDUCTORS_MAGNETICS',
    'AC_FREQUENCY', 'AC_IMPEDANCE', 'RC_RL_FILTERS', 'RLC_RESONANCE',
    'DIODES_LEDS', 'TRANSISTORS_BJT_MOSFET', 'OP_AMPS',
    'POWER_SUPPLIES', 'ADC_DAC', 'NETWORK_THEOREMS'
  ];
  const presentCategories = [...new Set(Object.values(FORMULA_REGISTRY).map(f => f.category as string))];
  const orderedCategories = [
    ...CATEGORY_ORDER.filter(c => presentCategories.includes(c)),
    ...presentCategories.filter(c => !CATEGORY_ORDER.includes(c))
  ];
  const categories = [
    { id: 'ALL', label: `All (${formulaCount} Formulas)` },
    ...orderedCategories.map(c => ({
      id: c,
      label: CATEGORY_LABELS[c] || c.replace(/_/g, ' ')
    }))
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
      <div className="bg-gradient-to-r from-slate-900 via-amber-950/30 to-slate-900 border border-slate-800 border-t-2 border-t-blue-600/60 rounded-3xl p-6 sm:p-10 shadow-2xl">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 min-h-[32px] rounded-full bg-amber-500/10 border border-amber-500/30 text-aa-amber text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            <span>Deterministic Local Engineering Engine — Zero Hallucinations</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold font-serif text-white tracking-tight">
            Engineering Calculation & Analysis Engine
          </h1>
          <p className="text-base sm:text-lg text-slate-300 leading-relaxed font-sans">
            Calculate rigorous circuit parameters with SI unit normalization, mathematical derivation traces, significant figure control, and authentic textbook citations.
          </p>
        </div>
      </div>

      {/* REM-009: explicit "formula not available" state — shown when a
          lesson linked to a formula id this calculator does not have,
          instead of silently substituting Ohm's law. */}
      {unavailableFormulaId && (
        <div role="alert" className="flex items-start gap-3 bg-red-500/10 border border-red-500/40 rounded-2xl px-5 py-4">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div className="flex-1 text-sm text-red-200">
            <span className="font-bold">Formula not available.</span>{' '}
            The lesson linked to the formula <span className="font-mono text-red-300">'{unavailableFormulaId}'</span>,
            which is not part of this calculator. You are viewing <span className="font-semibold">{activeFormula.name}</span> instead —
            pick any formula from the list to continue.
          </div>
          <button
            onClick={() => setUnavailableFormulaId(null)}
            className="shrink-0 px-3 py-1 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-500/40 text-red-200 text-xs font-bold transition-colors"
          >
            Dismiss
          </button>
        </div>
      )}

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
              aria-label="Search formulas"
              placeholder={`Search ${formulaCount} formulas...`}
              className="w-full bg-slate-900 border border-slate-700 rounded-2xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          {/* Categories Pills */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1 min-h-[40px] rounded-xl text-[11px] font-semibold whitespace-nowrap transition-all inline-flex items-center ${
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
                  onClick={() => { setSelectedFormulaId(formula.id); setUnavailableFormulaId(null); }}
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
                  <span className="text-[11px] text-slate-400 font-mono mt-1 truncate">{formula.plainEquation}</span>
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
                    className={`px-2 py-0.5 min-h-[32px] min-w-[32px] rounded font-mono font-bold ${sigFigs === sf ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}
                  >
                    {sf}
                  </button>
                ))}
              </div>
            </div>

            {/* LaTeX / KaTeX Equation Hero (FA-018: KaTeX is the single engine) */}
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-3 shadow-inner">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span className="font-mono uppercase tracking-wider text-aa-amber font-semibold">
                  Constitutive Formula (LaTeX • KaTeX)
                </span>
                <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded-lg border border-slate-800">
                  {(['katex', 'latex'] as MathEngineMode[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => handleEngineSwitch(mode)}
                      className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold uppercase transition-colors ${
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
                  const currentInp = inputValues[variable.symbol] || { raw: '', unit: variable.defaultUnit };
                  const fieldInvalid = parseRawInput(currentInp.raw) === null;
                  return (
                    <div key={variable.symbol} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <label htmlFor={`calc-input-${variable.symbol}`} className="text-xs font-bold text-white flex items-center gap-1.5">
                          <span className="font-mono text-amber-400 text-sm">[{variable.symbol}]</span>
                          <span>{variable.name}</span>
                        </label>
                        <span className="text-[11px] text-slate-500">{variable.description}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          id={`calc-input-${variable.symbol}`}
                          type="number"
                          step="any"
                          value={currentInp.raw}
                          onChange={(e) => handleInputChange(variable.symbol, e.target.value)}
                          aria-invalid={fieldInvalid}
                          className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white font-mono font-bold focus:outline-none focus:border-amber-500"
                        />

                        <select
                          aria-label={`Unit for ${variable.name}`}
                          value={currentInp.unit}
                          onChange={(e) => handleUnitChange(variable.symbol, e.target.value as Unit)}
                          className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-2 text-xs font-mono font-semibold text-amber-300 focus:outline-none focus:border-amber-500"
                        >
                          {variable.acceptedUnits.map((u) => (
                            <option key={u} value={u}>{UNIT_DISPLAY_LABELS[u] ?? u}</option>
                          ))}
                        </select>
                      </div>
                      {fieldInvalid && (
                        <p className="text-[11px] font-semibold text-amber-400">Enter a number</p>
                      )}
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
                    {/* D-CALC-013: the badge keys off the trace record's status — idealised-model results (COMPUTED_APPROX, e.g. LED constant-Vf, battery runtime, BJT IC = β·IB) must not be badged as exact. */}
                    {calcResult.record.status === 'COMPUTED_APPROX' ? 'Computed — idealised model' : 'Exact Deterministic Output'}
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
