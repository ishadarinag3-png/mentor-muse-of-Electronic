// src/lib/workbench/units/unitEngine.ts
import { UnitDimension, EngineeringPrefix, TypedQuantity } from '../types';

export const PREFIX_MULTIPLIERS: Record<string, number> = {
  // C3-31(c) (D-CALC-009): femto. Lowercase 'f' only — uppercase 'F'
  // remains the farad base unit and is never treated as a prefix.
  'f': 1e-15,
  'p': 1e-12,
  'n': 1e-9,
  'u': 1e-6,
  'µ': 1e-6,
  'm': 1e-3,
  '': 1.0,
  'k': 1e3,
  'K': 1e3,
  'M': 1e6,
  'G': 1e9,
  'T': 1e12
};

export const DIMENSION_UNITS: Record<UnitDimension, { base: string; aliases: Record<string, number> }> = {
  VOLTAGE: {
    base: 'V',
    aliases: {
      'V': 1,
      'mV': 1e-3,
      'uV': 1e-6,
      'µV': 1e-6,
      'nV': 1e-9,
      'pV': 1e-12,
      'kV': 1e3,
      'MV': 1e6
    }
  },
  CURRENT: {
    base: 'A',
    aliases: {
      'A': 1,
      'mA': 1e-3,
      'uA': 1e-6,
      'µA': 1e-6,
      'nA': 1e-9,
      'pA': 1e-12,
      'kA': 1e3
    }
  },
  RESISTANCE: {
    base: 'Ω',
    aliases: {
      'Ω': 1,
      'ohm': 1,
      'Ohm': 1,
      // REM-006 / REM-017 (2026-12-01): 'R'/'r' are the long-standing
      // electronics shorthand for ohms (see parseEngineeringValue's
      // R-notation branch and the prefix parser's R special case),
      // but they were never real aliases — '10R' only "worked"
      // through the old silent ×1 fall-through, in whatever dimension
      // the caller happened to request. They are now genuine aliases
      // with their true factor (1), so the numbers are unchanged and
      // the dimension is honestly RESISTANCE.
      'R': 1,
      'r': 1,
      'kΩ': 1e3,
      'kOhm': 1e3,
      'MΩ': 1e6,
      'MOhm': 1e6,
      'GΩ': 1e9,
      'mΩ': 1e-3,
      'mOhm': 1e-3
    }
  },
  CAPACITANCE: {
    base: 'F',
    aliases: {
      'F': 1,
      'mF': 1e-3,
      'uF': 1e-6,
      'µF': 1e-6,
      'nF': 1e-9,
      'pF': 1e-12,
      // C3-31(c) (D-CALC-009): '100fF' previously fell through every
      // branch and returned 100 — a 10^15 silent error. The formatter
      // (formatEngineeringSI) could already EMIT femto; the parser
      // now accepts it too.
      'fF': 1e-15
    }
  },
  INDUCTANCE: {
    base: 'H',
    aliases: {
      'H': 1,
      'mH': 1e-3,
      'uH': 1e-6,
      'µH': 1e-6,
      'nH': 1e-9,
      'pH': 1e-12
    }
  },
  POWER: {
    base: 'W',
    aliases: {
      'W': 1,
      'mW': 1e-3,
      'uW': 1e-6,
      'µW': 1e-6,
      'nW': 1e-9,
      'pW': 1e-12,
      'kW': 1e3,
      'MW': 1e6
    }
  },
  FREQUENCY: {
    base: 'Hz',
    aliases: {
      'Hz': 1,
      'kHz': 1e3,
      'MHz': 1e6,
      'GHz': 1e9,
      'mHz': 1e-3
    }
  },
  TIME: {
    base: 's',
    aliases: {
      's': 1,
      'ms': 1e-3,
      'us': 1e-6,
      'µs': 1e-6,
      'ns': 1e-9,
      'ps': 1e-12,
      'min': 60,
      'hr': 3600
    }
  },
  CHARGE: {
    base: 'C',
    aliases: {
      'C': 1,
      'mC': 1e-3,
      'uC': 1e-6,
      'µC': 1e-6,
      'nC': 1e-9,
      'pC': 1e-12
    }
  },
  ENERGY: {
    base: 'J',
    aliases: {
      'J': 1,
      'mJ': 1e-3,
      'uJ': 1e-6,
      'µJ': 1e-6,
      'nJ': 1e-9,
      'kJ': 1e3,
      'MJ': 1e6,
      'Wh': 3600,
      'kWh': 3.6e6
    }
  },
  IMPEDANCE: {
    base: 'Ω',
    aliases: {
      'Ω': 1,
      'ohm': 1,
      'kΩ': 1e3,
      'MΩ': 1e6
    }
  },
  CONDUCTANCE: {
    base: 'S',
    aliases: {
      'S': 1,
      'mS': 1e-3,
      'uS': 1e-6,
      'µS': 1e-6,
      'nS': 1e-9,
      'Siemens': 1,
      'mho': 1
    }
  },
  TEMPERATURE: {
    base: '°C',
    aliases: {
      '°C': 1,
      'C': 1,
      // FA-037: NO Kelvin offset conversion exists in this engine —
      // 'K' is treated 1:1 with the °C base, and temperature quantities
      // are not used by any solver (the diode solver takes a plain °C
      // number). Bare 'K' resolves to TEMPERATURE only when the caller
      // explicitly requests the TEMPERATURE dimension (see
      // parseQuantityString); elsewhere 'K'/'k' is the kilo prefix.
      'K': 1
    }
  },
  RATIO: {
    base: 'V/V',
    aliases: {
      'V/V': 1,
      'A/A': 1,
      'W/W': 1,
      '%': 0.01,
      'ppm': 1e-6
    }
  },
  ANGLE: {
    base: 'deg',
    aliases: {
      'deg': 1,
      '°': 1,
      'rad': 180 / Math.PI
    }
  },
  DECIBEL: {
    base: 'dB',
    aliases: {
      'dB': 1
    }
  }
};

/**
 * Normalizes an input value with an engineering unit into its base SI equivalent.
 */
export function toSIValue(value: number, unit: string, dimension: UnitDimension): number {
  if (isNaN(value)) return NaN;
  const dim = DIMENSION_UNITS[dimension];
  // REM-006 / REM-017 (2026-12-01): the two identity fall-throughs
  // below (unknown dimension, and unknown unit after alias + prefix
  // parsing) used to return the raw value — a silent ×1 that also
  // accepted a unit from the WRONG dimension (e.g. 'kV' read as
  // resistance). Both are now hard errors. Every alias and every
  // prefix construction that resolved before resolves to exactly
  // the same SI value as before; only the unknown case changed.
  if (!dim) {
    throw new Error(`Unknown dimension '${dimension}': no unit table is defined for it, so the value cannot be converted safely.`);
  }

  const mult = dim.aliases[unit];
  if (mult !== undefined) {
    return value * mult;
  }

  // Fallback prefix parsing
  const cleanUnit = unit.trim();
  for (const [p, factor] of Object.entries(PREFIX_MULTIPLIERS)) {
    if (p && cleanUnit.startsWith(p)) {
      const base = cleanUnit.slice(p.length);
      if (base === dim.base || dim.aliases[base] !== undefined) {
        return value * factor;
      }
    }
  }

  throw new Error(
    `Unknown unit '${unit}' for dimension ${dimension}: the unit is not recognised as a ${dimension} unit, so the value cannot be converted safely.`
  );
}

/**
 * Converts an SI base value to a target unit in the specified dimension.
 */
export function fromSIValue(siValue: number, targetUnit: string, dimension: UnitDimension): number {
  if (isNaN(siValue)) return NaN;
  const dim = DIMENSION_UNITS[dimension];
  // Mirror of toSIValue's REM-006 / REM-017 hardening (2026-12-01),
  // applied to this direction in the smaller-items bundle: the two
  // identity fall-throughs below (unknown dimension, and unknown unit
  // after alias + prefix parsing) used to return the SI value
  // unchanged — a silent ×1 (e.g. fromSIValue(5, 'furlong',
  // 'RESISTANCE') returned 5, and a prefixed target toSIValue accepts,
  // such as 'GV', also came back unconverted). Both are now hard
  // errors, with exactly toSIValue's resolution order (alias, then
  // prefix + base/alias), so the pair round-trips:
  // fromSIValue(toSIValue(v, u, d), u, d) === v for every unit
  // toSIValue accepts. Every alias-resolved conversion returns exactly
  // the same number as before; only the previously-silent cases change.
  if (!dim) {
    throw new Error(`Unknown dimension '${dimension}': no unit table is defined for it, so the value cannot be converted safely.`);
  }

  const mult = dim.aliases[targetUnit];
  if (mult !== undefined) {
    return siValue / mult;
  }

  // Fallback prefix parsing (same rule as toSIValue)
  const cleanUnit = targetUnit.trim();
  for (const [p, factor] of Object.entries(PREFIX_MULTIPLIERS)) {
    if (p && cleanUnit.startsWith(p)) {
      const base = cleanUnit.slice(p.length);
      if (base === dim.base || dim.aliases[base] !== undefined) {
        return siValue / factor;
      }
    }
  }

  throw new Error(
    `Unknown unit '${targetUnit}' for dimension ${dimension}: the unit is not recognised as a ${dimension} unit, so the value cannot be converted safely.`
  );
}

/**
 * Creates a fully validated and typed canonical engineering quantity.
 */
export function createQuantity(
  value: number,
  unit: string,
  dimension: UnitDimension
): TypedQuantity {
  const siVal = toSIValue(value, unit, dimension);
  return {
    value,
    unit,
    originalValue: value,
    originalUnit: unit,
    siValue: siVal,
    dimension
  };
}

/**
 * Formats a raw SI value into standard engineering notation with 3-decade SI prefixes.
 */
export function formatEngineeringSI(
  siValue: number,
  baseUnit: string,
  sigFigs: number = 3
): string {
  if (isNaN(siValue)) return 'NaN ' + baseUnit;
  if (!isFinite(siValue)) return (siValue > 0 ? '+∞ ' : '-∞ ') + baseUnit;
  if (siValue === 0) return `0 ${baseUnit}`;

  const abs = Math.abs(siValue);
  const sign = siValue < 0 ? '-' : '';

  const prefixes: { prefix: string; factor: number }[] = [
    { prefix: 'T', factor: 1e12 },
    { prefix: 'G', factor: 1e9 },
    { prefix: 'M', factor: 1e6 },
    { prefix: 'k', factor: 1e3 },
    { prefix: '', factor: 1 },
    { prefix: 'm', factor: 1e-3 },
    { prefix: 'µ', factor: 1e-6 },
    { prefix: 'n', factor: 1e-9 },
    { prefix: 'p', factor: 1e-12 },
    { prefix: 'f', factor: 1e-15 }
  ];

  for (let idx = 0; idx < prefixes.length; idx++) {
    const { prefix, factor } = prefixes[idx];
    // FA-061: no 0.999 fudge — 999 V stays "999 V", 1000 V becomes "1 kV".
    if (abs >= factor) {
      const scaled = abs / factor;
      const rounded = Number(scaled.toPrecision(sigFigs));
      // C4-08 (D-CALC-014a): rounding can overflow the decade —
      // 999.9 at 3 s.f. rounds to 1000, which displayed as
      // "1000 V" instead of "1 kV". Bump to the next prefix up.
      if (rounded >= 1000 && idx > 0) {
        const up = prefixes[idx - 1];
        return `${sign}${Number((abs / up.factor).toPrecision(sigFigs))} ${up.prefix}${baseUnit}`;
      }
      return `${sign}${rounded} ${prefix}${baseUnit}`;
    }
  }

  // Very small values
  return `${siValue.toExponential(sigFigs - 1)} ${baseUnit}`;
}

/**
 * Parses an engineering string (e.g., "12V", "4.7kΩ", "100uF", "20 mA", "10k") into SI value and unit.
 */
export function parseQuantityString(
  input: string,
  defaultDimension?: UnitDimension
): { valueSI: number; unit: string; rawValue: number; dimension?: UnitDimension } {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new Error('Quantity string cannot be empty.');
  }

  // Regex to extract numeric part and unit/suffix part
  const match = trimmed.match(/^([+-]?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)\s*([a-zA-ZµΩ°%/\\]*)$/);
  if (!match) {
    throw new Error(`Unable to parse quantity string: "${input}"`);
  }

  const rawValue = parseFloat(match[1]);
  if (isNaN(rawValue)) {
    throw new Error(`Invalid number in quantity: "${input}"`);
  }

  const unitPart = match[2].trim();

  // If no unit is provided and a default dimension is given, infer base SI or handle multiplier
  if (!unitPart) {
    const dim = defaultDimension ? DIMENSION_UNITS[defaultDimension] : undefined;
    return {
      valueSI: rawValue,
      unit: dim ? dim.base : '',
      rawValue,
      dimension: defaultDimension
    };
  }

  // FA-037: honour the caller's requested dimension FIRST. Previously
  // the global alias scan ran first, so '10K' matched TEMPERATURE's 'K'
  // alias even when RESISTANCE was requested (10 K instead of 10 kΩ).
  if (defaultDimension) {
    const requested = DIMENSION_UNITS[defaultDimension];
    if (requested && (unitPart === requested.base || requested.aliases[unitPart] !== undefined)) {
      return {
        valueSI: toSIValue(rawValue, unitPart, defaultDimension),
        unit: unitPart,
        rawValue,
        dimension: defaultDimension
      };
    }
  }

  // FA-037: a bare prefix letter ('k', 'K', 'M', 'm', …) is a multiplier
  // on the default dimension's base unit — checked BEFORE the global
  // alias scan so bare 'K' is kilo (10K = 10 kΩ), not Kelvin. Kelvin is
  // reached only via the explicit-TEMPERATURE branch above.
  if (PREFIX_MULTIPLIERS[unitPart] !== undefined) {
    const mult = PREFIX_MULTIPLIERS[unitPart];
    const dim = defaultDimension || 'RESISTANCE';
    const dimData = DIMENSION_UNITS[dim];
    return {
      valueSI: rawValue * mult,
      unit: `${unitPart}${dimData ? dimData.base : ''}`,
      rawValue,
      dimension: dim
    };
  }

  // Match against known dimension units (full unit strings like
  // 'V', 'Ω', '°C'). Bare 'K' never reaches here (prefix check above).
  for (const [dimKey, dimData] of Object.entries(DIMENSION_UNITS)) {
    const dim = dimKey as UnitDimension;
    if (unitPart === dimData.base || dimData.aliases[unitPart] !== undefined) {
      const siVal = toSIValue(rawValue, unitPart, dim);
      return {
        valueSI: siVal,
        unit: unitPart,
        rawValue,
        dimension: dim
      };
    }
  }

  // Check prefix + unit letter (e.g., "uF", "mA", "kV", "mW")
  for (const [p, factor] of Object.entries(PREFIX_MULTIPLIERS)) {
    if (p && unitPart.startsWith(p)) {
      const rest = unitPart.slice(p.length);
      for (const [dimKey, dimData] of Object.entries(DIMENSION_UNITS)) {
        const dim = dimKey as UnitDimension;
        // REM-006 / REM-017 (2026-12-01): the bare R/r/ohm/Ohm
        // special cases used to match the FIRST dimension scanned
        // (VOLTAGE), so '10kR' was labelled a voltage. They are
        // resistance spellings, so they now match only the Ω-based
        // dimensions. The numeric result is unchanged (× prefix × 1);
        // only the dimension label is corrected.
        const isResistanceSpelling =
          (dim === 'RESISTANCE' || dim === 'IMPEDANCE') &&
          (rest === 'R' || rest === 'r' || rest === 'ohm' || rest === 'Ohm');
        if (rest === dimData.base || dimData.aliases[rest] !== undefined || isResistanceSpelling) {
          const baseMult = dimData.aliases[rest] || 1;
          const siVal = rawValue * factor * baseMult;
          return {
            valueSI: siVal,
            unit: unitPart,
            rawValue,
            dimension: dim
          };
        }
      }
    }
  }

  // REM-006 / REM-017 (2026-12-01): the unit matched no alias, base
  // or prefix construction in any dimension. The old code fell back
  // to returning the raw value (a silent ×1), stamped with the
  // caller's requested dimension when one was given — so '10 zork'
  // was accepted "as" a resistance. (Any unit toSIValue could have
  // resolved for the requested dimension is already resolved by the
  // scans above, so nothing legitimate reaches this point.) Unknown
  // units are now a hard error, matching this function's existing
  // throw-on-unparseable idiom.
  throw new Error(
    `Unknown unit '${unitPart}' in quantity "${input}": the unit is not recognised, so the value cannot be converted safely.`
  );
}

