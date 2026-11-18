// src/lib/syllabus/data/folders11to16.ts
import { SyllabusFolder } from '../types';

export const FOLDERS_11_TO_16: SyllabusFolder[] = [
  // ==========================================
  // 11 SMPS & POWER SUPPLY ENGINEERING
  // ==========================================
  {
    id: 'folder-11-smps-engineering',
    folderNumber: 11,
    folderCode: '11',
    title: 'SMPS & Power Supply Engineering',
    description: 'Isolated topologies (Flyback, Forward, Push-Pull, LLC Resonant), high-frequency transformer design, magnetic core selection (ferrite, powdered iron), feedback compensation (Type II/Type III), TL431 + Optocoupler isolated regulation, and EMI input filtering.',
    level: 'LEVEL 3 — INTERMEDIATE',
    levelNumber: 3,
    iconName: 'Layers',
    estimatedHours: 45,
    prerequisites: ['01 Electronics Foundations', '02 Basic Components', '04 Analog Electronics', '10 Power Electronics'],
    prerequisiteFolderIds: ['folder-01-foundations', 'folder-02-basic-components', 'folder-04-analog-electronics', 'folder-10-power-electronics'],
    relatedComponents: ['UC3842 / UC3843 Current-Mode PWM IC', 'TL431 Adjustable Shunt Regulator', 'PC817 Optocoupler', 'EE25 / EFD20 Ferrite Core', 'High-Voltage MOSFET (600V)'],
    relatedBooks: [
      {
        bookId: 'practical-electronics-inventors',
        title: 'Practical Electronics for Inventors (4th Ed.)',
        author: 'Paul Scherz & Simon Monk',
        relevanceNote: 'Chapter 11: Power Supplies (Switch-Mode, Inverters, Isolation & Transformer Construction)',
        isVerified: true
      },
      {
        bookId: 'the-art-of-electronics',
        title: 'The Art of Electronics (3rd Ed.)',
        author: 'Paul Horowitz & Winfield Hill',
        relevanceNote: 'Chapter 9: Voltage Regulators and Power Design (Isolated Flyback & Resonant Converters)',
        isVerified: true
      }
    ],
    calculators: [
      { formulaId: 'thermal_resistance', name: 'Thermal Resistance & Heatsink Sizing', equation: 'Tj = Ta + Pd * RthJA', description: 'Calculate semiconductor operating junction temperature' }
    ],
    workbenchPresets: [
      { presetId: 'thevenin-norton-equiv', name: 'Power Supply Source Impedance', category: 'DC Analysis', description: 'Model output ripple, load regulation, and line regulation dynamics' }
    ],
    labs: [
      {
        id: 'lab-11-flyback-loop',
        folderId: 'folder-11-smps-engineering',
        title: 'Lab 11.1: Isolated Feedback Loop Tuning with TL431 and Optocoupler',
        objective: 'Construct an isolated precision voltage feedback circuit using a TL431 shunt regulator and PC817 optocoupler, verify 2.50V reference accuracy, and measure loop response.',
        equipment: ['Bench DC Supply', 'DMM', 'Breadboard', 'Oscilloscope'],
        components: ['TL431 Shunt Regulator (TO-92)', 'PC817 Optocoupler', 'Precision 1% resistors (10kΩ, 10kΩ, 1kΩ)', '100nF feedback capacitor'],
        safetyWarnings: ['Ensure test voltage stays below 20V DC when working on breadboards; never connect this circuit to AC mains — mains-powered work is simulation-only in this course (an isolation transformer does not make mains work safe for learners).'],
        procedureSteps: [
          '1. Connect TL431 Cathode to Optocoupler LED cathode through a 1 kΩ bias resistor.',
          '2. Set up a voltage divider (Rtop = 10kΩ, Rbottom = 10kΩ) connected to the TL431 Ref pin for a 5.0V regulated target.',
          '3. Vary input supply from 4.8V to 5.2V and observe phototransistor conduction on the primary side.',
          '4. Verify that phototransistor pulls down smoothly as output reaches 5.00V.'
        ],
        expectedObservations: 'The TL431 turns on sharply as Ref reaches 2.495V, driving current through the optocoupler LED and signaling the primary PWM controller to reduce duty cycle.',
        status: 'AVAILABLE'
      }
    ],
    projects: [
      {
        id: 'proj-11-isolated-flyback-supply',
        folderId: 'folder-11-smps-engineering',
        title: 'Project 11: 15W Universal Offline Isolated Flyback Power Supply — Simulation Study (Simulation-Only)',
        level: 'Simulation-Only',
        description: 'SIMULATION-ONLY in this course — a simulation study only; do not build this mains project. Study a high-efficiency isolated flyback converter converting 85V-265V AC to 12V 1.25A DC with RCD primary clamp and customized gapped EE20 transformer in a circuit simulator. The 320V primary-side version is SIMULATION-ONLY in this course; it is not a supervised-bench option for app learners — learners build only the isolated low-voltage (<24V) demonstrator or use circuit simulators. Mains-to-low-voltage separation is set by IEC 62368-1 / IEC 60664-1 (≈3 mm or more clearance and ≈6–8 mm creepage for reinforced insulation at 230 V mains); no learner-built PCB is clearance-compliant by assertion.',
        specifications: ['Simulation input: 85V - 265V AC 50/60Hz', 'Simulated output: 12.0V DC ± 2% at 1.25A', 'Isolation rating (design target in simulation): 3000V AC dielectric withstand', 'Efficiency (design target in simulation): > 82%'],
        schematicConcept: 'AC bridge rectifier -> Bulk cap -> UC3842 controller -> 650V MOSFET -> Gapped Flyback transformer -> Secondary Schottky -> TL431/Opto feedback. (Simulation schematic only — not a bench build.)',
        billOfMaterials: ['Simulation only — no bill of materials: do not purchase or build mains hardware for this project.'],
        status: 'SIMULATION_ONLY',
        estimatedHours: 12
      }
    ],
    modules: [
      {
        id: 'mod-11-01-flyback-principles',
        folderId: 'folder-11-smps-engineering',
        moduleNumber: 1,
        title: 'Isolated Flyback Topology & Gapped Transformer Design',
        description: 'Why a flyback transformer is actually a coupled inductor, how energy is stored in the air gap, and RCD snubber clamping.',
        chapters: [
          {
            id: 'ch-11-01-01-flyback-operation',
            moduleId: 'mod-11-01-flyback-principles',
            folderId: 'folder-11-smps-engineering',
            chapterNumber: 1,
            title: 'Flyback Operation & Snubbers',
            description: 'Primary charging, energy transfer, leakage inductance voltage spikes, and RCD snubber design.',
            topics: [
              {
                id: 'top-11-01-01-01-coupled-inductor',
                chapterId: 'ch-11-01-01-flyback-operation',
                moduleId: 'mod-11-01-flyback-principles',
                folderId: 'folder-11-smps-engineering',
                topicNumber: 1,
                title: 'The Flyback Coupled Inductor',
                description: 'Understand magnetic energy storage in gapped ferrite cores.',
                lessons: [
                  {
                    id: 'lesson-11-flyback-snubber',
                    topicId: 'top-11-01-01-01-coupled-inductor',
                    chapterId: 'ch-11-01-01-flyback-operation',
                    moduleId: 'mod-11-01-flyback-principles',
                    folderId: 'folder-11-smps-engineering',
                    lessonNumber: 1,
                    title: 'Clamping High-Voltage Spikes with an RCD Snubber in a Flyback Converter',
                    shortDescription: 'Why leakage inductance generates destructive 500V spikes that destroy switching MOSFETs, and how a diode, capacitor, and resistor clamp the spike safely.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 30,
                    prerequisites: ['10 Power Electronics'],
                    keyComponents: ['Fast Recovery Diode (UF4007)', '1kV Ceramic Capacitor', 'Power Resistor', '600V MOSFET'],
                    whatIsIt: 'An RCD (Resistor-Capacitor-Diode) snubber is a protective circuit connected across the primary winding of an isolated flyback transformer to clamp the high-voltage spike caused by transformer leakage inductance.',
                    whyDoWeNeedIt: 'In a real transformer, not all magnetic flux links the primary and secondary (leakage inductance L_leak ≈ 2% to 5%). When the MOSFET turns OFF, this uncoupled energy has nowhere to go and produces a massive voltage spike V = L_leak * (di/dt) that will blow the MOSFET instantly.',
                    physicalIntuition: 'Think of a water hammer in a plumbing pipe when a valve is slammed shut: a pressure surge slams backward. An expansion bladder absorbs the hammer shock. The RCD snubber is that bladder.',
                    realWorldAnalogy: "A car suspension bump-stop that absorbs the bottoming-out energy when hitting a severe pothole so the chassis doesn't break.",
                    realWorldApplication: 'Every isolated wall adapter, phone charger, TV power supply, and industrial DIN-rail power unit.',
                    visualDiagram: {
                      type: 'circuit',
                      title: 'Primary RCD Snubber Clamping Network',
                      description: 'When the MOSFET opens, leakage current forces diode D_snub into conduction, charging C_snub and dissipating the spike energy in R_snub. (R_snub is in parallel with C_snub; that pair is in series with D_snub.)',
                      asciiArt: `  (+ High-Voltage DC Rail = 320V) ----------------------+
                                                        |
                                          +-------------+-------------+
                                          |                           |
                                  +---[ R_snub ]---+              [ Primary ]
                                  |                |               Winding
                                  +---[ C_snub ]---+                  |
                                          |                           |
                                    [<| D_snub (Fast UF4007) ]        |
                                          |                           |
                                          +-------------+-------------+
                                                        |
                                                 (Drain of MOSFET)
                                                        |
                                             [ Switching MOSFET ]
                                                        |
                                                      (GND)`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f11-v-flyback-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'Flyback primary with its RCD clamp, drawn properly',
                        caption: 'The lesson’s primary side drawn properly: the +320 V rail feeds the primary winding down to the 600 V MOSFET’s drain, and the snubber branch — UF4007 (1000 V, 1 A, 75 ns) in series with R_snub = 68 kΩ 2 W in parallel with C_snub = 2.2 nF 1 kV — returns from that same drain node to the rail. With the MOSFET ON the diode is reverse-biased and the snubber does nothing; at turn-OFF the leakage current (L_leak ≈ 2–5% of Lp) is forced up through the diode, charges C_snub, and bleeds away in R_snub instead of spiking the drain. The 320 V side is simulation-only in this course — the learner build is the isolated 24 V SELV demonstrator.',
                        primary: true,
                        diagramId: 'syl-f11-d-flyback-snubber'
                      },
                      {
                        id: 'syl-f11-v-flyback-spike',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'The drain spike, with and without the clamp',
                        caption: 'What the differential probe sees at turn-off. Without a snubber, V = L_leak·(di/dt) throws the drain past 500 V in nanoseconds and the MOSFET dies. With the RCD clamp the drain rises only to a clean flat-topped V_snub plateau; Measure It’s rule is to keep that peak below 80% of V_DS(max), retuning R_snub/C_snub if it creeps higher. A smoking R_snub means C_snub is too large (shrink 10 nF toward 2.2 nF) or leakage exceeds 5% — and modern active-clamp designs recover 85–95% of this energy instead of burning it.',
                        diagramId: 'syl-f11-p-flyback-spike'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: 'Ultra-Fast Diode', value: 'UF4007 (1000V 1A 75ns)' },
                        { name: 'Snubber Capacitor', value: '2.2 nF 1kV Ceramic or Film' },
                        { name: 'Snubber Bleed Resistor', value: '68 kΩ 2W Metal Oxide' }
                      ],
                      schematicAscii: `  HV_Rail ----+---- Primary_Top
              |
          [ R || C ]
              |
          [ Diode ] (Cathode to HV_Rail, Anode to Drain)
              |
          Drain_Node`,
                      wiringSteps: [
                        'Connect primary winding between +320V rectified rail and MOSFET Drain.',
                        'Connect UF4007 diode anode to MOSFET Drain.',
                        'Connect parallel combination of 68 kΩ 2W resistor and 2.2 nF 1kV cap between diode cathode and +320V rail.',
                        'Keep PCB traces as short as possible to minimize stray parasitic loop inductance!'
                      ],
                      powerSupply: 'Isolated Low-Voltage 24V SELV Demonstrator (the learner build — SELV here means a sub-24V output from a safety-isolating supply). The 320V primary-side version is SIMULATION-ONLY in this course; it is not a supervised-bench option for app learners.',
                      safetyNotes: [
                        'ELECTRICAL SAFETY GATE: Primary offline DC buses (>300V) pose severe shock and arc-flash hazards. Learners of this course build only the isolated low-voltage (<24V) demonstrator or use circuit simulators — the 320V build is simulation-only here.',
                        'CAPACITOR DISCHARGE RATING: Never use an undersized bleeder resistor! At 320V, a 10 kΩ resistor experiences an initial power dissipation of P = V²/R = (320)² / 10,000 = 10.24 W, which rapidly destroys a 5W resistor! Use a high-voltage ceramic composition discharge probe (e.g. 50 kΩ to 100 kΩ 20W rated) and verify 0.0V with a CAT III 600V DMM before touching. The discharge device must also be rated for the full bus working voltage and for the capacitor\'s stored pulse energy (½CV²), not just steady wattage, with insulation rated for the bus voltage; after discharging, wait and re-verify, because dielectric absorption can make the voltage creep back.',
                        'OSCILLOSCOPE GROUND HAZARD: NEVER attach a standard earth-referenced oscilloscope ground clip to primary-side ground on a mains-connected board! Standard scope ground clips are tied to mains safety earth; connecting to primary ground creates a catastrophic direct phase-to-earth dead short circuit that will vaporize the probe and damage the scope. Always use an isolated high-voltage differential probe (e.g. 1000V CAT III differential) or an isolated battery-powered oscilloscope.'
                      ]
                    },
                    measureIt: {
                      tool: 'Oscilloscope with High-Voltage Differential Probe',
                      mode: 'High-Voltage Differential Probe (100:1 attenuation, CAT III 600V rated)',
                      testPoints: [
                        { point: 'MOSFET Drain-to-Source Voltage', probeConnection: 'Differential (+) lead to Drain, Differential (-) lead to primary Source. Do NOT use single-ended ground clip on mains reference!', expectedValue: 'Clean flat-topped plateau clamped safely below MOSFET breakdown voltage rating' }
                      ],
                      abnormalReadingNotes: 'If voltage peak exceeds 80% of MOSFET V_DS(max), adjust R_snub / C_snub to absorb more leakage energy, or verify transformer coupling coefficient.'
                    },
                    troubleshootIt: {
                      symptom: 'Snubber resistor R_snub is smoking hot or discolored',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Is snubber capacitor C_snub value too large, causing the snubber to dissipate useful power from the main transformer winding?', yesNext: 'Reduce C_snub capacitance (e.g. from 10nF down to 2.2nF)', noNext: 'Proceed to step 2' },
                        { stepNumber: 2, checkDescription: 'Is the transformer poorly wound with excessive leakage inductance (> 5% of primary)?', yesNext: 'Rewind transformer with sandwich winding technique (interleaving secondary between two primary halves)', noNext: 'Use higher wattage resistor' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'When a switch turns off high-speed electricity, the magnetic coils produce a giant electrical spark. A snubber circuit acts like a sponge to soak up that spark safely.',
                      level2Engineering: 'Leakage energy E_leak = 0.5 * L_leak * I_peak². This energy must be dissipated every switching cycle. Total snubber power dissipation P_snub = 0.5 * L_leak * I_peak² * f_sw * [ V_snub / (V_snub - V_reflected) ], where V_reflected = (Np/Ns) * (Vout + V_diode).',
                      level3Physics: 'Because magnetic lines of force in the uncoupled leakage volume cannot transfer to the secondary windings, Faraday’s law induces an instantaneous counter-EMF V = -L_leak * (di/dt). The high di/dt of nanosecond MOSFET turn-off creates hundred-volt potentials across microscopic distances.',
                      level4Math: 'Resistor selection: R_snub = [ 2 * V_snub * (V_snub - V_reflected) ] / [ L_leak * I_peak² * f_sw ]. Capacitor selection: C_snub = V_snub / (ΔV_ripple * R_snub * f_sw), ensuring snubber voltage ripple stays under 10%. Worked design (recompute each step from the formulas above): take Lp = 500 µH with 2% leakage, so L_leak = 10 µH; I_peak = 1.0 A; f_sw = 65 kHz; V_reflected = 100 V; choose V_snub = 150 V. Step 1 — leakage energy per cycle: E_leak = ½·L_leak·I_peak² = ½ × 10 µH × (1.0 A)² = 5.0 µJ. Step 2 — snubber power: P_snub = E_leak·f_sw·[V_snub/(V_snub − V_reflected)] = 5.0 µJ × 65 kHz × [150/(150 − 100)] = 0.98 W, so fit a 2 W resistor (about 2× derating). Step 3 — resistor: R_snub = 2·V_snub·(V_snub − V_reflected)/(L_leak·I_peak²·f_sw) = 2 × 150 × 50/(10 µH × 1.0² × 65 kHz) ≈ 23 kΩ (check: V_snub²/R_snub = 150²/23 kΩ ≈ 0.98 W ✓). Step 4 — capacitor for ΔV_ripple = 10% of V_snub = 15 V: C_snub = V_snub/(ΔV_ripple·R_snub·f_sw) = 150/(15 × 23 kΩ × 65 kHz) ≈ 6.7 nF, so fit the standard 6.8 nF (ripple then ≈14.7 V, ≈9.8% ✓). Step 5 — check the drain: peak ≈ 320 V + 150 V = 470 V, which is 78% of the 600 V MOSFET\'s V_DS(max) — inside Measure It\'s 80% rule ✓. (A design example for these stated values, not the demonstrator\'s BOM: the 24 V SELV build above fits 68 kΩ / 2.2 nF for its own transformer.)',
                      level5Research: 'Modern active clamp flyback (ACF) converters replace the passive dissipative RCD snubber with an auxiliary high-side GaN transistor and clamp capacitor, recovering 85% to 95% of the leakage energy back into the load and achieving zero-voltage switching (ZVS) at 500 kHz in ultra-compact 65W USB-C GaN chargers (small residual losses occur due to device R_DS(on) conduction, gate charge, and core eddy currents).'
                    },
                    punjabiGuide: {
                      technicalTerm: 'RCD Snubber Circuit (RCD ਸਨੱਬਰ ਸਰਕਟ)',
                      simpleEnglish: 'A protective circuit that clamps destructive voltage spikes in switching power supplies.',
                      punjabiText: 'ਸਵਿਚਿੰਗ ਪਾਵਰ ਸਪਲਾਈ (SMPS) ਵਿੱਚ ਜਦੋਂ ਮੌਸਫੈੱਟ ਅਚਾਨਕ ਬੰਦ ਹੁੰਦਾ ਹੈ, ਤਾਂ ਟਰਾਂਸਫਾਰਮਰ ਦੇ ਅੰਦਰ ਬਚਿਆ ਹੋਇਆ ਚੁੰਬਕੀ ਕਰੰਟ 500V ਤੋਂ ਵੱਡਾ ਖ਼ਤਰਨਾਕ ਝਟਕਾ (Spike) ਮਾਰਦਾ ਹੈ ਜੋ ਮੌਸਫੈੱਟ ਨੂੰ ਸਾੜ ਸਕਦਾ ਹੈ। RCD ਸਨੱਬਰ (ਡਾਇਓਡ, ਕਪੈਸਿਟਰ, ਰੇਜ਼ਿਸਟਰ) ਉਸ ਝਟਕੇ ਨੂੰ ਆਪਣੇ ਅੰਦਰ ਸੋਖ ਕੇ ਮੌਸਫੈੱਟ ਨੂੰ ਬਚਾਉਂਦਾ ਹੈ।',
                      practicalExample: 'ਤੁਹਾਡੇ ਲੈਪਟਾਪ ਅਤੇ ਮੋਬਾਈਲ ਚਾਰਜਰ ਦੇ ਅੰਦਰ ਇਹ ਸਰਕਟ ਹਰ ਵਾਰ ਮੌਸਫੈੱਟ ਨੂੰ ਸੜਨ ਤੋਂ ਬਚਾਉਂਦਾ ਹੈ।',
                      technicalInterpretation: 'UF4007 ਇੱਕ ਅਲਟਰਾ-ਫਾਸਟ ਡਾਇਓਡ ਹੈ ਜੋ ਨੈਨੋਸੈਕਿੰਡਾਂ ਵਿੱਚ ਚਾਲੂ ਹੋ ਕੇ ਵਾਧੂ ਵੋਲਟੇਜ ਨੂੰ ਕਪੈਸਿਟਰ ਵਿੱਚ ਜਮ੍ਹਾ ਕਰ ਦਿੰਦਾ ਹੈ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-smps-1',
                        question: 'What is the primary root cause of the destructive voltage spike that occurs across the primary MOSFET drain immediately after it turns OFF in a flyback converter?',
                        options: [
                          'The secondary output capacitor is overcharged.',
                          'The uncoupled leakage inductance of the primary transformer winding releasing its stored energy.',
                          'The mains AC input frequency is too high.',
                          'The optocoupler has stopped conducting.'
                        ],
                        correctIndex: 1,
                        explanation: 'Leakage inductance represents magnetic flux that does not link the secondary winding. When the switch opens, this trapped energy has no secondary discharge path, forcing a high di/dt voltage spike (V = L_leak di/dt) across the switch.',
                        difficulty: 'HARD'
                      }
                    ],
                    oneLineRevisionNote: 'An RCD snubber absorbs and dissipates primary leakage inductance energy, clamping Drain voltage spikes safely below the MOSFET V_DS limit.'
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
  // 12 RF & HIGH-FREQUENCY ELECTRONICS
  // ==========================================
  {
    id: 'folder-12-rf-high-frequency',
    folderNumber: 12,
    folderCode: '12',
    title: 'RF & High-Frequency Electronics',
    description: 'Transmission lines, characteristic impedance (Z0 = 50 Ω), reflections and VSWR, the Smith Chart, S-parameters (S11, S21), reflection coefficient, VSWR and TDR measurements, low-noise amplifiers (LNAs), and microstrip design.',
    level: 'LEVEL 4 — ADVANCED',
    levelNumber: 4,
    iconName: 'Radio',
    estimatedHours: 45,
    prerequisites: ['01 Electronics Foundations', '02 Basic Components', '03 Circuit Analysis', '06 Analog Filters & Signal Processing'],
    prerequisiteFolderIds: ['folder-01-foundations', 'folder-02-basic-components', 'folder-03-circuit-analysis', 'folder-06-filters-signals'],
    relatedComponents: ['BFR93A RF BJT', 'SMA 50Ω Connectors', 'RF Inductors (High-Q wirewound)', 'C0G/NP0 RF Capacitors', 'Mini-Circuits RF Mixers'],
    relatedBooks: [
      {
        bookId: 'the-art-of-electronics',
        title: 'The Art of Electronics (3rd Ed.)',
        author: 'Paul Horowitz & Winfield Hill',
        relevanceNote: 'Chapter 13: High-Frequency and High-Speed Techniques (Transmission lines, Reflections, Termination, RF matching)',
        isVerified: true
      },
      {
        bookId: 'practical-electronics-inventors',
        title: 'Practical Electronics for Inventors (4th Ed.)',
        author: 'Paul Scherz & Simon Monk',
        relevanceNote: 'Chapter 16: Radio Frequency Electronics (Antennas, Transmission Lines, RF Amplifiers)',
        isVerified: true
      }
    ],
    calculators: [
      { formulaId: 'rf_wavelength', name: 'RF Wavelength & Electrical Length (λ = c / f)', equation: 'lambda = c / (f * sqrt(er))', description: 'Calculates physical signal wavelength in dielectric' }
    ],
    workbenchPresets: [
      { presetId: 'ac-impedance-phasor', name: 'RF Transmission Line & Complex Impedance', category: 'AC & Frequency', description: 'Analyze reflection coefficient, VSWR, and source-to-load matching' }
    ],
    labs: [
      {
        id: 'lab-12-transmission-reflections',
        folderId: 'folder-12-rf-high-frequency',
        title: 'Lab 12.1: Observing Transmission Line Reflections on an Oscilloscope with TDR',
        objective: 'Send a fast pulse down a 50 Ω coaxial cable (RG58), observe reflections from Open, Short, and 50 Ω Matched terminations, and calculate the cable velocity factor.',
        equipment: ['Fast Rise-Time Pulse Generator (<2ns rise)', 'Oscilloscope (100MHz+ with 50Ω input or tee)', '10m RG58 Coaxial Cable', 'BNC 50Ω Terminator'],
        components: ['BNC T-Connector', 'BNC 50 Ω termination cap', 'BNC shorting cap'],
        safetyWarnings: ['Handle coaxial connectors carefully to avoid deforming the center pin.'],
        procedureSteps: [
          '1. Connect pulse generator through BNC T-adapter directly to Oscilloscope Channel 1.',
          '2. Connect 10-meter RG58 cable to the open branch of the T-adapter.',
          '3. Leave far end OPEN: observe positive reflected pulse returning after time 2t_prop (reflection coefficient Γ = +1).',
          '4. Place SHORT on far end: observe inverted negative reflected pulse (Γ = -1).',
          '5. Install 50 Ω terminator on far end: reflection completely disappears (Γ = 0)!'
        ],
        expectedObservations: 'A perfectly matched 50 Ω load absorbs 100% of the electromagnetic wave with zero reflection; an open reflects in-phase, a short reflects 180° out-of-phase.',
        status: 'AVAILABLE'
      }
    ],
    projects: [
      {
        id: 'proj-12-24ghz-lna-preamp',
        folderId: 'folder-12-rf-high-frequency',
        title: 'Project 12: 2.4 GHz Low-Noise Amplifier (LNA) for Wi-Fi / Bluetooth',
        level: 'Advanced',
        description: 'Design, simulate, and build a 2.4 GHz LNA on FR4 using an RF transistor (e.g. BFP420), microstrip matching stubs, and lumped LC networks achieving > 14 dB gain with noise figure NF < 1.8 dB.',
        specifications: ['Center frequency: 2450 MHz', 'Gain S21: > 14 dB', 'Input return loss S11: < -12 dB (VSWR < 1.6:1)', '50 Ω SMA input/output ports'],
        schematicConcept: '50 Ω microstrip input -> L-match capacitor/inductor -> BFP420 common-emitter stage -> Collector RF choke & bypass -> Output Pi-match to 50 Ω.',
        billOfMaterials: ['BFP420 RF transistor', '0402 High-Q inductors (Murata LQW series)', '0402 C0G capacitors', 'Edge-launch SMA connectors', '2-layer FR4 PCB'],
        status: 'AVAILABLE',
        estimatedHours: 14
      }
    ],
    modules: [
      {
        id: 'mod-12-01-transmission-lines',
        folderId: 'folder-12-rf-high-frequency',
        moduleNumber: 1,
        title: 'Transmission Lines, Characteristic Impedance & Reflections',
        description: 'When does a wire stop being a simple wire and start acting like a transmission line? The distributed LC model and wave propagation.',
        chapters: [
          {
            id: 'ch-12-01-01-tline-basics',
            moduleId: 'mod-12-01-transmission-lines',
            folderId: 'folder-12-rf-high-frequency',
            chapterNumber: 1,
            title: 'Characteristic Impedance & Wave Reflections',
            description: 'Why 50 Ω is standard, how voltage waves travel, and why impedance mismatches cause signal ringing.',
            topics: [
              {
                id: 'top-12-01-01-01-reflection-vswr',
                chapterId: 'ch-12-01-01-tline-basics',
                moduleId: 'mod-12-01-transmission-lines',
                folderId: 'folder-12-rf-high-frequency',
                topicNumber: 1,
                title: 'Reflections and Termination',
                description: 'The reflection coefficient Γ and Voltage Standing Wave Ratio (VSWR).',
                lessons: [
                  {
                    id: 'lesson-12-impedance-matching',
                    topicId: 'top-12-01-01-01-reflection-vswr',
                    chapterId: 'ch-12-01-01-tline-basics',
                    moduleId: 'mod-12-01-transmission-lines',
                    folderId: 'folder-12-rf-high-frequency',
                    lessonNumber: 1,
                    title: 'Why RF Signals Reflect: Understanding Characteristic Impedance & 50 Ω Matching',
                    shortDescription: 'Discover why high-frequency signals bounce off mismatched loads like echoes off a canyon wall, and how matching eliminates ringing and maximizes signal transfer.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 35,
                    prerequisites: ['01 Electronics Foundations', '03 Circuit Analysis'],
                    keyComponents: ['50Ω Coaxial Cable', '50Ω Terminator', 'Oscilloscope'],
                    whatIsIt: 'Characteristic impedance Z0 is the ratio of voltage to current for a single electromagnetic wave traveling down an infinitely long transmission line (Z0 = sqrt(L/C)). It is typically 50 Ω in RF systems.',
                    whyDoWeNeedIt: 'When signal travel time exceeds 1/6 of signal rise time, reflections occur. If the load impedance does not match Z0, energy bounces back toward the transmitter, creating destructive standing waves, signal corruption, or transmitter damage.',
                    physicalIntuition: 'Think of sound waves entering an acoustic horn or light hitting a glass window: whenever there is a sudden change in medium density, part of the wave transmits forward and part reflects backward.',
                    realWorldAnalogy: 'Two ropes of different thickness tied together: flicking a wave down the heavy rope creates a reflection when the wave hits the knot connecting to the thin rope.',
                    realWorldApplication: 'Wi-Fi antenna feedlines, high-speed DDR memory buses, HDMI/DisplayPort cables, oscilloscope probe compensation.',
                    visualDiagram: {
                      type: 'waveform',
                      title: 'Transmission Line Reflections Under Open, Short, and Matched Loads',
                      description: 'Wave propagation down a transmission line: reflection coefficient Γ = (ZL - Z0) / (ZL + Z0).',
                      asciiArt: `  [ Pulse Generator (Z0 = 50 Ω) ] ===[ 50 Ω Cable ]===> [ Load ZL ]
  
  Case 1: ZL = Open (∞ Ω)  -> Γ = +1.0 (Full in-phase reflection doubles voltage!)
  Case 2: ZL = Short (0 Ω) -> Γ = -1.0 (Full out-of-phase reflection flips polarity!)
  Case 3: ZL = 50 Ω Match  -> Γ =  0.0 (Zero reflection: 100% of wave energy absorbed!)`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f12-v-matching-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'One line, three endings: open, short, matched',
                        caption: 'The lesson’s line drawn properly: a 50 Ω source launches a wave down a 50 Ω RG58 cable (Z0 = √(L/C)), and only the load decides what comes back. Γ = (ZL − Z0)/(ZL + Z0): an open gives Γ = +1.0 and the voltages add (1 V becomes 2 V at the end), a short gives Γ = −1.0 and the echo returns inverted, and ZL = 50 Ω gives Γ = 0.0 — 100% of the wave energy absorbed, nothing reflected. Delivered power follows P_trans = P_inc·(1 − |Γ|²), and the practice load checks out: 150 Ω on this line gives Γ = +0.50.',
                        primary: true,
                        diagramId: 'syl-f12-d-impedance-matching'
                      },
                      {
                        id: 'syl-f12-v-reflection-tdr',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'TDR: timing the echo on 10 m of RG58',
                        caption: 'The Build It bench as a scope trace. The incident step is 1.00 V; in RG58 (εr ≈ 2.25) the wave runs at ≈ 20 cm/ns, so the 10 m trip takes ≈ 50 ns and the echo returns at ≈ 100 ns. Open far end: a +1.00 V echo steps the trace up to 2.00 V total. Short: the inverted echo cancels it to zero. The 50 Ω terminator: 0.00 V reflected — a clean flat top. If a reflection survives the terminator, Measure It blames a drifted terminator or a kinked, crushed cable.',
                        diagramId: 'syl-f12-p-reflection-tdr'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: '50 Ω BNC Coaxial Cable', value: '10 meters RG58' },
                        { name: 'BNC T-Adapter', value: '50 Ω' },
                        { name: '50 Ω BNC Terminator Cap', value: '50 Ω 1%' }
                      ],
                      schematicAscii: `  PulseGen ---> [ T-Adapter ] ---> Scope Ch1
                       |
                   [ 10m RG58 ]
                       |
                   [ Load ZL ]`,
                      wiringSteps: [
                        'Connect pulse generator to BNC T-adapter on Scope Ch1.',
                        'Connect 10m coaxial cable to the side port of the T-adapter.',
                        'Set pulse generator to 1 MHz square wave with 2 ns rise time.',
                        'Inspect the waveform: with the far end open, you see a step up after 100 ns.',
                        'Cap the far end with the 50 Ω terminator: the step vanishes into a clean flat pulse.'
                      ],
                      powerSupply: 'Signal Generator',
                      safetyNotes: ['High power RF transmitters (>5W) operating into high VSWR open loads can produce RF burns and blow output transistors!']
                    },
                    measureIt: {
                      tool: 'Oscilloscope',
                      mode: 'High Speed 500 MS/s, 10 ns/div',
                      testPoints: [
                        { point: 'Initial Incident Wave Voltage', probeConnection: 'Ch1 at generator output', expectedValue: '1.00 V' },
                        { point: 'Reflected Wave with Open Cable', probeConnection: 'Ch1 at t = 2 * t_prop (~100 ns)', expectedValue: '+1.00 V reflected (sums to 2.00 V total)' },
                        { point: 'Reflected Wave with 50Ω Matched Cable', probeConnection: 'Ch1 at t = 100 ns', expectedValue: '0.00 V reflected (clean flat top)' }
                      ],
                      abnormalReadingNotes: 'If reflections persist even with a 50 Ω terminator, the terminator resistance has drifted or the cable has internal impedance discontinuity (kinks/crushes).'
                    },
                    troubleshootIt: {
                      symptom: 'Digital clock trace on high-speed microcontroller board displays severe overshoot, undershoot, and false triggering',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Is the trace length longer than the critical length L_crit = t_rise / (2 * t_prop_delay) (typically ~2 inches for fast CMOS)?', yesNext: 'Add a 22 Ω to 33 Ω series source termination resistor directly at the driver output pin', noNext: 'Proceed to step 2' },
                        { stepNumber: 2, checkDescription: 'Does the microstrip trace cross a split or void in the reference ground plane?', yesNext: 'Reroute trace over an unbroken continuous solid ground plane', noNext: 'Check for stub traces or capacitive test points' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'High-speed electrical signals travel like waves on water. If the wire doesn’t match the resistance of the destination, the signal bounces back and messes up the data.',
                      level2Engineering: 'The Telegrapher’s equations model the line as distributed per-unit-length parameters: R (series resistance), L (series inductance), G (shunt conductance), and C (shunt capacitance). Characteristic impedance Z0 = sqrt( (R + jωL) / (G + jωC) ). For low-loss lines at RF: Z0 ≈ sqrt(L/C).',
                      level3Physics: 'The electromagnetic wave propagates in the dielectric insulation between conductors via transverse electromagnetic (TEM) mode. Propagation velocity v = c / sqrt(εr). For RG58 (polyethylene dielectric, εr ≈ 2.25), v ≈ 2/3 c ≈ 20 cm/ns.',
                      level4Math: 'Reflection coefficient Γ = (ZL - Z0) / (ZL + Z0). Standing Wave Ratio VSWR = (1 + |Γ|) / (1 - |Γ|). Return Loss RL = -20 * log10(|Γ|) dB. Power transmitted to load P_trans = P_inc * (1 - |Γ|²).',
                      level5Research: 'Millimeter-wave 5G and 77 GHz automotive radar phased-array antennas use substrate-integrated waveguides (SIW) and low-loss PTFE/ceramic substrates (e.g. Rogers RO3003) to suppress dielectric dispersion and surface wave losses at frequencies where standard FR4 becomes completely opaque.'
                    },
                    punjabiGuide: {
                      technicalTerm: 'Characteristic Impedance & Signal Reflection (ਟਰਾਂਸਮਿਸ਼ਨ ਲਾਈਨ ਅਤੇ ਸਿਗਨਲ ਰਿਫਲੈਕਸ਼ਨ)',
                      simpleEnglish: 'Why high-frequency signals bounce back when impedances do not match 50 Ohms.',
                      punjabiText: 'ਜਦੋਂ ਬਿਜਲੀ ਦਾ ਸਿਗਨਲ ਬਹੁਤ ਤੇਜ਼ ਹੁੰਦਾ ਹੈ (ਜਿਵੇਂ ਵਾਈ-ਫਾਈ ਜਾਂ ਮੋਬਾਈਲ ਸਿਗਨਲ), ਤਾਂ ਉਹ ਤਾਰ ਵਿੱਚੋਂ ਪਾਣੀ ਦੀ ਲਹਿਰ ਵਾਂਗ ਲੰਘਦਾ ਹੈ। ਜੇਕਰ ਅੱਗੇ ਲੋਡ ਦੀ ਰੇਜ਼ਿਸਟੈਂਸ ਤਾਰ ਦੀ ਕੁਦਰਤੀ ਇੰਪੀਡੈਂਸ (50 ਓਹਮ) ਨਾਲ ਮੇਲ ਨਾ ਖਾਵੇ, ਤਾਂ ਸਿਗਨਲ ਕੰਧ ਨਾਲ ਵੱਜ ਕੇ ਵਾਪਸ ਮੁੜਦਾ ਹੈ (Reflection)। ਇਸ ਨਾਲ ਸਿਗਨਲ ਖਰਾਬ ਹੋ ਜਾਂਦਾ ਹੈ।',
                      practicalExample: 'ਟੀਵੀ ਦੀ ਐਂਟੀਨਾ ਕੇਬਲ (75 ਓਹਮ) ਜਾਂ ਵਾਈ-ਫਾਈ ਐਂਟੀਨਾ (50 ਓਹਮ), ਜਿੱਥੇ ਹਰ ਚੀਜ਼ ਦਾ ਸਹੀ ਮੈਚ ਹੋਣਾ ਲਾਜ਼ਮੀ ਹੈ।',
                      technicalInterpretation: '50 ਓਹਮ ਦੀ ਮੈਚਿੰਗ ਕਰਨ ਨਾਲ 100% ਸਿਗਨਲ ਐਂਟੀਨਾ ਵਿੱਚ ਜਾਂਦਾ ਹੈ ਅਤੇ ਕੋਈ ਵੀ ਸਿਗਨਲ ਟਕਰਾ ਕੇ ਟ੍ਰਾਂਸਮੀਟਰ ਨੂੰ ਸਾੜਨ ਲਈ ਵਾਪਸ ਨਹੀਂ ਆਉਂਦਾ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-rf-1',
                        question: 'A 50 Ω RF transmission line is terminated with a 150 Ω load resistor. What is the voltage reflection coefficient (Γ) at the load?',
                        options: [
                          '0.0 (No reflection)',
                          '+0.50',
                          '-0.50',
                          '+1.00'
                        ],
                        correctIndex: 1,
                        explanation: 'Γ = (ZL - Z0) / (ZL + Z0) = (150 - 50) / (150 + 50) = 100 / 200 = +0.50.',
                        difficulty: 'MEDIUM'
                      }
                    ],
                    oneLineRevisionNote: 'RF signal reflections are governed by Γ = (ZL - Z0)/(ZL + Z0); matching ZL = Z0 = 50 Ω ensures zero reflection.'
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
  // 13 COMMUNICATION ELECTRONICS
  // ==========================================
  {
    id: 'folder-13-communication-electronics',
    folderNumber: 13,
    folderCode: '13',
    title: 'Communication Electronics',
    description: 'Analog and digital modulation (AM, FM, ASK, FSK, PSK, QAM, OFDM), the superheterodyne receiver architecture, mixers, local oscillators, Phase-Locked Loops (PLLs), Software Defined Radio (SDR), and link budget calculations.',
    level: 'LEVEL 4 — ADVANCED',
    levelNumber: 4,
    iconName: 'Radio',
    estimatedHours: 40,
    prerequisites: ['01 Electronics Foundations', '05 Operational Amplifiers', '06 Analog Filters & Signal Processing', '12 RF & High-Frequency Electronics'],
    prerequisiteFolderIds: ['folder-01-foundations', 'folder-05-operational-amplifiers', 'folder-06-filters-signals', 'folder-12-rf-high-frequency'],
    relatedComponents: ['NE602 / SA612 Double Balanced Mixer', 'CD4046 Phase-Locked Loop (PLL)', 'RTL-SDR USB Dongle', 'Varactor Diodes (BB910)', 'Crystal Oscillators'],
    relatedBooks: [
      {
        bookId: 'practical-electronics-inventors',
        title: 'Practical Electronics for Inventors (4th Ed.)',
        author: 'Paul Scherz & Simon Monk',
        relevanceNote: 'Chapter 16: Radio Frequency Electronics (Modulation, Receivers, Demodulation, Phase-Locked Loops)',
        isVerified: true
      },
      {
        bookId: 'the-art-of-electronics',
        title: 'The Art of Electronics (3rd Ed.)',
        author: 'Paul Horowitz & Winfield Hill',
        relevanceNote: 'Chapter 13: High-Frequency & Modulation Techniques',
        isVerified: true
      }
    ],
    calculators: [
      { formulaId: 'rf_wavelength', name: 'Free-Space Path Loss (FSPL)', equation: 'FSPL_dB = 20*log10(d) + 20*log10(f) + 92.45', description: 'Calculates wireless signal attenuation over distance — valid only with d in km and f in GHz (with d in km and f in MHz the constant is 32.45, not 92.45)' }
    ],
    workbenchPresets: [
      { presetId: 'ac-impedance-phasor', name: 'Mixer Sum & Difference Frequency Spectra', category: 'AC & Frequency', description: 'Simulate RF and LO intermodulation products' }
    ],
    labs: [
      {
        id: 'lab-13-superhet-mixer',
        folderId: 'folder-13-communication-electronics',
        title: 'Lab 13.1: Superheterodyne Frequency Mixing and Intermediate Frequency (IF) Downconversion',
        objective: 'Construct an RF frequency mixer using an SA612 Gilbert cell multiplier, apply an RF input (10.0 MHz) and LO (10.455 MHz), and measure the 455 kHz Intermediate Frequency output on an oscilloscope.',
        equipment: ['2x RF Signal Generators (or dual-channel DDS generator)', 'Oscilloscope with FFT mode or Spectrum Analyzer', 'Breadboard'],
        components: ['SA612 / NE602 Gilbert Cell Mixer IC', '455 kHz Ceramic Filter', '100 nF decoupling caps', 'Matching transformers'],
        safetyWarnings: ['Keep input RF power below 0 dBm (224 mV RMS) into the SA612 to avoid third-order intermodulation distortion.'],
        procedureSteps: [
          '1. Power SA612 on Pin 8 (+5V) and Pin 3 (GND).',
          '2. Apply 10.0 MHz 100 mVpp sine wave to RF Input (Pin 1).',
          '3. Apply 10.455 MHz 200 mVpp sine wave to Local Oscillator input (Pin 6).',
          '4. Probe Output (Pins 4 & 5) through a 455 kHz ceramic filter.',
          '5. Observe pure 455 kHz down-converted Intermediate Frequency on the oscilloscope.'
        ],
        expectedObservations: 'The non-linear mixing process multiplies signals, producing f_LO - f_RF = 10.455 MHz - 10.000 MHz = 455 kHz IF output.',
        status: 'AVAILABLE'
      }
    ],
    projects: [
      {
        id: 'proj-13-40m-cw-transceiver',
        folderId: 'folder-13-communication-electronics',
        title: 'Project 13: 40-Meter (7 MHz) Amateur Radio CW Morse Code Transceiver',
        level: 'Advanced',
        description: 'Build a functioning direct-conversion radio transceiver for the 40-meter amateur radio band (7.030 MHz QRP calling frequency) with a crystal oscillator, diode ring mixer, and high-gain audio active filter.',
        specifications: ['Operating frequency: 7.030 MHz ± 2 kHz', 'Receive sensitivity: < 0.5 µV for 10 dB SNR', 'Transmitter output power: 1.5 Watts RF into 50 Ω', 'Sidetone audio generator included'],
        schematicConcept: 'Antenna -> T/R switch -> Bandpass filter -> SA612 direct conversion mixer -> LM386 audio amp -> Power amp (2N3866).',
        billOfMaterials: ['7.030 MHz crystals', 'SA612 mixer IC', 'LM386 audio amp', '2N3866 or BD139 RF power transistor', 'Toroid cores (T37-2, T37-6)'],
        status: 'AVAILABLE',
        estimatedHours: 12
      }
    ],
    modules: [
      {
        id: 'mod-13-01-superhet-architecture',
        folderId: 'folder-13-communication-electronics',
        moduleNumber: 1,
        title: 'The Superheterodyne Architecture & Frequency Mixing',
        description: 'Edwin Armstrong’s monumental invention: why trying to tune filters at high frequencies fails, and how mixing to a fixed IF solves selectivity.',
        chapters: [
          {
            id: 'ch-13-01-01-superhet-core',
            moduleId: 'mod-13-01-superhet-architecture',
            folderId: 'folder-13-communication-electronics',
            chapterNumber: 1,
            title: 'Superheterodyne Fundamentals',
            description: 'RF front-end, Local Oscillator, Mixer, Intermediate Frequency (IF) filter, and Demodulator.',
            topics: [
              {
                id: 'top-13-01-01-01-superhet-mixing',
                chapterId: 'ch-13-01-01-superhet-core',
                moduleId: 'mod-13-01-superhet-architecture',
                folderId: 'folder-13-communication-electronics',
                topicNumber: 1,
                title: 'The Mixer: Shifting Frequencies Through Multiplication',
                description: 'Trigonometric product of sines and image frequency rejection.',
                lessons: [
                  {
                    id: 'lesson-13-superheterodyne-mixer',
                    topicId: 'top-13-01-01-01-superhet-mixing',
                    chapterId: 'ch-13-01-01-superhet-core',
                    moduleId: 'mod-13-01-superhet-architecture',
                    folderId: 'folder-13-communication-electronics',
                    lessonNumber: 1,
                    title: 'How the Superheterodyne Receiver Revolutionized Radio Communication',
                    shortDescription: 'Why directly tuning an amplifier at 100 MHz is impossible, and how multiplying signals with a local oscillator shifts every station to a fixed easy-to-filter frequency.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 30,
                    prerequisites: ['06 Analog Filters & Signal Processing', '12 RF & High-Frequency Electronics'],
                    keyComponents: ['Mixer IC (SA612)', 'Local Oscillator', 'Ceramic IF Filter (455kHz or 10.7MHz)'],
                    whatIsIt: 'The superheterodyne receiver converts any received high-frequency RF carrier down to a single fixed Intermediate Frequency (IF, such as 455 kHz or 10.7 MHz) by multiplying it with a tunable Local Oscillator (LO) inside a mixer.',
                    whyDoWeNeedIt: 'Building a narrow bandpass filter that tunes from 88 MHz to 108 MHz while maintaining constant 200 kHz bandwidth is physically impossible. In a superhet, the high-Q filter is permanently fixed at one frequency (e.g. 10.7 MHz), and only the oscillator tunes.',
                    physicalIntuition: 'Think of optical heterodyning or two musical notes slightly out of tune: playing 440 Hz and 442 Hz produces a slow 2 Hz "beat" note. Mixing extracts that easy-to-hear beat note.',
                    realWorldAnalogy: 'A universal language translator: instead of having teachers who speak 50 different languages, every student’s book is translated into one common language so a single master teacher can teach everyone.',
                    realWorldApplication: 'AM/FM radios, aircraft VHF transceivers, radar systems, cell phone 4G/5G baseband chipsets, satellite TV LNB downconverters.',
                    visualDiagram: {
                      type: 'block',
                      title: 'Superheterodyne Receiver Block Diagram',
                      description: 'RF signal enters from antenna, is filtered, mixed with LO to produce fixed IF, amplified, and demodulated.',
                      asciiArt: `  [ Antenna ] ---> [ RF Preselector Filter ] ---> [ RF Amp ] ---+
                                                                |
                                                                v
  [ Tunable Local Oscillator (LO) ] --------------------> [ (X) MIXER ]
                                                                |
                                                                v (f_IF = |f_RF - f_LO|)
                                                   [ Fixed High-Q IF Filter ] (e.g. 455 kHz)
                                                                |
                                                                v
                                                   [ Fixed-Gain IF Amp Stage ]
                                                                |
                                                                v
                                                   [ Demodulator / Detector ]
                                                                |
                                                                v
                                                   [ Audio / Baseband Out ]`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f13-v-superhet-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'The superhet chain: only the oscillator tunes',
                        caption: 'Armstrong’s architecture drawn as one chain: antenna → preselector → RF amp → SA612 mixer → FIXED high-Q IF filter → IF amp → detector → audio. The block that tunes is the local oscillator feeding the mixer, never the filter. The lesson bench runs it in numbers: RF = 10.000 MHz into Pin 1, LO = 10.455 MHz into Pin 6, and Pin 4 delivers f_IF = |10.455 − 10.000| = 455 kHz through the ceramic filter. FM radios play the same trick at scale — the whole 88–108 MHz band lands on one fixed 10.7 MHz IF with constant 200 kHz bandwidth.',
                        primary: true,
                        diagramId: 'syl-f13-d-superheterodyne'
                      },
                      {
                        id: 'syl-f13-v-superhet-mixing',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'Mixing makes sum and difference — and an image',
                        caption: 'Mixing is multiplication: cos(ω₁t)·cos(ω₂t) = ½[cos((ω₁−ω₂)t) + cos((ω₁+ω₂)t)]. On the bench frequencies that is a difference at 455 kHz (kept by the IF filter) and a sum at 20.455 MHz (discarded). The flaw is drawn too: any signal at f_image = f_RF + 2·f_IF — 10.910 MHz on the bench, 1910 kHz in the AM practice question (1000 kHz station, 1455 kHz LO) — lands on the same IF, and only the preselector before the mixer can reject it.',
                        diagramId: 'syl-f13-p-superhet-mixing'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: 'Gilbert Cell Mixer IC', value: 'SA612 / NE602' },
                        { name: '455 kHz Ceramic Filter', value: 'Murata CFWLA455' },
                        { name: 'Bypass Capacitors', value: '100 nF Ceramic' }
                      ],
                      schematicAscii: `  RF_In (Pin 1) ----+
                    |---> [ SA612 Mixer ] ---> Out (Pin 4) ---> [ 455kHz Filter ]
  LO_In (Pin 6) ----+`,
                      wiringSteps: [
                        'Supply +5V to Pin 8, connect Pin 3 to GND.',
                        'Connect RF signal source (e.g. 10.000 MHz) to Pin 1 through a 10 nF DC-blocking cap.',
                        'Connect LO signal source (e.g. 10.455 MHz) to Pin 6 through a 10 nF cap.',
                        'Connect Pin 4 output through a 455 kHz ceramic filter to your oscilloscope.',
                        'Measure the output: observe a clean 455 kHz intermediate frequency sine wave!'
                      ],
                      powerSupply: '5V Regulated DC',
                      safetyNotes: ['Do not exceed 9V maximum supply on SA612.']
                    },
                    measureIt: {
                      tool: 'Oscilloscope / Spectrum Analyzer',
                      mode: 'FFT Mode or 500ns/div timebase',
                      testPoints: [
                        { point: 'RF Input Pin 1', probeConnection: 'Ch1 on Pin 1', expectedValue: '10.000 MHz carrier' },
                        { point: 'LO Input Pin 6', probeConnection: 'Ch2 on Pin 6', expectedValue: '10.455 MHz local oscillator' },
                        { point: 'Mixer Output Pin 4', probeConnection: 'Ch1 on Output after filter', expectedValue: '455.0 kHz intermediate frequency' }
                      ],
                      abnormalReadingNotes: 'If output contains 10.0 MHz bleed-through, verify balanced input termination on Pin 2 to maximize mixer carrier rejection.'
                    },
                    troubleshootIt: {
                      symptom: 'Receiver picks up two different stations at the same dial setting (Image Frequency Interference)',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Calculate the image frequency: f_image = f_RF + 2 * f_IF (or f_RF - 2 * f_IF). Is a strong transmitter operating at that frequency?', yesNext: 'Tighten the front-end RF preselector filter before the mixer to reject the image frequency', noNext: 'Proceed to step 2' },
                        { stepNumber: 2, checkDescription: 'Consider upgrading to a higher intermediate frequency (e.g. 10.7 MHz instead of 455 kHz) to push the image frequency further away from the desired signal.', yesNext: 'Redesign with higher first IF', noNext: 'Implement an Image-Reject (Hartley or Weaver) architecture' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'Instead of trying to tune a tricky filter across hundreds of radio stations, a superheterodyne mixes incoming radio signals with an internal oscillator so every station gets shifted down to the exact same frequency for crystal-clear listening.',
                      level2Engineering: 'Mixing is mathematical multiplication: cos(ω1*t) * cos(ω2*t) = 0.5 * [ cos((ω1 - ω2)*t) + cos((ω1 + ω2)*t) ]. The mixer generates sum (f_RF + f_LO) and difference (|f_RF - f_LO|) frequencies. The IF bandpass filter discards the sum and passes only the difference.',
                      level3Physics: 'The Gilbert cell mixer uses differential cross-coupled BJT pairs driven into switching mode by the large local oscillator signal. This commutates the RF input collector currents back and forth across the output load resistors, effectively multiplying the input voltage by an ideal ±1 square wave.',
                      level4Math: 'Image frequency problem: for high-side injection (f_LO = f_RF + f_IF), an unwanted signal at f_image = f_RF + 2*f_IF also mixes down to |f_image - f_LO| = |(f_RF + 2*f_IF) - (f_RF + f_IF)| = f_IF! The Image Rejection Ratio (IRR) is determined entirely by the selectivity of the RF front-end filter prior to the mixer.',
                      level5Research: 'Modern Software Defined Radios (SDRs) like the AD9361 utilize Direct Conversion (Zero-IF) architectures with quadrature I/Q mixers to mix RF directly down to DC (0 Hz), digitizing I and Q channels with dual ADCs and performing image rejection, filtering, and demodulation entirely in digital DSP firmware.'
                    },
                    punjabiGuide: {
                      technicalTerm: 'Superheterodyne Receiver (ਸੁਪਰਹੈਟਰੋਡਾਈਨ ਰਿਸੀਵਰ)',
                      simpleEnglish: 'A radio architecture that shifts received frequencies to a fixed intermediate frequency for easy filtering.',
                      punjabiText: 'ਸੁਪਰਹੈਟਰੋਡਾਈਨ (Superheterodyne) ਦੁਨੀਆ ਦਾ ਸਭ ਤੋਂ ਕਾਮਯਾਬ ਰੇਡੀਓ ਸਰਕਟ ਹੈ। ਹਵਾ ਵਿੱਚੋਂ ਆਉਣ ਵਾਲੇ ਹਰ ਸਟੇਸ਼ਨ (ਜਿਵੇਂ 92.7 MHz, 98.3 MHz) ਨੂੰ ਇੱਕ ਅੰਦਰੂਨੀ ਆਸੀਲੇਟਰ ਨਾਲ ਗੁਣਾ ਕਰਕੇ ਹਮੇਸ਼ਾ ਇੱਕੋ ਪੱਕੀ ਫ੍ਰੀਕੁਐਂਸੀ (ਜਿਵੇਂ 10.7 MHz) ਵਿੱਚ ਬਦਲ ਲਿਆ ਜਾਂਦਾ ਹੈ। ਇਸ ਨਾਲ ਰੇਡੀਓ ਦੀ ਆਵਾਜ਼ ਬਹੁਤ ਸਾਫ਼ ਆਉਂਦੀ ਹੈ।',
                      practicalExample: 'ਤੁਹਾਡੀ ਕਾਰ ਦਾ ਐੱਫ.ਐੱਮ (FM) ਰੇਡੀਓ, ਵਾਕੀ-ਟਾਕੀ, ਜਾਂ ਹਵਾਈ ਜਹਾਜ਼ਾਂ ਦੇ ਸੰਚਾਰ ਰਿਸੀਵਰ।',
                      technicalInterpretation: 'ਮਿਕਸਰ (Mixer) ਗਣਿਤ ਦੇ ਗੁਣਨਫਲ ਵਾਂਗ ਕੰਮ ਕਰਦਾ ਹੈ: f_IF = |f_LO - f_RF|। ਇਸ ਨਾਲ ਇੱਕੋ ਫਿਲਟਰ ਨਾਲ ਸਾਰੇ ਸਟੇਸ਼ਨ ਸਾਫ਼ ਸੁਣਾਈ ਦਿੰਦੇ ਹਨ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-comm-1',
                        question: 'An AM superheterodyne radio uses an Intermediate Frequency (IF) of 455 kHz and high-side LO injection. If you tune the radio to receive an AM station at 1000 kHz, what is the image frequency that must be rejected by the antenna filter?',
                        options: [
                          '1455 kHz',
                          '545 kHz',
                          '1910 kHz',
                          '2000 kHz'
                        ],
                        correctIndex: 2,
                        explanation: 'For high-side injection, f_LO = f_RF + f_IF = 1000 + 455 = 1455 kHz. The image frequency is f_image = f_LO + f_IF = f_RF + 2*f_IF = 1000 + 2*(455) = 1910 kHz.',
                        difficulty: 'HARD'
                      }
                    ],
                    oneLineRevisionNote: 'Superheterodyne downconverts variable RF to a fixed IF (f_IF = |f_RF - f_LO|) for superior selectivity and constant filter bandwidth.'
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
  // 14 SEMICONDUCTOR PHYSICS & DEVICES
  // ==========================================
  {
    id: 'folder-14-semiconductor-physics',
    folderNumber: 14,
    folderCode: '14',
    title: 'Semiconductor Physics & Devices',
    description: 'Silicon crystal lattices, energy band diagrams (conduction band, valence band, bandgap Eg), Fermi-Dirac statistics, intrinsic vs extrinsic doping, carrier drift & diffusion, Einstein relation, PN junction depletion electrostatics, and Poisson’s equation.',
    level: 'LEVEL 4 — ADVANCED',
    levelNumber: 4,
    iconName: 'Atom',
    estimatedHours: 45,
    prerequisites: ['01 Electronics Foundations', '02 Basic Components', '04 Analog Electronics'],
    prerequisiteFolderIds: ['folder-01-foundations', 'folder-02-basic-components', 'folder-04-analog-electronics'],
    relatedComponents: ['Silicon Wafers', 'Point-Contact Diodes', 'Varactor Diodes', 'Zener Diodes'],
    relatedBooks: [
      {
        bookId: 'the-art-of-electronics',
        title: 'The Art of Electronics (3rd Ed.)',
        author: 'Paul Horowitz & Winfield Hill',
        relevanceNote: 'Chapter 2 & 3: Semiconductor Theory (Ebers-Moll equation, Shockley diode model)',
        isVerified: true
      },
      {
        bookId: 'practical-electronics-inventors',
        title: 'Practical Electronics for Inventors (4th Ed.)',
        author: 'Paul Scherz & Simon Monk',
        relevanceNote: 'Chapter 4: Semiconductors (Silicon atoms, Doping, PN Junction Physics)',
        isVerified: true
      }
    ],
    calculators: [
      { formulaId: 'thermal_voltage', name: 'Thermal Voltage (Vt = kT / q)', equation: 'Vt = (k * T) / q', description: 'Calculates thermal voltage at operating temperature (25.85 mV at 300K)' }
    ],
    workbenchPresets: [
      { presetId: 'diode-rectifier-dc', name: 'Shockley Diode I-V Exponential Characteristic', category: 'Semiconductor Analysis', description: 'Simulate I = Is * (e^(Vd/nVt) - 1) across temperature' }
    ],
    labs: [
      {
        id: 'lab-14-diode-tempco',
        folderId: 'folder-14-semiconductor-physics',
        title: 'Lab 14.1: Measuring the Negative Temperature Coefficient of a Silicon PN Junction (-2 mV/°C)',
        objective: 'Drive a constant 1.0 mA forward current through a 1N4148 silicon diode, heat it gently from 25°C to 75°C, measure the change in forward voltage Vf, and extract the temperature coefficient.',
        equipment: ['DMM (6.5 digit if available, or standard high-resolution DMM)', 'Soldering iron or hot air gun / freeze spray', 'Type-K Thermocouple thermometer'],
        components: ['1N4148 Silicon Diode', '9V Battery', '8.2 kΩ Resistor (for ~1mA constant current)'],
        safetyWarnings: ['Do not touch the diode with bare fingers when hot; do not exceed 100°C to avoid melting solder.'],
        procedureSteps: [
          '1. Connect 1N4148 diode in series with 8.2 kΩ resistor across 9V battery (If ≈ 1.0 mA).',
          '2. Measure baseline forward voltage at room temperature (25°C): typically ~650 mV.',
          '3. Gently warm diode body while measuring temperature with thermocouple.',
          '4. Record Vf at 50°C: Vf drops to ~600 mV.',
          '5. Calculate slope: ΔVf / ΔT ≈ -2.0 mV / °C.'
        ],
        expectedObservations: 'Forward voltage drops by approximately 2 mV for every 1°C increase in temperature because intrinsic carrier concentration ni increases exponentially.',
        status: 'AVAILABLE'
      }
    ],
    projects: [
      {
        id: 'proj-14-ptat-temp-sensor',
        folderId: 'folder-14-semiconductor-physics',
        title: 'Project 14: Discrete Proportional-To-Absolute-Temperature (PTAT) Bandgap Sensor',
        level: 'Advanced',
        description: 'Build a precision analog thermometer circuit based on the difference in base-emitter voltages (ΔVbe) of two matched 2N3904 BJTs running at a 10:1 collector current ratio.',
        specifications: ['Output voltage: exactly 10.0 mV per Kelvin (e.g. 2.98V at 25°C = 298.15 K)', 'Accuracy: ± 1°C from 0°C to 100°C', 'Based on fundamental thermal voltage Vt = kT/q'],
        schematicConcept: 'Matched dual NPN pair -> Current sources with 10:1 ratio -> Differential difference amplifier extracting ΔVbe = (kT/q) * ln(10) -> Scaling amplifier.',
        billOfMaterials: ['Matched pair 2N3904 or MAT02', 'Precision 0.1% metal film resistors', 'OP07 ultra-low offset op-amp', 'Trim potentiometer'],
        status: 'AVAILABLE',
        estimatedHours: 8
      }
    ],
    modules: [
      {
        id: 'mod-14-01-pn-junction-physics',
        folderId: 'folder-14-semiconductor-physics',
        moduleNumber: 1,
        title: 'The PN Junction: Depletion Region & Built-in Potential',
        description: 'How bringing p-type and n-type silicon together creates a built-in electric field, energy band bending, and diffusion barriers.',
        chapters: [
          {
            id: 'ch-14-01-01-depletion-physics',
            moduleId: 'mod-14-01-pn-junction-physics',
            folderId: 'folder-14-semiconductor-physics',
            chapterNumber: 1,
            title: 'Depletion Layer & Built-in Potential',
            description: 'Diffusion of majority carriers, exposed uncompensated donor/acceptor ions, and equilibrium.',
            topics: [
              {
                id: 'top-14-01-01-01-shockley-model',
                chapterId: 'ch-14-01-01-depletion-physics',
                moduleId: 'mod-14-01-pn-junction-physics',
                folderId: 'folder-14-semiconductor-physics',
                topicNumber: 1,
                title: 'The Shockley Diode Equation & Built-in Barrier',
                description: 'Understand the exponential I-V curve and thermal voltage Vt = kT/q.',
                lessons: [
                  {
                    id: 'lesson-14-pn-junction-barrier',
                    topicId: 'top-14-01-01-01-shockley-model',
                    chapterId: 'ch-14-01-01-depletion-physics',
                    moduleId: 'mod-14-01-pn-junction-physics',
                    folderId: 'folder-14-semiconductor-physics',
                    lessonNumber: 1,
                    title: 'Why a Silicon Diode Requires 0.7V: Built-in Potential and Band Bending',
                    shortDescription: 'Discover the microscopic atomic reason behind the 0.7V diode forward drop: why exposed ions create an electrostatic wall that electrons must climb.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 30,
                    prerequisites: ['01 Electronics Foundations', '02 Basic Components'],
                    keyComponents: ['1N4148 Silicon Diode', '1N5819 Schottky Diode', 'DMM with Diode Check'],
                    whatIsIt: 'When p-type and n-type silicon meet, free electrons and holes diffuse across the junction and recombine, leaving behind fixed uncompensated charged ions. This creates a "depletion region" with an internal built-in electric field of approximately 0.7V in silicon.',
                    whyDoWeNeedIt: 'Understanding the built-in barrier explains why diodes conduct in only one direction, why transistors require 0.6V-0.7V Vbe to turn on, and why Schottky diodes have lower 0.3V drops.',
                    physicalIntuition: 'Think of an uphill ramp: electrons cannot roll up the hill by themselves. Applying external forward voltage lowers the height of the hill until electrons easily flood across.',
                    realWorldAnalogy: 'A one-way turnstile at a subway station with a heavy spring: you must push with at least a certain force (0.7V) to overcome the spring and pass through.',
                    realWorldApplication: 'Bandgap reference voltage sources (1.205V in every microchip), solar cells, photodiodes, light emitting diodes (LEDs).',
                    calculatorRef: {
                      formulaId: 'thermal_voltage',
                      name: 'Thermal Voltage',
                      equation: 'Vt = (k * T) / q',
                      description: 'Calculate 25.85 mV thermal scale factor at 300K.'
                    },
                    workbenchRef: {
                      presetId: 'diode-rectifier-dc',
                      name: 'Shockley Diode I-V Curve',
                      category: 'Semiconductor Analysis',
                      description: 'Simulate forward conduction barrier and reverse saturation current.'
                    },
                    visualDiagram: {
                      type: 'physical',
                      title: 'PN Junction Depletion Region and Built-in Electric Field',
                      description: 'Fixed negative acceptor ions (left) and positive donor ions (right) form an electric field E pointing from N to P.',
                      asciiArt: `  [ P-type: Holes (+) ]     |  DEPLETION REGION  |     [ N-type: Electrons (-) ]
  Fixed Acceptors (-)       |  [- - - - | + + + +] |     Fixed Donors (+)
  Mobile Holes (+ +)        |  (No free carriers)|     Mobile Electrons (- -)
                            |                    |
                            |<--- E-Field -------|
                            |   Built-in V0 ≈ 0.7V|
  
  Forward Bias (+ on P, - on N) compresses depletion width and flattens the barrier!`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f14-v-pn-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'The junction itself: ions, field and the bent bands',
                        caption: 'Why 0.7 V exists, drawn two ways. Top: where P meets N, diffused carriers recombine and leave fixed negative acceptor ions on the P side and fixed positive donor ions on the N side of a carrier-free depletion region; their field points from N to P and its built-in potential is V0 ≈ 0.7 V in silicon. Bottom: the same fact as band bending — the conduction band steps up by q·V0 across the junction, so N-side electrons face an uphill climb thermal energy almost never makes. V0 = (kT/q)·ln(Na·Nd/ni²) with ni ≈ 1.5×10¹⁰ cm⁻³ and Vt = kT/q ≈ 25.85 mV at 300 K.',
                        primary: true,
                        diagramId: 'syl-f14-d-pn-junction'
                      },
                      {
                        id: 'syl-f14-v-pn-bias',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'Forward bias flattens the hill — then current explodes',
                        caption: 'Apply + to P and − to N and the barrier falls to q·(V0 − Vd) while the depletion width narrows by W = √([2ε_si/q]·[1/Na + 1/Nd]·(V0 − V_bias)): current floods across. From there the Shockley law I = Is·(e^(Vd/(n·Vt)) − 1), Is ≈ 10⁻¹⁴ A, rules — every extra 60 mV multiplies current tenfold. The DMM table is the same wall at bench scale: silicon 0.62–0.68 V, Schottky 0.25–0.35 V, germanium ≈ 0.25 V at ~1 mA — typical bench readings at the DMM\'s diode-test current, not datasheet guarantees (manufacturer sheets guarantee only maxima at higher currents: 1N4148 V_F ≤ 1.0 V at 10 mA; 1N5819 V_F ≤ 0.6 V at 1 A; the 1N34A is specified only as V_F ≤ 1.0 V at 5 mA, so ≈0.25 V is a typical observation for a healthy part, not a guaranteed limit); a 1.1 V reading at high current is bulk resistance (Vf = V_junction + I·R_bulk), not a taller wall.',
                        diagramId: 'syl-f14-p-pn-barrier-bias'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: 'Silicon Diode', value: '1N4148' },
                        { name: 'Schottky Diode', value: '1N5819' },
                        { name: 'Germanium Diode', value: '1N34A' },
                        { name: 'Digital Multimeter', value: 'Diode Test Mode' }
                      ],
                      schematicAscii: `  DMM (+) Red Probe ---->|---- DMM (-) Black Probe
                       (Diode Under Test)`,
                      wiringSteps: [
                        'Turn DMM dial to Diode Test mode (displays forward voltage in Volts).',
                        'Connect Red probe to Anode and Black to Cathode (striped end) of 1N4148: reads ~0.65V.',
                        'Test Schottky 1N5819: reads ~0.25V to 0.35V.',
                        'Test Germanium 1N34A: reads ~0.25V.',
                        'Reverse probes: all read "OL" (Overload / infinite resistance).'
                      ],
                      powerSupply: 'DMM Internal 1mA Test Source',
                      safetyNotes: ['Diode test mode applies ~2V open-circuit voltage; ensure power is removed from circuit before measuring.']
                    },
                    measureIt: {
                      tool: 'DMM',
                      mode: 'Diode Mode & DC Volts',
                      testPoints: [
                        { point: '1N4148 Silicon Forward Drop at 1mA', probeConnection: 'Red on Anode, Black on Cathode', expectedValue: '0.62 V to 0.68 V' },
                        { point: '1N5819 Schottky Forward Drop at 1mA', probeConnection: 'Red on Anode, Black on Cathode', expectedValue: '0.25 V to 0.35 V' },
                        { point: 'Reverse Bias (any diode)', probeConnection: 'Red on Cathode, Black on Anode', expectedValue: 'OL (Open Loop / Infinite)' }
                      ],
                      abnormalReadingNotes: 'If a diode reads 0.00V in both directions, it has suffered dielectric breakdown and is shorted internally. If it reads OL in both directions, the bonding wire has burned open. All three forward-drop ranges in this lesson are typical bench expectations at the DMM\'s ~1 mA diode-test current, not datasheet limits.'
                    },
                    troubleshootIt: {
                      symptom: 'Diode forward voltage is measured at 1.1V instead of 0.7V in a high-current circuit',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Check circuit current. Is current high (> 500 mA)?', yesNext: 'Higher voltage drop is normal due to bulk semiconductor parasitic series resistance (Vf = V_junction + I * R_bulk)', noNext: 'Proceed to step 2' },
                        { stepNumber: 2, checkDescription: 'Is the diode an ultra-fast recovery silicon diode or LED?', yesNext: 'Fast diodes have higher Vf; LEDs have 1.8V to 3.2V bandgap drop', noNext: 'Verify diode part number' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'Inside a silicon chip, a natural barrier stops electricity like a dam. It takes about 0.7 Volts of push to lower the dam so electricity can flow forward.',
                      level2Engineering: 'The Shockley diode equation: I = Is * (e^(Vd / (n * Vt)) - 1), where Is is reverse saturation current (~10⁻¹⁴ A for small silicon diodes), n is ideality factor (1 to 2), and Vt = kT/q ≈ 25.85 mV at 25°C. At forward bias, current increases by 10x for every 60 mV increase in Vd.',
                      level3Physics: 'Built-in potential V0 = (kT / q) * ln( (Na * Nd) / ni² ), where Na and Nd are acceptor and donor doping concentrations and ni is the intrinsic carrier concentration (~1.5 × 10¹⁰ cm⁻³ in silicon at 300K). Poisson’s equation d²V/dx² = -ρ(x) / ε_si determines the triangular electric field profile.',
                      level4Math: 'Depletion layer width W = sqrt( [ 2 * ε_si / q ] * [ 1/Na + 1/Nd ] * (V0 - V_bias) ). Junction capacitance Cj = ε_si * A / W. Under reverse bias, as V_bias becomes more negative, W widens and capacitance Cj decreases, forming a voltage-variable capacitor (varactor diode).',
                      level5Research: 'Gallium Nitride (GaN) and Silicon Carbide (SiC) wide-bandgap semiconductors possess bandgaps 3x wider than silicon (3.4 eV vs 1.12 eV) and critical breakdown fields 10x higher (3.3 MV/cm vs 0.3 MV/cm), enabling high-voltage power devices with wafer-thin drift regions and 100x lower on-resistance.'
                    },
                    punjabiGuide: {
                      technicalTerm: 'PN Junction & Built-in Potential (ਪੀ-ਐੱਨ ਜੰਕਸ਼ਨ ਅਤੇ ਬਿਲਟ-ਇਨ ਵੋਲਟੇਜ)',
                      simpleEnglish: 'Why silicon diodes have a natural 0.7V barrier that blocks current until overcome.',
                      punjabiText: 'ਜਦੋਂ ਪੀ-ਟਾਈਪ ਅਤੇ ਐੱਨ-ਟਾਈਪ ਸਿਲੀਕਾਨ ਆਪਸ ਵਿੱਚ ਜੁੜਦੇ ਹਨ, ਤਾਂ ਵਿਚਕਾਰਲੇ ਹਿੱਸੇ ਵਿੱਚ ਇੱਕ ਕੁਦਰਤੀ ਬਿਜਲਈ ਕੰਧ ਬਣ ਜਾਂਦੀ ਹੈ ਜਿਸਨੂੰ ਡਿਪਲੀਸ਼ਨ ਰੀਜਨ (Depletion Region) ਕਹਿੰਦੇ ਹਨ। ਇਸ ਕੰਧ ਨੂੰ ਪਾਰ ਕਰਨ ਲਈ ਘੱਟੋ-ਘੱਟ 0.7V ਦਾ ਧੱਕਾ ਦੇਣਾ ਪੈਂਦਾ ਹੈ। ਇਸੇ ਲਈ ਸਿਲੀਕਾਨ ਡਾਇਓਡ 0.7V ਤੋਂ ਪਹਿਲਾਂ ਚਾਲੂ ਨਹੀਂ ਹੁੰਦਾ।',
                      practicalExample: 'ਨਹਿਰ ਦੇ ਪਾਣੀ ਦਾ ਬੰਨ੍ਹ: ਜਦੋਂ ਤੱਕ ਪਾਣੀ ਬੰਨ੍ਹ ਦੀ ਉਚਾਈ (0.7V) ਤੋਂ ਉੱਪਰ ਨਹੀਂ ਆਉਂਦਾ, ਪਾਣੀ ਅੱਗੇ ਨਹੀਂ ਵਗਦਾ।',
                      technicalInterpretation: 'ਸ਼ਾਕਲੇ ਸਮੀਕਰਨ (Shockley Equation) ਅਨੁਸਾਰ ਤਾਪਮਾਨ ਵਧਣ ਤੇ ਇਹ ਵੋਲਟੇਜ ਡ੍ਰੌਪ ਲਗਭਗ 2 ਮਿਲੀਵੋਲਟ ਪ੍ਰਤੀ ਡਿਗਰੀ ਸੈਲਸੀਅਸ (-2 mV/°C) ਘਟਦਾ ਹੈ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-semi-1',
                        question: 'At room temperature (300 K), what is the approximate value of the fundamental thermal voltage Vt = kT / q used in the Shockley diode equation?',
                        options: [
                          '0.70 V',
                          '25.85 mV',
                          '1.12 V',
                          '100.0 mV'
                        ],
                        correctIndex: 1,
                        explanation: 'Vt = (1.3806e-23 J/K * 300 K) / 1.6022e-19 C ≈ 0.02585 V = 25.85 mV.',
                        difficulty: 'MEDIUM'
                      }
                    ],
                    oneLineRevisionNote: 'The 0.7V silicon barrier arises from the uncompensated ions in the depletion layer: V0 = (kT/q) ln(Na Nd / ni²).'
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
  // 15 IC DESIGN & VLSI
  // ==========================================
  {
    id: 'folder-15-ic-design-vlsi',
    folderNumber: 15,
    folderCode: '15',
    title: 'IC Design & VLSI',
    description: 'CMOS physical design, stick diagrams, design rule checking (DRC), layout versus schematic (LVS), standard cell libraries, Static Timing Analysis (STA), clock tree synthesis, parasitic RC extraction, and ASIC tapeout workflows.',
    level: 'LEVEL 5 — PROFESSIONAL',
    levelNumber: 5,
    iconName: 'Cpu',
    estimatedHours: 50,
    prerequisites: ['01 Electronics Foundations', '07 Digital Electronics', '14 Semiconductor Physics & Devices'],
    prerequisiteFolderIds: ['folder-01-foundations', 'folder-07-digital-electronics', 'folder-14-semiconductor-physics'],
    relatedComponents: ['Open-Source SkyWater 130nm PDK', 'MOSIS IC Test Chips', 'Standard Cell Inverter Layouts'],
    relatedBooks: [
      {
        bookId: 'the-art-of-electronics',
        title: 'The Art of Electronics (3rd Ed.)',
        author: 'Paul Horowitz & Winfield Hill',
        relevanceNote: 'Chapter 11 & 12: Integrated Circuit Technology & High-Speed Logic Timing',
        isVerified: true
      }
    ],
    calculators: [
      { formulaId: 'propagation_delay', name: 'Inverter Propagation Delay & RC Fanout', equation: 'tp = 0.69 * R_eff * C_load', description: 'Calculates digital gate switching delay' }
    ],
    workbenchPresets: [
      { presetId: 'rc-transient-curve', name: 'CMOS Inverter Dynamic Switching & Parasitics', category: 'Transient Analysis', description: 'Model gate capacitance charging through PMOS/NMOS channel resistance' }
    ],
    labs: [
      {
        id: 'lab-15-skywater-inverter',
        folderId: 'folder-15-ic-design-vlsi',
        title: 'Lab 15.1: CMOS Inverter Layout and DRC Verification in Open-Source Magic/KLayout',
        objective: 'Create a minimum-geometry CMOS inverter layout using the open-source SkyWater 130nm PDK, verify Design Rule Checks (DRC), and perform parasitic RC extraction.',
        equipment: ['Linux Workstation with KLayout or Magic VLSI CAD software', 'SkyWater 130nm PDK files'],
        components: ['N-well layer', 'Diff layer', 'Poly gate layer', 'Metal 1 contact layer'],
        safetyWarnings: ['Ensure CAD grid snapping is set to manufacturing lambda (0.005 µm) to avoid non-manufacturable off-grid layout fractures.'],
        procedureSteps: [
          '1. Draw N-well and P-substrate active diffusion regions.',
          '2. Route continuous polysilicon gate across both N and P diffusions to form self-aligned PMOS and NMOS channels.',
          '3. Add Metal 1 VDD and GND power rails.',
          '4. Run DRC (Design Rule Check): verify zero spacing violations (e.g. poly-to-contact, well-to-well).',
          '5. Extract SPICE netlist with parasitics and simulate propagation delay in ngspice.'
        ],
        expectedObservations: 'Extracted netlist shows ~35 ps rise time and ~28 ps fall time under 10 fF load capacitance.',
        status: 'AVAILABLE'
      }
    ],
    projects: [
      {
        id: 'proj-15-tiny-tapeout-asic',
        folderId: 'folder-15-ic-design-vlsi',
        title: 'Project 15: 8-Bit Hardware Pseudo-Random Number Generator ASIC for Tiny Tapeout',
        level: 'Professional',
        description: 'Design, synthesize, place-and-route, and sign off an 8-bit Linear Feedback Shift Register (LFSR) digital ASIC macro targeting the Efabless / SkyWater 130nm shuttle via the open-source OpenLane toolflow.',
        specifications: ['Die area: 100 µm × 160 µm (Tiny Tapeout tile)', 'Clock frequency: > 50 MHz', 'Zero DRC/LVS violations and zero timing violations at worst-case slow-slow corner (125°C, 1.62V)'],
        schematicConcept: 'Verilog RTL -> Yosys synthesis -> OpenROAD floorplanning & placement -> CTS -> Routing -> Magic DRC/LVS -> GDSII output.',
        billOfMaterials: ['Verilog RTL source', 'OpenLane configuration script', 'SkyWater 130nm standard cell library'],
        status: 'AVAILABLE',
        estimatedHours: 16
      }
    ],
    modules: [
      {
        id: 'mod-15-01-cmos-vlsi-layout',
        folderId: 'folder-15-ic-design-vlsi',
        moduleNumber: 1,
        title: 'CMOS Inverter Physical Layout & Stick Diagrams',
        description: 'How transistors are physically printed on silicon wafers: diffusion, polysilicon gates, metal routing layers, and design rules.',
        chapters: [
          {
            id: 'ch-15-01-01-inverter-layout',
            moduleId: 'mod-15-01-cmos-vlsi-layout',
            folderId: 'folder-15-ic-design-vlsi',
            chapterNumber: 1,
            title: 'Physical Design of the CMOS Inverter',
            description: 'The atom of digital chips: sizing PMOS vs NMOS for symmetric drive strength.',
            topics: [
              {
                id: 'top-15-01-01-01-sizing-drc',
                chapterId: 'ch-15-01-01-inverter-layout',
                moduleId: 'mod-15-01-cmos-vlsi-layout',
                folderId: 'folder-15-ic-design-vlsi',
                topicNumber: 1,
                title: 'Transistor Sizing (W/L) and Mobility Matching',
                description: 'Why PMOS must be 2x to 3x wider than NMOS for symmetric rise and fall times.',
                lessons: [
                  {
                    id: 'lesson-15-cmos-sizing-ratio',
                    topicId: 'top-15-01-01-01-sizing-drc',
                    chapterId: 'ch-15-01-01-inverter-layout',
                    moduleId: 'mod-15-01-cmos-vlsi-layout',
                    folderId: 'folder-15-ic-design-vlsi',
                    lessonNumber: 1,
                    title: 'Why PMOS Transistors Must Be Twice as Wide as NMOS in Chip Design',
                    shortDescription: 'Discover why silicon chip layout designers make pull-up PMOS transistors 2 to 3 times wider than pull-down NMOS: hole mobility vs electron mobility.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 30,
                    prerequisites: ['07 Digital Electronics', '14 Semiconductor Physics & Devices'],
                    keyComponents: ['CMOS Silicon Wafer', 'KLayout CAD', 'SkyWater 130nm PDK'],
                    whatIsIt: 'In a standard CMOS digital inverter, the pull-up PMOS transistor is fabricated with a channel width (W_p) approximately 2 to 3 times larger than the pull-down NMOS transistor (W_n) to achieve equal rise and fall switching times (t_rise ≈ t_fall).',
                    whyDoWeNeedIt: 'If PMOS and NMOS were drawn identical in size, the rising edge would be nearly 3 times slower than the falling edge, skewing clock duty cycles and severely degrading the noise margin.',
                    physicalIntuition: 'Think of running through water versus running through air: electrons move effortlessly (high mobility), while holes (missing electrons in the crystal) struggle through with high effective mass (low mobility). To pump the same current, the hole pipe must be much wider.',
                    realWorldAnalogy: 'Two water pipes filling and draining a tank: if the fill pipe has high friction, it must be made twice as wide in diameter as the smooth drain pipe to fill and drain at the same speed.',
                    realWorldApplication: 'Standard cell logic gates in every Intel, AMD, Apple M-series, and Qualcomm processor on Earth.',
                    visualDiagram: {
                      type: 'physical',
                      title: 'CMOS Inverter Physical Cross-Section and Sizing Ratio',
                      description: 'Top PMOS in N-well with W_p = 2 * W_n. Polysilicon gate crosses both channels simultaneously.',
                      asciiArt: `  (+ VDD Rail) -----------------------+
                                      |
                     [ Source: P+ ]   |
  Input Gate ===> [ Poly Gate (W_p = 2 µm) ]  PMOS Transistor (Hole current)
                     [ Drain:  P+ ]   |
                                      +-----> Output Node (C_load)
                     [ Drain:  N+ ]   |
  Input Gate ===> [ Poly Gate (W_n = 1 µm) ]  NMOS Transistor (Electron current)
                     [ Source: N+ ]   |
                                      |
  (GND Rail) -------------------------+`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f15-v-cmos-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'The inverter layout: one gate, two widths',
                        caption: 'The lesson’s SkyWater 130 nm layout pass drawn properly: the PMOS sits in its 2.0 µm × 2.0 µm N-well with P-diffusion width Wp = 1.0 µm, the NMOS sits on the P-substrate with N-diffusion width Wn = 0.42 µm — a ratio of ≈ 2.4 — and one continuous polysilicon gate of length L = 0.15 µm crosses both. The width pays a physics debt: µn ≈ 1400 cm²/(V·s) against µp ≈ 450 cm²/(V·s) are bulk silicon values (bulk ratio ≈ 3.1); the effective channel (surface) mobilities in a MOSFET are lower, ≈500 against ≈200 cm²/(V·s), giving the ≈ 2.5 sizing ratio used in practice, so equal channel resistance R_ch = 1/[µ·Cox·(W/L)·(Vgs − Vth)] demands (W/L)p = (µn/µp)·(W/L)n. The lesson’s simplified sketch states the same rule as Wp = 2 µm vs Wn = 1 µm — a round-number illustration (ratio 2.0); the layout pair above (1.0 µm / 0.42 µm, ratio ≈ 2.4) is the actual sized design used in Build It and Measure It. One rule, two presentations, not two designs.',
                        primary: true,
                        diagramId: 'syl-f15-d-cmos-sizing'
                      },
                      {
                        id: 'syl-f15-v-cmos-edges',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'What the width buys: rise and fall in step',
                        caption: 'The payoff, in the lesson’s own simulation numbers. Sized PMOS: rise ≈ 35 ps, fall ≈ 34 ps — symmetric, with the switching threshold at Vdd/2 and both noise margins equal (the folder lab’s extraction reads ≈ 35 ps / ≈ 28 ps under its stated 10 fF load — a different load condition from the simulation pair above, which is why the fall time differs; it is the same sized inverter, not a second design). Undersized PMOS: the lesson’s abnormal reading — a ≈ 90 ps rise against a ≈ 30 ps fall — which drags the threshold below Vdd/2, skews duty cycles and degrades noise margin. Delay itself scales as tp = 0.69·R_eff·C_load; width is how R_eff is bought down.',
                        diagramId: 'syl-f15-p-cmos-edges'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: 'SkyWater 130nm Open PDK', value: 'PDK files' },
                        { name: 'Open-Source CAD Tool', value: 'Magic VLSI or KLayout' }
                      ],
                      schematicAscii: `  Layout Layers:
  1. N-Well box for PMOS
  2. Active diffusion: P-diff (top, width 1.0µm), N-diff (bottom, width 0.42µm)
  3. Vertical Polysilicon line crossing both diffusions (length 0.15µm)
  4. Metal 1 contacts to VDD, GND, In, Out`,
                      wiringSteps: [
                        'Open layout editor with 130nm technology file loaded.',
                        'Draw N-Well box: 2.0 µm × 2.0 µm.',
                        'Place P-diffusion strip inside N-Well with width W_p = 1.0 µm.',
                        'Place N-diffusion strip on P-substrate with width W_n = 0.42 µm (Ratio W_p/W_n ≈ 2.4).',
                        'Draw continuous Polysilicon strip through both gates with length L = 0.15 µm.',
                        'Place contacts and run DRC check: verify zero errors.'
                      ],
                      powerSupply: '1.8V Core VDD',
                      safetyNotes: ['Never place well contacts too far from transistors; substrate resistance can trigger destructive CMOS Latch-Up!']
                    },
                    measureIt: {
                      tool: 'SPICE Simulator (ngspice)',
                      mode: 'Transient Simulation (0 to 1 ns)',
                      testPoints: [
                        { point: 'Output Rise Time (10% to 90%)', probeConnection: 'V(out) rising', expectedValue: '35 ps' },
                        { point: 'Output Fall Time (90% to 10%)', probeConnection: 'V(out) falling', expectedValue: '34 ps (Perfect symmetry!)' }
                      ],
                      abnormalReadingNotes: 'If rise time is 90 ps while fall time is 30 ps, the PMOS width is undersized, skewing logic switching threshold below Vdd/2.'
                    },
                    troubleshootIt: {
                      symptom: 'Layout Versus Schematic (LVS) check fails with "Unmatched Net: Substrate / Well"',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Did you place N-well tie contacts (connected to VDD) and P-substrate tap contacts (connected to GND)?', yesNext: 'Proceed to step 2', noNext: 'Add tap cells or substrate ties to connect body terminals properly' },
                        { stepNumber: 2, checkDescription: 'Are contact holes cut through to diffusion and overlapping metal by at least 1 design grid?', yesNext: 'Check for net naming typos in schematic or layout', noNext: 'Enlarge metal overlap of contacts per DRC rules' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'In computer chips, pulling electricity up to 1 is harder than pulling it down to 0. Designers make the top switch twice as wide so 1s and 0s flip at the same speed.',
                      level2Engineering: 'Channel resistance R_ch = 1 / [ µ * Cox * (W/L) * (Vgs - Vth) ]. Electron mobility in silicon µn ≈ 1400 cm²/(V·s), while hole mobility µp ≈ 450 cm²/(V·s) — those are bulk low-field values, whose ratio is ≈ 3.1. In a MOSFET channel the effective surface mobilities are lower (≈500 vs ≈200 cm²/(V·s)), giving the ≈ 2.5 mobility ratio that sizing practice uses. To balance on-resistance Rn = Rp, we must set (W/L)p = (µn / µp) * (W/L)n.',
                      level3Physics: 'The difference in mobility originates in the electronic band structure of silicon. Electrons reside in the six conduction band ellipsoidal valleys with low effective transverse mass m*t ≈ 0.19 m0. Holes reside in the degenerate heavy-hole valence band with significantly larger effective mass m*hh ≈ 0.49 m0, leading to much lower scattering velocity.',
                      level4Math: 'Propagation delay tp = 0.5 * (tpHL + tpLH). Symmetric switching threshold Vm = (Vdd - |Vtp| + Vtn * sqrt(βn/βp)) / (1 + sqrt(βn/βp)). Sizing βp = βn sets Vm = Vdd / 2, maximizing both high and low noise margins equally.',
                      level5Research: 'In sub-3nm Gate-All-Around (GAA) nanosheet transistors and Complementary FETs (CFETs), designers vertically stack the PMOS nanosheet directly on top of the NMOS nanosheet on a single vertical pitch, eliminating standard cell footprint penalties and providing independent channel strain engineering for hole mobility enhancement.'
                    },
                    punjabiGuide: {
                      technicalTerm: 'CMOS Inverter Sizing (ਸੀ-ਮੌਸ ਇਨਵਰਟਰ ਸਾਈਜ਼ਿੰਗ)',
                      simpleEnglish: 'Why PMOS transistors must be made twice as wide as NMOS on silicon chips.',
                      punjabiText: 'ਸਿਲੀਕਾਨ ਚਿੱਪ ਦੇ ਅੰਦਰ ਇਲੈਕਟ੍ਰਾਨ (Electrons) ਬਹੁਤ ਤੇਜ਼ੀ ਨਾਲ ਦੌੜਦੇ ਹਨ, ਜਦਕਿ ਹੋਲਜ਼ (Holes) ਭਾਰੇ ਹੋਣ ਕਾਰਨ ਹੌਲੀ ਚੱਲਦੇ ਹਨ। ਜੇਕਰ ਅਸੀਂ ਦੋਵੇਂ ਟਰਾਂਜ਼ਿਸਟਰ ਇੱਕੋ ਜਿੱਡੇ ਬਣਾਈਏ, ਤਾਂ ਸਿਗਨਲ 1 ਬਣਨ ਵਿੱਚ 0 ਬਣਨ ਨਾਲੋਂ ਤਿੰਨ ਗੁਣਾ ਵੱਧ ਸਮਾਂ ਲਵੇਗਾ। ਇਸ ਲਈ ਚਿੱਪ ਡਿਜ਼ਾਈਨਰ PMOS ਟਰਾਂਜ਼ਿਸਟਰ ਨੂੰ NMOS ਨਾਲੋਂ ਦੁੱਗਣਾ ਚੌੜਾ ਬਣਾਉਂਦੇ ਹਨ।',
                      practicalExample: 'ਤੁਹਾਡੇ ਕੰਪਿਊਟਰ ਪ੍ਰੋਸੈਸਰ ਦੇ ਅਰਬਾਂ ਟਰਾਂਜ਼ਿਸਟਰਾਂ ਵਿੱਚ ਇਹ ਅਨੁਪਾਤ ਬਣਿਆ ਹੁੰਦਾ ਹੈ ਤਾਂ ਜੋ 3 GHz ਤੋਂ ਵੱਧ ਸਪੀਡ ਤੇ ਵੀ ਡਾਟਾ ਖਰਾਬ ਨਾ ਹੋਵੇ।',
                      technicalInterpretation: 'ਮੋਬਿਲਿਟੀ ਅਨੁਪਾਤ (Mobility Ratio µn/µp ≈ 2.5) ਕਾਰਨ ਬਰਾਬਰ ਰਾਈਜ਼ ਟਾਈਮ ਅਤੇ ਫਾਲ ਟਾਈਮ (Symmetric Rise/Fall Time) ਹਾਸਲ ਕਰਨ ਲਈ ਚੌੜਾਈ W_p = 2 × W_n ਰੱਖੀ ਜਾਂਦੀ ਹੈ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-vlsi-1',
                        question: 'Why is the electron mobility (µn) in silicon significantly higher than hole mobility (µp)?',
                        options: [
                          'Electrons carry more electric charge than holes.',
                          'Electrons have a lower effective mass in the silicon conduction band valleys compared to heavy holes in the valence band.',
                          'Holes travel through the insulating gate oxide rather than the channel.',
                          'NMOS transistors operate at higher temperatures than PMOS.'
                        ],
                        correctIndex: 1,
                        explanation: 'In the silicon crystal band structure, electrons in the conduction band have a much smaller effective mass (m* ≈ 0.19 m0) than heavy holes in the valence band (m* ≈ 0.49 m0), enabling faster drift velocity under the same electric field.',
                        difficulty: 'HARD'
                      }
                    ],
                    oneLineRevisionNote: 'PMOS width is sized 2x-3x larger than NMOS in CMOS logic to compensate for lower hole mobility (µn/µp ≈ 2.5).'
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
  // 16 PCB DESIGN & HARDWARE ENGINEERING
  // ==========================================
  {
    id: 'folder-16-pcb-hardware-design',
    folderNumber: 16,
    folderCode: '16',
    title: 'PCB Design & Hardware Engineering',
    description: 'Schematic capture, footprint creation, layer stackup architecture (4-layer, 6-layer), return current paths, continuous ground planes, high-speed differential pairs, decoupling capacitor placement, thermal relief, and manufacturing DFM (Gerber, ODB++, IPC-2221).',
    level: 'LEVEL 4 — ADVANCED',
    levelNumber: 4,
    iconName: 'Layout',
    estimatedHours: 45,
    prerequisites: ['01 Electronics Foundations', '02 Basic Components', '03 Circuit Analysis', '09 Microcontrollers & Embedded Systems'],
    prerequisiteFolderIds: ['folder-01-foundations', 'folder-02-basic-components', 'folder-03-circuit-analysis', 'folder-09-microcontrollers'],
    relatedComponents: ['SMD 0805 / 0603 / 0402 Passives', 'QFN / BGA Microcontroller ICs', 'FR4 Copper Clad Laminates', 'Thermal Interface Pads'],
    relatedBooks: [
      {
        bookId: 'the-art-of-electronics',
        title: 'The Art of Electronics (3rd Ed.)',
        author: 'Paul Horowitz & Winfield Hill',
        relevanceNote: 'Chapter 13: High-Frequency & High-Speed Techniques (Ground planes, bypass capacitors, differential traces)',
        isVerified: true
      },
      {
        bookId: 'practical-electronics-inventors',
        title: 'Practical Electronics for Inventors (4th Ed.)',
        author: 'Paul Scherz & Simon Monk',
        relevanceNote: 'Chapter 14: Hands-on Electronics (PCB Layout, Soldering, Grounding, Thermal Management)',
        isVerified: true
      }
    ],
    calculators: [
      { formulaId: 'microstrip_trace_width', name: 'Microstrip Characteristic Impedance (50 Ω Width)', equation: 'w = f(h, er, t, Zo)', description: 'Calculates required trace width for target impedance' }
    ],
    workbenchPresets: [
      { presetId: 'thevenin-norton-equiv', name: 'PCB Trace Parasitic Resistance & Inductance', category: 'DC Analysis', description: 'Analyze voltage drops and high-frequency ringing across long traces' }
    ],
    labs: [
      {
        id: 'lab-16-ground-bounce',
        folderId: 'folder-16-pcb-hardware-design',
        title: 'Lab 16.1: Demonstrating Ground Bounce and the Return Current Path',
        objective: 'Observe ground bounce and inductive V = L di/dt spikes on an oscilloscope when high-speed digital outputs switch simultaneously with and without a solid ground plane.',
        equipment: ['Fast Oscilloscope (100MHz+)', 'Breadboard vs PCB test coupon', 'Fast logic buffer (74AC244 or 74HC574)'],
        components: ['74AC244 Octal Buffer', '8x 220 Ω load resistors', '100 nF ceramic capacitor', 'Jumper wires'],
        safetyWarnings: ['Ensure scope ground spring clip is used instead of the 6-inch alligator ground lead to avoid pick-up loops.'],
        procedureSteps: [
          '1. Connect all 8 outputs of a 74AC244 buffer driving 220 Ω loads simultaneously. (Loads are 220 Ω, not 50 Ω, on purpose: at a 5 V rail each output then delivers ≈23 mA, inside the 74AC244 datasheet\'s 24 mA rated output current (Fairchild/onsemi 74AC244) — 50 Ω loads would demand ≈100 mA per output, beyond both the 24 mA rating and the ±50 mA absolute maximum.)',
          '2. Power the IC through long thin jumper wires with no ground plane.',
          '3. Probe an unswitched quiet LOW output: observe a massive 1.2V ground bounce spike on the quiet line!',
          '4. Place a 100 nF ceramic capacitor directly across pins 10 and 20 and ground through a solid copper plane.',
          '5. Ground bounce instantly drops below 100 mV.'
        ],
        expectedObservations: 'Return current flowing through high-inductance long ground wires induces a transient voltage spike V = L * (di/dt) across the entire chip ground.',
        status: 'AVAILABLE'
      }
    ],
    projects: [
      {
        id: 'proj-16-4layer-stm32-board',
        folderId: 'folder-16-pcb-hardware-design',
        title: 'Project 16: Professional 4-Layer STM32 ARM Cortex-M Development Board',
        level: 'Advanced',
        description: 'Design, route, and order a complete 4-layer development board with an STM32F401 MCU in QFP-64, USB-C interface with ESD protection, onboard 3.3V LDO, SWD programming header, and controlled impedance traces.',
        specifications: ['4-layer stackup: Signal / Solid GND / Power Rail / Signal', 'USB 2.0 Full-Speed 90 Ω differential pair routing', 'All QFP-64 power pins decoupled with local 0402 100 nF caps within 2mm'],
        schematicConcept: 'KiCad schematic -> Component library creation -> Netlist import -> 4-layer layout -> DRC signoff -> Gerber & drill generation.',
        billOfMaterials: ['STM32F401RET6 MCU', 'USB-C receptacle', 'USBLC6-2SC6 ESD protection IC', 'AMS1117-3.3 LDO', 'Passive 0402 caps/resistors'],
        status: 'AVAILABLE',
        estimatedHours: 14
      }
    ],
    modules: [
      {
        id: 'mod-16-01-pcb-stackup-routing',
        folderId: 'folder-16-pcb-hardware-design',
        moduleNumber: 1,
        title: 'PCB Stackup Architecture, Ground Planes & Return Currents',
        description: 'Why high-frequency current does not take the path of least resistance, but the path of least inductance directly beneath the trace.',
        chapters: [
          {
            id: 'ch-16-01-01-return-current-paths',
            moduleId: 'mod-16-01-pcb-stackup-routing',
            folderId: 'folder-16-pcb-hardware-design',
            chapterNumber: 1,
            title: 'High-Speed Return Currents and Ground Planes',
            description: 'Why unbroken ground planes are mandatory, and why routing traces across splits ruins signal integrity.',
            topics: [
              {
                id: 'top-16-01-01-01-ground-split-trap',
                chapterId: 'ch-16-01-01-return-current-paths',
                moduleId: 'mod-16-01-pcb-stackup-routing',
                folderId: 'folder-16-pcb-hardware-design',
                topicNumber: 1,
                title: 'The Unbroken Ground Plane Rule',
                description: 'Understand the loop area of return current and electromagnetic radiation.',
                lessons: [
                  {
                    id: 'lesson-16-pcb-return-current',
                    topicId: 'top-16-01-01-01-ground-split-trap',
                    chapterId: 'ch-16-01-01-return-current-paths',
                    moduleId: 'mod-16-01-pcb-stackup-routing',
                    folderId: 'folder-16-pcb-hardware-design',
                    lessonNumber: 1,
                    title: 'The Golden Rule of High-Speed PCB Design: Unbroken Return Current Paths',
                    shortDescription: 'Why current always flows in a loop, why high-frequency return current clings directly underneath the signal trace, and how crossing a ground split turns your PCB into an unintentional radio antenna.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 30,
                    prerequisites: ['01 Electronics Foundations', '02 Basic Components'],
                    keyComponents: ['4-Layer PCB Coupon', 'Oscilloscope with Ground Spring', 'USB-C Interface'],
                    whatIsIt: 'Every electrical signal travels in a closed loop: for every current sent out on a PCB trace, an equal and opposite return current must flow back to the source. At frequencies above ~100 kHz, return current takes the path of least inductance, flowing directly underneath the signal trace on the adjacent reference ground plane.',
                    whyDoWeNeedIt: 'If you route a high-speed trace over a split or gap in the ground plane, the return current cannot cross the gap. It is forced to take a huge detour around the slot, expanding the loop area, generating massive electromagnetic interference (EMI), and corrupting digital signals.',
                    physicalIntuition: 'Think of walking along a sidewalk with your dog on a short leash: you are the signal, the dog is the return current. If you walk on a bridge with no gaps, the dog walks right beside you. If there is a missing plank, the dog must run miles around the riverbank, tangling the leash.',
                    realWorldAnalogy: 'A highway with a dedicated return lane: if the return lane is blocked, traffic has to detour through winding residential alleys, causing chaos.',
                    realWorldApplication: 'Passing FCC/CE electromagnetic compatibility testing, DDR4 memory routing, USB 3.0/4.0, Gigabit Ethernet, HDMI lines.',
                    visualDiagram: {
                      type: 'physical',
                      title: 'High-Frequency Return Current Flow Directly Underneath Trace',
                      description: 'Magnetic field lines tightly encircle the trace and the return current path beneath it, minimizing total enclosed loop inductance.',
                      asciiArt: `  Top Layer:        -----[ High-Speed Signal Trace (I_out) ]----->
                                    | | | | (Tight Electric Field)
  Layer 2 (Plane):  <----[ Return Current Image (I_return) ]------ (Solid Copper)
  
  Loop area is microscopic (only 0.1 mm dielectric height) -> Virtually ZERO EMI!
  
  IF YOU CUT THE PLANE:
  Return current must detour miles around the cut: Loop area explodes, creating a slot antenna!`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f16-v-return-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'The return hugs the trace — until you cut its plane',
                        caption: 'The golden rule drawn twice. Cross-section: above ~100 kHz the return current in the Layer-2 ground plane crowds directly underneath the signal trace, so the loop is only the 0.1 mm dielectric height tall and radiates virtually nothing. Plan view: route that same trace across a split and the return cannot cross — it detours around the slot, the loop area explodes, and the board becomes a slot antenna. The enabling stackup is Build It’s: L1 signals, L2 continuous GND (never route on it), L3 power, L4 slow signals, with a GND via beside any signal via that changes layer.',
                        primary: true,
                        diagramId: 'syl-f16-d-return-current'
                      },
                      {
                        id: 'syl-f16-v-return-density',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'Where the return flows: ≈63% within 3h; ≈80% needs ±3h (6h)',
                        caption: 'The return is not spread over the plane: its density follows J(x) = (I_total/π)·[h/(h² + x²)], so ≈63% of the return current flows within a total width of 3h (±1.5h either side); ≈80% needs ±3h — a 6h total width — the distribution that minimises stored magnetic energy. Folder Lab 16.1 measures the same physics as ground bounce: eight 74AC244 outputs switching together through long wires bounce a quiet line by 1.2 V (V = L·di/dt in the shared return); a solid plane plus a 100 nF capacitor across the supply pins drops it below 100 mV. Measure It’s emissions agree: under −60 dBm over solid plane, +25 dB over a split.',
                        diagramId: 'syl-f16-p-return-density'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: 'KiCad EDA PCB Design Software', value: 'v7 or v8' },
                        { name: '4-Layer PCB Stackup Template', value: 'JLC04161H-7628 or OSHPark 4L' }
                      ],
                      schematicAscii: `  Stackup Architecture:
  Layer 1 (Top): High-Speed Signals & Components
  Layer 2: Continuous Unbroken Ground Plane (GND)
  Layer 3: Power Rails (3.3V, 5V, 1.2V)
  Layer 4 (Bottom): Non-critical Low-Speed Signals`,
                      wiringSteps: [
                        'Set up 4-layer stackup with Layer 2 assigned as a solid copper GND zone.',
                        'Route all high-speed signals (SPI, I2C, USB, Clocks) on Layer 1.',
                        'NEVER route any signal traces on Layer 2; keep Layer 2 as 100% solid ground plane.',
                        'Ensure no split or moat exists under any high-speed signal trace.',
                        'Place a ground via right next to any signal via that transitions from Layer 1 to Layer 4.'
                      ],
                      powerSupply: 'Passive PCB Architecture',
                      safetyNotes: ['Mains-to-low-voltage separation is set by insulation standards, not rules of thumb. For 230 V mains, IEC 62368-1 / IEC 60664-1 require millimetre-scale clearance (≈3 mm or more) and much larger creepage (≈6–8 mm for reinforced insulation, pollution degree 2) between mains traces and low-voltage circuits. Never use sub-millimetre spacing anywhere near mains — and do not build mains-connected boards until you can apply the standard\'s tables.']
                    },
                    measureIt: {
                      tool: 'Near-Field Magnetic Probe & Spectrum Analyzer',
                      mode: 'RF Sniffer Probe',
                      testPoints: [
                        { point: 'Trace over Solid Ground Plane', probeConnection: 'Probe tip 2mm above trace', expectedValue: 'Clean, low emissions (< -60 dBm)' },
                        { point: 'Trace routed across a Split Plane', probeConnection: 'Probe tip 2mm above the split gap', expectedValue: 'Huge EMI emission spike (+25 dB increase!), failing FCC Class B' }
                      ],
                      abnormalReadingNotes: 'Intense RF radiation located near PCB edges indicates ground return currents are spilling over the board boundary.'
                    },
                    troubleshootIt: {
                      symptom: 'Prototype board fails FCC or CE radiated emissions compliance test at 120 MHz harmonics',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Check layout for high-speed clock or SPI traces routed over ground plane splits or voids.', yesNext: 'Reroute traces over solid copper or bridge the split with ground stitching capacitors', noNext: 'Proceed to step 2' },
                        { stepNumber: 2, checkDescription: 'Are all cables leaving the enclosure properly decoupled with common-mode chokes at the connector?', yesNext: 'Add series damping resistors (22Ω-33Ω) on fast clock outputs to soften rise time', noNext: 'Install common-mode chokes on external I/O cables' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'Electricity always travels in a loop. For every wire sending a signal forward, electricity must return backward on the copper sheet underneath. If you cut that sheet, the electricity gets lost and radiates noise like an antenna.',
                      level2Engineering: 'At low frequencies (DC to ~1 kHz), return current spreads throughout the ground plane following the path of minimum resistance (shortest geometric distance). At high frequencies (> 100 kHz), inductive reactance dominates resistance (ωL >> R), and return current constricts directly beneath the signal trace to minimize mutual loop inductance L_loop.',
                      level3Physics: 'Faraday’s law of induction (EMF = -dΦ/dt) and Lenz’s law dictate that current distribution self-organizes to minimize total stored magnetic energy W_m = 0.5 * ∫ B·H dV. The image current in the ground plane mirrors the trace current, canceling the magnetic field in the far field.',
                      level4Math: 'Return current density J(x) = (I_total / π) * [ h / (h² + x²) ], where h is the dielectric height between trace and plane and x is the lateral distance from the center of the trace. ≈63% of the return current flows within a total width of 3h (±1.5h either side); ≈80% needs ±3h — a 6h total width. (Integrating J(x): the fraction within ±a is (2/π)·arctan(a/h) — (2/π)·arctan(1.5) ≈ 62.6% and (2/π)·arctan(3) ≈ 79.5%.)',
                      level5Research: 'In 112 Gbps PAM4 SerDes channels on multi-layer megtron-7 server motherboards, microstrip surface roughness (characterized by Cannon-Huray snowball models) causes severe conductor skin-effect losses, requiring ultra-low-profile (VLP/HVLP) rolled copper foils and backdrilled vias to eliminate parasitic capacitive stubs.'
                    },
                    punjabiGuide: {
                      technicalTerm: 'PCB Ground Plane & Return Current (ਪੀ.ਸੀ.ਬੀ ਗਰਾਊਂਡ ਪਲੇਨ ਅਤੇ ਰਿਟਰਨ ਕਰੰਟ)',
                      simpleEnglish: 'Why high-speed PCB traces must always have an unbroken copper ground plane underneath.',
                      punjabiText: 'ਬਿਜਲੀ ਦਾ ਇੱਕ ਸੁਨਹਿਰੀ ਨਿਯਮ ਹੈ: ਕਰੰਟ ਹਮੇਸ਼ਾ ਇੱਕ ਪੂਰੇ ਚੱਕਰ (Loop) ਵਿੱਚ ਘੁੰਮਦਾ ਹੈ। ਜਿੰਨਾ ਕਰੰਟ ਤਾਰ ਰਾਹੀਂ ਅੱਗੇ ਜਾਂਦਾ ਹੈ, ਓਨਾ ਹੀ ਕਰੰਟ ਹੇਠਾਂ ਗਰਾਊਂਡ ਪਲੇਨ ਰਾਹੀਂ ਵਾਪਸ ਮੁੜਦਾ ਹੈ। ਹਾਈ-ਸਪੀਡ ਸਰਕਟਾਂ ਵਿੱਚ ਵਾਪਸੀ ਦਾ ਕਰੰਟ ਬਿਲਕੁਲ ਤਾਰ ਦੇ ਹੇਠਾਂ-ਹੇਠਾਂ ਚੱਲਦਾ ਹੈ। ਜੇਕਰ ਗਰਾਊਂਡ ਤਾਂਬੇ ਵਿੱਚ ਕੋਈ ਕੱਟ ਲੱਗਾ ਹੋਵੇ, ਤਾਂ ਸਰਕਟ ਰੇਡੀਓ ਐਂਟੀਨਾ ਬਣ ਕੇ ਬੇਲੋੜਾ ਸ਼ੋਰ (Noise) ਫੈਲਾਉਂਦਾ ਹੈ।',
                      practicalExample: 'ਤੁਹਾਡੇ ਕੰਪਿਊਟਰ ਦਾ ਮਦਰਬੋਰਡ, ਜਿੱਥੇ 4 ਜਾਂ 6 ਪਰਤਾਂ (Layers) ਹੁੰਦੀਆਂ ਹਨ ਅਤੇ ਦੂਜੀ ਪਰਤ ਪੂਰੀ ਤਾਂਬੇ ਦੀ ਜ਼ਮੀਨ (Solid Ground) ਹੁੰਦੀ ਹੈ।',
                      technicalInterpretation: 'ਲੂਪ ਏਰੀਆ (Loop Area) ਜਿੰਨਾ ਛੋਟਾ ਹੋਵੇਗਾ, ਇੰਡਕਟੈਂਸ ਓਨੀ ਹੀ ਘੱਟ ਹੋਵੇਗੀ ਅਤੇ ਸਰਕਟ ਬਾਹਰੀ ਸ਼ੋਰ ਤੋਂ ਬਚਿਆ ਰਹੇਗਾ (EMI Shielding)।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-pcb-1',
                        question: 'At high frequencies (> 100 kHz), what path does the return current take on a solid reference ground plane underneath a signal trace?',
                        options: [
                          'The straight-line path of minimum DC resistance directly back to the power supply terminal.',
                          'Directly underneath the signal trace to minimize mutual loop inductance.',
                          'Around the outer perimeter edge of the PCB.',
                          'It divides equally across all layers regardless of trace position.'
                        ],
                        correctIndex: 1,
                        explanation: 'At high frequencies, inductive reactance (ωL) dominates resistance. The return current concentrates directly beneath the signal trace because that geometry minimizes the enclosed loop area and total loop inductance.',
                        difficulty: 'MEDIUM'
                      }
                    ],
                    oneLineRevisionNote: 'High-frequency return current mirrors the signal trace directly on the adjacent ground plane to minimize loop inductance and EMI.'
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
