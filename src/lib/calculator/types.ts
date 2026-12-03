export type Unit =
  | 'V' | 'mV' | 'uV' | 'µV' | 'kV'
  | 'A' | 'mA' | 'uA' | 'µA' | 'nA' | 'pA'
  | 'ohm' | 'kOhm' | 'MOhm' | 'mOhm' | 'Gohm'
  | 'F' | 'mF' | 'uF' | 'µF' | 'nF' | 'pF'
  | 'H' | 'mH' | 'uH' | 'µH' | 'nH'
  | 'Hz' | 'kHz' | 'MHz' | 'GHz' | 'rad/s'
  | 's' | 'ms' | 'us' | 'µs' | 'ns' | 'h'
  | 'W' | 'mW' | 'uW' | 'µW' | 'kW'
  | 'J' | 'mJ' | 'uJ' | 'µJ' | 'Wh' | 'mWh'
  | 'C' | 'mC' | 'uC' | 'µC' | 'Ah' | 'mAh'
  | 'S' | 'mS' | 'uS' | 'µS'
  | 'ratio' | '%' | 'dB' | 'bits' | 'code' | 'DIMENSIONLESS'
  | 'm' | 'mm' | 'm2' | 'mm2' | 'ohm*m'
  // REM-009 (2026-12-03): units for the physical quantities the
  // Stage-0 lessons actually teach (force, electric field,
  // temperature, thermal resistance, current density, carrier
  // density, velocity) so their formulas can be registered and
  // linked instead of dead-ending. Temperature is only ever used
  // differenced (T - T0) or added to a rise (Ta + P·Rθ), so the
  // Celsius scale factor of 1 is exact for every registered use.
  | 'N' | 'mN'
  | 'V/m' | 'kV/mm'
  | 'degC' | 'perDegC' | 'degC/W'
  | 'A/m2' | 'A/mm2'
  | 'per_m3'
  | 'm/s';

export type Dimension =
  | 'VOLTAGE'
  | 'CURRENT'
  | 'RESISTANCE'
  | 'CAPACITANCE'
  | 'INDUCTANCE'
  | 'FREQUENCY'
  | 'TIME'
  | 'POWER'
  | 'ENERGY'
  | 'CHARGE'
  | 'CONDUCTANCE'
  | 'DIMENSIONLESS'
  | 'LENGTH'
  | 'AREA'
  | 'RESISTIVITY'
  // REM-009 (2026-12-03): see the Unit union note above.
  | 'FORCE'
  | 'ELECTRIC_FIELD'
  | 'TEMPERATURE'
  | 'TEMP_COEFF'
  | 'THERMAL_RESISTANCE'
  | 'CURRENT_DENSITY'
  | 'CARRIER_DENSITY'
  | 'VELOCITY';

export type FormulaCategory =
  | 'ELECTRICAL_BASICS'
  | 'CAPACITORS_TIMING'
  | 'INDUCTORS_MAGNETICS'
  | 'AC_IMPEDANCE'
  | 'AC_FREQUENCY'
  | 'RC_RL_FILTERS'
  | 'RLC_RESONANCE'
  | 'DIODES_LEDS'
  | 'TRANSISTORS_BJT_MOSFET'
  | 'ANALOG_ACTIVE'
  | 'OP_AMPS'
  | 'POWER_SUPPLIES'
  | 'DIGITAL_LOGIC_PWM'
  | 'ADC_DAC'
  | 'NETWORK_THEOREMS';

export interface CalculationInput {
  name: string;
  value: number;
  unit: Unit;
}

export interface TraceStep {
  stepNumber: number;
  label: string;
  description: string;
  equation?: string;
  intermediateResult?: string;
}

export interface CalculationRecord {
  id: string;
  calculationType: string;
  formula: string;
  substitution: string;
  result: number;
  resultUnit: Unit;
  roundedResult: string;
  engineeringResult: string;
  scientificResult: string;
  status: 'COMPUTED_EXACT' | 'COMPUTED_APPROX' | 'ERROR';
  sourceStatus: 'SOURCE-SUPPORTED' | 'STANDARD_PHYSICS' | 'FORMULA-VERIFIED';
  sourceCitation?: string;
  assumptions: string[];
  limitations: string[];
  trace: TraceStep[];
  dimensionalValidation: {
    valid: boolean;
    dimension: Dimension;
  };
  punjabiSummary?: string;
}

export interface CalculationEngineResult {
  success: boolean;
  record?: CalculationRecord;
  error?: string;
}

export interface FormulaVariableMeta {
  symbol: string;
  name: string;
  dimension: Dimension;
  defaultUnit: Unit;
  acceptedUnits: Unit[];
  description: string;
}

export interface FormulaMetadata {
  id: string;
  name: string;
  category: FormulaCategory;
  description: string;
  latexEquation: string;
  plainEquation: string;
  outputDimension: Dimension;
  defaultOutputUnit: Unit;
  variables: FormulaVariableMeta[];
  assumptions?: string[];
  limitations?: string[];
  sourceStatus: string;
  sourceCitation?: string;
  punjabiExplanation?: string;
  circuitType?: string;
}
