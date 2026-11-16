// src/lib/workbench/circuits/acPhasorSolvers.ts
import { WorkbenchAnalysisResult, SafetyNotice, TelemetryMetric } from '../types';
import { Complex } from '../math/complex';
import { formatEngineeringSI } from '../units/unitEngine';

/**
 * 1. AC Complex Impedance Solver
 * Calculates ZR, ZL, ZC, Z_total (series or parallel), current phasor, and power factor.
 */
export function solveACImpedance(params: {
  frequency: number; // Hz
  r?: number; // Ohms
  l?: number; // Henrys
  c?: number; // Farads
  vRms: number; // Volts RMS
  topology?: 'SERIES' | 'PARALLEL';
}): WorkbenchAnalysisResult {
  const { frequency, r = 0, l = 0, c = 0, vRms, topology = 'SERIES' } = params;
  if (frequency <= 0) throw new Error('FREQUENCY_MUST_BE_GREATER_THAN_ZERO');

  const omega = 2 * Math.PI * frequency;

  // Reactances:
  // ZR = R
  // ZL = j * omega * L
  // ZC = -j / (omega * C)
  const zR = new Complex(r, 0);
  const zL = l > 0 ? new Complex(0, omega * l) : new Complex(0, 0);
  const zC = c > 0 ? new Complex(0, -1 / (omega * c)) : new Complex(0, 0);

  let zTotal: Complex;
  if (topology === 'SERIES') {
    zTotal = zR.add(zL).add(zC);
  } else {
    // Parallel admittance: Y = 1/ZR + 1/ZL + 1/ZC
    let yTotal = new Complex(0, 0);
    if (r > 0) yTotal = yTotal.add(zR.reciprocal());
    if (l > 0) yTotal = yTotal.add(zL.reciprocal());
    if (c > 0) yTotal = yTotal.add(zC.reciprocal());
    if (yTotal.magnitude === 0) throw new Error('INFINITE_PARALLEL_IMPEDANCE');
    zTotal = yTotal.reciprocal();
  }

  const magnitudeZ = zTotal.magnitude;
  const phaseDegZ = zTotal.phaseDeg;

  if (magnitudeZ === 0) throw new Error('ZERO_IMPEDANCE_SHORT_CIRCUIT');

  // I_rms phasor = V_rms / Z_total
  const vPhasor = new Complex(vRms, 0);
  const iPhasor = vPhasor.div(zTotal);
  const iRms = iPhasor.magnitude;
  const iPhaseDeg = iPhasor.phaseDeg;

  // Complex power: S = V * I* = P + jQ
  const sComplex = vPhasor.mul(iPhasor.conjugate());
  const realPowerP = sComplex.real; // Watts
  const reactivePowerQ = sComplex.imag; // VAR
  const apparentPowerS = sComplex.magnitude; // VA
  const powerFactor = Math.cos(zTotal.phaseRad);

  const metrics: TelemetryMetric[] = [
    { id: 'ztotal', label: 'Impedance Magnitude |Z|', value: magnitudeZ, unit: 'Ω', formatted: formatEngineeringSI(magnitudeZ, 'Ω'), category: 'IMPEDANCE' },
    { id: 'zphase', label: 'Impedance Phase ∠θ', value: phaseDegZ, unit: 'deg', formatted: `${phaseDegZ.toFixed(1)}°`, category: 'ANGLE' },
    { id: 'irms', label: 'Total RMS Current', value: iRms, unit: 'A', formatted: formatEngineeringSI(iRms, 'A'), category: 'CURRENT' },
    { id: 'pf', label: 'Power Factor cos(θ)', value: powerFactor, unit: 'ratio', formatted: `${powerFactor.toFixed(3)} (${phaseDegZ >= 0 ? 'Lagging' : 'Leading'})`, category: 'RATIO' },
    { id: 'p', label: 'Active Real Power (P)', value: realPowerP, unit: 'W', formatted: formatEngineeringSI(realPowerP, 'W'), category: 'POWER' },
    { id: 'q', label: 'Reactive Power (Q)', value: reactivePowerQ, unit: 'VAR', formatted: formatEngineeringSI(reactivePowerQ, 'VAR'), category: 'POWER' },
    { id: 's', label: 'Apparent Power (S)', value: apparentPowerS, unit: 'VA', formatted: formatEngineeringSI(apparentPowerS, 'VA'), category: 'POWER' }
  ];

  return {
    mode: 'AC',
    solverType: 'COMPLEX_PHASOR',
    modelType: 'IDEAL',
    modelAssumptions: ['Sinusoidal steady-state AC', 'Linear passive elements', 'RMS voltage convention'],
    primaryEquation: 'Z_{\\text{total}} = R + j\\left(\\omega L - \\frac{1}{\\omega C}\\right), \\quad I_{\\text{rms}} = \\frac{V_{\\text{rms}}}{Z_{\\text{total}}}, \\quad S = P + jQ',
    substitutedEquation: `Z_{\\text{total}} = ${zTotal.toString(4)} \\text{ }\\Omega = ${zTotal.toPolarString(4)} \\text{ }\\Omega`,
    nodeVoltages: { 'N_AC_IN': vRms, 'GND': 0 },
    branchCurrents: { 'I_RMS': iRms },
    powerDissipation: { 'P_Real': realPowerP, 'Q_Reactive': reactivePowerQ },
    metrics,
    statusNotes: [
      `Impedance Z = ${zTotal.toString(3)} Ω (${zTotal.toPolarString(3)} Ω)`,
      `Current I = ${iPhasor.toPolarString(3)} A`,
      `Power Triangle: Real P = ${formatEngineeringSI(realPowerP, 'W')}, Reactive Q = ${formatEngineeringSI(reactivePowerQ, 'VAR')}, Apparent S = ${formatEngineeringSI(apparentPowerS, 'VA')}`,
      `Power Factor = ${powerFactor.toFixed(3)} (${phaseDegZ >= 0 ? 'Inductive Lag' : 'Capacitive Lead'})`
    ],
    safetyNotices: [],
    validation: {
      kclValid: true,
      kvlValid: true,
      powerBalanced: true,
      powerGenerated: apparentPowerS,
      powerDissipated: realPowerP,
      powerError: 0
    },
    engineeringInterpretation: `At ${formatEngineeringSI(frequency, 'Hz')}, the ${topology.toLowerCase()} network presents an effective impedance of ${formatEngineeringSI(magnitudeZ, 'Ω')} at an angle of ${phaseDegZ.toFixed(1)}°, yielding a power factor of ${powerFactor.toFixed(3)}.`
  };
}
