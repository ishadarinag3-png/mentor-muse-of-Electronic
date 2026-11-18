// src/lib/workbench/math/engine.ts
/**
 * Deterministic Engineering Math Engine
 * 
 * Provides rigorous, deterministic mathematical calculations for electronics engineering,
 * strictly handling units (V, A, Ω/R, W, F, H, Hz, s, dB) and fundamental circuit equations
 * without relying on any LLM or heuristic approximation.
 */

import { UnitDimension, TypedQuantity } from '../types';
import { toSIValue, fromSIValue, formatEngineeringSI, parseQuantityString, PREFIX_MULTIPLIERS } from '../units/unitEngine';

export interface EngineeringCalculationStep {
  description: string;
  formula: string;
  substitution: string;
  result: string;
}

export interface DeterministicCalculationResult {
  calculationId: string;
  title: string;
  category: 'OHMS_LAW' | 'DIVIDER' | 'POWER' | 'TIME_CONSTANT' | 'RESONANCE' | 'DECIBELS' | 'LED_BALLAST' | 'EQUIVALENCE' | 'EXPRESSION';
  inputs: Record<string, string>;
  outputs: Record<string, string>;
  numericOutputs: Record<string, number>;
  steps: EngineeringCalculationStep[];
  primaryFormula: string;
  substitutedFormula: string;
  assumptions: string[];
  warnings: string[];
  isValid: boolean;
  errorMessage?: string;
}

// Standard EIA Decade Resistance Tables (E12, E24, E96)
export const E12_VALUES = [1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];
export const E24_VALUES = [
  1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.7, 3.0,
  3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1
];

/**
 * Finds the nearest standard EIA resistor value in the specified series (E12 or E24).
 */
export function findNearestStandardResistor(targetResistance: number, series: 'E12' | 'E24' = 'E24'): { standardValue: number; errorPercent: number } {
  if (targetResistance <= 0 || !isFinite(targetResistance)) {
    return { standardValue: 0, errorPercent: 0 };
  }

  const table = series === 'E12' ? E12_VALUES : E24_VALUES;
  const decadeExponent = Math.floor(Math.log10(targetResistance));
  const decadeMultiplier = Math.pow(10, decadeExponent);
  const normalizedValue = targetResistance / decadeMultiplier;

  // C4-08 (D-CALC-017): "nearest" is by LOGARITHMIC distance —
  // standard values are geometrically spaced, so linear distance
  // biased the pick low (140 Ω → 130 Ω, putting an LED 7.7 % over
  // its target current). A tie now resolves UP to the higher value,
  // the safe direction for current-limiting duty.
  const candidates = [...table, table[0] * 10]; // include next-decade wrap
  let closestNormalized = candidates[0];
  let minLogDiff = Math.abs(Math.log10(normalizedValue / closestNormalized));

  for (const val of candidates) {
    const diff = Math.abs(Math.log10(normalizedValue / val));
    if (diff < minLogDiff - 1e-12 || (Math.abs(diff - minLogDiff) <= 1e-12 && val > closestNormalized)) {
      minLogDiff = diff;
      closestNormalized = val;
    }
  }

  const standardValue = closestNormalized * decadeMultiplier;
  const errorPercent = ((standardValue - targetResistance) / targetResistance) * 100;

  return { standardValue, errorPercent };
}

/**
 * Parses European/R-notation and engineering unit strings.
 * Examples: '4k7' -> 4700, '2R2' -> 2.2, '0R1' -> 0.1, '100uF' -> 1e-4, '12V' -> 12.
 */
export function parseEngineeringValue(input: string | number, defaultDimension?: UnitDimension): { valueSI: number; unit: string; dimension?: UnitDimension } {
  if (typeof input === 'number') {
    return { valueSI: input, unit: '' };
  }

  const trimmed = input.trim();
  if (!trimmed) {
    throw new Error('Empty quantity string.');
  }

  // Handle R-notation: e.g. 4k7, 2R2, 1M5, 3n3, 4p7, 0R47
  const rNotationRegex = /^(\d+)([RrkKMmUuµnNpP])(\d+)$/;
  const rMatch = trimmed.match(rNotationRegex);
  if (rMatch) {
    const intPart = rMatch[1];
    const letter = rMatch[2];
    const fracPart = rMatch[3];
    const floatStr = `${intPart}.${fracPart}`;
    const baseNum = parseFloat(floatStr);

    let multiplier = 1.0;
    let dimension: UnitDimension = 'RESISTANCE';
    let unit = 'Ω';

    if (letter === 'R' || letter === 'r') {
      multiplier = 1.0;
      dimension = 'RESISTANCE';
      unit = 'Ω';
    } else if (letter === 'k' || letter === 'K') {
      multiplier = 1e3;
      dimension = 'RESISTANCE';
      unit = 'kΩ';
    } else if (letter === 'M') {
      // FA-031: mega — capital M only. (Previously `letter === 'M' ||
      // letter === 'm' && …` let plain 'm' take this branch too, because
      // && binds tighter than ||, so 4m7 became 4.7 MΩ in every dimension.)
      multiplier = 1e6;
      dimension = 'RESISTANCE';
      unit = 'MΩ';
    } else if (letter === 'm') {
      // FA-031: milli — explicit 1e-3 branch, dimension keyed by the
      // caller's defaultDimension (4m7 = 4.7 mΩ / 4.7 mF / 4.7 mH …).
      multiplier = 1e-3;
      dimension = defaultDimension || 'RESISTANCE';
      const milliUnits: Partial<Record<UnitDimension, string>> = {
        RESISTANCE: 'mΩ', CAPACITANCE: 'mF', INDUCTANCE: 'mH',
        VOLTAGE: 'mV', CURRENT: 'mA', POWER: 'mW', TIME: 'ms', FREQUENCY: 'mHz'
      };
      unit = milliUnits[dimension] || 'mΩ';
    } else if (letter === 'n' || letter === 'N') {
      multiplier = 1e-9;
      dimension = defaultDimension || 'CAPACITANCE';
      unit = dimension === 'CAPACITANCE' ? 'nF' : 'nH';
    } else if (letter === 'p' || letter === 'P') {
      multiplier = 1e-12;
      dimension = defaultDimension || 'CAPACITANCE';
      unit = 'pF';
    } else if (letter === 'u' || letter === 'U' || letter === 'µ') {
      multiplier = 1e-6;
      dimension = defaultDimension || 'CAPACITANCE';
      unit = 'µF';
    }

    return {
      valueSI: baseNum * multiplier,
      unit,
      dimension
    };
  }

  // Handle standard unit string parsing using parseQuantityString
  const parsed = parseQuantityString(trimmed, defaultDimension);
  return {
    valueSI: parsed.valueSI,
    unit: parsed.unit,
    dimension: parsed.dimension
  };
}

/**
 * 1. DETERMINISTIC OHM'S LAW SOLVER
 * Given any two of { Voltage (V), Current (I), Resistance (R), Power (P) }, solves for all four.
 */
export function solveOhmsLawDeterministic(params: {
  voltage?: number | string;
  current?: number | string;
  resistance?: number | string;
  power?: number | string;
}): DeterministicCalculationResult {
  const steps: EngineeringCalculationStep[] = [];
  const warnings: string[] = [];
  const assumptions: string[] = [
    'Linear time-invariant resistor operating at constant ambient temperature (T = 25°C).',
    'Self-heating resistance drift / temperature coefficient (TCR) neglected.',
    'Pure DC steady-state condition (no reactive parasitic components).'
  ];

  let v: number | undefined = params.voltage !== undefined ? parseEngineeringValue(params.voltage, 'VOLTAGE').valueSI : undefined;
  let i: number | undefined = params.current !== undefined ? parseEngineeringValue(params.current, 'CURRENT').valueSI : undefined;
  let r: number | undefined = params.resistance !== undefined ? parseEngineeringValue(params.resistance, 'RESISTANCE').valueSI : undefined;
  let p: number | undefined = params.power !== undefined ? parseEngineeringValue(params.power, 'POWER').valueSI : undefined;

  let primaryFormula = '';
  let substitutedFormula = '';

  try {
    // Count knowns
    const knowns = [v !== undefined, i !== undefined, r !== undefined, p !== undefined].filter(Boolean).length;
    if (knowns < 2) {
      throw new Error("At least 2 variables among Voltage (V), Current (I), Resistance (R), and Power (P) must be specified.");
    }

    // C4-08 (D-CALC-008 / J-CALC-003): keep the SUPPLIED values
    // before the branch chain overwrites them. With 3–4 knowns the
    // branch order previously discarded the extras silently (e.g.
    // V = 10, R = 5, P = 999 returned P = 20 with no note). The
    // check after solving discloses any supplied value that does
    // not match — the same disclosure the Workbench Ohm's-law
    // solver makes under FA-036.
    const suppliedValues: Record<string, number | undefined> = {
      voltage: v, current: i, resistance: r, power: p
    };

    if (v !== undefined && r !== undefined) {
      if (r <= 0) throw new Error("Resistance must be greater than zero.");
      i = v / r;
      p = v * i;
      primaryFormula = 'I = V / R; P = V · I = V² / R';
      substitutedFormula = `I = (${v} V) / (${r} Ω) = ${formatEngineeringSI(i, 'A')}; P = (${v} V)² / (${r} Ω) = ${formatEngineeringSI(p, 'W')}`;
      steps.push({
        description: 'Calculate Current using Ohm\'s Law',
        formula: 'I = V / R',
        substitution: `I = ${v} V / ${r} Ω`,
        result: formatEngineeringSI(i, 'A')
      });
      steps.push({
        description: 'Calculate Power Dissipation',
        formula: 'P = V · I',
        substitution: `P = ${v} V · ${formatEngineeringSI(i, 'A')}`,
        result: formatEngineeringSI(p, 'W')
      });
    } else if (i !== undefined && r !== undefined) {
      if (r <= 0) throw new Error("Resistance must be greater than zero.");
      v = i * r;
      p = (i * i) * r;
      primaryFormula = 'V = I · R; P = I² · R';
      substitutedFormula = `V = (${i} A) · (${r} Ω) = ${formatEngineeringSI(v, 'V')}; P = (${i} A)² · (${r} Ω) = ${formatEngineeringSI(p, 'W')}`;
      steps.push({
        description: 'Calculate Voltage Drop across Resistor',
        formula: 'V = I · R',
        substitution: `V = ${formatEngineeringSI(i, 'A')} · ${formatEngineeringSI(r, 'Ω')}`,
        result: formatEngineeringSI(v, 'V')
      });
      steps.push({
        description: 'Calculate Power Dissipated by Joule Heating',
        formula: 'P = I² · R',
        substitution: `P = (${formatEngineeringSI(i, 'A')})² · ${formatEngineeringSI(r, 'Ω')}`,
        result: formatEngineeringSI(p, 'W')
      });
    } else if (v !== undefined && i !== undefined) {
      if (i === 0) throw new Error("Current cannot be zero when solving for resistance.");
      r = v / i;
      p = v * i;
      primaryFormula = 'R = V / I; P = V · I';
      substitutedFormula = `R = (${v} V) / (${i} A) = ${formatEngineeringSI(r, 'Ω')}; P = (${v} V) · (${i} A) = ${formatEngineeringSI(p, 'W')}`;
      steps.push({
        description: 'Calculate Resistance',
        formula: 'R = V / I',
        substitution: `R = ${v} V / ${i} A`,
        result: formatEngineeringSI(r, 'Ω')
      });
      steps.push({
        description: 'Calculate Power Dissipated',
        formula: 'P = V · I',
        substitution: `P = ${v} V · ${i} A`,
        result: formatEngineeringSI(p, 'W')
      });
    } else if (p !== undefined && v !== undefined) {
      if (p <= 0) throw new Error("Power must be greater than zero when solving Ohm's law from power."); // FA-032
      if (v === 0) throw new Error("Voltage cannot be zero when calculating resistance from power.");
      i = p / v;
      r = (v * v) / p;
      primaryFormula = 'I = P / V; R = V² / P';
      substitutedFormula = `I = (${p} W) / (${v} V) = ${formatEngineeringSI(i, 'A')}; R = (${v} V)² / (${p} W) = ${formatEngineeringSI(r, 'Ω')}`;
      steps.push({
        description: 'Calculate Current from Power & Voltage',
        formula: 'I = P / V',
        substitution: `I = ${p} W / ${v} V`,
        result: formatEngineeringSI(i, 'A')
      });
      steps.push({
        description: 'Calculate Equivalent Resistance',
        formula: 'R = V² / P',
        substitution: `R = (${v} V)² / ${p} W`,
        result: formatEngineeringSI(r, 'Ω')
      });
    } else if (p !== undefined && i !== undefined) {
      if (p <= 0) throw new Error("Power must be greater than zero when solving Ohm's law from power."); // FA-032
      if (i === 0) throw new Error("Current cannot be zero when calculating voltage from power.");
      v = p / i;
      r = p / (i * i);
      primaryFormula = 'V = P / I; R = P / I²';
      substitutedFormula = `V = (${p} W) / (${i} A) = ${formatEngineeringSI(v, 'V')}; R = (${p} W) / (${i} A)² = ${formatEngineeringSI(r, 'Ω')}`;
      steps.push({
        description: 'Calculate Voltage from Power & Current',
        formula: 'V = P / I',
        substitution: `V = ${p} W / ${i} A`,
        result: formatEngineeringSI(v, 'V')
      });
      steps.push({
        description: 'Calculate Equivalent Resistance',
        formula: 'R = P / I²',
        substitution: `R = ${p} W / (${i} A)²`,
        result: formatEngineeringSI(r, 'Ω')
      });
    } else if (p !== undefined && r !== undefined) {
      if (p <= 0) throw new Error("Power must be greater than zero when solving Ohm's law from power."); // FA-032
      if (r <= 0) throw new Error("Resistance must be greater than zero.");
      v = Math.sqrt(p * r);
      i = Math.sqrt(p / r);
      primaryFormula = 'V = √(P · R); I = √(P / R)';
      substitutedFormula = `V = √(${p} W · ${r} Ω) = ${formatEngineeringSI(v, 'V')}; I = √(${p} W / ${r} Ω) = ${formatEngineeringSI(i, 'A')}`;
      steps.push({
        description: 'Calculate Voltage from Power & Resistance',
        formula: 'V = √(P · R)',
        substitution: `V = √(${p} W · ${r} Ω)`,
        result: formatEngineeringSI(v, 'V')
      });
      steps.push({
        description: 'Calculate Current from Power & Resistance',
        formula: 'I = √(P / R)',
        substitution: `I = √(${p} W / ${r} Ω)`,
        result: formatEngineeringSI(i, 'A')
      });
    }

    // FA-032: final finite sweep — never return isValid:true with
    // NaN / ±∞ outputs (e.g. from any unguarded branch combination).
    if ([v, i, r, p].some((x) => x === undefined || !Number.isFinite(x))) {
      throw new Error("Calculation produced a non-finite result (NaN or infinity); check the input values.");
    }

    // C4-08 (D-CALC-008 / J-CALC-003): disclose over-specified,
    // inconsistent inputs instead of silently discarding them.
    if (knowns > 2) {
      const solvedValues: Record<string, number> = { voltage: v!, current: i!, resistance: r!, power: p! };
      const suppliedLabels: Record<string, string> = {
        voltage: 'Voltage (V)', current: 'Current (I)', resistance: 'Resistance (R)', power: 'Power (P)'
      };
      const suppliedUnits: Record<string, string> = { voltage: 'V', current: 'A', resistance: 'Ω', power: 'W' };
      for (const key of Object.keys(suppliedValues)) {
        const supplied = suppliedValues[key];
        if (supplied === undefined) continue;
        const solved = solvedValues[key];
        if (Math.abs(supplied - solved) > 1e-6 * Math.max(1, Math.abs(supplied), Math.abs(solved))) {
          warnings.push(`Inconsistent inputs: supplied ${suppliedLabels[key]} = ${formatEngineeringSI(supplied, suppliedUnits[key])} does not satisfy Ohm's law with the other inputs (computed ${suppliedLabels[key]} = ${formatEngineeringSI(solved, suppliedUnits[key])}). The supplied ${suppliedLabels[key]} was not used; results are computed from the remaining inputs.`);
        }
      }
    }

    // Safety checks
    if (p !== undefined && p > 0.25) {
      warnings.push(`Power dissipation (${formatEngineeringSI(p, 'W')}) exceeds standard 1/4W (250mW) through-hole resistor power rating. Use a 1/2W, 1W or power metal oxide resistor with adequate heatsinking/airflow.`);
    }

    if (v !== undefined && v > 50) {
      warnings.push(`Operating voltage (${formatEngineeringSI(v, 'V')}) exceeds 50V DC safety threshold (Touch voltage safety limit / SELV).`);
    }

    return {
      calculationId: `ohms_law_${Date.now()}`,
      title: "Ohm's Law & DC Power Analysis",
      category: 'OHMS_LAW',
      inputs: {
        ...(params.voltage !== undefined ? { 'Voltage (V)': formatEngineeringSI(v!, 'V') } : {}),
        ...(params.current !== undefined ? { 'Current (I)': formatEngineeringSI(i!, 'A') } : {}),
        ...(params.resistance !== undefined ? { 'Resistance (R)': formatEngineeringSI(r!, 'Ω') } : {}),
        ...(params.power !== undefined ? { 'Power (P)': formatEngineeringSI(p!, 'W') } : {})
      },
      outputs: {
        'Voltage (V)': formatEngineeringSI(v!, 'V'),
        'Current (I)': formatEngineeringSI(i!, 'A'),
        'Resistance (R)': formatEngineeringSI(r!, 'Ω'),
        'Power (P)': formatEngineeringSI(p!, 'W')
      },
      numericOutputs: {
        voltage: v!,
        current: i!,
        resistance: r!,
        power: p!
      },
      steps,
      primaryFormula,
      substitutedFormula,
      assumptions,
      warnings,
      isValid: true
    };
  } catch (err: any) {
    return {
      calculationId: `ohms_law_err_${Date.now()}`,
      title: "Ohm's Law & DC Power Analysis",
      category: 'OHMS_LAW',
      inputs: {},
      outputs: {},
      numericOutputs: {},
      steps: [],
      primaryFormula: 'V = I · R; P = V · I',
      substitutedFormula: 'N/A',
      assumptions,
      warnings,
      isValid: false,
      errorMessage: err?.message || String(err)
    };
  }
}

/**
 * 2. DETERMINISTIC VOLTAGE DIVIDER SOLVER
 * Calculates output voltage, loaded sag, Thevenin equivalent resistance, and power dissipation.
 */
export function solveVoltageDividerDeterministic(params: {
  vIn: number | string;
  r1: number | string;
  r2: number | string;
  rLoad?: number | string;
}): DeterministicCalculationResult {
  const steps: EngineeringCalculationStep[] = [];
  const warnings: string[] = [];
  const assumptions: string[] = [
    'Zero output impedance on input voltage source Vin.',
    'Purely resistive loads (no reactive component).',
    'Steady-state thermal equilibrium.'
  ];

  try {
    const vin = parseEngineeringValue(params.vIn, 'VOLTAGE').valueSI;
    const r1 = parseEngineeringValue(params.r1, 'RESISTANCE').valueSI;
    const r2 = parseEngineeringValue(params.r2, 'RESISTANCE').valueSI;
    const rLoad = params.rLoad !== undefined ? parseEngineeringValue(params.rLoad, 'RESISTANCE').valueSI : undefined;

    if (r1 <= 0 || r2 <= 0) {
      throw new Error("Resistors R1 and R2 must be positive non-zero values.");
    }

    // Unloaded calculations
    const voutUnloaded = vin * (r2 / (r1 + r2));
    const rTh = (r1 * r2) / (r1 + r2); // Thevenin resistance
    const iQuiescent = vin / (r1 + r2);
    const pR1Unloaded = (iQuiescent * iQuiescent) * r1;
    const pR2Unloaded = (iQuiescent * iQuiescent) * r2;

    steps.push({
      description: 'Calculate Unloaded Thevenin Equivalent Voltage',
      formula: 'V_th = V_in · [ R2 / (R1 + R2) ]',
      substitution: `V_th = ${vin} V · [ ${r2} Ω / (${r1} Ω + ${r2} Ω) ]`,
      result: formatEngineeringSI(voutUnloaded, 'V')
    });

    steps.push({
      description: 'Calculate Thevenin Equivalent Output Impedance (R_th = R1 || R2)',
      formula: 'R_th = (R1 · R2) / (R1 + R2)',
      substitution: `R_th = (${r1} Ω · ${r2} Ω) / (${r1} Ω + ${r2} Ω)`,
      result: formatEngineeringSI(rTh, 'Ω')
    });

    let voutActual = voutUnloaded;
    let r2Effective = r2;
    let iLoad = 0;
    let pLoad = 0;
    let loadedSagPercent = 0;

    if (rLoad !== undefined) {
      if (rLoad <= 0) throw new Error("Load resistance must be greater than zero.");
      // R2 in parallel with RLoad
      r2Effective = (r2 * rLoad) / (r2 + rLoad);
      voutActual = vin * (r2Effective / (r1 + r2Effective));
      iLoad = voutActual / rLoad;
      pLoad = voutActual * iLoad;
      // FA-034: guard Vin = 0 (voutUnloaded = 0) — sag is 0, not NaN.
      loadedSagPercent = voutUnloaded !== 0 ? ((voutUnloaded - voutActual) / voutUnloaded) * 100 : 0;

      steps.push({
        description: 'Calculate Effective Lower Arm Resistance (R2 || R_load)',
        formula: 'R_eff = (R2 · R_load) / (R2 + R_load)',
        substitution: `R_eff = (${r2} Ω · ${rLoad} Ω) / (${r2} Ω + ${rLoad} Ω)`,
        result: formatEngineeringSI(r2Effective, 'Ω')
      });

      steps.push({
        description: 'Calculate Loaded Output Voltage',
        formula: 'V_out = V_in · [ R_eff / (R1 + R_eff) ]',
        substitution: `V_out = ${vin} V · [ ${formatEngineeringSI(r2Effective, 'Ω')} / (${formatEngineeringSI(r1, 'Ω')} + ${formatEngineeringSI(r2Effective, 'Ω')}) ]`,
        result: formatEngineeringSI(voutActual, 'V')
      });

      if (loadedSagPercent > 5) {
        warnings.push(`Voltage divider experiences significant loading sag of ${loadedSagPercent.toFixed(1)}% due to finite load resistance (${formatEngineeringSI(rLoad, 'Ω')} vs Thevenin Rth ${formatEngineeringSI(rTh, 'Ω')}). Consider buffering with an op-amp voltage follower.`);
      }
    }

    const pR1 = ((vin - voutActual) * (vin - voutActual)) / r1;
    const pR2 = (voutActual * voutActual) / r2;

    if (pR1 > 0.25) warnings.push(`R1 power dissipation (${formatEngineeringSI(pR1, 'W')}) exceeds standard 0.25W rating.`);
    if (pR2 > 0.25) warnings.push(`R2 power dissipation (${formatEngineeringSI(pR2, 'W')}) exceeds standard 0.25W rating.`);

    return {
      calculationId: `v_div_${Date.now()}`,
      title: 'Voltage Divider & Loading Analysis',
      category: 'DIVIDER',
      inputs: {
        'Input Voltage (Vin)': formatEngineeringSI(vin, 'V'),
        'Upper Resistor (R1)': formatEngineeringSI(r1, 'Ω'),
        'Lower Resistor (R2)': formatEngineeringSI(r2, 'Ω'),
        ...(rLoad !== undefined ? { 'Load Resistor (R_load)': formatEngineeringSI(rLoad, 'Ω') } : {})
      },
      outputs: {
        'Unloaded Vout': formatEngineeringSI(voutUnloaded, 'V'),
        'Loaded Vout': formatEngineeringSI(voutActual, 'V'),
        'Thevenin Resistance (Rth)': formatEngineeringSI(rTh, 'Ω'),
        'Loading Sag': `${loadedSagPercent.toFixed(2)} %`,
        'R1 Power Dissipation': formatEngineeringSI(pR1, 'W'),
        'R2 Power Dissipation': formatEngineeringSI(pR2, 'W')
      },
      numericOutputs: {
        voutUnloaded,
        voutActual,
        rTh,
        loadedSagPercent,
        pR1,
        pR2,
        iLoad,
        pLoad
      },
      steps,
      primaryFormula: 'V_out = V_in · [ (R2 || R_load) / (R1 + (R2 || R_load)) ]',
      substitutedFormula: `V_out = ${vin} V · [ ${formatEngineeringSI(r2Effective, 'Ω')} / (${formatEngineeringSI(r1, 'Ω')} + ${formatEngineeringSI(r2Effective, 'Ω')}) ] = ${formatEngineeringSI(voutActual, 'V')}`,
      assumptions,
      warnings,
      isValid: true
    };
  } catch (err: any) {
    return {
      calculationId: `v_div_err_${Date.now()}`,
      title: 'Voltage Divider & Loading Analysis',
      category: 'DIVIDER',
      inputs: {},
      outputs: {},
      numericOutputs: {},
      steps: [],
      primaryFormula: 'V_out = V_in · [ R2 / (R1 + R2) ]',
      substitutedFormula: 'N/A',
      assumptions,
      warnings,
      isValid: false,
      errorMessage: err?.message || String(err)
    };
  }
}

/**
 * 3. DETERMINISTIC RESISTOR NETWORK REDUCTIONS
 * Solves series and parallel resistor network reductions.
 * (FA-065: no delta-wye transformation exists in this engine — the
 * topology parameter accepts only 'SERIES' | 'PARALLEL'.)
 */
export function solveEquivalentResistanceDeterministic(
  resistors: (number | string)[],
  topology: 'SERIES' | 'PARALLEL'
): DeterministicCalculationResult {
  const steps: EngineeringCalculationStep[] = [];
  const warnings: string[] = [];
  const assumptions: string[] = [
    'Purely resistive components with identical temperature distribution.',
    'Parasitic series inductance and parallel capacitance neglected.'
  ];

  try {
    if (resistors.length < 2) {
      throw new Error("At least two resistor values are required for network reduction.");
    }

    const rValues = resistors.map((r, idx) => {
      const parsed = parseEngineeringValue(r, 'RESISTANCE').valueSI;
      if (parsed <= 0) throw new Error(`Resistor ${idx + 1} must have a positive non-zero resistance.`);
      return parsed;
    });

    let rEq = 0;
    let formula = '';
    let sub = '';

    if (topology === 'SERIES') {
      rEq = rValues.reduce((sum, val) => sum + val, 0);
      formula = 'R_eq = R_1 + R_2 + ... + R_n';
      sub = `R_eq = ${rValues.map(v => formatEngineeringSI(v, 'Ω')).join(' + ')}`;
      steps.push({
        description: 'Sum Series Resistances',
        formula,
        substitution: sub,
        result: formatEngineeringSI(rEq, 'Ω')
      });
    } else {
      // Parallel: 1 / R_eq = sum(1 / R_i)
      const sumConductance = rValues.reduce((sum, val) => sum + (1 / val), 0);
      rEq = 1 / sumConductance;
      formula = '1 / R_eq = (1 / R_1) + (1 / R_2) + ... + (1 / R_n)';
      sub = `1 / R_eq = ${rValues.map(v => `(1 / ${formatEngineeringSI(v, 'Ω')})`).join(' + ')}`;
      steps.push({
        description: 'Calculate Parallel Equivalent Resistance',
        formula,
        substitution: sub,
        result: formatEngineeringSI(rEq, 'Ω')
      });
    }

    const standardE24 = findNearestStandardResistor(rEq, 'E24');

    return {
      calculationId: `req_${Date.now()}`,
      title: `${topology === 'SERIES' ? 'Series' : 'Parallel'} Equivalent Resistance`,
      category: 'EQUIVALENCE',
      inputs: rValues.reduce((acc, v, idx) => ({ ...acc, [`R${idx + 1}`]: formatEngineeringSI(v, 'Ω') }), {}),
      outputs: {
        'Equivalent Resistance (Req)': formatEngineeringSI(rEq, 'Ω'),
        'Nearest E24 Standard Value': `${formatEngineeringSI(standardE24.standardValue, 'Ω')} (${standardE24.errorPercent >= 0 ? '+' : ''}${standardE24.errorPercent.toFixed(2)}% err)`
      },
      numericOutputs: {
        rEquivalent: rEq,
        nearestStandardE24: standardE24.standardValue,
        errorPercent: standardE24.errorPercent
      },
      steps,
      primaryFormula: formula,
      substitutedFormula: `${sub} = ${formatEngineeringSI(rEq, 'Ω')}`,
      assumptions,
      warnings,
      isValid: true
    };
  } catch (err: any) {
    return {
      calculationId: `req_err_${Date.now()}`,
      title: 'Equivalent Resistance Reduction',
      category: 'EQUIVALENCE',
      inputs: {},
      outputs: {},
      numericOutputs: {},
      steps: [],
      primaryFormula: 'R_eq',
      substitutedFormula: 'N/A',
      assumptions,
      warnings,
      isValid: false,
      errorMessage: err?.message || String(err)
    };
  }
}

/**
 * 4. DETERMINISTIC LED CURRENT LIMITING RESISTOR SOLVER
 * Calculates R = (V_supply - V_f) / I_f, power rating, and snaps to standard E24/E12 resistor.
 */
export function solveLEDBallastResistorDeterministic(params: {
  vSupply: number | string;
  vForward: number | string;
  iForward: number | string;
}): DeterministicCalculationResult {
  const steps: EngineeringCalculationStep[] = [];
  const warnings: string[] = [];
  const assumptions: string[] = [
    'Constant diode forward voltage drop model (Piecewise linear model with zero dynamic resistance).',
    'Input supply has negligible internal series impedance.',
    'Continuous DC forward current.'
  ];

  try {
    const vSupply = parseEngineeringValue(params.vSupply, 'VOLTAGE').valueSI;
    const vForward = parseEngineeringValue(params.vForward, 'VOLTAGE').valueSI;
    const iForward = parseEngineeringValue(params.iForward, 'CURRENT').valueSI;

    if (vSupply <= vForward) {
      throw new Error(`Supply voltage (${vSupply} V) must be strictly greater than LED forward voltage Vf (${vForward} V) to forward-bias the junction.`);
    }
    if (iForward <= 0) {
      throw new Error("Target forward current must be greater than zero.");
    }

    const vResistor = vSupply - vForward;
    const rExact = vResistor / iForward;
    const pResistor = vResistor * iForward;

    steps.push({
      description: 'Calculate Voltage Dropped across Current Limiting Resistor',
      formula: 'V_R = V_supply - V_f',
      substitution: `V_R = ${vSupply} V - ${vForward} V`,
      result: formatEngineeringSI(vResistor, 'V')
    });

    steps.push({
      description: 'Calculate Theoretical Limiting Resistance',
      formula: 'R_exact = V_R / I_f',
      substitution: `R_exact = ${formatEngineeringSI(vResistor, 'V')} / ${formatEngineeringSI(iForward, 'A')}`,
      result: formatEngineeringSI(rExact, 'Ω')
    });

    // Find nearest E12 and E24 standard values
    const e24 = findNearestStandardResistor(rExact, 'E24');
    const iActual = vResistor / e24.standardValue;
    const pActual = vResistor * iActual;

    steps.push({
      description: 'Select Nearest E24 Standard Commercial Resistor',
      formula: 'R_E24',
      substitution: `Closest E24 value to ${formatEngineeringSI(rExact, 'Ω')}`,
      result: formatEngineeringSI(e24.standardValue, 'Ω')
    });

    steps.push({
      description: 'Calculate Actual Operating Current and Resistor Dissipation',
      formula: 'I_actual = V_R / R_E24; P_R = V_R · I_actual',
      substitution: `I_actual = ${formatEngineeringSI(vResistor, 'V')} / ${formatEngineeringSI(e24.standardValue, 'Ω')}; P_R = ${formatEngineeringSI(vResistor, 'V')} · ${formatEngineeringSI(iActual, 'A')}`,
      result: `I = ${formatEngineeringSI(iActual, 'A')}, P = ${formatEngineeringSI(pActual, 'W')}`
    });

    // C4-08 (D-CALC-017): round-up guidance for current-limiting
    // duty. When the selected standard value sits BELOW the exact
    // resistance, the LED runs ABOVE its target current — say so
    // and name the next E24 value up.
    if (e24.standardValue < rExact) {
      const decadeMultiplier = Math.pow(10, Math.floor(Math.log10(rExact)));
      const normalizedExact = rExact / decadeMultiplier;
      const upNormalized = [...E24_VALUES, 10].find(val => val > normalizedExact * (1 + 1e-12)) ?? 10;
      const nextUp = upNormalized * decadeMultiplier;
      warnings.push(`Current-limiting guidance: the nearest E24 value (${formatEngineeringSI(e24.standardValue, 'Ω')}) is below the exact resistance (${formatEngineeringSI(rExact, 'Ω')}), so the actual LED current (${formatEngineeringSI(iActual, 'A')}) exceeds the target (${formatEngineeringSI(iForward, 'A')}). For current-limiting duty, round UP to the next E24 value (${formatEngineeringSI(nextUp, 'Ω')}) to keep the current at or below target.`);
    }

    // Recommended package rating: at least 2x actual power dissipation for reliability
    let recommendedWattage = '1/8 W (0.125 W)';
    if (pActual > 0.06) recommendedWattage = '1/4 W (0.25 W)';
    if (pActual > 0.125) recommendedWattage = '1/2 W (0.50 W)';
    if (pActual > 0.25) recommendedWattage = '1 W';
    if (pActual > 0.5) recommendedWattage = '2 W or greater';

    if (pActual > 0.25) {
      warnings.push(`Resistor dissipation (${formatEngineeringSI(pActual, 'W')}) requires a power resistor (${recommendedWattage}) to avoid thermal degradation.`);
    }

    return {
      calculationId: `led_ballast_${Date.now()}`,
      title: 'LED Ballast Resistor Calculation',
      category: 'LED_BALLAST',
      inputs: {
        'Supply Voltage (Vcc)': formatEngineeringSI(vSupply, 'V'),
        'LED Forward Voltage (Vf)': formatEngineeringSI(vForward, 'V'),
        'Target Forward Current (If)': formatEngineeringSI(iForward, 'A')
      },
      outputs: {
        'Calculated Exact Resistance': formatEngineeringSI(rExact, 'Ω'),
        'Standard E24 Resistor': formatEngineeringSI(e24.standardValue, 'Ω'),
        'Actual Resulting Current': formatEngineeringSI(iActual, 'A'),
        'Resistor Power Dissipation': formatEngineeringSI(pActual, 'W'),
        'Recommended Resistor Rating': recommendedWattage
      },
      numericOutputs: {
        rExact,
        rStandardE24: e24.standardValue,
        iActual,
        pActual
      },
      steps,
      primaryFormula: 'R = (V_supply - V_f) / I_f; P = (V_supply - V_f) · I_f',
      substitutedFormula: `R = (${vSupply} V - ${vForward} V) / ${formatEngineeringSI(iForward, 'A')} = ${formatEngineeringSI(rExact, 'Ω')}`,
      assumptions,
      warnings,
      isValid: true
    };
  } catch (err: any) {
    return {
      calculationId: `led_ballast_err_${Date.now()}`,
      title: 'LED Ballast Resistor Calculation',
      category: 'LED_BALLAST',
      inputs: {},
      outputs: {},
      numericOutputs: {},
      steps: [],
      primaryFormula: 'R = (V_supply - V_f) / I_f',
      substitutedFormula: 'N/A',
      assumptions,
      warnings,
      isValid: false,
      errorMessage: err?.message || String(err)
    };
  }
}

/**
 * 5. DETERMINISTIC RC / RL TIME CONSTANT & CUTOFF SOLVER
 */
export function solveTimeConstantDeterministic(params: {
  type: 'RC' | 'RL';
  r: number | string;
  cOrL: number | string;
}): DeterministicCalculationResult {
  const steps: EngineeringCalculationStep[] = [];
  const warnings: string[] = [];
  const assumptions: string[] = [
    'Ideal lumped elements without parasitic series resistance (ESR) or winding capacitance.',
    'Linear first-order differential system.'
  ];

  try {
    const r = parseEngineeringValue(params.r, 'RESISTANCE').valueSI;
    if (r <= 0) throw new Error("Resistance must be positive and non-zero.");

    let tau = 0;
    let fc = 0;
    let primaryFormula = '';
    let substitutedFormula = '';

    if (params.type === 'RC') {
      const c = parseEngineeringValue(params.cOrL, 'CAPACITANCE').valueSI;
      if (c <= 0) throw new Error("Capacitance must be positive and non-zero.");
      tau = r * c;
      fc = 1 / (2 * Math.PI * tau);
      primaryFormula = 'τ = R · C; f_c = 1 / (2π · R · C)';
      substitutedFormula = `τ = (${formatEngineeringSI(r, 'Ω')}) · (${formatEngineeringSI(c, 'F')}) = ${formatEngineeringSI(tau, 's')}; f_c = 1 / (2π · ${formatEngineeringSI(tau, 's')}) = ${formatEngineeringSI(fc, 'Hz')}`;

      steps.push({
        description: 'Calculate RC Time Constant (τ)',
        formula: 'τ = R · C',
        substitution: `τ = ${formatEngineeringSI(r, 'Ω')} · ${formatEngineeringSI(c, 'F')}`,
        result: formatEngineeringSI(tau, 's')
      });
      steps.push({
        description: 'Calculate -3dB Cutoff Frequency (fc)',
        formula: 'f_c = 1 / (2π · τ)',
        substitution: `f_c = 1 / (2 · π · ${formatEngineeringSI(tau, 's')})`,
        result: formatEngineeringSI(fc, 'Hz')
      });
    } else {
      const l = parseEngineeringValue(params.cOrL, 'INDUCTANCE').valueSI;
      if (l <= 0) throw new Error("Inductance must be positive and non-zero.");
      tau = l / r;
      fc = r / (2 * Math.PI * l);
      primaryFormula = 'τ = L / R; f_c = R / (2π · L)';
      substitutedFormula = `τ = (${formatEngineeringSI(l, 'H')}) / (${formatEngineeringSI(r, 'Ω')}) = ${formatEngineeringSI(tau, 's')}; f_c = (${formatEngineeringSI(r, 'Ω')}) / (2π · ${formatEngineeringSI(l, 'H')}) = ${formatEngineeringSI(fc, 'Hz')}`;

      steps.push({
        description: 'Calculate RL Time Constant (τ)',
        formula: 'τ = L / R',
        substitution: `τ = ${formatEngineeringSI(l, 'H')} / ${formatEngineeringSI(r, 'Ω')}`,
        result: formatEngineeringSI(tau, 's')
      });
      steps.push({
        description: 'Calculate -3dB Cutoff Frequency (fc)',
        formula: 'f_c = R / (2π · L)',
        substitution: `f_c = ${formatEngineeringSI(r, 'Ω')} / (2 · π · ${formatEngineeringSI(l, 'H')})`,
        result: formatEngineeringSI(fc, 'Hz')
      });
    }

    const t1tau = tau;
    const t5tau = 5 * tau; // 99.3% settled

    return {
      calculationId: `time_const_${Date.now()}`,
      title: `${params.type} Time Constant & Bandwidth Analysis`,
      category: 'TIME_CONSTANT',
      inputs: {
        'Resistance (R)': formatEngineeringSI(r, 'Ω'),
        ...(params.type === 'RC' ? { 'Capacitance (C)': formatEngineeringSI(parseEngineeringValue(params.cOrL, 'CAPACITANCE').valueSI, 'F') } : { 'Inductance (L)': formatEngineeringSI(parseEngineeringValue(params.cOrL, 'INDUCTANCE').valueSI, 'H') })
      },
      outputs: {
        'Time Constant (τ)': formatEngineeringSI(tau, 's'),
        '-3dB Cutoff Frequency (fc)': formatEngineeringSI(fc, 'Hz'),
        '63.2% Rise/Fall Time (1τ)': formatEngineeringSI(t1tau, 's'),
        '99.3% Settling Time (5τ)': formatEngineeringSI(t5tau, 's')
      },
      numericOutputs: {
        tau,
        fc,
        t1tau,
        t5tau
      },
      steps,
      primaryFormula,
      substitutedFormula,
      assumptions,
      warnings,
      isValid: true
    };
  } catch (err: any) {
    return {
      calculationId: `time_const_err_${Date.now()}`,
      title: `${params.type} Time Constant Analysis`,
      category: 'TIME_CONSTANT',
      inputs: {},
      outputs: {},
      numericOutputs: {},
      steps: [],
      primaryFormula: 'τ',
      substitutedFormula: 'N/A',
      assumptions,
      warnings,
      isValid: false,
      errorMessage: err?.message || String(err)
    };
  }
}

/**
 * 6. DETERMINISTIC DECIBEL CALCULATOR
 * Handles Voltage dB (20 log10), Power dB (10 log10), dBm (ref 1mW), dBV (ref 1V).
 */
export function solveDecibelsDeterministic(params: {
  mode: 'VOLTAGE_RATIO' | 'POWER_RATIO' | 'DBM_TO_WATTS' | 'WATTS_TO_DBM';
  val1: number | string;
  val2?: number | string;
}): DeterministicCalculationResult {
  const steps: EngineeringCalculationStep[] = [];
  const warnings: string[] = [];
  const assumptions: string[] = ['Linear impedance matching unless otherwise specified.'];

  try {
    let resultFormatted = '';
    let numResult = 0;
    let primaryFormula = '';
    let substitutedFormula = '';

    if (params.mode === 'VOLTAGE_RATIO') {
      const v1 = parseEngineeringValue(params.val1, 'VOLTAGE').valueSI;
      const v2 = params.val2 !== undefined ? parseEngineeringValue(params.val2, 'VOLTAGE').valueSI : 1.0;
      if (v2 <= 0 || v1 <= 0) throw new Error("Voltages must be positive non-zero values for decibel log calculation.");
      numResult = 20 * Math.log10(v1 / v2);
      primaryFormula = 'dB = 20 · log₁₀(V_out / V_in)';
      substitutedFormula = `dB = 20 · log₁₀(${v1} V / ${v2} V) = ${numResult.toFixed(3)} dB`;
      steps.push({
        description: 'Calculate Voltage Gain in Decibels',
        formula: primaryFormula,
        substitution: `20 · log10(${v1} / ${v2})`,
        result: `${numResult.toFixed(3)} dB`
      });
      resultFormatted = `${numResult.toFixed(3)} dB`;
    } else if (params.mode === 'POWER_RATIO') {
      const p1 = parseEngineeringValue(params.val1, 'POWER').valueSI;
      const p2 = params.val2 !== undefined ? parseEngineeringValue(params.val2, 'POWER').valueSI : 1.0;
      if (p2 <= 0 || p1 <= 0) throw new Error("Powers must be positive non-zero values for decibel log calculation.");
      numResult = 10 * Math.log10(p1 / p2);
      primaryFormula = 'dB = 10 · log₁₀(P_out / P_in)';
      substitutedFormula = `dB = 10 · log₁₀(${p1} W / ${p2} W) = ${numResult.toFixed(3)} dB`;
      steps.push({
        description: 'Calculate Power Gain in Decibels',
        formula: primaryFormula,
        substitution: `10 · log10(${p1} / ${p2})`,
        result: `${numResult.toFixed(3)} dB`
      });
      resultFormatted = `${numResult.toFixed(3)} dB`;
    } else if (params.mode === 'WATTS_TO_DBM') {
      const p = parseEngineeringValue(params.val1, 'POWER').valueSI;
      if (p <= 0) throw new Error("Power must be positive non-zero for dBm conversion.");
      const pMilliwatts = p * 1000;
      numResult = 10 * Math.log10(pMilliwatts);
      primaryFormula = 'dBm = 10 · log₁₀(P / 1mW)';
      substitutedFormula = `dBm = 10 · log₁₀(${pMilliwatts} mW / 1 mW) = ${numResult.toFixed(2)} dBm`;
      steps.push({
        description: 'Convert Watts to dBm (referenced to 1 mW)',
        formula: primaryFormula,
        substitution: `10 · log10(${pMilliwatts} mW)`,
        result: `${numResult.toFixed(2)} dBm`
      });
      resultFormatted = `${numResult.toFixed(2)} dBm`;
    } else if (params.mode === 'DBM_TO_WATTS') {
      const dbm = typeof params.val1 === 'number' ? params.val1 : parseFloat(String(params.val1));
      if (isNaN(dbm)) throw new Error("Invalid dBm numeric value.");
      const pMilliwatts = Math.pow(10, dbm / 10);
      numResult = pMilliwatts / 1000;
      primaryFormula = 'P = 1mW · 10^(dBm / 10)';
      substitutedFormula = `P = 1 mW · 10^(${dbm} / 10) = ${formatEngineeringSI(numResult, 'W')}`;
      steps.push({
        description: 'Convert dBm to Power (Watts)',
        formula: primaryFormula,
        substitution: `1 mW · 10^(${dbm} / 10)`,
        result: formatEngineeringSI(numResult, 'W')
      });
      resultFormatted = formatEngineeringSI(numResult, 'W');
    }

    return {
      calculationId: `decibels_${Date.now()}`,
      title: 'Decibel & Logarithmic Power Calculation',
      category: 'DECIBELS',
      inputs: {
        'Input 1': String(params.val1),
        ...(params.val2 !== undefined ? { 'Input 2 (Reference)': String(params.val2) } : {})
      },
      outputs: {
        'Result': resultFormatted
      },
      numericOutputs: {
        result: numResult
      },
      steps,
      primaryFormula,
      substitutedFormula,
      assumptions,
      warnings,
      isValid: true
    };
  } catch (err: any) {
    return {
      calculationId: `decibels_err_${Date.now()}`,
      title: 'Decibel Calculation',
      category: 'DECIBELS',
      inputs: {},
      outputs: {},
      numericOutputs: {},
      steps: [],
      primaryFormula: 'dB',
      substitutedFormula: 'N/A',
      assumptions,
      warnings,
      isValid: false,
      errorMessage: err?.message || String(err)
    };
  }
}

/**
 * 7. DETERMINISTIC EXPRESSION PARSER & EVALUATOR
 * Evaluates basic mathematical and electrical expressions with unit preservation.
 * E.g., "(12V - 2V) / 20mA" -> 500 Ω
 *       "5V * 100mA" -> 500 mW
 *
 * D-CALC-003 (C2-21): the evaluator is dimension-aware. Addition and
 * subtraction require matching dimensions and are REJECTED across
 * differing dimensions (previously '12V + 20mA' silently returned
 * "12.02 V"). Multiplication and division produce derived dimensions
 * (V·A → W, V/A → Ω, V/Ω → A, P/V → A, P/A → V, I·Ω → V, …; a
 * dimension divided by itself yields a dimensionless ratio), and any
 * other ×/÷ combination fails with an explicit unsupported-operation
 * error instead of a bare, unit-less number.
 */
type ExprDimension = UnitDimension | 'DIMENSIONLESS';

const EXPR_DIMENSION_BASE_UNIT: Record<ExprDimension, string> = {
  VOLTAGE: 'V', CURRENT: 'A', RESISTANCE: 'Ω', IMPEDANCE: 'Ω', POWER: 'W',
  CAPACITANCE: 'F', INDUCTANCE: 'H', FREQUENCY: 'Hz', TIME: 's',
  CHARGE: 'C', ENERGY: 'J', CONDUCTANCE: 'S', TEMPERATURE: '°C',
  RATIO: '', ANGLE: 'deg', DECIBEL: 'dB', DIMENSIONLESS: ''
};

function exprDimensionOf(q: { dimension?: UnitDimension }): ExprDimension {
  return q.dimension ?? 'DIMENSIONLESS';
}

function multiplyExprDimensions(a: ExprDimension, b: ExprDimension): { dimension: ExprDimension; unit: string } | null {
  if (a === 'DIMENSIONLESS') return { dimension: b, unit: EXPR_DIMENSION_BASE_UNIT[b] };
  if (b === 'DIMENSIONLESS') return { dimension: a, unit: EXPR_DIMENSION_BASE_UNIT[a] };
  const pair = [a, b].sort().join('|');
  if (pair === 'CURRENT|VOLTAGE') return { dimension: 'POWER', unit: 'W' };
  if (pair === 'CURRENT|RESISTANCE' || pair === 'CURRENT|IMPEDANCE') return { dimension: 'VOLTAGE', unit: 'V' };
  if (pair === 'CAPACITANCE|VOLTAGE') return { dimension: 'CHARGE', unit: 'C' };
  if (pair === 'CURRENT|TIME') return { dimension: 'CHARGE', unit: 'C' };
  return null;
}

function divideExprDimensions(a: ExprDimension, b: ExprDimension): { dimension: ExprDimension; unit: string } | null {
  if (b === 'DIMENSIONLESS') return { dimension: a, unit: EXPR_DIMENSION_BASE_UNIT[a] };
  if (a === b) return { dimension: 'RATIO', unit: '' };
  if (a === 'DIMENSIONLESS' && b === 'TIME') return { dimension: 'FREQUENCY', unit: 'Hz' };
  if (a === 'VOLTAGE' && b === 'CURRENT') return { dimension: 'RESISTANCE', unit: 'Ω' };
  if (a === 'VOLTAGE' && (b === 'RESISTANCE' || b === 'IMPEDANCE')) return { dimension: 'CURRENT', unit: 'A' };
  if (a === 'POWER' && b === 'VOLTAGE') return { dimension: 'CURRENT', unit: 'A' };
  if (a === 'POWER' && b === 'CURRENT') return { dimension: 'VOLTAGE', unit: 'V' };
  if (a === 'CURRENT' && b === 'VOLTAGE') return { dimension: 'CONDUCTANCE', unit: 'S' };
  if (a === 'ENERGY' && b === 'POWER') return { dimension: 'TIME', unit: 's' };
  if (a === 'ENERGY' && b === 'CHARGE') return { dimension: 'VOLTAGE', unit: 'V' };
  if (a === 'CHARGE' && b === 'CURRENT') return { dimension: 'TIME', unit: 's' };
  return null;
}
export function evaluateEngineeringExpressionDeterministic(expression: string): DeterministicCalculationResult {
  const steps: EngineeringCalculationStep[] = [];
  const warnings: string[] = [];
  const assumptions: string[] = ['Left-to-right standard algebraic operator precedence.'];

  try {
    const raw = expression.trim();
    if (!raw) throw new Error("Expression is empty.");
    // Accept the spaced spellings of the documented formats as well
    // ("12 V + 20 mA" as well as "12V + 20mA"): collapse the space
    // between a digit and its unit before pattern matching, so both
    // spellings reach the same dimension checks below.
    const normalized = raw.replace(/(\d)\s+([a-zA-ZµΩ])/g, '$1$2');

    // Simple division rule: Voltage / Resistance -> Current; Voltage / Current -> Resistance; Voltage * Current -> Power
    // Matches expressions like: (12 - 2) / 20mA or 12V / 4.7k
    const ohmsMatch = normalized.match(/^\(?\s*([\d\.]+(?:[kKmMuUµnNpP]?[vV])?)\s*([\+\-\*\/])\s*([\d\.]+(?:[kKmMuUµnNpP]?[vV])?)\s*\)?\s*([\*\/])\s*([\d\.]+(?:[kKmMuUµnNpP]?[aA]|(?:[kKmMuUµnNpP]?[ΩrRoOhHmMeE]+))?)$/);

    if (ohmsMatch) {
      const q1 = parseEngineeringValue(ohmsMatch[1]);
      const op1 = ohmsMatch[2];
      const q2 = parseEngineeringValue(ohmsMatch[3]);
      const op2 = ohmsMatch[4];
      const q3 = parseEngineeringValue(ohmsMatch[5]);
      const val1 = q1.valueSI;
      const val2 = q2.valueSI;

      // D-CALC-003: the sub-expression is dimension-checked exactly
      // like the binary path below — +/− require matching dimensions,
      // ×/÷ must yield a supported derived dimension.
      let numerator = 0;
      let numeratorDim: ExprDimension = 'DIMENSIONLESS';
      if (op1 === '+' || op1 === '-') {
        const d1 = exprDimensionOf(q1);
        const d2 = exprDimensionOf(q2);
        if (d1 !== d2) {
          throw new Error(`Dimension mismatch: cannot ${op1 === '+' ? 'add' : 'subtract'} ${d1} and ${d2}. Addition and subtraction require quantities with the same dimension.`);
        }
        numerator = op1 === '+' ? val1 + val2 : val1 - val2;
        numeratorDim = d1;
      } else if (op1 === '*') {
        const m = multiplyExprDimensions(exprDimensionOf(q1), exprDimensionOf(q2));
        if (!m) throw new Error(`Unsupported operation: multiplying ${exprDimensionOf(q1)} by ${exprDimensionOf(q2)} does not produce a supported derived dimension.`);
        numerator = val1 * val2;
        numeratorDim = m.dimension;
      } else if (op1 === '/') {
        if (val2 === 0) throw new Error("Division by zero in expression."); // FA-033
        const d = divideExprDimensions(exprDimensionOf(q1), exprDimensionOf(q2));
        if (!d) throw new Error(`Unsupported operation: dividing ${exprDimensionOf(q1)} by ${exprDimensionOf(q2)} does not produce a supported derived dimension.`);
        numerator = val1 / val2;
        numeratorDim = d.dimension;
      }

      let resultSI = 0;
      let resultUnit = '';
      if (op2 === '/') {
        // FA-033: the parenthesised path previously lacked the
        // division-by-zero guard the binary path below has.
        if (q3.valueSI === 0) throw new Error("Division by zero in expression.");
        const d = divideExprDimensions(numeratorDim, exprDimensionOf(q3));
        if (!d) throw new Error(`Unsupported operation: dividing ${numeratorDim} by ${exprDimensionOf(q3)} does not produce a supported derived dimension.`);
        resultSI = numerator / q3.valueSI;
        resultUnit = d.unit;
      } else if (op2 === '*') {
        const m = multiplyExprDimensions(numeratorDim, exprDimensionOf(q3));
        if (!m) throw new Error(`Unsupported operation: multiplying ${numeratorDim} by ${exprDimensionOf(q3)} does not produce a supported derived dimension.`);
        resultSI = numerator * q3.valueSI;
        resultUnit = m.unit;
      }

      if (!Number.isFinite(resultSI)) throw new Error("Expression produced a non-finite result."); // FA-033
      const formattedRes = resultUnit ? formatEngineeringSI(resultSI, resultUnit as any) : String(resultSI);

      steps.push({
        description: 'Evaluate Sub-expression in Parentheses',
        formula: `(${val1} ${op1} ${val2})`,
        substitution: `${val1} ${op1} ${val2}`,
        result: String(numerator)
      });
      steps.push({
        description: 'Evaluate Final Operation',
        formula: `${numerator} ${op2} ${q3.valueSI}`,
        substitution: `${numerator} ${op2} ${q3.valueSI}`,
        result: formattedRes
      });

      return {
        calculationId: `expr_${Date.now()}`,
        title: 'Engineering Expression Evaluation',
        category: 'EXPRESSION',
        inputs: { 'Expression': expression },
        outputs: { 'Result': formattedRes },
        numericOutputs: { result: resultSI },
        steps,
        primaryFormula: expression,
        substitutedFormula: `${expression} = ${formattedRes}`,
        assumptions,
        warnings,
        isValid: true
      };
    }

    // Direct binary expression: e.g. "12V / 1k" or "5V * 20mA"
    const binaryMatch = normalized.match(/^([\d\.]+(?:[kKmMuUµnNpP]?[a-zA-ZΩ]*)?)\s*([\+\-\*\/])\s*([\d\.]+(?:[kKmMuUµnNpP]?[a-zA-ZΩ]*)?)$/);
    if (binaryMatch) {
      const q1 = parseEngineeringValue(binaryMatch[1]);
      const op = binaryMatch[2];
      const q2 = parseEngineeringValue(binaryMatch[3]);
      const d1 = exprDimensionOf(q1);
      const d2 = exprDimensionOf(q2);

      let resVal = 0;
      let outUnit = '';

      if (op === '+' || op === '-') {
        // D-CALC-003: +/− across differing dimensions is dimensionally
        // meaningless and is rejected with a clear error (previously
        // '12V + 20mA' returned "12.02 V"). Matching dimensions add in
        // SI and are reported in the dimension's base unit, so mixed
        // prefixes (12V + 500mV) stay correct.
        if (d1 !== d2) {
          throw new Error(`Dimension mismatch: cannot ${op === '+' ? 'add' : 'subtract'} ${d1} and ${d2}. Addition and subtraction require quantities with the same dimension (e.g. V + V, A + A).`);
        }
        resVal = op === '+' ? q1.valueSI + q2.valueSI : q1.valueSI - q2.valueSI;
        outUnit = EXPR_DIMENSION_BASE_UNIT[d1];
      } else if (op === '*') {
        const m = multiplyExprDimensions(d1, d2);
        if (!m) throw new Error(`Unsupported operation: multiplying ${d1} by ${d2} does not produce a supported derived dimension.`);
        resVal = q1.valueSI * q2.valueSI;
        outUnit = m.unit;
      } else if (op === '/') {
        if (q2.valueSI === 0) throw new Error("Division by zero in expression.");
        const d = divideExprDimensions(d1, d2);
        if (!d) throw new Error(`Unsupported operation: dividing ${d1} by ${d2} does not produce a supported derived dimension.`);
        resVal = q1.valueSI / q2.valueSI;
        outUnit = d.unit;
      }

      if (!Number.isFinite(resVal)) throw new Error("Expression produced a non-finite result."); // FA-033
      const formattedRes = outUnit ? formatEngineeringSI(resVal, outUnit as any) : String(resVal);

      const fmtOperand = (v: number, d: ExprDimension) => {
        const u = EXPR_DIMENSION_BASE_UNIT[d];
        return u ? formatEngineeringSI(v, u as any) : String(v);
      };
      steps.push({
        description: 'Binary Operator Evaluation',
        formula: `${q1.valueSI} ${op} ${q2.valueSI}`,
        substitution: `${fmtOperand(q1.valueSI, d1)} ${op} ${fmtOperand(q2.valueSI, d2)}`,
        result: formattedRes
      });

      return {
        calculationId: `expr_${Date.now()}`,
        title: 'Engineering Expression Evaluation',
        category: 'EXPRESSION',
        inputs: { 'Expression': expression },
        outputs: { 'Result': formattedRes },
        numericOutputs: { result: resVal },
        steps,
        primaryFormula: expression,
        substitutedFormula: `${expression} = ${formattedRes}`,
        assumptions,
        warnings,
        isValid: true
      };
    }

    throw new Error(`Unsupported expression format: "${expression}". Use formats like "12V / 1k", "5V * 20mA", or "(12V - 2V) / 20mA".`);
  } catch (err: any) {
    return {
      calculationId: `expr_err_${Date.now()}`,
      title: 'Engineering Expression Evaluation',
      category: 'EXPRESSION',
      inputs: { 'Expression': expression },
      outputs: {},
      numericOutputs: {},
      steps: [],
      primaryFormula: expression,
      substitutedFormula: 'N/A',
      assumptions,
      warnings,
      isValid: false,
      errorMessage: err?.message || String(err)
    };
  }
}
