import { CurriculumLesson } from '../../types';

export const LESSON_17_ELECTRICAL_UNITS: CurriculumLesson = {
  id: 'ch2-electrical-units',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_2_QUANTITIES',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'FOUNDATION',
  moduleTitle: 'Chapter 2: Fundamental Electrical Quantities',
  title: 'Electrical Units and Dimensions: The Complete Interconnected SI Framework',
  shortDescription: 'Master the unified international system of electrical units: Coulombs, Amperes, Volts, Joules, Watts, Ohms, Siemens, and Farads expressed in SI base units (kg, m, s, A).',
  estimatedMinutes: 26,
  learningObjectives: [
    'Define the 7 SI base units with emphasis on the Ampere (A), Second (s), Meter (m), and Kilogram (kg).',
    'Derive derived electrical units (Coulomb, Volt, Ohm, Joule, Watt, Siemens, Farad, Henry) down to SI base dimensions.',
    'Map the complete algebraic and physical web connecting charge, current, voltage, resistance, power, and energy.',
    'Verify physical correctness of formulas by tracking unit dimensions.'
  ],
  prerequisites: ['ch2-charge-circuit-quantity', 'ch2-electric-current', 'ch2-electric-potential', 'ch2-power'],
  whyItMatters: 'Every circuit formula is a statement of dimensional equivalence. Mastering unit relationships enables engineers to instantly verify algebraic derivations, detect conversion errors before board fabrication, and navigate mixed-unit datasheets with total confidence.',
  intuitionAnalogy: 'Think of electrical units like Lego blocks built from just four primary colors (the SI base units: kilograms for mass, meters for distance, seconds for time, and amperes for charge flow). A "Coulomb" is a 1-second stack of Amperes (A·s). A "Volt" is a specific mechanical construction of mass, length, time, and current (kg·m²·s⁻³·A⁻¹). All electrical units are simply different assemblies of these exact same four base building blocks.',
  microscopicPhysics: 'In the modernized International System of Units (SI, 2019 revision), electrical units are anchored to fundamental quantum invariants of the universe:\n1. Elementary Charge: e = 1.602176634 × 10⁻¹⁹ C (exact).\n2. Planck Constant: h = 6.62607015 × 10⁻³⁴ J·s (exact).\n3. Speed of Light: c = 299,792,458 m/s (exact).\n4. Hyperfine Transition Frequency of Caesium-133: Δν_Cs = 9,192,631,770 Hz.\nPrimary electrical standards in national metrology laboratories (NIST, NPL) realize the Volt using the Josephson Effect (V = n · (h/2e) · f) and the Ohm using the Quantum Hall Effect (R_K = h / e² ≈ 25,812.807 Ω), providing reproducible precision across the globe.',
  formalDefinition: 'The International System of Electrical Units defines derived electrical quantities in terms of the four SI base dimensions: Mass [M] (kg), Length [L] (m), Time [T] (s), and Electric Current [I] (A).',
  coreTheory: 'The Master Electrical Unit Equivalence Matrix:\n1. Electric Charge (Coulomb, C):\n   [Q] = [I] \\cdot [T] = \\text{A}\\cdot\\text{s}\n2. Electric Current (Ampere, A):\n   [I] = \\frac{[Q]}{[T]} = \\text{C/s} \\quad (\\text{SI Base Unit})\n3. Electric Potential / Voltage (Volt, V):\n   [V] = \\frac{[\\text{Energy}]}{[Q]} = \\frac{\\text{J}}{\\text{C}} = \\frac{\\text{N}\\cdot\\text{m}}{\\text{A}\\cdot\\text{s}} = \\frac{\\text{kg}\\cdot\\text{m}^2}{\\text{s}^3\\cdot\\text{A}} = \\text{kg}\\cdot\\text{m}^2\\cdot\\text{s}^{-3}\\cdot\\text{A}^{-1}\n4. Electrical Resistance (Ohm, Ω):\n   [R] = \\frac{[V]}{[I]} = \\frac{\\text{V}}{\\text{A}} = \\frac{\\text{kg}\\cdot\\text{m}^2}{\\text{s}^3\\cdot\\text{A}^2} = \\text{kg}\\cdot\\text{m}^2\\cdot\\text{s}^{-3}\\cdot\\text{A}^{-2}\n5. Electrical Conductance (Siemens, S):\n   [G] = \\frac{1}{[R]} = \\frac{\\text{A}}{\\text{V}} = \\frac{\\text{s}^3\\cdot\\text{A}^2}{\\text{kg}\\cdot\\text{m}^2} = \\text{kg}^{-1}\\cdot\\text{m}^{-2}\\cdot\\text{s}^3\\cdot\\text{A}^2\n6. Electrical Energy / Work (Joule, J):\n   [W] = [V] \\cdot [Q] = [P] \\cdot [t] = \\text{V}\\cdot\\text{A}\\cdot\\text{s} = \\text{N}\\cdot\\text{m} = \\text{kg}\\cdot\\text{m}^2\\cdot\\text{s}^{-2}\n7. Electrical Power (Watt, W):\n   [P] = \\frac{[W]}{[T]} = \\text{J/s} = \\text{V}\\cdot\\text{A} = \\text{kg}\\cdot\\text{m}^2\\cdot\\text{s}^{-3}\n8. Capacitance (Farad, F):\n   [C] = \\frac{[Q]}{[V]} = \\frac{\\text{C}}{\\text{V}} = \\frac{\\text{A}\\cdot\\text{s}}{\\text{V}} = \\text{kg}^{-1}\\cdot\\text{m}^{-2}\\cdot\\text{s}^4\\cdot\\text{A}^2\n9. Inductance (Henry, H):\n   [L] = \\frac{[V] \\cdot [T]}{[I]} = \\frac{\\text{V}\\cdot\\text{s}}{\\text{A}} = \\text{kg}\\cdot\\text{m}^2\\cdot\\text{s}^{-2}\\cdot\\text{A}^{-2}.',
  mathematicalModel: [
    {
      id: 'eq-volt-base-units',
      name: 'Volt in SI Base Units',
      latex: '1 \\text{ V} = 1 \\frac{\\text{J}}{\\text{C}} = 1 \\frac{\\text{kg}\\cdot\\text{m}^2}{\\text{A}\\cdot\\text{s}^3}',
      plain: '1 V = 1 J/C = 1 (kg*m^2)/(A*s^3)',
      variables: [
        { symbol: 'V', meaning: 'Volt (Potential Difference)', unit: 'J/C' },
        { symbol: 'kg', meaning: 'Kilogram (Mass)', unit: 'SI Base' },
        { symbol: 'm', meaning: 'Meter (Length)', unit: 'SI Base' },
        { symbol: 's', meaning: 'Second (Time)', unit: 'SI Base' },
        { symbol: 'A', meaning: 'Ampere (Current)', unit: 'SI Base' }
      ],
      workedSubstitution: '1 V = 1 N·m / (A·s) = (1 kg·m/s²) · m / (A·s) = 1 kg·m²·s⁻³·A⁻¹',
      result: '1 kg·m²·s⁻³·A⁻¹'
    },
    {
      id: 'eq-ohm-base-units',
      name: 'Ohm in SI Base Units',
      latex: '1 \\, \\Omega = 1 \\frac{\\text{V}}{\\text{A}} = 1 \\frac{\\text{kg}\\cdot\\text{m}^2}{\\text{A}^2\\cdot\\text{s}^3}',
      plain: '1 Ohm = 1 V/A = 1 (kg*m^2)/(A^2*s^3)',
      variables: [
        { symbol: '\\Omega', meaning: 'Ohm (Resistance)', unit: 'V/A' }
      ],
      workedSubstitution: '1 Ω = (1 kg·m²·s⁻³·A⁻¹) / A = 1 kg·m²·s⁻³·A⁻²',
      result: '1 kg·m²·s⁻³·A⁻²'
    }
  ],
  derivationSteps: [
    'Start from mechanical work: Work = Force × Distance = (mass × acceleration) × distance = (kg · m/s²) · m = kg·m²/s² = Joules (J).',
    'Current is charge per unit time: I = Q/t => Q = I · t = Ampere · second (A·s = C).',
    'Voltage is work per unit charge: V = W / Q = (kg·m²/s²) / (A·s) = kg·m²·s⁻³·A⁻¹.',
    'Resistance is voltage per unit current: R = V / I = (kg·m²·s⁻³·A⁻¹) / A = kg·m²·s⁻³·A⁻².',
    'Power is work per unit time: P = W / t = (kg·m²/s²) / s = kg·m²/s³ = Watts (W).'
  ],
  assumptions: [
    'Standard SI dimensional definitions (BIPM 9th Edition SI Brochure).',
    'Linear 4-dimensional [M, L, T, I] base metric system.'
  ],
  workedExample: {
    problemStatement: 'An engineer is analyzing the formula for the time constant of an RC circuit: \\tau = R \\cdot C.\n(a) Express Resistance R in SI base units.\n(b) Express Capacitance C in SI base units.\n(c) Multiply the base units of R and C together, showing cancellation of units, to prove that \\tau has the exact SI base dimension of time (Seconds, s).',
    givenValues: {
      'Resistance Formula': 'R = V / I',
      'Capacitance Formula': 'C = Q / V',
      'Time Constant': 'τ = R * C'
    },
    stepByStepSolution: [
      'Step 1: Express R in base units: [R] = [V]/[I] = (kg·m²·s⁻³·A⁻¹) / A = kg·m²·s⁻³·A⁻².',
      'Step 2: Express C in base units: [C] = [Q]/[V] = (A·s) / (kg·m²·s⁻³·A⁻¹) = kg⁻¹·m⁻²·s⁴·A².',
      'Step 3: Multiply [R] · [C]:\n  [τ] = (kg¹ · m² · s⁻³ · A⁻²) · (kg⁻¹ · m⁻² · s⁴ · A²)\n  Group terms by base unit:\n  kg: 1 + (-1) = 0 (kg⁰ = 1)\n  m:  2 + (-2) = 0 (m⁰ = 1)\n  s:  -3 + 4 = 1   (s¹ = s)\n  A:  -2 + 2 = 0   (A⁰ = 1)',
      'Step 4: Conclude: [τ] = Seconds (s). This proves rigorously that multiplying Ohms by Farads yields pure Seconds.'
    ],
    finalAnswer: '[R] = kg·m²·s⁻³·A⁻²; [C] = kg⁻¹·m⁻²·s⁴·A²; [R·C] = Seconds (s) - Dimensionally Proven!'
  },
  circuitDiagram: {
    title: 'The Interconnected Web of SI Electrical Quantities and Equations',
    circuitId: 'ch2-si-units-web',
    type: 'BLOCK',
    asciiDiagram: `                       +-------------------------+
                       |   CHARGE Q (Coulombs)   |
                       +-------------------------+
                         /         |           \\
              Q = I * t /          | Q = C * V  \\ W = Q * V
                       /           |             \\
       +------------------+        |        +-------------------+
       | CURRENT I (Amps) |        |        | VOLTAGE V (Volts) |
       +------------------+        |        +-------------------+
          \\          \\             |          /           /
           \\          \\ V = I * R  |         /           /
    P = I^2*R \\        +-----------+--------+           / P = V^2 / R
               \\                   |                   /
                \\                  |                  /
              +--------------------+--------------------+
              |               POWER P (Watts)           |
              |              ENERGY W (Joules)          |
              |            RESISTANCE R (Ohms)          |
              +-----------------------------------------+`,
    diagramExplanation: {
      whatItRepresents: 'Conceptual network map showing the exact physical equations linking the primary electrical quantities.',
      keyParts: ['Charge Q (C)', 'Current I (A)', 'Voltage V (V)', 'Resistance R (Ω)', 'Power P (W)', 'Energy W (J)'],
      signalRelationships: 'Every pair of electrical quantities connects directly through a fundamental physical law (Ohm’s Law, Joule’s Law, Definition of Capacitance).',
      whatToNotice: 'Given any two circuit quantities (e.g. Voltage and Resistance), all other quantities (Current, Power, Conductance) can be derived uniquely.',
      commonMistake: 'Treating electrical units as isolated abstract symbols rather than interchangeable dimensional building blocks.'
    }
  },
  visuals: [
    {
      id: "ch2-electrical-units-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "Where units are kept honest",
      caption: "An electrical engineering laboratory: the place where quantities meet their definitions through calibrated instruments. Every unit in this chapter traces back to standards maintained in labs like this one.",
      photo: {
        src: "/photos/ch2-l17-lab.jpg",
        alt: "Where units are kept honest",
        fileName: "Electrical engineering laboratory (14157716308).jpg",
        credit: "Aalto University Library and Archive Commons",
        license: "No restrictions",
        licenseUrl: "https://www.flickr.com/commons/usage/",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Electrical_engineering_laboratory_(14157716308).jpg",
      },
    },
    {
      id: "ch2-electrical-units-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Six quantities, one web",
      caption: "No electrical unit stands alone. Amperes are coulombs per second, volts are joules per coulomb, ohms are volts per ampere, watts are volts times amperes — pull any thread and the whole framework moves.",
      primary: true,
      diagramId: "ch2-d-units-web",
    },
    {
      id: "ch2-electrical-units-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Unfolding the ohm",
      caption: "Take the ohm apart step by step: volts per ampere, then joules-seconds per coulomb squared, finally kilograms, metres, amperes and seconds. Every derived unit unfolds into base units — a fact the next lessons weaponise against wrong formulas.",
      diagramId: "ch2-p-unit-derivation",
    },
    {
      id: "ch2-electrical-units-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "A bench multimeter speaks all of them",
      caption: "A precision bench multimeter displays volts, amperes and ohms from one instrument because the quantities interconvert: internally it measures a few things well and derives the rest through the web you just drew.",
      photo: {
        src: "/photos/ch2-l17-bench-dmm.jpg",
        alt: "A bench multimeter speaks all of them",
        fileName: "Fluke 45 Digital Multimeter.jpg",
        credit: "Whiteknight",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Fluke_45_Digital_Multimeter.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'Sanity Checking Engineering Equations: When deriving complex filter transfer functions or impedance equations, performing a dimensional check in SI base units immediately reveals missing terms (such as a missing frequency ω or misplaced resistor factor) before testing in hardware.',
    'Mixed-Unit Datasheet Traps: In battery datasheets, capacity is often given in milliampere-hours (mAh). Multiplying mAh by nominal voltage (V) yields milliwatt-hours (mWh), which must be divided by 1000 to obtain Watt-hours (Wh).'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'To verify inter-unit relationships on a test circuit, configure a DC power supply to output 10.0 V.',
      'Connect a precision 100 Ω resistor across the supply.',
      'Measure voltage: V = 10.0 V (10.0 J/C).',
      'Measure current: I = 100.0 mA (0.100 C/s).',
      'Verify calculated power: P = V · I = 10.0 V · 0.100 A = 1.00 W (1.00 J/s).',
      'Verify calculated resistance: R = V / I = 10.0 V / 0.100 A = 100.0 Ω (100.0 V/A).'
    ],
    expectedReading: 'All measured quantities satisfy mathematical unit definitions precisely.',
    safetyPrecautions: ['Ensure resistor is rated for at least 2W before dissipating 1.0W continuously.']
  },
  commonMisconceptions: [
    {
      misconception: 'The Ampere is defined as one Coulomb per second, so Coulomb is the SI base unit.',
      scientificReality: 'In the International System of Units (SI), the AMPERE is the fundamental base unit of electric current. The Coulomb is a DERIVED unit defined as 1 Ampere-second (1 C = 1 A·s).'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Analog low-pass filter cutoff frequency is calculated as 15.9 kHz but measures 15.9 Hz on oscilloscope',
      probableCause: 'Microfarads (µF, 10⁻⁶) was accidentally typed as Nanofarads (nF, 10⁻⁹) in the formula f_c = 1 / (2πRC)',
      diagnosticCheck: 'Perform dimensional unit check: verify capacitor value stamped on package (100 nF vs 100 µF)',
      remedy: 'Replace 100 µF capacitor with correct 100 nF component to shift cutoff frequency by the intended 1000× factor'
    }
  ],
  hardwareApplication: 'Dimensional verification of analog transfer functions, metrological calibration standards, and cross-discipline transducer design (piezo, thermistors, LVDTs).',
  practiceQuestions: [
    {
      id: 'q-ch2-17',
      question: 'Which of the following correctly expresses the electrical unit of Resistance (1 Ohm) in terms of SI base units (kg, m, s, A)?',
      options: [
        '1 Ω = 1 kg·m²·s⁻³·A⁻²',
        '1 Ω = 1 kg·m·s⁻²·A⁻¹',
        '1 Ω = 1 kg·m²·s⁻²·A⁻²',
        '1 Ω = 1 kg⁻¹·m⁻²·s³·A²'
      ],
      correctOptionIndex: 0,
      explanation: 'Resistance R = V / I. Since 1 V = 1 kg·m²·s⁻³·A⁻¹, dividing by Current (A) yields: 1 Ω = 1 kg·m²·s⁻³·A⁻².',
      hint: 'Divide the SI base expression for Volts by Amperes.',
      punjabiExplanation: 'ਰਜਿਸਟੈਂਸ $R = V / I$ ਹੁੰਦੀ ਹੈ। ਵੋਲਟ ਨੂੰ ਕਰੰਟ ($A$) ਨਾਲ ਵੰਡਣ \'ਤੇ SI ਬੇਸ ਯੂਨਿਟ $1\\,\\Omega = 1\\text{ kg}\\cdot\\text{m}^2\\cdot\\text{s}^{-3}\\cdot\\text{A}^{-2}$ ਬਣਦਾ ਹੈ।'
    }
  ],
  masteryCheck: {
    prompt: 'Derive the SI base unit expression for the Volt (1 V) and the Joule (1 J), and prove dimensionally that multiplying Voltage (V) by Current (A) produces Power in Watts (J/s).',
    rubricCriteria: [
      'Derives Joule: [J] = Force × distance = (kg·m/s²) × m = kg·m²·s⁻².',
      'Derives Volt: [V] = Energy / Charge = (kg·m²·s⁻²) / (A·s) = kg·m²·s⁻³·A⁻¹.',
      'Multiplies [V] × [A] = (kg·m²·s⁻³·A⁻¹) × (A) = kg·m²·s⁻³ = Joules/second = Watts (W).'
    ]
  },
  bookReferences: [
    {
      bookId: 'boylestad',
      bookTitle: 'Introductory Circuit Analysis (13th Edition)',
      author: 'Boylestad',
      chapter: 'Chapter 1: Systems of Units',
      pageNumber: 12,
      sectionTitle: '1.4 SI Derived Units and Definitions'
    }
  ],
  punjabiSummary: 'ਸਾਰੇ ਬਿਜਲਈ ਯੂਨਿਟ 4 ਬੁਨਿਆਦੀ SI ਇਕਾਈਆਂ (kg, m, s, A) ਤੋਂ ਮਿਲ ਕੇ ਬਣੇ ਹਨ। ਵੋਲਟ ($1\\text{ V} = 1\\text{ J/C} = \\text{kg}\\cdot\\text{m}^2\\cdot\\text{s}^{-3}\\cdot\\text{A}^{-1}$) ਐਨਰਜੀ ਪ੍ਰਤੀ ਚਾਰਜ ਹੈ, ਅਤੇ ਓਹਮ ($1\\,\\Omega = 1\\text{ V/A} = \\text{kg}\\cdot\\text{m}^2\\cdot\\text{s}^{-3}\\cdot\\text{A}^{-2}$) ਰਜਿਸਟੈਂਸ ਹੈ। ਪਾਵਰ $P = V \\times I = \\text{Watts (J/s)}$ ਹੁੰਦੀ ਹੈ।'
};
