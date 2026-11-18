import type {
  CanonicalChapterSectionMapItem,
  ComponentFailureMode,
  ComponentPracticalProject,
  ComponentQuizQuestion,
  ComponentTroubleshootingStep,
} from '../../types';
import { createCanonical19SectionMapping } from '../../chapterTemplate';

// ============================================================================
// PART 10: 9 INDUCTOR & TRANSFORMER PHYSICAL FAILURE MODES
// ============================================================================
export const INDUCTOR_FAILURE_MODES: ComponentFailureMode[] = [
  {
    id: 'fm-ind-01-open-winding',
    failureTitle: '1. Open Winding (Broken Conductor or Termination Fatigue)',
    symptomOnBoard:
      'Complete loss of output rail or signal path; infinite resistance (OL) measured across winding pins on a Digital Multimeter.',
    rootCausePhysics:
      'Sustained I²R thermal overload fusing fine magnet wire, mechanical vibration fatiguing the rigid wire-to-solder-pad transition on heavy inductors, or corrosive flux/moisture etching through thin copper turns.',
    diagnosticProcedure: [
      'Measure winding continuity and DC resistance (DCR) out-of-circuit or with parallel paths isolated using a DMM.',
      'Inspect the solder-pad lead termination fillets under magnification for hairline mechanical fatigue fractures.',
    ],
    preventionDesignRule:
      'Keep RMS current below 80% of rated I_rms, apply neutral-cure RTV silicone staking adhesive to heavy (>5 g) through-hole or SMD inductors/transformers subject to vibration, and relieve wire tension at bobbin pins.',
  },
  {
    id: 'fm-ind-02-shorted-turns',
    failureTitle: '2. Shorted Turns (Inter-Turn or Layer-to-Layer Enamel Breakdown)',
    symptomOnBoard:
      'SMPS blows its primary MOSFET or fuse immediately upon power-up, or inductor runs scorching hot, YET measures completely normal DC resistance (DCR) on a standard multimeter!',
    rootCausePhysics:
      'Overheating above the magnet wire’s thermal class (130°C/155°C/180°C), un-snubbed dV/dt voltage spikes, or sharp wire crossovers pinhole the thin polyurethane/polyester-imide enamel, creating a 1-turn shorted secondary inside the coil that collapses inductance L by >85% and drops Q to ~1.',
    diagnosticProcedure: [
      'Perform a Ring Test (shock-excite the winding in parallel with a 10 nF film capacitor): a single shorted turn collapses ring-down from >10 cycles to 1–2 damped cycles.',
      'Measure inductance L_s and Quality Factor Q at 100 kHz on an LCR bridge (both plummet dramatically compared to a known-good unit).',
    ],
    preventionDesignRule:
      'Never rely on DMM Ohms mode to test inductors/transformers; use interlayer Mylar insulation tape in high-voltage windings, clamp dV/dt spikes, and stay within Class B/F temperature limits.',
  },
  {
    id: 'fm-ind-03-core-saturation',
    failureTitle: '3. Magnetic Core Saturation (Runaway Peak Current Hook)',
    symptomOnBoard:
      'Converter fails under heavy load, high ambient temperature, or startup inrush; oscilloscope current waveform shows a sharp upward "shark-fin" hook near the end of switch ON time.',
    rootCausePhysics:
      'When peak flux density B_pk = L·I_pk/(N·A_e) exceeds core B_sat (which drops by ~25% in MnZn ferrite at 100°C!), magnetic domains align completely, incremental permeability collapses toward µ₀, L_inc drops by >80%, and di/dt = V/L_inc skyrockets.',
    diagnosticProcedure: [
      'Probe inductor current with a current probe or series sense resistor at maximum load and elevated temperature to observe the upward current hook.',
      'Verify whether duty-cycle asymmetry in Push-Pull / Bridge converters is causing staircase flux walking.',
    ],
    preventionDesignRule:
      'Size inductors so worst-case I_pk ≤ 0.80 × I_sat(at 100°C), use gapped ferrite or soft-saturating metal-composite/Sendust cores, and use peak current-mode control or DC-blocking caps in bilateral bridge topologies.',
  },
  {
    id: 'fm-ind-04-excessive-heating-runaway',
    failureTitle: '4. Excessive Heating, Core Thermal Runaway & Powder-Core Binder Aging',
    symptomOnBoard:
      'Discolored/browned bobbin tape, acrid burnt varnish smell, inductor surface temperature > 125°C, followed by gradual inductance loss or sudden short-circuit failure.',
    rootCausePhysics:
      'Combined DC copper loss (I_DC²·R_DC), high-frequency AC skin/proximity loss (I_AC²·R_AC), air-gap fringing eddy currents, and Steinmetz core loss push MnZn ferrite past its ~100°C minimum-loss trough into positive-feedback thermal runaway, or permanently char the organic binder in #26 powdered-iron cores.',
    diagnosticProcedure: [
      'Image the operating board with a thermal camera to distinguish core hotspot heating from winding/gap-fringing hotspot heating.',
      'Calculate skin depth δ at f_sw and check if solid wire is placed too close to a discrete center-leg air gap.',
    ],
    preventionDesignRule:
      'Use Litz wire or thin foil when wire diameter > 2δ, keep windings ≥ 2×l_g away from discrete air gaps, and use binder-free Sendust (Kool Mµ) instead of organic powdered iron in high-ΔB converters.',
  },
  {
    id: 'fm-ind-05-insulation-failure',
    failureTitle: '5. Primary-to-Secondary Dielectric Insulation Breakdown',
    symptomOnBoard:
      'Catastrophic arcing across isolation barrier, blown mains fuse, or lethal mains voltage appearing on secondary SELV ground.',
    rootCausePhysics:
      'Insufficient creepage/clearance distance, omitted margin tape, nicked enamel on overlapping primary/secondary wires, or corona partial discharge degrading Mylar tape over time.',
    diagnosticProcedure: [
      'With the transformer removed from the circuit, test primary-to-secondary insulation resistance at 500 VDC / 1000 VDC using a calibrated Megohmmeter (must read >100 MΩ–1 GΩ).',
    ],
    preventionDesignRule:
      'Enforce IEC 62368-1 / IEC 61558 reinforced insulation rules: ≥ 6.4 mm–8.0 mm creepage and clearance using 3–4 mm margin tape + 3 layers of polyimide/Mylar tape, or certified Triple-Insulated Wire (TIW).',
  },
  {
    id: 'fm-ind-06-incorrect-inductance-cracked-core',
    failureTitle: '6. Incorrect Inductance (Cracked Ferrite Core or Shifted Air Gap)',
    symptomOnBoard:
      'Converter exhibits 3×–5× higher ripple current ΔI_L than designed, enters DCM prematurely, or fails to regulate, even though DCR is exact and Q is high.',
    rootCausePhysics:
      'Mechanical board drop, thermal shock, or excessive pick-and-place nozzle force cracks the brittle sintered ferrite core or loosens the core retaining clip, introducing an unintended air gap in the magnetic path that slashes A_L and L.',
    diagnosticProcedure: [
      'Measure small-signal inductance L on an LCR meter and gently press the ferrite core halves together—if L jumps upward when squeezed, the core is cracked or the clamp is loose.',
    ],
    preventionDesignRule:
      'Use cushioned mounting or molded metal-composite inductors in high-shock environments, and never exceed reflow thermal ramp limits (< 3°C/s).',
  },
  {
    id: 'fm-ind-07-excessive-leakage-inductance',
    failureTitle: '7. Excessive Transformer Leakage Inductance (V_DS Avalanche Spike)',
    symptomOnBoard:
      'Violent 10–30 MHz ringing spike on primary MOSFET drain at turn-off, overheating primary RCD snubber resistor, and poor cross-regulation on multi-output supplies.',
    rootCausePhysics:
      'Winding primary and secondary on separate bobbin sections or failing to interleave layers leaves 3%–8% of primary flux uncoupled (L_leak); stored energy ½·L_leak·I_pk² cannot transfer to the secondary and dumps into the MOSFET/clamp.',
    diagnosticProcedure: [
      'Short all secondary windings with a short heavy copper jumper and measure primary inductance at 100 kHz on an LCR meter to read L_leak directly.',
    ],
    preventionDesignRule:
      'Use P1–Secondary–P2 sandwich interleaving to cut L_leak below 1.5% of L_p, and size the primary RCD clamp resistor and capacitor for actual measured L_leak.',
  },
  {
    id: 'fm-ind-08-mechanical-pad-damage',
    failureTitle: '8. Mechanical Pad Delamination & Broken SMD Ferrite Flanges',
    symptomOnBoard:
      'Intermittent open circuit when PCB is flexed or tapped; chipped ferrite shield ring exposing copper turns.',
    rootCausePhysics:
      'High mass of power inductors/transformers combined with small 2-pad SMD terminations creates high shear stress under drop shock or vibration.',
    diagnosticProcedure: [
      'Visual inspection under stereomicroscope and gentle mechanical probe check of SMD termination pads.',
    ],
    preventionDesignRule:
      'Use wide copper anchor pads with thermal-relief vias and secure large magnetics with RTV silicone adhesive or through-hole mechanical mounting pins.',
  },
  {
    id: 'fm-ind-09-audible-coil-whine',
    failureTitle: '9. Audible Vibration & Acoustic "Coil Whine" (Magnetostriction & Lorentz Forces)',
    symptomOnBoard:
      'High-pitched audible squealing, chirping, or buzzing (1 kHz–18 kHz) emitted by the inductor or transformer, especially during light-load burst/PFM mode or transient load steps.',
    rootCausePhysics:
      'Periodic magnetic flux swings cause ferromagnetic cores to expand and contract microscopically (magnetostriction) while pulsed currents exert magnetic Lorentz forces between adjacent wire turns and across air-gap faces. When excitation or burst-mode repetition falls in 20 Hz–20 kHz, the coil acts like a speaker.',
    diagnosticProcedure: [
      'Use a non-conductive plastic/wooden listening rod or directional microphone while probing V_sw on an oscilloscope to correlate acoustic tone frequency with PFM burst period or subharmonic loop oscillation.',
    ],
    preventionDesignRule:
      'Fix subharmonic loop instability first; clamp PFM burst frequency above 25 kHz; vacuum-varnish impregnate windings, epoxy-bond core halves, or switch to zero-magnetostriction Sendust / molded composite inductors.',
  },
];

// ============================================================================
// PART 10: 8 BENCH TROUBLESHOOTING SCENARIOS
// ============================================================================
export const INDUCTOR_TROUBLESHOOTING_GUIDE: ComponentTroubleshootingStep[] = [
  {
    id: 'tr-ind-01-shorted-turn-vs-dmm',
    scenario: '1. Flyback SMPS repeatedly blows its primary MOSFET at turn-on, but the transformer primary measures a normal 0.8 Ω on a DMM.',
    observedMeasurement: 'DMM reads 0.8 Ω (normal), but Ring Tester shows only 1 damped ring and LCR meter at 100 kHz reads L_p = 35 µH instead of 450 µH with Q = 1.2.',
    suspectedFault: 'Single or few shorted turns inside the transformer winding (or a shorted secondary rectifier diode reflecting a short to the primary).',
    verificationSteps: [
      'First lift one leg of each secondary rectifier diode and repeat the primary ring test.',
      'If the ring test still fails with all secondaries open-circuited, the transformer has an internal inter-turn enamel short.',
    ],
    correctiveAction: 'Replace or rewind the transformer with proper interlayer insulation tape and verify RCD snubber clamping voltage.',
  },
  {
    id: 'tr-ind-02-buck-saturation-at-high-temp',
    scenario: '2. A 12 V → 5 V, 4 A Buck converter works perfectly on the bench at 25°C, but shuts down or blows its fuse after 15 minutes inside a closed 65°C enclosure.',
    observedMeasurement: 'Oscilloscope current probe on the ferrite buck inductor shows a clean 4.6 A_pk triangle wave at 25°C, but develops a sharp 12 A upward saturation hook when heated to 95°C.',
    suspectedFault: 'Ferrite saturation flux density B_sat drops by ~25% between 25°C and 100°C, dropping I_sat below the operating peak current I_pk.',
    verificationSteps: [
      'Check the inductor datasheet for I_sat at 100°C (not just 25°C).',
      'Monitor inductor current while warming the inductor gently to 90°C with a temperature-controlled hot-air station.',
    ],
    correctiveAction: 'Replace the inductor with a molded metal-alloy composite inductor (soft saturation, temperature-stable) or a larger gapped ferrite core with I_sat(100°C) ≥ 1.25 × I_pk.',
  },
  {
    id: 'tr-ind-03-boost-voltage-collapse',
    scenario: '3. A 3.3 V → 15 V Boost converter regulates at light load (50 mA), but V_out collapses to 8 V when load current increases to 800 mA.',
    observedMeasurement: 'Duty cycle hits maximum clamp (D_max = 85%), inductor current averages > 4.5 A, and the small drum inductor is >115°C.',
    suspectedFault: 'Inductor was mistakenly sized for output current (0.8 A) instead of multiplied input current I_in = I_out/[(1-D)η] ≈ 4.8 A, causing high I²R_L voltage drop and core saturation.',
    verificationSteps: [
      'Measure inductor DCR and I_sat rating against peak input current I_pk = I_in + ΔI_L/2.',
    ],
    correctiveAction: 'Install a low-DCR (< 20 mΩ) inductor rated for I_sat ≥ 6.5 A and I_rms ≥ 5.0 A.',
  },
  {
    id: 'tr-ind-04-relay-contact-welding',
    scenario: '4. A 24 VDC relay switching a 10 A DC motor load has a 1N4007 flyback diode across its coil; the driver transistor never fails, but the relay contacts weld shut after 200 cycles.',
    observedMeasurement: 'Oscilloscope across relay coil shows coil current taking 18 ms to decay at turn-off, causing slow contact opening and prolonged contact arcing.',
    suspectedFault: 'Plain 0.7 V antiparallel diode clamps coil decay voltage too low (di/dt = -0.7V/L), dramatically slowing armature release.',
    verificationSteps: [
      'Measure time delay between MOSFET gate turn-off and relay contact opening with the plain 1N4007 diode.',
    ],
    correctiveAction: 'Add a 24 V Zener diode in series with the 1N4007 (opposing polarity) or replace with a bidirectional TVS so coil voltage swings to -24.7 V, cutting release time by 5×.',
  },
  {
    id: 'tr-ind-05-ferrite-bead-pdn-ringing',
    scenario: '5. A 3.3 V analog ADC supply filtered by a "600 Ω @ 100 MHz" ferrite bead and a 10 µF low-ESR ceramic capacitor exhibits 150 mVpp of 1.8 MHz oscillation.',
    observedMeasurement: 'At 1.8 MHz, the ferrite bead has not yet become resistive—it acts as a high-Q 0.8 µH inductor resonating with the 10 µF MLCC (ESR < 5 mΩ)!',
    suspectedFault: 'Undamped LC resonance between the ferrite bead’s low-frequency inductance and the ultra-low-ESR ceramic capacitor.',
    verificationSteps: [
      'Check the ferrite bead’s R(f) and X_L(f) datasheet curves at 1–5 MHz (where X_L ≫ R).',
    ],
    correctiveAction: 'Add a damping branch (e.g. 22 µF electrolytic/tantalum with 0.3 Ω ESR in parallel, or a 0.5 Ω–1.0 Ω series damping resistor).',
  },
  {
    id: 'tr-ind-06-cmc-wired-backwards',
    scenario: '6. A newly assembled AC mains or DC bus input EMI filter overheats its Common-Mode Choke at 3 A load and provides almost zero high-frequency noise attenuation.',
    observedMeasurement: 'LCR measurement across one winding while 3 A DC flows through the choke shows L_CM has collapsed from 15 mH down to 40 µH!',
    suspectedFault: 'One winding of the Common-Mode Choke is wired with reversed dot polarity on the PCB, causing differential load currents to ADD flux in the core instead of cancelling!',
    verificationSteps: [
      'Inspect PCB trace routing against the choke’s schematic dot markings: load current must enter the dotted pin of Line and exit the dotted pin of Neutral.',
    ],
    correctiveAction: 'Correct the PCB pin connection so differential load currents flow in opposite magnetic directions through the core.',
  },
  {
    id: 'tr-ind-07-xl4016-powder-core-baking',
    scenario: '7. A low-cost DC-DC buck module with a yellow-white toroidal inductor runs at 115°C even at zero load (24 V in, 12 V out, I_load = 0 A) and eventually burns dark brown.',
    observedMeasurement: 'Inductor heats up rapidly at no load due to high 180 kHz ΔB AC core loss in a #26 powdered-iron toroid.',
    suspectedFault: 'Material #26 powdered iron has high eddy/hysteresis core loss above 50 kHz and suffers irreversible organic-binder thermal runaway above 110°C.',
    verificationSteps: [
      'Measure inductor temperature at zero DC load (pure AC ripple ΔB excitation) with a thermal camera.',
    ],
    correctiveAction: 'Replace the #26 powdered-iron toroid with a low-loss Sendust (Kool Mµ) or gapped MnZn ferrite inductor.',
  },
  {
    id: 'tr-ind-08-air-gap-fringing-wire-melt',
    scenario: '8. A custom-wound gapped E-core flyback inductor has low DCR (15 mΩ) and low core temperature (65°C), yet the innermost layer of copper wire right at the center of the bobbin turns black and shorts.',
    observedMeasurement: 'Disassembly reveals burned wire insulation exclusively within 2 mm of the center-leg discrete air gap.',
    suspectedFault: 'Air-gap fringing flux bowing into the winding window cuts perpendicularly through solid copper turns wound directly over the gap, inducing intense localized eddy currents.',
    verificationSteps: [
      'Inspect position of innermost winding layer relative to the ground center-leg air gap.',
    ],
    correctiveAction: 'Add a non-magnetic bobbin spacer/margin tape over the center-leg gap zone (keeping wires ≥ 2×l_g away from the gap) or switch to multi-strand Litz wire.',
  },
];

// ============================================================================
// PART 11: 12 SAFE, LOW-VOLTAGE PRACTICAL LABORATORY EXPERIMENTS
// ============================================================================
export const INDUCTOR_PRACTICAL_PROJECTS: ComponentPracticalProject[] = [
  {
    id: 'proj-ind-01-current-ramp',
    projectNumber: 1,
    title: 'Lab 1: Observe an Inductor’s Linear Current Ramp (V_L = L di/dt)',
    difficulty: 'Foundation',
    estimatedMinutes: 25,
    objective:
      'Directly observe Faraday’s law V_L = L(di/dt) on an oscilloscope by applying a low-duty-cycle 5 V rectangular pulse across a 100 µH inductor in series with a 1.0 Ω current-sense resistor and measuring the linear current slope.',
    billOfMaterials: [
      { item: 'Power Inductor L1', quantity: '1', spec: '100 µH, I_sat ≥ 2 A, DCR < 0.15 Ω (shielded ferrite or composite)' },
      { item: 'Current-Sense Resistor R_sense', quantity: '1', spec: '1.0 Ω, 1%, 1 W metal film (low inductance)' },
      { item: 'Schottky Freewheeling Diode D1', quantity: '1', spec: '1N5819 or SS34 (40 V, 1 A–3 A)' },
      { item: 'Logic-Level N-Channel MOSFET Q1', quantity: '1', spec: 'IRLZ44N or AO3400 driven by function generator (5 V, 10 kHz, 10% duty)' },
    ],
    schematicSummary:
      '+5.0 V DC Bench Supply → Inductor L1 (100 µH) in parallel with reverse-biased freewheeling diode D1 (cathode to +5 V) → MOSFET Q1 Drain; Q1 Source → R_sense (1.0 Ω) → Ground (0 V). Scope CH1 on Q1 Drain; Scope CH2 across R_sense (1 V = 1 A).',
    designCalculations: [
      'Pulse ON time at f = 10 kHz (T = 100 µs) and D = 10%: t_on = 10.0 µs',
      'Applied inductor voltage during t_on (neglecting small R_DS(on) and R_sense drop): V_L ≈ 5.0 V',
      'Predicted current ramp slope: di/dt = V_L / L = 5.0 V / 100 µH = 0.050 A/µs (50 mA/µs)',
      'Predicted peak current at end of 10 µs pulse: I_pk = (50 mA/µs) × 10 µs = 0.50 A (500 mV across 1.0 Ω R_sense)',
    ],
    stepByStepBuild: [
      'Set the DC bench supply to 5.0 V with a 1.0 A current limit and connect a 100 µF decoupling capacitor right across +5 V and GND on the breadboard.',
      'Wire L1 (100 µH) and antiparallel Schottky diode D1 (cathode to +5 V) between +5 V and Q1 Drain; connect R_sense (1.0 Ω) from Q1 Source to GND.',
      'Configure the function generator for a 0 V to 5 V square wave at 10 kHz with 10% duty cycle (10 µs ON, 90 µs OFF) and connect to Q1 Gate (with a 10 kΩ gate-to-GND pull-down).',
      'Trigger the oscilloscope on the falling edge of CH1 (Q1 Drain) and measure the rising triangular ramp on CH2 (V_sense = I_L × 1.0 Ω).',
    ],
    testAndVerificationMeasurements: [
      {
        measurement: 'CH2 Rising Current Ramp Slope (ΔV_sense / Δt)',
        expectedRange: '45 mV/µs to 52 mV/µs (corresponding to 45–52 mA/µs)',
        meterSetup: 'Oscilloscope CH2 (200 mV/div, DC coupled, 5 µs/div timebase)',
      },
      {
        measurement: 'Extracted Inductance L = V_L · Δt / ΔI',
        expectedRange: '90 µH to 110 µH (within ±10% of 100 µH nominal)',
        meterSetup: 'Scope cursor Δt = 10 µs and ΔV on CH2',
      },
    ],
    safetyPrecautions: [
      'Never power the circuit without freewheeling diode D1 installed across L1, or Q1 will experience a high-voltage inductive avalanche spike at turn-off.',
    ],
  },
  {
    id: 'proj-ind-02-inductive-reactance',
    projectNumber: 2,
    title: 'Lab 2: Measure Inductive Reactance X_L = 2πfL Across Frequency',
    difficulty: 'Foundation',
    estimatedMinutes: 25,
    objective:
      'Verify that sinusoidal AC inductive reactance X_L = 2πfL increases linearly with frequency f and that inductor voltage leads inductor current by nearly 90°.',
    billOfMaterials: [
      { item: 'Inductor L1', quantity: '1', spec: '1.0 mH ±5% radial/toroidal inductor (DCR < 2 Ω)' },
      { item: 'Current-Sense Resistor R1', quantity: '1', spec: '100 Ω ±1% metal film resistor' },
    ],
    schematicSummary:
      'Function Generator Sine Output (2.0 Vpp) → Inductor L1 (1.0 mH) → Sense Resistor R1 (100 Ω) → Ground. Scope CH1 on Generator Output (V_in); Scope CH2 across R1 (V_R1 = I · 100 Ω).',
    designCalculations: [
      'At f₁ = 5.0 kHz: X_L = 2π × 5000 × 1.0 mH = 31.4 Ω → |Z| = √(100² + 31.4²) = 104.8 Ω',
      'At f₂ = 15.92 kHz: X_L = 2π × 15915 × 1.0 mH = 100.0 Ω = R1 → |Z| = 141.4 Ω, phase shift θ = 45.0°',
      'At f₃ = 50.0 kHz: X_L = 2π × 50000 × 1.0 mH = 314.2 Ω → |Z| = √(100² + 314.2²) = 329.7 Ω',
    ],
    stepByStepBuild: [
      'Connect L1 (1.0 mH) in series with R1 (100 Ω) across the function generator output.',
      'Set the function generator to a 2.0 Vpp sine wave and record CH1 (V_in), CH2 (V_R1), and the phase angle between CH1 and CH2 at 5 kHz, 15.9 kHz, and 50 kHz.',
      'Calculate current I_pp = V_R1,pp / 100 Ω, total impedance |Z| = V_in,pp / I_pp, and inductive reactance X_L = √(|Z|² - 100²).',
    ],
    testAndVerificationMeasurements: [
      {
        measurement: 'Measured Reactance X_L at 15.9 kHz',
        expectedRange: '95 Ω to 105 Ω (with V_R1 = 0.707 × V_in and phase shift ≈ 45°)',
        meterSetup: 'Dual-channel oscilloscope with phase measurement enabled',
      },
      {
        measurement: 'Measured Reactance X_L at 50.0 kHz',
        expectedRange: '298 Ω to 330 Ω',
        meterSetup: 'Oscilloscope peak-to-peak cursor measurement',
      },
    ],
    safetyPrecautions: ['Low-voltage signal generator experiment (< 5 Vpp); ensure scope ground clips share the same generator ground node.'],
  },
  {
    id: 'proj-ind-03-rl-circuit-transient',
    projectNumber: 3,
    title: 'Lab 3: Build a Low-Voltage RL Step-Response Circuit (τ = L / R)',
    difficulty: 'Foundation',
    estimatedMinutes: 25,
    objective:
      'Measure the inductive time constant τ = L / R, verify that current reaches 63.2% of I_max in 1τ, and prove that increasing series resistance R makes an RL circuit respond FASTER (smaller τ = L/R).',
    billOfMaterials: [
      { item: 'Inductor L1', quantity: '1', spec: '10 mH inductor (DCR ≈ 8 Ω)' },
      { item: 'Series Resistors R1, R2', quantity: '1 each', spec: '100 Ω 1% and 470 Ω 1% metal film' },
    ],
    schematicSummary:
      'Function Generator Square Wave (0 V to 4 V, 1 kHz) → Inductor L1 (10 mH) → Resistor R (100 Ω, then 470 Ω) → Ground. Scope CH1 on Input; Scope CH2 across R (proportional to i_L(t)).',
    designCalculations: [
      'With R = 100 Ω (+ 8 Ω DCR + 50 Ω generator output = R_tot ≈ 158 Ω): τ₁ = L / R_tot = 10 mH / 158 Ω = 63.3 µs (5τ ≈ 316 µs)',
      'With R = 470 Ω (R_tot ≈ 528 Ω): τ₂ = 10 mH / 528 Ω = 18.9 µs (3.35× FASTER rise time!)',
    ],
    stepByStepBuild: [
      'Construct the series L1 + R1 (100 Ω) loop driven by a 1 kHz, 0–4 V square wave.',
      'Measure the time τ₁ required for CH2 (current waveform across R1) to reach 63.2% of its final steady-state plateau.',
      'Replace R1 (100 Ω) with R2 (470 Ω) and observe that the current exponential rise time constant τ₂ shrinks by more than 3×.',
    ],
    testAndVerificationMeasurements: [
      {
        measurement: '63.2% Current Rise Time τ₁ (with R = 100 Ω)',
        expectedRange: '55 µs to 72 µs (accounting for 50 Ω generator impedance + DCR)',
        meterSetup: 'Oscilloscope CH2 time cursors from step edge to 63.2% amplitude',
      },
      {
        measurement: '63.2% Current Rise Time τ₂ (with R = 470 Ω)',
        expectedRange: '16 µs to 22 µs',
        meterSetup: 'Oscilloscope CH2 time cursors',
      },
    ],
    safetyPrecautions: ['Remember to include the function generator’s internal 50 Ω output termination resistance in R_total = R_ext + R_gen + DCR!'],
  },
  {
    id: 'proj-ind-04-energy-storage-flyback-clamp',
    projectNumber: 4,
    title: 'Lab 4: Observe Magnetic Energy Storage (½LI²) & Compare Diode vs. Diode+Zener Clamping',
    difficulty: 'Intermediate',
    estimatedMinutes: 30,
    objective:
      'Demonstrate stored magnetic energy release through an LED/clamp when inductor current is interrupted, and measure the 5× reduction in current decay time when adding a series Zener diode to the freewheeling diode.',
    billOfMaterials: [
      { item: 'Inductor / Relay Coil L1', quantity: '1', spec: '10 mH power inductor or 12 V DC relay coil' },
      { item: 'Schottky / Fast Diode D1', quantity: '1', spec: '1N5819 or UF4007' },
      { item: 'Zener Diode DZ1', quantity: '1', spec: '12 V, 1 W Zener (1N4742A)' },
      { item: 'N-Channel MOSFET Q1', quantity: '1', spec: 'IRLZ44N (V_DSS = 55 V) + 1 Ω source sense resistor' },
    ],
    schematicSummary:
      '12 V DC Supply → Coil L1 → MOSFET Q1 Drain → 1 Ω Sense → GND. Clamp across L1: switchable between (Mode A) D1 alone vs. (Mode B) D1 in series with opposing 12 V Zener DZ1.',
    designCalculations: [
      'Mode A (D1 alone, V_clamp = 0.7 V): V_DS(peak) = 12 V + 0.7 V = 12.7 V; slow decay slope di/dt = -0.7 V / L',
      'Mode B (D1 + 12 V Zener, V_clamp = 12.7 V): V_DS(peak) = 12 V + 12.7 V = 24.7 V (safe for 55 V FET); fast decay slope di/dt = -12.7 V / L (18× steeper initial slope!)',
    ],
    stepByStepBuild: [
      'Wire the 12 V coil and MOSFET driver with the plain freewheeling diode D1 installed across the coil.',
      'Capture the turn-off V_DS plateau on CH1 (12.7 V) and the slow current decay tail on CH2.',
      'Insert the 12 V Zener diode DZ1 in series with D1 (cathode-to-cathode) and capture the new turn-off waveform: V_DS rises cleanly to 24.7 V while current decays to zero in a fraction of the time.',
    ],
    testAndVerificationMeasurements: [
      {
        measurement: 'MOSFET Drain Clamp Plateau Voltage (Mode A vs. Mode B)',
        expectedRange: 'Mode A: ~12.7 V | Mode B: ~24.5 V to 25.2 V',
        meterSetup: 'Oscilloscope CH1 (10 V/div, DC coupled)',
      },
      {
        measurement: 'Inductor Current Decay Time Ratio (t_decay,A / t_decay,B)',
        expectedRange: '4× to 8× faster decay with the series Zener installed',
        meterSetup: 'Oscilloscope horizontal time cursors',
      },
    ],
    safetyPrecautions: ['Always keep at least one clamp path connected across the coil so V_DS never exceeds the MOSFET’s 55 V breakdown rating.'],
  },
  {
    id: 'proj-ind-05-low-voltage-buck-converter',
    projectNumber: 5,
    title: 'Lab 5: Build and Probe a Low-Voltage 12 V → 5 V Buck Converter Stage',
    difficulty: 'Intermediate',
    estimatedMinutes: 35,
    objective:
      'Construct or instrument a 12 V → 5 V buck converter stage, verify V_out = D·V_in, and observe the switching node V_sw rectangular waveform alongside the smooth filtered DC output.',
    billOfMaterials: [
      { item: 'Buck Inductor L1', quantity: '1', spec: '47 µH, 3 A shielded power inductor' },
      { item: 'Schottky Catch Diode D1', quantity: '1', spec: 'SS34 or 1N5822 (40 V, 3 A)' },
      { item: 'Input & Output Capacitors', quantity: '2', spec: '100 µF 25 V low-ESR electrolytic + 100 nF X7R ceramic' },
      { item: 'Load Resistor R_load', quantity: '1', spec: '10 Ω, 5 W wirewound resistor (I_out = 500 mA at 5 V)' },
    ],
    schematicSummary:
      '12 V DC Input → High-side PWM switch (100 kHz, D ≈ 43%) → Switch Node V_sw (with Schottky D1 from GND to V_sw) → L1 (47 µH) → C_out (100 µF || 100 nF) → R_load (10 Ω).',
    designCalculations: [
      'Duty cycle including 0.4 V Schottky drop: D = (5.0 + 0.4) / (12.0 + 0.4) = 43.5%',
      'Inductor ripple current at 100 kHz: ΔI_L = (12 - 5) × 0.435 / (47 µH × 100 kHz) = 0.648 A_pp',
    ],
    stepByStepBuild: [
      'Keep the high-di/dt input loop (C_in → Switch → Catch Diode D1 → C_in GND) as physically short and tight as possible.',
      'Connect L1 (47 µH) from V_sw to V_out and load V_out with the 10 Ω 5 W resistor.',
      'Probe V_sw on CH1 and V_out (AC-coupled with tip-and-barrel spring) on CH2.',
    ],
    testAndVerificationMeasurements: [
      {
        measurement: 'Switching Node V_sw Duty Cycle D',
        expectedRange: '41.5% to 45.0% for V_out = 5.00 V from V_in = 12.0 V',
        meterSetup: 'Oscilloscope CH1 positive duty cycle measurement',
      },
      {
        measurement: 'Output Voltage Ripple ΔV_out,pp',
        expectedRange: '15 mVpp to 45 mVpp at 100 kHz',
        meterSetup: 'Oscilloscope CH2 (20 mV/div, AC coupled, 20 MHz BW limit)',
      },
    ],
    safetyPrecautions: ['The 10 Ω load resistor dissipates 2.5 W at 5 V; mount it off the board surface and avoid touching during operation.'],
  },
  {
    id: 'proj-ind-06-ripple-ccm-dcm-transition',
    projectNumber: 6,
    title: 'Lab 6: Measure Inductor Ripple Current ΔI_L & Observe CCM-to-DCM Transition',
    difficulty: 'Intermediate',
    estimatedMinutes: 30,
    objective:
      'Insert a 0.1 Ω sense resistor in series with the buck inductor’s output side to measure triangular ripple current ΔI_L directly and observe the transition from Continuous Conduction Mode (CCM) to Discontinuous Conduction Mode (DCM) as load current drops below I_crit = ΔI_L / 2.',
    billOfMaterials: [
      { item: 'Buck Stage from Lab 5', quantity: '1', spec: '12 V → 5 V, 100 kHz, L = 47 µH (ΔI_L ≈ 0.648 A_pp)' },
      { item: 'Current-Sense Shunt R_s', quantity: '1', spec: '0.10 Ω, 1%, 1 W resistor (in series between L1 and C_out)' },
      { item: 'Variable Load Resistors', quantity: '3', spec: '10 Ω (0.50 A CCM), 15 Ω (0.33 A, at the BCM boundary), and 47 Ω (0.106 A DCM)' },
    ],
    schematicSummary:
      'V_sw → L1 (47 µH) → R_s (0.1 Ω) → C_out → Switchable Load (10 Ω / 16 Ω / 47 Ω). Differential scope measurement (or isolated probe) across R_s.',
    designCalculations: [
      'Peak-to-peak ripple current: ΔI_L = 0.648 A → Critical boundary current I_crit = ΔI_L / 2 = 0.324 A',
      'At R_load = 10 Ω (I_out = 0.50 A > 0.324 A): CCM (I_valley = 0.18 A, I_pk = 0.82 A)',
      'At R_load = 47 Ω (I_out = 0.106 A < 0.324 A): DCM (I_L hits 0 A early, and V_sw exhibits classic LC dead-time ringing around 5.0 V!)',
    ],
    stepByStepBuild: [
      'With R_load = 10 Ω (0.50 A), observe the continuous triangular inductor current wave and clean rectangular V_sw waveform.',
      'Switch to R_load = 15 Ω (0.33 A; exact boundary load is 5.0 V / 0.324 A = 15.4 Ω) to observe Boundary Conduction Mode (BCM) where the current valley just touches 0 A at the end of every cycle.',
      'Switch to R_load = 47 Ω (0.106 A) to observe Discontinuous Conduction Mode (DCM) where inductor current rests at 0 A and V_sw rings sinusoidally around V_out = 5 V.',
    ],
    testAndVerificationMeasurements: [
      {
        measurement: 'Measured CCM Ripple Current ΔI_L (across 0.1 Ω shunt)',
        expectedRange: '56 mVpp to 68 mVpp (0.56 A_pp to 0.68 A_pp)',
        meterSetup: 'Oscilloscope differential math CH1 - CH2 across 0.1 Ω resistor',
      },
      {
        measurement: 'V_sw Dead-Time Ringing Plateau in DCM (R_load = 47 Ω)',
        expectedRange: 'Damped sinusoidal oscillation centered precisely at V_out = 5.0 V',
        meterSetup: 'Oscilloscope CH1 on V_sw',
      },
    ],
    safetyPrecautions: ['Do not connect a earth-grounded scope probe clip to the V_out node if the input supply negative rail is already earth-grounded! Use CH1 - CH2 differential math.'],
  },
  {
    id: 'proj-ind-07-observe-core-saturation',
    projectNumber: 7,
    title: 'Lab 7: Safely Observe Inductor Core Saturation Using a Current-Limited 5 V Pulse Setup',
    difficulty: 'Advanced',
    estimatedMinutes: 30,
    objective:
      'Safely drive a small low-current ferrite inductor past its saturation knee I_sat using a short, low-duty-cycle (1%) 5 V pulse and a current-limiting resistor so students can see the unmistakable upward "shark-fin" saturation hook without damaging any components.',
    billOfMaterials: [
      { item: 'Small Ferrite Inductor L_test', quantity: '1', spec: '100 µH miniature axial or 0805/1210 ferrite inductor with I_sat ≈ 250–400 mA' },
      { item: 'Current-Limiting & Sense Resistor R_lim', quantity: '1', spec: '2.2 Ω, 1%, 2 W metal film (caps hard-saturated current at ≤ 2.2 A)' },
      { item: 'MOSFET Q1 & Freewheeling Diode D1', quantity: '1 each', spec: 'IRLZ44N + 1N5819' },
    ],
    schematicSummary:
      '+5.0 V Supply (with 470 µF local cap) → L_test (100 µH, I_sat ≈ 300 mA) || D1 → Q1 Drain; Q1 Source → R_lim (2.2 Ω) → GND. Driven by a single-shot or 100 Hz, 20 µs pulse (0.2% duty cycle!).',
    designCalculations: [
      'Initial unsaturated slope (I < 300 mA): di/dt = 5 V / 100 µH = 50 mA/µs (reaches 300 mA at t ≈ 6.0 µs)',
      'Above t ≈ 6.0 µs (B > B_sat): L_inc collapses from 100 µH to <10 µH, causing current slope to bend sharply upward toward the 5 V / 2.2 Ω = 2.27 A resistive ceiling!',
      'At 100 Hz and 20 µs pulse width (D = 0.2%), average power in R_lim is < 15 mW—completely cool and safe!',
    ],
    stepByStepBuild: [
      'Configure the pulse generator for 100 Hz repetition rate and 20 µs pulse width (0.2% duty cycle) BEFORE turning on the 5 V supply.',
      'Connect CH2 across R_lim (2.2 Ω, so 660 mV = 300 mA) and capture the 20 µs pulse on single-shot trigger.',
      'Observe the two distinct regions of the waveform: the straight linear ramp from 0 to ~6 µs (unsaturated ferrite), followed by the dramatic upward shark-fin bend above 300 mA (core saturation!).',
    ],
    testAndVerificationMeasurements: [
      {
        measurement: 'Observed Saturation Knee Current I_sat',
        expectedRange: 'Point where di/dt slope doubles (typically 250 mA to 400 mA for miniature ferrite part)',
        meterSetup: 'Oscilloscope CH2 (500 mV/div, 2 µs/div)',
      },
      {
        measurement: 'Post-Knee Slope Multiplier',
        expectedRange: '3× to 8× steeper slope after crossing I_sat',
        meterSetup: 'Oscilloscope cursor slope comparison before and after knee',
      },
    ],
    safetyPrecautions: ['Keep pulse duty cycle ≤ 0.5% and always leave the 2.2 Ω current-limiting resistor in series so peak saturated current cannot exceed 2.2 A.'],
  },
  {
    id: 'proj-ind-08-air-vs-ferrite-core',
    projectNumber: 8,
    title: 'Lab 8: Wind & Compare Air-Core vs. Ferrite-Core Inductors of Equal Turn Count',
    difficulty: 'Foundation',
    estimatedMinutes: 30,
    objective:
      'Wind N = 20 turns of magnet wire on a plastic air form vs. an identical-size MnZn ferrite toroid to measure the >1,000× inductance multiplication of high-permeability core material and compare their saturation behaviors.',
    billOfMaterials: [
      { item: 'Enameled Copper Magnet Wire', quantity: '1.5 m', spec: 'AWG 24 (0.51 mm) polyurethane solderable magnet wire' },
      { item: 'MnZn Ferrite Toroid Core', quantity: '1', spec: 'FT50-77 or T16x10x6 MnZn ferrite toroid (A_L ≈ 1,100 nH/N²)' },
      { item: 'Non-Magnetic Plastic Tube / Bobbin', quantity: '1', spec: '16 mm diameter PVC/nylon spacer (Air Core, µ_r = 1)' },
    ],
    schematicSummary: 'Two 20-turn coils of identical geometry: Coil A on plastic air form (µ_r = 1); Coil B on MnZn ferrite toroid (µ_r ≈ 2,000).',
    designCalculations: [
      'Air-core 20-turn coil: L_air ≈ 0.4 µH to 0.8 µH',
      'Ferrite toroid 20-turn coil (A_L = 1,100 nH/N²): L_ferrite = A_L · N² = 1,100 nH × 20² = 440,000 nH = 440 µH (~700×–1,000× higher inductance for the exact same 20 turns of wire!)',
    ],
    stepByStepBuild: [
      'Wind 20 neat, evenly spaced turns of AWG 24 magnet wire onto the plastic air form and tin the leads.',
      'Wind 20 neat turns onto the MnZn ferrite toroid and tin the leads.',
      'Measure L_s, DCR, and Q of both coils at 100 kHz on an LCR meter.',
    ],
    testAndVerificationMeasurements: [
      {
        measurement: 'DC Resistance (DCR) of Coil A vs. Coil B',
        expectedRange: 'Nearly identical (~35 mΩ to 55 mΩ) because wire length is the same',
        meterSetup: '4-wire milliohmmeter or LCR DCR mode',
      },
      {
        measurement: 'Inductance Ratio (L_ferrite / L_air) at 100 kHz',
        expectedRange: 'L_air ≈ 0.5 µH vs. L_ferrite ≈ 400–500 µH (>700× increase)',
        meterSetup: 'LCR meter at 100 kHz, 0.5 Vrms',
      },
    ],
    safetyPrecautions: ['Deburr or choose epoxy-coated ferrite toroids so sharp ceramic edges do not scrape through the wire enamel while pulling turns tight.'],
  },
  {
    id: 'proj-ind-09-safe-transformer-turns-ratio',
    projectNumber: 9,
    title: 'Lab 9: Measure Transformer Turns Ratio & Dot Polarity Using a Safe Isolated Low-Voltage AC Source',
    difficulty: 'Foundation',
    estimatedMinutes: 30,
    objective:
      'Measure the turns ratio n = V_p / V_s, verify the dot convention phase relationship (0° vs. 180°), and test series-aiding vs. series-opposing dual windings using a safe Class-2 isolated 12 VAC wall adapter.',
    billOfMaterials: [
      { item: 'Safe Isolated Low-Voltage AC Source', quantity: '1', spec: 'UL/CE Class-2 12 VAC, 500 mA plug-in wall transformer (NEVER raw AC mains!)' },
      { item: 'Test Transformer T1', quantity: '1', spec: 'Dual-secondary low-voltage PCB transformer (wired as 12 VAC : 6 VAC + 6 VAC step-down)' },
    ],
    schematicSummary:
      'Safe 12 VAC Class-2 Adapter → Primary of T1; Dual 6 VAC secondaries S1 and S2 probed on 2-channel oscilloscope and wired in series-aiding (12 VAC) vs. series-opposing (0 VAC).',
    designCalculations: [
      'Turns ratio per secondary: n = V_p / V_s(NL) = 12.0 VAC / 6.0 VAC = 2.00:1',
      'Series-Aiding (Dot of S1 → Load, Undotted S1 → Dotted S2): V_tot = V_S1 + V_S2 = 12.0 VAC',
      'Series-Opposing (Undotted S1 → Undotted S2): V_tot = V_S1 - V_S2 = 0.0 VAC (validates dot markings!)',
    ],
    stepByStepBuild: [
      'Power the test transformer’s 12 V winding exclusively from the isolated 12 VAC Class-2 wall adapter.',
      'Measure unloaded V_p and V_s1, V_s2 with a True-RMS DMM to calculate the exact turns ratio n = V_p / V_s.',
      'Connect Scope CH1 across the primary and CH2 across Secondary 1 to identify which secondary pin is in-phase (0°) with the primary dotted pin.',
      'Connect Secondary 1 and Secondary 2 in series-aiding (measuring 12 VAC) and then series-opposing (measuring ~0.0 VAC) to verify winding symmetry.',
    ],
    testAndVerificationMeasurements: [
      {
        measurement: 'Voltage Ratio n = V_p / V_s(NL)',
        expectedRange: '1.90 to 2.05 (for 2:1 step-down winding)',
        meterSetup: 'True-RMS DMM in AC Volts mode',
      },
      {
        measurement: 'Series-Opposing Secondary Voltage (V_S1 - V_S2)',
        expectedRange: '< 0.05 VAC (confirms matched turns and opposite phase connection)',
        meterSetup: 'True-RMS DMM in AC mV/V mode',
      },
    ],
    safetyPrecautions: [
      'MANDATORY SAFETY RULE: Never connect bare 120 VAC or 230 VAC mains cords to a breadboard! Always use a sealed, UL/CE-certified Class-2 low-voltage AC wall adapter (9 VAC or 12 VAC) for student transformer labs.',
    ],
  },
  {
    id: 'proj-ind-10-transformer-loading-regulation',
    projectNumber: 10,
    title: 'Lab 10: Measure Transformer Loading, Copper Loss Drop & Percent Voltage Regulation',
    difficulty: 'Intermediate',
    estimatedMinutes: 30,
    objective:
      'Measure the no-load vs. full-load secondary terminal voltage of the safe low-voltage transformer from Lab 9, extract the secondary-referred equivalent resistance R_eq,s, and verify the theoretical Voltage Regulation equation.',
    billOfMaterials: [
      { item: 'Safe 12 VAC Source & Test Transformer from Lab 9', quantity: '1', spec: '12 VAC → 6 VAC, 3 VA PCB transformer' },
      { item: 'Load Resistor R_load', quantity: '1', spec: '15 Ω, 5 W wirewound power resistor (I_s ≈ 400 mA at 6 V)' },
    ],
    schematicSummary:
      '12 VAC Source → Transformer Primary (R_p measured at DC) → Secondary (R_s measured at DC) → Switchable 15 Ω 5 W Load Resistor.',
    designCalculations: [
      'Measure R_p and R_s at DC with power disconnected, then calculate R_eq,s = R_s + R_p / n².',
      'Predicted full-load voltage drop: ΔV_s = I_s · R_eq,s; Voltage Regulation (%) = [(V_NL - V_FL) / V_FL] × 100%.',
    ],
    stepByStepBuild: [
      'With AC power disconnected, measure primary DCR (R_p) and secondary DCR (R_s) on your DMM.',
      'Apply the 12 VAC source and record exact unloaded secondary voltage V_s(NL) and primary voltage V_p.',
      'Connect the 15 Ω 5 W load resistor across the secondary, record full-load secondary voltage V_s(FL) and load current I_s = V_s(FL) / 15 Ω, and calculate % Regulation.',
    ],
    testAndVerificationMeasurements: [
      {
        measurement: 'Full-Load Voltage Drop ΔV_s = V_s(NL) - V_s(FL)',
        expectedRange: 'Matches I_s × (R_s + R_p/n²) within ±10%',
        meterSetup: 'True-RMS DMM AC Volts',
      },
      {
        measurement: 'Calculated Voltage Regulation (%)',
        expectedRange: '8% to 18% (typical for compact 3 VA PCB transformer)',
        meterSetup: 'Reg% = [(V_NL - V_FL) / V_FL] × 100%',
      },
    ],
    safetyPrecautions: ['Use only the isolated 12 VAC Class-2 adapter; the 15 Ω load resistor dissipates ~2.4 W and will become warm.'],
  },
  {
    id: 'proj-ind-11-lc-resonant-tank',
    projectNumber: 11,
    title: 'Lab 11: Build a Parallel & Series LC Resonant Circuit and Measure f₀ & Q',
    difficulty: 'Intermediate',
    estimatedMinutes: 30,
    objective:
      'Construct an LC resonant tank using a 100 µH inductor and a 10 nF C0G/film capacitor, measure the exact resonant frequency f₀ = 1/(2π√(LC)) = 159.15 kHz, and determine tank Q-factor from the -3 dB bandwidth.',
    billOfMaterials: [
      { item: 'Inductor L1', quantity: '1', spec: '100 µH ±5% high-Q radial or toroidal inductor' },
      { item: 'Capacitor C1', quantity: '1', spec: '10.0 nF ±2% C0G ceramic or polypropylene film capacitor' },
      { item: 'Feed Resistor R_feed', quantity: '1', spec: '10 kΩ 1% resistor (for loosely coupled parallel tank excitation)' },
    ],
    schematicSummary:
      'Function Generator Sine Output → R_feed (10 kΩ) → Parallel Tank (L1 = 100 µH || C1 = 10 nF) → Ground. Scope 10× Probe across the LC tank.',
    designCalculations: [
      'Resonant frequency: f₀ = 1 / (2π√(100 µH × 10 nF)) = 159.15 kHz',
      'Characteristic impedance: Z₀ = √(100 µH / 10 nF) = 100.0 Ω',
      'Loaded Q: Q_L = f₀ / (f_high,-3dB - f_low,-3dB)',
    ],
    stepByStepBuild: [
      'Wire L1 (100 µH) in parallel with C1 (10 nF) from the tank node to ground, and feed the tank from the function generator through R_feed = 10 kΩ.',
      'Use a 10× oscilloscope probe (low ~12 pF input capacitance) across the tank and sweep the function generator around 140 kHz–180 kHz to find the sharp voltage peak at f₀.',
      'Record peak amplitude V_max at f₀, then tune down to f_low and up to f_high where tank voltage drops to 0.707 × V_max (-3 dB) to compute Q = f₀ / (f_high - f_low).',
    ],
    testAndVerificationMeasurements: [
      {
        measurement: 'Measured Resonant Peak Frequency f₀',
        expectedRange: '152 kHz to 166 kHz (within ±5% component tolerance of 159.2 kHz)',
        meterSetup: 'Oscilloscope hardware frequency counter at peak voltage',
      },
      {
        measurement: 'Tank Quality Factor Q = f₀ / BW_-3dB',
        expectedRange: 'Q = 20 to 65 (depending on inductor core Q)',
        meterSetup: 'Frequency sweep between 0.707 × V_max points',
      },
    ],
    safetyPrecautions: ['Always use the oscilloscope probe in 10× attenuation mode (~12 pF); in 1× mode, the probe coaxial cable adds ~100 pF across your 10 nF tank!'],
  },
  {
    id: 'proj-ind-12-common-mode-choke-lab',
    projectNumber: 12,
    title: 'Lab 12: Observe Common-Mode Choke Attenuation vs. Differential-Mode Signal Transmission',
    difficulty: 'Intermediate',
    estimatedMinutes: 30,
    objective:
      'Prove experimentally on a dual-channel oscilloscope that a symmetric Common-Mode Choke passes desired differential-mode signals with near-zero loss while attenuating common-mode interference by >25–35 dB.',
    billOfMaterials: [
      { item: 'Common-Mode Choke CMC1', quantity: '1', spec: '10 mH dual-winding toroidal common-mode choke' },
      { item: 'Shunt Capacitors C1, C2', quantity: '2', spec: '10 nF film/ceramic capacitors (to ground)' },
      { item: 'Load Resistors R1, R2', quantity: '2', spec: '50 Ω or 100 Ω 1% resistors' },
    ],
    schematicSummary:
      'Test A (Common-Mode): Tie both input pins (1 & 2, dotted) of CMC1 together to a 200 kHz sine generator; terminate outputs (3 & 4) with 10 nF caps to GND. Test B (Differential-Mode): Drive Pin 1 (+), return via Pin 2 (-), feeding a differential 100 Ω load across Pins 3 & 4.',
    designCalculations: [
      'Common-Mode at 200 kHz: X_CM = 2π × 200 kHz × 10 mH = 12,566 Ω working against X_C(20 nF) = 39.8 Ω → Attenuation ≈ 20·log₁₀(12566 / 39.8) = -50 dB!',
      'Differential-Mode: Fluxes cancel in the core (Φ_DM = 0), so the signal sees only small winding DCR + leakage inductance and passes with < 0.5 dB loss.',
    ],
    stepByStepBuild: [
      'Perform Test A (Common-Mode Excitation): Drive both dotted inputs in parallel with a 5 Vpp, 200 kHz sine wave and measure the heavily attenuated output across the 10 nF shunt capacitors.',
      'Perform Test B (Differential-Mode Excitation): Send the signal out through Winding 1 and return it back through Winding 2 (opposing core fluxes) into a 100 Ω load resistor, and verify that full signal amplitude passes through unattenuated.',
    ],
    testAndVerificationMeasurements: [
      {
        measurement: 'Common-Mode Attenuation at 200 kHz (Test A)',
        expectedRange: 'Output < 50 mVpp from 5.0 Vpp input (> 40 dB attenuation)',
        meterSetup: 'Oscilloscope CH1 (Input) vs. CH2 (Output, 20 mV/div)',
      },
      {
        measurement: 'Differential-Mode Transmission at 200 kHz (Test B)',
        expectedRange: '> 90% of input amplitude transmitted cleanly to load',
        meterSetup: 'Oscilloscope CH1 vs. CH2',
      },
    ],
    safetyPrecautions: ['Ensure dot polarity is respected: for common-mode rejection, both forward conductors enter the dotted terminals on the source side.'],
  },
];

// ============================================================================
// PART 14: 16-QUESTION COMPREHENSIVE MASTERY ASSESSMENT QUIZ
// ============================================================================
export const INDUCTOR_QUIZ_BANK: ComponentQuizQuestion[] = [
  {
    id: 'quiz-ind-01',
    lessonId: 'comp-ind-lesson-01',
    question:
      '1. [Beginner Conceptual — Current Continuity & Kickback] A 50 mH solenoid coil carries a steady DC current of 2.0 A. What physical law explains why opening the switch in 100 ns without a clamping diode produces a destructive multi-kilovolt arc across the switch?',
    options: [
      'Ohm’s Law V = I·R requires voltage to drop to zero immediately.',
      'Faraday’s and Lenz’s Laws V_L = L·(di/dt): because magnetic flux linkage λ = L·I cannot change instantaneously, forcing di/dt = -2.0 A / 100 ns = -2×10⁷ A/s induces V_L = 50 mH × 2×10⁷ A/s = 1,000,000 V (limited only by parasitic capacitance and dielectric breakdown) to keep current flowing.',
      'Capacitive reactance X_C = 1/(2πfC) becomes infinite at high frequency.',
      'The resistance of copper wire increases to infinity when current stops.',
    ],
    correctIndex: 1,
    explanation:
      'An inductor enforces current continuity i_L(0+) = i_L(0-) because stored magnetic energy ½LI² cannot vanish in zero time. Interrupting 2.0 A in 100 ns creates an enormous negative di/dt, inducing a massive voltage spike V_L = L(di/dt) that arcs across mechanical contacts or avalanches transistors.',
    formulaReferenceLatex: 'V_L = L \\frac{di}{dt}, \\qquad E_L = \\frac{1}{2} L I^2',
  },
  {
    id: 'quiz-ind-02',
    lessonId: 'comp-ind-lesson-01',
    question:
      '2. [Beginner Conceptual — Ideal Solenoid vs. Ferrite Cores] Why can’t the textbook ideal solenoid equation L = µ₀·µ_r·N²·A / l be applied blindly to design a gapped ferrite E-core SMPS inductor?',
    options: [
      'Because ferrite cores do not conduct magnetic flux.',
      'Because the ideal solenoid equation only works at 50 Hz.',
      'Because in a gapped ferrite core, total magnetic reluctance ℛ_total = l_e/(µ₀µ_r A_e) + l_g/(µ₀ A_gap) is dominated by the discrete air gap l_g and its outward fringing flux, plus ferrite µ_r is nonlinear with DC bias H and temperature T.',
      'Because copper wire has skin effect.',
    ],
    correctIndex: 2,
    explanation:
      'The ideal solenoid formula assumes an infinitely long cylinder with uniform cross-section, constant µ_r, and zero air gap. In a gapped ferrite core (µ_r ≈ 2,500), even a 0.5 mm air gap has ~10×–20× more reluctance than the entire ferrite path, so inductance is controlled almost entirely by the gap l_g and gap fringing factor rather than ferrite µ_r.',
    formulaReferenceLatex: 'L_{\\text{gapped}} = \\frac{N^2}{\\mathcal{R}_{\\text{core}} + \\mathcal{R}_{\\text{gap}}} = \\frac{\\mu_0 N^2 A_e}{\\frac{l_e}{\\mu_r} + l_g}',
  },
  {
    id: 'quiz-ind-03',
    lessonId: 'comp-ind-lesson-02',
    question:
      '3. [Intermediate — Core Material Selection] How does the saturation behavior of a gapped MnZn ferrite inductor differ from a distributed-gap molded metal-composite or Sendust powder-core inductor?',
    options: [
      'Ferrite never saturates, whereas powder cores saturate at 0.1 T.',
      'Gapped MnZn ferrite has very low AC core loss up to its sharp saturation knee (B_sat ≈ 0.38 T at 100°C), above which inductance collapses abruptly; distributed-gap powder/composite cores have a much higher B_sat (1.0–1.5 T) and exhibit a gradual, forgiving "soft saturation" roll-off.',
      'Powder cores have zero DC resistance.',
      'Ferrite cores only work at DC.',
    ],
    correctIndex: 1,
    explanation:
      'MnZn ferrite is a sintered ceramic with a sharp B–H knee around 0.38 T at 100°C—crossing I_sat causes a precipitous drop in L. Metal-composite and Sendust powder cores distribute microscopic gaps between alloy grains, giving a high B_sat (1.05–1.5 T) and a smooth L(I) roll-off ideal for surviving transient current spikes.',
    formulaReferenceLatex: 'L_{\\text{inc}}(I) = N^2 \\frac{d\\Phi}{dI}',
  },
  {
    id: 'quiz-ind-04',
    lessonId: 'comp-ind-lesson-03',
    question:
      '4. [Advanced Magnetic Physics — Air-Gap Energy & Fringing] In a gapped ferrite inductor with µ_r = 2,500 and a 1.0 mm center-leg air gap, where is the majority of the ½LI² magnetic energy physically stored, and what happens if solid copper wire is wound directly against the air gap?',
    options: [
      'Energy is stored inside the copper wire; touching the gap cools the wire.',
      'Over 90% of the magnetic energy is stored inside the air gap (because energy density w_m = B²/(2µ₀µ_r) is 2,500× higher in air µ_r=1 than in ferrite at the same B), and fringing flux bowing out of the gap cuts through adjacent copper turns, inducing severe eddy-current hotspot heating.',
      'Energy is stored in the plastic bobbin; touching the gap increases inductance.',
      'An air gap reduces saturation current to zero.',
    ],
    correctIndex: 1,
    explanation:
      'Because magnetic flux density B is continuous across the core-to-air boundary, magnetic energy density w_m = B²/(2µ) is inversely proportional to permeability µ. Thus the low-permeability air gap stores >90% of the energy, while radial fringing flux near the gap induces intense eddy currents if solid conductors are placed within 2·l_g of the gap.',
    formulaReferenceLatex: 'w_{\\text{gap}} = \\frac{B^2}{2\\mu_0} = \\mu_r \\cdot w_{\\text{ferrite}}',
  },
  {
    id: 'quiz-ind-05',
    lessonId: 'comp-ind-lesson-03',
    question:
      '5. [Datasheet Interpretation — Ferrite Temperature Dependence] A power MnZn ferrite core datasheet specifies B_sat = 490 mT at 25°C and B_sat = 380 mT at 100°C. Which value MUST you use when calculating minimum turns N_min = L·I_pk/(B_max·A_e) for an SMPS inductor?',
    options: [
      'Always use the 25°C value (490 mT) because the converter starts up at room temperature.',
      'Use the average of the two values (435 mT).',
      'Always design below the 100°C high-temperature B_sat value (e.g., B_max ≤ 300 mT vs. 380 mT B_sat at 100°C), because ferrite B_sat drops as the core warms up under load; designing for 490 mT causes thermal saturation failure once the board heats up!',
      'B_sat does not affect inductance.',
    ],
    correctIndex: 2,
    explanation:
      'Power ferrites lose ~20%–25% of their saturation flux density between 25°C and 100°C. An inductor designed around room-temperature B_sat will saturate as soon as enclosure ambient and self-heating warm the core to 85°C–100°C.',
    formulaReferenceLatex: 'B_{\\text{pk}} = \\frac{L \\, I_{\\text{pk}}}{N \\, A_e} \\le 0.80 \\, B_{\\text{sat}}(100^\\circ\\text{C})',
  },
  {
    id: 'quiz-ind-06',
    lessonId: 'comp-ind-lesson-04',
    question:
      '6. [Intermediate Calculation — Transformer Turns Ratio & Impedance] An audio/RF impedance-matching transformer has N_p = 120 turns on the primary and N_s = 30 turns on the secondary. If an 8.0 Ω resistive load is connected across the secondary, what reflected impedance Z_p is seen looking into the primary terminals?',
    options: [
      '2.0 Ω',
      '32.0 Ω',
      '128.0 Ω',
      '512.0 Ω',
    ],
    correctIndex: 2,
    explanation:
      'Turns ratio n = N_p / N_s = 120 / 30 = 4.0. Impedance transforms as the SQUARE of the turns ratio: Z_p = n² · Z_s = (4.0)² × 8.0 Ω = 16 × 8.0 Ω = 128.0 Ω.',
    formulaReferenceLatex: 'Z_p = \\left(\\frac{N_p}{N_s}\\right)^2 Z_s = 4^2 \\times 8.0\\text{ }\\Omega = 128.0\\text{ }\\Omega',
  },
  {
    id: 'quiz-ind-07',
    lessonId: 'comp-ind-lesson-04',
    question:
      '7. [Conceptual & Safety — Flyback vs. True Transformer] Why does a Flyback converter "transformer" require a discrete air gap and opposite primary/secondary dot polarity, whereas a Forward or Full-Bridge transformer uses an ungapped core?',
    options: [
      'Because Flyback converters operate at 50 Hz.',
      'Because in a Flyback converter, the secondary diode is reverse-biased when the primary switch is ON—primary and secondary never conduct simultaneously! The core must store 100% of the cycle energy ½L_p·I_pk² in its air gap during t_on and release it to the secondary during t_off.',
      'Because an air gap increases primary inductance.',
      'Because Forward converters do not provide galvanic isolation.',
    ],
    correctIndex: 1,
    explanation:
      'In a Forward or Bridge transformer, primary and secondary conduct at the same time so their Ampere-turns cancel (N_p·I_p ≈ N_s·I_s) and the core stores almost no energy. A Flyback magnetic component is a gapped coupled inductor that stores all cycle energy in its air gap during t_on while the secondary is blocked.',
    formulaReferenceLatex: 'E_{\\text{flyback}} = \\frac{1}{2} L_p I_{\\text{pk}}^2',
  },
  {
    id: 'quiz-ind-08',
    lessonId: 'comp-ind-lesson-04',
    question:
      '8. [Safety Hazard — Autotransformers & Current Transformers] Which two transformer practices represent severe electrical safety hazards on the test bench?',
    options: [
      'Using a toroidal transformer and using Litz wire.',
      'Measuring DCR with a DMM and measuring L_m at 100 kHz.',
      '(1) Using a variable autotransformer (Variac) as a mains safety isolation transformer (it has a shared single winding and ZERO galvanic isolation!), and (2) Open-circuiting the secondary of an energized Current Transformer (CT), which drives the core into saturation and induces lethal multi-kilovolt spikes.',
      'Connecting two secondary windings in series-aiding.',
    ],
    correctIndex: 2,
    explanation:
      'An autotransformer shares a continuous winding between input and output, passing lethal mains earth reference directly to the device under test. An energized Current Transformer without its secondary burden resistor has zero opposing secondary MMF, turning all primary load current into magnetizing current and generating kilovolt spikes.',
    formulaReferenceLatex: 'N_p I_p - N_s I_s = N_p I_m',
  },
  {
    id: 'quiz-ind-09',
    lessonId: 'comp-ind-lesson-06',
    question:
      '9. [Intermediate Calculation — Buck Converter Magnetics] A synchronous Buck converter steps V_in = 20 V down to V_out = 5.0 V at I_out = 4.0 A with switching frequency f_s = 250 kHz and inductance L = 15 µH. What are the CCM duty cycle D, peak-to-peak ripple current ΔI_L, and peak inductor current I_pk?',
    options: [
      'D = 25%, ΔI_L = 1.00 A, I_pk = 4.50 A',
      'D = 25%, ΔI_L = 2.00 A, I_pk = 6.00 A',
      'D = 75%, ΔI_L = 1.00 A, I_pk = 5.00 A',
      'D = 20%, ΔI_L = 0.50 A, I_pk = 4.25 A',
    ],
    correctIndex: 0,
    explanation:
      'D = V_out / V_in = 5 / 20 = 0.25 (25%). Ripple current ΔI_L = (V_in - V_out)·D / (L·f_s) = (20 - 5) × 0.25 / (15×10⁻⁶ H × 250×10³ Hz) = 3.75 / 3.75 = 1.00 A. Peak current I_pk = I_out + ΔI_L/2 = 4.0 + 0.50 = 4.50 A.',
    formulaReferenceLatex: '\\Delta I_L = \\frac{(V_{\\text{in}} - V_{\\text{out}})D}{L f_s} = \\frac{15 \\times 0.25}{15\\,\\mu\\text{H} \\times 250\\,\\text{kHz}} = 1.00\\text{ A}',
  },
  {
    id: 'quiz-ind-10',
    lessonId: 'comp-ind-lesson-06',
    question:
      '10. [Intermediate Calculation — Boost Converter Input Current Trap] A Boost converter steps V_in = 4.0 V up to V_out = 16.0 V to supply an output load current of I_out = 1.0 A at 90% efficiency. What average DC current I_L,avg flows through the boost inductor?',
    options: [
      '0.25 A',
      '1.00 A (same as I_out)',
      '4.44 A (because the boost inductor is on the input side where I_L,avg = I_in = I_out / [(1 - D)·η] = 1.0 / (0.25 × 0.90) = 4.44 A!)',
      '2.00 A',
    ],
    correctIndex: 2,
    explanation:
      'In a Boost converter, D = 1 - 4/16 = 0.75, and the inductor is in series with V_in. By power conservation, average inductor current is I_in = I_out / [(1 - D)·η] = 1.0 A / (0.25 × 0.90) = 4.44 A. Picking a 1.5 A inductor based on I_out = 1 A causes immediate magnetic saturation!',
    formulaReferenceLatex: 'I_{L,\\text{avg}} = I_{\\text{in}} = \\frac{I_{\\text{out}}}{(1 - D)\\,\\eta}',
  },
  {
    id: 'quiz-ind-11',
    lessonId: 'comp-ind-lesson-07',
    question:
      '11. [Advanced SMPS Design — Faraday Shield & Interleaving] When placing a 1-turn copper foil Faraday electrostatic shield between primary and secondary windings inside an SMPS transformer to reduce common-mode EMI, what assembly rule is mandatory?',
    options: [
      'Solder the overlapping ends of the copper foil together tightly around the core.',
      'Insulate the overlapping ends of the copper foil with Kapton/Mylar tape so they NEVER touch electrically—if the ends touch, the foil forms a 1-turn shorted secondary winding that will destroy the primary MOSFET on the first switching pulse!',
      'Connect the shield directly between AC Line and Neutral.',
      'Use steel foil instead of copper.',
    ],
    correctIndex: 1,
    explanation:
      'A Faraday shield must act as an open-loop electrostatic plate connected at one point to Primary DC Ground (or Secondary Ground) without forming a closed conductive loop around the magnetic core leg.',
    formulaReferenceLatex: 'V_{\\text{loop}} = \\oint \\mathbf{E}\\cdot d\\mathbf{l} = -\\frac{d\\Phi}{dt}',
  },
  {
    id: 'quiz-ind-12',
    lessonId: 'comp-ind-lesson-12',
    question:
      '12. [Protection & Relays — Diode vs. Diode+Zener Clamp] Why does replacing a plain antiparallel 1N4007 flyback diode across a 24 V DC relay coil with a 1N4007 + series 24 V Zener diode dramatically increase the electrical contact life of the relay?',
    options: [
      'Because Zener diodes reduce coil current while the relay is ON.',
      'Because a plain 0.7 V diode clamps the turn-off voltage so low (di/dt = -0.7V/L) that coil current circulates for 15–20 ms, causing the relay armature to open sluggishly and arc/weld its contacts; allowing V_coil to swing to -24.7 V dissipates ½LI² 5×–6× faster so contacts snap open cleanly.',
      'Because 1N4007 diodes cannot handle 24 V.',
      'Because Zener diodes eliminate coil inductance.',
    ],
    correctIndex: 1,
    explanation:
      'By V_L = L(di/dt), the rate of magnetic flux collapse is directly proportional to the clamping voltage allowed across the coil during turn-off. A Diode + Zener (or TVS) clamp balances safe transistor V_DS against fast armature release.',
    formulaReferenceLatex: '\\frac{di}{dt} = -\\frac{V_{\\text{clamp}} + i R_{\\text{coil}}}{L}',
  },
  {
    id: 'quiz-ind-13',
    lessonId: 'comp-ind-lesson-12',
    question:
      '13. [EMI Engineering — Ferrite Beads] What is the primary physical difference between a high-Q RF inductor and an EMI suppression chip ferrite bead at 100 MHz, and what happens if excessive DC load current flows through the ferrite bead?',
    options: [
      'They are identical.',
      'Above its crossover frequency (10–30 MHz), an EMI ferrite bead is engineered so its impedance Z(f) = R(f) + jX_L(f) is predominantly RESISTIVE (R ≫ X_L), absorbing RF noise as heat rather than reflecting it; however, high DC bias current saturates the ferrite and collapses its 100 MHz impedance by up to 80%.',
      'Ferrite beads only block DC current.',
      'Ferrite beads increase their impedance when saturated.',
    ],
    correctIndex: 1,
    explanation:
      'Lossy ferrite beads dissipate high-frequency noise resistively via magnetic domain relaxation losses, but their tiny internal ferrite path saturates easily under DC bias—always check the Z vs. I_DC derating curve.',
    formulaReferenceLatex: 'Z_{\\text{bead}}(f) = R_{\\text{DC}} + R_{\\text{ferrite}}(f) + jX_L(f)',
  },
  {
    id: 'quiz-ind-14',
    lessonId: 'comp-ind-lesson-13',
    question:
      '14. [Datasheet Interpretation — I_sat vs. I_rms] A shielded power inductor datasheet lists I_sat = 3.2 A (at 30% L drop) and I_rms = 5.0 A (for ΔT = 40°C). Can this inductor be safely used in a Boost converter where average current is I_rms = 3.0 A and peak current is I_pk = 3.8 A?',
    options: [
      'Yes, because average current 3.0 A is well below I_rms = 5.0 A.',
      'No! Even though thermal RMS current (3.0 A < 5.0 A) is fine, the instantaneous peak current I_pk = 3.8 A exceeds the magnetic saturation rating I_sat = 3.2 A, driving the core into hard saturation every switching cycle.',
      'Yes, because I_sat only applies at 60 Hz.',
      'Yes, if you add a heatsink.',
    ],
    correctIndex: 1,
    explanation:
      'Both limits must be satisfied independently: I_pk(worst-case) < I_sat (magnetic flux limit) AND I_L,rms < I_rms (thermal copper heating limit). A heatsink cannot prevent magnetic core saturation when I_pk > I_sat!',
    formulaReferenceLatex: 'I_{\\text{pk}} \\le 0.80 \\, I_{\\text{sat}}(100^\\circ\\text{C}) \\quad \\text{AND} \\quad I_{L,\\text{rms}} \\le I_{\\text{rms,rated}}',
  },
  {
    id: 'quiz-ind-15',
    lessonId: 'comp-ind-lesson-15',
    question:
      '15. [Troubleshooting Scenario — Why DCR Alone Fails] An SMPS flyback transformer has 120 turns on its primary with a nominal DC resistance of 1.20 Ω. An internal voltage spike shorts two adjacent turns together (1 shorted turn). Why does a DMM resistance check fail to catch this fault, and which bench test catches it immediately?',
    options: [
      'A DMM catches it easily because resistance drops to 0.00 Ω.',
      'Shorting 1 turn out of 120 changes DC resistance by less than 1% (1.20 Ω → 1.19 Ω, indistinguishable from normal tolerance), yet that 1 shorted turn acts as a shorted secondary that collapses inductance L by >85% and damps a Ring Tester / LCR Q-factor test to ~1 cycle!',
      'Only an X-ray machine can detect a shorted turn.',
      'A 500 V Megohmmeter between primary and secondary catches a turn-to-turn primary short.',
    ],
    correctIndex: 1,
    explanation:
      'DC resistance only measures total wire length/cross-section and misses single shorted turns completely. An LCR meter (measuring L_s and Q at 100 kHz) or an LC Ring Tester detects a single shorted turn on ANY winding immediately.',
    formulaReferenceLatex: 'Q_{\\text{ring}} \\approx \\pi N_{1/e} \\implies \\text{collapses to } \\le 1\\text{--}2\\text{ rings on a shorted turn}',
  },
  {
    id: 'quiz-ind-16',
    lessonId: 'comp-ind-lesson-16',
    question:
      '16. [Practical Lab Assessment — Common-Mode Chokes & Safe Transformer Probing] Why can a 20 mH Common-Mode Choke wound on an ungapped high-permeability (µ_r = 10,000) core carry 8 A of load current without saturating, whereas a single-winding 20 mH inductor on the same core saturates at 50 mA?',
    options: [
      'Because Common-Mode Chokes use superconducting wire.',
      'Because in a Common-Mode Choke, forward load current on Line and return load current on Neutral flow through matched windings in opposite magnetic directions, so their DC/differential magnetomotive forces cancel (N·I_L - N·I_N = 0) inside the core!',
      'Because Common-Mode Chokes have a 10 mm air gap.',
      'Because load current only flows through the chassis ground wire.',
    ],
    correctIndex: 1,
    explanation:
      'Balanced differential currents produce equal and opposite magnetic fluxes in the two windings of a Common-Mode Choke, resulting in zero net core magnetization from load current while common-mode noise currents add constructively.',
    formulaReferenceLatex: '\\Phi_{\\text{DM,core}} = \\frac{N I_{\\text{load}} - N I_{\\text{load}}}{\\mathcal{R}_{\\text{core}}} = 0',
  },
];

// ============================================================================
// CANONICAL 19-SECTION MAPPING & AUTHORITATIVE ENGINEERING REFERENCES
// ============================================================================
export const INDUCTOR_CANONICAL_19_SECTIONS: CanonicalChapterSectionMapItem[] =
  createCanonical19SectionMapping({
    1: {
      summary: 'Inductor and transformer definitions, schematic symbols (air, iron, ferrite, gapped, tapped, dot polarity), and unit conventions (H, Wb, T, A/m).',
      lessonIds: ['comp-ind-lesson-01', 'comp-ind-lesson-04'],
    },
    2: {
      summary: 'Ampère’s law, magnetic flux Φ, flux density B, field intensity H, permeability µ, reluctance ℛ, Hopkinson’s law, Faraday’s law, and Lenz’s law.',
      lessonIds: ['comp-ind-lesson-01', 'comp-ind-lesson-03'],
    },
    3: {
      summary: 'Internal construction of all 28 inductor types (air, MnZn/NiZn ferrite, powdered iron, Sendust, nanocrystalline, amorphous, planar, composite) and 18 transformer types.',
      lessonIds: ['comp-ind-lesson-02', 'comp-ind-lesson-04', 'comp-ind-lesson-07'],
    },
    4: {
      summary: 'V_L = L(di/dt), E_L = ½LI², X_L = 2πfL, ideal vs. finite-length-approximated (Wheeler-form) solenoid equations, gapped reluctance L = N²/(ℛ_c+ℛ_g), and Steinmetz transformer equivalent circuits.',
      lessonIds: ['comp-ind-lesson-01', 'comp-ind-lesson-04', 'comp-ind-lesson-05'],
    },
    5: {
      summary: 'Complete taxonomy of 28 core/construction/special-purpose inductors and 18 mains, SMPS, RF, audio, instrument, and planar transformers.',
      lessonIds: ['comp-ind-lesson-02', 'comp-ind-lesson-04'],
    },
    6: {
      summary: 'Complete 60-item practical application catalogue across Switching Converters (1–20), Signal/Audio Filtering (21–33), RF/Comm (34–44), Motors/Actuators (45–53), and Protection/EMI (54–60).',
      lessonIds: ['comp-ind-lesson-08', 'comp-ind-lesson-09', 'comp-ind-lesson-10', 'comp-ind-lesson-11', 'comp-ind-lesson-12'],
    },
    7: {
      summary: 'Line-by-line datasheet interpretation: L₀, I_sat (10%/30% ΔL, 25°C vs. 100°C), I_rms (ΔT=40°C), DCR, SRF, Q, A_L, B_sat, Steinmetz P_v curves, L_m, L_leak, and V_iso.',
      lessonIds: ['comp-ind-lesson-03', 'comp-ind-lesson-04', 'comp-ind-lesson-13'],
    },
    8: {
      summary: 'Annotated circuit designs with node voltages and current loops for Buck, Boost, Flyback + RCD clamp, Forward, CMC/DMC EMI filters, RF L-match, and relay clamps.',
      lessonIds: ['comp-ind-lesson-06', 'comp-ind-lesson-07', 'comp-ind-lesson-12', 'comp-ind-lesson-14'],
    },
    9: {
      summary: '16 detailed worked numerical calculations covering all 20 required magnetic and transformer design equations.',
      lessonIds: ['comp-ind-lesson-01', 'comp-ind-lesson-05', 'comp-ind-lesson-06', 'comp-ind-lesson-07', 'comp-ind-lesson-14'],
    },
    10: {
      summary: '15 range-validated interactive magnetic and transformer calculators with intermediate steps, assumptions, and saturation/thermal warnings.',
      lessonIds: ['comp-ind-lesson-01', 'comp-ind-lesson-04', 'comp-ind-lesson-05', 'comp-ind-lesson-06'],
    },
    11: {
      summary: '8-step systematic engineering selection workflow distinguishing magnetic saturation current I_sat from thermal RMS current I_rms.',
      lessonIds: ['comp-ind-lesson-02', 'comp-ind-lesson-06', 'comp-ind-lesson-13'],
    },
    12: {
      summary: 'Common engineering pitfalls: using ideal solenoid equations on gapped ferrite, designing with 25°C B_sat, sizing Boost L for I_out instead of I_in, plain relay diode contact welding, and open CT secondaries.',
      lessonIds: ['comp-ind-lesson-01', 'comp-ind-lesson-04', 'comp-ind-lesson-06', 'comp-ind-lesson-12', 'comp-ind-lesson-13'],
    },
    13: {
      summary: '10 bench measurement methods (DMM, LCR, ESR, Scope, Function Gen, Ring Tester, Impedance Analyser, Current Probe, Thermal Camera, Megohmmeter) and why DCR alone never proves a coil is healthy.',
      lessonIds: ['comp-ind-lesson-15'],
    },
    14: {
      summary: '9 physical failure modes (open winding, shorted turns, saturation, thermal runaway, insulation breakdown, cracked core, leakage spike, pad damage, coil whine) and 8 troubleshooting guides.',
      lessonIds: ['comp-ind-lesson-15'],
    },
    15: {
      summary: '12 safe low-voltage (<24 V SELV / isolated Class-2 AC) laboratory experiments with BOMs, schematics, calculations, and scope verification.',
      lessonIds: ['comp-ind-lesson-16'],
    },
    16: {
      summary: 'Side-by-side comparison matrix across 8 magnetic core and construction technologies.',
      lessonIds: ['comp-ind-lesson-02', 'comp-ind-lesson-03', 'comp-ind-lesson-13'],
    },
    17: {
      summary: 'Cross-links to Capacitors (LC filters/snubbers), Diodes (freewheeling/rectifiers), MOSFETs (switching nodes), Power ICs (SMPS controllers), and Protection (TVS/MOV).',
      lessonIds: ['comp-ind-lesson-06', 'comp-ind-lesson-12', 'comp-ind-lesson-16'],
    },
    18: {
      summary: '16-question mastery assessment quiz spanning beginner concepts, intermediate calculations, advanced SMPS magnetics, datasheet reading, and bench diagnostics.',
      lessonIds: ['comp-ind-lesson-16'],
    },
    19: {
      summary: 'Curated one-click AI Mentor prompts for deep interactive exploration of magnetic circuit design and troubleshooting.',
      lessonIds: ['comp-ind-lesson-01', 'comp-ind-lesson-06', 'comp-ind-lesson-07', 'comp-ind-lesson-15'],
    },
  });

export const INDUCTOR_REFERENCES = [
  {
    title: 'Transformer and Inductor Design Handbook (4th Edition)',
    authorOrStandard: 'Colonel Wm. T. McLyman (CRC Press)',
    sectionNote: 'Authoritative reference for Area-Product (A_p), Core Geometry (K_g), gapped reluctance, fringing flux factor, and Litz wire design.',
  },
  {
    title: 'High-Frequency Magnetic Components (2nd Edition)',
    authorOrStandard: 'Marian K. Kazimierczuk (Wiley)',
    sectionNote: 'Rigorous derivations of Dowell’s skin and proximity effect equations, Steinmetz core losses, and SMPS coupled inductors.',
  },
  {
    title: 'IEC 62368-1 & IEC 61558: Safety of Power Transformers, Power Supplies, Reactors & Audio/Video/ICT Equipment',
    authorOrStandard: 'International Electrotechnical Commission (IEC)',
    sectionNote: 'Defines basic, supplementary, and reinforced insulation creepage, clearance, margin tape, and Triple-Insulated Wire (TIW) safety standards.',
  },
  {
    title: 'Trilogy of Magnetics (Design Guide for EMI Filter Design, SMPS & RF Inductors)',
    authorOrStandard: 'Würth Elektronik / TDK EPCOS / Magnetics Inc. / Micrometals Application Notes',
    sectionNote: 'Industry manufacturer specifications for MnZn/NiZn ferrites, Sendust (Kool Mµ), powder cores, and molded composite SMD power inductors.',
  },
];
