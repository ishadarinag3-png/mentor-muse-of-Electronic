import { CurriculumLesson } from '../../types';

export const LESSON_4_CURRENT_DENSITY: CurriculumLesson = {
  id: 'ch2-current-density',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_2_QUANTITIES',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 2: Fundamental Electrical Quantities',
  title: 'Current Density: Vector J, Conductor Ampacity, and PCB Trace Sizing',
  shortDescription: 'Master current density J = I/A, microscopic vector fields J = σ·E, conductor thermal limits, AWG wire sizing, and IPC-2152 PCB trace width design.',
  estimatedMinutes: 28,
  learningObjectives: [
    'Define current density as vector quantity \\vec{J} with magnitude J = I/A measured in A/m² or A/mm².',
    'Formulate point-form Ohm’s Law: \\vec{J} = \\sigma \\vec{E} = \\vec{E} / \\rho.',
    'Apply conductor ampacity rules and AWG wire tables to prevent dangerous thermal overheating.',
    'Calculate minimum PCB trace widths for power rails according to IPC-2152 temperature rise standards.',
    'Explain current crowding at sharp PCB corners, vias, and semiconductor contact interfaces.'
  ],
  prerequisites: ['ch2-electric-current', 'ch2-drift-and-signal-propagation'],
  whyItMatters: 'Current density determines whether a wire or PCB copper trace runs cool, warms up safely, or melts in a fireball due to excessive I²R Joule heating. Exceeding maximum current density in IC interconnects causes electromigration, where moving electrons physically transport metal atoms and create open-circuit voids.',
  intuitionAnalogy: 'Imagine highway traffic: total current I is the number of cars passing per hour, while current density J is how packed the cars are per traffic lane. If 1,000 cars per hour travel on a 10-lane superhighway, traffic density is low and smooth. If that same 1,000 cars/hour is squeezed into a narrow single-lane alleyway, the density becomes extreme, causing severe friction, heat, and gridlock. Similarly, pushing 10 Amperes through a thick 4 mm² battery cable produces negligible heat, but pushing 10 A through a hairline 0.1 mm PCB trace will vaporize the copper instantly.',
  microscopicPhysics: 'Current density \\vec{J} is the macroscopic manifestation of charge carrier transport at a specific spatial coordinate: \\vec{J} = \\sum n_i q_i \\vec{v}_{d,i}. In an isotropic metallic conductor, the electron drift velocity is \\vec{v}_d = -\\mu_e \\vec{E}. Substituting this into the density definition gives the microscopic point-form Ohm’s Law: \\vec{J} = n e \\mu_e \\vec{E} = \\sigma \\vec{E}, where σ is electrical conductivity (S/m). When current encounters a geometric bottleneck (such as a 90° PCB corner or via neck), field lines compress, causing localized spikes in current density (current crowding) that create thermal hot spots.',
  formalDefinition: 'Current density (symbol \\vec{J}) is a vector field whose magnitude represents electric current per unit cross-sectional area perpendicular to flow: J = \\lim_{\\Delta A \\to 0} \\frac{\\Delta I}{\\Delta A_{\\perp}} = \\frac{dI}{dA}. Its SI unit is Amperes per square meter (A/m²); in practical engineering, A/mm² or A/mil² are commonly used.',
  coreTheory: 'Key Engineering Principles:\n1. Macroscopic Relation:\n   I = \\int_{A} \\vec{J} \\cdot d\\vec{A} \\quad \\xrightarrow{\\text{uniform } J} \\quad J = \\frac{I}{A}\n2. Microscopic Point-Form Ohm’s Law:\n   \\vec{J} = \\sigma \\vec{E} = \\frac{\\vec{E}}{\\rho}\n   where σ is conductivity (S/m) and ρ is resistivity (Ω·m).\n3. Practical Current Density Limits:\n   - Transformer / Inductor Windings: J_max ≈ 3.0 to 5.0 A/mm² (continuous duty to limit internal winding hot spots).\n   - Power Distribution House Wiring: J_max ≈ 5.0 to 10.0 A/mm² (copper in conduit).\n   - Heavy Automotive Starter Cables: J_max ≈ 25 to 50 A/mm² (intermittent short bursts < 10 s).\n   - Integrated Circuit (IC) Aluminum/Copper Interconnects: J_max ≈ 10⁵ to 10⁶ A/cm² (strict upper bound to prevent electromigration void formation).\n4. PCB Trace Sizing (IPC-2152 Standard Formula):\n   For standard 1 oz/ft² copper (thickness t = 35 μm = 1.37 mils):\n   I = k \\cdot \\Delta T^{0.44} \\cdot A_{\\text{mils}}^{0.725}\n   where k = 0.048 for external traces and k = 0.024 for internal plane traces, and ΔT is allowable temperature rise (°C).',
  mathematicalModel: [
    {
      id: 'eq-current-density',
      name: 'Uniform Current Density',
      latex: 'J = \\frac{I}{A}',
      plain: 'J = I / A',
      variables: [
        { symbol: 'J', meaning: 'Current Density', unit: 'Amperes per square meter (A/m²) or A/mm²' },
        { symbol: 'I', meaning: 'Total Current', unit: 'Amperes (A)' },
        { symbol: 'A', meaning: 'Conductor Cross-Sectional Area', unit: 'Square meters (m²) or mm²' }
      ],
      workedSubstitution: 'I = 15.0 A, A = 2.5 mm^2 (AWG 13 wire) => J = 15.0 A / 2.5 mm^2 = 6.00 A/mm^2 (6.0 x 10^6 A/m^2)',
      result: '6.00 A/mm²',
      calculatorFormulaId: 'current_density'
    },
    {
      id: 'eq-point-form-ohms-law',
      name: 'Point-Form Ohm’s Law',
      latex: 'J = \\sigma \\cdot E = \\frac{E}{\\rho}',
      plain: 'J = sigma * E = E / rho',
      variables: [
        { symbol: 'J', meaning: 'Current Density Magnitude', unit: 'A/m²' },
        { symbol: '\\sigma', meaning: 'Material Electrical Conductivity (Copper: 5.96 × 10⁷)', unit: 'Siemens/meter (S/m)' },
        { symbol: 'E', meaning: 'Electric Field Strength', unit: 'Volts/meter (V/m)' },
        { symbol: '\\rho', meaning: 'Resistivity (1 / \\sigma)', unit: 'Ohm-meters (Ω·m)' }
      ],
      workedSubstitution: 'E = 0.05 V/m, sigma = 5.96 x 10^7 S/m => J = (5.96 x 10^7) * (0.05) = 2.98 x 10^6 A/m^2 (2.98 A/mm^2)',
      result: '2.98 A/mm²'
    }
  ],
  derivationSteps: [
    'Define an infinitesimal surface element dA with normal unit vector n.',
    'The differential current through this element is dI = J · dA = J · n dA.',
    'Integrating over the total conductor cross-section gives total current: I = ∫_A J · dA.',
    'For a uniform current distribution perpendicular to area A, J is constant, reducing the integral directly to I = J · A, or J = I / A.'
  ],
  assumptions: [
    'Uniform current distribution throughout cross section (DC or low-frequency AC below skin depth threshold).',
    'Conductor material is homogeneous and isotropic.'
  ],
  workedExample: {
    problemStatement: 'A power rail on a 4-layer PCB delivers I = 6.00 A DC to a high-performance FPGA core. The PCB uses standard 1-oz copper (thickness = 35.0 μm = 0.035 mm). An engineer needs to design an external trace.\n(a) If engineering guidelines set the maximum allowable current density to J_max = 30.0 A/mm² for external PCB traces, calculate the minimum required trace width W in mm and mils (1 mm = 39.37 mils).\n(b) If the trace narrows to W_neck = 0.50 mm near a connector pin, calculate the localized current density J_neck at the constriction.\n(c) Calculate the electric field E inside the copper at the constriction (ρ_cu = 1.72 × 10⁻⁸ Ω·m).',
    givenValues: {
      'Current (I)': '6.00 A',
      'Max Current Density (J_max)': '30.0 A/mm²',
      'Copper Thickness (t)': '0.035 mm (35 μm)',
      'Constriction Width (W_neck)': '0.50 mm',
      'Copper Resistivity (ρ)': '1.72 x 10^-8 Ω·m'
    },
    stepByStepSolution: [
      'Step 1: Calculate required cross-sectional area: A_min = I / J_max = (6.00 A) / (30.0 A/mm²) = 0.200 mm².',
      'Step 2: Calculate minimum trace width: W_min = A_min / t = (0.200 mm²) / (0.035 mm) = 5.714 mm (225 mils).',
      'Step 3: Calculate area at constriction: A_neck = W_neck * t = (0.50 mm) * (0.035 mm) = 0.0175 mm².',
      'Step 4: Calculate current density at constriction: J_neck = I / A_neck = 6.00 A / 0.0175 mm² = 342.86 A/mm² (3.43 x 10^8 A/m²).',
      'Step 5: Calculate electric field: E = J_neck * ρ = (3.4286 x 10^8 A/m²) * (1.72 x 10^-8 Ω·m) = 5.90 V/m.'
    ],
    finalAnswer: 'Minimum Trace Width = 5.71 mm (225 mils); Constriction J_neck = 343 A/mm² (Dangerous Overload!); Electric Field E = 5.90 V/m'
  },
  circuitDiagram: {
    title: 'Current Crowding and Density Distribution in PCB Trace Constriction',
    circuitId: 'ch2-current-crowding',
    type: 'SCHEMATIC',
    asciiDiagram: `  [ WIDE POWER TRACE (W = 5 mm) ]       [ NECK (W = 0.5 mm) ]       [ WIDE POWER TRACE ]
  +---------------------------------+           +-----------+           +------------------+
  |  ===>   J = 34 A/mm²   ===>     |\\         /|   ====>   |\\         /|  ===> J = 34     |
  |  ===> (Cool, Safe Region) ===>  | \\_______/ |   HOTSPOT | \\_______/ |  ===> A/mm²      |
  |  ===>                           |   =====>  |  J = 343  |   =====>  |  ===>            |
  |  ===>                           |  /‾‾‾‾‾‾\\ |   A/mm²   |  /‾‾‾‾‾‾\\ |                  |
  |  ===>                           | /         \\|   ====>   | /         \\|                  |
  +---------------------------------+           +-----------+           +------------------+
                                                 [ Via / Pin ]`,
    diagramExplanation: {
      whatItRepresents: 'Physical visual of current streamlines compressing into a narrow trace neck, creating extreme current density and localized thermal runaway.',
      keyParts: ['Wide Main Trace (low J, low heat)', 'Tapered Transition', 'Narrow Constriction (high J, extreme heat)', 'Current Streamlines'],
      signalRelationships: 'Total current I is identical in both sections, but current density J increases tenfold at the constriction, multiplying power dissipation per unit volume by 100× (P_density ∝ J²).',
      whatToNotice: 'Power dissipation per unit volume is p = J²·ρ. A 10× increase in current density produces a 100× spike in localized heating!',
      commonMistake: 'Designing PCB traces based only on average width while ignoring narrow pinch points under SMD chips or between dense BGA pads.'
    }
  },
  visuals: [
    {
      id: "ch2-current-density-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "Copper tracks are conductors with a budget",
      caption: "The copper side of a circuit board shows tracks of many widths. Width is not decoration: each track can carry only so much current per square millimetre before it overheats — that limit is current density at work.",
      photo: {
        src: "/photos/ch2-l04-pcb-copper.jpg",
        alt: "Copper tracks are conductors with a budget",
        fileName: "Printed circuit board with 256k memories in DIGITAL Equipments GPX2 mini computer on the copper side.jpg",
        credit: "Fil22plm",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Printed_circuit_board_with_256k_memories_in_DIGITAL_Equipments_GPX2_mini_computer_on_the_copper_side.jpg",
      },
    },
    {
      id: "ch2-current-density-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Same current, four times the density",
      caption: "Force the same 2 A through a neck one quarter the area and the current density J = I/A quadruples, even though the current never changed. Density, not current alone, decides local heating and voltage drop.",
      primary: true,
      diagramId: "ch2-d-current-density",
    },
    {
      id: "ch2-current-density-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Why necks run hot",
      caption: "Follow the chain: same current, highest density at the neck, and heating per volume rising with the square of density. PCB designers widen power tracks for exactly this reason — and fuse designers exploit it on purpose.",
      diagramId: "ch2-p-trace-heating",
    },
    {
      id: "ch2-current-density-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Busbars: the opposite of a neck",
      caption: "These copper busbars in a motor control panel are rated for thousands of amperes. Their huge cross-section keeps current density low, so even kiloampere flows produce little heat and almost no voltage drop.",
      photo: {
        src: "/photos/ch2-l04-busbars.jpg",
        alt: "Busbars: the opposite of a neck",
        fileName: "2500A copper busbars in motor control panel.jpg",
        credit: "ToT89",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:2500A_copper_busbars_in_motor_control_panel.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'Electromigration in Microchips: In modern 3 nm and 5 nm silicon chips, current density in metal layers can exceed 10⁶ A/cm². High-momentum electrons physically knock metal atoms out of place, causing voids (open circuits) or metal whiskers (short circuits) over time.',
    'Via Stitching for High Current: A single standard PCB via (0.3 mm drill) has an ampacity of only ~1.5 to 2.0 A. Power paths carrying 10 A must use an array of 5 to 8 parallel stitched vias to keep current density safe.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'To verify thermal effects of current density, power the high-current board with rated load current (e.g. 6 A).',
      'Connect a K-type thermocouple probe to a digital multimeter set to Temperature (°C) mode.',
      'Touch the thermocouple bead to the surface of the narrowest trace section (or use a FLIR thermal camera).',
      'Monitor temperature rise ΔT above ambient; ensure temperature does not exceed PCB glass transition limit (Tg = 130°C for FR-4).'
    ],
    expectedReading: 'Trace temperature rise ΔT < 20°C for properly sized traces.',
    safetyPrecautions: ['High current traces can reach > 150°C and cause severe contact burns; use non-contact infrared thermometer when possible.']
  },
  commonMisconceptions: [
    {
      misconception: 'If a wire is carrying current safely, any narrower section of the same wire will also be safe.',
      scientificReality: 'Current density J = I/A is inversely proportional to area. Squeezing current through a narrow section multiplies power density by the square of the area reduction ratio (P_vol ∝ 1/A²), causing extreme localized overheating.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'PCB trace delaminates and blisters off the fiberglass substrate under heavy DC motor load',
      probableCause: 'Excessive current density (J > 80 A/mm²) caused by undersized trace width, causing trace temperature to exceed 140°C',
      diagnosticCheck: 'Measure trace width with digital caliper / PCB CAD; calculate J = I / (W · t); inspect with thermal imaging camera',
      remedy: 'Increase trace width to calculate IPC-2152 compliance, increase copper weight to 2 oz (70 μm), or solder an auxiliary bare copper bus wire over the trace'
    }
  ],
  hardwareApplication: 'High-current DC-DC converter PCB layout, battery pack busbar design, motor drive H-bridges, and IC interconnect reliability.',
  practiceQuestions: [
    {
      id: 'q-ch2-4',
      question: 'A copper busbar with cross-sectional dimensions of 10.0 mm × 2.0 mm carries a continuous DC current of 120 A. What is the current density J in the busbar?',
      options: [
        'J = 60.0 A/mm²',
        'J = 6.00 A/mm² (6.00 × 10⁶ A/m²)',
        'J = 0.60 A/mm²',
        'J = 24.0 A/mm²'
      ],
      correctOptionIndex: 1,
      explanation: 'Cross-sectional area A = 10.0 mm × 2.0 mm = 20.0 mm². Current density J = I / A = (120 A) / (20.0 mm²) = 6.00 A/mm² = 6.00 × 10⁶ A/m².',
      hint: 'Area = width × thickness; J = I / Area.',
      punjabiExplanation: 'ਕੁੱਲ ਏਰੀਆ $A = 10.0 \\times 2.0 = 20.0\\text{ mm}^2$ ਹੈ। ਕਰੰਟ ਡੈਂਸਿਟੀ $J = I / A = 120 / 20.0 = 6.00\\text{ A/mm}^2$ ਬਣਦੀ ਹੈ।'
    }
  ],
  masteryCheck: {
    prompt: 'Explain why current density J = I/A is the critical physical metric for wire and PCB trace thermal safety rather than total current I alone, and explain why localized bottlenecks cause catastrophic hot spots.',
    rubricCriteria: [
      'States that heat generation per unit volume is proportional to J² (p = J² · ρ), meaning localized current crowding produces quadratic increases in heating.',
      'Explains that while total current I is constant throughout a series path, narrowing the conductor area increases J dramatically.',
      'References IPC-2152 design rules or via arrays as engineering solutions for managing current density in power electronics.'
    ]
  },
  bookReferences: [
    {
      bookId: 'hayt',
      bookTitle: 'Engineering Electromagnetics (9th Edition)',
      author: 'Hayt & Buck',
      chapter: 'Chapter 5: Conductors and Dielectrics',
      pageNumber: 125,
      sectionTitle: '5.2 Point Form of Ohm’s Law and Conductivity'
    }
  ],
  punjabiSummary: 'ਕਰੰਟ ਡੈਂਸਿਟੀ ($J = I/A$) ਪ੍ਰਤੀ ਯੂਨਿਟ ਏਰੀਆ ਵਿੱਚੋਂ ਲੰਘਣ ਵਾਲੇ ਕਰੰਟ ਦਾ ਮਾਪ ਹੈ। ਇਸਦੀ ਇਕਾਈ $\\text{A/m}^2$ ਜਾਂ $\\text{A/mm}^2$ ਹੈ। ਤਾਰ ਜਾਂ ਪੀਸੀਬੀ ਟਰੇਸ ਦਾ ਗਰਮ ਹੋਣਾ ਕਰੰਟ ਡੈਂਸਿਟੀ \'ਤੇ ਨਿਰਭਰ ਕਰਦਾ ਹੈ ($P_{\\text{heat}} \\propto J^2$)। ਜੇਕਰ ਪਤਲੀ ਤਾਰ ਵਿੱਚੋਂ ਬਹੁਤ ਜ਼ਿਆਦਾ ਕਰੰਟ ਲੰਘਾਇਆ ਜਾਵੇ ਤਾਂ ਉਹ ਸੜ ਸਕਦੀ ਹੈ।'
};
