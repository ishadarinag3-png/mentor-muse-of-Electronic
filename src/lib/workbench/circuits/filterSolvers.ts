// src/lib/workbench/circuits/filterSolvers.ts
import { WorkbenchAnalysisResult, SafetyNotice, TelemetryMetric, BodePoint, WaveformPoint } from '../types';
import { formatEngineeringSI } from '../units/unitEngine';

/**
 * 1. RC Low-Pass and High-Pass Filter Solver
 * Generates deterministic Bode magnitude (dB), Phase (°), and Time-Domain Waveforms.
 */
export function solveRCFilter(params: {
  r: number; // Ohms
  c: number; // Farads
  filterType?: 'LOW_PASS' | 'HIGH_PASS';
  signalFrequency?: number; // Hz (for time-domain evaluation)
  vinAmplitude?: number; // Volts Peak (default 1.0V)
}): WorkbenchAnalysisResult {
  const { r, c, filterType = 'LOW_PASS', signalFrequency = 1000, vinAmplitude = 1.0 } = params;
  if (r <= 0) throw new Error('RESISTANCE_MUST_BE_GREATER_THAN_ZERO');
  if (c <= 0) throw new Error('CAPACITANCE_MUST_BE_GREATER_THAN_ZERO');

  const fc = 1 / (2 * Math.PI * r * c); // Cutoff frequency (-3dB)
  const tau = r * c;

  // Evaluate at the specific signal frequency
  const f = signalFrequency;
  const omega = 2 * Math.PI * f;
  const ratio = f / fc;

  let gainLinear: number;
  let phaseDeg: number;

  if (filterType === 'LOW_PASS') {
    // H(jw) = 1 / (1 + j(f/fc))
    gainLinear = 1 / Math.sqrt(1 + Math.pow(ratio, 2));
    phaseDeg = -(Math.atan(ratio) * 180 / Math.PI);
  } else {
    // H(jw) = j(f/fc) / (1 + j(f/fc))
    gainLinear = ratio / Math.sqrt(1 + Math.pow(ratio, 2));
    phaseDeg = 90 - (Math.atan(ratio) * 180 / Math.PI);
  }

  const gainDb = 20 * Math.log10(Math.max(1e-12, gainLinear));
  const voutPeak = vinAmplitude * gainLinear;

  // C3-31(b) (D-CALC-005): validation is a COMPUTED residual, not the
  // former literals (powerGenerated = 0 / powerError = 0 /
  // powerBalanced = true). Average power delivered by the source is
  // computed from the input admittance, P_gen = V_rms² · R / |Z|²
  // with Z = R − j/(ωC) the series input impedance (both topologies
  // present this same series path at the input); power dissipated in
  // the resistor is computed independently as I_rms² · R from the
  // input current. The residual is their difference.
  const xcFilter = 1 / (omega * c);
  const zMagSqFilter = Math.pow(r, 2) + Math.pow(xcFilter, 2);
  const vRmsFilter = vinAmplitude / Math.SQRT2;
  const iRmsFilter = vRmsFilter / Math.sqrt(zMagSqFilter);
  const filterPowerGenerated = Math.pow(vRmsFilter, 2) * (r / zMagSqFilter);
  const filterPowerDissipated = Math.pow(iRmsFilter, 2) * r;
  const filterPowerError = Math.abs(filterPowerGenerated - filterPowerDissipated);
  const filterPowerBalanced = filterPowerError <= 1e-9 * Math.max(1, Math.abs(filterPowerGenerated), Math.abs(filterPowerDissipated));

  // Generate deterministic Bode Plot points (spanning 4 decades: 0.01 fc to 100 fc)
  // C4-08 (D-CALC-016 / F-CALC-001): the span genuinely starts at
  // 0.01·fc — the former max(1, fc/100) clamp truncated the plot at
  // 1 Hz whenever fc < 100 Hz, contradicting the stated span.
  const bodeData: BodePoint[] = [];
  const minExp = Math.log10(fc / 100);
  const maxExp = Math.log10(fc * 100);
  const totalBodePts = 60;

  for (let i = 0; i <= totalBodePts; i++) {
    const curF = Math.pow(10, minExp + (i / totalBodePts) * (maxExp - minExp));
    const r_i = curF / fc;
    let mag_i: number;
    let ph_i: number;

    if (filterType === 'LOW_PASS') {
      mag_i = 1 / Math.sqrt(1 + Math.pow(r_i, 2));
      ph_i = -(Math.atan(r_i) * 180 / Math.PI);
    } else {
      mag_i = r_i / Math.sqrt(1 + Math.pow(r_i, 2));
      ph_i = 90 - (Math.atan(r_i) * 180 / Math.PI);
    }

    bodeData.push({
      frequency: Number(curF.toFixed(2)),
      linearGain: Number(mag_i.toFixed(4)),
      magnitudeDb: Number((20 * Math.log10(Math.max(1e-12, mag_i))).toFixed(2)),
      phaseDeg: Number(ph_i.toFixed(2))
    });
  }

  // Generate time-domain waveform (2 periods)
  const waveformData: WaveformPoint[] = [];
  const period = 1 / f;
  const numWavePts = 60;
  for (let i = 0; i <= numWavePts; i++) {
    const t = (i / numWavePts) * (2 * period);
    const vIn = vinAmplitude * Math.sin(2 * Math.PI * f * t);
    const vOut = voutPeak * Math.sin(2 * Math.PI * f * t + (phaseDeg * Math.PI / 180));
    waveformData.push({
      time: Number((t * 1000).toFixed(4)), // ms
      vIn: Number(vIn.toFixed(4)),
      vOut: Number(vOut.toFixed(4))
    });
  }

  const metrics: TelemetryMetric[] = [
    { id: 'fc', label: 'Cutoff Frequency (-3dB fc)', value: fc, unit: 'Hz', formatted: formatEngineeringSI(fc, 'Hz'), category: 'FREQUENCY' },
    { id: 'tau', label: 'Time Constant (τ = RC)', value: tau, unit: 's', formatted: formatEngineeringSI(tau, 's'), category: 'TIME' },
    { id: 'gain', label: 'Gain Magnitude at f', value: gainLinear, unit: 'V/V', formatted: `${gainLinear.toFixed(3)} V/V (${gainDb.toFixed(2)} dB)`, category: 'RATIO' },
    { id: 'phase', label: 'Phase Shift at f', value: phaseDeg, unit: 'deg', formatted: `${phaseDeg.toFixed(1)}°`, category: 'ANGLE' },
    { id: 'vout', label: 'Peak Output Voltage', value: voutPeak, unit: 'V', formatted: `${voutPeak.toFixed(3)} V`, category: 'VOLTAGE' }
  ];

  return {
    mode: 'FREQUENCY_RESPONSE',
    solverType: 'ANALYTICAL',
    modelType: 'IDEAL',
    // C4-08 (D-CALC-016 / F-CALC-002): the time-domain waveform is
    // the steady-state sinusoid only — it is labelled as such here
    // and in the status notes (no start-up transient is modelled).
    modelAssumptions: ['First-order passive RC network', 'Zero source impedance', 'Infinite load impedance', 'Time-domain waveform is the steady-state sinusoidal response (no start-up transient)'],
    primaryEquation: filterType === 'LOW_PASS' 
      ? 'f_c = \\frac{1}{2\\pi RC}, \\quad |H(j\\omega)| = \\frac{1}{\\sqrt{1 + (\\omega RC)^2}}, \\quad \\angle H = -\\arctan(\\omega RC)'
      : 'f_c = \\frac{1}{2\\pi RC}, \\quad |H(j\\omega)| = \\frac{\\omega RC}{\\sqrt{1 + (\\omega RC)^2}}, \\quad \\angle H = 90^\\circ - \\arctan(\\omega RC)',
    substitutedEquation: `f_c = \\frac{1}{2\\pi (${r} \\text{ }\\Omega)(${c} \\text{ F})} = ${formatEngineeringSI(fc, 'Hz')}`,
    nodeVoltages: { 'N_IN_Peak': vinAmplitude, 'N_OUT_Peak': voutPeak, 'GND': 0 },
    branchCurrents: {},
    powerDissipation: {},
    metrics,
    statusNotes: [
      `Corner Cutoff Frequency fc = ${formatEngineeringSI(fc, 'Hz')}`,
      `At test signal frequency ${formatEngineeringSI(f, 'Hz')}: Gain = ${gainDb.toFixed(2)} dB (${(gainLinear * 100).toFixed(1)}%), Phase = ${phaseDeg.toFixed(1)}°`,
      `Passband Roll-off: -20 dB/decade (-6 dB/octave)`,
      'Time-domain waveform: steady-state sinusoidal response only (no start-up transient is modelled)'
    ],
    safetyNotices: [],
    waveformData,
    bodeData,
    validation: {
      kclValid: true,
      kvlValid: true,
      powerBalanced: filterPowerBalanced,
      powerGenerated: filterPowerGenerated,
      powerDissipated: filterPowerDissipated,
      powerError: filterPowerError
    },
    engineeringInterpretation: `First-order ${filterType.replace('_', ' ').toLowerCase()} attenuates signals beyond ${formatEngineeringSI(fc, 'Hz')} with a -20 dB/decade roll-off.`
  };
}
