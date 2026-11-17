import { CurriculumLesson } from '../../types';

export const LESSON_13_ATOMIC_PHYSICS_TO_CIRCUITS: CurriculumLesson = {
  id: 'ch1-atomic-physics-to-circuits',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_1_INTRO',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'FOUNDATION',
  moduleTitle: 'Chapter 1: Nature of Electricity & Atomic Structure',
  title: 'From Atomic Physics to an Electronic Circuit: The Complete Physical Hierarchy',
  shortDescription: 'Synthesize the entire physical continuum of electronics: from subatomic charge, electric fields, and potentials to macroscopic circuit laws and hardware troubleshooting.',
  estimatedMinutes: 30,
  learningObjectives: [
    'Synthesize the 9-stage hierarchical chain linking quantum subatomic physics to macroscopic electronic circuits.',
    'Trace how microscopic electron acceleration (Lorentz force F = qE) and scattering (Drude tau) manifest as macroscopic Ohm’s Law (V = IR).',
    'Explain how electrostatic charge conservation (dq/dt) and field conservative line integrals (curl E = 0) create Kirchhoff’s Current (KCL) and Voltage (KVL) Laws.',
    'Apply first-principles physics to diagnose real-world hardware failures: parasitic capacitance, ground bounce, dielectric breakdown, and ESD.'
  ],
  prerequisites: [
    'ch1-what-is-electricity',
    'ch1-matter-atomic-structure',
    'ch1-electric-charge',
    'ch1-coulombs-law',
    'ch1-electric-field',
    'ch1-electric-potential-energy',
    'ch1-electric-potential-voltage',
    'ch1-conductors',
    'ch1-insulators',
    'ch1-semiconductors-first-principles',
    'ch1-materials-comparison',
    'ch1-valence-electrons-materials'
  ],
  whyItMatters: 'Circuit theory (Ohm’s law, KCL, KVL) is an abstraction. It works remarkably well until you push frequency, power, temperature, or miniaturization. When high-speed digital signals glitch, high-voltage converters spark, or thermal runaway occurs, circuit simulator models fail—only engineers grounded in first-principles physics can diagnose and solve the problem.',
  intuitionAnalogy: 'Think of electronic engineering like a 9-story skyscraper:\n- Foundation (Story 1-3): Subatomic particles, quantized charges (e), and Coulomb forces.\n- Structure (Story 4-6): Electric fields (E), spatial potential gradients (V), and material energy bands (Conductors, Insulators, Semiconductors).\n- Habitable Floors (Story 7-9): Lumped circuit abstraction (Resistors, Capacitors, Transistors, Ohm’s Law, KCL/KVL), microprocessors, and complete electronic products.\nIf you only understand the top floor, you will be completely helpless when an earthquake (parasitic inductance, ESD surge, thermal breakdown) shakes the foundation.',
  microscopicPhysics: 'The complete physical continuum of electronics operates through 9 linked tiers:\n1. The Atom: Positive nucleus surrounded by quantized electron shells.\n2. Charge Separation: External work (chemical/photovoltaic/mechanical) separates positive and negative charges, creating a net localized charge imbalance Q.\n3. Electric Field Generation: The separated charges alter surrounding dielectric space, establishing a vector electric field \\vec{E} obeying Gauss’s Law (\\nabla \\cdot \\vec{E} = \\rho / \\varepsilon).\n4. Electric Potential Difference: The line integral of \\vec{E} creates an electrostatic potential difference (Voltage V = -\\int \\vec{E} \\cdot d\\vec{\\ell}).\n5. Carrier Acceleration: When a conductive channel connects these potentials, the electric field exerts a Lorentz force \\vec{F} = -e\\vec{E} on free valence electrons.\n6. Microscopic Scattering & Drift: Electrons accelerate and collide with lattice phonons (mean free time τ), establishing a steady average drift velocity \\vec{v}_d = -\\frac{e \\tau}{m_e} \\vec{E} and current density \\vec{J} = \\sigma \\vec{E}.\n7. Macroscopic Current: Integrating current density across conductor cross-section A yields scalar current I = \\int \\vec{J} \\cdot d\\vec{A} = n q A v_d.\n8. Lumped Circuit Abstraction: Integrating field gradients across component boundaries yields macroscopic circuit laws: V = I·R (Ohm’s Law), \\sum I = 0 (KCL from charge conservation), and \\sum V = 0 (KVL from conservative field loops).\n9. Active Electronic Systems: By interleaving conductors (Cu traces), dielectrics (SiO₂ gates, FR-4), and semiconductors (Si, GaN), we build diodes, MOSFET switches, operational amplifiers, and gigahertz microprocessors.',
  formalDefinition: 'The Physical Hierarchy of Electronics is the unified framework connecting quantum subatomic electrodynamics, solid-state band theory, and Maxwell’s field equations to the macroscopic Lumped Matter Circuit Abstraction used in circuit engineering.',
  coreTheory: 'Why First-Principles Physics Is Indispensable for Modern Hardware Engineers:\n\n1. The Lumped Circuit Model Boundaries:\n   Lumped circuit theory assumes:\n   - Physical circuit dimensions d are much smaller than signal wavelength λ (d << λ/10).\n   - Magnetic flux leakage outside components is zero (dΦ_B/dt = 0).\n   - Net charge accumulation at any circuit node is zero (dq/dt = 0).\n   When signals reach gigahertz speeds (λ < 10 cm on PCB traces), these assumptions collapse: wires become transmission lines with wave reflections, PCB vias become parasitic inductors, and adjacent traces become capacitively coupled electric field sensors.\n\n2. Physics-Rooted Hardware Failure Modes:\n   - Electrostatic Discharge (ESD): Microscopic charge accumulation (Q) creates massive electric fields (E = V/d > 10 MV/cm) that rupture 2nm gate dielectrics.\n   - Ground Bounce (di/dt): Rapid current switching creates inductive back-EMF (V = L·di/dt), shifting reference ground potential (0V datum) and causing false logic triggers.\n   - Thermal Runaway: Positive thermal carrier feedback in semiconductors causes destructive current concentration (hot-spot channeling).',
  mathematicalModel: [
    {
      id: 'eq-unified-current-field',
      name: 'Unified Current-Field-Drift Master Equation',
      latex: 'I = \\int_{A} \\vec{J} \\cdot d\\vec{A} = n \\cdot q \\cdot A \\cdot v_d = n \\cdot q \\cdot A \\cdot \\left( \\frac{q \\tau}{m_e} E \\right) = \\sigma A \\left( \\frac{V}{L} \\right) = \\frac{V}{R}',
      plain: 'I = integral(J dA) = n * q * A * v_d = sigma * A * (V/L) = V / R',
      variables: [
        { symbol: 'I', meaning: 'Macroscopic Electric Current', unit: 'Amperes (A)' },
        { symbol: '\\vec{J}', meaning: 'Current Density Vector', unit: 'A/m^2' },
        { symbol: 'n', meaning: 'Free Carrier Density', unit: 'm^-3' },
        { symbol: 'v_d', meaning: 'Electron Drift Velocity', unit: 'm/s' },
        { symbol: '\\tau', meaning: 'Mean Free Time Between Collisions', unit: 'Seconds (s)' },
        { symbol: 'E', meaning: 'Internal Electric Field', unit: 'V/m' },
        { symbol: 'V', meaning: 'Macroscopic Potential Difference (Voltage)', unit: 'Volts (V)' },
        { symbol: 'R', meaning: 'Lumped Circuit Resistance', unit: 'Ohms (\\Omega)' }
      ],
      workedSubstitution: 'Directly unifies subatomic electron scattering with macroscopic Ohm’s Law V = I * R in one continuous mathematical identity.',
      result: 'V = I · R'
    }
  ],
  derivationSteps: [
    'Stage 1 (Microscopic): Electron in electric field E experiences force F = q·E, accelerating between collisions: a = q·E / m_e.',
    'Stage 2 (Statistical): In steady state with mean collision time tau, average drift velocity is v_d = a·tau = (q·tau / m_e)·E.',
    'Stage 3 (Continuum): Multiply by charge density (n·q) to get current density: J = n·q·v_d = (n·q²·tau / m_e)·E = sigma·E.',
    'Stage 4 (Macroscopic): For a conductor of length L and cross-section A with voltage V = E·L and current I = J·A: I = sigma·A·(V / L).',
    'Stage 5 (Circuit Law): Defining R = L / (sigma·A) = rho·L/A yields Ohm’s Law: I = V / R or V = I·R.'
  ],
  assumptions: [
    'Quasi-static electromagnetic regime where circuit dimensions are small relative to signal wavelength.',
    'Homogeneous isotropic conductor materials obeying the Drude conduction model.'
  ],
  workedExample: {
    problemStatement: 'A high-speed digital circuit trace on a PCB connects a 1.20 V microcontroller output to a DDR5 memory chip pin. The copper trace has length L = 5.0 cm (0.050 m), cross-sectional area A = 1.40 × 10⁻⁸ m², and copper conductivity σ = 5.80 × 10⁷ S/m. When the output switches HIGH, a current pulse of I = 25.0 mA flows through the trace.\nUsing the complete physical continuum chain, calculate:\n(a) The electric field strength E inside the copper trace during conduction.\n(b) The macroscopic DC voltage drop (IR drop) along the trace.\n(c) The average electron drift velocity v_d (take free electron density n = 8.50 × 10²⁸ m⁻³).\n(d) The time required for an individual electron to drift the 5.0 cm length of the trace vs the time for the electromagnetic signal wave to propagate across the same trace (dielectric velocity v_signal = 1.50 × 10⁸ m/s).',
    givenValues: {
      'Trace Length (L)': '0.050 m (5 cm)',
      'Cross-sectional Area (A)': '1.40 x 10^-8 m²',
      'Conductivity (σ)': '5.80 x 10^7 S/m',
      'Current (I)': '0.025 A (25 mA)',
      'Free Carrier Density (n)': '8.50 x 10^28 m^-3',
      'Signal Wave Velocity (v_signal)': '1.50 x 10^8 m/s (0.5c in FR-4)'
    },
    stepByStepSolution: [
      'Step 1: Calculate current density J = I / A = (0.025 A) / (1.40 x 10^-8 m²) = 1.7857 x 10^6 A/m².',
      'Step 2: Calculate electric field using J = σ·E: E = J / σ = (1.7857 x 10^6 A/m²) / (5.80 x 10^7 S/m) = 0.03079 V/m (30.8 mV/m).',
      'Step 3: Calculate macroscopic voltage drop: V_drop = E * L = (0.03079 V/m) * (0.050 m) = 1.539 x 10^-3 Volts = 1.54 mV.',
      'Step 4: Calculate electron drift velocity: v_d = J / (n * q) = (1.7857 x 10^6) / (8.50 x 10^28 * 1.602 x 10^-19) = (1.7857 x 10^6) / (1.3617 x 10^10) = 1.311 x 10^-4 m/s (0.131 mm/s).',
      'Step 5: Compare transit times:\n- Electron Physical Drift Time: t_electron = L / v_d = (0.050 m) / (1.311 x 10^-4 m/s) = 381.4 seconds (6.35 minutes!).\n- Signal Electromagnetic Propagation Time: t_signal = L / v_signal = (0.050 m) / (1.50 x 10^8 m/s) = 3.33 x 10^-10 seconds = 0.333 nanoseconds (333 picoseconds!).'
    ],
    finalAnswer: 'E = 30.8 mV/m; Voltage Drop = 1.54 mV; Drift Velocity = 0.131 mm/s; Electron Transit = 6.35 min vs Signal Wave Transit = 0.333 ns (1,000,000,000,000x faster!)'
  },
  circuitDiagram: {
    title: 'The 9-Tier Physical Hierarchy of Electronics: Quantum Atom to Macroscopic Circuit',
    circuitId: 'ch1-full-hierarchy',
    type: 'BLOCK',
    asciiDiagram: `  [ TIER 9: EMBEDDED SYSTEM / PROCESSOR ]  <-- Logic Gates, ALU, Software
                    ^
  [ TIER 8: LUMPED CIRCUIT ABSTRACTION ]   <-- Kirchhoff's Laws (KCL, KVL), Ohm's Law (V = IR)
                    ^
  [ TIER 7: MACROSCOPIC CURRENT & VOLTAGE] <-- Current I = dQ/dt, Potential Drop Delta_V = W/q
                    ^
  [ TIER 6: DRUDE SCATTERING & DRIFT ]     <-- Microscopic Drift v_d = mu*E, Collisions tau
                    ^
  [ TIER 5: MATERIALS & ENERGY BANDS ]     <-- Conductors (Cu), Insulators (SiO2), Semiconductors (Si)
                    ^
  [ TIER 4: ELECTRIC POTENTIAL FIELD ]     <-- Potential Gradient E = -grad(V), Conservative Loops
                    ^
  [ TIER 3: ELECTRIC FIELD & FORCE ]       <-- Lorentz Force F = qE, Gauss's Law div(E) = rho/eps
                    ^
  [ TIER 2: ELECTRIC CHARGE QUANTUM ]      <-- Quantized Invariant Charge Q = n*e, Global Conservation
                    ^
  [ TIER 1: ATOMIC STRUCTURE & NUCLEUS ]   <-- Protons (+), Neutrons (0), Orbital Electrons (-e)`,
    diagramExplanation: {
      whatItRepresents: 'The unified multi-tier physical continuum connecting subatomic physics to high-level circuit abstraction.',
      keyParts: ['Subatomic base tiers (1-3)', 'Solid-state material tiers (4-6)', 'Macroscopic circuit tiers (7-9)'],
      signalRelationships: 'Each higher tier is an abstracted mathematical simplification of the physical interactions occurring in the tiers below it.',
      whatToNotice: 'When operating at high speed, high voltage, or extreme temperature, upper-tier circuit abstractions break down and lower-tier physics re-emerges.',
      commonMistake: 'Treating circuit equations as fundamental laws of nature rather than approximate engineering models.'
    }
  },
  visuals: [
    {
      id: "ch1-atomic-physics-to-circuits-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "The top of the hierarchy: a complete motherboard",
      caption: "Everything in this chapter exists to explain boards like this one. Its tidy circuit behaviour — clean voltages, reliable logic — is what atomic physics looks like after several levels of well-behaved approximation.",
      photo: {
        src: "/photos/ch1-l13-motherboard.jpg",
        alt: "The top of the hierarchy: a complete motherboard",
        fileName: "Computer motherboard 6.jpg",
        credit: "Kurt Kaiser",
        license: "CC0",
        licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Computer_motherboard_6.jpg",
      },
    },
    {
      id: "ch1-atomic-physics-to-circuits-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Zooming from system to atom",
      caption: "Each level of electronics is built from the level below: systems from boards, boards from chips, chips from transistors, transistors from crystals, crystals from atoms. When a top-level rule fails — at high speed, voltage or temperature — the answer is always found by zooming down.",
      diagramId: "ch1-d-zoom-chain",
    },
    {
      id: "ch1-atomic-physics-to-circuits-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "One tap of a torch button, traced through the tiers",
      caption: "A single everyday event uses every tier at once: software commands it, circuit laws size the current, the LED’s bandgap sets the colour, fields move the charges, and atoms pay out photons. The tiers are not separate subjects — they are one event described at five depths.",
      diagramId: "ch1-p-tier-flow",
    },
    {
      id: "ch1-atomic-physics-to-circuits-v5",
      kind: "DIAGRAM",
      placement: "MECHANISM",
      title: "The 9-tier hierarchy, atom to system",
      caption: "Every circuit law you will use is a simplification of the tiers beneath it: charge (tier 2) makes fields (3), fields make potentials (4), potentials in materials (5–6) become the currents and voltages of tier 7 — and only then do Kirchhoff's laws (8) and working systems (9) appear.",
      primary: true,
      diagramId: "ch1-d-hierarchy-tiers",
    },
    {
      id: "ch1-atomic-physics-to-circuits-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "The circuit level, up close",
      caption: "Zoom into the board and the abstraction becomes physical: copper tracks are the 'wires' of circuit theory, solder joints the 'nodes'. Kirchhoff's laws work because at this scale the fields are neatly confined to the components — the lumped-circuit bargain from Lesson 1.",
      photo: {
        src: "/photos/ch1-l13-pcb-macro.jpg",
        alt: "The circuit level, up close",
        fileName: "Green circuit board II (2389301870).jpg",
        credit: "Peter Shanks from Hobart, Australia",
        license: "CC BY 2.0",
        licenseUrl: "https://creativecommons.org/licenses/by/2.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Green_circuit_board_II_(2389301870).jpg",
      },
    }
  ],
  practicalInterpretation: [
    'High-Speed Signal Integrity: On a 10 Gbps PCIe bus, a square wave pulse transition takes only 20 picoseconds. At this timescale, current does not flow through the wire loop like a simple resistor; the signal travels as an electromagnetic wave guided by the dielectric between the trace and ground plane, with energy reflections occurring at any impedance mismatch (Z_0 = sqrt(L/C)).',
    'Hardware Debugging Mastery: When an analog amplifier oscillates uncontrollably, junior engineers swap resistors randomly; senior engineers recognize that stray parasitic capacitance (Tier 3 electric fields) between output and input pins is creating unmodeled positive feedback.'
  ],
  measurementProcedure: {
    tool: 'OSCILLOSCOPE',
    steps: [
      'To observe the transition from lumped circuit theory to physical wave propagation, connect a fast pulse generator (1 ns rise time) to an unterminated 1-meter coaxial cable.',
      'Probe the input node using a 1GHz active oscilloscope probe.',
      'Observe the step response: Notice the stepped waveform showing the round-trip signal reflection (t_flight = 2 * L / v_prop ≈ 10 ns) before the voltage settles to steady-state DC lumped value.'
    ],
    expectedReading: 'Clear observation of transmission line wave propagation and reflection, demonstrating the limits of lumped circuit theory.',
    safetyPrecautions: ['Use 50Ω attenuators if input signal exceeds oscilloscope maximum input voltage ratings.']
  },
  commonMisconceptions: [
    {
      misconception: 'Ohm’s Law is an absolute law of physics that applies universally to all electronic components and materials.',
      scientificReality: 'Ohm’s Law is an empirical approximation valid only for linear metallic and carbon conductors at constant temperature under low fields. Diodes, transistors, vacuum tubes, spark gaps, and neon bulbs are completely non-ohmic devices governed directly by semiconductor physics and quantum mechanics.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'A 100MHz SPI communication bus works perfectly on a breadboard prototype with slow rise times, but fails completely on a compact PCB with high-speed CMOS driver',
      probableCause: 'Fast output slew rate (high dV/dt and di/dt) violates lumped circuit assumptions: trace acts as an unterminated transmission line, causing ringing and overshoot that exceeds digital logic high/low thresholds',
      diagnosticCheck: 'Capture SPI clock edge with high-bandwidth oscilloscope probe (> 500 MHz); look for ringing overshoot (> 1.0 V above V_DD)',
      remedy: 'Add a 22Ω to 33Ω source series termination resistor directly adjacent to the microcontroller SPI driver pin to match the PCB trace characteristic impedance Z_0'
    }
  ],
  hardwareApplication: 'High-speed PCB design (DDR5, PCIe, HDMI), signal integrity engineering, EMC/EMI compliance testing, and mixed-signal ASIC design.',
  practiceQuestions: [
    {
      id: 'q-ch1-13',
      question: 'Why does an electrical signal travel across a circuit board at approximately 150,000,000 meters per second (~0.5c), even though the physical electrons carrying current only drift at less than 1 millimeter per second?',
      options: [
        'Electrons bounce off each other with infinite elasticity.',
        'The electrical signal and energy travel as an electromagnetic field wave through the dielectric insulation surrounding the conductors at speed v = c / sqrt(ε_r), while electrons only respond locally to the arriving field.',
        'Electrons teleport via quantum tunneling.',
        'Only the electrons on the outside of the wire move fast.'
      ],
      correctOptionIndex: 1,
      explanation: 'Signal transmission and energy transfer occur via electromagnetic wave propagation in the dielectric medium at velocity v = c / sqrt(ε_r · μ_r) (approx 1.5 x 10⁸ m/s in FR-4). Individual electrons in the metal merely drift slowly in response to the electric field established by the wave.',
      hint: 'Recall that energy is transported by the electromagnetic field in the surrounding dielectric, not by physical electron conveyor belts.',
      punjabiExplanation: 'ਸਿਗਨਲ ਅਤੇ ਊਰਜਾ ਤਾਰ ਦੇ ਆਲੇ-ਦੁਆਲੇ ਦੀ ਡਾਈਇਲੈਕਟ੍ਰਿਕ (FR-4) ਸਪੇਸ ਵਿੱਚ ਇਲੈਕਟ੍ਰੋਮੈਗਨੈਟਿਕ ਵੇਵ (ਤਰੰਗ) ਵਜੋਂ ਲਗਭਗ $150,000\\text{ km/s}$ ਦੀ ਰਫ਼ਤਾਰ ਨਾਲ ਦੌੜਦੀ ਹੈ। ਇਲੈਕਟ੍ਰੌਨ ਖੁਦ ਤਾਰ ਵਿੱਚ ਬਹੁਤ ਹੌਲੀ ($<1\\text{ mm/s}$) ਖਿਸਕਦੇ ਹਨ।'
    }
  ],
  masteryCheck: {
    prompt: 'Trace the complete physical chain of events from the chemical reaction inside a 9V battery to a lit LED, identifying the role of charges, electric field, potential difference, drift velocity, and bandgap recombination.',
    rubricCriteria: [
      'Identifies chemical oxidation-reduction in the battery separating charges and creating an electrostatic potential difference (9V EMF).',
      'Describes surface charge distributions establishing an internal electric field along the connecting copper wires.',
      'Explains electric field accelerating conduction electrons into Drude drift velocity v_d through the wire.',
      'Details electrons reaching the semiconductor LED p-n junction, traversing the depletion field, and recombining with valence holes across the bandgap E_g to emit optical photons of energy E = h·f.'
    ]
  },
  bookReferences: [
    {
      bookId: 'art-of-electronics',
      bookTitle: 'The Art of Electronics (3rd Edition)',
      author: 'Horowitz & Hill',
      chapter: 'Chapter 1: Foundations',
      pageNumber: 1,
      sectionTitle: '1.1 Overview: Physical Principles to Circuit Laws'
    }
  ],
  punjabiSummary: 'ਐਟਮ ਦੇ ਨਿਊਕਲੀਅਸ ਅਤੇ ਵੈਲੈਂਸ ਇਲੈਕਟ੍ਰੌਨਾਂ ਤੋਂ ਲੈ ਕੇ ਕੂਲੰਬ ਫੋਰਸ, ਇਲੈਕਟ੍ਰਿਕ ਫੀਲਡ, ਵੋਲਟੇਜ, ਡਰੂਡ ਡ੍ਰਿਫਟ, ਕੰਡਕਟਰ, ਇੰਸੂਲੇਟਰ ਅਤੇ ਸੈਮੀਕੰਡਕਟਰ ਮਿਲ ਕੇ ਪੂਰੇ ਇਲੈਕਟ੍ਰੋਨਿਕਸ ਸਰਕਟ ਦਾ ਨਿਰਮਾਣ ਕਰਦੇ ਹਨ। ਜਦੋਂ ਹਾਈ ਸਪੀਡ ਜਾਂ ਹਾਈ ਪਾਵਰ ਸਰਕਟਾਂ ਵਿੱਚ ਆਮ ਸਰਕਟ ਥਿਊਰੀ ਫੇਲ੍ਹ ਹੁੰਦੀ ਹੈ, ਤਾਂ ਇਹ ਬੁਨਿਆਦੀ ਭੌਤਿਕ ਵਿਗਿਆਨ ਹੀ ਸਮੱਸਿਆ ਨੂੰ ਹੱਲ ਕਰਨ ਵਿੱਚ ਕੰਮ ਆਉਂਦਾ ਹੈ।'
};
