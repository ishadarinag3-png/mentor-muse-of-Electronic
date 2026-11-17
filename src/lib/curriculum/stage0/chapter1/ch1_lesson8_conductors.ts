import { CurriculumLesson } from '../../types';

export const LESSON_8_CONDUCTORS: CurriculumLesson = {
  id: 'ch1-conductors',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_1_INTRO',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'FOUNDATION',
  moduleTitle: 'Chapter 1: Nature of Electricity & Atomic Structure',
  title: 'Conductors: Electron Gas, Drude Scattering Model, and Practical Copper Engineering',
  shortDescription: 'Master the physics of metallic conduction: delocalized electron sea, Drude collision model, microscopic drift velocity vs thermal speed, resistivity, and PCB trace sizing.',
  estimatedMinutes: 30,
  learningObjectives: [
    'Describe the metallic crystal lattice and the delocalized conduction electron gas model.',
    'Differentiate between rapid random thermal velocity (~10⁵ m/s) and tiny macroscopic drift velocity (~10⁻⁴ m/s).',
    'Derive the physical foundation of Ohm’s Law and conductivity using the Drude model (σ = n·e²·τ / m_e).',
    'Apply conductor engineering principles to copper and aluminum: calculate resistance R = ρ·L/A, temperature coefficient α, and PCB trace current limits (IPC-2152).'
  ],
  prerequisites: ['ch1-matter-atomic-structure', 'ch1-electric-potential-voltage'],
  whyItMatters: 'Conductors are the circulatory system of all electronics: every PCB copper trace, wire harness, connector pin, and IC bond wire is a real physical conductor with parasitic resistance, thermal dissipation limits, and skin effect at high frequencies. Sizing conductors incorrectly leads to trace burnout, thermal runaway, and excessive IR drop.',
  intuitionAnalogy: 'Think of a conductor like a crowded subway station hall filled with thousands of frantic commuters bumping into pillars in every random direction at 100 mph (random thermal velocity). If a gentle breeze or slight slope (electric field) is introduced, the entire crowd gradually drifts forward at a sluggish 1 inch per minute (drift velocity), even though individual movements remain violent and chaotic.',
  microscopicPhysics: 'In a metallic solid (such as copper or aluminum), valence electrons have overlapping wavefunctions and detach from individual parent atoms, forming a dense sea of delocalized conduction electrons (free carrier density n ≈ 8.5 × 10²⁸ m⁻³ for Cu) moving through a periodic lattice of positive ionic cores. At room temperature (300K), electrons undergo rapid random thermal motion with Fermi/thermal velocity v_th ≈ 10⁵ to 10⁶ m/s. When an external electric field \\vec{E} is established inside the wire by a voltage source, it exerts a steady electrostatic force \\vec{F} = -e\\vec{E}, accelerating electrons between collisions. Collisions with vibrating lattice ions (phonons) and impurities scatter the electrons, destroying their directed momentum with an average mean free time between collisions τ ≈ 10⁻¹⁴ seconds. The resulting steady-state average drift velocity is \\vec{v}_d = -\\frac{e \\tau}{m_e} \\vec{E} = -\\mu_e \\vec{E}, which is typically less than 0.1 mm/s under standard circuit operating currents.',
  formalDefinition: 'An electrical conductor is a material possessing a high concentration of mobile charge carriers (typically free electrons with carrier density n > 10²⁸ m⁻³) that move readily through the atomic lattice under the influence of an applied electric field, resulting in a high electrical conductivity σ > 10⁶ S/m.',
  coreTheory: 'Key Conductor Equations & Engineering Relationships:\n1. Drude Electrical Conductivity:\n   \\sigma = \\frac{n e^2 \\tau}{m_e} \\quad [\\text{Siemens per meter (S/m)}]\n2. Microscopic Current Density (Ohm’s Law in Point Form):\n   \\vec{J} = n q \\vec{v}_d = \\sigma \\vec{E} \\quad [\\text{Amperes per square meter (A/m}^2)]\n3. Macroscopic Resistance:\n   R = \\rho \\frac{L}{A} = \\frac{1}{\\sigma} \\frac{L}{A} \\quad [\\Omega]\n   where L is conductor length and A is cross-sectional area.\n4. Temperature Dependence of Resistance:\n   R(T) = R_0 [1 + \\alpha_0 (T - T_0)]\n   Metals have a positive temperature coefficient (+PTC, α_Cu ≈ +0.00393 / °C) because elevated temperature increases lattice ion thermal vibrations, reducing collision time τ and increasing resistivity ρ.\n5. Practical Conductor Comparison:\n   - Annealed Copper: ρ = 1.68 × 10⁻⁸ Ω·m (Industry standard benchmark, 100% IACS).\n   - Pure Aluminum: ρ = 2.65 × 10⁻⁸ Ω·m (Used for lightweight high-voltage grid transmission).\n   - Gold: ρ = 2.44 × 10⁻⁸ Ω·m (Exceptional corrosion/oxidation resistance for connector plating).\n   - Silver: ρ = 1.59 × 10⁻⁸ Ω·m (Lowest resistivity of any metal, expensive).',
  mathematicalModel: [
    {
      id: 'eq-resistance-geometry',
      name: 'Macroscopic Resistance from Geometry and Resistivity',
      latex: 'R = \\rho \\frac{L}{A} = \\frac{L}{\\sigma A}',
      plain: 'R = rho * L / A',
      variables: [
        { symbol: 'R', meaning: 'Electrical Resistance', unit: 'Ohms (\\Omega)' },
        { symbol: '\\rho', meaning: 'Material Resistivity', unit: 'Ohm-meters (\\Omega\\cdot m)' },
        { symbol: 'L', meaning: 'Conductor Length', unit: 'Meters (m)' },
        { symbol: 'A', meaning: 'Conductor Cross-Sectional Area', unit: 'Square meters (m^2)' },
        { symbol: '\\sigma', meaning: 'Material Conductivity (1/\\rho)', unit: 'Siemens/meter (S/m)' }
      ],
      workedSubstitution: 'rho = 1.68e-8 Ohm·m (Copper), L = 10.0 m, A = 1.5 mm^2 (1.5e-6 m^2) => R = (1.68e-8 * 10.0) / 1.5e-6 = 0.112 Ohms',
      result: '0.112 \\Omega',
      calculatorFormulaId: 'wire_resistance_rho'
    },
    {
      id: 'eq-drift-velocity',
      name: 'Electron Drift Velocity from Current and Area',
      latex: 'v_d = \\frac{I}{n \\cdot q \\cdot A}',
      plain: 'v_d = I / (n * q * A)',
      variables: [
        { symbol: 'v_d', meaning: 'Macroscopic Drift Velocity', unit: 'Meters per second (m/s)' },
        { symbol: 'I', meaning: 'Electric Current', unit: 'Amperes (A)' },
        { symbol: 'n', meaning: 'Free Carrier Density (~8.5 x 10^28 for Cu)', unit: 'Electrons/m^3' },
        { symbol: 'q', meaning: 'Electron Charge (1.602 x 10^-19)', unit: 'Coulombs (C)' },
        { symbol: 'A', meaning: 'Wire Cross-Sectional Area', unit: 'Square meters (m^2)' }
      ],
      workedSubstitution: 'I = 5.0 A, n = 8.5e28 m^-3, q = 1.602e-19 C, A = 1.0 mm^2 (1.0e-6 m^2) => v_d = 5.0 / (8.5e28 * 1.602e-19 * 1e-6) = 3.67 x 10^-4 m/s (0.367 mm/s)',
      result: '0.367 mm/s'
    }
  ],
  derivationSteps: [
    'In a wire of cross-section A, in time dt, electrons drift a distance dx = v_d · dt.',
    'The volume of charge swept through in dt is dV = A · dx = A · v_d · dt.',
    'Total free charge inside this volume is dQ = (n · q) · dV = n · q · A · v_d · dt.',
    'Current is rate of charge flow: I = dQ / dt = n · q · A · v_d.',
    'Substitute drift velocity v_d = (e · tau / m_e) · E and current density J = I/A = n · e² · tau / m_e · E.',
    'Define conductivity sigma = n · e² · tau / m_e, yielding J = sigma · E (Microscopic Ohm’s Law).',
    'Integrate over length L and area A with V = E·L and I = J·A: V = (L / (sigma · A)) · I = R · I.'
  ],
  assumptions: [
    'Isotropic metallic conductor with independent electron approximation (Drude model).',
    'DC or low-frequency steady current (uniform current density across wire cross-section; negligible skin effect).'
  ],
  workedExample: {
    problemStatement: 'A printed circuit board (PCB) carries a standard 1-oz copper trace (thickness t = 35.0 μm = 3.50 × 10⁻⁵ m) with a width of w = 0.50 mm (5.0 × 10⁻⁴ m) and a length of L = 15.0 cm (0.150 m). At 20 °C, copper resistivity is ρ = 1.68 × 10⁻⁸ Ω·m.\n(a) Calculate the DC resistance of the trace at 20 °C.\n(b) If high continuous current causes the trace temperature to rise to 70 °C (temperature coefficient α = +0.00393 / °C), calculate the elevated resistance.\n(c) Calculate the voltage drop (IR drop) across this trace when carrying a current of 1.80 A at 70 °C.',
    givenValues: {
      'Trace Length (L)': '0.150 m (15 cm)',
      'Trace Width (w)': '5.0 x 10^-4 m (0.50 mm)',
      'Trace Thickness (t)': '3.50 x 10^-5 m (35 μm, 1-oz Cu)',
      'Copper Resistivity (ρ_20)': '1.68 x 10^-8 Ω·m',
      'Temp Coefficient (α)': '+0.00393 / °C',
      'Operating Temp (T)': '70 °C'
    },
    stepByStepSolution: [
      'Step 1: Calculate cross-sectional area A: A = w * t = (5.0 x 10^-4 m) * (3.50 x 10^-5 m) = 1.75 x 10^-8 m².',
      'Step 2: Calculate resistance at 20 °C: R_20 = ρ * (L / A) = (1.68 x 10^-8 Ω·m * 0.150 m) / (1.75 x 10^-8 m²) = 0.1440 Ohms (144.0 mΩ).',
      'Step 3: Calculate resistance at elevated temperature 70 °C: ΔT = 70 - 20 = 50 °C. R_70 = R_20 * [1 + α * ΔT] = 0.1440 * [1 + (0.00393 * 50)] = 0.1440 * [1 + 0.1965] = 0.1440 * 1.1965 = 0.1723 Ohms (172.3 mΩ).',
      'Step 4: Calculate IR voltage drop at 1.80 A: V_drop = I * R_70 = (1.80 A) * (0.1723 Ω) = 0.3101 Volts (310.1 mV).'
    ],
    finalAnswer: 'R_20 = 144.0 mΩ; R_70 = 172.3 mΩ (+19.6% increase); IR Drop = 310.1 mV'
  },
  circuitDiagram: {
    title: 'Drude Model: Lattice Scattering vs Directed Electron Drift',
    circuitId: 'ch1-drude-model',
    type: 'BLOCK',
    asciiDiagram: `  NO ELECTRIC FIELD (Random Thermal Motion, Net Current = 0):
  (+) ====== (e-) ====== (+) ====== (e-) ====== (+)   [ Lattice Ions (+) vibrate in place ]
       \\    /   \\    /        \\    /                  [ Thermal velocity v_th ~ 10^5 m/s   ]
        \\  /     \\  /          \\  /                   [ Zero net macroscopic displacement ]
  (+) == v ======= v === (+) == v ============= (+)
  
  APPLIED ELECTRIC FIELD E ------> (Directed Drift v_d ~ 10^-4 m/s):
  Applied Field Vector E ----------------------------------------------------->
  Electrostatic Force F = -e*E <----------------------------------------------
  
  (+) ===\\=======/====== (+) ===\\=======/====== (+)   [ Collisions with lattice ions ]
          \\     /                \\     /              [ dissipate energy as Joule    ]
  <--(e-)--o---o---<--(e-)--------o---o---<--(e-)     [ heat: P = I^2 * R            ]
  Net electron drift to the LEFT; Conventional current I flows to the RIGHT --->`,
    diagramExplanation: {
      whatItRepresents: 'Microscopic visualization of lattice ion collisions, thermal scattering, and net electron drift velocity opposite to electric field direction.',
      keyParts: ['Positive copper lattice cores (+)', 'Scattering collision vertices', 'Applied E-field vector', 'Drift velocity vector v_d'],
      signalRelationships: 'Higher temperature increases ion vibration amplitude, causing more frequent collisions (smaller tau) and higher resistance.',
      whatToNotice: 'Electrons drift in the direction opposite to E because of their negative charge, but conventional circuit current is defined in the direction of E.',
      commonMistake: 'Thinking that electrical signals travel at the electron drift velocity (signals travel at ~0.7c via the surrounding electromagnetic field).'
    }
  },
  visuals: [
    {
      id: "ch1-conductors-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "The conductor itself: a copper cable, cut open",
      caption: "Slice a power cable and you see the whole design: bright copper strands in the middle to carry current, wrapped in insulation to keep it in. Almost every conductor you will ever use is copper — cheap, flexible, and second only to silver in conductivity.",
      photo: {
        src: "/photos/ch1-l08-copper-cable.jpg",
        alt: "The conductor itself: a copper cable, cut open",
        fileName: "Electric guide 3×2.5 mm.jpg",
        credit: "Petar Milošević",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Electric_guide_3%C3%972.5_mm.jpg",
      },
    },
    {
      id: "ch1-conductors-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Inside copper: the Drude picture",
      caption: "Copper ions sit in a fixed lattice while free electrons wander through it. Their collisions with the ions are not a detail — they ARE electrical resistance, and the energy lost in each collision appears as heat (Joule heating, P = I²R).",
      primary: true,
      diagramId: "ch1-d-drude-lattice",
    },
    {
      id: "ch1-conductors-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "From random walk to drift",
      caption: "With no field, an electron's frantic thermal zigzag ends where it began. Apply a field and the same zigzag leans: a slow net drift (∼0.1 mm/s) rides on top of the randomness — and that small lean, shared by countless electrons, is the current.",
      diagramId: "ch1-p-drift-collisions",
    },
    {
      id: "ch1-conductors-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Conductors at national scale",
      caption: "Overhead lines are aluminium-based conductors strung for kilometres — the Drude picture stretched across a landscape. Their resistance is why grids transmit at hundreds of thousands of volts: higher voltage means less current for the same power, and less I²R wasted as heat.",
      photo: {
        src: "/photos/ch1-l08-transmission-towers.jpg",
        alt: "Conductors at national scale",
        fileName: "Transmission towers at sunset in East Texas.jpg",
        credit: "Matthew T Rader",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Transmission_towers_at_sunset_in_East_Texas.jpg",
      },
    }
  ],
  practicalInterpretation: [
    'PCB Power Rail Sizing: In high-current DC-DC buck converters supplying 30A to an FPGA core at 0.9V, even a tiny 10 mΩ trace resistance drops 300 mV (33% of supply voltage!) and burns 9 Watts of heat, necessitating thick 2-oz or 3-oz copper planes and multiple parallel vias.',
    'Contact Resistance & Gold Plating: Unplated copper oxidizes into semiconducting Cu₂O. Gold plating (ENIG) provides inert zero-oxidation contact interfaces for mating edge connectors and test points.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'To measure sub-ohm conductor resistance accurately, use a 4-Wire Kelvin Resistance measurement mode on a bench DMM.',
      'Two source leads force a known constant current I_test through the outer ends of the conductor.',
      'Two separate high-impedance sense leads measure the exact voltage drop V_sense across the inner test span, eliminating test lead and probe contact resistance errors.'
    ],
    expectedReading: 'Accurate milliohm reading: R_true = V_sense / I_test.',
    safetyPrecautions: ['Ensure test current does not heat the thin conductor during measurement, altering its temperature-dependent resistance.']
  },
  commonMisconceptions: [
    {
      misconception: 'Thicker wires are used for high-voltage circuits and thinner wires are used for low-voltage circuits.',
      scientificReality: 'Wire thickness (cross-sectional area A) is dictated strictly by electric CURRENT (Amperes) to limit I²R heating and IR drop. Insulation thickness is dictated by VOLTAGE (to prevent dielectric breakdown).'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Terminal block connector melts or catches fire under high load current while circuit breaker does not trip',
      probableCause: 'Loose screw connection creates high contact resistance (e.g. R_contact = 0.5 Ω); at 15 A, contact power dissipation reaches P = I²R = 225 * 0.5 = 112.5 Watts of localized thermal heat',
      diagnosticCheck: 'Check thermal camera image of terminal block under full load; look for localized hot spot exceeding 100 °C',
      remedy: 'Re-torque screw terminal to manufacturer specification, replace heat-damaged contacts, and apply antioxidant paste for aluminum conductors'
    }
  ],
  hardwareApplication: 'High-current busbars, PCB power distribution planes (PDN), Kelvin 4-wire current sense shunts, and wire harness AWG sizing.',
  practiceQuestions: [
    {
      id: 'q-ch1-8',
      question: 'Why does the electrical resistance of a metallic copper wire increase when its temperature rises from 25 °C to 85 °C?',
      options: [
        'The number of valence electrons decreases.',
        'Lattice ions vibrate more vigorously, causing more frequent collisions and reducing the electron mean free time τ.',
        'The wire physically expands in length by 500%.',
        'The elementary charge e decreases at higher temperatures.'
      ],
      correctOptionIndex: 1,
      explanation: 'In metals, carrier density n is constant. Increased temperature amplifies thermal lattice vibrations (phonons), which increases electron scattering rate (reducing collision relaxation time τ), thereby reducing conductivity σ = n·e²·τ/m_e and increasing resistance.',
      hint: 'Think about the Drude model and lattice vibrations (phonons).',
      punjabiExplanation: 'ਜਦੋਂ ਧਾਤ (ਕਾਪਰ) ਦਾ ਤਾਪਮਾਨ ਵੱਧਦਾ ਹੈ, ਤਾਂ ਐਟਮਾਂ ਦੇ ਨਿਊਕਲੀਅਸ ਤੇਜ਼ੀ ਨਾਲ ਕੰਬਣ (vibrate) ਲੱਗ ਪੈਂਦੇ ਹਨ। ਇਸ ਕਾਰਨ ਲੰਘ ਰਹੇ ਇਲੈਕਟ੍ਰੌਨਾਂ ਦੀਆਂ ਟੱਕਰਾਂ ਵੱਧ ਜਾਂਦੀਆਂ ਹਨ (Collision rate increases), ਜਿਸ ਨਾਲ ਰਸਿਸਟੈਂਸ ਵੱਧ ਜਾਂਦੀ ਹੈ।'
    }
  ],
  masteryCheck: {
    prompt: 'Derive the formula for macroscopic resistance R = ρ·L/A starting from the microscopic Drude model equation J = σ·E.',
    rubricCriteria: [
      'Relates current density to macroscopic current: J = I / A.',
      'Relates electric field to macroscopic voltage drop across length L: E = V / L.',
      'Substitutes into point-form Ohm’s law: (I / A) = σ · (V / L).',
      'Rearranges to solve for V/I = R = (1/σ) · (L / A) = ρ · (L / A).'
    ]
  },
  bookReferences: [
    {
      bookId: 'art-of-electronics',
      bookTitle: 'The Art of Electronics (3rd Edition)',
      author: 'Horowitz & Hill',
      chapter: 'Chapter 1: Foundations',
      pageNumber: 3,
      sectionTitle: '1.2.2 Current and Resistance'
    }
  ],
  punjabiSummary: 'ਕੰਡਕਟਰ (ਜਿਵੇਂ ਤਾਂਬਾ/ਕਾਪਰ) ਵਿੱਚ ਬਹੁਤ ਸਾਰੇ ਮੁਕਤ ਇਲੈਕਟ੍ਰੌਨ ($n \\approx 8.5 \\times 10^{28}\\text{ m}^{-3}$) ਹੁੰਦੇ ਹਨ ਜੋ ਇੱਕ ਸਮੁੰਦਰ ਵਾਂਗ ਘੁੰਮਦੇ ਹਨ। ਡਰੂਡ ਮਾਡਲ (Drude Model) ਮੁਤਾਬਕ ਵੋਲਟੇਜ ਲਗਾਉਣ \'ਤੇ ਇਲੈਕਟ੍ਰੌਨ ਬਹੁਤ ਹੌਲੀ ($v_d \\approx 0.1\\text{ mm/s}$) ਡ੍ਰਿਫਟ ਕਰਦੇ ਹਨ ਅਤੇ ਰਸਿਸਟੈਂਸ ਦਾ ਫਾਰਮੂਲਾ $R = \\rho \\frac{L}{A}$ ਹੁੰਦਾ ਹੈ। ਤਾਪਮਾਨ ਵਧਣ ਨਾਲ ਕੰਡਕਟਰ ਦੀ ਰਸਿਸਟੈਂਸ ਵੱਧਦੀ ਹੈ।'
};
