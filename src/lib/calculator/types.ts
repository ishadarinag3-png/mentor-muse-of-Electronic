export type Unit =
  | 'V' | 'mV' | 'uV' | 'kV'
  | 'A' | 'mA' | 'uA' | 'nA' | 'pA'
  | 'ohm' | 'kOhm' | 'MOhm' | 'mOhm' | 'Gohm'
  | 'F' | 'mF' | 'uF' | 'nF' | 'pF'
  | 'H' | 'mH' | 'uH' | 'nH'
  | 'Hz' | 'kHz' | 'MHz' | 'GHz' | 'rad/s'
  | 's' | 'ms' | 'us' | 'ns' | 'h'
  | 'W' | 'mW' | 'uW' | 'kW'
  | 'J' | 'mJ' | 'uJ' | 'Wh' | 'mWh'
  | 'C' | 'mC' | 'uC' | 'Ah' | 'mAh'
  | 'S' | 'mS' | 'uS'
  | 'ratio' | '%' | 'dB' | 'bits' | 'code' | 'DIMENSIONLESS'
  | 'm' | 'mm' | 'm2' | 'mm2' | 'ohm*m';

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
  | 'RESISTIVITY';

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
  sourceStatus: 'SOURCE-SUPPORTED' | 'STANDARD_PHYSICS';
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
