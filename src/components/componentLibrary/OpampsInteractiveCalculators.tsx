import React, { useMemo, useState } from 'react';
import type {
  ComponentCalculatorId,
  ComponentInteractiveCalculatorMeta,
} from '../../lib/componentLibrary/types';
import {
  calculateInvertingAmplifier,
  calculateNonInvertingBandwidthSlew,
  calculateDifferentialAmplifier,
  calculateIntegratorRamp,
  calculateSchmittThresholds,
  type OpCalcStep,
} from '../../lib/componentLibrary/calculators/opampsCalculatorEngine';
import { MathRenderer } from '../common/MathRenderer';

type CalcId =
  | 'calc-op-01-inverting-amplifier'
  | 'calc-op-02-noninverting-bandwidth-slew'
  | 'calc-op-03-differential-amplifier'
  | 'calc-op-04-integrator-ramp'
  | 'calc-op-05-schmitt-trigger-thresholds';

const CALC_TABS: { id: CalcId; label: string; icon: string }[] = [
  { id: 'calc-op-01-inverting-amplifier', label: '1. Inverting + Clip', icon: '🔄' },
  { id: 'calc-op-02-noninverting-bandwidth-slew', label: '2. Non-Inv / GBW / Slew', icon: '📈' },
  { id: 'calc-op-03-differential-amplifier', label: '3. Differential Amp', icon: '⚖️' },
  { id: 'calc-op-04-integrator-ramp', label: '4. Integrator Ramp', icon: '📐' },
  { id: 'calc-op-05-schmitt-trigger-thresholds', label: '5. Schmitt Thresholds', icon: '🎚️' },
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

const StepsBox = ({ steps, warnings, error }: { steps: OpCalcStep[]; warnings: string[]; error?: string }) => (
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

// Prop contract mirrors MosfetsInteractiveCalculators exactly:
// { calculatorsMeta, activeCalculatorId, onSelectCalculator }.
interface OpampsInteractiveCalculatorsProps {
  calculatorsMeta?: readonly ComponentInteractiveCalculatorMeta[];
  activeCalculatorId?: ComponentCalculatorId;
  onSelectCalculator?: (id: ComponentCalculatorId) => void;
}

export function OpampsInteractiveCalculators({ activeCalculatorId, onSelectCalculator }: OpampsInteractiveCalculatorsProps) {
  const [active, setActiveState] = useState<CalcId>(
    (CALC_TABS.some((t) => t.id === activeCalculatorId) ? activeCalculatorId : 'calc-op-01-inverting-amplifier') as CalcId,
  );
  React.useEffect(() => {
    if (activeCalculatorId && CALC_TABS.some((t) => t.id === activeCalculatorId)) setActiveState(activeCalculatorId as CalcId);
  }, [activeCalculatorId]);
  const setActive = (id: CalcId) => {
    setActiveState(id);
    if (onSelectCalculator) onSelectCalculator(id as ComponentCalculatorId);
  };

  // --- Calculator 1: Inverting amplifier ---
  const [iRin, setIRin] = useState(10000); const [iRf, setIRf] = useState(47000); const [iVin, setIVin] = useState(0.2);
  const [iSatP, setISatP] = useState(10.5); const [iSatN, setISatN] = useState(11.5);
  const inv = useMemo(() => calculateInvertingAmplifier({ rinOhms: iRin, rfOhms: iRf, vinV: iVin, vSatPositiveV: iSatP, vSatNegativeV: iSatN }), [iRin, iRf, iVin, iSatP, iSatN]);
  // --- Calculator 2: Non-inverting + GBW + slew ---
  const [nR1, setNR1] = useState(10000); const [nRf, setNRf] = useState(90000); const [nVin, setNVin] = useState(0.5); const [nF, setNF] = useState(10000);
  const [nGbw, setNGbw] = useState(1000000); const [nSr, setNSr] = useState(0.5); const [nSatP, setNSatP] = useState(10.5); const [nSatN, setNSatN] = useState(11.5);
  const noninv = useMemo(() => calculateNonInvertingBandwidthSlew({ r1Ohms: nR1, rfOhms: nRf, vinPeakV: nVin, signalFreqHz: nF, gbwHz: nGbw, slewRateVPerUs: nSr, vSatPositiveV: nSatP, vSatNegativeV: nSatN }), [nR1, nRf, nVin, nF, nGbw, nSr, nSatP, nSatN]);
  // --- Calculator 3: Differential amplifier ---
  const [dR1, setDR1] = useState(10000); const [dR2, setDR2] = useState(100000); const [dR3, setDR3] = useState(10000); const [dR4, setDR4] = useState(100000);
  const [dVp, setDVp] = useState(1.1); const [dVm, setDVm] = useState(1.0);
  const diff = useMemo(() => calculateDifferentialAmplifier({ r1Ohms: dR1, r2Ohms: dR2, r3Ohms: dR3, r4Ohms: dR4, vPlusV: dVp, vMinusV: dVm }), [dR1, dR2, dR3, dR4, dVp, dVm]);
  // --- Calculator 4: Integrator ---
  const [gR, setGR] = useState(10000); const [gC, setGC] = useState(100); const [gVin, setGVin] = useState(1.0); const [gT, setGT] = useState(2);
  const [gV0, setGV0] = useState(0); const [gSatP, setGSatP] = useState(10.5); const [gSatN, setGSatN] = useState(11.5);
  const integ = useMemo(() => calculateIntegratorRamp({ rOhms: gR, cFarads: gC * 1e-9, vinV: gVin, timeS: gT * 1e-3, initialOutputV: gV0, vSatPositiveV: gSatP, vSatNegativeV: gSatN }), [gR, gC, gVin, gT, gV0, gSatP, gSatN]);
  // --- Calculator 5: Schmitt ---
  const [sR1, setSR1] = useState(10000); const [sRf, setSRf] = useState(100000); const [sRef, setSRef] = useState(0); const [sSatP, setSSatP] = useState(13.5); const [sSatN, setSSatN] = useState(13.5);
  const sch = useMemo(() => calculateSchmittThresholds({ r1Ohms: sR1, rfOhms: sRf, vRefV: sRef, vSatPositiveV: sSatP, vSatNegativeV: sSatN }), [sR1, sRf, sRef, sSatP, sSatN]);

  return (
    <div className="space-y-5 text-left animate-fadeIn w-full">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <span className="text-xl">🧮</span> Op-Amp Engineering Calculators — 5 Interactive Tools
        </h3>
        <p className="text-slate-600 dark:text-slate-400 text-xs md:text-sm mt-1 leading-relaxed">
          Every calculator shows its worked steps and audits the LIMITS alongside the ideal answer. Defaults reproduce the chapter's hand-verified
          worked examples (inverting −4.7 → −0.94 V · non-inverting gain 10 / BW 100 kHz / FPBW 15.92 kHz · differential 1.00 V · integrator −1000 V/s → −2.00 V · Schmitt ±1.35 V / 2.70 V).
          Enter the part's REAL output swing — never the rail voltages.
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

      {active === 'calc-op-01-inverting-amplifier' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Input resistor Rin (= input impedance)" value={iRin} onChange={setIRin} unit="Ω" />
            <NumField label="Feedback resistor Rf" value={iRf} onChange={setIRf} unit="Ω" />
            <NumField label="Input voltage Vin (DC or peak)" value={iVin} onChange={setIVin} unit="V" />
            <NumField label="Positive swing limit (real, at your load)" value={iSatP} onChange={setISatP} unit="V" />
            <NumField label="Negative swing magnitude (real)" value={iSatN} onChange={setISatN} unit="V" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Defaults are Lesson 6's audit case on ±12 V with LM358-class swing (+10.5 / −11.5 V). Try Vin = +3 V and watch the CLIP verdict.</p>
          </Panel>
          <ResultBox title="Inverting Amplifier Results" accent={!inv.valid ? 'rose' : inv.clipped ? 'rose' : 'emerald'} lines={inv.valid ? [
            `Gain Av = ${inv.gain.toFixed(3)} (${inv.gainDb.toFixed(2)} dB)`,
            `Ideal output = ${inv.idealOutputV.toFixed(3)} V`,
            `Real output = ${inv.actualOutputV.toFixed(3)} V${inv.clipped ? ' — CLIPPED' : ''}`,
            `Input impedance = ${(inv.inputImpedanceOhms / 1000).toFixed(1)} kΩ`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={inv.steps} warnings={inv.warnings} error={inv.error} />
        </div>
      )}

      {active === 'calc-op-02-noninverting-bandwidth-slew' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Ground-leg resistor R1" value={nR1} onChange={setNR1} unit="Ω" />
            <NumField label="Feedback resistor Rf" value={nRf} onChange={setNRf} unit="Ω" />
            <NumField label="Input peak voltage" value={nVin} onChange={setNVin} unit="V pk" />
            <NumField label="Signal frequency" value={nF} onChange={setNF} unit="Hz" />
            <NumField label="GBW (LM358 ~1 MHz, TL072 ~3 MHz class)" value={nGbw} onChange={setNGbw} unit="Hz" />
            <NumField label="Slew rate (LM358 ~0.5, TL072 ~13 class)" value={nSr} onChange={setNSr} unit="V/µs" />
            <NumField label="Positive swing limit" value={nSatP} onChange={setNSatP} unit="V" />
            <NumField label="Negative swing magnitude" value={nSatN} onChange={setNSatN} unit="V" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Defaults: gain 10, 0.5 Vpk in → 5 Vpk out; at 10 kHz the slew demand is 0.314 V/µs — inside the 0.5 V/µs class figure, with FPBW 15.92 kHz as the ceiling.</p>
          </Panel>
          <ResultBox title="Bandwidth & Slew Results" accent={!noninv.valid ? 'rose' : noninv.clipped || !noninv.slewOk ? 'rose' : 'emerald'} lines={noninv.valid ? [
            `Gain Av = ${noninv.gain.toFixed(2)} (${noninv.gainDb.toFixed(2)} dB)`,
            `Output peak = ${noninv.idealOutputPeakV.toFixed(2)} V pk${noninv.clipped ? ' — CLIPS' : ''}`,
            `Closed-loop BW = ${(noninv.closedLoopBandwidthHz / 1000).toFixed(1)} kHz`,
            `Slew required = ${noninv.requiredSlewVPerUs.toFixed(3)} V/µs (${noninv.slewOk ? 'OK' : 'EXCEEDS PART'})`,
            `Full-power BW = ${(noninv.fullPowerBandwidthHz / 1000).toFixed(2)} kHz`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={noninv.steps} warnings={noninv.warnings} error={noninv.error} />
        </div>
      )}

      {active === 'calc-op-03-differential-amplifier' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="R1 (inverting input)" value={dR1} onChange={setDR1} unit="Ω" />
            <NumField label="R2 (feedback)" value={dR2} onChange={setDR2} unit="Ω" />
            <NumField label="R3 (non-inverting input)" value={dR3} onChange={setDR3} unit="Ω" />
            <NumField label="R4 (non-inverting ground leg)" value={dR4} onChange={setDR4} unit="Ω" />
            <NumField label="V+ input voltage" value={dVp} onChange={setDVp} unit="V" />
            <NumField label="V− input voltage" value={dVm} onChange={setDVm} unit="V" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Defaults are matched (10 kΩ/100 kΩ): 100 mV of difference on ~1.05 V common mode → 1.00 V out. Change R4 to 101 kΩ and watch the common-mode leak appear.</p>
          </Panel>
          <ResultBox title="Differential Amplifier Results" accent={!diff.valid ? 'rose' : diff.matched ? 'emerald' : 'rose'} lines={diff.valid ? [
            `Ratios: ${diff.matched ? 'MATCHED' : 'MISMATCHED'}`,
            `Differential gain (R2/R1) = ${diff.differentialGain.toFixed(2)}`,
            `Output Vout = ${diff.outputV.toFixed(4)} V`,
            `Common-mode-only output = ${diff.commonModeOutputV.toFixed(4)} V`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={diff.steps} warnings={diff.warnings} error={diff.error} />
        </div>
      )}

      {active === 'calc-op-04-integrator-ramp' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Input resistor R" value={gR} onChange={setGR} unit="Ω" />
            <NumField label="Feedback capacitor C" value={gC} onChange={setGC} unit="nF" />
            <NumField label="Input voltage (DC step)" value={gVin} onChange={setGVin} unit="V" />
            <NumField label="Elapsed time" value={gT} onChange={setGT} unit="ms" />
            <NumField label="Initial output voltage" value={gV0} onChange={setGV0} unit="V" />
            <NumField label="Positive swing limit" value={gSatP} onChange={setGSatP} unit="V" />
            <NumField label="Negative swing magnitude" value={gSatN} onChange={setGSatN} unit="V" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Defaults are Calculator 4's anchor: RC = 1 ms, slope −1000 V/s. Raise the time past 11.5 ms and the saturation audit fires.</p>
          </Panel>
          <ResultBox title="Integrator Results" accent={!integ.valid ? 'rose' : integ.clipped ? 'rose' : 'emerald'} lines={integ.valid ? [
            `Time constant τ = ${(integ.timeConstantS * 1000).toFixed(3)} ms`,
            `Slope = ${integ.slopeVPerS.toFixed(1)} V/s`,
            `Ideal output = ${integ.idealOutputV.toFixed(3)} V`,
            `Real output = ${integ.actualOutputV.toFixed(3)} V${integ.clipped ? ' — CLIPPED' : ''}`,
            `Time to saturate = ${Number.isFinite(integ.timeToSaturateS) ? `${(integ.timeToSaturateS * 1000).toFixed(2)} ms` : '— (no ramp)'}`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={integ.steps} warnings={integ.warnings} error={integ.error} />
        </div>
      )}

      {active === 'calc-op-05-schmitt-trigger-thresholds' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Input resistor R1 (to the + node)" value={sR1} onChange={setSR1} unit="Ω" />
            <NumField label="Feedback resistor Rf (output to + node)" value={sRf} onChange={setSRf} unit="Ω" />
            <NumField label="Reference voltage Vref (− input)" value={sRef} onChange={setSRef} unit="V" />
            <NumField label="Positive output swing (real)" value={sSatP} onChange={setSSatP} unit="V" />
            <NumField label="Negative swing magnitude (real)" value={sSatN} onChange={setSSatN} unit="V" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Defaults are the symmetric flagship (±13.5 V illustrative swing). For a single-supply build enter the real asymmetric swings (e.g. +10.5 / 0.2 V) and a mid-band Vref — the band shifts honestly.</p>
          </Panel>
          <ResultBox title="Schmitt Threshold Results" accent={sch.valid ? 'emerald' : 'rose'} lines={sch.valid ? [
            `Upper threshold = ${sch.upperThresholdV.toFixed(3)} V`,
            `Lower threshold = ${sch.lowerThresholdV.toFixed(3)} V`,
            `Hysteresis width = ${sch.hysteresisWidthV.toFixed(3)} V`,
            `Trip (output +) = ${sch.thresholdForPositiveOutputV.toFixed(3)} V`,
            `Trip (output −) = ${sch.thresholdForNegativeOutputV.toFixed(3)} V`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={sch.steps} warnings={sch.warnings} error={sch.error} />
        </div>
      )}
    </div>
  );
}
