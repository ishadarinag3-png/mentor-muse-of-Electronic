// src/lib/syllabus/data/folders01to05.ts
import { SyllabusFolder } from '../types';

export const FOLDERS_01_TO_05: SyllabusFolder[] = [
  // ==========================================
  // 01 ELECTRONICS FOUNDATIONS
  // ==========================================
  {
    id: 'folder-01-foundations',
    folderNumber: 1,
    folderCode: '01',
    title: 'Electronics Foundations',
    description: 'Physical intuition of charge, potential difference, atomic carrier transport, Ohm’s Law, power dissipation, and DC circuit loops.',
    level: 'LEVEL 1 — FOUNDATION',
    levelNumber: 1,
    iconName: 'Zap',
    estimatedHours: 24,
    prerequisites: ['Basic arithmetic', 'Concept of physical matter & atoms'],
    prerequisiteFolderIds: [],
    relatedComponents: ['Copper Wire', 'Carbon Resistor', '9V Battery', 'Breadboard'],
    relatedBooks: [
      {
        bookId: 'practical-electronics-inventors',
        title: 'Practical Electronics for Inventors (4th Ed.)',
        author: 'Paul Scherz & Simon Monk',
        relevanceNote: 'Chapter 2: Theory of Electricity, Potential Difference & Ohm’s Law',
        isVerified: true
      },
      {
        bookId: 'the-art-of-electronics',
        title: 'The Art of Electronics (3rd Ed.)',
        author: 'Paul Horowitz & Winfield Hill',
        relevanceNote: 'Chapter 1: Foundations — Voltage, Current, and Resistance',
        isVerified: true
      }
    ],
    calculators: [
      { formulaId: 'ohms_law_v', name: "Ohm's Law (V = I × R)", equation: 'V = I * R', description: 'Calculates voltage drop across resistance' },
      { formulaId: 'ohms_law_i', name: "Ohm's Law (I = V / R)", equation: 'I = V / R', description: 'Calculates branch current from potential difference' },
      { formulaId: 'power_i2r', name: "Joule's Power Law (P = I² × R)", equation: 'P = I^2 * R', description: 'Calculates thermal power dissipation in watts' }
    ],
    workbenchPresets: [
      { presetId: 'ohms-law-analyzer', name: "Ohm's Law & Power Analyzer", category: 'DC Analysis', description: 'Interactive voltage, current, resistance and power dissipation simulation' },
      { presetId: 'basic-dc-divider', name: 'Two-Resistor Voltage Divider', category: 'DC Analysis', description: 'Loaded voltage divider with output voltage sag' }
    ],
    labs: [
      {
        id: 'lab-01-continuity-ohms',
        folderId: 'folder-01-foundations',
        title: 'Lab 1.1: Hands-on Multimeter Continuity & Ohm’s Law Verification',
        objective: 'Construct a closed loop circuit on a breadboard, verify continuity, and confirm V = I × R with a Digital Multimeter using rated components and worst-case thermal derating.',
        equipment: ['Digital Multimeter (CAT II 300V rated)', 'Breadboard', '9V Battery (nominal 9.0V, open-circuit up to 9.6V fresh) or Bench DC Supply set to 9.0V', 'Jumper wires'],
        components: ['470 Ω 1/4W 5% metal/carbon film resistor (Primary)', '1 kΩ 1/4W resistor (Low-power alternative)', '220 Ω 1/4W resistor (Derating comparison check)', 'Standard Red 5mm LED (e.g. Kingbright WP7113ID — datasheet: Vf typ 1.9 V / max 2.3 V at 10 mA, If_max = 30 mA, Pd_max = 75 mW; this lesson designs at an assumed Vf ≈ 2.0 V and a chosen 15 mA operating current)'],
        safetyWarnings: [
          'Never connect an ammeter in parallel across a power source; this creates a short circuit that blows the DMM fuse.',
          'Thermal derating requirement: A 220 Ω resistor on a fresh 9.5V battery drops 7.5V (I = 34.1 mA, P = 0.256 W), which exceeds a 0.25 W resistor rating and overheats the LED! Always use 470 Ω (P = 0.104 W, 41.7% of the 0.25 W rating) for safe 15 mA operation.'
        ],
        procedureSteps: [
          '1. Calculate worst-case current: R = (V_supply - V_F) / I_target = (9.0V - 2.0V) / 0.015A = 467 Ω -> select standard 470 Ω E24 resistor.',
          '2. Verify resistor power dissipation: P = I² * R = (0.0149 A)² * 470 Ω = 0.104 W (safely under 0.25 W rating with 58% margin).',
          '3. Insert the 470 Ω resistor and Red LED in series on the breadboard.',
          '4. Connect the 9V supply positive terminal to the resistor input and ground to the LED cathode (flat edge / shorter lead).',
          '5. Measure the voltage drop across the resistor with the DMM set to DC Volts (~7.0 V).',
          '6. Measure LED forward drop (~1.98 V to 2.05 V). Confirm KVL: V_resistor + V_LED = V_battery.',
          '7. Break the circuit loop and place the DMM in series set to DC mA mode to observe current (~14.9 mA).'
        ],
        expectedObservations: 'The LED illuminates safely at ~15 mA without thermal stress; resistor dissipates ~0.10 W and remains cool to the touch.',
        status: 'AVAILABLE'
      }
    ],
    projects: [
      {
        id: 'proj-01-bench-indicator',
        folderId: 'folder-01-foundations',
        title: 'Project 1: Dual-Rail Polarity & Continuity Tester',
        level: 'Foundation',
        description: 'Design and build a compact bench continuity and polarity indicator using bidirectional LEDs and current limiting resistors.',
        specifications: ['Operates from 5V to 12V DC input', 'Visual green LED for positive polarity, red for reverse polarity', 'Current limited to <15 mA per branch'],
        schematicConcept: 'Input terminals connected across back-to-back parallel antiparallel LEDs with a series 680 Ω resistor.',
        billOfMaterials: ['2x 5mm LEDs (Red/Green)', '1x 680 Ω 1/2W metal film resistor', '2x Alligator test clips', '1x 9V battery clip'],
        status: 'AVAILABLE',
        estimatedHours: 3
      }
    ],
    modules: [
      {
        id: 'mod-01-01-charge-voltage',
        folderId: 'folder-01-foundations',
        moduleNumber: 1,
        title: 'Charge, Voltage & Electrical Potential',
        description: 'Discover what electricity physically is: electrons, electrostatic fields, potential energy, and potential difference.',
        chapters: [
          {
            id: 'ch-01-01-01-nature-of-charge',
            moduleId: 'mod-01-01-charge-voltage',
            folderId: 'folder-01-foundations',
            chapterNumber: 1,
            title: 'The Physical Nature of Charge & Voltage',
            description: 'Why atoms conduct, what Coulomb force is, and how potential difference creates electron drift.',
            topics: [
              {
                id: 'top-01-01-01-01-voltage-intuition',
                chapterId: 'ch-01-01-01-nature-of-charge',
                moduleId: 'mod-01-01-charge-voltage',
                folderId: 'folder-01-foundations',
                topicNumber: 1,
                title: 'Voltage: The Electrical Water Pressure',
                description: 'Understand voltage without equations first: electrical pressure and energy per unit charge.',
                lessons: [
                  {
                    id: 'lesson-01-voltage-pressure',
                    topicId: 'top-01-01-01-01-voltage-intuition',
                    chapterId: 'ch-01-01-01-nature-of-charge',
                    moduleId: 'mod-01-01-charge-voltage',
                    folderId: 'folder-01-foundations',
                    lessonNumber: 1,
                    title: 'Voltage Explained Practically: Electrical Pressure',
                    shortDescription: 'Discover what voltage physically is before formulas: how an energy imbalance drives charge.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 20,
                    prerequisites: ['None — Entry Point'],
                    keyComponents: ['9V Battery', 'Voltmeter', 'LED'],
                    whatIsIt: 'Voltage is electrical pressure. It is the push that wants to force electric charges through a conductor.',
                    whyDoWeNeedIt: 'Without voltage, electrons in a wire move randomly in every direction with zero net flow. Voltage creates a direction and urgency for them to move.',
                    physicalIntuition: 'Imagine a water tank elevated 10 meters above the ground. Gravity creates pressure in the pipe at the bottom. The higher the tank, the higher the pressure. Voltage is that height.',
                    realWorldAnalogy: 'A compressed spring: when compressed (charged battery), it stores potential energy ready to do work when released.',
                    realWorldApplication: 'Power supplies (5V USB, 12V automotive, 24V industrial controls) supply the electrical pressure needed to run electronics.',
                    visualDiagram: {
                      type: 'circuit',
                      title: 'Voltage as Electrical Pressure',
                      description: 'A 9V battery acts as a chemical charge pump, maintaining an excess of electrons at the negative terminal relative to the positive.',
                      asciiArt: `  +-----------------[ + 9V Terminal ]-----------------+
  |                                                   |
 [PUMP: Chemical Energy]                       [Water Wheel: Load]
  |                                                   |
  +-----------------[ - 0V Reference ]----------------+`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f01-v-voltage-photo',
                        kind: 'PHOTO',
                        placement: 'INTRO',
                        title: 'One probe on each terminal: measuring a 9 V battery',
                        caption: 'An analog multimeter doing exactly this lesson\u2019s Build It job: one probe on each battery terminal \u2014 red on (+), black on (\u2212) \u2014 the dial turned to a DC volts range and the needle deflected. Your DMM does the same thing with digits instead of a needle: expect 9.2\u20139.6 V from a fresh 9 V battery, and a minus sign if you swap the probes.',
                        photo: {
                          src: '/photos/syl-f01-voltage-meter.jpg',
                          alt: 'Analog multimeter with its red and black probes touching the two terminals of a 9 volt battery, its needle deflected on the DC volts scale',
                          fileName: '9VBatteryWithMeter.jpg',
                          credit: 'Dennis G German',
                          license: 'CC0 1.0',
                          licenseUrl: 'http://creativecommons.org/publicdomain/zero/1.0/deed.en',
                          sourceUrl: 'https://commons.wikimedia.org/wiki/File:9VBatteryWithMeter.jpg'
                        }
                      },
                      {
                        id: 'syl-f01-v-voltage-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'Voltage = energy per charge, measured across two points',
                        caption: 'The battery is a chemical charge pump holding its terminals 9 V apart, and voltage is what that separation is worth: V = W/Q, one joule handed to every coulomb. The meter reads it from outside the loop, in parallel \u2014 red on (+), black on the 0 V reference \u2014 which is why a fresh battery can read 9.2\u20139.6 V and a swapped-probe reading only gains a minus sign.',
                        primary: true,
                        diagramId: 'syl-f01-d-voltage-pressure'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: '9V Alkaline Battery', value: '9V DC' },
                        { name: 'Digital Multimeter', value: 'DC Voltage Mode' },
                        { name: 'Red & Black Test Probes', value: 'Rated 600V CAT II' }
                      ],
                      schematicAscii: `  (+) Red Probe ------> [ Battery (+) Terminal ]
  (-) Black Probe ----> [ Battery (-) Terminal ]`,
                      wiringSteps: [
                        'Turn the DMM dial to DC Volts (V with a solid and dashed line).',
                        'Connect the Black probe to the COM port.',
                        'Connect the Red probe to the V/Ω port.',
                        'Touch the Red probe to battery (+) and Black to battery (-).'
                      ],
                      powerSupply: 'Self-contained 9V Battery',
                      safetyNotes: [
                        'Never touch high-voltage AC mains (120V/230V) with bare hands or unrated probes.',
                        'Always ensure the red lead is plugged into the Volts jack, NOT the 10A current jack.'
                      ]
                    },
                    measureIt: {
                      tool: 'DMM',
                      mode: 'DC Volts (20V range or auto-ranging)',
                      testPoints: [
                        { point: 'Fresh 9V Battery', probeConnection: 'Red on (+), Black on (-)', expectedValue: '9.2V to 9.6V' },
                        { point: 'Depleted 9V Battery', probeConnection: 'Red on (+), Black on (-)', expectedValue: '< 7.5V' }
                      ],
                      abnormalReadingNotes: 'If reading is negative (-9.3V), probes are reversed. If reading is 0V, the battery is completely discharged or the DMM internal fuse/wire is broken.'
                    },
                    troubleshootIt: {
                      symptom: 'Multimeter displays 0.00 V across an active battery',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Are the test leads firmly seated in COM and V/Ω jacks?', yesNext: 'Proceed to step 2', noNext: 'Seat leads firmly into the jacks' },
                        { stepNumber: 2, checkDescription: 'Is the meter dial set to DC Volts, not AC Volts or Amps?', yesNext: 'Proceed to step 3', noNext: 'Turn dial to DC Volts' },
                        { stepNumber: 3, checkDescription: 'Touch probe tips together in resistance mode (Ω). Does it beep or read <1 Ω?', yesNext: 'Battery is defective or dead', noNext: 'Replace broken multimeter probe leads' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'Voltage is the push that makes electricity flow. A battery is like a pump that pushes electrons.',
                      level2Engineering: 'Voltage is potential difference (V = W / Q): one Volt is equal to one Joule of work performed per Coulomb of electric charge moved.',
                      level3Physics: 'In electrostatic terms, potential V is the line integral of the electric field: V = -∫ E · dl. The chemical reaction in a battery separates charges, creating an internal electric field that balances the electrochemical potential.',
                      level4Math: 'V(b) - V(a) = -∫_a^b E · dl. For a point charge, V(r) = (1 / 4πε0) * (q / r). Power delivered is P = dW/dt = V * (dq/dt) = V * I.',
                      level5Research: 'In quantum mesoscopic conductors, chemical potential differences µ1 - µ2 drive Landauer-Büttiker ballistic electron transport through single-mode quantum point contacts with conductance quanta G0 = 2e²/h.'
                    },
                    punjabiGuide: {
                      technicalTerm: 'Voltage (Electrical Potential Difference)',
                      simpleEnglish: 'Electrical pressure that pushes electrons through a circuit.',
                      punjabiText: 'ਵੋਲਟੇਜ (Voltage) ਬਿਜਲੀ ਦਾ ਦਬਾਅ ਹੈ। ਜਿਵੇਂ ਪਾਣੀ ਦੀ ਟੈਂਕੀ ਦੀ ਉਚਾਈ ਪਾਣੀ ਵਿੱਚ ਦਬਾਅ ਬਣਾਉਂਦੀ ਹੈ, ਉਵੇਂ ਹੀ ਬੈਟਰੀ ਦੀ ਵੋਲਟੇਜ ਤਾਰਾਂ ਵਿੱਚ ਇਲੈਕਟ੍ਰੌਨਾਂ ਨੂੰ ਅੱਗੇ ਧੱਕਦੀ ਹੈ।',
                      practicalExample: 'ਇੱਕ 9V ਬੈਟਰੀ ਵਿੱਚ 1.5V ਸੈੱਲ ਨਾਲੋਂ 6 ਗੁਣਾ ਜ਼ਿਆਦਾ ਬਿਜਲੀ ਦਾ ਦਬਾਅ ਹੁੰਦਾ ਹੈ।',
                      technicalInterpretation: 'ਵੋਲਟੇਜ ਜਿੰਨੀ ਜ਼ਿਆਦਾ ਹੋਵੇਗੀ, ਓਨਾ ਹੀ ਵੱਧ ਕਰੰਟ ਸਰਕਟ ਵਿੱਚੋਂ ਲੰਘੇਗਾ ਜੇਕਰ ਰੇਜ਼ਿਸਟੈਂਸ ਉਹੀ ਰਹੇ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-volt-1',
                        question: 'If you measure a battery and the meter displays -9.4 V, what does the minus sign indicate?',
                        options: [
                          'The battery is drained and holds negative charge.',
                          'The red probe is connected to the negative terminal and black to positive.',
                          'The multimeter internal battery is dead.',
                          'The circuit has an open circuit fault.'
                        ],
                        correctIndex: 1,
                        explanation: 'A digital multimeter displays a negative sign when the potential at the red (positive) probe is lower than the potential at the black (common reference) probe.',
                        difficulty: 'EASY'
                      }
                    ],
                    oneLineRevisionNote: 'Voltage is electrical potential difference—the energy per unit charge that drives current.'
                  }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'mod-01-02-ohms-law',
        folderId: 'folder-01-foundations',
        moduleNumber: 2,
        title: "Ohm's Law, Resistance & Joule Heating",
        description: 'Explore the fundamental triangle of V, I, R, how resistors constrict current, and why electrical energy turns into heat.',
        chapters: [
          {
            id: 'ch-01-02-01-ohms-law-core',
            moduleId: 'mod-01-02-ohms-law',
            folderId: 'folder-01-foundations',
            chapterNumber: 1,
            title: "Ohm's Law in Action",
            description: 'Derivation, calculation, breadboard testing, and power limits.',
            topics: [
              {
                id: 'top-01-02-01-01-ohms-law-topic',
                chapterId: 'ch-01-02-01-ohms-law-core',
                moduleId: 'mod-01-02-ohms-law',
                folderId: 'folder-01-foundations',
                topicNumber: 1,
                title: "Ohm's Law Practical & Thermal Limits",
                description: 'Calculate voltage, current, and wattage without blowing parts.',
                lessons: [
                  {
                    id: 'lesson-01-ohms-law-practical',
                    topicId: 'top-01-02-01-01-ohms-law-topic',
                    chapterId: 'ch-01-02-01-ohms-law-core',
                    moduleId: 'mod-01-02-ohms-law',
                    folderId: 'folder-01-foundations',
                    lessonNumber: 1,
                    title: "Ohm's Law: What Happens When You Change Resistor Values",
                    shortDescription: 'Predict circuit behavior: how doubling resistance cuts current in half, and why resistors heat up.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 25,
                    prerequisites: ['Voltage Explained Practically'],
                    keyComponents: ['Resistors (100Ω, 1kΩ, 10kΩ)', '9V Battery', 'DMM'],
                    whatIsIt: "Ohm's Law is the mathematical rule connecting Voltage (V), Current (I), and Resistance (R): V = I × R.",
                    whyDoWeNeedIt: 'It allows an engineer to predict exactly how much current will flow before turning on power, preventing fires and blown components.',
                    physicalIntuition: 'If you squeeze a garden hose (increasing resistance), less water squirts out (decreasing current) for the same tap pressure.',
                    realWorldAnalogy: 'Traffic toll booths: more open booths mean less resistance and faster traffic flow; fewer booths restrict flow.',
                    realWorldApplication: 'Choosing the current-limiting resistor for an LED, calculating shunt resistor voltage for battery management, heater sizing.',
                    calculatorRef: {
                      formulaId: 'ohms_law_v',
                      name: "Ohm's Law: Voltage (V = I × R)",
                      equation: 'V = I * R',
                      description: 'Calculate voltage drop across known resistance.'
                    },
                    workbenchRef: {
                      presetId: 'ohms-law-analyzer',
                      name: "Ohm's Law & Power Analyzer",
                      category: 'DC Analysis',
                      description: 'Simulate current and power dissipation dynamically.'
                    },
                    visualDiagram: {
                      type: 'circuit',
                      title: "Ohm's Law Closed Circuit Loop",
                      description: 'A closed loop where current flows from positive terminal through the resistor and returns to negative terminal.',
                      asciiArt: `  +---( + 12V DC )-----------------[ R = 240 Ω ]---+
  |                                                |
  |  I = 12V / 240Ω = 0.05 A (50 mA)               |
  |  P = 12V * 0.05A = 0.60 W                      |
  |                                                |
  +---( 0V GND )-----------------------------------+`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f01-v-ohms-photo',
                        kind: 'PHOTO',
                        placement: 'INTRO',
                        title: 'The part you swap: a 10 k\u03a9 axial resistor',
                        caption: 'A real 10 k\u03a9 \u00b15% axial resistor \u2014 the largest value in this lesson\u2019s swap set (100 \u03a9, 1 k\u03a9, 10 k\u03a9): a small body on two wire leads, its value carried by the colour bands, with the gold band marking the \u00b15% tolerance. The part itself never changes in the loop; what changes is the squeeze it puts on the current \u2014 and that squeeze is the whole of Ohm\u2019s Law.',
                        photo: {
                          src: '/photos/syl-f01-ohms-resistor.jpg',
                          alt: 'Close-up of a single axial-lead resistor with colour bands and a gold tolerance band on a white background',
                          fileName: '10 kiloohms 5% axial resistor.jpg',
                          credit: 'oomlout',
                          license: 'CC BY-SA 2.0',
                          licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0',
                          sourceUrl: 'https://commons.wikimedia.org/wiki/File:10_kiloohms_5%25_axial_resistor.jpg'
                        }
                      },
                      {
                        id: 'syl-f01-v-ohms-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'Ohm\u2019s Law in one loop \u2014 and the squeeze curve',
                        caption: 'One loop, one source, one resistor: with 12 V across 240 \u03a9 the current is not a guess \u2014 I = V/R = 50 mA, and the resistor turns P = V \u00d7 I = 0.60 W into heat. The graph under the loop uses the lesson\u2019s bench swaps at the same 12 V: 1 k\u03a9 passes 12 mA, 2 k\u03a9 only 6 mA. Squeeze harder (more R) and the flow falls \u2014 and always check P against the wattage rating before powering up.',
                        primary: true,
                        diagramId: 'syl-f01-d-ohms-law'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: '12V DC Power Adapter or 9V Battery', value: '12V' },
                        { name: '1 kΩ Metal Film Resistor', value: '1000 Ω 1/4W' },
                        { name: 'Multimeter', value: 'Current & Voltage probes' }
                      ],
                      schematicAscii: `  (+12V) ----[ 1 kΩ ]---- (GND)`,
                      wiringSteps: [
                        'Place a 1 kΩ resistor across two separate rows on a breadboard.',
                        'Connect +12V to the top row and GND to the bottom row.',
                        'Measure voltage across resistor leads (should equal 12.0V).',
                        'Break the loop and insert the meter in mA mode: should read 12.0 mA.'
                      ],
                      powerSupply: '12V Bench DC Supply',
                      safetyNotes: ['For 12V and 100 Ω, power is 1.44W! A 1/4W resistor will burn in seconds. Always calculate P = V²/R first!']
                    },
                    measureIt: {
                      tool: 'DMM',
                      mode: 'DC Current (mA)',
                      testPoints: [
                        { point: '1 kΩ on 12V', probeConnection: 'Series in supply wire', expectedValue: '12.0 mA' },
                        { point: '2 kΩ on 12V', probeConnection: 'Series in supply wire', expectedValue: '6.0 mA' }
                      ],
                      abnormalReadingNotes: 'If reading is 0 mA, check if DMM internal fuse is blown or connection is loose.'
                    },
                    troubleshootIt: {
                      symptom: 'Resistor smells hot, smokes, or discolors',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Disconnect power immediately. Calculate P = V²/R. Is P > rated wattage?', yesNext: 'Replace with higher wattage resistor (e.g. 2W or 5W) or increase resistance', noNext: 'Proceed to step 2' },
                        { stepNumber: 2, checkDescription: 'Check for accidental short circuits bridging other components.', yesNext: 'Remove the solder bridge or misplaced jumper wire', noNext: 'Verify power supply voltage is not over-voltage' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'Ohm’s law says that current equals voltage divided by resistance. Higher resistance means less current.',
                      level2Engineering: 'V = I × R, I = V / R, R = V / I. Power is P = V × I = I²R = V²/R. Resistor tolerance (±1% vs ±5%) and temperature coefficient (tempco in ppm/°C) cause resistance drift.',
                      level3Physics: 'Microscopically, current density J = σ * E, where conductivity σ = n*q²*τ / m. Inelastic collisions with acoustic phonons dissipate energy as thermal lattice vibrations (Joule heating).',
                      level4Math: 'Derivation of power: dW = V * dq = V * (I dt). Dividing by dt gives dW/dt = P = V * I. Substituting V = I*R yields P = I²R.',
                      level5Research: 'In carbon nanotubes and graphene nanoribbons, mean free paths exceed micrometers, producing ballistic transport with no Joule heating inside the channel; dissipation occurs exclusively at the metallic contact interfaces.'
                    },
                    punjabiGuide: {
                      technicalTerm: "Ohm's Law (ਓਹਮ ਦਾ ਨਿਯਮ)",
                      simpleEnglish: 'The rule that voltage equals current multiplied by resistance.',
                      punjabiText: 'ਓਹਮ ਦਾ ਨਿਯਮ ਕਹਿੰਦਾ ਹੈ ਕਿ ਵੋਲਟੇਜ (V) = ਕਰੰਟ (I) × ਰੇਜ਼ਿਸਟੈਂਸ (R)। ਜੇਕਰ ਰੇਜ਼ਿਸਟੈਂਸ ਵਧੇਗੀ ਤਾਂ ਕਰੰਟ ਘਟੇਗਾ।',
                      practicalExample: 'ਜੇਕਰ ਤੁਸੀਂ 9V ਬੈਟਰੀ ਨਾਲ 1000 ਓਹਮ ਦੀ ਰੇਜ਼ਿਸਟੈਂਸ ਲਗਾਉਂਦੇ ਹੋ, ਤਾਂ 9 ਮਿਲੀਐਂਪੀਅਰ ਕਰੰਟ ਵਗੇਗਾ।',
                      technicalInterpretation: 'P = I² × R ਦੇ ਅਨੁਸਾਰ ਰੇਜ਼ਿਸਟਰ ਗਰਮ ਹੁੰਦਾ ਹੈ, ਇਸ ਲਈ ਸਹੀ ਵਾਟ (Wattage) ਵਾਲਾ ਰੇਜ਼ਿਸਟਰ ਚੁਣਨਾ ਜ਼ਰੂਰੀ ਹੈ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-ohm-1',
                        question: 'A 5V microcontroller pin drives an LED with a 2V forward drop through a 150 Ω resistor. What is the resistor current?',
                        options: [
                          '33.3 mA',
                          '20.0 mA',
                          '13.3 mA',
                          '50.0 mA'
                        ],
                        correctIndex: 1,
                        explanation: 'Voltage across resistor is V_R = 5V - 2V = 3V. Current I = 3V / 150 Ω = 0.020 A = 20 mA.',
                        difficulty: 'MEDIUM'
                      }
                    ],
                    oneLineRevisionNote: 'V = I × R; always check power P = I²R against the resistor wattage rating.'
                  }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'mod-01-03-kcl-kvl',
        folderId: 'folder-01-foundations',
        moduleNumber: 3,
        title: "Kirchhoff's Circuit Laws: Nodes & Loops",
        description: 'Master KCL (Current entering equals current leaving a node) and KVL (Sum of voltages around any closed loop is zero).',
        chapters: [
          {
            id: 'ch-01-03-01-kcl-kvl-analysis',
            moduleId: 'mod-01-03-kcl-kvl',
            folderId: 'folder-01-foundations',
            chapterNumber: 1,
            title: "KCL & KVL Circuit Analysis",
            description: 'Apply conservation of charge and energy to solve multi-branch resistor networks.',
            topics: [
              {
                id: 'top-01-03-01-01-kcl-kvl-core',
                chapterId: 'ch-01-03-01-kcl-kvl-analysis',
                moduleId: 'mod-01-03-kcl-kvl',
                folderId: 'folder-01-foundations',
                topicNumber: 1,
                title: 'KCL and KVL in Real Practice',
                description: 'Verify current branch summation and loop voltage drops with physical breadboard measurements.',
                lessons: [
                  {
                    id: 'lesson-01-kcl-kvl-practical',
                    topicId: 'top-01-03-01-01-kcl-kvl-core',
                    chapterId: 'ch-01-03-01-kcl-kvl-analysis',
                    moduleId: 'mod-01-03-kcl-kvl',
                    folderId: 'folder-01-foundations',
                    lessonNumber: 1,
                    title: "Kirchhoff's Laws: Tracking Node Currents & Loop Voltages",
                    shortDescription: 'Learn why currents entering a junction must balance leaving currents, and how voltage drops around any closed loop sum strictly to zero.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 30,
                    prerequisites: ["Ohm's Law: What Happens When You Change Resistor Values"],
                    keyComponents: ['Breadboard', '3x 1kΩ Resistors', '9V Power Supply', 'DMM'],
                    whatIsIt: "Kirchhoff's Current Law (KCL) states the algebraic sum of currents at any circuit junction equals zero. Kirchhoff's Voltage Law (KVL) states the sum of potential differences around any closed loop equals zero.",
                    whyDoWeNeedIt: 'Ohm’s law alone only solves single-element relationships. KCL and KVL let you analyze and solve any complex, multi-branch circuit network.',
                    physicalIntuition: 'KCL is conservation of charge: electrons cannot build up infinitely or disappear into void at a copper junction. KVL is conservation of energy: taking a complete round trip across hills and valleys returns your potential energy to starting altitude.',
                    realWorldAnalogy: 'KCL is a highway interchange: total cars entering the interchange per hour must equal total cars departing on exit ramps. KVL is climbing a ladder (+10m) and walking down steps (-4m, -6m); your net change in height is zero.',
                    realWorldApplication: 'Analyzing power supply distribution rails, designing transistor biasing networks, and validating SPICE solver matrices.',
                    deepPunjabi: {
                      technicalTerm: "Kirchhoff's Laws (KCL & KVL)",
                      simpleEnglish: "Rules that state currents into a wire joint must equal currents out, and voltage drops around a complete loop must balance the battery.",
                      punjabiExplanation: "ਕਿਰਚੌਫ ਦੇ ਨਿਯਮ ਸਰਕਟ ਦੇ ਦੋ ਅਸਲ ਸਿਧਾਂਤ ਹਨ: KCL (ਕਰੰਟ ਨਿਯਮ) ਕਹਿੰਦਾ ਹੈ ਕਿ ਕਿਸੇ ਵੀ ਜੋੜ (node) 'ਤੇ ਜਿੰਨਾ ਕਰੰਟ ਅੰਦਰ ਆਉਂਦਾ ਹੈ, ਉੰਨਾ ਹੀ ਬਾਹਰ ਨਿਕਲਣਾ ਪੈਂਦਾ ਹੈ (ਚਾਰਜ ਬਚਾਅ)। KVL (ਵੋਲਟੇਜ ਨਿਯਮ) ਕਹਿੰਦਾ ਹੈ ਕਿ ਬੰਦ ਲੂਪ ਵਿੱਚ ਬੈਟਰੀ ਦਾ ਦਿੱਤਾ ਵੋਲਟੇਜ ਸਾਰੇ ਰੇਜ਼ਿਸਟਰਾਂ ਦੇ ਵੋਲਟੇਜ ਡ੍ਰੌਪ ਦੇ ਬਰਾਬਰ ਹੁੰਦਾ ਹੈ (ਊਰਜਾ ਬਚਾਅ)।",
                      practicalMetaphor: "ਜਿਵੇਂ ਪਾਣੀ ਦੀ ਇੱਕ ਮੁੱਖ ਪਾਈਪ ਦੋ ਹਿੱਸਿਆਂ ਵਿੱਚ ਵੰਡੀ ਜਾਵੇ ਤਾਂ ਦੋਵੇਂ ਛੋਟੀਆਂ ਪਾਈਪਾਂ ਦਾ ਪਾਣੀ ਮਿਲ ਕੇ ਮੁੱਖ ਪਾਈਪ ਦੇ ਪਾਣੀ ਦੇ ਬਿਲਕੁਲ ਬਰਾਬਰ ਹੋਵੇਗਾ।"
                    },
                    calculatorRef: {
                      formulaId: 'ohms_law_v',
                      name: "Ohm's Law: Voltage (V = I × R)",
                      equation: 'V = I * R',
                      description: 'Calculate voltage drop across known resistance.'
                    },
                    workbenchRef: {
                      presetId: 'voltage-divider-loaded',
                      name: 'Loaded Voltage Divider Network',
                      category: 'DC Analysis',
                      description: 'Test KCL current division at the central divider tap.'
                    },
                    visualDiagram: {
                      type: 'circuit',
                      title: "KCL Junction & KVL Loop Representation",
                      description: 'Source V1 feeding R1 in series, then branching into parallel resistors R2 and R3.',
                      asciiArt: `           I_total               Node A (KCL: I_total = I2 + I3)
  +---( +10V DC )----[ R1 = 1 kΩ ]------+------------+
  |                                     |            |
  |                                   [ R2 ]       [ R3 ]
  |                                   1 kΩ         1 kΩ
  |                                     |            |
  |                                   ( I2 )       ( I3 )
  |                                     |            |
  +---( 0V GND )------------------------+------------+`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f01-v-kcl-split',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'KCL as plumbing: the split at Node A',
                        caption: 'KCL in one picture: current is a flow, and a node is just a junction in the pipe. The 6.67 mA arriving at Node A has nowhere to accumulate and nowhere to vanish, so it leaves again \u2014 3.33 mA down each identical branch. The practice check at the bottom is the same rule with different numbers.',
                        diagramId: 'syl-f01-p-kcl-split'
                      },
                      {
                        id: 'syl-f01-v-kcl-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'The bench network, solved: KCL and KVL both balance',
                        caption: 'The lesson\u2019s bench network solved on paper before you build it: R1 drops 6.67 V, Node A sits at 3.33 V, and both laws close their accounts \u2014 KCL at the node (6.67 mA in = 3.33 + 3.33 mA out) and KVL around the loop (+10 \u2212 6.67 \u2212 3.33 = 0). Your Measure It readings should land on these numbers; the diagram also carries the two fault signatures (Node A at 10 V or 0 V) and what each one means.',
                        primary: true,
                        diagramId: 'syl-f01-d-kcl-kvl'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: '10V Bench Power Supply', value: '10V DC' },
                        { name: 'R1, R2, R3 Resistors', value: '1 kΩ 1/4W each' },
                        { name: 'Breadboard and Jumper Wires', value: 'Standard' }
                      ],
                      schematicAscii: `  (+10V) ---[ R1 ]---( Node A )---+---[ R2 ]--- (GND)
                                  +---[ R3 ]--- (GND)`,
                      wiringSteps: [
                        'Insert R1 from supply rail to an empty tie-point row (Node A).',
                        'Connect R2 from Node A to the Ground rail.',
                        'Connect R3 from Node A to the Ground rail in parallel with R2.',
                        'Power on with 10.0V DC.'
                      ],
                      powerSupply: '10.0V DC regulated',
                      safetyNotes: ['Ensure supply polarity is correct before energizing breadboard rails.']
                    },
                    measureIt: {
                      tool: 'DMM',
                      mode: 'DC Volts & DC Current (mA)',
                      testPoints: [
                        { point: 'V_nodeA', probeConnection: 'Red on Node A, Black on GND', expectedValue: '3.33V' },
                        { point: 'V_R1', probeConnection: 'Across R1 leads', expectedValue: '6.67V (KVL: 6.67V + 3.33V = 10.0V)' },
                        { point: 'I_total', probeConnection: 'Series entering R1', expectedValue: '6.67 mA' },
                        { point: 'I_R2, I_R3', probeConnection: 'Series into R2 or R3 branch', expectedValue: '3.33 mA each (KCL: 3.33 + 3.33 = 6.67 mA)' }
                      ],
                      abnormalReadingNotes: 'If Node A reads 10V, R2 and R3 are disconnected or open circuit.'
                    },
                    troubleshootIt: {
                      symptom: 'Node A voltage is 0V despite power switch on',
                      possibleCauses: [
                        'R1 is open-circuit or not seated in the breadboard contacts',
                        'Node A is accidentally shorted to the Ground rail via a jumper wire',
                        'Power supply current limit is tripping at 0 mA'
                      ],
                      diagnosticSteps: [
                        'Measure voltage directly at power supply terminals to confirm 10V presence.',
                        'Measure resistance from Node A to GND with power OFF (should measure ~500 Ω for parallel 1kΩ resistors).',
                        'If resistance is 0 Ω, locate and remove breadboard short.'
                      ],
                      fix: 'Reseat R1 leads firmly and remove accidental bridge wire touching GND.'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-kcl-1',
                        question: 'A node has three wires. 12 mA flows in on wire 1, and 5 mA flows out on wire 2. According to KCL, what must flow on wire 3?',
                        options: [
                          '7 mA flowing out',
                          '7 mA flowing in',
                          '17 mA flowing out',
                          '0 mA'
                        ],
                        correctIndex: 0,
                        explanation: 'Sum of currents entering = sum of currents leaving. 12 mA in = 5 mA out + I3 out => I3 = 12 - 5 = 7 mA leaving the node.',
                        difficulty: 'EASY'
                      },
                      {
                        id: 'q-kvl-1',
                        question: 'A single closed loop contains a 12V battery and three resistors in series. If V_R1 = 3V and V_R2 = 4V, what is the voltage drop across V_R3 according to KVL?',
                        options: [
                          '12V',
                          '5V',
                          '7V',
                          '1V'
                        ],
                        correctIndex: 1,
                        explanation: 'By KVL, the total source voltage must equal the sum of drops: 12V = 3V + 4V + V_R3 => V_R3 = 12V - 7V = 5V.',
                        difficulty: 'EASY'
                      }
                    ],
                    oneLineRevisionNote: 'KCL preserves charge (sum of branch currents = 0); KVL preserves energy (sum of loop voltages = 0).'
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
  // 02 BASIC COMPONENTS
  // ==========================================
  {
    id: 'folder-02-basic-components',
    folderNumber: 2,
    folderCode: '02',
    title: 'Basic Components',
    description: 'Resistors, capacitors, inductors, diodes, transformers, relays, switches, and protective devices: construction, physical behavior, and practical testing.',
    level: 'LEVEL 1 — FOUNDATION',
    levelNumber: 1,
    iconName: 'Cpu',
    estimatedHours: 30,
    prerequisites: ['01 Electronics Foundations'],
    prerequisiteFolderIds: ['folder-01-foundations'],
    relatedComponents: ['Ceramic Capacitor', 'Electrolytic Capacitor', '1N4148 Diode', '1N4007 Diode', 'Inductor Choke', 'SPDT Switch'],
    relatedBooks: [
      {
        bookId: 'practical-electronics-inventors',
        title: 'Practical Electronics for Inventors (4th Ed.)',
        author: 'Paul Scherz & Simon Monk',
        relevanceNote: 'Chapter 3: Basic Electronic Circuit Components (Resistors, Capacitors, Inductors, Diodes)',
        isVerified: true
      },
      {
        bookId: 'the-art-of-electronics',
        title: 'The Art of Electronics (3rd Ed.)',
        author: 'Paul Horowitz & Winfield Hill',
        relevanceNote: 'Chapter 1: Passive Components & Diodes',
        isVerified: true
      }
    ],
    calculators: [
      { formulaId: 'rc_cutoff_freq', name: 'RC Cutoff Frequency (fc = 1 / (2πRC))', equation: 'fc = 1 / (2 * pi * R * C)', description: 'Calculates -3dB cutoff frequency for RC filter' },
      { formulaId: 'cap_reactance', name: 'Capacitive Reactance (Xc = 1 / (2πfC))', equation: 'Xc = 1 / (2 * pi * f * C)', description: 'Calculates AC impedance of a capacitor' }
    ],
    workbenchPresets: [
      { presetId: 'rc-transient-curve', name: 'RC Step Response (Charging & Discharging)', category: 'Transient Analysis', description: 'Real-time capacitor exponential charge and discharge dynamics' },
      { presetId: 'diode-rectifier-dc', name: 'Diode Rectifier & Clipper', category: 'Semiconductor Analysis', description: 'Forward voltage drop Vf and rectification behavior' }
    ],
    labs: [
      {
        id: 'lab-02-cap-charge',
        folderId: 'folder-02-basic-components',
        title: 'Lab 2.1: Measuring Capacitor Charging Curve & Time Constant (τ = R × C)',
        objective: 'Observe real capacitor charging on a DMM or oscilloscope and measure the time to reach 63.2% of supply voltage.',
        equipment: ['Stopwatch or Oscilloscope', 'DMM', 'Breadboard', '5V or 9V DC source'],
        components: ['100 µF 25V Electrolytic Capacitor', '100 kΩ Resistor', 'SPDT Toggle Switch'],
        safetyWarnings: [
          'Electrolytic capacitors are POLARIZED! Connecting backwards will cause internal gas buildup and rupture.',
          'Always observe the stripe on the capacitor marking the negative terminal.'
        ],
        procedureSteps: [
          '1. Connect a 100 kΩ resistor in series with a 100 µF capacitor across 9V.',
          '2. Calculate theoretical time constant: τ = R × C = 100,000 Ω × 0.0001 F = 10.0 seconds.',
          '3. Connect DMM in DC Volts mode across the capacitor.',
          '4. Flip switch and record voltage at t = 10s (should be 63.2% of 9V = 5.69V).'
        ],
        expectedObservations: 'Voltage rises quickly at first, then slows down exponentially, approaching 9.0V at 5τ (~50 seconds).',
        status: 'AVAILABLE'
      }
    ],
    projects: [
      {
        id: 'proj-02-unregulated-linear-filter',
        folderId: 'folder-02-basic-components',
        title: 'Project 2: Filtered Full-Wave Bridge Rectifier & DC Filter Bank',
        level: 'Foundation',
        description: 'Construct a complete AC-to-DC rectifier using 4x 1N4007 diodes and a reservoir capacitor bank to reduce ripple voltage below 500 mV.',
        specifications: ['Input: 12V AC step-down transformer', 'Output: ~15V DC with < 500mV peak-to-peak ripple at 100mA load', 'Equipped with bleed resistor for safety'],
        schematicConcept: 'Transformer secondary -> 4-diode bridge -> 1000 µF reservoir cap -> 10 kΩ bleeder resistor.',
        billOfMaterials: ['4x 1N4007 diodes', '1x 1000 µF 25V electrolytic capacitor', '1x 100 nF ceramic capacitor', '1x 4.7 kΩ 1W bleeder resistor'],
        status: 'AVAILABLE',
        estimatedHours: 4
      }
    ],
    modules: [
      {
        id: 'mod-02-01-capacitors',
        folderId: 'folder-02-basic-components',
        moduleNumber: 1,
        title: 'Capacitors: Electrostatic Energy Storage',
        description: 'Understand what capacitors physically do: store charge, block DC, pass AC, and stabilize voltages.',
        chapters: [
          {
            id: 'ch-02-01-01-cap-fundamentals',
            moduleId: 'mod-02-01-capacitors',
            folderId: 'folder-02-basic-components',
            chapterNumber: 1,
            title: 'How Capacitors Work',
            description: 'Dielectrics, plate area, charging curves, ESR, and types.',
            topics: [
              {
                id: 'top-02-01-01-01-cap-behavior',
                chapterId: 'ch-02-01-01-cap-fundamentals',
                moduleId: 'mod-02-01-capacitors',
                folderId: 'folder-02-basic-components',
                topicNumber: 1,
                title: 'Capacitor Charge & Discharge Dynamics',
                description: 'Physical intuition of charge accumulation on metal plates.',
                lessons: [
                  {
                    id: 'lesson-02-capacitor-storage',
                    topicId: 'top-02-01-01-01-cap-behavior',
                    chapterId: 'ch-02-01-01-cap-fundamentals',
                    moduleId: 'mod-02-01-capacitors',
                    folderId: 'folder-02-basic-components',
                    lessonNumber: 1,
                    title: 'What Happens Inside a Capacitor When It Charges?',
                    shortDescription: 'Visualize electric fields: why a capacitor resists sudden voltage changes and acts like a tiny battery.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 25,
                    prerequisites: ['01 Electronics Foundations'],
                    keyComponents: ['Electrolytic Capacitor (100µF)', 'Resistor (10kΩ)', 'LED'],
                    whatIsIt: 'A capacitor consists of two conducting plates separated by an insulating dielectric. It stores electrical energy in an electric field.',
                    whyDoWeNeedIt: 'Batteries respond too slowly to microsecond current demands. Capacitors provide instantaneous current surges and smooth out noisy power lines.',
                    physicalIntuition: 'Think of an elastic rubber diaphragm stretched across a pipe. Water cannot cross the membrane, but flexing it allows water to push back and forth.',
                    realWorldAnalogy: 'A hydraulic water accumulator or an elevated water tank buffering sudden toilet flushes so tap pressure does not drop.',
                    realWorldApplication: 'Power supply decoupling capacitors placed next to microcontrollers, audio tone controls, and camera flash units.',
                    calculatorRef: {
                      formulaId: 'rc_cutoff_freq',
                      name: 'RC Filter Cutoff Frequency',
                      equation: 'fc = 1 / (2πRC)',
                      description: 'Calculate frequency where capacitive reactance equals resistance.'
                    },
                    workbenchRef: {
                      presetId: 'rc-transient-curve',
                      name: 'RC Step Response',
                      category: 'Transient Analysis',
                      description: 'Simulate capacitor charging curve across time constants.'
                    },
                    visualDiagram: {
                      type: 'flow',
                      title: 'Capacitor Electrostatic Field & Plate Polarization',
                      description: 'Electrons gather on the negative plate and are repelled from the positive plate, creating an electric field across the dielectric.',
                      asciiArt: `  (+ Battery) -------> [ + + + + + + Metal Plate ]
                             | | | | | | (Electric Field E in Dielectric)
  (- Battery) -------> [ - - - - - - Metal Plate ]
  
  Current I(t) starts MAXIMUM and decays to ZERO as V(t) approaches V_supply.`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f02-v-capacitor-photo',
                        kind: 'PHOTO',
                        placement: 'INTRO',
                        title: 'Real electrolytics: read the can before you wire it',
                        caption: 'A family of real electrolytic capacitors. Look at the two blue radial cans in the middle: the value and voltage rating are printed on the sleeve (1000 \u00b5F 16 V, 3300 \u00b5F 25 V), and the dark stripe down one side \u2014 marked with minus signs \u2014 identifies the negative leg. That stripe is this lesson\u2019s safety rule made visible: an electrolytic fitted backwards can vent violently.',
                        photo: {
                          src: '/photos/syl-f02-capacitor-cans.jpg',
                          alt: 'A collection of electrolytic capacitors of many sizes, the blue radial cans showing printed microfarad and voltage ratings and a dark negative stripe',
                          fileName: 'Electrolytic capacitors-P1090328.JPG',
                          credit: 'Elcap',
                          license: 'CC0 1.0',
                          licenseUrl: 'http://creativecommons.org/publicdomain/zero/1.0/deed.en',
                          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Electrolytic_capacitors-P1090328.JPG'
                        }
                      },
                      {
                        id: 'syl-f02-v-capacitor-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'Charging, drawn three ways: circuit, plates, curve',
                        caption: 'The lesson\u2019s own build \u2014 5 V, pushbutton, 100 \u00b5F with a 1 k\u03a9 charged through a series 1 kΩ (the LED branch is fitted only for the discharge phase) \u2014 then a zoom between the plates, where the energy actually lives as an electric field in the dielectric, and finally the charging curve: \u03c4 = RC = 0.1 s, 3.16 V at one time constant, full by about 5\u03c4 \u2248 0.5 s, exactly the rise your Measure It step predicts.',
                        primary: true,
                        diagramId: 'syl-f02-d-capacitor-charge'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: '100 µF 16V Electrolytic Cap', value: '100 µF' },
                        { name: '1 kΩ Resistor', value: '1000 Ω' },
                        { name: 'Red 5mm LED', value: 'Vf = 2.0V' },
                        { name: 'Pushbutton Switch', value: 'Momentary NO' }
                      ],
                      schematicAscii: `  CHARGING PATH: (+5V) ---[ Pushbutton ]---[ 1 kΩ ]---+ (Capacitor +)
                                                        |
                                                     [100µF Cap]
                                                        |
                                                      (GND)
  DISCHARGE PATH (supply disconnected): (Capacitor +) ---[ 1 kΩ ]--->|--- (GND)
                                                               (LED, in series with the 1 kΩ)`,
                      wiringSteps: [
                        'CHARGING PATH: place the 100 µF capacitor across the power rails (observe (-) stripe to GND) and wire the 1 kΩ resistor in SERIES in the charging path: +5V → pushbutton → 1 kΩ → capacitor positive leg. Leave the LED out for this phase.',
                        'Press and hold the button for about 1 second: charging runs THROUGH the 1 kΩ, so τ_charge = R × C = 1 kΩ × 100 µF = 0.10 s — expect ≈3.16 V (63.2% of 5 V) at t = τ and ≈5.0 V after ~5τ ≈ 0.5 s.',
                        'DISCHARGE PATH: release the button and disconnect the +5V lead, then connect the LED in series with the same 1 kΩ resistor directly across the capacitor (LED anode to capacitor +, cathode toward GND).',
                        'Watch the LED fade: discharge runs through the LED branch (1 kΩ + LED) — initial current ≈ (5.0 − 2.0) V / 1 kΩ ≈ 3 mA, nominal τ_discharge = 1 kΩ × 100 µF = 0.10 s, with the capacitor voltage falling toward the LED forward voltage (≈2.0 V) as the LED fades out.'
                      ],
                      powerSupply: '5V DC Supply or USB Breakout',
                      safetyNotes: ['Never reverse polarity on an electrolytic capacitor. Overvoltage will boil the electrolyte and vent violently.']
                    },
                    measureIt: {
                      tool: 'DMM',
                      mode: 'DC Volts',
                      testPoints: [
                        { point: 'Across Capacitor during charge', probeConnection: 'Red on (+), Black on (-)', expectedValue: 'Rises from 0V to 5.0V in ~0.5s' },
                        { point: 'Across Capacitor after release', probeConnection: 'Red on (+), Black on (-)', expectedValue: 'Decays from 5.0V to 2.0V as LED fades' }
                      ],
                      abnormalReadingNotes: 'If voltage drops instantly to 0V upon releasing switch, capacitor is shorted or not properly connected.'
                    },
                    troubleshootIt: {
                      symptom: 'Capacitor is hot to touch or bulging',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Is the negative stripe connected to the negative/lower potential rail?', yesNext: 'Proceed to step 2', noNext: 'Reverse capacitor immediately; it was installed backwards' },
                        { stepNumber: 2, checkDescription: 'Is supply voltage less than the voltage rating printed on the can?', yesNext: 'Check for excessive high-frequency ripple current', noNext: 'Replace with higher voltage rated capacitor (e.g. 25V or 35V)' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'A capacitor stores electricity like a small rechargeable reservoir. When power dips, it fills in the gap.',
                      level2Engineering: 'Charge stored is Q = C × V. The current-voltage relationship is I = C × (dV/dt). Because dV cannot be infinite, the voltage across a capacitor cannot change instantaneously.',
                      level3Physics: 'Capacitance C = ε0 × εr × (A / d). The dielectric contains dipoles that align against the applied electric field, reducing internal field strength and allowing more charge to be stored for the same potential.',
                      level4Math: 'RC charging equation: V(t) = V_supply * (1 - e^(-t/RC)). At t = τ = RC, V(τ) = V_supply * (1 - 1/e) ≈ 0.632 * V_supply. Energy stored is E = (1/2) * C * V².',
                      level5Research: 'Electric double-layer supercapacitors (EDLCs) achieve hundreds of Farads via Helmholtz layers on porous high-surface-area activated carbon with nanometer-scale charge separation distances.'
                    },
                    punjabiGuide: {
                      technicalTerm: 'Capacitor (ਕਪੈਸਿਟਰ)',
                      simpleEnglish: 'A component that stores electrical energy in an electrostatic field.',
                      punjabiText: 'ਕਪੈਸਿਟਰ (Capacitor) ਇੱਕ ਬਿਜਲਈ ਟੈਂਕੀ ਵਾਂਗ ਹੈ ਜੋ ਚਾਰਜ ਨੂੰ ਸੰਭਾਲ ਕੇ ਰੱਖਦਾ ਹੈ। ਜਦੋਂ ਵੋਲਟੇਜ ਅਚਾਨਕ ਘਟਦੀ ਹੈ, ਤਾਂ ਇਹ ਆਪਣਾ ਸੰਭਾਲਿਆ ਹੋਇਆ ਕਰੰਟ ਦੇ ਕੇ ਵੋਲਟੇਜ ਨੂੰ ਸਥਿਰ ਰੱਖਦਾ ਹੈ।',
                      practicalExample: 'ਪੱਖੇ ਦਾ ਕਪੈਸਿਟਰ ਜਾਂ ਕੈਮਰੇ ਦੀ ਫਲੈਸ਼, ਜੋ ਇੱਕਦਮ ਤੇਜ਼ ਬਿਜਲੀ ਛੱਡਦੀ ਹੈ।',
                      technicalInterpretation: 'I = C (dV/dt) ਕਾਰਨ ਕਪੈਸਿਟਰ ਵੋਲਟੇਜ ਦੇ ਅਚਾਨਕ ਬਦਲਾਅ ਦਾ ਵਿਰੋਧ ਕਰਦਾ ਹੈ ਅਤੇ DC ਨੂੰ ਰੋਕ ਕੇ AC ਨੂੰ ਲੰਘਣ ਦਿੰਦਾ ਹੈ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-cap-1',
                        question: 'What happens to the current flowing into a capacitor as it reaches full charge from a constant DC voltage source?',
                        options: [
                          'Current increases toward infinity.',
                          'Current decreases exponentially to zero.',
                          'Current stays constant at V / R.',
                          'Current oscillates back and forth.'
                        ],
                        correctIndex: 1,
                        explanation: 'As plate voltage approaches source voltage, the driving potential difference (V_source - V_cap) drops to zero, so current I = (V_source - V_cap)/R decays to zero.',
                        difficulty: 'MEDIUM'
                      }
                    ],
                    oneLineRevisionNote: 'A capacitor opposes sudden voltage changes: I = C (dV/dt); stores energy in an electric field: E = 1/2 CV².'
                  }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'mod-02-02-inductors',
        folderId: 'folder-02-basic-components',
        moduleNumber: 2,
        title: 'Inductors & Magnetic Energy Storage',
        description: 'Understand coil behavior, Faraday and Lenz laws, magnetic field collapse, back-EMF spikes, and flyback protection.',
        chapters: [
          {
            id: 'ch-02-02-01-inductor-behavior',
            moduleId: 'mod-02-02-inductors',
            folderId: 'folder-02-basic-components',
            chapterNumber: 1,
            title: 'How Inductors Oppose Current Changes',
            description: 'Magnetic flux linkage, inductance (Henry), back-EMF equation V = L(di/dt), and coil saturation.',
            topics: [
              {
                id: 'top-02-02-01-01-back-emf-topic',
                chapterId: 'ch-02-02-01-inductor-behavior',
                moduleId: 'mod-02-02-inductors',
                folderId: 'folder-02-basic-components',
                topicNumber: 1,
                title: 'Inductive Kickback & Flyback Protection',
                description: 'Why collapsing magnetic fields generate dangerous high-voltage spikes and how flyback diodes clamp them.',
                lessons: [
                  {
                    id: 'lesson-02-inductor-flyback',
                    topicId: 'top-02-02-01-01-back-emf-topic',
                    chapterId: 'ch-02-02-01-inductor-behavior',
                    moduleId: 'mod-02-02-inductors',
                    folderId: 'folder-02-basic-components',
                    lessonNumber: 1,
                    title: 'Inductive Kickback: Why Coils Spike and How to Snub Them',
                    shortDescription: 'Master V = -L (di/dt): see why switching off a relay coil creates a spike well over 100 V — it can exceed 150 V — that destroys transistors, and how to tame it.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 30,
                    prerequisites: ['01 Electronics Foundations'],
                    keyComponents: ['12V Relay or 10mH Inductor', '1N4007 Diode', 'NPN Transistor (2N2222/2N3904)', 'Oscilloscope'],
                    whatIsIt: 'An inductor stores energy in a magnetic field proportional to current (E = 1/2 L I²). When current is abruptly stopped, the collapsing field generates a massive reverse voltage spike called back-EMF.',
                    whyDoWeNeedIt: 'Without a flyback clamping diode (snubber), relay coils, solenoid valves, and stepper motors will instantly destroy driving microcontrollers, MOSFETs, and transistors with overvoltage breakdown.',
                    physicalIntuition: 'An inductor behaves like mechanical momentum or heavy water inertia in a pipe. If you slam a valve shut on moving water, water hammer creates a huge pressure spike against the valve walls.',
                    realWorldAnalogy: 'Water hammer in domestic plumbing when a tap is turned off suddenly. In electronics, the magnetic field momentum converts directly into high voltage.',
                    realWorldApplication: 'Relay driver circuits in automotive body controllers, DC motor H-bridges, flyback converters, and switch-mode buck/boost inductors.',
                    deepPunjabi: {
                      technicalTerm: 'Inductive Kickback (Back-EMF) & Flyback Protection',
                      simpleEnglish: 'A coil creates a huge reverse voltage spike when current is suddenly disconnected. A diode placed across the coil safely recycles this energy.',
                      punjabiExplanation: 'ਇੰਡਕਟਰ (ਕੋਇਲ) ਕਰੰਟ ਦੇ ਬਦਲਣ ਦਾ ਵਿਰੋਧ ਕਰਦਾ ਹੈ। ਜਦੋਂ ਸਵਿੱਚ ਖੋਲ੍ਹ ਕੇ ਕਰੰਟ ਨੂੰ ਇਕਦਮ ਬੰਦ ਕੀਤਾ ਜਾਂਦਾ ਹੈ, ਤਾਂ ਕੋਇਲ ਦਾ ਚੁੰਬਕੀ ਖੇਤਰ ਢਹਿ ਢੇਰੀ ਹੁੰਦਾ ਹੈ ਅਤੇ ਸੈਂਕੜੇ ਵੋਲਟਾਂ ਦਾ ਉਲਟਾ ਝਟਕਾ (back-EMF spike) ਮਾਰਦਾ ਹੈ। ਇਹ ਝਟਕਾ ਕੰਟਰੋਲਿੰਗ ਟਰਾਂਜਿਸਟਰ ਨੂੰ ਸਾੜ ਸਕਦਾ ਹੈ, ਇਸ ਲਈ ਕੋਇਲ ਦੇ ਸਮਾਨਾਂਤਰ ਇੱਕ ਫਲਾਈਬੈਕ ਡਾਇਓਡ (1N4007) ਲਗਾਉਣਾ ਲਾਜ਼ਮੀ ਹੁੰਦਾ ਹੈ।',
                      practicalMetaphor: 'ਜਿਵੇਂ ਤੇਜ਼ ਚੱਲਦੇ ਪਾਣੀ ਦਾ ਵਾਲਵ ਇਕਦਮ ਬੰਦ ਕਰਨ ਤੇ ਪਾਈਪ ਵਿੱਚ ਝਟਕਾ (water hammer) ਲੱਗਦਾ ਹੈ।'
                    },
                    calculatorRef: {
                      formulaId: 'cap_reactance',
                      name: 'Inductive Reactance (XL = 2πfL)',
                      equation: 'XL = 2 * pi * f * L',
                      description: 'Calculate AC impedance of an inductor.'
                    },
                    workbenchRef: {
                      presetId: 'rl-transient-curve',
                      name: 'RL Transient & Inductive Kickback',
                      category: 'Transient Analysis',
                      description: 'Simulate di/dt current decay and voltage spike clamping across a freewheeling diode.'
                    },
                    visualDiagram: {
                      type: 'circuit',
                      title: 'Relay Coil Driver with Flyback Diode Clamping',
                      description: 'The diode is installed in reverse bias across the coil so it only conducts during the back-EMF spike.',
                      asciiArt: `              +12V DC
                 |
                 +----------+
                 |          |
               [Coil]    [ 1N4007 ]
              (Relay)   (Cathode to +12V,
                 |       Anode to Collector)
                 +----------+
                 |
             C /
   Base >--[1k]--| 2N2222 NPN
             E \\
                 |
                GND`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f02-v-inductor-photo',
                        kind: 'PHOTO',
                        placement: 'INTRO',
                        title: 'A real relay on its driver board: the coil lives in the blue cube',
                        caption: 'A real relay module of the kind this lesson drives. The blue cube is the relay itself \u2014 inside it is the coil this lesson is about \u2014 printed SRD-05VDC-SL-C, a 5 V-coil part (this lesson\u2019s bench relay is 12 V, but the driver problem is identical). The screw terminals on the left are its switch contacts; the three pins on the right take the control side, and the small driver parts along the bottom edge switch the coil current \u2014 the stage the flyback diode exists to protect.',
                        photo: {
                          src: '/photos/syl-f02-inductor-relays.jpg',
                          alt: 'A blue Songle SRD-05VDC-SL-C relay mounted on a small black module board, with screw terminals on the left and three control pins on the right',
                          fileName: 'SRD-05VDC-SL-C 5V one-channel relay module.jpg',
                          credit: 'Suyash Dwivedi',
                          license: 'CC BY-SA 4.0',
                          licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
                          sourceUrl: 'https://commons.wikimedia.org/wiki/File:SRD-05VDC-SL-C_5V_one-channel_relay_module.jpg'
                        }
                      },
                      {
                        id: 'syl-f02-v-inductor-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'The relay driver, and the moment it tries to kill its transistor',
                        caption: 'The lesson\u2019s bench circuit drawn properly: 12 V relay coil driven by a 2N2222 through a 1 k\u03a9 base resistor, with the 1N4007 parked across the coil \u2014 cathode (stripe) to +12 V, so it sleeps while the transistor is on. The scope panel underneath is the Measure It story: without the diode the collector spikes past 100 V for under 2 \u00b5s at every switch-off; with it, the collector is held at 12.7 V while the coil\u2019s stored energy circulates and dies as heat.',
                        primary: true,
                        diagramId: 'syl-f02-d-inductor-flyback'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: '12V DC Relay or 10 mH Power Inductor', value: '12V / 10 mH' },
                        { name: '2N2222 or 2N3904 NPN Transistor', value: 'TO-92' },
                        { name: '1N4007 or 1N4148 Diode', value: '1000V 1A' },
                        { name: '1 kΩ Resistor', value: '1/4W' }
                      ],
                      schematicAscii: `  (+12V) ---+---[Coil]---+--- Collector (2N2222)
            +---|<-1N4007|-+`,
                      wiringSteps: [
                        'Connect the relay coil between +12V and the NPN transistor Collector.',
                        'Connect the transistor Emitter to GND.',
                        'Connect a 1 kΩ base resistor to an input switch or 5V logic signal.',
                        'CRITICAL: Connect 1N4007 Cathode (stripe) to +12V and Anode to the Collector.',
                        'Observe that when the transistor turns off, the spike is clamped to 12.7V.'
                      ],
                      powerSupply: '12V DC Bench Supply',
                      safetyNotes: ['Without the diode, probe voltages can exceed 150V and damage low-voltage oscilloscope inputs.', 'Pinout warning: "2N2222" pinout depends on manufacturer and prefix — onsemi P2N2222A in TO-92 is C-B-E, not the E-B-C shown here for the 2N3904 / typical 2N2222A. Check the datasheet of the exact part in your hand before substituting.']
                    },
                    measureIt: {
                      tool: 'Oscilloscope',
                      mode: 'DC Coupling, Edge Trigger on Falling Edge',
                      testPoints: [
                        { point: 'Collector without Diode', probeConnection: '10x Probe on Collector', expectedValue: '> 100V spike lasting < 2 µs (Dangerous)' },
                        { point: 'Collector with Diode', probeConnection: '10x Probe on Collector', expectedValue: 'Clamped cleanly to 12.7V (12V + 0.7V Vf)' }
                      ],
                      abnormalReadingNotes: 'If the diode gets hot, ensure it is oriented in REVERSE bias across the coil, not forward bias!'
                    },
                    troubleshootIt: {
                      symptom: 'Transistor collector-to-emitter shorts after a few switching cycles',
                      possibleCauses: [
                        'Missing flyback diode across inductive coil load',
                        'Flyback diode was installed backwards and blew instantly',
                        'Diode response time was too slow for very high-frequency PWM switching'
                      ],
                      diagnosticSteps: [
                        'Inspect board to see if flyback diode is present across the coil.',
                        'Use DMM diode mode to check transistor Collector-to-Emitter continuity with power OFF.',
                        'If C-E reads 0 Ω in both directions, the transistor is permanently punctured by overvoltage.'
                      ],
                      fix: 'Replace the blown transistor and install a 1N4007 (or UF4007 / Schottky SS14 for PWM) across the coil.'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-ind-1',
                        question: 'Why does an inductor produce a high voltage spike when the circuit switch is suddenly opened?',
                        options: [
                          'Because the coil turns act as capacitors storing massive charge.',
                          'Because V = -L (di/dt); an extremely rapid drop in current (dt -> 0) creates an enormous induced voltage.',
                          'Because the wire resistance increases to infinity.',
                          'Because the magnetic field expands outward forever.'
                        ],
                        correctIndex: 1,
                        explanation: 'Inductors obey V = -L (di/dt). When current collapses in nanoseconds, di/dt is a massive negative number, resulting in a giant induced voltage spike.',
                        difficulty: 'MEDIUM'
                      }
                    ],
                    oneLineRevisionNote: 'Always install a reverse-biased flyback diode across any inductive load (relay, motor, solenoid) to clamp destructive back-EMF. Sign bridge: this lesson uses the EMF form V = −L·di/dt (the induced voltage opposing the change); the Inductors chapter writes the same law as the passive-sign voltage drop V_L = L·di/dt — same physics, opposite sign convention.'
                  }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'mod-02-03-diodes',
        folderId: 'folder-02-basic-components',
        moduleNumber: 3,
        title: 'Diodes: The One-Way Semiconductor Valve',
        description: 'Explore PN junction physics, forward voltage drop (Vf = 0.7V silicon), reverse breakdown, and bridge rectification.',
        chapters: [
          {
            id: 'ch-02-03-01-diode-fundamentals',
            moduleId: 'mod-02-03-diodes',
            folderId: 'folder-02-basic-components',
            chapterNumber: 1,
            title: 'PN Junction Physics & Rectification',
            description: 'Understand depletion layer barrier potential, Shockley diode equation, reverse leakage, and peak inverse voltage.',
            topics: [
              {
                id: 'top-02-03-01-01-diode-core-topic',
                chapterId: 'ch-02-03-01-diode-fundamentals',
                moduleId: 'mod-02-03-diodes',
                folderId: 'folder-02-basic-components',
                topicNumber: 1,
                title: 'Diode Conduction, Forward Drop & Full-Wave Rectification',
                description: 'Measure the 0.7V forward threshold and observe AC conversion into smooth DC.',
                lessons: [
                  {
                    id: 'lesson-02-diode-rectification',
                    topicId: 'top-02-03-01-01-diode-core-topic',
                    chapterId: 'ch-02-03-01-diode-fundamentals',
                    moduleId: 'mod-02-03-diodes',
                    folderId: 'folder-02-basic-components',
                    lessonNumber: 1,
                    title: 'Diodes in Practice: Forward Drop, Threshold & Full-Wave Bridges',
                    shortDescription: 'Discover why standard silicon diodes drop ~0.7V, how a Schottky diode drops less (1N5819: ≈0.45 V typical, 0.60 V max at 1 A), and how 4 diodes convert AC into DC.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 30,
                    prerequisites: ['01 Electronics Foundations'],
                    keyComponents: ['1N4007 Silicon Diode', '1N5819 Schottky Diode', '1 kΩ Resistor', 'AC Step-Down Transformer or Function Generator'],
                    whatIsIt: 'A diode is a semiconductor component that allows current to flow freely in one direction (Anode to Cathode) while blocking current in the opposite direction.',
                    whyDoWeNeedIt: 'Diodes are the basis of all AC-to-DC power supplies, reverse polarity protection for battery devices, radio signal detectors, and logic gates.',
                    physicalIntuition: 'Think of a one-way mechanical check valve in a pipe with an internal spring: the water must build up 0.7 bar of pressure just to push the spring open before any flow occurs.',
                    realWorldAnalogy: 'A turnstile that lets people walk through in one direction only, requiring a small push to open the gate.',
                    realWorldApplication: 'Smartphone chargers converting 230V AC to 5V DC, solar panel anti-drain diodes, reverse battery insertion protection in power tools.',
                    deepPunjabi: {
                      technicalTerm: 'Diode Rectification & Forward Drop (Vf)',
                      simpleEnglish: 'A diode only allows electric current to flow in one direction and takes a small 0.7V toll fee to open.',
                      punjabiExplanation: 'ਡਾਇਓਡ ਇਲੈਕਟ੍ਰਾਨਿਕਸ ਦਾ ਇੱਕ-ਤਰਫ਼ਾ ਵਾਲਵ (check valve) ਹੈ ਜੋ ਕਰੰਟ ਨੂੰ ਸਿਰਫ ਐਨੋਡ ਤੋਂ ਕੈਥੋਡ ਵੱਲ ਜਾਣ ਦਿੰਦਾ ਹੈ ਅਤੇ ਉਲਟਾ ਕਰੰਟ ਰੋਕਦਾ ਹੈ। ਸਿਲੀਕਾਨ ਡਾਇਓਡ (ਜਿਵੇਂ 1N4007) ਕਰੰਟ ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਲਗਭਗ 0.7 ਵੋਲਟ (Vf) ਦਾ ਡ੍ਰੌਪ ਲੈਂਦਾ ਹੈ, ਜਦਕਿ ਸ਼ੌਟਕੀ ਡਾਇਓਡ (1N5819) 1 A ਤੇ ਲਗਭਗ 0.45 ਵੋਲਟ (Vf typ; ਵੱਧ ਤੋਂ ਵੱਧ 0.60 V) ਲੈਂਦਾ ਹੈ — 0.3 ਵੋਲਟ ਵਾਲਾ ਅੰਕੜਾ ਸਿਰਫ ~0.1 A ਤੇ ਲਾਗੂ ਹੁੰਦਾ ਹੈ। 4 ਡਾਇਓਡ ਮਿਲ ਕੇ AC ਨੂੰ DC ਵਿੱਚ ਬਦਲਣ ਵਾਲਾ ਬ੍ਰਿਜ ਰੈਕਟੀਫਾਇਰ ਬਣਾਉਂਦੇ ਹਨ।',
                      practicalMetaphor: 'ਜਿਵੇਂ ਸੜਕ ਦਾ ਇੱਕ-ਤਰਫ਼ਾ ਟੋਲ ਪਲਾਜ਼ਾ: ਗੱਡੀਆਂ ਸਿਰਫ ਇੱਕੋ ਦਿਸ਼ਾ ਵਿੱਚ ਜਾ ਸਕਦੀਆਂ ਹਨ ਅਤੇ ਲੰਘਣ ਲਈ ਨਿਸ਼ਚਿਤ ਟੋਲ (0.7V) ਦੇਣਾ ਪੈਂਦਾ ਹੈ।'
                    },
                    calculatorRef: {
                      formulaId: 'ohms_law_v',
                      name: "Ohm's Law: Voltage (V = I × R)",
                      equation: 'V = I * R',
                      description: 'Calculate load voltage after diode drop.'
                    },
                    workbenchRef: {
                      presetId: 'diode-rectifier-dc',
                      name: 'Diode Rectifier & Full-Wave Bridge',
                      category: 'Semiconductor Analysis',
                      description: 'Observe half-wave and full-wave rectification waveforms and forward conduction knee.'
                    },
                    visualDiagram: {
                      type: 'circuit',
                      title: 'Diode Forward Bias vs Reverse Bias & Bridge Rectifier',
                      description: 'Current flows when Anode voltage exceeds Cathode by 0.7V. In reverse bias, leakage is in nanoamps.',
                      asciiArt: `  Forward Bias (ON):
  (+5V) --->|---[ R = 1kΩ ]---> GND
         Anode  Cathode
         V_diode = 0.7V, V_resistor = 4.3V, I = 4.3 mA

  Reverse Bias (OFF):
  (+5V) ---|/<---[ R = 1kΩ ]---> GND
         Cathode  Anode
         V_diode = 5.0V, V_resistor = 0.0V, I ≈ 0 nA`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f02-v-diode-photo',
                        kind: 'PHOTO',
                        placement: 'INTRO',
                        title: 'The lesson\u2019s diode, life-size: find the band',
                        caption: 'A real 1N4007 under magnification. The silver band at the left-hand end of the body is the cathode marker \u2014 the single most important marking on the part. In this lesson\u2019s build the band faces away from the +5 V rail, toward the load; fit it the other way and the diode simply never conducts.',
                        photo: {
                          src: '/photos/syl-f02-diode-1n4007.jpg',
                          alt: 'Macro photograph of a 1N4007 diode showing the silver cathode band at one end of its black body',
                          fileName: 'Diode 1N4007.jpg',
                          credit: 'Zxelt',
                          license: 'CC0 1.0',
                          licenseUrl: 'http://creativecommons.org/publicdomain/zero/1.0/deed.en',
                          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Diode_1N4007.jpg'
                        }
                      },
                      {
                        id: 'syl-f02-v-diode-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'Four diodes, one-way traffic: the full-wave bridge',
                        caption: 'The bridge from the lesson title, drawn properly: whichever AC terminal goes positive, one diode pair conducts and the load current still flows top to bottom \u2014 D1 + D4 on one half-cycle, D2 + D3 on the other. The panel underneath prices the toll with the lesson\u2019s bench numbers: 0.7 V per conducting silicon diode, so 5.0 V in leaves 4.3 V across the 1 k\u03a9 resistor, and every bridge peak loses 1.4 V to its two conducting diodes.',
                        primary: true,
                        diagramId: 'syl-f02-d-diode-bridge'
                      },
                      {
                        id: 'syl-f02-v-diode-bridge-photo',
                        kind: 'PHOTO',
                        placement: 'APPLICATION',
                        title: 'The bridge as one part: a real GBL04 bridge rectifier',
                        caption: 'The four-diode bridge from the diagram, bought as a single packaged part: a real GBL04 bridge rectifier, shown front and back. On the front face the four legs are marked +, ~, ~, \u2212 \u2014 the two ~ legs take the AC in, and DC comes out of + and \u2212. Every supply that uses a bridge is choosing between four separate diodes and one part like this.',
                        photo: {
                          src: '/photos/syl-f02-diode-bridge-pack.jpg',
                          alt: 'Two GBL04 bridge rectifier packages on a white background, the front one showing plus, tilde, tilde and minus markings above its four flat legs',
                          fileName: 'GBL04 diode bridge.jpg',
                          credit: 'Retired electrician',
                          license: 'CC0 1.0',
                          licenseUrl: 'http://creativecommons.org/publicdomain/zero/1.0/deed.en',
                          sourceUrl: 'https://commons.wikimedia.org/wiki/File:GBL04_diode_bridge.jpg'
                        }
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: '1N4007 Silicon Diode', value: '1000V 1A' },
                        { name: '1 kΩ Resistor', value: '1/4W' },
                        { name: '5V DC Power Source', value: '5.0V' },
                        { name: 'Breadboard and DMM', value: 'Standard' }
                      ],
                      schematicAscii: `  (+5V) --->|---[ 1 kΩ ]--- (GND)
             1N4007`,
                      wiringSteps: [
                        'Place 1N4007 on breadboard: Anode (plain side) to +5V rail, Cathode (striped silver band) to a middle row.',
                        'Connect 1 kΩ resistor from the Cathode row to the GND rail.',
                        'Measure voltage across the diode: reads ~0.65V - 0.70V.',
                        'Measure voltage across the 1 kΩ resistor: reads ~4.30V.',
                        'Reverse the diode (Cathode to +5V): resistor voltage immediately drops to 0.00V.'
                      ],
                      powerSupply: '5.0V DC regulated',
                      safetyNotes: ['Never connect a diode directly across a battery without a series current-limiting resistor; it will draw tens of amps and explode.']
                    },
                    measureIt: {
                      tool: 'DMM',
                      mode: 'Diode Test Mode & DC Volts',
                      testPoints: [
                        { point: 'Diode Test Mode (Forward)', probeConnection: 'Red on Anode, Black on Cathode', expectedValue: '0.62V - 0.71V' },
                        { point: 'Diode Test Mode (Reverse)', probeConnection: 'Black on Anode, Red on Cathode', expectedValue: 'OL (Open Loop / Infinite)' },
                        { point: 'V_load in circuit', probeConnection: 'Across 1 kΩ resistor', expectedValue: '4.3V (5.0V - 0.7V)' }
                      ],
                      abnormalReadingNotes: 'If DMM reads 0.00V in both directions, the diode is shorted. If OL in both directions, the diode junction is blown open.'
                    },
                    troubleshootIt: {
                      symptom: '5V microcontroller reset pin reads 0V after installing reverse protection diode',
                      possibleCauses: [
                        'Diode installed backwards (Cathode connected toward battery instead of circuit)',
                        'Diode forward drop reduced 3.3V supply below microcontroller minimum operating threshold (BOD trigger)',
                        'Diode junction is open circuit'
                      ],
                      diagnosticSteps: [
                        'Check the silver band on the diode body: it must face AWAY from the positive battery terminal toward the load.',
                        'Measure voltage at input and output of the diode under full system load.',
                        'If voltage drop is 0.7V on a 3.3V rail, consider replacing silicon diode with a low-drop Schottky diode (0.25V drop).'
                      ],
                      fix: 'Correct the orientation or upgrade to a Schottky diode (e.g., 1N5819).'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-dio-1',
                        question: 'A 12V battery powers a 100 Ω load through a standard silicon 1N4007 diode. What is the approximate current flowing through the load?',
                        options: [
                          '120 mA',
                          '113 mA',
                          '70 mA',
                          '0 mA'
                        ],
                        correctIndex: 1,
                        explanation: 'Silicon diode drops approximately 0.7V. Voltage across load = 12V - 0.7V = 11.3V. Current I = 11.3V / 100 Ω = 0.113 A = 113 mA.',
                        difficulty: 'EASY'
                      }
                    ],
                    oneLineRevisionNote: 'Silicon diodes require ~0.7V forward bias to conduct; a Schottky 1N5819 drops ≈0.45 V typical (0.60 V max) at 1 A — its ~0.3 V figure (0.34 V max) applies only at ≈0.1 A; reverse bias blocks current completely.'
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
  // 03 CIRCUIT ANALYSIS
  // ==========================================
  {
    id: 'folder-03-circuit-analysis',
    folderNumber: 3,
    folderCode: '03',
    title: 'Circuit Analysis',
    description: 'Master nodal and mesh analysis, Kirchhoff’s Current & Voltage Laws, Thévenin and Norton equivalents, superposition, and maximum power transfer.',
    level: 'LEVEL 1 — FOUNDATION',
    levelNumber: 1,
    iconName: 'Network',
    estimatedHours: 35,
    prerequisites: ['01 Electronics Foundations', '02 Basic Components'],
    prerequisiteFolderIds: ['folder-01-foundations', 'folder-02-basic-components'],
    relatedComponents: ['Precision Resistors', 'Trimpots', 'Linear Regulators'],
    relatedBooks: [
      {
        bookId: 'the-art-of-electronics',
        title: 'The Art of Electronics (3rd Ed.)',
        author: 'Paul Horowitz & Winfield Hill',
        relevanceNote: 'Chapter 1: Thévenin Equivalent Circuits & Voltage Dividers',
        isVerified: true
      },
      {
        bookId: 'practical-electronics-inventors',
        title: 'Practical Electronics for Inventors (4th Ed.)',
        author: 'Paul Scherz & Simon Monk',
        relevanceNote: 'Chapter 2: Circuit Analysis — KVL, KCL, Thevenin, Norton',
        isVerified: true
      }
    ],
    calculators: [
      { formulaId: 'voltage_divider', name: 'Voltage Divider Equation', equation: 'Vout = Vin * (R2 / (R1 + R2))', description: 'Calculates unloaded divider output voltage' },
      { formulaId: 'thevenin_r', name: 'Thévenin Equivalent Resistance', equation: 'Rth = R1 || R2', description: 'Calculates internal output impedance of a divider' }
    ],
    workbenchPresets: [
      { presetId: 'basic-dc-divider', name: 'Loaded Voltage Divider', category: 'DC Analysis', description: 'Analyze voltage sag when a load resistor is attached' },
      { presetId: 'thevenin-norton-equiv', name: 'Thévenin & Norton Equivalent Source', category: 'DC Analysis', description: 'Convert complex circuits to single Vth and Rth source' }
    ],
    labs: [
      {
        id: 'lab-03-thevenin-loading',
        folderId: 'folder-03-circuit-analysis',
        title: 'Lab 3.1: Measuring the Voltage Divider Loading Effect & Thévenin Source Resistance',
        objective: 'Demonstrate why a simple two-resistor voltage divider sags when loaded, and measure its Thévenin equivalent resistance.',
        equipment: ['DMM', 'Breadboard', '10V DC Supply'],
        components: ['2x 10 kΩ 1% resistors', '1x 10 kΩ load resistor', '1x 100 kΩ load resistor'],
        safetyWarnings: ['Ensure circuit connections are solid before taking DMM readings.'],
        procedureSteps: [
          '1. Build a divider with R1 = 10 kΩ and R2 = 10 kΩ powered by Vin = 10.0V.',
          '2. Measure open-circuit voltage Vout (expected: 5.0V).',
          '3. Connect RL = 100 kΩ across R2 and measure Vout (should drop to 4.76V).',
          '4. Connect RL = 10 kΩ across R2 and observe severe sag down to 3.33V!'
        ],
        expectedObservations: 'A 10 kΩ load pulls the 5V divider output down by 33% because Rload parallels R2, changing the division ratio.',
        status: 'AVAILABLE'
      }
    ],
    projects: [
      {
        id: 'proj-03-precision-attenuator',
        folderId: 'folder-03-circuit-analysis',
        title: 'Project 3: Calibrated Decade Step Voltage Attenuator',
        level: 'Foundation',
        description: 'Build a multi-range rotary switch voltage attenuator (1x, 0.1x, 0.01x) with constant 1 MΩ input impedance for oscilloscope probe matching.',
        specifications: ['Input impedance: 1.0 MΩ ± 1%', 'Attenuation factors: 1:1, 10:1, 100:1', 'Bandwidth compensated with trimmer capacitors'],
        schematicConcept: 'Resistive ladder network with rotary selector switch and parallel frequency-compensating trimmers.',
        billOfMaterials: ['Precision 1% metal film resistors (900kΩ, 90kΩ, 10kΩ)', 'Rotary switch 1-pole 3-position', 'BNC connector'],
        status: 'AVAILABLE',
        estimatedHours: 4
      }
    ],
    modules: [
      {
        id: 'mod-03-01-dividers-thevenin',
        folderId: 'folder-03-circuit-analysis',
        moduleNumber: 1,
        title: 'Voltage Dividers, Thévenin Theorem & Loading',
        description: 'The single most practical circuit building block: dividers, why they sag, and how Thévenin’s theorem simplifies complex networks.',
        chapters: [
          {
            id: 'ch-03-01-01-thevenin-loading',
            moduleId: 'mod-03-01-dividers-thevenin',
            folderId: 'folder-03-circuit-analysis',
            chapterNumber: 1,
            title: 'Thévenin’s Theorem and the Loading Effect',
            description: 'Why you cannot use two resistors as a heavy power supply, and how to model source impedance.',
            topics: [
              {
                id: 'top-03-01-01-01-loading-topic',
                chapterId: 'ch-03-01-01-thevenin-loading',
                moduleId: 'mod-03-01-dividers-thevenin',
                folderId: 'folder-03-circuit-analysis',
                topicNumber: 1,
                title: 'The Voltage Divider Loading Trap',
                description: 'Solve real-world divider problems where the meter or circuit alters the voltage.',
                lessons: [
                  {
                    id: 'lesson-03-thevenin-divider',
                    topicId: 'top-03-01-01-01-loading-topic',
                    chapterId: 'ch-03-01-01-thevenin-loading',
                    moduleId: 'mod-03-01-dividers-thevenin',
                    folderId: 'folder-03-circuit-analysis',
                    lessonNumber: 1,
                    title: 'Why Voltage Dividers Sag Under Load (The Loading Effect)',
                    shortDescription: 'Discover why connecting a sensor or motor to a voltage divider makes the voltage collapse, and how Thévenin’s theorem predicts the drop.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 30,
                    prerequisites: ["Ohm's Law", 'Basic Components'],
                    keyComponents: ['Resistors (10kΩ, 100kΩ)', 'DMM', 'Potentiometer'],
                    whatIsIt: 'The loading effect occurs when a load connected to an output draws current, pulling the output voltage lower than its open-circuit value.',
                    whyDoWeNeedIt: 'Every real sensor, amplifier input, and power source has internal resistance. Ignoring loading leads to non-working circuits and corrupted sensor readings.',
                    physicalIntuition: 'If you have a two-story water pipe with a small valve, opening a huge faucet downstairs robs the upstairs shower of all its pressure.',
                    realWorldAnalogy: 'Tapping a battery with a weak internal resistance: a flashlight battery might measure 1.5V when idle, but drop to 1.1V when the bulb turns on.',
                    realWorldApplication: 'Level-shifting 5V signals to 3.3V for microcontrollers, potentiometer volume controls, ADC input impedance matching.',
                    calculatorRef: {
                      formulaId: 'voltage_divider',
                      name: 'Voltage Divider Calculation',
                      equation: 'Vout = Vin * (R2 / (R1 + R2))',
                      description: 'Calculate divider ratio and loading impact.'
                    },
                    workbenchRef: {
                      presetId: 'thevenin-norton-equiv',
                      name: 'Thévenin Equivalent Source',
                      category: 'DC Analysis',
                      description: 'Model loaded divider as ideal Vth in series with Rth.'
                    },
                    visualDiagram: {
                      type: 'circuit',
                      title: 'Voltage Divider with Load Resistance RL',
                      description: 'Load resistor RL appears in parallel with R2, forming an effective resistance R2_eff = (R2 * RL) / (R2 + RL).',
                      asciiArt: `  (+Vin = 12V) ----[ R1 = 10 kΩ ]----+-----> Vout
                                     |
                                 +---+---+
                                 |       |
                             [R2=10k] [RL=10k]
                                 |       |
                                 +---+---+
                                     |
                                   (GND)
  Without RL: Vout = 6.0V. With RL = 10k: Vout drops to 4.0V!`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f03-v-thevenin-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'The divider and its Thévenin equivalent, side by side',
                        caption: 'Left: the lesson\u2019s 12 V divider \u2014 R1 = R2 = 10 k\u03a9 promises 6.0 V, but RL = 10 k\u03a9 in parallel with R2 drags the output to 4.0 V. Right: the same terminals modelled as one ideal source Vth = 6.0 V in series with Rth = R1 \u2225 R2 = 5 k\u03a9, which predicts the loaded voltage for ANY load: Vout = Vth \u00d7 RL/(Rth + RL). The bench build repeats it at 10 V: 5.00 V open, 3.33 V with RL = 10 k\u03a9, 4.76 V with RL = 100 k\u03a9.',
                        primary: true,
                        diagramId: 'syl-f03-d-thevenin-divider'
                      },
                      {
                        id: 'syl-f03-v-loading-sag',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'The sag curve: how output falls as the load gets heavier',
                        caption: 'For the 10 V bench divider (Vth = 5.00 V, Rth = 5 k\u03a9), the output climbs toward the open-circuit voltage only as RL grows far beyond Rth: RL = 10 k\u03a9 (just 2 \u00d7 Rth) still sags to 3.33 V, while RL = 100 k\u03a9 (20 \u00d7 Rth) recovers to 4.76 V. That is the lesson\u2019s revision rule drawn as a curve: always verify RL \u226b Rth \u2014 or lower the divider resistors, or add a buffer.',
                        diagramId: 'syl-f03-p-loading-sag'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: 'R1 Resistor', value: '10 kΩ 1/4W' },
                        { name: 'R2 Resistor', value: '10 kΩ 1/4W' },
                        { name: 'RL Load Resistor', value: '10 kΩ 1/4W' },
                        { name: '10V DC Power Supply', value: '10.0V' }
                      ],
                      schematicAscii: `  (+10V) ---[ 10k R1 ]---+---[ 10k RL ]--- (GND)
                         |
                     [ 10k R2 ]
                         |
                       (GND)`,
                      wiringSteps: [
                        'Construct divider with R1 and R2 across 10V rail.',
                        'Measure open-circuit Vout between center node and GND: reads 5.00V.',
                        'Plug in RL across center node and GND.',
                        'Observe meter immediately drop from 5.00V to 3.33V.'
                      ],
                      powerSupply: '10V DC Bench Supply',
                      safetyNotes: ['Keep resistor leads from touching breadboard power rails accidentally.']
                    },
                    measureIt: {
                      tool: 'DMM',
                      mode: 'DC Volts',
                      testPoints: [
                        { point: 'Unloaded Center Node', probeConnection: 'Red on center node, Black on GND', expectedValue: '5.00 V' },
                        { point: 'Loaded with RL = 10 kΩ', probeConnection: 'Red on center node, Black on GND', expectedValue: '3.33 V' },
                        { point: 'Loaded with RL = 100 kΩ', probeConnection: 'Red on center node, Black on GND', expectedValue: '4.76 V' }
                      ],
                      abnormalReadingNotes: 'If voltage drops to 0V upon inserting RL, RL is shorted or accidentally inserted into the GND rail on both sides.'
                    },
                    troubleshootIt: {
                      symptom: 'Microcontroller ADC reads erratic or incorrect voltage from a resistor divider sensor',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Check MCU datasheet for maximum recommended ADC source impedance (typically 10 kΩ). Is Rth = R1 || R2 < 10 kΩ?', yesNext: 'Proceed to step 2', noNext: 'Lower R1 and R2 resistor values or add an op-amp unity-gain buffer' },
                        { stepNumber: 2, checkDescription: 'Is there high-frequency noise on the divider line?', yesNext: 'Place a 100 nF ceramic capacitor between ADC input pin and GND', noNext: 'Verify ADC reference voltage setting in software' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'When you take power from a voltage divider, you steal current from the bottom resistor, making the voltage drop.',
                      level2Engineering: 'Thévenin’s Theorem replaces the entire two-resistor network with an open-circuit voltage Vth = Vin * (R2/(R1+R2)) and a series source resistance Rth = R1 || R2 = (R1*R2)/(R1+R2). Connecting RL forms a new divider: Vout = Vth * (RL / (Rth + RL)). Caveat: finding Rth by deactivating sources (voltage sources shorted, current sources opened) applies to independent sources only — if a circuit contains dependent (controlled) sources, keep them in place and use the test-source method (Rth = V_test / I_test, equivalently Rth = Voc / Isc), as treated in full in the course’s Chapter 3 lesson on Thévenin’s theorem.',
                      level3Physics: 'From conservation of energy and charge, connecting RL creates an additional parallel conduction channel for electrons, lowering node resistance and increasing current through upper branch R1, thus increasing voltage drop across R1.',
                      level4Math: 'Maximum power transfer theorem states that maximum power is delivered to the load when RL = Rth. At this matching condition, P_max = Vth² / (4 * Rth), and efficiency is exactly 50%.',
                      level5Research: 'In ultra-low-power nanoscale IoT sensors operating at sub-nanoampere quiescent currents, megohm resistive dividers dissipate unacceptable static power, necessitating capacitive dividers or sub-threshold CMOS voltage references.'
                    },
                    punjabiGuide: {
                      technicalTerm: 'Voltage Divider & Loading Effect (ਵੋਲਟੇਜ ਡਿਵਾਈਡਰ ਅਤੇ ਲੋਡਿੰਗ ਪ੍ਰਭਾਵ)',
                      simpleEnglish: 'How drawing current from a divider causes the output voltage to sag.',
                      punjabiText: 'ਜਦੋਂ ਅਸੀਂ ਦੋ ਰੇਜ਼ਿਸਟਰ ਲਗਾ ਕੇ ਵੋਲਟੇਜ ਅੱਧੀ ਕਰਦੇ ਹਾਂ, ਤਾਂ ਜਿਵੇਂ ਹੀ ਉਸ ਨਾਲ ਕੋਈ ਲੋਡ (ਜਿਵੇਂ ਮੋਟਰ ਜਾਂ ਸੈਂਸਰ) ਜੋੜਦੇ ਹਾਂ, ਵੋਲਟੇਜ ਹੇਠਾਂ ਡਿੱਗ ਜਾਂਦੀ ਹੈ। ਇਸ ਨੂੰ ਲੋਡਿੰਗ ਇਫੈਕਟ ਕਹਿੰਦੇ ਹਨ।',
                      practicalExample: 'ਜੇਕਰ ਤੁਸੀਂ 10k ਦੇ ਦੋ ਰੇਜ਼ਿਸਟਰਾਂ ਨਾਲ 5V ਬਣਾਇਆ ਹੈ ਅਤੇ 10k ਦਾ ਲੋਡ ਲਗਾ ਦਿੱਤਾ, ਤਾਂ ਵੋਲਟੇਜ 5V ਤੋਂ ਡਿੱਗ ਕੇ 3.33V ਰਹਿ ਜਾਵੇਗੀ।',
                      technicalInterpretation: 'ਥੈਵੇਨਿਨ ਥਿਊਰਮ (Thévenin Theorem) ਦੱਸਦੀ ਹੈ ਕਿ ਸਰਕਟ ਦੀ ਅੰਦਰੂਨੀ ਰੇਜ਼ਿਸਟੈਂਸ Rth = R1 || R2 ਹੁੰਦੀ ਹੈ, ਇਸ ਲਈ ਸਥਿਰ ਵੋਲਟੇਜ ਲਈ ਬਫਰ ਐਂਪਲੀਫਾਇਰ ਦੀ ਲੋੜ ਪੈਂਦੀ ਹੈ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-thev-1',
                        question: 'A 12V supply is divided by R1 = 20 kΩ and R2 = 20 kΩ. What is the Thévenin equivalent resistance Rth of this source?',
                        options: [
                          '40 kΩ',
                          '20 kΩ',
                          '10 kΩ',
                          '5 kΩ'
                        ],
                        correctIndex: 2,
                        explanation: 'Rth is found by deactivating the independent voltage source (replacing with a short circuit), giving Rth = R1 || R2 = 20k || 20k = 10 kΩ.',
                        difficulty: 'MEDIUM'
                      }
                    ],
                    oneLineRevisionNote: 'A voltage divider has an internal source resistance Rth = R1 || R2; always verify RL >> Rth to prevent voltage sag.'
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
  // 04 ANALOG ELECTRONICS
  // ==========================================
  {
    id: 'folder-04-analog-electronics',
    folderNumber: 4,
    folderCode: '04',
    title: 'Analog Electronics',
    description: 'Bipolar junction transistors (BJTs), field-effect transistors (MOSFETs), biasing networks, small-signal models, class A/B amplifiers, differential pairs, and current mirrors.',
    level: 'LEVEL 2 — CORE ELECTRONICS',
    levelNumber: 2,
    iconName: 'Activity',
    estimatedHours: 45,
    prerequisites: ['01 Electronics Foundations', '02 Basic Components', '03 Circuit Analysis'],
    prerequisiteFolderIds: ['folder-01-foundations', 'folder-02-basic-components', 'folder-03-circuit-analysis'],
    relatedComponents: ['2N3904 NPN BJT', '2N3906 PNP BJT', '2N7000 N-Ch MOSFET', 'IRFZ44N Power MOSFET', '1N4148 Diode'],
    relatedBooks: [
      {
        bookId: 'the-art-of-electronics',
        title: 'The Art of Electronics (3rd Ed.)',
        author: 'Paul Horowitz & Winfield Hill',
        relevanceNote: 'Chapter 2: Bipolar Transistors & Chapter 3: Field-Effect Transistors (MOSFETs)',
        isVerified: true
      },
      {
        bookId: 'learning-the-art-of-electronics',
        title: 'Learning the Art of Electronics: A Hands-On Lab Course',
        author: 'Thomas C. Hayes & Paul Horowitz',
        relevanceNote: 'Class 3 & 4: Transistor Switch and Linear Amplifier Labs',
        isVerified: true
      }
    ],
    calculators: [
      { formulaId: 'bjt_beta', name: 'BJT Collector Current (Ic = β × Ib)', equation: 'Ic = beta * Ib', description: 'Calculates transistor collector current in forward-active mode' },
      { formulaId: 'mosfet_conduction_loss', name: 'MOSFET Conduction Loss (P = Id² × Rds_on)', equation: 'P = Id^2 * Rds_on', description: 'Evaluates switch power dissipation' }
    ],
    workbenchPresets: [
      { presetId: 'bjt-common-emitter', name: 'BJT Common Emitter Voltage Amplifier', category: 'Semiconductor Analysis', description: 'Voltage gain, quiescent operating point (Q-point), and clipping' },
      { presetId: 'mosfet-switch-dc', name: 'N-Channel MOSFET DC Load Switch', category: 'Semiconductor Analysis', description: 'Logic-level gate drive, Rds(on) conduction, and flyback protection' }
    ],
    labs: [
      {
        id: 'lab-04-bjt-switch',
        folderId: 'folder-04-analog-electronics',
        title: 'Lab 4.1: BJT Transistor as an Electronic Switch & Relay Driver',
        objective: 'Drive a high-current load (12V relay or high-power LED array) using a 2N3904 NPN transistor controlled by a 3.3V/5V logic signal.',
        equipment: ['DMM', 'Breadboard', '5V/12V Dual DC Supply'],
        components: ['2N3904 NPN Transistor', '1 kΩ Base Resistor', '12V DC Relay or 1W Power LED', '1N4007 Flyback Diode'],
        safetyWarnings: [
          'Inductive kickback from a relay coil can spike to over 100V! Always install the 1N4007 flyback diode in reverse parallel across the coil.'
        ],
        procedureSteps: [
          '1. Connect 2N3904 Emitter to GND.',
          '2. Connect Collector to Relay coil bottom; Relay coil top to +12V.',
          '3. Install 1N4007 diode with cathode (stripe) to +12V and anode to Collector.',
          '4. Apply 3.3V to the 1 kΩ base resistor and measure Vce: should drop below 0.2V (Saturation).'
        ],
        expectedObservations: 'Relay clicks firmly; Vce(sat) measures ~0.15V, indicating deep saturation with minimum transistor heating.',
        status: 'AVAILABLE'
      }
    ],
    projects: [
      {
        id: 'proj-04-discrete-audio-amp',
        folderId: 'folder-04-analog-electronics',
        title: 'Project 4: Discrete Class-AB Push-Pull Headphone Amplifier',
        level: 'Core Electronics',
        description: 'Design and assemble a low-distortion complementary BJT Class-AB audio amplifier driving 32 Ω headphones with diode thermal bias tracking.',
        specifications: ['Power output: > 100 mW into 32 Ω', 'Frequency response: 20 Hz to 20 kHz ± 0.5 dB', 'Quiescent current: < 15 mA with zero crossover distortion'],
        schematicConcept: 'Input differential pair -> Common-emitter gain stage -> Vbe multiplier bias spreader -> Complementary 2N3904/2N3906 output pair.',
        billOfMaterials: ['2N3904 NPN & 2N3906 PNP transistors', '1N4148 diodes for bias', 'Electrolytic coupling caps', '0.25W emitter degeneration resistors'],
        status: 'AVAILABLE',
        estimatedHours: 6
      }
    ],
    modules: [
      {
        id: 'mod-04-01-transistor-switch',
        folderId: 'folder-04-analog-electronics',
        moduleNumber: 1,
        title: 'Transistors as Electronic Switches',
        description: 'How a tiny base current or gate voltage controls high-power loads without mechanical wear.',
        chapters: [
          {
            id: 'ch-04-01-01-switching-fundamentals',
            moduleId: 'mod-04-01-transistor-switch',
            folderId: 'folder-04-analog-electronics',
            chapterNumber: 1,
            title: 'BJT and MOSFET Digital Switching',
            description: 'Cutoff, saturation, gate charge, overdrive, and inductive load protection.',
            topics: [
              {
                id: 'top-04-01-01-01-mosfet-switch',
                chapterId: 'ch-04-01-01-switching-fundamentals',
                moduleId: 'mod-04-01-transistor-switch',
                folderId: 'folder-04-analog-electronics',
                topicNumber: 1,
                title: 'MOSFET as a Solid-State Power Switch',
                description: 'Understand gate threshold voltage, RDS(on), and why logic levels need careful selection.',
                lessons: [
                  {
                    id: 'lesson-04-mosfet-switch',
                    topicId: 'top-04-01-01-01-mosfet-switch',
                    chapterId: 'ch-04-01-01-switching-fundamentals',
                    moduleId: 'mod-04-01-transistor-switch',
                    folderId: 'folder-04-analog-electronics',
                    lessonNumber: 1,
                    title: 'Driving High-Current Loads with an N-Channel MOSFET',
                    shortDescription: 'Turn motors, heaters, and high-power LEDs on and off with a microcontroller pin using an N-channel power MOSFET.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 30,
                    prerequisites: ['01 Electronics Foundations', 'Basic Components'],
                    keyComponents: ['IRFZ44N / IRLZ44N MOSFET', '10kΩ Pull-down Resistor', '100Ω Gate Resistor', 'Flyback Diode'],
                    whatIsIt: 'A MOSFET (Metal-Oxide-Semiconductor Field-Effect Transistor) is a voltage-controlled electronic switch. Applying a voltage to the Gate turns on the path between Drain and Source.',
                    whyDoWeNeedIt: 'Microcontroller pins can only supply 20 mA at 3.3V. A power MOSFET can switch 30 Amperes at 50 Volts with virtually zero continuous gate current.',
                    physicalIntuition: 'Think of a hydraulic valve operated by a light electric solenoid: touching a low-power button opens a floodgate.',
                    realWorldAnalogy: 'A light switch with no moving parts: applying a tiny voltage electrostatic field connects the two power contacts together.',
                    realWorldApplication: 'Motor speed control via PWM, automotive solenoid drivers, 3D printer heated beds, DC-DC converter switching.',
                    calculatorRef: {
                      formulaId: 'mosfet_conduction_loss',
                      name: 'MOSFET Conduction Loss',
                      equation: 'P = Id² * Rds(on)',
                      description: 'Calculate switch thermal power dissipation.'
                    },
                    workbenchRef: {
                      presetId: 'mosfet-switch-dc',
                      name: 'MOSFET DC Load Switch',
                      category: 'Semiconductor Analysis',
                      description: 'Simulate gate voltage threshold and drain current conduction.'
                    },
                    visualDiagram: {
                      type: 'circuit',
                      title: 'Low-Side N-Channel MOSFET Switch with Inductive Protection',
                      description: 'The MOSFET sits between the load and ground (Low-Side). Gate has a series damping resistor and pull-down resistor.',
                      asciiArt: `  (+ 12V Supply) -------------------+------------------+
                                    |                  |
                                [DC Motor]         [<| 1N4007 Flyback Diode]
                                    |                  |
                                    +------------------+
                                    |
                           (Drain)  |
  (MCU 3.3V GPIO) ---[ 100Ω Rg ]--->|  N-Channel MOSFET (IRLZ44N)
                                    |
                           (Source) |
                                    +------------------+
                                    |                  |
                                  (GND)             [10kΩ Rpd]
                                                       |
                                                     (GND)`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f04-v-mosfet-photo',
                        kind: 'PHOTO',
                        placement: 'INTRO',
                        title: 'The switch itself: an IRFZ44N in its TO-220 package',
                        caption: 'A real IRFZ44N N-channel power MOSFET \u2014 the power device named in this lesson\u2019s key components. The metal tab with its mounting hole bolts to a heatsink (the tab is also the Drain connection), and the three legs are, left to right with the face toward you: Gate, Drain, Source. All that metal exists because a fully-enhanced switch still turns I\u00b2 \u00d7 R_DS(on) into heat \u2014 and a half-on one turns far more.',
                        photo: {
                          src: '/photos/syl-f04-mosfet-to220.jpg',
                          alt: 'A single IRFZ44N power MOSFET in a TO-220 package on a white background, showing its metal heatsink tab with mounting hole and three straight legs',
                          fileName: 'IRFZ44N N-Channel power MOSFET transistor (4).jpg',
                          credit: 'Suyash Dwivedi',
                          license: 'CC BY-SA 4.0',
                          licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
                          sourceUrl: 'https://commons.wikimedia.org/wiki/File:IRFZ44N_N-Channel_power_MOSFET_transistor_(4).jpg'
                        }
                      },
                      {
                        id: 'syl-f04-v-mosfet-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'Low-side switch: load, flyback diode, gate network',
                        caption: 'The lesson\u2019s build, drawn properly: the IRLZ44N sits between the 12 V load and ground \u2014 Drain to the load, Source to GND \u2014 with the 1N4007 across the load (stripe to +12 V) to catch the inductive kick at switch-off. The gate is driven through 100 \u03a9 and held down by 10 k\u03a9 so it can never float. Fully on at 5 V, V_DS = I_D × 25 mΩ max (under 0.05 V only below ≈2 A); the formula panel shows why a barely-on gate (3.3 V, where no R_DS(on) is guaranteed) turns 2.2 W of loss into 30 W.',
                        primary: true,
                        diagramId: 'syl-f04-d-mosfet-switch'
                      },
                      {
                        id: 'syl-f04-v-mosfet-threshold',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'The threshold trap: waking up is not turning on',
                        caption: 'The practice question as a picture. The datasheet\u2019s V_GS(th) = 2.0\u20134.0 V band is only where 250 \u00b5A begins to flow \u2014 a 3.3 V microcontroller pin lands inside that band, leaving the MOSFET half-on with V_DS of 2\u20134 V and P = V_DS \u00d7 I_D heating it. The promise that matters is R_DS(on) = 17.5 m\u03a9 max, and it is only specified at V_GS = 10 V: always verify R_DS(on) at the gate voltage you actually have.',
                        diagramId: 'syl-f04-p-mosfet-threshold'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: 'N-Channel Logic-Level MOSFET', value: 'IRLZ44N' },
                        { name: 'Gate Damping Resistor', value: '100 Ω 1/4W' },
                        { name: 'Gate Pull-Down Resistor', value: '10 kΩ 1/4W' },
                        { name: '12V Motor or 12V Lamp', value: 'Load' },
                        { name: 'Flyback Diode', value: '1N4007 or 1N5819 Schottky' }
                      ],
                      schematicAscii: `  MCU_Pin ---[ 100Ω ]---+---[ Gate ]
                        |
                     [ 10k ]
                        |
                      (GND)`,
                      wiringSteps: [
                        'Connect Source pin of MOSFET to common ground.',
                        'Connect Drain pin to negative terminal of the 12V load.',
                        'Connect positive terminal of the 12V load to +12V power supply.',
                        'Install flyback diode across the load: stripe (cathode) to +12V, anode to Drain.',
                        'Connect 10 kΩ resistor from Gate to Source (prevents floating gate turn-on). The PWM and boost lessons use 100 kΩ in the same role — both values work: 10 kΩ holds the gate down more firmly against coupled noise, while 100 kΩ loads the driving pin less.',
                        'Connect 100 Ω resistor from Gate to MCU output pin.'
                      ],
                      powerSupply: '12V 2A DC Supply for Load; 3.3V/5V for Gate logic',
                      safetyNotes: ['Never omit the 10 kΩ pull-down resistor! A floating gate will pick up ambient electric field noise and turn partially on, overheating the MOSFET.', 'Do NOT substitute a 2N7000 for the IRLZ44N in this 12 V lamp/motor build: the 2N7000 is a small-signal part with I_D max 200 mA (onsemi datasheet) and cannot carry this load. Wire the IRLZ44N by pin NAME (Source to GND, Drain to the load, Gate through the 100 Ω resistor), never by leg position, and check the datasheet of the exact part in your hand.']
                    },
                    measureIt: {
                      tool: 'DMM',
                      mode: 'DC Volts',
                      testPoints: [
                        { point: 'V_GS (Gate to Source) when ON', probeConnection: 'Red on Gate, Black on Source', expectedValue: '3.3V or 5.0V' },
                        { point: 'V_DS (Drain to Source) when ON', probeConnection: 'Red on Drain, Black on Source', expectedValue: '< 0.05 V (nearly a short circuit)' },
                        { point: 'V_DS when OFF', probeConnection: 'Red on Drain, Black on Source', expectedValue: '12.0 V (supply voltage)' }
                      ],
                      abnormalReadingNotes: 'If V_DS is 2V to 4V when ON, the MOSFET is operating in the active/saturation region (not fully enhanced into the ohmic region), dissipating P = V_DS * I_D and overheating! V_GS(th) on datasheets is only a threshold inception test (typically at I_D = 250 µA); you must inspect the R_DS(on) specification table at your actual available gate drive voltage (e.g. 4.5V, 2.5V, or 1.8V).'
                    },
                    troubleshootIt: {
                      symptom: 'MOSFET gets boiling hot even with small current, or load barely turns on',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Is the available MCU gate drive voltage high enough to guarantee low R_DS(on)? Check datasheet: does R_DS(on) specify a value at your GPIO voltage (e.g. V_GS = 3.3V or 2.5V)?', yesNext: 'Proceed to step 2', noNext: 'Select a MOSFET guaranteed at lower V_GS (e.g. Si2302CDS, AO3400A) or insert an active gate driver / level shifter' },
                        { stepNumber: 2, checkDescription: 'Is switching frequency high (>50 kHz) without a low-impedance gate driver, causing long transition times through the active region?', yesNext: 'Add a dedicated gate driver IC (e.g. TC4427 or discrete push-pull BJT pair) to source/sink gate charge Q_G quickly', noNext: 'Check thermal dissipation and verify heatsink / PCB copper area' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'A MOSFET is an electric valve controlled by voltage on its Gate. To turn it fully ON with minimal resistance, the Gate voltage must reach the fully-enhanced level specified on its datasheet, not merely the bare threshold.',
                      level2Engineering: 'Crucial distinction: V_GS(th) is NOT the "ON" voltage! V_GS(th) is merely the gate voltage where the channel just begins conducting a tiny leakage current (typically 250 µA). To achieve specified milliohm R_DS(on), the gate must be driven to the test voltage in the On-Characteristics table (e.g. V_GS = 4.5V or 10V). Conduction loss is P_cond = I_D² * R_DS(on)(at actual V_GS, T_j). Dynamic switching loss depends on gate charge Q_G and driver current: t_sw ≈ Q_G / I_driver.',
                      level3Physics: 'Applying positive V_GS across the SiO2 dielectric attracts minority electrons to the p-type substrate surface, forming an inversion n-channel between source and drain. Strong inversion occurs when surface potential reaches 2φ_F. At low V_DS, the channel acts as an ohmic resistor; as V_DS increases toward V_GS - V_th, pinch-off occurs at the drain end, saturating drift velocity.',
                      level4Math: 'Ohmic triode region (V_DS < V_GS - V_th): I_D = µ_n * C_ox * (W/L) * [(V_GS - V_th)*V_DS - 0.5*V_DS²]. In saturation (V_DS ≥ V_GS - V_th): I_D = 0.5 * µ_n * C_ox * (W/L) * (V_GS - V_th)² * (1 + λ*V_DS). Gate power dissipation during high-frequency switching: P_gate = Q_G * V_GS * f_sw.',
                      level5Research: 'Modern silicon superjunction structures (e.g. CoolMOS) and wide-bandgap transistors (GaN HEMTs, SiC MOSFETs) dramatically reduce figure-of-merit (FOM = R_DS(on) * Q_G), enabling multi-megahertz power conversion with near-zero reverse recovery charge Q_rr.'
                    },
                    punjabiGuide: {
                      technicalTerm: 'MOSFET Gate Drive & R_DS(on) (ਮੌਸਫੈੱਟ ਗੇਟ ਡਰਾਈਵ ਅਤੇ ਰੇਜ਼ਿਸਟੈਂਸ)',
                      simpleEnglish: 'Voltage-controlled switch requiring sufficient gate enhancement voltage to minimize on-resistance.',
                      punjabiText: 'ਮੌਸਫੈੱਟ (MOSFET) ਦੇ ਡਾਟਾਸ਼ੀਟ ਵਿੱਚ V_GS(th) ਸਿਰਫ਼ ਇਹ ਦੱਸਦਾ ਹੈ ਕਿ ਮੌਸਫੈੱਟ ਕਿਸ ਵੋਲਟੇਜ ਤੇ ਮਾਮੂਲੀ ਜਿਹਾ (250 µA) ਚਾਲੂ ਹੋਣਾ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ। ਇਸਨੂੰ ਪੂਰੀ ਤਰ੍ਹਾਂ ਖੋਲ੍ਹਣ ਲਈ ਡਾਟਾਸ਼ੀਟ ਵਿੱਚ ਦਿੱਤੀ ਗਈ ਪੂਰੀ ਗੇਟ ਵੋਲਟੇਜ (ਜਿਵੇਂ 4.5V ਜਾਂ 10V) ਦੇਣੀ ਪੈਂਦੀ ਹੈ ਤਾਂ ਜੋ ਇਹ ਗਰਮ ਨਾ ਹੋਵੇ।',
                      practicalExample: 'ਜੇਕਰ 3.3V ਮਾਈਕ੍ਰੋਕੰਟਰੋਲਰ ਨਾਲ ਗਲਤ ਮੌਸਫੈੱਟ ਲਗਾ ਦਿੱਤਾ ਜਾਵੇ ਤਾਂ ਉਹ ਪੂਰਾ ਆਨ ਨਹੀਂ ਹੁੰਦਾ ਅਤੇ ਸੜ ਜਾਂਦਾ ਹੈ।',
                      technicalInterpretation: 'ਮੌਸਫੈੱਟ ਚੁਣਦੇ ਸਮੇਂ R_DS(on) ਨੂੰ ਆਪਣੀ ਉਪਲਬਧ ਗੇਟ ਵੋਲਟੇਜ ਤੇ ਚੈੱਕ ਕਰੋ, ਸਿਰਫ਼ V_GS(th) ਤੇ ਭਰੋਸਾ ਨਾ ਕਰੋ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-mosfet-1',
                        question: 'A power MOSFET datasheet lists V_GS(th) = 2.0V to 4.0V (at I_D = 250 µA), and R_DS(on) = 17.5 mΩ max (at V_GS = 10V). Why will this device overheat if driven directly from a 3.3V microcontroller pin under a 10A continuous load?',
                        options: [
                          'Because 3.3V exceeds the maximum gate-source dielectric breakdown voltage.',
                          'Because at V_GS = 3.3V, the MOSFET is barely at threshold or in the active region with high V_DS and huge conduction losses (P = V_DS * I_D), rather than fully enhanced at 17.5 mΩ max.',
                          'Because the 3.3V pin draws too much DC gate current continuously from the MCU.',
                          'Because threshold voltage increases linearly with load current.'
                        ],
                        correctIndex: 1,
                        explanation: 'V_GS(th) is only the onset of conduction (250 µA). At 3.3V, the channel is not strongly inverted; the device may drop several volts across Drain-Source. At 10A and 3V drop, it dissipates 30W instead of (10A)² * 0.0175Ω = 1.75W, leading to rapid thermal destruction.',
                        difficulty: 'HARD'
                      }
                    ],
                    oneLineRevisionNote: 'Never size MOSFET gate drive from V_GS(th) alone: always verify R_DS(on) at your exact available V_GS and check total gate charge Q_G.'
                  }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'mod-04-02-bjt-linear',
        folderId: 'folder-04-analog-electronics',
        moduleNumber: 2,
        title: 'Bipolar Junction Transistors: Current Amplification & Biasing',
        description: 'Master BJT physics, β (hFE), voltage divider biasing, small-signal transconductance, and common-emitter amplifiers.',
        chapters: [
          {
            id: 'ch-04-02-01-bjt-amp-core',
            moduleId: 'mod-04-02-bjt-linear',
            folderId: 'folder-04-analog-electronics',
            chapterNumber: 1,
            title: 'Common-Emitter Linear Amplifier',
            description: 'Design, bias, and test a stable Class-A small-signal transistor amplifier that does not drift with temperature.',
            topics: [
              {
                id: 'top-04-02-01-01-ce-amp-topic',
                chapterId: 'ch-04-02-01-bjt-amp-core',
                moduleId: 'mod-04-02-bjt-linear',
                folderId: 'folder-04-analog-electronics',
                topicNumber: 1,
                title: 'Voltage Divider Bias & Common-Emitter Gain',
                description: 'Set quiescent Q-point to Vcc/2 and stabilize voltage gain with emitter degeneration.',
                lessons: [
                  {
                    id: 'lesson-04-bjt-common-emitter',
                    topicId: 'top-04-02-01-01-ce-amp-topic',
                    chapterId: 'ch-04-02-01-bjt-amp-core',
                    moduleId: 'mod-04-02-bjt-linear',
                    folderId: 'folder-04-analog-electronics',
                    lessonNumber: 1,
                    title: 'The Common-Emitter Amplifier: Setting the Q-Point & Taming Beta',
                    shortDescription: 'Discover why relying on transistor beta (hFE) causes circuit failure, and how a four-resistor network guarantees predictable audio gain.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 35,
                    prerequisites: ['01 Electronics Foundations', '03 Circuit Analysis'],
                    keyComponents: ['2N3904 / BC547 NPN BJT', 'Resistors (47kΩ, 10kΩ, 4.7kΩ, 1kΩ)', 'Electrolytic Capacitors (10µF, 47µF)'],
                    whatIsIt: 'A Bipolar Junction Transistor (BJT) is a current-controlled current source. In a common-emitter configuration, an input AC voltage at the Base modulates Collector current, generating an amplified, inverted AC voltage across the Collector resistor.',
                    whyDoWeNeedIt: 'Transistor current gain β varies wildly (from 100 to 300) between batches and with temperature. Four-resistor voltage-divider biasing makes the amplifier stable and independent of β.',
                    physicalIntuition: 'Small forward bias current injected into the thin Base region opens the gate for millions of electrons to be swept across into the high-voltage Collector region.',
                    realWorldAnalogy: 'A small hand pump (Base current) opening a sluice gate that controls a torrential river (Collector current).',
                    realWorldApplication: 'Microphone preamplifiers, radio frequency RF front-ends, photodiode sensor amplifiers, and discrete audio equipment.',
                    deepPunjabi: {
                      technicalTerm: 'Common-Emitter BJT Amplifier (ਕਾਮਨ-ਐਮੀਟਰ ਟਰਾਂਜਿਸਟਰ ਐਂਪਲੀਫਾਇਰ)',
                      simpleEnglish: 'A classic transistor circuit that makes weak electrical signals (like sound from a microphone) much larger.',
                      punjabiExplanation: 'BJT (ਜਿਵੇਂ 2N3904) ਇੱਕ ਕਰੰਟ-ਕੰਟਰੋਲਡ ਕੰਪੋਨੈਂਟ ਹੈ। ਛੋਟਾ ਜਿਹਾ ਬੇਸ ਕਰੰਟ ਵੱਡੇ ਕੁਲੈਕਟਰ ਕਰੰਟ ਨੂੰ ਕੰਟਰੋਲ ਕਰਦਾ ਹੈ। ਕਾਮਨ-ਐਮੀਟਰ ਸਰਕਟ ਵਿੱਚ ਚਾਰ ਰੇਜ਼ਿਸਟਰ ਲਗਾ ਕੇ ਅਸੀਂ Q-ਪੁਆਇੰਟ (ਸ਼ਾਂਤ ਸਥਿਤੀ ਵੋਲਟੇਜ) ਨੂੰ ਸਪਲਾਈ ਦੇ ਅੱਧ (Vcc/2) ਤੇ ਸੈੱਟ ਕਰਦੇ ਹਾਂ, ਤਾਂ ਜੋ ਆਡੀਓ ਸਿਗਨਲ ਬਿਨਾਂ ਕੱਟੇ (distortion-free) ਪੂਰਾ ਐਂਪਲੀਫਾਈ ਹੋਵੇ।',
                      practicalMetaphor: 'ਜਿਵੇਂ ਝੂਲੇ ਨੂੰ ਬਿਲਕੁਲ ਵਿਚਕਾਰ ਸੰਤੁਲਿਤ ਕਰਨਾ ਤਾਂ ਜੋ ਉਹ ਦੋਵੇਂ ਪਾਸੇ ਬਰਾਬਰ ਝੂਲ ਸਕੇ।'
                    },
                    calculatorRef: {
                      formulaId: 'bjt_ce_gain',
                      name: 'Common-Emitter Voltage Gain (Av ≈ -Rc / Re)',
                      equation: 'Av = -Rc / Re',
                      description: 'Calculate small-signal voltage gain set by collector and emitter resistors.'
                    },
                    workbenchRef: {
                      presetId: 'bjt-common-emitter-ac',
                      name: 'BJT Common-Emitter AC Amplifier',
                      category: 'Semiconductor Analysis',
                      description: 'Simulate DC biasing Q-point, 180° phase inversion, and AC small-signal amplification.'
                    },
                    visualDiagram: {
                      type: 'circuit',
                      title: 'Four-Resistor Universal Voltage-Divider Biased Common-Emitter Amplifier',
                      description: 'R1 and R2 set stable base voltage Vb; Re provides negative feedback against thermal runaway; Rc sets voltage gain.',
                      asciiArt: `                     +12V DC
                        |
            +-----------+-----------+
            |                       |
         [ R1 = 47k ]            [ Rc = 4.7k ]
            |                       |
   Cin      |        Collector      +---- Cout ----> Vout (Av ≈ -4.7)
  ---||-----+--------\\ C            |
   10µF     |          |            |
  Vin       |     B |--| 2N3904     |
            |          | E
         [ R2 = 10k ]  | Emitter
            |          +------------+
            |          |            |
            |       [ Re = 1k ]  [ Ce = 47µF Bypass ]
            |          |            |
            +----------+------------+
                        |
                       GND (0V)`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f04-v-bjt-photo',
                        kind: 'PHOTO',
                        placement: 'INTRO',
                        title: 'The amplifier\u2019s transistor: a 2N3904 in TO-92',
                        caption: 'A real 2N3904 \u2014 the exact transistor this lesson builds with \u2014 in its TO-92 package: a small black body with one flat face, the part number printed on it, and three legs. The Build It pinout rule starts from this flat face: held toward you with the legs down, the pins are Emitter (1), Base (2), Collector (3). Every voltage in the schematic visual was measured on a transistor that looks exactly like this.',
                        photo: {
                          src: '/photos/syl-f04-bjt-2n3904.jpg',
                          alt: 'A single 2N3904 transistor in a black TO-92 package with its flat face and printed 2N 3904 marking visible and three long metal legs',
                          fileName: '2N3904 NPN Transistor.jpg',
                          credit: 'WaxPhilosophic',
                          license: 'CC BY-SA 4.0',
                          licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
                          sourceUrl: 'https://commons.wikimedia.org/wiki/File:2N3904_NPN_Transistor.jpg'
                        }
                      },
                      {
                        id: 'syl-f04-v-bjt-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'The four-resistor common-emitter amplifier, fully labelled',
                        caption: 'The lesson\u2019s amplifier with every DC voltage the Measure It table expects: the 47 k\u03a9 / 10 k\u03a9 divider pins the base at Vb \u2248 2.10 V, the 1 k\u03a9 emitter resistor holds Ve \u2248 1.45 V and feeds back against thermal drift, and the 4.7 k\u03a9 collector resistor drops the collector to Vc \u2248 5.2 V \u2014 the mid-rail Q-point. Gain is set by resistors, not by the transistor: Av \u2248 \u2212Rc/Re = \u22124.7, rising toward \u2212Rc/re when the 47 \u00b5F bypass capacitor shorts Re for AC.',
                        primary: true,
                        diagramId: 'syl-f04-d-bjt-ce-amp'
                      },
                      {
                        id: 'syl-f04-v-bjt-waveform',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'What the oscilloscope shows: bigger, inverted, centred',
                        caption: 'The Build It test drawn out: 100 mV peak-to-peak at 1 kHz into the base comes out of the collector at about 470 mV peak-to-peak \u2014 and upside-down, because Av \u2248 \u22124.7 and the minus sign is a 180\u00b0 inversion. Under both waves sits the reason it works: with no signal, the collector rests at Vc \u2248 5.2\u20135.5 V, just under Vcc/2, so the wave has room to swing up and down before it clips.',
                        diagramId: 'syl-f04-p-ce-waveform'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: '2N3904 NPN BJT', value: 'TO-92' },
                        { name: 'R1 Resistor', value: '47 kΩ 1/4W' },
                        { name: 'R2 Resistor', value: '10 kΩ 1/4W' },
                        { name: 'Rc Resistor', value: '4.7 kΩ 1/4W' },
                        { name: 'Re Resistor', value: '1 kΩ 1/4W' },
                        { name: 'Input/Output Coupling Caps', value: '10 µF 25V Electrolytic' }
                      ],
                      schematicAscii: `  (+12V) ---+---[ 47k ]---+--- Base (2N3904)
            +---[ 4.7k ]--+--- Collector (2N3904)
  Emitter (2N3904) ---[ 1k ]--- (GND)`,
                      wiringSteps: [
                        'Construct the base divider: 47 kΩ from +12V to Base, 10 kΩ from Base to GND.',
                        'Connect 1 kΩ from Emitter to GND.',
                        'Connect 4.7 kΩ from +12V to Collector.',
                        'Measure DC voltages: V_base ≈ 2.1V, V_emitter ≈ 1.45V, V_collector ≈ 5.2V to 5.5V (ideal midpoint!).',
                        'Inject a 100 mV peak-to-peak 1 kHz sine wave at Base through 10 µF capacitor: observe ~470 mV inverted output at Collector.'
                      ],
                      powerSupply: '12V DC regulated',
                      safetyNotes: ['Verify transistor pinout: holding flat face toward you, pins are Emitter (1), Base (2), Collector (3) on 2N3904.', 'BC547 is electrically suitable but its TO-92 pinout is C-B-E — the reverse of the 2N3904’s E-B-C. If you fit a BC547, it goes in rotated 180° relative to the 2N3904 positions shown. Always check the pinout on the datasheet of the exact part in your hand.']
                    },
                    measureIt: {
                      tool: 'DMM & Oscilloscope',
                      mode: 'DC Volts & AC Coupling 10mV/div',
                      testPoints: [
                        { point: 'V_Base (DC)', probeConnection: 'Red on Base, Black on GND', expectedValue: '2.10 V DC' },
                        { point: 'V_Emitter (DC)', probeConnection: 'Red on Emitter, Black on GND', expectedValue: '1.45 V DC (Vb - 0.65V)' },
                        { point: 'V_Collector (DC)', probeConnection: 'Red on Collector, Black on GND', expectedValue: '5.2 V to 5.5 V DC (Midpoint Q-Point)' },
                        { point: 'AC Voltage Gain (Av)', probeConnection: 'CH1 on Base, CH2 on Collector', expectedValue: '-4.7x (Inverted 180°)' }
                      ],
                      abnormalReadingNotes: 'If V_Collector is stuck at +12V, transistor is in cutoff (check base divider). If V_Collector is near 1.5V, transistor is in saturation.'
                    },
                    troubleshootIt: {
                      symptom: 'Amplified audio waveform is flattened or severely clipped on top or bottom',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Measure DC voltage at Collector with no input signal. Is it near 6.0V (Vcc/2)?', yesNext: 'Proceed to step 2', noNext: 'Adjust R1 or R2 values to center the Q-point at midpoint' },
                        { stepNumber: 2, checkDescription: 'Is the input audio amplitude too large (> 500 mV)?', yesNext: 'Reduce input amplitude; large inputs overdrive small-signal linear range', noNext: 'Check if emitter bypass capacitor is leaking DC current' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'A transistor amplifier makes weak signals louder. Four resistors keep the circuit balanced at the center of power.',
                      level2Engineering: 'Voltage gain without bypass cap is Av = -Rc / (Re + re), where re = 26mV / Ie is intrinsic emitter dynamic resistance. Adding a bypass capacitor Ce across Re grounds AC signals at the emitter, increasing gain to Av ≈ -Rc / re (for this lesson’s own bias point, Ie ≈ 1.45 mA gives re ≈ 17.8 Ω and Av ≈ -264; 50x to 150x is typical of lower-current bias points).',
                      level3Physics: 'Electrons diffuse from the heavily doped n+ emitter across the p-type base into the reverse-biased collector-base depletion region, where the strong electric field sweeps them into the collector.',
                      level4Math: 'Transconductance gm = Ic / Vt ≈ Ic / 25.9mV at 300K. Small-signal base input resistance r_pi = β / gm = β * re. Output resistance ro = Va / Ic, where Va is the Early voltage.',
                      level5Research: 'In ultra-low-noise discrete audio preamps, matched super-matched transistor pairs (e.g., THAT3000 series) with collector-base noise voltage below 0.8 nV/√Hz achieve performance exceeding modern monolithic op-amps.'
                    },
                    punjabiGuide: {
                      technicalTerm: 'Common-Emitter Amplifier (ਕਾਮਨ-ਐਮੀਟਰ ਐਂਪਲੀਫਾਇਰ)',
                      simpleEnglish: 'A classic transistor amplifier circuit with stable voltage gain.',
                      punjabiText: 'ਕਾਮਨ-ਐਮੀਟਰ ਸਰਕਟ ਵਿੱਚ ਐਮੀਟਰ ਰੇਜ਼ਿਸਟਰ Re ਨੈਗੇਟਿਵ ਫੀਡਬੈਕ ਦਿੰਦਾ ਹੈ। ਜੇਕਰ ਗਰਮੀ ਵਧਣ ਨਾਲ ਟਰਾਂਜਿਸਟਰ ਦਾ ਕਰੰਟ ਵਧਦਾ ਹੈ, ਤਾਂ Re ਉੱਤੇ ਵੋਲਟੇਜ ਵੱਧ ਕੇ ਬੇਸ-ਐਮੀਟਰ ਵੋਲਟੇਜ ਨੂੰ ਘਟਾ ਦਿੰਦੀ ਹੈ, ਜਿਸ ਨਾਲ ਸਰਕਟ ਸੜਨ ਤੋਂ ਬਚਦਾ ਹੈ (Thermal Stability)।',
                      practicalExample: 'ਰੇਡੀਓ ਜਾਂ ਗਿਟਾਰ ਐਂਪਲੀਫਾਇਰ ਦਾ ਪਹਿਲਾ ਪ੍ਰੀ-ਐਂਪ ਸਟੇਜ।',
                      technicalInterpretation: 'ਵੋਲਟੇਜ ਗੇਨ Av ਲਗਭਗ -Rc / Re ਦੇ ਬਰਾਬਰ ਹੁੰਦੀ ਹੈ (ਮਾਈਨਸ ਦਾ ਮਤਲਬ ਹੈ ਕਿ ਵੇਵ 180 ਡਿਗਰੀ ਉਲਟੀ ਹੋ ਜਾਂਦੀ ਹੈ)।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-bjt-1',
                        question: 'In a common-emitter amplifier with Rc = 3.3 kΩ and an unbypassed emitter resistor Re = 330 Ω, what is the approximate voltage gain?',
                        options: [
                          '-10',
                          '+10',
                          '-100',
                          '-1'
                        ],
                        correctIndex: 0,
                        explanation: 'With an unbypassed emitter resistor, voltage gain Av ≈ -Rc / Re = -3300 Ω / 330 Ω = -10. The negative sign denotes 180° phase inversion.',
                        difficulty: 'MEDIUM'
                      }
                    ],
                    oneLineRevisionNote: 'A common-emitter BJT amplifier with emitter degeneration has stable gain Av ≈ -Rc / Re and inverts phase by 180°.'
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
  // 05 OPERATIONAL AMPLIFIERS
  // ==========================================
  {
    id: 'folder-05-operational-amplifiers',
    folderNumber: 5,
    folderCode: '05',
    title: 'Operational Amplifiers',
    description: 'The golden rules, inverting & non-inverting configurations, summing amplifiers, differential amplifiers, comparators, instrumentation amplifiers, and practical op-amp limitations (slew rate, GBW, offset voltage).',
    level: 'LEVEL 2 — CORE ELECTRONICS',
    levelNumber: 2,
    iconName: 'Sliders',
    estimatedHours: 40,
    prerequisites: ['01 Electronics Foundations', '02 Basic Components', '03 Circuit Analysis'],
    prerequisiteFolderIds: ['folder-01-foundations', 'folder-02-basic-components', 'folder-03-circuit-analysis'],
    relatedComponents: ['LM358 Dual Op-Amp', 'TL072 JFET Op-Amp', 'LM324 Quad Op-Amp', 'OP07 Precision Op-Amp', 'LM393 Comparator'],
    relatedBooks: [
      {
        bookId: 'the-art-of-electronics',
        title: 'The Art of Electronics (3rd Ed.)',
        author: 'Paul Horowitz & Winfield Hill',
        relevanceNote: 'Chapter 4: Operational Amplifiers (The Golden Rules & Active Circuits)',
        isVerified: true
      },
      {
        bookId: 'learning-the-art-of-electronics',
        title: 'Learning the Art of Electronics: A Hands-On Lab Course',
        author: 'Thomas C. Hayes & Paul Horowitz',
        relevanceNote: 'Class 7 & 8: Op-Amp Golden Rules, Inverting/Non-inverting Amplifiers & Integrators',
        isVerified: true
      }
    ],
    calculators: [
      { formulaId: 'opamp_inv_gain', name: 'Inverting Op-Amp Gain (Av = -Rf / Rin)', equation: 'Av = -Rf / Rin', description: 'Calculates closed-loop voltage gain of inverting amplifier' },
      { formulaId: 'opamp_noninv_gain', name: 'Non-Inverting Op-Amp Gain (Av = 1 + Rf / Rin)', equation: 'Av = 1 + (Rf / Rin)', description: 'Calculates closed-loop voltage gain of non-inverting amplifier' },
      { formulaId: 'opamp_slew_rate', name: 'Full-Power Bandwidth (f_max = SR / (2πVp))', equation: 'fmax = SR / (2 * pi * Vp)', description: 'Determines highest undistorted sinusoidal frequency' }
    ],
    workbenchPresets: [
      { presetId: 'inverting-opamp-ac', name: 'Inverting Op-Amp Circuit', category: 'Operational Amplifiers', description: 'Closed-loop AC gain, virtual ground node, clipping, and phase inversion' },
      { presetId: 'non-inverting-opamp-ac', name: 'Non-Inverting Op-Amp Amplifier', category: 'Operational Amplifiers', description: 'High input impedance amplification with gain Av = 1 + Rf/Rin' }
    ],
    labs: [
      {
        id: 'lab-05-opamp-basics',
        folderId: 'folder-05-operational-amplifiers',
        title: 'Lab 5.1: The Op-Amp Golden Rules & Voltage Follower Buffer',
        objective: 'Build a unity-gain buffer and non-inverting amplifier with an LM358 op-amp, prove virtual short condition (V+ ≈ V-), and eliminate voltage divider sag.',
        equipment: ['Oscilloscope', 'Function Generator or DC Source', 'DMM', 'Breadboard'],
        components: ['LM358 Dual Op-Amp', '2x 100 kΩ resistors', '1x 10 kΩ resistor', '1x 100 nF decoupling capacitor'],
        safetyWarnings: ['Always place a 100 nF ceramic capacitor directly across op-amp power pins Vcc and GND to prevent parasitic RF oscillations!'],
        procedureSteps: [
          '1. Connect LM358 Pin 8 to +12V and Pin 4 to GND.',
          '2. Form a weak voltage divider with two 100 kΩ resistors across 10V (unloaded Vout = 5.0V).',
          '3. Connect divider center node to Pin 3 (Non-inverting input).',
          '4. Connect Pin 2 directly to Pin 1 (Output tied to Inverting input: Voltage Follower).',
          '5. Connect a heavy 1 kΩ load to Pin 1: output remains rock-solid at 5.00V!'
        ],
        expectedObservations: 'The op-amp provides virtually infinite input impedance (drawing 0 µA from divider) and low output impedance, driving the load without sag.',
        status: 'AVAILABLE'
      }
    ],
    projects: [
      {
        id: 'proj-05-ecg-instrumentation-amp',
        folderId: 'folder-05-operational-amplifiers',
        title: 'Project 5: 3-Op-Amp Precision Instrumentation Amplifier for Biopotential Sensors',
        level: 'Core Electronics',
        description: 'Construct a classic 3-op-amp instrumentation amplifier with CMRR > 80 dB to amplify millivolt biopotential signals (such as EMG muscle sensors) in the presence of 50/60 Hz mains interference.',
        specifications: ['Differential gain: 100x (40 dB)', 'Common-Mode Rejection Ratio: > 80 dB at 60 Hz', 'Single-supply operation with virtual ground midpoint bias'],
        schematicConcept: 'Two non-inverting buffer stages with high common-mode input impedance feeding a precision differential difference amplifier.',
        billOfMaterials: ['1x LM324 or OP07 precision op-amps', 'Matched 0.1% metal film resistors', 'Skin surface electrode test leads', 'Bypass capacitors'],
        status: 'AVAILABLE',
        estimatedHours: 6
      }
    ],
    modules: [
      {
        id: 'mod-05-01-golden-rules',
        folderId: 'folder-05-operational-amplifiers',
        moduleNumber: 1,
        title: 'The Op-Amp Golden Rules & Negative Feedback',
        description: 'Understand how negative feedback forces the two inputs to the same voltage, creating predictable linear amplification.',
        chapters: [
          {
            id: 'ch-05-01-01-ideal-rules',
            moduleId: 'mod-05-01-golden-rules',
            folderId: 'folder-05-operational-amplifiers',
            chapterNumber: 1,
            title: 'The Two Golden Rules of Operational Amplifiers',
            description: 'Why input currents are zero, and why negative feedback creates a virtual short between inputs.',
            topics: [
              {
                id: 'top-05-01-01-01-golden-rules-topic',
                chapterId: 'ch-05-01-01-ideal-rules',
                moduleId: 'mod-05-01-golden-rules',
                folderId: 'folder-05-operational-amplifiers',
                topicNumber: 1,
                title: 'The Op-Amp Golden Rules',
                description: 'Analyze any op-amp circuit in seconds using two simple intuitive rules.',
                lessons: [
                  {
                    id: 'lesson-05-opamp-golden-rules',
                    topicId: 'top-05-01-01-01-golden-rules-topic',
                    chapterId: 'ch-05-01-01-ideal-rules',
                    moduleId: 'mod-05-01-golden-rules',
                    folderId: 'folder-05-operational-amplifiers',
                    lessonNumber: 1,
                    title: 'The Op-Amp Golden Rules: Demystifying Negative Feedback',
                    shortDescription: 'Master the two golden rules that make op-amps the easiest analog IC to design with: infinite input impedance and virtual short.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 30,
                    prerequisites: ['01 Electronics Foundations', '03 Circuit Analysis'],
                    keyComponents: ['LM358 / TL072 Op-Amp', 'Resistors (10kΩ, 100kΩ)', 'DMM'],
                    whatIsIt: 'An operational amplifier is a high-gain DC-coupled differential voltage amplifier. With negative feedback, it operates under two golden rules: Rule 1: No current enters either input pin. Rule 2: The output does whatever it takes to keep the voltage difference between inputs at zero (V+ = V-).',
                    whyDoWeNeedIt: 'Without op-amps, building amplifiers requires dozens of precisely matched discrete transistors. Op-amps reduce complex math to a simple ratio of two external resistors.',
                    physicalIntuition: 'Think of a seesaw with a balance operator: whenever one side tilts, the operator immediately pushes the other side to keep it level.',
                    realWorldAnalogy: 'Cruise control in a car: the engine adjusts throttle to keep actual speed matched exactly to target speed.',
                    realWorldApplication: 'Audio preamps, sensor signal conditioning, active audio equalizers, analog computers, precision rectifiers.',
                    calculatorRef: {
                      formulaId: 'opamp_inv_gain',
                      name: 'Inverting Op-Amp Gain',
                      equation: 'Av = -Rf / Rin',
                      description: 'Calculate voltage gain set by external resistors.'
                    },
                    workbenchRef: {
                      presetId: 'inverting-opamp-ac',
                      name: 'Inverting Op-Amp Circuit',
                      category: 'Operational Amplifiers',
                      description: 'Simulate virtual ground node and phase inverted output waveform.'
                    },
                    visualDiagram: {
                      type: 'circuit',
                      title: 'Inverting Amplifier with Virtual Ground Node',
                      description: 'Because non-inverting input (+) is at 0V (GND), negative feedback pulls the inverting input (-) to 0V as well (Virtual Ground).',
                      asciiArt: `                     +----[ Feedback Resistor Rf = 100 kΩ ]----+
                     |                                         |
  Vin ----[ Rin = 10 kΩ ]----+---->(-)                         |
                                |      \\                       |
                                |       >---[ Output Vout ]----+
  GND ------------------------->(+)    /     Vout = - (Rf / Rin) * Vin
                                       |     Av = - 10
  Pin (-) is a VIRTUAL GROUND (0.00V)! |
  Current I = Vin / Rin flows entirely through Rf into Output.`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f05-v-opamp-photo',
                        kind: 'PHOTO',
                        placement: 'INTRO',
                        title: 'The chip itself: an LM358 soldered on a real board',
                        caption: 'A real Texas Instruments LM358 — the dual op-amp this lesson builds with — soldered onto a working board, its name printed on the 8-pin body. This one is the surface-mount version; your Build It uses the same chip in a DIP-8 package for the breadboard, with the same pin functions: Pin 1 output, Pin 2 (−), Pin 3 (+), Pin 4 GND, Pin 8 +12 V. Two amplifiers share this one chip — that is what “Dual” means.',
                        photo: {
                          src: '/photos/syl-f05-opamp-lm358.jpg',
                          alt: 'Close-up of a Texas Instruments LM358 dual op-amp in an 8-pin surface-mount package soldered on a green circuit board, the LM358 marking legible on its body',
                          fileName: 'Auerswald COMfort 2000 Base - controller - Texas Instruments LM358-0252.jpg',
                          credit: 'Raimond Spekking',
                          license: 'CC BY-SA 4.0',
                          licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
                          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Auerswald_COMfort_2000_Base_-_controller_-_Texas_Instruments_LM358-0252.jpg'
                        }
                      },
                      {
                        id: 'syl-f05-v-opamp-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'Inverting amplifier: Rin, Rf and the virtual ground',
                        caption: 'The lesson’s amplifier drawn properly: Vin drives Pin 2 (−) through Rin = 10 kΩ, Rf = 100 kΩ feeds the output back to the same pin, and Pin 3 (+) is grounded — so negative feedback holds Pin 2 at 0.00 V ± 2 mV, a virtual ground that no wire creates. Rule 1 sends all of the input current through Rf, and the gain is pure resistor ratio: Av = −Rf/Rin = −10, so +0.5 V in gives −5.0 V out.',
                        primary: true,
                        diagramId: 'syl-f05-d-opamp-inverting'
                      },
                      {
                        id: 'syl-f05-v-opamp-feedback',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'How negative feedback holds the balance — and the follower',
                        caption: 'The golden rules as a working loop: if Pin 2 drifts, the output swings the other way and Rf drags it back until Pin 2 = Pin 3 again — and if the output hits the rail, that balance fails, which is exactly the Measure It fault check. Underneath, the same rules at work in Lab 5.1’s voltage follower: a weak 100 kΩ + 100 kΩ divider makes 5.0 V, and because Pin 3 draws ~0 current while Pin 1 drives the load, the output holds 5.00 V even into a heavy 1 kΩ load.',
                        diagramId: 'syl-f05-p-feedback-loop'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: 'LM358 Dual Op-Amp IC', value: 'DIP-8' },
                        { name: 'Rin Resistor', value: '10 kΩ 1%' },
                        { name: 'Rf Feedback Resistor', value: '100 kΩ 1%' },
                        { name: 'Power Supply Decoupling Cap', value: '100 nF Ceramic' }
                      ],
                      schematicAscii: `  LM358 Pinout:
  Pin 8 = Vcc (+12V)
  Pin 4 = Negative supply (-12V)
  Pin 3 = Non-inverting (+) -> Connect to GND
  Pin 2 = Inverting (-) -> Junction of Rin and Rf
  Pin 1 = Output -> Connected to other side of Rf`,
                      wiringSteps: [
                        'Power the LM358 from a dual ±12V supply: Pin 8 to +12V, Pin 4 to -12V.',
                        'Connect Pin 3 directly to GND (0V, the midpoint of the ±12V supply).',
                        'Connect 10 kΩ resistor from signal source to Pin 2.',
                        'Connect 100 kΩ resistor from Pin 2 to Pin 1.',
                        'Apply +0.5V DC to the input: measure Pin 1 output — it should read -5.0V. The ±12V dual supply is what lets the output swing below 0V to reach it.'
                      ],
                      powerSupply: 'Dual Supply ±12V',
                      safetyNotes: ['Never exceed supply voltage ratings (LM358: 32 V is the absolute-maximum supply rating — design to the recommended maximum of 30 V). Always decouple Pin 8 to Pin 4 with a 100 nF capacitor.']
                    },
                    measureIt: {
                      tool: 'DMM',
                      mode: 'DC Volts',
                      testPoints: [
                        { point: 'Pin 3 (Non-inverting input)', probeConnection: 'Red on Pin 3, Black on GND', expectedValue: '0.00 V (Hard Ground)' },
                        { point: 'Pin 2 (Inverting input)', probeConnection: 'Red on Pin 2, Black on GND', expectedValue: '0.00 V ± 2 mV (Virtual Ground!)' },
                        { point: 'Pin 1 (Output)', probeConnection: 'Red on Pin 1, Black on GND', expectedValue: '-10 × Vin' }
                      ],
                      abnormalReadingNotes: 'If Pin 2 is not at the same potential as Pin 3, the op-amp output has clipped against the power supply rails and negative feedback has failed!'
                    },
                    troubleshootIt: {
                      symptom: 'Op-amp output is locked at the positive supply rail (+12V) and does not respond',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Is feedback resistor Rf connected to the INVERTING input (-), NOT the non-inverting (+)?', yesNext: 'Proceed to step 2', noNext: 'Swap input connections: feedback to non-inverting creates positive feedback (latch-up comparator)!' },
                        { stepNumber: 2, checkDescription: 'Measure voltage at (+) and (-). Is (+) higher than (-)?', yesNext: 'Check input voltage; if expected gain drives Vout beyond power rail, circuit is clipped', noNext: 'Check if IC has blown or is missing its Pin 4 supply connection (-12V)' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'An op-amp is a chip that amplifies voltage. Two resistors determine how many times bigger the output is.',
                      level2Engineering: 'Open-loop gain Aol is typically > 100,000 (100 dB). Closed-loop gain is Acl = -Rf / Rin (inverting) or 1 + Rf / Rin (non-inverting). Negative feedback sacrifices open-loop gain to gain linearity, bandwidth, and low output impedance.',
                      level3Physics: 'The input stage is a matched differential BJT or JFET pair with a current mirror load. Small mismatches in base-emitter voltages or gate thresholds create an input offset voltage Vos (for the LM358: 3 mV typical, 7 mV maximum).',
                      level4Math: 'Closed-loop transfer function: Vout = Vin * [ - (Rf/Rin) / (1 + (1 + Rf/Rin)/Aol) ]. As Aol → ∞, Vout → - (Rf/Rin) * Vin. Gain-Bandwidth Product (GBWP) is constant: Bandwidth = GBWP / Closed_Loop_Gain.',
                      level5Research: 'Auto-zeroing and chopper-stabilized op-amps modulate DC offset and 1/f flicker noise to high frequencies where they are filtered out, achieving sub-microvolt offset drift (< 0.05 µV/°C) for precision medical sensors.'
                    },
                    punjabiGuide: {
                      technicalTerm: 'Operational Amplifier (Op-Amp / ਆਪਰੇਸ਼ਨਲ ਐਂਪਲੀਫਾਇਰ)',
                      simpleEnglish: 'A versatile amplifier chip whose gain is set by two external resistors.',
                      punjabiText: 'ਆਪ-ਐਂਪ (Op-Amp) ਐਨਾਲਾਗ ਇਲੈਕਟ੍ਰਾਨਿਕਸ ਦਾ ਸਭ ਤੋਂ ਮਹੱਤਵਪੂਰਨ ਕੰਪੋਨੈਂਟ ਹੈ। ਇਹ ਦੋ ਇਨਪੁਟਾਂ ਵਿਚਕਾਰਲੇ ਫ਼ਰਕ ਨੂੰ ਲੱਖਾਂ ਗੁਣਾ ਵਧਾ ਸਕਦਾ ਹੈ। ਦੋ ਰੇਜ਼ਿਸਟਰ ਲਗਾ ਕੇ ਅਸੀਂ ਇਸਦੀ ਗੇਨ (Gain) ਤੈਅ ਕਰਦੇ ਹਾਂ।',
                      practicalExample: 'ਮਾਈਕ੍ਰੋਫੋਨ ਦੀ ਕਮਜ਼ੋਰ ਆਵਾਜ਼ ਨੂੰ ਵਧਾਉਣਾ ਜਾਂ ਸੈਂਸਰ ਦੇ ਸਿਗਨਲ ਨੂੰ ਮਾਈਕ੍ਰੋਕੰਟਰੋਲਰ ਦੇ ਪੜ੍ਹਨ ਯੋਗ ਬਣਾਉਣਾ।',
                      technicalInterpretation: 'ਗੋਲਡਨ ਰੂਲਜ਼ (Golden Rules) ਅਨੁਸਾਰ: ਇਨਪੁਟ ਪਿੰਨ ਕੋਈ ਕਰੰਟ ਨਹੀਂ ਲੈਂਦੀ, ਅਤੇ ਨੈਗੇਟਿਵ ਫੀਡਬੈਕ ਦੋਵਾਂ ਇਨਪੁਟਾਂ ਦੀ ਵੋਲਟੇਜ ਬਰਾਬਰ ਰੱਖਦੀ ਹੈ (Virtual Ground)।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-opamp-1',
                        question: 'In an inverting amplifier circuit with Rin = 10 kΩ and Rf = 47 kΩ, what is the output voltage if Vin = +0.5 V?',
                        options: [
                          '+4.7 V',
                          '-2.35 V',
                          '+2.35 V',
                          '-4.7 V'
                        ],
                        correctIndex: 1,
                        explanation: 'Vout = - (Rf / Rin) * Vin = - (47 kΩ / 10 kΩ) * 0.5 V = -4.7 * 0.5 V = -2.35 V.',
                        difficulty: 'EASY'
                      }
                    ],
                    oneLineRevisionNote: 'Op-amp with negative feedback: V+ = V- (virtual short) and zero input current; gain is purely set by external resistors.'
                  }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'mod-05-02-comparators-hysteresis',
        folderId: 'folder-05-operational-amplifiers',
        moduleNumber: 2,
        title: 'Comparators & Schmitt Triggers: Eliminating Noise Chattering',
        description: 'Understand open-loop op-amps, rail-to-rail comparators, and positive feedback hysteresis for clean digital switching.',
        chapters: [
          {
            id: 'ch-05-02-01-schmitt-trigger',
            moduleId: 'mod-05-02-comparators-hysteresis',
            folderId: 'folder-05-operational-amplifiers',
            chapterNumber: 1,
            title: 'Schmitt Triggers & Positive Feedback',
            description: 'Why standard comparators chatter on noisy slow-moving signals, and how dual thresholds (UTP/LTP) solve the problem.',
            topics: [
              {
                id: 'top-05-02-01-01-schmitt-topic',
                chapterId: 'ch-05-02-01-schmitt-trigger',
                moduleId: 'mod-05-02-comparators-hysteresis',
                folderId: 'folder-05-operational-amplifiers',
                topicNumber: 1,
                title: 'Non-Inverting & Inverting Schmitt Triggers',
                description: 'Calculate Upper and Lower Trigger Points to clean up noisy sensor readings.',
                lessons: [
                  {
                    id: 'lesson-05-schmitt-trigger',
                    topicId: 'top-05-02-01-01-schmitt-topic',
                    chapterId: 'ch-05-02-01-schmitt-trigger',
                    moduleId: 'mod-05-02-comparators-hysteresis',
                    folderId: 'folder-05-operational-amplifiers',
                    lessonNumber: 1,
                    title: 'The Schmitt Trigger: Taming Noisy Signals with Hysteresis',
                    shortDescription: 'Discover why standard comparators buzz and chatter when switching relays or LEDs, and how positive feedback introduces hysteresis.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 30,
                    prerequisites: ['01 Electronics Foundations', '05 Operational Amplifiers'],
                    keyComponents: ['LM393 Comparator / LM358 Op-Amp', 'Resistors (10kΩ, 100kΩ, 1kΩ)', '10kΩ Potentiometer (Sensor simulation)'],
                    whatIsIt: 'A Schmitt trigger is an active comparator circuit that incorporates positive feedback. It has two distinct switching thresholds: an Upper Trigger Point (UTP) for rising signals and a Lower Trigger Point (LTP) for falling signals. The voltage gap between them is hysteresis.',
                    whyDoWeNeedIt: 'Real-world sensor signals (from photoresistors, thermistors, or slow analog voltages) contain random electrical noise. A simple open-loop comparator oscillates wildly hundreds of times when the input hovers near the threshold, destroying relays and confusing microcontrollers.',
                    physicalIntuition: 'Think of a toggle light switch: when you push it past the halfway point, an internal spring snaps it firmly into place. You cannot easily balance it in the indeterminate middle state.',
                    realWorldAnalogy: 'A home thermostat with a deadband: the furnace turns on when temperature drops to 19°C and does not turn off until it reaches 21°C, preventing the furnace from clicking on and off every 3 seconds.',
                    realWorldApplication: 'Debouncing mechanical pushbuttons, darkness sensors for automatic street lights, zero-crossing AC detectors, and pulse wave shapers.',
                    deepPunjabi: {
                      technicalTerm: 'Schmitt Trigger with Hysteresis (ਸ਼ਮਿੱਟ ਟ੍ਰਿਗਰ ਅਤੇ ਹਿਸਟੈਰੇਸਿਸ)',
                      simpleEnglish: 'A circuit that uses positive feedback to prevent rapid chattering when reading noisy sensor signals.',
                      punjabiExplanation: 'ਜਦੋਂ ਕੋਈ ਸੈਂਸਰ (ਜਿਵੇਂ ਲਾਈਟ ਸੈਂਸਰ LDR) ਹੌਲੀ-ਹੌਲੀ ਹਨੇਰੇ ਤੋਂ ਰੌਸ਼ਨੀ ਵੱਲ ਜਾਂਦਾ ਹੈ, ਤਾਂ ਬਿਜਲਈ ਸ਼ੋਰ (noise) ਕਾਰਨ ਸਧਾਰਨ ਕੰਪੈਰੇਟਰ ਦੀ ਆਊਟਪੁੱਟ ਸੈਂਕੜੇ ਵਾਰ ਆਨ-ਆਫ (chatter) ਹੋਣ ਲੱਗ ਪੈਂਦੀ ਹੈ, ਜਿਸ ਨਾਲ ਰਿਲੇਅ ਖਰਾਬ ਹੋ ਸਕਦੀ ਹੈ। Schmitt Trigger ਵਿੱਚ ਪਾਜ਼ੇਟਿਵ ਫੀਡਬੈਕ ਲਗਾ ਕੇ ਅਸੀਂ ਦੋ ਵੱਖਰੇ ਥ੍ਰੈਸ਼ਹੋਲਡ ਬਣਾਉਂਦੇ ਹਾਂ — ਇੱਕ ਚਾਲੂ ਕਰਨ ਲਈ (UTP) ਅਤੇ ਇੱਕ ਬੰਦ ਕਰਨ ਲਈ (LTP)। ਇਸ ਵੋਲਟੇਜ ਫ਼ਰਕ ਨੂੰ ਹਿਸਟੈਰੇਸਿਸ (Hysteresis) ਕਹਿੰਦੇ ਹਨ।',
                      practicalMetaphor: 'ਦਰਵਾਜ਼ੇ ਦੇ ਚੁੰਬਕੀ ਲੈਚ ਵਾਂਗ: ਦਰਵਾਜ਼ਾ ਖੋਲ੍ਹਣ ਲਈ ਜ਼ੋਰ ਲਗਾਉਣਾ ਪੈਂਦਾ ਹੈ, ਪਰ ਬੰਦ ਹੋਣ ਤੇ ਉਹ ਝੱਟ ਚਿਪਕ ਜਾਂਦਾ ਹੈ ਅਤੇ ਹਵਾ ਨਾਲ ਖੜਕਦਾ ਨਹੀਂ।'
                    },
                    calculatorRef: {
                      formulaId: 'schmitt_hysteresis',
                      name: 'Schmitt Trigger Hysteresis (Vh = UTP - LTP)',
                      equation: 'Vh = Vsat * (R1 / (R1 + R2))',
                      description: 'Calculate hysteresis deadband voltage gap.'
                    },
                    workbenchRef: {
                      presetId: 'schmitt-trigger-ac',
                      name: 'Schmitt Trigger with Noise Immunity',
                      category: 'Operational Amplifiers',
                      description: 'Simulate clean square wave output from noisy sinusoidal input.'
                    },
                    visualDiagram: {
                      type: 'circuit',
                      title: 'Non-Inverting Schmitt Trigger with Positive Feedback',
                      description: 'Feedback resistor Rf feeds back from output to the NON-INVERTING (+) pin, locking the state until input crosses the opposing threshold.',
                      asciiArt: `                               +12V
                                |
                   +------------+-------------+
                   |                          |
             [ R_ref1 = 10k ]                 |
                   |       LM358 / LM393      |
                   +-------------------->( - )|
                   |                          | \\
             [ R_ref2 = 10k ]                 |  >---+----[ Output Vout ]
             (V_ref = 6.0V)                   | /    |    (0V or ≈ +11V)
                                       +>( + )|      |
                                       |      |      |
   Vin (Sensor) ---[ Rin = 10 kΩ ]-----+      |      |
                                       |             |
                                       +---[ Rf = 100 kΩ ]--+
                                        Positive Feedback!`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f05-v-schmitt-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'Non-inverting Schmitt trigger: reference, input, positive feedback',
                        caption: 'The lesson’s build drawn properly: two 10 kΩ resistors divide the 12 V rail to set Vref = 6.0 V at Pin 2 (−); the sensor signal reaches Pin 3 (+) through Rin = 10 kΩ; and Rf = 100 kΩ feeds the output back to Pin 3 — positive feedback, the opposite pin from the golden-rules amplifier. That feedback moves the threshold with the output state: HIGH lifts the trip point to UTP = 6.60 V, LOW drops it to LTP = 5.50 V.',
                        primary: true,
                        diagramId: 'syl-f05-d-schmitt-trigger'
                      },
                      {
                        id: 'syl-f05-v-schmitt-hysteresis',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'Noisy signal in, clean square wave out — and the memory loop',
                        caption: 'Why the two thresholds matter: the noisy sensor signal wiggles across the 6.0 V reference again and again, which would make a plain comparator chatter hundreds of times — but the Schmitt output switches only once, at UTP = 6.60 V on the way up, and once back at LTP = 5.50 V on the way down. The transfer curve underneath shows the same memory as a loop: the 1.10 V gap between the thresholds is the hysteresis band, and noise smaller than it cannot retrigger the output.',
                        diagramId: 'syl-f05-p-schmitt-hysteresis'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: 'Dual Op-Amp / Comparator', value: 'LM358 or LM393' },
                        { name: 'Input Resistor Rin', value: '10 kΩ 1/4W' },
                        { name: 'Positive Feedback Resistor Rf', value: '100 kΩ 1/4W' },
                        { name: 'Reference Divider Resistors', value: '2x 10 kΩ' },
                        { name: '10k Potentiometer', value: 'Sensor Input Voltage Source' }
                      ],
                      schematicAscii: `  (+12V) ---[ 10k ]---+---[ 10k ]--- (GND) -> Connect center to (-) pin (6V ref)
  V_pot  ---[ 10k ]---+---[ (+) pin ]
                      +---[ 100k ]--- (Output pin)`,
                      wiringSteps: [
                        'Power the IC: Pin 8 to +12V, Pin 4 to GND.',
                        'Build a 6V reference divider: two 10 kΩ resistors in series across 12V; connect midpoint to Pin 2 (Inverting input -).',
                        'Connect a 10 kΩ potentiometer across 12V to supply adjustable Vin from 0V to 12V.',
                        'Connect wiper of potentiometer through a 10 kΩ resistor to Pin 3 (Non-inverting input +).',
                        'Connect a 100 kΩ resistor between Pin 1 (Output) and Pin 3 (+ input) for positive feedback.',
                        'Slowly turn pot up: output stays LOW until Vin reaches ~6.60V (UTP), snapping HIGH instantly to +11V. Slowly turn pot down: output stays HIGH until Vin drops below ~5.50V (LTP), snapping LOW to 0V!'
                      ],
                      powerSupply: '12V DC single supply',
                      safetyNotes: ['If using open-collector comparator LM393, you must connect a 4.7 kΩ pull-up resistor from Pin 1 (Output) to +12V!']
                    },
                    measureIt: {
                      tool: 'DMM',
                      mode: 'DC Volts',
                      testPoints: [
                        { point: 'V_ref (Pin 2 Inverting input)', probeConnection: 'Red on Pin 2, Black on GND', expectedValue: '6.00 V DC' },
                        { point: 'Upper Trigger Point (UTP)', probeConnection: 'Red on Potentiometer wiper, Black on GND', expectedValue: '6.60 V (point where output switches high)' },
                        { point: 'Lower Trigger Point (LTP)', probeConnection: 'Red on Potentiometer wiper, Black on GND', expectedValue: '5.50 V (point where output switches low)' },
                        { point: 'Hysteresis Band (Vh)', probeConnection: 'Calculated: UTP - LTP', expectedValue: '1.10 V noise immunity deadband!' }
                      ],
                      abnormalReadingNotes: 'If output switches at exactly 6.0V in both directions, the 100 kΩ positive feedback resistor is disconnected or connected to the wrong pin.'
                    },
                    troubleshootIt: {
                      symptom: 'Output chatters rapidly or relay buzzes when input voltage is near 6V',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Is feedback resistor connected to the NON-INVERTING (+) pin? (Connecting to - creates an amplifier, not a Schmitt trigger)', yesNext: 'Proceed to step 2', noNext: 'Rewire feedback resistor to pin 3 (+ input)' },
                        { stepNumber: 2, checkDescription: 'Is the hysteresis band too narrow? (Is Rf too large compared to Rin?)', yesNext: 'Reduce Rf from 1 MΩ to 100 kΩ or 47 kΩ to widen the hysteresis window', noNext: 'Add a 100 nF capacitor across supply pins' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'A Schmitt trigger snaps like a mouse trap: once it trips, it will not reset until the signal moves well back in the other direction.',
                      level2Engineering: 'Positive feedback shifts the effective threshold voltage at the (+) pin depending on output state: when Vout = Vhigh, threshold is elevated to UTP; when Vout = Vlow, threshold is lowered to LTP. Noise with peak-to-peak amplitude less than Vh cannot trigger false state transitions.',
                      level3Physics: 'The loop gain with positive feedback exceeds unity (Aol * β > 1), creating a regenerative unstable equilibrium point. The circuit undergoes rapid avalanche switching driven by device transconductance, limited only by internal slew rate and capacitive charging.',
                      level4Math: 'For this non-inverting Schmitt trigger, the output switches when the Pin-3 node voltage V+ crosses Vref at Pin 2. Superposition at Pin 3 gives the node voltage V+ = [ Vin * Rf + Vout * Rin ] / [ Rin + Rf ] — that expression is the Pin-3 node voltage, NOT the input threshold. Setting V+ = Vref and solving for the input gives the threshold form: Vin_trip = Vref(1 + Rin/Rf) − Vout·(Rin/Rf). With Vref = 6.0 V and Rin/Rf = 10 kΩ / 100 kΩ = 0.1: Vin_trip = 6.6 − 0.1·Vout. While the output is LOW (Vout = Vol = 0 V), the rising input trips at UTP = 6.60 V. While the output is HIGH (Vout = Voh = +11 V, the output HIGH level this lesson assumes), the falling input trips at LTP = 6.6 − 1.1 = 5.50 V. Hysteresis width ΔV = (Voh − Vol) * [ Rin / (Rin + Rf) ] = 11 V * 0.1 = 1.10 V.',
                      level5Research: 'High-speed sub-micron digital CMOS standard cell libraries implement Schmitt-trigger buffers at input pads using stacked cross-coupled nMOS/pMOS transistors with modulated substrate back-bias to suppress ground-bounce jitter.'
                    },
                    punjabiGuide: {
                      technicalTerm: 'Schmitt Trigger Hysteresis (ਸ਼ਮਿੱਟ ਟ੍ਰਿਗਰ ਹਿਸਟੈਰੇਸਿਸ)',
                      simpleEnglish: 'Dual switching threshold circuit that eliminates noise.',
                      punjabiText: 'ਸ਼ਮਿੱਟ ਟ੍ਰਿਗਰ ਵਿੱਚ ਦੋ ਵੋਲਟੇਜ ਪੁਆਇੰਟ ਹੁੰਦੇ ਹਨ: ਉੱਚਾ ਪੁਆਇੰਟ (UTP ਜਿਵੇਂ 6.5V) ਅਤੇ ਨੀਵਾਂ ਪੁਆਇੰਟ (LTP ਜਿਵੇਂ 5.5V)। 1 ਵੋਲਟ ਦਾ ਇਹ ਫ਼ਰਕ (Hysteresis) ਸ਼ੋਰ (electrical noise) ਨੂੰ ਅਸਰ ਨਹੀਂ ਕਰਨ ਦਿੰਦਾ ਅਤੇ ਆਊਟਪੁੱਟ ਬਿਲਕੁਲ ਸਾਫ਼ ਡਿਜੀਟਲ ਸਿਗਨਲ ਬਣਦੀ ਹੈ।',
                      practicalExample: 'ਆਟੋਮੈਟਿਕ ਸਟ੍ਰੀਟ ਲਾਈਟ ਸਰਕਟ: ਸ਼ਾਮ ਵੇਲੇ ਜਦੋਂ ਲਾਈਟ ਥੋੜ੍ਹੀ ਘਟਦੀ-ਵਧਦੀ ਹੈ, ਤਾਂ ਬੱਲਬ ਫਲਿਕਰ (ਚਮਕਣਾ-ਬੁਝਣਾ) ਨਹੀਂ ਕਰਦਾ।',
                      technicalInterpretation: 'ਆਪ-ਐਂਪ ਦੀ ਪਾਜ਼ੇਟਿਵ ਪਿੰਨ (+) ਨਾਲ ਫੀਡਬੈਕ ਰੇਜ਼ਿਸਟਰ ਲਗਾ ਕੇ ਇਹ ਸਰਕਟ ਬਣਾਇਆ ਜਾਂਦਾ ਹੈ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-schmitt-1',
                        question: 'What is the primary engineering advantage of adding positive feedback to an op-amp comparator?',
                        options: [
                          'It makes the amplifier linear with higher frequency bandwidth.',
                          'It creates hysteresis (two separate switching thresholds), preventing noise from causing rapid output chattering.',
                          'It decreases the input impedance to zero.',
                          'It eliminates the need for a power supply.'
                        ],
                        correctIndex: 1,
                        explanation: 'Positive feedback creates hysteresis: the switching threshold changes dynamically with output state, so noise smaller than the hysteresis band cannot cause erratic switching.',
                        difficulty: 'MEDIUM'
                      }
                    ],
                    oneLineRevisionNote: 'A Schmitt trigger uses positive feedback to create two switching thresholds (UTP and LTP), preventing noise chattering.'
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
