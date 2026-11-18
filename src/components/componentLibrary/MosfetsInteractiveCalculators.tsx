import React, { useMemo, useState } from 'react';
import type {
  ComponentCalculatorId,
  ComponentInteractiveCalculatorMeta,
} from '../../lib/componentLibrary/types';
import {
  calculateConductionLoss,
  calculateGateDrive,
  calculateSwitchingLoss,
  calculateSquareLaw,
  calculateJfetSelfBias,
  type MosCalcStep,
} from '../../lib/componentLibrary/calculators/mosfetsCalculatorEngine';
import { MathRenderer } from '../common/MathRenderer';

type CalcId =
  | 'calc-mos-01-conduction-loss-thermal'
  | 'calc-mos-02-gate-drive-charge'
  | 'calc-mos-03-switching-loss-estimate'
  | 'calc-mos-04-square-law-drain-current'
  | 'calc-mos-05-jfet-self-bias-qpoint';

const CALC_TABS: { id: CalcId; label: string; icon: string }[] = [
  { id: 'calc-mos-01-conduction-loss-thermal', label: '1. Conduction Loss / Tj', icon: '🔥' },
  { id: 'calc-mos-02-gate-drive-charge', label: '2. Gate Drive (Qg)', icon: '⚡' },
  { id: 'calc-mos-03-switching-loss-estimate', label: '3. Switching Loss', icon: '🔀' },
  { id: 'calc-mos-04-square-law-drain-current', label: '4. Square Law (Rough)', icon: '📈' },
  { id: 'calc-mos-05-jfet-self-bias-qpoint', label: '5. JFET Self-Bias', icon: '🎯' },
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

const StepsBox = ({ steps, warnings, error }: { steps: MosCalcStep[]; warnings: string[]; error?: string }) => (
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

// Prop contract mirrors BjtInteractiveCalculators exactly:
// { calculatorsMeta, activeCalculatorId, onSelectCalculator }.
interface MosfetsInteractiveCalculatorsProps {
  calculatorsMeta?: readonly ComponentInteractiveCalculatorMeta[];
  activeCalculatorId?: ComponentCalculatorId;
  onSelectCalculator?: (id: ComponentCalculatorId) => void;
}

export function MosfetsInteractiveCalculators({ activeCalculatorId, onSelectCalculator }: MosfetsInteractiveCalculatorsProps) {
  const [active, setActiveState] = useState<CalcId>(
    (CALC_TABS.some((t) => t.id === activeCalculatorId) ? activeCalculatorId : 'calc-mos-01-conduction-loss-thermal') as CalcId,
  );
  React.useEffect(() => {
    if (activeCalculatorId && CALC_TABS.some((t) => t.id === activeCalculatorId)) setActiveState(activeCalculatorId as CalcId);
  }, [activeCalculatorId]);
  const setActive = (id: CalcId) => {
    setActiveState(id);
    if (onSelectCalculator) onSelectCalculator(id as ComponentCalculatorId);
  };

  // --- Calculator 1: Conduction loss ---
  const [cId, setCId] = useState(5); const [cRds, setCRds] = useState(17.5); const [cTa, setCTa] = useState(25);
  const [cRth, setCRth] = useState(62); const [cTjMax, setCTjMax] = useState(150);
  const cond = useMemo(() => calculateConductionLoss({ drainCurrentA: cId, rdsOnMilliOhms: cRds, ambientTempC: cTa, thermalResistanceCPerW: cRth, maxJunctionTempC: cTjMax }), [cId, cRds, cTa, cRth, cTjMax]);
  // --- Calculator 2: Gate drive ---
  const [gQg, setGQg] = useState(50); const [gF, setGF] = useState(20); const [gV, setGV] = useState(10); const [gRg, setGRg] = useState(10);
  const gate = useMemo(() => calculateGateDrive({ totalGateChargeNc: gQg, switchingFreqKhz: gF, driveVoltageV: gV, gateResistorOhms: gRg }), [gQg, gF, gV, gRg]);
  // --- Calculator 3: Switching loss ---
  const [sV, setSV] = useState(24); const [sI, setSI] = useState(10); const [sTr, setSTr] = useState(50); const [sTf, setSTf] = useState(50); const [sF, setSF] = useState(20);
  const swl = useMemo(() => calculateSwitchingLoss({ busVoltageV: sV, drainCurrentA: sI, riseTimeNs: sTr, fallTimeNs: sTf, switchingFreqKhz: sF }), [sV, sI, sTr, sTf, sF]);
  // --- Calculator 4: Square law ---
  const [qK, setQK] = useState(100); const [qVgs, setQVgs] = useState(3.0); const [qVth, setQVth] = useState(2.0); const [qVds, setQVds] = useState(5);
  const sql = useMemo(() => calculateSquareLaw({ kMaPerV2: qK, vgsV: qVgs, vthV: qVth, vdsV: qVds }), [qK, qVgs, qVth, qVds]);
  // --- Calculator 5: JFET self-bias ---
  const [jIdss, setJIdss] = useState(8); const [jVp, setJVp] = useState(4); const [jRs, setJRs] = useState(1000); const [jRd, setJRd] = useState(2200); const [jVdd, setJVdd] = useState(12);
  const jfet = useMemo(() => calculateJfetSelfBias({ idssMa: jIdss, pinchOffMagnitudeV: jVp, sourceResistorOhms: jRs, drainResistorOhms: jRd, supplyV: jVdd }), [jIdss, jVp, jRs, jRd, jVdd]);

  return (
    <div className="space-y-5 text-left animate-fadeIn w-full">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <span className="text-xl">🧮</span> MOSFET & JFET Engineering Calculators — 5 Interactive Tools
        </h3>
        <p className="text-slate-600 dark:text-slate-400 text-xs md:text-sm mt-1 leading-relaxed">
          Every calculator shows its worked steps and states its model assumptions. Defaults reproduce the chapter's hand-verified
          worked examples (conduction 0.4375 W / Tj 52.13 °C · gate 1.0 mA / 10 mW · switching 0.24 W / 12 µJ · square law 100 mA / 200 mS · JFET 2.00 mA / −2.00 V).
          VGS(th) is a range — switches are designed from RDS(on) at the drive voltage, never from threshold.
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

      {active === 'calc-mos-01-conduction-loss-thermal' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Drain current ID" value={cId} onChange={setCId} unit="A" />
            <NumField label="RDS(on) at YOUR VGS (use the HOT value)" value={cRds} onChange={setCRds} unit="mΩ" />
            <NumField label="Ambient temperature Ta" value={cTa} onChange={setCTa} unit="°C" />
            <NumField label="RθJA (your mounting, datasheet)" value={cRth} onChange={setCRth} unit="°C/W" />
            <NumField label="Maximum Tj (datasheet)" value={cTjMax} onChange={setCTjMax} unit="°C" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Defaults: IRFZ44N anchor RDS(on) 17.5 mΩ at VGS = 10 V, free-air-class RθJA 62 °C/W. Add Calculator 3's switching loss for PWM Tj.</p>
          </Panel>
          <ResultBox title="Conduction Results" accent={!cond.valid ? 'rose' : cond.status.startsWith('SAFE') ? 'emerald' : 'rose'} lines={cond.valid ? [
            `VDS(on) = ${(cond.vdsOnV * 1000).toFixed(1)} mV`,
            `Conduction loss Pcond = ${cond.conductionPowerW.toFixed(4)} W`,
            `Junction temperature Tj = ${cond.junctionTempC.toFixed(2)} °C`,
            `Margin to Tj(max) = ${cond.marginToMaxC.toFixed(2)} °C`,
            `Status: ${cond.status}`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={cond.steps} warnings={cond.warnings} error={cond.error} />
        </div>
      )}

      {active === 'calc-mos-02-gate-drive-charge' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Total gate charge Qg (at YOUR bus VDS)" value={gQg} onChange={setGQg} unit="nC" />
            <NumField label="Switching frequency" value={gF} onChange={setGF} unit="kHz" />
            <NumField label="Drive voltage" value={gV} onChange={setGV} unit="V" />
            <NumField label="Gate resistor RG" value={gRg} onChange={setGRg} unit="Ω" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Gate power is dissipated in the driver + RG, not in the MOSFET. Peak current here is the initial estimate — plateau current sets real switching time.</p>
          </Panel>
          <ResultBox title="Gate-Drive Results" accent={gate.valid ? 'emerald' : 'rose'} lines={gate.valid ? [
            `Average gate current = ${gate.averageGateCurrentMa.toFixed(2)} mA`,
            `Gate power = ${gate.gatePowerMw.toFixed(2)} mW`,
            `Initial peak estimate = ${gate.peakGateCurrentA.toFixed(2)} A`,
            `Charge per cycle = ${gate.chargePerCycleNc.toFixed(1)} nC`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={gate.steps} warnings={gate.warnings} error={gate.error} />
        </div>
      )}

      {active === 'calc-mos-03-switching-loss-estimate' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Bus voltage VDS" value={sV} onChange={setSV} unit="V" />
            <NumField label="Drain current ID" value={sI} onChange={setSI} unit="A" />
            <NumField label="Rise time tr (at fitted RG)" value={sTr} onChange={setSTr} unit="ns" />
            <NumField label="Fall time tf (at fitted RG)" value={sTf} onChange={setSTf} unit="ns" />
            <NumField label="Switching frequency" value={sF} onChange={setSF} unit="kHz" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Triangular-overlap estimate. Larger RG stretches tr/tf: less EMI, more loss. Body-diode Qrr loss in bridges is extra.</p>
          </Panel>
          <ResultBox title="Switching-Loss Results" accent={swl.valid ? 'emerald' : 'rose'} lines={swl.valid ? [
            `Energy per cycle = ${swl.energyPerCycleUj.toFixed(2)} µJ`,
            `Switching power Psw = ${swl.switchingPowerW.toFixed(3)} W`,
            `Total transition time = ${swl.transitionTimeNs.toFixed(0)} ns`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={swl.steps} warnings={swl.warnings} error={swl.error} />
        </div>
      )}

      {active === 'calc-mos-04-square-law-drain-current' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="K (model parameter, kn/2)" value={qK} onChange={setQK} unit="mA/V²" />
            <NumField label="Gate-source voltage VGS" value={qVgs} onChange={setQVgs} unit="V" />
            <NumField label="Vth point (inside the range!)" value={qVth} onChange={setQVth} unit="V" />
            <NumField label="Drain-source voltage VDS" value={qVds} onChange={setQVds} unit="V" />
            <p className="text-[11px] text-rose-500 dark:text-rose-400 font-bold">ROUGH long-channel teaching model. Re-run at both Vth range edges (e.g. 2 V and 4 V) before believing anything. Never design a switch from this — use Calculator 1.</p>
          </Panel>
          <ResultBox title="Square-Law Results (Model Only)" accent={sql.valid ? 'sky' : 'rose'} lines={sql.valid ? [
            `Overdrive VOV = ${sql.overdriveV.toFixed(2)} V`,
            `Drain current ID = ${sql.drainCurrentMa.toFixed(1)} mA`,
            `Transconductance gm = ${sql.transconductanceMs.toFixed(1)} mS`,
            `Region: ${sql.region}`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={sql.steps} warnings={sql.warnings} error={sql.error} />
        </div>
      )}

      {active === 'calc-mos-05-jfet-self-bias-qpoint' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="IDSS (re-run at datasheet corners!)" value={jIdss} onChange={setJIdss} unit="mA" />
            <NumField label="Pinch-off magnitude |VP|" value={jVp} onChange={setJVp} unit="V" />
            <NumField label="Source resistor RS" value={jRs} onChange={setJRs} unit="Ω" />
            <NumField label="Drain resistor RD" value={jRd} onChange={setJRd} unit="Ω" />
            <NumField label="Supply VDD" value={jVdd} onChange={setJVdd} unit="V" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Defaults are the chapter's ILLUSTRATIVE device (IDSS 8 mA, VP −4 V). Your JFET's pinout comes from ITS datasheet — they vary.</p>
          </Panel>
          <ResultBox title="Self-Bias Q-Point Results" accent={jfet.valid ? 'emerald' : 'rose'} lines={jfet.valid ? [
            `IDQ = ${jfet.drainCurrentMa.toFixed(3)} mA`,
            `VGSQ = ${jfet.vgsV.toFixed(3)} V`,
            `gm = ${jfet.gmMs.toFixed(2)} mS (gm0 = ${jfet.gm0Ms.toFixed(2)} mS)`,
            `VDS = ${jfet.vdsV.toFixed(2)} V`,
            `Region: ${jfet.region}`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={jfet.steps} warnings={jfet.warnings} error={jfet.error} />
        </div>
      )}
    </div>
  );
}
