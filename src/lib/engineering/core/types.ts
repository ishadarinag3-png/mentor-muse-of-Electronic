// src/lib/engineering/core/types.ts

import type { SafetyNotice } from '../../workbench/types';

export type { SafetyNotice };

export type ComponentType = 'RESISTOR' | 'CAPACITOR' | 'INDUCTOR' | 'VOLTAGE_SOURCE' | 'CURRENT_SOURCE' | 'DIODE' | 'OPAMP' | 'BJT' | 'MOSFET';

export interface CircuitNode {
  id: string;
  isGround: boolean;
}

export interface CircuitComponent {
  id: string;
  type: ComponentType;
  nodes: string[]; // typically [nodeA, nodeB]
  value: number; // primary value (Ohms, Farads, Henrys, Volts, Amps)
  unit: string;
  parameters?: Record<string, number>; // for complex models (e.g. Vf for diode)
  tolerance?: number; // +/- %
}

export interface Circuit {
  nodes: string[];
  components: CircuitComponent[];
}

export type AnalysisMode = 'DC' | 'AC' | 'TIME_DOMAIN' | 'PARAMETRIC' | 'TOLERANCE' | 'DESIGN' | 'TROUBLESHOOTING';
export type SolverType = 'ANALYTICAL' | 'NUMERICAL' | 'SPICE';

export interface SolverValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface CircuitAnalysisResult {
  mode: AnalysisMode;
  solverType: SolverType;
  nodeVoltages: Record<string, number>;
  branchCurrents: Record<string, number>;
  powerDissipation: Record<string, number>;
  statusNotes: string[];
  // REM-008: the solver's safety/warning notices, forwarded verbatim
  // by the adapter (severity, hazard kind, message, recommendation).
  // Before this field existed the adapter dropped them all, so an
  // unmodelled element vanished from the result without a trace.
  safetyNotices: SafetyNotice[];
  waveformData?: { time: number; vIn?: number; vOut?: number; iOut?: number; [key: string]: number | undefined }[];
  validation: {
    kclValid: boolean;
    kvlValid: boolean;
    powerBalanced: boolean;
    powerError: number;
    // REM-008/REM-021: false when any circuit element was excluded
    // from the solve as unmodelled/unsupported. The kcl/kvl/power
    // flags describe only the modelled subset, so without this flag
    // a partial solve read as a complete success.
    complete: boolean;
  };
}
