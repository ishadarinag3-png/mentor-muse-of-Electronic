/**
 * RESISTOR INTERACTIVE CALCULATOR ENGINE
 *
 * Pure, range-validated engineering calculation functions for all 8 Resistor
 * interactive calculators. Used by both the UI components and automated test suites.
 */

export interface CalculatorStepOutput {
  stepNumber: number;
  title: string;
  formulaLatex: string;
  substitutionText: string;
  resultText: string;
}

export interface CalculatorExecutionResult<TData> {
  valid: boolean;
  errorMessage?: string;
  warnings: string[];
  steps: CalculatorStepOutput[];
  data?: TData;
}

const E24_MANTISSAS = [
  1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.7, 3.0,
  3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1,
];

export function findNearestE24Resistance(targetOhms: number): number {
  if (!Number.isFinite(targetOhms) || targetOhms <= 0) return 0;
  const decade = Math.pow(10, Math.floor(Math.log10(targetOhms)));
  const normalized = targetOhms / decade;
  let best = E24_MANTISSAS[0] * decade;
  let minDiff = Math.abs(targetOhms - best);

  for (const m of E24_MANTISSAS) {
    const candidate = Number((m * decade).toPrecision(4));
    const diff = Math.abs(targetOhms - candidate);
    if (diff < minDiff) {
      minDiff = diff;
      best = candidate;
    }
  }
  const nextDecadeCandidate = Number((10.0 * decade).toPrecision(4));
  if (Math.abs(targetOhms - nextDecadeCandidate) < minDiff) {
    best = nextDecadeCandidate;
  }
  return best;
}

export function formatResistanceEngineering(ohms: number): string {
  if (!Number.isFinite(ohms) || ohms < 0) return 'Invalid';
  if (ohms === 0) return '0 Ω (Jumper)';
  if (ohms < 1) return `${(ohms * 1000).toFixed(2).replace(/\.?0+$/, '')} mΩ`;
  if (ohms < 1000) return `${ohms.toFixed(2).replace(/\.?0+$/, '')} Ω`;
  if (ohms < 1_000_000) return `${(ohms / 1000).toFixed(3).replace(/\.?0+$/, '')} kΩ`;
  return `${(ohms / 1_000_000).toFixed(3).replace(/\.?0+$/, '')} MΩ`;
}

// ============================================================================
// 1. OHM'S LAW & POWER DISSIPATION CALCULATOR
// ============================================================================

export type OhmsLawSolveMode = 'solve-v' | 'solve-i' | 'solve-r';

export interface OhmsLawInput {
  mode: OhmsLawSolveMode;
  voltageV?: number;
  currentA?: number;
  resistanceOhms?: number;
}

export interface OhmsLawOutput {
  voltageV: number;
  currentA: number;
  currentMa: number;
  resistanceOhms: number;
  conductanceSiemens: number;
  powerWatts: number;
  powerMilliwatts: number;
  nearestE24Ohms: number;
}

export function calculateOhmsLawAndPower(input: OhmsLawInput): CalculatorExecutionResult<OhmsLawOutput> {
  const warnings: string[] = [];
  const steps: CalculatorStepOutput[] = [];

  let V = input.voltageV ?? 0;
  let I = input.currentA ?? 0;
  let R = input.resistanceOhms ?? 0;

  if (input.mode === 'solve-v') {
    if (!Number.isFinite(I) || I < 0 || I > 10_000) {
      return { valid: false, errorMessage: 'Current I must be a finite non-negative value between 0 A and 10,000 A.', warnings, steps };
    }
    if (!Number.isFinite(R) || R <= 0 || R > 1e12) {
      return { valid: false, errorMessage: 'Resistance R must be strictly positive (0 < R ≤ 1 TΩ).', warnings, steps };
    }
    V = I * R;
    steps.push({
      stepNumber: 1,
      title: 'Calculate Voltage Drop (Ohm’s Law)',
      formulaLatex: 'V = I \\cdot R',
      substitutionText: `V = ${I} A × ${R} Ω`,
      resultText: `V = ${V.toFixed(4)} V`,
    });
  } else if (input.mode === 'solve-i') {
    if (!Number.isFinite(V) || V < 0 || V > 100_000) {
      return { valid: false, errorMessage: 'Voltage V must be a finite non-negative value between 0 V and 100 kV.', warnings, steps };
    }
    if (!Number.isFinite(R) || R <= 0 || R > 1e12) {
      return { valid: false, errorMessage: 'Resistance R must be strictly positive (R > 0 Ω) to avoid division by zero (short circuit).', warnings, steps };
    }
    I = V / R;
    steps.push({
      stepNumber: 1,
      title: 'Calculate Current Through Resistor',
      formulaLatex: 'I = \\frac{V}{R}',
      substitutionText: `I = ${V} V / ${R} Ω`,
      resultText: `I = ${I.toFixed(6)} A (${(I * 1000).toFixed(3)} mA)`,
    });
  } else {
    if (!Number.isFinite(V) || V < 0 || V > 100_000) {
      return { valid: false, errorMessage: 'Voltage V must be a finite non-negative value between 0 V and 100 kV.', warnings, steps };
    }
    if (!Number.isFinite(I) || I <= 0 || I > 10_000) {
      return { valid: false, errorMessage: 'Current I must be strictly positive (I > 0 A) to solve for finite resistance.', warnings, steps };
    }
    R = V / I;
    steps.push({
      stepNumber: 1,
      title: 'Calculate Required Resistance',
      formulaLatex: 'R = \\frac{V}{I}',
      substitutionText: `R = ${V} V / ${I} A`,
      resultText: `R = ${R.toFixed(4)} Ω (${formatResistanceEngineering(R)})`,
    });
  }

  const P = V * I;
  const G = 1 / R;
  const nearestE24 = findNearestE24Resistance(R);

  steps.push({
    stepNumber: 2,
    title: 'Calculate Electrical Power Dissipation (Joule Heating)',
    formulaLatex: 'P = V \\cdot I = I^2 R = \\frac{V^2}{R}',
    substitutionText: `P = ${V.toFixed(4)} V × ${I.toFixed(6)} A`,
    resultText: `P = ${P.toFixed(4)} W (${(P * 1000).toFixed(2)} mW)`,
  });

  steps.push({
    stepNumber: 3,
    title: 'Evaluate Conductance & Nearest Standard E24 Value',
    formulaLatex: 'G = \\frac{1}{R}',
    substitutionText: `G = 1 / ${R.toFixed(4)} Ω`,
    resultText: `G = ${G.toExponential(3)} S | Nearest E24 = ${formatResistanceEngineering(nearestE24)}`,
  });

  if (P > 0.25) {
    warnings.push(
      `Dissipated power (${P.toFixed(3)} W) exceeds a standard 0.25 W (1/4 W) axial or 1206 SMD rating. Check ambient temperature and datasheet derating curve.`,
    );
  }
  if (V > 150) {
    warnings.push(
      `Applied voltage (${V.toFixed(1)} V) exceeds typical 0603/0805 SMD maximum working voltage (75 V–150 V). Verify dielectric working voltage limit or use a series HV chain.`,
    );
  }
  // Solved-output range check (D-LIBR-007): each quantity is input-capped in the
  // modes that take it as an input (V ≤ 100 kV, I ≤ 10,000 A, R ≤ 1 TΩ); a solved
  // value beyond its own cap is an arithmetic extrapolation, not a usable result.
  if (input.mode === 'solve-v' && V > 100_000) {
    warnings.push(
      `Solved voltage (${V.toExponential(3)} V) exceeds this calculator's 100 kV range for voltage (the cap applied when V is an input). Treat it as an arithmetic extrapolation from the entered I and R, not as a realisable resistor voltage — re-check the entered current/resistance magnitudes.`,
    );
  }
  if (input.mode === 'solve-i' && I > 10_000) {
    warnings.push(
      `Solved current (${I.toExponential(3)} A) exceeds this calculator's 10,000 A range for current (the cap applied when I is an input). Treat it as an arithmetic extrapolation, not as a realisable resistor current — re-check the entered voltage/resistance magnitudes.`,
    );
  }
  if (input.mode === 'solve-r' && R > 1e12) {
    warnings.push(
      `Solved resistance (${R.toExponential(3)} Ω) exceeds this calculator's 1 TΩ range for resistance (the cap applied when R is an input). Treat it as an arithmetic extrapolation, not as a selectable resistor value — re-check the entered voltage/current magnitudes.`,
    );
  }

  return {
    valid: true,
    warnings,
    steps,
    data: {
      voltageV: V,
      currentA: I,
      currentMa: I * 1000,
      resistanceOhms: R,
      conductanceSiemens: G,
      powerWatts: P,
      powerMilliwatts: P * 1000,
      nearestE24Ohms: nearestE24,
    },
  };
}

// ============================================================================
// 2. RESISTOR POWER-RATING & DATASHEET DERATING CALCULATOR
// ============================================================================

export interface PowerDeratingInput {
  actualPowerW: number;
  appliedVoltageV: number;
  resistanceOhms: number;
  ratedPowerAt70CW: number;
  ambientTempC: number;
  ratedCornerTempC: number; // Typically 70°C
  maxOperatingTempC: number; // Typically 155°C or 175°C
  maxWorkingVoltageV: number; // Datasheet Vmax
}

export interface PowerDeratingOutput {
  deratingFactorPercent: number;
  allowablePowerAtAmbientW: number;
  powerUtilizationPercentOfAllowable: number;
  estimatedHotspotTempC: number;
  inferredThermalResistanceCPerW: number;
  criticalResistanceOhms: number;
  voltageLimitedMaxPowerW: number;
  effectiveMaxSafePowerW: number;
  status: 'SAFE' | 'MARGINAL' | 'OVERLOAD';
}

export function calculateResistorPowerDerating(
  input: PowerDeratingInput,
): CalculatorExecutionResult<PowerDeratingOutput> {
  const warnings: string[] = [];
  const steps: CalculatorStepOutput[] = [];

  const {
    actualPowerW,
    appliedVoltageV,
    resistanceOhms,
    ratedPowerAt70CW,
    ambientTempC,
    ratedCornerTempC,
    maxOperatingTempC,
    maxWorkingVoltageV,
  } = input;

  if (!Number.isFinite(actualPowerW) || actualPowerW < 0) {
    return { valid: false, errorMessage: 'Actual dissipated power must be ≥ 0 W.', warnings, steps };
  }
  if (!Number.isFinite(appliedVoltageV) || appliedVoltageV < 0) {
    return { valid: false, errorMessage: 'Applied voltage V_app must be a finite value ≥ 0 V.', warnings, steps };
  }
  if (!Number.isFinite(ambientTempC) || !Number.isFinite(ratedCornerTempC) || !Number.isFinite(maxOperatingTempC)) {
    return { valid: false, errorMessage: 'Ambient, rated-corner and maximum operating temperatures must all be finite values.', warnings, steps };
  }
  if (!Number.isFinite(ratedPowerAt70CW) || ratedPowerAt70CW <= 0) {
    return { valid: false, errorMessage: 'Rated power must be strictly positive (P_rated > 0 W).', warnings, steps };
  }
  if (!Number.isFinite(resistanceOhms) || resistanceOhms <= 0) {
    return { valid: false, errorMessage: 'Resistance must be strictly positive (R > 0 Ω).', warnings, steps };
  }
  if (maxOperatingTempC <= ratedCornerTempC) {
    return {
      valid: false,
      errorMessage: 'Maximum operating temperature T_max must be strictly greater than rated corner temperature T_rated.',
      warnings,
      steps,
    };
  }
  if (ambientTempC < -65 || ambientTempC > 250) {
    return {
      valid: false,
      errorMessage: 'Ambient temperature T_amb must be within realistic physical bounds (-65°C to +250°C).',
      warnings,
      steps,
    };
  }
  if (!Number.isFinite(maxWorkingVoltageV) || maxWorkingVoltageV <= 0) {
    return { valid: false, errorMessage: 'Maximum working voltage V_max must be > 0 V.', warnings, steps };
  }

  let deratingFactor = 1.0;
  if (ambientTempC <= ratedCornerTempC) {
    deratingFactor = 1.0;
  } else if (ambientTempC >= maxOperatingTempC) {
    deratingFactor = 0.0;
  } else {
    deratingFactor = (maxOperatingTempC - ambientTempC) / (maxOperatingTempC - ratedCornerTempC);
  }

  const allowablePowerAtAmbientW = ratedPowerAt70CW * deratingFactor;
  const inferredThermalResistanceCPerW = (maxOperatingTempC - ratedCornerTempC) / ratedPowerAt70CW;
  const estimatedHotspotTempC = ambientTempC + actualPowerW * inferredThermalResistanceCPerW;
  const criticalResistanceOhms = (maxWorkingVoltageV * maxWorkingVoltageV) / ratedPowerAt70CW;
  const voltageLimitedMaxPowerW = (maxWorkingVoltageV * maxWorkingVoltageV) / resistanceOhms;
  const effectiveMaxSafePowerW = Math.min(allowablePowerAtAmbientW, voltageLimitedMaxPowerW);

  const powerUtilizationPercentOfAllowable =
    effectiveMaxSafePowerW > 0 ? (actualPowerW / effectiveMaxSafePowerW) * 100 : 0;

  steps.push({
    stepNumber: 1,
    title: 'Evaluate Datasheet High-Temperature Derating Factor D(T_amb)',
    formulaLatex:
      'D(T_{\\text{amb}}) = \\begin{cases} 1, & T_{\\text{amb}} \\le T_{\\text{rated}} \\\\ \\frac{T_{\\max} - T_{\\text{amb}}}{T_{\\max} - T_{\\text{rated}}}, & T_{\\text{rated}} < T_{\\text{amb}} < T_{\\max} \\\\ 0, & T_{\\text{amb}} \\ge T_{\\max} \\end{cases}',
    substitutionText:
      ambientTempC <= ratedCornerTempC
        ? `T_amb (${ambientTempC}°C) ≤ T_rated (${ratedCornerTempC}°C) → D = 1.00`
        : `D = (${maxOperatingTempC} - ${ambientTempC}) / (${maxOperatingTempC} - ${ratedCornerTempC})`,
    resultText: `Derating Factor = ${(deratingFactor * 100).toFixed(1)}% | Allowable Power at ${ambientTempC}°C = ${allowablePowerAtAmbientW.toFixed(4)} W`,
  });

  steps.push({
    stepNumber: 2,
    title: 'Estimate Film Hot-Spot Temperature Rise',
    formulaLatex: 'T_{\\text{hotspot}} \\approx T_{\\text{amb}} + P_{\\text{actual}} \\cdot R_{\\theta\\text{JA}}',
    substitutionText: `T_hotspot = ${ambientTempC}°C + ${actualPowerW.toFixed(4)} W × ${inferredThermalResistanceCPerW.toFixed(1)} °C/W`,
    resultText: `T_hotspot ≈ ${estimatedHotspotTempC.toFixed(1)}°C (Max limit: ${maxOperatingTempC}°C)`,
  });

  steps.push({
    stepNumber: 3,
    title: 'Check Maximum Working Voltage & Critical Resistance Limit',
    formulaLatex: 'R_{\\text{crit}} = \\frac{V_{\\max}^2}{P_{\\text{rated}}}, \\quad P_{V\\max} = \\frac{V_{\\max}^2}{R}',
    substitutionText: `R_crit = (${maxWorkingVoltageV} V)² / ${ratedPowerAt70CW} W`,
    resultText: `R_crit = ${formatResistanceEngineering(criticalResistanceOhms)} | Voltage-Limited Power Cap = ${voltageLimitedMaxPowerW.toFixed(4)} W`,
  });

  let status: 'SAFE' | 'MARGINAL' | 'OVERLOAD' = 'SAFE';

  if (ambientTempC >= maxOperatingTempC) {
    status = 'OVERLOAD';
    warnings.push(`Ambient temperature (${ambientTempC}°C) meets or exceeds maximum rating (${maxOperatingTempC}°C). Allowable power is 0 W.`);
  }
  if (appliedVoltageV > maxWorkingVoltageV) {
    status = 'OVERLOAD';
    warnings.push(
      `Applied voltage (${appliedVoltageV} V) exceeds datasheet Maximum Working Voltage (${maxWorkingVoltageV} V)! Dielectric breakdown or surface arcing can occur even when power is low.`,
    );
  }
  if (actualPowerW > effectiveMaxSafePowerW) {
    status = 'OVERLOAD';
    warnings.push(
      `Actual power (${actualPowerW.toFixed(3)} W) exceeds the derated/voltage-limited maximum safe power (${effectiveMaxSafePowerW.toFixed(3)} W). Select a higher wattage package or improve PCB copper thermal relief.`,
    );
  } else if (effectiveMaxSafePowerW > 0 && (powerUtilizationPercentOfAllowable > 75 || estimatedHotspotTempC > maxOperatingTempC - 20)) {
    if (status !== 'OVERLOAD') status = 'MARGINAL';
    warnings.push(
      `Resistor operates at ${powerUtilizationPercentOfAllowable.toFixed(1)}% of its derated limit with estimated hot-spot ${estimatedHotspotTempC.toFixed(1)}°C. Verify PCB copper pad area, enclosure airflow, and TCR drift at elevated temperature.`,
    );
  }

  return {
    valid: true,
    warnings,
    steps,
    data: {
      deratingFactorPercent: deratingFactor * 100,
      allowablePowerAtAmbientW,
      powerUtilizationPercentOfAllowable,
      estimatedHotspotTempC,
      inferredThermalResistanceCPerW,
      criticalResistanceOhms,
      voltageLimitedMaxPowerW,
      effectiveMaxSafePowerW,
      status,
    },
  };
}

// ============================================================================
// 3. LOADED & UNLOADED VOLTAGE DIVIDER CALCULATOR
// ============================================================================

export interface VoltageDividerInput {
  vinV: number;
  r1Ohms: number;
  r2Ohms: number;
  rLoadOhms: number; // Must be > 0
}

export interface VoltageDividerOutput {
  voutUnloadedV: number;
  voutLoadedV: number;
  r2ParallelLoadOhms: number;
  theveninResistanceOhms: number;
  loadingSagVolts: number;
  loadingErrorPercent: number;
  stiffnessRatioRlToR2: number;
  currentR1Ma: number;
  currentR2Ma: number;
  currentLoadMa: number;
  powerR1Mw: number;
  powerR2Mw: number;
}

export function calculateLoadedVoltageDivider(
  input: VoltageDividerInput,
): CalculatorExecutionResult<VoltageDividerOutput> {
  const warnings: string[] = [];
  const steps: CalculatorStepOutput[] = [];

  const { vinV, r1Ohms, r2Ohms, rLoadOhms } = input;

  if (!Number.isFinite(vinV) || Math.abs(vinV) > 100_000) {
    return { valid: false, errorMessage: 'Input voltage V_in must be a finite voltage within ±100 kV.', warnings, steps };
  }
  if (!Number.isFinite(r1Ohms) || r1Ohms <= 0) {
    return { valid: false, errorMessage: 'Upper resistor R1 must be strictly positive (R1 > 0 Ω).', warnings, steps };
  }
  if (!Number.isFinite(r2Ohms) || r2Ohms <= 0) {
    return { valid: false, errorMessage: 'Lower resistor R2 must be strictly positive (R2 > 0 Ω).', warnings, steps };
  }
  if (!Number.isFinite(rLoadOhms) || rLoadOhms <= 0) {
    return { valid: false, errorMessage: 'Load resistance R_L must be strictly positive (R_L > 0 Ω).', warnings, steps };
  }

  const voutUnloadedV = vinV * (r2Ohms / (r1Ohms + r2Ohms));
  const r2ParallelLoadOhms = (r2Ohms * rLoadOhms) / (r2Ohms + rLoadOhms);
  const voutLoadedV = vinV * (r2ParallelLoadOhms / (r1Ohms + r2ParallelLoadOhms));
  const theveninResistanceOhms = (r1Ohms * r2Ohms) / (r1Ohms + r2Ohms);

  const loadingSagVolts = voutLoadedV - voutUnloadedV;
  const loadingErrorPercent =
    voutUnloadedV !== 0 ? ((voutLoadedV - voutUnloadedV) / voutUnloadedV) * 100 : 0;
  const stiffnessRatioRlToR2 = rLoadOhms / r2Ohms;

  const currentR1A = (vinV - voutLoadedV) / r1Ohms;
  const currentR2A = voutLoadedV / r2Ohms;
  const currentLoadA = voutLoadedV / rLoadOhms;

  const powerR1Mw = currentR1A * currentR1A * r1Ohms * 1000;
  const powerR2Mw = currentR2A * currentR2A * r2Ohms * 1000;

  steps.push({
    stepNumber: 1,
    title: 'Calculate Ideal Unloaded Output Voltage (R_L = ∞)',
    formulaLatex: 'V_{\\text{out,unloaded}} = V_{\\text{in}} \\cdot \\frac{R_2}{R_1 + R_2}',
    substitutionText: `V_out,unloaded = ${vinV} V × (${r2Ohms} Ω / (${r1Ohms} Ω + ${r2Ohms} Ω))`,
    resultText: `V_out,unloaded = ${voutUnloadedV.toFixed(4)} V`,
  });

  steps.push({
    stepNumber: 2,
    title: 'Combine Lower Resistor R2 in Parallel with Load Resistance R_L',
    formulaLatex: 'R_{2\\parallel L} = \\frac{R_2 \\cdot R_L}{R_2 + R_L}',
    substitutionText: `R_2||L = (${r2Ohms} Ω × ${rLoadOhms} Ω) / (${r2Ohms} Ω + ${rLoadOhms} Ω)`,
    resultText: `R_2||L = ${r2ParallelLoadOhms.toFixed(2)} Ω (${formatResistanceEngineering(r2ParallelLoadOhms)})`,
  });

  steps.push({
    stepNumber: 3,
    title: 'Calculate Actual Loaded Output Voltage & Loading Error',
    formulaLatex:
      'V_{\\text{out,loaded}} = V_{\\text{in}} \\cdot \\frac{R_{2\\parallel L}}{R_1 + R_{2\\parallel L}} = V_{\\text{th}} \\cdot \\frac{R_L}{R_{\\text{th}} + R_L}',
    substitutionText: `V_out,loaded = ${vinV} V × (${r2ParallelLoadOhms.toFixed(2)} Ω / (${r1Ohms} Ω + ${r2ParallelLoadOhms.toFixed(2)} Ω))`,
    resultText: `V_out,loaded = ${voutLoadedV.toFixed(4)} V | Error = ${loadingErrorPercent.toFixed(2)}% | R_th = ${formatResistanceEngineering(theveninResistanceOhms)}`,
  });

  if (Math.abs(loadingErrorPercent) > 1.0) {
    warnings.push(
      `Significant divider loading error (${loadingErrorPercent.toFixed(2)}%). Because R_L (${formatResistanceEngineering(rLoadOhms)}) is only ${stiffnessRatioRlToR2.toFixed(1)}× R2, the load pulls down the node voltage. Lower R1 & R2 or buffer V_out with an op-amp voltage follower.`,
    );
  }
  if (theveninResistanceOhms > 10_000) {
    warnings.push(
      `Thévenin output impedance R_th is ${formatResistanceEngineering(theveninResistanceOhms)} (> 10 kΩ). If driving a SAR ADC input directly, add a 10 nF–100 nF charge-reservoir capacitor at the ADC pin or use a buffer amplifier.`,
    );
  }

  return {
    valid: true,
    warnings,
    steps,
    data: {
      voutUnloadedV,
      voutLoadedV,
      r2ParallelLoadOhms,
      theveninResistanceOhms,
      loadingSagVolts,
      loadingErrorPercent,
      stiffnessRatioRlToR2,
      currentR1Ma: currentR1A * 1000,
      currentR2Ma: currentR2A * 1000,
      currentLoadMa: currentLoadA * 1000,
      powerR1Mw,
      powerR2Mw,
    },
  };
}

// ============================================================================
// 4. LED SERIES & PARALLEL CURRENT LIMITING CALCULATOR
// ============================================================================

export type LedTopologyMode = 'series-string' | 'parallel-dedicated-resistors' | 'parallel-shared-resistor';

export interface LedCurrentLimiterInput {
  supplyVoltageV: number;
  ledForwardVoltageV: number;
  desiredLedCurrentMa: number;
  ledCount: number;
  topology: LedTopologyMode;
}

export interface LedCurrentLimiterOutput {
  resistorCount: number;
  exactResistorOhms: number;
  nearestE24Ohms: number;
  actualLedCurrentMa: number;
  resistorVoltageDropV: number;
  powerPerResistorW: number;
  totalSupplyCurrentMa: number;
  totalCircuitPowerW: number;
  /** Electrical forward-voltage fraction: (N·V_F / V_S) × 100 for a series string (V_F / V_S for parallel branches). This is the fraction of supply voltage (and, at the same current, supply power) delivered electrically to the LED(s) — it is NOT optical (light-output) efficiency, which would require luminous-efficacy data. Renamed from the misleading `opticalEfficiencyPercent` in C3L-04 (2026-11-18). */
  electricalForwardVoltageFractionPercent: number;
}

export function calculateLedCurrentLimiter(
  input: LedCurrentLimiterInput,
): CalculatorExecutionResult<LedCurrentLimiterOutput> {
  const warnings: string[] = [];
  const steps: CalculatorStepOutput[] = [];

  const { supplyVoltageV, ledForwardVoltageV, desiredLedCurrentMa, ledCount, topology } = input;

  if (!Number.isFinite(supplyVoltageV) || supplyVoltageV <= 0 || supplyVoltageV > 1000) {
    return { valid: false, errorMessage: 'Supply voltage V_S must be between 0.1 V and 1000 V.', warnings, steps };
  }
  if (!Number.isFinite(ledForwardVoltageV) || ledForwardVoltageV <= 0.5 || ledForwardVoltageV > 50) {
    return { valid: false, errorMessage: 'LED forward voltage V_F must be between 0.5 V and 50 V.', warnings, steps };
  }
  if (!Number.isFinite(desiredLedCurrentMa) || desiredLedCurrentMa <= 0 || desiredLedCurrentMa > 5000) {
    return { valid: false, errorMessage: 'Target LED forward current I_F must be between 0.01 mA and 5000 mA.', warnings, steps };
  }
  if (!Number.isFinite(ledCount) || !Number.isInteger(ledCount) || ledCount < 1 || ledCount > 50) {
    return { valid: false, errorMessage: 'LED count N must be an integer between 1 and 50.', warnings, steps };
  }

  const ifA = desiredLedCurrentMa / 1000;

  if (topology === 'series-string') {
    const totalVf = ledCount * ledForwardVoltageV;
    if (supplyVoltageV <= totalVf) {
      return {
        valid: false,
        errorMessage: `Supply voltage V_S (${supplyVoltageV} V) must exceed total series forward voltage N × V_F (${totalVf.toFixed(2)} V) so the resistor has positive voltage headroom.`,
        warnings,
        steps,
      };
    }
    const vDrop = supplyVoltageV - totalVf;
    const exactR = vDrop / ifA;
    const nearestE24 = findNearestE24Resistance(exactR);
    const actualIfA = vDrop / nearestE24;
    const powerR = vDrop * actualIfA;
    const totalPower = supplyVoltageV * actualIfA;
    const efficiency = (totalVf / supplyVoltageV) * 100;

    steps.push({
      stepNumber: 1,
      title: 'Sum Series LED Forward Voltages & Compute Resistor Headroom',
      formulaLatex: 'V_R = V_S - N \\cdot V_F',
      substitutionText: `V_R = ${supplyVoltageV} V - (${ledCount} × ${ledForwardVoltageV} V)`,
      resultText: `V_R = ${vDrop.toFixed(3)} V`,
    });

    steps.push({
      stepNumber: 2,
      title: 'Calculate Series Ballast Resistance & Select Standard E24 Value',
      formulaLatex: 'R = \\frac{V_S - N \\cdot V_F}{I_F}',
      substitutionText: `R = ${vDrop.toFixed(3)} V / ${ifA} A`,
      resultText: `R_exact = ${exactR.toFixed(2)} Ω → E24 Standard = ${formatResistanceEngineering(nearestE24)} (I_actual = ${(actualIfA * 1000).toFixed(2)} mA)`,
    });

    steps.push({
      stepNumber: 3,
      title: 'Compute Resistor Power Dissipation',
      formulaLatex: 'P_R = I_{\\text{actual}}^2 \\cdot R_{\\text{std}}',
      substitutionText: `P_R = (${actualIfA.toFixed(4)} A)² × ${nearestE24} Ω`,
      resultText: `P_R = ${powerR.toFixed(4)} W (${(powerR * 1000).toFixed(1)} mW)`,
    });

    if (vDrop < 1.0) {
      warnings.push(
        `Resistor voltage headroom V_R (${vDrop.toFixed(2)} V) is small (< 1 V). Small variations in V_S or LED V_F will cause large percentage swings in LED current.`,
      );
    }

    return {
      valid: true,
      warnings,
      steps,
      data: {
        resistorCount: 1,
        exactResistorOhms: exactR,
        nearestE24Ohms: nearestE24,
        actualLedCurrentMa: actualIfA * 1000,
        resistorVoltageDropV: vDrop,
        powerPerResistorW: powerR,
        totalSupplyCurrentMa: actualIfA * 1000,
        totalCircuitPowerW: totalPower,
        electricalForwardVoltageFractionPercent: efficiency,
      },
    };
  }

  if (supplyVoltageV <= ledForwardVoltageV) {
    return {
      valid: false,
      errorMessage: `Supply voltage V_S (${supplyVoltageV} V) must exceed LED forward voltage V_F (${ledForwardVoltageV} V).`,
      warnings,
      steps,
    };
  }

  const vDrop = supplyVoltageV - ledForwardVoltageV;

  if (topology === 'parallel-dedicated-resistors') {
    const exactR = vDrop / ifA;
    const nearestE24 = findNearestE24Resistance(exactR);
    const actualIfA = vDrop / nearestE24;
    const powerPerResistorW = actualIfA * actualIfA * nearestE24;
    const totalCurrentA = ledCount * actualIfA;
    const totalCircuitPowerW = supplyVoltageV * totalCurrentA;
    const efficiency = (ledForwardVoltageV / supplyVoltageV) * 100;

    steps.push({
      stepNumber: 1,
      title: 'Calculate Dedicated Ballast Resistor per Parallel LED Branch',
      formulaLatex: 'R_{\\text{branch}} = \\frac{V_S - V_F}{I_F}',
      substitutionText: `R_branch = (${supplyVoltageV} V - ${ledForwardVoltageV} V) / ${ifA} A`,
      resultText: `R_branch = ${exactR.toFixed(2)} Ω → E24 Standard = ${formatResistanceEngineering(nearestE24)} (${ledCount} resistors required)`,
    });

    steps.push({
      stepNumber: 2,
      title: 'Calculate Per-Resistor Power & Total Parallel Supply Current',
      formulaLatex: 'P_{R,\\text{branch}} = I_{\\text{branch}}^2 R_{\\text{std}}, \\quad I_{\\text{total}} = N \\cdot I_{\\text{branch}}',
      substitutionText: `P_R = (${actualIfA.toFixed(4)} A)² × ${nearestE24} Ω | I_total = ${ledCount} × ${(actualIfA * 1000).toFixed(2)} mA`,
      resultText: `P_R = ${(powerPerResistorW * 1000).toFixed(1)} mW each | I_total = ${(totalCurrentA * 1000).toFixed(2)} mA`,
    });

    return {
      valid: true,
      warnings,
      steps,
      data: {
        resistorCount: ledCount,
        exactResistorOhms: exactR,
        nearestE24Ohms: nearestE24,
        actualLedCurrentMa: actualIfA * 1000,
        resistorVoltageDropV: vDrop,
        powerPerResistorW,
        totalSupplyCurrentMa: totalCurrentA * 1000,
        totalCircuitPowerW,
        electricalForwardVoltageFractionPercent: efficiency,
      },
    };
  }

  // parallel-shared-resistor (Discouraged topology — calculate and warn!)
  const totalDesiredCurrentA = ledCount * ifA;
  const exactR = vDrop / totalDesiredCurrentA;
  const nearestE24 = findNearestE24Resistance(exactR);
  const actualTotalCurrentA = vDrop / nearestE24;
  const nominalPerLedA = actualTotalCurrentA / ledCount;
  const powerPerResistorW = actualTotalCurrentA * actualTotalCurrentA * nearestE24;
  const totalCircuitPowerW = supplyVoltageV * actualTotalCurrentA;
  const efficiency = (ledForwardVoltageV / supplyVoltageV) * 100;

  steps.push({
    stepNumber: 1,
    title: 'Calculate Single Shared Resistor for Parallel LEDs (Not Recommended)',
    formulaLatex: 'R_{\\text{shared}} = \\frac{V_S - V_F}{N \\cdot I_F}',
    substitutionText: `R_shared = (${supplyVoltageV} V - ${ledForwardVoltageV} V) / (${ledCount} × ${ifA} A)`,
    resultText: `R_shared = ${exactR.toFixed(2)} Ω → E24 Standard = ${formatResistanceEngineering(nearestE24)}`,
  });

  steps.push({
    stepNumber: 2,
    title: 'Evaluate Shared Resistor Power & Thermal Runaway Risk',
    formulaLatex: 'P_{R,\\text{shared}} = I_{\\text{total}}^2 \\cdot R_{\\text{shared}}',
    substitutionText: `P_R = (${actualTotalCurrentA.toFixed(4)} A)² × ${nearestE24} Ω`,
    resultText: `P_R = ${powerPerResistorW.toFixed(4)} W | Worst-Case Single-LED Fault Current = ${(actualTotalCurrentA * 1000).toFixed(1)} mA`,
  });

  if (ledCount > 1) {
    warnings.push(
      `CRITICAL DESIGN WARNING: Connecting ${ledCount} LEDs directly in parallel with a single shared resistor (${formatResistanceEngineering(nearestE24)}) causes uneven current hogging! Because LED V_F has manufacturing spread and a negative temperature coefficient (≈ -2 mV/°C), the warmest LED draws more current, heats further, and can suffer cascading thermal failure. Furthermore, if ${ledCount - 1} LEDs fail open, the remaining LED receives all ${(actualTotalCurrentA * 1000).toFixed(1)} mA. Use dedicated series resistors per parallel branch instead.`,
    );
  }

  return {
    valid: true,
    warnings,
    steps,
    data: {
      resistorCount: 1,
      exactResistorOhms: exactR,
      nearestE24Ohms: nearestE24,
      actualLedCurrentMa: nominalPerLedA * 1000,
      resistorVoltageDropV: vDrop,
      powerPerResistorW,
      totalSupplyCurrentMa: actualTotalCurrentA * 1000,
      totalCircuitPowerW,
      electricalForwardVoltageFractionPercent: efficiency,
    },
  };
}

// ============================================================================
// 5. RESISTOR COLOUR-CODE DECODER (4, 5, AND 6 BAND)
// ============================================================================

export type ResistorColorName =
  | 'black'
  | 'brown'
  | 'red'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'blue'
  | 'violet'
  | 'grey'
  | 'white'
  | 'gold'
  | 'silver';

interface ColorBandSpec {
  digit?: number;
  multiplier?: number;
  tolerancePercent?: number;
  tcrPpm?: number;
  hex: string;
  label: string;
}

export const RESISTOR_COLOR_SPECS: Record<ResistorColorName, ColorBandSpec> = {
  black: { digit: 0, multiplier: 1, tcrPpm: 250, hex: '#18181b', label: 'Black (0)' },
  brown: { digit: 1, multiplier: 10, tolerancePercent: 1, tcrPpm: 100, hex: '#78350f', label: 'Brown (1)' },
  red: { digit: 2, multiplier: 100, tolerancePercent: 2, tcrPpm: 50, hex: '#dc2626', label: 'Red (2)' },
  orange: { digit: 3, multiplier: 1_000, tcrPpm: 15, hex: '#ea580c', label: 'Orange (3)' },
  yellow: { digit: 4, multiplier: 10_000, tcrPpm: 25, hex: '#eab308', label: 'Yellow (4)' },
  green: { digit: 5, multiplier: 100_000, tolerancePercent: 0.5, tcrPpm: 20, hex: '#16a34a', label: 'Green (5)' },
  blue: { digit: 6, multiplier: 1_000_000, tolerancePercent: 0.25, tcrPpm: 10, hex: '#2563eb', label: 'Blue (6)' },
  violet: { digit: 7, multiplier: 10_000_000, tolerancePercent: 0.1, tcrPpm: 5, hex: '#7c3aed', label: 'Violet (7)' },
  grey: { digit: 8, multiplier: 100_000_000, tolerancePercent: 0.05, tcrPpm: 1, hex: '#6b7280', label: 'Grey (8)' },
  white: { digit: 9, multiplier: 1_000_000_000, hex: '#f8fafc', label: 'White (9)' },
  gold: { multiplier: 0.1, tolerancePercent: 5, hex: '#ca8a04', label: 'Gold (×0.1 / ±5%)' },
  silver: { multiplier: 0.01, tolerancePercent: 10, hex: '#94a3b8', label: 'Silver (×0.01 / ±10%)' },
};

export interface ColorCodeDecodeInput {
  bandCount: 4 | 5 | 6;
  bands: ResistorColorName[];
}

export interface ColorCodeDecodeOutput {
  nominalOhms: number;
  formattedValue: string;
  tolerancePercent: number;
  minOhms: number;
  maxOhms: number;
  tcrPpmPerC?: number;
}

export function decodeResistorColorCode(
  input: ColorCodeDecodeInput,
): CalculatorExecutionResult<ColorCodeDecodeOutput> {
  const warnings: string[] = [];
  const steps: CalculatorStepOutput[] = [];
  const { bandCount, bands } = input;

  // FA-064: guard a missing band array — previously this threw a raw
  // TypeError instead of the standard {valid:false, errorMessage}.
  if (!Array.isArray(bands) || bands.length < bandCount) {
    return {
      valid: false,
      errorMessage: `Expected ${bandCount} colour bands, received ${Array.isArray(bands) ? bands.length : 0}.`,
      warnings,
      steps,
    };
  }

  const d1Spec = RESISTOR_COLOR_SPECS[bands[0]];
  const d2Spec = RESISTOR_COLOR_SPECS[bands[1]];

  if (!d1Spec || d1Spec.digit === undefined) {
    return {
      valid: false,
      errorMessage: `Band 1 (${bands[0]}) cannot be Gold or Silver; it must represent a significant digit (0–9).`,
      warnings,
      steps,
    };
  }
  if (!d2Spec || d2Spec.digit === undefined) {
    return {
      valid: false,
      errorMessage: `Band 2 (${bands[1]}) cannot be Gold or Silver; it must represent a significant digit (0–9).`,
      warnings,
      steps,
    };
  }

  if (d1Spec.digit === 0) {
    warnings.push('Leading Black (0) on Band 1 is non-standard on commercial resistors (except single-black-band 0 Ω jumpers).');
  }

  let mantissa = 0;
  let multiplierColor: ResistorColorName;
  let toleranceColor: ResistorColorName;
  let tcrColor: ResistorColorName | undefined;

  if (bandCount === 4) {
    mantissa = d1Spec.digit * 10 + d2Spec.digit;
    multiplierColor = bands[2];
    toleranceColor = bands[3];
  } else {
    const d3Spec = RESISTOR_COLOR_SPECS[bands[2]];
    if (!d3Spec || d3Spec.digit === undefined) {
      return {
        valid: false,
        errorMessage: `Band 3 (${bands[2]}) in a ${bandCount}-band resistor must represent a significant digit (0–9).`,
        warnings,
        steps,
      };
    }
    mantissa = d1Spec.digit * 100 + d2Spec.digit * 10 + d3Spec.digit;
    multiplierColor = bands[3];
    toleranceColor = bands[4];
    if (bandCount === 6) {
      tcrColor = bands[5];
    }
  }

  const multSpec = RESISTOR_COLOR_SPECS[multiplierColor];
  if (!multSpec || multSpec.multiplier === undefined) {
    return {
      valid: false,
      errorMessage: `Multiplier band (${multiplierColor}) is invalid.`,
      warnings,
      steps,
    };
  }

  const tolSpec = RESISTOR_COLOR_SPECS[toleranceColor];
  if (!tolSpec || tolSpec.tolerancePercent === undefined) {
    return {
      valid: false,
      errorMessage: `Tolerance band (${toleranceColor}) does not define a valid EIA tolerance percentage.`,
      warnings,
      steps,
    };
  }

  let tcrPpmPerC: number | undefined;
  if (bandCount === 6 && tcrColor) {
    const tcrSpec = RESISTOR_COLOR_SPECS[tcrColor];
    if (!tcrSpec || tcrSpec.tcrPpm === undefined) {
      return {
        valid: false,
        errorMessage: `Band 6 TCR colour (${tcrColor}) does not have a valid temperature coefficient rating.`,
        warnings,
        steps,
      };
    }
    tcrPpmPerC = tcrSpec.tcrPpm;
  }

  const nominalOhms = Number((mantissa * multSpec.multiplier).toPrecision(6));
  const minOhms = nominalOhms * (1 - tolSpec.tolerancePercent / 100);
  const maxOhms = nominalOhms * (1 + tolSpec.tolerancePercent / 100);

  steps.push({
    stepNumber: 1,
    title: 'Extract Significant Digits (Mantissa)',
    formulaLatex: bandCount === 4 ? 'M = 10 d_1 + d_2' : 'M = 100 d_1 + 10 d_2 + d_3',
    substitutionText:
      bandCount === 4
        ? `M = (${d1Spec.digit} × 10) + ${d2Spec.digit}`
        : `M = (${d1Spec.digit} × 100) + (${d2Spec.digit} × 10) + ${RESISTOR_COLOR_SPECS[bands[2]].digit}`,
    resultText: `Mantissa M = ${mantissa}`,
  });

  steps.push({
    stepNumber: 2,
    title: 'Apply Multiplier & Tolerance Bounds',
    formulaLatex: 'R = M \\times 10^k \\; (\\pm \\text{Tol}\\%)',
    substitutionText: `R = ${mantissa} × ${multSpec.multiplier} (±${tolSpec.tolerancePercent}%)`,
    resultText: `R = ${formatResistanceEngineering(nominalOhms)} [${formatResistanceEngineering(minOhms)} to ${formatResistanceEngineering(maxOhms)}]`,
  });

  return {
    valid: true,
    warnings,
    steps,
    data: {
      nominalOhms,
      formattedValue: formatResistanceEngineering(nominalOhms),
      tolerancePercent: tolSpec.tolerancePercent,
      minOhms,
      maxOhms,
      tcrPpmPerC,
    },
  };
}

// ============================================================================
// 6. SMD RESISTOR MARKING DECODER (3-DIGIT, 4-DIGIT, RADIX R/K/M, EIA-96, 000)
// ============================================================================

const EIA96_CODE_TABLE: Record<string, number> = {
  '01': 100, '02': 102, '03': 105, '04': 107, '05': 110, '06': 113, '07': 115, '08': 118,
  '09': 121, '10': 124, '11': 127, '12': 130, '13': 133, '14': 137, '15': 140, '16': 143,
  '17': 147, '18': 150, '19': 154, '20': 158, '21': 162, '22': 165, '23': 169, '24': 174,
  '25': 178, '26': 182, '27': 187, '28': 191, '29': 196, '30': 200, '31': 205, '32': 210,
  '33': 215, '34': 221, '35': 226, '36': 232, '37': 237, '38': 243, '39': 249, '40': 255,
  '41': 261, '42': 267, '43': 274, '44': 280, '45': 287, '46': 294, '47': 301, '48': 309,
  '49': 316, '50': 324, '51': 332, '52': 340, '53': 348, '54': 357, '55': 365, '56': 374,
  '57': 383, '58': 392, '59': 402, '60': 412, '61': 422, '62': 432, '63': 442, '64': 453,
  '65': 464, '66': 475, '67': 487, '68': 499, '69': 511, '70': 523, '71': 536, '72': 549,
  '73': 562, '74': 576, '75': 590, '76': 604, '77': 619, '78': 634, '79': 649, '80': 665,
  '81': 681, '82': 698, '83': 715, '84': 732, '85': 750, '86': 768, '87': 787, '88': 806,
  '89': 825, '90': 845, '91': 866, '92': 887, '93': 909, '94': 931, '95': 953, '96': 976,
};

// D-LIBR-010: the canonical EIA-96 multiplier letters are exactly
// Z/Y/X/A/B/C/D/E/F — the same set comp-res-lesson-14 now teaches.
const EIA96_MULTIPLIERS: Record<string, number> = {
  Z: 0.001,
  Y: 0.01,
  X: 0.1,
  A: 1,
  B: 10,
  C: 100,
  D: 1_000,
  E: 10_000,
  F: 100_000,
};

// D-LIBR-010 (documented extension): R, S and H are NOT EIA-96
// multipliers. They appear in a legacy marking scheme used by some
// manufacturers (R = ×0.01, S = ×0.1, H = ×10). The decoder still
// reads them — via the separate legacy branch in
// decodeSmdResistorMarking below — but reports them explicitly as
// legacy-scheme readings, never as EIA-96, because makers who use
// these letters do not all use them the same way.
const EIA96_LEGACY_MULTIPLIERS: Record<string, number> = {
  R: 0.01,
  S: 0.1,
  H: 10,
};

export interface SmdDecodeOutput {
  codeNormalized: string;
  formatDetected: 'Zero-Ohm Jumper' | 'Radix Point (R/K/M)' | '3-Digit Standard EIA (5%)' | '4-Digit Precision EIA (1%)' | 'EIA-96 (1% E96)' | 'Legacy Letter Scheme (not EIA-96)';
  nominalOhms: number;
  formattedValue: string;
  typicalTolerance: string;
}

export function decodeSmdResistorMarking(rawCode: string): CalculatorExecutionResult<SmdDecodeOutput> {
  const warnings: string[] = [];
  const steps: CalculatorStepOutput[] = [];
  const code = rawCode.trim().toUpperCase();

  if (!code) {
    return { valid: false, errorMessage: 'Please enter a non-empty SMD marking code (e.g., 103, 4R7, 1002, 01C, 000).', warnings, steps };
  }

  // 1. Check Zero-Ohm Jumper
  if (/^0{1,4}$/.test(code)) {
    steps.push({
      stepNumber: 1,
      title: 'Identify Zero-Ohm SMD Jumper Link',
      formulaLatex: 'R_{\\text{jumper}} < 50\\,\\text{m}\\Omega',
      substitutionText: `Code "${code}"`,
      resultText: '0 Ω Jumper Link (Check datasheet max current, typically 1 A–2 A depending on package size)',
    });
    return {
      valid: true,
      warnings,
      steps,
      data: {
        codeNormalized: code,
        formatDetected: 'Zero-Ohm Jumper',
        nominalOhms: 0,
        formattedValue: '0 Ω (Jumper)',
        typicalTolerance: 'R_max ≤ 20–50 mΩ',
      },
    };
  }

  // 2. Check EIA-96 BEFORE Radix if pattern is strictly 2 digits (01–96) + 1 canonical letter
  if (/^\d{2}[ZYXABCDEF]$/.test(code)) {
    const digits = code.slice(0, 2);
    const letter = code.slice(2, 3);
    const baseVal = EIA96_CODE_TABLE[digits];
    const mult = EIA96_MULTIPLIERS[letter];

    if (baseVal !== undefined && mult !== undefined) {
      const ohms = Number((baseVal * mult).toPrecision(5));
      steps.push({
        stepNumber: 1,
        title: 'Decode EIA-96 2-Digit Index & Multiplier Letter',
        formulaLatex: 'R = \\text{EIA96}[d_1 d_2] \\times M_{\\text{letter}}',
        substitutionText: `Index "${digits}" → ${baseVal} | Letter "${letter}" → ×${mult}`,
        resultText: `R = ${formatResistanceEngineering(ohms)} (±1% E96 series)`,
      });
      return {
        valid: true,
        warnings,
        steps,
        data: {
          codeNormalized: code,
          formatDetected: 'EIA-96 (1% E96)',
          nominalOhms: ohms,
          formattedValue: formatResistanceEngineering(ohms),
          typicalTolerance: '±1%',
        },
      };
    }
  }

  // 2b. Legacy letter scheme (D-LIBR-010, documented extension):
  // 2 digits + R/S/H. These letters are NOT EIA-96 multipliers;
  // some manufacturers use them in a legacy scheme (R = ×0.01,
  // S = ×0.1, H = ×10). Decode on that basis, but say so plainly —
  // the reading is scheme-dependent and must be checked against
  // the exact part's datasheet.
  if (/^\d{2}[RSH]$/.test(code)) {
    const digits = code.slice(0, 2);
    const letter = code.slice(2, 3);
    const baseVal = EIA96_CODE_TABLE[digits];
    const mult = EIA96_LEGACY_MULTIPLIERS[letter];

    if (baseVal !== undefined && mult !== undefined) {
      const ohms = Number((baseVal * mult).toPrecision(5));
      steps.push({
        stepNumber: 1,
        title: 'Decode Legacy Letter Marking (R/S/H — not EIA-96)',
        formulaLatex: 'R = \\text{Index}[d_1 d_2] \\times M_{\\text{legacy letter}}',
        substitutionText: `Index "${digits}" → ${baseVal} | Legacy letter "${letter}" → ×${mult}`,
        resultText: `R = ${formatResistanceEngineering(ohms)} (legacy-scheme reading — NOT an EIA-96 decode)`,
      });
      warnings.push(
        `Legacy marking scheme: "${letter}" is not an EIA-96 multiplier letter (the canonical EIA-96 set is Z/Y/X/A/B/C/D/E/F). The value above uses the legacy scheme (R = ×0.01, S = ×0.1, H = ×10) that some manufacturers use for these letters; because makers do not all use them the same way, verify "${code}" against the exact part's datasheet before relying on it.`,
      );
      if (letter === 'R') {
        warnings.push(
          `Ambiguity: "${code}" also reads as trailing-R radix notation (${digits} Ω). The legacy-scheme reading is ${formatResistanceEngineering(ohms)}; the radix reading is ${digits} Ω — the part's datasheet marking specification decides which applies.`,
        );
      }
      return {
        valid: true,
        warnings,
        steps,
        data: {
          codeNormalized: code,
          formatDetected: 'Legacy Letter Scheme (not EIA-96)',
          nominalOhms: ohms,
          formattedValue: formatResistanceEngineering(ohms),
          typicalTolerance: 'Per datasheet (legacy scheme)',
        },
      };
    }
  }

  // 3. Check Radix Point Notation (R, K, M acting as decimal point, e.g., 4R7, 0R22, R100, 4K7, 1M5)
  if (/^\d*[RKM]\d+$/.test(code)) {
    const match = code.match(/^(\d*)([RKM])(\d+)$/);
    if (match) {
      const whole = match[1] || '0';
      const unitChar = match[2];
      const frac = match[3];
      const numeric = parseFloat(`${whole}.${frac}`);
      const scale = unitChar === 'R' ? 1 : unitChar === 'K' ? 1_000 : 1_000_000;
      const ohms = Number((numeric * scale).toPrecision(6));

      steps.push({
        stepNumber: 1,
        title: 'Decode Radix Point Notation (R = Ω, K = kΩ, M = MΩ)',
        formulaLatex: 'R = (\\text{whole}.\\text{fraction}) \\times \\text{Scale}',
        substitutionText: `Replace "${unitChar}" with decimal point → ${whole}.${frac} × ${scale} Ω`,
        resultText: `R = ${formatResistanceEngineering(ohms)}`,
      });

      return {
        valid: true,
        warnings,
        steps,
        data: {
          codeNormalized: code,
          formatDetected: 'Radix Point (R/K/M)',
          nominalOhms: ohms,
          formattedValue: formatResistanceEngineering(ohms),
          typicalTolerance: '±1% or ±5%',
        },
      };
    }
  }

  // 4. Check 3-Digit Standard EIA (e.g., 103, 472, 100)
  if (/^\d{3}$/.test(code)) {
    const mantissa = parseInt(code.slice(0, 2), 10);
    const exponent = parseInt(code.slice(2, 3), 10);
    const ohms = mantissa * Math.pow(10, exponent);

    steps.push({
      stepNumber: 1,
      title: 'Decode 3-Digit Standard EIA Marking',
      formulaLatex: 'R = (10 d_1 + d_2) \\times 10^{d_3}\\,\\Omega',
      substitutionText: `R = ${mantissa} × 10^${exponent} Ω`,
      resultText: `R = ${formatResistanceEngineering(ohms)}`,
    });

    if (ohms < 10 && code !== '100') {
      warnings.push('Values below 10 Ω are normally marked using "R" as a decimal point (e.g., 4R7 instead of 3 digits).');
    }

    return {
      valid: true,
      warnings,
      steps,
      data: {
        codeNormalized: code,
        formatDetected: '3-Digit Standard EIA (5%)',
        nominalOhms: ohms,
        formattedValue: formatResistanceEngineering(ohms),
        typicalTolerance: '±5% (E24)',
      },
    };
  }

  // 5. Check 4-Digit Precision EIA (e.g., 1002, 4991)
  if (/^\d{4}$/.test(code)) {
    const mantissa = parseInt(code.slice(0, 3), 10);
    const exponent = parseInt(code.slice(3, 4), 10);
    const ohms = mantissa * Math.pow(10, exponent);

    steps.push({
      stepNumber: 1,
      title: 'Decode 4-Digit Precision EIA Marking',
      formulaLatex: 'R = (100 d_1 + 10 d_2 + d_3) \\times 10^{d_4}\\,\\Omega',
      substitutionText: `R = ${mantissa} × 10^${exponent} Ω`,
      resultText: `R = ${formatResistanceEngineering(ohms)}`,
    });

    return {
      valid: true,
      warnings,
      steps,
      data: {
        codeNormalized: code,
        formatDetected: '4-Digit Precision EIA (1%)',
        nominalOhms: ohms,
        formattedValue: formatResistanceEngineering(ohms),
        typicalTolerance: '±1% (E96)',
      },
    };
  }

  return {
    valid: false,
    errorMessage: `Unrecognized SMD resistor code "${rawCode}". Valid formats include 3-digit (103), 4-digit (1002), Radix (4R7, 0R22, 4K7), EIA-96 (01C, 68X), or Jumper (000).`,
    warnings,
    steps,
  };
}

// ============================================================================
// 7. SERIES & PARALLEL EQUIVALENT RESISTANCE CALCULATOR
// ============================================================================

export interface SeriesParallelInput {
  topology: 'series' | 'parallel';
  resistorsOhms: number[];
  sourceVoltageV: number;
}

export interface PerResistorStress {
  index: number;
  resistanceOhms: number;
  voltageDropV: number;
  currentMa: number;
  powerMw: number;
}

export interface SeriesParallelOutput {
  equivalentResistanceOhms: number;
  nearestE24Ohms: number;
  totalCurrentMa: number;
  totalPowerMw: number;
  perResistorBreakdown: PerResistorStress[];
  highestPowerResistorIndex: number;
}

export function calculateSeriesParallelNetwork(
  input: SeriesParallelInput,
): CalculatorExecutionResult<SeriesParallelOutput> {
  const warnings: string[] = [];
  const steps: CalculatorStepOutput[] = [];
  const { topology, resistorsOhms, sourceVoltageV } = input;

  if (!Array.isArray(resistorsOhms) || resistorsOhms.length < 2 || resistorsOhms.length > 8) {
    return {
      valid: false,
      errorMessage: 'Please provide between 2 and 8 resistors.',
      warnings,
      steps,
    };
  }
  for (let i = 0; i < resistorsOhms.length; i++) {
    const r = resistorsOhms[i];
    if (!Number.isFinite(r) || r <= 0 || r > 1e9) {
      return {
        valid: false,
        errorMessage: `Resistor R${i + 1} must be strictly positive (0 < R ≤ 1 GΩ).`,
        warnings,
        steps,
      };
    }
  }
  if (!Number.isFinite(sourceVoltageV) || sourceVoltageV < 0 || sourceVoltageV > 50_000) {
    return {
      valid: false,
      errorMessage: 'Source voltage V_S must be between 0 V and 50,000 V.',
      warnings,
      steps,
    };
  }

  let req = 0;
  if (topology === 'series') {
    req = resistorsOhms.reduce((acc, r) => acc + r, 0);
    steps.push({
      stepNumber: 1,
      title: 'Sum Series Resistances',
      formulaLatex: 'R_{\\text{eq,series}} = \\sum_{k=1}^{N} R_k',
      substitutionText: resistorsOhms.map((r) => `${r} Ω`).join(' + '),
      resultText: `R_eq = ${req.toFixed(4)} Ω (${formatResistanceEngineering(req)})`,
    });
  } else {
    const conductanceSum = resistorsOhms.reduce((acc, r) => acc + 1 / r, 0);
    req = 1 / conductanceSum;
    steps.push({
      stepNumber: 1,
      title: 'Sum Parallel Conductances & Invert',
      formulaLatex: 'R_{\\text{eq,parallel}} = \\left( \\sum_{k=1}^{N} \\frac{1}{R_k} \\right)^{-1}',
      substitutionText: `1 / (${resistorsOhms.map((r) => `1/${r}`).join(' + ')})`,
      resultText: `R_eq = ${req.toFixed(4)} Ω (${formatResistanceEngineering(req)})`,
    });
  }

  const totalCurrentA = sourceVoltageV / req;
  const totalPowerMw = sourceVoltageV * totalCurrentA * 1000;

  let highestPowerIdx = 0;
  let maxPowerMw = -1;

  const perResistorBreakdown: PerResistorStress[] = resistorsOhms.map((r, idx) => {
    const vDrop = topology === 'series' ? totalCurrentA * r : sourceVoltageV;
    const iBranchA = topology === 'series' ? totalCurrentA : sourceVoltageV / r;
    const pMw = vDrop * iBranchA * 1000;
    if (pMw > maxPowerMw) {
      maxPowerMw = pMw;
      highestPowerIdx = idx;
    }
    return {
      index: idx + 1,
      resistanceOhms: r,
      voltageDropV: vDrop,
      currentMa: iBranchA * 1000,
      powerMw: pMw,
    };
  });

  steps.push({
    stepNumber: 2,
    title: 'Compute Total Network Current & Per-Resistor Power Distribution',
    formulaLatex: 'I_{\\text{total}} = \\frac{V_S}{R_{\\text{eq}}}, \\quad P_k = V_k \\cdot I_k',
    substitutionText: `I_total = ${sourceVoltageV} V / ${req.toFixed(3)} Ω`,
    resultText: `I_total = ${(totalCurrentA * 1000).toFixed(3)} mA | Highest Power: R${highestPowerIdx + 1} (${maxPowerMw.toFixed(2)} mW)`,
  });

  if (maxPowerMw > 250) {
    warnings.push(
      `Resistor R${highestPowerIdx + 1} dissipates ${(maxPowerMw / 1000).toFixed(3)} W (> 250 mW). Notice that in ${topology} networks, unequal resistor values do NOT share power equally!`,
    );
  }

  return {
    valid: true,
    warnings,
    steps,
    data: {
      equivalentResistanceOhms: req,
      nearestE24Ohms: findNearestE24Resistance(req),
      totalCurrentMa: totalCurrentA * 1000,
      totalPowerMw,
      perResistorBreakdown,
      highestPowerResistorIndex: highestPowerIdx + 1,
    },
  };
}

// ============================================================================
// 8. SHUNT VOLTAGE, POWER & 4-WIRE KELVIN ERROR CALCULATOR
// ============================================================================

export interface KelvinShuntInput {
  loadCurrentA: number;
  shuntResistanceMilliOhms: number;
  amplifierGainVPerV: number;
  parasitic2WireLeadMilliOhms: number;
  shuntRatedPowerW: number;
  shuntTcrPpmPerC: number;
  tempRiseDeltaC: number;
}

export interface KelvinShuntOutput {
  idealKelvinSenseVoltageMv: number;
  twoWireMeasuredVoltageMv: number;
  twoWireParasiticErrorPercent: number;
  amplifierOutputVoltageV: number;
  shuntPowerDissipationW: number;
  powerUtilizationPercent: number;
  tcrResistanceDriftPercent: number;
}

export function calculateKelvinShuntSense(
  input: KelvinShuntInput,
): CalculatorExecutionResult<KelvinShuntOutput> {
  const warnings: string[] = [];
  const steps: CalculatorStepOutput[] = [];
  const {
    loadCurrentA,
    shuntResistanceMilliOhms,
    amplifierGainVPerV,
    parasitic2WireLeadMilliOhms,
    shuntRatedPowerW,
    shuntTcrPpmPerC,
    tempRiseDeltaC,
  } = input;

  if (!Number.isFinite(loadCurrentA) || loadCurrentA < 0 || loadCurrentA > 10_000) {
    return { valid: false, errorMessage: 'Load current I_load must be between 0 A and 10,000 A.', warnings, steps };
  }
  if (!Number.isFinite(shuntResistanceMilliOhms) || shuntResistanceMilliOhms <= 0 || shuntResistanceMilliOhms > 100_000) {
    return { valid: false, errorMessage: 'Shunt resistance R_shunt must be strictly positive (0 < R_shunt ≤ 100 Ω).', warnings, steps };
  }
  if (!Number.isFinite(amplifierGainVPerV) || amplifierGainVPerV < 1 || amplifierGainVPerV > 10_000) {
    return { valid: false, errorMessage: 'Current-sense amplifier gain A_v must be between 1 V/V and 10,000 V/V.', warnings, steps };
  }
  if (!Number.isFinite(shuntTcrPpmPerC) || Math.abs(shuntTcrPpmPerC) > 100_000) {
    return { valid: false, errorMessage: 'Shunt TCR must be a finite value within ±100,000 ppm/°C.', warnings, steps };
  }
  if (!Number.isFinite(tempRiseDeltaC) || Math.abs(tempRiseDeltaC) > 1000) {
    return { valid: false, errorMessage: 'Temperature rise ΔT must be a finite value within ±1000 °C.', warnings, steps };
  }
  if (!Number.isFinite(parasitic2WireLeadMilliOhms) || parasitic2WireLeadMilliOhms < 0) {
    return { valid: false, errorMessage: 'Parasitic 2-wire solder/trace resistance must be ≥ 0 mΩ.', warnings, steps };
  }
  if (!Number.isFinite(shuntRatedPowerW) || shuntRatedPowerW <= 0) {
    return { valid: false, errorMessage: 'Shunt rated power must be > 0 W.', warnings, steps };
  }

  const rShuntOhms = shuntResistanceMilliOhms / 1000;
  const rLeadOhms = parasitic2WireLeadMilliOhms / 1000;

  const idealKelvinSenseVoltageMv = loadCurrentA * shuntResistanceMilliOhms;
  const twoWireMeasuredVoltageMv = loadCurrentA * (shuntResistanceMilliOhms + parasitic2WireLeadMilliOhms);
  const twoWireParasiticErrorPercent = (parasitic2WireLeadMilliOhms / shuntResistanceMilliOhms) * 100;
  const amplifierOutputVoltageV = (idealKelvinSenseVoltageMv / 1000) * amplifierGainVPerV;
  const shuntPowerDissipationW = loadCurrentA * loadCurrentA * rShuntOhms;
  const powerUtilizationPercent = (shuntPowerDissipationW / shuntRatedPowerW) * 100;
  const tcrResistanceDriftPercent = (shuntTcrPpmPerC * Math.abs(tempRiseDeltaC)) / 10_000;

  steps.push({
    stepNumber: 1,
    title: 'Calculate Ideal 4-Wire Kelvin Differential Sense Voltage',
    formulaLatex: 'V_{\\text{sense,Kelvin}} = I_{\\text{load}} \\cdot R_{\\text{shunt}}, \\quad V_{\\text{out}} = A_v \\cdot V_{\\text{sense,Kelvin}}',
    substitutionText: `V_sense = ${loadCurrentA} A × ${shuntResistanceMilliOhms} mΩ | V_out = ${amplifierGainVPerV} × ${(idealKelvinSenseVoltageMv / 1000).toFixed(4)} V`,
    resultText: `V_sense = ${idealKelvinSenseVoltageMv.toFixed(2)} mV | Amplifier V_out = ${amplifierOutputVoltageV.toFixed(3)} V`,
  });

  steps.push({
    stepNumber: 2,
    title: 'Compare 4-Wire Kelvin vs. 2-Wire Parasitic Trace Error',
    formulaLatex: '\\text{Error}_{2\\text{-wire}} = \\frac{R_{\\text{trace+solder}}}{R_{\\text{shunt}}} \\times 100\\%',
    substitutionText: `Error = (${parasitic2WireLeadMilliOhms} mΩ / ${shuntResistanceMilliOhms} mΩ) × 100%`,
    resultText: `2-Wire Error = +${twoWireParasiticErrorPercent.toFixed(2)}% (${twoWireMeasuredVoltageMv.toFixed(2)} mV vs ${idealKelvinSenseVoltageMv.toFixed(2)} mV)`,
  });

  steps.push({
    stepNumber: 3,
    title: 'Evaluate Shunt Joule Heating Power & TCR Thermal Drift',
    formulaLatex: 'P_{\\text{shunt}} = I_{\\text{load}}^2 \\cdot R_{\\text{shunt}}, \\quad \\Delta R_{\\%} = \\text{TCR}_{\\text{ppm}} \\cdot \\Delta T \\times 10^{-4}',
    substitutionText: `P_shunt = (${loadCurrentA} A)² × ${rShuntOhms} Ω`,
    resultText: `P_shunt = ${shuntPowerDissipationW.toFixed(3)} W (${powerUtilizationPercent.toFixed(1)}% of ${shuntRatedPowerW} W rating) | TCR Drift = ±${tcrResistanceDriftPercent.toFixed(3)}%`,
  });

  if (twoWireParasiticErrorPercent > 2.0) {
    warnings.push(
      `Without 4-wire Kelvin sense routing, ${parasitic2WireLeadMilliOhms} mΩ of copper trace and solder resistance introduces a +${twoWireParasiticErrorPercent.toFixed(1)}% measurement error! Route dedicated differential Kelvin sense traces directly from the inner pad edges of the shunt to the current-sense amplifier.`,
    );
  }
  if (idealKelvinSenseVoltageMv > 250) {
    warnings.push(
      `Sense voltage V_sense (${idealKelvinSenseVoltageMv.toFixed(1)} mV) is relatively high (> 250 mV), wasting ${shuntPowerDissipationW.toFixed(2)} W in heat and raising ground offset in low-side topologies. Typical precision shunts target 50 mV–100 mV full scale.`,
    );
  }
  if (shuntPowerDissipationW > shuntRatedPowerW) {
    warnings.push(
      `OVERLOAD: Shunt power (${shuntPowerDissipationW.toFixed(2)} W) exceeds rated power (${shuntRatedPowerW} W)! Reduce R_shunt or select a higher-power 4-terminal metal-element shunt.`,
    );
  }

  return {
    valid: true,
    warnings,
    steps,
    data: {
      idealKelvinSenseVoltageMv,
      twoWireMeasuredVoltageMv,
      twoWireParasiticErrorPercent,
      amplifierOutputVoltageV,
      shuntPowerDissipationW,
      powerUtilizationPercent,
      tcrResistanceDriftPercent,
    },
  };
}
