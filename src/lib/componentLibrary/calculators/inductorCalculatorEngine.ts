/**
 * CHAPTER 3: INDUCTORS AND TRANSFORMERS — 15 INTERACTIVE MAGNETIC CALCULATORS ENGINE
 *
 * Implements all 15 range-validated magnetic, SMPS inductor, and transformer
 * engineering calculators with intermediate derivations, assumptions, and safety checks:
 *  1. calc-ind-01-inductive-reactance: Inductive Reactance, Impedance & Q Factor
 *  2. calc-ind-02-inductor-energy: Stored Magnetic Energy & Inductive Kickback Spike Estimator
 *  3. calc-ind-03-solenoid-inductance: Air-Core Solenoid Inductance Estimator (Ideal vs. Finite-Length Approximation)
 *  4. calc-ind-04-buck-inductance: Buck Converter Inductance, Ripple & CCM/DCM Boundary
 *  5. calc-ind-05-boost-inductance: Boost Converter Inductance, Input Current & Peak Switch Stress
 *  6. calc-ind-06-inductor-ripple-current: Inductor Ripple Current & Volt-Second Balance
 *  7. calc-ind-07-peak-rms-current: Inductor Peak, Valley & Triangular-Wave RMS Current
 *  8. calc-ind-08-flux-density: Core Flux Density (B_pk, ΔB) & Minimum Turns (Faraday's Law)
 *  9. calc-ind-09-transformer-turns-ratio: Transformer Turns Ratio & Reflected Impedance
 * 10. calc-ind-10-transformer-voltage-current: Practical Transformer Voltage, Current & Load Regulation
 * 11. calc-ind-11-transformer-va-efficiency: Transformer VA Rating, Core/Copper Losses & Efficiency
 * 12. calc-ind-12-lc-resonance: LC Resonant Tank Frequency & Characteristic Impedance
 * 13. calc-ind-13-rlc-resonance: Series/Parallel RLC Resonance, Q Factor, Bandwidth & Damping
 * 14. calc-ind-14-copper-loss: Winding DC & High-Frequency Skin-Effect Copper Loss
 * 15. calc-ind-15-saturation-margin: Inductor Saturation Margin & Gapped Core Reluctance
 */

const MU_0 = 4 * Math.PI * 1e-7; // 1.2566370614e-6 H/m

function isFinitePositive(val: number): boolean {
  return Number.isFinite(val) && val > 0;
}

function isFiniteNonNegative(val: number): boolean {
  return Number.isFinite(val) && val >= 0;
}

// ============================================================================
// 1. Inductive Reactance, Impedance & Q Factor Calculator
// ============================================================================
export interface InductiveReactanceResult {
  valid: boolean;
  error?: string;
  reactanceOhms: number;
  impedanceMagnitudeOhms: number;
  phaseAngleDeg: number;
  qualityFactorQ: number;
  rmsCurrentAmps: number;
  reactivePowerVar: number;
  realCopperLossWatts: number;
  assumptions: string[];
  steps: string[];
  warnings: string[];
}

export function calculateInductiveReactance(params: {
  inductanceUh: number;
  frequencyHz: number;
  dcrOhms: number;
  appliedRmsVolts: number;
}): InductiveReactanceResult {
  const { inductanceUh, frequencyHz, dcrOhms, appliedRmsVolts } = params;
  if (!isFinitePositive(inductanceUh) || !isFinitePositive(frequencyHz) || !isFiniteNonNegative(dcrOhms) || !isFinitePositive(appliedRmsVolts)) {
    return {
      valid: false,
      error: 'Inductance L, frequency f, and AC RMS voltage must be positive (> 0), and DCR must be ≥ 0 Ω.',
      reactanceOhms: 0,
      impedanceMagnitudeOhms: 0,
      phaseAngleDeg: 0,
      qualityFactorQ: 0,
      rmsCurrentAmps: 0,
      reactivePowerVar: 0,
      realCopperLossWatts: 0,
      assumptions: [],
      steps: [],
      warnings: [],
    };
  }

  const L = inductanceUh * 1e-6;
  const xL = 2 * Math.PI * frequencyHz * L;
  const zMag = Math.sqrt(dcrOhms * dcrOhms + xL * xL);
  const phaseAngleDeg = (Math.atan2(xL, dcrOhms) * 180) / Math.PI;
  const qFactor = dcrOhms > 0 ? xL / dcrOhms : Infinity;
  const iRms = appliedRmsVolts / zMag;
  const qVar = iRms * iRms * xL;
  const pReal = iRms * iRms * dcrOhms;

  const warnings: string[] = [];
  if (frequencyHz > 1e6 && inductanceUh > 100) {
    warnings.push(
      'High-Frequency Parasitic Capacitance Warning: A >100 µH inductor operating above 1 MHz frequently exceeds its Self-Resonant Frequency (SRF), causing inter-winding capacitance C_p to dominate and making the device behave capacitively.'
    );
  }
  if (qFactor < 5) {
    warnings.push(
      `Low Quality Factor (Q = ${qFactor.toFixed(2)}): Winding resistance is significant relative to X_L at ${frequencyHz} Hz, causing substantial resistive loss and phase angle reduction.`
    );
  }

  return {
    valid: true,
    reactanceOhms: xL,
    impedanceMagnitudeOhms: zMag,
    phaseAngleDeg,
    qualityFactorQ: qFactor,
    rmsCurrentAmps: iRms,
    reactivePowerVar: qVar,
    realCopperLossWatts: pReal,
    assumptions: [
      'Pure sinusoidal steady-state excitation well below the inductor Self-Resonant Frequency (f ≪ f_SRF).',
      'Linear magnetic core operation below saturation flux density (B_pk < B_sat).',
      'Series RL lumped model Z = R_ESR + j2πfL.',
    ],
    steps: [
      `1. Convert inductance to Henries: L = ${inductanceUh} µH = ${L.toExponential(4)} H`,
      `2. Inductive reactance: X_L = 2π·f·L = 2π × ${frequencyHz} Hz × ${L.toExponential(4)} H = ${xL.toFixed(3)} Ω`,
      `3. Total impedance magnitude: |Z| = √(R_DC² + X_L²) = √(${dcrOhms}² + ${xL.toFixed(3)}²) = ${zMag.toFixed(3)} Ω`,
      `4. Impedance phase angle: θ = arctan(X_L / R_DC) = ${phaseAngleDeg.toFixed(2)}° (voltage leads current)`,
      `5. Quality factor: Q = X_L / R_DC = ${Number.isFinite(qFactor) ? qFactor.toFixed(2) : '∞ (Ideal)'}`,
      `6. RMS current: I_rms = V_rms / |Z| = ${appliedRmsVolts} V / ${zMag.toFixed(3)} Ω = ${iRms.toFixed(4)} A`,
      `7. Reactive power Q_VAR = I_rms²·X_L = ${qVar.toFixed(4)} VAR vs. Real copper heating P = I_rms²·R_DC = ${pReal.toFixed(4)} W`,
    ],
    warnings,
  };
}

// ============================================================================
// 2. Stored Magnetic Energy & Inductive Kickback Estimator
// ============================================================================
export interface InductorEnergyResult {
  valid: boolean;
  error?: string;
  storedEnergyJoules: number;
  storedEnergyMj: number;
  fluxLinkageWbTurns: number;
  estimatedKickbackVolts: number;
  averageDischargePowerWatts: number;
  assumptions: string[];
  steps: string[];
  warnings: string[];
}

export function calculateInductorStoredEnergy(params: {
  inductanceUh: number;
  currentAmps: number;
  turnOffTimeNs: number;
}): InductorEnergyResult {
  const { inductanceUh, currentAmps, turnOffTimeNs } = params;
  if (!isFinitePositive(inductanceUh) || !isFiniteNonNegative(currentAmps) || !isFinitePositive(turnOffTimeNs)) {
    return {
      valid: false,
      error: 'Inductance L and switch turn-off time Δt must be > 0, and current I must be ≥ 0 A.',
      storedEnergyJoules: 0,
      storedEnergyMj: 0,
      fluxLinkageWbTurns: 0,
      estimatedKickbackVolts: 0,
      averageDischargePowerWatts: 0,
      assumptions: [],
      steps: [],
      warnings: [],
    };
  }

  const L = inductanceUh * 1e-6;
  const dt = turnOffTimeNs * 1e-9;
  const energyJ = 0.5 * L * currentAmps * currentAmps;
  const energyMj = energyJ * 1000;
  const lambda = L * currentAmps;
  const vSpike = L * (currentAmps / dt);
  const pDis = energyJ / dt;

  const warnings: string[] = [];
  if (vSpike > 60) {
    warnings.push(
      `DANGEROUS INDUCTIVE KICKBACK (${vSpike.toFixed(0)} V): Interrupting ${currentAmps} A in ${turnOffTimeNs} ns without a freewheeling diode, RCD snubber, or TVS clamp produces a ${vSpike.toFixed(0)} V transient that will avalanche-destroy transistors or arc across relay contacts.`
    );
  }
  if (energyJ >= 0.5) {
    warnings.push(
      `High Stored Magnetic Energy (${energyJ.toFixed(3)} J): Ensure clamping diodes or avalanche FETs are rated for repetitive single-pulse avalanche energy (E_AS).`
    );
  }

  return {
    valid: true,
    storedEnergyJoules: energyJ,
    storedEnergyMj: energyMj,
    fluxLinkageWbTurns: lambda,
    estimatedKickbackVolts: vSpike,
    averageDischargePowerWatts: pDis,
    assumptions: [
      'Constant inductance L over the operating current range (core does not saturate prior to I).',
      'Linear current decay ΔI / Δt during unclamped switch opening (neglecting parasitic capacitance C_p ringing limitation).',
    ],
    steps: [
      `1. Convert inductance: L = ${inductanceUh} µH = ${L.toExponential(4)} H`,
      `2. Stored magnetic field energy: E_L = ½·L·I² = 0.5 × ${L.toExponential(4)} H × (${currentAmps} A)² = ${energyMj.toFixed(4)} mJ (${energyJ.toExponential(4)} J)`,
      `3. Total magnetic flux linkage: λ = L·I = ${lambda.toExponential(4)} Wb-turns`,
      `4. Unclamped inductive kickback voltage: V_L = L·(ΔI / Δt) = ${L.toExponential(4)} H × (${currentAmps} A / ${dt.toExponential(3)} s) = ${vSpike.toFixed(1)} V`,
    ],
    warnings,
  };
}

// ============================================================================
// 3. Air-Core Solenoid Inductance Estimator (Ideal vs. Finite-Length Approximation)
// ============================================================================
export interface SolenoidInductanceResult {
  valid: boolean;
  error?: string;
  idealLongSolenoidUh: number;
  wheelerCorrectedUh: number;
  crossSectionAreaMm2: number;
  reluctancePerHenry: number;
  lengthToDiameterRatio: number;
  assumptions: string[];
  steps: string[];
  warnings: string[];
}

export function calculateSolenoidInductance(params: {
  turnsN: number;
  coilDiameterMm: number;
  coilLengthMm: number;
  relativePermeabilityMur: number;
}): SolenoidInductanceResult {
  const { turnsN, coilDiameterMm, coilLengthMm, relativePermeabilityMur } = params;
  if (
    !isFinitePositive(turnsN) ||
    !isFinitePositive(coilDiameterMm) ||
    !isFinitePositive(coilLengthMm) ||
    !isFinitePositive(relativePermeabilityMur)
  ) {
    return {
      valid: false,
      error: 'Number of turns N, coil diameter d, coil length l, and relative permeability µ_r must all be > 0.',
      idealLongSolenoidUh: 0,
      wheelerCorrectedUh: 0,
      crossSectionAreaMm2: 0,
      reluctancePerHenry: 0,
      lengthToDiameterRatio: 0,
      assumptions: [],
      steps: [],
      warnings: [],
    };
  }

  const radiusM = (coilDiameterMm * 1e-3) / 2;
  const lengthM = coilLengthMm * 1e-3;
  const areaM2 = Math.PI * radiusM * radiusM;
  const areaMm2 = areaM2 * 1e6;
  const mu = MU_0 * relativePermeabilityMur;

  const lIdealH = (mu * turnsN * turnsN * areaM2) / lengthM;
  const lIdealUh = lIdealH * 1e6;

  // Finite-length end-effect factor for single-layer air-core solenoids,
  // K = 1 / (1 + 0.45 * (d / l)). C3L-05(e) / D-LIBI-007: this closed form
  // is the Wheeler-form APPROXIMATION to the Nagaoka end-effect
  // coefficient — it is neither Wheeler's published single-layer formula
  // nor the exact Nagaoka coefficient. It runs ≈3.5% high against the
  // Nagaoka coefficient at l/d = 2.5 (K ≈ 0.847 vs. ≈ 0.818); treat the
  // corrected inductance as an estimate within a few percent, not exact.
  const ldRatio = coilLengthMm / coilDiameterMm;
  const wheelerFactor = 1 / (1 + 0.45 * (coilDiameterMm / coilLengthMm));
  const lWheelerUh = lIdealUh * wheelerFactor;
  const reluctance = lengthM / (mu * areaM2);

  const warnings: string[] = [
    'CRITICAL ENGINEERING BOUNDARY: The ideal solenoid equation L = µN²A/l assumes a uniform, infinitely long flux path with constant permeability. It CANNOT be applied blindly to closed ferrite cores, E-cores, toroids with non-uniform path lengths, or gapped SMPS cores where air-gap reluctance and fringing flux dominate.',
  ];
  if (ldRatio < 2.5) {
    warnings.push(
      `Short Solenoid End-Fringing Alert (l/d = ${ldRatio.toFixed(2)}): Because coil length is less than 2.5× diameter, flux diverges before reaching the coil ends. Ideal L = µN²A/l overestimates true inductance by ${(((lIdealUh - lWheelerUh) / lWheelerUh) * 100).toFixed(1)}%. Use the finite-length-corrected value (an approximation — see assumptions).`
    );
  }
  if (relativePermeabilityMur > 1.05) {
    warnings.push(
      `Open-Core Demagnetization Alert (µ_r = ${relativePermeabilityMur}): Placing an open rod core inside a solenoid does NOT multiply inductance by bulk material µ_r because the return flux path still travels through high-reluctance air. Only a closed magnetic circuit or datasheet A_L value gives accurate ferrite inductance.`
    );
  }

  return {
    valid: true,
    idealLongSolenoidUh: lIdealUh,
    wheelerCorrectedUh: lWheelerUh,
    crossSectionAreaMm2: areaMm2,
    reluctancePerHenry: reluctance,
    lengthToDiameterRatio: ldRatio,
    assumptions: [
      'Ideal formula L = µ₀µ_r N²A/l assumes an infinitely long solenoid (l ≫ d) with zero end fringing.',
      'The finite-length factor K = 1/(1 + 0.45·d/l) is the Wheeler-form approximation to the Nagaoka end-effect coefficient for a single-layer cylindrical air-core coil where return flux closes in air — not an exact value: it runs ≈3.5% high against the Nagaoka coefficient at l/d = 2.5 (K ≈ 0.847 vs. ≈ 0.818) and is typically within a few percent for single-layer air-core coils. For precision work, use the Nagaoka coefficient or measure the wound coil.',
      'For closed ferrite or powder cores, always use manufacturer inductance factor A_L (L = A_L·N²) and effective parameters (A_e, l_e).',
    ],
    steps: [
      `1. Coil cross-sectional area: A = π·(d/2)² = π × (${(coilDiameterMm / 2).toFixed(2)} mm)² = ${areaMm2.toFixed(2)} mm² (${areaM2.toExponential(4)} m²)`,
      `2. Ideal long-solenoid inductance: L_ideal = (µ₀·µ_r·N²·A) / l = ${lIdealUh.toFixed(3)} µH`,
      `3. Aspect ratio l/d = ${ldRatio.toFixed(2)} → Finite-length end-effect factor (Wheeler-form approximation to the Nagaoka coefficient) K ≈ 1 / (1 + 0.45·d/l) = ${wheelerFactor.toFixed(4)}`,
      `4. Finite-length-corrected solenoid inductance (approximate, ≈3.5% high vs. Nagaoka at l/d = 2.5): L ≈ ${lWheelerUh.toFixed(3)} µH`,
    ],
    warnings,
  };
}

// ============================================================================
// 4. Buck Converter Inductance, Ripple & CCM/DCM Boundary Calculator
// ============================================================================
export interface BuckInductanceResult {
  valid: boolean;
  error?: string;
  dutyCycleIdeal: number;
  dutyCyclePractical: number;
  recommendedInductanceUh: number;
  rippleCurrentAmps: number;
  peakInductorCurrentAmps: number;
  rmsInductorCurrentAmps: number;
  criticalBoundaryCurrentAmps: number;
  conductionMode: 'CCM' | 'BCM' | 'DCM';
  evaluatedLoadCurrentAmps: number;
  assumptions: string[];
  steps: string[];
  warnings: string[];
}

export function calculateBuckConverterInductance(params: {
  vinVolts: number;
  voutVolts: number;
  ioutAmps: number;
  fswKhz: number;
  targetRippleRatio: number; // e.g. 0.3 for 30%
  diodeDropVolts?: number;
  // C3L-05(d) / D-LIBI-002: the load current at which the conduction mode
  // is evaluated. This is an INDEPENDENT operating point — it is not the
  // design load ioutAmps used to size L. When omitted, the mode is
  // evaluated at the design load ioutAmps (documented in assumptions).
  loadCurrentAmps?: number;
}): BuckInductanceResult {
  const { vinVolts, voutVolts, ioutAmps, fswKhz, targetRippleRatio, diodeDropVolts = 0.4 } = params;
  if (
    !isFinitePositive(vinVolts) ||
    !isFinitePositive(voutVolts) ||
    voutVolts >= vinVolts ||
    !isFinitePositive(ioutAmps) ||
    !isFinitePositive(fswKhz) ||
    !isFinitePositive(targetRippleRatio) ||
    targetRippleRatio < 0.05 ||
    targetRippleRatio > 2.0 ||
    (params.loadCurrentAmps !== undefined && !isFiniteNonNegative(params.loadCurrentAmps))
  ) {
    return {
      valid: false,
      error: 'Require V_in > V_out > 0 V, I_out > 0 A, f_sw > 0 kHz, ripple ratio r between 0.05 and 2.0, and (when provided) load current ≥ 0 A.',
      dutyCycleIdeal: 0,
      dutyCyclePractical: 0,
      recommendedInductanceUh: 0,
      rippleCurrentAmps: 0,
      peakInductorCurrentAmps: 0,
      rmsInductorCurrentAmps: 0,
      criticalBoundaryCurrentAmps: 0,
      conductionMode: 'CCM',
      evaluatedLoadCurrentAmps: 0,
      assumptions: [],
      steps: [],
      warnings: [],
    };
  }

  const fswHz = fswKhz * 1e3;
  const dIdeal = voutVolts / vinVolts;
  const dPractical = Math.min(0.98, (voutVolts + diodeDropVolts) / (vinVolts + diodeDropVolts));
  const deltaIl = targetRippleRatio * ioutAmps;
  const lHenries = ((vinVolts - voutVolts) * dIdeal) / (deltaIl * fswHz);
  const lUh = lHenries * 1e6;
  const iPeak = ioutAmps + deltaIl / 2;
  const iRms = Math.sqrt(ioutAmps * ioutAmps + (deltaIl * deltaIl) / 12);
  const iCrit = deltaIl / 2;

  // C3L-05(d) / D-LIBI-002: the conduction mode is a property of the
  // ACTUAL load point, not of the ripple ratio used to size L. Previously
  // the mode compared ioutAmps against I_crit = r·ioutAmps/2, so DCM
  // required r > 2.0 — which validation forbids — and the output merely
  // restated the ripple assumption (a tautology). The mode is now
  // evaluated at the independently entered loadCurrentAmps; DCM is
  // reachable whenever that load falls below I_crit.
  const iEval = params.loadCurrentAmps ?? ioutAmps;

  let mode: 'CCM' | 'BCM' | 'DCM' = 'CCM';
  if (Math.abs(iEval - iCrit) <= 0.02 * iCrit) mode = 'BCM';
  else if (iEval < iCrit) mode = 'DCM';

  const warnings: string[] = [];
  if (mode === 'DCM') {
    warnings.push(
      `Discontinuous Conduction Mode (DCM) at the evaluated load (${iEval.toFixed(3)} A < I_crit = ${iCrit.toFixed(3)} A): Inductor current falls to zero each cycle, so the CCM relation V_out = D·V_in no longer holds exactly and the conversion ratio becomes load-dependent.`
    );
  }
  if (targetRippleRatio > 0.5) {
    warnings.push(
      `High Ripple Ratio (r = ${(targetRippleRatio * 100).toFixed(0)}%): Large ΔI_L increases AC core losses, output capacitor ripple voltage, and causes early entry into Discontinuous Conduction Mode (DCM) below I_load = ${iCrit.toFixed(2)} A.`
    );
  }
  if (dIdeal < 0.12) {
    warnings.push(
      `Narrow Duty Cycle Warning (D = ${(dIdeal * 100).toFixed(1)}%): Very high step-down ratio requires verifying the controller IC's minimum controllable on-time t_on(min).`
    );
  }

  return {
    valid: true,
    dutyCycleIdeal: dIdeal,
    dutyCyclePractical: dPractical,
    recommendedInductanceUh: lUh,
    rippleCurrentAmps: deltaIl,
    peakInductorCurrentAmps: iPeak,
    rmsInductorCurrentAmps: iRms,
    criticalBoundaryCurrentAmps: iCrit,
    conductionMode: mode,
    evaluatedLoadCurrentAmps: iEval,
    assumptions: [
      'Ideal CCM relation D = V_out / V_in (practical duty cycle includes freewheeling diode drop V_D).',
      'Volt-second balance across inductor in steady state: (V_in - V_out)·D·T_s = V_out·(1 - D)·T_s.',
      'Select an inductor with I_sat ≥ 1.25 × I_pk and I_rms(rated) ≥ I_L,rms.',
      params.loadCurrentAmps !== undefined
        ? `Conduction mode is evaluated at the independently entered load current (${iEval.toFixed(3)} A), which is independent of the design load I_out (${ioutAmps} A) used to size L.`
        : `Conduction mode is evaluated at the design load I_out (${ioutAmps} A) because no separate load current was entered; the converter enters DCM at any load below I_crit = ${iCrit.toFixed(3)} A — pass loadCurrentAmps to evaluate the mode at a lighter operating point.`,
    ],
    steps: [
      `1. Ideal CCM duty cycle: D = V_out / V_in = ${voutVolts} V / ${vinVolts} V = ${(dIdeal * 100).toFixed(2)}% (Practical D ≈ ${(dPractical * 100).toFixed(2)}%)`,
      `2. Target peak-to-peak inductor ripple current: ΔI_L = r · I_out = ${targetRippleRatio} × ${ioutAmps} A = ${deltaIl.toFixed(3)} A`,
      `3. Required inductance: L = (V_in - V_out)·D / (ΔI_L · f_s) = (${vinVolts} - ${voutVolts}) × ${dIdeal.toFixed(4)} / (${deltaIl.toFixed(3)} A × ${fswKhz} kHz) = ${lUh.toFixed(2)} µH`,
      `4. Peak inductor current: I_pk = I_out + ΔI_L/2 = ${iPeak.toFixed(3)} A | RMS current: I_rms = √(I_out² + ΔI_L²/12) = ${iRms.toFixed(3)} A`,
      `5. Critical CCM/DCM boundary load current: I_crit = ΔI_L / 2 = ${iCrit.toFixed(3)} A → At the evaluated load current ${iEval.toFixed(3)} A the converter is in ${mode} (CCM above I_crit, BCM at I_crit, DCM below I_crit)`,
    ],
    warnings,
  };
}

// ============================================================================
// 5. Boost Converter Inductance, Input Current & Peak Switch Stress
// ============================================================================
export interface BoostInductanceResult {
  valid: boolean;
  error?: string;
  dutyCycleIdeal: number;
  averageInductorCurrentAmps: number;
  recommendedInductanceUh: number;
  rippleCurrentAmps: number;
  peakInductorCurrentAmps: number;
  rmsInductorCurrentAmps: number;
  criticalLoadCurrentAmps: number;
  assumptions: string[];
  steps: string[];
  warnings: string[];
}

export function calculateBoostConverterInductance(params: {
  vinVolts: number;
  voutVolts: number;
  ioutAmps: number;
  fswKhz: number;
  targetRippleRatio: number;
  efficiencyEstimate?: number;
}): BoostInductanceResult {
  const { vinVolts, voutVolts, ioutAmps, fswKhz, targetRippleRatio, efficiencyEstimate = 0.92 } = params;
  if (
    !isFinitePositive(vinVolts) ||
    !isFinitePositive(voutVolts) ||
    voutVolts <= vinVolts ||
    !isFinitePositive(ioutAmps) ||
    !isFinitePositive(fswKhz) ||
    !isFinitePositive(targetRippleRatio) ||
    targetRippleRatio > 2.0
  ) {
    return {
      valid: false,
      error: 'Boost converter requires V_out > V_in > 0 V, I_out > 0 A, f_sw > 0 kHz, and ripple ratio r in (0, 2.0].',
      dutyCycleIdeal: 0,
      averageInductorCurrentAmps: 0,
      recommendedInductanceUh: 0,
      rippleCurrentAmps: 0,
      peakInductorCurrentAmps: 0,
      rmsInductorCurrentAmps: 0,
      criticalLoadCurrentAmps: 0,
      assumptions: [],
      steps: [],
      warnings: [],
    };
  }

  const fswHz = fswKhz * 1e3;
  const dIdeal = 1 - vinVolts / voutVolts;
  // In a boost converter, the inductor is on the INPUT side: I_L(avg) = I_in = I_out / ((1 - D) * eta)
  const iLAvg = ioutAmps / ((1 - dIdeal) * efficiencyEstimate);
  const deltaIl = targetRippleRatio * iLAvg;
  const lHenries = (vinVolts * dIdeal) / (deltaIl * fswHz);
  const lUh = lHenries * 1e6;
  const iPeak = iLAvg + deltaIl / 2;
  const iRms = Math.sqrt(iLAvg * iLAvg + (deltaIl * deltaIl) / 12);
  const iOutCrit = (deltaIl / 2) * (1 - dIdeal) * efficiencyEstimate;

  const warnings: string[] = [];
  if (dIdeal > 0.78) {
    warnings.push(
      `Extreme Boost Ratio Warning (D = ${(dIdeal * 100).toFixed(1)}%): Above D ≈ 0.75–0.80, parasitic inductor DCR and MOSFET R_DS(on) cause voltage gain collapse and severe thermal runaway. Consider a coupled-inductor, tapped-inductor, or flyback topology.`
    );
  }
  warnings.push(
    `Input-Current Multiplication Note: In a Boost converter, average inductor current is I_in ≈ ${iLAvg.toFixed(2)} A (NOT I_out = ${ioutAmps} A). Sizing the inductor for I_out instead of I_in will cause immediate magnetic core saturation!`
  );

  return {
    valid: true,
    dutyCycleIdeal: dIdeal,
    averageInductorCurrentAmps: iLAvg,
    recommendedInductanceUh: lUh,
    rippleCurrentAmps: deltaIl,
    peakInductorCurrentAmps: iPeak,
    rmsInductorCurrentAmps: iRms,
    criticalLoadCurrentAmps: iOutCrit,
    assumptions: [
      'Continuous Conduction Mode (CCM) steady-state operation: V_out = V_in / (1 - D).',
      'Average inductor current equals average input current I_L,avg = I_out / [(1 - D)·η].',
    ],
    steps: [
      `1. Ideal CCM duty cycle: D = 1 - (V_in / V_out) = 1 - (${vinVolts} / ${voutVolts}) = ${(dIdeal * 100).toFixed(2)}%`,
      `2. Average inductor (input) current at η = ${(efficiencyEstimate * 100).toFixed(0)}%: I_L,avg = I_out / [(1 - D)·η] = ${iLAvg.toFixed(3)} A`,
      `3. Target inductor ripple current: ΔI_L = r · I_L,avg = ${targetRippleRatio} × ${iLAvg.toFixed(3)} A = ${deltaIl.toFixed(3)} A`,
      `4. Required boost inductance: L = (V_in · D) / (ΔI_L · f_s) = (${vinVolts} × ${dIdeal.toFixed(4)}) / (${deltaIl.toFixed(3)} × ${fswKhz} kHz) = ${lUh.toFixed(2)} µH`,
      `5. Peak switch & inductor current: I_pk = I_L,avg + ΔI_L/2 = ${iPeak.toFixed(3)} A`,
      `6. Critical (boundary) output current: I_out,crit = (ΔI_L/2)·(1 − D)·η = ${iOutCrit.toFixed(3)} A (below this output current the boost enters DCM at the entered ripple)`,
    ],
    warnings,
  };
}

// ============================================================================
// 6. Inductor Ripple Current & Volt-Second Balance Calculator
// ============================================================================
export interface InductorRippleResult {
  valid: boolean;
  error?: string;
  voltMicroseconds: number;
  rippleCurrentAmps: number;
  currentSlopeAmpsPerUs: number;
  onTimeUs: number;
  offTimeUs: number;
  assumptions: string[];
  steps: string[];
  warnings: string[];
}

export function calculateInductorRippleCurrent(params: {
  appliedOnVolts: number;
  inductanceUh: number;
  dutyCycle: number;
  fswKhz: number;
}): InductorRippleResult {
  const { appliedOnVolts, inductanceUh, dutyCycle, fswKhz } = params;
  if (
    !isFinitePositive(appliedOnVolts) ||
    !isFinitePositive(inductanceUh) ||
    !isFinitePositive(dutyCycle) ||
    dutyCycle >= 1 ||
    !isFinitePositive(fswKhz)
  ) {
    return {
      valid: false,
      error: 'Require V_on > 0 V, L > 0 µH, 0 < D < 1, and f_sw > 0 kHz.',
      voltMicroseconds: 0,
      rippleCurrentAmps: 0,
      currentSlopeAmpsPerUs: 0,
      onTimeUs: 0,
      offTimeUs: 0,
      assumptions: [],
      steps: [],
      warnings: [],
    };
  }

  const periodUs = 1000 / fswKhz;
  const tOnUs = dutyCycle * periodUs;
  const tOffUs = (1 - dutyCycle) * periodUs;
  const etProduct = appliedOnVolts * tOnUs; // V·µs
  const slope = appliedOnVolts / inductanceUh; // A/µs
  const deltaIl = etProduct / inductanceUh;

  return {
    valid: true,
    voltMicroseconds: etProduct,
    rippleCurrentAmps: deltaIl,
    currentSlopeAmpsPerUs: slope,
    onTimeUs: tOnUs,
    offTimeUs: tOffUs,
    assumptions: [
      'Constant inductance L over the switching cycle (no core saturation).',
      'Rectangular voltage pulse V_on applied across L during t_on = D / f_s.',
    ],
    steps: [
      `1. Switching period: T_s = 1 / ${fswKhz} kHz = ${periodUs.toFixed(3)} µs (t_on = ${tOnUs.toFixed(3)} µs, t_off = ${tOffUs.toFixed(3)} µs)`,
      `2. Volt-microsecond product (ET): V_on · t_on = ${appliedOnVolts} V × ${tOnUs.toFixed(3)} µs = ${etProduct.toFixed(2)} V·µs`,
      `3. Slew rate: di/dt = V_on / L = ${appliedOnVolts} V / ${inductanceUh} µH = ${slope.toFixed(4)} A/µs`,
      `4. Peak-to-peak ripple current: ΔI_L = (V_on · t_on) / L = ${etProduct.toFixed(2)} V·µs / ${inductanceUh} µH = ${deltaIl.toFixed(4)} A`,
    ],
    warnings: [],
  };
}

// ============================================================================
// 7. Peak, Valley & Triangular-Wave RMS Current Calculator
// ============================================================================
export interface PeakRmsCurrentResult {
  valid: boolean;
  error?: string;
  peakCurrentAmps: number;
  valleyCurrentAmps: number;
  dcAverageCurrentAmps: number;
  acRmsRippleAmps: number;
  totalRmsCurrentAmps: number;
  crestFactor: number;
  assumptions: string[];
  steps: string[];
  warnings: string[];
}

export function calculatePeakAndRmsCurrent(params: {
  dcCurrentAmps: number;
  rippleCurrentPeakToPeakAmps: number;
}): PeakRmsCurrentResult {
  const { dcCurrentAmps, rippleCurrentPeakToPeakAmps } = params;
  if (!isFiniteNonNegative(dcCurrentAmps) || !isFiniteNonNegative(rippleCurrentPeakToPeakAmps) || (dcCurrentAmps === 0 && rippleCurrentPeakToPeakAmps === 0)) {
    return {
      valid: false,
      error: 'DC average current I_DC and peak-to-peak ripple ΔI_L must be ≥ 0 A (at least one > 0).',
      peakCurrentAmps: 0,
      valleyCurrentAmps: 0,
      dcAverageCurrentAmps: 0,
      acRmsRippleAmps: 0,
      totalRmsCurrentAmps: 0,
      crestFactor: 0,
      assumptions: [],
      steps: [],
      warnings: [],
    };
  }

  const iPeak = dcCurrentAmps + rippleCurrentPeakToPeakAmps / 2;
  const iValley = dcCurrentAmps - rippleCurrentPeakToPeakAmps / 2;
  const iAcRms = rippleCurrentPeakToPeakAmps / Math.sqrt(12);
  const iTotalRms = Math.sqrt(dcCurrentAmps * dcCurrentAmps + iAcRms * iAcRms);
  const crestFactor = iTotalRms > 0 ? iPeak / iTotalRms : 1;

  const warnings: string[] = [];
  if (iValley < 0) {
    warnings.push(
      `Valley Current < 0 A (I_valley = ${iValley.toFixed(3)} A): In a non-synchronous converter (diode rectifier), current cannot reverse, so the converter enters Discontinuous Conduction Mode (DCM). In a synchronous converter (dual MOSFETs), inductor current reverses during the valley.`
    );
  }

  return {
    valid: true,
    peakCurrentAmps: iPeak,
    valleyCurrentAmps: iValley,
    dcAverageCurrentAmps: dcCurrentAmps,
    acRmsRippleAmps: iAcRms,
    totalRmsCurrentAmps: iTotalRms,
    crestFactor,
    assumptions: [
      'Continuous triangular current ripple ΔI_L superimposed on DC average current I_DC.',
      'Orthogonal decomposition: I_rms² = I_DC² + I_AC,rms² where I_AC,rms = ΔI_L / √12.',
    ],
    steps: [
      `1. Peak current (governs core saturation I_sat): I_pk = I_DC + ΔI_L/2 = ${dcCurrentAmps} + ${rippleCurrentPeakToPeakAmps}/2 = ${iPeak.toFixed(4)} A`,
      `2. Valley current: I_valley = I_DC - ΔI_L/2 = ${iValley.toFixed(4)} A`,
      `3. Triangular AC ripple RMS: I_AC,rms = ΔI_L / √12 = ${rippleCurrentPeakToPeakAmps} / 3.4641 = ${iAcRms.toFixed(4)} A`,
      `4. Total RMS current (governs copper heating I_rms): I_total,rms = √(I_DC² + I_AC,rms²) = ${iTotalRms.toFixed(4)} A`,
    ],
    warnings,
  };
}

// ============================================================================
// 8. Magnetic Flux Density (B_pk, ΔB) & Minimum Turns Calculator
// ============================================================================
export interface FluxDensityResult {
  valid: boolean;
  error?: string;
  peakFluxDensityTesla: number;
  acFluxSwingTesla: number;
  acFluxAmplitudeTesla: number;
  minimumTurnsToAvoidSat: number;
  saturationMarginPercent: number;
  assumptions: string[];
  steps: string[];
  warnings: string[];
}

export function calculateMagneticFluxDensity(params: {
  inductanceUh: number;
  peakCurrentAmps: number;
  rippleCurrentAmps: number;
  turnsN: number;
  effectiveAreaMm2: number;
  coreBsatTesla: number;
}): FluxDensityResult {
  const { inductanceUh, peakCurrentAmps, rippleCurrentAmps, turnsN, effectiveAreaMm2, coreBsatTesla } = params;
  if (
    !isFinitePositive(inductanceUh) ||
    !isFinitePositive(peakCurrentAmps) ||
    !isFiniteNonNegative(rippleCurrentAmps) ||
    !isFinitePositive(turnsN) ||
    !isFinitePositive(effectiveAreaMm2) ||
    !isFinitePositive(coreBsatTesla)
  ) {
    return {
      valid: false,
      error: 'All parameters (L, I_pk, N, A_e, B_sat) must be > 0, and ΔI_L ≥ 0.',
      peakFluxDensityTesla: 0,
      acFluxSwingTesla: 0,
      acFluxAmplitudeTesla: 0,
      minimumTurnsToAvoidSat: 0,
      saturationMarginPercent: 0,
      assumptions: [],
      steps: [],
      warnings: [],
    };
  }

  const L = inductanceUh * 1e-6;
  const Ae = effectiveAreaMm2 * 1e-6;
  const bPeak = (L * peakCurrentAmps) / (turnsN * Ae);
  const deltaB = (L * rippleCurrentAmps) / (turnsN * Ae);
  const bAcAmp = deltaB / 2;
  const nMin = Math.ceil((L * peakCurrentAmps) / (0.8 * coreBsatTesla * Ae));
  const satMargin = ((coreBsatTesla - bPeak) / coreBsatTesla) * 100;

  const warnings: string[] = [];
  if (bPeak >= coreBsatTesla) {
    warnings.push(
      `CORE SATURATION DETECTED (B_pk = ${bPeak.toFixed(3)} T ≥ B_sat = ${coreBsatTesla.toFixed(3)} T): The core permeability will collapse, causing inductance L to drop precipitously and current to spike destructively! Increase turns N ≥ ${nMin} or use a larger core cross-section A_e.`
    );
  } else if (satMargin < 20) {
    warnings.push(
      `Low Saturation Headroom (${satMargin.toFixed(1)}%): Ferrite B_sat drops significantly with temperature (typically ~0.48 T at 25°C down to ~0.36 T at 100°C). Maintain ≥20% margin below high-temperature B_sat.`
    );
  }

  return {
    valid: true,
    peakFluxDensityTesla: bPeak,
    acFluxSwingTesla: deltaB,
    acFluxAmplitudeTesla: bAcAmp,
    minimumTurnsToAvoidSat: nMin,
    saturationMarginPercent: satMargin,
    assumptions: [
      'Flux linkage relationship N·Φ_pk = L·I_pk where Φ_pk = B_pk·A_e.',
      'Uniform flux distribution across manufacturer effective cross-sectional area A_e.',
    ],
    steps: [
      `1. Convert effective core area: A_e = ${effectiveAreaMm2} mm² = ${Ae.toExponential(4)} m²`,
      `2. Peak magnetic flux density: B_pk = (L · I_pk) / (N · A_e) = (${L.toExponential(3)} H × ${peakCurrentAmps} A) / (${turnsN} × ${Ae.toExponential(3)} m²) = ${bPeak.toFixed(4)} T (${(bPeak * 1000).toFixed(1)} mT)`,
      `3. Peak-to-peak AC flux swing (drives core loss): ΔB = (L · ΔI_L) / (N · A_e) = ${deltaB.toFixed(4)} T (B_ac = ±${(bAcAmp * 1000).toFixed(1)} mT)`,
      `4. Minimum turns for B_pk ≤ 0.8·B_sat: N_min = ⌈(L · I_pk) / (0.8 · B_sat · A_e)⌉ = ${nMin} turns`,
    ],
    warnings,
  };
}

// ============================================================================
// 9. Transformer Turns Ratio & Reflected Impedance Calculator
// ============================================================================
export interface TransformerTurnsRatioResult {
  valid: boolean;
  error?: string;
  turnsRatioN: number;
  stepType: 'Step-Down' | 'Step-Up' | '1:1 Isolation';
  secondaryVoltageVolts: number;
  reflectedPrimaryImpedanceOhms: number;
  primaryCurrentAmps: number;
  secondaryCurrentAmps: number;
  assumptions: string[];
  steps: string[];
  warnings: string[];
}

export function calculateTransformerTurnsRatio(params: {
  primaryTurnsNp: number;
  secondaryTurnsNs: number;
  primaryVoltageVolts: number;
  loadImpedanceOhms: number;
}): TransformerTurnsRatioResult {
  const { primaryTurnsNp, secondaryTurnsNs, primaryVoltageVolts, loadImpedanceOhms } = params;
  if (
    !isFinitePositive(primaryTurnsNp) ||
    !isFinitePositive(secondaryTurnsNs) ||
    !isFinitePositive(primaryVoltageVolts) ||
    !isFinitePositive(loadImpedanceOhms)
  ) {
    return {
      valid: false,
      error: 'Primary turns N_p, secondary turns N_s, primary AC voltage V_p, and load impedance Z_L must all be > 0.',
      turnsRatioN: 0,
      stepType: '1:1 Isolation',
      secondaryVoltageVolts: 0,
      reflectedPrimaryImpedanceOhms: 0,
      primaryCurrentAmps: 0,
      secondaryCurrentAmps: 0,
      assumptions: [],
      steps: [],
      warnings: [],
    };
  }

  const n = primaryTurnsNp / secondaryTurnsNs;
  const stepType = Math.abs(n - 1) < 1e-4 ? '1:1 Isolation' : n > 1 ? 'Step-Down' : 'Step-Up';
  const vSec = primaryVoltageVolts / n;
  const zReflected = n * n * loadImpedanceOhms;
  const iSec = vSec / loadImpedanceOhms;
  const iPri = iSec / n;

  return {
    valid: true,
    turnsRatioN: n,
    stepType,
    secondaryVoltageVolts: vSec,
    reflectedPrimaryImpedanceOhms: zReflected,
    primaryCurrentAmps: iPri,
    secondaryCurrentAmps: iSec,
    assumptions: [
      'Ideal transformer approximation: unity coupling (k = 1), infinite magnetising inductance (L_m → ∞), zero winding resistance, and AC excitation.',
      'Transformers DO NOT transform steady-state DC voltage; applying pure DC saturates the core and causes fuse/winding failure.',
    ],
    steps: [
      `1. Turns ratio: n = N_p / N_s = ${primaryTurnsNp} / ${secondaryTurnsNs} = ${n.toFixed(4)} (${stepType})`,
      `2. Secondary voltage: V_s = V_p / n = ${primaryVoltageVolts} V / ${n.toFixed(4)} = ${vSec.toFixed(3)} V`,
      `3. Reflected impedance at primary: Z_p = n² · Z_s = (${n.toFixed(4)})² × ${loadImpedanceOhms} Ω = ${zReflected.toFixed(3)} Ω`,
      `4. Secondary current: I_s = V_s / Z_s = ${iSec.toFixed(4)} A | Primary current: I_p = I_s / n = ${iPri.toFixed(4)} A`,
    ],
    warnings: [],
  };
}

// ============================================================================
// 10. Practical Transformer Voltage, Current & Load Regulation Calculator
// ============================================================================
export interface TransformerRegulationResult {
  valid: boolean;
  error?: string;
  noLoadSecondaryVolts: number;
  fullLoadSecondaryVolts: number;
  equivalentSecondaryResistanceOhms: number;
  voltageDropVolts: number;
  regulationPercent: number;
  primaryFullLoadCurrentAmps: number;
  assumptions: string[];
  steps: string[];
  warnings: string[];
}

export function calculateTransformerVoltageCurrentRegulation(params: {
  primaryVolts: number;
  turnsRatioN: number;
  secondaryLoadCurrentAmps: number;
  primaryWindingResistanceOhms: number;
  secondaryWindingResistanceOhms: number;
}): TransformerRegulationResult {
  const {
    primaryVolts,
    turnsRatioN,
    secondaryLoadCurrentAmps,
    primaryWindingResistanceOhms,
    secondaryWindingResistanceOhms,
  } = params;
  if (
    !isFinitePositive(primaryVolts) ||
    !isFinitePositive(turnsRatioN) ||
    !isFinitePositive(secondaryLoadCurrentAmps) ||
    !isFiniteNonNegative(primaryWindingResistanceOhms) ||
    !isFiniteNonNegative(secondaryWindingResistanceOhms)
  ) {
    return {
      valid: false,
      error: 'V_p, turns ratio n, and load current I_s must be > 0; winding resistances must be ≥ 0 Ω.',
      noLoadSecondaryVolts: 0,
      fullLoadSecondaryVolts: 0,
      equivalentSecondaryResistanceOhms: 0,
      voltageDropVolts: 0,
      regulationPercent: 0,
      primaryFullLoadCurrentAmps: 0,
      assumptions: [],
      steps: [],
      warnings: [],
    };
  }

  const vNoLoad = primaryVolts / turnsRatioN;
  const rEqSec = secondaryWindingResistanceOhms + primaryWindingResistanceOhms / (turnsRatioN * turnsRatioN);
  const vDrop = secondaryLoadCurrentAmps * rEqSec;
  const iPri = secondaryLoadCurrentAmps / turnsRatioN;
  if (vDrop >= vNoLoad) {
    return {
      valid: false,
      error: `Impossible operating point: the resistive drop ΔV_s = I_s · R_eq,s = ${vDrop.toFixed(3)} V meets or exceeds the no-load secondary voltage V_s(NL) = ${vNoLoad.toFixed(3)} V, so the linear model predicts a non-positive full-load terminal voltage. Regulation is undefined in this region (it is not 100%) — reduce I_s or R_eq,s, or use a larger transformer.`,
      noLoadSecondaryVolts: vNoLoad,
      fullLoadSecondaryVolts: 0,
      equivalentSecondaryResistanceOhms: rEqSec,
      voltageDropVolts: vDrop,
      regulationPercent: 0,
      primaryFullLoadCurrentAmps: iPri,
      assumptions: [],
      steps: [],
      warnings: [],
    };
  }
  const vFullLoad = vNoLoad - vDrop;
  const regPercent = ((vNoLoad - vFullLoad) / vFullLoad) * 100;

  const warnings: string[] = [];
  if (regPercent > 15) {
    warnings.push(
      `High Voltage Regulation Drop (${regPercent.toFixed(1)}%): Under no-load conditions, secondary voltage rises to ${vNoLoad.toFixed(2)} V. Ensure downstream rectifier capacitors and LDOs are rated for the unloaded peak voltage (√2 × ${vNoLoad.toFixed(2)} V = ${(vNoLoad * Math.SQRT2).toFixed(2)} V_pk).`
    );
  }

  return {
    valid: true,
    noLoadSecondaryVolts: vNoLoad,
    fullLoadSecondaryVolts: vFullLoad,
    equivalentSecondaryResistanceOhms: rEqSec,
    voltageDropVolts: vDrop,
    regulationPercent: regPercent,
    primaryFullLoadCurrentAmps: iPri,
    assumptions: [
      'Cantilever equivalent circuit referred to the secondary winding: R_eq,s = R_s + R_p / n².',
      'Resistive unity-power-factor load (neglecting leakage reactance drop I_s·X_leak,s).',
    ],
    steps: [
      `1. Unloaded secondary voltage: V_s(NL) = V_p / n = ${primaryVolts} V / ${turnsRatioN} = ${vNoLoad.toFixed(3)} V`,
      `2. Equivalent resistance referred to secondary: R_eq,s = R_s + R_p/n² = ${secondaryWindingResistanceOhms} + ${primaryWindingResistanceOhms}/${turnsRatioN}² = ${rEqSec.toFixed(4)} Ω`,
      `3. Full-load resistive voltage drop: ΔV_s = I_s · R_eq,s = ${secondaryLoadCurrentAmps} A × ${rEqSec.toFixed(4)} Ω = ${vDrop.toFixed(3)} V`,
      `4. Full-load terminal voltage: V_s(FL) = ${vFullLoad.toFixed(3)} V → Voltage Regulation = ${regPercent.toFixed(2)}%`,
    ],
    warnings,
  };
}

// ============================================================================
// 11. Transformer VA Rating, Core/Copper Losses & Efficiency Calculator
// ============================================================================
export interface TransformerVaEfficiencyResult {
  valid: boolean;
  error?: string;
  apparentPowerVa: number;
  realOutputPowerWatts: number;
  totalLossesWatts: number;
  efficiencyPercent: number;
  optimalLoadFractionForMaxEfficiency: number;
  assumptions: string[];
  steps: string[];
  warnings: string[];
}

export function calculateTransformerVaAndEfficiency(params: {
  secondaryVoltsRms: number;
  secondaryCurrentRms: number;
  loadPowerFactor: number;
  coreLossWatts: number;
  copperLossAtFullLoadWatts: number;
}): TransformerVaEfficiencyResult {
  const { secondaryVoltsRms, secondaryCurrentRms, loadPowerFactor, coreLossWatts, copperLossAtFullLoadWatts } = params;
  if (
    !isFinitePositive(secondaryVoltsRms) ||
    !isFinitePositive(secondaryCurrentRms) ||
    !isFinitePositive(loadPowerFactor) ||
    loadPowerFactor > 1 ||
    !isFiniteNonNegative(coreLossWatts) ||
    !isFiniteNonNegative(copperLossAtFullLoadWatts)
  ) {
    return {
      valid: false,
      error: 'Require V_s > 0 V, I_s > 0 A, 0 < PF ≤ 1, P_core ≥ 0 W, and P_cu ≥ 0 W.',
      apparentPowerVa: 0,
      realOutputPowerWatts: 0,
      totalLossesWatts: 0,
      efficiencyPercent: 0,
      optimalLoadFractionForMaxEfficiency: 0,
      assumptions: [],
      steps: [],
      warnings: [],
    };
  }

  const sVa = secondaryVoltsRms * secondaryCurrentRms;
  const pOut = sVa * loadPowerFactor;
  const pLoss = coreLossWatts + copperLossAtFullLoadWatts;
  const pIn = pOut + pLoss;
  const effPercent = pIn > 0 ? (pOut / pIn) * 100 : 0;
  const optFraction = copperLossAtFullLoadWatts > 0 ? Math.sqrt(coreLossWatts / copperLossAtFullLoadWatts) : 1;

  const warnings: string[] = [];
  if (loadPowerFactor < 0.75) {
    warnings.push(
      `Low Power Factor / Bridge Rectifier Warning (PF = ${loadPowerFactor.toFixed(2)}): Capacitive-input bridge rectifiers draw high-crest-factor current pulses (PF ≈ 0.55–0.65). A transformer supplying ${pOut.toFixed(1)} W DC must be rated for ≥ ${(pOut / loadPowerFactor).toFixed(1)} VA to prevent copper overheating.`
    );
  }

  return {
    valid: true,
    apparentPowerVa: sVa,
    realOutputPowerWatts: pOut,
    totalLossesWatts: pLoss,
    efficiencyPercent: effPercent,
    optimalLoadFractionForMaxEfficiency: optFraction,
    assumptions: [
      'Apparent power S = V_rms · I_rms [VA] sizes winding wire gauge and core window area.',
      'Peak transformer efficiency occurs at the load fraction α where variable copper loss α²·P_cu(FL) equals fixed core loss P_core.',
    ],
    steps: [
      `1. Apparent power rating: S = V_s,rms × I_s,rms = ${secondaryVoltsRms} V × ${secondaryCurrentRms} A = ${sVa.toFixed(2)} VA`,
      `2. Real delivered output power: P_out = S × PF = ${sVa.toFixed(2)} VA × ${loadPowerFactor} = ${pOut.toFixed(2)} W`,
      `3. Total internal power dissipation: P_loss = P_core + P_cu = ${coreLossWatts} W + ${copperLossAtFullLoadWatts} W = ${pLoss.toFixed(2)} W`,
      `4. Energy efficiency: η = P_out / (P_out + P_loss) = ${effPercent.toFixed(2)}%`,
      `5. Maximum efficiency load point: α_opt = √(P_core / P_cu,FL) = ${(optFraction * 100).toFixed(1)}% of full load`,
    ],
    warnings,
  };
}

// ============================================================================
// 12. LC Resonance Calculator
// ============================================================================
export interface LcResonanceResult {
  valid: boolean;
  error?: string;
  resonantFrequencyHz: number;
  resonantFrequencyKhz: number;
  angularFrequencyRadPerSec: number;
  characteristicImpedanceOhms: number;
  reactanceAtResonanceOhms: number;
  assumptions: string[];
  steps: string[];
  warnings: string[];
}

export function calculateLcResonance(params: {
  inductanceUh: number;
  capacitanceNf: number;
}): LcResonanceResult {
  const { inductanceUh, capacitanceNf } = params;
  if (!isFinitePositive(inductanceUh) || !isFinitePositive(capacitanceNf)) {
    return {
      valid: false,
      error: 'Inductance L (µH) and capacitance C (nF) must both be positive (> 0).',
      resonantFrequencyHz: 0,
      resonantFrequencyKhz: 0,
      angularFrequencyRadPerSec: 0,
      characteristicImpedanceOhms: 0,
      reactanceAtResonanceOhms: 0,
      assumptions: [],
      steps: [],
      warnings: [],
    };
  }

  const L = inductanceUh * 1e-6;
  const C = capacitanceNf * 1e-9;
  const omega0 = 1 / Math.sqrt(L * C);
  const f0Hz = omega0 / (2 * Math.PI);
  const z0 = Math.sqrt(L / C);

  return {
    valid: true,
    resonantFrequencyHz: f0Hz,
    resonantFrequencyKhz: f0Hz / 1000,
    angularFrequencyRadPerSec: omega0,
    characteristicImpedanceOhms: z0,
    reactanceAtResonanceOhms: z0,
    assumptions: [
      'Lossless LC tank where inductive reactance X_L = 2πf₀L equals capacitive reactance X_C = 1/(2πf₀C).',
      'At f₀, stored energy oscillates between magnetic field (½LI²) and electric field (½CV²).',
    ],
    steps: [
      `1. Convert units: L = ${L.toExponential(4)} H, C = ${C.toExponential(4)} F`,
      `2. Angular resonant frequency: ω₀ = 1 / √(L·C) = ${omega0.toFixed(1)} rad/s`,
      `3. Resonant frequency: f₀ = 1 / (2π√(L·C)) = ${f0Hz.toFixed(2)} Hz (${(f0Hz / 1000).toFixed(3)} kHz)`,
      `4. Characteristic tank impedance: Z₀ = √(L / C) = ${z0.toFixed(2)} Ω`,
    ],
    warnings: [],
  };
}

// ============================================================================
// 13. Series RLC Resonance, Q Factor, Bandwidth & Damping Calculator
// ============================================================================
export interface RlcResonanceResult {
  valid: boolean;
  error?: string;
  resonantFrequencyHz: number;
  characteristicImpedanceOhms: number;
  qualityFactorQ: number;
  dampingRatioZeta: number;
  bandwidthHz: number;
  lowerCutoffHz: number;
  upperCutoffHz: number;
  dampingRegime: 'Underdamped (Oscillatory)' | 'Critically Damped' | 'Overdamped';
  assumptions: string[];
  steps: string[];
  warnings: string[];
}

export function calculateRlcResonance(params: {
  inductanceUh: number;
  capacitanceNf: number;
  seriesResistanceOhms: number;
}): RlcResonanceResult {
  const { inductanceUh, capacitanceNf, seriesResistanceOhms } = params;
  if (!isFinitePositive(inductanceUh) || !isFinitePositive(capacitanceNf) || !isFinitePositive(seriesResistanceOhms)) {
    return {
      valid: false,
      error: 'Inductance L (µH), capacitance C (nF), and series resistance R (Ω) must all be > 0.',
      resonantFrequencyHz: 0,
      characteristicImpedanceOhms: 0,
      qualityFactorQ: 0,
      dampingRatioZeta: 0,
      bandwidthHz: 0,
      lowerCutoffHz: 0,
      upperCutoffHz: 0,
      dampingRegime: 'Underdamped (Oscillatory)',
      assumptions: [],
      steps: [],
      warnings: [],
    };
  }

  const L = inductanceUh * 1e-6;
  const C = capacitanceNf * 1e-9;
  const f0 = 1 / (2 * Math.PI * Math.sqrt(L * C));
  const z0 = Math.sqrt(L / C);
  const qFactor = z0 / seriesResistanceOhms;
  const zeta = 1 / (2 * qFactor);
  const bw = f0 / qFactor;
  const fLow = Math.max(0, f0 - bw / 2);
  const fHigh = f0 + bw / 2;

  let regime: 'Underdamped (Oscillatory)' | 'Critically Damped' | 'Overdamped' = 'Underdamped (Oscillatory)';
  if (Math.abs(zeta - 1) < 0.02) regime = 'Critically Damped';
  else if (zeta > 1) regime = 'Overdamped';

  const warnings: string[] = [];
  if (qFactor > 10) {
    warnings.push(
      `High Resonant Peaking Warning (Q = ${qFactor.toFixed(1)}, +${(20 * Math.log10(qFactor)).toFixed(1)} dB): If this is an input EMI LC filter ahead of a DC-DC converter, high Q can cause voltage overshoot (V_peak ≈ Q·V_step) and negative-input-impedance oscillation. Add a parallel RC damping leg with R_damp ≈ Z₀ = ${z0.toFixed(1)} Ω.`
    );
  }

  return {
    valid: true,
    resonantFrequencyHz: f0,
    characteristicImpedanceOhms: z0,
    qualityFactorQ: qFactor,
    dampingRatioZeta: zeta,
    bandwidthHz: bw,
    lowerCutoffHz: fLow,
    upperCutoffHz: fHigh,
    dampingRegime: regime,
    assumptions: [
      'Series RLC network where total resistance R = R_source + DCR + ESR.',
      'Series Q factor Q = (1/R)·√(L/C) and damping ratio ζ = R / (2√(L/C)) = 1/(2Q).',
    ],
    steps: [
      `1. Resonant frequency: f₀ = 1 / (2π√(LC)) = ${f0.toFixed(2)} Hz`,
      `2. Characteristic impedance: Z₀ = √(L/C) = ${z0.toFixed(2)} Ω`,
      `3. Series Q-factor: Q = Z₀ / R = ${z0.toFixed(2)} / ${seriesResistanceOhms} = ${qFactor.toFixed(3)}`,
      `4. Damping ratio: ζ = 1 / (2Q) = ${zeta.toFixed(3)} (${regime})`,
      `5. -3 dB Bandwidth: BW = f₀ / Q = ${bw.toFixed(2)} Hz (Passband: ${fLow.toFixed(1)} Hz to ${fHigh.toFixed(1)} Hz)`,
    ],
    warnings,
  };
}

// ============================================================================
// 14. Copper-Loss & High-Frequency Skin-Depth Calculator
// ============================================================================
export interface CopperLossResult {
  valid: boolean;
  error?: string;
  dcResistanceOhms: number;
  skinDepthMm: number;
  acResistanceFactorFr: number;
  dcCopperLossWatts: number;
  acCopperLossWatts: number;
  totalCopperLossWatts: number;
  currentDensityAmpsPerMm2: number;
  assumptions: string[];
  steps: string[];
  warnings: string[];
}

export function calculateCopperLoss(params: {
  wireLengthMeters: number;
  wireDiameterMm: number;
  dcCurrentAmps: number;
  acRmsCurrentAmps: number;
  frequencyKhz: number;
  operatingTempC: number;
}): CopperLossResult {
  const { wireLengthMeters, wireDiameterMm, dcCurrentAmps, acRmsCurrentAmps, frequencyKhz, operatingTempC } = params;
  if (
    !isFinitePositive(wireLengthMeters) ||
    !isFinitePositive(wireDiameterMm) ||
    !isFiniteNonNegative(dcCurrentAmps) ||
    !isFiniteNonNegative(acRmsCurrentAmps) ||
    !isFinitePositive(frequencyKhz) ||
    operatingTempC < -55 ||
    operatingTempC > 250
  ) {
    return {
      valid: false,
      error: 'Require wire length > 0 m, wire diameter > 0 mm, currents ≥ 0 A, f > 0 kHz, and T between -55°C and 250°C.',
      dcResistanceOhms: 0,
      skinDepthMm: 0,
      acResistanceFactorFr: 1,
      dcCopperLossWatts: 0,
      acCopperLossWatts: 0,
      totalCopperLossWatts: 0,
      currentDensityAmpsPerMm2: 0,
      assumptions: [],
      steps: [],
      warnings: [],
    };
  }

  // Copper resistivity at 20°C: 1.724e-8 Ω·m, temperature coefficient α = 0.00393 /°C
  const rhoTemp = 1.724e-8 * (1 + 0.00393 * (operatingTempC - 20));
  const radiusM = (wireDiameterMm * 1e-3) / 2;
  const areaM2 = Math.PI * radiusM * radiusM;
  const areaMm2 = areaM2 * 1e6;
  const rDc = (rhoTemp * wireLengthMeters) / areaM2;

  const freqHz = frequencyKhz * 1e3;
  const skinDepthM = Math.sqrt(rhoTemp / (Math.PI * freqHz * MU_0));
  const skinDepthMm = skinDepthM * 1000;

  // Approximate single-conductor skin-effect AC resistance ratio F_R = R_AC / R_DC
  const ratioDToDelta = wireDiameterMm / (2 * skinDepthMm);
  const fr = ratioDToDelta <= 1 ? 1 + Math.pow(ratioDToDelta, 4) / 3 : ratioDToDelta + 0.25;

  const pDc = dcCurrentAmps * dcCurrentAmps * rDc;
  const pAc = acRmsCurrentAmps * acRmsCurrentAmps * rDc * fr;
  const pTotal = pDc + pAc;
  const iTotalRms = Math.sqrt(dcCurrentAmps * dcCurrentAmps + acRmsCurrentAmps * acRmsCurrentAmps);
  const jDensity = iTotalRms / areaMm2;

  const warnings: string[] = [];
  if (wireDiameterMm > 2 * skinDepthMm) {
    warnings.push(
      `Skin-Effect Penalty (d = ${wireDiameterMm.toFixed(2)} mm > 2δ = ${(2 * skinDepthMm).toFixed(2)} mm at ${frequencyKhz} kHz): High-frequency AC current crowds into the outer ${skinDepthMm.toFixed(3)} mm skin of the conductor (F_R ≈ ${fr.toFixed(2)}×). Furthermore, multi-layer windings suffer severe Dowell proximity-effect losses. Use multi-strand Litz wire or thin copper foil.`
    );
  }
  if (jDensity > 6.0) {
    warnings.push(
      `High Current Density (J = ${jDensity.toFixed(2)} A/mm²): Natural-convection magnetics typically target J = 3.0–5.0 A/mm². Verify core hotspot temperature rise.`
    );
  }

  return {
    valid: true,
    dcResistanceOhms: rDc,
    skinDepthMm,
    acResistanceFactorFr: fr,
    dcCopperLossWatts: pDc,
    acCopperLossWatts: pAc,
    totalCopperLossWatts: pTotal,
    currentDensityAmpsPerMm2: jDensity,
    assumptions: [
      `Annealed copper resistivity corrected to ${operatingTempC}°C: ρ(T) = ρ₂₀·[1 + 0.00393·(T - 20)].`,
      'Single-layer skin-effect factor F_R calculated from wire radius vs. skin depth δ = √(ρ / πfµ₀); multi-layer proximity effect requires Dowell’s equation.',
    ],
    steps: [
      `1. Copper wire cross-section: A_cu = ${areaMm2.toFixed(4)} mm² | DCR at ${operatingTempC}°C = ${rDc.toFixed(4)} Ω`,
      `2. Skin depth at ${frequencyKhz} kHz: δ = √(ρ / πfµ₀) = ${skinDepthMm.toFixed(3)} mm`,
      `3. AC skin resistance multiplier: F_R = R_AC / R_DC ≈ ${fr.toFixed(2)}×`,
      `4. Copper loss breakdown: P_DC = I_DC²·R_DC = ${pDc.toFixed(3)} W | P_AC = I_AC,rms²·R_AC = ${pAc.toFixed(3)} W → Total P_cu = ${pTotal.toFixed(3)} W`,
      `5. RMS current density: J = I_total,rms / A_cu = ${jDensity.toFixed(2)} A/mm²`,
    ],
    warnings,
  };
}

// ============================================================================
// 15. Inductor Saturation Margin & Gapped Core Reluctance Calculator
// ============================================================================
export interface SaturationMarginResult {
  valid: boolean;
  error?: string;
  currentMarginPercent: number;
  fluxMarginPercent: number;
  effectivePeakFluxTesla: number;
  safetyStatus: 'SAFE (≥20% Margin)' | 'MARGINAL (0–20% Margin)' | 'SATURATED (DANGER)';
  assumptions: string[];
  steps: string[];
  warnings: string[];
}

export function calculateInductorSaturationMargin(params: {
  operatingPeakCurrentAmps: number;
  datasheetIsatAmps: number;
  operatingPeakFluxTesla: number;
  highTempBsatTesla: number;
}): SaturationMarginResult {
  const { operatingPeakCurrentAmps, datasheetIsatAmps, operatingPeakFluxTesla, highTempBsatTesla } = params;
  if (
    !isFinitePositive(operatingPeakCurrentAmps) ||
    !isFinitePositive(datasheetIsatAmps) ||
    !isFinitePositive(operatingPeakFluxTesla) ||
    !isFinitePositive(highTempBsatTesla)
  ) {
    return {
      valid: false,
      error: 'Operating I_pk, datasheet I_sat, operating B_pk, and high-temperature B_sat must all be > 0.',
      currentMarginPercent: 0,
      fluxMarginPercent: 0,
      effectivePeakFluxTesla: 0,
      safetyStatus: 'SATURATED (DANGER)',
      assumptions: [],
      steps: [],
      warnings: [],
    };
  }

  const iMargin = ((datasheetIsatAmps - operatingPeakCurrentAmps) / datasheetIsatAmps) * 100;
  const bMargin = ((highTempBsatTesla - operatingPeakFluxTesla) / highTempBsatTesla) * 100;
  const worstMargin = Math.min(iMargin, bMargin);

  let status: 'SAFE (≥20% Margin)' | 'MARGINAL (0–20% Margin)' | 'SATURATED (DANGER)' = 'SAFE (≥20% Margin)';
  if (worstMargin <= 0) status = 'SATURATED (DANGER)';
  else if (worstMargin < 20) status = 'MARGINAL (0–20% Margin)';

  const warnings: string[] = [];
  if (status === 'SATURATED (DANGER)') {
    warnings.push(
      'CRITICAL SATURATION FAILURE: Operating current or flux density exceeds core saturation rating! In ferrite cores, saturation is abrupt ("sharp knee"), causing incremental inductance L_inc = dλ/di to collapse by >80% within microseconds.'
    );
  } else if (status === 'MARGINAL (0–20% Margin)') {
    warnings.push(
      'Marginal Saturation Headroom (<20%): Account for inductor inductance tolerance (±20%), transient load steps, startup inrush, and ferrite B_sat reduction at 100°C.'
    );
  }

  return {
    valid: true,
    currentMarginPercent: iMargin,
    fluxMarginPercent: bMargin,
    effectivePeakFluxTesla: operatingPeakFluxTesla,
    safetyStatus: status,
    assumptions: [
      'Datasheet I_sat is typically defined at a 10%, 20%, or 30% drop in incremental inductance ΔL/L₀.',
      'Ferrite saturation flux density B_sat decreases with temperature (always evaluate B_sat at 100°C, not 25°C).',
    ],
    steps: [
      `1. Current saturation margin: (I_sat - I_pk) / I_sat = (${datasheetIsatAmps} A - ${operatingPeakCurrentAmps} A) / ${datasheetIsatAmps} A = ${iMargin.toFixed(1)}%`,
      `2. High-temperature flux density margin: (B_sat,100°C - B_pk) / B_sat,100°C = (${highTempBsatTesla} T - ${operatingPeakFluxTesla} T) / ${highTempBsatTesla} T = ${bMargin.toFixed(1)}%`,
      `3. Overall magnetic operating status: ${status}`,
    ],
    warnings,
  };
}
