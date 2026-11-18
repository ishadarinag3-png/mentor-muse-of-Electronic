import { CurriculumLesson } from '../../types';

export const LESSON_13_RESISTIVITY: CurriculumLesson = {
  id: 'ch2-resistivity',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_2_QUANTITIES',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 2: Fundamental Electrical Quantities',
  title: 'Resistivity and Conductivity: Material Constants and Solid-State Classification',
  shortDescription: 'Master resistivity ρ (Ω·m) and conductivity σ (S/m): the 24-order-of-magnitude spectrum spanning superconductors, conductors, semiconductors, and insulators.',
  estimatedMinutes: 28,
  learningObjectives: [
    'Define electrical resistivity (\\rho) with SI unit Ohm-meter (\\Omega\\cdot\\text{m}) and conductivity (\\sigma = 1/\\rho) in Siemens per meter (S/m).',
    'Classify engineering materials across the electromagnetic spectrum: Superconductors (\\rho = 0), Conductors (\\rho \\sim 10^{-8} \\,\\Omega\\cdot\\text{m}), Semiconductors (\\rho \\sim 10^{-4} \\text{ to } 10^{3} \\,\\Omega\\cdot\\text{m}), and Insulators (\\rho \\sim 10^{10} \\text{ to } 10^{18} \\,\\Omega\\cdot\\text{m}).',
    'Explain the microscopic origin of resistivity in terms of free electron density n, electron mobility \\mu, and relaxation scattering time \\tau.',
    'Calculate the resistance of arbitrary materials given their resistivity and physical geometry.'
  ],
  prerequisites: ['ch2-resistance-physical-foundation'],
  whyItMatters: 'Material selection governs every facet of electronic hardware: copper for PCB traces and coils, silver for ultra-high-frequency contacts, gold for corrosion-free wire bonds, silicon and gallium nitride for transistors, nichrome for heating elements, and FR-4 glass-epoxy for dielectric isolation.',
  intuitionAnalogy: 'Think of resistivity as the atomic "roughness" of a material. If you push a wooden block across a polished ice rink (silver/copper), friction is near zero (ultra-low resistivity). Pushing it across asphalt (semiconductor) requires moderate force. Pushing it into a solid concrete wall (insulator) stops motion completely (ultra-high resistivity). Resistivity describes the nature of the road surface itself, regardless of how wide or long the road is.',
  microscopicPhysics: 'In solid-state quantum physics, resistivity is governed by the electronic band structure. In metals, the valence and conduction bands overlap, providing a massive sea of free Fermi electrons (n \\approx 10^{28} \\text{ m}^{-3}) that drift readily under an applied field. In insulators, a wide forbidden bandgap (E_g > 5 \\text{ eV} in diamond, E_g \\approx 9 \\text{ eV} in SiO₂) prevents thermal excitation of valence electrons into conduction states, leaving n \\approx 0. In semiconductors, the moderate bandgap (E_g \\approx 1.12 \\text{ eV} in silicon) allows controlled thermal carrier generation and intentional chemical doping (donor/acceptor atoms) to modulate resistivity across 8 orders of magnitude (from 0.001 \\Omega\\cdot\\text{cm} to 100,000 \\Omega\\cdot\\text{cm}).',
  formalDefinition: 'Electrical resistivity (symbol \\rho) is the intrinsic fundamental material property that quantifies how strongly a substance opposes the flow of electric current: \\rho = \\frac{E}{J} = \\frac{1}{\\sigma}. Its SI unit is the Ohm-meter (\\Omega\\cdot\\text{m}).',
  coreTheory: 'Key Engineering Principles of Resistivity:\n1. Fundamental Resistivity & Conductivity Definitions:\n   \\rho = \\frac{E}{J} \\quad [\\Omega\\cdot\\text{m}], \\quad \\sigma = \\frac{1}{\\rho} = \\frac{J}{E} \\quad [\\text{S/m} = (\\Omega\\cdot\\text{m})^{-1}]\n2. Microscopic Formula (Drude Model):\n   \\sigma = n \\cdot q \\cdot \\mu = \\frac{n \\cdot q^2 \\cdot \\tau}{m^*}, \\quad \\rho = \\frac{m^*}{n \\cdot q^2 \\cdot \\tau}\n3. The Material Spectrum at 20°C:\n   - Silver (Ag): \\rho = 1.59 \\times 10^{-8} \\,\\Omega\\cdot\\text{m} (Highest known conductivity at room temp)\n   - Copper (Cu): \\rho = 1.724 \\times 10^{-8} \\,\\Omega\\cdot\\text{m} (Industry standard for PCB & wire, IACS = 100%)\n   - Gold (Au): \\rho = 2.44 \\times 10^{-8} \\,\\Omega\\cdot\\text{m} (Corrosion-resistant plating & wire bonds)\n   - Aluminum (Al): \\rho = 2.82 \\times 10^{-8} \\,\\Omega\\cdot\\text{m} (High-voltage power grid transmission lines)\n   - Solder (Sn-Pb): \\rho \\approx 1.5 \\times 10^{-7} \\,\\Omega\\cdot\\text{m} (About 9x copper — one reason long solder paths and poor joints add real resistance)\n   - Steel (Carbon): \\rho \\approx 1.5 \\times 10^{-7} \\,\\Omega\\cdot\\text{m} (Alloy-dependent; stainless steel is higher, \\approx 7 \\times 10^{-7} \\,\\Omega\\cdot\\text{m} — chassis and hardware are poor conductors compared with copper)\n   - Constantan / Manganin: \\rho = 4.9 \\times 10^{-7} \\,\\Omega\\cdot\\text{m} (Precision current shunts, near-zero temp coefficient)\n   - Nichrome (Ni-Cr): \\rho = 1.10 \\times 10^{-6} \\,\\Omega\\cdot\\text{m} (Heating elements & wirewound power resistors)\n   - Carbon / Graphite: \\rho \\approx 3.5 \\times 10^{-5} \\,\\Omega\\cdot\\text{m} (Carbon film resistors, motor brushes)\n   - Seawater: \\rho \\approx 0.2 \\,\\Omega\\cdot\\text{m} (An electrolyte, not a metal — dissolved salts carry the current; relevant to marine earthing and corrosion cells)\n   - Earth / Soil: \\rho \\approx 10 \\text{ to } 10^{3} \\,\\Omega\\cdot\\text{m} (Varies widely with moisture and soil type — the quantity that decides earth-electrode resistance in Chapter 7 lab work)\n   - Intrinsic Silicon (Si): \\rho \\approx 2.3 \\times 10^{3} \\,\\Omega\\cdot\\text{m} (Doped in ICs down to 10^{-4} \\,\\Omega\\cdot\\text{m})\n   - Glass / Porcelain: \\rho \\approx 10^{11} \\text{ to } 10^{14} \\,\\Omega\\cdot\\text{m} (High-voltage grid insulators)\n   - Teflon (PTFE): \\rho \\approx 10^{16} \\text{ to } 10^{18} \\,\\Omega\\cdot\\text{m} (Ultra-low loss RF coaxial dielectrics)\n4. International Annealed Copper Standard (IACS):\n   Annealed pure copper with \\rho = 1.7241 \\times 10^{-8} \\,\\Omega\\cdot\\text{m} at 20°C is defined as 100% IACS. Silver is 108% IACS; Aluminum is 61% IACS.',
  mathematicalModel: [
    {
      id: 'eq-resistivity-definition',
      name: 'Resistivity Definition',
      latex: '\\rho = R \\cdot \\frac{A}{L} = \\frac{E}{J}',
      plain: 'rho = R * (A / L) = E / J',
      variables: [
        { symbol: '\\rho', meaning: 'Electrical Resistivity', unit: 'Ohm-meters (Ω·m)' },
        { symbol: 'R', meaning: 'Measured Resistance', unit: 'Ohms (Ω)' },
        { symbol: 'A', meaning: 'Cross-Sectional Area', unit: 'Square meters (m²)' },
        { symbol: 'L', meaning: 'Length', unit: 'Meters (m)' }
      ],
      workedSubstitution: 'R = 0.55 Ω, A = 1.0 x 10^-6 m^2 (1 mm^2), L = 0.50 m => rho = (0.55 Ω) * (1.0e-6 m^2) / (0.50 m) = 1.10 x 10^-6 Ω·m (Nichrome)',
      result: '1.10 × 10⁻⁶ Ω·m',
      calculatorFormulaId: 'resistivity_definition'
    },
    {
      id: 'eq-conductivity-mobility',
      name: 'Conductivity from Carrier Density and Mobility',
      latex: '\\sigma = n \\cdot e \\cdot \\mu_e + p \\cdot e \\cdot \\mu_h',
      plain: 'sigma = n * e * mu_e + p * e * mu_h',
      variables: [
        { symbol: '\\sigma', meaning: 'Conductivity', unit: 'Siemens/meter (S/m)' },
        { symbol: 'n, p', meaning: 'Free Electron and Hole Concentrations', unit: 'm⁻³' },
        { symbol: 'e', meaning: 'Elementary Charge (1.602 × 10⁻¹⁹)', unit: 'Coulombs (C)' },
        { symbol: '\\mu_e, \\mu_h', meaning: 'Electron and Hole Mobilities', unit: 'm²/(V·s)' }
      ],
      workedSubstitution: 'n = 1.0 x 10^22 m^-3 (Doped Silicon), e = 1.602e-19 C, mu_e = 0.135 m^2/(V·s) => sigma = 1e22 * 1.602e-19 * 0.135 = 216.3 S/m; rho = 1/216.3 = 0.00462 Ω·m',
      result: '216.3 S/m'
    }
  ],
  derivationSteps: [
    'Define an infinitesimal cube of material with side length L and face area A = L².',
    'Apply electric field E = V / L across opposite faces.',
    'Current density through the cube is J = I / A = I / L².',
    'Point-form Ohm’s Law gives: ρ = E / J = (V / L) / (I / L²) = (V / I) · (L² / L) = R · (A / L).',
    'The units of ρ are [Ω] · [m²] / [m] = Ω·m.'
  ],
  assumptions: [
    'Homogeneous, isotropic material composition.',
    'Low-field regime where mobility µ is independent of electric field (no velocity saturation).'
  ],
  workedExample: {
    problemStatement: 'An electric toaster heating element is manufactured using a Nichrome wire (resistivity ρ = 1.10 × 10⁻⁶ Ω·m at room temperature) with wire diameter d = 0.644 mm (AWG 22, cross-sectional area A = 3.26 × 10⁻⁷ m²).\n(a) Calculate the required wire length L to achieve a resistance of R = 14.4 Ω (the operating — hot — resistance designed for 1000W at 120V).\n(b) If an engineer accidentally used copper wire (ρ = 1.72 × 10⁻⁸ Ω·m) with the exact same length and diameter, calculate the resulting resistance and current if plugged into 120V.',
    givenValues: {
      'Nichrome Resistivity (ρ_ni)': '1.10 x 10^-6 Ω·m',
      'Copper Resistivity (ρ_cu)': '1.72 x 10^-8 Ω·m',
      'Target Resistance (R)': '14.4 Ω',
      'Wire Area (A)': '3.26 x 10^-7 m²',
      'Supply Voltage (V)': '120.0 V'
    },
    stepByStepSolution: [
      'Step 1: Calculate required Nichrome length: L = R * A / ρ_ni = (14.4 Ω * 3.26 x 10^-7 m²) / (1.10 x 10^-6 Ω·m) = 4.6944 x 10^-6 / 1.10 x 10^-6 = 4.268 meters.',
      'Step 2: Calculate resistance if copper were used: R_cu = ρ_cu * L / A = (1.72 x 10^-8 Ω·m * 4.268 m) / (3.26 x 10^-7 m²) = 0.225 Ω.',
      'Step 3: Calculate resulting copper current: I_cu = V / R_cu = 120.0 V / 0.225 Ω = 533.3 Amperes.',
      'Step 4: Analyze consequence: 533 A on a 120V line instantly trips the circuit breaker or causes an explosive arc flash, demonstrating why high-resistivity alloys are essential for heating elements.'
    ],
    finalAnswer: 'Nichrome Wire Length L = 4.27 m; Copper Resistance = 0.225 Ω (Fault Current = 533 A - Explosive Overload!). Note: 14.4 Ω is the hot (operating) resistance, R = V²/P = 120²/1000; nichrome\'s temperature coefficient is very small (α ≈ 0.0004/°C), so hot and room-temperature resistance differ by only a few percent up to roughly 25% at full element temperature — sizing the length from room-temperature resistivity is therefore a close approximation, not an exact cold-resistance design.'
  },
  circuitDiagram: {
    title: 'The 24-Order-of-Magnitude Resistivity Spectrum of Matter',
    circuitId: 'ch2-resistivity-spectrum',
    type: 'BLOCK',
    asciiDiagram: `  ====================== THE RESISTIVITY SPECTRUM (Ω·m at 20°C) ======================
  
   10^-8       10^-6          10^-4          10^0          10^4          10^10          10^18
     |-----------|--------------|--------------|-------------|-------------|--------------|
  [SUPERCONDUCTORS] [METALS]       [SEMI-METALS]   [SEMICONDUCTORS]        [POOR]     [EXCELLENT INSULATORS]
  (YBCO, NbTi)      (Ag, Cu, Al)   (Nichrome, C)   (Doped Silicon)      (DI Water)   (Teflon, Quartz, SiO2)
   ρ = 0 Ω·m        ρ ≈ 1.7e-8     ρ ≈ 1e-6        ρ ≈ 1e-3 to 1e3      ρ ≈ 1e5      ρ ≈ 1e16 to 1e18 Ω·m`,
    diagramExplanation: {
      whatItRepresents: 'Logarithmic scale of electrical resistivity across all physical states of matter, spanning 24 orders of magnitude.',
      keyParts: ['Superconductors (0 Ω·m)', 'Metals (Conductors)', 'High-Resistance Alloys (Nichrome)', 'Semiconductors (Silicon)', 'Insulators (Teflon)'],
      signalRelationships: 'Conductivity is the inverse of resistivity (σ = 1/ρ). Moving right on the scale decreases free carrier density and mobility.',
      whatToNotice: 'No other physical property in nature spans such an immense 24-order-of-magnitude dynamic range in solid materials.',
      commonMistake: 'Confusing the units of resistivity (Ω·m) with resistance per meter (Ω/m). Resistivity has units of Ω·m because R = ρ·(L/A).'
    }
  },
  visuals: [
    {
      id: "ch2-resistivity-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "The wire that wants to be resistive",
      caption: "A nichrome heating element: an alloy engineered to resist. Resistivity is the material's own fingerprint — geometry decides how much wire you use, but the material decides how hard each metre fights the current.",
      photo: {
        src: "/photos/ch2-l13-nichrome.jpg",
        alt: "The wire that wants to be resistive",
        fileName: "Nichrome wire heating element.jpg",
        credit: "Stepan Drunks",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Nichrome_wire_heating_element.jpg",
      },
    },
    {
      id: "ch2-resistivity-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Resistivity, defined by a cube",
      caption: "Imagine a one-metre cube of the material with current entering one face: the resistance measured face-to-face is numerically the resistivity. Copper's cube would read about 17 nano-ohms — which is why real measurements use long, thin samples.",
      primary: true,
      diagramId: "ch2-d-unit-cube",
    },
    {
      id: "ch2-resistivity-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Five materials, identical wires",
      caption: "Hold geometry fixed — one metre, one square millimetre — and only the material changes. Silver and copper sit near 0.017 Ω, nichrome leaps to about 1.1 Ω, carbon to roughly 35 Ω. The entire spread is resistivity and nothing else.",
      diagramId: "ch2-p-material-ranking",
    },
    {
      id: "ch2-resistivity-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "A precision resistance coil",
      caption: "Laboratory resistance coils are wound from alloys chosen for stable, known resistivity — manganin and constantan barely change with temperature. Standards labs keep coils like this as the physical embodiment of the ohm.",
      photo: {
        src: "/photos/ch2-l13-resistance-coil.jpg",
        alt: "A precision resistance coil",
        fileName: "Resistance coil 001.jpg",
        credit: "Jeremyida002",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Resistance_coil_001.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'Silicon Doping in Integrated Circuits: Pure silicon has high resistivity (2300 Ω·m). Ion implantation of phosphorus (N-type) or boron (P-type) at concentrations of 10¹⁹ atoms/cm³ drops resistivity to 0.001 Ω·cm (10⁻⁵ Ω·m), converting semiconductor silicon into conductive interconnects and transistor channels.',
    'Gold Wire Bonding: While copper and silver have slightly lower resistivity, gold (2.44 × 10⁻⁸ Ω·m) is used for microscopic bond wires (25 µm diameter) connecting silicon dies to IC lead frames because gold never forms an insulating oxide layer at room temperature.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'To measure material resistivity, prepare a uniform rectangular bar or round rod of known cross-sectional area A and length L.',
      'Use a 4-wire micro-ohmmeter to measure the four-terminal resistance R between two voltage sense points separated by length L.',
      'Calculate resistivity: ρ = R · (A / L).',
      'For thin semiconductor wafers or thin films, use a Four-Point Probe station: ρ = 2π s · (V / I), where s is probe tip spacing.'
    ],
    expectedReading: 'Resistivity value matching standard material property tables.',
    safetyPrecautions: ['Ensure test current does not cause sample self-heating, which alters resistance during measurement.']
  },
  commonMisconceptions: [
    {
      misconception: 'Resistivity and resistance are two different words for the same thing.',
      scientificReality: 'Resistivity (ρ, in Ω·m) is an INTRINSIC material constant independent of size or shape. Resistance (R, in Ω) is an EXTRINSIC property that depends on the physical dimensions (length and area) of the specific component.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Current-sensing shunt resistor reading drifts by +3% during sustained high-current motor testing',
      probableCause: 'Shunt was manufactured from standard brass or copper-nickel rather than precision zero-TCR Manganin/Constantan alloy',
      diagnosticCheck: 'Monitor shunt temperature with thermocouple; calculate temperature coefficient α = (ΔR/R_0) / ΔT',
      remedy: 'Replace with a true Manganin or Isabellenhütte metal-strip shunt featuring low TCR (< 20 ppm/°C)'
    }
  ],
  hardwareApplication: 'Semiconductor wafer resistivity characterization (Four-Point Probe), heating element design, and high-voltage insulator selection.',
  practiceQuestions: [
    {
      id: 'q-ch2-13',
      question: 'What is the electrical conductivity σ of an aluminum wire that has a resistivity ρ = 2.82 × 10⁻⁸ Ω·m?',
      options: [
        'σ = 3.55 × 10⁷ S/m',
        'σ = 2.82 × 10⁻⁸ S/m',
        'σ = 5.96 × 10⁷ S/m',
        'σ = 0.0282 S/m'
      ],
      correctOptionIndex: 0,
      explanation: 'Conductivity σ = 1 / ρ = 1 / (2.82 × 10⁻⁸ Ω·m) = 3.546 × 10⁷ Siemens per meter (S/m).',
      hint: 'Conductivity is the exact reciprocal of resistivity: σ = 1 / ρ.',
      punjabiExplanation: 'ਕੰਡਕਟੀਵਿਟੀ ਰਸਿਸਟਿਵਿਟੀ ਦਾ ਉਲਟ ਹੁੰਦੀ ਹੈ: $\\sigma = 1 / \\rho = 1 / (2.82 \\times 10^{-8}) = 3.55 \\times 10^7\\text{ S/m}$।'
    }
  ],
  masteryCheck: {
    prompt: 'Explain the difference between resistivity (ρ) and resistance (R), describe the atomic bandgap reasons why insulators have 20 orders of magnitude higher resistivity than metals, and calculate the conductivity of pure copper (ρ = 1.724 × 10⁻⁸ Ω·m).',
    rubricCriteria: [
      'Differentiates intrinsic resistivity (Ω·m) from extrinsic geometry-dependent resistance (Ω).',
      'Explains bandgap physics: metals have overlapping bands with ~10²⁸ free electrons/m³, while insulators have large forbidden bandgaps (E_g > 5 eV) with zero free carriers at room temperature.',
      'Calculates copper conductivity correctly: σ = 1 / (1.724 × 10⁻⁸) = 5.80 × 10⁷ S/m (58 MS/m).'
    ]
  },
  bookReferences: [
    {
      bookId: 'boylestad',
      bookTitle: 'Introductory Circuit Analysis (13th Edition)',
      author: 'Boylestad',
      chapter: 'Chapter 3: Resistance',
      pageNumber: 72,
      sectionTitle: '3.3 Resistivity and Temperature Coefficients'
    }
  ],
  punjabiSummary: 'ਰਸਿਸਟਿਵਿਟੀ (Resistivity, $\\rho$, ਇਕਾਈ $\\Omega\\cdot\\text{m}$) ਪਦਾਰਥ ਦਾ ਅੰਦਰੂਨੀ ਗੁਣ ਹੈ ਜੋ ਇਹ ਦੱਸਦਾ ਹੈ ਕਿ ਉਹ ਬਿਜਲੀ ਨੂੰ ਕਿੰਨਾ ਰੋਕਦਾ ਹੈ। ਕੰਡਕਟੀਵਿਟੀ ($\\sigma = 1/\\rho$) ਇਸਦਾ ਉਲਟ ਹੁੰਦੀ ਹੈ (ਇਕਾਈ Siemens/meter, S/m)। ਚਾਂਦੀ ਅਤੇ ਤਾਂਬੇ ਦੀ ਰਸਿਸਟਿਵਿਟੀ ਬਹੁਤ ਘੱਟ ਹੁੰਦੀ ਹੈ, ਜਦਕਿ ਟੈਫਲੋਨ ਅਤੇ ਸ਼ੀਸ਼ੇ ਵਰਗੇ ਇੰਸੂਲੇਟਰਾਂ ਦੀ ਰਸਿਸਟਿਵਿਟੀ ਲੱਖਾਂ ਗੁਣਾ ਵੱਧ ਹੁੰਦੀ ਹੈ।'
};
