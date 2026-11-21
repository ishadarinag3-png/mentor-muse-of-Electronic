// src/lib/paid/lessons/p1_lesson4_motors.ts
//
// Paid Module P1, Lesson 4 — Motors & Inductive Loads.
// SERVER-ONLY paid data (see ../paidLessons.ts header). Authored per
// paid-p1/BUILD-BRIEF.md: circuit-test records from sim-worker2.ts
// (app MNA solver + computed traces), all PASS, all labelled
// simulated/computed — nothing was bench-verified. Numbers extend free
// Lesson 17 with FRESH values (7.4 V pack, not copies of its 6 V
// cases) and never contradict it: L298 total drop 1.80 V typical at
// 1 A (ST datasheet), TT models TYPICAL 30 Ω run / 6 Ω stall,
// per-channel rating 2 A DC.
import type { PaidLesson } from '../paidLessons';

export const P1_LESSON_4: PaidLesson = {
  id: 'p1-motors-inductive-loads',
  productId: 'arduino-circuit-projects',
  moduleId: 'p1-circuit-design',
  title: 'Motors & Inductive Loads: flyback, snubbing & the L298N done properly',
  description:
    'Why inductive loads fight back at switch-off and where the flyback diode must sit; the H-bridge and the L298N taken apart honestly — bridge drop, stall current against the 2 A rating, PWM speed on a 7.4 V pack (187 mA running, 933 mA stalled, 1.68 W of driver heat) — and why a bare L298 chip needs 8 external fast diodes the common module already has fitted.',
  isFixture: false,
  extendsFreeLessons: ['ard-obstacle-avoiding-robot', 'ard-pwm-analog-write', 'ard-servo-buzzer-relay'],
  estimatedMinutes: 65,
  body: {
    objectives: [
      'Explain flyback from the inductor\'s rule — current through a winding cannot change instantly — and place the flyback diode correctly across a switched inductive load.',
      'Read an H-bridge: how the IN pins choose direction, how the enable PWM chooses speed, and why the bridge\'s own saturation drop must be subtracted before any motor calculation.',
      'Run the complete L298N design check on a 7.4 V pack: motor voltage, running current, stall current against the 2 A per-channel rating, and driver heat — with TT motor figures labelled TYPICAL.',
      'State exactly what a bare L298 chip needs around it (8 external fast diodes) and what the common module already provides, and drive one channel with sketch P1S4_L298Speed.',
    ],
    sections: [
      {
        heading: 'Inductive loads fight back: the physics of flyback',
        paragraphs: [
          'A resistor is polite: remove its voltage and its current stops in the same instant. A motor winding, a relay coil, a solenoid — every inductive load in this course — obeys a stricter rule: the current through an inductor cannot change instantly, because the winding\'s magnetic field stores energy (½ × L × I²) that must go somewhere. While the switch is on, current builds the field. The instant the switch opens, the field collapses and the winding becomes a source itself, driving its current onward in the same direction and raising whatever voltage that takes — tens of volts from a small coil, easily enough to puncture the transistor that was switching it. That returning surge is flyback, and it is not a defect of cheap parts; it is the physics of every coil you will ever switch.',
          'The flyback diode is the planned escape route. It sits across the load, reverse-biased while the load is on (so it does nothing, and costs nothing, in normal operation), and the moment the switch opens it becomes forward-biased for the winding\'s continuing current: the current circulates load → diode → load, and the stored energy fades as heat in the winding\'s own resistance over a few milliseconds. Placement is the whole craft: the diode belongs directly across the inductive load, band (cathode) toward the positive supply side, so the circulating loop is as short as the load itself. A diode somewhere else on the board protects somewhere else.',
          'Size it by the current it must carry: at switch-off the diode briefly carries the full current the load was drawing — the running current in normal switching, the stall current in the worst case. The diode in free Lesson 14\'s relay stage carries the coil\'s ≈ 69 mA; the motor cases below run to 187 mA running and 933 mA stalled, which is why bridge drivers use fast diodes rated in amps, not signal diodes. Free Lesson 14\'s stage and this lesson\'s bridge are the same idea at two scales: never let a coil\'s current discover its own path.',
          'A related, smaller defence is snubbing brush noise: a DC motor\'s brushes make and break contact thousands of times a second, spraying small spikes onto its own terminals and supply. A small ceramic capacitor soldered directly across the motor terminals — 100 nF is the common typical value (typical practice, labelled as such, not a datasheet figure) — absorbs much of that hash at its source and keeps it out of the logic supply. Flyback diodes protect the switch from the big, deliberate current; snubbing quiets the small, constant noise. Serious designs use both.',
        ],
      },
      {
        heading: 'Inside the H-bridge: direction, speed, and the drop nobody advertises',
        paragraphs: [
          'One transistor switch (Lesson 3) can spin a motor one way. Reverse it and you need four switches arranged as the letter H: the motor is the crossbar, and closing one diagonal pair drives current through it left-to-right, the other pair right-to-left. That is an H-bridge, and the L298 (STMicroelectronics) packages two of them: per channel, two input pins (IN1/IN2) choose which diagonal conducts — direction — and an enable pin (ENA) gates the whole bridge, so a PWM signal on the enable sets the speed exactly as Lesson 9\'s duty cycle sets brightness: average motor voltage = duty × the voltage the bridge delivers.',
          'The bridge is not free. The L298\'s output transistors are bipolar, and the ST datasheet prices them honestly: the total saturation drop across a bridge is typically 1.80 V at 1 A (maximum 3.2 V) — voltage that never reaches the motor. Free Lesson 17 modelled exactly this drop, and this lesson keeps the same model: every motor voltage below is pack voltage minus 1.8 V, which makes the results a floor — at lower currents the real drop is smaller and a real motor sees slightly more. Budgeting with the drop included is the difference between a robot that moves and a spreadsheet that moved.',
          'Ratings, from the same datasheet: 2 A DC per channel, logic supply 4.5–7 V, logic inputs that read HIGH above 2.3 V and LOW below 1.5 V — comfortably inside the Uno\'s 5 V logic. Those three numbers frame every check in the next section: the stall current must fit under 2 A, the logic must be fed a legal 5 V, and the control pins carry signals only — motor current flows pack → bridge → motor → pack, never through the Uno, the architecture free Lesson 17 wired and this lesson now designs on a different pack.',
        ],
      },
      {
        heading: 'The bare chip and the module: 8 diodes you must not omit',
        paragraphs: [
          'Here is the fact that burns first-time L298 builders: the flyback diodes of the previous section are NOT inside the L298 chip. The bare IC is bridges only, and the ST datasheet\'s application circuits show the full external complement: 8 fast diodes per chip — two at each of the four outputs, one clamping the output to the motor supply and one to ground, so a winding\'s current always has its escape route whichever way the bridge was driving. Fit a bare L298 without them and the first switch-off sends the flyback surge through the chip\'s own transistors; the failure may take one pulse or a hundred, but it is scheduled.',
          'The common red L298N MODULE (the HW-095 class board photographed in free Lesson 17) has those diodes already fitted on board — the row of M7 diodes beside the chip is them (module construction is a module-typical fact, labelled as such: check your own board, because "common module" is a description of what is usually sold, not a guarantee about a specific unit). This is why module users can wire motors directly to OUT1/OUT2 while bare-chip users must first build the diode ring. Neither is the "real" L298 — they are the same chip with different amounts of its mandatory supporting cast already soldered down.',
          'The module also carries the 78M05-class logic regulator and its jumper, and free Lesson 17\'s rule survives unchanged: that regulator needs roughly 7 V or more at its input to hold 5 V out. This lesson\'s 7.4 V pack is the interesting borderline — just above the regulator\'s floor — and the honest teaching is: with the jumper fitted at 7.4 V the module logic supply is marginal and sags under load transients; the robust architecture is still the Lesson 17 one — jumper removed, module logic fed a clean 5 V from the Uno\'s side, all grounds common, pack feeding the motor supply only. When a higher pack (9–12 V) is used, the jumper route becomes legitimate; the decision is made from the regulator\'s input requirement, not from habit.',
        ],
      },
      {
        heading: 'The design check on a 7.4 V pack: run, stall, heat',
        paragraphs: [
          'A 7.4 V pack (2-cell lithium class, or a 6×AA holder at its fresh voltage — the arithmetic only needs the 7.4 V figure) feeds the module\'s motor supply. The TT gear-motor models are carried from free Lesson 17 and stay labelled TYPICAL: 30 Ω running, 6 Ω stalled (a stalled motor is just its winding resistance; real TT motors vary by maker and batch).',
          'Step 1, motor voltage: Vmotor = Vpack − Vdrop = 7.4 − 1.8 = 5.6 V (a floor, per the drop model). Step 2, running (circuit test L4(a), MNA-simulated): Irun = 5.6/30 = 186.7 mA ≈ 187 mA per motor — two motors draw ≈ 373 mA from the pack. Step 3, the case that decides survival, stall (circuit test L4(b)): Ist = 5.6/6 = 933.3 mA per channel, checked against the datasheet\'s 2 A DC per-channel rating — it passes, with the pack supplying ≈ 1.87 A if both channels stall together. Step 4, heat: while stalled, each channel\'s bridge dissipates P = Vdrop × Ist = 1.8 × 0.9333 = 1.68 W inside the chip — that is real heat on a small package, which is why the module\'s heatsink is fitted, why it will get properly hot in a long stall, and why a jammed wheel is a seconds-long event, not a state you leave running. Compare free Lesson 17\'s 6 V pack (700 mA stall, 1.26 W per channel): the higher pack buys speed and pays for it in stall current and heat — the trade is visible only because both cases were computed the same way.',
          'Read the three verdicts together: running is comfortable, stall is legal but hot, and the pack must be able to deliver the stall total without collapsing. That trio — run, stall, heat — is the complete sign-off for any DC motor channel, on any driver, at any scale.',
        ],
      },
      {
        heading: 'PWM speed control and sketch P1S4_L298Speed',
        paragraphs: [
          'Speed control is Lesson 9 wearing Lesson 3\'s switch: PWM on ENA chops the bridge\'s output, and the motor — whose winding inductance and rotor inertia average the pulses — responds to the average voltage. The arithmetic (circuit test L4(c), computed): at 60% duty the motor\'s average is 0.60 × (7.4 − 1.8) = 0.60 × 5.6 = 3.36 V. Two honest caveats travel with that number. Average voltage is not average speed under load: friction and the motor\'s own behaviour mean low duties may buzz without turning (the motor needs enough average voltage to overcome static friction and produce starting torque), so every chassis has a minimum useful duty you find by testing the design, not by trusting the fraction. And the flyback diodes work on every PWM edge, not just at final switch-off — at ≈ 490 Hz from the Uno\'s PWM pins they conduct thousands of times a second, which is precisely why the datasheet asks for FAST diodes.',
          'Sketch P1S4_L298Speed drives one channel — ENA on D5, IN1/IN2 on D2/D3, the free Lesson 17 pin pattern — ramping the PWM in 51-count steps (20% duty each: 0, 51, 102, 153, 204, 255) up and back down, printing the computed motor average voltage and running current for each step: at 153 (60%) it reports the 3.36 V of circuit test L4(c); at 255, the full 5.6 V and 187 mA running figure of test L4(a). The sketch\'s numbers are computed from the same models as the circuit tests — read them as the design\'s predictions, to be compared with a real chassis, not as measurements of one.',
        ],
        code: `// P1S4_L298Speed - Paid Module P1, Lesson 4: Motors & Inductive Loads.
//
// Wiring (one channel of an L298N module):
//   7.4 V battery pack -> module motor supply (VS) and module GND.
//   Module OUT1 / OUT2 -> TT motor. Module flyback diodes are fitted
//   on the common module; a BARE L298 chip needs 8 external fast
//   diodes - never omit them (see the lesson).
//   ENA = D5 (PWM speed), IN1 = D2, IN2 = D3 (direction).
//   Module logic 5 V and ALL grounds common with the Uno; motor
//   current flows pack -> module -> motor, NEVER through the Uno.
//
// Numbers printed below are COMPUTED from the lesson's model: the
// bridge drops 1.8 V (ST L298 datasheet typical at 1 A), so the motor
// sees at most 7.4 - 1.8 = 5.6 V; the TYPICAL TT running model is
// 30 ohm, giving 5.6 / 30 = 187 mA at full duty. Stall (6 ohm model)
// would draw 933 mA - inside the 2 A per-channel rating, but hot.
// Compile-verified and simulation-checked, NOT bench-tested.

const int enaPin = 5;
const int in1Pin = 2;
const int in2Pin = 3;
const float motorVoltsFull = 5.6;      // 7.4 V pack - 1.8 V bridge drop
const float runOhms = 30.0;            // TYPICAL TT running model

void reportSpeed(int pwm) {
  float dutyPercent = pwm * 100.0 / 255.0;
  float motorVolts = motorVoltsFull * pwm / 255.0;
  float runMa = motorVolts / runOhms * 1000.0;
  Serial.print("pwm=");
  Serial.print(pwm);
  Serial.print("/255 (");
  Serial.print(dutyPercent, 1);
  Serial.print("%)  computed motor average = ");
  Serial.print(motorVolts, 2);
  Serial.print(" V, running current = ");
  Serial.print(runMa, 0);
  Serial.println(" mA");
}

void setup() {
  Serial.begin(9600);
  pinMode(enaPin, OUTPUT);
  pinMode(in1Pin, OUTPUT);
  pinMode(in2Pin, OUTPUT);
  digitalWrite(in1Pin, HIGH);          // forward: IN1 HIGH, IN2 LOW
  digitalWrite(in2Pin, LOW);
  Serial.println("P1S4 L298Speed: forward ramp 0 -> 255 -> 0");
}

void loop() {
  for (int pwm = 0; pwm <= 255; pwm += 51) {
    analogWrite(enaPin, pwm);
    reportSpeed(pwm);
    delay(1000);
  }
  for (int pwm = 204; pwm >= 0; pwm -= 51) {
    analogWrite(enaPin, pwm);
    reportSpeed(pwm);
    delay(1000);
  }
  // pwm values step by 51 (20% duty each): 0, 51, 102, 153, 204, 255.
  // 153/255 = 60% duty -> computed motor average 0.60 x 5.6 = 3.36 V.
}`,
      },
      {
        heading: 'How the circuits in this lesson were validated',
        paragraphs: [
          'Under this course\'s circuit-test rule, every circuit here was tested in a virtual environment before publication. The running and stalled motor channels were simulated with the app\'s own MNA circuit solver, with the L298N bridge drop modelled as the datasheet-typical fixed 1.8 V and the TT motor as its TYPICAL 30 Ω / 6 Ω resistances; the PWM average is a computed trace; the flyback-diode and bare-chip requirements were verified by scrutiny of the ST L298 datasheet\'s application circuits. The full records — method, expected, simulated, verdict — travel in this lesson\'s circuitTests data; every case passed.',
          'All results are simulated/computed — not bench-verified. No motor was stalled, no driver was heated, and no diode was stressed on a real bench in the making of this lesson. The sketch was compile-verified with arduino-cli for the Uno. TT motor resistances and the module\'s fitted diodes are labelled typical/module-typical where they appear, because they are.',
        ],
      },
    ],
    diagrams: [
      {
        id: 'p1-l4-flyback-switch',
        title: 'Flyback: one motor, one transistor switch, one diode',
        caption: 'Our own diagram specification: the single-switch motor circuit that teaches the diode\'s placement before the bridge complicates it — diode directly across the motor, band to the positive side. Simulated/computed values, not bench-verified.',
        elements: [
          'DC motor (inductive load) between the 5 V rail and the switch',
          'Logic-level MOSFET low-side switch (Lesson 3) to GND',
          'Flyback diode directly across the motor terminals, band (cathode) toward the 5 V rail',
          'Gate drive from a PWM pin via 100 Ω with 10 kΩ pull-down (Lesson 3 pattern)',
          'Optional snubber: 100 nF ceramic directly across the motor terminals (typical practice value)',
        ],
        connections: [
          '5 V rail -> motor terminal A',
          'Motor terminal B -> MOSFET drain; MOSFET source -> GND',
          'Flyback diode across motor: anode at terminal B side, cathode (band) at the 5 V side',
          'PWM pin -> 100 Ω -> gate; gate -> 10 kΩ -> GND',
        ],
        labels: ['Switch ON: current builds the winding field', 'Switch OFF: diode carries the winding current in a loop', 'Diode peak current = the current at switch-off (187 mA run case; 933 mA stalled worst case, 7.4 V design)'],
        formula: 'Diode must carry I_load at switch-off; stored energy ½·L·I² fades as heat in the winding loop',
      },
      {
        id: 'p1-l4-l298-channel',
        title: 'One L298N channel on a 7.4 V pack (module build)',
        caption: 'Our own diagram specification: pack to the motor supply only, logic 5 V from the Uno with the regulator jumper removed, grounds common — free Lesson 17\'s architecture at this lesson\'s 7.4 V numbers. Simulated/computed values, not bench-verified.',
        elements: [
          '7.4 V battery pack to module VS (motor supply) and module GND',
          'L298N module with heatsink fitted and flyback diodes on board (module-typical)',
          'Regulator jumper REMOVED; module logic 5 V from the Uno 5 V pin',
          'TT motor on OUT1/OUT2 (TYPICAL models: 30 Ω run, 6 Ω stall)',
          'Control: ENA = D5 (PWM), IN1 = D2, IN2 = D3; all grounds common',
        ],
        connections: [
          'Pack + -> VS; pack − -> module GND -> Uno GND (common ground star)',
          'Uno 5 V -> module logic 5 V input (jumper removed)',
          'OUT1/OUT2 -> TT motor terminals',
          'D5 -> ENA; D2 -> IN1; D3 -> IN2 (signals only — no motor current)',
        ],
        labels: ['Motor voltage = 7.4 − 1.8 = 5.6 V (floor)', 'Run: 186.7 mA', 'Stall: 933.3 mA < 2 A rating', 'Stall heat: 1.68 W per channel'],
        formula: 'Vmotor = Vpack − Vdrop;  Irun = 5.6/30 = 186.7 mA;  Istall = 5.6/6 = 933.3 mA;  Pheat = 1.8 × 0.9333 = 1.68 W',
      },
    ],
    workedExamples: [
      {
        title: 'Full sign-off of one channel on the 7.4 V pack',
        given: [
          'Pack 7.4 V into the L298N motor supply; bridge drop modelled at the ST datasheet typical 1.80 V at 1 A',
          'TT motor TYPICAL models (free Lesson 17): 30 Ω running, 6 Ω stalled',
          'L298 rating: 2 A DC per channel (ST datasheet)',
        ],
        steps: [
          'Motor voltage: Vmotor = 7.4 − 1.8 = 5.6 V. Because the drop is modelled at its 1 A typical value, 5.6 V is a floor.',
          'Running current: Irun = 5.6/30 = 0.18667 A = 186.7 mA ≈ 187 mA per motor (two motors: ≈ 373 mA from the pack).',
          'Stall current: a stalled motor is its winding resistance alone: Ist = 5.6/6 = 0.9333 A = 933.3 mA per channel.',
          'Rating check: 933.3 mA < 2000 mA per channel — the driver survives a stall. Both channels stalled: pack supplies 2 × 933.3 = 1866.7 mA ≈ 1.87 A.',
          'Heat check: per stalled channel, P = Vdrop × Ist = 1.8 × 0.9333 = 1.68 W — heatsink territory; keep stalls to seconds.',
        ],
        answer: 'Motors get a 5.6 V floor; run 186.7 mA per motor; stall 933.3 mA per channel, inside the 2 A rating, at 1.68 W of driver heat per stalled channel. (MNA-simulated, circuit tests L4(a)/(b) — not bench-verified.)',
      },
      {
        title: 'PWM speed: what 60% duty really delivers, and what the diodes do',
        given: [
          'Same 7.4 V channel as the first example: full-duty motor voltage 5.6 V, running current 186.7 mA',
          'ENA driven with PWM at 60% duty (sketch step 153 of 255)',
          'Flyback path: the bridge diodes (fitted on the common module; external on a bare chip)',
        ],
        steps: [
          'Average motor voltage: Vavg = duty × Vmotor = 0.60 × 5.6 = 3.36 V.',
          'Approximate running current at that average (resistive model): 3.36/30 = 0.112 A = 112 mA — an estimate; a real motor\'s speed and current also depend on its load and back-EMF.',
          'At every PWM off-edge, the winding current (up to the 186.7 mA running figure at full duty) freewheels through a bridge diode — at ≈ 490 Hz that is thousands of diode conduction intervals per second, which is why the datasheet specifies fast diodes.',
          'Starting caveat: 60% is comfortably above a typical chassis\' minimum useful duty; much lower duties can leave the motor buzzing without turning, because average voltage alone does not guarantee starting torque.',
        ],
        answer: '60% duty → 3.36 V motor average, ≈ 112 mA estimated running current; the flyback diodes carry the winding current at every PWM edge, not only at switch-off. (Computed, circuit test L4(c) — not bench-verified.)',
      },
    ],
    troubleshooting: [
      {
        symptom: 'The driver chip/module gets hot and the motor is weak, though nothing is stalled',
        likelyCause: 'The bridge drop was never budgeted: the pack is too small for the drop plus the motor (for example a 5–6 V pack leaving the motor 3–4 V), or the channel is running near stall under a heavy mechanical load.',
        fix: 'Recompute with the drop first: Vmotor = Vpack − 1.8 V, then I = Vmotor/R. Raise the pack voltage within the motor\'s and driver\'s ratings, or reduce the mechanical load; confirm the heatsink is fitted.',
      },
      {
        symptom: 'The Uno resets whenever the motors start, reverse, or stall',
        likelyCause: 'Motor current is flowing through the Uno\'s supply — motors powered from the Uno, or the pack and logic sharing a thin supply path — so motor transients collapse the logic rail.',
        fix: 'Restore the architecture: pack feeds the L298N motor supply only, Uno on its own supply, module logic from the Uno 5 V with the jumper removed at low pack voltages, all grounds common at one star point.',
      },
      {
        symptom: 'A bare-chip L298 build dies — suddenly, or after days of random failures',
        likelyCause: 'Missing external flyback diodes: the bare chip contains none, and every switch-off has been spiking the output transistors with the windings\' flyback energy.',
        fix: 'Fit all 8 external fast diodes from the ST datasheet application circuit (two per output, clamping to VS and to ground) before powering a replacement chip. On a module, verify the diodes are actually fitted on your board.',
      },
      {
        symptom: 'At low PWM duty the motor buzzes or twitches but does not turn',
        likelyCause: 'Physics, not a fault: the average voltage at low duty cannot overcome static friction and produce starting torque, even though the same duty sustains motion once turning.',
        fix: 'Find your chassis\' minimum useful duty experimentally and clamp the sketch\'s range above it (a common technique is a brief full-duty kick to start, then settle to the target duty). Never fix it by removing the bridge drop from your calculations.',
      },
      {
        symptom: 'Logic behaves erratically when the motors run — sensor readings jump, the servo jitters',
        likelyCause: 'Brush noise and motor transients reaching the logic supply or signal lines: no snubbing at the motors, grounds daisy-chained through the motor path, or logic and motor supplies sharing a weak rail.',
        fix: 'Solder a small ceramic capacitor (100 nF typical) directly across each motor\'s terminals, route grounds as a star with the motor return going to the pack/module side, and keep the supplies separate-but-common-grounded as designed.',
      },
    ],
    practiceQuestions: [
      {
        question: 'A 12 V pack feeds an L298N channel (drop modelled at 1.8 V) driving the same TYPICAL TT motor models (30 Ω run, 6 Ω stall). What are the running and stall currents, and does the stall pass the 2 A rating?',
        answer: 'Vmotor = 12 − 1.8 = 10.2 V. Run: 10.2/30 = 340 mA. Stall: 10.2/6 = 1.70 A — under the 2 A per-channel rating, but close, and the stall heat would be 1.8 × 1.70 = 3.06 W per channel: legal, brief, and hot. (Also check the motor itself is rated for ≈ 10 V — the driver passing does not make the motor pass.)',
      },
      {
        question: 'Why must the flyback diode sit directly across the inductive load, and what current must it be able to carry?',
        answer: 'At switch-off the winding\'s current keeps flowing and needs the shortest possible loop — load → diode → load — so the stored energy fades in the winding instead of spiking the switch. Placed anywhere else, it protects that other place. It must carry the full load current at the moment of switch-off: the running current in normal operation, up to the stall current in the worst case (187 mA / 933 mA in this lesson\'s 7.4 V design).',
      },
    ],
    circuitTests: [
      {
        circuit: 'L4(a) L298N channel running: 7.4 V pack → 1.8 V bridge-drop model → TT motor 30 Ω (TYPICAL run model)',
        method: 'MNA simulation (app solver)',
        expected: 'Motor voltage = 7.4 − 1.8 = 5.6 V; I = 5.6/30 = 186.7 mA ≈ 187 mA (hand-computed first)',
        simulated: 'Motor node 5.600 V; run current 186.667 mA',
        verdict: 'PASS',
      },
      {
        circuit: 'L4(b) L298N channel stalled: 7.4 V pack → 1.8 V bridge-drop model → TT motor 6 Ω (TYPICAL stall model)',
        method: 'MNA simulation (app solver)',
        expected: 'I = 5.6/6 = 933.3 mA < 2 A per-channel rating; driver heat = 1.8 × 0.9333 = 1.68 W per channel → heatsink taught',
        simulated: 'Stall current 933.333 mA; driver heat 1.680 W per channel',
        verdict: 'PASS',
      },
      {
        circuit: 'L4(c) PWM speed case: 60% duty on ENA (sketch step 153/255)',
        method: 'computed trace',
        expected: 'Motor average = 0.60 × (7.4 − 1.8) = 0.60 × 5.6 = 3.36 V',
        simulated: 'Computed motor average 3.36 V',
        verdict: 'PASS',
      },
      {
        circuit: 'L4(c) Flyback scrutiny: bridge diode duty at switch-off; bare L298 chip vs common module',
        method: 'datasheet scrutiny',
        expected: 'A bridge diode carries the motor current at switch-off — 186.7 mA running, up to 933.3 mA stalled; bare L298 requires 8 external fast diodes (ST datasheet application circuits); common module has them fitted (module-typical)',
        simulated: 'Scrutiny confirmed against the ST L298 datasheet and the module construction described in free Lesson 17 — diodes never omissible on a bare chip; PASS as taught',
        verdict: 'PASS',
      },
    ],
  },
};
