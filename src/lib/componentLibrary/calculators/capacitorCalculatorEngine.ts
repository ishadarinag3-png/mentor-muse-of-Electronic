/**
 * CAPACITOR ENGINEERING CALCULATOR ENGINE (CHAPTER 2 — 14 INTERACTIVE CALCULATORS)
 *
 * Pure, deterministic, range-validated mathematical calculation functions for:
 *  1. Capacitance, Charge & Voltage (Q = CV & Parallel-Plate C = ε0·εr·A/d)
 *  2. Stored Electrostatic Energy (E = ½CV² = ½QV = Q²/(2C))
 *  3. RC Time-Constant & 1τ..5τ Settling (τ = RC)
 *  4. Capacitor Charging & Discharging Waveforms (v_C(t), i_C(t))
 *  5. Capacitive Reactance & Real Impedance (X_C = 1/(2πfC), |Z|)
 *  6. AC Sinusoidal & Pulse dV/dt Current (I_rms = 2πfC·V_rms, I_pulse = C·dV/dt)
 *  7. Series Capacitor Network & Voltage Sharing (C_eq, ideal vs leakage division)
 *  8. Parallel Capacitor Bank (C_eq, total charge, combined ESR)
 *  9. RC Filter Cutoff Frequency, Gain & Phase (f_c = 1/(2πRC), dB, φ)
 * 10. Power-Supply Ripple Voltage Estimator (Half-wave, Full-wave, Buck ΔV)
 * 11. Series/Parallel Capacitor Bank Energy & Voltage Rating
 * 12. Power Supply Hold-Up Time & Minimum Bulk Capacitance (t_hold = ½C(V_nom² - V_min²)/P)
 * 13. RLC Resonance & Capacitor Self-Resonant Frequency (f_0 = 1/(2π√(LC)), Q)
 * 14. ESR Ripple-Current Joule Heating & Arrhenius Lifetime Estimator (P_ESR = I_rms²·ESR)
 */

export interface CapacitorCalcStep {
  label: string;
  formulaLatex: string;
  valueDisplay: string;
}

export interface CapacitorCalcBaseResult {
  valid: boolean;
  error?: string;
  warnings: string[];
  assumptions: string[];
  limitations: string[];
  steps: CapacitorCalcStep[];
}

function isPositiveFinite(n: number): boolean {
  return Number.isFinite(n) && n > 0;
}

function isNonNegativeFinite(n: number): boolean {
  return Number.isFinite(n) && n >= 0;
}

export function formatCapacitanceUnit(cFarads: number): string {
  if (!Number.isFinite(cFarads) || cFarads <= 0) return '0 F';
  if (cFarads >= 1) return `${cFarads.toPrecision(4)} F`;
  if (cFarads >= 1e-3) return `${(cFarads * 1e3).toPrecision(4)} mF`;
  if (cFarads >= 1e-6) return `${(cFarads * 1e6).toPrecision(4)} µF`;
  if (cFarads >= 1e-9) return `${(cFarads * 1e9).toPrecision(4)} nF`;
  return `${(cFarads * 1e12).toPrecision(4)} pF`;
}

// ============================================================================
// 1. Capacitance, Charge & Voltage Calculator (Q = CV)
// ============================================================================
export interface CapChargeVoltageResult extends CapacitorCalcBaseResult {
  capacitanceF: number;
  voltageV: number;
  chargeC: number;
  chargeMicroC: number;
  parallelPlatePf?: number;
}

export function calculateCapacitanceChargeVoltage(params: {
  solveFor: 'Q' | 'C' | 'V';
  capacitanceUf?: number;
  voltageV?: number;
  chargeMicroC?: number;
  dielectricEr?: number;
  plateAreaMm2?: number;
  plateSeparationUm?: number;
}): CapChargeVoltageResult {
  const warnings: string[] = [];
  const assumptions = [
    'Assumes a linear, voltage-independent dielectric (e.g., C0G/NP0 ceramic, film, or electrolytic well below rated voltage).',
    'Steady-state DC charge accumulation on conductors with negligible leakage current.',
  ];
  const limitations = [
    'Class 2 ferroelectric ceramics (X7R, X5R, Y5V) lose 30%–80% of their nominal capacitance as DC bias voltage approaches rated voltage, making Q(V) nonlinear.',
  ];

  let cF = (params.capacitanceUf ?? 0) * 1e-6;
  let v = params.voltageV ?? 0;
  let qC = (params.chargeMicroC ?? 0) * 1e-6;

  if (params.solveFor === 'Q') {
    if (!isPositiveFinite(cF)) {
      return { valid: false, error: 'Capacitance C must be a finite number greater than 0 µF.', warnings, assumptions, limitations, steps: [], capacitanceF: 0, voltageV: 0, chargeC: 0, chargeMicroC: 0 };
    }
    if (!isNonNegativeFinite(v)) {
      return { valid: false, error: 'Voltage V must be a non-negative finite number.', warnings, assumptions, limitations, steps: [], capacitanceF: 0, voltageV: 0, chargeC: 0, chargeMicroC: 0 };
    }
    qC = cF * v;
  } else if (params.solveFor === 'C') {
    if (!isPositiveFinite(v)) {
      return { valid: false, error: 'Voltage V must be greater than 0 V to solve for C = Q / V.', warnings, assumptions, limitations, steps: [], capacitanceF: 0, voltageV: 0, chargeC: 0, chargeMicroC: 0 };
    }
    if (!isPositiveFinite(qC)) {
      return { valid: false, error: 'Charge Q must be greater than 0 µC.', warnings, assumptions, limitations, steps: [], capacitanceF: 0, voltageV: 0, chargeC: 0, chargeMicroC: 0 };
    }
    cF = qC / v;
  } else {
    if (!isPositiveFinite(cF)) {
      return { valid: false, error: 'Capacitance C must be greater than 0 µF to solve for V = Q / C.', warnings, assumptions, limitations, steps: [], capacitanceF: 0, voltageV: 0, chargeC: 0, chargeMicroC: 0 };
    }
    if (!isNonNegativeFinite(qC)) {
      return { valid: false, error: 'Charge Q must be a non-negative finite number.', warnings, assumptions, limitations, steps: [], capacitanceF: 0, voltageV: 0, chargeC: 0, chargeMicroC: 0 };
    }
    v = qC / cF;
  }

  if (v > 50) {
    warnings.push('High DC voltage (> 50 V): Verify capacitor rated voltage margin (at least 1.5×–2× for electrolytics/ceramics) and shock safety.');
  }

  let parallelPlatePf: number | undefined;
  const steps: CapacitorCalcStep[] = [
    {
      label: 'Charge–Capacitance–Voltage Fundamental Law',
      formulaLatex: 'Q = C \\cdot V \\iff C = \\frac{Q}{V} \\iff V = \\frac{Q}{C}',
      valueDisplay: `C = ${formatCapacitanceUnit(cF)}, V = ${v.toPrecision(4)} V, Q = ${(qC * 1e6).toPrecision(4)} µC`,
    },
  ];

  if (
    params.dielectricEr &&
    params.plateAreaMm2 &&
    params.plateSeparationUm &&
    isPositiveFinite(params.dielectricEr) &&
    isPositiveFinite(params.plateAreaMm2) &&
    isPositiveFinite(params.plateSeparationUm)
  ) {
    const eps0 = 8.8541878128e-12;
    const areaM2 = params.plateAreaMm2 * 1e-6;
    const dM = params.plateSeparationUm * 1e-6;
    const cGeomF = (eps0 * params.dielectricEr * areaM2) / dM;
    parallelPlatePf = cGeomF * 1e12;
    steps.push({
      label: 'Parallel-Plate Geometric Capacitance',
      formulaLatex: 'C_{\\text{plate}} = \\frac{\\varepsilon_0 \\varepsilon_r A}{d}',
      valueDisplay: `${parallelPlatePf.toPrecision(4)} pF`,
    });
  }

  return {
    valid: true,
    warnings,
    assumptions,
    limitations,
    steps,
    capacitanceF: cF,
    voltageV: v,
    chargeC: qC,
    chargeMicroC: qC * 1e6,
    parallelPlatePf,
  };
}

// ============================================================================
// 2. Stored Electrostatic Energy Calculator (E = ½CV²)
// ============================================================================
export interface StoredEnergyResult extends CapacitorCalcBaseResult {
  energyJoules: number;
  energyMillijoules: number;
  chargeCoulombs: number;
  equivalentWattSeconds: number;
  hazardClassification: 'Safe Low Energy' | 'Caution (> 0.5 J)' | 'Lethal / High-Energy Hazard (> 10 J or > 60 V)';
}

export function calculateStoredCapacitorEnergy(params: {
  capacitanceUf: number;
  voltageV: number;
}): StoredEnergyResult {
  const warnings: string[] = [];
  const assumptions = [
    'Capacitance C is constant over the charging voltage range 0 to V.',
    'Internal ESR energy dissipation during discharge is not subtracted from total stored electrostatic energy.',
  ];
  const limitations = [
    'Stored energy E = ½CV² is finite energy (Joules = Watt-seconds), NOT continuous power generation.',
    'In Class 2 MLCCs under high DC bias, actual stored energy is E = ∫ V·C(V) dV, which can be less than 50% of ½·C_nominal·V².',
  ];

  if (!isPositiveFinite(params.capacitanceUf)) {
    return {
      valid: false,
      error: 'Capacitance C must be greater than 0 µF.',
      warnings,
      assumptions,
      limitations,
      steps: [],
      energyJoules: 0,
      energyMillijoules: 0,
      chargeCoulombs: 0,
      equivalentWattSeconds: 0,
      hazardClassification: 'Safe Low Energy',
    };
  }
  if (!isNonNegativeFinite(params.voltageV)) {
    return {
      valid: false,
      error: 'Voltage V must be 0 V or greater.',
      warnings,
      assumptions,
      limitations,
      steps: [],
      energyJoules: 0,
      energyMillijoules: 0,
      chargeCoulombs: 0,
      equivalentWattSeconds: 0,
      hazardClassification: 'Safe Low Energy',
    };
  }

  const cF = params.capacitanceUf * 1e-6;
  const v = params.voltageV;
  const qC = cF * v;
  const eJ = 0.5 * cF * v * v;

  let hazardClassification: StoredEnergyResult['hazardClassification'] = 'Safe Low Energy';
  if (eJ >= 10 || v >= 60) {
    hazardClassification = 'Lethal / High-Energy Hazard (> 10 J or > 60 V)';
    warnings.push(
      `HIGH ENERGY / VOLTAGE HAZARD (${eJ.toFixed(2)} J at ${v} V): Mandatory permanent bleeder resistor and insulated discharge tool required before probing.`,
    );
  } else if (eJ >= 0.5) {
    hazardClassification = 'Caution (> 0.5 J)';
    warnings.push(
      `Spark / Arc Hazard (${eJ.toFixed(2)} J): Never discharge by shorting terminals with a screwdriver; discharge through a power resistor.`,
    );
  }

  return {
    valid: true,
    warnings,
    assumptions,
    limitations,
    steps: [
      {
        label: 'Stored Charge Q',
        formulaLatex: 'Q = C \\cdot V',
        valueDisplay: `${(qC * 1e3).toPrecision(4)} mC`,
      },
      {
        label: 'Stored Electrostatic Energy E',
        formulaLatex: 'E = \\frac{1}{2} C V^2 = \\frac{1}{2} Q V',
        valueDisplay: `${eJ.toPrecision(4)} J (${(eJ * 1e3).toPrecision(4)} mJ)`,
      },
    ],
    energyJoules: eJ,
    energyMillijoules: eJ * 1e3,
    chargeCoulombs: qC,
    equivalentWattSeconds: eJ,
    hazardClassification,
  };
}

// ============================================================================
// 3. RC Time-Constant Calculator (τ = RC)
// ============================================================================
export interface RcTimeConstantResult extends CapacitorCalcBaseResult {
  tauSeconds: number;
  tauMilliseconds: number;
  time1TauMs: number;
  time2TauMs: number;
  time3TauMs: number;
  time5TauMs: number;
  riseTime10To90Ms: number;
  cutoffFreqHz: number;
}

export function calculateRcTimeConstant(params: {
  resistanceOhms: number;
  capacitanceUf: number;
}): RcTimeConstantResult {
  const warnings: string[] = [];
  const assumptions = [
    'Series resistor R and capacitor C are linear and time-invariant.',
    'Voltage source has zero output impedance (or R_source is included in R).',
  ];
  const limitations = [
    'If capacitor leakage resistance R_leak is comparable to R (e.g. R > 1 MΩ with an electrolytic capacitor), the capacitor will never charge to full supply voltage.',
  ];

  if (!isPositiveFinite(params.resistanceOhms)) {
    return {
      valid: false,
      error: 'Resistance R must be greater than 0 Ω.',
      warnings,
      assumptions,
      limitations,
      steps: [],
      tauSeconds: 0,
      tauMilliseconds: 0,
      time1TauMs: 0,
      time2TauMs: 0,
      time3TauMs: 0,
      time5TauMs: 0,
      riseTime10To90Ms: 0,
      cutoffFreqHz: 0,
    };
  }
  if (!isPositiveFinite(params.capacitanceUf)) {
    return {
      valid: false,
      error: 'Capacitance C must be greater than 0 µF.',
      warnings,
      assumptions,
      limitations,
      steps: [],
      tauSeconds: 0,
      tauMilliseconds: 0,
      time1TauMs: 0,
      time2TauMs: 0,
      time3TauMs: 0,
      time5TauMs: 0,
      riseTime10To90Ms: 0,
      cutoffFreqHz: 0,
    };
  }

  const r = params.resistanceOhms;
  const cF = params.capacitanceUf * 1e-6;
  const tauS = r * cF;
  const tauMs = tauS * 1e3;
  const fcHz = 1 / (2 * Math.PI * r * cF);

  if (r > 1e6 && params.capacitanceUf >= 10) {
    warnings.push(
      'High resistance (> 1 MΩ) with large capacitance (≥ 10 µF): Electrolytic leakage current I_leak can stall charging below target voltage. Prefer film or C0G/X7R capacitors.',
    );
  }

  return {
    valid: true,
    warnings,
    assumptions,
    limitations,
    steps: [
      {
        label: 'RC Time Constant τ',
        formulaLatex: '\\tau = R \\cdot C',
        valueDisplay: `${tauS.toPrecision(4)} s (${tauMs.toPrecision(4)} ms)`,
      },
      {
        label: '10% to 90% Rise Time t_r',
        formulaLatex: 't_r = \\tau \\ln(9) \\approx 2.197 \\tau',
        valueDisplay: `${(tauMs * Math.log(9)).toPrecision(4)} ms`,
      },
      {
        label: '5τ Complete Settling Time (99.33% charged)',
        formulaLatex: 't_{5\\tau} = 5 R C',
        valueDisplay: `${(5 * tauMs).toPrecision(4)} ms`,
      },
    ],
    tauSeconds: tauS,
    tauMilliseconds: tauMs,
    time1TauMs: tauMs,
    time2TauMs: 2 * tauMs,
    time3TauMs: 3 * tauMs,
    time5TauMs: 5 * tauMs,
    riseTime10To90Ms: tauMs * Math.log(9),
    cutoffFreqHz: fcHz,
  };
}

// ============================================================================
// 4. Capacitor Charging & Discharging Calculator
// ============================================================================
export interface RcChargeDischargeResult extends CapacitorCalcBaseResult {
  tauSeconds: number;
  voltageAtTimeV: number;
  currentAtTimeMa: number;
  initialPeakCurrentMa: number;
  percentComplete: number;
}

export function calculateRcChargeDischarge(params: {
  mode: 'charging' | 'discharging';
  supplyOrInitialVoltageV: number;
  resistanceOhms: number;
  capacitanceUf: number;
  elapsedTimeMs: number;
}): RcChargeDischargeResult {
  const warnings: string[] = [];
  const assumptions = [
    'Charging mode assumes initial capacitor voltage V_0 = 0 V and step source V_S applied at t = 0.',
    'Discharging mode assumes capacitor starts at V_0 and discharges into resistor R to 0 V.',
  ];
  const limitations = [
    'Real switches exhibit contact bounce or finite turn-on rise time; capacitor ESR adds a small initial voltage jump I_0 · ESR.',
  ];

  if (!isPositiveFinite(params.supplyOrInitialVoltageV)) {
    return { valid: false, error: 'Supply / Initial Voltage V must be > 0 V.', warnings, assumptions, limitations, steps: [], tauSeconds: 0, voltageAtTimeV: 0, currentAtTimeMa: 0, initialPeakCurrentMa: 0, percentComplete: 0 };
  }
  if (!isPositiveFinite(params.resistanceOhms)) {
    return { valid: false, error: 'Resistance R must be > 0 Ω.', warnings, assumptions, limitations, steps: [], tauSeconds: 0, voltageAtTimeV: 0, currentAtTimeMa: 0, initialPeakCurrentMa: 0, percentComplete: 0 };
  }
  if (!isPositiveFinite(params.capacitanceUf)) {
    return { valid: false, error: 'Capacitance C must be > 0 µF.', warnings, assumptions, limitations, steps: [], tauSeconds: 0, voltageAtTimeV: 0, currentAtTimeMa: 0, initialPeakCurrentMa: 0, percentComplete: 0 };
  }
  if (!isNonNegativeFinite(params.elapsedTimeMs)) {
    return { valid: false, error: 'Elapsed time t must be ≥ 0 ms.', warnings, assumptions, limitations, steps: [], tauSeconds: 0, voltageAtTimeV: 0, currentAtTimeMa: 0, initialPeakCurrentMa: 0, percentComplete: 0 };
  }

  const v0 = params.supplyOrInitialVoltageV;
  const r = params.resistanceOhms;
  const cF = params.capacitanceUf * 1e-6;
  const tS = params.elapsedTimeMs * 1e-3;
  const tauS = r * cF;
  const expFactor = Math.exp(-tS / tauS);
  const i0A = v0 / r;

  let vT: number;
  let iTA: number;
  let pct: number;

  if (params.mode === 'charging') {
    vT = v0 * (1 - expFactor);
    iTA = i0A * expFactor;
    pct = (1 - expFactor) * 100;
  } else {
    vT = v0 * expFactor;
    iTA = -i0A * expFactor;
    pct = (1 - expFactor) * 100;
  }

  const peakPowerW = v0 * i0A;
  if (peakPowerW > 0.5) {
    warnings.push(
      `Instantaneous peak power in R at t = 0+ is ${peakPowerW.toFixed(2)} W (I_0 = ${(i0A * 1e3).toFixed(1)} mA). Ensure resistor pulse energy rating exceeds ½CV² = ${(0.5 * cF * v0 * v0).toFixed(3)} J.`,
    );
  }

  return {
    valid: true,
    warnings,
    assumptions,
    limitations,
    steps: [
      {
        label: 'Time Constant τ = R · C',
        formulaLatex: '\\tau = R \\cdot C',
        valueDisplay: `${(tauS * 1e3).toPrecision(4)} ms (t / τ = ${(tS / tauS).toFixed(3)})`,
      },
      {
        label: params.mode === 'charging' ? 'Charging Voltage v_C(t)' : 'Discharging Voltage v_C(t)',
        formulaLatex:
          params.mode === 'charging'
            ? 'v_C(t) = V_S\\left(1 - e^{-t/(RC)}\\right)'
            : 'v_C(t) = V_0\\,e^{-t/(RC)}',
        valueDisplay: `${vT.toPrecision(4)} V`,
      },
      {
        label: 'Instantaneous Current i_C(t)',
        formulaLatex: 'i_C(t) = \\pm\\frac{V_0}{R}e^{-t/(RC)}',
        valueDisplay: `${(iTA * 1e3).toPrecision(4)} mA`,
      },
    ],
    tauSeconds: tauS,
    voltageAtTimeV: vT,
    currentAtTimeMa: iTA * 1e3,
    initialPeakCurrentMa: i0A * 1e3,
    percentComplete: pct,
  };
}

// ============================================================================
// 5. Capacitive Reactance & Impedance Calculator (X_C = 1 / (2πfC))
// ============================================================================
export interface CapacitiveReactanceResult extends CapacitorCalcBaseResult {
  reactanceOhms: number;
  inductiveReactanceOhms: number;
  netReactanceOhms: number;
  impedanceMagnitudeOhms: number;
  phaseAngleDeg: number;
  selfResonantFreqHz?: number;
}

export function calculateCapacitiveReactance(params: {
  frequencyHz: number;
  capacitanceUf: number;
  esrOhms?: number;
  eslNh?: number;
}): CapacitiveReactanceResult {
  const warnings: string[] = [];
  const assumptions = [
    'Steady-state sinusoidal AC excitation at single frequency f.',
    'Series lumped model Z(f) = ESR + j(X_L - X_C).',
  ];
  const limitations = [
    'Above the Self-Resonant Frequency (SRF), parasitic package/lead inductance ESL dominates and the device behaves as an inductor rather than a capacitor.',
  ];

  if (!isPositiveFinite(params.frequencyHz)) {
    return { valid: false, error: 'Frequency f must be > 0 Hz (at DC f = 0 Hz, ideal X_C → ∞).', warnings, assumptions, limitations, steps: [], reactanceOhms: 0, inductiveReactanceOhms: 0, netReactanceOhms: 0, impedanceMagnitudeOhms: 0, phaseAngleDeg: -90 };
  }
  if (!isPositiveFinite(params.capacitanceUf)) {
    return { valid: false, error: 'Capacitance C must be > 0 µF.', warnings, assumptions, limitations, steps: [], reactanceOhms: 0, inductiveReactanceOhms: 0, netReactanceOhms: 0, impedanceMagnitudeOhms: 0, phaseAngleDeg: -90 };
  }
  // C3L-05(a) / D-LIBC-002: ESR and ESL must be validated, never silently
  // clamped. Math.max(0, NaN) propagates NaN into a "valid" result, and
  // clamping a negative ESR/ESL to 0 silently answers for a different
  // (non-physical) component. Reject non-finite or negative values instead.
  if (params.esrOhms !== undefined && !isNonNegativeFinite(params.esrOhms)) {
    return { valid: false, error: 'ESR must be a finite number ≥ 0 Ω (a negative or non-numeric ESR is not a physical capacitor).', warnings, assumptions, limitations, steps: [], reactanceOhms: 0, inductiveReactanceOhms: 0, netReactanceOhms: 0, impedanceMagnitudeOhms: 0, phaseAngleDeg: -90 };
  }
  if (params.eslNh !== undefined && !isNonNegativeFinite(params.eslNh)) {
    return { valid: false, error: 'ESL must be a finite number ≥ 0 nH (a negative or non-numeric ESL is not a physical capacitor).', warnings, assumptions, limitations, steps: [], reactanceOhms: 0, inductiveReactanceOhms: 0, netReactanceOhms: 0, impedanceMagnitudeOhms: 0, phaseAngleDeg: -90 };
  }

  const f = params.frequencyHz;
  const cF = params.capacitanceUf * 1e-6;
  const esr = params.esrOhms ?? 0;
  const eslH = (params.eslNh ?? 0) * 1e-9;

  const xC = 1 / (2 * Math.PI * f * cF);
  const xL = 2 * Math.PI * f * eslH;
  const xNet = xL - xC;
  const zMag = Math.hypot(esr, xNet);
  const phaseDeg = (Math.atan2(xNet, esr) * 180) / Math.PI;

  let srfHz: number | undefined;
  if (eslH > 0) {
    srfHz = 1 / (2 * Math.PI * Math.sqrt(eslH * cF));
    if (f >= srfHz) {
      warnings.push(
        `Operating frequency (${(f / 1e6).toFixed(2)} MHz) exceeds Self-Resonant Frequency f_SRF = ${(srfHz / 1e6).toFixed(2)} MHz! The capacitor is now INDUCTIVE (X_L > X_C).`,
      );
    }
  }

  return {
    valid: true,
    warnings,
    assumptions,
    limitations,
    steps: [
      {
        label: 'Ideal Capacitive Reactance X_C',
        formulaLatex: 'X_C = \\frac{1}{2\\pi f C}',
        valueDisplay: `${xC.toPrecision(4)} Ω`,
      },
      {
        label: 'Total Complex Impedance Magnitude |Z|',
        formulaLatex: '|Z| = \\sqrt{\\text{ESR}^2 + (X_L - X_C)^2}',
        valueDisplay: `${zMag.toPrecision(4)} Ω (Phase φ = ${phaseDeg.toFixed(1)}°)`,
      },
    ],
    reactanceOhms: xC,
    inductiveReactanceOhms: xL,
    netReactanceOhms: xNet,
    impedanceMagnitudeOhms: zMag,
    phaseAngleDeg: phaseDeg,
    selfResonantFreqHz: srfHz,
  };
}

// ============================================================================
// 6. AC Current & dV/dt Pulse Current Calculator
// ============================================================================
export interface CapacitorAcCurrentResult extends CapacitorCalcBaseResult {
  reactanceOhms: number;
  acRmsCurrentAmps: number;
  acPeakCurrentAmps: number;
  reactivePowerVar: number;
  pulseCurrentAmps?: number;
}

export function calculateCapacitorAcCurrent(params: {
  voltageRmsV: number;
  frequencyHz: number;
  capacitanceUf: number;
  dvDtVoltsPerUs?: number;
}): CapacitorAcCurrentResult {
  const warnings: string[] = [];
  const assumptions = [
    'Pure sinusoidal voltage V_rms at frequency f with negligible ESR.',
    'Current leads voltage by 90° in an ideal capacitor; reactive power Q_VAR oscillates back and forth without net dissipation.',
  ];
  const limitations = [
    'Non-sinusoidal switching waveforms contain high-order harmonics that dramatically increase RMS current above fundamental 2πfC·V_rms.',
  ];

  if (!isPositiveFinite(params.voltageRmsV) || !isPositiveFinite(params.frequencyHz) || !isPositiveFinite(params.capacitanceUf)) {
    return {
      valid: false,
      error: 'V_rms, frequency f, and capacitance C must all be greater than 0.',
      warnings,
      assumptions,
      limitations,
      steps: [],
      reactanceOhms: 0,
      acRmsCurrentAmps: 0,
      acPeakCurrentAmps: 0,
      reactivePowerVar: 0,
    };
  }

  const cF = params.capacitanceUf * 1e-6;
  const xC = 1 / (2 * Math.PI * params.frequencyHz * cF);
  const iRms = params.voltageRmsV / xC;
  const iPeak = iRms * Math.SQRT2;
  const qVar = params.voltageRmsV * iRms;

  let pulseCurrentAmps: number | undefined;
  const steps: CapacitorCalcStep[] = [
    {
      label: 'Capacitive Reactance X_C',
      formulaLatex: 'X_C = \\frac{1}{2\\pi f C}',
      valueDisplay: `${xC.toPrecision(4)} Ω`,
    },
    {
      label: 'Sinusoidal RMS Current I_rms',
      formulaLatex: 'I_{\\text{rms}} = \\frac{V_{\\text{rms}}}{X_C} = 2\\pi f C V_{\\text{rms}}',
      valueDisplay: `${iRms.toPrecision(4)} A (${(iRms * 1e3).toPrecision(4)} mA)`,
    },
    {
      label: 'Reactive Power Q (Volt-Amperes Reactive)',
      formulaLatex: 'Q_{\\text{VAR}} = V_{\\text{rms}} I_{\\text{rms}} = \\omega C V_{\\text{rms}}^2',
      valueDisplay: `${qVar.toPrecision(4)} VAR`,
    },
  ];

  if (params.dvDtVoltsPerUs && isPositiveFinite(params.dvDtVoltsPerUs)) {
    // C [F] * (V / us) = C [uF] * (V / us) [Amps]
    pulseCurrentAmps = params.capacitanceUf * params.dvDtVoltsPerUs;
    steps.push({
      label: 'Slew-Rate Transient Current I_pulse = C (dV/dt)',
      formulaLatex: 'I_{\\text{pulse}} = C \\frac{dV}{dt}',
      valueDisplay: `${pulseCurrentAmps.toPrecision(4)} A`,
    });
  } else if (params.dvDtVoltsPerUs !== undefined) {
    warnings.push(
      `The dV/dt value (${params.dvDtVoltsPerUs} V/µs) was ignored: the pulse-current step needs a positive, finite slew rate.`,
    );
  }

  return {
    valid: true,
    warnings,
    assumptions,
    limitations,
    steps,
    reactanceOhms: xC,
    acRmsCurrentAmps: iRms,
    acPeakCurrentAmps: iPeak,
    reactivePowerVar: qVar,
    pulseCurrentAmps,
  };
}

// ============================================================================
// 7. Series Capacitor Network & Voltage-Sharing Calculator
// ============================================================================
export interface SeriesCapacitorResult extends CapacitorCalcBaseResult {
  equivalentCapacitanceUf: number;
  totalChargeMicroC: number;
  capacitorVoltages: { index: number; capacitanceUf: number; voltageV: number; percentOfTotal: number }[];
  recommendedBalancingResistorKohm?: number;
}

export function calculateSeriesCapacitors(params: {
  capacitancesUf: number[];
  totalVoltageV: number;
  maxLeakageDiffMicroA?: number;
  maxImbalanceVolts?: number;
}): SeriesCapacitorResult {
  const warnings: string[] = [];
  const assumptions = [
    'Initial transient AC/step voltage division is inversely proportional to capacitance: V_k = Q / C_k.',
    'Steady-state DC voltage division is governed by leakage resistance R_leak, requiring parallel balancing resistors for series electrolytics or supercapacitors.',
  ];
  const limitations = [
    'Without parallel balancing resistors, differences in DC leakage current will force one series capacitor to exceed its rated voltage.',
  ];

  // FA-063: never silently drop an entry — a mistyped value must not
  // produce a confident answer for a different circuit.
  const badSeriesIdx = params.capacitancesUf.findIndex((c) => !isPositiveFinite(c));
  if (badSeriesIdx >= 0) {
    return {
      valid: false,
      error: `Entry ${badSeriesIdx + 1} (${params.capacitancesUf[badSeriesIdx]} µF) is not a positive capacitance — every entry must be a positive finite value.`,
      warnings,
      assumptions,
      limitations,
      steps: [],
      equivalentCapacitanceUf: 0,
      totalChargeMicroC: 0,
      capacitorVoltages: [],
    };
  }
  const validCaps = params.capacitancesUf.filter((c) => isPositiveFinite(c));
  if (validCaps.length < 2) {
    return {
      valid: false,
      error: 'Provide at least 2 positive capacitor values (µF) in series.',
      warnings,
      assumptions,
      limitations,
      steps: [],
      equivalentCapacitanceUf: 0,
      totalChargeMicroC: 0,
      capacitorVoltages: [],
    };
  }
  if (!isNonNegativeFinite(params.totalVoltageV)) {
    return {
      valid: false,
      error: 'Total applied voltage must be ≥ 0 V.',
      warnings,
      assumptions,
      limitations,
      steps: [],
      equivalentCapacitanceUf: 0,
      totalChargeMicroC: 0,
      capacitorVoltages: [],
    };
  }

  const invSum = validCaps.reduce((acc, c) => acc + 1 / c, 0);
  const cEqUf = 1 / invSum;
  const qMicroC = cEqUf * params.totalVoltageV;

  const capacitorVoltages = validCaps.map((c, idx) => {
    const vK = qMicroC / c;
    return {
      index: idx + 1,
      capacitanceUf: c,
      voltageV: vK,
      percentOfTotal: params.totalVoltageV > 0 ? (vK / params.totalVoltageV) * 100 : 0,
    };
  });

  const minCap = Math.min(...validCaps);
  const maxCap = Math.max(...validCaps);
  if (maxCap / minCap > 1.2) {
    warnings.push(
      `Unequal series capacitances (${minCap} µF vs. ${maxCap} µF): The smallest capacitor (${minCap} µF) bears the highest voltage (${(qMicroC / minCap).toFixed(2)} V)!`,
    );
  }

  let recommendedBalancingResistorKohm: number | undefined;
  let balancingStep: CapacitorCalcStep | undefined;
  if (params.maxImbalanceVolts !== undefined && !isPositiveFinite(params.maxImbalanceVolts)) {
    return {
      valid: false,
      error: 'Maximum imbalance ΔV_max, when provided, must be a finite number greater than 0 V.',
      warnings,
      assumptions,
      limitations,
      steps: [],
      equivalentCapacitanceUf: 0,
      totalChargeMicroC: 0,
      capacitorVoltages: [],
    };
  }
  if (params.totalVoltageV > 0) {
    const vPerStage = params.totalVoltageV / validCaps.length;
    const iLeakDiffUa = params.maxLeakageDiffMicroA && params.maxLeakageDiffMicroA > 0 ? params.maxLeakageDiffMicroA : 50;
    // C3L-05(c) / J-LIBC-003 — balancing rule aligned to the lesson's
    // leakage-current derivation (wc-cap-05). KCL at the series midpoint:
    // V_1/R + I_leak,1 = V_2/R + I_leak,2, so with V_1 = V_stage + δ and
    // V_2 = V_stage − δ, the imbalance is δ = R_bal·ΔI_leak / 2, giving the
    // exact bound R_bal ≤ 2·ΔV_max / ΔI_leak. The former engine rule
    // R = 0.1·V_stage/ΔI_leak is that same bound with ΔV_max silently set
    // to 5% of the stage voltage (17.5 V at the lesson's 350 V stage),
    // which exceeds the lesson's stated ΔV_max = 15 V specification and
    // returned 140 kΩ where the lesson requires ≤ 120 kΩ. The lesson's
    // spec-driven bound is the defensible one, so the engine now uses it:
    // ΔV_max is taken from maxImbalanceVolts when supplied, and otherwise
    // defaults to the smaller of 15 V and 5% of the stage voltage (the
    // lesson's absolute allowance, scaled down for low-voltage stages).
    const deltaVMax =
      params.maxImbalanceVolts ?? Math.min(15, 0.05 * vPerStage);
    const rBalOhms = (2 * deltaVMax) / (iLeakDiffUa * 1e-6);
    recommendedBalancingResistorKohm = rBalOhms / 1e3;
    balancingStep = {
      label: 'Balancing Resistor Bound (Leakage-Mismatch Derivation)',
      formulaLatex: 'R_{\\text{bal}} \\le \\frac{2 \\cdot \\Delta V_{\\max}}{\\Delta I_{\\text{leak}}}',
      valueDisplay: `R_bal ≤ ${recommendedBalancingResistorKohm.toPrecision(4)} kΩ (ΔV_max = ${deltaVMax.toPrecision(3)} V, ΔI_leak = ${iLeakDiffUa} µA, V_stage = ${vPerStage.toPrecision(4)} V)`,
    };
  }

  return {
    valid: true,
    warnings,
    assumptions,
    limitations,
    steps: [
      {
        label: 'Reciprocal Series Equivalent Capacitance',
        formulaLatex: '\\frac{1}{C_{\\text{eq}}} = \\sum_{k=1}^{N} \\frac{1}{C_k}',
        valueDisplay: `C_eq = ${cEqUf.toPrecision(4)} µF`,
      },
      {
        label: 'Equal Series Charge & Inverse Voltage Sharing',
        formulaLatex: 'Q = C_{\\text{eq}} V_{\\text{total}}, \\quad V_k = \\frac{Q}{C_k}',
        valueDisplay: `Q = ${qMicroC.toPrecision(4)} µC`,
      },
      ...(balancingStep ? [balancingStep] : []),
    ],
    equivalentCapacitanceUf: cEqUf,
    totalChargeMicroC: qMicroC,
    capacitorVoltages,
    recommendedBalancingResistorKohm,
  };
}

// ============================================================================
// 8. Parallel Capacitor Bank Calculator
// ============================================================================
export interface ParallelCapacitorResult extends CapacitorCalcBaseResult {
  equivalentCapacitanceUf: number;
  totalChargeMicroC: number;
  totalEnergyJoules: number;
  equivalentEsrMilliohms?: number;
}

export function calculateParallelCapacitors(params: {
  capacitancesUf: number[];
  appliedVoltageV: number;
  esrMilliohmsPerCap?: number[];
}): ParallelCapacitorResult {
  const warnings: string[] = [];
  const assumptions = [
    'All parallel capacitors share the same terminal voltage V.',
    'Total capacitance is the direct sum of individual branch capacitances.',
  ];
  const limitations = [
    'Combining a very low-ESR ceramic capacitor in parallel with a low-ESR tantalum or polymer capacitor of different inductance can create an anti-resonance impedance peak between their individual SRFs.',
  ];

  // FA-063: never silently drop an entry (see series calculator).
  const badParallelIdx = params.capacitancesUf.findIndex((c) => !isPositiveFinite(c));
  if (badParallelIdx >= 0) {
    return {
      valid: false,
      error: `Entry ${badParallelIdx + 1} (${params.capacitancesUf[badParallelIdx]} µF) is not a positive capacitance — every entry must be a positive finite value.`,
      warnings,
      assumptions,
      limitations,
      steps: [],
      equivalentCapacitanceUf: 0,
      totalChargeMicroC: 0,
      totalEnergyJoules: 0,
    };
  }
  const validCaps = params.capacitancesUf.filter((c) => isPositiveFinite(c));
  if (validCaps.length < 2) {
    return {
      valid: false,
      error: 'Provide at least 2 positive capacitor values (µF) in parallel.',
      warnings,
      assumptions,
      limitations,
      steps: [],
      equivalentCapacitanceUf: 0,
      totalChargeMicroC: 0,
      totalEnergyJoules: 0,
    };
  }
  if (!isNonNegativeFinite(params.appliedVoltageV)) {
    return {
      valid: false,
      error: 'Applied voltage V must be ≥ 0 V.',
      warnings,
      assumptions,
      limitations,
      steps: [],
      equivalentCapacitanceUf: 0,
      totalChargeMicroC: 0,
      totalEnergyJoules: 0,
    };
  }

  const cEqUf = validCaps.reduce((acc, c) => acc + c, 0);
  const qMicroC = cEqUf * params.appliedVoltageV;
  const eJoules = 0.5 * (cEqUf * 1e-6) * params.appliedVoltageV * params.appliedVoltageV;

  let equivalentEsrMilliohms: number | undefined;
  if (params.esrMilliohmsPerCap && params.esrMilliohmsPerCap.length > 0) {
    const validEsrs = params.esrMilliohmsPerCap.filter((r) => isPositiveFinite(r));
    if (validEsrs.length < params.esrMilliohmsPerCap.length) {
      warnings.push(
        `${params.esrMilliohmsPerCap.length - validEsrs.length} of the ${params.esrMilliohmsPerCap.length} ESR entries are not positive numbers and were ignored — the equivalent ESR below covers only the ${validEsrs.length} valid entries.`,
      );
    }
    if (params.esrMilliohmsPerCap.length !== validCaps.length) {
      warnings.push(
        `The ESR list has ${params.esrMilliohmsPerCap.length} entries for ${validCaps.length} capacitors — the equivalent ESR is computed over the ESR entries given and does not describe branches with no ESR entry.`,
      );
    }
    if (validEsrs.length > 0) {
      const gSum = validEsrs.reduce((acc, r) => acc + 1 / r, 0);
      equivalentEsrMilliohms = 1 / gSum;
    }
  }

  return {
    valid: true,
    warnings,
    assumptions,
    limitations,
    steps: [
      {
        label: 'Parallel Equivalent Capacitance',
        formulaLatex: 'C_{\\text{eq}} = \\sum_{k=1}^{N} C_k',
        valueDisplay: `${cEqUf.toPrecision(4)} µF`,
      },
      {
        label: 'Total Stored Charge & Energy',
        formulaLatex: 'Q_{\\text{total}} = C_{\\text{eq}} V, \\quad E_{\\text{total}} = \\frac{1}{2} C_{\\text{eq}} V^2',
        valueDisplay: `Q = ${qMicroC.toPrecision(4)} µC, E = ${eJoules.toPrecision(4)} J`,
      },
    ],
    equivalentCapacitanceUf: cEqUf,
    totalChargeMicroC: qMicroC,
    totalEnergyJoules: eJoules,
    equivalentEsrMilliohms,
  };
}

// ============================================================================
// 9. RC Cutoff Frequency, Attenuation & Phase Calculator
// ============================================================================
export interface RcFilterCutoffResult extends CapacitorCalcBaseResult {
  cutoffFreqHz: number;
  timeConstantMs: number;
  gainRatioAtTestFreq: number;
  gainDbAtTestFreq: number;
  phaseShiftDegAtTestFreq: number;
}

export function calculateRcFilterCutoff(params: {
  filterType: 'low-pass' | 'high-pass';
  resistanceOhms: number;
  capacitanceNf: number;
  testFrequencyHz: number;
}): RcFilterCutoffResult {
  const warnings: string[] = [];
  const assumptions = [
    'Unloaded first-order passive RC network (downstream load impedance R_load >> R).',
    'Source impedance R_source << R (or included inside R).',
  ];
  const limitations = [
    'A single-stage passive RC filter provides a maximum roll-off slope of -20 dB/decade (-6 dB/octave) and cannot achieve a high-Q peaking response.',
  ];

  if (!isPositiveFinite(params.resistanceOhms) || !isPositiveFinite(params.capacitanceNf) || !isPositiveFinite(params.testFrequencyHz)) {
    return {
      valid: false,
      error: 'Resistance R, Capacitance C, and Test Frequency f must all be > 0.',
      warnings,
      assumptions,
      limitations,
      steps: [],
      cutoffFreqHz: 0,
      timeConstantMs: 0,
      gainRatioAtTestFreq: 0,
      gainDbAtTestFreq: 0,
      phaseShiftDegAtTestFreq: 0,
    };
  }

  const r = params.resistanceOhms;
  const cF = params.capacitanceNf * 1e-9;
  const f = params.testFrequencyHz;
  const fc = 1 / (2 * Math.PI * r * cF);
  const ratioF = f / fc;

  let gainRatio: number;
  let phaseDeg: number;

  if (params.filterType === 'low-pass') {
    gainRatio = 1 / Math.sqrt(1 + ratioF * ratioF);
    phaseDeg = -(Math.atan(ratioF) * 180) / Math.PI;
  } else {
    gainRatio = ratioF / Math.sqrt(1 + ratioF * ratioF);
    phaseDeg = (Math.atan(1 / ratioF) * 180) / Math.PI;
  }

  const gainDb = 20 * Math.log10(gainRatio);

  return {
    valid: true,
    warnings,
    assumptions,
    limitations,
    steps: [
      {
        label: '-3 dB Cutoff (Half-Power) Frequency f_c',
        formulaLatex: 'f_c = \\frac{1}{2\\pi R C}',
        valueDisplay: `${fc.toPrecision(4)} Hz`,
      },
      {
        label: `Voltage Gain |H(jf)| at f = ${f} Hz`,
        formulaLatex:
          params.filterType === 'low-pass'
            ? '|H(jf)| = \\frac{1}{\\sqrt{1 + (f/f_c)^2}}'
            : '|H(jf)| = \\frac{f/f_c}{\\sqrt{1 + (f/f_c)^2}}',
        valueDisplay: `${gainRatio.toPrecision(4)} (${gainDb.toFixed(2)} dB)`,
      },
      {
        label: 'Phase Shift φ(f)',
        formulaLatex:
          params.filterType === 'low-pass'
            ? '\\varphi = -\\arctan(f/f_c)'
            : '\\varphi = +\\arctan(f_c/f)',
        valueDisplay: `${phaseDeg.toFixed(2)}°`,
      },
    ],
    cutoffFreqHz: fc,
    timeConstantMs: r * cF * 1e3,
    gainRatioAtTestFreq: gainRatio,
    gainDbAtTestFreq: gainDb,
    phaseShiftDegAtTestFreq: phaseDeg,
  };
}

// ============================================================================
// 10. Power-Supply Ripple Voltage Estimator (Half-Wave, Full-Wave, Buck)
// ============================================================================
export interface RippleVoltageEstimatorResult extends CapacitorCalcBaseResult {
  rippleFrequencyHz: number;
  capacitiveRippleVpp: number;
  esrRippleVpp: number;
  totalPeakToPeakRippleV: number;
  estimatedRmsRippleV: number;
}

export function calculateRippleVoltageEstimator(params: {
  topology: 'half-wave-rectifier' | 'full-wave-bridge' | 'buck-converter-output';
  loadOrInductorRippleCurrentAmps: number;
  lineOrSwitchingFreqHz: number;
  filterCapacitanceUf: number;
  esrMilliohms: number;
}): RippleVoltageEstimatorResult {
  const warnings: string[] = [];
  const assumptions = [
    'For rectifiers, uses the constant-current discharge approximation ΔV_C ≈ I_load / (f_ripple · C).',
    'For a buck converter, ΔI_L is the peak-to-peak inductor ripple current and ΔV_C = ΔI_L / (8 · f_sw · C).',
    'For rectifiers, ΔV_ESR is computed from the typical peak charging current (≈3.5 × I_load half-wave, ≈3.0 × I_load full-wave), so the current input is the load current — not a measured peak ripple current.',
  ];
  const limitations = [
    'At large ripple percentages (> 20%), rectifier diode conduction angle widens and exact trigonometric discharge equations slightly reduce peak-to-peak ripple compared to I/(fC).',
    'The RMS figure treats the summed ripple as a triangular/sawtooth wave (V_rms = ΔV_total / (2√3)); it is an estimate, not an exact integral of the true ripple waveform.',
  ];

  if (
    !isPositiveFinite(params.loadOrInductorRippleCurrentAmps) ||
    !isPositiveFinite(params.lineOrSwitchingFreqHz) ||
    !isPositiveFinite(params.filterCapacitanceUf) ||
    !isNonNegativeFinite(params.esrMilliohms)
  ) {
    return {
      valid: false,
      error: 'Current, frequency, and capacitance must be > 0, and ESR must be ≥ 0 mΩ.',
      warnings,
      assumptions,
      limitations,
      steps: [],
      rippleFrequencyHz: 0,
      capacitiveRippleVpp: 0,
      esrRippleVpp: 0,
      totalPeakToPeakRippleV: 0,
      estimatedRmsRippleV: 0,
    };
  }

  const cF = params.filterCapacitanceUf * 1e-6;
  const esrOhms = params.esrMilliohms * 1e-3;
  const iA = params.loadOrInductorRippleCurrentAmps;

  let fRipple: number;
  let vCapVpp: number;
  let vEsrVpp: number;

  if (params.topology === 'half-wave-rectifier') {
    fRipple = params.lineOrSwitchingFreqHz;
    vCapVpp = iA / (fRipple * cF);
    vEsrVpp = iA * 3.5 * esrOhms; // typical peak charging current ~3.5x I_load
  } else if (params.topology === 'full-wave-bridge') {
    fRipple = 2 * params.lineOrSwitchingFreqHz;
    vCapVpp = iA / (fRipple * cF);
    vEsrVpp = iA * 3.0 * esrOhms;
  } else {
    fRipple = params.lineOrSwitchingFreqHz;
    vCapVpp = iA / (8 * fRipple * cF);
    vEsrVpp = iA * esrOhms;
  }

  const totalVpp = vCapVpp + vEsrVpp;
  const vRms = totalVpp / (2 * Math.sqrt(3)); // triangular/sawtooth RMS approximation

  if (vEsrVpp > vCapVpp) {
    warnings.push(
      `ESR-dominated ripple! The ESR voltage drop (${(vEsrVpp * 1e3).toFixed(1)} mVpp) exceeds the capacitive charge/discharge ripple (${(vCapVpp * 1e3).toFixed(1)} mVpp). Use low-ESR polymer or parallel MLCCs.`,
    );
  }

  return {
    valid: true,
    warnings,
    assumptions,
    limitations,
    steps: [
      {
        label: 'Capacitive Charge/Discharge Ripple Component ΔV_C',
        formulaLatex:
          params.topology === 'buck-converter-output'
            ? '\\Delta V_C = \\frac{\\Delta I_L}{8 f_{\\text{sw}} C}'
            : '\\Delta V_C \\approx \\frac{I_{\\text{load}}}{f_{\\text{ripple}} C}',
        valueDisplay: `${vCapVpp.toPrecision(4)} Vpp`,
      },
      {
        label: 'ESR Resistive Step Ripple Component ΔV_ESR',
        formulaLatex:
          params.topology === 'buck-converter-output'
            ? '\\Delta V_{\\text{ESR}} = \\Delta I_L \\cdot \\text{ESR}'
            : params.topology === 'half-wave-rectifier'
              ? '\\Delta V_{\\text{ESR}} \\approx 3.5 \\cdot I_{\\text{load}} \\cdot \\text{ESR}'
              : '\\Delta V_{\\text{ESR}} \\approx 3.0 \\cdot I_{\\text{load}} \\cdot \\text{ESR}',
        valueDisplay: `${vEsrVpp.toPrecision(4)} Vpp`,
      },
      {
        label: 'Total Peak-to-Peak & Estimated Sawtooth RMS Ripple',
        formulaLatex: '\\Delta V_{\\text{total}} \\approx \\Delta V_C + \\Delta V_{\\text{ESR}}, \\quad V_{\\text{rms}} \\approx \\frac{\\Delta V_{\\text{total}}}{2\\sqrt{3}}',
        valueDisplay: `${totalVpp.toPrecision(4)} Vpp (${vRms.toPrecision(4)} Vrms)`,
      },
    ],
    rippleFrequencyHz: fRipple,
    capacitiveRippleVpp: vCapVpp,
    esrRippleVpp: vEsrVpp,
    totalPeakToPeakRippleV: totalVpp,
    estimatedRmsRippleV: vRms,
  };
}

// ============================================================================
// 11. Capacitor Bank Energy & Array Configuration Calculator
// ============================================================================
export interface CapacitorBankEnergyResult extends CapacitorCalcBaseResult {
  totalUnits: number;
  bankCapacitanceUf: number;
  bankRatedVoltageV: number;
  bankTotalEnergyJoules: number;
  bankEquivalentEsrMilliohms: number;
}

export function calculateCapacitorBankEnergy(params: {
  cellCapacitanceUf: number;
  cellRatedVoltageV: number;
  cellEsrMilliohms: number;
  seriesCountNs: number;
  parallelBranchesNp: number;
  operatingVoltageV: number;
}): CapacitorBankEnergyResult {
  const warnings: string[] = [];
  const assumptions = [
    'All cells in the N_s × N_p array are matched in capacitance, ESR, and temperature.',
    'Active or resistive voltage balancing is installed whenever N_s ≥ 2.',
  ];
  const limitations = [
    'Without balancing circuits, cell tolerance (±10% to ±20%) causes uneven cell voltages during fast charge/discharge cycles.',
  ];

  const ns = Math.floor(params.seriesCountNs);
  const np = Math.floor(params.parallelBranchesNp);

  if (
    !isPositiveFinite(params.cellCapacitanceUf) ||
    !isPositiveFinite(params.cellRatedVoltageV) ||
    !isNonNegativeFinite(params.cellEsrMilliohms) ||
    ns < 1 ||
    np < 1 ||
    !isPositiveFinite(params.operatingVoltageV)
  ) {
    return {
      valid: false,
      error: 'Cell C, rated V, operating V must be > 0, and N_s, N_p must be integers ≥ 1.',
      warnings,
      assumptions,
      limitations,
      steps: [],
      totalUnits: 0,
      bankCapacitanceUf: 0,
      bankRatedVoltageV: 0,
      bankTotalEnergyJoules: 0,
      bankEquivalentEsrMilliohms: 0,
    };
  }

  if (params.seriesCountNs !== ns || params.parallelBranchesNp !== np) {
    warnings.push(
      `Cell counts must be whole numbers — non-integer counts are floored: computed with N_s = ${ns} and N_p = ${np} (you entered N_s = ${params.seriesCountNs}, N_p = ${params.parallelBranchesNp}).`,
    );
  }

  const totalUnits = ns * np;
  const bankCapacitanceUf = (params.cellCapacitanceUf * np) / ns;
  const bankRatedVoltageV = params.cellRatedVoltageV * ns;
  const bankEquivalentEsrMilliohms = (params.cellEsrMilliohms * ns) / np;
  const bankTotalEnergyJoules =
    0.5 * (bankCapacitanceUf * 1e-6) * params.operatingVoltageV * params.operatingVoltageV;

  if (params.operatingVoltageV > bankRatedVoltageV) {
    warnings.push(
      `OVER-VOLTAGE DANGER: Operating voltage (${params.operatingVoltageV} V) exceeds bank rated voltage (${bankRatedVoltageV} V)! Increase series count N_s.`,
    );
  } else if (params.operatingVoltageV > 0.8 * bankRatedVoltageV) {
    warnings.push(
      `Operating voltage (${params.operatingVoltageV} V) is above 80% of bank rating (${bankRatedVoltageV} V). Standard engineering practice recommends ≥ 20% voltage derating margin.`,
    );
  }

  if (ns >= 2) {
    warnings.push(
      `Series string of N_s = ${ns} cells requires parallel voltage-balancing resistors or active cell balancers.`,
    );
  }

  return {
    valid: true,
    warnings,
    assumptions,
    limitations,
    steps: [
      {
        label: 'Bank Equivalent Capacitance C_bank',
        formulaLatex: 'C_{\\text{bank}} = C_{\\text{cell}} \\cdot \\frac{N_p}{N_s}',
        valueDisplay: `${bankCapacitanceUf.toPrecision(4)} µF (${totalUnits} total cells)`,
      },
      {
        label: 'Bank Voltage Rating & Equivalent ESR',
        formulaLatex: 'V_{\\text{bank,max}} = N_s V_{\\text{cell}}, \\quad \\text{ESR}_{\\text{bank}} = \\text{ESR}_{\\text{cell}} \\cdot \\frac{N_s}{N_p}',
        valueDisplay: `V_max = ${bankRatedVoltageV.toFixed(1)} V, ESR_bank = ${bankEquivalentEsrMilliohms.toPrecision(4)} mΩ`,
      },
      {
        label: 'Stored Bank Energy at Operating Voltage',
        formulaLatex: 'E_{\\text{bank}} = \\frac{1}{2} C_{\\text{bank}} V_{\\text{op}}^2',
        valueDisplay: `${bankTotalEnergyJoules.toPrecision(4)} J`,
      },
    ],
    totalUnits,
    bankCapacitanceUf,
    bankRatedVoltageV,
    bankTotalEnergyJoules,
    bankEquivalentEsrMilliohms,
  };
}

// ============================================================================
// 12. Hold-Up Time & Bulk Capacitance Estimator
// ============================================================================
export interface HoldupTimeEstimatorResult extends CapacitorCalcBaseResult {
  usableEnergyJoules: number;
  holdupTimeMs: number;
  requiredCapacitanceFor20MsUf: number;
}

export function calculateHoldupTimeEstimator(params: {
  bulkCapacitanceUf: number;
  nominalBusVoltageV: number;
  minDropoutVoltageV: number;
  loadPowerWatts: number;
  converterEfficiencyPercent?: number;
}): HoldupTimeEstimatorResult {
  const warnings: string[] = [];
  const assumptions = [
    'Downstream switching regulator draws constant input power P_in = P_load / η as bus voltage droops from V_nom down to V_min.',
    'Capacitor tolerance (typically -20% for aluminum electrolytics) should be factored into worst-case minimum capacitance.',
  ];
  const limitations = [
    'Using I = C(ΔV/Δt) instead of energy balance ½C(V_nom² - V_min²) = P·t is incorrect for constant-power SMPS loads.',
  ];

  const eff = (params.converterEfficiencyPercent ?? 90) / 100;
  if (
    !isPositiveFinite(params.bulkCapacitanceUf) ||
    !isPositiveFinite(params.nominalBusVoltageV) ||
    !isPositiveFinite(params.minDropoutVoltageV) ||
    !isPositiveFinite(params.loadPowerWatts) ||
    eff <= 0 ||
    eff > 1
  ) {
    return {
      valid: false,
      error: 'Capacitance, voltages, and load power must be > 0, and efficiency between 1% and 100%.',
      warnings,
      assumptions,
      limitations,
      steps: [],
      usableEnergyJoules: 0,
      holdupTimeMs: 0,
      requiredCapacitanceFor20MsUf: 0,
    };
  }

  if (params.nominalBusVoltageV <= params.minDropoutVoltageV) {
    return {
      valid: false,
      error: 'Nominal bus voltage V_nom must be strictly greater than minimum dropout voltage V_min.',
      warnings,
      assumptions,
      limitations,
      steps: [],
      usableEnergyJoules: 0,
      holdupTimeMs: 0,
      requiredCapacitanceFor20MsUf: 0,
    };
  }

  const cF = params.bulkCapacitanceUf * 1e-6;
  const vNom = params.nominalBusVoltageV;
  const vMin = params.minDropoutVoltageV;
  const pInWatts = params.loadPowerWatts / eff;

  const deltaEJoules = 0.5 * cF * (vNom * vNom - vMin * vMin);
  const tHoldS = deltaEJoules / pInWatts;
  const tHoldMs = tHoldS * 1e3;

  const cReq20MsF = (2 * pInWatts * 0.02) / (vNom * vNom - vMin * vMin);

  if (tHoldMs < 16.67) {
    warnings.push(
      `Hold-up time (${tHoldMs.toFixed(2)} ms) is less than one full 60 Hz AC mains cycle (16.7 ms) / 50 Hz cycle (20 ms). Increase C to ≥ ${(cReq20MsF * 1e6).toFixed(0)} µF for 20 ms ride-through.`,
    );
  }

  return {
    valid: true,
    warnings,
    assumptions,
    limitations,
    steps: [
      {
        label: 'Converter Input Power Demand P_in',
        formulaLatex: 'P_{\\text{in}} = \\frac{P_{\\text{load}}}{\\eta}',
        valueDisplay: `${pInWatts.toPrecision(4)} W`,
      },
      {
        label: 'Usable Energy Extracted Between V_nom and V_min',
        formulaLatex: '\\Delta E = \\frac{1}{2} C \\left(V_{\\text{nom}}^2 - V_{\\text{min}}^2\\right)',
        valueDisplay: `${deltaEJoules.toPrecision(4)} J`,
      },
      {
        label: 'Supported Hold-Up Time t_hold',
        formulaLatex: 't_{\\text{hold}} = \\frac{\\frac{1}{2} C (V_{\\text{nom}}^2 - V_{\\text{min}}^2)}{P_{\\text{in}}}',
        valueDisplay: `${tHoldMs.toPrecision(4)} ms`,
      },
    ],
    usableEnergyJoules: deltaEJoules,
    holdupTimeMs: tHoldMs,
    requiredCapacitanceFor20MsUf: cReq20MsF * 1e6,
  };
}

// ============================================================================
// 13. RLC Resonance & Self-Resonant Frequency Calculator
// ============================================================================
export interface RlcResonanceResult extends CapacitorCalcBaseResult {
  resonantFreqHz: number;
  characteristicImpedanceOhms: number;
  qualityFactorQ: number;
  bandwidthHz: number;
}

export function calculateRlcResonance(params: {
  inductanceUh: number;
  capacitanceNf: number;
  seriesResistanceOhms: number;
}): RlcResonanceResult {
  const warnings: string[] = [];
  const assumptions = [
    'Series RLC network (or practical capacitor with capacitance C, parasitic inductance L = ESL, and series resistance R = ESR).',
  ];
  const limitations = [
    'At resonance f_0, inductive reactance X_L cancels capacitive reactance X_C, leaving total impedance equal solely to R (ESR).',
  ];

  if (!isPositiveFinite(params.inductanceUh) || !isPositiveFinite(params.capacitanceNf) || !isPositiveFinite(params.seriesResistanceOhms)) {
    return {
      valid: false,
      error: 'Inductance L, Capacitance C, and Resistance R must all be > 0.',
      warnings,
      assumptions,
      limitations,
      steps: [],
      resonantFreqHz: 0,
      characteristicImpedanceOhms: 0,
      qualityFactorQ: 0,
      bandwidthHz: 0,
    };
  }

  const lH = params.inductanceUh * 1e-6;
  const cF = params.capacitanceNf * 1e-9;
  const r = params.seriesResistanceOhms;

  const f0 = 1 / (2 * Math.PI * Math.sqrt(lH * cF));
  const z0 = Math.sqrt(lH / cF);
  const qFactor = z0 / r;
  const bwHz = f0 / qFactor;

  if (qFactor > 10) {
    warnings.push(
      `High Quality Factor (Q = ${qFactor.toFixed(1)}): Voltage across the capacitor at resonance can ring up to Q × V_in = ${qFactor.toFixed(1)} × V_in! Add damping resistance if this is a power rail filter.`,
    );
  }

  return {
    valid: true,
    warnings,
    assumptions,
    limitations,
    steps: [
      {
        label: 'Resonant / Self-Resonant Frequency f_0',
        formulaLatex: 'f_0 = \\frac{1}{2\\pi\\sqrt{L C}}',
        valueDisplay: f0 >= 1e6 ? `${(f0 / 1e6).toPrecision(4)} MHz` : `${f0.toPrecision(4)} Hz`,
      },
      {
        label: 'Characteristic Impedance Z_0 & Quality Factor Q',
        formulaLatex: 'Z_0 = \\sqrt{\\frac{L}{C}}, \\quad Q = \\frac{Z_0}{R}',
        valueDisplay: `Z_0 = ${z0.toPrecision(4)} Ω, Q = ${qFactor.toPrecision(4)}`,
      },
      {
        label: '-3 dB Resonance Bandwidth Δf',
        formulaLatex: '\\Delta f = \\frac{f_0}{Q}',
        valueDisplay: `${bwHz.toPrecision(4)} Hz`,
      },
    ],
    resonantFreqHz: f0,
    characteristicImpedanceOhms: z0,
    qualityFactorQ: qFactor,
    bandwidthHz: bwHz,
  };
}

// ============================================================================
// 14. ESR Ripple-Current Heating & Arrhenius Lifetime Estimator
// ============================================================================
export interface EsrRippleHeatingResult extends CapacitorCalcBaseResult {
  dissipatedPowerWatts: number;
  coreTempRiseDegC: number;
  estimatedCoreTempDegC: number;
  estimatedLifetimeHours: number;
  estimatedLifetimeYears: number;
}

export function calculateEsrRippleHeating(params: {
  rmsRippleCurrentAmps: number;
  esrMilliohms: number;
  thermalResistanceDegCPerWatt: number;
  ambientTempDegC: number;
  ratedTempDegC: number;
  ratedEnduranceHours: number;
}): EsrRippleHeatingResult {
  const warnings: string[] = [];
  const assumptions = [
    'Real power dissipated as heat inside the capacitor is governed strictly by I_rms² · ESR (ideal reactance X_C dissipates zero real watts).',
    'Uses the industry-standard Arrhenius 10°C doubling law for wet aluminum electrolytic endurance.',
  ];
  const limitations = [
    'Polymer and film capacitors follow different endurance exponents than wet aluminum electrolytics; always verify the manufacturer ripple-frequency multiplier table.',
  ];

  if (
    !isNonNegativeFinite(params.rmsRippleCurrentAmps) ||
    !isPositiveFinite(params.esrMilliohms) ||
    !isPositiveFinite(params.thermalResistanceDegCPerWatt) ||
    !Number.isFinite(params.ambientTempDegC) ||
    !isPositiveFinite(params.ratedTempDegC) ||
    !isPositiveFinite(params.ratedEnduranceHours)
  ) {
    return {
      valid: false,
      error: 'Provide valid positive values for ESR, R_θ, rated temperature, and endurance hours.',
      warnings,
      assumptions,
      limitations,
      steps: [],
      dissipatedPowerWatts: 0,
      coreTempRiseDegC: 0,
      estimatedCoreTempDegC: 0,
      estimatedLifetimeHours: 0,
      estimatedLifetimeYears: 0,
    };
  }

  const iRms = params.rmsRippleCurrentAmps;
  const esrOhms = params.esrMilliohms * 1e-3;
  const pWatts = iRms * iRms * esrOhms;
  const deltaT = pWatts * params.thermalResistanceDegCPerWatt;
  const tCore = params.ambientTempDegC + deltaT;

  const tempMargin = params.ratedTempDegC - tCore;
  const rawEstHours = params.ratedEnduranceHours * Math.pow(2, tempMargin / 10);
  // C3L-05(b) / D-LIBC-003 — sanity bound on the Arrhenius extrapolation.
  // The 10 °C law is an extrapolation fitted near the rated temperature;
  // far below it, it predicts non-credible lives (e.g. 46,340,950 h
  // ≈ 5,290 years at T_core = −40 °C) because seal ageing, electrolyte
  // loss mechanisms and other wear-out paths do not follow the same law
  // indefinitely. Cap the reported life at 15 years of continuous
  // operation (131,400 h) and warn explicitly whenever the raw
  // extrapolation exceeds that bound.
  const MAX_CREDIBLE_LIFETIME_HOURS = 131400; // 15 years × 8,760 h/year
  const lifetimeExtrapolated = rawEstHours > MAX_CREDIBLE_LIFETIME_HOURS;
  const estHours = lifetimeExtrapolated ? MAX_CREDIBLE_LIFETIME_HOURS : rawEstHours;
  const estYears = estHours / 8760;

  if (lifetimeExtrapolated) {
    warnings.push(
      `EXTRAPOLATION WARNING: The raw Arrhenius 10 °C-law extrapolation gives ${Math.round(rawEstHours).toLocaleString()} hours (≈ ${(rawEstHours / 8760).toFixed(0)} years), which is not a credible service life — the law is only an approximation near the rated temperature and other ageing mechanisms (seals, electrolyte loss) dominate far below it. The reported lifetime is capped at ${MAX_CREDIBLE_LIFETIME_HOURS.toLocaleString()} hours (15 years); treat any figure at this cap as "beyond the model's credible range" and design to the manufacturer's stated endurance instead.`,
    );
  }

  if (tCore > params.ratedTempDegC) {
    warnings.push(
      `THERMAL OVERLOAD: Estimated core temperature (${tCore.toFixed(1)} °C) exceeds capacitor category rating (${params.ratedTempDegC} °C)! Reduce ESR, split ripple current across parallel capacitors, or improve airflow.`,
    );
  } else if (deltaT > 15) {
    warnings.push(
      `Excessive internal self-heating (ΔT = +${deltaT.toFixed(1)} °C). Most electrolytic datasheets restrict ripple-induced ΔT to ≤ 5 °C–10 °C.`,
    );
  }

  return {
    valid: true,
    warnings,
    assumptions,
    limitations,
    steps: [
      {
        label: 'Internal Real Joule Heating Power P_ESR',
        formulaLatex: 'P_{\\text{ESR}} = I_{\\text{rms}}^2 \\cdot \\text{ESR}',
        valueDisplay: `${pWatts.toPrecision(4)} W (${(pWatts * 1e3).toPrecision(4)} mW)`,
      },
      {
        label: 'Core Hotspot Temperature Rise & Total Core Temp',
        formulaLatex: '\\Delta T_{\\text{core}} = P_{\\text{ESR}} \\cdot R_{\\theta CA}, \\quad T_{\\text{core}} = T_A + \\Delta T_{\\text{core}}',
        valueDisplay: `ΔT = +${deltaT.toFixed(2)} °C → T_core = ${tCore.toFixed(1)} °C`,
      },
      {
        label: 'Arrhenius 10°C Law Estimated Service Life L',
        formulaLatex: 'L = L_0 \\times 2^{\\frac{T_{\\text{rated}} - T_{\\text{core}}}{10^\\circ\\text{C}}}',
        valueDisplay: lifetimeExtrapolated
          ? `${Math.round(estHours).toLocaleString()} hours (${estYears.toFixed(2)} years) — CAPPED: raw extrapolation ${Math.round(rawEstHours).toLocaleString()} hours is beyond the credible range of the 10 °C law (see warning)`
          : `${Math.round(estHours).toLocaleString()} hours (${estYears.toFixed(2)} years)`,
      },
    ],
    dissipatedPowerWatts: pWatts,
    coreTempRiseDegC: deltaT,
    estimatedCoreTempDegC: tCore,
    estimatedLifetimeHours: estHours,
    estimatedLifetimeYears: estYears,
  };
}
