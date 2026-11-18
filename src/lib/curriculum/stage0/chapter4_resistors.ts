import { CurriculumLesson } from '../types';

export const CHAPTER_4_LESSONS: CurriculumLesson[] = [
  {
    id: 'res-fundamentals-roles',
    stageId: 'STAGE_0_FOUNDATIONS',
    chapterId: 'CH_4_RESISTORS',
    level: 'LEVEL_1_FOUNDATIONS',
    depthClassification: 'CORE',
    moduleTitle: 'Chapter 4: Practical Resistors & Component Technologies',
    title: 'Resistor Fundamentals, Circuit Roles & Governing Constitutive Law',
    shortDescription: 'Master the fundamental circuit functions of resistors: current limiting, voltage division, biasing, pull-up/pull-down, transmission line termination, and sensor excitation.',
    estimatedMinutes: 22,
    learningObjectives: [
      'Identify the six primary functional roles of resistors in analog and digital circuit design.',
      'Calculate current-limiting resistor values for optoelectronics and logic input protection.',
      'Differentiate between weak and strong pull-up/pull-down resistor selection criteria.',
      'Explain how resistors establish DC operating bias points in discrete transistor networks.'
    ],
    prerequisites: ['ch2-conductance', 'ch3_l2_nodes_branches_loops'],
    whyItMatters: 'Selecting improper resistance or functional topology causes logic float errors, destroyed LEDs, or severe thermal instability.',
    intuitionAnalogy: 'Think of a resistor as a precision hydraulic restrictor or orifice in a piping network: by controlling the flow rate of fluid (charge) and converting excess kinetic energy into heat, it regulates pressure (potential) across every junction in the system.',
    microscopicPhysics: 'A macroscopic resistor is an ohmic conductor where drifting conduction electrons continually collide with lattice atoms and thermal phonons. The mechanical momentum imparted to the atomic lattice manifests macroscopically as Joule heating ($P = I^2 R$).',
    formalDefinition: 'A Resistor is a two-terminal passive electrical component that implements electrical resistance as a linear circuit element, governed by the constitutive relationship $v(t) = R \\cdot i(t)$.',
    coreTheory: 'Key Functional Roles: (1) Current Limiting: Placing resistance in series with non-linear loads (LEDs, Zener diodes, base junctions) sets branch current to $I = (V_{\\text{supply}} - V_{\\text{forward}}) / R$; (2) Voltage Division: Generating reference or scaled potentials; (3) Digital Pull-Up/Pull-Down: Defining default logic states on high-impedance inputs; (4) Biasing: Establishing quiescent DC currents in semiconductor amplification stages; (5) Transmission Line Termination: Matching characteristic impedance ($Z_0 = 50\\ \\Omega$ or $100\\ \\Omega$) to eliminate signal reflections; (6) Current Sensing: Converting branch current to measurable voltage across precision low-value shunts.',
    mathematicalModel: [
      {
        id: 'eq-led-current-limit',
        name: 'Current-Limiting Resistor Sizing Formula',
        latex: 'R_{\\text{limit}} = \\frac{V_{\\text{supply}} - V_F}{I_F}',
        plain: 'R_limit = (V_supply - V_F) / I_F',
        variables: [
          { symbol: 'R_{\\text{limit}}', meaning: 'Required Series Limiting Resistance', unit: 'Ohms (Ω)' },
          { symbol: 'V_{\\text{supply}}', meaning: 'DC Supply Rail Potential', unit: 'Volts (V)' },
          { symbol: 'V_F', meaning: 'Diode / Load Forward Voltage Drop', unit: 'Volts (V)' },
          { symbol: 'I_F', meaning: 'Desired Forward Operating Current', unit: 'Amperes (A)' }
        ],
        workedSubstitution: 'V_supply = 5.0 V, Green LED V_F = 2.1 V, desired I_F = 15 mA (0.015 A) => R = (5.0 - 2.1) / 0.015 = 2.9 / 0.015 = 193.3 Ω (Nearest standard 1% value: 191 Ω)',
        result: 'R_limit = 191 Ω (Standard E96 Value — the nearest E96 value to 193.3 Ω)',
        calculatorFormulaId: 'ohms_law_v'
      }
    ],
    derivationSteps: [
      'Apply Kirchhoff’s Voltage Law (KVL) clockwise around the single-loop series branch: $V_{\\text{supply}} - V_R - V_F = 0$.',
      'Express the voltage drop across the resistor using Ohm’s Law: $V_R = I_F \\cdot R_{\\text{limit}}$.',
      'Substitute into KVL: $V_{\\text{supply}} - (I_F \\cdot R_{\\text{limit}}) - V_F = 0$.',
      'Rearrange algebraically to solve for $R_{\\text{limit}}$: $R_{\\text{limit}} = (V_{\\text{supply}} - V_F) / I_F$.',
      'Compute power dissipation in the resistor to verify rating: $P_R = I_F^2 \\cdot R_{\\text{limit}} = (V_{\\text{supply}} - V_F) \\cdot I_F$.'
    ],
    assumptions: ['Constant DC supply voltage', 'Diode forward voltage drop is approximately constant across operating current band'],
    workedExample: {
      problemStatement: 'A 3.3V microcontroller output drives a high-efficiency blue indicator LED ($V_F = 3.0\\text{ V}$ at $I_F = 2.0\\text{ mA}$) through a current-limiting resistor. (a) Calculate the exact required resistance. (b) Select the nearest standard 5% E24 resistor value. (c) Calculate the power dissipation in the resistor.',
      givenValues: {
        'Supply Voltage (V_supply)': '3.30 V',
        'LED Forward Voltage (V_F)': '3.00 V',
        'Target Forward Current (I_F)': '2.0 mA (0.0020 A)'
      },
      stepByStepSolution: [
        'Step 1: Calculate voltage drop across the resistor: V_R = V_supply - V_F = 3.30 V - 3.00 V = 0.30 Volts.',
        'Step 2: Calculate ideal resistance: R_limit = V_R / I_F = 0.30 V / 0.0020 A = 150.0 Ω.',
        'Step 3: Select nearest standard E24 resistor: 150 Ω is an exact standard E24/E12 value.',
        'Step 4: Compute power dissipation: P_R = V_R · I_F = 0.30 V · 0.0020 A = 0.00060 Watts = 0.60 mW (0.0006 W).',
        'Step 5: Verify power margin: A standard 1/16W (62.5 mW) 0402 SMD resistor operates at less than 1% of its thermal limit.'
      ],
      finalAnswer: 'R_limit = 150 Ω (E24 Standard); P_R = 0.60 mW (Safe for 0402 1/16W package)'
    },
    circuitDiagram: {
      title: 'Common Circuit Resistor Roles: Current Limiting & I2C Pull-Up',
      circuitId: 'resistor-functional-roles-schematic',
      type: 'SCHEMATIC',
      asciiDiagram: `  (A) SERIES CURRENT LIMITING:
      +3.3V Rail ----[ R_limit = 150 Ω ]----+----> [ LED (Anode) ]
                                             |
                                        [ LED (Cathode) ]
                                             |
      Ground (0V) ---------------------------+

  (B) OPEN-DRAIN I2C PULL-UP RESISTOR:
      +3.3V Rail ----[ R_pullup = 4.7 kΩ ]---+----> I2C SDA / SCL Bus Line
                                             |
                                     [ MCU Open-Drain Output ]
                                             |
      Ground (0V) ---------------------------+`,
      schematicNodes: ['+3.3V Supply Rail', 'LED Anode Node', 'I2C Bus Node', 'Ground 0V'],
      diagramExplanation: {
        whatItRepresents: 'Two archetypal resistor roles: active current limiting and open-drain passive pull-up.',
        keyParts: ['Current Limiting Resistor', 'Indicator LED', 'Bus Pull-Up Resistor', 'Open-Drain Output FET'],
        signalRelationships: 'In current limiting, the resistor drops excess rail voltage. In pull-up, the resistor pulls the line to 3.3V when the FET is OFF.',
        whatToNotice: 'Without R_pullup, an open-drain bus float state is undefined and cannot transmit digital logic HIGH.',
        commonMistake: 'Connecting an LED directly between supply and ground without a limiting resistor, causing instantaneous thermal destruction.'
      }
    },
    visuals: [
      {
        id: "ch4-l01-v1",
        kind: "PHOTO",
        placement: "INTRO",
        title: "Resistors by the thousand: tape-and-reel stock",
        caption: "Axial resistors ship on banded tape by the thousand. This chapter is about choosing and using the hardest-working simple part in electronics.",
        photo: {
          src: "/photos/ch4-l01-resistors.jpg",
          alt: "Resistors by the thousand: tape-and-reel stock",
          fileName: "Resistors on tape.jpg",
          credit: "Inductiveload",
          license: "Public domain",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:Resistors_on_tape.jpg",
        },
      },
      {
        id: "ch4-l01-v2",
        kind: "DIAGRAM",
        placement: "THEORY",
        title: "Two archetypal roles",
        caption: "Left: a series resistor sets the LED's current — (3.3 − 3.0) V across 150 Ω gives exactly 2.0 mA. Right: a pull-up resistor gives an open-drain bus its HIGH state; without it the line floats and logic fails.",
        primary: true,
        diagramId: "ch4-d-two-roles",
      },
      {
        id: "ch4-l01-v3",
        kind: "PROCESS",
        placement: "MECHANISM",
        title: "Choose the role first",
        caption: "Every resistor in a schematic is doing one of a handful of jobs: limiting current, dividing voltage, holding a logic state, biasing a stage, terminating a line, or sensing current. Name the job before you compute the value.",
        diagramId: "ch4-p-role-picker",
      },
      {
        id: "ch4-l01-v4",
        kind: "PHOTO",
        placement: "APPLICATION",
        title: "Current limiting at work",
        caption: "A green LED glowing on a breadboard, fed from a bench supply at a gentle 0.01 A. Between the supply and that LED sits a series resistor doing the oldest job in this chapter: deciding how much current is allowed to flow.",
        photo: {
          src: "/photos/ch4-l01-led-circuit.jpg",
          alt: "Current limiting at work",
          fileName: "Steckplatine (grüne LED).jpg",
          credit: "Rhetos",
          license: "CC0",
          licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:Steckplatine_%28gr%C3%BCne_LED%29.jpg",
        },
      },
    ],
    practicalInterpretation: [
      'Pull-Up Resistor Trade-Off: Strong pull-up (e.g. 1.0 kΩ) yields fast rising edges (low RC time constant) but wastes power ($P = V^2 / R = 10.9\\text{ mW}$) when pulled LOW. Weak pull-up (e.g. 100 kΩ) saves power but produces slow, sluggish rising edges susceptible to EMI noise.',
      'Base Bias Resistor: A series base resistor $R_B = (V_{\\text{in}} - 0.7) / I_B$ limits base current into an NPN transistor, preventing destructive junction breakdown.'
    ],
    measurementProcedure: {
      tool: 'DMM',
      steps: [
        'Set DMM to DC Voltage mode to verify operating drop across active resistors.',
        'Place red probe on high-side of current-limiting resistor and black probe on low-side.',
        'Confirm measured voltage matches calculated $V_R = V_{\\text{supply}} - V_F$.',
        'Divide measured $V_R$ by nominal resistance $R$ to deduce exact branch current non-intrusively.'
      ],
      expectedReading: 'Voltage drop across resistor equal to supply minus LED forward voltage.',
      safetyPrecautions: ['Ensure power is removed before taking direct resistance measurements.']
    },
    commonMisconceptions: [
      {
        misconception: 'Putting the current-limiting resistor before (anode) or after (cathode) the LED changes the amount of current.',
        scientificReality: 'In a series circuit, current is strictly identical at every point in the loop. Placing the resistor on the anode or cathode provides the exact same current limiting and thermal dissipation.'
      }
    ],
    troubleshootingMatrix: [
      {
        symptom: 'I2C communication suffers from bus errors and clock stretching timeouts',
        probableCause: 'Pull-up resistor value is too high for bus trace capacitance, causing rise time t_r to exceed 1000 ns',
        diagnosticCheck: 'Probe SDA/SCL lines with an oscilloscope and measure 10% to 90% rise time',
        remedy: 'Reduce pull-up resistors from 10 kΩ to 2.2 kΩ or 4.7 kΩ'
      }
    ],
    hardwareApplication: 'LED indicator drivers, I2C/SMBus communication lines, transistor switches, button interfaces, and ADC voltage attenuation.',
    practiceQuestions: [
      {
        id: 'q-res-01',
        question: 'A 5.0V microcontroller output must drive a Red LED ($V_F = 1.8\\text{ V}$) at a current of $I_F = 10\\text{ mA}$. What standard 5% resistor value should be placed in series?',
        options: [
          '180 Ω',
          '320 Ω',
          '330 Ω',
          '500 Ω'
        ],
        correctOptionIndex: 2,
        explanation: 'R = (V_supply - V_F) / I_F = (5.0 V - 1.8 V) / 0.010 A = 3.2 V / 0.010 A = 320 Ω exactly — but 320 Ω is not a standard 5% value (it is in neither the E24 nor the E96 series), so it is not a value you can fit as a standard part. The nearest E24 value is 330 Ω, which is what you fit.',
        hint: 'Subtract forward drop from supply, then divide by target current in Amperes.'
      }
    ],
    masteryCheck: {
      prompt: 'Explain why an open-drain logic bus (such as I2C) requires a pull-up resistor, and analyze the engineering trade-offs between choosing a 1.0 kΩ vs 100 kΩ pull-up resistor.',
      rubricCriteria: [
        'Explains that open-drain transistors can only pull signals actively LOW to ground or float to high impedance (Hi-Z).',
        'Explains that the pull-up resistor provides the passive current path to pull the bus voltage HIGH to V_CC when all transmitters release the line.',
        'Analyzes speed vs power: 1.0 kΩ charges bus capacitance C_bus rapidly (fast rise time, high baud rate) but draws high static current when line is held low; 100 kΩ minimizes power dissipation but creates large RC rise time, severely limiting maximum communication speed.'
      ]
    },
    bookReferences: [
      {
        bookId: 'practical-electronics-for-inventors',
        bookTitle: 'Practical Electronics for Inventors (4th Edition)',
        author: 'Scherz & Monk',
        chapter: 'Chapter 3: Resistors',
        pageNumber: 235,
        sectionTitle: '3.1 Resistor Basics and Limiting'
      }
    ],
    punjabiSummary: 'ਰਸਿਸਟਰ ਦੇ ਮੁੱਖ ਕੰਮ (Resistor Roles): ਰਸਿਸਟਰ ਸਰਕਟ ਵਿੱਚ ਕਰੰਟ ਨੂੰ ਸੀਮਤ (Current Limiting), ਵੋਲਟੇਜ ਵੰਡਣ (Voltage Division), ਅਤੇ ਡਿਜੀਟਲ ਪਿੰਨਾਂ ਨੂੰ ਫਲੋਟ ਹੋਣ ਤੋਂ ਰੋਕਣ ਲਈ ਪੁੱਲ-ਅੱਪ/ਪੁੱਲ-ਡਾਊਨ (Pull-up/Pull-down) ਵਜੋਂ ਵਰਤੇ ਜਾਂਦੇ ਹਨ। LED ਲਈ ਸੀਮਤ ਰਸਿਸਟੈਂਸ R = (V_supply - V_F) / I_F ਫਾਰਮੂਲੇ ਨਾਲ ਕੱਢਿਆ ਜਾਂਦਾ ਹੈ।'
  },
  {
    id: 'res-construction-technologies',
    stageId: 'STAGE_0_FOUNDATIONS',
    chapterId: 'CH_4_RESISTORS',
    level: 'LEVEL_1_FOUNDATIONS',
    depthClassification: 'CORE',
    moduleTitle: 'Chapter 4: Practical Resistors & Component Technologies',
    title: 'Resistor Construction Technologies: Carbon, Metal Film, Wirewound & Thick/Thin Film',
    shortDescription: 'Deep physical and material exploration of resistor manufacturing technologies: Carbon Composition, Carbon Film, Metal Film, Metal Oxide, Wirewound, and Thick/Thin Film planar chip resistors.',
    estimatedMinutes: 25,
    learningObjectives: [
      'Compare the physical construction, stability, and noise characteristics of carbon composition, metal film, and wirewound resistors.',
      'Explain the manufacturing difference between thick-film (cermet paste screen-printing) and thin-film (vacuum sputtering) SMD resistors.',
      'Select the optimal resistor technology based on precision, temperature coefficient (TCR), power handling, and parasitic inductance.',
      'Explain why wirewound resistors exhibit high parasitic inductance at radio frequencies.'
    ],
    prerequisites: ['res-fundamentals-roles', 'ch2-conductance'],
    whyItMatters: 'Using a noisy carbon film resistor in a medical ECG preamplifier corrupts patient signals, while using a wirewound resistor in a high-speed switching power supply causes ringing and transistor destruction due to parasitic inductance.',
    intuitionAnalogy: 'Think of resistor technologies like different building materials for water pipes: Carbon composition is like packed sand inside a pipe (rugged against single water hammer spikes, but rough and unpredictable); Metal film is like a precision polished glass tube (stable and quiet); Wirewound is like a giant coiled copper spring (handles massive heat and flow, but acts like an inductive coil).',
    microscopicPhysics: 'In thin metal film resistors, a sub-micron layer of nickel-chromium (NiCr) alloy is deposited via physical vapor sputtering onto an alumina ceramic core. A laser cuts a helical groove to extend the path length $L$ and reduce cross-section $A$, yielding precision resistance with near-zero voltage coefficient and minimal $1/f$ flicker noise.',
    formalDefinition: 'A Resistor Technology refers to the physical composition, geometric form factor, and manufacturing methodology used to synthesize a resistive element with specific tolerance, thermal stability, power dissipation, and high-frequency characteristics.',
    coreTheory: 'Comparison of Technologies: (1) Carbon Composition: Solid rod of carbon powder and ceramic binder. High surge energy absorption, but poor tolerance (±10%), high thermal drift (≈ ±1000 ppm/°C, sign varies), and severe current noise; (2) Carbon Film: Hydrocarbon film deposited on ceramic rod; moderate precision (±5%), low cost; (3) Metal Film: NiCr alloy film on ceramic core; high precision (±0.1% to ±1%), low TCR (±25 to ±50 ppm/°C), ultra-low noise; (4) Metal Oxide Film: Tin oxide film; withstands high operating temperatures up to 250°C, flameproof; (5) Wirewound: Manganin/Nichrome wire coiled around ceramic core; massive power handling (5W-500W), ultra-precision (±0.01%), but significant parasitic series inductance ($L_s$); (6) Thick Film SMD: Ruthenium oxide paste screen-printed on alumina; low cost, standard workhorse; (7) Thin Film SMD: Sputtered NiCr metal film; ultra-high precision (±0.05%), TCR down to ±5 ppm/°C.',
    mathematicalModel: [
      {
        id: 'eq-tcr-resistance-shift',
        name: 'Temperature Coefficient of Resistance (TCR) Formula',
        latex: '\\Delta R = R_0 \\cdot \\alpha \\cdot \\Delta T = R_0 \\cdot \\left(\\frac{\\text{TCR}}{10^6}\\right) \\cdot (T - T_0)',
        plain: 'Delta_R = R0 * (TCR / 1e6) * (T - T0)',
        variables: [
          { symbol: '\\Delta R', meaning: 'Resistance Shift due to Temperature', unit: 'Ohms (Ω)' },
          { symbol: 'R_0', meaning: 'Nominal Resistance at Reference Temp (25°C)', unit: 'Ohms (Ω)' },
          { symbol: '\\text{TCR}', meaning: 'Temperature Coefficient of Resistance', unit: 'ppm/°C (Parts Per Million / °C)' },
          { symbol: '\\Delta T', meaning: 'Temperature Excursion (T - 25°C)', unit: 'Degrees Celsius (°C)' }
        ],
        workedSubstitution: 'R0 = 10.0 kΩ (10,000 Ω), TCR = +50 ppm/°C, ambient rises to 75°C (ΔT = +50°C) => ΔR = 10,000 * (50 / 1e6) * 50 = 10,000 * 50e-6 * 50 = +25.0 Ω (New R = 10,025 Ω, shift = +0.25%)',
        result: 'ΔR = +25.0 Ω (+0.25% Shift at 75°C)'
      }
    ],
    derivationSteps: [
      'Define TCR as the fractional change in resistance per degree Celsius multiplied by $10^6$: $\\text{TCR} = \\frac{1}{R_0} \\frac{dR}{dT} \\times 10^6\\text{ ppm/°C}$.',
      'Integrate over operating temperature range $\\Delta T = T - T_0$: $\\int \\frac{dR}{R} = \\frac{\\text{TCR}}{10^6} \\int dT$.',
      'For linear temperature ranges: $\\Delta R = R_0 \\cdot \\left(\\frac{\\text{TCR}}{10^6}\\right) \\cdot \\Delta T$.',
      'Compare technologies: Carbon comp has TCR ≈ ±1000 ppm/°C, sign varies (severe drift); Thin-film precision has TCR ≈ ±10 ppm/°C (virtually zero drift).'
    ],
    assumptions: ['TCR is approximately linear over standard operating range (-40°C to +125°C)'],
    workedExample: {
      problemStatement: 'A precision 24-bit ADC instrumentation amplifier uses two 100.0 kΩ gain-setting resistors. (a) If standard thick-film resistors (TCR = ±100 ppm/°C) are used and temperature rises from 25°C to 65°C (ΔT = +40°C), calculate the maximum resistance shift ΔR. (b) If precision thin-film resistors (TCR = ±5 ppm/°C) are substituted, calculate the new shift and compare stability.',
      givenValues: {
        'Nominal Resistance (R_0)': '100.0 kΩ (100,000 Ω)',
        'Temperature Rise (ΔT)': '40 °C (65°C - 25°C)',
        'Thick Film TCR': '±100 ppm/°C',
        'Thin Film TCR': '±5 ppm/°C'
      },
      stepByStepSolution: [
        'Step 1: Calculate thick-film shift: ΔR_thick = 100,000 Ω · (100 / 1,000,000) · 40°C = 100,000 · (0.000100) · 40 = 400.0 Ω (0.40% error!).',
        'Step 2: Calculate thin-film shift: ΔR_thin = 100,000 Ω · (5 / 1,000,000) · 40°C = 100,000 · (0.000005) · 40 = 20.0 Ω (0.02% error).',
        'Step 3: Compare results: The thin-film resistor is 20x more temperature-stable, preventing ADC calibration drift across temperature swings.'
      ],
      finalAnswer: 'Thick Film ΔR = 400 Ω (0.40%); Thin Film ΔR = 20 Ω (0.02%) — Thin film provides 20x higher thermal stability'
    },
    circuitDiagram: {
      title: 'Physical Internal Construction: Axial Metal Film vs. SMD Thin Film',
      circuitId: 'resistor-internal-construction-cutaway',
      type: 'SCHEMATIC',
      asciiDiagram: `  (A) AXIAL METAL FILM RESISTOR CUTAWAY:
      Copper Lead ---[ End Cap ]====[ Laser-Helical Grooved NiCr Film ]====[ End Cap ]--- Lead
                                    [ Alumina Ceramic Core Cylinder   ]
                                    [ Epoxy Protective Outer Coat     ]

  (B) PLANAR SMD CHIP RESISTOR (0805 / 0603):
      +---[ Top Protective Overcoat Glass ]---+
      |   [ Sputtered NiCr Resistive Film ]   |
      +---[ Alumina Ceramic Substrate (96%) ]-+
      [ End Terminal: Ag/Pd Inner + Ni Barrier + Sn Solder Plating ]`,
      schematicNodes: ['Input Terminal', 'Resistive Alloy Film', 'Ceramic Substrate Core', 'Output Terminal'],
      diagramExplanation: {
        whatItRepresents: 'Mechanical cross-section of an axial leaded metal film resistor and an SMD planar chip resistor.',
        keyParts: ['Alumina Substrate (Heat sink core)', 'NiCr Alloy Layer', 'Laser Trimming Groove', 'Nickel Barrier Termination'],
        signalRelationships: 'The laser helical groove increases effective length L to tune resistance to exact 0.1% target.',
        whatToNotice: 'The nickel barrier layer prevents silver migration and tin leaching during reflow soldering.',
        commonMistake: 'Assuming SMD chip resistors are solid blocks of carbon rather than microscopic ceramic substrate layers.'
      }
    },
    visuals: [
      {
        id: "ch4-l02-v1",
        kind: "PHOTO",
        placement: "INTRO",
        title: "A metal-film resistor, life-size",
        caption: "The blue body and neat bands mark a metal-film part: a sub-micron nickel-chromium film on a ceramic rod. This construction — not carbon — is why modern resistors hold ±1% and drift only tens of ppm per degree.",
        photo: {
          src: "/photos/ch4-l02-metal-film.jpg",
          alt: "A metal-film resistor, life-size",
          fileName: "Resistor metal film 0.5W 1% 82R.jpg",
          credit: "J nestor",
          license: "CC0",
          licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:Resistor_metal_film_0.5W_1%25_82R.jpg",
        },
      },
      {
        id: "ch4-l02-v2",
        kind: "DIAGRAM",
        placement: "THEORY",
        title: "Anatomy of a metal-film resistor",
        caption: "Cut one open and the value-making secret is a spiral: the laser-cut helical groove forces current along a long thin path in the NiCr film. The ceramic core insulates and spreads heat; the epoxy coat keeps the world out.",
        primary: true,
        diagramId: "ch4-d-metal-film-cutaway",
      },
      {
        id: "ch4-l02-v3",
        kind: "PROCESS",
        placement: "MECHANISM",
        title: "How the value is manufactured",
        caption: "Films are deposited deliberately LOW in resistance, measured, then a laser spirals a groove that narrows the path until the meter reads the exact target. Trimming only raises R — which is why the process starts low.",
        diagramId: "ch4-p-laser-trim",
      },
      {
        id: "ch4-l02-v4",
        kind: "PHOTO",
        placement: "APPLICATION",
        title: "Chip resistors ship in tape",
        caption: "Surface-mount resistors and capacitors arrive in punched carrier tape, thousands per reel, ready for pick-and-place machines. The film technologies of this lesson are inside every one of these pockets.",
        photo: {
          src: "/photos/ch4-l02-smd-reel.jpg",
          alt: "Chip resistors ship in tape",
          fileName: "SMD capacitors in tape.jpg",
          credit: "Filip Wahlberg",
          license: "CC BY-SA 4.0",
          licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:SMD_capacitors_in_tape.jpg",
        },
      },
    ],
    practicalInterpretation: [
      'Current Noise (1/f Flicker Noise): Carbon composition resistors generate high excess noise when DC current flows due to micro-arcs across carbon grain boundaries. For low-noise microphone preamplifiers and sensitive sensor inputs, metal film or thin-film resistors are mandatory.',
      'Pulse & Surge Withstand: In lightning surge or high-voltage capacitive discharge circuits, thin-film elements vaporize instantly. Carbon composition or ceramic composition resistors survive because energy is absorbed throughout the entire volume of the solid rod.'
    ],
    measurementProcedure: {
      tool: 'DMM',
      steps: [
        'To verify TCR experimentally: Measure resistance at room temperature ($25^\\circ\\text{C}$) with a 6.5-digit DMM.',
        'Place resistor in a thermal chamber heated to $75^\\circ\\text{C}$ and allow 5 minutes for thermal equilibrium.',
        'Record hot resistance $R_{\\text{hot}}$ and calculate experimental $\\text{TCR} = [(R_{\\text{hot}} - R_{25}) / (R_{25} \\cdot 50)] \\times 10^6$.'
      ],
      expectedReading: 'Metal film shows < 50 ppm/°C shift; Carbon comp shows > 500 ppm/°C shift.',
      safetyPrecautions: ['Use insulated thermal probes and avoid touching heated components.']
    },
    commonMisconceptions: [
      {
        misconception: 'All resistors of the same resistance value and power rating perform identically in a circuit.',
        scientificReality: 'Resistors with identical DC resistance behave dramatically differently at AC: wirewound resistors act as inductors at RF frequencies, carbon composition resistors produce severe noise, and thick-film resistors drift significantly with temperature compared to thin-film.'
      }
    ],
    troubleshootingMatrix: [
      {
        symptom: 'Audio preamplifier exhibits high background hiss / crackle that worsens when higher DC bias current flows',
        probableCause: 'Carbon composition or low-grade thick-film resistors generating excessive 1/f current noise in high-gain signal path',
        diagnosticCheck: 'Monitor audio output on a spectrum analyzer and check resistor material specifications',
        remedy: 'Replace input and feedback resistors with precision metal film (e.g. Dale RN55/RN60) or thin-film SMD resistors'
      }
    ],
    hardwareApplication: 'Audio preamplifiers, medical ECG/EEG instrumentation, precision ADCs/DACs, high-voltage snubber networks, and RF termination.',
    practiceQuestions: [
      {
        id: 'q-res-02',
        question: 'Which resistor construction technology offers the highest pulse-surge energy absorption capability without element vaporization?',
        options: [
          'Thin-Film Sputtered SMD',
          'Solid Carbon / Ceramic Composition',
          'Standard Metal Film Leaded',
          'Carbon Film 1/8W'
        ],
        correctOptionIndex: 1,
        explanation: 'Solid Carbon/Ceramic Composition resistors distribute thermal surge energy uniformly throughout the entire solid core volume, unlike thin/metal film resistors where energy is concentrated in a microscopic surface layer that vaporizes.',
        hint: 'Think about bulk volume energy distribution vs thin surface film.'
      }
    ],
    masteryCheck: {
      prompt: 'Compare Metal Film, Wirewound, and Thin-Film SMD resistors across four critical engineering criteria: (1) Precision tolerance, (2) Temperature stability (TCR), (3) High-frequency RF performance, and (4) High-power surge capability.',
      rubricCriteria: [
        'Identifies that Metal Film and Thin-Film SMD provide superior precision (0.1% to 0.01%) and low TCR (5-25 ppm/°C).',
        'Explains that Wirewound provides massive power and surge handling but exhibits poor RF performance due to high parasitic coil inductance.',
        'Explains that Thin-Film SMD provides the best high-frequency RF performance due to microscopic planar geometry with near-zero lead inductance.',
        'Concludes with an application mapping (e.g. Wirewound for power supplies/heaters, Thin Film for precision RF/ADCs, Metal Film for low-noise audio).'
      ]
    },
    bookReferences: [
      {
        bookId: 'art-of-electronics',
        bookTitle: 'The Art of Electronics (3rd Edition)',
        author: 'Horowitz & Hill',
        chapter: 'Chapter 1: Foundations',
        pageNumber: 7,
        sectionTitle: '1.2.3 Real Resistors and Technologies'
      }
    ],
    punjabiSummary: 'ਰਸਿਸਟਰ ਬਣਾਉਣ ਦੀਆਂ ਤਕਨੀਕਾਂ (Resistor Technologies): ਮੈਟਲ ਫਿਲਮ (Metal Film) ਰਸਿਸਟਰ ਬਹੁਤ ਘੱਟ ਸ਼ੋਰ ਅਤੇ ਉੱਚ ਸਥਿਰਤਾ (Low Noise, High Precision) ਦਿੰਦੇ ਹਨ। ਵਾਇਰ-ਵਾਊਂਡ (Wirewound) ਰਸਿਸਟਰ ਵੱਡੀ ਪਾਵਰ ਸੰਭਾਲ ਸਕਦੇ ਹਨ ਪਰ ਉਹਨਾਂ ਵਿੱਚ ਇੰਡਕਟੈਂਸ ਹੁੰਦੀ ਹੈ। SMD ਚਿੱਪ ਰਸਿਸਟਰਾਂ ਵਿੱਚ ਥਿਨ-ਫਿਲਮ (Thin-Film) ਸਭ ਤੋਂ ਵਧੀਆ ਥਰਮਲ ਸਥਿਰਤਾ (TCR) ਪ੍ਰਦਾਨ ਕਰਦੀ ਹੈ।'
  },
  {
    id: 'res-color-codes-standard-values',
    stageId: 'STAGE_0_FOUNDATIONS',
    chapterId: 'CH_4_RESISTORS',
    level: 'LEVEL_1_FOUNDATIONS',
    depthClassification: 'CORE',
    moduleTitle: 'Chapter 4: Practical Resistors & Component Technologies',
    title: 'Resistor Color Codes, Tolerance Bands & The EIA E-Series Standard Decade Values',
    shortDescription: 'Master decoding 4-band, 5-band, and 6-band axial resistor color codes, tolerance percentages, temperature coefficient bands, and the mathematical logarithmic distribution of E6, E12, E24, E96, and E192 standard decade series.',
    estimatedMinutes: 24,
    learningObjectives: [
      'Decode 4-band, 5-band, and 6-band axial resistor color codes with 100% accuracy.',
      'Explain the mathematical formula behind the logarithmic EIA E-series standard decade values ($V_n = 10^{n/N}$).',
      'Select standard resistor values from the E12 (10%), E24 (5%), and E96 (1%) decade series without non-standard fabrication costs.',
      'Calculate the nominal, minimum, and maximum resistance limits based on tolerance band specifications.'
    ],
    prerequisites: ['res-fundamentals-roles', 'ch2-conductance'],
    whyItMatters: 'Designing a circuit with a non-standard resistor value (e.g. 3.42 kΩ instead of standard E96 3.40 kΩ or 3.48 kΩ) inflates Bill of Materials (BOM) cost by 50x or halts manufacturing entirely.',
    intuitionAnalogy: 'Think of standard resistor values like standard wrench sizes (e.g. 10mm, 12mm, 13mm, 14mm): Toolmakers do not make every fractional millimeter wrench because adjacent sizes overlap in utility. Similarly, resistor values are spaced geometrically so that a resistor’s tolerance band touches the next value in the series without wasteful gaps.',
    microscopicPhysics: 'During automated industrial manufacturing, resistive rods or films are fabricated with a statistical normal distribution (Gaussian curve) around nominal values. Binning resistors into standard logarithmic ranges ensures 100% of manufactured parts are utilized without scrap.',
    formalDefinition: 'The EIA E-Series (IEC 60063) is a system of preferred numbers used for electronic components, where each decade ($1.0$ to $10.0$) is divided into $N$ logarithmically spaced steps: $R_k = 10^{k/N}$, rounded to standard significant figures.',
    coreTheory: 'Resistor Color Code Mnemonic: "BBROYGBVGW" (Black=0, Brown=1, Red=2, Orange=3, Yellow=4, Green=5, Blue=6, Violet=7, Gray=8, White=9). Multipliers: Gold = 0.1, Silver = 0.01. Tolerances: Brown = ±1%, Red = ±2%, Gold = ±5%, Silver = ±10%, Green = ±0.5%, Blue = ±0.25%, Violet = ±0.1%, Grey = ±0.05%. Decoding Rules: (1) 4-Band: Band 1 (1st digit), Band 2 (2nd digit), Band 3 (Multiplier $10^x$), Band 4 (Tolerance); (2) 5-Band (Precision): Band 1 (1st digit), Band 2 (2nd digit), Band 3 (3rd digit), Band 4 (Multiplier), Band 5 (Tolerance); (3) 6-Band: Adds 6th band for Temperature Coefficient (TCR in ppm/°C). 6th-band TCR colours (IEC 60062, in ppm/°C): Black = 250, Brown = 100, Red = 50, Orange = 15, Yellow = 25, Green = 20, Blue = 10, Violet = 5, Grey = 1. Worked decode: a 10.0 kΩ 6-band part whose 6th band is Brown (100 ppm/°C) drifts by at most 100 ppm of its value per °C — 1 Ω per °C on a 10.0 kΩ part. Standard Series: E12 (12 values/decade, 10% tolerance: 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82); E24 (24 values/decade, 5%); E96 (96 values/decade, 1%).',
    mathematicalModel: [
      {
        id: 'eq-e-series-formula',
        name: 'EIA E-Series Decade Logarithmic Step Formula',
        latex: 'R_n = 10^{\\frac{n}{N}} \\quad (n = 0, 1, 2, \\dots, N-1)',
        plain: 'R_n = 10^(n / N)',
        variables: [
          { symbol: 'R_n', meaning: 'Nominal Value in Decade [1.0 to 10.0]', unit: 'Normalized Ratio' },
          { symbol: 'N', meaning: 'Series Number (e.g. 12, 24, 96, 192)', unit: 'Steps per Decade' },
          { symbol: 'n', meaning: 'Index Step within Decade', unit: 'Integer' }
        ],
        workedSubstitution: 'For E12 series (N=12), step n=3: R_3 = 10^(3/12) = 10^(0.25) = 1.778 => Rounded to standard value 1.8 (or 18 Ω, 180 Ω, 1.8 kΩ...)',
        result: 'R_3 = 1.8 (Standard E12 Value)'
      }
    ],
    derivationSteps: [
      'To prevent gaps and unnecessary overlaps between adjacent tolerance bands, the ratio between adjacent values must be constant: $R_{k+1} / R_k = C$.',
      'For a decade spanning from 1.0 to 10.0 with $N$ steps: $C^N = 10 \\implies C = \\sqrt[N]{10} = 10^{1/N}$.',
      'The $n$-th preferred value is: $R_n = R_0 \\cdot C^n = 1.0 \\cdot 10^{n/N}$.',
      'For $N=24$ (E24 5% series): $C = 10^{1/24} \\approx 1.10$. Each value is ~10% larger than the previous, perfectly matching ±5% tolerance overlap: $(1 - 0.05) \\cdot R_{k+1} \\approx (1 + 0.05) \\cdot R_k$.'
    ],
    assumptions: ['Decade values scale uniformly by factors of 10 (1.0Ω, 10Ω, 100Ω, 1kΩ, 10kΩ, 100kΩ, 1MΩ, 10MΩ)'],
    workedExample: {
      problemStatement: 'Decode the following two axial through-hole resistors: (a) 4-Band: Yellow - Violet - Orange - Gold. (b) 5-Band: Brown - Black - Black - Red - Brown. Calculate their nominal values, tolerance ranges, and determine their E-series standard category.',
      givenValues: {
        'Resistor A Bands': 'Yellow (4), Violet (7), Orange (10^3), Gold (±5%)',
        'Resistor B Bands': 'Brown (1), Black (0), Black (0), Red (10^2), Brown (±1%)'
      },
      stepByStepSolution: [
        'Step 1: Decode Resistor A (4-Band): Digits = 4 and 7 => 47; Multiplier = 10^3 (1,000); Tolerance = ±5%.',
        'Step 2: Compute nominal value A: R_A = 47 · 1,000 Ω = 47,000 Ω = 47.0 kΩ ± 5%.',
        'Step 3: Calculate tolerance range A: R_min = 47k · 0.95 = 44.65 kΩ; R_max = 47k · 1.05 = 49.35 kΩ (E24/E12 Standard).',
        'Step 4: Decode Resistor B (5-Band Precision): Digits = 1, 0, 0 => 100; Multiplier = 10^2 (100); Tolerance = ±1%.',
        'Step 5: Compute nominal value B: R_B = 100 · 100 Ω = 10,000 Ω = 10.0 kΩ ± 1%.',
        'Step 6: Calculate tolerance range B: R_min = 10k · 0.99 = 9.90 kΩ; R_max = 10k · 1.01 = 10.10 kΩ (E96 1% Standard).'
      ],
      finalAnswer: 'Resistor A: 47 kΩ ± 5% (Range: 44.65kΩ - 49.35kΩ); Resistor B: 10.0 kΩ ± 1% (Range: 9.90kΩ - 10.10kΩ)'
    },
    circuitDiagram: {
      title: 'Resistor Color Band Decoding Reference Chart',
      circuitId: 'resistor-color-code-chart',
      type: 'SCHEMATIC',
      asciiDiagram: `  4-BAND RESISTOR:
      +--[ Band 1 ]-[ Band 2 ]-[ Band 3 (x10^N) ]----[ Band 4 (Tol) ]--+
      |    Yellow      Violet       Orange               Gold           |
      |      4           7          x 1,000              ± 5%           |
      +------------------------ 47,000 Ω (47 kΩ) ± 5% -----------------+

  5-BAND PRECISION RESISTOR:
      +--[ Band 1 ]-[ Band 2 ]-[ Band 3 ]-[ Band 4 (x10^N) ]---[ Band 5 (Tol) ]--+
      |    Brown       Black       Black       Red                 Brown         |
      |      1           0           0        x 100                ± 1%          |
      +------------------------ 10,000 Ω (10.0 kΩ) ± 1% -------------------------+`,
      schematicNodes: ['Lead 1', 'Digit Bands', 'Multiplier Band', 'Tolerance Gap Band', 'Lead 2'],
      diagramExplanation: {
        whatItRepresents: 'Structure and spacing of 4-band and 5-band color coded axial resistors.',
        keyParts: ['Significant Digit Bands', 'Decade Multiplier Band', 'Tolerance Band (separated by wider physical gap)', 'Temperature Coefficient Band (6-band only)'],
        signalRelationships: 'Digits form a base integer multiplied by 10 raised to the power of the multiplier band.',
        whatToNotice: 'The tolerance band is separated from the multiplier band by a wider mechanical gap to indicate reading direction from left to right.',
        commonMistake: 'Reading the color bands backward starting from the tolerance band (e.g. reading Gold as the first band).'
      }
    },
    visuals: [
      {
        id: "ch4-l03-v1",
        kind: "PHOTO",
        placement: "INTRO",
        title: "The value is printed — in colour",
        caption: "This 100 Ω axial resistor carries no digits at all: its bands are the datasheet. Four bands give two digits, a multiplier and a tolerance; five bands add a third digit for precision parts.",
        photo: {
          src: "/photos/ch4-l03-color-bands.jpg",
          alt: "The value is printed — in colour",
          fileName: "100 ohms 5% axial resistor.jpg",
          credit: "oomlout",
          license: "CC BY-SA 2.0",
          licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:100_ohms_5%25_axial_resistor.jpg",
        },
      },
      {
        id: "ch4-l03-v2",
        kind: "DIAGRAM",
        placement: "THEORY",
        title: "Decoding 47 kΩ",
        caption: "Yellow (4), violet (7), orange (×1,000), gold (±5%): 47 × 1,000 = 47 kΩ, and the real part may sit anywhere from 44.65 to 49.35 kΩ. Read from the end opposite the widely-spaced tolerance band.",
        diagramId: "ch4-d-color-bands",
      },
      {
        id: "ch4-l03-v3",
        kind: "PROCESS",
        placement: "MECHANISM",
        title: "Five bands, finer values",
        caption: "Precision parts need three significant digits: brown-black-black-red-brown decodes as 100 × 100 = 10.0 kΩ ±1%. That extra digit is what separates E24 stock from E96 precision stock.",
        diagramId: "ch4-p-five-band-decode",
      },
      {
        id: "ch4-l03-v5",
        kind: "DIAGRAM",
        placement: "MECHANISM",
        title: "The complete colour-code reference",
        caption: "Every band colour with its digit, multiplier and tolerance, exactly as printed on real parts. Below the table, the lesson's two worked decodes: the 4-band 47 kΩ ±5% and the 5-band precision 10.0 kΩ ±1%. Read from the end opposite the widely-spaced tolerance band.",
        primary: true,
        diagramId: "ch4-d-color-code-table",
      },
      {
        id: "ch4-l03-v4",
        kind: "PHOTO",
        placement: "APPLICATION",
        title: "Trust, but verify with an ohmmeter",
        caption: "Colour codes tell you the nominal value; an ohmmeter tells you the truth about the part in your hand. Vintage instruments like this bakelite ohmmeter did the same job today's DMM resistance range does.",
        photo: {
          src: "/photos/ch4-l03-measuring-resistor.jpg",
          alt: "Trust, but verify with an ohmmeter",
          fileName: "Vintage Ohmmeter Bakelite case.jpg",
          credit: "Mister rf",
          license: "CC BY-SA 4.0",
          licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:Vintage_Ohmmeter_Bakelite_case.jpg",
        },
      },
    ],
    practicalInterpretation: [
      'Orientation Identification: The first band is located closest to the edge of the resistor body, while the tolerance band (Gold/Silver/Brown) is offset by a wider spacing. If a band is Gold or Silver, it can NEVER be the first band.',
      'BOM Optimization: Standardize analog designs around E24 (5%) or E96 (1%) values. Using 10 kΩ, 4.7 kΩ, 1.0 kΩ, 100 Ω, and 2.2 kΩ across multiple circuit blocks allows high-volume reel purchasing discounts.'
    ],
    measurementProcedure: {
      tool: 'DMM',
      steps: [
        'Set bench DMM to Resistance mode and perform lead zeroing (REL / Null).',
        'Connect DMM Kelvin clips to resistor leads.',
        'Compare measured resistance against nominal decoded value.',
        'Verify error $|R_{\\text{measured}} - R_{\\text{nominal}}| / R_{\\text{nominal}} \\le \\text{Tolerance}\\%$.'
      ],
      expectedReading: 'Reading falls strictly within the lower and upper tolerance boundaries.',
      safetyPrecautions: ['Do not hold both resistor leads with bare fingers, as human skin resistance (100 kΩ - 1 MΩ) shunts the measurement.']
    },
    commonMisconceptions: [
      {
        misconception: 'A 100 Ω 5% resistor will always measure exactly 100.00 Ω when brand new.',
        scientificReality: '5% tolerance means the manufacturer guarantees the resistance lies anywhere between 95.0 Ω and 105.0 Ω. True 100.00 Ω precision requires 0.1% or 0.01% precision thin-film resistors.'
      }
    ],
    troubleshootingMatrix: [
      {
        symptom: 'Analog voltage reference circuit has 8% output voltage error despite using 1% schematic calculations',
        probableCause: 'Assembler mistakenly inserted a 5% carbon film resistor instead of specified 1% metal film resistor',
        diagnosticCheck: 'Check 5th color band on resistor body or measure out-of-circuit resistance with a precision DMM',
        remedy: 'Replace component with specified 1% E96 metal film resistor'
      }
    ],
    hardwareApplication: 'PCB manufacturing assembly, schematic BOM standardization, breadboard prototyping, and component verification.',
    practiceQuestions: [
      {
        id: 'q-res-03',
        question: 'What is the nominal value and tolerance of a 4-band resistor with color bands: Red - Red - Yellow - Gold?',
        options: [
          '2.2 kΩ ± 10%',
          '22 kΩ ± 5%',
          '220 kΩ ± 5%',
          '2.2 MΩ ± 5%'
        ],
        correctOptionIndex: 2,
        explanation: 'Red = 2, Red = 2, Yellow = 10^4 (10,000), Gold = ±5%. Value = 22 * 10,000 Ω = 220,000 Ω = 220 kΩ ± 5%.',
        hint: 'Yellow multiplier is 10^4 (four zeros).'
      }
    ],
    masteryCheck: {
      prompt: 'Explain the mathematical principle behind the EIA E24 standard resistor series, deriving why the values are distributed logarithmically rather than linearly.',
      rubricCriteria: [
        'Explains that equal linear spacing (e.g. 10Ω, 20Ω, 30Ω...) creates massive percentage gaps at low values (100% gap between 10 and 20) and tiny percentage gaps at high values (1% gap between 990 and 1000).',
        'Derives logarithmic distribution formula $R_n = 10^{n/24}$, showing that each successive value is $\\approx 10^{1/24} \\approx 1.10$ times (10% higher) than the preceding value.',
        'Demonstrates that this 10% spacing allows ±5% tolerance bands to seamlessly touch without wasteful overlapping or un-covered gaps.'
      ]
    },
    bookReferences: [
      {
        bookId: 'practical-electronics-for-inventors',
        bookTitle: 'Practical Electronics for Inventors (4th Edition)',
        author: 'Scherz & Monk',
        chapter: 'Chapter 3: Resistors',
        pageNumber: 238,
        sectionTitle: '3.2 Resistor Color Code and Standard Values'
      }
    ],
    punjabiSummary: 'ਕਲਰ ਕੋਡ ਅਤੇ ਸਟੈਂਡਰਡ ਵੈਲਯੂਜ਼ (Color Codes & E-Series): ਰਸਿਸਟਰਾਂ ਦੇ ਰੰਗ (BBROYGBVGW) ਉਹਨਾਂ ਦੇ ਮੁੱਲ ਅਤੇ ਟਾਲਰੈਂਸ (Tolerance - ਗੋਲਡ = 5%, ਬ੍ਰਾਊਨ = 1%) ਦਰਸਾਉਂਦੇ ਹਨ। ਉਦਯੋਗ ਵਿੱਚ ਰਸਿਸਟਰ ਲੀਨੀਅਰ ਦੀ ਬਜਾਏ ਲਾਗਰਿਥਮਿਕ E-ਸੀਰੀਜ਼ (E12, E24, E96) ਵਿੱਚ ਬਣਾਏ ਜਾਂਦੇ ਹਨ ਤਾਂ ਜੋ ਕੋਈ ਵੀ ਮੁੱਲ ਬਿਨਾਂ ਵਾਧੂ ਖਰਚੇ ਦੇ ਕਵਰ ਹੋ ਸਕੇ।'
  },
  {
    id: 'res-smd-markings-packages',
    stageId: 'STAGE_0_FOUNDATIONS',
    chapterId: 'CH_4_RESISTORS',
    level: 'LEVEL_1_FOUNDATIONS',
    depthClassification: 'CORE',
    moduleTitle: 'Chapter 4: Practical Resistors & Component Technologies',
    title: 'SMD Resistor Markings (3-Digit, 4-Digit, EIA-96) & Metric/Imperial Package Footprints',
    shortDescription: 'Master decoding Surface Mount Device (SMD) chip resistor markings including 3-digit, 4-digit, R-delimiter decimals, and the EIA-96 alphanumeric lookup system, along with imperial vs metric package footprints (0201 to 2512).',
    estimatedMinutes: 24,
    learningObjectives: [
      'Decode 3-digit (5% tolerance) and 4-digit (1% tolerance) SMD resistor marking codes instantly.',
      'Decode EIA-96 precision 1% alphanumeric codes using 2-digit value lookups and multiplier letter codes.',
      'Interpret decimal "R" notation for sub-10 ohm and fractional milliohm current sense shunts.',
      'Compare standard imperial (0402, 0603, 0805, 1206, 2512) and metric (1005, 1608, 2012, 3216, 6432) package dimensions and power ratings.'
    ],
    prerequisites: ['res-color-codes-standard-values', 'ch2-conductance'],
    whyItMatters: 'Over 95% of modern electronics uses SMD components; confusing imperial 0603 with metric 0603 (which is actually imperial 0201) leads to un-solderable PCBs and board-level assembly failures.',
    intuitionAnalogy: 'Think of SMD resistor codes like scientific notation written on a grain of rice: because there is no room to print color bands, engineers use compact numeric exponents (e.g. 472 = $47 \\times 10^2 = 4.7\\text{ k}\\Omega$) and alphanumeric lookup hashes (e.g. 01C = $100 \\times 10^2 = 10\\text{ k}\\Omega$).',
    microscopicPhysics: 'In miniature SMD packages (like 0402 or 0201), the physical chip surface area is less than $1.0\\text{ mm}^2$. Printing 4 numerical digits becomes unreadable under factory microscopes, necessitating the compressed 3-character EIA-96 standard code.',
    formalDefinition: 'SMD Resistor Markings are standardized alphanumeric conventions (IEC 60062 / EIA-96) printed on planar ceramic chip resistors to indicate nominal resistance value and tolerance in miniature surface-mount packaging.',
    coreTheory: 'Marking Systems: (1) 3-Digit System (Standard 5%): First two digits are significant figures; 3rd digit is the multiplier power of 10. (e.g., "103" = $10 \\times 10^3 = 10\\text{ k}\\Omega$; "470" = $47 \\times 10^0 = 47\\ \\Omega$); (2) 4-Digit System (Standard 1%): First three digits are significant figures; 4th digit is the multiplier. (e.g., "1002" = $100 \\times 10^2 = 10.0\\text{ k}\\Omega$; "4701" = $470 \\times 10^1 = 4.70\\text{ k}\\Omega$); (3) "R" Decimal Point Delimiter: Used when resistance is below standard integer base. (e.g., "4R7" = $4.7\\ \\Omega$; "R050" = $0.050\\ \\Omega = 50\\text{ m}\\Omega$; "0R00" = $0.00\\ \\Omega$ Zero-Ohm Jumper); (4) EIA-96 System (Precision 1% in 0603): 2-digit number (01 to 96) represents E96 value from lookup table, followed by a Multiplier Letter ($Z=0.001, Y=0.01, X=0.1, A=1, B=10, C=100, D=1000, E=10000, F=100000$). E.g. "01" = 100, so "01C" = $100 \\times 100 = 10.0\\text{ k}\\Omega$.',
    mathematicalModel: [
      {
        id: 'eq-smd-power-density',
        name: 'SMD Package Power Dissipation Limit Formula',
        latex: 'P_{\\text{max}} = \\frac{T_{J,\\text{max}} - T_A}{R_{\\theta JA}}',
        plain: 'P_max = (T_J,max - T_A) / R_theta_JA',
        variables: [
          { symbol: 'P_{\\text{max}}', meaning: 'Maximum Allowable Continuous Power Dissipation', unit: 'Watts (W)' },
          { symbol: 'T_{J,\\text{max}}', meaning: 'Maximum Allowable Resistive-Film Hot-Spot Temperature (a resistor has no semiconductor junction; its heat leaves via the terminations and solder joints)', unit: '°C (typically 125°C to 155°C)' },
          { symbol: 'T_A', meaning: 'Ambient Operating Temperature', unit: '°C' },
          { symbol: 'R_{\\theta JA}', meaning: 'Thermal Resistance, Termination-to-Ambient (board-dependent)', unit: '°C/W' }
        ],
        workedSubstitution: '0805 SMD package with R_theta_JA ≈ 300 °C/W (order-of-magnitude estimate only — the true figure depends on the board copper), T_max = 125°C, T_A = 50°C => P_max ≈ (125 - 50) / 300 = 75 / 300 ≈ 0.250 W. This rough thermal estimate does NOT set the rating: the standard 0805 rating is 1/8 W (see result).',
        result: 'Standard 0805 rating = 1/8 W (125 mW, Yageo RC series at 70°C); 1/4 W in this footprint is a high-power variant only'
      }
    ],
    derivationSteps: [
      'In EIA-96 system, 96 standardized E96 decade values are indexed sequentially from 01 (value 100) to 96 (value 976).',
      'Look up the 2-digit index in the EIA-96 table: Index $01 = 100$, Index $12 = 130$, Index $24 = 174$, Index $47 = 301$, Index $68 = 499$.',
      'Determine multiplier from the suffix letter: $Z = 10^{-3}, Y = 10^{-2}, X = 10^{-1}, A = 10^0, B = 10^1, C = 10^2, D = 10^3, E = 10^4, F = 10^5$.',
      'Multiply base value by multiplier: $R = \\text{Base} \\times \\text{Multiplier}$. Example: "68C" $\\implies 499 \\times 10^2 = 49,900\\ \\Omega = 49.9\\text{ k}\\Omega$.'
    ],
    assumptions: ['0402 and 0201 packages are often un-marked due to microscopic size; values must be tracked via tape-and-reel labels'],
    workedExample: {
      problemStatement: 'Decode the exact resistance values for the following SMD chip markings: (a) "332", (b) "4701", (c) "R020", (d) "01A", (e) "68B", (f) "000". Identify the typical package power ratings for 0402, 0603, 0805, 1206, and 2512 footprints.',
      givenValues: {
        'Marking Codes': '332, 4701, R020, 01A, 68B, 000'
      },
      stepByStepSolution: [
        'Step 1: Decode "332" (3-Digit): 33 · 10^2 = 3,300 Ω = 3.3 kΩ (5% standard).',
        'Step 2: Decode "4701" (4-Digit): 470 · 10^1 = 4,700 Ω = 4.70 kΩ (1% precision).',
        'Step 3: Decode "R020" (R Delimiter): R represents decimal point => 0.020 Ω = 20 mΩ (precision current sense shunt).',
        'Step 4: Decode "01A" (EIA-96): Code 01 = 100, Letter A = x1 => 100 · 1 = 100 Ω 1%.',
        'Step 5: Decode "68B" (EIA-96): Code 68 = 499, Letter B = x10 => 499 · 10 = 4,990 Ω = 4.99 kΩ 1%.',
        'Step 6: Decode "000": Zero-Ohm Jumper (used as a 0 Ω PCB link; its small resistance is vendor-dependent — Yageo RC_L jumpers are rated < 50 mΩ maximum, and sub-20 mΩ parts exist from other vendors).',
        'Step 7: Decode "68Z" (EIA-96): Code 68 = 499, Letter Z = x0.001 => 499 · 0.001 = 0.499 Ω 1% (the Z multiplier covers sub-1 Ω 1% values, e.g. current-sense parts).',
        'Step 8: Map standard SMD power ratings (Yageo RC series, rated at 70°C): 0402 = 1/16 W (62.5 mW); 0603 = 1/10 W (100 mW); 0805 = 1/8 W (125 mW); 1206 = 1/4 W (250 mW); 2512 = 1.0 W (1000 mW). Higher figures sold for the same footprint (e.g. 1/4 W in 0805, 1/2 W in 1206, 2.0 W in 2512) are high-power variants, not the standard rating — always check the exact series datasheet.'
      ],
      finalAnswer: '332 = 3.3kΩ; 4701 = 4.7kΩ; R020 = 20mΩ; 01A = 100Ω; 68B = 4.99kΩ; 000 = Zero-Ohm Jumper'
    },
    circuitDiagram: {
      title: 'SMD Chip Resistor Package Footprint & Marking Comparison',
      circuitId: 'smd-resistor-footprints-markings',
      type: 'SCHEMATIC',
      asciiDiagram: `  (A) 3-DIGIT & 4-DIGIT MARKINGS:
      +-------------+        +---------------+
      |    [ 103 ]  |        |    [ 1002 ]   |
      +-------------+        +---------------+
      10 x 10^3 = 10 kΩ      100 x 10^2 = 10.0 kΩ (1%)

  (B) EIA-96 PRECISION 1% & KELVIN SHUNT:
      +-------------+        +---------------+
      |    [ 01C ]  |        |    [ R010 ]   |
      +-------------+        +---------------+
      01(100) x C(10^2)      R represents decimal point:
      = 10.0 kΩ 1%           0.010 Ω = 10 mΩ Current Shunt

  (C) SMD IMPERIAL VS METRIC FOOTPRINT SIZES:
      0402 (1.0 x 0.5 mm) -> 1/16 W  |  0603 (1.6 x 0.8 mm) -> 1/10 W
      0805 (2.0 x 1.25 mm)-> 1/8 W   |  1206 (3.2 x 1.6 mm) -> 1/4 W
      2512 (6.3 x 3.2 mm) -> 1.0 W   (Heavy Current Sense Footprint)`,
      schematicNodes: ['SMD Solder Pad 1', 'Top Alphanumeric Marking', 'SMD Solder Pad 2'],
      diagramExplanation: {
        whatItRepresents: 'Standard SMD chip markings and physical scale comparisons.',
        keyParts: ['3-Digit 5% Top Code', '4-Digit 1% Top Code', 'EIA-96 1% Code', 'Current Shunt R-Notation', 'Package Footprint Scale'],
        signalRelationships: 'Larger physical footprints (0805 vs 0402) possess lower thermal resistance $R_{\\theta JA}$ and higher power handling.',
        whatToNotice: 'Zero-ohm jumpers (marked "0" or "000") allow automated pick-and-place machines to bridge PCB traces without flying wires.',
        commonMistake: 'Confusing Imperial 0603 ($1.6 \\times 0.8\\text{ mm}$) with Metric 0603 ($0.6 \\times 0.3\\text{ mm}$, which is Imperial 0201).'
      }
    },
    visuals: [
      {
        id: "ch4-l04-v1",
        kind: "PHOTO",
        placement: "INTRO",
        title: "Chips on a real board",
        caption: "Soldered SMD chips at macro range: ceramic-bodied parts a few millimetres long, one showing its printed code. At this scale there is no room for colour bands — the value is compressed into digits and letters.",
        photo: {
          src: "/photos/ch4-l04-smd-chips.jpg",
          alt: "Chips on a real board",
          fileName: "Smd chip.jpg",
          credit: "WizardTim",
          license: "CC BY 4.0",
          licenseUrl: "https://creativecommons.org/licenses/by/4.0",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:Smd_chip.jpg",
        },
      },
      {
        id: "ch4-l04-v2",
        kind: "DIAGRAM",
        placement: "THEORY",
        title: "Four codes, one idea",
        caption: "103, 1002, 01C and R010 all say the same kind of thing: significant digits times a power of ten. The R in R010 is a decimal point — that part is a 10 mΩ current-sense shunt, not a broken label.",
        primary: true,
        diagramId: "ch4-d-smd-markings",
      },
      {
        id: "ch4-l04-v3",
        kind: "PROCESS",
        placement: "MECHANISM",
        title: "Size is a power rating",
        caption: "The package ladder is drawn to scale: an 0402 is 1.0 mm long and rated 1/16 W; a 2512 is 6.3 mm and rated 1 W. Heat leaves through the pads, so footprint area — not the film — sets the wattage.",
        diagramId: "ch4-p-package-ladder",
      },
      {
        id: "ch4-l04-v4",
        kind: "PHOTO",
        placement: "APPLICATION",
        title: "Machines place what hands cannot",
        caption: "A pick-and-place machine setting chips at tens of thousands per hour. The standard footprints in this lesson exist so that this machine, its nozzles and its solder-paste stencils can all agree on geometry.",
        photo: {
          src: "/photos/ch4-l04-pick-place.jpg",
          alt: "Machines place what hands cannot",
          fileName: "Juki KE-2080L by Megger.jpg",
          credit: "Megger Ltd.",
          license: "CC BY 3.0",
          licenseUrl: "https://creativecommons.org/licenses/by/3.0",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:Juki_KE-2080L_by_Megger.jpg",
        },
      },
    ],
    practicalInterpretation: [
      'Zero-Ohm Jumpers: Widely used to select hardware options (e.g. 3.3V vs 5V logic selection) or route a trace over another trace on single-layer or double-layer PCB designs without requiring extra vias.',
      'Solder Fillet Inspection: For 0603 and 0805 packages, proper solder paste volume forms a concave meniscus fillet up the side metal termination. Tombstoning (component standing up vertically during reflow) occurs if pad thermal masses are uneven.'
    ],
    measurementProcedure: {
      tool: 'DMM',
      steps: [
        'Use SMD tweezer probes connected to a precision DMM in resistance mode.',
        'Place tweezer tips across the two metal end terminations of the SMD chip on the PCB (with circuit powered OFF).',
        'Verify in-circuit resistance matches top marking (note: parallel circuit paths may lower measured reading).'
      ],
      expectedReading: 'Matches decoded code within 1% or 5% tolerance.',
      safetyPrecautions: ['Do not apply excessive mechanical pressure with metal probe tips to avoid cracking the ceramic substrate.']
    },
    commonMisconceptions: [
      {
        misconception: 'An SMD resistor marked "000" is a dead short that will blow a fuse.',
        scientificReality: 'A "000" SMD resistor is a legitimate Zero-Ohm Jumper engineered as a 0 Ω link with a rated maximum current (e.g. 1A to 2A) and small contact resistance (vendor-dependent; Yageo RC_L rates its jumpers at < 50 mΩ maximum), intentionally used for PCB configuration.'
      }
    ],
    troubleshootingMatrix: [
      {
        symptom: 'SMD resistors cracking and creating intermittent open circuits after PCB depaneling / board flexing',
        probableCause: 'Mechanical stress cracking ceramic alumina substrate due to placing rigid SMD resistors parallel to PCB v-score break lines',
        diagnosticCheck: 'Inspect chip under 50x microscope for microscopic hairline fracture along ceramic body',
        remedy: 'Rotate SMD resistors 90 degrees perpendicular to break lines or use soft-termination (flexible polymer) SMD resistors'
      }
    ],
    hardwareApplication: 'High-density PCB assemblies, smartphone logic boards, automotive ECUs, IoT wireless nodes, and power telemetry modules.',
    practiceQuestions: [
      {
        id: 'q-res-04',
        question: 'What is the nominal resistance value of an SMD chip resistor marked "47R0"?',
        options: [
          '4.7 Ω',
          '47.0 Ω',
          '470 Ω',
          '4.7 kΩ'
        ],
        correctOptionIndex: 1,
        explanation: 'In 4-digit notation with an "R", the R denotes the decimal point: "47R0" represents 47.0 Ω with 1% precision.',
        hint: 'Replace the letter R with a decimal point.'
      }
    ],
    masteryCheck: {
      prompt: 'Explain how to decode the EIA-96 SMD marking "01C", and describe why the electronics industry created the EIA-96 standard instead of simply printing 4-digit numbers on 0603 packages.',
      rubricCriteria: [
        'Decodes "01C": Looks up code 01 in E96 table (value = 100), recognizes letter C as multiplier 10^2 (100), computing $100 \\times 100 = 10,000\\ \\Omega = 10.0\\text{ k}\\Omega$ 1%.',
        'Explains that on miniature 0603 packages ($1.6 \\times 0.8\\text{ mm}$), printing 4 readable numeric digits exceeds laser resolution and optical character recognition (OCR) limits.',
        'Concludes that EIA-96 compresses a full 3-significant-digit 1% precision value into exactly 3 characters, enabling high-speed optical inspection.'
      ]
    },
    bookReferences: [
      {
        bookId: 'practical-electronics-for-inventors',
        bookTitle: 'Practical Electronics for Inventors (4th Edition)',
        author: 'Scherz & Monk',
        chapter: 'Chapter 3: Resistors',
        pageNumber: 241,
        sectionTitle: '3.3 Surface-Mount Resistors'
      }
    ],
    punjabiSummary: 'SMD ਰਸਿਸਟਰ ਕੋਡ (SMD Markings): 3-ਡਿਜਿਟ ਕੋਡ (ਜਿਵੇਂ 103 = 10 kΩ), 4-ਡਿਜਿਟ ਕੋਡ (1002 = 10.0 kΩ 1%), ਅਤੇ EIA-96 ਕੋਡ (01C = 10.0 kΩ) SMD ਚਿੱਪਾਂ ਉੱਤੇ ਛਾਪੇ ਜਾਂਦੇ ਹਨ। "R" ਅੱਖਰ ਡੈਸੀਮਲ ਪੁਆਇੰਟ ਨੂੰ ਦਰਸਾਉਂਦਾ ਹੈ (ਜਿਵੇਂ 4R7 = 4.7 Ω, R050 = 50 mΩ ਸ਼ੰਟ)।'
  },
  {
    id: 'res-power-derating-thermal',
    stageId: 'STAGE_0_FOUNDATIONS',
    chapterId: 'CH_4_RESISTORS',
    level: 'LEVEL_1_FOUNDATIONS',
    depthClassification: 'CORE',
    moduleTitle: 'Chapter 4: Practical Resistors & Component Technologies',
    title: 'Resistor Power Ratings, Thermal Derating Curves & Thermal Resistance Physics',
    shortDescription: 'Master the physics of resistor power dissipation, thermal resistance ($R_{\\theta JA}$), internal hotspot temperatures, high-ambient thermal derating curves, and safe operating power margins.',
    estimatedMinutes: 24,
    learningObjectives: [
      'Calculate steady-state resistor core hotspot temperature using thermal resistance: $T_J = T_A + (P \\cdot R_{\\theta JA})$.',
      'Read and apply manufacturer Power Derating Curves for high ambient temperatures ($> 70^\\circ\\text{C}$).',
      'Select appropriate resistor power ratings applying conservative engineering derating factors (50% rule of thumb).',
      'Explain the thermal degradation mechanisms of solder joints and PCB FR4 substrates caused by overheated resistors.'
    ],
    prerequisites: ['res-fundamentals-roles', 'ch2-power'],
    whyItMatters: 'Operating a resistor at 100% of its rated power in an enclosed industrial enclosure where internal ambient reaches 85°C causes thermal runaway, burned PCB laminates, and open-circuit component failure.',
    intuitionAnalogy: 'Think of a resistor like an incandescent lightbulb inside a sealed plastic box: the electrical power entering the filament is 100% converted to heat. If the room is already hot (high ambient temperature), the bulb cannot shed heat into the surrounding air, and the glass housing will melt unless you reduce the wattage.',
    microscopicPhysics: 'Thermal energy generated by Joule scattering ($I^2 R$) flows from the resistive film through the ceramic core and metal leads into the PCB copper planes via Fourier’s Law of Heat Conduction: $q = -k \\nabla T$. The thermal resistance $R_{\\theta JA}$ (in °C/W) represents the temperature gradient required to drive 1 Watt of thermal heat flux into the environment.',
    formalDefinition: 'A Resistor Power Rating is the maximum continuous electrical power (in Watts) that a resistor can dissipate at a standard reference ambient temperature ($T_{\\text{amb}} = 70^\\circ\\text{C}$) without exceeding its maximum rated internal film hot-spot temperature ($T_{J,\\text{max}}$).',
    coreTheory: 'Standard Derating Curve: Resistors are rated for 100% full power from $-55^\\circ\\text{C}$ up to $+70^\\circ\\text{C}$. Above $70^\\circ\\text{C}$, the allowable power decreases linearly down to 0% power at the maximum storage temperature ($T_{\\text{max}} = 125^\\circ\\text{C}$ or $155^\\circ\\text{C}$). Derated Power Formula: $P_{\\text{allowable}} = P_{\\text{rated}} \\cdot \\left[ (T_{\\text{max}} - T_A) / (T_{\\text{max}} - 70^\\circ\\text{C}) \\right]$. Engineering Rule of Thumb: In high-reliability designs, never operate a resistor above 50% of its rated power ($P_{\\text{actual}} \\le 0.50 \\cdot P_{\\text{rated}}$) to maintain surface temperatures below $85^\\circ\\text{C}$ and prevent long-term resistance drift.',
    mathematicalModel: [
      {
        id: 'eq-derating-linear-formula',
        name: 'Resistor Thermal Power Derating Formula',
        latex: 'P_{\\text{derated}} = P_{\\text{nominal}} \\cdot \\left( \\frac{T_{\\text{max}} - T_{\\text{ambient}}}{T_{\\text{max}} - T_{\\text{derate\\_start}}} \\right)',
        plain: 'P_derated = P_nominal * (T_max - T_ambient) / (T_max - T_derate_start)',
        variables: [
          { symbol: 'P_{\\text{derated}}', meaning: 'Maximum Allowable Power at Elevated Ambient', unit: 'Watts (W)' },
          { symbol: 'P_{\\text{nominal}}', meaning: 'Catalog Rated Power at 70°C', unit: 'Watts (W)' },
          { symbol: 'T_{\\text{max}}', meaning: 'Zero-Power Maximum Temperature', unit: '°C (typically 155°C)' },
          { symbol: 'T_{\\text{ambient}}', meaning: 'Actual Surrounding Ambient Operating Temp', unit: '°C' },
          { symbol: 'T_{\\text{derate\\_start}}', meaning: 'Temperature where Derating Begins', unit: '°C (typically 70°C)' }
        ],
        workedSubstitution: 'P_nominal = 1.0 W (2512 package), T_max = 155°C, T_ambient = 105°C in automotive engine bay => P_derated = 1.0 * (155 - 105) / (155 - 70) = 1.0 * (50 / 85) = 0.588 Watts',
        result: 'P_derated = 588 mW (Maximum Safe Power at 105°C)'
      }
    ],
    derivationSteps: [
      'Thermal equilibrium states that generated electrical power equals heat dissipated into ambient: $P = (T_J - T_A) / R_{\\theta JA}$.',
      'At rated power $P_{\\text{rated}}$ and standard rating temperature $T_{\\text{derate}} = 70^\\circ\\text{C}$, the junction reaches its maximum limit: $T_{J,\\text{max}} = 70^\\circ\\text{C} + P_{\\text{rated}} \\cdot R_{\\theta JA}$.',
      'Rearrange for thermal resistance: $R_{\\theta JA} = (T_{J,\\text{max}} - 70^\\circ\\text{C}) / P_{\\text{rated}}$.',
      'At elevated ambient $T_A > 70^\\circ\\text{C}$, the allowable power $P(T_A)$ is limited by the same maximum junction temperature: $T_{J,\\text{max}} = T_A + P(T_A) \\cdot R_{\\theta JA}$.',
      'Substitute $R_{\\theta JA}$: $P(T_A) = (T_{J,\\text{max}} - T_A) / R_{\\theta JA} = P_{\\text{rated}} \\cdot [ (T_{J,\\text{max}} - T_A) / (T_{J,\\text{max}} - 70^\\circ\\text{C}) ]$.'
    ],
    assumptions: ['Steady-state thermal equilibrium', 'Constant convective cooling and standard 2-layer PCB copper pour'],
    workedExample: {
      problemStatement: 'A power supply feedback shunt resistor has $R = 0.50\\ \\Omega$ and carries a continuous DC current of $I = 1.2\\text{ A}$. (a) Calculate the actual power dissipated in the resistor. (b) If the circuit operates inside an enclosed case at $T_A = 85^\\circ\\text{C}$, and you have a 1/2 Watt 1206 resistor (a high-power variant — a standard 1206 is rated 1/4 W) ($T_{\\text{derate}} = 70^\\circ\\text{C}$, $T_{\\text{max}} = 155^\\circ\\text{C}$), determine if this resistor is safe to use. (c) Select a properly rated package applying a 50% design margin.',
      givenValues: {
        'Current (I)': '1.2 A',
        'Resistance (R)': '0.50 Ω',
        'Ambient Temperature (T_A)': '85 °C',
        'Candidate Resistor Rating': '0.50 W (1206 footprint, high-power variant; a standard 1206 is rated 0.25 W)',
        'T_max': '155 °C',
        'T_derate': '70 °C'
      },
      stepByStepSolution: [
        'Step 1: Calculate actual electrical power dissipated: P_actual = I^2 · R = (1.2 A)^2 · 0.50 Ω = 1.44 · 0.50 = 0.720 Watts (720 mW).',
        'Step 2: Check candidate resistor rating: The candidate is a high-power-variant 1206 rated 0.50 W (a standard 1206 is rated only 0.25 W). Even the variant’s 0.50 W rating is exceeded immediately by 0.72W.',
        'Step 3: Calculate derated allowable power for candidate at 85°C: P_allowable = 0.50 W · [ (155 - 85) / (155 - 70) ] = 0.50 · (70 / 85) = 0.412 Watts.',
        'Step 4: Analyze failure: Actual dissipation (0.72 W) is 175% of allowable limit (0.41 W); the 1206 resistor will overheat and fail.',
        'Step 5: Select proper resistor: Applying a 50% derating margin at 85°C requires P_allowable ≥ P_actual / 0.50 = 0.72 W / 0.50 = 1.44 Watts.',
        'Step 6: Nominal rating needed: P_nominal ≥ 1.44 W / (70 / 85) = 1.44 / 0.8235 = 1.75 Watts. Select a 2.0 Watt 2512 SMD or 3.0 Watt chassis-mount power resistor.'
      ],
      finalAnswer: 'P_actual = 0.72 W; 0.5W (high-power variant) 1206 resistor will fail; Select a 2.0W (2512 SMD) resistor for reliable operation'
    },
    circuitDiagram: {
      title: 'Resistor Thermal Power Derating Curve Graph',
      circuitId: 'resistor-power-derating-curve-graph',
      type: 'FLOWCHART',
      asciiDiagram: `  Percent Rated Power (%)
    100% |========================\\
         |                        \\
     80% |                         \\
         |                          \\
     50% |   [ Safe Continuous Zone] \\
         |                            \\
     20% |                             \\
         |                              \\
      0% +-------+--------+--------+-----+--------> Ambient Temp (°C)
       -55°C    0°C      70°C     100°C 155°C (T_max)
                          ^
                          Derating starts at 70°C`,
      schematicNodes: ['Full Power Zone (-55°C to 70°C)', 'Linear Derating Slope', 'Zero Power Intercept (155°C)'],
      diagramExplanation: {
        whatItRepresents: 'Standard industrial power derating curve showing allowable power vs ambient temperature.',
        keyParts: ['100% Rated Flat Region', '70°C Knee Point', 'Linear Derating Slope', 'T_max Zero-Power Intercept'],
        signalRelationships: 'As ambient temperature rises above 70°C, the allowable electrical wattage drops to prevent junction over-temperature.',
        whatToNotice: 'At 112.5°C (halfway between 70°C and 155°C), the allowable power is exactly 50% of the catalog rating.',
        commonMistake: 'Assuming a 1-Watt resistor can dissipate 1 Watt inside a 100°C automotive enclosure.'
      }
    },
    visuals: [
      {
        id: "ch4-l05-v1",
        kind: "PHOTO",
        placement: "INTRO",
        title: "A resistor built to get hot",
        caption: "An aluminium-housed power resistor: the metal case is a heatsink interface, bolted down so the film's heat has somewhere to go. Power resistors are thermal devices first and electrical devices second.",
        photo: {
          src: "/photos/ch4-l05-power-resistor.jpg",
          alt: "A resistor built to get hot",
          fileName: "Arcol High Power Resistor.jpg",
          credit: "Harke",
          license: "CC BY-SA 3.0",
          licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:Arcol_High_Power_Resistor.jpg",
        },
      },
      {
        id: "ch4-l05-v2",
        kind: "DIAGRAM",
        placement: "THEORY",
        title: "The derating curve",
        caption: "Full rated power is only promised up to the 70 °C knee; beyond it, allowed power falls in a straight line to zero at 155 °C. The worked example's 0.50 W part at 85 °C may only dissipate 0.41 W — and the job needs 0.72 W.",
        primary: true,
        diagramId: "ch4-d-derating-curve",
      },
      {
        id: "ch4-l05-v3",
        kind: "PROCESS",
        placement: "MECHANISM",
        title: "Heat obeys an Ohm's law too",
        caption: "Joule heat is born in the film, then flows through body, leads, board and air — each stage resisting like a resistor. Temperature rise equals power times thermal resistance: ΔT = P × θ.",
        diagramId: "ch4-p-heat-path",
      },
      {
        id: "ch4-l05-v4",
        kind: "PHOTO",
        placement: "APPLICATION",
        title: "Braking resistors dump megajoules",
        caption: "The resistor grid of a modern light-rail train: when the motors brake, their kinetic energy becomes electricity that must be burned off as heat. This is derating physics at city scale — airflow is the heatsink.",
        photo: {
          src: "/photos/ch4-l05-heatsink.jpg",
          alt: "Braking resistors dump megajoules",
          fileName: "LRT-1 Mitsubishi-CAF 4th Gen resistor 2024-05-31.jpg",
          credit: "LMP 2001",
          license: "CC BY-SA 4.0",
          licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:LRT-1_Mitsubishi-CAF_4th_Gen_resistor_2024-05-31.jpg",
        },
      },
    ],
    practicalInterpretation: [
      'PCB Copper Pour Heat Sinking: SMD power resistors shed heat primarily through their solder pads into PCB copper traces. Expanding copper pour area and adding thermal vias to an inner ground plane reduces $R_{\\theta JA}$ by up to 60%, significantly lowering operating temperature.',
      'Solder Joint Fatigue: Continuous thermal cycling ($25^\\circ\\text{C} \\leftrightarrow 100^\\circ\\text{C}$) causes differential thermal expansion between ceramic chip bodies and FR4 PCBs, fracturing solder joints over time if resistors run hot.'
    ],
    measurementProcedure: {
      tool: 'DMM',
      steps: [
        'Use an infrared thermal imaging camera or thermocouple attached with thermal epoxy to the resistor body center.',
        'Power the circuit under maximum worst-case load for 15 minutes to reach steady-state thermal equilibrium.',
        'Measure surface temperature and ensure it remains below $85^\\circ\\text{C}$ to $105^\\circ\\text{C}$.'
      ],
      expectedReading: 'Body temperature stays within manufacturer maximum operating limits.',
      safetyPrecautions: ['Resistor surfaces can exceed 150°C and cause severe skin burns; do not touch operating power resistors.']
    },
    commonMisconceptions: [
      {
        misconception: 'If a resistor’s calculated power dissipation is 0.24W, a 1/4W (0.25W) resistor is perfectly fine to use.',
        scientificReality: 'Operating at 96% of rated power leaves zero margin for ambient temperature rises, airflow loss, or supply voltage spikes. Good engineering practice dictates selecting a 1/2W (0.50W) resistor (50% derating).'
      }
    ],
    troubleshootingMatrix: [
      {
        symptom: 'PCB surface turns dark brown/charred beneath a power resistor after several months of operation',
        probableCause: 'Resistor operating near 100% rating continuously, elevating PCB laminate temperature above its Glass Transition Temperature (Tg ≈ 130°C)',
        diagnosticCheck: 'Measure resistor surface temperature with an IR thermometer or calculate $I^2 R$',
        remedy: 'Upgrade resistor to higher wattage package (e.g. 1W to 3W) and increase PCB copper heatsink area'
      }
    ],
    hardwareApplication: 'Switching power supply current sense shunts, linear voltage regulators, motor drive braking resistors, and LED drivers.',
    practiceQuestions: [
      {
        id: 'q-res-05',
        question: 'A 2.0 Watt power resistor has a maximum temperature rating of 155°C and begins derating at 70°C. What is its maximum allowable power dissipation when operating in an ambient temperature of 112.5°C?',
        options: [
          '0.50 W',
          '1.00 W',
          '1.50 W',
          '2.00 W'
        ],
        correctOptionIndex: 1,
        explanation: 'P_derated = 2.0 W * [ (155 - 112.5) / (155 - 70) ] = 2.0 * (42.5 / 85) = 2.0 * 0.50 = 1.00 Watt.',
        hint: '112.5°C is exactly midway between 70°C and 155°C (50% derating).'
      }
    ],
    masteryCheck: {
      prompt: 'Explain the concept of thermal resistance $R_{\\theta JA}$ and describe three PCB layout techniques an engineer can implement to lower the operating temperature of an SMD power resistor.',
      rubricCriteria: [
        'Defines thermal resistance $R_{\\theta JA}$ as the temperature rise in degrees Celsius per Watt of dissipated power ($^\\circ\\text{C/W}$).',
        'Technique 1: Expanding copper pour area around the resistor solder pads to act as a planar heat spreader.',
        'Technique 2: Placing multiple thermal vias directly beneath or adjacent to the solder pads to conduct heat into internal Ground/Power copper planes.',
        'Technique 3: Orienting the resistor parallel to forced airflow paths and keeping distance from other hot components (inductors, MOSFETs).'
      ]
    },
    bookReferences: [
      {
        bookId: 'art-of-electronics',
        bookTitle: 'The Art of Electronics (3rd Edition)',
        author: 'Horowitz & Hill',
        chapter: 'Chapter 1: Foundations',
        pageNumber: 8,
        sectionTitle: '1.2.4 Power Ratings and Thermal Derating'
      }
    ],
    punjabiSummary: 'ਪਾਵਰ ਰੇਟਿੰਗ ਅਤੇ ਥਰਮਲ ਡੀਰੇਟਿੰਗ (Power Derating): ਰਸਿਸਟਰਾਂ ਵਿੱਚ ਪੈਦਾ ਹੋਈ ਗਰਮੀ ($P = I^2 R$) ਬਾਹਰੀ ਹਵਾ ਵਿੱਚ ਫੈਲਦੀ ਹੈ। ਜਦੋਂ ਵਾਤਾਵਰਣ ਦਾ ਤਾਪਮਾਨ $70^\\circ\\text{C}$ ਤੋਂ ਉੱਪਰ ਜਾਂਦਾ ਹੈ, ਤਾਂ ਰਸਿਸਟਰ ਦੀ ਪਾਵਰ ਸੰਭਾਲਣ ਦੀ ਸਮਰੱਥਾ ਘੱਟ ਜਾਂਦੀ ਹੈ (Derating Curve)। ਭਰੋਸੇਯੋਗ ਡਿਜ਼ਾਈਨ ਲਈ ਰਸਿਸਟਰ ਨੂੰ ਉਸਦੀ ਪੂਰੀ ਸਮਰੱਥਾ ਦੇ 50% ਤੋਂ ਘੱਟ ਪਾਵਰ ’ਤੇ ਚਲਾਉਣਾ ਚਾਹੀਦਾ ਹੈ।'
  },
  {
    id: 'res-high-frequency-parasitics-pulses',
    stageId: 'STAGE_0_FOUNDATIONS',
    chapterId: 'CH_4_RESISTORS',
    level: 'LEVEL_1_FOUNDATIONS',
    depthClassification: 'CORE',
    moduleTitle: 'Chapter 4: Practical Resistors & Component Technologies',
    title: 'High-Frequency Parasitics, Equivalent RF Model & Pulse/Surge Energy Physics',
    shortDescription: 'Master the high-frequency non-ideal equivalent circuit of practical resistors (parasitic series inductance $L_s$ and shunt capacitance $C_p$), impedance vs frequency behavior, and pulse energy withstand ratings ($\\int i^2 dt$).',
    estimatedMinutes: 24,
    learningObjectives: [
      'Analyze the lumped non-ideal equivalent circuit of a practical resistor ($R$ with series $L_s$ and parallel $C_p$).',
      'Explain why wirewound resistors exhibit inductive impedance at frequencies above 100 kHz while thin-film SMD resistors remain purely resistive into gigahertz ranges.',
      'Calculate pulse energy absorption and action integral ($I^2 t$) for high-voltage transient surge events.',
      'Explain how parasitic lead inductance causes ringing and voltage overshoot in high-speed gate driver circuits.'
    ],
    prerequisites: ['res-construction-technologies', 'ch2-conductance'],
    whyItMatters: 'Using an inductive wirewound resistor as a current sense shunt in a 500 kHz GaN fast-switching converter generates massive false inductive voltage spikes ($V = L \\cdot di/dt$), falsely tripping overcurrent protection and destroying power switches.',
    intuitionAnalogy: 'Think of an ideal resistor like pure frictionless sponge that slows water down. In reality, the metal leads and internal geometry act like a tiny water turbine (inductance that opposes rapid changes in flow) and tiny parallel bypass side-channels (capacitance that lets high-frequency ripples skip around the sponge entirely).',
    microscopicPhysics: 'Any current loop possesses magnetic self-inductance ($L = \\Phi / I$), which in axial leaded and wirewound resistors arises from the coiled helical geometry. Parallel capacitance ($C_p$) arises from electrostatic displacement fields across the ceramic substrate and between adjacent spirals of the laser trim groove.',
    formalDefinition: 'A Practical High-Frequency Resistor is a composite impedance element modeled by ideal DC resistance $R_0$ in series with equivalent lead/body inductance $L_s$, all in parallel with end-cap shunt capacitance $C_p$: $Z(s) = \\frac{R_0 + s L_s}{1 + s C_p (R_0 + s L_s)}$.',
    coreTheory: 'RF Impedance Profile: (1) Low Frequency (DC to $f_1$): $|Z(f)| \\approx R_0$ (ideal resistive behavior); (2) Medium-High Frequency: For wirewound/axial resistors with large $L_s$ (5 nH to 500 nH), impedance rises inductively ($|Z| \\approx 2\\pi f L_s$); (3) Ultra-High Frequency (Above self-resonance $f_0 = 1 / [2\\pi \\sqrt{L_s C_p}]$): Shunt capacitance $C_p$ (0.1 pF to 1.0 pF) dominates, causing impedance to collapse ($|Z| \\approx 1 / [2\\pi f C_p]$). Pulse Energy Physics: Short transient pulses ($t_{\\text{pulse}} < 1.0\\text{ ms}$) deposit energy adiabaticly into the resistive element before heat can escape to the ceramic core: $E_{\\text{pulse}} = \\int_0^t v(\\tau) i(\\tau) d\\tau$.',
    mathematicalModel: [
      {
        id: 'eq-resistor-rf-self-resonance',
        name: 'Resistor Parasitic Self-Resonant Frequency Formula',
        latex: 'f_0 = \\frac{1}{2\\pi \\sqrt{L_s \\cdot C_p}}',
        plain: 'f_0 = 1 / (2 * pi * sqrt(L_s * C_p))',
        variables: [
          { symbol: 'f_0', meaning: 'Parasitic Self-Resonant Frequency', unit: 'Hertz (Hz)' },
          { symbol: 'L_s', meaning: 'Parasitic Series Lead/Body Inductance', unit: 'Henries (H)' },
          { symbol: 'C_p', meaning: 'Parasitic Shunt End-Cap Capacitance', unit: 'Farads (F)' }
        ],
        workedSubstitution: 'Axial metal film resistor with L_s = 8.0 nH (8e-9 H) and C_p = 0.50 pF (0.5e-12 F) => f_0 = 1 / [2*pi*sqrt(8e-9 * 0.5e-12)] = 1 / [2*pi*sqrt(4e-21)] = 1 / [2*pi * 6.32e-11] = 2.518e9 Hz = 2.52 GHz',
        result: 'f_0 = 2.52 GHz (Purely resistive up to ~250 MHz)'
      }
    ],
    derivationSteps: [
      'Write the total admittance of the lumped equivalent model: $Y(s) = s C_p + \\frac{1}{R_0 + s L_s}$.',
      'Invert to obtain complex impedance: $Z(s) = \\frac{R_0 + s L_s}{1 + s C_p R_0 + s^2 L_s C_p}$.',
      'Substitute $s = j\\omega$: $Z(j\\omega) = \\frac{R_0 + j\\omega L_s}{(1 - \\omega^2 L_s C_p) + j\\omega C_p R_0}$.',
      'For low inductance SMD resistors (0402 with $L_s \\approx 0.4\\text{ nH}$, $C_p \\approx 0.05\\text{ pF}$), the impedance remains flat and phase angle remains $\\approx 0^\\circ$ up to multiple gigahertz.'
    ],
    assumptions: ['Lumped-element parameter approximation valid where component dimensions $\\ll \\lambda / 10$'],
    workedExample: {
      problemStatement: 'A power inverter current sense amplifier measures current through a $10\\text{ m}\\Omega$ ($0.010\\ \\Omega$) shunt resistor during a rapid switching transient where current rises at $di/dt = 50\\text{ A/}\\mu\\text{s}$ ($5.0 \\times 10^7\\text{ A/s}$). (a) If an un-compensated wirewound resistor with $L_s = 20\\text{ nH}$ is used, calculate the parasitic inductive voltage error $V_L = L_s (di/dt)$ superimposed on the true resistive signal. (b) Compare this error against the true resistive drop at $I = 10\\text{ A}$.',
      givenValues: {
        'Shunt Resistance (R)': '0.010 Ω (10 mΩ)',
        'Rate of Current Rise (di/dt)': '5.0 x 10^7 A/s (50 A/µs)',
        'Parasitic Inductance (L_s)': '20 nH (20 x 10^-9 H)',
        'True Current (I)': '10.0 A'
      },
      stepByStepSolution: [
        'Step 1: Calculate true resistive voltage signal at 10A: V_resistive = I · R = 10.0 A · 0.010 Ω = 0.100 Volts (100 mV).',
        'Step 2: Calculate parasitic inductive voltage spike: V_L = L_s · (di/dt) = (20 x 10^-9 H) · (5.0 x 10^7 A/s) = 1.00 Volt (1,000 mV!).',
        'Step 3: Analyze total measured terminal voltage: V_total = V_resistive + V_L = 0.10 V + 1.00 V = 1.10 Volts.',
        'Step 4: Compute measurement error: Error = (1.00 V / 0.10 V) · 100% = +1000% (The false inductive spike is 10x larger than the actual current signal!).',
        'Step 5: Engineering solution: Replace wirewound resistor with an ultra-low-inductance (< 0.5 nH) metal foil or 4-terminal Kelvin SMD shunt resistor.'
      ],
      finalAnswer: 'True Signal = 100 mV; Parasitic Inductive Spike = 1,000 mV (10x error!) — Requires non-inductive metal foil shunt'
    },
    circuitDiagram: {
      title: 'Practical Resistor High-Frequency Equivalent Lumped RF Circuit',
      circuitId: 'resistor-hf-parasitic-equivalent-model',
      type: 'SCHEMATIC',
      asciiDiagram: `  Terminal A --------------------+--------------------------------+----------------- Terminal B
                                 |                                |
                           [ Shunt Capacitance: C_p ≈ 0.1 - 1.0 pF ]
                                 |                                |
                                 +-----[ Ideal R_0 ]----[ L_s ]---+
                                                    Series Inductance
                                                    (0.5 nH to 500 nH)`,
      schematicNodes: ['Input Terminal A', 'Internal Node between R and L', 'Output Terminal B'],
      diagramExplanation: {
        whatItRepresents: 'Lumped RF model of a practical real-world resistor including parasitic reactive elements.',
        keyParts: ['Ideal DC Resistance R_0', 'Parasitic Series Inductance L_s', 'Parasitic Shunt Capacitance C_p'],
        signalRelationships: 'At high frequencies, L_s causes impedance to increase while C_p provides a high-frequency bypass path.',
        whatToNotice: 'SMD 0402/0603 packages minimize L_s (< 1 nH) compared to axial leaded resistors (5-20 nH) and wirewound resistors (100-5000 nH).',
        commonMistake: 'Using wirewound resistors in RF matching networks or high-speed digital terminations.'
      }
    },
    visuals: [
      {
        id: "ch4-l06-v1",
        kind: "PHOTO",
        placement: "INTRO",
        title: "The inductor in disguise",
        caption: "Wirewound power resistors are literally coils of resistance wire on a ceramic former — superb at watts, terrible at megahertz. Every turn that gives them power handling also gives them series inductance.",
        photo: {
          src: "/photos/ch4-l06-wirewound.jpg",
          alt: "The inductor in disguise",
          fileName: "BPR56 5W wirewound resistors.jpg",
          credit: "Retired electrician",
          license: "CC0",
          licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:BPR56_5W_wirewound_resistors.jpg",
        },
      },
      {
        id: "ch4-l06-v2",
        kind: "DIAGRAM",
        placement: "THEORY",
        title: "The lumped RF model",
        caption: "At high frequency a resistor is a small network: the ideal R₀ in series with lead/winding inductance L_s, all shunted by terminal capacitance C_p of a fraction of a picofarad. Your schematic symbol hides all three.",
        primary: true,
        diagramId: "ch4-d-rf-model",
      },
      {
        id: "ch4-l06-v3",
        kind: "PROCESS",
        placement: "MECHANISM",
        title: "Impedance wanders with frequency",
        caption: "Raise the frequency and the wirewound part's impedance climbs away with L_s, while an SMD film part stays flat for decades before C_p starts bypassing it. The lesson's shunt example shows the cost: a 1.0 V inductive error spike on a 100 mV signal.",
        diagramId: "ch4-p-z-vs-freq",
      },
      {
        id: "ch4-l06-v4",
        kind: "PHOTO",
        placement: "APPLICATION",
        title: "A real microwave board",
        caption: "Inside a radar and microwave module, every resistor is a low-inductance chip placed millimetres from its neighbours. At these frequencies the layout and the package parasitics of this lesson are part of the circuit design.",
        photo: {
          src: "/photos/ch4-l06-rf-board.jpg",
          alt: "A real microwave board",
          fileName: "Wavetec Radar Solutions WTC LP - board - RFbeam Microwave K-MC1 LP-6140.jpg",
          credit: "Raimond Spekking",
          license: "CC BY-SA 4.0",
          licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:Wavetec_Radar_Solutions_WTC_LP_-_board_-_RFbeam_Microwave_K-MC1_LP-6140.jpg",
        },
      },
    ],
    practicalInterpretation: [
      'RF Termination Resistors: 50 Ω coaxial line terminations must remain strictly $50\\ \\Omega + j0$ over broad bandwidths. Thin-film planar chip resistors with wrap-around terminations are mandatory for RF and microwave designs.',
      'High-Energy Pulse Resistors: In electric vehicle pre-charge circuits, energy pulses of several hundred Joules are dumped into resistors. Wirewound or bulk ceramic resistors are chosen because their large thermal mass absorbs pulse energy without exceeding melting points.'
    ],
    measurementProcedure: {
      tool: 'OSCILLOSCOPE',
      steps: [
        'Connect a precision RF Vector Network Analyzer (VNA) or high-frequency LCR meter to the resistor.',
        'Perform Port 1 One-Port Calibration (Open, Short, Load) at reference test fixture plane.',
        'Measure complex impedance $Z(f) = R(f) + jX(f)$ from 100 kHz to 3.0 GHz.',
        'Identify self-resonant frequency $f_0$ where reactance $X(f)$ crosses zero from inductive to capacitive.'
      ],
      expectedReading: 'SMD thin-film remains purely resistive up to gigahertz; wirewound shows inductive reactance at low MHz.',
      safetyPrecautions: ['Calibrate test fixture properly to remove test cable parasitic capacitance and inductance.']
    },
    commonMisconceptions: [
      {
        misconception: 'A 50-ohm resistor has an impedance of exactly 50 ohms at all frequencies.',
        scientificReality: 'Above several hundred megahertz, parasitic inductance ($L_s$) and capacitance ($C_p$) cause the complex impedance $Z(f)$ to deviate substantially from 50 Ω, becoming inductive and then capacitive above self-resonance.'
      }
    ],
    troubleshootingMatrix: [
      {
        symptom: 'Switch-mode power supply trips false overcurrent faults immediately when MOSFET turns ON',
        probableCause: 'Parasitic inductance of current sense resistor generating a large $L \\cdot di/dt$ voltage spike on the current sense pin',
        diagnosticCheck: 'Probe current sense pin with high-bandwidth oscilloscope probe and check for sharp leading-edge spikes',
        remedy: 'Add a small RC low-pass filter (e.g. 100 Ω + 1000 pF, $\\tau = 100\\text{ ns}$) at the sense pin or switch to an ultra-low inductance metal foil shunt'
      }
    ],
    hardwareApplication: 'High-speed digital bus termination (DDR4/5, PCIe), RF attenuators, switch-mode power current sensing, and EV pre-charge surge circuits.',
    practiceQuestions: [
      {
        id: 'q-res-06',
        question: 'Why are wirewound resistors strictly prohibited from being used as current sense shunts in high-frequency switch-mode power converters?',
        options: [
          'They cannot tolerate high temperatures.',
          'Their high parasitic series inductance generates massive false $L(di/dt)$ voltage spikes during switching edges.',
          'They have a negative temperature coefficient.',
          'They only conduct AC current and block DC current.'
        ],
        correctOptionIndex: 1,
        explanation: 'The coiled wire construction of wirewound resistors gives them high parasitic inductance (hundreds of nH). During fast switching ($di/dt$), $V = L(di/dt)$ generates massive false voltage spikes that corrupt the current measurement.',
        hint: 'Think about Faraday’s Law and coiled wire inductance.'
      }
    ],
    masteryCheck: {
      prompt: 'Explain the high-frequency equivalent model of a real resistor, drawing its lumped schematic and describing how its impedance magnitude $|Z(f)|$ evolves from DC through medium frequencies to frequencies beyond self-resonance.',
      rubricCriteria: [
        'Draws/describes the lumped equivalent model: Ideal $R_0$ in series with $L_s$, in parallel with $C_p$.',
        'Explains that at low frequencies $|Z| = R_0$ (pure resistance).',
        'Explains that at medium frequencies, series inductance $L_s$ causes $|Z|$ to rise inductively ($|Z| \\approx \\omega L_s$).',
        'Explains that at self-resonance $f_0 = 1 / [2\\pi \\sqrt{L_s C_p}]$, the behaviour of $|Z|$ depends on $R_0$ — a pronounced peak occurs only in the low-$R_0$ (shunt) case, while the film part shown in this chapter stays roughly flat and then dips past $f_0$ — and above $f_0$ parallel capacitance $C_p$ shunts the component, causing $|Z|$ to drop toward zero ($|Z| \\approx 1 / \\omega C_p$).'
      ]
    },
    bookReferences: [
      {
        bookId: 'art-of-electronics',
        bookTitle: 'The Art of Electronics (3rd Edition)',
        author: 'Horowitz & Hill',
        chapter: 'Chapter 1: Foundations',
        pageNumber: 9,
        sectionTitle: '1.2.5 High-Frequency Resistor Behavior'
      }
    ],
    punjabiSummary: 'ਹਾਈ-ਫ੍ਰੀਕੁਐਂਸੀ ਪੈਰਾਸਿਟਿਕਸ (High-Frequency Parasitics): ਅਸਲ ਰਸਿਸਟਰਾਂ ਵਿੱਚ ਛੋਟੀ ਸੀਰੀਜ਼ ਇੰਡਕਟੈਂਸ ($L_s$) ਅਤੇ ਪੈਰਲਲ ਕਪੈਸਿਟੈਂਸ ($C_p$) ਹੁੰਦੀ ਹੈ। ਵਾਇਰ-ਵਾਊਂਡ ਰਸਿਸਟਰਾਂ ਵਿੱਚ ਇੰਡਕਟੈਂਸ ਜ਼ਿਆਦਾ ਹੋਣ ਕਾਰਨ ਉਹ ਹਾਈ-ਸਪੀਡ ਸਵਿਚਿੰਗ ਸਰਕਟਾਂ ਵਿੱਚ ਗਲਤ ਵੋਲਟੇਜ ਸਪਾਈਕਸ ($V = L \\cdot di/dt$) ਪੈਦਾ ਕਰਦੇ ਹਨ, ਇਸ ਲਈ RF ਅਤੇ ਸਵਿਚਿੰਗ ਵਿੱਚ ਨਾਨ-ਇੰਡਕਟਿਵ ਥਿਨ-ਫਿਲਮ SMD ਰਸਿਸਟਰ ਵਰਤੇ ਜਾਂਦੇ ਹਨ।'
  },
  {
    id: 'res-failure-modes-reliability',
    stageId: 'STAGE_0_FOUNDATIONS',
    chapterId: 'CH_4_RESISTORS',
    level: 'LEVEL_1_FOUNDATIONS',
    depthClassification: 'CORE',
    moduleTitle: 'Chapter 4: Practical Resistors & Component Technologies',
    title: 'Resistor Failure Modes, Long-Term Drift, Noise Physics & Reliability Engineering',
    shortDescription: 'Master the physics of resistor degradation and failure modes: open-circuit burnout, thermal drift, electrostatic discharge (ESD) punch-through, electrochemical silver migration / sulfur corrosion, Johnson-Nyquist thermal noise, and 1/f current noise.',
    estimatedMinutes: 24,
    learningObjectives: [
      'Identify the predominant physical failure modes of resistors (open circuit, resistance drift, dielectric arcing, and sulfur corrosion).',
      'Calculate theoretical Johnson-Nyquist thermal noise voltage: $V_n = \\sqrt{4 k_B T R \\Delta f}$.',
      'Explain the mechanism of silver-sulfide ($Ag_2S$) corrosion in industrial SMD resistors and how anti-sulfur resistors prevent open-circuit failure.',
      'Diagnose burned vs drifted resistors using visual inspection and bench DMM measurements.'
    ],
    prerequisites: ['res-power-derating-thermal', 'ch2-power'],
    whyItMatters: 'In industrial environments containing sulfur gas (rubber manufacturing, oil refineries, wastewater plants), standard SMD resistors fail open-circuit within months due to silver corrosion, completely disabling mission-critical control systems.',
    intuitionAnalogy: 'Think of a resistor like a bridge over a river: excessive traffic heat can burn the timber (thermal burnout), harsh acid rain can dissolve the metal bolts over years (sulfur corrosion / silver migration), and random thermal vibration of the bridge planks creates a steady background hum (Johnson thermal noise).',
    microscopicPhysics: 'Johnson-Nyquist thermal noise is an inescapable fundamental thermodynamic limit caused by the random thermal agitation of charge carriers inside any conductive material at temperature $T > 0\\text{ K}$. It possesses a flat white-noise power spectral density $S_v(f) = 4 k_B T R\\ \\text{V}^2/\\text{Hz}$.',
    formalDefinition: 'A Resistor Failure Mode is a physical or chemical degradation mechanism that causes a resistor’s electrical parameters (resistance, noise, breakdown voltage) to drift outside acceptable operational tolerance limits or transition into a catastrophic open or short state.',
    coreTheory: 'Primary Failure Modes: (1) Over-Power Burnout: Severe electrical overload vaporizes the resistive film, resulting in a permanent open circuit (fails OPEN in the overwhelming majority of cases); (2) Voltage Arcing: Exceeding maximum working voltage (e.g. 200V for 0805) causes dielectric breakdown across laser trim kerfs; (3) Sulfur Corrosion: Atmospheric sulfur compounds ($H_2S$) react with silver inner terminations to form non-conductive silver sulfide ($Ag_2S$), cracking the protective glaze and opening the circuit; (4) Long-Term Resistance Drift: High-temperature operation causes atomic oxidation of the metal alloy, causing resistance to increase by 1% to 5% over thousands of hours; (5) Current Noise: Non-thermal $1/f$ flicker noise arising from micro-scale electron hopping across granular boundaries.',
    mathematicalModel: [
      {
        id: 'eq-johnson-nyquist-noise',
        name: 'Johnson-Nyquist Resistor Thermal Noise Formula',
        latex: 'V_{n,\\text{rms}} = \\sqrt{4 \\cdot k_B \\cdot T \\cdot R \\cdot \\Delta f}',
        plain: 'V_n_rms = sqrt(4 * k_B * T * R * Delta_f)',
        variables: [
          { symbol: 'V_{n,\\text{rms}}', meaning: 'Root-Mean-Square Thermal Noise Voltage', unit: 'Volts RMS (V_rms)' },
          { symbol: 'k_B', meaning: 'Boltzmann Constant', unit: '1.380649 × 10^-23 J/K' },
          { symbol: 'T', meaning: 'Absolute Temperature in Kelvin', unit: 'Kelvin (K = °C + 273.15)' },
          { symbol: 'R', meaning: 'Resistance Value', unit: 'Ohms (Ω)' },
          { symbol: '\\Delta f', meaning: 'Measurement Bandwidth', unit: 'Hertz (Hz)' }
        ],
        workedSubstitution: 'R = 100.0 kΩ (10^5 Ω) at room temperature T = 300 K (27°C) across audio bandwidth Δf = 20.0 kHz (20,000 Hz) => V_n = sqrt(4 * 1.38e-23 * 300 * 100,000 * 20,000) = sqrt(3.312e-11) = 5.755e-6 V = 5.76 µV_rms',
        result: 'V_n = 5.76 µV_rms (Fundamental Thermal Noise Floor)'
      }
    ],
    derivationSteps: [
      'Nyquist derived thermal noise by treating a resistor as a one-dimensional transmission line resonator in thermodynamic equilibrium with blackbody radiation modes.',
      'Each electromagnetic mode carries average thermal energy $E = k_B T$ (by equipartition theorem for $h f \\ll k_B T$).',
      'The available noise power per unit bandwidth is $P_n / \\Delta f = k_B T$.',
      'Maximum power transfer theorem states maximum power delivered from noisy resistor to matched load $R$ is $P_{\\text{max}} = V_n^2 / (4 R)$.',
      'Equating expressions: $V_n^2 / (4 R) = k_B T \\Delta f \\implies V_n = \\sqrt{4 k_B T R \\Delta f}$.'
    ],
    assumptions: ['Purely ohmic resistive element in thermodynamic equilibrium ($hf \\ll k_B T$)'],
    workedExample: {
      problemStatement: 'A high-gain medical biosensor preamplifier has a bandwidth of $\\Delta f = 10.0\\text{ kHz}$ at $T = 300\\text{ K}$. (a) Calculate the thermal noise voltage generated by an input feedback resistor of $R_1 = 1.0\\text{ M}\\Omega$ ($10^6\\ \\Omega$). (b) If the resistor is reduced to $R_2 = 10.0\\text{ k}\\Omega$ ($10^4\\ \\Omega$), calculate the new noise voltage and determine by what factor the noise floor improves.',
      givenValues: {
        'Bandwidth (Δf)': '10.0 kHz (10,000 Hz)',
        'Temperature (T)': '300 K',
        'Resistor 1 (R_1)': '1.0 MΩ (1,000,000 Ω)',
        'Resistor 2 (R_2)': '10.0 kΩ (10,000 Ω)',
        'Boltzmann Constant': '1.38 x 10^-23 J/K'
      },
      stepByStepSolution: [
        'Step 1: Calculate noise for 1.0 MΩ: V_n1 = sqrt(4 · 1.38e-23 · 300 · 1,000,000 · 10,000) = sqrt(1.656e-10) = 1.287 x 10^-5 V = 12.87 µV_rms.',
        'Step 2: Calculate noise for 10.0 kΩ: V_n2 = sqrt(4 · 1.38e-23 · 300 · 10,000 · 10,000) = sqrt(1.656e-12) = 1.287 x 10^-6 V = 1.29 µV_rms.',
        'Step 3: Calculate improvement ratio: V_n1 / V_n2 = sqrt(1,000,000 / 10,000) = sqrt(100) = 10.0x reduction.',
        'Step 4: Design takeaway: In low-noise analog preamplifiers, keep resistor values as low as possible (consistent with input impedance limits) because thermal noise scales with $\\sqrt{R}$.'
      ],
      finalAnswer: '1.0 MΩ Noise = 12.87 µV_rms; 10 kΩ Noise = 1.29 µV_rms (10x noise floor reduction)'
    },
    circuitDiagram: {
      title: 'Resistor Noise Equivalent Circuit & Sulfur Corrosion Mechanism',
      circuitId: 'resistor-noise-sulfur-corrosion-diagram',
      type: 'SCHEMATIC',
      asciiDiagram: `  (A) THÉVENIN NOISE EQUIVALENT CIRCUIT:
      +-----[ Noise Voltage Source: V_n = √(4 k_B T R Δf) ]----[ Ideal Noiseless Resistor R ]----+
      (Generates unavoidable white thermal noise floor)

  (B) SMD SILVER SULFURATION CORROSION FAILURE:
      [ Atmospheric Sulfur Gas: H_2S / SO_2 ]
                 | (Penetrates protective epoxy boundary)
                 v
      [ Silver Termination Layer (Ag) ] + S  --->  [ Silver Sulfide: Ag_2S (Non-conductive!) ]
      Result: Terminal expands, cracks outer glaze, and resistor fails OPEN CIRCUIT permanently.`,
      schematicNodes: ['Input Lead', 'Internal Noise Potential', 'Noiseless Resistor', 'Output Lead'],
      diagramExplanation: {
        whatItRepresents: 'Thévenin noise model of a real resistor and the chemical mechanism of sulfur-induced open-circuit failure.',
        keyParts: ['Ideal Noiseless Resistance', 'Gaussian RMS Thermal Noise Source', 'Silver Termination Layer', 'Silver Sulfide Corrosion Zone'],
        signalRelationships: 'Thermal noise appears as a voltage generator in series with the noiseless resistor.',
        whatToNotice: 'Resistors almost ALWAYS fail in an OPEN-CIRCUIT condition (in the overwhelming majority of catastrophic failures). Resistors virtually never fail as dead short circuits.',
        commonMistake: 'Assuming a failed resistor will short out and blow upstream supply fuses.'
      }
    },
    visuals: [
      {
        id: "ch4-l07-v1",
        kind: "PHOTO",
        placement: "INTRO",
        title: "Failure, autopsied",
        caption: "A burnt resistor, cut open after failure. Resistors almost never fail short — the overwhelming majority of catastrophic failures end open-circuit, usually after heat has carbonised or cracked the element.",
        photo: {
          src: "/photos/ch4-l07-burnt-resistor.jpg",
          alt: "Failure, autopsied",
          fileName: "Defective (burnt) resistor (14476109731).jpg",
          credit: "Mercado Viagens from Brasil",
          license: "CC BY 2.0",
          licenseUrl: "https://creativecommons.org/licenses/by/2.0",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:Defective_%28burnt%29_resistor_%2814476109731%29.jpg",
        },
      },
      {
        id: "ch4-l07-v2",
        kind: "DIAGRAM",
        placement: "THEORY",
        title: "The noise every resistor makes",
        caption: "Model any resistor as a noiseless R in series with a noise source V_n = √(4kTRΔf). The worked example: 1 MΩ in 10 kHz at 300 K generates 12.9 µV rms — a real signal in a medical preamplifier.",
        primary: true,
        diagramId: "ch4-d-noise-circuit",
      },
      {
        id: "ch4-l07-v3",
        kind: "PROCESS",
        placement: "MECHANISM",
        title: "Sulfuration: the slow open circuit",
        caption: "Sulfur gases from rubber and paper seep past the epoxy edge, convert the silver termination to insulating Ag₂S, and the growing crystal cracks the glaze. The resistor reads fine for months — then reads infinite.",
        diagramId: "ch4-p-sulfur-failure",
      },
      {
        id: "ch4-l07-v4",
        kind: "PHOTO",
        placement: "APPLICATION",
        title: "Rework: replacing the failed part",
        caption: "Hand-soldering a replacement 0805 chip. Good failure analysis ends here: identify why the original died — overload, sulfur, surge — or the new part inherits the same death sentence.",
        photo: {
          src: "/photos/ch4-l07-repair.jpg",
          alt: "Rework: replacing the failed part",
          fileName: "Soldering a 0805.jpg",
          credit: "Aisart",
          license: "CC BY-SA 3.0",
          licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:Soldering_a_0805.jpg",
        },
      },
    ],
    practicalInterpretation: [
      'Anti-Sulfur Resistors: In harsh automotive or industrial applications, standard silver-paste terminations are replaced with gold-doped, palladium-silver, or sulfur-resistant barrier layers (ASTM B809-95 tested) to ensure 20-year field reliability.',
      'Failsafe Fusible Resistors: Designed intentionally to open cleanly within seconds without flaming or emitting hazardous soot when continuous overload occurs (used on AC line inputs).'
    ],
    measurementProcedure: {
      tool: 'DMM',
      steps: [
        'To diagnose a suspect resistor: Disconnect power and measure DC resistance with a calibrated DMM.',
        'If DMM displays "O.L" (Over Limit) or mega-ohms when testing a 100 Ω resistor, the component has suffered catastrophic open-circuit burnout.',
        'Inspect the package under magnification for discoloration, cracked ceramic body, or blistered coating.'
      ],
      expectedReading: 'Good resistor measures within ± tolerance; failed resistor measures O.L (infinite resistance).',
      safetyPrecautions: ['Ensure power supply filter capacitors are fully discharged before probing.']
    },
    commonMisconceptions: [
      {
        misconception: 'When a resistor burns out from excessive current, it melts into a solid short circuit.',
        scientificReality: 'When a resistor experiences severe overload, Joule heat vaporizes the microscopic resistive film or melts the internal wire, breaking the conductive path. Resistors overwhelmingly fail as OPEN CIRCUITS.'
      }
    ],
    troubleshootingMatrix: [
      {
        symptom: 'Industrial control boards in a tire vulcanizing plant suffer widespread open-circuit resistor failures after 6 months',
        probableCause: 'Atmospheric sulfur gas reacted with silver inner terminations of standard commercial SMD resistors, creating non-conductive silver sulfide',
        diagnosticCheck: 'Inspect SMD resistor edges under microscope for black dendritic silver-sulfide growth and cracked glaze',
        remedy: 'Replace all SMD resistors with Anti-Sulfur rated components (e.g. Vishay RCA or Panasonic ERJ-U series)'
      }
    ],
    hardwareApplication: 'Industrial instrumentation, automotive powertrain ECUs, ultra-low-noise microphone amplifiers, and high-reliability aerospace avionics.',
    practiceQuestions: [
      {
        id: 'q-res-07',
        question: 'What is the dominant failure mode of a metal film or chip resistor subjected to severe continuous electrical overload?',
        options: [
          'It fails as a dead short circuit (0 Ω).',
          'It fails as an open circuit (infinite resistance).',
          'Its resistance drops by exactly 50%.',
          'It transforms into a pure capacitor.'
        ],
        correctOptionIndex: 1,
        explanation: 'Extreme electrical overload causes excessive Joule heating that vaporizes the thin metal film or melts the resistive element, severing the conductive path and causing an OPEN CIRCUIT.',
        hint: 'Think about what happens to a thin wire when excessive heat melts and vaporizes it.'
      }
    ],
    masteryCheck: {
      prompt: 'State the Johnson-Nyquist thermal noise formula, defining all four variables, and explain why reducing the operating temperature (cryogenic cooling) or reducing resistor values lowers the noise floor of a radio astronomy receiver.',
      rubricCriteria: [
        'States $V_n = \\sqrt{4 k_B T R \\Delta f}$ and defines $k_B$ (Boltzmann constant), $T$ (absolute temp in Kelvin), $R$ (resistance in Ohms), and $\\Delta f$ (bandwidth in Hz).',
        'Explains that thermal noise arises from random thermal kinetic agitation of electrons.',
        'Explains that lowering temperature $T$ (e.g. liquid nitrogen 77K or helium 4K) reduces microscopic atomic vibration energy, reducing noise power proportionally.',
        'Explains that reducing resistor value $R$ reduces available noise voltage by $\\sqrt{R}$, improving receiver signal-to-noise ratio (SNR).'
      ]
    },
    bookReferences: [
      {
        bookId: 'art-of-electronics',
        bookTitle: 'The Art of Electronics (3rd Edition)',
        author: 'Horowitz & Hill',
        chapter: 'Chapter 8: Low-Noise Techniques',
        pageNumber: 498,
        sectionTitle: '8.1 Johnson Noise (Thermal Noise)'
      }
    ],
    punjabiSummary: 'ਰਸਿਸਟਰ ਫੇਲ ਹੋਣ ਦੇ ਕਾਰਨ ਅਤੇ ਸ਼ੋਰ (Failure Modes & Noise): ਰਸਿਸਟਰ ਜ਼ਿਆਦਾਤਰ ਓਪਨ-ਸਰਕਟ (Open Circuit - ਅਨੰਤ ਰਸਿਸਟੈਂਸ) ਹੋ ਕੇ ਸੜਦੇ ਹਨ, ਕਦੇ ਸ਼ਾਰਟ ਨਹੀਂ ਹੁੰਦੇ। ਉਦਯੋਗਿਕ ਖੇਤਰਾਂ ਵਿੱਚ ਗੰਧਕ (Sulfur) ਕਾਰਨ ਚਾਂਦੀ ਖਰਾਬ ਹੋ ਜਾਂਦੀ ਹੈ, ਜਿਸ ਲਈ ਐਂਟੀ-ਸਲਫਰ ਰਸਿਸਟਰ ਚਾਹੀਦੇ ਹਨ। ਹਰ ਰਸਿਸਟਰ ਵਿੱਚ ਥਰਮਲ ਗਤੀਵਿਧੀ ਕਾਰਨ ਜੌਨਸਨ ਨੌਇਜ਼ ($V_n = \\sqrt{4 k_B T R \\Delta f}$) ਪੈਦਾ ਹੁੰਦੀ ਹੈ।'
  },
  {
    id: 'res-selection-matrix',
    stageId: 'STAGE_0_FOUNDATIONS',
    chapterId: 'CH_4_RESISTORS',
    level: 'LEVEL_1_FOUNDATIONS',
    depthClassification: 'CORE',
    moduleTitle: 'Chapter 4: Practical Resistors & Component Technologies',
    title: 'Resistor Selection Engineering Matrix: Precision, Power, RF, Surge & High Voltage',
    shortDescription: 'Master the comprehensive engineering decision framework for selecting the optimal resistor technology across diverse design domains: precision analog, high-voltage divider, power shunt, RF matching, and harsh industrial environments.',
    estimatedMinutes: 24,
    learningObjectives: [
      'Apply a systematic 7-step engineering decision tree to select resistor technology, package footprint, tolerance, and power rating.',
      'Differentiate selection requirements between precision analog (thin film), power current sensing (metal foil), high-voltage bleeders (thick film planar), and pulse snubbers (wirewound/composition).',
      'Calculate complete resistor specification parameters including voltage rating, power margin, TCR budget, and parasitic limits.',
      'Perform a Bill of Materials (BOM) review to eliminate non-standard, obsolete, or under-specified resistors.'
    ],
    prerequisites: ['res-fundamentals-roles', 'res-construction-technologies', 'res-power-derating-thermal', 'res-high-frequency-parasitics-pulses'],
    whyItMatters: 'Selecting the wrong resistor technology causes precision instrumentation amplifiers to drift out of calibration, RF circuits to detune, or power converters to catch fire under surge transients.',
    intuitionAnalogy: 'Think of selecting a resistor like choosing the right tire for a vehicle: You wouldn’t put heavy tractor tires on a Formula 1 racecar (using a heavy wirewound resistor in an RF circuit), nor would you put thin bicycle tires on a heavy mining dump truck (using a 0402 thin-film chip for a 50-Joule power surge).',
    microscopicPhysics: 'Matching resistor material physics (film thickness, alloy composition, ceramic thermal conductivity, and package geometry) to environmental electrical stresses (electric field $E = V/d$, power density $P/A$, and thermal dissipation) ensures long-term operational integrity.',
    formalDefinition: 'Resistor Selection is the multi-objective optimization process of matching a physical resistor component to circuit specifications including resistance value, tolerance, power rating, temperature coefficient (TCR), working voltage limit, parasitic inductance/capacitance, pulse withstand, and environmental reliability.',
    coreTheory: '7-Step Resistor Selection Framework: (1) Resistance Value ($R$): Choose nearest standard EIA E24 (5%) or E96 (1%) value; (2) Power Dissipation ($P = I^2 R$): Apply 50% derating rule at maximum operating ambient ($P_{\\text{rated}} \\ge 2 \\cdot P_{\\text{actual}}$); (3) Maximum Working Voltage ($V_{\\text{max}}$): Ensure $V_{\\text{actual}} < V_{\\text{rated}}$ (e.g., 0603 is limited to 75V, 0805 to 150V, 1206 to 200V); (4) Tolerance Requirement: Select 5% for digital pull-ups/LEDs, 1% for standard analog, 0.1% for precision instrumentation/ADCs; (5) Temperature Coefficient (TCR): Standard thick film (±100 ppm/°C) vs thin film (±10 to ±25 ppm/°C); (6) High-Frequency / Inductance: Choose thin-film SMD for RF/switching, avoid wirewound where $f > 50\\text{ kHz}$; (7) Environmental Durability: Specify Anti-Sulfur for industrial/automotive.',
    mathematicalModel: [
      {
        id: 'eq-max-working-voltage-limit',
        name: 'Resistor Maximum Working Voltage Limit Formula',
        latex: 'V_{\\text{rated}} = \\min\\left( V_{\\text{dielectric\\_limit}}, \\sqrt{P_{\\text{rated}} \\cdot R} \\right)',
        plain: 'V_rated = min(V_dielectric_limit, sqrt(P_rated * R))',
        variables: [
          { symbol: 'V_{\\text{rated}}', meaning: 'Maximum Allowable Continuous Operating Voltage', unit: 'Volts (V)' },
          { symbol: 'V_{\\text{dielectric\\_limit}}', meaning: 'Maximum Package Dielectric Flashover Voltage', unit: 'Volts (e.g. 200V for 1206)' },
          { symbol: 'P_{\\text{rated}}', meaning: 'Nominal Package Power Rating', unit: 'Watts (W)' },
          { symbol: 'R', meaning: 'Resistance Value', unit: 'Ohms (Ω)' }
        ],
        workedSubstitution: '1.0 MΩ resistor in a 1/4W (0.25 W) 1206 package with V_dielectric_limit = 200 V => sqrt(P * R) = sqrt(0.25 * 1,000,000) = sqrt(250,000) = 500 V. Since 200 V < 500 V, maximum voltage is clamped to 200 V!',
        result: 'V_rated = 200 V (Dielectric Limit Dominates above Critical Resistance)'
      }
    ],
    derivationSteps: [
      'For low resistance values, allowable voltage is limited strictly by power dissipation: $V = \\sqrt{P \\cdot R}$.',
      'As resistance increases, $\\sqrt{P \\cdot R}$ increases indefinitely until the package dielectric flashover breakdown limit ($V_{\\text{max}}$) is reached.',
      'The transition resistance is called the Critical Resistance: $R_{\\text{critical}} = V_{\\text{max}}^2 / P_{\\text{rated}}$.',
      'For $R < R_{\\text{critical}}$, the resistor is power-limited. For $R > R_{\\text{critical}}$, the resistor is voltage-limited (cannot dissipate full rated power without arcing).'
    ],
    assumptions: ['Standard atmospheric pressure and standard reflow soldering conditions'],
    workedExample: {
      problemStatement: 'You are designing a high-voltage bleeder circuit across a 400V DC bus capacitor bank using a 1.0 MΩ total resistance. A junior engineer proposes using a single standard 0805 1/8W SMD resistor ($V_{\\text{max}} = 150\\text{ V}$, $P_{\\text{rated}} = 0.125\\text{ W}$). (a) Analyze why this design will fail dangerously. (b) Design a safe, reliable replacement solution using series-connected resistors with proper voltage and power derating.',
      givenValues: {
        'DC Bus Voltage': '400.0 V',
        'Target Total Resistance': '1.0 MΩ',
        'Single 0805 Resistor Voltage Limit': '150 V',
        'Single 0805 Resistor Power Limit': '0.125 W (125 mW)'
      },
      stepByStepSolution: [
        'Step 1: Calculate total power dissipated at 400V: P_total = V^2 / R = (400 V)^2 / 1,000,000 Ω = 160,000 / 1,000,000 = 0.160 Watts (160 mW).',
        'Step 2: Check single 0805 power: Actual power (160 mW) exceeds rated power (125 mW) by 28%, causing severe overheating.',
        'Step 3: Check single 0805 voltage: Actual voltage (400 V) is 267% of the maximum 150V package rating, causing internal dielectric arcing and explosive failure.',
        'Step 4: Design safe solution using 4 resistors in series: Connect four 250 kΩ 1206 resistors ($V_{\\text{max}} = 200\\text{ V}$, $P_{\\text{rated}} = 0.25\\text{ W}$) in series.',
        'Step 5: Verify series parameters: Total R = 4 · 250 kΩ = 1.0 MΩ. Voltage per resistor = 400V / 4 = 100 V (only 50% of 200V rating). Power per resistor = 160 mW / 4 = 40 mW (only 16% of 250 mW rating).',
        'Step 6: Conclusion: The 4-resistor series chain operates with massive safety margins for voltage and heat.'
      ],
      finalAnswer: 'Single 0805 will arc and burn; Safe Design: Four 250 kΩ 1206 resistors in series (100V and 40mW each)'
    },
    circuitDiagram: {
      title: 'High-Voltage Series Resistor String & Technology Decision Matrix',
      circuitId: 'resistor-technology-selection-matrix',
      type: 'FLOWCHART',
      asciiDiagram: `  HIGH-VOLTAGE 400V BLEEDER DIVIDER STRING:
      +400V DC Bus ---[ R1: 250 kΩ 1206 ]----+----> (Drops 100V, Dissipates 40mW)
                                             |
                      [ R2: 250 kΩ 1206 ]----+----> (Drops 100V, Dissipates 40mW)
                                             |
                      [ R3: 250 kΩ 1206 ]----+----> (Drops 100V, Dissipates 40mW)
                                             |
                      [ R4: 250 kΩ 1206 ]----+----> (Drops 100V, Dissipates 40mW)
                                             |
      Ground (0V) ---------------------------+
      (Each resistor operates at 50% Voltage Rating and 16% Power Rating!)`,
      schematicNodes: ['+400V DC Rail', 'Node 1 (300V)', 'Node 2 (200V)', 'Node 3 (100V)', 'Ground 0V'],
      diagramExplanation: {
        whatItRepresents: 'Splitting high voltage across multiple series resistors to respect individual component working voltage ratings.',
        keyParts: ['High-Voltage DC Rail', 'Series Leaded/SMD Resistors', 'Inter-resistor Voltage Nodes', 'Ground Return'],
        signalRelationships: 'Voltage divides equally across identical series resistors, keeping voltage stress below dielectric limits.',
        whatToNotice: 'Never place high voltage across a single miniature SMD resistor; always use a series chain to satisfy creepage and clearance distances.',
        commonMistake: 'Selecting a resistor based purely on wattage ($P = V^2/R$) while ignoring package maximum working voltage ($V_{\\text{max}}$).'
      }
    },
    visuals: [
      {
        id: "ch4-l08-v1",
        kind: "PHOTO",
        placement: "INTRO",
        title: "The selection shelf",
        caption: "An assortment of real components — the engineer's actual starting point. Selection is never about ohms alone: tolerance, TCR, power, voltage rating, inductance and surge energy all vote at once.",
        photo: {
          src: "/photos/ch4-l08-component-collection.jpg",
          alt: "The selection shelf",
          fileName: "A healthy assortment of components (437341128).jpg",
          credit: "Windell Oskay from Sunnyvale, CA, USA",
          license: "CC BY 2.0",
          licenseUrl: "https://creativecommons.org/licenses/by/2.0",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:A_healthy_assortment_of_components_%28437341128%29.jpg",
        },
      },
      {
        id: "ch4-l08-v2",
        kind: "DIAGRAM",
        placement: "THEORY",
        title: "Divide the stress",
        caption: "Four 250 kΩ 1206 parts in series share a 400 V bus: 100 V and 40 mW each, comfortably inside their 200 V / 250 mW rating — where a single 0805 (150 V / 125 mW) facing the whole bus would violate both limits at once.",
        primary: true,
        diagramId: "ch4-d-hv-string",
      },
      {
        id: "ch4-l08-v3",
        kind: "PROCESS",
        placement: "MECHANISM",
        title: "Start from the stress",
        caption: "Ask what will stress the part — precision drift, raw power, fast edges, or high voltage — and the technology shortlist writes itself. Only then do you reach for the value.",
        diagramId: "ch4-p-selection-flow",
      },
      {
        id: "ch4-l08-v4",
        kind: "PHOTO",
        placement: "APPLICATION",
        title: "High-voltage supply internals",
        caption: "Inside a high-voltage power supply, bleeder and divider resistors work at kilovolts. Strings of standard parts, generous creepage and conservative derating are how engineers survive these voltages.",
        photo: {
          src: "/photos/ch4-l08-high-voltage.jpg",
          alt: "High-voltage supply internals",
          fileName: "Offline High Voltage AC Power Supply (7832030982).jpg",
          credit: "Dilshan Jayakody from Maharagama, Sri Lanka",
          license: "CC BY-SA 2.0",
          licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:Offline_High_Voltage_AC_Power_Supply_%287832030982%29.jpg",
        },
      },
    ],
    practicalInterpretation: [
      'Creepage and Clearance Distances: High-voltage PCB traces require minimum physical spacing (e.g. > 2.5 mm for 400V per IEC 60950/62368). Splitting a high-voltage divider into 4 series SMD resistors provides the physical distance needed to prevent PCB surface arcing.',
      'Precision Matched Resistor Networks: For differential op-amp circuits requiring > 80 dB CMRR, use monolithic integrated resistor pairs (e.g. LT5400) where both resistors are fabricated on the same silicon die, providing 0.01% matching and < 0.2 ppm/°C tracking (A-grade LT5400 figures: matching ratio ±0.010% at 25 °C and matching drift 0.2 ppm/°C; the B/C grades are looser — check the grade ordered).'
    ],
    measurementProcedure: {
      tool: 'DMM',
      steps: [
        'Perform BOM audit against schematic requirements: Check nominal value, tolerance %, package footprint, and vendor part number.',
        'Verify that operating voltages across all resistors are strictly below manufacturer $V_{\\text{rated}}$ limits.',
        'Verify operating power under maximum ambient temperature is below derated $P_{\\text{allowable}}$.'
      ],
      expectedReading: 'All parameters satisfy conservative 50% design margin rules.',
      safetyPrecautions: ['High-voltage circuits (> 50V) require discharge bleeder verification before touching.']
    },
    commonMisconceptions: [
      {
        misconception: 'If a 1 MΩ resistor dissipates only 0.16W across a 400V rail, a 1/4W resistor can be used without issue.',
        scientificReality: 'Even though power dissipation is below 1/4W, the 400V potential exceeds the package dielectric flashover breakdown limit ($V_{\\text{max}} = 150\\text{V}-200\\text{V}$). The resistor will arc over and destroy itself unless multiple resistors are wired in series.'
      }
    ],
    troubleshootingMatrix: [
      {
        symptom: 'Differential amplifier common-mode rejection ratio (CMRR) degrades drastically from 80 dB to 40 dB when circuit warms up',
        probableCause: 'Using independent discrete 1% thick-film resistors with mismatched temperature coefficients (TCR) causing gain network ratio drift',
        diagnosticCheck: 'Heat amplifier board with a heat gun and measure DC common-mode output offset drift',
        remedy: 'Replace discrete resistors with a monolithic matched resistor network (e.g. LT5400 or thin-film matched pair)'
      }
    ],
    hardwareApplication: 'High-voltage EV inverters, precision medical instrumentation, RF transceivers, aerospace power distribution, and industrial motor drives.',
    practiceQuestions: [
      {
        id: 'q-res-08',
        question: 'A 100 kΩ resistor is placed across a 300 V DC power rail. It is housed in an 0805 package with $P_{\\text{rated}} = 0.125\\text{ W}$ and $V_{\\text{max}} = 150\\text{ V}$. Why is this design defective?',
        options: [
          'Power dissipation is 9.0 W, which blows the resistor.',
          'Power is 0.9 W (exceeds 0.125 W) AND voltage is 300 V (exceeds 150 V maximum package rating).',
          'Resistance is too low for a DC rail.',
          'It creates high inductive ringing.'
        ],
        correctOptionIndex: 1,
        explanation: 'Power P = V^2 / R = (300)^2 / 100,000 = 90,000 / 100,000 = 0.90 Watts (7.2x over 0.125W power rating!). In addition, 300V is 2x the 150V package dielectric limit.',
        hint: 'Calculate P = V^2 / R and compare both power and voltage against the 0805 ratings.'
      }
    ],
    masteryCheck: {
      prompt: 'Explain the concept of Resistor Critical Resistance ($R_{\\text{critical}} = V_{\\text{max}}^2 / P_{\\text{rated}}$), describing how it divides the operating regime between power-limited and voltage-limited operation.',
      rubricCriteria: [
        'Defines Critical Resistance as the specific resistance value where a resistor simultaneously reaches its maximum rated power $P_{\\text{rated}}$ and maximum working voltage $V_{\\text{max}}$.',
        'Explains that below $R_{\\text{critical}}$, the maximum safe voltage is power-limited ($V = \\sqrt{P_{\\text{rated}} \\cdot R} < V_{\\text{max}}$).',
        'Explains that above $R_{\\text{critical}}$, the resistor is voltage-limited ($V$ cannot exceed $V_{\\text{max}}$), meaning the resistor can never dissipate its full rated catalog wattage without dielectric breakdown arcing.'
      ]
    },
    bookReferences: [
      {
        bookId: 'practical-electronics-for-inventors',
        bookTitle: 'Practical Electronics for Inventors (4th Edition)',
        author: 'Scherz & Monk',
        chapter: 'Chapter 3: Resistors',
        pageNumber: 245,
        sectionTitle: '3.4 Resistor Selection and Applications'
      }
    ],
    punjabiSummary: 'ਰਸਿਸਟਰ ਚੋਣ ਮੈਟ੍ਰਿਕਸ (Resistor Selection): ਰਸਿਸਟਰ ਚੁਣਦੇ ਸਮੇਂ ਸਿਰਫ਼ ਰਸਿਸਟੈਂਸ ਹੀ ਨਹੀਂ, ਸਗੋਂ ਪਾਵਰ ਰੇਟਿੰਗ (50% ਮਾਰਜਿਨ), ਅਧਿਕਤਮ ਵਰਕਿੰਗ ਵੋਲਟੇਜ ($V_{\\text{max}}$), ਟਾਲਰੈਂਸ (1% ਜਾਂ 0.1%), ਅਤੇ ਤਾਪਮਾਨ ਗੁਣਾਂਕ (TCR) ਦਾ ਧਿਆਨ ਰੱਖਣਾ ਲਾਜ਼ਮੀ ਹੈ। ਹਾਈ ਵੋਲਟੇਜ (ਜਿਵੇਂ 400V) ਲਈ ਇੱਕ ਰਸਿਸਟਰ ਦੀ ਬਜਾਏ ਕਈ ਰਸਿਸਟਰ ਸੀਰੀਜ਼ ਵਿੱਚ ਲਗਾਉਣੇ ਚਾਹੀਦੇ ਹਨ ਤਾਂ ਜੋ ਵੋਲਟੇਜ ਆਰਕਿੰਗ ਨਾ ਹੋਵੇ।'
  }
];
