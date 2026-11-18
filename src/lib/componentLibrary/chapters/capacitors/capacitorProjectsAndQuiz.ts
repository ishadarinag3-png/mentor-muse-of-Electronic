import type {
  CanonicalChapterSectionMapItem,
  ComponentFailureMode,
  ComponentPracticalProject,
  ComponentQuizQuestion,
  ComponentTroubleshootingStep,
} from '../../types';
import { createCanonical19SectionMapping } from '../../chapterTemplate';

// ============================================================================
// PART 10: 8 CAPACITOR PHYSICAL FAILURE MODES
// ============================================================================
export const CAPACITOR_FAILURE_MODES: ComponentFailureMode[] = [
  {
    id: 'fm-cap-01-high-esr-electrolyte-dryout',
    failureTitle: '1. High ESR & Reduced Capacitance (Wet Aluminium Electrolyte Dry-Out)',
    symptomOnBoard:
      'SMPS fails to start under load, hiccups, or injects 2 Vpp–5 Vpp switching noise onto 5 V/12 V rails even though the capacitor shows no external bulging and still measures 75%–90% of nominal µF on a DMM.',
    rootCausePhysics:
      'Continuous internal Joule heating (P = I_rms²·ESR) plus ambient heat evaporates the liquid electrolyte solvent through the rubber bung seal according to the Arrhenius law, starving the etched anode foil pores and multiplying ESR by 10×–50×.',
    diagnosticProcedure: [
      'Measure in-circuit or out-of-circuit ESR at 100 kHz using an ESR/LCR meter.',
      'Observe live AC-coupled ripple voltage directly across the capacitor terminals with an oscilloscope.',
    ],
    preventionDesignRule:
      'Select 105°C/125°C low-ESR or solid conductive polymer capacitors, share ripple current across parallel units, and route capacitors away from hot heatsinks.',
  },
  {
    id: 'fm-cap-02-physical-bulging-venting',
    failureTitle: '2. Physical Bulging, Dome Venting & Electrolyte Leakage',
    symptomOnBoard:
      'Top K-vent of the aluminium can is domed upward or split open with brown/white crystalline crust around the top vent or bottom rubber bung.',
    rootCausePhysics:
      'Overvoltage, reverse polarity (> 1.5 V), or severe ripple current overheating causes electrochemical electrolysis of the liquid electrolyte, generating internal hydrogen gas pressure until the scored safety vent ruptures.',
    diagnosticProcedure: [
      'Visual inspection of the scored top vent and base seal under angled lighting.',
      'Inspect PCB copper traces beneath the base for corrosive electrolyte damage.',
    ],
    preventionDesignRule:
      'Enforce ≥ 20%–30% DC voltage margin, verify diode bridge integrity so raw AC never reaches DC electrolytics, and never install polarised parts backward.',
  },
  {
    id: 'fm-cap-03-mlcc-flex-crack-short',
    failureTitle: '3. Short-Circuit Failure (MLCC Mechanical Board-Flex Cracking)',
    symptomOnBoard:
      'Power rail is dead-shorted (< 2 Ω to ground), blows upstream fuse, or exhibits a glowing/smoking 0805/1206/1210 ceramic capacitor on thermal camera.',
    rootCausePhysics:
      'Bending the PCB during depaneling, connector insertion, drop shock, or screw tightening creates a 45° shear crack from the solder fillet across overlapping internal opposite-polarity nickel electrodes. Under DC bias and humidity, conductive metal dendrites bridge the crack.',
    diagnosticProcedure: [
      'Use a thermal camera while injecting current-limited 1.0 V (0.5 A limit) into the shorted rail to spot the hot MLCC instantly.',
      'Alternatively, use a 4-wire milliohmmeter along the copper plane to trace the lowest-millivolt drop.',
    ],
    preventionDesignRule:
      'Orient MLCCs parallel to board flex axes, keep ≥ 3 mm away from board edges/screw holes, and specify soft-termination (flexible epoxy-silver polymer layer) or open-mode fail-safe MLCCs on raw battery rails.',
  },
  {
    id: 'fm-cap-04-tantalum-thermal-ignition',
    failureTitle: '4. Thermal Damage & Catastrophic Ignition (Solid MnO₂ Tantalum Surge Failure)',
    symptomOnBoard:
      'Charred PCB fiberglass crater where a yellow/black SMD tantalum capacitor violently ignited during initial power-on or hot-plug.',
    rootCausePhysics:
      'High dI/dt inrush current through a microscopic fault in the Ta₂O₅ dielectric locally heats the solid MnO₂ cathode above 400°C; the MnO₂ reduces to Mn₂O₃ and releases free oxygen that burns the sintered tantalum anode pellet.',
    diagnosticProcedure: [
      'Inspect input hot-plug path for lack of series resistance or soft-start inductance.',
      'Check BOM voltage rating vs. rail voltage (< 50% derating is a prime suspect).',
    ],
    preventionDesignRule:
      'Derate solid MnO₂ tantalum voltage by at least 50% (use ≥ 25 V rating on 12 V rail), add ≥ 1 Ω/V series impedance, or switch to Conductive Polymer Tantalum (KO-CAP) or MLCC.',
  },
  {
    id: 'fm-cap-05-open-circuit-failure',
    failureTitle: '5. Open-Circuit Failure (Foil-Tab Separation or Metallised Film Clearing)',
    symptomOnBoard:
      'Complete loss of filtering (100% rectifier ripple), loss of AC signal coupling between stages, or motor-run auxiliary winding dead.',
    rootCausePhysics:
      'High peak pulse currents melt the internal lead-tab weld inside an electrolytic/film capacitor, or repeated self-healing clearing events in a metallised polypropylene capacitor erode the electrode connection until capacitance drops to zero.',
    diagnosticProcedure: [
      'Out-of-circuit LCR/DMM capacitance measurement reads < 5% of nominal rating (or pF of stray lead capacitance).',
    ],
    preventionDesignRule:
      'For high-pulse dV/dt snubber and resonant circuits, specify film/foil or double-metallised polypropylene capacitors rated for the exact V/µs slew rate.',
  },
  {
    id: 'fm-cap-06-excessive-dc-leakage',
    failureTitle: '6. Excessive DC Leakage Current & Insulation Breakdown',
    symptomOnBoard:
      'Coin-cell or supercapacitor backup drains in hours instead of months; audio coupling stage shifts the downstream transistor/op-amp DC bias into clipping; timing circuit never reaches comparator threshold.',
    rootCausePhysics:
      'Electrochemical degradation of the Al₂O₃ oxide layer after years in unpowered storage, moisture ingress into cracked ceramic/film packages, or solder flux contamination across high-impedance SMD pads.',
    diagnosticProcedure: [
      'Apply rated DC voltage V_R through a 10 kΩ series resistor for 2 minutes and measure the voltage drop across the 10 kΩ resistor (I_leak = V_R10k / 10 kΩ).',
    ],
    preventionDesignRule:
      'Use C0G or Polypropylene film (R_ins > 10 GΩ) in high-impedance timing, sensor, and coupling nodes, and thoroughly clean no-clean flux residues.',
  },
  {
    id: 'fm-cap-07-dielectric-breakdown-overvoltage',
    failureTitle: '7. High-Voltage Dielectric Breakdown & Arcing',
    symptomOnBoard:
      'Capacitor passes low-voltage DMM test (< 1 V) on the bench, but arcs internally or trips overcurrent protection as soon as operating voltage (> 50 V–400 V) is applied.',
    rootCausePhysics:
      'Electric field E = V/d exceeds dielectric breakdown strength at a microscopic void or thinned region, creating a carbonized conductive track that only breaks over above the partial-discharge inception voltage.',
    diagnosticProcedure: [
      'Perform a current-limited high-voltage DC insulation resistance test at the capacitor’s rated working voltage V_R.',
    ],
    preventionDesignRule:
      'Use series capacitor strings with balancing resistors for > 400 V DC and certified Class X1/X2 or Y1/Y2 parts for AC mains.',
  },
  {
    id: 'fm-cap-08-class2-dc-bias-capacitance-collapse',
    failureTitle: '8. Ferroelectric DC-Bias Capacitance Collapse & Piezoelectric Singing',
    symptomOnBoard:
      'Buck converter or LDO oscillates at high DC input voltage, cutoff frequency shifts 3× higher than calculated, or board emits an audible high-pitched whine during PWM dimming.',
    rootCausePhysics:
      'High DC electric field locks barium titanate (BaTiO₃) domains in tiny 0402/0603 X5R/X7R/Y5V packages (losing up to 75% of C), while the converse piezoelectric effect mechanically vibrates the PCB at audio frequencies.',
    diagnosticProcedure: [
      'Check manufacturer DC-bias C(V) curves for the exact part number and package code.',
      'Replace suspect 0402/0603 part with a larger 1206/1210 50V X7R, C0G, or polymer capacitor and observe stability.',
    ],
    preventionDesignRule:
      'Always size Class 2 MLCCs using effective capacitance at operating bias V_DC from manufacturer curves, never nominal zero-bias capacitance.',
  },
];

// ============================================================================
// PART 10: 8 BENCH TROUBLESHOOTING SCENARIOS
// ============================================================================
export const CAPACITOR_TROUBLESHOOTING_GUIDE: ComponentTroubleshootingStep[] = [
  {
    id: 'tr-cap-01-smps-hiccup-normal-dmm',
    scenario: '1. SMPS Outputs 5 V Unloaded but Resets / Hiccups Under 1 A Load (Output Cap Reads 450 µF on DMM)',
    observedMeasurement: 'DMM capacitance reads 450 µF (nominal 470 µF), but oscilloscope shows 3.8 Vpp switching spikes on the 5 V rail.',
    suspectedFault: 'Dried-out output electrolytic capacitor with severely elevated 100 kHz ESR (> 1.5 Ω instead of < 0.05 Ω).',
    verificationSteps: [
      'Test the capacitor with a 100 kHz ESR meter in-circuit or out-of-circuit.',
      'Check if temporarily tacking a low-ESR 100 µF polymer or 22 µF X7R MLCC in parallel eliminates the 3.8 Vpp spikes.',
    ],
    correctiveAction: 'Replace with a 105°C low-ESR electrolytic or solid conductive polymer capacitor.',
  },
  {
    id: 'tr-cap-02-dead-short-3v3-rail',
    scenario: '2. Microcontroller Board 3.3 V Rail Measures 0.4 Ω to GND with 25 Parallel Decoupling MLCCs',
    observedMeasurement: 'Every 100 nF and 10 µF capacitor on the 3.3 V bus reads 0.4 Ω in-circuit because they are all connected in parallel.',
    suspectedFault: 'A single board-flex-cracked 10 µF 0805 or 100 nF 0603 MLCC has shorted internally.',
    verificationSteps: [
      'Do NOT desolder all 25 capacitors! Inject 1.0 V DC current-limited to 0.8 A from a bench supply into the 3.3 V rail.',
      'Inspect the board with a thermal camera (or isopropyl alcohol evaporation film) to pinpoint the single heating capacitor.',
    ],
    correctiveAction: 'Remove the cracked MLCC, inspect pad orientation near board edges/mounting holes, and replace with a soft-termination X7R part.',
  },
  {
    id: 'tr-cap-03-crystal-wont-oscillate',
    scenario: '3. STM32 / ATmega Crystal Oscillator Fails to Start or Runs 400 ppm Slow',
    observedMeasurement: 'Touching the crystal pin with a 10× oscilloscope probe either kills oscillation or makes a dead oscillator suddenly start.',
    suspectedFault: 'Incorrect load capacitors C_L1, C_L2 (e.g., 100 nF decoupling caps accidentally populated instead of 18 pF C0G, or missing load caps).',
    verificationSteps: [
      'Inspect BOM and measure removed C_L1/C_L2 on a 1 MHz LCR bridge.',
      'Compute C_ext = 2(C_L - C_stray) from the crystal datasheet.',
    ],
    correctiveAction: 'Populate matched 0402/0603 C0G/NP0 ±2% capacitors of the exact calculated picofarad value.',
  },
  {
    id: 'tr-cap-04-linear-psu-100hz-hum',
    scenario: '4. Linear 12 V Power Supply Exhibits 1.5 Vpp Sawtooth Hum at 100 Hz (or 50 Hz) on Regulated Output',
    observedMeasurement: 'Oscilloscope on pre-regulator reservoir capacitor shows deep valleys dropping to +11.2 V below the 14.5 V regulator dropout threshold.',
    suspectedFault: 'Reservoir electrolytic C_bulk has lost capacitance (if 100 Hz ripple) OR one bridge rectifier diode is open (if 50 Hz ripple).',
    verificationSteps: [
      'Measure the exact period of the sawtooth ripple on the oscilloscope: 10 ms (100 Hz) = full-wave bridge intact but C_bulk dried out; 20 ms (50 Hz) = half-wave rectification due to open bridge diode.',
    ],
    correctiveAction: 'Replace C_bulk (and open bridge diode if 50 Hz ripple was observed) with ≥ 2,200 µF 35V 105°C electrolytic.',
  },
  {
    id: 'tr-cap-05-audio-preamp-distortion-dc-shift',
    scenario: '5. Second Stage of Audio Amplifier Is Clipped Near the Supply Rail with Loud Pop When Turning Volume',
    observedMeasurement: 'DMM shows +5.8 V DC on BOTH sides of the inter-stage coupling capacitor (should be +6.0 V on collector side and +1.5 V on base side).',
    suspectedFault: 'DC leakage or short-circuit in the inter-stage coupling capacitor C_couple.',
    verificationSteps: [
      'Lift the output lead of C_couple and measure DC voltage on the open capacitor lead—any steady DC voltage indicates capacitor leakage.',
    ],
    correctiveAction: 'Replace with a non-polarised metallised polypropylene or polyester film capacitor.',
  },
  {
    id: 'tr-cap-06-opamp-integrator-rail-saturation',
    scenario: '6. Op-Amp Integrator Output Ramps Immediately to -12 V Supply Rail Even with 0 V Input',
    observedMeasurement: 'Output pins at -11.8 V within 2 seconds of releasing reset switch.',
    suspectedFault: 'Missing parallel DC feedback resistor R_f across integrating capacitor C_int, or leaky C_int.',
    verificationSteps: [
      'Check schematic for DC feedback path around C_int; op-amp input offset voltage V_OS and bias current I_B integrate continuously without R_f.',
    ],
    correctiveAction: 'Add R_f ≥ 10 · R_in in parallel with C_int (or an active reset MOSFET switch for gated integration) and use a low-DA polypropylene capacitor.',
  },
  {
    id: 'tr-cap-07-esp32-wifi-brownout',
    scenario: '7. ESP32 Boards Reset with "Brownout Detector Was Triggered" Whenever Wi-Fi Connects',
    observedMeasurement: 'Oscilloscope on 3.3 V pin shows a 40 µs downward spike to 2.2 V during RF TX calibration burst.',
    suspectedFault: 'Insufficient low-ESR bulk decoupling capacitance on the 3.3 V rail.',
    verificationSteps: [
      'Trigger oscilloscope in Normal/Single mode at 2.60 V falling edge on the 3.3 V pin during boot.',
    ],
    correctiveAction: 'Solder a 100 µF 10V low-ESR polymer/tantalum capacitor + 10 µF 0805 X7R MLCC directly across the ESP32 3V3 and GND pins.',
  },
  {
    id: 'tr-cap-08-motor-capacitor-overheating',
    scenario: '8. Single-Phase Induction Motor Hums Loudly, Fails to Start, or Swells Its Run Capacitor',
    observedMeasurement: 'Motor shaft spins only if pushed by hand; run capacitor reads 1.2 µF instead of printed 15 µF.',
    suspectedFault: 'Metallised polypropylene motor-run capacitor has lost capacitance through progressive self-healing clearing.',
    verificationSteps: [
      'Isolate mains power, discharge the capacitor terminals with an insulated resistor tool, disconnect wires, and measure µF on an LCR/DMM meter.',
    ],
    correctiveAction: 'Replace with an exact-microfarad UL-listed 370 VAC or 440 VAC continuous-duty polypropylene motor-run capacitor.',
  },
];

// ============================================================================
// PART 11: 10 SAFE PRACTICAL LABORATORY EXPERIMENTS
// ============================================================================
export const CAPACITOR_PRACTICAL_PROJECTS: ComponentPracticalProject[] = [
  {
    id: 'proj-cap-01-rc-charging-curve',
    projectNumber: 1,
    title: 'Experiment 1: Charge a Capacitor Through a Resistor & Plot 1τ–5τ Exponential Milestones',
    difficulty: 'Foundation',
    estimatedMinutes: 25,
    objective:
      'Build a safe 9 V / 10 V DC series RC charging circuit (τ = 10.0 s), measure v_C(t) every 2 seconds with a 10 MΩ DMM and stopwatch, and verify the theoretical 63.2% (1τ) and 99.3% (5τ) milestones.',
    billOfMaterials: [
      { item: 'Isolated DC Bench Supply or 9V Battery', quantity: '1', spec: '10.0 V DC (current limited to 50 mA)' },
      { item: 'Electrolytic Capacitor C1', quantity: '1', spec: '1,000 µF, 25 V DC (Measure exact C first on LCR/DMM)' },
      { item: 'Metal Film Resistor R1', quantity: '1', spec: '10.0 kΩ ±1%, 0.25 W' },
      { item: 'SPDT Toggle or Push Switch SW1', quantity: '1', spec: 'Selects Charge (+10 V) vs Reset (0 V via 100 Ω)' },
    ],
    schematicSummary:
      '+10.0 V Supply → SW1 → Series R1 (10.0 kΩ) → Node V_C → C1 (1,000 µF, + lead at V_C, - lead at GND). Connect 10 MΩ DMM across C1.',
    designCalculations: [
      'Nominal Time Constant: τ = R1 × C1 = 10,000 Ω × 0.001 F = 10.0 seconds.',
      'Expected Voltage at t = 1τ (10 s): v_C(10 s) = 10.0 × (1 - e^-1) = 6.32 V.',
      'Expected Voltage at t = 3τ (30 s): v_C(30 s) = 10.0 × (1 - e^-3) = 9.50 V.',
      'Expected Voltage at t = 5τ (50 s): v_C(50 s) = 10.0 × (1 - e^-5) = 9.93 V.',
    ],
    stepByStepBuild: [
      'Measure the actual capacitance of C1 before insertion (e.g. if C1 = 940 µF, your true τ = 9.40 s).',
      'Discharge C1 completely to 0.00 V through a 100 Ω resistor before starting.',
      'Flip SW1 to the +10.0 V position at t = 0 s and record DMM voltage at 5 s, 10 s, 20 s, 30 s, 40 s, and 50 s.',
    ],
    testAndVerificationMeasurements: [
      { measurement: 'Capacitor Voltage at t = 1τ', expectedRange: '6.10 V to 6.50 V (63.2% of V_S)', meterSetup: 'DMM DC Volts across C1' },
      { measurement: 'Capacitor Voltage at t = 5τ', expectedRange: '9.85 V to 9.96 V (> 99% of V_S)', meterSetup: 'DMM DC Volts across C1' },
    ],
    safetyPrecautions: [
      'Use only a low-voltage isolated DC supply (≤ 12 V DC). Verify electrolytic capacitor negative stripe connects to 0 V GND.',
    ],
  },
  {
    id: 'proj-cap-02-rc-discharging-curve',
    projectNumber: 2,
    title: 'Experiment 2: Measure Capacitor Exponential Discharge & Verify Bleeder Safety Time',
    difficulty: 'Foundation',
    estimatedMinutes: 20,
    objective:
      'Observe the exponential decay v_C(t) = V_0·e^(-t/RC) as the charged 1,000 µF capacitor discharges through a 10.0 kΩ resistor, and verify how parallel DMM input resistance (10 MΩ) slightly accelerates long-time-constant discharges.',
    billOfMaterials: [
      { item: 'Electrolytic Capacitor C1', quantity: '1', spec: '1,000 µF, 25 V DC' },
      { item: 'Discharge Resistor R_bleed', quantity: '1', spec: '10.0 kΩ ±1%, 0.25 W' },
      { item: '10 MΩ Digital Multimeter', quantity: '1', spec: 'DC Volts mode' },
    ],
    schematicSummary:
      'Charged C1 (V_0 = 10.0 V) connected in parallel with R_bleed (10.0 kΩ) when SW1 opens the supply.',
    designCalculations: [
      'Discharge Time Constant: τ = 10.0 kΩ × 1,000 µF = 10.0 s.',
      'At t = 1τ (10 s): v_C(10 s) = 10.0 × e^-1 = 3.68 V (36.8% remaining).',
      'At t = 2.303τ (23.0 s): v_C = 1.00 V (10% remaining).',
      'At t = 5τ (50 s): v_C = 0.067 V (< 1% remaining).',
    ],
    stepByStepBuild: [
      'Charge C1 to exactly 10.00 V DC.',
      'Disconnect the supply so C1 discharges solely through R_bleed (and the 10 MΩ DMM) at t = 0 s.',
      'Log v_C(t) at 10 s, 20 s, 30 s, and 50 s.',
    ],
    testAndVerificationMeasurements: [
      { measurement: 'Voltage at t = 1τ (10 s)', expectedRange: '3.55 V to 3.80 V', meterSetup: 'DMM DC Volts' },
      { measurement: 'Voltage at t = 5τ (50 s)', expectedRange: '< 0.10 V', meterSetup: 'DMM DC Volts' },
    ],
    safetyPrecautions: [
      'Never discharge capacitors by shorting leads directly with metal tools; always use a current-limiting resistor.',
    ],
  },
  {
    id: 'proj-cap-03-oscilloscope-rc-waveforms',
    projectNumber: 3,
    title: 'Experiment 3: Observe RC Voltage & Current Waveforms Under Square and Triangle Wave Excitation',
    difficulty: 'Foundation',
    estimatedMinutes: 30,
    objective:
      'Drive a 1.0 kΩ + 100 nF RC network (τ = 100 µs) with a 500 Hz square wave and triangle wave from a function generator, observing both exponential charging curves and I = C(dV/dt) derivative pulses on a dual-channel oscilloscope.',
    billOfMaterials: [
      { item: 'Metal Film Resistor R1', quantity: '1', spec: '1.00 kΩ ±1%' },
      { item: 'Film or C0G Capacitor C1', quantity: '1', spec: '100 nF (0.1 µF) ±5%' },
      { item: 'Function Generator & 2-Ch Oscilloscope', quantity: '1', spec: '0–5 Vpp Square & Triangle wave at 500 Hz' },
    ],
    schematicSummary:
      'Function Generator Out → R1 (1.0 kΩ) → Node V_C → C1 (100 nF) → GND. Scope Ch1 on Generator Out, Ch2 on V_C (Math Ch1 - Ch2 shows resistor current!).',
    designCalculations: [
      'Time Constant: τ = 1.0 kΩ × 100 nF = 100 µs (5τ = 500 µs, which fits inside the 1,000 µs half-period of a 500 Hz square wave).',
      '10%–90% Rise Time: t_r = 2.197 × 100 µs = 220 µs.',
    ],
    stepByStepBuild: [
      'Set the function generator to a 0 V to 5.0 V square wave at 500 Hz (period T = 2.0 ms, half-period = 1.0 ms = 10τ).',
      'Connect Scope Ch1 to the input and Ch2 across C1; enable Scope Math (Ch1 - Ch2) to display the voltage across R1 (proportional to capacitor current i_C).',
      'Use oscilloscope cursors to measure the 10% to 90% rise time on Ch2 and verify t_r ≈ 220 µs.',
    ],
    testAndVerificationMeasurements: [
      { measurement: '10%–90% Rise Time on Ch2', expectedRange: '205 µs to 235 µs', meterSetup: 'Oscilloscope Time Cursors' },
      { measurement: 'Math (Ch1 - Ch2) Current Pulse Peak', expectedRange: '±5.0 V peak decaying to 0 V in 500 µs', meterSetup: 'Scope Math Channel' },
    ],
    safetyPrecautions: [
      'Ensure the function generator ground clip and oscilloscope probe ground clips are connected to the same 0 V reference node!',
    ],
  },
  {
    id: 'proj-cap-04-compare-ceramic-vs-electrolytic',
    projectNumber: 4,
    title: 'Experiment 4: Compare Class 2 Ceramic (DC-Bias Loss) vs. C0G/Film & Electrolytic Behavior',
    difficulty: 'Intermediate',
    estimatedMinutes: 30,
    objective:
      'Measure how a tiny 0603 X5R/Y5V ceramic capacitor loses over 50% of its effective capacitance when biased from 0 V to 12 V DC, while a Polypropylene film or C0G capacitor remains rock-solid.',
    billOfMaterials: [
      { item: 'Class 2 Ceramic Capacitor C_X5R', quantity: '1', spec: '1.0 µF 16V 0603 X5R (or Y5V)' },
      { item: 'Polypropylene Film Capacitor C_film', quantity: '1', spec: '1.0 µF 50V Metallised Polypropylene' },
      { item: 'Series Resistor R_s & DC Blocking Cap C_blk', quantity: '1 set', spec: 'R_s = 1.0 kΩ, C_blk = 10 µF Film' },
    ],
    schematicSummary:
      'Bias Tee Test Circuit: 0–12 V Variable DC Supply through 10 kΩ bias resistor onto Capacitor Under Test (CUT), excited by a 100 mVpp 1 kHz AC sine wave through R_s = 1.0 kΩ.',
    designCalculations: [
      'At 0 V DC bias, both 1.0 µF capacitors have X_C(1 kHz) = 159 Ω, forming an AC divider with R_s = 1.0 kΩ.',
      'At 12.0 V DC bias, a typical 0603 X5R capacitor of this class drops illustratively to ~0.35 µF (X_C rises to 455 Ω), causing the AC signal amplitude across the CUT to more than double! The exact drop is part-specific (no specific part is named) — in this experiment you measure your own part’s actual value instead of trusting any published percentage.',
    ],
    stepByStepBuild: [
      'Measure the 1 kHz AC voltage across C_film at V_DC = 0 V and V_DC = 12.0 V.',
      'Repeat the exact test for the 0603 X5R capacitor at V_DC = 0 V, 5 V, 9 V, and 12 V and compute C_eff(V) from X_C.',
    ],
    testAndVerificationMeasurements: [
      { measurement: 'Polypropylene Film ΔC from 0 V to 12 V', expectedRange: '< 0.5% change', meterSetup: 'AC Vrms on Scope/DMM' },
      { measurement: '0603 16V X5R ΔC from 0 V to 12 V', expectedRange: '-45% to -75% capacitance drop (illustrative range for this class/package — your measured value is part-specific)', meterSetup: 'AC Vrms on Scope/DMM' },
    ],
    safetyPrecautions: [
      'Keep AC test signal small (≤ 100 mVrms) so you measure small-signal incremental capacitance at the DC operating point.',
    ],
  },
  {
    id: 'proj-cap-05-low-voltage-rectifier-filter',
    projectNumber: 5,
    title: 'Experiment 5: Build a Safe Low-Voltage Full-Wave Bridge Rectifier & Smoothing Filter',
    difficulty: 'Foundation',
    estimatedMinutes: 30,
    objective:
      'Construct a full-wave bridge rectifier driven by a safe isolated 9 Vrms / 12 Vrms AC wall transformer and observe the transformation from raw pulsating DC to smooth filtered DC.',
    billOfMaterials: [
      { item: 'Isolated Low-Voltage AC Wall Adapter', quantity: '1', spec: '9 Vrms or 12 Vrms AC output (No exposed mains!)' },
      { item: 'Silicon Rectifier Diodes D1–D4', quantity: '4', spec: '1N4007 (1 A, 1000 V)' },
      { item: 'Smoothing Capacitor C1', quantity: '1', spec: '470 µF, 35 V Electrolytic' },
      { item: 'Load Resistor R_load', quantity: '1', spec: '220 Ω, 2 W Metal Oxide' },
    ],
    schematicSummary:
      'Isolated 12 VAC → D1–D4 Full-Wave Bridge → C1 (470 µF 35V) || R_load (220 Ω, I_load ≈ 65 mA).',
    designCalculations: [
      'Peak Rectified Voltage: V_pk = 12√2 - 1.4 = 15.57 V.',
      'Expected 100 Hz Ripple with 470 µF at 65 mA: ΔV_pp ≈ 0.065 A / (100 Hz × 470 µF) = 1.38 Vpp.',
    ],
    stepByStepBuild: [
      'First observe the unfiltered full-wave rectified waveform across R_load WITHOUT C1 installed (100/120 Hz arches dropping to 0 V).',
      'Power off, install C1 = 470 µF (observing polarity!), power on, and measure DC voltage and AC-coupled sawtooth ripple.',
    ],
    testAndVerificationMeasurements: [
      { measurement: 'Unfiltered Output (No C1)', expectedRange: '0 V to 15.5 V pulsating arches (100% ripple)', meterSetup: 'Scope DC Coupled' },
      { measurement: 'Filtered Output with 470 µF', expectedRange: '~14.8 V DC with ~1.4 Vpp 100/120 Hz sawtooth ripple', meterSetup: 'Scope AC Coupled' },
    ],
    safetyPrecautions: [
      'MANDATORY SAFETY RULE: Use ONLY an enclosed, UL-listed low-voltage AC wall-wart transformer (9–12 VAC). Never wire exposed 120V/230V AC mains on a breadboard!',
    ],
  },
  {
    id: 'proj-cap-06-compare-ripple-capacitances',
    projectNumber: 6,
    title: 'Experiment 6: Quantify Ripple Voltage Reduction Across 100 µF, 470 µF & 2,200 µF Reservoir Capacitors',
    difficulty: 'Intermediate',
    estimatedMinutes: 25,
    objective:
      'Using the safe low-voltage bridge rectifier from Experiment 5, substitute 100 µF, 470 µF, and 2,200 µF reservoir capacitors and verify the inverse law ΔV_ripple ∝ 1/C and the narrowing of diode charging current pulses.',
    billOfMaterials: [
      { item: 'Electrolytic Capacitors', quantity: '3', spec: '100 µF 35V, 470 µF 35V, and 2,200 µF 35V' },
      { item: 'Current-Sense Resistor R_sense', quantity: '1', spec: '1.0 Ω, 1 W in series with capacitor positive lead' },
    ],
    schematicSummary:
      'Same bridge rectifier as Experiment 5 with R_sense = 1.0 Ω in series with C_bulk to view charging current spikes I_cap = V_Rsense / 1 Ω.',
    designCalculations: [
      'At I_load = 65 mA and f_ripple = 100 Hz: C = 100 µF → ΔV ≈ 6.5 Vpp; C = 470 µF → ΔV ≈ 1.38 Vpp; C = 2,200 µF → ΔV ≈ 0.30 Vpp.',
    ],
    stepByStepBuild: [
      'Measure peak-to-peak ripple voltage ΔV_pp and peak charging current pulse I_pk for each of the three capacitors.',
    ],
    testAndVerificationMeasurements: [
      { measurement: 'Ripple Voltage with 100 µF vs 2,200 µF', expectedRange: '~6.0 Vpp (100 µF) dropping to ~0.30 Vpp (2,200 µF)', meterSetup: 'Scope AC Coupled' },
      { measurement: 'Peak Charging Current Spike', expectedRange: 'Increases and narrows as C increases from 100 µF to 2,200 µF', meterSetup: 'Scope across 1 Ω R_sense' },
    ],
    safetyPrecautions: [
      'Discharge each capacitor through R_load before swapping capacitors on the breadboard.',
    ],
  },
  {
    id: 'proj-cap-07-rc-lowpass-filter-sweep',
    projectNumber: 7,
    title: 'Experiment 7: Build & Frequency-Sweep a Passive First-Order RC Low-Pass Filter',
    difficulty: 'Foundation',
    estimatedMinutes: 25,
    objective:
      'Construct a 1.00 kHz passive RC low-pass filter (R = 1.59 kΩ, C = 100 nF), measure gain (dB) and phase shift (degrees) from 100 Hz to 100 kHz, and verify the -3.01 dB, -45° corner point and -20 dB/decade roll-off.',
    billOfMaterials: [
      { item: 'Metal Film Resistor R1', quantity: '1', spec: '1.58 kΩ or 1.60 kΩ ±1%' },
      { item: 'C0G or Polypropylene Capacitor C1', quantity: '1', spec: '100 nF ±5%' },
    ],
    schematicSummary:
      'Sine Generator (2.0 Vpp) → Series R1 (1.59 kΩ) → Output V_out → Shunt C1 (100 nF) to GND.',
    designCalculations: [
      'f_c = 1 / (2π × 1590 Ω × 100 nF) = 1,001 Hz.',
      'At f = 1.0 kHz: V_out = 0.707 × 2.0 Vpp = 1.414 Vpp (-3.01 dB), Phase lag φ = -45.0°.',
      'At f = 10.0 kHz: V_out = 0.100 × 2.0 Vpp = 0.200 Vpp (-20.0 dB), Phase lag φ = -84.3°.',
    ],
    stepByStepBuild: [
      'Apply a 2.00 Vpp sine wave to the input and measure V_out,pp and time delay Δt between Ch1 and Ch2 at 100 Hz, 1 kHz, 10 kHz, and 100 kHz.',
    ],
    testAndVerificationMeasurements: [
      { measurement: 'Output Amplitude at 1.0 kHz', expectedRange: '1.38 Vpp to 1.45 Vpp (-3.0 dB)', meterSetup: '2-Ch Oscilloscope (10× Probes)' },
      { measurement: 'Output Amplitude at 10.0 kHz', expectedRange: '0.19 Vpp to 0.21 Vpp (-20 dB)', meterSetup: '2-Ch Oscilloscope' },
    ],
    safetyPrecautions: [
      'Use 10× oscilloscope probes (10 MΩ || ~12 pF) so probe impedance does not load the 1.59 kΩ filter.',
    ],
  },
  {
    id: 'proj-cap-08-rc-highpass-filter-sweep',
    projectNumber: 8,
    title: 'Experiment 8: Build & Sweep a Passive RC High-Pass Filter & DC Blocking Coupler',
    difficulty: 'Foundation',
    estimatedMinutes: 25,
    objective:
      'Swap the positions of R and C from Experiment 7 (Series C = 100 nF, Shunt R = 1.59 kΩ), add a +3.0 V DC offset to the input sine wave, and verify complete DC blocking alongside a 1.00 kHz high-pass response (+45° phase lead at f_c).',
    billOfMaterials: [
      { item: 'Polypropylene / C0G Capacitor C1', quantity: '1', spec: '100 nF ±5%' },
      { item: 'Metal Film Resistor R1', quantity: '1', spec: '1.59 kΩ ±1%' },
    ],
    schematicSummary:
      'Sine Generator (2.0 Vpp + 3.0 V DC Offset) → Series C1 (100 nF) → Output V_out → Shunt R1 (1.59 kΩ) to GND.',
    designCalculations: [
      'DC Gain H(0) = 0 (Output average DC voltage = 0.00 V despite +3.0 V DC input offset).',
      'At f = 1.0 kHz: V_out = 1.414 Vpp (-3.01 dB), Phase lead φ = +45.0°.',
      'At f = 10.0 kHz: V_out = 1.99 Vpp (-0.04 dB), Phase lead φ = +5.7°.',
    ],
    stepByStepBuild: [
      'Measure DC voltage at the input (+3.0 V) and output (0.00 V) with a DMM.',
      'Sweep frequency from 100 Hz to 20 kHz and verify +20 dB/decade low-frequency slope and +45° phase lead at 1.0 kHz.',
    ],
    testAndVerificationMeasurements: [
      { measurement: 'Output DC Offset', expectedRange: '0.00 V ± 2 mV (Complete DC blocking)', meterSetup: 'DMM DC Volts' },
      { measurement: 'Phase Angle at 1.0 kHz', expectedRange: '+43° to +47° (Output leads Input)', meterSetup: 'Oscilloscope Phase Measurement' },
    ],
    safetyPrecautions: [
      'Low-voltage signal circuit (< 10 V); standard bench ESD precautions apply.',
    ],
  },
  {
    id: 'proj-cap-09-digital-ic-decoupling-demo',
    projectNumber: 9,
    title: 'Experiment 9: Observe Digital IC Power-Rail Ringing Without vs. With a Local 100 nF Decoupling Capacitor',
    difficulty: 'Intermediate',
    estimatedMinutes: 30,
    objective:
      'Power a 74HC14 Schmitt-trigger inverter oscillator through 20 cm breadboard power jumper wires (adding ~200 nH supply loop inductance) and observe the dramatic reduction in VDD rail ringing when a 100 nF ceramic decoupling capacitor is placed directly across the IC’s VCC and GND pins.',
    billOfMaterials: [
      { item: '74HC14 Hex Schmitt-Trigger Inverter IC', quantity: '1', spec: 'DIP-14 CMOS Logic IC on +5.0 V' },
      { item: 'Decoupling Capacitor C_dec', quantity: '1', spec: '100 nF 50V Ceramic (short leads directly across Pin 14 and Pin 7)' },
      { item: 'Oscillator Timing Parts & Load', quantity: '1 set', spec: 'R = 1 kΩ, C = 470 pF (~1.5 MHz), driving 100 Ω || 100 pF load' },
    ],
    schematicSummary:
      '+5.0 V Bench Supply via 20 cm leads → 74HC14 Pin 14 (VCC) and Pin 7 (GND). Gate 1 configured as 1.5 MHz relaxation oscillator driving Gates 2–6 in parallel into a capacitive load.',
    designCalculations: [
      'Without C_dec, CMOS totem-pole output transitions draw ~80 mA in 4 ns (dI/dt = 20 A/µs) through L_wire ≈ 200 nH, giving an inductive spike term L·(dI/dt) = 200 nH × 20 A/µs = 4.0 V. That 4.0 V is the instantaneous spike drive, not the sustained ringing amplitude: the observed rail ringing measured below is 0.8 Vpp to 2.0 Vpp, lower because the spike is a brief transient into the rail’s capacitance and losses.',
      'With C_dec = 100 nF placed directly across Pins 14 and 7, rail droop drops below 80 mVpp.',
    ],
    stepByStepBuild: [
      'Probe Pin 14 (VCC) relative to Pin 7 (GND) using a short spring-ground probe clip WITHOUT C_dec installed and capture the supply rail ringing.',
      'Insert C_dec (100 nF ceramic) directly across Pin 14 and Pin 7 over the top of the IC and capture the cleaned-up VDD rail.',
    ],
    testAndVerificationMeasurements: [
      { measurement: 'VDD Rail Ringing Without C_dec', expectedRange: '0.8 Vpp to 2.0 Vpp high-frequency spikes on every clock edge', meterSetup: 'Scope 10× Probe with Tip-Spring Ground' },
      { measurement: 'VDD Rail Ringing With Local 100 nF C_dec', expectedRange: '< 100 mVpp (8× to 15× reduction)', meterSetup: 'Scope 10× Probe with Tip-Spring Ground' },
    ],
    safetyPrecautions: [
      'Limit 5.0 V bench supply current to 150 mA to protect the 74HC14 against accidental wiring shorts.',
    ],
  },
  {
    id: 'proj-cap-10-indirect-reactance-measurement',
    projectNumber: 10,
    title: 'Experiment 10: Measure Capacitive Reactance X_C = 1/(2πfC) & Unknown Capacitance Indirectly',
    difficulty: 'Intermediate',
    estimatedMinutes: 25,
    objective:
      'Determine capacitive reactance X_C and calculate an unknown capacitance C_x using only a function generator, a precision 1.00 kΩ sense resistor, and an AC voltmeter/oscilloscope across three frequencies (200 Hz, 1.0 kHz, and 5.0 kHz).',
    billOfMaterials: [
      { item: 'Precision Current-Sense Resistor R_sense', quantity: '1', spec: '1.00 kΩ ±0.1% or ±1%' },
      { item: 'Unknown Film Capacitor C_x', quantity: '1', spec: 'Nominal 47 nF to 220 nF (label taped over)' },
    ],
    schematicSummary:
      'Sine Generator (V_gen = 4.00 Vpp) → Unknown Capacitor C_x → Node V_R → R_sense (1.00 kΩ) → GND.',
    designCalculations: [
      'Series current magnitude: I_rms = V_R / R_sense.',
      'Capacitor voltage magnitude (since V_C and V_R are 90° out of phase!): V_C = √(V_gen² - V_R²).',
      'Measured Reactance: X_C = V_C / I_rms = R_sense · √((V_gen / V_R)² - 1), and C_x = 1 / (2π f X_C).',
    ],
    stepByStepBuild: [
      'Set the sine wave generator to f = 1,000 Hz at V_gen = 4.00 Vpp.',
      'Measure V_gen and V_R with the oscilloscope, compute X_C using the 90° quadrature relation V_C = √(V_gen² - V_R²), and solve for C_x.',
      'Repeat at 200 Hz (verify X_C is 5× larger) and 5,000 Hz (verify X_C is 5× smaller).',
    ],
    testAndVerificationMeasurements: [
      { measurement: 'Reactance Scaling Ratio X_C(200 Hz) / X_C(1 kHz)', expectedRange: '4.90 to 5.10 (Exact inverse proportionality to f)', meterSetup: 'Oscilloscope Vpp Ratio' },
      { measurement: 'Calculated Capacitance C_x vs LCR Meter', expectedRange: 'Within ±3% of true LCR bridge reading', meterSetup: 'Calculation vs LCR Verification' },
    ],
    safetyPrecautions: [
      'Remember that in a series RC circuit, V_gen ≠ V_C + V_R algebraically; you MUST use quadrature vector addition V_gen = √(V_C² + V_R²)!',
    ],
  },
];

// ============================================================================
// PART 14: 16-QUESTION FINAL ASSESSMENT QUIZ BANK
// ============================================================================
export const CAPACITOR_QUIZ_BANK: ComponentQuizQuestion[] = [
  {
    id: 'quiz-cap-01',
    lessonId: 'comp-cap-lesson-01',
    question:
      '1. [Beginner — Fundamental Physics] Why can the voltage across an ideal capacitor NOT jump instantaneously in zero time (Δt = 0)?',
    options: [
      'Because the metal leads have skin-effect resistance at DC.',
      'Because I = C(dV/dt); an instantaneous voltage step (dV/dt → ∞) would require infinite current from the circuit.',
      'Because the dielectric becomes a superconductor during voltage changes.',
      'Because stored energy E = ½LI² opposes changes in current.',
    ],
    correctIndex: 1,
    explanation:
      'From Q = CV, differentiating with respect to time gives i_C(t) = C(dv_C/dt). Changing v_C by a finite amount ΔV in zero time (Δt → 0) requires infinite current, which no physical source can supply.',
    formulaReferenceLatex: 'i_C(t) = C \\frac{dv_C(t)}{dt}',
  },
  {
    id: 'quiz-cap-02',
    lessonId: 'comp-cap-lesson-01',
    question:
      '2. [Beginner — Energy & Charge] If the DC voltage across a linear 100 µF capacitor is doubled from 10 V to 20 V, how do its stored charge Q and stored electrostatic energy E change?',
    options: [
      'Both Q and E double (2×).',
      'Q doubles (from 1 mC to 2 mC), while stored energy E quadruples (4×, from 5 mJ to 20 mJ).',
      'Q quadruples (4×), while E doubles (2×).',
      'Neither changes because capacitance C is fixed.',
    ],
    correctIndex: 1,
    explanation:
      'Charge is linear with voltage (Q = CV → 2×), whereas stored electrostatic energy is proportional to the square of voltage (E = ½CV² → 2² = 4×, jumping from 5 mJ to 20 mJ).',
    formulaReferenceLatex: 'Q = C V, \\qquad E = \\frac{1}{2} C V^2',
  },
  {
    id: 'quiz-cap-03',
    lessonId: 'comp-cap-lesson-02',
    question:
      '3. [Intermediate — Dielectric Physics] An engineer places a 10 µF, 16 V X5R ceramic capacitor in an 0603 package across a 12 V DC rail. Why might the circuit behave as if only ~2.5 µF is present (an illustrative figure for this class/package — exact retention is part-specific)?',
    options: [
      'X5R capacitors only function above 100 MHz.',
      'Class 2 ferroelectric BaTiO₃ dielectrics suffer severe DC-bias capacitance derating when operated under high electric field E = V/d.',
      '0603 packages are polarised and lose capacitance if installed backward.',
      'The capacitor has evaporated its liquid electrolyte.',
    ],
    correctIndex: 1,
    explanation:
      'Class 2 MLCCs (X7R, X5R, Y5V) use ferroelectric Barium Titanate whose domains lock under high DC electric fields (V/d), reducing small-signal capacitance by 50%–80% near rated voltage in small package sizes.',
    formulaReferenceLatex: 'C_{\\text{eff}}(V_{\\text{DC}}) = \\left.\\frac{dQ}{dV}\\right|_{V_{\\text{DC}}} \\ll C_{\\text{nom}}',
  },
  {
    id: 'quiz-cap-04',
    lessonId: 'comp-cap-lesson-02',
    question:
      '4. [Intermediate — Thermal Endurance] A 105°C-rated wet aluminium electrolytic capacitor has a datasheet endurance rating of L₀ = 2,000 hours at 105°C. Using the Arrhenius 10°C doubling law, what is its expected lifetime if operated at a core temperature of 65°C?',
    options: [
      '8,000 hours',
      '16,000 hours',
      '32,000 hours (3.65 years)',
      '64,000 hours',
    ],
    correctIndex: 2,
    explanation:
      'Temperature reduction is 105°C - 65°C = 40°C (four 10°C steps). Therefore L = 2,000 × 2^(40/10) = 2,000 × 16 = 32,000 hours.',
    formulaReferenceLatex: 'L = L_0 \\cdot 2^{\\frac{T_{\\text{rated}} - T_{\\text{core}}}{10^\\circ\\text{C}}} = 2000 \\times 2^4 = 32,000\\,\\text{h}',
  },
  {
    id: 'quiz-cap-05',
    lessonId: 'comp-cap-lesson-03',
    question:
      '5. [Critical Safety — Class X vs. Class Y] Which capacitor type MUST be used between AC Mains (Line/Neutral) and an accessible metal chassis or across the primary-to-secondary isolation barrier of a laptop charger?',
    options: [
      'Any 400 V DC general-purpose polyester film capacitor.',
      'A Class X2 safety capacitor, because X2 has the highest capacitance.',
      'An IEC 60384-14 certified Class Y (Y1 or Y2) safety capacitor, which is engineered to fail OPEN-CIRCUIT and limited in capacitance to restrict AC touch leakage current.',
      'An electrolytic capacitor rated for 450 V DC.',
    ],
    correctIndex: 2,
    explanation:
      'A short-circuit failure from Mains to Chassis or secondary ground electrifies the user with lethal mains voltage. Only Class Y (Y1/Y2) safety capacitors are designed and certified for line-to-earth / isolation-bridging fail-open safety.',
    formulaReferenceLatex: 'I_{\\text{touch}} = 2\\pi f_{\\text{mains}} C_Y V_{\\text{mains}}',
  },
  {
    id: 'quiz-cap-06',
    lessonId: 'comp-cap-lesson-03',
    question:
      '6. [Device Classification — Varactor Diodes] How does an electrically tuned Varactor (Varicap) diode differ fundamentally from an ordinary mechanical variable capacitor?',
    options: [
      'It uses a piezoelectric motor to move metal plates.',
      'It is a semiconductor PN junction operated strictly under reverse DC bias, where increasing reverse voltage widens the insulating depletion layer and decreases junction capacitance.',
      'It must be operated under forward bias above +0.7 V.',
      'Its capacitance increases linearly as reverse voltage increases.',
    ],
    correctIndex: 1,
    explanation:
      'A varactor diode is a reverse-biased semiconductor junction whose depletion width W(V_R) increases with reverse voltage V_R, reducing capacitance C_j(V_R) = C_j0 / (1 + V_R/V_bi)^γ.',
    formulaReferenceLatex: 'C_j(V_R) = \\frac{C_{j0}}{(1 + V_R / V_{\\text{bi}})^\\gamma}',
  },
  {
    id: 'quiz-cap-07',
    lessonId: 'comp-cap-lesson-04',
    question:
      '7. [Datasheet Interpretation — SRF & ESL] A 100 nF decoupling capacitor has Equivalent Series Inductance ESL = 0.60 nH and ESR = 15 mΩ (Self-Resonant Frequency f_SRF ≈ 20.5 MHz). How does this component behave at 100 MHz?',
    options: [
      'Its impedance is even lower than 15 mΩ because X_C keeps shrinking.',
      'It behaves as an inductor (X_L = 2πf·ESL > X_C) with rising impedance (+20 dB/decade) and +90° phase.',
      'It behaves as an open circuit with infinite resistance.',
      'Its capacitance multiplies by 5×.',
    ],
    correctIndex: 1,
    explanation:
      'Above f_SRF = 1/(2π√(ESL·C)), inductive reactance X_L = 2πf·ESL exceeds capacitive reactance X_C, so the capacitor is inductive.',
    formulaReferenceLatex: 'f_{\\text{SRF}} = \\frac{1}{2\\pi\\sqrt{\\text{ESL}\\cdot C}}',
  },
  {
    id: 'quiz-cap-08',
    lessonId: 'comp-cap-lesson-05',
    question:
      '8. [Intermediate Calculation — Series Capacitors] A 10 µF capacitor and a 40 µF capacitor (initially uncharged) are connected in series across a 100 V DC step source. What is the equivalent capacitance C_eq and the initial voltage across the 10 µF capacitor?',
    options: [
      'C_eq = 50 µF; V(10 µF) = 20 V',
      'C_eq = 8.0 µF; V(10 µF) = 80 V (the smaller capacitor takes 80% of the voltage!)',
      'C_eq = 8.0 µF; V(10 µF) = 20 V',
      'C_eq = 25 µF; V(10 µF) = 50 V',
    ],
    correctIndex: 1,
    explanation:
      'C_eq = (10 × 40)/(10 + 40) = 8.0 µF. Equal series charge Q = C_eq · V = 800 µC produces V(10 µF) = 800 µC / 10 µF = 80.0 V and V(40 µF) = 800 µC / 40 µF = 20.0 V.',
    formulaReferenceLatex: 'C_{\\text{eq}} = \\frac{C_1 C_2}{C_1 + C_2} = 8.0\\,\\mu\\text{F}, \\qquad V_1 = V_{\\text{total}}\\frac{C_{\\text{eq}}}{C_1} = 80\\,\\text{V}',
  },
  {
    id: 'quiz-cap-09',
    lessonId: 'comp-cap-lesson-06',
    question:
      '9. [Engineering Physics — Power Distinction] A lossless ideal 10 µF film capacitor is connected across 100 Vrms, 60 Hz AC, drawing I_rms = 0.377 A. How much REAL thermal power (in Watts) is dissipated as heat inside the ideal capacitor?',
    options: [
      '37.7 Watts of heat.',
      '0 Watts of real heat (37.7 VAR is purely reactive power exchanged back and forth between the source and electric field each quarter cycle; only I_rms²·ESR generates real heat).',
      '18.85 Watts of heat.',
      '0.05 Watts of heat.',
    ],
    correctIndex: 1,
    explanation:
      'In an ideal capacitor (ESR = 0), current leads voltage by 90°, so average real power P = V_rms·I_rms·cos(90°) = 0 W. Real heating in a practical capacitor is strictly P_real = I_rms²·ESR.',
    formulaReferenceLatex: 'P_{\\text{real}} = I_{\\text{rms}}^2 \\cdot \\text{ESR}, \\qquad Q_{\\text{reactive}} = V_{\\text{rms}} I_{\\text{rms}} \\;\\;[\\text{VAR}]',
  },
  {
    id: 'quiz-cap-10',
    lessonId: 'comp-cap-lesson-06',
    question:
      '10. [Advanced Design — SMPS Hold-Up Time] Why must SMPS primary bulk capacitors be sized using the energy balance ½C(V_nom² - V_min²) = P_in · t_hold rather than C = I · t_hold / ΔV?',
    options: [
      'Because primary capacitors only operate on AC.',
      'Because a regulated switching converter draws constant POWER (P_in = P_load/η), so its input current I(t) = P_in / V(t) rises as the bus voltage droops during a mains outage.',
      'Because capacitor ESR doubles during mains dropout.',
      'Because diodes stop conducting above 200 V.',
    ],
    correctIndex: 1,
    explanation:
      'A regulated DC-DC stage maintains constant output voltage and power, drawing increasing current as input bus voltage falls. Energy conservation ΔE = ½C(V_nom² - V_min²) = P_in · t_hold is exact.',
    formulaReferenceLatex: 't_{\\text{hold}} = \\frac{\\frac{1}{2} C (V_{\\text{nom}}^2 - V_{\\min}^2)}{P_{\\text{load}} / \\eta}',
  },
  {
    id: 'quiz-cap-11',
    lessonId: 'comp-cap-lesson-07',
    question:
      '11. [Power Electronics — Buck vs. Boost Ripple] Comparing a Buck converter and a Boost converter, which capacitor experiences discontinuous rectangular switching current pulses (high dI/dt)?',
    options: [
      'The output capacitor of a Buck converter and the input capacitor of a Boost converter.',
      'The INPUT capacitor (C_in) of a Buck converter and the OUTPUT capacitor (C_out) of a Boost converter.',
      'Neither—both see smooth DC current.',
      'Only electrolytic capacitors see rectangular current.',
    ],
    correctIndex: 1,
    explanation:
      'In a Buck converter, the high-side switch chops the input current (discontinuous C_in current), while the inductor smooths the output. In a Boost converter, the inductor smooths the input, while the output diode/switch chops current into C_out.',
    formulaReferenceLatex: 'I_{C_{\\text{in,buck}},\\text{rms}} = I_{\\text{load}}\\sqrt{D(1-D)}',
  },
  {
    id: 'quiz-cap-12',
    lessonId: 'comp-cap-lesson-09',
    question:
      '12. [Digital Design — Crystal Load Capacitors] A 16 MHz quartz crystal datasheet specifies Load Capacitance C_L = 10.0 pF. If MCU pin and PCB trace stray capacitance is C_stray = 2.5 pF, what value should be chosen for the two equal C0G capacitors C_L1 and C_L2?',
    options: [
      '10 pF each',
      '15 pF each (since C_L1 and C_L2 are in series: 15/2 + 2.5 = 10.0 pF)',
      '22 pF each',
      '5 pF each',
    ],
    correctIndex: 1,
    explanation:
      'Using C_L1 = C_L2 = 2(C_L - C_stray) = 2(10.0 - 2.5) = 15.0 pF C0G/NP0.',
    formulaReferenceLatex: 'C_{L1} = C_{L2} = 2(C_L - C_{\\text{stray}})',
  },
  {
    id: 'quiz-cap-13',
    lessonId: 'comp-cap-lesson-10',
    question:
      '13. [Protection Design — Relay Snubber] Why must a series resistor R_snub (e.g. 47 Ω–100 Ω) always be included in series with a snubber capacitor C_snub placed across mechanical relay contacts?',
    options: [
      'To increase the voltage spike when the relay opens.',
      'Without R_snub, the charged capacitor C_snub dumps an unlimited current spike (I = V_0 / ESR) directly through the relay contacts the instant they close, arcing and welding the contacts shut.',
      'To convert AC into DC.',
      'To reduce the relay coil resistance.',
    ],
    correctIndex: 1,
    explanation:
      'When the open relay contact has V_0 across it, C_snub is charged to V_0. When the contact closes, C_snub discharges directly through the contact; R_snub limits peak discharge current to V_0/R_snub and damps LC ringing.',
    formulaReferenceLatex: 'I_{\\text{close,pk}} = \\frac{V_0}{R_{\\text{snub}}}',
  },
  {
    id: 'quiz-cap-14',
    lessonId: 'comp-cap-lesson-14',
    question:
      '14. [Analogue & Mixed-Signal — SAR ADC Filter] Why is a C0G "charge-bucket" capacitor (e.g. 1 nF) placed at a SAR ADC input pin behind a small isolation resistor (e.g. 100 Ω)?',
    options: [
      'To block DC voltages from reaching the ADC.',
      'To supply instantaneous charge to the ADC’s internal switched sampling capacitor (C_SH) without kickback droop while isolating the driving op-amp from capacitive load instability.',
      'To convert the SAR ADC into a Sigma-Delta ADC.',
      'To increase the ADC reference voltage.',
    ],
    correctIndex: 1,
    explanation:
      'When the internal sampling switch closes, C_ext >> C_SH supplies the charge spike locally, and R_filt isolates the op-amp output from oscillating into C_ext.',
    formulaReferenceLatex: '\\Delta V_{\\text{kickback}} \\approx V_{\\text{in}}\\frac{C_{\\text{SH}}}{C_{\\text{ext}} + C_{\\text{SH}}}',
  },
  {
    id: 'quiz-cap-15',
    lessonId: 'comp-cap-lesson-15',
    question:
      '15. [Bench Troubleshooting — Testing Limitations] Why does a normal capacitance reading on a handheld Digital Multimeter (DMM) NEVER guarantee that an electrolytic power-supply capacitor is healthy?',
    options: [
      'Because DMMs only measure pF.',
      'Because a DMM tests at near-zero DC bias and very low frequency—it cannot detect a 20× increase in 100 kHz ESR (which causes massive SMPS ripple) or high-voltage dielectric breakdown, and internal DC leakage actually tricks a DMM into reading artificially HIGH capacitance.',
      'Because DMM leads have too much inductance.',
      'Because electrolytic capacitors only work above 100 V.',
    ],
    correctIndex: 1,
    explanation:
      'Electrolyte evaporation raises 100 kHz ESR from milliohms to ohms long before low-frequency capacitance drops out of tolerance, and DC leakage extends the DMM’s charge-ramp timer.',
    formulaReferenceLatex: '\\Delta V_{\\text{ESR}} = I_{\\text{pk}} \\cdot \\text{ESR}(100\\,\\text{kHz})',
  },
  {
    id: 'quiz-cap-16',
    lessonId: 'comp-cap-lesson-16',
    question:
      '16. [Laboratory & Oscilloscope Practice] Why do adjustable current-limited laboratory bench power supplies intentionally use a relatively small output capacitor (10 µF–47 µF) compared to fixed-voltage power supplies?',
    options: [
      'To save manufacturing cost.',
      'Because a huge output capacitor (e.g. 4,700 µF charged to 25 V) stores ½CV² = 1.47 J downstream of the current-limiting transistor and would dump an uncontrolled multi-ampere surge into a delicate load (like an LED) before the constant-current control loop could act.',
      'Because bench power supplies operate at 10 MHz.',
      'Because large capacitors lower the output voltage.',
    ],
    correctIndex: 1,
    explanation:
      'The output capacitor sits directly across the output banana jacks, AFTER the series pass transistor and current-sense shunt. Keeping C_out small minimizes stored energy ½CV² dumped during sudden load connection.',
    formulaReferenceLatex: 'E_{\\text{uncontrolled}} = \\frac{1}{2} C_{\\text{out}} V_{\\text{set}}^2',
  },
];

// ============================================================================
// CANONICAL 19-SECTION MAPPING & ENGINEERING REFERENCES
// ============================================================================
export const CAPACITOR_CANONICAL_19_SECTIONS: CanonicalChapterSectionMapItem[] =
  createCanonical19SectionMapping({
    1: {
      summary: 'Electrostatic charge separation across a dielectric, electric field E = V/d, and displacement current.',
      lessonIds: ['comp-cap-lesson-01'],
    },
    2: {
      summary: 'Q = CV, I = C(dV/dt), E = ½CV², τ = RC, X_C = 1/(2πfC), and complete 17-item mathematical derivations.',
      lessonIds: ['comp-cap-lesson-01', 'comp-cap-lesson-06'],
    },
    3: {
      summary: 'Classification of linear fixed dielectrics (C0G, PP, Film, Electrolytic), nonlinear Class 2 ferroelectrics (X7R/X5R), variable trimmers, semiconductor varactors, and safety X/Y devices.',
      lessonIds: ['comp-cap-lesson-02', 'comp-cap-lesson-03'],
    },
    4: {
      summary: 'Voltage continuity v_C(0+) = v_C(0-), DC blocking, AC coupling, and energy buffering.',
      lessonIds: ['comp-cap-lesson-01', 'comp-cap-lesson-05', 'comp-cap-lesson-07'],
    },
    5: {
      summary: 'AC coupling, BJT emitter bypass, RC/active filters, op-amp Miller compensation, integrators, and crystal load networks.',
      lessonIds: ['comp-cap-lesson-08', 'comp-cap-lesson-09'],
    },
    6: {
      summary: 'Real power P = I_rms²·ESR vs. Reactive power Q = V_rms·I_rms (VAR) vs. Stored energy E = ½CV², and Arrhenius 10°C thermal endurance.',
      lessonIds: ['comp-cap-lesson-02', 'comp-cap-lesson-04', 'comp-cap-lesson-06'],
    },
    7: {
      summary: 'Internal construction of all 33 fixed, variable, supercapacitor, and application-specific capacitor types.',
      lessonIds: ['comp-cap-lesson-02', 'comp-cap-lesson-03'],
    },
    8: {
      summary: 'Dielectric identification in practice: EIA temperature-characteristic codes (C0G, X7R, X5R) as taught in Lessons 2 and 4, package-size (case-size) effects on DC-bias behaviour, and polarity awareness for polarised parts. NOT YET TAUGHT (planned, deferred to the content programme): reading capacitor markings/value codes, EIA tolerance letter codes, SMD case-size tables, and polarity-marking identification — no lesson in this chapter delivers that markings instruction yet, so it is not claimed as taught content.',
      lessonIds: ['comp-cap-lesson-02', 'comp-cap-lesson-04', 'comp-cap-lesson-12'],
    },
    9: {
      summary: 'All 23 datasheet parameters: C_R, tolerance, V_R, DC bias derating, V_AC, ripple current, ESR, ESL, tan δ, leakage, R_ins, DA, SRF, and safety approvals.',
      lessonIds: ['comp-cap-lesson-04', 'comp-cap-lesson-12'],
    },
    10: {
      summary: 'Lumped parasitic model (C + ESR + ESL + R_leak), |Z(f)| impedance curves, Self-Resonant Frequency (SRF), and PCB via loop inductance.',
      lessonIds: ['comp-cap-lesson-01', 'comp-cap-lesson-04', 'comp-cap-lesson-09', 'comp-cap-lesson-10'],
    },
    11: {
      summary: 'Air/trimmer/vacuum variables, varactor diodes, EDLC/pseudocapacitor/hybrid supercapacitors, and Class X/Y safety capacitors.',
      lessonIds: ['comp-cap-lesson-02', 'comp-cap-lesson-03', 'comp-cap-lesson-11'],
    },
    12: {
      summary: 'Complete 100-item practical application catalogue across Power, Analogue, Digital, Timing, Protection/EMI, RF, Sensors, and Energy Storage.',
      lessonIds: ['comp-cap-lesson-07', 'comp-cap-lesson-08', 'comp-cap-lesson-09', 'comp-cap-lesson-10', 'comp-cap-lesson-11'],
    },
    13: {
      summary: '16 rigorous worked engineering calculations and 20 complete practical circuit design examples.',
      lessonIds: ['comp-cap-lesson-06', 'comp-cap-lesson-13', 'comp-cap-lesson-14'],
    },
    14: {
      summary: '12 technical SVG schematics and visual learning diagrams covering fields, RC curves, |Z(f)|, rectifiers, buck loops, decoupling, crystals, and snubbers.',
      lessonIds: ['comp-cap-lesson-01', 'comp-cap-lesson-05', 'comp-cap-lesson-07', 'comp-cap-lesson-13', 'comp-cap-lesson-14'],
    },
    15: {
      summary: '14 range-validated interactive engineering calculators with intermediate derivations and safety warnings.',
      lessonIds: ['comp-cap-lesson-01', 'comp-cap-lesson-05', 'comp-cap-lesson-06'],
    },
    16: {
      summary: '8 physical failure modes: electrolyte dry-out/high ESR, bulging/venting, MLCC flex cracking, tantalum surge ignition, DC-bias collapse, DA, and breakdown.',
      lessonIds: ['comp-cap-lesson-15'],
    },
    17: {
      summary: '8 bench testing methods (DMM C/R, ESR meter, LCR bridge, scope, function generator, component tester, leakage jig) and 8 troubleshooting cases.',
      lessonIds: ['comp-cap-lesson-15', 'comp-cap-lesson-16'],
    },
    18: {
      summary: '10 safe low-voltage hands-on laboratory experiments and connection to 11 Academy hardware platforms.',
      lessonIds: ['comp-cap-lesson-16'],
    },
    19: {
      summary: '16-question mastery assessment quiz and authoritative IEC/IEEE/manufacturer engineering references.',
      lessonIds: ['comp-cap-lesson-16'],
    },
  });

export const CAPACITOR_REFERENCES = [
  {
    title: 'IEC 60384-1 & IEC 60384-14: Fixed Capacitors for Use in Electronic Equipment & Electromagnetic Interference Suppression (Class X / Y)',
    authorOrStandard: 'International Electrotechnical Commission (IEC)',
    sectionNote: 'Authoritative safety and surge test standard for X1/X2/Y1/Y2 mains suppression capacitors.',
  },
  {
    title: 'IEC 62391-1: Fixed Electric Double-Layer Capacitors for Use in Electric and Electronic Equipment',
    authorOrStandard: 'International Electrotechnical Commission (IEC)',
    sectionNote: 'Standard DC constant-current discharge capacitance and internal resistance measurement methods for supercapacitors.',
  },
  {
    title: 'Capacitor Characteristics, MLCC DC Bias Derating & Impedance Modeling Application Notes',
    authorOrStandard: 'Murata Manufacturing / TDK / KEMET / Vishay / Nichicon Technical Engineering Guides',
    sectionNote: 'Primary manufacturer datasheet methodologies for Class 1/Class 2 MLCCs, conductive polymers, and aluminum electrolytic endurance.',
  },
  {
    title: 'The Art of Electronics (3rd Edition) — Chapter 1: Foundations (Capacitors, RC Filters, Dielectrics) & Chapter 9: Voltage Regulation',
    authorOrStandard: 'Paul Horowitz & Winfield Hill (Cambridge University Press)',
    sectionNote: 'Practical circuit design analysis of dielectric absorption, parasitic inductance, decoupling, and power supply filtering.',
  },
];
