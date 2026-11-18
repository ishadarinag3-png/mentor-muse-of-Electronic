import React, { useMemo, useState } from 'react';
import type {
  ComponentCalculatorId,
  ComponentInteractiveCalculatorMeta,
} from '../../lib/componentLibrary/types';
import {
  calculateNtcResistance,
  calculateNtcTemperature,
  calculateThermistorDivider,
  calculateAdcResolution,
  calculateUltrasonicDistance,
  calculateBridgeOutput,
  type SenCalcStep,
} from '../../lib/componentLibrary/calculators/sensorsCalculatorEngine';
import { MathRenderer } from '../common/MathRenderer';

type CalcId =
  | 'calc-sen-01-ntc-beta'
  | 'calc-sen-02-thermistor-divider'
  | 'calc-sen-03-adc-resolution'
  | 'calc-sen-04-ultrasonic-ranging'
  | 'calc-sen-05-bridge-output';

const CALC_TABS: { id: CalcId; label: string; icon: string }[] = [
  { id: 'calc-sen-01-ntc-beta', label: '1. NTC Beta', icon: '🌡️' },
  { id: 'calc-sen-02-thermistor-divider', label: '2. Divider Readout', icon: '🔀' },
  { id: 'calc-sen-03-adc-resolution', label: '3. ADC Resolution', icon: '🔢' },
  { id: 'calc-sen-04-ultrasonic-ranging', label: '4. Ultrasonic', icon: '🦇' },
  { id: 'calc-sen-05-bridge-output', label: '5. Bridge Output', icon: '⚖️' },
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

const StepsBox = ({ steps, warnings, error }: { steps: SenCalcStep[]; warnings: string[]; error?: string }) => (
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

// Prop contract mirrors LogicInteractiveCalculators exactly:
// { calculatorsMeta, activeCalculatorId, onSelectCalculator }.
interface SensorsInteractiveCalculatorsProps {
  calculatorsMeta?: readonly ComponentInteractiveCalculatorMeta[];
  activeCalculatorId?: ComponentCalculatorId;
  onSelectCalculator?: (id: ComponentCalculatorId) => void;
}

export function SensorsInteractiveCalculators({ activeCalculatorId, onSelectCalculator }: SensorsInteractiveCalculatorsProps) {
  const [active, setActiveState] = useState<CalcId>(
    (CALC_TABS.some((t) => t.id === activeCalculatorId) ? activeCalculatorId : 'calc-sen-01-ntc-beta') as CalcId,
  );
  React.useEffect(() => {
    if (activeCalculatorId && CALC_TABS.some((t) => t.id === activeCalculatorId)) setActiveState(activeCalculatorId as CalcId);
  }, [activeCalculatorId]);
  const setActive = (id: CalcId) => {
    setActiveState(id);
    if (onSelectCalculator) onSelectCalculator(id as ComponentCalculatorId);
  };

  // --- Calculator 1: NTC beta, both directions (10K/B3950 anchor) ---
  const [bR25, setBR25] = useState(10000); const [bBeta, setBBeta] = useState(3950); const [bTemp, setBTemp] = useState(50); const [bMeasR, setBMeasR] = useState(3588);
  const ntcR = useMemo(() => calculateNtcResistance({ r25Ohms: bR25, betaK: bBeta, temperatureC: bTemp }), [bR25, bBeta, bTemp]);
  const ntcT = useMemo(() => calculateNtcTemperature({ r25Ohms: bR25, betaK: bBeta, resistanceOhms: bMeasR }), [bR25, bBeta, bMeasR]);
  // --- Calculator 2: Thermistor divider (Flagship A anchor) ---
  const [dVcc, setDVcc] = useState(3.3); const [dFix, setDFix] = useState(10000); const [dTemp, setDTemp] = useState(25);
  const div = useMemo(() => calculateThermistorDivider({ vccV: dVcc, fixedOhms: dFix, r25Ohms: bR25, betaK: bBeta, temperatureC: dTemp }), [dVcc, dFix, dTemp, bR25, bBeta]);
  // --- Calculator 3: ADC resolution (LM35 anchor) ---
  const [aVref, setAVref] = useState(5); const [aBits, setABits] = useState(10); const [aSens, setASens] = useState(10); const [aVin, setAVin] = useState(0.37);
  const adc = useMemo(() => calculateAdcResolution({ vrefV: aVref, bits: aBits, sensitivityMvPerUnit: aSens, inputVoltageV: aVin }), [aVref, aBits, aSens, aVin]);
  // --- Calculator 4: Ultrasonic (1 m anchor) ---
  const [uEcho, setUEcho] = useState(5820); const [uAirT, setUAirT] = useState(20);
  const us = useMemo(() => calculateUltrasonicDistance({ echoPulseUs: uEcho, airTemperatureC: uAirT }), [uEcho, uAirT]);
  // --- Calculator 5: Bridge (Flagship D anchor) ---
  const [wVex, setWVex] = useState(5); const [wX, setWX] = useState(0.002); const [wGain, setWGain] = useState(400);
  const br = useMemo(() => calculateBridgeOutput({ excitationV: wVex, deltaROverR: wX, gain: wGain }), [wVex, wX, wGain]);

  return (
    <div className="space-y-5 text-left animate-fadeIn w-full">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <span className="text-xl">🧮</span> Sensors & Transducers Engineering Calculators — 5 Interactive Tools
        </h3>
        <p className="text-slate-600 dark:text-slate-400 text-xs md:text-sm mt-1 leading-relaxed">
          Every calculator shows its worked steps and audits the LIMIT alongside the ideal answer. Defaults reproduce the chapter's hand-verified
          worked examples (NTC 3,588 Ω at 50 °C · divider 1.650 V and −36.66 mV/°C at 25 °C · LM35 0.488 °C/LSB at 10-bit/5 V ·
          echo 5.82 ms → 1.00 m at 20 °C · bridge 2.50 mV → 1.00 V at gain 400). Sensor constants are nominal class values — enter the exact
          part's datasheet figures for a production design.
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

      {active === 'calc-sen-01-ntc-beta' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="R25 — resistance at 25 °C (nominal)" value={bR25} onChange={setBR25} unit="Ω" />
            <NumField label="Beta B (nominal, class value)" value={bBeta} onChange={setBBeta} unit="K" />
            <NumField label="Forward: temperature → resistance" value={bTemp} onChange={setBTemp} unit="°C" />
            <NumField label="Inverse: measured resistance → temperature" value={bMeasR} onChange={setBMeasR} unit="Ω" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Defaults are the Lesson 3 anchor: 50 °C → 3,588 Ω, and 3,588 Ω → 50.0 °C back again. R25/Beta here also feed Calculator 2.</p>
          </Panel>
          <ResultBox title="Beta Equation Results" accent={ntcR.valid && ntcT.valid ? 'emerald' : 'rose'} lines={ntcR.valid && ntcT.valid ? [
            `R(${bTemp} °C) = ${ntcR.resistanceOhms.toFixed(1)} Ω`,
            `α there = ${ntcR.alphaPercentPerK.toFixed(2)} %/K`,
            `T(${bMeasR} Ω) = ${ntcT.temperatureC.toFixed(2)} °C`,
            `Model: nominal class constants`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={[...ntcR.steps, ...ntcT.steps]} warnings={[...ntcR.warnings, ...ntcT.warnings]} error={ntcR.error || ntcT.error} />
        </div>
      )}

      {active === 'calc-sen-02-thermistor-divider' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Divider supply VCC (ratiometric ref)" value={dVcc} onChange={setDVcc} unit="V" />
            <NumField label="Fixed resistor (setpoint-matched)" value={dFix} onChange={setDFix} unit="Ω" />
            <NumField label="Setpoint temperature" value={dTemp} onChange={setDTemp} unit="°C" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Uses Calculator 1's R25/Beta ({bR25} Ω / {bBeta} K). Defaults are Flagship A at 25 °C. Slide to 50 °C and watch sensitivity fall to −24.26 mV/°C.</p>
          </Panel>
          <ResultBox title="Divider Results" accent={div.valid ? 'emerald' : 'rose'} lines={div.valid ? [
            `R_NTC = ${div.rNtcOhms.toFixed(0)} Ω`,
            `Vout = ${div.voutV.toFixed(3)} V`,
            `Sensitivity = ${div.sensitivityMvPerC.toFixed(2)} mV/°C`,
            `Current = ${div.currentMa.toFixed(3)} mA · P = ${div.powerMw.toFixed(3)} mW`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={div.steps} warnings={div.warnings} error={div.error} />
        </div>
      )}

      {active === 'calc-sen-03-adc-resolution' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="ADC reference Vref" value={aVref} onChange={setAVref} unit="V" />
            <NumField label="Converter resolution" value={aBits} onChange={setABits} unit="bits" />
            <NumField label="Chain sensitivity S" value={aSens} onChange={setASens} unit="mV/unit" />
            <NumField label="Input voltage to convert" value={aVin} onChange={setAVin} unit="V" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Defaults are the LM35 anchor: 0.37 V (37 °C) → code ≈ 76, resolution 0.488 °C/LSB. Resolution is the step size — accuracy is Lesson 5's budget.</p>
          </Panel>
          <ResultBox title="Resolution Results" accent={adc.valid ? 'emerald' : 'rose'} lines={adc.valid ? [
            `LSB = ${adc.lsbMv.toFixed(3)} mV`,
            `Resolution = ${adc.unitsPerLsb.toFixed(3)} units/LSB`,
            `Code at ${aVin} V ≈ ${adc.codeAtInput.toFixed(1)}`,
            `Code span = ${adc.fullScaleUnits.toFixed(0)} units (theoretical)`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={adc.steps} warnings={adc.warnings} error={adc.error} />
        </div>
      )}

      {active === 'calc-sen-04-ultrasonic-ranging' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="ECHO pulse width" value={uEcho} onChange={setUEcho} unit="µs" />
            <NumField label="Air temperature along the path" value={uAirT} onChange={setUAirT} unit="°C" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Default is the Flagship C metre: 5,820 µs at 20 °C → 1.00 m. Drop the air to 0 °C and the same echo is 0.96 m — the correction is the lesson.</p>
          </Panel>
          <ResultBox title="Ranging Results" accent={us.valid ? 'emerald' : 'rose'} lines={us.valid ? [
            `c = ${us.speedOfSoundMps.toFixed(2)} m/s`,
            `Distance = ${us.distanceM.toFixed(3)} m`,
            `= ${us.distanceCm.toFixed(1)} cm`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={us.steps} warnings={us.warnings} error={us.error} />
        </div>
      )}

      {active === 'calc-sen-05-bridge-output' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Bridge excitation Vex" value={wVex} onChange={setWVex} unit="V" />
            <NumField label="Fractional change ΔR/R (GF × strain)" value={wX} onChange={setWX} unit="ratio" />
            <NumField label="Instrumentation gain G" value={wGain} onChange={setWGain} unit="V/V" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Defaults are Flagship D: 1000 µstrain × GF 2 = 0.002 → 2.50 mV → 1.00 V. Remember: the gain multiplies bridge offset identically — null first.</p>
          </Panel>
          <ResultBox title="Bridge Results" accent={br.valid ? 'emerald' : 'rose'} lines={br.valid ? [
            `Approx output = ${br.voutApproxMv.toFixed(3)} mV`,
            `Exact output = ${br.voutExactMv.toFixed(3)} mV`,
            `After gain = ${br.amplifiedExactV.toFixed(3)} V (exact)`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={br.steps} warnings={br.warnings} error={br.error} />
        </div>
      )}
    </div>
  );
}
