// src/lib/workbench/circuits/acPhasorSolvers.ts
import { WorkbenchAnalysisResult, SafetyNotice, TelemetryMetric, ElementPhasor } from '../types';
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

  // I-CALC-001 (C3): per-element phasors — the phasor division that
  // is the teaching point of this solver. Series: every element
  // carries the common series current, so V_element = I · Z_element.
  // Parallel: every branch sits across the source voltage, so
  // I_branch = V / Z_branch. Only elements actually present
  // (R > 0, L > 0, C > 0) are reported.
  const elementDefs: { element: 'R' | 'L' | 'C'; z: Complex; present: boolean }[] = [
    { element: 'R', z: zR, present: r > 0 },
    { element: 'L', z: zL, present: l > 0 },
    { element: 'C', z: zC, present: c > 0 }
  ];
  const elementPhasors: ElementPhasor[] = [];
  for (const def of elementDefs) {
    if (!def.present) continue;
    let vElem: Complex;
    let iElem: Complex;
    if (topology === 'SERIES') {
      iElem = iPhasor;
      vElem = iPhasor.mul(def.z);
    } else {
      vElem = vPhasor;
      iElem = vPhasor.div(def.z);
    }
    elementPhasors.push({
      element: def.element,
      voltageMagnitude: vElem.magnitude,
      voltagePhaseDeg: vElem.phaseDeg,
      voltageReal: vElem.real,
      voltageImag: vElem.imag,
      currentMagnitude: iElem.magnitude,
      currentPhaseDeg: iElem.phaseDeg,
      currentReal: iElem.real,
      currentImag: iElem.imag
    });
  }

  // C3-31(b) (D-CALC-005): validation is a COMPUTED residual, not the
  // former literals (powerError = 0 / powerBalanced = true asserted
  // while Gen showed apparent S against Diss real P). Real power
  // delivered by the source (Re{S = V·I*}) is checked against the
  // real power dissipated in the resistive element, recomputed
  // independently from the element solution: series P = |I|²·R,
  // parallel P = |V|²/R.
  const pDissipatedCalc = topology === 'SERIES'
    ? Math.pow(iRms, 2) * r
    : (r > 0 ? Math.pow(vRms, 2) / r : 0);
  const powerErrorAC = Math.abs(realPowerP - pDissipatedCalc);
  const powerBalancedAC = powerErrorAC <= 1e-6 * Math.max(1, Math.abs(realPowerP), Math.abs(pDissipatedCalc));

  // C3-31(g) (M-CALC-001 / I-CALC-003): the >50 V RMS safety notice
  // pattern the Ohm's-law solver already uses (solveOhmsLaw), applied
  // to this solver's RMS source voltage. The Workbench renders
  // result.safetyNotices generically, so the notice displays on the
  // AC surface with no UI change.
  const safetyNotices: SafetyNotice[] = [];
  if (Math.abs(vRms) > 50) {
    safetyNotices.push({
      severity: 'WARNING',
      hazard: 'HIGH_VOLTAGE_HAZARD',
      message: `Operating voltage (${vRms} V RMS) exceeds safe extra-low voltage (<50 V).`,
      recommendation: 'Use insulated probe leads and ensure supply is turned off before touching terminals.'
    });
  }

  const metrics: TelemetryMetric[] = [
    { id: 'ztotal', label: 'Impedance Magnitude |Z|', value: magnitudeZ, unit: 'Ω', formatted: formatEngineeringSI(magnitudeZ, 'Ω'), category: 'IMPEDANCE' },
    { id: 'zphase', label: 'Impedance Phase ∠θ', value: phaseDegZ, unit: 'deg', formatted: `${phaseDegZ.toFixed(1)}°`, category: 'ANGLE' },
    { id: 'irms', label: 'Total RMS Current', value: iRms, unit: 'A', formatted: formatEngineeringSI(iRms, 'A'), category: 'CURRENT' },
    { id: 'pf', label: 'Power Factor cos(θ)', value: powerFactor, unit: 'ratio', formatted: `${powerFactor.toFixed(3)} (${phaseDegZ >= 0 ? 'Lagging' : 'Leading'})`, category: 'RATIO' },
    { id: 'p', label: 'Active Real Power (P)', value: realPowerP, unit: 'W', formatted: formatEngineeringSI(realPowerP, 'W'), category: 'POWER' },
    { id: 'q', label: 'Reactive Power (Q)', value: reactivePowerQ, unit: 'VAR', formatted: formatEngineeringSI(reactivePowerQ, 'VAR'), category: 'POWER' },
    { id: 's', label: 'Apparent Power (S)', value: apparentPowerS, unit: 'VA', formatted: formatEngineeringSI(apparentPowerS, 'VA'), category: 'POWER' }
  ];

  // I-CALC-001: surface the per-element phasors as telemetry too.
  for (const ep of elementPhasors) {
    metrics.push(
      { id: `phasor_v_${ep.element.toLowerCase()}`, label: `Element Voltage Phasor (V_${ep.element})`, value: ep.voltageMagnitude, unit: 'V', formatted: `${formatEngineeringSI(ep.voltageMagnitude, 'V')} ∠ ${ep.voltagePhaseDeg.toFixed(1)}°`, category: 'VOLTAGE' },
      { id: `phasor_i_${ep.element.toLowerCase()}`, label: `Element Current Phasor (I_${ep.element})`, value: ep.currentMagnitude, unit: 'A', formatted: `${formatEngineeringSI(ep.currentMagnitude, 'A')} ∠ ${ep.currentPhaseDeg.toFixed(1)}°`, category: 'CURRENT' }
    );
  }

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
    safetyNotices,
    elementPhasors,
    validation: {
      kclValid: true,
      kvlValid: true,
      powerBalanced: powerBalancedAC,
      powerGenerated: realPowerP,
      powerDissipated: pDissipatedCalc,
      powerError: powerErrorAC
    },
    engineeringInterpretation: `At ${formatEngineeringSI(frequency, 'Hz')}, the ${topology.toLowerCase()} network presents an effective impedance of ${formatEngineeringSI(magnitudeZ, 'Ω')} at an angle of ${phaseDegZ.toFixed(1)}°, yielding a power factor of ${powerFactor.toFixed(3)}.`
  };
}
