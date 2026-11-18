import { CurriculumLesson } from '../../types';

export const LESSON_3_DRIFT_AND_SIGNAL_PROPAGATION: CurriculumLesson = {
  id: 'ch2-drift-and-signal-propagation',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_2_QUANTITIES',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 2: Fundamental Electrical Quantities',
  title: 'Electron Drift Velocity and Signal Propagation: The Dual Speed Paradox',
  shortDescription: 'Resolve the classic paradox of electricity: why physical electrons drift at snail speeds (~0.1 mm/s) while electrical signals propagate near light speed (~200,000 km/s).',
  estimatedMinutes: 30,
  learningObjectives: [
    'Contrast random thermal Fermi velocity (v_th ≈ 10⁶ m/s) with directional drift velocity (v_d ≈ 10⁻⁴ m/s).',
    'Derive and calculate electron drift velocity using v_d = I / (n · q · A).',
    'Explain why electrical signals and energy propagate through electromagnetic wave fields in the surrounding dielectric at velocity v_p = c / √(ε_r) ≈ 0.5c to 0.7c.',
    'Describe the Drude model of electron scattering, mean free time τ, and electrical mobility µ.'
  ],
  prerequisites: ['ch2-electric-current'],
  whyItMatters: 'Understanding signal propagation velocity vs electron drift is the cornerstone of high-speed digital PCB design, transmission lines, impedance matching, propagation delay, and RF electronics. It eliminates the fatal misconception that electrons must travel across a wire before energy can arrive at the load.',
  intuitionAnalogy: 'Imagine a 1-kilometer-long rigid metal pipe completely packed with steel ball bearings touching end-to-end. When you push one new ball bearing into the entrance at 1 mm/second, a ball bearing pops out of the other end almost instantly (at the speed of sound through steel, ~5000 m/s). The individual ball bearings move at only 1 mm/s, but the compression wave (the signal) travels at 5000 m/s. In an electrical wire, the wire is already packed with 10²⁸ electrons per cubic meter; the electric field travels through the surrounding space near the speed of light, exerting a force on all electrons simultaneously.',
  microscopicPhysics: 'Free electrons in a metal are in continuous, chaotic thermal motion at the Fermi velocity (v_F ≈ 1.57 × 10⁶ m/s in copper). In the absence of an applied electric field, the vector sum of velocities is zero (no net current). When an electric field \\vec{E} is applied across the conductor, it imposes a tiny net bias drift velocity: \\vec{v}_d = -\\mu_e \\vec{E} = -\\frac{e \\tau}{m_e} \\vec{E}, where τ is the mean time between lattice collisions (τ ≈ 2.5 × 10⁻¹⁴ s) and m_e is electron mass. For typical 1 A current in 1 mm² copper wire, v_d is only ~0.074 mm/s! Meanwhile, the electromagnetic field propagates through the dielectric insulator surrounding the copper at phase velocity v_p = 1 / \\sqrt{\\mu_0 \\varepsilon_0 \\varepsilon_r} = c / \\sqrt{\\varepsilon_r} ≈ 1.5 × 10⁸ to 2.0 × 10⁸ m/s (50% to 70% of c). Energy flows via the Poynting vector \\vec{S} = \\vec{E} \\times \\vec{H} through the dielectric space around the conductors into the load.',
  formalDefinition: 'Drift velocity (\\vec{v}_d) is the net average directional velocity acquired by mobile charge carriers in a conductor due to an applied electric field. Signal propagation velocity (v_p) is the speed at which electromagnetic waves (and associated voltage/current wavefronts) travel along a transmission line dielectric medium.',
  coreTheory: 'Key Mathematical & Physical Relationships:\n1. Drift Velocity Equation:\n   I = n \\cdot q \\cdot A \\cdot v_d \\quad \\Longleftrightarrow \\quad v_d = \\frac{I}{n \\cdot q \\cdot A}\n   where:\n   - I = macroscopic current (A)\n   - n = free carrier density (m⁻³; for copper, n = 8.49 × 10²⁸ m⁻³)\n   - q = elementary charge magnitude (1.602 × 10⁻¹⁹ C)\n   - A = cross-sectional area of conductor (m²)\n   - v_d = drift velocity (m/s)\n2. Drude Mobility Relation:\n   v_d = \\mu \\cdot E = \\frac{q \\tau}{m^*} E\n   where µ is electron mobility (m²/(V·s)), τ is relaxation collision time, and m* is effective mass.\n3. Electromagnetic Wave Propagation Speed:\n   v_p = \\frac{c}{\\sqrt{\\varepsilon_r}}\n   In FR-4 PCB laminate (ε_r ≈ 4.2), signal velocity is:\n   v_p = \\frac{3.0 \\times 10^8 \\text{ m/s}}{\\sqrt{4.2}} \\approx 1.46 \\times 10^8 \\text{ m/s} \\approx 14.6 \\text{ cm/ns} \\approx 5.75 \\text{ inches/ns}\n4. Propagation Delay:\n   t_{\\text{pd}} = \\frac{1}{v_p} = \\frac{\\sqrt{\\varepsilon_r}}{c} \\approx 6.85 \\text{ ps/mm} \\approx 174 \\text{ ps/inch}.',
  mathematicalModel: [
    {
      id: 'eq-drift-velocity',
      name: 'Drift Velocity Calculation',
      latex: 'v_d = \\frac{I}{n \\cdot e \\cdot A}',
      plain: 'v_d = I / (n * e * A)',
      variables: [
        { symbol: 'v_d', meaning: 'Electron Drift Velocity', unit: 'Meters per second (m/s)' },
        { symbol: 'I', meaning: 'Conductor Current', unit: 'Amperes (A)' },
        { symbol: 'n', meaning: 'Free Electron Density (Copper: 8.49 × 10²⁸)', unit: 'Electrons / m³' },
        { symbol: 'e', meaning: 'Elementary Charge (1.602 × 10⁻¹⁹)', unit: 'Coulombs (C)' },
        { symbol: 'A', meaning: 'Cross-Sectional Area', unit: 'Square Meters (m²)' }
      ],
      workedSubstitution: 'I = 2.0 A, n = 8.49 x 10^28 m^-3, e = 1.602 x 10^-19 C, A = 1.0 x 10^-6 m^2 (1 mm^2) => v_d = 2.0 / (8.49e28 * 1.602e-19 * 1e-6) = 1.47 x 10^-4 m/s (0.147 mm/s)',
      result: '0.147 mm/s',
      calculatorFormulaId: 'drift_velocity'
    },
    {
      id: 'eq-signal-velocity',
      name: 'Signal Propagation Velocity in Dielectric',
      latex: 'v_p = \\frac{c}{\\sqrt{\\varepsilon_r}}',
      plain: 'v_p = c / sqrt(eps_r)',
      variables: [
        { symbol: 'v_p', meaning: 'Signal Phase Velocity', unit: 'Meters per second (m/s)' },
        { symbol: 'c', meaning: 'Speed of Light in Vacuum (2.998 × 10⁸)', unit: 'm/s' },
        { symbol: '\\varepsilon_r', meaning: 'Relative Dielectric Constant of Substrate', unit: 'Dimensionless' }
      ],
      workedSubstitution: 'c = 3.0 x 10^8 m/s, eps_r = 4.0 (Typical PCB) => v_p = 3.0e8 / sqrt(4.0) = 1.50 x 10^8 m/s (15 cm/ns)',
      result: '1.50 × 10⁸ m/s'
    }
  ],
  derivationSteps: [
    'Consider a conductor segment of length L and cross-sectional area A carrying current I.',
    'The total mobile charge within this volume is Q = n · e · Volume = n · e · (A · L).',
    'The time required for this charge volume to drift through length L is Delta_t = L / v_d.',
    'Current is rate of charge flow: I = Q / Delta_t = (n · e · A · L) / (L / v_d) = n · e · A · v_d.',
    'Solving for v_d yields: v_d = I / (n · e · A).'
  ],
  assumptions: [
    'Drude free electron gas model with single valence electron per copper atom.',
    'Uniform current density across conductor cross-section (low frequency / DC regime, no skin effect).'
  ],
  workedExample: {
    problemStatement: 'A 2.50-meter-long AWG 18 copper wire (diameter d = 1.024 mm, cross-sectional area A = 8.23 × 10⁻⁷ m²) connects a 12.0 V automotive battery to a headlamp drawing I = 4.50 A.\n(a) Calculate the average electron drift velocity v_d in mm/s.\n(b) How long does it take an individual electron to drift the entire 2.50 m length of the wire?\n(c) Calculate the time required for the electrical signal (electromagnetic wavefront in PVC insulation, ε_r = 3.0) to reach the headlamp after the switch is closed.',
    givenValues: {
      'Current (I)': '4.50 A',
      'Area (A)': '8.23 x 10^-7 m²',
      'Copper Carrier Density (n)': '8.49 x 10^28 m^-3',
      'Wire Length (L)': '2.50 m',
      'Insulation Relative Permittivity (ε_r)': '3.00',
      'Speed of Light (c)': '3.00 x 10^8 m/s'
    },
    stepByStepSolution: [
      'Step 1: Calculate drift velocity: v_d = I / (n * e * A) = 4.50 / (8.49e28 * 1.602e-19 * 8.23e-7) = 4.50 / (11.193e3) = 4.02 x 10^-4 m/s = 0.402 mm/s.',
      'Step 2: Calculate electron travel time: t_electron = L / v_d = 2.50 m / (4.02 x 10^-4 m/s) = 6218.9 seconds ≈ 103.6 minutes (1.73 hours).',
      'Step 3: Calculate EM signal propagation velocity: v_p = c / sqrt(ε_r) = (3.00 x 10^8 m/s) / sqrt(3.00) = (3.00 x 10^8) / 1.732 = 1.732 x 10^8 m/s.',
      'Step 4: Calculate signal arrival time: t_signal = L / v_p = 2.50 m / (1.732 x 10^8 m/s) = 1.44 x 10^-8 s = 14.4 nanoseconds.'
    ],
    finalAnswer: 'Drift Velocity = 0.402 mm/s; Electron Travel Time = 1.73 hours; Signal Arrival Time = 14.4 nanoseconds'
  },
  circuitDiagram: {
    title: 'Drift Motion vs Electromagnetic Signal Wavefront Propagation',
    circuitId: 'ch2-drift-vs-wavefront',
    type: 'SCHEMATIC',
    asciiDiagram: `  [ Switch Closes at t = 0 ]
        +---[ / ]-------------------------> Signal Wavefront (v_p ≈ 150,000 km/s) ---> [ Load ]
        |                                 (Electric Field E established in ns)           |
     +----+                                                                            +----+
     | +  |                                                                            |    |
     |    | (Battery)                     <- - - - - - - - - - - - - - - - - - - - -   | R  |
     | -  |                               Electron Drift (v_d ≈ 0.1 mm/s)              |    |
     +----+                                                                            +----+
        |                                                                                |
        +--------------------------------------------------------------------------------+`,
    diagramExplanation: {
      whatItRepresents: 'Physical comparison showing rapid electromagnetic wave propagation (voltage wavefront) versus slow electron drift velocity.',
      keyParts: ['Power Source', 'Fast Closing Switch', 'Transmission Conductor Line', 'Load Resistor'],
      signalRelationships: 'When switch closes, an electric field wavefront sweeps down the wire at v_p ≈ 15 cm/ns, immediately establishing a local electric field at the load in nanoseconds.',
      whatToNotice: 'The load turns ON in nanoseconds not because electrons traveled from the battery to the load, but because local electrons already inside the load feel the electric field immediately.',
      commonMistake: 'Believing electricity works like an empty pipe that must be filled with electrons from the battery before the light can turn on.'
    }
  },
  visuals: [
    {
      id: "ch2-drift-and-signal-propagation-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "The switch that seems instant",
      caption: "Flick a light switch and the lamp responds immediately — yet the electrons inside the wire crawl slower than a snail. Resolving that paradox is this lesson: two very different speeds live in the same wire.",
      photo: {
        src: "/photos/ch2-l03-light-switch.jpg",
        alt: "The switch that seems instant",
        fileName: "White light switch.jpg",
        credit: "Santeri Viinamäki",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:White_light_switch.jpg",
      },
    },
    {
      id: "ch2-drift-and-signal-propagation-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "The two speeds in a wire",
      caption: "The electric field races along the wire at about two-thirds the speed of light, while each electron drifts at roughly a tenth of a millimetre per second. The lamp obeys the field, not the individual electrons.",
      primary: true,
      diagramId: "ch2-d-two-speeds",
    },
    {
      id: "ch2-drift-and-signal-propagation-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "The moment the switch closes",
      caption: "Watch three snapshots: electrons jiggling randomly; the field wavefront sweeping along the wire; then every electron in the whole circuit drifting together at once. That simultaneity is why distant lamps light without waiting for electrons to arrive.",
      diagramId: "ch2-p-switch-sequence",
    },
    {
      id: "ch2-drift-and-signal-propagation-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Seeing the signal arrive",
      caption: "An oscilloscope makes propagation visible: waveforms appear on screen nanoseconds after a signal is launched. Instruments like this one measure the field's journey — the drift of individual electrons is far too slow to see.",
      photo: {
        src: "/photos/ch2-l03-oscilloscope.jpg",
        alt: "Seeing the signal arrive",
        fileName: "Screen of Hameg Oscilloscope HMO3004 Series.jpg",
        credit: "Ordercrazy",
        license: "CC0",
        licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Screen_of_Hameg_Oscilloscope_HMO3004_Series.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'Length Matching in DDR RAM / High-Speed Buses: Because signals propagate at ~5.75 inches/nanosecond (about 174 ps/inch for FR-4 with ε_r ≈ 4.2, as derived in the core theory above) on PCB traces, traces in a high-speed parallel bus (like DDR4/DDR5) must have matched trace lengths within ±0.5 mm to prevent data skew.',
    'Poynting Energy Flow: High-voltage transmission lines transfer gigawatts of power through the air and electromagnetic fields around the conductors, not inside the physical copper itself.'
  ],
  measurementProcedure: {
    tool: 'OSCILLOSCOPE',
    steps: [
      'Connect a fast pulse generator (rise time < 1 ns) to the input of a 1.00-meter RG-58 coaxial cable (50 Ω).',
      'Connect Channel 1 of a high-bandwidth oscilloscope to the cable input (T-connector).',
      'Connect Channel 2 of the oscilloscope to the 50 Ω terminated output of the cable.',
      'Measure the time delay Delta_t between the 50% rising edges of Channel 1 and Channel 2.',
      'Calculate signal velocity: v_p = 1.00 m / Delta_t (for solid polyethylene, v_p ≈ 2.0 × 10⁸ m/s, yielding Delta_t ≈ 5.0 ns).'
    ],
    expectedReading: 'Propagation delay Delta_t ≈ 5.0 ns per meter of coaxial cable.',
    safetyPrecautions: ['Ensure 50 Ω termination matches signal generator output to avoid reflections and signal distortion.']
  },
  commonMisconceptions: [
    {
      misconception: 'Electrons travel at the speed of light from the battery switch to the light bulb.',
      scientificReality: 'Electrons physically drift at speeds less than 1 mm per second (slower than a snail). It is the electromagnetic wave (electric field) that travels along the wires near the speed of light (~200,000 km/s), accelerating local electrons already present inside the bulb filament.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'High-speed SPI / QSPI flash memory experiences corrupted data reads at 80 MHz clock frequency',
      probableCause: 'Propagation delay mismatch (skew) between SPI Clock (SCK) and Master In Slave Out (MISO) traces',
      diagnosticCheck: 'Probe SCK and MISO at the microcontroller pins with 500 MHz oscilloscope; check if data setup time t_su is violated',
      remedy: 'Match PCB trace lengths between SCK, MOSI, and MISO traces, or adjust MCU internal sampling clock phase / delay register'
    }
  ],
  hardwareApplication: 'High-speed PCB routing (DDR, PCIe, USB 3.0), transmission line impedance matching, and Time-Domain Reflectometry (TDR) cable fault detection.',
  practiceQuestions: [
    {
      id: 'q-ch2-3',
      question: 'A PCB microstrip trace on standard FR-4 substrate has an effective relative dielectric constant ε_eff = 3.24. What is the signal propagation delay t_pd per centimeter of trace length?',
      options: [
        't_pd = 60.0 ps/cm',
        't_pd = 600 ps/cm',
        't_pd = 6.00 ns/cm',
        't_pd = 1.00 ps/cm'
      ],
      correctOptionIndex: 0,
      explanation: 'Signal velocity v_p = c / sqrt(ε_eff) = (3.0 × 10¹⁰ cm/s) / sqrt(3.24) = (3.0 × 10¹⁰) / 1.80 = 1.667 × 10¹⁰ cm/s. Propagation delay t_pd = 1 / v_p = 1 / (1.667 × 10¹⁰ cm/s) = 6.00 × 10⁻¹¹ s/cm = 60.0 ps/cm.',
      hint: 'Propagation delay is the inverse of signal velocity: t_pd = sqrt(ε_eff) / c.',
      punjabiExplanation: 'ਸਿਗਨਲ ਵੇਲੋਸਿਟੀ $v_p = c / \\sqrt{\\varepsilon_{\\text{eff}}} = (3.0 \\times 10^{10}) / 1.80 = 1.667 \\times 10^{10}\\text{ cm/s}$ ਹੈ। ਪ੍ਰੋਪੇਗੇਸ਼ਨ ਦੇਰੀ $t_{\\text{pd}} = 1 / v_p = 60.0\\text{ ps/cm}$ ਬਣਦੀ ਹੈ।'
    }
  ],
  masteryCheck: {
    prompt: 'Explain why a light bulb turns ON instantaneously when you flip a wall switch 10 meters away, even though individual electrons take several hours to travel that distance.',
    rubricCriteria: [
      'Explains that the wire is already fully populated with free conduction electrons (~10²⁸ m⁻³).',
      'Identifies that closing the switch launches an electromagnetic wavefront through the dielectric medium at velocity v_p = c / √(ε_r) ≈ 2 × 10⁸ m/s.',
      'Explains that this electric field reaches the bulb in ~50 nanoseconds, instantly exerting force on electrons already inside the tungsten filament.'
    ]
  },
  bookReferences: [
    {
      bookId: 'hayt',
      bookTitle: 'Engineering Electromagnetics (9th Edition)',
      author: 'Hayt & Buck',
      chapter: 'Chapter 5: Conductors and Dielectrics',
      pageNumber: 122,
      sectionTitle: '5.1 Current and Current Density'
    }
  ],
  punjabiSummary: 'ਇਲੈਕਟ੍ਰੌਨਾਂ ਦੀ ਅਸਲ ਰਫਤਾਰ (Drift Velocity, $v_d$) ਬਹੁਤ ਧੀਮੀ ਹੁੰਦੀ ਹੈ (ਲਗਭਗ 0.1 ਮਿਲੀਮੀਟਰ ਪ੍ਰਤੀ ਸੈਕਿੰਡ), ਪਰ ਬਿਜਲਈ ਸਿਗਨਲ ਅਤੇ ਐਨਰਜੀ ਤਾਰ ਦੇ ਆਲੇ-ਦੁਆਲੇ ਇਲੈਕਟ੍ਰੋਮੈਗਨੈਟਿਕ ਵੇਵ ਰਾਹੀਂ ਰੋਸ਼ਨੀ ਦੀ ਗਤੀ ($~200,000\\text{ km/s}$) ਨਾਲ ਸਫ਼ਰ ਕਰਦੀ ਹੈ। ਇਸ ਲਈ ਸਵਿੱਚ ਦਬਾਉਂਦੇ ਹੀ ਬੱਲਬ ਤੁਰੰਤ ਜਗ ਪੈਂਦਾ ਹੈ।'
};
