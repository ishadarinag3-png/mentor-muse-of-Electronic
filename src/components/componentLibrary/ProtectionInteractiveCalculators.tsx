import React, { useMemo, useState } from 'react';
import type {
  ComponentCalculatorId,
  ComponentInteractiveCalculatorMeta,
} from '../../lib/componentLibrary/types';
import {
  calculateFuseSelection,
  calculateTvsPeakPulse,
  calculatePtcSelection,
  calculateReversePolarityLoss,
  calculateNtcInrush,
  type ProCalcStep,
} from '../../lib/componentLibrary/calculators/protectionCalculatorEngine';
import { MathRenderer } from '../common/MathRenderer';

type CalcId =
  | 'calc-pro-01-fuse-selection-i2t'
  | 'calc-pro-02-tvs-peak-pulse'
  | 'calc-pro-03-ptc-selection'
  | 'calc-pro-04-reverse-polarity-loss'
  | 'calc-pro-05-ntc-inrush';

const CALC_TABS: { id: CalcId; label: string; icon: string }[] = [
  { id: 'calc-pro-01-fuse-selection-i2t', label: '1. Fuse Selection', icon: '🔥' },
  { id: 'calc-pro-02-tvs-peak-pulse', label: '2. TVS Peak Pulse', icon: '⚡' },
  { id: 'calc-pro-03-ptc-selection', label: '3. PTC Selection', icon: '🌡️' },
  { id: 'calc-pro-04-reverse-polarity-loss', label: '4. Polarity Loss', icon: '🔋' },
  { id: 'calc-pro-05-ntc-inrush', label: '5. NTC Inrush', icon: '🌊' },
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

const StepsBox = ({ steps, warnings, error }: { steps: ProCalcStep[]; warnings: string[]; error?: string }) => (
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

// Prop contract mirrors ElectromechanicalInteractiveCalculators exactly:
// { calculatorsMeta, activeCalculatorId, onSelectCalculator }.
interface ProtectionInteractiveCalculatorsProps {
  calculatorsMeta?: readonly ComponentInteractiveCalculatorMeta[];
  activeCalculatorId?: ComponentCalculatorId;
  onSelectCalculator?: (id: ComponentCalculatorId) => void;
}

export function ProtectionInteractiveCalculators({ activeCalculatorId, onSelectCalculator }: ProtectionInteractiveCalculatorsProps) {
  const [active, setActiveState] = useState<CalcId>(
    (CALC_TABS.some((t) => t.id === activeCalculatorId) ? activeCalculatorId : 'calc-pro-01-fuse-selection-i2t') as CalcId,
  );
  React.useEffect(() => {
    if (activeCalculatorId && CALC_TABS.some((t) => t.id === activeCalculatorId)) setActiveState(activeCalculatorId as CalcId);
  }, [activeCalculatorId]);
  const setActive = (id: CalcId) => {
    setActiveState(id);
    if (onSelectCalculator) onSelectCalculator(id as ComponentCalculatorId);
  };

  // --- Calculator 1: Fuse selection (Flagship A anchor) ---
  const [fLoad, setFLoad] = useState(1.5); const [fKc, setFKc] = useState(0.75); const [fKa, setFKa] = useState(0.9);
  const [fInr, setFInr] = useState(6); const [fDur, setFDur] = useState(20); const [fMelt, setFMelt] = useState(3.6);
  const [fProsp, setFProsp] = useState(60); const [fBreak, setFBreak] = useState(150);
  const fuse = useMemo(() => calculateFuseSelection({ loadCurrentA: fLoad, continuousFactor: fKc, ambientFactor: fKa, inrushCurrentA: fInr, inrushDurationMs: fDur, meltingI2t: fMelt, prospectiveFaultA: fProsp, breakingCapacityA: fBreak }), [fLoad, fKc, fKa, fInr, fDur, fMelt, fProsp, fBreak]);
  // --- Calculator 2: TVS peak pulse (Flagship B anchor) ---
  const [tVs, setTVs] = useState(24); const [tZ, setTZ] = useState(2); const [tVc, setTVc] = useState(9.2);
  const tvs = useMemo(() => calculateTvsPeakPulse({ surgeVoltageV: tVs, sourceImpedanceOhms: tZ, clampingVoltageV: tVc }), [tVs, tZ, tVc]);
  // --- Calculator 3: PTC selection (Flagship D anchor) ---
  const [pLoad, setPLoad] = useState(0.9); const [pKa, setPKa] = useState(0.85); const [pHold, setPHold] = useState(1.1); const [pR, setPR] = useState(0.18);
  const ptc = useMemo(() => calculatePtcSelection({ loadCurrentA: pLoad, ambientFactor: pKa, holdCurrentA: pHold, resistanceOhms: pR }), [pLoad, pKa, pHold, pR]);
  // --- Calculator 4: Reverse-polarity loss (Flagship C anchor) ---
  const [rI, setRI] = useState(2); const [rVf, setRVf] = useState(0.45); const [rRds, setRRds] = useState(20);
  const rev = useMemo(() => calculateReversePolarityLoss({ loadCurrentA: rI, diodeVfV: rVf, mosfetRdsOnMilliOhms: rRds }), [rI, rVf, rRds]);
  // --- Calculator 5: NTC inrush (Lesson 3 anchor) ---
  const [nV, setNV] = useState(12); const [nLoop, setNLoop] = useState(1.5); const [nR, setNR] = useState(5); const [nC, setNC] = useState(1000);
  const ntc = useMemo(() => calculateNtcInrush({ supplyVoltageV: nV, loopResistanceOhms: nLoop, ntcColdResistanceOhms: nR, capacitanceUf: nC }), [nV, nLoop, nR, nC]);

  return (
    <div className="space-y-5 text-left animate-fadeIn w-full">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <span className="text-xl">🧮</span> Protection Engineering Calculators — 5 Interactive Tools
        </h3>
        <p className="text-slate-600 dark:text-slate-400 text-xs md:text-sm mt-1 leading-relaxed">
          Every calculator shows its worked steps and audits the LIMIT alongside the ideal answer. Defaults reproduce the chapter's hand-verified
          flagship numbers (fuse minimum 2.22 A with 5.0× I²t margin · TVS event 7.4 A / 68.08 W · PTC derated hold 0.935 A, drop 0.162 V ·
          polarity loss 0.90 W vs 0.08 W = 11.25× · NTC peak 8.0 A → 1.846 A). Device constants are entered from the exact part's datasheet.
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

      {active === 'calc-pro-01-fuse-selection-i2t' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Continuous load current" value={fLoad} onChange={setFLoad} unit="A" />
            <NumField label="Continuous derating factor" value={fKc} onChange={setFKc} unit="—" />
            <NumField label="Ambient derating factor (curve)" value={fKa} onChange={setFKa} unit="—" />
            <NumField label="Worst inrush current" value={fInr} onChange={setFInr} unit="A" />
            <NumField label="Inrush duration" value={fDur} onChange={setFDur} unit="ms" />
            <NumField label="Fuse melting I²t (datasheet)" value={fMelt} onChange={setFMelt} unit="A²s" />
            <NumField label="Prospective fault current (source)" value={fProsp} onChange={setFProsp} unit="A" />
            <NumField label="Fuse breaking capacity (datasheet)" value={fBreak} onChange={setFBreak} unit="A" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Defaults are Flagship A. Lower the breaking capacity below 60 A and watch the GATE fail — a bigger rating cannot fix a failed gate (Lesson 5).</p>
          </Panel>
          <ResultBox title="Fuse Results" accent={fuse.valid ? (fuse.breakingOk && fuse.i2tMargin >= 2 ? 'emerald' : 'rose') : 'rose'} lines={fuse.valid ? [
            `Minimum rating = ${fuse.minimumRatingA.toFixed(2)} A`,
            `Pulse I²t = ${fuse.pulseI2t.toFixed(2)} A²s`,
            `Melting margin = ${fuse.i2tMargin.toFixed(1)}×`,
            fuse.breakingOk ? 'Breaking gate: PASSES ✓' : 'Breaking gate: FAILS ✗',
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={fuse.steps} warnings={fuse.warnings} error={fuse.error} />
        </div>
      )}

      {active === 'calc-pro-02-tvs-peak-pulse' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Surge voltage (open-circuit)" value={tVs} onChange={setTVs} unit="V" />
            <NumField label="Surge source impedance" value={tZ} onChange={setTZ} unit="Ω" />
            <NumField label="Clamping voltage VC (datasheet)" value={tVc} onChange={setTVc} unit="V" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Defaults are Flagship B (SMBJ5.0A-class clamp 9.2 V). Enter VC — never VRWM — or the event is fiction (Lesson 5). Compare the power only against a same-waveform rating.</p>
          </Panel>
          <ResultBox title="TVS Event Results" accent={tvs.valid ? 'emerald' : 'rose'} lines={tvs.valid ? [
            `IPP = ${tvs.peakPulseCurrentA.toFixed(2)} A`,
            `PPP = ${tvs.peakPulsePowerW.toFixed(2)} W`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={tvs.steps} warnings={tvs.warnings} error={tvs.error} />
        </div>
      )}

      {active === 'calc-pro-03-ptc-selection' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Port load current" value={pLoad} onChange={setPLoad} unit="A" />
            <NumField label="Ambient derating factor (curve)" value={pKa} onChange={setPKa} unit="—" />
            <NumField label="Fitted hold current (23 °C)" value={pHold} onChange={setPHold} unit="A" />
            <NumField label="PTC cold resistance" value={pR} onChange={setPR} unit="Ω" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Defaults are Flagship D (USB-class port, 40 °C). Drop the factor to 0.75 (≈50 °C class corner) and watch the fitted 1.1 A part stop holding — FM-5 in one slider.</p>
          </Panel>
          <ResultBox title="PTC Results" accent={ptc.valid ? (ptc.holdsOk ? 'emerald' : 'rose') : 'rose'} lines={ptc.valid ? [
            `Required hold = ${ptc.requiredHoldA.toFixed(3)} A`,
            `Derated hold = ${ptc.deratedHoldA.toFixed(3)} A`,
            `Trip estimate ≈ ${ptc.tripEstimateA.toFixed(1)} A`,
            `Drop = ${ptc.voltageDropV.toFixed(3)} V · P = ${ptc.dissipationW.toFixed(3)} W`,
            ptc.holdsOk ? 'HOLDS at this ambient ✓' : 'Does NOT hold at this ambient ✗',
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={ptc.steps} warnings={ptc.warnings} error={ptc.error} />
        </div>
      )}

      {active === 'calc-pro-04-reverse-polarity-loss' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Load current" value={rI} onChange={setRI} unit="A" />
            <NumField label="Schottky VF at this current" value={rVf} onChange={setRVf} unit="V" />
            <NumField label="MOSFET RDS(on) at real VGS" value={rRds} onChange={setRRds} unit="mΩ" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Defaults are Flagship C. The crowbar scheme (0 W in health) is deliberately not computed — its price is a fuse per event, a Lesson 8 Q4 judgement. Audit VGS(max) before celebrating.</p>
          </Panel>
          <ResultBox title="Polarity Results" accent={rev.valid ? 'emerald' : 'rose'} lines={rev.valid ? [
            `Diode: ${rev.diodeDropV.toFixed(2)} V · ${rev.diodePowerW.toFixed(2)} W`,
            `MOSFET: ${rev.mosDropV.toFixed(3)} V · ${rev.mosPowerW.toFixed(3)} W`,
            `MOSFET loses ${rev.lossRatio.toFixed(2)}× less`,
            `Saving = ${rev.savingW.toFixed(3)} W`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={rev.steps} warnings={rev.warnings} error={rev.error} />
        </div>
      )}

      {active === 'calc-pro-05-ntc-inrush' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Supply voltage" value={nV} onChange={setNV} unit="V" />
            <NumField label="Loop resistance (no limiter)" value={nLoop} onChange={setNLoop} unit="Ω" />
            <NumField label="NTC cold resistance" value={nR} onChange={setNR} unit="Ω" />
            <NumField label="Bulk capacitance" value={nC} onChange={setNC} unit="µF" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Defaults are Lesson 3's example. The estimate assumes a COLD limiter and a discharged capacitor — a hot restart defeats the part (Lesson 7). Check the datasheet's maximum-capacitance figure.</p>
          </Panel>
          <ResultBox title="Inrush Results" accent={ntc.valid ? 'emerald' : 'rose'} lines={ntc.valid ? [
            `Peak without = ${ntc.peakWithoutA.toFixed(2)} A`,
            `Peak with NTC = ${ntc.peakWithA.toFixed(3)} A`,
            `Reduction = ${ntc.reductionRatio.toFixed(2)}×`,
            `Capacitor energy = ${ntc.capacitorEnergyJ.toFixed(3)} J`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={ntc.steps} warnings={ntc.warnings} error={ntc.error} />
        </div>
      )}
    </div>
  );
}
