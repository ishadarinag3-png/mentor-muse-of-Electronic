import { CurriculumLesson } from '../../types';

export const LESSON_12_VALENCE_ELECTRONS_MATERIALS: CurriculumLesson = {
  id: 'ch1-valence-electrons-materials',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_1_INTRO',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'FOUNDATION',
  moduleTitle: 'Chapter 1: Nature of Electricity & Atomic Structure',
  title: 'Valence Electrons and Electronic Materials: Bonding, Work Functions, and Silicon Supremacy',
  shortDescription: 'Master the material engineering of valence electrons: metallic vs covalent bonding, work functions, wide-bandgap semiconductors (SiC, GaN), and why Silicon dominates electronics.',
  estimatedMinutes: 28,
  learningObjectives: [
    'Analyze how valence electron configurations determine metallic, covalent, and ionic bonding in electronic materials.',
    'Define the electronic work function Φ and its role in metal-semiconductor contacts (Ohmic vs Schottky junctions).',
    'Explain the fundamental engineering reasons for Silicon’s dominance over Germanium in microelectronics (thermal stability, SiO₂ native oxide).',
    'Examine Wide-Bandgap (WBG) semiconductors (Silicon Carbide SiC, Gallium Nitride GaN) for next-generation power electronics.'
  ],
  prerequisites: ['ch1-matter-atomic-structure', 'ch1-semiconductors-first-principles'],
  whyItMatters: 'Material selection defines the performance boundaries of every electronic component. Modern electric vehicle inverters, 5G base stations, and fast GaN smartphone chargers exist because electronic material engineers tailored valence bonding structures and bandgaps to achieve higher breakdown voltages, faster switching, and lower conduction losses.',
  intuitionAnalogy: 'Think of valence electrons like the handshake between atoms. In metals (like copper), atoms form an open communal handshake where everyone shares their hands freely (metallic bond / electron sea). In silicon, each atom forms four rigid, tight two-handed grips with four neighbors (tetrahedral covalent bond). In insulators (like salt or quartz), one atom completely steals an electron from another (ionic bond) or locks them into impenetrable bonds. The strength and geometry of this "atomic handshake" dictates whether electrons can break away and how much heat the material can endure before melting or shorting out.',
  microscopicPhysics: 'Valence electrons occupy the outermost quantum shell of an atom and have the highest principal quantum number n and lowest binding energy. When atoms condense into a solid crystal, their valence wavefunctions overlap, forming chemical bonds:\n1. Metallic Bonding (e.g. Cu 4s¹, Al 3s² 3p¹): Outer valence electrons delocalize across the entire crystal. The work function Φ (typically 4.0 to 5.2 eV) represents the minimum energy required to remove an electron from the Fermi level to the vacuum level outside the solid.\n2. Covalent Bonding (e.g. Si 3s² 3p², C 2s² 2p²): Valence electrons are shared in directional sp³ hybrid orbitals, forming strong localized electron pair bonds.\n3. Material Evolution & Silicon Dominance:\n   - Germanium (Z=32, n=4, E_g = 0.66 eV): Used in early 1950s transistors, but high intrinsic carrier generation caused severe thermal leakage at 75 °C, and its native oxide (GeO₂) is water-soluble.\n   - Silicon (Z=14, n=3, E_g = 1.12 eV): Operates up to 150 °C, and when heated in oxygen, forms Silicon Dioxide (SiO₂)—an exceptional, stable, insoluble dielectric insulator with a breakdown strength of roughly 10 MV/cm or more for high-quality thermal oxide (approximate, film-quality dependent), enabling planar lithographic photolithography.\n   - Wide-Bandgap Materials (SiC E_g = 3.26 eV, GaN E_g = 3.40 eV): Massive bandgap enables 10x higher breakdown electric fields (E_crit ~ 3 MV/cm vs 0.3 MV/cm in Si), allowing 10x thinner drift regions, 100x lower on-resistance R_DS(on), and operation at 250 °C.',
  formalDefinition: 'Electronic material engineering is the science of manipulating valence electron configurations, crystal lattices, and energy band structures to optimize electrical conductivity, breakdown field, carrier mobility, and thermal conductivity for electronic devices.',
  coreTheory: 'Key Material Engineering Comparisons:\n\n1. Silicon (Si):\n   - Bandgap: E_g = 1.12 eV\n   - Critical Breakdown Field: E_crit = 0.30 MV/cm\n   - Electron Mobility: µ_n = 1350 cm²/(V·s)\n   - Thermal Conductivity: κ = 1.5 W/(cm·K)\n   - Native Oxide: SiO₂ (Stable, insoluble, ideal gate dielectric)\n   - Max Junction Temp: 150 °C to 175 °C\n\n2. Silicon Carbide (4H-SiC):\n   - Bandgap: E_g = 3.26 eV (Wide Bandgap)\n   - Critical Breakdown Field: E_crit = 3.0 MV/cm (10x higher than Si!)\n   - Thermal Conductivity: κ = 4.9 W/(cm·K) (3x higher than Si)\n   - Application: 650V to 3300V Electric Vehicle Traction Inverters and Solar Inverters\n\n3. Gallium Nitride (GaN):\n   - Bandgap: E_g = 3.40 eV (Direct Wide Bandgap)\n   - Electron Mobility: µ_n = 2000 cm²/(V·s) (in 2-Dimensional Electron Gas 2DEG)\n   - Application: High-frequency 65W–240W USB-C PD fast chargers, 5G RF power amplifiers\n\n4. Electronic Work Function (Φ):\n   The energy barrier at the metal-semiconductor interface: \\Phi_B = \\Phi_{\\text{metal}} - \\chi_{\\text{semiconductor}}. Dictates whether a contact behaves as a low-resistance bidirectional Ohmic contact or a rectifying Schottky diode.',
  mathematicalModel: [
    {
      id: 'eq-baliga-figure-of-merit',
      name: 'Baliga Figure of Merit for Power Semiconductors',
      latex: '\\text{BFOM} = \\varepsilon_r \\cdot \\mu_n \\cdot E_{\\text{crit}}^3',
      plain: 'BFOM = eps_r * mu_n * E_crit^3',
      variables: [
        { symbol: '\\text{BFOM}', meaning: 'Baliga Figure of Merit (Relative Power Efficiency)', unit: 'Dimensionless (Normalized to Si = 1)' },
        { symbol: '\\varepsilon_r', meaning: 'Relative Permittivity', unit: 'Dimensionless' },
        { symbol: '\\mu_n', meaning: 'Electron Mobility', unit: 'cm^2/(V·s)' },
        { symbol: 'E_{\\text{crit}}', meaning: 'Critical Dielectric Breakdown Field', unit: 'V/cm' }
      ],
      workedSubstitution: 'For 4H-SiC vs Si: E_crit is 10x higher => E_crit^3 is 1000x higher => BFOM_SiC approx 400x to 500x that of Silicon',
      result: '500x Power Efficiency vs Si',
      calculatorFormulaId: 'baliga_power_fom'
    },
    {
      id: 'eq-work-function-contact',
      name: 'Schottky Barrier Height (Mott-Schottky Rule)',
      latex: 'q\\Phi_{Bn} = q\\Phi_m - q\\chi_s',
      plain: 'Phi_Bn = Phi_m - chi_s',
      variables: [
        { symbol: 'q\\Phi_{Bn}', meaning: 'Schottky Barrier Height for n-type Semiconductor', unit: 'Electron-volts (eV)' },
        { symbol: 'q\\Phi_m', meaning: 'Metal Work Function', unit: 'eV' },
        { symbol: 'q\\chi_s', meaning: 'Semiconductor Electron Affinity (4.05 eV for Si)', unit: 'eV' }
      ],
      workedSubstitution: 'Phi_m = 5.1 eV (Gold), chi_s = 4.05 eV (Silicon) => Phi_Bn = 5.1 - 4.05 = 1.05 eV (Rectifying Schottky Contact)',
      result: '1.05 eV'
    }
  ],
  derivationSteps: [
    'In a high-voltage power transistor, minimum drift region resistance for a given breakdown voltage V_B scales as R_on,sp = 4 V_B² / (eps · mu · E_crit³).',
    'To minimize conduction power loss (I²R_on), Baliga defined the figure of merit BFOM = eps · mu · E_crit³.',
    'Because E_crit enters to the third power, materials with wide bandgaps (high E_crit) achieve drastically lower on-resistance for identical voltage ratings.'
  ],
  assumptions: [
    'Ideal unipolar power drift region geometry.',
    'Ideal planar metal-semiconductor interface without Fermi level pinning.'
  ],
  workedExample: {
    problemStatement: 'Compare two power MOSFET switches designed for a 650 V electric vehicle on-board charger:\n- Device 1: Standard Silicon MOSFET with E_crit = 0.30 MV/cm and specific on-resistance R_DS(on) = 180 mΩ.\n- Device 2: 4H-Silicon Carbide (SiC) MOSFET with E_crit = 3.0 MV/cm (10x higher).\n(a) By what theoretical factor is the drift region thickness d reduced in the SiC device to hold the same 650 V?\n(b) If the SiC device achieves an on-resistance of R_DS(on) = 22 mΩ, calculate the reduction in conduction power loss when carrying a continuous RMS current of 15.0 A.',
    givenValues: {
      'Breakdown Voltage (V_B)': '650 V',
      'Silicon E_crit': '0.30 MV/cm',
      'SiC E_crit': '3.0 MV/cm',
      'Silicon R_DS(on)': '0.180 Ω (180 mΩ)',
      'SiC R_DS(on)': '0.022 Ω (22 mΩ)',
      'Current (I)': '15.0 A'
    },
    stepByStepSolution: [
      'Step 1: Calculate drift region thickness: d = (2 * V_B) / E_crit. Because E_crit is 10x higher in SiC, the required thickness d_SiC is 1/10th (10x thinner) of the Silicon thickness.',
      'Step 2: Calculate power loss in Silicon MOSFET: P_Si = I² * R_DS(on) = (15.0 A)² * 0.180 Ω = 225 * 0.180 = 40.5 Watts.',
      'Step 3: Calculate power loss in SiC MOSFET: P_SiC = I² * R_DS(on) = (15.0 A)² * 0.022 Ω = 225 * 0.022 = 4.95 Watts.',
      'Step 4: Compute power loss reduction: Power Saved = 40.5 W - 4.95 W = 35.55 Watts (an 87.8% reduction in thermal dissipation!).'
    ],
    finalAnswer: 'Thickness reduced by 10x; Power dissipation slashed from 40.5W down to 4.95W (87.8% efficiency gain)'
  },
  circuitDiagram: {
    title: 'Material Bandgap Spectrum: From Metals to Wide-Bandgap Semiconductors',
    circuitId: 'ch1-material-spectrum',
    type: 'BLOCK',
    asciiDiagram: `  MATERIAL BANDGAP CONTINUUM (Electron-Volts at 300K):
  
  0.0 eV           0.66 eV        1.12 eV         1.42 eV        3.26 eV        3.40 eV        5.5 eV
  +---------------+--------------+---------------+--------------+--------------+--------------+---------------+
  | COPPER/GOLD   | GERMANIUM    | SILICON       | GALLIUM      | SILICON      | GALLIUM      | DIAMOND/SiO2  |
  | (Conductor)   | (Early Trans)| (Modern ICs)  | ARSENIDE(RF) | CARBIDE(SiC) | NITRIDE(GaN) | (Insulators)  |
  +---------------+--------------+---------------+--------------+--------------+--------------+---------------+
  <--- Metals ---> <---------------- Semiconductors --------------------------> <----- Insulators ----->
  Overlapping      Low Temp       The Universal   Optoelectronics High-Voltage   Ultra-Fast     Extreme
  Bands (E_g = 0)  Limit (75°C)   Standard        Lasers / RF     EV Inverters   Power Chargers Breakdown
  Always ON        Obsolete       150°C Max       Direct Gap      3.0 MV/cm      2DEG HEMT      > 10 MV/cm`,
    diagramExplanation: {
      whatItRepresents: 'Continuous engineering spectrum of solid-state electronic materials indexed by bandgap energy E_g.',
      keyParts: ['Metallic conductors', 'Standard narrow semiconductors', 'Wide bandgap power semiconductors', 'Dielectric insulators'],
      signalRelationships: 'Higher bandgap enables higher breakdown electric field, higher operating temperature, and lower on-state conduction loss.',
      whatToNotice: 'Silicon sits at the sweet spot of manufacturability, cost, and thermal stability, while SiC and GaN dominate high-efficiency power electronics.',
      commonMistake: 'Assuming Silicon Carbide (SiC) is just silicon with carbon impurities (it is a completely distinct stoichiometric crystalline compound).'
    }
  },
  visuals: [
    {
      id: "ch1-valence-electrons-materials-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "Silicon crystals, grown and sliced",
      caption: "The rainbow sheen on this multicrystalline silicon wafer comes from its crystal grains — regions where the lattice points one way, meeting neighbours pointing another. The valence electrons inside those grains decide everything the material can do.",
      photo: {
        src: "/photos/ch1-l12-silicon-wafer-grains.jpg",
        alt: "Silicon crystals, grown and sliced",
        fileName: "Multicrystalline silicon wafer with thin film iridescence.jpg",
        credit: "Radiotrefoil",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Multicrystalline_silicon_wafer_with_thin_film_iridescence.jpg",
      },
    },
    {
      id: "ch1-valence-electrons-materials-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Materials by bandgap",
      caption: "An electron needs at least E_g of energy to escape its bond and conduct. Metals need none; silicon needs 1.12 eV; wide-bandgap SiC and GaN need over 3 eV — and repay it by surviving voltages and temperatures that would destroy silicon.",
      primary: true,
      diagramId: "ch1-d-bandgap-spectrum",
    },
    {
      id: "ch1-valence-electrons-materials-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Why four valence electrons bond the way they do",
      caption: "Silicon’s four valence electrons pair up with one electron from each of four neighbours, so every atom is surrounded by eight — the stable octet. Sharing (covalent bonding) rather than donating is why pure silicon at 0 K has no free carriers at all.",
      diagramId: "ch1-p-octet-bonding",
    },
    {
      id: "ch1-valence-electrons-materials-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Valence electrons harvesting sunlight",
      caption: "Each panel in this array is silicon doing the trick from the diagram: photons with more than 1.12 eV knock valence electrons free, and the cell's internal field sweeps them out as useful current.",
      photo: {
        src: "/photos/ch1-l12-solar-array.jpg",
        alt: "Valence electrons harvesting sunlight",
        fileName: "SunGen Sharon Solar 15.jpg",
        credit: "SayCheeeeeese",
        license: "CC0",
        licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:SunGen_Sharon_Solar_15.jpg",
      },
    }
  ],
  practicalInterpretation: [
    'USB-C Fast Chargers: Modern 65W GaN wall adapters are 3x smaller than older Silicon chargers because GaN transistors switch at 500 kHz (vs 65 kHz for Si), allowing tiny high-frequency flyback transformers and inductors.',
    'EV Inverter Range: Tesla and other EV manufacturers switched from Silicon IGBTs to SiC MOSFETs in traction inverters, reducing inverter losses by 75% and extending vehicle driving range by 5% to 8% on the exact same battery pack.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'To verify diode forward voltage drop across different semiconductor materials, set DMM to Diode Test mode.',
      'Measure forward voltage V_F of a Germanium diode (e.g. 1N34A): typically reads ~0.25 V to 0.30 V on the bench at the DMM\'s ~1 mA test current — a typical bench observation, not a datasheet guarantee (the 1N34A is an obsolete part with no current manufacturer datasheet).',
      'Measure forward voltage V_F of a Silicon diode (e.g. 1N4148): Reads ~0.60 V to 0.70 V.',
      'Measure forward voltage V_F of an Indium Gallium Nitride (InGaN) Blue LED: Reads ~2.8 V to 3.3 V. (Blue light at ~450-470 nm needs a bandgap of ~2.6-2.8 eV, which is why blue LEDs are InGaN. Gallium Arsenide (GaAs) is NOT a blue emitter: its bandgap of 1.42 eV corresponds to λ = 1240 / 1.42 ≈ 873 nm — infrared — and a GaAs device reads V_F ≈ 1.2 V to 1.4 V.)'
    ],
    expectedReading: 'Diode forward turn-on voltage scales directly with the semiconductor material bandgap energy (V_F proportional to E_g / q).',
    safetyPrecautions: ['Ensure test current from DMM (~1 mA) does not exceed maximum ratings for sensitive microwave diodes.']
  },
  commonMisconceptions: [
    {
      misconception: 'Silicon is the best semiconductor material for every possible electronic application.',
      scientificReality: 'Silicon has an indirect bandgap (cannot emit light efficiently for LEDs/lasers, requiring direct-gap GaAs/InP), relatively low electron mobility compared to InGaAs, and lower breakdown strength compared to SiC/GaN. Silicon dominates due to low cost, immense wafer scale (300mm), and its ideal native oxide SiO₂.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'GaN power transistor in high-speed DC-DC converter blows up during initial power-up test',
      probableCause: 'Gate-source overvoltage spike: GaN HEMT gate limits are tight AND part-specific — there is no universal GaN V_GS rating. For example, the EPC2212 eGaN FET (EPC datasheet, Maximum Ratings) is rated V_GS = +6 V / -4 V maximum, compared to ±20V for typical Silicon MOSFETs, while other EPC parts (e.g. EPC2202/EPC2203) are rated only +5.75 V — always check the datasheet of the exact part fitted. Parasitic trace inductance caused inductive voltage ringing that punctured the gate',
      diagnosticCheck: 'Probe V_GS directly at transistor package pins with 1GHz passive probe and ground spring; inspect for ringing exceeding the fitted part\'s rated V_GS maximum (6.0 V for an EPC2212)',
      remedy: 'Minimize gate loop area on PCB layout, add a 5.1V Zener / TVS clamping diode close to gate, and tune gate damping resistor R_gate'
    }
  ],
  hardwareApplication: 'Electric vehicle traction inverters (SiC), GaN power adapters, laser diodes (GaAs/InP), and CMOS microprocessors (Silicon).',
  practiceQuestions: [
    {
      id: 'q-ch1-12',
      question: 'What is the primary physical reason Silicon (E_g = 1.12 eV) replaced Germanium (E_g = 0.66 eV) as the foundation of modern microelectronics in the 1960s?',
      options: [
        'Germanium is radioactive.',
        'Silicon has a wider bandgap that prevents excessive thermal leakage current at operating temperatures (up to 150 °C) and forms a high-quality, stable, insoluble native oxide (SiO₂) for lithography.',
        'Silicon is a better conductor than copper.',
        'Germanium has no valence electrons.'
      ],
      correctOptionIndex: 1,
      explanation: 'Germanium’s small bandgap (0.66 eV) resulted in high intrinsic leakage current at 75 °C, and its oxide GeO₂ is water-soluble. Silicon’s 1.12 eV bandgap enables operation up to 150 °C, and thermal oxidation produces SiO₂—the ultimate dielectric and diffusion mask for planar IC fabrication.',
      hint: 'Think about thermal leakage currents and the role of SiO₂ glass.',
      punjabiExplanation: 'ਜਰਮੇਨੀਅਮ (0.66 eV) ਥੋੜ੍ਹੀ ਗਰਮੀ \'ਤੇ ਹੀ ਲੀਕ ਹੋਣ ਲੱਗ ਪੈਂਦਾ ਸੀ। ਸਿਲੀਕਾਨ (1.12 eV) 150°C ਤੱਕ ਵਧੀਆ ਕੰਮ ਕਰਦਾ ਹੈ ਅਤੇ ਇਸਦੇ ਉੱਪਰ ਸਿਲੀਕਾਨ ਡਾਈਆਕਸਾਈਡ ($SiO_2$) ਦੀ ਇੱਕ ਸ਼ੀਸ਼ੇ ਵਰਗੀ ਮਜ਼ਬੂਤ ਪਰਤ ਬਣਦੀ ਹੈ ਜੋ ਮਾਈਕ੍ਰੋਚਿੱਪਾਂ ਬਣਾਉਣ ਵਿੱਚ ਮਦਦ ਕਰਦੀ ਹੈ।'
    }
  ],
  masteryCheck: {
    prompt: 'Explain why Wide-Bandgap (WBG) semiconductors like Silicon Carbide (SiC) and Gallium Nitride (GaN) provide superior efficiency in electric vehicle power converters compared to traditional Silicon.',
    rubricCriteria: [
      'Identifies that wide bandgaps (> 3 eV) yield critical breakdown electric fields (E_crit) roughly 10x higher than Silicon.',
      'Explains that a 10x higher breakdown field allows drift regions to be 10x thinner and more heavily doped, reducing on-state resistance R_DS(on) by up to 100x.',
      'Concludes that lower R_DS(on) slashes I²R conduction heat dissipation and allows higher switching frequencies, reducing converter size and thermal heatsink mass.'
    ]
  },
  bookReferences: [
    {
      bookId: 'sedra-smith',
      bookTitle: 'Microelectronic Circuits (8th Edition)',
      author: 'Sedra & Smith',
      chapter: 'Chapter 3: Semiconductors',
      pageNumber: 132,
      sectionTitle: '3.1 Intrinsic Semiconductors and Material Properties'
    }
  ],
  punjabiSummary: 'ਸਿਲੀਕਾਨ ਨੇ ਇਲੈਕਟ੍ਰੋਨਿਕਸ ਵਿੱਚ ਰਾਜ ਕੀਤਾ ਕਿਉਂਕਿ ਇਸਦਾ ਬੈਂਡਗੈਪ (1.12 eV) ਵਧੀਆ ਤਾਪਮਾਨ ਸਹਿਣਸ਼ੀਲਤਾ ਦਿੰਦਾ ਹੈ ਅਤੇ ਇਸਦਾ ਕੁਦਰਤੀ ਆਕਸਾਈਡ ($SiO_2$) ਸ਼ਾਨਦਾਰ ਇੰਸੂਲੇਟਰ ਹੈ। ਪਰ ਅੱਜਕੱਲ੍ਹ ਇਲੈਕਟ੍ਰਿਕ ਗੱਡੀਆਂ (EVs) ਅਤੇ ਫਾਸਟ ਚਾਰਜਰਾਂ ਵਿੱਚ ਵਾਈਡ ਬੈਂਡਗੈਪ ਸੈਮੀਕੰਡਕਟਰ ਜਿਵੇਂ SiC (3.26 eV) ਅਤੇ GaN (3.40 eV) ਵਰਤੇ ਜਾ ਰਹੇ ਹਨ ਕਿਉਂਕਿ ਇਹ ਬਹੁਤ ਜ਼ਿਆਦਾ ਵੋਲਟੇਜ ਸਹਿ ਸਕਦੇ ਹਨ ਅਤੇ ਗਰਮੀ 80% ਘੱਟ ਪੈਦਾ ਕਰਦੇ ਹਨ।'
};
