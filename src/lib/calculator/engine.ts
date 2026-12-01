import { CalculationInput, CalculationEngineResult, CalculationRecord, Dimension, TraceStep, Unit } from './types';
import { normalize, formatEngineering, UNIT_DIMENSIONS } from './units';
import { FORMULA_REGISTRY } from './formulaRegistry';

function validateInputValue(input: CalculationInput | undefined, label: string): string | null {
  if (!input || typeof input.value !== 'number' || Number.isNaN(input.value) || !Number.isFinite(input.value)) {
    return `Invalid or non-finite numeric input for ${label}.`;
  }
  return null;
}

// REM-006 (2026-12-01): real dimensional validation. Before this fix
// nothing compared an input's unit dimension against the dimension
// the formula variable requires, and createTraceRecord stamped
// dimensionalValidation.valid = true unconditionally — so e.g.
// calcOhmsLawVoltage happily accepted a current given in farads and
// reported the result as dimensionally valid. Each calc* function
// now runs this check first: an input whose unit belongs to a
// different dimension (or to no known unit at all) fails with
// success: false and a reason naming the expected vs actual
// dimensions, and the record's dimensionalValidation is the actual
// outcome of this check, threaded through finalizeResult. The check
// is by DIMENSION (the registry variable's declared dimension vs
// UNIT_DIMENSIONS[unit]) — not by the narrower acceptedUnits list,
// which remains a UI offering concern — so every dimensionally
// correct input keeps producing exactly the numbers it did before.
interface InputDimensionSpec {
  input: CalculationInput | undefined;
  label: string;
  symbol?: string;
  dimension?: Dimension;
}

function validateFormulaDimensions(
  formulaId: string,
  specs: InputDimensionSpec[]
): { valid: boolean; dimension: Dimension; error?: string } {
  const meta = FORMULA_REGISTRY[formulaId];
  const outputDimension: Dimension = meta?.outputDimension || 'VOLTAGE';
  for (const spec of specs) {
    // Optional inputs (e.g. op-amp supply rails) are checked only
    // when supplied; required inputs have already been
    // presence/value-checked by validateInputValue above.
    if (!spec.input) continue;
    let expected = spec.dimension;
    if (!expected && spec.symbol) {
      expected = meta?.variables.find((v) => v.symbol === spec.symbol)?.dimension;
    }
    if (!expected) {
      return {
        valid: false,
        dimension: outputDimension,
        error: `Internal error: no declared dimension for ${spec.label} in formula '${formulaId}'.`
      };
    }
    const actual = UNIT_DIMENSIONS[spec.input.unit];
    if (actual === undefined) {
      return {
        valid: false,
        dimension: outputDimension,
        error: `Unknown unit '${spec.input.unit}' for ${spec.label}: the unit is not recognised, so the value cannot be converted or dimensionally checked.`
      };
    }
    if (actual !== expected) {
      return {
        valid: false,
        dimension: outputDimension,
        error: `Dimensional mismatch for ${spec.label}: this formula requires a ${expected} quantity, but the unit '${spec.input.unit}' is a ${actual} unit. A ${actual} value cannot be used where a ${expected} value is required.`
      };
    }
  }
  return { valid: true, dimension: outputDimension };
}

export function createTraceRecord(
  id: string,
  result: number,
  resultUnit: Unit,
  substitution: string,
  sigFigs: number,
  trace: TraceStep[],
  assumptions: string[] = [],
  limitations: string[] = [],
  options?: { status?: CalculationRecord['status']; extraLimitations?: string[]; dimensionalValidation?: { valid: boolean; dimension: Dimension } }
): CalculationRecord {
  const safeSigFigs = Math.max(2, Math.min(10, Math.round(sigFigs || 4)));
  const meta = FORMULA_REGISTRY[id];
  const rounded = Number(result.toPrecision(safeSigFigs));
  const roundedStr = rounded.toString();
  const engineeringStr = formatEngineering(result, resultUnit, safeSigFigs);
  const scientificStr = result.toExponential(safeSigFigs - 1);

  return {
    id,
    calculationType: meta?.name || id,
    formula: meta?.plainEquation || '',
    substitution,
    result,
    resultUnit,
    roundedResult: roundedStr,
    engineeringResult: engineeringStr,
    scientificResult: scientificStr,
    status: options?.status || 'COMPUTED_EXACT',
    sourceStatus: (meta?.sourceStatus as any) || 'FORMULA-VERIFIED',
    sourceCitation: meta?.sourceCitation,
    assumptions: assumptions.length > 0 ? assumptions : (meta?.assumptions || []),
    limitations: [...(limitations.length > 0 ? limitations : (meta?.limitations || [])), ...(options?.extraLimitations || [])],
    trace,
    // REM-006: the stamp is the outcome of the caller's real
    // dimensional check (validateFormulaDimensions), threaded in via
    // options by finalizeResult. The fallback is deliberately
    // fail-closed (valid: false): a record that somehow bypassed the
    // check must not claim a validation that never ran.
    dimensionalValidation: options?.dimensionalValidation ?? {
      valid: false,
      dimension: meta?.outputDimension || UNIT_DIMENSIONS[resultUnit] || 'VOLTAGE'
    },
    punjabiSummary: meta?.punjabiExplanation
  };
}

function finalizeResult(
  id: string,
  result: number,
  resultUnit: Unit,
  substitution: string,
  sigFigs: number,
  trace: TraceStep[],
  assumptions: string[] = [],
  limitations: string[] = [],
  options?: { status?: CalculationRecord['status']; extraLimitations?: string[]; dimensionalValidation?: { valid: boolean; dimension: Dimension } }
): CalculationEngineResult {
  if (!Number.isFinite(result) || Number.isNaN(result)) {
    return {
      success: false,
      error: 'Numerical overflow or undefined result encountered during calculation.'
    };
  }
  return {
    success: true,
    record: createTraceRecord(id, result, resultUnit, substitution, sigFigs, trace, assumptions, limitations, options)
  };
}

// 1. Ohm's Law Voltage (V = I * R)
export function calcOhmsLawVoltage(iInput: CalculationInput, rInput: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(iInput, 'Current (I)') || validateInputValue(rInput, 'Resistance (R)');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('ohms_law_v', [
    { input: iInput, symbol: 'I', label: 'Current (I)' },
    { input: rInput, symbol: 'R', label: 'Resistance (R)' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const I_val = normalize(iInput.value, iInput.unit);
  const R_val = normalize(rInput.value, rInput.unit);

  if (R_val < 0) {
    return { success: false, error: 'Resistance cannot be negative in passive linear circuits.' };
  }

  const V = I_val * R_val;
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Unit Normalization', description: `Convert I (${iInput.value} ${iInput.unit} -> ${I_val} A), R (${rInput.value} ${rInput.unit} -> ${R_val} Ω)` },
    { stepNumber: 2, label: 'Ohm’s Law Formula', description: 'V = I × R' },
    { stepNumber: 3, label: 'Numerical Substitution', description: `V = (${I_val} A) × (${R_val} Ω) = ${V} V`, intermediateResult: `${V} V` },
    { stepNumber: 4, label: 'Engineering Formatting', description: `Formatted result with ${sigFigs} significant figures: ${formatEngineering(V, 'V', sigFigs)}` }
  ];

  return finalizeResult('ohms_law_v', V, 'V', `V = (${I_val} A) * (${R_val} Ω)`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 2. Ohm's Law Current (I = V / R)
export function calcOhmsLawCurrent(vInput: CalculationInput, rInput: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(vInput, 'Voltage (V)') || validateInputValue(rInput, 'Resistance (R)');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('ohms_law_i', [
    { input: vInput, symbol: 'V', label: 'Voltage (V)' },
    { input: rInput, symbol: 'R', label: 'Resistance (R)' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const V_val = normalize(vInput.value, vInput.unit);
  const R_val = normalize(rInput.value, rInput.unit);

  if (R_val <= 0) {
    return { success: false, error: 'Resistance must be greater than zero to prevent a short-circuit singularity.' };
  }

  const I = V_val / R_val;
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Unit Normalization', description: `Convert V (${vInput.value} ${vInput.unit} -> ${V_val} V), R (${rInput.value} ${rInput.unit} -> ${R_val} Ω)` },
    { stepNumber: 2, label: 'Ohm’s Law Current Formulation', description: 'I = V / R' },
    { stepNumber: 3, label: 'Numerical Substitution', description: `I = (${V_val} V) / (${R_val} Ω) = ${I} A`, intermediateResult: `${I} A` },
    { stepNumber: 4, label: 'Engineering Formatting', description: `Formatted result: ${formatEngineering(I, 'A', sigFigs)}` }
  ];

  return finalizeResult('ohms_law_i', I, 'A', `I = (${V_val} V) / (${R_val} Ω)`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 3. Ohm's Law Resistance (R = V / I)
export function calcOhmsLawResistance(vInput: CalculationInput, iInput: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(vInput, 'Voltage (V)') || validateInputValue(iInput, 'Current (I)');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('ohms_law_r', [
    { input: vInput, symbol: 'V', label: 'Voltage (V)' },
    { input: iInput, symbol: 'I', label: 'Current (I)' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const V_val = normalize(vInput.value, vInput.unit);
  const I_val = normalize(iInput.value, iInput.unit);

  if (I_val === 0) {
    return { success: false, error: 'Current cannot be zero when calculating resistance.' };
  }
  if (V_val / I_val < 0) {
    return { success: false, error: 'Passive resistance cannot be negative (check polarity of V and I).' };
  }

  const R = V_val / I_val;
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Unit Normalization', description: `Convert V (${vInput.value} ${vInput.unit} -> ${V_val} V), I (${iInput.value} ${iInput.unit} -> ${I_val} A)` },
    { stepNumber: 2, label: 'Formula Application', description: 'R = V / I' },
    { stepNumber: 3, label: 'Substitution', description: `R = (${V_val} V) / (${I_val} A) = ${R} Ω`, intermediateResult: `${R} Ω` }
  ];

  return finalizeResult('ohms_law_r', R, 'ohm', `R = (${V_val} V) / (${I_val} A)`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 4. Power (P = V * I)
export function calcPowerVI(vInput: CalculationInput, iInput: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(vInput, 'Voltage (V)') || validateInputValue(iInput, 'Current (I)');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('power_vi', [
    { input: vInput, symbol: 'V', label: 'Voltage (V)' },
    { input: iInput, symbol: 'I', label: 'Current (I)' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const V_val = normalize(vInput.value, vInput.unit);
  const I_val = normalize(iInput.value, iInput.unit);

  const P = V_val * I_val;
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Unit Normalization', description: `Convert V (${vInput.value} ${vInput.unit} -> ${V_val} V), I (${iInput.value} ${iInput.unit} -> ${I_val} A)` },
    { stepNumber: 2, label: 'Power Equation', description: 'P = V × I' },
    { stepNumber: 3, label: 'Substitution', description: `P = (${V_val} V) × (${I_val} A) = ${P} W`, intermediateResult: `${P} W` }
  ];

  return finalizeResult('power_vi', P, 'W', `P = (${V_val} V) * (${I_val} A)`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 5. Joule's Law (P = I^2 * R)
export function calcPowerI2R(iInput: CalculationInput, rInput: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(iInput, 'Current (I)') || validateInputValue(rInput, 'Resistance (R)');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('power_i2r', [
    { input: iInput, symbol: 'I', label: 'Current (I)' },
    { input: rInput, symbol: 'R', label: 'Resistance (R)' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const I_val = normalize(iInput.value, iInput.unit);
  const R_val = normalize(rInput.value, rInput.unit);

  if (R_val < 0) return { success: false, error: 'Resistance cannot be negative.' };

  const P = Math.pow(I_val, 2) * R_val;
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Unit Normalization', description: `Convert I (${iInput.value} ${iInput.unit} -> ${I_val} A), R (${rInput.value} ${rInput.unit} -> ${R_val} Ω)` },
    { stepNumber: 2, label: 'Joule Dissipation Formula', description: 'P = I² × R' },
    { stepNumber: 3, label: 'Substitution', description: `P = (${I_val} A)² × (${R_val} Ω) = ${P} W`, intermediateResult: `${P} W` }
  ];

  return finalizeResult('power_i2r', P, 'W', `P = (${I_val} A)^2 * (${R_val} Ω)`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 6. Voltage-Squared Power (P = V^2 / R)
export function calcPowerV2R(vInput: CalculationInput, rInput: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(vInput, 'Voltage (V)') || validateInputValue(rInput, 'Resistance (R)');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('power_v2r', [
    { input: vInput, symbol: 'V', label: 'Voltage (V)' },
    { input: rInput, symbol: 'R', label: 'Resistance (R)' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const V_val = normalize(vInput.value, vInput.unit);
  const R_val = normalize(rInput.value, rInput.unit);

  if (R_val <= 0) return { success: false, error: 'Resistance must be strictly positive (R > 0 Ω).' };

  const P = (V_val * V_val) / R_val;
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Unit Normalization', description: `V = ${V_val} V, R = ${R_val} Ω` },
    { stepNumber: 2, label: 'Power Formula', description: 'P = V² / R' },
    { stepNumber: 3, label: 'Substitution', description: `P = (${V_val} V)² / (${R_val} Ω) = ${P} W`, intermediateResult: `${P} W` }
  ];

  return finalizeResult('power_v2r', P, 'W', `P = (${V_val} V)^2 / (${R_val} Ω)`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 7. Series Resistors (Req = R1 + R2)
export function calcSeriesResistors(r1Input: CalculationInput, r2Input: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(r1Input, 'R1') || validateInputValue(r2Input, 'R2');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('series_resistors', [
    { input: r1Input, symbol: 'R1', label: 'R1' },
    { input: r2Input, symbol: 'R2', label: 'R2' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const r1 = normalize(r1Input.value, r1Input.unit);
  const r2 = normalize(r2Input.value, r2Input.unit);
  if (r1 < 0 || r2 < 0) return { success: false, error: 'Passive resistances must be non-negative.' };

  const req = r1 + r2;
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `R1 = ${r1} Ω, R2 = ${r2} Ω` },
    { stepNumber: 2, label: 'Series Combination Law', description: 'Req = R1 + R2' },
    { stepNumber: 3, label: 'Substitution', description: `Req = ${r1} Ω + ${r2} Ω = ${req} Ω`, intermediateResult: `${req} Ω` }
  ];
  return finalizeResult('series_resistors', req, 'ohm', `Req = ${r1} + ${r2}`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 8. Parallel Resistors (Req = (R1 * R2) / (R1 + R2))
export function calcParallelResistors(r1Input: CalculationInput, r2Input: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(r1Input, 'R1') || validateInputValue(r2Input, 'R2');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('parallel_resistors', [
    { input: r1Input, symbol: 'R1', label: 'R1' },
    { input: r2Input, symbol: 'R2', label: 'R2' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const r1 = normalize(r1Input.value, r1Input.unit);
  const r2 = normalize(r2Input.value, r2Input.unit);
  if (r1 <= 0 || r2 <= 0) return { success: false, error: 'Parallel branch resistances must be strictly greater than zero.' };

  const req = (r1 * r2) / (r1 + r2);
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `R1 = ${r1} Ω, R2 = ${r2} Ω` },
    { stepNumber: 2, label: 'Parallel Conductance Formula', description: 'Req = (R1 × R2) / (R1 + R2)' },
    { stepNumber: 3, label: 'Substitution', description: `Req = (${r1} × ${r2}) / (${r1} + ${r2}) = ${req} Ω`, intermediateResult: `${req} Ω` }
  ];
  return finalizeResult('parallel_resistors', req, 'ohm', `Req = (${r1} * ${r2}) / (${r1} + ${r2})`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 9. Series Capacitors (Ceq = (C1 * C2) / (C1 + C2))
export function calcSeriesCapacitors(c1Input: CalculationInput, c2Input: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(c1Input, 'C1') || validateInputValue(c2Input, 'C2');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('series_capacitors', [
    { input: c1Input, symbol: 'C1', label: 'C1' },
    { input: c2Input, symbol: 'C2', label: 'C2' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const c1 = normalize(c1Input.value, c1Input.unit);
  const c2 = normalize(c2Input.value, c2Input.unit);
  if (c1 <= 0 || c2 <= 0) return { success: false, error: 'Capacitances must be strictly positive (C > 0 F).' };

  const ceq = (c1 * c2) / (c1 + c2);
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `C1 = ${c1} F, C2 = ${c2} F` },
    { stepNumber: 2, label: 'Series Reciprocal Capacitance Rule', description: 'Ceq = (C1 × C2) / (C1 + C2)' },
    { stepNumber: 3, label: 'Substitution', description: `Ceq = (${c1} × ${c2}) / (${c1} + ${c2}) = ${ceq} F`, intermediateResult: `${ceq} F` }
  ];
  return finalizeResult('series_capacitors', ceq, 'F', `Ceq = (${c1} * ${c2}) / (${c1} + ${c2})`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 10. Parallel Capacitors (Ceq = C1 + C2)
export function calcParallelCapacitors(c1Input: CalculationInput, c2Input: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(c1Input, 'C1') || validateInputValue(c2Input, 'C2');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('parallel_capacitors', [
    { input: c1Input, symbol: 'C1', label: 'C1' },
    { input: c2Input, symbol: 'C2', label: 'C2' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const c1 = normalize(c1Input.value, c1Input.unit);
  const c2 = normalize(c2Input.value, c2Input.unit);
  if (c1 <= 0 || c2 <= 0) return { success: false, error: 'Capacitances must be strictly positive (C > 0 F).' };

  const ceq = c1 + c2;
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `C1 = ${c1} F, C2 = ${c2} F` },
    { stepNumber: 2, label: 'Parallel Plate Area Addition', description: 'Ceq = C1 + C2' },
    { stepNumber: 3, label: 'Substitution', description: `Ceq = ${c1} F + ${c2} F = ${ceq} F`, intermediateResult: `${ceq} F` }
  ];
  return finalizeResult('parallel_capacitors', ceq, 'F', `Ceq = ${c1} + ${c2}`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 11. Series Inductors (Leq = L1 + L2)
export function calcSeriesInductors(l1Input: CalculationInput, l2Input: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(l1Input, 'L1') || validateInputValue(l2Input, 'L2');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('series_inductors', [
    { input: l1Input, symbol: 'L1', label: 'L1' },
    { input: l2Input, symbol: 'L2', label: 'L2' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const l1 = normalize(l1Input.value, l1Input.unit);
  const l2 = normalize(l2Input.value, l2Input.unit);
  if (l1 <= 0 || l2 <= 0) return { success: false, error: 'Inductances must be strictly positive (L > 0 H).' };

  const leq = l1 + l2;
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `L1 = ${l1} H, L2 = ${l2} H` },
    { stepNumber: 2, label: 'Uncoupled Series Inductance Rule', description: 'Leq = L1 + L2' },
    { stepNumber: 3, label: 'Substitution', description: `Leq = ${l1} H + ${l2} H = ${leq} H`, intermediateResult: `${leq} H` }
  ];
  return finalizeResult('series_inductors', leq, 'H', `Leq = ${l1} + ${l2}`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 12. Parallel Inductors (Leq = (L1 * L2) / (L1 + L2))
export function calcParallelInductors(l1Input: CalculationInput, l2Input: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(l1Input, 'L1') || validateInputValue(l2Input, 'L2');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('parallel_inductors', [
    { input: l1Input, symbol: 'L1', label: 'L1' },
    { input: l2Input, symbol: 'L2', label: 'L2' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const l1 = normalize(l1Input.value, l1Input.unit);
  const l2 = normalize(l2Input.value, l2Input.unit);
  if (l1 <= 0 || l2 <= 0) return { success: false, error: 'Inductances must be strictly positive (L > 0 H).' };

  const leq = (l1 * l2) / (l1 + l2);
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `L1 = ${l1} H, L2 = ${l2} H` },
    { stepNumber: 2, label: 'Uncoupled Parallel Inductance Rule', description: 'Leq = (L1 × L2) / (L1 + L2)' },
    { stepNumber: 3, label: 'Substitution', description: `Leq = (${l1} × ${l2}) / (${l1} + ${l2}) = ${leq} H`, intermediateResult: `${leq} H` }
  ];
  return finalizeResult('parallel_inductors', leq, 'H', `Leq = (${l1} * ${l2}) / (${l1} + ${l2})`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 13. Unloaded Voltage Divider
export function calcVoltageDivider(vinInput: CalculationInput, r1Input: CalculationInput, r2Input: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(vinInput, 'Vin') || validateInputValue(r1Input, 'R1') || validateInputValue(r2Input, 'R2');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('voltage_divider', [
    { input: vinInput, symbol: 'Vin', label: 'Vin' },
    { input: r1Input, symbol: 'R1', label: 'R1' },
    { input: r2Input, symbol: 'R2', label: 'R2' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const Vin_val = normalize(vinInput.value, vinInput.unit);
  const R1_val = normalize(r1Input.value, r1Input.unit);
  const R2_val = normalize(r2Input.value, r2Input.unit);

  if (R1_val < 0 || R2_val < 0 || R1_val + R2_val <= 0) {
    return { success: false, error: 'Resistances must be non-negative and total resistance (R1 + R2) > 0.' };
  }

  const Vout = Vin_val * (R2_val / (R1_val + R2_val));
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `Vin = ${Vin_val} V, R1 = ${R1_val} Ω, R2 = ${R2_val} Ω` },
    { stepNumber: 2, label: 'Voltage Division Formula', description: 'Vout = Vin × [R2 / (R1 + R2)]' },
    { stepNumber: 3, label: 'Substitution', description: `Vout = ${Vin_val} × [${R2_val} / (${R1_val} + ${R2_val})] = ${Vout} V`, intermediateResult: `${Vout} V` }
  ];

  return finalizeResult('voltage_divider', Vout, 'V', `Vout = ${Vin_val} * (${R2_val} / (${R1_val} + ${R2_val}))`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 14. Loaded Voltage Divider
export function calcLoadedVoltageDivider(
  vinInput: CalculationInput,
  r1Input: CalculationInput,
  r2Input: CalculationInput,
  rlInput: CalculationInput,
  sigFigs = 4
): CalculationEngineResult {
  const err =
    validateInputValue(vinInput, 'Vin') ||
    validateInputValue(r1Input, 'R1') ||
    validateInputValue(r2Input, 'R2') ||
    validateInputValue(rlInput, 'RL');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('loaded_voltage_divider', [
    { input: vinInput, symbol: 'Vin', label: 'Vin' },
    { input: r1Input, symbol: 'R1', label: 'R1' },
    { input: r2Input, symbol: 'R2', label: 'R2' },
    { input: rlInput, symbol: 'RL', label: 'RL' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const vin = normalize(vinInput.value, vinInput.unit);
  const r1 = normalize(r1Input.value, r1Input.unit);
  const r2 = normalize(r2Input.value, r2Input.unit);
  const rl = normalize(rlInput.value, rlInput.unit);

  if (r1 < 0 || r2 <= 0 || rl <= 0) {
    return { success: false, error: 'R1 must be >= 0 and R2, RL must be > 0.' };
  }

  const rp = (r2 * rl) / (r2 + rl);
  if (r1 + rp <= 0) return { success: false, error: 'Total divider resistance must be > 0.' };

  const vout = vin * (rp / (r1 + rp));
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `Vin = ${vin} V, R1 = ${r1} Ω, R2 = ${r2} Ω, RL = ${rl} Ω` },
    { stepNumber: 2, label: 'Equivalent Lower Resistance', description: `R2 || RL = (${r2} × ${rl}) / (${r2} + ${rl}) = ${rp} Ω`, intermediateResult: `${rp} Ω` },
    { stepNumber: 3, label: 'Loaded Divider Substitution', description: `Vout = ${vin} × [${rp} / (${r1} + ${rp})] = ${vout} V`, intermediateResult: `${vout} V` }
  ];
  return finalizeResult('loaded_voltage_divider', vout, 'V', `Vout = ${vin} * (${rp} / (${r1} + ${rp}))`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 15. Current Divider Rule (I1 = Itotal * R2 / (R1 + R2))
export function calcCurrentDivider(
  itotalInput: CalculationInput,
  r1Input: CalculationInput,
  r2Input: CalculationInput,
  sigFigs = 4
): CalculationEngineResult {
  const err = validateInputValue(itotalInput, 'Itotal') || validateInputValue(r1Input, 'R1') || validateInputValue(r2Input, 'R2');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('current_divider', [
    { input: itotalInput, symbol: 'Itotal', label: 'Itotal' },
    { input: r1Input, symbol: 'R1', label: 'R1' },
    { input: r2Input, symbol: 'R2', label: 'R2' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const itotal = normalize(itotalInput.value, itotalInput.unit);
  const r1 = normalize(r1Input.value, r1Input.unit);
  const r2 = normalize(r2Input.value, r2Input.unit);

  if (r1 <= 0 || r2 <= 0) {
    return { success: false, error: 'Branch resistances R1 and R2 must be strictly positive.' };
  }

  const i1 = itotal * (r2 / (r1 + r2));
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `Itotal = ${itotal} A, R1 = ${r1} Ω, R2 = ${r2} Ω` },
    { stepNumber: 2, label: 'Current Division Equation', description: 'I1 = Itotal × [R2 / (R1 + R2)]' },
    { stepNumber: 3, label: 'Substitution', description: `I1 = ${itotal} × [${r2} / (${r1} + ${r2})] = ${i1} A`, intermediateResult: `${i1} A` }
  ];
  return finalizeResult('current_divider', i1, 'A', `I1 = ${itotal} * (${r2} / (${r1} + ${r2}))`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 16. Kirchhoff's Current Law (Iout = I1 + I2)
export function calcKCLNodeCurrent(i1Input: CalculationInput, i2Input: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(i1Input, 'I1') || validateInputValue(i2Input, 'I2');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('kcl_node_current', [
    { input: i1Input, symbol: 'I1', label: 'I1' },
    { input: i2Input, symbol: 'I2', label: 'I2' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const i1 = normalize(i1Input.value, i1Input.unit);
  const i2 = normalize(i2Input.value, i2Input.unit);
  const iout = i1 + i2;

  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `I1 = ${i1} A, I2 = ${i2} A` },
    { stepNumber: 2, label: 'KCL Charge Conservation', description: 'Σ I_entering = Σ I_leaving  =>  Iout = I1 + I2' },
    { stepNumber: 3, label: 'Substitution', description: `Iout = ${i1} A + ${i2} A = ${iout} A`, intermediateResult: `${iout} A` }
  ];
  return finalizeResult('kcl_node_current', iout, 'A', `Iout = ${i1} + ${i2}`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 17. Kirchhoff's Voltage Law (VR2 = Vsource - VR1)
export function calcKVLLoopVoltage(vsInput: CalculationInput, vr1Input: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(vsInput, 'Vsource') || validateInputValue(vr1Input, 'VR1');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('kvl_loop_voltage', [
    { input: vsInput, symbol: 'Vsource', label: 'Vsource' },
    { input: vr1Input, symbol: 'VR1', label: 'VR1' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const vs = normalize(vsInput.value, vsInput.unit);
  const vr1 = normalize(vr1Input.value, vr1Input.unit);
  const vr2 = vs - vr1;

  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `Vsource = ${vs} V, VR1 = ${vr1} V` },
    { stepNumber: 2, label: 'KVL Loop Energy Conservation', description: 'Σ V_loop = 0  =>  VR2 = Vsource - VR1' },
    { stepNumber: 3, label: 'Substitution', description: `VR2 = ${vs} V - ${vr1} V = ${vr2} V`, intermediateResult: `${vr2} V` }
  ];
  return finalizeResult('kvl_loop_voltage', vr2, 'V', `VR2 = ${vs} - ${vr1}`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 18. RC Time Constant
export function calcRCTimeConstant(rInput: CalculationInput, cInput: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(rInput, 'R') || validateInputValue(cInput, 'C');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('rc_time_constant', [
    { input: rInput, symbol: 'R', label: 'R' },
    { input: cInput, symbol: 'C', label: 'C' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const R_val = normalize(rInput.value, rInput.unit);
  const C_val = normalize(cInput.value, cInput.unit);

  if (R_val <= 0 || C_val <= 0) {
    return { success: false, error: 'Resistance and Capacitance must be strictly positive.' };
  }

  const tau = R_val * C_val;
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `R = ${R_val} Ω, C = ${C_val} F` },
    { stepNumber: 2, label: 'Time Constant Equation', description: 'τ = R × C' },
    { stepNumber: 3, label: 'Substitution', description: `τ = (${R_val} Ω) × (${C_val} F) = ${tau} s (5τ full settling = ${5 * tau} s)`, intermediateResult: `${tau} s` }
  ];

  return finalizeResult('rc_time_constant', tau, 's', `tau = ${R_val} * ${C_val}`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 19. RL Time Constant (tau = L / R)
export function calcRLTimeConstant(lInput: CalculationInput, rInput: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(lInput, 'L') || validateInputValue(rInput, 'R');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('rl_time_constant', [
    { input: lInput, symbol: 'L', label: 'L' },
    { input: rInput, symbol: 'R', label: 'R' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const l = normalize(lInput.value, lInput.unit);
  const r = normalize(rInput.value, rInput.unit);
  if (l <= 0 || r <= 0) return { success: false, error: 'Inductance L and Resistance R must be strictly positive.' };

  const tau = l / r;
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `L = ${l} H, R = ${r} Ω` },
    { stepNumber: 2, label: 'RL Time Constant Formula', description: 'τ = L / R' },
    { stepNumber: 3, label: 'Substitution', description: `τ = (${l} H) / (${r} Ω) = ${tau} s`, intermediateResult: `${tau} s` }
  ];
  return finalizeResult('rl_time_constant', tau, 's', `tau = ${l} / ${r}`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 20. Frequency to Period (T = 1 / f)
export function calcFreqToPeriod(fInput: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(fInput, 'Frequency (f)');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('freq_to_period', [
    { input: fInput, symbol: 'f', label: 'Frequency (f)' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const f = normalize(fInput.value, fInput.unit);
  if (f <= 0) return { success: false, error: 'Frequency must be strictly positive (f > 0 Hz).' };

  const T = 1 / f;
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `f = ${f} Hz` },
    { stepNumber: 2, label: 'Inverse Period Relation', description: 'T = 1 / f' },
    { stepNumber: 3, label: 'Substitution', description: `T = 1 / (${f} Hz) = ${T} s`, intermediateResult: `${T} s` }
  ];
  return finalizeResult('freq_to_period', T, 's', `T = 1 / ${f}`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 21. Period to Frequency (f = 1 / T)
export function calcPeriodToFreq(tInput: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(tInput, 'Period (T)');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('period_to_freq', [
    { input: tInput, symbol: 'T', label: 'Period (T)' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const T = normalize(tInput.value, tInput.unit);
  if (T <= 0) return { success: false, error: 'Time period T must be strictly positive (T > 0 s).' };

  const f = 1 / T;
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `T = ${T} s` },
    { stepNumber: 2, label: 'Frequency Definition', description: 'f = 1 / T' },
    { stepNumber: 3, label: 'Substitution', description: `f = 1 / (${T} s) = ${f} Hz`, intermediateResult: `${f} Hz` }
  ];
  return finalizeResult('period_to_freq', f, 'Hz', `f = 1 / ${T}`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 22. Capacitive Reactance (Xc = 1 / (2 * pi * f * C))
export function calcCapacitiveReactance(fInput: CalculationInput, cInput: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(fInput, 'f') || validateInputValue(cInput, 'C');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('ac_impedance_cap', [
    { input: fInput, symbol: 'f', label: 'f' },
    { input: cInput, symbol: 'C', label: 'C' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const f = normalize(fInput.value, fInput.unit);
  const c = normalize(cInput.value, cInput.unit);
  if (f <= 0 || c <= 0) return { success: false, error: 'Frequency f and Capacitance C must be strictly positive.' };

  const xc = 1 / (2 * Math.PI * f * c);
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `f = ${f} Hz, C = ${c} F` },
    { stepNumber: 2, label: 'Capacitive Reactance Equation', description: 'XC = 1 / (2π × f × C)' },
    { stepNumber: 3, label: 'Substitution', description: `XC = 1 / (2π × ${f} × ${c}) = ${xc} Ω`, intermediateResult: `${xc} Ω` }
  ];
  return finalizeResult('ac_impedance_cap', xc, 'ohm', `Xc = 1 / (2 * pi * ${f} * ${c})`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 23. Inductive Reactance (Xl = 2 * pi * f * L)
export function calcInductiveReactance(fInput: CalculationInput, lInput: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(fInput, 'f') || validateInputValue(lInput, 'L');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('ac_impedance_ind', [
    { input: fInput, symbol: 'f', label: 'f' },
    { input: lInput, symbol: 'L', label: 'L' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const f = normalize(fInput.value, fInput.unit);
  const l = normalize(lInput.value, lInput.unit);
  if (f < 0 || l <= 0) return { success: false, error: 'Frequency f must be >= 0 and Inductance L > 0.' };

  const xl = 2 * Math.PI * f * l;
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `f = ${f} Hz, L = ${l} H` },
    { stepNumber: 2, label: 'Inductive Reactance Equation', description: 'XL = 2π × f × L' },
    { stepNumber: 3, label: 'Substitution', description: `XL = 2π × ${f} × ${l} = ${xl} Ω`, intermediateResult: `${xl} Ω` }
  ];
  return finalizeResult('ac_impedance_ind', xl, 'ohm', `Xl = 2 * pi * ${f} * ${l}`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 24. Series RLC Complex Impedance Magnitude
export function calcRLCSeriesImpedance(
  rInput: CalculationInput,
  lInput: CalculationInput,
  cInput: CalculationInput,
  fInput: CalculationInput,
  sigFigs = 4
): CalculationEngineResult {
  const err =
    validateInputValue(rInput, 'R') ||
    validateInputValue(lInput, 'L') ||
    validateInputValue(cInput, 'C') ||
    validateInputValue(fInput, 'f');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('rlc_series_impedance', [
    { input: rInput, symbol: 'R', label: 'R' },
    { input: lInput, symbol: 'L', label: 'L' },
    { input: cInput, symbol: 'C', label: 'C' },
    { input: fInput, symbol: 'f', label: 'f' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const r = normalize(rInput.value, rInput.unit);
  const l = normalize(lInput.value, lInput.unit);
  const c = normalize(cInput.value, cInput.unit);
  const f = normalize(fInput.value, fInput.unit);

  if (r < 0 || l <= 0 || c <= 0 || f <= 0) {
    return { success: false, error: 'R must be >= 0 and L, C, f must be strictly positive.' };
  }

  const xl = 2 * Math.PI * f * l;
  const xc = 1 / (2 * Math.PI * f * c);
  const xNet = xl - xc;
  const zMag = Math.sqrt(r * r + xNet * xNet);
  const phaseDeg = (Math.atan2(xNet, r) * 180) / Math.PI;

  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `R = ${r} Ω, L = ${l} H, C = ${c} F, f = ${f} Hz` },
    { stepNumber: 2, label: 'Reactance Calculation', description: `XL = ${xl.toPrecision(4)} Ω, XC = ${xc.toPrecision(4)} Ω, Net X = XL - XC = ${xNet.toPrecision(4)} Ω` },
    { stepNumber: 3, label: 'Impedance Magnitude & Phase', description: `|Z| = √(${r}² + (${xNet.toPrecision(4)})²) = ${zMag} Ω, Phase θ = ${phaseDeg.toFixed(2)}°`, intermediateResult: `${zMag} Ω ∠ ${phaseDeg.toFixed(2)}°` }
  ];
  return finalizeResult('rlc_series_impedance', zMag, 'ohm', `|Z| = sqrt(${r}^2 + (${xl} - ${xc})^2)`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 25. RC Low-Pass Filter Cutoff Frequency
export function calcRCCutoff(rInput: CalculationInput, cInput: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(rInput, 'R') || validateInputValue(cInput, 'C');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('rc_cutoff', [
    { input: rInput, symbol: 'R', label: 'R' },
    { input: cInput, symbol: 'C', label: 'C' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const R_val = normalize(rInput.value, rInput.unit);
  const C_val = normalize(cInput.value, cInput.unit);

  if (R_val <= 0 || C_val <= 0) {
    return { success: false, error: 'Filter resistance and capacitance must be positive.' };
  }

  const fc = 1 / (2 * Math.PI * R_val * C_val);
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `R = ${R_val} Ω, C = ${C_val} F` },
    { stepNumber: 2, label: 'Cutoff Formula', description: 'fc = 1 / (2π × R × C)' },
    { stepNumber: 3, label: 'Substitution', description: `fc = 1 / (2 × π × ${R_val} × ${C_val}) = ${fc} Hz`, intermediateResult: `${fc} Hz` }
  ];

  return finalizeResult('rc_cutoff', fc, 'Hz', `fc = 1 / (2 * pi * ${R_val} * ${C_val})`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 26. RL Filter Cutoff Frequency (fc = R / (2 * pi * L))
export function calcRLCutoff(rInput: CalculationInput, lInput: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(rInput, 'R') || validateInputValue(lInput, 'L');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('rl_cutoff', [
    { input: rInput, symbol: 'R', label: 'R' },
    { input: lInput, symbol: 'L', label: 'L' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const r = normalize(rInput.value, rInput.unit);
  const l = normalize(lInput.value, lInput.unit);
  if (r <= 0 || l <= 0) return { success: false, error: 'Resistance R and Inductance L must be strictly positive.' };

  const fc = r / (2 * Math.PI * l);
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `R = ${r} Ω, L = ${l} H` },
    { stepNumber: 2, label: 'RL -3dB Cutoff Formula', description: 'fc = R / (2π × L)' },
    { stepNumber: 3, label: 'Substitution', description: `fc = ${r} / (2π × ${l}) = ${fc} Hz`, intermediateResult: `${fc} Hz` }
  ];
  return finalizeResult('rl_cutoff', fc, 'Hz', `fc = ${r} / (2 * pi * ${l})`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 27. RLC Resonant Frequency
export function calcRLCResonance(lInput: CalculationInput, cInput: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(lInput, 'L') || validateInputValue(cInput, 'C');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('rlc_resonance_freq', [
    { input: lInput, symbol: 'L', label: 'L' },
    { input: cInput, symbol: 'C', label: 'C' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const L_val = normalize(lInput.value, lInput.unit);
  const C_val = normalize(cInput.value, cInput.unit);

  if (L_val <= 0 || C_val <= 0) {
    return { success: false, error: 'Inductance and capacitance must be strictly positive.' };
  }

  const f0 = 1 / (2 * Math.PI * Math.sqrt(L_val * C_val));
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `L = ${L_val} H, C = ${C_val} F` },
    { stepNumber: 2, label: 'Thomson Resonance Formula', description: 'f0 = 1 / (2π × √(L × C))' },
    { stepNumber: 3, label: 'Substitution', description: `f0 = 1 / (2π × √(${L_val} × ${C_val})) = ${f0} Hz`, intermediateResult: `${f0} Hz` }
  ];

  return finalizeResult('rlc_resonance_freq', f0, 'Hz', `f0 = 1 / (2 * pi * sqrt(${L_val} * ${C_val}))`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// J-CALC-002: E24 base values and a round-UP snap for current-
// limiting duty (mirrors the Workbench LED ballast solver's
// D-CALC-017 guidance: for an LED limiter the standard value must
// sit at or above the exact resistance so the actual current stays
// at or below target).
const E24_BASE_VALUES = [
  1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.7, 3.0,
  3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1
];

function roundUpToE24(r: number): number {
  if (!(r > 0) || !Number.isFinite(r)) return r;
  const decade = Math.pow(10, Math.floor(Math.log10(r)));
  const normalized = r / decade;
  for (const v of E24_BASE_VALUES) {
    if (v >= normalized * (1 - 1e-12)) return Number((v * decade).toPrecision(10));
  }
  return Number((10 * decade).toPrecision(10));
}

// 28. LED Current Limiting Resistor
export function calcLEDResistor(vsInput: CalculationInput, vfInput: CalculationInput, ifInput: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(vsInput, 'Vsupply') || validateInputValue(vfInput, 'Vled') || validateInputValue(ifInput, 'Iled');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('led_resistor', [
    { input: vsInput, symbol: 'Vsupply', label: 'Vsupply' },
    { input: vfInput, symbol: 'Vled', label: 'Vled' },
    { input: ifInput, symbol: 'Iled', label: 'Iled' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const Vs_val = normalize(vsInput.value, vsInput.unit);
  const Vf_val = normalize(vfInput.value, vfInput.unit);
  const If_val = normalize(ifInput.value, ifInput.unit);

  if (Vs_val <= Vf_val) {
    return { success: false, error: 'Supply voltage (Vsupply) must be greater than LED forward voltage (Vled).' };
  }
  if (If_val <= 0) {
    return { success: false, error: 'Forward current must be positive.' };
  }

  const R = (Vs_val - Vf_val) / If_val;
  const pResistor = (Vs_val - Vf_val) * If_val;
  // J-CALC-002 (additive): the Workbench LED solver (W24) also
  // snaps to a standard value and recommends a wattage; the
  // Calculator now provides the same completeness. The exact
  // resistance remains the headline result — the E24 value is
  // rounded UP (current-limiting duty), and the wattage ladder
  // mirrors the Workbench solver's (rating at least ~2× the
  // dissipation at the standard value).
  const rStandardE24 = roundUpToE24(R);
  const iActual = (Vs_val - Vf_val) / rStandardE24;
  const pAtStandard = (Vs_val - Vf_val) * iActual;
  let recommendedWattage = '1/8 W (0.125 W)';
  if (pAtStandard > 0.06) recommendedWattage = '1/4 W (0.25 W)';
  if (pAtStandard > 0.125) recommendedWattage = '1/2 W (0.50 W)';
  if (pAtStandard > 0.25) recommendedWattage = '1 W';
  if (pAtStandard > 0.5) recommendedWattage = '2 W or greater';
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `Vs = ${Vs_val} V, Vf = ${Vf_val} V, If = ${If_val} A` },
    { stepNumber: 2, label: 'LED Resistor Formula', description: 'R = (Vs - Vf) / If' },
    { stepNumber: 3, label: 'Substitution & Thermal Check', description: `R = (${Vs_val} - ${Vf_val}) / ${If_val} = ${R} Ω (Resistor Power = ${(pResistor * 1000).toFixed(1)} mW)`, intermediateResult: `${R} Ω` },
    { stepNumber: 4, label: 'Standard E24 Value & Resistor Rating', description: `E24 standard value rounded UP for current-limiting duty: R_std = ${rStandardE24} Ω → actual LED current = ${(iActual * 1000).toFixed(1)} mA, resistor power at R_std = ${(pAtStandard * 1000).toFixed(1)} mW; recommended resistor rating: ${recommendedWattage}`, intermediateResult: `${rStandardE24} Ω (E24), ${recommendedWattage}` }
  ];

  // C4-08 (D-CALC-013): idealised-model results are COMPUTED_APPROX,
  // not COMPUTED_EXACT — the constant-Vf LED model is an
  // approximation of the real diode curve, however exact the
  // arithmetic on it is.
  return finalizeResult('led_resistor', R, 'ohm', `R = (${Vs_val} - ${Vf_val}) / ${If_val}`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck,
    status: 'COMPUTED_APPROX',
    extraLimitations: ['Idealised model: the LED is treated as a constant forward voltage Vf; the real forward voltage varies with current and temperature, so treat this resistance as approximate and choose a standard value at or above it for current-limiting duty.']
  });
}

// 29. Battery Energy (E = Vnom * Q)
export function calcBatteryEnergy(vInput: CalculationInput, qInput: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(vInput, 'Vnom') || validateInputValue(qInput, 'Q');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('battery_energy_wh', [
    { input: vInput, symbol: 'Vnom', label: 'Vnom' },
    { input: qInput, symbol: 'Q', label: 'Q' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const v = normalize(vInput.value, vInput.unit);
  const qCoulombs = normalize(qInput.value, qInput.unit);
  if (v <= 0 || qCoulombs <= 0) return { success: false, error: 'Nominal voltage and charge capacity must be positive.' };

  const energyJoules = v * qCoulombs;
  const energyWh = energyJoules / 3600;
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'SI Normalization', description: `Vnom = ${v} V, Charge Q = ${qCoulombs} C (${(qCoulombs / 3600).toPrecision(4)} Ah)` },
    { stepNumber: 2, label: 'Stored Energy Formula', description: 'E = Vnom × Q' },
    { stepNumber: 3, label: 'Substitution', description: `E = ${v} V × ${qCoulombs} C = ${energyJoules} J (${energyWh.toPrecision(4)} Wh)`, intermediateResult: `${energyJoules} J (${energyWh.toPrecision(4)} Wh)` }
  ];
  // FA-067a: the primary result is joules (J) — Wh is stated
  // secondarily. (The id keeps its historical 'battery_energy_wh'
  // name, but the headline result, result unit and trace all lead
  // with J so the value is not misread as Wh, a 3600× error.)
  return finalizeResult('battery_energy_wh', energyJoules, 'J', `E = ${v} V * ${qCoulombs} C = ${energyJoules} J (${energyWh.toPrecision(4)} Wh)`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 30. Battery Runtime (t = Q / Iload)
export function calcBatteryRuntime(qInput: CalculationInput, iInput: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(qInput, 'Q') || validateInputValue(iInput, 'Iload');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('battery_runtime', [
    { input: qInput, symbol: 'Q', label: 'Q' },
    { input: iInput, symbol: 'Iload', label: 'Iload' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const qCoulombs = normalize(qInput.value, qInput.unit);
  const iLoad = normalize(iInput.value, iInput.unit);
  if (qCoulombs <= 0 || iLoad <= 0) return { success: false, error: 'Battery capacity and load current must be strictly positive.' };

  const timeSeconds = qCoulombs / iLoad;
  const timeHours = timeSeconds / 3600;
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `Q = ${qCoulombs} C (${(qCoulombs / 3600).toPrecision(4)} Ah), Iload = ${iLoad} A` },
    { stepNumber: 2, label: 'Discharge Duration Formula', description: 't = Q / Iload' },
    { stepNumber: 3, label: 'Substitution', description: `t = ${qCoulombs} C / ${iLoad} A = ${timeSeconds} s (${timeHours.toPrecision(4)} hours)`, intermediateResult: `${timeHours.toPrecision(4)} h (${timeSeconds} s)` }
  ];
  // C4-08 (D-CALC-013): COMPUTED_APPROX — the runtime assumes
  // 100 % depth of discharge at constant nominal voltage/current;
  // real usable runtime is shorter.
  return finalizeResult('battery_runtime', timeSeconds, 's', `t = ${qCoulombs} C / ${iLoad} A (${timeHours.toPrecision(4)} h)`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck,
    status: 'COMPUTED_APPROX',
    extraLimitations: ['Idealised model: assumes 100 % depth of discharge at constant load current and nominal voltage; real usable runtime is shorter (discharge-rate, temperature and cut-off voltage effects).']
  });
}

// 31. Decibel Power Ratio (GdB = 10 * log10(P2 / P1))
export function calcDecibelPower(p2Input: CalculationInput, p1Input: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(p2Input, 'P2') || validateInputValue(p1Input, 'P1');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('decibel_power', [
    { input: p2Input, symbol: 'P2', label: 'P2' },
    { input: p1Input, symbol: 'P1', label: 'P1' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const p2 = normalize(p2Input.value, p2Input.unit);
  const p1 = normalize(p1Input.value, p1Input.unit);
  if (p1 <= 0 || p2 <= 0) return { success: false, error: 'Both P2 and P1 must be strictly greater than zero for logarithmic decibel calculation.' };

  const ratio = p2 / p1;
  const db = 10 * Math.log10(ratio);
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `P2 = ${p2} W, P1 = ${p1} W (Linear Ratio = ${ratio})` },
    { stepNumber: 2, label: 'Logarithmic Power Gain Formula', description: 'GdB = 10 × log10(P2 / P1)' },
    { stepNumber: 3, label: 'Substitution', description: `GdB = 10 × log10(${ratio}) = ${db} dB`, intermediateResult: `${db} dB` }
  ];
  return finalizeResult('decibel_power', db, 'dB', `GdB = 10 * log10(${p2} / ${p1})`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 32. Decibel Voltage Ratio (GdB = 20 * log10(V2 / V1))
export function calcDecibelVoltage(v2Input: CalculationInput, v1Input: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(v2Input, 'V2') || validateInputValue(v1Input, 'V1');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('decibel_voltage', [
    { input: v2Input, symbol: 'V2', label: 'V2' },
    { input: v1Input, symbol: 'V1', label: 'V1' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const v2 = normalize(v2Input.value, v2Input.unit);
  const v1 = normalize(v1Input.value, v1Input.unit);
  if (v1 <= 0 || v2 <= 0) return { success: false, error: 'Both V2 and V1 must be strictly greater than zero for logarithmic decibel calculation.' };

  const ratio = v2 / v1;
  const db = 20 * Math.log10(ratio);
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `V2 = ${v2} V, V1 = ${v1} V (Amplitude Ratio = ${ratio})` },
    { stepNumber: 2, label: 'Logarithmic Voltage Gain Formula', description: 'GdB = 20 × log10(V2 / V1)' },
    { stepNumber: 3, label: 'Substitution', description: `GdB = 20 × log10(${ratio}) = ${db} dB`, intermediateResult: `${db} dB` }
  ];
  return finalizeResult('decibel_voltage', db, 'dB', `GdB = 20 * log10(${v2} / ${v1})`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 33. BJT Collector Current
export function calcBJTCollectorCurrent(betaInput: CalculationInput, ibInput: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(betaInput, 'beta') || validateInputValue(ibInput, 'IB');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('bjt_collector_current', [
    { input: betaInput, symbol: 'beta', label: 'beta' },
    { input: ibInput, symbol: 'IB', label: 'IB' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const beta = betaInput.value;
  const Ib_val = normalize(ibInput.value, ibInput.unit);

  if (beta <= 0 || Ib_val < 0) {
    return { success: false, error: 'Beta must be positive and Base current non-negative.' };
  }

  const Ic = beta * Ib_val;
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `β = ${beta}, Ib = ${Ib_val} A` },
    { stepNumber: 2, label: 'Active Region Formula', description: 'IC = β × IB' },
    { stepNumber: 3, label: 'Substitution', description: `IC = ${beta} × ${Ib_val} = ${Ic} A`, intermediateResult: `${Ic} A` }
  ];

  // C4-08 (D-CALC-013): COMPUTED_APPROX — IC = β·IB is the ideal
  // active-region model; real β varies with IC, VCE and temperature.
  return finalizeResult('bjt_collector_current', Ic, 'A', `IC = ${beta} * ${Ib_val}`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck,
    status: 'COMPUTED_APPROX',
    extraLimitations: ['Idealised model: IC = β × IB assumes a constant β in the active region; real β varies with collector current, VCE and temperature, and the device must not be in saturation.']
  });
}

// 34. Inverting Op-Amp
// C3-31(d) (D-CALC-012 / I-CALC-002 / J-CALC-001): supply-rail inputs
// and saturation handling, aligned with the Workbench inverting
// solver (solveInvertingOpAmp): output range is rail ∓ 1.2 V
// headroom, and a beyond-rail ideal result is returned as the
// SATURATED (clamped) output with a warning — never as an exact
// result (the former behaviour returned e.g. −500 V as
// COMPUTED_EXACT). Rails default to ±15 V (the Workbench default)
// when not supplied; the negative-rail input accepts either the
// rail value itself (−15) or its magnitude (15 for a −15 V rail).
export function calcOpAmpInverting(
  vinInput: CalculationInput,
  rinInput: CalculationInput,
  rfInput: CalculationInput,
  sigFigs = 4,
  rails?: { vSupplyPos?: CalculationInput; vSupplyNeg?: CalculationInput }
): CalculationEngineResult {
  const err = validateInputValue(vinInput, 'Vin') || validateInputValue(rinInput, 'Rin') || validateInputValue(rfInput, 'Rf');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('opamp_inverting', [
    { input: vinInput, symbol: 'Vin', label: 'Vin' },
    { input: rinInput, symbol: 'Rin', label: 'Rin' },
    { input: rfInput, symbol: 'Rf', label: 'Rf' },
    { input: rails?.vSupplyPos, symbol: 'VsupPos', label: 'Positive supply rail' },
    { input: rails?.vSupplyNeg, symbol: 'VsupNeg', label: 'Negative supply rail' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const Vin_val = normalize(vinInput.value, vinInput.unit);
  const Rin_val = normalize(rinInput.value, rinInput.unit);
  const Rf_val = normalize(rfInput.value, rfInput.unit);

  if (Rin_val <= 0 || Rf_val < 0) {
    return { success: false, error: 'Rin must be > 0 and Rf >= 0.' };
  }

  const railErr =
    (rails?.vSupplyPos ? validateInputValue(rails.vSupplyPos, 'Positive supply rail') : null) ||
    (rails?.vSupplyNeg ? validateInputValue(rails.vSupplyNeg, 'Negative supply rail') : null);
  if (railErr) return { success: false, error: railErr };

  const railsSupplied = !!(rails?.vSupplyPos || rails?.vSupplyNeg);
  const vPos = rails?.vSupplyPos ? normalize(rails.vSupplyPos.value, rails.vSupplyPos.unit) : 15;
  const vNegRaw = rails?.vSupplyNeg ? normalize(rails.vSupplyNeg.value, rails.vSupplyNeg.unit) : -15;
  const vNeg = vNegRaw > 0 ? -vNegRaw : vNegRaw;
  const maxOutput = vPos - 1.2;
  const minOutput = vNeg + 1.2;

  const gain = -(Rf_val / Rin_val);
  const idealVout = gain * Vin_val;
  const saturated = idealVout > maxOutput || idealVout < minOutput;
  const Vout = saturated ? Math.min(maxOutput, Math.max(minOutput, idealVout)) : idealVout;

  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `Vin = ${Vin_val} V, Rin = ${Rin_val} Ω, Rf = ${Rf_val} Ω` },
    { stepNumber: 2, label: 'Inverting Gain Equation', description: 'Gain Av = -Rf / Rin; Vout = Av × Vin' },
    { stepNumber: 3, label: 'Substitution', description: `Av = -(${Rf_val} / ${Rin_val}) = ${gain}, Ideal Vout = ${gain} × ${Vin_val} = ${idealVout} V`, intermediateResult: `${idealVout} V` },
    {
      stepNumber: 4,
      label: 'Supply-Rail Saturation Check',
      description: saturated
        ? `SATURATED: ideal output ${idealVout} V is outside the achievable range [${minOutput} V, ${maxOutput} V] for rails ${vNeg} V / +${vPos} V (1.2 V headroom, as in the Workbench solver). Actual output saturates at ${Vout} V.`
        : `Output ${idealVout} V is within the achievable range [${minOutput} V, ${maxOutput} V] for rails ${vNeg} V / +${vPos} V${railsSupplied ? '' : ' (default ±15 V rails)'}.`
    }
  ];

  if (saturated) {
    return finalizeResult(
      'opamp_inverting',
      Vout,
      'V',
      `Vout = -${Vin_val} * (${Rf_val} / ${Rin_val}) = ${idealVout} V ideal → SATURATED at ${Vout} V (rails ${vNeg} V / +${vPos} V)`,
      sigFigs,
      trace,
      [],
      [],
      { dimensionalValidation: dimCheck,
        status: 'COMPUTED_APPROX',
        extraLimitations: [
          `SATURATED OUTPUT: the ideal gain would demand ${idealVout} V, beyond the supply rails (${vNeg} V / +${vPos} V, 1.2 V headroom). The returned ${Vout} V is the saturated output, not the linear-gain result.`
        ]
      }
    );
  }

  return finalizeResult('opamp_inverting', Vout, 'V', `Vout = -${Vin_val} * (${Rf_val} / ${Rin_val})`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 35. Non-Inverting Op-Amp Gain
// C3-31(d) (J-CALC-001 alignment): the headline result is the gain,
// which is rail-independent; when a Vin and rails are supplied, the
// implied output is saturation-checked exactly as in
// calcOpAmpInverting / the Workbench solver, and a beyond-rail
// operating point is flagged as saturated instead of passing as an
// exact result.
export function calcNonInvertingOpAmp(
  rfInput: CalculationInput,
  rgInput: CalculationInput,
  sigFigs = 4,
  options?: { vin?: CalculationInput; vSupplyPos?: CalculationInput; vSupplyNeg?: CalculationInput }
): CalculationEngineResult {
  const err = validateInputValue(rfInput, 'Rf') || validateInputValue(rgInput, 'Rg');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('non_inverting_opamp', [
    { input: rfInput, symbol: 'Rf', label: 'Rf' },
    { input: rgInput, symbol: 'Rg', label: 'Rg' },
    { input: options?.vin, dimension: 'VOLTAGE', label: 'Vin' },
    { input: options?.vSupplyPos, dimension: 'VOLTAGE', label: 'Positive supply rail' },
    { input: options?.vSupplyNeg, dimension: 'VOLTAGE', label: 'Negative supply rail' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const rf = normalize(rfInput.value, rfInput.unit);
  const rg = normalize(rgInput.value, rgInput.unit);
  if (rf < 0 || rg <= 0) return { success: false, error: 'Rf must be >= 0 and Rg must be strictly positive (Rg > 0).' };

  const av = 1 + rf / rg;
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `Rf = ${rf} Ω, Rg = ${rg} Ω` },
    { stepNumber: 2, label: 'Non-Inverting Closed-Loop Gain', description: 'Av = 1 + (Rf / Rg)' },
    { stepNumber: 3, label: 'Substitution', description: `Av = 1 + (${rf} / ${rg}) = ${av} V/V`, intermediateResult: `${av}` }
  ];

  if (options?.vin) {
    const vinErr = validateInputValue(options.vin, 'Vin');
    if (vinErr) return { success: false, error: vinErr };
    const vinVal = normalize(options.vin.value, options.vin.unit);
    const vPos = options.vSupplyPos ? normalize(options.vSupplyPos.value, options.vSupplyPos.unit) : 15;
    const vNegRaw = options.vSupplyNeg ? normalize(options.vSupplyNeg.value, options.vSupplyNeg.unit) : -15;
    const vNeg = vNegRaw > 0 ? -vNegRaw : vNegRaw;
    const maxOutput = vPos - 1.2;
    const minOutput = vNeg + 1.2;
    const idealVout = av * vinVal;
    if (idealVout > maxOutput || idealVout < minOutput) {
      const clamped = Math.min(maxOutput, Math.max(minOutput, idealVout));
      trace.push({
        stepNumber: 4,
        label: 'Supply-Rail Saturation Check',
        description: `SATURATED: Av × Vin = ${idealVout} V is outside the achievable range [${minOutput} V, ${maxOutput} V] for rails ${vNeg} V / +${vPos} V. Actual output saturates at ${clamped} V; the gain figure itself is unchanged.`
      });
      return finalizeResult('non_inverting_opamp', av, 'ratio', `Av = 1 + (${rf} / ${rg})`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck,
        status: 'COMPUTED_APPROX',
        extraLimitations: [
          `SATURATED OUTPUT at Vin = ${vinVal} V: the ideal output ${idealVout} V exceeds the supply rails (${vNeg} V / +${vPos} V, 1.2 V headroom); the real output saturates at ${clamped} V.`
        ]
      });
    }
    trace.push({
      stepNumber: 4,
      label: 'Supply-Rail Saturation Check',
      description: `Output Av × Vin = ${idealVout} V is within the achievable range [${minOutput} V, ${maxOutput} V] for rails ${vNeg} V / +${vPos} V.`
    });
  }
  return finalizeResult('non_inverting_opamp', av, 'ratio', `Av = 1 + (${rf} / ${rg})`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 36. MOSFET Conduction Loss
export function calcMosfetSwitching(idInput: CalculationInput, rdsInput: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(idInput, 'Id') || validateInputValue(rdsInput, 'Rds');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('mosfet_switching', [
    { input: idInput, symbol: 'Id', label: 'Id' },
    { input: rdsInput, symbol: 'Rds', label: 'Rds' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const id = normalize(idInput.value, idInput.unit);
  const rds = normalize(rdsInput.value, rdsInput.unit);
  if (rds < 0) return { success: false, error: 'On-state resistance Rds(on) cannot be negative.' };

  const p = Math.pow(id, 2) * rds;
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `Id = ${id} A, Rds(on) = ${rds} Ω` },
    { stepNumber: 2, label: 'Conduction Dissipation Formula', description: 'Pcond = Id² × Rds(on)' },
    { stepNumber: 3, label: 'Substitution', description: `Pcond = (${id} A)² × (${rds} Ω) = ${p} W`, intermediateResult: `${p} W` }
  ];
  return finalizeResult('mosfet_switching', p, 'W', `P = (${id})^2 * ${rds}`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 37. ADC LSB Resolution
export function calcADCResolutionLSB(vrefInput: CalculationInput, nInput: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(vrefInput, 'Vref') || validateInputValue(nInput, 'N');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('adc_resolution_lsb', [
    { input: vrefInput, symbol: 'Vref', label: 'Vref' },
    { input: nInput, symbol: 'N', label: 'N' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const Vref_val = normalize(vrefInput.value, vrefInput.unit);
  // FA-062: reject fractional bit counts instead of silently rounding
  // (10.6 previously returned the 11-bit answer with no note).
  if (!Number.isInteger(nInput.value)) {
    return {
      success: false,
      error: `Bit count N must be a whole number (received ${nInput.value}). ADC resolution is defined only for integer bit counts — try ${Math.round(nInput.value)} bits if that is what you meant.`
    };
  }
  const N = nInput.value;

  if (Vref_val <= 0 || N <= 0 || N > 32) {
    return { success: false, error: 'Vref must be positive and bit count N between 1 and 32.' };
  }

  const numSteps = Math.pow(2, N);
  const Vlsb = Vref_val / numSteps;

  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `Vref = ${Vref_val} V, N = ${N} bits (Total Quantization Levels = 2^${N} = ${numSteps})` },
    { stepNumber: 2, label: 'LSB Step Formula', description: 'Vlsb = Vref / 2^N' },
    { stepNumber: 3, label: 'Substitution', description: `Vlsb = ${Vref_val} / ${numSteps} = ${Vlsb} V`, intermediateResult: `${Vlsb} V` }
  ];

  return finalizeResult('adc_resolution_lsb', Vlsb, 'V', `Vlsb = ${Vref_val} / 2^${N}`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

// 38. Thévenin to Norton Conversion
export function calcTheveninToNorton(vthInput: CalculationInput, rthInput: CalculationInput, sigFigs = 4): CalculationEngineResult {
  const err = validateInputValue(vthInput, 'Vth') || validateInputValue(rthInput, 'Rth');
  if (err) return { success: false, error: err };

  const dimCheck = validateFormulaDimensions('thevenin_to_norton', [
    { input: vthInput, symbol: 'Vth', label: 'Vth' },
    { input: rthInput, symbol: 'Rth', label: 'Rth' }
  ]);
  if (!dimCheck.valid) return { success: false, error: dimCheck.error };

  const Vth_val = normalize(vthInput.value, vthInput.unit);
  const Rth_val = normalize(rthInput.value, rthInput.unit);

  if (Rth_val <= 0) {
    return { success: false, error: 'Thévenin resistance must be > 0.' };
  }

  const IN = Vth_val / Rth_val;
  const trace: TraceStep[] = [
    { stepNumber: 1, label: 'Normalization', description: `Vth = ${Vth_val} V, Rth = ${Rth_val} Ω` },
    { stepNumber: 2, label: 'Norton Conversion', description: 'IN = Vth / Rth; RN = Rth' },
    { stepNumber: 3, label: 'Substitution', description: `IN = (${Vth_val} V) / (${Rth_val} Ω) = ${IN} A (RN = ${Rth_val} Ω)`, intermediateResult: `${IN} A` }
  ];

  return finalizeResult('thevenin_to_norton', IN, 'A', `IN = ${Vth_val} / ${Rth_val}`, sigFigs, trace, [], [], { dimensionalValidation: dimCheck });
}

export const registry: Record<string, { requiredInputs: string[]; func: (inputs: Record<string, CalculationInput>, sigFigs?: number) => CalculationEngineResult }> = {
  'ohms_law_v': {
    requiredInputs: ['I', 'R'],
    func: (i, sf) => calcOhmsLawVoltage(i['I'], i['R'], sf)
  },
  'ohms_law_i': {
    requiredInputs: ['V', 'R'],
    func: (i, sf) => calcOhmsLawCurrent(i['V'], i['R'], sf)
  },
  'ohms_law_r': {
    requiredInputs: ['V', 'I'],
    func: (i, sf) => calcOhmsLawResistance(i['V'], i['I'], sf)
  },
  'power_vi': {
    requiredInputs: ['V', 'I'],
    func: (i, sf) => calcPowerVI(i['V'], i['I'], sf)
  },
  'power_i2r': {
    requiredInputs: ['I', 'R'],
    func: (i, sf) => calcPowerI2R(i['I'], i['R'], sf)
  },
  'power_v2r': {
    requiredInputs: ['V', 'R'],
    func: (i, sf) => calcPowerV2R(i['V'], i['R'], sf)
  },
  'series_resistors': {
    requiredInputs: ['R1', 'R2'],
    func: (i, sf) => calcSeriesResistors(i['R1'], i['R2'], sf)
  },
  'parallel_resistors': {
    requiredInputs: ['R1', 'R2'],
    func: (i, sf) => calcParallelResistors(i['R1'], i['R2'], sf)
  },
  'series_capacitors': {
    requiredInputs: ['C1', 'C2'],
    func: (i, sf) => calcSeriesCapacitors(i['C1'], i['C2'], sf)
  },
  'parallel_capacitors': {
    requiredInputs: ['C1', 'C2'],
    func: (i, sf) => calcParallelCapacitors(i['C1'], i['C2'], sf)
  },
  'series_inductors': {
    requiredInputs: ['L1', 'L2'],
    func: (i, sf) => calcSeriesInductors(i['L1'], i['L2'], sf)
  },
  'parallel_inductors': {
    requiredInputs: ['L1', 'L2'],
    func: (i, sf) => calcParallelInductors(i['L1'], i['L2'], sf)
  },
  'voltage_divider': {
    requiredInputs: ['Vin', 'R1', 'R2'],
    func: (i, sf) => calcVoltageDivider(i['Vin'], i['R1'], i['R2'], sf)
  },
  'loaded_voltage_divider': {
    requiredInputs: ['Vin', 'R1', 'R2', 'RL'],
    func: (i, sf) => calcLoadedVoltageDivider(i['Vin'], i['R1'], i['R2'], i['RL'], sf)
  },
  'current_divider': {
    requiredInputs: ['Itotal', 'R1', 'R2'],
    func: (i, sf) => calcCurrentDivider(i['Itotal'], i['R1'], i['R2'], sf)
  },
  'kcl_node_current': {
    requiredInputs: ['I1', 'I2'],
    func: (i, sf) => calcKCLNodeCurrent(i['I1'], i['I2'], sf)
  },
  'kvl_loop_voltage': {
    requiredInputs: ['Vsource', 'VR1'],
    func: (i, sf) => calcKVLLoopVoltage(i['Vsource'], i['VR1'], sf)
  },
  'rc_time_constant': {
    requiredInputs: ['R', 'C'],
    func: (i, sf) => calcRCTimeConstant(i['R'], i['C'], sf)
  },
  'rl_time_constant': {
    requiredInputs: ['L', 'R'],
    func: (i, sf) => calcRLTimeConstant(i['L'], i['R'], sf)
  },
  'freq_to_period': {
    requiredInputs: ['f'],
    func: (i, sf) => calcFreqToPeriod(i['f'], sf)
  },
  'period_to_freq': {
    requiredInputs: ['T'],
    func: (i, sf) => calcPeriodToFreq(i['T'], sf)
  },
  'ac_impedance_cap': {
    requiredInputs: ['f', 'C'],
    func: (i, sf) => calcCapacitiveReactance(i['f'], i['C'], sf)
  },
  'ac_impedance_ind': {
    requiredInputs: ['f', 'L'],
    func: (i, sf) => calcInductiveReactance(i['f'], i['L'], sf)
  },
  'rlc_series_impedance': {
    requiredInputs: ['R', 'L', 'C', 'f'],
    func: (i, sf) => calcRLCSeriesImpedance(i['R'], i['L'], i['C'], i['f'], sf)
  },
  'rc_cutoff': {
    requiredInputs: ['R', 'C'],
    func: (i, sf) => calcRCCutoff(i['R'], i['C'], sf)
  },
  'rc_highpass': {
    requiredInputs: ['R', 'C'],
    func: (i, sf) => {
      const res = calcRCCutoff(i['R'], i['C'], sf);
      if (res.success && res.record) {
        res.record = createTraceRecord(
          'rc_highpass',
          res.record.result,
          'Hz',
          res.record.substitution,
          sf || 4,
          res.record.trace,
          [],
          [],
          // Same inputs, already dimensionally checked by
          // calcRCCutoff — carry its real validation outcome over.
          { dimensionalValidation: res.record.dimensionalValidation }
        );
      }
      return res;
    }
  },
  'rl_cutoff': {
    requiredInputs: ['R', 'L'],
    func: (i, sf) => calcRLCutoff(i['R'], i['L'], sf)
  },
  'rlc_resonance_freq': {
    requiredInputs: ['L', 'C'],
    func: (i, sf) => calcRLCResonance(i['L'], i['C'], sf)
  },
  'led_resistor': {
    requiredInputs: ['Vsupply', 'Vled', 'Iled'],
    func: (i, sf) => calcLEDResistor(i['Vsupply'], i['Vled'], i['Iled'], sf)
  },
  'battery_energy_wh': {
    requiredInputs: ['Vnom', 'Q'],
    func: (i, sf) => calcBatteryEnergy(i['Vnom'], i['Q'], sf)
  },
  'battery_runtime': {
    requiredInputs: ['Q', 'Iload'],
    func: (i, sf) => calcBatteryRuntime(i['Q'], i['Iload'], sf)
  },
  'decibel_power': {
    requiredInputs: ['P2', 'P1'],
    func: (i, sf) => calcDecibelPower(i['P2'], i['P1'], sf)
  },
  'decibel_voltage': {
    requiredInputs: ['V2', 'V1'],
    func: (i, sf) => calcDecibelVoltage(i['V2'], i['V1'], sf)
  },
  'bjt_collector_current': {
    requiredInputs: ['beta', 'IB'],
    func: (i, sf) => calcBJTCollectorCurrent(i['beta'], i['IB'], sf)
  },
  'opamp_inverting': {
    requiredInputs: ['Vin', 'Rin', 'Rf'],
    func: (i, sf) => calcOpAmpInverting(i['Vin'], i['Rin'], i['Rf'], sf, { vSupplyPos: i['VsupPos'], vSupplyNeg: i['VsupNeg'] })
  },
  'non_inverting_opamp': {
    requiredInputs: ['Rf', 'Rg'],
    func: (i, sf) => calcNonInvertingOpAmp(i['Rf'], i['Rg'], sf, { vin: i['Vin'], vSupplyPos: i['VsupPos'], vSupplyNeg: i['VsupNeg'] })
  },
  'mosfet_switching': {
    requiredInputs: ['Id', 'Rds'],
    func: (i, sf) => calcMosfetSwitching(i['Id'], i['Rds'], sf)
  },
  'adc_resolution_lsb': {
    requiredInputs: ['Vref', 'N'],
    func: (i, sf) => calcADCResolutionLSB(i['Vref'], i['N'], sf)
  },
  'thevenin_to_norton': {
    requiredInputs: ['Vth', 'Rth'],
    func: (i, sf) => calcTheveninToNorton(i['Vth'], i['Rth'], sf)
  }
};
