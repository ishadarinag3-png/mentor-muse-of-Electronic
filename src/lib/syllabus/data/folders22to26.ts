// src/lib/syllabus/data/folders22to26.ts
import { SyllabusFolder } from '../types';

export const FOLDERS_22_TO_26: SyllabusFolder[] = [
  // ==========================================
  // 22 ELECTROMAGNETIC COMPATIBILITY & RELIABILITY
  // ==========================================
  {
    id: 'folder-22-emc-reliability',
    folderNumber: 22,
    folderCode: '22',
    title: 'Electromagnetic Compatibility (EMC) & Reliability',
    description: 'Conducted and radiated emissions, ESD gun immunity, surge/EFT clamping, PCB ground loop minimization, shielding, and MTBF calculation.',
    level: 'LEVEL 5 — PROFESSIONAL',
    levelNumber: 5,
    iconName: 'ShieldAlert',
    estimatedHours: 32,
    prerequisites: ['Folder 15: PCB Design', 'Folder 11: SMPS', 'Maxwell’s Equations basics'],
    prerequisiteFolderIds: ['folder-15-pcb-design', 'folder-11-smps'],
    relatedComponents: ['TVS Diode Array', 'Ferrite Bead', 'Common-Mode Choke', 'Gas Discharge Tube', 'Shielding Can'],
    relatedBooks: [
      {
        bookId: 'the-art-of-electronics',
        title: 'The Art of Electronics (3rd Ed.)',
        author: 'Horowitz & Hill',
        relevanceNote: 'Chapter 9: Voltage Regulation and Power Conversion (Noise & Shielding)',
        isVerified: true
      },
      {
        bookId: 'practical-electronics-inventors',
        title: 'Practical Electronics for Inventors (4th Ed.)',
        author: 'Scherz & Monk',
        relevanceNote: 'Chapter 14: Hands-on Electronics (Interference, Grounding & Shielding)',
        isVerified: true
      }
    ],
    calculators: [
      { formulaId: 'skin_depth', name: 'Skin Depth (δ)', equation: 'δ = sqrt(ρ / (π * f * µ))', description: 'Calculates high-frequency current depth in conductors' },
      { formulaId: 'resonant_frequency', name: 'Resonant Frequency (LC)', equation: 'f0 = 1 / (2 * π * sqrt(L * C))', description: 'Calculates resonance of filtering components' }
    ],
    workbenchPresets: [
      { presetId: 'passive-lowpass-rc', name: 'Differential and Common-Mode Filter', category: 'EMC Filters', description: 'Common mode attenuation network simulation' }
    ],
    labs: [
      {
        id: 'lab-22-esd-tvs',
        folderId: 'folder-22-emc-reliability',
        title: 'Lab 22.1: Transient Voltage Suppression & Clamping Verification',
        objective: 'Observe transient spike clamping by a TVS diode during simulated inductive kickback.',
        equipment: ['Oscilloscope (100 MHz+ with 10x probe)', 'Bench DC Supply', 'Relay coil / solenoid', 'Switch'],
        components: ['12V DC Relay coil', '1N4007 Diode', 'SMBJ12A TVS Diode', '100 Ω current sense resistor'],
        safetyWarnings: [
          'Unclamped inductive kickback can exceed 300V and destroy oscilloscope input stages without high-voltage probes.',
          'Always clamp oscilloscope probe ground to common return.'
        ],
        procedureSteps: [
          '1. Connect 12V supply to relay coil through a mechanical switch.',
          '2. Measure the back-EMF voltage spike when switch opens without any clamp (using 10x probe).',
          '3. Install SMBJ12A TVS diode across the coil terminals and repeat the measurement.',
          '4. Observe the clamping waveform and record the maximum peak voltage.'
        ],
        expectedObservations: 'Without clamp, back-EMF spikes can reach 200V+; with the SMBJ12A TVS, peak voltage is safely clamped below 19.9V.',
        status: 'AVAILABLE'
      }
    ],
    projects: [
      {
        id: 'proj-22-emc-frontend',
        folderId: 'folder-22-emc-reliability',
        title: 'Industrial 24V Input Protection & EMC Filter Subsystem',
        level: 'PROFESSIONAL',
        description: 'Design an industrial 24V DC power input protection module compliant with IEC 61000-4-2 (ESD), IEC 61000-4-4 (EFT), and IEC 61000-4-5 (Surge).',
        specifications: [
          'Nominal input: 24V DC (18V to 36V operational)',
          'Reverse polarity protection up to -40V',
          'Surge withstand: 1 kV line-to-line (IEC 61000-4-5)',
          'ESD rating: ±8 kV contact / ±15 kV air discharge (IEC 61000-4-2)'
        ],
        schematicConcept: 'Input -> PTC resettable fuse -> Bi-directional TVS diode -> Common-mode choke -> Pi filter (C-L-C) -> Ideal diode controller (P-channel MOSFET) -> Regulated rail.',
        billOfMaterials: ['Bourns TVS SMBJ36CA', 'Bourns MF-MSMF050 PTC', 'Murata Common Mode Choke', 'Texas Instruments LM74610 Ideal Diode Controller'],
        status: 'AVAILABLE',
        estimatedHours: 28
      }
    ],
    modules: [
      {
        id: 'mod-22-1-emc-fundamentals',
        folderId: 'folder-22-emc-reliability',
        moduleNumber: 1,
        title: 'EMC Principles, Standards & Protection Topologies',
        description: 'Coupling mechanisms, near-field radiation, standard compliance limits, and TVS/MOV suppression circuits.',
        chapters: [
          {
            id: 'chap-22-1-1-noise-coupling',
            moduleId: 'mod-22-1-emc-fundamentals',
            folderId: 'folder-22-emc-reliability',
            chapterNumber: 1,
            title: 'Noise Coupling Mechanisms & Ground Loops',
            description: 'Capacitive (E-field), inductive (H-field), and galvanic conductive noise paths.',
            topics: [
              {
                id: 'top-22-1-1-1-tvs-diodes',
                chapterId: 'chap-22-1-1-noise-coupling',
                moduleId: 'mod-22-1-emc-fundamentals',
                folderId: 'folder-22-emc-reliability',
                topicNumber: 1,
                title: 'TVS Diodes, Clamping Behavior & ESD Protection',
                description: 'Selecting breakdown voltage (Vbr), standoff voltage (Vrwm), and dynamic resistance.',
                lessons: [
                  {
                    id: 'les-22-1-1-1-tvs-selection',
                    topicId: 'top-22-1-1-1-tvs-diodes',
                    chapterId: 'chap-22-1-1-noise-coupling',
                    moduleId: 'mod-22-1-emc-fundamentals',
                    folderId: 'folder-22-emc-reliability',
                    lessonNumber: 1,
                    title: 'Selecting TVS Diodes for High-Speed Signals and Power Rails',
                    shortDescription: 'Mastering Vrwm, Vbr, Vclamp, and parasitic junction capacitance for USB/Ethernet and power rail protection.',
                    status: 'SOURCE_GROUNDED',
                    estimatedMinutes: 30,
                    prerequisites: ['Diode reverse breakdown', 'Parasitic capacitance in high-speed lines'],
                    keyComponents: ['TVS Diode', 'ESD Suppressor', 'Common-Mode Choke'],
                    whatIsIt: 'A Transient Voltage Suppressor (TVS) is a p-n junction avalanche diode engineered with a large cross-sectional area to safely divert massive, short-duration surge currents (ESD, lightning, inductive kickback) to ground while clamping voltage to a safe ceiling.',
                    whyDoWeNeedIt: 'Modern CMOS IC gates have gate-oxide layers only nanometers thick that permanently rupture at voltages above 10V to 20V. An ESD event from a human hand discharges 2,000V to 8,000V in 1 nanosecond; without a TVS, the microchip is instantly destroyed.',
                    physicalIntuition: 'Think of a TVS diode as an emergency flood spillway: during normal dry conditions (working voltage), the gate stays firmly shut (leakage < 1 µA). When a flash flood (ESD pulse) arrives, the spillway snaps open in sub-nanoseconds, dumping excess volume into the riverbed (ground) before the town (microcontroller) can be submerged.',
                    realWorldAnalogy: 'A surge protector strip on an expensive home theater system, operating at the microscopic silicon level.',
                    realWorldApplication: 'Every USB-C port, HDMI connector, automotive ECU connector, and medical patient cable input uses TVS diodes directly behind the pins.',
                    visualDiagram: {
                      type: 'circuit',
                      title: 'Bidirectional vs Unidirectional TVS Clamping',
                      description: 'Unidirectional clamps positive spikes and conducts forward in reverse; bidirectional protects alternating signal lines.',
                      asciiArt: `
  Signal In o-------+-----------------o Protected IC
                    |
                   [ ] TVS Diode (Avalanche)
                    |
  GND       o-------+-----------------o GND
                      `
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f22-v-tvs-photo',
                        kind: 'PHOTO',
                        placement: 'INTRO',
                        title: 'Real TVS diodes: built to swallow a surge',
                        caption: 'Real TVS (Transil) diodes — the 1.5KE axial family, photographed next to a matchstick for scale. The lesson\'s point is visible: these are diodes built with a large junction area to divert massive short surge currents, and the silver band at one end of the top part is the cathode mark — in this lesson the cathode goes to the signal line. The bench part in Build It (PESD3V3L1BA) is the same avalanche device shrunk into a tiny SMD package for a 3.3 V pin.',
                        photo: {
                          src: '/photos/syl-f22-tvs-transils.jpg',
                          alt: 'Axial TVS Transil diodes with black cylindrical bodies and long leads on a tape strip, the top one showing its silver cathode band, with a matchstick for scale',
                          fileName: 'Transils-01.jpeg',
                          credit: 'Movzx',
                          license: 'Public domain',
                          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Transils-01.jpeg'
                        }
                      },
                      {
                        id: 'syl-f22-v-tvs-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'The TVS spillway: idle at 3.3 V, clamps at the datasheet V_CL',
                        caption: 'The Build It circuit drawn properly: connector pin to Node X, the PESD3V3L1BA bidirectional TVS at Node X — it fits either way round (pins K1/K2, no orientation): one pin to the signal line, the other on the widest trace straight to chassis ground — then the 100 Ω series resistor to the MCU GPIO pin. In normal 3.3 V operation the TVS is off (leakage < 1 µA); an ESD strike of 2,000–8,000 V in 1 ns avalanches to ground in under a nanosecond, so Measure It sees > 50 V at the connector but the protected node held to roughly the part\'s clamping voltage — about 8 V at a 1 A pulse (V_CL max 8 V @ 1 A, rising to 26 V max at 18 A). The panel carries the real ceiling: V_peak = V_br + I_pp·R_dyn + L_trace·(di/dt), and 5 nH at 30 A / 1 ns alone induces 150 V — which is why the TVS lives at the connector, never near the IC.',
                        primary: true,
                        diagramId: 'syl-f22-d-tvs-clamp'
                      },
                      {
                        id: 'syl-f22-v-tvs-thresholds',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'Three voltages decide every TVS choice',
                        caption: 'The selection thresholds from Go Deeper on one axis: below Vrwm (which must exceed the maximum working voltage) the TVS is off with leakage < 1 µA; at Vbr — specified at 1 mA, across a field of ≈ 300 kV/cm — avalanche starts; at the peak pulse current Ipp the device clamps at Vc — for the bench part V_CL is 8 V max at 1 A, rising to 26 V max at 18 A, so the clamp level rises with pulse current toward the 10–20 V region where CMOS gate oxides rupture. The second trap is capacitance: 50 pF of Cj on 480 Mbps USB 2.0 causes the packet loss in Troubleshoot It, fixed by a genuinely low-capacitance array — note the USBLC6-2SC6 often named here is 2.5 pF typ / 3.5 pF max (ST datasheet DS4260), low enough for USB 2.0 but not a sub-0.5 pF part; a 1N4007 is no substitute (µs-slow, Cj ≈ 15 pF).',
                        diagramId: 'syl-f22-p-tvs-thresholds'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: 'Microcontroller GPIO input pin', value: '3.3V logic' },
                        { name: 'TVS Diode', value: 'PESD3V3L1BA (3.3V bidirectional)' },
                        { name: 'Series current limiting resistor', value: '100 Ω' }
                      ],
                      schematicAscii: 'Pin In (connector) -> Node X -> [100 Ohm] -> MCU Pin; Node X -> [TVS to GND] (TVS at the connector node, BEFORE the 100 Ohm resistor).',
                      wiringSteps: [
                        '1. Place the TVS diode physically directly adjacent to the external connector pin.',
                        '2. Connect one pin of the bidirectional TVS (K1 or K2 — it fits either way round) to the signal line before any series resistor.',
                        '3. Route the other pin of the TVS (the remaining K1/K2 pin) with the widest possible trace directly to the chassis/shield ground.'
                      ],
                      powerSupply: '3.3V DC rail',
                      safetyNotes: ['Never place the TVS diode far away on the PCB near the IC; lead inductance prevents fast clamping.']
                    },
                    measureIt: {
                      tool: 'Oscilloscope',
                      mode: 'Single-shot trigger (10 ns/div)',
                      testPoints: [
                        { point: 'Connector pin', probeConnection: 'Channel 1 (10x)', expectedValue: 'High voltage spike (>50V)' },
                        { point: 'Protected node behind TVS', probeConnection: 'Channel 2 (10x)', expectedValue: 'Expect the clamp to hold the pulse to roughly the part\'s clamping voltage — about 8 V at a 1 A pulse for this device (V_CL max 8 V @ 1 A, rising to 26 V max at 18 A); it does not hold the line below 7 V.' }
                      ],
                      abnormalReadingNotes: 'If voltage exceeds 10V, ground trace inductance is too high or TVS dynamic resistance is excessive.'
                    },
                    troubleshootIt: {
                      symptom: 'USB communication fails or experiences packet loss when TVS diode is soldered on D+/D- lines',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Is the TVS junction capacitance (Cj) too high for the signaling baud rate (e.g. 50 pF on 480 Mbps USB 2.0)?', yesNext: 'Replace with a low-capacitance TVS array such as the USBLC6-2SC6 (2.5 pF typ / 3.5 pF max per ST DS4260 — not < 0.5 pF; if your interface truly needs < 0.5 pF, select a part whose datasheet actually specifies it)', noNext: 'Check differential impedance match' },
                        { stepNumber: 2, checkDescription: 'Is the TVS rated working voltage (Vrwm) lower than the 3.3V signal peak?', yesNext: 'Select Vrwm >= 3.6V', noNext: 'Inspect soldering for bridging' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'A TVS diode acts like a safety valve that opens only when voltage gets dangerously high, throwing the dangerous spike into the ground before it hurts your computer chips.',
                      level2Engineering: 'Three critical voltage thresholds govern TVS selection: Vrwm (reverse standoff voltage, must exceed normal maximum operating rail), Vbr (breakdown voltage, typically at 1 mA test current), and Vc (maximum clamping voltage at specified peak pulse current Ipp). The ratio Vc / Vrwm defines the clamping factor.',
                      level3Physics: 'Avalanche breakdown occurs when the electric field across the reverse-biased p-n junction exceeds ~300 kV/cm, causing minority carriers to accelerate and knock bound valence electrons free via impact ionization, multiplying carriers exponentially within picoseconds.',
                      level4Math: 'The actual voltage seen by the protected IC during an ESD strike is V_peak = V_br + (I_pp * R_dyn) + L_trace * (di/dt). For di/dt = 30 A / 1 ns and a PCB trace inductance of L = 5 nH, L * (di/dt) alone creates a 150V induced voltage across the ground trace unless layout length is minimized to sub-millimeter scales.',
                      level5Research: 'State-of-the-art silicon-controlled rectifier (SCR) based ESD protection structures achieve sub-0.15 pF parasitic capacitance with snapback holding voltages of ~2V, enabling 40 Gbps PCIe Gen 5 and Thunderbolt 4 physical layer protection.'
                    },
                    punjabiGuide: {
                      technicalTerm: 'TVS Diode & ESD Protection (ਟੀ.ਵੀ.ਐਸ ਡਾਇਓਡ ਅਤੇ ਈ.ਐਸ.ਡੀ ਸੁਰੱਖਿਆ)',
                      simpleEnglish: 'A semiconductor safety switch that protects delicate chips from static electricity shocks.',
                      punjabiText: 'ਸਾਡੇ ਹੱਥਾਂ ਵਿੱਚੋਂ ਨਿਕਲਣ ਵਾਲਾ ਕਰੰਟ (Static Electricity / ESD) ਕਈ ਹਜ਼ਾਰ ਵੋਲਟ ਦਾ ਹੁੰਦਾ ਹੈ ਜੋ ਮਾਈਕ੍ਰੋਕੰਟਰੋਲਰ ਨੂੰ ਪਲ ਵਿੱਚ ਸਾੜ ਸਕਦਾ ਹੈ। ਟੀ.ਵੀ.ਐਸ ਡਾਇਓਡ (TVS Diode) ਇੱਕ ਅਜਿਹਾ ਪਹਿਰੇਦਾਰ ਹੈ ਜੋ ਆਮ ਹਾਲਤ ਵਿੱਚ ਸ਼ਾਂਤ ਰਹਿੰਦਾ ਹੈ, ਪਰ ਜਿਵੇਂ ਹੀ ਕੋਈ ਵੱਡਾ ਵੋਲਟੇਜ ਝਟਕਾ ਆਉਂਦਾ ਹੈ, ਇਹ ਉਸਨੂੰ ਇੱਕ ਨੈਨੋ-ਸੈਕਿੰਡ ਦੇ ਅੰਦਰ ਧਰਤੀ (Ground) ਵਿੱਚ ਵਹਾ ਦਿੰਦਾ ਹੈ ਅਤੇ ਚਿੱਪ ਨੂੰ ਸੁਰੱਖਿਅਤ ਰੱਖਦਾ ਹੈ।',
                      practicalExample: 'ਜਦੋਂ ਤੁਸੀਂ ਲੈਪਟਾਪ ਦੀ USB ਪੋਰਟ ਵਿੱਚ ਪੈੱਨ ਡਰਾਈਵ ਲਗਾਉਂਦੇ ਹੋ ਤਾਂ ਲੱਗਣ ਵਾਲਾ ਸਟੈਟਿਕ ਝਟਕਾ।',
                      technicalInterpretation: 'ਇਸਨੂੰ ਹਮੇਸ਼ਾ ਕੁਨੈਕਟਰ ਦੇ ਬਿਲਕੁਲ ਕੋਲ ਲਗਾਉਣਾ ਪੈਂਦਾ ਹੈ ਤਾਂ ਜੋ ਤਾਰਾਂ ਦੀ ਇੰਡਕਟੈਂਸ ਵੋਲਟੇਜ ਨਾ ਵਧਾ ਸਕੇ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-emc-1',
                        question: 'Why is standard rectifier diode 1N4007 completely unsuitable for ESD protection on high-speed microcontroller pins?',
                        options: [
                          '1N4007 has too high a forward voltage drop.',
                          '1N4007 response time is in microseconds (too slow for 1 ns ESD spikes) and has massive junction capacitance (~15 pF) that distorts high-speed data.',
                          '1N4007 conducts in reverse at normal logic levels.',
                          '1N4007 is too physically large for breadboards.'
                        ],
                        correctIndex: 1,
                        explanation: 'Standard silicon rectifiers respond in microseconds (as the keyed option states) and possess large junction capacitance. An ESD pulse reaches its destructive peak in under 1 nanosecond; only avalanche TVS diodes respond in picoseconds.',
                        difficulty: 'MEDIUM'
                      }
                    ],
                    oneLineRevisionNote: 'Select TVS with Vrwm > V_signal_max, Cj < 1 pF for high-speed signals, and place it directly adjacent to the external connector pin.'
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  },

  // ==========================================
  // 23 PROFESSIONAL HARDWARE ENGINEERING
  // ==========================================
  {
    id: 'folder-23-professional-hardware',
    folderNumber: 23,
    folderCode: '23',
    title: 'Professional Hardware Engineering',
    description: 'Design for Manufacturing (DFM), Design for Testability (DFT), component lifecycle management, Bill of Materials (BOM) optimization, and manufacturing handoff.',
    level: 'LEVEL 5 — PROFESSIONAL',
    levelNumber: 5,
    iconName: 'Wrench',
    estimatedHours: 26,
    prerequisites: ['Folder 15: PCB Design', 'Folder 22: EMC & Reliability'],
    prerequisiteFolderIds: ['folder-15-pcb-design', 'folder-22-emc-reliability'],
    relatedComponents: ['SMD Test Point', 'Fiducial Mark', 'Breakaway Tab', 'Conformal Coating'],
    relatedBooks: [
      {
        bookId: 'the-art-of-electronics',
        title: 'The Art of Electronics (3rd Ed.)',
        author: 'Horowitz & Hill',
        relevanceNote: 'Chapter 15: Construction Techniques and Manufacturing',
        isVerified: true
      },
      {
        bookId: 'practical-electronics-inventors',
        title: 'Practical Electronics for Inventors (4th Ed.)',
        author: 'Scherz & Monk',
        relevanceNote: 'Chapter 14: Hands-on Electronics (Assembly, Prototyping & Soldering)',
        isVerified: true
      }
    ],
    calculators: [
      { formulaId: 'joules_law', name: 'Thermal Dissipation', equation: 'P = I^2 * R', description: 'Calculates heat dissipation on PCB traces' }
    ],
    workbenchPresets: [
      { presetId: 'bjt-switch-saturation', name: 'Component Stress Analyzer', category: 'Reliability', description: 'Thermal derating of transistors under continuous load' }
    ],
    labs: [
      {
        id: 'lab-23-dft-testpoints',
        folderId: 'folder-23-professional-hardware',
        title: 'Lab 23.1: Automated Bed-of-Nails Test Point Layout & Continuity Audit',
        objective: 'Inspect a Gerber file set for automated ICT (In-Circuit Testing) test points, annular rings, and solder mask clearances.',
        equipment: ['Gerber Viewer / KiCad PCB', 'Digital Calipers'],
        components: ['Surface mount test pads (1.0 mm dia)', 'Fiducial marks (1.0 mm copper / 2.0 mm mask clearance)'],
        safetyWarnings: ['Ensure test points on high voltage nets maintain safety creepage distances.'],
        procedureSteps: [
          '1. Identify all primary power rails (VCC, 3V3, 5V, GND) and essential reset/clock lines.',
          '2. Verify that each net has at least one dedicated 1.0 mm circular test pad on the bottom layer.',
          '3. Check spacing: ensure center-to-center distance between test pads is >= 1.27 mm (50 mil) or >= 2.54 mm (100 mil).',
          '4. Verify three global fiducials are placed in an asymmetric triangle pattern near PCB corners.'
        ],
        expectedObservations: 'Properly placed test points enable automated pogo-pin test fixtures to verify 100% of nets in under 5 seconds during mass production.',
        status: 'AVAILABLE'
      }
    ],
    projects: [
      {
        id: 'proj-23-production-bom',
        folderId: 'folder-23-professional-hardware',
        title: 'Production-Grade Automated BOM & Component Derating Audit',
        level: 'PROFESSIONAL',
        description: 'Prepare a production manufacturing package for a commercial IoT board including pick-and-place files, secondary source cross-references, and thermal/voltage derating table.',
        specifications: [
          'Generate IPC-7351 compliant centroid (pick-and-place) file',
          'All ceramic capacitors derated to <= 50% rated voltage (DC bias derating)',
          'All resistors derated to <= 60% rated power',
          'Secondary supplier MPN listed for all passives and discrete semiconductors'
        ],
        schematicConcept: 'Complete industrial IoT gateway schematic with audited component tolerance margins and manufacturing package.',
        billOfMaterials: ['Murata GRM series caps', 'Yageo RC series resistors', 'STMicroelectronics MCU', 'Quectel LTE module'],
        status: 'AVAILABLE',
        estimatedHours: 20
      }
    ],
    modules: [
      {
        id: 'mod-23-1-dfm-dft',
        folderId: 'folder-23-professional-hardware',
        moduleNumber: 1,
        title: 'Design for Manufacturing (DFM) & Lifecycle Management',
        description: 'Pick-and-place automated assembly, stencil apertures, reflow soldering profiles, and component obsolescence.',
        chapters: [
          {
            id: 'chap-23-1-1-derating-rules',
            moduleId: 'mod-23-1-dfm-dft',
            folderId: 'folder-23-professional-hardware',
            chapterNumber: 1,
            title: 'Component Derating, Reliability & Thermal Stress',
            description: 'Derating voltage, current, and junction temperature to guarantee long operational lifespans.',
            topics: [
              {
                id: 'top-23-1-1-1-mlcc-derating',
                chapterId: 'chap-23-1-1-derating-rules',
                moduleId: 'mod-23-1-dfm-dft',
                folderId: 'folder-23-professional-hardware',
                topicNumber: 1,
                title: 'MLCC Ceramic Capacitor DC Bias Derating',
                description: 'Why a 10 µF 0805 X5R capacitor on a 12V rail may only have 1.8 µF of actual capacitance.',
                lessons: [
                  {
                    id: 'les-23-1-1-1-mlcc-bias',
                    topicId: 'top-23-1-1-1-mlcc-derating',
                    chapterId: 'chap-23-1-1-derating-rules',
                    moduleId: 'mod-23-1-dfm-dft',
                    folderId: 'folder-23-professional-hardware',
                    lessonNumber: 1,
                    title: 'The Hidden Trap: Class II Ceramic Capacitor DC Bias Loss',
                    shortDescription: 'How ferroelectric barium titanate causes 50% to 80% capacitance loss under DC voltage in SMD MLCCs.',
                    status: 'SOURCE_GROUNDED',
                    estimatedMinutes: 25,
                    prerequisites: ['Capacitance fundamentals', 'Dielectric types (C0G/NP0 vs X7R/X5R)'],
                    keyComponents: ['X7R MLCC', 'C0G MLCC', 'Tantalum Polymer Capacitor'],
                    whatIsIt: 'Class II and III multi-layer ceramic capacitors (MLCCs) using barium titanate dielectrics (such as X5R, X7R, Y5V) lose significant capacitance when a DC voltage is applied across their terminals—often losing up to 80% of their labeled capacitance at rated voltage. The percentages and capacitance figures in this lesson are an explicitly illustrative range for this class of parts: no part from any single manufacturer is specified, the exact loss varies strongly by manufacturer, case size and dielectric thickness, and the only figure that governs a real design is the manufacturer DC-bias curve of the specific part used.',
                    whyDoWeNeedIt: 'If your buck converter output requires a minimum of 22 µF for loop stability, and you place a 22 µF 16V 0603 X5R capacitor on a 12V output rail, in the illustrative case used throughout this lesson the actual capacitance at 12V drops to only ≈4.5 µF, causing your regulator to oscillate, generate excessive ripple, or destroy downstream chips.',
                    physicalIntuition: 'Barium titanate crystal domains are ferroelectric dipoles. At zero volts, the electric domains can rotate freely to store charge. As you apply a strong DC electric field across the tiny dielectric layers (e.g. 12V across a 1-micron layer = 120,000 V/cm), the dipoles are permanently locked in alignment, leaving virtually no free dipoles to respond to small AC voltage changes.',
                    realWorldAnalogy: 'A sponge soaked with heavy oil: when completely saturated and compressed, it can absorb almost no water during a splash.',
                    realWorldApplication: 'Every switching regulator output filter, decoupling network on FPGAs, and analog sensor filter design.',
                    visualDiagram: {
                      type: 'waveform',
                      title: 'Capacitance vs DC Bias Voltage Curve',
                      description: 'X7R loses up to 70% capacitance at rated voltage; C0G/NP0 remains 100% constant across all voltages.',
                      asciiArt: `
  Capacitance (% of nominal)
  100% |========================  C0G/NP0 (Rock Solid)
       |\\
   70% |  \\---..._
   50% |          \\---..._        X7R (Moderate Loss)
   20% |                  \\====   X5R / Y5V (Catastrophic Loss)
    0% +------------------------> DC Bias Voltage
       0V       50%      100% rated
                      `
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f23-v-mlcc-photo',
                        kind: 'PHOTO',
                        placement: 'INTRO',
                        title: 'The part itself: an MLCC soldered on a board',
                        caption: 'A real multi-layer ceramic capacitor under magnification, soldered at board position C125: a plain brown ceramic brick between two silver end terminations, with no value printed on it — MLCCs are normally unmarked, so the only promise you have is the reel label. Everything this lesson warns about happens inside that brick: hundreds of thin barium-titanate layers whose capacitance quietly collapses under DC bias.',
                        photo: {
                          src: '/photos/syl-f23-mlcc-macro.jpg',
                          alt: 'Macro photograph of a brown SMD ceramic capacitor soldered to a green PCB at position C125, showing its two silver end terminations',
                          fileName: 'Big SMD capacitor 2.jpg',
                          credit: 'Phiarc',
                          license: 'CC BY-SA 4.0',
                          licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
                          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Big_SMD_capacitor_2.jpg'
                        }
                      },
                      {
                        id: 'syl-f23-v-mlcc-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'Capacitance vs DC bias: the label is true only at 0 V',
                        caption: 'The lesson\'s curve drawn with its own measured points. C0G/NP0 stays flat at 100% at every voltage. X7R falls steeply: the Build It 10 µF 16 V 0805 measures 9.8–10.2 µF at 0 V but only 2.8–3.5 µF under 12 V bias (Measure It) — over 65% gone. X5R/Y5V fall further, which is how a 22 µF 16 V 0603 X5R on a 12 V rail delivers only ≈ 4.5 µF and starves a regulator. The worked panel does the design maths the lesson demands: needing 22 µF at 12 V means C_nominal ≥ 22 µF / 0.35 ≈ 63 µF — three 22 µF parts in parallel — or a bigger case (1206/1210) or a higher voltage rating. All derating figures in this lesson are illustrative for the class of parts (no specific manufacturer part is named); the loss of a real part is read from the DC-bias curve published by its manufacturer.',
                        primary: true,
                        diagramId: 'syl-f23-d-mlcc-bias'
                      },
                      {
                        id: 'syl-f23-v-mlcc-domains',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'Inside the dielectric: free dipoles store charge',
                        caption: 'Why the curve falls — the lesson\'s physical picture. Barium titanate is ferroelectric: at 0 V its dipoles point in random directions and can still rotate to store charge, so the part delivers its labelled capacitance. A strong DC field (12 V across a 1 µm layer is 120,000 V/cm) locks the dipoles into alignment; saturated polarisation means dD/dE collapses and almost nothing is left to respond to a small AC signal. C0G/NP0 has no ferroelectric domains to lock, which is why it stays at 100% — and above the BaTiO3 Curie point (≈ 125 °C) the spontaneous polarisation vanishes entirely.',
                        diagramId: 'syl-f23-p-mlcc-domains'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: 'X7R MLCC', value: '10 µF 16V 0805' },
                        { name: 'C0G MLCC', value: '100 nF 50V 1206' },
                        { name: 'Resistor', value: '10 kΩ' }
                      ],
                      schematicAscii: 'DC Bias Source -> [10k] -> Node A -> [Capacitor under test to GND]; AC test signal injected via 100 nF coupling cap to Node A.',
                      wiringSteps: [
                        '1. Measure capacitance at 0V DC with an LCR meter.',
                        '2. Apply 10V DC bias across the capacitor through a 10 kΩ isolation resistor (the resistor in the components list and the schematic).',
                        '3. Measure the resulting AC impedance to calculate effective capacitance under bias.'
                      ],
                      powerSupply: 'Adjustable DC Bench Supply (0-20V)',
                      safetyNotes: ['Do not apply DC bias directly to the LCR meter terminals without DC blocking capacitors.']
                    },
                    measureIt: {
                      tool: 'LCR Meter',
                      mode: 'Capacitance (Cs-Rs mode at 10 kHz)',
                      testPoints: [
                        { point: '10 µF 16V 0805 X7R at 0V DC', probeConnection: 'LCR Kelvin clips', expectedValue: '9.8 µF to 10.2 µF' },
                        { point: 'Same cap at 12V DC bias', probeConnection: 'LCR with bias fixture', expectedValue: '2.8 µF to 3.5 µF (illustrative for a 10 µF 16 V 0805 X7R — over 65% drop; your part\'s own DC-bias curve governs)' }
                      ],
                      abnormalReadingNotes: 'If no drop occurs, verify whether the capacitor is actually an ultra-stable C0G/NP0 type.'
                    },
                    troubleshootIt: {
                      symptom: 'Switching regulator output ripple is 5x higher than calculated and output oscillates under full load',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Did you use the nominal labeled capacitance rather than the derated capacitance at operating DC output voltage?', yesNext: 'Check manufacturer DC bias curves; double the number of output caps or switch to a larger case size (e.g. 1206 or 1210)', noNext: 'Check inductor saturation current' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'Small ceramic capacitors lose most of their storage capacity when high voltage is connected to them. A capacitor labeled 10 µF might only give you 3 µF in real life unless you check its rating curve.',
                      level2Engineering: 'DC bias degradation is heavily dependent on case size: smaller packages (0402, 0603) have thinner dielectric layers for a given capacitance rating, resulting in much higher electric fields (V/µm) and steeper capacitance drops. Choosing a larger 1206 or 1210 package or a higher voltage rating (e.g. 50V rated for a 12V line) recovers most of the lost capacitance.',
                      level3Physics: 'In ferroelectric perovskite crystals (BaTiO3), the central titanium ion shifts off-center below the Curie temperature (~125°C), creating spontaneous polarization. An external DC field forces all domains into alignment with the field; the differential permittivity ε_r = (1/ε0) * (dD/dE) decreases sharply as polarization reaches saturation.',
                      level4Math: 'For critical filtering, effective capacitance is C_eff(V_dc) = C_0 * (1 / (1 + (V_dc / V_half)^n)). If designing for 22 µF minimum at 12V, engineer C_nominal >= C_eff_min / Derating_Factor = 22 µF / 0.35 ≈ 63 µF nominal (using this lesson\'s illustrative 0.35 remaining-capacitance factor for the class), requiring three parallel 22 µF capacitors.',
                      level5Research: 'Recent advancements in lead-free bismuth ferrite and anti-ferroelectric ceramics (such as AgNbO3) exhibit electric-field-induced phase transitions that actually INCREASE dielectric permittivity under high electric fields, promising future bias-immune high-density energy storage.'
                    },
                    punjabiGuide: {
                      technicalTerm: 'MLCC DC Bias Derating (ਕਪੈਸਿਟਰ ਦੀ ਵੋਲਟੇਜ ਅਧੀਨ ਸਮਰੱਥਾ ਘਟਣਾ)',
                      simpleEnglish: 'Why ceramic capacitors lose up to 80% of their capacitance when operated under DC voltage.',
                      punjabiText: 'ਬਹੁਤ ਸਾਰੇ ਇੰਜੀਨੀਅਰ ਇਹ ਗਲਤੀ ਕਰਦੇ ਹਨ ਕਿ ਜੇਕਰ ਕਪੈਸਿਟਰ ਉੱਤੇ 10 µF ਲਿਖਿਆ ਹੈ, ਤਾਂ ਉਹ ਸੋਚਦੇ ਹਨ ਕਿ ਇਹ ਹਮੇਸ਼ਾ 10 µF ਰਹੇਗਾ। ਪਰ ਸਿਰੇਮਿਕ (MLCC) ਕਪੈਸਿਟਰਾਂ ਵਿੱਚ ਜਿਵੇਂ ਹੀ ਅਸੀਂ DC ਵੋਲਟੇਜ ਲਗਾਉਂਦੇ ਹਾਂ, ਅੰਦਰੂਨੀ ਕ੍ਰਿਸਟਲ ਜਾਮ ਹੋ ਜਾਂਦੇ ਹਨ ਅਤੇ ਉਸਦੀ ਸਮਰੱਥਾ 70% ਤੱਕ ਡਿੱਗ ਕੇ ਸਿਰਫ 3 µF ਰਹਿ ਜਾਂਦੀ ਹੈ। ਇਸ ਲਈ ਹਮੇਸ਼ਾ ਵੱਡੇ ਸਾਈਜ਼ ਦਾ ਜਾਂ ਦੁੱਗਣੀ ਵੋਲਟੇਜ ਰੇਟਿੰਗ ਵਾਲਾ ਕਪੈਸਿਟਰ ਚੁਣਨਾ ਚਾਹੀਦਾ ਹੈ।',
                      practicalExample: '12V ਪਾਵਰ ਸਪਲਾਈ ਵਿੱਚ ਲਗਾਇਆ 10 µF ਕਪੈਸਿਟਰ ਜੋ ਅਸਲ ਵਿੱਚ ਸਿਰਫ 3 µF ਕੰਮ ਕਰ ਰਿਹਾ ਹੁੰਦਾ ਹੈ।',
                      technicalInterpretation: 'C0G/NP0 ਟਾਈਪ ਕਪੈਸਿਟਰ ਵਿੱਚ ਇਹ ਸਮੱਸਿਆ ਨਹੀਂ ਹੁੰਦੀ, ਪਰ ਉਹ ਸਿਰਫ ਛੋਟੀਆਂ ਵੈਲਯੂਆਂ ਵਿੱਚ ਮਿਲਦੇ ਹਨ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-mlcc-1',
                        question: 'You require at least 10 µF of decoupling on a 12V DC power rail. Why is using a single 10 µF, 16V, 0603 X5R ceramic capacitor an engineering mistake?',
                        options: [
                          'The capacitor will instantly explode due to overvoltage.',
                          'Under 12V DC bias (75% of rated voltage), an 0603 X5R capacitor typically loses 60% to 80% of its capacitance, leaving only ~2.5 µF in the circuit.',
                          'X5R capacitors only conduct high-frequency AC signals.',
                          '16V capacitors cannot be soldered with lead-free solder.'
                        ],
                        correctIndex: 1,
                        explanation: 'Class II MLCCs experience extreme DC bias degradation in small packages. At 75% of rated voltage, actual capacitance in illustrative cases like this lesson\'s drops to roughly 20-35% of nominal value, violating design requirements — check the specific part\'s manufacturer DC-bias curve for its real figure.',
                        difficulty: 'MEDIUM'
                      }
                    ],
                    oneLineRevisionNote: 'Always check the manufacturer DC bias curve for Class II MLCCs; never trust the nominal label value under DC operating voltages.'
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  },

  // ==========================================
  // 24 ELECTRONICS RESEARCH & EMERGING TECHNOLOGIES
  // ==========================================
  {
    id: 'folder-24-research-emerging',
    folderNumber: 24,
    folderCode: '24',
    title: 'Electronics Research & Emerging Technologies',
    description: 'Gallium Nitride (GaN), Silicon Carbide (SiC), Carbon Nanotubes, Memristors, Neuromorphic Computing, and Quantum Computing Readout Electronics.',
    level: 'LEVEL 6 — EXPERT / RESEARCH',
    levelNumber: 6,
    iconName: 'Atom',
    estimatedHours: 40,
    prerequisites: ['Folder 13: Semiconductor Physics', 'Folder 21: Advanced Semiconductor Devices'],
    prerequisiteFolderIds: ['folder-13-semiconductor-physics', 'folder-21-advanced-semiconductors'],
    relatedComponents: ['GaN HEMT', 'SiC MOSFET', 'Memristor Array', 'Cryogenic CMOS ASIC'],
    relatedBooks: [
      {
        bookId: 'the-art-of-electronics',
        title: 'The Art of Electronics (3rd Ed.)',
        author: 'Horowitz & Hill',
        relevanceNote: 'Chapter 3: Field-Effect Transistors (Modern Power FET advancements)',
        isVerified: true
      }
    ],
    calculators: [
      { formulaId: 'skin_depth', name: 'Carrier Mobility & Bandgap', equation: 'Eg = hc / λ', description: 'Bandgap energy calculation' }
    ],
    workbenchPresets: [
      { presetId: 'mosfet-switch-inductive', name: 'Wide-Bandgap High dV/dt Switching', category: 'Power', description: 'Fast switching transient simulation' }
    ],
    labs: [
      {
        id: 'lab-24-gan-switching',
        folderId: 'folder-24-research-emerging',
        title: 'Lab 24.1: GaN HEMT vs Silicon MOSFET Nanosecond Switching Comparison',
        objective: 'Measure dV/dt slew rates exceeding 50 V/ns on a half-bridge GaN evaluation board.',
        equipment: ['500 MHz+ High-Bandwidth Oscilloscope with isolated high-voltage probe', 'Isolated DC Power Supply (48V)'],
        components: ['EPC2001C GaN HEMT (100V, 36A continuous I_D — 25 A is only the R_DS(on) test current)', 'LMG1210 Half-Bridge Gate Driver'],
        safetyWarnings: [
          'GaN dV/dt rates exceeding 100 V/ns can destroy standard passive probes through displacement current (i = C_probe * dv/dt).',
          'Use spring-tip ground connections under 5 mm length.'
        ],
        procedureSteps: [
          '1. Connect isolated differential probe directly across the GaN switch node with shortest possible ground spring.',
          '2. Power the gate driver with 5V regulated rail and switch node with 48V bus.',
          '3. Trigger on the rising edge of the switch node during a 1 MHz PWM test sequence.',
          '4. Measure the 10%-to-90% rise time and calculate dV/dt.'
        ],
        expectedObservations: 'GaN achieves rise times under 2.5 ns (dV/dt > 40 V/ns) with zero reverse recovery charge (Qrr = 0), reducing switching losses by over 80% compared to silicon.',
        status: 'AVAILABLE'
      }
    ],
    projects: [
      {
        id: 'proj-24-cryogenic-amplifier',
        folderId: 'folder-24-research-emerging',
        title: 'Cryogenic 4-Kelvin Low-Noise Amplifier for Quantum Readout',
        level: 'RESEARCH',
        description: 'Design and simulate an ultra-low-noise HEMT/GaAs preamplifier operating at 4 Kelvin liquid helium temperatures for superconducting qubit dispersive readout.',
        specifications: [
          'Operating frequency: 4 GHz to 8 GHz',
          'Noise temperature: T_noise < 2 Kelvin (approaching quantum limit)',
          'Power dissipation at 4K stage: < 10 mW',
          'Gain: > 25 dB with < 0.5 dB ripple across band'
        ],
        schematicConcept: 'Two-stage cascode Indium Phosphide (InP) High Electron Mobility Transistor with superconducting niobium coplanar waveguide matching networks.',
        billOfMaterials: ['InP HEMT transistor chips', 'Sapphire substrate', 'Oxygen-free high thermal conductivity copper chassis'],
        status: 'PLANNED',
        estimatedHours: 60
      }
    ],
    modules: [
      {
        id: 'mod-24-1-wb-semiconductors',
        folderId: 'folder-24-research-emerging',
        moduleNumber: 1,
        title: 'Wide-Bandgap (WBG) & Ultra-Wide-Bandgap (UWBG) Physics',
        description: 'Gallium Nitride (GaN), Silicon Carbide (SiC), Diamond, and Gallium Oxide (Ga2O3) semiconductor architectures.',
        chapters: [
          {
            id: 'chap-24-1-1-gan-hemt',
            moduleId: 'mod-24-1-wb-semiconductors',
            folderId: 'folder-24-research-emerging',
            chapterNumber: 1,
            title: 'GaN 2D Electron Gas (2DEG) & HEMT Devices',
            description: 'Spontaneous and piezoelectric polarization creating sheet electron carrier densities without chemical doping.',
            topics: [
              {
                id: 'top-24-1-1-1-2deg-physics',
                chapterId: 'chap-24-1-1-gan-hemt',
                moduleId: 'mod-24-1-wb-semiconductors',
                folderId: 'folder-24-research-emerging',
                topicNumber: 1,
                title: 'Physics of the AlGaN/GaN Heterostructure 2DEG Channel',
                description: 'How lattice mismatch and wurtzite crystal asymmetry generate a high-mobility 2D electron gas without chemical doping.',
                lessons: [
                  {
                    id: 'les-24-1-1-1-2deg-conduction',
                    topicId: 'top-24-1-1-1-2deg-physics',
                    chapterId: 'chap-24-1-1-gan-hemt',
                    moduleId: 'mod-24-1-wb-semiconductors',
                    folderId: 'folder-24-research-emerging',
                    lessonNumber: 1,
                    title: 'The Two-Dimensional Electron Gas (2DEG) in GaN HEMTs',
                    shortDescription: 'Understanding how polarization fields create undoped, ultra-high mobility electron channels in GaN power transistors.',
                    status: 'SOURCE_GROUNDED',
                    estimatedMinutes: 35,
                    prerequisites: ['Folder 13: Semiconductor Bandgaps', 'Quantum well basics'],
                    keyComponents: ['GaN HEMT', 'SiC MOSFET'],
                    whatIsIt: 'In an AlGaN/GaN High Electron Mobility Transistor (HEMT), electrons are confined to a triangular quantum well at the heterojunction interface, forming a high-mobility Two-Dimensional Electron Gas (2DEG).',
                    whyDoWeNeedIt: 'In standard silicon MOSFETs, conduction channels are formed by chemical dopants whose ionized impurity ions scatter traveling electrons, limiting electron mobility to ~600-800 cm²/V·s. In AlGaN/GaN, the 2DEG is formed entirely by spontaneous and piezoelectric polarization without intentional chemical dopants in the channel. Eliminating ionized impurity scattering yields ultra-high room-temperature mobility (~1500 to 2200 cm²/V·s) and sheet resistance under 400 Ω/sq, though polar optical and acoustic phonon scattering maintain finite, non-zero resistance.',
                    physicalIntuition: 'In conventional silicon, electrons must navigate through a dense lattice crowded with fixed charged impurity ions (ionized impurity scattering). In an undoped GaN 2DEG, electrons move along an impurity-free crystal plane, limited primarily by atomic lattice vibrations (phonons) rather than dopant collisions.',
                    realWorldAnalogy: 'A dedicated multi-lane HOV express highway without speed bumps or local traffic intersections: vehicles travel at sustained high speeds with minimal disruption, though aerodynamic drag (analogous to phonon scattering) still establishes a finite terminal velocity.',
                    realWorldApplication: 'Ultra-compact USB-C 100W laptop chargers, electric vehicle on-board chargers, 5G cellular base station power amplifiers, and satellite phased-array radars.',
                    visualDiagram: {
                      type: 'physical',
                      title: 'AlGaN/GaN Heterojunction Band Diagram & 2DEG',
                      description: 'Conduction band drops below the Fermi level at the interface, forming a triangular quantum well.',
                      asciiArt: `
  Conduction Band (Ec)
      \\
  AlGaN\\______
              \\ | <- Interface Quantum Well
               \\|========================  Fermi Level (Ef)
                |\\_  <- 2DEG Sheet of Electrons!
                |  \\_____________________  GaN Buffer
                      `
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f24-v-gan-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'AlGaN/GaN HEMT: the 2DEG lives at the interface',
                        caption: 'The device drawn as a cross-section: source, gate and drain contacts on the AlGaN barrier (Al0.25Ga0.75N), and directly beneath the barrier — at the top of the undoped GaN buffer — the dashed 2DEG channel with sheet density n_s ≈ 1×10¹³ /cm² carrying current from source to drain. Because the channel holds no dopants there is no ionised-impurity scattering: mobility ≈ 1,500–2,200 cm²/V·s against silicon\'s ≈ 600–800, sheet resistance < 400 Ω/sq, and Qrr = 0. The red panel is the Build It discipline: 5.0 V gate drive, never above the 6.0 V absolute maximum, gate loop < 5 mm² (< 1 nH) with a Kelvin source return, and dead-time ≥ 15 ns.',
                        primary: true,
                        diagramId: 'syl-f24-d-gan-hemt'
                      },
                      {
                        id: 'syl-f24-v-gan-band',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'The triangular well: Ec dips below Ef at the interface',
                        caption: 'The band view of the same device — the lesson\'s own visualDiagram, drawn properly. In the AlGaN the conduction band Ec sits above the Fermi level Ef, but the fixed positive polarisation sheet charge (+σ) at the heterointerface pulls Ec below Ef, forming the triangular quantum well where the 2DEG electrons collect. No donor doping creates them: spontaneous plus piezoelectric polarisation (the ≈0.6% lattice-mismatch strain for this Al0.25Ga0.75N/GaN pair — 2.4% is the AlN/GaN endpoint value) does, giving n_s ≈ 1×10¹³ /cm² for Al0.25Ga0.75N. On the bench this is the 1.5 ns switch-node rise with < 5% ringing that Measure It looks for.',
                        diagramId: 'syl-f24-p-gan-band'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: 'GaN Power Transistor', value: 'EPC2001C (100V, 36A continuous I_D — 25 A is only the R_DS(on) test current)' },
                        { name: 'High-speed Gate Driver', value: 'TI LMG1210' },
                        { name: 'Gate Resistor', value: '1.0 Ω 0402' }
                      ],
                      schematicAscii: 'Driver OUT -> [1.0 Ohm] -> GaN Gate; GaN Source -> Kelvin Return -> Driver GND.',
                      wiringSteps: [
                        '1. Keep the gate drive loop area under 5 mm² to minimize parasitic loop inductance (< 1 nH).',
                        '2. Use a dedicated Kelvin source pin for gate driver return; never share with the high-current power return.',
                        '3. Place bypass ceramic caps (0.1 µF 0402 C0G) within 1 mm of driver VDD pin.'
                      ],
                      powerSupply: '5.0V regulated gate rail (strictly clamped < 6.0V absolute max)',
                      safetyNotes: ['GaN gates rupture if Vgs exceeds 6.0V; ensure zero overshoot on gate drive.']
                    },
                    measureIt: {
                      tool: 'Oscilloscope',
                      mode: 'High bandwidth 1 GHz single-shot',
                      testPoints: [
                        { point: 'GaN Switch Node', probeConnection: 'Differential active probe', expectedValue: '1.5 ns rise time with < 5% ringing' }
                      ],
                      abnormalReadingNotes: 'Excessive ringing indicates gate loop inductance exceeds 2 nH or missing gate damping resistor.'
                    },
                    troubleshootIt: {
                      symptom: 'GaN transistor explodes immediately upon first turn-on',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Did gate voltage overshoot exceed the 6.0V absolute maximum rating?', yesNext: 'Add a 5.1V Zener/TVS clamp on the gate and increase gate turn-on resistor', noNext: 'Check for shoot-through in the half bridge' },
                        { stepNumber: 2, checkDescription: 'Was dead-time between high-side and low-side switches set too low (< 10 ns)?', yesNext: 'Adjust MCU dead-time generator to >= 15 ns', noNext: 'Check thermal pad soldering' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'GaN is a futuristic crystal material that lets electricity flow hundreds of times faster than traditional silicon, letting us build cell phone chargers the size of an ice cube.',
                      level2Engineering: 'Because GaN lacks a body diode (conduction in the third quadrant occurs via reverse channel turn-on), it has zero reverse recovery charge (Qrr = 0). This eliminates the massive turn-on switching loss peak typical of silicon superjunction MOSFETs in hard-switched half-bridge bridges.',
                      level3Physics: 'The wurtzite GaN crystal lacks inversion symmetry along the c-axis [0001], giving rise to strong spontaneous polarization (P_sp). In addition, the ≈0.6% lattice mismatch between this lesson\'s Al0.25Ga0.75N barrier and GaN (by Vegard\'s law: a ≈ 0.25 × 3.112 Å + 0.75 × 3.189 Å ≈ 3.170 Å against GaN\'s 3.189 Å; the often-quoted 2.4% is the AlN/GaN endpoint mismatch) introduces mechanical strain that induces a huge piezoelectric polarization (P_pz). The divergence of total polarization ∇·P generates a fixed positive sheet charge (+σ) at the heterointerface, pulling down the conduction band to form the triangular 2DEG well.',
                      level4Math: 'The 2DEG sheet electron concentration is n_s ≈ +σ / q - (ε_AlGaN / (q * d_AlGaN)) * (e*φ_b + E_F - ΔE_c). For Al0.25Ga0.75N, n_s reaches ~1 × 10^13 electrons/cm² with room-temperature electron mobility exceeding 2,000 cm²/(V·s).',
                      level5Research: 'Cutting-edge researchers are developing vertical GaN transistors on bulk native GaN substrates (avalanche-rugged up to 10 kV) and exploring Ultra-Wide-Bandgap Gallium Oxide (β-Ga2O3, Eg = 4.8 eV) with theoretical Baliga Figure of Merit (BFOM) over 3,000 times that of silicon.'
                    },
                    punjabiGuide: {
                      technicalTerm: 'GaN HEMT & 2DEG (ਗੈਲੀਅਮ ਨਾਈਟ੍ਰਾਈਡ ਅਤੇ ਦੋ-ਪਾਸੜ ਇਲੈਕਟ੍ਰੋਨ ਗੈਸ)',
                      simpleEnglish: 'Next-generation crystal transistors that switch power at gigahertz speeds with almost zero heat.',
                      punjabiText: 'ਸਾਧਾਰਨ ਸਿਲੀਕਾਨ ਟਰਾਂਸਿਸਟਰਾਂ ਵਿੱਚ ਇਲੈਕਟ੍ਰੋਨ ਰੁਕਾਵਟਾਂ ਨਾਲ ਟਕਰਾ ਕੇ ਹੌਲੀ ਚਲਦੇ ਹਨ ਅਤੇ ਬਹੁਤ ਗਰਮੀ ਪੈਦਾ ਕਰਦੇ ਹਨ। ਗੈਲੀਅਮ ਨਾਈਟ੍ਰਾਈਡ (GaN) ਵਿੱਚ ਦੋ ਵੱਖ-ਵੱਖ ਕ੍ਰਿਸਟਲ ਪਰਤਾਂ ਦੇ ਮਿਲਣ ਤੇ ਇਲੈਕਟ੍ਰੋਨਾਂ ਦੀ ਇੱਕ ਬਹੁਤ ਹੀ ਪਤਲੀ ਪਰਤ ਬਣਦੀ ਹੈ ਜਿਸਨੂੰ 2DEG ਕਿਹਾ ਜਾਂਦਾ ਹੈ। ਇਸ ਵਿੱਚ ਇਲੈਕਟ੍ਰੋਨ ਬਿਨਾਂ ਕਿਸੇ ਰੁਕਾਵਟ ਦੇ ਬਰਫ਼ ਤੇ ਫਿਸਲਣ ਵਾਂਗ ਬਿਜਲੀ ਦੀ ਰਫ਼ਤਾਰ ਨਾਲ ਦੌੜਦੇ ਹਨ, ਜਿਸ ਨਾਲ ਚਾਰਜਰ ਬਹੁਤ ਛੋਟੇ ਅਤੇ ਠੰਡੇ ਰਹਿੰਦੇ ਹਨ।',
                      practicalExample: 'ਅੱਜ ਕੱਲ੍ਹ ਬਾਜ਼ਾਰ ਵਿੱਚ ਮਿਲਣ ਵਾਲੇ 65W ਅਤੇ 100W ਦੇ ਛੋਟੇ ਮੋਬਾਈਲ ਚਾਰਜਰ ਜੋ ਬਿਲਕੁਲ ਗਰਮ ਨਹੀਂ ਹੁੰਦੇ।',
                      technicalInterpretation: 'ਇਸ ਵਿੱਚ ਰਿਵਰਸ ਰਿਕਵਰੀ ਚਾਰਜ (Qrr) ਸਿਫ਼ਰ (Zero) ਹੁੰਦਾ ਹੈ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-gan-1',
                        question: 'What physical property allows an AlGaN/GaN HEMT to have a high carrier concentration 2DEG without any intentional donor chemical doping?',
                        options: [
                          'Thermal runaway generation of hole-electron pairs.',
                          'Strong spontaneous and strain-induced piezoelectric polarization fields in the wurtzite crystal lattice.',
                          'Direct light absorption from ambient photons.',
                          'Avalanche breakdown injection from the gate contact.'
                        ],
                        correctIndex: 1,
                        explanation: 'The polar wurtzite crystal structure of GaN combined with lattice-mismatch strain from the AlGaN barrier layer generates powerful spontaneous and piezoelectric polarization fields, creating fixed sheet charge that pulls the conduction band below the Fermi level.',
                        difficulty: 'HARD'
                      }
                    ],
                    oneLineRevisionNote: 'GaN 2DEG achieves 2000 cm²/(V·s) mobility without doping due to polarization fields, yielding zero Qrr and sub-nanosecond switching.'
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  },

  // ==========================================
  // 25 CAPSTONE DESIGN PROJECTS
  // ==========================================
  {
    id: 'folder-25-capstone-projects',
    folderNumber: 25,
    folderCode: '25',
    title: 'Capstone Design Projects',
    description: 'End-to-end professional engineering design workflows: specification writing, system architecture, schematic capture, PCB layout, firmware, validation, and design review.',
    level: 'LEVEL 6 — EXPERT / RESEARCH',
    levelNumber: 6,
    iconName: 'Award',
    estimatedHours: 60,
    prerequisites: ['All folders 01 through 23 completed or thoroughly reviewed'],
    prerequisiteFolderIds: ['folder-01-foundations', 'folder-04-analog-electronics', 'folder-05-opamps', 'folder-09-microcontrollers', 'folder-15-pcb-design'],
    relatedComponents: ['ARM Cortex-M4/M7 MCU', 'Precision Instrumentation Amp', 'Isolated DC-DC Converter', '4-Layer Impedance-Controlled PCB'],
    relatedBooks: [
      {
        bookId: 'the-art-of-electronics',
        title: 'The Art of Electronics (3rd Ed.)',
        author: 'Horowitz & Hill',
        relevanceNote: 'Complete volume synthesis: precision design, power, mixed-signal and construction',
        isVerified: true
      },
      {
        bookId: 'learning-art-of-electronics',
        title: 'Learning the Art of Electronics',
        author: 'Thomas C. Hayes',
        relevanceNote: 'Laboratory design exercises, system-level debugging and project integration',
        isVerified: true
      }
    ],
    calculators: [
      { formulaId: 'ohms_law_v', name: 'Power Budgeting', equation: 'P = V * I', description: 'System power consumption analysis' }
    ],
    workbenchPresets: [
      { presetId: 'opamp-instrumentation-amp', name: 'Precision Front-End Analyzer', category: 'Mixed-Signal', description: 'Complete analog sensor acquisition front-end' }
    ],
    labs: [
      {
        id: 'lab-25-system-validation',
        folderId: 'folder-25-capstone-projects',
        title: 'Lab 25.1: Complete End-to-End System Power-On & Bring-Up Procedure',
        objective: 'Execute a disciplined step-by-step hardware bring-up on a newly assembled complex multi-rail PCB without damaging components.',
        equipment: ['Current-limited Dual Bench DC Supply', 'Digital Multimeter', 'Thermal Imaging Camera / Freeze Spray', 'Oscilloscope'],
        components: ['Unpowered assembled PCB prototype', 'Inspection microscope'],
        safetyWarnings: [
          'Never connect an un-tested new PCB directly to an unrestricted high-current battery or wall power.',
          'Always set the bench supply current limit to 50 mA for the initial unpowered check.'
        ],
        procedureSteps: [
          '1. Visual Inspection: Inspect the board under 20x microscope for solder bridges, tombstoned passives, and IC pin 1 orientation.',
          '2. Unpowered Impedance Check: Measure resistance from every power rail (12V, 5V, 3.3V, 1.8V, VCORE) to GND with DMM. Must be > 100 Ω (except for sub-1V VCORE which may be 10-50 Ω).',
          '3. First Power-On: Set bench supply to lowest operational voltage with current limit at 50 mA. Power on while monitoring current meter.',
          '4. Rail Sequencing Check: Use 4-channel oscilloscope to verify power rail turn-on sequencing (e.g. 3.3V before 1.8V before VCORE).',
          '5. Clock & Reset: Probe crystal oscillator pins for oscillation and verify MCU reset pin goes high cleanly.'
        ],
        expectedObservations: 'A disciplined bring-up catches 99% of manufacturing solder faults before costly IC damage occurs.',
        status: 'AVAILABLE'
      }
    ],
    projects: [
      {
        id: 'proj-25-1-digital-scope',
        folderId: 'folder-25-capstone-projects',
        title: 'Capstone 1: 100 MSPS Dual-Channel USB Digital Storage Oscilloscope',
        level: 'CAPSTONE',
        description: 'Design and build a dual-channel 100 MS/s, 20 MHz analog bandwidth USB digital storage oscilloscope featuring AC/DC coupling, variable gain PGA, dual 8-bit flash ADC, and high-speed USB streaming.',
        specifications: [
          'Channels: 2 analog channels with BNC connectors (1 MΩ // 15 pF input)',
          'Vertical Sensitivity: 10 mV/div to 10 V/div with software PGA control',
          'Sample Rate: 100 MSPS real-time simultaneous sampling per channel',
          'Triggering: Hardware edge trigger (rising/falling) with programmable threshold DAC',
          'Connectivity: High-Speed USB 2.0 (480 Mbps) streaming to cross-platform GUI'
        ],
        schematicConcept: 'Input BNC -> High-Z JFET buffer -> Inverting attenuator/gain PGA -> Anti-aliasing active filter -> Dual High-Speed ADC (AD9288) -> FPGA / High-speed MCU FIFO -> USB PHY.',
        billOfMaterials: ['Analog Devices AD9288 100MSPS ADC', 'TI OPA656 JFET Op-Amp', 'Xilinx Artix-7 or STM32H7 MCU', 'FTDI FT232H High-Speed USB FIFO'],
        status: 'AVAILABLE',
        estimatedHours: 120
      },
      {
        id: 'proj-25-2-bms',
        folderId: 'folder-25-capstone-projects',
        title: 'Capstone 2: 14S (48V) 60A Automotive Battery Management System (BMS)',
        level: 'CAPSTONE',
        description: 'Design an automotive-grade 14-cell lithium-ion battery management system featuring active cell balancing, high-side N-channel disconnect FETs, isolated CAN bus, and coulomb counting.',
        specifications: [
          'Cell count: 14 Series LiFePO4 / Li-ion cells (48V nominal, 58.8V max)',
          'Continuous discharge: 60A continuous, 120A peak pulse',
          'Cell voltage measurement precision: ±1.5 mV per cell across temperature',
          'Active balancing current: 150 mA per cell with thermal monitoring',
          'Communication: Isolated CAN 2.0B / CAN-FD with automotive diagnostic protocol'
        ],
        schematicConcept: 'Battery stack -> Analog Front End IC (BQ76952 / LTC6811) -> Microcontroller with isolated SPI -> Isolated CAN Transceiver -> High-side N-FET array with charge pump.',
        billOfMaterials: ['Texas Instruments BQ76952 BMS AFE', 'Infineon OptiMOS 80V 2.5mΩ N-MOSFETs', 'STM32G4 Automotive MCU', 'TI ISO1042 Isolated CAN'],
        status: 'AVAILABLE',
        estimatedHours: 100
      }
    ],
    modules: [
      {
        id: 'mod-25-1-engineering-workflow',
        folderId: 'folder-25-capstone-projects',
        moduleNumber: 1,
        title: 'Full Hardware Engineering Lifecycle & System Architecture',
        description: 'From customer requirements specification to schematics, layout, firmware, and formal design review.',
        chapters: [
          {
            id: 'chap-25-1-1-system-requirements',
            moduleId: 'mod-25-1-engineering-workflow',
            folderId: 'folder-25-capstone-projects',
            chapterNumber: 1,
            title: 'Requirements Engineering, System Architecture & Power Budgeting',
            description: 'Drafting engineering requirements documents, block diagrams, and worst-case thermal budgets.',
            topics: [
              {
                id: 'top-25-1-1-1-power-budgeting',
                chapterId: 'chap-25-1-1-system-requirements',
                moduleId: 'mod-25-1-engineering-workflow',
                folderId: 'folder-25-capstone-projects',
                topicNumber: 1,
                title: 'System Power Budgeting and Thermal Dissipation Modeling',
                description: 'Creating comprehensive multi-rail power tree spreadsheets and junction temperature models.',
                lessons: [
                  {
                    id: 'les-25-1-1-1-power-tree',
                    topicId: 'top-25-1-1-1-power-budgeting',
                    chapterId: 'chap-25-1-1-system-requirements',
                    moduleId: 'mod-25-1-engineering-workflow',
                    folderId: 'folder-25-capstone-projects',
                    lessonNumber: 1,
                    title: 'Designing a Robust Multi-Rail System Power Tree',
                    shortDescription: 'How to structure hierarchical DC-DC and LDO power distribution trees with efficiency, sequencing, and noise isolation.',
                    status: 'SOURCE_GROUNDED',
                    estimatedMinutes: 30,
                    prerequisites: ['Folder 10: Power Electronics', 'Folder 11: SMPS'],
                    keyComponents: ['Synchronous Buck Converter', 'Low-Dropout Regulator (LDO)', 'Power Sequencing Supervisor'],
                    whatIsIt: 'A System Power Tree is the architectural blueprint illustrating how raw input power (e.g. 12V or 24V) is progressively stepped down, filtered, and distributed into multiple distinct voltage rails (e.g. 5V, 3.3V digital, 3.3V analog, 1.8V I/O, 1.0V core) across an entire product.',
                    whyDoWeNeedIt: 'Modern mixed-signal systems require multiple distinct voltages with conflicting requirements: digital processor cores need high-current fast-transient power (e.g. 1.0V, 4A — the core-rail current used throughout this lesson) where conversion efficiency is paramount, while precision analog circuits require low ripple and high power supply rejection ratio (PSRR), traditionally achieved using clean LDOs or well-filtered low-noise buck stages with LC ferrite filters. Building without a power tree leads to thermal overstress, corrupted ADC readings, and voltage brownouts.',
                    physicalIntuition: 'Think of a municipal water distribution system: a huge main aqueduct (12V bus) splits into city pipes (high-efficiency switching regulators), which then branch into drinking fountains with ultra-fine charcoal filters (low-noise LDOs) for sensitive consumers.',
                    realWorldAnalogy: 'The electrical panel in a modern hospital dividing high-power HVAC supplies from isolated, filtered operating room monitors.',
                    realWorldApplication: 'Every smartphone, medical ultrasound machine, automotive telematics box, and drone flight controller.',
                    visualDiagram: {
                      type: 'block',
                      title: 'Hierarchical System Power Tree',
                      description: 'Raw input feeds efficient buck regulators, followed by low-noise LDOs for precision analog rails.',
                      asciiArt: `
  [12V DC In — 3A bench supply (36 W max); full design load draws ≈28.4 W ≈ 2.37 A]
         |
         +--> [Buck 5V @ 3A, η = 90%] ----> USB Ports, Relays (2.8A direct) + LDO feed (0.2A)
         |          |
         |          +--> [LDO 3.3V @ 0.2A, η = 66%] -> Precision 24-bit ADC (branch η = 59.4% from 12V)
         |
         +--> [Buck 3.3V @ 2A, η = 90%] ------------> MCU I/O, Flash Memory, LEDs
         |
         +--> [Buck 1.0V Core @ 4A, η = 90%, direct from 12V] ---> FPGA / Microprocessor Core

  One load table for the whole lesson: 5V rail 15.0W out / 16.7W in; ADC 0.66W out (drawn from
  inside the 5V rail\'s 15.0W, not additional); 3.3V digital 6.6W out / 7.3W in; 1.0V core 4.0W
  out / 4.4W in. Totals: ≈28.4W in, ≈25.3W useful out, η_total ≈ 88.8%, losses ≈3.2W.
                      `
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f25-v-powertree-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'The power tree: one 12 V input, four jobs, no shared noise',
                        caption: 'The lesson\'s tree drawn as an architecture: the 12 V input feeds a 5 V buck (3 A, 90% efficient) for USB ports and relays, whose rail cascades through an ultra-low-noise LDO (3.3 V at 0.2 A) to the precision 24-bit ADC; a 3.3 V buck (2 A design load; the bench part, TPS563200, is its 3 A variant) serves MCU I/O, flash and LEDs; and a 1.0 V core buck (4 A, direct from 12 V) feeds the FPGA/processor core. One load table governs the whole lesson: 5 V rail 15.0 W out / 16.7 W in, ADC 0.66 W out drawn from inside that 15.0 W, 3.3 V digital 6.6 W out / 7.3 W in, 1.0 V core 4.0 W out / 4.4 W in — ≈28.4 W drawn from the 12 V, 3 A (36 W) supply, ≈25.3 W useful out, η_total ≈ 88.8%. A TPS3808 supervisor (TI: a single-rail microprocessor supervisor that monitors one rail, 0.4 V to 5 V thresholds, and holds RESET for a programmable 1.25 ms to 10 s delay — fit one per rail you supervise) watches the sequencing — V_IO (3.3 V) and V_CORE (1.0 V) must ramp within Δt < 10 ms — and the LDO heat rule rides along: P_loss = (Vin − Vout) × I_load. Note the bench cascade in Build It runs 3.3 V digital → TPS7A4700 → 3.0 V analog; the tree and the bench are the same pattern at different rails.',
                        primary: true,
                        diagramId: 'syl-f25-d-power-tree'
                      },
                      {
                        id: 'syl-f25-v-powertree-efficiency',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'Cascade or direct? The efficiency maths decides',
                        caption: 'Go Deeper\'s worked comparison, drawn to scale. Cascading 12 V → 5 V buck (η1 = 90%) → 3.3 V LDO (η2 = Vout/Vin = 66%) multiplies out to η_branch = 59.4% — an LDO\'s efficiency is only its voltage ratio, the drop is burned as heat. A dedicated synchronous buck straight from 12 V to 3.3 V achieves η ≈ 90% (the single buck efficiency used throughout this lesson) and cuts the wasted heat by over 50%. Yet the ADC still gets its LDO, for the reason in Measure It: the buck rail carries 15–30 mV of ripple at 650 kHz, while the LDO analog rail sits below a 0.5 mV noise floor.',
                        diagramId: 'syl-f25-p-power-efficiency'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: 'Main Buck Converter', value: 'TPS563200 (12V to 3.3V, 3A part; 2A design load in the tree)' },
                        { name: 'Ultra-Low Noise LDO', value: 'TPS7A4700 (3.3V to 3.0V analog — light load only, see wiring step 4)' },
                        { name: 'Sequencing Supervisor', value: 'TPS3808 (single-rail supervisor — one per monitored rail)' }
                      ],
                      schematicAscii: '12V In -> [Buck TPS563200] -> 3.3V Digital; 3.3V Digital -> [LDO TPS7A4700] -> 3.0V Clean Analog.',
                      wiringSteps: [
                        '1. Place the 12V to 3.3V buck stage near the power entry connector.',
                        '2. Route 3.3V through an LC ferrite bead filter to the input of the analog LDO.',
                        '3. Keep analog and digital ground planes separated or connected at a single star point under the ADC.',
                        '4. Keep the 3.0V analog load light: the 3.3V to 3.0V drop leaves only 300 mV of headroom, and the TPS7A4700 dropout is 307 mV typ at 1 A (TI SBVS204), so this rail only stays in regulation at light load, well below 1 A — it feeds the low-current analog/ADC load, not a general 1 A rail.'
                      ],
                      powerSupply: '12V DC 3A bench supply (36 W — the full design load draws ≈28.4 W)',
                      safetyNotes: ['Verify thermal dissipation of linear LDOs: P = (Vin - Vout) * Iload.']
                    },
                    measureIt: {
                      tool: 'Oscilloscope',
                      mode: 'AC coupling, 20 MHz bandwidth limit, 5 mV/div',
                      testPoints: [
                        { point: 'Buck 3.3V Rail', probeConnection: 'AC probe on output cap', expectedValue: '15 mV to 30 mV switching ripple at 650 kHz (the TPS563200 fixed switching frequency, TI SLVSCB0D)' },
                        { point: 'LDO 3.0V Analog Rail', probeConnection: 'AC probe on LDO cap', expectedValue: '< 0.5 mV flat noise floor' },
                        { point: 'Total input draw at full design load', probeConnection: 'Bench supply current meter on the 12V input', expectedValue: '≈2.37 A (≈28.4 W in for ≈25.3 W useful out, η_total ≈ 88.8%)' }
                      ],
                      abnormalReadingNotes: 'If LDO output has high ripple, switching noise is bypassing the LDO through parasitic capacitive coupling or ground bounce.'
                    },
                    troubleshootIt: {
                      symptom: 'Analog ADC readings show periodic spikes synchronized with the microcontroller processing loop',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Is the analog ADC VREF or VDD pin sharing a power rail directly with MCU GPIOs or switching bucks?', yesNext: 'Isolate analog power with a dedicated high-PSRR LDO and ferrite bead', noNext: 'Check PCB ground return paths' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'Different chips inside a device need different voltages and amounts of power. A power tree is the map that shows how to turn one battery into all the clean voltages needed without wasting battery life as heat.',
                      level2Engineering: 'Power trees must account for startup sequencing: many FPGAs and complex SoCs specify that V_IO (3.3V) must ramp up after or before V_CORE (1.0V) within a strictly bounded window (e.g. Δt < 10 ms). A violation typically causes excess inrush current, failed configuration, or unpredictable start-up; latch-up or permanent silicon damage is possible on some devices but is device-specific, not a general consequence of a sequencing violation.',
                      level3Physics: 'Linear regulators drop voltage through continuous conduction across a pass transistor operating in the active region (P_loss = (Vin - Vout) * I), converting excess electrical potential energy directly into phonon vibrations (heat). Buck converters store energy intermittently in magnetic fields (inductor core) and electric fields (dielectric), theoretically dissipating zero energy aside from parasitic copper and switching losses.',
                      level4Math: 'Total system power efficiency is strictly the ratio of total useful output power to total input power across system boundaries: η_total = (∑ P_out,i) / P_in = (P_core + P_io + P_analog + ...) / P_in. For a cascading serial branch (e.g. 12V -> 5V buck at η1 = 90% -> 3.3V LDO at η2 = V_out/V_in = 66%), branch efficiency is the product: η_branch = η1 * η2 = 0.90 * (3.3 / 5.0) = 59.4%. In contrast, feeding a dedicated synchronous buck directly from 12V to 3.3V achieves η ≈ 90%, cutting wasted heat by over 50%. Applied to this lesson\'s one load table, the same arithmetic gives the whole tree: inputs 15.0/0.90 + 6.6/0.90 + 4.0/0.90 ≈ 16.7 + 7.3 + 4.4 ≈ 28.4 W (≈2.37 A from the 12 V rail); useful outputs 14.0 W direct at 5 V + 0.66 W at the ADC + 6.6 W digital + 4.0 W core ≈ 25.3 W; η_total ≈ 25.3/28.4 ≈ 88.8%, with ≈3.2 W lost as heat (bucks ≈2.84 W + LDO (5 − 3.3) V × 0.2 A ≈ 0.34 W). The ADC\'s 0.66 W is drawn from inside the 5 V rail\'s 15.0 W — it is not an additional load on the supply.',
                      level5Research: 'Modern high-performance server architectures are transitioning from 12V distribution to 48V bus architectures using Gallium Nitride switched-capacitor hybrid multi-phase converters, reducing I²R distribution copper losses by a factor of 16 (P_loss = (P / 48)² * R = (1/16) * P_12V_loss).'
                    },
                    punjabiGuide: {
                      technicalTerm: 'System Power Tree (ਸਿਸਟਮ ਪਾਵਰ ਟ੍ਰੀ ਅਤੇ ਵੋਲਟੇਜ ਵੰਡ)',
                      simpleEnglish: 'The architectural plan to split and convert main power into all necessary voltages safely.',
                      punjabiText: 'ਇੱਕ ਵੱਡੇ ਸਰਕਟ ਬੋਰਡ ਵਿੱਚ ਵੱਖ-ਵੱਖ ਚਿਪਸ ਨੂੰ ਵੱਖ-ਵੱਖ ਵੋਲਟੇਜ ਚਾਹੀਦੀ ਹੁੰਦੀ ਹੈ (ਜਿਵੇਂ ਪ੍ਰੋਸੈਸਰ ਨੂੰ 1.0V, ਮੈਮੋਰੀ ਨੂੰ 1.8V, ਸੈਂਸਰਾਂ ਨੂੰ 3.3V ਅਤੇ ਮੋਟਰਾਂ ਨੂੰ 12V)। ਪਾਵਰ ਟ੍ਰੀ (Power Tree) ਉਹ ਨਕਸ਼ਾ ਹੈ ਜੋ ਇਹ ਦੱਸਦਾ ਹੈ ਕਿ ਮੇਨ ਬੈਟਰੀ ਤੋਂ ਇਹ ਸਾਰੀਆਂ ਵੋਲਟੇਜਾਂ ਕਿਵੇਂ ਬਣਾਈਆਂ ਜਾਣ ਤਾਂ ਜੋ ਨਾ ਤਾਂ ਕੋਈ ਚਿੱਪ ਸੜੇ ਅਤੇ ਨਾ ਹੀ ਬੈਟਰੀ ਗਰਮੀ ਬਣ ਕੇ ਫਜ਼ੂਲ ਖਰਚ ਹੋਵੇ।',
                      practicalExample: 'ਸਾਡੇ ਮੋਬਾਈਲ ਫੋਨ ਅੰਦਰਲੀ ਪਾਵਰ ਮੈਨੇਜਮੈਂਟ ਆਈਸੀ (PMIC) ਜੋ ਇਕੱਲੀ ਬੈਟਰੀ ਤੋਂ 10 ਤੋਂ ਵੱਧ ਵੱਖ-ਵੱਖ ਵੋਲਟੇਜਾਂ ਬਣਾਉਂਦੀ ਹੈ।',
                      technicalInterpretation: 'ਐਨਾਲਾਗ ਸੈਂਸਰਾਂ ਲਈ ਹਮੇਸ਼ਾ LDO ਲਗਾਇਆ ਜਾਂਦਾ ਹੈ ਤਾਂ ਜੋ ਸ਼ੋਰ (Noise) ਬਿਲਕੁਲ ਨਾ ਹੋਵੇ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-capstone-1',
                        question: 'Why is powering a sensitive 24-bit Sigma-Delta ADC reference pin directly from a 3.3V switching buck converter considered poor engineering practice?',
                        options: [
                          'The buck converter cannot output enough current for the ADC.',
                          'The high-frequency switching ripple (typically 15 mV to 30 mV on this bench buck — the Measure It range for the same rail) directly modulates the reference voltage, severely corrupting ADC measurement accuracy and dynamic range.',
                          'Buck converters only work with digital microcontrollers.',
                          'The ADC will draw negative current from the converter.'
                        ],
                        correctIndex: 1,
                        explanation: 'A 24-bit ADC has an LSB of under 1 microvolt. Millivolt-level switching ripple on the reference pin directly couples into the conversion result, destroying effective number of bits (ENOB). Precision ADCs require ultra-low-noise LDOs (< 5 µV RMS).',
                        difficulty: 'MEDIUM'
                      }
                    ],
                    oneLineRevisionNote: 'Design power trees with switching bucks for high-current digital rails and cascade high-PSRR LDOs for noise-sensitive analog domains.'
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  },

  // ==========================================
  // 26 LABORATORY MANUALS & WORKBENCHES
  // ==========================================
  {
    id: 'folder-26-lab-workbenches',
    folderNumber: 26,
    folderCode: '26',
    title: 'Laboratory Manuals & Workbenches',
    description: 'Comprehensive bench equipment mastery (Oscilloscopes, DMMs, Function Generators, Spectrum Analyzers), safety protocols, SMD rework techniques, and structured experiment protocols.',
    level: 'LEVEL 6 — EXPERT / RESEARCH',
    levelNumber: 6,
    iconName: 'Microscope',
    estimatedHours: 48,
    prerequisites: ['Folder 01: Electronics Foundations', 'Folder 03: Circuit Analysis'],
    prerequisiteFolderIds: ['folder-01-foundations', 'folder-03-circuit-analysis'],
    relatedComponents: ['Breadboard', 'BNC-to-Alligator Cable', '10x Oscilloscope Passive Probe', 'SMD Hot Air Station', 'Soldering Iron'],
    relatedBooks: [
      {
        bookId: 'learning-art-of-electronics',
        title: 'Learning the Art of Electronics',
        author: 'Thomas C. Hayes',
        relevanceNote: 'Laboratory exercises, oscilloscope probing mastery, safety, and breadboard hygiene',
        isVerified: true
      },
      {
        bookId: 'practical-electronics-inventors',
        title: 'Practical Electronics for Inventors (4th Ed.)',
        author: 'Scherz & Monk',
        relevanceNote: 'Chapter 7: Hands-on Electronics (Test Equipment, Breadboards, Tools & Soldering)',
        isVerified: true
      }
    ],
    calculators: [
      { formulaId: 'probe_attenuation', name: 'Oscilloscope 10x Probe Loading', equation: 'C_total = C_probe + C_in', description: 'Calculates capacitive circuit loading from scope probes' }
    ],
    workbenchPresets: [
      { presetId: 'oscilloscope-ac-meas', name: 'Virtual Oscilloscope & Signal Generator', category: 'Laboratory', description: 'Interactive AC signal measurement and triggering workshop' }
    ],
    labs: [
      {
        id: 'lab-26-probe-compensation',
        folderId: 'folder-26-lab-workbenches',
        title: 'Lab 26.1: Oscilloscope 10x Passive Probe Frequency Compensation Calibration',
        objective: 'Calibrate an adjustable 10x passive oscilloscope probe using the built-in 1 kHz square wave calibrator lug to achieve flat frequency response.',
        equipment: ['Oscilloscope (any digital scope)', '10x Passive Probe with trimmer tool'],
        components: ['Oscilloscope built-in CAL lug (1 kHz 3V square wave)'],
        safetyWarnings: ['Do not use metal screwdrivers to adjust probe trimmers; use the non-conductive plastic trimmer tool included in probe kit.'],
        procedureSteps: [
          '1. Connect the probe BNC connector to Channel 1 of the oscilloscope.',
          '2. Set the probe slide switch to 10x attenuation mode (NEVER use 1x for high-frequency measurements).',
          '3. Connect the probe tip to the 1 kHz CAL terminal lug and the alligator clip to scope chassis ground.',
          '4. Press AutoSet or set vertical scale to 500 mV/div and timebase to 200 µs/div.',
          '5. Observe the corners of the square wave: if rounded (under-compensated) or overshooting with sharp spikes (over-compensated), use the plastic trimmer tool to turn the capacitor screw until corners are perfectly square and flat.'
        ],
        expectedObservations: 'Proper compensation matches probe capacitance to oscilloscope input capacitance, ensuring flat frequency response across full 100+ MHz bandwidth.',
        status: 'AVAILABLE'
      }
    ],
    projects: [
      {
        id: 'proj-26-lab-workbench',
        folderId: 'folder-26-lab-workbenches',
        title: 'Building a Low-Cost High-Performance Engineering Home Workbench',
        level: 'PRACTICAL',
        description: 'Complete guide to outfitting an electronics prototyping bench for under $500 with essential test equipment, ESD matting, isolated power, and safety cutoffs.',
        specifications: [
          'Dual-tracking current-limited DC power supply (0-30V, 0-3A)',
          '100 MHz 2-channel digital storage oscilloscope with 10x probes',
          'Temperature-controlled soldering station (T12 or cartridge based)',
          'Dissipative ESD mat with 1 MΩ grounding strap'
        ],
        schematicConcept: 'Safety AC isolation transformer -> GFCI breaker -> Master emergency kill switch -> Equipment bench power bar.',
        billOfMaterials: ['GFCI breaker outlet', 'ESD dissipative rubber mat', 'Grounding plug with 1MΩ resistor', 'Emergency stop latching button'],
        status: 'AVAILABLE',
        estimatedHours: 16
      }
    ],
    modules: [
      {
        id: 'mod-26-1-bench-mastery',
        folderId: 'folder-26-lab-workbenches',
        moduleNumber: 1,
        title: 'Test Equipment Mastery, Probing & Measurement Discipline',
        description: 'Understanding instrument limitations, input impedance, 1x vs 10x probe loading, and ground loop traps.',
        chapters: [
          {
            id: 'chap-26-1-1-scope-probing',
            moduleId: 'mod-26-1-bench-mastery',
            folderId: 'folder-26-lab-workbenches',
            chapterNumber: 1,
            title: 'Oscilloscope Probing Techniques & Ground Lead Inductance',
            description: 'Why the 6-inch alligator ground clip turns your oscilloscope into a radio receiver.',
            topics: [
              {
                id: 'top-26-1-1-1-ground-clip-trap',
                chapterId: 'chap-26-1-1-scope-probing',
                moduleId: 'mod-26-1-bench-mastery',
                folderId: 'folder-26-lab-workbenches',
                topicNumber: 1,
                title: 'The Alligator Ground Lead Inductance Trap',
                description: 'How a standard 15 cm probe ground lead creates false ringing and waveform distortion on fast signals.',
                lessons: [
                  {
                    id: 'les-26-1-1-1-probe-grounding',
                    topicId: 'top-26-1-1-1-ground-clip-trap',
                    chapterId: 'chap-26-1-1-scope-probing',
                    moduleId: 'mod-26-1-bench-mastery',
                    folderId: 'folder-26-lab-workbenches',
                    lessonNumber: 1,
                    title: 'Why Your Oscilloscope Probe Ground Lead Lies to You',
                    shortDescription: 'Understanding probe loop inductance (L_ground), resonant ringing, and why short spring tips are mandatory for high-speed signals.',
                    status: 'SOURCE_GROUNDED',
                    estimatedMinutes: 25,
                    prerequisites: ['LC resonance fundamentals', 'Oscilloscope basics'],
                    keyComponents: ['10x Passive Probe', 'Short Ground Spring', 'Standard 15cm Alligator Clip'],
                    whatIsIt: 'When using a standard passive oscilloscope probe (e.g. 10:1 passive probe with ~15 pF input capacitance), using the 15 cm flexible black ground lead with alligator clip introduces substantial parasitic loop inductance (modeled as an illustrative ~150 nH at ~1 nH/mm). This inductance forms an underdamped series LC resonant circuit with probe and circuit capacitances, producing artificial ringing, spurious overshoot, and edge distortion on screen that do not exist on the board.',
                    whyDoWeNeedIt: 'Measuring fast digital edges or switching converter nodes with an alligator ground clip introduces measurement artifacts: what appears as a destructive 40% overshoot or 100 MHz ringing is often entirely induced in the probe ground loop. Sizing ground return geometry correctly (Bogatin, "Signal and Power Integrity") prevents chasing phantom hardware faults.',
                    physicalIntuition: 'The ground wire and probe barrel form a loop antenna that couples changing magnetic flux (Faraday’s law V = -dΦ/dt). Concurrently, high-frequency signal return currents passing through the ground lead experience inductive reactance (Z_L = 2πfL), creating an artificial voltage drop that corrupts the probe reference potential.',
                    realWorldAnalogy: 'Measuring acoustic audio through a long hollow metal pipe: resonance inside the pipe colors the recorded sound with reverberant ringing that is absent from the original acoustic source.',
                    realWorldApplication: 'Debugging SPI/I2C buses, high-speed microcontroller clocks, switching regulator switch nodes, and USB data lines.',
                    visualDiagram: {
                      type: 'waveform',
                      title: 'Alligator Clip vs Short Ground Spring Waveform',
                      description: 'The long ground clip causes severe resonant ringing; the short spring reveals the true clean edge.',
                      asciiArt: `
  Waveform with 15cm Alligator Clip:
      _/\_  /\_
     /    \\/   \\----------------- (False Ringing!)
    /
  --+

  Waveform with Short Ground Spring:
      +-------------------------- (True Clean Signal)
     /
    /
  --+
                      `
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f26-v-probe-photo',
                        kind: 'PHOTO',
                        placement: 'INTRO',
                        title: 'The accused, in person: a 10× probe and its ground lead',
                        caption: 'A real 10× oscilloscope probe (note the ×10 marking on the barrel and the BNC connector) with the black alligator ground lead looped beside it — that loose loop of wire is the villain of this lesson. The black sleeve below is the removable probe tip hat: take it off, fit the short ground spring to the exposed barrel, and the return path shrinks from 15 cm to under 5 mm. Everything on the scope screen changes with that one swap.',
                        photo: {
                          src: '/photos/syl-f26-probe-10x.jpg',
                          alt: 'A 10x oscilloscope probe with BNC connector and its black alligator ground lead looped beside it, with the removable probe tip hat lying below',
                          fileName: 'Oszilloskop Tastkopf 10x IMGP3769 smial wp.jpg',
                          credit: 'Smial',
                          license: 'Free Art License',
                          licenseUrl: 'http://artlibre.org/licence/lal/en',
                          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Oszilloskop_Tastkopf_10x_IMGP3769_smial_wp.jpg'
                        }
                      },
                      {
                        id: 'syl-f26-v-probe-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'Two ground returns, two different waveforms',
                        caption: 'The Build It experiment drawn side by side. With the standard 15 cm alligator lead, tip and ground wire form a large loop — an illustrative ≈ 150 nH at ~1 nH/mm — that acts as an antenna and rings with the probe capacitance: the screen shows > 20–30% overshoot and false ringing on a pin that is actually clean. Swap to the ground spring, touching a ground pad < 5 mm away, and the same pin measures < 5% overshoot with a monotonic edge. The resonance is the lesson\'s own model: f_res = 1/(2π√(L·C)) ≈ 106 MHz for L ≈ 150 nH and C_in ≈ 15 pF — the ~100 MHz ringing of the practice case.',
                        primary: true,
                        diagramId: 'syl-f26-d-probe-grounding'
                      },
                      {
                        id: 'syl-f26-v-probe-resonance',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'The resonance, calculated: 150 nH meets 15 pF',
                        caption: 'The ringing decoded: one ring period is ≈ 9.4 ns, the reciprocal of the ≈ 106 MHz resonance the ground lead forms with the probe\'s ≈ 15 pF input capacitance — which is why a 24 MHz clock in the practice question shows ~100 MHz ringing with 40% overshoot, and why shrinking the loop area by a factor of > 20 cuts induced pickup by over 26 dB (Faraday: EMF = −dΦ/dt). The panel also carries the honest limit of any measurement: t_meas = √(t_sig² + t_scope² + t_probe²), and a 100 MHz scope alone contributes 3.5 ns. The trace is drawn from the lesson\'s lumped model, not a bench capture.',
                        diagramId: 'syl-f26-p-probe-resonance'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: 'Square Wave Signal', value: '1 MHz CMOS Oscillator or Microcontroller pin' },
                        { name: '10x Oscilloscope Probe', value: '100 MHz passive probe' },
                        { name: 'Ground accessories', value: 'Alligator lead AND short ground spring' }
                      ],
                      schematicAscii: 'MCU Pin -> Probe Tip; Ground lead -> MCU GND.',
                      wiringSteps: [
                        '1. Connect the probe using the standard 15 cm alligator clip to ground. Observe the rising edge on 20 ns/div.',
                        '2. Remove the plastic probe hat and alligator lead. Attach the tiny gold ground spring directly to the probe barrel.',
                        '3. Touch the probe tip to the signal and the spring directly to the nearest SMD ground pad (< 5 mm away).'
                      ],
                      powerSupply: '3.3V logic rail',
                      safetyNotes: ['Ensure the probe tip does not slip and short adjacent IC pins.']
                    },
                    measureIt: {
                      tool: 'Oscilloscope',
                      mode: '20 ns/div, 1V/div, single-shot trigger',
                      testPoints: [
                        { point: 'MCU Clock Pin with 15cm lead (e.g. Rigol PVP2150 / Tektronix TPP0200)', probeConnection: 'Alligator lead to ground rail', expectedValue: 'Apparent ringing and overshoot (typically >20-30% depending on source impedance)' },
                        { point: 'Same Pin with short coaxial ground spring', probeConnection: 'Ground spring to adjacent ground plane pad (<5mm)', expectedValue: '< 5% overshoot with monotonic rising edge' }
                      ],
                      abnormalReadingNotes: 'The dramatic difference demonstrates that the high-frequency ringing was a probing artifact, not a PCB circuit defect.'
                    },
                    troubleshootIt: {
                      symptom: 'Oscilloscope trace shows huge noise spikes whenever an adjacent motor or relay turns on, even when probing a flat DC battery',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Is the probe ground clip forming a large open loop in the air?', yesNext: 'Clip the probe tip directly to the probe ground alligator (forming a loop) without touching the circuit: if you still see the noise spikes, the loop is acting as an antenna picking up radiated EM fields! Use a coaxial shielded connection or short ground spring.', noNext: 'Check for shared power rail ground bounce' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'The long black alligator wire on your oscilloscope probe acts like an antenna that picks up fake radio noise and makes clean signals look like jagged messes on your screen. Always use the short metal spring tip for fast signals.',
                      level2Engineering: 'Illustrative lumped model: An assumed 15 cm ground lead introduces an estimated inductance of ~1 nH/mm (L ≈ 150 nH). Combined with typical probe input capacitance C_in ≈ 15 pF, the undamped series resonant frequency evaluates to f_res = 1 / (2 * π * sqrt(L * C)) ≈ 106 MHz. Any fast edge with frequency components near this resonance excites ringing, whose exact damping ratio ζ = (R_source + R_damping) / (2 * sqrt(L / C)) depends on circuit source impedance and probe damping resistance.',
                      level3Physics: 'Faraday’s Law of Induction states that electromotive force induced around any closed loop equals the negative time rate of change of magnetic flux through the loop: EMF = -d/dt ∬ B·dA. Minimizing loop area A by swapping a 15 cm lead for a 5 mm spring tip reduces loop area by a factor of >20, attenuating induced noise by over 26 dB.',
                      level4Math: 'The maximum rise time that can be faithfully measured by an oscilloscope/probe combination without distortion is t_meas = sqrt(t_signal² + t_scope² + t_probe²). For a 100 MHz scope (t_scope = 0.35 / 100 MHz = 3.5 ns), signals with rise times faster than 3.5 ns will always be bandwidth limited by the scope hardware (the limit is the scope bandwidth, 0.35 / BW — not slew rate).',
                      level5Research: 'For multi-gigahertz measurements (DDR5, PCIe Gen 5), passive probes are completely obsolete; research labs use active differential probes with internal GaAs buffer FETs right in the probe tip (input capacitance < 0.2 pF, bandwidth > 25 GHz) soldered directly with damping micro-resistors.'
                    },
                    punjabiGuide: {
                      technicalTerm: 'Oscilloscope Probing & Ground Lead (ਔਸੀਲੋਸਕੋਪ ਪ੍ਰੋਬ ਅਤੇ ਗਰਾਊਂਡ ਲੀਡ ਦੀ ਗਲਤੀ)',
                      simpleEnglish: 'Why long ground wires create fake noise and ringing on your oscilloscope screen.',
                      punjabiText: 'ਜਦੋਂ ਅਸੀਂ ਔਸੀਲੋਸਕੋਪ ਨਾਲ ਕੋਈ ਤੇਜ਼ ਸਿਗਨਲ ਚੈੱਕ ਕਰਦੇ ਹਾਂ, ਤਾਂ ਪ੍ਰੋਬ ਨਾਲ ਲੱਗੀ ਕਾਲੀ ਲੰਮੀ ਤਾਰ (Alligator Clip) ਇੱਕ ਐਂਟੀਨਾ ਵਾਂਗ ਕੰਮ ਕਰਦੀ ਹੈ ਅਤੇ ਅਸਮਾਨ ਵਿੱਚੋਂ ਸ਼ੋਰ ਫੜ ਕੇ ਸਕਰੀਨ ਉੱਤੇ ਝੂਠੀਆਂ ਤਰੰਗਾਂ (Fake Ringing) ਦਿਖਾਉਂਦੀ ਹੈ। ਇੰਜੀਨੀਅਰ ਸੋਚਦਾ ਹੈ ਕਿ ਸਰਕਟ ਖਰਾਬ ਹੈ, ਜਦਕਿ ਅਸਲ ਵਿੱਚ ਸਰਕਟ ਠੀਕ ਹੁੰਦਾ ਹੈ। ਇਸ ਲਈ ਹਮੇਸ਼ਾ ਛੋਟੀ ਸੋਨੇ ਰੰਗੀ ਸਪ੍ਰਿੰਗ (Ground Spring) ਦੀ ਵਰਤੋਂ ਕਰਨੀ ਚਾਹੀਦੀ ਹੈ।',
                      practicalExample: 'ਕੰਪਿਊਟਰ ਜਾਂ ਮਾਈਕ੍ਰੋਕੰਟਰੋਲਰ ਦੀ ਕਲਾਕ (Clock) ਨਾਪਦੇ ਸਮੇਂ ਆਉਣ ਵਾਲੀ ਗਲਤ ਰੀਡਿੰਗ।',
                      technicalInterpretation: 'ਲੰਮੀ ਤਾਰ ਦੀ ਇੰਡਕਟੈਂਸ (L) ਕਪੈਸਿਟੈਂਸ (C) ਨਾਲ ਮਿਲ ਕੇ ਰੈਜ਼ੋਨੈਂਸ (Resonance) ਪੈਦਾ ਕਰ ਦਿੰਦੀ ਹੈ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-lab-1',
                        question: 'When measuring a 24 MHz square wave clock signal from a microcontroller, the oscilloscope display shows severe 100 MHz ringing and 40% overshoot. What is the first troubleshooting step an experienced engineer takes?',
                        options: [
                          'Add a 100 nF capacitor to the clock pin to filter out the noise.',
                          'Replace the microcontroller immediately as the internal clock driver has failed.',
                          'Remove the 15 cm alligator ground lead and re-measure using the short coaxial ground spring directly at the pin.',
                          'Increase the oscilloscope sample memory depth.'
                        ],
                        correctIndex: 2,
                        explanation: 'A 15 cm probe ground lead introduces ~150 nH of inductance, forming an LC resonant tank with probe capacitance that rings near 100 MHz. Swapping to a short ground spring eliminates the measurement artifact.',
                        difficulty: 'EASY'
                      }
                    ],
                    oneLineRevisionNote: 'Never use the 15 cm alligator ground lead for signals with rise times under 10 ns; always use the short ground spring.'
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  }
];
