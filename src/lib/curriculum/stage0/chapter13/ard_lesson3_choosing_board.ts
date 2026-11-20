import type { ArduinoLesson } from '../../codeExampleTypes';

/**
 * Gap-Fill Phase 3 (Arduino), Lesson 3 — Uno, Nano or Mega? Choosing
 * Your Board. All board figures ONLY from the verified fact sheet in
 * the Phase 3 build brief (store.arduino.cc tech specs for Uno R3,
 * Nano classic and Mega 2560 Rev3). Clones/CH340 and UNO R4 are
 * discussed honestly, in our own words, exactly as the brief directs:
 * this course teaches the R3.
 */
export const LESSON_ARD_3_CHOOSING_BOARD: ArduinoLesson = {
  id: 'ard-choosing-your-board',
  stageId: 'STAGE_4_ARDUINO',
  chapterId: 'ch-13-arduino',
  level: 'LEVEL_4_SYSTEMS',
  depthClassification: 'FOUNDATION',
  lessonType: 'CONCEPT',
  contentStatus: 'REVIEWED',
  moduleTitle: 'Module 8: Arduino & Microcontroller Projects',
  title: 'Uno, Nano or Mega? Choosing Your Board',
  shortDescription: "Three classic boards, one decision method. The Uno R3 and the Nano carry the same ATmega328P chip and memory — they differ in shape, connectors and analog pin count. The Mega 2560 is the big sibling: 54 digital pins, 16 analog inputs, 256 KB flash and 4 serial ports. Learn the pin-budget method, read clones and their CH340 USB chip honestly, and note where the newer UNO R4 fits — this course teaches the R3.",
  estimatedMinutes: 25,
  learningObjectives: [
    'Compare Uno R3, Nano (classic) and Mega 2560 on chip, digital pins, analog inputs, memory, size and power entry, using only the published specifications.',
    'Explain why Uno and Nano sketches are almost always interchangeable, and what actually differs between them (form factor, USB connector, barrel jack, A6/A7).',
    'Apply a pin budget: count a project\u2019s required digital pins, analog inputs, PWM channels and serial ports, and choose the smallest board that fits with headroom.',
    'Describe clones honestly: what a Uno-compatible clone usually changes (USB chip — often CH340, needing its driver — and a surface-mount chip), and what that means in practice.',
    'Place the UNO R4 correctly: a newer, different 32-bit board family — noted for honesty, not taught in this course.',
  ],
  prerequisites: ['ard-what-is-arduino', 'ard-uno-pinout-specs'],
  relatedLessonIds: ['ard-what-is-arduino', 'ard-uno-pinout-specs'],
  whyItMatters: "Choosing the board is the first design decision of every project, and beginners choose wrong in both directions: a Mega bought for a two-LED job (wasted money and a huge board on a small breadboard), or an Uno crammed with pin multipliers for a project that plainly needed a Mega. The pin-budget method in this lesson takes two minutes and prevents both. It also protects your wallet in the clone market: knowing exactly what a genuine board contains tells you exactly what a cheap clone changed.",
  intuitionAnalogy: "Choosing a board is like choosing a toolbox. The Uno and the Nano are the same set of tools — same ATmega328P 'hands', same 32 KB notebook — packed two ways: the Uno is the workshop bench box (big, labelled, easy to plug things into, with a proper power socket), the Nano is the same tools in a slim case that clips directly onto a breadboard for carrying into a finished project. The Mega is the workshop van: four times the memory, more than three times the pins, four separate serial 'phone lines' — wonderful when the job is big, absurd for hanging one picture. You do not choose by 'best'; you count the job's hooks and drawers (pins and ports), then pick the smallest box that fits with room to spare.",
  microscopicPhysics: "There is no new physics in this lesson — and that is the point worth understanding. The Uno and Nano run the identical silicon design (ATmega328P family, 16 MHz, 5 V), so electrons behave identically and a sketch cannot tell which board it is on; only the copper around the chip differs — connector shapes, the presence of a barrel jack and regulator path, and two extra analog-only pins (A6/A7) routed out on the Nano. The Mega's ATmega2560 is a larger member of the same AVR family: more of the same kind of pins and memory, at the same 16 MHz and 5 V. Board choice is therefore a counting and packaging decision, not a performance mystery.",
  formalDefinition: "Board selection is the process of matching a project's resource requirements — digital I/O count, PWM channels, analog input count, hardware serial ports, flash/SRAM/EEPROM, physical size and power-entry method — against published board specifications, choosing the smallest board whose every resource meets the requirement with working headroom. For this course's three classic boards: Uno R3 (ATmega328P, 14 digital / 6 PWM, 6 analog, 32 KB flash, 2 KB SRAM, 1 KB EEPROM, USB-B, barrel jack, 68.6 × 53.4 mm, 25 g); Nano classic (ATmega328 family chip, 14 digital, 8 analog A0–A7 with A6/A7 analog-input-only, same 32 KB / 2 KB / 1 KB memory, mini-USB, no barrel jack, breadboard-plugging, 18 × 45 mm, 7 g); Mega 2560 Rev3 (ATmega2560, 54 digital / 15 PWM, 16 analog, 256 KB flash with 8 KB used by the bootloader, 8 KB SRAM, 4 KB EEPROM, 4 hardware UARTs, 101.52 × 53.3 mm, 37 g). All three run at 16 MHz and 5 V, with 20 mA per I/O pin design guidance.",
  coreTheory: "(1) Uno vs Nano — same brain, different body. Both carry the ATmega328P-family chip at 16 MHz with 32 KB flash, 2 KB SRAM and 1 KB EEPROM, so code size and speed are identical and sketches move between them unchanged. The differences are physical: the Uno has a barrel jack and a full-size USB-B socket and sits beside the breadboard with jumper wires; the Nano has mini-USB, no barrel jack (power comes by USB or its Vin pin, 7–12 V), and plugs straight into a breadboard, which is why it is the usual choice when a prototype becomes a permanent build. The Nano also brings out 8 analog inputs (A0–A7) where the Uno has 6 — but A6 and A7 are analog-input-only pins. (2) Mega 2560 — the same idea, scaled. 54 digital pins (15 PWM), 16 analog inputs, 4 hardware serial ports (so a GPS, a Bluetooth module and the USB monitor can each have their own port instead of fighting over D0/D1), 256 KB flash, 8 KB SRAM, 4 KB EEPROM. It costs more, it is twice as long (101.52 mm), and for small jobs it is simply in the way. (3) Clones, honestly: 'Uno-compatible' clone boards copy the circuit but usually change two things — the USB bridge becomes a CH340 chip (the board then may not appear on the computer until the CH340 driver is installed), and the socketed DIP ATmega328P becomes a surface-mount chip you cannot replace. A clone can be a sensible saving for a fixed build; a genuine board is the easier first board because it 'just appears' and its chip is replaceable. (4) UNO R4 exists: a newer Arduino board in the Uno shape built on a different 32-bit Renesas chip (with a WiFi variant). It is a good board, but it is not an R3 — different chip, different behaviour in places. This course teaches the Uno R3; everything here assumes R3. (5) The method that ties it together — the pin budget — is the worked example: list needs, compare with the fact-sheet numbers, keep headroom.",
  mathematicalModel: [
    {
      id: 'eq-ard-pin-budget',
      name: 'Pin Budget Headroom',
      latex: 'H = N_{\\text{available}} - N_{\\text{required}} \\ge 1',
      plain: 'Headroom H = pins available on the board − pins the project requires; require H ≥ 1 for every resource type',
      variables: [
        { symbol: 'N_{\\text{available}}', meaning: 'Published count for one resource on the board (digital pins, analog inputs, PWM channels, UARTs, flash bytes)', unit: 'Count (from the board specification)' },
        { symbol: 'N_{\\text{required}}', meaning: 'Count the project design actually uses, including reserved pins (D0/D1 serial, A4/A5 if I2C is used)', unit: 'Count' },
        { symbol: 'H', meaning: 'Headroom — spare capacity left for changes and mistakes', unit: 'Count — at least 1, ideally 2 or more' },
      ],
      workedSubstitution: 'Project B below needs 22 digital pins: Uno H = 14 − 22 = −8 (fails), Mega H = 54 − 22 = +32 (passes). Analog: needs 8 — Uno H = 6 − 8 = −2 (fails), Nano H = 8 − 8 = 0 (no headroom), Mega H = 16 − 8 = +8 (passes).',
      result: 'A board qualifies only when H ≥ 1 for EVERY resource at once — one failing row rejects the board',
    },
  ],
  derivationSteps: [
    'List every electrical connection the project makes: each LED, button, sensor signal, motor-driver input and display line is one pin; write the list down, do not estimate it in your head.',
    'Sort the list by resource type: plain digital, PWM (anything whose brightness/speed you will vary), analog inputs, and serial ports.',
    'Add the reserved pins honestly: if the project uses Serial Monitor, D0/D1 are busy; if it uses I2C, A4/A5 are busy; if it uses SPI, D10–D13 are busy (Lesson 2).',
    'For each candidate board compute H = available − required for every row, using the published specifications only.',
    'Choose the smallest board with H ≥ 1 in every row (H ≥ 2 preferred on the resource the project is most likely to grow), then check the physical rows: size, power entry and connector type.',
  ],
  assumptions: [
    "Board figures are the published store.arduino.cc technical specifications for the Uno R3, Nano classic and Mega 2560 Rev3, as verified for the Phase 3 build brief.",
    "'Nano' in this lesson means the classic ATmega328 Nano; newer Nano-family variants with different chips exist and are outside this comparison.",
    'Project requirements in the worked example are design givens (a counting exercise), not specifications of any commercial product.',
  ],
  workedExample: {
    problemStatement: 'Choose boards for two projects by pin budget. Project A — plant monitor: 1 analog soil-moisture sensor, 1 analog light sensor, 1 I2C display (uses A4/A5), 3 indicator LEDs, 1 buzzer on a PWM pin, 1 relay-module control pin, Serial Monitor used for debugging. Project B — exhibition panel: 22 digital lines (LEDs and buttons), 8 analog sensor inputs, 4 PWM channels, 2 separate serial devices plus USB debugging (3 UARTs total). For each project: total the requirements, test Uno, Nano and Mega, and choose.',
    givenValues: {
      'Uno R3': '14 digital (6 PWM), 6 analog, 1 UART, flash 32 KB',
      'Nano classic': '14 digital, 8 analog (A6/A7 analog-only), 1 UART, flash 32 KB, no barrel jack',
      'Mega 2560': '54 digital (15 PWM), 16 analog, 4 UARTs, flash 256 KB',
      'Reserved on Uno/Nano when used': 'D0/D1 for serial, A4/A5 for I2C',
    },
    stepByStepSolution: [
      'Step 1 — Project A requirements: analog = 2 sensors + A4/A5 taken by I2C = fits the analog header as 4 of 6 used (H = +2 on Uno). Digital = 3 LEDs + 1 relay = 4 pins, buzzer needs 1 of them to be PWM-capable; D0/D1 reserved for Serial Monitor leaves 12 usable digital pins, so H = 12 − 4 = +8. UARTs: 1 needed, 1 available ✓.',
      'Step 2 — Project A verdict: Uno passes every row with headroom → choose the Uno (it is also the board this course wires everything on, and its barrel jack suits a plant monitor left plugged in). The Nano would also pass electrically, but gives up the barrel jack; the Mega would be waste.',
      'Step 3 — Project B requirements: digital 22, analog 8, PWM 4, UARTs 3.',
      'Step 4 — Test the Uno: digital H = 14 − 22 = −8 ✗; analog H = 6 − 8 = −2 ✗; UART H = 1 − 3 = −2 ✗. Rejected on three rows.',
      'Step 5 — Test the Nano: digital H = 14 − 22 = −8 ✗; analog H = 8 − 8 = 0 (fits exactly but zero headroom, and A6/A7 are analog-input-only); UART H = 1 − 3 = −2 ✗. Rejected.',
      'Step 6 — Test the Mega: digital H = 54 − 22 = +32 ✓; analog H = 16 − 8 = +8 ✓; PWM H = 15 − 4 = +11 ✓; UART H = 4 − 3 = +1 ✓; flash also grows 32 KB → 256 KB for the bigger program. Every row passes.',
      'Step 7 — Project B verdict: choose the Mega 2560. The decision was made by counting, not by guessing — and the same two minutes of arithmetic would have stopped an Uno purchase that could never have worked.',
    ],
    finalAnswer: 'Project A → Uno R3 (all rows pass with headroom). Project B → Mega 2560 (Uno and Nano fail the digital, analog and UART budgets; Mega passes all: H = +32 digital, +8 analog, +1 UART).',
  },
  circuitDiagram: {
    title: 'Board Choice as a Block Decision: Requirements In, Board Out',
    circuitId: 'ard-l03-board-decision',
    type: 'BLOCK',
    asciiDiagram: `  PROJECT REQUIREMENTS                CANDIDATE BOARDS (published specs)
  digital ___  PWM ___          Uno   14 dig / 6 PWM /  6 ana / 1 UART /  32 KB
  analog  ___  UARTs ___   ->   Nano  14 dig / 8 ana / 1 UART / 32 KB, no jack
  flash   ___  size  ___        Mega  54 dig /15 PWM / 16 ana / 4 UART / 256 KB
        Rule: smallest board with headroom H >= 1 in EVERY row wins.`,
    schematicNodes: ['Requirement list', 'Pin budget table', 'Uno R3', 'Nano classic', 'Mega 2560', 'Chosen board'],
    diagramExplanation: {
      whatItRepresents: 'The selection flow of this lesson: requirements enter as counts, boards are tested row by row, the smallest fully-passing board is chosen.',
      keyParts: ['Requirement counts (digital / PWM / analog / UART / flash)', 'Published board specifications', 'Headroom rule H ≥ 1'],
      signalRelationships: 'No signals flow here — this is a design-time decision diagram, the planning step that precedes all wiring.',
      whatToNotice: 'A board must pass every row at once; the Mega wins Project B on the UART row as much as on pin count.',
      commonMistake: 'Counting only total pins and forgetting the special rows: PWM channels, analog inputs, hardware serial ports and reserved pins (D0/D1, A4/A5).',
    },
  },
  visuals: [
    {
      id: 'ard-l03-v1',
      kind: 'PHOTO',
      placement: 'INTRO',
      title: 'The Nano: the same brain, pocket-sized',
      caption: "A Nano from above: the same ATmega328P-family chip as the Uno, on a board barely wider than the chip itself (18 × 45 mm, 7 g), mini-USB at the end, made to plug straight into a breadboard. Everything your sketch knows is identical — only the packaging changed.",
      photo: {
        src: '/photos/ard-l03-nano.jpg',
        alt: 'Arduino Nano from above: the same ATmega328P chip in a board barely wider than the chip, mini-USB at the end',
        fileName: 'Arduino Nano.jpg',
        credit: 'David Mellis',
        license: 'CC BY 2.0',
        licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Arduino_Nano.jpg',
      },
    },
    {
      id: 'ard-l03-v2',
      kind: 'DIAGRAM',
      placement: 'THEORY',
      title: 'Uno, Nano and Mega side by side',
      caption: "The three boards drawn to relative scale with their fact-sheet numbers: chip, digital pins, analog inputs, flash, size, USB type and barrel jack. Read the Mega's length against the Uno's — 101.52 mm against 68.6 mm — and the Nano's 18 mm width against both. Size is a specification too.",
      primary: true,
      diagramId: 'ard-d-board-compare',
    },
    {
      id: 'ard-l03-v3',
      kind: 'PHOTO',
      placement: 'MECHANISM',
      title: 'A clone, honestly labelled',
      caption: "A typical Uno-compatible clone: same shape and headers, but look closely — a surface-mount chip instead of the genuine board's socketed DIP chip, and a different USB chip (clones commonly use the CH340) in place of the ATmega16U2. That USB chip is why a clone may need a driver installed before any port appears in the IDE.",
      photo: {
        src: '/photos/ard-l03-clone.jpg',
        alt: "A typical Uno-compatible clone board: surface-mount chip and a different USB chip in place of the genuine board's socketed chip and ATmega16U2",
        fileName: 'Arduino Uno board.jpg',
        credit: 'JrawX',
        license: 'CC0',
        licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Arduino_Uno_board.jpg',
      },
    },
    {
      id: 'ard-l03-v4',
      kind: 'PHOTO',
      placement: 'APPLICATION',
      title: 'The Mega: pins for the big jobs',
      caption: "The Mega 2560 in real life: a visibly longer board with four long header rows carrying 54 digital pins and 16 analog inputs. When the pin budget says a project needs this board — multi-sensor panels, many-button controllers, several serial devices — this is what 'enough pins' looks like.",
      photo: {
        src: '/photos/ard-l03-mega.jpg',
        alt: 'Arduino Mega: a visibly longer board with four long header rows — 54 digital pins',
        fileName: 'Arduino Mega 2.jpg',
        credit: 'oomlout',
        license: 'CC BY-SA 2.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Arduino_Mega_2.jpg',
      },
    },
  ],
  practicalInterpretation: [
    "Default to the Uno while learning: it is the board every lesson, diagram and project in this course assumes — barrel jack, USB-B, socketed chip, and headers that match Lesson 2's pinout exactly.",
    "Graduate prototypes to the Nano: when a build works on the Uno and deserves a permanent home, the Nano version plugs into the breadboard (or a small PCB), costs little, and runs the same sketch — recheck only the analog count (8, with A6/A7 analog-only) and power entry (USB or Vin, no barrel jack).",
    "Let the budget, not hope, call the Mega: if any row of the budget fails on the Uno — pins, analog, PWM, UARTs or flash — the Mega is the honest answer, and its 4 UARTs end the D0/D1 sharing problem for multi-device projects.",
    "Budget the clone saving honestly: a clone that needs a CH340 driver and has a non-replaceable surface-mount chip is a fair trade for a sealed, finished build, and a frustrating first board. Our course kit starts genuine for learning; clones, if any, come later with eyes open.",
  ],
  measurementProcedure: {
    tool: 'Specification check (no meter needed)',
    steps: [
      'Write the project\u2019s connection list and sort it into digital, PWM, analog and serial rows (the derivation steps of this lesson).',
      'Look up each candidate board\u2019s published counts — chip, digital, PWM, analog, UARTs, flash/SRAM/EEPROM, size, USB type, barrel jack — in the comparison diagram.',
      'Compute headroom H for every row; cross out any board with a negative row.',
      'Check the physical rows last: will it fit the box or breadboard? How will it be powered (barrel jack present, or USB/Vin only)?',
      'Record the budget in the project notes so the choice can be defended and revisited.',
    ],
    expectedReading: 'A completed budget table with H ≥ 1 in every row for the chosen board. (A paper/computed check against published specifications — not a bench measurement.)',
    safetyPrecautions: [
      'All three boards are 5 V logic with 20 mA per-pin design guidance — board choice never licenses higher pin currents (Lesson 2 rules apply unchanged).',
      'On a Nano, respect its power entries: USB or the Vin pin at 7–12 V; there is no barrel jack and no excuse for improvising one onto a 5 V pin.',
    ],
  },
  simulationProcedure: {
    available: true,
    tool: 'Tinkercad Circuits (free web simulator) or the physical kit',
    steps: [
      'Sketch Project A (plant monitor) as a pin list only, and check the simulator\u2019s Uno part offers every pin your budget requires.',
      'Repeat the paper budget for a project of your own choosing and state, in one line, which board you would buy and which row decided it.',
    ],
    expectedResult: 'The budget method, applied on paper or in the simulator\u2019s parts list, selects a board whose published resources cover every requirement with headroom (computed check).',
    executionStatus: 'INSTRUCTIONS_ONLY',
    executionNotes: 'Authoring-time verification: sketch compile-verified with arduino-cli (Arduino AVR core 1.8.8) and circuit behaviour validated by computational simulation — see the course build report. Not bench-tested.',
  },
  commonMisconceptions: [
    {
      misconception: 'The Nano is a weaker, cut-down Uno that runs sketches more slowly.',
      scientificReality: 'The classic Nano carries the same ATmega328P-family chip at the same 16 MHz with the same 32 KB flash, 2 KB SRAM and 1 KB EEPROM. It runs the same sketches at the same speed; it is smaller, plugs into a breadboard, drops the barrel jack, changes the USB connector — and actually offers two more analog inputs (A6/A7, analog-input-only).',
    },
    {
      misconception: 'A clone board is identical to a genuine Uno, just cheaper.',
      scientificReality: 'Clones copy the layout but commonly change the USB bridge to a CH340 (which may need a driver before a port appears) and solder a surface-mount ATmega328P that cannot be replaced, unlike the genuine R3\u2019s socketed DIP chip. Many clones work well — but "identical" is a claim the parts list does not support.',
    },
    {
      misconception: 'The UNO R4 is just the newest revision of the same board, so R3 lessons apply unchanged.',
      scientificReality: 'The UNO R4 is built on a different 32-bit Renesas chip (and comes in a WiFi variant). It keeps the Uno shape, but it is a different platform generation. This course teaches the R3; treat R4 material elsewhere on the internet as related, not identical.',
    },
  ],
  troubleshootingMatrix: [
    {
      symptom: 'A newly bought "Uno" does not appear as a port in the IDE at all',
      probableCause: 'The board is a clone whose CH340 USB chip needs its driver installed before the computer can create a port (genuine R3 boards use the ATmega16U2 and normally appear without extra drivers)',
      diagnosticCheck: 'Inspect the small chip near the USB socket and compare with the clone photo in this lesson; check whether the main chip is a socketed DIP (genuine R3) or surface-mount (clone)',
      remedy: 'Install the CH340 driver for your operating system, reconnect, and select the new port — or exchange the board for a genuine R3 as a first learning board',
    },
    {
      symptom: 'A project outgrows the Uno mid-build: no free pins for the last sensor',
      probableCause: 'No pin budget was made; reserved pins (D0/D1, A4/A5) and special-function pins were silently spent twice',
      diagnosticCheck: 'Write the full connection list now and compute headroom per row against the comparison table',
      remedy: 'If only one row fails slightly, re-plan pin assignments (move plain digital work off special pins); if a row fails badly, migrate the build to the Mega rather than stacking multipliers on the Uno',
    },
  ],
  safetyNotes: [
    {
      level: 'SAFE_LOW_VOLTAGE',
      severity: 'LOW',
      description: 'All boards compared here operate at 5 V DC. Follow each board\u2019s published input range (Uno/Mega barrel jack 7–12 V recommended; Nano by USB or Vin 7–12 V).',
    },
  ],
  hardwareApplication: "The course kit is the living example: the Uno is the learning and prototyping board for this module's projects, the Nano form factor suits permanent breadboard builds, and the Mega is the upgrade path when a project's pin budget — not fashion — demands it. The kit also contains ESP32 and STM32 boards; those are different platforms again, reached later in the course on their own terms, exactly as the UNO R4 note teaches.",
  practiceQuestions: [
    {
      id: 'q-ard-03-1',
      question: 'A project needs 10 digital pins, 7 analog inputs, 1 serial port and must plug directly into a breadboard as a permanent build. Which board fits best?',
      options: [
        'Uno R3 — it has the most analog inputs',
        'Nano classic — 14 digital, 8 analog inputs, breadboard-plugging, same chip and memory as the Uno',
        'Mega 2560 — always choose the biggest board',
        'No board can do this',
      ],
      correctOptionIndex: 1,
      explanation: "The Uno fails the analog row (6 available, 7 required, H = −1). The Nano passes every row: 14 digital (H = +4), 8 analog A0–A7 (H = +1, remembering A6/A7 are analog-input-only), 1 UART, and its whole design purpose is plugging into a breadboard. The Mega passes too but is oversized for a permanent small build.",
      hint: 'Run the budget row by row — one row quietly rejects the Uno.',
    },
    {
      id: 'q-ard-03-2',
      question: 'A clone Uno will not show a port in the IDE. What is the most likely board-level reason?',
      options: [
        'Clones cannot run Arduino sketches',
        'The clone uses a CH340 USB chip whose driver is not yet installed, so the computer creates no port',
        'The ATmega328P is surface-mount, and surface-mount chips cannot be programmed',
        'The board needs a barrel-jack supply before USB can work',
      ],
      correctOptionIndex: 1,
      explanation: 'Genuine R3 boards use an ATmega16U2 USB bridge that operating systems recognise directly. Clones commonly substitute a CH340; until its driver is installed, no serial port exists for the IDE to select. The surface-mount main chip is a separate clone difference (it affects replaceability, not programming).',
      hint: 'Think about which chip\u2019s only job is talking to the computer — and which board changed it.',
    },
  ],
  masteryCheck: {
    prompt: 'Given a new project description, produce its full pin budget, choose between Uno, Nano and Mega with headroom figures for every row, and state one honest caveat about clones or about the UNO R4 that affects the decision.',
    rubricCriteria: [
      'Counts requirements by resource type, including reserved pins (D0/D1 serial, A4/A5 I2C) where the project uses those features.',
      'Quotes board figures correctly: Uno 14/6/6 + 32 KB; Nano 14 digital, 8 analog (A6/A7 analog-only), no barrel jack, 18 × 45 mm; Mega 54/15/16, 4 UARTs, 256 KB.',
      'Chooses the smallest board with H ≥ 1 in every row and names the deciding row.',
      'States a true caveat: CH340 driver on clones, non-replaceable surface-mount chip on clones, or UNO R4 being a different 32-bit platform not covered by R3 lessons.',
    ],
  },
  sources: [
    {
      id: 'src-ard-uno-store-l3',
      type: 'WEB',
      title: 'Arduino Uno Rev3 — store technical specifications (ATmega328P, 14 digital / 6 PWM, 6 analog, 32 KB flash, 68.6 × 53.4 mm, 25 g)',
      authorOrMfr: 'Arduino',
      referenceOrUrl: 'store.arduino.cc — Uno Rev3 tech specs; docs.arduino.cc/hardware/uno-rev3',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
    {
      id: 'src-ard-nano-store',
      type: 'WEB',
      title: 'Arduino Nano (classic) — store technical specifications (ATmega328, 8 analog inputs, mini-USB, 18 × 45 mm, 7 g, input 7–12 V)',
      authorOrMfr: 'Arduino',
      referenceOrUrl: 'store.arduino.cc — Nano classic tech specs',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
    {
      id: 'src-ard-mega-store',
      type: 'WEB',
      title: 'Arduino Mega 2560 Rev3 — store technical specifications (ATmega2560, 54 digital / 15 PWM, 16 analog, 4 UARTs, 256 KB flash, 101.52 × 53.3 mm, 37 g)',
      authorOrMfr: 'Arduino',
      referenceOrUrl: 'store.arduino.cc — Mega 2560 Rev3 tech specs',
      claimClassification: 'SOURCE',
      isVerified: true,
      verificationNotes: 'All comparison figures in this lesson are restricted to the Phase 3 verified fact sheet drawn from these pages (fetched 2026-11-20).',
    },
  ],
  bookReferences: [],
  punjabiSummary: "Board ਚੁਣਨ ਦਾ ਸਹੀ ਤਰੀਕਾ pin budget ਹੈ: project ਨੂੰ ਲੋੜੀਂਦੇ digital pins, PWM, analog inputs ਤੇ serial ports ਗਿਣੋ, ਫਿਰ ਹਰ board ਦੇ published specs ਨਾਲ ਮਿਲਾਓ। Uno R3 ਤੇ Nano ਵਿੱਚ ਇੱਕੋ ATmega328P chip ਤੇ ਇੱਕੋ memory (32 KB flash, 2 KB SRAM) ਹੈ — ਫ਼ਰਕ ਸਿਰਫ਼ shape, USB connector, barrel jack ਤੇ Nano ਦੇ 8 analog inputs ਦਾ ਹੈ। Mega 2560 ਵੱਡੇ projects ਲਈ ਹੈ: 54 digital pins, 16 analog inputs, 4 UARTs ਤੇ 256 KB flash। Clone boards ਵਿੱਚ ਆਮ ਤੌਰ 'ਤੇ CH340 USB chip ਹੁੰਦੀ ਹੈ, ਜਿਸ ਲਈ driver ਲੱਗ ਸਕਦਾ ਹੈ; UNO R4 ਇੱਕ ਵੱਖਰੀ 32-bit board ਹੈ — ਇਹ course R3 ਸਿਖਾਉਂਦਾ ਹੈ।",
};
