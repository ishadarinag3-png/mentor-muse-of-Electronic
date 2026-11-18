import type {
  ComponentApplicationEntry,
  ComponentCircuitDiagramSpec,
  ComponentComparisonRow,
  ComponentDatasheetParameter,
  ComponentInteractiveCalculatorMeta,
} from '../../types';

// ============================================================================
// PART 2: COMPLETE CAPACITOR APPLICATION CATALOGUE (COVERING ALL 100 ROLES)
// ============================================================================
export const CAPACITOR_APPLICATION_CATALOGUE: ComponentApplicationEntry[] = [
  // --- A. Power Supply & Power Electronics (Roles 1–18) ---
  {
    id: 'app-cap-01-input-bulk-rectifier-smoothing',
    domain: 'Power Supply & Power Electronics',
    title: '1–4. Input Bulk Filtering, Rectifier Smoothing & DC Bus Energy Storage (Roles 1–4)',
    deviceClassification: 'linear-fixed-passive',
    circuitRole:
      'Connected across the bridge rectifier output or DC power entry rail. Stores electrostatic charge during AC voltage peaks and supplies continuous load current during AC line zero-crossing valleys. If removed, full-wave rectified DC drops to 0 V at 100/120 Hz (100% ripple); if undersized, high sawtooth ripple causes downstream regulator dropout.',
    governingEquationLatex: '\\Delta V_{\\text{ripple}} \\approx \\frac{I_{\\text{load}}}{f_{\\text{ripple}} C} + I_{\\text{pk}} \\cdot \\text{ESR}',
    typicalValues: '470 µF to 10,000 µF (Low-voltage DC); 68 µF to 680 µF 400V–450V (Mains Primary Bulk)',
    selectionCriteria: [
      'Select rated voltage ≥ 1.3× to 1.5× highest high-line peak voltage.',
      'Verify RMS ripple current rating at 100/120 Hz (typically I_rms ≈ 2.2× to 3.0× I_load).',
      'Test in-circuit with oscilloscope AC coupling and 100 kHz ESR meter.',
    ],
    failureIfMisdesigned:
      'Electrolyte evaporation from excessive ripple heating leads to high ESR, bulging top vent, 100/120 Hz hum, and regulator brownout.',
    linkedLessonId: 'comp-cap-lesson-07',
  },
  {
    id: 'app-cap-02-buck-cin-cout',
    domain: 'Power Supply & Power Electronics',
    title: '5–6. Buck Converter Input (C_in) & Output (C_out) Filtering (Roles 5–6)',
    deviceClassification: 'linear-fixed-passive',
    circuitRole:
      'C_in is placed immediately across the high-side MOSFET drain and low-side source to supply discontinuous rectangular switching current pulses (I_rms = I_load√(D(1-D))). C_out is placed after the buck inductor to absorb triangular inductor ripple current ΔI_L and supply load-step transients. Removing C_in causes lethal MOSFET drain voltage ringing.',
    governingEquationLatex: 'I_{C_{\\text{in}},\\text{rms}} = I_{\\text{load}}\\sqrt{D(1-D)}, \\qquad \\Delta V_{\\text{out}} = \\frac{\\Delta I_L}{8 f_{\\text{sw}} C_{\\text{out}}} + \\Delta I_L \\cdot \\text{ESR}',
    typicalValues: 'C_in: 2 × 10 µF 1206 X7R + 100 nF 0603 + 100 µF Polymer; C_out: 22 µF–100 µF X7R / Polymer',
    selectionCriteria: [
      'Place low-ESL X7R MLCCs within 1–2 mm of the switching half-bridge pins.',
      'Account for Class 2 MLCC DC-bias capacitance derating at V_in and V_out.',
    ],
    failureIfMisdesigned:
      'High-frequency switch-node overshoot destroys the MOSFET; undersized C_out causes control-loop instability and load-step brownout.',
    linkedLessonId: 'comp-cap-lesson-07',
  },
  {
    id: 'app-cap-03-boost-flyback-smps',
    domain: 'Power Supply & Power Electronics',
    title: '7–11. Boost, Flyback Primary/Secondary, SMPS Bulk, Controller Bypass & Auxiliary Rails (Roles 7–11)',
    deviceClassification: 'linear-fixed-passive',
    circuitRole:
      'In Boost and Flyback converters, the output rectifier delivers discontinuous high-peak current pulses directly into C_out. Controller VCC bypass (100 nF + 10 µF) supplies 1–3 A gate-drive pulses and filters the auxiliary transformer bias winding. If C_out has high ESR, output voltage exhibits massive switching spikes.',
    governingEquationLatex: '\\Delta V_{\\text{boost}} = \\frac{I_{\\text{out}} D}{f_{\\text{sw}} C_{\\text{out}}} + I_{\\text{pk}} \\cdot \\text{ESR}',
    typicalValues: 'Boost/Flyback C_out: 47 µF–470 µF Low-ESR Polymer + 10 µF X7R MLCC; Controller VCC: 100 nF X7R + 22 µF',
    selectionCriteria: [
      'Use Solid Conductive Polymer or parallel X7R MLCCs on Boost/Flyback outputs to survive high RMS ripple.',
      'Place 100 nF ceramic directly across PWM IC VCC and GND pins.',
    ],
    failureIfMisdesigned:
      'Output wet electrolytics overheat and vent within months; missing VCC bypass causes erratic PWM double-pulsing or UVLO hiccup.',
    linkedLessonId: 'comp-cap-lesson-07',
  },
  {
    id: 'app-cap-04-pfc-holdup-softstart-discharge',
    domain: 'Power Supply & Power Electronics',
    title: '12–18. PFC DC-Link, Ripple Sharing, Hold-Up Support, Soft-Start & Safe Bus Discharge (Roles 12–18)',
    deviceClassification: 'linear-fixed-passive',
    circuitRole:
      'PFC DC-link capacitors buffer 380–400 V DC and provide ≥ 16–20 ms hold-up energy during AC mains dropouts. Soft-start capacitors (C_SS) ramp reference voltage slowly to prevent inrush saturation. Parallel bleeder resistors discharge capacitor banks below 60 V after shutdown.',
    governingEquationLatex: 't_{\\text{hold}} = \\frac{\\frac{1}{2} C (V_{\\text{nom}}^2 - V_{\\min}^2)}{P_{\\text{load}} / \\eta}, \\qquad t_{\\text{ss}} = \\frac{C_{\\text{SS}} V_{\\text{ref}}}{I_{\\text{SS}}}',
    typicalValues: 'PFC DC-Link: 150 µF–680 µF 450V 105°C; Soft-Start: 10 nF–100 nF C0G/X7R',
    selectionCriteria: [
      'Size hold-up C using -20% worst-case tolerance and energy balance ½C(V_nom² - V_min²).',
      'Always include series high-voltage bleeder resistors across HV DC buses.',
    ],
    failureIfMisdesigned:
      'System resets during brief AC line sags; omitted soft-start capacitor causes startup overshoot and blown MOSFETs.',
    linkedLessonId: 'comp-cap-lesson-07',
  },

  // --- B. Signal Processing & Analogue Electronics (Roles 19–36) ---
  {
    id: 'app-cap-05-ac-coupling-emitter-bypass',
    domain: 'Signal Processing & Analogue Electronics',
    title: '19–22. AC Coupling, DC Blocking, Signal Bypassing & BJT Emitter Bypass (Roles 19–22)',
    deviceClassification: 'linear-fixed-passive',
    circuitRole:
      'Series coupling capacitors pass AC signals between amplifier stages while blocking DC bias voltages. Shunt BJT emitter bypass capacitors (C_E across R_E) short the emitter to AC ground at signal frequencies to restore full AC voltage gain without disturbing DC bias stability.',
    governingEquationLatex: 'f_{c,\\text{couple}} = \\frac{1}{2\\pi (R_{\\text{out}} + R_{\\text{in}}) C}, \\qquad f_{c,\\text{emitter}} = \\frac{1}{2\\pi (R_E \\parallel r_e\') C_E}',
    typicalValues: 'Coupling: 100 nF–10 µF Polypropylene Film; Emitter Bypass: 47 µF–220 µF Electrolytic',
    selectionCriteria: [
      'Set f_c ≤ 1/10th of lowest signal frequency (e.g. ≤ 2 Hz for 20 Hz audio).',
      'Avoid Class 2 X7R/Y5V ceramics in low-distortion audio paths (use Film or C0G).',
    ],
    failureIfMisdesigned:
      'Leaky coupling capacitor shifts downstream DC Q-point into clipping; open emitter bypass capacitor drops amplifier gain by 10×–50×.',
    linkedLessonId: 'comp-cap-lesson-08',
  },
  {
    id: 'app-cap-06-rc-active-filters-audio',
    domain: 'Signal Processing & Analogue Electronics',
    title: '23–26 & 32–36. RC Low-Pass, High-Pass, Band-Pass, Active Filters, Crossovers, Tone Controls & Analogue Decoupling (Roles 23–26, 32–36)',
    deviceClassification: 'linear-fixed-passive',
    circuitRole:
      'Frequency-selective networks using X_C = 1/(2πfC) against precision resistors to shape passbands, reject out-of-band noise, split audio bands to loudspeaker drivers, and decouple op-amp ±VCC rails.',
    governingEquationLatex: 'f_c = \\frac{1}{2\\pi R C}, \\qquad |H_{\\text{LPF}}(jf)| = \\frac{1}{\\sqrt{1 + (f/f_c)^2}}',
    typicalValues: '100 pF–100 nF C0G/NP0 or Polypropylene Film (±1%–±2%); Crossover: 2.2 µF–22 µF 250V PP Film',
    selectionCriteria: [
      'Use C0G/NP0 or Polypropylene film so cutoff frequency f_c does not drift with temperature or signal voltage.',
      'For passive loudspeaker crossovers, use non-polarised metallised PP film rated for full AC audio voltage and current.',
    ],
    failureIfMisdesigned:
      'Using X7R ceramic causes filter cutoff frequency to shift with DC bias and adds piezoelectric harmonic distortion.',
    linkedLessonId: 'comp-cap-lesson-08',
  },
  {
    id: 'app-cap-07-opamp-comp-integrator-diff',
    domain: 'Signal Processing & Analogue Electronics',
    title: '27–31. Op-Amp Compensation, Feedback Lead Networks, Integrators, Differentiators & Oscillator Timing (Roles 27–31)',
    deviceClassification: 'linear-fixed-passive',
    circuitRole:
      'Small feedback capacitors C_f (2–33 pF) across R_f compensate input stray capacitance and prevent op-amp oscillation. Precision feedback capacitors C_int integrate input currents over time in integrators, PID controllers, and waveform generators.',
    governingEquationLatex: 'v_{\\text{out}}(t) = -\\frac{1}{R_{\\text{in}} C_{\\text{int}}}\\int_0^t v_{\\text{in}}(\\tau)\\,d\\tau, \\qquad f_{\\text{lead}} = \\frac{1}{2\\pi R_f C_f}',
    typicalValues: 'Compensation: 2.2 pF–47 pF C0G; Integrator: 1 nF–100 nF Polypropylene or C0G',
    selectionCriteria: [
      'Select ultra-low Dielectric Absorption (< 0.02% Polypropylene or C0G) for integrators.',
      'Include a high-value DC bleed resistor R_f across C_int in continuous AC integrators to prevent bias-current saturation.',
    ],
    failureIfMisdesigned:
      'Missing feedback compensation capacitor C_f causes high-frequency op-amp ringing or rail-to-rail oscillation.',
    linkedLessonId: 'comp-cap-lesson-08',
  },

  // --- C. Digital Electronics & Microcontrollers (Roles 37–48) ---
  {
    id: 'app-cap-08-digital-decoupling-reset-debounce',
    domain: 'Digital Electronics & Microcontrollers',
    title: '37–41 & 48. IC Decoupling, Local Bypass, PDN Transient Suppression, Reset Timing & Switch Debouncing (Roles 37–41, 48)',
    deviceClassification: 'linear-fixed-passive',
    circuitRole:
      'Local 100 nF low-ESL ceramic capacitors at every digital VDD/GND pin pair supply nanosecond CMOS switching current spikes locally. RC networks on NRST and mechanical switches provide clean power-on reset delay and contact bounce suppression.',
    governingEquationLatex: '\\Delta V_{\\text{droop}} = \\frac{\\Delta I \\cdot \\Delta t}{C_{\\text{dec}}} + \\text{ESL}\\frac{\\Delta I}{\\Delta t}, \\qquad \\tau_{\\text{debounce}} = R \\cdot C',
    typicalValues: 'Decoupling: 100 nF 0402/0603 X7R + 4.7 µF–10 µF bulk; Reset/Debounce: 100 nF X7R with 10 kΩ',
    selectionCriteria: [
      'Minimize PCB loop area between VDD pin, capacitor pads, and ground plane vias.',
      'Always pair RC switch debounce networks with Schmitt-trigger hysteresis inputs.',
    ],
    failureIfMisdesigned:
      'Omitted decoupling causes erratic MCU crashes, ground bounce, and EMC compliance failure; slow RC edge into non-Schmitt digital input causes multiple false interrupts.',
    linkedLessonId: 'comp-cap-lesson-09',
  },
  {
    id: 'app-cap-09-crystal-pll-adc-dac',
    domain: 'Digital Electronics & Microcontrollers',
    title: '42–47. Crystal Load Capacitors, PLL Loop Filters, SAR ADC Input Charge-Bucket & DAC Reconstruction Filters (Roles 42–47)',
    deviceClassification: 'linear-fixed-passive',
    circuitRole:
      'Crystal load capacitors (C_L1, C_L2) establish the exact parallel-resonant phase condition for quartz oscillators. SAR ADC input C0G capacitors replenish the internal sampling capacitor C_SH instantaneously without op-amp kickback.',
    governingEquationLatex: 'C_{L1} = C_{L2} = 2(C_L - C_{\\text{stray}}), \\qquad C_{\\text{ADC,ext}} \\ge 20 \\cdot C_{\\text{SH}}',
    typicalValues: 'Crystal Load: 10 pF–22 pF C0G/NP0 (±2%); SAR ADC Filter: 470 pF–2.2 nF C0G behind 50–220 Ω',
    selectionCriteria: [
      'Use only Class 1 C0G/NP0 for crystal load, PLL loop, and SAR ADC input filters.',
      'Verify RC settling time t_settle = R_filt·C_ext·ln(2^(N+1)) fits within the ADC sampling period.',
    ],
    failureIfMisdesigned:
      'Wrong crystal load capacitance causes RTC time drift or startup failure; missing ADC charge-bucket capacitor causes channel crosstalk and non-linearity.',
    linkedLessonId: 'comp-cap-lesson-09',
  },

  // --- D. Timing & Oscillation (Roles 49–58) ---
  {
    id: 'app-cap-10-timing-555-ramp-sawtooth',
    domain: 'Timing & Oscillation',
    title: '49–58. RC Delay, 555 Astable/Monostable, Relaxation Oscillators, Pulse Shaping & Ramp/Sawtooth Generation (Roles 49–58)',
    deviceClassification: 'linear-fixed-passive',
    circuitRole:
      'Determines oscillation period, one-shot pulse duration, dead-time delay, and linear voltage slew rate in timer and waveform-generation circuits.',
    governingEquationLatex: 'T_{\\text{mono}} = 1.1 R C, \\qquad f_{\\text{astable}} = \\frac{1.44}{(R_A + 2 R_B) C}, \\qquad v_{\\text{ramp}}(t) = \\frac{I_{\\text{const}}}{C} t',
    typicalValues: '100 pF to 10 µF (C0G Ceramic or Polypropylene/Polyester Film)',
    selectionCriteria: [
      'Avoid wet electrolytics or Y5V/X5R ceramics for accurate timing—high leakage current and ±20% tolerance ruin timing accuracy.',
    ],
    failureIfMisdesigned:
      'Electrolytic leakage current > charging current prevents timing capacitor from ever reaching the comparator upper threshold.',
    linkedLessonId: 'comp-cap-lesson-09',
  },

  // --- E. Protection & Transient Management (Roles 59–68) ---
  {
    id: 'app-cap-11-snubbers-emi-safety-xy',
    domain: 'Protection & Transient Management',
    title: '59–68. RC/RCD Snubbers, Contact Arc Suppression, Safety Class X Differential & Class Y Common-Mode EMI Filters (Roles 59–68)',
    deviceClassification: 'voltage-clamping-protection',
    circuitRole:
      'RC/RCD snubbers absorb inductive turn-off energy ½L·I² and limit dV/dt across switches and relay contacts. Mains Class X1/X2 capacitors filter Line-to-Neutral differential EMI; Class Y1/Y2 capacitors shunt Line-to-Earth common-mode EMI with guaranteed fail-open safety.',
    governingEquationLatex: 'P_{R_{\\text{snub}}} = f_{\\text{sw}} C_{\\text{snub}} V_{\\text{bus}}^2, \\qquad I_{\\text{touch,Y}} = 2\\pi f_{\\text{mains}} C_Y V_{\\text{mains}}',
    typicalValues: 'Snubber: 1 nF–100 nF PP Film / C0G; Safety X2: 0.1 µF–1.0 µF 275–310 VAC; Safety Y1/Y2: 1 nF–4.7 nF 250 VAC',
    selectionCriteria: [
      'NEVER interchange Class X, Class Y, and ordinary DC film capacitors!',
      'Always include series damping resistor R_snub across mechanical contacts so C_snub does not weld contacts on closure.',
    ],
    failureIfMisdesigned:
      'Using an uncertified DC capacitor across AC mains risks fire or lethal chassis electrification.',
    linkedLessonId: 'comp-cap-lesson-10',
  },

  // --- F. Communication & RF (Roles 69–78) ---
  {
    id: 'app-cap-12-rf-matching-tanks-decoupling',
    domain: 'Communication & RF',
    title: '69–78. RF Coupling, Bypassing, LC Resonant Tanks, L/Pi/T Impedance Matching, Antenna Tuning & PA Decoupling (Roles 69–78)',
    deviceClassification: 'linear-fixed-passive',
    circuitRole:
      'Provides ultra-low-loss reactive impedance transformation (matching transistor/antenna impedance to 50 Ω), frequency tuning in LC resonant tanks, DC blocking between RF stages, and wideband collector/drain bias decoupling.',
    governingEquationLatex: 'f_0 = \\frac{1}{2\\pi\\sqrt{L C}}, \\qquad Q_C = \\frac{X_C}{\\text{ESR}} = \\frac{1}{\\tan\\delta}',
    typicalValues: '0.5 pF to 1,000 pF High-Q C0G/NP0 RF Porcelain/Ceramic, Silver Mica, or Air/Vacuum Variable',
    selectionCriteria: [
      'Select package and value so Self-Resonant Frequency (SRF) matches or exceeds the RF carrier frequency.',
      'Use ultra-high-Q C0G/porcelain or Silver Mica to prevent RF power loss and phase noise degradation.',
    ],
    failureIfMisdesigned:
      'Operating a decoupling capacitor far above its SRF turns it into an inductor, causing VHF parasitic oscillation in RF power amplifiers.',
    linkedLessonId: 'comp-cap-lesson-10',
  },

  // --- G. Sensors & Measurement (Roles 79–88) ---
  {
    id: 'app-cap-13-capacitive-sensors-metrology',
    domain: 'Sensors & Measurement',
    title: '79–88. Capacitive Touch, Proximity, Humidity, MEMS Displacement, Sample-and-Hold & Integrating Metrology (Roles 79–88)',
    deviceClassification: 'variable-passive',
    circuitRole:
      'Transduces physical changes in permittivity ε_r (humidity/touch) or plate separation d (MEMS pressure/acceleration) into measurable ΔC, and holds precision analog voltages during ADC conversion.',
    governingEquationLatex: 'C = \\frac{\\varepsilon_0 \\varepsilon_r A}{d}, \\qquad \\left.\\frac{dV_H}{dt}\\right|_{\\text{droop}} = \\frac{I_{\\text{leak}}}{C_H}',
    typicalValues: 'Touch/MEMS: 2 pF–50 pF (ΔC = 0.1 pF–5 pF); S/H & Dual-Slope Integrator: 1 nF–470 nF Polypropylene / C0G',
    selectionCriteria: [
      'Guard capacitive sensor traces with driven shield rings to cancel stray parasitic capacitance.',
      'Use Polypropylene or Polystyrene (DA < 0.01%, a typical class figure for the dielectric — verify against the specific part datasheet) for sample-and-hold and dual-slope integrating ADCs.',
    ],
    failureIfMisdesigned:
      'High dielectric absorption in sample-and-hold capacitors causes non-linear memory cross-talk between consecutive measurements.',
    linkedLessonId: 'comp-cap-lesson-11',
  },

  // --- H. Energy Storage & Specialised Applications (Roles 89–100) ---
  {
    id: 'app-cap-14-supercaps-motors-multipliers',
    domain: 'Energy Storage & Specialised Applications',
    title: '89–100. Supercapacitor Backup, Energy Harvesting, Flash Pulse Banks, Motor Start/Run, Voltage Multipliers & Charge Pumps (Roles 89–100)',
    deviceClassification: 'linear-fixed-passive',
    circuitRole:
      'Supercapacitors provide multi-Farad backup power and energy-harvesting storage; motor-start/run capacitors create auxiliary phase shift for single-phase AC induction motors; charge pumps and Cockcroft-Walton cascades multiply or invert DC voltages without inductors.',
    governingEquationLatex: 'E_{\\text{bank}} = \\frac{1}{2} C V^2, \\qquad V_{\\text{out,CW}} \\approx 2 N V_{\\text{pk}} - \\frac{I_{\\text{load}}}{f C}\\left(\\frac{2}{3}N^3 + \\frac{1}{2}N^2 - \\frac{N}{6}\\right)',
    typicalValues: 'Supercaps: 0.1 F–3,000 F (2.7 V/cell); Motor Run: 5 µF–60 µF 370/440 VAC PP Film; Charge Pump: 100 nF–10 µF X7R',
    selectionCriteria: [
      'Limit supercapacitor charging inrush current and never exceed 2.7 V per EDLC cell.',
      'Strictly distinguish intermittent-duty AC Electrolytic Motor-Start vs. continuous-duty Polypropylene Motor-Run capacitors.',
    ],
    failureIfMisdesigned:
      'Using a motor-start electrolytic continuously as a motor-run capacitor causes rapid boiling and casing explosion.',
    linkedLessonId: 'comp-cap-lesson-11',
  },
];

// ============================================================================
// PART 3: CAPACITOR TECHNOLOGY COMPARISON MATRIX (13 FAMILIES)
// ============================================================================
export const CAPACITOR_TECHNOLOGY_COMPARISON_TABLE: ComponentComparisonRow[] = [
  {
    technologyName: '1. Class 1 Ceramic (C0G / NP0 MLCC)',
    classification: 'linear-fixed-passive',
    typicalTolerance: '±0.1 pF to ±5%',
    tcrRangePpm: '0 ± 30 ppm/°C (-55°C to +125°C)',
    powerRatingRange: 'High RF Q (> 1,000); 0.5 pF – 100 nF (typical practical range, as in Lesson 2)',
    maxWorkingVoltage: '16 V to 3,000 V DC',
    noisePerformance: 'Zero piezoelectric noise; ultra-low DA (< 0.05%)',
    pulseHandling: 'Excellent high dV/dt & RF current',
    inductanceParasitic: 'Ultra-low ESL (0.3–0.8 nH in SMD)',
    primaryApplications: 'Crystal load caps, RF matching/tanks, PLL loop filters, SAR ADC charge buckets, active filters',
    limitations: 'Lower volumetric capacitance density (practical ceiling ~100 nF; exceptional large-case parts reach ~220 nF).',
  },
  {
    technologyName: '2. Class 2 Ceramic (X7R / X5R / Y5V MLCC)',
    classification: 'nonlinear-dependent-passive',
    typicalTolerance: '±10% to ±20% (-20/+80% for Y5V)',
    tcrRangePpm: '±15% over temp (X7R/X5R)',
    powerRatingRange: 'Low ESR (2–20 mΩ); 1 nF – 100 µF',
    maxWorkingVoltage: '4 V to 1,000 V DC',
    noisePerformance: 'Piezoelectric microphonics (audible singing & THD)',
    pulseHandling: 'Good, but susceptible to board-flex cracking',
    inductanceParasitic: 'Very low ESL (0.4–1.0 nH)',
    primaryApplications: 'Digital IC decoupling, Buck/Boost C_in & C_out, general supply bypassing',
    limitations: 'Severe capacitance loss (30%–80%) under DC bias voltage; aging; flex-crack short circuits.',
  },
  {
    technologyName: '3. Wet Aluminium Electrolytic',
    classification: 'linear-fixed-passive',
    typicalTolerance: '±20% (typical)',
    tcrRangePpm: 'Capacitance drops & ESR spikes below -20°C',
    powerRatingRange: '0.47 µF – 1,000,000 µF (Ripple limited by ESR)',
    maxWorkingVoltage: '6.3 V to 600 V DC (Polarised)',
    noisePerformance: 'No piezoelectric noise; higher leakage (0.01 CV)',
    pulseHandling: 'Moderate; limited by ESR heating',
    inductanceParasitic: 'Moderate to High ESL (5–30 nH)',
    primaryApplications: 'Mains rectifier smoothing, SMPS primary hold-up bulk, audio power supply rails',
    limitations: 'Polarised; high ESR compared to polymer/MLCC; finite lifetime due to liquid electrolyte dry-out.',
  },
  {
    technologyName: '4. Conductive Polymer Aluminium (OS-CON / V-Chip)',
    classification: 'linear-fixed-passive',
    typicalTolerance: '±20%',
    tcrRangePpm: 'Stable ESR & C from -55°C to +105°C/+125°C',
    powerRatingRange: 'Ultra-low ESR (5–25 mΩ); high RMS ripple (2–8 A)',
    maxWorkingVoltage: '2.5 V to 100 V DC (Polarised)',
    noisePerformance: 'Low noise; higher DC leakage than wet electrolytic',
    pulseHandling: 'Excellent high-frequency switching ripple survival',
    inductanceParasitic: 'Low ESL (1.5–5 nH)',
    primaryApplications: 'CPU/GPU VRM rails, Buck/Boost/Flyback output filtering, motherboard & SMPS secondary rails',
    limitations: 'Limited to ≤ 100 V DC; higher unit cost and slightly higher leakage current than wet electrolytic.',
  },
  {
    technologyName: '5. Solid MnO₂ Tantalum Electrolytic',
    classification: 'linear-fixed-passive',
    typicalTolerance: '±10% to ±20%',
    tcrRangePpm: 'Stable ±10% over temperature',
    powerRatingRange: 'Moderate ESR (50–500 mΩ); 0.1 µF – 1,000 µF',
    maxWorkingVoltage: '4 V to 50 V DC (Strictly Polarised)',
    noisePerformance: 'Silent (no piezoelectricity); long shelf life',
    pulseHandling: 'POOR — high inrush dI/dt triggers thermal ignition!',
    inductanceParasitic: 'Low ESL (1–3 nH)',
    primaryApplications: 'Compact medical/aerospace/LDO output decoupling where series impedance limits inrush',
    limitations: 'Catastrophic short-circuit fire hazard if not derated by ≥ 50% in voltage and current-limited.',
  },
  {
    technologyName: '6. Conductive Polymer Tantalum (KO-CAP / POSCAP)',
    classification: 'linear-fixed-passive',
    typicalTolerance: '±10% to ±20%',
    tcrRangePpm: 'Stable over -55°C to +105°C',
    powerRatingRange: 'Very low ESR (10–60 mΩ); high ripple rating',
    maxWorkingVoltage: '2.5 V to 63 V DC (Polarised)',
    noisePerformance: 'Zero piezoelectric singing; benign failure mode',
    pulseHandling: 'High — polymer cathode eliminates MnO₂ oxygen ignition',
    inductanceParasitic: 'Low ESL (1–2.5 nH)',
    primaryApplications: 'High-density telecom, SSD power hold-up, quiet LDO/switching rails near audio/sensors',
    limitations: 'Higher cost than MLCCs; still polarised.',
  },
  {
    technologyName: '7. Polyester Film (PET / Mylar)',
    classification: 'linear-fixed-passive',
    typicalTolerance: '±5% to ±10%',
    tcrRangePpm: '+400 ppm/°C (moderate drift)',
    powerRatingRange: '1 nF – 22 µF; moderate tan δ (~0.008 @ 1 kHz)',
    maxWorkingVoltage: '50 V to 1,000 V DC (Non-polarised)',
    noisePerformance: 'Low distortion; DA ≈ 0.2%–0.5%',
    pulseHandling: 'Moderate dV/dt capability; self-healing if metallised',
    inductanceParasitic: 'Moderate ESL (radial/axial leads)',
    primaryApplications: 'General DC blocking, audio coupling, low-frequency RC filtering and timing',
    limitations: 'Higher dissipation factor than Polypropylene—unsuitable for high-current RF/SMPS resonant tanks.',
  },
  {
    technologyName: '8. Polypropylene Film (PP — Film/Foil & Metallised)',
    classification: 'linear-fixed-passive',
    typicalTolerance: '±1% to ±5%',
    tcrRangePpm: '-200 ppm/°C (highly predictable)',
    powerRatingRange: 'Ultra-low tan δ (< 0.0005); high RMS current',
    maxWorkingVoltage: '100 V to 3,000 V DC / 600 V AC',
    noisePerformance: 'Ultra-low distortion; ultra-low DA (< 0.02%)',
    pulseHandling: 'Extreme dV/dt (100 to >2,000 V/µs)',
    inductanceParasitic: 'Low-inductance wound / box construction',
    primaryApplications: 'IGBT/MOSFET snubbers, LLC resonant tanks, induction heaters, precision integrators, audio crossovers, motor run',
    limitations: 'Physically large footprint; maximum temperature typically 85°C–105°C.',
  },
  {
    technologyName: '9. Mica, Silver Mica & Glass Capacitors',
    classification: 'linear-fixed-passive',
    typicalTolerance: '±0.5% to ±5% (or ±0.5 pF)',
    tcrRangePpm: '0 to +70 ppm/°C (Ultra-stable)',
    powerRatingRange: '1 pF – 10 nF; very high RF Q',
    maxWorkingVoltage: '100 V to 2,500 V DC',
    noisePerformance: 'Virtually zero noise or aging',
    pulseHandling: 'High voltage stability; glass operates to +200°C',
    inductanceParasitic: 'Low in dipped/chip RF packages',
    primaryApplications: 'HF/VHF transmitter tanks, calibration standards, downhole/aerospace extreme-temp circuits',
    limitations: 'Expensive; physically large for values > 1 nF.',
  },
  {
    technologyName: '10. Supercapacitors (EDLC, Pseudocapacitor, Hybrid LIC)',
    classification: 'linear-fixed-passive',
    typicalTolerance: '-10% / +30%',
    tcrRangePpm: '-40°C to +65°C/+85°C operating window',
    powerRatingRange: '0.1 F to 5,000 F; ESR from 0.2 mΩ to 30 Ω',
    maxWorkingVoltage: '2.5 V – 2.7 V per cell typical for EDLC (3.0 V cells exist in some series; 3.8 V for Hybrid LIC)',
    noisePerformance: 'High self-discharge/leakage compared to film',
    pulseHandling: '500,000+ deep charge/discharge cycles (typical class figure; exact endurance is part-specific)',
    inductanceParasitic: 'DC / low-frequency energy storage only (< 10 Hz)',
    primaryApplications: 'RTC/SRAM memory backup, smart-meter last-gasp burst, regenerative braking, solar energy harvesting',
    limitations: 'Very low cell voltage (requires series balancing above 2.7 V); cannot filter AC/switching ripple.',
  },
  {
    technologyName: '11. Safety Class X Capacitors (X1 / X2 Mains Line-to-Line)',
    classification: 'voltage-clamping-protection',
    typicalTolerance: '±10% to ±20%',
    tcrRangePpm: '-40°C to +110°C (UL / VDE / ENEC)',
    powerRatingRange: '10 nF – 4.7 µF Metallised PP/Paper',
    maxWorkingVoltage: '275 VAC / 310 VAC continuous (2.5 kV X2 / 4 kV X1 surge)',
    noisePerformance: 'Active self-healing clearing under mains transients',
    pulseHandling: 'Certified for IEC 60384-14 mains surge impulses',
    inductanceParasitic: 'Radial box package',
    primaryApplications: 'Across-the-line (L–N) differential-mode EMI suppression in AC-DC power supplies',
    limitations: 'Must NOT be used in Line-to-Chassis/Earth positions where a short-circuit failure causes shock hazard.',
  },
  {
    technologyName: '12. Safety Class Y Capacitors (Y1 / Y2 Mains Line-to-Earth)',
    classification: 'voltage-clamping-protection',
    typicalTolerance: '±10% to ±20%',
    tcrRangePpm: '-40°C to +125°C (Reinforced / Double Insulation)',
    powerRatingRange: '100 pF – 4.7 nF (Touch-current limited)',
    maxWorkingVoltage: '250 VAC / 300 VAC continuous (5 kV Y2 / 8 kV Y1 impulse)',
    noisePerformance: 'Engineered to fail OPEN-CIRCUIT under breakdown',
    pulseHandling: 'Survives 8.0 kV (Y1) / 5.0 kV (Y2) lightning impulses',
    inductanceParasitic: 'Short-lead disc or SMD safety package',
    primaryApplications: 'Line-to-Chassis common-mode EMI filtering and SMPS primary-to-secondary isolation bridging',
    limitations: 'Capacitance strictly capped (≤ 4.7 nF) to keep 50/60 Hz earth touch leakage current within safety limits.',
  },
  {
    technologyName: '13. Variable Capacitors (Air/Trimmer/Vacuum) & Varactor Diodes',
    classification: 'variable-passive',
    typicalTolerance: 'Adjustable tuning range (e.g. 2:1 to 10:1)',
    tcrRangePpm: 'Air/Vacuum near zero; Varactor temp-compensated',
    powerRatingRange: '1 pF – 500 pF',
    maxWorkingVoltage: 'Varactor: 5–30 V reverse; Vacuum: up to 60 kV',
    noisePerformance: 'High Q in air/vacuum; varactor sensitive to phase noise',
    pulseHandling: 'Vacuum variables handle > 100 A RF current',
    inductanceParasitic: 'Very low in SMD trimmers & varactors',
    primaryApplications: 'RF VCOs, PLL frequency synthesis, crystal fine-tuning, high-power antenna matching',
    limitations: 'Varactor is a reverse-biased semiconductor PN diode (conducts if forward-biased by large RF swing).',
  },
];

// ============================================================================
// PART 4: DATASHEET PARAMETERS GUIDE (ALL 23 PARAMETERS)
// ============================================================================
export const CAPACITOR_DATASHEET_PARAMETERS: ComponentDatasheetParameter[] = [
  {
    id: 'dp-cap-01-nominal-capacitance-tolerance',
    parameterName: '1 & 2. Nominal Capacitance (C_R) & Tolerance',
    symbol: 'C_R, \\Delta C/\\%',
    typicalUnits: 'pF, nF, µF, F (±%)',
    typicalRange: '0.1 pF to 5,000 F (±1% C0G/PP, ±10% X7R, ±20% Electrolytic)',
    physicalMeaning: 'Small-signal AC capacitance measured at 20°C/25°C and standard test frequency (120 Hz, 1 kHz, or 1 MHz) at 0 V DC bias.',
    designImpact: 'Determines filter corner frequencies, timing intervals, and minimum energy storage (always use C_R × (1 - tol) for worst-case minimum hold-up).',
    howToVerifyOnBench: 'Measure out-of-circuit with an LCR bridge at the exact test frequency specified in the datasheet.',
  },
  {
    id: 'dp-cap-02-rated-voltage-derating-surge',
    parameterName: '3, 4, 5 & 20. Rated DC Voltage (V_R), DC Derating, AC Rating & Surge Voltage',
    symbol: 'V_R, V_{\\text{AC}}, V_{\\text{surge}}',
    typicalUnits: 'V DC, V RMS AC',
    typicalRange: '2.5 V DC (Supercap) to 600 V DC (Electrolytic) / 3,000 V (Film/Ceramic)',
    physicalMeaning: 'Maximum continuous voltage allowed across the dielectric, plus short-duration surge limit and mandatory voltage derating factor.',
    designImpact: 'In Class 2 MLCCs, operating near V_R causes up to 80% loss of capacitance! In MnO₂ tantalums, operating above 50% V_R risks thermal ignition.',
    howToVerifyOnBench: 'Measure DC rail + peak AC ripple on an oscilloscope; consult manufacturer DC-bias C(V) plot.',
  },
  {
    id: 'dp-cap-03-esr-df-tan-delta',
    parameterName: '7 & 9. Equivalent Series Resistance (ESR) & Dissipation Factor (tan δ)',
    symbol: '\\text{ESR}, \\tan\\delta',
    typicalUnits: 'mΩ / Ω, dimensionless (%)',
    typicalRange: 'ESR: 1 mΩ (MLCC) to 5 Ω (small electrolytic); tan δ: 0.0002 (PP/C0G) to 0.20 (Electrolytic)',
    physicalMeaning: 'Lumped resistive loss from electrodes, leads, electrolyte, and dielectric dipole hysteresis: ESR = tan δ / (2πfC).',
    designImpact: 'Directly creates output ripple step ΔV_ESR = I_pk·ESR and internal Joule heating P = I_rms²·ESR.',
    howToVerifyOnBench: 'Measure with a 100 kHz ESR meter or LCR meter in Series (Cs-Rs) mode.',
  },
  {
    id: 'dp-cap-04-esl-srf-impedance',
    parameterName: '8, 15, 16 & 17. Equivalent Series Inductance (ESL), SRF & Impedance |Z(f)|',
    symbol: '\\text{ESL}, f_{\\text{SRF}}, |Z(f)|',
    typicalUnits: 'pH / nH, MHz, Ω',
    typicalRange: 'ESL: 0.25 nH (0402/reverse-SMD) to 25 nH (radial leaded)',
    physicalMeaning: 'Magnetic inductance of the current path through leads and plates; resonates with C at f_SRF = 1/(2π√(ESL·C)).',
    designImpact: 'Above f_SRF, the capacitor acts as an inductor (X_L = 2πf·ESL) and loses decoupling effectiveness.',
    howToVerifyOnBench: 'Inspect manufacturer |Z(f)| V-curve or measure S21 insertion loss on a Vector Network Analyzer (VNA).',
  },
  {
    id: 'dp-cap-05-ripple-current-heating-endurance',
    parameterName: '6, 18 & 19. Rated Ripple Current (I_rms), Self-Heating & Endurance Lifetime',
    symbol: 'I_{\\text{rms}}, \\Delta T_{\\text{core}}, L(T)',
    typicalUnits: 'A RMS, °C, Hours',
    typicalRange: '20 mA to > 20 A RMS; Endurance: 1,000 h to 10,000 h at 105°C/125°C',
    physicalMeaning: 'Maximum continuous AC RMS current that limits internal core temperature rise ΔT = I_rms²·ESR·R_θ to safe bounds (typically ≤ 5°C–10°C).',
    designImpact: 'Governs operational service life via the Arrhenius 10°C doubling law: L = L_0 · 2^((T_rated - T_core)/10).',
    howToVerifyOnBench: 'Measure capacitor case temperature with a thermocouple/IR camera at full load.',
  },
  {
    id: 'dp-cap-06-leakage-insulation-da',
    parameterName: '10, 11 & 12. Leakage Current (I_leak), Insulation Resistance (R_ins) & Dielectric Absorption (DA)',
    symbol: 'I_{\\text{leak}}, R_{\\text{ins}}, \\text{DA}\\%',
    typicalUnits: 'µA, GΩ (or MΩ·µF), %',
    typicalRange: 'I_leak ≤ 0.01 CV (Electrolytic); R_ins > 10 GΩ (Film/C0G); DA: < 0.02% (PP) to 2% (Electrolytic)',
    physicalMeaning: 'Steady-state DC conduction through the dielectric and slow dipole relaxation memory ("soakage") after discharge.',
    designImpact: 'High I_leak drains battery/RTC rails; high DA corrupts ADC sample-and-hold and op-amp integrator accuracy.',
    howToVerifyOnBench: 'Apply V_R through a series microammeter after 2 minutes; for DA, charge for 5 min, short for 5 s, then measure open-circuit rebound voltage.',
  },
  {
    id: 'dp-cap-07-tempco-polarity-safety-failures',
    parameterName: '13, 14, 21, 22 & 23. Tempco, Temperature Stability, Polarity, Failure Modes & Safety Approvals',
    symbol: '\\text{TCC}, \\text{X1/X2/Y1/Y2}',
    typicalUnits: 'ppm/°C or ΔC%, IEC 60384-14 Class',
    typicalRange: '-55°C to +125°C (C0G/X7R), -40°C to +105°C (Electrolytic)',
    physicalMeaning: 'Capacitance drift over temperature, anode/cathode polarity constraints, and agency-verified mains surge/fail-safe behavior.',
    designImpact: 'Prevents reverse-bias explosion on polarised parts and ensures fail-open / flameproof compliance on AC mains.',
    howToVerifyOnBench: 'Verify polarity stripe/notch before power-up and confirm UL/VDE/ENEC safety agency logos on mains parts.',
  },
];

// ============================================================================
// PART 13: 12 TECHNICAL CIRCUIT DIAGRAMS & VISUAL LEARNING SPECS
// ============================================================================
export const CAPACITOR_CIRCUIT_DIAGRAMS: ComponentCircuitDiagramSpec[] = [
  {
    id: 'diag-cap-01-parallel-plate-efield',
    title: 'Diagram 1: Capacitor Internal Construction, Dielectric Polarisation & Electric Field',
    subtitle: 'Parallel conductive plates (+Q / -Q), bound dielectric dipole alignment, electric field E = V/d, and MLCC interleaved layers',
    topologyCategory: 'Physical Construction & Electrostatics',
    supplyPolarity: 'DCCharging Source V_S (+ to Anode Plate, - to Cathode Plate)',
    groundReference: 'Bottom Plate (0 V Reference)',
    components: [
      { refDes: 'V_S', type: 'source-dc', value: '12.0 V DC', description: 'External DC voltage source separating charge ±Q' },
      { refDes: 'C1', type: 'capacitor', value: 'C = ε₀εrA/d', description: 'Parallel plates with polarised dielectric insulator' },
    ],
    nodeVoltages: [
      { nodeName: 'Anode Plate (+Q)', nominalValue: '+12.0 V', meaning: 'Electron-depleted positive conductor plate' },
      { nodeName: 'Cathode Plate (-Q)', nominalValue: '0.0 V (GND)', meaning: 'Electron-accumulated negative conductor plate' },
    ],
    currentPaths: [
      { branchName: 'Charging Displacement Path', direction: 'From +V_S into +Plate, inducing bound dipole shift across d', nominalValue: 'I = C(dV/dt)' },
    ],
    engineeringExplanation:
      'Conduction current flows in the metal leads while Maxwell’s displacement current J_D = ε(∂E/∂t) crosses the insulating dielectric barrier.',
    designPitfalls: [
      'Exceeding the maximum dielectric field strength E_max = V_max / d causes dielectric punch-through arcing.',
    ],
    linkedCalculatorId: 'calc-cap-01-capacitance-charge-voltage',
  },
  {
    id: 'diag-cap-02-rc-charge-discharge-curves',
    title: 'Diagram 2: Series RC Charging & Discharging Circuit with Exponential Waveforms (1τ–5τ)',
    subtitle: 'SPDT Charge/Discharge switch, series resistor R, capacitor C, and plotted v_C(t) & i_C(t) exponential curves',
    topologyCategory: 'Time-Domain RC Transients',
    supplyPolarity: '+10.0 V Step Source via SPDT Switch',
    groundReference: 'Bottom terminal of Capacitor C (0 V)',
    components: [
      { refDes: 'V_S', type: 'source-dc', value: '10.0 V', description: 'Step DC supply' },
      { refDes: 'SW1', type: 'switch', value: 'SPDT (Charge / Discharge)', description: 'Switches between V_S and 0 V GND' },
      { refDes: 'R1', type: 'resistor', value: '10.0 kΩ', description: 'Current-limiting timing resistor' },
      { refDes: 'C1', type: 'capacitor', value: '100 µF', description: 'Timing capacitor (τ = R1·C1 = 1.00 s)' },
    ],
    nodeVoltages: [
      { nodeName: 'v_C(1τ)', nominalValue: '6.32 V (Charge) / 3.68 V (Discharge)', meaning: 'Voltage at t = 1 RC time constant' },
      { nodeName: 'v_C(5τ)', nominalValue: '9.93 V (Charge) / 0.07 V (Discharge)', meaning: 'Settled voltage after 5 RC time constants' },
    ],
    currentPaths: [
      { branchName: 'Initial Surge I(0+)', direction: 'SW1 → R1 → C1 → GND', nominalValue: 'I_0 = V_S / R1 = 1.00 mA' },
    ],
    engineeringExplanation:
      'Because capacitor voltage cannot jump instantaneously, the full step voltage V_S initially appears across R1, setting peak current I_0 = V_S/R1. As C1 charges, v_C(t) rises and i_C(t) decays exponentially.',
    designPitfalls: [
      'High capacitor leakage current I_leak comparable to V_S/R1 prevents v_C(t) from reaching V_S.',
    ],
    linkedCalculatorId: 'calc-cap-04-rc-charging-discharging',
  },
  {
    id: 'diag-cap-03-parasitic-esr-esl-impedance',
    title: 'Diagram 3: Real Capacitor Lumped Equivalent Model (C + ESR + ESL + R_leak) & |Z(f)| V-Curve',
    subtitle: 'Capacitive slope (-20 dB/dec), Self-Resonant Frequency (f_SRF) minimum at ESR, and Inductive ESL slope (+20 dB/dec)',
    topologyCategory: 'High-Frequency Impedance & Parasitics',
    supplyPolarity: 'AC Frequency Sweep Source (100 Hz to 1 GHz)',
    groundReference: 'Return Plane (0 V)',
    components: [
      { refDes: 'C_ideal', type: 'capacitor', value: '100 nF', description: 'Ideal electrostatic capacitance' },
      { refDes: 'R_ESR', type: 'resistor', value: '15 mΩ', description: 'Equivalent Series Resistance (electrodes + dielectric loss)' },
      { refDes: 'L_ESL', type: 'inductor', value: '0.60 nH', description: 'Equivalent Series Inductance (package & pad loop)' },
      { refDes: 'R_leak', type: 'resistor', value: '10 GΩ', description: 'Parallel DC insulation / leakage resistance' },
    ],
    nodeVoltages: [
      { nodeName: '|Z(f < f_SRF)|', nominalValue: '≈ 1 / (2πfC)', meaning: 'Capacitive region (phase ≈ -90°)' },
      { nodeName: '|Z(f = f_SRF)|', nominalValue: '= ESR (15 mΩ @ 20.5 MHz)', meaning: 'Self-resonance where X_C = X_L (phase = 0°)' },
      { nodeName: '|Z(f > f_SRF)|', nominalValue: '≈ 2πf · ESL', meaning: 'Inductive region (phase ≈ +90°)' },
    ],
    currentPaths: [
      { branchName: 'AC Series Path', direction: 'Terminal 1 → C_ideal → R_ESR → L_ESL → Terminal 2', nominalValue: 'I_ac = V_ac / Z(f)' },
    ],
    engineeringExplanation:
      'Every real capacitor is a series RLC circuit. Minimizing package size and PCB via loop area reduces ESL and extends the useful capacitive frequency range.',
    designPitfalls: [
      'Using long through-hole leads on a 100 nF decoupling capacitor adds ~10 nH of ESL, dropping its SRF from 20 MHz down to 5 MHz!',
    ],
    linkedCalculatorId: 'calc-cap-13-rlc-resonance-srf',
  },
  {
    id: 'diag-cap-04-series-parallel-balancing',
    title: 'Diagram 4: Series Capacitor String with Balancing Resistors vs. Parallel Capacitor Bank',
    subtitle: 'High-voltage series string (C1, C2 with R_bal1, R_bal2) and low-ESR parallel bank (C_bulk || C_poly || C_MLCC)',
    topologyCategory: 'Capacitor Networks & Banks',
    supplyPolarity: '+700 V DC Link (Series String) / +12 V Bus (Parallel Bank)',
    groundReference: 'Negative Bus Rail (0 V)',
    components: [
      { refDes: 'C1, C2', type: 'capacitor', value: '470 µF 450V (Series)', description: 'Series electrolytic pair yielding C_eq = 235 µF, 900V max' },
      { refDes: 'R_bal1, R_bal2', type: 'resistor', value: '100 kΩ 3W', description: 'Matched voltage-sharing & discharge resistors' },
      { refDes: 'C_p1..C_p3', type: 'capacitor', value: 'Parallel Bank', description: 'Capacitances add (C_eq = ΣC_k) and ESR divides' },
    ],
    nodeVoltages: [
      { nodeName: 'V_mid (Series Midpoint)', nominalValue: '+350.0 V DC', meaning: 'Equalized by R_bal1 and R_bal2' },
    ],
    currentPaths: [
      { branchName: 'Balancing Bleed Current', direction: '+Bus → R_bal1 → Midpoint → R_bal2 → GND', nominalValue: 'I_bal = 3.5 mA >> ΔI_leak' },
    ],
    engineeringExplanation:
      'Series connection increases voltage capability at the cost of reduced capacitance and doubled ESR; parallel connection increases capacitance and ripple current capability while lowering net ESR.',
    designPitfalls: [
      'Omitting balancing resistors on series electrolytics or supercapacitors causes DC overvoltage failure on the lowest-leakage cell.',
    ],
    linkedCalculatorId: 'calc-cap-07-series-capacitors',
  },
  {
    id: 'diag-cap-05-full-wave-rectifier-ripple',
    title: 'Diagram 5: Full-Wave Bridge Rectifier Reservoir Capacitor & Sawtooth Ripple Waveform',
    subtitle: 'AC transformer secondary, 4-diode bridge, reservoir capacitor C_bulk, narrow charging current pulses, and ΔV_ripple',
    topologyCategory: 'AC-DC Rectification & Smoothing',
    supplyPolarity: '12 Vrms 50/60 Hz AC Input → +15.6 V Peak DC Output',
    groundReference: 'Bridge Negative (-) Terminal (0 V DC)',
    components: [
      { refDes: 'D1–D4', type: 'diode', value: '1N4007 Bridge', description: 'Full-wave rectifies AC to 100/120 Hz pulsating peaks' },
      { refDes: 'C_bulk', type: 'capacitor', value: '2,200 µF 35V', description: 'Reservoir smoothing capacitor' },
      { refDes: 'R_load', type: 'load', value: '30 Ω (0.5 A)', description: 'Downstream DC load' },
    ],
    nodeVoltages: [
      { nodeName: 'V_pk (Peak Charge)', nominalValue: '+15.6 V', meaning: 'V_sec√2 - 2·V_F' },
      { nodeName: 'V_trough (Minimum Valley)', nominalValue: '+13.3 V', meaning: 'V_pk - ΔV_ripple, with ΔV_ripple = I_load / (f_ripple · C) = 0.50 / (100 × 2,200 µF) ≈ 2.27 V (the formula panel rounds this to ≈ 2.3 V); must stay above LDO dropout' },
    ],
    currentPaths: [
      { branchName: 'Diode Conduction Pulse', direction: 'Flows only when |v_ac(t)| > v_C(t)', nominalValue: 'I_pk ≈ 3× to 5× I_load' },
    ],
    engineeringExplanation:
      'Diodes conduct only during the brief interval near the AC crest; for the remaining ~80% of each half-cycle, C_bulk alone supplies the load current I_load.',
    designPitfalls: [
      'Undersizing diode peak surge current or capacitor RMS ripple current rating for the narrow charging spikes.',
    ],
    linkedCalculatorId: 'calc-cap-10-ripple-voltage-estimator',
  },
  {
    id: 'diag-cap-06-buck-cin-cout-current-paths',
    title: 'Diagram 6: Synchronous Buck Converter Input (C_in) & Output (C_out) Current Loops',
    subtitle: 'High-dI/dt discontinuous input loop through C_in and continuous triangular ripple loop through L and C_out',
    topologyCategory: 'Switch-Mode Power Conversion',
    supplyPolarity: '+12.0 V DC Input → +3.3 V / +5.0 V Regulated Output',
    groundReference: 'Low-Side MOSFET Source / Power Ground Plane',
    components: [
      { refDes: 'C_in', type: 'capacitor', value: '2× 10 µF 1206 X7R + 100 nF', description: 'High-frequency input decoupling loop capacitor' },
      { refDes: 'Q1, Q2', type: 'mosfet-n', value: 'Sync Half-Bridge', description: 'Chops input voltage at f_sw (200 kHz–1 MHz)' },
      { refDes: 'L1', type: 'inductor', value: '4.7 µH', description: 'Energy storage filter inductor' },
      { refDes: 'C_out', type: 'capacitor', value: '3× 22 µF 1206 X7R', description: 'Output ripple and transient load-step reservoir' },
    ],
    nodeVoltages: [
      { nodeName: 'SW (Switch Node)', nominalValue: '0 V to +12.0 V Square Wave', meaning: 'High dV/dt switching node' },
      { nodeName: 'V_out', nominalValue: '+3.30 V ± 10 mVpp', meaning: 'Filtered DC output' },
    ],
    currentPaths: [
      { branchName: 'Critical Hot Loop (C_in → Q1 → Q2)', direction: 'Tight local PCB loop (< 2 mm)', nominalValue: 'Discontinuous square wave (high dI/dt)' },
    ],
    engineeringExplanation:
      'Minimizing the physical PCB loop area of C_in → Q1 → Q2 is the #1 layout rule in buck converter design to prevent inductive voltage spikes and radiated EMI.',
    designPitfalls: [
      'Placing C_in on the opposite side of the board through long vias adds 5–10 nH of loop inductance.',
    ],
    linkedCalculatorId: 'calc-cap-10-ripple-voltage-estimator',
  },
  {
    id: 'diag-cap-07-mcu-multi-tier-decoupling',
    title: 'Diagram 7: Microcontroller & ADC Multi-Tier Decoupling & PCB Via Layout',
    subtitle: 'Board bulk capacitor, local 100 nF 0402 X7R per VDD pin, tight via-to-plane placement, and ferrite-isolated VDDA/VREF+ filter',
    topologyCategory: 'Digital PDN & Mixed-Signal Layout',
    supplyPolarity: '+3.3 V Digital (VDD) and Filtered Analogue (VDDA) Rails',
    groundReference: 'Solid Internal/Bottom Ground Plane (VSS / VSSA)',
    components: [
      { refDes: 'C_bulk', type: 'capacitor', value: '10 µF 0805 X7R', description: 'Local board-level charge reservoir' },
      { refDes: 'C_dec1..4', type: 'capacitor', value: '100 nF 0402 X7R', description: 'Placed < 1.5 mm from each VDD/VSS pin pair' },
      { refDes: 'C_vdda', type: 'capacitor', value: '1 µF X7R + 10 nF C0G', description: 'Clean analog reference decoupling after ferrite bead' },
    ],
    nodeVoltages: [
      { nodeName: 'VDD Pins', nominalValue: '+3.30 V (< 15 mV transient droop)', meaning: 'Stabilized during nanosecond clock edges' },
    ],
    currentPaths: [
      { branchName: 'High-Speed Gate Switching Loop', direction: 'C_dec → VDD Pin → CMOS Core → VSS Pin → C_dec', nominalValue: 'Sub-nanosecond di/dt pulses' },
    ],
    engineeringExplanation:
      'Route power from the plane to the capacitor pad FIRST, and then from the capacitor pad into the IC VDD pin, with ground vias directly adjacent to the capacitor ground pad.',
    designPitfalls: [
      'Sharing a single long ground trace ("daisy-chaining") between multiple decoupling capacitors destroys their high-frequency effectiveness.',
    ],
    linkedCalculatorId: 'calc-cap-13-rlc-resonance-srf',
  },
  {
    id: 'diag-cap-08-ac-coupling-rc-filters',
    title: 'Diagram 8: AC Coupling DC-Blocker, BJT Emitter Bypass & RC Low-Pass / High-Pass Filters',
    subtitle: 'Series DC blocking C_couple, parallel emitter bypass C_E, and first-order RC filter topologies with -3 dB cutoff f_c',
    topologyCategory: 'Analogue Signal Conditioning & Filtering',
    supplyPolarity: '+12 V Single-Supply Amplifier & Passive Filter Networks',
    groundReference: 'Signal Ground (0 V)',
    components: [
      { refDes: 'C_couple', type: 'capacitor', value: '4.7 µF PP Film', description: 'Blocks DC bias while passing AC audio/sensor signals' },
      { refDes: 'C_E', type: 'capacitor', value: '100 µF Electrolytic', description: 'Bypasses emitter resistor R_E at AC frequencies' },
      { refDes: 'R_f, C_f', type: 'capacitor', value: '1.59 kΩ + 100 nF C0G', description: 'First-order filter with f_c = 1.00 kHz' },
    ],
    nodeVoltages: [
      { nodeName: 'Output at f = f_c', nominalValue: '0.707 × V_in (-3.01 dB)', meaning: 'Half-power point where X_C = R' },
    ],
    currentPaths: [
      { branchName: 'Low-Pass Shunt Path', direction: 'High-frequency noise shunted through C_f to GND', nominalValue: 'Roll-off -20 dB/decade' },
    ],
    engineeringExplanation:
      'Comparing series-C/shunt-R (high-pass / AC coupling) with series-R/shunt-C (low-pass / noise smoothing) illustrates how frequency-dependent reactance X_C = 1/(2πfC) steers signals.',
    designPitfalls: [
      'Ignoring the input impedance R_in of the next stage, which loads the RC filter and shifts f_c upward.',
    ],
    linkedCalculatorId: 'calc-cap-09-rc-cutoff-frequency',
  },
  {
    id: 'diag-cap-09-opamp-integrator-555-timer',
    title: 'Diagram 9: Precision Op-Amp Integrator & 555 Astable Relaxation Oscillator',
    subtitle: 'Inverting op-amp integrator with Polypropylene C_int + bleed R_f, and 555 timer charging/discharging between 1/3 VCC and 2/3 VCC',
    topologyCategory: 'Active Integration & Waveform Generation',
    supplyPolarity: '±12 V Dual Supply (Op-Amp) / +5.0 V Single Supply (555)',
    groundReference: '0 V Reference',
    components: [
      { refDes: 'C_int', type: 'capacitor', value: '10 nF Polypropylene', description: 'Feedback integrating capacitor converting square wave to triangle' },
      { refDes: 'R_f', type: 'resistor', value: '100 kΩ', description: 'DC stabilization bleed resistor across C_int' },
      { refDes: 'C_timing', type: 'capacitor', value: '100 nF Film/C0G', description: '555 timing capacitor cycling between 1.67 V and 3.33 V' },
    ],
    nodeVoltages: [
      { nodeName: 'Op-Amp Virtual Ground (IN-)', nominalValue: '0.00 V', meaning: 'Forces constant i_C = v_in / R_in into C_int' },
      { nodeName: '555 Threshold/Trigger Node', nominalValue: '1/3 VCC to 2/3 VCC', meaning: 'Exponential RC window comparator limits' },
    ],
    currentPaths: [
      { branchName: 'Integrator Current', direction: 'V_in → R_in → Virtual GND → C_int → V_out', nominalValue: 'i(t) = v_in(t) / R_in' },
    ],
    engineeringExplanation:
      'In an op-amp integrator, negative feedback holds the inverting input at virtual ground (0 V), forcing all input current I = V_in/R_in through the feedback capacitor C_int to produce a linear ramp.',
    designPitfalls: [
      'Omitting R_f across C_int allows nanoampere op-amp bias current to integrate until the output saturates against the supply rail.',
      'Simplification note: the 555 half of this diagram omits the Pin-5 control-voltage bypass capacitor (10 nF) and the supply decoupling that Lessons 9 and 14 themselves require — the drawing is simplified, and a real build must include both.',
    ],
    linkedCalculatorId: 'calc-cap-03-rc-time-constant',
  },
  {
    id: 'diag-cap-10-crystal-oscillator-load-caps',
    title: 'Diagram 10: Pierce Quartz Crystal Oscillator & Load Capacitor Network (C_L1, C_L2)',
    subtitle: 'MCU internal inverting amplifier, feedback resistor R_F, drive-limiting resistor R_ext, crystal Y1, and series C_L1/C_L2 loop',
    topologyCategory: 'Precision Frequency Generation',
    supplyPolarity: '+3.3 V MCU Oscillator Domain',
    groundReference: 'Local Guard Ring Ground Plane (VSS_OSC)',
    components: [
      { refDes: 'Y1', type: 'crystal', value: '8.000 MHz / 16.000 MHz (C_L = 12 pF)', description: 'Parallel-resonant quartz crystal' },
      { refDes: 'C_L1, C_L2', type: 'capacitor', value: '18 pF 0402 C0G (±2%)', description: 'External load capacitors (in series across Y1)' },
      { refDes: 'R_ext', type: 'resistor', value: '220 Ω', description: 'Limits crystal drive power and adds phase shift' },
    ],
    nodeVoltages: [
      { nodeName: 'OSC_IN / OSC_OUT', nominalValue: '~1.0 Vpp Sinusoid at f_0', meaning: '180° phase shift across crystal + C_L1/C_L2 Pi-network' },
    ],
    currentPaths: [
      { branchName: 'Resonant Tank Loop', direction: 'OSC_OUT → C_L2 → GND → C_L1 → OSC_IN → Y1', nominalValue: 'C_L = (C_L1·C_L2)/(C_L1+C_L2) + C_stray' },
    ],
    engineeringExplanation:
      'Viewed from the crystal terminals, C_L1 and C_L2 are connected in SERIES through ground! Their series combination plus stray pin/board capacitance C_stray must equal the crystal’s specified load capacitance C_L.',
    designPitfalls: [
      'Using X7R ceramic capacitors instead of C0G/NP0 causes crystal frequency to drift hundreds of ppm over temperature.',
    ],
    linkedCalculatorId: 'calc-cap-07-series-capacitors',
  },
  {
    id: 'diag-cap-11-safety-xy-emi-rc-snubber',
    title: 'Diagram 11: AC Mains Class X / Class Y EMI Filter & Inductive Switch RC Snubber',
    subtitle: 'Line-to-Neutral Class X2 (differential mode), Line-to-Earth Class Y2 (common mode), and switch-node R_snub + C_snub network',
    topologyCategory: 'Safety EMI Filtering & Transient Snubbing',
    supplyPolarity: '230 VAC 50 Hz Mains Input & High-dV/dt Inductive Switch',
    groundReference: 'Protective Earth (PE / Chassis) & Switch Source',
    components: [
      { refDes: 'CX1, CX2', type: 'capacitor', value: '0.22 µF 275 VAC Class X2', description: 'Line-to-Neutral differential-mode safety film capacitors' },
      { refDes: 'CY1, CY2', type: 'capacitor', value: '2.2 nF 250 VAC Class Y2', description: 'Line/Neutral-to-Earth common-mode fail-open safety capacitors' },
      { refDes: 'R_snub, C_snub', type: 'capacitor', value: '100 Ω + 100 nF PP Film', description: 'Absorbs inductive turn-off energy and damps ringing' },
    ],
    nodeVoltages: [
      { nodeName: 'L–N Differential Mode', nominalValue: '230 Vrms (2.5 kV Surge Rated)', meaning: 'Filtered by CX1, CX2' },
      { nodeName: 'L/N–PE Common Mode', nominalValue: '5.0 kV Impulse Rated', meaning: 'Shunted to Earth by CY1, CY2 (< 0.25 mA touch leakage)' },
    ],
    currentPaths: [
      { branchName: 'Common-Mode EMI Return', direction: 'L/N → CY1/CY2 → Chassis Earth', nominalValue: 'High-frequency MHz noise shunted safely' },
    ],
    engineeringExplanation:
      'Class X and Class Y capacitors occupy safety-critical positions across AC mains and isolation barriers and must never be replaced by ordinary DC capacitors.',
    designPitfalls: [
      'Installing too large a Class Y capacitor (> 4.7 nF) causes excessive 50/60 Hz earth leakage current that trips residual-current / GFCI breakers.',
    ],
    linkedCalculatorId: 'calc-cap-06-ac-current',
  },
  {
    id: 'diag-cap-12-supercap-backup-charge-pump',
    title: 'Diagram 12: Supercapacitor RTC Backup Circuit & Switched-Capacitor Charge Pump Doubler',
    subtitle: 'Schottky diode OR-ing + R_limit charging into EDLC supercapacitor, and flying-capacitor C_fly voltage doubler',
    topologyCategory: 'Energy Backup & Capacitive Power Conversion',
    supplyPolarity: '+3.3 V / +5.0 V DC Logic Supply',
    groundReference: 'System GND (0 V)',
    components: [
      { refDes: 'C_EDLC', type: 'capacitor', value: '0.47 F – 1.5 F 5.5V Supercap', description: 'Provides multi-day RTC backup or cellular last-gasp energy' },
      { refDes: 'R_chg', type: 'resistor', value: '68 Ω', description: 'Limits initial charging inrush current into uncharged supercap' },
      { refDes: 'C_fly, C_out', type: 'capacitor', value: '1 µF X7R', description: 'Flying charge-transfer capacitor and output reservoir in charge pump' },
    ],
    nodeVoltages: [
      { nodeName: 'V_BAT (RTC Backup Node)', nominalValue: '+3.05 V (Charged) → +1.8 V (Min)', meaning: 'Seamless diode-OR switchover on main power loss' },
      { nodeName: 'Charge Pump V_out', nominalValue: '≈ 2 × V_in - 2 V_F (or -V_in)', meaning: 'Inductorless voltage multiplication/inversion' },
    ],
    currentPaths: [
      { branchName: 'Supercap Charge / Discharge', direction: 'Charges via D1+R_chg; discharges via D2 into V_BAT', nominalValue: 'I_chg_max = 45 mA, I_backup = 1.5 µA' },
    ],
    engineeringExplanation:
      'An uncharged supercapacitor has near-zero voltage and milliohm ESR; R_chg prevents it from shorting out the main 3.3 V regulator at power-up.',
    designPitfalls: [
      'Applying 3.3 V or 5.0 V directly to a single 2.7 V supercapacitor cell without a voltage regulator or two-cell series balancer.',
    ],
    linkedCalculatorId: 'calc-cap-11-capacitor-bank-energy',
  },
];

// ============================================================================
// PART 9: 14 INTERACTIVE CAPACITOR CALCULATOR METADATA SPECIFICATIONS
// ============================================================================
export const CAPACITOR_CALCULATORS_META: ComponentInteractiveCalculatorMeta[] = [
  {
    id: 'calc-cap-01-capacitance-charge-voltage',
    title: '1. Capacitance, Charge & Voltage Calculator (Q = CV & Parallel Plate)',
    shortDescription: 'Solve for stored charge Q, capacitance C, or voltage V, plus optional parallel-plate geometry C = ε₀εrA/d.',
    primaryFormulaLatex: 'Q = C \\cdot V, \\qquad C_{\\text{plate}} = \\frac{\\varepsilon_0 \\varepsilon_r A}{d}',
    variables: [
      { symbol: 'Q', name: 'Charge', unit: 'µC', description: 'Separated charge magnitude' },
      { symbol: 'C', name: 'Capacitance', unit: 'µF', description: 'Capacitance value' },
      { symbol: 'V', name: 'Voltage', unit: 'V', description: 'Terminal voltage' },
    ],
    validInputRanges: ['C > 0 µF', 'V ≥ 0 V', 'Q ≥ 0 µC'],
    engineeringWarnings: ['Class 2 MLCCs (X7R/X5R) lose capacitance at high DC bias voltage, making Q(V) sub-linear.'],
  },
  {
    id: 'calc-cap-02-stored-energy',
    title: '2. Stored Electrostatic Energy Calculator (E = ½CV²)',
    shortDescription: 'Calculate stored energy in Joules/millijoules, charge in Coulombs, and high-energy/high-voltage hazard level.',
    primaryFormulaLatex: 'E = \\frac{1}{2} C V^2 = \\frac{1}{2} Q V',
    variables: [
      { symbol: 'E', name: 'Stored Energy', unit: 'J (W·s)', description: 'Electrostatic field energy' },
      { symbol: 'C', name: 'Capacitance', unit: 'µF', description: 'Capacitance' },
      { symbol: 'V', name: 'Voltage', unit: 'V', description: 'Charged DC voltage' },
    ],
    validInputRanges: ['C > 0 µF', 'V ≥ 0 V'],
    engineeringWarnings: ['Stored energy > 0.5 J can arc; > 10 J or > 60 V DC is a potentially lethal shock/arc-flash hazard requiring bleeder resistors.'],
  },
  {
    id: 'calc-cap-03-rc-time-constant',
    title: '3. RC Time-Constant & Settling Calculator (τ = RC)',
    shortDescription: 'Compute τ, 1τ–5τ settling milestones, 10%–90% rise time (2.197τ), and equivalent -3 dB cutoff frequency.',
    primaryFormulaLatex: '\\tau = R \\cdot C, \\qquad t_r(10\\%\\text{–}90\\%) = \\tau\\ln(9) \\approx 2.197\\tau',
    variables: [
      { symbol: '\\tau', name: 'Time Constant', unit: 's / ms', description: 'Time to reach 63.21% of step change' },
      { symbol: 'R', name: 'Series Resistance', unit: 'Ω', description: 'Total path resistance' },
      { symbol: 'C', name: 'Capacitance', unit: 'µF', description: 'Series capacitance' },
    ],
    validInputRanges: ['R > 0 Ω', 'C > 0 µF'],
    engineeringWarnings: ['Avoid combining R > 1 MΩ with wet electrolytic capacitors due to DC leakage current stalling the charge.'],
  },
  {
    id: 'calc-cap-04-rc-charging-discharging',
    title: '4. Capacitor Charging & Discharging Waveform Calculator',
    shortDescription: 'Calculate instantaneous capacitor voltage v_C(t), current i_C(t), and completion percentage at any elapsed time t.',
    primaryFormulaLatex: 'v_{\\text{charge}}(t) = V_S(1 - e^{-t/RC}), \\qquad v_{\\text{discharge}}(t) = V_0\\,e^{-t/RC}',
    variables: [
      { symbol: 'v_C(t)', name: 'Instantaneous Voltage', unit: 'V', description: 'Capacitor voltage at time t' },
      { symbol: 'i_C(t)', name: 'Instantaneous Current', unit: 'mA', description: 'Charging/discharging current at time t' },
    ],
    validInputRanges: ['V > 0 V', 'R > 0 Ω', 'C > 0 µF', 't ≥ 0 ms'],
    engineeringWarnings: ['Verify that the series resistor’s pulse energy rating exceeds ½CV_0² during rapid discharge.'],
  },
  {
    id: 'calc-cap-05-capacitive-reactance',
    title: '5. Capacitive Reactance & Real Impedance Calculator (X_C, ESR, ESL)',
    shortDescription: 'Compute ideal reactance X_C = 1/(2πfC), inductive reactance X_L, total impedance |Z|, phase angle, and SRF.',
    primaryFormulaLatex: 'X_C = \\frac{1}{2\\pi f C}, \\qquad |Z| = \\sqrt{\\text{ESR}^2 + (2\\pi f\\cdot\\text{ESL} - X_C)^2}',
    variables: [
      { symbol: 'X_C', name: 'Capacitive Reactance', unit: 'Ω', description: 'Ideal AC reactance' },
      { symbol: '|Z|', name: 'Impedance Magnitude', unit: 'Ω', description: 'Total series RLC impedance' },
    ],
    validInputRanges: ['f > 0 Hz', 'C > 0 µF', 'ESR ≥ 0 Ω', 'ESL ≥ 0 nH'],
    engineeringWarnings: ['Above the Self-Resonant Frequency (SRF), X_L > X_C and the capacitor behaves as an inductor!'],
  },
  {
    id: 'calc-cap-06-ac-current',
    title: '6. AC Current & Slew-Rate dV/dt Current Calculator',
    shortDescription: 'Calculate sinusoidal RMS/peak current, reactive power (VAR), and pulse current I = C(dV/dt).',
    primaryFormulaLatex: 'I_{\\text{rms}} = 2\\pi f C V_{\\text{rms}}, \\qquad I_{\\text{pulse}} = C \\frac{dV}{dt}',
    variables: [
      { symbol: 'I_{\\text{rms}}', name: 'Sinusoidal RMS Current', unit: 'A', description: 'AC RMS current' },
      { symbol: 'Q_{\\text{VAR}}', name: 'Reactive Power', unit: 'VAR', description: 'Volt-Amperes Reactive' },
    ],
    validInputRanges: ['V_rms > 0 V', 'f > 0 Hz', 'C > 0 µF'],
    engineeringWarnings: ['Reactive power (VAR) is not real heat dissipation, but I_rms must stay within the capacitor’s ripple current rating.'],
  },
  {
    id: 'calc-cap-07-series-capacitors',
    title: '7. Series Capacitor Network & Voltage-Sharing Calculator',
    shortDescription: 'Compute reciprocal series capacitance C_eq, per-capacitor voltage division V_k = Q/C_k, and balancing resistor R_bal ≤ 2·ΔV_max/ΔI_leak (leakage-mismatch bound from Lesson 5).',
    primaryFormulaLatex: '\\frac{1}{C_{\\text{eq}}} = \\sum_{k=1}^N \\frac{1}{C_k}, \\qquad V_k = V_{\\text{total}} \\frac{C_{\\text{eq}}}{C_k}',
    variables: [
      { symbol: 'C_{\\text{eq}}', name: 'Series Equivalent Capacitance', unit: 'µF', description: 'Always smaller than smallest C_k' },
      { symbol: 'V_k', name: 'Stage Voltage', unit: 'V', description: 'Smallest capacitor takes highest voltage!' },
    ],
    validInputRanges: ['At least 2 positive capacitances', 'V_total ≥ 0 V'],
    engineeringWarnings: ['Always install parallel balancing resistors across series electrolytics or supercapacitors to equalize DC leakage.'],
  },
  {
    id: 'calc-cap-08-parallel-capacitors',
    title: '8. Parallel Capacitor Bank Calculator',
    shortDescription: 'Compute total parallel capacitance C_eq = ΣC_k, total stored charge/energy, and parallel equivalent ESR.',
    primaryFormulaLatex: 'C_{\\text{eq}} = \\sum_{k=1}^N C_k, \\qquad \\frac{1}{\\text{ESR}_{\\text{eq}}} = \\sum_{k=1}^N \\frac{1}{\\text{ESR}_k}',
    variables: [
      { symbol: 'C_{\\text{eq}}', name: 'Parallel Equivalent Capacitance', unit: 'µF', description: 'Direct sum of branch capacitances' },
      { symbol: '\\text{ESR}_{\\text{eq}}', name: 'Parallel Equivalent ESR', unit: 'mΩ', description: 'Combined parallel ESR' },
    ],
    validInputRanges: ['At least 2 positive capacitances', 'V ≥ 0 V'],
    engineeringWarnings: ['Check for high-Q anti-resonance peaks when paralleling ultra-low-ESR capacitors of widely different values.'],
  },
  {
    id: 'calc-cap-09-rc-cutoff-frequency',
    title: '9. RC Low-Pass / High-Pass Filter Cutoff Frequency Calculator',
    shortDescription: 'Calculate -3 dB corner frequency f_c = 1/(2πRC), voltage gain ratio, attenuation in dB, and phase shift φ at any frequency.',
    primaryFormulaLatex: 'f_c = \\frac{1}{2\\pi R C}, \\qquad |H(jf)| = \\frac{1}{\\sqrt{1 + (f/f_c)^2}}',
    variables: [
      { symbol: 'f_c', name: '-3 dB Cutoff Frequency', unit: 'Hz', description: 'Half-power corner frequency' },
      { symbol: '\\varphi', name: 'Phase Shift', unit: 'degrees', description: '-45° (LPF) or +45° (HPF) at f = f_c' },
    ],
    validInputRanges: ['R > 0 Ω', 'C > 0 nF', 'f_test > 0 Hz'],
    engineeringWarnings: ['Ensure downstream load impedance R_load >> R so filter cutoff and attenuation are not loaded down.'],
  },
  {
    id: 'calc-cap-10-ripple-voltage-estimator',
    title: '10. Power-Supply Ripple Voltage Estimator (Half-Wave, Full-Wave, Buck)',
    shortDescription: 'Estimate capacitive ripple ΔV_C, resistive ESR step ΔV_ESR, and total peak-to-peak / RMS ripple voltage.',
    primaryFormulaLatex: '\\Delta V_{\\text{total}} \\approx \\frac{I_{\\text{load}}}{f_{\\text{ripple}} C} + I_{\\text{pk}}\\cdot\\text{ESR}',
    variables: [
      { symbol: '\\Delta V_C', name: 'Capacitive Droop Ripple', unit: 'Vpp', description: 'Charge/discharge voltage swing' },
      { symbol: '\\Delta V_{\\text{ESR}}', name: 'ESR Step Ripple', unit: 'Vpp', description: 'Resistive step across ESR' },
    ],
    validInputRanges: ['I > 0 A', 'f > 0 Hz', 'C > 0 µF', 'ESR ≥ 0 mΩ'],
    engineeringWarnings: ['In high-frequency switching converters, ΔV_ESR often dominates ΔV_C unless low-ESR polymer or MLCCs are used.'],
  },
  {
    id: 'calc-cap-11-capacitor-bank-energy',
    title: '11. Series/Parallel Capacitor-Bank Energy & Rating Calculator',
    shortDescription: 'Calculate total bank capacitance, voltage rating, net ESR, and stored energy for an N_s × N_p capacitor array.',
    primaryFormulaLatex: 'C_{\\text{bank}} = C_{\\text{cell}}\\frac{N_p}{N_s}, \\quad V_{\\text{bank}} = N_s V_{\\text{cell}}, \\quad E_{\\text{bank}} = \\frac{1}{2}C_{\\text{bank}} V_{\\text{op}}^2',
    variables: [
      { symbol: 'N_s', name: 'Series Cells per String', unit: 'count', description: 'Multiplies voltage rating' },
      { symbol: 'N_p', name: 'Parallel Strings', unit: 'count', description: 'Multiplies capacitance and current' },
    ],
    validInputRanges: ['N_s ≥ 1', 'N_p ≥ 1', 'C_cell > 0 µF', 'V_cell > 0 V'],
    engineeringWarnings: ['Include voltage-balancing networks whenever N_s ≥ 2.'],
  },
  {
    id: 'calc-cap-12-holdup-time-estimator',
    title: '12. Power Supply Hold-Up Time & Minimum Bulk Capacitance Estimator',
    shortDescription: 'Compute constant-power hold-up duration t_hold and required bulk capacitance from ½C(V_nom² - V_min²) = (P_load/η)·t.',
    primaryFormulaLatex: 't_{\\text{hold}} = \\frac{\\frac{1}{2} C (V_{\\text{nom}}^2 - V_{\\min}^2)}{P_{\\text{load}} / \\eta}',
    variables: [
      { symbol: 't_{\\text{hold}}', name: 'Hold-Up Time', unit: 'ms', description: 'Ride-through time during AC mains loss' },
      { symbol: '\\Delta E', name: 'Usable Energy', unit: 'J', description: 'Energy extracted between V_nom and V_min' },
    ],
    validInputRanges: ['V_nom > V_min > 0 V', 'P_load > 0 W', 'C > 0 µF'],
    engineeringWarnings: ['Factor in -20% electrolytic capacitance tolerance when guaranteeing 20 ms hold-up time.'],
  },
  {
    id: 'calc-cap-13-rlc-resonance-srf',
    title: '13. RLC Resonance & Self-Resonant Frequency (SRF) Calculator',
    shortDescription: 'Compute resonant frequency f_0 = 1/(2π√(LC)), characteristic impedance Z_0, Q-factor, and -3 dB bandwidth.',
    primaryFormulaLatex: 'f_0 = \\frac{1}{2\\pi\\sqrt{L C}}, \\qquad Z_0 = \\sqrt{\\frac{L}{C}}, \\qquad Q = \\frac{Z_0}{R}',
    variables: [
      { symbol: 'f_0', name: 'Resonant Frequency', unit: 'Hz / MHz', description: 'Frequency where X_L = X_C' },
      { symbol: 'Q', name: 'Quality Factor', unit: 'dimensionless', description: 'Energy stored to energy lost ratio' },
    ],
    validInputRanges: ['L > 0 µH', 'C > 0 nF', 'R > 0 Ω'],
    engineeringWarnings: ['Undamped high-Q LC input filters (Q > 4) can ring violently and double the input step voltage!'],
  },
  {
    id: 'calc-cap-14-esr-ripple-heating',
    title: '14. ESR Ripple-Current Heating & Arrhenius Lifetime Estimator',
    shortDescription: 'Compute real internal heat dissipation P = I_rms²·ESR, core temperature rise ΔT, and Arrhenius 10°C service life.',
    primaryFormulaLatex: 'P_{\\text{ESR}} = I_{\\text{rms}}^2 \\cdot \\text{ESR}, \\qquad L = L_0 \\times 2^{\\frac{T_{\\text{rated}} - T_{\\text{core}}}{10^\\circ\\text{C}}}',
    variables: [
      { symbol: 'P_{\\text{ESR}}', name: 'Real Dissipated Heat', unit: 'W', description: 'Internal Joule heating' },
      { symbol: 'L', name: 'Estimated Service Life', unit: 'hours / years', description: 'Arrhenius endurance projection' },
    ],
    validInputRanges: ['I_rms ≥ 0 A', 'ESR > 0 mΩ', 'R_θ > 0 °C/W', 'L_0 > 0 h'],
    engineeringWarnings: ['Keep internal ripple-induced ΔT ≤ 5°C–10°C and T_core ≤ T_rated to prevent premature electrolyte dry-out.'],
  },
];
