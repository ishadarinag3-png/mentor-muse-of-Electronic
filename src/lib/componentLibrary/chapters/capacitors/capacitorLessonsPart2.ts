import type { ComponentLesson } from '../../types';

export const CAPACITOR_LESSONS_PART_2: ComponentLesson[] = [
  // ==========================================================================
  // LESSON 9: DIGITAL ELECTRONICS, MCUs & TIMING/OSCILLATION (PARTS 2C & 2D: ITEMS 37–58)
  // ==========================================================================
  {
    id: 'comp-cap-lesson-09',
    chapterId: 'comp-ch-02-capacitors',
    categoryId: 'comp-cat-02-capacitors',
    lessonNumber: 9,
    title: 'Digital Electronics, Microcontrollers & Timing/Oscillation Applications (Applications 37–58)',
    subtitle:
      'IC decoupling & PDN bypass, reset & switch debounce, Pierce crystal load capacitors (CL1, CL2), PLL loop filters, SAR ADC charge-bucket filters, and 555 astable/monostable oscillators',
    estimatedMinutes: 35,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['linear-fixed-passive'],
    canonicalSectionNumbers: [6, 8, 9, 12],
    learningObjectives: [
      'Explain why every CMOS digital IC requires local low-ESL ceramic decoupling capacitors (100 nF + bulk) placed immediately across its VDD/GND pins to supply nanosecond di/dt switching charge.',
      'Calculate Pierce quartz crystal load capacitors C_L1 and C_L2 accounting for PCB and pin stray capacitance C_stray.',
      'Design SAR ADC input "charge-bucket" RC anti-aliasing filters that absorb internal sample-and-hold (C_SH) switching kickback.',
      'Analyze RC reset delay, Schmitt-trigger switch debouncing, 555 astable/monostable timers, relaxation oscillators, and constant-current linear ramp/sawtooth generators.',
    ],
    prerequisiteLessonIds: ['comp-cap-lesson-04', 'comp-cap-lesson-08'],
    nextLessonId: 'comp-cap-lesson-10',
    tags: [
      'ic decoupling',
      'bypass capacitor',
      'crystal load capacitor',
      'switch debounce',
      'adc charge bucket',
      '555 timer',
      'pll loop filter',
      'ramp generator',
    ],
    sections: [
      {
        id: 'cap-l09-s1',
        heading: '1. Digital IC Decoupling, Reset Timing, Switch Debouncing, Crystal Load & ADC/DAC Filtering (Apps 37–48)',
        bodyParagraphs: [
          '(37–39, 48) IC Decoupling, Local Bypass & Digital Power Distribution: When millions of CMOS gates inside an MCU, FPGA, or logic IC switch state simultaneously on a clock edge (< 1 ns), they draw a sharp current spike ΔI over Δt. Because the PCB traces back to the voltage regulator possess parasitic inductance L_trace (~10 nH/cm), the voltage at the IC pin would collapse by ΔV = L_trace(ΔI/Δt) without a local charge reservoir! Placing a 100 nF 0402/0603 X7R ceramic capacitor within 1–2 mm of every VDD/GND pin pair (supported by a 4.7 µF–10 µF bulk MLCC per IC) supplies the instantaneous charge ΔQ = I·Δt locally. If removed, ground bounce and supply droop cause random instruction corruption, brownout resets, and radiated EMI.',
          '(40–41) Reset Timing & RC Switch Debouncing: On an active-low MCU reset pin (NRST), a pull-up resistor R_p (10 kΩ) and shunt capacitor C_rst (100 nF to 1 µF) hold NRST low for τ = R_p·C_rst after VDD rises, ensuring the internal clock stabilizes before code execution starts. Similarly, mechanical tactile switches bounce open and closed for 2–10 ms; an RC filter (e.g., 10 kΩ + 100 nF, τ = 1 ms) feeding a Schmitt-trigger input (74HC14 or MCU GPIO with hysteresis) produces a single clean digital transition.',
          '(42–44) Oscillator Circuits, Pierce Crystal Load Capacitors & PLL Loop Filters: A parallel-resonant quartz crystal specifies a target load capacitance C_L (e.g., 8 pF, 12 pF, or 18 pF). The two external C0G capacitors C_L1 and C_L2 on XTAL_IN and XTAL_OUT appear in SERIES with each other across the crystal, in parallel with stray pin/PCB capacitance C_stray (typically 2 pF–5 pF): C_L = (C_L1 · C_L2)/(C_L1 + C_L2) + C_stray. Using X7R or wrong values shifts the clock frequency in ppm or prevents oscillation startup. In Phase-Locked Loops (PLLs), a C0G/film loop filter integrates phase-detector charge-pump pulses into a clean VCO control voltage.',
          '(45–47) SAR ADC Input "Charge-Bucket" Filtering, DAC Reconstruction & Sensor Conditioning: Inside a Successive-Approximation (SAR) ADC (such as STM32 internal ADCs), an internal sampling capacitor C_SH (~4 pF to 20 pF) is switched onto the input pin for a brief acquisition window. An external C0G capacitor C_ext ≥ 20 × C_SH (e.g. 470 pF–2.2 nF) behind a series isolation resistor R_filt (50 Ω–470 Ω) acts as a local "charge bucket" that replenishes C_SH instantly with < 0.5 LSB voltage droop.',
        ],
        keyBullets: [
          'Equal Crystal Load Capacitors Formula: If C_L1 = C_L2 = C_ext, then C_L = C_ext/2 + C_stray, so C_ext = 2 · (C_L - C_stray). Always use Class 1 C0G/NP0 (±2% or ±5%) for crystal load capacitors!',
        ],
      },
      {
        id: 'cap-l09-s2',
        heading: '2. Timing, 555 Astable/Monostable, Relaxation Oscillators & Ramp/Sawtooth Generators (Apps 49–58)',
        bodyParagraphs: [
          '(49–58) RC Delay, 555 Timers, Relaxation Oscillators, Pulse Shaping & Ramp Generation: In a 555 Monostable one-shot timer, the timing capacitor C charges from 0 V to (2/3)VCC through R, giving pulse width T_pulse = 1.1 · R · C. In a 555 Astable oscillator, C charges between (1/3)VCC and (2/3)VCC through (R_A + R_B) and discharges through R_B, giving frequency f = 1.44 / ((R_A + 2R_B)C). Replacing the charging resistor R with a constant-current source I_const turns the exponential RC curve into a strictly linear voltage ramp: v_C(t) = (I_const / C) · t, which is the foundation of linear sawtooth generators, PWM comparators, and dual-slope ADCs.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-cap-12-crystal-555-decap',
        title: 'Pierce Crystal Load Capacitance, 555 Timer Frequency & Decoupling Charge Droop',
        latex: 'C_{\\text{ext}} = 2(C_L - C_{\\text{stray}}), \\qquad f_{555,\\text{astable}} = \\frac{1.44}{(R_A + 2 R_B) C}, \\qquad C_{\\text{decouple}} \\ge \\frac{\\Delta I \\cdot \\Delta t}{\\Delta V_{\\max}}',
        plainText: 'C_ext = 2 * (C_L - C_stray); f_555 = 1.44 / ((R_A + 2*R_B)*C); C_decouple >= (dI * dt) / dV_max',
        variables: [
          { symbol: 'C_L', name: 'Datasheet Crystal Load Capacitance', unit: 'pF', description: 'Target effective capacitance specified by crystal manufacturer' },
          { symbol: 'C_{\\text{stray}}', name: 'Stray Pin + PCB Capacitance', unit: 'pF', description: 'Parasitic capacitance across oscillator pins (typically 2–5 pF)' },
          { symbol: 'C_{\\text{ext}}', name: 'External C0G Load Capacitor Value', unit: 'pF', description: 'Equal value for C_L1 and C_L2 from each crystal pin to GND' },
          { symbol: '\\Delta V_{\\max}', name: 'Maximum Allowed Supply Droop', unit: 'V', description: 'Transient voltage dip limit on IC power rail' },
        ],
        engineeringNotes: 'On STM32 microcontrollers, using legacy 22 pF load capacitors with a low-power 8 MHz crystal rated for C_L = 8 pF overloads the Pierce transconductance amplifier and causes startup failure!',
        operatingAssumptions: ['Symmetric Pierce oscillator topology (C_L1 = C_L2).'],
        linkedCalculatorId: 'calc-cap-03-rc-time-constant',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-cap-09-crystal-load-and-555',
        title: 'Sizing Crystal Load Capacitors for an 8 MHz STM32 Crystal and a 1 kHz 555 Astable Timer',
        scenario:
          'Part A: An 8.000 MHz quartz crystal specifies load capacitance C_L = 12.0 pF. The MCU pins and short PCB traces contribute C_stray = 3.0 pF. Calculate the required C0G load capacitors C_L1 = C_L2. Part B: A 555 astable oscillator uses R_A = 4.7 kΩ, R_B = 4.7 kΩ, and C = 100 nF (film/C0G). Calculate its oscillation frequency and duty cycle.',
        givenParameters: [
          { symbol: 'C_L', value: '12.0', unit: 'pF', description: 'Crystal datasheet load capacitance' },
          { symbol: 'C_{\\text{stray}}', value: '3.0', unit: 'pF', description: 'MCU pin + trace stray capacitance' },
          { symbol: 'R_A', value: '4700', unit: 'Ω', description: 'Upper timing resistor (4.7 kΩ)' },
          { symbol: 'R_B', value: '4700', unit: 'Ω', description: 'Lower timing resistor (4.7 kΩ)' },
          { symbol: 'C', value: '100', unit: 'nF', description: 'Timing capacitor (10⁻⁷ F)' },
        ],
        targetQuantity: 'C_L1 = C_L2 (pF) and 555 frequency f (Hz) & duty cycle D (%)',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate external crystal load capacitors C_L1 = C_L2',
            formulaLatex: 'C_{\\text{ext}} = 2(C_L - C_{\\text{stray}})',
            substitutionLatex: 'C_{\\text{ext}} = 2(12.0\\,\\text{pF} - 3.0\\,\\text{pF}) = 18.0\\,\\text{pF}',
            result: 'C_L1 = C_L2 = 18 pF (0402/0603 C0G/NP0 ±2%)',
            explanation: 'Check: Two 18 pF capacitors in series equal 9.0 pF; adding 3.0 pF stray capacitance gives exactly 12.0 pF!',
          },
          {
            stepNumber: 2,
            label: 'Calculate 555 astable oscillation frequency and duty cycle',
            formulaLatex: 'f = \\frac{1.44}{(R_A + 2 R_B) C}, \\qquad D = \\frac{R_A + R_B}{R_A + 2 R_B}',
            substitutionLatex: 'f = \\frac{1.443}{(4700 + 9400)(100 \\times 10^{-9})} = \\frac{1.443}{1.41 \\times 10^{-3}}',
            result: 'f = 1023 Hz (1.02 kHz), Duty Cycle D = 66.7%',
            explanation: 'Standard E24 4.7 kΩ resistors with 100 nF produce a 1.02 kHz square wave.',
          },
        ],
        finalAnswer: 'Crystal C_L1 = C_L2 = 18 pF C0G | 555 Astable f = 1.02 kHz, D = 66.7%',
        engineeringConclusion:
          'Never guess "22 pF" for every crystal—always compute 2(C_L - C_stray) from the crystal datasheet’s exact C_L specification.',
      },
    ],
    diagramIds: ['diag-cap-07-mcu-multi-tier-decoupling', 'diag-cap-09-opamp-integrator-555-timer', 'diag-cap-10-crystal-oscillator-load-caps'],
    calculatorIds: ['calc-cap-03-rc-time-constant', 'calc-cap-07-series-capacitors', 'calc-cap-09-rc-cutoff-frequency'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['C0G/NP0 Dielectric', 'Package ESL (0402 vs 0805)', 'Tolerance'],
    commonMistakes: [
      'Forgetting the 10 nF bypass capacitor on Pin 5 (Control Voltage) of a 555 timer, allowing power-supply noise to modulate the internal 2/3 VCC comparator threshold and cause timing jitter.',
      'Connecting a large 1 µF debounce capacitor directly across a mechanical push-button without a current-limiting resistor, causing high-current capacitive discharge arcs that pit the switch contacts.',
    ],
    benchMeasurementTips: [
      'Never probe a quartz crystal pin directly with a standard 10× passive oscilloscope probe (whose 10–15 pF tip capacitance detunes or quenches the oscillator); instead, probe the buffered MCO (Microcontroller Clock Output) pin or use an active FET probe (< 1 pF).',
    ],
    mentorPromptSuggestions: [
      'How do you modify a standard 555 astable circuit with a steering diode across R_B to achieve a true 50% duty cycle?',
    ],
  },

  // ==========================================================================
  // LESSON 10: PROTECTION, TRANSIENT MANAGEMENT, EMI & RF (PARTS 2E & 2F: ITEMS 59–78)
  // ==========================================================================
  {
    id: 'comp-cap-lesson-10',
    chapterId: 'comp-ch-02-capacitors',
    categoryId: 'comp-cat-02-capacitors',
    lessonNumber: 10,
    title: 'Protection, Transient Snubbers, EMI Filtering & RF/Communication Applications (Applications 59–78)',
    subtitle:
      'RC & RCD snubbers, contact arc suppression, Class X differential-mode & Class Y common-mode EMI filters, RF coupling/bypassing, LC resonant tanks, and L/Pi/T impedance matching',
    estimatedMinutes: 34,
    difficulty: 'Advanced',
    deviceClassificationsCovered: ['linear-fixed-passive', 'voltage-clamping-protection'],
    canonicalSectionNumbers: [6, 8, 9, 10, 12],
    learningObjectives: [
      'Design RC snubbers (for MOSFETs, IGBTs, thyristors, and relay contacts) and Flyback RCD clamp snubbers that absorb inductive leakage energy ½L_lk·I_pk² and limit dV/dt.',
      'Explain the complete topology of an AC Mains EMI Filter combining a Common-Mode Choke, Line-to-Neutral Class X2 capacitors, and Line-to-Earth Class Y2 capacitors.',
      'Analyze RF coupling, UHF bypassing, LC tank resonance f_0 = 1/(2π√(LC)), L-network / Pi-network / T-network 50 Ω antenna impedance matching, and IF/PA decoupling.',
    ],
    prerequisiteLessonIds: ['comp-cap-lesson-03', 'comp-cap-lesson-06'],
    nextLessonId: 'comp-cap-lesson-11',
    tags: [
      'rc snubber',
      'rcd snubber',
      'contact arc suppression',
      'emi filter',
      'common mode filter',
      'differential mode filter',
      'rf impedance matching',
      'lc tank circuit',
    ],
    sections: [
      {
        id: 'cap-l10-s1',
        heading: '1. Protection, RC/RCD Snubbers, Contact Arc Suppression & Mains EMI Filters (Apps 59–68)',
        bodyParagraphs: [
          '(59–63, 67–68) RC Snubbers, RCD Clamp Snubbers, Contact Arc Suppression & Motor/Relay Noise: When a switch or MOSFET opens an inductive circuit carrying current I_L, the parasitic inductance L_stray (or transformer leakage inductance L_lk) generates a violent voltage spike V = L(dI/dt) that arcs across mechanical relay contacts or exceeds the semiconductor’s breakdown voltage V_DS(max). Placing an RC Snubber (series damping resistor R_snub + high-pulse Polypropylene film or C0G capacitor C_snub) across the switch diverts the current into C_snub (limiting dV/dt = I_L / C_snub) while R_snub damps the LC ringing and limits peak discharge current I_discharge = V_bus / R_snub when the switch turns back on! In flyback converters, an RCD Clamp Snubber (Ultrafast diode + parallel R_clamp and C_clamp across the primary winding) catches the leakage spike above V_bus + V_reflected.',
          '(64–66) EMI Filtering — Differential-Mode (Class X) vs. Common-Mode (Class Y): Conducted Electromagnetic Interference (EMI, 150 kHz to 30 MHz) consists of two distinct modes: (1) Differential-Mode (DM) noise flows out on Line and returns on Neutral; it is shunted by Line-to-Neutral Class X1/X2 safety film capacitors (typically 0.1 µF to 1.0 µF) working against the leakage inductance of the common-mode choke. (2) Common-Mode (CM) noise flows in phase on BOTH Line and Neutral simultaneously and returns via capacitive coupling to Earth Ground; it is blocked by the high impedance of the coupled Common-Mode Choke and shunted safely to Chassis Earth by matched Class Y1/Y2 safety capacitors (2.2 nF–4.7 nF).',
        ],
        keyBullets: [
          'Why a Bare Capacitor Across a Relay Contact Is Dangerous: Connecting C_snub across a mechanical switch without series resistor R_snub causes C_snub to dump anunlimited current spike I = V_0 / ESR directly through the closing contacts, welding the relay contacts shut! Always include R_snub (typically 47 Ω to 220 Ω).',
        ],
      },
      {
        id: 'cap-l10-s2',
        heading: '2. Communication & RF Applications: Coupling, Bypassing, LC Tanks & Impedance Matching (Apps 69–78)',
        bodyParagraphs: [
          '(69–78) RF Coupling, Bypassing, LC Resonant Tanks, Impedance Matching, Antenna Tuning, IF Filtering & PA Decoupling: At VHF/UHF/microwave frequencies (30 MHz to 6 GHz), a 100 nF capacitor is already above its self-resonant frequency and acts like an inductor. Therefore, RF circuits use high-Q, ultra-low-ESL C0G/NP0 porcelain/ceramic capacitors (1 pF to 1,000 pF) selected so their SRF sits near or above the operating carrier frequency! In RF Power Amplifiers (PAs), a staggered bank of 10 pF (1 GHz), 100 pF (300 MHz), 10 nF (10 MHz), and 10 µF (audio/envelope) decouples the collector/drain bias choke without low-frequency bias oscillation. L-networks, Pi-networks, and T-networks use reactive C and L elements to transform a complex antenna or transistor impedance (e.g., 5 Ω) to a standard 50 Ω transmission line with near-zero resistive power loss.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-cap-13-snubber-rfmatch',
        title: 'RC Snubber Damping & Power Dissipation and LC Tank Resonant Frequency',
        latex: 'C_{\\text{snub}} \\approx 3 C_{\\text{oss}}, \\quad R_{\\text{snub}} \\approx \\sqrt{\\frac{L_{\\text{stray}}}{C_{\\text{oss}}}}, \\quad P_{R_{\\text{snub}}} = f_{\\text{sw}} C_{\\text{snub}} V_{\\text{bus}}^2, \\quad f_0 = \\frac{1}{2\\pi\\sqrt{L C}}',
        plainText: 'C_snub ~= 3 * C_oss; R_snub ~= sqrt(L_stray / C_oss); P_Rsnub = f_sw * C_snub * V_bus^2; f_0 = 1 / (2 * pi * sqrt(L * C))',
        variables: [
          { symbol: 'C_{\\text{snub}}', name: 'Snubber Capacitance', unit: 'F', description: 'Typically chosen 2× to 4× the parasitic switch capacitance C_oss' },
          { symbol: 'R_{\\text{snub}}', name: 'Snubber Damping Resistance', unit: 'Ω', description: 'Matches characteristic impedance √(L_stray / C_oss) of ringing loop' },
          { symbol: 'P_{R_{\\text{snub}}}', name: 'Snubber Resistor Power Loss', unit: 'W', description: 'Power dissipated charging and discharging C_snub every switching cycle' },
        ],
        engineeringNotes: 'Notice that each switching cycle (charge + discharge of C_snub to V_bus) dissipates ½CV² during charge and ½CV² during discharge, totaling C_snub · V_bus² Joules per cycle in R_snub!',
        operatingAssumptions: ['Complete charge and discharge of C_snub each switching period 1/f_sw.'],
        linkedCalculatorId: 'calc-cap-13-rlc-resonance-srf',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-cap-10-mosfet-rc-snubber',
        title: 'Designing an RC Switching Snubber for a 24 V Buck Converter Switch Node Ringing at 25 MHz',
        scenario:
          'A 24.0 V synchronous buck converter switching at f_sw = 200 kHz exhibits 25.0 MHz parasitic drain-source ringing caused by PCB loop inductance L_stray = 15.0 nH and MOSFET output capacitance C_oss = 2.70 nF. Design an RC snubber (R_snub and C_snub) to critically damp the ringing and calculate the continuous power dissipated in R_snub.',
        givenParameters: [
          { symbol: 'V_{\\text{bus}}', value: '24.0', unit: 'V', description: 'Input bus voltage' },
          { symbol: 'f_{\\text{sw}}', value: '200', unit: 'kHz', description: 'PWM switching frequency' },
          { symbol: 'L_{\\text{stray}}', value: '15.0', unit: 'nH', description: 'Parasitic switching loop inductance' },
          { symbol: 'C_{\\text{oss}}', value: '2.70', unit: 'nF', description: 'MOSFET parasitic capacitance' },
        ],
        targetQuantity: 'Damping resistor R_snub, snubber capacitor C_snub, and power P_Rsnub',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate characteristic impedance Z_0 of the ringing tank to size R_snub',
            formulaLatex: 'R_{\\text{snub}} = Z_0 = \\sqrt{\\frac{L_{\\text{stray}}}{C_{\\text{oss}}}}',
            substitutionLatex: 'R_{\\text{snub}} = \\sqrt{\\frac{15.0 \\times 10^{-9}\\,\\text{H}}{2.70 \\times 10^{-9}\\,\\text{F}}} = \\sqrt{5.556}',
            result: '2.36 Ω → Select standard 2.2 Ω or 2.4 Ω non-inductive SMD resistor',
            explanation: 'Matching R_snub to Z_0 absorbs energy from the 25 MHz oscillation.',
          },
          {
            stepNumber: 2,
            label: 'Select C_snub (guidance ≈ 2 × C_oss to 3 × C_oss; this example uses 4.7 nF = 1.74 × C_oss — see explanation) and compute snubber resistor power',
            formulaLatex: 'C_{\\text{snub}} = 4.7\\,\\text{nF (C0G)}, \\qquad P_{R_{\\text{snub}}} = f_{\\text{sw}} C_{\\text{snub}} V_{\\text{bus}}^2',
            substitutionLatex: 'P_{R_{\\text{snub}}} = (200 \\times 10^3\\,\\text{Hz})(4.7 \\times 10^{-9}\\,\\text{F})(24.0\\,\\text{V})^2',
            result: '0.541 W → Use a 1 W (e.g. 2512 or two parallel 1206) resistor',
            explanation: 'Honest bookkeeping: the chosen 4.7 nF is 4.7 / 2.70 = 1.74 × C_oss — just below the usual 2× to 3× guidance band. It still raises the total switch-node capacitance to 2.70 + 4.7 = 7.4 nF and keeps dissipation at 0.541 W, so it is a workable, slightly under-damped choice; a design needing maximum damping should stay inside the 2× to 3× band (5.4 nF to 8.1 nF here) and re-check the higher dissipation. C_snub must be a C0G/NP0 ceramic or PP film capacitor so it does not overheat at 200 kHz.',
          },
        ],
        finalAnswer: 'R_snub = 2.2 Ω (1 W rated) | C_snub = 4.7 nF 50V C0G | P_Rsnub = 0.541 W',
        engineeringConclusion:
          'Making C_snub unnecessarily large wastes excessive power P = f_sw · C_snub · V²; 2× to 3× C_oss is the usual engineering sweet spot — note this example’s 4.7 nF (1.74 × C_oss) sits just below that band, trading a little damping for lower dissipation, as Step 2 explains.',
      },
    ],
    diagramIds: ['diag-cap-11-safety-xy-emi-rc-snubber', 'diag-cap-03-parasitic-esr-esl-impedance'],
    calculatorIds: ['calc-cap-13-rlc-resonance-srf', 'calc-cap-02-stored-energy'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Pulse dV/dt Rating', 'C0G High-Q Dielectric', 'Safety Class X1/X2 & Y1/Y2'],
    commonMistakes: [
      'Using an X7R capacitor in a high-frequency high-voltage RCD or RC snubber—its high dissipation factor causes severe dielectric self-heating and thermal cracking.',
    ],
    benchMeasurementTips: [
      'To measure parasitic switch-node ringing inductance L_stray and capacitance C_oss experimentally, solder a known C0G capacitor C_test across the switch until the ringing frequency drops by a factor of 2; then C_oss = C_test / 3!',
    ],
    mentorPromptSuggestions: [
      'Walk me through the "halve the ringing frequency" empirical bench method for finding parasitic switching inductance and capacitance when designing an RC snubber.',
    ],
  },

  // ==========================================================================
  // LESSON 11: SENSORS, MEASUREMENT, SUPERCAPACITORS & SPECIALISED ENERGY (PARTS 2G & 2H: ITEMS 79–100)
  // ==========================================================================
  {
    id: 'comp-cap-lesson-11',
    chapterId: 'comp-ch-02-capacitors',
    categoryId: 'comp-cat-02-capacitors',
    lessonNumber: 11,
    title: 'Sensors, Measurement, Supercapacitors & Specialised Energy Applications (Applications 79–100)',
    subtitle:
      'Capacitive touch/proximity/humidity/displacement sensing, ADC sample-and-hold, supercapacitor backup, energy harvesting, camera flash, motor start/run, voltage multipliers & charge pumps',
    estimatedMinutes: 34,
    difficulty: 'Advanced',
    deviceClassificationsCovered: ['linear-fixed-passive', 'variable-passive', 'nonlinear-dependent-passive'],
    canonicalSectionNumbers: [6, 8, 9, 11, 12],
    learningObjectives: [
      'Explain how capacitive touch, proximity, relative humidity (polymer dielectric ε_r shift), and micro-displacement (MEMS accelerometer/pressure Δd) sensors convert physical phenomena into ΔC.',
      'Analyze ADC sample-and-hold (S/H) droop rate, charge injection, and dual-slope integrating voltmeter operation.',
      'Design supercapacitor backup power / RTC memory holdup, solar/piezo energy-harvesting buffers, and xenon flash / pulse-discharge banks.',
      'Contrast single-phase AC induction Motor-Start (high-C electrolytic, intermittent duty) vs. Motor-Run (self-healing polypropylene oil/dry film, continuous AC duty) capacitors, and analyze Cockcroft-Walton voltage multipliers.',
    ],
    prerequisiteLessonIds: ['comp-cap-lesson-02', 'comp-cap-lesson-05'],
    nextLessonId: 'comp-cap-lesson-12',
    tags: [
      'capacitive touch sensor',
      'humidity sensor',
      'sample and hold',
      'supercapacitor backup',
      'energy harvesting',
      'motor start capacitor',
      'motor run capacitor',
      'voltage multiplier',
    ],
    sections: [
      {
        id: 'cap-l11-s1',
        heading: '1. Capacitive Sensors & Precision Measurement Circuits (Apps 79–88)',
        bodyParagraphs: [
          '(79–83, 87) Capacitive Touch, Proximity, Humidity & Displacement Sensing: Because C = ε₀ε_rA/d, any physical variable that alters dielectric permittivity ε_r, overlap area A, or plate separation d creates a capacitive transducer! In a PCB Capacitive Touch / Proximity button, a copper pad has a baseline capacitance to ground C_0 ≈ 10 pF; when a human finger approaches, the conductive tissue adds a parallel finger capacitance ΔC_finger ≈ 1 pF–5 pF, detected via charge-transfer (QTouch) or RC relaxation frequency shift. In Capacitive Relative Humidity Sensors, a hygroscopic polymer film absorbs water molecules (ε_r of water ≈ 80 vs. dry polymer ≈ 3), linearly increasing capacitance from 150 pF to 210 pF over 0%–100% RH. In MEMS accelerometers, microphones, and pressure sensors, a microscopic silicon diaphragm moves by Δd (nanometers to micrometers), sensed by a differential capacitance bridge.',
          '(84–86, 88) ADC Sample-and-Hold (S/H), Integrating ADCs, Precision Timing & Capacitance Meters: A Sample-and-Hold circuit closes an analog switch to charge a hold capacitor C_H (C0G/Polypropylene) to the input voltage and then opens the switch during ADC conversion. During the hold interval, op-amp bias and switch leakage current I_leak cause voltage droop dV/dt = I_leak / C_H, while dielectric absorption causes soakage error. Dual-slope integrating multimeters integrate the unknown input voltage V_in onto a polypropylene capacitor for a fixed number of mains cycles (rejecting 50/60 Hz hum) and then measure the exact clock ticks required to discharge C back to 0 V using a precision reference current.',
        ],
      },
      {
        id: 'cap-l11-s2',
        heading: '2. Supercapacitors, Pulse Energy, Motor Start/Run & Capacitive Power Conversion (Apps 89–100)',
        bodyParagraphs: [
          '(89–94, 100) Supercapacitor Energy Storage, Backup Power, Memory Backup, Energy Harvesting & Camera Flash / Pulse Banks: Supercapacitors (EDLCs, 0.1 F to 3,000 F at 2.7 V) typically provide > 500,000 charge/discharge cycles (a generic class figure — exact endurance is part-specific, so check the chosen part’s datasheet) for RTC memory backup, smart-meter ”last-gasp” cellular transmission during power outages, and solar/vibrational energy harvesting buffers. Because an uncharged supercapacitor looks like a dead short (ESR < 50 mΩ), it MUST be charged through a current-limiting resistor or constant-current buck/boost charger! For camera xenon flash tubes and pulse lasers, photoflash electrolytic or metallised film banks (300 V–400 V, 100 µF–1,000 µF) dump 10 J–100 J in < 1 ms.',
          '(95) Motor-Start vs. Motor-Run Capacitors: Single-phase AC induction motors cannot self-start without a phase-shifted auxiliary winding current. A Motor-Start Capacitor (typically 100 µF–600 µF non-polarised AC electrolytic in a black phenolic case) provides a large 90° phase shift for high starting torque but is rated ONLY for intermittent duty (< 3 seconds per start) and is disconnected by a centrifugal switch once the motor reaches 75% speed. A Motor-Run Capacitor (typically 5 µF–60 µF self-healing metallised polypropylene film rated 370 V AC or 440 V AC) remains in the auxiliary winding circuit continuously to optimize running power factor and efficiency.',
          '(96–99) Capacitive Power Conversion, Voltage Multipliers, Charge Pumps & Switched-Capacitor Converters: A Villard / Greinacher / Cockcroft-Walton cascade of diodes and capacitors steps AC up to several kilovolts DC for air ionizers, photomultipliers, and X-ray supplies without a high-voltage transformer. Switched-capacitor 2:1 divide-by-two battery chargers achieve > 97% efficiency in smartphone fast charging.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-cap-14-sh-droop-supercap',
        title: 'Sample-and-Hold Droop Rate, Supercapacitor Runtime & Cockcroft-Walton Voltage Drop',
        latex: '\\left.\\frac{dV_H}{dt}\\right|_{\\text{droop}} = \\frac{I_{\\text{leak}}}{C_H}, \\qquad t_{\\text{backup}} = \\frac{C_{\\text{supercap}} (V_{\\text{init}} - I_{\\text{load}}\\text{ESR} - V_{\\min})}{I_{\\text{load}}}',
        plainText: 'dV_H/dt = I_leak / C_H; t_backup = C_supercap * (V_init - I_load * ESR - V_min) / I_load',
        variables: [
          { symbol: 'dV_H/dt', name: 'Sample-and-Hold Voltage Droop Rate', unit: 'V/s', description: 'Rate of hold-voltage decay during ADC conversion' },
          { symbol: 'C_H', name: 'Hold Capacitance', unit: 'F', description: 'Sample-and-hold storage capacitor' },
          { symbol: 't_{\\text{backup}}', name: 'Constant-Current Backup Runtime', unit: 's', description: 'Duration a supercapacitor supports constant current I_load' },
          { symbol: 'V_{\\text{init}}', name: 'Initial Charged Supercapacitor Voltage', unit: 'V', description: 'Starting voltage (e.g. 2.7 V or 5.0 V dual-cell)' },
        ],
        engineeringNotes: 'Notice the initial resistive voltage drop I_load · ESR when a supercapacitor switches from charging to supplying a high-current GSM/Wi-Fi transmit burst!',
        operatingAssumptions: ['Constant-current load I_load during backup discharge.'],
        linkedCalculatorId: 'calc-cap-12-holdup-time-estimator',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-cap-11-supercap-rtc-and-gsm-burst',
        title: 'Sizing a Supercapacitor for RTC Backup and Auditing ESR Voltage Drop During a Cellular Burst',
        scenario:
          'A 1.5 F, 5.5 V dual-cell supercapacitor module (internal ESR = 0.25 Ω) is charged to V_init = 5.00 V and backs up a telemetry board down to V_min = 3.00 V. Case 1: The board is in deep sleep drawing a constant I_rtc = 10.0 µA. Calculate the backup duration in days. Case 2: During a 2.0-second "last-gasp" cellular modem transmission drawing I_burst = 1.20 A, calculate the immediate ESR voltage drop and the voltage after the 2.0 s burst.',
        givenParameters: [
          { symbol: 'C', value: '1.5', unit: 'F', description: 'Supercapacitor module capacitance' },
          { symbol: '\\text{ESR}', value: '0.25', unit: 'Ω', description: 'Module internal ESR' },
          { symbol: 'V_{\\text{init}}', value: '5.00', unit: 'V', description: 'Initial voltage' },
          { symbol: 'V_{\\min}', value: '3.00', unit: 'V', description: 'Minimum regulator input voltage' },
          { symbol: 'I_{\\text{rtc}}', value: '10.0', unit: 'µA', description: 'RTC sleep current (including self-discharge)' },
          { symbol: 'I_{\\text{burst}}', value: '1.20', unit: 'A', description: 'Modem transmit current for Δt = 2.0 s' },
        ],
        targetQuantity: 'RTC backup time (days) and terminal voltage at end of 2.0 s cellular burst',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate RTC deep-sleep backup duration at 10.0 µA',
            formulaLatex: 't_{\\text{sleep}} = \\frac{C (V_{\\text{init}} - V_{\\min})}{I_{\\text{rtc}}}',
            substitutionLatex: 't_{\\text{sleep}} = \\frac{1.5\\,\\text{F} \\times (5.00 - 3.00)\\,\\text{V}}{10.0 \\times 10^{-6}\\,\\text{A}} = 300,000\\,\\text{s}',
            result: '300,000 seconds = 83.3 hours (3.47 days)',
            explanation: 'At 10 µA, the 1.5 F supercapacitor holds the RTC alive for 3.47 days.',
          },
          {
            stepNumber: 2,
            label: 'Calculate immediate ESR step drop and 2.0 s capacitive droop during 1.20 A burst',
            formulaLatex: 'V_{\\text{end}} = V_{\\text{init}} - I_{\\text{burst}}\\cdot\\text{ESR} - \\frac{I_{\\text{burst}} \\cdot \\Delta t}{C}',
            substitutionLatex: 'V_{\\text{end}} = 5.00 - (1.20 \\times 0.25) - \\frac{1.20 \\times 2.0}{1.5} = 5.00 - 0.30 - 1.60',
            result: 'V_end = 3.10 V (> 3.00 V minimum threshold)',
            explanation: 'ESR drops 0.30 V immediately and capacitive discharge drops 1.60 V over 2 s, leaving 3.10 V—successfully completing the transmission!',
          },
        ],
        finalAnswer: 'RTC Sleep Backup = 3.47 days | End-of-Burst Voltage = 3.10 V (0.30 V ESR drop + 1.60 V ΔQ/C drop)',
        engineeringConclusion:
          'Coin-cell style high-ESR supercapacitors (ESR = 30 Ω) cannot support a 1.2 A burst (1.2 A × 30 Ω = 36 V drop!); always select low-ESR wound cylindrical EDLCs for pulse loads.',
      },
      {
        id: 'wc-cap-11-cockcroft-walton',
        title: 'Calculating Cockcroft–Walton Output Voltage and Load Drop for a 2-Stage Multiplier',
        scenario:
          'A 2-stage Cockcroft–Walton cascade (N = 2) is driven from a transformer secondary with V_pk = 12.0 V at f = 50 Hz. Every stage capacitor is C = 10 µF and the load draws I_load = 1.0 mA. Calculate the ideal no-load output and the loaded output using the app-cap-14 drop expression (including the −N/6 term).',
        givenParameters: [
          { symbol: 'N', value: '2', unit: 'stages', description: 'Number of CW stages' },
          { symbol: 'V_{\\text{pk}}', value: '12.0', unit: 'V', description: 'Peak AC drive voltage' },
          { symbol: 'C', value: '10', unit: 'µF', description: 'Capacitance of each stage capacitor' },
          { symbol: 'f', value: '50', unit: 'Hz', description: 'Drive frequency' },
          { symbol: 'I_{\\text{load}}', value: '1.0', unit: 'mA', description: 'DC load current' },
        ],
        targetQuantity: 'Ideal output 2N·V_pk, load drop, and loaded output voltage',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate the ideal no-load output',
            formulaLatex: 'V_{\\text{out,ideal}} = 2 N V_{\\text{pk}}',
            substitutionLatex: 'V_{\\text{out,ideal}} = 2 \\times 2 \\times 12.0\\,\\text{V}',
            result: '48.0 V (no load)',
            explanation: 'Each stage adds 2·V_pk in the ideal, unloaded cascade.',
          },
          {
            stepNumber: 2,
            label: 'Calculate the load drop and the loaded output',
            formulaLatex: '\\Delta V = \\frac{I_{\\text{load}}}{f C}\\left(\\frac{2}{3}N^3 + \\frac{1}{2}N^2 - \\frac{N}{6}\\right)',
            substitutionLatex: '\\Delta V = \\frac{0.001\\,\\text{A}}{50 \\times 10 \\times 10^{-6}} \\left(\\frac{16}{3} + 2 - \\frac{1}{3}\\right) = 2.0 \\times 7.0',
            result: 'ΔV = 14.0 V, so V_out ≈ 48.0 − 14.0 = 34.0 V at 1.0 mA',
            explanation: 'The bracket evaluates to exactly 7.0 for N = 2 (5.333 + 2 − 0.333), and I/(fC) = 2.0 V, giving a 14.0 V drop — the drop grows roughly as N³, which is why high-stage-count multipliers sag heavily under load.',
          },
        ],
        finalAnswer: 'V_out(ideal) = 48.0 V | ΔV = 14.0 V at 1.0 mA | V_out(loaded) ≈ 34.0 V',
        engineeringConclusion:
          'A Cockcroft–Walton multiplier’s headline 2N·V_pk is a no-load figure: always subtract the (I/fC)(⅔N³ + ½N² − N/6) drop at the real load current, and raise f or C when the sag is unacceptable.',
      },
    ],
    diagramIds: ['diag-cap-12-supercap-backup-charge-pump'],
    calculatorIds: ['calc-cap-01-capacitance-charge-voltage', 'calc-cap-02-stored-energy', 'calc-cap-12-holdup-time-estimator'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Supercapacitor ESR at 1 kHz & DC', 'Self-Discharge / Leakage Current', 'Motor-Run VAC Rating (370 VAC / 440 VAC)'],
    commonMistakes: [
      'Installing an intermittent-duty electrolytic Motor-Start capacitor in place of a continuous-duty polypropylene Motor-Run capacitor—it will overheat and explode within minutes of continuous 60 Hz operation!',
    ],
    benchMeasurementTips: [
      'Supercapacitors exhibit large dielectric absorption and macro-pore diffusion constants; measure their DC capacitance using the constant-current discharge slope Δt between 0.8·V_R and 0.4·V_R (IEC 62391-1 method) rather than a 1 kHz AC handheld LCR meter.',
    ],
    mentorPromptSuggestions: [
      'Why does a 1 kHz LCR meter read near-zero capacitance on a 10 F supercapacitor, and how does the IEC 62391 constant-current DC discharge method measure true Farads?',
    ],
  },

  // ==========================================================================
  // LESSON 12: PRACTICAL CAPACITOR SELECTION METHODOLOGY (PART 7)
  // ==========================================================================
  {
    id: 'comp-cap-lesson-12',
    chapterId: 'comp-ch-02-capacitors',
    categoryId: 'comp-cat-02-capacitors',
    lessonNumber: 12,
    title: 'Practical Capacitor Selection Methodology Across 12 Engineering Domains (Part 7)',
    subtitle:
      'Why nominal capacitance alone is never sufficient: systematic selection matrix for Linear PSUs, SMPS, Buck/Boost/Flyback, MCUs, ADCs, Audio, RF, Motors, HV & Precision circuits',
    estimatedMinutes: 30,
    difficulty: 'Professional',
    deviceClassificationsCovered: ['linear-fixed-passive', 'nonlinear-dependent-passive', 'voltage-clamping-protection'],
    canonicalSectionNumbers: [7, 9, 10, 11, 12],
    learningObjectives: [
      'Apply the 10-Point Engineering Selection Checklist (Voltage Margin, Ripple Current, ESR, Temperature, Lifetime, Frequency/SRF, Package/ESL, Polarity, Safety Certification, and Operating Environment).',
      'Select the optimal capacitor technology and ratings for all 12 target circuit domains: Linear Power Supplies, SMPS, Buck, Boost, Flyback, Microcontrollers, ADCs, Audio Amplifiers, RF Circuits, Motor Circuits, High-Voltage, and Precision Measurement.',
      'Prevent the most expensive field failures caused by specifying only "10 µF, 16 V" on a Bill of Materials (BOM) without dielectric class, package size, ESR bounds, or voltage derating.',
    ],
    prerequisiteLessonIds: ['comp-cap-lesson-02', 'comp-cap-lesson-04', 'comp-cap-lesson-07'],
    nextLessonId: 'comp-cap-lesson-13',
    tags: [
      'capacitor selection',
      'bom specification',
      'voltage derating',
      'esr selection',
      'smps capacitor selection',
      'adc capacitor selection',
      'rf capacitor selection',
    ],
    sections: [
      {
        id: 'cap-l12-s1',
        heading: '1. Why Nominal Capacitance Alone Is Insufficient: The 10-Parameter BOM Specification Rule',
        bodyParagraphs: [
          'Writing simply "10 µF" or "100 nF" on an engineering schematic or Bill of Materials (BOM) is a recipe for production failures. Two 10 µF capacitors can differ by 1,000× in ESR (3 mΩ X7R MLCC vs. 3 Ω general electrolytic), 5× in effective capacitance under 12 V DC bias (1210 X7R vs. 0402 Y5V), and 50× in Self-Resonant Frequency. Every professional capacitor selection must verify 10 parameters:',
          '(1) Voltage Margin & Derating: Peak voltage (DC + ½ V_ripple + transient overshoot) must stay ≤ 75%–80% V_R for wet electrolytics/polymer, ≤ 50% V_R for solid MnO₂ tantalum, and within the verified DC-bias curve for Class 2 MLCCs. (2) Ripple-Current Rating: Verify I_rms at the actual switching/line frequency and ambient temperature. (3) ESR Tunnel: Low enough to limit ΔV_ESR = I_pk·ESR and I_rms²·ESR heating, yet within stability bounds for legacy LDOs or damping networks. (4) Operating Temperature Range & Tempco: -55°C to +125°C (C0G/X7R) vs. -40°C to +85°C (X5R). (5) Lifetime / Endurance: Calculate Arrhenius service life at worst-case internal enclosure temperature. (6) Frequency & SRF: Operate below f_SRF for decoupling, or right at f_SRF for narrowband RF bypassing. (7) Package & Mechanical Mounting: Use soft-termination MLCCs or board-edge keep-outs near PCB depaneling/screw points to prevent flex cracking. (8) Polarity: Never expose polarised electrolytics/tantalums to > 1.0 V reverse bias. (9) Safety Certification: Mandatory IEC 60384-14 Class X1/X2 and Y1/Y2 for mains. (10) Dielectric Absorption & Piezoelectricity: Mandatory C0G or Polypropylene for high-precision analog/audio paths.',
        ],
      },
      {
        id: 'cap-l12-s2',
        heading: '2. Domain-by-Domain Capacitor Selection Reference Guide (All 12 Domains)',
        bodyParagraphs: [
          '1. Linear Power Supplies (50/60 Hz): Use 85°C/105°C Wet Aluminium Electrolytics (1,000 µF–10,000 µF, V_R ≥ 1.5 × V_peak) for bridge smoothing, paired with 100 nF film/ceramic across rectifier diodes and 10 µF electrolytic/tantalum at LDO outputs.',
          '2. Switch-Mode Power Supplies (SMPS Primary): Use 400 V–450 V 105°C Low-ESR Aluminium Electrolytics sized for 20 ms hold-up and 100 Hz + 100 kHz ripple, plus UL/VDE certified X2 (0.22 µF–0.47 µF 275 VAC) and Y1/Y2 (2.2 nF 250 VAC) EMI capacitors.',
          '3. Buck Converters: Input C_in requires low-ESL X7R MLCCs (e.g., 2 × 10 µF 1206/1210 rated ≥ 2× V_in) right at the switch loop plus a damping bulk electrolytic/polymer; Output C_out uses X7R MLCCs or Low-ESR Conductive Polymer sized for ΔV_out and load-step transient response.',
          '4–5. Boost & Flyback Converters: Because output current is discontinuous pulsed current with high peak-to-average ratio, Output C_out MUST use ultra-low-ESR Conductive Polymer Aluminium or multi-MLCC banks rated for high RMS ripple current.',
          '6–7. Microcontrollers & ADC Circuits: MCU VDD pins use 100 nF 0402/0603 X7R + 4.7 µF bulk X7R; crystal pins use 12–22 pF C0G/NP0 (±2%); SAR ADC inputs use C0G/NP0 charge-bucket capacitors (470 pF–2.2 nF) and 1 µF–10 µF low-ESR X7R on VREF+.',
          '8–12. Audio, RF, Motors, High-Voltage & Precision Measurement: Audio signal coupling/crossovers use Metallised Polypropylene (PP) film or C0G; RF matching/tanks use High-Q C0G/NP0 porcelain or Silver Mica; Single-phase motors use UL-listed 370/440 VAC self-healing PP Motor-Run capacitors; High-Voltage stacks use series PP film orHV ceramic discs with parallel balancing resistors; Precision integrators/sample-and-holds use Polypropylene or C0G (DA < 0.02%).',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-cap-15-selection-criteria',
        title: 'Buck Load-Step Output Capacitance & Minimum Voltage Rating Margin',
        latex: 'C_{\\text{out,min}} \\ge \\frac{L \\cdot (\\Delta I_{\\text{step}})^2}{2 \\cdot \\Delta V_{\\text{undershoot}} \\cdot (V_{\\text{in}} - V_{\\text{out}})}, \\qquad V_{\\text{rated}} \\ge k_{\\text{derate}} \\cdot \\left(V_{\\text{DC,max}} + \\frac{1}{2}\\Delta V_{\\text{ripple}} + V_{\\text{surge}}\\right)',
        plainText: 'C_out_min >= (L * dI_step^2) / (2 * dV_undershoot * (V_in - V_out)); V_rated >= k_derate * V_peak',
        variables: [
          { symbol: '\\Delta I_{\\text{step}}', name: 'Transient Load Current Step', unit: 'A', description: 'Sudden increase in load current (e.g. CPU wake-up)' },
          { symbol: '\\Delta V_{\\text{undershoot}}', name: 'Max Allowed Voltage Droop', unit: 'V', description: 'Transient voltage tolerance before reset/fault' },
          { symbol: 'k_{\\text{derate}}', name: 'Safety Derating Multiplier', unit: 'dimensionless', description: '1.25–1.5 for electrolytics/film; 2.0 for MnO₂ tantalum & Class 2 MLCCs' },
        ],
        engineeringNotes: 'In high-current low-voltage CPU/FPGA rails (e.g. 1.0 V @ 30 A), C_out is dictated by load-step transient energy ½L(ΔI)² rather than steady-state switching ripple!',
        operatingAssumptions: ['Inductor current slews at (V_in - V_out)/L during sudden load step.'],
        linkedCalculatorId: 'calc-cap-10-ripple-voltage-estimator',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-cap-12-buck-transient-cout',
        title: 'Sizing Output Capacitance for a 12 V → 3.3 V Buck Converter Facing a 4.0 A Load Step',
        scenario:
          'A 12.0 V to 3.30 V buck converter uses a L = 4.7 µH inductor and powers an FPGA whose current jumps by ΔI_step = 4.0 A in 50 ns. The 3.3 V rail must not droop by more than ΔV_undershoot = 100 mV (0.10 V). Calculate the minimum effective output capacitance C_out,min required to absorb the inductor energy deficit, and specify the nominal 16V X7R MLCC capacitance needed if DC-bias derating at 3.3 V is 20% (an illustrative assumption for this exercise — no specific part is named, and a real design must use the chosen part’s manufacturer DC-bias curve).',
        givenParameters: [
          { symbol: 'L', value: '4.7', unit: 'µH', description: 'Buck power inductor (4.7 × 10⁻⁶ H)' },
          { symbol: '\\Delta I_{\\text{step}}', value: '4.0', unit: 'A', description: 'Transient load current step' },
          { symbol: '\\Delta V_{\\text{undershoot}}', value: '0.10', unit: 'V', description: 'Maximum allowed voltage dip (100 mV)' },
          { symbol: 'V_{\\text{in}} - V_{\\text{out}}', value: '8.7', unit: 'V', description: '12.0 V - 3.3 V' },
        ],
        targetQuantity: 'Minimum effective capacitance C_out,eff and nominal X7R capacitance C_nom',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate minimum effective output capacitance C_out,eff',
            formulaLatex: 'C_{\\text{out,eff}} = \\frac{(4.7 \\times 10^{-6}\\,\\text{H})(4.0\\,\\text{A})^2}{2 (0.10\\,\\text{V})(8.7\\,\\text{V})}',
            substitutionLatex: 'C_{\\text{out,eff}} = \\frac{7.52 \\times 10^{-5}}{1.74} = 43.22 \\times 10^{-6}\\,\\text{F}',
            result: '43.2 µF effective capacitance',
            explanation: 'At least 43.2 µF of true capacitance at 3.3 V bias is required.',
          },
          {
            stepNumber: 2,
            label: 'Account for the assumed illustrative 20% MLCC DC-bias derating and -10% tolerance',
            formulaLatex: 'C_{\\text{nom}} = \\frac{C_{\\text{out,eff}}}{0.80 \\times 0.90}',
            substitutionLatex: 'C_{\\text{nom}} = \\frac{43.22\\,\\mu\\text{F}}{0.72} = 60.0\\,\\mu\\text{F}',
            result: '60.0 µF → Use three parallel 22 µF 16V 1206 X7R capacitors (66 µF nominal)',
            explanation: 'Three parallel 22 µF 1206 X7R capacitors provide ≥ 47.5 µF worst-case effective capacitance and < 2 mΩ net ESR.',
          },
        ],
        finalAnswer: 'C_out,eff = 43.2 µF | Select 3 × 22 µF 16V 1206 X7R MLCCs in parallel (66 µF nominal)',
        engineeringConclusion:
          'Always factor in both manufacturing tolerance (-10%) and DC-bias derating (here an illustrative -20%; use the selected part’s own DC-bias curve in a real BOM) when translating required effective capacitance into a BOM part selection.',
      },
    ],
    diagramIds: ['diag-cap-06-buck-cin-cout-current-paths', 'diag-cap-07-mcu-multi-tier-decoupling'],
    calculatorIds: ['calc-cap-08-parallel-capacitors', 'calc-cap-10-ripple-voltage-estimator'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['DC Bias Curve', 'ESR vs Frequency', 'Endurance Hours', 'Safety Approvals'],
    commonMistakes: [
      'Placing brittle 1210 or 1812 MLCCs parallel to the board edge right next to a V-score depaneling line or mounting screw hole without flex-relief slots or soft terminations.',
    ],
    benchMeasurementTips: [
      'Perform a dynamic load-step test on every power rail using an electronic load toggling between 10% and 90% load at 1 A/µs while observing V_out ringing — a single clean damped recovery confirms adequate C_out phase margin.',
    ],
    mentorPromptSuggestions: [
      'How can looking at the ringing after a load-step transient on an oscilloscope tell you whether a buck converter’s output capacitor bank has enough phase margin?',
    ],
  },

  // ==========================================================================
  // LESSON 13: 20 PRACTICAL CIRCUIT EXAMPLES — PART 1 (CIRCUITS 1–10, PART 8)
  // ==========================================================================
  {
    id: 'comp-cap-lesson-13',
    chapterId: 'comp-ch-02-capacitors',
    categoryId: 'comp-cat-02-capacitors',
    lessonNumber: 13,
    title: '20 Practical Capacitor Circuit Design Examples — Part 1: Power & Analogue (Circuits 1–10)',
    subtitle:
      'Complete schematics, component values, design assumptions, calculations, operating principles, expected measurements, troubleshooting, and selection limitations for Circuits 1–10',
    estimatedMinutes: 38,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['linear-fixed-passive'],
    canonicalSectionNumbers: [8, 9, 12, 13, 14, 17],
    learningObjectives: [
      'Analyze and design Practical Circuits 1–5: Half-wave rectifier filter, Full-wave bridge rectifier filter, Linear power-supply multi-stage filter, Buck converter C_in/C_out stage, and Boost converter output stage.',
      'Analyze and design Practical Circuits 6–10: SMPS primary DC-link stage, Microcontroller multi-tier decoupling network, Passive RC low-pass filter, Passive RC high-pass filter, and AC coupling between amplifier stages.',
      'Verify expected bench oscilloscope and DMM measurements and troubleshoot component faults across all 10 circuits.',
    ],
    prerequisiteLessonIds: ['comp-cap-lesson-07', 'comp-cap-lesson-08', 'comp-cap-lesson-12'],
    nextLessonId: 'comp-cap-lesson-14',
    tags: [
      'rectifier filter circuit',
      'linear power supply circuit',
      'buck capacitor circuit',
      'boost capacitor circuit',
      'smps dc link circuit',
      'mcu decoupling circuit',
      'rc filter circuit',
      'ac coupling circuit',
    ],
    sections: [
      {
        id: 'cap-l13-s1',
        heading: '1. Circuits 1–5: Half-Wave, Full-Wave Bridge, Linear PSU, Buck & Boost Converter Stages',
        bodyParagraphs: [
          'Circuit 1 — Half-Wave Rectifier Filter: Schematic: 12 Vrms 50 Hz AC secondary → 1N4007 Diode → Reservoir C₁ = 1,000 µF 35V Electrolytic || R_load = 150 Ω (I_load ≈ 100 mA). Assumptions: V_peak = 12√2 - 0.7 = 16.27 V, f_ripple = 50 Hz. Calculation: ΔV_ripple ≈ I_load/(f·C₁) = 0.10 A / (50 Hz × 1000 µF) = 2.00 Vpp; V_DC,avg ≈ 16.27 - 1.00 = 15.27 V. Expected Measurement: 15.3 V DC on DMM; 2.0 Vpp 50 Hz sawtooth on AC-coupled oscilloscope. Troubleshooting: If ripple jumps to 16 Vpp, C₁ has failed open; if diode blows at turn-on, C₁ is shorted or inrush is excessive. Selection Limitation: Half-wave ripple is double that of full-wave and transformer core experiences DC saturation.',
          'Circuit 2 — Full-Wave Bridge Rectifier Filter: Schematic: 12 Vrms 50 Hz AC → 4× 1N4007 Bridge → C₁ = 2,200 µF 35V Electrolytic (ESR = 80 mΩ) || I_load = 0.50 A. Assumptions: V_peak = 16.97 - 2(0.7) = 15.57 V, f_ripple = 100 Hz. Calculation: ΔV_C = 0.50 / (100 × 0.0022) = 2.27 Vpp; ΔV_ESR ≈ 1.5 A × 0.08 Ω = 0.12 Vpp; Total ΔV ≈ 2.39 Vpp. Expected Measurement: 14.4 V DC with 2.4 Vpp 100 Hz sawtooth. Troubleshooting: If ripple frequency reads 50 Hz instead of 100 Hz with double amplitude, one diode in the bridge is open-circuit!',
          'Circuit 3 — Linear Power-Supply Filtering (LM7805 / LM317): Schematic: Bridge + C₁ (2,200 µF 35V) → LM7805 IN → C₂ (330 nF 50V X7R right at IN–GND) → LM7805 OUT → C₃ (100 nF X7R + 22 µF 16V Electrolytic at OUT–GND). Operating Principle: C₁ keeps V_in > 7.5 V (above 7805 dropout) during valleys; C₂ prevents HF regulator oscillation caused by input lead inductance; C₃ improves transient load response. Expected Measurement: V_out = 5.00 V ± 0.1 V with < 5 mVpp ripple (7805 PSRR ≈ 68 dB attenuates 2.4 Vpp input ripple by 2,500×). Troubleshooting: If V_out dips to 4.2 V at 100 Hz, C₁ has lost capacitance (dried out) so V_in valleys drop below the 7.0 V dropout threshold.',
          'Circuit 4 — Buck Converter Input & Output Capacitors: Schematic: 12 V DC → C_in1 (100 µF 25V Polymer) + C_in2 (10 µF 25V 1206 X7R + 100 nF 0603 X7R at MOSFET drain) → 400 kHz Buck Switch & L = 10 µH (ΔI_L = 0.9 A) → C_out (2 × 22 µF 16V 1206 X7R, C_eff = 35 µF, ESR = 3 mΩ) at 5.0 V @ 3 A. Calculation: ΔV_C = 0.9 / (8 × 400k × 35µF) = 8.0 mVpp; ΔV_ESR = 0.9 × 0.003 = 2.7 mVpp; Total = 10.7 mVpp. Troubleshooting: > 200 mVpp high-frequency spikes on V_out indicate missing high-frequency ceramic C_in2/C_out or ground-loop probe pickup.',
          'Circuit 5 — Boost Converter Capacitors: Schematic: 5.0 V Input → L = 10 µH + Low-Side MOSFET (500 kHz) → Schottky Diode → C_out (3 × 22 µF 25V 1210 X7R + 47 µF 25V Polymer) supplying 12.0 V @ 1.0 A (D = 58.3%). Calculation: Output capacitor receives pulsed diode current peaking at 2.6 A; ΔV_out = I_out·D / (f_sw · C_eff) + I_pk·ESR = (1.0 × 0.583)/(500k × 80µF) + 2.6 × 0.004 = 14.6 mV + 10.4 mV = 25 mVpp. Selection Limitation: Never use high-ESR wet electrolytics alone on a Boost output—pulsed diode current causes severe ΔV_ESR spikes and rapid heating.',
        ],
      },
      {
        id: 'cap-l13-s2',
        heading: '2. Circuits 6–10: SMPS DC-Link, MCU Decoupling, RC Low-Pass, RC High-Pass & Amplifier AC Coupling',
        bodyParagraphs: [
          'Circuit 6 — SMPS Primary DC-Link Capacitor: Schematic: 230 VAC Mains → Fuse + NTC (5 Ω cold) + X2/Y2 EMI Filter → Bridge → C_bulk (100 µF 400V 105°C Low-ESR Electrolytic) || R_bleed (2 × 150 kΩ 1206 in series = 300 kΩ). Calculation: V_bus = 230√2 ≈ 325 V DC; E_stored = ½(100µF)(325)² = 5.28 J; Hold-up for 65 W load down to 210 V = ½(80µF)(325² - 210²)/72W = 34.2 ms; Bleeder τ = 300 kΩ × 100 µF = 30 ms·1000 = 30 s, so the bus needs t = τ·ln(325/60) ≈ 51 s to fall below 60 V and is still at ≈ 275 V after only 5 s (see the τ-based discharge rule in Lesson 7). Safety/Troubleshooting: Wait until DMM confirms V_bus < 10 V before touching primary!',
          'Circuit 7 — Microcontroller Multi-Tier Decoupling (STM32 / ATmega328P): Schematic: 3.3 V Rail → C_bulk (10 µF 10V 0805 X7R at board entry) + 4× C_dec (100 nF 0402 X7R placed < 1.5 mm from each VDD/VSS pin pair) + Ferrite Bead (600 Ω @ 100 MHz) feeding VDDA with 1 µF X7R + 10 nF C0G. Calculation: For a ΔI = 150 mA clock-edge spike over Δt = 2 ns, ΔQ = 0.3 nC; a local 100 nF cap droops by only ΔV = ΔQ/C = 3.0 mV. Troubleshooting: Missing VDDA decoupling causes ±15 LSB noisy ADC readings.',
          'Circuit 8 — Passive RC Low-Pass Filter: Schematic: V_in → R = 1.59 kΩ (1% Metal Film) → V_out → C = 100 nF (5% C0G/Polypropylene) to GND. Calculation: f_c = 1/(2π × 1590 × 100nF) = 1,001 Hz (τ = 159 µs). Expected Measurement: At 100 Hz, V_out = 0.995 V_in (0 dB); at 1.0 kHz, V_out = 0.707 V_in (-3.01 dB, φ = -45°); at 10 kHz, V_out = 0.100 V_in (-20 dB). Selection Limitation: Downstream load R_L must be ≥ 100 kΩ to avoid loading error.',
          'Circuit 9 — Passive RC High-Pass Filter: Schematic: V_in → Series C = 100 nF (Polypropylene) → V_out → Shunt R = 1.59 kΩ to GND. Calculation: f_c = 1.00 kHz. Expected Measurement: Blocks DC (0 V out for DC in); -3.01 dB and +45° phase lead at 1.0 kHz; passes > 10 kHz unattenuated.',
          'Circuit 10 — AC Coupling Between Amplifier Stages: Schematic: Stage 1 Collector (V_DC = +6.0 V, R_C = 2.2 kΩ) → C_couple = 4.7 µF 50V Polypropylene Film → Stage 2 Base Divider (R_1 = 47 kΩ || R_2 = 10 kΩ || r_pi = 2.5 kΩ → R_in,eff = 1.92 kΩ, V_DC = +1.4 V). Calculation: Total loop resistance R_total = 2.2 kΩ + 1.92 kΩ = 4.12 kΩ; f_c = 1/(2π × 4120 × 4.7µF) = 8.2 Hz. Expected Measurement: +6.0 V DC on left of C_couple, +1.4 V DC on right of C_couple, identical AC waveform on both sides above 30 Hz.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-cap-16-rectifier-filter-design',
        title: 'Full-Wave Bridge Ripple & RC Low-Pass / High-Pass Transfer Functions',
        latex: '\\Delta V_{\\text{bridge}} \\approx \\frac{I_{\\text{load}}}{2 f_{\\text{line}} C}, \\qquad H_{\\text{LPF}}(jf) = \\frac{1}{1 + j(f/f_c)}, \\qquad H_{\\text{HPF}}(jf) = \\frac{j(f/f_c)}{1 + j(f/f_c)}',
        plainText: 'dV_bridge = I_load / (2 * f_line * C); H_LPF = 1 / (1 + j*(f/f_c)); H_HPF = j*(f/f_c) / (1 + j*(f/f_c))',
        variables: [
          { symbol: '\\Delta V_{\\text{bridge}}', name: 'Full-Wave Peak-to-Peak Ripple', unit: 'Vpp', description: 'Sawtooth ripple voltage across reservoir capacitor' },
          { symbol: 'f_{\\text{line}}', name: 'AC Mains Frequency', unit: 'Hz', description: '50 Hz or 60 Hz (making f_ripple = 100 Hz or 120 Hz)' },
          { symbol: 'f_c', name: '-3 dB Corner Frequency', unit: 'Hz', description: '1 / (2πRC)' },
        ],
        engineeringNotes: 'In Circuit 3 (Linear PSU), ensure V_peak,min - ΔV_bridge > V_out + V_dropout at the lowest specified AC line voltage (e.g. 230 VAC - 15%).',
        operatingAssumptions: ['Linear resistive/constant-current load and high downstream filter load impedance.'],
        linkedCalculatorId: 'calc-cap-10-ripple-voltage-estimator',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-cap-13-linear-psu-minimum-headroom',
        title: 'Verifying Dropout Headroom for Circuit 3 (12 VAC Bridge + 2,200 µF Feeding an LM7805 at 0.5 A)',
        scenario:
          'In Practical Circuit 3, a 12.0 Vrms, 50 Hz transformer (at -10% low line = 10.8 Vrms) feeds a silicon bridge rectifier (2 × 0.8 V drop = 1.6 V), a 2,200 µF reservoir capacitor (with -20% tolerance → C_min = 1,760 µF), and an LM7805 regulator requiring V_in,min = 7.3 V at I_load = 0.50 A. Verify whether the minimum ripple trough voltage stays safely above 7.3 V.',
        givenParameters: [
          { symbol: 'V_{\\text{sec,min}}', value: '10.8', unit: 'Vrms', description: '12 Vrms transformer at -10% brownout line' },
          { symbol: 'C_{\\min}', value: '1760', unit: 'µF', description: '2,200 µF capacitor at -20% worst-case tolerance' },
          { symbol: 'I_{\\text{load}}', value: '0.50', unit: 'A', description: 'Load current' },
          { symbol: 'f_{\\text{ripple}}', value: '100', unit: 'Hz', description: 'Full-wave 2 × 50 Hz ripple frequency' },
        ],
        targetQuantity: 'Peak rectified voltage V_pk, ripple ΔV_pp, and trough voltage V_trough',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate peak rectified DC voltage at -10% low line',
            formulaLatex: 'V_{\\text{pk}} = V_{\\text{sec,min}}\\sqrt{2} - 2 V_F',
            substitutionLatex: 'V_{\\text{pk}} = 10.8 \\times 1.4142 - 1.60 = 15.27 - 1.60',
            result: '13.67 V peak',
            explanation: 'The reservoir capacitor charges to 13.67 V at every 100 Hz peak.',
          },
          {
            stepNumber: 2,
            label: 'Calculate worst-case ripple ΔV_pp and minimum trough voltage V_trough',
            formulaLatex: '\\Delta V_{\\text{pp}} = \\frac{I_{\\text{load}}}{f_{\\text{ripple}} C_{\\min}}, \\qquad V_{\\text{trough}} = V_{\\text{pk}} - \\Delta V_{\\text{pp}}',
            substitutionLatex: '\\Delta V_{\\text{pp}} = \\frac{0.50\\,\\text{A}}{100\\,\\text{Hz} \\times 0.00176\\,\\text{F}} = 2.84\\,\\text{Vpp} \\implies V_{\\text{trough}} = 13.67 - 2.84',
            result: 'V_trough = 10.83 V (> 7.30 V LM7805 minimum input)',
            explanation: '10.83 V provides 3.53 V of margin above the 7.30 V dropout threshold.',
          },
        ],
        finalAnswer: 'V_pk = 13.67 V | ΔV_pp = 2.84 Vpp | V_trough = 10.83 V (Safe: > 7.30 V minimum)',
        engineeringConclusion:
          'Always verify linear power-supply reservoir capacitors at -10%/-15% low AC line AND -20% capacitor tolerance to guarantee zero 100/120 Hz hum at the regulator output.',
      },
    ],
    diagramIds: ['diag-cap-05-full-wave-rectifier-ripple', 'diag-cap-06-buck-cin-cout-current-paths', 'diag-cap-08-ac-coupling-rc-filters'],
    calculatorIds: ['calc-cap-10-ripple-voltage-estimator', 'calc-cap-09-rc-cutoff-frequency'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Ripple Current @ 100/120 Hz', 'Capacitance Tolerance (-20%)', 'ESR'],
    commonMistakes: [
      'Designing a linear power supply at nominal 230 VAC without checking -15% brownout line—when mains drops to 195 VAC, the capacitor ripple trough dips below regulator dropout and injects severe 100 Hz buzz into audio/sensor rails.',
    ],
    benchMeasurementTips: [
      'Use oscilloscope Channel 1 (DC coupled) on the reservoir capacitor and Channel 2 (AC coupled, 5 mV/div) on the 5 V regulator output simultaneously to see immediately if ripple trough clipping is occurring.',
    ],
    mentorPromptSuggestions: [
      'In Circuit 3, how much power is the LM7805 dissipating at 0.5 A load, and how could reducing the transformer voltage or switching to a buck converter save heat?',
    ],
  },

  // ==========================================================================
  // LESSON 14: 20 PRACTICAL CIRCUIT EXAMPLES — PART 2 (CIRCUITS 11–20, PART 8)
  // ==========================================================================
  {
    id: 'comp-cap-lesson-14',
    chapterId: 'comp-ch-02-capacitors',
    categoryId: 'comp-cat-02-capacitors',
    lessonNumber: 14,
    title: '20 Practical Capacitor Circuit Design Examples — Part 2: Timing, Snubbers, Backup & Sensing (Circuits 11–20)',
    subtitle:
      'Complete schematics, component values, design assumptions, calculations, operating principles, expected measurements, troubleshooting, and selection limitations for Circuits 11–20',
    estimatedMinutes: 38,
    difficulty: 'Advanced',
    deviceClassificationsCovered: ['linear-fixed-passive', 'variable-passive', 'voltage-clamping-protection'],
    canonicalSectionNumbers: [8, 9, 12, 13, 14, 17],
    learningObjectives: [
      'Analyze and design Practical Circuits 11–15: BJT emitter bypass amplifier, Op-amp integrator with DC stabilization, 555 timer astable oscillator, Pierce crystal oscillator, and Relay contact RC arc snubber.',
      'Analyze and design Practical Circuits 16–20: MOSFET switching RC snubber, High-voltage capacitor safe discharge circuit, Supercapacitor RTC backup with Schottky OR-ing, Capacitive touch sensor pad, and SAR ADC input anti-aliasing/charge-bucket filter.',
      'Execute complete design calculations and bench troubleshooting across all 10 circuits.',
    ],
    prerequisiteLessonIds: ['comp-cap-lesson-09', 'comp-cap-lesson-10', 'comp-cap-lesson-11', 'comp-cap-lesson-13'],
    nextLessonId: 'comp-cap-lesson-15',
    tags: [
      'bjt emitter bypass',
      'op-amp integrator',
      '555 oscillator circuit',
      'crystal oscillator circuit',
      'relay snubber',
      'mosfet snubber',
      'capacitor discharge circuit',
      'supercapacitor backup circuit',
      'capacitive touch circuit',
      'adc input filter circuit',
    ],
    sections: [
      {
        id: 'cap-l14-s1',
        heading: '1. Circuits 11–15: BJT Emitter Bypass, Op-Amp Integrator, 555 Timer, Crystal Oscillator & Relay Snubber',
        bodyParagraphs: [
          'Circuit 11 — BJT Common-Emitter Bypass Stage: Schematic: 2N3904 biased at I_C = 1.3 mA (V_CC = 12 V, R_C = 4.7 kΩ, R_E = 1.0 kΩ, r_e = 26 mV / 1.3 mA = 20 Ω) with C_E = 100 µF 16V Electrolytic (+ lead to Emitter, - lead to GND). Calculation: Unbypassed gain A_v = -4700 / (1000 + 20) = -4.6; Bypassed midband gain A_v = -4700 / 20 = -235; Low-frequency -3 dB pole f_c = 1/(2π × (1000 || 20) × 100µF) = 1/(2π × 19.6 Ω × 100µF) = 81.2 Hz. Expected Measurement: 10 mVpp 1 kHz sine in produces 2.35 Vpp inverted sine out. Troubleshooting: If gain drops from 235 to 4.6, C_E is open-circuit or has high ESR.',
          'Circuit 12 — Practical Op-Amp Integrator: Schematic: TL072 Op-Amp with R_in = 10 kΩ, Feedback C_int = 10 nF (1% Polypropylene/C0G), and Parallel DC bleed resistor R_f = 100 kΩ from OUT to IN-. Assumptions: f_signal = 1.0 kHz >> f_low = 1/(2π R_f C_int) = 159 Hz. Calculation: For ±2.0 V 1 kHz square wave in (Δt = 0.5 ms), output is a linear triangle wave of ΔV_pp = (2.0 V × 0.5 ms)/(10 kΩ × 10 nF) = 10.0 Vpp (±5.0 V). Selection Limitation: Do not use X7R or electrolytic for C_int (causes non-linear curved ramps).',
          'Circuit 13 — 555 Timer Astable Oscillator: Schematic: NE555 on +5.0 V with R_A = 1.0 kΩ, R_B = 6.8 kΩ, Timing C₁ = 100 nF (Film/C0G), Control Pin 5 bypass C₂ = 10 nF X7R, Supply decoupling C₃ = 100 nF X7R + 10 µF. Calculation: f = 1.443 / ((1000 + 2×6800) × 100nF) = 988 Hz; Duty cycle D = (1 + 6.8)/(1 + 13.6) = 53.4%. Expected Measurement: exponential ramp on C₁ cycling between 1.67 V (⅓V_CC) and 3.33 V (⅔V_CC) in steady astable operation — it does not swing down to 0 V; 988 Hz square wave on Pin 3.',
          'Circuit 14 — Pierce Quartz Crystal Oscillator: Schematic: 16.000 MHz HC-49/SMD Crystal (C_L = 10 pF, ESR ≤ 50 Ω) across MCU OSC_IN and OSC_OUT with series damping resistor R_ext = 220 Ω on OSC_OUT and C_L1 = C_L2 = 15 pF 0402 C0G (±2%) to local GND plane (assuming C_stray = 2.5 pF). Calculation: C_L,actual = 15/2 + 2.5 = 10.0 pF. Expected Measurement: Exactly 16.000 MHz (±30 ppm) observed on buffered MCO pin.',
          'Circuit 15 — Relay Contact RC Arc Snubber: Schematic: Mechanical relay contact switching a 24 V AC/DC 0.5 A inductive solenoid valve (L = 100 mH), with series R_snub = 100 Ω (1 W Flameproof Metal Oxide) + C_snub = 100 nF 630V Polypropylene Film (or X2 safety cap for mains relays) across the contact terminals. Calculation: At contact opening, I = 0.5 A diverts into C_snub; initial step is I·R_snub = 50 V. The undamped energy bound on the peak is I·√(L/C) = 0.5·√(0.1 H / 100 nF) = 500 V, and numerical integration of the series L–R–C commutation loop gives a true peak capacitor voltage of ≈ 463 V (source-free loop) to ≈ 486 V with the 24 V source in the loop (peak contact voltage ≈ 488 V) — a large reduction from an unsnubbed kilovolt-scale plasma arc, but nowhere near 180 V, which is why C_snub must be a 630 V-class part rated above the ≈ 490 V peak with margin. Limitation: Across AC loads, C_snub passes a tiny off-state leakage current I = 2πfC·V.',
        ],
      },
      {
        id: 'cap-l14-s2',
        heading: '2. Circuits 16–20: MOSFET Snubber, Capacitor Discharge, Supercap Backup, Touch Sensor & ADC Filter',
        bodyParagraphs: [
          'Circuit 16 — MOSFET Switching RC Snubber: Schematic: Low-side N-MOSFET switching a 24 V clamping load at 100 kHz with R_snub = 4.7 Ω (1 W 2512) + C_snub = 2.2 nF 100V C0G from Drain to Source. Calculation: P_R = f_sw·C·V² = 100k × 2.2nF × 24² = 0.127 W; damps 30 MHz drain ringing within 1.5 cycles.',
          'Circuit 17 — High-Voltage Capacitor Safe Discharge Tool & Indicator: Schematic: 450 V DC Capacitor Bank connected through heavy-duty insulated probes to a series chain of 3 × 1.0 kΩ 10 W Wirewound Resistors (R_total = 3.0 kΩ, 30 W continuous / 300 J pulse rating) in parallel with a high-value LED voltage-present indicator (220 kΩ + bridge + red LED). Calculation: From 400 V on a 470 µF bank (E = 37.6 J), τ = 3.0 kΩ × 470 µF = 1.41 s; voltage drops below 15 V in t = 1.41 · ln(400/15) = 4.63 seconds with peak current limited to 400 V / 3 kΩ = 133 mA.',
          'Circuit 18 — Supercapacitor RTC Backup Circuit: Schematic: +3.3 V Main Rail → Schottky Diode D₁ (BAT54, V_F = 0.25 V) → R_limit = 68 Ω (0.25 W) → C_supercap (0.47 F, 5.5 V EDLC) → Schottky Diode D₂ to RTC V_BAT pin (I_bat = 1.5 µA, V_min = 1.8 V). Calculation: Inrush current at initial power-up is limited to (3.05 V)/68 Ω = 44.9 mA; C_supercap charges to 3.05 V. During power loss, t_backup = 0.47 F × (3.05 - 0.20 - 1.80 V) / 1.5 µA = 329,000 s = 3.81 days.',
          'Circuit 19 — Capacitive Touch Sensor Pad (RC Charge-Transfer / Relaxation): Schematic: 12 mm × 12 mm PCB copper pad (C_pad0 = 12.0 pF to surrounding hatched ground ring) driven through series ESD resistor R_s = 4.7 kΩ and charged against reference charging resistor R_charge = 1.0 MΩ. Calculation: Untouched τ_0 = 1.0 MΩ × 12.0 pF = 12.0 µs; when touched by a finger (ΔC = +3.5 pF → C_total = 15.5 pF), τ_touch = 15.5 µs (a +29.2% timer count increase easily detected by MCU timer capture).',
          'Circuit 20 — SAR ADC Input Anti-Aliasing & Charge-Bucket Filter: Schematic: Sensor Op-Amp Buffer Out → Series R_filt = 100 Ω (0.1% Thin Film) → Shunt C_filt = 1.0 nF 50V C0G/NP0 right at MCU ADC_IN pin (where internal C_SH = 8 pF). Calculation: Charge-sharing ratio C_filt / C_SH = 1000 pF / 8 pF = 125× (< 0.8% instantaneous kickback before op-amp recovery); anti-aliasing cutoff f_c = 1/(2π × 100 Ω × 1 nF) = 1.59 MHz (settling time τ = 100 ns, allowing 9 τ = 0.9 µs full 12-bit settling between 500 kSPS samples).',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-cap-17-adc-charge-bucket',
        title: 'SAR ADC Charge-Bucket Kickback Voltage Drop & Acquisition Settling Time',
        latex: '\\Delta V_{\\text{kickback}} \\approx V_{\\text{in}} \\frac{C_{\\text{SH}}}{C_{\\text{ext}} + C_{\\text{SH}}}, \\qquad t_{\\text{settle},N\\text{-bit}} = R_{\\text{filt}} C_{\\text{ext}} \\ln(2^{N+1})',
        plainText: 'dV_kickback ~= V_in * C_SH / (C_ext + C_SH); t_settle = R_filt * C_ext * ln(2^(N+1))',
        variables: [
          { symbol: 'C_{\\text{SH}}', name: 'Internal ADC Sample-and-Hold Capacitance', unit: 'pF', description: 'Internal switched sampling capacitor (typically 4–20 pF)' },
          { symbol: 'C_{\\text{ext}}', name: 'External C0G Charge-Bucket Capacitor', unit: 'pF', description: 'External capacitor placed directly at ADC input pin' },
          { symbol: 'R_{\\text{filt}}', name: 'Series Isolation / Filter Resistor', unit: 'Ω', description: 'Isolates driving op-amp from capacitive load C_ext' },
          { symbol: 'N', name: 'ADC Resolution in Bits', unit: 'bits', description: 'e.g., 12-bit (ln(2^13) = 9.01 τ) or 16-bit (ln(2^17) = 11.8 τ)' },
        ],
        engineeringNotes: 'Two different settling criteria appear in this lesson — do not confuse them: the formula above, t_settle = R_filt·C_ext·ln(2^(N+1)), is the FULL-SCALE step criterion (settling to ½ LSB after a full-scale change; for Circuit 20 it gives 100 ns × 9.01 ≈ 901 ns). The worked example instead uses the KICKBACK-RECOVERY criterion, t = τ·ln(ΔV_kickback / ½ LSB), because C_ext only has to recover from the 26.2 mV kickback droop, not from a full-scale step — that is why it correctly obtains the shorter 417 ns. If R_filt · C_ext is made too large (e.g. 10 kΩ × 100 nF = 1 ms) on a multiplexed SAR ADC switching channels at 10 kHz, C_ext cannot recharge between samples!',
        operatingAssumptions: ['C_ext >> C_SH (typically C_ext ≥ 20 · C_SH).'],
        linkedCalculatorId: 'calc-cap-03-rc-time-constant',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-cap-14-sar-adc-filter-verification',
        title: 'Verifying 12-Bit SAR ADC Charge-Bucket Settling (Circuit 20)',
        scenario:
          'In Circuit 20, a 12-bit SAR ADC (N = 12, V_REF = 3.30 V, 1 LSB = 0.806 mV, internal C_SH = 8.0 pF) is driven through R_filt = 100 Ω and C_ext = 1.0 nF (1,000 pF C0G). Calculate (1) the worst-case initial charge-sharing voltage kickback ΔV_kickback when C_SH switches from 0 V onto a 3.30 V input, and (2) the time required for the RC filter to recharge C_ext to within ½ LSB (9.01 τ).',
        givenParameters: [
          { symbol: 'C_{\\text{SH}}', value: '8.0', unit: 'pF', description: 'Internal ADC sampling capacitor' },
          { symbol: 'C_{\\text{ext}}', value: '1000', unit: 'pF', description: 'External 1.0 nF C0G charge-bucket capacitor' },
          { symbol: 'R_{\\text{filt}}', value: '100', unit: 'Ω', description: 'Series filter resistor' },
          { symbol: 'V_{\\text{in}}', value: '3.30', unit: 'V', description: 'Full-scale input step' },
        ],
        targetQuantity: 'Initial kickback ΔV_kickback and ½-LSB recharge time t_settle',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate initial charge-sharing kickback voltage drop',
            formulaLatex: '\\Delta V_{\\text{kickback}} = 3.30\\,\\text{V} \\times \\frac{8.0\\,\\text{pF}}{1000\\,\\text{pF} + 8.0\\,\\text{pF}}',
            substitutionLatex: '\\Delta V_{\\text{kickback}} = 3.30 \\times 0.007937 = 0.02619\\,\\text{V}',
            result: '26.2 mV initial droop',
            explanation: 'Without C_ext, connecting 8 pF directly to an op-amp output causes high-frequency op-amp ringing; with 1,000 pF C_ext, initial droop is bounded to 26.2 mV.',
          },
          {
            stepNumber: 2,
            label: 'Calculate filter time constant τ and ½-LSB recovery time',
            formulaLatex: '\\tau = R_{\\text{filt}} C_{\\text{ext}}, \\qquad t_{\\text{settle}} = \\tau \\ln\\left(\\frac{\\Delta V_{\\text{kickback}}}{0.5\\,\\text{LSB}}\\right)',
            substitutionLatex: '\\tau = 100\\,\\Omega \\times 1.0\\,\\text{nF} = 100\\,\\text{ns}, \\quad t_{\\text{settle}} = 100\\,\\text{ns} \\times \\ln\\left(\\frac{26.2\\,\\text{mV}}{0.403\\,\\text{mV}}\\right) = 100\\,\\text{ns} \\times 4.17',
            result: 't_settle = 417 ns (0.42 µs)',
            explanation: 'The node settles back within ½ LSB in just 417 ns, supporting > 1 MSPS conversion rates! This 417 ns is the kickback-recovery time from a 26.2 mV droop; it is not the ≈ 901 ns the eq-cap-17 formula gives for settling to ½ LSB after a full-scale step — the two numbers answer different questions (see the eq-cap-17 engineering notes).',
          },
        ],
        finalAnswer: 'ΔV_kickback = 26.2 mV | ½-LSB Settling Time = 417 ns (τ = 100 ns)',
        engineeringConclusion:
          'A 100 Ω + 1.0 nF C0G charge-bucket filter isolates the op-amp from capacitive kickback while settling in < 0.5 µs.',
      },
    ],
    diagramIds: ['diag-cap-09-opamp-integrator-555-timer', 'diag-cap-10-crystal-oscillator-load-caps', 'diag-cap-12-supercap-backup-charge-pump'],
    calculatorIds: ['calc-cap-03-rc-time-constant', 'calc-cap-09-rc-cutoff-frequency', 'calc-cap-02-stored-energy'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['C0G/NP0 Low Distortion', 'Supercap ESR', 'Snubber Pulse Rating'],
    commonMistakes: [
      'Putting a 0.1 µF X7R capacitor directly on an op-amp output without a series isolation resistor R_filt (50 Ω–100 Ω)—the capacitive load erodes op-amp phase margin and turns the buffer into a 500 kHz oscillator!',
    ],
    benchMeasurementTips: [
      'When troubleshooting a SAR ADC reading that changes depending on which channel was sampled previously ("channel crosstalk"), decrease R_filt or increase the MCU’s programmable ADC sample-time cycles.',
    ],
    mentorPromptSuggestions: [
      'Why does driving a 10 nF capacitive load directly from an op-amp output pin cause phase-margin instability, and how does an "out-of-loop" 100 Ω isolation resistor cure it?',
    ],
  },

  // ==========================================================================
  // LESSON 15: TESTING, MEASUREMENT & FAILURE DIAGNOSTICS (PART 10)
  // ==========================================================================
  {
    id: 'comp-cap-lesson-15',
    chapterId: 'comp-ch-02-capacitors',
    categoryId: 'comp-cat-02-capacitors',
    lessonNumber: 15,
    title: 'Bench Testing, Measurement Instruments & Capacitor Failure Modes (Part 10)',
    subtitle:
      'Testing with DMM capacitance/resistance modes, ESR meter, LCR bridge, oscilloscope, function generator & component testers; why a normal capacitance reading never proves a capacitor is healthy',
    estimatedMinutes: 30,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['linear-fixed-passive', 'nonlinear-dependent-passive'],
    canonicalSectionNumbers: [11, 12, 16, 17],
    learningObjectives: [
      'Compare all 8 capacitor test methods (DMM Capacitance mode, DMM Resistance mode, In-circuit ESR meter, Multi-frequency LCR bridge, Oscilloscope, Function generator + scope, Multi-transistor/LCR component tester, and HV DC Charge/Discharge leakage jig) and state what each method CAN and CANNOT establish.',
      'Explain physically why a normal DMM capacitance reading DOES NOT prove a capacitor is healthy (a dried-out electrolytic can still read 85% of nominal capacitance at DC/low frequency while its 100 kHz ESR has risen 20×, or a cracked MLCC/film cap can break down only above 25 V).',
      'Diagnose all 8 major physical failure modes: Open circuit, Short circuit, High ESR, Reduced capacitance, Excessive leakage, Dielectric breakdown, Physical bulging/venting, and Thermal damage.',
    ],
    prerequisiteLessonIds: ['comp-cap-lesson-04', 'comp-cap-lesson-12'],
    nextLessonId: 'comp-cap-lesson-16',
    tags: [
      'capacitor testing',
      'esr meter',
      'lcr meter',
      'dmm capacitance test',
      'high esr failure',
      'bulging capacitor',
      'mlcc flex crack',
      'dielectric breakdown',
    ],
    sections: [
      {
        id: 'cap-l15-s1',
        heading: '1. The 8 Bench Test Methods: Capabilities & Blind Spots',
        bodyParagraphs: [
          '1. Digital Multimeter (DMM) Capacitance Mode: Applies a slow DC/low-frequency charge/discharge ramp and measures Δt = R·C. What it CAN establish: Gross open-circuit failure or severe capacitance loss (> 30% drop) out of circuit. What it CANNOT establish: It CANNOT measure ESR at 100 kHz, CANNOT detect high-voltage dielectric breakdown (since test voltage is < 1 V), and gives false high readings if the capacitor has high DC leakage current!',
          '2. DMM Resistance (Ohms) Mode: Applies a small test current. What it CAN establish: Dead short-circuit (< 10 Ω, common in cracked MLCCs or shorted tantalums). On large out-of-circuit electrolytics (> 47 µF), resistance starts low and climbs toward OL as the capacitor charges. What it CANNOT establish: Accurate capacitance, ESR, or high-voltage leakage.',
          '3. In-Circuit ESR Meter (100 kHz, < 100 mVpp test signal): Applies a 100 kHz sine/pulse wave with amplitude below 0.1 V (too small to turn on parallel semiconductor PN junctions on the PCB!). At 100 kHz, X_C of a ≥ 1 µF capacitor is near zero, so the meter directly measures ESR in-circuit. What it CAN establish: Dried-out high-ESR electrolytic capacitors inside SMPS and motherboards without desoldering every part.',
          '4. Multi-Frequency Precision LCR Meter (100 Hz / 120 Hz / 1 kHz / 10 kHz / 100 kHz): Measures full complex impedance Z, phase angle θ, Cs/Cp, ESR (Rs), Dissipation Factor (tan δ), and Q factor. This is the laboratory gold standard for out-of-circuit component qualification.',
          '5–8. Oscilloscope, Function Generator + Scope, Component Tester & Charge/Discharge Leakage Jig: An oscilloscope probing a live rail reveals the ultimate truth—excessive switching ripple voltage ΔV_pp = I_pk·ESR under real operating temperature and voltage! A Function Generator driving an unknown capacitor through a known 50 Ω/1 kΩ resistor into an oscilloscope measures τ = RC, cutoff frequency f_c, or Lissajous phase shift. A Low-Cost Component Tester (AVR transistor/LCR tester) gives quick bench C and ESR estimates (always discharge the capacitor first!). Finally, a DC Charge/Discharge Leakage Jig charges the capacitor to its full rated voltage V_R through a current-limiting resistor and measures steady-state leakage current I_leak in microamperes after 2 minutes—the ONLY way to catch high-voltage dielectric breakdown.',
        ],
        keyBullets: [
          'Golden Rule of Capacitor Diagnostics: Never assume a capacitor is healthy just because a DMM capacitance mode reads within ±10% of the printed µF rating! An electrolytic whose ESR has climbed from 0.05 Ω to 2.5 Ω will cripple an SMPS while still reading "440 µF" on a DMM.',
        ],
        engineeringCallout: {
          type: 'measurement-tip',
          title: 'Why High Leakage Current Tricks a DMM Into Reading Artificially High Capacitance',
          text: 'DMM capacitance meters inject a known current I_test and measure how long it takes the capacitor voltage to reach a threshold V_th: C = I_test · Δt / V_th. If a degraded capacitor has internal DC leakage current I_leak, part of I_test leaks away, extending Δt and causing the DMM to display a LARGER capacitance than actually exists!',
        },
      },
      {
        id: 'cap-l15-s2',
        heading: '2. Diagnosing Physical Failure Modes: Open, Short, High ESR, Bulging & Flex Cracking',
        bodyParagraphs: [
          ' Wet Aluminium Electrolytics fail primarily by electrolyte evaporation through the rubber end seal (accelerated by heat, causing High ESR and Reduced Capacitance) or internal hydrogen gas pressure from overvoltage/reverse-bias/excessive ripple current, which bulges the scored K-vent on top of the aluminum can (Physical Bulging / Venting). Never reuse a bulged or crusted electrolytic capacitor—even if it still powers on.',
          'Multi-Layer Ceramic Capacitors (MLCCs) fail primarily by mechanical board-flex cracking! When a PCB bends during depaneling, connector insertion, or screw tightening, a diagonal shear crack propagates from the rigid solder fillet through the brittle ceramic body. When moisture and DC bias voltage are present, silver/nickel dendrites migrate across the crack, turning the capacitor into a low-ohm Short Circuit or thermal hot-spot.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-cap-18-esr-meter-leakage-error',
        title: '100 kHz In-Circuit ESR Dominance & DMM Leakage Measurement Error',
        latex: '|Z(100\\,\\text{kHz})| = \\sqrt{\\text{ESR}^2 + \\left(\\frac{1}{2\\pi (10^5) C}\\right)^2} \\approx \\text{ESR} \\;\\;(\\text{for } C \\ge 10\\,\\mu\\text{F}), \\qquad C_{\\text{displayed}} = C_{\\text{true}} \\cdot \\frac{I_{\\text{test}}}{I_{\\text{test}} - I_{\\text{leak}}}',
        plainText: '|Z(100 kHz)| ~= ESR for C >= 10 µF; C_displayed = C_true * I_test / (I_test - I_leak)',
        variables: [
          { symbol: '|Z(100\\,\\text{kHz})|', name: 'Impedance at 100 kHz', unit: 'Ω', description: 'Measured by in-circuit ESR meter' },
          { symbol: 'C_{\\text{displayed}}', name: 'Apparent DMM Capacitance', unit: 'F', description: 'Inflated reading caused by leakage current I_leak' },
          { symbol: 'I_{\\text{test}}', name: 'DMM Charging Test Current', unit: 'A', description: 'Constant current used by DMM ramp timer' },
        ],
        engineeringNotes: 'For a 47 µF capacitor at 100 kHz, X_C = 0.0338 Ω. If ESR has degraded to 1.5 Ω, |Z| = √(1.5² + 0.0338²) = 1.5004 Ω—measuring pure ESR!',
        operatingAssumptions: ['Test amplitude < 100 mVpp so parallel silicon PN junctions remain cut off.'],
        linkedCalculatorId: 'calc-cap-05-capacitive-reactance',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-cap-15-degraded-esr-vs-dmm',
        title: 'Why a "Healthy-Looking" 470 µF Capacitor on a DMM Causes a 5 V SMPS Output to Fail',
        scenario:
          'A 5.0 V, 3.0 A flyback power supply fails to boot its load MCU. Desoldering the 470 µF, 16 V output capacitor and testing it with a standard DMM capacitance mode shows C = 435 µF (-7.4%, well within ±20% tolerance!). However, an LCR/ESR meter at 100 kHz reveals its ESR has risen from 0.040 Ω (new) to 1.80 Ω (dried electrolyte). If the flyback secondary peak ripple current is I_pk = 2.50 A, compare the output ripple voltage when the capacitor was new vs. degraded.',
        givenParameters: [
          { symbol: 'C', value: '435', unit: 'µF', description: 'Measured low-frequency capacitance' },
          { symbol: '\\text{ESR}_{\\text{new}}', value: '0.040', unit: 'Ω', description: 'Healthy ESR (40 mΩ)' },
          { symbol: '\\text{ESR}_{\\text{bad}}', value: '1.80', unit: 'Ω', description: 'Degraded ESR (1,800 mΩ)' },
          { symbol: 'I_{\\text{pk}}', value: '2.50', unit: 'A', description: 'Flyback secondary peak charging current' },
        ],
        targetQuantity: 'Healthy ESR ripple ΔV_new vs. Degraded ESR ripple ΔV_bad',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate output ESR ripple when the capacitor was new (40 mΩ)',
            formulaLatex: '\\Delta V_{\\text{ESR,new}} = I_{\\text{pk}} \\cdot \\text{ESR}_{\\text{new}}',
            substitutionLatex: '\\Delta V_{\\text{ESR,new}} = 2.50\\,\\text{A} \\times 0.040\\,\\Omega = 0.100\\,\\text{Vpp}',
            result: '100 mVpp (clean 5.0 V rail)',
            explanation: 'With 40 mΩ ESR, switching ripple is only 100 mVpp.',
          },
          {
            stepNumber: 2,
            label: 'Calculate output ESR ripple with degraded 1.80 Ω ESR',
            formulaLatex: '\\Delta V_{\\text{ESR,bad}} = I_{\\text{pk}} \\cdot \\text{ESR}_{\\text{bad}}',
            substitutionLatex: '\\Delta V_{\\text{ESR,bad}} = 2.50\\,\\text{A} \\times 1.80\\,\\Omega = 4.50\\,\\text{Vpp}!',
            result: '4.50 Vpp ripple (rail swings from 2.75 V to 7.25 V!)',
            explanation: 'Even though the capacitor still measures 435 µF on a DMM, its 1.80 Ω ESR creates a massive 4.50 Vpp spike that triggers MCU brownout resets.',
          },
        ],
        finalAnswer: 'Healthy ΔV = 100 mVpp | Degraded ΔV = 4.50 Vpp (despite measuring 435 µF on a DMM!)',
        engineeringConclusion:
          'A DMM capacitance test alone cannot validate SMPS capacitors; always measure ESR at 100 kHz or inspect live ripple with an oscilloscope.',
      },
    ],
    diagramIds: ['diag-cap-03-parasitic-esr-esl-impedance', 'diag-cap-05-full-wave-rectifier-ripple'],
    calculatorIds: ['calc-cap-10-ripple-voltage-estimator', 'calc-cap-14-esr-ripple-heating', 'calc-cap-05-capacitive-reactance'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['ESR @ 100 kHz', 'Dissipation Factor tan δ', 'Leakage Current @ V_R'],
    commonMistakes: [
      'Connecting a charged 400 V primary bulk capacitor to an LCR meter or AVR component tester—instantly vaporizing the instrument’s input protection diodes and ADC!',
    ],
    benchMeasurementTips: [
      'When testing in-circuit with an ESR meter on a motherboard power rail that has 10 capacitors in parallel, remember that the meter reads the PARALLEL combination of all 10 capacitors; to isolate a single bad electrolytic, inspect for slight top-vent doming or thermal hot-spots.',
    ],
    mentorPromptSuggestions: [
      'How do you locate a single shorted 100 nF MLCC among 30 parallel decoupling capacitors on a dead 3.3 V PCB rail using the 4-wire milliohm / voltage-drop or thermal-camera method?',
    ],
  },

  // ==========================================================================
  // LESSON 16: CONNECTION WITH ACADEMY HARDWARE PROJECTS & LAB OVERVIEW (PARTS 11 & 12)
  // ==========================================================================
  {
    id: 'comp-cap-lesson-16',
    chapterId: 'comp-ch-02-capacitors',
    categoryId: 'comp-cat-02-capacitors',
    lessonNumber: 16,
    title: 'Capacitors in Real Hardware Systems & Safe Practical Laboratory Guide (Parts 11 & 12)',
    subtitle:
      'Relating capacitor engineering to PC SMPS, Laptop Chargers, XL4016 Buck, Linear Bench PSU, STM32 Blue Pill, ADS1115 ADC, DIY Multimeter, Arduino Uno, ESP32, Sensors & Oscilloscopes',
    estimatedMinutes: 35,
    difficulty: 'Professional',
    deviceClassificationsCovered: ['linear-fixed-passive', 'nonlinear-dependent-passive', 'voltage-clamping-protection'],
    canonicalSectionNumbers: [12, 14, 16, 17, 18, 19],
    learningObjectives: [
      'Analyze the exact functional roles of capacitors across all 11 real-world Academy hardware systems (clearly distinguishing verified device architecture from typical board-level design where schematic variants exist).',
      'Explain why ESP32 Wi-Fi/Bluetooth transmit bursts brown out boards with undersized bulk capacitance and how to cure it.',
      'Explain how oscilloscope AC/DC input coupling and 10× passive probe compensation capacitors work.',
      'Execute all 10 safe, low-voltage hands-on laboratory experiments in the Projects & Lab tab.',
    ],
    prerequisiteLessonIds: ['comp-cap-lesson-07', 'comp-cap-lesson-09', 'comp-cap-lesson-14', 'comp-cap-lesson-15'],
    nextLessonId: null,
    tags: [
      'pc smps',
      'laptop charger',
      'xl4016 buck converter',
      'stm32 blue pill',
      'ads1115 adc',
      'arduino uno',
      'esp32 brownout',
      'oscilloscope probe compensation',
    ],
    sections: [
      {
        id: 'cap-l16-s1',
        heading: '1. Power Systems: PC SMPS, Laptop Chargers, XL4016 Buck & Linear Bench Power Supply',
        bodyParagraphs: [
          'Note on Board-Specific Schematics: Because commercial modules (such as generic XL4016 boards, Blue Pill clones, or OEM laptop adapters) exist in multiple PCB revisions, the component roles below describe typical production architectures and verified IC datasheet requirements rather than assuming a single unverified clone schematic.',
          '1. PC ATX Switch-Mode Power Supply (SMPS): Uses (a) AC inlet X2 (0.47 µF) and Y2 (2.2 nF–4.7 nF) safety EMI capacitors, (b) Active PFC high-voltage DC-link electrolytic capacitor (typically 330 µF–680 µF, 400 V/450 V 105°C) providing ≥ 16 ms hold-up time at 390 V DC, (c) LLC resonant tank polypropylene capacitor (or forward converter snubber), and (d) secondary +12 V, +5 V, and +3.3 V solid conductive polymer + low-ESR electrolytic banks keeping output ripple < 50 mVpp (+12V) and < 25 mVpp (+5V/+3.3V).',
          '2. Laptop AC-DC Chargers (65 W–140 W Flyback / USB-PD GaN): Use ultra-compact 400 V primary bulk electrolytics, an RCD primary leakage clamp capacitor (1 nF–4.7 nF 1 kV ceramic/film), a mandatory Class Y1 safety capacitor (1 nF–2.2 nF, 250 VAC / 8 kV impulse) bridging primary hot ground to secondary USB-C ground to suppress common-mode EMI on the laptop touchpad, and solid polymer output capacitors to handle high flyback secondary RMS ripple current in a sealed unventilated plastic brick.',
          '3. XL4016 DC-DC Buck Converter Module: [Verified IC Spec]: XLSEMI XL4016 switches at a fixed f_s = 180 kHz (±20%, 144–216 kHz) and is rated in the XLSEMI XL4016 datasheet for a 12 A load current with a 14 A switch current limit. [Typical Module Implementation]: Commercial XL4016 modules are commonly run at up to about 8 A — that 8 A figure is a module-level thermal derating, NOT the IC rating. In typical XL4016 modules, two through-hole low-ESR input electrolytics (e.g. 470 µF–1,000 µF 50V) and output electrolytics absorb the 180 kHz switching currents, assisted by a 100 nF SMD ceramic bypass capacitor across VIN–GND and a soft-start/compensation network on the feedback loop. Engineering upgrade tip: Soldering a 10 µF 50V 1210 X7R MLCC directly across the input and output pads of an XL4016 module cuts high-frequency switching spike noise by 5×!',
          '4. Linear Bench Power Supply (0–30 V, 0–3 A): Uses a large 3,300 µF–6,800 µF 50 V reservoir electrolytic after the bridge rectifier, 100 nF ceramics across each bridge diode to suppress diode snap-off RF buzz, a 100 pF–1 nF C0G Miller compensation capacitor across the current-limit and voltage-control op-amps, and a deliberately modest output capacitor (typically 10 µF–47 µF) so that when the user sets a 20 mA current limit and connects an LED, the output capacitor does not dump a lethal 5 A stored-energy spike into the LED before the current-limit loop can react!',
        ],
        keyBullets: [
          'Crucial Bench PSU Insight: Unlike a fixed voltage regulator (which wants large C_out), an adjustable Current-Limited Lab Bench Supply must keep C_out small (10 µF–47 µF) so stored capacitor energy ½C·V_out² does not destroy delicate circuits before the CC loop throttles the pass transistor.',
        ],
      },
      {
        id: 'cap-l16-s2',
        heading: '2. Embedded, Measurement & RF Systems: STM32 Blue Pill, ADS1115, DIY DMM, Arduino Uno, ESP32, Sensors & Scopes',
        bodyParagraphs: [
          '5. STM32 "Blue Pill" (STM32F103C8T6): Uses four 100 nF X7R decoupling capacitors across VDD1–VDD3 and VDDA, a 4.7 µF–10 µF bulk ceramic at the 3.3 V LDO output, a 100 nF NRST reset delay capacitor, and two C0G load capacitors (typically 15 pF–20 pF) on the 8 MHz HSE and 32.768 kHz LSE crystals.',
          '6. ADS1115 16-Bit Delta-Sigma ADC Module: Uses an internal switched-capacitor modulator sampling at 250 kHz. A typical module places a 100 nF–1 µF X7R supply bypass capacitor right at VDD–GND, and benefits from external C0G differential (10 nF across AIN0–AIN1) and common-mode (1 nF to GND) RC anti-aliasing filters.',
          '7. DIY Digital Multimeter (DMM) & 10. Sensor Conditioning Circuits: In a DMM front end, an AC-coupling film capacitor (0.1 µF–0.47 µF, 630 V Polypropylene) blocks DC during AC-Volts measurements; a 100 nF filter capacitor across the 10 MΩ input divider smooths DC readings; and in dual-slope converter ICs (e.g. ICL7106/7107), a mandatory Polypropylene auto-zero and integrating capacitor (0.22 µF + 0.47 µF) prevents dielectric-absorption rollover error.',
          '8. Arduino Uno (ATmega328P) & 9. ESP32 DevKit: On the Arduino Uno, a 100 nF ceramic capacitor in SERIES between the USB-UART chip’s DTR pin and the ATmega328P RESET pin acts as a high-pass differentiator: when avrdude drops DTR low, the 100 nF capacitor pulls RESET low for a few milliseconds to trigger the bootloader, then charges up through the 10 kΩ pull-up resistor so the sketch runs! On ESP32 boards, Wi-Fi/BLE radio calibration draws sudden 400 mA–600 mA current spikes; if the 3.3 V rail only has a tiny 10 µF capacitor (or a weak USB cable), VDD droops below 2.43 V and prints "Brownout detector was triggered" (cured by adding a 47 µF–100 µF low-ESR tantalum/polymer or 22 µF MLCC across 3V3–GND, and a 1 µF–10 µF capacitor on EN to fix auto-upload timing).',
          '11. Oscilloscope Measurements (AC/DC Coupling & 10× Probe Compensation): Setting an oscilloscope channel to "AC Coupling" switches a precision series film capacitor into the BNC input path, forming a ~1.6 Hz high-pass filter with the 1 MΩ input termination so you can zoom in at 5 mV/div on top of a 24 V DC rail. Furthermore, a 10× passive oscilloscope probe places a 9.0 MΩ resistor in the probe tip in parallel with a small compensation capacitor C_tip (~10 pF) to match the 1 MΩ || (C_scope + C_cable ≈ 90 pF) input impedance; adjusting the trimmer capacitor on the probe body until a 1 kHz calibration square wave has flat tops satisfies R₁C₁ = R₂C₂ across all frequencies!',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-cap-19-scope-probe-compensation',
        title: '10× Oscilloscope Probe Compensation Condition & Bench PSU Output Stored Energy',
        latex: 'R_{\\text{tip}} C_{\\text{tip}} = R_{\\text{scope}} (C_{\\text{scope}} + C_{\\text{cable}}), \\qquad E_{\\text{PSU,out}} = \\frac{1}{2} C_{\\text{out}} V_{\\text{set}}^2',
        plainText: 'R_tip * C_tip = R_scope * (C_scope + C_cable); E_PSU_out = 0.5 * C_out * V_set^2',
        variables: [
          { symbol: 'R_{\\text{tip}}', name: 'Probe Tip Series Resistance', unit: 'Ω', description: '9.0 MΩ in a standard 10× passive probe' },
          { symbol: 'C_{\\text{tip}}', name: 'Probe Tip Compensation Capacitance', unit: 'pF', description: 'Capacitor bypassed across the 9.0 MΩ resistor' },
          { symbol: 'R_{\\text{scope}}', name: 'Oscilloscope Input Termination', unit: 'Ω', description: 'Standard 1.0 MΩ input resistance' },
          { symbol: 'C_{\\text{scope}} + C_{\\text{cable}}', name: 'Total Shunt Input + Coax Capacitance', unit: 'pF', description: 'Oscilloscope BNC capacitance plus coax cable capacitance plus trimmer' },
        ],
        engineeringNotes: 'When R_tip · C_tip = R_scope · C_shunt, the voltage divider ratio is exactly 1 / (1 + 9 MΩ / 1 MΩ) = 1/10 at DC AND at 100 MHz!',
        operatingAssumptions: ['Matched RC time constants in upper and lower legs of the 10:1 probe divider.'],
        linkedCalculatorId: 'calc-cap-03-rc-time-constant',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-cap-16-scope-probe-and-esp32-burst',
        title: 'Calculating 10× Oscilloscope Probe Compensation Capacitance and ESP32 Wi-Fi Burst Decoupling',
        scenario:
          'Part A: A 10× oscilloscope probe has R_tip = 9.00 MΩ and C_tip = 11.0 pF. It is connected to an oscilloscope with R_scope = 1.00 MΩ and C_scope = 18.0 pF via a coaxial cable with C_cable = 65.0 pF. What capacitance must the probe’s variable trimmer C_trim be adjusted to for flat frequency compensation? Part B: An ESP32 draws a ΔI = 450 mA Wi-Fi calibration spike for Δt = 40 µs before its LDO responds. What minimum bulk capacitance C_bulk is required to keep the 3.30 V rail from dropping more than ΔV = 0.25 V?',
        givenParameters: [
          { symbol: 'R_{\\text{tip}}', value: '9.00', unit: 'MΩ', description: 'Probe tip resistance' },
          { symbol: 'C_{\\text{tip}}', value: '11.0', unit: 'pF', description: 'Probe tip parallel capacitance' },
          { symbol: 'R_{\\text{scope}}', value: '1.00', unit: 'MΩ', description: 'Scope input resistance' },
          { symbol: 'C_{\\text{scope}} + C_{\\text{cable}}', value: '83.0', unit: 'pF', description: '18 pF + 65 pF' },
          { symbol: '\\Delta I', value: '0.450', unit: 'A', description: 'ESP32 Wi-Fi peak current step' },
          { symbol: '\\Delta t', value: '40', unit: 'µs', description: 'Transient duration' },
        ],
        targetQuantity: 'Required probe trimmer capacitance C_trim (pF) and ESP32 bulk capacitance C_bulk (µF)',
        steps: [
          {
            stepNumber: 1,
            label: 'Equate time constants R_tip·C_tip = R_scope·(C_scope + C_cable + C_trim)',
            formulaLatex: 'C_{\\text{shunt,total}} = \\frac{R_{\\text{tip}}}{R_{\\text{scope}}} C_{\\text{tip}} = 9.00 \\times 11.0\\,\\text{pF} = 99.0\\,\\text{pF}',
            substitutionLatex: 'C_{\\text{trim}} = 99.0\\,\\text{pF} - (18.0 + 65.0)\\,\\text{pF} = 16.0\\,\\text{pF}',
            result: 'C_trim = 16.0 pF',
            explanation: 'Adjusting the probe trimmer to 16.0 pF makes the lower leg total 99.0 pF, matching the 9:1 resistance ratio!',
          },
          {
            stepNumber: 2,
            label: 'Calculate minimum ESP32 bulk capacitance for ΔV ≤ 0.25 V over 40 µs',
            formulaLatex: 'C_{\\text{bulk}} \\ge \\frac{\\Delta I \\cdot \\Delta t}{\\Delta V}',
            substitutionLatex: 'C_{\\text{bulk}} \\ge \\frac{0.450\\,\\text{A} \\times 40 \\times 10^{-6}\\,\\text{s}}{0.25\\,\\text{V}} = 72.0 \\times 10^{-6}\\,\\text{F}',
            result: '72.0 µF → Add a 100 µF 10V Low-ESR Tantalum/Polymer or 2 × 47 µF MLCCs',
            explanation: 'A tiny 10 µF capacitor on a clone ESP32 board droops by (0.45 A × 40 µs)/10 µF = 1.80 V, triggering an immediate brownout reset!',
          },
        ],
        finalAnswer: 'Probe Trimmer C_trim = 16.0 pF | ESP32 Minimum C_bulk = 72.0 µF (Use 100 µF Low-ESR)',
        engineeringConclusion:
          'Understanding Q = I·Δt = C·ΔV explains both why uncompensated scope probes distort square waves and why ESP32 radio bursts require ≥ 100 µF of low-ESR bulk storage.',
      },
    ],
    diagramIds: ['diag-cap-07-mcu-multi-tier-decoupling', 'diag-cap-08-ac-coupling-rc-filters'],
    calculatorIds: ['calc-cap-01-capacitance-charge-voltage', 'calc-cap-03-rc-time-constant', 'calc-cap-12-holdup-time-estimator'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['ESR', 'DC Bias Derating', 'Probe Compensation Range (10 pF–30 pF)'],
    commonMistakes: [
      'Using an oscilloscope probe in 1× mode when measuring a 10 MHz digital clock—in 1× mode, the entire 80–100 pF coaxial cable capacitance loads the circuit directly and limits bandwidth to ~6 MHz!',
    ],
    benchMeasurementTips: [
      'Always check 10× probe compensation on the scope’s 1 kHz square-wave CAL lug whenever you move a probe from Channel 1 to Channel 2, because input capacitance C_scope varies slightly between channels.',
    ],
    mentorPromptSuggestions: [
      'Why does switching an oscilloscope probe from 10× to 1× drop its bandwidth from 100 MHz down to 6 MHz?',
      'Explain how the 100 nF DTR-to-RESET series capacitor on an Arduino Uno creates a one-shot auto-reset pulse during sketch uploading.',
    ],
  },
];
