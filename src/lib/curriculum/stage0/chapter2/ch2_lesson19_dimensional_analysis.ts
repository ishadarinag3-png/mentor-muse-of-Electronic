import { CurriculumLesson } from '../../types';

export const LESSON_19_DIMENSIONAL_ANALYSIS: CurriculumLesson = {
  id: 'ch2-dimensional-analysis',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_2_QUANTITIES',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 2: Fundamental Electrical Quantities',
  title: 'Dimensional Analysis in Electronics: Formula Verification and Derivation Checking',
  shortDescription: 'Master dimensional analysis using SI base units [M, L, T, I]: rigorously verify electronic formulas (RC time constants, LC resonance, characteristic impedance Z₀ = √(L/C)).',
  estimatedMinutes: 26,
  learningObjectives: [
    'Apply dimensional analysis using the fundamental dimensions: Mass [M] (kg), Length [L] (m), Time [T] (s), and Electric Current [I] (A).',
    'Verify that the product RC dimensionally equals Time: [R·C] = [T] (seconds).',
    'Verify that the ratio L/R dimensionally equals Time: [L/R] = [T] (seconds).',
    'Prove that resonant frequency f₀ = 1 / (2π√(LC)) has dimensions of reciprocal time [T⁻¹] (Hertz).',
    'Prove that characteristic impedance Z₀ = √(L/C) has dimensions of electrical resistance [R] (Ohms).'
  ],
  prerequisites: ['ch2-electrical-units', 'ch2-si-prefixes-engineering-notation'],
  whyItMatters: 'A mathematical derivation in engineering is worthless if it violates dimensional homogeneity. Dimensional analysis is the fastest sanity check to detect algebraic algebraic errors (inverted fractions, missing square roots, or omitted constants) before building real circuits.',
  intuitionAnalogy: 'Think of dimensional analysis like currency validation at a bank. You cannot add 5 US Dollars to 3 Euros and claim you have "8 currency" without converting. In physics, you cannot add Volts to Amperes, and you cannot have a formula for "frequency" that ends up with units of kilograms. If both sides of an equation do not reduce to the exact same combination of [kg, m, s, A], the equation is 100% guaranteed to be mathematically wrong.',
  microscopicPhysics: 'The Principle of Dimensional Homogeneity states that any physically meaningful equation describing physical phenomena must have the same fundamental dimensions on both the left-hand and right-hand sides. Every term in an algebraic summation must carry identical base dimensional powers: [Q] = [M]^a [L]^b [T]^c [I]^d.',
  formalDefinition: 'Dimensional analysis is the mathematical practice of checking relationships between physical quantities by identifying their base dimensions [M, L, T, I] and tracking these dimensions through algebraic calculations and derivations.',
  coreTheory: 'Fundamental Dimensional Table for Electronics:\n- Charge [Q] = [I][T] = A·s\n- Voltage [V] = [M][L]²[T]⁻³[I]⁻¹ = kg·m²·s⁻³·A⁻¹\n- Current [I] = [I] = A\n- Resistance [R] = [M][L]²[T]⁻³[I]⁻² = kg·m²·s⁻³·A⁻²\n- Conductance [G] = [M]⁻¹[L]⁻²[T]³[I]² = kg⁻¹·m⁻²·s³·A²\n- Capacitance [C] = [M]⁻¹[L]⁻²[T]⁴[I]² = kg⁻¹·m⁻²·s⁴·A²\n- Inductance [L] = [M][L]²[T]⁻²[I]⁻² = kg·m²·s⁻²·A⁻²\n- Energy / Work [W] = [M][L]²[T]⁻² = kg·m²·s⁻² (Joules)\n- Power [P] = [M][L]²[T]⁻³ = kg·m²·s⁻³ (Watts)\n- Magnetic Flux [Φ] = [M][L]²[T]⁻²[I]⁻¹ = kg·m²·s⁻²·A⁻¹ (Webers)\n- Magnetic B-Field [B] = [M][T]⁻²[I]⁻¹ = kg·s⁻²·A⁻¹ (Teslas)\n\nKey Electronic Dimensional Proofs:\n1. RC Time Constant: [R] × [C] = ([M][L]²[T]⁻³[I]⁻²) · ([M]⁻¹[L]⁻²[T]⁴[I]²) = [T]¹ = Seconds (s)\n2. L/R Time Constant: [L] / [R] = ([M][L]²[T]⁻²[I]⁻²) / ([M][L]²[T]⁻³[I]⁻²) = [T]¹ = Seconds (s)\n3. LC Resonant Frequency: [1 / √(LC)] = 1 / √([T]²) = [T]⁻¹ = s⁻¹ = Hertz (Hz)\n4. Characteristic Impedance: [√(L/C)] = √(([M][L]²[T]⁻²[I]⁻²) / ([M]⁻¹[L]⁻²[T]⁴[I]²)) = √([M]²[L]⁴[T]⁻⁶[I]⁻⁴) = [M][L]²[T]⁻³[I]⁻² = Ohms (Ω).',
  mathematicalModel: [
    {
      id: 'eq-dim-lc-resonance',
      name: 'Dimensional Proof: LC Resonant Angular Frequency',
      latex: '[\\omega_0] = \\left[ \\frac{1}{\\sqrt{L \\cdot C}} \\right] = \\text{s}^{-1} = \\text{rad/s}',
      plain: '[omega_0] = [1 / sqrt(L * C)] = s^-1',
      variables: [
        { symbol: '[L]', meaning: 'Inductance Base Units', unit: 'kg·m²·s⁻²·A⁻²' },
        { symbol: '[C]', meaning: 'Capacitance Base Units', unit: 'kg⁻¹·m⁻²·s⁴·A²' }
      ],
      workedSubstitution: '[L·C] = (kg·m²·s⁻²·A⁻²) · (kg⁻¹·m⁻²·s⁴·A²) = s² => sqrt(L·C) = s => 1/sqrt(LC) = s⁻¹ (rad/s)',
      result: 's⁻¹ (Hertz / rad/s)'
    },
    {
      id: 'eq-dim-characteristic-impedance',
      name: 'Dimensional Proof: Characteristic Impedance Z₀',
      latex: '[Z_0] = \\left[ \\sqrt{\\frac{L}{C}} \\right] = \\text{kg}\\cdot\\text{m}^2\\cdot\\text{s}^{-3}\\cdot\\text{A}^{-2} = \\Omega',
      plain: '[Z_0] = [sqrt(L / C)] = Ohm',
      variables: [
        { symbol: '[Z_0]', meaning: 'Characteristic Impedance', unit: 'Ohms (Ω)' }
      ],
      workedSubstitution: '[L/C] = (kg·m²·s⁻²·A⁻²) / (kg⁻¹·m⁻²·s⁴·A²) = kg²·m⁴·s⁻⁶·A⁻⁴ => sqrt(L/C) = kg·m²·s⁻³·A⁻² = Ω',
      result: 'Ohms (Ω)'
    }
  ],
  derivationSteps: [
    'Write down the target equation to verify: e.g. Z_0 = √(L/C).',
    'Substitute the SI base unit expression for Inductance L: [L] = kg·m²·s⁻²·A⁻².',
    'Substitute the SI base unit expression for Capacitance C: [C] = kg⁻¹·m⁻²·s⁴·A².',
    'Perform quotient inside the square root: [L]/[C] = kg^(1 - (-1)) · m^(2 - (-2)) · s^(-2 - 4) · A^(-2 - 2) = kg² · m⁴ · s⁻⁶ · A⁻⁴.',
    'Take the square root by halving all exponents: √([L]/[C]) = kg¹ · m² · s⁻³ · A⁻².',
    'Compare with the SI base unit definition of the Ohm (1 Ω = 1 V/A = kg·m²·s⁻³·A⁻²). The units match identically, proving Z_0 is purely an electrical resistance/impedance.'
  ],
  assumptions: [
    'Standard linear electromagnetic medium.',
    'Dimensionless coefficients (2, π, √2) carry no units [1].'
  ],
  workedExample: {
    problemStatement: 'A student attempting to derive the energy stored in an inductor mistakenly writes the formula as: W = \\frac{1}{2} L^2 \\cdot I. Use dimensional analysis in SI base units to prove that this formula is incorrect, and determine the correct power of L and I required to produce energy in Joules.',
    givenValues: {
      'Student Formula': 'W = 1/2 * L^2 * I',
      'Inductance Dimension [L]': 'kg·m²·s⁻²·A⁻²',
      'Current Dimension [I]': 'A',
      'Target Energy Dimension [W]': 'kg·m²·s⁻² (Joules)'
    },
    stepByStepSolution: [
      'Step 1: Determine target dimensions for Energy (Joule): [Work] = Force × Distance = kg·m²·s⁻².',
      'Step 2: Evaluate the dimensions of the student’s proposed formula [1/2 · L² · I]:\n  [L² · I] = (kg·m²·s⁻²·A⁻²)² · (A) = (kg² · m⁴ · s⁻⁴ · A⁻⁴) · A = kg² · m⁴ · s⁻⁴ · A⁻³.',
      'Step 3: Compare with target energy dimensions:\n  Target:  kg¹ · m² · s⁻² · A⁰\n  Student: kg² · m⁴ · s⁻⁴ · A⁻³\n  Conclusion: The formula is completely wrong (has excess mass, length, time, and negative current dimensions).',
      'Step 4: Test standard formula W = 1/2 · L · I²:\n  [L · I²] = (kg·m²·s⁻²·A⁻²) · (A²) = kg·m²·s⁻² · A⁰ = kg·m²·s⁻² = Joules (J).\n  Conclusion: The correct physical formula is W = 1/2 · L · I².'
    ],
    finalAnswer: 'Student formula gives [kg²·m⁴·s⁻⁴·A⁻³] (INCORRECT); Correct formula W = 1/2·L·I² gives [kg·m²·s⁻²] = Joules (VALID)'
  },
  circuitDiagram: {
    title: 'Dimensional Cancellation in Electronic Time Constants (RC and L/R)',
    circuitId: 'ch2-dimensional-cancellation',
    type: 'BLOCK',
    asciiDiagram: `  ====================== RC TIME CONSTANT DIMENSIONAL PROOF ======================
  
   [ RESISTANCE R ]            [ CAPACITANCE C ]               [ TIME CONSTANT τ ]
   (Volts / Amps)       x       (Coulombs / Volts)      =          (Seconds)
         |                              |                               |
         v                              v                               v
   [kg·m²·s⁻³·A⁻²]      x       [kg⁻¹·m⁻²·s⁴·A²]        =             [s¹]
   
   kg¹  x  kg⁻¹  ===>  kg⁰  (Cancels)
   m²   x  m⁻²   ===>  m⁰   (Cancels)
   s⁻³  x  s⁴    ===>  s¹   (SECONDS!)
   A⁻²  x  A²    ===>  A⁰   (Cancels)`,
    diagramExplanation: {
      whatItRepresents: 'Step-by-step exponent cancellation matrix proving that multiplying Ohms by Farads yields pure Seconds.',
      keyParts: ['Base dimensions of Resistance', 'Base dimensions of Capacitance', 'Multiplication Exponent Summation', 'Net Result: Seconds'],
      signalRelationships: 'Every mechanical and electrical unit perfectly balances, leaving only time [s].',
      whatToNotice: 'Mass, length, and current exponents sum to exactly zero (1 - 1 = 0, 2 - 2 = 0, -2 + 2 = 0).',
      commonMistake: 'Forgetting that dimensionless numbers like 2, π, e, and angles (radians) have unit dimension [1].'
    }
  },
  visuals: [
    {
      id: "ch2-dimensional-analysis-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "The engineer who checked the units",
      caption: "Electrical engineer Kitty Joyner at work for NACA in the 1940s, in an era when every calculation was checked by hand. Dimensional analysis was the hand-checker's sharpest tool — it still catches errors that computers happily compute.",
      photo: {
        src: "/photos/ch2-l19-engineer.jpg",
        alt: "The engineer who checked the units",
        fileName: "Kitty Joyner - Electrical Engineer - GPN-2000-001933.jpg",
        credit: "NACA",
        license: "Public domain",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Kitty_Joyner_-_Electrical_Engineer_-_GPN-2000-001933.jpg",
      },
    },
    {
      id: "ch2-dimensional-analysis-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Units cancel like algebra",
      caption: "Test Ohm's law with units alone: amperes times ohms, where ohms are volts per ampere, and the amperes cancel leaving volts. The equation survives because its units balance — treat units as algebra and they audit every formula.",
      primary: true,
      diagramId: "ch2-d-unit-cancellation",
    },
    {
      id: "ch2-dimensional-analysis-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Executing wrong formulas on sight",
      caption: "Run two candidate power formulas through the audit: V/R yields amperes — executed on the spot. V²/R yields volt-amperes, which are watts — allowed to live. Dimensional analysis cannot prove a formula right, but it disposes of wrong ones instantly.",
      diagramId: "ch2-p-error-hunt",
    },
    {
      id: "ch2-dimensional-analysis-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Instruments enforce the audit",
      caption: "A modern oscilloscope, multimeter and supply in laboratory use: every reading arrives wearing its unit, and mixing them — millivolts for volts, peak for RMS — is the laboratory version of the errors this lesson hunts.",
      photo: {
        src: "/photos/ch2-l19-lab-instruments.jpg",
        alt: "Instruments enforce the audit",
        fileName: "Keysight InfiniiVision DSOX 4024A and digital multimeter and power supply in laboratory use.jpg",
        credit: "Radarvector",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Keysight_InfiniiVision_DSOX_4024A_and_digital_multimeter_and_power_supply_in_laboratory_use.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'Validating Analog Filter Poles: In active op-amp filter design, poles are defined by expressions like s = -1/(R1·C1 + R2·C2). Dimensional verification ensures every term in the denominator has units of seconds [s], meaning 1/s is in radians/second.',
    'RF Transmission Line Impedance: Coaxial cable characteristic impedance is given by Z_0 = √(L\'/C\'), where L\' is inductance per meter (H/m) and C\' is capacitance per meter (F/m). Because the "per meter" lengths cancel in the ratio (H/m) / (F/m) = H/F, the resulting characteristic impedance Z_0 is purely in Ohms (50 Ω).'
  ],
  measurementProcedure: {
    tool: 'OSCILLOSCOPE',
    steps: [
      'Build an RC circuit with R = 10.0 kΩ and C = 100 nF (theoretical τ = R·C = 1.00 ms).',
      'Apply a 100 Hz 0-to-5V square wave from a function generator.',
      'Connect oscilloscope Channel 1 to capacitor voltage.',
      'Measure the time taken for capacitor to charge from 0V to 63.2% of 5V (3.16 V).',
      'Confirm measured time on oscilloscope cursor reads exactly 1.00 ms, experimentally verifying that [R] · [C] = [Time].'
    ],
    expectedReading: 'Time measurement cursor reads 1.00 ms ± 5%.',
    safetyPrecautions: ['Ensure function generator output voltage does not exceed capacitor dielectric breakdown voltage.']
  },
  commonMisconceptions: [
    {
      misconception: 'If the units on both sides of an equation match, the formula is guaranteed to be 100% physically correct.',
      scientificReality: 'Dimensional homogeneity is a NECESSARY condition, but not a SUFFICIENT condition. A dimensionally correct formula may still be missing dimensionless numerical constants (such as a factor of 1/2, 2π, or √2).'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Derived LC oscillator frequency equation gives answers that are off by a factor of 39.48 in numerical calculation',
      probableCause: 'Forgot the (2π) factor: angular frequency ω = 1/√(LC) has units of rad/s, whereas cyclic frequency f = 1/(2π√(LC)) has units of Hz (cycles/s)',
      diagnosticCheck: 'Check if target quantity is angular frequency ω (rad/s) or cyclic frequency f (Hz)',
      remedy: 'Divide angular frequency ω by 2π to obtain cyclic frequency f in Hertz'
    }
  ],
  hardwareApplication: 'Verification of symbolic transfer functions, automated equation checking in CAD/SPICE software, and sensor transduction modeling.',
  practiceQuestions: [
    {
      id: 'q-ch2-19',
      question: 'What are the SI base units of Inductance (1 Henry), defined by the back-EMF equation V = L · (di/dt)?',
      options: [
        '1 H = 1 kg·m²·s⁻²·A⁻²',
        '1 H = 1 kg·m·s⁻³·A⁻¹',
        '1 H = 1 kg⁻¹·m⁻²·s²·A²',
        '1 H = 1 kg·m²·s⁻¹·A⁻²'
      ],
      correctOptionIndex: 0,
      explanation: 'From V = L · (di/dt), Inductance L = V · dt / di. Base units: [L] = [V] · [s] / [A] = (kg·m²·s⁻³·A⁻¹) · (s) / A = kg·m²·s⁻²·A⁻².',
      hint: 'Multiply the base units of Volts by seconds and divide by Amperes.',
      punjabiExplanation: 'ਇੰਡਕਟੈਂਸ $L = V \\cdot dt / di$ ਹੁੰਦੀ ਹੈ। ਇਸ ਲਈ ਬੇਸ ਯੂਨਿਟ $[L] = [V] \\cdot [s] / [A] = 1\\text{ kg}\\cdot\\text{m}^2\\cdot\\text{s}^{-2}\\cdot\\text{A}^{-2}$ ਬਣਦਾ ਹੈ।'
    }
  ],
  masteryCheck: {
    prompt: 'Use dimensional analysis in SI base units to prove that the RL time constant ratio τ = L / R has dimensions of pure Time (Seconds, s).',
    rubricCriteria: [
      'States [L] = kg·m²·s⁻²·A⁻² and [R] = kg·m²·s⁻³·A⁻².',
      'Computes quotient [L]/[R] = (kg·m²·s⁻²·A⁻²) / (kg·m²·s⁻³·A⁻²).',
      'Demonstrates cancellation: kg^(1-1) · m^(2-2) · s^(-2 - (-3)) · A^(-2 - (-2)) = s¹ = Seconds (s).'
    ]
  },
  bookReferences: [
    {
      bookId: 'boylestad',
      bookTitle: 'Introductory Circuit Analysis (13th Edition)',
      author: 'Boylestad',
      chapter: 'Chapter 1: Systems of Units',
      pageNumber: 18,
      sectionTitle: '1.6 Dimensional Analysis and Conversion'
    }
  ],
  punjabiSummary: 'ਡਾਇਮੈਨਸ਼ਨਲ ਐਨਾਲਿਸਿਸ (Dimensional Analysis) ਰਾਹੀਂ ਫਾਰਮੂਲਿਆਂ ਦੀ ਸੱਚਾਈ ਪਰਖੀ ਜਾਂਦੀ ਹੈ। ਦੋਵੇਂ ਪਾਸੇ SI ਬੇਸ ਯੂਨਿਟ (kg, m, s, A) ਬਰਾਬਰ ਹੋਣੇ ਚਾਹੀਦੇ ਹਨ। ਉਦਾਹਰਨ ਵਜੋਂ, $RC$ ਅਤੇ $L/R$ ਦੋਵਾਂ ਦਾ ਗੁਣਨਫਲ/ਅਨੁਪਾਤ ਪੂਰੀ ਤਰ੍ਹਾਂ ਸੈਕਿੰਡ ($s$) ਬਣਦਾ ਹੈ, ਜੋ ਸਮੇਂ ਦਾ ਸੂਚਕ ਹੈ।'
};
