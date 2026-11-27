import type { ArduinoLesson } from '../../codeExampleTypes';

/**
 * Arduino Lesson 17 — Project: Obstacle-Avoiding Robot.
 * Numbers ONLY from the build brief (ST L298 datasheet + ElecFreaks
 * HC-SR04 datasheet): L298 per-channel 2 A DC; total saturation drop
 * at 1 A typ 1.80 V (max 3.2 V); logic VSS 4.5–7 V; VIH min 2.3 V,
 * VIL max 1.5 V. Circuit-Test Gate (app MNA solver, TT motors as
 * TYPICAL models): 6 V pack − 1.80 V drop = 4.2 V floor at the
 * motors; running model 30 Ω → 140.000 mA per motor, battery
 * 280.000 mA; stalled model 6 Ω → 700.000 mA per channel (< 2 A ✓),
 * battery 1.400 A; stall heat ≈ 1.26 W per channel. 5 V logic budget
 * from a ≥ 1 A USB power bank: ≈ 315 mA typical, ≈ 715 mA worst.
 * Power architecture: battery pack feeds the L298N ONLY; the Uno runs
 * from its own USB power; module logic comes from the Uno 5 V pin
 * with the regulator jumper REMOVED; all grounds common; motors are
 * NEVER powered from the Uno. Sketch S21_Robot compiled with
 * arduino-cli for arduino:avr:uno (4148 B flash, 241 B globals).
 * Expected results are COMPUTED/SIMULATED, never bench-tested.
 */
export const LESSON_ARD_17_OBSTACLE_ROBOT: ArduinoLesson = {
  id: 'ard-obstacle-avoiding-robot',
  stageId: 'STAGE_4_ARDUINO',
  chapterId: 'ch-13-arduino',
  level: 'LEVEL_4_SYSTEMS',
  depthClassification: 'ADVANCED',
  moduleTitle: 'Module 8: Arduino & Microcontroller Projects',
  title: 'Project: Obstacle-Avoiding Robot',
  shortDescription:
    'Build an arduino obstacle avoiding robot: an HC-SR04 ultrasonic sensor rides on an SG90 servo and scans left (160°) and right (20°), while an L298N motor driver module drives two TT motors from a 4×AA 6 V battery pack. The power architecture is the lesson: the pack feeds the L298N only, the Uno runs from its own USB power bank, the module logic takes 5 V from the Uno with the regulator jumper REMOVED, every ground is common — and the motors are never powered from the Uno. Stall-checked on paper first: 4.2 V at the motors, 700 mA per stalled channel against the 2 A DC rating.',
  estimatedMinutes: 75,
  learningObjectives: [
    'Wire the robot exactly: battery pack to the L298N motor supply only, Uno on separate USB power, module logic 5 V from the Uno 5 V pin with the regulator jumper REMOVED, all grounds common — and explain why each rule exists.',
    'Connect the L298N control pins (ENA D5, IN1 D2, IN2 D3, IN3 D4, IN4 D12, ENB D6), the scanning servo on D9, and the HC-SR04 on the servo horn (Trig D10, Echo D11), and read direction and speed from the IN pins and enable PWM.',
    'Run the stall check before powering anything: motor voltage floor Vmotor = Vbat − Vdrop = 6 − 1.80 = 4.2 V, stalled current 4.2 V / 6 Ω = 700 mA per channel against the L298N\'s 2 A DC rating, with TT motor figures labelled TYPICAL.',
    'Trace the scan–decide loop of sketch S21: drive while ahead > 25 cm, stop, look left at 160° and right at 20°, then pivot 600 ms toward the larger distance — and state that the pivot time is tuned on your own chassis.',
  ],
  prerequisites: ['ard-hcsr04-pir-sensing', 'ard-servo-buzzer-relay'],
  whyItMatters:
    'This is the project where every earlier lesson has to work at once — sensing (Lesson 13), actuation (Lesson 14), PWM, Serial debugging — and where the failure mode stops being a wrong number and becomes a board that resets, a driver that cooks, or a robot that never moves. Almost none of those failures are code failures. They are power failures: motors hung on a logic supply, a regulator jumper left in at too low a voltage, grounds that were never joined. Professional mobile robotics is mostly power architecture with some code attached, and this lesson teaches it the honest way: budget every milliamp on paper, stall-check the driver against its datasheet rating, and only then let the wheels turn.',
  intuitionAnalogy:
    'Think of the robot as a small building with two electrical services. The motor side is the factory floor: heavy machinery fed from its own supply (the battery pack, through the L298N), drawing hundreds of milliamps and making electrical noise. The logic side is the office: the Uno, the servo and the sensor sipping a clean 5 V from a USB power bank — about 315 mA in typical running. The two services meet at exactly two controlled places: the thin control wires (IN1–IN4, ENA, ENB) that carry orders, never power, and the common ground — the shared earth that lets an order given in the office mean the same voltage on the factory floor. The classic beginner build wires the factory floor into the office supply "because 5 V is 5 V", and the office lights go out every time a motor starts or stalls. Separate supplies, common ground: that one sentence is most of mobile robotics.',
  microscopicPhysics:
    'Inside the L298 are two full H-bridges: four power transistors per channel that can steer current through a motor in either direction — which is how IN1/IN2 choose forward or reverse, and how swapping both pairs pivots the robot on the spot. Those transistors are not ideal switches: the datasheet\'s total saturation drop is typically 1.80 V at 1 A (max 3.2 V), so the bridge itself eats voltage before the motor sees any. The Circuit-Test Gate models that drop as fixed at the 1 A typical value, which makes the computed motor voltage a FLOOR: at the robot\'s lower running currents the real drop is smaller and the motors see a little more. A stalled DC motor is just its winding resistance — the TYPICAL TT model uses 6 Ω stalled and 30 Ω running — so current is set by Ohm\'s law alone, with no back-EMF to save you. That is why stall, not running, is the design case: 700 mA per channel and roughly 1.26 W of heat per channel inside the driver while it lasts. The module helps where it can: M7 flyback diodes are fitted on the board to absorb the inductive kick each time a bridge switches a motor winding.',
  formalDefinition:
    'An obstacle-avoiding robot is a differential-drive platform whose controller repeatedly measures the distance ahead and steers toward free space. Here: an Uno reads an HC-SR04 (Trig D10, Echo D11) mounted on an SG90 servo (D9; centre 90°, look-left 160°, look-right 20°) and drives two TT gear motors through an L298N dual full-bridge module (motor supply VS from a 4×AA 6 V pack; logic supply VSS 4.5–7 V, fed 5 V from the Uno with the module regulator jumper removed; per-channel rating 2 A DC; control ENA D5, IN1 D2, IN2 D3, IN3 D4, IN4 D12, ENB D6). Decision rule of sketch S21: drive forward while the ahead distance exceeds 25 cm; otherwise stop, scan both sides, and pivot for 600 ms toward the larger distance.',
  coreTheory:
    'Power first, pins second, behaviour third. (1) THE POWER ARCHITECTURE (see the wiring diagram — it is the lesson): the 4×AA pack (6 V) connects to the L298N module\'s motor supply ONLY. The Uno is powered separately, from its own USB power bank. The module\'s logic 5 V is taken FROM the Uno 5 V pin with the module\'s regulator jumper REMOVED: the onboard 78M05-class regulator is fed from the motor supply through that jumper, and a regulator of that class needs roughly 7 V or more at its input to hold 5 V out — from a 6 V pack it cannot, so with this pack the jumper comes off and the Uno supplies the logic. ALL grounds are common — battery negative, module GND, Uno GND and sensor/servo ground form one star — because the L298N\'s logic inputs (VIH min 2.3 V, VIL max 1.5 V, comfortably inside the Uno\'s levels) are only meaningful against a shared reference. And the rule with no exceptions: motors NEVER take power from the Uno. The budgets prove the split works (all COMPUTED): on the motor side, the typical TT running model draws 140.000 mA per motor, 280.000 mA from the battery; stalled, 700.000 mA per channel, 1.400 A total. On the logic side, from a USB power bank of at least 1 A: Uno ≈ 50 mA + servo moving ≈ 250 mA + HC-SR04 15 mA ≈ 315 mA typical, and even the servo-stall worst case ≈ 715 mA stays under 1 A. Note also where the enables landed: ENA/ENB are on D5/D6, because attaching a servo uses Timer1 and stops analogWrite PWM on D9/D10 (Lesson 14) — D10 is free to be the HC-SR04\'s digital Trig precisely because no PWM is asked of it. (2) THE CONTROL PINS: IN1/IN2 set the left bridge\'s direction, IN3/IN4 the right bridge\'s; ENA/ENB carry the speed as PWM (the sketch drives at 200 of 255). Same sign on both sides drives straight; opposite signs pivot in place. Both IN pins LOW with the enable at any value is the sketch\'s clean stop. (3) THE BEHAVIOUR (see the scan–decide process diagram): measure ahead; while it is more than 25 cm, drive. At or under 25 cm: stop, swing the sensor to 160° and measure left, swing to 20° and measure right, re-centre at 90°, and pivot 600 ms toward whichever side measured larger, then drive on. A pulseIn timeout returns 0, which the sketch maps to 400 cm — "nothing in range" — so an empty corridor never masquerades as a wall at zero distance. Treat the 600 ms pivot as a starting value to tune on your chassis: wheel size, battery state and floor surface all change how far 600 ms actually turns, and no honest number can be given for a chassis we have not measured.',
  mathematicalModel: [
    {
      id: 'eq-ard17-motor-voltage',
      name: 'Motor Voltage After the L298N Bridge Drop',
      latex: 'V_{\\text{motor}} = V_{\\text{bat}} - V_{\\text{drop}} = 6\\ \\text{V} - 1.80\\ \\text{V} = 4.2\\ \\text{V}',
      plain: 'Motor voltage = battery voltage − L298N saturation drop; the 1.80 V drop is the datasheet typical at 1 A, so 4.2 V is a floor',
      variables: [
        { symbol: 'V_{\\text{bat}}', meaning: 'Battery pack voltage: 4×AA cells feeding the L298N motor supply (VS) only', unit: 'Volts (6 V)' },
        { symbol: 'V_{\\text{drop}}', meaning: 'L298 total saturation drop across the bridge, datasheet typical at 1 A (max 3.2 V); modelled as fixed, so results are a floor', unit: 'Volts (1.80 V typical)' },
        { symbol: 'V_{\\text{motor}}', meaning: 'Voltage actually delivered to each motor after the bridge', unit: 'Volts (4.2 V floor)' },
      ],
      workedSubstitution:
        'Vmotor = Vbat − Vdrop = 6 V − 1.80 V = 4.2 V. The Circuit-Test Gate models the drop at the datasheet\'s 1 A typical value; at this robot\'s lower running currents the real drop is smaller, so a real motor sees at least this much — 4.2 V is the floor every later current is computed from.',
      result: 'Vmotor = 4.2 V (floor) from a 6 V pack',
    },
    {
      id: 'eq-ard17-motor-current',
      name: 'TT Motor Current: Running and Stalled (TYPICAL model)',
      latex: 'I_{\\text{run}} = \\frac{4.2}{30} = 0.140\\ \\text{A} \\qquad I_{\\text{stall}} = \\frac{4.2}{6} = 0.700\\ \\text{A} < 2\\ \\text{A} \\checkmark',
      plain: 'Running: 4.2 V / 30 Ω = 140 mA per motor. Stalled: 4.2 V / 6 Ω = 700 mA per channel — inside the L298N\'s 2 A DC rating',
      variables: [
        { symbol: 'R_{\\text{run}}', meaning: 'TYPICAL TT gear-motor running model (≈ 200 mA class at 6 V) — a model value, not a datasheet figure', unit: 'Ohms (30 Ω, TYPICAL)' },
        { symbol: 'R_{\\text{stall}}', meaning: 'TYPICAL TT gear-motor stalled model (≈ 1.0 A class at 6 V): a stalled motor is just its winding resistance', unit: 'Ohms (6 Ω, TYPICAL)' },
        { symbol: 'I_{\\text{stall}}', meaning: 'Per-channel stalled current, checked against the L298N per-channel DC rating of 2 A', unit: 'Amps (0.700 A vs 2 A rating)' },
      ],
      workedSubstitution:
        'Running (MNA, Circuit-Test Gate): I = Vmotor / Rrun = 4.2 V / 30 Ω = 0.140 A = 140.000 mA per motor; two motors draw 280.000 mA from the battery. Stalled: I = 4.2 V / 6 Ω = 0.700 A = 700.000 mA per channel; both channels stalled draw 1.400 A from the battery. Driver heat while stalled ≈ Vdrop × Istall ≈ 1.8 V × 0.7 A ≈ 1.26 W per channel — the module\'s heatsink is fitted, and stalls are kept short.',
      result: 'Running 140.000 mA per motor (battery 280.000 mA); stalled 700.000 mA per channel < 2 A DC rating ✓ (battery 1.400 A)',
    },
  ],
  derivationSteps: [
    'Start from the datasheet, not the module\'s marketing: the L298 gives 2 A DC per channel, and its bridge drops typically 1.80 V at 1 A — so no motor on a 6 V pack can ever see more than about 4.2 V in this model, and that floor is the honest design voltage.',
    'Model the motor twice, because a DC motor has two lives: running (TYPICAL TT model 30 Ω) and stalled (TYPICAL 6 Ω, pure winding resistance). Divide the 4.2 V floor by each: 140.000 mA running, 700.000 mA stalled, per motor (MNA-computed).',
    'Check the worst case against the rating before anything is wired: 700.000 mA per channel against 2 A DC — pass, with margin; both channels stalled together draw 1.400 A from the pack and heat the driver at ≈ 1.26 W per channel, which is why stalls are a seconds-long event, not a state.',
    'Budget the logic side separately, because it has a different supply: Uno ≈ 50 mA + servo moving ≈ 250 mA + HC-SR04 15 mA ≈ 315 mA typical from a ≥ 1 A USB power bank; servo-stall worst ≈ 715 mA — still under 1 A, so the logic supply never needs the battery, and the battery never needs the logic supply.',
    'Decide the regulator jumper from the regulator\'s needs, not habit: the module\'s 78M05-class regulator needs roughly 7 V or more in to hold 5 V out; a 6 V pack fails that, so the jumper is REMOVED and logic 5 V comes from the Uno — with every ground joined so the two supplies still share one reference.',
  ],
  assumptions: [
    'TT gear-motor figures (30 Ω running, 6 Ω stalled) are TYPICAL model values used by the Circuit-Test Gate, labelled as such everywhere — real TT motors vary by maker and batch, so the currents are design estimates, not measurements of your motors.',
    'The L298N bridge drop is modelled as fixed at the datasheet typical 1.80 V at 1 A; computed motor voltage and currents are therefore floors/conservative estimates, exactly as the Circuit-Test Gate states.',
    'Servo currents (≈ 250 mA moving, ≈ 650 mA stalled) are the TYPICAL SG90-class figures carried from Lesson 14; clones vary. All expectations in this lesson are COMPUTED/SIMULATED — nothing was bench-tested.',
  ],
  workedExample: {
    problemStatement:
      'Before the robot is powered, run its safety check on paper. The pack is 4×AA (6 V) into the L298N, whose bridge drop is modelled at the datasheet typical 1.80 V. The TYPICAL TT motor model is 30 Ω running and 6 Ω stalled. (a) What voltage do the motors actually get? (b) What current flows per channel if a wheel jams and the motor stalls — and does the L298N survive it? (c) What does the battery supply with both motors stalled, and what heat appears in the driver? (d) Why does none of this current pass through the Uno?',
    givenValues: {
      'Battery pack': '4×AA = 6 V, to the L298N motor supply only',
      'Bridge drop (model)': '1.80 V — L298 datasheet typical at 1 A; results are a floor',
      'TT motor model (TYPICAL)': '30 Ω running, 6 Ω stalled',
      'L298N rating': '2 A DC per channel (STMicroelectronics datasheet)',
    },
    stepByStepSolution: [
      'Step 1 (a): Vmotor = Vbat − Vdrop = 6 V − 1.80 V = 4.2 V. The bridge always takes its drop first; 4.2 V — not 6 V — is what every motor calculation must use, and because the drop was modelled at 1 A, this is a floor.',
      'Step 2 (b): A stalled motor is its winding resistance alone: Istall = Vmotor / Rstall = 4.2 V / 6 Ω = 0.700 A = 700.000 mA per channel (MNA-computed). Against the datasheet\'s 2 A DC per-channel rating, 0.700 A passes with margin — the driver survives a stall.',
      'Step 3 (c): Both channels stalled: battery current = 2 × 700.000 mA = 1.400 A. Heat in the driver ≈ Vdrop × Istall ≈ 1.8 V × 0.7 A ≈ 1.26 W per channel — warm on the fitted heatsink, and the reason a jammed robot is unjammed in seconds, not left humming.',
      'Step 4 (d): By architecture, not luck: motor current flows pack → L298N bridges → motors → common ground. The Uno\'s pins carry only the IN/ENA/ENB control signals (logic levels inside VIH 2.3 V / VIL 1.5 V) and its 5 V pin feeds only the module logic, the servo and the sensor (≈ 315 mA typical budget). The Uno never sits in the motor current path.',
    ],
    finalAnswer: 'Motors get a 4.2 V floor; a stall draws 700.000 mA per channel — inside the 2 A DC rating ✓; both stalled, the battery supplies 1.400 A and the driver heats ≈ 1.26 W per channel (keep stalls short); motor current never passes through the Uno because the pack feeds the L298N directly and the Uno only sends control signals',
  },
  circuitDiagram: {
    title: 'Robot Wiring: Pack to L298N Only, Uno on USB Power, Logic from Uno 5 V (Jumper Removed), Common Ground',
    circuitId: 'ard-l17-robot-wiring',
    type: 'SCHEMATIC',
    asciiDiagram: `  MOTOR POWER (heavy current - never through the Uno):
  4xAA pack 6 V --+--> L298N VS        L298N OUT1/OUT2 --> left TT motor
                  |    L298N GND       L298N OUT3/OUT4 --> right TT motor
                  +--> common GND star

  LOGIC POWER (light current):
  USB power bank (>= 1 A) --> Uno USB
  Uno 5 V --> L298N logic 5 V   [regulator jumper REMOVED]
  Uno 5 V --> servo red, HC-SR04 Vcc      Uno GND --> common GND star

  CONTROL (signals only): ENA D5, IN1 D2, IN2 D3, IN3 D4, IN4 D12, ENB D6
  Servo signal D9.  HC-SR04 on the servo horn: Trig D10, Echo D11.

  Numbers (computed, TT model TYPICAL): motors see 4.2 V floor;
  run 140 mA each; stall 700 mA per channel < 2 A rating.`,
    schematicNodes: ['4×AA pack 6 V → L298N VS (motor supply only)', 'Uno on separate USB power bank (≥ 1 A)', 'Uno 5 V → L298N logic 5 V, regulator jumper REMOVED', 'ENA D5 · IN1 D2 · IN2 D3 · IN3 D4 · IN4 D12 · ENB D6', 'Servo D9 with HC-SR04 on its horn (Trig D10, Echo D11)', 'Common-ground star: pack −, module GND, Uno GND'],
    diagramExplanation: {
      whatItRepresents: 'The complete robot as two power domains joined by control signals and one common ground: a heavy motor domain (pack → L298N → TT motors) and a light logic domain (USB power bank → Uno → module logic, servo, sensor).',
      keyParts: ['4×AA 6 V pack feeding L298N VS only', 'L298N module with its regulator jumper REMOVED and heatsink fitted', 'Uno powered from its own USB power bank', 'SG90 servo on D9 carrying the HC-SR04 (Trig D10, Echo D11)', 'Common-ground star joining both domains'],
      signalRelationships: 'Power flows in two separate loops that never mix: pack current through the bridges to the motors, USB current through the Uno to the logic, servo and sensor. Information flows across on IN1–IN4/ENA/ENB (direction and PWM speed), D9 (servo position), D10/D11 (distance). Ground is the one shared reference that makes those signals meaningful in both domains.',
      whatToNotice: 'The jumper callout is the heart of the diagram: with a 6 V pack the module\'s own regulator cannot hold 5 V, so the jumper is removed and the Uno feeds the logic. And the enables sit on D5/D6 — clear of the servo\'s Timer1 PWM shadow on D9/D10.',
      commonMistake: 'Powering the motors (or the whole robot) from the Uno\'s 5 V pin "just for a quick test": a single stalled motor asks for about 700 mA through a pin and rail never meant for it, the Uno browns out and resets, and the builder goes hunting for a code bug that does not exist.',
    },
  },
  visuals: [
    {
      id: 'ard-l17-v1',
      kind: 'PHOTO',
      placement: 'INTRO',
      title: 'The L298N motor driver module (HW-095)',
      caption:
        'The red HW-095 L298N module from above: the L298 chip sits under its finned heatsink, flanked by the M7 flyback diodes, with the 78M05 logic regulator, the screw terminals for motor power and outputs, the IN1–IN4 / ENA / ENB pin row and the regulator jumper all visible — the jumper this lesson removes. Photo: Luiz Augusto Souza de Mesquita, Wikimedia Commons, CC0 — https://commons.wikimedia.org/wiki/File:M%C3%B3dulo_Driver_de_Motor_Ponte_H_L298N_(Vista_Superior).png',
      photo: {
        src: '/photos/ard-l17-l298n.jpg',
        alt: 'Top view of the red HW-095 L298N motor driver module: L298 under its heatsink, M7 flyback diodes, 78M05 regulator, screw terminals, IN1-IN4 and enable pins, and the regulator jumper',
        fileName: 'Módulo Driver de Motor Ponte H L298N (Vista Superior).png',
        credit: 'Luiz Augusto Souza de Mesquita',
        license: 'CC0',
        licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:M%C3%B3dulo_Driver_de_Motor_Ponte_H_L298N_(Vista_Superior).png',
      },
    },
    {
      id: 'ard-l17-v2',
      kind: 'DIAGRAM',
      placement: 'THEORY',
      title: 'Robot wiring: two power domains, one common ground',
      caption:
        'The whole robot on one bench diagram: 4×AA pack to the L298N motor supply only; the Uno on its own USB power; module logic from the Uno 5 V pin with the regulator jumper REMOVED; ENA D5, IN1 D2, IN2 D3, IN3 D4, IN4 D12, ENB D6; servo on D9 carrying the HC-SR04 (Trig D10, Echo D11); and the common-ground star that joins both domains. Computed numbers on the panel: 4.2 V motor floor, 140 mA running and 700 mA stalled per motor (TYPICAL TT model).',
      primary: true,
      diagramId: 'ard-d-robot-l298n-wiring',
    },
    {
      id: 'ard-l17-v3',
      kind: 'PROCESS',
      placement: 'MECHANISM',
      title: 'Scan, decide, pivot: the robot\'s one loop',
      caption:
        'The behaviour of sketch S21 as a flow: drive while ahead is more than 25 cm; on an obstacle, stop, look left at 160°, look right at 20°, compare the two distances, and pivot 600 ms toward the larger one — a starting time you tune on your own chassis. A sensor timeout honestly reads as 400 cm (nothing in range), never as a wall at zero.',
      diagramId: 'ard-p-robot-scan-decide',
    },
    {
      id: 'ard-l17-v4',
      kind: 'PHOTO',
      placement: 'APPLICATION',
      title: 'Two DC motors, one Uno, one L298N — the drive drawn out',
      caption:
        'A drawn wiring illustration of the finished robot drive: an Arduino Uno on the left wired to the red L298N module in the middle, driving two DC motors (top right and bottom right) from a 5–12 V supply — the same two-power-domain layout as this lesson\'s wiring diagram, with the Uno\'s logic and the motors\' supply kept separate. Illustration: Quel.soler, Wikimedia Commons, CC BY-SA 4.0 — https://commons.wikimedia.org/wiki/File:Dosmotorsl298n.jpg',
      photo: {
        src: '/photos/ard-l17-motors.jpg',
        alt: 'Drawn wiring illustration: an Arduino Uno wired to a red L298N motor driver module driving two grey DC motors from a 5 to 12 volt supply',
        fileName: 'Dosmotorsl298n.jpg',
        credit: 'Quel.soler',
        license: 'CC BY-SA 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Dosmotorsl298n.jpg',
      },
    },
  ],
  practicalInterpretation: [
    'Separate supplies with a common ground is the transferable skill here, not the robot: any load that starts, stalls or switches heavily (motors, solenoids, big LED arrays) gets its own supply path, the controller keeps a clean one, and the grounds join at one deliberate point.',
    'Stall is the design case for anything that moves: running current flatters every driver and battery. The worked check — 700 mA against a 2 A rating, heat estimated, battery total summed — takes two minutes on paper and is the difference between engineering and hoping.',
    'A datasheet typical is a model, not a promise: the 1.80 V bridge drop and the TYPICAL TT resistances produce floors and estimates. The lesson states which way each estimate leans (motor voltage is a floor) — quoting the direction of an error bar is part of quoting the number.',
    'Label the tuning constants honestly: the 600 ms pivot and the 25 cm threshold are starting values for YOUR chassis, floor and battery state. Code that admits what must be tuned beats code that pretends a universal constant exists.',
  ],
  measurementProcedure: {
    tool: 'Arduino IDE + Serial Monitor at 9600 baud',
    steps: [
      'Wire everything with power OFF, checking against the diagram pin by pin: pack to L298N VS/GND only, jumper REMOVED, Uno 5 V to module logic, common-ground star, control pins ENA D5 / IN1 D2 / IN2 D3 / IN3 D4 / IN4 D12 / ENB D6, servo D9, Trig D10, Echo D11.',
      'First power-up with the robot lifted so the wheels spin free: power the Uno from its USB power bank and the module from the pack, upload S21, and open the Serial Monitor at 9600 baud.',
      'Expect the Monitor to print "Ahead: N cm" lines as the sketch measures; with the sensor facing open space the reported distance should exceed 25 cm and both wheels should turn forward at the sketch\'s drive PWM of 200.',
      'Hold a book in front of the sensor, closer than 25 cm: expect the wheels to stop, the servo to swing left (160°) then right (20°) then back to centre (90°), and the robot to pivot toward the side that measured farther before driving on.',
      'Block one wheel briefly with a fingertip (a short stall, seconds at most) and confirm the Uno does NOT reset and the Serial lines keep printing — the observable proof that motor current is not flowing through the Uno\'s supply.',
      'If anything resets, smokes, or smells hot, remove power first and go to the troubleshooting matrix — in that order.',
    ],
    expectedReading:
      'COMPUTED/SIMULATED expectations (not bench-tested): motors see a 4.2 V floor from the 6 V pack; running draw 140.000 mA per motor (battery 280.000 mA, TYPICAL TT model); a stalled channel draws 700.000 mA — inside the 2 A DC rating — with ≈ 1.26 W of driver heat per stalled channel; logic side ≈ 315 mA typical (≈ 715 mA servo-stall worst) from a ≥ 1 A USB power bank; behaviour per the scan–decide flow with a 25 cm threshold and 600 ms pivots.',
    safetyPrecautions: [
      'Motors are powered from the battery pack through the L298N only — never from the Uno, never for "just a second" of testing.',
      'Keep stalls short: a jammed wheel heats the driver at ≈ 1.26 W per channel (computed). Lift the robot for first tests, keep fingers and loose wires clear of wheels and the servo horn, and remove battery power before rewiring anything.',
    ],
  },
  simulationProcedure: {
    available: true,
    tool: 'The physical kit, rehearsed on paper and in the Serial Monitor (no full-robot simulator is claimed)',
    steps: [
      'Be honest about the tool first: no simulator used in this course models this whole robot — chassis, L298N module, scanning servo and floor together — so the rehearsal splits into the two halves that CAN be checked: the compiled sketch and the decision trace.',
      'Compile S21 in the IDE and confirm it builds for the Uno; then read loop() once through with the scan–decide process diagram beside it, naming each pin write as you go.',
      'Trace the decisions by hand: an echo of 580 µs gives 580 / 58 = 10 cm — under the 25 cm threshold, so the sketch must stop and scan; a timeout gives 0, which the sketch maps to 400 cm, so it must drive. Predict, then compare with the code path.',
      'On the physical kit, run the measurement procedure with the robot lifted, and use the Serial "Ahead:" lines as the instrument: they show the same distances the decision used, so a wrong turn can be traced to a wrong reading or a wrong comparison.',
    ],
    expectedResult:
      'The hand trace matches the sketch\'s branches exactly (10 cm → stop and scan; timeout → 400 cm → drive on), and on the lifted robot the Serial distances, the servo scan (160° / 20° / 90°) and the wheel behaviour follow the scan–decide flow.',
    executionStatus: 'INSTRUCTIONS_ONLY',
    executionNotes:
      'Authoring-time verification: sketch S21_Robot compile-verified with arduino-cli (Arduino AVR core 1.8.8; Servo library 1.3.0) — 4148 B flash (12%), 241 B globals (11%) — and circuit behaviour validated by computational checks (app MNA solver: 140.000 mA running and 700.000 mA stalled per motor on the TYPICAL TT model; logic budget summed on paper). No circuit simulator was executed for the full robot, and nothing was bench-tested.',
  },
  commonMisconceptions: [
    {
      misconception: 'The Uno\'s 5 V pin can power the motors — it is the same 5 V as everywhere else.',
      scientificReality:
        'Voltage is only half a supply; current is the other half. One stalled TT motor asks for about 700 mA (computed, TYPICAL model) and two ask for 1.400 A — through a logic rail and USB path budgeted for hundreds of milliamps. The Uno browns out and resets, usually mid-turn, which then gets misdiagnosed as a code bug. Motors take power from the pack through the L298N; the Uno only ever sends them orders.',
    },
    {
      misconception: 'Leave the L298N regulator jumper on and let the module make its own logic 5 V — that is what it is for.',
      scientificReality:
        'Only when the motor supply is high enough: the onboard 78M05-class regulator needs roughly 7 V or more at its input to hold 5 V at its output. From this lesson\'s 6 V pack it cannot regulate, so the logic would sag and misbehave. With a 6 V pack the jumper comes OFF and the Uno\'s 5 V pin feeds the module logic — the architecture this lesson wires.',
    },
    {
      misconception: 'Separate power supplies must mean completely separate wiring — joining the grounds would mix the supplies.',
      scientificReality:
        'The opposite: without a common ground the L298N cannot interpret the Uno\'s control signals at all, because HIGH and LOW are voltages measured against a reference (the inputs promise to read HIGH above 2.3 V and LOW below 1.5 V — against ground). Joining the grounds shares only the reference; the heavy motor current still returns to its own pack. Separate supplies, common ground.',
    },
    {
      misconception: 'A 6 V battery means the motors run at 6 V.',
      scientificReality:
        'The bridge takes its toll first: the L298\'s total saturation drop is typically 1.80 V at 1 A, so the computed motor voltage is a 4.2 V floor. Designs (and stall checks) done with 6 V at the motor overstate current and torque; designs done with the drop included survive contact with reality.',
    },
    {
      misconception: 'When the sensor times out, the distance is 0 cm — the robot should treat it as a wall.',
      scientificReality:
        'A timeout means no echo came back within 30000 µs — nothing in range, the opposite of a wall. Sketch S21 maps that 0 to 400 cm ("nothing in range") before deciding. Treating timeout as zero would park the robot forever in every open room.',
    },
  ],
  troubleshootingMatrix: [
    {
      symptom: 'The Uno resets or the Serial Monitor restarts every time the motors start or a wheel is blocked',
      probableCause: 'Motor current is flowing through the Uno\'s supply — motors (or the whole robot) powered from the Uno instead of the pack feeding the L298N directly',
      diagnosticCheck: 'Follow the motor power wires physically: they must run pack → L298N VS/GND → OUT pins → motors, with no leg through the Uno. Check the logic budget path separately: Uno on its own USB power bank of at least 1 A.',
      remedy: 'Rewire to the lesson architecture: pack to the L298N only, Uno on separate USB power, logic 5 V from the Uno with the jumper removed, grounds common. The resets stop because the stall current (700 mA per channel, computed) no longer crosses the logic supply.',
    },
    {
      symptom: 'Nothing moves and the module logic looks dead, although the pack is connected and full',
      probableCause: 'The regulator jumper was removed (correctly for 6 V) but the replacement logic feed was never wired — the module logic has no 5 V at all',
      diagnosticCheck: 'Check for the wire from the Uno 5 V pin to the module\'s logic 5 V input, and confirm the common ground joins Uno GND, module GND and pack negative. With the jumper off and no Uno feed, the module has no logic supply by design.',
      remedy: 'Add the Uno 5 V → module logic wire (jumper stays OFF at 6 V) and complete the ground star, then retest with the robot lifted.',
    },
    {
      symptom: 'The robot pivots the wrong way after scanning, or one wheel runs backwards',
      probableCause: 'Direction wiring swapped: a motor\'s two leads reversed, IN pairs crossed between channels, or the servo mounted so its 160°/20° look directions are exchanged',
      diagnosticCheck: 'Lift the robot and run one side at a time: a forward command must turn both wheels forward. Then watch a scan: at 160° the sensor must physically face the robot\'s left, at 20° its right.',
      remedy: 'Swap the reversed motor\'s two output leads (power off), or correct the IN pin order to ENA D5 / IN1 D2 / IN2 D3 / IN3 D4 / IN4 D12 / ENB D6; remount the servo horn so centre (90°) truly faces forward and left/right match the sketch.',
    },
    {
      symptom: 'The robot stops and scans in open space, or drives into obstacles it should have seen',
      probableCause: 'Distance readings are wrong at the source: sensor tilted so it ranges the floor, Echo/Trig swapped, or the sensor powered from a sagging rail',
      diagnosticCheck: 'Read the Serial "Ahead:" lines against a tape measure at a wall: the printed centimetres should track the real distance. Confirm Trig is D10 and Echo is D11, the sensor faces forward level at 90°, and its Vcc comes from the Uno 5 V rail (it draws its 15 mA working current from the rail; the pins carry signals only).',
      remedy: 'Correct the pin order and sensor mounting, power the sensor from the 5 V rail, and re-run the lifted test before putting the robot back on the floor.',
    },
  ],
  hardwareApplication:
    'This exact architecture — a small controller, an H-bridge driver module, a scanning ranger and two segregated supplies with a common ground — is the skeleton of warehouse AGVs, vacuum robots and agricultural rovers, scaled up. The L298 family\'s bridge drop, the stall-first current check and the jumper/regulator decision recur on every driver module a working engineer meets; the part numbers change, the power questions do not.',
  practiceQuestions: [
    {
      id: 'q-ard-17-1',
      question: 'A 6 V pack feeds the L298N (bridge drop modelled at 1.80 V). A wheel jams: the TYPICAL stalled motor model is 6 Ω. What is the stalled current per channel, and is the driver within its rating?',
      options: [
        '6 V / 6 Ω = 1.0 A per channel — over the limit once both channels stall.',
        '(6 − 1.80) V / 6 Ω = 0.700 A per channel — inside the L298N\'s 2 A DC per-channel rating, with ≈ 1.26 W of heat per stalled channel to respect.',
        '700 mA flows through the Uno\'s 5 V pin, which is why the jumper must stay on.',
        'A stalled motor draws no current because it is not turning.',
      ],
      correctOptionIndex: 1,
      explanation:
        'The motor never sees the full pack voltage: Vmotor = 6 − 1.80 = 4.2 V (a floor, since the drop is modelled at its 1 A typical). A stalled motor is its winding resistance, so I = 4.2 / 6 = 0.700 A per channel — comfortably under the datasheet\'s 2 A DC rating, though the ≈ 1.8 V × 0.7 A ≈ 1.26 W of heat per channel is why stalls are kept short. The current flows pack → L298N → motor, never through the Uno.',
      hint: 'Subtract the bridge drop before you divide by the stalled resistance.',
    },
    {
      id: 'q-ard-17-2',
      question: 'The robot uses a 6 V pack. How must the L298N module\'s logic be powered, and why?',
      options: [
        'Jumper ON, so the module\'s regulator makes logic 5 V from the 6 V pack.',
        'Jumper REMOVED, logic 5 V taken from the Uno 5 V pin — the module\'s 78M05-class regulator cannot hold 5 V from a 6 V input (it needs roughly 7 V or more), while the grounds of both supplies stay common.',
        'From the motors\' output terminals, so logic and motors share one supply.',
        'Logic needs no separate feed; the IN pins power the module.',
      ],
      correctOptionIndex: 1,
      explanation:
        'The module\'s onboard regulator is fed from the motor supply through the jumper and needs roughly 7 V or more in to hold 5 V out — a 6 V pack is below that, so with the jumper on the logic rail would sag. The lesson\'s architecture removes the jumper and feeds the logic from the Uno 5 V pin instead (the Uno itself runs from its own USB power bank), while every ground remains common so the control signals keep one shared reference.',
      hint: 'Ask what input voltage the module\'s own regulator needs, and compare it with the pack.',
    },
  ],
  masteryCheck: {
    prompt:
      'Sign off the robot like an engineer: draw its two power domains from memory and state where every milliamp of motor current flows (and where it never flows); justify the removed regulator jumper from the pack voltage; reproduce the stall check end to end — motor voltage floor, stalled current, rating, battery total, driver heat; and walk the scan–decide loop with its real pin map, angles and threshold, naming which constant you would tune first on a new chassis and why.',
    rubricCriteria: [
      'States the architecture exactly: pack feeds the L298N motor supply only; Uno on separate USB power (≥ 1 A bank); module logic from the Uno 5 V pin with the jumper REMOVED; all grounds common; motors never powered from the Uno.',
      'Reproduces the numbers: Vmotor floor 4.2 V; running 140.000 mA per motor / 280.000 mA battery; stalled 700.000 mA per channel < 2 A DC ✓ / 1.400 A battery; stall heat ≈ 1.26 W per channel — with TT figures labelled TYPICAL.',
      'Gives the full pin map without prompting: ENA D5, IN1 D2, IN2 D3, IN3 D4, IN4 D12, ENB D6, servo D9, Trig D10, Echo D11 — and notes the enables avoid the servo\'s Timer1 PWM shadow on D9/D10.',
      'Traces the behaviour: drive while ahead > 25 cm; stop; scan 160° left and 20° right; re-centre 90°; pivot 600 ms toward the larger distance; timeout honestly means 400 cm (nothing in range) — and flags the 600 ms pivot as a chassis tuning value.',
    ],
  },
  sources: [
    {
      id: 'src-ard17-l298-datasheet',
      type: 'DATASHEET',
      title: 'L298 Dual Full-Bridge Driver datasheet (STMicroelectronics) — dual full-bridge; per-channel 2 A DC; total saturation drop typ 1.80 V at 1 A; logic supply 4.5–7 V; VIH min 2.3 V, VIL max 1.5 V',
      referenceOrUrl: 'https://www.st.com/',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
    {
      id: 'src-ard17-hcsr04-datasheet',
      type: 'DATASHEET',
      title: 'HC-SR04 Ultrasonic Ranging Module — datasheet (ElecFreaks) — 5 V supply, 15 mA working current, 10 µs trigger, range = echo time × 340 m/s / 2 (µs/58 = cm)',
      referenceOrUrl: 'https://www.elecfreaks.com/',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
  ],
  bookReferences: [],
  relatedLessonIds: ['ard-hcsr04-pir-sensing', 'ard-servo-buzzer-relay'],
  punjabiSummary:
    'Obstacle-Avoiding Robot: ਇਹ robot HC-SR04 ultrasonic sensor ਨੂੰ SG90 servo ’ਤੇ ਘੁੰਮਾ ਕੇ ਅੱਗੇ ਦਾ ਰਸਤਾ scan ਕਰਦਾ ਹੈ ਅਤੇ L298N motor driver ਨਾਲ ਦੋ TT motors ਚਲਾਉਂਦਾ ਹੈ। ਸਭ ਤੋਂ ਵੱਡਾ ਸਬਕ power architecture ਹੈ: 4×AA battery pack (6 V) ਸਿਰਫ਼ L298N ਨੂੰ ਜਾਂਦਾ ਹੈ, Uno ਆਪਣੇ USB power bank ਤੋਂ ਚੱਲਦਾ ਹੈ, module ਦੀ logic 5 V Uno ਤੋਂ ਮਿਲਦੀ ਹੈ ਅਤੇ regulator jumper REMOVED ਹੁੰਦਾ ਹੈ, ਸਾਰੀਆਂ grounds common ਹਨ — motors ਕਦੇ ਵੀ Uno ਤੋਂ power ਨਹੀਂ ਲੈਂਦੇ। Bridge drop (1.80 V) ਤੋਂ ਬਾਅਦ motors ਨੂੰ 4.2 V ਮਿਲਦੀ ਹੈ; stall ’ਤੇ ਹਰ channel 700 mA ਲੈਂਦਾ ਹੈ, ਜੋ 2 A rating ਦੇ ਅੰਦਰ ਹੈ (computed, TT figures TYPICAL ਹਨ)। ਅੱਗੇ 25 cm ਤੋਂ ਘੱਟ ਰੁਕਾਵਟ ਹੋਵੇ ਤਾਂ robot ਰੁਕਦਾ ਹੈ, 160° ਖੱਬੇ ਅਤੇ 20° ਸੱਜੇ ਦੇਖਦਾ ਹੈ, ਅਤੇ ਵੱਡੀ ਦੂਰੀ ਵੱਲ 600 ms pivot ਕਰਦਾ ਹੈ।',
  codeExamples: [
    {
      id: 'ard-l17-ex1',
      title: 'Obstacle-avoiding robot: scanning HC-SR04 + L298N drive',
      code: `// Obstacle-avoiding robot: HC-SR04 on an SG90 servo scans ahead;
// an L298N module drives two TT motors. Motors are powered from a
// 4xAA (6 V) battery pack into the L298N - never from the Uno.
// The L298N logic is powered from the Uno's 5 V (regulator jumper
// REMOVED at this low motor voltage), and every ground is common.
// Pins: servo D9; Trig D10, Echo D11; L298N ENA D5, IN1 D2, IN2 D3,
// IN3 D4, IN4 D12, ENB D6.

#include <Servo.h>

Servo scanner;
const int servoPin = 9;
const int trigPin = 10;
const int echoPin = 11;
const int enaPin = 5, in1Pin = 2, in2Pin = 3;
const int in3Pin = 4, in4Pin = 12, enbPin = 6;
const int driveSpeed = 200;          // PWM 0-255
const int obstacleCm = 25;

long measureCm() {
  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);
  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);
  long us = pulseIn(echoPin, HIGH, 30000);
  if (us == 0) return 400;           // no echo = nothing in range
  return us / 58;
}

void setMotors(int left, int right) {
  // Signed speeds: sign sets the IN pins, size sets the enable PWM.
  digitalWrite(in1Pin, left >= 0 ? HIGH : LOW);
  digitalWrite(in2Pin, left >= 0 ? LOW : HIGH);
  digitalWrite(in3Pin, right >= 0 ? HIGH : LOW);
  digitalWrite(in4Pin, right >= 0 ? LOW : HIGH);
  if (left == 0) { digitalWrite(in1Pin, LOW); digitalWrite(in2Pin, LOW); }
  if (right == 0) { digitalWrite(in3Pin, LOW); digitalWrite(in4Pin, LOW); }
  analogWrite(enaPin, abs(left));
  analogWrite(enbPin, abs(right));
}

void setup() {
  Serial.begin(9600);
  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);
  pinMode(enaPin, OUTPUT); pinMode(in1Pin, OUTPUT); pinMode(in2Pin, OUTPUT);
  pinMode(in3Pin, OUTPUT); pinMode(in4Pin, OUTPUT); pinMode(enbPin, OUTPUT);
  scanner.attach(servoPin);
  scanner.write(90);                 // look straight ahead
  delay(500);
}

void loop() {
  long ahead = measureCm();
  Serial.print("Ahead: ");
  Serial.print(ahead);
  Serial.println(" cm");

  if (ahead > obstacleCm) {
    setMotors(driveSpeed, driveSpeed);       // clear road: forward
    delay(100);
    return;
  }

  setMotors(0, 0);                           // obstacle: stop, scan
  delay(300);
  scanner.write(160);                        // look left
  delay(450);                                // let the servo arrive
  long leftCm = measureCm();
  scanner.write(20);                         // look right
  delay(600);
  long rightCm = measureCm();
  scanner.write(90);                         // face forward again
  delay(300);

  if (leftCm >= rightCm) {
    setMotors(-driveSpeed, driveSpeed);      // pivot left
  } else {
    setMotors(driveSpeed, -driveSpeed);      // pivot right
  }
  delay(600);
  setMotors(0, 0);
}
`,
      explanation:
        'The complete robot sketch: the servo-mounted HC-SR04 measures ahead every loop; over 25 cm the L298N drives both TT motors forward at PWM 200, and at or under 25 cm the robot stops, scans 160°/20°, and pivots 600 ms toward the larger distance. Compiled with arduino-cli for arduino:avr:uno — 4148 B flash (12%), 241 B globals (11%); behaviour simulation/computation-checked (MNA motor currents, logic budget), NOT bench-tested.',
      lineNotes: [
        { line: '#include <Servo.h>', note: 'The Servo library (1.3.0) drives the scanning servo on D9. Remember Lesson 14: attaching a servo uses Timer1, so analogWrite PWM on D9/D10 stops — which is exactly why the motor enables sit on D5/D6 and D10 is only asked to be a digital Trig.' },
        { line: 'const int obstacleCm = 25;', note: 'The decision threshold: ahead readings above 25 cm mean drive, at or below mean stop and scan. A starting value for a small chassis — like the 600 ms pivot, it is yours to tune.' },
        { line: '  if (us == 0) return 400;           // no echo = nothing in range', note: 'pulseIn returns 0 on its 30000 µs timeout. That means no echo — empty space — so the sketch honestly reports 400 cm instead of letting 0 pose as a wall touching the sensor.' },
        { line: '  scanner.attach(servoPin);', note: 'Attaches the scanner servo (D9). setup() then writes 90° — sensor facing straight ahead — and waits 500 ms for it to arrive before the first measurement.' },
        { line: '    setMotors(-driveSpeed, driveSpeed);      // pivot left', note: 'Opposite signs on the two channels spin the robot in place: left motor reversed, right motor forward. The matching branch pivots right; both run for the delay(600) that follows — 600 ms is a starting value, so expect to tune it on your own chassis and floor.' },
      ],
    },
  ],
};
