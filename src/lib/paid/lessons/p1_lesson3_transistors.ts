// src/lib/paid/lessons/p1_lesson3_transistors.ts
//
// Paid Module P1, Lesson 3 — Transistors as Switches.
// SERVER-ONLY paid data (see ../paidLessons.ts header). Authored per
// paid-p1/BUILD-BRIEF.md: every circuit below carries a circuit-test
// record from sim-worker2.ts (app MNA solver + computed traces), all
// PASS, all labelled simulated/computed — nothing was bench-verified.
// Numbers extend free Lessons 6/9/14 and never contradict them (relay
// coil 70 Ω class, Ib 4.300 mA, coil 68.571 mA, forced β ≈ 16).
import type { PaidLesson } from '../paidLessons';

export const P1_LESSON_3: PaidLesson = {
  id: 'p1-transistors-as-switches',
  productId: 'arduino-circuit-projects',
  moduleId: 'p1-circuit-design',
  title: 'Transistors as Switches: driving loads an Arduino pin cannot',
  description:
    'The 20 mA pin rule as a design rule: design a BJT switch properly (base resistor, forced β, saturation, heat), watch the same method honestly fail a 300 mA load, and finish the job with a logic-level MOSFET — 299.6 mA switched for about 2 mW of transistor heat, PWM-dimmed by sketch P1S3_MosfetDimmer.',
  isFixture: false,
  extendsFreeLessons: ['ard-digital-output-blink', 'ard-servo-buzzer-relay'],
  estimatedMinutes: 60,
  body: {
    objectives: [
      'State the 20 mA per-pin rule as a design budget and audit any load against it before wiring: per pin first, total supply second.',
      'Design a complete BJT switch from the load backwards — choose a forced β, derive the base current, size the base resistor, and verify saturation and transistor heat with numbers.',
      'Show, with the arithmetic, why a single BJT fed from one pin is the wrong switch for a 300 mA load, and choose the device the numbers point to instead.',
      'Design a low-side logic-level MOSFET switch (gate resistor, gate pull-down, Rds(on) heat) and drive it with PWM from sketch P1S3_MosfetDimmer.',
    ],
    sections: [
      {
        heading: 'The 20 mA rule is a design rule, not a challenge',
        paragraphs: [
          'Free Lesson 6 taught the audit: an ATmega328P pin is guided to 20 mA, and currents add at the supply while each pin carries only its own branch. This lesson turns that audit into a design rule you apply BEFORE choosing parts: a pin is a signal source that may spend up to about 20 mA, and any load whose appetite exceeds that budget is not a pin load at all — it is a rail load that a pin must switch through something stronger.',
          'Look at the loads this course has already met. An LED branch: (5 − 2.0)/220 = 13.6 mA — a legitimate pin load. The relay coil of free Lesson 14: 68.571 mA — three times the budget. A small DC motor: hundreds of milliamps, and near an amp stalled (Lesson 4). A 300 mA lamp or LED strip: fifteen times the budget. None of these are "slightly over". The gap between what a pin may give (20 mA) and what real loads take (70–1000 mA) is exactly the gap a transistor switch exists to bridge.',
          'A transistor switch makes one bargain: the pin spends a small, controlled current (or, for a MOSFET, essentially none), and the transistor carries the large current from the power rail to the load. The rest of this lesson is learning to price that bargain honestly for both transistor families — and noticing the case where one family\'s price becomes impossible to pay.',
        ],
      },
      {
        heading: 'The BJT switch, designed properly: base resistor, forced β, saturation',
        paragraphs: [
          'A bipolar transistor (BJT) switch is current-controlled: collector current flows in proportion to base current, Ic = β × Ib, until the transistor is driven so hard that the collector voltage collapses to its saturation floor, Vce(sat) ≈ 0.2 V for a small transistor. A switch wants that saturated state — fully on, cool, decisive — never the half-open middle, where the transistor drops real voltage at real current and heats up.',
          'You do not get saturation by hoping β is large. Datasheets quote β (hFE) measured in the gentle middle of the range, and it varies widely between individual parts. Switch design therefore IMPOSES a much smaller ratio, the forced β: you choose β_forced (10 is the classic design value; free Lesson 14\'s relay stage works out at ≈ 16), then feed the base Ib = Ic / β_forced. If the transistor\'s natural β is far above your forced figure — true of essentially any small transistor — saturation is guaranteed by construction, not by luck.',
          'Work the relay stage of free Lesson 14 as the template (circuit test L3(a)/(b) re-verifies it on the app\'s solver). The load: a 70 Ω relay coil (Songle SRD-05VDC-SL-C class) on 5 V. Step 1, the collector current the transistor must carry: Ic = (5 − Vce(sat))/70 = (5 − 0.2)/70 = 4.8/70 = 68.571 mA, drawn from the rail. Step 2, the base current at the stage\'s forced β of ≈ 16: Ib = 68.571/16 ≈ 4.3 mA. Step 3, the base resistor that delivers exactly that from a 5 V pin, allowing Vbe ≈ 0.7 V for the base-emitter junction: Rb = (5 − 0.7)/Ib = 4.3 V / 4.300 mA = 1000 Ω = 1 kΩ. Step 4, verify: the pin spends 4.300 mA (well inside its 20 mA budget), the coil sees 4.8 V against its 3.75 V pull-in requirement (75% of 5 V, datasheet), and the transistor\'s own heat is Vce(sat) × Ic = 0.2 × 0.068571 = 0.0137 W ≈ 14 mW — barely warm. That four-step pattern — load current, forced β, base resistor, verification — is the whole BJT design method.',
          'Notice what saturation buys: because Vce(sat) is only ≈ 0.2 V, almost the whole rail reaches the load (4.8 of 5 V) and the transistor wastes almost nothing. An unsaturated transistor dropping, say, 2 V at 68.571 mA would burn 2 × 0.068571 = 0.137 W — ten times the heat — while starving the coil to 3 V, below its pull-in. Forced β is the difference between a switch and a space heater that sometimes switches.',
        ],
      },
      {
        heading: 'The honest iteration: a 300 mA load breaks the single-BJT design',
        paragraphs: [
          'Now apply the same method to a bigger load and let it fail in the open — this iteration is circuit test L3(c), and it is the most instructive calculation in the lesson. The load: a lamp / LED-strip class load drawing 300 mA from 5 V (modelled as a resistor of 5/0.300 = 16.667 Ω).',
          'Step 1: Ic = 300 mA from the rail — fine, a suitable transistor carries that. Step 2: at the classic forced β of 10, the base needs Ib = Ic/β_forced = 300/10 = 30 mA. Step 3: compare with the pin\'s budget — 30 mA > 20 mA. The design fails at the pin, before any resistor is chosen: there is no base resistor value that fixes it, because a larger resistor only reduces Ib and breaks saturation, and a smaller one asks the pin for even more.',
          'Could you cheat the forced β up to 16, as the relay stage did? Then Ib = 300/16 = 18.75 mA — arithmetically under 20 mA, but with no margin at all on the pin, and saturation resting on a ratio you chose for convenience rather than guarantee. Honest engineering reads that as a rejection too: the single BJT, fed from one pin, is the wrong device for a 300 mA load. (Darlington pairs and paralleled stages exist, but they add voltage drop and parts to rescue a device family that a better device makes unnecessary.)',
          'The lesson of the iteration is the method, not the failure: run the numbers in order, and when a stage fails, name exactly where — here, at the base-current budget — and change the device, not the arithmetic.',
        ],
      },
      {
        heading: 'The MOSFET switch: load current without base current',
        paragraphs: [
          'A MOSFET is voltage-controlled: its gate is insulated, so in the steady state it draws NO DC current at all. The pin\'s entire job is to hold the gate at 5 V (on) or 0 V (off); the drain-source channel then carries the load current from the rail, and the only price is the channel\'s on-resistance, Rds(on). The 300 mA design that bankrupted the BJT costs the pin essentially nothing.',
          'Two conditions make this real rather than a slogan. First, the part must be LOGIC-LEVEL: its Rds(on) must be specified at a gate drive of 4.5–5 V, not only at 10 V. A standard MOSFET specified at 10 V may be barely on at 5 V — its channel resistance can be many times higher, and it heats exactly like the unsaturated BJT you just rejected. The IRLZ44N is the classic logic-level example; in this lesson its Rds(on) of 0.022 Ω is used as an IRLZ44N-CLASS value (typical/class, as datasheets specify this part at logic drive with a maximum above the typical figure — design with the class value and keep the heat conclusion, which has enormous margin, rather than pretending to a precision the part does not promise). Second, the gate needs two cheap guards, scrutinised in circuit test L3(d): a 100 Ω series resistor, which shapes the short gate-charging transient at each switching edge and damps ringing (it carries no DC current), and a 10 kΩ pull-down from gate to ground, which holds the load OFF while the pin is floating during reset and upload — its cost while the gate is HIGH is just 5/10000 = 0.50 mA.',
          'Now the numbers (circuit test L3(d), MNA-simulated). Load 16.667 Ω in series with Rds(on) 0.022 Ω across 5 V: I = 5/(16.667 + 0.022) = 5/16.689 = 299.6 mA — the load gets effectively its full design current. The MOSFET drops I × Rds(on) = 0.2996 × 0.022 = 0.0066 V (6.6 mV), so the load sees 4.993 V of the 5 V rail. MOSFET heat: P = I² × Rds(on) = 0.2996² × 0.022 = 0.00197 W ≈ 2 mW. Set that beside the BJT it replaced: even if the pin could have paid the base current, a saturated BJT at 300 mA burns Vce(sat) × Ic = 0.2 × 0.300 = 60 mW — thirty times the heat — because a BJT pays a fixed ≈ 0.2 V toll while a MOSFET pays a resistance toll that, at these currents, is almost nothing. At amps the resistance toll grows with I² and heatsinks re-enter the conversation; at Arduino-scale currents, the MOSFET wins decisively.',
          'The wiring pattern is the low-side switch: rail → load → MOSFET drain, source → ground, gate ← pin through 100 Ω, gate → ground through 10 kΩ. Low-side switching breaks the ground leg of the load, which is exactly right for lamps, strips, heaters and (with a flyback diode — Lesson 4) coils and motors on a shared-ground Arduino system.',
        ],
      },
      {
        heading: 'Dimming through the switch: sketch P1S3_MosfetDimmer',
        paragraphs: [
          'A switch that is only ever fully on or off gives you Lesson 6 again. Add Lesson 9\'s PWM and the MOSFET becomes a dimmer and a speed control: the gate follows analogWrite\'s duty cycle, the load\'s average current is the duty fraction of its full-on current, and — the point of this lesson — the pin still spends nothing but gate-holding effort, at any duty. Sketch P1S3_MosfetDimmer fades the 300 mA design load up and down through the MOSFET on D9 and prints, for every step, the duty and the computed load current: at duty 128 the average is (128/255) × 299.6 = 150.4 mA; at 255 it is the full 299.6 mA the switch was designed for.',
          'Two cautions belong with PWM switching. The load and transistor must be sized for the ON current (299.6 mA here), never the average — during every HIGH interval the full current flows, exactly as Lesson 9 taught for LED resistors. And an inductive load (a motor, a coil) must never be PWM-switched without its flyback path: that is Lesson 4\'s whole subject, and it applies from the first pulse.',
        ],
        code: `// P1S3_MosfetDimmer - Paid Module P1, Lesson 3: Transistors as Switches.
//
// Wiring (low-side N-channel MOSFET switch):
//   5 V rail -> load -> MOSFET drain; MOSFET source -> GND.
//   D9 (PWM) -> 100 ohm gate resistor -> MOSFET gate.
//   Gate -> 10 kohm pull-down resistor -> GND (load stays OFF while
//   the pin is floating during reset / upload).
//   Inductive load? Add a flyback diode across it (Lesson 4).
//
// The design load is the lesson's worked case: a 300 mA class load on
// 5 V, modelled as 16.667 ohm (= 5 V / 300 mA). With an IRLZ44N-class
// logic-level MOSFET (Rds(on) 0.022 ohm, class value) the full-on
// current computes to 5 / (16.667 + 0.022) = 299.6 mA - the pin itself
// only charges the gate.
// Expected behaviour is COMPUTED from these model values; this build
// was compile-verified and simulation-checked, NOT bench-tested.

const int gatePin = 9;                 // a PWM pin on the Uno
const float fullOnCurrentMa = 299.6;   // computed, model load above

int duty = 0;
int stepSize = 5;

void setup() {
  Serial.begin(9600);
  pinMode(gatePin, OUTPUT);
  Serial.println("P1S3 MosfetDimmer: duty 0-255, computed load current");
}

void loop() {
  analogWrite(gatePin, duty);

  float dutyPercent = duty * 100.0 / 255.0;
  // A resistive load follows the PWM average: average current is the
  // duty fraction of the full-on current (Lesson 9's PWM rule).
  float loadMa = fullOnCurrentMa * duty / 255.0;

  Serial.print("duty=");
  Serial.print(duty);
  Serial.print("/255 (");
  Serial.print(dutyPercent, 1);
  Serial.print("%)  computed load current = ");
  Serial.print(loadMa, 1);
  Serial.println(" mA");

  duty = duty + stepSize;
  if (duty <= 0 || duty >= 255) {
    stepSize = -stepSize;              // turn around at both ends
    duty = duty + 2 * stepSize;        // step back inside the range
  }
  delay(200);                          // 52 steps x 200 ms per fade leg
}`,
      },
      {
        heading: 'How the circuits in this lesson were validated',
        paragraphs: [
          'Every circuit this lesson asks you to build was tested in a virtual environment before publication, under this course\'s circuit-test rule. The BJT base and collector branches and the MOSFET branch were simulated with the app\'s own MNA circuit solver (transistor junctions modelled as the fixed voltages Vbe ≈ 0.7 V and Vce(sat) ≈ 0.2 V, the MOSFET channel as its Rds(on) resistance); the 300 mA rejection is a computed design trace of the same arithmetic shown in the text. The full records — method, expected value, simulated value, verdict — are in this lesson\'s circuitTests data, and every case passed.',
          'All of these results are simulated/computed — not bench-verified. No transistor was heated, no current was measured on a real bench in the making of this lesson. The sketch was compile-verified with arduino-cli for the Uno. Treat the numbers as design values from stated models (the Rds(on) figure is an IRLZ44N-class typical value, labelled as such), and expect a real build to land close to them, not on them.',
        ],
      },
    ],
    diagrams: [
      {
        id: 'p1-l3-bjt-switch',
        title: 'BJT low-side switch: the relay-coil stage',
        caption: 'Our own diagram specification: the free Lesson 14 relay stage drawn as a designed switch — pin pays 4.300 mA, transistor carries 68.571 mA, flyback diode across the coil. Simulated/computed values, not bench-verified.',
        elements: [
          'Arduino pin D7 (5 V logic output)',
          'Base resistor Rb = 1 kΩ',
          'NPN transistor (small-signal class), Vbe ≈ 0.7 V, Vce(sat) ≈ 0.2 V',
          'Relay coil 70 Ω (Songle SRD-05VDC-SL-C class) to the 5 V rail',
          'Flyback diode across the coil, band toward the 5 V rail',
        ],
        connections: [
          'D7 -> Rb 1 kΩ -> transistor base',
          '5 V rail -> relay coil -> transistor collector',
          'Transistor emitter -> GND',
          'Flyback diode across the coil (in parallel with the coil, reverse-biased while on)',
        ],
        labels: ['Ib = 4.300 mA', 'Ic = 68.571 mA', 'Coil voltage = 4.8 V', 'Pull-in needs ≥ 3.75 V', 'Forced β ≈ 16'],
        formula: 'Rb = (5 − Vbe) / Ib = (5 − 0.7) / 4.300 mA = 1 kΩ;  β_forced = Ic / Ib ≈ 16',
      },
      {
        id: 'p1-l3-mosfet-switch',
        title: 'MOSFET low-side switch: the 300 mA design',
        caption: 'Our own diagram specification: the switch that passed where the single BJT failed — 299.6 mA of load for ≈ 2 mW of MOSFET heat and no DC gate current. Rds(on) is an IRLZ44N-class typical value. Simulated/computed values, not bench-verified.',
        elements: [
          'Arduino PWM pin D9 (5 V logic output)',
          'Gate resistor 100 Ω (series, transient shaping)',
          'Gate pull-down 10 kΩ to GND',
          'Logic-level N-channel MOSFET, IRLZ44N class, Rds(on) 0.022 Ω (class value)',
          'Load 16.667 Ω (the 300 mA-at-5 V design load) to the 5 V rail',
        ],
        connections: [
          'D9 -> 100 Ω -> MOSFET gate',
          'MOSFET gate -> 10 kΩ -> GND',
          '5 V rail -> load -> MOSFET drain',
          'MOSFET source -> GND',
        ],
        labels: ['I_load = 299.6 mA', 'Vds drop = 6.6 mV', 'Load voltage = 4.993 V', 'MOSFET heat ≈ 2 mW', 'Gate DC current = 0 (pull-down takes 0.50 mA)'],
        formula: 'I = 5 / (16.667 + 0.022) = 299.6 mA;  P_fet = I² × Rds(on) ≈ 2 mW  vs  P_bjt = 0.2 V × 300 mA = 60 mW',
      },
    ],
    workedExamples: [
      {
        title: 'Design the BJT relay stage from the load backwards',
        given: [
          'Relay coil 70 Ω on a 5 V rail (Songle SRD-05VDC-SL-C class, free Lesson 14); pull-in ≤ 75% of 5 V = 3.75 V (datasheet)',
          'Transistor design values: Vbe ≈ 0.7 V, Vce(sat) ≈ 0.2 V',
          'Design forced β ≈ 16 (deep saturation); pin budget 20 mA',
        ],
        steps: [
          'Collector current: Ic = (5 − 0.2)/70 = 4.8/70 = 68.571 mA — this flows from the rail through the transistor, never through the pin.',
          'Base current at forced β 16: Ib = 68.571/16 = 4.29 ≈ 4.300 mA.',
          'Base resistor: Rb = (5 − 0.7)/0.004300 = 4.3/0.0043 = 1000 Ω — choose the standard 1 kΩ, which lands Ib at exactly 4.300 mA.',
          'Verify the coil: it sees 5 − 0.2 = 4.8 V, which is above the 3.75 V pull-in — the relay switches decisively.',
          'Verify the pin and the heat: pin spends 4.300 mA of its 20 mA budget; transistor heat = 0.2 × 0.068571 = 13.7 mW — cool.',
        ],
        answer: 'Rb = 1 kΩ → Ib = 4.300 mA, Ic = 68.571 mA at 4.8 V coil voltage (> 3.75 V pull-in), forced β ≈ 16, transistor heat ≈ 14 mW. (MNA-simulated, circuit tests L3(a)/(b) — not bench-verified.)',
      },
      {
        title: 'The 300 mA load: reject the BJT, design the MOSFET',
        given: [
          'Load drawing 300 mA at 5 V, modelled as 5/0.300 = 16.667 Ω',
          'BJT design rule: forced β = 10; pin budget 20 mA; Vce(sat) ≈ 0.2 V',
          'Logic-level MOSFET, IRLZ44N class: Rds(on) 0.022 Ω (typical/class value)',
        ],
        steps: [
          'BJT attempt — base current needed: Ib = 300/10 = 30 mA.',
          'BJT verdict: 30 mA > 20 mA pin budget → the single-BJT design is rejected at the pin; no base resistor can repair it.',
          'MOSFET current: I = 5/(16.667 + 0.022) = 5/16.689 = 299.6 mA — the load receives its design current.',
          'MOSFET drop and heat: Vds = 0.2996 × 0.022 = 6.6 mV; P = 0.2996² × 0.022 = 1.97 mW ≈ 2 mW.',
          'The comparison that settles it: a saturated BJT at this current would burn 0.2 × 0.300 = 60 mW — 30× the MOSFET heat — and it was already disqualified on base current.',
          'Gate audit: DC gate current is zero; the 10 kΩ pull-down draws 5/10000 = 0.50 mA while the gate is HIGH; the pin is effectively unloaded.',
        ],
        answer: 'Single BJT rejected (Ib = 30 mA > 20 mA). MOSFET design passes: 299.6 mA delivered, ≈ 2 mW heat, load sees 4.993 V. (MNA-simulated + computed, circuit tests L3(c)/(d) — not bench-verified.)',
      },
    ],
    troubleshooting: [
      {
        symptom: 'The load is on (or glowing faintly) before the sketch even runs, or right after reset',
        likelyCause: 'The MOSFET gate is floating while the pin is an input during reset/upload — stray charge holds the channel partly on because there is no pull-down.',
        fix: 'Fit the 10 kΩ pull-down from gate to GND. It defines the off state whenever the pin is not actively driving, and costs only 0.50 mA while the gate is HIGH.',
      },
      {
        symptom: 'The MOSFET gets hot and the load runs below its rated brightness/power',
        likelyCause: 'A non-logic-level MOSFET driven from 5 V: its Rds(on) is specified at 10 V gate drive, so at 5 V the channel is barely on and drops real voltage at full load current.',
        fix: 'Use a logic-level part whose Rds(on) is specified at 4.5–5 V gate drive (IRLZ44N class). Check the datasheet condition, not just the headline Rds(on).',
      },
      {
        symptom: 'A BJT-switched load is weak and the transistor is warm',
        likelyCause: 'The transistor is not saturated: the base resistor is too large for the load current, so the stage sits half-open, dropping volts and heating (the unsaturated case priced in the theory section).',
        fix: 'Redesign from the load backwards: Ib = Ic/β_forced with β_forced ≈ 10–16, then Rb = (5 − 0.7)/Ib. Verify Vce falls to ≈ 0.2 V class when on.',
      },
      {
        symptom: 'Everything works on the bench supply but the Uno resets when the switched load turns on',
        likelyCause: 'The load current is being drawn through the Uno\'s 5 V rail/USB budget rather than from a supply sized for it — a supply problem, not a transistor problem.',
        fix: 'Feed the load from a supply sized for its full current (with grounds common), and let the transistor switch that rail. Re-run the per-pin and total-supply audits separately.',
      },
    ],
    practiceQuestions: [
      {
        question: 'A load needs 120 mA from a 5 V rail and you choose a BJT switch at a forced β of 10. What base current must the pin supply, what base resistor delivers it (Vbe ≈ 0.7 V), and does the design pass the 20 mA rule?',
        answer: 'Ib = 120/10 = 12 mA. Rb = (5 − 0.7)/0.012 = 4.3/0.012 = 358 Ω — choose 360 Ω (Ib ≈ 11.9 mA). 12 mA < 20 mA, so the BJT design passes — unlike the 300 mA case, which needed 30 mA and was rejected.',
      },
      {
        question: 'Why does the MOSFET version of the 300 mA switch dissipate only about 2 mW while a saturated BJT at the same current would dissipate 60 mW?',
        answer: 'The BJT pays a fixed voltage toll: P = Vce(sat) × Ic = 0.2 V × 0.300 A = 60 mW. The MOSFET pays a resistance toll: P = I² × Rds(on) = 0.2996² × 0.022 Ω ≈ 2 mW, because its on-state drop is only I × Rds(on) = 6.6 mV instead of ≈ 0.2 V.',
      },
    ],
    circuitTests: [
      {
        circuit: 'L3(a) BJT base branch: pin 5 V → 1 kΩ base resistor → Vbe 0.7 V model → GND',
        method: 'MNA simulation (app solver)',
        expected: 'Ib = (5 − 0.7)/1000 = 4.300 mA (hand-computed first)',
        simulated: 'Ib = 4.300 mA',
        verdict: 'PASS',
      },
      {
        circuit: 'L3(b) BJT collector branch: 5 V rail → 70 Ω relay-class coil → Vce(sat) 0.2 V model → GND',
        method: 'MNA simulation (app solver)',
        expected: 'Ic = (5 − 0.2)/70 = 68.571 mA; forced β ≈ 16; coil voltage 4.8 V > 3.75 V pull-in',
        simulated: 'Ic = 68.571 mA; forced β 15.95; coil voltage 4.800 V',
        verdict: 'PASS',
      },
      {
        circuit: 'L3(c) Design iteration: 300 mA load on a single BJT at forced β = 10',
        method: 'computed trace',
        expected: 'Ib needed = 300/10 = 30 mA > 20 mA pin rule → single BJT rejected, MOSFET chosen',
        simulated: 'Computed Ib = 30.0 mA — exceeds the pin rule as taught; rejection confirmed (even forced β 16 needs 18.75 mA, no margin)',
        verdict: 'PASS',
      },
      {
        circuit: 'L3(d) MOSFET branch: 5 V rail → 16.667 Ω load (300 mA design) → Rds(on) 0.022 Ω (IRLZ44N-class) → GND',
        method: 'MNA simulation (app solver)',
        expected: 'I = 5/(16.667 + 0.022) = 299.6 mA; MOSFET heat = I² × Rds(on) ≈ 2 mW (vs BJT Vce(sat) heat 60 mW)',
        simulated: 'I = 299.599 mA; MOSFET heat 1.975 mW; Vds drop 6.591 mV (load sees 4.993 V)',
        verdict: 'PASS',
      },
      {
        circuit: 'L3(d) Gate network scrutiny: 100 Ω series gate resistor + 10 kΩ gate pull-down',
        method: 'datasheet scrutiny + arithmetic',
        expected: 'Gate DC current zero (insulated gate); pull-down draws 5/10000 = 0.50 mA while gate is HIGH and holds the load off while the pin floats',
        simulated: 'Computed pull-down current 0.50 mA; series resistor carries no DC load — it shapes the switching transient only',
        verdict: 'PASS',
      },
    ],
  },
};
