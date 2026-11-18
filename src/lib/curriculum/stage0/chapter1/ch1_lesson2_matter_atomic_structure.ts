import { CurriculumLesson } from '../../types';

export const LESSON_2_MATTER_ATOMIC_STRUCTURE: CurriculumLesson = {
  id: 'ch1-matter-atomic-structure',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_1_INTRO',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'FOUNDATION',
  moduleTitle: 'Chapter 1: Nature of Electricity & Atomic Structure',
  title: 'Matter and Atomic Structure for Electronics: Protons, Neutrons, and Valence Shells',
  shortDescription: 'Master the atomic architecture governing electronic materials: nuclear charge, electron shell quantization, and the supreme engineering role of valence electrons.',
  estimatedMinutes: 25,
  learningObjectives: [
    'Describe the structure of an atom comprising the nucleus (protons, neutrons) and quantized electron energy shells.',
    'Apply the 2n² rule to determine electron shell capacities (K, L, M, N shells).',
    'Explain why valence electrons dictate electrical conductivity, chemical bonding, and bandgap formation.',
    'Classify materials into conductors (1-3 valence electrons), semiconductors (4 valence electrons), and insulators — noting that a valence-count rule for insulators is only an elemental-solid heuristic, and that the operative criterion is bandgap and bond structure.'
  ],
  prerequisites: ['ch1-what-is-electricity'],
  whyItMatters: 'Every modern electronic component—from a copper wire trace to a 3nm FinFET transistor—derives its electrical properties entirely from the arrangement and binding energy of its valence electrons. Without atomic physics, silicon semiconductors and p-n junctions cannot be understood.',
  intuitionAnalogy: 'Think of an atom like a multi-tier amphitheater around a central stage (the nucleus). The inner rows (inner electron shells) are tightly guarded, packed full, and their occupants cannot leave. The outermost row (valence shell) is furthest from the stage; people sitting there can easily be coaxed to leave the theater or move between seats with minimal added energy (thermal or electrical voltage).',
  microscopicPhysics: 'An atom consists of a compact central nucleus (radius ~10⁻¹⁵ m) containing positively charged protons and neutral neutrons, surrounded by negatively charged electrons orbiting in quantized spatial orbitals (Bohr/Schrödinger model, radius ~10⁻¹⁰ m). Electrons occupy discrete energy levels with maximum occupancy per principal quantum shell n given by 2n² (K shell n=1: 2e⁻; L shell n=2: 8e⁻; M shell n=3: 18e⁻; N shell n=4: 32e⁻). The electrostatic Coulomb attraction between positive protons in the nucleus and negative orbital electrons falls off as 1/r². Consequently, outer valence electrons experience the weakest binding force (and are partially shielded by inner core electrons), allowing them to participate in electrical conduction and interatomic covalent bonding.',
  formalDefinition: 'The atomic structure for electronics describes matter in terms of positively charged atomic cores (nucleus plus core electrons) and outer valence electrons whose binding energy determines whether the material behaves as an electrical conductor, semiconductor, or insulator.',
  coreTheory: 'Electronic materials are classified by valence electron count:\n1. Conductors (e.g., Copper Z=29: 1 valence electron, Aluminum Z=13: 3 valence electrons): The single outer electron is so loosely bound that at room temperature it detaches from the parent atom, joining a delocalized "electron gas" free to drift through the crystal lattice.\n2. Semiconductors (e.g., Silicon Z=14: 4 valence electrons, Germanium Z=32: 4 valence electrons): Atoms share valence electrons through covalent bonds in a diamond-cubic lattice. At 0 Kelvin, all valence electrons are locked; at room temperature (300K), thermal agitation breaks a tiny fraction of bonds, creating mobile conduction electrons and positive vacancies called "holes".\n3. Insulators (e.g., Diamond/Carbon, Quartz/SiO₂, Polymers): The valence-count rule (7-8 valence electrons) is only a heuristic for elemental solids — diamond is an insulator with just 4 valence electrons, and compounds such as SiO₂ and polymers have no single valence count. The operative criterion is bandgap and bond structure: extremely strong covalent/ionic bonds and a large bandgap (> 5 to 9 eV) leave essentially no free carriers.',
  mathematicalModel: [
    {
      id: 'eq-shell-capacity',
      name: 'Maximum Electron Shell Occupancy Rule',
      latex: 'N_{\\text{max}}(n) = 2 n^2',
      plain: 'N_max = 2 * n^2',
      variables: [
        { symbol: 'N_{\\text{max}}', meaning: 'Maximum number of electrons in shell', unit: 'Electrons' },
        { symbol: 'n', meaning: 'Principal Quantum Number / Shell Index (1, 2, 3, 4)', unit: 'Integer' }
      ],
      workedSubstitution: 'For M-shell (n=3): N_max = 2 * (3)^2 = 2 * 9 = 18 electrons',
      result: '18 electrons'
    },
    {
      id: 'eq-atomic-net-charge',
      name: 'Net Atomic Core Charge',
      latex: 'Q_{\\text{atom}} = (Z - N_e) \\cdot e',
      plain: 'Q_atom = (Z - N_e) * e',
      variables: [
        { symbol: 'Q_{\\text{atom}}', meaning: 'Net charge of atom or ion', unit: 'Coulombs (C)' },
        { symbol: 'Z', meaning: 'Atomic Number (Number of Protons)', unit: 'Integer' },
        { symbol: 'N_e', meaning: 'Total Number of Bound Electrons', unit: 'Integer' },
        { symbol: 'e', meaning: 'Elementary Charge (1.602 x 10^-19 C)', unit: 'Coulombs (C)' }
      ],
      workedSubstitution: 'Silicon neutral atom: Z = 14, N_e = 14 => Q = (14 - 14) * e = 0 C',
      result: '0.0 C'
    }
  ],
  derivationSteps: [
    'From quantum wave mechanics, each electron state is uniquely specified by quantum numbers (n, l, m_l, m_s).',
    'For a principal quantum level n, orbital angular momentum l ranges from 0 to (n-1), containing (2l + 1) magnetic orbitals.',
    'Summing orbitals: sum_{l=0}^{n-1} (2l + 1) = n^2 spatial orbitals.',
    'By Pauli’s Exclusion Principle, each orbital accommodates exactly 2 spin states (m_s = +1/2, -1/2), giving maximum capacity N_max = 2n².'
  ],
  assumptions: [
    'Non-relativistic Bohr-Sommerfeld quantization model for atomic electron configurations.',
    'Isolated atom approximation before crystal lattice band formation.'
  ],
  workedExample: {
    problemStatement: 'Copper (Cu) has atomic number Z = 29. (a) Write its complete electron configuration across shells K (n=1), L (n=2), M (n=3), and N (n=4). (b) State the number of valence electrons. (c) Explain why this atomic structure makes copper an exceptional electrical conductor.',
    givenValues: {
      'Atomic Number (Z)': '29',
      'Shell 1 capacity (2n²)': '2 electrons',
      'Shell 2 capacity (2n²)': '8 electrons',
      'Shell 3 capacity (2n²)': '18 electrons'
    },
    stepByStepSolution: [
      'Step 1: Fill the inner shells according to Pauli capacity rules: K-shell (n=1) takes 2e⁻; L-shell (n=2) takes 8e⁻; M-shell (n=3) takes 18e⁻. Total inner core electrons = 2 + 8 + 18 = 28 electrons.',
      'Step 2: Calculate remaining electrons for outer N-shell (n=4): Remaining = 29 - 28 = 1 electron. Full electron configuration: 1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s¹.',
      'Step 3: Identify valence electrons: The single 4s¹ electron sits isolated in the outermost N-shell.',
      'Step 4: Conduction analysis: Because the 4s electron is far from the nucleus and shielded by 28 inner electrons, it needs no activation energy to move in the metal: in metallic copper the highest band is only partially filled, so there is no energy gap above the Fermi level for it to cross, and it is already part of the conduction electron sea, providing ~8.5 x 10²⁸ free carriers/m³. Note: ~0.025 eV is NOT an ionization energy — it is the thermal energy scale kT ≈ 0.026 eV at 300 K, a different quantity. Bound-electron energies such as silicon\'s 1.12 eV bandgap are far larger than kT; thermal carrier generation in a semiconductor happens only through the exponential tail of the thermal distribution (n_i proportional to exp(-E_g / 2kT)) — thermal energy does not have to equal the gap.'
    ],
    finalAnswer: 'Configuration: 2, 8, 18, 1; Valence Electrons = 1; Provides massive free carrier density (~8.5 x 10²⁸ m⁻³)'
  },
  circuitDiagram: {
    title: 'Atomic Structure Comparison: Conductor vs Semiconductor vs Insulator',
    circuitId: 'ch1-atomic-comparison',
    type: 'BLOCK',
    asciiDiagram: `  COPPER (Conductor, Z=29)         SILICON (Semiconductor, Z=14)        CARBON/DIAMOND (Insulator, Z=6)
  Nucleus: +29 Protons             Nucleus: +14 Protons                 Nucleus: +6 Protons
  Core: 28 electrons (K,L,M)       Core: 10 electrons (K,L)             Core: 2 electrons (K)
  Valence: [ 1 electron ] (4s)     Valence: [ 4 electrons ] (3s² 3p²)   Valence: [ 4 electrons tightly bound ]
       |                                |                                    |
       V                                V                                    V
  [ Very loosely bound ]           [ Covalent bonded lattice ]          [ Extremely tight covalent bond ]
  [ Easily detached at 300K ]      [ Requires 1.12 eV bandgap ]         [ Requires > 5.5 eV bandgap ]
  [ Conductivity: 5.96 x 10⁷ S/m ] [ Conductivity: 4.4 x 10⁻⁴ S/m ]    [ Conductivity: < 10⁻¹³ S/m ]`,
    diagramExplanation: {
      whatItRepresents: 'Valence shell architecture comparing copper conductor, silicon semiconductor, and diamond insulator.',
      keyParts: ['Positive nuclear core', 'Shielding inner shells', 'Outer valence ring and binding strength'],
      signalRelationships: 'Fewer valence electrons in large atomic radii = low binding energy = high electrical conductivity.',
      whatToNotice: 'Silicon and Carbon both have 4 valence electrons, but Silicon’s valence electrons are in shell n=3 (further from nucleus), resulting in a modest 1.12 eV bandgap compared to Diamond’s massive 5.5 eV bandgap.',
      commonMistake: 'Assuming that all Group IV elements with 4 valence electrons behave identically.'
    }
  },
  visuals: [
    {
      id: "ch1-matter-atomic-structure-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "Atoms, photographed: a gold surface",
      caption: "This is a real image of individual gold atoms, taken with a scanning tunnelling microscope — each bright bump is one atom. Electronics begins here: everything a circuit does is arranged by how atoms hold or release their outer electrons.",
      photo: {
        src: "/photos/ch1-l02-stm-gold-atoms.jpg",
        alt: "Atoms, photographed: a gold surface",
        fileName: "Atomic resolution Au100.JPG",
        credit: "Erwinrossen",
        license: "Public domain",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Atomic_resolution_Au100.JPG",
      },
    },
    {
      id: "ch1-matter-atomic-structure-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Copper vs silicon: the shells that decide everything",
      caption: "Copper's single outer electron sits far from the nucleus and is weakly attracted, so it escapes and joins the shared electron sea. Silicon's four outer electrons are locked into covalent bonds with neighbours — freed only when given enough energy (1.12 eV).",
      primary: true,
      diagramId: "ch1-d-atom-shells",
    },
    {
      id: "ch1-matter-atomic-structure-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "How a metal gets its free electrons",
      caption: "In a copper lattice each atom contributes roughly one electron to a shared 'sea' that belongs to the whole metal, not to any single atom. That sea — about 8.5 × 10²⁸ electrons per cubic metre — is what carries current.",
      diagramId: "ch1-p-free-electron",
    },
    {
      id: "ch1-matter-atomic-structure-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Atomic structure at industrial scale: a silicon wafer",
      caption: "A researcher holds a wafer of almost perfectly ordered silicon atoms — trillions of identical lattices like the one in this lesson. Controlling which atoms sit in that lattice is how every chip begins.",
      photo: {
        src: "/photos/ch1-l02-silicon-wafer-lab.jpg",
        alt: "Atomic structure at industrial scale: a silicon wafer",
        fileName: "Silicon wafer researcher.jpg",
        credit: "U.S. Department of Energy",
        license: "Public domain",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Silicon_wafer_researcher.jpg",
      },
    }
  ],
  practicalInterpretation: [
    'Copper is selected for PCB traces and cabling because its 1 valence electron per atom gives the lowest cost-to-conductivity ratio of any non-precious metal.',
    'Silicon is selected for microchips because its 4 valence electrons allow precise control of conductivity over 8 orders of magnitude via chemical doping (introducing Group III or Group V atoms).'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Take three material samples: a copper wire, an intrinsic silicon wafer slice, and a glass/FR4 rod of equal dimensions (10 cm length, 1 mm² cross section).',
      'Set DMM to 2-wire resistance mode (or 4-wire for copper).',
      'Measure resistance across the ends: Copper reads < 0.01 Ω. Intrinsic silicon\'s expected resistance is ≈2.3 × 10⁸ Ω (R = ρL/A = 2.27 × 10⁵ Ω·cm × 10 cm / 0.01 cm² = 2.27 × 10⁸ Ω) — beyond a typical handheld DMM\'s range, so the meter reads Overload, which itself demonstrates that intrinsic silicon is a very poor conductor. FR4 also reads Overload (> 100 MΩ).'
    ],
    expectedReading: 'Dramatic 10¹⁴-fold difference in measured resistance purely due to valence electron binding energies.',
    safetyPrecautions: ['Silicon wafers are brittle; handle with ESD-safe tweezers.']
  },
  commonMisconceptions: [
    {
      misconception: 'Insulators have no electrons inside them at all.',
      scientificReality: 'Insulators are packed with trillions of electrons per cubic millimeter, but all their electrons are locked into tightly bound valence shells or ionic bonds with zero free mobile states at normal temperatures and voltages.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Semiconductor diode or IC becomes permanently conductive and overheats',
      probableCause: 'Thermal breakdown: excessive junction temperature excites valence electrons across the bandgap uncontrollably, causing thermal runaway',
      diagnosticCheck: 'Measure component case temperature with thermal camera or thermocouple',
      remedy: 'Attach adequate heatsink, improve airflow, or reduce operating supply current'
    }
  ],
  hardwareApplication: 'Semiconductor fabrication (wafer crystal growth), metallization interconnects, and high-voltage dielectric insulation on PCBs.',
  practiceQuestions: [
    {
      id: 'q-ch1-2',
      question: 'Why does Silicon (Z=14) require external energy (heat, light, or electric field) to conduct electricity, whereas Copper (Z=29) conducts readily at all temperatures?',
      options: [
        'Silicon has no valence electrons.',
        'Silicon atoms share their 4 valence electrons in rigid covalent bonds, requiring energy to break a bond and free an electron, while Copper has 1 loosely bound valence electron.',
        'Silicon nucleus is negatively charged.',
        'Copper has more neutrons than Silicon.'
      ],
      correctOptionIndex: 1,
      explanation: 'Silicon’s 4 valence electrons are locked in covalent crystal bonds with an energy bandgap of 1.12 eV. Copper’s single 4s valence electron is delocalized in a metallic conduction band requiring no activation energy.',
      hint: 'Think about covalent bonding vs metallic bonding.',
      punjabiExplanation: 'ਸਿਲੀਕਾਨ (Silicon) ਦੇ 4 ਵੈਲੈਂਸ ਇਲੈਕਟ੍ਰੌਨ ਆਪਸ ਵਿੱਚ ਕੋਵਲੈਂਟ ਬਾਂਡ (Covalent Bonds) ਬਣਾ ਕੇ ਜੁੜੇ ਹੁੰਦੇ ਹਨ, ਜਿਸਨੂੰ ਤੋੜਨ ਲਈ ਊਰਜਾ ਚਾਹੀਦੀ ਹੈ। ਜਦਕਿ ਤਾਂਬੇ (Copper) ਕੋਲ ਸਿਰਫ਼ 1 ਵੈਲੈਂਸ ਇਲੈਕਟ੍ਰੌਨ ਹੁੰਦਾ ਹੈ ਜੋ ਬਿਨਾਂ ਕਿਸੇ ਰੁਕਾਵਟ ਦੇ ਮੁਕਤ ਘੁੰਮ ਸਕਦਾ ਹੈ।'
    }
  ],
  masteryCheck: {
    prompt: 'Explain how the number of valence electrons and the principal quantum shell number n dictate whether an element is a conductor, semiconductor, or insulator.',
    rubricCriteria: [
      'Explains that elements with 1-3 valence electrons in outer shells tend to be metallic conductors with low ionization energy.',
      'Explains that elements with 4 valence electrons (Group IV like Si, Ge) form tetrahedral covalent lattices with moderate bandgaps (~0.6 to 1.1 eV).',
      'Explains that elements with full or nearly full valence shells (or small n with high electronegativity) form wide-bandgap insulators.'
    ]
  },
  bookReferences: [
    {
      bookId: 'boylestad',
      bookTitle: 'Electronic Devices and Circuit Theory (11th Edition)',
      author: 'Boylestad & Nashelsky',
      chapter: 'Chapter 1: Semiconductor Diodes',
      pageNumber: 2,
      sectionTitle: '1.2 Atomic Structure and Semiconductor Materials'
    }
  ],
  punjabiSummary: 'ਪਦਾਰਥ ਦਾ ਹਰ ਐਟਮ ਨਿਊਕਲੀਅਸ (ਪ੍ਰੋਟੋਨ + ਨਿਊਟ੍ਰੋਨ) ਅਤੇ ਆਲੇ-ਦੁਆਲੇ ਘੁੰਮ ਰਹੇ ਇਲੈਕਟ੍ਰੌਨਾਂ ਦਾ ਬਣਿਆ ਹੁੰਦਾ ਹੈ। ਸਭ ਤੋਂ ਬਾਹਰੀ ਸ਼ੈੱਲ ਵਾਲੇ "ਵੈਲੈਂਸ ਇਲੈਕਟ੍ਰੌਨ" (Valence Electrons) ਹੀ ਇਹ ਤੈਅ ਕਰਦੇ ਹਨ ਕਿ ਕੋਈ ਚੀਜ਼ ਕੰਡਕਟਰ ਬਣੇਗੀ (1-3 ਇਲੈਕਟ੍ਰੌਨ), ਸੈਮੀਕੰਡਕਟਰ ਬਣੇਗੀ (4 ਇਲੈਕਟ੍ਰੌਨ), ਜਾਂ ਇੰਸੂਲੇਟਰ ਬਣੇਗੀ (ਅਸਲ ਮਾਪਦੰਡ ਵੱਡਾ ਬੈਂਡਗੈਪ ਅਤੇ ਮਜ਼ਬੂਤ ਬਾਂਡ ਹੈ; 7-8 ਵੈਲੈਂਸ ਵਾਲਾ ਨਿਯਮ ਸਿਰਫ਼ ਤੱਤਾਂ ਲਈ ਇੱਕ ਅੰਦਾਜ਼ਾ ਹੈ)।'
};
