/**
 * OP-AMP ENGINEERING CALCULATOR ENGINE (CHAPTER 7 — 5 INTERACTIVE CALCULATORS)
 * Pure, deterministic, range-validated functions mirroring the MOSFET engine style.
 *  1. Inverting amplifier gain + ideal output + saturation (clipping) check
 *  2. Non-inverting gain + closed-loop bandwidth (GBW) + slew / full-power bandwidth check
 *  3. Differential amplifier (general 4-resistor formula + matched-pair verdict)
 *  4. Integrator ramp: slope, output at time t, time to saturation
 *  5. Schmitt trigger thresholds + hysteresis width (feedback-divider formula)
 *
 * FACTS DISCIPLINE: the golden rules (virtual earth, no input current) are
 * approximations that hold only while the output is inside its swing limits
 * and the signal is inside the closed-loop bandwidth and slew capability.
 * Every engine here therefore reports the LIMIT CHECK alongside the ideal
 * answer — an ideal output the device cannot reach is reported as clipped.
 */
export interface OpCalcStep { label: string; formulaLatex: string; valueDisplay: string; }
export interface OpCalcBaseResult {
  valid: boolean; error?: string; warnings: string[]; assumptions: string[]; limitations: string[]; steps: OpCalcStep[];
}
function pos(n: number): boolean { return Number.isFinite(n) && n > 0; }
function nonNeg(n: number): boolean { return Number.isFinite(n) && n >= 0; }
function clip(v: number, hi: number, lo: number): number { return Math.min(hi, Math.max(lo, v)); }

// 1. Inverting amplifier
export interface InvertingAmpResult extends OpCalcBaseResult {
  gain: number; gainDb: number; idealOutputV: number; actualOutputV: number; clipped: boolean; inputImpedanceOhms: number;
}
export function calculateInvertingAmplifier(p: {
  rinOhms: number; rfOhms: number; vinV: number; vSatPositiveV: number; vSatNegativeV: number;
}): InvertingAmpResult {
  const warnings: string[] = [];
  const assumptions = [
    'Ideal closed-loop model: the feedback holds the inverting node at virtual earth (0 V, because the non-inverting input is grounded), so all of Vin appears across Rin and all of that current flows through Rf. Gain = -Rf/Rin and the stage input impedance is Rin itself.',
    'Saturation limits are entered as the OUTPUT SWING the chosen part actually reaches on your supplies (e.g. an LM358-class output on +/-12 V reaches roughly +10.5 V toward the positive side, not the rail) — the engine clips the ideal answer at those entered limits and says so.',
  ];
  const limitations = [
    'Bandwidth and slew are not checked here — Calculator 2 audits them. Input offset voltage and bias current add a DC output error (Lesson 5) not included in this ideal gain answer.',
    'Rf/Rin above ~100 in one stage invites offset, noise and bandwidth trouble; cascade two moderate stages instead (Lesson 3).',
  ];
  const bad: InvertingAmpResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], gain: 0, gainDb: 0, idealOutputV: 0, actualOutputV: 0, clipped: false, inputImpedanceOhms: 0 };
  if (!pos(p.rinOhms) || !pos(p.rfOhms) || !Number.isFinite(p.vinV) || !pos(p.vSatPositiveV) || !pos(p.vSatNegativeV)) {
    return { ...bad, error: 'Rin and Rf must be > 0; Vin must be finite; both saturation magnitudes must be > 0.' };
  }
  const gain = -p.rfOhms / p.rinOhms;
  const gainDb = 20 * Math.log10(Math.abs(gain));
  const ideal = gain * p.vinV;
  const actual = clip(ideal, p.vSatPositiveV, -p.vSatNegativeV);
  const clipped = actual !== ideal;
  if (clipped) warnings.push(`Ideal output ${ideal.toFixed(3)} V exceeds the entered swing limits (+${p.vSatPositiveV} V / -${p.vSatNegativeV} V): the real output CLIPS at ${actual.toFixed(3)} V and the virtual earth collapses while it is clipped. Lower the gain or the input, or raise the supplies.`);
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Closed-loop gain', formulaLatex: 'A_v = -\\frac{R_f}{R_{in}}', valueDisplay: `${gain.toPrecision(4)} (${gainDb.toFixed(2)} dB)` },
      { label: 'Ideal output (virtual-earth model)', formulaLatex: 'V_{out} = A_v V_{in}', valueDisplay: `${ideal.toPrecision(4)} V` },
      { label: 'Saturation check against entered swing limits', formulaLatex: 'V_{out,real} = \\text{clip}(V_{out},\\; -V_{sat-},\\; +V_{sat+})', valueDisplay: `${actual.toPrecision(4)} V${clipped ? ' — CLIPPED' : ' — inside limits'}` },
    ],
    gain, gainDb, idealOutputV: ideal, actualOutputV: actual, clipped, inputImpedanceOhms: p.rinOhms,
  };
}

// 2. Non-inverting amplifier + GBW + slew / full-power bandwidth
export interface NonInvertingResult extends OpCalcBaseResult {
  gain: number; gainDb: number; idealOutputPeakV: number; clipped: boolean;
  closedLoopBandwidthHz: number; requiredSlewVPerUs: number; fullPowerBandwidthHz: number; slewOk: boolean;
}
export function calculateNonInvertingBandwidthSlew(p: {
  r1Ohms: number; rfOhms: number; vinPeakV: number; signalFreqHz: number;
  gbwHz: number; slewRateVPerUs: number; vSatPositiveV: number; vSatNegativeV: number;
}): NonInvertingResult {
  const warnings: string[] = [];
  const assumptions = [
    'Noise gain of the non-inverting stage is 1 + Rf/R1 (this is also its signal gain). Closed-loop bandwidth = GBW / noise gain for a single-pole (dominant-pole compensated) op-amp — the standard first estimate.',
    'A sine output of peak Vpk needs slew rate SR >= 2 x pi x f x Vpk at its steepest point; equivalently the full-power bandwidth FPBW = SR / (2 x pi x Vpk) is the highest frequency at which that peak output can be reproduced undistorted.',
  ];
  const limitations = [
    'GBW is a typical-class datasheet figure (LM358 ~1 MHz class, TL072 ~3 MHz class): treat the bandwidth answer as an estimate with margin, not a guarantee.',
    'Distortion rises well before the -3 dB bandwidth and before hard slew limiting; precision work keeps f well inside both limits.',
  ];
  const bad: NonInvertingResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], gain: 0, gainDb: 0, idealOutputPeakV: 0, clipped: false, closedLoopBandwidthHz: 0, requiredSlewVPerUs: 0, fullPowerBandwidthHz: 0, slewOk: false };
  if (!pos(p.r1Ohms) || !nonNeg(p.rfOhms) || !pos(p.vinPeakV) || !pos(p.signalFreqHz) || !pos(p.gbwHz) || !pos(p.slewRateVPerUs) || !pos(p.vSatPositiveV) || !pos(p.vSatNegativeV)) {
    return { ...bad, error: 'R1, Vin(pk), frequency, GBW, slew rate and both saturation magnitudes must be > 0; Rf must be >= 0.' };
  }
  const gain = 1 + p.rfOhms / p.r1Ohms;
  const gainDb = 20 * Math.log10(gain);
  const voutPk = gain * p.vinPeakV;
  const clipped = voutPk > p.vSatPositiveV || voutPk > p.vSatNegativeV;
  const bw = p.gbwHz / gain;
  const srReqVPerS = 2 * Math.PI * p.signalFreqHz * voutPk;
  const srReq = srReqVPerS / 1e6;
  const fpbw = (p.slewRateVPerUs * 1e6) / (2 * Math.PI * voutPk);
  const slewOk = srReq <= p.slewRateVPerUs;
  if (clipped) warnings.push(`Output peak ${voutPk.toFixed(3)} V exceeds the entered swing limits: the stage clips regardless of bandwidth or slew. Reduce gain or input first.`);
  if (p.signalFreqHz > bw) warnings.push(`Signal frequency ${(p.signalFreqHz / 1e3).toFixed(1)} kHz is beyond the closed-loop bandwidth ${(bw / 1e3).toFixed(1)} kHz: gain has already rolled off there — the GBW limit, not the resistor ratio, is in charge.`);
  if (!slewOk) warnings.push(`Required slew ${srReq.toFixed(3)} V/us exceeds the part's ${p.slewRateVPerUs} V/us: the output will slew-limit into a triangle-like wave. Full-power bandwidth at this output peak is only ${(fpbw / 1e3).toFixed(2)} kHz.`);
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Non-inverting gain (noise gain)', formulaLatex: 'A_v = 1 + \\frac{R_f}{R_1}', valueDisplay: `${gain.toPrecision(4)} (${gainDb.toFixed(2)} dB)` },
      { label: 'Ideal output peak + swing check', formulaLatex: 'V_{out,pk} = A_v V_{in,pk}', valueDisplay: `${voutPk.toPrecision(4)} V pk${clipped ? ' — EXCEEDS SWING (clips)' : ' — inside swing'}` },
      { label: 'Closed-loop bandwidth from GBW', formulaLatex: 'f_{-3dB} = \\frac{GBW}{A_v}', valueDisplay: `${bw.toPrecision(4)} Hz` },
      { label: 'Slew needed at the signal frequency', formulaLatex: 'SR_{req} = 2\\pi f V_{out,pk}', valueDisplay: `${srReq.toPrecision(4)} V/us (part: ${p.slewRateVPerUs} V/us)` },
      { label: 'Full-power bandwidth', formulaLatex: 'f_{FP} = \\frac{SR}{2\\pi V_{out,pk}}', valueDisplay: `${fpbw.toPrecision(4)} Hz` },
    ],
    gain, gainDb, idealOutputPeakV: voutPk, clipped, closedLoopBandwidthHz: bw, requiredSlewVPerUs: srReq, fullPowerBandwidthHz: fpbw, slewOk,
  };
}

// 3. Differential amplifier (4-resistor, general formula)
export interface DifferentialAmpResult extends OpCalcBaseResult {
  differentialGain: number; outputV: number; commonModeOutputV: number; matched: boolean;
}
export function calculateDifferentialAmplifier(p: {
  r1Ohms: number; r2Ohms: number; r3Ohms: number; r4Ohms: number; vPlusV: number; vMinusV: number;
}): DifferentialAmpResult {
  const warnings: string[] = [];
  const assumptions = [
    'General 4-resistor difference amplifier by superposition: Vout = (1 + R2/R1) x (R4/(R3 + R4)) x V+ - (R2/R1) x V-. Only when the ratios match (R2/R1 = R4/R3) does this collapse to Vout = (R2/R1)(V+ - V-) with zero common-mode gain.',
    'Differential gain reported here is R2/R1 (the inverting-side ratio); the output is computed with the full general formula so ratio mismatch shows up honestly as common-mode output.',
  ];
  const limitations = [
    'Resistor tolerance converts directly into CMRR loss: 1% ratio mismatch limits CMRR to roughly 34 dB class no matter how good the op-amp is (Lesson 5) — matched networks or an instrumentation amplifier are the fix.',
    'Input impedance is finite and unequal on the two sides (R1 on the inverting side, R3 + R4 on the other) and loads the source; high source impedance unbalances the ratios further.',
  ];
  const bad: DifferentialAmpResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], differentialGain: 0, outputV: 0, commonModeOutputV: 0, matched: false };
  if (!pos(p.r1Ohms) || !pos(p.r2Ohms) || !pos(p.r3Ohms) || !pos(p.r4Ohms) || !Number.isFinite(p.vPlusV) || !Number.isFinite(p.vMinusV)) {
    return { ...bad, error: 'All four resistors must be > 0; both input voltages must be finite.' };
  }
  const ratioInv = p.r2Ohms / p.r1Ohms;
  const ratioNonInv = p.r4Ohms / p.r3Ohms;
  const matched = Math.abs(ratioInv - ratioNonInv) < 1e-9;
  const vout = (1 + ratioInv) * (p.r4Ohms / (p.r3Ohms + p.r4Ohms)) * p.vPlusV - ratioInv * p.vMinusV;
  const vcm = (p.vPlusV + p.vMinusV) / 2;
  const vcmOut = (1 + ratioInv) * (p.r4Ohms / (p.r3Ohms + p.r4Ohms)) * vcm - ratioInv * vcm;
  if (!matched) warnings.push(`Ratios do NOT match (R2/R1 = ${ratioInv.toPrecision(4)} vs R4/R3 = ${ratioNonInv.toPrecision(4)}): a pure common-mode input of ${vcm.toPrecision(4)} V alone would produce ${vcmOut.toPrecision(4)} V at the output. Match the ratios (or trim) before blaming the op-amp's CMRR.`);
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Ratio check', formulaLatex: '\\frac{R_2}{R_1} \\;\\text{vs}\\; \\frac{R_4}{R_3}', valueDisplay: `${ratioInv.toPrecision(4)} vs ${ratioNonInv.toPrecision(4)} — ${matched ? 'MATCHED' : 'MISMATCHED'}` },
      { label: 'Output (general superposition formula)', formulaLatex: 'V_{out} = \\left(1 + \\frac{R_2}{R_1}\\right)\\frac{R_4}{R_3 + R_4} V_+ - \\frac{R_2}{R_1} V_-', valueDisplay: `${vout.toPrecision(4)} V` },
      { label: 'Common-mode-only output (both inputs at Vcm)', formulaLatex: 'V_{out,CM} = V_{out}\\big|_{V_+ = V_- = V_{cm}}', valueDisplay: `${vcmOut.toPrecision(4)} V` },
    ],
    differentialGain: ratioInv, outputV: vout, commonModeOutputV: vcmOut, matched,
  };
}

// 4. Integrator ramp
export interface IntegratorResult extends OpCalcBaseResult {
  timeConstantS: number; slopeVPerS: number; idealOutputV: number; actualOutputV: number; clipped: boolean; timeToSaturateS: number;
}
export function calculateIntegratorRamp(p: {
  rOhms: number; cFarads: number; vinV: number; timeS: number; initialOutputV: number; vSatPositiveV: number; vSatNegativeV: number;
}): IntegratorResult {
  const warnings: string[] = [];
  const assumptions = [
    'Ideal integrator with a DC (step) input: the input current Vin/R flows entirely into C (virtual earth), so the output ramps linearly at -Vin/(R x C) from the initial output voltage. Sign: a positive input ramps the output DOWN.',
    'Saturation magnitudes are the swing the part actually reaches on your supplies; once the ramp hits a limit it stops there (and the virtual earth is lost) until the capacitor is reset or the input reverses.',
  ];
  const limitations = [
    'A real integrator drifts: input offset voltage and bias current integrate too, so practical circuits add a large resistor across C (lossy integrator) or a reset switch — and accept the low-frequency error that resistor causes (Lesson 6).',
    'Capacitor leakage and dielectric absorption bend long ramps; film capacitors are the honest choice for timing-grade integration.',
  ];
  const bad: IntegratorResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], timeConstantS: 0, slopeVPerS: 0, idealOutputV: 0, actualOutputV: 0, clipped: false, timeToSaturateS: 0 };
  if (!pos(p.rOhms) || !pos(p.cFarads) || !Number.isFinite(p.vinV) || !nonNeg(p.timeS) || !Number.isFinite(p.initialOutputV) || !pos(p.vSatPositiveV) || !pos(p.vSatNegativeV)) {
    return { ...bad, error: 'R and C must be > 0; time must be >= 0; voltages finite; both saturation magnitudes > 0.' };
  }
  const tau = p.rOhms * p.cFarads;
  const slope = -p.vinV / tau;
  const ideal = p.initialOutputV + slope * p.timeS;
  const actual = clip(ideal, p.vSatPositiveV, -p.vSatNegativeV);
  const clipped = actual !== ideal;
  let tSat = Infinity;
  if (p.initialOutputV > p.vSatPositiveV || p.initialOutputV < -p.vSatNegativeV) {
    // Already at/beyond a swing limit at t = 0: the stage starts saturated.
    tSat = 0;
  } else if (slope > 0) tSat = (p.vSatPositiveV - p.initialOutputV) / slope;
  else if (slope < 0) tSat = (-p.vSatNegativeV - p.initialOutputV) / slope;
  if (!(tSat >= 0)) tSat = Infinity;
  if (clipped) warnings.push(tSat === 0
    ? 'The output already starts at or beyond the swing limit at t = 0 ms (starts saturated) and stays clipped — reset the capacitor or bring the initial output inside the swing range before integrating.'
    : `The ramp reaches the swing limit at t = ${(tSat * 1000).toFixed(3)} ms and stays clipped — the entered time is beyond saturation. Reset the capacitor or reverse the input before that moment in a real design.`);
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Time constant', formulaLatex: '\\tau = R C', valueDisplay: `${tau.toPrecision(4)} s` },
      { label: 'Ramp slope', formulaLatex: '\\frac{dV_{out}}{dt} = -\\frac{V_{in}}{R C}', valueDisplay: `${slope.toPrecision(4)} V/s` },
      { label: 'Ideal output at time t', formulaLatex: 'V_{out}(t) = V_{out}(0) - \\frac{V_{in}}{R C} t', valueDisplay: `${ideal.toPrecision(4)} V` },
      { label: 'Saturation audit', formulaLatex: 't_{sat} = \\frac{V_{sat} - V_{out}(0)}{\\text{slope}}', valueDisplay: Number.isFinite(tSat) ? `${(tSat * 1000).toPrecision(4)} ms to the rail; output now ${actual.toPrecision(4)} V${clipped ? ' (CLIPPED)' : ''}` : 'No ramp (zero input) — output holds' },
    ],
    timeConstantS: tau, slopeVPerS: slope, idealOutputV: ideal, actualOutputV: actual, clipped, timeToSaturateS: tSat,
  };
}

// 5. Schmitt trigger thresholds (feedback to the non-inverting input, reference on the inverting input)
export interface SchmittResult extends OpCalcBaseResult {
  upperThresholdV: number; lowerThresholdV: number; hysteresisWidthV: number; thresholdForPositiveOutputV: number; thresholdForNegativeOutputV: number;
}
export function calculateSchmittThresholds(p: {
  r1Ohms: number; rfOhms: number; vRefV: number; vSatPositiveV: number; vSatNegativeV: number;
}): SchmittResult {
  const warnings: string[] = [];
  const assumptions = [
    'Non-inverting Schmitt topology: the input reaches the (+) node through R1, the output feeds back to the same node through Rf, and the (-) input sits at Vref. The (+) node voltage is the superposition of input and output, and switching happens when it crosses Vref.',
    'Solving the superposition at the switching instant gives the input threshold for each output state: Vth = Vref x (1 + R1/Rf) - Vout x (R1/Rf). Positive feedback is what makes the two thresholds differ — that difference is the hysteresis width, the circuit\'s noise immunity.',
  ];
  const limitations = [
    'Saturation voltages are the part\'s REAL swing on your supplies (an LM358 high output sits ~1.5 V below the positive rail class), so thresholds are asymmetric on single supplies — enter both magnitudes honestly.',
    'A comparator (e.g. LM393) is usually the better Schmitt device: faster, with an open-collector output that needs a pull-up (Lesson 4). An op-amp used as a comparator is slow to leave saturation.',
  ];
  const bad: SchmittResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], upperThresholdV: 0, lowerThresholdV: 0, hysteresisWidthV: 0, thresholdForPositiveOutputV: 0, thresholdForNegativeOutputV: 0 };
  if (!pos(p.r1Ohms) || !pos(p.rfOhms) || !Number.isFinite(p.vRefV) || !pos(p.vSatPositiveV) || !pos(p.vSatNegativeV)) {
    return { ...bad, error: 'R1 and Rf must be > 0; Vref must be finite; both saturation magnitudes must be > 0.' };
  }
  const ratio = p.r1Ohms / p.rfOhms;
  const centre = p.vRefV * (1 + ratio);
  const thPosOut = centre - p.vSatPositiveV * ratio;
  const thNegOut = centre + p.vSatNegativeV * ratio;
  const upper = Math.max(thPosOut, thNegOut);
  const lower = Math.min(thPosOut, thNegOut);
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Divider ratio (feedback strength)', formulaLatex: '\\beta = \\frac{R_1}{R_f}', valueDisplay: `${ratio.toPrecision(4)}` },
      { label: 'Threshold while output is POSITIVE (input falling trips here)', formulaLatex: 'V_{th} = V_{ref}\\left(1 + \\frac{R_1}{R_f}\\right) - V_{sat+}\\frac{R_1}{R_f}', valueDisplay: `${thPosOut.toPrecision(4)} V` },
      { label: 'Threshold while output is NEGATIVE (input rising trips here)', formulaLatex: 'V_{th} = V_{ref}\\left(1 + \\frac{R_1}{R_f}\\right) + V_{sat-}\\frac{R_1}{R_f}', valueDisplay: `${thNegOut.toPrecision(4)} V` },
      { label: 'Hysteresis width (noise immunity)', formulaLatex: 'V_{H} = V_{th,upper} - V_{th,lower}', valueDisplay: `${(upper - lower).toPrecision(4)} V (band ${lower.toPrecision(4)} V to ${upper.toPrecision(4)} V)` },
    ],
    upperThresholdV: upper, lowerThresholdV: lower, hysteresisWidthV: upper - lower, thresholdForPositiveOutputV: thPosOut, thresholdForNegativeOutputV: thNegOut,
  };
}
