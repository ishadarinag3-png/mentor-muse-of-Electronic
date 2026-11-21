import type { ArduinoLesson } from '../../codeExampleTypes';

/**
 * Arduino Lesson 7 — Digital Input: Buttons, INPUT_PULLUP & Debouncing.
 * Figures ONLY from the build brief: internal pull-up RPU = 20–50 kΩ
 * (ATmega328P datasheet); open = 5.0 V / HIGH / ≈ 0 mA; pressed = 0 V /
 * LOW at 0.250 mA (20 kΩ), 0.143 mA (35 kΩ), 0.100 mA (50 kΩ); external
 * 10 kΩ either way = 0.500 mA while pressed; HIGH threshold ≈ 3.0 V;
 * pin 13 sits near 1.7 V with pull-up on. Debounce: MODEL burst of
 * 7 edges over 16 ms — naive counting = 4 presses, the 50 ms algorithm
 * accepts exactly 1 at t = 67 ms; bounce-free latency 51 ms. Expected
 * results are COMPUTED/SIMULATED, never bench-tested.
 */
export const LESSON_ARD_7_DIGITAL_INPUT_BUTTONS: ArduinoLesson = {
  id: 'ard-digital-input-buttons',
  stageId: 'STAGE_4_ARDUINO',
  chapterId: 'ch-13-arduino',
  level: 'LEVEL_4_SYSTEMS',
  depthClassification: 'CORE',
  moduleTitle: 'Module 8: Arduino & Microcontroller Projects',
  title: 'Digital Input: Buttons, INPUT_PULLUP & Debouncing',
  shortDescription:
    'Search \'arduino button\' and every tutorial wires it differently. Settle it properly: one tactile button between D2 and GND, INPUT_PULLUP switching on the chip\'s own internal 20–50 kΩ pull-up resistor, HIGH (5.0 V) when open and LOW (0 V) when pressed at just 0.100–0.250 mA — then face the button\'s dirty secret, contact bounce, and fix it with the official 50 ms millis() debounce so one press means exactly one toggle.',
  estimatedMinutes: 45,
  learningObjectives: [
    'Wire a tactile push-button between D2 and GND with no external resistor, and explain how INPUT_PULLUP uses the ATmega328P\'s internal 20–50 kΩ pull-up resistor to hold the pin at 5 V while the button is open.',
    'Predict the inverted logic of INPUT_PULLUP wiring: digitalRead returns HIGH (pin at 5.0 V, ≈ 0 current) when the button is open and LOW (pin at 0 V) when pressed, with a pressed current of only 0.100–0.250 mA through the internal resistor.',
    'Compare the internal pull-up with external 10 kΩ pull-up/pull-down wiring (0.500 mA while pressed either way) and explain why pin 13 is a poor digital input — its onboard LED holds it near 1.7 V, so it reads LOW.',
    'Explain contact bounce using the lesson\'s model burst (7 edges over 16 ms), show why naive edge-counting records 4 presses, and implement the millis() debounce (50 ms stability) that accepts exactly 1 press — at the honest cost of a 51 ms delay on a bounce-free press.',
  ],
  prerequisites: ['ard-sketch-anatomy', 'ard-digital-output-blink'],
  whyItMatters:
    'Buttons and switches are how humans talk to machines — doorbells, limit switches, control panels, game controllers. They are also where three classic beginner bugs live: a floating input pin that reads random values, inverted logic that looks like a code error but is the wiring working as designed, and contact bounce that turns one press into four. This lesson removes all three permanently, with the datasheet numbers to prove each fix, and leaves you with the wiring pattern — switch to GND plus a pull-up — that professional designs use everywhere.',
  intuitionAnalogy:
    'Picture the input pin as a balloon held up near the ceiling (5 V) by a weak spring — the pull-up resistor. Nothing pushes it, so it floats up and stays HIGH. The button is a string from the balloon to the floor (GND): press the button and you pull the balloon firmly down to LOW, stretching the weak spring. Because the spring is weak (20–50 kΩ is a large resistance), holding the balloon down costs only a trickle of current, 0.100–0.250 mA. Release the button and the spring lifts the pin back to HIGH by itself. Now the bounce: a real string being yanked down does not settle instantly — the balloon judders up and down for a few milliseconds before it stays down. Debouncing is simply refusing to believe the balloon has landed until it has stayed still for 50 ms.',
  microscopicPhysics:
    'Inside the ATmega328P, each I/O pin has a switchable pull-up resistor between the pin and Vcc, specified in the datasheet as RPU = 20–50 kΩ. With the button open there is no complete path: no current flows through the pull-up, so there is no voltage drop across it, and the pin sits at the full 5.0 V — the input\'s own impedance is so high it disturbs nothing. Press the button and a real current flows: 5 V → pull-up resistor → pin → button contacts → GND. Ohm\'s law sets it: 5/20 kΩ = 0.250 mA worst case, 5/50 kΩ = 0.100 mA best case — and the pin is dragged to 0 V. The chip calls a pin HIGH once it rises above ≈ 3.0 V (0.6 × Vcc at 5 V) and LOW near ground, so both states here are far from the threshold and utterly unambiguous. Bounce is pure mechanics: two metal contacts meeting at speed literally rebound off each other, making and breaking the circuit several times over a few milliseconds before they stay closed — the pin voltage chatters HIGH/LOW with every rebound.',
  formalDefinition:
    'A digital input reads a pin voltage as HIGH or LOW against a threshold (≈ 3.0 V at a 5 V supply). A pull-up resistor ties the pin to Vcc so its undriven state is defined HIGH; pinMode(pin, INPUT_PULLUP) connects the ATmega328P\'s internal 20–50 kΩ pull-up. With the switch wired from the pin to GND the logic inverts: switch open = HIGH (5.0 V, ≈ 0 mA), switch pressed = LOW (0 V, 0.100–0.250 mA through the pull-up). Debouncing is accepting a new input state only after it has remained unchanged for a defined stability interval — 50 ms in Arduino\'s official Debounce example, timed with millis().',
  coreTheory:
    'One button, three ideas. THE WIRING (see the wiring diagram): tactile button between D2 and GND — nothing else. The LED from Lesson 5 stays on D9 with its 220 Ω resistor so the input has something to control. Never wire an input pin and just hope: a plain INPUT pin with nothing defining its voltage floats, picks up mains hum and static from the air, and digitalRead returns whatever it feels like. Every input needs a defined idle state, and a resistor to a rail is how you define it. (1) INPUT_PULLUP AND THE INVERTED LOGIC. pinMode(2, INPUT_PULLUP) turns on the internal resistor, so the resistor you would otherwise buy and wire is already inside the chip. Button open: pin = 5.0 V, reads HIGH, current ≈ 0 — the pull-up drops no voltage because nothing flows. Button pressed: the button shorts the pin to GND, the pin reads LOW, and the only current is the pull-up\'s own 5 V ÷ RPU = 0.250 mA at 20 kΩ, 0.143 mA at 35 kΩ, 0.100 mA at 50 kΩ. Pressed = LOW feels backwards until you see it is the resistor, not the button, that supplies the HIGH. Compare the external alternatives from the brief: a 10 kΩ pull-down (button to 5 V, resistor to GND, non-inverted logic) draws 0.500 mA while pressed, and an external 10 kΩ pull-up also draws 0.500 mA — twice the worst-case internal current, plus a part to buy and wire. The internal pull-up wins on parts and current; the external resistor wins only when you need an exact, known value. One pin is banned for this job: pin 13. Its onboard LED loads the pin so that with the pull-up on it sits near 1.7 V — below the ≈ 3.0 V HIGH threshold — and reads LOW whether the button is pressed or not. Use D2. (2) BOUNCE — THE MODEL BURST. The bounce-timing diagram draws a MODEL press: the contacts produce 7 edges (HIGH→LOW→HIGH→…→LOW) spread over 16 ms before settling LOW. Count what naive code sees: every HIGH→LOW edge looks like a fresh press, and 7 alternating edges starting and ending LOW contain 4 falling edges — a toggle sketch without debounce flips the LED 4 times for one physical press, ending in a state nobody chose. The burst is labelled a model because real buttons bounce differently every time; the lesson it teaches — never trust a raw edge — is universal. (3) THE 50 ms DEBOUNCE (sketch S6). The algorithm keeps three pieces of memory: lastReading (the previous raw sample), lastChangeTime (when the raw reading last changed, from millis()), and stableState (the last trusted state). Every raw change restarts the stability clock. Only when the reading has survived unchanged for more than debounceDelay = 50 ms — the value in Arduino\'s own Debounce example — and differs from stableState is it accepted as real; if the accepted state is LOW (a press, in our inverted logic), the LED toggles. Run the model burst through it: the last edge lands at 16 ms, the reading then stays LOW, and the press is accepted exactly once, at t = 67 ms in a 1 ms-step model (16 ms + 50 ms stability + 1 step). Honesty about the cost: even a perfectly clean, bounce-free press is only believed after 50 ms of stability, so the response latency is 51 ms. For a light switch that is nothing; the number is stated so you learn that every filter is a trade, not a free fix.',
  mathematicalModel: [
    {
      id: 'eq-ard7-pullup-current',
      name: 'Pressed Current Through the Internal Pull-Up',
      latex: 'I_{\\text{pressed}} = \\frac{V_{CC}}{R_{PU}} = \\frac{5}{20\\ \\text{k}\\Omega} = 0.250\\ \\text{mA} \\quad\\text{to}\\quad \\frac{5}{50\\ \\text{k}\\Omega} = 0.100\\ \\text{mA}',
      plain: 'Pressed current = 5 V / RPU: 0.250 mA at 20 kΩ, 0.143 mA at 35 kΩ, 0.100 mA at 50 kΩ; button open = ≈ 0 mA',
      variables: [
        { symbol: 'V_{CC}', meaning: 'Supply voltage the pull-up ties the pin to', unit: 'Volts (5 V)' },
        { symbol: 'R_{PU}', meaning: 'Internal pull-up resistor of the ATmega328P I/O pin (datasheet range)', unit: 'Kilohms (20–50 kΩ)' },
        { symbol: 'I_{\\text{pressed}}', meaning: 'Current flowing through the pull-up and the closed button to GND', unit: 'Milliamperes (0.100–0.250 mA)' },
      ],
      workedSubstitution:
        'Worst case is the smallest resistor: 5 / 20,000 = 0.000250 A = 0.250 mA. Midpoint of the datasheet range: 5 / 35,000 ≈ 0.000143 A = 0.143 mA. Largest resistor: 5 / 50,000 = 0.100 mA. Button open: the path is broken, current ≈ 0, no drop across RPU, so the pin rests at the full 5.0 V. An external 10 kΩ resistor in either arrangement passes 5 / 10,000 = 0.500 mA while pressed — twice the worst-case internal figure.',
      result: 'Pressed: 0.100–0.250 mA through the internal pull-up; open: ≈ 0 mA and pin at 5.0 V',
    },
    {
      id: 'eq-ard7-debounce-accept',
      name: 'Debounce Acceptance Time (Model Burst)',
      latex: 't_{\\text{accept}} = t_{\\text{last edge}} + t_{\\text{stable}} = 16\\ \\text{ms} + 50\\ \\text{ms} = 66\\ \\text{ms} \\;\\Rightarrow\\; 67\\ \\text{ms in the 1 ms-step model}',
      plain: 'Acceptance = last bounce edge (16 ms) + 50 ms stability = 66 ms, observed at 67 ms in the 1 ms-step computed trace; a bounce-free press is accepted after 51 ms',
      variables: [
        { symbol: 't_{\\text{last edge}}', meaning: 'Time of the final edge of the model bounce burst (7 edges over 16 ms)', unit: 'Milliseconds (16 ms)' },
        { symbol: 't_{\\text{stable}}', meaning: 'Required unchanged time before a reading is trusted (debounceDelay)', unit: 'Milliseconds (50 ms)' },
        { symbol: 't_{\\text{accept}}', meaning: 'Moment the debounced press is accepted and the LED toggles — exactly once', unit: 'Milliseconds (67 ms in the model)' },
      ],
      workedSubstitution:
        'The model burst ends at 16 ms. The algorithm restarts its clock at every edge, so the 50 ms stability interval can only start at 16 ms: 16 + 50 = 66 ms, and the 1 ms-step computed trace registers the acceptance on the next step, t = 67 ms. Naive edge-counting over the same burst counts the 4 HIGH→LOW edges as 4 presses. A bounce-free press has its single edge at t = 0, so it is accepted at 51 ms in the same model — the honest latency cost of the filter.',
      result: 'Model burst: 4 naive presses vs exactly 1 debounced press, accepted at t = 67 ms; clean-press latency 51 ms',
    },
  ],
  derivationSteps: [
    'Start from the datasheet: the internal pull-up is not one value but a range, RPU = 20–50 kΩ, varying from chip to chip — so every current derived from it must be a range too, never a single figure.',
    'Pressed state: the button connects the pin to GND, so the full 5 V stands across RPU. I = V/R at the three reference resistances gives 0.250 mA (20 kΩ), 0.143 mA (35 kΩ), 0.100 mA (50 kΩ).',
    'Open state: no closed path means no current, and with no current there is no voltage drop across RPU (V = IR = 0), so the pin must sit at the rail: 5.0 V, comfortably above the ≈ 3.0 V HIGH threshold.',
    'Count the model burst by hand: edges alternate starting HIGH→LOW, 7 edges means the sequence of states is H L H L H L H L — the falling edges are edges 1, 3, 5 and 7, so edge-triggered code fires 4 times.',
    'Apply the stability rule to the same burst: the clock restarts at 16 ms (last edge), 50 ms of quiet follows, acceptance at 66 ms — the computed 1 ms-step trace shows it at 67 ms — and because stableState then equals the reading, no second acceptance can occur. Exactly 1 press.',
  ],
  assumptions: [
    'The bounce burst (7 edges over 16 ms, then stable) is a computed MODEL used for teaching and for testing the algorithm — real buttons bounce with different timings on every press.',
    'The exact internal pull-up of any individual chip is unknown inside the 20–50 kΩ datasheet range; currents are therefore quoted as the computed range 0.100–0.250 mA.',
    'Expected voltages, currents and timings are COMPUTED from the datasheet values and the sketch logic, and behaviour is SIMULATED — not bench-tested.',
  ],
  workedExample: {
    problemStatement:
      'Audit the S5 button circuit on paper before uploading. (a) The button is open: what are the pin voltage, the digitalRead result, and the current through the pull-up? (b) The button is pressed on a chip whose pull-up happens to be 35 kΩ: what current flows, and what does the pin read? (c) The press produces the lesson\'s model bounce burst (7 edges over 16 ms). How many toggles does a naive edge-counting sketch produce, and how many does the S6 debounce produce — and when?',
    givenValues: {
      'Supply': '5 V',
      'Internal pull-up RPU': '20–50 kΩ (this chip: 35 kΩ)',
      'HIGH threshold': '≈ 3.0 V at 5 V supply',
      'Model burst': '7 edges over 16 ms, settling LOW',
      'Debounce delay': '50 ms (millis()-based)',
    },
    stepByStepSolution: [
      'Step 1 (a): Button open → no complete path → current ≈ 0 mA. No current means no drop across the pull-up, so the pin sits at the full rail: 5.0 V.',
      'Step 2 (a): 5.0 V is above the ≈ 3.0 V HIGH threshold, so digitalRead returns HIGH. Open = HIGH is the defined idle state — this is the pull-up doing its one job.',
      'Step 3 (b): Button pressed → the pin is tied to GND and reads 0 V = LOW. The current is set by the pull-up alone: I = 5 / 35,000 ≈ 0.000143 A = 0.143 mA — inside the datasheet-range prediction of 0.100–0.250 mA.',
      'Step 4 (c): The burst H→L→H→L→H→L→H→L contains 4 falling edges. A naive sketch that toggles on every HIGH→LOW edge toggles 4 times for this one press.',
      'Step 5 (c): The S6 algorithm restarts its stability clock at every edge; the last edge is at 16 ms, the reading then holds LOW, and after 50 ms of stability the press is accepted once — at t = 67 ms in the 1 ms-step computed model. Toggles: exactly 1.',
    ],
    finalAnswer: 'Open: 5.0 V, HIGH, ≈ 0 mA. Pressed (35 kΩ chip): 0 V, LOW, 0.143 mA. Model burst: naive code toggles 4 times; the 50 ms debounce toggles exactly once, at t = 67 ms',
  },
  circuitDiagram: {
    title: 'Button Wiring: D2 to GND with INPUT_PULLUP, LED on D9',
    circuitId: 'ard-l07-button-wiring',
    type: 'SCHEMATIC',
    asciiDiagram: `  Inside the ATmega328P (drawn dashed in the diagram):
  5 V ----[ Rpu 20k-50k ]----+---- D2 pin
                             |
                        tactile button
                             |
                            GND

  Button OPEN:    pin = 5.0 V, reads HIGH, current ~ 0
  Button PRESSED: pin = 0 V, reads LOW, current 0.100-0.250 mA

  D9 ----[ 220 ohm ]---- LED anode   cathode ---- GND
  (the Lesson 5 LED branch, 13.6 mA when on - unchanged)`,
    schematicNodes: ['Internal pull-up RPU 20–50 kΩ (inside the chip)', 'Tactile button from D2 to GND', 'Pin D2 input node', 'LED branch on D9 with 220 Ω'],
    diagramExplanation: {
      whatItRepresents: 'The complete INPUT_PULLUP input stage: the resistor lives inside the chip, the button only has to connect the pin to GND, and the familiar LED branch on D9 shows what the input controls.',
      keyParts: ['Internal pull-up resistor (dashed, inside the ATmega328P outline)', 'Tactile push-button D2 → GND', 'Pin D2 as the sensing node', 'LED + 220 Ω branch on D9'],
      signalRelationships: 'Open button: the pull-up alone holds D2 at 5.0 V (HIGH) with ≈ 0 current. Pressed: D2 is pulled to 0 V (LOW) and 0.100–0.250 mA flows through the pull-up and button to GND. D9\'s branch is independent — it only displays the result.',
      whatToNotice: 'There is no resistor in the parts list for the button side at all — INPUT_PULLUP is the resistor. And the logic is inverted by construction: the button\'s job is to defeat the pull-up, so pressed must read LOW.',
      commonMistake: 'Wiring the button between the pin and 5 V while INPUT_PULLUP is on: the pin then reads HIGH both open and pressed (the button changes nothing), or reaching for pin 13, whose onboard LED holds it near 1.7 V so it reads LOW forever.',
    },
  },
  visuals: [
    {
      id: 'ard-l07-v1',
      kind: 'PHOTO',
      placement: 'INTRO',
      title: 'The button itself: 6 mm tactile switches',
      caption:
        'Three black tactile push-button switches soldered on a board beside a red LED — exactly the 6 mm tactile switches this lesson wires between D2 and GND. Small, cheap, clicky — and, as the MECHANISM diagram shows, electrically noisy for a few milliseconds every time they are pressed.',
      photo: {
        src: '/photos/ard-l07-tactile-buttons.jpg',
        alt: 'Three black tactile push-button switches soldered on a brown circuit board beside a red LED',
        fileName: 'Tactile Switches (3101960804).jpg',
        credit: 'walknboston',
        license: 'CC BY 2.0',
        licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Tactile_Switches_(3101960804).jpg',
      },
    },
    {
      id: 'ard-l07-v2',
      kind: 'DIAGRAM',
      placement: 'THEORY',
      title: 'Button + INPUT_PULLUP wiring',
      caption:
        'The button runs from D2 straight to GND; the pull-up resistor is drawn dashed inside the chip outline because that is where it physically is. The panel keeps both states side by side: open = 5.0 V / HIGH / ≈ 0 mA; pressed = 0 V / LOW / 0.100–0.250 mA through the 20–50 kΩ internal resistor. The LED branch on D9 is the Lesson 5 circuit, unchanged.',
      primary: true,
      diagramId: 'ard-d-button-pullup-wiring',
    },
    {
      id: 'ard-l07-v3',
      kind: 'PROCESS',
      placement: 'MECHANISM',
      title: 'Contact bounce: one press, two counts',
      caption:
        'The raw pin trace of a MODEL press: 7 edges over 16 ms before the contacts settle. Naive edge-counting reads the 4 falling edges as 4 presses; the 50 ms debounce waits for 50 ms of stability and accepts exactly 1 press, at t = 67 ms in the computed trace. The burst is a model — real bounce differs every press — but the cure is the same.',
      diagramId: 'ard-p-bounce-timing',
    },
  ],
  practicalInterpretation: [
    'Pressed = LOW is not a quirk to memorise but a pattern to recognise: switch-to-GND with a pull-up is the standard input stage in commercial products because the resistor can live inside the chip, the wiring is one wire, and a broken switch wire fails safe to the "not pressed" state.',
    'Debounce is a time-domain filter: you trade a known, small delay (51 ms on a clean press) for immunity to a known, messy physical effect. The same trade — stability interval versus responsiveness — reappears in the LDR hysteresis of Lesson 11, done with thresholds instead of time.',
    'Keep the current perspective: the whole input stage costs at most 0.250 mA and only while pressed. Inputs are nearly free; it is outputs (LEDs at 13.6 mA a branch) that spend the current budget.',
  ],
  measurementProcedure: {
    tool: 'Digital multimeter (voltage) + observation',
    steps: [
      'Wire the button between D2 and GND and the LED branch on D9 (220 Ω resistor in place). Upload the S5 sketch.',
      'With the button untouched, measure D2 against GND: COMPUTED expectation 5.0 V, and digitalRead reports HIGH, so the LED stays off.',
      'Press and hold the button: COMPUTED expectation 0 V at D2 (LOW), the LED lights, and the current through the internal pull-up is a COMPUTED 0.100–0.250 mA depending on the individual chip (too small and too internal to meter directly — it is verified by the voltage behaviour, not by breaking the circuit).',
      'Upload the S6 debounce sketch. Press the button once, firmly: the LED toggles once and stays. COMPUTED expectation from the model trace: a bounce burst is accepted exactly once, 51 ms after a bounce-free press begins.',
      'Tap the button as lightly and briefly as you can, several times: each accepted press toggles once. Rapid jabbing that never holds the button closed for 50 ms may be ignored entirely — that is the filter working as designed, not a fault.',
    ],
    expectedReading:
      'COMPUTED/SIMULATED expectations (not bench-tested): open = 5.0 V / HIGH / ≈ 0 mA; pressed = 0 V / LOW / 0.100–0.250 mA; model bounce burst (7 edges, 16 ms) counted 4 times naively and exactly once by the 50 ms debounce, accepted at t = 67 ms; clean-press latency 51 ms.',
    safetyPrecautions: [
      'Unplug USB before moving jumpers — the button\'s GND wire landing on 5 V while you rewire teaches nothing and can short the rail.',
      'Do not use pin 13 for this input (onboard LED holds it near 1.7 V); D2 is the lesson\'s pin.',
      'Confirm the LED\'s 220 Ω resistor is in its branch before powering — the input side is harmless, the output side still needs its resistor.',
    ],
  },
  simulationProcedure: {
    available: true,
    tool: 'Tinkercad Circuits (free web simulator) or the physical kit',
    steps: [
      'Build the circuit in Tinkercad: Uno, a pushbutton between D2 and GND, and the LED + 220 Ω branch on D9.',
      'Paste the S5 sketch exactly and run it: hold the simulated button and the LED lights; release it and the LED goes out — the inverted logic (pressed = LOW) driving a non-inverted display.',
      'Replace the code with the S6 debounce sketch and run: each click of the simulated button toggles the LED exactly once.',
      'Compare with the bounce-timing diagram: the simulator\'s button is well-behaved, so the 4-vs-1 count difference comes from the lesson\'s computed model trace of a real bouncing contact, not from the simulator.',
    ],
    expectedResult:
      'Simulated: S5 lights the LED while the button is held; S6 toggles once per press. The bounce figures (7-edge model burst, 4 naive counts, 1 accepted at t = 67 ms) are the computed model trace shown in the diagram.',
    executionStatus: 'INSTRUCTIONS_ONLY',
    executionNotes:
      'Authoring-time verification: both sketches compile-verified with arduino-cli (Arduino AVR core 1.8.8) and circuit behaviour validated by computational simulation — see the course build report. Not bench-tested.',
  },
  commonMisconceptions: [
    {
      misconception: 'Pressed should read HIGH — if it reads LOW, my code or wiring is upside down.',
      scientificReality:
        'With a pull-up resistor and the button wired to GND, pressed = LOW is the design working correctly: the resistor supplies the HIGH, and the button\'s only possible action is to pull the pin down to GND. Arduino\'s own INPUT_PULLUP documentation states the same inversion: HIGH = switch open, LOW = pressed. Write the code for the wiring you have: if (reading == LOW) means pressed.',
    },
    {
      misconception: 'pinMode(pin, INPUT) without any resistor is fine — the pin will keep whatever voltage it last had.',
      scientificReality:
        'A floating input has no defined voltage at all: its impedance is so high that stray fields from mains wiring, your hand, and nearby signals swing it across the ≈ 3.0 V threshold at random, so digitalRead returns noise. Every input needs a defined path to a rail — the internal pull-up (INPUT_PULLUP), an external pull-up, or an external pull-down. There is no fourth option.',
    },
    {
      misconception: 'Multiple toggles from one press mean the button is faulty or the code is buggy.',
      scientificReality:
        'The button is behaving like every mechanical contact ever made: the metal surfaces rebound for a few milliseconds, producing a burst of edges (7 over 16 ms in the lesson\'s model). Code that trusts raw edges counts the burst (4 presses); code that demands 50 ms of stability counts the press (1). Bounce is physics, and debouncing is the standard, expected cure — not a workaround for bad parts.',
    },
  ],
  troubleshootingMatrix: [
    {
      symptom: 'The reading is always LOW and the LED is always on, button or no button',
      probableCause: 'The button was wired to pin 13, whose onboard LED holds the pin near 1.7 V — below the ≈ 3.0 V HIGH threshold — whenever the pull-up is on; or the button\'s legs are bridged by a breadboard row so the pin is permanently tied to GND',
      diagnosticCheck: 'Confirm the button wire lands on D2, not D13. Power down and check the button straddles separate breadboard rows (its two connected leg-pairs must not share a row with the GND wire on both sides).',
      remedy: 'Move the input to D2 and re-seat the button so pressing it is the only path from the pin to GND.',
    },
    {
      symptom: 'One press sometimes toggles the LED several times (with direct-reading code)',
      probableCause: 'Contact bounce: the raw reading flickers through several HIGH/LOW edges over a few milliseconds, and every falling edge is treated as a new press',
      diagnosticCheck: 'Compare against the model burst in the bounce-timing diagram — 7 edges, 4 falling. If the symptom matches "several toggles, varying from press to press", it is bounce, not a wiring fault.',
      remedy: 'Use the S6 pattern: timestamp every raw change with millis() and accept a state only after 50 ms of stability (debounceDelay = 50).',
    },
    {
      symptom: 'The reading never changes: always HIGH even while the button is pressed hard',
      probableCause: 'The button is wired between the pin and 5 V instead of GND (with INPUT_PULLUP on, both states then read HIGH), or pinMode was left as plain INPUT so the pin floats and happens to sit HIGH',
      diagnosticCheck: 'Trace the button\'s far leg: it must land on GND. Then check setup() for pinMode(buttonPin, INPUT_PULLUP) — not INPUT.',
      remedy: 'Rewire button → GND and set INPUT_PULLUP; re-run the open/pressed voltage checks (5.0 V open, 0 V pressed).',
    },
  ],
  hardwareApplication:
    'This exact stage — switch to GND, pull-up inside the chip, software debounce — is inside appliance control panels, car door switches, industrial limit switches and every game controller: the switch wiring is one cheap wire, the resistor is free (it is in the microcontroller), and the 50 ms class of debounce runs in firmware. Learning it on a tactile button is learning the production pattern, not a toy version of it.',
  practiceQuestions: [
    {
      id: 'q-ard-07-1',
      question: 'The button is wired between D2 and GND with pinMode(2, INPUT_PULLUP), and nobody is touching it. What does digitalRead(2) return, and what is the pin voltage?',
      options: [
        'LOW, and the pin is at 0 V — nothing is pressing it to 5 V.',
        'HIGH, and the pin is at 5.0 V — the internal pull-up holds it there with ≈ 0 current flowing.',
        'LOW, and the pin is at 5.0 V — the pull-up inverts the reading.',
        'Random values — an unpressed button leaves the pin floating.',
      ],
      correctOptionIndex: 1,
      explanation:
        'With the button open there is no path to GND, so no current flows through the internal 20–50 kΩ pull-up, no voltage drops across it, and the pin rests at the full 5.0 V — above the ≈ 3.0 V threshold, so digitalRead returns HIGH. The pin is not floating: the pull-up is exactly the component that defines this state. Pressing the button is what produces LOW (0 V).',
      hint: 'Ask where the current can flow with the button open — and what the voltage drop across a resistor is when no current flows through it.',
    },
    {
      id: 'q-ard-07-2',
      question: 'A press produces the model bounce burst: 7 edges over 16 ms, settling LOW. How many presses does naive falling-edge counting record, and how many does the 50 ms millis() debounce accept?',
      options: [
        '7 presses naively; 1 accepted by the debounce.',
        '4 presses naively; exactly 1 accepted by the debounce, at t = 67 ms in the model.',
        '1 press either way — bounce is too fast for the chip to see.',
        '4 presses naively; 4 accepted — debounce only smooths the LED, not the count.',
      ],
      correctOptionIndex: 1,
      explanation:
        'Seven alternating edges starting HIGH→LOW contain 4 falling edges, and naive code treats each as a press: 4 toggles. The debounce restarts its stability clock at every edge; the last edge is at 16 ms, the reading then holds LOW for 50 ms, and the press is accepted exactly once (t = 67 ms in the 1 ms-step computed model). The cost of that certainty is a 51 ms response delay even on a bounce-free press.',
      hint: 'Count only the HIGH→LOW edges in H L H L H L H L — then ask when the 50 ms quiet period can first complete.',
    },
  ],
  masteryCheck: {
    prompt:
      'Sign off this input stage like an engineer: state the open and pressed pin voltages, readings and currents (with the datasheet range, not a single invented figure); justify INPUT_PULLUP against both external-resistor alternatives on current and parts; explain the pin-13 trap; and walk the model bounce burst through naive counting and through the S6 algorithm, including when the debounced press lands and what the filter costs on a clean press.',
    rubricCriteria: [
      'States open = 5.0 V / HIGH / ≈ 0 mA and pressed = 0 V / LOW / 0.100–0.250 mA, derived from RPU = 20–50 kΩ (0.250 mA at 20 kΩ, 0.143 mA at 35 kΩ, 0.100 mA at 50 kΩ).',
      'Compares external 10 kΩ pull-up or pull-down wiring at 0.500 mA while pressed — twice the worst-case internal current — and names the internal pull-up\'s parts advantage.',
      'Explains that pin 13\'s onboard LED holds the pin near 1.7 V with the pull-up on, below the ≈ 3.0 V HIGH threshold, so it reads LOW regardless of the button.',
      'Counts the model burst correctly (7 edges, 4 falling → 4 naive presses) and traces the debounce to exactly 1 accepted press at t = 67 ms, honestly stating the 51 ms bounce-free latency cost.',
    ],
  },
  sources: [
    {
      id: 'src-ard7-avr-datasheet',
      type: 'WEB',
      title: 'ATmega328P Datasheet (Microchip) — I/O pin pull-up resistor RPU = 20–50 kΩ, digital input thresholds',
      referenceOrUrl: 'https://www.microchip.com/en-us/product/ATmega328P',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
    {
      id: 'src-ard7-language-ref',
      type: 'WEB',
      title: 'Arduino Language Reference — pinMode INPUT_PULLUP, digitalRead (HIGH = switch open, LOW = pressed with pull-up wiring)',
      referenceOrUrl: 'https://docs.arduino.cc/language-reference',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
    {
      id: 'src-ard7-debounce-example',
      type: 'WEB',
      title: 'Arduino official examples — Debounce example (debounceDelay = 50 ms, millis()-based stability timing)',
      referenceOrUrl: 'https://github.com/arduino/arduino-examples',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
  ],
  bookReferences: [],
  relatedLessonIds: ['ard-digital-output-blink'],
  punjabiSummary:
    'Digital Input: Button ਨੂੰ D2 ਅਤੇ GND ਵਿਚਕਾਰ ਲਗਾਓ ਅਤੇ pinMode ਵਿੱਚ INPUT_PULLUP ਵਰਤੋ — chip ਦੇ ਅੰਦਰਲਾ 20–50 kΩ pull-up resistor pin ਨੂੰ 5 V ’ਤੇ ਰੱਖਦਾ ਹੈ। Button ਖੁੱਲ੍ਹਾ ਹੋਵੇ ਤਾਂ pin HIGH (5.0 V) ਪੜ੍ਹਦਾ ਹੈ ਅਤੇ current ਲਗਭਗ 0 ਹੈ; button ਦਬਾਉਣ ’ਤੇ pin LOW (0 V) ਹੋ ਜਾਂਦਾ ਹੈ ਅਤੇ current ਸਿਰਫ਼ 0.100–0.250 mA ਵਗਦਾ ਹੈ। Button ਦੇ contacts ਕੁਝ milliseconds ਲਈ bounce ਕਰਦੇ ਹਨ, ਇਸ ਲਈ millis() ਨਾਲ 50 ms ਦੀ debounce ਵਰਤੋ — ਇੱਕ press ਦਾ ਮਤਲਬ ਸਿਰਫ਼ ਇੱਕ toggle। Pin 13 input ਲਈ ਨਾ ਵਰਤੋ, ਕਿਉਂਕਿ ਉਸ ਦੀ onboard LED pin ਨੂੰ ਲਗਭਗ 1.7 V ’ਤੇ ਰੱਖਦੀ ਹੈ।',
  codeExamples: [
    {
      id: 'ard-l07-ex1',
      title: 'Button with INPUT_PULLUP: press to light',
      code: `// Button with INPUT_PULLUP: press to light the LED on pin 9.
// The button is wired between pin 2 and GND - no external resistor.
// INPUT_PULLUP connects pin 2 to 5 V through the chip's internal
// 20k-50k pull-up resistor, so the pin reads HIGH while the button
// is open and LOW while it is pressed. Pressed = LOW.

const int buttonPin = 2;
const int ledPin = 9;

void setup() {
  pinMode(buttonPin, INPUT_PULLUP);
  pinMode(ledPin, OUTPUT);
}

void loop() {
  int reading = digitalRead(buttonPin);
  if (reading == LOW) {              // button pressed: pin pulled to GND
    digitalWrite(ledPin, HIGH);      // LED on
  } else {                           // button open: pull-up holds pin at 5 V
    digitalWrite(ledPin, LOW);       // LED off
  }
}
`,
      explanation:
        'The whole input stage is one pinMode line: INPUT_PULLUP connects the internal resistor, so the button needs no parts at all — just a wire to GND. The logic is inverted by design: the loop lights the LED when the reading is LOW, because LOW is what "pressed" means in this wiring.',
      lineNotes: [
        { line: 'const int buttonPin = 2;', note: 'The input lives on D2 — deliberately not pin 13, whose onboard LED would hold the pin near 1.7 V and make it read LOW forever.' },
        { line: 'pinMode(buttonPin, INPUT_PULLUP);', note: 'The most important line in the lesson: it connects the chip\'s internal 20–50 kΩ pull-up resistor between D2 and 5 V. No external resistor is wired anywhere.' },
        { line: 'pinMode(ledPin, OUTPUT);', note: 'Pin 9 is the familiar Lesson 5 output — the LED branch with its 220 Ω resistor that displays the button\'s state.' },
        { line: 'int reading = digitalRead(buttonPin);', note: 'Sample the pin: HIGH (5.0 V) while the button is open, LOW (0 V) while it is pressed — the inverted INPUT_PULLUP convention.' },
        { line: 'if (reading == LOW) {              // button pressed: pin pulled to GND', note: 'Pressed = LOW. The button dragged the pin down against the pull-up; only 0.100–0.250 mA flows while it is held.' },
        { line: 'digitalWrite(ledPin, HIGH);      // LED on', note: 'LED on while pressed. The display is non-inverted even though the input is — the if/else is where the translation happens.' },
      ],
    },
    {
      id: 'ard-l07-ex2',
      title: 'Debounce: one press, one toggle',
      code: `// Toggle an LED with one clean press: millis() debounce.
// Same wiring as the previous sketch: button between pin 2 and GND
// (INPUT_PULLUP), LED on pin 9 with its 220 ohm resistor.
// A real button's contacts bounce for a few milliseconds, so a raw
// reading flickers. This sketch only trusts a reading after it has
// stayed stable for 50 ms - the debounce time used by Arduino's own
// Debounce example.

const int buttonPin = 2;
const int ledPin = 9;

int ledState = LOW;                       // current LED state
int lastReading = HIGH;                   // previous raw reading (HIGH = open)
int stableState = HIGH;                   // last trusted (debounced) state
unsigned long lastChangeTime = 0;         // when the raw reading last changed
const unsigned long debounceDelay = 50;   // ms a reading must stay stable

void setup() {
  pinMode(buttonPin, INPUT_PULLUP);
  pinMode(ledPin, OUTPUT);
  digitalWrite(ledPin, ledState);
}

void loop() {
  int reading = digitalRead(buttonPin);

  if (reading != lastReading) {
    lastChangeTime = millis();            // pin just changed (or bounced):
  }                                       // restart the stability clock

  if ((millis() - lastChangeTime) > debounceDelay) {
    // The reading has been stable for over 50 ms: it can be trusted.
    if (reading != stableState) {
      stableState = reading;              // a real, settled change
      if (stableState == LOW) {           // ...and it is a press
        ledState = (ledState == LOW) ? HIGH : LOW;  // toggle the LED
        digitalWrite(ledPin, ledState);
      }
    }
  }

  lastReading = reading;
}
`,
      explanation:
        'Same wiring, smarter reading: the sketch timestamps every raw change with millis() and only trusts a reading that has stayed stable for 50 ms — the debounce time from Arduino\'s own Debounce example. On the lesson\'s model burst (7 edges over 16 ms) naive counting toggles 4 times; this algorithm toggles exactly once.',
      lineNotes: [
        { line: 'int stableState = HIGH;                   // last trusted (debounced) state', note: 'stableState is the belief the rest of the program acts on. Raw readings never touch the LED directly — only stableState changes can.' },
        { line: 'const unsigned long debounceDelay = 50;   // ms a reading must stay stable', note: 'The stability demand: 50 ms, the value used by Arduino\'s official Debounce example. Long enough to outlast a bounce burst, short enough to feel instant.' },
        { line: 'if (reading != lastReading) {', note: 'Any raw change — a real press edge or one bounce — enters this block and restarts the clock. Bounces keep postponing their own acceptance until they stop.' },
        { line: 'lastChangeTime = millis();            // pin just changed (or bounced):', note: 'Restart the stability clock at the most recent edge. In the model burst the last restart is at 16 ms, so acceptance can happen at 66–67 ms at the earliest.' },
        { line: 'if ((millis() - lastChangeTime) > debounceDelay) {', note: 'The trust test: has the reading survived unchanged for over 50 ms? Only then may it replace stableState.' },
        { line: 'ledState = (ledState == LOW) ? HIGH : LOW;  // toggle the LED', note: 'Runs once per accepted press (accepted state LOW), so one physical press — however bouncy — produces exactly one toggle.' },
      ],
    },
  ],
};
