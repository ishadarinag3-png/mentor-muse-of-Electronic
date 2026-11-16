// src/lib/workbench/types/index.ts

export type UnitDimension = 
  | 'VOLTAGE' 
  | 'CURRENT' 
  | 'RESISTANCE' 
  | 'CAPACITANCE' 
  | 'INDUCTANCE' 
  | 'POWER' 
  | 'FREQUENCY' 
  | 'TIME' 
  | 'CHARGE' 
  | 'ENERGY' 
  | 'IMPEDANCE' 
  | 'CONDUCTANCE' 
  | 'TEMPERATURE' 
  | 'RATIO' 
  | 'ANGLE'
  | 'DECIBEL';

export type EngineeringPrefix = 'p' | 'n' | 'u' | 'µ' | 'm' | '' | 'k' | 'M' | 'G' | 'T';

export interface TypedQuantity {
  value: number;
  unit: string;
  originalValue?: number;
  originalUnit?: string;
  siValue: number;
  dimension: UnitDimension;
}

export type ComponentModelType = 'IDEAL' | 'TYPICAL' | 'DATASHEET' | 'CUSTOM';

export type CircuitComponentType = 
  | 'RESISTOR' 
  | 'CAPACITOR' 
  | 'INDUCTOR' 
  | 'VOLTAGE_SOURCE' 
  | 'CURRENT_SOURCE' 
  | 'AC_VOLTAGE_SOURCE'
  | 'DIODE' 
  | 'LED' 
  | 'BJT_NPN' 
  | 'BJT_PNP'
  | 'MOSFET_NMOS' 
  | 'MOSFET_PMOS'
  | 'OPAMP' 
  | 'GROUND';

export interface WorkbenchComponent {
  id: string;
  name: string;
  type: CircuitComponentType;
  value: number;
  unit: string;
  nodeA: string;
  nodeB: string;
  nodeC?: string; // e.g. Base/Gate or OpAmp output
  nodeD?: string; // e.g. OpAmp non-inverting
  min?: number;
  max?: number;
  step?: number;
  modelType?: ComponentModelType;
  modelParameters?: Record<string, number | string>;
  ratedPower?: number; // Watts
  ratedVoltage?: number; // Volts
  ratedCurrent?: number; // Amps
}

export interface CircuitPreset {
  id: string;
  name: string;
  category: string;
  subcategory?: string;
  description: string;
  modelType: ComponentModelType;
  modelAssumptions: string[];
  components: WorkbenchComponent[];
  solveCircuit: (params: Record<string, number>, options?: Record<string, any>) => WorkbenchAnalysisResult;
}

export interface WaveformPoint {
  time: number; // in milliseconds or seconds
  vIn?: number;
  vOut?: number;
  iOut?: number;
  vCap?: number;
  iInd?: number;
  [key: string]: number | undefined;
}

export interface BodePoint {
  frequency: number; // Hz
  magnitudeDb: number; // dB
  phaseDeg: number; // Degrees
  linearGain: number; // V/V
}

export interface TelemetryMetric {
  id: string;
  label: string;
  value: number;
  unit: string;
  formatted: string;
  category: 'VOLTAGE' | 'CURRENT' | 'POWER' | 'FREQUENCY' | 'TIME' | 'IMPEDANCE' | 'RATIO' | 'ANGLE' | 'DECIBEL';
}

export interface SafetyNotice {
  severity: 'INFO' | 'CAUTION' | 'WARNING' | 'CRITICAL';
  componentId?: string;
  hazard: string;
  message: string;
  recommendation: string;
}

export interface WorkbenchAnalysisResult {
  mode: 'DC' | 'AC' | 'TRANSIENT' | 'FREQUENCY_RESPONSE' | 'PARAMETRIC';
  solverType: 'ANALYTICAL' | 'NUMERICAL_MNA' | 'COMPLEX_PHASOR';
  modelType: ComponentModelType;
  modelAssumptions: string[];
  primaryEquation?: string;
  substitutedEquation?: string;
  nodeVoltages: Record<string, number>;
  branchCurrents: Record<string, number>;
  powerDissipation: Record<string, number>;
  metrics?: TelemetryMetric[];
  statusNotes: string[];
  safetyNotices: SafetyNotice[];
  waveformData?: WaveformPoint[];
  bodeData?: BodePoint[];
  validation: {
    kclValid: boolean;
    kvlValid: boolean;
    powerBalanced: boolean;
    powerGenerated: number;
    powerDissipated: number;
    powerError: number;
    numericalResidual?: number;
  };
  engineeringInterpretation: string;
}

export interface WorkbenchSaveState {
  schemaVersion: 1;
  id: string;
  presetId: string;
  presetName: string;
  savedAt: string;
  componentValues: Record<string, number>;
  userNotes?: string;
}
