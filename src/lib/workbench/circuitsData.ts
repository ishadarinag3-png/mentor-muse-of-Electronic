// src/lib/workbench/circuitsData.ts
import { CircuitPreset } from './types';
import { solveOhmsLaw, solveVoltageDivider, solveTheveninNorton } from './circuits/basicSolvers';
import { solveRCTransient, solveRLTransient, solveRLCResonance } from './circuits/transientSolvers';
import { solveACImpedance } from './circuits/acPhasorSolvers';
import { solveRCFilter } from './circuits/filterSolvers';
import { solveDiodeCircuit, solveBJTDCEmitter, solveMOSFETSwitch } from './circuits/semiconductorSolvers';
import { solveInvertingOpAmp, solveNonInvertingOpAmp } from './circuits/opampSolvers';
import { solveCircuitMNA } from './solvers/mnaEngine';

// C3-31(f) (E-CALC-001/002/003): solver parameters that are not
// circuit elements — source frequency, BJT β, MOSFET Vth/Vgs — are
// carried as type 'PARAMETER' records, NOT as VOLTAGE_SOURCE
// components. As VOLTAGE_SOURCEs they formed invalid netlists
// (parallel conflicting sources on the same node pair, a 100-unit
// "source" for β, a 60 Hz "source" across the AC input). As
// PARAMETER records they still feed the same solver-parameter map
// (keyed by component id, so sliders and solver results are
// unchanged), but the remaining component list reads as a valid
// netlist of actual circuit elements.

export const CIRCUIT_PRESETS: CircuitPreset[] = [
  {
    id: 'basic-dc-divider',
    name: 'Two-Resistor Voltage Divider with Load',
    category: 'DC Analysis',
    subcategory: 'Resistor Networks',
    description: 'Explore voltage division, Thévenin equivalent resistance, and observe output voltage sag under varying load resistances.',
    modelType: 'IDEAL',
    modelAssumptions: ['Linear ohmic resistors', 'Constant DC voltage supply', 'Neglected wire parasitics'],
    components: [
      { id: 'vs', name: 'Supply Voltage (Vin)', type: 'VOLTAGE_SOURCE', value: 12.0, unit: 'V', nodeA: 'N_IN', nodeB: 'GND', min: 1, max: 48, step: 0.5 },
      { id: 'r1', name: 'Upper Resistor (R1)', type: 'RESISTOR', value: 10000, unit: 'Ω', nodeA: 'N_IN', nodeB: 'N_OUT', min: 100, max: 100000, step: 500, ratedPower: 0.25 },
      { id: 'r2', name: 'Lower Resistor (R2)', type: 'RESISTOR', value: 10000, unit: 'Ω', nodeA: 'N_OUT', nodeB: 'GND', min: 100, max: 100000, step: 500, ratedPower: 0.25 },
      { id: 'rload', name: 'Load Resistor (RL)', type: 'RESISTOR', value: 100000, unit: 'Ω', nodeA: 'N_OUT', nodeB: 'GND', min: 1000, max: 1000000, step: 5000, ratedPower: 0.25 }
    ],
    solveCircuit: (params) => {
      const vin = params['vs'] ?? 12.0;
      const r1 = params['r1'] ?? 10000;
      const r2 = params['r2'] ?? 10000;
      const rLoad = params['rload'] ?? 100000;
      return solveVoltageDivider({ vin, r1, r2, rLoad });
    }
  },
  {
    id: 'ohms-law-analyzer',
    name: "Ohm's Law & Power Analyzer",
    category: 'DC Analysis',
    subcategory: 'Fundamentals',
    description: "Analyze fundamental relationships between Voltage, Current, Resistance, Power dissipation, Conductance, and Stored Charge.",
    modelType: 'IDEAL',
    modelAssumptions: ['Pure resistive load', 'Linear thermal equilibrium', 'Neglected contact resistance'],
    components: [
      { id: 'v', name: 'Supply Voltage (V)', type: 'VOLTAGE_SOURCE', value: 12.0, unit: 'V', nodeA: 'N_POS', nodeB: 'GND', min: 0.1, max: 240, step: 0.5 },
      { id: 'r', name: 'Load Resistance (R)', type: 'RESISTOR', value: 100, unit: 'Ω', nodeA: 'N_POS', nodeB: 'GND', min: 1, max: 10000, step: 10, ratedPower: 0.5 }
    ],
    solveCircuit: (params) => {
      const v = params['v'] ?? 12.0;
      const r = params['r'] ?? 100;
      return solveOhmsLaw({ voltage: v, resistance: r });
    }
  },
  {
    id: 'thevenin-norton-equiv',
    name: 'Thévenin & Norton Equivalent Source',
    category: 'DC Analysis',
    subcategory: 'Network Theorems',
    description: 'Convert any linear DC source into Thévenin (Vth, Rth) and dual Norton (In, Rn) representations, with Maximum Power Transfer analysis.',
    modelType: 'IDEAL',
    modelAssumptions: ['Linear one-port network theorem', 'Constant internal resistance'],
    components: [
      { id: 'vth', name: 'Thévenin Open-Circuit Voltage (Vth)', type: 'VOLTAGE_SOURCE', value: 10.0, unit: 'V', nodeA: 'V_TH', nodeB: 'GND', min: 1, max: 50, step: 0.5 },
      { id: 'rth', name: 'Thévenin Source Resistance (Rth)', type: 'RESISTOR', value: 50, unit: 'Ω', nodeA: 'V_TH', nodeB: 'V_LOAD', min: 1, max: 1000, step: 5 },
      { id: 'rload', name: 'Variable Load Resistor (RL)', type: 'RESISTOR', value: 50, unit: 'Ω', nodeA: 'V_LOAD', nodeB: 'GND', min: 1, max: 1000, step: 5 }
    ],
    solveCircuit: (params) => {
      const vTh = params['vth'] ?? 10.0;
      const rTh = params['rth'] ?? 50;
      const rLoad = params['rload'] ?? 50;
      return solveTheveninNorton({ vTh, rTh, rLoad });
    }
  },
  {
    id: 'rc-transient-curve',
    name: 'RC Step Response (Charging & Discharging)',
    category: 'Transient Analysis',
    subcategory: 'First-Order Circuits',
    description: 'Simulate deterministic capacitor voltage rise and decay curves across time constant multiples (1τ, 3τ, 5τ). Set the initial capacitor voltage above the step voltage (or the step to 0 V) to see discharging.',
    modelType: 'IDEAL',
    modelAssumptions: ['Ideal dielectric capacitor', 'Neglected leakage current', 'Zero series ESR'],
    components: [
      { id: 'v_step', name: 'Step Voltage (Vstep)', type: 'VOLTAGE_SOURCE', value: 5.0, unit: 'V', nodeA: 'N_SUPPLY', nodeB: 'GND', min: 0, max: 24, step: 0.5 },
      // C4-08 (E-CALC-006): the preset formerly hard-coded
      // vInitial = 0 with no control, so only charging was
      // reachable despite the "Charging & Discharging" name. The
      // initial voltage is now a solver PARAMETER the learner sets.
      { id: 'v_init', name: 'Initial Capacitor Voltage (V0)', type: 'PARAMETER', value: 0.0, unit: 'V', nodeA: 'N_CAP', nodeB: 'GND', min: 0, max: 24, step: 0.5 },
      { id: 'r', name: 'Charging Resistor (R)', type: 'RESISTOR', value: 10000, unit: 'Ω', nodeA: 'N_SUPPLY', nodeB: 'N_CAP', min: 100, max: 1000000, step: 1000 },
      { id: 'c', name: 'Capacitance (C)', type: 'CAPACITOR', value: 0.0001, unit: 'F', nodeA: 'N_CAP', nodeB: 'GND', min: 0.000001, max: 0.001, step: 0.00001 }
    ],
    solveCircuit: (params) => {
      const vFinal = params['v_step'] ?? 5.0;
      const vInitial = params['v_init'] ?? 0;
      const r = params['r'] ?? 10000;
      const c = params['c'] ?? 100e-6;
      return solveRCTransient({ r, c, vFinal, vInitial });
    }
  },
  {
    id: 'rl-transient-response',
    name: 'RL Inductive Step Response',
    category: 'Transient Analysis',
    subcategory: 'First-Order Circuits',
    description: 'Analyze current growth through an inductor with time constant τ = L/R and magnetic energy storage.',
    modelType: 'IDEAL',
    modelAssumptions: ['Linear core permeability', 'Neglected winding DC resistance', 'No magnetic saturation'],
    components: [
      { id: 'vs', name: 'Supply Voltage (Vs)', type: 'VOLTAGE_SOURCE', value: 10.0, unit: 'V', nodeA: 'N_SUPPLY', nodeB: 'GND', min: 1, max: 30, step: 0.5 },
      { id: 'r', name: 'Series Resistor (R)', type: 'RESISTOR', value: 100, unit: 'Ω', nodeA: 'N_SUPPLY', nodeB: 'N_IND', min: 10, max: 10000, step: 10 },
      { id: 'l', name: 'Inductance (L)', type: 'INDUCTOR', value: 0.01, unit: 'H', nodeA: 'N_IND', nodeB: 'GND', min: 0.001, max: 1.0, step: 0.005 }
    ],
    solveCircuit: (params) => {
      const vSupply = params['vs'] ?? 10.0;
      const r = params['r'] ?? 100;
      const l = params['l'] ?? 0.01;
      return solveRLTransient({ r, l, vSupply, iInitial: 0 });
    }
  },
  {
    id: 'rlc-resonance',
    name: 'RLC Resonant Tank & Bandwidth Analysis',
    category: 'AC & Frequency',
    subcategory: 'Resonance',
    description: 'Calculate resonant frequency f0, angular frequency ω0, Quality factor Q, damping ratio ζ, and -3dB bandwidth.',
    modelType: 'IDEAL',
    modelAssumptions: ['Series RLC topology', 'Pure passive linear elements', 'Zero core eddy losses'],
    components: [
      { id: 'r', name: 'Damping Resistor (R)', type: 'RESISTOR', value: 10, unit: 'Ω', nodeA: 'N_IN', nodeB: 'N_L', min: 1, max: 500, step: 1 },
      { id: 'l', name: 'Tank Inductance (L)', type: 'INDUCTOR', value: 0.001, unit: 'H', nodeA: 'N_L', nodeB: 'N_C', min: 0.0001, max: 0.1, step: 0.0005 },
      { id: 'c', name: 'Tank Capacitance (C)', type: 'CAPACITOR', value: 0.0000001, unit: 'F', nodeA: 'N_C', nodeB: 'GND', min: 1e-9, max: 1e-5, step: 1e-8 }
    ],
    solveCircuit: (params) => {
      const r = params['r'] ?? 10;
      const l = params['l'] ?? 1e-3;
      const c = params['c'] ?? 100e-9;
      return solveRLCResonance({ r, l, c, topology: 'SERIES' });
    }
  },
  {
    id: 'ac-impedance-phasor',
    name: 'AC Complex Impedance & Power Triangle',
    category: 'AC & Frequency',
    subcategory: 'Phasor Analysis',
    description: 'Evaluate complex impedance (R + jX), magnitude |Z|, phase ∠θ, RMS current, and power triangle (P, Q, S, Power Factor).',
    modelType: 'IDEAL',
    modelAssumptions: ['Sinusoidal steady-state', 'RMS voltage convention', 'Linear components'],
    components: [
      { id: 'v_rms', name: 'AC Source (Vrms)', type: 'AC_VOLTAGE_SOURCE', value: 120.0, unit: 'V', nodeA: 'N_AC_IN', nodeB: 'GND', min: 1, max: 240, step: 1 },
      { id: 'freq', name: 'Source Frequency (f)', type: 'PARAMETER', value: 60.0, unit: 'Hz', nodeA: 'N_AC_IN', nodeB: 'GND', min: 10, max: 1000, step: 5 },
      { id: 'r', name: 'Resistance (R)', type: 'RESISTOR', value: 50, unit: 'Ω', nodeA: 'N_AC_IN', nodeB: 'N_L', min: 1, max: 1000, step: 5 },
      { id: 'l', name: 'Inductance (L)', type: 'INDUCTOR', value: 0.1, unit: 'H', nodeA: 'N_L', nodeB: 'N_C', min: 0.001, max: 1.0, step: 0.01 },
      { id: 'c', name: 'Capacitance (C)', type: 'CAPACITOR', value: 0.00002, unit: 'F', nodeA: 'N_C', nodeB: 'GND', min: 1e-6, max: 1e-3, step: 5e-6 }
    ],
    solveCircuit: (params) => {
      const vRms = params['v_rms'] ?? 120.0;
      const frequency = params['freq'] ?? 60.0;
      const r = params['r'] ?? 50;
      const l = params['l'] ?? 0.1;
      const c = params['c'] ?? 20e-6;
      return solveACImpedance({ frequency, vRms, r, l, c, topology: 'SERIES' });
    }
  },
  {
    id: 'rc-lowpass-filter',
    name: 'First-Order RC Low-Pass Filter',
    category: 'AC & Frequency',
    subcategory: 'Passive Filters',
    description: 'Observe sinusoidal time-domain attenuation, phase lag, and complete Bode frequency magnitude and phase curves.',
    modelType: 'IDEAL',
    modelAssumptions: ['Passive 1st order RC network', 'Zero source resistance', 'Infinite load resistance'],
    components: [
      { id: 'r', name: 'Filter Resistor (R)', type: 'RESISTOR', value: 1590, unit: 'Ω', nodeA: 'N_IN', nodeB: 'N_OUT', min: 100, max: 100000, step: 100 },
      { id: 'c', name: 'Filter Capacitance (C)', type: 'CAPACITOR', value: 0.0000001, unit: 'F', nodeA: 'N_OUT', nodeB: 'GND', min: 1e-9, max: 1e-6, step: 5e-9 },
      // C4-08 (E-CALC-004): test frequency is a solver PARAMETER,
      // not a VOLTAGE_SOURCE (as a component record it read as a
      // 1000-unit "voltage source" on the input node). Same
      // treatment as C3-31(f); slider and solver results unchanged.
      { id: 'freq', name: 'Test Signal Frequency (f)', type: 'PARAMETER', value: 1000, unit: 'Hz', nodeA: 'N_IN', nodeB: 'GND', min: 10, max: 20000, step: 50 }
    ],
    solveCircuit: (params) => {
      const r = params['r'] ?? 1590;
      const c = params['c'] ?? 100e-9;
      const signalFrequency = params['freq'] ?? 1000;
      return solveRCFilter({ r, c, filterType: 'LOW_PASS', signalFrequency, vinAmplitude: 1.0 });
    }
  },
  {
    id: 'rc-highpass-filter',
    name: 'First-Order RC High-Pass Filter',
    category: 'AC & Frequency',
    subcategory: 'Passive Filters',
    description: 'Analyze high-pass corner frequency, DC-blocking behavior, phase lead, and frequency response.',
    modelType: 'IDEAL',
    modelAssumptions: ['Passive 1st order CR network', 'Zero source resistance', 'Infinite load resistance'],
    components: [
      { id: 'c', name: 'Coupling Capacitor (C)', type: 'CAPACITOR', value: 0.0000001, unit: 'F', nodeA: 'N_IN', nodeB: 'N_OUT', min: 1e-9, max: 1e-6, step: 5e-9 },
      { id: 'r', name: 'Load Resistor (R)', type: 'RESISTOR', value: 1590, unit: 'Ω', nodeA: 'N_OUT', nodeB: 'GND', min: 100, max: 100000, step: 100 },
      // C4-08 (E-CALC-004): PARAMETER, not VOLTAGE_SOURCE — see the
      // low-pass preset above.
      { id: 'freq', name: 'Test Signal Frequency (f)', type: 'PARAMETER', value: 1000, unit: 'Hz', nodeA: 'N_IN', nodeB: 'GND', min: 10, max: 20000, step: 50 }
    ],
    solveCircuit: (params) => {
      const r = params['r'] ?? 1590;
      const c = params['c'] ?? 100e-9;
      const signalFrequency = params['freq'] ?? 1000;
      return solveRCFilter({ r, c, filterType: 'HIGH_PASS', signalFrequency, vinAmplitude: 1.0 });
    }
  },
  {
    id: 'led-resistor-circuit',
    name: 'Diode & LED Forward Conduction Circuit',
    category: 'Semiconductors',
    subcategory: 'Diodes',
    description: 'Calculate diode forward voltage, current limiting, junction power dissipation, and dynamic resistance (Constant-Vf vs Shockley).',
    modelType: 'TYPICAL',
    // C4-08 (E-CALC-005): the LED itself is not a listed component —
    // it is represented by the Vf solver PARAMETER below under the
    // constant-Vf model, and that mapping is disclosed here instead
    // of a 'vf' VOLTAGE_SOURCE standing in for the diode.
    modelAssumptions: ['Semiconductor junction diode', 'Vf = 2.0V for standard LED', 'Neglected temperature coefficient', 'The LED is modelled by its forward-voltage parameter (Vf, constant-Vf model) — it is not a separate component in this preset\'s list'],
    components: [
      { id: 'vs', name: 'Supply Voltage (Vs)', type: 'VOLTAGE_SOURCE', value: 5.0, unit: 'V', nodeA: 'N_IN', nodeB: 'GND', min: 1, max: 24, step: 0.5 },
      { id: 'r_limit', name: 'Current Limiting Resistor (R)', type: 'RESISTOR', value: 220, unit: 'Ω', nodeA: 'N_IN', nodeB: 'N_ANODE', min: 10, max: 5000, step: 10 },
      { id: 'vf', name: 'LED Forward Drop (Vf) — models the LED', type: 'PARAMETER', value: 2.0, unit: 'V', nodeA: 'N_ANODE', nodeB: 'GND', min: 0.6, max: 3.6, step: 0.1 }
    ],
    solveCircuit: (params) => {
      const vSupply = params['vs'] ?? 5.0;
      const rLimit = params['r_limit'] ?? 220;
      const vfAssumed = params['vf'] ?? 2.0;
      return solveDiodeCircuit({ vSupply, rLimit, modelType: 'CONSTANT_VF', vfAssumed });
    }
  },
  {
    id: 'bjt-transistor-switch',
    name: 'BJT NPN Transistor Switch & DC Bias',
    category: 'Semiconductors',
    subcategory: 'Bipolar Transistors',
    description: 'Analyze Cutoff, Active, and Saturation modes for common-emitter BJT circuits with forced beta and power loss tracking.',
    modelType: 'TYPICAL',
    modelAssumptions: ['Piecewise linear BJT model', 'Vbe(on) = 0.7V', 'Vce(sat) = 0.2V'],
    components: [
      { id: 'vcc', name: 'Collector Supply (Vcc)', type: 'VOLTAGE_SOURCE', value: 12.0, unit: 'V', nodeA: 'V_CC', nodeB: 'GND', min: 3, max: 30, step: 0.5 },
      { id: 'vin', name: 'Base Drive Voltage (Vin)', type: 'VOLTAGE_SOURCE', value: 3.3, unit: 'V', nodeA: 'V_IN', nodeB: 'GND', min: 0, max: 5, step: 0.1 },
      { id: 'rb', name: 'Base Resistor (Rb)', type: 'RESISTOR', value: 10000, unit: 'Ω', nodeA: 'V_IN', nodeB: 'V_BASE', min: 100, max: 100000, step: 500 },
      { id: 'rc', name: 'Collector Resistor (Rc)', type: 'RESISTOR', value: 1000, unit: 'Ω', nodeA: 'V_CC', nodeB: 'V_COLLECTOR', min: 100, max: 50000, step: 100 },
      { id: 'beta', name: 'DC Current Gain (β / hFE)', type: 'PARAMETER', value: 100, unit: '', nodeA: 'V_BASE', nodeB: 'GND', min: 20, max: 400, step: 10 }
    ],
    solveCircuit: (params) => {
      const vcc = params['vcc'] ?? 12.0;
      const vin = params['vin'] ?? 3.3;
      const rb = params['rb'] ?? 10000;
      const rc = params['rc'] ?? 1000;
      const beta = params['beta'] ?? 100;
      return solveBJTDCEmitter({ vcc, vin, rb, rc, beta });
    }
  },
  {
    id: 'mosfet-dc-switch',
    name: 'N-Channel MOSFET Switch & Conduction Loss',
    category: 'Semiconductors',
    subcategory: 'Field Effect Transistors',
    description: 'Calculate MOSFET switching state (Cutoff vs Enhanced On), drain current, on-state drop Vds, and Rds(on) conduction dissipation.',
    modelType: 'TYPICAL',
    modelAssumptions: ['N-Channel Enhancement MOSFET', 'Vth = 2.5V', 'Rds(on) = 0.05 Ω'],
    components: [
      { id: 'vdd', name: 'Drain Supply Voltage (Vdd)', type: 'VOLTAGE_SOURCE', value: 12.0, unit: 'V', nodeA: 'V_DD', nodeB: 'GND', min: 3, max: 48, step: 1 },
      { id: 'vgs', name: 'Gate Drive Voltage (Vgs)', type: 'PARAMETER', value: 5.0, unit: 'V', nodeA: 'V_GATE', nodeB: 'GND', min: 0, max: 15, step: 0.2 },
      { id: 'rload', name: 'Load Resistor (Rload)', type: 'RESISTOR', value: 10, unit: 'Ω', nodeA: 'V_DD', nodeB: 'V_DRAIN', min: 1, max: 100, step: 1 },
      { id: 'vth', name: 'Gate Threshold (Vth)', type: 'PARAMETER', value: 2.5, unit: 'V', nodeA: 'V_GATE', nodeB: 'GND', min: 1.0, max: 4.5, step: 0.1 },
      { id: 'rdson', name: 'On-State Resistance (Rds_on)', type: 'RESISTOR', value: 0.05, unit: 'Ω', nodeA: 'V_DRAIN', nodeB: 'GND', min: 0.005, max: 1.0, step: 0.01 }
    ],
    solveCircuit: (params) => {
      const vdd = params['vdd'] ?? 12.0;
      const vgs = params['vgs'] ?? 5.0;
      const rLoad = params['rload'] ?? 10;
      const vTh = params['vth'] ?? 2.5;
      const rdsOn = params['rdson'] ?? 0.05;
      return solveMOSFETSwitch({ vdd, vgs, rLoad, vTh, rdsOn });
    }
  },
  {
    id: 'opamp-inverting-amp',
    name: 'Inverting Operational Amplifier',
    category: 'Analog Active',
    subcategory: 'Op-Amps',
    description: 'Closed-loop inverting gain Av = -Rf / Rin with virtual ground simulation and supply rail clipping.',
    modelType: 'IDEAL',
    modelAssumptions: ['Infinite open-loop gain Aol', 'Infinite input impedance', 'Virtual ground at V- node'],
    components: [
      { id: 'vin', name: 'Input Voltage (Vin)', type: 'VOLTAGE_SOURCE', value: 0.5, unit: 'V', nodeA: 'N_IN', nodeB: 'GND', min: -5, max: 5, step: 0.1 },
      { id: 'rin', name: 'Input Resistor (Rin)', type: 'RESISTOR', value: 10000, unit: 'Ω', nodeA: 'N_IN', nodeB: 'N_VIRT', min: 1000, max: 100000, step: 1000 },
      { id: 'rf', name: 'Feedback Resistor (Rf)', type: 'RESISTOR', value: 50000, unit: 'Ω', nodeA: 'N_VIRT', nodeB: 'N_OUT', min: 1000, max: 500000, step: 5000 },
      { id: 'vcc', name: 'Supply Rail (±Vcc)', type: 'VOLTAGE_SOURCE', value: 12.0, unit: 'V', nodeA: 'N_VCC', nodeB: 'GND', min: 3, max: 18, step: 1 }
    ],
    solveCircuit: (params) => {
      const vin = params['vin'] ?? 0.5;
      const rIn = params['rin'] ?? 10000;
      const rFeedback = params['rf'] ?? 50000;
      const vcc = params['vcc'] ?? 12.0;
      return solveInvertingOpAmp({ vin, rIn, rFeedback, vSupplyPos: vcc, vSupplyNeg: -vcc });
    }
  },
  {
    id: 'opamp-non-inverting-amp',
    name: 'Non-Inverting Operational Amplifier',
    category: 'Analog Active',
    subcategory: 'Op-Amps',
    description: 'Non-inverting gain Av = 1 + (Rf / Rg) with near-infinite input impedance and rail saturation monitoring.',
    modelType: 'IDEAL',
    modelAssumptions: ['Infinite input impedance', 'Zero offset voltage', 'V- tracks V+ via feedback'],
    components: [
      { id: 'vin', name: 'Input Voltage (Vin)', type: 'VOLTAGE_SOURCE', value: 1.0, unit: 'V', nodeA: 'N_IN', nodeB: 'GND', min: -5, max: 5, step: 0.1 },
      { id: 'rg', name: 'Ground Resistor (Rg)', type: 'RESISTOR', value: 10000, unit: 'Ω', nodeA: 'N_INV', nodeB: 'GND', min: 1000, max: 100000, step: 1000 },
      { id: 'rf', name: 'Feedback Resistor (Rf)', type: 'RESISTOR', value: 40000, unit: 'Ω', nodeA: 'N_INV', nodeB: 'N_OUT', min: 1000, max: 500000, step: 5000 },
      { id: 'vcc', name: 'Supply Rail (±Vcc)', type: 'VOLTAGE_SOURCE', value: 12.0, unit: 'V', nodeA: 'N_VCC', nodeB: 'GND', min: 3, max: 18, step: 1 }
    ],
    solveCircuit: (params) => {
      const vin = params['vin'] ?? 1.0;
      const rGround = params['rg'] ?? 10000;
      const rFeedback = params['rf'] ?? 40000;
      const vcc = params['vcc'] ?? 12.0;
      return solveNonInvertingOpAmp({ vin, rGround, rFeedback, vSupplyPos: vcc, vSupplyNeg: -vcc });
    }
  },
  {
    id: 'mna-wheatstone-bridge',
    name: 'Wheatstone Bridge Network (5 Resistors)',
    category: 'DC Analysis',
    subcategory: 'Bridge Circuits',
    description: 'Solve bridge balance, bridge detector voltage (V_A - V_B), and individual loop branch currents using full Matrix MNA.',
    modelType: 'IDEAL',
    modelAssumptions: ['Modified Nodal Analysis (MNA)', 'Full matrix Gaussian elimination', 'Rigorous KCL/KVL balance'],
    components: [
      { id: 'vs', name: 'Bridge Supply (Vs)', type: 'VOLTAGE_SOURCE', value: 10.0, unit: 'V', nodeA: 'N_TOP', nodeB: 'GND', min: 1, max: 30, step: 0.5 },
      { id: 'r1', name: 'Branch Resistor R1', type: 'RESISTOR', value: 1000, unit: 'Ω', nodeA: 'N_TOP', nodeB: 'N_LEFT', min: 100, max: 10000, step: 50 },
      { id: 'r2', name: 'Branch Resistor R2', type: 'RESISTOR', value: 1000, unit: 'Ω', nodeA: 'N_LEFT', nodeB: 'GND', min: 100, max: 10000, step: 50 },
      { id: 'r3', name: 'Branch Resistor R3', type: 'RESISTOR', value: 1000, unit: 'Ω', nodeA: 'N_TOP', nodeB: 'N_RIGHT', min: 100, max: 10000, step: 50 },
      { id: 'r4', name: 'Branch Resistor R4 (Sense)', type: 'RESISTOR', value: 1020, unit: 'Ω', nodeA: 'N_RIGHT', nodeB: 'GND', min: 100, max: 10000, step: 10 },
      { id: 'rg', name: 'Galvanometer Bridge Resistor (Rg)', type: 'RESISTOR', value: 500, unit: 'Ω', nodeA: 'N_LEFT', nodeB: 'N_RIGHT', min: 10, max: 5000, step: 50 }
    ],
    solveCircuit: (params) => {
      const vsVal = params['vs'] ?? 10.0;
      const r1Val = params['r1'] ?? 1000;
      const r2Val = params['r2'] ?? 1000;
      const r3Val = params['r3'] ?? 1000;
      const r4Val = params['r4'] ?? 1020;
      const rgVal = params['rg'] ?? 500;

      const components = [
        { id: 'vs', name: 'Vs', type: 'VOLTAGE_SOURCE' as const, value: vsVal, unit: 'V', nodeA: 'N_TOP', nodeB: 'GND' },
        { id: 'r1', name: 'R1', type: 'RESISTOR' as const, value: r1Val, unit: 'Ω', nodeA: 'N_TOP', nodeB: 'N_LEFT' },
        { id: 'r2', name: 'R2', type: 'RESISTOR' as const, value: r2Val, unit: 'Ω', nodeA: 'N_LEFT', nodeB: 'GND' },
        { id: 'r3', name: 'R3', type: 'RESISTOR' as const, value: r3Val, unit: 'Ω', nodeA: 'N_TOP', nodeB: 'N_RIGHT' },
        { id: 'r4', name: 'R4', type: 'RESISTOR' as const, value: r4Val, unit: 'Ω', nodeA: 'N_RIGHT', nodeB: 'GND' },
        { id: 'rg', name: 'Rg', type: 'RESISTOR' as const, value: rgVal, unit: 'Ω', nodeA: 'N_LEFT', nodeB: 'N_RIGHT' }
      ];

      const res = solveCircuitMNA({ components, groundNode: 'GND' });
      const vLeft = res.nodeVoltages['N_LEFT'] ?? 0;
      const vRight = res.nodeVoltages['N_RIGHT'] ?? 0;
      const vBridge = vLeft - vRight;

      res.statusNotes.unshift(`Bridge Differential Voltage (V_Left - V_Right) = ${(vBridge * 1000).toFixed(2)} mV`);
      res.statusNotes.unshift(Math.abs(vBridge) < 1e-4 ? '✅ Bridge is PERFECTLY BALANCED (V_bridge = 0V)' : '⚠️ Bridge is UNBALANCED');

      return res;
    }
  }
];
