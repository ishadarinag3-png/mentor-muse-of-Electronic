import React, { useState, useMemo } from 'react';
import type {
  ComponentCalculatorId,
  ComponentInteractiveCalculatorMeta,
} from '../../lib/componentLibrary/types';
import {
  calculateCapacitanceChargeVoltage,
  calculateStoredCapacitorEnergy,
  calculateRcTimeConstant,
  calculateRcChargeDischarge,
  calculateCapacitiveReactance,
  calculateCapacitorAcCurrent,
  calculateSeriesCapacitors,
  calculateParallelCapacitors,
  calculateRcFilterCutoff,
  calculateRippleVoltageEstimator,
  calculateCapacitorBankEnergy,
  calculateHoldupTimeEstimator,
  calculateRlcResonance,
  calculateEsrRippleHeating,
  formatCapacitanceUnit,
} from '../../lib/componentLibrary/calculators/capacitorCalculatorEngine';
import { LaTeXRenderer } from '../common/LaTeXRenderer';
import { Calculator, AlertTriangle, CheckCircle2, Info, Plus, Trash2 } from 'lucide-react';

interface CapacitorInteractiveCalculatorsProps {
  calculatorsMeta: readonly ComponentInteractiveCalculatorMeta[];
  activeCalculatorId?: ComponentCalculatorId;
  onSelectCalculator?: (id: ComponentCalculatorId) => void;
}

export const CapacitorInteractiveCalculators: React.FC<CapacitorInteractiveCalculatorsProps> = ({
  calculatorsMeta,
  activeCalculatorId,
  onSelectCalculator,
}) => {
  const [selectedCalcId, setSelectedCalcId] = useState<ComponentCalculatorId>(
    activeCalculatorId && activeCalculatorId.startsWith('calc-cap-')
      ? activeCalculatorId
      : 'calc-cap-01-capacitance-charge-voltage',
  );

  const currentId: ComponentCalculatorId =
    activeCalculatorId && activeCalculatorId.startsWith('calc-cap-')
      ? activeCalculatorId
      : selectedCalcId;

  const handleTabChange = (id: ComponentCalculatorId) => {
    setSelectedCalcId(id);
    onSelectCalculator?.(id);
  };

  const activeMeta =
    calculatorsMeta.find((c) => c.id === currentId) ?? calculatorsMeta[0];

  // 1. Q = CV state
  const [qcvSolveFor, setQcvSolveFor] = useState<'Q' | 'C' | 'V'>('Q');
  const [qcvCapUf, setQcvCapUf] = useState<string>('47');
  const [qcvVoltV, setQcvVoltV] = useState<string>('12');
  const [qcvChargeUc, setQcvChargeUc] = useState<string>('564');
  const [qcvEr, setQcvEr] = useState<string>('3.2');
  const [qcvAreaMm2, setQcvAreaMm2] = useState<string>('100');
  const [qcvDistUm, setQcvDistUm] = useState<string>('10');

  // 2. Stored Energy E = 1/2 C V^2 state
  const [energyCapUf, setEnergyCapUf] = useState<string>('470');
  const [energyVoltV, setEnergyVoltV] = useState<string>('24');

  // 3. RC Time Constant tau = RC state
  const [tauResOhms, setTauResOhms] = useState<string>('10000');
  const [tauCapUf, setTauCapUf] = useState<string>('10');

  // 4. RC Charge & Discharge Waveform state
  const [waveMode, setWaveMode] = useState<'charging' | 'discharging'>('charging');
  const [waveSupplyV, setWaveSupplyV] = useState<string>('5');
  const [waveResOhms, setWaveResOhms] = useState<string>('10000');
  const [waveCapUf, setWaveCapUf] = useState<string>('10');
  const [waveTimeMs, setWaveTimeMs] = useState<string>('100');

  // 5. Capacitive Reactance Xc state
  const [xcFreqHz, setXcFreqHz] = useState<string>('1000');
  const [xcCapUf, setXcCapUf] = useState<string>('0.1');
  const [xcEsrOhms, setXcEsrOhms] = useState<string>('0.05');
  const [xcEslNh, setXcEslNh] = useState<string>('1.5');

  // 6. AC Current & Pulse Slew Current state
  const [acCapUf, setAcCapUf] = useState<string>('2.2');
  const [acFreqHz, setAcFreqHz] = useState<string>('50');
  const [acVrms, setAcVrms] = useState<string>('230');
  const [acDvDtVPerUs, setAcDvDtVPerUs] = useState<string>('100');

  // 7. Series Capacitors state
  const [seriesCapsUf, setSeriesCapsUf] = useState<string[]>(['100', '220']);
  const [seriesLeakDiffUa, setSeriesLeakDiffUa] = useState<string>('50');
  const [seriesTotalV, setSeriesTotalV] = useState<string>('60');

  // 8. Parallel Capacitors state
  const [parallelCapsUf, setParallelCapsUf] = useState<string[]>(['470', '470', '0.1']);
  const [parallelEsrMilliohm, setParallelEsrMilliohm] = useState<string[]>(['80', '80', '15']);
  const [parallelVoltV, setParallelVoltV] = useState<string>('12');

  // 9. RC Filter Cutoff state
  const [filtTopology, setFiltTopology] = useState<'low-pass' | 'high-pass'>('low-pass');
  const [filtResOhms, setFiltResOhms] = useState<string>('1591.5');
  const [filtCapNf, setFiltCapNf] = useState<string>('100');
  const [filtTestHz, setFiltTestHz] = useState<string>('1000');

  // 10. Ripple Voltage Estimator state
  const [ripTopology, setRipTopology] = useState<
    'half-wave-rectifier' | 'full-wave-bridge' | 'buck-converter-output'
  >('full-wave-bridge');
  const [ripCurrentA, setRipCurrentA] = useState<string>('1.5');
  const [ripFreqHz, setRipFreqHz] = useState<string>('50');
  const [ripCapUf, setRipCapUf] = useState<string>('2200');
  const [ripEsrMilliohm, setRipEsrMilliohm] = useState<string>('50');

  // 11. Capacitor Bank Energy state
  const [bankUnitUf, setBankUnitUf] = useState<string>('1000');
  const [bankUnitRatedV, setBankUnitRatedV] = useState<string>('250');
  const [bankUnitEsrMilliohm, setBankUnitEsrMilliohm] = useState<string>('60');
  const [bankNs, setBankNs] = useState<string>('2');
  const [bankNp, setBankNp] = useState<string>('3');
  const [bankBusV, setBankBusV] = useState<string>('400');

  // 12. Hold-Up Time Estimator state
  const [holdPWatts, setHoldPWatts] = useState<string>('60');
  const [holdVnom, setHoldVnom] = useState<string>('24');
  const [holdVmin, setHoldVmin] = useState<string>('18');
  const [holdCapUf, setHoldCapUf] = useState<string>('10000');
  const [holdEffPct, setHoldEffPct] = useState<string>('90');

  // 13. RLC Resonance & SRF state
  const [rlcCapNf, setRlcCapNf] = useState<string>('100');
  const [rlcIndUh, setRlcIndUh] = useState<string>('0.0012');
  const [rlcResOhms, setRlcResOhms] = useState<string>('0.03');

  // 14. ESR Ripple Heating & Lifetime state
  const [esrIrmsA, setEsrIrmsA] = useState<string>('2.5');
  const [esrMilliohms, setEsrMilliohms] = useState<string>('60');
  const [esrRthCw, setEsrRthCw] = useState<string>('25');
  const [esrTambC, setEsrTambC] = useState<string>('65');
  const [esrTmaxC, setEsrTmaxC] = useState<string>('105');
  const [esrBaseHours, setEsrBaseHours] = useState<string>('2000');

  // Memoized Results
  const res01 = useMemo(
    () =>
      calculateCapacitanceChargeVoltage({
        solveFor: qcvSolveFor,
        capacitanceUf: Number(qcvCapUf),
        voltageV: Number(qcvVoltV),
        chargeMicroC: Number(qcvChargeUc),
        dielectricEr: Number(qcvEr),
        plateAreaMm2: Number(qcvAreaMm2),
        plateSeparationUm: Number(qcvDistUm),
      }),
    [qcvSolveFor, qcvCapUf, qcvVoltV, qcvChargeUc, qcvEr, qcvAreaMm2, qcvDistUm],
  );

  const res02 = useMemo(
    () =>
      calculateStoredCapacitorEnergy({
        capacitanceUf: Number(energyCapUf),
        voltageV: Number(energyVoltV),
      }),
    [energyCapUf, energyVoltV],
  );

  const res03 = useMemo(
    () =>
      calculateRcTimeConstant({
        resistanceOhms: Number(tauResOhms),
        capacitanceUf: Number(tauCapUf),
      }),
    [tauResOhms, tauCapUf],
  );

  const res04 = useMemo(
    () =>
      calculateRcChargeDischarge({
        mode: waveMode,
        supplyOrInitialVoltageV: Number(waveSupplyV),
        resistanceOhms: Number(waveResOhms),
        capacitanceUf: Number(waveCapUf),
        elapsedTimeMs: Number(waveTimeMs),
      }),
    [waveMode, waveSupplyV, waveResOhms, waveCapUf, waveTimeMs],
  );

  const res05 = useMemo(
    () =>
      calculateCapacitiveReactance({
        frequencyHz: Number(xcFreqHz),
        capacitanceUf: Number(xcCapUf),
        esrOhms: Number(xcEsrOhms),
        eslNh: Number(xcEslNh),
      }),
    [xcFreqHz, xcCapUf, xcEsrOhms, xcEslNh],
  );

  const res06 = useMemo(
    () =>
      calculateCapacitorAcCurrent({
        capacitanceUf: Number(acCapUf),
        frequencyHz: Number(acFreqHz),
        voltageRmsV: Number(acVrms),
        dvDtVoltsPerUs: Number(acDvDtVPerUs),
      }),
    [acCapUf, acFreqHz, acVrms, acDvDtVPerUs],
  );

  const res07 = useMemo(
    () =>
      calculateSeriesCapacitors({
        capacitancesUf: seriesCapsUf.map(Number),
        totalVoltageV: Number(seriesTotalV),
        maxLeakageDiffMicroA: Number(seriesLeakDiffUa),
      }),
    [seriesCapsUf, seriesTotalV, seriesLeakDiffUa],
  );

  const res08 = useMemo(
    () =>
      calculateParallelCapacitors({
        capacitancesUf: parallelCapsUf.map(Number),
        esrMilliohmsPerCap: parallelEsrMilliohm.map(Number),
        appliedVoltageV: Number(parallelVoltV),
      }),
    [parallelCapsUf, parallelEsrMilliohm, parallelVoltV],
  );

  const res09 = useMemo(
    () =>
      calculateRcFilterCutoff({
        filterType: filtTopology,
        resistanceOhms: Number(filtResOhms),
        capacitanceNf: Number(filtCapNf),
        testFrequencyHz: Number(filtTestHz),
      }),
    [filtTopology, filtResOhms, filtCapNf, filtTestHz],
  );

  const res10 = useMemo(
    () =>
      calculateRippleVoltageEstimator({
        topology: ripTopology,
        loadOrInductorRippleCurrentAmps: Number(ripCurrentA),
        lineOrSwitchingFreqHz: Number(ripFreqHz),
        filterCapacitanceUf: Number(ripCapUf),
        esrMilliohms: Number(ripEsrMilliohm),
      }),
    [ripTopology, ripCurrentA, ripFreqHz, ripCapUf, ripEsrMilliohm],
  );

  const res11 = useMemo(
    () =>
      calculateCapacitorBankEnergy({
        cellCapacitanceUf: Number(bankUnitUf),
        cellRatedVoltageV: Number(bankUnitRatedV),
        cellEsrMilliohms: Number(bankUnitEsrMilliohm),
        seriesCountNs: Number(bankNs),
        parallelBranchesNp: Number(bankNp),
        operatingVoltageV: Number(bankBusV),
      }),
    [bankUnitUf, bankUnitRatedV, bankUnitEsrMilliohm, bankNs, bankNp, bankBusV],
  );

  const res12 = useMemo(
    () =>
      calculateHoldupTimeEstimator({
        bulkCapacitanceUf: Number(holdCapUf),
        nominalBusVoltageV: Number(holdVnom),
        minDropoutVoltageV: Number(holdVmin),
        loadPowerWatts: Number(holdPWatts),
        converterEfficiencyPercent: Number(holdEffPct),
      }),
    [holdCapUf, holdVnom, holdVmin, holdPWatts, holdEffPct],
  );

  const res13 = useMemo(
    () =>
      calculateRlcResonance({
        capacitanceNf: Number(rlcCapNf),
        inductanceUh: Number(rlcIndUh),
        seriesResistanceOhms: Number(rlcResOhms),
      }),
    [rlcCapNf, rlcIndUh, rlcResOhms],
  );

  const res14 = useMemo(
    () =>
      calculateEsrRippleHeating({
        rmsRippleCurrentAmps: Number(esrIrmsA),
        esrMilliohms: Number(esrMilliohms),
        thermalResistanceDegCPerWatt: Number(esrRthCw),
        ambientTempDegC: Number(esrTambC),
        ratedTempDegC: Number(esrTmaxC),
        ratedEnduranceHours: Number(esrBaseHours),
      }),
    [esrIrmsA, esrMilliohms, esrRthCw, esrTambC, esrTmaxC, esrBaseHours],
  );

  const activeResult =
    currentId === 'calc-cap-01-capacitance-charge-voltage'
      ? res01
      : currentId === 'calc-cap-02-stored-energy'
      ? res02
      : currentId === 'calc-cap-03-rc-time-constant'
      ? res03
      : currentId === 'calc-cap-04-rc-charging-discharging'
      ? res04
      : currentId === 'calc-cap-05-capacitive-reactance'
      ? res05
      : currentId === 'calc-cap-06-ac-current'
      ? res06
      : currentId === 'calc-cap-07-series-capacitors'
      ? res07
      : currentId === 'calc-cap-08-parallel-capacitors'
      ? res08
      : currentId === 'calc-cap-09-rc-cutoff-frequency'
      ? res09
      : currentId === 'calc-cap-10-ripple-voltage-estimator'
      ? res10
      : currentId === 'calc-cap-11-capacitor-bank-energy'
      ? res11
      : currentId === 'calc-cap-12-holdup-time-estimator'
      ? res12
      : currentId === 'calc-cap-13-rlc-resonance-srf'
      ? res13
      : res14;

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/75 overflow-hidden">
      {/* Calculator Selector Bar */}
      <div className="p-3 sm:p-4 border-b border-slate-800 bg-slate-950/60">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-400 mb-2.5">
          <Calculator className="w-4 h-4" />
          <span>Interactive Capacitor Engineering Calculators (14 Tools)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {calculatorsMeta.map((calc) => {
            const isSelected = calc.id === currentId;
            return (
              <button
                key={calc.id}
                type="button"
                onClick={() => handleTabChange(calc.id)}
                className={`text-left px-3 py-2 rounded-lg text-xs font-medium border transition-all ${
                  isSelected
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-200 shadow-sm'
                    : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                <div className="truncate font-semibold">{calc.title}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Calculator Body */}
      <div className="p-4 sm:p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-950/70 p-4 rounded-xl border border-slate-800">
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-slate-100">{activeMeta.title}</h3>
            <p className="text-xs sm:text-sm text-slate-400">{activeMeta.shortDescription}</p>
          </div>
          <div className="bg-slate-900/90 px-4 py-2.5 rounded-lg border border-slate-800 overflow-x-auto">
            <LaTeXRenderer expression={activeMeta.primaryFormulaLatex} displayMode={false} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Inputs */}
          <div className="lg:col-span-5 space-y-4 bg-slate-950/50 p-4 rounded-xl border border-slate-800/90">
            <h4 className="text-xs font-mono uppercase tracking-wider text-sky-400 font-semibold">
              Input Parameters
            </h4>

            {/* 1. Q = CV */}
            {currentId === 'calc-cap-01-capacitance-charge-voltage' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Solve For</label>
                  <select
                    value={qcvSolveFor}
                    onChange={(e) => setQcvSolveFor(e.target.value as 'Q' | 'C' | 'V')}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100"
                  >
                    <option value="Q">Charge Q = C · V</option>
                    <option value="C">Capacitance C = Q / V</option>
                    <option value="V">Voltage V = Q / C</option>
                  </select>
                </div>
                {qcvSolveFor !== 'C' && (
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Capacitance C (µF)</label>
                    <input
                      type="number"
                      step="any"
                      value={qcvCapUf}
                      onChange={(e) => setQcvCapUf(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm font-mono text-slate-100"
                    />
                  </div>
                )}
                {qcvSolveFor !== 'V' && (
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Voltage V (Volts)</label>
                    <input
                      type="number"
                      step="any"
                      value={qcvVoltV}
                      onChange={(e) => setQcvVoltV(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm font-mono text-slate-100"
                    />
                  </div>
                )}
                {qcvSolveFor !== 'Q' && (
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Charge Q (µC)</label>
                    <input
                      type="number"
                      step="any"
                      value={qcvChargeUc}
                      onChange={(e) => setQcvChargeUc(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm font-mono text-slate-100"
                    />
                  </div>
                )}
                <div className="pt-2 border-t border-slate-800 grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">ε_r</label>
                    <input
                      type="number"
                      step="any"
                      value={qcvEr}
                      onChange={(e) => setQcvEr(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs font-mono text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Area (mm²)</label>
                    <input
                      type="number"
                      step="any"
                      value={qcvAreaMm2}
                      onChange={(e) => setQcvAreaMm2(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs font-mono text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Gap d (µm)</label>
                    <input
                      type="number"
                      step="any"
                      value={qcvDistUm}
                      onChange={(e) => setQcvDistUm(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs font-mono text-slate-100"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 2. Stored Energy */}
            {currentId === 'calc-cap-02-stored-energy' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Capacitance C (µF)</label>
                  <input
                    type="number"
                    step="any"
                    value={energyCapUf}
                    onChange={(e) => setEnergyCapUf(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Charged Voltage V (V)</label>
                  <input
                    type="number"
                    step="any"
                    value={energyVoltV}
                    onChange={(e) => setEnergyVoltV(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm font-mono text-slate-100"
                  />
                </div>
              </div>
            )}

            {/* 3. RC Time Constant */}
            {currentId === 'calc-cap-03-rc-time-constant' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Resistance R (Ω)</label>
                  <input
                    type="number"
                    step="any"
                    value={tauResOhms}
                    onChange={(e) => setTauResOhms(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Capacitance C (µF)</label>
                  <input
                    type="number"
                    step="any"
                    value={tauCapUf}
                    onChange={(e) => setTauCapUf(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm font-mono text-slate-100"
                  />
                </div>
              </div>
            )}

            {/* 4. RC Charge & Discharge Waveform */}
            {currentId === 'calc-cap-04-rc-charging-discharging' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Transient Mode</label>
                  <select
                    value={waveMode}
                    onChange={(e) => setWaveMode(e.target.value as 'charging' | 'discharging')}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100"
                  >
                    <option value="charging">Charging toward Supply V_S</option>
                    <option value="discharging">Discharging from V_0 to 0 V</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Supply / Initial V (V)</label>
                    <input
                      type="number"
                      step="any"
                      value={waveSupplyV}
                      onChange={(e) => setWaveSupplyV(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Elapsed Time t (ms)</label>
                    <input
                      type="number"
                      step="any"
                      value={waveTimeMs}
                      onChange={(e) => setWaveTimeMs(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Resistor R (Ω)</label>
                    <input
                      type="number"
                      step="any"
                      value={waveResOhms}
                      onChange={(e) => setWaveResOhms(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Capacitor C (µF)</label>
                    <input
                      type="number"
                      step="any"
                      value={waveCapUf}
                      onChange={(e) => setWaveCapUf(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 5. Capacitive Reactance Xc */}
            {currentId === 'calc-cap-05-capacitive-reactance' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Frequency f (Hz)</label>
                  <input
                    type="number"
                    step="any"
                    value={xcFreqHz}
                    onChange={(e) => setXcFreqHz(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Capacitance C (µF)</label>
                  <input
                    type="number"
                    step="any"
                    value={xcCapUf}
                    onChange={(e) => setXcCapUf(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm font-mono text-slate-100"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">ESR (Ω)</label>
                    <input
                      type="number"
                      step="any"
                      value={xcEsrOhms}
                      onChange={(e) => setXcEsrOhms(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">ESL (nH)</label>
                    <input
                      type="number"
                      step="any"
                      value={xcEslNh}
                      onChange={(e) => setXcEslNh(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 6. AC Current & Pulse Current */}
            {currentId === 'calc-cap-06-ac-current' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Capacitance C (µF)</label>
                  <input
                    type="number"
                    step="any"
                    value={acCapUf}
                    onChange={(e) => setAcCapUf(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm font-mono text-slate-100"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">AC Freq f (Hz)</label>
                    <input
                      type="number"
                      step="any"
                      value={acFreqHz}
                      onChange={(e) => setAcFreqHz(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">AC V_rms (V)</label>
                    <input
                      type="number"
                      step="any"
                      value={acVrms}
                      onChange={(e) => setAcVrms(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Pulse Slew Rate dV/dt (V/µs)</label>
                  <input
                    type="number"
                    step="any"
                    value={acDvDtVPerUs}
                    onChange={(e) => setAcDvDtVPerUs(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm font-mono text-slate-100"
                  />
                </div>
              </div>
            )}

            {/* 7. Series Capacitors */}
            {currentId === 'calc-cap-07-series-capacitors' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">String V_total (V)</label>
                    <input
                      type="number"
                      step="any"
                      value={seriesTotalV}
                      onChange={(e) => setSeriesTotalV(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">ΔI_leak (µA)</label>
                    <input
                      type="number"
                      step="any"
                      value={seriesLeakDiffUa}
                      onChange={(e) => setSeriesLeakDiffUa(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-300">Series Capacitors (µF)</span>
                  {seriesCapsUf.length < 5 && (
                    <button
                      type="button"
                      onClick={() => setSeriesCapsUf([...seriesCapsUf, '100'])}
                      className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add C
                    </button>
                  )}
                </div>
                {seriesCapsUf.map((val, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="text-xs font-mono text-slate-400 w-7">C{idx + 1}</span>
                    <input
                      type="number"
                      step="any"
                      value={val}
                      onChange={(e) => {
                        const next = [...seriesCapsUf];
                        next[idx] = e.target.value;
                        setSeriesCapsUf(next);
                      }}
                      className="flex-1 bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs font-mono text-slate-100"
                    />
                    {seriesCapsUf.length > 2 && (
                      <button
                        type="button"
                        onClick={() => setSeriesCapsUf(seriesCapsUf.filter((_, i) => i !== idx))}
                        className="text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* 8. Parallel Capacitors */}
            {currentId === 'calc-cap-08-parallel-capacitors' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Parallel Bus Voltage V (V)</label>
                  <input
                    type="number"
                    step="any"
                    value={parallelVoltV}
                    onChange={(e) => setParallelVoltV(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm font-mono text-slate-100"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-300">Branches (µF & ESR mΩ)</span>
                  {parallelCapsUf.length < 6 && (
                    <button
                      type="button"
                      onClick={() => {
                        setParallelCapsUf([...parallelCapsUf, '100']);
                        setParallelEsrMilliohm([...parallelEsrMilliohm, '50']);
                      }}
                      className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Branch
                    </button>
                  )}
                </div>
                {parallelCapsUf.map((val, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="text-xs font-mono text-slate-400 w-7">C{idx + 1}</span>
                    <input
                      type="number"
                      step="any"
                      value={val}
                      onChange={(e) => {
                        const next = [...parallelCapsUf];
                        next[idx] = e.target.value;
                        setParallelCapsUf(next);
                      }}
                      className="w-24 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs font-mono text-slate-100"
                    />
                    <input
                      type="number"
                      step="any"
                      value={parallelEsrMilliohm[idx] ?? '50'}
                      onChange={(e) => {
                        const next = [...parallelEsrMilliohm];
                        next[idx] = e.target.value;
                        setParallelEsrMilliohm(next);
                      }}
                      className="flex-1 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs font-mono text-slate-100"
                    />
                    {parallelCapsUf.length > 2 && (
                      <button
                        type="button"
                        onClick={() => {
                          setParallelCapsUf(parallelCapsUf.filter((_, i) => i !== idx));
                          setParallelEsrMilliohm(parallelEsrMilliohm.filter((_, i) => i !== idx));
                        }}
                        className="text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* 9. RC Filter Cutoff */}
            {currentId === 'calc-cap-09-rc-cutoff-frequency' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Filter Topology</label>
                  <select
                    value={filtTopology}
                    onChange={(e) => setFiltTopology(e.target.value as 'low-pass' | 'high-pass')}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100"
                  >
                    <option value="low-pass">1st-Order RC Low-Pass Filter</option>
                    <option value="high-pass">1st-Order RC High-Pass Filter</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Resistance R (Ω)</label>
                  <input
                    type="number"
                    step="any"
                    value={filtResOhms}
                    onChange={(e) => setFiltResOhms(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Capacitance C (nF)</label>
                  <input
                    type="number"
                    step="any"
                    value={filtCapNf}
                    onChange={(e) => setFiltCapNf(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Signal Test Frequency f (Hz)</label>
                  <input
                    type="number"
                    step="any"
                    value={filtTestHz}
                    onChange={(e) => setFiltTestHz(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm font-mono text-slate-100"
                  />
                </div>
              </div>
            )}

            {/* 10. Ripple Voltage Estimator */}
            {currentId === 'calc-cap-10-ripple-voltage-estimator' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Power Stage Topology</label>
                  <select
                    value={ripTopology}
                    onChange={(e) =>
                      setRipTopology(
                        e.target.value as
                          | 'half-wave-rectifier'
                          | 'full-wave-bridge'
                          | 'buck-converter-output',
                      )
                    }
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100"
                  >
                    <option value="full-wave-bridge">Full-Wave Bridge Rectifier (f_ripple = 2·f_mains)</option>
                    <option value="half-wave-rectifier">Half-Wave Rectifier (f_ripple = f_mains)</option>
                    <option value="buck-converter-output">Buck Converter Output Stage (ΔI_L + ESR)</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Capacitance C (µF)</label>
                    <input
                      type="number"
                      step="any"
                      value={ripCapUf}
                      onChange={(e) => setRipCapUf(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">ESR (mΩ)</label>
                    <input
                      type="number"
                      step="any"
                      value={ripEsrMilliohm}
                      onChange={(e) => setRipEsrMilliohm(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      {ripTopology === 'buck-converter-output' ? 'Inductor ΔI_L (A)' : 'Load I_load (A)'}
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={ripCurrentA}
                      onChange={(e) => setRipCurrentA(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      {ripTopology === 'buck-converter-output' ? 'Switching f_sw (Hz)' : 'Mains f_mains (Hz)'}
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={ripFreqHz}
                      onChange={(e) => setRipFreqHz(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 11. Capacitor Bank Energy */}
            {currentId === 'calc-cap-11-capacitor-bank-energy' && (
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Cell C_cell (µF)</label>
                  <input
                    type="number"
                    step="any"
                    value={bankUnitUf}
                    onChange={(e) => setBankUnitUf(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Cell V_rated (V)</label>
                  <input
                    type="number"
                    step="any"
                    value={bankUnitRatedV}
                    onChange={(e) => setBankUnitRatedV(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Series Count N_s</label>
                  <input
                    type="number"
                    step="1"
                    value={bankNs}
                    onChange={(e) => setBankNs(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Parallel Count N_p</label>
                  <input
                    type="number"
                    step="1"
                    value={bankNp}
                    onChange={(e) => setBankNp(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Cell ESR (mΩ)</label>
                  <input
                    type="number"
                    step="any"
                    value={bankUnitEsrMilliohm}
                    onChange={(e) => setBankUnitEsrMilliohm(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Bus Voltage V_op (V)</label>
                  <input
                    type="number"
                    step="any"
                    value={bankBusV}
                    onChange={(e) => setBankBusV(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                  />
                </div>
              </div>
            )}

            {/* 12. Hold-Up Time Estimator */}
            {currentId === 'calc-cap-12-holdup-time-estimator' && (
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Load Power P (W)</label>
                  <input
                    type="number"
                    step="any"
                    value={holdPWatts}
                    onChange={(e) => setHoldPWatts(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Efficiency η (%)</label>
                  <input
                    type="number"
                    step="any"
                    value={holdEffPct}
                    onChange={(e) => setHoldEffPct(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Nominal V_nom (V)</label>
                  <input
                    type="number"
                    step="any"
                    value={holdVnom}
                    onChange={(e) => setHoldVnom(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Dropout V_min (V)</label>
                  <input
                    type="number"
                    step="any"
                    value={holdVmin}
                    onChange={(e) => setHoldVmin(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs text-slate-300 mb-1">Bulk Capacitance C (µF)</label>
                  <input
                    type="number"
                    step="any"
                    value={holdCapUf}
                    onChange={(e) => setHoldCapUf(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                  />
                </div>
              </div>
            )}

            {/* 13. RLC Resonance & SRF */}
            {currentId === 'calc-cap-13-rlc-resonance-srf' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Capacitance C (nF)</label>
                  <input
                    type="number"
                    step="any"
                    value={rlcCapNf}
                    onChange={(e) => setRlcCapNf(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Inductance L or ESL (µH)</label>
                  <input
                    type="number"
                    step="any"
                    value={rlcIndUh}
                    onChange={(e) => setRlcIndUh(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Series Resistance R or ESR (Ω)</label>
                  <input
                    type="number"
                    step="any"
                    value={rlcResOhms}
                    onChange={(e) => setRlcResOhms(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm font-mono text-slate-100"
                  />
                </div>
              </div>
            )}

            {/* 14. ESR Ripple Heating & Lifetime */}
            {currentId === 'calc-cap-14-esr-ripple-heating' && (
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Ripple I_rms (A)</label>
                  <input
                    type="number"
                    step="any"
                    value={esrIrmsA}
                    onChange={(e) => setEsrIrmsA(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">ESR (mΩ)</label>
                  <input
                    type="number"
                    step="any"
                    value={esrMilliohms}
                    onChange={(e) => setEsrMilliohms(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">R_th (°C/W)</label>
                  <input
                    type="number"
                    step="any"
                    value={esrRthCw}
                    onChange={(e) => setEsrRthCw(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Ambient T_amb (°C)</label>
                  <input
                    type="number"
                    step="any"
                    value={esrTambC}
                    onChange={(e) => setEsrTambC(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Rated T_max (°C)</label>
                  <input
                    type="number"
                    step="any"
                    value={esrTmaxC}
                    onChange={(e) => setEsrTmaxC(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Base Life L_0 (hrs)</label>
                  <input
                    type="number"
                    step="any"
                    value={esrBaseHours}
                    onChange={(e) => setEsrBaseHours(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                  />
                </div>
              </div>
            )}

            {/* Variable Legend */}
            <div className="pt-3 border-t border-slate-800/80 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-mono text-slate-400">
                <Info className="w-3.5 h-3.5 text-sky-400" />
                <span>Variable Definitions & Units</span>
              </div>
              {activeMeta.variables.map((v) => (
                <div
                  key={v.symbol}
                  className="text-xs text-slate-400 flex items-baseline justify-between gap-2"
                >
                  <span className="font-mono text-slate-200 font-semibold">
                    {v.name} [{v.unit}]
                  </span>
                  <span className="text-right text-[11px] text-slate-400">{v.description}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Validated Outputs, Steps, Assumptions & Warnings */}
          <div className="lg:col-span-7 space-y-4">
            {!activeResult.valid ? (
              <div className="p-5 rounded-xl bg-rose-500/10 border border-rose-500/40 text-rose-200 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <h5 className="text-sm font-bold uppercase tracking-wider font-mono text-rose-300">
                    Input Range Validation Error
                  </h5>
                  <p className="text-sm mt-1">{activeResult.error}</p>
                </div>
              </div>
            ) : (
              <>
                {/* Key Result Summary Cards */}
                <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Calculated Engineering Results</span>
                    </span>
                  </div>

                  {currentId === 'calc-cap-01-capacitance-charge-voltage' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono">
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Capacitance C</div>
                        <div className="text-base font-bold text-amber-300">
                          {formatCapacitanceUnit(res01.capacitanceF)}
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Voltage V</div>
                        <div className="text-base font-bold text-slate-100">
                          {res01.voltageV.toPrecision(4)} V
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Stored Charge Q</div>
                        <div className="text-base font-bold text-sky-300">
                          {res01.chargeMicroC.toPrecision(4)} µC
                        </div>
                      </div>
                      {res01.parallelPlatePf !== undefined && (
                        <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 col-span-2 sm:col-span-3">
                          <div className="text-[11px] text-slate-400">Geometric Parallel-Plate C_plate</div>
                          <div className="text-sm font-bold text-emerald-300">
                            {res01.parallelPlatePf.toPrecision(4)} pF
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {currentId === 'calc-cap-02-stored-energy' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono">
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Stored Energy E</div>
                        <div className="text-base font-bold text-amber-300">
                          {res02.energyMillijoules.toPrecision(4)} mJ ({res02.energyJoules.toPrecision(3)} J)
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Stored Charge Q</div>
                        <div className="text-base font-bold text-sky-300">
                          {(res02.chargeCoulombs * 1e3).toPrecision(4)} mC
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Hazard Level</div>
                        <div className="text-xs font-bold text-emerald-300">{res02.hazardClassification}</div>
                      </div>
                    </div>
                  )}

                  {currentId === 'calc-cap-03-rc-time-constant' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono">
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Time Constant τ</div>
                        <div className="text-base font-bold text-amber-300">
                          {res03.tauMilliseconds.toPrecision(4)} ms
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">5τ Settling (99.3%)</div>
                        <div className="text-base font-bold text-emerald-300">
                          {res03.time5TauMs.toPrecision(4)} ms
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">10%–90% Rise Time</div>
                        <div className="text-base font-bold text-sky-300">
                          {res03.riseTime10To90Ms.toPrecision(4)} ms
                        </div>
                      </div>
                    </div>
                  )}

                  {currentId === 'calc-cap-04-rc-charging-discharging' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono">
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">v_C(t)</div>
                        <div className="text-base font-bold text-amber-300">
                          {res04.voltageAtTimeV.toPrecision(4)} V
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">i_C(t)</div>
                        <div className="text-base font-bold text-sky-300">
                          {res04.currentAtTimeMa.toPrecision(4)} mA
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">% Complete</div>
                        <div className="text-base font-bold text-emerald-300">
                          {res04.percentComplete.toFixed(2)}%
                        </div>
                      </div>
                    </div>
                  )}

                  {currentId === 'calc-cap-05-capacitive-reactance' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono">
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Reactance X_C</div>
                        <div className="text-base font-bold text-amber-300">
                          {res05.reactanceOhms.toPrecision(4)} Ω
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Total |Z(f)|</div>
                        <div className="text-base font-bold text-sky-300">
                          {res05.impedanceMagnitudeOhms.toPrecision(4)} Ω
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Phase Angle φ</div>
                        <div className="text-base font-bold text-emerald-300">
                          {res05.phaseAngleDeg.toFixed(2)}°
                        </div>
                      </div>
                    </div>
                  )}

                  {currentId === 'calc-cap-06-ac-current' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono">
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">AC Current I_rms</div>
                        <div className="text-base font-bold text-amber-300">
                          {res06.acRmsCurrentAmps.toPrecision(4)} A
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Reactive Q_VAR</div>
                        <div className="text-base font-bold text-sky-300">
                          {res06.reactivePowerVar.toPrecision(4)} VAR
                        </div>
                      </div>
                      {res06.pulseCurrentAmps !== undefined && (
                        <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                          <div className="text-[11px] text-slate-400">Pulse I = C·dV/dt</div>
                          <div className="text-base font-bold text-emerald-300">
                            {res06.pulseCurrentAmps.toPrecision(4)} A
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {currentId === 'calc-cap-07-series-capacitors' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono">
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Series C_eq</div>
                        <div className="text-base font-bold text-amber-300">
                          {res07.equivalentCapacitanceUf.toPrecision(4)} µF
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Shared Charge Q</div>
                        <div className="text-base font-bold text-sky-300">
                          {res07.totalChargeMicroC.toPrecision(4)} µC
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Voltage Split</div>
                        <div className="text-xs font-bold text-emerald-300">
                          {res07.capacitorVoltages.map((v) => `${v.voltageV.toFixed(1)}V`).join(' / ')}
                        </div>
                      </div>
                    </div>
                  )}

                  {currentId === 'calc-cap-08-parallel-capacitors' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono">
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Parallel C_eq</div>
                        <div className="text-base font-bold text-amber-300">
                          {res08.equivalentCapacitanceUf.toPrecision(5)} µF
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Total Stored Energy</div>
                        <div className="text-base font-bold text-sky-300">
                          {(res08.totalEnergyJoules * 1e3).toPrecision(4)} mJ
                        </div>
                      </div>
                      {res08.equivalentEsrMilliohms !== undefined && (
                        <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                          <div className="text-[11px] text-slate-400">Bank ESR_eq</div>
                          <div className="text-base font-bold text-emerald-300">
                            {res08.equivalentEsrMilliohms.toPrecision(4)} mΩ
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {currentId === 'calc-cap-09-rc-cutoff-frequency' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono">
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Cutoff f_c (-3 dB)</div>
                        <div className="text-base font-bold text-amber-300">
                          {res09.cutoffFreqHz.toPrecision(4)} Hz
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Gain at Test f</div>
                        <div className="text-base font-bold text-sky-300">
                          {res09.gainDbAtTestFreq.toFixed(2)} dB
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Phase Shift φ</div>
                        <div className="text-base font-bold text-emerald-300">
                          {res09.phaseShiftDegAtTestFreq.toFixed(2)}°
                        </div>
                      </div>
                    </div>
                  )}

                  {currentId === 'calc-cap-10-ripple-voltage-estimator' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono">
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Capacitive ΔV_cap</div>
                        <div className="text-base font-bold text-amber-300">
                          {(res10.capacitiveRippleVpp * 1e3).toPrecision(4)} mVpp
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">ESR Drop ΔV_ESR</div>
                        <div className="text-base font-bold text-sky-300">
                          {(res10.esrRippleVpp * 1e3).toPrecision(4)} mVpp
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Total Ripple V_pp</div>
                        <div className="text-base font-bold text-emerald-300">
                          {(res10.totalPeakToPeakRippleV * 1e3).toPrecision(4)} mVpp
                        </div>
                      </div>
                    </div>
                  )}

                  {currentId === 'calc-cap-11-capacitor-bank-energy' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono">
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Bank C_bank</div>
                        <div className="text-base font-bold text-amber-300">
                          {res11.bankCapacitanceUf.toPrecision(4)} µF
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Bank V_rated</div>
                        <div className="text-base font-bold text-sky-300">
                          {res11.bankRatedVoltageV.toFixed(0)} V
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Stored Energy E</div>
                        <div className="text-base font-bold text-emerald-300">
                          {res11.bankTotalEnergyJoules.toPrecision(4)} J
                        </div>
                      </div>
                    </div>
                  )}

                  {currentId === 'calc-cap-12-holdup-time-estimator' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono">
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Hold-Up Time t_hold</div>
                        <div className="text-base font-bold text-amber-300">
                          {res12.holdupTimeMs.toPrecision(4)} ms
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Req. C for 20 ms</div>
                        <div className="text-base font-bold text-sky-300">
                          {res12.requiredCapacitanceFor20MsUf.toPrecision(4)} µF
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Usable Energy ΔE</div>
                        <div className="text-base font-bold text-emerald-300">
                          {res12.usableEnergyJoules.toPrecision(4)} J
                        </div>
                      </div>
                    </div>
                  )}

                  {currentId === 'calc-cap-13-rlc-resonance-srf' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono">
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Resonant f_0 (SRF)</div>
                        <div className="text-base font-bold text-amber-300">
                          {res13.resonantFreqHz >= 1e6
                            ? `${(res13.resonantFreqHz / 1e6).toPrecision(4)} MHz`
                            : `${(res13.resonantFreqHz / 1e3).toPrecision(4)} kHz`}
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Char. Z_0 = √(L/C)</div>
                        <div className="text-base font-bold text-sky-300">
                          {res13.characteristicImpedanceOhms.toPrecision(4)} Ω
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Quality Factor Q</div>
                        <div className="text-base font-bold text-emerald-300">
                          {res13.qualityFactorQ.toPrecision(4)}
                        </div>
                      </div>
                    </div>
                  )}

                  {currentId === 'calc-cap-14-esr-ripple-heating' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono">
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Real Heat P_ESR</div>
                        <div className="text-base font-bold text-rose-300">
                          {(res14.dissipatedPowerWatts * 1e3).toFixed(1)} mW
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Core Temp T_core</div>
                        <div className="text-base font-bold text-amber-300">
                          {res14.estimatedCoreTempDegC.toFixed(1)} °C (+{res14.coreTempRiseDegC.toFixed(1)}°C)
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Est. Life L(T)</div>
                        <div className="text-base font-bold text-emerald-300">
                          {Math.round(res14.estimatedLifetimeHours).toLocaleString()} hrs ({res14.estimatedLifetimeYears.toFixed(1)} yr)
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Step-by-Step Mathematical Derivation */}
                <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-3">
                  <h5 className="text-xs font-mono uppercase tracking-wider text-sky-400 font-bold">
                    Step-by-Step Mathematical Derivation
                  </h5>
                  <div className="space-y-2.5">
                    {activeResult.steps.map((st, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg bg-slate-900/90 border border-slate-800/90 space-y-1.5"
                      >
                        <div className="text-xs font-semibold text-amber-300">
                          Step {idx + 1}: {st.label}
                        </div>
                        <div className="overflow-x-auto py-1">
                          <LaTeXRenderer expression={st.formulaLatex} displayMode={false} />
                        </div>
                        <div className="text-xs font-mono text-emerald-300 font-semibold">
                          → {st.valueDisplay}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Warnings */}
                {activeResult.warnings.length > 0 && (
                  <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/40 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-mono uppercase text-amber-300 font-bold">
                      <AlertTriangle className="w-4 h-4" />
                      <span>Engineering Design & Safety Warnings</span>
                    </div>
                    <ul className="list-disc list-inside text-xs text-amber-100/90 space-y-1">
                      {activeResult.warnings.map((w, i) => (
                        <li key={i}>{w}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Physical Assumptions & Practical Limitations */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
                    <div className="font-mono uppercase text-sky-400 font-bold">
                      Model Assumptions
                    </div>
                    <ul className="list-disc list-inside text-slate-400 space-y-1">
                      {activeResult.assumptions.map((a, i) => (
                        <li key={i}>{a}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
                    <div className="font-mono uppercase text-rose-400 font-bold">
                      Practical Hardware Limitations
                    </div>
                    <ul className="list-disc list-inside text-slate-400 space-y-1">
                      {activeResult.limitations.map((l, i) => (
                        <li key={i}>{l}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
export default CapacitorInteractiveCalculators;
