import { CurriculumLesson } from '../../types';

export const LESSON_12_RESISTANCE_PHYSICAL_FOUNDATION: CurriculumLesson = {
  id: 'ch2-resistance-physical-foundation',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_2_QUANTITIES',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 2: Fundamental Electrical Quantities',
  title: 'Resistance: Physical Foundations, Geometry Law R = ρL/A, and Material Origins',
  shortDescription: 'Master physical resistance: electron-lattice scattering mechanisms, conductor geometry R = ρ·(L/A), resistivity vs resistance, conductivity σ = 1/ρ, and PCB trace parasitics.',
  estimatedMinutes: 28,
  learningObjectives: [
    'Define electrical resistance as the physical opposition of a material to the flow of electric charge: R = V/I, measured in Ohms (1 Ω = 1 V/A).',
    'Derive and apply the fundamental geometry formula: R = \\rho \\frac{L}{A}.',
    'Differentiate intrinsic material properties (resistivity \\rho, conductivity \\sigma) from extrinsic geometry-dependent quantities (resistance R, conductance G).',
    'Calculate the DC resistance of round copper wires (AWG) and rectangular PCB copper traces.',
    'Identify parasitic resistance in real-world circuits: wire lead resistance, contact resistance, and PCB via resistance.'
  ],
  prerequisites: ['ch2-electric-current', 'ch2-current-density', 'ch2-voltage-energy-per-charge'],
  whyItMatters: 'Every real conductor, connector, solder joint, and battery terminal has finite resistance. Calculating resistance from physical dimensions allows engineers to budget power supply IR drops, minimize PCB trace losses, and select proper cable gauges for automotive and industrial machinery.',
  intuitionAnalogy: 'Think of resistance like pushing water through a sand-filled garden hose. The longer the hose (Length L), the more sand particles the water must struggle through, so resistance increases proportionally. The wider the hose cross-section (Area A), the more parallel pathways exist for water to flow freely, so resistance decreases inversely. The type of sand (fine gravel vs dense clay) represents the intrinsic resistivity (ρ) of the material.',
  microscopicPhysics: 'In a crystal lattice, free conduction electrons accelerate under an electric field \\vec{E} but collide repeatedly with two primary obstacles:\n1. Thermal lattice vibrations (acoustic phonons): As temperature increases, atoms oscillate with larger amplitudes, increasing scattering cross-section (Mathiessen’s Rule: \\rho = \\rho_{\\text{thermal}} + \\rho_{\\text{impurity}}).\n2. Crystal defects and impurities: Foreign atoms, grain boundaries, and missing lattice sites scatter electrons elastically.\nThe mean free path between collisions is \\lambda \\approx 39 nm in pure copper at room temperature, corresponding to a collision relaxation time \\tau \\approx 2.5 \\times 10^{-14} s. Electrical conductivity is \\sigma = \\frac{n e^2 \\tau}{m_e}, and resistivity is \\rho = 1 / \\sigma. Integrating electric field E = V/L and current density J = I/A yields R = \\rho \\frac{L}{A}.',
  formalDefinition: 'Electrical resistance (symbol R) is the ratio of potential difference V applied across a two-terminal conductor to the resulting electric current I through it: R = \\frac{V}{I}. The SI derived unit is the Ohm (Ω = V/A = kg·m²·s⁻³·A⁻²).',
  coreTheory: 'Key Mathematical & Physical Relationships:\n1. Conductor Geometry Formula:\n   R = \\rho \\cdot \\frac{L}{A}\n   where:\n   - R = Electrical Resistance (Ohms, Ω)\n   - \\rho = Material Resistivity (Ω·m; Annealed Copper: 1.724 × 10⁻⁸ Ω·m at 20°C)\n   - L = Conductor Length (meters, m)\n   - A = Cross-Sectional Area (square meters, m²)\n2. Round Wire Cross-Section:\n   A = \\pi r^2 = \\frac{\\pi d^2}{4}\n   R = \\rho \\cdot \\frac{4L}{\\pi d^2}\n3. Rectangular PCB Trace Resistance:\n   For width W and copper thickness t (1 oz Cu = 35 µm = 0.035 mm):\n   A = W \\cdot t \\quad \\Longrightarrow \\quad R_{\\text{trace}} = \\rho \\cdot \\frac{L}{W \\cdot t}\n4. Sheet Resistance (R_sq / Ohms per square):\n   For a uniform thin film of thickness t:\n   R = R_{\\text{sq}} \\cdot \\left(\\frac{L}{W}\\right), \\quad R_{\\text{sq}} = \\frac{\\rho}{t}\n   For 1-oz PCB copper at 20°C: R_sq ≈ 0.49 mΩ/square (0.00049 Ω/sq).\n5. Conductance and Conductivity Relations:\n   G = \\frac{1}{R} \\quad [\\text{Siemens, S}], \\quad \\sigma = \\frac{1}{\\rho} \\quad [\\text{Siemens/meter, S/m}], \\quad G = \\sigma \\cdot \\frac{A}{L}.',
  mathematicalModel: [
    {
      id: 'eq-resistance-geometry',
      name: 'Resistance from Conductor Geometry',
      latex: 'R = \\rho \\cdot \\frac{L}{A}',
      plain: 'R = rho * (L / A)',
      variables: [
        { symbol: 'R', meaning: 'Electrical Resistance', unit: 'Ohms (Ω)' },
        { symbol: '\\rho', meaning: 'Material Resistivity (Copper: 1.724 × 10⁻⁸)', unit: 'Ohm-meters (Ω·m)' },
        { symbol: 'L', meaning: 'Conductor Length', unit: 'Meters (m)' },
        { symbol: 'A', meaning: 'Cross-Sectional Area', unit: 'Square meters (m²)' }
      ],
      workedSubstitution: 'rho = 1.724 x 10^-8 Ω·m, L = 50.0 m, A = 2.50 x 10^-6 m^2 (2.5 mm^2) => R = (1.724e-8) * (50.0 / 2.50e-6) = 0.3448 Ω',
      result: '0.345 Ω',
      calculatorFormulaId: 'resistance_geometry_formula'
    },
    {
      id: 'eq-round-wire-resistance',
      name: 'Round Wire Resistance Formula',
      latex: 'R = \\frac{4 \\rho L}{\\pi d^2}',
      plain: 'R = (4 * rho * L) / (pi * d^2)',
      variables: [
        { symbol: 'R', meaning: 'Wire Resistance', unit: 'Ohms (Ω)' },
        { symbol: '\\rho', meaning: 'Material Resistivity', unit: 'Ω·m' },
        { symbol: 'L', meaning: 'Wire Length', unit: 'Meters (m)' },
        { symbol: 'd', meaning: 'Wire Diameter', unit: 'Meters (m)' }
      ],
      workedSubstitution: 'rho = 1.724e-8, L = 10.0 m, d = 0.001 m (1 mm) => R = (4 * 1.724e-8 * 10) / (pi * 0.001^2) = 0.2195 Ω',
      result: '0.220 Ω'
    }
  ],
  derivationSteps: [
    'Start with microscopic Ohm’s law: J = σ · E = (1/ρ) · E.',
    'Substitute macroscopic voltage V = E · L and current I = J · A.',
    'Express J and E in terms of circuit variables: (I / A) = (1/ρ) · (V / L).',
    'Rearrange for V / I: (V / I) = ρ · (L / A).',
    'By definition, R = V / I. Therefore, R = ρ · (L / A).'
  ],
  assumptions: [
    'Uniform cross-sectional area along entire conductor length.',
    'Uniform current density (DC or low-frequency regime below skin effect depth).'
  ],
  workedExample: {
    problemStatement: 'A high-power 24.0 V DC robotic motor drawing I = 15.0 A is connected to a power distribution board through a 15.0-meter run of two-conductor cable (total round-trip wire length L_total = 30.0 m). The engineer is choosing between AWG 16 wire (d = 1.291 mm, A = 1.31 × 10⁻⁶ m²) and AWG 12 wire (d = 2.053 mm, A = 3.31 × 10⁻⁶ m²). Copper resistivity is ρ = 1.724 × 10⁻⁸ Ω·m at 20°C.\n(a) Calculate the total round-trip cable resistance for both wire gauges.\n(b) Calculate the voltage drop (IR drop) along the cable for both gauges.\n(c) Calculate the power wasted as heat in the cable for both gauges.\n(d) If maximum allowable voltage drop at the motor is 5.0% of nominal 24V (1.20 V drop), determine which wire gauge meets the specification.',
    givenValues: {
      'Round-Trip Length (L)': '30.0 m',
      'Motor Current (I)': '15.0 A',
      'Copper Resistivity (ρ)': '1.724 x 10^-8 Ω·m',
      'AWG 16 Area': '1.31 x 10^-6 m²',
      'AWG 12 Area': '3.31 x 10^-6 m²',
      'Max Allowable Drop': '1.20 V (5% of 24V)'
    },
    stepByStepSolution: [
      'Step 1: Calculate AWG 16 resistance: R_16 = ρ * (L / A) = (1.724 x 10^-8) * (30.0 / 1.31 x 10^-6) = 0.3948 Ω.',
      'Step 2: Calculate AWG 16 voltage drop: V_drop16 = I * R_16 = 15.0 A * 0.3948 Ω = 5.922 V (24.7% drop! Motor receives only 18.08 V).',
      'Step 3: Calculate AWG 16 cable heat loss: P_loss16 = I² * R_16 = (15.0)² * 0.3948 = 88.83 Watts (Dangerous fire hazard!).',
      'Step 4: Calculate AWG 12 resistance: R_12 = ρ * (L / A) = (1.724 x 10^-8) * (30.0 / 3.31 x 10^-6) = 0.1563 Ω.',
      'Step 5: Calculate AWG 12 voltage drop: V_drop12 = I * R_12 = 15.0 A * 0.1563 Ω = 2.345 V (9.7% drop; still exceeds 5% limit).',
      'Step 6: Determine required wire gauge for 5% drop (V_drop <= 1.20 V): R_max = 1.20 V / 15.0 A = 0.080 Ω. Required Area A_min = ρ * L / R_max = (1.724e-8 * 30.0) / 0.080 = 6.465 x 10^-6 m² (6.47 mm² -> Requires AWG 9 or AWG 8 wire!).'
    ],
    finalAnswer: 'AWG 16: R = 0.395 Ω, Drop = 5.92 V, Heat = 88.8 W; AWG 12: R = 0.156 Ω, Drop = 2.35 V, Heat = 35.2 W; Compliant Design requires AWG 8 (Drop = 0.93 V)'
  },
  circuitDiagram: {
    title: 'Parasitic Wire Resistance and Supply IR Drop in Heavy DC Load Circuits',
    circuitId: 'ch2-wire-resistance-drop',
    type: 'SCHEMATIC',
    asciiDiagram: `  [ 24.0V Power Supply ]
       (+) -----------------[ R_wire1 (0.20 Ω) ]-----------------+
        |                                                        |
        |       Current I = 15.0 A --->                          |
        |                                                      [ MOTOR LOAD ]
        |                                                      (V_motor = 18.08V)
        |                                                        |
       (-) -----------------[ R_wire2 (0.20 Ω) ]-----------------+
                               <--- Return Current ---`,
    diagramExplanation: {
      whatItRepresents: 'Equivalent circuit showing the parasitic resistance of supply and return copper conductors causing severe voltage drop at the load.',
      keyParts: ['24V Ideal Source', 'Outbound Wire Resistance R_wire1', 'Motor Load', 'Return Wire Resistance R_wire2'],
      signalRelationships: 'The total round-trip wire resistance is R_total = R_wire1 + R_wire2 = 0.40 Ω. At 15 A, the wire drops 6.0 V, leaving only 18.0 V for the motor.',
      whatToNotice: 'Both the positive and ground return conductors have resistance and create voltage drops that subtract from available load voltage.',
      commonMistake: 'Calculating cable resistance using single-wire length instead of total round-trip length (outbound + return = 2 × distance).'
    }
  },
  visuals: [
    {
      id: "ch2-resistance-physical-foundation-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "Resistance by the reel",
      caption: "A reel of wire is resistance in bulk: every metre adds its share. Wind out twice the length and you double the opposition to current — the geometry law of this lesson starts on a spool like this.",
      photo: {
        src: "/photos/ch2-l12-wire-reel.jpg",
        alt: "Resistance by the reel",
        fileName: "Steel wire reel in Finland.jpg",
        credit: "Antti Leppänen",
        license: "CC BY-SA 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Steel_wire_reel_in_Finland.jpg",
      },
    },
    {
      id: "ch2-resistance-physical-foundation-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "R = ρL/A, drawn",
      caption: "Three wires of the same material: double the length and resistance doubles; double the cross-section and it halves. Length and area fight on opposite sides of the fraction — that is the entire geometry law.",
      primary: true,
      diagramId: "ch2-d-geometry-law",
    },
    {
      id: "ch2-resistance-physical-foundation-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Collisions are the mechanism",
      caption: "Inside the metal, drifting electrons collide with the lattice and surrender energy as heat. A long, thin wire is a longer obstacle course with more collisions per journey — which is exactly what resistance measures.",
      diagramId: "ch2-p-collision-path",
    },
    {
      id: "ch2-resistance-physical-foundation-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "When the wire itself becomes the load",
      caption: "A drum of heavy cable: run power through hundreds of metres and the cable's own resistance drops real voltage and wastes real watts as heat. Long feeds to pumps and EV chargers are sized with the geometry law, not guessed.",
      photo: {
        src: "/photos/ch2-l12-cable-drum.jpg",
        alt: "When the wire itself becomes the load",
        fileName: "Cable Drum (259330823).jpeg",
        credit: "Olaf",
        license: "CC BY 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by/3.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Cable_Drum_(259330823).jpeg",
      },
    },
  ],
  practicalInterpretation: [
    'Four-Wire Kelvin Sensing in Power Supplies: Bench power supplies have "Sense" (+S and -S) terminals. Connecting sense wires directly to the load terminals allows the power supply to automatically compensate for wire IR drops, maintaining precise voltage at the load.',
    'PCB Copper Thickness: Standard PCB copper weight is "1 oz" (35 µm thickness). Heavy-copper power PCBs use "2 oz" (70 µm) or "3 oz" (105 µm) copper to cut trace resistance in half or by two-thirds without doubling trace width.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'To measure wire resistance accurately, disconnect the cable from all power sources and loads.',
      'Short the two DMM test leads together to measure lead resistance (e.g. 0.20 Ω).',
      'Connect DMM probes across the conductor under test.',
      'Subtract test lead resistance from the displayed reading: R_true = R_measured - R_leads.',
      'For ultra-low resistance (< 1 Ω), use 4-wire Kelvin resistance measurement mode on a bench DMM.'
    ],
    expectedReading: 'Low resistance reading matching R = ρL/A calculation.',
    safetyPrecautions: ['Ensure wire is completely de-energized before measuring resistance with a DMM.']
  },
  commonMisconceptions: [
    {
      misconception: 'Thick copper wires have zero resistance.',
      scientificReality: 'Every copper wire has finite resistance (e.g. ~1 to 10 mΩ per meter). In high-current applications (10A to 500A), even 10 milliohms creates significant voltage drop (ΔV = I·R) and massive thermal losses (P = I²R).'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Automotive 12V headlight appears dim and measures only 10.2V across the bulb socket while the battery is at 12.8V',
      probableCause: 'Corroded ground chassis lug and undersized wiring causing 2.6V IR drop along the harness',
      diagnosticCheck: 'Connect DMM with black probe on battery negative terminal and red probe on headlight ground socket (measures 1.8V drop on ground return alone)',
      remedy: 'Sand corrosion off chassis grounding point down to bare metal, apply dielectric grease, and upgrade ground wire gauge'
    }
  ],
  hardwareApplication: 'Cable harness design, remote voltage sense lines, high-power PCB trace geometry, and current shunt resistors.',
  practiceQuestions: [
    {
      id: 'q-ch2-12',
      question: 'If you double the length of a copper wire (L -> 2L) and double its diameter (d -> 2d), what happens to its electrical resistance R?',
      options: [
        'Resistance remains unchanged',
        'Resistance is cut in half (R_new = R / 2)',
        'Resistance is doubled (R_new = 2R)',
        'Resistance is quadrupled (R_new = 4R)'
      ],
      correctOptionIndex: 1,
      explanation: 'Resistance R ∝ L / Area = L / (π · (d/2)²). Doubling diameter quadruples cross-sectional area (A -> 4A). Therefore, R_new = (2L) / (4A) = 1/2 · (L/A) = R / 2 (resistance is halved).',
      hint: 'Area scales with the square of diameter: A ∝ d².',
      punjabiExplanation: 'ਤਾਰ ਦਾ ਏਰੀਆ ਵਿਆਸ ਦੇ ਵਰਗ ($d^2$) ਅਨੁਪਾਤ ਵਿੱਚ ਵਧਦਾ ਹੈ। ਵਿਆਸ ਦੁੱਗਣਾ ਕਰਨ ਨਾਲ ਏਰੀਆ 4 ਗੁਣਾ ਹੋ ਜਾਵੇਗਾ। ਇਸ ਲਈ $R_{\\text{new}} = 2L / (4A) = R / 2$ (ਰਜਿਸਟੈਂਸ ਅੱਧੀ ਰਹਿ ਜਾਵੇਗੀ)।'
    }
  ],
  masteryCheck: {
    prompt: 'State the conductor resistance geometry formula R = ρL/A, explain the physical difference between resistance and resistivity, and calculate the resistance of a 10 cm long, 1 mm wide PCB trace in 1-oz copper (t = 35 µm, ρ = 1.72 × 10⁻⁸ Ω·m).',
    rubricCriteria: [
      'States R = ρ · (L / A) and defines all variables with units.',
      'Explains that resistivity (ρ) is an intrinsic material property (Ω·m), while resistance (R) depends on physical geometry (length and cross-sectional area).',
      'Calculates PCB trace resistance: Area A = (0.001 m) × (3.5 × 10⁻⁵ m) = 3.5 × 10⁻⁸ m². R = (1.72 × 10⁻⁸ Ω·m) × (0.10 m) / (3.5 × 10⁻⁸ m²) = 0.0491 Ω (49.1 mΩ).'
    ]
  },
  bookReferences: [
    {
      bookId: 'boylestad',
      bookTitle: 'Introductory Circuit Analysis (13th Edition)',
      author: 'Boylestad',
      chapter: 'Chapter 3: Resistance',
      pageNumber: 68,
      sectionTitle: '3.2 Resistance: Metric Units and Circular Mils'
    }
  ],
  punjabiSummary: 'ਰਜਿਸਟੈਂਸ ($R = \\rho \\frac{L}{A}$) ਕਰੰਟ ਦੇ ਵਹਾਅ ਵਿੱਚ ਪੈਦਾ ਹੋਣ ਵਾਲੀ ਰੁਕਾਵਟ ਹੈ, ਜਿਸਦੀ ਇਕਾਈ ਓਹਮ ($\\Omega$) ਹੈ। ਤਾਰ ਦੀ ਲੰਬਾਈ ($L$) ਵਧਣ ਨਾਲ ਰਜਿਸਟੈਂਸ ਵਧਦੀ ਹੈ, ਜਦਕਿ ਮੋਟਾਈ/ਏਰੀਆ ($A$) ਵਧਣ ਨਾਲ ਰਜਿਸਟੈਂਸ ਘਟਦੀ ਹੈ। ਤਾਂਬੇ ਦੀ ਇੰਟ੍ਰਿੰਸਿਕ ਰਸਿਸਟਿਵਿਟੀ $\\rho = 1.72 \\times 10^{-8}\\,\\Omega\\cdot\\text{m}$ ਹੁੰਦੀ ਹੈ।'
};
