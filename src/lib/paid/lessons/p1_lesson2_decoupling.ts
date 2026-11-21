// src/lib/paid/lessons/p1_lesson2_decoupling.ts
//
// Paid Module P1, Lesson 2 — Decoupling, bulk capacitance & why boards reset.
// SERVER-SIDE DATA ONLY (see ../paidLessons.ts): this file must never be
// imported from client code. Sketch P1S2_ResetLog below is byte-identical
// to the compiled .ino in the authoring audit folder (trimmed-end equality).
// All circuit results in this lesson are simulated/computed — never
// bench-verified — and are labelled as such in the text.

import type { PaidLesson } from '../paidLessons';

export const P1_LESSON_2: PaidLesson = {
  id: 'p1-decoupling-resets',
  productId: 'arduino-circuit-projects',
  moduleId: 'p1-circuit-design',
  title: 'Decoupling, bulk capacitance & why boards reset',
  description:
    'The 100 nF + electrolytic pair at every IC and motor, why boards brown-out and reset when a servo starts, star grounding on a breadboard, and diagnosing resets with an EEPROM boot log. Includes droop calculations, an MNA ground-bounce simulation and the reset-log sketch.',
  isFixture: false,
  extendsFreeLessons: ['ard-uno-pinout-specs', 'ard-servo-buzzer-relay'],
  estimatedMinutes: 50,
  body: {
    objectives: [
      'Fit the decoupling pair — 100 nF ceramic plus an electrolytic bulk capacitor — at every IC and motor, in the right place, and state what each half of the pair actually does.',
      'Compute capacitor droop with dV = I × dt / C and judge honestly what a given capacitor can and cannot carry during a load step.',
      'Explain ground bounce with numbers, and rewire a breadboard project to star grounding so servo current never shares a return path with a sensor ground.',
      'Prove that a board is resetting — and count how often — using an EEPROM boot log, and explain why the MCUSR reset-cause register cannot be trusted on an Optiboot Uno.',
    ],
    sections: [
      {
        heading: 'The reset that looks exactly like a code bug',
        paragraphs: [
          'The scene is familiar to everyone who has built the free course servo project (Lesson 14, Actuators: Servo, Buzzer & Relay): the sketch runs, the sensor reads, the servo sits still — and the moment the servo starts to move, the board restarts. The serial banner prints again. Variables lose their state. It looks like a software crash, and beginners rewrite correct code for hours. It is almost never the code. Free Lesson 2 mapped the Uno power pins and rails; this lesson is about what happens on those rails in the first milliseconds of a load step, and in the ground wires everyone forgets to think about.',
          'A servo at the instant it starts is a near-stall load: free Lesson 14 budgets its stall at about 650 mA typical. If the supply cannot deliver the step instantly — a USB port at its budget, a regulator already hot from Lesson 1 arithmetic, thin breadboard rails — the 5 V rail dips. The ATmega328P protects itself: the Uno brown-out detector is set to a nominal 2.7 V (the ATmega328P datasheet BODLEVEL coding 101 gives typ 2.7 V, range 2.5–2.9 V, and the Uno board extended fuse 0xFD selects exactly that level). If Vcc falls below that threshold, the chip is held in reset rather than allowed to execute badly at an illegal voltage. A reset is the designed response to a collapsed rail — the board is reporting a power failure in the only language it has.',
          'Three defences, in the order this lesson teaches them: give every chip and motor its local charge reservoir (decoupling and bulk capacitance), give heavy currents their own road home (star grounding), and when a reset is suspected, prove it with evidence instead of folklore (the EEPROM reset log).',
        ],
      },
      {
        heading: 'Two capacitors, two different jobs: the 100 nF + electrolytic pair',
        paragraphs: [
          'At every IC power pin, and across every motor and servo supply connection, fit a pair: a 100 nF ceramic capacitor and an electrolytic bulk capacitor (100–470 µF class on a breadboard project). They are not two sizes of the same medicine; they do different jobs, which the droop arithmetic in the next section makes precise.',
          'The 100 nF ceramic is the fast guard. Digital chips draw current in sharp nanosecond-to-microsecond gulps as their transistors switch, and supply wires and breadboard rails have inductance that cannot deliver those gulps instantly. A ceramic capacitor placed immediately beside the chip power pins — millimetres, not centimetres, because the connecting track is part of the problem — is a tiny local reservoir with a very low impedance at high frequencies. It supplies the fast edges and gives high-frequency noise a short local loop back to ground instead of a tour of the whole board. On the Uno itself this job is already done for the ATmega328P; your job is every additional chip you add: drivers, displays, sensor modules without their own capacitors.',
          'The electrolytic is the slow reservoir. Its far larger capacitance bridges the millisecond-scale gaps: the moment between a servo demanding current and the supply responding. It belongs across the servo or motor supply connection and at the point where power enters the breadboard. Polarity matters — the striped leg is negative, to ground — and so does honesty about its limits, which are pure arithmetic.',
          'The pair is a habit, not a tuning exercise: 100 nF at every IC, bulk electrolytic at every motor and at the power entry, both as close to the load as the breadboard allows. Then check the numbers.',
        ],
      },
      {
        heading: 'The droop arithmetic: what a capacitor can and cannot carry',
        paragraphs: [
          'A capacitor supplying a current I on its own loses voltage at a rate set by its defining relation: dV/dt = I / C, or over a short interval, dV = I × dt / C. Put the servo glitch through it. A 470 µF bulk capacitor asked to supply a 600 mA servo step alone: dV/dt = 0.600 A / 470 µF = 0.600 / 0.000470 = 1276.6 V/s, which is 1.28 V per millisecond. In the first 100 µs it gives up 1276.6 × 0.0001 = 0.128 V — fine. Over a full millisecond it would surrender 1.28 V — the rail would be at 3.7 V and falling. Over 10 ms, an absurd 12.8 V: the capacitor is empty long before. Conclusion with the numbers attached: bulk capacitance bridges microsecond-to-millisecond gaps while the real supply catches up. It cannot carry a load step, and no realistic breadboard capacitor turns an undersized supply into a sized one.',
          'Run the same arithmetic on the 100 nF ceramic at 600 mA: dV/dt = 0.600 / 100 nF = 6,000,000 V/s = 6 V per microsecond. As a charge reservoir at load-step currents it is exhausted instantly — which surprises nobody once you see that its capacitance is 4700 times smaller than the electrolytic. Its job was never the load step; it is the fast edge, the nanosecond gulp, where the current is small and brief and its low high-frequency impedance is exactly what is needed. Two capacitors, two jobs, one equation judging both.',
          'So the cure hierarchy for servo resets is honest: first, size the supply (Lesson 1 budget: the stalled-servo total was 785 mA against a 500 mA USB budget — no capacitor fixes that); second, separate the servo supply from the logic rail where the budget demands it, grounds joined; third, fit the pair — bulk electrolytic across the servo supply to soften the step the supply sees, 100 nF at the chips to keep their local rails clean. Capacitors are the third line of defence, fitted always, trusted only within their arithmetic. Both droop figures above were computed for this lesson (computed trace, not bench-verified): 1.277 V/ms for the 470 µF case and 6.00 V/µs for the 100 nF case.',
        ],
      },
      {
        heading: 'Ground is a wire too: bounce, and the star cure',
        paragraphs: [
          'Every milliamp that flows out to a servo flows back through a ground connection — and breadboard ground rails and jumper wires have resistance. Model a poor shared segment — one stretch of breadboard rail or one thin jumper carrying both the servo return current and a sensor ground — as 0.1 Ω (a class value for such a segment, labelled as a model, not a measurement). When the servo draws 600 mA through it, Ohm law lifts the far end of that segment above true ground by V = I × R = 0.600 A × 0.1 Ω = 0.060 V = 60 mV. The sensor ground pin sits on that lifted node: every reading the sensor makes is referenced to a ground that is 60 mV away from the Uno ground, and the error appears and disappears with the servo current. At the Uno ADC, one count is 5000 mV / 1023 = 4.89 mV, so a 60 mV ground shift is worth 60 / 4.89 = about 12 counts of phantom signal — a sensor that jumps by a dozen counts whenever the servo moves is not noisy; its ground is bouncing.',
          'This shared-return circuit was simulated with the app MNA solver for this lesson: servo branch drawing 600.0 mA through the shared 0.1 Ω segment, and the simulated sensor ground node sat at 60.0 mV — the hand computation, confirmed (simulated/computed, not bench-verified). The same simulation with a star return — the servo given its own ground wire straight back to the supply ground point — put the sensor ground at 0.0 mV with the same 600.0 mA flowing.',
          'Star grounding on a breadboard is a wiring discipline, not a component: choose one ground point (the ground pin or power-entry ground where the supplies join) and give every load its own return wire to that point. The servo return does not daisy-chain through the sensor ground rail; the sensor ground does not share a segment with any motor return. Heavy, pulsing currents get their own road home, quiet circuits keep a ground that stays at 0 V, and grounds of separate supplies still join at that one star point — supplies may differ, grounds must not, and now you know they must also not share a road.',
        ],
      },
      {
        heading: 'Diagnosing resets: the EEPROM boot log (sketch P1S2_ResetLog)',
        paragraphs: [
          'When a reset is suspected, get evidence. The textbook tool is the ATmega328P MCUSR register, whose flags name the reset cause — power-on, external, brown-out, watchdog. On an Uno there is a catch that must be stated honestly: the Optiboot bootloader runs before your sketch, and it may clear MCUSR before the sketch ever reads it, so on this board MCUSR is not a reliable witness. A diagnostic that depends on it can report nothing while the board resets a hundred times.',
          'The robust method needs no cooperation from the bootloader: EEPROM survives resets. The sketch below keeps a boot counter in EEPROM. Every time the board starts — for any reason — setup() reads the counter, adds one, writes it back and reports it. Clear it, run the project, and read it again: if the count climbed, the board reset that many times, whatever the cause. The heartbeat line in loop() makes resets visible live, too — a banner that reappears, or an uptime that restarts, is a reset caught in the act. One wear note, for honesty: the counter writes three EEPROM bytes once per boot, and the ATmega328P EEPROM is rated at about 100,000 write cycles per cell (datasheet class figure) — decades of normal diagnostic use. The sketch is compile-verified for the Uno (arduino-cli, Arduino AVR core): 2488 bytes of flash, 190 bytes of globals.',
          'Diagnosis then proceeds by the numbers of this module: log the resets, watch the rail with the Lesson 1 Vcc monitor sketch while the load steps, check the budget, check the grounding. Power problems confess quickly once you measure instead of guessing.',
        ],
        code: `// P1S2_ResetLog - count every boot in EEPROM, so resets cannot hide.
//
// The problem: when a board resets because its supply sagged (a servo
// starting, a motor stalling), the sketch simply starts again and
// nothing on screen admits it happened. The classic diagnostic, the
// MCUSR reset-cause register, is unreliable on an Uno because the
// Optiboot bootloader may clear MCUSR before your sketch ever runs.
//
// The robust method used here: EEPROM survives resets. On every boot
// this sketch reads a counter from EEPROM, adds one, writes it back,
// and reports it on Serial. If the count climbs while your project
// runs, the board IS resetting - the count is the evidence, whatever
// the cause. Send the character 'c' in Serial Monitor to clear the
// counter back to zero.
//
// EEPROM wear note: the counter is written once per boot (three
// bytes), and the ATmega328P EEPROM is rated for about 100,000 write
// cycles per cell (datasheet class figure) - decades of normal use.

#include <EEPROM.h>

const int ADDR_MAGIC = 0;        // holds MAGIC when initialised
const int ADDR_COUNT_LOW = 1;    // boot counter, low byte
const int ADDR_COUNT_HIGH = 2;   // boot counter, high byte
const byte MAGIC = 0x52;         // 'R' for ResetLog
const unsigned long HEARTBEAT_MS = 5000;

unsigned int bootCount = 0;

unsigned int readCount() {
  if (EEPROM.read(ADDR_MAGIC) != MAGIC) {
    EEPROM.write(ADDR_MAGIC, MAGIC);
    EEPROM.write(ADDR_COUNT_LOW, 0);
    EEPROM.write(ADDR_COUNT_HIGH, 0);
    return 0;
  }
  unsigned int low = EEPROM.read(ADDR_COUNT_LOW);
  unsigned int high = EEPROM.read(ADDR_COUNT_HIGH);
  return (high << 8) | low;
}

void storeCount(unsigned int value) {
  EEPROM.write(ADDR_COUNT_LOW, value & 0xFF);
  EEPROM.write(ADDR_COUNT_HIGH, (value >> 8) & 0xFF);
}

void setup() {
  Serial.begin(9600);
  bootCount = readCount() + 1;
  storeCount(bootCount);
  Serial.println(F("P1S2 Reset Log"));
  Serial.print(F("Boot number "));
  Serial.print(bootCount);
  Serial.println(F(" since the counter was last cleared."));
  Serial.println(F("If this number rises while the project runs,"));
  Serial.println(F("the board is resetting. Send 'c' to clear it."));
}

void loop() {
  if (Serial.available() > 0) {
    char cmd = Serial.read();
    if (cmd == 'c' || cmd == 'C') {
      bootCount = 0;
      storeCount(bootCount);
      Serial.println(F("Boot counter cleared to 0."));
    }
  }
  // Heartbeat: if these lines restart from a small uptime, or a new
  // "Boot number" banner appears, you have caught a reset in the act.
  Serial.print(F("alive - uptime "));
  Serial.print(millis() / 1000);
  Serial.print(F(" s, boot count "));
  Serial.println(bootCount);
  delay(HEARTBEAT_MS);
}`,
      },
      {
        heading: 'How this lesson was validated',
        paragraphs: [
          'In line with this course honesty rules, nothing in this lesson was bench-tested, and no result here is a bench measurement. The capacitor droop figures are computed traces from dV = I × dt / C with the arithmetic shown in the text. The ground-bounce cases (shared return and star return) were simulated with the app own MNA circuit solver, with the hand-computed values written before the simulation ran; the simulation agreed (60.0 mV shared, 0.0 mV star, servo branch 600.0 mA). The brown-out level is datasheet scrutiny: ATmega328P BODLEVEL coding and the Uno board fuse configuration, both cited in the text. The sketch was compile-verified with arduino-cli for arduino:avr:uno. Simulated/computed — not bench-verified.',
        ],
      },
    ],
    diagrams: [
      {
        id: 'p1-l2-decoupling-pair',
        title: 'The decoupling pair at an added IC, and bulk capacitance at the servo',
        caption:
          'Our own diagram specification (drawing data for the future paid renderer; no rendered diagram exists yet). The 100 nF ceramic sits at the IC pins; the electrolytic sits at the servo supply and the power entry; droop formula printed beside them.',
        elements: [
          '5 V rail from the power entry point',
          'GND rail to the star ground point',
          'Added IC (driver or module) with VCC and GND pins',
          '100 nF ceramic capacitor, fitted within millimetres of the IC VCC/GND pins',
          '470 µF electrolytic bulk capacitor across the servo supply connector (striped leg to GND)',
          '100 µF electrolytic bulk capacitor at the power entry (typical breadboard value)',
          'Servo connector: red to 5 V, brown to its own star return',
        ],
        connections: [
          'IC VCC pin -> 100 nF ceramic -> IC GND pin (short local loop)',
          'Servo red wire node -> 470 µF electrolytic -> servo ground return node',
          'Power entry 5 V node -> 100 µF electrolytic -> star ground point',
          'IC GND -> star ground point by its own wire',
        ],
        labels: [
          '100 nF: fast edges and high-frequency noise, at the pins',
          '470 µF: bridges the servo start gap, 1.28 V/ms droop at 600 mA if alone',
          'Electrolytic polarity: stripe to GND',
          'Placement is part of the value: long leads undo the ceramic',
        ],
        formula: 'dV = I × dt / C ;  470 µF at 600 mA: dV/dt = 1.28 V/ms',
      },
      {
        id: 'p1-l2-star-ground',
        title: 'Star grounding on a breadboard: shared return vs star return',
        caption:
          'Our own diagram specification (drawing data for the future paid renderer; no rendered diagram exists yet). Left half: servo and sensor share a 0.1 Ω ground segment and the sensor ground bounces by 60 mV. Right half: each load returns by its own wire to one star point and the sensor ground stays at 0 mV.',
        elements: [
          'Shared-return case: breadboard ground rail segment modelled as 0.1 Ω',
          'Servo return current 600 mA through the shared segment',
          'Sensor ground pin bonded to the lifted node SGND',
          'Star case: single star ground point at the power entry',
          'Servo return wire, direct to the star point',
          'Sensor ground wire, direct to the star point',
          'Uno GND wire, direct to the star point',
        ],
        connections: [
          'Shared case: servo brown wire -> shared 0.1 Ω segment -> true GND; sensor GND pin -> SGND node on the same segment',
          'Star case: servo brown wire -> star point; sensor GND -> star point; Uno GND -> star point (three separate wires, one point)',
        ],
        labels: [
          'Shared: SGND = 60 mV at 600 mA (about 12 ADC counts of error)',
          'Star: sensor ground = 0 mV at the same 600 mA',
          'One star point joins all supplies grounds',
        ],
        formula: 'V_bounce = I_return × R_shared ;  0.600 A × 0.1 Ω = 60 mV',
      },
    ],
    workedExamples: [
      {
        title: 'Size the bulk capacitor for a servo start gap',
        given: [
          'Servo start step: 600 mA drawn before the supply fully responds',
          'Gap to bridge: 200 µs (a stated design scenario — the supply response interval the capacitor must cover)',
          'Allowed rail droop during the gap: 0.30 V',
          'Relation from this lesson: dV = I × dt / C, so C = I × dt / dV',
        ],
        steps: [
          'Step 1 — rearrange for capacitance: C = I × dt / dV.',
          'Step 2 — substitute: C = 0.600 A × 0.000200 s / 0.30 V = 0.000120 / 0.30 = 0.000400 F = 400 µF.',
          'Step 3 — choose the standard value at or above the requirement: 470 µF.',
          'Step 4 — verify the choice: droop with 470 µF over 200 µs = I × dt / C = 0.600 × 0.000200 / 0.000470 = 0.255 V, which is within the 0.30 V allowance.',
          'Step 5 — state the boundary honestly: this sizes the capacitor for a 200 µs gap only. If the supply cannot carry the servo after the gap, the rail still falls — Lesson 1 supply sizing comes first.',
        ],
        answer:
          'Fit 470 µF across the servo supply: the computed requirement is 400 µF, and 470 µF holds the droop to 0.255 V over the 200 µs gap, inside the 0.30 V allowance.',
      },
      {
        title: 'Diagnose a sensor that jumps when the servo moves',
        given: [
          'Symptom: an analog sensor reading jumps by about 12 ADC counts every time the servo moves, and settles when it stops',
          'Wiring: servo return and sensor ground share one breadboard ground segment, modelled as 0.1 Ω',
          'Servo current while moving: 600 mA in this design case',
          'Uno ADC: 1023 counts over 5000 mV, so one count is 5000 / 1023 = 4.89 mV',
        ],
        steps: [
          'Step 1 — compute the ground bounce on the shared segment: V = I × R = 0.600 A × 0.1 Ω = 0.060 V = 60 mV.',
          'Step 2 — convert the bounce to ADC counts: 60 mV / 4.89 mV per count = 12.3 counts, about 12 counts.',
          'Step 3 — compare with the symptom: the predicted jump (about 12 counts) matches the observed jump (about 12 counts), and both appear only while servo current flows. The sensor is innocent; its ground reference is moving.',
          'Step 4 — apply the cure: rewire to star grounding — servo return on its own wire to the star point, sensor ground on its own wire. The shared segment carries no servo current, so the bounce term I × R_shared becomes 600 mA × 0 Ω of shared path = 0 mV.',
          'Step 5 — verify by the same arithmetic and, on the project, by watching the reading sit still while the servo sweeps; the MNA simulation of both wirings for this lesson gave 60.0 mV shared and 0.0 mV star (simulated/computed, not bench-verified).',
        ],
        answer:
          'Ground bounce, proven by arithmetic: the shared 0.1 Ω return lifts the sensor ground by 60 mV at 600 mA, worth about 12 ADC counts — exactly the symptom. Star grounding removes the shared path and the jump with it.',
      },
    ],
    troubleshooting: [
      {
        symptom: 'The board resets at the exact moment the servo starts, every time',
        likelyCause:
          'The servo start step (near-stall current) collapses a rail that has no local reservoir and an already-marginal budget; Vcc falls toward the nominal 2.7 V brown-out threshold and the chip resets by design.',
        fix: 'Fit a bulk electrolytic (470 µF class) across the servo supply, confirm the Lesson 1 budget against the worst case, and give the servo its own adequately sized supply with a common ground if the budget demands it. Prove the reset first with the EEPROM boot log if there is any doubt.',
      },
      {
        symptom: 'Analog readings jump or drift whenever a motor or servo runs, but are stable when it stops',
        likelyCause:
          'Ground bounce: the actuator return current shares a ground segment with the sensor ground, lifting the sensor reference by I × R_shared (60 mV in this lesson worked case — about 12 ADC counts).',
        fix: 'Rewire to star grounding: actuator return and sensor ground each get their own wire to the single star point. Do not try to filter out in software an error that rewiring removes at the source.',
      },
      {
        symptom: 'MCUSR shows no useful reset cause, yet the project clearly restarts',
        likelyCause:
          'On an Optiboot Uno the bootloader may clear MCUSR before the sketch reads it, so the reset-cause flags are lost — the witness was wiped, not the event.',
        fix: 'Use the EEPROM boot log (sketch P1S2_ResetLog): clear the counter, run the project, and read how many boots were counted. The count is the evidence, independent of cause flags.',
      },
      {
        symptom: 'Adding a bigger and bigger bulk capacitor helps a little but the resets never fully stop',
        likelyCause:
          'The droop arithmetic is being asked to do a supply job: at 600 mA even 470 µF droops 1.28 V per millisecond, so a supply that cannot carry the load step at all will always win in the end.',
        fix: 'Stop upsizing the capacitor and size the supply: redo the Lesson 1 budget at the worst case, separate the servo rail if needed, and keep the capacitor in its proper bridging role.',
      },
    ],
    practiceQuestions: [
      {
        question:
          'A 1000 µF bulk capacitor must supply 500 mA alone for 1 ms during a load step. How far does its voltage droop, and what does the answer tell you?',
        answer:
          'dV = I × dt / C = 0.500 A × 0.001 s / 0.001 F = 0.50 V. Even a large 1000 µF capacitor surrenders half a volt in a single millisecond at half an amp — capacitors bridge short gaps; only the supply can carry a load.',
      },
      {
        question:
          'Why does this lesson count resets in EEPROM instead of reading the MCUSR reset-cause register, and what is the Uno brown-out level that makes a sagging rail turn into a reset?',
        answer:
          'Because the Optiboot bootloader may clear MCUSR before the sketch runs, so its cause flags are unreliable on an Uno; an EEPROM counter survives every reset regardless of cause and simply counts boots. The Uno brown-out detector is nominal 2.7 V (ATmega328P BODLEVEL 101: typ 2.7 V, range 2.5–2.9 V, selected by the board extended fuse 0xFD) — below it, the chip is held in reset by design.',
      },
    ],
    circuitTests: [
      {
        circuit:
          'L2(a) Bulk-cap droop — 470 µF and 100 nF each asked to supply a 600 mA servo step alone',
        method: 'computed trace',
        expected:
          '470 µF droops 1.28 V/ms (0.128 V in 100 µs) — bridges µs–ms gaps only; 100 nF droops 6 V/µs — a fast-edge device, not a reservoir; the cure for load steps is supply sizing/separation',
        simulated:
          'Computed: 470 µF droop 1.277 V/ms (0.128 V per 100 µs); 100 nF droop 6.00 V/µs (computed, not bench-verified)',
        verdict: 'PASS',
      },
      {
        circuit:
          'L2(b) Ground bounce — 600 mA servo return through a shared 0.1 Ω ground segment vs a star return',
        method: 'MNA simulation (app solver)',
        expected:
          'Shared segment lifts the sensor ground node by I × R = 0.600 A × 0.1 Ω = 60 mV; star return gives 0 mV at the sensor ground',
        simulated:
          'MNA: sensor ground node 60.0 mV shared, 0.0 mV star; servo branch 600.0 mA in both cases (simulated/computed, not bench-verified)',
        verdict: 'PASS',
      },
      {
        circuit:
          'L2(c) Brown-out scrutiny — Uno reset threshold and the reliability of reset-cause diagnosis',
        method: 'datasheet scrutiny',
        expected:
          'Uno brown-out detector nominal 2.7 V (ATmega328P BODLEVEL 101: typ 2.7 V, range 2.5–2.9 V); below it the MCU resets by design rather than misbehaving; MCUSR may be cleared by Optiboot, so diagnosis uses the EEPROM boot log',
        simulated:
          'Scrutiny of the ATmega328P datasheet BODLEVEL table (Table 28-5) and the Uno extended fuse 0xFD (low bits 101 = the 2.7 V level); no learner circuit simulated — PASS by scrutiny (not bench-verified)',
        verdict: 'PASS',
      },
    ],
  },
};
