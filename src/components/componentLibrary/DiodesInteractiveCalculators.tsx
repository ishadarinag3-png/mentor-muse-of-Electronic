import React, { useMemo, useState } from 'react';
import type {
  ComponentCalculatorId,
  ComponentInteractiveCalculatorMeta,
} from '../../lib/componentLibrary/types';
import {
  calculateLedSeriesResistor,
  calculateShockleyAndDynamicResistance,
  calculateHalfWaveRectifier,
  calculateFullWaveBridgeRectifier,
  calculateZenerRegulator,
  calculateDiodeThermal,
  type DiodeCalcStep,
} from '../../lib/componentLibrary/calculators/diodesCalculatorEngine';
import { MathRenderer } from '../common/MathRenderer';

type CalcId =
  | 'calc-dio-01-led-series-resistor'
  | 'calc-dio-02-shockley-dynamic-resistance'
  | 'calc-dio-03-half-wave-rectifier'
  | 'calc-dio-04-full-wave-bridge-rectifier'
  | 'calc-dio-05-zener-regulator-design'
  | 'calc-dio-06-diode-thermal-dissipation';

const CALC_TABS: { id: CalcId; label: string; icon: string }[] = [
  { id: 'calc-dio-01-led-series-resistor', label: '1. LED Series Resistor', icon: '💡' },
  { id: 'calc-dio-02-shockley-dynamic-resistance', label: '2. Shockley & rd', icon: '📈' },
  { id: 'calc-dio-03-half-wave-rectifier', label: '3. Half-Wave Rectifier', icon: '🌊' },
  { id: 'calc-dio-04-full-wave-bridge-rectifier', label: '4. Bridge + Ripple', icon: '🌉' },
  { id: 'calc-dio-05-zener-regulator-design', label: '5. Zener Regulator', icon: '⚖️' },
  { id: 'calc-dio-06-diode-thermal-dissipation', label: '6. Thermal / Tj', icon: '🌡️' },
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

const StepsBox = ({ steps, warnings, error }: { steps: DiodeCalcStep[]; warnings: string[]; error?: string }) => (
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

// Prop contract mirrors CapacitorInteractiveCalculators exactly:
// { calculatorsMeta, activeCalculatorId, onSelectCalculator }.
interface DiodesInteractiveCalculatorsProps {
  calculatorsMeta?: readonly ComponentInteractiveCalculatorMeta[];
  activeCalculatorId?: ComponentCalculatorId;
  onSelectCalculator?: (id: ComponentCalculatorId) => void;
}

export function DiodesInteractiveCalculators({ activeCalculatorId, onSelectCalculator }: DiodesInteractiveCalculatorsProps) {
  const [active, setActiveState] = useState<CalcId>(
    (CALC_TABS.some((t) => t.id === activeCalculatorId) ? activeCalculatorId : 'calc-dio-01-led-series-resistor') as CalcId,
  );
  React.useEffect(() => {
    if (activeCalculatorId && CALC_TABS.some((t) => t.id === activeCalculatorId)) setActiveState(activeCalculatorId as CalcId);
  }, [activeCalculatorId]);
  const setActive = (id: CalcId) => {
    setActiveState(id);
    if (onSelectCalculator) onSelectCalculator(id as ComponentCalculatorId);
  };

  // --- Calculator 1: LED ---
  const [ledVs, setLedVs] = useState(5.0); const [ledVf, setLedVf] = useState(1.9); const [ledIf, setLedIf] = useState(10); const [ledN, setLedN] = useState(1);
  const led = useMemo(() => calculateLedSeriesResistor({ supplyVoltageV: ledVs, ledForwardVoltageV: ledVf, desiredCurrentMa: ledIf, ledCountSeries: ledN }), [ledVs, ledVf, ledIf, ledN]);
  // --- Calculator 2: Shockley ---
  const [shIs, setShIs] = useState(1e-14); const [shVd, setShVd] = useState(0.60); const [shN, setShN] = useState(1.0); const [shT, setShT] = useState(300);
  const shock = useMemo(() => calculateShockleyAndDynamicResistance({ saturationCurrentA: shIs, diodeVoltageV: shVd, idealityFactor: shN, tempK: shT }), [shIs, shVd, shN, shT]);
  // --- Calculator 3: Half-wave ---
  const [hwVrms, setHwVrms] = useState(10); const [hwVf, setHwVf] = useState(0.7); const [hwF, setHwF] = useState(50);
  const half = useMemo(() => calculateHalfWaveRectifier({ secondaryRmsV: hwVrms, diodeDropV: hwVf, lineFreqHz: hwF }), [hwVrms, hwVf, hwF]);
  // --- Calculator 4: Bridge ---
  const [brVrms, setBrVrms] = useState(12); const [brVf, setBrVf] = useState(0.7); const [brI, setBrI] = useState(0.5); const [brC, setBrC] = useState(2200); const [brF, setBrF] = useState(50);
  const bridge = useMemo(() => calculateFullWaveBridgeRectifier({ secondaryRmsV: brVrms, diodeDropV: brVf, loadCurrentA: brI, reservoirCapacitanceUf: brC, lineFreqHz: brF }), [brVrms, brVf, brI, brC, brF]);
  // --- Calculator 5: Zener ---
  const [znVin, setZnVin] = useState(12); const [znVz, setZnVz] = useState(5.1); const [znIl, setZnIl] = useState(20); const [znIz, setZnIz] = useState(10);
  const zener = useMemo(() => calculateZenerRegulator({ inputVoltageV: znVin, zenerVoltageV: znVz, loadCurrentMa: znIl, designZenerCurrentMa: znIz }), [znVin, znVz, znIl, znIz]);
  // --- Calculator 6: Thermal ---
  const [thVf, setThVf] = useState(0.7); const [thIf, setThIf] = useState(1.0); const [thTa, setThTa] = useState(25); const [thR, setThR] = useState(50); const [thTjMax, setThTjMax] = useState(150);
  const thermal = useMemo(() => calculateDiodeThermal({ forwardVoltageV: thVf, averageForwardCurrentA: thIf, ambientTempC: thTa, thermalResistanceCPerW: thR, maxJunctionTempC: thTjMax }), [thVf, thIf, thTa, thR, thTjMax]);

  return (
    <div className="space-y-5 text-left animate-fadeIn w-full">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <span className="text-xl">🧮</span> Diode Engineering Calculators — 6 Interactive Tools
        </h3>
        <p className="text-slate-600 dark:text-slate-400 text-xs md:text-sm mt-1 leading-relaxed">
          Every calculator shows its worked steps and states its model assumptions. Defaults reproduce the chapter's hand-verified
          worked examples (LED 330 Ω / 9.39 mA · Shockley 0.120 mA / 215 Ω · bridge 9.91 V / 2.27 Vpp · Zener 230 Ω / 153 mW · thermal Tj 60 °C).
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

      {active === 'calc-dio-01-led-series-resistor' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Supply Voltage Vs" value={ledVs} onChange={setLedVs} unit="V" />
            <NumField label="LED Forward Voltage Vf (datasheet)" value={ledVf} onChange={setLedVf} unit="V" />
            <NumField label="Desired Current IF" value={ledIf} onChange={setLedIf} unit="mA" />
            <NumField label="LEDs in Series" value={ledN} onChange={(v) => setLedN(Math.max(1, Math.floor(v || 1)))} unit="count" step="1" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Anchor: WP7113ID red LED Vf typ 1.9 V @ 10 mA. Resistor rounds UP to E24.</p>
          </Panel>
          <ResultBox title="LED Ballast Results" accent={led.valid ? 'emerald' : 'rose'} lines={led.valid ? [
            `Calculated R = ${led.calculatedOhms.toFixed(1)} Ω`,
            `Fitted E24 resistor = ${led.recommendedE24Ohms} Ω`,
            `Actual LED current = ${led.actualCurrentMa.toFixed(3)} mA`,
            `Resistor voltage = ${led.resistorVoltageV.toFixed(2)} V`,
            `Resistor power = ${(led.resistorPowerW * 1000).toFixed(1)} mW (fit ≥ 2× this)`,
            `LED power = ${(led.ledPowerW * 1000).toFixed(1)} mW`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={led.steps} warnings={led.warnings} error={led.error} />
        </div>
      )}

      {active === 'calc-dio-02-shockley-dynamic-resistance' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Saturation Current Is" value={shIs} onChange={setShIs} unit="A" />
            <NumField label="Diode Voltage Vd" value={shVd} onChange={setShVd} unit="V" />
            <NumField label="Ideality Factor n" value={shN} onChange={setShN} unit="—" />
            <NumField label="Temperature" value={shT} onChange={setShT} unit="K" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Model only: excludes bulk resistance Rs. VT at 300 K = 25.852 mV.</p>
          </Panel>
          <ResultBox title="Shockley Results" accent={shock.valid ? 'emerald' : 'rose'} lines={shock.valid ? [
            `VT = ${shock.thermalVoltageMv.toFixed(3)} mV`,
            `ID = ${shock.diodeCurrentMa >= 0.01 ? shock.diodeCurrentMa.toFixed(4) + ' mA' : shock.diodeCurrentA.toExponential(3) + ' A'}`,
            `Dynamic resistance rd = ${shock.dynamicResistanceOhms.toFixed(2)} Ω`,
            `Dissipation Pd = ${shock.dissipationMw.toFixed(4)} mW`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={shock.steps} warnings={shock.warnings} error={shock.error} />
        </div>
      )}

      {active === 'calc-dio-03-half-wave-rectifier' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Secondary Voltage (RMS)" value={hwVrms} onChange={setHwVrms} unit="Vrms" />
            <NumField label="Diode Drop Vf" value={hwVf} onChange={setHwVf} unit="V" />
            <NumField label="Line Frequency" value={hwF} onChange={setHwF} unit="Hz" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Resistive load, no reservoir capacitor. With a capacitor fitted, PIV ≈ 2Vp!</p>
          </Panel>
          <ResultBox title="Half-Wave Results" accent={half.valid ? 'emerald' : 'rose'} lines={half.valid ? [
            `Vp = ${half.peakVoltageV.toFixed(3)} V · Vp(out) = ${half.outputPeakV.toFixed(3)} V`,
            `Vdc (average) = ${half.dcVoltageV.toFixed(3)} V`,
            `Vrms (output) = ${half.rmsVoltageV.toFixed(3)} V`,
            `PIV (resistive load) = ${half.pivV.toFixed(3)} V`,
            `Ripple frequency = ${half.rippleFreqHz.toFixed(0)} Hz`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={half.steps} warnings={half.warnings} error={half.error} />
        </div>
      )}

      {active === 'calc-dio-04-full-wave-bridge-rectifier' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Secondary Voltage (RMS)" value={brVrms} onChange={setBrVrms} unit="Vrms" />
            <NumField label="Diode Drop Vf (each)" value={brVf} onChange={setBrVf} unit="V" />
            <NumField label="Load Current" value={brI} onChange={setBrI} unit="A" />
            <NumField label="Reservoir Capacitance" value={brC} onChange={setBrC} unit="µF" />
            <NumField label="Line Frequency" value={brF} onChange={setBrF} unit="Hz" />
          </Panel>
          <ResultBox title="Bridge Results" accent={bridge.valid ? 'emerald' : 'rose'} lines={bridge.valid ? [
            `Vp = ${bridge.peakVoltageV.toFixed(3)} V · Vp(out) = ${bridge.outputPeakV.toFixed(3)} V`,
            `Vdc (no capacitor) = ${bridge.dcVoltageV.toFixed(3)} V`,
            `Ripple = ${bridge.rippleVpp.toFixed(3)} Vpp at ${bridge.rippleFreqHz.toFixed(0)} Hz`,
            `Vdc (with capacitor) ≈ ${bridge.dcApproxWithRippleV.toFixed(2)} V`,
            `PIV per diode ≈ ${bridge.pivV.toFixed(2)} V`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={bridge.steps} warnings={bridge.warnings} error={bridge.error} />
        </div>
      )}

      {active === 'calc-dio-05-zener-regulator-design' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Input Voltage Vin" value={znVin} onChange={setZnVin} unit="V" />
            <NumField label="Zener Voltage Vz" value={znVz} onChange={setZnVz} unit="V" />
            <NumField label="Load Current IL (max)" value={znIl} onChange={setZnIl} unit="mA" />
            <NumField label="Design Zener Current Iz" value={znIz} onChange={setZnIz} unit="mA" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Anchor: 1N4733A 5.1 V / 1 W (derate for lead temperature). Worst case = load removed.</p>
          </Panel>
          <ResultBox title="Zener Design Results" accent={zener.valid ? 'emerald' : 'rose'} lines={zener.valid ? [
            `Series resistor Rs = ${zener.seriesResistorOhms.toFixed(1)} Ω`,
            `Total current = ${zener.totalCurrentMa.toFixed(1)} mA`,
            `Resistor power = ${zener.resistorPowerW.toFixed(3)} W`,
            `Zener power (design point) = ${zener.zenerPowerAtDesignMw.toFixed(0)} mW`,
            `WORST CASE (load off): Iz = ${zener.worstCaseZenerCurrentMa.toFixed(1)} mA → Pz = ${zener.worstCaseZenerPowerMw.toFixed(0)} mW`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={zener.steps} warnings={zener.warnings} error={zener.error} />
        </div>
      )}

      {active === 'calc-dio-06-diode-thermal-dissipation' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel>
            <NumField label="Forward Voltage Vf (at your IF)" value={thVf} onChange={setThVf} unit="V" />
            <NumField label="Average Forward Current" value={thIf} onChange={setThIf} unit="A" />
            <NumField label="Ambient Temperature Ta" value={thTa} onChange={setThTa} unit="°C" />
            <NumField label="RθJA (your mounting, datasheet)" value={thR} onChange={setThR} unit="°C/W" />
            <NumField label="Maximum Tj (datasheet)" value={thTjMax} onChange={setThTjMax} unit="°C" />
          </Panel>
          <ResultBox title="Thermal Results" accent={!thermal.valid ? 'rose' : thermal.status.startsWith('SAFE') ? 'emerald' : 'rose'} lines={thermal.valid ? [
            `Dissipated power Pd = ${thermal.dissipatedPowerW.toFixed(3)} W`,
            `Junction temperature Tj = ${thermal.junctionTempC.toFixed(1)} °C`,
            `Margin to Tj(max) = ${thermal.marginToMaxC.toFixed(1)} °C`,
            `Status: ${thermal.status}`,
          ] : ['Invalid inputs — see the error in Worked Steps.']} />
          <StepsBox steps={thermal.steps} warnings={thermal.warnings} error={thermal.error} />
        </div>
      )}
    </div>
  );
}
