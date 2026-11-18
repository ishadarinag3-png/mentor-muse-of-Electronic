import { CurriculumLesson } from '../../types';

export const ch3_lesson15_real_wires_parasitics: CurriculumLesson = {
  id: 'ch3_l15_real_wires_parasitics',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_3_CIRCUITS',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 3: Electric Circuits & Network Analysis',
  title: 'Lesson 15: Real Wires and Parasitic Resistances',
  shortDescription: 'Master the non-ideal properties of physical conductors: American Wire Gauge (AWG) standards, copper resistivity, cable voltage drops, contact resistance, PCB trace sheet resistance (mΩ/sq), and common-impedance ground bounce coupling.',
  estimatedMinutes: 30,
  learningObjectives: [
    'Calculate the resistance of any wire from material resistivity, length, and American Wire Gauge (AWG) cross-sectional area: R = ρ · (L/A).',
    'Calculate forward-and-return loop voltage drops (V_drop = 2 · I · R_wire) in long DC power cables.',
    'Calculate printed circuit board (PCB) trace resistance using 1 oz / 2 oz copper sheet resistance (R_sq ≈ 0.5 mΩ/square).',
    'Analyze common-impedance coupling (ground bounce) caused by shared return trace resistance.',
    'Implement engineering mitigations: 4-wire Kelvin sensing, star grounding topologies, remote sense lines, and adequate wire sizing.'
  ],
  prerequisites: ['ch2-resistivity', 'ch3_l4_series_circuits', 'ch3_l10_kirchhoff_voltage_law'],
  whyItMatters: 'Schematic diagrams treat wires as ideal zero-ohm equipotential lines, but in real hardware, real wires drop voltage, generate heat, and inject digital ground bounce noise into sensitive analog sensors. Sizing conductors properly is fundamental to reliable electrical engineering.',
  intuitionAnalogy: 'Think of water flowing through a 100-meter garden hose: even if your municipal supply delivers 60 PSI at the spigot, friction against the rubber walls causes pressure to drop continuously along the hose length, so only 45 PSI emerges at the nozzle. Real copper wires have electrical friction (resistivity) that siphons off electrical potential.',
  microscopicPhysics: 'Copper valence electrons continuously collide with thermally vibrating copper lattice ions (phonon scattering) and structural grain boundaries. These microscopic collisions create a macroscopic bulk resistivity ρ = m_e / (n · e² · τ) ≈ 1.68 × 10⁻⁸ Ω·m at 20°C. When high current flows, electron momentum transfer dissipates energy as Joule heat (P = I²R) and establishes a continuous longitudinal electric field E = J·ρ along the wire length, creating a physical voltage drop.',
  formalDefinition: 'Parasitic resistance is the unintentional, distributed electrical resistance inherent in real physical conductors, connectors, solder joints, and PCB traces that causes voltage drops, signal attenuation, and common-mode noise coupling.',
  coreTheory: 'Key governing laws of Real Conductor Parasitics:\n1. Cable Resistance Formula: R = ρ · (L / A), where ρ_copper = 1.68 × 10⁻⁸ Ω·m at 20°C.\n2. American Wire Gauge (AWG) Rule of Thumb:\n   - Decreasing gauge by 3 steps (e.g. 24 AWG to 21 AWG) DOUBLES cross-sectional area and HALVES resistance.\n   - Standard reference: 24 AWG ≈ 84 mΩ/m; 18 AWG ≈ 21 mΩ/m; 12 AWG ≈ 5.2 mΩ/m; 10 AWG ≈ 3.3 mΩ/m.\n3. Loop Voltage Drop in DC Power Lines: Because current must flow out along the positive wire and return along the ground wire, total wire resistance is 2 × R_{one-way}. Total drop is V_{\\text{drop}} = 2 · I · R_{wire}.\n4. PCB Trace Sheet Resistance: A standard "1 oz copper" PCB layer has a thickness of 35 µm (1.37 mils), yielding a sheet resistance of R_{\\square} ≈ 0.49 mΩ/square (independent of absolute square size! A 1mm×1mm square and a 10cm×10cm square both have 0.49 mΩ).\n5. Common-Impedance Ground Bounce: When two circuits share a single ground return trace of resistance R_gnd, switching current I_noisy from circuit A generates a fluctuating voltage V_gnd = I_noisy · R_gnd that adds directly to the ground reference of sensitive circuit B.',
  mathematicalModel: [
    {
      id: 'eq-ch3-15-cable-drop',
      name: 'Two-Way DC Cable Voltage Drop',
      latex: 'V_{\\text{drop}} = 2 \\cdot I_{\\text{load}} \\cdot \\left( \\frac{\\rho \\cdot L}{A} \\right) = 2 \\cdot I_{\\text{load}} \\cdot R_{\\text{single-wire}}',
      plain: 'V_drop = 2 * I_load * R_single_wire',
      variables: [
        { symbol: 'V_drop', meaning: 'Total Voltage Lost in Cable Run', unit: 'Volts (V)' },
        { symbol: 'I_load', meaning: 'Operating Load Current', unit: 'Amperes (A)' },
        { symbol: 'L', meaning: 'One-Way Cable Length', unit: 'Meters (m)' },
        { symbol: 'A', meaning: 'Conductor Cross-Sectional Area', unit: 'Meters² (m²)' }
      ],
      workedSubstitution: 'V_drop = 2 * 10.0 A * ( (1.68e-8 * 15 m) / 3.31e-6 m² ) = 2 * 10.0 A * 0.0761 Ω = 1.522 V',
      result: '1.52 Volts Drop'
    },
    {
      id: 'eq-ch3-15-pcb-sheet',
      name: 'PCB Trace Resistance from Squares',
      latex: 'R_{\\text{trace}} = R_{\\square} \\cdot \\left( \\frac{L_{\\text{trace}}}{W_{\\text{trace}}} \\right) = \\frac{\\rho}{t} \\cdot \\left( \\frac{L}{W} \\right)',
      plain: 'R_trace = R_sq * (L / W)',
      variables: [
        { symbol: 'R_sq', meaning: 'Sheet Resistance (0.49 mΩ/sq for 1 oz copper)', unit: 'mΩ/square' },
        { symbol: 'L/W', meaning: 'Aspect Ratio (Number of Squares)', unit: 'Dimensionless Count' }
      ],
      workedSubstitution: 'R_trace = 0.49 mΩ/sq * (100 mm / 0.5 mm) = 0.49 mΩ * 200 squares = 98.0 mΩ',
      result: '98.0 mΩ (0.098 Ω)'
    }
  ],
  derivationSteps: [
    'A real DC circuit requires two physical conductors: a supply line and a return line, each of length L.',
    'Each single conductor has resistance R_wire = ρ · (L / A).',
    'The total series loop parasitic resistance is R_loop = R_supply + R_return = 2 · R_wire.',
    'By Ohm’s Law, the total voltage lost in transit before reaching the load is V_drop = I_load · R_loop = 2 · I_load · R_wire.',
    'The terminal voltage available at the load is V_load = V_source - V_drop = V_source - 2 · I_load · R_wire (Q.E.D.).'
  ],
  assumptions: [
    'Uniform copper purity and constant operating temperature (20°C standard reference).',
    'DC or low-frequency AC where skin effect (current crowding at conductor surface) is negligible.'
  ],
  workedExample: {
    problemStatement: 'A 12.0 V CCTV security camera requiring 1.50 A of DC operating current is installed at the end of a 50.0-meter (one-way) cable run. The installer uses cheap 24 AWG copper wire (resistance = 0.0842 Ω/meter). (a) Calculate the total round-trip cable resistance. (b) Calculate the voltage drop across the cable. (c) What voltage actually reaches the camera terminals? (d) If the camera requires a minimum of 10.5 V to operate, will it function? (e) What AWG wire should be used to keep total voltage drop below 0.50 V?',
    givenValues: {
      'Source Voltage': '12.0 V',
      'Camera Current': '1.50 A',
      'One-Way Cable Distance': '50.0 m',
      '24 AWG Wire Resistance': '0.0842 Ω/m',
      'Minimum Camera Operating Voltage': '10.5 V'
    },
    stepByStepSolution: [
      'Step 1: Calculate total round-trip wire length: L_total = 2 · 50.0 m = 100.0 meters.',
      'Step 2: Calculate total cable resistance: R_cable = 100.0 m · 0.0842 Ω/m = 8.42 Ω.',
      'Step 3: Calculate total cable voltage drop: V_drop = I · R_cable = 1.50 A · 8.42 Ω = 12.63 V!',
      'Step 4: Interpret the result: V_camera = 12.0 V - 12.63 V = -0.63 V is not a real terminal voltage — it is a diagnostic that the assumption behind Step 3 has failed. A passive camera cannot sit at -0.63 V, and it cannot draw 1.50 A through 8.42 Ω of cable at all: the negative sign means the assumed current is impossible, not that the polarity actually reverses. Modelled as the 8 Ω load its rating implies (12.0 V / 1.50 A), the camera would actually draw I = 12.0 V / (8.42 Ω + 8 Ω) = 0.73 A and sit at V_camera = 0.73 A · 8 Ω ≈ 5.85 V — still far below its 10.5 V minimum.',
      'Step 5: The camera will NOT operate at all; it drops far below the 10.5 V threshold.',
      'Step 6: Size proper wire for maximum ΔV = 0.50 V: Maximum allowable round-trip resistance R_max = V_drop_max / I = 0.50 V / 1.50 A = 0.333 Ω.',
      'Step 7: Maximum allowable resistance per meter = 0.333 Ω / 100.0 m = 0.00333 Ω/m = 3.33 mΩ/m.',
      'Step 8: Check wire gauge table: 10 AWG copper has a resistance of 3.28 mΩ/m, satisfying the specification (V_drop = 100m · 0.00328Ω/m · 1.5A = 0.492 V, delivering 11.51 V to the camera).'
    ],
    finalAnswer: '24 AWG Round-Trip Resistance = 8.42 Ω; Cable Voltage Drop = 12.63 V (Camera Fails); Required Wire = 10 AWG (Delivers 11.51 V)'
  },
  circuitDiagram: {
    title: 'DC Power Distribution Cable Parasitic Loop & Voltage Drop',
    circuitId: 'ch3-cable-parasitics-schematic',
    type: 'SCHEMATIC',
    asciiDiagram: `      [ 12V Power Supply ]                                      [ Remote Load ]
      +----[ +12.0V ]-----[ R_wire_fwd: 0.164 Ω ]----------------+----> [ Camera + ]
      |                    ΔV_fwd = 0.246 V                      |      V_actual = 11.51V
    +---+ (+)              (I_load = 1.50 A)                     |      (P_load = 17.27W)
    |   |                                                      +---+
(V) |   | 12.0V                                            Load|   | 7.67 Ω
    |   | Supply                                               +---+
    +---+ (-)                                                    |
      |                    ΔV_ret = 0.246 V                      |
      +----[ 0.0V ]-------[ R_wire_ret: 0.164 Ω ]----------------+----> [ Camera - ]
                           Total Loop Drop = 0.492 V`,
    schematicNodes: [
      'Node 1 (Supply Output +): +12.00 V',
      'Node 2 (Supply Return -): 0.00 V',
      'Node 3 (Remote Load +): +11.754 V (with 10 AWG)',
      'Node 4 (Remote Load -): +0.246 V (Ground shifted above source ground!)'
    ],
    diagramExplanation: {
      whatItRepresents: 'A complete DC circuit loop incorporating parasitic forward and return wire resistances, illustrating ground level shift at the remote load. This depicts the corrected 10 AWG installation of Step 8 (0.164 Ω per wire), not the failed 24 AWG case; the camera is modelled as drawing a fixed 1.50 A, so at the delivered 11.51 V its effective load resistance is 11.51 V / 1.50 A ≈ 7.67 Ω.',
      keyParts: ['12V Power Source', 'Forward Wire Resistance R_fwd', 'Return Wire Resistance R_ret', 'Remote Load (Camera)', 'Ground Reference'],
      signalRelationships: 'The return wire drops 0.246V, which shifts the negative terminal of the load up to +0.246V relative to power supply ground.',
      whatToNotice: 'The voltage delivered across the load is V_load = (12.0 - 0.246) - (0.246) = 11.508 V.',
      commonMistake: 'Forgetting to double the one-way cable length when calculating voltage drops in DC circuits (current must travel there AND back).'
    }
  },
  visuals: [
    {
      id: "ch3-l15-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "Wire by the tonne: cable drums on a building site",
      caption: "Real installations buy copper by the drum, and every metre of it has resistance. Textbook wires are perfect conductors; the wire on these drums is not — and this lesson shows how its small resistance quietly taxes every long run.",
      photo: {
        src: "/photos/ch3-l15-cable-drums.jpg",
        alt: "Wire by the tonne: cable drums on a building site",
        fileName: "Construction site with large wooden cable drums and orange conduit for fibre-optic installation, Germany.jpg",
        credit: "Profpcde",
        license: "CC0",
        licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Construction_site_with_large_wooden_cable_drums_and_orange_conduit_for_fibre-optic_installation,_Germany.jpg",
      },
    },
    {
      id: "ch3-l15-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "The 12 V camera run, honestly drawn",
      caption: "This is the corrected 10 AWG installation of Step 8, not the failed 24 AWG case: fifty metres of 10 AWG adds 0.164 Ω in each direction; at a fixed 1.50 A the pair steals 0.49 V, so the camera sees 11.51 V instead of 12 V — at that voltage the camera's effective load resistance is 11.51 V / 1.50 A ≈ 7.67 Ω. The fix is geometry, not electronics: shorter runs, or thicker copper with less resistance per metre.",
      primary: true,
      diagramId: "ch3-d-wire-resistance",
    },
    {
      id: "ch3-l15-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "How thin wire steals voltage",
      caption: "The theft is a chain of causes: length and thinness set the wire's resistance, the load current turns that resistance into a voltage drop, and the drop subtracts from what the load receives. Double the length or halve the copper and the theft doubles with it.",
      diagramId: "ch3-p-wire-theft",
    },
    {
      id: "ch3-l15-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Long runs everywhere: CCTV cameras in Mumbai",
      caption: "Every camera on this wall is fed by a cable run from a central supply, and each run drops voltage exactly as this lesson calculates. Installers who ignore wire resistance meet cameras that reboot at night, when their heaters and infrared LEDs draw the most current.",
      photo: {
        src: "/photos/ch3-l15-cctv-cameras.jpg",
        alt: "Long runs everywhere: CCTV cameras in Mumbai",
        fileName: "CCTV cameras in Mumbai.jpg",
        credit: "Punit Rajpal",
        license: "CC0",
        licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:CCTV_cameras_in_Mumbai.jpg",
      },
    },
  ],
  practicalInterpretation: [
    '4-Wire Kelvin Resistance Sensing: To measure milliohm resistors accurately, a DMM uses two high-current outer leads to force test current (I), and two high-impedance inner leads to sense voltage (V) directly at the component body, completely bypassing lead resistance.',
    'Remote Sense Power Supplies: High-end bench supplies have "Sense +" and "Sense -" terminals connected via thin dedicated wires directly to the load to automatically compensate for cable voltage drops in real time.'
  ],
  realWorldNonIdeal: [
    'Crimped connectors oxidize over time, increasing contact resistance from 2 mΩ to several ohms, causing localized overheating and melted plastic connector housings in 3D printers and EV charging plugs.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Connect a 10.0 A load through a 10-meter cable to a 12.0V battery.',
      'Set DMM to DC Volts (V=).',
      'Measure voltage directly at battery terminals (reads 12.00 V).',
      'Measure voltage directly at load terminals (reads 11.20 V).',
      'Calculate total cable drop: 12.00 V - 11.20 V = 0.80 V.',
      'Measure drop along the positive wire alone by touching one probe to battery (+) and one probe to load (+): reads 0.40 V.',
      'Measure drop along the ground wire alone: reads 0.40 V.'
    ],
    expectedReading: '0.40V drop on supply line, 0.40V drop on return line, total 0.80V drop.',
    safetyPrecautions: ['High-resistance cable faults can reach >200°C; do not coil high-current extension cords under load (heat gets trapped).']
  },
  commonMisconceptions: [
    {
      misconception: 'The ground wire in a DC circuit always sits at exactly 0.00 Volts everywhere.',
      scientificReality: 'Because the ground wire has non-zero resistance (R_wire), current flowing through it creates a voltage drop (V_gnd = I · R_wire), causing the "ground" potential at the load to float above the source ground.'
    },
    {
      misconception: 'A 50-meter cable run has a length of 50 meters for circuit resistance calculations.',
      scientificReality: 'A 50-meter cable contains BOTH a 50-meter supply conductor and a 50-meter return conductor, giving a total electrical circuit length of 100 meters.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Automotive starter motor clicks but won’t crank, despite battery measuring 12.6V at rest',
      probableCause: 'Corrosion or loose connection at the battery terminal clamp (high contact resistance, e.g. 0.1 Ω)',
      diagnosticCheck: 'Connect DMM across the battery post and the cable clamp while turning ignition key: if voltage drops > 0.5V, contact resistance is excessive.',
      remedy: 'Remove cable clamp, clean off white lead-sulfate corrosion with a wire brush, apply dielectric grease, and re-torque.'
    },
    {
      symptom: 'Analog ADC sensor readings jump erratically whenever an on-board relay or LED turns on',
      probableCause: 'Common-impedance ground coupling (ground bounce) on shared PCB ground return trace',
      diagnosticCheck: 'Measure voltage difference with an oscilloscope between the ADC ground pin and the sensor ground pin during relay activation.',
      remedy: 'Implement star-grounding topology or use a solid uninterrupted PCB ground plane.'
    }
  ],
  hardwareApplication: 'Cable sizing for solar PV installations, automotive wiring harness engineering, 4-wire Kelvin sensing, PCB power plane design, and remote voltage sensing.',
  practiceQuestions: [
    {
      id: 'q-ch3-15-1',
      question: 'A 100-meter spool of 18 AWG copper wire has a total resistance of 2.1 Ω. What is the round-trip resistance of a 50-meter DC cable run made from this wire?',
      options: [
        '1.05 Ω',
        '2.1 Ω',
        '4.2 Ω',
        '0.525 Ω'
      ],
      correctOptionIndex: 1,
      explanation: 'A 50-meter cable run requires 50m of supply wire and 50m of return wire, totaling 100 meters of wire. Therefore, total round-trip resistance is 2.1 Ω.',
      hint: 'A 50m DC cable run uses 50m out + 50m back = 100m total wire.'
    },
    {
      id: 'q-ch3-15-2',
      question: 'What is the primary purpose of 4-wire Kelvin sensing when measuring low resistances?',
      options: [
        'To double the measurement voltage',
        'To completely eliminate the parasitic resistance of the test leads from the voltage measurement',
        'To convert resistance into frequency',
        'To prevent electric shock'
      ],
      correctOptionIndex: 1,
      explanation: 'Kelvin sensing separates current-carrying leads (which drop voltage) from voltage-sensing leads (which carry near-zero current), measuring only the true voltage drop across the component under test.',
      hint: 'Think about separating current delivery from voltage sensing.'
    }
  ],
  challengeProblem: {
    statement: 'A 1 oz copper PCB trace is 50.0 mm long and 0.25 mm wide. (a) Calculate the number of squares (aspect ratio L/W). (b) Using R_sq = 0.49 mΩ/square, calculate trace resistance. (c) If a microcontroller draws a switching surge current of 300 mA through this trace, calculate the resulting voltage drop (ground bounce) along the trace.',
    solutionHint: 'Squares = 50.0 / 0.25 = 200. R = 200 · 0.49 mΩ = 98.0 mΩ. ΔV = (0.300 A) · (0.098 Ω).',
    numericalAnswer: '(a) 200 squares; (b) R_trace = 98.0 mΩ (0.098 Ω); (c) V_drop = 29.4 mV.'
  },
  masteryCheck: {
    prompt: 'Derive the equation for two-way DC cable voltage drop. Explain the physical mechanism of common-impedance ground coupling (ground bounce) and describe two hardware design methods to eliminate it.',
    rubricCriteria: [
      'Derives V_drop = 2 · I · (ρL/A) accounting for forward and return conductors.',
      'Defines common-impedance coupling as a shared return trace impedance where noisy return current I1 induces ΔV = I1·R_gnd into the ground reference of circuit 2.',
      'Describes Star Grounding (single-point grounding where individual returns meet at one node).',
      'Describes Solid Continuous Ground Planes and 4-wire Kelvin / Remote Sensing.'
    ]
  },
  bookReferences: [
    {
      bookId: 'art-of-electronics',
      bookTitle: 'The Art of Electronics',
      author: 'Paul Horowitz & Winfield Hill',
      chapter: 'Chapter 1: Foundations',
      pageNumber: 31,
      sectionTitle: '1.4.1 Real Wires and Parasitic Resistance',
      quoteSnippet: 'Wires are not zero-ohm conductors. At high currents or high frequencies, wire resistance and inductance become dominant circuit elements.'
    }
  ],
  punjabiSummary: 'ਅਸਲ ਤਾਰਾਂ ਅਤੇ ਪਰਜੀਵੀ ਵਿਰੋਧ (Real Wires & Parasitic Resistance):\n1. ਕਿਤਾਬਾਂ ਵਿੱਚ ਤਾਰ ਨੂੰ 0Ω ਮੰਨਿਆ ਜਾਂਦਾ ਹੈ, ਪਰ ਅਸਲ ਵਿੱਚ ਤਾਂਬੇ ਦੀ ਤਾਰ ਦਾ ਆਪਣਾ ਵਿਰੋਧ ਹੁੰਦਾ ਹੈ (R = ρ·L/A)।\n2. ਦੋ-ਪਾਸੜ ਵੋਲਟੇਜ ਡ੍ਰੌਪ (Two-Way Drop): DC ਸਰਕਟ ਵਿੱਚ ਕਰੰਟ ਅੱਗੇ ਜਾ ਕੇ ਵਾਪਸ ਵੀ ਆਉਂਦਾ ਹੈ, ਇਸ ਲਈ ਕੁੱਲ ਡ੍ਰੌਪ V_drop = 2 · I · R_wire ਹੁੰਦਾ ਹੈ।\n3. ਲੰਬੀਆਂ ਕੇਬਲਾਂ ਵਿੱਚ ਵੋਲਟੇਜ ਘਟਣ ਕਾਰਨ ਦੂਰ ਲੱਗੇ ਉਪਕਰਨ (ਜਿਵੇਂ CCTV ਕੈਮਰੇ) ਬੰਦ ਹੋ ਸਕਦੇ ਹਨ।\n4. ਗਰਾਊਂਡ ਬਾਊਂਸ (Ground Bounce): ਜਦੋਂ ਦੋ ਸਰਕਟ ਇੱਕੋ ਗਰਾਊਂਡ ਤਾਰ ਸਾਂਝੀ ਕਰਦੇ ਹਨ, ਤਾਂ ਇੱਕ ਦਾ ਕਰੰਟ ਦੂਜੇ ਵਿੱਚ ਸ਼ੋਰ (Noise) ਪੈਦਾ ਕਰਦਾ ਹੈ।\nਹੱਲ: ਮੋਟੀ ਤਾਰ (ਘੱਟ AWG), ਸਟਾਰ ਗਰਾਊਂਡਿੰਗ, ਅਤੇ 4-ਵਾਇਰ ਕੈਲਵਿਨ ਸੈਂਸਿੰਗ ਵਰਤੋ।'
};
