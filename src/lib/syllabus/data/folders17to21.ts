// src/lib/syllabus/data/folders17to21.ts
import { SyllabusFolder } from '../types';

export const FOLDERS_17_TO_21: SyllabusFolder[] = [
  // ==========================================
  // 17 ELECTRONIC INSTRUMENTATION & MEASUREMENT
  // ==========================================
  {
    id: 'folder-17-instrumentation-measurement',
    folderNumber: 17,
    folderCode: '17',
    title: 'Electronic Instrumentation & Measurement',
    description: 'Precision measurement techniques: 4-wire Kelvin sensing, Wheatstone bridges, oscilloscope probe loading (1X vs 10X capacitive de-tuning), ground lead loop inductance ringing, spectrum analyzer dynamic range, and lock-in amplifiers.',
    level: 'LEVEL 4 — ADVANCED',
    levelNumber: 4,
    iconName: 'Gauge',
    estimatedHours: 40,
    prerequisites: ['01 Electronics Foundations', '02 Basic Components', '03 Circuit Analysis', '05 Operational Amplifiers'],
    prerequisiteFolderIds: ['folder-01-foundations', 'folder-02-basic-components', 'folder-03-circuit-analysis', 'folder-05-operational-amplifiers'],
    relatedComponents: ['Precision Shunts (0.01Ω 0.1%)', 'Instrumentation Amp (INA128)', 'Wheatstone Strain Gauges', '10X Passive Probes'],
    relatedBooks: [
      {
        bookId: 'the-art-of-electronics',
        title: 'The Art of Electronics (3rd Ed.)',
        author: 'Paul Horowitz & Winfield Hill',
        relevanceNote: 'Chapter 8: Low-Noise Techniques & Precision Instrumentation',
        isVerified: true
      },
      {
        bookId: 'learning-the-art-of-electronics',
        title: 'Learning the Art of Electronics',
        author: 'Thomas C. Hayes & Paul Horowitz',
        relevanceNote: 'Class 1 & 2: Real Laboratory Instruments & Probing Caveats',
        isVerified: true
      }
    ],
    calculators: [
      { formulaId: 'wheatstone_bridge', name: 'Wheatstone Bridge Differential Output', equation: 'Vout = Vin * (R3/(R3+R4) - R2/(R1+R2))', description: 'Calculates small bridge offset from sensor resistance change' }
    ],
    workbenchPresets: [
      { presetId: 'wheatstone-bridge-balance', name: 'Wheatstone Bridge Sensor Interface', category: 'Precision Instrumentation', description: 'Simulate strain gauge balance and instrumentation amplifier gain' }
    ],
    labs: [
      {
        id: 'lab-17-kelvin-sensing',
        folderId: 'folder-17-instrumentation-measurement',
        title: 'Lab 17.1: Measuring Milliohm Resistors with 4-Wire Kelvin Sensing',
        objective: 'Measure a 0.05 Ω current sense resistor using 2-wire vs 4-wire Kelvin sensing to observe and eliminate test-lead resistance error.',
        equipment: ['Bench Power Supply (1.0A Constant Current)', '6.5-digit DMM or high-resolution millivoltmeter', 'Breadboard'],
        components: ['0.05 Ω 1% 2W Current Sense Shunt', 'Standard test lead jumpers'],
        safetyWarnings: ['Ensure current does not exceed the resistor power rating: P = I²R = 1.0² * 0.05 = 0.05 W (safe).'],
        procedureSteps: [
          '1. In 2-wire mode, measure shunt resistance directly with DMM probes: reads ~0.35 Ω (huge error due to probe leads and contact resistance!).',
          '2. Switch to 4-wire mode: inject 1.000 A constant current through outer current terminals.',
          '3. Connect two independent high-impedance sense voltage probes directly to inner resistor terminals.',
          '4. Read voltage V_sense: V = 50.0 mV.',
          '5. Calculate R = 50.0 mV / 1.000 A = 0.0500 Ω (true 0.1% accuracy achieved).'
        ],
        expectedObservations: 'Because virtually zero current flows into the high-impedance DMM voltage sense leads, no voltage drop occurs across test leads, isolating the pure component resistance.',
        status: 'AVAILABLE'
      }
    ],
    projects: [
      {
        id: 'proj-17-precision-milliohm-meter',
        folderId: 'folder-17-instrumentation-measurement',
        title: 'Project 17: Precision 4-Wire Kelvin Milliohm Meter (1 mΩ to 10 Ω)',
        level: 'Advanced',
        description: 'Build a dedicated handheld instrument for measuring PCB trace resistance, transformer windings, and battery contact resistance with 100 µΩ resolution using a 100 mA pulsed current source and an INA128 instrumentation amplifier.',
        specifications: ['Measurement range: 1 mΩ to 10.00 Ω', 'Resolution: 100 µΩ', 'Pulsed current source (100 mA) prevents test component self-heating', 'OLED digital readout'],
        schematicConcept: 'LM317 or precision op-amp 100mA current generator -> 4-wire Kelvin alligator clips -> INA128 diff amp (Gain = 100) -> 16-bit ADS1115 ADC -> Microcontroller.',
        billOfMaterials: ['INA128 instrumentation amplifier', 'ADS1115 16-bit I2C ADC', 'LM317 precision current regulator', 'Kelvin clips (gold-plated)'],
        status: 'AVAILABLE',
        estimatedHours: 8
      }
    ],
    modules: [
      {
        id: 'mod-17-01-kelvin-wheatstone',
        folderId: 'folder-17-instrumentation-measurement',
        moduleNumber: 1,
        title: 'Kelvin 4-Wire Sensing & Wheatstone Bridges',
        description: 'How to make accurate measurements of very small signals without test leads corrupting the readings.',
        chapters: [
          {
            id: 'ch-17-01-01-four-wire-methods',
            moduleId: 'mod-17-01-kelvin-wheatstone',
            folderId: 'folder-17-instrumentation-measurement',
            chapterNumber: 1,
            title: '4-Wire Kelvin Sensing',
            description: 'Separating current excitation from voltage sensing.',
            topics: [
              {
                id: 'top-17-01-01-01-kelvin-concept',
                chapterId: 'ch-17-01-01-four-wire-methods',
                moduleId: 'mod-17-01-kelvin-wheatstone',
                folderId: 'folder-17-instrumentation-measurement',
                topicNumber: 1,
                title: 'The Kelvin Connection Principle',
                description: 'Why two wires fail for low resistances and four wires achieve laboratory accuracy.',
                lessons: [
                  {
                    id: 'lesson-17-four-wire-kelvin',
                    topicId: 'top-17-01-01-01-kelvin-concept',
                    chapterId: 'ch-17-01-01-four-wire-methods',
                    moduleId: 'mod-17-01-kelvin-wheatstone',
                    folderId: 'folder-17-instrumentation-measurement',
                    lessonNumber: 1,
                    title: 'Eliminating Test Lead Error with 4-Wire Kelvin Resistance Measurement',
                    shortDescription: 'Why regular multimeter leads add 0.3 Ω of false resistance, and how four separate wires let you measure milliohms with microvolt precision.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 25,
                    prerequisites: ['01 Electronics Foundations', '03 Circuit Analysis'],
                    keyComponents: ['Current Shunt Resistor (0.1Ω)', 'Power Supply', 'DMM'],
                    whatIsIt: '4-wire Kelvin sensing is an electrical impedance measuring technique that uses separate pairs of current-carrying (Force) and voltage-sensing (Sense) electrodes to eliminate lead and contact resistances from the measurement.',
                    whyDoWeNeedIt: 'Standard multimeter test leads have a parasitic resistance of 0.2 Ω to 0.5 Ω. If you try to measure a 0.05 Ω current sense resistor, your multimeter will read 0.35 Ω—an intolerable 600% error!',
                    physicalIntuition: 'Imagine measuring water pressure in a long garden hose: if you put the pressure gauge right at the nozzle where water is blasting out, the friction of the hose drops the pressure. If you measure static pressure with an isolated sensor right at the pipe wall, you get the true reading.',
                    realWorldAnalogy: 'Two people carrying a heavy couch through a doorway while a third person stands beside them holding a ruler: the person measuring does no heavy lifting, so their measurement is perfectly steady and unbiased.',
                    realWorldApplication: 'Battery internal resistance (IR) testers, current sense shunts in EV inverters, strain gauge load cells, RTD temperature probes (PT100).',
                    visualDiagram: {
                      type: 'circuit',
                      title: '4-Wire Kelvin Sensing Configuration',
                      description: 'Force leads deliver high current I. Sense leads connect to high-input-impedance DMM (I_sense ≈ 0), completely eliminating R_lead voltage drops.',
                      asciiArt: `  [ Current Source (1.00 A) ] ----[ R_lead1 ]----+                      +----[ R_lead2 ]---- (GND)
                                                  |                      |
                                            (Force Pin 1)          (Force Pin 2)
                                            +----------------------------------+
                                            |   UNKNOWN SHUNT RESISTOR (R_x)   |
                                            +----------------------------------+
                                            (Sense Pin 1)          (Sense Pin 2)
                                                  |                      |
  [ High-Z Voltmeter (R_in > 10 GΩ) ] --[ R_lead3 ]----+                      +----[ R_lead4 ]---- (Ref)
  
  Current through R_lead3 and R_lead4 is ≈ 0 µA (under 100 pA) -> Voltage drop across sense leads is ≈ 0 V (under 0.1 nV)!
  V_measured = I * R_x.`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f17-v-kelvin-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'Two wires lie, four wires tell the truth',
                        caption: 'The lesson’s own shunt measured both ways. In 2-wire mode the same leads carry the test current and sense the voltage, so R_lead + contact ≈ 0.15 Ω per side adds ≈ 0.30 Ω and the meter reads 0.35 Ω for a 0.05 Ω shunt — the lesson’s 600% error. In 4-wire Kelvin mode the outer FORCE leads carry 1.000 A while the inner SENSE leads feed a voltmeter with R_in > 10 GΩ, so I_sense < 100 pA and the sense-lead drop is under 0.1 nV: V_sense = 50.0 mV gives R = 0.0500 Ω, the true value.',
                        primary: true,
                        diagramId: 'syl-f17-d-kelvin-compare'
                      },
                      {
                        id: 'syl-f17-v-kelvin-error',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'The fixed lead error, drawn to scale',
                        caption: 'Why the error is catastrophic only for small resistors: the leads add roughly the same ≈ 0.30 Ω (leads run 0.2–0.5 Ω) whatever you measure, so against a 0.05 Ω shunt the error is six times the signal. The panel also carries the lesson’s two bench checks — wiggle the FORCE leads and the 4-wire reading does not move; a drifting reading means self-heating (P = I²R = 0.05 W here, safe) or Seebeck EMFs ≈ 3 µV/°C, cancelled by current reversal: V_true = (V_forward − V_reverse) / 2.',
                        diagramId: 'syl-f17-p-kelvin-error'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: 'Precision Shunt Resistor', value: '0.1 Ω 1% 5W' },
                        { name: 'Current Source / Bench PSU', value: '1.00 A Constant Current' },
                        { name: 'Digital Multimeter', value: 'DC Millivolts mode' }
                      ],
                      schematicAscii: `  PSU (1A) (+) ----[ Lead 1 ]----+---[ 0.1Ω ]---+---[ Lead 2 ]---- PSU (-)
                                 |              |
  DMM (+) ---------[ Lead 3 ]----+              +---[ Lead 4 ]---- DMM (-)`,
                      wiringSteps: [
                        'Clip the power supply leads (Force) to the outermost edges of the resistor leads.',
                        'Set supply to Constant Current mode at 1.00 A.',
                        'Clip the DMM probes (Sense) directly to the resistor wire inside the Force clips, right against the ceramic body.',
                        'Read voltage on DMM: exactly 100.0 mV indicates 0.100 Ω.',
                        'Notice that wiggling or pulling the power supply leads has ZERO effect on the DMM reading!'
                      ],
                      powerSupply: 'Bench Supply in CC Mode (1.0 A)',
                      safetyNotes: ['Do not short power supply leads together at high current settings without monitoring heat.']
                    },
                    measureIt: {
                      tool: 'DMM',
                      mode: 'DC Millivolts',
                      testPoints: [
                        { point: '2-Wire Direct Resistance Mode', probeConnection: 'Standard Probes across resistor', expectedValue: '0.38 Ω (Corrupted by lead resistance)' },
                        { point: '4-Wire Kelvin Sense Voltage', probeConnection: 'Sense probes at resistor terminals with 1A force', expectedValue: '100.0 mV (True 0.100 Ω)' }
                      ],
                      abnormalReadingNotes: 'If voltage reading fluctuates when moving wires, ensure Sense clips are connected inside the Force clips, not outside.'
                    },
                    troubleshootIt: {
                      symptom: 'Kelvin reading drifts with time even though current is constant',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Is the resistor heating up under continuous current (Joule heating P = I²R)?', yesNext: 'Use a lower current (e.g. 100 mA) or a pulsed measurement cycle to prevent self-heating', noNext: 'Proceed to step 2' },
                        { stepNumber: 2, checkDescription: 'Are dissimilar metals at probe contact points creating thermoelectric Seebeck voltages?', yesNext: 'Use copper-to-copper connections and reverse current polarity to cancel thermal EMFs (offset compensation)', noNext: 'Check DMM calibration' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'Testing tiny resistances with regular meter probes gives the wrong answer because the test wires have their own resistance. Using four wires lets you measure the true resistance without measuring the wires.',
                      level2Engineering: 'In a 2-wire setup, R_measured = R_unknown + 2*R_lead + 2*R_contact. In a 4-wire setup, the voltmeter input impedance is > 10 GΩ, so sense current I_sense < 100 pA. The voltage drop across sense leads is V_drop = I_sense * R_lead < 100 pA * 1 Ω = 0.1 nV, which is completely negligible.',
                      level3Physics: 'Thermal EMFs (Seebeck effect) arise at metal junctions (e.g. copper lead to tin-lead solder, ~3 µV/°C). High-end 4-wire systems use Current-Reversal Offset Compensation (OCOMP): V_true = (V_forward - V_reverse) / 2, subtracting parasitic thermocouple voltages.',
                      level4Math: 'Measurement sensitivity: S = dV/dR = I_force. For I_force = 100 mA, sensitivity is 100 mV/Ω (or 100 µV/mΩ). A 6.5-digit DMM with 0.1 µV resolution can therefore resolve 1 µΩ.',
                      level5Research: 'Quantum Hall effect standards and cryogenic Josephson voltage arrays employ superconducting 4-terminal quantum Hall bars in high magnetic fields (B > 10 Tesla) at 1.4 Kelvin to define the international standard of electrical resistance (the von Klitzing constant R_K = h / e² ≈ 25812.807 Ω) with zero contact resistance.'
                    },
                    punjabiGuide: {
                      technicalTerm: '4-Wire Kelvin Sensing (ਚਾਰ-ਤਾਰ ਕੈਲਵਿਨ ਮਾਪ ਪ੍ਰਣਾਲੀ)',
                      simpleEnglish: 'A four-wire method for measuring tiny resistances accurately without meter lead error.',
                      punjabiText: 'ਸਾਧਾਰਨ ਮਲਟੀਮੀਟਰ ਦੀਆਂ ਤਾਰਾਂ ਦੀ ਆਪਣੀ ਵੀ ਥੋੜ੍ਹੀ ਰੇਜ਼ਿਸਟੈਂਸ (ਲਗਭਗ 0.3 ਓਹਮ) ਹੁੰਦੀ ਹੈ। ਜਦੋਂ ਅਸੀਂ ਬਹੁਤ ਛੋਟਾ ਰੇਜ਼ਿਸਟਰ (ਜਿਵੇਂ 0.05 ਓਹਮ) ਮਿਣਦੇ ਹਾਂ, ਤਾਂ ਮੀਟਰ ਗਲਤ ਰੀਡਿੰਗ ਦਿੰਦਾ ਹੈ। ਕੈਲਵਿਨ ਸਿਸਟਮ ਵਿੱਚ ਦੋ ਤਾਰਾਂ ਕਰੰਟ ਭੇਜਦੀਆਂ ਹਨ ਅਤੇ ਦੋ ਵੱਖਰੀਆਂ ਤਾਰਾਂ ਵੋਲਟੇਜ ਨਾਪਦੀਆਂ ਹਨ। ਇਸ ਨਾਲ ਤਾਰਾਂ ਦਾ ਆਪਣਾ ਅਸਰ ਖਤਮ ਹੋ ਜਾਂਦਾ ਹੈ ਅਤੇ ਬਿਲਕੁਲ ਸਹੀ ਰੀਡਿੰਗ ਆਉਂਦੀ ਹੈ।',
                      practicalExample: 'ਲਿਥੀਅਮ ਬੈਟਰੀਆਂ ਦੀ ਅੰਦਰੂਨੀ ਰੇਜ਼ਿਸਟੈਂਸ (Internal Resistance) ਨਾਪਣ ਵਾਲੇ ਮੀਟਰਾਂ ਵਿੱਚ ਇਹੀ ਚਾਰ-ਤਾਰ ਕਲਿੱਪ ਲੱਗੇ ਹੁੰਦੇ ਹਨ।',
                      technicalInterpretation: 'ਵੋਲਟਮੀਟਰ ਦੇ ਅੰਦਰ ਕੋਈ ਕਰੰਟ ਨਹੀਂ ਜਾਂਦਾ (High Input Impedance), ਇਸ ਲਈ ਨਾਪਣ ਵਾਲੀਆਂ ਤਾਰਾਂ ਵਿੱਚ ਕੋਈ ਵੋਲਟੇਜ ਡ੍ਰੌਪ ਨਹੀਂ ਹੁੰਦਾ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-inst-1',
                        question: 'Why does 4-wire Kelvin sensing eliminate measurement errors caused by test-lead wire resistance?',
                        options: [
                          'The test leads are made of superconducting wire.',
                          'The voltmeter has extremely high input impedance, so virtually zero current flows through the voltage-sensing leads, producing zero lead voltage drop.',
                          'It converts the DC signal into a high-frequency AC carrier.',
                          'It doubles the voltage across the unknown resistor.'
                        ],
                        correctIndex: 1,
                        explanation: 'Because the voltmeter draws virtually zero current (typically < 100 pA due to > 10 GΩ input impedance), the I*R voltage drop across the voltage sense leads is practically zero, measuring only the voltage across the component under test.',
                        difficulty: 'EASY'
                      }
                    ],
                    oneLineRevisionNote: '4-wire Kelvin sensing separates high current-forcing leads from zero-current voltage-sensing leads to eliminate test-lead error.'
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
  // 18 CONTROL SYSTEMS & ROBOTICS
  // ==========================================
  {
    id: 'folder-18-control-systems',
    folderNumber: 18,
    folderCode: '18',
    title: 'Control Systems & Robotics',
    description: 'Open-loop vs closed-loop feedback, Laplace s-domain transfer functions, PID controllers (tuning P, I, and D parameters), stability analysis (Bode plots, Nyquist criterion, gain & phase margins), motor control (H-bridges, Brushless DC Field-Oriented Control FOC), and sensor fusion.',
    level: 'LEVEL 4 — ADVANCED',
    levelNumber: 4,
    iconName: 'Compass',
    estimatedHours: 45,
    prerequisites: ['01 Electronics Foundations', '03 Circuit Analysis', '05 Operational Amplifiers', '09 Microcontrollers & Embedded Systems'],
    prerequisiteFolderIds: ['folder-01-foundations', 'folder-03-circuit-analysis', 'folder-05-operational-amplifiers', 'folder-09-microcontrollers'],
    relatedComponents: ['L298N / DRV8833 H-Bridge', 'BLDC Motor + Hall Sensors', 'Rotary Optical Encoders', 'MPU6050 Gyro/Accel', 'Op-Amp PID Networks'],
    relatedBooks: [
      {
        bookId: 'the-art-of-electronics',
        title: 'The Art of Electronics (3rd Ed.)',
        author: 'Paul Horowitz & Winfield Hill',
        relevanceNote: 'Chapter 4: Feedback and Operational Amplifiers (Stability, Phase Margin, Compensation)',
        isVerified: true
      },
      {
        bookId: 'practical-electronics-inventors',
        title: 'Practical Electronics for Inventors (4th Ed.)',
        author: 'Paul Scherz & Simon Monk',
        relevanceNote: 'Chapter 15: Motors and Actuators (DC, Servos, Steppers, Brushless)',
        isVerified: true
      }
    ],
    calculators: [
      { formulaId: 'propagation_delay', name: 'PID Loop Update Period & Latency Budget', equation: 'T_loop <= 1 / (10 * f_system_bandwidth)', description: 'Calculates maximum allowable digital control loop execution interval' }
    ],
    workbenchPresets: [
      { presetId: 'opamp-inverting-dc', name: 'Analog PID Controller Circuit', category: 'Operational Amplifiers', description: 'Simulate op-amp summing amplifier with proportional, integral, and derivative branches' }
    ],
    labs: [
      {
        id: 'lab-18-pid-motor-speed',
        folderId: 'folder-18-control-systems',
        title: 'Lab 18.1: Tuning a Closed-Loop PID DC Motor Speed Controller',
        objective: 'Implement a digital PID speed controller on a microcontroller driving a DC motor with an optical encoder, observe step response on an oscilloscope, and tune gains to eliminate steady-state error without overshoot.',
        equipment: ['Microcontroller board (Arduino/ESP32)', 'Dual-channel Oscilloscope or Serial Plotter', 'Bench Power Supply (12V 2A)'],
        components: ['DC Gearmotor with quadrature encoder', 'DRV8833 or MOSFET H-Bridge driver', 'Pushbutton for step setpoint input'],
        safetyWarnings: ['Keep fingers away from rotating motor gears and pulleys!'],
        procedureSteps: [
          '1. Connect optical encoder channels A and B to MCU hardware interrupt pins to measure RPM.',
          '2. Set Proportional gain (Kp) only: note motor reaches setpoint but exhibits steady-state offset droop under load.',
          '3. Add Integral gain (Ki): observe steady-state error drops to zero, but note overshoot if Ki is too large.',
          '4. Add Derivative gain (Kd): observe damping of overshoot and rapid settling time during step setpoint changes.'
        ],
        expectedObservations: 'Properly tuned PID achieves rapid response (< 200 ms) with zero steady-state error and critically damped settling.',
        status: 'AVAILABLE'
      }
    ],
    projects: [
      {
        id: 'proj-18-self-balancing-robot',
        folderId: 'folder-18-control-systems',
        title: 'Project 18: Two-Wheeled Inverted Pendulum Self-Balancing Robot',
        level: 'Advanced',
        description: 'Design and program an inverted pendulum balancing robot using an MPU6050 IMU, complementary / Kalman sensor fusion filter, dual PID loops (angle loop and position loop), and high-frequency PWM motor drivers.',
        specifications: ['Balance loop rate: 200 Hz (5 ms dt)', 'Sensor fusion: Kalman filter fusing accelerometer tilt and gyro pitch rate', 'Motor drive: 20 kHz ultrasonic PWM to prevent audible whining'],
        schematicConcept: 'MPU6050 I2C -> MCU (STM32/ESP32) -> Kalman filter -> PID controller -> DRV8833 dual H-bridge -> High-torque geared DC motors with encoders.',
        billOfMaterials: ['STM32 or ESP32 development board', 'MPU6050 6-axis IMU module', 'DRV8833 dual H-bridge module', '2x Geared motors with wheels', '2S Li-Po battery'],
        status: 'AVAILABLE',
        estimatedHours: 14
      }
    ],
    modules: [
      {
        id: 'mod-18-01-closed-loop-pid',
        folderId: 'folder-18-control-systems',
        moduleNumber: 1,
        title: 'Closed-Loop Feedback & PID Control Architecture',
        description: 'How to make a machine automatically correct itself: proportional action, integral accumulation, and derivative anticipation.',
        chapters: [
          {
            id: 'ch-18-01-01-pid-principles',
            moduleId: 'mod-18-01-closed-loop-pid',
            folderId: 'folder-18-control-systems',
            chapterNumber: 1,
            title: 'The PID Algorithm and Tuning',
            description: 'Understanding error, Kp, Ki, Kd, and stability margins.',
            topics: [
              {
                id: 'top-18-01-01-01-pid-three-terms',
                chapterId: 'ch-18-01-01-pid-principles',
                moduleId: 'mod-18-01-closed-loop-pid',
                folderId: 'folder-18-control-systems',
                topicNumber: 1,
                title: 'The Three Actions of PID: Present, Past, and Future',
                description: 'See how Proportional reacts to the present, Integral fixes the past, and Derivative anticipates the future.',
                lessons: [
                  {
                    id: 'lesson-18-pid-controller-explained',
                    topicId: 'top-18-01-01-01-pid-three-terms',
                    chapterId: 'ch-18-01-01-pid-principles',
                    moduleId: 'mod-18-01-closed-loop-pid',
                    folderId: 'folder-18-control-systems',
                    lessonNumber: 1,
                    title: 'How PID Control Works: Present, Past, and Future Error Correction',
                    shortDescription: 'Master the most famous control algorithm in engineering: how P, I, and D terms work together to keep drones flying, 3D printers hot, and robots balanced.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 30,
                    prerequisites: ['01 Electronics Foundations', '05 Operational Amplifiers'],
                    keyComponents: ['DC Motor with Encoder', 'Microcontroller', 'H-Bridge Driver'],
                    whatIsIt: 'A PID (Proportional-Integral-Derivative) controller is a closed-loop feedback mechanism that continuously calculates an error value e(t) as the difference between a desired setpoint and a measured process variable, applying corrections based on proportional, integral, and derivative terms.',
                    whyDoWeNeedIt: 'Without closed-loop feedback, a motor slows down when going uphill, a heater cools down when cold air blows, and a drone flips upside down. PID continuously adjusts the throttle so the output stays rock-steady regardless of disturbances.',
                    physicalIntuition: 'Think of driving a car: Proportional steers based on how far you are from the lane center. Integral nudges the wheel when a constant crosswind keeps pushing you to the side. Derivative eases off the wheel as you re-center so you don’t violently overshoot into the ditch.',
                    realWorldAnalogy: 'Balancing a broomstick upright on the palm of your hand: your eyes measure the tilt (error), your brain calculates how fast it is falling (derivative), and your hand darts to catch it.',
                    realWorldApplication: 'Drone flight controllers (quadcopters), 3D printer hotend temperature regulation, cruise control in cars, industrial robotic arm servo joints.',
                    visualDiagram: {
                      type: 'block',
                      title: 'The Closed-Loop PID Control System',
                      description: 'Error e(t) is processed through three parallel mathematical branches whose outputs sum to drive the physical actuator.',
                      asciiArt: `                     +----[ Proportional (Kp * e) ]----+
                     |    (Reacts to Present Error)    |
                     |                                 |
  Setpoint (r)       |                                 v
      (+) --->(+)----+---->---[ Integral (Ki * ∫e dt) ]----+----> [ (+) Sum ] ---> [ Motor / Plant ] ---> Output (y)
               ^ -   |    (Fixes Cumulative Past Error)|              |                                      |
               |     |                                 ^              |                                      |
               |     +----[ Derivative (Kd * de/dt) ]--+              +--- (Control Signal u)                |
               |          (Anticipates Future Changes)                                                       |
               |                                                                                             |
               +---------------------[ Sensor Feedback (Encoder / IMU) ]<------------------------------------+`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f18-v-pid-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'The PID loop: present, past and future in one controller',
                        caption: 'The closed loop drawn as the lesson defines it: setpoint r (150 RPM in Measure It) minus encoder feedback y gives the error e(t) = r − y, and the controller output is the sum of three views of that error — P, Kp·e, reacts to the PRESENT error; I, Ki·∫e dt, accumulates the PAST and ramps until the offset is zero; D, Kd·de/dt, anticipates the FUTURE and brakes the approach. In the s-domain C(s) = Kp + Ki/s + Kd·s. The Build It loop runs it digitally (integral += e·dt, derivative = (e − e_last)/dt) with the integral clamped — the lesson’s anti-windup safety note.',
                        primary: true,
                        diagramId: 'syl-f18-d-pid-loop'
                      },
                      {
                        id: 'syl-f18-v-pid-step',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'One step, three controllers',
                        caption: 'The Lab’s tuning story as three step responses to the same 0 → 150 RPM step. Kp alone (Lab step 2) rises fast but droops — a permanent steady-state offset. Adding Ki drives that offset to exactly zero (Measure It: 0 RPM error even under thumb load) but the accumulated push overshoots. Adding Kd brakes the approach for the critically damped settle the lesson targets: rise time < 150 ms, overshoot < 5%, settling time < 250 ms. The failure signatures are the lesson’s own: violent vibration means Kd is amplifying sensor noise; slow hunting means Ki is too large.',
                        diagramId: 'syl-f18-p-pid-step'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: 'Microcontroller', value: 'Arduino Uno or ESP32' },
                        { name: 'Motor Driver', value: 'L298N (12 V build) — or DRV8833 only if the motor supply is ≤ 10.8 V' },
                        { name: 'Geared DC Motor with Encoder', value: '12V 300 RPM' }
                      ],
                      schematicAscii: `  MCU PWM ---> Driver IN1/IN2 ---> Motor (+)/(-)
  Encoder A/B ---> MCU Interrupt Pins (D2, D3)`,
                      wiringSteps: [
                        'Connect Motor Driver inputs to MCU PWM pins.',
                        'Connect motor encoder outputs A and B to MCU interrupt pins D2 and D3.',
                        'Write a simple loop: error = target_rpm - measured_rpm; integral += error * dt; derivative = (error - last_error) / dt.',
                        'Output PWM: u = Kp*error + Ki*integral + Kd*derivative.',
                        'Apply a braking load with your thumb: hear the motor grunt and increase power automatically to hold constant speed!'
                      ],
                      powerSupply: '12V 2A DC Supply',
                      safetyNotes: ['Implement anti-windup clamping on the integral term to prevent the controller from saturation lock-up!', 'DRV8833 voltage limit (TI datasheet SLVSAR1): its motor supply VM is rated 2.7 V to 10.8 V (11.8 V absolute maximum) — never run it from this build\'s 12 V supply; use the L298N for 12 V, or drop the motor supply to ≤ 10.8 V for the DRV8833.']
                    },
                    measureIt: {
                      tool: 'Oscilloscope / Serial Plotter',
                      mode: 'Step Response Capture',
                      testPoints: [
                        { point: 'Step Setpoint Change (0 to 150 RPM)', probeConnection: 'DAC or PWM output of measured speed', expectedValue: 'Rise time < 150 ms, Overshoot < 5%, Settling time < 250 ms' },
                        { point: 'Steady-State Error under thumb load', probeConnection: 'Measured RPM vs Target RPM', expectedValue: 'Exactly 0 RPM error (Integral term eliminates droop)' }
                      ],
                      abnormalReadingNotes: 'Violent high-frequency vibration indicates Kd is amplifying sensor noise; slow sluggish oscillation indicates Ki is too large or Kp is too small.'
                    },
                    troubleshootIt: {
                      symptom: 'The motor oscillates uncontrollably back and forth around the setpoint (Hunting / Instability)',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Is the loop update frequency (sampling rate 1/dt) too slow, adding pure transport delay (dead time)?', yesNext: 'Increase PID loop execution rate (e.g. from 20 Hz to 200 Hz)', noNext: 'Proceed to step 2' },
                        { stepNumber: 2, checkDescription: 'Is Kp or Ki set too high, driving phase margin below 45 degrees?', yesNext: 'Reduce Kp by 50% and reduce Ki by 50%', noNext: 'Add low-pass filtering on the derivative term to suppress noise' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'PID is the brain that keeps machines on target. P pushes harder when you are far away, I remembers past mistakes and fixes stubborn errors, and D acts like a shock absorber so you don’t crash into the target.',
                      level2Engineering: 'Transfer function of parallel PID in s-domain: C(s) = Kp + Ki/s + Kd*s = (Kd*s² + Kp*s + Ki) / s. The zero locations allow loop shapers to place lead compensation, increasing phase margin at the gain crossover frequency to guarantee stability.',
                      level3Physics: 'Mechanical systems have inertia (mass m) and damping (friction b), governed by Newton’s second law F = m*d²x/dt² + b*dx/dt + k*x. In Laplace space, this is a second-order pole pair. The PID controller introduces two zeros and one integrator pole to reshape the open-loop root locus.',
                      level4Math: 'Bilinear Tustin approximation for digital implementation: s ≈ (2/T) * (1 - z⁻¹) / (1 + z⁻¹). Integral term: I[k] = I[k-1] + (Ki * T / 2) * (e[k] + e[k-1]). Derivative term with 1st-order filter: D[k] = (Kd / (T + N*Kd)) * (e[k] - e[k-1]) + (N*T / (T + N*Kd)) * D[k-1]. Worked tuning example (original numbers for this lesson\'s own plant — verify them on your bench against Measure It): plant = the Build It 12 V geared motor, idealised as speed ≈ (PWM/255) × 300 RPM, loop at 200 Hz (T = 5 ms), setpoint stepped 0 → 150 RPM. Try Kp = 1.2 PWM counts per RPM, Ki = 6.0 PWM counts per (RPM·s), Kd = 0.012 PWM counts per (RPM/s). (1) At the step instant e = 150 RPM, so the P term alone asks for u_P = Kp·e = 1.2 × 150 = 180 of 255 counts. (2) P alone cannot hold the target: at equilibrium u = Kp·e_ss and speed = (u/255) × 300, giving speed ≈ 88 RPM and a permanent droop e_ss ≈ 62 RPM — exactly the offset the integral term exists to remove. (3) Holding 150 RPM needs u ≈ (150/300) × 255 ≈ 128 counts; at zero error the P and D terms contribute nothing, so the integral must supply all 128 counts: ∫e dt = 128/Ki ≈ 21.3 RPM·s accumulated during the rise — which is why the integral is clamped (anti-windup, Build It): an unclamped accumulator wound up during a long rise overshoots by the same arithmetic. (4) Braking check: while the speed climbs at 1,000 RPM/s toward the setpoint, de/dt = −1,000 RPM/s, so u_D = Kd·(de/dt) = 0.012 × (−1,000) = −12 counts — a gentle brake, not a slam; vibration means Kd is amplifying encoder noise, slow hunting means Ki is too large (Troubleshoot It). Treat Measure It\'s figures (rise < 150 ms, overshoot < 5%, settling < 250 ms) as targets to test these starting gains against, not as results these gains guarantee.',
                      level5Research: 'Modern aerospace rockets (SpaceX Falcon 9) and autonomous vehicles augment classical PID with Model Predictive Control (MPC) and Linear Quadratic Regulators (LQR), solving real-time quadratic optimization matrices every 10 milliseconds to satisfy strict actuator force and trajectory constraints.'
                    },
                    punjabiGuide: {
                      technicalTerm: 'PID Controller (ਪੀ.ਆਈ.ਡੀ ਕੰਟਰੋਲਰ)',
                      simpleEnglish: 'An automatic self-correcting feedback algorithm used in robots and machines.',
                      punjabiText: 'ਪੀ.ਆਈ.ਡੀ (PID) ਇੰਜੀਨੀਅਰਿੰਗ ਦਾ ਸਭ ਤੋਂ ਮਸ਼ਹੂਰ ਐਲਗੋਰਿਦਮ ਹੈ। ਇਹ ਮਸ਼ੀਨ ਨੂੰ ਆਪਣੇ ਆਪ ਗਲਤੀ ਸੁਧਾਰਨ ਦੀ ਤਾਕਤ ਦਿੰਦਾ ਹੈ। "P" ਮੌਜੂਦਾ ਗਲਤੀ ਨੂੰ ਠੀਕ ਕਰਦਾ ਹੈ, "I" ਪੁਰਾਣੀ ਰਹਿ ਗਈ ਕਸਰ ਨੂੰ ਪੂਰਾ ਕਰਦਾ ਹੈ, ਅਤੇ "D" ਭਵਿੱਖ ਵਿੱਚ ਹੋਣ ਵਾਲੇ ਝਟਕੇ ਨੂੰ ਰੋਕਦਾ ਹੈ ਤਾਂ ਜੋ ਮਸ਼ੀਨ ਆਪਣੀ ਮੰਜਿਲ ਤੇ ਆਰਾਮ ਨਾਲ ਰੁਕ ਸਕੇ।',
                      practicalExample: 'ਡਰੋਨ ਹਵਾ ਦੇ ਤੇਜ਼ ਝੱਖੜ ਵਿੱਚ ਵੀ ਇੱਕੋ ਜਗ੍ਹਾ ਖੜ੍ਹਾ ਰਹਿੰਦਾ ਹੈ ਕਿਉਂਕਿ ਉਸਦਾ PID ਕੰਟਰੋਲਰ ਹਰ ਸਕਿੰਟ ਵਿੱਚ ਸੈਂਕੜੇ ਵਾਰ ਮੋਟਰਾਂ ਦੀ ਸਪੀਡ ਠੀਕ ਕਰਦਾ ਹੈ।',
                      technicalInterpretation: 'ਬਿਨਾਂ ਫੀਡਬੈਕ (Open Loop) ਮੋਟਰ ਭਾਰ ਪੈਣ ਤੇ ਰੁਕ ਜਾਵੇਗੀ, ਪਰ PID ਕੰਟਰੋਲਰ ਭਾਰ ਪੈਂਦੇ ਹੀ ਕਰੰਟ ਵਧਾ ਕੇ ਸਪੀਡ ਬਰਾਬਰ ਰੱਖੇਗਾ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-pid-1',
                        question: 'Which term of a PID controller is specifically responsible for eliminating steady-state offset error (droop)?',
                        options: [
                          'Proportional (P)',
                          'Integral (I)',
                          'Derivative (D)',
                          'Feed-forward (FF)'
                        ],
                        correctIndex: 1,
                        explanation: 'The Integral term accumulates error over time (∫e dt). Even if the error is tiny, the integral accumulator continually ramps up its control output until the steady-state error becomes exactly zero.',
                        difficulty: 'MEDIUM'
                      }
                    ],
                    oneLineRevisionNote: 'PID control combines present error (Kp), past accumulated error (Ki), and future error rate (Kd) for robust closed-loop stability.'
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
  // 19 FPGA & DIGITAL SYSTEM DESIGN
  // ==========================================
  {
    id: 'folder-19-fpga-digital-design',
    folderNumber: 19,
    folderCode: '19',
    title: 'FPGA & Digital System Design',
    description: 'Hardware Description Languages (Verilog, SystemVerilog, VHDL), Look-Up Tables (LUTs), flip-flops, Block RAM (BRAM), DSP slices, clock domain crossing (CDC), metastability, two-flop synchronizers, and high-speed pipeline architectures.',
    level: 'LEVEL 5 — PROFESSIONAL',
    levelNumber: 5,
    iconName: 'Cpu',
    estimatedHours: 50,
    prerequisites: ['01 Electronics Foundations', '07 Digital Electronics', '08 Computer Hardware & Digital Systems'],
    prerequisiteFolderIds: ['folder-01-foundations', 'folder-07-digital-electronics', 'folder-08-computer-hardware'],
    relatedComponents: ['Xilinx Artix-7 / Spartan-7', 'Gowin GW1N FPGA', 'Lattice iCE40UP5K', '25MHz Low-Jitter Oscillator'],
    relatedBooks: [
      {
        bookId: 'the-art-of-electronics',
        title: 'The Art of Electronics (3rd Ed.)',
        author: 'Paul Horowitz & Winfield Hill',
        relevanceNote: 'Chapter 10 & 11: Programmable Logic Devices (FPGAs, CPLDs, Timing Margins, Metastability)',
        isVerified: true
      }
    ],
    calculators: [
      { formulaId: 'propagation_delay', name: 'FPGA Setup & Hold Slack Calculation', equation: 'Slack_setup = T_clk - (T_cq + T_comb + T_setup)', description: 'Evaluates positive or negative timing slack for Static Timing Analysis' }
    ],
    workbenchPresets: [
      { presetId: 'rc-transient-curve', name: 'Metastability Resolution Dynamics', category: 'Transient Analysis', description: 'Simulate flip-flop bistable latch balance at the metastable knife-edge' }
    ],
    labs: [
      {
        id: 'lab-19-cdc-metastability',
        folderId: 'folder-19-fpga-digital-design',
        title: 'Lab 19.1: Observing Flip-Flop Metastability and Implementing a 2-Stage Synchronizer in Verilog',
        objective: 'Inject asynchronous pushbutton pulses into a fast 50 MHz clock domain on an FPGA, demonstrate timing violations, and verify clean synchronization via a 2-stage D-flip-flop chain.',
        equipment: ['FPGA Development Board (e.g. Lattice iCE40 or Xilinx Basys 3)', 'Logic Analyzer or Oscilloscope', 'PC with open-source toolchain (Yosys/nextpnr)'],
        components: ['Onboard 50MHz oscillator', 'Pushbuttons', 'Onboard LEDs'],
        safetyWarnings: ['Ensure FPGA I/O voltage bank standards (3.3V LVCMOS vs 1.8V) match external signal levels to prevent gate oxide punch-through.'],
        procedureSteps: [
          '1. Write a Verilog module capturing an asynchronous button directly into an internal state machine.',
          '2. Observe occasional glitching and corrupted counter states caused by setup/hold timing violations.',
          '3. Add a two-stage flip-flop synchronizer: reg [1:0] sync_btn; always @(posedge clk) sync_btn <= {sync_btn[0], async_btn};',
          '4. Synthesize with Yosys and Place-and-Route with nextpnr.',
          '5. Verify zero metastability glitches during continuous testing.'
        ],
        expectedObservations: 'The 2-stage synchronizer gives the first flip-flop an entire clock cycle to resolve any metastable hesitation before the second flip-flop samples it.',
        status: 'AVAILABLE'
      }
    ],
    projects: [
      {
        id: 'proj-19-hdmi-video-generator',
        folderId: 'folder-19-fpga-digital-design',
        title: 'Project 19: Hardware DVI / HDMI 720p Video Framebuffer Generator on an FPGA',
        level: 'Professional',
        description: 'Design a hardware video timing generator and serializer in Verilog outputting 1280×720 @ 60Hz DVI/HDMI video directly through FPGA LVDS differential I/O pins using TMDS encoding without any external video chip.',
        specifications: ['Pixel clock: 74.25 MHz', 'Serializer: 10:1 DDR serializer running at 371.25 MHz (742.5 Mbps per lane)', 'TMDS 8b/10b encoding on Red, Green, Blue, and Clock channels'],
        schematicConcept: 'Pixel counter -> Framebuffer Dual-Port BRAM -> TMDS 8b/10b encoder -> OSERDES differential serial output buffers -> HDMI connector.',
        billOfMaterials: ['Xilinx Artix-7 or Gowin Tang Nano 9K board', 'HDMI cable & monitor', 'Open-source Yosys / Vivado toolchain'],
        status: 'AVAILABLE',
        estimatedHours: 16
      }
    ],
    modules: [
      {
        id: 'mod-19-01-fpga-architecture',
        folderId: 'folder-19-fpga-digital-design',
        moduleNumber: 1,
        title: 'FPGA Architecture: Look-Up Tables & Clock Crossing',
        description: 'Why FPGAs are not fast microcontrollers: true hardware parallelism, LUT logic synthesis, and Clock Domain Crossing (CDC).',
        chapters: [
          {
            id: 'ch-19-01-01-cdc-metastability',
            moduleId: 'mod-19-01-fpga-architecture',
            folderId: 'folder-19-fpga-digital-design',
            chapterNumber: 1,
            title: 'Metastability and Clock Domain Crossing',
            description: 'What happens when setup and hold times are violated, and how to safely pass signals between asynchronous clocks.',
            topics: [
              {
                id: 'top-19-01-01-01-metastable-latch',
                chapterId: 'ch-19-01-01-cdc-metastability',
                moduleId: 'mod-19-01-fpga-architecture',
                folderId: 'folder-19-fpga-digital-design',
                topicNumber: 1,
                title: 'The Physics of Metastability in Digital Flip-Flops',
                description: 'Understand the bistable potential barrier and why digital signals can hover midway between 0 and 1.',
                lessons: [
                  {
                    id: 'lesson-19-cdc-metastability',
                    topicId: 'top-19-01-01-01-metastable-latch',
                    chapterId: 'ch-19-01-01-cdc-metastability',
                    moduleId: 'mod-19-01-fpga-architecture',
                    folderId: 'folder-19-fpga-digital-design',
                    lessonNumber: 1,
                    title: 'The Danger of Metastability: Why Asynchronous Signals Crash FPGAs',
                    shortDescription: 'What happens when an input changes right at the clock edge: why a flip-flop output gets stuck midway between 0 and 1, and how two-flop synchronizers save your design.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 30,
                    prerequisites: ['07 Digital Electronics', '08 Computer Hardware & Digital Systems'],
                    keyComponents: ['FPGA Development Board', 'Oscilloscope', 'Pushbutton'],
                    whatIsIt: 'Metastability is the ability of a digital electronics system to persist for an unbounded time in unstable equilibrium. When a signal changes during a flip-flop’s setup or hold aperture, the output can hover at an undefined intermediate voltage (e.g. 1.65V) or oscillate wildly before settling.',
                    whyDoWeNeedIt: 'In an FPGA, different parts of the chip can run on different clock frequencies (e.g. 50 MHz system clock vs 100 MHz memory clock). Crossing signals between clocks without proper synchronizers causes catastrophic random crashes that are almost impossible to reproduce.',
                    physicalIntuition: 'Think of balancing a coin on its thin edge or a ball perched at the apex of a steep hill: the slightest air current will eventually knock it down, but for an unpredictable length of time, it teeters in limbo.',
                    realWorldAnalogy: 'A judge trying to decide a verdict: if evidence arrives at the very second the gavel strikes, the judge freezes in hesitation before making a ruling.',
                    realWorldApplication: 'Button debouncing in FPGAs, PCIe clock domain crossing, asynchronous FIFOs, Ethernet MAC to PHY interfaces.',
                    visualDiagram: {
                      type: 'waveform',
                      title: 'Metastable Hesitation and the 2-Stage Flip-Flop Synchronizer',
                      description: 'Violating setup time (t_su) causes FF1 to hover in hesitation. FF2 samples the cleanly resolved state one clock cycle later.',
                      asciiArt: `  Clock Edge (CLK) ----------|-----------------------|-----------------------
                             |                       |
  Async Data In (D) ----/----| (Changes inside t_su!)|
                             |                       |
  Output FF1 (Q1) -----------~~~~~~~~~\\_____________|-----------------------
                             (Metastable limbo!)     | (Clean settled state)
                                                     |
  Output FF2 (Q2) -----------------------------------|_______________________
                                                       (Solid, glitch-free Logic 0!)`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f19-v-cdc-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'Two flip-flops between chaos and the state machine',
                        caption: 'The FPGA synchronizer drawn for THIS lesson’s framing (not the 74HC74 bench of Folder 08): an asynchronous input — a button, or a signal from another domain such as the 100 MHz memory clock crossing into the 50 MHz system clock — enters FF1 on the receiving clock and may leave it metastable, balanced at the bistable saddle point with Q1 hovering at Vdd/2 ≈ 1.65 V. FF2 samples one whole clock period later, after FF1 has resolved, so the state machine only sees the clean Q2. The Verilog is the lesson’s own: sync_1 <= async_input; sync_2 <= sync_1; safe = sync_2.',
                        primary: true,
                        diagramId: 'syl-f19-d-cdc-synchronizer'
                      },
                      {
                        id: 'syl-f19-v-cdc-timing',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'The clock edge that catches the change mid-flight',
                        caption: 'The timing view of the same failure: the async input changes INSIDE the setup/hold aperture at a 50 MHz clock edge, so Q1 hesitates in metastable limbo — the ghostly plateaus at Vdd/2 that Measure It captures on a persistence display — then resolves before the next edge, and Q2 comes out 100% clean and clock-aligned. Why one extra flop is enough is exponential: MTBF = e^(tr/τ) / (T0 · f_clk · f_data) with tr = T_clk − t_setup, so a whole extra period of resolution time stretches the MTBF from seconds to thousands of years. The warning stands: never sync a multi-bit bus bit-by-bit (0x0F corrupts to 0x1E) — use an asynchronous FIFO.',
                        diagramId: 'syl-f19-p-cdc-timing'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: 'FPGA Development Board', value: 'Lattice iCE40 or Artix-7' },
                        { name: 'Verilog Synthesis Tool', value: 'Yosys Open Toolchain' }
                      ],
                      schematicAscii: `  Async_In ---> [ D-FF 1 ] ---> (Q1, potentially metastable)
                    |
                  Clock
                    v
                [ D-FF 2 ] ---> Sync_Out (Clean, resolved)`,
                      wiringSteps: [
                        'Instantiate a 2-stage synchronizer in Verilog:',
                        'reg sync_1, sync_2;',
                        'always @(posedge clk) begin',
                        '  sync_1 <= async_input;',
                        '  sync_2 <= sync_1;',
                        'end',
                        'assign safe_signal = sync_2;',
                        'Assign safe_signal to your main state machine logic.'
                      ],
                      powerSupply: '3.3V / 1.2V Core FPGA Supply',
                      safetyNotes: ['Never cross multiple multi-bit data buses using simple two-flop synchronizers; use an Asynchronous Gray-Code FIFO instead to prevent skew!']
                    },
                    measureIt: {
                      tool: 'High-Bandwidth Oscilloscope with Persistence Mode',
                      mode: 'Infinite Persistence Triggered on Clock',
                      testPoints: [
                        { point: 'Q1 output during intentional setup violation', probeConnection: 'Ch1 on Clock, Ch2 on Q1', expectedValue: 'Ghostly horizontal plateau traces hovering at Vdd/2 (Metastable states captured on persistence display!)' },
                        { point: 'Q2 output after synchronizer', probeConnection: 'Ch2 on Q2', expectedValue: '100% clean, sharp transitions aligned exactly with posedge clock' }
                      ],
                      abnormalReadingNotes: 'If downstream logic still glitches, calculate Mean Time Between Failures (MTBF) and add a third synchronizer flip-flop.'
                    },
                    troubleshootIt: {
                      symptom: 'FPGA multi-bit counter values jump randomly (e.g. 0x0F jumps to 0x1E or 0x00 instead of 0x10) when read by a second clock domain',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Did you synchronize individual data bits independently through separate two-flop synchronizers?', yesNext: 'Stop! Bit skew guarantees bits will arrive in different clock cycles. Replace with an Asynchronous FIFO or handshake register', noNext: 'Proceed to step 2' },
                        { stepNumber: 2, checkDescription: 'Check static timing analysis reports. Are there unconstrained false paths across clock domains?', yesNext: 'Add set_clock_groups -asynchronous or set_false_path constraints in XDC/SDC timing files', noNext: 'Verify clock jitter' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'If an input button changes at the exact nanosecond the clock ticks, the chip freezes in confusion for a fraction of a second. Passing the signal through two flip-flops gives it time to recover before making a mistake.',
                      level2Engineering: 'Mean Time Between Failures (MTBF) is governed by: MTBF = e^(tr / τ) / (T0 * f_clk * f_data), where tr is the slack resolution time available (tr = T_clk - t_setup), τ is the circuit settling time constant (gain-bandwidth of the latch cross-coupled inverters), and T0 is an empirical technology factor. Adding a second flip-flop adds an entire T_clk to tr, increasing MTBF from seconds to thousands of years! Worked example (illustrative device constants only — real τ and T0 come from your FPGA vendor\'s characterisation of the exact part): take τ = 200 ps and T0 = 1×10⁻¹⁰ s, with this lesson\'s clocks f_clk = 50 MHz and an asynchronous input changing at f_data = 1 MHz, so T0·f_clk·f_data = 5,000 /s. If downstream logic samples the first flop after only tr = 2 ns of resolution time, MTBF = e^(tr/τ)/(T0·f_clk·f_data) = e^10/5,000 ≈ 4.4 s — failures every few seconds. Give the signal the second flop, so tr grows by a whole clock period to ≈20 ns: MTBF = e^100/5,000 ≈ 5×10³⁹ s (≈10³² years). Nothing about the part changed — only tr, inside an exponential; that is the whole reason the two-flop synchronizer works.',
                      level3Physics: 'A flip-flop memory element consists of two cross-coupled CMOS inverters forming a bistable potential well. The energy landscape has two deep minima (Logic 0 and Logic 1) separated by a saddle-point potential barrier. An input arriving during setup time injects charge that balances the circuit right at the saddle point, where net restoring force dV/dt = 0.',
                      level4Math: 'Small-signal differential equation near equilibrium: d(ΔV)/dt = (A - 1) * ΔV / τ_gate = ΔV / τ_effective. Resolution time t_res = τ * ln(Vdd / |ΔV_init|). Because the initial voltage offset ΔV_init can be arbitrarily close to zero, the resolution time is mathematically unbounded, leading to the probabilistic MTBF formula.',
                      level5Research: 'In ultra-low-power near-threshold computing (operating at Vdd ≈ 400 mV), inverter gain drops dramatically, causing settling time constant τ to increase by over 10x, making conventional synchronizers inadequate and necessitating self-timed asynchronous QDI (Quasi-Delay-Insensitive) micropipeline architectures.'
                    },
                    punjabiGuide: {
                      technicalTerm: 'Metastability & Clock Domain Crossing (ਮੈਟਾਸਟੇਬਿਲਿਟੀ ਅਤੇ ਕਲੌਕ ਕਰਾਸਿੰਗ)',
                      simpleEnglish: 'Why asynchronous digital inputs cause flip-flops to hang and how synchronizers prevent crashes.',
                      punjabiText: 'ਜਦੋਂ ਕੋਈ ਬਾਹਰੀ ਬਟਨ ਜਾਂ ਸਿਗਨਲ ਉਸੇ ਨੈਨੋਸੈਕਿੰਡ ਤੇ ਬਦਲਦਾ ਹੈ ਜਿਸ ਵੇਲੇ ਚਿੱਪ ਦਾ ਕਲੌਕ (Clock) ਟਿੱਕ ਕਰਦਾ ਹੈ, ਤਾਂ ਅੰਦਰਲਾ ਫਲਿਪ-ਫਲਾਪ ਉਲਝਣ ਵਿੱਚ ਪੈ ਜਾਂਦਾ ਹੈ। ਉਹ ਨਾ 0 ਬਣਦਾ ਹੈ ਨਾ 1, ਬਲਕਿ ਵਿਚਕਾਰ (1.65V) ਤੇ ਲਟਕ ਜਾਂਦਾ ਹੈ ਜਿਸਨੂੰ ਮੈਟਾਸਟੇਬਿਲਿਟੀ (Metastability) ਕਹਿੰਦੇ ਹਨ। ਇਸ ਨਾਲ ਪੂਰਾ ਕੰਪਿਊਟਰ ਕਰੈਸ਼ ਹੋ ਸਕਦਾ ਹੈ। ਦੋ ਫਲਿਪ-ਫਲਾਪਾਂ ਦੀ ਲੜੀ (Two-Flop Synchronizer) ਉਸਨੂੰ ਸੰਭਲਣ ਦਾ ਪੂਰਾ ਸਮਾਂ ਦਿੰਦੀ ਹੈ।',
                      practicalExample: 'ਜਿਵੇਂ ਸਿੱਕਾ ਬਿਲਕੁਲ ਆਪਣੇ ਕਿਨਾਰੇ ਤੇ ਖੜ੍ਹਾ ਹੋ ਜਾਵੇ: ਕੁਝ ਸਮੇਂ ਬਾਅਦ ਉਹ ਇੱਕ ਪਾਸੇ ਜ਼ਰੂਰ ਡਿੱਗੇਗਾ, ਪਰ ਉਹ ਪਲ ਭਰ ਦੀ ਝਿਜਕ ਡਿਜੀਟਲ ਸਰਕਟ ਨੂੰ ਤਬਾਹ ਕਰ ਸਕਦੀ ਹੈ।',
                      technicalInterpretation: 'ਦੋ ਪੜਾਵੀ ਸਿੰਕ੍ਰੋਨਾਈਜ਼ਰ (Two-Stage Synchronizer) ਮੈਟਾਸਟੇਬਲ ਸਟੇਟ ਦੇ ਖ਼ਤਰੇ (MTBF) ਨੂੰ ਸੈਕਿੰਡਾਂ ਤੋਂ ਵਧਾ ਕੇ ਹਜ਼ਾਰਾਂ ਸਾਲਾਂ ਤੱਕ ਸੁਰੱਖਿਅਤ ਕਰ ਦਿੰਦਾ ਹੈ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-fpga-1',
                        question: 'What is the primary engineering purpose of placing a two-stage flip-flop synchronizer on an asynchronous input signal entering an FPGA clock domain?',
                        options: [
                          'To double the input signal frequency.',
                          'To allow any metastable hesitation in the first flip-flop an entire clock period to resolve before being sampled by the second flip-flop.',
                          'To convert the digital signal into an analog voltage.',
                          'To invert the signal polarity for active-low inputs.'
                        ],
                        correctIndex: 1,
                        explanation: 'The two-stage synchronizer gives the first flip-flop an entire clock cycle (tr = T_clk - t_setup) to resolve any metastable condition into a legal logic level before the second flip-flop captures and distributes it to the internal logic.',
                        difficulty: 'MEDIUM'
                      }
                    ],
                    oneLineRevisionNote: 'A 2-stage flip-flop synchronizer gives metastable states an entire clock cycle to resolve, exponentially increasing MTBF.'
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
  // 20 MIXED-SIGNAL & DATA CONVERTERS (ADC/DAC)
  // ==========================================
  {
    id: 'folder-20-mixed-signal-adcdac',
    folderNumber: 20,
    folderCode: '20',
    title: 'Mixed-Signal & Data Converters (ADC/DAC)',
    description: 'Nyquist-Shannon sampling theorem, anti-aliasing filters, Flash ADCs, Successive Approximation Register (SAR) ADCs, Sigma-Delta (Σ-Δ) oversampling ADCs, R-2R ladder DACs, quantization noise, SNR, ENOB, THD, and partitioning analog and digital grounds.',
    level: 'LEVEL 4 — ADVANCED',
    levelNumber: 4,
    iconName: 'Activity',
    estimatedHours: 45,
    prerequisites: ['01 Electronics Foundations', '02 Basic Components', '05 Operational Amplifiers', '07 Digital Electronics'],
    prerequisiteFolderIds: ['folder-01-foundations', 'folder-02-basic-components', 'folder-05-operational-amplifiers', 'folder-07-digital-electronics'],
    relatedComponents: ['ADS1115 16-Bit I2C ADC', 'MCP4725 12-Bit DAC', 'Precision Voltage Reference (REF5025)', 'R-2R Resistor Network'],
    relatedBooks: [
      {
        bookId: 'the-art-of-electronics',
        title: 'The Art of Electronics (3rd Ed.)',
        author: 'Paul Horowitz & Winfield Hill',
        relevanceNote: 'Chapter 13: Digital Meets Analog (ADCs, DACs, Quantization, Sampling, Mixed-Signal Grounding)',
        isVerified: true
      },
      {
        bookId: 'practical-electronics-inventors',
        title: 'Practical Electronics for Inventors (4th Ed.)',
        author: 'Paul Scherz & Simon Monk',
        relevanceNote: 'Chapter 12: Digital Electronics (A/D and D/A Converters, R-2R Ladders)',
        isVerified: true
      }
    ],
    calculators: [
      { formulaId: 'adc_snr_enob', name: 'Theoretical ADC SNR & ENOB', equation: 'SNR_dB = 6.02 * N + 1.76; ENOB = (SINAD - 1.76) / 6.02', description: 'Calculates ideal quantization noise floor and effective number of bits' }
    ],
    workbenchPresets: [
      { presetId: 'thevenin-norton-equiv', name: 'R-2R Resistor Ladder DAC Network', category: 'DC Analysis', description: 'Simulate bit-weighted DAC output voltage using Thevenin equivalents' }
    ],
    labs: [
      {
        id: 'lab-20-r2r-dac',
        folderId: 'folder-20-mixed-signal-adcdac',
        title: 'Lab 20.1: Building a Discrete 4-Bit R-2R Resistor Ladder DAC and Measuring DNL/INL',
        objective: 'Construct a 4-bit digital-to-analog converter using an R-2R ladder network of 10 kΩ and 20 kΩ 1% resistors, cycle through all 16 binary steps with an MCU, and verify monotonicity.',
        equipment: ['DMM (6.5 digit or 4.5 digit)', 'Oscilloscope', 'Breadboard', 'Microcontroller for binary counter'],
        components: ['8x 10 kΩ 1% metal film resistors', '6x 20 kΩ 1% metal film resistors (or pairs of 10k in series)', 'Op-amp voltage follower (TL072 or MCP6002)'],
        safetyWarnings: ['Ensure op-amp output is not shorted to power supplies during testing.'],
        procedureSteps: [
          '1. Assemble the R-2R ladder network on the breadboard.',
          '2. Buffer the analog output node with a rail-to-rail op-amp voltage follower.',
          '3. Apply binary code 0000 through 1111 from microcontroller GPIO pins.',
          '4. Measure analog voltage at each step: step height should be exactly Vref / 16 (e.g. 5V / 16 = 0.3125 V per step).',
          '5. Plot transfer function and verify zero missing codes or non-monotonic steps.'
        ],
        expectedObservations: 'The R-2R ladder produces a perfectly linear staircase ramp from 0.0V to 4.6875V in 16 equal increments of 312.5 mV.',
        status: 'AVAILABLE'
      }
    ],
    projects: [
      {
        id: 'proj-20-audio-waveform-synthesizer',
        folderId: 'folder-20-mixed-signal-adcdac',
        title: 'Project 20: 16-Bit High-Fidelity Audio Direct Digital Synthesis (DDS) Generator',
        level: 'Advanced',
        description: 'Design a precision laboratory audio signal generator utilizing a 16-bit SPI DAC (e.g. DAC8551), active 4th-order Sallen-Key low-pass reconstruction filter, and microcontroller phase-accumulator generating sine, triangle, and ramp waveforms with THD < 0.01%.',
        specifications: ['Output frequency range: 1 Hz to 50 kHz', 'Sampling rate: 200 kSPS with hardware timer trigger', 'THD + Noise: < -80 dB', 'Output amplitude: 0 to 5.0 Vpp with offset control'],
        schematicConcept: 'Microcontroller DMA -> SPI -> 16-bit DAC8551 -> Low-pass reconstruction filter -> Output buffer amplifier.',
        billOfMaterials: ['DAC8551 16-bit SPI DAC', 'OPA2134 high-performance audio op-amp', 'REF5025 2.5V precision voltage reference', 'STM32 or Teensy MCU'],
        status: 'AVAILABLE',
        estimatedHours: 10
      }
    ],
    modules: [
      {
        id: 'mod-20-01-sampling-quantization',
        folderId: 'folder-20-mixed-signal-adcdac',
        moduleNumber: 1,
        title: 'Sampling Theorem, Aliasing & Quantization Noise',
        description: 'The mathematical bridge between continuous real-world analog signals and discrete numbers: Nyquist, ENOB, and reconstruction.',
        chapters: [
          {
            id: 'ch-20-01-01-nyquist-aliasing',
            moduleId: 'mod-20-01-sampling-quantization',
            folderId: 'folder-20-mixed-signal-adcdac',
            chapterNumber: 1,
            title: 'Nyquist Sampling and Anti-Aliasing',
            description: 'Why you must sample at more than twice the highest frequency, and the horror of digital aliasing.',
            topics: [
              {
                id: 'top-20-01-01-01-aliasing-demo',
                chapterId: 'ch-20-01-01-nyquist-aliasing',
                moduleId: 'mod-20-01-sampling-quantization',
                folderId: 'folder-20-mixed-signal-adcdac',
                topicNumber: 1,
                title: 'The Aliasing Phenomenon',
                description: 'See how high frequencies masquerade as false low frequencies when undersampled.',
                lessons: [
                  {
                    id: 'lesson-20-nyquist-aliasing',
                    topicId: 'top-20-01-01-01-aliasing-demo',
                    chapterId: 'ch-20-01-01-nyquist-aliasing',
                    moduleId: 'mod-20-01-sampling-quantization',
                    folderId: 'folder-20-mixed-signal-adcdac',
                    lessonNumber: 1,
                    title: 'The Nyquist-Shannon Theorem and the Danger of Aliasing',
                    shortDescription: 'Why sampling audio or sensor data too slowly creates phantom ghost frequencies that never existed, and why every ADC requires a steep low-pass filter.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 30,
                    prerequisites: ['01 Electronics Foundations', '06 Analog Filters & Signal Processing'],
                    keyComponents: ['Microcontroller with ADC', 'Signal Generator', 'Active Filter'],
                    whatIsIt: 'The Nyquist-Shannon theorem states that to capture a continuous analog signal without loss of information, the sampling frequency fs must be strictly greater than twice the highest frequency component (fs > 2 * fmax). Violating this creates "aliasing," where high-frequency content folds back as an indistinguishable false low frequency.',
                    whyDoWeNeedIt: 'If you sample an 18 kHz audio tone with a 20 kHz sample rate, the ADC will output a false 2 kHz tone that ruins the audio. No digital algorithm can remove an alias once it is digitized; it MUST be removed by an analog anti-aliasing filter before sampling.',
                    physicalIntuition: 'Think of car wheels or airplane propellers spinning on television: as the wheel spins faster, it suddenly appears to slow down, freeze in place, or spin backward. The television camera frame rate (typically 30 fps) is undersampling the wheel.',
                    realWorldAnalogy: 'A wagon wheel in an old western movie: the camera takes 24 pictures a second. When the wheel spokes spin faster than 12 times a second, the wheel looks like it is turning backward.',
                    realWorldApplication: 'Digital oscilloscopes, MP3 audio recording (44.1 kHz for 20 kHz human hearing limit), medical ultrasound imaging, vibration analysis sensors.',
                    visualDiagram: {
                      type: 'waveform',
                      title: 'High-Frequency Sine Wave Sampled Below Nyquist Rate',
                      description: 'The true high-frequency signal (dashed red line) and the false low-frequency alias (solid blue line) pass through the exact same sample points!',
                      asciiArt: `  True Signal (f = 9 kHz):     /\  /\  /\  /\  /\  /\  /\  /\  /\ 
  Sample Clock (fs = 10 kHz): *       *       *       *       *   
  
  Reconstructed False Alias:   \_______________/^^^^^^^^^^^^^^^\_______
  The computer sees a 1 kHz tone (f_alias = |10 kHz - 9 kHz| = 1 kHz)!`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f20-v-nyquist-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: '9 kHz in, 1 kHz out: aliasing drawn point by point',
                        caption: 'The lesson’s own demo drawn exactly: the true 9 kHz sine (dashed) sampled at fs = 10 kHz. Every sample dot lies honestly on the true wave, but each lands 9/10 of a cycle after the previous one, so joining the same dots reconstructs a false 1 kHz sine — f_alias = |fs − f| = |10 kHz − 9 kHz| = 1 kHz. Nyquist–Shannon demands fs > 2·f_max; at fs = 10 kHz only signals below 5 kHz are safe. The cure panel is the Build It bench: an RC low-pass (1 kΩ + 100 nF, fc = 1.59 kHz) before the ADC attenuates the 9 kHz tone by more than 15 dB and the false 1 kHz vanishes.',
                        primary: true,
                        diagramId: 'syl-f20-d-nyquist-sampling'
                      },
                      {
                        id: 'syl-f20-v-nyquist-spectrum',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'Over the fold: how 9 kHz comes back as 1 kHz',
                        caption: 'The frequency-domain view of the same event: sampling mirrors the spectrum around fs/2 = 5 kHz, so the true 9 kHz tone folds back across the fold and re-enters the baseband at 1 kHz, indistinguishable from a genuine 1 kHz signal — which is why no algorithm can remove an alias after digitising. The lesson’s guard numbers ride along: human hearing to 20 kHz is why CD audio samples at 44.1 kHz, and the quantisation floor SQNR = 6.02·N + 1.76 dB gives the 10-bit practice ADC its 61.96 dB.',
                        diagramId: 'syl-f20-p-nyquist-spectrum'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: 'Microcontroller with ADC', value: 'Arduino or STM32' },
                        { name: 'Signal Generator', value: '0 - 50 kHz Sine' },
                        { name: 'Anti-Aliasing Filter', value: 'RC Low-Pass (1 kΩ + 100 nF)' }
                      ],
                      schematicAscii: `  SigGen ---> [ Anti-Aliasing Filter ] ---> ADC_In ---> Serial Plotter
                 (fc = 1.59 kHz)            (fs = 10 kHz)`,
                      wiringSteps: [
                        'Set microcontroller ADC to sample at exactly fs = 10 kHz.',
                        'Connect signal generator to ADC without filter: inject 9 kHz sine wave.',
                        'View sampled data on serial plotter: observe a clean 1 kHz false sine wave (Aliasing!).',
                        'Insert the RC low-pass filter (fc = 1.59 kHz) between generator and ADC pin.',
                        'The 9 kHz signal is attenuated by > 15 dB: the false 1 kHz alias vanishes completely.'
                      ],
                      powerSupply: 'Microcontroller 3.3V / 5V Rail',
                      safetyNotes: ['Never allow the signal generator input voltage to exceed the ADC supply rails (0V to Vref) or you will destroy the ADC ESD diodes.']
                    },
                    measureIt: {
                      tool: 'Oscilloscope with FFT & Microcontroller Serial Plotter',
                      mode: 'FFT Spectral Analysis',
                      testPoints: [
                        { point: 'Input Signal Frequency', probeConnection: 'Ch1 on Signal Generator', expectedValue: '9.00 kHz' },
                        { point: 'Digital ADC Sampled Output Spectrum', probeConnection: 'FFT on sampled digital array', expectedValue: 'Spurious peak at 1.00 kHz (Folded alias!)' }
                      ],
                      abnormalReadingNotes: 'If alias appears at unexpected frequencies, verify that sampling timer interrupt is strictly jitter-free (use hardware timer trigger, not software delay loops).'
                    },
                    troubleshootIt: {
                      symptom: 'Digital audio recording has audible high-pitched squeaks and chirp noises during loud percussion cymbal crashes',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Does the analog input stage lack a steep active anti-aliasing low-pass filter prior to the ADC?', yesNext: 'Install at least a 3rd-order or 4th-order Butterworth active low-pass filter before the ADC input', noNext: 'Proceed to step 2' },
                        { stepNumber: 2, checkDescription: 'Is clock jitter on the ADC sample clock modulating the signal?', yesNext: 'Use a low-phase-noise crystal oscillator for the ADC clock', noNext: 'Check for digital ground noise coupling into analog reference' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'If you take pictures of something moving too fast, it looks like it is moving backward, like car wheels in movies. A digital sensor needs to take at least two pictures per wave, or it creates fake sounds that were never there.',
                      level2Engineering: 'In the frequency domain, sampling convolves the continuous spectrum X(f) with an impulse train of period fs. This replicates the baseband spectrum at integer multiples of the sampling frequency: X_sampled(f) = (1/Ts) * ∑ X(f - k*fs). If X(f) contains energy above fs/2, the spectral copies overlap into the baseband (aliasing).',
                      level3Physics: 'Quantization introduces a fundamental noise floor due to rounding errors into discrete bins of size Δ = Vref / 2^N. The quantization error e(t) is uniformly distributed between -Δ/2 and +Δ/2, yielding root-mean-square noise voltage V_q_rms = Δ / sqrt(12).',
                      level4Math: 'Signal-to-Quantization-Noise Ratio: SQNR = 20 * log10( V_sig_rms / V_q_rms ) = 6.02 * N + 1.76 dB. Every added bit of ADC resolution improves dynamic range by 6.02 dB (a factor of 2 in voltage). Effective Number of Bits: ENOB = (SINAD_dB - 1.76) / 6.02.',
                      level5Research: 'Continuous-Time Sigma-Delta (CTSD) ADCs integrate active analog filtering directly into the loop filter, providing inherent implicit anti-aliasing without requiring power-hungry external anti-aliasing buffers, dominating modern 5G cellular RF baseband digitizers.'
                    },
                    punjabiGuide: {
                      technicalTerm: 'Nyquist Theorem & Aliasing (ਨਾਇਕਵਿਸਟ ਥਿਊਰਮ ਅਤੇ ਏਲੀਆਸਿੰਗ)',
                      simpleEnglish: 'Why you must sample signals at least twice as fast as their highest frequency.',
                      punjabiText: 'ਨਾਇਕਵਿਸਟ (Nyquist) ਦਾ ਕਹਿਣਾ ਹੈ ਕਿ ਕਿਸੇ ਵੀ ਆਵਾਜ਼ ਜਾਂ ਸਿਗਨਲ ਨੂੰ ਕੰਪਿਊਟਰ ਵਿੱਚ ਸਹੀ ਰਿਕਾਰਡ ਕਰਨ ਲਈ, ਸੈਂਪਲ ਲੈਣ ਦੀ ਰਫ਼ਤਾਰ (Sampling Rate) ਸਿਗਨਲ ਦੀ ਫ੍ਰੀਕੁਐਂਸੀ ਨਾਲੋਂ ਘੱਟੋ-ਘੱਟ ਦੁੱਗਣੀ ਹੋਣੀ ਚਾਹੀਦੀ ਹੈ। ਜੇਕਰ ਅਸੀਂ ਹੌਲੀ ਸੈਂਪਲ ਲਵਾਂਗੇ, ਤਾਂ ਕੰਪਿਊਟਰ ਵਿੱਚ ਇੱਕ ਨਕਲੀ ਅਤੇ ਗਲਤ ਸਿਗਨਲ ਬਣ ਜਾਵੇਗਾ ਜਿਸਨੂੰ ਏਲੀਆਸਿੰਗ (Aliasing) ਕਹਿੰਦੇ ਹਨ।',
                      practicalExample: 'ਟੀਵੀ ਤੇ ਗੱਡੀ ਦੇ ਪਹੀਏ ਤੇਜ਼ ਚੱਲਣ ਤੇ ਪਿੱਛੇ ਨੂੰ ਘੁੰਮਦੇ ਦਿਖਾਈ ਦਿੰਦੇ ਹਨ ਕਿਉਂਕਿ ਕੈਮਰਾ ਉਹਨਾਂ ਦੀ ਅਸਲ ਰਫ਼ਤਾਰ ਤੋਂ ਘੱਟ ਫੋਟੋਆਂ ਖਿੱਚ ਰਿਹਾ ਹੁੰਦਾ ਹੈ।',
                      technicalInterpretation: 'ਮਨੁੱਖੀ ਕੰਨ 20 kHz ਤੱਕ ਸੁਣ ਸਕਦੇ ਹਨ, ਇਸੇ ਲਈ ਸੀਡੀ (CD) ਆਡੀਓ ਵਿੱਚ 44.1 kHz (ਦੁੱਗਣੇ ਤੋਂ ਵੱਧ) ਤੇ ਸੈਂਪਲ ਲਏ ਜਾਂਦੇ ਹਨ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-adc-1',
                        question: 'What is the theoretical ideal Signal-to-Quantization-Noise Ratio (SQNR) of a 10-bit analog-to-digital converter operating on a full-scale sine wave?',
                        options: [
                          '60.2 dB',
                          '61.96 dB',
                          '48.16 dB',
                          '96.32 dB'
                        ],
                        correctIndex: 1,
                        explanation: 'Ideal SQNR = 6.02 * N + 1.76 dB = 6.02 * (10) + 1.76 = 60.2 + 1.76 = 61.96 dB.',
                        difficulty: 'MEDIUM'
                      }
                    ],
                    oneLineRevisionNote: 'Sampling must exceed 2× highest frequency (fs > 2 fmax) to prevent aliasing; each bit of ADC resolution adds 6.02 dB of SNR.'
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
  // 21 OPTOELECTRONICS & PHOTONICS
  // ==========================================
  {
    id: 'folder-21-optoelectronics-photonics',
    folderNumber: 21,
    folderCode: '21',
    title: 'Optoelectronics & Photonics',
    description: 'Semiconductor light emission (LEDs, laser diodes), photodiodes (photovoltaic mode vs photoconductive mode), phototransistors, optoisolators, fiber optic transmission, optical transceivers, and high-speed Transimpedance Amplifiers (TIAs).',
    level: 'LEVEL 4 — ADVANCED',
    levelNumber: 4,
    iconName: 'Sun',
    estimatedHours: 40,
    prerequisites: ['01 Electronics Foundations', '02 Basic Components', '04 Analog Electronics', '05 Operational Amplifiers'],
    prerequisiteFolderIds: ['folder-01-foundations', 'folder-02-basic-components', 'folder-04-analog-electronics', 'folder-05-operational-amplifiers'],
    relatedComponents: ['Silicon PIN Photodiode (BPW34)', 'Optocoupler (6N137 High-Speed)', 'Red Laser Diode (650nm)', 'TOSLINK Fiber Transmitter/Receiver'],
    relatedBooks: [
      {
        bookId: 'the-art-of-electronics',
        title: 'The Art of Electronics (3rd Ed.)',
        author: 'Paul Horowitz & Winfield Hill',
        relevanceNote: 'Chapter 12: Photodiodes, Phototransistors & Transimpedance Amplifiers',
        isVerified: true
      },
      {
        bookId: 'practical-electronics-inventors',
        title: 'Practical Electronics for Inventors (4th Ed.)',
        author: 'Paul Scherz & Simon Monk',
        relevanceNote: 'Chapter 5: Optoelectronics (LEDs, Photodiodes, Solar Cells, Optocouplers, Fiber Optics)',
        isVerified: true
      }
    ],
    calculators: [
      { formulaId: 'photodiode_responsivity', name: 'Photodiode Photocurrent (Iph = R_resp * P_opt)', equation: 'Iph = R * P_opt', description: 'Calculates generated photocurrent from incident optical power' }
    ],
    workbenchPresets: [
      { presetId: 'opamp-inverting-dc', name: 'Photodiode Transimpedance Amplifier (TIA)', category: 'Operational Amplifiers', description: 'Simulate current-to-voltage conversion, feedback resistance, and phase compensation cap' }
    ],
    labs: [
      {
        id: 'lab-21-transimpedance-amp',
        folderId: 'folder-21-optoelectronics-photonics',
        title: 'Lab 21.1: Building a Precision Low-Noise Photodiode Transimpedance Amplifier (TIA)',
        objective: 'Construct a transimpedance amplifier using a BPW34 PIN photodiode and a low-bias-current JFET op-amp (TL072), calculate feedback capacitor Cf to prevent oscillation, and measure optical bandwidth.',
        equipment: ['Oscilloscope', 'Bench DC Supply (±12V or ±5V)', 'Signal Generator pulsing an LED light source', 'Breadboard'],
        components: ['BPW34 PIN Photodiode', 'TL072 or OPA134 Op-Amp', 'Rf = 1 MΩ 1% Resistor', 'Cf = 5 pF Compensation Cap (the fitted value)'],
        safetyWarnings: ['Never stare directly into laser diodes or high-power infrared LEDs!'],
        procedureSteps: [
          '1. Connect BPW34 photodiode with cathode to virtual ground (Inverting op-amp input) and anode to GND (Zero-bias photovoltaic mode).',
          '2. Place 1 MΩ feedback resistor between output and inverting input (Gain = 1 V / 1 µA).',
          '3. Shine a pulsed LED light at 10 kHz onto the photodiode: observe output ringing or oscillation if Cf is omitted.',
          '4. Install a 5 pF capacitor across the 1 MΩ feedback resistor.',
          '5. Observe clean, stable square pulses with zero overshoot.'
        ],
        expectedObservations: 'The small feedback capacitor cancels the phase lag caused by the photodiode junction capacitance Cj, stabilizing the loop.',
        status: 'AVAILABLE'
      }
    ],
    projects: [
      {
        id: 'proj-21-fiber-audio-link',
        folderId: 'folder-21-optoelectronics-photonics',
        title: 'Project 21: Galvanically Isolated Optical Fiber Audio Transmission Link',
        level: 'Advanced',
        description: 'Construct a 10-meter high-fidelity optical audio transmission link utilizing a high-speed infrared LED transmitter, plastic optical fiber (POF), PIN photodiode receiver, and low-noise transimpedance amplifier completely immune to ground loops and 60 Hz hum.',
        specifications: ['Transmission medium: 1.0 mm plastic optical fiber (TOSLINK standard)', 'Bandwidth: 20 Hz to 40 kHz (flat ± 0.5 dB)', 'Complete galvanic isolation: > 100 kV dielectric breakdown'],
        schematicConcept: 'Audio input -> Voltage-controlled current driver -> 650nm Red LED -> Optical fiber -> BPW34 photodiode -> TIA op-amp -> Audio output stage.',
        billOfMaterials: ['BPW34 photodiode', 'High-speed 650nm transmitter LED', '5m TOSLINK fiber cable', 'NE5532 or OPA134 audio op-amp'],
        status: 'AVAILABLE',
        estimatedHours: 8
      }
    ],
    modules: [
      {
        id: 'mod-21-01-photodiodes-tia',
        folderId: 'folder-21-optoelectronics-photonics',
        moduleNumber: 1,
        title: 'Photodiodes, Photocurrent & Transimpedance Amplifiers',
        description: 'How light turns into electrons: quantum efficiency, photovoltaic vs photoconductive mode, and stabilizing current-to-voltage op-amps.',
        chapters: [
          {
            id: 'ch-21-01-01-photodiode-modes',
            moduleId: 'mod-21-01-photodiodes-tia',
            folderId: 'folder-21-optoelectronics-photonics',
            chapterNumber: 1,
            title: 'Photodiode Detection Modes',
            description: 'Photovoltaic mode (zero dark current) vs Photoconductive mode (high speed).',
            topics: [
              {
                id: 'top-21-01-01-01-tia-stability',
                chapterId: 'ch-21-01-01-photodiode-modes',
                moduleId: 'mod-21-01-photodiodes-tia',
                folderId: 'folder-21-optoelectronics-photonics',
                topicNumber: 1,
                title: 'The Transimpedance Amplifier & Feedback Stability',
                description: 'Why the photodiode’s internal capacitance causes op-amps to oscillate, and how to stabilize it.',
                lessons: [
                  {
                    id: 'lesson-21-photodiode-tia',
                    topicId: 'top-21-01-01-01-tia-stability',
                    chapterId: 'ch-21-01-01-photodiode-modes',
                    moduleId: 'mod-21-01-photodiodes-tia',
                    folderId: 'folder-21-optoelectronics-photonics',
                    lessonNumber: 1,
                    title: 'Converting Light to Voltage: The Photodiode Transimpedance Amplifier (TIA)',
                    shortDescription: 'How to measure microamps of light-generated current without noise, and why a tiny picofarad capacitor is mandatory to stop your amplifier from turning into an oscillator.',
                    status: 'PUBLISHED',
                    estimatedMinutes: 30,
                    prerequisites: ['01 Electronics Foundations', '05 Operational Amplifiers'],
                    keyComponents: ['PIN Photodiode (BPW34)', 'JFET Op-Amp (TL072)', '1MΩ Resistor', '5pF Cap'],
                    whatIsIt: 'A Transimpedance Amplifier (TIA) is an operational amplifier circuit that converts an input current (such as the photocurrent produced by a photodiode) into a proportional output voltage: Vout = +I_ph * Rf. The sign is positive for this lesson\'s wiring (BPW34 cathode to Pin 2, anode to GND) because the photocurrent flows out of the summing node toward ground, so the feedback current through Rf must flow from the output into the node, which makes the output positive.',
                    whyDoWeNeedIt: 'Photodiodes produce tiny currents (nanoamps to microamps) that are linear with optical power. Simply passing this current through a large resistor causes non-linearity because the voltage across the photodiode changes. A TIA holds the photodiode at virtual ground (0.00V), guaranteeing perfect linearity over 6 orders of magnitude.',
                    physicalIntuition: 'Think of catching drops of rain in a funnel: if the funnel has a narrow exit, water backs up and spills. The op-amp acts like an active pump, instantly siphoning away every drop of charge as fast as it arrives so no pressure builds up.',
                    realWorldAnalogy: 'A conveyor belt that whisks away packages the instant they land on the loading dock, keeping the dock completely clear.',
                    realWorldApplication: 'Pulse oximeters (blood oxygen sensors in smartwatches), barcode laser scanners, optical smoke detectors, LiDAR receivers for self-driving cars, fiber optic telecommunications.',
                    visualDiagram: {
                      type: 'circuit',
                      title: 'Photodiode Transimpedance Amplifier with Phase Compensation',
                      description: 'Photodiode generates I_photo. Feedback capacitor Cf prevents oscillation caused by photodiode capacitance C_pd interacting with Rf.',
                      asciiArt: `                                   +----[ C_f = 5 pF ]----+
                                   |                      |
                                   +----[ R_f = 1 MΩ ]----+
                                   |                      |
  [ Photodiode BPW34 ]             |                      |
  Light ---> |>| (Anode to GND) ---+----(-)               |
             |                          |  Op-Amp >-------+-----> Vout = I_photo * R_f
            (GND)                  +----(+)
                                   |
                                 (GND)
  
  C_f stabilizes the circuit: f_pole = 1 / (2 * π * R_f * C_f).`
                    },
                    curriculumVisuals: [
                      {
                        id: 'syl-f21-v-bpw34-photo',
                        kind: 'PHOTO',
                        placement: 'INTRO',
                        title: 'The lesson’s photodiode, real: a BPW34',
                        caption: 'A real BPW34 PIN photodiode — the exact part this lesson builds with. The clear epoxy package lets light reach the large dark square active area in the middle, where photons with h·ν ≥ Eg free the electron-hole pairs that become Iph. The + and − marks printed beside the legs in the photograph identify the terminals: in this lesson the cathode goes to the op-amp’s inverting input and the anode to GND. Silicon responsivity at 850 nm is ≈ 0.6 A/W (Go Deeper), so the currents are microamps at best — hence the amplifier that follows.',
                        photo: {
                          src: '/photos/syl-f21-bpw34.jpg',
                          alt: 'A real BPW34 photodiode in a clear square epoxy package showing the dark active area in the centre and plus and minus terminal markings at its two legs',
                          fileName: 'Bpw34frp.jpg',
                          credit: 'Dantor',
                          license: 'CC BY-SA 3.0',
                          licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
                          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Bpw34frp.jpg'
                        }
                      },
                      {
                        id: 'syl-f21-v-tia-diagram',
                        kind: 'DIAGRAM',
                        placement: 'MECHANISM',
                        title: 'The TIA circuit: light in, voltage out, diode held at zero',
                        caption: 'The lesson’s circuit drawn properly: BPW34 cathode to the TL072 inverting input (Pin 2), anode to GND, non-inverting input grounded, and Rf = 1 MΩ in parallel with Cf = 5 pF between output (Pin 1) and Pin 2. The op-amp holds Pin 2 at virtual ground — 0.000 V on the meter — so the diode never develops its own voltage and the response stays linear over 6 orders of magnitude. Gain is one resistor: Vout = +Iph·Rf, and with Rf = 1 MΩ the Lab’s rule is 1 µA in → 1 V out; Cf sets the pole f_pole = 1/(2π·Rf·Cf) ≈ 31.8 kHz. Bench magnitudes (Measure It): dark < 5 mV, flashlight ≈ +3.50 V.',
                        primary: true,
                        diagramId: 'syl-f21-d-tia-circuit'
                      },
                      {
                        id: 'syl-f21-v-tia-stability',
                        kind: 'PROCESS',
                        placement: 'THEORY',
                        title: 'Why the 5 pF capacitor is not optional',
                        caption: 'The Lab’s two scope traces, before and after. Without Cf, a 10 kHz pulsed LED makes the output ring — the BPW34’s junction capacitance (Cj ≈ 70 pF at 0 V bias) forms a pole with Rf in the feedback path, the 90° phase lag destroys the phase margin, and the amplifier oscillates (Measure It puts the singing at ≈ 500 kHz). With Cf = 5 pF in parallel with Rf, the phase-lead zero restores the margin and the pulses come out clean with zero overshoot. If it still sings, the lesson’s fix is to raise Cf toward 10 pF.',
                        diagramId: 'syl-f21-p-tia-stability'
                      }
                    ],
                    buildIt: {
                      components: [
                        { name: 'PIN Photodiode', value: 'BPW34' },
                        { name: 'Low-Bias-Current Op-Amp', value: 'TL072 or OPA134' },
                        { name: 'Feedback Resistor', value: '1 MΩ 1%' },
                        { name: 'Compensation Capacitor', value: '5 pF Ceramic (the fitted value — wiring step 4, the schematic and the Lab all fit 5 pF)' }
                      ],
                      schematicAscii: `  BPW34 Cathode ---> Op-Amp Pin 2 (Inverting Input)
  BPW34 Anode   ---> GND
  Op-Amp Pin 3  ---> GND (Non-Inverting Input)
  Rf (1M) || Cf (5pF) across Pin 2 and Pin 1 (Output)`,
                      wiringSteps: [
                        'Power TL072 with ±12V (or ±5V) dual supply; bypass each rail with 100 nF caps.',
                        'Connect non-inverting input (Pin 3) solidly to GND.',
                        'Connect photodiode cathode to inverting input (Pin 2) and anode to GND.',
                        'Connect 1 MΩ resistor and 5 pF capacitor in parallel between Pin 2 and Pin 1 (the TL072 amplifier-1 output).',
                        'Wave your hand over the photodiode in room light: observe output voltage swing between 0.2V and 2.5V.'
                      ],
                      powerSupply: 'Dual ±12V DC Rails',
                      safetyNotes: ['Keep photodiode input trace as short as possible (< 5mm) to minimize stray parasitic capacitance.']
                    },
                    measureIt: {
                      tool: 'Oscilloscope',
                      mode: 'DC Coupled 1V/div',
                      testPoints: [
                        { point: 'Inverting Input (Pin 2)', probeConnection: 'Ch1 on Pin 2', expectedValue: '0.000 V (Virtual Ground)' },
                        { point: 'Output in complete darkness', probeConnection: 'Ch2 on Pin 1', expectedValue: '< 5 mV (Dark offset)' },
                        { point: 'Output under room flashlight', probeConnection: 'Ch2 on Pin 1', expectedValue: '+3.50 V (Clean linear response)' }
                      ],
                      abnormalReadingNotes: 'If the output oscillates continuously at ~500 kHz, C_f is missing or too small. Increase C_f to 10 pF.'
                    },
                    troubleshootIt: {
                      symptom: 'TIA output exhibits massive 60 Hz hum interference',
                      steps: [
                        { stepNumber: 1, checkDescription: 'Is the photodiode detecting 100 Hz / 120 Hz optical flicker from fluorescent or LED room lighting?', yesNext: 'Shield the photodiode with an opaque cardboard tube or turn off ambient room lights to test', noNext: 'Proceed to step 2' },
                        { stepNumber: 2, checkDescription: 'Is the high-impedance 1 MΩ input node picking up electrostatic mains hum?', yesNext: 'Enclose the circuit in a grounded metal enclosure (Faraday shield)', noNext: 'Check power supply ripple' }
                      ]
                    },
                    goDeeper: {
                      level1Simple: 'A photodiode makes a tiny current when light hits it. An op-amp amplifier turns that current into a voltage signal you can read, but needs a tiny capacitor to keep it from shaking and squealing.',
                      level2Engineering: 'The photodiode junction capacitance Cj (≈ 70 pF typ for BPW34 at 0 V — Vishay: 70 pF typ at VR = 0 V, falling to 25 pF typ / 40 pF max at VR = 3 V; the 20–70 pF spread is the bias dependence, not a spread at 0 V) combines with the op-amp input capacitance Ccm + Cdiff to form total input capacitance Cin. Cin interacts with Rf to create a pole in the feedback factor β(s) = 1 / (1 + s*Rf*Cin), which introduces a 90° phase lag. This phase lag destroys the op-amp phase margin at the loop gain crossover frequency, causing oscillation.',
                      level3Physics: 'Photons with energy greater than the bandgap (h*ν ≥ Eg) generate electron-hole pairs in the depletion region. Under the built-in electric field, electrons are swept to the n-cathode and holes to the p-anode, creating photocurrent I_photo = P_optical * R_responsivity. For silicon at 850 nm, typical responsivity is R ≈ 0.6 A/W.',
                      level4Math: 'To achieve a maximally flat Butterworth response (the Butterworth, Q = 0.707 design point corresponds to ≈ 65° phase margin — a 45° margin would give a peaked response), the compensation capacitor must satisfy: Cf = sqrt( (Cin + Cf) / (2 * π * Rf * GBW) ) ≈ sqrt( Cin / (2 * π * Rf * GBW) ). The resulting -3dB optical signal bandwidth is f_-3dB = sqrt( GBW / (2 * π * Rf * Cin) ). Bandwidth check for the capacitor this lesson actually fits (Cf = 5 pF): with the BPW34 at 0 V bias, Cj ≈ 70 pF (Vishay datasheet), so Cin ≈ 80 pF including the op-amp\'s input capacitance, and the TL072\'s GBW ≈ 3 MHz. The formula above then gives an optimum Cf ≈ √(80 pF/(2π × 1 MΩ × 3 MHz)) ≈ 2.1 pF, which would set f_-3dB ≈ √(3 MHz/(2π × 1 MΩ × 80 pF)) ≈ 77 kHz. The fitted 5 pF is deliberately larger than that optimum: it buys phase margin (the flat, non-peaked response the Lab traces show) at the price of bandwidth, pulling the usable bandwidth down toward the Rf·Cf pole, f_pole = 1/(2π·Rf·Cf) ≈ 31.8 kHz. Gain is unchanged throughout: Vout = +I_ph·R_f for this wiring, at every frequency the TIA passes.',
                      level5Research: 'In 400 Gbps coherent optical transceivers, germanium-silicon Avalanche Photodiodes (APDs) operate near internal impact-ionization avalanche breakdown (providing 10x multiplication gain M ≈ 10) integrated directly with monolithically co-packaged BiCMOS SiGe heterojunction bipolar transistor TIAs.'
                    },
                    punjabiGuide: {
                      technicalTerm: 'Photodiode & Transimpedance Amplifier (ਫੋਟੋਡਾਇਓਡ ਅਤੇ ਟਰਾਂਸਇੰਪੀਡੈਂਸ ਐਂਪਲੀਫਾਇਰ)',
                      simpleEnglish: 'How circuits convert light signals into clean voltage readings without oscillation.',
                      punjabiText: 'ਫੋਟੋਡਾਇਓਡ (Photodiode) ਰੌਸ਼ਨੀ ਪੈਣ ਤੇ ਬਹੁਤ ਮਾਮੂਲੀ ਕਰੰਟ (ਮਾਈਕ੍ਰੋ-ਐਂਪੀਅਰ) ਬਣਾਉਂਦਾ ਹੈ। ਟਰਾਂਸਇੰਪੀਡੈਂਸ ਐਂਪਲੀਫਾਇਰ (TIA) ਓਪ-ਐਂਪ ਦੀ ਮਦਦ ਨਾਲ ਉਸ ਕਰੰਟ ਨੂੰ ਵੋਲਟੇਜ ਵਿੱਚ ਬਦਲਦਾ ਹੈ। ਪਰ ਫੋਟੋਡਾਇਓਡ ਦੀ ਆਪਣੀ ਕਪੈਸਿਟੈਂਸ ਕਾਰਨ ਸਰਕਟ ਆਪਣੇ ਆਪ ਕੰਬਣ (Oscillate) ਲੱਗ ਜਾਂਦਾ ਹੈ, ਜਿਸਨੂੰ ਰੋਕਣ ਲਈ ਇੱਕ ਛੋਟਾ ਜਿਹਾ ਕਪੈਸਿਟਰ (Cf) ਲਗਾਉਣਾ ਜ਼ਰੂਰੀ ਹੁੰਦਾ ਹੈ।',
                      practicalExample: 'ਹਸਪਤਾਲ ਵਿੱਚ ਉਂਗਲ ਤੇ ਲੱਗਣ ਵਾਲਾ ਪਲਸ ਆਕਸੀਮੀਟਰ (Pulse Oximeter) ਜੋ ਖੂਨ ਵਿੱਚ ਆਕਸੀਜਨ ਨਾਪਦਾ ਹੈ।',
                      technicalInterpretation: 'ਵਰਚੁਅਲ ਗਰਾਊਂਡ (Virtual Ground 0V) ਤੇ ਰੱਖਣ ਨਾਲ ਫੋਟੋਡਾਇਓਡ ਦਾ ਰਿਸਪਾਂਸ ਬਿਲਕੁਲ ਸਿੱਧਾ (Linear) ਰਹਿੰਦਾ ਹੈ।'
                    },
                    practiceQuestions: [
                      {
                        id: 'q-opto-1',
                        question: 'In a photodiode transimpedance amplifier (TIA), what is the primary role of the small feedback capacitor (Cf) placed in parallel with the feedback resistor (Rf)?',
                        options: [
                          'To boost the DC gain of the amplifier.',
                          'To cancel the phase lag caused by the photodiode junction capacitance and prevent high-frequency oscillation.',
                          'To discharge the photodiode in reverse bias.',
                          'To invert the output voltage polarity.'
                        ],
                        correctIndex: 1,
                        explanation: 'The photodiode junction capacitance interacting with Rf creates a pole in the feedback path that adds phase lag, causing instability. Adding Cf introduces a phase-lead zero that restores phase margin and stabilizes the amplifier.',
                        difficulty: 'HARD'
                      }
                    ],
                    oneLineRevisionNote: 'A TIA converts photocurrent into voltage (Vout = +Iph × Rf for this wiring — photocurrent flows out of the summing node); adding Cf in parallel with Rf is mandatory to prevent capacitance-induced oscillation.'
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
