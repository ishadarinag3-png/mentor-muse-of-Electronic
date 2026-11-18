import React, { useState, useMemo } from 'react';
import type {
  ComponentCalculatorId,
  ComponentInteractiveCalculatorMeta,
} from '../../lib/componentLibrary/types';
import {
  calculateKelvinShuntSense,
  calculateLedCurrentLimiter,
  calculateLoadedVoltageDivider,
  calculateOhmsLawAndPower,
  calculateResistorPowerDerating,
  calculateSeriesParallelNetwork,
  decodeResistorColorCode,
  decodeSmdResistorMarking,
  formatResistanceEngineering,
  RESISTOR_COLOR_SPECS,
  type LedTopologyMode,
  type OhmsLawSolveMode,
  type ResistorColorName,
} from '../../lib/componentLibrary/calculators/resistorCalculatorEngine';
import { MathRenderer } from '../common/MathRenderer';
import { Calculator, AlertTriangle, CheckCircle2, Info, Plus, Trash2 } from 'lucide-react';

interface ResistorInteractiveCalculatorsProps {
  calculatorsMeta: readonly ComponentInteractiveCalculatorMeta[];
  activeCalculatorId?: ComponentCalculatorId;
  onSelectCalculator?: (id: ComponentCalculatorId) => void;
}

const ALL_COLOR_KEYS: ResistorColorName[] = [
  'black',
  'brown',
  'red',
  'orange',
  'yellow',
  'green',
  'blue',
  'violet',
  'grey',
  'white',
  'gold',
  'silver',
];

export const ResistorInteractiveCalculators: React.FC<ResistorInteractiveCalculatorsProps> = ({
  calculatorsMeta,
  activeCalculatorId,
  onSelectCalculator,
}) => {
  const [selectedCalcId, setSelectedCalcId] = useState<ComponentCalculatorId>(
    activeCalculatorId ?? 'calc-res-01-ohms-law-power',
  );

  const currentId = activeCalculatorId ?? selectedCalcId;
  const handleTabChange = (id: ComponentCalculatorId) => {
    setSelectedCalcId(id);
    onSelectCalculator?.(id);
  };

  const activeMeta =
    calculatorsMeta.find((c) => c.id === currentId) ?? calculatorsMeta[0];

  // 1. Ohm's Law State
  const [ohmsMode, setOhmsMode] = useState<OhmsLawSolveMode>('solve-i');
  const [ohmsV, setOhmsV] = useState<string>('12');
  const [ohmsI, setOhmsI] = useState<string>('0.012');
  const [ohmsR, setOhmsR] = useState<string>('1000');

  // 2. Power Derating State
  const [deratePActual, setDeratePActual] = useState<string>('0.0625');
  const [derateVApplied, setDerateVApplied] = useState<string>('2.5');
  const [derateROhms, setDerateROhms] = useState<string>('100');
  const [deratePRated, setDeratePRated] = useState<string>('0.125');
  const [derateTAmb, setDerateTAmb] = useState<string>('110');
  const [derateTRated, setDerateTRated] = useState<string>('70');
  const [derateTMax, setDerateTMax] = useState<string>('155');
  const [derateVMax, setDerateVMax] = useState<string>('150');

  // 3. Voltage Divider State
  const [divVin, setDivVin] = useState<string>('10');
  const [divR1, setDivR1] = useState<string>('10000');
  const [divR2, setDivR2] = useState<string>('10000');
  const [divRL, setDivRL] = useState<string>('20000');

  // 4. LED Current Limiter State
  const [ledVs, setLedVs] = useState<string>('12');
  const [ledVf, setLedVf] = useState<string>('2.1');
  const [ledIfMa, setLedIfMa] = useState<string>('15');
  const [ledCount, setLedCount] = useState<string>('3');
  const [ledTopology, setLedTopology] = useState<LedTopologyMode>('series-string');

  // 5. Color Code State
  const [bandCount, setBandCount] = useState<4 | 5 | 6>(5);
  const [bands, setBands] = useState<ResistorColorName[]>([
    'brown',
    'black',
    'black',
    'red',
    'brown',
    'blue',
  ]);

  // 6. SMD Code State
  const [smdCode, setSmdCode] = useState<string>('4991');

  // 7. Series / Parallel State
  const [netTopology, setNetTopology] = useState<'series' | 'parallel'>('parallel');
  const [netSourceV, setNetSourceV] = useState<string>('12');
  const [netResistors, setNetResistors] = useState<string[]>(['100', '220', '470']);

  // 8. Kelvin Shunt State
  const [shuntCurrentA, setShuntCurrentA] = useState<string>('20');
  const [shuntResMilliOhms, setShuntResMilliOhms] = useState<string>('2.0');
  const [shuntGain, setShuntGain] = useState<string>('50');
  const [shuntLeadMilliOhms, setShuntLeadMilliOhms] = useState<string>('0.6');
  const [shuntRatedW, setShuntRatedW] = useState<string>('3.0');
  const [shuntTcrPpm, setShuntTcrPpm] = useState<string>('25');
  const [shuntDeltaT, setShuntDeltaT] = useState<string>('45');

  // Compute active result
  const ohmsResult = useMemo(
    () =>
      calculateOhmsLawAndPower({
        mode: ohmsMode,
        voltageV: Number(ohmsV),
        currentA: Number(ohmsI),
        resistanceOhms: Number(ohmsR),
      }),
    [ohmsMode, ohmsV, ohmsI, ohmsR],
  );

  const derateResult = useMemo(
    () =>
      calculateResistorPowerDerating({
        actualPowerW: Number(deratePActual),
        appliedVoltageV: Number(derateVApplied),
        resistanceOhms: Number(derateROhms),
        ratedPowerAt70CW: Number(deratePRated),
        ambientTempC: Number(derateTAmb),
        ratedCornerTempC: Number(derateTRated),
        maxOperatingTempC: Number(derateTMax),
        maxWorkingVoltageV: Number(derateVMax),
      }),
    [
      deratePActual,
      derateVApplied,
      derateROhms,
      deratePRated,
      derateTAmb,
      derateTRated,
      derateTMax,
      derateVMax,
    ],
  );

  const dividerResult = useMemo(
    () =>
      calculateLoadedVoltageDivider({
        vinV: Number(divVin),
        r1Ohms: Number(divR1),
        r2Ohms: Number(divR2),
        rLoadOhms: Number(divRL),
      }),
    [divVin, divR1, divR2, divRL],
  );

  const ledResult = useMemo(
    () =>
      calculateLedCurrentLimiter({
        supplyVoltageV: Number(ledVs),
        ledForwardVoltageV: Number(ledVf),
        desiredLedCurrentMa: Number(ledIfMa),
        ledCount: Number(ledCount),
        topology: ledTopology,
      }),
    [ledVs, ledVf, ledIfMa, ledCount, ledTopology],
  );

  const colorResult = useMemo(
    () =>
      decodeResistorColorCode({
        bandCount,
        bands: bands.slice(0, bandCount),
      }),
    [bandCount, bands],
  );

  const smdResult = useMemo(() => decodeSmdResistorMarking(smdCode), [smdCode]);

  const netResult = useMemo(
    () =>
      calculateSeriesParallelNetwork({
        topology: netTopology,
        resistorsOhms: netResistors.map((r) => Number(r)),
        sourceVoltageV: Number(netSourceV),
      }),
    [netTopology, netResistors, netSourceV],
  );

  const shuntResult = useMemo(
    () =>
      calculateKelvinShuntSense({
        loadCurrentA: Number(shuntCurrentA),
        shuntResistanceMilliOhms: Number(shuntResMilliOhms),
        amplifierGainVPerV: Number(shuntGain),
        parasitic2WireLeadMilliOhms: Number(shuntLeadMilliOhms),
        shuntRatedPowerW: Number(shuntRatedW),
        shuntTcrPpmPerC: Number(shuntTcrPpm),
        tempRiseDeltaC: Number(shuntDeltaT),
      }),
    [
      shuntCurrentA,
      shuntResMilliOhms,
      shuntGain,
      shuntLeadMilliOhms,
      shuntRatedW,
      shuntTcrPpm,
      shuntDeltaT,
    ],
  );

  const activeResult =
    currentId === 'calc-res-01-ohms-law-power'
      ? ohmsResult
      : currentId === 'calc-res-02-power-derating'
      ? derateResult
      : currentId === 'calc-res-03-voltage-divider-loading'
      ? dividerResult
      : currentId === 'calc-res-04-led-series-parallel'
      ? ledResult
      : currentId === 'calc-res-05-color-code-decoder'
      ? colorResult
      : currentId === 'calc-res-06-smd-marking-decoder'
      ? smdResult
      : currentId === 'calc-res-07-series-parallel-network'
      ? netResult
      : shuntResult;

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/75 overflow-hidden">
      {/* Calculator Selector Bar */}
      <div className="p-3 sm:p-4 border-b border-slate-800 bg-slate-950/60">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-400 mb-2.5">
          <Calculator className="w-4 h-4" />
          <span>Interactive Resistor Engineering Calculators (8 Tools)</span>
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

      {/* Active Calculator Header + Governing Equation */}
      <div className="p-4 sm:p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-950/70 p-4 rounded-xl border border-slate-800">
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-slate-100">{activeMeta.title}</h3>
            <p className="text-xs sm:text-sm text-slate-400">{activeMeta.shortDescription}</p>
          </div>
          <div className="bg-slate-900/90 px-4 py-2.5 rounded-lg border border-slate-800 overflow-x-auto">
            <MathRenderer latex={activeMeta.primaryFormulaLatex} />
          </div>
        </div>

        {/* Calculator Input Panel + Live Output Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Inputs */}
          <div className="lg:col-span-5 space-y-4 bg-slate-950/50 p-4 rounded-xl border border-slate-800/90">
            <h4 className="text-xs font-mono uppercase tracking-wider text-sky-400 font-semibold">
              Input Parameters
            </h4>

            {/* 1. OHM'S LAW INPUTS */}
            {currentId === 'calc-res-01-ohms-law-power' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Quantity to Solve For</label>
                  <select
                    value={ohmsMode}
                    onChange={(e) => setOhmsMode(e.target.value as OhmsLawSolveMode)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100"
                  >
                    <option value="solve-i">Solve Current I & Power P (Given V, R)</option>
                    <option value="solve-v">Solve Voltage V & Power P (Given I, R)</option>
                    <option value="solve-r">Solve Resistance R & Power P (Given V, I)</option>
                  </select>
                </div>
                {ohmsMode !== 'solve-v' && (
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Voltage V (Volts)</label>
                    <input
                      type="number"
                      step="any"
                      value={ohmsV}
                      onChange={(e) => setOhmsV(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-slate-100"
                    />
                  </div>
                )}
                {ohmsMode !== 'solve-i' && (
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Current I (Amperes)</label>
                    <input
                      type="number"
                      step="any"
                      value={ohmsI}
                      onChange={(e) => setOhmsI(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-slate-100"
                    />
                  </div>
                )}
                {ohmsMode !== 'solve-r' && (
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Resistance R (Ohms Ω)</label>
                    <input
                      type="number"
                      step="any"
                      value={ohmsR}
                      onChange={(e) => setOhmsR(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-slate-100"
                    />
                  </div>
                )}
              </div>
            )}

            {/* 2. POWER DERATING INPUTS */}
            {currentId === 'calc-res-02-power-derating' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Actual Power P_actual (W)</label>
                  <input
                    type="number"
                    step="any"
                    value={deratePActual}
                    onChange={(e) => setDeratePActual(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-sm font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Rated Power P_70 (W)</label>
                  <input
                    type="number"
                    step="any"
                    value={deratePRated}
                    onChange={(e) => setDeratePRated(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-sm font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Ambient Temp T_amb (°C)</label>
                  <input
                    type="number"
                    step="any"
                    value={derateTAmb}
                    onChange={(e) => setDerateTAmb(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-sm font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Rated Corner T_rated (°C)</label>
                  <input
                    type="number"
                    step="any"
                    value={derateTRated}
                    onChange={(e) => setDerateTRated(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-sm font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Max Ceiling T_max (°C)</label>
                  <input
                    type="number"
                    step="any"
                    value={derateTMax}
                    onChange={(e) => setDerateTMax(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-sm font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Applied Voltage V (V)</label>
                  <input
                    type="number"
                    step="any"
                    value={derateVApplied}
                    onChange={(e) => setDerateVApplied(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-sm font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Max Working V_max (V)</label>
                  <input
                    type="number"
                    step="any"
                    value={derateVMax}
                    onChange={(e) => setDerateVMax(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-sm font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Resistance R (Ω)</label>
                  <input
                    type="number"
                    step="any"
                    value={derateROhms}
                    onChange={(e) => setDerateROhms(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-sm font-mono text-slate-100"
                  />
                </div>
              </div>
            )}

            {/* 3. VOLTAGE DIVIDER INPUTS */}
            {currentId === 'calc-res-03-voltage-divider-loading' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Input Voltage V_in (V)</label>
                  <input
                    type="number"
                    step="any"
                    value={divVin}
                    onChange={(e) => setDivVin(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Upper Resistor R1 (Ω)</label>
                  <input
                    type="number"
                    step="any"
                    value={divR1}
                    onChange={(e) => setDivR1(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Lower Resistor R2 (Ω)</label>
                  <input
                    type="number"
                    step="any"
                    value={divR2}
                    onChange={(e) => setDivR2(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Connected Load Resistance R_L (Ω)</label>
                  <input
                    type="number"
                    step="any"
                    value={divRL}
                    onChange={(e) => setDivRL(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-slate-100"
                  />
                </div>
              </div>
            )}

            {/* 4. LED SERIES & PARALLEL INPUTS */}
            {currentId === 'calc-res-04-led-series-parallel' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Circuit Topology</label>
                  <select
                    value={ledTopology}
                    onChange={(e) => setLedTopology(e.target.value as LedTopologyMode)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100"
                  >
                    <option value="series-string">Series LED String (1 Shared Ballast Resistor)</option>
                    <option value="parallel-dedicated-resistors">Parallel Branches (1 Resistor per LED — Recommended)</option>
                    <option value="parallel-shared-resistor">Parallel LEDs Sharing 1 Resistor (Thermal Runaway Risk!)</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Supply V_S (V)</label>
                    <input
                      type="number"
                      step="any"
                      value={ledVs}
                      onChange={(e) => setLedVs(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">LED V_F (V)</label>
                    <input
                      type="number"
                      step="any"
                      value={ledVf}
                      onChange={(e) => setLedVf(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Target I_F (mA)</label>
                    <input
                      type="number"
                      step="any"
                      value={ledIfMa}
                      onChange={(e) => setLedIfMa(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">LED Count N</label>
                    <input
                      type="number"
                      step="1"
                      value={ledCount}
                      onChange={(e) => setLedCount(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-slate-100"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 5. COLOUR CODE DECODER INPUTS */}
            {currentId === 'calc-res-05-color-code-decoder' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Number of Colour Bands</label>
                  <div className="grid grid-cols-3 gap-2">
                    {([4, 5, 6] as const).map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setBandCount(cnt)}
                        className={`py-1.5 rounded-lg text-xs font-mono font-bold border ${
                          bandCount === cnt
                            ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                            : 'bg-slate-900 border-slate-700 text-slate-400'
                        }`}
                      >
                        {cnt} Bands
                      </button>
                    ))}
                  </div>
                </div>

                {Array.from({ length: bandCount }).map((_, idx) => {
                  const roleLabel =
                    bandCount === 4
                      ? idx === 0
                        ? 'Band 1 (1st Digit)'
                        : idx === 1
                        ? 'Band 2 (2nd Digit)'
                        : idx === 2
                        ? 'Band 3 (Multiplier)'
                        : 'Band 4 (Tolerance)'
                      : idx <= 2
                      ? `Band ${idx + 1} (Digit ${idx + 1})`
                      : idx === 3
                      ? 'Band 4 (Multiplier)'
                      : idx === 4
                      ? 'Band 5 (Tolerance)'
                      : 'Band 6 (TCR ppm/°C)';

                  return (
                    <div key={idx}>
                      <label className="block text-xs text-slate-300 mb-1">{roleLabel}</label>
                      <select
                        value={bands[idx]}
                        onChange={(e) => {
                          const next = [...bands];
                          next[idx] = e.target.value as ResistorColorName;
                          setBands(next);
                        }}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-100"
                      >
                        {ALL_COLOR_KEYS.map((colorKey) => (
                          <option key={colorKey} value={colorKey}>
                            {RESISTOR_COLOR_SPECS[colorKey].label}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
            )}

            {/* 6. SMD MARKING DECODER INPUTS */}
            {currentId === 'calc-res-06-smd-marking-decoder' && (
              <div className="space-y-3">
                <div>
                  <label htmlFor="smd-marking-code-input" className="block text-xs text-slate-300 mb-1">
                    Top-Surface SMD Marking Code
                  </label>
                  <input
                    id="smd-marking-code-input"
                    type="text"
                    value={smdCode}
                    onChange={(e) => setSmdCode(e.target.value)}
                    placeholder="e.g., 103, 4991, 4R7, 0R22, 01C, 68X, 000"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-base font-mono uppercase tracking-widest text-amber-300"
                  />
                </div>
                <div>
                  <span className="block text-xs text-slate-400 mb-1.5">Quick Test Markings:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {['103', '472', '4991', '1002', '4R7', '0R22', '01C', '68X', '000'].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setSmdCode(preset)}
                        className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs font-mono text-slate-200 border border-slate-700"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 7. SERIES & PARALLEL NETWORK INPUTS */}
            {currentId === 'calc-res-07-series-parallel-network' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNetTopology('series')}
                    className={`py-1.5 rounded-lg text-xs font-mono font-bold border ${
                      netTopology === 'series'
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                        : 'bg-slate-900 border-slate-700 text-slate-400'
                    }`}
                  >
                    Series String
                  </button>
                  <button
                    type="button"
                    onClick={() => setNetTopology('parallel')}
                    className={`py-1.5 rounded-lg text-xs font-mono font-bold border ${
                      netTopology === 'parallel'
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                        : 'bg-slate-900 border-slate-700 text-slate-400'
                    }`}
                  >
                    Parallel Bank
                  </button>
                </div>

                <div>
                  <label className="block text-xs text-slate-300 mb-1">Source Voltage V_S (V)</label>
                  <input
                    type="number"
                    step="any"
                    value={netSourceV}
                    onChange={(e) => setNetSourceV(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm font-mono text-slate-100"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-300">Resistors (Ω)</span>
                    {netResistors.length < 6 && (
                      <button
                        type="button"
                        onClick={() => setNetResistors([...netResistors, '1000'])}
                        className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add R
                      </button>
                    )}
                  </div>
                  {netResistors.map((val, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="text-xs font-mono text-slate-400 w-7">R{idx + 1}</span>
                      <input
                        type="number"
                        step="any"
                        value={val}
                        onChange={(e) => {
                          const next = [...netResistors];
                          next[idx] = e.target.value;
                          setNetResistors(next);
                        }}
                        className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                      />
                      {netResistors.length > 2 && (
                        <button
                          type="button"
                          onClick={() => setNetResistors(netResistors.filter((_, i) => i !== idx))}
                          className="p-1.5 text-slate-500 hover:text-rose-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 8. KELVIN SHUNT INPUTS */}
            {currentId === 'calc-res-08-kelvin-shunt-sense' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Load Current I_load (A)</label>
                  <input
                    type="number"
                    step="any"
                    value={shuntCurrentA}
                    onChange={(e) => setShuntCurrentA(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-sm font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Shunt R_shunt (mΩ)</label>
                  <input
                    type="number"
                    step="any"
                    value={shuntResMilliOhms}
                    onChange={(e) => setShuntResMilliOhms(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-sm font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">INA Gain A_v (V/V)</label>
                  <input
                    type="number"
                    step="any"
                    value={shuntGain}
                    onChange={(e) => setShuntGain(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-sm font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">2-Wire Trace R_trace (mΩ)</label>
                  <input
                    type="number"
                    step="any"
                    value={shuntLeadMilliOhms}
                    onChange={(e) => setShuntLeadMilliOhms(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-sm font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Shunt Rated Power (W)</label>
                  <input
                    type="number"
                    step="any"
                    value={shuntRatedW}
                    onChange={(e) => setShuntRatedW(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-sm font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Shunt TCR (ppm/°C)</label>
                  <input
                    type="number"
                    step="any"
                    value={shuntTcrPpm}
                    onChange={(e) => setShuntTcrPpm(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-sm font-mono text-slate-100"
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
                <div key={v.symbol} className="text-xs text-slate-400 flex items-baseline justify-between gap-2">
                  <span className="font-mono text-slate-200 font-semibold">
                    {v.name} [{v.unit}]
                  </span>
                  <span className="text-right text-[11px] text-slate-400">{v.description}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Validated Results, Steps & Warnings */}
          <div className="lg:col-span-7 space-y-4">
            {!activeResult.valid ? (
              <div className="p-5 rounded-xl bg-rose-500/10 border border-rose-500/40 text-rose-200 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <h5 className="text-sm font-bold uppercase tracking-wider font-mono text-rose-300">
                    Input Range Validation Error
                  </h5>
                  <p className="text-sm mt-1">{activeResult.errorMessage}</p>
                </div>
              </div>
            ) : (
              <>
                {/* Key Result Summary Cards */}
                <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Calculated Engineering Results</span>
                    </span>
                  </div>

                  {currentId === 'calc-res-01-ohms-law-power' && ohmsResult.data && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono">
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Voltage V</div>
                        <div className="text-base font-bold text-slate-100">
                          {ohmsResult.data.voltageV.toFixed(3)} V
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Current I</div>
                        <div className="text-base font-bold text-sky-300">
                          {ohmsResult.data.currentMa.toFixed(3)} mA
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Resistance R</div>
                        <div className="text-base font-bold text-amber-300">
                          {formatResistanceEngineering(ohmsResult.data.resistanceOhms)}
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Power Dissipated P</div>
                        <div className="text-base font-bold text-rose-300">
                          {ohmsResult.data.powerMilliwatts.toFixed(2)} mW
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Nearest E24 Value</div>
                        <div className="text-base font-bold text-emerald-300">
                          {formatResistanceEngineering(ohmsResult.data.nearestE24Ohms)}
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Conductance G</div>
                        <div className="text-base font-bold text-slate-200">
                          {ohmsResult.data.conductanceSiemens.toExponential(2)} S
                        </div>
                      </div>
                    </div>
                  )}

                  {currentId === 'calc-res-02-power-derating' && derateResult.data && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono">
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Operating Status</div>
                        <div
                          className={`text-base font-bold ${
                            derateResult.data.status === 'SAFE'
                              ? 'text-emerald-400'
                              : derateResult.data.status === 'MARGINAL'
                              ? 'text-amber-400'
                              : 'text-rose-400'
                          }`}
                        >
                          {derateResult.data.status}
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Derating Factor D(T)</div>
                        <div className="text-base font-bold text-sky-300">
                          {derateResult.data.deratingFactorPercent.toFixed(1)}%
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Allowable Power at T_amb</div>
                        <div className="text-base font-bold text-emerald-300">
                          {(derateResult.data.allowablePowerAtAmbientW * 1000).toFixed(1)} mW
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Est. Hot-Spot Temp</div>
                        <div className="text-base font-bold text-amber-300">
                          {derateResult.data.estimatedHotspotTempC.toFixed(1)} °C
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Derated Utilization</div>
                        <div className="text-base font-bold text-slate-100">
                          {derateResult.data.powerUtilizationPercentOfAllowable.toFixed(1)}%
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Critical R_crit</div>
                        <div className="text-base font-bold text-slate-200">
                          {formatResistanceEngineering(derateResult.data.criticalResistanceOhms)}
                        </div>
                      </div>
                    </div>
                  )}

                  {currentId === 'calc-res-03-voltage-divider-loading' && dividerResult.data && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono">
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Unloaded V_th</div>
                        <div className="text-base font-bold text-slate-100">
                          {dividerResult.data.voutUnloadedV.toFixed(4)} V
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Actual Loaded V_out</div>
                        <div className="text-base font-bold text-amber-300">
                          {dividerResult.data.voutLoadedV.toFixed(4)} V
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Loading Error</div>
                        <div className="text-base font-bold text-rose-300">
                          {dividerResult.data.loadingErrorPercent.toFixed(2)}%
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Thévenin R_th</div>
                        <div className="text-base font-bold text-sky-300">
                          {formatResistanceEngineering(dividerResult.data.theveninResistanceOhms)}
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">R2 || R_L</div>
                        <div className="text-base font-bold text-emerald-300">
                          {formatResistanceEngineering(dividerResult.data.r2ParallelLoadOhms)}
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Load Current I_L</div>
                        <div className="text-base font-bold text-slate-200">
                          {dividerResult.data.currentLoadMa.toFixed(3)} mA
                        </div>
                      </div>
                    </div>
                  )}

                  {currentId === 'calc-res-04-led-series-parallel' && ledResult.data && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono">
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Exact R Required</div>
                        <div className="text-base font-bold text-slate-100">
                          {ledResult.data.exactResistorOhms.toFixed(1)} Ω
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Standard E24 R</div>
                        <div className="text-base font-bold text-amber-300">
                          {formatResistanceEngineering(ledResult.data.nearestE24Ohms)} (×{ledResult.data.resistorCount})
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Actual LED Current</div>
                        <div className="text-base font-bold text-emerald-300">
                          {ledResult.data.actualLedCurrentMa.toFixed(2)} mA
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Power per Resistor</div>
                        <div className="text-base font-bold text-rose-300">
                          {(ledResult.data.powerPerResistorW * 1000).toFixed(1)} mW
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Total Supply Current</div>
                        <div className="text-base font-bold text-sky-300">
                          {ledResult.data.totalSupplyCurrentMa.toFixed(2)} mA
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">LED voltage fraction (electrical)</div>
                        <div className="text-base font-bold text-slate-200">
                          {ledResult.data.electricalForwardVoltageFractionPercent.toFixed(1)}%
                        </div>
                      </div>
                    </div>
                  )}

                  {currentId === 'calc-res-05-color-code-decoder' && colorResult.data && (
                    <div className="space-y-4">
                      {/* Visual Axial Resistor Band Preview */}
                      <div className="flex items-center justify-center py-3 bg-slate-900 rounded-lg border border-slate-800">
                        <div className="w-12 h-1.5 bg-slate-400" />
                        <div className="px-4 py-2 rounded-full bg-amber-100/90 border-2 border-amber-700/60 flex items-center gap-2.5 shadow-inner">
                          {bands.slice(0, bandCount).map((b, i) => (
                            <div
                              key={i}
                              title={`Band ${i + 1}: ${b}`}
                              style={{ backgroundColor: RESISTOR_COLOR_SPECS[b].hex }}
                              className="w-3.5 h-8 rounded-xs border border-black/30"
                            />
                          ))}
                        </div>
                        <div className="w-12 h-1.5 bg-slate-400" />
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono">
                        <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                          <div className="text-[11px] text-slate-400">Nominal Resistance</div>
                          <div className="text-base font-bold text-amber-300">
                            {colorResult.data.formattedValue}
                          </div>
                        </div>
                        <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                          <div className="text-[11px] text-slate-400">Tolerance</div>
                          <div className="text-base font-bold text-emerald-300">
                            ±{colorResult.data.tolerancePercent}%
                          </div>
                        </div>
                        <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                          <div className="text-[11px] text-slate-400">TCR (6-Band)</div>
                          <div className="text-base font-bold text-sky-300">
                            {colorResult.data.tcrPpmPerC !== undefined
                              ? `±${colorResult.data.tcrPpmPerC} ppm/°C`
                              : 'N/A (4/5-Band)'}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {currentId === 'calc-res-06-smd-marking-decoder' && smdResult.data && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono">
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Decoded Resistance</div>
                        <div className="text-lg font-bold text-amber-300">
                          {smdResult.data.formattedValue}
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Standard Detected</div>
                        <div className="text-xs font-bold text-sky-300 mt-1">
                          {smdResult.data.formatDetected}
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Typical Tolerance</div>
                        <div className="text-base font-bold text-emerald-300">
                          {smdResult.data.typicalTolerance}
                        </div>
                      </div>
                    </div>
                  )}

                  {currentId === 'calc-res-07-series-parallel-network' && netResult.data && (
                    <div className="space-y-3 font-mono">
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                          <div className="text-[11px] text-slate-400">Equivalent R_eq</div>
                          <div className="text-base font-bold text-amber-300">
                            {formatResistanceEngineering(netResult.data.equivalentResistanceOhms)}
                          </div>
                        </div>
                        <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                          <div className="text-[11px] text-slate-400">Total Current I_tot</div>
                          <div className="text-base font-bold text-sky-300">
                            {netResult.data.totalCurrentMa.toFixed(2)} mA
                          </div>
                        </div>
                        <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                          <div className="text-[11px] text-slate-400">Total Power P_tot</div>
                          <div className="text-base font-bold text-rose-300">
                            {netResult.data.totalPowerMw.toFixed(2)} mW
                          </div>
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left border-collapse">
                          <thead>
                            <tr className="border-b border-slate-800 text-slate-400">
                              <th className="py-1.5 px-2">Part</th>
                              <th className="py-1.5 px-2">Resistance</th>
                              <th className="py-1.5 px-2">Voltage V_k</th>
                              <th className="py-1.5 px-2">Current I_k</th>
                              <th className="py-1.5 px-2">Power P_k</th>
                            </tr>
                          </thead>
                          <tbody>
                            {netResult.data.perResistorBreakdown.map((item) => (
                              <tr key={item.index} className="border-b border-slate-800/50 text-slate-200">
                                <td className="py-1.5 px-2 font-bold text-amber-300">R{item.index}</td>
                                <td className="py-1.5 px-2">{formatResistanceEngineering(item.resistanceOhms)}</td>
                                <td className="py-1.5 px-2">{item.voltageDropV.toFixed(3)} V</td>
                                <td className="py-1.5 px-2">{item.currentMa.toFixed(2)} mA</td>
                                <td className="py-1.5 px-2 text-rose-300 font-semibold">
                                  {item.powerMw.toFixed(2)} mW
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {currentId === 'calc-res-08-kelvin-shunt-sense' && shuntResult.data && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono">
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">4-Wire Kelvin V_sense</div>
                        <div className="text-base font-bold text-emerald-300">
                          {shuntResult.data.idealKelvinSenseVoltageMv.toFixed(2)} mV
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Amplifier Output V_out</div>
                        <div className="text-base font-bold text-sky-300">
                          {shuntResult.data.amplifierOutputVoltageV.toFixed(3)} V
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">Shunt Power P_shunt</div>
                        <div className="text-base font-bold text-amber-300">
                          {shuntResult.data.shuntPowerDissipationW.toFixed(3)} W
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">2-Wire Layout Error</div>
                        <div className="text-base font-bold text-rose-400">
                          +{shuntResult.data.twoWireParasiticErrorPercent.toFixed(1)}%
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">2-Wire False V_sense</div>
                        <div className="text-base font-bold text-slate-300">
                          {shuntResult.data.twoWireMeasuredVoltageMv.toFixed(2)} mV
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-[11px] text-slate-400">TCR Drift over ΔT</div>
                        <div className="text-base font-bold text-slate-200">
                          ±{shuntResult.data.tcrResistanceDriftPercent.toFixed(3)}%
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Warnings Box */}
                {activeResult.warnings.length > 0 && (
                  <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/40 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-300 font-bold">
                      <AlertTriangle className="w-4 h-4 text-amber-400" />
                      <span>Engineering Design & Thermal Warnings</span>
                    </div>
                    <ul className="list-disc list-inside text-xs sm:text-sm text-amber-100/90 space-y-1.5">
                      {activeResult.warnings.map((w, idx) => (
                        <li key={idx}>{w}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Step-by-Step Derivation */}
                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                  <h5 className="text-xs font-mono uppercase tracking-wider text-slate-400">
                    Step-by-Step Calculation Derivation
                  </h5>
                  {activeResult.steps.map((step) => (
                    <div
                      key={step.stepNumber}
                      className="p-3 rounded-lg bg-slate-900/80 border border-slate-800/80 space-y-1.5"
                    >
                      <div className="text-xs font-semibold text-amber-300">
                        Step {step.stepNumber}: {step.title}
                      </div>
                      <div className="overflow-x-auto py-1">
                        <MathRenderer latex={step.formulaLatex} />
                      </div>
                      <div className="text-xs font-mono text-slate-400">
                        Substitution: <span className="text-slate-200">{step.substitutionText}</span>
                      </div>
                      <div className="text-xs font-mono text-emerald-300 font-semibold">
                        Result: {step.resultText}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
