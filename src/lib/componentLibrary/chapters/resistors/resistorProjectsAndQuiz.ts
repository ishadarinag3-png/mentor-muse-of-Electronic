import type {
  ComponentFailureMode,
  ComponentPracticalProject,
  ComponentQuizQuestion,
  ComponentTroubleshootingStep,
} from '../../types';
import { createCanonical19SectionMapping } from '../../chapterTemplate';

export const RESISTOR_FAILURE_MODES: readonly ComponentFailureMode[] = [
  {
    id: 'fail-res-01-thermal-open',
    failureTitle: '1. Thermal Overload & Open-Circuit Film Vaporization',
    symptomOnBoard: 'Discolored/charred package center, cracked protective glaze, and infinite resistance (OL on DMM). Downstream circuit receives 0 V.',
    rootCausePhysics: 'Continuous Joule heating P = I²R or ambient temperature T_amb exceeded the manufacturer derating curve, driving film hot-spot temperature above T_max (155°C/175°C) until the resistive trace oxidized and melted open.',
    diagnosticProcedure: [
      'Inspect resistor body under magnification for center browning or micro-cracks in the laser-trim kerf.',
      'Measure resistance in-circuit: parallel board paths can only LOWER the reading (R_measured = R_test ∥ R_parallel ≤ R_test, the chapter rule of Lesson 16 / trb-res-01/02). An open resistor therefore reads the parallel network resistance — which may be LOWER than, equal to, or higher than nominal — or OL if no parallel path exists. A reading ABOVE nominal × (1 + tolerance) proves the part has drifted high or opened; a low reading is inconclusive, so lift one lead and re-measure out-of-circuit before condemning or clearing the part.',
      'Check downstream semiconductors (MOSFETs, capacitors, Zeners) for a short circuit that caused the overcurrent.',
    ],
    preventionDesignRule: 'Always evaluate P_allow(T_amb) using the datasheet thermal derating curve at maximum enclosure temperature, and provide adequate PCB copper pad area.',
  },
  {
    id: 'fail-res-02-sulfur-corrosion',
    failureTitle: '2. Silver-Sulfide (Ag2S) Creep Corrosion in SMD Thick-Film Resistors',
    symptomOnBoard: 'Intermittent high resistance followed by permanent open circuit on SMD resistors in industrial, automotive, rubber-curing, or pollution-exposed equipment. Black crystalline whiskers visible at the termination edge.',
    rootCausePhysics: 'Atmospheric sulfur gases (H2S, SO2) penetrate the microscopic gap between the protective overcoat and the silver (Ag) inner electrode of standard thick-film SMD resistors, forming non-conductive Silver Sulfide (Ag2S) until the inner electrode is severed.',
    diagnosticProcedure: [
      'Measure suspect SMD resistors in-circuit; corroded parts read tens of kilohms or open (OL) instead of nominal.',
      'Inspect the boundary between the white ceramic end-cap and black overcoat under a microscope for dark gray/black Ag2S growth.',
    ],
    preventionDesignRule: 'Specify ASTM B809 certified Anti-Sulfur SMD resistors (which use a gold/palladium-silver inner electrode or a protective polymer barrier layer) for automotive, industrial, and outdoor designs.',
  },
  {
    id: 'fail-res-03-pulse-kerf-arc',
    failureTitle: '3. Single-Pulse Surge Vaporization at the Laser-Trim Kerf',
    symptomOnBoard: 'Resistor looks externally pristine with zero charring, yet measures completely open (OL) or has drifted +20% to +500% high after power-on or ESD events.',
    rootCausePhysics: 'During a brief microsecond/millisecond capacitor inrush or voltage transient, current crowds intensely around the sharp tip of the L-cut or serpentine laser-trim kerf. Adiabatic local heating vaporizes the microscopic metal/cermet bridge before heat can conduct into the ceramic substrate.',
    diagnosticProcedure: [
      'Measure resistance precisely and compare against ±1% tolerance bounds.',
      'Capture turn-on current waveform with a current probe to compute ∫i²R dt pulse energy.',
    ],
    preventionDesignRule: 'Use untrimmed surge-tolerant thick-film, double-sided pulse SMD, metal-oxide, or wirewound resistors whenever pulse energy E_p exceeds 10 mJ.',
  },
  {
    id: 'fail-res-04-hv-dielectric-flashover',
    failureTitle: '4. High-Voltage Surface Tracking & Dielectric Breakdown',
    symptomOnBoard: 'Carbonized conductive track underneath or across the top of an SMD resistor on a 250 V–1000 V node; SMPS output voltage runs away or blows the mains fuse.',
    rootCausePhysics: 'Applied continuous or transient voltage exceeded the package Maximum Working Voltage V_max (e.g., >150 V across an 0805 or >200 V across a 1206), or flux/moisture contamination reduced creepage resistance between the solder pads.',
    diagnosticProcedure: [
      'Inspect underneath the desoldered SMD package for black carbon tracking across the FR-4 solder mask.',
      'Verify the node voltage against the package RCWV rating.',
    ],
    preventionDesignRule: 'Divide high voltages (> 150 V) across 3 to 4 series resistors, route isolation slots in the PCB under high-voltage resistors, and apply conformal coating.',
  },
  {
    id: 'fail-res-05-solder-fatigue',
    failureTitle: '5. Thermo-Mechanical Solder Joint Fatigue on Large SMD Packages (2010 / 2512)',
    symptomOnBoard: 'Intermittent open circuit that reconnects when pressing down on the resistor with an insulated probe; hairline crack through the solder fillet.',
    rootCausePhysics: 'Alumina ceramic (CTE ≈ 6.5 ppm/°C) expands much less than FR-4 fiberglass PCB (CTE ≈ 14–17 ppm/°C). Repeated power/thermal cycling on long 2010/2512 packages shears the rigid lead-free SAC305 solder fillets.',
    diagnosticProcedure: [
      'Inspect the toe and heel of both solder fillets at a 45° angle under a stereo microscope during gentle board flexure.',
    ],
    preventionDesignRule: 'Use flexible polymer-termination SMD resistors, orient long packages parallel to board bend axes, or use two smaller 1206/1210 resistors in parallel/series instead of one rigid 2512.',
  },
  {
    id: 'fail-res-06-potentiometer-wiper-wear',
    failureTitle: '6. Potentiometer Track Oxidation & Wiper Contact Dropout',
    symptomOnBoard: 'Scratchy audio bursts, erratic ADC jumps, or momentary open-circuit spikes as the shaft is rotated.',
    rootCausePhysics: 'Mechanical abrasion of the carbon/cermet track, dust ingress, or arcing caused by passing excessive DC current through the sliding wiper contact.',
    diagnosticProcedure: [
      'Monitor wiper voltage on an oscilloscope while slowly sweeping the shaft from minimum to maximum.',
    ],
    preventionDesignRule: 'Block DC current from audio potentiometer wipers using coupling capacitors, and tie the unused end terminal to the wiper in 2-terminal rheostat circuits.',
  },
];

export const RESISTOR_TROUBLESHOOTING_GUIDE: readonly ComponentTroubleshootingStep[] = [
  {
    id: 'trb-res-01-in-circuit-high',
    scenario: 'A 10.0 kΩ (±1%) resistor measures 14.8 kΩ while still soldered in-circuit on a powered-down PCB.',
    observedMeasurement: 'R_measured = 14.8 kΩ (> 10.1 kΩ upper tolerance limit).',
    suspectedFault: 'Resistor has suffered partial film cracking, pulse kerf erosion, or silver-sulfide corrosion.',
    verificationSteps: [
      'Confirm power is completely off and adjacent capacitors are discharged (0.00 V DC across resistor).',
      'Recognize that parallel PCB paths can only LOWER apparent resistance—they can never raise it above 10.1 kΩ.',
    ],
    correctiveAction: 'Replace the resistor immediately and inspect whether pulse overload or sulfur exposure caused the upward drift.',
  },
  {
    id: 'trb-res-02-in-circuit-low',
    scenario: 'A 47.0 kΩ (±1%) resistor measures 8.2 kΩ while soldered in-circuit.',
    observedMeasurement: 'R_measured = 8.2 kΩ (< 46.53 kΩ lower tolerance limit).',
    suspectedFault: 'Normal parallel loading from other board components (resistors basically never fail low/shorted on their own).',
    verificationSteps: [
      'Switch DMM to Low-Power Ohm mode (< 0.4 V) so semiconductor junctions do not conduct, and reverse the red/black probes.',
      'If still low, desolder and lift one end of the resistor off its pad and re-measure across the isolated component.',
    ],
    correctiveAction: 'If the isolated resistor measures 47.0 kΩ ±1%, resolder it and trace the schematic for the parallel path or shorted capacitor.',
  },
  {
    id: 'trb-res-03-divider-sag',
    scenario: 'A 100 kΩ / 100 kΩ battery divider from 12.0 V should output 6.00 V, but your microcontroller ADC consistently reads 4.85 V.',
    observedMeasurement: 'V_out drops when ADC sampling occurs or when loaded by a downstream input.',
    suspectedFault: 'Divider Thévenin source impedance (R_th = 50 kΩ) exceeds the MCU SAR ADC maximum source impedance limit (typically ≤ 10 kΩ).',
    verificationSteps: [
      'Measure V_out with a 10 MΩ DMM while the MCU pin is configured as analog input.',
      'Observe the voltage droop blip on V_out with an oscilloscope during each ADC conversion trigger.',
    ],
    correctiveAction: 'Add a 47 nF–100 nF ceramic capacitor from the ADC pin to GND to supply the instantaneous sampling charge, or buffer the divider with an op-amp follower.',
  },
  {
    id: 'trb-res-04-shunt-offset',
    scenario: 'A 5.0 mΩ low-side current shunt reports 13.5 A when a calibrated bench ammeter in series shows exactly 10.0 A (+35% gain error).',
    observedMeasurement: 'Amplifier input sees 67.5 mV instead of 50.0 mV at 10.0 A.',
    suspectedFault: '2-wire sense layout is measuring 1.75 mΩ of high-current copper trace and solder joint resistance in series with the 5.0 mΩ shunt.',
    verificationSteps: [
      'Probe differential voltage directly on the inner metal element tips of the shunt (50.0 mV) versus at the amplifier input pins (67.5 mV).',
    ],
    correctiveAction: 'Cut the shared ground/power trace connection to the amplifier inputs and run a dedicated twisted/differential Kelvin sense pair directly to the inner shunt pad edges.',
  },
  {
    id: 'trb-res-05-i2c-hang',
    scenario: 'An I²C sensor bus works at 100 kHz but fails with NACK errors when switched to 400 kHz Fast Mode.',
    observedMeasurement: 'Oscilloscope on SDA/SCL shows slow exponential rising edges taking 680 ns from 0.3 V_DD to 0.7 V_DD.',
    suspectedFault: 'Pull-up resistors R_p (e.g., 10 kΩ) are too large for the total bus capacitance C_b, violating the 300 ns Fast-Mode rise-time limit.',
    verificationSteps: [
      'Estimate C_b from measured rise time: C_b = t_r / (0.8473 · R_p) = 680 ns / (0.8473 × 10 kΩ) ≈ 80 pF.',
    ],
    correctiveAction: 'Replace the 10 kΩ pull-up resistors with 2.2 kΩ (yielding t_r ≈ 150 ns < 300 ns while keeping sink current at 1.3 mA < 3 mA).',
  },
];

export const RESISTOR_PRACTICAL_PROJECTS: readonly ComponentPracticalProject[] = [
  {
    id: 'proj-res-01-multi-rail-led-tester',
    projectNumber: 1,
    title: 'Project 1: Multi-Rail Constant-Brightness LED Indicator & Ballast Thermal Comparison',
    difficulty: 'Foundation',
    estimatedMinutes: 35,
    objective: 'Design, build, and thermally verify LED current-limiting networks for 3.3 V, 5.0 V, 12.0 V, and 24.0 V rails, and prove experimentally why dedicated branch resistors outperform a shared parallel resistor.',
    billOfMaterials: [
      { item: 'Red Diffused 5mm LEDs (V_F ≈ 2.0 V @ 10 mA)', quantity: '5', spec: 'Standard through-hole' },
      { item: 'Metal-Film Resistors (±1%, 0.25 W)', quantity: '1 each', spec: '130 Ω, 300 Ω, 1.0 kΩ, 2.2 kΩ' },
      { item: 'Metal-Oxide Resistor (±2%, 1.0 W)', quantity: '1', spec: '2.2 kΩ (for 24 V thermal comparison)' },
      { item: 'Adjustable DC Bench Power Supply & DMM', quantity: '1', spec: '0–24 V DC with current limit' },
    ],
    schematicSummary: 'Four independent series R+LED channels driven by 3.3 V, 5 V, 12 V, and 24 V, plus a two-LED parallel test header.',
    designCalculations: [
      '3.3 V Channel: R = (3.3 - 2.0) / 0.010 = 130 Ω; P_R = 13 mW.',
      '5.0 V Channel: R = (5.0 - 2.0) / 0.010 = 300 Ω; P_R = 30 mW.',
      '12.0 V Channel: R = (12.0 - 2.0) / 0.010 = 1.00 kΩ; P_R = 100 mW.',
      '24.0 V Channel: R = (24.0 - 2.0) / 0.010 = 2.20 kΩ; P_R = 220 mW (compare surface temp of 0.25 W vs 1.0 W resistor!).',
    ],
    stepByStepBuild: [
      'Measure and record the exact resistance of all four resistors out-of-circuit using your DMM.',
      'Assemble the four series R+LED channels on a breadboard and power each at its nominal voltage.',
      'Measure the voltage drop V_R across each resistor and calculate I_F = V_R / R_measured.',
      'For the 24 V channel, measure the surface temperature of the 0.25 W 2.2 kΩ resistor after 3 minutes versus the 1.0 W 2.2 kΩ resistor.',
    ],
    testAndVerificationMeasurements: [
      { measurement: 'Voltage across 300 Ω resistor (5 V rail)', expectedRange: '2.90 V – 3.10 V (9.7 – 10.3 mA)', meterSetup: 'DC Volts across R1' },
      { measurement: 'Voltage across 2.2 kΩ resistor (24 V rail)', expectedRange: '21.8 V – 22.1 V (9.9 – 10.0 mA)', meterSetup: 'DC Volts across R4' },
      { measurement: 'Surface temperature of 0.25 W vs 1.0 W resistor at 220 mW', expectedRange: 'Rough guide only (no thermal resistance is specified — board copper and airflow decide): 0.25 W reaches ~85°C; 1.0 W stays < ~45°C. Your measurement is the check.', meterSetup: 'Thermocouple / IR Thermometer' },
    ],
    safetyPrecautions: [
      'Set bench supply current limit to 50 mA before energizing.',
      'Do not touch the 0.25 W 2.2 kΩ resistor on the 24 V channel with bare fingers after prolonged operation (~85°C).',
      'Margin note: the 24 V channel deliberately runs the 0.25 W part at 220 mW (88% of rating) at room ambient for the thermal comparison — that leaves no margin at elevated ambient temperature (the derating failure mode Lesson 2 teaches), so on a hot day the demo part can exceed its rating; use the 1.0 W part for any prolonged or enclosed run.',
    ],
  },
  {
    id: 'proj-res-02-loaded-divider-lab',
    projectNumber: 2,
    title: 'Project 2: Loaded Voltage Divider & Op-Amp Buffer Stiffness Lab',
    difficulty: 'Intermediate',
    estimatedMinutes: 40,
    objective: 'Measure voltage divider loading sag across three decades of load resistance (100 kΩ, 10 kΩ, 1 kΩ) and eliminate loading error using a unity-gain op-amp buffer.',
    billOfMaterials: [
      { item: 'Precision Thin-Film / Metal-Film Resistors (±1%)', quantity: '2 each', spec: '10.0 kΩ, 100 kΩ, 1.00 kΩ' },
      { item: 'Rail-to-Rail CMOS Op-Amp (e.g., MCP6001 or TLV9001)', quantity: '1', spec: 'Single-supply 5 V / 10 V op-amp' },
      { item: '100 nF Ceramic Decoupling Capacitor', quantity: '1', spec: 'X7R 50 V' },
    ],
    schematicSummary: 'A 10.0 V input feeds R1 = 10 kΩ and R2 = 10 kΩ (V_th = 5.00 V, R_th = 5.00 kΩ), with a switchable load R_L and an optional op-amp voltage follower.',
    designCalculations: [
      'Unloaded (R_L = ∞): V_out = 5.000 V.',
      'With R_L = 100 kΩ: V_out = 5.00 V × (100 / 105) = 4.762 V (-4.76% error).',
      'With R_L = 10 kΩ: V_out = 5.00 V × (10 / 15) = 3.333 V (-33.3% error).',
      'With R_L = 1.0 kΩ: V_out = 5.00 V × (1 / 6) = 0.833 V (-83.3% error).',
    ],
    stepByStepBuild: [
      'Construct the R1 = 10 kΩ, R2 = 10 kΩ divider powered by +10.00 V DC and verify V_out,unloaded = 5.00 V.',
      'Connect R_L = 100 kΩ, 10 kΩ, and 1.0 kΩ across V_out to GND in sequence and record each loaded voltage.',
      'Insert the op-amp configured as a unity-gain voltage follower (V_div to IN+, OUT tied to IN- and driving R_L) and repeat all three load tests.',
    ],
    testAndVerificationMeasurements: [
      { measurement: 'Unbuffered V_out with R_L = 10 kΩ', expectedRange: '3.30 V – 3.37 V (-33.3% sag)', meterSetup: '10 MΩ DMM DC Volts' },
      { measurement: 'Op-Amp Buffered V_out with R_L = 10 kΩ', expectedRange: '4.98 V – 5.02 V (< 0.1% sag)', meterSetup: '10 MΩ DMM DC Volts' },
    ],
    safetyPrecautions: [
      'Ensure the op-amp supply voltage rating supports the +10 V rail (use LM358/TLV9061 for 10 V or scale test to +5.0 V for 5 V CMOS op-amps).',
    ],
  },
  {
    id: 'proj-res-03-kelvin-shunt-ammeter',
    projectNumber: 3,
    title: 'Project 3: 4-Wire Kelvin Current-Sense Shunt & Differential Amplifier Bench Build',
    difficulty: 'Advanced',
    estimatedMinutes: 50,
    objective: 'Build a 0–5.0 A precision current sensor using a 10 mΩ shunt and an INA180/INA219 current-sense amplifier, and measure the exact error difference between 2-wire and 4-wire Kelvin sense connections.',
    billOfMaterials: [
      { item: '10.0 mΩ (±1%, 2 W) 2512 or 4-Terminal Shunt Resistor', quantity: '1', spec: 'Low-TCR metal element' },
      { item: 'Current-Sense Amplifier (INA180A2, Gain = 50 V/V)', quantity: '1', spec: 'SOT-23 breakout' },
      { item: '10 Ω 25 W Aluminum-Housed Load Resistor', quantity: '1', spec: 'For 0.5 A – 2.0 A test load' },
    ],
    schematicSummary: 'Low-side 10.0 mΩ shunt in series with a power load; jumper headers allow switching the INA180 inputs between 4-wire Kelvin inner pad taps and 2-wire outer power wire taps.',
    designCalculations: [
      'At I_load = 2.00 A: V_sense(Kelvin) = 2.00 A × 10.0 mΩ = 20.0 mV.',
      'Amplifier Output (Gain = 50 V/V): V_out = 50 × 20.0 mV = 1.000 V (sensitivity = 0.500 V/A).',
      'Shunt Power at 2.00 A: P = 2² × 0.010 = 40.0 mW.',
    ],
    stepByStepBuild: [
      'Solder heavy 18 AWG current leads to the outer edges of the 10 mΩ shunt (Force F+ and F-).',
      'Solder a twisted pair of thin 28 AWG sense wires directly to the inner edges of the shunt terminals (Kelvin Sense S+ and S-).',
      'Pass a calibrated 2.000 A constant current from your bench supply through F+/F- and compare amplifier output when connected to S+/S- vs. 3 cm down the 18 AWG leads.',
    ],
    testAndVerificationMeasurements: [
      { measurement: 'Kelvin Sense Voltage across S+/S- at 2.000 A', expectedRange: '19.8 mV – 20.2 mV', meterSetup: 'DMM mV DC range' },
      { measurement: 'INA180A2 Output Voltage at 2.000 A (4-Wire Kelvin)', expectedRange: '0.990 V – 1.010 V', meterSetup: 'DMM DC Volts' },
    ],
    safetyPrecautions: [
      'Mount the 10 Ω 25 W load resistor on a metal plate; at 12 V / 1.2 A it dissipates 14.4 W.',
    ],
  },
  {
    id: 'proj-res-04-ntc-wheatstone-alarm',
    projectNumber: 4,
    title: 'Project 4: NTC Thermistor Wheatstone Bridge Over-Temperature Comparator Alarm',
    difficulty: 'Intermediate',
    estimatedMinutes: 45,
    objective: 'Construct a balanced Wheatstone bridge with a 10 kΩ NTC thermistor and a 25-turn cermet trimpot setpoint (the Bourns 3296 series specified below is a 25-turn device) that triggers an open-collector comparator with resistor hysteresis at 50.0°C.',
    billOfMaterials: [
      { item: '10.0 kΩ NTC Thermistor (β = 3950 K)', quantity: '1', spec: 'Epoxy bead sensor' },
      { item: 'Precision Metal-Film Resistors (±1%)', quantity: '1 each', spec: '10.0 kΩ, 3.30 kΩ, 1.0 kΩ, 470 kΩ (Hysteresis)' },
      { item: '5.0 kΩ 25-Turn Cermet Trimpot', quantity: '1', spec: '3296W series (Bourns 3296 = 25 turns nominal)' },
      { item: 'LM393 Dual Voltage Comparator + LED', quantity: '1', spec: 'Open-collector comparator' },
    ],
    schematicSummary: 'Wheatstone bridge comparing V_NTC(T) against a calibrated reference divider arm (3.3 kΩ + 5 kΩ trimpot), with a 470 kΩ positive-feedback hysteresis resistor around the LM393.',
    designCalculations: [
      'At T_trip = 50.0°C (323.15 K): R_NTC(50°C) = 10 kΩ · exp[3950 · (1/323.15 - 1/298.15)] = 3.588 kΩ.',
      'Adjust the 3.3 kΩ + 5 kΩ trimpot arm to 3.588 kΩ so the bridge balances (V_diff = 0.00 V) at exactly 50.0°C.',
      'The 470 kΩ positive feedback resistor adds roughly ~2°C of thermal hysteresis (approximate — the exact band is set by the feedback ratio against the bridge node impedance and the comparator swing) so the alarm LED does not chatter at the threshold.',
    ],
    stepByStepBuild: [
      'Assemble the NTC divider leg (10 kΩ upper, 10 kΩ NTC lower) and reference divider leg (10 kΩ upper, 3.3 kΩ + trimpot lower) powered from +5.00 V.',
      'Dial the trimpot until V_ref equals 1.320 V (the exact voltage of the NTC leg at 50.0°C).',
      'Wire the bridge nodes to the LM393 comparator inputs, add the 10 kΩ open-collector pull-up and 470 kΩ hysteresis resistor, and warm the NTC to verify crisp switching.',
    ],
    testAndVerificationMeasurements: [
      { measurement: 'Calibrated Reference Arm Threshold Voltage V_ref', expectedRange: '1.31 V – 1.33 V (for 50.0°C trip)', meterSetup: 'DMM DC Volts' },
      { measurement: 'Comparator Output State below 48°C vs above 50°C', expectedRange: '0.1 V (LED ON) above 50°C; 5.0 V (LED OFF) below 48°C', meterSetup: 'DMM DC Volts' },
    ],
    safetyPrecautions: [
      'Use warm water in a sealed plastic bag or a low-temperature heat gun (>15 cm away) to heat the thermistor; do not touch the epoxy bead with a 350°C soldering iron tip.',
    ],
  },
  {
    id: 'proj-res-05-hv-bleeder-rc-discharge',
    projectNumber: 5,
    title: 'Project 5: Capacitor Energy Storage & Series Bleeder Discharge Time Verification',
    difficulty: 'Foundation',
    estimatedMinutes: 30,
    objective: 'Charge a 1000 µF capacitor to 24.0 V (storing 0.288 J) and experimentally verify the exponential RC discharge law V(t) = V_0·e^(-t/RC) at t = 1τ, 3τ, and 5τ using a 3-resistor series bleeder chain.',
    billOfMaterials: [
      { item: '1000 µF 35 V Electrolytic Capacitor', quantity: '1', spec: 'Measure actual capacitance with DMM first' },
      { item: '3 × 3.30 kΩ (±1%, 0.25 W) Metal-Film Resistors in Series', quantity: '3', spec: 'R_bleed,total = 9.90 kΩ' },
      { item: '100 Ω 2 W Wirewound Precharge/Charge Resistor + SPST Switch', quantity: '1', spec: 'Limits turn-on charging current to 240 mA' },
    ],
    schematicSummary: 'A 24.0 V supply charges C = 1000 µF through a 100 Ω precharge resistor and switch SW1; a permanent 3 × 3.30 kΩ (9.90 kΩ) bleeder chain discharges C when SW1 opens.',
    designCalculations: [
      'Time Constant (assuming C = 1000 µF and R_bleed = 9.90 kΩ in parallel with 10 MΩ DMM ≈ 9.89 kΩ): τ = R · C = 9.89 s.',
      'At t = 1τ (9.9 s): V(1τ) = 24.0 V × 0.3679 = 8.83 V.',
      'At t = 3τ (29.7 s): V(3τ) = 24.0 V × 0.0498 = 1.20 V (~95% discharged).',
      'At t = 5τ (49.5 s): V(5τ) = 24.0 V × 0.0067 = 0.16 V (>99.3% discharged).',
    ],
    stepByStepBuild: [
      'Measure the exact capacitance of the 1000 µF capacitor with your DMM capacitance mode (electrolytic capacitors have ±20% tolerance) and recompute exact τ = R_bleed · C_measured.',
      'Close SW1 to charge C to 24.00 V, verify that each of the three 3.30 kΩ bleeder resistors drops exactly 8.00 V.',
      'Open SW1 while starting a stopwatch and log capacitor voltage at t = 1τ, 2τ, 3τ, and 5τ.',
    ],
    testAndVerificationMeasurements: [
      { measurement: 'Voltage across each of the three 3.3 kΩ series bleeder resistors at 24.0 V', expectedRange: '7.92 V – 8.08 V each (equal voltage sharing)', meterSetup: 'DMM DC Volts' },
      { measurement: 'Capacitor Voltage at t = 1τ after opening SW1', expectedRange: '8.65 V – 9.00 V (36.8% of 24.0 V)', meterSetup: 'DMM DC Volts + Stopwatch' },
    ],
    safetyPrecautions: [
      'Observe electrolytic capacitor polarity strictly (+ lead to +24 V).',
    ],
  },
];

export const RESISTOR_QUIZ_BANK: readonly ComponentQuizQuestion[] = [
  {
    id: 'quiz-res-01',
    lessonId: 'comp-res-lesson-01',
    question: 'If the length L of a uniform resistive thin-film trace is tripled while its cross-sectional area A is halved, how does its resistance R = ρ(L/A) change?',
    options: [
      'Resistance decreases by a factor of 6×',
      'Resistance increases by a factor of 1.5×',
      'Resistance increases by a factor of 6×',
      'Resistance remains unchanged because bulk resistivity ρ is constant',
    ],
    correctIndex: 2,
    explanation: 'From Pouillet’s geometry law R = ρ(L/A), replacing L with 3L and A with 0.5A yields R_new = ρ(3L / 0.5A) = 6 · ρ(L/A) = 6R.',
    formulaReferenceLatex: 'R = \\rho \\frac{L}{A}',
  },
  {
    id: 'quiz-res-02',
    lessonId: 'comp-res-lesson-02',
    question: 'A 0.25 W rated resistor (100% rated up to 70°C, linearly derated to 0 W at 155°C) operates inside a sealed power enclosure at an ambient temperature of 112.5°C. What is its maximum allowable continuous power dissipation according to the manufacturer derating curve?',
    options: [
      '0.125 W (125 mW)',
      '0.250 W (250 mW)',
      '0.185 W (185 mW)',
      '0.0625 W (62.5 mW)',
    ],
    correctIndex: 0,
    explanation: 'At T_amb = 112.5°C, the derating factor is D = (155 - 112.5) / (155 - 70) = 42.5 / 85 = 0.50 (50%). Therefore, P_allow(112.5°C) = 0.25 W × 0.50 = 0.125 W. A resistor dissipating 125 mW at 112.5°C is already at 100% of its ceiling (155°C hot-spot)!',
    formulaReferenceLatex: 'P_{\\text{allow}}(T_{\\text{amb}}) = P_{\\text{rated}} \\frac{T_{\\max} - T_{\\text{amb}}}{T_{\\max} - T_{\\text{rated}}}',
  },
  {
    id: 'quiz-res-03',
    lessonId: 'comp-res-lesson-02',
    question: 'An 0805 SMD resistor has P_rated = 0.125 W and Maximum Working Voltage V_max = 150 V. If a 1.0 MΩ 0805 resistor from this series is connected across a 250 V DC rail, what happens?',
    options: [
      'Its resistance permanently drops to zero without arcing',
      'It is completely safe because P = 250² / 1 MΩ = 62.5 mW, which is half of the 125 mW rating',
      'It acts as a constant-current sink of 250 mA',
      'It violates the 150 V Maximum Working Voltage rating and risks dielectric arcing, even though power is only 62.5 mW',
    ],
    correctIndex: 3,
    explanation: 'Above the critical resistance R_crit = V_max² / P_rated = 150² / 0.125 = 180 kΩ, the resistor is limited by its 150 V dielectric working voltage, NOT its wattage rating.',
    formulaReferenceLatex: 'R_{\\text{crit}} = \\frac{V_{\\max}^2}{P_{\\text{rated}}}',
  },
  {
    id: 'quiz-res-04',
    lessonId: 'comp-res-lesson-03',
    question: 'Why must parallel LED branches each have their own dedicated series current-limiting resistor rather than sharing a single common resistor?',
    options: [
      'LEDs wired in parallel reverse their anode and cathode polarity automatically',
      'Manufacturing spread and the negative temperature coefficient of LED forward voltage V_F cause the lowest-V_F LED to hog current and suffer thermal runaway',
      'A single resistor cannot carry more than 10 mA of DC current',
      'Parallel LEDs multiply their forward voltages together',
    ],
    correctIndex: 1,
    explanation: 'Because LED V_F decreases by ~2 mV/°C as junction temperature rises, the slightly warmer or lower-V_F LED draws a disproportionate share of the total current, heats up further, and hogs even more current.',
  },
  {
    id: 'quiz-res-05',
    lessonId: 'comp-res-lesson-04',
    question: 'A resistive divider with R1 = 30 kΩ (upper) and R2 = 30 kΩ (lower) is connected to V_in = 12.0 V. When a load of R_L = 30 kΩ is connected from V_out to GND, what is the actual loaded output voltage?',
    options: [
      '3.00 V',
      '6.00 V',
      '4.00 V',
      '8.00 V',
    ],
    correctIndex: 2,
    explanation: 'R2 (30 kΩ) in parallel with R_L (30 kΩ) equals R_2||L = 15 kΩ. Thus V_out,loaded = 12.0 V × 15 kΩ / (30 kΩ + 15 kΩ) = 12.0 V × (1/3) = 4.00 V (a -33.3% sag from the 6.00 V unloaded value).',
    formulaReferenceLatex: 'V_{\\text{out,loaded}} = V_{\\text{in}} \\frac{R_2 \\parallel R_L}{R_1 + (R_2 \\parallel R_L)}',
  },
  {
    id: 'quiz-res-06',
    lessonId: 'comp-res-lesson-05',
    question: 'On a 400 kHz Fast-Mode I²C bus (t_r(max) = 300 ns) with total bus capacitance C_b = 200 pF, what is the maximum allowable pull-up resistance R_p(max)?',
    options: [
      '1.77 kΩ',
      '10.0 kΩ',
      '4.70 kΩ',
      '354 Ω',
    ],
    correctIndex: 0,
    explanation: 'Using R_p(max) = t_r(max) / (0.8473 · C_b) = 300 ns / (0.8473 × 200 pF) = 1770.3 Ω (1.77 kΩ). A 4.7 kΩ or 10 kΩ pull-up would violate the 300 ns rise-time specification.',
    formulaReferenceLatex: 'R_{p(\\max)} = \\frac{t_{r(\\max)}}{0.8473 \\cdot C_b}',
  },
  {
    id: 'quiz-res-07',
    lessonId: 'comp-res-lesson-06',
    question: 'In a power MOSFET switching circuit, what is the functional difference between the series gate resistor R_G (typically 4.7 Ω–22 Ω) and the gate-to-source resistor R_GS (typically 10 kΩ–100 kΩ)?',
    options: [
      'Both resistors perform identical functions and can be swapped freely',
      'R_G sets the DC drain current, whereas R_GS sets the drain-source breakdown voltage',
      'R_G must be 100 kΩ to limit DC gate leakage, whereas R_GS must be 4.7 Ω to short out the gate drive',
      'R_G damps high-frequency LC gate ringing and controls switching dV/dt, whereas R_GS bleeds static charge to keep V_GS = 0 V when the driver pin is tri-stated',
    ],
    correctIndex: 3,
    explanation: 'Series R_G (low ohms) controls dynamic gate charging current and damps L_G·C_iss oscillation; shunt R_GS (tens of kilohms) prevents floating-gate turn-on during MCU reset.',
  },
  {
    id: 'quiz-res-08',
    lessonId: 'comp-res-lesson-07',
    question: 'A 1000 µF DC-link capacitor is charged from 0 V to 400 V through a series precharge resistor R_pre. Neglecting capacitor ESR, how much total thermal energy is dissipated inside R_pre during the single charging event?',
    options: [
      '0 Joules if R_pre is less than 10 Ω',
      '80.0 Joules (equal to ½ C V², independent of the resistance value R_pre)',
      '400 Joules',
      'Depends linearly on the value of R_pre',
    ],
    correctIndex: 1,
    explanation: 'When charging a capacitor C from 0 V to a constant voltage V_bus through any linear resistor, the source delivers C·V_bus² of energy: exactly half (½ C V_bus² = 0.5 × 0.001 × 400² = 80 J) is stored in the capacitor, and the other half (80 J) is dissipated as heat in the precharge resistor.',
    formulaReferenceLatex: 'E_{\\text{precharge}} = \\frac{1}{2} C_{\\text{bus}} V_{\\text{bus}}^2',
  },
  {
    id: 'quiz-res-09',
    lessonId: 'comp-res-lesson-08',
    question: 'Why are 4-wire Kelvin connections essential when measuring load current across a 1.0 mΩ current-sense shunt resistor?',
    options: [
      'Kelvin connections allow the shunt to operate without dissipating I²R power',
      'Four wires reduce the resistance of the shunt by 4×',
      'Dedicated high-impedance Sense traces carry near-zero current, preventing the voltage drop across high-current solder joints and copper power traces from corrupting the millivolt measurement',
      'Two extra wires cancel out the magnetic field of the power supply',
    ],
    correctIndex: 2,
    explanation: 'At 1.0 mΩ, even 0.5 mΩ of copper trace and solder resistance in the main current path would cause a +50% error if included between the voltage-sensing taps.',
  },
  {
    id: 'quiz-res-10',
    lessonId: 'comp-res-lesson-09',
    question: 'On a properly terminated high-speed ISO 11898 CAN bus trunk cable (characteristic impedance Z_0 = 120 Ω), what DC resistance should you measure between CAN_H and CAN_L with all transceivers unpowered?',
    options: [
      '60 Ω (two 120 Ω termination resistors in parallel, one at each physical end of the bus)',
      '120 Ω (a single resistor in the middle of the bus)',
      '0 Ω (short circuit)',
      '240 Ω (two 120 Ω resistors in series)',
    ],
    correctIndex: 0,
    explanation: 'A differential transmission line must be terminated in Z_0 = 120 Ω at both physical ends of the cable to absorb reflections in both propagation directions; seen in parallel at DC, 120 Ω || 120 Ω = 60 Ω.',
  },
  {
    id: 'quiz-res-11',
    lessonId: 'comp-res-lesson-10',
    question: 'Which resistor technology offers the lowest Temperature Coefficient of Resistance (TCR ≈ ±0.2 ppm/°C typical to ±2 ppm/°C) and lowest excess current noise for ultra-precision metrology?',
    options: [
      'Metal Oxide Film',
      'Standard Thick-Film SMD (RuO2 cermet)',
      'Carbon Composition',
      'Bulk Metal Foil (rolled NiCr foil on ceramic)',
    ],
    correctIndex: 3,
    explanation: 'Bulk Metal Foil balances the positive TCR of the rolled NiCr alloy against the compressive thermal stress of the alumina substrate, achieving sub-ppm/°C stability and quantum-floor noise.',
  },
  {
    id: 'quiz-res-12',
    lessonId: 'comp-res-lesson-11',
    question: 'When wiring a 3-terminal mechanical potentiometer as a 2-terminal variable resistor (rheostat), why is it best practice to connect the unused end terminal directly to the wiper terminal?',
    options: [
      'It doubles the end-to-end resistance of the potentiometer',
      'It prevents the circuit from going completely open-circuit if the sliding wiper momentarily loses contact due to vibration or dust',
      'It converts a linear taper potentiometer into a logarithmic audio taper',
      'It eliminates all Joule heating in the resistive track',
    ],
    correctIndex: 1,
    explanation: 'Tying the unused end terminal to the wiper bounds maximum resistance to R_total during momentary wiper contact bounce instead of opening the feedback or bias loop.',
  },
  {
    id: 'quiz-res-13',
    lessonId: 'comp-res-lesson-12',
    question: 'Which statement accurately describes a Metal Oxide Varistor (MOV)?',
    options: [
      'An MOV decreases its resistance linearly with ambient illumination',
      'An MOV is a linear precision resistor used in op-amp feedback loops',
      'An MOV is a nonlinear voltage-clamping surge protection component that remains near-open at normal operating voltage and conducts heavily during transient overvoltages—it is NOT an ordinary fixed resistor',
      'An MOV can dissipate continuous kilowatt DC power without degrading or requiring a fuse',
    ],
    correctIndex: 2,
    explanation: 'An MOV is a transient overvoltage clamping protector (I = k·V^α) belonging functionally to circuit protection, and must always be coordinated with upstream fusing.',
  },
  {
    id: 'quiz-res-14',
    lessonId: 'comp-res-lesson-14',
    question: 'What are the nominal resistance values of three SMD resistors marked "4R7", "1002", and "01C" respectively?',
    options: [
      '4.7 Ω, 10.0 kΩ, and 10.0 kΩ',
      '47 Ω, 100 Ω, and 100 pF',
      '4.7 kΩ, 1.002 kΩ, and 1.0 kΩ',
      '0.47 Ω, 102 Ω, and 100 Ω',
    ],
    correctIndex: 0,
    explanation: '"4R7" uses R as the decimal point for 4.7 Ω; "1002" is 4-digit precision for 100 × 10² = 10,000 Ω (10.0 kΩ); and "01C" is EIA-96 where index 01 = 100 and multiplier C = ×100, giving 10,000 Ω (10.0 kΩ ±1%).',
  },
  {
    id: 'quiz-res-15',
    lessonId: 'comp-res-lesson-15',
    question: 'If you reduce an op-amp input resistor from 100 kΩ down to 1.0 kΩ at constant temperature T = 300 K, how does its Johnson–Nyquist RMS thermal voltage noise V_n = √(4·k_B·T·R·B) change?',
    options: [
      'Thermal noise voltage does not depend on resistance R',
      'Thermal noise voltage decreases by a factor of 100× (40 dB reduction)',
      'Thermal noise voltage increases by a factor of 10×',
      'Thermal noise voltage decreases by a factor of 10× (20 dB reduction)',
    ],
    correctIndex: 3,
    explanation: 'Because Johnson thermal noise voltage scales with the square root of resistance (√R), reducing R by 100× reduces noise voltage by √100 = 10× (-20 dB).',
    formulaReferenceLatex: 'V_{n,\\text{rms}} = \\sqrt{4 k_B T R B}',
  },
  {
    id: 'quiz-res-16',
    lessonId: 'comp-res-lesson-16',
    question: 'While troubleshooting an unpowered PCB, you measure a 10.0 kΩ (±1%) resistor in-circuit and your DMM reads 28.4 kΩ. What can you conclude immediately?',
    options: [
      'A parallel capacitor on the board is increasing the DC resistance',
      'The resistor is definitively faulty (drifted high or open), because parallel circuit paths on a PCB can only decrease apparent resistance, never increase it above the resistor’s true value',
      'The resistor is healthy and a parallel resistor is making it read higher',
      'Resistors normally read 3× higher when soldered onto FR-4 fiberglass',
    ],
    correctIndex: 1,
    explanation: 'Any passive parallel network across R_test satisfies R_measured = (R_test || R_parallel) ≤ R_test. A reading higher than R_nominal × (1 + Tol) proves R_test itself has degraded high or opened.',
  },
];

export const RESISTOR_CANONICAL_19_SECTIONS = createCanonical19SectionMapping({
  1: {
    summary: 'Definition of electrical resistance (Ω) and conductance (S), IEEE/IEC schematic symbols, and linear vs. nonlinear classification boundaries.',
    lessonIds: ['comp-res-lesson-01'],
  },
  2: {
    summary: 'Microscopic electron drift velocity, phonon/impurity lattice scattering, Pouillet’s geometry law R = ρ(L/A), and Joule heating physics.',
    lessonIds: ['comp-res-lesson-01', 'comp-res-lesson-02'],
  },
  3: {
    summary: 'Alumina ceramic substrates, RuO2 thick-film cermet, sputtered NiCr thin film, helical spiral laser trimming, wirewound cores, and Bulk Metal Foil construction.',
    lessonIds: ['comp-res-lesson-01', 'comp-res-lesson-10', 'comp-res-lesson-13'],
  },
  4: {
    summary: 'Ohm’s law, Joule power equations, thermal derating curves, loaded voltage divider Thévenin models, Johnson thermal noise, and RF parasitic (R, L_s, C_p) impedance.',
    lessonIds: ['comp-res-lesson-01', 'comp-res-lesson-02', 'comp-res-lesson-04', 'comp-res-lesson-15'],
  },
  5: {
    summary: 'Fixed linear resistors (Carbon, Metal, Oxide, Thin/Thick Film, Wirewound, Foil), Variable resistors (Potentiometers, Trimpots, DigiPots), Nonlinear devices (NTC, PTC, LDR), and Protection MOVs.',
    lessonIds: ['comp-res-lesson-10', 'comp-res-lesson-11', 'comp-res-lesson-12', 'comp-res-lesson-13'],
  },
  6: {
    summary: 'Complete 24-application engineering catalogue spanning current limiting, dividers, pull-ups, I²C, biasing, MOSFET gates, op-amps, RC filters, bleeders, precharge, snubbers, Kelvin shunts, bridges, RF/CAN termination, SMPS, and DMMs.',
    lessonIds: [
      'comp-res-lesson-03',
      'comp-res-lesson-04',
      'comp-res-lesson-05',
      'comp-res-lesson-06',
      'comp-res-lesson-07',
      'comp-res-lesson-08',
      'comp-res-lesson-09',
    ],
  },
  7: {
    summary: 'Detailed datasheet guide: Nominal R, Tolerance, Rated Power & Ambient Derating Curve, TCR (ppm/°C), Max Working Voltage, Pulse Energy, VCR, and Anti-Sulfur specs.',
    lessonIds: ['comp-res-lesson-02', 'comp-res-lesson-13', 'comp-res-lesson-14', 'comp-res-lesson-15'],
  },
  8: {
    summary: 'Eight interactive, node-annotated SVG circuit schematics with reference designators, values, polarities, and current directions.',
    lessonIds: [
      'comp-res-lesson-03',
      'comp-res-lesson-04',
      'comp-res-lesson-05',
      'comp-res-lesson-06',
      'comp-res-lesson-08',
    ],
  },
  9: {
    summary: 'Sixteen step-by-step worked numerical engineering calculations with explicit formulas, substitutions, units, and thermal checks.',
    lessonIds: [
      'comp-res-lesson-01',
      'comp-res-lesson-02',
      'comp-res-lesson-03',
      'comp-res-lesson-04',
      'comp-res-lesson-05',
      'comp-res-lesson-06',
      'comp-res-lesson-07',
      'comp-res-lesson-08',
    ],
  },
  10: {
    summary: 'Eight range-validated interactive engineering calculators with live formulas, variable tables, step derivations, and safety warnings.',
    lessonIds: ['comp-res-lesson-02', 'comp-res-lesson-03', 'comp-res-lesson-04', 'comp-res-lesson-08', 'comp-res-lesson-14'],
  },
  11: {
    summary: 'The 8-step production resistor selection workflow using actual power, ambient derating curves, PCB thermal copper, working voltage, pulse energy, and WCCA error budgets.',
    lessonIds: ['comp-res-lesson-02', 'comp-res-lesson-14', 'comp-res-lesson-15', 'comp-res-lesson-16'],
  },
  12: {
    summary: 'Catalog of critical design mistakes: blind 2× wattage rules at high ambient, unbuffered loaded dividers, shared parallel LED resistors, swapping R_G and R_GS, and 2-wire milliohm shunts.',
    lessonIds: ['comp-res-lesson-02', 'comp-res-lesson-03', 'comp-res-lesson-04', 'comp-res-lesson-06', 'comp-res-lesson-08', 'comp-res-lesson-16'],
  },
  13: {
    summary: 'Bench verification guide: DMM lead nulling, 4-wire Kelvin resistance measurement, in-circuit low-power ohm testing, and IR thermal imaging.',
    lessonIds: ['comp-res-lesson-08', 'comp-res-lesson-16'],
  },
  14: {
    summary: 'Physics of resistor failure modes (thermal open, Ag2S sulfur creep, laser-kerf pulse vaporization, HV flashover, 2512 solder fatigue) and structured fault isolation.',
    lessonIds: ['comp-res-lesson-07', 'comp-res-lesson-12', 'comp-res-lesson-16'],
  },
  15: {
    summary: 'Five complete hands-on hardware build projects from multi-rail LED thermal testing to a 4-wire Kelvin shunt ammeter and NTC Wheatstone bridge alarm.',
    lessonIds: ['comp-res-lesson-16'],
  },
  16: {
    summary: 'Comprehensive technology comparison matrix across 11 resistive and protection component families.',
    lessonIds: ['comp-res-lesson-10', 'comp-res-lesson-11', 'comp-res-lesson-12', 'comp-res-lesson-16'],
  },
  17: {
    summary: 'Cross-navigation links connecting Resistors to Capacitors, BJTs, MOSFETs, Op-Amps, Sensors, and Protection Components.',
    lessonIds: ['comp-res-lesson-12', 'comp-res-lesson-16'],
  },
  18: {
    summary: 'Sixteen-question quantitative and conceptual self-check quiz bank with detailed engineering explanations.',
    lessonIds: ['comp-res-lesson-16'],
  },
  19: {
    summary: 'One-click AI Engineering Mentor prompts integrated into every lesson for deep interactive design and troubleshooting review.',
    lessonIds: ['comp-res-lesson-01', 'comp-res-lesson-16'],
  },
});

export const RESISTOR_REFERENCES = [
  {
    title: 'IEC 60063: Preferred Number Series for Resistors and Capacitors (E6 to E192)',
    authorOrStandard: 'International Electrotechnical Commission (IEC)',
    sectionNote: 'Defines standard logarithmic decade values and EIA-96 coding.',
  },
  {
    title: 'IEC 60115-1: Fixed Resistors for Use in Electronic Equipment — Generic Specification',
    authorOrStandard: 'International Electrotechnical Commission (IEC)',
    sectionNote: 'Defines standard test procedures for rated dissipation, climatic categories,TCR, and endurance.',
  },
  {
    title: 'NXP UM10204: I²C-Bus Specification and User Manual (Section 7.1: Pull-Up Resistor Sizing)',
    authorOrStandard: 'NXP Semiconductors',
    sectionNote: 'Defines R_p(min) and R_p(max) equations from bus capacitance C_b and rise time t_r.',
  },
  {
    title: 'The Art of Electronics (3rd Edition, Chapter 1 & Appendix C: Resistors)',
    authorOrStandard: 'Paul Horowitz & Winfield Hill',
    sectionNote: 'Practical engineering coverage of voltage dividers, Thévenin loading, TCR, Johnson/excess noise, and Kelvin sensing.',
  },
  {
    title: 'Vishay / Yageo / Bourns Technical Application Notes on SMD Thermal Derating, Pulse Loading & Anti-Sulfur Design',
    authorOrStandard: 'Vishay Intertechnology & Yageo Corp.',
    sectionNote: 'Manufacturer application engineering guides for hot-spot rise, PCB copper land effects, and ASTM B809 sulfur testing.',
  },
];
