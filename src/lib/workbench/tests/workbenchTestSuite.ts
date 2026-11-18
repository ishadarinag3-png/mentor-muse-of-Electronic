// src/lib/workbench/tests/workbenchTestSuite.ts
import { solveOhmsLaw, solveVoltageDivider, solveTheveninNorton } from '../circuits/basicSolvers';
import { solveRCTransient, solveRLTransient, solveRLCResonance } from '../circuits/transientSolvers';
import { solveACImpedance } from '../circuits/acPhasorSolvers';
import { solveRCFilter } from '../circuits/filterSolvers';
import { solveDiodeCircuit, solveBJTDCEmitter, solveMOSFETSwitch } from '../circuits/semiconductorSolvers';
import { solveInvertingOpAmp, solveNonInvertingOpAmp } from '../circuits/opampSolvers';
import { solveCircuitMNA } from '../solvers/mnaEngine';
import { Complex } from '../math/complex';
import { Matrix, solveLinearSystem } from '../math/matrixSolver';
import { toSIValue, fromSIValue, formatEngineeringSI, parseQuantityString } from '../units/unitEngine';
import { calcADCResolutionLSB, calcBatteryEnergy, calcBatteryRuntime, calcBJTCollectorCurrent, calcLEDResistor, calcOpAmpInverting } from '../../calculator/engine';
import { CIRCUIT_PRESETS } from '../circuitsData';
import { formatEngineering, normalize } from '../../calculator/units';
import { FORMULA_REGISTRY } from '../../calculator/formulaRegistry';
import { calculateSeriesCapacitors, calculateParallelCapacitors } from '../../componentLibrary/calculators/capacitorCalculatorEngine';
import { decodeResistorColorCode } from '../../componentLibrary/calculators/resistorCalculatorEngine';
import { 
  solveOhmsLawDeterministic,
  findNearestStandardResistor,
  solveVoltageDividerDeterministic,
  solveEquivalentResistanceDeterministic,
  solveLEDBallastResistorDeterministic,
  solveTimeConstantDeterministic,
  solveDecibelsDeterministic,
  evaluateEngineeringExpressionDeterministic,
  parseEngineeringValue
} from '../math/engine';

export interface TestReportItem {
  id: string;
  name: string;
  category: string;
  passed: boolean;
  message: string;
  expected?: string;
  actual?: string;
}

export interface FullTestReport {
  timestamp: string;
  total: number;
  passed: number;
  failed: number;
  items: TestReportItem[];
}

export function runFullWorkbenchTestSuite(): FullTestReport {
  const items: TestReportItem[] = [];

  function test(id: string, name: string, category: string, fn: () => { passed: boolean; message: string; expected?: string; actual?: string }) {
    try {
      const res = fn();
      items.push({
        id,
        name,
        category,
        passed: res.passed,
        message: res.message,
        expected: res.expected,
        actual: res.actual
      });
    } catch (err: any) {
      items.push({
        id,
        name,
        category,
        passed: false,
        message: `Exception thrown: ${err?.message || String(err)}`
      });
    }
  }

  // ----------------------------------------------------
  // 1. UNIT CONVERSION & PREFIXES
  // ----------------------------------------------------
  test('unit-si-kilo', 'Unit Engine: kΩ to Base SI', 'Units', () => {
    const si = toSIValue(10, 'kΩ', 'RESISTANCE');
    return {
      passed: si === 10000,
      message: '10 kΩ correctly converts to 10000 Ω',
      expected: '10000',
      actual: String(si)
    };
  });

  test('unit-si-micro', 'Unit Engine: µF to Base SI', 'Units', () => {
    const si = toSIValue(100, 'µF', 'CAPACITANCE');
    return {
      passed: Math.abs(si - 1e-4) < 1e-12,
      message: '100 µF correctly converts to 0.0001 F',
      expected: '1e-4',
      actual: String(si)
    };
  });

  test('unit-formatting', 'Unit Engine: Engineering SI String Formatting', 'Units', () => {
    const formatted = formatEngineeringSI(0.0047, 'A');
    return {
      passed: formatted.includes('4.7 mA') || formatted.includes('4.70 mA'),
      message: `0.0047 A formatted as ${formatted}`,
      expected: '4.7 mA',
      actual: formatted
    };
  });

  // ----------------------------------------------------
  // 2. COMPLEX NUMBER MATHEMATICS
  // ----------------------------------------------------
  test('complex-arithmetic', 'Complex Math: Division and Magnitude', 'Math', () => {
    const z1 = new Complex(3, 4); // Magnitude = 5, Phase = 53.13 deg
    const z2 = new Complex(1, -1);
    const zDiv = z1.div(z2);
    const expectedMag = 5 / Math.SQRT2;
    return {
      passed: Math.abs(z1.magnitude - 5) < 1e-6 && Math.abs(zDiv.magnitude - expectedMag) < 1e-4,
      message: `(3 + j4) / (1 - j1) = ${zDiv.toString(3)}`,
      expected: `Mag ${expectedMag.toFixed(3)}`,
      actual: `Mag ${zDiv.magnitude.toFixed(3)}`
    };
  });

  test('complex-parallel', 'Complex Math: Parallel Impedance Z1 || Z2', 'Math', () => {
    const zR = new Complex(100, 0);
    const zC = new Complex(0, -100);
    const zPar = zR.parallel(zC);
    // 100 || -j100 = 50 - j50
    return {
      passed: Math.abs(zPar.real - 50) < 1e-4 && Math.abs(zPar.imag - (-50)) < 1e-4,
      message: `100Ω || (-j100Ω) = ${zPar.toString(3)} Ω`,
      expected: '50 - j50',
      actual: zPar.toString(3)
    };
  });

  // ----------------------------------------------------
  // 3. OHM'S LAW & POWER CROSS-CHECKS
  // ----------------------------------------------------
  test('ohms-law-dc', "Ohm's Law: V = I * R and Power Equivalence", 'Basic Circuits', () => {
    const res = solveOhmsLaw({ voltage: 12, resistance: 4 });
    const i = res.branchCurrents['I_Resistor'];
    const p = res.powerDissipation['P_Resistor'];
    const p_expected = 12 * 3; // 36W
    return {
      passed: i === 3 && p === 36 && res.validation.powerBalanced,
      message: `12V across 4Ω yields I = ${i}A, P = ${p}W`,
      expected: 'I=3A, P=36W',
      actual: `I=${i}A, P=${p}W`
    };
  });

  // ----------------------------------------------------
  // 4. VOLTAGE DIVIDER & SAG
  // ----------------------------------------------------
  test('voltage-divider-loaded', 'Voltage Divider: Loaded Voltage Sag', 'Basic Circuits', () => {
    // Vin = 10V, R1 = 1k, R2 = 1k -> Unloaded = 5V. Rload = 1k -> Loaded = 3.333V
    const res = solveVoltageDivider({ vin: 10, r1: 1000, r2: 1000, rLoad: 1000 });
    const vout = res.nodeVoltages['N_OUT'];
    return {
      passed: Math.abs(vout - 3.3333) < 0.001,
      message: `10V with R1=1k, R2=1k, RL=1k produces Vout = ${vout.toFixed(3)}V (Expected 3.333V)`,
      expected: '3.333 V',
      actual: `${vout.toFixed(3)} V`
    };
  });

  // ----------------------------------------------------
  // 5. THEVENIN & NORTON EQUIVALENCE
  // ----------------------------------------------------
  test('thevenin-norton-crosscheck', 'Thévenin & Norton: Source Transformation Equivalence', 'Basic Circuits', () => {
    const res = solveTheveninNorton({ vTh: 12, rTh: 4, rLoad: 4 });
    const inorton = res.metrics?.find((m: any) => m.id === 'inorton')?.value;
    const pmax = res.metrics?.find((m: any) => m.id === 'pmax')?.value;
    return {
      passed: inorton === 3 && pmax === 9,
      message: `Vth = 12V, Rth = 4Ω -> In = ${inorton}A, Pmax = ${pmax}W`,
      expected: 'In = 3A, Pmax = 9W',
      actual: `In = ${inorton}A, Pmax = ${pmax}W`
    };
  });

  // ----------------------------------------------------
  // 6. RC TRANSIENT RESPONSE
  // ----------------------------------------------------
  test('rc-transient-decay', 'RC Transient: Time Constant & 1τ / 5τ Points', 'Transient', () => {
    // R = 1k, C = 100uF -> tau = 0.1s
    const res = solveRCTransient({ r: 1000, c: 100e-6, vFinal: 10 });
    const tau = res.metrics?.find((m: any) => m.id === 'tau')?.value;
    const v1tau = res.metrics?.find((m: any) => m.id === 'v1tau')?.value || 0;
    const v5tau = res.metrics?.find((m: any) => m.id === 'v5tau')?.value || 0;
    const expected1Tau = 10 * (1 - Math.exp(-1)); // ~6.321V
    const expected5Tau = 10 * (1 - Math.exp(-5)); // ~9.933V
    return {
      passed: Math.abs((tau || 0) - 0.1) < 1e-6 && Math.abs(v1tau - expected1Tau) < 0.01 && Math.abs(v5tau - expected5Tau) < 0.01,
      message: `tau = ${tau}s, V(1τ) = ${v1tau.toFixed(3)}V (63.2%), V(5τ) = ${v5tau.toFixed(3)}V (99.3%)`,
      expected: `tau=0.1s, V1=6.321V, V5=9.933V`,
      actual: `tau=${tau}s, V1=${v1tau.toFixed(3)}V, V5=${v5tau.toFixed(3)}V`
    };
  });

  // ----------------------------------------------------
  // 7. RLC RESONANCE
  // ----------------------------------------------------
  test('rlc-resonance-f0', 'RLC Resonance: f0 and Bandwidth Formula', 'AC & Frequency', () => {
    // L = 1mH, C = 100nF -> f0 = 1 / (2*pi*sqrt(1e-3 * 100e-9)) = 15.915 kHz
    const res = solveRLCResonance({ r: 10, l: 1e-3, c: 100e-9, topology: 'SERIES' });
    const f0 = res.metrics?.find((m: any) => m.id === 'f0')?.value || 0;
    const expectedF0 = 1 / (2 * Math.PI * Math.sqrt(1e-3 * 100e-9));
    return {
      passed: Math.abs(f0 - expectedF0) < 1.0,
      message: `Resonant frequency f0 = ${f0.toFixed(1)} Hz (Expected ${expectedF0.toFixed(1)} Hz)`,
      expected: `${expectedF0.toFixed(1)} Hz`,
      actual: `${f0.toFixed(1)} Hz`
    };
  });

  // ----------------------------------------------------
  // 8. AC PHASOR POWER
  // ----------------------------------------------------
  test('ac-phasor-power-triangle', 'AC Phasor: Apparent, Active and Reactive Power', 'AC & Frequency', () => {
    // 120V across R = 30Ω, X_L = 40Ω -> Z = 30 + j40 (|Z| = 50Ω). I = 2.4A. P = 2.4^2 * 30 = 172.8W, Q = 2.4^2 * 40 = 230.4 VAR, S = 288 VA.
    // L = 40 / (2*pi*60) = 0.1061 H
    const l = 40 / (2 * Math.PI * 60);
    const res = solveACImpedance({ frequency: 60, vRms: 120, r: 30, l, topology: 'SERIES' });
    const zMag = res.metrics?.find((m: any) => m.id === 'ztotal')?.value || 0;
    const pReal = res.metrics?.find((m: any) => m.id === 'p')?.value || 0;
    const sApparent = res.metrics?.find((m: any) => m.id === 's')?.value || 0;
    return {
      passed: Math.abs(zMag - 50) < 0.1 && Math.abs(pReal - 172.8) < 0.5 && Math.abs(sApparent - 288) < 0.5,
      message: `|Z| = ${zMag.toFixed(1)}Ω, P = ${pReal.toFixed(1)}W, S = ${sApparent.toFixed(1)}VA`,
      expected: '|Z|=50Ω, P=172.8W, S=288VA',
      actual: `|Z|=${zMag.toFixed(1)}Ω, P=${pReal.toFixed(1)}W, S=${sApparent.toFixed(1)}VA`
    };
  });

  // ----------------------------------------------------
  // 9. RC FILTER BODE ATTENUATION
  // ----------------------------------------------------
  test('rc-filter-cutoff', 'RC Filter: -3.01 dB Cutoff Verification', 'Filters', () => {
    // R = 1591.55 Ω, C = 100 nF -> fc = 1000 Hz. At 1000 Hz, gain should be 1/sqrt(2) = 0.707 (-3.01 dB)
    const res = solveRCFilter({ r: 1591.55, c: 100e-9, filterType: 'LOW_PASS', signalFrequency: 1000 });
    const gain = res.metrics?.find((m: any) => m.id === 'gain')?.value || 0;
    return {
      passed: Math.abs(gain - 1 / Math.SQRT2) < 0.01,
      message: `Gain at cutoff frequency fc is ${(gain * 100).toFixed(2)}% (-3.01 dB)`,
      expected: '70.71%',
      actual: `${(gain * 100).toFixed(2)}%`
    };
  });

  // ----------------------------------------------------
  // 10. DIODE SHOCKLEY EQUATION
  // ----------------------------------------------------
  test('diode-shockley-forward', 'Diode: Shockley Forward Conduction Current', 'Semiconductors', () => {
    // 5V supply, 220Ω resistor, Shockley model
    // C4-08 (G-CALC-001) NOTE: this test always specified Is = 1e-14
    // explicitly but relied on the implicit default n = 1.0. The
    // mandated default-pair change (Is = 2.52 nA, n = 1.752) made
    // that hidden reliance visible (mixed pair → Vd = 1.276 V). The
    // test now states n = 1.0 explicitly; its assertions
    // (0.6 V < Vd < 0.8 V, 15 mA < Id < 25 mA) are UNCHANGED.
    const res = solveDiodeCircuit({ vSupply: 5.0, rLimit: 220, modelType: 'SHOCKLEY', isSaturationCurrent: 1e-14, idealityFactor: 1.0 });
    const vd = res.nodeVoltages['N_ANODE'];
    const id = res.branchCurrents['I_Diode'];
    return {
      passed: vd > 0.6 && vd < 0.8 && id > 0.015 && id < 0.025,
      message: `Shockley diode solved to Vd = ${vd.toFixed(3)}V, Id = ${(id * 1000).toFixed(2)} mA`,
      expected: '0.6V < Vd < 0.8V',
      actual: `Vd = ${vd.toFixed(3)} V`
    };
  });

  // ----------------------------------------------------
  // 11. BJT TRANSISTOR ACTIVE vs SATURATION
  // ----------------------------------------------------
  test('bjt-saturation-mode', 'BJT: Saturation Detection with Forced Beta', 'Semiconductors', () => {
    // Vcc = 10V, Rc = 1k, Rb = 1k, Vin = 5V. Ib = (5-0.7)/1k = 4.3mA. Active Ic would be 430mA, but max Ic is (10-0.2)/1k = 9.8mA -> Saturation.
    const res = solveBJTDCEmitter({ vcc: 10, vin: 5, rb: 1000, rc: 1000, beta: 100 });
    const vce = res.nodeVoltages['V_COLLECTOR'];
    return {
      passed: vce === 0.2 && res.statusNotes.some((n: string) => n.includes('SATURATION')),
      message: `BJT correctly entered SATURATION mode: Vce = ${vce}V`,
      expected: 'Vce = 0.2V (SATURATION)',
      actual: `Vce = ${vce}V`
    };
  });

  // ----------------------------------------------------
  // 12. OP-AMP INVERTING AMPLIFIER
  // ----------------------------------------------------
  test('opamp-inverting-gain', 'Op-Amp: Inverting Gain Av = -Rf / Rin', 'Op-Amps', () => {
    // Vin = 1V, Rin = 10k, Rf = 50k -> Av = -5, Vout = -5V
    const res = solveInvertingOpAmp({ vin: 1.0, rIn: 10000, rFeedback: 50000, vSupplyPos: 15, vSupplyNeg: -15 });
    const vout = res.nodeVoltages['V_OUT'];
    return {
      passed: vout === -5.0,
      message: `Inverting Op-Amp: Vin = 1V, Rin = 10k, Rf = 50k -> Vout = ${vout}V`,
      expected: '-5.000 V',
      actual: `${vout.toFixed(3)} V`
    };
  });

  // ----------------------------------------------------
  // 13. MNA MATRIX SOLVER ON WHEATSTONE BRIDGE
  // ----------------------------------------------------
  test('mna-bridge-balance', 'MNA Solver: Balanced Wheatstone Bridge (V_A - V_B = 0)', 'MNA Engine', () => {
    const components = [
      { id: 'vs', name: 'Vs', type: 'VOLTAGE_SOURCE' as const, value: 10.0, unit: 'V', nodeA: 'TOP', nodeB: 'GND' },
      { id: 'r1', name: 'R1', type: 'RESISTOR' as const, value: 1000, unit: 'Ω', nodeA: 'TOP', nodeB: 'A' },
      { id: 'r2', name: 'R2', type: 'RESISTOR' as const, value: 1000, unit: 'Ω', nodeA: 'A', nodeB: 'GND' },
      { id: 'r3', name: 'R3', type: 'RESISTOR' as const, value: 1000, unit: 'Ω', nodeA: 'TOP', nodeB: 'B' },
      { id: 'r4', name: 'R4', type: 'RESISTOR' as const, value: 1000, unit: 'Ω', nodeA: 'B', nodeB: 'GND' },
      { id: 'rg', name: 'Rg', type: 'RESISTOR' as const, value: 500, unit: 'Ω', nodeA: 'A', nodeB: 'B' }
    ];
    const res = solveCircuitMNA({ components, groundNode: 'GND' });
    const vA = res.nodeVoltages['A'];
    const vB = res.nodeVoltages['B'];
    const diff = Math.abs(vA - vB);
    return {
      passed: diff < 1e-9 && res.validation.kclValid,
      message: `Balanced Bridge: Va = ${vA.toFixed(4)}V, Vb = ${vB.toFixed(4)}V, Diff = ${diff.toExponential(2)}V`,
      expected: 'Va - Vb = 0.0000 V',
      actual: `Diff = ${diff.toExponential(2)} V`
    };
  });

  // ----------------------------------------------------
  // 14. NEGATIVE TESTS: FLOATING NODE & SINGULAR MATRIX (F-06)
  // ----------------------------------------------------
  test('negative-floating-node', 'Negative Test: Detects Isolated Floating Node (FLOATING_NODE)', 'Validation', () => {
    const components = [
      { id: 'vs', name: 'Vs', type: 'VOLTAGE_SOURCE' as const, value: 10.0, unit: 'V', nodeA: 'N1', nodeB: 'GND' },
      // Resistor connecting two isolated floating nodes with no path to GND
      { id: 'r_float', name: 'R_float', type: 'RESISTOR' as const, value: 1000, unit: 'Ω', nodeA: 'FLOAT1', nodeB: 'FLOAT2' }
    ];
    let actualError = 'No error';
    let caughtFloating = false;
    try {
      solveCircuitMNA({ components, groundNode: 'GND' });
    } catch (err: any) {
      actualError = err?.message || String(err);
      if (actualError.includes('FLOATING_NODE')) {
        caughtFloating = true;
      }
    }
    return {
      passed: caughtFloating,
      message: 'MNA correctly threw FLOATING_NODE on isolated floating subnet.',
      expected: 'FLOATING_NODE',
      actual: caughtFloating ? 'FLOATING_NODE' : actualError
    };
  });

  test('negative-singular-matrix', 'Negative Test: Detects Genuine Singular Matrix (3-Source Loop)', 'Validation', () => {
    // All nodes are connected to GND, but V1-V2-V3 form a closed voltage-source loop (rank-deficient MNA matrix)
    const components = [
      { id: 'v1', name: 'V1', type: 'VOLTAGE_SOURCE' as const, value: 5.0, unit: 'V', nodeA: 'N1', nodeB: 'GND' },
      { id: 'v2', name: 'V2', type: 'VOLTAGE_SOURCE' as const, value: 3.0, unit: 'V', nodeA: 'N2', nodeB: 'N1' },
      { id: 'v3', name: 'V3', type: 'VOLTAGE_SOURCE' as const, value: 8.0, unit: 'V', nodeA: 'N2', nodeB: 'GND' },
      { id: 'r1', name: 'R1', type: 'RESISTOR' as const, value: 1000, unit: 'Ω', nodeA: 'N1', nodeB: 'GND' }
    ];
    let actualError = 'No error';
    let caughtSingular = false;
    try {
      solveCircuitMNA({ components, groundNode: 'GND' });
    } catch (err: any) {
      actualError = err?.message || String(err);
      if (actualError.includes('SINGULAR_MATRIX')) {
        caughtSingular = true;
      }
    }
    return {
      passed: caughtSingular,
      message: 'MNA correctly threw SINGULAR_MATRIX on connected voltage-source loop.',
      expected: 'SINGULAR_MATRIX',
      actual: caughtSingular ? 'SINGULAR_MATRIX' : actualError
    };
  });

  // ----------------------------------------------------
  // 15. DETERMINISTIC MATH ENGINE: OHM'S LAW WITH UNITS
  // ----------------------------------------------------
  test('math-engine-ohms-units', "Math Engine: Ohm's Law (12V, 4k7) Unit Solving", 'Math Engine', () => {
    const res = solveOhmsLawDeterministic({ voltage: '12V', resistance: '4k7' });
    const i = res.numericOutputs.current;
    const p = res.numericOutputs.power;
    const expectedI = 12 / 4700;
    const expectedP = (12 * 12) / 4700;
    return {
      passed: res.isValid && Math.abs(i - expectedI) < 1e-6 && Math.abs(p - expectedP) < 1e-6,
      message: `12V across 4k7 solved to I = ${res.outputs['Current (I)']}, P = ${res.outputs['Power (P)']}`,
      expected: `I = ${(expectedI * 1000).toFixed(3)} mA, P = ${(expectedP * 1000).toFixed(3)} mW`,
      actual: `I = ${res.outputs['Current (I)']}, P = ${res.outputs['Power (P)']}`
    };
  });

  // ----------------------------------------------------
  // 16. DETERMINISTIC MATH ENGINE: LED BALLAST RESISTOR
  // ----------------------------------------------------
  test('math-engine-led-ballast', "Math Engine: LED Ballast (5V supply, 2V Vf, 20mA)", 'Math Engine', () => {
    const res = solveLEDBallastResistorDeterministic({ vSupply: '5V', vForward: '2V', iForward: '20mA' });
    const rExact = res.numericOutputs.rExact;
    const rStandard = res.numericOutputs.rStandardE24;
    return {
      passed: res.isValid && rExact === 150 && rStandard === 150,
      message: `LED Ballast: (5V - 2V) / 20mA = ${rExact} Ω (Standard E24: ${rStandard} Ω)`,
      expected: '150 Ω',
      actual: `${rStandard} Ω`
    };
  });

  // ----------------------------------------------------
  // 17. DETERMINISTIC MATH ENGINE: PARALLEL RESISTOR REDUCTION
  // ----------------------------------------------------
  test('math-engine-parallel-resistors', 'Math Engine: Parallel Resistance (1k || 1k || 1k)', 'Math Engine', () => {
    const res = solveEquivalentResistanceDeterministic(['1k', '1k', '1k'], 'PARALLEL');
    const req = res.numericOutputs.rEquivalent;
    return {
      passed: res.isValid && Math.abs(req - 333.333) < 0.01,
      message: `1k || 1k || 1k = ${res.outputs['Equivalent Resistance (Req)']}`,
      expected: '333.33 Ω',
      actual: res.outputs['Equivalent Resistance (Req)']
    };
  });

  // ----------------------------------------------------
  // 18. DETERMINISTIC MATH ENGINE: RC TIME CONSTANT & CUTOFF
  // ----------------------------------------------------
  test('math-engine-rc-cutoff', 'Math Engine: RC Time Constant & -3dB Cutoff (10k, 100nF)', 'Math Engine', () => {
    const res = solveTimeConstantDeterministic({ type: 'RC', r: '10k', cOrL: '100nF' });
    const tau = res.numericOutputs.tau;
    const fc = res.numericOutputs.fc;
    const expectedTau = 10000 * 100e-9; // 1 ms
    const expectedFc = 1 / (2 * Math.PI * expectedTau); // ~159.15 Hz
    return {
      passed: res.isValid && Math.abs(tau - expectedTau) < 1e-9 && Math.abs(fc - expectedFc) < 0.1,
      message: `RC (10k, 100nF): τ = ${res.outputs['Time Constant (τ)']}, fc = ${res.outputs['-3dB Cutoff Frequency (fc)']}`,
      expected: `τ = 1 ms, fc = ${expectedFc.toFixed(2)} Hz`,
      actual: `τ = ${res.outputs['Time Constant (τ)']}, fc = ${res.outputs['-3dB Cutoff Frequency (fc)']}`
    };
  });

  // ----------------------------------------------------
  // 19. DETERMINISTIC MATH ENGINE: DECIBEL CONVERSION
  // ----------------------------------------------------
  test('math-engine-decibels', 'Math Engine: Voltage dB (10V / 1V = 20 dB)', 'Math Engine', () => {
    const res = solveDecibelsDeterministic({ mode: 'VOLTAGE_RATIO', val1: '10V', val2: '1V' });
    const dbVal = res.numericOutputs.result;
    return {
      passed: res.isValid && Math.abs(dbVal - 20) < 1e-4,
      message: `20*log10(10V / 1V) = ${res.outputs['Result']}`,
      expected: '20.000 dB',
      actual: res.outputs['Result']
    };
  });

  // ----------------------------------------------------
  // 20. DETERMINISTIC MATH ENGINE: EXPRESSION EVALUATION
  // ----------------------------------------------------
  test('math-engine-expression-eval', 'Math Engine: Expression "(12V - 2V) / 20mA"', 'Math Engine', () => {
    const res = evaluateEngineeringExpressionDeterministic('(12V - 2V) / 20mA');
    const result = res.numericOutputs.result;
    return {
      passed: res.isValid && Math.abs(result - 500) < 1e-4,
      message: `"(12V - 2V) / 20mA" evaluated to ${res.outputs['Result']}`,
      expected: '500 Ω',
      actual: res.outputs['Result']
    };
  });

  // ----------------------------------------------------
  // 21. RELEASE 1 REGRESSION: NUM-01 SHOCKLEY DIODE ROBUSTNESS
  // ----------------------------------------------------
  test('num01-diode-high-voltage-surge', 'NUM-01: Shockley Diode High-Voltage Surge (50V, 1Ω) Without Overflow', 'Release 1: Numerical Reliability', () => {
    const res = solveDiodeCircuit({
      vSupply: 50,
      rLimit: 1,
      modelType: 'SHOCKLEY',
      isSaturationCurrent: 1e-14,
      idealityFactor: 1.0,
      temperatureC: 27
    });
    const vd = res.nodeVoltages['N_ANODE'];
    const id = res.branchCurrents['I_Diode'];
    const expectedVd = 0.934482838;
    const expectedId = (50 - expectedVd) / 1;
    const passed =
      Number.isFinite(vd) &&
      Number.isFinite(id) &&
      Math.abs(vd - expectedVd) < 1e-6 &&
      Math.abs(id - expectedId) < 1e-6 &&
      res.validation.kvlValid &&
      res.validation.powerBalanced;
    return {
      passed,
      message: `50V / 1Ω Shockley diode converged to Vd = ${vd.toFixed(6)} V, Id = ${id.toFixed(6)} A`,
      expected: `Vd ≈ ${expectedVd.toFixed(6)} V, Id ≈ ${expectedId.toFixed(6)} A`,
      actual: `Vd = ${vd.toFixed(6)} V, Id = ${id.toFixed(6)} A`
    };
  });

  test('num01-diode-reverse-and-zero-bias', 'NUM-01: Shockley Diode Reverse Bias (-10V) and Zero Bias (0V) KVL Consistency', 'Release 1: Numerical Reliability', () => {
    const rev = solveDiodeCircuit({
      vSupply: -10,
      rLimit: 1000,
      modelType: 'SHOCKLEY',
      isSaturationCurrent: 1e-14,
      idealityFactor: 1.0,
      temperatureC: 27
    });
    const zero = solveDiodeCircuit({
      vSupply: 0,
      rLimit: 1000,
      modelType: 'SHOCKLEY',
      isSaturationCurrent: 1e-14,
      idealityFactor: 1.0,
      temperatureC: 27
    });
    const idRev = rev.branchCurrents['I_Diode'];
    const vdRev = rev.nodeVoltages['N_ANODE'];
    const kvlErrRev = Math.abs(-10 - (vdRev + idRev * 1000));
    const passed =
      Math.abs(idRev - (-1e-14)) < 1e-24 &&
      kvlErrRev < 1e-14 &&
      zero.nodeVoltages['N_ANODE'] === 0 &&
      zero.branchCurrents['I_Diode'] === 0;
    return {
      passed,
      message: `Reverse Id = ${idRev.toExponential(2)} A (KVL err = ${kvlErrRev.toExponential(2)} V); Zero-bias Vd = 0V, Id = 0A`,
      expected: 'Id_rev = -1e-14 A, Id_zero = 0 A',
      actual: `Id_rev = ${idRev.toExponential(2)} A, Id_zero = ${zero.branchCurrents['I_Diode']} A`
    };
  });

  test('num01-diode-low-is-and-cryo-temp', 'NUM-01: Shockley Diode Ultra-Low Is (1e-25 A) and Cold Temp (-55°C)', 'Release 1: Numerical Reliability', () => {
    const lowIs = solveDiodeCircuit({
      vSupply: 10,
      rLimit: 100,
      modelType: 'SHOCKLEY',
      isSaturationCurrent: 1e-25,
      idealityFactor: 1.0,
      temperatureC: 27
    });
    const cold = solveDiodeCircuit({
      vSupply: 5,
      rLimit: 1000,
      modelType: 'SHOCKLEY',
      isSaturationCurrent: 1e-14,
      idealityFactor: 1.0,
      temperatureC: -55
    });
    let belowAbsZeroRejected = false;
    try {
      solveDiodeCircuit({ vSupply: 5, rLimit: 1000, modelType: 'SHOCKLEY', temperatureC: -273.15 });
    } catch (e: any) {
      if (e.message.includes('INVALID_TEMPERATURE_BELOW_ABSOLUTE_ZERO')) {
        belowAbsZeroRejected = true;
      }
    }
    const vdLowIs = lowIs.nodeVoltages['N_ANODE'];
    const passed =
      Math.abs(vdLowIs - 1.4253708) < 1e-5 &&
      Number.isFinite(cold.nodeVoltages['N_ANODE']) &&
      cold.nodeVoltages['N_ANODE'] > 0.5 &&
      belowAbsZeroRejected;
    return {
      passed,
      message: `Ultra-low Is Vd = ${vdLowIs.toFixed(6)} V; -55°C Vd = ${cold.nodeVoltages['N_ANODE'].toFixed(4)} V; -273.15°C rejected`,
      expected: 'Vd_lowIs ≈ 1.425371 V, -273.15°C rejected',
      actual: `Vd_lowIs = ${vdLowIs.toFixed(6)} V, rejected=${belowAbsZeroRejected}`
    };
  });

  // ----------------------------------------------------
  // 22. RELEASE 1 REGRESSION: NUM-02 MATRIX EQUILIBRATION & CONDITIONING
  // ----------------------------------------------------
  test('num02-30tohm-divider', 'NUM-02: 30 TΩ High-Resistance Voltage Divider (Equilibrated MNA)', 'Release 1: Numerical Reliability', () => {
    const res = solveCircuitMNA({
      groundNode: '0',
      components: [
        { id: 'V1', name: 'V1', type: 'VOLTAGE_SOURCE', nodeA: 'N1', nodeB: '0', value: 10, unit: 'V' },
        { id: 'R1', name: 'R1', type: 'RESISTOR', nodeA: 'N1', nodeB: 'N2', value: 30e12, unit: 'Ω' },
        { id: 'R2', name: 'R2', type: 'RESISTOR', nodeA: 'N2', nodeB: '0', value: 30e12, unit: 'Ω' }
      ]
    });
    const vOut = res.nodeVoltages['N2'];
    const iBranch = res.branchCurrents['R1'];
    const expectedI = 10 / 60e12;
    const passed =
      Math.abs(vOut - 5.0) < 1e-12 &&
      Math.abs(iBranch - expectedI) / expectedI < 1e-12 &&
      res.validation.kclValid &&
      res.validation.kvlValid &&
      res.validation.powerBalanced;
    return {
      passed,
      message: `30 TΩ divider solved to Vout = ${vOut.toFixed(6)} V, I = ${iBranch.toExponential(4)} A`,
      expected: 'Vout = 5.000000 V, I = 1.6667e-13 A',
      actual: `Vout = ${vOut.toFixed(6)} V, I = ${iBranch.toExponential(4)} A`
    };
  });

  test('num02-ill-conditioned-detection', 'NUM-02: Distinguishes Ill-Conditioned Nonsingular vs Singular Matrices', 'Release 1: Numerical Reliability', () => {
    const illMat = new Matrix(2, 2);
    illMat.set(0, 0, 1);
    illMat.set(0, 1, 1);
    illMat.set(1, 0, 1);
    illMat.set(1, 1, 1 + 1e-10);
    const illRes = solveLinearSystem(illMat, [2, 2 + 1e-10]);

    const passed =
      illRes.isSingular === false &&
      illRes.isIllConditioned === true &&
      (illRes.conditionEstimate ?? 0) >= 1e8 &&
      Math.abs(illRes.solution[0] - 1) < 1e-6 &&
      Math.abs(illRes.solution[1] - 1) < 1e-6;
    return {
      passed,
      message: `Ill-conditioned matrix solved (x=[${illRes.solution[0].toFixed(6)}, ${illRes.solution[1].toFixed(6)}], κ_inf=${(illRes.conditionEstimate ?? 0).toExponential(2)})`,
      expected: 'isSingular=false, isIllConditioned=true, x=[1, 1]',
      actual: `isSingular=${illRes.isSingular}, isIllConditioned=${illRes.isIllConditioned}`
    };
  });

  // ----------------------------------------------------
  // 23. RELEASE 1 REGRESSION: NUM-03 EXTREME POWER & MULTI-SCALE KCL
  // ----------------------------------------------------
  test('num03-high-power-and-multiscale-kcl', 'NUM-03: 1.6 PW Busbar Power Balance & Multi-Scale Nanoampere KCL', 'Release 1: Numerical Reliability', () => {
    const highPower = solveCircuitMNA({
      groundNode: '0',
      components: [
        { id: 'V1', name: 'V1', type: 'VOLTAGE_SOURCE', nodeA: 'N1', nodeB: '0', value: 1e5, unit: 'V' },
        { id: 'R1', name: 'R1', type: 'RESISTOR', nodeA: 'N1', nodeB: '0', value: 1e-5, unit: 'Ω' },
        { id: 'R2', name: 'R2', type: 'RESISTOR', nodeA: 'N1', nodeB: '0', value: 1 / 6e4, unit: 'Ω' }
      ]
    });

    const multiScale = solveCircuitMNA({
      groundNode: '0',
      components: [
        { id: 'V1', name: 'V1', type: 'VOLTAGE_SOURCE', nodeA: 'N1', nodeB: '0', value: 10, unit: 'V' },
        { id: 'R_heavy', name: 'R_heavy', type: 'RESISTOR', nodeA: 'N1', nodeB: 'N2', value: 1e-3, unit: 'Ω' },
        { id: 'R_sense1', name: 'R_sense1', type: 'RESISTOR', nodeA: 'N2', nodeB: 'N3', value: 1e10, unit: 'Ω' },
        { id: 'R_sense2', name: 'R_sense2', type: 'RESISTOR', nodeA: 'N3', nodeB: '0', value: 1e10, unit: 'Ω' }
      ]
    });

    const passed =
      highPower.validation.kclValid &&
      highPower.validation.kvlValid &&
      highPower.validation.powerBalanced &&
      multiScale.validation.kclValid &&
      multiScale.validation.kvlValid &&
      multiScale.validation.powerBalanced &&
      Math.abs(multiScale.nodeVoltages['N3'] - 5.0) < 1e-9;

    return {
      passed,
      message: `High-power (1.6 PW) powerBalanced=${highPower.validation.powerBalanced}; Multi-scale (1mΩ/10GΩ) V_N3=${multiScale.nodeVoltages['N3'].toFixed(6)}V`,
      expected: 'Both high-power and multi-scale circuits valid',
      actual: `highPower=${highPower.validation.powerBalanced}, multiScale=${multiScale.validation.kclValid}`
    };
  });

  // ----------------------------------------------------
  // 24. FIX GROUP 7 REGRESSIONS (FA-031…FA-037, FA-061…FA-064, FA-067)
  // ----------------------------------------------------
  test('fa031-r-notation-milli', 'FA-031: R-notation milli branch (4m7 / 2m2 / 4M7)', 'Fix Group 7', () => {
    const mRes = parseEngineeringValue('4m7', 'RESISTANCE');
    const m2 = parseEngineeringValue('2m2', 'RESISTANCE');
    const mega = parseEngineeringValue('4M7', 'RESISTANCE');
    const mCap = parseEngineeringValue('4m7', 'CAPACITANCE');
    const passed =
      Math.abs(mRes.valueSI - 4.7e-3) < 1e-12 && mRes.dimension === 'RESISTANCE' &&
      Math.abs(m2.valueSI - 2.2e-3) < 1e-12 &&
      mega.valueSI === 4.7e6 &&
      Math.abs(mCap.valueSI - 4.7e-3) < 1e-12 && mCap.dimension === 'CAPACITANCE';
    return {
      passed,
      message: `4m7(RES)=${mRes.valueSI}, 2m2=${m2.valueSI}, 4M7=${mega.valueSI}, 4m7(CAP)=${mCap.valueSI} ${mCap.dimension}`,
      expected: '4.7e-3, 2.2e-3, 4.7e6, 4.7e-3 CAPACITANCE',
      actual: `${mRes.valueSI}, ${m2.valueSI}, ${mega.valueSI}, ${mCap.valueSI} ${mCap.dimension}`
    };
  });

  test('fa032-ohms-power-guards', "FA-032: Ohm's-law power branches reject P ≤ 0", 'Fix Group 7', () => {
    const negPR = solveOhmsLawDeterministic({ power: -4, resistance: 100 });
    const zeroPV = solveOhmsLawDeterministic({ voltage: 10, power: 0 });
    const negPI = solveOhmsLawDeterministic({ power: -4, current: 2 });
    const okPR = solveOhmsLawDeterministic({ power: 4, resistance: 100 });
    const passed = !negPR.isValid && !zeroPV.isValid && !negPI.isValid &&
      okPR.isValid && Math.abs(okPR.numericOutputs.voltage - 20) < 1e-9;
    return {
      passed,
      message: `P=-4/R=100 valid=${negPR.isValid}; V=10/P=0 valid=${zeroPV.isValid}; P=-4/I=2 valid=${negPI.isValid}; P=4/R=100 V=${okPR.numericOutputs.voltage}`,
      expected: 'invalid, invalid, invalid, V=20 valid',
      actual: `${negPR.isValid}, ${zeroPV.isValid}, ${negPI.isValid}, V=${okPR.numericOutputs.voltage}`
    };
  });

  test('fa033-expression-div-zero', 'FA-033: Parenthesised expression division-by-zero guard', 'Fix Group 7', () => {
    const paren = evaluateEngineeringExpressionDeterministic('(12V - 2V) / 0A');
    const binary = evaluateEngineeringExpressionDeterministic('12V / 0A');
    const valid = evaluateEngineeringExpressionDeterministic('(12V - 2V) / 20mA');
    const passed = !paren.isValid && !binary.isValid && valid.isValid && Math.abs(valid.numericOutputs.result - 500) < 1e-6;
    return {
      passed,
      message: `paren div0 valid=${paren.isValid} (${paren.errorMessage || ''}); binary valid=${binary.isValid}; valid expr=${valid.outputs['Result']}`,
      expected: 'invalid, invalid, 500 Ω',
      actual: `${paren.isValid}, ${binary.isValid}, ${valid.outputs['Result']}`
    };
  });

  test('fa034-divider-vin-zero-sag', 'FA-034: Divider loading sag at Vin = 0 is 0%, not NaN', 'Fix Group 7', () => {
    const res = solveVoltageDividerDeterministic({ vIn: 0, r1: 1000, r2: 1000, rLoad: 1000 });
    const passed = res.isValid && res.numericOutputs.loadedSagPercent === 0 && res.outputs['Loading Sag'] === '0.00 %';
    return {
      passed,
      message: `Vin=0 sag = ${res.outputs['Loading Sag']}`,
      expected: '0.00 %',
      actual: res.outputs['Loading Sag']
    };
  });

  test('fa035-opamp-saturation-consistency', 'FA-035 / C3-31(a) / K-CALC-002: Inverting op-amp saturation telemetry is the EXACT KCL solution (V- = 0.5636 V)', 'Fix Group 7', () => {
    // K-CALC-002 CORRECTION (C3, 2026-11-18), recorded openly: this
    // test previously enshrined the solver's APPROXIMATE saturation
    // model — it asserted V- = 0.62 V, I_Feedback = -1.38 mA and
    // powerBalanced = false, locking in values ~10% / ~4% off the
    // exact KCL solution (D-CALC-004). Exact KCL at the inverting
    // node for this case (Vin = 2 V, Rin = 1 kΩ, Rf = 10 kΩ,
    // Vout clipped at -13.8 V): V- = (Vin/Rin + Vout/Rf) /
    // (1/Rin + 1/Rf) = 6.2/11 = 0.5636 V; I_Rin = (2 - 0.5636)/1k =
    // 1.4364 mA; I_Feedback = -1.4364 mA. With exact telemetry the
    // Rf-power residual is ~0, so powerBalanced is now true.
    const sat = solveInvertingOpAmp({ vin: 2, rIn: 1000, rFeedback: 10000, vSupplyPos: 15, vSupplyNeg: -15 });
    const iFb = sat.branchCurrents['I_Feedback'];
    const iIn = sat.branchCurrents['I_In'];
    const pRf = sat.powerDissipation['P_Rf'];
    const vInv = sat.nodeVoltages['V_INV_INPUT'];
    const expectedVInv = 6.2 / 11; // 0.563636... V
    const expectedI = (2 - expectedVInv) / 1000; // 1.436363... mA in A
    const lin = solveInvertingOpAmp({ vin: 1, rIn: 10000, rFeedback: 50000, vSupplyPos: 15, vSupplyNeg: -15 });
    const passed =
      Math.abs(iFb - (-expectedI)) < 1e-12 &&
      Math.abs(iIn - expectedI) < 1e-12 &&
      Math.abs(pRf - iFb * iFb * 10000) < 1e-12 &&
      Math.abs(vInv - expectedVInv) < 1e-9 &&
      Math.abs(vInv - 0.5636) < 5e-5 &&
      sat.validation.powerBalanced === true && sat.validation.powerError <= 1e-12 &&
      lin.nodeVoltages['V_OUT'] === -5 && lin.nodeVoltages['V_INV_INPUT'] === 0 &&
      lin.validation.powerBalanced === true && lin.validation.powerError === 0;
    return {
      passed,
      message: `Sat (exact KCL): I_Fb=${(iFb * 1000).toFixed(4)} mA, I_In=${(iIn * 1000).toFixed(4)} mA, P_Rf=${(pRf * 1000).toFixed(2)} mW, V-=${vInv.toFixed(4)} V, balanced=${sat.validation.powerBalanced}; Linear unchanged Vout=${lin.nodeVoltages['V_OUT']} V`,
      expected: 'I_Fb=-1.4364 mA, I_In=+1.4364 mA, V-=0.5636 V, balanced=true (exact KCL; K-CALC-002 correction of the former 0.62 V / -1.38 mA / balanced=false expectations)',
      actual: `I_Fb=${iFb}, I_In=${iIn}, P_Rf=${pRf}, V-=${vInv}, balanced=${sat.validation.powerBalanced}`
    };
  });

  test('fa036-basic-ohms-knowns', "FA-036: Basic Ohm's-law solver known-count & consistency handling", 'Fix Group 7', () => {
    let singleError = '';
    try { solveOhmsLaw({ voltage: 10 }); } catch (e: any) { singleError = e?.message || String(e); }
    const inconsistent = solveOhmsLaw({ voltage: 10, current: 1, resistance: 999 });
    const consistent = solveOhmsLaw({ voltage: 10, current: 2, resistance: 5 });
    const passed =
      singleError.includes('INSUFFICIENT_INPUTS') &&
      inconsistent.validation.powerBalanced === false &&
      inconsistent.statusNotes.some(n => n.includes('Inconsistent inputs')) &&
      consistent.validation.powerBalanced === true;
    return {
      passed,
      message: `single-known error="${singleError}"; inconsistent balanced=${inconsistent.validation.powerBalanced}; consistent balanced=${consistent.validation.powerBalanced}`,
      expected: 'INSUFFICIENT_INPUTS; false; true',
      actual: `${singleError}; ${inconsistent.validation.powerBalanced}; ${consistent.validation.powerBalanced}`
    };
  });

  test('fa037-10k-dimension-priority', "FA-037: '10K' honours the requested dimension", 'Fix Group 7', () => {
    const resDim = parseQuantityString('10K', 'RESISTANCE');
    const noDim = parseQuantityString('10K');
    const temp = parseQuantityString('10K', 'TEMPERATURE');
    const lower = parseQuantityString('10k');
    const viaEng = parseEngineeringValue('10K', 'RESISTANCE');
    const passed =
      resDim.valueSI === 10000 && resDim.dimension === 'RESISTANCE' &&
      noDim.valueSI === 10000 &&
      temp.valueSI === 10 && temp.dimension === 'TEMPERATURE' &&
      lower.valueSI === 10000 &&
      viaEng.valueSI === 10000;
    return {
      passed,
      message: `10K(RES)=${resDim.valueSI} ${resDim.dimension}; 10K=${noDim.valueSI}; 10K(TEMP)=${temp.valueSI} ${temp.dimension}; 10k=${lower.valueSI}`,
      expected: '10000 RESISTANCE; 10000; 10 TEMPERATURE; 10000',
      actual: `${resDim.valueSI} ${resDim.dimension}; ${noDim.valueSI}; ${temp.valueSI} ${temp.dimension}; ${lower.valueSI}`
    };
  });

  test('fa061-formatter-999', 'FA-061: Engineering formatters keep 999 in the lower decade', 'Fix Group 7', () => {
    const cases: [string, string][] = [
      [formatEngineering(999, 'V'), '999 V'],
      [formatEngineering(1000, 'V'), '1 kV'],
      [formatEngineering(0.000999, 'V'), '999 µV'],
      [formatEngineering(999000, 'V'), '999 kV'],
      [formatEngineering(0.999, 'V'), '999 mV'],
      [formatEngineeringSI(999, 'V'), '999 V'],
      [formatEngineeringSI(1000, 'V'), '1 kV'],
      [formatEngineeringSI(0.000999, 'V'), '999 µV']
    ];
    const failed = cases.filter(([a, e]) => a !== e);
    return {
      passed: failed.length === 0,
      message: cases.map(([a]) => a).join(' | '),
      expected: cases.map(([, e]) => e).join(' | '),
      actual: cases.map(([a]) => a).join(' | ')
    };
  });

  test('fa062-adc-fractional-bits', 'FA-062: ADC calculator rejects fractional bit counts', 'Fix Group 7', () => {
    const frac = calcADCResolutionLSB({ name: 'Vref', value: 3.3, unit: 'V' }, { name: 'N', value: 10.6, unit: 'bits' });
    const int = calcADCResolutionLSB({ name: 'Vref', value: 3.3, unit: 'V' }, { name: 'N', value: 10, unit: 'bits' });
    const passed = frac.success === false && !!frac.error && frac.error.includes('whole number') &&
      int.success === true && Math.abs((int.record?.result || 0) - 3.3 / 1024) < 1e-12;
    return {
      passed,
      message: `N=10.6 success=${frac.success} (${frac.error || ''}); N=10 result=${int.record?.engineeringResult}`,
      expected: 'error (whole number); 3.223 mV',
      actual: `${frac.success}; ${int.record?.engineeringResult}`
    };
  });

  test('fa063-capacitor-invalid-entry', 'FA-063: Capacitor series/parallel reject invalid entries by name', 'Fix Group 7', () => {
    const series = calculateSeriesCapacitors({ capacitancesUf: [10, -5, 10], totalVoltageV: 10 });
    const parallel = calculateParallelCapacitors({ capacitancesUf: [10, -5, 10], appliedVoltageV: 10 });
    const okSeries = calculateSeriesCapacitors({ capacitancesUf: [10, 10], totalVoltageV: 10 });
    const passed = series.valid === false && !!series.error && series.error.includes('Entry 2') &&
      parallel.valid === false && !!parallel.error && parallel.error.includes('Entry 2') &&
      okSeries.valid === true && okSeries.equivalentCapacitanceUf === 5;
    return {
      passed,
      message: `series: ${series.error || 'valid'}; parallel: ${parallel.error || 'valid'}; [10,10] Ceq=${okSeries.equivalentCapacitanceUf} µF`,
      expected: 'Entry 2 errors; Ceq 5 µF',
      actual: `${series.error}; ${parallel.error}; ${okSeries.equivalentCapacitanceUf}`
    };
  });

  test('fa064-colorcode-undefined-bands', 'FA-064: Colour-code decoder returns an error result for missing bands', 'Fix Group 7', () => {
    const res = decodeResistorColorCode({ bandCount: 4, bands: undefined as any });
    const ok = decodeResistorColorCode({ bandCount: 4, bands: ['brown', 'black', 'red', 'gold'] as any });
    const passed = res.valid === false && !!res.errorMessage && ok.valid === true && ok.data?.nominalOhms === 1000;
    return {
      passed,
      message: `undefined bands → valid=${res.valid} (${res.errorMessage || ''}); brown-black-red-gold → ${ok.data?.nominalOhms} Ω`,
      expected: 'valid=false with errorMessage; 1000 Ω',
      actual: `${res.valid} (${res.errorMessage}); ${ok.data?.nominalOhms}`
    };
  });

  test('fa067-unit-labels', 'FA-067: Unit labelling (0 Ω, battery J primary, µ parser, µs output unit)', 'Fix Group 7', () => {
    const zeroOhm = formatEngineering(0, 'ohm');
    const tenOhm = formatEngineering(10, 'ohm');
    const bat = calcBatteryEnergy({ name: 'Vnom', value: 3.7, unit: 'V' }, { name: 'Q', value: 2, unit: 'Ah' });
    const muSec = normalize(1, 'µs');
    const rlUnit = FORMULA_REGISTRY['rl_time_constant']?.defaultOutputUnit;
    const passed =
      zeroOhm === '0 Ω' && tenOhm === '10 Ω' &&
      bat.record?.resultUnit === 'J' &&
      (bat.record?.trace[2]?.intermediateResult || '').startsWith('26640 J') &&
      muSec === 1e-6 && rlUnit === 'µs';
    return {
      passed,
      message: `0 ohm → "${zeroOhm}"; battery unit=${bat.record?.resultUnit}, trace="${bat.record?.trace[2]?.intermediateResult}"; normalize(1,'µs')=${muSec}; rl defaultOutputUnit=${rlUnit}`,
      expected: '"0 Ω"; J primary; 1e-6; µs',
      actual: `${zeroOhm}; ${bat.record?.resultUnit}; ${muSec}; ${rlUnit}`
    };
  });

  // ----------------------------------------------------
  // 25. CORRECTION C2-21 REGRESSIONS (D-CALC-001, D-CALC-002, D-CALC-003)
  // ----------------------------------------------------
  test('c221-noninverting-saturation-vminus', 'C2-21 / D-CALC-001: Non-inverting op-amp V- from divider in saturation (2.16 V)', 'Correction C2-21', () => {
    // Audit case: Vin = 3 V, Rg = 10 kΩ, Rf = 40 kΩ, rails ±12 V.
    // Gain = 5 → theoretical Vout = 15 V, clamped at 12 − 1.2 = 10.8 V;
    // V- = Vout · Rg/(Rg + Rf) = 10.8 · 10k/50k = 2.16 V (was 3.0 V = Vin).
    const sat = solveNonInvertingOpAmp({ vin: 3, rGround: 10000, rFeedback: 40000, vSupplyPos: 12, vSupplyNeg: -12 });
    const lin = solveNonInvertingOpAmp({ vin: 1, rGround: 10000, rFeedback: 40000, vSupplyPos: 12, vSupplyNeg: -12 });
    const vMinusSat = sat.nodeVoltages['V_INV_INPUT'];
    const passed =
      Math.abs(sat.nodeVoltages['V_OUT'] - 10.8) < 1e-9 &&
      Math.abs(vMinusSat - 2.16) < 1e-9 &&
      lin.nodeVoltages['V_INV_INPUT'] === 1 && lin.nodeVoltages['V_OUT'] === 5;
    return {
      passed,
      message: `Saturated: Vout = ${sat.nodeVoltages['V_OUT']} V, V- = ${vMinusSat} V; Linear unchanged: V- = Vin = ${lin.nodeVoltages['V_INV_INPUT']} V, Vout = ${lin.nodeVoltages['V_OUT']} V`,
      expected: 'V- = 2.16 V in saturation; V- = Vin in linear region',
      actual: `V- = ${vMinusSat} V (sat), ${lin.nodeVoltages['V_INV_INPUT']} V (linear)`
    };
  });

  test('c221-mosfet-near-threshold-saturation', 'C2-21 / D-CALC-002: MOSFET near threshold uses square-law saturation (≈0.010 A)', 'Correction C2-21', () => {
    // Audit case: kn = 1 A/V², Vgs − Vth = 0.1 V (Vgs = 2.6 V, Vth = 2.5 V)
    // on the preset load → ID = kn·(0.1)² = 0.010 A in SATURATION
    // (was the full Rds(on)-class 1.194 A, "fully ENHANCED ON").
    const near = solveMOSFETSwitch({ vdd: 12, vgs: 2.6, rLoad: 10, vTh: 2.5, rdsOn: 0.05, knTransconductance: 1.0 });
    const nearId = near.branchCurrents['I_Drain'];
    const nearMode = near.metrics?.find((m: any) => m.id === 'mode')?.formatted;
    // Fully enhanced preset behaviour is preserved: Vgs = 5 V ≥ 4.5 V
    // full-enhancement gate drive keeps the Rds(on) result 1.194 A.
    const full = solveMOSFETSwitch({ vdd: 12, vgs: 5.0, rLoad: 10, vTh: 2.5, rdsOn: 0.05 });
    const fullId = full.branchCurrents['I_Drain'];
    const cutoff = solveMOSFETSwitch({ vdd: 12, vgs: 2.0, rLoad: 10, vTh: 2.5, rdsOn: 0.05 });
    const passed =
      Math.abs(nearId - 0.010) < 1e-9 && nearMode === 'SATURATION' &&
      !near.statusNotes.some((n: string) => n.includes('fully ENHANCED ON')) &&
      Math.abs(fullId - 12 / 10.05) < 1e-9 &&
      full.statusNotes.some((n: string) => n.includes('fully ENHANCED ON')) &&
      cutoff.branchCurrents['I_Drain'] === 0;
    return {
      passed,
      message: `Near-threshold: ID = ${nearId} A (${nearMode}); Fully enhanced: ID = ${fullId.toFixed(4)} A; Cutoff: ID = ${cutoff.branchCurrents['I_Drain']} A`,
      expected: 'ID ≈ 0.010 A SATURATION; 1.194 A fully enhanced; 0 A cutoff',
      actual: `ID = ${nearId} A (${nearMode}); ${fullId} A; ${cutoff.branchCurrents['I_Drain']} A`
    };
  });

  test('c221-expression-dimension-mismatch', "C2-21 / D-CALC-003: Expression evaluator rejects '12V + 20mA' across dimensions", 'Correction C2-21', () => {
    const bad = evaluateEngineeringExpressionDeterministic('12V + 20mA');
    const badSpaced = evaluateEngineeringExpressionDeterministic('12 V + 20 mA');
    const badSub = evaluateEngineeringExpressionDeterministic('12V - 20mA');
    // Documented formats must keep working.
    const divR = evaluateEngineeringExpressionDeterministic('(12V - 2V) / 20mA');
    const divI = evaluateEngineeringExpressionDeterministic('12V / 1k');
    const mulP = evaluateEngineeringExpressionDeterministic('5V * 20mA');
    const addOk = evaluateEngineeringExpressionDeterministic('12V + 500mV');
    const passed =
      !bad.isValid && !!bad.errorMessage && bad.errorMessage.includes('Dimension mismatch') &&
      !badSpaced.isValid && !!badSpaced.errorMessage && badSpaced.errorMessage.includes('Dimension mismatch') &&
      !badSub.isValid &&
      divR.isValid && Math.abs(divR.numericOutputs.result - 500) < 1e-6 &&
      divI.isValid && Math.abs(divI.numericOutputs.result - 0.012) < 1e-9 &&
      mulP.isValid && Math.abs(mulP.numericOutputs.result - 0.1) < 1e-9 &&
      addOk.isValid && Math.abs(addOk.numericOutputs.result - 12.5) < 1e-9;
    return {
      passed,
      message: `'12V + 20mA' valid=${bad.isValid} (${bad.errorMessage || ''}); '(12V - 2V) / 20mA' = ${divR.outputs['Result']}; '12V / 1k' = ${divI.outputs['Result']}; '5V * 20mA' = ${mulP.outputs['Result']}`,
      expected: 'dimension-mismatch error; 500 Ω; 12 mA; 100 mW preserved',
      actual: `${bad.isValid} (${bad.errorMessage}); ${divR.outputs['Result']}; ${divI.outputs['Result']}; ${mulP.outputs['Result']}`
    };
  });

  // ----------------------------------------------------
  // 26. CORRECTION C3-31 REGRESSIONS (Workbench/Calculator MEDIUM code group)
  // ----------------------------------------------------
  test('c331b-computed-power-residuals', 'C3-31(b) / D-CALC-005: Power validation is a computed residual in AC / non-inverting / transient / filter / Thévenin solvers', 'Correction C3-31', () => {
    // AC: source real power (172.8 W for the phasor-triangle case)
    // must be reported as generated — the former literal reported
    // apparent S (288 VA) as "generated" with error 0.
    const l = 40 / (2 * Math.PI * 60);
    const ac = solveACImpedance({ frequency: 60, vRms: 120, r: 30, l, topology: 'SERIES' });
    const ni = solveNonInvertingOpAmp({ vin: 1, rGround: 10000, rFeedback: 40000, vSupplyPos: 12, vSupplyNeg: -12 });
    const rc = solveRCTransient({ r: 1000, c: 100e-6, vInitial: 2, vFinal: 10 });
    const filt = solveRCFilter({ r: 1591.55, c: 100e-9, filterType: 'LOW_PASS', signalFrequency: 1000, vinAmplitude: 1.0 });
    const th = solveTheveninNorton({ vTh: 12, rTh: 4, rLoad: 4 });
    const passed =
      Math.abs(ac.validation.powerGenerated - 172.8) < 0.5 && ac.validation.powerError < 1e-6 && ac.validation.powerBalanced === true &&
      ni.validation.powerGenerated > 0 && Math.abs(ni.validation.powerGenerated - 0.0005) < 1e-12 && ni.validation.powerError <= 1e-9 && ni.validation.powerBalanced === true &&
      rc.validation.powerBalanced === true && rc.validation.powerError <= 1e-9 &&
      filt.validation.powerGenerated > 0 && filt.validation.powerError <= 1e-9 && filt.validation.powerBalanced === true &&
      th.validation.powerError <= 1e-9 && th.validation.powerBalanced === true;
    return {
      passed,
      message: `AC gen=${ac.validation.powerGenerated.toFixed(2)} W err=${ac.validation.powerError.toExponential(2)}; NI gen=${ni.validation.powerGenerated} err=${ni.validation.powerError.toExponential(2)}; RC err=${rc.validation.powerError.toExponential(2)}; Filter gen=${filt.validation.powerGenerated.toExponential(3)} err=${filt.validation.powerError.toExponential(2)}; Thévenin err=${th.validation.powerError.toExponential(2)}`,
      expected: 'AC generated = 172.8 W (real, not 288 VA) with computed ~0 error; all solvers balanced from computed residuals',
      actual: `AC gen=${ac.validation.powerGenerated}, err=${ac.validation.powerError}; NI gen=${ni.validation.powerGenerated}; Filter gen=${filt.validation.powerGenerated}`
    };
  });

  test('c331c-unit-parser-femto', "C3-31(c) / D-CALC-009: Unit parser accepts femto ('100fF' = 1e-13 F) while 'F' remains farad", 'Correction C3-31', () => {
    const femto = parseQuantityString('100fF');
    const femtoEng = parseEngineeringValue('100fF', 'CAPACITANCE');
    const farad = parseQuantityString('100F');
    const pico = parseQuantityString('100pF');
    const passed =
      Math.abs(femto.valueSI - 1e-13) < 1e-25 && femto.dimension === 'CAPACITANCE' &&
      Math.abs(femtoEng.valueSI - 1e-13) < 1e-25 &&
      farad.valueSI === 100 && farad.dimension === 'CAPACITANCE' &&
      Math.abs(pico.valueSI - 1e-10) < 1e-22;
    return {
      passed,
      message: `'100fF' = ${femto.valueSI} F (${femto.dimension}); via parseEngineeringValue = ${femtoEng.valueSI} F; '100F' = ${farad.valueSI} F; '100pF' = ${pico.valueSI} F`,
      expected: '1e-13 F CAPACITANCE; 1e-13 F; 100 F; 1e-10 F',
      actual: `${femto.valueSI} ${femto.dimension}; ${femtoEng.valueSI}; ${farad.valueSI}; ${pico.valueSI}`
    };
  });

  test('c331d-calculator-opamp-saturation', 'C3-31(d) / D-CALC-012: Calculator inverting op-amp saturates at the rails with a warning (never −500 V exact)', 'Correction C3-31', () => {
    // Audit case: Vin = 5 V, Rin = 1 kΩ, Rf = 100 kΩ → ideal −500 V.
    // Default rails ±15 V (Workbench-aligned) → saturated at −13.8 V.
    const satDefault = calcOpAmpInverting({ name: 'Vin', value: 5, unit: 'V' }, { name: 'Rin', value: 1, unit: 'kOhm' }, { name: 'Rf', value: 100, unit: 'kOhm' });
    const satExplicit = calcOpAmpInverting(
      { name: 'Vin', value: 1, unit: 'V' }, { name: 'Rin', value: 1, unit: 'kOhm' }, { name: 'Rf', value: 10, unit: 'kOhm' }, 4,
      { vSupplyPos: { name: 'VsupPos', value: 5, unit: 'V' }, vSupplyNeg: { name: 'VsupNeg', value: 5, unit: 'V' } }
    );
    const lin = calcOpAmpInverting({ name: 'Vin', value: 0.5, unit: 'V' }, { name: 'Rin', value: 1, unit: 'kOhm' }, { name: 'Rf', value: 10, unit: 'kOhm' });
    const passed =
      satDefault.success === true && Math.abs((satDefault.record?.result || 0) - (-13.8)) < 1e-9 &&
      satDefault.record?.status !== 'COMPUTED_EXACT' &&
      (satDefault.record?.limitations || []).some(s => s.includes('SATURATED')) &&
      satExplicit.success === true && Math.abs((satExplicit.record?.result || 0) - (-3.8)) < 1e-9 &&
      (satExplicit.record?.limitations || []).some(s => s.includes('SATURATED')) &&
      lin.success === true && lin.record?.result === -5 && lin.record?.status === 'COMPUTED_EXACT';
    return {
      passed,
      message: `Default rails: result=${satDefault.record?.result} V status=${satDefault.record?.status}; Explicit ±5 V rails: result=${satExplicit.record?.result} V; Linear: result=${lin.record?.result} V status=${lin.record?.status}`,
      expected: '−13.8 V saturated (not −500 V exact); −3.8 V saturated at ±5 V rails; −5 V exact in linear region',
      actual: `${satDefault.record?.result} ${satDefault.record?.status}; ${satExplicit.record?.result}; ${lin.record?.result} ${lin.record?.status}`
    };
  });

  test('c331e-mna-unsupported-warning', 'C3-31(e) / D-CALC-015: MNA reports unsupported component types in a warning instead of silently ignoring them', 'Correction C3-31', () => {
    const res = solveCircuitMNA({
      groundNode: 'GND',
      components: [
        { id: 'vs', name: 'Vs', type: 'VOLTAGE_SOURCE' as const, value: 10, unit: 'V', nodeA: 'TOP', nodeB: 'GND' },
        { id: 'r1', name: 'R1', type: 'RESISTOR' as const, value: 1000, unit: 'Ω', nodeA: 'TOP', nodeB: 'GND' },
        { id: 'c1', name: 'C1', type: 'CAPACITOR' as const, value: 1e-6, unit: 'F', nodeA: 'TOP', nodeB: 'GND' }
      ]
    });
    const passed =
      res.nodeVoltages['TOP'] === 10 &&
      res.safetyNotices.some(n => n.hazard === 'UNSUPPORTED_COMPONENT_TYPE' && n.message.includes('C1') && n.message.includes('CAPACITOR')) &&
      res.statusNotes.some(n => n.includes('Unsupported Components'));
    return {
      passed,
      message: `V_TOP = ${res.nodeVoltages['TOP']} V; warnings: ${res.safetyNotices.map(n => n.hazard).join(', ') || 'none'}`,
      expected: 'Solution unchanged (10 V) with UNSUPPORTED_COMPONENT_TYPE warning listing C1 (CAPACITOR)',
      actual: `${res.nodeVoltages['TOP']} V; ${res.safetyNotices.map(n => n.hazard).join(', ')}`
    };
  });

  test('c331f-preset-netlists-valid', 'C3-31(f) / E-CALC-001/002/003: Preset parameters are PARAMETER records, netlists valid, solver results unchanged', 'Correction C3-31', () => {
    const acPreset = CIRCUIT_PRESETS.find(p => p.id === 'ac-impedance-phasor')!;
    const bjtPreset = CIRCUIT_PRESETS.find(p => p.id === 'bjt-transistor-switch')!;
    const mosPreset = CIRCUIT_PRESETS.find(p => p.id === 'mosfet-dc-switch')!;
    const noParallelSources = (preset: typeof acPreset) => {
      const srcs = preset.components.filter(c => c.type === 'VOLTAGE_SOURCE' || c.type === 'AC_VOLTAGE_SOURCE');
      for (let i = 0; i < srcs.length; i++) for (let j = i + 1; j < srcs.length; j++) {
        const a = srcs[i], b = srcs[j];
        if ((a.nodeA === b.nodeA && a.nodeB === b.nodeB) || (a.nodeA === b.nodeB && a.nodeB === b.nodeA)) return false;
      }
      return true;
    };
    const acFreq = acPreset.components.find(c => c.id === 'freq');
    const beta = bjtPreset.components.find(c => c.id === 'beta');
    const vgs = mosPreset.components.find(c => c.id === 'vgs');
    const vth = mosPreset.components.find(c => c.id === 'vth');
    // Solver results at defaults unchanged (audit Section H values).
    const acRes = acPreset.solveCircuit(Object.fromEntries(acPreset.components.map(c => [c.id, c.value])));
    const acZ = acRes.metrics?.find((m: any) => m.id === 'ztotal')?.value || 0;
    const mosRes = mosPreset.solveCircuit(Object.fromEntries(mosPreset.components.map(c => [c.id, c.value])));
    const mosId = mosRes.branchCurrents['I_Drain'];
    const passed =
      acFreq?.type === 'PARAMETER' && beta?.type === 'PARAMETER' && vgs?.type === 'PARAMETER' && vth?.type === 'PARAMETER' &&
      noParallelSources(acPreset) && noParallelSources(bjtPreset) && noParallelSources(mosPreset) &&
      Math.abs(acZ - 107.29) < 0.5 && Math.abs(mosId - 12 / 10.05) < 1e-9;
    return {
      passed,
      message: `freq type=${acFreq?.type}, β type=${beta?.type}, Vgs type=${vgs?.type}, Vth type=${vth?.type}; AC |Z| = ${acZ.toFixed(2)} Ω; MOSFET ID = ${mosId.toFixed(4)} A`,
      expected: 'All PARAMETER; no parallel voltage sources; |Z| ≈ 107.29 Ω and ID ≈ 1.194 A unchanged',
      actual: `${acFreq?.type}/${beta?.type}/${vgs?.type}/${vth?.type}; |Z|=${acZ}; ID=${mosId}`
    };
  });

  test('c331g-ac-high-voltage-notice', 'C3-31(g) / M-CALC-001: AC solver raises the >50 V RMS safety notice (Ohm\'s-law pattern)', 'Correction C3-31', () => {
    const hv = solveACImpedance({ frequency: 60, vRms: 120, r: 50, l: 0.1, c: 20e-6, topology: 'SERIES' });
    const lv = solveACImpedance({ frequency: 60, vRms: 12, r: 50, l: 0.1, c: 20e-6, topology: 'SERIES' });
    const passed =
      hv.safetyNotices.some(n => n.hazard === 'HIGH_VOLTAGE_HAZARD') &&
      !lv.safetyNotices.some(n => n.hazard === 'HIGH_VOLTAGE_HAZARD');
    return {
      passed,
      message: `120 V RMS notices: ${hv.safetyNotices.map(n => n.hazard).join(', ') || 'none'}; 12 V RMS notices: ${lv.safetyNotices.length}`,
      expected: 'HIGH_VOLTAGE_HAZARD at 120 V RMS; none at 12 V RMS',
      actual: `${hv.safetyNotices.map(n => n.hazard).join(', ')}; ${lv.safetyNotices.length}`
    };
  });

  test('c331h-diode-dissipation-warning', 'C3-31(h) / M-CALC-002: Diode solver warns on destructive dissipation (≈2.4 kW regression case)', 'Correction C3-31', () => {
    const extreme = solveDiodeCircuit({ vSupply: 50, rLimit: 1, modelType: 'SHOCKLEY', isSaturationCurrent: 1e-14, idealityFactor: 1.0, temperatureC: 27 });
    const led = solveDiodeCircuit({ vSupply: 5.0, rLimit: 220, modelType: 'CONSTANT_VF', vfAssumed: 2.0 });
    const passed =
      extreme.safetyNotices.some(n => n.hazard === 'EXCESSIVE_DIODE_POWER_DISSIPATION') &&
      extreme.safetyNotices.some(n => n.hazard === 'EXCESSIVE_RESISTOR_POWER_DISSIPATION') &&
      !led.safetyNotices.some(n => n.hazard.includes('POWER_DISSIPATION'));
    return {
      passed,
      message: `50 V/1 Ω notices: ${extreme.safetyNotices.map(n => n.hazard).join(', ') || 'none'} (P_R = ${(extreme.powerDissipation['P_Resistor'] / 1000).toFixed(2)} kW, P_D = ${extreme.powerDissipation['P_Diode'].toFixed(1)} W); LED preset notices: ${led.safetyNotices.length}`,
      expected: 'Both dissipation warnings fire on the ≈2.4 kW case; none on the LED preset',
      actual: `${extreme.safetyNotices.map(n => n.hazard).join(', ')}; LED=${led.safetyNotices.length}`
    };
  });

  test('c331i-rc-discharge-energy-warning', 'C3-31(i) / M-CALC-003: RC stored-energy warning uses max(initial, final) — the 50 J discharge case warns', 'Correction C3-31', () => {
    const discharge = solveRCTransient({ r: 10, c: 1, vInitial: 10, vFinal: 0 });
    const small = solveRCTransient({ r: 10000, c: 100e-6, vFinal: 5 });
    const passed =
      discharge.safetyNotices.some(n => n.hazard === 'HIGH_STORED_ENERGY_HAZARD' && n.message.includes('50.00')) &&
      !small.safetyNotices.some(n => n.hazard === 'HIGH_STORED_ENERGY_HAZARD');
    return {
      passed,
      message: `Discharge 10 V/1 F notices: ${discharge.safetyNotices.map(n => n.hazard).join(', ') || 'none'}; small preset notices: ${small.safetyNotices.length}`,
      expected: 'HIGH_STORED_ENERGY_HAZARD (50 J initial) on discharge; none on the 1.25 mJ preset',
      actual: `${discharge.safetyNotices.map(n => n.hazard).join(', ')}; ${small.safetyNotices.length}`
    };
  });

  test('c331-ac-element-phasors', 'I-CALC-001: AC solver returns per-element phasors (series voltages / parallel branch currents)', 'Correction C3-31', () => {
    // Series known circuit: 120 V RMS, R = 30 Ω, XL = 40 Ω at 60 Hz.
    // I = 2.4 ∠-53.13° A; V_R = 72 ∠-53.13° V; V_L = 96 ∠+36.87° V;
    // V_R + V_L = 120 ∠0° V (KVL in phasor form).
    const l = 40 / (2 * Math.PI * 60);
    const series = solveACImpedance({ frequency: 60, vRms: 120, r: 30, l, topology: 'SERIES' });
    const sR = series.elementPhasors?.find(e => e.element === 'R');
    const sL = series.elementPhasors?.find(e => e.element === 'L');
    const kvlReal = (sR?.voltageReal || 0) + (sL?.voltageReal || 0);
    const kvlImag = (sR?.voltageImag || 0) + (sL?.voltageImag || 0);
    // Parallel known circuit: 100 V RMS across R = 100 Ω and
    // XC = 100 Ω (C = 1/(2π·60·100) F): I_R = 1 ∠0° A, I_C = 1 ∠+90° A.
    const cPar = 1 / (2 * Math.PI * 60 * 100);
    const parallel = solveACImpedance({ frequency: 60, vRms: 100, r: 100, c: cPar, topology: 'PARALLEL' });
    const pR = parallel.elementPhasors?.find(e => e.element === 'R');
    const pC = parallel.elementPhasors?.find(e => e.element === 'C');
    const passed =
      !!sR && !!sL &&
      Math.abs(sR.voltageMagnitude - 72) < 0.01 && Math.abs(sR.voltagePhaseDeg - (-53.13)) < 0.01 &&
      Math.abs(sL.voltageMagnitude - 96) < 0.01 && Math.abs(sL.voltagePhaseDeg - 36.87) < 0.01 &&
      Math.abs(sR.currentMagnitude - 2.4) < 0.001 && Math.abs(sL.currentMagnitude - 2.4) < 0.001 &&
      Math.abs(kvlReal - 120) < 0.01 && Math.abs(kvlImag) < 0.01 &&
      !!pR && !!pC &&
      Math.abs(pR.currentMagnitude - 1) < 0.001 && Math.abs(pR.currentPhaseDeg) < 0.01 &&
      Math.abs(pC.currentMagnitude - 1) < 0.001 && Math.abs(pC.currentPhaseDeg - 90) < 0.01 &&
      Math.abs(pC.voltageMagnitude - 100) < 0.01;
    return {
      passed,
      message: `Series: V_R = ${sR?.voltageMagnitude.toFixed(2)} ∠${sR?.voltagePhaseDeg.toFixed(2)}°, V_L = ${sL?.voltageMagnitude.toFixed(2)} ∠${sL?.voltagePhaseDeg.toFixed(2)}°, KVL sum = ${kvlReal.toFixed(2)} + j${kvlImag.toFixed(2)}; Parallel: I_R = ${pR?.currentMagnitude.toFixed(3)} ∠${pR?.currentPhaseDeg.toFixed(2)}°, I_C = ${pC?.currentMagnitude.toFixed(3)} ∠${pC?.currentPhaseDeg.toFixed(2)}°`,
      expected: 'V_R = 72 ∠-53.13°, V_L = 96 ∠36.87°, sum = 120 V; I_R = 1 ∠0°, I_C = 1 ∠+90°',
      actual: `V_R=${sR?.voltageMagnitude}∠${sR?.voltagePhaseDeg}; V_L=${sL?.voltageMagnitude}∠${sL?.voltagePhaseDeg}; I_R=${pR?.currentMagnitude}∠${pR?.currentPhaseDeg}; I_C=${pC?.currentMagnitude}∠${pC?.currentPhaseDeg}`
    };
  });

  // ----------------------------------------------------
  // CORRECTION C4-08: Workbench/Calculator LOW cluster
  // ----------------------------------------------------
  test('c408-divider-negative-vin-sag', 'C4-08 / D-CALC-006: Divider loading sag is reported for negative Vin (33.33 %, not 0 %)', 'Correction C4-08', () => {
    const res = solveVoltageDivider({ vin: -10, r1: 1000, r2: 1000, rLoad: 1000 });
    const sag = res.metrics?.find(m => m.id === 'sag')?.value ?? NaN;
    const passed = Math.abs(sag - 100 / 3) < 0.01;
    return {
      passed,
      message: `Vin = −10 V, 1k/1k, RL = 1k: sag = ${sag.toFixed(2)} % (unloaded −5 V, loaded −3.333 V)`,
      expected: '33.33 %',
      actual: `${sag} %`
    };
  });

  test('c408-ohms-negative-resistance-rejected', 'C4-08 / D-CALC-007: Ohm\'s-law V&I branch rejects a negative resistance instead of presenting −4 Ω', 'Correction C4-08', () => {
    let errMsg = '';
    try { solveOhmsLaw({ voltage: -12, current: 3 }); } catch (e: any) { errMsg = e?.message || String(e); }
    const consistent = solveOhmsLaw({ voltage: -12, current: -3 });
    const rOk = consistent.metrics?.find(m => m.id === 'r')?.value ?? NaN;
    const passed = errMsg.includes('RESISTANCE_CANNOT_BE_NEGATIVE') && Math.abs(rOk - 4) < 1e-9;
    return {
      passed,
      message: `V = −12, I = 3 → "${errMsg}"; V = −12, I = −3 → R = ${rOk} Ω`,
      expected: 'RESISTANCE_CANNOT_BE_NEGATIVE thrown; consistent pair gives R = 4 Ω',
      actual: `${errMsg}; R=${rOk}`
    };
  });

  test('c408-deterministic-ohms-inconsistency-disclosed', 'C4-08 / D-CALC-008 + J-CALC-003: Deterministic Ohm\'s law discloses an inconsistent extra input (V=10, R=5, P=999)', 'Correction C4-08', () => {
    const res = solveOhmsLawDeterministic({ voltage: 10, resistance: 5, power: 999 });
    const disclosed = res.warnings.some(w => w.includes('Inconsistent inputs') && w.includes('Power'));
    const quiet = solveOhmsLawDeterministic({ voltage: 10, resistance: 5 });
    const passed = res.isValid && res.numericOutputs.power === 20 && disclosed && !quiet.warnings.some(w => w.includes('Inconsistent inputs'));
    return {
      passed,
      message: `V=10, R=5, P=999 → P = ${res.numericOutputs.power} W, warnings: ${res.warnings.filter(w => w.includes('Inconsistent')).length} inconsistency note(s)`,
      expected: 'P = 20 W with an inconsistency disclosure naming the supplied Power',
      actual: `P=${res.numericOutputs.power}; disclosed=${disclosed}`
    };
  });

  test('c408-diode-default-1n4148-model', 'C4-08 / G-CALC-001 + D-CALC-010: Shockley defaults are the LTspice 1N4148 pair (Is = 2.52 nA, n = 1.752), labelled TYPICAL with Is(T) disclosed', 'Correction C4-08', () => {
    const def = solveDiodeCircuit({ vSupply: 5.0, rLimit: 220, modelType: 'SHOCKLEY' });
    const vd = def.nodeVoltages['N_ANODE'];
    const explicit = solveDiodeCircuit({ vSupply: 5.0, rLimit: 220, modelType: 'SHOCKLEY', isSaturationCurrent: 1e-14, idealityFactor: 1.0 });
    const passed =
      def.modelType === 'TYPICAL' &&
      def.modelAssumptions.some(a => a.includes('2.52e-9') || a.includes('2.52')) &&
      def.modelAssumptions.some(a => a.includes('constant with temperature')) &&
      vd > 0.65 && vd < 0.80 &&
      Math.abs(explicit.nodeVoltages['N_ANODE'] - 0.7318) < 0.001;
    return {
      passed,
      message: `Default Shockley (5 V, 220 Ω): Vd = ${vd.toFixed(4)} V, modelType = ${def.modelType}; explicit Is = 1e-14 / n = 1 case unchanged at Vd = ${explicit.nodeVoltages['N_ANODE'].toFixed(4)} V`,
      expected: 'Default Vd ≈ 0.72 V (1N4148 pair), TYPICAL label, Is(T) simplification disclosed; explicit-parameter case still 0.7318 V',
      actual: `Vd=${vd}; modelType=${def.modelType}; explicitVd=${explicit.nodeVoltages['N_ANODE']}`
    };
  });

  test('c408-rlc-parallel-equation', 'C4-08 / D-CALC-011: RLC resonance prints the parallel Q formula for PARALLEL topology', 'Correction C4-08', () => {
    const par = solveRLCResonance({ r: 10, l: 1e-3, c: 100e-9, topology: 'PARALLEL' });
    const ser = solveRLCResonance({ r: 10, l: 1e-3, c: 100e-9, topology: 'SERIES' });
    const passed = par.primaryEquation!.includes('Q_{\\text{parallel}}') && !par.primaryEquation!.includes('Q_{\\text{series}}') && ser.primaryEquation!.includes('Q_{\\text{series}}');
    return {
      passed,
      message: `PARALLEL equation: ${par.primaryEquation}`,
      expected: 'Q_{parallel} = R√(C/L) for PARALLEL; Q_{series} retained for SERIES',
      actual: par.primaryEquation
    };
  });

  test('c408-calculator-approx-statuses', 'C4-08 / D-CALC-013: Idealised calculator results are COMPUTED_APPROX (LED constant-Vf, battery runtime, BJT IC = βIB)', 'Correction C4-08', () => {
    const led = calcLEDResistor({ name: 'Vs', value: 5, unit: 'V' }, { name: 'Vf', value: 2, unit: 'V' }, { name: 'If', value: 20, unit: 'mA' });
    const runtime = calcBatteryRuntime({ name: 'Q', value: 1000, unit: 'mAh' }, { name: 'I', value: 100, unit: 'mA' });
    const bjt = calcBJTCollectorCurrent({ name: 'beta', value: 100, unit: 'ratio' }, { name: 'Ib', value: 1, unit: 'mA' });
    const exact = calcBatteryEnergy({ name: 'Vnom', value: 3.7, unit: 'V' }, { name: 'Q', value: 1000, unit: 'mAh' });
    const passed =
      led.record?.status === 'COMPUTED_APPROX' && runtime.record?.status === 'COMPUTED_APPROX' &&
      bjt.record?.status === 'COMPUTED_APPROX' && exact.record?.status === 'COMPUTED_EXACT';
    return {
      passed,
      message: `LED = ${led.record?.status}, runtime = ${runtime.record?.status}, BJT = ${bjt.record?.status}, battery energy (identity) = ${exact.record?.status}`,
      expected: 'APPROX / APPROX / APPROX / EXACT',
      actual: `${led.record?.status}/${runtime.record?.status}/${bjt.record?.status}/${exact.record?.status}`
    };
  });

  test('c408-formatter-overflow-and-ratio', 'C4-08 / D-CALC-014: Formatters bump a rounding overflow to the next prefix (999.9 V → 1 kV) and never prefix a ratio', 'Correction C4-08', () => {
    const cases: [string, string][] = [
      [formatEngineeringSI(999.9, 'V'), '1 kV'],
      [formatEngineeringSI(999, 'V'), '999 V'],
      [formatEngineeringSI(1000, 'V'), '1 kV'],
      [formatEngineering(999950, 'V'), '1 MV'],
      [formatEngineering(1500, 'ratio'), '1500 ratio']
    ];
    const passed = cases.every(([a, e]) => a === e);
    return {
      passed,
      message: cases.map(([a, e]) => `${a} (want ${e})`).join('; '),
      expected: '1 kV / 999 V / 1 kV / 1 MV / 1500 ratio',
      actual: cases.map(([a]) => a).join(' / ')
    };
  });

  test('c408-filter-bode-span-and-label', 'C4-08 / D-CALC-016 + F-CALC-001/002: Bode span starts at 0.01·fc for fc < 100 Hz and the waveform is labelled steady-state', 'Correction C4-08', () => {
    const res = solveRCFilter({ r: 15915.5, c: 1e-6, filterType: 'LOW_PASS', signalFrequency: 10 });
    const firstF = res.bodeData?.[0]?.frequency ?? NaN;
    const labelled = res.statusNotes.some(n => n.includes('steady-state')) && res.modelAssumptions.some(a => a.includes('steady-state'));
    const passed = Math.abs(firstF - 0.1) < 0.011 && labelled;
    return {
      passed,
      message: `fc ≈ 10 Hz: Bode starts at ${firstF} Hz (0.01·fc = 0.1 Hz); steady-state label present = ${labelled}`,
      expected: 'First Bode point ≈ 0.1 Hz; steady-state label in notes and assumptions',
      actual: `firstF=${firstF}; labelled=${labelled}`
    };
  });

  test('c408-nearest-resistor-log-and-led-guidance', 'C4-08 / D-CALC-017: E24 nearest is by logarithmic distance (140 Ω → 150 Ω) and the LED solver gives round-up guidance', 'Correction C4-08', () => {
    const nearest = findNearestStandardResistor(140, 'E24');
    const led = solveLEDBallastResistorDeterministic({ vSupply: '5V', vForward: '2V', iForward: '22.22mA' });
    const guidance = led.warnings.some(w => w.includes('round UP') && w.includes('150'));
    const passed = nearest.standardValue === 150 && led.isValid && guidance;
    return {
      passed,
      message: `findNearest(140) = ${nearest.standardValue} Ω; LED exact ≈ ${led.numericOutputs.rExact?.toFixed(1)} Ω → E24 ${led.numericOutputs.rStandardE24} Ω, round-up guidance = ${guidance}`,
      expected: '150 Ω; guidance names the next E24 value up (150 Ω)',
      actual: `${nearest.standardValue}; guidance=${guidance}`
    };
  });

  test('c408-preset-parameters-and-discharge', 'C4-08 / E-CALC-004/005/006: Filter frequency and LED Vf are PARAMETER records; the RC preset can discharge via its initial-voltage control', 'Correction C4-08', () => {
    const lp = CIRCUIT_PRESETS.find(p => p.id === 'rc-lowpass-filter')!;
    const hp = CIRCUIT_PRESETS.find(p => p.id === 'rc-highpass-filter')!;
    const ledP = CIRCUIT_PRESETS.find(p => p.id === 'led-resistor-circuit')!;
    const rcP = CIRCUIT_PRESETS.find(p => p.id === 'rc-transient-curve')!;
    const lpFreq = lp.components.find(c => c.id === 'freq');
    const hpFreq = hp.components.find(c => c.id === 'freq');
    const vf = ledP.components.find(c => c.id === 'vf');
    const vInit = rcP.components.find(c => c.id === 'v_init');
    const discharge = rcP.solveCircuit({ v_step: 0, v_init: 10, r: 10000, c: 100e-6 });
    const v0 = discharge.metrics?.find(m => m.id === 'v0')?.value ?? NaN;
    const v5 = discharge.metrics?.find(m => m.id === 'v5tau')?.value ?? NaN;
    const defaults = rcP.solveCircuit(Object.fromEntries(rcP.components.map(c => [c.id, c.value])));
    const v0Default = defaults.metrics?.find(m => m.id === 'v0')?.value ?? NaN;
    const ledRes = ledP.solveCircuit(Object.fromEntries(ledP.components.map(c => [c.id, c.value])));
    const ledI = ledRes.branchCurrents['I_Diode'];
    const passed =
      lpFreq?.type === 'PARAMETER' && hpFreq?.type === 'PARAMETER' && vf?.type === 'PARAMETER' && vInit?.type === 'PARAMETER' &&
      v0 === 10 && v5 < 0.1 && v0Default === 0 && Math.abs(ledI - 3 / 220) < 1e-9;
    return {
      passed,
      message: `freq types = ${lpFreq?.type}/${hpFreq?.type}, vf = ${vf?.type}, v_init = ${vInit?.type}; discharge V(0) = ${v0} V → V(5τ) = ${v5.toFixed(3)} V; defaults V(0) = ${v0Default} V; LED preset ID = ${(ledI * 1000).toFixed(2)} mA`,
      expected: 'All PARAMETER; discharge 10 V → ≈0 V reachable; defaults unchanged; LED ID ≈ 13.64 mA',
      actual: `${lpFreq?.type}/${hpFreq?.type}/${vf?.type}/${vInit?.type}; v0=${v0}; v5=${v5}; ledI=${ledI}`
    };
  });

  test('c408-semiconductor-safety-notices', 'C4-08 / M-CALC-004: BJT and MOSFET solvers give rating guidance at high dissipation and stay silent at safe points', 'Correction C4-08', () => {
    const mosPreset = solveMOSFETSwitch({ vdd: 12, vgs: 5.0, rLoad: 10, vTh: 2.5, rdsOn: 0.05 });
    const mosQuiet = solveMOSFETSwitch({ vdd: 5, vgs: 5.0, rLoad: 1000, vTh: 2.5, rdsOn: 0.05 });
    const bjtHot = solveBJTDCEmitter({ vcc: 12, vin: 5, rb: 1000, rc: 100, beta: 100 });
    const bjtQuiet = solveBJTDCEmitter({ vcc: 12, vin: 3.3, rb: 10000, rc: 1000, beta: 100 });
    const passed =
      mosPreset.safetyNotices.some(n => n.hazard === 'EXCESSIVE_RESISTOR_POWER_DISSIPATION') &&
      mosQuiet.safetyNotices.length === 0 &&
      bjtHot.safetyNotices.some(n => n.hazard === 'EXCESSIVE_RESISTOR_POWER_DISSIPATION') &&
      bjtQuiet.safetyNotices.length === 0;
    return {
      passed,
      message: `MOSFET preset (PLoad 14.26 W) notices: ${mosPreset.safetyNotices.map(n => n.hazard).join(', ') || 'none'}; BJT hot (PRc 1.39 W): ${bjtHot.safetyNotices.map(n => n.hazard).join(', ') || 'none'}; quiet cases: ${mosQuiet.safetyNotices.length}/${bjtQuiet.safetyNotices.length}`,
      expected: 'EXCESSIVE_RESISTOR_POWER_DISSIPATION on both hot cases; no notices on either quiet case',
      actual: `${mosPreset.safetyNotices.map(n => n.hazard).join(',')}; ${bjtHot.safetyNotices.map(n => n.hazard).join(',')}; quiet=${mosQuiet.safetyNotices.length}/${bjtQuiet.safetyNotices.length}`
    };
  });

  const passedCount = items.filter(i => i.passed).length;
  return {
    timestamp: new Date().toISOString(),
    total: items.length,
    passed: passedCount,
    failed: items.length - passedCount,
    items
  };
}
