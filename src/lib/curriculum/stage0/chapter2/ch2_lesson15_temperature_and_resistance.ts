import { CurriculumLesson } from '../../types';

export const LESSON_15_TEMPERATURE_AND_RESISTANCE: CurriculumLesson = {
  id: 'ch2-temperature-and-resistance',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_2_QUANTITIES',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 2: Fundamental Electrical Quantities',
  title: 'Temperature Effects on Resistance: Temperature Coefficients (α), RTDs, and NTC/PTC Thermistors',
  shortDescription: 'Master the temperature dependence of resistance: positive temperature coefficient (PTC) in metals, negative temperature coefficient (NTC) in semiconductors, RTDs (PT100), and Steinhart-Hart thermistor equations.',
  estimatedMinutes: 30,
  learningObjectives: [
    'Explain the microscopic physics behind temperature coefficients: phonon-electron scattering in metals vs thermal electron-hole generation in semiconductors.',
    'Apply the linear temperature equation: R(T) = R_0 [1 + \\alpha_0 (T - T_0)] to calculate resistance changes in conductors.',
    'Differentiate Positive Temperature Coefficient (PTC) materials from Negative Temperature Coefficient (NTC) materials.',
    'Analyze industrial temperature sensors: Platinum RTDs (PT100/PT1000) and NTC thermistors (B-parameter and Steinhart-Hart models).',
    'Evaluate the mechanism and danger of thermal runaway in power electronics and lithium battery packs.'
  ],
  prerequisites: ['ch2-resistance-physical-foundation', 'ch2-resistivity'],
  whyItMatters: 'Ignoring temperature effects causes catastrophic hardware failures: an incandescent bulb draws 10× inrush current when cold; power MOSFETs can experience fatal thermal runaway; and high-precision instrumentation circuits drift out of calibration without temperature-compensated reference resistors.',
  intuitionAnalogy: 'Think of electrons walking through a crowded dance floor. In metals, the dancers (lattice atoms) are already standing in place. When the music heats up (higher temperature), the dancers jump and flail wildly (thermal lattice vibrations / phonons), causing electrons to bump into them much more frequently—so resistance increases (+PTC). In semiconductors, the dance floor starts nearly empty at cold temperatures (insulating). As temperature rises, thermal energy kicks new dancers onto the floor (free electron-hole pairs), creating so many new paths for electricity that resistance drops dramatically (-NTC).',
  microscopicPhysics: 'In metallic conductors, free electron density n is fixed by atomic valence and Fermi-Dirac statistics (degenerate electron gas). Increasing temperature increases the amplitude of thermal lattice vibrations (acoustic phonons), reducing the electron relaxation time: \\tau \\propto T^{-1}. Consequently, resistivity increases almost linearly with temperature: \\rho(T) \\propto T (+PTC). In intrinsic and lightly doped semiconductors, the carrier concentration increases exponentially with temperature: n_i(T) \\propto T^{3/2} \\exp\\left(-\\frac{E_g}{2 k_B T}\\right). This exponential surge in mobile carriers overwhelmingly dominates the minor decrease in mobility, causing resistivity to drop exponentially with increasing temperature (-NTC).',
  formalDefinition: 'The Temperature Coefficient of Resistance (symbol \\alpha) is the fractional change in electrical resistance per degree change in temperature: \\alpha = \\frac{1}{R_0} \\frac{dR}{dT}. Its SI unit is reciprocal degrees Celsius (°C⁻¹) or reciprocal Kelvin (K⁻¹).',
  coreTheory: 'Key Mathematical & Engineering Principles:\n1. Linear Temperature Model for Metals:\n   R(T) = R_0 \\cdot \\left[ 1 + \\alpha_{T_0} (T - T_0) \\right]\n   where:\n   - R(T) = Resistance at temperature T (°C)\n   - R_0 = Reference resistance at reference temperature T_0 (typically 20°C or 0°C)\n   - \\alpha_{T_0} = Temperature coefficient of resistance at T_0 (°C⁻¹)\n   - T = Operating temperature (°C)\n   Note: this linear law is a local approximation around T_0, not an exact law. Its error grows with ΔT — roughly 0.1% at ΔT = 50 °C, rising to about 2% at ΔT = 300 °C — so it must not be extrapolated over large spans; precision devices follow their exact standard curve instead (a PT100 follows IEC 60751 Callendar–Van Dusen — see the practice question).\n2. Standard Material Temperature Coefficients (at 20°C):\n   - Copper (Cu): \\alpha = +0.00393 \\text{ °C}^{-1} (+0.393%/°C)\n   - Aluminum (Al): \\alpha = +0.00391 \\text{ °C}^{-1} (+0.391%/°C)\n   - Silver (Ag): \\alpha = +0.00380 \\text{ °C}^{-1} (+0.380%/°C)\n   - Platinum (Pt): \\alpha = +0.003851 \\text{ °C}^{-1} (Standard for IEC 60751 PT100 RTDs)\n   - Nichrome: \\alpha = +0.00040 \\text{ °C}^{-1} (Stable heating elements)\n   - Manganin / Constantan: \\alpha \\approx \\pm 0.00001 \\text{ °C}^{-1} (\\pm 10 \\text{ ppm/°C}, near-zero drift precision shunts)\n   - Carbon: \\alpha = -0.00050 \\text{ °C}^{-1} (-0.05%/°C, NTC behavior)\n   - Semiconductor (Silicon / NTC Thermistors): \\alpha \\approx -0.03 \\text{ to } -0.05 \\text{ °C}^{-1} (-3% to -5%/°C)\n3. NTC Thermistor Exponential Model (Beta Equation):\n   R(T) = R_0 \\cdot \\exp\\left[ \\beta \\cdot \\left(\\frac{1}{T} - \\frac{1}{T_0}\\right) \\right]\n   where temperatures T and T_0 MUST be in Kelvin (K = °C + 273.15), and β is the material thermistor constant (typically 3000 K to 4500 K).\n4. Inrush Current in Filament Bulbs:\n   A cold tungsten filament at 20°C (\\alpha = 0.0045/°C) operating at 2500°C has hot resistance R_hot ≈ 12 × R_cold. When switched ON, the cold bulb draws a massive 12× inrush current pulse for the first few milliseconds.',
  mathematicalModel: [
    {
      id: 'eq-temp-resistance-linear',
      name: 'Linear Resistance Temperature Equation',
      latex: 'R(T) = R_0 \\left[ 1 + \\alpha_0 (T - T_0) \\right]',
      plain: 'R(T) = R_0 * (1 + alpha_0 * (T - T_0))',
      variables: [
        { symbol: 'R(T)', meaning: 'Resistance at Temperature T', unit: 'Ohms (Ω)' },
        { symbol: 'R_0', meaning: 'Reference Resistance at Temperature T_0', unit: 'Ohms (Ω)' },
        { symbol: '\\alpha_0', meaning: 'Temperature Coefficient of Resistance at T_0', unit: '°C⁻¹' },
        { symbol: 'T', meaning: 'Operating Temperature', unit: '°C' },
        { symbol: 'T_0', meaning: 'Reference Temperature (usually 20°C)', unit: '°C' }
      ],
      workedSubstitution: 'R_0 = 100.0 Ω (Copper coil at 20°C), alpha_0 = 0.00393 /°C, T = 80.0 °C => R(80) = 100 * [1 + 0.00393 * (80 - 20)] = 100 * [1 + 0.2358] = 123.58 Ω',
      result: '123.58 Ω',
      calculatorFormulaId: 'temp_resistance_linear'
    },
    {
      id: 'eq-ntc-beta',
      name: 'NTC Thermistor Beta Model',
      latex: 'R(T) = R_0 \\cdot e^{\\beta \\left(\\frac{1}{T} - \\frac{1}{T_0}\\right)}',
      plain: 'R(T) = R_0 * exp(beta * (1/T - 1/T_0))',
      variables: [
        { symbol: 'R(T)', meaning: 'NTC Thermistor Resistance at Temperature T', unit: 'Ohms (Ω)' },
        { symbol: 'R_0', meaning: 'Nominal Resistance at T_0 (typically 25°C = 298.15 K)', unit: 'Ohms (Ω)' },
        { symbol: '\\beta', meaning: 'Thermistor Material Constant', unit: 'Kelvin (K)' },
        { symbol: 'T', meaning: 'Absolute Temperature', unit: 'Kelvin (K)' },
        { symbol: 'T_0', meaning: 'Reference Absolute Temperature (298.15 K)', unit: 'Kelvin (K)' }
      ],
      workedSubstitution: 'R_0 = 10.0 kΩ at 25°C, beta = 3950 K, T = 50°C (323.15 K) => R(50) = 10000 * exp[3950 * (1/323.15 - 1/298.15)] = 10000 * exp(-1.024) = 3591 Ω (3.59 kΩ)',
      result: '3.59 kΩ'
    }
  ],
  derivationSteps: [
    'Taylor series expansion of resistance function R(T) about reference temperature T_0:',
    'R(T) = R(T_0) + (dR/dT)|_{T_0} · (T - T_0) + 1/2 (d²R/dT²)|_{T_0} · (T - T_0)² + ...',
    'Factor out R_0 = R(T_0): R(T) = R_0 · [ 1 + (1/R_0 · dR/dT) · (T - T_0) ].',
    'Define temperature coefficient alpha_0 = (1/R_0) · (dR/dT)|_{T_0}.',
    'Truncating higher-order nonlinear terms yields the standard linear engineering model: R(T) = R_0 [1 + alpha_0 (T - T_0)].'
  ],
  assumptions: [
    'The linear law is a local approximation, not an exact law: it is reasonable for moderate temperature ranges (ΔT < 150°C for metals), but its error grows with ΔT — roughly 0.1% at ΔT = 50 °C, rising to about 2% at ΔT = 300 °C. For large temperature spans use the exact curve for the device (for platinum RTDs, the IEC 60751 Callendar–Van Dusen equation).',
    'No phase transitions or structural state changes within the material.'
  ],
  workedExample: {
    problemStatement: 'An electric vehicle traction motor stator winding is wound with pure copper wire and has a cold resistance R_cold = 0.0450 Ω at room temperature T_cold = 20.0°C (copper α_20 = 0.00393 °C⁻¹). During sustained full-power hill climbing, motor current is I = 180.0 A, and internal sensors measure a hot winding resistance of R_hot = 0.0627 Ω.\n(a) Calculate the average operating temperature T_hot of the copper stator windings.\n(b) Calculate the I²R Joule heating power loss in the cold winding vs the hot winding.\n(c) Calculate the percentage increase in wasted heat power purely due to copper temperature rise.',
    givenValues: {
      'Cold Resistance (R_cold)': '0.0450 Ω',
      'Cold Temperature (T_0)': '20.0 °C',
      'Hot Resistance (R_hot)': '0.0627 Ω',
      'Copper Temp Coeff (α_0)': '0.00393 °C⁻¹',
      'Operating Current (I)': '180.0 A'
    },
    stepByStepSolution: [
      'Step 1: Rearrange linear temperature formula for T_hot: R(T) = R_0 [1 + α_0 (T - T_0)] => T - T_0 = (R_hot / R_0 - 1) / α_0.',
      'Step 2: Calculate temperature rise ΔT: ΔT = (0.0627 / 0.0450 - 1) / 0.00393 = (1.3933 - 1) / 0.00393 = 0.3933 / 0.00393 = 100.08 °C.',
      'Step 3: Calculate actual hot winding temperature: T_hot = 20.0 + 100.1 = 120.1 °C (within Class H 180°C insulation rating).',
      'Step 4: Calculate cold power loss: P_cold = I² * R_cold = (180.0 A)² * 0.0450 Ω = 32,400 * 0.0450 = 1458.0 Watts.',
      'Step 5: Calculate hot power loss: P_hot = I² * R_hot = (180.0 A)² * 0.0627 Ω = 32,400 * 0.0627 = 2031.5 Watts.',
      'Step 6: Calculate increase in heat dissipation: ΔP = 2031.5 W - 1458.0 W = 573.5 Watts (+39.3% increase in wasted heat!).'
    ],
    finalAnswer: 'Winding Temp T_hot = 120.1 °C; Cold Power Loss = 1.46 kW; Hot Power Loss = 2.03 kW (+574 W extra heat due to temperature rise)'
  },
  circuitDiagram: {
    title: 'PTC (Metal/RTD) vs NTC (Semiconductor/Thermistor) Temperature Response Curves',
    circuitId: 'ch2-ptc-vs-ntc',
    type: 'BLOCK',
    asciiDiagram: `  RESISTANCE (R)
        ^
        |                                     /  POSITIVE TEMP COEFFICIENT (+PTC)
        |                                    /   (Copper, Platinum RTD PT100)
        |                                   /    R increases linearly with T
        |   \\                             /
        |    \\                           /
        |     \\_                        /
        |       \\                      /
        |        \\_                   /
        |          \\___              /
        |              \\________    /
        |                       \\__/  NEGATIVE TEMP COEFFICIENT (-NTC)
        |                             (NTC Thermistor, Semiconductor)
        +-------------------------------------------------------------> TEMPERATURE (T)
       -50°C            0°C           +25°C          +100°C         +200°C`,
    diagramExplanation: {
      whatItRepresents: 'Comparative characteristic curves showing PTC linear resistance increase in metals versus NTC exponential resistance drop in semiconductors.',
      keyParts: ['PTC Linear Slope (Metals, RTDs)', 'NTC Exponential Decay (Thermistors)', 'Reference Operating Point (+25°C)'],
      signalRelationships: 'In PTC devices, higher temperature increases resistance. In NTC devices, higher temperature decreases resistance.',
      whatToNotice: 'NTC thermistors provide extreme sensitivity (ΔR ≈ -4%/°C) around room temperature, making them ideal for precise micro-degree temperature sensing.',
      commonMistake: 'Assuming all resistors increase resistance when heated (carbon film and semiconductors decrease resistance with heat).'
    }
  },
  visuals: [
    {
      id: "ch2-temperature-and-resistance-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "A thermistor bead: resistance as thermometer",
      caption: "This tiny glass bead is an NTC thermistor — a semiconductor pellet whose resistance falls steeply as it warms. Temperature and resistance are locked together in every material; this lesson quantifies the lock.",
      photo: {
        src: "/photos/ch2-l15-ntc-bead.jpg",
        alt: "A thermistor bead: resistance as thermometer",
        fileName: "NTC bead.jpg",
        credit: "Ansgar Hellwig",
        license: "CC BY-SA 2.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/de/deed.en",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:NTC_bead.jpg",
      },
    },
    {
      id: "ch2-temperature-and-resistance-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Three families of R–T behaviour",
      caption: "Plot resistance against temperature and three personalities appear: metals climb in a straight line, NTC semiconductors plunge along a curve, and PTC devices stay flat until they trip sharply upward. One graph organises the whole lesson.",
      primary: true,
      diagramId: "ch2-d-rt-curves",
    },
    {
      id: "ch2-temperature-and-resistance-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "The RTD measurement chain",
      caption: "Follow a temperature through the chain: heat sets the platinum element's resistance, a bridge and converter turn ohms into digits, and the display turns digits back into degrees. Every link must be honest or the reading lies.",
      diagramId: "ch2-p-rtd-chain",
    },
    {
      id: "ch2-temperature-and-resistance-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "A Pt100 probe, ready for industry",
      caption: "This three-wire Pt100 sensor is the workhorse of industrial temperature measurement: 100 Ω at 0 °C, rising a predictable 0.385 Ω per degree. The third wire exists to cancel lead resistance — a trick Lesson 16 generalises.",
      photo: {
        src: "/photos/ch2-l15-pt100.jpg",
        alt: "A Pt100 probe, ready for industry",
        fileName: "3 wire PT100 Sensor.jpg",
        credit: "Suyash Dwivedi",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:3_wire_PT100_Sensor.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'Inrush Current Limiting with NTC Thermistors: Power supplies place a power NTC thermistor in series with the AC mains input. When cold at startup, its high resistance (e.g. 10 Ω) limits huge capacitor charging inrush current. Within seconds, steady operating current heats the NTC, causing its resistance to drop to < 0.2 Ω, minimizing continuous power loss.',
    'PTC Polyfuse (Resettable Fuse): Polymer PTC devices have a sharp non-linear resistance spike at 85°C. Under short-circuit overcurrent, Joule self-heating trips the polymer into a high-resistance state (kΩ), choking current to safe microamps. When power is removed and the device cools, it automatically resets to < 0.1 Ω.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Connect a 10 kΩ NTC thermistor to DMM in Resistance (kΩ) mode.',
      'Measure baseline resistance at room temperature (reads ~10.0 kΩ at 25°C).',
      'Pinch the thermistor bead between your fingertips to apply body heat (~35°C).',
      'Observe DMM reading decrease rapidly to ~6.5 kΩ (-NTC behavior).',
      'Connect a PT100 RTD probe; apply warm air from a heat gun and observe resistance rise from 100.0 Ω to ~120 Ω (+PTC behavior).'
    ],
    expectedReading: 'NTC resistance falls with heat; PTC/RTD resistance rises with heat.',
    safetyPrecautions: ['Do not overheat thermistors with open flames; maintain test temperatures below rated package limits (< 125°C).']
  },
  commonMisconceptions: [
    {
      misconception: 'All materials have positive temperature coefficients of resistance.',
      scientificReality: 'Only metallic conductors have positive temperature coefficients (+PTC). Semiconductors, thermistors, carbon, and electrolytes have negative temperature coefficients (-NTC), decreasing resistance as temperature increases.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Linear power amplifier transistor fails catastrophically within 2 minutes of sustained high-volume audio playback',
      probableCause: 'Thermal runaway: BJT base-emitter voltage has negative temp coeff (-2.1 mV/°C); heating caused collector current to spike, causing more heating until destruction',
      diagnosticCheck: 'Monitor quiescent bias current with DMM as heatsink warms up; an increasing current indicates absence of thermal compensation',
      remedy: 'Thermally couple bias diode/transistor to the main output heatsink and add negative feedback emitter degenerative resistors'
    }
  ],
  hardwareApplication: 'RTD temperature measurement circuits, NTC inrush current limiters, PTC resettable fuses, and battery thermal management (BMS).',
  practiceQuestions: [
    {
      id: 'q-ch2-15',
      question: 'A standard Platinum PT100 RTD sensor has a resistance of R_0 = 100.0 Ω at 0.0°C and a temperature coefficient α = 0.00385 °C⁻¹. What is its resistance at an industrial furnace temperature of T = 250.0°C?',
      options: [
        'R = 194.10 Ω',
        'R = 100.0 Ω',
        'R = 250.0 Ω',
        'R = 138.5 Ω'
      ],
      correctOptionIndex: 0,
      explanation: 'A real IEC 60751 PT100 does NOT follow the linear law at 250 °C — ΔT = 250 °C is beyond the linear model\'s own stated validity (ΔT < 150 °C). The exact Callendar–Van Dusen equation, R(T) = R_0 · [1 + A·T + B·T²] with A = 3.9083 × 10⁻³ °C⁻¹ and B = -5.775 × 10⁻⁷ °C⁻², gives R(250) = 100.0 · [1 + 0.0039083 · 250 - 0.0000005775 · 250²] = 100.0 · [1 + 0.977075 - 0.036094] = 100.0 · 1.940981 = 194.10 Ω. The linear estimate, 100.0 · [1 + 0.00385 · 250] = 196.25 Ω, overstates the resistance by about 2 Ω (≈1%) precisely because it is used out of its range.',
      hint: 'Check the range first: ΔT = 250 °C exceeds the linear model\'s ΔT < 150 °C validity, so use the IEC 60751 Callendar–Van Dusen equation with A = 3.9083 × 10⁻³ and B = -5.775 × 10⁻⁷ instead of the linear formula.',
      punjabiExplanation: '250 °C ਉੱਤੇ ਲੀਨੀਅਰ ਫਾਰਮੂਲਾ ਆਪਣੀ ਸੀਮਾ (ΔT < 150 °C) ਤੋਂ ਬਾਹਰ ਹੈ, ਇਸ ਲਈ IEC 60751 Callendar–Van Dusen ਸਮੀਕਰਨ ਵਰਤੋ: $R(250) = 100.0 \\times [1 + 0.0039083 \\times 250 - 5.775 \\times 10^{-7} \\times 250^2] = 194.10\\,\\Omega$। ਲੀਨੀਅਰ ਅੰਦਾਜ਼ਾ 196.25 Ω ਗਲਤ ਹੈ ਕਿਉਂਕਿ ਉਹ ਸੀਮਾ ਤੋਂ ਬਾਹਰ ਵਰਤਿਆ ਗਿਆ ਹੈ।'
    }
  ],
  masteryCheck: {
    prompt: 'Explain why metals have a positive temperature coefficient of resistance (+PTC) while semiconductors have a negative temperature coefficient (-NTC), and calculate the resistance of a 50 Ω copper winding when heated from 20°C to 70°C (α_20 = 0.00393/°C).',
    rubricCriteria: [
      'Explains that in metals, electron density n is fixed and heating increases phonon scattering (decreasing relaxation time τ, so R rises).',
      'Explains that in semiconductors, heating excites electrons across the bandgap, exponentially increasing free carrier density n (so R drops).',
      'Calculates copper resistance: R(70) = 50 · [1 + 0.00393 · (70 - 20)] = 50 · [1 + 0.1965] = 59.83 Ω.'
    ]
  },
  bookReferences: [
    {
      bookId: 'boylestad',
      bookTitle: 'Introductory Circuit Analysis (13th Edition)',
      author: 'Boylestad',
      chapter: 'Chapter 3: Resistance',
      pageNumber: 80,
      sectionTitle: '3.5 Temperature Effects and Thermistors'
    }
  ],
  punjabiSummary: 'ਤਾਪਮਾਨ ਵਧਣ ਨਾਲ ਧਾਤਾਂ ਦੀ ਰਜਿਸਟੈਂਸ ਵਧਦੀ ਹੈ (+PTC, ਜਿਵੇਂ ਤਾਂਬਾ ਅਤੇ ਪਲੈਟੀਨਮ RTD PT100), ਕਿਉਂਕਿ ਐਟਮਾਂ ਦੇ ਕੰਬਣ ਨਾਲ ਇਲੈਕਟ੍ਰੌਨਾਂ ਦੀਆਂ ਟੱਕਰਾਂ ਵਧ ਜਾਂਦੀਆਂ ਹਨ। ਸੈਮੀਕੰਡਕਟਰਾਂ ਅਤੇ NTC ਥਰਮਿਸਟਰਾਂ ਵਿੱਚ ਤਾਪਮਾਨ ਵਧਣ ਨਾਲ ਰਜਿਸਟੈਂਸ ਘਟਦੀ ਹੈ (-NTC), ਕਿਉਂਕਿ ਗਰਮੀ ਨਾਲ ਨਵੇਂ ਫ੍ਰੀ ਇਲੈਕਟ੍ਰੌਨ ਪੈਦਾ ਹੁੰਦੇ ਹਨ।'
};
