import React, { useMemo, useState } from 'react';
import type {
  ComponentCalculatorId,
  ComponentInteractiveCalculatorMeta,
} from '../../lib/componentLibrary/types';
import {
  calculateDividerBias,
  calculateSwitchBaseResistor,
  calculateSmallSignal,
  calculateBjtThermal,
  calculateLoadLine,
  type BjtCalcStep,
} from '../../lib/componentLibrary/calculators/bjtCalculatorEngine';
import { MathRenderer } from '../common/MathRenderer';

type CalcId =
  | 'calc-bjt-01-voltage-divider-bias'
  | 'calc-bjt-02-switch-base-resistor'
  | 'calc-bjt-03-small-signal-gm-rpi-gain'
  | 'calc-bjt-04-power-dissipation-thermal'
  | 'calc-bjt-05-load-line-endpoints';

const CALC_TABS: { id: CalcId; label: string; icon: string }[] = [
  { id: 'calc-bjt-01-voltage-divider-bias', label: '1. Divider Bias Q-Point', icon: '🎯' },
  { id: 'calc-bjt-02-switch-base-resistor', label: '2. Switch Base Resistor', icon: '🔀' },
  { id: 'calc-bjt-03-small-signal-gm-rpi-gain', label: '3. gm / rπ / Gain', icon: '📈' },
  { id: 'calc-bjt-04-power-dissipation-thermal', label: '4. Power / Tj', icon: '🌡️' },
  { id: 'calc-bjt-05-load-line-endpoints', label: '5. Load Line & Swing', icon: '📐' },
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

const StepsBox = ({ steps, warnings, error }: { steps: BjtCalcStep[]; warnings: string[]; error?: string }) => (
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

// Prop contract mirrors DiodesInteractiveCalculators exactly:
// { calculatorsMeta, activeCalculatorId, onSelectCalculator }.
interface BjtInteractiveCalculatorsProps {
  calculatorsMeta?: readonly ComponentInteractiveCalculatorMeta[];
  activeCalculatorId?: ComponentCalculatorId;
  onSelectCalculator?: (id: ComponentCalculatorId) => void;
}

export function BjtInteractiveCalculators({ activeCalculatorId, onSelectCalculator }: BjtInteractiveCalculatorsProps) {
  const [active, setActiveState] = useState<CalcId>(
    (CALC_TABS.some((t) => t.id === activeCalculatorId) ? activeCalculatorId : 'calc-bjt-01-voltage-divider-bias') as CalcId,
  );
  React.useEffect(() => {
    if (activeCalculatorId && CALC_TABS.some((t) => t.id === activeCalculatorId)) setActiveState(activeCalculatorId as CalcId);
  }, [activeCalculatorId]);
  const setActive = (id: CalcId) => {
    setActiveState(id);
    if (onSelectCalculator) onSelectCalculator(id as ComponentCalculatorId);
  };

  // --- Calculator 1: Divider bias ---
  const [bVcc, setBVcc] = useState(10); const [bR1, setBR1] = useState(30000); const [bR2, setBR2] = useState(10000);
  const [bRc, setBRc] = useState(2200); const [bRe, setBRe] = useState(1000); const [bBeta, setBBeta] = useState(100); const [bVbe, setBVbe] = useState(0.7);
  const bias = useMemo(() => calculateDividerBias({ vccV: bVcc, r1Ohms: bR1, r2Ohms: bR2, rcOhms: bRc, reOhms: bRe, beta: bBeta, vbeV: bVbe }), [bVcc, bR1, bR2, bRc, bRe, bBeta, bVbe]);
  // --- Calculator 2: Switch ---
  const [sIc, setSIc] = useState(100); const [sFb, setSFb] = useState(10); const [sVd, setSVd] = useState(5.0);
  const [sVbe, setSVbe] = useState(0.7); const [sVce, setSVce] = useState(0.2); const [sBmin, setSBmin] = useState(100);
  const sw = useMemo(() => calculateSwitchBaseResistor({ collectorCurrentMa: sIc, forcedBeta: sFb, driveVoltageV: sVd, vbeSatV: sVbe, vceSatV: sVce, betaMin: sBmin }), [sIc, sFb, sVd, sVbe, sVce, sBmin]);
  // --- Calculator 3: Small signal ---
  const [gIc, setGIc] = useState(1.0); const [gBeta, setGBeta] = useState(200); const [gRc, setGRc] = useState(4700);
  const [gRl, setGRl] = useState(0); const [gRe, setGRe] = useState(0);
  const ss = useMemo(() => calculateSmallSignal({ icMa: gIc, betaAc: gBeta, rcOhms: gRc, rlOhms: gRl, reUnbypassedOhms: gRe }), [gIc, gBeta, gRc, gRl, gRe]);
  // --- Calculator 4: Thermal ---
  const [tVce, setTVce] = useState(5); const [tIc, setTIc] = useState(50); const [tVbe, setTVbe] = useState(0.7);
  const [tIb, setTIb] = useState(0.5); const [tTa, setTTa] = useState(25); const [tR, setTR] = useState(200); const [tTjMax, setTTjMax] = useState(150);
  const th = useMemo(() => calculateBjtThermal({ vceV: tVce, icMa: tIc, vbeV: tVbe, ibMa: tIb, ambientTempC: tTa, thermalResistanceCPerW: tR, maxJunctionTempC: tTjMax }), [tVce, tIc, tVbe, tIb, tTa, tR, tTjMax]);
  // --- Calculator 5: Load line ---
  const [lVcc, setLVcc] = useState(12); const [lRc, setLRc] = useState(2200); const [lRe, setLRe] = useState(1000);
  const [lVsat, setLVsat] = useState(0.2); const [lIcq, setLIcq] = useState(2.0);
  const ll = useMemo(() => calculateLoadLine({ vccV: lVcc, rcOhms: lRc, reOhms: lRe, vceSatV: lVsat, icqMa: lIcq }), [lVcc, lRc, lRe, lVsat, lIcq]);

  return (
    <div className="space-y-5 text-left animate-fadeIn w-full">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <span className="text-xl">🧮</span> BJT Engineering Calculators — 5 Interactive Tools
        </h3>
        <p className="text-slate-600 dark:text-slate-400 text-xs md:text-sm mt-1 leading-relaxed">
          Every calculator shows its worked steps and states its model assumptions. Defaults reproduce the chapter's hand-verified
          worked examples (bias 1.659 mA / 4.675 V · switch RB 430 Ω · gm 38.68 mS / Av −181.8 · thermal Tj 75.07 °C · load line 3.6875 mA / 5.4 V swing).
          Beta is a range — re-run bias and switch designs at hFE(min) before trusting them.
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

      {active === 'calc-bjt-01-voltage-divider-bias' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Supply VCC" value={bVcc} onChange={setBVcc} unit="V" />
            <NumField label="R1 (divider top)" value={bR1} onChange={setBR1} unit="Ω" />
            <NumField label="R2 (divider bottom)" value={bR2} onChange={setBR2} unit="Ω" />
            <NumField label="RC (collector)" value={bRc} onChange={setBRc} unit="Ω" />
            <NumField label="RE (emitter)" value={bRe} onChange={setBRe} unit="Ω" />
            <NumField label="beta (hFE at this IC — try min & max!)" value={bBeta} onChange={setBBeta} unit="—" />
            <NumField label="VBE (silicon ≈ 0.7)" value={bVbe} onChange={setBVbe} unit="V" />
          </Panel>
          <ResultBox title="Q-Point Results" accent={bias.valid ? 'emerald' : 'rose'} lines={bias.valid ? [
            `VTH = ${bias.vthV.toFixed(3)} V · RTH = ${bias.rthOhms.toFixed(0)} Ω`,
            `IB = ${bias.ibUa.toFixed(2)} µA`,
            `IC = ${bias.icMa.toFixed(3)} mA · IE = ${bias.ieMa.toFixed(3)} mA`,
            `VE = ${bias.veV.toFixed(3)} V · VC = ${bias.vcV.toFixed(3)} V`,
            `VCE = ${bias.vceV.toFixed(3)} V`,
            `Stiffness = ${bias.stiffnessRatio.toFixed(1)}x (aim ≥ 10)`,
            `Region: ${bias.region}`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={bias.steps} warnings={bias.warnings} error={bias.error} />
        </div>
      )}

      {active === 'calc-bjt-02-switch-base-resistor' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Load (collector) current IC" value={sIc} onChange={setSIc} unit="mA" />
            <NumField label="Forced beta (design choice)" value={sFb} onChange={setSFb} unit="—" />
            <NumField label="Drive voltage" value={sVd} onChange={setSVd} unit="V" />
            <NumField label="VBE(sat) (≈ 0.7 class)" value={sVbe} onChange={setSVbe} unit="V" />
            <NumField label="VCE(sat) (≈ 0.2 class)" value={sVce} onChange={setSVce} unit="V" />
            <NumField label="hFE(min) at this IC (datasheet)" value={sBmin} onChange={setSBmin} unit="—" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Round the fitted RB DOWN (more drive = deeper saturation). Verify the driver pin can source IB.</p>
          </Panel>
          <ResultBox title="Switch Design Results" accent={sw.valid ? 'emerald' : 'rose'} lines={sw.valid ? [
            `Required IB = ${sw.requiredIbMa.toFixed(2)} mA`,
            `Base resistor RB = ${sw.baseResistorOhms.toFixed(1)} Ω`,
            `Linear IB needed at hFE(min) = ${sw.linearIbMa.toFixed(2)} mA`,
            `Overdrive factor = ${sw.overdriveFactor.toFixed(1)}x`,
            `Transistor ON power = ${sw.transistorPowerMw.toFixed(1)} mW`,
            `Base resistor power = ${sw.baseResistorPowerMw.toFixed(1)} mW`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={sw.steps} warnings={sw.warnings} error={sw.error} />
        </div>
      )}

      {active === 'calc-bjt-03-small-signal-gm-rpi-gain' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Q-point IC" value={gIc} onChange={setGIc} unit="mA" />
            <NumField label="beta(ac) at the Q-point" value={gBeta} onChange={setGBeta} unit="—" />
            <NumField label="RC" value={gRc} onChange={setGRc} unit="Ω" />
            <NumField label="RL (0 = no external load)" value={gRl} onChange={setGRl} unit="Ω" />
            <NumField label="Unbypassed RE (degeneration)" value={gRe} onChange={setGRe} unit="Ω" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">VT = 25.852 mV at 300 K. Gain from gm/resistors is predictable; gain from beta is not.</p>
          </Panel>
          <ResultBox title="Small-Signal Results" accent={ss.valid ? 'emerald' : 'rose'} lines={ss.valid ? [
            `gm = ${ss.gmMs.toFixed(2)} mS`,
            `rπ = ${ss.rPiOhms.toFixed(0)} Ω`,
            `re = ${ss.reOhms.toFixed(2)} Ω`,
            `Voltage gain Av = ${ss.voltageGain.toFixed(1)} (${ss.voltageGainDb.toFixed(1)} dB)`,
            `Sign: negative = 180° phase inversion`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={ss.steps} warnings={ss.warnings} error={ss.error} />
        </div>
      )}

      {active === 'calc-bjt-04-power-dissipation-thermal' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="VCE at the operating point" value={tVce} onChange={setTVce} unit="V" />
            <NumField label="IC at the operating point" value={tIc} onChange={setTIc} unit="mA" />
            <NumField label="VBE" value={tVbe} onChange={setTVbe} unit="V" />
            <NumField label="IB" value={tIb} onChange={setTIb} unit="mA" />
            <NumField label="Ambient temperature Ta" value={tTa} onChange={setTTa} unit="°C" />
            <NumField label="RθJA (your mounting, datasheet)" value={tR} onChange={setTR} unit="°C/W" />
            <NumField label="Maximum Tj (datasheet)" value={tTjMax} onChange={setTTjMax} unit="°C" />
          </Panel>
          <ResultBox title="Thermal Results" accent={!th.valid ? 'rose' : th.status.startsWith('SAFE') ? 'emerald' : 'rose'} lines={th.valid ? [
            `Collector power = ${th.collectorPowerW.toFixed(4)} W`,
            `Base power = ${(th.basePowerW * 1000).toFixed(2)} mW`,
            `Total Pd = ${th.dissipatedPowerW.toFixed(4)} W`,
            `Junction temperature Tj = ${th.junctionTempC.toFixed(2)} °C`,
            `Margin to Tj(max) = ${th.marginToMaxC.toFixed(2)} °C`,
            `Status: ${th.status}`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={th.steps} warnings={th.warnings} error={th.error} />
        </div>
      )}

      {active === 'calc-bjt-05-load-line-endpoints' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Supply VCC" value={lVcc} onChange={setLVcc} unit="V" />
            <NumField label="RC" value={lRc} onChange={setLRc} unit="Ω" />
            <NumField label="RE" value={lRe} onChange={setLRe} unit="Ω" />
            <NumField label="VCE(sat) (≈ 0.2 class)" value={lVsat} onChange={setLVsat} unit="V" />
            <NumField label="Q-point ICQ" value={lIcq} onChange={setLIcq} unit="mA" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Corners need no transistor data — only the supply and the collector-loop resistors.</p>
          </Panel>
          <ResultBox title="Load-Line Results" accent={ll.valid ? 'emerald' : 'rose'} lines={ll.valid ? [
            `Saturation corner: IC(sat) = ${ll.icSatMa.toFixed(4)} mA at VCE(sat)`,
            `Cutoff corner: VCE = ${ll.vceCutoffV.toFixed(2)} V at IC = 0`,
            `VCEQ = ${ll.vceqV.toFixed(3)} V`,
            `Swing to saturation = ${ll.swingToSaturationV.toFixed(2)} V pk`,
            `Swing to cutoff = ${ll.swingToCutoffV.toFixed(2)} V pk`,
            `Max undistorted = ${ll.maxPeakSwingV.toFixed(2)} V pk (${ll.limitingSide} limits)`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={ll.steps} warnings={ll.warnings} error={ll.error} />
        </div>
      )}
    </div>
  );
}
