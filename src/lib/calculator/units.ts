import { Unit, Dimension } from './types';

// Scale factor to SI Base Unit
export const UNIT_FACTORS: Record<Unit, number> = {
  // Voltage (Base: V)
  'V': 1,
  'mV': 1e-3,
  'uV': 1e-6,
  'µV': 1e-6,
  'kV': 1e3,

  // Current (Base: A)
  'A': 1,
  'mA': 1e-3,
  'uA': 1e-6,
  'µA': 1e-6,
  'nA': 1e-9,
  'pA': 1e-12,

  // Resistance (Base: Ω)
  'ohm': 1,
  'mOhm': 1e-3,
  'kOhm': 1e3,
  'MOhm': 1e6,
  'Gohm': 1e9,

  // Capacitance (Base: F)
  'F': 1,
  'mF': 1e-3,
  'uF': 1e-6,
  'µF': 1e-6,
  'nF': 1e-9,
  'pF': 1e-12,

  // Inductance (Base: H)
  'H': 1,
  'mH': 1e-3,
  'uH': 1e-6,
  'µH': 1e-6,
  'nH': 1e-9,

  // Frequency (Base: Hz)
  'Hz': 1,
  'kHz': 1e3,
  'MHz': 1e6,
  'GHz': 1e9,
  'rad/s': 1 / (2 * Math.PI),

  // Time (Base: s)
  's': 1,
  'ms': 1e-3,
  'us': 1e-6,
  'µs': 1e-6,
  'ns': 1e-9,
  'h': 3600,

  // Power (Base: W)
  'W': 1,
  'mW': 1e-3,
  'uW': 1e-6,
  'µW': 1e-6,
  'kW': 1e3,

  // Energy (Base: J)
  'J': 1,
  'mJ': 1e-3,
  'uJ': 1e-6,
  'µJ': 1e-6,
  'Wh': 3600,
  'mWh': 3.6,

  // Charge (Base: C)
  'C': 1,
  'mC': 1e-3,
  'uC': 1e-6,
  'µC': 1e-6,
  'Ah': 3600,
  'mAh': 3.6,

  // Conductance (Base: S)
  'S': 1,
  'mS': 1e-3,
  'uS': 1e-6,
  'µS': 1e-6,

  // Dimensionless
  'ratio': 1,
  '%': 0.01,
  'dB': 1,
  'bits': 1,
  'code': 1,

  // Geometry & Material
  'm': 1,
  'mm': 1e-3,
  'm2': 1,
  'mm2': 1e-6,
  'ohm*m': 1,
  'DIMENSIONLESS': 1,

  // REM-009 (2026-12-03): quantities for the newly registered
  // Stage-0 formulas. 'degC' has factor 1: every registered use
  // differences two Celsius temperatures or adds a Celsius rise,
  // where the offset cancels exactly.
  // Force (Base: N)
  'N': 1,
  'mN': 1e-3,

  // Electric field (Base: V/m)
  'V/m': 1,
  'kV/mm': 1e6,

  // Temperature & thermal (Base: °C, /°C, °C/W)
  'degC': 1,
  'perDegC': 1,
  'degC/W': 1,

  // Current density (Base: A/m^2)
  'A/m2': 1,
  'A/mm2': 1e6,

  // Carrier density (Base: carriers/m^3)
  'per_m3': 1,

  // Velocity (Base: m/s)
  'm/s': 1
};

export const UNIT_DIMENSIONS: Record<Unit, Dimension> = {
  'V': 'VOLTAGE', 'mV': 'VOLTAGE', 'uV': 'VOLTAGE', 'µV': 'VOLTAGE', 'kV': 'VOLTAGE',
  'A': 'CURRENT', 'mA': 'CURRENT', 'uA': 'CURRENT', 'µA': 'CURRENT', 'nA': 'CURRENT', 'pA': 'CURRENT',
  'ohm': 'RESISTANCE', 'kOhm': 'RESISTANCE', 'MOhm': 'RESISTANCE', 'mOhm': 'RESISTANCE', 'Gohm': 'RESISTANCE',
  'F': 'CAPACITANCE', 'mF': 'CAPACITANCE', 'uF': 'CAPACITANCE', 'µF': 'CAPACITANCE', 'nF': 'CAPACITANCE', 'pF': 'CAPACITANCE',
  'H': 'INDUCTANCE', 'mH': 'INDUCTANCE', 'uH': 'INDUCTANCE', 'µH': 'INDUCTANCE', 'nH': 'INDUCTANCE',
  'Hz': 'FREQUENCY', 'kHz': 'FREQUENCY', 'MHz': 'FREQUENCY', 'GHz': 'FREQUENCY', 'rad/s': 'FREQUENCY',
  's': 'TIME', 'ms': 'TIME', 'us': 'TIME', 'µs': 'TIME', 'ns': 'TIME', 'h': 'TIME',
  'W': 'POWER', 'mW': 'POWER', 'uW': 'POWER', 'µW': 'POWER', 'kW': 'POWER',
  'J': 'ENERGY', 'mJ': 'ENERGY', 'uJ': 'ENERGY', 'µJ': 'ENERGY', 'Wh': 'ENERGY', 'mWh': 'ENERGY',
  'C': 'CHARGE', 'mC': 'CHARGE', 'uC': 'CHARGE', 'µC': 'CHARGE', 'Ah': 'CHARGE', 'mAh': 'CHARGE',
  'S': 'CONDUCTANCE', 'mS': 'CONDUCTANCE', 'uS': 'CONDUCTANCE', 'µS': 'CONDUCTANCE',
  'ratio': 'DIMENSIONLESS', '%': 'DIMENSIONLESS', 'dB': 'DIMENSIONLESS', 'bits': 'DIMENSIONLESS', 'code': 'DIMENSIONLESS',
  'm': 'LENGTH', 'mm': 'LENGTH', 'm2': 'AREA', 'mm2': 'AREA', 'ohm*m': 'RESISTIVITY',
  'DIMENSIONLESS': 'DIMENSIONLESS',
  // REM-009 (2026-12-03): dimensions for the units added above.
  'N': 'FORCE', 'mN': 'FORCE',
  'V/m': 'ELECTRIC_FIELD', 'kV/mm': 'ELECTRIC_FIELD',
  'degC': 'TEMPERATURE', 'perDegC': 'TEMP_COEFF', 'degC/W': 'THERMAL_RESISTANCE',
  'A/m2': 'CURRENT_DENSITY', 'A/mm2': 'CURRENT_DENSITY',
  'per_m3': 'CARRIER_DENSITY',
  'm/s': 'VELOCITY'
};

export function normalize(value: number, unit: Unit): number {
  // REM-006 / REM-017 (2026-12-01): an unrecognised unit used to fall
  // back to a ×1 factor (`?? 1`), so a typo'd or unsupported unit
  // silently corrupted every downstream number. Unknown units are
  // now a hard error. Every key of UNIT_FACTORS (the parser's whole
  // legitimate vocabulary) converts with exactly the same factor as
  // before — only the unknown case changed.
  const factor = UNIT_FACTORS[unit];
  if (factor === undefined) {
    throw new Error(
      `Unknown unit '${unit}': no SI conversion factor is defined for it, so the value cannot be normalised safely.`
    );
  }
  return value * factor;
}

export function formatEngineering(val: number, baseUnit: Unit, sigFigs = 4): string {
  // FA-067c: resolve the display root BEFORE the zero special-case, so
  // formatEngineering(0, 'ohm') renders "0 Ω" like every non-zero value
  // (previously it returned the raw "0 ohm").
  let unitRoot: string = baseUnit;
  if (['V', 'mV', 'uV', 'µV', 'kV'].includes(baseUnit)) unitRoot = 'V';
  else if (['A', 'mA', 'uA', 'µA', 'nA', 'pA'].includes(baseUnit)) unitRoot = 'A';
  else if (['ohm', 'kOhm', 'MOhm', 'mOhm', 'Gohm'].includes(baseUnit)) unitRoot = 'Ω';
  else if (['F', 'mF', 'uF', 'µF', 'nF', 'pF'].includes(baseUnit)) unitRoot = 'F';
  else if (['H', 'mH', 'uH', 'µH', 'nH'].includes(baseUnit)) unitRoot = 'H';
  else if (['Hz', 'kHz', 'MHz', 'GHz'].includes(baseUnit)) unitRoot = 'Hz';
  else if (['s', 'ms', 'us', 'µs', 'ns'].includes(baseUnit)) unitRoot = 's';
  else if (['W', 'mW', 'uW', 'µW', 'kW'].includes(baseUnit)) unitRoot = 'W';
  else if (['J', 'mJ', 'uJ', 'µJ'].includes(baseUnit)) unitRoot = 'J';
  // REM-009: a temperature prints as °C and never takes an SI prefix
  // (handled by the plain-value branch below).
  else if (baseUnit === 'degC') unitRoot = '°C';

  if (val === 0 || !isFinite(val) || isNaN(val)) {
    return `0 ${unitRoot}`;
  }

  if (baseUnit === 'dB' || baseUnit === 'Wh' || baseUnit === 'h' || baseUnit === 'degC') {
    const rounded = Number(val.toPrecision(sigFigs));
    return `${rounded} ${unitRoot}`;
  }

  // C4-08 (D-CALC-014b): dimensionless results never take an SI
  // prefix — a gain of 1500 rendered as "1.5 kratio". Print the
  // plain number with the unit as given.
  if (baseUnit === 'ratio' || baseUnit === 'DIMENSIONLESS') {
    const rounded = Number(val.toPrecision(sigFigs));
    return `${rounded} ${baseUnit}`;
  }

  const absVal = Math.abs(val);
  const sign = val < 0 ? '-' : '';

  const prefixes: [number, string][] = [
    [1e9, 'G'],
    [1e6, 'M'],
    [1e3, 'k'],
    [1, ''],
    [1e-3, 'm'],
    [1e-6, 'µ'],
    [1e-9, 'n'],
    [1e-12, 'p']
  ];

  for (let idx = 0; idx < prefixes.length; idx++) {
    const [mult, pfx] = prefixes[idx];
    // FA-061: no 0.999 fudge — 999 V stays "999 V", 1000 V becomes "1 kV".
    if (absVal >= mult) {
      const scaled = absVal / mult;
      const rounded = Number(scaled.toPrecision(sigFigs));
      // C4-08 (D-CALC-014a): rounding can overflow the decade
      // (e.g. 999950 V at 4 s.f. → "1000 kV" instead of "1 MV").
      // Bump to the next prefix up when one exists.
      if (rounded >= 1000 && idx > 0) {
        const [upMult, upPfx] = prefixes[idx - 1];
        return `${sign}${Number((absVal / upMult).toPrecision(sigFigs))} ${upPfx}${unitRoot}`;
      }
      return `${sign}${rounded} ${pfx}${unitRoot}`;
    }
  }

  return `${sign}${val.toExponential(sigFigs - 1)} ${unitRoot}`;
}

export function isNumericallyEqual(a: number, b: number, epsilon = 1e-6): boolean {
  return Math.abs(a - b) <= epsilon;
}
