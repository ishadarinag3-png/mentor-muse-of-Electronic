import type { ComponentLesson } from '../../types';

export const RESISTOR_LESSONS_PART_2: readonly ComponentLesson[] = [
  // ==========================================================================
  // LESSON 9: COMMUNICATION, RF TERMINATION & AUDIO ATTENUATOR NETWORKS
  // ==========================================================================
  {
    id: 'comp-res-lesson-09',
    chapterId: 'comp-ch-01-resistors',
    categoryId: 'comp-cat-01-resistors',
    lessonNumber: 9,
    title: 'Communication, RF Termination & Audio Attenuator Networks',
    subtitle: 'Characteristic impedance matching (50 Ω RF, 75 Ω video, 120 Ω CAN / RS-485), series source damping, and Pi/T/Bridged-T decibel pads',
    estimatedMinutes: 25,
    difficulty: 'Advanced',
    deviceClassificationsCovered: ['linear-fixed-passive'],
    canonicalSectionNumbers: [6, 8],
    learningObjectives: [
      'Explain transmission-line wave reflection (Γ = (Z_L - Z_0)/(Z_L + Z_0)) and why termination resistors must match characteristic impedance Z_0.',
      'Apply 50 Ω RF termination, 75 Ω coax video termination, 120 Ω differential CAN / RS-485 bus termination, and high-speed clock series source damping (22 Ω–33 Ω).',
      'Calculate symmetrical Pi-pad and T-pad resistive attenuators for a desired attenuation in decibels (dB) while maintaining constant input and output impedance Z_0.',
    ],
    prerequisiteLessonIds: ['comp-res-lesson-01', 'comp-res-lesson-04'],
    nextLessonId: 'comp-res-lesson-10',
    tags: ['rf termination', '50 ohm', '120 ohm can', 'rs-485 termination', 'impedance matching', 'audio attenuator', 'pi pad'],
    sections: [
      {
        id: 'res-l09-s1',
        heading: '1. Transmission-Line Termination: Eliminating Signal Reflections',
        bodyParagraphs: [
          'Whenever signal rise time t_r is shorter than about twice the one-way propagation delay t_pd of a cable or PCB trace, the conductor no longer behaves as a lumped node—it acts as a distributed transmission line with characteristic impedance Z_0 = √(L\'/C\'). If a wave traveling down a Z_0 line reaches an open or mismatched load impedance Z_L, a fraction Γ = (Z_L - Z_0)/(Z_L + Z_0) reflects back toward the transmitter, causing ringing, overshoot, double-clocking, and eye-diagram closure.',
          'Connecting a precision non-inductive termination resistor R_T = Z_0 across the far end of the transmission line yields Γ = 0: all incident wave energy is absorbed cleanly without reflection.',
        ],
        keyBullets: [
          'CAN Bus (ISO 11898) & RS-485 Differential Twisted Pair: Z_0 = 120 Ω. Requires one 120 Ω resistor across CAN_H and CAN_L at EACH of the two physical ends of the trunk cable (two 120 Ω resistors in parallel measure 60 Ω DC across the quiescent bus).',
          'RF & Microwave Coaxial / Microstrip Systems: Z_0 = 50 Ω. Uses low-parasitic thin-film SMD (0402/0603) or AlN flange resistors.',
          'Broadcast Video & Cable Coax (RG-6 / RG-59): Z_0 = 75 Ω.',
          'High-Speed Single-Ended CMOS Clocks (SPI, RMII, SDRAM): Series Source Termination places R_s = Z_0 - R_out (typically 22 Ω to 33 Ω) right at the driver output pin to damp reflections without burning DC power.',
        ],
      },
      {
        id: 'res-l09-s2',
        heading: '2. Symmetrical Pi-Pad and T-Pad Matched Attenuators',
        bodyParagraphs: [
          'In RF chains and professional audio interfaces, a simple 2-resistor voltage divider cannot be used to reduce signal amplitude because it alters the source and load impedance seen by filters, mixers, and amplifiers. Instead, a 3-resistor symmetrical Pi-pad (two shunt resistors R_p and one series resistor R_s) or T-pad reduces power by a specified decibel ratio A_dB while presenting an exact impedance Z_0 at both input and output ports.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-res-16-reflection-coeff',
        title: 'Voltage Reflection Coefficient & Return Loss',
        latex: '\\Gamma = \\frac{Z_L - Z_0}{Z_L + Z_0}, \\quad \\text{VSWR} = \\frac{1 + |\\Gamma|}{1 - |\\Gamma|}, \\quad \\text{RL}_{\\text{dB}} = -20 \\log_{10}|\\Gamma|',
        plainText: 'Gamma = (Z_L - Z_0) / (Z_L + Z_0)',
        variables: [
          { symbol: '\\Gamma', name: 'Voltage Reflection Coefficient', unit: '—', description: 'Ratio of reflected wave voltage to incident wave voltage (-1 to +1)' },
          { symbol: 'Z_0', name: 'Characteristic Line Impedance', unit: 'Ω', description: '50 Ω (RF), 75 Ω (Video), 120 Ω (CAN/RS-485)' },
          { symbol: 'Z_L', name: 'Load Termination Impedance', unit: 'Ω', description: 'Termination resistor at line end' },
        ],
        engineeringNotes: 'When Z_L = Z_0, Γ = 0 (zero reflection) and VSWR = 1.0.',
        operatingAssumptions: ['Lossless or low-loss uniform transmission line.'],
      },
      {
        id: 'eq-res-17-pi-attenuator',
        title: 'Symmetrical Pi-Pad Matched Attenuator Synthesis',
        latex: 'K = 10^{A_{\\text{dB}} / 20}, \\quad R_p = Z_0 \\frac{K + 1}{K - 1}, \\quad R_s = Z_0 \\frac{K^2 - 1}{2K}',
        plainText: 'K = 10^(dB/20); R_p = Z_0 * (K + 1)/(K - 1); R_s = Z_0 * (K^2 - 1)/(2*K)',
        variables: [
          { symbol: 'A_{\\text{dB}}', name: 'Desired Attenuation', unit: 'dB', description: 'Signal reduction in decibels (positive value)' },
          { symbol: 'K', name: 'Linear Voltage Attenuation Ratio', unit: 'V/V', description: 'Ratio V_in / V_out = 10^(A_dB / 20)' },
          { symbol: 'R_p', name: 'Input and Output Shunt Resistors', unit: 'Ω', description: 'Shunt arms of the Pi network' },
          { symbol: 'R_s', name: 'Series Bridging Resistor', unit: 'Ω', description: 'Center series arm of the Pi network' },
        ],
        engineeringNotes: 'Both source and load ports must be terminated in Z_0 for exact attenuation and matching.',
        operatingAssumptions: ['Purely resistive non-inductive resistors up to operating frequency.'],
        linkedCalculatorId: 'calc-res-07-series-parallel-network',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-res-09-6db-50ohm-pi-pad',
        title: 'Designing a 6.0 dB Matched 50 Ω RF Pi-Pad Attenuator',
        scenario: 'Design a symmetrical 6.0 dB Pi-pad attenuator for a 50 Ω RF spectrum analyzer input to reduce signal voltage by half (K = 1.9953 ≈ 2.0) while maintaining a 50 Ω impedance match at both ports.',
        givenParameters: [
          { symbol: 'Z_0', value: '50.0', unit: 'Ω', description: 'System characteristic impedance' },
          { symbol: 'A_{\\text{dB}}', value: '6.0', unit: 'dB', description: 'Target attenuation' },
        ],
        targetQuantity: 'Linear voltage ratio K, shunt resistors R_p, and series resistor R_s',
        steps: [
          {
            stepNumber: 1,
            label: 'Convert 6.0 dB attenuation to linear voltage ratio K',
            formulaLatex: 'K = 10^{6.0 / 20}',
            substitutionLatex: 'K = 10^{0.300} = 1.9953',
            result: 'K = 1.9953',
            explanation: '6.02 dB corresponds to an exact 2:1 voltage attenuation (4:1 power attenuation).',
          },
          {
            stepNumber: 2,
            label: 'Calculate shunt resistors R_p and series resistor R_s',
            formulaLatex: 'R_p = 50 \\frac{1.9953 + 1}{1.9953 - 1}, \\quad R_s = 50 \\frac{1.9953^2 - 1}{2 \\times 1.9953}',
            substitutionLatex: 'R_p = 50 \\times 3.009 = 150.5\\,\\Omega, \\quad R_s = 50 \\times 0.747 = 37.35\\,\\Omega',
            result: 'R_p = 150 Ω (E24/E96), R_s = 37.4 Ω (E96 1%)',
            explanation: 'Checking input impedance: R_p || (R_s + (R_p || 50 Ω)) = 150.5 || (37.35 + (150.5 || 50)) = 150.5 || (37.35 + 37.53) = 150.5 || 74.88 = 50.0 Ω!',
          },
        ],
        finalAnswer: 'R_p1 = R_p2 = 150 Ω, R_s = 37.4 Ω (E96 1% thin-film)',
        engineeringConclusion: 'Use 0402 or 0603 thin-film resistors to minimize parasitic inductance above 100 MHz.',
      },
    ],
    diagramIds: ['diag-res-02-voltage-divider-loaded'],
    calculatorIds: ['calc-res-07-series-parallel-network'],
    linkedAppCalculatorFormulaIds: ['voltage_divider'],
    linkedWorkbenchPresetIds: ['dc-voltage-divider'],
    datasheetFocusParameters: ['Parasitic Inductance (< 1 nH)', 'Thin-Film Tolerance (±0.5% / ±1%)'],
    commonMistakes: [
      'Installing 120 Ω termination resistors on EVERY node of a 10-node CAN bus instead of only at the two physical ends (ten 120 Ω resistors in parallel load the bus down to 12 Ω and overload the CAN transceivers!).',
      'Using spiral-cut axial or wirewound resistors for 50 Ω RF termination, where series inductance ruins the impedance match above a few megahertz.',
    ],
    benchMeasurementTips: [
      'To troubleshoot a CAN bus quickly with power off, measure resistance between CAN_H and CAN_L with a DMM: 60 Ω indicates two valid 120 Ω end terminations; 120 Ω means one end termination is missing or broken; < 40 Ω means extra terminations are mistakenly enabled.',
    ],
    mentorPromptSuggestions: [
      'Explain split termination on a CAN bus (two 60 Ω resistors in series with a 4.7 nF center-tap capacitor to GND) and how it suppresses common-mode EMI.',
    ],
  },

  // ==========================================================================
  // LESSON 10: FIXED RESISTOR TECHNOLOGIES
  // ==========================================================================
  {
    id: 'comp-res-lesson-10',
    chapterId: 'comp-ch-01-resistors',
    categoryId: 'comp-cat-01-resistors',
    lessonNumber: 10,
    title: 'Fixed Resistor Technologies: Carbon, Metal Film, Oxide, Wirewound & Foil',
    subtitle: 'Internal construction, spiral laser trimming, inductance trade-offs, noise index, pulse survival, and Bulk Metal Foil ultra-precision stability',
    estimatedMinutes: 25,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['linear-fixed-passive'],
    canonicalSectionNumbers: [3, 5, 7],
    learningObjectives: [
      'Compare the internal construction, tolerance, TCR, excess noise, and pulse energy handling of Carbon Composition, Carbon Film, Metal Film, Metal Oxide, Thick Film, Thin Film, Wirewound, and Bulk Metal Foil resistors.',
      'Explain how helical spiral cutting sets nominal resistance while introducing parasitic inductance in axial film and standard wirewound resistors.',
      'Select non-inductive Ayrton–Perry wirewound resistors when high pulse power and low inductance are simultaneously required.',
    ],
    prerequisiteLessonIds: ['comp-res-lesson-01', 'comp-res-lesson-02'],
    nextLessonId: 'comp-res-lesson-11',
    tags: ['carbon film', 'metal film', 'metal oxide', 'wirewound', 'thick film', 'thin film', 'metal foil', 'non-inductive Ayrton-Perry'],
    sections: [
      {
        id: 'res-l10-s1',
        heading: '1. Film Technologies: Thick Film vs. Thin Film vs. Metal Oxide',
        bodyParagraphs: [
          'Over 90% of resistors on modern PCBs are Thick-Film SMD Chip Resistors manufactured by screen-printing a Ruthenium Dioxide (RuO2) glass-frit paste (cermet) onto a 96% alumina (Al2O3) ceramic substrate and firing at ~850°C. Thick film is inexpensive and rugged, but its granular glass-metal matrix exhibits higher TCR (±100 to ±200 ppm/°C for standard series — the full spread across thick-film series reaches ±250 ppm/°C, as the comparison table shows, and the worked example below uses ±200 ppm/°C as a standard-series value) and higher 1/f excess current noise due to microscopic particle-to-particle contact potentials.',
          'Thin-Film Resistors sputter a uniform, atomically homogeneous layer (50 nm–250 nm thick) of Nichrome (NiCr) or Tantalum Nitride (TaN) onto alumina under vacuum, followed by photolithographic patterning and laser trimming. Thin film achieves tight tolerances (±0.05% to ±0.1%), low TCR (±5 to ±25 ppm/°C), and ultra-low excess noise—making it the standard for precision analog, instrumentation, and audio stages.',
          'Metal Oxide Film (tin oxide SnO2 doped with antimony) withstands much higher operating temperatures (up to 235°C–250°C) and momentary voltage surges than metal film, making it the preferred choice for power supply snubbers and flameproof safety applications.',
        ],
      },
      {
        id: 'res-l10-s2',
        heading: '2. Wirewound (Standard vs. Ayrton–Perry) & Bulk Metal Foil',
        bodyParagraphs: [
          'Wirewound Resistors wind Nichrome, Constantan, or Manganin wire around a ceramic core. Because the resistive element is a solid metal wire with large thermal mass rather than a microscopic film, wirewound resistors absorb massive single-pulse Joule energy (precharge and motor dynamic braking) and handle 1 W to 500 W continuously. However, a standard helical winding acts as a solenoid inductor (1 µH to 50 µH). For high-speed switching snubbers or audio dummy loads, engineers specify Non-Inductive Ayrton–Perry Winding, where two windings are wound in opposite directions so their magnetic fields cancel!',
          'At the pinnacle of precision stands the Bulk Metal Foil Resistor: a proprietary rolled NiCr foil bonded to a ceramic substrate so that the thermal expansion of the ceramic compresses the metal foil in exact opposition to the alloy’s intrinsic resistivity change, achieving TCRs of ±0.2 ppm/°C typical (±0.6 ppm/°C maximum spread on the Vishay Z-Foil datasheet) to ±2 ppm/°C across the family, tolerance to ±0.005%, and near-zero inductance.',
        ],
        engineeringCallout: {
          type: 'design-rule',
          title: 'Matching Resistor Technology to the Circuit Function',
          text: 'General Digital Pull-ups / LEDs → Thick-Film SMD (1%–5%). Low-Noise Audio / Op-Amp Gain / ADC Dividers → Thin-Film NiCr or Metal Film (0.1%–1%, ≤25 ppm/°C). High-Energy Precharge / Braking → Wirewound (use Ayrton–Perry if pulsed/fast). Metrology / 24-Bit ADC References → Bulk Metal Foil (±2 ppm/°C).',
        },
      },
    ],
    equations: [
      {
        id: 'eq-res-18-tcr-drift',
        title: 'Resistance Drift Over Temperature From TCR (ppm/°C)',
        latex: 'R(T) = R(T_0) \\cdot \\left[1 + \\text{TCR}_{\\text{ppm}} \\times 10^{-6} \\cdot (T - T_0)\\right], \\quad \\frac{\\Delta R}{R_0}\\% = \\text{TCR}_{\\text{ppm}} \\cdot \\Delta T \\times 10^{-4}',
        plainText: 'R(T) = R(T0) * (1 + TCR_ppm * 1e-6 * (T - T0))',
        variables: [
          { symbol: 'R(T_0)', name: 'Nominal Resistance at Reference Temp', unit: 'Ω', description: 'Resistance at T_0 = 20°C or 25°C' },
          { symbol: '\\text{TCR}_{\\text{ppm}}', name: 'Temperature Coefficient of Resistance', unit: 'ppm/°C', description: 'Parts per million change per degree Celsius' },
          { symbol: '\\Delta T', name: 'Temperature Excursion', unit: '°C', description: 'Difference T - T_0 including ambient + self-heating rise' },
        ],
        engineeringNotes: '100 ppm/°C over a 100°C temperature rise equals a 1.0% resistance shift!',
        operatingAssumptions: ['Linearized chord TCR over the rated operating temperature span.'],
        linkedCalculatorId: 'calc-res-08-kelvin-shunt-sense',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-res-10-thick-vs-thin-tcr',
        title: 'Comparing Thick-Film (±200 ppm/°C) vs. Thin-Film (±15 ppm/°C) Thermal Drift Over ΔT = 80°C',
        scenario: 'A 10.00 kΩ feedback resistor operates in an instrument whose internal temperature rises from T_0 = 25°C to T = 105°C (ΔT = 80°C). Compare the resistance drift of a standard thick-film resistor (±200 ppm/°C) against a precision thin-film resistor (±15 ppm/°C).',
        givenParameters: [
          { symbol: 'R_0', value: '10000', unit: 'Ω', description: 'Nominal resistance at 25°C (10.00 kΩ)' },
          { symbol: '\\Delta T', value: '80', unit: '°C', description: 'Temperature rise (25°C to 105°C)' },
          { symbol: '\\text{TCR}_{\\text{thick}}', value: '200', unit: 'ppm/°C', description: 'Thick-film TCR' },
          { symbol: '\\text{TCR}_{\\text{thin}}', value: '15', unit: 'ppm/°C', description: 'Thin-film TCR' },
        ],
        targetQuantity: 'Percentage drift and resistance shift ΔR (Ω) for both technologies',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate thick-film drift over ΔT = 80°C',
            formulaLatex: '\\Delta R_{\\text{thick}} = R_0 \\cdot \\text{TCR}_{\\text{thick}} \\times 10^{-6} \\cdot \\Delta T',
            substitutionLatex: '\\Delta R_{\\text{thick}} = 10000\\,\\Omega \\times 200 \\times 10^{-6} \\times 80',
            result: '±160.0 Ω (±1.60% drift!)',
            explanation: 'A ±1% thick-film resistor drifts by an additional ±1.60% over temperature—exceeding its initial room-temperature tolerance.',
          },
          {
            stepNumber: 2,
            label: 'Calculate thin-film drift over ΔT = 80°C',
            formulaLatex: '\\Delta R_{\\text{thin}} = R_0 \\cdot \\text{TCR}_{\\text{thin}} \\times 10^{-6} \\cdot \\Delta T',
            substitutionLatex: '\\Delta R_{\\text{thin}} = 10000\\,\\Omega \\times 15 \\times 10^{-6} \\times 80',
            result: '±12.0 Ω (±0.12% drift)',
            explanation: 'Thin film reduces thermal drift by a factor of 13.3×.',
          },
        ],
        finalAnswer: 'Thick Film Drift = ±160 Ω (±1.60%); Thin Film Drift = ±12 Ω (±0.12%)',
        engineeringConclusion: 'For 12-bit to 16-bit ADC scaling and precision op-amp gain stages, TCR drift over temperature often dominates total error budget unless thin-film (≤ 25 ppm/°C) resistors are specified.',
      },
    ],
    diagramIds: ['diag-res-08-kelvin-current-shunt'],
    calculatorIds: ['calc-res-02-power-derating'],
    linkedAppCalculatorFormulaIds: ['ohms_law_v'],
    linkedWorkbenchPresetIds: ['wheatstone-bridge-sensor'],
    datasheetFocusParameters: ['TCR (ppm/°C)', 'Current Noise Index (dB)', 'Pulse Load Capability'],
    commonMistakes: [
      'Selecting a ±0.1% initial tolerance resistor with a ±100 ppm/°C TCR—a mere 10°C self-heating rise wipes out the entire 0.1% tolerance!',
      'Using thin-film resistors in high-energy surge paths where their 100 nm metallic layer vaporizes under brief overload pulses.',
    ],
    benchMeasurementTips: [
      'Briefly warm a precision divider resistor on the bench with a temperature-controlled hot-air nozzle set to 75°C while monitoring the output on a 6½-digit DMM to observe real-time TCR drift.',
    ],
    mentorPromptSuggestions: [
      'Why do thick-film SMD resistors fail open in sulfur-rich industrial environments (silver sulfide creep) and how do anti-sulfur resistors prevent it?',
    ],
  },

  // ==========================================================================
  // LESSON 11: VARIABLE RESISTORS: POTENTIOMETERS, RHEOSTATS & TRIMPOTS
  // ==========================================================================
  {
    id: 'comp-res-lesson-11',
    chapterId: 'comp-ch-01-resistors',
    categoryId: 'comp-cat-01-resistors',
    lessonNumber: 11,
    title: 'Variable Resistors: Potentiometers, Linear vs. Audio Taper, Rheostats & Trimpots',
    subtitle: 'Three-terminal voltage division vs. two-terminal current control, cermet/conductive plastic tracks, wiper contact resistance, and digital potentiometers',
    estimatedMinutes: 22,
    difficulty: 'Foundation',
    deviceClassificationsCovered: ['variable-passive'],
    canonicalSectionNumbers: [5, 6, 11],
    learningObjectives: [
      'Distinguish a 3-terminal potentiometer (adjustable voltage divider) from a 2-terminal rheostat (adjustable series resistance) and explain why the unused terminal should be tied to the wiper.',
      'Compare Linear Taper (B-taper) against Logarithmic / Audio Taper (A-taper) tracks for human-ear decibel loudness perception.',
      'Evaluate wiper contact resistance (CRV), maximum wiper current limits, cermet vs. conductive plastic wear life, and volatile/non-volatile IC Digital Potentiometers.',
    ],
    prerequisiteLessonIds: ['comp-res-lesson-04'],
    nextLessonId: 'comp-res-lesson-12',
    tags: ['potentiometer', 'rheostat', 'trimpot', 'linear taper', 'logarithmic audio taper', 'digital potentiometer', 'wiper current'],
    sections: [
      {
        id: 'res-l11-s1',
        heading: '1. Potentiometer (3-Terminal Divider) vs. Rheostat (2-Terminal Current Limiter)',
        bodyParagraphs: [
          'A mechanically variable resistor consists of a fixed resistive track between end terminals 1 (CCW) and 3 (CW) and a sliding contact called the wiper (terminal 2). When all three terminals are used—with V_in across terminals 1–3 and V_out taken from wiper terminal 2—the device acts as a Potentiometer (adjustable ratiometric voltage divider) where V_out = α · V_in (for travel fraction α ∈ [0, 1]).',
          'When only one end terminal and the wiper are used in series with a load to vary current, the device operates as a Rheostat. In rheostat wiring, engineers ALWAYS solder the unused end terminal directly to the wiper terminal! If the wiper momentarily bounces off the track due to mechanical shock or dust, tying the unused end to the wiper clamps maximum resistance to R_total instead of opening the circuit completely (which would cause op-amp feedback saturation or inductive voltage spikes).',
        ],
        keyBullets: [
          'Linear Taper (Marked "B" in Asian/IEC coding): Resistance varies linearly with shaft angle (α = 50% rotation gives 50% R). Used for ADC position sensing, calibration trimpots, and bench power supply voltage setting.',
          'Logarithmic / Audio Taper (Marked "A" in Asian/IEC coding): Resistance follows a piecewise-exponential curve (α = 50% rotation gives ~10%–15% R, or -16 dB to -20 dB). Matches the logarithmic sensitivity of human hearing (Weber–Fechner law) so volume knobs feel smooth.',
          'Trimpots (Single-Turn & 10/25-Turn Cermet): PCB-mounted calibration potentiometers designed for < 200 adjustment cycles; not meant for daily user panel knobs.',
        ],
        engineeringCallout: {
          type: 'design-rule',
          title: 'Protect the Wiper Contact From Excessive Current!',
          text: 'A potentiometer’s power rating applies across the FULL end-to-end track (terminals 1 to 3). When wired as a rheostat near minimum resistance (α → 0), all load current passes through a tiny fraction of the track and the delicate spring wiper contact. Never exceed I_wiper(max) = √(P_rated / R_total), and always place a fixed series minimum-stop resistor in series with the wiper so the user cannot turn resistance all the way to 0 Ω across a power supply!',
        },
      },
      {
        id: 'res-l11-s2',
        heading: '2. Digital Potentiometers (DigiPots)',
        bodyParagraphs: [
          'An integrated CMOS Digital Potentiometer replaces the mechanical track and wiper with a string of 64, 128, 256, or 1024 polysilicon/thin-film resistors tapped by NMOS/PMOS transmission-gate switches controlled via I²C or SPI. Engineers must observe two strict datasheet limits on DigiPots: (1) Terminal voltages on A, B, and W MUST remain strictly between the IC’s V_SS and V_DD supply rails (typically 0 V to 5.5 V), and (2) CMOS wiper switch on-resistance R_W (typically 40 Ω–150 Ω) varies with supply voltage and temperature.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-res-19-potentiometer-divider',
        title: 'Potentiometer Wiper Position Ratio & Maximum Safe Wiper Current',
        latex: 'V_{\\text{wiper}}(\\alpha) = V_{\\text{in}} \\cdot \\alpha \\quad (\\text{unloaded}), \\quad I_{\\text{wiper,max}} = \\sqrt{\\frac{P_{\\text{rated}}}{R_{\\text{total}}}}',
        plainText: 'V_wiper = V_in * alpha; I_wiper_max = sqrt(P_rated / R_total)',
        variables: [
          { symbol: '\\alpha', name: 'Normalized Wiper Position', unit: '—', description: 'Fractional electrical travel from 0.0 (CCW) to 1.0 (CW)' },
          { symbol: 'R_{\\text{total}}', name: 'End-to-End Track Resistance', unit: 'Ω', description: 'Total resistance between terminals 1 and 3' },
          { symbol: 'P_{\\text{rated}}', name: 'Full-Track Rated Power', unit: 'W', description: 'Power rating distributed uniformly across entire track' },
        ],
        engineeringNotes: 'If a load R_L is connected to the wiper, effective source resistance reaches its maximum R_th(max) = R_total / 4 at mid-travel (α = 0.5).',
        operatingAssumptions: ['Uniform power dissipation limit per unit length of resistive element.'],
        linkedCalculatorId: 'calc-res-03-voltage-divider-loading',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-res-11-potentiometer-wiper-limit',
        title: 'Calculating Maximum Safe Rheostat Current & Mid-Scale Loading Error for a 10 kΩ Cermet Trimpot',
        scenario: 'A 10 kΩ cermet trimpot rated at P_rated = 0.50 W is used (a) as a 2-terminal rheostat and (b) as a 3-terminal reference divider set to mid-scale (α = 0.5) driving a 100 kΩ load from V_in = 5.00 V. Calculate the maximum allowable rheostat current and the mid-scale loaded output voltage.',
        givenParameters: [
          { symbol: 'R_{\\text{total}}', value: '10000', unit: 'Ω', description: 'End-to-end track resistance (10 kΩ)' },
          { symbol: 'P_{\\text{rated}}', value: '0.50', unit: 'W', description: 'Full-track power rating' },
          { symbol: 'V_{\\text{in}}', value: '5.00', unit: 'V', description: 'Divider input voltage' },
          { symbol: 'R_L', value: '100000', unit: 'Ω', description: 'Load resistance at wiper (100 kΩ)' },
        ],
        targetQuantity: 'Maximum safe wiper/rheostat current I_max and loaded mid-scale wiper voltage V_wiper(0.5)',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate maximum safe current through any section of the track',
            formulaLatex: 'I_{\\max} = \\sqrt{\\frac{P_{\\text{rated}}}{R_{\\text{total}}}}',
            substitutionLatex: 'I_{\\max} = \\sqrt{\\frac{0.50\\,\\text{W}}{10000\\,\\Omega}} = \\sqrt{5 \\times 10^{-5}}',
            result: '0.00707 A (7.07 mA)',
            explanation: 'Passing more than 7.07 mA through the wiper when turned near minimum resistance overheats the local track segment.',
          },
          {
            stepNumber: 2,
            label: 'Calculate Thévenin resistance at mid-scale (α = 0.5) and loaded output voltage',
            formulaLatex: 'R_{\\text{th}}(0.5) = 5\\,\\text{k}\\Omega \\parallel 5\\,\\text{k}\\Omega = 2.50\\,\\text{k}\\Omega, \\quad V_{\\text{out}} = 2.50\\,\\text{V} \\times \\frac{100\\,\\text{k}\\Omega}{2.5\\,\\text{k}\\Omega + 100\\,\\text{k}\\Omega}',
            substitutionLatex: 'V_{\\text{out}} = 2.50 \\times 0.9756',
            result: '2.439 V (-2.44% sag from ideal 2.500 V)',
            explanation: 'Maximum loading sag on a potentiometer always occurs at α = 0.5 where R_th peaks at R_total / 4.',
          },
        ],
        finalAnswer: 'I_wiper(max) = 7.07 mA; Mid-scale V_out(loaded) = 2.439 V (R_th,max = 2.50 kΩ)',
        engineeringConclusion: 'To minimize calibration drift and sensitivity to trimpot TCR (±100 ppm/°C), sandwich a small trimpot (e.g., 1 kΩ) between two precision fixed thin-film resistors (e.g., 9.53 kΩ each) so the trimpot only spans a narrow adjustment window (1 kΩ / 20.06 kΩ ≈ 4.99% total span, i.e. ≈ ±2.5% about the mid-setting)!',
      },
    ],
    diagramIds: ['diag-res-02-voltage-divider-loaded'],
    calculatorIds: ['calc-res-03-voltage-divider-loading'],
    linkedAppCalculatorFormulaIds: ['voltage_divider'],
    linkedWorkbenchPresetIds: ['dc-voltage-divider'],
    datasheetFocusParameters: ['Taper Law (Linear B vs Log A)', 'Contact Resistance Variation (CRV)', 'Rotational Life (Cycles)'],
    commonMistakes: [
      'Leaving the third terminal of a rheostat-wired potentiometer floating instead of tying it to the wiper.',
      'Passing DC bias current through an audio volume potentiometer wiper, which causes loud "scratchy" loudspeaker pops whenever the user turns the knob.',
    ],
    benchMeasurementTips: [
      'Connect an oscilloscope across the wiper of an aging potentiometer while sweeping the shaft slowly from end to end to spot noisy contact dropouts.',
    ],
    mentorPromptSuggestions: [
      'Show me how to design a "fine-trim window" circuit using two 0.1% fixed resistors and a small cermet trimpot so mechanical vibration cannot shift the output by more than ±2%.',
    ],
  },

  // ==========================================================================
  // LESSON 12: NONLINEAR RESISTIVE DEVICES & VOLTAGE-CLAMPING PROTECTION (NTC, PTC, LDR, MOV)
  // ==========================================================================
  {
    id: 'comp-res-lesson-12',
    chapterId: 'comp-ch-01-resistors',
    categoryId: 'comp-cat-01-resistors',
    lessonNumber: 12,
    title: 'Nonlinear Resistive Devices & Voltage-Clamping Protection (NTC, PTC, LDR, MOV)',
    subtitle: 'Steinhart–Hart / Beta thermistors, photoconductive LDRs, and why a Metal Oxide Varistor (MOV) is a voltage-clamping surge protector rather than an ordinary resistor',
    estimatedMinutes: 26,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['nonlinear-dependent-passive', 'voltage-clamping-protection'],
    canonicalSectionNumbers: [5, 6, 14, 17],
    learningObjectives: [
      'Calculate NTC thermistor resistance as a function of absolute temperature using the Beta (β) exponential equation R(T) = R_25 · exp[β · (1/T - 1/298.15)].',
      'Distinguish NTC temperature sensors and NTC power-supply inrush current limiters from Polymeric/Ceramic PTC resettable overcurrent devices.',
      'Explain photoconductive CdS Light-Dependent Resistors (LDRs) and why RoHS regulations often replace them with phototransistors or ambient light ICs.',
      'Explain clearly why a Metal Oxide Varistor (MOV) is a nonlinear voltage-dependent transient clamping protection component—NOT an ordinary fixed resistor.',
    ],
    prerequisiteLessonIds: ['comp-res-lesson-01', 'comp-res-lesson-03'],
    nextLessonId: 'comp-res-lesson-13',
    tags: ['ntc thermistor', 'ptc thermistor', 'ldr photoresistor', 'mov varistor', 'nonlinear resistor', 'surge protection', 'beta equation'],
    sections: [
      {
        id: 'res-l12-s1',
        heading: '1. Thermistors (NTC & PTC) and Photoresistors (LDR)',
        bodyParagraphs: [
          'Unlike linear fixed resistors—where engineers strive for TCR ≈ 0 ppm/°C—Nonlinear Dependent Resistors are sintered semiconductor ceramics specifically engineered so their resistance changes dramatically with temperature or light:',
          '• Negative Temperature Coefficient (NTC) Thermistor: Resistance decreases exponentially as temperature rises (typically -3%/°C to -5%/°C, characterized by the Beta constant β ≈ 3000 K to 4500 K). Used in two distinct roles: (1) High-sensitivity temperature sensing (-40°C to +150°C) in a voltage divider with a linearizing pull-up resistor, and (2) Power Inrush Current Limiting (ICL) in AC-DC supplies, where the cold NTC starts high (e.g., 10 Ω) to limit capacitor turn-on surge and then self-heats to < 0.2 Ω during normal load.',
          '• Positive Temperature Coefficient (PTC) Thermistor: Ceramic (BaTiO3) or Polymeric (PPTC / PolySwitch) device whose resistance stays low below its Curie/trip temperature — very low (< 0.1 Ω) for many ceramic switching PTCs and large PPTCs, though small PPTC hold-current devices commonly start at 0.2 Ω to several Ω — then jumps by 4 to 6 orders of magnitude when overcurrent self-heats it—acting as a self-resetting overcurrent protector.',
          '• Light-Dependent Resistor (LDR / Photoresistor): Cadmium Sulfide (CdS) photoconductive cell whose resistance drops from > 1 MΩ in darkness to ~100 Ω–1 kΩ under bright illumination (R ∝ E_lux^-γ). Note: Because cadmium is restricted under EU RoHS directives, commercial designs increasingly use silicon photodiodes or digital I²C ambient light sensors.',
        ],
      },
      {
        id: 'res-l12-s2',
        heading: '2. Critical Classification Boundary: Why an MOV Is a Voltage-Clamping Protection Device, Not an Ordinary Resistor',
        bodyParagraphs: [
          'A Metal Oxide Varistor (MOV)—sometimes loosely called a "Voltage-Dependent Resistor (VDR)"—consists of sintered Zinc Oxide (ZnO) grains surrounded by bismuth/cobalt oxide intergranular boundaries that act like millions of microscopic back-to-back Schottky diode junctions in series and parallel.',
          'CRITICAL DISTINCTION: An MOV is NOT a fixed resistor and must never be used for voltage division, biasing, or continuous current limiting! Below its threshold/varistor voltage V_N, an MOV acts as a near-open circuit (with ~100 pF–2000 pF capacitance and microamps of leakage). When a high-voltage lightning or inductive switching transient exceeds its clamping threshold, the ZnO grain boundaries undergo avalanche breakdown within nanoseconds (I = k · V^α, where α = 25 to 50), shunting hundreds or thousands of amperes away from the protected load to absorb transient Joule energy.',
          'Because repeated surges degrade the ZnO grain boundaries and lower V_N over time (eventually causing thermal runaway), an MOV connected across AC mains MUST always be placed downstream of (or coordinated with) a series thermal fuse so a degraded MOV disconnects safely.',
        ],
        engineeringCallout: {
          type: 'classification-boundary',
          title: 'Device Classification Summary',
          text: '1. Linear Fixed Resistor: Constant R (V = I·R). 2. Variable Resistor (Potentiometer/Trimpot): Mechanically or digitally adjustable R. 3. Nonlinear Dependent Resistor (NTC, PTC, LDR): R varies strongly with temperature or light. 4. Voltage-Clamping Protection Component (MOV, TVS): Open circuit at normal voltage; clamps transient overvoltage spikes (belongs functionally to Category 12: Protection Components).',
        },
      },
    ],
    equations: [
      {
        id: 'eq-res-20-ntc-beta',
        title: 'NTC Thermistor Exponential Beta (β) Model & Divider Output',
        latex: 'R_T(T) = R_{25} \\cdot \\exp\\!\\left[\\beta \\left(\\frac{1}{T} - \\frac{1}{298.15}\\right)\\right], \\quad V_{\\text{ADC}}(T) = V_{\\text{ref}} \\frac{R_T(T)}{R_{\\text{pullup}} + R_T(T)}',
        plainText: 'R(T) = R_25 * exp(beta * (1/T - 1/298.15))',
        variables: [
          { symbol: 'R_T(T)', name: 'Thermistor Resistance at Temp T', unit: 'Ω', description: 'Zero-power resistance at absolute temperature T' },
          { symbol: 'R_{25}', name: 'Nominal Resistance at 25°C', unit: 'Ω', description: 'Reference resistance at T_0 = 298.15 K (25°C), e.g., 10 kΩ' },
          { symbol: '\\beta', name: 'Material Beta Constant', unit: 'K', description: 'Material slope constant (typically 3380 K, 3435 K, or 3950 K)' },
          { symbol: 'T', name: 'Absolute Temperature', unit: 'K', description: 'Temperature in Kelvin: T(K) = T(°C) + 273.15' },
        ],
        engineeringNotes: 'Using the same V_ref to excite both the thermistor divider and the ADC reference input creates a ratiometric measurement where V_ref drift cancels out!',
        operatingAssumptions: ['Self-heating power P = I² R_T is kept negligible relative to the thermistor dissipation constant δ (mW/°C).'],
        linkedCalculatorId: 'calc-res-03-voltage-divider-loading',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-res-12-ntc-temperature-divider',
        title: 'Calculating NTC Thermistor Resistance & Ratiometric ADC Voltage at 85°C',
        scenario: 'A battery pack temperature monitor uses a 10.0 kΩ NTC thermistor (R_25 = 10,000 Ω at 25°C, β = 3950 K) in the lower leg of a voltage divider with a 10.0 kΩ (±0.1%) upper pull-up resistor to V_ref = 3.300 V. Calculate the NTC resistance and ADC input voltage when the battery cell reaches 85.0°C.',
        givenParameters: [
          { symbol: 'R_{25}', value: '10000', unit: 'Ω', description: 'NTC resistance at 25°C (298.15 K)' },
          { symbol: '\\beta', value: '3950', unit: 'K', description: 'NTC Beta constant (25/85)' },
          { symbol: 'T', value: '358.15', unit: 'K', description: 'Operating temperature: 85.0°C + 273.15 = 358.15 K' },
          { symbol: 'R_{\\text{pullup}}', value: '10000', unit: 'Ω', description: 'Fixed upper resistor (10.0 kΩ)' },
          { symbol: 'V_{\\text{ref}}', value: '3.300', unit: 'V', description: 'ADC & divider reference voltage' },
        ],
        targetQuantity: 'NTC resistance R_T(85°C), ADC voltage V_ADC(85°C), and NTC self-heating power',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate NTC resistance at 85°C (358.15 K)',
            formulaLatex: 'R_T(358.15\\,\\text{K}) = 10000 \\cdot \\exp\\!\\left[3950 \\left(\\frac{1}{358.15} - \\frac{1}{298.15}\\right)\\right]',
            substitutionLatex: 'R_T = 10000 \\cdot \\exp\\!\\left[3950 \\times (-5.6197 \\times 10^{-4})\\right] = 10000 \\cdot e^{-2.2198}',
            result: '1086.3 Ω (1.086 kΩ)',
            explanation: 'Rising from 25°C to 85°C causes the NTC resistance to drop by nearly a factor of 10 (from 10 kΩ down to 1.086 kΩ).',
          },
          {
            stepNumber: 2,
            label: 'Calculate divider output voltage at 85°C',
            formulaLatex: 'V_{\\text{ADC}} = 3.300\\,\\text{V} \\times \\frac{1086.3\\,\\Omega}{10000\\,\\Omega + 1086.3\\,\\Omega}',
            substitutionLatex: 'V_{\\text{ADC}} = 3.300 \\times 0.09799',
            result: '0.3234 V (vs. 1.650 V at 25°C)',
            explanation: 'A 12-bit ADC (4096 counts) sees a huge, easy-to-measure swing from 2048 counts at 25°C to 401 counts at 85°C.',
          },
          {
            stepNumber: 3,
            label: 'Verify NTC self-heating error',
            formulaLatex: 'P_{\\text{NTC}} = \\frac{V_{\\text{ADC}}^2}{R_T} = \\frac{0.3234^2}{1086.3}',
            substitutionLatex: 'P_{\\text{NTC}} = 96.3\\,\\mu\\text{W}',
            result: '0.096 mW (With dissipation constant δ = 2 mW/°C, self-heating error is only 0.048°C)',
            explanation: 'Keeping NTC power below 0.1 mW prevents Joule self-heating from skewing the temperature reading.',
          },
        ],
        finalAnswer: 'R_T(85°C) = 1.086 kΩ, V_ADC(85°C) = 0.323 V, Self-heating power = 96.3 µW',
        engineeringConclusion: 'Always check NTC self-heating power P_max = V_ref² / (4 · R_pullup) at the temperature where R_T = R_pullup.',
      },
    ],
    diagramIds: ['diag-res-02-voltage-divider-loaded'],
    calculatorIds: ['calc-res-03-voltage-divider-loading'],
    linkedAppCalculatorFormulaIds: ['voltage_divider'],
    linkedWorkbenchPresetIds: ['dc-voltage-divider'],
    datasheetFocusParameters: ['NTC Beta Value β (K)', 'Dissipation Constant δ (mW/°C)', 'MOV Maximum Continuous Voltage (V_M(AC)/V_M(DC))', 'MOV Clamping Voltage (V_C)'],
    commonMistakes: [
      'Substituting Celsius instead of Kelvin into the NTC Beta equation (which produces nonsense or division by zero at 0°C!).',
      'Using an NTC inrush current limiter in a circuit that rapidly cycles power OFF and immediately back ON: because the NTC is still hot and low-resistance, it provides zero inrush protection on a hot restart unless bypassed by a relay that opens on power loss.',
      'Placing an MOV directly across an unfused AC line without a series fuse or thermal disconnect.',
    ],
    benchMeasurementTips: [
      'Pinch an NTC thermistor between your fingers (~33°C) while measuring resistance with a DMM: a 10 kΩ NTC will immediately drop toward ~7 kΩ, whereas a PTC will rise.',
    ],
    mentorPromptSuggestions: [
      'Explain why high-power AC-DC supplies use an NTC inrush thermistor bypassed by a time-delay relay after startup, and why an unbypassed NTC fails on hot AC brownout restarts.',
    ],
  },

  // ==========================================================================
  // LESSON 13: PACKAGES, MOUNTING STYLES, CHASSIS MOUNTS & RESISTOR ARRAYS
  // ==========================================================================
  {
    id: 'comp-res-lesson-13',
    chapterId: 'comp-ch-01-resistors',
    categoryId: 'comp-cat-01-resistors',
    lessonNumber: 13,
    title: 'Packages, Mounting Styles, High-Power Chassis Mounts & Resistor Arrays',
    subtitle: 'Axial THT, SMD chip sizes (0201 to 2512) with voltage/power limits, TO-220/aluminum-housed heatsinking, and isolated vs. bussed SIP/SMD resistor networks',
    estimatedMinutes: 22,
    difficulty: 'Foundation',
    deviceClassificationsCovered: ['linear-fixed-passive'],
    canonicalSectionNumbers: [3, 5, 7],
    learningObjectives: [
      'Identify standard Imperial and Metric SMD resistor package codes (0201, 0402, 0603, 0805, 1206, 1210, 2010, 2512) and their typical power and working-voltage ratings.',
      'Understand thermal mounting requirements for TO-220, TO-247, and aluminum-housed (Arcol/Dale HS series) chassis-mount power resistors.',
      'Distinguish Isolated Resistor Arrays from Bussed Resistor Networks and Precision Matched Voltage Divider Networks.',
    ],
    prerequisiteLessonIds: ['comp-res-lesson-02'],
    nextLessonId: 'comp-res-lesson-14',
    tags: ['smd package', '0402', '0603', '0805', '1206', '2512', 'axial through-hole', 'aluminum clad', 'resistor array', 'resistor network'],
    sections: [
      {
        id: 'res-l13-s1',
        heading: '1. SMD Chip Packages (Imperial vs. Metric) & Axial Through-Hole',
        bodyParagraphs: [
          'Surface-Mount Device (SMD) chip resistors are designated by a 4-digit code representing length × width in hundredths of an inch (Imperial) or tenths of a millimeter (Metric). Beware of collisions between Imperial and Metric codes: an Imperial 0603 (1.6 mm × 0.8 mm, metric 1608) is much larger than a Metric 0603 (Imperial 0201, 0.6 mm × 0.3 mm)! Always specify both codes in manufacturing BOMs (e.g., "0603 [1608 Metric]").',
          'Standard SMD ratings at 70°C (verify specific series datasheets, including wide-terminal pulse-power variants):',
        ],
        keyBullets: [
          '0201 [0603 Metric]: 0.05 W (1/20 W), V_max = 25 V — Ultra-dense mobile/RF boards; difficult to hand-solder.',
          '0402 [1005 Metric]: 0.0625 W (1/16 W), V_max = 50 V — High-density digital/MCU boards.',
          '0603 [1608 Metric]: 0.10 W (1/10 W), V_max = 75 V — Workhorse general-purpose PCB design & easy hand-rework.',
          '0805 [2012 Metric]: 0.125 W (1/8 W), V_max = 150 V — Analog, industrial, and moderate voltage drops.',
          '1206 [3216 Metric]: 0.25 W (1/4 W), V_max = 200 V — Power supplies, higher voltage clearance, 0 Ω jumpers.',
          '1210 [3225 Metric]: 0.50 W (1/2 W), V_max = 200 V in the Yageo RC_L reference series (verify the specific series datasheet) — The package Lessons 2–3 recommend upgrading to when 1206 power margin runs out.',
          '2010 [5025 Metric]: 0.75 W (3/4 W), V_max = 200 V in the Yageo RC_L reference series (verify the specific series datasheet) — Higher-power SMD option below the 2512 footprint.',
          '2512 [6432 Metric]: 1.0 W standard, V_max = 200 V (Yageo RC_L series; a 2 W variant exists in the same series at the same 200 V — higher-power / higher-voltage 2512 parts are specialty series, not the standard range) — Current shunts, snubbers, and bleeder chains.',
        ],
      },
      {
        id: 'res-l13-s2',
        heading: '2. Chassis-Mount Power Packages & Integrated Resistor Networks',
        bodyParagraphs: [
          'Gold-anodized Aluminum-Housed Wirewound Resistors (5 W to 300 W) and TO-220 / TO-247 Planar Power Resistors only achieve their full datasheet wattage when bolted with thermal interface material (TIM) onto a metal chassis or heatsink of the datasheet-specified surface area! In free air without a heatsink, a "50 W" aluminum-housed resistor can typically dissipate only 14 W–20 W before reaching its maximum internal core temperature.',
          'Resistor Arrays (such as 4×0603 convex/concave SMD networks or SIP/DIP networks) integrate multiple resistors onto one ceramic substrate. Beyond saving PCB area and pick-and-place cost for bus pull-ups, precision thin-film resistor networks fabricated in a single sputtering batch share nearly identical temperature and aging history, achieving ratio tolerance to ±0.02% and TCR tracking of ±1 to ±5 ppm/°C.',
        ],
        engineeringCallout: {
          type: 'thermal-derating',
          title: 'Free-Air Derating of TO-220 and Aluminum-Clad Power Resistors',
          text: 'Attribute every figure to its actual part (Vishay LTO datasheets): the LTO 30 is a 30 W part (30 W at 25 °C case, R_θJC = 4.2 °C/W) rated for ONLY 2.25 W in free air without a heatsink; the larger LTO 50 is a 50 W part (R_θJC = 2.5 °C/W) with a 2.5 W free-air rating. There is no single part that pairs a 35 W heatsunk rating with 2.25 W free air — always check both the heatsunk rating (R_θJC) and the unheatsunk free-air rating of the EXACT part in its own datasheet.',
        },
      },
    ],
    equations: [
      {
        id: 'eq-res-21-heatsink-thermal',
        title: 'Power Resistor Heatsink Thermal Resistance Chain',
        latex: 'T_{\\text{element}} = T_{\\text{amb}} + P \\cdot (R_{\\theta\\text{JC}} + R_{\\theta\\text{CS}} + R_{\\theta\\text{SA}}), \\quad R_{\\theta\\text{SA,max}} = \\frac{T_{\\max} - T_{\\text{amb}}}{P} - R_{\\theta\\text{JC}} - R_{\\theta\\text{CS}}',
        plainText: 'T_element = T_amb + P * (R_thJC + R_thCS + R_thSA)',
        variables: [
          { symbol: 'T_{\\text{element}}', name: 'Internal Resistive Element Temp', unit: '°C', description: 'Must stay below T_max (e.g., 155°C or 175°C)' },
          { symbol: 'R_{\\theta\\text{JC}}', name: 'Element-to-Case Thermal Resistance', unit: '°C/W', description: 'Internal thermal resistance from film to metal tab/flange' },
          { symbol: 'R_{\\theta\\text{CS}}', name: 'Case-to-Sink Thermal Resistance', unit: '°C/W', description: 'Thermal pad/paste interface resistance (typically 0.2–0.5 °C/W)' },
          { symbol: 'R_{\\theta\\text{SA}}', name: 'Heatsink-to-Ambient Thermal Resistance', unit: '°C/W', description: 'Required heatsink rating' },
        ],
        engineeringNotes: 'Applies to TO-220, TO-247, and chassis-mount aluminum-housed power resistors.',
        operatingAssumptions: ['Steady-state thermal equilibrium.'],
        linkedCalculatorId: 'calc-res-02-power-derating',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-res-13-to220-heatsink',
        title: 'Sizing a Heatsink for a 15 W TO-220 Planar Load Resistor at 50°C Ambient',
        scenario: 'A Vishay LTO 30 TO-220 power resistor (30 W at 25 °C case, T_max = 155°C, R_θJC = 4.2 °C/W per its datasheet) dissipates P = 15.0 W continuously at T_amb = 50°C using a thermal pad with R_θCS = 0.4 °C/W. Calculate the maximum allowable heatsink thermal resistance R_θSA to keep the internal element at or below 135°C (20°C safety margin).',
        givenParameters: [
          { symbol: 'P', value: '15.0', unit: 'W', description: 'Continuous power dissipation' },
          { symbol: 'T_{\\text{amb}}', value: '50', unit: '°C', description: 'Ambient air temperature' },
          { symbol: 'T_{\\text{target}}', value: '135', unit: '°C', description: 'Maximum target element temperature' },
          { symbol: 'R_{\\theta\\text{JC}}', value: '4.2', unit: '°C/W', description: 'Internal element-to-flange thermal resistance (Vishay LTO 30 datasheet)' },
          { symbol: 'R_{\\theta\\text{CS}}', value: '0.4', unit: '°C/W', description: 'Thermal interface pad resistance' },
        ],
        targetQuantity: 'Maximum allowable heatsink thermal resistance R_θSA',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate total allowable thermal resistance R_θJA',
            formulaLatex: 'R_{\\theta\\text{JA,max}} = \\frac{T_{\\text{target}} - T_{\\text{amb}}}{P}',
            substitutionLatex: 'R_{\\theta\\text{JA,max}} = \\frac{135^\\circ\\text{C} - 50^\\circ\\text{C}}{15.0\\,\\text{W}}',
            result: '5.67 °C/W total',
            explanation: 'Total thermal resistance from element to ambient cannot exceed 5.67 °C/W.',
          },
          {
            stepNumber: 2,
            label: 'Subtract internal R_θJC and interface R_θCS to find required heatsink R_θSA',
            formulaLatex: 'R_{\\theta\\text{SA,max}} = R_{\\theta\\text{JA,max}} - R_{\\theta\\text{JC}} - R_{\\theta\\text{CS}}',
            substitutionLatex: 'R_{\\theta\\text{SA,max}} = 5.67 - 4.2 - 0.4',
            result: '1.07 °C/W (Select a heatsink rated ≤ 1.0 °C/W)',
            explanation: 'Without this heatsink, the LTO 30 in free air is rated only 2.25 W at 25 °C (R_θJA ≈ 55 °C/W class) — a 15 W load would destroy it.',
          },
        ],
        finalAnswer: 'Required Heatsink R_θSA ≤ 1.07 °C/W (Element temperature = 135°C at 15 W, LTO 30 with R_θJC = 4.2 °C/W)',
        engineeringConclusion: 'Always calculate the complete thermal resistance chain R_θJC + R_θCS + R_θSA for flange-mounted power resistors.',
      },
    ],
    diagramIds: ['diag-res-03-digital-pull-up'],
    calculatorIds: ['calc-res-02-power-derating'],
    linkedAppCalculatorFormulaIds: ['ohms_law_v'],
    linkedWorkbenchPresetIds: ['dc-led-ballast'],
    datasheetFocusParameters: ['Package Dimensions (Imperial vs Metric)', 'Package Power Rating vs Total Array Rating', 'R_θJC (°C/W)'],
    commonMistakes: [
      'Confusing Imperial 0603 (1.6×0.8 mm) with Metric 0603 (Imperial 0201, 0.6×0.3 mm) when ordering components.',
      'Exceeding the Total Package Power rating of an 8-resistor array when all 8 resistors dissipate maximum individual power simultaneously.',
    ],
    benchMeasurementTips: [
      'When hand-soldering 0603/0805 SMD resistors, avoid prolonged iron contact (> 4 seconds at > 370°C) which can leach silver from the end-cap termination and cause open-circuit failure.',
    ],
    mentorPromptSuggestions: [
      'When should I use an isolated 4-resistor 0603 array versus discrete 0603 resistors on a high-speed SPI or memory bus?',
    ],
  },

  // ==========================================================================
  // LESSON 14: DECODING MARKINGS & E-SERIES STANDARD VALUES
  // ==========================================================================
  {
    id: 'comp-res-lesson-14',
    chapterId: 'comp-ch-01-resistors',
    categoryId: 'comp-cat-01-resistors',
    lessonNumber: 14,
    title: 'Decoding Markings & E-Series Standard Values (Colour Bands, SMD & EIA-96)',
    subtitle: '4-, 5-, and 6-band colour codes, 3-digit and 4-digit SMD markings, R/K/M radix notation, 000 zero-ohm links, EIA-96 codes, and logarithmic E6–E96 series',
    estimatedMinutes: 24,
    difficulty: 'Foundation',
    deviceClassificationsCovered: ['linear-fixed-passive'],
    canonicalSectionNumbers: [7, 11],
    learningObjectives: [
      'Decode 4-band (±5%/±10%), 5-band (±1%/±0.1%), and 6-band (with TCR ppm/°C) axial resistor colour codes accurately.',
      'Decode 3-digit EIA (103 = 10 kΩ), 4-digit precision (1002 = 10 kΩ), R/K/M radix decimal point (4R7 = 4.7 Ω, 0R22 = 0.22 Ω), 000 zero-ohm jumpers, and EIA-96 alphanumeric SMD markings (01C = 10 kΩ, 68X = 49.9 Ω).',
      'Explain the mathematical basis of IEC 60063 logarithmic E-series (E6, E12, E24, E48, E96, E192) where the k-th value in series E_N is approximately 10^(k/N) so tolerance bands overlap without gaps.',
    ],
    prerequisiteLessonIds: ['comp-res-lesson-01'],
    nextLessonId: 'comp-res-lesson-15',
    tags: ['color code', '4 band', '5 band', '6 band', 'smd code', 'eia-96', '4R7', 'zero ohm jumper', 'e12', 'e24', 'e96'],
    sections: [
      {
        id: 'res-l14-s1',
        heading: '1. Axial Colour-Band & SMD Alphanumeric Marking Systems',
        bodyParagraphs: [
          'Axial through-hole resistors use painted circumferential colour bands read from the end closest to the lead (or opposite the wider gap before the tolerance/TCR band):',
          '• 4-Band System (Typically ±5% E24): Band 1 = 1st digit, Band 2 = 2nd digit, Band 3 = Multiplier (10^k), Band 4 = Tolerance (Gold = ±5%, Brown = ±1%).',
          '• 5-Band System (Typically ±1% E96 Metal Film): Band 1, Band 2, and Band 3 = three significant digits, Band 4 = Multiplier, Band 5 = Tolerance.',
          '• 6-Band System (Precision Instrument Grade): Same as 5-band, plus Band 6 = Temperature Coefficient of Resistance (TCR: Brown = 100 ppm/°C, Red = 50 ppm/°C, Orange = 15 ppm/°C, Yellow = 25 ppm/°C, Green = 20 ppm/°C, Blue = 10 ppm/°C, Violet = 5 ppm/°C, Grey = 1 ppm/°C, Black = 250 ppm/°C).',
          'On SMD packages (0603 and larger; 0402 and 0201 are unmarked due to size), four marking conventions exist: (1) 3-Digit (e.g., 472 = 47 × 10² = 4.7 kΩ), (2) 4-Digit (e.g., 4701 = 470 × 10¹ = 4.7 kΩ), (3) Radix R/K/M replacing the decimal point (e.g., 4R7 = 4.7 Ω, 0R10 = 0.10 Ω), and (4) EIA-96 on 0603 1% resistors, which uses a 2-digit lookup index (01 to 96) for the 96 E96 mantissas followed by a multiplier letter (Z=0.001, Y=0.01, X=0.1, A=1, B=10, C=100, D=1000, E=10000, F=100000 — these nine letters are the canonical EIA-96 set; the letters R, S and H found in some legacy marking schemes are not EIA-96 multipliers and must not be decoded as if they were).',
        ],
        engineeringCallout: {
          type: 'measurement-tip',
          title: 'Avoiding Reverse-Read Errors on 5-Band Metal-Film Resistors',
          text: 'Blue body 5-band metal-film resistors can be tricky to orient visually! For example, Brown-Black-Black-Red-Brown read left-to-right is 100 × 10² = 10 kΩ (±1%), whereas read backwards (Brown-Red-Black-Black-Brown) would be 120 × 10⁰ = 120 Ω (±1%). When in doubt, verify with a DMM before soldering.',
        },
      },
      {
        id: 'res-l14-s2',
        heading: '2. IEC 60063 Preferred Numbers (E-Series) & Zero-Ohm Jumpers',
        bodyParagraphs: [
          'Why do standard resistors come in values like 1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2 (the E12 series)? In 1952, the IEC standardized preferred values on a geometric progression R_k ≈ 10^(k/N) per decade so that the upper tolerance bound of one value slightly overlaps the lower tolerance bound of the next value:',
          '• E6 (6 values/decade): ±20% tolerance | E12 (12 values/decade): ±10% tolerance | E24 (24 values/decade): ±5% (and common ±1%) | E96 (96 values/decade): ±1% tolerance | E192: ±0.5%, ±0.1%.',
          'Zero-Ohm Jumpers (marked "0", "000", or a single black band) are SMD or axial links with R_max ≤ 20–50 mΩ used for BOM configuration straps, separating analog and digital ground star points during PCB layout, or crossing traces on single-sided boards.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-res-22-eseries-progression',
        title: 'Geometric E-Series Progression & SMD Decoding Laws',
        latex: 'R_k \\approx 10^{k / N} \\quad (k = 0, 1, \\dots, N-1), \\quad R_{3\\text{-digit}} = (10 d_1 + d_2) \\cdot 10^{d_3}, \\quad R_{4\\text{-digit}} = (100 d_1 + 10 d_2 + d_3) \\cdot 10^{d_4}',
        plainText: 'R_k = 10^(k / N); R_3digit = (10*d1 + d2) * 10^d3; R_4digit = (100*d1 + 10*d2 + d3) * 10^d4',
        variables: [
          { symbol: 'N', name: 'E-Series Decade Count', unit: '—', description: 'Number of nominal values per decade (6, 12, 24, 48, 96, 192)' },
          { symbol: 'k', name: 'Step Index Within Decade', unit: '—', description: 'Integer index from 0 to N - 1' },
          { symbol: 'd_1, d_2, d_3, d_4', name: 'Printed SMD Digits', unit: '—', description: 'Mantissa and power-of-ten multiplier digits' },
        ],
        engineeringNotes: 'Note a few historical rounding exceptions in E12/E24 (e.g., 4.7 instead of 4.64, and 8.2 instead of 8.25).',
        operatingAssumptions: ['Standard IEC 60063 decade table.'],
        linkedCalculatorId: 'calc-res-05-color-code-decoder',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-res-14-decoding-examples',
        title: 'Decoding a 6-Band Precision Resistor & Three SMD Markings (4991, 0R22, 68X)',
        scenario: 'Decode the following four resistors found during a PCB inspection: (A) 6-band axial resistor: Yellow–Violet–Black–Red–Violet–Blue, (B) SMD 0805 marked "4991", (C) SMD 2512 marked "0R22", and (D) SMD 0603 marked "68X".',
        givenParameters: [
          { symbol: 'A', value: 'Yel-Vio-Blk-Red-Vio-Blu', unit: '6-Band', description: 'Axial precision resistor' },
          { symbol: 'B', value: '4991', unit: '4-Digit', description: 'SMD 0805 marking' },
          { symbol: 'C', value: '0R22', unit: 'Radix', description: 'SMD 2512 current shunt' },
          { symbol: 'D', value: '68X', unit: 'EIA-96', description: 'SMD 0603 1% resistor' },
        ],
        targetQuantity: 'Nominal resistance, tolerance, and TCR for each part',
        steps: [
          {
            stepNumber: 1,
            label: 'Decode 6-Band Axial Resistor (Yellow-Violet-Black-Red-Violet-Blue)',
            formulaLatex: 'R_A = (470) \\times 10^2\\,\\Omega',
            substitutionLatex: 'd_1=4, d_2=7, d_3=0, \\text{Mult}=10^2 (\\text{Red}), \\text{Tol}=\\pm 0.1\\% (\\text{Violet}), \\text{TCR}=10\\,\\text{ppm}/^\\circ\\text{C} (\\text{Blue})',
            result: '47.0 kΩ ±0.1%, TCR = 10 ppm/°C',
            explanation: 'High-precision instrument grade metal-film resistor.',
          },
          {
            stepNumber: 2,
            label: 'Decode SMD "4991" and "0R22"',
            formulaLatex: 'R_B = 499 \\times 10^1\\,\\Omega, \\quad R_C = 0.22\\,\\Omega',
            substitutionLatex: 'R_B = 4990\\,\\Omega = 4.99\\,\\text{k}\\Omega; \\quad R_C = 0.22\\,\\Omega = 220\\,\\text{m}\\Omega',
            result: '4991 → 4.99 kΩ (±1% E96); 0R22 → 0.22 Ω (220 mΩ)',
            explanation: 'In "0R22", R represents the decimal point in Ohms.',
          },
          {
            stepNumber: 3,
            label: 'Decode EIA-96 "68X"',
            formulaLatex: 'R_D = \\text{EIA96}[68] \\times M[\\text{X}]',
            substitutionLatex: '\\text{Code } 68 \\to 499, \\quad \\text{Letter X} \\to \\times 0.1',
            result: '49.9 Ω (±1% E96)',
            explanation: 'Commonly used for 50 Ω single-ended RF/high-speed termination!',
          },
        ],
        finalAnswer: '(A) 47.0 kΩ ±0.1% 10 ppm/°C; (B) 4.99 kΩ; (C) 0.22 Ω; (D) 49.9 Ω',
        engineeringConclusion: 'Use the interactive Colour-Code and SMD Marking Decoders in this chapter to verify any unfamiliar marking instantly.',
      },
    ],
    diagramIds: ['diag-res-01-led-current-limiter'],
    calculatorIds: ['calc-res-05-color-code-decoder', 'calc-res-06-smd-marking-decoder'],
    linkedAppCalculatorFormulaIds: ['ohms_law_v'],
    linkedWorkbenchPresetIds: ['dc-led-ballast'],
    datasheetFocusParameters: ['Part Number Ordering Code', 'E24 vs E96 Value Availability', 'Zero-Ohm Jumper Current Rating'],
    commonMistakes: [
      'Misreading SMD "100" as 100 Ω instead of 10 × 10⁰ = 10 Ω!',
      'Misreading EIA-96 "01C" as a capacitor instead of 100 × 100 = 10.0 kΩ (±1%).',
      'Passing 5 A through a small 0603 "000" zero-ohm jumper whose datasheet maximum current rating is only 1.0 A–1.5 A.',
    ],
    benchMeasurementTips: [
      'Keep unmarked 0402 and 0201 SMD cut-tape strips inside labeled anti-static compartments—once loose on a bench, unmarked 0402 resistors can only be identified with tweezers and a DMM.',
    ],
    mentorPromptSuggestions: [
      'Why do engineers choose 49.9 Ω (E96 code 68X) instead of 50.0 Ω for RF and high-speed termination?',
    ],
  },

  // ==========================================================================
  // LESSON 15: DATASHEET SPECIFICATIONS, TCR DRIFT, NOISE & HF PARASITICS
  // ==========================================================================
  {
    id: 'comp-res-lesson-15',
    chapterId: 'comp-ch-01-resistors',
    categoryId: 'comp-cat-01-resistors',
    lessonNumber: 15,
    title: 'Datasheet Specifications, TCR Drift, Voltage Limits, Noise & HF Parasitics',
    subtitle: 'Reading commercial datasheets: TCR (ppm/°C), Critical Resistance (Rc = Vmax²/P), Johnson–Nyquist thermal noise, current excess noise, and RF equivalent model',
    estimatedMinutes: 28,
    difficulty: 'Advanced',
    deviceClassificationsCovered: ['linear-fixed-passive'],
    canonicalSectionNumbers: [4, 7, 11, 12],
    learningObjectives: [
      'Calculate fundamental Johnson–Nyquist thermal voltage noise v_n = √(4 · k_B · T · R · B) and distinguish it from DC-current-dependent 1/f excess noise.',
      'Analyze the high-frequency lumped-element equivalent model of a real resistor (resistance R in series with lead/spiral inductance L_s and shunted by inter-terminal capacitance C_p).',
      'Interpret commercial datasheet tables for Voltage Coefficient of Resistance (VCR in ppm/V), long-term load-life drift (ΔR/R after 1000 h at 70°C), and anti-sulfur ratings (ASTM B809).',
    ],
    prerequisiteLessonIds: ['comp-res-lesson-02', 'comp-res-lesson-10'],
    nextLessonId: 'comp-res-lesson-16',
    tags: ['datasheet', 'tcr', 'ppm per degree', 'maximum working voltage', 'johnson nyquist noise', 'parasitic inductance', 'high frequency model'],
    sections: [
      {
        id: 'res-l15-s1',
        heading: '1. Thermal (Johnson–Nyquist) Noise vs. Excess (1/f) Current Noise',
        bodyParagraphs: [
          'Every resistor at absolute temperature T > 0 K generates random open-circuit voltage fluctuations due to the thermal agitation of electrons inside the conductor—known as Johnson–Nyquist Thermal Noise. Thermal noise is completely "white" (flat spectral density e_n = √(4·k_B·T·R) in V/√Hz) and depends ONLY on temperature T, resistance R, and measurement bandwidth B—not on the resistor material!',
          'At room temperature (T = 290 K–300 K), a convenient benchmark to memorize is that a 1.0 kΩ resistor generates e_n ≈ 4.0 nV/√Hz, a 10 kΩ resistor generates 12.8 nV/√Hz, and a 100 kΩ resistor generates 40.6 nV/√Hz. Therefore, ultra-low-noise microphone preamplifiers and sensor front ends must use low resistance values (e.g., 100 Ω–1 kΩ) in their input feedback paths.',
          'In addition to unavoidable thermal noise, real resistors generate Excess (1/f) Current Noise when DC current flows through discontinuous granular boundaries (characterized by the Noise Index in µV_rms of noise per Volt of applied DC per decade of frequency). Thick-film and carbon composition resistors have high 1/f excess noise (0 dB to +20 dB index), whereas thin-film NiCr, wirewound, and metal-foil resistors have near-zero excess noise (-30 dB to -40 dB index).',
        ],
      },
      {
        id: 'res-l15-s2',
        heading: '2. High-Frequency Parasitic Equivalent Circuit (R, L_s, C_p)',
        bodyParagraphs: [
          'At DC and low audio frequencies, a resistor is purely resistive (Z = R). At radio frequencies (MHz to GHz), a real resistor must be modeled as an ideal resistance R in series with parasitic lead/trim inductance L_s, with parasitic end-cap capacitance C_p in parallel across the resistive element.',
          'For large resistance values (e.g., R = 100 kΩ, C_p = 0.2 pF), the capacitive reactance X_C = 1/(2πfC_p) shunts the resistor above f_c = 1/(2πRC_p) ≈ 8 MHz, causing |Z(f)| to roll off like a capacitor! Conversely, for very low resistance values (e.g., R = 1 Ω, L_s = 2 nH), inductive reactance X_L = 2πfL_s dominates above f = R/(2πL_s) ≈ 80 MHz, causing |Z(f)| to rise with frequency.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-res-23-johnson-noise',
        title: 'Johnson–Nyquist Thermal Noise Density & RMS Voltage',
        latex: 'e_n = \\sqrt{4 k_B T R} \\; \\left[\\frac{\\text{V}}{\\sqrt{\\text{Hz}}}\\right], \\quad V_{n,\\text{rms}} = \\sqrt{4 k_B T R B}',
        plainText: 'e_n = sqrt(4 * k_B * T * R); V_n_rms = sqrt(4 * k_B * T * R * B)',
        variables: [
          { symbol: 'k_B', name: 'Boltzmann Constant', unit: 'J/K', description: '1.380649 × 10⁻²³ J/K' },
          { symbol: 'T', name: 'Absolute Temperature', unit: 'K', description: 'T(K) = T(°C) + 273.15 (typically 300 K)' },
          { symbol: 'R', name: 'Resistance', unit: 'Ω', description: 'Ohmic resistance generating thermal agitation' },
          { symbol: 'B', name: 'Effective Noise Bandwidth', unit: 'Hz', description: 'Equivalent brick-wall noise bandwidth Δf' },
        ],
        engineeringNotes: 'At T = 300 K, 4·k_B·T = 1.657 × 10⁻²⁰ W/Hz, so e_n ≈ 0.1287 × √R (in nV/√Hz).',
        operatingAssumptions: ['Thermal equilibrium; zero DC current (for pure Johnson noise without 1/f excess noise).'],
      },
      {
        id: 'eq-res-24-hf-impedance',
        title: 'High-Frequency Complex Impedance of a Real Resistor with Parasitics L_s and C_p',
        latex: 'Z(\\omega) = j\\omega L_s + \\frac{R}{1 + j\\omega R C_p} = \\left(\\frac{R}{1 + (\\omega R C_p)^2}\\right) + j\\omega\\left(L_s - \\frac{R^2 C_p}{1 + (\\omega R C_p)^2}\\right)',
        plainText: 'Z(w) = j*w*L_s + R / (1 + j*w*R*C_p)',
        variables: [
          { symbol: 'L_s', name: 'Parasitic Series Inductance', unit: 'H', description: '0.2–0.8 nH (SMD 0402/0603), 3–10 nH (axial THT), >1 µH (wirewound)' },
          { symbol: 'C_p', name: 'Parasitic Parallel Capacitance', unit: 'F', description: 'End-cap to end-cap capacitance (typically 0.05 pF to 0.5 pF)' },
          { symbol: '\\omega', name: 'Angular Frequency', unit: 'rad/s', description: '2πf' },
        ],
        engineeringNotes: 'Notice that when L_s = R² · C_p (roughly around R ≈ 50 Ω–150 Ω in small SMD packages), reactive terms partially cancel over a wide bandwidth! Note on model topology: this lesson places L_s in series with the R∥C_p combination; the main course (Chapter 4) draws the alternative lumped topology, (R₀ + sL_s) in parallel with C_p. Both are approximations of the same physical parasitics — which fits better depends on the resistor value and package — so do not treat either drawing as the unique HF model.',
        operatingAssumptions: ['Lumped parasitic approximation below half-wavelength package resonance.'],
      },
    ],
    workedCalculations: [
      {
        id: 'wc-res-15-audio-thermal-noise',
        title: 'Calculating Audio-Band Johnson Thermal Noise for a 100 kΩ vs. 1.0 kΩ Input Resistor',
        scenario: 'An audio preamplifier operates at T = 300 K (26.85°C) over the 20 Hz to 20,020 Hz audio bandwidth (B = 20,000 Hz). Compare the RMS thermal noise voltage generated by a 100 kΩ input resistor against a 1.0 kΩ input resistor.',
        givenParameters: [
          { symbol: 'T', value: '300', unit: 'K', description: 'Operating temperature (26.85°C)' },
          { symbol: 'B', value: '20000', unit: 'Hz', description: 'Audio noise bandwidth (20 kHz)' },
          { symbol: 'R_1', value: '100000', unit: 'Ω', description: 'High-value resistor (100 kΩ)' },
          { symbol: 'R_2', value: '1000', unit: 'Ω', description: 'Low-value resistor (1.0 kΩ)' },
        ],
        targetQuantity: 'Noise spectral density e_n (nV/√Hz) and total RMS noise voltage V_n,rms (µV) for both resistors',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate noise spectral density and RMS noise for R1 = 100 kΩ',
            formulaLatex: 'e_n(100\\,\\text{k}\\Omega) = \\sqrt{4 \\times 1.38065 \\times 10^{-23} \\times 300 \\times 10^5}, \\quad V_{n,\\text{rms}} = e_n \\sqrt{20000}',
            substitutionLatex: 'e_n = 40.70\\,\\text{nV}/\\sqrt{\\text{Hz}}, \\quad V_{n,\\text{rms}} = 40.70\\,\\text{nV}/\\sqrt{\\text{Hz}} \\times 141.42\\,\\sqrt{\\text{Hz}}',
            result: 'e_n = 40.7 nV/√Hz | V_n,rms = 5.76 µV_rms',
            explanation: '5.76 µV_rms of input hiss before any amplifier gain is applied!',
          },
          {
            stepNumber: 2,
            label: 'Calculate noise spectral density and RMS noise for R2 = 1.0 kΩ',
            formulaLatex: 'e_n(1\\,\\text{k}\\Omega) = \\sqrt{4 k_B T (1000)}, \\quad V_{n,\\text{rms}} = e_n \\sqrt{20000}',
            substitutionLatex: 'e_n = 4.070\\,\\text{nV}/\\sqrt{\\text{Hz}}, \\quad V_{n,\\text{rms}} = 4.070 \\times 141.42',
            result: 'e_n = 4.07 nV/√Hz | V_n,rms = 0.576 µV_rms (20 dB lower noise!)',
            explanation: 'Reducing R by 100× reduces RMS thermal noise voltage by √100 = 10× (20 dB).',
          },
        ],
        finalAnswer: '100 kΩ: 40.7 nV/√Hz (5.76 µV_rms in 20 kHz); 1.0 kΩ: 4.07 nV/√Hz (0.576 µV_rms in 20 kHz)',
        engineeringConclusion: 'Keep source and feedback resistances low (100 Ω–2.2 kΩ) in low-noise front ends, and use thin-film or metal-film technology to prevent 1/f excess current noise when DC bias is present.',
      },
    ],
    diagramIds: ['diag-res-08-kelvin-current-shunt'],
    calculatorIds: ['calc-res-02-power-derating', 'calc-res-08-kelvin-shunt-sense'],
    linkedAppCalculatorFormulaIds: ['ohms_law_v'],
    linkedWorkbenchPresetIds: ['rc-low-pass-filter'],
    datasheetFocusParameters: ['TCR (ppm/°C)', 'Voltage Coefficient (VCR ppm/V)', 'Noise Index (µV/V)', 'Load Life Stability (ΔR/R %)'],
    commonMistakes: [
      'Using thick-film resistors in high-voltage Precision Dividers (> 100 V) without checking Voltage Coefficient of Resistance (VCR, typically -20 to -100 ppm/V in thick film), which shifts the division ratio as voltage changes.',
    ],
    benchMeasurementTips: [
      'When measuring > 10 MΩ high-value resistors, clean PCB flux residue with isopropyl alcohol and avoid touching the leads with bare fingers (human skin resistance of 100 kΩ–2 MΩ in parallel with 10 MΩ ruins the reading!).',
    ],
    mentorPromptSuggestions: [
      'How do I calculate the total input-referred noise of a non-inverting op-amp stage including both the op-amp e_n/i_n and the Johnson noise of R1 and R2?',
    ],
  },

  // ==========================================================================
  // LESSON 16: SYSTEMATIC SELECTION WORKFLOW, FAILURE MODES, BENCH TESTING & PROJECTS
  // ==========================================================================
  {
    id: 'comp-res-lesson-16',
    chapterId: 'comp-ch-01-resistors',
    categoryId: 'comp-cat-01-resistors',
    lessonNumber: 16,
    title: 'Systematic Selection Workflow, Failure Modes, Bench Testing & Projects',
    subtitle: 'Step-by-step engineering selection checklist, open/drift/arcing failure physics, in-circuit vs. out-of-circuit DMM testing, and 5 hands-on hardware builds',
    estimatedMinutes: 30,
    difficulty: 'Professional',
    deviceClassificationsCovered: [
      'linear-fixed-passive',
      'variable-passive',
      'nonlinear-dependent-passive',
      'voltage-clamping-protection',
    ],
    canonicalSectionNumbers: [11, 12, 13, 14, 15, 16, 17, 18, 19],
    learningObjectives: [
      'Execute a complete 8-step engineering resistor selection workflow covering resistance, tolerance, TCR, derated ambient power, working voltage, pulse energy, technology, and package.',
      'Diagnose real-world resistor failure modes: open-circuit burnout, positive/negative value drift, silver-sulfide corrosion, solder-joint thermal fatigue, and high-voltage arcing.',
      'Explain why resistors almost always fail OPEN (or drift high) rather than short-circuiting, and how parallel circuit paths affect in-circuit DMM measurements.',
    ],
    prerequisiteLessonIds: ['comp-res-lesson-02', 'comp-res-lesson-04', 'comp-res-lesson-08', 'comp-res-lesson-15'],
    nextLessonId: null,
    tags: ['resistor selection', 'failure modes', 'troubleshooting', 'in-circuit measurement', 'practical projects', 'design checklist'],
    sections: [
      {
        id: 'res-l16-s1',
        heading: '1. The 8-Step Engineering Resistor Selection Workflow',
        bodyParagraphs: [
          'When specifying any resistor on a production schematic and Bill of Materials (BOM), follow this rigorous engineering sequence rather than guessing a package size or applying a blind 2× wattage rule:',
        ],
        keyBullets: [
          'Step 1 — Device Classification & Nominal Value: Confirm whether the role requires a linear fixed resistor, variable potentiometer/trimpot, nonlinear thermistor/LDR, or voltage-clamping surge device (MOV/TVS). Select nominal R from the appropriate E-series (E24 for ±5%, E96 for ±1%/±0.1%).',
          'Step 2 — Initial Tolerance & End-of-Life Error Budget: Sum initial tolerance (±0.1%, ±1%, ±5%) + TCR drift over ΔT + load-life aging drift (typically ±0.5% to ±1% over 1000 h).',
          'Step 3 — Worst-Case Continuous Power Dissipation: Calculate P_actual = I_max² · R = V_max_applied² / R at worst-case supply tolerance and load fault conditions.',
          'Step 4 — Ambient Temperature & Datasheet Derating Curve: Determine maximum local PCB ambient T_amb. Read P_allow(T_amb) from the manufacturer derating curve above 70°C, verify PCB copper pad area, and ensure T_hotspot stays ≥ 20°C–30°C below T_max.',
          'Step 5 — Maximum Working Voltage & Creepage: Verify V_applied ≤ V_max(package). For high-voltage nodes (> 150 V), use a multi-resistor series chain.',
          'Step 6 — Transient Pulse & Surge Energy: For inrush, gate drive, precharge, or snubber roles, verify single-pulse energy E_p = ∫i²R dt against the manufacturer’s pulse-load chart and choose wirewound, metal-oxide, or pulse-rated untrimmed SMD parts.',
          'Step 7 — Frequency, Noise & Parasitics: For RF (> 50 MHz), choose small thin-film SMD; for low-noise audio/sensor stages, choose low-R thin-film; for < 100 mΩ current shunts, use 4-wire Kelvin layout.',
          'Step 8 — Environmental & Safety Compliance: Specify anti-sulfur terminations (ASTM B809) for industrial/automotive environments and UL/IEC fusible flameproof ratings for mains protection paths.',
        ],
      },
      {
        id: 'res-l16-s2',
        heading: '2. In-Circuit vs. Out-of-Circuit Testing & Failure Physics',
        bodyParagraphs: [
          'When measuring a resistor soldered onto a PCB (in-circuit), parallel paths through IC ESD protection diodes, transformer windings, or adjacent divider resistors lie in parallel with the resistor under test. Consequently, an in-circuit DMM measurement can read LOWER than the resistor’s true value, but should NEVER read higher than R_nominal × (1 + Tolerance)!',
          'If a resistor measures higher than its upper tolerance bound in-circuit, it is definitively degraded or open-circuit without even desoldering it. If it measures lower than expected, lift one lead (or desolder one SMD end) to isolate it from parallel board paths and re-measure.',
        ],
        engineeringCallout: {
          type: 'measurement-tip',
          title: 'Golden Rule of In-Circuit Resistance Troubleshooting',
          text: 'Parallel board paths can only reduce apparent resistance (R_measured ≤ R_true). Therefore, any resistor that measures HIGHER than its tolerance band while still soldered in-circuit is guaranteed faulty!',
        },
      },
    ],
    equations: [
      {
        id: 'eq-res-25-total-error-budget',
        title: 'Worst-Case Total Resistance Error Budget Over Temperature & Life',
        latex: '\\left|\\frac{\\Delta R}{R_0}\\right|_{\\text{total},\\%} = \\text{Tol}_{\\text{init},\\%} + \\left(|\\text{TCR}_{\\text{ppm}}| \\cdot \\Delta T_{\\max} \\times 10^{-4}\\right) + \\text{Drift}_{\\text{life},\\%} + \\text{Drift}_{\\text{solder},\\%}',
        plainText: 'Total_Error_% = Tol_init_% + (TCR_ppm * dT_max * 1e-4) + Drift_life_% + Drift_solder_%',
        variables: [
          { symbol: '\\text{Tol}_{\\text{init},\\%}', name: 'Initial Purchase Tolerance', unit: '%', description: 'Room-temperature tolerance (e.g., 0.1%, 1%, 5%)' },
          { symbol: '\\Delta T_{\\max}', name: 'Maximum Temperature Excursion', unit: '°C', description: '|T_hotspot - 25°C|' },
          { symbol: '\\text{Drift}_{\\text{life},\\%}', name: 'Load-Life Aging Drift', unit: '%', description: 'Datasheet 1000 h / 10,000 h stability spec' },
          { symbol: '\\text{Drift}_{\\text{solder},\\%}', name: 'Soldering Heat Shift', unit: '%', description: 'Reflow thermal shock resistance shift (typically 0.05%–0.25%)' },
        ],
        engineeringNotes: 'Used in aerospace, medical, and precision instrumentation worst-case circuit analysis (WCCA).',
        operatingAssumptions: ['Worst-case linear addition of independent drift mechanisms.'],
        linkedCalculatorId: 'calc-res-02-power-derating',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-res-16-wcca-error-budget',
        title: 'Worst-Case Error Budget Analysis (WCCA) for a Precision Sense Resistor',
        scenario: 'Perform a worst-case end-of-life error budget for a ±0.1% thin-film resistor (TCR = ±25 ppm/°C, reflow solder shift = ±0.05%, 10,000-hour load-life drift = ±0.15%) operating at a hot-spot temperature of 105°C (ΔT = 80°C above 25°C).',
        givenParameters: [
          { symbol: '\\text{Tol}_{\\text{init}}', value: '0.10', unit: '%', description: 'Initial tolerance at 25°C' },
          { symbol: '\\text{TCR}', value: '25', unit: 'ppm/°C', description: 'Temperature coefficient' },
          { symbol: '\\Delta T', value: '80', unit: '°C', description: 'Excursion from 25°C to 105°C' },
          { symbol: '\\text{Drift}_{\\text{solder+life}}', value: '0.20', unit: '%', description: 'Combined reflow (0.05%) + load-life (0.15%) drift' },
        ],
        targetQuantity: 'Thermal TCR drift % and total worst-case end-of-life tolerance %',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate thermal TCR drift percentage over ΔT = 80°C',
            formulaLatex: '\\text{Drift}_{\\text{TCR},\\%} = 25\\,\\text{ppm}/^\\circ\\text{C} \\times 80\\,^\\circ\\text{C} \\times 10^{-4}',
            substitutionLatex: '\\text{Drift}_{\\text{TCR},\\%} = 2000\\,\\text{ppm} = 0.20\\%',
            result: '±0.20% thermal drift',
            explanation: '2000 ppm equals 0.20%.',
          },
          {
            stepNumber: 2,
            label: 'Sum all worst-case error contributors',
            formulaLatex: '\\left|\\frac{\\Delta R}{R_0}\\right|_{\\text{total}} = 0.10\\% + 0.20\\% + 0.05\\% + 0.15\\%',
            substitutionLatex: '0.10 + 0.20 + 0.05 + 0.15',
            result: '±0.50% worst-case end-of-life error',
            explanation: 'A "0.1% resistor" can deviate by up to ±0.50% over temperature and 10,000 hours of operation.',
          },
        ],
        finalAnswer: 'TCR Drift = ±0.20%; Total Worst-Case End-of-Life Tolerance = ±0.50%',
        engineeringConclusion: 'Worst-Case Circuit Analysis (WCCA) ensures your analog front end remains within specification on day 3,650 at 105°C, not just on day 1 at 25°C.',
      },
    ],
    diagramIds: ['diag-res-02-voltage-divider-loaded', 'diag-res-08-kelvin-current-shunt'],
    calculatorIds: ['calc-res-02-power-derating', 'calc-res-07-series-parallel-network'],
    linkedAppCalculatorFormulaIds: ['ohms_law_v', 'voltage_divider'],
    linkedWorkbenchPresetIds: ['dc-voltage-divider', 'wheatstone-bridge-sensor'],
    datasheetFocusParameters: ['Endurance at 70°C (1000h/10000h)', 'Sulfur Resistance (ASTM B809)', 'Resistance to Soldering Heat'],
    commonMistakes: [
      'Measuring a 100 kΩ resistor in-circuit while the board is still powered or while filter capacitors are charged, causing the DMM ohmmeter to display negative or wildly erroneous resistance.',
    ],
    benchMeasurementTips: [
      'Use your DMM’s low-voltage Ohm mode (< 0.4 V test voltage) when measuring resistors in-circuit so silicon PN junctions (0.6 V) are not forward-biased during the test.',
    ],
    mentorPromptSuggestions: [
      'Walk me through a complete Worst-Case Circuit Analysis (WCCA) for a 48 V telecom bus voltage sense divider driving a 3.3 V 12-bit ADC.',
    ],
  },
];
