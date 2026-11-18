import React, { useMemo, useState } from 'react';
import type {
  ComponentCalculatorId,
  ComponentInteractiveCalculatorMeta,
} from '../../lib/componentLibrary/types';
import {
  calculateNoiseMargins,
  calculateFanout,
  calculateOpenDrainPullup,
  calculateDelayBudget,
  calculateRcDebounce,
  type LogCalcStep,
} from '../../lib/componentLibrary/calculators/logicCalculatorEngine';
import { MathRenderer } from '../common/MathRenderer';

type CalcId =
  | 'calc-log-01-noise-margins'
  | 'calc-log-02-fanout-drive'
  | 'calc-log-03-open-drain-pullup'
  | 'calc-log-04-delay-budget'
  | 'calc-log-05-rc-debounce-schmitt';

const CALC_TABS: { id: CalcId; label: string; icon: string }[] = [
  { id: 'calc-log-01-noise-margins', label: '1. Noise Margins', icon: '📐' },
  { id: 'calc-log-02-fanout-drive', label: '2. Fanout + Package', icon: '🔌' },
  { id: 'calc-log-03-open-drain-pullup', label: '3. Pull-Up Bounds', icon: '🚌' },
  { id: 'calc-log-04-delay-budget', label: '4. Delay Budget', icon: '⏱️' },
  { id: 'calc-log-05-rc-debounce-schmitt', label: '5. RC Debounce', icon: '🔘' },
];

const NumField = ({ label, value, onChange, unit, step = 'any' }: { label: string; value: number; onChange: (v: number) => void; unit: string; step?: string }) => (
  <label className="block text-left">
    <span className="block text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">{label}</span>
    <span className="flex items-center gap-2">
      <input type="number" step={step} value={Number.isFinite(value) ? value : ''} onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-sm font-mono font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500" />
      <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap">{unit}</span>
    </span>
  </label>
);

const ResultBox = ({ title, lines, accent = 'sky' }: { title: string; lines: string[]; accent?: string }) => (
  <div className={`rounded-xl border p-4 text-left ${accent === 'emerald' ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900' : accent === 'rose' ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900' : 'bg-sky-50 dark:bg-sky-950/30 border-sky-200 dark:border-sky-900'}`}>
    <h5 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 mb-2">{title}</h5>
    <ul className="space-y-1">
      {lines.map((ln, i) => (<li key={i} className="text-[13px] font-mono font-semibold text-slate-800 dark:text-slate-100">{ln}</li>))}
    </ul>
  </div>
);

const StepsBox = ({ steps, warnings, error }: { steps: LogCalcStep[]; warnings: string[]; error?: string }) => (
  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-left">
    <h5 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">Worked Steps (engine-verified)</h5>
    {error && <p className="text-[13px] font-bold text-rose-600 dark:text-rose-400 mb-2">⛔ {error}</p>}
    <ol className="list-decimal ml-5 space-y-2">
      {steps.map((s, i) => (
        <li key={i} className="text-[13px] text-slate-700 dark:text-slate-200">
          <span className="font-bold">{s.label}:</span>{' '}
          <MathRenderer latex={s.formulaLatex} inline />{' '}
          <span className="font-mono font-bold text-sky-700 dark:text-sky-300">= {s.valueDisplay}</span>
        </li>
      ))}
    </ol>
    {warnings.length > 0 && (
      <div className="mt-3 space-y-1">
        {warnings.map((w, i) => (<p key={i} className="text-[12px] font-bold text-rose-600 dark:text-rose-400">⚠ {w}</p>))}
      </div>
    )}
  </div>
);

const Panel = ({ children }: { children: React.ReactNode }) => (
  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">{children}</div>
);

// Prop contract mirrors PowerInteractiveCalculators exactly:
// { calculatorsMeta, activeCalculatorId, onSelectCalculator }.
interface LogicInteractiveCalculatorsProps {
  calculatorsMeta?: readonly ComponentInteractiveCalculatorMeta[];
  activeCalculatorId?: ComponentCalculatorId;
  onSelectCalculator?: (id: ComponentCalculatorId) => void;
}

export function LogicInteractiveCalculators({ activeCalculatorId, onSelectCalculator }: LogicInteractiveCalculatorsProps) {
  const [active, setActiveState] = useState<CalcId>(
    (CALC_TABS.some((t) => t.id === activeCalculatorId) ? activeCalculatorId : 'calc-log-01-noise-margins') as CalcId,
  );
  React.useEffect(() => {
    if (activeCalculatorId && CALC_TABS.some((t) => t.id === activeCalculatorId)) setActiveState(activeCalculatorId as CalcId);
  }, [activeCalculatorId]);
  const setActive = (id: CalcId) => {
    setActiveState(id);
    if (onSelectCalculator) onSelectCalculator(id as ComponentCalculatorId);
  };

  // --- Calculator 1: Noise margins (74LS anchor) ---
  const [nVoh, setNVoh] = useState(2.7); const [nVol, setNVol] = useState(0.5); const [nVih, setNVih] = useState(2.0); const [nVil, setNVil] = useState(0.8);
  const nm = useMemo(() => calculateNoiseMargins({ vohMinV: nVoh, volMaxV: nVol, vihMinV: nVih, vilMaxV: nVil }), [nVoh, nVol, nVih, nVil]);
  // --- Calculator 2: Fanout (74LS anchor) ---
  const [fIoh, setFIoh] = useState(0.4); const [fIol, setFIol] = useState(8); const [fIih, setFIih] = useState(0.02); const [fIil, setFIil] = useState(0.4);
  const [fLoads, setFLoads] = useState(10); const [fOuts, setFOuts] = useState(4); const [fLimit, setFLimit] = useState(100);
  const fo = useMemo(() => calculateFanout({ iohMa: fIoh, iolMa: fIol, iihMa: fIih, iilMa: fIil, loadsPerOutput: fLoads, outputsSwitching: fOuts, packageLimitMa: fLimit }), [fIoh, fIol, fIih, fIil, fLoads, fOuts, fLimit]);
  // --- Calculator 3: Pull-up bounds (Flagship C anchor) ---
  const [pVcc, setPVcc] = useState(3.3); const [pVol, setPVol] = useState(0.4); const [pIol, setPIol] = useState(3); const [pCb, setPCb] = useState(100);
  const [pTr, setPTr] = useState(1000); const [pRp, setPRp] = useState(4700);
  const pu = useMemo(() => calculateOpenDrainPullup({ vccV: pVcc, volMaxV: pVol, iolMa: pIol, busCapacitancePf: pCb, riseTimeMaxNs: pTr, enteredRpOhms: pRp }), [pVcc, pVol, pIol, pCb, pTr, pRp]);
  // --- Calculator 4: Delay budget (Lesson 3 anchor, 4 stages) ---
  const [d1, setD1] = useState(12); const [d2, setD2] = useState(15); const [d3, setD3] = useState(9); const [d4, setD4] = useState(20);
  const [dSu, setDSu] = useState(10); const [dSkew, setDSkew] = useState(0); const [dPeriod, setDPeriod] = useState(100);
  const db = useMemo(() => calculateDelayBudget({ stageDelaysNs: [d1, d2, d3, d4], setupTimeNs: dSu, clockPeriodNs: dPeriod, skewMarginNs: dSkew }), [d1, d2, d3, d4, dSu, dSkew, dPeriod]);
  // --- Calculator 5: RC debounce (unit anchor) ---
  const [rR, setRR] = useState(10000); const [rC, setRC] = useState(100); const [rVcc, setRVcc] = useState(5); const [rVtp, setRVtp] = useState(3.5);
  const [rVtm, setRVtm] = useState(1.5); const [rBounce, setRBounce] = useState(1);
  const rc = useMemo(() => calculateRcDebounce({ resistanceOhms: rR, capacitanceNf: rC, vccV: rVcc, vtPlusV: rVtp, vtMinusV: rVtm, bounceMs: rBounce }), [rR, rC, rVcc, rVtp, rVtm, rBounce]);

  return (
    <div className="space-y-5 text-left animate-fadeIn w-full">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <span className="text-xl">🧮</span> Logic & Digital Engineering Calculators — 5 Interactive Tools
        </h3>
        <p className="text-slate-600 dark:text-slate-400 text-xs md:text-sm mt-1 leading-relaxed">
          Every calculator shows its worked steps and audits the LIMIT alongside the ideal answer. Defaults reproduce the chapter's hand-verified
          worked examples (74LS margins 0.7 / 0.3 V · fanout 20 with a 16 mA package total · pull-up window 967 Ω–11.8 kΩ with 4.7 kΩ giving 398 ns ·
          delay required 66 ns, slack 34 ns · debounce τ 1 ms, threshold times 1.204 ms). Enter the exact part's datasheet figures — guaranteed levels,
          maxima and package totals, never headline typicals.
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          {CALC_TABS.map((t) => (
            <button key={t.id} onClick={() => setActive(t.id)}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border ${active === t.id ? 'bg-sky-600 text-white border-sky-600 shadow-md' : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>
      </div>

      {active === 'calc-log-01-noise-margins' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Driver VOH(min) — guaranteed HIGH" value={nVoh} onChange={setNVoh} unit="V" />
            <NumField label="Driver VOL(max) — guaranteed LOW" value={nVol} onChange={setNVol} unit="V" />
            <NumField label="Receiver VIH(min)" value={nVih} onChange={setNVih} unit="V" />
            <NumField label="Receiver VIL(max)" value={nVil} onChange={setNVil} unit="V" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Defaults are the 74LS→74LS anchor. Try VIH 3.5 V (plain 74HC at 5 V) and watch NMH go to −0.8 V — the Lesson 1 trap, live.</p>
          </Panel>
          <ResultBox title="Noise Margin Results" accent={nm.valid && nm.compatible ? 'emerald' : 'rose'} lines={nm.valid ? [
            `NMH = ${nm.noiseMarginHighV.toFixed(3)} V`,
            `NML = ${nm.noiseMarginLowV.toFixed(3)} V`,
            `Worst case = ${nm.worstCaseMarginV.toFixed(3)} V`,
            `Pairing: ${nm.compatible ? 'GUARANTEED on DC levels' : 'NOT GUARANTEED'}`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={nm.steps} warnings={nm.warnings} error={nm.error} />
        </div>
      )}

      {active === 'calc-log-02-fanout-drive' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Driver IOH (source, at VOH)" value={fIoh} onChange={setFIoh} unit="mA" />
            <NumField label="Driver IOL (sink, at VOL)" value={fIol} onChange={setFIol} unit="mA" />
            <NumField label="Load IIH (per input, HIGH)" value={fIih} onChange={setFIih} unit="mA" />
            <NumField label="Load IIL (per input, LOW)" value={fIil} onChange={setFIil} unit="mA" />
            <NumField label="Loads fitted per output" value={fLoads} onChange={setFLoads} unit="loads" />
            <NumField label="Outputs switching LOW together" value={fOuts} onChange={setFOuts} unit="outputs" />
            <NumField label="Package total limit (exact part)" value={fLimit} onChange={setFLimit} unit="mA" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Defaults are the Lesson 3 anchor: fanout 20/20, and 4 outputs × 10 loads = 16 mA package total. The package limit field is where the 595 LED rule lives — enter the real part's total.</p>
          </Panel>
          <ResultBox title="Fanout Results" accent={fo.valid && fo.packageOk && fLoads <= fo.fanout ? 'emerald' : 'rose'} lines={fo.valid ? [
            `Fanout HIGH = ${fo.fanoutHigh} loads`,
            `Fanout LOW = ${fo.fanoutLow} loads`,
            `Usable fanout = ${fo.fanout} (${fo.limitingState})`,
            `Per-output LOW = ${fo.perOutputLowCurrentMa.toFixed(2)} mA`,
            `Package total = ${fo.packageTotalMa.toFixed(2)} mA — ${fo.packageOk ? 'within limit' : 'OVER LIMIT'}`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={fo.steps} warnings={fo.warnings} error={fo.error} />
        </div>
      )}

      {active === 'calc-log-03-open-drain-pullup' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Bus supply VCC" value={pVcc} onChange={setPVcc} unit="V" />
            <NumField label="Driver VOL(max)" value={pVol} onChange={setPVol} unit="V" />
            <NumField label="Driver IOL(max) at that VOL" value={pIol} onChange={setPIol} unit="mA" />
            <NumField label="Total bus capacitance Cb" value={pCb} onChange={setPCb} unit="pF" />
            <NumField label="Rise-time budget tr(max)" value={pTr} onChange={setPTr} unit="ns" />
            <NumField label="Fitted pull-up Rp" value={pRp} onChange={setPRp} unit="Ω" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Defaults are Flagship C. Raise Cb to 400 pF and watch Rp(max) fall to ~2.95 kΩ — the fitted 4.7 kΩ then fails on rise time while still "working" slowly.</p>
          </Panel>
          <ResultBox title="Pull-Up Results" accent={pu.valid && pu.enteredOk ? 'emerald' : 'rose'} lines={pu.valid ? [
            `Rp(min) = ${pu.rpMinOhms.toFixed(0)} Ω`,
            `Rp(max) = ${pu.rpMaxOhms.toFixed(0)} Ω`,
            `Window exists: ${pu.windowExists ? 'yes' : 'NO'}`,
            `Fitted ${pRp} Ω: ${pu.enteredOk ? 'INSIDE window' : 'OUTSIDE window'}`,
            `Rise time = ${pu.riseTimeAtEnteredNs.toFixed(0)} ns · I(LOW) = ${pu.lowStateCurrentMa.toFixed(2)} mA`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={pu.steps} warnings={pu.warnings} error={pu.error} />
        </div>
      )}

      {active === 'calc-log-04-delay-budget' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Stage 1 tpd(max)" value={d1} onChange={setD1} unit="ns" />
            <NumField label="Stage 2 tpd(max)" value={d2} onChange={setD2} unit="ns" />
            <NumField label="Stage 3 tpd(max)" value={d3} onChange={setD3} unit="ns" />
            <NumField label="Stage 4 tpd(max) (0 = unused)" value={d4} onChange={setD4} unit="ns" />
            <NumField label="Receiver setup time" value={dSu} onChange={setDSu} unit="ns" />
            <NumField label="Skew / uncertainty margin" value={dSkew} onChange={setDSkew} unit="ns" />
            <NumField label="Clock period" value={dPeriod} onChange={setDPeriod} unit="ns" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Defaults are the Lesson 3 anchor path: required 66 ns, slack +34 ns at 100 ns (10 MHz), fmax 15.15 MHz. Maxima only — typicals make fiction budgets.</p>
          </Panel>
          <ResultBox title="Delay Budget Results" accent={db.valid && db.meetsTiming ? 'emerald' : 'rose'} lines={db.valid ? [
            `Logic total = ${db.totalLogicDelayNs.toFixed(1)} ns`,
            `Required period = ${db.requiredPeriodNs.toFixed(1)} ns`,
            `Slack = ${db.slackNs.toFixed(1)} ns — ${db.meetsTiming ? 'MEETS TIMING' : 'FAILS TIMING'}`,
            `fmax = ${db.maxClockMhz.toFixed(2)} MHz`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={db.steps} warnings={db.warnings} error={db.error} />
        </div>
      )}

      {active === 'calc-log-05-rc-debounce-schmitt' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Resistance R" value={rR} onChange={setRR} unit="Ω" />
            <NumField label="Capacitance C" value={rC} onChange={setRC} unit="nF" />
            <NumField label="Supply VCC" value={rVcc} onChange={setRVcc} unit="V" />
            <NumField label="Schmitt VT+ (rising threshold)" value={rVtp} onChange={setRVtp} unit="V" />
            <NumField label="Schmitt VT− (falling threshold)" value={rVtm} onChange={setRVtm} unit="V" />
            <NumField label="Worst contact bounce" value={rBounce} onChange={setRBounce} unit="ms" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Defaults are the unit anchor (τ 1 ms, both times 1.204 ms vs 1 ms bounce). Flagship A scales R to 47 kΩ: τ 4.7 ms, times 5.66 ms vs 5 ms bounce — then check the −20% capacitor corner.</p>
          </Panel>
          <ResultBox title="Debounce Results" accent={rc.valid && rc.coversBounce ? 'emerald' : 'rose'} lines={rc.valid ? [
            `τ = RC = ${rc.tauMs.toFixed(3)} ms`,
            `Rising to VT+ = ${rc.chargeTimeMs.toFixed(3)} ms`,
            `Falling to VT− = ${rc.dischargeTimeMs.toFixed(3)} ms`,
            `Bounce ${rBounce} ms: ${rc.coversBounce ? 'COVERED' : 'NOT COVERED'}`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={rc.steps} warnings={rc.warnings} error={rc.error} />
        </div>
      )}
    </div>
  );
}

