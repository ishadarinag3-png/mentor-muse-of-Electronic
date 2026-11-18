// src/lib/workbench/circuits/basicSolvers.ts
import { WorkbenchAnalysisResult, SafetyNotice, TelemetryMetric } from '../types';
import { formatEngineeringSI } from '../units/unitEngine';

/**
 * 1. Ohm's Law & Power Solver
 * Evaluates V, I, R, P, E, Q, G with cross-validation.
 */
export function solveOhmsLaw(params: {
  voltage?: number; // Volts
  current?: number; // Amps
  resistance?: number; // Ohms
  timeSeconds?: number; // Seconds
}): WorkbenchAnalysisResult {
  let V = params.voltage;
  let I = params.current;
  let R = params.resistance;
  const t = params.timeSeconds ?? 1.0;

  const statusNotes: string[] = [];
  const safetyNotices: SafetyNotice[] = [];
  const metrics: TelemetryMetric[] = [];

  // FA-036: count knowns explicitly. Previously a single known fell
  // through every branch and crashed on R!.toPrecision with a raw
  // TypeError; the file's convention is a coded INSUFFICIENT_INPUTS
  // error (as the all-undefined branch already threw).
  const knownCount = [V !== undefined, I !== undefined, R !== undefined].filter(Boolean).length;
  if (knownCount < 2) {
    throw new Error('INSUFFICIENT_INPUTS: Provide at least two parameters (V, I, or R)');
  }
  const allThreeKnown = knownCount === 3;

  // Determine what is provided
  if (V !== undefined && I !== undefined && R === undefined) {
    if (I === 0) throw new Error('CURRENT_CANNOT_BE_ZERO_FOR_RESISTANCE');
    R = V / I;
    // C4-08 (D-CALC-007): the V&I branch previously checked only
    // I ≠ 0, so opposite-sign V and I (e.g. V = −12 V, I = 3 A)
    // returned a negative resistance (−4 Ω) as the result. A passive
    // resistance cannot be negative — reject it like the sibling
    // branches reject R ≤ 0 / R < 0.
    if (R < 0) throw new Error('RESISTANCE_CANNOT_BE_NEGATIVE: V and I have opposite signs, which would give a negative resistance');
  } else if (V !== undefined && R !== undefined && I === undefined) {
    if (R <= 0) throw new Error('RESISTANCE_MUST_BE_GREATER_THAN_ZERO');
    I = V / R;
  } else if (I !== undefined && R !== undefined && V === undefined) {
    if (R < 0) throw new Error('RESISTANCE_CANNOT_BE_NEGATIVE');
    V = I * R;
  }

  V = V!;
  I = I!;
  R = R!;

  // FA-036: with all three knowns, verify Ohm's law actually holds.
  // Previously an inconsistent triple (V=10, I=1, R=999) was silently
  // accepted while validation.powerBalanced was hard-coded true.
  const ohmsLawDiscrepancy = Math.abs(V - I * R);
  const ohmsLawTolerance = 1e-6 * Math.max(1, Math.abs(V), Math.abs(I * R));
  const inputsInconsistent = allThreeKnown && ohmsLawDiscrepancy > ohmsLawTolerance;
  if (inputsInconsistent) {
    statusNotes.push(
      `Inconsistent inputs: V = ${V} V but I · R = ${(I * R).toPrecision(4)} V (discrepancy ${ohmsLawDiscrepancy.toPrecision(4)} V). The three supplied values do not satisfy Ohm's law; results below use V and I as given.`
    );
  }

  // Power formulations cross-check
  const P_vi = V * I;
  const P_i2r = Math.pow(I, 2) * R;
  const P_v2r = R > 0 ? Math.pow(V, 2) / R : 0;
  const P = P_vi;

  // Energy and charge
  const energyJoules = P * t;
  const chargeCoulombs = I * t;
  const conductanceSiemens = R > 0 ? 1 / R : Infinity;

  // Power rating safety check (assuming typical 0.25W resistor)
  if (P > 0.25) {
    safetyNotices.push({
      severity: P > 1.0 ? 'WARNING' : 'CAUTION',
      hazard: 'EXCESSIVE_RESISTOR_POWER_DISSIPATION',
      message: `Power dissipation is ${formatEngineeringSI(P, 'W')}, exceeding typical 1/4W resistor rating.`,
      recommendation: `Use a resistor rated for at least ${formatEngineeringSI(P * 2, 'W')} (50% derating).`
    });
  }

  if (Math.abs(V) > 50) {
    safetyNotices.push({
      severity: 'WARNING',
      hazard: 'HIGH_VOLTAGE_HAZARD',
      message: `Operating voltage (${V} V) exceeds safe extra-low voltage (<50 V).`,
      recommendation: 'Use insulated probe leads and ensure supply is turned off before touching terminals.'
    });
  }

  metrics.push(
    { id: 'v', label: 'Voltage', value: V, unit: 'V', formatted: formatEngineeringSI(V, 'V'), category: 'VOLTAGE' },
    { id: 'i', label: 'Current', value: I, unit: 'A', formatted: formatEngineeringSI(I, 'A'), category: 'CURRENT' },
    { id: 'r', label: 'Resistance', value: R, unit: 'Ω', formatted: formatEngineeringSI(R, 'Ω'), category: 'IMPEDANCE' },
    { id: 'p', label: 'Power', value: P, unit: 'W', formatted: formatEngineeringSI(P, 'W'), category: 'POWER' },
    { id: 'g', label: 'Conductance', value: conductanceSiemens, unit: 'S', formatted: formatEngineeringSI(conductanceSiemens, 'S'), category: 'RATIO' },
    { id: 'e', label: 'Energy (t = ' + t + 's)', value: energyJoules, unit: 'J', formatted: formatEngineeringSI(energyJoules, 'J'), category: 'POWER' },
    { id: 'q', label: 'Charge (t = ' + t + 's)', value: chargeCoulombs, unit: 'C', formatted: formatEngineeringSI(chargeCoulombs, 'C'), category: 'CURRENT' }
  );

  statusNotes.push(`Ohm's Law: V = ${V.toFixed(3)} V, I = ${formatEngineeringSI(I, 'A')}, R = ${formatEngineeringSI(R, 'Ω')}`);
  statusNotes.push(`Power Cross-Check: VI = ${P_vi.toFixed(4)}W, I²R = ${P_i2r.toFixed(4)}W, V²/R = ${P_v2r.toFixed(4)}W (Discrepancy: ${Math.abs(P_vi - P_i2r).toExponential(2)}W)`);

  return {
    mode: 'DC',
    solverType: 'ANALYTICAL',
    modelType: 'IDEAL',
    modelAssumptions: ['Linear ohmic resistor', 'Constant thermal steady-state', 'Neglected lead resistance'],
    primaryEquation: 'V = I \\times R, \\quad P = V \\times I = I^2 R = \\frac{V^2}{R}',
    substitutedEquation: `V = (${I.toPrecision(4)} \\text{ A}) \\times (${R.toPrecision(4)} \\text{ }\\Omega) = ${V.toPrecision(4)} \\text{ V}`,
    nodeVoltages: { 'N_POS': V, 'GND': 0 },
    branchCurrents: { 'I_Resistor': I },
    powerDissipation: { 'P_Resistor': P },
    metrics,
    statusNotes,
    safetyNotices,
    validation: {
      kclValid: true,
      // FA-036: derived from the computed discrepancy, not hard-coded.
      kvlValid: !inputsInconsistent,
      powerBalanced:
        !inputsInconsistent &&
        Math.abs(P_vi - P_i2r) <= 1e-6 * Math.max(1, Math.abs(P_vi), Math.abs(P_i2r)),
      powerGenerated: P,
      powerDissipated: P,
      powerError: Math.abs(P_vi - P_i2r)
    },
    engineeringInterpretation: `Current of ${formatEngineeringSI(I, 'A')} through ${formatEngineeringSI(R, 'Ω')} creates a potential drop of ${formatEngineeringSI(V, 'V')} and dissipates ${formatEngineeringSI(P, 'W')} of thermal energy.`
  };
}

/**
 * 2. Voltage Divider Solver (Unloaded & Loaded)
 */
export function solveVoltageDivider(params: {
  vin: number; // Volts
  r1: number; // Ohms
  r2: number; // Ohms
  rLoad?: number; // Ohms
}): WorkbenchAnalysisResult {
  const { vin, r1, r2, rLoad } = params;

  if (r1 <= 0 || r2 <= 0) throw new Error('DIVIDER_RESISTORS_MUST_BE_GREATER_THAN_ZERO');
  if (rLoad !== undefined && rLoad <= 0) throw new Error('LOAD_RESISTANCE_MUST_BE_GREATER_THAN_ZERO');

  const statusNotes: string[] = [];
  const safetyNotices: SafetyNotice[] = [];
  const metrics: TelemetryMetric[] = [];

  const unloadedRatio = r2 / (r1 + r2);
  const unloadedVout = vin * unloadedRatio;
  const rThevenin = (r1 * r2) / (r1 + r2);

  let loadedVout = unloadedVout;
  let loadingSagPercent = 0;
  let rEquivalentLower = r2;
  let iLoad = 0;
  let pLoad = 0;

  if (rLoad !== undefined) {
    rEquivalentLower = (r2 * rLoad) / (r2 + rLoad);
    loadedVout = vin * (rEquivalentLower / (r1 + rEquivalentLower));
    // C4-08 (D-CALC-006): sag is a ratio and is sign-independent —
    // the former `unloadedVout > 0` guard reported 0 % for every
    // negative-Vin divider. Guard on non-zero only (FA-034's Vin = 0
    // case still yields 0 %, not NaN).
    loadingSagPercent = unloadedVout !== 0 ? ((unloadedVout - loadedVout) / unloadedVout) * 100 : 0;
    iLoad = loadedVout / rLoad;
    pLoad = Math.pow(loadedVout, 2) / rLoad;
  }

  const iTotal = vin / (r1 + rEquivalentLower);
  const p1 = Math.pow(iTotal, 2) * r1;
  const p2 = Math.pow(loadedVout, 2) / r2;
  const pTotal = vin * iTotal;

  metrics.push(
    { id: 'vout', label: 'Output Voltage (Vout)', value: loadedVout, unit: 'V', formatted: formatEngineeringSI(loadedVout, 'V'), category: 'VOLTAGE' },
    { id: 'vout_unloaded', label: 'Unloaded Vout', value: unloadedVout, unit: 'V', formatted: formatEngineeringSI(unloadedVout, 'V'), category: 'VOLTAGE' },
    { id: 'rth', label: 'Thévenin Resistance (Rth)', value: rThevenin, unit: 'Ω', formatted: formatEngineeringSI(rThevenin, 'Ω'), category: 'IMPEDANCE' },
    { id: 'sag', label: 'Loading Voltage Sag', value: loadingSagPercent, unit: '%', formatted: `${loadingSagPercent.toFixed(2)}%`, category: 'RATIO' },
    { id: 'itotal', label: 'Total Supply Current', value: iTotal, unit: 'A', formatted: formatEngineeringSI(iTotal, 'A'), category: 'CURRENT' },
    { id: 'ptotal', label: 'Total Dissipated Power', value: pTotal, unit: 'W', formatted: formatEngineeringSI(pTotal, 'W'), category: 'POWER' }
  );

  if (rLoad !== undefined && loadingSagPercent > 5.0) {
    safetyNotices.push({
      severity: 'CAUTION',
      hazard: 'LOADING_EFFECT_VOLTAGE_SAG',
      message: `Loading sag is ${loadingSagPercent.toFixed(1)}%. Rload (${formatEngineeringSI(rLoad, 'Ω')}) is not sufficiently larger than Rth (${formatEngineeringSI(rThevenin, 'Ω')}).`,
      recommendation: 'Follow the 10× rule: choose Rload ≥ 10 × Rth or buffer the divider output with an op-amp follower.'
    });
  }

  statusNotes.push(`Unloaded Vout = ${unloadedVout.toFixed(3)} V (Ratio = ${(unloadedRatio * 100).toFixed(2)}%)`);
  if (rLoad !== undefined) {
    statusNotes.push(`Loaded Vout = ${loadedVout.toFixed(3)} V (Sag: ${loadingSagPercent.toFixed(2)}%)`);
    statusNotes.push(`Thévenin Output Resistance = ${formatEngineeringSI(rThevenin, 'Ω')}`);
  }

  return {
    mode: 'DC',
    solverType: 'ANALYTICAL',
    modelType: 'IDEAL',
    modelAssumptions: ['Linear resistors', 'Ideal DC voltage source', 'Neglected wire parasitics'],
    primaryEquation: 'V_{out} = V_{in} \\cdot \\frac{R_2 \\parallel R_L}{R_1 + (R_2 \\parallel R_L)}, \\quad R_{th} = \\frac{R_1 R_2}{R_1 + R_2}',
    substitutedEquation: `V_{out} = ${vin.toFixed(2)} \\text{ V} \\times \\frac{${rEquivalentLower.toFixed(1)} \\text{ }\\Omega}{${(r1 + rEquivalentLower).toFixed(1)} \\text{ }\\Omega} = ${loadedVout.toFixed(3)} \\text{ V}`,
    nodeVoltages: { 'N_IN': vin, 'N_OUT': loadedVout, 'GND': 0 },
    branchCurrents: { 'I_Total': iTotal, 'I_R1': iTotal, 'I_R2': loadedVout / r2, 'I_Load': iLoad },
    powerDissipation: { 'P_R1': p1, 'P_R2': p2, 'P_Load': pLoad, 'P_Total': pTotal },
    metrics,
    statusNotes,
    safetyNotices,
    validation: {
      kclValid: true,
      kvlValid: true,
      powerBalanced: true,
      powerGenerated: pTotal,
      powerDissipated: p1 + p2 + pLoad,
      powerError: Math.abs(pTotal - (p1 + p2 + pLoad))
    },
    engineeringInterpretation: `Divider with R1=${formatEngineeringSI(r1, 'Ω')} and R2=${formatEngineeringSI(r2, 'Ω')} produces an open-circuit voltage of ${formatEngineeringSI(unloadedVout, 'V')} with source impedance Rth=${formatEngineeringSI(rThevenin, 'Ω')}.`
  };
}

/**
 * 3. Thévenin and Norton Equivalent Generator
 */
export function solveTheveninNorton(params: {
  vTh: number; // Volts
  rTh: number; // Ohms
  rLoad?: number; // Ohms
}): WorkbenchAnalysisResult {
  const { vTh, rTh, rLoad = 1000 } = params;
  if (rTh <= 0) throw new Error('THEVENIN_RESISTANCE_MUST_BE_GREATER_THAN_ZERO');
  if (rLoad <= 0) throw new Error('LOAD_RESISTANCE_MUST_BE_GREATER_THAN_ZERO');

  // Norton current: In = Vth / Rth
  const iNorton = vTh / rTh;
  const rNorton = rTh;

  // Connected load calculations
  const vLoad = vTh * (rLoad / (rTh + rLoad));
  const iLoad = vTh / (rTh + rLoad);
  const pLoad = Math.pow(iLoad, 2) * rLoad;
  const pInternal = Math.pow(iLoad, 2) * rTh;
  const maxPowerTransfer = Math.pow(vTh, 2) / (4 * rTh);

  const metrics: TelemetryMetric[] = [
    { id: 'vth', label: 'Thévenin Voltage (Vth)', value: vTh, unit: 'V', formatted: formatEngineeringSI(vTh, 'V'), category: 'VOLTAGE' },
    { id: 'rth', label: 'Thévenin Resistance (Rth)', value: rTh, unit: 'Ω', formatted: formatEngineeringSI(rTh, 'Ω'), category: 'IMPEDANCE' },
    { id: 'inorton', label: 'Norton Current (In)', value: iNorton, unit: 'A', formatted: formatEngineeringSI(iNorton, 'A'), category: 'CURRENT' },
    { id: 'vload', label: 'Load Voltage (VL)', value: vLoad, unit: 'V', formatted: formatEngineeringSI(vLoad, 'V'), category: 'VOLTAGE' },
    { id: 'iload', label: 'Load Current (IL)', value: iLoad, unit: 'A', formatted: formatEngineeringSI(iLoad, 'A'), category: 'CURRENT' },
    { id: 'pload', label: 'Load Power (PL)', value: pLoad, unit: 'W', formatted: formatEngineeringSI(pLoad, 'W'), category: 'POWER' },
    { id: 'pmax', label: 'Max Possible Load Power (at RL=Rth)', value: maxPowerTransfer, unit: 'W', formatted: formatEngineeringSI(maxPowerTransfer, 'W'), category: 'POWER' }
  ];

  return {
    mode: 'DC',
    solverType: 'ANALYTICAL',
    modelType: 'IDEAL',
    modelAssumptions: ['Linear one-port network equivalent', 'Constant source resistance'],
    primaryEquation: 'I_N = \\frac{V_{th}}{R_{th}}, \\quad R_N = R_{th}, \\quad P_{L,\\text{max}} = \\frac{V_{th}^2}{4 R_{th}}',
    substitutedEquation: `I_N = \\frac{${vTh.toFixed(2)} \\text{ V}}{${rTh.toFixed(1)} \\text{ }\\Omega} = ${formatEngineeringSI(iNorton, 'A')}`,
    nodeVoltages: { 'V_TH': vTh, 'V_LOAD': vLoad, 'GND': 0 },
    branchCurrents: { 'I_Norton': iNorton, 'I_Load': iLoad },
    powerDissipation: { 'P_Internal_Rth': pInternal, 'P_Load': pLoad },
    metrics,
    statusNotes: [
      `Thévenin Equivalent: Vth = ${vTh} V, Rth = ${formatEngineeringSI(rTh, 'Ω')}`,
      `Norton Equivalent: In = ${formatEngineeringSI(iNorton, 'A')}, Rn = ${formatEngineeringSI(rNorton, 'Ω')}`,
      `Max Power Transfer Theorem: Maximum power of ${formatEngineeringSI(maxPowerTransfer, 'W')} delivered when RL = Rth = ${formatEngineeringSI(rTh, 'Ω')}`
    ],
    safetyNotices: [],
    validation: {
      kclValid: true,
      kvlValid: true,
      // C3-31(b) (D-CALC-005): computed residual |Vth·IL − (P_Rth +
      // P_Load)| instead of the former literal powerError = 0 (the
      // literal happened to be true here; it is now proven per-run).
      powerBalanced: Math.abs(vTh * iLoad - (pInternal + pLoad)) <= 1e-9 * Math.max(1, Math.abs(vTh * iLoad), Math.abs(pInternal + pLoad)),
      powerGenerated: vTh * iLoad,
      powerDissipated: pInternal + pLoad,
      powerError: Math.abs(vTh * iLoad - (pInternal + pLoad))
    },
    engineeringInterpretation: `Any linear resistive circuit can be simplified into a Thévenin equivalent (Vth=${formatEngineeringSI(vTh, 'V')}, Rth=${formatEngineeringSI(rTh, 'Ω')}) or dual Norton source (In=${formatEngineeringSI(iNorton, 'A')}).`
  };
}
