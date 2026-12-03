import { CurriculumLesson } from '../../types';

export const LESSON_11_MATERIALS_COMPARISON: CurriculumLesson = {
  id: 'ch1-materials-comparison',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_1_INTRO',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'FOUNDATION',
  moduleTitle: 'Chapter 1: Nature of Electricity & Atomic Structure',
  title: 'Conductors vs. Insulators vs. Semiconductors: Comparative Analysis and Band Diagrams',
  shortDescription: 'Master the comprehensive comparative matrix of electronic materials: band structures, carrier densities, resistivity ranges, and contrasting temperature coefficients.',
  estimatedMinutes: 28,
  learningObjectives: [
    'Construct and contrast the energy band diagrams for conductors (overlapping bands), semiconductors (E_g ≈ 1 eV), and insulators (E_g > 5 eV).',
    'Compare carrier concentrations across material classes spanning over 22 orders of magnitude (10²⁸ m⁻³ down to < 10⁶ m⁻³).',
    'Explain the contrasting physical mechanisms behind positive temperature coefficients (+PTC in metals) and negative temperature coefficients (-NTC in intrinsic semiconductors).',
    'Select optimal electronic materials for conductors, dielectrics, and active semiconductor devices based on engineering trade-offs.'
  ],
  prerequisites: ['ch1-conductors', 'ch1-insulators', 'ch1-semiconductors-first-principles'],
  whyItMatters: 'Every circuit board combines all three material classes in intimate proximity: copper traces (conductors) guide signals, FR-4 epoxy and ceramic (insulators) isolate power rails and store charge, while silicon chips (semiconductors) switch and amplify currents. Choosing the wrong material class or ignoring thermal coefficients leads to circuit failure and fire hazards.',
  intuitionAnalogy: 'Think of the three material classes like three types of traffic networks:\n1. Conductor: A 100-lane superhighway packed bumper-to-bumper with moving cars. If it gets hotter (foggy/rainy), drivers slow down slightly (+PTC resistance increases).\n2. Insulator: A canyon with a 500-foot vertical wall. Cars cannot cross the canyon under any normal circumstance.\n3. Semiconductor: A canyon with a small 2-foot footbridge. At freezing temperatures, no cars cross. But as the sun warms the bridge, an exponential stream of cars begins crossing, making traffic flow much easier as temperature rises (-NTC resistance drops).',
  microscopicPhysics: 'The macroscopic electrical behavior of any solid material is governed entirely by the width of its forbidden energy bandgap E_g and the location of its Fermi energy level E_F:\n- Conductors: The valence band and conduction band physically overlap (E_g = 0 eV) or the highest occupied band is only partially filled. A continuous spectrum of vacant quantum states exists immediately above the Fermi level, allowing electrons to gain kinetic energy from an infinitesimal electric field with zero energy threshold. Free carrier density is massive (n ~ 10²⁸ m⁻³).\n- Semiconductors: The filled valence band is separated from the empty conduction band by a narrow bandgap (E_g ~ 0.5 to 2.0 eV for conventional semiconductors; wide-bandgap SiC at 3.26 eV and GaN at 3.40 eV lie above this range). At room temperature, thermal excitation promotes a moderate concentration of carriers (n_i ~ 10¹⁶ m⁻³ in Si), which increases exponentially with temperature: n_i ∝ exp(-E_g / 2kT).\n- Insulators: The bandgap is immense (E_g > 5 to 9 eV). Because thermal energy at 300K is only 0.0259 eV, the probability exp(-E_g / 2kT) is about 10⁻⁴² at E_g = 5 eV and 300 K (and far smaller for larger gaps), leaving the conduction band completely vacant (n < 10⁶ m⁻³).',
  formalDefinition: 'The tripartite classification of electronic materials categorizes solid matter into conductors (overlapping/partially filled bands, high conductivity σ > 10⁶ S/m), semiconductors (moderate bandgap E_g ~ 1 eV, intermediate conductivity σ ~ 10⁻⁶ to 10² S/m), and insulators (large bandgap E_g > 5 eV, negligible conductivity σ < 10⁻¹² S/m).',
  coreTheory: 'Comprehensive Engineering Comparison Matrix:\n\n1. Valence Electrons:\n   - Conductor: 1 to 3 (loosely bound)\n   - Semiconductor: 4 (covalent lattice)\n   - Insulator: often 7 to 8 in elemental solids (heuristic only — diamond has 4, and compounds such as SiO_2 have no single valence count); the operative criterion is large bandgap / strong bond structure\n\n2. Bandgap Energy (E_g at 300K):\n   - Conductor: 0.0 eV (Overlapping bands)\n   - Semiconductor: 1.12 eV (Silicon), 0.66 eV (Germanium), 1.42 eV (GaAs)\n   - Insulator: 5.5 eV (Diamond), ~9.0 eV (SiO_2)\n\n3. Free Carrier Density (n at 300K):\n   - Conductor: ~10²⁸ to 10²⁹ m⁻³\n   - Semiconductor: ~10¹⁶ m⁻³ (intrinsic Silicon)\n   - Insulator: < 10⁶ m⁻³\n\n4. Electrical Resistivity (ρ at 300K):\n   - Conductor: 10⁻⁸ to 10⁻⁶ Ω·m (Copper: 1.68 × 10⁻⁸ Ω·m)\n   - Semiconductor: 10⁻³ to 10⁴ Ω·m (Silicon: ~2.3 × 10³ Ω·m)\n   - Insulator: 10¹² to 10²⁰ Ω·m (Teflon: ~10¹⁸ Ω·m)\n\n5. Temperature Coefficient of Resistance (α):\n   - Conductor: Positive (+PTC, α ≈ +0.004 / °C). Increasing T increases phonon scattering.\n   - Semiconductor: Negative (-NTC, α < 0). Increasing T exponentially multiplies carrier density n_i.\n   - Insulator: Negative (-NTC at extreme temperatures prior to dielectric breakdown).',
  mathematicalModel: [
    {
      id: 'eq-temp-coeff-resistance',
      name: 'Temperature Coefficient of Resistance Formula',
      latex: 'R(T) = R_0 \\left[ 1 + \\alpha_0 (T - T_0) \\right]',
      plain: 'R(T) = R_0 * [1 + alpha_0 * (T - T_0)]',
      variables: [
        { symbol: 'R(T)', meaning: 'Resistance at Temperature T', unit: 'Ohms (\\Omega)' },
        { symbol: 'R_0', meaning: 'Reference Resistance at Room Temperature T_0 (20°C)', unit: 'Ohms (\\Omega)' },
        { symbol: '\\alpha_0', meaning: 'Temperature Coefficient of Resistance', unit: 'per °C (/°C)' },
        { symbol: 'T - T_0', meaning: 'Temperature Differential (\\Delta T)', unit: '°C' }
      ],
      workedSubstitution: 'R_0 = 100.0 Ohm (Copper, alpha = +0.00393 /°C), Delta_T = 60°C => R(80°C) = 100 * [1 + (0.00393 * 60)] = 100 * 1.2358 = 123.58 Ohms',
      result: '123.6 \\Omega',
      calculatorFormulaId: 'temp_resistance_linear'
    },
    {
      id: 'eq-semiconductor-arrhenius',
      name: 'Semiconductor Resistivity Thermal Dependence',
      latex: '\\rho(T) = \\rho_0 \\exp\\left( \\frac{E_g}{2 k_B T} \\right)',
      plain: 'rho(T) = rho_0 * exp(E_g / (2 * k_B * T))',
      variables: [
        { symbol: '\\rho(T)', meaning: 'Intrinsic Semiconductor Resistivity', unit: 'Ohm-meters (\\Omega\\cdot m)' },
        { symbol: 'E_g', meaning: 'Bandgap Energy', unit: 'Joules (J) or eV' },
        { symbol: 'k_B', meaning: 'Boltzmann Constant (8.617 x 10^-5 eV/K)', unit: 'eV/K' },
        { symbol: 'T', meaning: 'Absolute Temperature', unit: 'Kelvin (K)' }
      ],
      workedSubstitution: 'E_g = 1.12 eV, T1 = 300K, T2 = 350K => Exponential decrease in resistivity by factor of ~22x',
      result: '22x decrease in \\rho'
    }
  ],
  derivationSteps: [
    'In metals, carrier density n is fixed by atomic valence. Increased temperature increases lattice vibration amplitude (phonon density), reducing relaxation time tau proportional to 1/T, resulting in linear resistance increase R proportional to T (+PTC).',
    'In intrinsic semiconductors, carrier concentration is thermally activated across bandgap E_g: n_i ∝ T^(3/2) · exp(-E_g / 2kT).',
    'Because the exponential carrier increase dominates over mobility degradation, conductivity sigma = q·n_i·(mu_n + mu_p) increases exponentially with T, resulting in negative temperature coefficient (-NTC).'
  ],
  assumptions: [
    'Linear temperature approximation valid for metals within normal operating range (-50°C to +150°C).',
    'Pure intrinsic semiconductor regime without degenerate high-doping effects.'
  ],
  workedExample: {
    problemStatement: 'A precision sensing probe contains two sensor elements side-by-side: (1) A platinum thin-film metal RTD with resistance R_0 = 100.0 Ω at 0 °C (temperature coefficient α = +0.00385 / °C), and (2) An NTC semiconductor thermistor with resistance R_0 = 10,000 Ω at 25 °C (temperature coefficient α = -0.0450 / °C, or -4.5% per °C).\nCalculate the resistance of both sensor elements when the temperature reaches 65 °C.',
    givenValues: {
      'Platinum RTD R_0': '100.0 Ω (at 0 °C)',
      'Platinum α': '+0.00385 / °C',
      'NTC Thermistor R_0': '10,000 Ω (at 25 °C)',
      'NTC α': '-0.0450 / °C',
      'Target Temperature': '65 °C'
    },
    stepByStepSolution: [
      'Step 1: Calculate Platinum RTD resistance at 65 °C: ΔT_RTD = 65 - 0 = 65 °C. R_RTD = 100.0 * [1 + (0.00385 * 65)] = 100.0 * [1 + 0.25025] = 125.03 Ohms.',
      'Step 2: Calculate NTC Thermistor resistance at 65 °C: ΔT_NTC = 65 - 25 = 40 °C. Using exponential NTC model R(T) = R_0 * exp(α * ΔT): R_NTC = 10,000 * exp(-0.0450 * 40) = 10,000 * exp(-1.80) = 10,000 * 0.1653 = 1653 Ohms.',
      'Step 3: Contrast behaviors: The metallic conductor increased resistance by +25.0%, while the semiconductor thermistor decreased resistance by -83.5%.'
    ],
    finalAnswer: 'Platinum RTD = 125.0 Ω (+25%); NTC Thermistor = 1653 Ω (-83.5%)'
  },
  circuitDiagram: {
    title: 'Energy Band Diagram Comparison: Conductor vs Semiconductor vs Insulator',
    circuitId: 'ch1-band-comparison',
    type: 'BLOCK',
    asciiDiagram: `  CONDUCTOR (Metal)                 SEMICONDUCTOR (Silicon)               INSULATOR (Diamond/Glass)
  --------------------------        --------------------------            --------------------------
  CONDUCTION BAND                   CONDUCTION BAND (Empty at 0K)         CONDUCTION BAND (Completely Empty)
  ==========================        --------------------------            --------------------------
  (Bands Overlap: E_g = 0 eV)                 ^                                       ^
  ==========================                  | Bandgap E_g ~ 1.1 eV                  | Huge Bandgap E_g > 5 eV
  VALENCE BAND                                v                                       v
  (Abundant Free Carriers)          --------------------------            --------------------------
  --------------------------        VALENCE BAND (Full at 0K)             VALENCE BAND (Completely Filled)
                                    --------------------------            --------------------------
  Resistivity: ~10^-8 Ohm·m         Resistivity: 10^-3 to 10^4 Ohm·m      Resistivity: > 10^14 Ohm·m
  Temp Coeff: +PTC (Increases R)    Temp Coeff: -NTC (Decreases R)        Temp Coeff: -NTC (Stable / Non-conductive)`,
    diagramExplanation: {
      whatItRepresents: 'Energy band alignments and forbidden gaps for conductor, semiconductor, and insulator.',
      keyParts: ['Conduction band (E_C)', 'Valence band (E_V)', 'Forbidden energy gap (E_g)'],
      signalRelationships: 'Zero bandgap allows instant electron flow. Moderate bandgap allows thermal or doping control. Huge bandgap blocks electron flow.',
      whatToNotice: 'Conductors require zero energy to move electrons into empty states, whereas semiconductors require thermal/optical energy or electric field excitation.',
      commonMistake: 'Confusing the terms "Bandgap" (energy in eV) and "Resistivity" (resistance to current flow in Ω·m).'
    }
  },
  visuals: [
    {
      id: "ch1-materials-comparison-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "All three material classes on one board",
      caption: "A single circuit board is this lesson in hardware: copper tracks (conductor) carry current, the green board and chip packages (insulators) keep it apart, and the black chips (semiconductors) do the thinking. Materials are chosen by where they sit in this lesson's comparison.",
      photo: {
        src: "/photos/ch1-l11-circuit-board.jpg",
        alt: "All three material classes on one board",
        fileName: "Macro circuit board.JPG",
        credit: "Ingo Dierking",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Macro_circuit_board.JPG",
      },
    },
    {
      id: "ch1-materials-comparison-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Conductivity is a head-count",
      caption: "The deepest difference between the three classes is how many electrons are free to move: a metal offers around 10²⁸ per cubic metre, pure silicon about 10¹⁶ — and an insulator effectively none. The band comparison in the schematic below explains WHY the counts differ so wildly.",
      diagramId: "ch1-d-carrier-availability",
    },
    {
      id: "ch1-materials-comparison-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "One scale for every material",
      caption: "Resistivity spans some 24 orders of magnitude from copper to the best insulators — no other common engineering property varies so much. Semiconductors sit in the middle, and their position can be moved by doping and temperature: that adjustability is their superpower.",
      diagramId: "ch1-p-resistivity-spectrum",
    },
    {
      id: "ch1-materials-comparison-v5",
      kind: "DIAGRAM",
      placement: "MECHANISM",
      title: "Energy bands: why the gap decides everything",
      caption: "In a metal the bands overlap (E_g = 0), so electrons conduct freely. Silicon's 1.1 eV gap can be crossed with heat, light or doping — that controllability is the whole semiconductor industry. An insulator's gap above 5 eV is a wall: no carriers, no conduction.",
      primary: true,
      diagramId: "ch1-d-band-comparison",
    },
    {
      id: "ch1-materials-comparison-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "The comparison, earning its keep: a solar panel",
      caption: "A photovoltaic panel stacks all three classes on purpose: semiconductor silicon absorbs sunlight and frees carriers, metal conductors collect them, and glass plus polymer insulation protects the stack from weather for decades.",
      photo: {
        src: "/photos/ch1-l11-solar-panel.jpg",
        alt: "The comparison, earning its keep: a solar panel",
        fileName: "Close-up of a polycrystalline solar PV panel.jpg",
        credit: "Guilhem Vellut",
        license: "CC BY 2.0",
        licenseUrl: "https://creativecommons.org/licenses/by/2.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Close-up_of_a_polycrystalline_solar_PV_panel.jpg",
      },
    }
  ],
  practicalInterpretation: [
    'Self-Heating Compensation: Copper coil windings in motors and electromagnets heat up under load, causing their resistance to rise (+PTC). Circuit designers must account for this resistance increase to ensure adequate coil pull-in current at maximum operating temperatures.',
    'Inrush Current Limiting: NTC power thermistors start with high resistance at cold startup (limiting initial capacitor inrush surge current), and then self-heat under operating current, dropping their resistance to near-zero for high running efficiency.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Take a 100Ω metal-film resistor (conductor/alloy) and a 10kΩ NTC thermistor (semiconductor).',
      'Connect both to separate DMM resistance channels.',
      'Heat both components simultaneously using a hot air rework station set to 80 °C.',
      'Observe: The metal-film resistor increases slightly (e.g. 100Ω -> 102Ω), while the thermistor drops drastically (e.g. 10kΩ -> 1.5kΩ).'
    ],
    expectedReading: 'Demonstrates opposite signs of temperature coefficients (+PTC vs -NTC).',
    safetyPrecautions: ['Do not touch heated component leads directly after testing.']
  },
  commonMisconceptions: [
    {
      misconception: 'All materials increase in electrical resistance as they get hotter.',
      scientificReality: 'Only metals (conductors) have positive temperature coefficients (+PTC). Pure semiconductors, carbon, and insulators have negative temperature coefficients (-NTC) because thermal energy generates new charge carriers exponentially faster than it increases lattice scattering.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Linear power transistor experiences sudden destruction (collector-emitter short) after running at high power for 15 minutes without exceeding maximum current ratings',
      probableCause: 'Thermal Runaway: at fixed V_BE, BJT collector current I_C INCREASES with temperature (the ≈ -2 mV/°C temperature coefficient belongs to V_BE at fixed I_C, not to I_C); rising junction temperature therefore increases current, generating more power P = V*I, creating a positive thermal runaway feedback loop',
      diagnosticCheck: 'Check emitter resistor degeneration and thermal heatsink mounting torque',
      remedy: 'Add negative feedback emitter degeneration resistors (ballast resistors) to stabilize bias current against thermal drift'
    }
  ],
  hardwareApplication: 'RTD temperature probes (PT100/PT1000), inrush current limiters (NTC thermistors), and thermal compensation circuits in power amplifiers.',
  practiceQuestions: [
    {
      id: 'q-ch1-11',
      question: 'Which of the following correctly pairs the material class with its forbidden energy bandgap E_g and temperature coefficient of resistance α?',
      options: [
        'Conductor: E_g = 5.5 eV, -NTC; Semiconductor: E_g = 0 eV, +PTC; Insulator: E_g = 1.1 eV, +PTC',
        'Conductor: E_g = 0 eV (overlapping), +PTC; Semiconductor: E_g ≈ 1.1 eV, -NTC; Insulator: E_g > 5 eV, -NTC',
        'Conductor: E_g = 1.1 eV, +PTC; Semiconductor: E_g = 5.5 eV, +PTC; Insulator: E_g = 0 eV, -NTC',
        'All three material classes have identical bandgaps and +PTC behavior.'
      ],
      correctOptionIndex: 1,
      explanation: 'Conductors have overlapping bands (E_g = 0 eV) and positive temperature coefficients (+PTC). Semiconductors have moderate bandgaps (~1.1 eV in Si) and negative temperature coefficients (-NTC). Insulators have large bandgaps (> 5 eV).',
      hint: 'Recall that metals conduct easily with 0 eV bandgap and get more resistive when hot.',
      punjabiExplanation: 'ਕੰਡਕਟਰ ਕੋਲ ਕੋਈ ਬੈਂਡਗੈਪ ਨਹੀਂ ਹੁੰਦਾ ($E_g = 0\\text{ eV}$) ਅਤੇ ਤਾਪਮਾਨ ਵਧਣ ਨਾਲ ਰਸਿਸਟੈਂਸ ਵੱਧਦੀ ਹੈ (+PTC)। ਸੈਮੀਕੰਡਕਟਰ ਦਾ ਬੈਂਡਗੈਪ $\\approx 1.1\\text{ eV}$ ਹੁੰਦਾ ਹੈ ਅਤੇ ਤਾਪਮਾਨ ਵਧਣ ਨਾਲ ਰਸਿਸਟੈਂਸ ਘੱਟਦੀ ਹੈ (-NTC)। ਇੰਸੂਲੇਟਰ ਦਾ ਬੈਂਡਗੈਪ $5\\text{ eV}$ ਤੋਂ ਵੱਡਾ ਹੁੰਦਾ ਹੈ।'
    }
  ],
  masteryCheck: {
    prompt: 'Summarize why semiconductors occupy the unique position in electronics that makes microprocessors and amplification possible, contrasting their band structure against metals and insulators.',
    rubricCriteria: [
      'Contrasts bandgaps: metals have zero gap (cannot turn off), insulators have huge gap (cannot turn on), semiconductors have a moderate gap (~1 eV).',
      'Explains that the moderate gap allows control of conductivity via external stimuli: electric field (gate voltage in MOSFETs), thermal energy, optical photons, and atomic doping.',
      'Explains that this controllable conductivity allows semiconductors to act as electronic switches and amplifiers.'
    ]
  },
  bookReferences: [
    {
      bookId: 'boylestad',
      bookTitle: 'Electronic Devices and Circuit Theory (11th Edition)',
      author: 'Boylestad & Nashelsky',
      chapter: 'Chapter 1: Semiconductor Diodes',
      pageNumber: 3,
      sectionTitle: '1.2 Semiconductor Materials and Energy Levels'
    }
  ],
  punjabiSummary: 'ਕੰਡਕਟਰ (ਤਾਂਬਾ) ਵਿੱਚ ਬੈਂਡ ਓਵਰਲੈਪ ਹੁੰਦੇ ਹਨ ($E_g = 0$), ਇਸ ਲਈ ਇਹ ਹਮੇਸ਼ਾ ਕਰੰਟ ਲੰਘਾਉਂਦਾ ਹੈ ਅਤੇ ਗਰਮ ਹੋਣ \'ਤੇ ਰਸਿਸਟੈਂਸ ਵੱਧਦੀ ਹੈ (+PTC)। ਇੰਸੂਲੇਟਰ ਵਿੱਚ ਵੱਡਾ ਬੈਂਡਗੈਪ ($E_g > 5\\text{ eV}$) ਹੁੰਦਾ ਹੈ, ਇਸ ਲਈ ਕਰੰਟ ਨਹੀਂ ਲੰਘਦਾ। ਸੈਮੀਕੰਡਕਟਰ ($E_g \\approx 1.1\\text{ eV}$) ਵਿੱਚ ਗਰਮੀ ਜਾਂ ਵੋਲਟੇਜ ਨਾਲ ਕਰੰਟ ਨੂੰ ਕੰਟਰੋਲ ਕੀਤਾ ਜਾ ਸਕਦਾ ਹੈ, ਜਿਸ ਕਾਰਨ ਟਰਾਂਜ਼ਿਸਟਰ ਅਤੇ ਕੰਪਿਊਟਰ ਚਿੱਪਾਂ ਬਣਦੀਆਂ ਹਨ।'
};
