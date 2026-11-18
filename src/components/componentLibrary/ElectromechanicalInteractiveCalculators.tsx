import React, { useMemo, useState } from 'react';
import type {
  ComponentCalculatorId,
  ComponentInteractiveCalculatorMeta,
} from '../../lib/componentLibrary/types';
import {
  calculateCrystalLoadCaps,
  calculateRelayDriver,
  calculateMotorStall,
  calculateDebounceRc,
  calculateSpeakerPower,
  type EmCalcStep,
} from '../../lib/componentLibrary/calculators/electromechanicalCalculatorEngine';
import { MathRenderer } from '../common/MathRenderer';

type CalcId =
  | 'calc-em-01-crystal-load-capacitance'
  | 'calc-em-02-relay-coil-driver'
  | 'calc-em-03-dc-motor-stall-driver'
  | 'calc-em-04-switch-debounce-rc'
  | 'calc-em-05-speaker-power';

const CALC_TABS: { id: CalcId; label: string; icon: string }[] = [
  { id: 'calc-em-01-crystal-load-capacitance', label: '1. Crystal Load Caps', icon: '🔮' },
  { id: 'calc-em-02-relay-coil-driver', label: '2. Relay Driver', icon: '🧲' },
  { id: 'calc-em-03-dc-motor-stall-driver', label: '3. Motor Stall', icon: '🌀' },
  { id: 'calc-em-04-switch-debounce-rc', label: '4. Debounce RC', icon: '🔘' },
  { id: 'calc-em-05-speaker-power', label: '5. Speaker Power', icon: '🔊' },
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

const StepsBox = ({ steps, warnings, error }: { steps: EmCalcStep[]; warnings: string[]; error?: string }) => (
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

// Prop contract mirrors SensorsInteractiveCalculators exactly:
// { calculatorsMeta, activeCalculatorId, onSelectCalculator }.
interface ElectromechanicalInteractiveCalculatorsProps {
  calculatorsMeta?: readonly ComponentInteractiveCalculatorMeta[];
  activeCalculatorId?: ComponentCalculatorId;
  onSelectCalculator?: (id: ComponentCalculatorId) => void;
}

export function ElectromechanicalInteractiveCalculators({ activeCalculatorId, onSelectCalculator }: ElectromechanicalInteractiveCalculatorsProps) {
  const [active, setActiveState] = useState<CalcId>(
    (CALC_TABS.some((t) => t.id === activeCalculatorId) ? activeCalculatorId : 'calc-em-01-crystal-load-capacitance') as CalcId,
  );
  React.useEffect(() => {
    if (activeCalculatorId && CALC_TABS.some((t) => t.id === activeCalculatorId)) setActiveState(activeCalculatorId as CalcId);
  }, [activeCalculatorId]);
  const setActive = (id: CalcId) => {
    setActiveState(id);
    if (onSelectCalculator) onSelectCalculator(id as ComponentCalculatorId);
  };

  // --- Calculator 1: Crystal load caps (Flagship B anchor) ---
  const [xCl, setXCl] = useState(18); const [xStray, setXStray] = useState(5);
  const xtal = useMemo(() => calculateCrystalLoadCaps({ targetClPf: xCl, strayPf: xStray }), [xCl, xStray]);
  // --- Calculator 2: Relay driver (Flagship A / SRD class anchor) ---
  const [rV, setRV] = useState(5); const [rR, setRR] = useState(70); const [rBeta, setRBeta] = useState(10); const [rDrive, setRDrive] = useState(5); const [rVbe, setRVbe] = useState(0.7); const [rVce, setRVce] = useState(0.2);
  const relay = useMemo(() => calculateRelayDriver({ coilVoltageV: rV, coilResistanceOhms: rR, forcedBeta: rBeta, driveVoltageV: rDrive, vbeV: rVbe, vceSatV: rVce }), [rV, rR, rBeta, rDrive, rVbe, rVce]);
  // --- Calculator 3: Motor stall (illustrative motor anchor) ---
  const [mV, setMV] = useState(6); const [mR, setMR] = useState(3); const [mRun, setMRun] = useState(0.5); const [mRds, setMRds] = useState(50);
  const motor = useMemo(() => calculateMotorStall({ supplyV: mV, windingResistanceOhms: mR, runCurrentA: mRun, driverRdsOnMilliOhms: mRds }), [mV, mR, mRun, mRds]);
  // --- Calculator 4: Debounce (Flagship D anchor) ---
  const [dR, setDR] = useState(68000); const [dC, setDC] = useState(100); const [dVcc, setDVcc] = useState(5); const [dVtp, setDVtp] = useState(3.5); const [dVtm, setDVtm] = useState(1.5); const [dBounce, setDBounce] = useState(5);
  const deb = useMemo(() => calculateDebounceRc({ resistanceOhms: dR, capacitanceNf: dC, vccV: dVcc, vtPlusV: dVtp, vtMinusV: dVtm, bounceMs: dBounce }), [dR, dC, dVcc, dVtp, dVtm, dBounce]);
  // --- Calculator 5: Speaker power (sine anchor) ---
  const [sVpp, setSVpp] = useState(10); const [sZ, setSZ] = useState(8);
  const spk = useMemo(() => calculateSpeakerPower({ vppV: sVpp, impedanceOhms: sZ }), [sVpp, sZ]);

  return (
    <div className="space-y-5 text-left animate-fadeIn w-full">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <span className="text-xl">🧮</span> Electromechanical & Frequency Engineering Calculators — 5 Interactive Tools
        </h3>
        <p className="text-slate-600 dark:text-slate-400 text-xs md:text-sm mt-1 leading-relaxed">
          Every calculator shows its worked steps and audits the LIMIT alongside the ideal answer. Defaults reproduce the chapter's hand-verified
          worked examples (crystal CL 18 pF / stray 5 pF → 26 pF legs · SRD-class coil 71.43 mA, RB 602 Ω · illustrative motor stall 2.0 A, back-EMF 4.5 V ·
          debounce τ 6.8 ms → 8.19 ms vs 5 ms bounce · 10 Vpp into 8 Ω → 1.5625 W). Device constants are entered from the exact part's datasheet.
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

      {active === 'calc-em-01-crystal-load-capacitance' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Crystal load capacitance CL (datasheet)" value={xCl} onChange={setXCl} unit="pF" />
            <NumField label="Stray capacitance estimate (layout)" value={xStray} onChange={setXStray} unit="pF" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Defaults are Flagship B. Try CL 12.5 pF / stray 3 pF for the 32.768 kHz variant: legs come out 19 pF. Same model as Capacitors diag-cap-10.</p>
          </Panel>
          <ResultBox title="Load-Cap Results" accent={xtal.valid ? 'emerald' : 'rose'} lines={xtal.valid ? [
            `C1 = C2 = ${xtal.eachCapacitorPf.toFixed(1)} pF`,
            `Series pair = ${xtal.seriesCombinationPf.toFixed(1)} pF`,
            `Achieved CL = ${xtal.achievedClPf.toFixed(1)} pF`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={xtal.steps} warnings={xtal.warnings} error={xtal.error} />
        </div>
      )}

      {active === 'calc-em-02-relay-coil-driver' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Coil voltage" value={rV} onChange={setRV} unit="V" />
            <NumField label="Coil resistance (datasheet)" value={rR} onChange={setRR} unit="Ω" />
            <NumField label="Forced beta (design choice)" value={rBeta} onChange={setRBeta} unit="—" />
            <NumField label="Drive (GPIO) voltage" value={rDrive} onChange={setRDrive} unit="V" />
            <NumField label="VBE of the driver" value={rVbe} onChange={setRVbe} unit="V" />
            <NumField label="VCE(sat) of the driver" value={rVce} onChange={setRVce} unit="V" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Defaults are the SRD-05VDC-SL-C class anchor and Flagship A. The flyback diode across the coil is mandatory — it must carry the full coil current at turn-off (Folder 02).</p>
          </Panel>
          <ResultBox title="Driver Results" accent={relay.valid ? 'emerald' : 'rose'} lines={relay.valid ? [
            `Icoil = ${relay.coilCurrentMa.toFixed(2)} mA`,
            `Pcoil = ${relay.coilPowerMw.toFixed(1)} mW`,
            `IB = ${relay.baseCurrentMa.toFixed(2)} mA`,
            `RB = ${relay.baseResistorOhms.toFixed(0)} Ω (fit 560 Ω)`,
            `Transistor P ≈ ${relay.transistorPowerMw.toFixed(1)} mW`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={relay.steps} warnings={relay.warnings} error={relay.error} />
        </div>
      )}

      {active === 'calc-em-03-dc-motor-stall-driver' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Supply voltage" value={mV} onChange={setMV} unit="V" />
            <NumField label="Winding resistance (cold, measured)" value={mR} onChange={setMR} unit="Ω" />
            <NumField label="Run current (measured)" value={mRun} onChange={setMRun} unit="A" />
            <NumField label="Driver RDS(on)" value={mRds} onChange={setMRds} unit="mΩ" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Defaults are the chapter's ILLUSTRATIVE motor — enter YOUR motor's measured values. The stall/run ratio is motor-specific; this calculator reports the entered motor only.</p>
          </Panel>
          <ResultBox title="Motor Results" accent={motor.valid ? 'emerald' : 'rose'} lines={motor.valid ? [
            `Istall = ${motor.stallCurrentA.toFixed(2)} A`,
            `Back-EMF at run = ${motor.backEmfAtRunV.toFixed(2)} V`,
            `Stall/run ratio = ${motor.stallToRunRatio.toFixed(1)}×`,
            `Driver P: ${motor.driverPowerAtStallW.toFixed(3)} W stall · ${motor.driverPowerAtRunW.toFixed(4)} W run`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={motor.steps} warnings={motor.warnings} error={motor.error} />
        </div>
      )}

      {active === 'calc-em-04-switch-debounce-rc' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Debounce resistor R" value={dR} onChange={setDR} unit="Ω" />
            <NumField label="Debounce capacitor C" value={dC} onChange={setDC} unit="nF" />
            <NumField label="Rail VCC" value={dVcc} onChange={setDVcc} unit="V" />
            <NumField label="Schmitt VT+ (entered)" value={dVtp} onChange={setDVtp} unit="V" />
            <NumField label="Schmitt VT− (entered)" value={dVtm} onChange={setDVtm} unit="V" />
            <NumField label="Worst-case bounce (entered)" value={dBounce} onChange={setDBounce} unit="ms" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Defaults are Flagship D (the fitted 68 kΩ design). Drop R to 47 kΩ and watch the margin over 5 ms bounce shrink to 5.66 ms. Same model as Logic Calculator 5.</p>
          </Panel>
          <ResultBox title="Debounce Results" accent={deb.valid ? (deb.coversBounce ? 'emerald' : 'rose') : 'rose'} lines={deb.valid ? [
            `τ = ${deb.tauMs.toFixed(2)} ms`,
            `t+ = ${deb.chargeTimeMs.toFixed(2)} ms`,
            `t− (through R, bleed path) = ${deb.dischargeTimeMs.toFixed(2)} ms`,
            deb.coversBounce ? 'COVERS the entered bounce ✓' : 'Does NOT cover the entered bounce ✗',
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={deb.steps} warnings={deb.warnings} error={deb.error} />
        </div>
      )}

      {active === 'calc-em-05-speaker-power' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Sine drive at the speaker" value={sVpp} onChange={setSVpp} unit="Vpp" />
            <NumField label="Impedance at the frequency of interest" value={sZ} onChange={setSZ} unit="Ω" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Sine model only. Remember Lesson 4: an ACTIVE buzzer takes plain DC; a PASSIVE buzzer wants a square wave near resonance — neither is this calculator's sine-into-speaker case.</p>
          </Panel>
          <ResultBox title="Speaker Results" accent={spk.valid ? 'emerald' : 'rose'} lines={spk.valid ? [
            `Vrms = ${spk.vrmsV.toFixed(3)} V`,
            `Power = ${spk.powerW.toFixed(4)} W`,
            `Irms = ${spk.currentRmsA.toFixed(3)} A`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={spk.steps} warnings={spk.warnings} error={spk.error} />
        </div>
      )}
    </div>
  );
}
