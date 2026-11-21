import type { ArduinoLesson } from '../../codeExampleTypes';

/**
 * Arduino Lesson 4 — Install the IDE & Upload Your First Sketch.
 * Facts ONLY from the verified fact sheet (BUILD-BRIEF.md): Blink compiles to
 * 924 bytes (2%) of 32256 with Arduino AVR core 1.8.8; bootloader 0.5 KB;
 * LED_BUILTIN = pin 13. No bench claim: this lesson's expected results are
 * labelled as they are — a compile output quoted from a real coordinator
 * compile, and board behaviour described as expected/simulated.
 */
export const LESSON_ARD_4_IDE_FIRST_UPLOAD: ArduinoLesson = {
  id: 'ard-ide-first-upload',
  stageId: 'STAGE_4_ARDUINO',
  chapterId: 'ch-13-arduino',
  level: 'LEVEL_4_SYSTEMS',
  depthClassification: 'CORE',
  moduleTitle: 'Module 8: Arduino & Microcontroller Projects',
  title: 'Install the IDE & Upload Your First Sketch',
  shortDescription:
    'Install Arduino IDE 2, tell it you have an Uno on a specific USB port, open the built-in Blink example, and learn the difference between Verify (compile on your computer) and Upload (send to the board) — reading the real compile output line by line.',
  estimatedMinutes: 35,
  learningObjectives: [
    'Install Arduino IDE 2 and select the correct board (Arduino Uno) and USB port before uploading.',
    'Explain the difference between Verify (compile only) and Upload (compile + transfer + run).',
    'Read the compile output — "Sketch uses 924 bytes (2%) of program storage space. Maximum is 32256 bytes" — and explain where 32256 comes from.',
    'Describe what the bootloader does in the first moment after reset, and recognise the TX/RX flicker of a healthy upload.',
  ],
  prerequisites: ['ard-what-is-arduino', 'ard-uno-pinout-specs', 'ard-choosing-your-board'],
  whyItMatters:
    'Every Arduino project in this course — and every project you will ever build — passes through this one doorway: write code on a computer, compile it, and push it into the chip over USB. If board and port selection, Verify vs Upload, and reading the console are second nature, later lessons are about ideas. If they are not, every later lesson becomes a fight with the tools instead of the electronics.',
  intuitionAnalogy:
    'Think of the IDE as a translator and a post office in one room. Verify is the translator reading your letter aloud and checking the grammar — nothing leaves the room. Upload is the post office actually delivering it: the letter is sealed, carried over USB, and handed to a small resident clerk on the board — the bootloader — who copies it into the chip\'s notebook (flash memory) and then steps aside so your programme can run.',
  microscopicPhysics:
    'Nothing about the chip changes while you type. When you press Upload, the computer sends a stream of 0s and 1s down the USB cable; the ATmega16U2 USB bridge chip on the Uno turns them into serial pulses on the ATmega328P\'s RX pin (D0). For a brief window after reset, a tiny resident programme — the bootloader, occupying 0.5 KB of the 32 KB flash — listens on that serial line instead of starting your sketch. It writes the incoming bytes into flash memory, cell by cell. Then it jumps to the start of your programme. The amber TX and RX LEDs flicker because every byte crossing the bridge lights them — visible proof that data is really moving.',
  formalDefinition:
    'The Arduino IDE is the free development environment in which a sketch (Arduino C++ source) is compiled by a cross-compiler into machine code for the ATmega328P, and then transferred over USB serial to the board, where the bootloader (0.5 KB of reserved flash) writes it into the remaining 32,256 bytes of program memory. Verify performs the compile only; Upload performs the compile plus the transfer, reset and run.',
  coreTheory:
    'Getting from an empty computer to a blinking board, in order. (1) Install Arduino IDE 2 from arduino.cc and open it. The window has five areas you must be able to find blindfolded (see the IDE map diagram): the Verify tick and Upload arrow at the top left, the board selector and port selector beside them, the large editor in the middle where the sketch lives, the console/output area at the bottom where the compiler and uploader speak to you, and the Serial Monitor icon at the top right (you will live there from Lesson 10 onward). There is deliberately no screenshot photo in this lesson: the only free-licence screenshot available shows the retired IDE 1.8 window, which would teach you the wrong map — so the IDE is taught by our drawn map instead. (2) Connect the Uno with a USB cable — it must be a data cable, not a charge-only cable — and select Tools > Board > Arduino Uno, then select the port that appeared when you plugged the board in. Board selection tells the compiler which chip, clock (16 MHz) and memory sizes to target; port selection tells the uploader which USB door to knock on. Wrong board or wrong port are the two most common first-day failures, and both are previewed in the troubleshooting matrix. (3) Open File > Examples > 01.Basics > Blink. This is the exact sketch in the code card below — it blinks the built-in LED on pin 13 (LED_BUILTIN). Press Verify (the tick): the compiler translates the sketch on your computer and reports its size in the console. With the current core version the real output reads "Sketch uses 924 bytes (2%) of program storage space. Maximum is 32256 bytes. Global variables use 9 bytes (0%) of dynamic memory… Maximum is 2048 bytes." — your exact bytes may differ slightly with a different core version. Read it properly: 924 bytes is the size of the compiled Blink programme; 32256 is not a round 32 KB because the bootloader already lives in the top 0.5 KB of the 32 KB flash (32 KB = 32768 bytes; 32768 − 512 = 32256). The 2048 bytes of dynamic memory is the Uno\'s 2 KB of SRAM. (4) Press Upload (the arrow): the IDE compiles again, resets the board, the bootloader wakes and listens, the bytes cross USB (watch TX and RX flicker), the bootloader writes flash, and then your sketch starts — setup() runs once and loop() begins. The amber L LED beside pin 13 now blinks once per second: 1000 ms on, 1000 ms off, exactly as the two delay(1000) lines command. That blink is the "hello, world" of hardware — proof the whole chain works.',
  mathematicalModel: [
    {
      id: 'eq-ard4-usable-flash',
      name: 'Usable Program Memory After the Bootloader',
      latex: 'M_{\\text{usable}} = M_{\\text{flash}} - M_{\\text{bootloader}} = 32768\\ \\text{B} - 512\\ \\text{B} = 32256\\ \\text{B}',
      plain: 'Usable flash = 32 KB flash − 0.5 KB bootloader = 32768 − 512 = 32256 bytes',
      variables: [
        { symbol: 'M_{\\text{usable}}', meaning: 'Program storage available to your sketch (the "Maximum is 32256 bytes" in the console)', unit: 'Bytes (B)' },
        { symbol: 'M_{\\text{flash}}', meaning: 'Total flash memory of the ATmega328P (32 KB)', unit: 'Bytes (B)' },
        { symbol: 'M_{\\text{bootloader}}', meaning: 'Flash reserved for the bootloader (0.5 KB)', unit: 'Bytes (B)' },
      ],
      workedSubstitution:
        'Blink compiles to 924 bytes. Fraction used = 924 / 32256 = 0.0286 ≈ 2.9% — the console rounds this and reports "924 bytes (2%)". Space left for a bigger sketch = 32256 − 924 = 31332 bytes.',
      result: 'Usable flash = 32256 bytes; Blink uses 924 bytes (2% as reported by the console)',
    },
  ],
  derivationSteps: [
    'Start from the chip fact: the ATmega328P has 32 KB of flash = 32 × 1024 = 32768 bytes.',
    'The bootloader must live somewhere permanent, so it is stored in flash too: 0.5 KB = 512 bytes at the top of flash.',
    'Subtract: 32768 − 512 = 32256 bytes remain for sketches — exactly the "Maximum is 32256 bytes" the compiler prints.',
    'Divide the compiled sketch size by the usable space to get the percentage: 924 / 32256 ≈ 2.9%, reported by the console as 2%.',
    'Apply the same reading to RAM: "Global variables use 9 bytes… Maximum is 2048 bytes" — 2048 bytes is the Uno\'s 2 KB SRAM, and Blink\'s globals use almost none of it.',
  ],
  assumptions: [
    'Arduino AVR core 1.8.8 compile figures (924 bytes / 9 bytes); other core versions may differ slightly, as the lesson states.',
    'A genuine Uno R3 or a compatible board already identified in Lesson 3, connected with a USB data cable.',
  ],
  workedExample: {
    problemStatement:
      'After pressing Verify on Blink, your console shows: "Sketch uses 924 bytes (2%) of program storage space. Maximum is 32256 bytes. Global variables use 9 bytes (0%) of dynamic memory, leaving 2039 bytes for local variables. Maximum is 2048 bytes." (a) How many bytes of program space remain free? (b) Why is the maximum 32256 and not 32768? (c) A friend\'s much larger sketch reports 31000 bytes. Will it upload, and how much room is left?',
    givenValues: {
      'Blink size': '924 bytes',
      'Maximum program space': '32256 bytes',
      'Global variables': '9 bytes of 2048 bytes SRAM',
      'Friend\'s sketch': '31000 bytes',
    },
    stepByStepSolution: [
      'Step 1: Free program space for Blink = 32256 − 924 = 31332 bytes.',
      'Step 2: The missing bytes are the bootloader: 32768 (32 KB total flash) − 32256 (usable) = 512 bytes = 0.5 KB, permanently occupied by the bootloader programme.',
      'Step 3: Check the friend\'s sketch: 31000 < 32256, so yes, it fits and will upload.',
      'Step 4: Room left for the friend = 32256 − 31000 = 1256 bytes — it fits, but there is little space to grow; one more large library could push it over the limit, and the compiler would then refuse with a "not enough memory" error at Verify time, before anything reaches the board.',
      'Step 5: Read the RAM line the same way: 2048 − 9 = 2039 bytes of SRAM remain for local variables — the console even does this subtraction for you.',
    ],
    finalAnswer:
      'Free after Blink = 31332 bytes; maximum is 32256 because 512 bytes (0.5 KB) of the 32768-byte flash belong to the bootloader; a 31000-byte sketch fits with 1256 bytes to spare',
  },
  circuitDiagram: {
    title: 'Upload Path: Computer → USB → Bootloader → Flash',
    circuitId: 'ard-l04-upload-path',
    type: 'FLOWCHART',
    asciiDiagram: `  [ Computer: Arduino IDE 2 ]
        |  Verify = compile HERE only (nothing leaves the computer)
        |  Upload = compile + send
        v
  [ USB cable (must carry DATA, not charge-only) ]
        v
  [ ATmega16U2 USB bridge ] --serial pulses--> TX/RX LEDs flicker
        v
  [ Bootloader: 0.5 KB at top of flash — listens just after reset ]
        |  writes incoming bytes into flash
        v
  [ Your sketch in flash: 924 bytes of 32256 usable ]
        v
  [ Reset ends -> setup() runs once -> loop() repeats: L LED blinks ]`,
    schematicNodes: ['Computer (IDE 2)', 'USB Data Cable', 'ATmega16U2 Bridge', 'Bootloader (0.5 KB)', 'Flash (32256 B usable)', 'Pin 13 L LED'],
    diagramExplanation: {
      whatItRepresents: 'The complete journey of a sketch from text on a screen to a running programme inside the chip.',
      keyParts: ['IDE Verify/Upload buttons', 'USB bridge ATmega16U2', 'Bootloader', 'Flash memory', 'Built-in L LED on pin 13'],
      signalRelationships: 'Verify stops at the computer. Upload continues: serial bytes cross USB, the bootloader writes them to flash, then the chip resets into your sketch.',
      whatToNotice: 'The TX/RX flicker happens only during the transfer — it is the visible signature of bytes moving, not of your sketch running.',
      commonMistake: 'Believing Verify sends something to the board. It does not — a sketch can Verify perfectly while the board is unplugged.',
    },
  },
  visuals: [
    {
      id: 'ard-l04-v1',
      kind: 'DIAGRAM',
      placement: 'THEORY',
      title: 'Map of the Arduino IDE 2 window',
      caption:
        'A labelled map, not a screenshot: Verify tick and Upload arrow top-left, board and port selectors beside them, the editor in the middle, the console along the bottom where "924 bytes (2%)" appears, and the Serial Monitor icon top-right. Learn these five places and the IDE stops being a maze.',
      primary: true,
      diagramId: 'ard-d-ide-map',
    },
    {
      id: 'ard-l04-v2',
      kind: 'PROCESS',
      placement: 'MECHANISM',
      title: 'From keypress to blink: the upload flow',
      caption:
        'Write → Verify (compile on the computer) → Upload (USB serial) → bootloader writes flash → reset → setup() runs. The real compile lines are printed in the flow: 924 bytes (2%), maximum 32256 — the 512-byte difference from 32 KB is the bootloader itself.',
      diagramId: 'ard-p-upload-flow',
    },
    {
      id: 'ard-l04-v3',
      kind: 'PHOTO',
      placement: 'APPLICATION',
      title: 'The board end of the upload',
      caption:
        'Close-up of the USB-B plug seated in an Uno: this is where your compiled bytes enter the board. Beside pin 13 sits the amber L LED that Blink drives — when your upload succeeds, this is the LED that answers, one second on, one second off.',
      photo: {
        src: '/photos/ard-l04-usb-detail.jpg',
        alt: 'Close-up of the USB-B plug in an Arduino Uno: the amber L LED beside pin 13 is lit and the DIGITAL (PWM~) header labels are readable',
        fileName: 'Arduino Uno with USB-B and GPIO connection.jpg',
        credit: 'CarpeCarpe',
        license: 'CC BY 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by/4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Arduino_Uno_with_USB-B_and_GPIO_connection.jpg',
      },
    },
  ],
  practicalInterpretation: [
    'Verify is free and instant feedback: press it after every few lines you write. A sketch that does not compile can never upload, and the console\'s first red error line almost always names the real problem (a missing semicolon or brace is the usual suspect — Lesson 5 teaches that grammar).',
    'The size lines are a budget, not decoration: program space (32256 bytes) fills with code and libraries; dynamic memory (2048 bytes) fills with variables. Watching both from your very first sketch builds the habit that saves you when a project grows.',
    'TX/RX flicker + a fresh blink pattern = a healthy upload. No flicker at all usually means the computer never found the board: wrong port, or a charge-only cable that carries power but no data.',
  ],
  measurementProcedure: {
    tool: 'Arduino IDE 2 console + observation of the board LEDs',
    steps: [
      'Connect the Uno by USB data cable. Confirm the green ON LED lights (the board has power).',
      'In the IDE, select board = Arduino Uno and select the port that appeared on connecting.',
      'Open File > Examples > 01.Basics > Blink and press Verify. Read the console size lines.',
      'Press Upload. Watch the board: TX and RX should flicker during the transfer, then the board resets.',
      'Observe the amber L LED beside pin 13: it should settle into 1 second on, 1 second off.',
      'Time ten full blinks with a phone stopwatch as a sanity check on the two delay(1000) lines.',
    ],
    expectedReading:
      'COMPUTED/EXPECTED (not bench-tested): console reports "Sketch uses 924 bytes (2%) of program storage space. Maximum is 32256 bytes" with Arduino AVR core 1.8.8 (your exact bytes may differ slightly with the current core version); ten full on-off blink cycles take 10 × (1000 ms + 1000 ms) = 20.0 s, because each cycle is exactly the two delays in the sketch.',
    safetyPrecautions: [
      'USB power only for this lesson — do not connect the barrel jack or any external supply while learning the upload flow.',
      'If the board or cable feels hot or the computer reports a USB power fault, unplug immediately and inspect for shorted pins.',
    ],
  },
  simulationProcedure: {
    available: true,
    tool: 'Tinkercad Circuits (free web simulator) or the physical kit',
    steps: [
      'In Tinkercad Circuits, place an Arduino Uno and open its code editor.',
      'Paste the Blink sketch from this lesson\'s code card exactly as written.',
      'Start the simulation and watch the built-in LED on pin 13 blink 1 s on, 1 s off.',
      'Change both delay(1000) values to delay(250) in the simulator only, restart, and confirm the blink speeds up — proof the delays, not the board, set the rhythm.',
    ],
    expectedResult:
      'Simulated pin-13 LED blinks with a 2.0 s full period at delay(1000), and a 0.5 s full period at delay(250).',
    executionStatus: 'INSTRUCTIONS_ONLY',
    executionNotes:
      'Authoring-time verification: sketch compile-verified with arduino-cli (Arduino AVR core 1.8.8) and circuit behaviour validated by computational simulation — see the course build report. Not bench-tested.',
  },
  commonMisconceptions: [
    {
      misconception: 'Verify and Upload do the same thing, and the tick button also sends the sketch to the board.',
      scientificReality:
        'Verify only compiles on the computer — it works with the board unplugged. Upload compiles AND transfers the programme over USB into the chip\'s flash via the bootloader. Compilation errors are caught by Verify; connection errors (wrong port, charge-only cable) only appear at Upload.',
    },
    {
      misconception: 'The Uno has 32 KB for my sketch, so a 32500-byte sketch should fit.',
      scientificReality:
        'The chip has 32 KB (32768 bytes) of flash in total, but 0.5 KB (512 bytes) is permanently occupied by the bootloader. The compiler\'s own message states the real budget: "Maximum is 32256 bytes." A 32500-byte sketch exceeds it and will not upload.',
    },
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Upload fails and no port appears in the port menu at all',
      probableCause: 'Charge-only USB cable (power but no data lines), or the board is not recognised by the computer',
      diagnosticCheck: 'The green ON LED lights (power arrives) but no new port appears when you plug in. Try the cable with a phone: if it charges but never offers data transfer, it is charge-only.',
      remedy: 'Use a known USB data cable. On a genuine Uno the ATmega16U2 bridge needs no extra driver; on some clones a USB-chip driver may be needed first (see Lesson 3).',
    },
    {
      symptom: '"Error uploading" / programmer not responding, even though a port is listed',
      probableCause: 'Wrong board selected, or the selected port belongs to another device (for example a Bluetooth port)',
      diagnosticCheck: 'Check the board selector reads Arduino Uno. Unplug the board and watch which port disappears from the menu — that disappearing port is the Uno\'s.',
      remedy: 'Select Arduino Uno as the board and re-select the port that disappears/reappears with the board, then Upload again.',
    },
    {
      symptom: 'Upload reports success but the L LED does not blink once per second',
      probableCause: 'A different sketch is running (an older upload), or the board keeps resetting',
      diagnosticCheck: 'Re-open 01.Basics > Blink itself rather than a edited copy, Verify it (console should show about 924 bytes), and Upload again while watching TX/RX flicker.',
      remedy: 'Upload the untouched example; if the LED then blinks 1 s on / 1 s off, your earlier file — not the board — was the problem.',
    },
  ],
  hardwareApplication:
    'The Verify → Upload → observe loop is the working rhythm of all embedded development: firmware updates in washing machines, routers and cars reach their chips through exactly this pattern — compile on a powerful computer, transfer through a small resident bootloader, then run from flash.',
  practiceQuestions: [
    {
      id: 'q-ard-04-1',
      question: 'The console says "Maximum is 32256 bytes" even though the ATmega328P has 32 KB (32768 bytes) of flash. Where did the other 512 bytes go?',
      options: [
        'They are reserved for the Serial Monitor.',
        'They hold the bootloader — the small resident programme that receives uploads after reset.',
        'They are damaged memory the compiler avoids.',
        'They store your variables while the board is off.',
      ],
      correctOptionIndex: 1,
      explanation:
        '32768 − 32256 = 512 bytes = 0.5 KB. That space permanently holds the bootloader, which listens on the serial line just after reset and writes incoming sketches into the remaining flash.',
      hint: 'Subtract the two numbers and think about what must already live in flash before your first upload.',
    },
    {
      id: 'q-ard-04-2',
      question: 'You press Verify with the Uno unplugged and the sketch compiles with no errors. What does this prove — and what does it not prove?',
      options: [
        'It proves the sketch is already on the board.',
        'It proves nothing; Verify needs the board connected.',
        'It proves the code compiles for the Uno; it proves nothing about the cable, port or board, because Verify never talks to the board.',
        'It proves the bootloader is working.',
      ],
      correctOptionIndex: 2,
      explanation:
        'Verify is a compile on the computer only. Connection problems — wrong port, wrong board selection, charge-only cable — can only show up when you press Upload.',
      hint: 'Which button actually sends anything down the USB cable?',
    },
  ],
  masteryCheck: {
    prompt:
      'From a freshly installed IDE, talk a complete beginner through reaching a blinking L LED: every selection they must make, what Verify and Upload each do, how they should read the console size lines (including why the maximum is 32256 bytes), and the first two things to check if the upload fails.',
    rubricCriteria: [
      'Names board = Arduino Uno and port selection, and explains how to identify the Uno\'s port (it disappears when unplugged).',
      'Distinguishes Verify (compile on the computer only) from Upload (compile + USB transfer + bootloader writes flash + run).',
      'Explains 32256 = 32768 − 512, i.e. total flash minus the 0.5 KB bootloader, and reads "924 bytes (2%)" as the compiled size of Blink (with the core-version caveat).',
      'Gives the first failure checks: charge-only cable / no port, and wrong board or wrong port selected.',
    ],
  },
  sources: [
    {
      id: 'src-ard4-uno-docs',
      type: 'WEB',
      title: 'Arduino Uno Rev3 — official hardware documentation (flash 32 KB, bootloader, LED_BUILTIN pin 13)',
      referenceOrUrl: 'https://docs.arduino.cc/hardware/uno-rev3',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
    {
      id: 'src-ard4-compile-output',
      type: 'WEB',
      title: 'Real compile output for the built-in Blink, Arduino AVR core 1.8.8: "Sketch uses 924 bytes (2%) of program storage space. Maximum is 32256 bytes" (coordinator compile, 2026-11-20)',
      referenceOrUrl: 'https://docs.arduino.cc/software/ide-v2',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
  ],
  bookReferences: [],
  relatedLessonIds: ['ard-sketch-anatomy'],
  punjabiSummary:
    'Arduino IDE ਇੰਸਟਾਲ ਕਰਨਾ ਅਤੇ ਪਹਿਲਾ Upload: IDE 2 ਵਿੱਚ ਪਹਿਲਾਂ Board (Arduino Uno) ਅਤੇ Port ਸਹੀ ਚੁਣੋ। Verify (✓) ਸਿਰਫ਼ computer ’ਤੇ code compile ਕਰਦਾ ਹੈ, ਜਦਕਿ Upload (→) code ਨੂੰ USB ਰਾਹੀਂ board ਵਿੱਚ ਭੇਜਦਾ ਹੈ। Bootloader flash ਦੇ ਉੱਪਰਲੇ 0.5 KB ਵਿੱਚ ਰਹਿੰਦਾ ਹੈ, ਇਸ ਲਈ sketch ਲਈ 32256 bytes ਬਚਦੇ ਹਨ — Blink ਸਿਰਫ਼ 924 bytes (2%) ਲੈਂਦਾ ਹੈ। Upload ਵੇਲੇ TX/RX LEDs ਝਪਕਦੀਆਂ ਹਨ ਅਤੇ ਫਿਰ pin 13 ਵਾਲੀ L LED ਹਰ second blink ਕਰਨ ਲੱਗਦੀ ਹੈ।',
  codeExamples: [
    {
      id: 'ard-l04-ex1',
      title: 'Blink — the built-in example',
      code: `// Blink — turns the built-in LED (pin 13) on and off once per second.
// Based on the example that ships with the Arduino IDE (File > Examples > 01.Basics > Blink).

void setup() {
  pinMode(LED_BUILTIN, OUTPUT);   // LED_BUILTIN is pin 13 on the Uno
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);  // LED on (pin at 5 V)
  delay(1000);                      // wait 1000 ms = 1 second
  digitalWrite(LED_BUILTIN, LOW);   // LED off (pin at 0 V)
  delay(1000);                      // wait 1 second
}`,
      explanation:
        'The exact example at File > Examples > 01.Basics > Blink. It drives the built-in LED on pin 13 — no wiring needed — which is why it is the perfect first upload: if this blinks, your whole IDE → USB → bootloader chain works. Lesson 5 takes this same shape apart line by line.',
      lineNotes: [
        { line: 'void setup() {', note: 'Runs once after upload and reset: the home for one-time setup.' },
        { line: 'pinMode(LED_BUILTIN, OUTPUT);   // LED_BUILTIN is pin 13 on the Uno', note: 'LED_BUILTIN is a ready-made name for pin 13 on the Uno. pinMode claims it as an output.' },
        { line: 'void loop() {', note: 'Runs next, and repeats forever — that repetition is the blink.' },
        { line: 'digitalWrite(LED_BUILTIN, HIGH);  // LED on (pin at 5 V)', note: 'HIGH = pin at 5 V: the built-in L LED lights.' },
        { line: 'delay(1000);                      // wait 1000 ms = 1 second', note: 'Pauses the whole sketch for 1000 ms = 1 second, holding the LED on.' },
        { line: 'digitalWrite(LED_BUILTIN, LOW);   // LED off (pin at 0 V)', note: 'LOW = pin at 0 V: the LED goes dark.' },
        { line: 'delay(1000);                      // wait 1 second', note: 'One second dark, then loop() restarts: 1 s on + 1 s off, forever. Compiled size: 924 bytes (2%) of 32256.' },
      ],
    },
  ],
};
