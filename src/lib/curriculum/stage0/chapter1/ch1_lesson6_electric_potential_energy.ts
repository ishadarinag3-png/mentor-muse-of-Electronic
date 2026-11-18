import { CurriculumLesson } from '../../types';

export const LESSON_6_ELECTRIC_POTENTIAL_ENERGY: CurriculumLesson = {
  id: 'ch1-electric-potential-energy',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_1_INTRO',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'FOUNDATION',
  moduleTitle: 'Chapter 1: Nature of Electricity & Atomic Structure',
  title: 'Electric Potential Energy: Mechanical Work, Conservative Fields, and Stored Charge',
  shortDescription: 'Master the physics of electrical potential energy: mechanical work in electrostatic fields, conservative force paths, capacitor energy storage, and Joule heating conversion.',
  estimatedMinutes: 26,
  learningObjectives: [
    'Define electric potential energy U as the mechanical work required to assemble a system of charges against electrostatic forces.',
    'Explain why the electrostatic Coulomb force is conservative (path-independent work).',
    'Calculate potential energy stored in point-charge configurations and charged capacitors (U = ½CV²).',
    'Relate changes in potential energy (ΔU) to kinetic energy and thermal Joule dissipation in electronic circuits.'
  ],
  prerequisites: ['ch1-electric-field'],
  whyItMatters: 'Batteries, capacitors, and power supplies do not "create" energy—they store and transform electric potential energy. Understanding potential energy is essential to calculating battery runtimes, sizing decoupling capacitors, and determining transient energy ratings for surge protectors (TVS diodes / MOVs).',
  intuitionAnalogy: 'Think of electric potential energy like compressing a mechanical steel spring or lifting a heavy boulder up a steep hill against gravity. When you lift the boulder to height h, you perform mechanical work W = mgh, which is stored as gravitational potential energy. When you release it, that stored energy transforms into kinetic energy (speed) or smashing power. Similarly, forcing like charges close together compresses an "electrostatic spring" that stores electric potential energy U.',
  microscopicPhysics: 'Because the electrostatic Coulomb force is a central force proportional to 1/r², its line integral around any closed loop is zero (curl of E = 0 in electrostatics), proving it is mathematically conservative. Moving a charge q against an electric field \\vec{E} requires an external force \\vec{F}_{\\text{ext}} = -q\\vec{E}. The work performed by the external agent increases the system’s electrostatic potential energy: \\Delta U = U_B - U_A = -\\int_A^B q \\vec{E} \\cdot d\\vec{\\ell}. In a uniform field of magnitude E, this simplifies to \\Delta U = q E d when the displacement of distance d is AGAINST the field (opposite to \\vec{E}); if the charge instead moves WITH the field over distance d, the sign reverses: \\Delta U = -q E d. The formula \\Delta U = q E d must never be stated without this direction condition. When the charge is released, the electrostatic field accelerates it, converting potential energy into kinetic energy (½ m v²) or into thermal lattice vibrations via collisions inside a resistive material.',
  formalDefinition: 'The electric potential energy U of a system of charges is the total work required by an external agent to bring those charges from an infinite separation (reference U = 0 at infinity) to their given spatial configuration without any acceleration.',
  coreTheory: 'Fundamental Energy Relationships:\n1. Uniform Electric Field: Potential energy change when moving charge q across distance d AGAINST the field: \\Delta U = q \\cdot E \\cdot d. (Moving WITH the field gives \\Delta U = -q \\cdot E \\cdot d.)\n2. Two Point Charges: Energy of interaction separated by distance r in dielectric medium: U = \\frac{1}{4 \\pi \\varepsilon_0 \\varepsilon_r} \\frac{q_1 q_2}{r}.\n   - Like charges (q1 q2 > 0): U > 0 (repulsive system, work must be added to hold them together).\n   - Unlike charges (q1 q2 < 0): U < 0 (bound attractive system, energy is released upon assembly).\n3. Capacitive Energy Storage: Integrating work done to charge a capacitor of capacitance C to voltage V:\n   U = \\int_0^Q v(q) \\, dq = \\int_0^Q \\frac{q}{C} \\, dq = \\frac{1}{2} \\frac{Q^2}{C} = \\frac{1}{2} C V^2 = \\frac{1}{2} Q V.',
  mathematicalModel: [
    {
      id: 'eq-potential-energy-uniform',
      name: 'Potential Energy in Uniform Field',
      latex: '\\Delta U = q \\cdot E \\cdot d',
      plain: 'Delta_U = q * E * d',
      variables: [
        { symbol: '\\Delta U', meaning: 'Change in Electric Potential Energy', unit: 'Joules (J)' },
        { symbol: 'q', meaning: 'Magnitude and Polarity of Charge', unit: 'Coulombs (C)' },
        { symbol: 'E', meaning: 'Uniform Electric Field Strength', unit: 'V/m or N/C' },
        { symbol: 'd', meaning: 'Displacement Distance Against the Field (for \\Delta U = +qEd; displacement with the field gives \\Delta U = -qEd)', unit: 'Meters (m)' }
      ],
      workedSubstitution: 'q = 2.0 uC, E = 5000 V/m, d = 0.04 m moved against the field => Delta_U = (2e-6) * 5000 * 0.04 = 4.0 x 10^-4 J (0.40 mJ)',
      result: '0.40 mJ'
    },
    {
      id: 'eq-capacitor-energy-storage',
      name: 'Energy Stored in an Electric Field (Capacitor)',
      latex: 'U_C = \\frac{1}{2} C V^2 = \\frac{1}{2} \\frac{Q^2}{C} = \\frac{1}{2} Q V',
      plain: 'U_C = 0.5 * C * V^2',
      variables: [
        { symbol: 'U_C', meaning: 'Stored Electrostatic Energy', unit: 'Joules (J)' },
        { symbol: 'C', meaning: 'Capacitance', unit: 'Farads (F)' },
        { symbol: 'V', meaning: 'Voltage Across Capacitor', unit: 'Volts (V)' },
        { symbol: 'Q', meaning: 'Accumulated Charge on Plates', unit: 'Coulombs (C)' }
      ],
      workedSubstitution: 'C = 470 µF (470 x 10^-6 F), V = 25.0 V => U_C = 0.5 * (470e-6) * (25.0)^2 = 0.5 * 470e-6 * 625 = 0.146875 J',
      result: '0.147 J (146.9 mJ)',
      calculatorFormulaId: 'energy_stored_capacitor'
    }
  ],
  derivationSteps: [
    'To charge a capacitor from 0 to total charge Q, small charge increments dq are transported against instantaneous plate voltage v(q) = q/C.',
    'Incremental work done: dW = v(q) · dq = (q / C) · dq.',
    'Integrate total work from initial charge q=0 to final charge q=Q: W = int_0^Q (q / C) dq = (1/C) · [q² / 2]_0^Q = Q² / (2C).',
    'Substitute Q = C · V: U_C = (C · V)² / (2C) = 1/2 · C · V².',
    'This work is stored entirely in the electrostatic field established inside the dielectric volume.'
  ],
  assumptions: [
    'Static charge integration with zero ohmic wire resistance during ideal theoretical charging.',
    'Linear dielectric material with constant permittivity (no voltage saturation).'
  ],
  workedExample: {
    problemStatement: 'In an automated external defibrillator (AED) medical device, a high-voltage capacitor bank with total capacitance C = 32.0 µF is charged to a potential difference of V = 2500 V. (a) Calculate the total electric potential energy U stored in the capacitor bank in Joules. (b) If this energy is discharged into a patient’s chest tissue (equivalent resistance R = 50.0 Ω) in a pulse lasting t = 4.0 ms, calculate the average electrical power delivered during the pulse.',
    givenValues: {
      'Capacitance (C)': '32.0 x 10^-6 F (32.0 µF)',
      'Voltage (V)': '2500 V (2.5 kV)',
      'Discharge Pulse Duration (t)': '4.0 x 10^-3 s (4.0 ms)'
    },
    stepByStepSolution: [
      'Step 1: Calculate total stored potential energy using U = 1/2 * C * V²: U = 0.5 * (32.0 x 10^-6 F) * (2500 V)².',
      'Step 2: Compute (2500)² = 6,250,000 V².',
      'Step 3: U = 0.5 * (32.0 x 10^-6) * 6.25 x 10^6 = 16.0 x 6.25 = 100.0 Joules.',
      'Step 4: Calculate average power delivered during discharge: P_avg = Total Energy / Time = (100.0 J) / (4.0 x 10^-3 s) = 25,000 Watts (25.0 kW).'
    ],
    finalAnswer: 'Stored Potential Energy = 100.0 Joules; Average Pulse Power = 25.0 kW'
  },
  circuitDiagram: {
    title: 'Work Done in Electrostatic Field and Capacitor Energy Accumulation',
    circuitId: 'ch1-energy-accumulation',
    type: 'SCHEMATIC',
    asciiDiagram: `  WORK DONE MOVING CHARGE AGAINST E-FIELD:
  [ High Potential (+) ] ===================================== [ Low Potential (-) ]
          |                     <--- Field E ---                      |
          |                                                           |
          |       External Work W_ext pushes (+q) to the left         |
          |       <====================== (+q)                        |
          |       (Potential Energy U Increases: Delta_U = +q*E*d)     |
  
  CAPACITOR ENERGY STORAGE INTEGRAL:
      Voltage v(t) ^
                   |            /|  Area under curve = Stored Energy U = 1/2 C V^2
               V --|          /  |
                   |        /    |
                   |      /      |
               0 --+----+--------+-----> Charge q
                   0             Q`,
    diagramExplanation: {
      whatItRepresents: 'Physical work done moving positive charge upstream against an electric field and triangular energy area under capacitor V-q curve.',
      keyParts: ['Field boundary plates', 'Positive charge packet +q', 'V-q triangular integration area'],
      signalRelationships: 'Stored energy is proportional to the square of the voltage (V²); doubling the voltage quadruples the stored energy.',
      whatToNotice: 'The factor of 1/2 arises because the voltage rises linearly from 0 to V as charge accumulates.',
      commonMistake: 'Forgetting the 1/2 factor and calculating energy as Q * V instead of 1/2 Q * V.'
    }
  },
  visuals: [
    {
      id: "ch1-electric-potential-energy-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "Stored potential energy, packaged: lithium cells",
      caption: "These 18650 and 21700 lithium-ion cells are reservoirs of electric potential energy — chemistry holds separated charge ready to do work. Connect a circuit and the stored energy per charge (the voltage) drives the flow.",
      photo: {
        src: "/photos/ch1-l06-battery-cells.jpg",
        alt: "Stored potential energy, packaged: lithium cells",
        fileName: "18650 and 21700 lithium ion battery cell.jpg",
        credit: "Sevenethics",
        license: "CC0",
        licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:18650_and_21700_lithium_ion_battery_cell.jpg",
      },
    },
    {
      id: "ch1-electric-potential-energy-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Potential energy is a hill",
      caption: "Pushing a positive charge against the field is like pushing a ball uphill: you do work, and the charge gains potential energy ΔU = q·ΔV. Let go, and the field does the work back — that stored energy is what a load later spends.",
      primary: true,
      diagramId: "ch1-d-potential-hill",
    },
    {
      id: "ch1-electric-potential-energy-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Charging a capacitor banks energy in the field",
      caption: "As charge accumulates on the plates, the voltage climbs with it, so the stored energy is the triangular area under the V–Q line: U = ½·C·V². Double the voltage and you store four times the energy — the V² is why high-voltage capacitors demand respect.",
      diagramId: "ch1-p-capacitor-charging",
    },
    {
      id: "ch1-electric-potential-energy-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Energy on standby: electrolytic capacitors",
      caption: "These capacitors hold energy in the electric field between their plates, ready to release it in a burst — smoothing power supplies, flashing camera strobes, or powering a starter motor’s control circuit. No chemistry involved: just separated charge waiting on either side of an insulator.",
      photo: {
        src: "/photos/ch1-l06-capacitors.jpg",
        alt: "Energy on standby: electrolytic capacitors",
        fileName: "Electrolytic capacitors-P1090328.JPG",
        credit: "Elcap",
        license: "CC0",
        licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Electrolytic_capacitors-P1090328.JPG",
      },
    }
  ],
  practicalInterpretation: [
    'Power Rail Decoupling: Local ceramic bypass capacitors store potential energy adjacent to IC power pins, supplying instant current spikes (di/dt) during logic transitions before inductance in long PCB traces can starve the chip.',
    'Supercapacitor Energy Storage: 3000 Farad supercapacitors store substantial potential energy (U = ½CV² ≈ 10 kJ at 2.7V) for regenerative braking in electric trains and hybrid buses.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'To verify energy stored in a DC bus capacitor, measure the terminal voltage V with a calibrated DMM.',
      'Measure or look up the nominal capacitance C.',
      'Calculate stored Joules using U = ½ C V².'
    ],
    expectedReading: 'For a 400V 470µF electrolytic capacitor in a PFC boost converter, U = 0.5 * 470e-6 * 160000 = 37.6 Joules (at 400 V this capacitor is genuinely dangerous — see the safety precaution below).',
    safetyPrecautions: ['A charged capacitor can deliver a lethal electric shock: how dangerous it is depends on the voltage across your body, the discharge current it drives, the path that current takes through the body and how long it lasts — not on the stored energy alone. A high-voltage capacitor such as the 400 V PFC example above is genuinely dangerous; always verify 0.00 V with a DMM before servicing.']
  },
  commonMisconceptions: [
    {
      misconception: 'A capacitor charged from an ideal voltage source V stores 100% of the energy supplied by the source.',
      scientificReality: 'When charging a capacitor from a constant DC voltage source through a resistor, exactly 50% of the energy supplied by the source (Q·V) is stored in the capacitor (½ Q·V); the remaining 50% is inevitably dissipated as heat in the charging resistance, regardless of how small R is.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Switch-mode power supply outputs unstable voltage or reboots under heavy CPU load transients',
      probableCause: 'Bulk output capacitors have aged and lost capacitance (or have high ESR), reducing stored potential energy buffer U = ½CV²',
      diagnosticCheck: 'Measure output rail with oscilloscope AC coupling during 0A to 5A load steps; check for severe voltage dips (> 300 mV)',
      remedy: 'Replace dried-out electrolytic capacitors with low-ESR polymer capacitors or increase total capacitance'
    }
  ],
  hardwareApplication: 'Photoflash circuits, pulsed laser drivers, switched-mode power supply bulk capacitor sizing, and uninterruptible power supplies (UPS).',
  practiceQuestions: [
    {
      id: 'q-ch1-6',
      question: 'If the voltage across a 100 µF capacitor is doubled from 10.0 V to 20.0 V, how much does the stored electric potential energy increase?',
      options: [
        'Doubles (2x)',
        'Increases by 3x (from 5 mJ to 15 mJ)',
        'Quadruples (4x, from 5 mJ to 20 mJ)',
        'Remains unchanged'
      ],
      correctOptionIndex: 2,
      explanation: 'At 10 V: U1 = 0.5 * (100e-6) * (10)² = 5.0 mJ. At 20 V: U2 = 0.5 * (100e-6) * (20)² = 20.0 mJ. Because energy scales with V², doubling voltage quadruples stored energy (4x).',
      hint: 'Recall that energy U is proportional to V².',
      punjabiExplanation: 'ਕਪੈਸਿਟਰ ਦੀ ਊਰਜਾ ਵੋਲਟੇਜ ਦੇ ਵਰਗ ($V^2$) ਦੇ ਅਨੁਪਾਤੀ ਹੁੰਦੀ ਹੈ ($U = \\frac{1}{2}CV^2$)। ਇਸ ਲਈ ਵੋਲਟੇਜ ਦੁੱਗਣੀ (10V ਤੋਂ 20V) ਕਰਨ ਨਾਲ ਜਮ੍ਹਾ ਹੋਈ ਊਰਜਾ 4 ਗੁਣਾ (5 mJ ਤੋਂ 20 mJ) ਵੱਧ ਜਾਵੇਗੀ।'
    }
  ],
  masteryCheck: {
    prompt: 'Prove mathematically that charging an uncharged capacitor C to voltage V from a constant DC source V_in dissipates exactly ½ C V² in the circuit resistance, regardless of the value of R.',
    rubricCriteria: [
      'Sets up the charging current equation i(t) = (V/R) * e^(-t/RC).',
      'Calculates total energy supplied by the DC source: E_source = V * int_0^inf i(t) dt = V * Q = C * V^2.',
      'Integrates power dissipated in resistor: E_resistor = int_0^inf i(t)^2 * R dt = (V^2 / R) * int_0^inf e^(-2t/RC) dt = 1/2 * C * V^2.',
      'Concludes that E_stored = 1/2 C V^2 and E_lost = 1/2 C V^2, verifying the universal 50% thermodynamic limit.'
    ]
  },
  bookReferences: [
    {
      bookId: 'sedra-smith',
      bookTitle: 'Microelectronic Circuits (8th Edition)',
      author: 'Sedra & Smith',
      chapter: 'Chapter 1: Signals and Amplifiers',
      pageNumber: 12,
      sectionTitle: '1.3 Energy and Power in Electronic Systems'
    }
  ],
  punjabiSummary: 'ਇਲੈਕਟ੍ਰਿਕ ਪੋਟੈਂਸ਼ੀਅਲ ਐਨਰਜੀ (Electric Potential Energy) ਉਹ ਕੰਮ ਹੈ ਜੋ ਚਾਰਜਾਂ ਨੂੰ ਇਲੈਕਟ੍ਰਿਕ ਫੀਲਡ ਦੇ ਉਲਟ ਇਕੱਠਾ ਕਰਨ ਲਈ ਕਰਨਾ ਪੈਂਦਾ ਹੈ। ਕਪੈਸਿਟਰ ਵਿੱਚ ਜਮ੍ਹਾ ਹੋਈ ਊਰਜਾ ਦਾ ਫਾਰਮੂਲਾ $U = \\frac{1}{2}CV^2$ ਹੈ। ਜਦੋਂ ਇਹ ਚਾਰਜ ਸਰਕਟ ਵਿੱਚੋਂ ਲੰਘਦੇ ਹਨ, ਤਾਂ ਇਹ ਊਰਜਾ ਗਰਮੀ, ਰੋਸ਼ਨੀ ਜਾਂ ਮਕੈਨੀਕਲ ਕੰਮ ਵਿੱਚ ਬਦਲ ਜਾਂਦੀ ਹੈ।'
};
