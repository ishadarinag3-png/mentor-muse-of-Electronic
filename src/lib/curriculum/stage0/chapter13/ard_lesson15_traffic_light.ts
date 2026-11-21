import type { ArduinoLesson } from '../../codeExampleTypes';

/**
 * Arduino Lesson 15 — Project: Traffic Light Controller.
 * Numbers ONLY from the build brief: UK sequence per The Highway
 * Code (RED = stop; RED AND AMBER = stop, prepare; GREEN = go if
 * clear; AMBER = stop unless already crossing). Sketch S19 timing
 * trace (computed): GREEN 0–5000 ms, AMBER 5000–7000 ms, RED
 * 7000–12000 ms, RED+AMBER 12000–14000 ms — full cycle 14,000 ms.
 * Each lamp branch (220 Ω, red-LED-class Vf 2.0 V) solved with the
 * app MNA solver at 13.636 mA; worst phase RED+AMBER = 2 lamps =
 * 27.3 mA total, 13.64 mA per pin, under the 20 mA guidance. No
 * delay() anywhere; the D13 heartbeat toggles every 500 ms as proof
 * the loop stays free. Sketch compiled with arduino-cli (AVR core
 * 1.8.8) for arduino:avr:uno — 1308 B flash (4%), 47 B globals
 * (2%). Expected results are COMPUTED/SIMULATED, never bench-tested.
 */
export const LESSON_ARD_15_TRAFFIC_LIGHT: ArduinoLesson = {
  id: 'ard-traffic-light-controller',
  stageId: 'STAGE_4_ARDUINO',
  chapterId: 'ch-13-arduino',
  level: 'LEVEL_4_SYSTEMS',
  depthClassification: 'CORE',
  moduleTitle: 'Module 8: Arduino & Microcontroller Projects',
  title: 'Project: Traffic Light Controller',
  shortDescription:
    'An arduino traffic light project with real discipline: red on D11, amber on D10, green on D9, each LED with its own 220 Ω resistor, sequenced the UK way — GREEN 5 s, AMBER 2 s, RED 5 s, RED AND AMBER 2 s (The Highway Code: red+amber still means stop) — by a millis() state machine with no delay() anywhere, a 14,000 ms full cycle, a worst-case current of 27.3 mA across two pins (13.64 mA each, computed), and a 500 ms heartbeat on D13 proving the loop never blocks.',
  estimatedMinutes: 55,
  learningObjectives: [
    'Wire the three lamps — red LED on D11, amber LED on D10, green LED on D9, each with its own 220 Ω series resistor to GND — and explain why one shared resistor is wrong, especially in the two-lamp phase.',
    'State the UK traffic light sequence in order with its Highway Code meanings: GREEN (go if the way is clear), AMBER (stop unless already across), RED (stop), RED AND AMBER (stop — prepare; do not start until GREEN).',
    'Read and explain a millis() state machine: a table of phases (which lamps, how long), one showPhase() function, and a non-blocking time check — no delay() anywhere in the sketch.',
    'Audit the design before running it: phase durations 5000 + 2000 + 5000 + 2000 = a 14,000 ms cycle, and the worst phase (RED+AMBER) draws 27.3 mA in total but only 13.64 mA per pin (computed), inside the 20 mA per-pin guidance.',
  ],
  prerequisites: ['ard-digital-output-blink', 'ard-digital-input-buttons'],
  whyItMatters:
    'A traffic light is the world\'s most recognised state machine: a small set of states, strict rules for moving between them, and timings that must never drift. This project turns Lesson 6\'s LED patterns into engineering — the sequence is not invented but taken from a real authority (The Highway Code, including the RED+AMBER phase many countries do not have), the timing is not a pile of delay() calls but a state table the loop consults without ever blocking, and the design is audited on paper first: total cycle time summed, worst-case pin currents checked. The heartbeat LED on D13 is the professional touch — a visible proof, every 500 ms, that the controller is alive and its loop is free to do other work. Almost every real controller you will ever meet — washing machines, lifts, crossing signals — is this same shape: states, a table, a clock, and no blocking.',
  intuitionAnalogy:
    'Think of the controller as a theatre stage manager working from a cue sheet, not an actor memorising lines. The cue sheet (the phases table) lists four scenes in order: which lamps are lit in each scene and how many seconds each scene lasts. The manager does not stand with a stopwatch blocking the corridor — she glances at the clock each time she passes (millis()), and only when a scene\'s time is up does she call the next cue (showPhase()). Meanwhile she is free to do a second job on every pass — here, flipping the heartbeat light every 500 ms — because glancing at a clock never traps her. A delay()-based controller is the opposite: an actor who freezes the whole stage for five seconds at a time, unable to react to anything. Same lights, same sequence — but only one of these controllers could ever notice a pedestrian button, and that difference is why real systems are built as state machines.',
  microscopicPhysics:
    'Each lamp is the familiar Lesson 5 branch: pin at 5 V, 220 Ω resistor dropping about 3.0 V, LED junction dropping about 2.0 V while emitting photons, and — solved with the app\'s MNA solver — 13.636 mA flowing. The branches are independent: a pin only ever carries its own lamp\'s current. The busiest moment of the whole cycle is the RED+AMBER phase, when two branches conduct at once: 2 × 13.636 ≈ 27.3 mA leaves the 5 V rail in total, yet each of the two pins still carries only its own 13.64 mA, comfortably under the 20 mA per-pin guidance for the ATmega328P. In the single-lamp phases the total is just 13.636 mA. The built-in D13 heartbeat LED is on the board itself and needs no wiring. Nothing in this circuit is stressed — the engineering interest is entirely in the timing discipline, which is exactly the point of the project.',
  formalDefinition:
    'A state machine (finite-state controller) is a system that occupies exactly one state at a time, where each state defines its outputs and the condition — here, elapsed time — for moving to the next state. In sketch S19 the states are held as data: an array of Phase records {red, amber, green, durationMs} = GREEN 5000 ms, AMBER 2000 ms, RED 5000 ms, RED+AMBER 2000 ms, giving a cycle time equal to the sum of the phase durations, 14,000 ms. The UK light sequence (The Highway Code) is: GREEN — go if the way is clear; AMBER — stop at the stop line unless already across; RED — stop; RED AND AMBER — stop, do not start until GREEN (it warns that green is next). A non-blocking implementation reads millis() and compares elapsed time against the current phase\'s duration, never calling delay(), so loop() remains free for other tasks such as the 500 ms heartbeat.',
  coreTheory:
    'One wiring, one table, one audit. THE WIRING (see the traffic light wiring diagram): D11 → 220 Ω → red LED → GND; D10 → 220 Ω → amber LED → GND; D9 → 220 Ω → green LED → GND. Three complete, independent Lesson 5 branches — and the shared-resistor shortcut from Lesson 6 is at its worst here, because this design has a phase with TWO lamps lit: under one shared resistor the red and amber would split current unevenly by forward voltage, each dimmer than designed, and the split would change again in the single-lamp phases. One resistor per lamp keeps every phase electrically identical. (1) THE SEQUENCE IS A SPECIFICATION, NOT A CHOICE (see the state machine diagram): The Highway Code\'s UK order is GREEN → AMBER → RED → RED AND AMBER → back to GREEN. RED AND AMBER together still means Stop — drivers prepare, but must not start until GREEN. AMBER alone means stop at the stop line unless you have already crossed it. Other countries differ — the US sequence, for example, has no red+amber phase at all — so a controller is always built to a named local specification, and this one is the UK\'s. (2) THE STATE MACHINE: the sketch stores the whole specification as a data table — four Phase rows, each saying which lamps are on and for how long — and a single showPhase(p) function that writes the three pins from a row. loop() asks one question: has millis() − phaseStart reached this phase\'s duration? If yes, advance (phase + 1) % 4, show the new phase, restart the phase clock. No delay() appears anywhere — which the sketch proves rather than claims: a second, independent timing check toggles the built-in D13 LED every 500 ms, all through every phase. If the loop ever blocked, the heartbeat would stutter; it cannot, because nothing blocks it. (3) THE AUDITS (worked example): timing — 5000 + 2000 + 5000 + 2000 = 14,000 ms per full cycle. Current — worst phase RED+AMBER, 27.3 mA total, 13.64 mA per pin. Both pass on paper before the first upload.',
  mathematicalModel: [
    {
      id: 'eq-ard15-cycle-time',
      name: 'Cycle Time: The Sum of the Phase Durations',
      latex: 'T_{\\text{cycle}} = 5000 + 2000 + 5000 + 2000 = 14000\\ \\text{ms} = 14.0\\ \\text{s}',
      plain: 'Cycle = GREEN 5000 ms + AMBER 2000 ms + RED 5000 ms + RED+AMBER 2000 ms = 14,000 ms',
      variables: [
        { symbol: 'T_{\\text{GREEN}}', meaning: 'Green phase duration in the S19 phase table', unit: 'Milliseconds (5000 ms)' },
        { symbol: 'T_{\\text{AMBER}}', meaning: 'Amber phase duration (the red+amber phase has the same 2000 ms)', unit: 'Milliseconds (2000 ms)' },
        { symbol: 'T_{\\text{RED}}', meaning: 'Red phase duration', unit: 'Milliseconds (5000 ms)' },
        { symbol: 'T_{\\text{cycle}}', meaning: 'One full sequence, first green to the next green — the sum of all four phase durations', unit: 'Milliseconds (14,000 ms)' },
      ],
      workedSubstitution:
        'Read the durations straight from the sketch\'s phase table and add them in sequence order: GREEN 5000 + AMBER 2000 = 7000; + RED 5000 = 12000; + RED+AMBER 2000 = 14000 ms. The computed timing trace agrees phase by phase: GREEN occupies 0–5000 ms, AMBER 5000–7000 ms, RED 7000–12000 ms, RED+AMBER 12000–14000 ms, then the cycle repeats.',
      result: 'Full cycle = 14,000 ms = 14.0 s (computed trace)',
    },
    {
      id: 'eq-ard15-worst-current',
      name: 'Worst-Phase Current Audit: RED+AMBER',
      latex: 'I_{\\text{branch}} = \\frac{5 - 2.0}{220} = 13.636\\ \\text{mA}, \\qquad I_{\\text{worst}} = 2 \\times 13.636 \\approx 27.3\\ \\text{mA total}',
      plain: 'Each lamp branch = 13.636 mA (MNA-solved); the two-lamp phase totals ≈ 27.3 mA, but each pin still carries only 13.64 mA < 20 mA',
      variables: [
        { symbol: 'I_{\\text{branch}}', meaning: 'Current in one lamp branch: pin 5 V, LED forward drop 2.0 V, 220 Ω series resistor', unit: 'Milliamperes (13.636 mA, MNA-solved)' },
        { symbol: 'I_{\\text{worst}}', meaning: 'Total drawn in the RED+AMBER phase — the only phase with two lamps on', unit: 'Milliamperes (≈ 27.3 mA total across two pins)' },
      ],
      workedSubstitution:
        'One branch: (5 − 2.0)/220 = 3.0/220 = 13.636 mA, matching the MNA solver exactly. RED+AMBER lights two branches on two different pins (D11 and D10): total = 13.636 + 13.636 = 27.27 ≈ 27.3 mA from the rail, while pin D11 carries 13.64 mA and pin D10 carries 13.64 mA — each under the 20 mA per-pin guidance, because the guidance is per pin and the branches are independent.',
      result: 'Worst phase ≈ 27.3 mA total, 13.64 mA per pin ✓ — passes the per-pin audit',
    },
  ],
  derivationSteps: [
    'Start from the specification, not the code: The Highway Code fixes the UK order GREEN → AMBER → RED → RED+AMBER → GREEN, and the meanings — including RED AND AMBER still meaning Stop.',
    'Turn the specification into data: one table row per phase, {red, amber, green, durationMs}, with durations 5000, 2000, 5000, 2000 ms chosen for a readable demonstration cycle.',
    'Sum the table to get the cycle time before writing any control code: 5000 + 2000 + 5000 + 2000 = 14,000 ms — the number a stopwatch must later agree with.',
    'Write the outputs from the table, not from scattered pin calls: showPhase(p) reads row p and sets all three pins, so the wiring, the table and the lamps can never disagree about what a phase means.',
    'Advance time without blocking: loop() compares millis() − phaseStart with the current row\'s duration and only then moves on — which leaves the loop free to run the independent 500 ms heartbeat check on D13.',
    'Audit the electricity last: per-branch 13.636 mA (MNA), worst phase two branches = 27.3 mA total but 13.64 mA per pin — the design passes the 20 mA per-pin guidance in every phase.',
  ],
  assumptions: [
    'Lamp branches use the course-standard 220 Ω resistor and a red-LED-class forward drop of 2.0 V for the branch calculation, exactly as in Lessons 5 and 6; the amber and green LEDs are audited on the same branch numbers.',
    'Phase durations (5 s / 2 s / 5 s / 2 s) are demonstration timings for a model, not real junction timings — the sequence and its meanings are the Highway Code\'s; the seconds are the sketch\'s.',
    'Timings and currents are COMPUTED (sketch trace + app MNA solver) and the sketch is compile-verified — the build is not bench-tested.',
  ],
  workedExample: {
    problemStatement:
      'Walk sketch S19 through one full cycle on paper, as its computed timing trace does. (a) Which lamps are lit at t = 1,000 ms, t = 6,000 ms, t = 9,000 ms and t = 13,000 ms (phases start at t = 0)? (b) How long is the full cycle? (c) In the busiest phase, what current does pin D11 carry, and what is drawn in total? (d) How many times does the D13 heartbeat toggle during one full cycle, and what does that prove?',
    givenValues: {
      'Phase table': 'GREEN 5000 ms, AMBER 2000 ms, RED 5000 ms, RED+AMBER 2000 ms',
      'Computed trace': 'GREEN 0–5000, AMBER 5000–7000, RED 7000–12000, RED+AMBER 12000–14000 ms',
      'Branch current': '13.636 mA per lamp (MNA-solved, 220 Ω, Vf 2.0 V)',
      'Heartbeat': 'D13 toggles every 500 ms',
    },
    stepByStepSolution: [
      'Step 1 (a, first two instants): t = 1,000 ms falls inside 0–5000, so phase 0 is showing: GREEN only. t = 6,000 ms falls inside 5000–7000: AMBER only — traffic that has not crossed must stop.',
      'Step 2 (a, last two instants): t = 9,000 ms falls inside 7000–12000: RED only — stop. t = 13,000 ms falls inside 12000–14000: RED and AMBER together — still stop; this is the prepare phase, and the next change is to GREEN at t = 14,000 ms.',
      'Step 3 (b): Cycle = 5000 + 2000 + 5000 + 2000 = 14,000 ms = 14.0 s, after which phase wraps (3 + 1) % 4 = 0 and GREEN shows again.',
      'Step 4 (c): The busiest phase is RED+AMBER (two branches). Pin D11 carries only its own red branch: 13.636 ≈ 13.64 mA. Total drawn = 2 × 13.636 ≈ 27.3 mA across two pins — the per-pin figure, not the total, is what the 20 mA guidance judges, and it passes.',
      'Step 5 (d): The heartbeat toggles every 500 ms, so in 14,000 ms it toggles 14,000 / 500 = 28 times — steadily, through all four phases. A blocking delay() anywhere in the phase logic would freeze loop() and break that rhythm; 28 even toggles per cycle is the computed proof the state machine never blocks.',
    ],
    finalAnswer: 't=1000 GREEN; t=6000 AMBER; t=9000 RED; t=13000 RED+AMBER; cycle 14,000 ms; worst phase: 13.64 mA on D11, ≈ 27.3 mA total; heartbeat toggles 28 times per cycle — the loop never blocks',
  },
  circuitDiagram: {
    title: 'Traffic Light Wiring: Red D11, Amber D10, Green D9 — One 220 Ω Resistor Each',
    circuitId: 'ard-l15-traffic-wiring',
    type: 'SCHEMATIC',
    asciiDiagram: `  D11 ----[ 220 ohm ]---- RED LED anode     cathode ---- GND
  D10 ----[ 220 ohm ]---- AMBER LED anode   cathode ---- GND
  D9 -----[ 220 ohm ]---- GREEN LED anode   cathode ---- GND
  D13 ----- built-in LED on the board (heartbeat - no wiring)

  UK sequence: GREEN 5000 ms -> AMBER 2000 ms -> RED 5000 ms
               -> RED+AMBER 2000 ms -> back to GREEN.
  Per branch 13.636 mA (MNA). Worst phase RED+AMBER:
  27.3 mA total across two pins, 13.64 mA per pin.
  NEVER one shared resistor for the three lamps.`,
    schematicNodes: ['D11 + 220 Ω + red LED', 'D10 + 220 Ω + amber LED', 'D9 + 220 Ω + green LED', 'D13 built-in heartbeat LED', 'Common GND rail'],
    diagramExplanation: {
      whatItRepresents: 'Three independent LED branches under state-machine control: the wiring is Lesson 6\'s, the behaviour is a four-phase UK sequence stored as a data table.',
      keyParts: ['Pins D11 (red), D10 (amber), D9 (green)', 'Three separate 220 Ω resistors, one per lamp', 'D13 built-in LED as the heartbeat — no external part', 'Shared GND return rail'],
      signalRelationships: 'showPhase() writes all three pins together from one table row, so the lamps always display a valid phase: green alone, amber alone, red alone, or red+amber. Currents add only at the supply; each pin carries its own branch alone.',
      whatToNotice: 'The phase nobody expects — RED+AMBER — is the one that draws the most current and the one the Highway Code is most often misquoted on: both lamps lit, and the meaning is still Stop.',
      commonMistake: 'Feeding all three LEDs through one shared 220 Ω resistor: in the RED+AMBER phase the two lit LEDs split the shared current unevenly by forward voltage, and the brightness balance changes between phases. One resistor per lamp, always.',
    },
  },
  visuals: [
    {
      id: 'ard-l15-v1',
      kind: 'DIAGRAM',
      placement: 'THEORY',
      title: 'Traffic light wiring: three pins, three resistors',
      caption:
        'D11 drives the red LED, D10 the amber, D9 the green — each through its own 220 Ω resistor to GND, each branch at 13.636 mA (computed). The panel carries the worst-phase audit: RED+AMBER totals ≈ 27.3 mA across two pins, 13.64 mA per pin. D13\'s heartbeat LED is built into the board and needs no wiring.',
      primary: true,
      diagramId: 'ard-d-traffic-light-wiring',
    },
    {
      id: 'ard-l15-v2',
      kind: 'PROCESS',
      placement: 'MECHANISM',
      title: 'The UK sequence as a state machine',
      caption:
        'Four states in a ring — GREEN 5000 ms, AMBER 2000 ms, RED 5000 ms, RED+AMBER 2000 ms — summing to the 14,000 ms cycle, with the Highway Code meaning under each state. The loop never blocks: the D13 heartbeat keeps toggling every 500 ms through every state.',
      diagramId: 'ard-p-traffic-state-machine',
    },
    {
      id: 'ard-l15-v3',
      kind: 'PHOTO',
      placement: 'APPLICATION',
      title: 'A real traffic-light build — and the one thing to copy carefully',
      caption:
        'An Arduino Uno running three LEDs as a traffic light, powered by a 9 V battery on the barrel jack — the same project as this lesson, built by another maker. Copy its idea, not its wiring shortcut: the photographed build plugs its LEDs in WITHOUT series resistors, which this course never does — our build always uses one 220 Ω resistor per LED, exactly as in the wiring diagram.',
      photo: {
        src: '/photos/ard-l15-traffic.jpg',
        alt: 'An Arduino Uno running red, amber and green LEDs as a traffic light, powered by a 9 V battery on the barrel jack; the LEDs are wired without series resistors',
        fileName: 'Arduino semaforo con batteria.jpg',
        credit: 'Mattruffoni',
        license: 'CC BY-SA 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Arduino_semaforo_con_batteria.jpg',
      },
    },
  ],
  practicalInterpretation: [
    'State-as-data is the transferable idea: when the sequence lives in a table, changing the product (longer red, an extra flashing-amber phase) means editing rows, not rewriting logic. Firmware for lifts, washers and crossings is built exactly this way.',
    'A specification beats an assumption: this sequence came from The Highway Code, and it contains a phase (RED+AMBER) that intuition alone would never invent — and that another country\'s drivers would not recognise. Controllers are built to named local rules; "everyone knows how traffic lights work" is how designs go wrong.',
    'The heartbeat is a professional habit, not decoration: any long-running controller should show a cheap, visible sign of life on a spare output. When a real system misbehaves, the first diagnostic question — is the loop still running? — is answered at a glance.',
    'Non-blocking timing is what lets one small board grow: because loop() never sleeps, tomorrow\'s pedestrian button (Lesson 7\'s input skills) can be polled every pass and answered within milliseconds, mid-phase. With delay(), the same button could wait seconds to be noticed.',
  ],
  measurementProcedure: {
    tool: 'Phone stopwatch + observation',
    steps: [
      'Wire the three branches exactly as the diagram (D11 red, D10 amber, D9 green, one 220 Ω resistor each) and upload the sketch.',
      'Watch one full cycle and name each phase aloud as it changes, checking the order against the UK sequence: GREEN, AMBER, RED, RED+AMBER, GREEN.',
      'Time the phases with a stopwatch: COMPUTED expectations — GREEN 5.0 s, AMBER 2.0 s, RED 5.0 s, RED+AMBER 2.0 s.',
      'Time one full cycle, green back to green: COMPUTED expectation 14.0 s (14,000 ms).',
      'Watch D13 throughout: it should blink steadily at two toggles per second (every 500 ms) in every phase, including mid-RED — the visible proof the loop is not blocking.',
      'If any phase timing disagrees, do not adjust by feel: compare the phase table in the sketch against the computed trace (GREEN 0–5000, AMBER 5000–7000, RED 7000–12000, RED+AMBER 12000–14000 ms) and find the edited number.',
    ],
    expectedReading:
      'COMPUTED/SIMULATED expectations (not bench-tested): phases 5000 / 2000 / 5000 / 2000 ms in UK order, full cycle 14,000 ms; heartbeat toggling every 500 ms (28 toggles per cycle); branch current 13.636 mA per lit lamp (MNA-solved), worst phase RED+AMBER ≈ 27.3 mA total, 13.64 mA per pin.',
    safetyPrecautions: [
      'One 220 Ω resistor per LED, always — the APPLICATION photo\'s resistor-less build is shown as a caution, never as a method.',
      'Power down (unplug USB) before moving lamp jumpers between pins; a swapped D10/D11 is the most common cause of a wrong-looking sequence.',
    ],
  },
  simulationProcedure: {
    available: true,
    tool: 'Tinkercad Circuits (free web simulator) or the physical kit',
    steps: [
      'Build the circuit in Tinkercad: red LED on D11, amber on D10, green on D9, each with its own 220 Ω resistor to GND (the built-in D13 LED is present on the simulated board).',
      'Paste the traffic sketch exactly and run it; follow one full cycle against the state machine diagram, naming each phase and its Highway Code meaning.',
      'Confirm the heartbeat: the pin-13 LED blinks evenly the whole time, including during the 5-second phases.',
      'Experiment in the simulator only: rewrite one phase change using delay() and watch what happens to the heartbeat — then restore the millis() version and note the difference.',
    ],
    expectedResult:
      'The simulated controller cycles GREEN 5 s, AMBER 2 s, RED 5 s, RED+AMBER 2 s (14.0 s per cycle) with an unbroken 500 ms heartbeat — the computed timing trace made visible.',
    executionStatus: 'INSTRUCTIONS_ONLY',
    executionNotes:
      'Authoring-time verification: sketch compile-verified with arduino-cli 1.6.0 (Arduino AVR core 1.8.8, FQBN arduino:avr:uno) — S19_Traffic uses 1308 B flash (4%) and 47 B globals (2%); branch currents solved with the app MNA solver (13.636 mA per branch) and the timing trace computed from the phase table. No circuit simulator was executed and the build is not bench-tested; the simulation steps above are instructions for the learner\'s own run.',
  },
  commonMisconceptions: [
    {
      misconception: 'RED AND AMBER together means "get ready — you may start moving".',
      scientificReality:
        'The Highway Code is explicit: RED AND AMBER also means Stop — you prepare, but you do not start until GREEN shows. The phase exists to warn that green is next, not to license an early start. A controller (or a driver) that treats it as "go" has misread the specification.',
    },
    {
      misconception: 'One shared 220 Ω resistor is fine because the lamps are never all on together.',
      scientificReality:
        'They are not all on — but two are: RED+AMBER lights two LEDs at once. Through one shared resistor those two split the current unevenly, by their forward voltages, and dimmer than the designed 13.636 mA each; the single-lamp phases then behave differently again. One resistor per lamp makes every phase the same known circuit.',
    },
    {
      misconception: 'Writing the sequence with delay() calls is simpler and just as good.',
      scientificReality:
        'A delay() version shows the same lamps — and freezes everything else for seconds at a time: the 500 ms heartbeat could not run, and no button or sensor could be answered mid-phase. The millis() state machine costs one comparison per loop pass and keeps the controller alive between phases; that is why the sketch contains no delay() at all.',
    },
    {
      misconception: 'Traffic light sequences are the same everywhere, so there is nothing to look up.',
      scientificReality:
        'The RED+AMBER phase is a UK (Highway Code) feature; the US sequence, for example, goes straight from RED to GREEN with no red+amber stage. Sequence, meanings and even amber behaviour are local law — a real controller is built to the specification of the place it will run.',
    },
  ],
  troubleshootingMatrix: [
    {
      symptom: 'The sequence runs but red and amber appear in each other\'s places',
      probableCause: 'The D11 and D10 jumpers are swapped, so the pins drive each other\'s lamps while the code is correct',
      diagnosticCheck: 'Follow each wire physically: D11 must reach the red LED\'s resistor, D10 the amber\'s. Compare against the wiring diagram, not against the colours of the jumper wires.',
      remedy: 'Power down and swap the two jumpers to match the diagram (D11 red, D10 amber, D9 green). Keep code and wiring telling the same story — fix the side that is wrong, not the side that is easier.',
    },
    {
      symptom: 'In the RED+AMBER phase both lamps look dim, and brightness changes between phases',
      probableCause: 'The lamps were wired through one shared resistor (or their anodes share a breadboard row), so lit lamps divide one current instead of each drawing their own 13.636 mA',
      diagnosticCheck: 'Count the resistors: there must be three 220 Ω resistors, one in series with each LED, and each anode in its own breadboard row.',
      remedy: 'Rewire to the diagram — pin, own resistor, own LED, GND, three times. Brightness then matches in every phase because every branch is the same circuit.',
    },
    {
      symptom: 'The heartbeat LED freezes for seconds, or phase timings are far longer than 5/2/5/2 s',
      probableCause: 'A delay() has crept into the sketch (for example while "simplifying" it), blocking loop(); or a duration in the phase table was edited',
      diagnosticCheck: 'Search the sketch for the word delay — S19 contains none. Then read the four durations in the phases table: they must read 5000, 2000, 5000, 2000.',
      remedy: 'Remove any delay() and let the millis() comparisons do the timing; restore the table durations so the computed trace (cycle 14,000 ms, heartbeat every 500 ms) holds again.',
    },
    {
      symptom: 'One lamp never lights, though the others sequence correctly',
      probableCause: 'That LED is in backwards (cathode toward the pin), or its jumper sits on the neighbouring pin while the code drives the intended one',
      diagnosticCheck: 'Check the LED\'s legs: long leg (anode) toward the resistor and pin, short leg to GND. Confirm the jumper pin number against the constants redPin 11, amberPin 10, greenPin 9.',
      remedy: 'Power down, turn the LED the right way round or move the jumper to the pin the code names, then re-run and watch a full 14 s cycle.',
    },
  ],
  hardwareApplication:
    'State-machine sequencing with non-blocking timing is the skeleton of real signal controllers, pedestrian crossings, level-crossing barriers and industrial indicator stacks. This build is the honest miniature: a legally specified sequence (The Highway Code), a data-driven phase table, audited currents, and a heartbeat proving liveness — the same four habits, scaled up, run the real junctions.',
  practiceQuestions: [
    {
      id: 'q-ard-15-1',
      question: 'The controller has been running for 13,000 ms since the start of a cycle (GREEN began at t = 0). Which lamps are lit, and what does that display mean in the UK?',
      options: [
        'GREEN only — traffic may go.',
        'AMBER only — stop unless already across.',
        'RED and AMBER together — still Stop; prepare, because GREEN is next.',
        'RED only — stop, with no change coming.',
      ],
      correctOptionIndex: 2,
      explanation:
        'The computed trace puts 12,000–14,000 ms in the fourth phase: RED+AMBER. Per The Highway Code, red and amber together still means Stop — drivers prepare but must not start until GREEN. It is the phase most often misremembered as permission to move.',
      hint: 'Add the phase durations in order: 5000, then 2000, then 5000 — where does 13,000 land?',
    },
    {
      id: 'q-ard-15-2',
      question: 'During the RED+AMBER phase, what current does pin D11 carry, and what is the total drawn by both lit lamps?',
      options: [
        'D11 carries ≈ 27.3 mA; total ≈ 27.3 mA — the pin is over the 20 mA guidance.',
        'D11 carries ≈ 13.64 mA; total ≈ 27.3 mA across the two pins.',
        'D11 carries ≈ 6.8 mA; total ≈ 13.6 mA shared between the lamps.',
        'D11 carries ≈ 20 mA; total ≈ 40 mA.',
      ],
      correctOptionIndex: 1,
      explanation:
        'Each lamp is an independent branch at (5 − 2.0)/220 = 13.636 mA (MNA-solved). RED+AMBER runs two branches on two pins: D11 carries its own 13.64 mA, D10 carries its own 13.64 mA, and the rail supplies ≈ 27.3 mA in total. The 20 mA guidance applies per pin, and each pin passes it.',
      hint: 'Per-pin current and total current are different audits — Lesson 6\'s rule, now with two lamps on.',
    },
  ],
  masteryCheck: {
    prompt:
      'Sign off the traffic light controller like an engineer: state the UK sequence with its Highway Code meanings (including the one everyone gets wrong); explain how the phase table plus millis() produces the sequence without a single delay(), and what the heartbeat proves; and present both audits — the 14,000 ms cycle sum and the worst-phase currents — with numbers.',
    rubricCriteria: [
      'Orders the sequence GREEN, AMBER, RED, RED+AMBER and gives the Highway Code meanings correctly — above all that RED AND AMBER still means Stop, do not start until GREEN — and notes other countries (e.g. the US) have no red+amber phase.',
      'Describes the state machine as data: Phase rows {lamps, durationMs}, showPhase() writing all three pins from a row, and loop() advancing when millis() − phaseStart reaches the duration — with no delay() anywhere.',
      'Sums the cycle 5000 + 2000 + 5000 + 2000 = 14,000 ms and locates any instant on the computed trace (e.g. t = 13,000 ms is RED+AMBER).',
      'Audits the currents: 13.636 mA per branch (MNA), worst phase RED+AMBER ≈ 27.3 mA total but 13.64 mA per pin, under the 20 mA guidance — and explains the 500 ms D13 heartbeat (28 toggles per cycle) as proof the loop never blocks.',
    ],
  },
  sources: [
    {
      id: 'src-ard15-highway-code',
      type: 'WEB',
      title: 'The Highway Code — Light signals controlling traffic: RED means Stop, RED AND AMBER also means Stop (do not start until GREEN), GREEN means go if the way is clear, AMBER means stop at the stop line unless already across',
      referenceOrUrl: 'https://www.gov.uk/guidance/the-highway-code/light-signals-controlling-traffic',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
    {
      id: 'src-ard15-atmega328p',
      type: 'DATASHEET',
      title: 'ATmega328P datasheet (Microchip) — I/O pin drive characteristics behind the 20 mA per-pin guidance used in the current audit',
      referenceOrUrl: 'https://www.microchip.com/en-us/product/ATmega328P',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
  ],
  bookReferences: [],
  relatedLessonIds: ['ard-digital-output-blink', 'ard-digital-input-buttons'],
  punjabiSummary:
    'Traffic Light Controller: ਇਸ project ਵਿੱਚ red LED D11 ’ਤੇ, amber LED D10 ’ਤੇ ਅਤੇ green LED D9 ’ਤੇ ਲੱਗਦੀ ਹੈ — ਹਰ LED ਲਈ ਆਪਣਾ ਵੱਖਰਾ 220 Ω resistor, ਕਦੇ ਵੀ ਇੱਕ shared resistor ਨਹੀਂ। Sequence UK ਦੇ Highway Code ਅਨੁਸਾਰ ਹੈ: GREEN 5 second, AMBER 2 second, RED 5 second, ਫਿਰ RED+AMBER 2 second — ਯਾਦ ਰੱਖੋ, RED+AMBER ਦਾ ਮਤਲਬ ਵੀ Stop ਹੀ ਹੈ, GREEN ਆਉਣ ਤੱਕ ਚੱਲਣਾ ਨਹੀਂ। Sketch ਇੱਕ millis() state machine ਹੈ ਜਿਸ ਵਿੱਚ delay() ਬਿਲਕੁਲ ਨਹੀਂ; ਪੂਰਾ cycle 14,000 ms ਦਾ ਹੈ, ਹਰ lamp branch ਵਿੱਚ current 13.636 mA (computed) ਹੈ, ਅਤੇ D13 ’ਤੇ 500 ms ਦੀ heartbeat ਦੱਸਦੀ ਹੈ ਕਿ loop ਕਦੇ block ਨਹੀਂ ਹੁੰਦਾ।',
  codeExamples: [
    {
      id: 'ard-l15-ex1',
      title: 'Traffic light controller: a millis() state machine',
      code: `// Traffic light controller: a millis() state machine, no delay().
// Wiring: red LED on D11, amber LED on D10, green LED on D9, each
// with its own 220 ohm resistor to GND (the Lesson 5 LED circuit).
// Sequence: GREEN 5 s -> AMBER 2 s -> RED 5 s -> RED+AMBER 2 s ->
// back to GREEN. The built-in LED on D13 blinks a 500 ms heartbeat
// the whole time - proof the loop never blocks.

const int redPin = 11;
const int amberPin = 10;
const int greenPin = 9;
const int heartbeatPin = 13;

// One row per state: which lamps are on, and for how long.
struct Phase { bool red, amber, green; unsigned long durationMs; };
const Phase phases[] = {
  { false, false, true,  5000 },   // GREEN
  { false, true,  false, 2000 },   // AMBER
  { true,  false, false, 5000 },   // RED
  { true,  true,  false, 2000 },   // RED + AMBER (get ready)
};
const int phaseCount = 4;
int phase = 0;
unsigned long phaseStart = 0;
unsigned long lastHeartbeat = 0;

void showPhase(int p) {
  digitalWrite(redPin, phases[p].red ? HIGH : LOW);
  digitalWrite(amberPin, phases[p].amber ? HIGH : LOW);
  digitalWrite(greenPin, phases[p].green ? HIGH : LOW);
}

void setup() {
  pinMode(redPin, OUTPUT);
  pinMode(amberPin, OUTPUT);
  pinMode(greenPin, OUTPUT);
  pinMode(heartbeatPin, OUTPUT);
  showPhase(0);
  phaseStart = millis();
}

void loop() {
  unsigned long now = millis();

  if (now - phaseStart >= phases[phase].durationMs) {
    phase = (phase + 1) % phaseCount;
    showPhase(phase);
    phaseStart = now;
  }

  if (now - lastHeartbeat >= 500) {  // heartbeat: the loop stays free
    digitalWrite(heartbeatPin, !digitalRead(heartbeatPin));
    lastHeartbeat = now;
  }
}
`,
      explanation:
        'The whole UK sequence lives in one data table — four Phase rows giving the lamps and the duration for GREEN, AMBER, RED and RED+AMBER — and loop() advances the phase with a millis() comparison, so nothing ever blocks: the D13 heartbeat toggles every 500 ms through every phase as proof. Compiled with arduino-cli for arduino:avr:uno (flash 1308 B, 4%; globals 47 B, 2%); timing trace and branch currents are simulation/computation-checked, NOT bench-tested.',
      lineNotes: [
        { line: 'struct Phase { bool red, amber, green; unsigned long durationMs; };', note: 'One phase as a single record: which lamps are on, and for how long. The entire Highway Code sequence becomes four rows of this data — behaviour you can audit by reading a table.' },
        { line: '{ false, false, true,  5000 },   // GREEN', note: 'Phase 0: green lamp only, 5000 ms. In the UK sequence green comes first in the table because the table starts where the computed trace starts, at t = 0.' },
        { line: '{ true,  true,  false, 2000 },   // RED + AMBER (get ready)', note: 'Phase 3: red and amber together for 2000 ms — the two-lamp phase, and the current audit\'s worst case (27.3 mA total, 13.64 mA per pin). Its meaning is still Stop: prepare, do not start until GREEN.' },
        { line: 'void showPhase(int p) {', note: 'One function writes all three pins from a table row, so the lamps can only ever display a valid phase — never a stray combination invented by scattered digitalWrite calls.' },
        { line: 'if (now - phaseStart >= phases[phase].durationMs) {', note: 'The non-blocking heart of the sketch: compare elapsed time with the current phase\'s duration. No delay() — loop() returns immediately and stays free for other work.' },
        { line: 'phase = (phase + 1) % phaseCount;', note: 'Advance to the next row, wrapping 3 back to 0: the % (modulo) operator is what makes the four phases a ring — GREEN follows RED+AMBER forever.' },
        { line: 'if (now - lastHeartbeat >= 500) {  // heartbeat: the loop stays free', note: 'A second, independent millis() check running in the same loop: every 500 ms the built-in D13 LED flips. It can only keep that rhythm because the phase logic never blocks.' },
        { line: 'digitalWrite(heartbeatPin, !digitalRead(heartbeatPin));', note: 'Toggle by reading the pin\'s current state and writing the opposite — a one-line sign of life, 28 toggles per 14,000 ms cycle.' },
      ],
    },
  ],
};
