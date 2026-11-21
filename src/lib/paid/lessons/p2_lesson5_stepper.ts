// src/lib/paid/lessons/p2_lesson5_stepper.ts
//
// Paid Module P2, Lesson 5 — Stepper Motor Control (28BYJ-48 + ULN2003).
// SERVER-ONLY paid data (see ../paidLessons.ts header). Authored per
// paid-p2/BUILD-BRIEF.md: every circuit below carries a circuit-test
// record from sim-worker3.ts (app MNA solver + computed traces), all
// PASS, all labelled simulated/computed — nothing was bench-verified.
// Step figures are derived in the open from the manufacturer datasheet
// (stride angle 5.625°, reduction 1/64 nominal). Extends free Lessons
// 6 (digital output) and 10 (Serial Monitor).
import type { PaidLesson } from '../paidLessons';

export const P2_LESSON_5: PaidLesson = {
  id: 'p2-stepper-motor-control',
  productId: 'arduino-circuit-projects',
  moduleId: 'p2-advanced-projects',
  title: 'Stepper Motor Control: precise positioning with the 28BYJ-48 and ULN2003',
  description:
    'Position a shaft by counting steps, not by hoping: derive 4096 half-steps per revolution from the datasheet stride angle and 1/64 reduction, write the 8-step half-step sequence by hand (no library — the sequence is the lesson), and drive the coils through a ULN2003 at a computed 82 mA per phase.',
  isFixture: false,
  extendsFreeLessons: ['ard-digital-output-blink', 'ard-serial-monitor'],
  estimatedMinutes: 90,
  body: {
    objectives: [
      'Derive the 28BYJ-48 output step size from the datasheet — stride angle 5.625° and 1/64 reduction — arriving at 0.08789° per half-step, 4096 half-steps and 2048 full-steps per output revolution, and convert any angle (90° = 1024 half-steps) without asserting a single figure.',
      'Write the 8-step half-step coil sequence by hand, explain why it alternates one phase and two phases, and state why this project deliberately uses no Stepper library.',
      'Compute the ULN2003 channel current from the 50 Ω coil and the typical Vce(sat), verify it against the per-output maximum and the Uno rail budget, and explain the COM pin and the clamp diodes.',
      'Build sketch P2S5_StepperPosition to move the shaft by exact angles, track position in half-steps, and choose knowingly between holding torque and the de-energise-after-move option.',
    ],
    sections: [
      {
        heading: 'What you build: a shaft that goes exactly where it is told',
        paragraphs: [
          'Every motor you have met so far in this course spins when powered and stops when not — you control its speed, never its position. A stepper motor is different: it moves in fixed, countable steps, so the sketch can say "turn 90 degrees" and mean it, with no encoder and no feedback. In this project you build a positioner: a 28BYJ-48 geared stepper driven by a ULN2003 board, moving to exact angles on command and reporting its position over Serial (free Lesson 10). Camera sliders, dial gauges, vent flaps and clock mechanisms are all this same idea at different scales.',
          'The parts, with honest specs. The motor: a 28BYJ-48, a small 5 V unipolar stepper whose manufacturer datasheet gives a stride angle of 5.625° and a reduction ratio of 1/64 (nominal — gear trains have tolerances, and the lesson treats these as the datasheet nominal figures they are). Its coil resistance is 50 Ω per phase (datasheet). The driver: a ULN2003 board — seven Darlington transistor channels in one chip (we use four), each rated to 500 mA per output (TI ULN2003A datasheet), with internal clamp diodes for inductive coils. Plus your Uno, a USB lead, and jumper wires. Nothing here touches a pin with more than a signal: the coils are rail loads, as the maths in the next section shows.',
          'One deliberate choice before we start: this project uses NO Stepper library. Libraries hide the coil sequence behind a function call, and the coil sequence — which phases are on, in what order — is precisely what a stepper is. You will write the 8-step sequence out in full, in the sketch, where you can see it. That is the lesson.',
        ],
      },
      {
        heading: 'The step maths, derived from the datasheet — and the driver current',
        paragraphs: [
          'Start from the two datasheet figures and derive everything else; assert nothing. The manufacturer\'s datasheet states the stride angle as 5.625°/64: the motor\'s own half-step is 5.625°, and the 1/64 reduction gearbox divides every motor movement by 64 at the output shaft. So one output-shaft half-step = 5.625/64 = 0.08789°. This project drives the motor with the 8-step half-step sequence, so the steps-per-revolution count is 360/0.08789 = 4096 half-steps per output revolution — exactly, because 360 × 64/5.625 = 4096.',
          'Cross-check with the other drive mode, because a derivation you cannot check is just an assertion wearing a tie: in full-step drive (a 4-step sequence, two phases on) the motor\'s steps are 11.25° each, so the count is 360/(11.25/64) = 2048 full-steps per output revolution — exactly half the half-step count, as it must be. Positioning then becomes pure counting: 90° of output = 90/0.08789 = 1024 half-steps exactly (equivalently 90 × 4096/360); 270° = 3072 half-steps. No figure in this section was asserted — each is one division away from the two datasheet numbers, and the datasheet\'s nominal figures are the source of record even where secondary sources quote the gear train differently.',
          'Timing follows the same way. The sketch holds each half-step for 2 ms, so one output revolution takes 4096 × 2 ms = 8192 ms = 8.192 s — about 7.3 rpm. A 90° move takes 1024 × 2 ms = 2.048 s. Say it honestly: this motor is a positioner, not a spinner. If your project needs speed, this is the wrong motor; if it needs a shaft that stops on the exact degree you commanded, it is the right one.',
          'Now the driver current (circuit test P2-5(c), MNA-simulated). One coil: 50 Ω (datasheet). It is switched by a ULN2003 Darlington, whose saturation voltage at this current class is Vce(sat) ≈ 0.9 V (TI ULN2003A typical figure, labelled typical). The phase current is therefore I = (5 − 0.9)/50 = 4.1/50 = 82 mA. Check it three ways. Against the chip: 82 mA is far below the 500 mA per-output maximum (TI datasheet) — PASS with 6× margin. Against the Uno pins: 82 mA is four times the 20 mA per-pin guidance of free Lesson 6, which is why coils are NEVER wired to pins — the ULN2003 exists precisely to carry this current so the pins only send signals. Against the rail: the half-step sequence alternates one phase on, then two, so the worst case is two phases at once: 2 × 82 = 164 mA; the chip\'s own worst-case dissipation is then about 2 × 0.9 V × 82 mA ≈ 148 mW (computed). The rail budget (circuit test P2-5(d)): Uno ≈ 50 mA allowance plus 164 mA = 214 mA, comfortably inside the 500 mA USB budget.',
          'Two wiring facts the datasheet insists on. The ULN2003\'s COM pin goes to +5 V: COM connects the internal clamp diodes across the coils, so when a phase switches off, its inductive kick has a safe path instead of a voltage spike — the same flyback principle as Module P1 Lesson 4, built into the chip. And holding torque has a price: a stepper holds its position only while its coils stay energised, which means an energised phase keeps drawing its 82 mA at standstill, forever. The sketch therefore offers a de-energise-after-move option — all coils off, zero standstill current, but no holding torque either, so the shaft can be turned by hand or by load. Neither choice is wrong; the lesson is knowing which one your project needs.',
        ],
      },
      {
        heading: 'Building it, step by step: how the sequence walks the shaft round',
        paragraphs: [
          'Wire it in this order, power off. The motor\'s plug pushes onto the ULN2003 board\'s socket (it only fits one way). ULN2003 board power: + to the Uno\'s 5 V, − to GND. The four control inputs: IN1 → D8, IN2 → D9, IN3 → D10, IN4 → D11. The board\'s COM connection is part of its power side on the common driver board — the +5 V feed you just made is what the clamp diodes need (on a bare ULN2003 chip, pin COM goes to +5 V explicitly). Four LEDs on the driver board mirror IN1–IN4, which makes the sequence visible as it runs — a genuinely useful debugging gift.',
          'How it works. The motor has four coils (phases) arranged around its rotor, which is a permanent magnet with many teeth; the gearbox multiplies the effect. Energise one coil and the rotor aligns to it. Energise the next coil as well and the rotor settles halfway between the two — that in-between position is the half-step. The 8-step sequence in the sketch walks this pattern round: phase A; A+B; B; B+C; C; C+D; D; D+A; then A again. Each row change moves the output shaft by exactly one half-step, 0.08789°. Run the rows forward and the shaft turns one way; run them backwards and it reverses. Because the sequence alternates one phase and two phases, the current alternates too — 82 mA, then 164 mA — which is why the budget in the previous section used the two-phase worst case.',
          'Position is bookkeeping, not measurement: the sketch counts half-steps from power-up (positionSteps), converts with degrees = steps × 360/4096, and prints it on Serial. That honesty matters — if the shaft is physically blocked or a step is missed under load, the count will not know. Steppers are open-loop: they go where they are told as long as the load lets them, which is why this little motor, honestly geared and lightly loaded, is a fine teacher and a poor crane.',
        ],
      },
      {
        heading: 'The sketch: P2S5_StepperPosition — the sequence written out in full',
        paragraphs: [
          'Read the sketch top to bottom: the pin map, the 2 ms step delay, the 4096 figure you derived, then the halfStep table itself — eight rows, each row the four coil states for one half-step. moveHalfSteps() walks the table forwards or backwards, moveDegrees() converts degrees to steps with steps = degrees × 4096/360 (so 90° becomes exactly 1024), and allOff() is the de-energise option from the theory section. The loop() performs a small choreography — 90°, another 90°, back 180°, release, 270°, home, release — printing the counted position after every move so you can watch the bookkeeping agree with the shaft. No libraries beyond the Arduino core are used, on purpose.',
        ],
        code: `// P2S5_StepperPosition - Paid Module P2, Lesson 5: Stepper Motor Control.
//
// NO Stepper library is used on purpose: the 8-step half-step sequence
// below IS the lesson. Writing it out shows exactly which coils are on
// at each step.
//
// Wiring (28BYJ-48 + ULN2003 driver board):
//   ULN2003 IN1 -> D8, IN2 -> D9, IN3 -> D10, IN4 -> D11.
//   ULN2003 COM -> +5 V (so the internal clamp diodes catch coil kicks).
//   Motor plug -> ULN2003 board socket. Coils are NEVER driven from
//   Uno pins: one phase needs about 82 mA, far above the 20 mA rule.
//
// Step maths (manufacturer datasheet, derived in the lesson):
//   Stride angle 5.625 degrees, reduction 1/64 nominal.
//   Output half-step = 5.625 / 64 = 0.08789 degrees.
//   Half-steps per output revolution = 360 / 0.08789 = 4096.
//   So 90 degrees = 1024 half-steps, 270 degrees = 3072 half-steps.
//   At 2 ms per half-step one revolution takes 8.192 s (about 7.3 rpm):
//   this motor is a positioner, not a spinner.
// Expected behaviour is COMPUTED from these datasheet values; this
// build was compile-verified and simulation-checked, NOT bench-tested.

const int inPins[4] = {8, 9, 10, 11};  // IN1, IN2, IN3, IN4
const int stepDelayMs = 2;            // 2 ms per half-step
const long stepsPerRev = 4096;        // half-steps per output revolution

// The 8-step half-step sequence: one phase on, then two, alternating.
// Each row is IN1, IN2, IN3, IN4.
const byte halfStep[8][4] = {
  {1, 0, 0, 0},
  {1, 1, 0, 0},
  {0, 1, 0, 0},
  {0, 1, 1, 0},
  {0, 0, 1, 0},
  {0, 0, 1, 1},
  {0, 0, 0, 1},
  {1, 0, 0, 1},
};

int stepIndex = 0;        // current row of halfStep, 0..7
long positionSteps = 0;   // position in half-steps from power-up

void writeStep() {
  for (int i = 0; i < 4; i++) {
    digitalWrite(inPins[i], halfStep[stepIndex][i] ? HIGH : LOW);
  }
}

void allOff() {
  // De-energise all coils: no holding torque, but no standstill
  // current either (an energised phase draws about 82 mA forever).
  for (int i = 0; i < 4; i++) digitalWrite(inPins[i], LOW);
}

void moveHalfSteps(long steps) {
  // Positive steps turn one way, negative steps turn back.
  int dir = (steps >= 0) ? 1 : -1;
  long count = (steps >= 0) ? steps : -steps;
  for (long s = 0; s < count; s++) {
    stepIndex = (stepIndex + dir + 8) % 8;
    writeStep();
    positionSteps += dir;
    delay(stepDelayMs);
  }
}

void moveDegrees(float degrees) {
  // 4096 half-steps = 360 degrees, so steps = degrees x 4096 / 360.
  long steps = lround(degrees * stepsPerRev / 360.0);
  moveHalfSteps(steps);
}

void reportPosition() {
  float degrees = positionSteps * 360.0 / stepsPerRev;
  Serial.print("position = ");
  Serial.print(positionSteps);
  Serial.print(" half-steps (");
  Serial.print(degrees, 2);
  Serial.println(" degrees)");
}

void setup() {
  Serial.begin(9600);
  for (int i = 0; i < 4; i++) pinMode(inPins[i], OUTPUT);
  allOff();
  Serial.println("P2S5 StepperPosition: 4096 half-steps per revolution");
}

void loop() {
  moveDegrees(90);        // 1024 half-steps, takes 2.048 s
  reportPosition();
  delay(1000);

  moveDegrees(90);        // to 180 degrees total
  reportPosition();
  delay(1000);

  moveDegrees(-180);      // back to 0 degrees
  reportPosition();
  allOff();               // release the shaft, stop the coil current
  delay(2000);

  moveDegrees(270);       // 3072 half-steps, takes 6.144 s
  reportPosition();
  delay(1000);

  moveDegrees(-270);      // home again
  reportPosition();
  allOff();
  delay(2000);
}`,
      },
      {
        heading: 'Expected behaviour — and how this project was validated',
        paragraphs: [
          'What you should see: the driver-board LEDs chase in the half-step pattern, the shaft creeps at about 7.3 rpm — one full turn in about 8.2 s — pausing at each commanded angle, and the Serial Monitor reports position = 1024 half-steps (90.00 degrees) after the first move, 2048 (180.00) after the second, 0 after the return, 3072 (270.00) after the long move, and 0 at home. Each 90° leg takes about 2.05 s. When allOff() runs, the shaft goes loose — try turning it gently by hand and feel the holding torque disappear; while a position is held, the same gentle twist meets real resistance, paid for by the standing coil current.',
          'How the circuits in this lesson were validated: every circuit this lesson asks you to build was tested in a virtual environment before publication, under this course\'s circuit-test rule. The ULN2003 channel was simulated with the app\'s own MNA circuit solver (the Darlington modelled by its typical Vce(sat) ≈ 0.9 V); the step figures, positioning counts and timings are computed traces of the datasheet arithmetic shown in the text; the full records — method, expected value, simulated value, verdict — are in this lesson\'s circuitTests data, and every case passed.',
          'All of these results are simulated/computed — not bench-verified. No motor was turned, no current was measured on a real bench in the making of this lesson. The sketch was compile-verified with arduino-cli for the Uno. Treat the numbers as design values from stated models (the 1/64 reduction is the datasheet nominal figure and real gear trains vary slightly, so a real motor\'s exact steps-per-revolution can differ a little from 4096 — for dials and flaps you will never notice; for a clock, calibrate against time).',
        ],
      },
      {
        heading: 'Make it yours',
        paragraphs: [
          'Three variations, in rising order of ambition. First, keyboard positioning: use free Lesson 10\'s Serial input pattern to accept a target angle typed in the Monitor (for example "90" then Enter) and move there — you already have every piece: parsing from Lesson 10, counting from this lesson. Second, speed experiments: shorten the step delay from 2 ms toward 1 ms and find, by counting missed steps against a marked reference position, where your particular motor starts to lose steps — the honest way to learn that steppers have a pull-in rate, and that the 2 ms figure is a safe class choice, not a law. Third, a full-step comparison: write the 4-step, two-phases-on sequence (2048 steps per revolution) beside the half-step table and compare smoothness and torque by feel and by the rail current — the theory section\'s numbers predict what you will find: coarser steps, two phases always on, 164 mA standing whenever it holds.',
          'Whichever variation you build, keep the two rules this lesson is built on: derive the counts from the datasheet before you code them, and never let a coil near an Arduino pin — signals from pins, power from rails, through a driver that was designed for the kick.',
        ],
      },
    ],
    diagrams: [
      {
        id: 'p2-l5-stepper-driver',
        title: '28BYJ-48 + ULN2003 positioning drive',
        caption: 'Our own diagram specification: four signal pins walk the half-step sequence; the ULN2003 carries the coil current and its COM-fed clamp diodes catch the kicks. Simulated/computed values, not bench-verified.',
        elements: [
          'Arduino Uno pins D8, D9, D10, D11 (5 V logic outputs, signals only)',
          'ULN2003 driver board, IN1–IN4 inputs, COM to +5 V (clamp diodes)',
          '28BYJ-48 stepper motor, coil 50 Ω per phase (datasheet), stride 5.625°/64',
          '5 V rail and GND (motor power comes from the rail, never from pins)',
        ],
        connections: [
          'D8 -> ULN2003 IN1',
          'D9 -> ULN2003 IN2',
          'D10 -> ULN2003 IN3',
          'D11 -> ULN2003 IN4',
          '5 V rail -> ULN2003 board + (and COM)',
          'GND -> ULN2003 board −',
          'Motor plug -> ULN2003 board socket (coils driven by the chip outputs)',
        ],
        labels: ['I_phase = 82 mA', 'Two phases worst case = 164 mA', 'Output half-step = 0.08789°', '4096 half-steps/rev', '90° = 1024 half-steps'],
        formula: 'Output half-step = 5.625° / 64 = 0.08789°;  steps/rev = 360 / 0.08789 = 4096;  I_phase = (5 − 0.9) / 50 Ω = 82 mA',
      },
    ],
    workedExamples: [
      {
        title: 'From datasheet stride to a 90-degree move',
        given: [
          '28BYJ-48 datasheet: stride angle 5.625°, reduction ratio 1/64 (nominal)',
          'Drive: 8-step half-step sequence; step delay 2 ms per half-step',
        ],
        steps: [
          'Output movement per half-step: 5.625/64 = 0.08789°.',
          'Half-steps per output revolution: 360/0.08789 = 4096 exactly (equivalently 360 × 64/5.625 = 4096).',
          'Full-step cross-check: motor full steps are 11.25° before the gearbox, so 360/(11.25/64) = 2048 full-steps per output revolution — exactly half the half-step count, as it must be.',
          'A 90° move: 90/0.08789 = 1024 half-steps exactly (equivalently 90 × 4096/360 = 1024).',
          'Time for that move at 2 ms per half-step: 1024 × 2 ms = 2048 ms = 2.048 s; a full revolution takes 4096 × 2 ms = 8.192 s ≈ 7.3 rpm.',
        ],
        answer: '0.08789° per half-step; 4096 half-steps (2048 full-steps) per revolution; 90° = 1024 half-steps taking 2.048 s. (Computed from datasheet figures, circuit test P2-5(a)/(b) — not bench-verified.)',
      },
      {
        title: 'Price one ULN2003 channel and the whole rail',
        given: [
          'Coil resistance 50 Ω per phase (28BYJ-48 datasheet); rail 5 V',
          'ULN2003A Vce(sat) ≈ 0.9 V typical at this current class (TI datasheet, labelled typical); per-output maximum 500 mA',
          'Uno allowance ≈ 50 mA; USB budget 500 mA; pin guidance 20 mA',
        ],
        steps: [
          'Phase current: I = (5 − 0.9)/50 = 4.1/50 = 82 mA (MNA-simulated, circuit test P2-5(c)).',
          'Chip check: 82 mA ≪ 500 mA per-output maximum — PASS with about 6× margin.',
          'Pin check: 82 mA ≫ 20 mA guidance — the coil must never be pin-driven; the pin only drives the ULN2003 input, a signal.',
          'Worst case (two phases on in the half-step sequence): 2 × 82 = 164 mA; Darlington dissipation ≈ 2 × 0.9 V × 0.082 A = 0.148 W ≈ 148 mW.',
          'Rail budget: 50 + 164 = 214 mA < 500 mA USB budget — PASS (circuit test P2-5(d)).',
        ],
        answer: '82 mA per phase, 164 mA worst case, ≈ 148 mW worst-case chip dissipation, 214 mA total rail draw — all inside their limits. (MNA-simulated + computed — not bench-verified.)',
      },
    ],
    troubleshooting: [
      {
        symptom: 'The motor vibrates or buzzes but the shaft does not turn',
        likelyCause: 'The coil sequence order does not match the wiring order — the phases are being energised in a scrambled order, so the rotor is pulled back and forth instead of round. A swapped IN pair is the usual cause.',
        fix: 'Check IN1–IN4 land on D8–D11 in order, then slow the sketch down (step delay 10 ms) and watch the driver-board LEDs: they must chase smoothly A, A+B, B, B+C… Any jump or repeat in the pattern is the wiring or table row to fix.',
      },
      {
        symptom: 'The shaft turns but ends up short of the commanded angle, or loses position under load',
        likelyCause: 'Missed steps: the step rate is too fast for the load, or the load exceeds what this small geared motor can pull. The position count is open-loop bookkeeping — it cannot know a step was missed.',
        fix: 'Return to the 2 ms step delay (or slower), lighten the load, and re-home the shaft to a known reference before trusting the count again. If the project needs guaranteed position under load, it needs feedback (an encoder or end-stop), which is beyond this motor class.',
      },
      {
        symptom: 'The motor and driver get warm while just sitting at a position',
        likelyCause: 'Holding torque at work: an energised phase draws 82 mA continuously at standstill (two phases, 164 mA, in half the sequence positions) — the warmth is the ≈148 mW worst-case dissipation computed in the lesson, not a fault.',
        fix: 'If the load does not need holding, call the sketch\'s allOff() after each move: zero standstill current, no warmth — and no holding torque, so only choose it when nothing will push the shaft while it waits.',
      },
      {
        symptom: 'The Uno resets or USB drops when the motor starts moving',
        likelyCause: 'The rail is sagging under the two-phase 164 mA draw plus the Uno — a supply/budget problem, not a sequence problem (Module P1 Lessons 1–2 territory).',
        fix: 'Power the driver board from a separate 5 V supply sized for the motor, with its ground common with the Uno\'s ground, and keep only the four IN signals from the Uno side.',
      },
    ],
    practiceQuestions: [
      {
        question: 'Using the datasheet figures (stride 5.625°, reduction 1/64), how many half-steps move the output shaft by 45°, and how long does that move take at 2 ms per half-step?',
        answer: 'Output half-step = 5.625/64 = 0.08789°, so 45° needs 45/0.08789 = 512 half-steps (equivalently 45 × 4096/360 = 512). Time = 512 × 2 ms = 1024 ms ≈ 1.02 s.',
      },
      {
        question: 'Why must the ULN2003 COM pin go to +5 V, and what would the coils\' switch-off kicks do without that path?',
        answer: 'COM feeds the ULN2003\'s internal clamp diodes, which connect across the coils. When a phase switches off, the coil\'s inductance tries to keep its current flowing; the clamp diode gives that current a safe circular path, absorbing the kick. Without it, the kick appears as a voltage spike at the chip output — the flyback problem of Module P1 Lesson 4, which can damage the driver.',
      },
    ],
    circuitTests: [
      {
        circuit: 'P2-5(a) Datasheet step arithmetic: stride 5.625°, reduction 1/64 (28BYJ-48 manufacturer datasheet)',
        method: 'datasheet scrutiny + arithmetic',
        expected: 'Output half-step = 5.625/64 = 0.08789°; 4096 half-steps/rev; 2048 full-steps/rev; 90° = 1024 half-steps; 270° = 3072',
        simulated: 'Computed: 0.08789° per half-step; 4096 half-steps/rev; 2048 full-steps/rev; 90° = 1024; 270° = 3072 — exact',
        verdict: 'PASS',
      },
      {
        circuit: 'P2-5(b) Timing at 2 ms per half-step',
        method: 'computed trace',
        expected: 'One revolution = 4096 × 2 ms = 8.192 s (≈ 7.3 rpm); 90° move = 2.048 s; 270° move = 6.144 s',
        simulated: 'Computed: 8.192 s per revolution (7.3 rpm); 90° in 2.048 s; 270° in 6.144 s',
        verdict: 'PASS',
      },
      {
        circuit: 'P2-5(c) ULN2003 channel: 5 V rail → 50 Ω coil (datasheet) → Vce(sat) 0.9 V typical model → GND',
        method: 'MNA simulation (app solver)',
        expected: 'I = (5 − 0.9)/50 = 82 mA per phase; two phases 164 mA; dissipation ≈ 148 mW; 82 mA ≪ 500 mA per-output maximum',
        simulated: 'I = 82.000 mA per phase; two phases 164.0 mA; worst-case dissipation 147.6 mW',
        verdict: 'PASS',
      },
      {
        circuit: 'P2-5(d) Rail budget + COM/holding scrutiny: Uno 50 mA allowance + stepper worst case 164 mA; COM to +5 V; coils never on pins',
        method: 'computed trace + datasheet scrutiny',
        expected: 'Total 214 mA < 500 mA USB budget; COM feeds the clamp diodes; de-energise option trades holding torque for zero standstill current',
        simulated: 'Computed total 214 mA — inside budget; scrutiny confirmed against TI ULN2003A datasheet (COM/clamp diodes, 500 mA per-output maximum)',
        verdict: 'PASS',
      },
    ],
  },
};
