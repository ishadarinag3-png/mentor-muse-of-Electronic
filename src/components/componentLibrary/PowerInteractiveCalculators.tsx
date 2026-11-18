import React, { useMemo, useState } from 'react';
import type {
  ComponentCalculatorId,
  ComponentInteractiveCalculatorMeta,
} from '../../lib/componentLibrary/types';
import {
  calculateLm317Output,
  calculateLinearThermal,
  calculateBuckDutyLoss,
  calculateLdoHeadroom,
  calculateBatteryRuntime,
  type PwrCalcStep,
} from '../../lib/componentLibrary/calculators/powerCalculatorEngine';
import { MathRenderer } from '../common/MathRenderer';

type CalcId =
  | 'calc-pwr-01-lm317-output'
  | 'calc-pwr-02-linear-thermal'
  | 'calc-pwr-03-buck-duty-loss'
  | 'calc-pwr-04-ldo-headroom'
  | 'calc-pwr-05-battery-runtime';

const CALC_TABS: { id: CalcId; label: string; icon: string }[] = [
  { id: 'calc-pwr-01-lm317-output', label: '1. LM317 Output', icon: '🎛️' },
  { id: 'calc-pwr-02-linear-thermal', label: '2. Linear Thermal', icon: '🌡️' },
  { id: 'calc-pwr-03-buck-duty-loss', label: '3. Buck Duty + Loss', icon: '⚡' },
  { id: 'calc-pwr-04-ldo-headroom', label: '4. LDO Headroom', icon: '📏' },
  { id: 'calc-pwr-05-battery-runtime', label: '5. Battery Runtime', icon: '🔋' },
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

const StepsBox = ({ steps, warnings, error }: { steps: PwrCalcStep[]; warnings: string[]; error?: string }) => (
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

// Prop contract mirrors OpampsInteractiveCalculators exactly:
// { calculatorsMeta, activeCalculatorId, onSelectCalculator }.
interface PowerInteractiveCalculatorsProps {
  calculatorsMeta?: readonly ComponentInteractiveCalculatorMeta[];
  activeCalculatorId?: ComponentCalculatorId;
  onSelectCalculator?: (id: ComponentCalculatorId) => void;
}

export function PowerInteractiveCalculators({ activeCalculatorId, onSelectCalculator }: PowerInteractiveCalculatorsProps) {
  const [active, setActiveState] = useState<CalcId>(
    (CALC_TABS.some((t) => t.id === activeCalculatorId) ? activeCalculatorId : 'calc-pwr-01-lm317-output') as CalcId,
  );
  React.useEffect(() => {
    if (activeCalculatorId && CALC_TABS.some((t) => t.id === activeCalculatorId)) setActiveState(activeCalculatorId as CalcId);
  }, [activeCalculatorId]);
  const setActive = (id: CalcId) => {
    setActiveState(id);
    if (onSelectCalculator) onSelectCalculator(id as ComponentCalculatorId);
  };

  // --- Calculator 1: LM317 ---
  const [aR1, setAR1] = useState(240); const [aR2, setAR2] = useState(720); const [aIadj, setAIadj] = useState(50); const [aTarget, setATarget] = useState(5);
  const lm = useMemo(() => calculateLm317Output({ r1Ohms: aR1, r2Ohms: aR2, iAdjUa: aIadj, targetOutputV: aTarget }), [aR1, aR2, aIadj, aTarget]);
  // --- Calculator 2: Linear thermal ---
  const [tVin, setTVin] = useState(12); const [tVout, setTVout] = useState(5); const [tI, setTI] = useState(1); const [tIq, setTIq] = useState(5);
  const [tTa, setTTa] = useState(25); const [tRja, setTRja] = useState(50); const [tRjc, setTRjc] = useState(5); const [tRsink, setTRsink] = useState(7); const [tTjMax, setTTjMax] = useState(125);
  const lt = useMemo(() => calculateLinearThermal({ vinV: tVin, voutV: tVout, ioutA: tI, iqMa: tIq, ambientC: tTa, rThetaJaCW: tRja, rThetaJcCW: tRjc, rThetaSinkCW: tRsink, tjMaxC: tTjMax }), [tVin, tVout, tI, tIq, tTa, tRja, tRjc, tRsink, tTjMax]);
  // --- Calculator 3: Buck ---
  const [bVin, setBVin] = useState(12); const [bVout, setBVout] = useState(5); const [bI, setBI] = useState(2); const [bL, setBL] = useState(33);
  const [bF, setBF] = useState(150); const [bRhs, setBRhs] = useState(100); const [bRls, setBRls] = useState(100);
  const bk = useMemo(() => calculateBuckDutyLoss({ vinV: bVin, voutV: bVout, ioutA: bI, inductanceUh: bL, frequencyKhz: bF, rdsHighSideMohm: bRhs, rdsLowSideMohm: bRls }), [bVin, bVout, bI, bL, bF, bRhs, bRls]);
  // --- Calculator 4: LDO headroom ---
  const [lMin, setLMin] = useState(4.8); const [lMax, setLMax] = useState(5.25); const [lVout, setLVout] = useState(3.3); const [lI, setLI] = useState(0.5);
  const [lVdo, setLVdo] = useState(1.2); const [lIq, setLIq] = useState(5);
  const ld = useMemo(() => calculateLdoHeadroom({ vinMinV: lMin, vinMaxV: lMax, voutV: lVout, ioutA: lI, dropoutV: lVdo, iqMa: lIq }), [lMin, lMax, lVout, lI, lVdo, lIq]);
  // --- Calculator 5: Battery runtime ---
  const [rMah, setRMah] = useState(10000); const [rVbat, setRVbat] = useState(3.7); const [rVout, setRVout] = useState(5); const [rMa, setRMa] = useState(1000); const [rEff, setREff] = useState(85);
  const rt = useMemo(() => calculateBatteryRuntime({ capacityMah: rMah, batteryVoltageV: rVbat, voutV: rVout, loadCurrentMa: rMa, efficiencyPercent: rEff }), [rMah, rVbat, rVout, rMa, rEff]);

  return (
    <div className="space-y-5 text-left animate-fadeIn w-full">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <span className="text-xl">🧮</span> Power Management Engineering Calculators — 5 Interactive Tools
        </h3>
        <p className="text-slate-600 dark:text-slate-400 text-xs md:text-sm mt-1 leading-relaxed">
          Every calculator shows its worked steps and audits the LIMITS alongside the ideal answer. Defaults reproduce the chapter's hand-verified
          worked examples (LM317 5.036 V · linear 7.06 W / Tj 378 °C bare vs 109.7 °C sunk · buck D 0.4167 / ΔIL 0.589 A / 0.40 W · LDO margin 0.30 V · runtime 6.29 h).
          Enter the exact part's datasheet figures — dropout and Rθ at YOUR corner, never the headline typicals.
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

      {active === 'calc-pwr-01-lm317-output' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="R1 (OUT–ADJ, 240 Ω canonical)" value={aR1} onChange={setAR1} unit="Ω" />
            <NumField label="R2 (ADJ–GND, as fitted)" value={aR2} onChange={setAR2} unit="Ω" />
            <NumField label="IADJ (50 µA class typical)" value={aIadj} onChange={setAIadj} unit="µA" />
            <NumField label="Target output (for the R2 solver)" value={aTarget} onChange={setATarget} unit="V" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Defaults are Lesson 3/6's anchor: 5.036 V as fitted; the solver's exact R2 for 5.000 V is ≈ 713 Ω — fit the nearest E96 and re-check.</p>
          </Panel>
          <ResultBox title="LM317 Results" accent={lm.valid ? 'emerald' : 'rose'} lines={lm.valid ? [
            `Vout (fitted divider) = ${lm.outputV.toFixed(3)} V`,
            `Divider current = ${lm.dividerCurrentMa.toFixed(2)} mA`,
            `Exact R2 for target = ${lm.suggestedR2Ohms.toFixed(1)} Ω`,
            `Vout at that R2 = ${lm.suggestedOutputV.toFixed(3)} V`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={lm.steps} warnings={lm.warnings} error={lm.error} />
        </div>
      )}

      {active === 'calc-pwr-02-linear-thermal' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Input voltage Vin" value={tVin} onChange={setTVin} unit="V" />
            <NumField label="Output voltage Vout" value={tVout} onChange={setTVout} unit="V" />
            <NumField label="Load current" value={tI} onChange={setTI} unit="A" />
            <NumField label="Quiescent current Iq" value={tIq} onChange={setTIq} unit="mA" />
            <NumField label="Ambient temperature Ta" value={tTa} onChange={setTTa} unit="°C" />
            <NumField label="RθJA (no heatsink, your board)" value={tRja} onChange={setTRja} unit="°C/W" />
            <NumField label="RθJC (junction-to-case)" value={tRjc} onChange={setTRjc} unit="°C/W" />
            <NumField label="Rθ sink chain (interface + sink)" value={tRsink} onChange={setTRsink} unit="°C/W" />
            <NumField label="Tj limit" value={tTjMax} onChange={setTTjMax} unit="°C" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Defaults are Flagship B (7805): 7.06 W, Tj 378 °C bare vs 109.7 °C heatsunk. Raise Ta to 50 °C and watch the heatsunk verdict flip to FAIL.</p>
          </Panel>
          <ResultBox title="Linear Thermal Results" accent={!lt.valid ? 'rose' : lt.tjWithHeatsinkC > tTjMax ? 'rose' : 'emerald'} lines={lt.valid ? [
            `Dissipation PD = ${lt.dissipationW.toFixed(3)} W`,
            `Efficiency = ${lt.efficiencyPercent.toFixed(2)} %`,
            `Tj no heatsink = ${lt.tjNoHeatsinkC.toFixed(1)} °C ${lt.noHeatsinkOk ? '(OK)' : '(OVER LIMIT)'}`,
            `Tj with heatsink = ${lt.tjWithHeatsinkC.toFixed(1)} °C`,
            `Heatsink required: ${lt.heatsinkRequired ? 'YES' : 'no'}`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={lt.steps} warnings={lt.warnings} error={lt.error} />
        </div>
      )}

      {active === 'calc-pwr-03-buck-duty-loss' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Input voltage Vin" value={bVin} onChange={setBVin} unit="V" />
            <NumField label="Output voltage Vout" value={bVout} onChange={setBVout} unit="V" />
            <NumField label="Load current" value={bI} onChange={setBI} unit="A" />
            <NumField label="Inductance L" value={bL} onChange={setBL} unit="µH" />
            <NumField label="Switching frequency" value={bF} onChange={setBF} unit="kHz" />
            <NumField label="RDS(on) high-side" value={bRhs} onChange={setBRhs} unit="mΩ" />
            <NumField label="RDS(on) low-side" value={bRls} onChange={setBRls} unit="mΩ" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Defaults are Flagship C: D 41.7%, ΔIL 0.589 A (29% of load — in band), conduction 0.40 W. The efficiency shown is an UPPER bound (conduction only).</p>
          </Panel>
          <ResultBox title="Buck Results" accent={bk.valid ? 'emerald' : 'rose'} lines={bk.valid ? [
            `Duty D = ${bk.dutyCycle.toFixed(4)} (${(bk.dutyCycle * 100).toFixed(1)} %)`,
            `Ripple ΔIL = ${bk.rippleCurrentA.toFixed(3)} A`,
            `Ipk / Ivalley = ${bk.peakCurrentA.toFixed(3)} / ${bk.valleyCurrentA.toFixed(3)} A (${bk.ccm ? 'CCM' : 'DCM'})`,
            `Conduction loss = ${bk.totalConductionW.toFixed(3)} W`,
            `Efficiency UPPER bound = ${bk.efficiencyUpperBoundPercent.toFixed(2)} %`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={bk.steps} warnings={bk.warnings} error={bk.error} />
        </div>
      )}

      {active === 'calc-pwr-04-ldo-headroom' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Vin minimum (true extreme at the pins)" value={lMin} onChange={setLMin} unit="V" />
            <NumField label="Vin maximum" value={lMax} onChange={setLMax} unit="V" />
            <NumField label="Output voltage Vout" value={lVout} onChange={setLVout} unit="V" />
            <NumField label="Load current" value={lI} onChange={setLI} unit="A" />
            <NumField label="Dropout VDO at YOUR current/temp" value={lVdo} onChange={setLVdo} unit="V" />
            <NumField label="Quiescent current Iq" value={lIq} onChange={setLIq} unit="mA" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Defaults: AMS1117-class 3.3 V rail from a 5 V feed — headroom 1.50 V, margin 0.30 V (passes, at the margin guidance floor). Lower Vin(min) to 4.4 V and watch dropout bite.</p>
          </Panel>
          <ResultBox title="LDO Headroom Results" accent={!ld.valid ? 'rose' : ld.dropoutOk ? 'emerald' : 'rose'} lines={ld.valid ? [
            `Headroom at Vin(min) = ${ld.headroomV.toFixed(3)} V`,
            `Dropout margin = ${ld.dropoutMarginV.toFixed(3)} V — ${ld.dropoutOk ? 'IN REGULATION' : 'DROPOUT'}`,
            `Worst-case PD at Vin(max) = ${ld.worstCaseDissipationW.toFixed(3)} W`,
            `Efficiency = ${ld.efficiencyAtVinMinPercent.toFixed(1)} % @Vin(min) · ${ld.efficiencyAtVinMaxPercent.toFixed(1)} % @Vin(max)`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={ld.steps} warnings={ld.warnings} error={ld.error} />
        </div>
      )}

      {active === 'calc-pwr-05-battery-runtime' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Battery capacity" value={rMah} onChange={setRMah} unit="mAh" />
            <NumField label="Battery nominal voltage" value={rVbat} onChange={setRVbat} unit="V" />
            <NumField label="Regulated output voltage" value={rVout} onChange={setRVout} unit="V" />
            <NumField label="Load current at the output" value={rMa} onChange={setRMa} unit="mA" />
            <NumField label="Regulator efficiency at this load" value={rEff} onChange={setREff} unit="%" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Defaults are the chapter anchor: 37 Wh pack, 5 W load, 85% → 6.29 h. Nameplate capacity overstates usable energy — derate for service (Project 5 measures the real gap).</p>
          </Panel>
          <ResultBox title="Battery Runtime Results" accent={rt.valid ? 'emerald' : 'rose'} lines={rt.valid ? [
            `Battery energy = ${rt.batteryEnergyWh.toFixed(2)} Wh`,
            `Load power = ${rt.outputPowerW.toFixed(3)} W`,
            `Battery-side power = ${rt.inputPowerW.toFixed(3)} W`,
            `Avg battery current = ${rt.averageBatteryCurrentA.toFixed(3)} A`,
            `Runtime = ${rt.runtimeHours.toFixed(2)} h`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={rt.steps} warnings={rt.warnings} error={rt.error} />
        </div>
      )}
    </div>
  );
}
