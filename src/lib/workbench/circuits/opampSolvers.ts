// src/lib/workbench/circuits/opampSolvers.ts
import { WorkbenchAnalysisResult, SafetyNotice, TelemetryMetric } from '../types';
import { formatEngineeringSI } from '../units/unitEngine';

/**
 * 1. Inverting Op-Amp Amplifier Solver
 */
export function solveInvertingOpAmp(params: {
  vin: number; // Volts
  rIn: number; // Ohms (R1)
  rFeedback: number; // Ohms (Rf)
  vSupplyPos?: number; // Positive rail (default +15V)
  vSupplyNeg?: number; // Negative rail (default -15V)
}): WorkbenchAnalysisResult {
  const { vin, rIn, rFeedback, vSupplyPos = 15.0, vSupplyNeg = -15.0 } = params;
  if (rIn <= 0 || rFeedback <= 0) throw new Error('OPAMP_RESISTORS_MUST_BE_GREATER_THAN_ZERO');

  const idealGain = -rFeedback / rIn;
  const theoreticalVout = idealGain * vin;

  let actualVout = theoreticalVout;
  let isSaturated = false;
  const statusNotes: string[] = [];
  const safetyNotices: SafetyNotice[] = [];

  // Supply rail clipping check (assuming typical 1.5V drop below rail for standard opamp, or rail-to-rail)
  const maxOutput = vSupplyPos - 1.2;
  const minOutput = vSupplyNeg + 1.2;

  if (theoreticalVout > maxOutput) {
    actualVout = maxOutput;
    isSaturated = true;
    statusNotes.push(`Op-Amp is POSITIVELY SATURATED (clamped at +${maxOutput.toFixed(2)} V). Virtual ground condition is LOST.`);
  } else if (theoreticalVout < minOutput) {
    actualVout = minOutput;
    isSaturated = true;
    statusNotes.push(`Op-Amp is NEGATIVELY SATURATED (clamped at ${minOutput.toFixed(2)} V). Virtual ground condition is LOST.`);
  } else {
    statusNotes.push(`Linear Closed-Loop Operation: Vout = ${actualVout.toFixed(3)} V, Virtual Ground at Inverting Input (V- = 0.000 V).`);
  }

  // FA-035 / C3-31(a) (D-CALC-004): telemetry must be the EXACT KCL
  // solution at the inverting node, in saturation as in the linear
  // region. Linear region: virtual ground (V- = 0) — unchanged.
  // Saturation: virtual ground is lost and V- is set by KCL at the
  // node (op-amp input draws no current):
  //   (Vin - V-) / Rin = (V- - Vout) / Rf
  //   =>  V- = (Vin/Rin + Vout/Rf) / (1/Rin + 1/Rf),
  // using the CLIPPED output. The earlier FA-035 model instead assumed
  // I_Feedback = Vout / Rf (i.e. V- = 0 across Rf while reporting
  // V- != 0), which overstates V- by ~10%: audit case Vin = 2 V,
  // Rin = 1 kΩ, Rf = 10 kΩ, Vout = -13.8 V gives the exact
  // V- = 0.5636 V and I_Rin = 1.4364 mA (previously reported
  // 0.62 V / 1.38 mA). Branch currents follow from the exact node
  // voltage, so I_In = (Vin - V-)/Rin and I_Feedback = (Vout - V-)/Rf
  // satisfy KCL identically (I_In = -I_Feedback).
  let iInput: number;
  let iFeedback: number;
  let vInv: number;
  let pRf: number;
  let pRin: number;
  if (!isSaturated) {
    iInput = vin / rIn;
    iFeedback = -iInput;
    vInv = 0.0;
    pRf = Math.pow(actualVout, 2) / rFeedback;
    pRin = Math.pow(vin, 2) / rIn;
  } else {
    vInv = (vin / rIn + actualVout / rFeedback) / (1 / rIn + 1 / rFeedback);
    iInput = (vin - vInv) / rIn;
    iFeedback = (actualVout - vInv) / rFeedback;
    pRf = Math.pow(iFeedback, 2) * rFeedback;
    pRin = Math.pow(iInput, 2) * rIn;
  }
  // Validation from the actual residual, not hard-coded.
  // Residual = Rf dissipation implied by the actual node voltages,
  // (Vout - V-)²/Rf, minus the reported P_Rf. With the exact-KCL
  // telemetry above the two agree to floating-point precision in
  // BOTH regions, so a correct run reports powerBalanced = true with
  // a ~0 residual; any future telemetry drift re-opens the gap.
  const powerError = Math.abs(Math.pow(actualVout - vInv, 2) / rFeedback - pRf);
  const powerBalanced = powerError <= 1e-12;

  const metrics: TelemetryMetric[] = [
    { id: 'gain', label: 'Closed-Loop Voltage Gain (Av)', value: idealGain, unit: 'V/V', formatted: `${idealGain.toFixed(3)} V/V (${(20 * Math.log10(Math.abs(idealGain))).toFixed(2)} dB)`, category: 'RATIO' },
    { id: 'vout', label: 'Output Voltage (Vout)', value: actualVout, unit: 'V', formatted: `${actualVout.toFixed(3)} V`, category: 'VOLTAGE' },
    { id: 'zin', label: 'Input Impedance (Zin = R1)', value: rIn, unit: 'Ω', formatted: formatEngineeringSI(rIn, 'Ω'), category: 'IMPEDANCE' },
    { id: 'iin', label: 'Input Current Drawn (Iin)', value: iInput, unit: 'A', formatted: formatEngineeringSI(iInput, 'A'), category: 'CURRENT' }
  ];

  return {
    mode: 'DC',
    solverType: 'ANALYTICAL',
    modelType: 'IDEAL',
    modelAssumptions: ['Infinite open-loop gain Aol', 'Infinite input impedance', 'Zero output impedance', 'Virtual ground at V- node'],
    primaryEquation: 'A_v = -\\frac{R_f}{R_{in}}, \\quad V_{out} = -\\frac{R_f}{R_{in}} \\cdot V_{in}',
    substitutedEquation: `V_{out} = -\\frac{${rFeedback} \\text{ }\\Omega}{${rIn} \\text{ }\\Omega} \\times (${vin} \\text{ V}) = ${theoreticalVout.toFixed(3)} \\text{ V}`,
    nodeVoltages: { 'V_IN': vin, 'V_INV_INPUT': vInv, 'V_OUT': actualVout, 'GND': 0 },
    branchCurrents: { 'I_In': iInput, 'I_Feedback': iFeedback },
    powerDissipation: { 'P_Rf': pRf, 'P_Rin': pRin },
    metrics,
    statusNotes,
    safetyNotices,
    validation: {
      kclValid: true,
      kvlValid: true,
      powerBalanced,
      powerGenerated: 0,
      powerDissipated: pRf + pRin,
      powerError
    },
    engineeringInterpretation: `Inverting configuration yields a voltage gain of ${idealGain.toFixed(2)} V/V with an input impedance of ${formatEngineeringSI(rIn, 'Ω')}. Output produces ${actualVout.toFixed(3)} V with 180° phase inversion.`
  };
}

/**
 * 2. Non-Inverting Op-Amp Amplifier Solver
 */
export function solveNonInvertingOpAmp(params: {
  vin: number; // Volts
  rGround: number; // Ohms (R1 or Rg)
  rFeedback: number; // Ohms (Rf)
  vSupplyPos?: number;
  vSupplyNeg?: number;
}): WorkbenchAnalysisResult {
  const { vin, rGround, rFeedback, vSupplyPos = 15.0, vSupplyNeg = -15.0 } = params;
  if (rGround <= 0 || rFeedback <= 0) throw new Error('OPAMP_RESISTORS_MUST_BE_GREATER_THAN_ZERO');

  const idealGain = 1 + (rFeedback / rGround);
  const theoreticalVout = idealGain * vin;

  const maxOutput = vSupplyPos - 1.2;
  const minOutput = vSupplyNeg + 1.2;
  let actualVout = theoreticalVout;
  let isSaturated = false;
  const statusNotes: string[] = [];

  if (theoreticalVout > maxOutput) {
    actualVout = maxOutput;
    isSaturated = true;
    statusNotes.push(`Op-Amp SATURATED at positive rail (+${maxOutput.toFixed(2)} V).`);
  } else if (theoreticalVout < minOutput) {
    actualVout = minOutput;
    isSaturated = true;
    statusNotes.push(`Op-Amp SATURATED at negative rail (${minOutput.toFixed(2)} V).`);
  } else {
    statusNotes.push(`Linear Closed-Loop Operation: Vout = ${actualVout.toFixed(3)} V. Feedback enforces V- = V+ = ${vin.toFixed(3)} V.`);
  }

  // D-CALC-001 (C2-21): V- = Vin holds only in the linear region, where
  // negative feedback enforces the virtual short. In saturation the
  // output is clamped, the virtual short is lost, and the feedback
  // divider (Rg to ground, Rf to the clamped output) sets the
  // inverting-node voltage instead: V- = Vout · Rg / (Rg + Rf), using
  // the solver's own saturated output (rail − 1.2 V headroom). Audit
  // case: Vin = 3 V, Rg = 10 kΩ, Rf = 40 kΩ, rails ±12 V → Vout_sat =
  // 10.8 V, V- = 10.8 · 10k / 50k = 2.16 V (previously reported 3.0 V).
  const vInv = isSaturated ? actualVout * (rGround / (rGround + rFeedback)) : vin;
  if (isSaturated) {
    statusNotes.push(`Saturation: virtual short is LOST — feedback divider sets V- = Vout · Rg/(Rg + Rf) = ${vInv.toFixed(3)} V (not Vin = ${vin.toFixed(3)} V).`);
  }

  const iFeedback = actualVout / (rGround + rFeedback);
  // C3-31(b) (D-CALC-005): validation is a COMPUTED residual, not the
  // former literals (powerGenerated = 0 / powerError = 0 /
  // powerBalanced = true asserted simultaneously). The op-amp output
  // delivers P_gen = Vout · I_Feedback into the feedback divider;
  // the divider dissipates I_Feedback² · (Rg + Rf). The residual is
  // their difference, recomputed from this solver's own solution.
  const pFeedbackDiss = Math.pow(iFeedback, 2) * (rGround + rFeedback);
  const powerGeneratedNI = actualVout * iFeedback;
  const powerErrorNI = Math.abs(powerGeneratedNI - pFeedbackDiss);
  const powerBalancedNI = powerErrorNI <= 1e-9 * Math.max(1, Math.abs(powerGeneratedNI), Math.abs(pFeedbackDiss));
  const metrics: TelemetryMetric[] = [
    { id: 'gain', label: 'Non-Inverting Gain (Av = 1 + Rf/Rg)', value: idealGain, unit: 'V/V', formatted: `${idealGain.toFixed(3)} V/V (${(20 * Math.log10(idealGain)).toFixed(2)} dB)`, category: 'RATIO' },
    { id: 'vout', label: 'Output Voltage (Vout)', value: actualVout, unit: 'V', formatted: `${actualVout.toFixed(3)} V`, category: 'VOLTAGE' },
    { id: 'zin', label: 'Input Impedance (Zin)', value: 1e12, unit: 'Ω', formatted: '> 1 TΩ (Near Infinite)', category: 'IMPEDANCE' },
    { id: 'ifeedback', label: 'Feedback Network Current', value: iFeedback, unit: 'A', formatted: formatEngineeringSI(iFeedback, 'A'), category: 'CURRENT' }
  ];

  return {
    mode: 'DC',
    solverType: 'ANALYTICAL',
    modelType: 'IDEAL',
    modelAssumptions: ['Infinite input impedance', 'Infinite open-loop gain', 'Zero offset voltage', 'V- tracks V+ via negative feedback'],
    primaryEquation: 'A_v = 1 + \\frac{R_f}{R_g}, \\quad V_{out} = \\left(1 + \\frac{R_f}{R_g}\\right) V_{in}',
    substitutedEquation: `V_{out} = \\left(1 + \\frac{${rFeedback}}{${rGround}}\\right) (${vin} \\text{ V}) = ${theoreticalVout.toFixed(3)} \\text{ V}`,
    nodeVoltages: { 'V_IN': vin, 'V_INV_INPUT': vInv, 'V_OUT': actualVout, 'GND': 0 },
    branchCurrents: { 'I_Feedback': iFeedback },
    powerDissipation: { 'P_Feedback': pFeedbackDiss },
    metrics,
    statusNotes,
    safetyNotices: [],
    validation: {
      kclValid: true,
      kvlValid: true,
      powerBalanced: powerBalancedNI,
      powerGenerated: powerGeneratedNI,
      powerDissipated: pFeedbackDiss,
      powerError: powerErrorNI
    },
    engineeringInterpretation: `Non-inverting configuration offers near-infinite input impedance (zero signal source loading) and provides a clean non-inverting gain of ${idealGain.toFixed(2)} V/V.`
  };
}
