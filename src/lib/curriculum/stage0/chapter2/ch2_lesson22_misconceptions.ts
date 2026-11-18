import { CurriculumLesson } from '../../types';

export const LESSON_22_MISCONCEPTIONS: CurriculumLesson = {
  id: 'ch2-misconceptions-quantities',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_2_QUANTITIES',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 2: Fundamental Electrical Quantities',
  title: 'Critical Electrical Misconceptions: Dissecting 7 Intuitive Fallacies in Circuit Theory',
  shortDescription: 'Debunk the 7 most dangerous mental traps: "voltage flows", "batteries deliver fixed current", "charge is consumed", "electrons move at light speed", and "ground is an infinite sink".',
  estimatedMinutes: 28,
  learningObjectives: [
    'Debunk Fallacy 1 ("Voltage Flows"): Prove that voltage is an across-variable (potential difference between two points) that exists across components, while current is a through-variable that flows through them.',
    'Debunk Fallacy 2 ("Batteries Provide Fixed Current"): Demonstrate that a voltage source establishes potential, and current draw is dictated entirely by load impedance: I = V / R_load.',
    'Debunk Fallacy 3 ("Electricity / Charge is Consumed by Loads"): Prove charge conservation (KCL): the number of electrons entering a light bulb exactly equals the number leaving it.',
    'Debunk Fallacy 4 ("Electrons Travel at the Speed of Light"): Differentiate microscopic electron drift velocity (~1 mm/s) from electromagnetic signal wave propagation speed (~200,000 km/s).',
    'Debunk Fallacy 5 ("Ground Sinks Electrons to Earth"): Clarify that circuit ground is simply an arbitrary 0V reference node; all current leaving a power supply MUST physically return to its opposite terminal in a closed loop.'
  ],
  prerequisites: ['ch2-electric-current', 'ch2-drift-and-signal-propagation', 'ch2-voltage-energy-per-charge'],
  whyItMatters: 'Flawed mental models lead to fatal debugging errors: junior engineers often measure voltage in series (blowing multimeter fuses) because they believe "voltage flows", or select power supplies based on incorrect load current assumptions. Eliminating these misconceptions is essential for true engineering competence.',
  intuitionAnalogy: 'Think of a bicycle chain: When you pedal, the chain links at the top move toward the rear wheel, and the chain links at the bottom return to the front pedal gear. Do the chain links get "consumed" or eaten by the rear gear? No! Every single link that enters the rear gear exits it. The chain links represent electrons (charge carriers). What is transferred is not metal links, but MECHANICAL ENERGY (tension / force). In an electrical circuit, electrons circulate in a continuous loop; the light bulb consumes electrical potential energy, NOT the physical electrons.',
  microscopicPhysics: 'Microscopic Clarification of the 5 Core Fallacies:\n1. Across vs Through: Electric potential \\Phi(\\vec{r}) is a scalar field defined at points in space. Potential difference V_{AB} = -\\int_A^B \\vec{E}\\cdot d\\vec{l} is a spatial line integral (an "across" quantity). Current I = \\iint \\vec{J} \\cdot d\\vec{A} is a vector flux through a surface (a "through" quantity). Saying "voltage flows through a resistor" is as meaningless as saying "the altitude difference flows through a mountain".\n2. Constant Voltage vs Constant Current: A chemical battery maintains a fixed electrochemical potential difference between its electrodes. The current is determined by the reaction rate demanded by the external circuit: \\vec{J} = \\sigma \\vec{E}.\n3. Charge Continuity (\\nabla \\cdot \\vec{J} + \\partial \\rho / \\partial t = 0): In steady-state DC, \\partial \\rho / \\partial t = 0 everywhere. Therefore, divergence of current is zero (\\nabla \\cdot \\vec{J} = 0). No electrons are created or destroyed in a resistor, LED, or motor.\n4. Drift vs Poynting Vector: Electrons drift at v_d \\approx 0.1 \\text{ mm/s}, but energy travels in the external electromagnetic field (\\vec{S} = \\vec{E} \\times \\vec{H}) at speed v = c / \\sqrt{\\epsilon_r} \\approx 2 \\times 10^8 \\text{ m/s}.\n5. Loop Completeness: Charge cannot accumulate indefinitely on Earth without creating astronomical electrostatic restoring fields (E = Q / 4\\pi\\epsilon_0 r^2). All current must return to its source.',
  formalDefinition: 'The Fundamental Laws of Circuit Invariance: (1) Kirchhoff’s Current Law: \\sum I_{\\text{node}} = 0 (charge is strictly conserved); (2) Kirchhoff’s Voltage Law: \\sum V_{\\text{loop}} = 0 (electrostatic potential is conservative); (3) Load-Determined Current: I_{\\text{load}} = V_{\\text{source}} / Z_{\\text{load}}.',
  coreTheory: 'Dissection of the 7 Foundational Circuit Fallacies:\n\n1. Fallacy: "Voltage flows through a wire."\n   - Truth: Current flows THROUGH a wire; Voltage exists ACROSS two nodes. You measure current in series (inserting meter inline) and voltage in parallel (touching two points).\n\n2. Fallacy: "A 12V 10A power supply will force 10 Amperes into my 0.1A microcontroller and burn it out."\n   - Truth: Power supplies are constant VOLTAGE sources. The supply provides 12V; the microcontroller draws only the current it needs based on its internal impedance: I = 12V / 120 Ω = 0.10 A. The "10A" rating is the MAXIMUM capacity available on demand.\n\n3. Fallacy: "A light bulb uses up electric current."\n   - Truth: If 2.000 A enters the bulb pin, exactly 2.000 A exits the other pin. The bulb consumes electrical ENERGY (Joules = Volts × Coulombs), converting potential into heat and photons, but 100% of the charge carriers return to the source.\n\n4. Fallacy: "When I flip the light switch, electrons rush from the switch to the ceiling bulb at light speed."\n   - Truth: Free electrons already exist throughout the entire wire at ~10²⁸ electrons/m³. Flipping the switch launches an electromagnetic wave through the dielectric insulation at 200,000 km/s that pushes the electrons already inside the bulb instantly. Individual electrons move at just ~0.1 mm/s.\n\n5. Fallacy: "Current takes the path of least resistance (and zero current flows in other paths)."\n   - Truth: Current divides inversely proportional to resistance across ALL available parallel paths: I_1 / I_2 = R_2 / R_1. If a 1 Ω resistor is in parallel with a 1,000 Ω resistor, 99.9% flows through the 1 Ω branch, but 0.1% still flows through the 1,000 Ω branch.\n\n6. Fallacy: "Ground (0V) is an infinite hole that sucks electrons out of circuits."\n   - Truth: Ground is just an agreed-upon reference label (0V). In a battery-powered flashlight or satellite in space, there is no Earth ground at all, yet the circuit functions identically because current loops back to the battery cathode.\n\n7. Fallacy: "High voltage is inherently lethal; low voltage is always 100% safe."\n   - Truth: Current through heart tissue (I > 50 mA) causes ventricular fibrillation, but current requires voltage to overcome skin resistance (R_skin ≈ 1 kΩ to 100 kΩ). Low voltage (5V) cannot drive lethal current through dry skin, but 120V easily can. Conversely, a 10,000V static shock has small total energy (about 5 mJ — ½CV² for a typical body capacitance of ~100 pF at 10 kV) and is harmless.',
  mathematicalModel: [
    {
      id: 'eq-charge-continuity-kcl',
      name: 'Charge Conservation Continuity Law (KCL)',
      latex: 'I_{\\text{in}} - I_{\\text{out}} = \\frac{dq_{\\text{stored}}}{dt} = 0 \\quad (\\text{Steady-State})',
      plain: 'I_in = I_out',
      variables: [
        { symbol: 'I_{\\text{in}}', meaning: 'Current Entering Component', unit: 'Amperes (A)' },
        { symbol: 'I_{\\text{out}}', meaning: 'Current Leaving Component', unit: 'Amperes (A)' }
      ],
      workedSubstitution: 'I_in = 1.450 A => I_out = 1.450 A (Zero charge destroyed)',
      result: 'I_in = I_out'
    },
    {
      id: 'eq-load-drawn-current',
      name: 'Load-Determined Current Equation',
      latex: 'I_{\\text{drawn}} = \\frac{V_{\\text{source}}}{R_{\\text{load}}} \\le I_{\\text{supply, max}}',
      plain: 'I_drawn = V_source / R_load',
      variables: [
        { symbol: 'I_{\\text{drawn}}', meaning: 'Actual Current Drawn by Load', unit: 'Amperes (A)' },
        { symbol: 'V_{\\text{source}}', meaning: 'Power Supply Fixed Output Voltage', unit: 'Volts (V)' },
        { symbol: 'R_{\\text{load}}', meaning: 'Load Resistance', unit: 'Ohms (Ω)' }
      ],
      workedSubstitution: 'V_source = 5.0 V, R_load = 50.0 Ω, Supply Rating = 5.0 V / 10.0 A => I_drawn = 5.0 / 50.0 = 0.10 A (100 mA drawn from 10A supply)',
      result: '0.10 A drawn',
      calculatorFormulaId: 'load_drawn_current'
    }
  ],
  derivationSteps: [
    'Apply Maxwell’s 4th Equation (Ampere-Maxwell Law): ∇ × H = J + ∂D/∂t.',
    'Take divergence of both sides: ∇ · (∇ × H) = ∇ · J + ∂(∇ · D)/∂t.',
    'Since the divergence of any curl is identically zero: 0 = ∇ · J + ∂ρ/∂t (Charge Continuity Equation).',
    'For lumped circuits in steady state, ∂ρ/∂t = 0 inside conductor elements.',
    'Therefore, ∇ · J = 0, which upon volume integration over any two-terminal component proves: I_in = I_out identically.'
  ],
  assumptions: [
    'Lumped element discipline (circuit physical dimensions are much smaller than electromagnetic wavelength: d << λ).',
    'DC steady-state operating conditions.'
  ],
  workedExample: {
    problemStatement: 'A novice hobbyist has a 5.0 V microcontroller that draws 80.0 mA (0.080 A) of current. They find two power adapters in a drawer:\n- Adapter A: 5.0 V DC, 500 mA (0.50 A) max rating.\n- Adapter B: 5.0 V DC, 10.0 A (10,000 mA) max rating.\nThe hobbyist is afraid that connecting Adapter B will "force 10 Amperes of current" into the delicate chip and destroy it.\n(a) Calculate the equivalent load resistance R_load of the microcontroller.\n(b) Calculate the exact current drawn by the microcontroller when connected to Adapter A vs Adapter B.\n(c) Explain why Adapter B is completely safe and actually runs cooler than Adapter A.',
    givenValues: {
      'Operating Voltage': '5.0 V',
      'Microcontroller Current': '80.0 mA (0.080 A)',
      'Adapter A': '5.0 V, 500 mA max',
      'Adapter B': '5.0 V, 10.0 A max'
    },
    stepByStepSolution: [
      'Step 1: Calculate equivalent load resistance of the microcontroller:\n  R_load = V / I = 5.0 V / 0.080 A = 62.5 Ω.',
      'Step 2: Calculate current drawn from Adapter A:\n  I_A = V_supply / R_load = 5.0 V / 62.5 Ω = 0.080 A (80.0 mA). Since 80 mA <= 500 mA max, Adapter A works normally.',
      'Step 3: Calculate current drawn from Adapter B:\n  I_B = V_supply / R_load = 5.0 V / 62.5 Ω = 0.080 A (80.0 mA). Since 80 mA <= 10.0 A max, Adapter B works normally.',
      'Step 4: Analyze safety and thermal performance: The microcontroller draws exactly 80 mA from BOTH adapters because the load determines the current. Adapter B operates at only 0.8% of its rated capacity (80 mA / 10 A), meaning its internal components run at room temperature with zero thermal stress and maximum lifespan.'
    ],
    finalAnswer: 'R_load = 62.5 Ω; Current drawn from Adapter A = 80 mA; Current drawn from Adapter B = 80 mA (Adapter B is 100% safe and superior)'
  },
  circuitDiagram: {
    title: 'The Closed Return Loop: Why Current Entering a Load Exactly Equals Current Exiting',
    circuitId: 'ch2-closed-loop-truth',
    type: 'SCHEMATIC',
    asciiDiagram: `  [ 12.0V BATTERY ]
      (+) Terminal ----------------> I_out = 2.000 A --------------+
       |                                                           |
       |                                                         +---+
       |                                                         | L |  LOAD (Lamp)
       |                                                         | A |  Consumes ENERGY (24 W)
       |                                                         | M |  Consumes 0 ELECTRONS!
       |                                                         | P |
       |                                                         +---+
       |                                                           |
      (-) Terminal <---------------- I_return = 2.000 A -----------+
                      (Every single electron returns to source!)`,
    diagramExplanation: {
      whatItRepresents: 'Closed DC circuit demonstrating that current is identical at every point in a single loop.',
      keyParts: ['12V DC Voltage Source', 'Outbound Current Path (2.000 A)', 'Lamp Load', 'Return Current Path (2.000 A)'],
      signalRelationships: 'I_out = I_return = 2.000 A. The light bulb consumes electrical potential energy (Joules), NOT the charge carriers (Coulombs).',
      whatToNotice: 'If current were consumed, the return wire would have less current than the supply wire, which violates conservation of charge.',
      commonMistake: 'Believing that electricity flows into a load and stops or gets "used up" inside the device.'
    }
  },
  visuals: [
    {
      id: "ch2-misconceptions-quantities-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "What wrong mental models cost",
      caption: "Fire damage traced to an electrical fault. Behind many real failures sits a wrong mental model — current 'used up', voltage 'in' a wire, a bigger fuse 'for safety'. This lesson dissects the fallacies before they cost anything.",
      photo: {
        src: "/photos/ch2-l22-fire-damage.jpg",
        alt: "What wrong mental models cost",
        fileName: "Electrical fire damage.jpg",
        credit: "craignoble666",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Electrical_fire_damage.jpg",
      },
    },
    {
      id: "ch2-misconceptions-quantities-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Myth versus reality, measured",
      caption: "The myth says the lamp consumes current, so the ammeter after it should read less. Reality, measured: 2.0 A in, 2.0 A out — what the lamp consumed was energy. Couriers are never eaten; only their cargo is unloaded.",
      primary: true,
      diagramId: "ch2-d-myth-reality",
    },
    {
      id: "ch2-misconceptions-quantities-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Three ammeters, one verdict",
      caption: "Place ammeters anywhere in a single loop — before the lamp, after the motor, beside the battery — and all three read the same 1.5 A. A series loop has exactly one current; the return path is not optional plumbing, it is half the circuit.",
      diagramId: "ch2-p-return-loop",
    },
    {
      id: "ch2-misconceptions-quantities-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Protection built on correct models",
      caption: "An open breaker panel: every breaker rating assumes the loop model — the same current flows out and back through each circuit, so one device in the loop can guard the whole loop. The engineering works because the misconception is false.",
      photo: {
        src: "/photos/ch2-l22-breaker-panel.jpg",
        alt: "Protection built on correct models",
        fileName: "Eaton circuit breaker panel open.JPG",
        credit: "BrokenSphere",
        license: "CC BY-SA 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Eaton_circuit_breaker_panel_open.JPG",
      },
    },
  ],
  practicalInterpretation: [
    'Multimeter Lead Connection Safety: Because voltage is an ACROSS measurement and current is a THROUGH measurement, DMM voltage mode has high input impedance (10 MΩ), while current mode has near-zero impedance (0.01 Ω shunt). Connecting a DMM in current mode across a 12V car battery shorts the battery directly through the meter, instantly vaporizing the internal 10A ceramic fuse with a loud bang.',
    'Current Sharing in Parallel Resistors: When selecting parallel bypass caps or resistors, current splits across all branches based on G_k / G_total. Even a 10 MΩ leakage path carries small microamperes.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Connect a 12V lamp circuit with a bench power supply.',
      'Place DMM #1 in series with the positive lead (measures I_in = 1.500 A).',
      'Place DMM #2 in series with the return ground lead (measures I_out = 1.500 A).',
      'Observe that I_in = I_out to 4 decimal places, proving charge is not consumed.',
      'Place DMM #3 in DC Volts mode across the lamp terminals (measures V_across = 12.0 V).'
    ],
    expectedReading: 'I_in and I_out are identical; voltage is measured across terminals.',
    safetyPrecautions: ['Never place a multimeter set to Current (A/mA) mode in parallel across a voltage source.']
  },
  commonMisconceptions: [
    {
      misconception: 'Current takes ONLY the path of least resistance.',
      scientificReality: 'Current flows through ALL available parallel paths simultaneously, dividing inversely proportional to each path’s resistance (I_k ∝ 1/R_k). A high-resistance path carries less current, but never zero current.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Bench multimeter current fuse (10A) blows instantly the moment probes touch the test circuit',
      probableCause: 'Technician attempted to measure voltage while probes were still plugged into the low-impedance 10A current jack, creating a direct dead short',
      diagnosticCheck: 'Inspect front panel probe jacks: red lead is plugged into "10A" jack instead of "V/Ω"',
      remedy: 'Replace blown 10A fast-acting ceramic fuse with rated high-rupture capacity (HRC) part, and move red lead to V/Ω jack'
    }
  ],
  hardwareApplication: 'Bench test equipment setup, circuit breaker & power supply sizing, and test-point probe placement.',
  practiceQuestions: [
    {
      id: 'q-ch2-22',
      question: 'A 100 Watt incandescent light bulb is powered by a 120 V AC line, drawing 0.833 A of current. How much electric current flows out of the bulb’s return wire back to the neutral mains line?',
      options: [
        '0.833 A (Identical to current entering)',
        '0.000 A (All current is converted to light and heat)',
        '0.416 A (Half the current is consumed)',
        '100.0 A'
      ],
      correctOptionIndex: 0,
      explanation: 'By Kirchhoff’s Current Law and conservation of charge, current is NEVER consumed by a load. If 0.833 A enters the bulb, exactly 0.833 A exits. The bulb consumes electrical potential energy (100 Joules per second), not electric current.',
      hint: 'Charge is conserved in all electrical components.',
      punjabiExplanation: 'ਕਰੰਟ ਕਦੇ ਵੀ ਖਪਤ ਨਹੀਂ ਹੁੰਦਾ ($I_{\\text{in}} = I_{\\text{out}}$)। ਜੇਕਰ ਬਲਬ ਵਿੱਚ $0.833\\text{ A}$ ਕਰੰਟ ਦਾਖਲ ਹੋਇਆ ਹੈ, ਤਾਂ ਵਾਪਸੀ ਤਾਰ ਵਿੱਚੋਂ ਵੀ ਪੂਰਾ $0.833\\text{ A}$ ਹੀ ਬਾਹਰ ਨਿਕਲੇਗਾ। ਬਲਬ ਸਿਰਫ ਬਿਜਲਈ ਐਨਰਜੀ ਖਪਤ ਕਰਦਾ ਹੈ।'
    }
  ],
  masteryCheck: {
    prompt: 'Explain why "voltage flows through a circuit" is physically incorrect, prove that a 12V 50A power supply will not damage a 12V 0.5A device, and explain where electrical energy is stored and transported during circuit operation.',
    rubricCriteria: [
      'Explains that voltage is a scalar potential difference across two points (an across-variable), while current is the physical flow of charge through a surface (a through-variable).',
      'Demonstrates using Ohm’s Law that load impedance dictates current draw (I = V / R_load), and power supply current rating is a capacity ceiling, not a forced value.',
      'Explains that energy is transported by the electromagnetic Poynting field (S = E × H) in the dielectric space surrounding the wires, entering the load from outside.'
    ]
  },
  bookReferences: [
    {
      bookId: 'boylestad',
      bookTitle: 'Introductory Circuit Analysis (13th Edition)',
      author: 'Boylestad',
      chapter: 'Chapter 2: Current and Voltage',
      pageNumber: 62,
      sectionTitle: '2.11 Common Circuit Fallacies and Clarifications'
    }
  ],
  punjabiSummary: 'ਬਿਜਲੀ ਬਾਰੇ 5 ਵੱਡੇ ਭੁਲੇਖੇ: (1) ਵੋਲਟੇਜ \'ਵਗਦੀ\' ਨਹੀਂ, ਇਹ ਦੋ ਬਿੰਦੂਆਂ ਵਿਚਕਾਰ ਹੁੰਦੀ ਹੈ (ਕਰੰਟ ਵਗਦਾ ਹੈ); (2) ਬੈਟਰੀ ਕਰੰਟ ਨਹੀਂ ਵੰਡਦੀ, ਲੋਡ ਆਪਣੀ ਰਜਿਸਟੈਂਸ ($I = V/R$) ਅਨੁਸਾਰ ਕਰੰਟ ਖਿੱਚਦਾ ਹੈ; (3) ਬਲਬ ਕਰੰਟ ਖਪਤ ਨਹੀਂ ਕਰਦਾ ($I_{\\text{in}} = I_{\\text{out}}$), ਸਿਰਫ ਐਨਰਜੀ ਖਪਤ ਹੁੰਦੀ ਹੈ; (4) ਇਲੈਕਟ੍ਰੌਨ ਰੋਸ਼ਨੀ ਦੀ ਗਤੀ \'ਤੇ ਨਹੀਂ ਦੌੜਦੇ (ਉਹ 1 mm/s \'ਤੇ ਚੱਲਦੇ ਹਨ, ਸਿਗਨਲ ਵੇਵ ਤੇਜ਼ ਹੁੰਦੀ ਹੈ); (5) ਗਰਾਊਂਡ ਇਲੈਕਟ੍ਰੌਨ ਨਿਗਲਣ ਵਾਲਾ ਟੋਆ ਨਹੀਂ ਹੈ, ਸਰਕਟ ਹਮੇਸ਼ਾ ਇੱਕ ਬੰਦ ਲੂਪ ਹੁੰਦਾ ਹੈ।'
};
