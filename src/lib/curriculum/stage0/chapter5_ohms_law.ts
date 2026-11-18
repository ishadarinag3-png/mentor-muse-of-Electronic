import { CurriculumLesson } from '../types';

export const CHAPTER_5_LESSONS: CurriculumLesson[] = [
  {
    id: 'ohms-law-constitutive-model',
    stageId: 'STAGE_0_FOUNDATIONS',
    chapterId: 'CH_5_OHMS_LAW',
    level: 'LEVEL_1_FOUNDATIONS',
    depthClassification: 'CORE',
    moduleTitle: "Chapter 5: Ohm's Law & V-I Characteristic Analysis",
    title: "Ohm's Law: Physical Meaning, Microscopic Drift & Constitutive Material Law",
    shortDescription: "Master Ohm's Law as a constitutive empirical material law: microscopic drift velocity ($J = \\sigma E$), macroscopic relationship ($V = I \\cdot R$), dimensional balance ($1\\text{ V} / 1\\ \\Omega = 1\\text{ A}$), and boundary limits.",
    estimatedMinutes: 24,
    learningObjectives: [
      'Explain why Ohm’s Law is an empirical material property rather than an inviolable fundamental law of physics.',
      'Bridge microscopic current density ($J = \\sigma E$) to macroscopic circuit variables ($V = I \\cdot R$).',
      'Perform dimensional analysis proving that $1\\text{ Volt} / 1\\text{ Ohm} = 1\\text{ Ampere}$ and $1\\text{ Volt} \\cdot 1\\text{ Ampere} = 1\\text{ Joule/second} = 1\\text{ Watt}$.',
      'Identify the physical assumptions required for a device to be classified as strictly "Ohmic".'
    ],
    prerequisites: ['ch2-charge-circuit-quantity', 'ch2-electric-current', 'ch2-voltage-energy-per-charge', 'ch2-conductance'],
    whyItMatters: 'Ohm’s Law is the absolute foundation of all linear circuit analysis; every calculation in electronics begins with the precise algebraic and physical mastery of $V=IR$.',
    intuitionAnalogy: 'Think of pushing a heavy crate across a carpeted floor: the faster you want the crate to slide (current $I$), the harder you must push (voltage $V$). The friction between the crate and carpet (resistance $R$) opposes motion, converting your mechanical pushing effort directly into heat.',
    microscopicPhysics: 'Under an applied electric field $E = V/L$, mobile conduction electrons accelerate between collisions with lattice ions. The resulting constant average drift velocity $v_d = -\\mu_e E$ creates a macroscopic current density $J = n q v_d = (n q^2 \\tau / m) E = \\sigma E$. Integrating $J$ over cross-sectional area $A$ yields $I = (\\sigma A / L) V = V / R$.',
    formalDefinition: 'Ohm’s Law states that for many conductive materials at constant temperature, the current density $\\vec{J}$ is directly proportional to the applied electric field $\\vec{E}$: $\\vec{J} = \\sigma \\vec{E}$, which macroscopically yields $V = I \\cdot R$ where $R$ is independent of $V$ or $I$.',
    coreTheory: 'Constitutive Nature: Ohm’s Law is not a fundamental conservation law (like Conservation of Energy or Charge); it is a constitutive relationship describing the empirical behavior of specific materials (metals, carbon) under moderate electric fields and constant temperatures. Core Formulations: $V = I \\cdot R$, $I = V / R$, $R = V / I$. Dimensional Verification: $[V] = \\text{J/C} = \\text{kg}\\cdot\\text{m}^2\\cdot\\text{s}^{-3}\\cdot\\text{A}^{-1}$; $[R] = \\text{V/A} = \\text{kg}\\cdot\\text{m}^2\\cdot\\text{s}^{-3}\\cdot\\text{A}^{-2}$; $[I] = [V] / [R] = \\text{A}$.',
    mathematicalModel: [
      {
        id: 'eq-ohms-law-main',
        name: "Ohm's Law Macroscopic & Microscopic Equivalence",
        latex: 'V = I \\cdot R \\iff \\vec{J} = \\sigma \\vec{E} = \\frac{1}{\\rho} \\vec{E}',
        plain: 'V = I * R <=> J = sigma * E = (1 / rho) * E',
        variables: [
          { symbol: 'V', meaning: 'Electric Potential Difference Across Element', unit: 'Volts (V)' },
          { symbol: 'I', meaning: 'Electric Current Flowing Through Element', unit: 'Amperes (A)' },
          { symbol: 'R', meaning: 'Electrical Resistance of Element', unit: 'Ohms (Ω)' },
          { symbol: '\\vec{J}', meaning: 'Microscopic Current Density Vector', unit: 'Amperes per square meter (A/m²)' },
          { symbol: '\\sigma', meaning: 'Electrical Conductivity of Material', unit: 'Siemens per meter (S/m)' },
          { symbol: '\\vec{E}', meaning: 'Applied Electric Field Vector', unit: 'Volts per meter (V/m)' }
        ],
        workedSubstitution: 'V = 12.0 V applied across R = 24.0 Ω => I = V / R = 12.0 / 24.0 = 0.500 A (500 mA)',
        result: 'I = 0.500 A (500 mA)',
        calculatorFormulaId: 'ohms_law_v'
      }
    ],
    derivationSteps: [
      'Start from microscopic Drude transport: Current density $J = n \\cdot q \\cdot v_d$, where $v_d = \\frac{q \\tau}{m} E$ (magnitudes: this derivation works with q = |e|, so $v_d$ here is the drift speed; the signed form is $v_d = -\\mu_e E$, as in the microscopic description above).',
      'Substitute $v_d$: $J = \\left(\\frac{n q^2 \\tau}{m}\\right) E = \\sigma E$.',
      'Relate electric field to potential difference across a uniform conductor of length $L$: $E = V / L$.',
      'Relate current density to total current over cross-sectional area $A$: $J = I / A$.',
      'Combine: $I / A = \\sigma (V / L) \\implies V = I \\cdot \\left(\\frac{L}{\\sigma A}\\right) = I \\cdot \\left(\\frac{\\rho L}{A}\\right) = I \\cdot R$.'
    ],
    assumptions: ['Homogeneous isotropic conductor', 'Constant operating temperature (isothermal conditions)', 'Linear regime (no dielectric breakdown or plasma ionization)'],
    workedExample: {
      problemStatement: 'A copper trace on a PCB has a length of $L = 150\\text{ mm}$ ($0.15\\text{ m}$), width $w = 0.50\\text{ mm}$, and thickness $t = 35\\ \\mu\\text{m}$ (1 oz copper, $\\rho_{\\text{Cu}} = 1.68 \\times 10^{-8}\\ \\Omega\\cdot\\text{m}$). (a) Calculate the trace resistance $R$. (b) If a micro-controller circuit draws $I = 2.5\\text{ A}$ through this trace, calculate the voltage drop $\\Delta V$ across the trace using Ohm’s Law. (c) Calculate the power dissipated as heat in the trace.',
      givenValues: {
        'Trace Length (L)': '0.15 m',
        'Trace Width (w)': '0.0005 m',
        'Trace Thickness (t)': '35 x 10^-6 m',
        'Resistivity (ρ)': '1.68 x 10^-8 Ω·m',
        'Current (I)': '2.5 A'
      },
      stepByStepSolution: [
        'Step 1: Calculate cross-sectional area A: A = w · t = 0.0005 m · (35 x 10^-6 m) = 1.75 x 10^-8 m².',
        'Step 2: Calculate trace resistance: R = ρ · (L / A) = (1.68 x 10^-8 Ω·m · 0.15 m) / (1.75 x 10^-8 m²) = 0.252 / 1.75 = 0.144 Ω (144 mΩ).',
        'Step 3: Calculate voltage drop using Ohm’s Law: V = I · R = 2.5 A · 0.144 Ω = 0.360 Volts (360 mV).',
        'Step 4: Analyze voltage drop impact: A 360 mV drop on a 3.3V rail reduces the end voltage to 2.94V, potentially causing digital brownout resets.',
        'Step 5: Calculate power dissipation: P = I^2 · R = (2.5 A)^2 · 0.144 Ω = 6.25 · 0.144 = 0.900 Watts (900 mW).',
        'Step 6: Follow-through — widen the trace to 2.0 mm: A = 0.0020 m · (35 x 10^-6 m) = 7.0 x 10^-8 m²; R = (1.68 x 10^-8 Ω·m · 0.15 m) / (7.0 x 10^-8 m²) = 0.036 Ω; ΔV = I · R = 2.5 A · 0.036 Ω = 0.090 V (90 mV); P = I^2 · R = 6.25 · 0.036 = 0.225 W. Widening cuts every loss fourfold — but 90 mV and 0.225 W are still not negligible on a 3.3 V rail.'
      ],
      finalAnswer: 'Trace Resistance = 144 mΩ; Voltage Drop = 360 mV; Power Dissipation = 900 mW (Trace requires widening to 2.0 mm — at 2.0 mm width: R = 0.036 Ω, ΔV = 90 mV, P = 0.225 W)'
    },
    circuitDiagram: {
      title: "Ohm's Law Microscopic Drift vs. Macroscopic Circuit Model",
      circuitId: 'ohms-law-microscopic-macroscopic-diagram',
      type: 'SCHEMATIC',
      asciiDiagram: `  (A) MICROSCOPIC ELECTRON SCATTERING:
      Applied Electric Field Vector:  ====> E = V / L ====>
      (-) Electron Velocity: <--- v_d --- [ Electron ] * Lattice Ion Collision * -> Heat
      (+) Current Density:   ====> J = σ · E ====> (Opposite to electron drift)

  (B) MACROSCOPIC CIRCUIT REPRESENTATION:
      +---[ + DC Voltage Source: V ]----+----> ( Node 1: +V )
      |                                        |
      |                                 [ Resistor: R = ρL/A ]  ---> Current I = V / R
      |                                        |
      +--------------------------------->( Node 2: Ground 0V )`,
      schematicNodes: ['Node 1 (+V)', 'Node 2 (0V Ground)', 'Resistor Branch'],
      diagramExplanation: {
        whatItRepresents: 'Physical bridge between microscopic electron drift in an electric field and macroscopic circuit variables.',
        keyParts: ['Electric Field Vector', 'Electron Drift Velocity', 'Lattice Ion Collisions', 'Macroscopic Resistor'],
        signalRelationships: 'Macroscopic potential difference generates internal electric field, accelerating electrons to steady drift velocity.',
        whatToNotice: 'Electrons drift in the direction OPPOSITE to conventional current arrow.',
        commonMistake: 'Believing electrons move at the speed of light; individual electron drift velocity is less than 1 mm per second!'
      }
    },
    visuals: [
      {
        id: "ch5-l01-v1",
        kind: "PHOTO",
        placement: "INTRO",
        title: "Copper, cross-sectioned",
        caption: "A magnet-wire cross-section: nearly pure copper carrying the current, wrapped in enamel insulation. Ohm's law for a real piece of metal starts here — with the geometry and resistivity of this cross-section.",
        photo: {
          src: "/photos/ch5-l01-copper-wire.jpg",
          alt: "Copper, cross-sectioned",
          fileName: "AWG33 Magnet WIre Cross Section.png",
          credit: "CopyOfA",
          license: "CC BY-SA 4.0",
          licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:AWG33_Magnet_WIre_Cross_Section.png",
        },
      },
      {
        id: "ch5-l01-v2",
        kind: "DIAGRAM",
        placement: "THEORY",
        title: "Two zoom levels, one law",
        caption: "Inside the metal, an electric field E = V/L drags electrons into a slow drift against a lattice of ions. Averaged over billions of collisions, the same physics becomes the tidy macroscopic law I = V/R with R = ρL/A.",
        primary: true,
        diagramId: "ch5-d-drift-to-circuit",
      },
      {
        id: "ch5-l01-v3",
        kind: "PROCESS",
        placement: "MECHANISM",
        title: "Why the current is steady",
        caption: "Apply a voltage and the field accelerates electrons; collisions with lattice ions cap their speed almost instantly. That balance — acceleration versus collision — is resistance itself, and it is why current settles to a constant V/R.",
        diagramId: "ch5-p-field-chain",
      },
      {
        id: "ch5-l01-v4",
        kind: "PHOTO",
        placement: "APPLICATION",
        title: "Traces are resistors too",
        caption: "The copper tracks on this board are the worked example made real: 150 mm of 0.5 mm × 35 µm trace is 0.144 Ω, dropping 0.36 V and dissipating 0.90 W at 2.5 A. Layout engineers budget for traces exactly like components.",
        photo: {
          src: "/photos/ch5-l01-pcb-traces.jpg",
          alt: "Traces are resistors too",
          fileName: "Copper Traces Image.jpg",
          credit: "MentorMAD",
          license: "CC BY-SA 4.0",
          licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:Copper_Traces_Image.jpg",
        },
      },
    ],
    practicalInterpretation: [
      'Brownout Prevention: High-current power rails (e.g. 1.2V core rails on FPGAs drawing 20A) require milliohm-level trace resistances ($R < 1\\text{ m}\\Omega$) to keep Ohm’s Law $I \\cdot R$ drops under 20 mV.',
      'Ohm’s Law Scaling: Tripling voltage triples current in an ohmic resistor, but increases thermal power dissipation by $3^2 = 9\\text{x}$ ($P = V^2 / R$).'
    ],
    measurementProcedure: {
      tool: 'DMM',
      steps: [
        'Connect a variable DC bench power supply to a known precision 100 Ω 1% resistor.',
        'Set supply to 5.00 V (monitored with DMM #1 in DC Volts mode).',
        'Insert DMM #2 in series configured in DC mA mode.',
        'Verify measured current reads $I = 5.00\\text{ V} / 100.0\\ \\Omega = 50.0\\text{ mA} \\pm 1\\%$.'
      ],
      expectedReading: 'Current equals exactly voltage divided by resistance.',
      safetyPrecautions: ['Verify ammeter leads are plugged into the mA jack, not the high-current 10A unfused jack.']
    },
    commonMisconceptions: [
      {
        misconception: 'Ohm’s Law is an absolute law of physics that applies to every electronic component.',
        scientificReality: 'Ohm’s Law applies ONLY to linear ohmic materials (metals, resistors). Non-ohmic devices (diodes, LEDs, transistors, neon bulbs) completely violate $V = IR$ because their resistance varies dynamically with applied voltage and current.'
      }
    ],
    troubleshootingMatrix: [
      {
        symptom: '5.0V microcontroller resets randomly when high-power Wi-Fi transmitter bursts ON',
        probableCause: 'High current burst (I = 500 mA) causes an excessive I · R voltage drop across long, thin power supply wires, dropping MCU voltage below 4.5V brownout threshold',
        diagnosticCheck: 'Connect oscilloscope to MCU V_CC pin and trigger on falling voltage edge during Wi-Fi transmission',
        remedy: 'Add a 470 µF electrolytic bypass capacitor right at the MCU power pins and use thicker power wires'
      }
    ],
    hardwareApplication: 'Power distribution network (PDN) design, current sense telemetry, circuit trace sizing, and heating element engineering.',
    practiceQuestions: [
      {
        id: 'q-ohm-01',
        question: 'A 24.0 V industrial sensor draws a current of 120 mA (0.120 A). What is the effective DC resistance of the sensor?',
        options: [
          '20.0 Ω',
          '200 Ω',
          '2.88 kΩ',
          '2.0 kΩ'
        ],
        correctOptionIndex: 1,
        explanation: 'Using Ohm’s Law: R = V / I = 24.0 V / 0.120 A = 200 Ω.',
        hint: 'Divide voltage in Volts by current in Amperes.'
      }
    ],
    masteryCheck: {
      prompt: 'Explain the microscopic physical derivation of Ohm’s Law starting from the Drude model equation $J = \\sigma E$, showing how it transforms into the macroscopic form $V = IR$.',
      rubricCriteria: [
        'States the Drude conductivity relation $J = \\sigma E$, defining $J = I/A$ (current density) and $E = V/L$ (electric field).',
        'Substitutes macroscopic variables: $I / A = \\sigma (V / L)$.',
        'Isolates potential difference: $V = I \\cdot [L / (\\sigma A)] = I \\cdot [\\rho L / A]$.',
        'Defines resistance $R = \\rho L / A$, concluding with the macroscopic constitutive law $V = I \\cdot R$.'
      ]
    },
    bookReferences: [
      {
        bookId: 'alexander-sadiku',
        bookTitle: 'Fundamentals of Electric Circuits (7th Edition)',
        author: 'Alexander & Sadiku',
        chapter: 'Chapter 2: Elementary Laws',
        pageNumber: 30,
        sectionTitle: "2.2 Ohm's Law"
      }
    ],
    punjabiSummary: 'ਓਹਮ ਦਾ ਨਿਯਮ (Ohm’s Law): ਸਥਿਰ ਤਾਪਮਾਨ ’ਤੇ ਕਿਸੇ ਕੰਡਕਟਰ ਵਿੱਚੋਂ ਲੰਘਦਾ ਕਰੰਟ ($I$) ਉਸਦੇ ਸਿਰਿਆਂ ਵਿਚਕਾਰ ਲਗਾਈ ਵੋਲਟੇਜ ($V$) ਦੇ ਸਿੱਧਾ ਅਨੁਪਾਤੀ ਹੁੰਦਾ ਹੈ: $V = I \\cdot R$। ਸੂਖਮ ਪੱਧਰ ’ਤੇ ਇਹ ਬਿਜਲਈ ਖੇਤਰ ਅਤੇ ਇਲੈਕਟ੍ਰੋਨਾਂ ਦੇ ਡ੍ਰਿਫਟ ਵੇਗ ($J = \\sigma E$) ਵਿਚਕਾਰਲਾ ਸੰਬੰਧ ਹੈ।'
  },
  {
    id: 'ohms-vi-characteristics-linearity',
    stageId: 'STAGE_0_FOUNDATIONS',
    chapterId: 'CH_5_OHMS_LAW',
    level: 'LEVEL_1_FOUNDATIONS',
    depthClassification: 'CORE',
    moduleTitle: "Chapter 5: Ohm's Law & V-I Characteristic Analysis",
    title: 'V-I Characteristics, Dynamic vs. Static Resistance & 4-Quadrant Linearity',
    shortDescription: 'Master graphical V-I plane analysis: linear ohmic slopes, 4-quadrant passive/active operation, static (chordal) DC resistance ($R_{\\text{DC}} = V/I$) versus dynamic (small-signal) AC resistance ($r_d = dv/di$), and negative resistance phenomena.',
    estimatedMinutes: 24,
    learningObjectives: [
      'Plot and interpret current-versus-voltage ($I-V$) and voltage-versus-current ($V-I$) characteristic curves on Cartesian axes.',
      'Differentiate mathematically between Static DC Resistance ($R_{\\text{static}} = V/I$) and Dynamic AC Resistance ($r_{\\text{dynamic}} = dv/di$).',
      'Classify components across the 4 quadrants of the V-I plane (passive dissipators in Q1/Q3 vs active power generators in Q2/Q4).',
      'Explain the physical concept and circuit utility of Negative Differential Resistance (NDR) in tunnel diodes and arc discharge tubes.'
    ],
    prerequisites: ['ohms-law-constitutive-model', 'ch2-power'],
    whyItMatters: 'All active semiconductor devices (diodes, BJTs, MOSFETs) are non-linear; attempting to analyze an amplifier using static DC resistance rather than dynamic small-signal resistance $r_d$ results in completely erroneous gain and bandwidth predictions.',
    intuitionAnalogy: 'Think of driving a car up a curved mountain road: Your overall elevation divided by total distance traveled from start is your average slope (Static Resistance $R_{\\text{DC}}$). The instantaneous steepness of the road beneath your tires right now is your local slope (Dynamic Resistance $r_d = dv/di$). On a straight ramp (an ohmic resistor), both slopes are identical; on a curved hill (a diode), they are completely different.',
    microscopicPhysics: 'In linear conductors, electron scattering rate is independent of field strength, yielding a straight line $I-V$ curve. In quantum semiconductors, tunneling and barrier lowering cause carrier injection to scale exponentially with voltage ($I = I_s (e^{qV/k_B T} - 1)$), producing a curved $I-V$ characteristic where local slope $dI/dV$ varies by orders of magnitude.',
    formalDefinition: 'A V-I Characteristic is a graphical curve plotted on Cartesian coordinates showing the relationship between current flowing through a component and the voltage drop across its terminals. Static Resistance is $R_{\\text{DC}} = V/I$; Dynamic (or Differential) Resistance is $r_d = \\left( \\frac{dI}{dV} \\right)^{-1} = \\frac{dv}{di}$.',
    coreTheory: 'Linear Ohmic Resistors: Exhibit a straight line passing through the origin $(0,0)$. Slope of $I$ vs $V$ graph is conductance $G = 1/R = \\Delta I / \\Delta V$. 4-Quadrant Analysis: (1) Quadrant 1 ($V>0, I>0$): Power $P = VI > 0$ (Passively absorbs energy); (2) Quadrant 3 ($V<0, I<0$): Power $P = (-V)(-I) > 0$ (Passively absorbs energy with reversed polarity); (3) Quadrant 2 ($V<0, I>0$) & Quadrant 4 ($V>0, I<0$): Power $P = VI < 0$ (Actively delivers power as a source or generator). Dynamic Resistance: For non-linear devices, small-signal AC resistance is the inverse of the tangent line slope at the DC operating point $Q$: $r_d = dv / di$. Negative Differential Resistance (NDR): Where slope $dv/di < 0$, increasing voltage causes current to decrease (used to build RF oscillators in Gunn diodes and Tunnel diodes).',
    mathematicalModel: [
      {
        id: 'eq-dynamic-resistance-derivative',
        name: 'Dynamic (Differential) Resistance Formula',
        latex: 'r_d = \\frac{dv}{di} = \\lim_{\\Delta I \\to 0} \\frac{\\Delta V}{\\Delta I} = \\left( \\left. \\frac{dI}{dV} \\right|_{V_Q} \\right)^{-1}',
        plain: 'r_d = dv / di = 1 / (dI / dV)',
        variables: [
          { symbol: 'r_d', meaning: 'Dynamic / Small-Signal Differential Resistance', unit: 'Ohms (Ω)' },
          { symbol: 'v', meaning: 'Instantaneous Terminal Voltage', unit: 'Volts (V)' },
          { symbol: 'i', meaning: 'Instantaneous Terminal Current', unit: 'Amperes (A)' },
          { symbol: 'V_Q', meaning: 'DC Quiescent Operating Bias Point', unit: 'Volts (V)' }
        ],
        workedSubstitution: 'For a forward-biased silicon diode at I_Q = 2.0 mA: Shockley relation dI/dV = I_Q / V_T = 0.002 A / 0.026 V = 0.0769 S => r_d = 1 / 0.0769 = 13.0 Ω (Notice: Static resistance is R_DC = 0.70 V / 0.002 A = 350 Ω, while dynamic resistance is only 13.0 Ω!)',
        result: 'r_d = 13.0 Ω (Dynamic Resistance at 2 mA Bias)'
      }
    ],
    derivationSteps: [
      'Expand the non-linear terminal voltage function $v(i)$ as a Taylor series around the DC operating bias point $(I_Q, V_Q)$: $v(I_Q + \\Delta i) = v(I_Q) + \\left.\\frac{dv}{di}\\right|_{I_Q} \\Delta i + \\frac{1}{2} \\left.\\frac{d^2 v}{di^2}\\right|_{I_Q} (\\Delta i)^2 + \\dots$.',
      'For small-signal variations where $\\Delta i \\ll I_Q$, neglect higher-order non-linear terms.',
      'Subtract the DC quiescent voltage $V_Q = v(I_Q)$ from both sides: $\\Delta v \\approx \\left.\\frac{dv}{di}\\right|_{I_Q} \\Delta i$.',
      'Define dynamic small-signal resistance as the ratio of AC voltage to AC current: $r_d = \\Delta v / \\Delta i = \\left.\\frac{dv}{di}\\right|_{I_Q}$.'
    ],
    assumptions: ['Small-signal perturbation around stable DC operating point', 'Thermal equilibrium at bias point'],
    workedExample: {
      problemStatement: 'A 5.6V Zener diode operating in reverse breakdown has the following measured V-I points: At $I_1 = 5.0\\text{ mA}$, $V_1 = 5.60\\text{ V}$. At $I_2 = 25.0\\text{ mA}$, $V_2 = 5.72\\text{ V}$. (a) Calculate the Static DC Resistance $R_{\\text{DC}}$ at both operating points. (b) Calculate the Dynamic Zener Impedance $Z_z = r_d = \\Delta V / \\Delta I$. (c) If power supply ripple causes a $\\Delta I = 2.0\\text{ mA}$ current ripple through the Zener, calculate the resulting output voltage ripple $\\Delta V_{\\text{ripple}}$.',
      givenValues: {
        'Point 1': 'V1 = 5.60 V, I1 = 5.0 mA (0.0050 A)',
        'Point 2': 'V2 = 5.72 V, I2 = 25.0 mA (0.0250 A)',
        'Current Ripple (ΔI)': '2.0 mA (0.0020 A)'
      },
      stepByStepSolution: [
        'Step 1: Calculate Static Resistance at Point 1: R_DC1 = V1 / I1 = 5.60 V / 0.0050 A = 1,120 Ω (1.12 kΩ).',
        'Step 2: Calculate Static Resistance at Point 2: R_DC2 = V2 / I2 = 5.72 V / 0.0250 A = 228.8 Ω.',
        'Step 3: Calculate Dynamic Resistance (Zener Impedance): r_d = (V2 - V1) / (I2 - I1) = (5.72 V - 5.60 V) / (0.025 A - 0.005 A) = 0.12 V / 0.020 A = 6.00 Ω.',
        'Step 4: Analyze significance: The static resistance changes wildly (1120 Ω down to 228 Ω), but the dynamic resistance is constant at only 6.0 Ω!',
        'Step 5: Calculate output ripple voltage: ΔV_ripple = ΔI · r_d = 0.0020 A · 6.00 Ω = 0.012 Volts = 12.0 mV_peak.',
        'Step 6: Sign convention: The Zener is reverse-biased, so with signed terminal voltages these points would be written −5.60 V and −5.72 V. This example works with magnitudes in reverse breakdown (as does the |V| axis of the companion diagram), so every voltage and current above is a magnitude.'
      ],
      finalAnswer: 'R_DC1 = 1120 Ω; R_DC2 = 229 Ω; Dynamic Resistance r_d = 6.00 Ω; Output Voltage Ripple = 12.0 mV'
    },
    circuitDiagram: {
      title: 'V-I Characteristics: Linear Resistor vs. Non-Linear Diode & Quadrants',
      circuitId: 'vi-curve-characteristics-graph',
      type: 'SCHEMATIC',
      asciiDiagram: `                             Current I (mA)
                                   ^
                     Quadrant 2    |    Quadrant 1 (Passively Absorbs Power)
                   (Active Source) |           / (Linear Resistor: Slope = 1/R)
                                   |          /
                                   |         /   ..-'' (Non-linear Diode: Exponential)
                                   |        / .-'
       ----------------------------+-------+------------------------------> Voltage V (Volts)
                                   |      /  0.7V Knee
                                  /|     /
                                 / |    /
                     Quadrant 3 /  |   Quadrant 4 (Active Source)
                   (Passive Rev)|
                                v`,
      schematicNodes: ['Quadrant 1 (+V, +I)', 'Quadrant 2 (-V, +I)', 'Quadrant 3 (-V, -I)', 'Quadrant 4 (+V, -I)'],
      diagramExplanation: {
        whatItRepresents: 'V-I Cartesian plane comparing a linear ohmic resistor against an exponential non-linear diode.',
        keyParts: ['Linear Resistor Line (passes through origin)', 'Diode Exponential Turn-on Curve (0.7V knee)', 'Quadrant 1/3 (Passive dissipation)', 'Quadrant 2/4 (Active generation)'],
        signalRelationships: 'For the resistor, slope is constant ($1/R$). For the diode, slope increases dramatically above 0.7V.',
        whatToNotice: 'A purely passive resistor operates exclusively in Quadrants 1 and 3, meaning power $P = VI$ is always positive.',
        commonMistake: 'Confusing the static ratio $V/I$ with the dynamic tangent slope $dv/di$ on a curved characteristic.'
      }
    },
    visuals: [
      {
        id: "ch5-l02-v1",
        kind: "PHOTO",
        placement: "INTRO",
        title: "The instrument that draws this lesson",
        caption: "A Tektronix transistor curve tracer: it sweeps voltage, measures current, and paints the V–I characteristic directly on its screen. Everything in this lesson is a picture this machine draws.",
        photo: {
          src: "/photos/ch5-l02-curve-tracer.jpg",
          alt: "The instrument that draws this lesson",
          fileName: "Transistor curve tracer detail1.jpg",
          credit: "Vincent de Groot - http://www.videgro.net",
          license: "CC BY-SA 4.0",
          licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:Transistor_curve_tracer_detail1.jpg",
        },
      },
      {
        id: "ch5-l02-v2",
        kind: "DIAGRAM",
        placement: "THEORY",
        title: "Reading the V–I plane",
        caption: "A resistor is a straight line through the origin with slope 1/R, living only in the passive quadrants. A diode bends away exponentially after its 0.7 V knee. The shape of the curve is the device's identity card.",
        primary: true,
        diagramId: "ch5-d-vi-quadrants",
      },
      {
        id: "ch5-l02-v3",
        kind: "PROCESS",
        placement: "MECHANISM",
        title: "Static versus dynamic resistance",
        caption: "On the Zener's breakdown curve, static resistance V/I falls from 1120 Ω to 229 Ω between the two measured points, while the dynamic slope ΔV/ΔI between them is only 6 Ω. Small signals feel the slope, not the ratio.",
        diagramId: "ch5-p-static-vs-dynamic",
      },
      {
        id: "ch5-l02-v4",
        kind: "PHOTO",
        placement: "APPLICATION",
        title: "A Zener diode, up close",
        caption: "A 1N829 temperature-compensated reference diode, up close: a 6.2 V class part (V_Z 5.9–6.5 V at its 7.5 mA test current; dynamic impedance Z_ZT 15 Ω max) prized for its near-zero temperature coefficient. It belongs to the same reference-diode family this lesson discusses, but it is not the 5.6 V device of the worked example — that example stands on its own stated values.",
        photo: {
          src: "/photos/ch5-l02-zener-led.jpg",
          alt: "A Zener diode, up close",
          fileName: "1N829 Zener Diode.jpg",
          credit: "Mister rf",
          license: "CC BY-SA 4.0",
          licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:1N829_Zener_Diode.jpg",
        },
      },
    ],
    practicalInterpretation: [
      'Zener Voltage Regulators: A Zener diode in reverse breakdown has a very steep $I-V$ curve ($dI/dV$ is huge), meaning its dynamic resistance $r_z = dv/di$ is tiny (typically 2 Ω to 10 Ω). This allows the Zener to absorb large current swings while maintaining a nearly rock-solid reference voltage.',
      'Small-Signal Transistor Modeling: In amplifier design, transistors are biased at a DC $Q$-point, and dynamic resistance $r_e = 26\\text{ mV} / I_E$ determines input impedance and AC gain.'
    ],
    measurementProcedure: {
      tool: 'OSCILLOSCOPE',
      steps: [
        'Set oscilloscope to X-Y Mode (Lissajous curve tracer configuration).',
        'Connect Function Generator (low frequency AC sine wave, 100 Hz) across component under test in series with a 1.0 kΩ sense resistor.',
        'Connect CH1 (X-axis) across component to measure voltage $V(t)$.',
        'Connect CH2 (Y-axis) across 1.0 kΩ sense resistor to measure current $I(t) = V_{\\text{sense}} / 1000$.',
        'Observe the real-time continuous $V-I$ characteristic curve trace directly on the oscilloscope screen.'
      ],
      expectedReading: 'Linear resistor produces a straight diagonal line; diode produces flat line with sharp upward bend at 0.7V.',
      safetyPrecautions: ['Ensure function generator output current limit does not exceed diode maximum forward rating.']
    },
    commonMisconceptions: [
      {
        misconception: 'If a diode conducts 10 mA at 0.7V, its resistance in an AC small-signal amplifier is R = 0.7V / 0.01A = 70 Ω.',
        scientificReality: '70 Ω is the STATIC DC resistance ($R_{\\text{DC}}$). The small-signal AC dynamic resistance is $r_d = V_T / I_D = 26\\text{ mV} / 10\\text{ mA} = 2.6\\ \\Omega$ — which is 27 times smaller than the static resistance!'
      }
    ],
    troubleshootingMatrix: [
      {
        symptom: 'Small-signal audio amplifier has 20 dB less gain than calculated in simulation',
        probableCause: 'Engineer used static DC resistance $V_E / I_E$ instead of dynamic small-signal emitter resistance $r_e = 26\\text{ mV} / I_E$ in gain formula $A_v = -R_C / (r_e + R_E)$',
        diagnosticCheck: 'Verify small-signal transistor model parameters at operating DC bias current',
        remedy: 'Recalculate AC gain using dynamic resistance $r_e$'
      }
    ],
    hardwareApplication: 'Curve tracer test equipment, Zener shunt regulators, semiconductor device characterization, and RF amplifier biasing.',
    practiceQuestions: [
      {
        id: 'q-ohm-02',
        question: 'On an $I-V$ characteristic curve (Current on Y-axis, Voltage on X-axis), what does the slope of the tangent line at any point represent?',
        options: [
          'Static DC Resistance ($R_{\\text{DC}}$)',
          'Dynamic AC Conductance ($g_d = dI/dV = 1 / r_d$)',
          'Total Electrical Energy',
          'Capacitive Reactance'
        ],
        correctOptionIndex: 1,
        explanation: 'Because current is on the vertical axis (Y) and voltage is on the horizontal axis (X), the slope is $\\Delta I / \\Delta V = dI/dV$, which is the Dynamic Conductance ($g_d = 1 / r_d$). Dynamic resistance is the reciprocal of this slope ($r_d = dV/dI$).',
        hint: 'Slope is $\\Delta Y / \\Delta X = \\Delta I / \\Delta V$.'
      }
    ],
    masteryCheck: {
      prompt: 'Explain the difference between Static DC Resistance ($R_{\\text{DC}} = V/I$) and Dynamic Differential Resistance ($r_d = dv/di$), providing a concrete example of a non-linear component where the two values differ by more than 10x.',
      rubricCriteria: [
        'Defines Static Resistance as the total DC voltage divided by total DC current at an operating point ($R_{\\text{DC}} = V_Q / I_Q$).',
        'Defines Dynamic Resistance as the derivative or local slope of the V-I curve at the operating point ($r_d = dv/di$).',
        'Provides diode example: At $I_D = 10\\text{ mA}$ ($V_D = 0.70\\text{ V}$), $R_{\\text{DC}} = 0.70\\text{ V} / 0.010\\text{ A} = 70\\ \\Omega$, whereas dynamic resistance is $r_d = V_T / I_D = 26\\text{ mV} / 10\\text{ mA} = 2.6\\ \\Omega$ (a 27x difference).',
        'Concludes that static resistance governs DC bias power while dynamic resistance dictates AC signal attenuation and amplification.'
      ]
    },
    bookReferences: [
      {
        bookId: 'art-of-electronics',
        bookTitle: 'The Art of Electronics (3rd Edition)',
        author: 'Horowitz & Hill',
        chapter: 'Chapter 1: Foundations',
        pageNumber: 12,
        sectionTitle: '1.3 Dynamic Resistance and Small Signals'
      }
    ],
    punjabiSummary: 'V-I ਵਿਸ਼ੇਸ਼ਤਾਵਾਂ ਅਤੇ ਡਾਇਨਾਮਿਕ ਰਸਿਸਟੈਂਸ (V-I Characteristics): ਇੱਕ ਲੀਨੀਅਰ ਰਸਿਸਟਰ ਦਾ V-I ਗ੍ਰਾਫ ਸਿੱਧੀ ਰੇਖਾ ਹੁੰਦਾ ਹੈ ਜਿਸਦੀ ਸਲੋਪ ਕੰਡਕਟੈਂਸ ($1/R$) ਹੁੰਦੀ ਹੈ। ਡਾਇਓਡ ਵਰਗੇ ਗੈਰ-ਲੀਨੀਅਰ ਯੰਤਰਾਂ ਵਿੱਚ ਸਥਿਰ ਰਸਿਸਟੈਂਸ ($R_{\\text{DC}} = V/I$) ਅਤੇ ਡਾਇਨਾਮਿਕ ਰਸਿਸਟੈਂਸ ($r_d = dv/di$) ਬਹੁਤ ਵੱਖਰੇ ਹੁੰਦੇ ਹਨ। ਛੋਟੇ AC ਸਿਗਨਲਾਂ ਲਈ ਹਮੇਸ਼ਾ ਡਾਇਨਾਮਿਕ ਰਸਿਸਟੈਂਸ ਵਰਤੀ ਜਾਂਦੀ ਹੈ।'
  },
  {
    id: 'ohms-non-ohmic-devices',
    stageId: 'STAGE_0_FOUNDATIONS',
    chapterId: 'CH_5_OHMS_LAW',
    level: 'LEVEL_1_FOUNDATIONS',
    depthClassification: 'CORE',
    moduleTitle: "Chapter 5: Ohm's Law & V-I Characteristic Analysis",
    title: 'Non-Ohmic Devices: Diodes, Incandescent Filaments, Thermistors & Varistors',
    shortDescription: 'Master the physics and behavior of non-ohmic devices where resistance varies with voltage, current, temperature, or light: PN junction diodes, incandescent tungsten filaments, NTC/PTC thermistors, and Metal Oxide Varistors (MOVs).',
    estimatedMinutes: 24,
    learningObjectives: [
      'Define a non-ohmic device and explain why Ohm’s Law cannot predict its global terminal behavior.',
      'Analyze the non-linear temperature-dependent V-I curve of an incandescent tungsten filament lamp.',
      'Explain the exponential V-I relationship of semiconductor PN junctions using the Shockley diode equation.',
      'Differentiate between Negative Temperature Coefficient (NTC) and Positive Temperature Coefficient (PTC) thermistors and their applications in surge limiting and resettable fuses.',
      'Explain how Metal Oxide Varistors (MOVs) clamp high-voltage lightning surges through non-linear grain boundary conduction.'
    ],
    prerequisites: ['ohms-law-constitutive-model', 'ohms-vi-characteristics-linearity', 'ch2-conductance'],
    whyItMatters: 'Power supplies, surge protectors, temperature sensors, and motor starters all rely entirely on non-ohmic devices; treating them as constant resistors leads to catastrophic calculation errors and hardware failure.',
    intuitionAnalogy: 'Think of an ohmic resistor like a fixed rigid door that lets air through in direct proportion to wind pressure. A non-ohmic device is like a spring-loaded pressure relief valve (a diode) that stays 100% closed until pressure reaches a threshold, or an automatic louvre that closes tighter as the room heats up (a PTC thermistor).',
    microscopicPhysics: 'In semiconductor diodes, applied forward voltage shrinks the electrostatic depletion barrier $V_{\\text{bi}}$, allowing majority carriers to diffuse across the junction exponentially by Maxwell-Boltzmann statistics: $I = I_s \\left( e^{qV / \\eta k_B T} - 1 \\right)$. In MOVs, microscopic zinc oxide (ZnO) grains form back-to-back Schottky barrier junctions that switch from mega-ohms to a strongly conducting state when the electric field exceeds the breakdown threshold ($E > 300\\text{ V/mm}$).',
    formalDefinition: 'A Non-Ohmic Device is any electrical circuit element whose V-I characteristic curve is non-linear, meaning its static resistance $R = V/I$ is not constant and varies as a function of applied voltage, current, temperature, magnetic field, or radiant illumination.',
    coreTheory: 'Survey of Non-Ohmic Devices: (1) Incandescent Tungsten Filament: Cold resistance is very low (e.g. 10 Ω); when powered, filament heats to 2500°C, increasing resistance by 10x to 15x (150 Ω) due to intense lattice phonon scattering. Results in a 10x inrush current spike at turn-on; (2) Semiconductor PN Junction Diode: Exponential turn-on at forward knee voltage ($V_F \\approx 0.7\\text{ V}$ for Silicon, $0.3\\text{ V}$ for Schottky); (3) NTC Thermistor (Negative Temp Coefficient): Made of metal oxide ceramics; resistance DROPS exponentially with temperature: $R(T) = R_0 e^{\\beta (1/T - 1/T_0)}$ (used as inrush current limiters); (4) PTC Thermistor (Positive Temp Coefficient): Resistance surges exponentially by 10,000x at Curie transition temperature (used as self-resetting Polymeric PTC fuses); (5) MOV (Metal Oxide Varistor): Symmetric bi-directional surge clamp governed by $I = k \\cdot V^\\alpha$ where non-linearity exponent $\\alpha \\approx 30$ to $50$.',
    mathematicalModel: [
      {
        id: 'eq-shockley-diode-equation',
        name: 'Shockley Diode Non-Ohmic V-I Characteristic Formula',
        latex: 'I_D = I_S \\cdot \\left( e^{\\frac{V_D}{\\eta V_T}} - 1 \\right) \\quad , \\quad V_T = \\frac{k_B T}{q} \\approx 25.86\\text{ mV at } 300\\text{ K}',
        plain: 'I_D = I_S * (exp(V_D / (eta * V_T)) - 1)',
        variables: [
          { symbol: 'I_D', meaning: 'Diode Forward Current', unit: 'Amperes (A)' },
          { symbol: 'I_S', meaning: 'Reverse Saturation Leakage Current', unit: 'Amperes (typically 10^-14 to 10^-9 A)' },
          { symbol: 'V_D', meaning: 'Voltage Applied Across Diode Junction', unit: 'Volts (V)' },
          { symbol: '\\eta', meaning: 'Ideality Factor', unit: 'Dimensionless (1.0 to 2.0)' },
          { symbol: 'V_T', meaning: 'Thermal Voltage ($k_B T / q$)', unit: 'Volts (≈ 26 mV at 25°C)' }
        ],
        workedSubstitution: 'I_S = 1.0e-12 A (1 pA), eta = 1.0, V_T = 0.026 V. At V_D = 0.65 V => I_D = 1e-12 * (exp(0.65 / 0.026) - 1) = 1e-12 * exp(25) = 1e-12 * 7.20e10 = 0.0720 A = 72.0 mA',
        result: 'I_D = 72.0 mA at 0.65 V'
      }
    ],
    derivationSteps: [
      'In a PN junction at equilibrium, a built-in potential barrier $V_{\\text{bi}}$ prevents majority carriers from diffusing across the junction.',
      'Applying forward bias $V_D$ reduces the potential barrier to $(V_{\\text{bi}} - V_D)$.',
      'The number of electrons with sufficient thermal kinetic energy to overcome the lowered barrier scales exponentially according to the Boltzmann factor: $N \\propto e^{-(q(V_{\\text{bi}} - V_D)) / k_B T} = e^{-q V_{\\text{bi}} / k_B T} \\cdot e^{q V_D / k_B T}$.',
      'Subtracting the small reverse thermal generation leakage current $I_S$ yields the Shockley equation: $I_D = I_S (e^{q V_D / k_B T} - 1)$.'
    ],
    assumptions: ['Low-level injection regime', 'Constant junction temperature (isothermal)'],
    workedExample: {
      problemStatement: 'An incandescent 120V, 60W lightbulb uses a tungsten filament. (a) Calculate the hot steady-state operating resistance $R_{\\text{hot}}$ and steady-state current $I_{\\text{hot}}$ when powered at 120V. (b) If the cold filament resistance at room temperature ($20^\\circ\\text{C}$) is measured with a multimeter to be $R_{\\text{cold}} = 18.0\\ \\Omega$, calculate the initial inrush turn-on current $I_{\\text{inrush}}$ at the instant the wall switch is closed. (c) Calculate the ratio of inrush current to steady-state current.',
      givenValues: {
        'Nominal Rated Voltage (V_rated)': '120.0 V',
        'Nominal Rated Power (P_rated)': '60.0 W',
        'Measured Cold Resistance (R_cold)': '18.0 Ω'
      },
      stepByStepSolution: [
        'Step 1: Calculate hot steady-state current: I_hot = P / V = 60.0 W / 120.0 V = 0.500 Amperes (500 mA).',
        'Step 2: Calculate hot operating resistance: R_hot = V / I_hot = 120.0 V / 0.500 A = 240.0 Ω.',
        'Step 3: Calculate initial inrush current at the instant of switch closure (when filament is cold): I_inrush = V_RMS / R_cold = 120.0 V / 18.0 Ω = 6.667 Amperes (RMS basis: 120 V is the RMS rating, not the peak).',
        'Step 4: Compute peak AC inrush current (if closed at AC peak V_peak = 120 · sqrt(2) = 170V): I_peak = 170 V / 18.0 Ω = 9.44 Amperes.',
        'Step 5: Compute inrush ratio: Ratio = I_inrush / I_hot = 6.67 A / 0.50 A = 13.3x steady-state current!',
        'Step 6: Engineering consequence: Lightbulbs almost always burn out at the exact instant of turn-on because the 13x inrush current creates massive mechanical and thermal shock on thin filament crystal grains.'
      ],
      finalAnswer: 'R_hot = 240 Ω; R_cold = 18.0 Ω; Steady Current = 0.50 A; Inrush Current = 6.67 A (13.3x surge at switch-on)'
    },
    circuitDiagram: {
      title: 'V-I Characteristics of Classic Non-Ohmic Electronic Devices',
      circuitId: 'non-ohmic-device-curves-diagram',
      type: 'SCHEMATIC',
      asciiDiagram: `  (A) TUNGSTEN FILAMENT LAMP:            (B) PN JUNCTION DIODE:
      Current I                              Current I
         ^     .---' (Slope flattens as         ^            / (Steep exponential
         |   .'       filament heats up)        |           /   turn-on above 0.7V)
         |  /                                   |          /
         | / (Cold: Steep low resistance)       |         /
         +------------------------> V           +--------+-------------> V
                                                         0.7V Knee

  (C) METAL OXIDE VARISTOR (MOV):        (D) NTC INRUSH THERMISTOR:
      Current I                              Resistance R
         ^           | (Clamps sharply at       ^
         |           |  breakdown voltage)      | \\  (Resistance drops
         +-----------+------------> V           |  \\  exponentially with temp)
        -V_clamp     +V_clamp                   +----------------------> Temp T`,
      schematicNodes: ['Tungsten Lamp Curve', 'Diode Forward Curve', 'MOV Clamping Curve', 'NTC Thermistor Curve'],
      diagramExplanation: {
        whatItRepresents: 'Characteristic curves of four essential non-ohmic components.',
        keyParts: ['Tungsten Positive TCR Bending', 'Diode Exponential Threshold', 'MOV Symmetric Voltage Clamping', 'NTC Thermal Resistance Collapse'],
        signalRelationships: 'In tungsten, slope decreases ($R$ increases) with voltage; in diodes and MOVs, slope increases ($R$ decreases) with voltage.',
        whatToNotice: 'Unlike linear resistors, none of these devices can be described by a single constant resistance value.',
        commonMistake: 'Attempting to calculate LED current by simply dividing supply voltage by a fixed resistance value.'
      }
    },
    visuals: [
      {
        id: "ch5-l03-v1",
        kind: "PHOTO",
        placement: "INTRO",
        title: "The original non-ohmic device",
        caption: "A tungsten filament glowing white-hot. Cold, it measures 18 Ω; at full brightness its resistance has climbed to 240 Ω. The lamp on your ceiling breaks Ohm's law every time you switch it on.",
        photo: {
          src: "/photos/ch5-l03-filament.jpg",
          alt: "The original non-ohmic device",
          fileName: "Close-up light bulb filament 2.JPG",
          credit: "domdomegg",
          license: "CC BY 4.0",
          licenseUrl: "https://creativecommons.org/licenses/by/4.0",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:Close-up_light_bulb_filament_2.JPG",
        },
      },
      {
        id: "ch5-l03-v2",
        kind: "DIAGRAM",
        placement: "THEORY",
        title: "Four curves that bend",
        caption: "Filament, diode, varistor and NTC thermistor: each has a characteristic that no single resistance can describe. Tungsten's slope falls as it heats; the diode's explodes after 0.7 V; the MOV clamps symmetrically; the NTC collapses with temperature.",
        primary: true,
        diagramId: "ch5-d-nonohmic-curves",
      },
      {
        id: "ch5-l03-v3",
        kind: "PROCESS",
        placement: "MECHANISM",
        title: "Anatomy of an inrush",
        caption: "At switch-on the cold 18 Ω filament draws 6.7 A; within a fraction of a second it heats, its resistance rises thirteen-fold, and current settles to 0.50 A. Switches, fuses and dimmers are all designed around this brief violence.",
        diagramId: "ch5-p-inrush-timeline",
      },
      {
        id: "ch5-l03-v4",
        kind: "PHOTO",
        placement: "APPLICATION",
        title: "A varistor waiting for a surge",
        caption: "This blue disc is a metal-oxide varistor: near-invisible in normal operation, it turns sharply conductive when voltage exceeds its clamp level, eating lightning and switching surges to protect everything downstream.",
        photo: {
          src: "/photos/ch5-l03-varistor.jpg",
          alt: "A varistor waiting for a surge",
          fileName: "Varistor S14K385 photo.jpg",
          credit: "Michael Schmid",
          license: "CC BY-SA 3.0",
          licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:Varistor_S14K385_photo.jpg",
        },
      },
    ],
    practicalInterpretation: [
      'NTC Inrush Limiters: Placed in series with AC mains inputs of switch-mode power supplies. When cold (25°C), high resistance (e.g. 10 Ω) limits capacitor charging surge current. Within seconds, continuous operating current heats the NTC to 120°C, dropping its resistance to 0.2 Ω and restoring high efficiency.',
      'MOV Surge Suppressors: Connected across 120V/230V AC lines. In normal operation ($V < 300\\text{V}$), MOV resistance is > 10 MΩ (draws < 30 µA). During a 2,000V lightning spike, the MOV’s dynamic resistance falls sharply within nanoseconds once it conducts, clamping the voltage and absorbing the surge energy — with no fixed sub-ohm clamping resistance (a real part’s clamping voltage is read from its datasheet at the stated surge current).'
    ],
    measurementProcedure: {
      tool: 'DMM',
      steps: [
        'To demonstrate non-ohmic filament behavior: Measure cold resistance of a 12V automotive bulb with a DMM ($R_{\\text{cold}} \\approx 0.8\\ \\Omega$).',
        'Power the bulb from a 12.0V DC bench supply and record DC current ($I_{\\text{hot}} \\approx 1.5\\text{ A}$).',
        'Calculate hot resistance $R_{\\text{hot}} = 12.0\\text{ V} / 1.5\\text{ A} = 8.0\\ \\Omega$.',
        'Observe that hot resistance is 10x higher than cold resistance due to positive thermal coefficient of tungsten.'
      ],
      expectedReading: 'Hot resistance is 8x to 12x higher than cold un-powered resistance.',
      safetyPrecautions: ['Filament bulbs become extremely hot during operation; do not touch glass envelope.', 'Mains safety: The MOVs and NTC limiters in this lesson sit across or in series with mains-derived rails (120 V/230 V AC) — mains voltage can kill. Do not open, build or probe mains-connected equipment as a beginner bench experiment; study these surge circuits on paper and in simulation, and, as with the high-voltage circuits of Chapter 4, verify bleeder discharge before touching any high-voltage bus.']
    },
    commonMisconceptions: [
      {
        misconception: 'If a 12V 12W lightbulb has a cold resistance of 1 ohm, connecting it to 12V will draw 12 Amps continuously.',
        scientificReality: 'It draws 12 Amps for only the first 5 milliseconds (inrush period). As the tungsten heats up to 2500°C, its resistance increases to 12 ohms, settling to a steady-state current of exactly 1.0 Amp.'
      }
    ],
    troubleshootingMatrix: [
      {
        symptom: 'AC mains circuit breaker trips instantly whenever a large power amplifier is switched ON, but the amplifier is not damaged',
        probableCause: 'High inrush charging current of large toroidal transformer and filter capacitor bank tripping the breaker magnetic trip threshold',
        diagnosticCheck: 'Measure turn-on current spike with an oscilloscope and current clamp probe',
        remedy: 'Install an NTC inrush current limiter or a soft-start relay circuit on the AC line'
      }
    ],
    hardwareApplication: 'AC power line surge protection (MOVs), switch-mode power supply inrush limiting (NTCs), temperature instrumentation (RTDs/thermistors), and solid-state lighting (LEDs).',
    practiceQuestions: [
      {
        id: 'q-ohm-03',
        question: 'How does the electrical resistance of a Negative Temperature Coefficient (NTC) thermistor change as its temperature increases?',
        options: [
          'Resistance increases linearly.',
          'Resistance remains strictly constant.',
          'Resistance decreases non-linearly.',
          'Resistance becomes infinite.'
        ],
        correctOptionIndex: 2,
        explanation: 'In an NTC (Negative Temperature Coefficient) thermistor, increasing temperature excites thermal electron-hole pairs across the semiconductor bandgap, increasing carrier density and causing electrical resistance to decrease exponentially.',
        hint: 'Negative coefficient means resistance and temperature move in opposite directions.'
      }
    ],
    masteryCheck: {
      prompt: 'Explain why an incandescent lightbulb is non-ohmic, deriving its cold vs hot resistance and explaining why bulbs almost always fail at the exact moment the light switch is turned ON.',
      rubricCriteria: [
        'Explains that tungsten metal has a large positive temperature coefficient of resistance (TCR), causing resistance to increase by 10x-15x between room temperature (300K) and operating temperature (2800K).',
        'Calculates cold resistance vs hot resistance, showing that initial turn-on current is 10x-15x higher than steady-state current.',
        'Explains that this massive inrush current surge creates severe thermal gradient stress and Lorentz magnetic forces on thin, oxidized crystalline boundaries of the filament, causing mechanical rupture and burnout at switch-on.'
      ]
    },
    bookReferences: [
      {
        bookId: 'practical-electronics-for-inventors',
        bookTitle: 'Practical Electronics for Inventors (4th Edition)',
        author: 'Scherz & Monk',
        chapter: 'Chapter 3: Resistors',
        pageNumber: 250,
        sectionTitle: '3.5 Non-Linear and Variable Resistors'
      }
    ],
    punjabiSummary: 'ਗੈਰ-ਓਹਮਿਕ ਯੰਤਰ (Non-Ohmic Devices): ਉਹ ਯੰਤਰ ਜਿਨ੍ਹਾਂ ਦਾ ਰਸਿਸਟੈਂਸ ਵੋਲਟੇਜ ਜਾਂ ਤਾਪਮਾਨ ਨਾਲ ਬਦਲਦਾ ਰਹਿੰਦਾ ਹੈ, ਗੈਰ-ਓਹਮਿਕ ਕਹਾਉਂਦੇ ਹਨ (ਜਿਵੇਂ ਡਾਇਓਡ, ਬੱਲਬ ਦਾ ਫਿਲਾਮੈਂਟ, ਥਰਮਿਸਟਰ, ਅਤੇ ਵੈਰੀਸਟਰ MOV)। ਬੱਲਬ ਦਾ ਠੰਡਾ ਰਸਿਸਟੈਂਸ ਬਹੁਤ ਘੱਟ ਹੁੰਦਾ ਹੈ, ਜਿਸ ਕਾਰਨ ਸਵਿੱਚ ਆਨ ਕਰਦੇ ਹੀ 10 ਗੁਣਾ ਵੱਧ ਕਰੰਟ (Inrush Current) ਲੰਘਦਾ ਹੈ ਅਤੇ ਬੱਲਬ ਜ਼ਿਆਦਾਤਰ ਆਨ ਕਰਨ ਵੇਲੇ ਹੀ ਫਿਊਜ਼ ਹੁੰਦੇ ਹਨ।'
  },
  {
    id: 'ohms-experimental-verification',
    stageId: 'STAGE_0_FOUNDATIONS',
    chapterId: 'CH_5_OHMS_LAW',
    level: 'LEVEL_1_FOUNDATIONS',
    depthClassification: 'CORE',
    moduleTitle: "Chapter 5: Ohm's Law & V-I Characteristic Analysis",
    title: "Experimental Verification of Ohm's Law & Laboratory Data Regression",
    shortDescription: 'Master the rigorous scientific laboratory procedure for verifying Ohm’s Law: 4-quadrant precision power supply sweep, simultaneous DMM measurement, linear least-squares regression ($R = \\Delta V / \\Delta I$), and error analysis.',
    estimatedMinutes: 24,
    learningObjectives: [
      'Design a laboratory test circuit to capture simultaneous voltage-current data points across a test resistor.',
      'Construct a V-I data table and perform Linear Least-Squares Regression to calculate experimental resistance ($R_{\\text{exp}} = \\text{slope}$).',
      'Calculate the coefficient of determination ($R^2 > 0.9999$) to verify ohmic linearity.',
      'Quantify experimental error sources including ammeter burden voltage, voltmeter loading, lead resistance, and Joule self-heating thermal drift.'
    ],
    prerequisites: ['ohms-law-constitutive-model', 'ohms-vi-characteristics-linearity', 'ch2-conductance'],
    whyItMatters: 'Understanding how theoretical equations are proven on the physical test bench teaches the critical engineering difference between ideal mathematical abstractions and real-world instrument-loaded measurements.',
    intuitionAnalogy: 'Think of verifying a vehicle’s fuel efficiency: You don’t just take one snapshot; you measure fuel used across 10 different speeds (10 km/h, 20 km/h, ... 100 km/h), plot the data points on a graph, and draw a best-fit trendline to prove whether consumption scales linearly with distance.',
    microscopicPhysics: 'When voltage is stepped incrementally across an ohmic conductor under isothermal conditions, electron drift velocity scales linearly with the applied field ($v_d \\propto E$). Plotting measured $I$ versus measured $V$ produces an exact straight line passing through $(0,0)$ with correlation coefficient $R^2 \\to 1.0000$.',
    formalDefinition: 'Experimental Verification of Ohm’s Law is the empirical process of acquiring a set of synchronized $(V_k, I_k)$ data pairs across a test element over a range of excitation potentials, verifying that the ratio $V_k / I_k = R$ remains constant within experimental uncertainty limits.',
    coreTheory: 'Laboratory Verification Protocol: (1) Connect an adjustable DC power supply across a test resistor in series with a precision digital ammeter, with a digital voltmeter connected directly across the resistor terminals (4-terminal Kelvin sensing); (2) Step the power supply voltage in uniform increments (e.g. 1.0V, 2.0V, 3.0V, ... 10.0V); (3) Record the exact measured voltage $V_k$ and current $I_k$ at each step; (4) Plot $V$ on the vertical axis and $I$ on the horizontal axis; (5) Apply Linear Least-Squares Regression: Slope $m = \\frac{N \\sum (I_k V_k) - (\\sum I_k)(\\sum V_k)}{N \\sum I_k^2 - (\\sum I_k)^2} = R_{\\text{exp}}$; (6) Confirm the intercept $b \\approx 0.0\\text{ V}$ and $R^2 \\ge 0.9999$. Sources of Experimental Error: Ammeter burden voltage, voltmeter input impedance loading (10 MΩ), and resistor Joule self-heating drift if power exceeds 100 mW.',
    mathematicalModel: [
      {
        id: 'eq-linear-regression-resistance',
        name: 'Linear Least-Squares Regression Slope for Experimental Resistance (mean-centred estimator — distinct from the through-origin estimator in the derivation and the mean-of-ratios in the worked example)',
        latex: 'R_{\\text{exp}} = \\frac{\\sum_{k=1}^N (I_k - \\bar{I})(V_k - \\bar{V})}{\\sum_{k=1}^N (I_k - \\bar{I})^2} = \\frac{\\Delta V}{\\Delta I}',
        plain: 'R_exp = Sum((I_k - I_avg)*(V_k - V_avg)) / Sum((I_k - I_avg)^2)',
        variables: [
          { symbol: 'R_{\\text{exp}}', meaning: 'Experimental Best-Fit Resistance Value', unit: 'Ohms (Ω)' },
          { symbol: 'V_k', meaning: 'Measured Voltage at Step k', unit: 'Volts (V)' },
          { symbol: 'I_k', meaning: 'Measured Current at Step k', unit: 'Amperes (A)' },
          { symbol: '\\bar{V}', meaning: 'Mean Voltage across all N data points', unit: 'Volts (V)' },
          { symbol: '\\bar{I}', meaning: 'Mean Current across all N data points', unit: 'Amperes (A)' }
        ],
        workedSubstitution: 'Data set for nominal 100 Ω resistor: (1.0V, 10.1mA), (2.0V, 20.2mA), (3.0V, 30.3mA), (4.0V, 40.4mA), (5.0V, 50.5mA) => Slope Delta_V / Delta_I = (5.0 - 1.0) / (0.0505 - 0.0101) = 4.0 / 0.0404 = 99.01 Ω',
        result: 'R_exp = 99.01 Ω (100 Ω ± 1% Confirmed)'
      }
    ],
    derivationSteps: [
      'Define the linear residual error function for $N$ experimental data points: $S = \\sum_{k=1}^N (V_k - R \\cdot I_k)^2$.',
      'To minimize total squared error, differentiate with respect to $R$ and set to zero: $\\frac{dS}{dR} = -2 \\sum_{k=1}^N I_k (V_k - R \\cdot I_k) = 0$.',
      'Expand: $\\sum (I_k V_k) - R \\sum I_k^2 = 0$.',
      'Solve for optimal experimental resistance (through-origin estimator — this derivation forces the fit through (0,0), so it differs from the mean-centred least-squares slope in the model above): $R_{\\text{exp}} = \\frac{\\sum I_k V_k}{\\sum I_k^2}$.',
      'The Pearson correlation coefficient $r = \\frac{\\sum (I_k - \\bar{I})(V_k - \\bar{V})}{\\sqrt{\\sum (I_k - \\bar{I})^2 \\sum (V_k - \\bar{V})^2}}$ must equal $1.0000$ to confirm true ohmic linearity.'
    ],
    assumptions: ['Measurements taken rapidly to prevent thermal equilibrium shifts', 'Test voltages kept within resistor power rating'],
    workedExample: {
      problemStatement: 'An engineering student records the following 5 data points for an unknown resistor using bench multimeters: Point 1 (2.00 V, 4.25 mA); Point 2 (4.00 V, 8.51 mA); Point 3 (6.00 V, 12.76 mA); Point 4 (8.00 V, 17.02 mA); Point 5 (10.00 V, 21.28 mA). (a) Calculate the individual resistance $R_k = V_k / I_k$ for all 5 points. (b) Calculate the mean experimental resistance $\\bar{R}$. (c) Determine if the component is Ohmic and state the standard nominal resistor value it corresponds to.',
      givenValues: {
        'Point 1': 'V1 = 2.00 V, I1 = 0.00425 A',
        'Point 2': 'V2 = 4.00 V, I2 = 0.00851 A',
        'Point 3': 'V3 = 6.00 V, I3 = 0.01276 A',
        'Point 4': 'V4 = 8.00 V, I4 = 0.01702 A',
        'Point 5': 'V5 = 10.00 V, I5 = 0.02128 A'
      },
      stepByStepSolution: [
        'Step 1: Compute R for Point 1: R1 = 2.00 V / 0.00425 A = 470.59 Ω.',
        'Step 2: Compute R for Point 2: R2 = 4.00 V / 0.00851 A = 470.04 Ω.',
        'Step 3: Compute R for Point 3: R3 = 6.00 V / 0.01276 A = 470.22 Ω.',
        'Step 4: Compute R for Point 4: R4 = 8.00 V / 0.01702 A = 470.04 Ω.',
        'Step 5: Compute R for Point 5: R5 = 10.00 V / 0.02128 A = 469.92 Ω.',
        'Step 6: Compute average experimental resistance (mean of the five ratios R_k = V_k / I_k — a simple estimator, distinct from the least-squares regression slope; on this data the three estimators agree closely: mean-centred slope 469.81 Ω, through-origin slope 470.03 Ω, mean of ratios 470.16 Ω): R_avg = (470.59 + 470.04 + 470.22 + 470.04 + 469.92) / 5 = 2350.81 / 5 = 470.16 Ω.',
        'Step 7: Conclusion: R remains constant across all voltages within ±0.091% variance (≈ ±0.09%), confirming perfect Ohmic behavior. The component is a standard 470 Ω resistor — 470 Ω is an E24 value (the 5% series).'
      ],
      finalAnswer: 'R_avg = 470.16 Ω; Variance < 0.1% (Strictly Ohmic); Component is a standard 470 Ω, E24 (5%) resistor'
    },
    circuitDiagram: {
      title: "Laboratory Circuit Setup for Precision Verification of Ohm's Law",
      circuitId: 'ohms-law-verification-lab-circuit',
      type: 'SCHEMATIC',
      asciiDiagram: `  +---[ Variable DC Bench Supply: 0 - 10V ]----+----> (Ammeter (+) Terminal)
  |                                                  |
  |                                            [ DMM #1: DC Ammeter (mA) ]
  |                                                  |
  |                                                  v (Ammeter (-) Terminal)
  |                                            +-----+-----+
  |                                            |           |
  |   +---[ DMM #2: Precision DC Voltmeter ]---+     [ Test Resistor: R_x ]
  |   |   (Input Impedance > 10 MΩ)            |           |
  |   +----------------------------------------+-----+-----+
  |                                                        |
  +--------------------------------------------------------+ (0V Return)`,
      schematicNodes: ['Power Supply Positive Rail', 'Ammeter Input', 'Resistor High Terminal', 'Resistor Low Terminal / Ground'],
      diagramExplanation: {
        whatItRepresents: 'Standard 4-terminal bench layout for verifying Ohm’s Law while eliminating meter loading errors.',
        keyParts: ['Variable DC Supply', 'Series DC Ammeter (DMM #1)', 'Parallel DC Voltmeter (DMM #2)', 'Test Resistor R_x'],
        signalRelationships: 'Voltmeter probes touch the resistor leads DIRECTLY, measuring true resistor voltage drop excluding ammeter burden voltage.',
        whatToNotice: 'The voltmeter is placed inside the ammeter loop so the ammeter measures only resistor current plus negligible voltmeter leakage (0.1 µA).',
        commonMistake: 'Placing the voltmeter before the ammeter, which causes the voltmeter to measure resistor voltage PLUS ammeter burden voltage.'
      }
    },
    visuals: [
      {
        id: "ch5-l04-v1",
        kind: "PHOTO",
        placement: "INTRO",
        title: "The verification bench",
        caption: "A bench power supply: the variable voltage source for the experiment. Five honest voltage settings and two multimeters are all it takes to put Ohm's law itself on trial.",
        photo: {
          src: "/photos/ch5-l04-bench-supply.jpg",
          alt: "The verification bench",
          fileName: "Bench power supply.jpg",
          credit: "Derrick Parker",
          license: "CC0",
          licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:Bench_power_supply.jpg",
        },
      },
      {
        id: "ch5-l04-v2",
        kind: "DIAGRAM",
        placement: "THEORY",
        title: "The measurement topology",
        caption: "The ammeter sits in series; the voltmeter clips directly across the test resistor's own leads, so the ammeter's burden voltage never contaminates the reading. Topology, not instrument price, is what makes the data trustworthy.",
        primary: true,
        diagramId: "ch5-d-bench-setup",
      },
      {
        id: "ch5-l04-v3",
        kind: "PROCESS",
        placement: "MECHANISM",
        title: "Regression renders the verdict",
        caption: "The five measured pairs (2 V, 4.25 mA) … (10 V, 21.28 mA) fall on a straight line through the origin whose slope is 470 Ω. A constant slope is Ohm's law verified — and 470 Ω is a standard E24 (5%) value.",
        diagramId: "ch5-p-regression-plot",
      },
      {
        id: "ch5-l04-v4",
        kind: "PHOTO",
        placement: "APPLICATION",
        title: "The reference: a resistance decade box",
        caption: "A decade resistance box dials up known ohms in switched steps — the laboratory's reference resistor. Student measurements of unknown parts are judged against instruments like this, and against the regression line of the lesson.",
        photo: {
          src: "/photos/ch5-l04-decade-box.jpg",
          alt: "The reference: a resistance decade box",
          fileName: "Odporová dekáda KURBELWIDERSTAND (A).jpg",
          credit: "Qwertz0451",
          license: "CC0",
          licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:Odporov%C3%A1_dek%C3%A1da_KURBELWIDERSTAND_%28A%29.jpg",
        },
      },
    ],
    practicalInterpretation: [
      'Meter Loading Compensation: Modern digital voltmeters have an internal input resistance of 10.0 MΩ ($10^7\\ \\Omega$). When measuring a 100 kΩ resistor, the meter creates a parallel path of $100\\text{ k}\\Omega \\parallel 10\\text{ M}\\Omega = 99.01\\text{ k}\\Omega$ (a -0.99% loading error). For precision verification, keep test resistors below 10 kΩ.',
      'Thermal Stabilization: High current causes self-heating ($P = I^2 R$), which bends the regression line upward for positive TCR materials. Keep dissipation below 50 mW during data logging.'
    ],
    measurementProcedure: {
      tool: 'DMM',
      steps: [
        'Wire the circuit according to the schematic diagram above.',
        'Zero the DMMs and set the bench supply to 0.00 V.',
        'Increment supply voltage in 1.00 V steps from 1.00 V to 10.00 V.',
        'Record simultaneous readings of Voltmeter ($V_k$) and Ammeter ($I_k$) in a lab notebook table.',
        'Plot $V$ vs $I$ in spreadsheet software and compute linear trendline slope $R = \\Delta V / \\Delta I$.'
      ],
      expectedReading: 'Linear trendline slope matches nominal resistor value within marked tolerance % with $R^2 > 0.9999$.',
      safetyPrecautions: ['Do not exceed the maximum wattage rating of the test resistor during high-voltage sweep steps.']
    },
    commonMisconceptions: [
      {
        misconception: 'If the experimental data points do not form an absolutely 100.000% perfect line, Ohm’s Law is disproven.',
        scientificReality: 'All physical measurements contain small random instrument uncertainties (DMM ADC quantization, lead resistance, ambient temperature fluctuations). In engineering, finding $R^2 > 0.999$ confirms the physical law within statistical confidence intervals.'
      }
    ],
    troubleshootingMatrix: [
      {
        symptom: 'V-I data curve bends upward significantly at higher voltages (8V - 10V) instead of forming a straight line',
        probableCause: 'Test resistor is overheating ($P = V^2 / R$ exceeds wattage rating), causing positive temperature coefficient (TCR) thermal resistance drift',
        diagnosticCheck: 'Touch resistor with thermal probe or calculate power dissipation at 10V ($P = 100 / R$)',
        remedy: 'Use a higher wattage resistor (e.g. 5W aluminum-housed) or reduce test voltage range to keep power < 50 mW'
      }
    ],
    hardwareApplication: 'Quality control component inspection, bench multimeter calibration, automated test equipment (ATE) data acquisition, and educational physics laboratories.',
    practiceQuestions: [
      {
        id: 'q-ohm-04',
        question: 'In an Ohm’s Law verification experiment, why is the voltmeter connected directly across the resistor leads rather than across both the ammeter and resistor?',
        options: [
          'To increase the circuit current.',
          'To prevent the ammeter’s internal burden voltage from creating a false voltage measurement error.',
          'To protect the voltmeter from blowing a fuse.',
          'To convert DC voltage into AC voltage.'
        ],
        correctOptionIndex: 1,
        explanation: 'The ammeter has internal shunt resistance and drops a small burden voltage. Connecting the voltmeter directly across the resistor ensures only the true potential difference across the resistor is measured.',
        hint: 'Think about ammeter burden voltage drops.'
      }
    ],
    masteryCheck: {
      prompt: 'Describe the complete step-by-step procedure to experimentally verify Ohm’s Law in a laboratory, explaining how to set up the instruments to avoid burden voltage errors, how to analyze the data using linear regression, and how to detect self-heating thermal non-linearities.',
      rubricCriteria: [
        'Draws/describes the 4-terminal test circuit with the voltmeter placed directly across the resistor terminals to bypass ammeter burden voltage.',
        'Explains the systematic sweep protocol: stepping voltage uniformly and recording $(V_k, I_k)$ data pairs.',
        'Explains linear regression analysis ($R = \\Delta V / \\Delta I$) and checking the correlation coefficient ($R^2 > 0.999$).',
        'Identifies self-heating non-linearity: if power dissipation is excessive, the V-I curve bends upward at high current due to positive TCR, requiring power to be limited to < 50 mW.'
      ]
    },
    bookReferences: [
      {
        bookId: 'practical-electronics-for-inventors',
        bookTitle: 'Practical Electronics for Inventors (4th Edition)',
        author: 'Scherz & Monk',
        chapter: 'Chapter 2: Theory',
        pageNumber: 18,
        sectionTitle: "2.3 Experimental Verification of Ohm's Law"
      }
    ],
    punjabiSummary: 'ਓਹਮ ਦੇ ਨਿਯਮ ਦੀ ਪ੍ਰਯੋਗਸ਼ਾਲਾ ਵਿੱਚ ਪੁਸ਼ਟੀ (Experimental Verification): ਲੈਬ ਵਿੱਚ ਵੋਲਟੇਜ ਨੂੰ 1V, 2V, 3V ਕਰਕੇ ਵਧਾਇਆ ਜਾਂਦਾ ਹੈ ਅਤੇ ਹਰ ਸਟੈਪ ’ਤੇ ਕਰੰਟ ਮਿਣਿਆ ਜਾਂਦਾ ਹੈ। ਜਦੋਂ $V$ ਅਤੇ $I$ ਦਾ ਗ੍ਰਾਫ ਬਣਾਇਆ ਜਾਂਦਾ ਹੈ, ਤਾਂ ਸਿੱਧੀ ਰੇਖਾ ਦੀ ਸਲੋਪ ($R = \\Delta V / \\Delta I$) ਅਸਲ ਰਸਿਸਟੈਂਸ ਦਿੰਦੀ ਹੈ। ਮੀਟਰ ਦੇ ਅੰਦਰੂਨੀ ਰਸਿਸਟੈਂਸ (Burden Voltage) ਦੀ ਗਲਤੀ ਤੋਂ ਬਚਣ ਲਈ ਵੋਲਟਮੀਟਰ ਸਿੱਧਾ ਰਸਿਸਟਰ ਦੇ ਸਿਰਿਆਂ ’ਤੇ ਲਗਾਇਆ ਜਾਂਦਾ ਹੈ।'
  }
];
