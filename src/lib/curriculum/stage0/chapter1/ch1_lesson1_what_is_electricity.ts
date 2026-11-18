import { CurriculumLesson } from '../../types';

export const LESSON_1_WHAT_IS_ELECTRICITY: CurriculumLesson = {
  id: 'ch1-what-is-electricity',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_1_INTRO',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'FOUNDATION',
  moduleTitle: 'Chapter 1: Nature of Electricity & Atomic Structure',
  title: 'What Is Electricity? Phenomena, Charge, and Energy Conversion',
  shortDescription: 'Unpack the true physical meaning of electricity: from microscopic charge imbalances and field interactions to macroscopic circuit energy transfer.',
  estimatedMinutes: 25,
  learningObjectives: [
    'Define electricity as a multifaceted physical phenomenon encompassing charge, fields, forces, and energy transfer.',
    'Differentiate between electrostatic phenomena, dynamic current, and electromagnetic field propagation.',
    'Distinguish between physical reality (Maxwell electrodynamics) and the Lumped Matter Element Circuit Model.',
    'Explain how electrical energy is converted into mechanical, thermal, optical, and computational work.'
  ],
  prerequisites: ['Basic high school physics concept of force and energy'],
  whyItMatters: 'Electricity is not a single tangible fluid or substance; it is the physical manifestation of stationary or moving electric charge carriers and their electromagnetic fields. Treating electricity solely as "current flowing like water in a pipe" leads to catastrophic failure when analyzing high-speed digital buses, electrostatic discharge (ESD), and electromagnetic interference (EMI).',
  intuitionAnalogy: 'Think of electricity not as water moving through a pipe, but as a rigid bicycle chain or a line of billiard balls touching end-to-end. When you push the first ball on one end, a ball pops out at the far end almost instantaneously (field propagation at ~0.7c), even though each individual ball only moved a microscopic fraction of a millimeter (slow electron drift velocity).',
  microscopicPhysics: 'At the microscopic scale, electricity arises from the fundamental intrinsic property of subatomic particles called electric charge. Protons carry positive charge (+e), while electrons carry negative charge (-e). In neutral matter, charges cancel out. When an external energy source (chemical in a battery, optical in a solar cell, or mechanical in a generator) expends work to separate these charges, it establishes a localized electrostatic potential difference and a vector electric field E. Any mobile charge carrier placed in this field experiences a Lorentz force F = q(E + v x B), causing net directed acceleration superposed on random thermal Brownian motion.',
  formalDefinition: 'Electricity is the set of physical phenomena associated with the presence and motion of matter possessing electric charge. It encompasses electrostatic charge accumulation, electric forces governed by Coulomb’s Law, electric fields, electric potential differences, electric currents, and electromagnetic induction.',
  coreTheory: 'In circuit engineering, we separate electromagnetic physics into two distinct paradigms:\n1. Physical Electromagnetism: Governed by Maxwell’s equations, where energy is stored in spatial electric (E) and magnetic (B) fields and flows through dielectric space via the Poynting vector (S = E x H).\n2. Lumped Circuit Theory: An engineering abstraction valid when the physical circuit size d is much smaller than the electromagnetic wavelength λ (d << λ/10). In this regime, field distributions are approximated as discrete scalar voltages V between nodes and scalar currents I through branches.\n\nEnergy conversion occurs whenever charge moves through a potential gradient: ΔW = q · ΔV. If charge moves through a resistive medium, work is converted into thermal vibrations (Joule heating P = I²R); if it moves through a magnetic field in a motor, it converts into mechanical torque.',
  mathematicalModel: [
    {
      id: 'eq-work-charge-potential',
      name: 'Electrical Work and Potential Energy Transfer',
      latex: 'W = q \\cdot \\Delta V = \\int_{t_1}^{t_2} V(t) I(t) \\, dt',
      plain: 'W = q * Delta_V = integral(V(t) * I(t) dt)',
      variables: [
        { symbol: 'W', meaning: 'Electrical Work / Energy Converted', unit: 'Joules (J)' },
        { symbol: 'q', meaning: 'Quantity of Charge Transferred', unit: 'Coulombs (C)' },
        { symbol: '\\Delta V', meaning: 'Potential Difference Traversed', unit: 'Volts (V)' },
        { symbol: 'I(t)', meaning: 'Instantaneous Electric Current', unit: 'Amperes (A)' },
        { symbol: 't', meaning: 'Time Duration', unit: 'Seconds (s)' }
      ],
      workedSubstitution: 'q = 5.0 C, Delta_V = 12.0 V => W = 5.0 * 12.0 = 60.0 Joules',
      result: '60.0 J',
      calculatorFormulaId: 'power_vi'
    }
  ],
  derivationSteps: [
    'Mechanical work done by an electrostatic force moving a charge q from point A to B: W = int_A^B F_e · dl.',
    'Substitute electrostatic force F_e = q · E: W = q · int_A^B E · dl.',
    'By definition of electric potential difference, Delta V = - int_A^B E · dl, so work done by the field is W_field = -q · Delta V (W_field = -Delta U); the energy an external agent must deliver to move the charge against the field is W_ext = +q · Delta V.',
    'Expressing charge as integrated current q = int I(t) dt yields instantaneous electrical energy: W = int V(t) I(t) dt.'
  ],
  assumptions: [
    'Quasi-static electromagnetic field conditions (Lumped Circuit Abstraction).',
    'Conservation of energy with zero unmodeled radiation losses.'
  ],
  workedExample: {
    problemStatement: 'A lithium-ion battery in a microcontroller sensor node delivers a constant 3.30 V supply. If the circuit draws an average current of 45.0 mA for a period of 2.0 hours, calculate: (a) the total charge Q delivered in Coulombs, and (b) the total electrical energy W converted into circuit operation in Joules and Watt-hours.',
    givenValues: {
      'Supply Voltage (V)': '3.30 V',
      'Current (I)': '45.0 mA (0.045 A)',
      'Time (t)': '2.0 hours (7200 seconds)'
    },
    stepByStepSolution: [
      'Step 1: Calculate total charge Q = I * t = (0.045 A) * (7200 s) = 324.0 Coulombs.',
      'Step 2: Calculate total electrical energy in Joules: W = Q * V = (324.0 C) * (3.30 V) = 1069.2 Joules.',
      'Step 3: Convert energy to Watt-hours (Wh): E_Wh = (V * I * t_hours) = 3.30 V * 0.045 A * 2.0 h = 0.297 Watt-hours (297 mWh).'
    ],
    finalAnswer: 'Total Charge = 324.0 C; Total Energy = 1069.2 J (0.297 Wh)',
    calculatorId: 'power_vi'
  },
  circuitDiagram: {
    title: 'Energy Conversion Cycle in an Electronic Circuit',
    circuitId: 'ch1-energy-cycle',
    type: 'BLOCK',
    asciiDiagram: `  +-------------------[ Energy Source (Battery / Solar) ]-------------------+
  |   Chemical/Photon Energy ---> Separates Charges (+ / -)               |
  |   Establishes Potential Difference V_source (Electromotive Force)     |
  +---------------------------------+-------------------------------------+
                                    |
                          [ Forward Wire: E-field ]
                                    |
                                    V
  +---------------------------------+-------------------------------------+
  |                         [ Electrical Load ]                           |
  |   - Resistor: Charge collisions ---> Heat (Joule Dissipation)         |
  |   - LED: Electron-Hole recombination ---> Photons (Light)             |
  |   - Motor: Lorentz force on coils ---> Mechanical Torque              |
  |   - MCU Gate: Field charging capacitance ---> Logic State Switching   |
  +---------------------------------+-------------------------------------+
                                    |
                          [ Return Wire: Ground 0V ]
                                    |
                                    V
  +---------------------------------+-------------------------------------+
  | Low-energy charges return to the source to be re-energized by EMF     |
  +-----------------------------------------------------------------------+`,
    diagramExplanation: {
      whatItRepresents: 'Closed-loop cycle of electrical energy transformation from chemical/optical potential into work and heat.',
      keyParts: ['Energy Source (EMF pump)', 'High-potential delivery conductor', 'Energy-converting load', 'Ground reference return'],
      signalRelationships: 'The energy source lifts charges from low to high potential; the load extracts that potential energy as charges fall back to ground.',
      whatToNotice: 'Charges are not consumed or destroyed; only the electrical potential energy carried by the charges is converted.',
      commonMistake: 'Believing that electrons are "used up" in the load.'
    }
  },
  visuals: [
    {
      id: "ch1-what-is-electricity-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "Electricity at full power: a lightning strike",
      caption: "A lightning bolt is electricity with no circuit at all — charge separated inside a storm cloud discharges through the air in a fraction of a second. Everything in this course is about controlling the same phenomenon, gently, inside wires.",
      photo: {
        src: "/photos/ch1-l01-lightning.jpg",
        alt: "Electricity at full power: a lightning strike",
        fileName: "Lightning Strike new.jpg",
        credit: "Mark Coldren",
        license: "CC0",
        licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Lightning_Strike_new.jpg",
      },
    },
    {
      id: "ch1-what-is-electricity-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "The energy conversion cycle",
      caption: "Follow one trip around the loop. The source (battery, solar cell) lifts charges to high potential energy; the load spends that energy as light, heat or motion; the charges themselves return unchanged to be lifted again. Energy is delivered — charge is not consumed.",
      primary: true,
      diagramId: "ch1-d-energy-cycle",
    },
    {
      id: "ch1-what-is-electricity-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Why the lamp lights instantly",
      caption: "Electrons in a wire barely drift — about 0.1 mm/s — yet a lamp lights the moment you flip the switch. The push (the electric field) races through the wire at roughly 0.7× the speed of light and starts every electron moving at once.",
      diagramId: "ch1-p-drift-vs-field",
    },
    {
      id: "ch1-what-is-electricity-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Energy conversion you can hold: LED bulbs",
      caption: "Each of these bulbs is a load in the cycle above: electrical energy in, light (and a little heat) out. LEDs convert a far larger share into light than old filament bulbs — the same cycle, run more efficiently.",
      photo: {
        src: "/photos/ch1-l01-led-bulbs.jpg",
        alt: "Energy conversion you can hold: LED bulbs",
        fileName: "LED bulbs.jpg",
        credit: "Geoffrey.landis at English Wikipedia",
        license: "CC BY 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by/3.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:LED_bulbs.jpg",
      },
    }
  ],
  practicalInterpretation: [
    'In consumer electronics, electrical energy efficiency directly dictates battery life and heatsink thermal design.',
    'Understanding electricity as electromagnetic field propagation explains why shielding (Faraday cages) is necessary to protect sensitive microcontrollers from radiated electromagnetic pulses (EMP) and static discharge.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Set DMM to DC Voltage mode to verify the potential difference across the power source terminals.',
      'Set a second DMM in series DC Current mode (fused mA input) to monitor charge flow rate.',
      'Compute instantaneous power P = V · I and record cumulative energy over time.'
    ],
    expectedReading: 'Stable source voltage (e.g. 3.30V) with current varying in response to dynamic load demand.',
    safetyPrecautions: ['Never place an ammeter directly across a battery or voltage rail without a series current-limiting load.']
  },
  commonMisconceptions: [
    {
      misconception: 'Electricity is a fluid made of pure electrons that flows out of the positive battery terminal and gets eaten by components.',
      scientificReality: 'Electrons carry negative charge and drift from the negative terminal to the positive terminal. The energy itself travels through the electromagnetic field surrounding the conductors, and charge quantity is strictly conserved.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Circuit has nominal voltage at the battery terminals but completely fails to operate',
      probableCause: 'High internal resistance in the battery (dead cell) or an open circuit in the return ground path preventing charge circulation',
      diagnosticCheck: 'Measure terminal voltage under load; if voltage sags significantly under load, the source internal resistance is excessive',
      remedy: 'Replace depleted battery and check solder joint continuity along the ground return path'
    }
  ],
  hardwareApplication: 'Foundational concept for all power distribution networks (PDN), battery management systems (BMS), and renewable energy converters.',
  practiceQuestions: [
    {
      id: 'q-ch1-1',
      question: 'What is strictly conserved when an electric current flows through an incandescent lamp or resistor load?',
      options: [
        'Electrical potential energy only',
        'Electric charge quantity (Coulombs) and total energy',
        'Voltage only',
        'Electron velocity only'
      ],
      correctOptionIndex: 1,
      explanation: 'Electric charge is strictly conserved (every electron entering the resistor exits the resistor) and total thermodynamic energy is conserved (electrical potential energy is converted 100% into heat and light).',
      hint: 'Recall Kirchhoff’s Current Law and the First Law of Thermodynamics.',
      punjabiExplanation: 'ਰਸਿਸਟਰ ਵਿੱਚੋਂ ਲੰਘਣ ਵਾਲਾ ਕੁੱਲ ਇਲੈਕਟ੍ਰਿਕ ਚਾਰਜ ਅਤੇ ਕੁੱਲ ਊਰਜਾ ਹਮੇਸ਼ਾ ਕੰਜ਼ਰਵ (ਸੁਰੱਖਿਅਤ) ਰਹਿੰਦੀ ਹੈ। ਇਲੈਕਟ੍ਰੌਨ ਖਤਮ ਨਹੀਂ ਹੁੰਦੇ, ਸਿਰਫ਼ ਉਹਨਾਂ ਦੀ ਪੋਟੈਂਸ਼ੀਅਲ ਊਰਜਾ ਗਰਮੀ ਵਿੱਚ ਬਦਲਦੀ ਹੈ।'
    }
  ],
  masteryCheck: {
    prompt: 'Explain the fundamental difference between the propagation speed of electrical energy/signals through a circuit and the physical drift velocity of individual electrons.',
    rubricCriteria: [
      'Identifies that electrical energy and signals propagate as electromagnetic waves at a fraction of the speed of light (~0.6c to 0.9c depending on dielectric permittivity).',
      'Explains that individual electrons drift extremely slowly (typically < 1 mm/s) due to frequent collisions with lattice ions.',
      'Uses an appropriate physical analogy (such as a rigid rod or hydraulic line).'
    ]
  },
  bookReferences: [
    {
      bookId: 'art-of-electronics',
      bookTitle: 'The Art of Electronics (3rd Edition)',
      author: 'Horowitz & Hill',
      chapter: 'Chapter 1: Foundations',
      pageNumber: 1,
      sectionTitle: '1.1 Introduction: Voltage, Current, and Resistance'
    }
  ],
  punjabiSummary: 'ਬਿਜਲੀ (Electricity) ਸਿਰਫ਼ ਇੱਕ ਚੀਜ਼ ਨਹੀਂ ਹੈ, ਸਗੋਂ ਇਹ ਚਾਰਜ, ਇਲੈਕਟ੍ਰਿਕ ਫੀਲਡ, ਫੋਰਸ ਅਤੇ ਊਰਜਾ ਦੇ ਬਦਲਾਅ ਦਾ ਭੌਤਿਕ ਵਰਤਾਰਾ ਹੈ। ਸਰਕਟ ਵਿੱਚ ਇਲੈਕਟ੍ਰੌਨ ਖੁਦ ਬਹੁਤ ਹੌਲੀ ਚੱਲਦੇ ਹਨ (Drude drift), ਪਰ ਇਲੈਕਟ੍ਰੋਮੈਗਨੈਟਿਕ ਫੀਲਡ ਰੋਸ਼ਨੀ ਦੀ ਰਫ਼ਤਾਰ ਦੇ ਨੇੜੇ (~0.7c) ਊਰਜਾ ਨੂੰ ਇੱਕ ਥਾਂ ਤੋਂ ਦੂਜੀ ਥਾਂ ਪਹੁੰਚਾਉਂਦਾ ਹੈ।'
};
