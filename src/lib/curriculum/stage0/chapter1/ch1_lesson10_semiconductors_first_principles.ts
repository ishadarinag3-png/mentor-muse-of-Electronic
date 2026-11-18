import { CurriculumLesson } from '../../types';

export const LESSON_10_SEMICONDUCTORS_FIRST_PRINCIPLES: CurriculumLesson = {
  id: 'ch1-semiconductors-first-principles',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_1_INTRO',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'FOUNDATION',
  moduleTitle: 'Chapter 1: Nature of Electricity & Atomic Structure',
  title: 'Semiconductors — First Principles: Silicon Lattice, Energy Bands, and Holes',
  shortDescription: 'Master the atomic foundations of semiconductors: Silicon covalent diamond lattice, valence vs conduction bands, bandgap Eg, thermal generation, and the concept of positive Holes.',
  estimatedMinutes: 32,
  learningObjectives: [
    'Describe the diamond-cubic crystal lattice and tetravalent covalent bonding of Silicon (Z=14) and Germanium (Z=32).',
    'Explain the formation of continuous energy bands (Valence Band and Conduction Band) separated by a forbidden bandgap E_g.',
    'Define the concept of an intrinsic semiconductor, thermal electron-hole generation, and intrinsic carrier concentration n_i(T).',
    'Explain the physical nature of a "Hole" as a mobile positive pseudo-particle and carrier of electric current.'
  ],
  prerequisites: ['ch1-matter-atomic-structure', 'ch1-conductors', 'ch1-insulators'],
  whyItMatters: 'Semiconductors are the absolute foundation of all microelectronics, computers, lasers, and solar cells. Unlike metals (which always conduct) or insulators (which never conduct), semiconductors have a conductivity that can be precisely modulated over 8 orders of magnitude through voltage, light, temperature, and atomic doping.',
  intuitionAnalogy: 'Think of a semiconductor at absolute zero (0 Kelvin) like a packed, perfectly parked multi-story parking garage where every parking space on the ground floor (Valence Band) is completely full, and the second floor (Conduction Band) is completely empty. No car can move anywhere because there is zero open space. But at room temperature (300K), thermal energy kicks a few cars up to the empty second floor. Now two things can move: (1) The elevated cars on the second floor can drive around freely (conduction electrons), and (2) The empty parking spot left behind on the ground floor allows neighboring cars to slide over one by one, making the empty spot appear to move across the floor in the opposite direction (a positive "Hole").',
  microscopicPhysics: 'Silicon (Group IV, atomic number Z=14) has 4 valence electrons in its outer 3s² 3p² subshells. In a solid crystal, each silicon atom shares its 4 valence electrons with 4 neighboring silicon atoms in a tetrahedral diamond-cubic lattice through strong covalent bonds. According to the Pauli Exclusion Principle, bringing N isolated silicon atoms together into a crystal causes their discrete atomic orbitals to split into two continuous energy bands containing 4N states: a lower completely filled Valence Band (E_V) and an upper empty Conduction Band (E_C), separated by a forbidden energy gap E_g (E_g = 1.12 eV for Silicon at 300K; E_g = 0.66 eV for Germanium; E_g = 1.42 eV for GaAs). At 0 Kelvin, all valence electrons are locked in covalent bonds, making pure silicon an ideal insulator. At room temperature (T = 300K, thermal energy kT ≈ 25.9 meV), thermal lattice vibrations spontaneously rupture a small fraction of covalent bonds, exciting electrons across the bandgap into the conduction band (n electrons/m³) and leaving behind vacant localized electronic states in the valence band called "Holes" (p holes/m³).',
  formalDefinition: 'An intrinsic semiconductor is a pure crystalline solid with an electrical conductivity intermediate between that of a conductor and an insulator, characterized by a moderate forbidden energy bandgap E_g (~0.5 to 2.5 eV for conventional semiconductors; wide-bandgap semiconductors such as SiC at 3.26 eV and GaN at 3.40 eV lie above this conventional range), where electrical conduction occurs simultaneously via negatively charged free electrons in the conduction band and positively charged holes in the valence band.',
  coreTheory: 'Key Semiconductor Physics Principles:\n1. Intrinsic Carrier Concentration n_i:\n   In a pure (intrinsic) semiconductor, thermal excitation creates equal numbers of electrons (n) and holes (p):\n   n = p = n_i(T) = B \\cdot T^{3/2} \\cdot \\exp\\left(-\\frac{E_g}{2 k_B T}\\right)\n   At 300K in Silicon: n_i \\approx 1.5 \\times 10^{10} \\text{ cm}^{-3} (or 1.5 \\times 10^{16} \\text{ m}^{-3}) — the conventional textbook value, approximate and used consistently throughout this chapter (modern reassessed measurements give \\approx 1.0 \\times 10^{10} \\text{ cm}^{-3}). Compared to ~5 \\times 10^{22} Si atoms/cm³, only about 1 in every 3 trillion atoms is ionized at room temperature!\n2. Total Intrinsic Electrical Conductivity \\sigma:\n   Both electrons and holes contribute additively to total current:\n   \\sigma = q (n \\mu_n + p \\mu_p) = q n_i (\\mu_n + \\mu_p)\n   where \\mu_n is electron mobility (~1350 cm²/(V·s) in Si) and \\mu_p is hole mobility (~480 cm²/(V·s) in Si). Electrons move roughly 3x faster than holes because moving through empty conduction states encounters less scattering than hopping between bound covalent vacancies.\n3. Negative Temperature Coefficient of Resistance (-NTC):\n   Unlike metals (whose resistance increases with T), semiconductor intrinsic resistance DECREASES exponentially as temperature rises because thermal carrier generation (n_i) skyrockets exponentially with T.',
  mathematicalModel: [
    {
      id: 'eq-intrinsic-conductivity',
      name: 'Semiconductor Electrical Conductivity',
      latex: '\\sigma = q (n \\mu_n + p \\mu_p) = q n_i (\\mu_n + \\mu_p)',
      plain: 'sigma = q * n_i * (mu_n + mu_p)',
      variables: [
        { symbol: '\\sigma', meaning: 'Electrical Conductivity', unit: 'Siemens/meter (S/m) or (\\Omega\\cdot cm)^-1' },
        { symbol: 'q', meaning: 'Elementary Charge (1.602 x 10^-19)', unit: 'Coulombs (C)' },
        { symbol: 'n_i', meaning: 'Intrinsic Carrier Density', unit: 'cm^-3 or m^-3' },
        { symbol: '\\mu_n', meaning: 'Electron Mobility (~1350 cm^2/V·s in Si)', unit: 'cm^2/(V·s)' },
        { symbol: '\\mu_p', meaning: 'Hole Mobility (~480 cm^2/V·s in Si)', unit: 'cm^2/(V·s)' }
      ],
      workedSubstitution: 'q = 1.602e-19 C, n_i = 1.5e10 cm^-3, mu_n = 1350, mu_p = 480 => sigma = (1.602e-19) * (1.5e10) * (1350 + 480) = 4.395 x 10^-6 (Ohm·cm)^-1',
      result: '4.40 x 10^-6 (\\Omega\\cdot cm)^-1',
      calculatorFormulaId: 'semiconductor_conductivity'
    },
    {
      id: 'eq-mass-action-law',
      name: 'Law of Mass Action (Thermal Equilibrium)',
      latex: 'n \\cdot p = n_i^2(T)',
      plain: 'n * p = n_i^2',
      variables: [
        { symbol: 'n', meaning: 'Free Electron Concentration', unit: 'cm^-3' },
        { symbol: 'p', meaning: 'Hole Concentration', unit: 'cm^-3' },
        { symbol: 'n_i', meaning: 'Intrinsic Carrier Concentration at Temp T', unit: 'cm^-3' }
      ],
      workedSubstitution: 'For Silicon at 300K: n_i = 1.5 x 10^10 cm^-3 => n * p = (1.5 x 10^10)^2 = 2.25 x 10^20 cm^-6',
      result: '2.25 x 10^20 cm^-6'
    }
  ],
  derivationSteps: [
    'In a crystal with periodic potential V(r), solving the Schrödinger wave equation yields allowed energy bands separated by forbidden bandgaps.',
    'Carrier density in conduction band: n = int_{E_C}^inf N_C(E) · f(E) dE, where f(E) is the Fermi-Dirac probability distribution.',
    'Under Maxwell-Boltzmann approximation (E_C - E_F >> kT), this integrates to n = N_C · exp(-(E_C - E_F) / kT).',
    'Similarly, hole density in valence band is p = N_V · exp(-(E_F - E_V) / kT).',
    'Multiplying n and p eliminates the Fermi level E_F: n · p = N_C · N_V · exp(-(E_C - E_V) / kT) = N_C · N_V · exp(-E_g / kT) = n_i².'
  ],
  assumptions: [
    'Non-degenerate semiconductor (Fermi level E_F sits within bandgap > 3kT from band edges).',
    'Thermal equilibrium under uniform temperature.'
  ],
  workedExample: {
    problemStatement: 'Pure intrinsic silicon at T = 300 K has an intrinsic carrier concentration of n_i = 1.50 × 10¹⁰ cm⁻³. The electron mobility is µ_n = 1350 cm²/(V·s) and hole mobility is µ_p = 480 cm²/(V·s).\n(a) Calculate the intrinsic electrical conductivity σ_i in (Ω·cm)⁻¹.\n(b) Calculate the intrinsic electrical resistivity ρ_i in Ω·cm.\n(c) Calculate the resistance of an intrinsic silicon bar with length L = 1.0 cm and cross-sectional area A = 0.050 cm².',
    givenValues: {
      'Intrinsic Carrier Density (n_i)': '1.50 x 10^10 cm^-3',
      'Electron Mobility (µ_n)': '1350 cm²/(V·s)',
      'Hole Mobility (µ_p)': '480 cm²/(V·s)',
      'Elementary Charge (q)': '1.602 x 10^-19 C',
      'Bar Length (L)': '1.0 cm',
      'Bar Area (A)': '0.050 cm²'
    },
    stepByStepSolution: [
      'Step 1: Calculate intrinsic conductivity σ_i = q * n_i * (µ_n + µ_p): σ_i = (1.602 x 10^-19 C) * (1.50 x 10^10 cm^-3) * (1350 + 480 cm²/V·s).',
      'Step 2: σ_i = (2.403 x 10^-9) * (1830) = 4.3975 x 10^-6 (Ω·cm)⁻¹.',
      'Step 3: Calculate intrinsic resistivity ρ_i = 1 / σ_i = 1 / (4.3975 x 10^-6) = 227,402 Ω·cm (2.27 x 10⁵ Ω·cm).',
      'Step 4: Calculate bar resistance: R = ρ_i * (L / A) = (227,402 Ω·cm * 1.0 cm) / (0.050 cm²) = 4,548,040 Ohms = 4.55 MΩ.'
    ],
    finalAnswer: 'Conductivity σ_i = 4.40 x 10⁻⁶ (Ω·cm)⁻¹; Resistivity ρ_i = 227 kΩ·cm; Bar Resistance R = 4.55 MΩ'
  },
  circuitDiagram: {
    title: 'Silicon Covalent Crystal Lattice and Energy Band Diagram',
    circuitId: 'ch1-silicon-bands',
    type: 'BLOCK',
    asciiDiagram: `  SILICON 2D COVALENT LATTICE (Diamond Cubic Projection):
         :                    :                    :
      -- Si ================ Si ================ Si --
         ||                   ||                   ||   [ Shared 2-electron Covalent Bonds ]
         ||     Thermal       ||                   ||
      -- Si --- Energy --->  (Si) ================ Si --
         ||       kT          ||                   ||
         ||                   ||                   ||
      -- Si ================ [o] ================ Si -- [ [o] = Empty Bond Vacancy (HOLE) ]
         :                    :                    :      (e-) = Free Conduction Electron
  
  ENERGY BAND DIAGRAM (300 Kelvin):
  -------------------------------------------------------------
  CONDUCTION BAND (E_C)  -->  [ (e-)  (e-)  (e-) ] (Free Conduction Electrons)
  -------------------------------------------------------------
           ^
           |  Bandgap Energy E_g = 1.12 eV (Silicon)
           v
  -------------------------------------------------------------
  VALENCE BAND (E_V)     -->  [ [o]   [o]   [o]  ] (Mobile Holes in Valence States)
  -------------------------------------------------------------`,
    diagramExplanation: {
      whatItRepresents: 'Thermal generation of electron-hole pairs in silicon lattice and corresponding promotion from Valence Band to Conduction Band.',
      keyParts: ['Silicon atomic cores', 'Covalent bonding pairs', 'Conduction band (E_C)', 'Valence band (E_V)', 'Forbidden bandgap E_g'],
      signalRelationships: 'One broken covalent bond creates exactly ONE free electron in the conduction band and ONE mobile hole in the valence band.',
      whatToNotice: 'Holes only exist inside the valence band; they are quantum vacancies that move as neighboring bound electrons hop into them.',
      commonMistake: 'Thinking that a hole is a physical proton (a hole is an absence of an electron in a filled energy band).'
    }
  },
  visuals: [
    {
      id: "ch1-semiconductors-first-principles-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "A 12-inch silicon wafer",
      caption: "This disc is a single crystal of silicon sliced thin — the same lattice drawn below, extended over trillions of atoms with almost no defects. Every processor and memory chip starts life as a wafer like this.",
      photo: {
        src: "/photos/ch1-l10-silicon-wafer.jpg",
        alt: "A 12-inch silicon wafer",
        fileName: "12-inch silicon wafer.jpg",
        credit: "Peellden",
        license: "CC BY-SA 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:12-inch_silicon_wafer.jpg",
      },
    },
    {
      id: "ch1-semiconductors-first-principles-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "The silicon lattice — and a broken bond",
      caption: "Each silicon atom shares electron pairs with four neighbours, locking the crystal together. Give one bond enough energy (heat or light) and it snaps: the escaped electron can conduct, and the empty bond it leaves — a hole — can conduct too, as neighbouring electrons shuffle into it.",
      primary: true,
      diagramId: "ch1-d-si-lattice",
    },
    {
      id: "ch1-semiconductors-first-principles-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "The same event, as an energy diagram",
      caption: "In band language, the freed electron has jumped the 1.12 eV gap from the valence band to the conduction band, leaving a hole behind. Electron–hole pairs created this way are the raw material of diodes, transistors, solar cells and LEDs.",
      diagramId: "ch1-p-band-generation",
    },
    {
      id: "ch1-semiconductors-first-principles-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Where the lattice ends up: a chip die",
      caption: "This is the bare silicon die of an integrated circuit, photographed before packaging — millions of devices etched into the crystal whose bonding you have just studied. The coloured patterns are the circuit's layers, each only atoms-to-micrometres thick.",
      photo: {
        src: "/photos/ch1-l10-chip-die.jpg",
        alt: "Where the lattice ends up: a chip die",
        fileName: "C1702A die.jpg",
        credit: "Mister rf",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:C1702A_die.jpg",
      },
    }
  ],
  practicalInterpretation: [
    'Temperature Sensitivity: Intrinsic silicon cannot be used directly for room-temperature transistors because its carrier concentration changes drastically (+8% per °C) with temperature. Doping is required to fix carrier concentrations at stable values independent of thermal fluctuations.',
    'Solar Cells and Photodiodes: When incoming photons have energy h·f > E_g (1.12 eV), they are absorbed by silicon, generating electron-hole pairs that are separated by internal electric fields to produce electrical power.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'To demonstrate semiconductor thermal sensitivity (-NTC), connect an NTC thermistor (semiconductor metal-oxide ceramic) to a DMM set to resistance mode.',
      'Measure resistance at room temperature (25 °C, e.g. 10.0 kΩ).',
      'Warm the thermistor between fingers; observe the displayed resistance plunge rapidly (down to ~7.5 kΩ).'
    ],
    expectedReading: 'Sharp, exponential drop in resistance with rising temperature (-NTC behavior), verifying thermal carrier generation.',
    safetyPrecautions: ['Do not overheat thermistors with open flames; use a temperature-controlled air heat gun.']
  },
  commonMisconceptions: [
    {
      misconception: 'Holes are positive ions or protons moving through the solid.',
      scientificReality: 'Atomic nuclei (protons) are locked rigidly into the crystal lattice and never move. A hole is an empty quantum state (vacancy) in a nearly filled valence band; as bound valence electrons hop into the vacancy, the empty spot appears to travel with an effective positive mass and charge +e.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Silicon diode or transistor fails to turn OFF and exhibits massive leakage current at high ambient temperature (150 °C)',
      probableCause: 'Intrinsic thermal carrier generation: at high temperature, n_i increases exponentially until it overwhelms the intentional doping concentration, destroying junction switching behavior',
      diagnosticCheck: 'Measure reverse leakage current I_R as a function of device temperature; leakage doubles roughly every 10 °C',
      remedy: 'Improve heat sinking or replace Silicon device with a Wide-Bandgap semiconductor (Silicon Carbide SiC or Gallium Nitride GaN) rated for 200 °C+'
    }
  ],
  hardwareApplication: 'Semiconductor diode/transistor physics, silicon photodetectors, solar cells, and NTC temperature sensors.',
  practiceQuestions: [
    {
      id: 'q-ch1-10',
      question: 'Why is electron mobility (µ_n) in Silicon approximately three times higher than hole mobility (µ_p)?',
      options: [
        'Electrons have less mass than protons.',
        'Electrons move in the relatively empty conduction band with fewer scattering constraints, whereas holes move via bound valence electrons hopping between localized covalent vacancies.',
        'Holes are heavier because they carry neutrons.',
        'Electrons are accelerated by gravity.'
      ],
      correctOptionIndex: 1,
      explanation: 'In the conduction band, electrons behave as quasi-free particles in empty states. Holes require bound valence electrons to repeatedly break and reform covalent bonds, experiencing higher effective mass (m*_h > m*_e) and lower mobility.',
      hint: 'Compare moving through an empty room vs squeezing through a crowded room.',
      punjabiExplanation: 'ਕੰਡਕਸ਼ਨ ਬੈਂਡ ਵਿੱਚ ਇਲੈਕਟ੍ਰੌਨ ਖਾਲੀ ਥਾਵਾਂ ਵਿੱਚ ਆਸਾਨੀ ਨਾਲ ਦੌੜਦੇ ਹਨ (ਉੱਚੀ ਮੋਬਿਲਿਟੀ $\\mu_n$), ਜਦਕਿ ਹੋਲਜ਼ (Holes) ਨੂੰ ਚੱਲਣ ਲਈ ਵੈਲੈਂਸ ਬਾਂਡਾਂ ਵਿੱਚੋਂ ਛੜੱਪੇ ਮਾਰਨੇ ਪੈਂਦੇ ਹਨ (ਘੱਟ ਮੋਬਿਲਿਟੀ $\\mu_p$)।'
    }
  ],
  masteryCheck: {
    prompt: 'Explain what happens to pure Silicon at 0 Kelvin vs 300 Kelvin in terms of covalent bonding, energy band occupancy, and electrical conductivity.',
    rubricCriteria: [
      'States that at 0 Kelvin, all 4 valence electrons per atom are locked in covalent bonds; Valence Band is 100% full, Conduction Band is 100% empty, conductivity is zero (ideal insulator).',
      'Explains that at 300 Kelvin, thermal energy (kT) breaks a small fraction of bonds, promoting electrons across the 1.12 eV bandgap into the conduction band.',
      'Identifies that simultaneous conduction occurs via free electrons in the conduction band and positive holes in the valence band (intrinsic conductivity).'
    ]
  },
  bookReferences: [
    {
      bookId: 'boylestad',
      bookTitle: 'Electronic Devices and Circuit Theory (11th Edition)',
      author: 'Boylestad & Nashelsky',
      chapter: 'Chapter 1: Semiconductor Diodes',
      pageNumber: 4,
      sectionTitle: '1.3 Semiconductor Materials: Ge, Si, and GaAs'
    }
  ],
  punjabiSummary: 'ਸੈਮੀਕੰਡਕਟਰ (ਜਿਵੇਂ ਸਿਲੀਕਾਨ Si) ਦੇ 4 ਵੈਲੈਂਸ ਇਲੈਕਟ੍ਰੌਨ ਹੁੰਦੇ ਹਨ ਜੋ ਕੋਵਲੈਂਟ ਬਾਂਡ ਬਣਾਉਂਦੇ ਹਨ। 0 ਕੈਲਵਿਨ \'ਤੇ ਇਹ ਪੂਰਾ ਇੰਸੂਲੇਟਰ ਹੁੰਦਾ ਹੈ, ਪਰ ਕਮਰੇ ਦੇ ਤਾਪਮਾਨ (300K) \'ਤੇ ਗਰਮੀ ਕਾਰਨ ਕੁਝ ਬਾਂਡ ਟੁੱਟ ਜਾਂਦੇ ਹਨ ਅਤੇ ਇਲੈਕਟ੍ਰੌਨ-ਹੋਲ ਜੋੜੇ (Electron-Hole Pairs) ਬਣਦੇ ਹਨ। ਹੋਲ (Hole) ਖਾਲੀ ਥਾਂ ਹੁੰਦੀ ਹੈ ਜੋ ਪਾਜ਼ਿਟਿਵ ਚਾਰਜ ਵਾਂਗ ਚੱਲਦੀ ਹੈ। ਬੈਂਡਗੈਪ $E_g = 1.12\\text{ eV}$ ਹੁੰਦਾ ਹੈ।'
};
