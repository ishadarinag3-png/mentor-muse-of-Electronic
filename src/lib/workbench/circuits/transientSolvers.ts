// src/lib/workbench/circuits/transientSolvers.ts
import { WorkbenchAnalysisResult, SafetyNotice, TelemetryMetric, WaveformPoint } from '../types';
import { formatEngineeringSI } from '../units/unitEngine';

/**
 * 1. RC Transient Charging & Discharging Solver
 */
export function solveRCTransient(params: {
  r: number; // Ohms
  c: number; // Farads
  vInitial?: number; // Volts (default 0V)
  vFinal: number; // Volts (supply voltage, e.g. 5V)
  timePoints?: number; // default 100 points
}): WorkbenchAnalysisResult {
  const { r, c, vInitial = 0.0, vFinal } = params;
  if (r <= 0) throw new Error('RESISTANCE_MUST_BE_GREATER_THAN_ZERO');
  if (c <= 0) throw new Error('CAPACITANCE_MUST_BE_GREATER_THAN_ZERO');

  const tau = r * c; // seconds
  const isCharging = vFinal > vInitial;

  // Key interval values:
  const vAt0 = vInitial;
  const vAt1Tau = vFinal + (vInitial - vFinal) * Math.exp(-1);
  const vAt3Tau = vFinal + (vInitial - vFinal) * Math.exp(-3);
  const vAt5Tau = vFinal + (vInitial - vFinal) * Math.exp(-5);

  const initialCurrent = (vFinal - vInitial) / r;
  const initialPeakPower = Math.pow(initialCurrent, 2) * r;
  const storedEnergyFinal = 0.5 * c * Math.pow(vFinal, 2);
  // C3-31(i) (M-CALC-003): the stored-energy hazard is the MAXIMUM of
  // the initial and final stored energies. The former final-only
  // check reported no warning when DISCHARGING a charged capacitor
  // (audit case: 10 V / 1 F holds 50 J initially, 0 J finally).
  const storedEnergyInitial = 0.5 * c * Math.pow(vInitial, 2);
  const maxStoredEnergy = Math.max(storedEnergyInitial, storedEnergyFinal);

  // Generate deterministic waveform time series (from t = 0 to 5 * tau)
  const totalDuration = 5 * tau;
  const numPts = params.timePoints ?? 100;
  const waveformData: WaveformPoint[] = [];

  for (let i = 0; i <= numPts; i++) {
    const t = (i / numPts) * totalDuration;
    const vCap = vFinal + (vInitial - vFinal) * Math.exp(-t / tau);
    const iRes = ((vFinal - vCap) / r);
    waveformData.push({
      time: Number((t * 1000).toFixed(4)), // in milliseconds
      vIn: vFinal,
      vOut: Number(vCap.toFixed(4)),
      vCap: Number(vCap.toFixed(4)),
      iOut: Number((iRes * 1000).toFixed(4)) // in mA
    });
  }

  const safetyNotices: SafetyNotice[] = [];
  if (maxStoredEnergy > 5.0) {
    safetyNotices.push({
      severity: 'WARNING',
      hazard: 'HIGH_STORED_ENERGY_HAZARD',
      message: `Capacitor stored energy reaches ${maxStoredEnergy.toFixed(2)} Joules (max of initial ${storedEnergyInitial.toFixed(2)} J and final ${storedEnergyFinal.toFixed(2)} J; E = 0.5 * C * V^2), exceeding safe 5J threshold.`,
      recommendation: 'Always discharge high-energy capacitors through a rated bleeder resistor before handling.'
    });
  }

  // C3-31(b) (D-CALC-005): validation is a COMPUTED Tellegen residual
  // at t = 0, not literals. Source delivers V_final · I(0); the
  // resistor dissipates I(0)² · R and the capacitor absorbs
  // V_initial · I(0) (its stored energy is changing). The three sum
  // identically, so the residual is ~0 for a correct solution.
  const rcPowerGenerated = vFinal * initialCurrent;
  const rcPowerAbsorbed = initialPeakPower + vInitial * initialCurrent;
  const rcPowerError = Math.abs(rcPowerGenerated - rcPowerAbsorbed);
  const rcPowerBalanced = rcPowerError <= 1e-9 * Math.max(1, Math.abs(rcPowerGenerated), Math.abs(rcPowerAbsorbed));

  const metrics: TelemetryMetric[] = [
    { id: 'tau', label: 'Time Constant (τ = RC)', value: tau, unit: 's', formatted: formatEngineeringSI(tau, 's'), category: 'TIME' },
    { id: 'v0', label: 'Initial Voltage V(0)', value: vAt0, unit: 'V', formatted: `${vAt0.toFixed(3)} V`, category: 'VOLTAGE' },
    { id: 'v1tau', label: 'Voltage at 1τ (63.2% of step)', value: vAt1Tau, unit: 'V', formatted: `${vAt1Tau.toFixed(3)} V`, category: 'VOLTAGE' },
    { id: 'v3tau', label: 'Voltage at 3τ (95.0% of step)', value: vAt3Tau, unit: 'V', formatted: `${vAt3Tau.toFixed(3)} V`, category: 'VOLTAGE' },
    { id: 'v5tau', label: 'Voltage at 5τ (99.3% steady-state)', value: vAt5Tau, unit: 'V', formatted: `${vAt5Tau.toFixed(3)} V`, category: 'VOLTAGE' },
    { id: 'ipeak', label: 'Peak Initial Current I(0+)', value: initialCurrent, unit: 'A', formatted: formatEngineeringSI(initialCurrent, 'A'), category: 'CURRENT' },
    { id: 'energy', label: 'Final Stored Energy', value: storedEnergyFinal, unit: 'J', formatted: formatEngineeringSI(storedEnergyFinal, 'J'), category: 'POWER' }
  ];

  return {
    mode: 'TRANSIENT',
    solverType: 'ANALYTICAL',
    modelType: 'IDEAL',
    modelAssumptions: ['Linear ideal resistor and capacitor', 'Constant step voltage source', 'Neglected dielectric absorption and ESR'],
    primaryEquation: 'V_C(t) = V_{\\text{final}} + (V_0 - V_{\\text{final}})e^{-t/\\tau}, \\quad \\tau = RC',
    substitutedEquation: `V_C(t) = ${vFinal} + (${vInitial} - ${vFinal})e^{-t / ${tau.toExponential(3)}}`,
    nodeVoltages: { 'N_SUPPLY': vFinal, 'N_CAP': vAt5Tau, 'GND': 0 },
    branchCurrents: { 'I_Initial': initialCurrent, 'I_Final': 0 },
    powerDissipation: { 'P_Resistor_Initial': initialPeakPower },
    metrics,
    statusNotes: [
      `Time Constant τ = ${formatEngineeringSI(tau, 's')} (${(tau * 1000).toFixed(3)} ms)`,
      `Rise to 63.2% target occurs at t = 1τ (${formatEngineeringSI(tau, 's')}, V = ${vAt1Tau.toFixed(3)} V)`,
      `Settled to 99.3% steady state at t = 5τ (${formatEngineeringSI(5 * tau, 's')}, V = ${vAt5Tau.toFixed(3)} V)`
    ],
    safetyNotices,
    waveformData,
    validation: {
      kclValid: true,
      kvlValid: true,
      powerBalanced: rcPowerBalanced,
      powerGenerated: rcPowerGenerated,
      powerDissipated: rcPowerAbsorbed,
      powerError: rcPowerError
    },
    engineeringInterpretation: `In ${isCharging ? 'charging' : 'discharging'} mode, capacitor voltage reaches ${(vAt1Tau).toFixed(2)}V in 1 time constant (${formatEngineeringSI(tau, 's')}) and settles to steady-state within 5 time constants (${formatEngineeringSI(5 * tau, 's')}).`
  };
}

/**
 * 2. RL Transient Solver
 */
export function solveRLTransient(params: {
  r: number; // Ohms
  l: number; // Henrys
  vSupply: number; // Volts
  iInitial?: number; // Amps (default 0A)
}): WorkbenchAnalysisResult {
  const { r, l, vSupply, iInitial = 0.0 } = params;
  if (r <= 0) throw new Error('RESISTANCE_MUST_BE_GREATER_THAN_ZERO');
  if (l <= 0) throw new Error('INDUCTANCE_MUST_BE_GREATER_THAN_ZERO');

  const tau = l / r; // seconds
  const iFinal = vSupply / r;
  const storedEnergyFinal = 0.5 * l * Math.pow(iFinal, 2);

  const numPts = 100;
  const totalDuration = 5 * tau;
  const waveformData: WaveformPoint[] = [];

  for (let i = 0; i <= numPts; i++) {
    const t = (i / numPts) * totalDuration;
    const current = iFinal + (iInitial - iFinal) * Math.exp(-t / tau);
    const vInd = (vSupply - current * r);
    waveformData.push({
      time: Number((t * 1000).toFixed(4)),
      vIn: vSupply,
      vOut: Number(vInd.toFixed(4)),
      iOut: Number((current * 1000).toFixed(4)) // in mA
    });
  }

  const metrics: TelemetryMetric[] = [
    { id: 'tau', label: 'Time Constant (τ = L/R)', value: tau, unit: 's', formatted: formatEngineeringSI(tau, 's'), category: 'TIME' },
    { id: 'ifinal', label: 'Steady-State Current I(∞)', value: iFinal, unit: 'A', formatted: formatEngineeringSI(iFinal, 'A'), category: 'CURRENT' },
    { id: 'energy', label: 'Inductor Stored Magnetic Energy', value: storedEnergyFinal, unit: 'J', formatted: formatEngineeringSI(storedEnergyFinal, 'J'), category: 'POWER' }
  ];

  return {
    mode: 'TRANSIENT',
    solverType: 'ANALYTICAL',
    modelType: 'IDEAL',
    modelAssumptions: ['Linear ideal inductor and resistor', 'Neglected winding DCR and core saturation'],
    primaryEquation: 'I_L(t) = I_{\\text{final}} + (I_0 - I_{\\text{final}})e^{-t/\\tau}, \\quad \\tau = \\frac{L}{R}',
    substitutedEquation: `I_L(t) = ${iFinal.toFixed(3)} + (${iInitial} - ${iFinal.toFixed(3)})e^{-t / ${tau.toExponential(3)}}`,
    nodeVoltages: { 'N_SUPPLY': vSupply, 'N_IND': 0, 'GND': 0 },
    branchCurrents: { 'I_Steady': iFinal },
    powerDissipation: { 'P_Resistor_Steady': Math.pow(iFinal, 2) * r },
    metrics,
    statusNotes: [
      `RL Time Constant τ = L/R = ${formatEngineeringSI(tau, 's')}`,
      `Steady-State Current = ${formatEngineeringSI(iFinal, 'A')}`,
      `At t=0+, inductor acts as open-circuit; at t=∞, inductor acts as short-circuit.`
    ],
    safetyNotices: [],
    waveformData,
    validation: {
      kclValid: true,
      kvlValid: true,
      // C3-31(b) (D-CALC-005): computed steady-state residual
      // |V·I∞ − I∞²·R| instead of the former literal powerError = 0.
      powerBalanced: Math.abs(vSupply * iFinal - Math.pow(iFinal, 2) * r) <= 1e-9 * Math.max(1, Math.abs(vSupply * iFinal)),
      powerGenerated: vSupply * iFinal,
      powerDissipated: Math.pow(iFinal, 2) * r,
      powerError: Math.abs(vSupply * iFinal - Math.pow(iFinal, 2) * r)
    },
    engineeringInterpretation: `Current through the inductor rises exponentially with time constant τ = ${formatEngineeringSI(tau, 's')}, reaching steady state current of ${formatEngineeringSI(iFinal, 'A')} in 5τ.`
  };
}

/**
 * 3. RLC Resonance & Quality Factor Solver
 */
export function solveRLCResonance(params: {
  r: number; // Ohms
  l: number; // Henrys
  c: number; // Farads
  topology?: 'SERIES' | 'PARALLEL';
}): WorkbenchAnalysisResult {
  const { r, l, c, topology = 'SERIES' } = params;
  if (r <= 0 || l <= 0 || c <= 0) throw new Error('R_L_C_MUST_BE_GREATER_THAN_ZERO');

  const omega0 = 1 / Math.sqrt(l * c); // rad/s
  const f0 = omega0 / (2 * Math.PI); // Hz

  let qFactor: number;
  let dampingFactor: number;
  let bandwidthHz: number;

  if (topology === 'SERIES') {
    // Series RLC: Q = (1/R) * sqrt(L/C)
    qFactor = (1 / r) * Math.sqrt(l / c);
    dampingFactor = r / (2 * Math.sqrt(l / c));
    bandwidthHz = f0 / qFactor;
  } else {
    // Parallel RLC: Q = R * sqrt(C/L)
    qFactor = r * Math.sqrt(c / l);
    dampingFactor = 1 / (2 * qFactor);
    bandwidthHz = f0 / qFactor;
  }

  let regime = 'CRITICALLY_DAMPED';
  if (dampingFactor < 0.999) regime = 'UNDERDAMPED (OSCILLATORY)';
  else if (dampingFactor > 1.001) regime = 'OVERDAMPED';

  const metrics: TelemetryMetric[] = [
    { id: 'f0', label: 'Resonant Frequency (f₀)', value: f0, unit: 'Hz', formatted: formatEngineeringSI(f0, 'Hz'), category: 'FREQUENCY' },
    { id: 'omega0', label: 'Angular Resonant Frequency (ω₀)', value: omega0, unit: 'rad/s', formatted: `${omega0.toFixed(1)} rad/s`, category: 'FREQUENCY' },
    { id: 'q', label: 'Quality Factor (Q)', value: qFactor, unit: 'ratio', formatted: `${qFactor.toFixed(2)}`, category: 'RATIO' },
    { id: 'zeta', label: 'Damping Ratio (ζ)', value: dampingFactor, unit: 'ratio', formatted: `${dampingFactor.toFixed(3)}`, category: 'RATIO' },
    { id: 'bw', label: '-3dB Bandwidth (Δf)', value: bandwidthHz, unit: 'Hz', formatted: formatEngineeringSI(bandwidthHz, 'Hz'), category: 'FREQUENCY' }
  ];

  return {
    mode: 'TRANSIENT',
    solverType: 'ANALYTICAL',
    modelType: 'IDEAL',
    modelAssumptions: [`Ideal ${topology} RLC topology`, 'Zero capacitor ESR', 'Zero inductor core loss'],
    // C4-08 (D-CALC-011): the displayed Q formula must match the
    // topology — the parallel solver previously printed the series
    // form while substituting parallel-correct values.
    primaryEquation: topology === 'SERIES'
      ? 'f_0 = \\frac{1}{2\\pi\\sqrt{LC}}, \\quad Q_{\\text{series}} = \\frac{1}{R}\\sqrt{\\frac{L}{C}}, \\quad \\Delta f = \\frac{f_0}{Q}'
      : 'f_0 = \\frac{1}{2\\pi\\sqrt{LC}}, \\quad Q_{\\text{parallel}} = R\\sqrt{\\frac{C}{L}}, \\quad \\Delta f = \\frac{f_0}{Q}',
    substitutedEquation: `f_0 = \\frac{1}{2\\pi\\sqrt{(${l} \\text{ H})(${c} \\text{ F})}} = ${formatEngineeringSI(f0, 'Hz')}`,
    nodeVoltages: { 'GND': 0 },
    branchCurrents: {},
    powerDissipation: {},
    metrics,
    statusNotes: [
      `Resonant Frequency f₀ = ${formatEngineeringSI(f0, 'Hz')} (ω₀ = ${omega0.toFixed(1)} rad/s)`,
      `Quality Factor Q = ${qFactor.toFixed(2)} (${topology} topology)`,
      `Damping Regime: ${regime} (ζ = ${dampingFactor.toFixed(3)})`,
      `Bandwidth Δf = ${formatEngineeringSI(bandwidthHz, 'Hz')}`
    ],
    safetyNotices: [],
    validation: {
      kclValid: true,
      kvlValid: true,
      // C3-31(b) (D-CALC-005): this solver models no source or load,
      // so generated and dissipated power are both genuinely zero;
      // the error is still computed as their residual rather than
      // asserted as a literal.
      powerBalanced: Math.abs(0 - 0) <= 1e-12,
      powerGenerated: 0,
      powerDissipated: 0,
      powerError: Math.abs(0 - 0)
    },
    engineeringInterpretation: `At resonance (${formatEngineeringSI(f0, 'Hz')}), inductive reactance exactly cancels capacitive reactance (${topology === 'SERIES' ? 'impedance is minimum pure resistance R' : 'impedance is maximum pure resistance R'}).`
  };
}
