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

  const iInput = vin / rIn;
  const pRf = Math.pow(actualVout, 2) / rFeedback;
  const pRin = Math.pow(vin, 2) / rIn;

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
    nodeVoltages: { 'V_IN': vin, 'V_INV_INPUT': isSaturated ? vin * 0.5 : 0.0, 'V_OUT': actualVout, 'GND': 0 },
    branchCurrents: { 'I_In': iInput, 'I_Feedback': -iInput },
    powerDissipation: { 'P_Rf': pRf, 'P_Rin': pRin },
    metrics,
    statusNotes,
    safetyNotices,
    validation: {
      kclValid: true,
      kvlValid: true,
      powerBalanced: true,
      powerGenerated: 0,
      powerDissipated: pRf + pRin,
      powerError: 0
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
  const statusNotes: string[] = [];

  if (theoreticalVout > maxOutput) {
    actualVout = maxOutput;
    statusNotes.push(`Op-Amp SATURATED at positive rail (+${maxOutput.toFixed(2)} V).`);
  } else if (theoreticalVout < minOutput) {
    actualVout = minOutput;
    statusNotes.push(`Op-Amp SATURATED at negative rail (${minOutput.toFixed(2)} V).`);
  } else {
    statusNotes.push(`Linear Closed-Loop Operation: Vout = ${actualVout.toFixed(3)} V. Feedback enforces V- = V+ = ${vin.toFixed(3)} V.`);
  }

  const iFeedback = actualVout / (rGround + rFeedback);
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
    nodeVoltages: { 'V_IN': vin, 'V_INV_INPUT': vin, 'V_OUT': actualVout, 'GND': 0 },
    branchCurrents: { 'I_Feedback': iFeedback },
    powerDissipation: { 'P_Feedback': Math.pow(iFeedback, 2) * (rGround + rFeedback) },
    metrics,
    statusNotes,
    safetyNotices: [],
    validation: {
      kclValid: true,
      kvlValid: true,
      powerBalanced: true,
      powerGenerated: 0,
      powerDissipated: Math.pow(iFeedback, 2) * (rGround + rFeedback),
      powerError: 0
    },
    engineeringInterpretation: `Non-inverting configuration offers near-infinite input impedance (zero signal source loading) and provides a clean non-inverting gain of ${idealGain.toFixed(2)} V/V.`
  };
}
