import type { ArduinoLesson } from '../../codeExampleTypes';

/**
 * Arduino Lesson 14 — Actuators: Servo, Buzzer & Relay.
 * Numbers ONLY from the build brief (TowerPro SG90 datasheet values;
 * Servo library 1.3.0 installed source; Songle SRD-05VDC-SL-C
 * datasheet): servo frame 20 ms, nominal band 1000 µs = 0°,
 * 1500 µs = 90°, 2000 µs = 180° (5.00%–10.00% duty); library defaults
 * MIN 544 / MAX 2400 / DEFAULT 1500 µs; AVR Servo uses Timer1 ⇒ PWM
 * on D9/D10 stops while attached; SG90 currents are TYPICAL figures
 * (moving ≈ 250 mA, stall ≈ 650 mA — clones vary). Relay driver MNA:
 * base (5 − 0.7)/1 kΩ = 4.300 mA; coil (5 − 0.2)/70 Ω = 68.571 mA;
 * coil sees 4.8 V vs 3.75 V pull-in; forced β ≈ 16. Buzzer MNA
 * (167 Ω model): (5 − 0.2)/167 = 28.743 mA ≤ 30 mA rated max.
 * SAFETY SCOPE: relay contacts in this course switch low-voltage DC
 * demo loads only — mains wiring is out of scope. Sketches S17/S18
 * compile-verified with arduino-cli for arduino:avr:uno; behaviour
 * simulation/computation-checked, never bench-tested.
 */
export const LESSON_ARD_14_ACTUATORS: ArduinoLesson = {
  id: 'ard-servo-buzzer-relay',
  stageId: 'STAGE_4_ARDUINO',
  chapterId: 'ch-13-arduino',
  level: 'LEVEL_4_SYSTEMS',
  depthClassification: 'CORE',
  difficulty: 'INTERMEDIATE',
  moduleTitle: 'Module 8: Arduino & Microcontroller Projects',
  title: 'Actuators: Servo, Buzzer & Relay',
  shortDescription:
    'Arduino actuators — making the board move, sound and switch. A servo motor arduino build (SG90) steers by pulse width: 1000 µs = 0°, 1500 µs = 90°, 2000 µs = 180° inside a 20 ms frame the Servo library repeats for you. An active buzzer sounds on steady DC — but at up to 30 mA it goes through a transistor driver, not a bare pin. And an arduino relay stage is designed properly here: a 1 kΩ base resistor feeding 4.300 mA lets a small transistor carry the coil\'s 68.571 mA, with a flyback diode across the coil — switching low-voltage DC demo loads only; mains is out of scope for this course.',
  estimatedMinutes: 60,
  learningObjectives: [
    'Wire an SG90 servo (brown GND, red +5 V, orange signal to D9) and convert angle to pulse width with pulse(θ) = 1000 + (θ/180) × 1000 µs — 45° → 1250 µs, 6.25% of the 20 ms frame — while stating how the Servo library\'s own 544–2400 µs mapping differs from the nominal 1–2 ms teaching band.',
    'Budget servo power honestly with TYPICAL SG90 currents: moving ≈ 250 mA + Uno ≈ 50 mA = 300 mA fits the 500 mA USB polyfuse, but a stalled servo ≈ 650 + 50 = 700 mA exceeds it — so a loaded servo gets an external 5 V supply with a common ground.',
    'Design the relay driver stage end to end: 1 kΩ base resistor → Ib = 4.300 mA from the pin; transistor carries the coil\'s 68.571 mA from the rail; coil sees 4.8 V against a 3.75 V pull-in; forced β ≈ 16 guarantees saturation; a flyback diode absorbs the switch-off spike.',
    'Drive an active buzzer (TMB12A05 class, ≤ 30 mA rated max) through the same transistor stage — computed 28.743 mA through the driver — and state the course safety scope plainly: relay contacts here switch low-voltage DC demo loads only, never mains.',
  ],
  prerequisites: ['ard-pwm-analog-write', 'ard-digital-input-buttons'],
  whyItMatters:
    'Sensors made the board aware; actuators make it matter. A servo turns a number into an angle (a robot\'s steering, a scanner\'s sweep — Lesson 17 aims its distance sensor with one), a buzzer turns events into sound you can hear from the next room, and a relay lets a 5 V logic signal switch a load far bigger than itself. This lesson is also where power stops being a detail: a servo\'s appetite (hundreds of milliamps, more when stalled) and a relay coil\'s 68.571 mA are both far beyond what a pin should carry, so the chapter\'s recurring discipline — pins give signals, rails give power, transistors stand between them — becomes a designed circuit you calculate, not a rule you recite. The relay driver you design here (base resistor, forced β, flyback diode) is the same stage inside every relay module, every motor driver input and most industrial interfaces: learn it once, recognise it everywhere.',
  intuitionAnalogy:
    'The servo is a valet who only understands one instruction, repeated patiently: every 20 ms a pulse arrives, and its WIDTH is the order — a short 1 ms pulse means "go fully left", 1.5 ms "stand centre", 2 ms "go fully right". The servo\'s internal electronics compare that order with the shaft\'s actual position and drive the little motor until they match, then hold. You never steer it continuously; you just keep restating the order 50 times a second, which is exactly the tedious part the Servo library does for you. The relay is a different creature: a switch with a magnet for a finger. Pass current through its coil and the magnet pulls the contacts across — the logic side and the load side never touch electrically. But the magnet is greedy (about 69 mA) and rude (it kicks back a voltage spike when released), so it gets a handler: the transistor, a strong finger the pin can move with 4.3 mA, and the flyback diode, a padded wall for the kick. The buzzer is the simplest of the three: an active buzzer is a tiny siren with its own oscillator inside — give it steady DC through the same kind of driver and it sings one fixed note.',
  microscopicPhysics:
    'Inside the SG90, a potentiometer on the output shaft reports the shaft\'s angle as a voltage; the control board compares it with the incoming pulse width and drives the DC motor through a small gear train until the error is zero — a complete feedback loop in a 9 g box, which is why a servo holds its angle against disturbance instead of drifting like a free motor. Its speed (≈ 0.1 s per 60° at 4.8 V) and stall torque (1.8 kg·cm at 4.8 V) are set by that motor and gearing, and its current is set by the load: a few mA idle, typically 100–250 mA moving, ≈ 650 mA when the shaft is held stalled — typical figures that vary between clones. In the relay, the coil is an electromagnet: 68.571 mA through its 70 Ω winding pulls the armature across against a spring, moving the Form C contacts. A coil is an inductor, so at switch-off its collapsing field tries to keep the current flowing and would spike the transistor\'s collector far above the rail; the flyback diode gives that current a safe circular path, carrying the ~69 mA briefly while the energy dies as heat. The transistor stage works because of forced saturation: the base is deliberately fed 4.300 mA, far more than the coil current divided by any plausible transistor β, so the device is driven hard ON with only ≈ 0.2 V across it — cool, decisive switching instead of a half-open, heating valve.',
  formalDefinition:
    'A hobby servo (SG90 class: supply 4.8–6 V; stall torque 1.8 kg·cm at 4.8 V; speed ≈ 0.1 s/60° at 4.8 V; mass 9 g) positions its shaft by a pulse train: one pulse every 20 ms (50 Hz) whose width encodes angle — the standard teaching band is 1000 µs = 0°, 1500 µs = 90°, 2000 µs = 180°, with a wider usable window of ≈ 500–2400 µs found in maker documentation. The Arduino Servo library (1.3.0) generates this train; its source defaults are MIN_PULSE_WIDTH 544 µs, MAX_PULSE_WIDTH 2400 µs, DEFAULT_PULSE_WIDTH 1500 µs, and write() maps 0–180° onto 544–2400 µs; on AVR it uses Timer1, so analogWrite PWM on D9 and D10 is disabled while a servo is attached. A relay (Songle SRD-05VDC-SL-C: coil 5 VDC, 70 Ω ±10%, 71.4 mA nominal, ≈ 0.36 W; pull-in ≤ 75% of nominal = 3.75 V; drop-out ≥ 10%; Form C / SPDT contacts; operate ≤ 10 ms, release ≤ 5 ms) switches a galvanically separate load circuit; driven from logic it requires a transistor stage and a flyback diode, both of which a relay MODULE carries on board (its trigger input then takes roughly 15–20 mA). An ACTIVE buzzer contains its own oscillator — steady DC in, steady tone out; a PASSIVE buzzer has none and needs a tone() square wave. SAFETY SCOPE FOR THIS COURSE: relay contacts are used here only for low-voltage DC demonstration loads; mains wiring is out of scope for this lesson and this course.',
  coreTheory:
    'Three actuators, one power discipline. (1) THE SERVO\'S LANGUAGE (see the pulse-frame diagram): position is a pulse width inside a 20 ms frame — 1000 µs = 0° (5.00% duty), 1250 = 45° (6.25%), 1500 = 90° (7.50%), 1750 = 135° (8.75%), 2000 = 180° (10.00%). Note how small the signal\'s share of the frame is: the information lives in a sliver of each 20 ms, and the long quiet gaps are normal. The Servo library speaks this language from write(angle) — but know its accent: the library\'s source maps 0–180° onto its own 544–2400 µs defaults, wider than the nominal SG90 band, so a library-driven servo may push a cheap servo against its end stops at the extremes; the 1–2 ms band remains the standard teaching band and the safe mental model. One more library fact with teeth: on the Uno the Servo library uses Timer1, and Timer1 also generates PWM for D9 and D10 — attach a servo and analogWrite on D9/D10 stops working (the servo in this lesson sits on D9 precisely because it needs the library\'s signal, not PWM). POWER: the servo is fed from the 5 V rail or an external 5 V supply, never from the signal pin. Budget with TYPICAL figures (clones vary): moving ≈ 250 mA + the Uno\'s ≈ 50 mA = 300 mA, inside the USB port\'s 500 mA polyfuse; but stall the servo — grip the horn — and ≈ 650 + 50 = 700 mA exceeds 500 mA, the polyfuse heats and the board browns out and resets. The cure is an external 5 V supply for the servo with its ground joined to the Uno\'s ground: supplies may differ, grounds must not. (2) THE RELAY DRIVER, DESIGNED (the worked example): the coil wants (5 − 0.2)/70 Ω = 68.571 mA — three times the 20 mA pin guidance — so D7 drives a transistor\'s base through 1 kΩ: Ib = (5 − 0.7)/1000 = 4.300 mA, a comfortable pin load. The transistor, saturated, drops ≈ 0.2 V, leaving the coil 4.8 V — comfortably above the datasheet pull-in of 3.75 V (≤ 75% of 5 V). The forced β is 68.571/4.300 ≈ 16, far below any small transistor\'s natural β, which is precisely the guarantee of hard saturation. Across the coil, the flyback diode waits reverse-biased; at switch-off it carries the coil\'s ~69 mA around the loop until the stored energy fades. A relay MODULE packages exactly this stage on board — driver, diode, and an input that takes roughly 15–20 mA — which is why the module in the APPLICATION photo can connect to a pin directly while the bare relay cannot. The contacts themselves (Form C: COM, NO, NC) are rated 10 A 250 VAC / 10 A 30 VDC as approval ratings, with the datasheet\'s real design limits lower (switching power 800 VA / 240 W max; 3 A for inductive loads) — and none of that headroom changes this course\'s scope: LOW-VOLTAGE DC DEMO LOADS ONLY. Mains wiring is out of scope for this lesson — full stop. (3) THE BUZZER, SAME STAGE: an active buzzer of the TMB12A05 class is rated 5 V, ≤ 30 mA max. Modelled at 167 Ω (5 V/30 mA), through the saturated driver it draws (5 − 0.2)/167 = 28.743 mA — inside its rating, but above the 20 mA pin guidance, so it too goes through a transistor stage on D8 rather than hanging on a bare pin. Steady HIGH = steady tone (its oscillator is internal); a passive buzzer would instead need tone() to synthesise the wave.',
  mathematicalModel: [
    {
      id: 'eq-ard14-servo-pulse',
      name: 'Servo Pulse Width from Angle (Nominal Band)',
      latex: '\\text{pulse}(\\theta) = 1000 + \\frac{\\theta}{180} \\times 1000\\ \\mu\\text{s};\\quad \\theta = 45° \\Rightarrow 1250\\ \\mu\\text{s} = \\frac{1250}{20000} = 6.25\\%\\ \\text{of the 20 ms frame}',
      plain: 'Pulse width = 1000 µs + (angle/180) × 1000 µs, inside a repeating 20 ms (50 Hz) frame',
      variables: [
        { symbol: '\\theta', meaning: 'Commanded shaft angle', unit: 'Degrees (0–180)' },
        { symbol: '\\text{pulse}(\\theta)', meaning: 'HIGH pulse width the servo expects for that angle in the nominal teaching band (1000 µs = 0°, 2000 µs = 180°)', unit: 'Microseconds (1000–2000)' },
        { symbol: 'T_{\\text{frame}}', meaning: 'The repeating frame period — 20 ms, i.e. 50 pulses per second; duty runs 5.00% (0°) to 10.00% (180°)', unit: 'Milliseconds (20)' },
      ],
      workedSubstitution:
        'θ = 45°: pulse = 1000 + (45/180) × 1000 = 1000 + 0.25 × 1000 = 1250 µs. As a share of the frame: 1250 µs / 20000 µs = 6.25%. The full nominal table: 0° → 1000 µs (5.00%), 45° → 1250 (6.25%), 90° → 1500 (7.50%), 135° → 1750 (8.75%), 180° → 2000 µs (10.00%).',
      result: '45° → 1250 µs pulse = 6.25% duty in the 20 ms frame',
    },
    {
      id: 'eq-ard14-relay-driver',
      name: 'Relay Driver Stage: Base Current, Coil Current, Forced β',
      latex: 'I_b = \\frac{5 - 0.7}{1000} = 4.300\\ \\text{mA};\\quad I_{\\text{coil}} = \\frac{5 - 0.2}{70} = 68.571\\ \\text{mA};\\quad \\beta_{\\text{forced}} = \\frac{68.571}{4.300} \\approx 16',
      plain: 'Base current = (supply − Vbe) / base resistor; coil current = (supply − Vce(sat)) / coil resistance; forced β = coil current / base current',
      variables: [
        { symbol: 'I_b', meaning: 'Base current delivered by pin D7 through the 1 kΩ base resistor (Vbe ≈ 0.7 V) — the pin\'s entire load in this stage', unit: 'Milliamps (4.300)' },
        { symbol: 'I_{\\text{coil}}', meaning: 'Collector/coil current from the 5 V rail through the 70 Ω coil, with the saturated transistor dropping ≈ 0.2 V (Vce(sat))', unit: 'Milliamps (68.571)' },
        { symbol: '\\beta_{\\text{forced}}', meaning: 'The ratio the circuit IMPOSES on the transistor; designing it far below the device\'s natural β is what guarantees saturation', unit: 'Ratio (≈ 16)' },
      ],
      workedSubstitution:
        'Ib = (5 − 0.7) V / 1000 Ω = 4.3/1000 = 4.300 mA from the pin. Coil: the coil sees 5 − 0.2 = 4.8 V, so Icoil = 4.8/70 Ω = 68.571 mA from the rail — matching the datasheet\'s 71.4 mA nominal class for a 70 Ω coil. Forced β = 68.571/4.300 = 15.9 ≈ 16. Coil voltage check: 4.8 V > 3.75 V pull-in (≤ 75% of 5 V) ✓.',
      result: 'Pin supplies 4.300 mA; transistor carries 68.571 mA; forced β ≈ 16 ⇒ saturation assured; coil 4.8 V > 3.75 V pull-in ✓',
    },
  ],
  derivationSteps: [
    'Derive the servo table from the band endpoints: the nominal band spans 1000 µs (0°) to 2000 µs (180°), so each degree is worth 1000/180 ≈ 5.56 µs and pulse(θ) = 1000 + θ × 5.56 µs — giving 1250 µs at 45° and 1750 µs at 135°, each then expressed as a percentage of the 20000 µs frame.',
    'Contrast with the library before trusting either: the Servo library\'s source defaults (MIN 544, MAX 2400, DEFAULT 1500 µs) mean write() maps 0–180° onto a WIDER window than the nominal band — the same write(45) therefore produces a different absolute width from the library than the nominal table suggests, and extremes may press a clone servo against its stops.',
    'Size the relay base resistor from the load backwards: the coil needs 68.571 mA; choose a forced β of ≈ 16 (deep saturation) ⇒ Ib ≈ 4.3 mA; then Rb = (5 − 0.7)/4.3 mA ≈ 1000 Ω = 1 kΩ, a standard value that lands the arithmetic exactly on the brief\'s figures.',
    'Verify the stage against the relay datasheet, not just Ohm\'s law: coil voltage 4.8 V must exceed pull-in 3.75 V ✓; pin current 4.300 mA must sit well under the 20 mA guidance ✓; and the flyback diode must be able to carry the coil current at switch-off — ~69 mA, which any 1N4148-class or 1N400x diode carries amply.',
    'Run the same driver arithmetic for the buzzer: modelled at 167 Ω (its 5 V/30 mA rating), it draws (5 − 0.2)/167 = 28.743 mA through the saturated transistor — legal for the buzzer (≤ 30 mA), illegal as a bare-pin load (> 20 mA guidance). Same stage, second job.',
    'Close with the power budget that decides the servo\'s supply: typical moving ≈ 250 mA + Uno ≈ 50 mA = 300 mA < 500 mA USB polyfuse ✓; stalled ≈ 650 + 50 = 700 mA > 500 mA ✗ — hence the external-5 V-with-common-ground rule for any servo doing real work.',
  ],
  assumptions: [
    'SG90 currents (idle a few mA, moving ≈ 100–250 mA, stall ≈ 650 mA) are TYPICAL figures from maker documentation that vary between clones — every budget in this lesson labels them typical and designs to the stall case, not the average.',
    'Transistor figures (Vbe ≈ 0.7 V, Vce(sat) ≈ 0.2 V) are the standard small-signal design values used in the brief\'s MNA-solved stage; the solver\'s results (4.300 mA, 68.571 mA, 28.743 mA) are computed, not bench-tested.',
    'The buzzer is modelled as 167 Ω from its rating (5 V at ≤ 30 mA, TMB12A05 class) — a worst-case model for current, exactly the conservative direction for driver design.',
  ],
  workedExample: {
    problemStatement:
      'Design the relay driver stage for sketch S18 from scratch. The bare SRD-05VDC-SL-C relay has a 70 Ω, 5 V coil. Pin D7 may comfortably supply only a few mA. (a) Choose the transistor\'s base current and base resistor so the stage saturates decisively. (b) Compute the coil current and the voltage the coil actually sees. (c) Check the coil voltage against the datasheet pull-in. (d) State what the flyback diode must carry, and when.',
    givenValues: {
      'Coil': '70 Ω, nominal 5 VDC (datasheet nominal current 71.4 mA class); pull-in ≤ 75% of nominal = 3.75 V',
      'Transistor design values': 'Vbe ≈ 0.7 V when on; Vce(sat) ≈ 0.2 V when driven into saturation',
      'Pin budget': 'A few mA comfortably; 20 mA is the per-pin guidance ceiling — the coil current itself is far beyond a pin',
      'Design target': 'Forced β ≈ 16 — far below the transistor\'s natural β, so saturation is guaranteed, not hoped for',
    },
    stepByStepSolution: [
      'Step 1 (a): Work backwards from the load. The coil will need about (5 − 0.2)/70 ≈ 68.6 mA. For a forced β of ≈ 16, the base needs 68.6/16 ≈ 4.3 mA. Size the resistor: Rb = (5 − 0.7)/4.3 mA = 4.3 V / 0.0043 A = 1000 Ω — choose the standard 1 kΩ.',
      'Step 2 (b): With Rb = 1 kΩ fitted, the pin delivers Ib = (5 − 0.7)/1000 = 4.300 mA exactly (MNA-solved). The saturated transistor drops ≈ 0.2 V, so the coil sees 5 − 0.2 = 4.8 V and draws Icoil = 4.8/70 = 68.571 mA from the 5 V rail — the pin never touches this current.',
      'Step 3 (c): Pull-in check: the datasheet guarantees the relay pulls in at or below 75% of nominal coil voltage = 3.75 V. The coil sees 4.8 V — a full volt above the threshold. The relay will switch decisively (datasheet operate time ≤ 10 ms).',
      'Step 4 (d): The flyback diode sits across the coil, reverse-biased while the relay is on. At switch-off the coil\'s inductance tries to keep its 68.571 mA flowing; the diode conducts that ~69 mA around the coil loop until the energy dissipates. A 1N4148-class or any 1N400x diode carries this amply — omitting it is what kills driver transistors.',
      'Step 5 (sanity): Forced β = 68.571/4.300 ≈ 16 ✓ saturation assured; pin load 4.300 mA ≪ 20 mA ✓; and the identical stage on D8 runs the buzzer at a computed 28.743 mA — one design, two actuators.',
    ],
    finalAnswer: 'Rb = 1 kΩ → Ib = 4.300 mA from D7; coil sees 4.8 V and draws 68.571 mA from the rail; 4.8 V > 3.75 V pull-in ✓; forced β ≈ 16 ⇒ saturated; flyback diode carries ~69 mA briefly at switch-off',
  },
  circuitDiagram: {
    title: 'Servo on D9, Relay Driver Stage on D7, Buzzer Driver Stage on D8',
    circuitId: 'ard-l14-servo-buzzer-relay-wiring',
    type: 'SCHEMATIC',
    asciiDiagram: `  SERVO (SG90):  brown --- GND      red --- 5 V rail (or external
                 orange -- D9        5 V + COMMON GROUND)
                 Signal pin carries the pulse only, never power.
  RELAY STAGE:   D7 ---[ 1 kohm ]--- base   transistor
                 collector --- relay coil --- 5 V rail
                 flyback diode ACROSS the coil (band to 5 V side)
                 Ib = 4.300 mA; coil = 68.571 mA at 4.8 V.
                 Contacts COM/NO switch LOW-VOLTAGE DC demos ONLY.
  BUZZER STAGE:  D8 ---[ 1 kohm ]--- base   transistor
                 collector --- active buzzer --- 5 V rail
                 (5 - 0.2)/167 = 28.743 mA through the driver.
  On a relay MODULE the driver + diode are on board: D7 -> IN.`,
    schematicNodes: ['Servo: brown → GND, red → 5 V (external 5 V option, common ground), orange → D9', 'D7 → 1 kΩ → transistor base; collector → relay coil → 5 V; flyback diode across coil', 'Relay contacts COM/NO/NC — low-voltage DC demo loads only', 'D8 → 1 kΩ → transistor base; collector → active buzzer → 5 V'],
    diagramExplanation: {
      whatItRepresents: 'The complete actuator build: one signal-driven servo and two identical transistor driver stages — one switching the relay coil, one sounding the buzzer — so the pin-versus-rail division of labour is visible in the wiring itself.',
      keyParts: ['SG90 three-wire lead: brown GND, red +5 V, orange signal', 'Two 1 kΩ base resistors — the pins\' only loads (4.300 mA each)', 'Flyback diode across the relay coil, band toward the 5 V side', 'Relay contacts COM / NO / NC, kept to low-voltage DC demo loads in this course'],
      signalRelationships: 'D9 carries only a timed pulse; the servo\'s working current comes from the rail or the external supply. D7 and D8 each source 4.300 mA of base current; their transistors carry 68.571 mA (coil) and 28.743 mA (buzzer) drawn from the 5 V rail. Grounds of every supply are common, or the signals have no shared reference.',
      whatToNotice: 'The symmetry: relay and buzzer use the SAME stage because they present the same problem — a load current (68.571 mA, 28.743 mA) beyond pin guidance. And the servo\'s external-supply option is drawn in from the start, because the stall budget (700 mA > 500 mA polyfuse) makes it a design decision, not an afterthought.',
      commonMistake: 'Powering the servo from the pin side of the circuit or forgetting the common ground with an external supply (servo dead or jittering, board resetting under load) — and omitting the flyback diode on a hand-built relay stage, which lets the coil\'s switch-off spike destroy the transistor.',
    },
  },
  visuals: [
    {
      id: 'ard-l14-v1',
      kind: 'PHOTO',
      placement: 'INTRO',
      title: 'The TowerPro SG90 micro servo',
      caption:
        'A TowerPro SG90 micro servo with its 3-wire lead — brown (GND), red (+5 V) and orange (signal) all visible, in that order. Memorise the colours: the red wire belongs on the power rail, the orange on the signal pin, and swapping them is the classic first-servo mistake. Photo: Suyash Dwivedi, Wikimedia Commons, CC BY-SA 4.0 — https://commons.wikimedia.org/wiki/File:Tower_Pro_SG90_micro_servo_motor.jpg',
      photo: {
        src: '/photos/ard-l14-sg90.jpg',
        alt: 'A TowerPro SG90 micro servo with its three-wire lead in brown, red and orange',
        fileName: 'Tower_Pro_SG90_micro_servo_motor.jpg',
        credit: 'Suyash Dwivedi',
        license: 'CC BY-SA 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Tower_Pro_SG90_micro_servo_motor.jpg',
      },
    },
    {
      id: 'ard-l14-v2',
      kind: 'DIAGRAM',
      placement: 'THEORY',
      title: 'Wiring: servo on D9, relay stage on D7, buzzer stage on D8',
      caption:
        'The servo on D9 with its external-5 V option and common ground drawn in; the relay stage on D7 (1 kΩ base resistor, transistor, flyback diode across the coil, COM/NO contacts for low-voltage DC only); and the buzzer stage on D8 built from the identical driver. Pins supply 4.300 mA of base current; the rail supplies the loads.',
      primary: true,
      diagramId: 'ard-d-servo-buzzer-relay-wiring',
    },
    {
      id: 'ard-l14-v3',
      kind: 'PROCESS',
      placement: 'MECHANISM',
      title: 'The servo pulse frame: width is the angle',
      caption:
        'Three 20 ms frames side by side with pulses of 1.0 ms (0°, 5.00%), 1.5 ms (90°, 7.50%) and 2.0 ms (180°, 10.00%) — the whole language of servo control is the width of that sliver, repeated 50 times a second by the Servo library.',
      diagramId: 'ard-p-servo-pulse-frame',
    },
    {
      id: 'ard-l14-v4',
      kind: 'PHOTO',
      placement: 'APPLICATION',
      title: 'The one-channel relay module (SRD-05VDC-SL-C)',
      caption:
        'A one-channel relay module built around the SRD-05VDC-SL-C: its printed contact ratings (10 A 250 VAC / 10 A 30 VDC) are legible on the relay case, the input pins are marked S / + / −, and the onboard driver transistor and flyback diode — the very stage this lesson designs by hand — sit beside the relay. Those printed ratings are approval maximums, not a design invitation: in this course the contacts switch low-voltage DC demo loads only, and mains wiring is out of scope. Photo: Suyash Dwivedi, Wikimedia Commons, CC BY-SA 4.0 — https://commons.wikimedia.org/wiki/File:SRD-05VDC-SL-C_5V_one-channel_relay_module.jpg',
      photo: {
        src: '/photos/ard-l14-relay.jpg',
        alt: 'A one-channel relay module with an SRD-05VDC-SL-C relay showing printed ratings of 10 A 250 VAC and 10 A 30 VDC, S plus minus input pins, and the onboard driver transistor and diode',
        fileName: 'SRD-05VDC-SL-C_5V_one-channel_relay_module.jpg',
        credit: 'Suyash Dwivedi',
        license: 'CC BY-SA 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:SRD-05VDC-SL-C_5V_one-channel_relay_module.jpg',
      },
    },
  ],
  practicalInterpretation: [
    'Forced β is a design promise, not a transistor property: by feeding the base 4.300 mA for a 68.571 mA load (β_forced ≈ 16) you guarantee saturation regardless of the individual transistor\'s natural gain spread — which is why production designs use this arithmetic instead of trusting a datasheet β measured under gentler conditions.',
    'A library\'s defaults are a design decision someone made for you: the Servo library\'s 544–2400 µs window is wider than the SG90\'s nominal 1–2 ms band. Knowing both numbers tells you why a servo may strain at write(0) or write(180) — and that attach(pin, min, max) exists to narrow the window when it matters.',
    'Power budgets are done at the worst case, not the typical case — but labelled honestly: the USB supply is fine for a sweeping unloaded servo (300 mA typical total) and wrong for a stalled one (700 mA), so the external-supply rule is really a stall rule. Typical figures, stated as typical, are what make the budget trustworthy.',
    'The relay module and the hand-built stage are the same circuit wearing different clothes: recognising the transistor + diode pair on the module\'s board (see the APPLICATION photo) means you can debug a module, replace it with discretes, or design the stage into your own board — the skill transfers, the part number doesn\'t have to.',
  ],
  measurementProcedure: {
    tool: 'Arduino IDE + Serial Monitor at 9600 baud; a small low-voltage DC demo load (an LED with its series resistor, or a small DC fan rated for 5 V) for the relay contacts',
    steps: [
      'Wire the servo first (brown GND, red 5 V, orange D9) and upload sketch S17: expect a smooth sweep 0° → 180° → 0°, each full travel taking ≈ 2.7 s (the sketch steps 1° every 15 ms), with the horn pausing at neither end.',
      'While it sweeps, note what does NOT happen: the board does not reset and the sweep does not stutter — the unloaded moving budget (≈ 250 mA typical servo + ≈ 50 mA Uno = 300 mA) sits inside the USB polyfuse\'s 500 mA. Do NOT grip the horn to "test" the stall figure; the 700 mA stall budget is a computed design case, and stalling on USB is exactly the brown-out this lesson warns about.',
      'Wire the relay stage on D7 (or a relay module\'s IN to D7) and the buzzer stage on D8, then upload S18: expect the relay to click ON with two short buzzer beeps, stay on for 2 s total, click OFF for 2 s, and repeat. The clicks you hear are the contacts moving — operate time is ≤ 10 ms by datasheet.',
      'Connect ONLY a low-voltage DC demo load (LED + resistor, or a 5 V fan) across the relay\'s COM and NO contacts and confirm it switches with the clicks. Nothing at mains voltage is ever connected in this course — see the safety precautions.',
      'If using a bare relay stage, confirm the flyback diode\'s band points toward the 5 V side of the coil before powering up; a reversed diode shorts the rail through the transistor at switch-on.',
    ],
    expectedReading:
      'COMPUTED/SIMULATED expectations (not bench-tested): servo pulses per the nominal table — 0° → 1000 µs (5.00%), 90° → 1500 µs (7.50%), 180° → 2000 µs (10.00%) of the 20 ms frame (the Servo library\'s own mapping spans its 544–2400 µs defaults); relay stage base current 4.300 mA and coil current 68.571 mA (both MNA-solved), coil at 4.8 V vs 3.75 V pull-in; buzzer branch 28.743 mA through its driver, within its ≤ 30 mA rating; sweep travel ≈ 2.7 s per direction from the sketch\'s 15 ms-per-degree stepping.',
    safetyPrecautions: [
      'MAINS SCOPE — read before wiring the relay: in this course, relay contacts switch LOW-VOLTAGE DC DEMO LOADS ONLY (LEDs, small 5 V fans and the like). Mains wiring is out of scope for this lesson and this course — the contact ratings printed on the relay (10 A 250 VAC) are manufacturer approval maximums for qualified designs, not permission or instructions to wire mains here.',
      'Servo power: never power the servo from a signal pin, and when an external 5 V supply feeds the servo, join its ground to the Uno\'s ground — without the common ground the D9 signal has no reference and the servo will jitter or ignore commands.',
      'Build the relay/buzzer stages with USB unplugged, and double-check the flyback diode\'s orientation (band to the 5 V side) before powering: reversed, it short-circuits the supply through the transistor the moment the stage turns on.',
    ],
  },
  simulationProcedure: {
    available: true,
    tool: 'Tinkercad Circuits (free web simulator) or the physical kit',
    steps: [
      'In Tinkercad, wire the micro servo (signal to D9, power to the 5 V rail) and paste sketch S17: rehearse the sweep and watch the simulated angle follow write() — a safe place to see what the 544–2400 µs library mapping does at the extremes without straining a real servo.',
      'Add the relay from Tinkercad\'s components with a low-voltage lamp as its contact load and rehearse S18\'s timing: two beeps (the buzzer can be a second lamp if the simulated buzzer is distracting), 2 s on, 2 s off.',
      'On the physical kit, rehearse the power lesson deliberately but safely: run the servo unloaded on USB (fine), then rewire it to an external 5 V supply with the common ground and repeat — same motion, correct architecture for any loaded work.',
      'Compare a relay MODULE against your hand-built stage side by side: find the module\'s driver transistor and diode in the APPLICATION photo and match them to the stage in the wiring diagram.',
    ],
    expectedResult:
      'The simulated sweep follows the sketch, the relay timing matches S18\'s 2 s on / 2 s off pattern with its two beeps, and the physical build behaves identically on rail or external power — with the common ground in place.',
    executionStatus: 'INSTRUCTIONS_ONLY',
    executionNotes:
      'Authoring-time verification: sketches S17 and S18 compile-verified with arduino-cli 1.6.0 (Arduino AVR core 1.8.8, FQBN arduino:avr:uno; Servo library 1.3.0) — S17: 3030 B flash (9%), 225 B globals (10%); S18: 1044 B flash (3%), 9 B globals (0%) — and the driver-stage and buzzer currents validated with the app\'s MNA solver (4.300 mA base, 68.571 mA coil, 28.743 mA buzzer). No circuit simulator was executed for the servo mechanics, and nothing here is bench-tested.',
  },
  commonMisconceptions: [
    {
      misconception: 'analogWrite (PWM) is what moves the servo — the servo pin just needs a PWM output with the right duty cycle.',
      scientificReality:
        'A servo reads pulse WIDTH inside a fixed 20 ms frame, not average voltage: 1000–2000 µs (5–10% duty) is the whole language, and analogWrite\'s ≈ 490 Hz duty scale cannot express it. The Servo library generates the frame from Timer1 — which is why attaching a servo disables analogWrite PWM on D9 and D10 as a side effect.',
    },
    {
      misconception: 'The Servo library sends exactly 1 ms for 0° and 2 ms for 180°, because that is the standard band.',
      scientificReality:
        'The standard 1–2 ms band is the teaching model; the library\'s installed source defaults are MIN 544 µs / MAX 2400 µs, and write() maps 0–180° across that wider window. Both facts are true at once — the band describes the servo\'s nominal expectation, the defaults describe what your code actually sends, and confusing them explains many "servo strains at the ends" reports.',
    },
    {
      misconception: 'A relay module and a bare relay are interchangeable — both connect a pin to the relay.',
      scientificReality:
        'The bare relay\'s coil needs 68.571 mA and kicks back at switch-off; connecting it to a pin directly overloads the pin and endangers it. The MODULE is interchangeable with a pin precisely because it carries the designed stage on board — transistor driver (input ≈ 15–20 mA) plus flyback diode. The stage in this lesson is what the module is hiding.',
    },
    {
      misconception: 'The relay case says 10 A 250 VAC, so switching a mains lamp is a fine first relay project.',
      scientificReality:
        'That print is an approval rating for the component inside a properly designed, enclosed, qualified product — and even the datasheet\'s design limits sit below it (800 VA / 240 W switching power; 3 A inductive). It is not a project invitation. In this course the contacts switch low-voltage DC demo loads only; mains work is out of scope, full stop.',
    },
  ],
  troubleshootingMatrix: [
    {
      symptom: 'The servo jitters, buzzes, or the Uno keeps resetting while S17 sweeps',
      probableCause: 'Supply collapse: the servo\'s current demand (moving ≈ 250 mA typical, ≈ 650 mA stalled) plus the Uno\'s ≈ 50 mA is exceeding what the USB port\'s 500 mA polyfuse will pass, or the servo is being fed through a pin or a weak rail connection',
      diagnosticCheck: 'Add the budget up honestly: unloaded sweep ≈ 300 mA total should be stable; any load on the horn pushes toward the 700 mA stall case. Check the red wire is on the 5 V RAIL (never a pin) and the brown wire has a solid ground.',
      remedy: 'Move the servo to an external 5 V supply sized for the stall case, join its ground to the Uno\'s ground, and keep the D9 signal wire as the only connection between servo and pins.',
    },
    {
      symptom: 'analogWrite on D9 or D10 stopped working after the servo was attached',
      probableCause: 'Not a fault: the Servo library on AVR uses Timer1, and Timer1 also generates the PWM for D9 and D10 — attaching a servo takes the timer over',
      diagnosticCheck: 'Confirm a Servo object is attached in the sketch; test analogWrite on a non-Timer1 pin (for example D5 or D6) and see it work.',
      remedy: 'Plan pin usage around it: put PWM-driven LEDs or motors on other PWM pins while a servo is attached, or detach the servo when its job is done.',
    },
    {
      symptom: 'The relay never clicks, though D7 goes HIGH on schedule',
      probableCause: 'The coil is not getting its current: base resistor far larger than 1 kΩ, transistor wired wrongly, flyback diode reversed (shorting the coil), or a bare relay connected to the pin with no stage at all',
      diagnosticCheck: 'Walk the designed numbers: D7 should deliver Ib = 4.300 mA through 1 kΩ; the coil should see ≈ 4.8 V (anything far below the 3.75 V pull-in means the stage is starving it). Check the diode\'s band faces the 5 V side.',
      remedy: 'Rebuild the stage to the diagram — 1 kΩ base resistor, transistor carrying the coil from the rail, diode across the coil band-to-rail — or use a relay module, whose input then takes D7 directly.',
    },
    {
      symptom: 'The relay worked for a while, then the driver transistor (or the pin) died',
      probableCause: 'The flyback diode is missing: every switch-off, the coil\'s inductance spiked the collector with nowhere for its ~69 mA to go, and repeated spikes destroyed the device',
      diagnosticCheck: 'Inspect the stage for the diode across the coil — present, and oriented band-toward-5 V? On a relay module the diode is on board; on a hand-built stage it is yours to fit.',
      remedy: 'Replace the damaged transistor and fit the diode (1N4148-class or 1N400x — either carries the ~69 mA switch-off current amply) before powering the stage again.',
    },
  ],
  hardwareApplication:
    'Servo + sensing is the robot pattern (Lesson 17 sweeps an HC-SR04 on a servo to choose its path), and servo-driven locks, feeders, camera pans and valve levers fill the maker world. The transistor-driven relay stage is the industrial pattern at small scale: the same base-resistor, forced-β, flyback-diode design switches contactors, solenoids and pump motors from logic in real control panels — and inside every relay module you will ever buy, including the one in this lesson\'s photo. Buzzers driven the same way announce everything from washing machines to access-control doors.',
  practiceQuestions: [
    {
      id: 'q-ard-14-1',
      question: 'Using the nominal servo band, what pulse width commands 135°, and what duty cycle is that in the 20 ms frame?',
      options: [
        '1750 µs — 8.75% of the frame.',
        '1350 µs — the pulse width in µs equals the angle times ten.',
        '2000 µs — any angle above 90° uses the maximum pulse.',
        '750 µs — half of the 90° pulse, since 135° is past centre.',
      ],
      correctOptionIndex: 0,
      explanation:
        'pulse(θ) = 1000 + (θ/180) × 1000 µs. For θ = 135°: 1000 + 0.75 × 1000 = 1750 µs. Duty = 1750/20000 = 8.75% — between the 90° value (1500 µs, 7.50%) and the 180° value (2000 µs, 10.00%), exactly as the linear band requires.',
      hint: 'The band runs 1000 µs at 0° to 2000 µs at 180° — interpolate, then divide by 20000 µs.',
    },
    {
      id: 'q-ard-14-2',
      question: 'Why does sketch S18 drive the relay coil through a transistor instead of connecting the coil to pin D7?',
      options: [
        'Relays need AC on the coil, and the transistor converts the pin\'s DC.',
        'The coil needs 68.571 mA — far beyond pin guidance — while the pin can safely supply the transistor\'s 4.300 mA base current through 1 kΩ; the transistor carries the coil current from the rail, saturated at a forced β of ≈ 16.',
        'The transistor is only there to make the relay click louder.',
        'A pin cannot hold a steady HIGH for the 2 s the relay stays on.',
      ],
      correctOptionIndex: 1,
      explanation:
        'The numbers decide it: coil current (5 − 0.2)/70 Ω = 68.571 mA would overload a pin (20 mA guidance), but base current (5 − 0.7)/1 kΩ = 4.300 mA is comfortable. The ratio — forced β ≈ 16 — guarantees the transistor saturates, dropping only ≈ 0.2 V so the coil still sees 4.8 V, well above its 3.75 V pull-in. The flyback diode completes the stage by absorbing the coil\'s switch-off current.',
      hint: 'Compare the coil\'s appetite with the base current the pin actually supplies.',
    },
  ],
  masteryCheck: {
    prompt:
      'Sign off the actuator build like an engineer: wire all three actuators and defend each connection; produce the servo pulse table from the band formula and contrast it with the Servo library\'s real mapping; design the relay stage from the coil backwards, showing every number; and close with the two power/safety verdicts — the servo\'s stall budget and the relay contacts\' scope in this course.',
    rubricCriteria: [
      'Wires the SG90 by colour (brown GND, red 5 V rail or external supply, orange D9), both driver stages with 1 kΩ base resistors and the flyback diode across the coil — and states the common-ground rule for external supplies.',
      'Derives the nominal pulse table (0° → 1000 µs/5.00%, 45° → 1250/6.25%, 90° → 1500/7.50%, 135° → 1750/8.75%, 180° → 2000/10.00%) AND names the Servo library\'s actual 544–2400 µs defaults plus the Timer1 side effect on D9/D10 PWM.',
      'Reproduces the driver design unaided: Ib = 4.300 mA, coil 68.571 mA at 4.8 V, pull-in 3.75 V check passed, forced β ≈ 16, diode carrying ~69 mA at switch-off; buzzer through the same stage at 28.743 mA ≤ 30 mA rating.',
      'States both verdicts plainly: servo stall budget ≈ 700 mA > 500 mA USB polyfuse ⇒ external 5 V for loaded work (currents labelled typical, clones vary); relay contacts in this course switch low-voltage DC demo loads only — mains is out of scope.',
    ],
  },
  sources: [
    {
      id: 'src-ard14-servo-library',
      type: 'WEB',
      title: 'Servo library reference (Arduino) — library 1.3.0 source defaults MIN_PULSE_WIDTH 544 µs, MAX_PULSE_WIDTH 2400 µs, DEFAULT 1500 µs; Timer1 use on AVR disables PWM on D9/D10',
      referenceOrUrl: 'https://www.arduino.cc/reference/en/libraries/servo/',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
    {
      id: 'src-ard14-songle-datasheet',
      type: 'DATASHEET',
      title: 'SRD-05VDC-SL-C datasheet (Ningbo Songle Relay) — coil 5 VDC, 70 Ω, 71.4 mA nominal, pull-in ≤ 75%, Form C contacts, 10 A 250 VAC / 10 A 30 VDC approval ratings, operate ≤ 10 ms / release ≤ 5 ms',
      referenceOrUrl: 'https://www.songle.com/',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
    {
      id: 'src-ard14-sg90-datasheet',
      type: 'DATASHEET',
      title: 'TowerPro SG90 datasheet values (Tower Pro) — 4.8–6 V, stall torque 1.8 kg·cm at 4.8 V, ≈ 0.1 s/60° at 4.8 V, 9 g, nominal 1–2 ms pulse band in a 20 ms frame',
      referenceOrUrl: 'https://towerpro.com.tw/',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
  ],
  bookReferences: [],
  relatedLessonIds: ['ard-pwm-analog-write', 'ard-digital-input-buttons'],
  punjabiSummary:
    'Servo, Buzzer ਅਤੇ Relay Actuators: Servo motor pulse width ਨਾਲ angle ਸੈੱਟ ਕਰਦਾ ਹੈ — 20 ms frame ਵਿੱਚ 1000 µs = 0°, 1500 µs = 90°, 2000 µs = 180°; Servo library ਆਪਣੇ 544–2400 µs defaults ਵਰਤਦੀ ਹੈ ਅਤੇ Timer1 ਲੈਣ ਕਰਕੇ D9/D10 ’ਤੇ PWM ਬੰਦ ਹੋ ਜਾਂਦਾ ਹੈ। Relay coil ਨੂੰ 68.571 mA ਚਾਹੀਦਾ ਹੈ, ਇਸ ਲਈ pin ਸਿਰਫ਼ 1 kΩ ਵਿੱਚੋਂ 4.300 mA base current ਦਿੰਦਾ ਹੈ ਅਤੇ transistor rail ਤੋਂ coil current ਚੁੱਕਦਾ ਹੈ (forced β ≈ 16); coil ਦੇ across flyback diode ਜ਼ਰੂਰ ਲਗਾਓ। Active buzzer ਵੀ ਉਸੇ driver stage ਵਿੱਚੋਂ 28.743 mA ਲੈਂਦਾ ਹੈ। ਸੁਰੱਖਿਆ ਨਿਯਮ: ਇਸ course ਵਿੱਚ relay contacts ਸਿਰਫ਼ low-voltage DC demo loads ਲਈ ਹਨ — mains wiring ਇਸ lesson ਦੇ scope ਤੋਂ ਬਾਹਰ ਹੈ।',
  codeExamples: [
    {
      id: 'ard-l14-ex1',
      title: 'SG90 servo sweep with the Servo library',
      code: `// SG90 servo sweep with the Servo library.
// Wiring: servo brown wire to GND, red wire to 5 V, orange (signal)
// wire to D9. The library sends a pulse every 20 ms; the pulse width
// sets the angle: about 1 ms for 0 degrees, 1.5 ms for 90, 2 ms
// for 180. The servo is powered from the 5 V rail, never from D9 -
// D9 carries only the signal.

#include <Servo.h>

Servo myServo;
const int servoPin = 9;

void setup() {
  Serial.begin(9600);
  myServo.attach(servoPin);
}

void loop() {
  for (int angle = 0; angle <= 180; angle++) {
    myServo.write(angle);
    delay(15);                       // gentle sweep: full travel ~2.7 s
  }
  for (int angle = 180; angle >= 0; angle--) {
    myServo.write(angle);
    delay(15);
  }
}`,
      explanation:
        'The worked-example sketch: the Servo library (1.3.0, installed via the Library Manager) generates the 20 ms pulse train on D9 while the code simply steps write() 0° → 180° → 0° at 15 ms per degree (≈ 2.7 s per full travel). The servo is powered from the 5 V rail — D9 carries only the signal. Compiled with arduino-cli for arduino:avr:uno — 3030 B flash (9%), 225 B globals (10%); behaviour computation-checked against the pulse table in this lesson, NOT bench-tested.',
      lineNotes: [
        { line: '#include <Servo.h>', note: 'The Servo library (1.3.0) does the tedious part: repeating the width-coded pulse every 20 ms. On the Uno it uses Timer1 — so analogWrite PWM on D9/D10 stops while a servo is attached.' },
        { line: '  myServo.attach(servoPin);', note: 'attach() binds the servo to D9 with the library\'s default window: write() will map 0–180° onto 544–2400 µs — wider than the nominal 1000–2000 µs SG90 teaching band, which is why extremes can strain a clone servo.' },
        { line: '    myServo.write(angle);', note: 'One call per degree: write() converts the angle to a pulse width and the library keeps re-sending it 50 times a second until told otherwise — the servo holds its angle actively.' },
        { line: '    delay(15);                       // gentle sweep: full travel ~2.7 s', note: 'Pacing, not positioning: 181 steps × 15 ms ≈ 2.7 s per sweep. The SG90 itself can move ≈ 0.1 s per 60° at 4.8 V — the delay makes the sweep graceful, and gives the power budget an easy, unloaded-moving ≈ 250 mA typical case.' },
        { line: 'Servo myServo;', note: 'Creates the servo object. Nothing moves yet: the object only starts sending its pulse train when attach() names the pin in setup().' },
        { line: 'const int servoPin = 9;', note: 'Signal on D9. The pin carries only the pulse train — the servo\'s power comes from the 5 V rail (or the external supply in the wiring diagram), never from this pin.' },
      ],
    },
    {
      id: 'ard-l14-ex2',
      title: 'Relay and active buzzer through transistor stages',
      code: `// Relay and active buzzer, both driven through transistor stages.
// Wiring: D7 drives the relay stage, D8 drives the buzzer stage.
// The pins never touch the loads directly: each pin supplies only
// about 4.3 mA of transistor base current through a 1 kohm resistor,
// while the transistor carries the relay coil's ~71 mA (or the
// buzzer's ~29 mA) from the 5 V rail. A flyback diode sits across
// the relay coil. On a relay MODULE this driver is already built in:
// D7 then connects to the module's IN pin instead.

const int relayPin = 7;
const int buzzerPin = 8;

void setup() {
  pinMode(relayPin, OUTPUT);
  pinMode(buzzerPin, OUTPUT);
}

void loop() {
  // Relay ON for 2 s, announced by two short buzzer beeps.
  digitalWrite(relayPin, HIGH);
  for (int i = 0; i < 2; i++) {
    digitalWrite(buzzerPin, HIGH);   // active buzzer: HIGH = sound
    delay(120);
    digitalWrite(buzzerPin, LOW);
    delay(120);
  }
  delay(1520);                       // 480 ms of beeps + 1520 ms = 2 s on
  digitalWrite(relayPin, LOW);       // relay OFF for 2 s
  delay(2000);
}`,
      explanation:
        'The companion sketch: D7 switches the relay stage and D8 the buzzer stage — each pin supplying only ≈ 4.3 mA of base current through 1 kΩ while its transistor carries the coil\'s ≈ 69 mA (or the buzzer\'s ≈ 29 mA) from the rail; two beeps announce the relay\'s 2 s ON period. On a relay MODULE the driver is built in and D7 connects to IN instead. Compiled with arduino-cli for arduino:avr:uno — 1044 B flash (3%), 9 B globals (0%); stage currents MNA-solved at authoring time, NOT bench-tested.',
      lineNotes: [
        { line: 'const int relayPin = 7;', note: 'D7 drives the relay STAGE, not the relay: 4.300 mA of base current through 1 kΩ, and the transistor carries the coil\'s 68.571 mA — the worked example designs exactly this stage.' },
        { line: '  digitalWrite(buzzerPin, HIGH);   // active buzzer: HIGH = sound', note: 'An ACTIVE buzzer has its own oscillator, so a steady HIGH is a steady tone — no tone() needed. (A passive buzzer would stay silent here; it needs a square wave.) Its ≈ 28.743 mA also flows through a transistor, not the pin.' },
        { line: '  delay(1520);                       // 480 ms of beeps + 1520 ms = 2 s on', note: 'Honest bookkeeping in a comment: the two beeps already consumed 480 ms of the ON period, so the remaining delay is 1520 ms — the relay\'s full ON time is exactly the 2 s the pattern promises.' },
        { line: '  digitalWrite(relayPin, LOW);       // relay OFF for 2 s', note: 'The switch-off moment is when the flyback diode earns its place: the coil\'s ~69 mA circulates through the diode and fades, instead of spiking the transistor.' },
        { line: 'const int buzzerPin = 8;', note: 'D8 drives the buzzer STAGE — the same transistor arrangement as the relay: the pin supplies ≈ 4.3 mA of base current while the transistor carries the buzzer\'s ≈ 28.743 mA from the rail.' },
        { line: '  digitalWrite(relayPin, HIGH);', note: 'Energises the relay stage: base current flows, the transistor saturates, and the coil pulls the contacts over — COM connects to NO. The two beeps that follow announce this ON period.' },
      ],
    },
  ],
};
