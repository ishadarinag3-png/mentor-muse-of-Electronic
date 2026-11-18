import type { ComponentLesson } from '../../types';

/**
 * CHAPTER 3: INDUCTORS AND TRANSFORMERS IN ELECTRONICS — LESSONS 9 TO 16
 *
 * Covers:
 * - Lesson 9: Signal Filtering, Analogue & Audio Crossover Applications (Part 2B — Applications 21–33)
 * - Lesson 10: RF, Communication, Resonant Tank, Balun & Matching Applications (Part 2C — Applications 34–44)
 * - Lesson 11: Motors, Solenoids, Relays, Actuators, Inductive Sensing & Wireless Power (Part 2D — Applications 45–53)
 * - Lesson 12: Protection, Inductive Transient Control & EMI Ferrite Bead Engineering (Part 2E — Applications 54–60)
 * - Lesson 13: Systematic Selection Guide & Reading Real Manufacturer Datasheets (Part 5 & 11)
 * - Lesson 14: Complete Magnetic Circuit Design Examples (Buck, Boost, Flyback, CMC Filter & Audio Crossover)
 * - Lesson 15: Bench Testing, 10 Measurement Instruments & 9 Magnetic Failure Modes (Part 10)
 * - Lesson 16: 12 Safe Low-Voltage Laboratories & Connection with 12 Academy Hardware Projects (Parts 11 & 12)
 */
export const INDUCTOR_LESSONS_PART_2: ComponentLesson[] = [
  // ==========================================================================
  // LESSON 9: PART 2B — SIGNAL FILTERING & ANALOGUE ELECTRONICS (APPS 21–33)
  // ==========================================================================
  {
    id: 'comp-ind-lesson-09',
    chapterId: 'comp-ch-03-inductors-transformers',
    categoryId: 'comp-cat-03-inductors-transformers',
    lessonNumber: 9,
    title: 'Signal Filtering, Analogue & Audio Crossover Applications (Applications 21–33)',
    subtitle:
      'LR, LC & RLC low-pass, high-pass, band-pass and band-stop filters, power supply filter chokes, 2-way/3-way speaker crossover networks, differential vs. common-mode filtering, audio isolation transformers, and impedance matching',
    estimatedMinutes: 34,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['linear-fixed-passive'],
    canonicalSectionNumbers: [4, 6, 8, 9],
    learningObjectives: [
      'Design first-order LR and second-order LC/RLC low-pass, high-pass, band-pass, and notch filters and explain when an inductor is preferred over an op-amp RC filter.',
      'Calculate passive loudspeaker crossover networks (woofer series low-pass inductor, tweeter shunt high-pass inductor, and Zobel impedance compensation) and explain why air-core coils prevent crossover intermodulation distortion.',
      'Explain how audio line isolation transformers (600 Ω : 600 Ω) eliminate ground-loop hum while maintaining flat 20 Hz–20 kHz bandwidth.',
    ],
    prerequisiteLessonIds: ['comp-ind-lesson-08'],
    nextLessonId: 'comp-ind-lesson-10',
    tags: [
      'lr filter',
      'lc filter',
      'rlc filter',
      'bandpass filter',
      'notch filter',
      'audio crossover inductor',
      'speaker filter network',
      'audio isolation transformer',
      'common mode filter',
      'differential mode filter',
    ],
    sections: [
      {
        id: 'ind-l09-sec-01',
        heading: '1. Passive LR, LC & RLC Signal Filters and Power Supply Chokes (Applications 21–27)',
        bodyParagraphs: [
          'Because inductive reactance X_L = 2πfL is zero at DC and rises linearly with frequency, an inductor naturally passes DC and low-frequency currents with minimal voltage drop while blocking high-frequency AC currents. Placing an inductor in series with a load (or in an LR / LC ladder) creates a Low-Pass Filter (#21); placing an inductor in shunt across a load behind a series resistor or capacitor creates a High-Pass Filter (#22). Combining L and C in series or parallel forms a resonant Band-Pass Filter (#23) or Band-Stop / Notch Filter (#24) centered at f₀ = 1 / (2π√(LC)) (#25, #26).',
          'Why use passive LC filters when active RC op-amp filters exist? In three critical domains, active RC filters cannot compete: (1) High-Current Power Rails (#27 Power Supply Chokes): An RC filter carrying 5 A would waste massive I²R heat in the resistor, whereas a low-DCR LC choke filter passes 5 A DC with <0.1 W loss while providing -40 dB/decade second-order attenuation above f₀; (2) High-Power Audio & RF Transmitters (50 W–1 kW), where active op-amps cannot handle the voltage/current swing; and (3) Ultra-High-Frequency / Pre-ADC Front-Ends above the gain-bandwidth limit of op-amps, with zero active amplifier noise.',
        ],
      },
      {
        id: 'ind-l09-sec-02',
        heading: '2. Loudspeaker Audio Crossovers, Differential/Common-Mode Filtering & Signal Isolation (Applications 28–33)',
        bodyParagraphs: [
          'Applications 28–29 (Audio Crossover & Speaker Filter Networks): In a passive 2-way or 3-way loudspeaker cabinet, a high-current inductor L_w (typically 0.5 mH to 4.7 mH) is wired in series with the low-frequency woofer (R_speaker = 4 Ω or 8 Ω) to form a low-pass crossover at f_c = R_speaker / (2πL_w) (for 1st-order Butterworth) or f_c = 1 / (2π√(L_w·C_w)) (for 2nd-order 12 dB/octave Linkwitz-Riley / Butterworth). Crucially, if a cheap small ferrite core is used for L_w, high bass currents saturate the core on drum transients, causing severe Third-Harmonic Total Harmonic Distortion (THD)! High-fidelity crossovers therefore use heavy-gauge (AWG 14–16) Air-Core Inductors (DCR < 0.05 × R_speaker to preserve amplifier damping factor) or high-B_sat laminated silicon-steel cores.',
          'Applications 30–33 (Differential-Mode Filtering, Common-Mode Filtering, Coupled-Inductor Signal Isolation & Impedance Transformation): In precision instrumentation, telecom, and professional studio audio (DI boxes, 600 Ω balanced lines), a 1:1 Permalloy/Mu-metal audio isolation transformer (#32) couples differential audio signals magnetically while breaking conductive ground loops between equipment racks. Adding a grounded Faraday electrostatic shield between primary and secondary yields Common-Mode Rejection Ratios (CMRR) exceeding 100–120 dB at 50/60 Hz mains hum frequencies. In vacuum-tube amplifiers (#33), an output transformer matches the high plate impedance of power tubes (e.g., 4,000 Ω) down to an 8 Ω loudspeaker using a turns ratio n = √(4000 / 8) = 22.36:1.',
        ],
        engineeringCallout: {
          type: 'design-rule',
          title: 'Loudspeaker Crossover Inductor DCR & Damping Rule',
          text: 'A woofer series crossover inductor’s DC resistance (DCR) acts directly in series with the loudspeaker voice coil, degrading the amplifier’s electrical damping factor and attenuating bass output. Always select crossover inductor wire gauge so DCR ≤ 5% of nominal speaker impedance (i.e. DCR ≤ 0.2 Ω for a 4 Ω woofer, or ≤ 0.4 Ω for an 8 Ω woofer), and mount adjacent crossover inductors at 90° right angles to prevent mutual inductive cross-talk!',
        },
      },
    ],
    equations: [
      {
        id: 'eq-ind-09-lr-lc-crossover',
        title: 'First-Order LR, Second-Order Butterworth LC Crossover & Tube Impedance Matching',
        latex: 'f_{c,\\text{LR}} = \\frac{R}{2\\pi L}, \\qquad L_{\\text{2nd-Butterworth}} = \\frac{\\sqrt{2}\\,R_{\\text{spk}}}{2\\pi f_c}, \\qquad C_{\\text{2nd-Butterworth}} = \\frac{1}{\\sqrt{2}\\,\\pi f_c R_{\\text{spk}}}',
        plainText: 'f_c_LR = R / (2 * pi * L); L_Butterworth = (sqrt(2) * R_spk) / (2 * pi * f_c)',
        variables: [
          { symbol: 'f_c', name: 'Crossover / Cutoff Frequency (-3 dB)', unit: 'Hz', description: 'Frequency where filter attenuation is -3.01 dB' },
          { symbol: 'R_{\\text{spk}}', name: 'Loudspeaker Nominal Impedance', unit: 'Ω', description: 'Typically 4 Ω or 8 Ω (compensated by a Zobel RC network)' },
        ],
        engineeringNotes:
          'Because a real moving-coil woofer has its own voice-coil inductance L_vc (0.5–1.5 mH) that causes speaker impedance to rise at high frequencies, connect a Zobel network (R_z = R_spk in series with C_z = L_vc / R_spk²) in parallel with the woofer so the crossover inductor sees a constant resistive load!',
        operatingAssumptions: [
          'Resistive termination R_spk across the crossover region.',
        ],
        linkedCalculatorId: 'calc-ind-12-lc-resonance',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-ind-09-speaker-crossover',
        title: 'Worked Calculation 9: 2.5 kHz 2nd-Order Butterworth Loudspeaker Crossover & Zobel Compensation',
        scenario:
          'Design a 2nd-order (12 dB/octave) Butterworth low-pass crossover at f_c = 2,500 Hz for an 8.0 Ω woofer whose voice-coil resistance is R_e = 6.8 Ω and voice-coil inductance is L_vc = 0.80 mH. Calculate: (a) Zobel compensation R_z and C_z, (b) crossover series inductance L_w and shunt capacitance C_w, and (c) maximum allowable inductor DCR.',
        givenParameters: [
          { symbol: 'f_c', value: '2500', unit: 'Hz', description: 'Target -3 dB crossover frequency' },
          { symbol: 'R_spk', value: '8.0', unit: 'Ω', description: 'Nominal compensated load impedance' },
          { symbol: 'L_vc', value: '0.80', unit: 'mH', description: 'Woofer voice-coil inductance' },
        ],
        targetQuantity: 'R_z, C_z, L_w (mH), C_w (µF), and DCR_max (Ω)',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate Zobel impedance-flattening network (R_z, C_z)',
            formulaLatex: 'R_z = R_{\\text{spk}}, \\qquad C_z = \\frac{L_{\\text{vc}}}{R_{\\text{spk}}^2}',
            substitutionLatex: 'R_z = 8.0\\text{ }\\Omega\\text{ (10 W non-inductive)}, \\qquad C_z = \\frac{0.80\\times 10^{-3}\\text{ H}}{(8.0\\text{ }\\Omega)^2} = 12.5\\text{ }\\mu\\text{F}',
            result: 'R_z = 8.0 Ω exact (nearest E24 fitted value 8.2 Ω), C_z = 12.5 µF polypropylene film',
            explanation: 'The Zobel network cancels the rising inductive reactance of the woofer voice coil around 2.5 kHz. Note the substitution: the computed value is exactly 8.0 Ω; the 8.2 Ω quoted in the final answer is the nearest E24 stock value actually fitted — the +2.5% shift is inaudible here, but the fitted-vs-computed distinction is stated, not silent.',
          },
          {
            stepNumber: 2,
            label: 'Calculate 2nd-order Butterworth crossover L_w and C_w',
            formulaLatex: 'L_w = \\frac{\\sqrt{2}\\,R_{\\text{spk}}}{2\\pi f_c}, \\qquad C_w = \\frac{1}{\\sqrt{2}\\,\\pi f_c R_{\\text{spk}}}',
            substitutionLatex: 'L_w = \\frac{1.4142 \\times 8.0}{2\\pi \\times 2500} = 0.720\\text{ mH}, \\qquad C_w = \\frac{1}{1.4142 \\times \\pi \\times 2500 \\times 8.0} = 11.25\\text{ }\\mu\\text{F}',
            result: 'L_w = 0.72 mH air-core (AWG 15, DCR ≤ 0.35 Ω), C_w = 11.2 µF film',
            explanation: 'An air-core 0.72 mH inductor guarantees zero magnetic saturation at 200 W peak bass transients.',
          },
        ],
        finalAnswer: 'Zobel: R_z = 8.2 Ω (E24 fitted value; exact computed value 8.0 Ω), C_z = 12.5 µF | Crossover: L_w = 0.72 mH air-core (DCR ≤ 0.4 Ω), C_w = 11.2 µF',
        engineeringConclusion:
          'Always compensate voice-coil inductance with a Zobel RC cell before applying textbook passive LC crossover formulas.',
      },
    ],
    diagramIds: ['diag-ind-13-lc-resonance-common-mode'],
    calculatorIds: ['calc-ind-01-inductive-reactance', 'calc-ind-12-lc-resonance', 'calc-ind-13-rlc-resonance'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: [
      'Inductance L at 1 kHz & DC Resistance (DCR)',
      'Total Harmonic Distortion (THD) vs. Signal Level',
      'Common-Mode Rejection Ratio (CMRR) & Bandwidth (-3 dB Hz to kHz)',
    ],
    commonMistakes: [
      'Mounting two air-core inductors side-by-side with parallel axes on a crossover PCB—their magnetic fields couple strongly unless spaced >15 cm apart or oriented with axes perpendicular (90°).',
      'Designing a passive LC woofer filter without a Zobel network, causing a +4 dB resonant impedance peak right at the crossover frequency.',
    ],
    benchMeasurementTips: [
      'Sweep passive LC filters and audio crossovers from 20 Hz to 20 kHz using a function generator and oscilloscope (or Bode plot analyser) while terminated with the exact target load resistance.',
    ],
    mentorPromptSuggestions: [
      'Show me the 3D orientation rules ("the 90-degree coil placement chart") for mounting three air-core inductors on a 3-way speaker crossover board with minimum mutual coupling.',
      'How does an audio line isolation transformer block 60 Hz ground-loop current while passing a 20 Hz balanced microphone signal?',
    ],
  },

  // ==========================================================================
  // LESSON 10: PART 2C — RF & COMMUNICATION APPLICATIONS (APPS 34–44)
  // ==========================================================================
  {
    id: 'comp-ind-lesson-10',
    chapterId: 'comp-ch-03-inductors-transformers',
    categoryId: 'comp-cat-03-inductors-transformers',
    lessonNumber: 10,
    title: 'RF & Communication Magnetics: Chokes, Tank Circuits, Impedance Matching & Baluns (Applications 34–44)',
    subtitle:
      'RF bias-tee chokes, antenna loading coils, LC resonant tanks, Colpitts/Hartley oscillators, L/Pi/T RF impedance matching, 1:1 & 4:1 baluns, wideband RF & tuned IF transformers, and coaxial common-mode chokes',
    estimatedMinutes: 35,
    difficulty: 'Advanced',
    deviceClassificationsCovered: ['linear-fixed-passive', 'variable-passive'],
    canonicalSectionNumbers: [4, 6, 8, 9, 10],
    learningObjectives: [
      'Design RF bias-tee chokes (RFC) that feed DC supply current into an RF amplifier while maintaining |Z_RFC| ≥ 10 × Z₀ below Self-Resonant Frequency (SRF).',
      'Synthesize L-network RF impedance matching circuits transforming complex antenna/transistor impedances to 50 Ω.',
      'Explain the operation of 1:1 current baluns (Guanella) and 4:1 impedance-transforming baluns (Ruthroff) in dipole antennas and push-pull RF amplifiers.',
    ],
    prerequisiteLessonIds: ['comp-ind-lesson-09'],
    nextLessonId: 'comp-ind-lesson-11',
    tags: [
      'rf choke bias tee',
      'antenna tuning coil',
      'lc tank oscillator',
      'colpitts hartley oscillator',
      'rf impedance matching L network',
      'balun 1:1 4:1',
      'rf transformer',
      'if transformer',
    ],
    sections: [
      {
        id: 'ind-l10-sec-01',
        heading: '1. RF Chokes, Antenna Tuning, LC Tank Circuits & Oscillators (Applications 34–38, 42)',
        bodyParagraphs: [
          'Application 34 (RF Chokes / Bias-Tee Inductors) & Application 44 (RF Isolation): In RF power amplifiers, Low-Noise Amplifiers (LNAs), and active antennas, DC power must be injected onto the same conductor or transistor collector/drain that carries the high-frequency RF signal. An RF Choke (RFC) is connected between the DC supply rail (which is bypassed to ground with MLCCs) and the RF node. At DC, the RFC is a low-resistance short circuit; at the RF operating frequency f_RF, its reactance X_L = 2π·f_RF·L is chosen to be at least 10× the system characteristic impedance (X_L ≥ 500 Ω in a 50 Ω system) with f_SRF well above f_RF (or, in ultra-wideband conical inductors, engineered free of parallel anti-resonances).',
          'Application 35 (Antenna Tuning / Loading Coils): Physically short antennas (length l < λ/4, such as handheld VHF whips or HF mobile antennas) exhibit a capacitive feedpoint reactance (-jX_C) in series with a small radiation resistance R_rad. Placing a high-Q air-core or powdered-iron series Loading Inductor with +jX_L = +jX_C cancels the capacitive reactance and brings the antenna into series resonance.',
          'Applications 36, 37 & 42 (LC Resonant Tanks, Colpitts/Hartley Oscillator Tanks & Tuned Preselectors): A high-Q inductor in parallel with a C0G/NP0 or variable capacitor forms a frequency-selective LC tank with resonant frequency f₀ = 1 / (2π√(LC)) and parallel resonant impedance R_p = Q · X_L = Q · √(L/C). In a Hartley oscillator, the tank inductor is tapped to provide regenerative feedback; in a Colpitts oscillator, an untapped high-Q inductor resonates against a capacitive voltage divider (C₁, C₂).',
        ],
      },
      {
        id: 'ind-l10-sec-02',
        heading: '2. RF Impedance Matching Networks, Baluns, RF Transformers & IF Cans (Applications 38–41, 43)',
        bodyParagraphs: [
          'Application 38 (RF Impedance Matching — L, Pi, and T Networks): To transfer maximum RF power from a transistor output (e.g., R_source = 10 Ω) into a 50 Ω coaxial transmission line and antenna without standing-wave reflections (VSWR = 1:1), an L-network pairs a series inductor L_match with a shunt capacitor C_match. The required transformation Q is Q_m = √(R_high / R_low - 1), from which X_series = Q_m · R_low and X_shunt = R_high / Q_m.',
          'Applications 39–41 & 43 (Baluns, Wideband RF Transformers, IF Transformers & Coaxial Common-Mode Suppression): A coaxial cable is an UNBALANCED transmission line (center conductor shielded by grounded outer braid), whereas a dipole antenna or differential RF amplifier mixer port is BALANCED. Connecting coax directly to a dipole allows RF current to flow down the outside of the coax shield, turning the feedline into a radiating antenna! A Balun (Balanced-to-Unbalanced transformer, #39) or coaxial ferrite sleeve choke (#43) places high common-mode inductance along the transmission line to choke off outer-shield currents while passing differential RF power untouched. Wideband transmission-line RF transformers (#40, wound on binocular NiZn/MnZn ferrite cores) provide 1:1, 1:4, or 1:9 impedance transformation across 1–1,000 MHz, while shielded slug-tuned IF Transformer cans (#41) provide narrowband bandpass coupling at 455 kHz (AM) or 10.7 MHz (FM) in superheterodyne receivers.',
        ],
        engineeringCallout: {
          type: 'design-rule',
          title: 'Why Ferrite Core Material Must Match the RF Frequency Band',
          text: 'Never use a high-permeability MnZn power ferrite (µ_r = 2,000–5,000) for a VHF/UHF RF transformer above a few megahertz—above ~2–5 MHz, MnZn permeability collapses and resistive core losses turn the transformer into an attenuating heater! For HF/VHF/UHF RF transformers and baluns (10 MHz to 1 GHz), use lower-permeability NiZn ferrites (such as Fair-Rite Type 43 [µ_r=800], Type 61 [µ_r=125], or Type 67 [µ_r=40]) or carbonyl iron powder cores (Micrometals Type 2 / Type 6).',
        },
      },
    ],
    equations: [
      {
        id: 'eq-ind-10-lmatch-balun',
        title: 'RF L-Network Impedance Matching & Parallel Tank Resonant Impedance',
        latex: 'Q_m = \\sqrt{\\frac{R_{\\text{high}}}{R_{\\text{low}}} - 1}, \\qquad X_{\\text{series}} = Q_m R_{\\text{low}}, \\qquad X_{\\text{shunt}} = \\frac{R_{\\text{high}}}{Q_m}, \\qquad R_{p,\\text{tank}} = Q_L \\omega_0 L',
        plainText: 'Q_m = sqrt(R_high / R_low - 1); X_series = Q_m * R_low; X_shunt = R_high / Q_m',
        variables: [
          { symbol: 'Q_m', name: 'Impedance Matching Network Q Factor', unit: 'dimensionless', description: 'Loaded Q required to transform R_low to R_high' },
          { symbol: 'X_{\\text{series}}', name: 'Series Element Reactance', unit: 'Ω', description: '2πfL_series (in low-pass L-match) connected in series with R_low' },
          { symbol: 'X_{\\text{shunt}}', name: 'Shunt Element Reactance', unit: 'Ω', description: '1/(2πfC_shunt) connected in parallel with R_high' },
        ],
        engineeringNotes:
          'A low-pass L-match (series L, shunt C) is strongly preferred in RF transmitter outputs because it simultaneously matches impedance and attenuates 2nd/3rd harmonic emissions.',
        operatingAssumptions: [
          'High unloaded inductor Q (Q_u ≫ Q_m) so insertion loss IL ≈ Q_m / Q_u is minimal.',
        ],
        linkedCalculatorId: 'calc-ind-12-lc-resonance',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-ind-10-rf-lmatch-and-choke',
        title: 'Worked Calculation 10: Designing a 100 MHz RF L-Match (10 Ω → 50 Ω) & Bias-Tee Choke',
        scenario:
          'An RF power amplifier stage at f = 100 MHz has an output resistance R_low = 10 Ω that must be matched to a R_high = 50 Ω antenna load using a low-pass L-network (series L_m, shunt C_m) plus a DC bias-tee RF choke (RFC) with X_RFC ≥ 10 × 50 Ω = 500 Ω. Calculate Q_m, L_m, C_m, and minimum L_RFC.',
        givenParameters: [
          { symbol: 'f', value: '100', unit: 'MHz', description: 'Operating RF carrier frequency (1.0 × 10⁸ Hz)' },
          { symbol: 'R_low / R_high', value: '10 / 50', unit: 'Ω', description: 'Transistor output impedance and antenna load impedance' },
          { symbol: 'X_RFC,min', value: '500', unit: 'Ω', description: 'Minimum bias-tee choke reactance (10 × 50 Ω)' },
        ],
        targetQuantity: 'Q_m, L_m (nH), C_m (pF), and L_RFC (nH)',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate matching Q_m and required reactances X_series and X_shunt',
            formulaLatex: 'Q_m = \\sqrt{\\frac{50}{10} - 1} = 2.0, \\qquad X_{\\text{series}} = Q_m R_{\\text{low}} = 20\\text{ }\\Omega, \\qquad X_{\\text{shunt}} = \\frac{R_{\\text{high}}}{Q_m} = 25\\text{ }\\Omega',
            substitutionLatex: 'L_m = \\frac{X_{\\text{series}}}{2\\pi f} = \\frac{20}{2\\pi \\times 10^8} = 31.83\\text{ nH}, \\qquad C_m = \\frac{1}{2\\pi f X_{\\text{shunt}}} = \\frac{1}{2\\pi \\times 10^8 \\times 25} = 63.66\\text{ pF}',
            result: 'Q_m = 2.0, L_m = 32 nH air-core, C_m = 64 pF (or 62 pF + trimmer) C0G',
            explanation: 'Series 31.8 nH raises impedance to 10 + j20 Ω; shunt 63.7 pF converts that parallel combination to a pure 50 Ω.',
          },
          {
            stepNumber: 2,
            label: 'Size the DC feed RF choke (L_RFC)',
            formulaLatex: 'L_{\\text{RFC}} \\ge \\frac{X_{\\text{RFC,min}}}{2\\pi f}',
            substitutionLatex: 'L_{\\text{RFC}} \\ge \\frac{500\\text{ }\\Omega}{2\\pi \\times 10^8\\text{ Hz}} = 795.8\\text{ nH}',
            result: 'Select L_RFC = 820 nH or 1.0 µH wirewound RF choke with SRF ≥ 350 MHz',
            explanation: 'An 820 nH choke provides 515 Ω of isolation reactance at 100 MHz while passing DC collector/drain current.',
          },
        ],
        finalAnswer: 'Q_m = 2.0, L_match = 31.8 nH, C_match = 63.7 pF C0G, L_RFC = 820 nH (SRF ≥ 350 MHz)',
        engineeringConclusion:
          'Always verify on the inductor datasheet that the RF choke’s Self-Resonant Frequency (SRF) is comfortably above 100 MHz (or coincides with the narrow band if used as a parallel resonant trap).',
      },
    ],
    diagramIds: ['diag-ind-04-inductor-equivalent-circuit', 'diag-ind-13-lc-resonance-common-mode'],
    calculatorIds: ['calc-ind-01-inductive-reactance', 'calc-ind-03-solenoid-inductance', 'calc-ind-12-lc-resonance'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: [
      'Q Factor at Operating RF Frequency (e.g. Q > 60 at 100 MHz)',
      'Self-Resonant Frequency (SRF in MHz / GHz)',
      'Inductance Tolerance (±1%, ±2%, ±5% for RF matching)',
    ],
    commonMistakes: [
      'Selecting a 10 µH power inductor as a 100 MHz RF choke without checking SRF—a 10 µH inductor typically self-resonates around 15–30 MHz and looks like a small capacitor (short circuit!) at 100 MHz.',
    ],
    benchMeasurementTips: [
      'Use a Vector Network Analyzer (VNA) or impedance analyzer to plot S11 on a Smith Chart and verify the exact frequency where the inductor trace crosses the horizontal axis from the upper (inductive) hemisphere to the lower (capacitive) hemisphere (the SRF).',
    ],
    mentorPromptSuggestions: [
      'Explain the difference between a Voltage Balun (Ruthroff) and a Current Balun (Guanella) and why Guanella current baluns are preferred for HF antennas.',
      'How do conical wideband bias-tee inductors achieve flat high impedance from 10 MHz to 40 GHz without catastrophic parallel resonances?',
    ],
  },

  // ==========================================================================
  // LESSON 11: PART 2D — MOTORS, SOLENOIDS, RELAYS, SENSORS & WIRELESS POWER (APPS 45–53)
  // ==========================================================================
  {
    id: 'comp-ind-lesson-11',
    chapterId: 'comp-ch-03-inductors-transformers',
    categoryId: 'comp-cat-03-inductors-transformers',
    lessonNumber: 11,
    title: 'Electromechanical Coils, Motors, Inductive Position Sensing & Wireless Power Transfer (Applications 45–53)',
    subtitle:
      'Motor stator/rotor windings, linear solenoids, relay coils, lifting electromagnets, voice-coil actuators, magnetic braking, LVDT & inductive proximity sensors, and Qi resonant wireless power / inductive charging',
    estimatedMinutes: 34,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['electromechanical', 'linear-fixed-passive'],
    canonicalSectionNumbers: [2, 6, 8, 9],
    learningObjectives: [
      'Model motor windings, solenoids, and relay coils as variable-reluctance electromechanical inductors where mechanical force F = ½ · I² · (dL / dx).',
      'Explain why a solenoid or AC contactor coil draws a much higher inrush current when the plunger is open (large air gap, low L) than when seated (closed air gap, high L).',
      'Analyze inductive position sensors (LVDTs, eddy-current proximity sensors) and loosely coupled resonant Wireless Power Transfer (WPT / Qi charging) coils.',
    ],
    prerequisiteLessonIds: ['comp-ind-lesson-10'],
    nextLessonId: 'comp-ind-lesson-12',
    tags: [
      'motor winding inductance',
      'solenoid coil',
      'relay coil',
      'electromagnet force',
      'voice coil actuator',
      'magnetic braking',
      'inductive position sensor LVDT',
      'wireless power transfer Qi',
      'inductive charging',
    ],
    sections: [
      {
        id: 'ind-l11-sec-01',
        heading: '1. Motors, Solenoids, Relays, Electromagnets, Actuators & Magnetic Braking (Applications 45–50)',
        bodyParagraphs: [
          'Every electromechanical actuator converts stored magnetic energy E_m(x, i) = ½ · L(x) · i² into mechanical work by reducing the reluctance ℛ(x) of its magnetic circuit. By virtual work, the attractive electromagnetic force exerted on a movable iron plunger or armature at position x is proportional to the spatial rate of change of inductance: F_mag = ∂E_m / ∂x = ½ · I² · (dL(x) / dx) = B² · A_pole / (2µ₀).',
          'Application 45 (Motor Windings — Brushed DC, BLDC, Stepper, Induction): Each motor phase is an RL series circuit in series with a speed-dependent Back-EMF voltage source: V_term = I·R_phase + L_phase·(dI/dt) + K_e·ω. When driven by a 20 kHz PWM H-bridge or 3-phase inverter, the winding inductance L_phase filters the chopped PWM voltage into a smooth torque-producing phase current I. Warning: Coreless or slotless high-speed motors have very low winding inductance (<20 µH), requiring either a high PWM frequency (50–100 kHz) or external series motor chokes to prevent destructive ripple current heating!',
          'Applications 46–50 (Solenoids, Relay Coils, Electromagnets, Voice-Coil Actuators & Magnetic Braking): In a Solenoid (#46), Relay Coil (#47), or Lifting Electromagnet (#48), inductance L(x) increases by 3× to 8× when the iron plunger pulls in and closes the air gap. For a DC solenoid, steady current is fixed by I_DC = V / R_coil, but engineers often use "Peak-and-Hold" PWM drivers (e.g. 100% duty pull-in pulse followed by 25% PWM holding duty cycle) to cut holding heat by 16×! For an AC-powered solenoid or contactor, the open plunger has low L and low X_L = 2πfL, drawing 5×–10× inrush current; if a mechanical jam prevents the plunger from seating, X_L stays low and the AC coil burns out in minutes! Voice-Coil Actuators (#49, used in loudspeakers, autofocus lenses, and precision stages) place a moving coil in a permanent-magnet radial air gap to achieve linear bidirectional force F = B·l·I. Magnetic Braking Systems (#50) use either spring-applied electromagnetic release coils or Faraday eddy-current drag discs.',
        ],
      },
      {
        id: 'ind-l11-sec-02',
        heading: '2. Inductive Position Sensing, Wireless Power Transfer & Inductive Charging (Applications 51–53)',
        bodyParagraphs: [
          'Application 51 (Inductive Position & Proximity Sensing — LVDT, Eddy-Current & LDC): A Linear Variable Differential Transformer (LVDT) drives a center primary coil with AC (1–10 kHz) and connects two outer secondary coils in series-opposing; a movable ferromagnetic core shifts mutual inductance M₁ vs. M₂, yielding sub-micron position resolution with zero friction wear. Inductive proximity sensors (and PCB coil inductance-to-digital converters) excite an LC tank and detect the inductance drop and eddy-current damping loss when a conductive metal target enters the coil’s AC magnetic field.',
          'Applications 52–53 (Wireless Power Transfer & Inductive Charging — Qi / SAE J2954): Because transmitter and receiver coils are separated by an air/plastic gap of 3–40 mm, their magnetic coupling coefficient is loose (k ≈ 0.15 to 0.65), resulting in huge leakage inductance L_leak = L(1 - k²). If driven as an ordinary uncompensated transformer, the leakage reactance ωL_leak chokes power transfer. Resonant Wireless Power Transfer solves this by placing high-Q C0G/polypropylene resonant capacitors in series or parallel with BOTH the transmitter coil (L₁, C₁) and receiver coil (L₂, C₂) tuned to the operating frequency (e.g., 110–205 kHz for Qi), cancelling leakage reactance and achieving 80%–92% end-to-end efficiency. A thin high-permeability ferrite sheet is laminated behind each planar Litz-wire coil to shield the phone battery/PCB from eddy-current heating and guide magnetic flux.',
        ],
        engineeringCallout: {
          type: 'design-rule',
          title: 'Why Qi Wireless Charging Coils Require Both Litz Wire and a Backing Ferrite Shield',
          text: 'Operating at 110–205 kHz with high circulating resonant tank currents, a solid-copper wireless charging coil would suffer severe skin and proximity resistance (low Q). Using 100-strand insulated Litz wire maximizes Q (>80), while the thin MnZn/flexible nanocrystalline backing sheet provides a low-reluctance return path for the magnetic flux AND prevents the alternating magnetic field from inducing eddy currents in the lithium-ion battery’s aluminum pouch!',
        },
      },
    ],
    equations: [
      {
        id: 'eq-ind-11-electromagnet-motor',
        title: 'Electromagnet Attractive Force, Motor Phase Voltage & RL Electrical Time Constant',
        latex: 'F_{\\text{mag}} = \\frac{1}{2} I^2 \\frac{dL(x)}{dx} = \\frac{B^2 A_{\\text{pole}}}{2\\mu_0}, \\qquad V_{\\text{motor}} = I R_{\\text{ph}} + L_{\\text{ph}} \\frac{dI}{dt} + K_e \\omega, \\qquad \\tau_{\\text{RL}} = \\frac{L}{R}',
        plainText: 'F_mag = (B^2 * A_pole) / (2 * mu_0); V_motor = I * R + L * (dI/dt) + K_e * omega; tau = L / R',
        variables: [
          { symbol: 'F_{\\text{mag}}', name: 'Magnetic Pull Force', unit: 'N', description: 'Attractive mechanical force in Newtons across air gap pole area A_pole' },
          { symbol: 'A_{\\text{pole}}', name: 'Pole Face Cross-Sectional Area', unit: 'm²', description: 'Total air-gap contact area crossed by flux density B' },
          { symbol: '\\tau_{\\text{RL}}', name: 'Inductive RL Time Constant', unit: 's', description: 'Time for coil current to reach 63.2% of V/R' },
        ],
        engineeringNotes:
          'Notice that RL time constant is τ = L / R (Henries divided by Ohms), NOT L × R! Increasing series resistance R speeds up the current rise/fall time τ = L / R.',
        operatingAssumptions: [
          'Neglects iron reluctance relative to air gap for F_mag.',
        ],
        linkedCalculatorId: 'calc-ind-02-inductor-energy',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-ind-11-relay-time-constant-and-force',
        title: 'Worked Calculation 11: 24 V Industrial Relay Coil Current Ramp, Stored Energy & Holding Force',
        scenario:
          'A 24 VDC industrial contactor coil has DC resistance R_coil = 120 Ω and seated inductance L_seated = 0.60 H. Its iron armature has a total pole face area A_pole = 2.0 cm² (2.0 × 10⁻⁴ m²) operating at B = 0.90 T. Calculate: (a) steady-state coil current I_DC and electrical time constant τ = L/R, (b) stored magnetic energy E_L when seated, and (c) magnetic holding force F_mag in Newtons.',
        givenParameters: [
          { symbol: 'V_supply', value: '24.0', unit: 'VDC', description: 'Nominal coil excitation voltage' },
          { symbol: 'R_coil / L', value: '120 Ω / 0.60 H', unit: '', description: 'Coil DC resistance and seated inductance' },
          { symbol: 'A_pole / B', value: '2.0 cm² / 0.90 T', unit: '', description: 'Pole face area and gap flux density' },
        ],
        targetQuantity: 'I_DC (A), τ (ms), E_L (mJ), and F_mag (N)',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate steady-state current I_DC, time constant τ, and stored energy E_L',
            formulaLatex: 'I_{\\text{DC}} = \\frac{V}{R_{\\text{coil}}}, \\qquad \\tau = \\frac{L}{R_{\\text{coil}}}, \\qquad E_L = \\frac{1}{2} L I_{\\text{DC}}^2',
            substitutionLatex: 'I_{\\text{DC}} = \\frac{24}{120} = 0.200\\text{ A}, \\qquad \\tau = \\frac{0.60\\text{ H}}{120\\text{ }\\Omega} = 5.00\\text{ ms}, \\qquad E_L = 0.5 \\times 0.60 \\times (0.200)^2 = 12.0\\text{ mJ}',
            result: 'I_DC = 200 mA, τ = 5.0 ms (95% current in 3τ = 15 ms), E_L = 12.0 mJ',
            explanation: 'Coil current exponential rise i(t) = 0.20·(1 - e^(-t/5ms)) A reaches 95% in 15 ms.',
          },
          {
            stepNumber: 2,
            label: 'Calculate electromagnetic holding force across the pole faces',
            formulaLatex: 'F_{\\text{mag}} = \\frac{B^2 \\, A_{\\text{pole}}}{2 \\mu_0}',
            substitutionLatex: 'F_{\\text{mag}} = \\frac{(0.90\\text{ T})^2 \\times 2.0\\times 10^{-4}\\text{ m}^2}{2 \\times 4\\pi\\times 10^{-7}\\text{ H/m}} = 64.46\\text{ N}',
            result: 'F_mag = 64.5 N (≈ 6.57 kgf holding force)',
            explanation: 'A 0.90 T field across just 2 cm² generates 64.5 N of clamping force.',
          },
        ],
        finalAnswer: 'I_DC = 200 mA, τ = 5.0 ms, E_L = 12.0 mJ, Holding Force F_mag = 64.5 N',
        engineeringConclusion:
          'When this 24 V contactor turns off, all 12.0 mJ of magnetic energy must be safely dissipated in a flyback clamp.',
      },
    ],
    diagramIds: ['diag-ind-01-coil-magnetic-field', 'diag-ind-02-magnetic-flux-path-reluctance'],
    calculatorIds: ['calc-ind-02-inductor-energy', 'calc-ind-08-flux-density', 'calc-ind-12-lc-resonance'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: [
      'Coil Resistance R_coil (±10% at 20°C) & Pull-In / Drop-Out Voltage',
      'Motor Phase Inductance L_ph & Electrical Time Constant τ_e = L_ph / R_ph',
      'Wireless Power Coil Quality Factor Q & Shield Permeability',
    ],
    commonMistakes: [
      'Writing the RL time constant as R × L instead of τ = L / R.',
      'Driving a low-inductance coreless DC motor with a low-frequency 1 kHz PWM driver, resulting in massive triangular current ripple that demagnetizes the rotor magnets and cooks the brushes.',
    ],
    benchMeasurementTips: [
      'When capturing a solenoid pull-in current waveform on an oscilloscope, look for the distinct downward "dip/cusp" in current during the rising ramp—that dip marks the exact millisecond when the moving iron plunger strikes home and dL/dt spikes!',
    ],
    mentorPromptSuggestions: [
      'Explain why a solenoid current waveform shows a pronounced current dip right when the plunger seats, using V = iR + L(di/dt) + i(dL/dt).',
      'How do I design a peak-and-hold PWM driver for a 12 V automotive fuel injector or solenoid valve?',
    ],
  },

  // ==========================================================================
  // LESSON 12: PART 2E — PROTECTION, TRANSIENT CONTROL & EMI SUPPRESSION (APPS 54–60)
  // ==========================================================================
  {
    id: 'comp-ind-lesson-12',
    chapterId: 'comp-ch-03-inductors-transformers',
    categoryId: 'comp-cat-03-inductors-transformers',
    lessonNumber: 12,
    title: 'Protection, Inductive Kickback Suppression & EMI Ferrite Bead Engineering (Applications 54–60)',
    subtitle:
      'Why interrupting inductor current creates dangerous high voltage, comparing diode vs. diode+Zener vs. RCD flyback clamps on relay release time, EMI ferrite bead impedance Z(f) = R(f) + jX(f), and surge/noise filtering',
    estimatedMinutes: 34,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['linear-fixed-passive', 'voltage-clamping-protection'],
    canonicalSectionNumbers: [4, 6, 8, 9, 12],
    learningObjectives: [
      'Explain physically and mathematically why interrupting an inductive load’s current path produces a dangerous high-voltage transient, and design proper clamping networks.',
      'Prove why a plain antiparallel flyback diode slows down relay/solenoid drop-out time (τ = L / R_coil), causing relay contact welding, and how a Diode + Zener/TVS clamp restores fast release.',
      'Explain how an EMI ferrite bead acts as a frequency-dependent DISSIPATIVE resistor R(f) above its crossover frequency rather than a lossless reactive inductor, preventing high-Q PDN ringing.',
    ],
    prerequisiteLessonIds: ['comp-ind-lesson-11'],
    nextLessonId: 'comp-ind-lesson-13',
    tags: [
      'inductive kickback',
      'flyback diode',
      'zener relay clamp',
      'ferrite bead impedance',
      'common mode noise suppression',
      'differential mode noise suppression',
      'surge filtering inductor',
    ],
    sections: [
      {
        id: 'ind-l12-sec-01',
        heading: '1. Why Interrupting Inductor Current Generates Dangerous Voltage & How to Clamp It (Applications 54–55)',
        bodyParagraphs: [
          'When an inductor carries current I₀, its magnetic core contains stored energy E_L = ½·L·I₀² and magnetic flux linkage λ = L·I₀. If a transistor, MOSFET, or mechanical switch attempts to open the circuit instantaneously without providing an alternate current path, current is forced from I₀ to 0 in the tiny switch turn-off time Δt (or charges the tiny parasitic wiring capacitance C_p). By Faraday’s law V_L = L·(di/dt), the collapsing magnetic field induces whatever voltage is necessary to keep current i_L(0⁺) = i_L(0⁻) flowing—routinely generating -300 V to -2,500 V from a mere 12 V or 24 V coil! By conservation of energy (½·L·I₀² = ½·C_p·V_max²), peak unclamped voltage reaches V_max = I₀ · √(L / C_p).',
          'Engineers compare three classic inductive flyback clamping topologies (#54, #55): (1) Single Antiparallel Freewheeling Diode (e.g. 1N4007 or Schottky): Clamps switch voltage to V_supply + 0.7 V. Safe for the transistor, BUT because the diode clamping voltage is only 0.7 V, the inductor current decays very slowly at di/dt = -(I·R_coil + 0.7 V) / L with time constant τ = L / R_coil. In electromechanical relays, this slow current decay delays armature release by 5×–10×, causing the relay contacts to open slowly and WELD together under load! (2) Antiparallel Diode + Series Zener (or Unidirectional/Bidirectional TVS Diode): Allows the coil voltage to swing to V_Zener (e.g. 24 V or 36 V on a 24 V supply, keeping V_DS = 24 + 36 = 60 V safely below a 100 V MOSFET rating). Because di/dt = -(V_Zener + I·R_coil) / L is now 15×–30× larger, stored magnetic energy is dumped rapidly into the Zener and the relay snaps open cleanly in <2 ms! (3) Parallel Resistor or RC Snubber: Used across AC coils where unidirectional diodes cannot be placed.',
        ],
        engineeringCallout: {
          type: 'safety-warning',
          title: 'The Relay Contact-Welding Trap of Plain 1N4007 Flyback Diodes',
          text: 'Datasheets from major relay manufacturers (Omron, TE/Potter & Brumfield, Panasonic) explicitly warn that placing a plain rectifier diode across a relay coil increases contact opening time by 3× to 6× and reduces electrical contact life under high DC/motor loads by up to 80%! For fast, crisp contact opening, always use a Diode + Series Zener clamp or a TVS diode.',
        },
      },
      {
        id: 'ind-l12-sec-02',
        heading: '2. EMI Ferrite Beads, Common-Mode/Differential-Mode Noise & Surge Filtering (Applications 56–60)',
        bodyParagraphs: [
          'Application 56 (EMI Suppression Ferrite Beads): Beginners often mistake a chip ferrite bead (rated e.g. "600 Ω @ 100 MHz") for a regular inductor. A regular inductor is designed to be LOSSLESS (reactive +jX_L), which reflects high-frequency noise back to the source and can resonate violently with ceramic decoupling capacitors! An EMI Ferrite Bead is purposefully fabricated from a lossy NiZn/MnZn ferrite ceramic whose complex permeability µ = µ\' - jµ\'\' transitions above 10–30 MHz so that its impedance Z(f) = R(f) + jX_L(f) becomes predominantly RESISTIVE (R(f) ≫ X_L(f) at 100 MHz). Thus, a ferrite bead absorbs high-frequency RF noise and converts it into harmless micro-watts of heat rather than reflecting it!',
          'Crucial Ferrite Bead Design Trap: Just like power inductors, chip ferrite beads suffer severe DC Bias Saturation! Passing even 50% of a ferrite bead’s rated DC current (e.g. 500 mA through a 1 A bead) can saturate the tiny internal ferrite path and reduce its 100 MHz impedance from 600 Ω down to < 80 Ω! Furthermore, at lower frequencies (1–10 MHz) where the bead is still inductive (+jX_L), connecting it in series with an undamped low-ESR MLCC can create a high-Q LC resonant peak that AMPLIFIES switching noise.',
          'Applications 57–60 (Common-Mode Noise Suppression, Differential-Mode Noise Suppression, Surge di/dt Filtering & Ripple Reduction): Multi-stage EMI filters pair a high-permeability Common-Mode Choke (#57, attenuating asymmetrical noise to chassis ground alongside Class Y capacitors) with a gapped/powder Differential-Mode Choke (#58, #60, attenuating symmetrical line-to-neutral noise alongside Class X capacitors) and series surge inductance (#59) to limit lightning/ring-wave di/dt into downstream MOV/TVS protectors.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-ind-12-clamp-decay-bead',
        title: 'Inductive Clamp Current Decay Time & Ferrite Bead Complex Impedance',
        latex: 't_{\\text{decay}} = \\frac{L}{R_{\\text{coil}}}\\ln\\left(1 + \\frac{I_0 R_{\\text{coil}}}{V_{\\text{clamp}}}\\right) \\approx \\frac{L \\, I_0}{V_{\\text{clamp}} + \\frac{1}{2} I_0 R_{\\text{coil}}}, \\qquad Z_{\\text{bead}}(f) = R_{\\text{DC}} + R_{\\text{core}}(f) + jX_L(f)',
        plainText: 't_decay = (L / R_coil) * ln(1 + (I_0 * R_coil) / V_clamp)',
        variables: [
          { symbol: 't_{\\text{decay}}', name: 'Current Decay Time to Zero', unit: 's', description: 'Time required for inductor current to fall from I₀ to 0 A after switch opening' },
          { symbol: 'V_{\\text{clamp}}', name: 'Clamp Voltage Across Coil', unit: 'V', description: '0.7 V for plain diode vs. (V_Z + 0.7 V) for Diode + Zener clamp' },
          { symbol: 'R_{\\text{core}}(f)', name: 'Frequency-Dependent Ferrite Loss Resistance', unit: 'Ω', description: 'Dissipative resistive component of ferrite bead impedance at RF' },
        ],
        engineeringNotes:
          'Increasing V_clamp from 0.7 V (plain diode) to 24.7 V (24 V Zener + diode) cuts coil flux decay time by more than an order of magnitude!',
        operatingAssumptions: [
          'Constant inductance L during decay.',
        ],
        linkedCalculatorId: 'calc-ind-02-inductor-energy',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-ind-12-relay-clamp-comparison',
        title: 'Worked Calculation 12: Plain 1N4007 Diode vs. Diode + 24 V Zener Clamp Decay Time on a 24 V Relay',
        scenario:
          'Using the 24 V relay coil from Worked Calculation 11 (L = 0.60 H, R_coil = 120 Ω, I₀ = 0.20 A), calculate the exact time t_decay required for the coil current to decay to zero when clamped by: (a) a plain 1N4007 diode (V_clamp = 0.7 V), and (b) a 1N4007 diode in series with a 24 V Zener diode (V_clamp = 24.7 V). Verify that peak MOSFET drain voltage V_DS(max) stays below 60 V.',
        givenParameters: [
          { symbol: 'L / R_coil', value: '0.60 H / 120 Ω', unit: '', description: 'Relay coil inductance and resistance' },
          { symbol: 'I_0', value: '0.20', unit: 'A', description: 'Initial coil current at switch turn-off' },
          { symbol: 'V_clamp(A)', value: '0.7', unit: 'V', description: 'Plain silicon diode forward drop' },
          { symbol: 'V_clamp(B)', value: '24.7', unit: 'V', description: '24 V Zener + 0.7 V forward diode drop' },
        ],
        targetQuantity: 't_decay(Diode), t_decay(Diode+Zener), and V_DS(max)',
        steps: [
          {
            stepNumber: 1,
            label: 'Case A — Plain 1N4007 Antiparallel Diode (V_clamp = 0.7 V)',
            formulaLatex: 't_{\\text{decay,A}} = \\frac{L}{R_{\\text{coil}}}\\ln\\left(1 + \\frac{I_0 R_{\\text{coil}}}{V_{\\text{clamp,A}}}\\right)',
            substitutionLatex: 't_{\\text{decay,A}} = \\frac{0.60}{120}\\ln\\left(1 + \\frac{0.20 \\times 120}{0.7}\\right) = 5.0\\text{ ms} \\times \\ln(35.29) = 17.82\\text{ ms}',
            result: 't_decay(Plain Diode) = 17.8 ms (Sluggish contact release!)',
            explanation: 'Because 0.7 V opposes the decay only weakly, current circulates for 17.8 ms.',
          },
          {
            stepNumber: 2,
            label: 'Case B — 1N4007 + 24 V Zener Clamp (V_clamp = 24.7 V)',
            formulaLatex: 't_{\\text{decay,B}} = \\frac{L}{R_{\\text{coil}}}\\ln\\left(1 + \\frac{I_0 R_{\\text{coil}}}{V_{\\text{clamp,B}}}\\right), \\qquad V_{\\text{DS,max}} = V_{\\text{supply}} + V_{\\text{clamp,B}}',
            substitutionLatex: 't_{\\text{decay,B}} = 5.0\\text{ ms} \\times \\ln\\left(1 + \\frac{24}{24.7}\\right) = 5.0\\text{ ms} \\times 0.6789 = 3.39\\text{ ms}, \\qquad V_{\\text{DS,max}} = 24 + 24.7 = 48.7\\text{ V}',
            result: 't_decay(Diode + Zener) = 3.39 ms (5.25× faster!), V_DS(max) = 48.7 V (< 60 V)',
            explanation: 'Adding a 24 V Zener speeds up flux collapse by 5.25× while keeping MOSFET V_DS at a safe 48.7 V.',
          },
        ],
        finalAnswer: 'Plain Diode: t_decay = 17.8 ms | Diode + 24 V Zener: t_decay = 3.39 ms (5.25× faster release), V_DS(max) = 48.7 V',
        engineeringConclusion:
          'Use a Diode + Zener (or collector-to-ground TVS clamp) whenever driving power relays, contactors, solenoids, or fuel injectors.',
      },
    ],
    diagramIds: ['diag-ind-04-inductor-equivalent-circuit', 'diag-ind-13-lc-resonance-common-mode'],
    calculatorIds: ['calc-ind-02-inductor-energy', 'calc-ind-13-rlc-resonance'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: [
      'Ferrite Bead Impedance Z at 100 MHz (Ω) & R(f) / X(f) Crossover Curves',
      'Ferrite Bead Impedance Derating vs. DC Bias Current',
      'Common-Mode Choke Impedance Z_CM(f) & Rated Current',
    ],
    commonMistakes: [
      'Selecting a ferrite bead based solely on its "600 Ω @ 100 MHz" zero-bias headline without checking the DC bias derating curve at actual load current.',
      'Connecting a high-Q ferrite bead directly into a low-ESR ceramic capacitor on a fast-transient digital rail without a parallel damping resistor or bulk electrolytic ESR, creating a 2 MHz PDN ringing spike.',
    ],
    benchMeasurementTips: [
      'Probe the MOSFET drain and relay contact simultaneously on a 2-channel oscilloscope during turn-off to verify both safe V_DS clamping and crisp, bounce-free contact separation.',
    ],
    mentorPromptSuggestions: [
      'How do I damp an LC resonance between a ferrite bead and a 10 µF MLCC on a sensitive PLL analog supply rail?',
      'Compare a freewheeling diode across the coil vs. a single unidirectional TVS diode from MOSFET drain to ground.',
    ],
  },

  // ==========================================================================
  // LESSON 13: SYSTEMATIC SELECTION WORKFLOW & READING MANUFACTURER DATASHEETS
  // ==========================================================================
  {
    id: 'comp-ind-lesson-13',
    chapterId: 'comp-ch-03-inductors-transformers',
    categoryId: 'comp-cat-03-inductors-transformers',
    lessonNumber: 13,
    title: 'Systematic Inductor & Transformer Selection Guide & Reading Real Manufacturer Datasheets',
    subtitle:
      'Step-by-step BOM selection methodology across SMPS, EMI, Audio, and RF; distinguishing I_sat (10%/20%/30% ΔL drop) from I_rms (40°C ΔT), interpreting A_L, DC bias roll-off curves, and voltage ratings',
    estimatedMinutes: 32,
    difficulty: 'Professional',
    deviceClassificationsCovered: ['linear-fixed-passive', 'nonlinear-dependent-passive'],
    canonicalSectionNumbers: [7, 11, 12, 16],
    learningObjectives: [
      'Distinguish between Saturation Current (I_sat, magnetic flux limit governed by I_pk) and Temperature-Rise Current (I_rms, thermal copper loss limit governed by I_rms) on commercial datasheets.',
      'Interpret manufacturer L vs. I_DC curves, Steinmetz core-loss curves, and self-heating ΔT curves without inventing datasheet specifications.',
      'Execute the 8-step magnetic component selection checklist for any circuit topology.',
    ],
    prerequisiteLessonIds: ['comp-ind-lesson-12'],
    nextLessonId: 'comp-ind-lesson-14',
    tags: [
      'inductor datasheet',
      'saturation current Isat',
      'rms current Irms',
      'inductance roll-off curve',
      'inductor selection guide',
      'transformer selection guide',
    ],
    sections: [
      {
        id: 'ind-l13-sec-01',
        heading: '1. Reading Commercial Power Inductor Datasheets: I_sat vs. I_rms & ΔL% Definitions',
        bodyParagraphs: [
          'Every commercial power inductor datasheet (Würth Elektronik WE-PD/WE-MAPI, Coilcraft XAL/XEL/SER, TDK VLS/SPM, Bourns SRP, Murata LQH) specifies two completely independent current ratings that must NEVER be confused:',
          '(1) Saturation Current (I_sat): The DC (or peak instantaneous) current at which the core’s incremental inductance L drops by a specified percentage (typically ΔL/L₀ = -10%, -20%, or -30%) below its zero-bias initial value L₀. CRITICAL ENGINEERING RULE: I_sat is a MAGNETIC FLUX limit that must be compared against the worst-case PEAK instantaneous current I_pk (including startup inrush, high-line ripple, and transient overload), NOT average current! Furthermore, always check whether the vendor defines I_sat at a 10% drop or a 30% drop, and check the 100°C curve for ferrite cores.',
          '(2) Temperature-Rise / Thermal Current (I_rms or I_temp): The continuous DC or RMS current that causes the inductor’s surface temperature to rise by a specified ΔT (universally ΔT = +40°C, or occasionally +20°C) above ambient due to I_rms²·DCR copper Joule heating alone (measured at DC with zero AC core loss!). In a real high-frequency switching converter, total temperature rise is driven by BOTH I_rms²·R_AC copper loss AND AC core loss P_core(f_s, ΔB), so you must derate I_rms accordingly.',
        ],
        engineeringCallout: {
          type: 'design-rule',
          title: 'The Golden Rule of Inductor Current Sizing',
          text: 'Always verify BOTH inequalities simultaneously: (1) Peak Current Check: I_pk(worst-case) ≤ 0.80 × I_sat(at 100°C); and (2) Thermal RMS Check: I_L,rms ≤ 0.80 × I_rms(rated ΔT=40°C). In low-ripple high-current buck converters, I_rms is usually the limiting factor; in high-ripple boost or flyback converters, I_sat is almost always the limiting factor!',
        },
      },
      {
        id: 'ind-l13-sec-02',
        heading: '2. The 8-Step Engineering Selection Checklist for Inductors and Transformers',
        bodyParagraphs: [
          'Step 1 — Define Circuit Role & Topology: Energy-storage switching inductor (Buck/Boost/SEPIC), coupled energy-storage inductor (Flyback), true isolation transformer (Forward/Bridge/Mains), EMI noise absorber (Ferrite Bead / CMC), or high-Q resonant tank (RF/Audio).',
          'Step 2 — Calculate Required Inductance L (or Turns Ratio n and L_m): Size L for 20%–40% ripple ratio at nominal operating conditions, and verify inductance at peak bias current using the L(I_DC) roll-off curve.',
          'Step 3 — Compute Worst-Case Currents (I_DC, ΔI_L, I_pk, I_rms): Evaluate at V_in(max) for Buck, V_in(min) for Boost/Flyback, and maximum load + current-limit threshold.',
          'Step 4 — Select Core Material & Shielding Architecture: Choose molded metal-composite (soft saturation, compact, shielded) or gapped MnZn ferrite (lowest AC core loss) for SMPS; nanocrystalline/high-µ MnZn for Common-Mode Chokes; C0G-paired air/NiZn for RF; air/silicon-steel for audio crossovers.',
          'Step 5 — Verify DCR, AC Winding Loss (Skin/Proximity) & Core Loss: Ensure total power dissipation P_tot = P_cu(DC) + P_cu(AC) + P_core keeps peak component temperature T_amb + ΔT well below the insulation class limit (Class B = 130°C, Class F = 155°C, Class H = 180°C) and below the ferrite thermal-runaway trough (~100°C).',
          'Step 6 — Check Self-Resonant Frequency (SRF) & Parasitic Capacitance: Ensure f_SRF ≥ 10 × f_sw for power inductors so switching harmonics are not bypassed by inter-winding capacitance C_p.',
          'Step 7 — Verify Voltage Rating & Dielectric Isolation: Even low-voltage inductors have a Maximum Terminal Switching Voltage rating (turn-to-turn enamel & core-to-terminal breakdown, typically 50 V–200 V on molded composite parts where the conductive iron-alloy body touches the coil!). For isolated transformers, verify IEC 62368-1 creepage, clearance, and 3 kV–4 kV hipot.',
          'Step 8 — PCB Layout & Mechanical Orientation: Keep sensitive high-impedance feedback traces, op-amp inputs, and crystal oscillators away from inductor magnetic flux paths; never pour a solid ground plane loop directly underneath an unshielded inductor or transformer where eddy currents can induce losses.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-ind-13-powder-rolloff',
        title: 'Incremental Inductance Roll-Off & Thermal Derating Verification',
        latex: 'I_{\\text{pk,max}} = I_{\\text{DC,max}} + \\frac{V_{\\text{on}} D}{2 \\, L(I_{\\text{pk}}) \\, f_s} \\le 0.80 \\, I_{\\text{sat}}(100^\\circ\\text{C}), \\qquad T_{\\text{hotspot}} = T_{\\text{amb}} + 40^\\circ\\text{C}\\left(\\frac{I_{\\text{rms}}}{I_{\\text{rms,rated}}}\\right)^2 + R_\\theta P_{\\text{core}}',
        plainText: 'I_pk_max <= 0.80 * I_sat(100C); T_hotspot = T_amb + 40 * (I_rms / I_rms_rated)^2 + R_theta * P_core',
        variables: [
          { symbol: 'L(I_{\\text{pk}})', name: 'Bias-Derated Incremental Inductance', unit: 'H', description: 'Actual inductance at peak current I_pk from datasheet roll-off curve' },
          { symbol: 'T_{\\text{hotspot}}', name: 'Estimated Winding Hotspot Temperature', unit: '°C', description: 'Operating temperature combining ambient, I²R copper heating, and AC core loss' },
        ],
        engineeringNotes:
          'When inductance drops by 20% at peak current (L(I_pk) = 0.80·L₀), ripple current ΔI_L increases by 1/0.80 = +25%!',
        operatingAssumptions: [
          'Free-air natural convection PCB mounting.',
        ],
        linkedCalculatorId: 'calc-ind-15-saturation-margin',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-ind-13-datasheet-selection-audit',
        title: 'Worked Calculation 13: Auditing Three Candidate SMD Inductors for a 12 V → 3.3 V, 5.0 A Buck Converter',
        scenario:
          'A 12 V → 3.3 V, 5.0 A synchronous buck converter operates at f_s = 500 kHz inside an industrial enclosure at T_amb = 70°C. Required nominal inductance is L = 3.3 µH. Evaluate three 3.3 µH candidate inductors: Candidate A (Unshielded Ferrite Drum: I_sat = 4.2 A, I_rms = 5.5 A, DCR = 22 mΩ), Candidate B (Shielded Ferrite: I_sat = 6.5 A at 25°C / 5.1 A at 100°C, I_rms = 5.2 A, DCR = 18 mΩ), and Candidate C (Molded Metal Composite 7050 size: I_sat = 9.5 A soft-sat, I_rms = 7.5 A, DCR = 9.5 mΩ, Max Terminal Voltage = 40 V). Select the correct part and prove why the others fail.',
        givenParameters: [
          { symbol: 'V_in / V_out / I_out', value: '12 V / 3.3 V / 5.0 A', unit: '', description: 'Buck operating point at f_s = 500 kHz' },
          { symbol: 'L', value: '3.3', unit: 'µH', description: 'Selected nominal inductance' },
          { symbol: 'T_amb', value: '70', unit: '°C', description: 'Maximum internal enclosure ambient temperature' },
        ],
        targetQuantity: 'ΔI_L, I_pk, I_rms, and Pass/Fail audit of Candidates A, B, and C',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate exact operating ΔI_L, I_pk, and I_rms (accounting for 20% inductance roll-off)',
            formulaLatex: 'D = \\frac{3.3}{12} = 0.275, \\qquad \\Delta I_L = \\frac{(12 - 3.3)\\times 0.275}{3.3\\times 10^{-6} \\times 500\\times 10^3} = 1.45\\text{ A}, \\qquad I_{\\text{pk}} = 5.0 + \\frac{1.45}{2} = 5.725\\text{ A}',
            substitutionLatex: 'I_{\\text{rms}} = \\sqrt{5.0^2 + \\frac{1.45^2}{12}} = 5.017\\text{ A}',
            result: 'ΔI_L = 1.45 A, I_pk = 5.73 A, I_rms = 5.02 A',
            explanation: 'At 5.0 A DC load, instantaneous peak current reaches 5.73 A every cycle (and >6.5 A during current-limit transients).',
          },
          {
            stepNumber: 2,
            label: 'Audit Candidates A, B, and C against I_pk = 5.73 A, I_rms = 5.02 A, and T_amb = 70°C',
            formulaLatex: '\\text{Candidate C: } \\Delta T_{\\text{cu}} \\approx 40^\\circ\\text{C}\\left(\\frac{5.02}{7.5}\\right)^2 = 17.9^\\circ\\text{C} \\implies T_{\\text{part}} \\approx 70 + 18 + 6\\text{ (core)} = 94^\\circ\\text{C}',
            substitutionLatex: 'I_{\\text{sat,C}} = 9.5\\text{ A} > 1.25 \\times 5.73\\text{ A (7.16 A)} \\implies \\text{PASS}',
            result: 'Reject A (I_sat = 4.2 A < 5.73 A); Reject B (100°C I_sat = 5.1 A < 5.73 A); Select Candidate C!',
            explanation:
              'Candidate A saturates immediately. Candidate B looks safe at 25°C (I_sat = 6.5 A) but saturates at 70°C ambient + self-heating where its ferrite I_sat drops to 5.1 A! Candidate C passes all magnetic, thermal, and voltage limits.',
          },
        ],
        finalAnswer: 'Select Candidate C (3.3 µH Molded Composite, I_sat = 9.5 A, I_rms = 7.5 A, DCR = 9.5 mΩ, T_part ≈ 94°C)',
        engineeringConclusion:
          'Never select a ferrite inductor whose 25°C I_sat barely exceeds I_pk—at elevated ambient temperature, ferrite B_sat drops by ~20%–25%, pushing the inductor into saturation!',
      },
    ],
    diagramIds: ['diag-ind-03-bh-curve-hysteresis', 'diag-ind-11-inductor-saturation-waveform'],
    calculatorIds: ['calc-ind-04-buck-inductance', 'calc-ind-07-peak-rms-current', 'calc-ind-15-saturation-margin'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: [
      'Saturation Current I_sat (10% vs. 30% ΔL drop, 25°C vs. 100°C)',
      'Temperature-Rise Current I_rms (ΔT = 40°C)',
      'Maximum Terminal Operating Voltage (for Molded Metal-Composite Inductors)',
    ],
    commonMistakes: [
      'Using a low-voltage molded metal-composite SMD inductor (rated for 25 V–40 V max across terminals because the coil is pressed directly inside conductive iron-alloy powder) in a 100 V–400 V boost or PFC circuit, causing terminal-to-core dielectric breakdown!',
    ],
    benchMeasurementTips: [
      'Always verify the inductor’s current waveform at the converter’s maximum operating ambient temperature (using a thermal chamber or controlled hot-air gun) and maximum input voltage.',
    ],
    mentorPromptSuggestions: [
      'Why do molded metal-alloy composite inductors have a strict maximum terminal voltage rating (often 25 V to 50 V), whereas gapped ferrite bobbin inductors can withstand hundreds of volts?',
      'How do I read a Micrometals or Magnetics Inc. powder-core DC bias permeability roll-off curve?',
    ],
  },

  // ==========================================================================
  // LESSON 14: COMPLETE PRACTICAL MAGNETIC CIRCUIT DESIGN EXAMPLES
  // ==========================================================================
  {
    id: 'comp-ind-lesson-14',
    chapterId: 'comp-ch-03-inductors-transformers',
    categoryId: 'comp-cat-03-inductors-transformers',
    lessonNumber: 14,
    title: 'Practical Magnetic Circuit Design Examples: Buck, Boost, Flyback & EMI Filters',
    subtitle:
      'Complete schematics, component values, design assumptions, step-by-step calculations, expected oscilloscope waveforms, and troubleshooting for practical inductor and transformer circuits',
    estimatedMinutes: 36,
    difficulty: 'Advanced',
    deviceClassificationsCovered: ['linear-fixed-passive', 'nonlinear-dependent-passive'],
    canonicalSectionNumbers: [8, 9, 11, 12],
    learningObjectives: [
      'Synthesize complete, production-ready magnetic designs for a 12 V → 5 V / 4 A Buck stage, a 5 V → 24 V Boost stage, an isolated Flyback stage with RCD clamp, and a two-stage Differential/Common-Mode EMI filter.',
      'Calculate primary RCD snubber component values (R_clamp, C_clamp) to safely absorb transformer leakage inductance energy ½·L_leak·I_pk².',
      'Predict exact oscilloscope node voltages and current slopes for bench verification.',
    ],
    prerequisiteLessonIds: ['comp-ind-lesson-13'],
    nextLessonId: 'comp-ind-lesson-15',
    tags: [
      'buck circuit design',
      'boost circuit design',
      'flyback rcd clamp design',
      'emi filter design',
      'common mode choke circuit',
    ],
    sections: [
      {
        id: 'ind-l14-sec-01',
        heading: '1. Design Example A (Buck Stage) & Design Example B (Boost Stage)',
        bodyParagraphs: [
          'Design Example A — 12 V to 5.0 V @ 4.0 A Buck Converter at f_s = 400 kHz: (1) Duty cycle D = 5 / 12 = 0.4167; (2) Target 30% ripple ΔI_L = 0.30 × 4.0 A = 1.20 A; (3) Required L = (12 - 5) × 0.4167 / (1.20 × 400 kHz) = 6.08 µH → select standard L = 6.8 µH shielded molded composite inductor (actual ΔI_L = 1.07 A, I_pk = 4.54 A, I_rms = 4.01 A, select I_sat ≥ 6.5 A, DCR ≤ 15 mΩ). Expected bench waveform: V_sw switches cleanly between 0 V and 12 V at 41.7% duty; inductor current is a continuous triangle ramping between 3.46 A and 4.54 A.',
          'Design Example B — 5.0 V to 24.0 V @ 0.50 A Boost Converter at f_s = 500 kHz (η = 88%): (1) Duty cycle D = 1 - 5/24 = 0.7917; (2) Average input/inductor current I_L,avg = 0.50 / [(1 - 0.7917) × 0.88] = 2.73 A; (3) Target 30% ripple ΔI_L = 0.82 A → required L = (5.0 × 0.7917) / (0.82 × 500 kHz) = 9.65 µH → select L = 10 µH (I_pk = 3.14 A, select I_sat ≥ 4.5 A, DCR ≤ 25 mΩ). Notice why low DCR is mandatory here: at D = 0.792, 1/(1-D)² = 23.1, so a 25 mΩ DCR reflects as 0.58 Ω of effective output impedance!',
        ],
      },
      {
        id: 'ind-l14-sec-02',
        heading: '2. Design Example C (Flyback RCD Leakage Snubber) & Design Example D (Two-Stage CMC/DMC EMI Filter)',
        bodyParagraphs: [
          'Design Example C — Sizing the Primary RCD Clamp for a 65 kHz Flyback Transformer: In our Lesson 7 Flyback transformer (V_in,max = 375 VDC, N_p : N_s = 29 : 4 = 7.25, V_out = 12 V, V_RO = 90.6 V, L_p = 420 µH, I_pk = 1.45 A), suppose measured shorted-secondary leakage inductance is L_leak = 6.5 µH (1.55% of L_p). With a 650 V primary MOSFET, we set maximum drain voltage to V_DS(max) = 520 V (20% safety derating), which leaves a maximum clamp voltage above V_in,max of V_clamp = 520 V - 375 V = 145 V (which is 54.4 V above V_RO = 90.6 V). The power transferred into the clamp resistor is P_clamp = ½ · L_leak · I_pk² · f_s · [V_clamp / (V_clamp - V_RO)] = 0.5 × 6.5 µH × 1.45² × 65 kHz × [145 / (145 - 90.6)] = 0.444 W × 2.665 = 1.18 W → select R_clamp = V_clamp² / P_clamp = 145² / 1.18 = 17.8 kΩ (use 18 kΩ, 3 W flameproof metal-oxide resistor) and C_clamp = 2.2 nF, 1 kV polypropylene/ceramic!',
          'Design Example D — Two-Stage Input EMI Filter (150 kHz–30 MHz): Combines a 10 mH nanocrystalline Common-Mode Choke (L_CM = 10 mH, leakage inductance L_DM ≈ 80 µH) with two 2.2 nF Y2 capacitors (setting common-mode corner frequency f_c,CM = 1 / [2π√(10 mH × 4.4 nF)] = 24.0 kHz) and two 470 nF X2 capacitors (setting differential-mode corner frequency f_c,DM = 1 / [2π√(80 µH × 470 nF)] = 26.0 kHz), providing >45 dB attenuation at the 150 kHz CISPR 22 / EN 55032 conducted-emissions start frequency.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-ind-14-rcd-emi',
        title: 'Flyback RCD Clamp Resistor Sizing & Common-Mode EMI Filter Corner Frequency',
        latex: 'R_{\\text{clamp}} = \\frac{V_{\\text{clamp}}(V_{\\text{clamp}} - V_{\\text{RO}})}{\\frac{1}{2} L_{\\text{leak}} I_{\\text{pk}}^2 f_s}, \\qquad f_{c,\\text{CM}} = \\frac{1}{2\\pi\\sqrt{L_{\\text{CM}} (2 C_Y)}}, \\qquad f_{c,\\text{DM}} = \\frac{1}{2\\pi\\sqrt{L_{\\text{DM}} C_X}}',
        plainText: 'R_clamp = V_clamp * (V_clamp - V_RO) / (0.5 * L_leak * I_pk^2 * f_s)',
        variables: [
          { symbol: 'V_{\\text{clamp}}', name: 'RCD Clamp Capacitor Voltage', unit: 'V', description: 'Voltage across C_clamp above V_in (must exceed reflected voltage V_RO)' },
          { symbol: 'V_{\\text{RO}}', name: 'Reflected Secondary Voltage', unit: 'V', description: '(N_p / N_s) · (V_out + V_F)' },
          { symbol: 'L_{\\text{CM}}, L_{\\text{DM}}', name: 'Common-Mode & Differential-Mode Inductances', unit: 'H', description: 'Choke inductances seen by common-mode vs. differential-mode noise' },
        ],
        engineeringNotes:
          'If V_clamp is set too close to V_RO, the factor V_clamp/(V_clamp - V_RO) explodes because the RCD clamp steals magnetising energy meant for the secondary! Aim for V_clamp ≈ 1.5 × V_RO.',
        operatingAssumptions: [
          'C_clamp is large enough that clamp voltage ripple ΔV_clamp ≪ V_clamp.',
        ],
        linkedCalculatorId: 'calc-ind-12-lc-resonance',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-ind-14-emi-filter-design',
        title: 'Worked Calculation 14: Designing a Common-Mode & Differential-Mode Choke EMI Filter for 150 kHz CISPR Compliance',
        scenario:
          'An SMPS switching at f_s = 130 kHz needs ≥ 40 dB of common-mode and differential-mode attenuation at 150 kHz. Using safety capacitors C_Y = 2.2 nF (two Y2 caps to earth, so 2C_Y = 4.4 nF) and C_X = 0.47 µF (X2 line-to-neutral), calculate the common-mode inductance L_CM and differential-mode inductance L_DM required to place both filter corner frequencies at f_c = 15.0 kHz (one full decade below 150 kHz for -40 dB second-order attenuation).',
        givenParameters: [
          { symbol: 'f_c', value: '15.0', unit: 'kHz', description: 'Target LC corner frequency (10× below 150 kHz)' },
          { symbol: '2·C_Y', value: '4.4', unit: 'nF', description: 'Total common-mode Y2 capacitance to earth' },
          { symbol: 'C_X', value: '470', unit: 'nF', description: 'Differential-mode X2 capacitance' },
        ],
        targetQuantity: 'L_CM (mH) and L_DM (µH)',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate required Common-Mode Choke inductance L_CM',
            formulaLatex: 'L_{\\text{CM}} = \\frac{1}{(2\\pi f_c)^2 (2 C_Y)}',
            substitutionLatex: 'L_{\\text{CM}} = \\frac{1}{(2\\pi \\times 15000)^2 \\times 4.4\\times 10^{-9}} = 25.59\\text{ mH}',
            result: 'Select standard L_CM = 27 mH common-mode choke',
            explanation: 'Because safety leakage current limits 2C_Y to 4.4 nF, L_CM must be large (27 mH), requiring a high-permeability nanocrystalline or MnZn toroid.',
          },
          {
            stepNumber: 2,
            label: 'Calculate required Differential-Mode Inductance L_DM',
            formulaLatex: 'L_{\\text{DM}} = \\frac{1}{(2\\pi f_c)^2 C_X}',
            substitutionLatex: 'L_{\\text{DM}} = \\frac{1}{(2\\pi \\times 15000)^2 \\times 470\\times 10^{-9}} = 239.5\\text{ }\\mu\\text{H}',
            result: 'L_DM = 240 µH (achieved via CMC leakage inductance (~1% of 27 mH = 270 µH) or a discrete powder choke)',
            explanation: 'A sectioned-bobbin 27 mH CMC naturally provides ~250 µH of leakage inductance, fulfilling L_DM without an extra component!',
          },
        ],
        finalAnswer: 'L_CM = 27 mH, L_DM = 240 µH (f_c = 15 kHz, providing -40 dB attenuation at 150 kHz)',
        engineeringConclusion:
          'Sectioned-bobbin common-mode chokes intentionally leverage ~1% leakage inductance to serve as the differential-mode inductor alongside the X2 capacitor.',
      },
    ],
    diagramIds: [
      'diag-ind-05-buck-converter-current-paths',
      'diag-ind-06-boost-converter-current-paths',
      'diag-ind-07-flyback-coupled-inductor',
      'diag-ind-13-lc-resonance-common-mode',
    ],
    calculatorIds: [
      'calc-ind-04-buck-inductance',
      'calc-ind-05-boost-inductance',
      'calc-ind-12-lc-resonance',
    ],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: [
      'Leakage Inductance L_leak & Coupling Coefficient k',
      'Common-Mode vs. Differential-Mode Insertion Loss (dB vs. MHz)',
    ],
    commonMistakes: [
      'Using a fast-recovery or standard silicon diode in a high-voltage flyback RCD clamp when an ultrafast/standard recovery balance is needed (too fast a diode can cause severe high-frequency ringing; use a controlled recovery diode like UF4007 or FR107 with a small series damping resistor).',
    ],
    benchMeasurementTips: [
      'Measure primary MOSFET V_DS at highest input line voltage AND full overload / startup conditions to guarantee V_DS(peak) never exceeds 85%–90% of MOSFET BV_DSS.',
    ],
    mentorPromptSuggestions: [
      'Walk me through designing an Active Clamp Flyback (ACF) vs. a passive RCD-clamped Flyback.',
      'How do I use a Line Impedance Stabilization Network (LISN) and spectrum analyzer to separate common-mode from differential-mode conducted EMI?',
    ],
  },

  // ==========================================================================
  // LESSON 15: PART 10 — TESTING, 10 INSTRUMENTS & 9 MAGNETIC FAILURE MODES
  // ==========================================================================
  {
    id: 'comp-ind-lesson-15',
    chapterId: 'comp-ch-03-inductors-transformers',
    categoryId: 'comp-cat-03-inductors-transformers',
    lessonNumber: 15,
    title: 'Bench Testing, 10 Measurement Instruments & 9 Magnetic Failure Modes (Part 10)',
    subtitle:
      'Testing inductors and transformers with DMM, LCR bridge, ESR meter, oscilloscope, function generator, Blue-Ring Q tester, impedance analyser, current probe, thermal camera & Megohmmeter; why DC resistance alone NEVER proves a coil is healthy, and all 9 failure modes',
    estimatedMinutes: 36,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['linear-fixed-passive', 'nonlinear-dependent-passive'],
    canonicalSectionNumbers: [12, 13, 14],
    learningObjectives: [
      'Explain why a Digital Multimeter (DMM) DC resistance measurement CANNOT establish that an inductor or transformer is healthy (the Shorted-Turn Trap).',
      'Apply all 10 measurement instruments—including the Oscilloscope/Ring-Tester damped Q oscillation test—to detect shorted turns, core saturation, open windings, and insulation breakdown.',
      'Diagnose and prevent all 9 physical inductor and transformer failure modes.',
    ],
    prerequisiteLessonIds: ['comp-ind-lesson-14'],
    nextLessonId: 'comp-ind-lesson-16',
    tags: [
      'inductor testing',
      'transformer testing',
      'shorted turn test',
      'ring tester Q test',
      'lcr meter Ls Lp',
      'core saturation hook',
      'insulation tester megger',
      'coil whine magnetostriction',
    ],
    sections: [
      {
        id: 'ind-l15-sec-01',
        heading: '1. Why DC Resistance (DCR) Alone Cannot Establish That an Inductor or Transformer Is Healthy',
        bodyParagraphs: [
          'A very common beginner mistake when repairing a dead SMPS, motor, or power board is measuring an inductor or transformer winding with a Digital Multimeter (DMM) in Ohms mode, seeing a low resistance (e.g. 0.4 Ω or 2.5 Ω), and declaring the magnetic component "good." In reality, a DMM only verifies DC continuity (detecting a completely broken/open wire) and gross winding resistance!',
          'Why DCR fails completely on the #1 killer of high-frequency transformers and inductors—a Single Shorted Turn: Suppose a 100-turn flyback primary winding has a nominal DC resistance of 1.00 Ω. Overheating or a voltage spike causes the thin polyurethane enamel insulation between Turn #42 and Turn #43 to pinhole and short together. How much does the DC resistance change? Only 1 turn out of 100 is bypassed, so DCR drops from 1.00 Ω to 0.99 Ω—a 1% change that is completely invisible on a DMM! Yet magnetically, that single shorted turn acts as a 1-turn secondary winding with a dead short across it! By transformer action, the shorted turn opposes all changes in magnetic flux, collapsing the primary inductance L_p by 80%–95%, dropping the quality factor Q to ~1, and causing the primary MOSFET to explode on the very first switching pulse!',
          'Similarly, a cracked ferrite core or a thermally aged/saturated core has zero effect on DC copper resistance (DCR reads 100% normal), even though inductance L has collapsed by 75%!',
        ],
        engineeringCallout: {
          type: 'measurement-tip',
          title: 'How to Instantly Detect a Single Shorted Turn: The Ring Tester & LCR Q-Factor Test',
          text: 'Two bench tests immediately catch a single shorted turn: (1) Ring Tester (or Function Generator + Scope): Shock-excite the winding in parallel with a known film capacitor (e.g. 10 nF) using a narrow pulse. A healthy high-Q inductor or transformer produces 8 to 25 clean, slowly decaying sinusoidal rings. If EVEN ONE turn is shorted (on ANY winding of the transformer!), the shorted turn absorbs the magnetic energy on the first half-cycle, collapsing the waveform to 1 or 2 heavily damped thuds! (2) LCR Meter at 100 kHz: Measure inductance L_s and Quality Factor Q (or Dissipation Factor D = 1/Q); a shorted turn causes L_s to plummet and D to spike.',
        },
      },
      {
        id: 'ind-l15-sec-02',
        heading: '2. Complete Guide to All 10 Magnetic Testing Instruments & Methods',
        bodyParagraphs: [
          '1. Digital Multimeter (DMM): Verifies winding continuity (detects open windings), checks DC resistance (using 4-wire Kelvin mode or nulled leads for sub-ohm DCR), and confirms high DC resistance (>20 MΩ) between isolated primary and secondary windings.',
          '2. LCR Meter (100 Hz to 100 kHz): Measures Series Inductance (L_s, used for low-impedance power inductors < 100 µH) or Parallel Inductance (L_p, used for high-impedance chokes/transformers > 10 mH), Quality Factor Q, and AC series resistance R_s. Always match the datasheet test frequency (typically 100 kHz, 0.1–1.0 Vrms)! Measuring open-circuit primary gives magnetising inductance L_m; shorting all secondaries gives leakage inductance L_leak.',
          '3. In-Circuit ESR Meter (100 kHz low-voltage pulse): While designed for capacitors, a 100 kHz ESR meter reads |Z| = √(R_s² + (2πfL)²); a healthy ≥50 µH inductor reads "open / >30 Ω" at 100 kHz, whereas a shorted inductor reads <1 Ω.',
          '4. Oscilloscope & 5. Function Generator: Applying a current-limited rectangular voltage pulse V_pulse across the inductor in series with a 1.0 Ω current-sense resistor lets you measure true large-signal inductance from the current ramp slope (L = V_L / (di/dt)) AND spot the exact current I_sat where the linear ramp hooks sharply upward into core saturation!',
          '6. Ring Tester (Flyback/Inductor Q Ring Counter): Counts free LC decay oscillations to spot a single shorted turn in-circuit or out-of-circuit.',
          '7. Impedance Analyser / Vector Network Analyser (VNA): Sweeps |Z(f)| and phase θ(f) from 100 Hz to >500 MHz to extract L(f), R_AC(f), parasitic capacitance C_p, and Self-Resonant Frequency (SRF).',
          '8. Current Probe (Hall-Effect DC/AC Clamp or High-Bandwidth Rogowski/CT): Captures live converter inductor current waveforms (I_DC, ΔI_L, I_pk, saturation hooks) without breaking high-current PCB copper planes.',
          '9. Thermal Camera / Fine-Wire Thermocouple: Maps core vs. winding hotspot temperatures under full load to catch air-gap fringing eddy heating or core thermal runaway.',
          '10. Insulation Resistance Tester / Megohmmeter (500 VDC / 1000 VDC, Trained Operators Only): Applies controlled high DC voltage between isolated primary windings, secondary windings, and core/chassis (with component removed from sensitive low-voltage semiconductors!) to verify >100 MΩ–1 GΩ insulation integrity and detect moisture or charred bobbin tracking.',
        ],
      },
      {
        id: 'ind-l15-sec-03',
        heading: '3. The 9 Physical Failure Modes of Inductors and Transformers',
        bodyParagraphs: [
          '(1) Open Winding: Thermal fusing of fine magnet wire, mechanical vibration fatigue at the rigid solder termination pad, or corrosive flux eating through thin copper wire. Symptom: Infinite Ω on DMM, zero output voltage.',
          '(2) Shorted Turns (Inter-Turn or Layer-to-Layer Enamel Breakdown): Caused by thermal overload melting polyurethane/polyester-imide wire enamel, sharp winding crossovers, or un-snubbed dV/dt voltage spikes. Symptom: Normal DCR on DMM, but L drops by >80%, ring test fails (≤1–2 rings), and switching transistor fails immediately.',
          '(3) Core Saturation: Caused by excessive load current, loss of feedback control, high ambient temperature lowering ferrite B_sat, or flux walking. Symptom: Upward shark-fin current hook on scope, blown MOSFET/fuse.',
          '(4) Excessive Heating (Core & Copper Thermal Runaway): Caused by excessive ΔB core loss, skin/proximity AC copper loss, air-gap fringing flux cutting solid wire, or powdered-iron organic binder thermal aging. Symptom: Discolored/blistered bobbin, burnt varnish smell, T > 130°C.',
          '(5) Primary-to-Secondary Insulation Failure: Breakdown of inter-winding tape or creepage path due to lightning surges, corona partial discharge, or conductive dust/moisture. Symptom: Hipot / Megohmmeter breakdown; lethal safety hazard.',
          '(6) Incorrect Inductance (Cracked Core or Shifted Air Gap): Dropping a board or thermal shock cracks the brittle ceramic ferrite core or loosens the core clamp tape, introducing an unintended air gap in the outer legs. Symptom: DCR is normal, ring Q is high, but inductance L is 40%–80% lower than nominal!',
          '(7) Excessive Leakage Inductance: Poor winding geometry (non-interleaved windings, excessive margin spacing). Symptom: Huge V_DS ringing spike at MOSFET turn-off, overheating RCD clamp resistor.',
          '(8) Mechanical Damage: Cracked SMD drum flange, lifted heavy inductor pads from mechanical shock without RTV silicone staking adhesive.',
          '(9) Audible Vibration (Magnetostriction & Lorentz Coil Whine): When converter switching frequency, burst/PFM light-load frequency, or subharmonic loop oscillation falls in the 20 Hz–20 kHz human hearing band, Lorentz forces between turns and core magnetostriction cause the core halves and wires to vibrate audibly. Mitigated by vacuum varnish impregnation, zero-magnetostriction Sendust/composite cores, epoxy bonding, or ultrasonic PFM clamping (>25 kHz).',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-ind-15-pulse-test-srf',
        title: 'Oscilloscope Large-Signal Pulse Inductance & Ring-Tester Capacitance Extraction',
        latex: 'L_{\\text{pulse}} = \\frac{V_{\\text{pulse}}}{di/dt} = \\frac{V_{\\text{pulse}} \\cdot \\Delta t}{\\Delta I}, \\qquad L_{\\text{ring}} = \\frac{1}{(2\\pi f_{\\text{ring}})^2 C_{\\text{test}}}, \\qquad Q_{\\text{ring}} \\approx \\pi \\, N_{\\text{rings(to } 37\\%)}',
        plainText: 'L_pulse = V_pulse * dt / dI; L_ring = 1 / ((2 * pi * f_ring)^2 * C_test)',
        variables: [
          { symbol: 'L_{\\text{pulse}}', name: 'Large-Signal Incremental Inductance', unit: 'H', description: 'Inductance measured from oscilloscope V_pulse and current ramp slope ΔI/Δt' },
          { symbol: 'f_{\\text{ring}}', name: 'Damped Free-Oscillation Frequency', unit: 'Hz', description: 'Frequency of LC ring-down waveform with parallel test capacitor C_test' },
          { symbol: 'N_{\\text{rings(to } 37\\%)}}', name: 'Cycles to Decay to 1/e (37%) Amplitude', unit: 'cycles', description: 'Number of oscillation cycles before envelope decays to 37% of initial peak' },
        ],
        engineeringNotes:
          'Counting the number of cycles N_1/e required for the ring envelope to decay to 37% of its initial peak gives a direct measurement of tank Quality Factor: Q ≈ π · N_1/e!',
        operatingAssumptions: [
          'Underdamped LC ring circuit (Q > 2).',
        ],
        linkedCalculatorId: 'calc-ind-06-inductor-ripple-current',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-ind-15-pulse-saturation-and-ring-test',
        title: 'Worked Calculation 15: Bench Pulse-Saturation Test & Ring-Tester Diagnosis of a Suspect Inductor',
        scenario:
          'An engineer tests an unmarked SMD power inductor on the bench using two methods: (Test 1 — Ring Test): Placing a known C_test = 10.0 nF film capacitor in parallel with the inductor produces a clean damped oscillation at f_ring = 225.1 kHz whose envelope takes 6.5 cycles to decay to 37% (1/e) of initial amplitude. (Test 2 — Large-Signal Pulse Test): Applying a 10.0 V rectangular pulse across the inductor shows a linear current ramp of ΔI = 3.0 A in Δt = 15.0 µs, followed by a sudden steepening to ΔI = 3.0 A in just Δt = 2.5 µs above 4.2 A. Calculate nominal L, Q, and the saturation current I_sat.',
        givenParameters: [
          { symbol: 'C_test', value: '10.0', unit: 'nF', description: 'Parallel reference film capacitor' },
          { symbol: 'f_ring', value: '225.1', unit: 'kHz', description: 'Measured ring-down frequency' },
          { symbol: 'N_1/e', value: '6.5', unit: 'cycles', description: 'Ring cycles to 37% amplitude' },
          { symbol: 'V_pulse', value: '10.0', unit: 'V', description: 'Applied DC pulse voltage' },
        ],
        targetQuantity: 'L_nominal (µH), Q_ring, I_sat (A), and L_saturated (µH)',
        steps: [
          {
            stepNumber: 1,
            label: 'Extract small-signal inductance L and Quality Factor Q from Ring Test',
            formulaLatex: 'L = \\frac{1}{(2\\pi f_{\\text{ring}})^2 C_{\\text{test}}}, \\qquad Q \\approx \\pi N_{1/e}',
            substitutionLatex: 'L = \\frac{1}{(2\\pi \\times 225.1\\times 10^3)^2 \\times 10.0\\times 10^{-9}} = 49.99\\text{ }\\mu\\text{H}, \\qquad Q \\approx \\pi \\times 6.5 = 20.4',
            result: 'L_nominal = 50.0 µH, Q = 20.4 (No shorted turns!)',
            explanation: '20.4 Q-factor confirms the winding is free of shorted turns.',
          },
          {
            stepNumber: 2,
            label: 'Extract large-signal inductance and saturation knee from Pulse Test',
            formulaLatex: 'L_{\\text{linear}} = \\frac{V_{\\text{pulse}} \\Delta t_1}{\\Delta I_1}, \\qquad L_{\\text{sat}} = \\frac{V_{\\text{pulse}} \\Delta t_2}{\\Delta I_2}',
            substitutionLatex: 'L_{\\text{linear}} = \\frac{10.0\\text{ V} \\times 15.0\\text{ }\\mu\\text{s}}{3.0\\text{ A}} = 50.0\\text{ }\\mu\\text{H}, \\qquad L_{\\text{sat}} = \\frac{10.0\\text{ V} \\times 2.5\\text{ }\\mu\\text{s}}{3.0\\text{ A}} = 8.33\\text{ }\\mu\\text{H}',
            result: 'Linear L = 50.0 µH up to I_sat = 4.2 A; above 4.2 A, L collapses by 83% to 8.3 µH!',
            explanation: 'The sharp 6× increase in current slope at 4.2 A pinpoints the core saturation knee I_sat = 4.2 A.',
          },
        ],
        finalAnswer: 'Nominal L = 50.0 µH (Q = 20.4, healthy winding), Saturation Knee I_sat = 4.2 A (where L collapses to 8.3 µH)',
        engineeringConclusion:
          'Combining a low-power LC ring test with a current-limited pulse ramp test characterizes any unknown inductor’s L, Q, and I_sat on the bench.',
      },
    ],
    diagramIds: [
      'diag-ind-04-inductor-equivalent-circuit',
      'diag-ind-11-inductor-saturation-waveform',
    ],
    calculatorIds: [
      'calc-ind-06-inductor-ripple-current',
      'calc-ind-12-lc-resonance',
      'calc-ind-15-saturation-margin',
    ],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: [
      'LCR Test Frequency & Mode (L_s vs. L_p)',
      'Quality Factor Q & Dissipation Factor D',
      'Dielectric Withstand / Insulation Resistance (MΩ at 500 VDC)',
    ],
    commonMistakes: [
      'Assuming a transformer is healthy because all windings measure normal DC resistance on a multimeter (missing a single shorted turn that destroys the SMPS MOSFET).',
      'Applying a 500 V or 1000 V Megohmmeter insulation tester to a transformer while it is still soldered onto a PCB connected to low-voltage microcontrollers or optocouplers!',
    ],
    benchMeasurementTips: [
      'If a flyback transformer fails the ring test while soldered in-circuit, temporarily lift the secondary rectifier diodes first—a shorted secondary Schottky diode looks identical to a shorted transformer turn on an in-circuit primary ring test!',
    ],
    mentorPromptSuggestions: [
      'Why does a shorted secondary rectifier diode make the primary winding of a transformer fail a ring test in-circuit?',
      'How do I build a simple, safe 5 V pulse-saturation tester using a 555 timer, a logic-level MOSFET, and a 0.1 Ω sense resistor?',
    ],
  },

  // ==========================================================================
  // LESSON 16: PARTS 11 & 12 — 12 SAFE LABS & CONNECTION TO 12 ACADEMY HARDWARE PROJECTS
  // ==========================================================================
  {
    id: 'comp-ind-lesson-16',
    chapterId: 'comp-ch-03-inductors-transformers',
    categoryId: 'comp-cat-03-inductors-transformers',
    lessonNumber: 16,
    title: 'Inductors & Transformers in Real Hardware Systems & 12 Safe Practical Laboratories (Parts 11 & 12)',
    subtitle:
      'Connecting magnetic engineering to XL4016 Buck, PC SMPS, Laptop Chargers, Bench PSU, Boost/Flyback modules, Arduino, ESP32, STM32, DIY Multimeter, Sensors & Motor Drivers; plus 12 safe low-voltage lab experiments',
    estimatedMinutes: 38,
    difficulty: 'Professional',
    deviceClassificationsCovered: [
      'linear-fixed-passive',
      'nonlinear-dependent-passive',
      'electromechanical',
    ],
    canonicalSectionNumbers: [13, 14, 15, 17, 18, 19],
    learningObjectives: [
      'Map every magnetic component across our 12 Academy hardware projects, strictly distinguishing verified board/IC specifications from typical circuit implementations.',
      'Execute all 12 safe, low-voltage (<24 V SELV) bench experiments covering current ramps, X_L, RL transients, flyback clamping, buck ripple, saturation, air vs. ferrite cores, safe low-voltage AC transformer turns ratio/regulation, LC resonance, and common-mode chokes.',
      'Calculate H-bridge and FOC motor driver PWM current ripple ΔI_max = V_bus / (4·L_phase·f_PWM) and size external series chokes for low-inductance slotless motors.',
      'Apply mandatory laboratory safety rules by using enclosed Class-2 low-voltage AC wall adapters (9–12 VAC) instead of raw 120V/230V AC mains for student transformer experiments.',
    ],
    prerequisiteLessonIds: ['comp-ind-lesson-15'],
    nextLessonId: null,
    tags: [
      'xl4016 buck inductor',
      'pc smps magnetics',
      'laptop charger flyback',
      'bench power supply transformer',
      'arduino relay flyback',
      'esp32 rfc matching',
      'stm32 vdda ferrite bead',
      'motor driver h-bridge',
    ],
    sections: [
      {
        id: 'ind-l16-sec-01',
        heading: '1. Connection to All 12 Existing Academy Hardware Projects (Verified vs. Typical Specs)',
        bodyParagraphs: [
          '1. XL4016 DC-DC Buck Converter Module: [Verified IC Spec]: XLSEMI XL4016 switches at a fixed f_s = 180 kHz (±20%, 144–216 kHz) and is rated in the XLSEMI XL4016 datasheet for a 12 A load current with a 14 A switch current limit. [Typical Module Implementation]: Commercial XL4016 modules are commonly run at up to about 8 A — that 8 A figure is a module-level thermal derating, NOT the IC rating. Commercial boards use a toroidal Sendust (Fe-Si-Al, black or blue/green coating, µ_r ≈ 60) or Iron-Powder (yellow/white core, #26 material) inductor of L ≈ 47 µH to 68 µH wound with dual parallel AWG 18/19 magnet wires. Engineering lesson: Cheap clone modules using yellow-white #26 powdered-iron cores suffer high 180 kHz core loss and can enter thermal aging above 5 A; upgrading to a Sendust (Kool Mµ) toroid drops core temperature by 25°C!',
          '2. Desktop PC ATX SMPS: [Typical Architecture]: Contains five distinct magnetic stages: (a) Input EMI Common-Mode Chokes (two high-µ toroids) + X/Y caps; (b) Active PFC Boost Inductor (Sendust or gapped ferrite core operating at 65–100 kHz, 390 VDC bus); (c) Main Isolation Transformer (ER35/ETD39 MnZn ferrite operating in Two-Switch Forward or Half-Bridge LLC Resonant topology); (d) Standby 5 V_SB Flyback Transformer (EE16/EE19 gapped ferrite); and (e) Secondary coupled output storage inductor (in group-regulated forward supplies) or DC-DC buck inductors on the +3.3 V / +5 V rails.',
          '3. Laptop AC-DC Chargers (65 W–100 W): [Typical Architecture]: Use a compact Planar or RM/PQ gapped ferrite Active-Clamp Flyback or Quasi-Resonant Flyback transformer with Triple-Insulated Wire (TIW) secondary and copper foil Faraday shield, preceded by a compact nanocrystalline common-mode choke.',
          '4. Linear Bench Power Supply: [Typical Architecture]: Uses a 50/60 Hz laminated EI or Toroidal step-down isolation transformer (often with multi-tap secondary windings switched by relays to reduce linear pass-transistor dissipation at low output voltages).',
          '5. Boost Converters (MT3608 / XL6009 modules) & 6. Flyback Converters (UC3842/3843 modules): [Verified IC Specs]: MT3608 switches at 1.2 MHz (using a 4.7 µH–22 µH shielded SMD ferrite inductor); XL6009 switches at 400 kHz (typically using a 33 µH–47 µH drum/shielded inductor or 1:1 coupled inductor in SEPIC mode).',
          '7. Arduino Uno R3, 8. ESP32 DevKit, 9. STM32 Blue Pill, 10. DIY Multimeter, 11. Sensor Conditioning & 12. Motor Drivers: [Verified Board Designs]: Arduino Uno R3 uses a BLM21 chip ferrite bead to isolate USB VBUS noise; ESP32 RF matching network uses a precision high-Q 0402 wirewound/thin-film inductor (typically ~1.6–2.4 nH in a Pi-match) at 2.4 GHz; STM32 analog reference VDDA uses a chip ferrite bead + 1 µF/10 nF MLCC Pi-filter (requiring damping care to avoid ADC reference ringing); DIY Multimeter uses a low-noise shielded inductor in its isolated DC-DC display/backlight supply; Inductive Sensor Conditioning interfaces LVDT/eddy coils via synchronous demodulation; and H-Bridge / Stepper / BLDC Motor Drivers (L298N, DRV8825, FOC inverters) rely directly on motor phase inductance L_ph = V_bus·D(1-D)/(ΔI·f_pwm) to smooth PWM switching into low-ripple phase current.',
        ],
      },
      {
        id: 'ind-l16-sec-02',
        heading: '2. Overview of the 12 Safe Low-Voltage Practical Laboratory Experiments (Part 11)',
        bodyParagraphs: [
          'All 12 hands-on laboratory experiments (detailed with full BOMs, schematics, calculations, and verification tables in the "Hardware Projects" tab of this chapter) are strictly engineered for safe extra-low voltage (< 24 V DC or isolated 9–12 VAC Class-2 wall adapter):',
          'Lab 1: Observe an inductor’s linear current ramp di/dt = V/L using a 5 V pulsed source and 1 Ω current-sense shunt. Lab 2: Measure inductive reactance X_L = 2πfL across 1 kHz–100 kHz. Lab 3: Build a low-voltage RL step-response and phase-shift circuit (τ = L/R). Lab 4: Observe magnetic energy storage (½LI²) and inductive flyback clamping (plain diode vs. Diode+Zener). Lab 5: Build and probe a low-voltage 12 V → 5 V buck converter stage. Lab 6: Measure inductor ripple current ΔI_L and observe the CCM-to-DCM transition as load resistance varies. Lab 7: Safely observe core saturation (the upward shark-fin current hook) using a current-limited 5 V pulse generator on a small ferrite toroid. Lab 8: Wind and compare an air-core coil vs. a ferrite-core coil of identical turn count. Lab 9: Measure transformer turns ratio, polarity dots, and phase using a safe isolated 12 VAC Class-2 wall adapter (NEVER raw AC mains!). Lab 10: Measure transformer secondary load regulation and copper loss drop. Lab 11: Build a high-Q LC resonant tank circuit and measure f₀ and Q. Lab 12: Measure common-mode vs. differential-mode attenuation of a dual-winding choke.',
        ],
        engineeringCallout: {
          type: 'safety-warning',
          title: 'Mandatory Laboratory Safety Rule: Never Connect Beginners to Raw 120V/230V AC Mains',
          text: 'Do NOT wire bare 120 VAC or 230 VAC mains cords to breadboards or open transformer terminals in student laboratories! For all transformer experiments (Labs 9 and 10), use a UL/CE-listed enclosed Class-2 AC-to-AC wall adapter (e.g., 9 VAC or 12 VAC output at 500 mA–1 A) as your safe, galvanically isolated low-voltage 50/60 Hz AC excitation source.',
        },
      },
    ],
    equations: [
      {
        id: 'eq-ind-16-motor-pwm-ripple',
        title: 'H-Bridge / FOC Motor Driver Phase Current Ripple & VDDA Ferrite Filter Damping',
        latex: '\\Delta I_{\\text{motor,max}} = \\frac{V_{\\text{bus}}}{4 \\, L_{\\text{phase}} \\, f_{\\text{PWM}}}\\text{ (at } D = 50\\%\\text{)}, \\qquad R_{\\text{damp,VDDA}} \\approx \\sqrt{\\frac{L_{\\text{bead}}}{C_{\\text{MLCC}}}}',
        plainText: 'DeltaI_motor_max = V_bus / (4 * L_phase * f_PWM); R_damp = sqrt(L_bead / C_MLCC)',
        variables: [
          { symbol: '\\Delta I_{\\text{motor,max}}', name: 'Maximum Peak-to-Peak Motor Phase Ripple', unit: 'A', description: 'Occurs at 50% PWM duty cycle (zero speed holding torque in bipolar H-bridge)' },
          { symbol: 'L_{\\text{phase}}', name: 'Motor Winding Phase Inductance', unit: 'H', description: 'Terminal-to-terminal phase inductance' },
          { symbol: 'f_{\\text{PWM}}', name: 'Motor Driver PWM Frequency', unit: 'Hz', description: 'Typically 20 kHz–50 kHz (above audible range)' },
        ],
        engineeringNotes:
          'In a bipolar H-bridge motor driver, worst-case ripple ΔI = V_bus / (4·L_phase·f_PWM) occurs at D = 0.50 (stall/zero speed). If L_phase is very small, increase f_PWM or add series filter inductors.',
        operatingAssumptions: [
          'Continuous Conduction Mode in motor winding.',
        ],
        linkedCalculatorId: 'calc-ind-06-inductor-ripple-current',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-ind-16-motor-driver-pwm-sizing',
        title: 'Worked Calculation 16: Sizing PWM Frequency & Series Choke for a Low-Inductance 24 V BLDC Motor Driver',
        scenario:
          'A 24 V DC bus H-bridge drives a high-speed slotless motor with phase inductance L_phase = 60 µH and rated current I_rated = 3.0 A. (a) Calculate the peak-to-peak ripple current ΔI_max at f_PWM = 20 kHz without external chokes; (b) calculate the series filter inductance L_ext needed to limit ΔI_max to 0.60 A (20% of I_rated) at f_PWM = 40 kHz.',
        givenParameters: [
          { symbol: 'V_bus', value: '24.0', unit: 'V', description: 'Motor driver DC supply rail' },
          { symbol: 'L_phase', value: '60', unit: 'µH', description: 'Internal motor winding inductance' },
          { symbol: 'f_PWM(1) / f_PWM(2)', value: '20 / 40', unit: 'kHz', description: 'Initial vs. upgraded PWM switching frequency' },
        ],
        targetQuantity: 'ΔI_max(20 kHz, no choke) and required external choke L_ext at 40 kHz',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate uncompensated ripple current at 20 kHz',
            formulaLatex: '\\Delta I_{\\max,1} = \\frac{V_{\\text{bus}}}{4 \\, L_{\\text{phase}} \\, f_{\\text{PWM,1}}}',
            substitutionLatex: '\\Delta I_{\\max,1} = \\frac{24.0\\text{ V}}{4 \\times 60\\times 10^{-6}\\text{ H} \\times 20\\times 10^3\\text{ Hz}} = 5.00\\text{ A}_{\\text{pp}}',
            result: 'ΔI_max = 5.00 A_pp (167% of rated current — severe rotor heating!)',
            explanation: 'With only 60 µH of internal inductance, 20 kHz PWM creates a massive 5 A ripple current even at zero net torque.',
          },
          {
            stepNumber: 2,
            label: 'Calculate total inductance L_tot required at 40 kHz for ΔI_max = 0.60 A',
            formulaLatex: 'L_{\\text{tot}} = \\frac{V_{\\text{bus}}}{4 \\, \\Delta I_{\\text{target}} \\, f_{\\text{PWM,2}}}, \\qquad L_{\\text{ext}} = L_{\\text{tot}} - L_{\\text{phase}}',
            substitutionLatex: 'L_{\\text{tot}} = \\frac{24.0}{4 \\times 0.60 \\times 40\\times 10^3} = 250\\text{ }\\mu\\text{H} \\implies L_{\\text{ext}} = 250 - 60 = 190\\text{ }\\mu\\text{H}',
            result: 'Add two 100 µH (or one 220 µH) 4.5 A low-DCR series motor chokes',
            explanation: 'Increasing f_PWM to 40 kHz and adding 190–220 µH of external series inductance reduces ripple current by >8×.',
          },
        ],
        finalAnswer: 'Uncompensated @ 20 kHz: ΔI = 5.00 A_pp | With f_PWM = 40 kHz + L_ext = 220 µH: ΔI = 0.536 A_pp',
        engineeringConclusion:
          'Slotless and coreless motors have almost no iron in their magnetic path (L_phase < 100 µH) and always require high PWM frequencies (40–100 kHz) and/or external series output inductors.',
      },
    ],
    diagramIds: [
      'diag-ind-05-buck-converter-current-paths',
      'diag-ind-09-transformer-dot-convention',
      'diag-ind-11-inductor-saturation-waveform',
      'diag-ind-13-lc-resonance-common-mode',
    ],
    calculatorIds: [
      'calc-ind-04-buck-inductance',
      'calc-ind-09-transformer-turns-ratio',
      'calc-ind-12-lc-resonance',
    ],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: [
      'Inductor Core Material & Loss Profile (Sendust vs. Iron Powder #26)',
      'Transformer Class-2 Safety Isolation Rating',
    ],
    commonMistakes: [
      'Using an un-isolated mains autotransformer or raw mains cord for beginner transformer turns-ratio labs instead of a safe Class-2 low-voltage AC wall adapter.',
    ],
    benchMeasurementTips: [
      'Open the "Hardware Projects" tab in this chapter to follow the complete 12-experiment step-by-step laboratory manual.',
    ],
    mentorPromptSuggestions: [
      'How do I identify whether the toroidal inductor on my XL4016 or LM2596 module is low-loss Sendust vs. cheap #26 powdered iron by its color code and thermal behavior?',
      'Walk me through Lab 7 (observing core saturation safely with a current-limited 5 V pulse generator).',
    ],
  },
];
