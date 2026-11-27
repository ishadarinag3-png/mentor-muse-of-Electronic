import type { ArduinoLesson } from '../../codeExampleTypes';

/**
 * Arduino Lesson 18 — Upload Troubleshooting & Survival Guide.
 * Facts ONLY from the build brief: genuine Uno bridge = ATmega16U2
 * (ttyACM on Linux / COM on Windows); most clones = WCH CH340
 * (ttyUSB; driver needed on Windows/macOS; Linux drivers in-kernel,
 * user must be in the dialout group); a charge-only USB cable has no
 * data wires; the bootloader listens on D0/D1 for a short window
 * after reset; Uno uploads run at 115200 baud (≈ 10 bits per byte);
 * Nano-format clones often need "ATmega328P (Old Bootloader)". Error
 * strings are the real avrdude canon, quoted verbatim. Sketch
 * S22_UploadCheck compiled with arduino-cli for arduino:avr:uno
 * (2318 B flash, 256 B globals); its raw transfer at 115200 baud is
 * ≈ 0.20 s, real uploads take a few seconds. There is no learner
 * circuit in this lesson — it passed the Circuit-Test Gate by
 * scrutiny. Nothing here is bench-tested; expected results are
 * COMPUTED from the baud rate and the compiled sketch.
 */
export const LESSON_ARD_18_UPLOAD_TROUBLESHOOTING: ArduinoLesson = {
  id: 'ard-upload-troubleshooting',
  stageId: 'STAGE_4_ARDUINO',
  chapterId: 'ch-13-arduino',
  level: 'LEVEL_4_SYSTEMS',
  depthClassification: 'FOUNDATION',
  moduleTitle: 'Module 8: Arduino & Microcontroller Projects',
  title: 'Upload Troubleshooting & Survival Guide',
  shortDescription:
    'The arduino upload error survival guide: what to do when avrdude says stk500_getsync() not in sync resp=0x00, when the port simply does not exist, or when a Nano clone refuses every upload. Trace the whole upload path — PC, USB data cable, bridge chip (ATmega16U2 on a genuine Uno, CH340 on most clones), UART on D0/D1, bootloader, flash — find which link is broken from the exact error text, and prove the fix with the upload check sketch that prints "Upload check OK".',
  estimatedMinutes: 45,
  learningObjectives: [
    'Draw the upload path from memory — IDE → USB cable → bridge chip (ATmega16U2 genuine / CH340 clone) → UART on D0/D1 → bootloader → flash — and name the failure that each link produces when it breaks.',
    'Read the avrdude error canon accurately: stk500_getsync() not in sync resp=0x00, stk500_recv() programmer is not responding, ser_open() can\'t open device, and the port that is simply absent — and match each to its short list of causes.',
    'Apply the cause list in order: charge-only cable, missing CH340 driver, wrong board or port selected, something wired to D0/D1, Nano clones needing "ATmega328P (Old Bootloader)", and Linux users missing from the dialout group.',
    'Estimate an upload\'s raw transfer time from the baud rate (115200 baud ≈ 10 bits per byte, so the 2318-byte check sketch needs ≈ 0.20 s on the wire) and explain why a real upload still takes a few seconds.',
  ],
  prerequisites: ['ard-ide-first-upload'],
  whyItMatters:
    'Every Arduino user — beginner or professional — eventually stares at an orange avrdude error while a board that worked yesterday refuses to upload. What separates the calm from the stuck is not luck; it is knowing that an upload is a chain of six links, that each link fails with a recognisable signature, and that the error text is a diagnosis rather than an insult. This lesson turns the four classic failures into a checklist you work in order, and gives you the check sketch that proves the whole chain healthy again. It is the lesson that makes all the other seventeen lessons usable on a bad day.',
  intuitionAnalogy:
    'Think of an upload as a parcel passed hand to hand down a corridor of six people. The IDE packs the parcel (compiles). The USB cable is the corridor itself — and a charge-only cable is a corridor with no floor: it carries power, so the board lights up and looks alive, but no parcel can cross because the data wires were never fitted. The bridge chip is the doorman who converts USB into the board\'s serial language. D0/D1 are the doorway into the chip\'s room — block them with your own wiring and the parcel cannot get in. The bootloader is the clerk who is only at his desk for a short moment after the reset bell rings. Flash is the shelf he files the parcel on. When delivery fails, you do not shout at the corridor in general — you ask which pair of hands dropped it, and each error message is one of them answering.',
  microscopicPhysics:
    'Nothing here is magic; it is voltages on two wires. The bridge chip — an ATmega16U2 on a genuine Uno, a WCH CH340 on most clones — turns USB frames into a plain UART signal on the ATmega328P\'s RX/TX pins, D0 and D1, at 115200 baud for Uno uploads: each bit lasts about 8.68 µs, and with start and stop bits a byte costs about 10 bit-times on the wire. The bootloader is a small resident programme that listens on that UART for a short window after reset; if the IDE\'s synchronisation bytes arrive in that window it writes the incoming programme into flash, byte by byte, and verifies it. That physics explains the whole error canon: if nothing electrical answers (a cable with no data wires, a dead driver, the wrong port), the synchronisation gets silence — resp=0x00. If something else is wired to D0/D1, it loads and garbles the very line the bootloader is listening on. And a charge-only cable is not a broken cable — it is a cable manufactured with only the power pair, so the board powers perfectly while being, for data, simply not connected.',
  formalDefinition:
    'Uploading is the transfer of a compiled sketch from the IDE over USB serial to the ATmega328P\'s bootloader, which writes it into flash. The path is: IDE (compile) → USB data cable → USB-to-serial bridge (ATmega16U2 on genuine Uno boards, appearing as ttyACM on Linux or a COM port on Windows; CH340 on most clones, appearing as ttyUSB and requiring the WCH driver on Windows/macOS) → hardware UART on D0 (RX) / D1 (TX) at 115200 baud → bootloader, listening briefly after reset → flash memory. Each stage has a characteristic failure: no port (cable or driver), ser_open() can\'t open device (port busy, wrong, or permission — on Linux the user must be in the dialout group), stk500_getsync() not in sync resp=0x00 (no intelligible reply: wrong board/port, D0/D1 loaded, or a bootloader variant mismatch such as a Nano clone needing the Old Bootloader setting).',
  coreTheory:
    'One chain, four failures, one proof. (1) THE CHAIN (see the upload-flow process diagram — it is this lesson\'s primary visual): you press Upload; the IDE compiles; bytes cross a USB cable that must actually contain data wires; the bridge chip translates USB into UART on D0/D1; the bootloader, woken by the reset the IDE triggers, listens for its short window and writes flash; the new sketch runs. Linux names the genuine board\'s port ttyACM and a CH340 clone\'s ttyUSB; Windows shows a COM port for both. Linux carries both drivers in-kernel — but the user must belong to the dialout group to be allowed to open the port. (2) THE ERROR CANON, read as diagnoses. Port simply absent: the computer never saw a serial device at all — suspect the charge-only cable first (board powered, no data pair), then the missing CH340 driver on a clone under Windows/macOS. "avrdude: stk500_getsync() attempt 1 of 10: not in sync: resp=0x00": bytes went out (or tried to) and nothing intelligible came back — wrong board or port selected, something wired to D0/D1 fighting the bootloader, or a Nano-format clone whose old bootloader speaks at different expectations until you choose Tools → Processor → "ATmega328P (Old Bootloader)". "stk500_recv(): programmer is not responding": the conversation never even started — the board is not resetting into its bootloader or the selected port leads nowhere. "ser_open(): can\'t open device": the IDE cannot even claim the port — it is busy (another programme or Monitor holding it), gone, or permission-denied (dialout, on Linux). (3) THE WORKING ORDER: cable → driver/port exists → board and port selection → D0/D1 empty → bootloader variant → permissions. Cheapest and commonest first; change ONE thing at a time so the fix teaches you the cause. (4) THE PROOF (worked example): the check sketch S22 is deliberately tiny and loud — it prints "Upload check OK: board, port and cable all work." once, then counts forever while blinking the built-in LED. If it uploads AND that text appears in the Serial Monitor at 9600 baud, every link in the chain — selection, port, cable, driver, bootloader, flash, and the serial return path — is proven working in one shot. Note the two different speeds in play and never confuse them: uploads run at 115200 baud; the sketch\'s own Serial conversation runs at the 9600 baud its Serial.begin(9600) sets.',
  mathematicalModel: [
    {
      id: 'eq-ard18-transfer-time',
      name: 'Raw Upload Transfer Time at 115200 Baud',
      latex: 'T = \\frac{N \\times 10}{115200} = \\frac{2318 \\times 10}{115200} \\approx 0.20\\ \\text{s}',
      plain: 'Transfer time = bytes × ~10 bits per byte ÷ baud rate; the 2318-byte check sketch crosses the wire in about 0.20 s of raw data time',
      variables: [
        { symbol: 'N', meaning: 'Compiled sketch size in bytes — S22_UploadCheck compiled to 2318 B (7% of the Uno\'s program space)', unit: 'Bytes (2318 B)' },
        { symbol: '10', meaning: 'Approximate wire cost of one byte at this baud: 8 data bits plus start and stop framing', unit: 'Bits per byte (≈ 10)' },
        { symbol: 'T', meaning: 'Raw data time on the wire only — protocol exchanges and verify passes come on top of this', unit: 'Seconds (≈ 0.20 s)' },
      ],
      workedSubstitution:
        'T = (2318 bytes × 10 bits/byte) / 115200 bits per second = 23180 / 115200 ≈ 0.201 s ≈ 0.20 s. That is the floor, not the experience: a real upload also pays for the reset-and-listen handshake, the programming protocol\'s command exchanges, and a verify pass that reads the flash back — which is why the same upload honestly takes a few seconds.',
      result: 'Raw wire time ≈ 0.20 s; a real, verified upload takes a few seconds',
    },
    {
      id: 'eq-ard18-bit-time',
      name: 'Bit Time and Byte Time at 115200 Baud',
      latex: 't_{\\text{bit}} = \\frac{1}{115200} \\approx 8.68\\ \\mu\\text{s} \\qquad t_{\\text{byte}} \\approx 10 \\times 8.68 \\approx 86.8\\ \\mu\\text{s}',
      plain: 'One bit lasts 1/115200 s ≈ 8.68 µs; one framed byte (about 10 bits) lasts about 86.8 µs on the upload wire',
      variables: [
        { symbol: 't_{\\text{bit}}', meaning: 'Duration of a single bit at the Uno\'s upload baud rate of 115200', unit: 'Microseconds (≈ 8.68 µs)' },
        { symbol: 't_{\\text{byte}}', meaning: 'Duration of one byte including its start/stop framing — the unit the transfer-time estimate is built from', unit: 'Microseconds (≈ 86.8 µs)' },
      ],
      workedSubstitution:
        't_bit = 1 / 115200 s = 0.00000868 s ≈ 8.68 µs. Multiply by the ≈ 10 bit-times a framed byte occupies: t_byte ≈ 86.8 µs. Cross-check the first equation with it: 2318 bytes × 86.8 µs ≈ 201,000 µs ≈ 0.20 s — the same answer by both routes, as it must be.',
      result: 'Bit ≈ 8.68 µs, byte ≈ 86.8 µs at 115200 baud — consistent with the ≈ 0.20 s transfer estimate',
    },
  ],
  derivationSteps: [
    'Start from the one number the IDE fixes for the Uno: uploads run at 115200 baud — 115200 bit-times per second on the D0/D1 UART, set by the bridge and bootloader, not by your sketch\'s Serial.begin().',
    'Invert it for the bit time: 1 / 115200 s ≈ 8.68 µs per bit. A UART byte is never just its 8 data bits — start and stop framing brings the wire cost to about 10 bits, so one byte occupies ≈ 86.8 µs.',
    'Scale to a real sketch: S22 compiled to 2318 B, so the raw payload needs 2318 × 10 = 23180 bit-times, and 23180 / 115200 ≈ 0.20 s of pure data time.',
    'Add back what the model deliberately left out — the reset, the bootloader handshake, programming commands and the verify read-back — and the honest expectation lands where experience says: a few seconds per upload. The estimate\'s job is to expose absurdity (an "upload" stuck for a minute is not slow, it is broken), not to promise 0.20 s.',
    'Separate the two serial speeds once and for all: 115200 baud is the upload conversation between IDE and bootloader; 9600 baud is S22\'s own Serial.begin(9600) conversation with the Monitor afterwards. A Monitor set to the wrong one of these garbles text without anything being broken.',
  ],
  assumptions: [
    'The ≈ 10 bits per byte figure is the standard UART framing approximation (8 data bits + start + stop) used by the brief\'s transfer model; real protocol overhead is accounted for separately and qualitatively, exactly as the model states.',
    'Port names and driver behaviour are stated for the common cases in the brief: genuine Uno (ATmega16U2; ttyACM on Linux, COM on Windows) and CH340 clones (ttyUSB; WCH driver on Windows/macOS; in-kernel on Linux with the dialout group requirement). Individual systems vary in port numbering, never in the diagnostic order.',
    'There is no learner circuit in this lesson: it passed the Circuit-Test Gate by scrutiny, and all expectations are COMPUTED from the baud rate and the compiled sketch — not bench-tested.',
  ],
  workedExample: {
    problemStatement:
      'A Nano-format clone board fails every upload with "avrdude: stk500_getsync() attempt 1 of 10: not in sync: resp=0x00". Work the lesson\'s diagnosis in order and get the check sketch S22 running, proving the chain at each step.',
    givenValues: {
      'Error (verbatim)': 'avrdude: stk500_getsync() attempt 1 of 10: not in sync: resp=0x00',
      'Board': 'Nano-format clone (CH340 bridge, old bootloader fitted)',
      'Check sketch': 'S22_UploadCheck — 2318 B compiled; prints "Upload check OK" then counts at 9600 baud',
    },
    stepByStepSolution: [
      'Step 1 — Read the error before touching anything: getsync with resp=0x00 means the IDE\'s synchronisation bytes met silence. The board may be perfectly healthy; something in the chain is not delivering or not answering. Work the chain in order: cable, driver/port, selection, D0/D1, bootloader variant.',
      'Step 2 — Cable: the board lights up, which proves only power. The cable in use turns out to be a charge-only cable — no data wires at all — so no port can exist and nothing can answer. Swap in a known data cable: a port now appears (ttyUSB for this CH340 clone). One link repaired, and the upload gets further — but still ends in resp=0x00.',
      'Step 3 — Driver, selection, D0/D1: on this machine the CH340 port is present, so the driver is working; the board selection is checked (Nano) and the new port is selected; nothing is wired to D0/D1, so the bootloader\'s doorway is clear. Three more links cleared without changing them — that is what a checklist is for.',
      'Step 4 — Bootloader variant: this Nano clone carries the OLD bootloader, the known clone trait. Set Tools → Processor → "ATmega328P (Old Bootloader)" and upload again: the synchronisation now answers, the 2318 bytes cross (≈ 0.20 s of raw wire time inside a few seconds of real, verified upload), and the write completes.',
      'Step 5 — Prove the whole chain, not just the write: open the Serial Monitor at 9600 baud. It prints "Upload check OK: board, port and cable all work." and then "Running, second N" lines while the built-in LED blinks. Upload path AND serial return path both demonstrated — the diagnosis is closed, and the cause is recorded: charge-only cable first, old bootloader second.',
    ],
    finalAnswer: 'Two stacked causes, found in chain order: a charge-only cable (no data wires, no port) and then the Nano clone\'s old bootloader (fixed by the "ATmega328P (Old Bootloader)" processor setting). S22 uploads and prints "Upload check OK" — board, port, cable, driver and bootloader all proven',
  },
  circuitDiagram: {
    title: 'The Upload Path: PC → USB Data Cable → Bridge Chip → D0/D1 UART → Bootloader → Flash',
    circuitId: 'ard-l18-upload-path',
    type: 'BLOCK',
    asciiDiagram: `  PC (Arduino IDE) --compile--> machine code (S22: 2318 bytes)
        |
        |  USB cable - MUST contain data wires
        |  (a charge-only cable powers the board and stops there)
        v
  Bridge chip: ATmega16U2 (genuine Uno) / CH340 (most clones)
        |  UART at 115200 baud, about 10 bits per byte
        v
  ATmega328P pins D0 (RX) / D1 (TX)  <-- keep these FREE to upload
        |
        v
  Bootloader (listens briefly after reset) --> writes FLASH
        |
        v
  Your sketch runs.  S22 raw wire time: 2318 x 10 / 115200 = 0.20 s.`,
    schematicNodes: ['PC + Arduino IDE (compile, then avrdude)', 'USB data cable (charge-only cables end the chain)', 'Bridge chip: ATmega16U2 (genuine) / CH340 (clones)', 'UART on D0/D1 at 115200 baud', 'Bootloader listening after reset', 'Flash memory (S22: 2318 B written and verified)'],
    diagramExplanation: {
      whatItRepresents: 'Not a circuit you build but the path every upload travels: six links in series, each with its own failure signature. The lesson\'s whole method is locating the broken link from the error text.',
      keyParts: ['IDE + avrdude on the PC', 'USB cable with data wires', 'Bridge chip (ATmega16U2 or CH340)', 'D0/D1 UART pins — the bootloader\'s doorway', 'Bootloader and flash on the ATmega328P'],
      signalRelationships: 'One serial conversation flows down the whole path: USB frames to the bridge, UART bytes at 115200 baud across D0/D1, flash writes inside the chip. Break any single hop and the conversation fails — but it fails AT that hop, which is what the error canon reports.',
      whatToNotice: 'D0/D1 appear twice in your Arduino life: they are the Serial pins of Lesson 10 AND the upload doorway. Anything you wire to them shares the bootloader\'s line — the reason "it uploaded fine before I added the circuit" is a classic.',
      commonMistake: 'Treating a powered board as a connected board: a charge-only cable lights the power LED and runs the old sketch happily while being physically incapable of carrying an upload. Power is one pair of wires; data is another; the cable must contain both.',
    },
  },
  visuals: [
    {
      id: 'ard-l18-v3',
      kind: 'PHOTO',
      placement: 'INTRO',
      title: 'The CH340G bridge chip, close up — the clone board\'s doorman',
      caption:
        'A close-up photograph of the chip that makes most clone boards work: the WCH CH340G USB-to-serial bridge (marked on its package, top) with the silver 12 MHz crystal beside it — the two parts that decide whether your computer sees a port at all. If this chip has no driver, no port appears and no upload can start. Photo: Retired electrician, Wikimedia Commons, CC0 — https://commons.wikimedia.org/wiki/File:Noname_clone_of_Arduino_Uno_-_CH340G_USB_controller.jpg',
      photo: {
        src: '/photos/ard-l18-clone.jpg',
        alt: 'Close-up photograph of a WCH CH340G USB-to-serial bridge chip and a silver 12 megahertz crystal on a blue Arduino Uno clone board',
        fileName: 'Noname clone of Arduino Uno - CH340G USB controller.jpg',
        credit: 'Retired electrician',
        license: 'CC0',
        licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Noname_clone_of_Arduino_Uno_-_CH340G_USB_controller.jpg',
      },
    },
    {
      id: 'ard-l18-v1',
      kind: 'PROCESS',
      placement: 'THEORY',
      title: 'The upload flow, with the failure at each stage marked',
      caption:
        'The six-stage upload flow — Write, Compile, USB cable, bridge chip, D0/D1, bootloader, flash — with the classic failure pinned to the stage that causes it: wrong board at Compile, charge-only cable at USB, missing driver at the bridge, a loaded doorway at D0/D1, the old-bootloader setting at the bootloader. The transfer panel carries the maths: 115200 baud, ≈ 10 bits per byte, S22\'s 2318 bytes ≈ 0.20 s raw.',
      primary: true,
      diagramId: 'ard-p-upload-troubleshooting',
    },
    {
      id: 'ard-l18-v2',
      kind: 'DIAGRAM',
      placement: 'MECHANISM',
      title: 'The USB-serial path drawn as wiring',
      caption:
        'The same chain drawn as a wiring path from PC to flash: USB port, data cable, the bridge chip (ATmega16U2 on a genuine Uno appearing as ttyACM/COM, CH340 on clones appearing as ttyUSB), the UART crossing onto D0/D1, and into the bootloader\'s flash — with the standing callout: keep D0/D1 free while uploading. There is no learner circuit to photograph in this lesson, so the one real photograph is the close-up of the CH340G bridge chip at the top — the part that decides whether a clone board shows a port at all.',
      diagramId: 'ard-d-usb-serial-path',
    },
  ],
  practicalInterpretation: [
    'Error text is data: quote it exactly when you search or ask for help. "It won\'t upload" has a hundred causes; "stk500_getsync() attempt 1 of 10: not in sync: resp=0x00 on a Nano clone" has about four, and this lesson lists them.',
    'Work the chain cheapest-first and change one thing at a time: cables and selections cost nothing and cause most failures; the fix you find teaches you the cause only if you did not change three things at once.',
    'Keep a known-good data cable and the tiny check sketch as your bench standard: swapping in one proven link at a time is how professionals isolate a bad one — the same substitution method as swapping a suspect component.',
    'A clone board needing the Old Bootloader setting is not a faulty board: it is a variant with a different resident clerk. Knowing your exact board — chip, bridge, bootloader — is part of owning it, and Lesson 3\'s board guide is where that habit starts.',
  ],
  measurementProcedure: {
    tool: 'Arduino IDE + Serial Monitor at 9600 baud',
    steps: [
      'Connect the board with a cable you trust to carry data. In the IDE, select your exact board and the port that appeared when you plugged in (ttyACM or ttyUSB on Linux, a COM port on Windows).',
      'Upload the check sketch S22. Expect the console to report its size — 2318 bytes — and a completed write; the whole event should take a few seconds (raw wire time for the payload is only ≈ 0.20 s; the rest is handshake and verify).',
      'Open the Serial Monitor and set it to 9600 baud — the sketch\'s speed, not the upload speed. Expect "Upload check OK: board, port and cable all work." followed by "Running, second 1", "Running, second 2", and so on.',
      'Watch the built-in LED at the same time: it blinks 250 ms on, 250 ms off, and the counter line advances about once per second (two blink halves per count). Text and blink agreeing means the sketch is truly running, not echoed.',
      'If the upload fails, do not re-click Upload repeatedly: copy the exact error line, find it in this lesson\'s troubleshooting matrix, fix that one link, and try again.',
    ],
    expectedReading:
      'COMPUTED expectations (not bench-tested): S22 compiles to 2318 B flash (7%) and 256 B globals (12%); raw transfer ≈ 0.20 s at 115200 baud inside a real upload of a few seconds; after upload, one "Upload check OK: board, port and cable all work." line, then "Running, second N" lines at about 1 s intervals with the built-in LED blinking at 250 ms on / 250 ms off.',
    safetyPrecautions: [
      'Everything here is low-voltage USB work: the risks are to data and patience, not people. Still, unplug the board before moving any wire on D0/D1, and never troubleshoot an upload while the board is also connected to an external circuit you have not checked.',
      'Download drivers only from the chip maker (WCH for the CH340) — driver installers from random sites are a classic malware route, and the lesson\'s sources list the maker directly.',
    ],
  },
  simulationProcedure: {
    available: true,
    tool: 'The physical board and IDE (the upload itself is the experiment — no circuit simulator applies)',
    steps: [
      'Be honest about the tool first: there is no circuit to simulate in this lesson — it passed its Circuit-Test Gate by scrutiny — so the rehearsal is the diagnosis drill itself, run on the real chain.',
      'With a working setup, upload S22 and save a copy of the successful console output and the "Upload check OK" Monitor lines: this is your known-good reference for every future failure.',
      'Rehearse each failure safely, one at a time, and read its error before fixing it: select the wrong port deliberately; then (if you have one) try a charge-only cable and watch the port vanish; then select the wrong processor variant on a clone. Recognising each signature once, on purpose, is the training.',
      'Restore the correct settings, upload S22 a final time, and confirm the Monitor proof lines return — ending, as every troubleshooting session should, on a demonstrated working chain.',
    ],
    expectedResult:
      'Each rehearsed failure produces its canon error (absent port, getsync resp=0x00, or a port that will not open), each is matched to its link in the chain, and the session ends with S22 uploading and printing "Upload check OK" on the corrected setup.',
    executionStatus: 'INSTRUCTIONS_ONLY',
    executionNotes:
      'Authoring-time verification: sketch S22_UploadCheck compile-verified with arduino-cli (Arduino AVR core 1.8.8) — 2318 B flash (7%), 256 B globals (12%) — and the transfer estimate computed from the 115200 baud upload rate. There is no learner circuit in this lesson, so no circuit simulator was executed; the lesson passed the Circuit-Test Gate by scrutiny. Not bench-tested.',
  },
  commonMisconceptions: [
    {
      misconception: 'resp=0x00 means the board is dead and must be replaced.',
      scientificReality:
        'resp=0x00 means the synchronisation attempt heard silence — a chain symptom, not a death certificate. Its canon of causes is short and mostly free to fix: a charge-only cable, a missing CH340 driver, the wrong board or port, something wired to D0/D1, or a Nano clone waiting for the Old Bootloader setting. Boards that pass S22 after one of those fixes were never broken.',
    },
    {
      misconception: 'Any USB cable that fits will upload — the board lights up, so it is connected.',
      scientificReality:
        'A charge-only cable contains only the power pair: the board powers, the power LED lights, the old sketch even runs — and no data wire exists for an upload or a port to appear on. "Powered" and "connected" are different wires in the same plug. Keep one cable you have proven carries data, and suspect every unproven cable first.',
    },
    {
      misconception: 'Reinstalling the IDE is the fix for upload errors.',
      scientificReality:
        'The IDE is rarely the broken link. The canon lives below it: cable, driver, port selection, D0/D1 loading, bootloader variant, OS permissions (the Linux dialout group). Reinstalling changes none of those — it only costs time and settings. Read the error, find its link, fix that.',
    },
    {
      misconception: 'A clone that needs "Old Bootloader" is a defective clone.',
      scientificReality:
        'Many Nano-format clones ship with the older bootloader as a legitimate variant; the IDE simply has to be told, via Tools → Processor → "ATmega328P (Old Bootloader)". The board, its CH340 bridge and its chip are all healthy — the setting aligns the IDE\'s expectations with the resident bootloader\'s timing.',
    },
    {
      misconception: 'Wiring to D0/D1 is fine because uploads worked before the circuit was added "most of the time".',
      scientificReality:
        'D0/D1 are the bootloader\'s own line. A circuit hanging on them loads the UART and can swallow or corrupt the synchronisation — intermittently, which is worse than always, because it teaches you to distrust everything. The rule is absolute and simple: while uploading and using Serial, D0/D1 stay empty.',
    },
  ],
  troubleshootingMatrix: [
    {
      symptom: 'No port appears at all when the board is plugged in',
      probableCause: 'Charge-only USB cable (no data wires), or the CH340 driver missing for a clone board on Windows/macOS',
      diagnosticCheck: 'Watch the port list while unplugging and replugging: a data connection announces a new port (ttyACM/ttyUSB/COM). Note whether the board\'s power LED lights — power without a port is the charge-only cable\'s signature.',
      remedy: 'Swap in a proven data cable first. If the port still never appears for a CH340 clone on Windows/macOS, install the WCH CH340 driver from the maker (wch-ic.com) and replug. On Linux both drivers are in-kernel — if the port exists but will not open, see the ser_open row.',
    },
    {
      symptom: 'avrdude: stk500_getsync() attempt 1 of 10: not in sync: resp=0x00',
      probableCause: 'Silence where the bootloader\'s reply should be: wrong board or port selected, something wired to D0/D1, or a Nano clone whose old bootloader needs its processor setting',
      diagnosticCheck: 'Confirm the exact board and the port that appeared on plug-in. Unplug and inspect D0/D1 — they must be empty. Identify the board honestly: is it a Nano-format clone?',
      remedy: 'Select the correct board and port; remove anything on D0/D1 and retry; for a Nano clone set Tools → Processor → "ATmega328P (Old Bootloader)". Then prove the chain with S22.',
    },
    {
      symptom: 'stk500_recv(): programmer is not responding',
      probableCause: 'The conversation never started: the board is not resetting into its bootloader window, or the selected port leads to nothing that can answer',
      diagnosticCheck: 'Check that the selected port is the one that appeared when THIS board was plugged in (unplug/replug and watch it come and go), and that the cable is a data cable — try the cable and port combination with S22 as the smallest possible test.',
      remedy: 'Reselect the live port, use a proven data cable, and press Upload again so the IDE triggers the reset into the bootloader window; on a clone, confirm the bootloader-variant setting matches the board.',
    },
    {
      symptom: 'ser_open(): can\'t open device',
      probableCause: 'The port exists but cannot be claimed: another programme (or a stuck Monitor) holds it, the port name is stale, or — on Linux — the user is not in the dialout group',
      diagnosticCheck: 'Close other serial programmes and extra Monitor windows. On Linux, check group membership for dialout; a permission refusal on an existing ttyUSB/ttyACM port is the dialout signature.',
      remedy: 'Free the port and retry. On Linux, add your user to the dialout group and log out and back in so the membership takes effect.',
    },
    {
      symptom: 'Upload succeeds, but the Serial Monitor shows nothing — or gibberish — for the check sketch',
      probableCause: 'The Monitor is set to the wrong baud: S22 speaks at its Serial.begin(9600), while 115200 is only the upload speed — the two are routinely confused',
      diagnosticCheck: 'Read the Monitor\'s baud selector and compare it with the sketch\'s Serial.begin line: they must match exactly (9600 for S22).',
      remedy: 'Set the Monitor to 9600 baud: the "Upload check OK" line and the counting lines appear cleanly. No re-upload is needed — the sketch was running all along.',
    },
  ],
  hardwareApplication:
    'This is the daily reality of every embedded workshop, repair bench and production line: boards arrive as genuine and clone variants, cables of unknown parentage circulate, and the person who can read an avrdude line and walk a chain in order is the person whose production never stops. The same discipline — identify the path, name each link\'s failure signature, substitute proven links, prove the chain end to end — is professional fault-finding in miniature, and it transfers to every serial device you will ever service.',
  practiceQuestions: [
    {
      id: 'q-ard-18-1',
      question: 'A clone Nano shows "stk500_getsync() attempt 1 of 10: not in sync: resp=0x00". The cable is a proven data cable, the port appears, and D0/D1 are empty. What is the next fix to try?',
      options: [
        'Replace the board — resp=0x00 means the chip is dead.',
        'Set Tools → Processor → "ATmega328P (Old Bootloader)" — Nano-format clones commonly carry the old bootloader, and the IDE must be told.',
        'Reinstall the Arduino IDE.',
        'Move the circuit onto D0 and D1 so the bootloader can find it.',
      ],
      correctOptionIndex: 1,
      explanation:
        'With cable, port and D0/D1 already cleared, the remaining classic cause for a Nano clone is the bootloader variant: many ship with the old bootloader, and uploading only synchronises once the IDE\'s processor setting matches it. resp=0x00 reports silence from the chain, not a dead chip — the worked example\'s board ran S22 immediately after this setting changed.',
      hint: 'Work the chain in order — which link is left after cable, driver, selection and D0/D1?',
    },
    {
      id: 'q-ard-18-2',
      question: 'The check sketch is 2318 bytes and Uno uploads run at 115200 baud (≈ 10 bits per byte on the wire). What is the raw transfer time, and why does the real upload take longer?',
      options: [
        '2318 / 115200 ≈ 0.02 s, and the rest is the computer being slow.',
        '2318 × 10 / 115200 ≈ 0.20 s raw; the real few seconds add the reset-and-listen handshake, the programming protocol exchanges and the verify read-back.',
        'About 20 s, because baud and bytes are the same thing.',
        '0.20 s exactly — the IDE progress bar should match it precisely.',
      ],
      correctOptionIndex: 1,
      explanation:
        'Each byte costs about 10 bit-times with UART framing, so the payload is 2318 × 10 = 23180 bits, and 23180 / 115200 ≈ 0.20 s of pure wire time. A real upload surrounds that payload with the bootloader handshake, page-programming commands and a verify pass that reads the flash back — a few honest seconds in total. The estimate exists to expose a stuck upload, not to time a healthy one.',
      hint: 'Multiply the bytes by the framed bits per byte before dividing by the baud rate.',
    },
  ],
  masteryCheck: {
    prompt:
      'Run a full survival drill out loud: draw the six-link upload path and attach each canon error to its link; take a board showing resp=0x00 and work the cause list in the lesson\'s order, saying what each check proves; finish by uploading the check sketch and stating exactly what its "Upload check OK" line — plus its counting lines at the right baud — proves about every link at once.',
    rubricCriteria: [
      'Draws the path without prompting: IDE → USB data cable → bridge chip (ATmega16U2 genuine / ttyACM; CH340 clone / ttyUSB + WCH driver on Windows/macOS) → UART on D0/D1 at 115200 baud → bootloader (short window after reset) → flash.',
      'Matches errors to links: absent port → cable or driver; ser_open() → busy/stale port or Linux dialout permission; stk500_recv() not responding → no conversation at the selected port; getsync resp=0x00 → wrong selection, D0/D1 loaded, or old-bootloader variant.',
      'Works causes in order and changes one thing at a time: data cable, driver, board/port selection, D0/D1 empty, "ATmega328P (Old Bootloader)" for Nano clones, dialout group on Linux.',
      'Computes the transfer estimate (2318 × 10 / 115200 ≈ 0.20 s raw, a few seconds real with handshake and verify) and keeps the two speeds separate: 115200 baud for uploads, 9600 baud for S22\'s Monitor conversation.',
    ],
  },
  sources: [
    {
      id: 'src-ard18-ch340-wch',
      type: 'WEB',
      title: 'CH340 product & driver (WCH) — the USB-to-serial bridge fitted to most Uno/Nano clones; driver downloads for Windows/macOS',
      referenceOrUrl: 'https://www.wch-ic.com/',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
    {
      id: 'src-ard18-arduino-upload-docs',
      type: 'WEB',
      title: 'Arduino IDE / uploading documentation (Arduino) — board and port selection, upload behaviour, and the Nano "ATmega328P (Old Bootloader)" processor option',
      referenceOrUrl: 'https://docs.arduino.cc/',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
    {
      id: 'src-ard18-atmega328p-bootloader',
      type: 'DATASHEET',
      title: 'ATmega328P datasheet (Microchip) — bootloader section: the resident bootloader, its serial listening window after reset, and flash self-programming',
      referenceOrUrl: 'https://www.microchip.com/en-us/product/ATmega328P',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
  ],
  bookReferences: [],
  relatedLessonIds: ['ard-ide-first-upload'],
  punjabiSummary:
    'Upload Troubleshooting: ਜਦੋਂ Arduino upload fail ਹੋਵੇ ਤਾਂ error ਹੀ diagnosis ਹੈ। ਸਾਰਾ ਰਸਤਾ ਯਾਦ ਰੱਖੋ: IDE → USB data cable → bridge chip (genuine Uno ’ਤੇ ATmega16U2, clones ’ਤੇ CH340) → D0/D1 ’ਤੇ UART (115200 baud) → bootloader → flash। Charge-only cable ਵਿੱਚ data wires ਹੀ ਨਹੀਂ ਹੁੰਦੀਆਂ, ਇਸ ਲਈ port ਦਿਖਦਾ ਹੀ ਨਹੀਂ; resp=0x00 ਦਾ ਮਤਲਬ ਹੈ bootloader ਨੇ ਜਵਾਬ ਨਹੀਂ ਦਿੱਤਾ — ਗਲਤ board/port, D0/D1 ’ਤੇ ਕੁਝ ਜੁੜਿਆ ਹੋਣਾ, ਜਾਂ Nano clone ਲਈ "ATmega328P (Old Bootloader)" setting ਚਾਹੀਦੀ ਹੈ। Linux ’ਤੇ user ਦਾ dialout group ਵਿੱਚ ਹੋਣਾ ਜ਼ਰੂਰੀ ਹੈ। Check sketch (2318 bytes) ਦਾ raw transfer time ≈ 0.20 s ਹੈ, ਅਤੇ ਜਦੋਂ ਇਹ upload ਹੋ ਕੇ "Upload check OK" print ਕਰੇ ਤਾਂ ਸਾਰੀ chain ਸਾਬਤ ਹੋ ਜਾਂਦੀ ਹੈ।',
  codeExamples: [
    {
      id: 'ard-l18-ex1',
      title: 'Upload check: the sketch that proves the whole chain',
      code: `// Upload check sketch (Lesson 18's reference test).
// If this uploads AND the Serial Monitor shows the counting lines,
// the whole chain works: board selection, port, cable, driver and
// bootloader. If the upload itself fails, the error text - not this
// sketch - is the lesson's subject.

int counter = 0;

void setup() {
  Serial.begin(9600);
  pinMode(LED_BUILTIN, OUTPUT);
  Serial.println("Upload check OK: board, port and cable all work.");
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
  delay(250);
  digitalWrite(LED_BUILTIN, LOW);
  delay(250);
  counter++;
  Serial.print("Running, second ");
  Serial.println(counter / 2);
}
`,
      explanation:
        'The reference test for this lesson: if S22 uploads AND the Serial Monitor shows its lines, then board selection, port, data cable, driver and bootloader are all proven working at once; if the upload fails, the error text — not this sketch — is the subject. Compiled with arduino-cli for arduino:avr:uno — 2318 B flash (7%), 256 B globals (12%); transfer time computed from the 115200 baud upload rate, NOT bench-tested.',
      lineNotes: [
        { line: '  Serial.begin(9600);', note: 'The sketch\'s own conversation speed: 9600 baud, set here. This is NOT the upload speed — uploads always run at 115200 baud between the IDE and the bootloader. Set the Monitor to 9600 or the proof lines turn to gibberish.' },
        { line: '  Serial.println("Upload check OK: board, port and cable all work.");', note: 'The proof line, printed once from setup(). Seeing it in the Monitor demonstrates the return path as well as the upload path: bytes travelled board → bridge → USB → PC, not just the other way.' },
        { line: '  counter++;', note: 'One count per full blink cycle (250 ms on + 250 ms off = 500 ms), which is why the printed line divides by 2 to speak in seconds.' },
        { line: '  Serial.println(counter / 2);', note: '"Running, second N" — N advancing about once per second, in step with the built-in LED, is the visible evidence that the uploaded sketch is genuinely executing in flash, not merely that bytes once crossed the cable.' },
        { line: 'int counter = 0;', note: 'The counter is a global — declared outside setup() and loop() — so it survives from one loop pass to the next and is initialised once, at reset.' },
        { line: '  pinMode(LED_BUILTIN, OUTPUT);', note: 'The built-in LED (D13 on the Uno) is the visible half of the proof: if it blinks, the sketch in flash is genuinely running — the upload did not just cross the cable, it landed.' },
      ],
    },
  ],
};
