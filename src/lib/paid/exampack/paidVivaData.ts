/**
 * paidVivaData.ts — PAID EXAM PACK: viva Q&A for the paid modules.
 *
 * Short oral-examination question → model-answer pairs for paid
 * Module P1 (Circuit Design for Arduino Builders), paid Module P2
 * (Advanced Projects) and paid Module P3 (ESP32 & IoT), written in the Indian lab-viva style of the
 * free vivaData.ts (short spoken questions, crisp answers a student
 * can say aloud in 1–3 sentences).
 *
 * GROUNDING RULE: every number below appears in — or follows by
 * stated arithmetic from — the corresponding paid lesson file in
 * src/lib/paid/lessons/. Where a lesson labels a value
 * typical/class/allowance/example, that label is kept here.
 * All lesson results are simulated/computed — not bench-verified —
 * and no answer here claims otherwise.
 *
 * This file is SERVER-SIDE PAID DATA. Nothing in the client bundle
 * imports it; it is not registered in paidLessons.ts.
 */
import type { PaidVivaQuestion, PaidVivaSet } from './examPackTypes';

export const PAID_VIVA_QUESTIONS: PaidVivaQuestion[] = [
  // ─── Paid Module P1 — Circuit Design for Arduino Builders ───
  // Lesson: p1-powering-projects
  {
    id: 'viva-p1-circuit-design-01',
    moduleId: 'p1-circuit-design',
    lessonId: 'p1-powering-projects',
    question: 'What is the moving current budget for the Uno, servo, HC-SR04 and LCD project, and does it fit USB?',
    answer:
      'The budget is Uno 45 mA + servo 300 mA moving allowance + HC-SR04 15 mA + LCD 25 mA = 385 mA. That fits the 500 mA USB budget, with 115 mA of headroom.',
  },
  {
    id: 'viva-p1-circuit-design-02',
    moduleId: 'p1-circuit-design',
    lessonId: 'p1-powering-projects',
    question: 'Why is that same project not safe on USB when the servo stalls?',
    answer:
      'With the servo stalled, its allowance rises to 700 mA and the total becomes 45 + 700 + 15 + 25 = 785 mA. That is 285 mA over the 500 mA USB budget, so the servo needs an external 5 V supply with a common ground.',
  },
  {
    id: 'viva-p1-circuit-design-03',
    moduleId: 'p1-circuit-design',
    lessonId: 'p1-powering-projects',
    question: 'For 12 V in, 5 V out at 1 A, how much heat does a linear regulator make compared with a buck converter?',
    answer:
      'A linear regulator burns (12 − 5) × 1 = 7.00 W as heat. A buck converter at 90% efficiency (a typical/class figure) loses only about 0.556 W, because it transfers most of the energy instead of dropping the extra voltage as heat.',
  },
  // Lesson: p1-decoupling-resets
  {
    id: 'viva-p1-circuit-design-04',
    moduleId: 'p1-circuit-design',
    lessonId: 'p1-decoupling-resets',
    question: 'What is the Uno brown-out detector level, and what does it do?',
    answer:
      'It is nominally 2.7 V (ATmega328P BODLEVEL typ 2.7 V, range 2.5–2.9 V). If Vcc falls below that threshold, the chip is held in reset rather than being allowed to execute badly at an illegal voltage.',
  },
  {
    id: 'viva-p1-circuit-design-05',
    moduleId: 'p1-circuit-design',
    lessonId: 'p1-decoupling-resets',
    question: 'How fast does a 470 µF capacitor droop if it alone supplies a 600 mA servo step?',
    answer:
      'By dV = I × dt / C, it droops about 1.277 V per millisecond. So bulk capacitance bridges microsecond-to-millisecond gaps while the supply catches up — it cannot carry a load step, and it never replaces sizing the supply.',
  },
  {
    id: 'viva-p1-circuit-design-06',
    moduleId: 'p1-circuit-design',
    lessonId: 'p1-decoupling-resets',
    question: 'How much ground bounce does a shared return give, and what does star grounding give?',
    answer:
      'A 600 mA servo return through a shared 0.1 Ω ground segment lifts the sensor ground by 0.600 × 0.1 = 60 mV — about 12 ADC counts. With a star return, each load has its own wire to one ground point and the sensor ground stays at 0 mV.',
  },
  // Lesson: p1-transistors-as-switches
  {
    id: 'viva-p1-circuit-design-07',
    moduleId: 'p1-circuit-design',
    lessonId: 'p1-transistors-as-switches',
    question: 'How much base current does the relay BJT stage need, and through what resistor?',
    answer:
      'It needs Ib = 4.300 mA, delivered through Rb = 1 kΩ: Rb = (5 − 0.7) / 4.300 mA = 1 kΩ, allowing Vbe ≈ 0.7 V. The pin spends 4.300 mA, well inside its 20 mA budget.',
  },
  {
    id: 'viva-p1-circuit-design-08',
    moduleId: 'p1-circuit-design',
    lessonId: 'p1-transistors-as-switches',
    question: 'How much current does the relay coil draw in that stage, and what is the forced beta?',
    answer:
      'The coil draws Ic = (5 − 0.2) / 70 Ω = 68.571 mA, because the saturated transistor drops Vce(sat) ≈ 0.2 V and the coil sees 4.8 V. The forced beta is Ic / Ib ≈ 68.571 / 4.300 ≈ 16, imposed by design so saturation is guaranteed.',
  },
  {
    id: 'viva-p1-circuit-design-09',
    moduleId: 'p1-circuit-design',
    lessonId: 'p1-transistors-as-switches',
    question: 'Why do we reject a single BJT for a 300 mA load?',
    answer:
      'At the classic forced beta of 10, the base would need Ib = 300 / 10 = 30 mA, which is more than the 20 mA pin rule. No base resistor can fix that, so the design changes device — to a MOSFET — instead of changing the arithmetic.',
  },
  {
    id: 'viva-p1-circuit-design-10',
    moduleId: 'p1-circuit-design',
    lessonId: 'p1-transistors-as-switches',
    question: 'What current and heat does the MOSFET switch give for that 300 mA load?',
    answer:
      'With Rds(on) 0.022 Ω (an IRLZ44N-class value), the current is 5 / (16.667 + 0.022) = 299.599 mA and the MOSFET heat is only 1.975 mW, with Vds just 6.591 mV. A saturated BJT at the same current would burn 60 mW.',
  },
  // Lesson: p1-motors-inductive-loads
  {
    id: 'viva-p1-circuit-design-11',
    moduleId: 'p1-circuit-design',
    lessonId: 'p1-motors-inductive-loads',
    question: 'On a 7.4 V pack through an L298N, what voltage and running current does the TT motor get?',
    answer:
      'The bridge drops 1.8 V (ST datasheet typical at 1 A), so the motor sees 7.4 − 1.8 = 5.6 V. With the TYPICAL 30 Ω running model, the current is 5.6 / 30 = 186.667 mA.',
  },
  {
    id: 'viva-p1-circuit-design-12',
    moduleId: 'p1-circuit-design',
    lessonId: 'p1-motors-inductive-loads',
    question: 'What is the stall current on that channel, does it pass the rating, and how hot does the driver get?',
    answer:
      'Stalled, the TYPICAL 6 Ω model draws 5.6 / 6 = 933.333 mA, which is under the 2 A per-channel rating. The driver heat is 1.8 × 0.9333 = 1.68 W per channel, so a stall is a seconds-long event, not a state to leave running.',
  },
  {
    id: 'viva-p1-circuit-design-13',
    moduleId: 'p1-circuit-design',
    lessonId: 'p1-motors-inductive-loads',
    question: 'How many external diodes does a bare L298 chip need, and why?',
    answer:
      'It needs 8 external fast diodes — two at each of the four outputs, clamping to the motor supply and to ground. The bare chip contains no flyback diodes, so without them every switch-off sends the winding flyback surge through the chip transistors; the common module already has the diodes fitted.',
  },
  // Lesson: p1-relays-isolation
  {
    id: 'viva-p1-circuit-design-14',
    moduleId: 'p1-circuit-design',
    lessonId: 'p1-relays-isolation',
    question: 'How much current does your pin supply to a relay module, and why is it so small?',
    answer:
      'Only 3.850 mA: the pin lights the optocoupler LED through the module-typical 1 kΩ resistor, so I = (5 − 1.15) / 1000 = 3.850 mA, with the LED drop of about 1.15 V a typical class value. The module own transistor stage carries the coil 68.571 mA, not the pin.',
  },
  {
    id: 'viva-p1-circuit-design-15',
    moduleId: 'p1-circuit-design',
    lessonId: 'p1-relays-isolation',
    question: 'With the JD-VCC jumper fitted, is the relay module isolated?',
    answer:
      'No. With the jumper fitted, VCC and JD-VCC are one node, both sides share one rail and a common ground, and a coil-side fault still has a copper path back to the board — the optocoupler is decorative. Real isolation needs the jumper removed and the coil side on its own supply, its ground not joined to the Uno ground.',
  },
  {
    id: 'viva-p1-circuit-design-16',
    moduleId: 'p1-circuit-design',
    lessonId: 'p1-relays-isolation',
    question: 'What does this course say about switching mains with a relay module?',
    answer:
      'Mains is never switched in this course. Mains circuits in this app are simulation-only, and no mains wiring instructions exist or are given; the relay 250 VAC case printing is a component approval rating for a qualified, enclosed product, not permission for a bare module.',
  },
  {
    id: 'viva-p1-circuit-design-17',
    moduleId: 'p1-circuit-design',
    lessonId: 'p1-relays-isolation',
    question: 'Is a 12 V DC, 2 A lamp a safe load for the relay contacts? Show the margins.',
    answer:
      'Yes — it is 24 W, checked on the DC rating because the load is DC. That gives a 5× current margin against 10 A at 30 V DC, and 24 W is well under the 240 W maximum switching power.',
  },
  // Lesson: p1-reading-sensors-honestly
  {
    id: 'viva-p1-circuit-design-18',
    moduleId: 'p1-circuit-design',
    lessonId: 'p1-reading-sensors-honestly',
    question: 'A 10 kΩ load is hung on a 10 kΩ/10 kΩ divider. What happens to the 2.500 V node?',
    answer:
      'The lower leg becomes 10 kΩ in parallel with 10 kΩ, which is 5 kΩ, so the node falls to 5 × 5 / (10 + 5) = 1.667 V. That is a −33.3% loading error, with every component working perfectly.',
  },
  {
    id: 'viva-p1-circuit-design-19',
    moduleId: 'p1-circuit-design',
    lessonId: 'p1-reading-sensors-honestly',
    question: 'How much does 16-sample averaging cut noise, and what is the RC filter cutoff for 10 kΩ and 100 nF?',
    answer:
      'Averaging 16 independent samples cuts random noise sigma by √16, that is 4 times. The RC filter has fc = 1 / (2πRC) = 159.15 Hz. Neither tool can fix a DC error such as divider loading.',
  },
  {
    id: 'viva-p1-circuit-design-20',
    moduleId: 'p1-circuit-design',
    lessonId: 'p1-reading-sensors-honestly',
    question: 'What is the pull-up window, and what sets each end of it?',
    answer:
      'The audited window is 967 Ω to 11.8 kΩ. The 967 Ω floor is set by the sink limit — below it a device must sink more than 3 mA to hold 0.4 V — and the 11.8 kΩ ceiling is set by the rise-time budget for the bus capacitance.',
  },
  // Lesson: p1-battery-runtime
  {
    id: 'viva-p1-circuit-design-21',
    moduleId: 'p1-circuit-design',
    lessonId: 'p1-battery-runtime',
    question: 'A typical 2600 mAh cell feeds a 120 mA load. What runtime do you honestly promise?',
    answer:
      'The ideal division gives 2600 / 120 = 21.7 h, and derating by × 0.8 gives about 17.3 h expected. The 2600 mAh figure is a typical value for a quality 18650 cell, and the derating absorbs the unusable tail, ageing and temperature.',
  },
  {
    id: 'viva-p1-circuit-design-22',
    moduleId: 'p1-circuit-design',
    lessonId: 'p1-battery-runtime',
    question: 'How do we read the cell voltage, and what does the divider itself cost?',
    answer:
      'Through a 100 kΩ/100 kΩ divider that halves the cell: 4.2 V becomes 2.100 V at A0, and 3.3 V becomes 1.650 V, about 338 counts. The divider drains 4.2 / 200 kΩ = 21 µA continuously, asleep or awake.',
  },
  {
    id: 'viva-p1-circuit-design-23',
    moduleId: 'p1-circuit-design',
    lessonId: 'p1-battery-runtime',
    question: 'Why does a sleeping Uno not last for years on its cell?',
    answer:
      'Because the sleep figure must describe the whole board, not the bare chip: a whole Uno board asleep still draws tens of milliamps class — about 30 mA as the lesson board-typical figure. So 2600 / 30 ≈ 86.7 h ideal, about three days, not the years a bare-chip microamp figure would promise.',
  },
  // Lesson: p1-breadboard-to-pcb
  {
    id: 'viva-p1-circuit-design-24',
    moduleId: 'p1-circuit-design',
    lessonId: 'p1-breadboard-to-pcb',
    question: 'At 1 A over a 2 m round trip, what drop do 24 AWG and 18 AWG wire give?',
    answer:
      '24 AWG drops 1 × 0.0842 × 2 = 168 mV, which is 3.37% of a 5 V rail. 18 AWG drops 1 × 0.021 × 2 = 42 mV, only 0.84% — so power runs get thick wire, short runs, or both; the length is always the round trip.',
  },
  {
    id: 'viva-p1-circuit-design-25',
    moduleId: 'p1-circuit-design',
    lessonId: 'p1-breadboard-to-pcb',
    question: 'How do you choose a fuse rating for a project?',
    answer:
      'The fuse sits in the gap: above the project continuous load current, so it never blows in honest service, and below the current that would damage the wiring or module. For a 1 A continuous load that is a 1.5–2 A class fuse — 1.5 to 2 times the load current.',
  },

  // ─── Paid Module P2 — Advanced Projects ───
  // Lesson: p2-smart-dustbin
  {
    id: 'viva-p2-advanced-projects-01',
    moduleId: 'p2-advanced-projects',
    lessonId: 'p2-smart-dustbin',
    question: 'What are the smart dustbin rail totals, moving and stalled, and what supply design follows?',
    answer:
      'Moving, the total is 315 mA and fits USB; stalled, it is 715 mA and does not. So the servo gets its own external 5 V supply with a common ground, and D9 carries only the signal.',
  },
  {
    id: 'viva-p2-advanced-projects-02',
    moduleId: 'p2-advanced-projects',
    lessonId: 'p2-smart-dustbin',
    question: 'What does an HC-SR04 timeout mean, and what must you never report it as?',
    answer:
      'A pulseIn timeout means no echo came back — nothing within range. It must never be reported as 0 cm, because 0 cm would claim an object touching the sensor.',
  },
  {
    id: 'viva-p2-advanced-projects-03',
    moduleId: 'p2-advanced-projects',
    lessonId: 'p2-smart-dustbin',
    question: 'Why does the dustbin lid not close the moment the hand leaves?',
    answer:
      'The lid closes only after clear has persisted continuously for 2 seconds. One stray far reading only starts that timer, and any near reading refreshes it — so a single bad sample can delay a closing, but it can never cause one.',
  },
  // Lesson: p2-ultrasonic-radar
  {
    id: 'viva-p2-advanced-projects-04',
    moduleId: 'p2-advanced-projects',
    lessonId: 'p2-ultrasonic-radar',
    question: 'How long does one radar sweep take, and how is that time built up?',
    answer:
      'Each step costs 30 ms of servo settle plus a ping cycle held to at least 60 ms, so 90 ms per step. Over 76 steps that is 76 × 90 ms = 6.84 s per sweep — which is why the lesson calls it a slow scanner, not a spinning radar.',
  },
  {
    id: 'viva-p2-advanced-projects-05',
    moduleId: 'p2-advanced-projects',
    lessonId: 'p2-ultrasonic-radar',
    question: 'A box spans 70° to 110° at 45 cm. Where does it appear in the sweep data?',
    answer:
      'The sweep visits odd angles only, so the box prints 45.2 cm at exactly 71° through 109°, with wall readings either side. Its edges land on the visited angles inside the span, not on 70° and 110°.',
  },
  {
    id: 'viva-p2-advanced-projects-06',
    moduleId: 'p2-advanced-projects',
    lessonId: 'p2-ultrasonic-radar',
    question: 'What does the scanner print for an open doorway, and why not zero?',
    answer:
      'It prints −1, the no-return flag. Zero would be a lie about an object touching the sensor, so out-of-range is always reported as −1, never 0.',
  },
  // Lesson: p2-rfid-access-control
  {
    id: 'viva-p2-advanced-projects-07',
    moduleId: 'p2-advanced-projects',
    lessonId: 'p2-rfid-access-control',
    question: 'From which pin must the RC522 reader be powered, and why?',
    answer:
      'From the Uno 3.3 V pin only, never 5 V. The MFRC522 datasheet supply range is 2.5–3.3 V, and the common module has no regulator of its own, so 5 V is applied straight to a chip rated to 3.3 V maximum.',
  },
  {
    id: 'viva-p2-advanced-projects-08',
    moduleId: 'p2-advanced-projects',
    lessonId: 'p2-rfid-access-control',
    question: 'Work the BCC for the example card UID 04 A3 1F 7C.',
    answer:
      'BCC is the XOR of the four UID bytes: 04 ⊕ A3 = A7, then A7 ⊕ 1F = B8, then B8 ⊕ 7C = C4. So the BCC is C4, and the reader verifies it before it trusts the UID.',
  },
  {
    id: 'viva-p2-advanced-projects-09',
    moduleId: 'p2-advanced-projects',
    lessonId: 'p2-rfid-access-control',
    question: 'Give the RC522 SPI wiring on the Uno.',
    answer:
      'SS is D10, RST is D9, MOSI is D11, MISO is D12 and SCK is D13. MOSI, MISO and SCK are fixed by the ATmega328P hardware SPI; MISO is the module output, the one SPI line the Uno never drives.',
  },
  {
    id: 'viva-p2-advanced-projects-10',
    moduleId: 'p2-advanced-projects',
    lessonId: 'p2-rfid-access-control',
    question: 'How much current do you budget for the RFID reader, and what margin does that give?',
    answer:
      'A labelled allowance of 30 mA on the 3.3 V rail. Against that rail 150 mA board rating, the margin is 150 / 30 = 5 times.',
  },
  // Lesson: p2-soil-moisture-auto-watering
  {
    id: 'viva-p2-advanced-projects-11',
    moduleId: 'p2-advanced-projects',
    lessonId: 'p2-soil-moisture-auto-watering',
    question: 'What are the soil pump thresholds, and what band do they make?',
    answer:
      'The pump turns ON at 520 counts or above and OFF at 460 counts or below, holding its state between them — a 60-count hysteresis band. Those thresholds were placed between the EXAMPLE calibration points of 590 counts dry-in-air and 390 counts in water; you calibrate your own sensor and replace them.',
  },
  {
    id: 'viva-p2-advanced-projects-12',
    moduleId: 'p2-advanced-projects',
    lessonId: 'p2-soil-moisture-auto-watering',
    question: 'How many pump state changes does the band give on the lesson trace, versus a single threshold?',
    answer:
      'The band gives exactly 2 state changes — ON once, OFF once — and ignores the later hover. A single 490-count threshold gives 4 changes on the same data, starting the pump twice more against soil that was already watered.',
  },
  {
    id: 'viva-p2-advanced-projects-13',
    moduleId: 'p2-advanced-projects',
    lessonId: 'p2-soil-moisture-auto-watering',
    question: 'What current does the pump MOSFET stage deliver, and how much heat does the MOSFET make?',
    answer:
      'For the 150 mA-class typical pump modelled as 33.3 Ω, the current is 5 / (33.3 + 0.022) = 150.051 mA and the pump sees 4.997 V. The MOSFET heat is only 0.495 mW, and the whole soil rail totals 205.051 mA.',
  },
  // Lesson: p2-stepper-motor-control
  {
    id: 'viva-p2-advanced-projects-14',
    moduleId: 'p2-advanced-projects',
    lessonId: 'p2-stepper-motor-control',
    question: 'Derive the output half-step size of the 28BYJ-48 from its datasheet figures.',
    answer:
      'The datasheet stride angle is 5.625° and the reduction is 1/64 nominal, so one output half-step is 5.625 / 64 = 0.08789°. Nothing is asserted — every step figure is one division from those two datasheet numbers.',
  },
  {
    id: 'viva-p2-advanced-projects-15',
    moduleId: 'p2-advanced-projects',
    lessonId: 'p2-stepper-motor-control',
    question: 'How many half-steps and full-steps make one output revolution?',
    answer:
      'There are 4096 half-steps per output revolution, and 2048 full-steps — exactly half, as it must be. So 90° is 1024 half-steps.',
  },
  {
    id: 'viva-p2-advanced-projects-16',
    moduleId: 'p2-advanced-projects',
    lessonId: 'p2-stepper-motor-control',
    question: 'At 2 ms per half-step, how long does one revolution take, and what speed is that?',
    answer:
      'One revolution takes 4096 × 2 ms = 8.192 s, which is about 7.3 rpm. This motor is a positioner, not a spinner.',
  },
  {
    id: 'viva-p2-advanced-projects-17',
    moduleId: 'p2-advanced-projects',
    lessonId: 'p2-stepper-motor-control',
    question: 'How much current does one ULN2003 phase carry, and what is the worst-case rail total?',
    answer:
      'One phase carries (5 − 0.9) / 50 Ω = 82 mA, using the typical Vce(sat) of 0.9 V and the 50 Ω datasheet coil. The half-step sequence has at most two phases on, so 164 mA, and the rail total is 50 + 164 = 214 mA.',
  },
  // Lesson: p2-bluetooth-hc05-control
  {
    id: 'viva-p2-advanced-projects-18',
    moduleId: 'p2-advanced-projects',
    lessonId: 'p2-bluetooth-hc05-control',
    question: 'How do we feed the Uno 5 V TX signal into the HC-05 RX pin safely?',
    answer:
      'Through a 1 kΩ/2 kΩ divider: the RX node sits at 5 × 2/3 = 3.333 V, inside the module 3.3 V logic class. The divider costs 5 / 3000 = 1.667 mA while the line is HIGH.',
  },
  {
    id: 'viva-p2-advanced-projects-19',
    moduleId: 'p2-advanced-projects',
    lessonId: 'p2-bluetooth-hc05-control',
    question: 'Why does the HC-05 TX line back to the Uno need no divider?',
    answer:
      'Its HIGH is 3.3 V, and the Uno input needs at least VIH = 3.0 V to read a HIGH reliably. So 3.3 V clears 3.0 V by a margin of 0.300 V — legitimate, with the margin stated rather than assumed.',
  },
  {
    id: 'viva-p2-advanced-projects-20',
    moduleId: 'p2-advanced-projects',
    lessonId: 'p2-bluetooth-hc05-control',
    question: 'State the HC-05 supply, baud and PIN facts that govern the design.',
    answer:
      'The module regulated VCC pin accepts 3.6–6 V, data mode runs at 9600 baud, AT mode runs at 38400 baud, and the default pairing PIN is 1234. That default PIN must be changed — every HC-05 ships with it.',
  },
  // Lesson: p2-temperature-controlled-fan
  {
    id: 'viva-p2-advanced-projects-21',
    moduleId: 'p2-advanced-projects',
    lessonId: 'p2-temperature-controlled-fan',
    question: 'What duty and PWM counts does the fan get at 30 °C?',
    answer:
      'At 30 °C the curve gives 65%: duty = 30 + (30 − 26)/8 × 70 = 65%. In counts that is 0.65 × 255, rounded to 166 PWM counts.',
  },
  {
    id: 'viva-p2-advanced-projects-22',
    moduleId: 'p2-advanced-projects',
    lessonId: 'p2-temperature-controlled-fan',
    question: 'Describe the fan control curve and its OFF edge.',
    answer:
      'The fan is off below 26 °C, starts at a 30% minimum-run floor at 26 °C, and rises linearly to 100% at 34 °C. On the way down it does not stop at 26 °C — it stops at 25 °C falling, a 1 °C OFF-edge hysteresis so it cannot hunt at the boundary.',
  },
  {
    id: 'viva-p2-advanced-projects-23',
    moduleId: 'p2-advanced-projects',
    lessonId: 'p2-temperature-controlled-fan',
    question: 'Verify the temperature-fan MOSFET stage and the project rail budget.',
    answer:
      'The fan stage delivers 199.824 mA for 0.878 mW of MOSFET heat, the fan seeing 4.996 V. The whole budget is Uno 50 + DHT11 2.5 + fan 200 = 252.5 mA, inside the 500 mA USB budget.',
  },
  // Lesson: p2-capstone-room-automation
  {
    id: 'viva-p2-advanced-projects-24',
    moduleId: 'p2-advanced-projects',
    lessonId: 'p2-capstone-room-automation',
    question: 'What is the capstone current budget with the relay off and with it on?',
    answer:
      'Relay OFF the total is 76.200 mA; relay ON it is 144.771 mA, because the ON state adds the coil at exactly 68.571 mA. Both states sit far below the 500 mA USB budget.',
  },
  {
    id: 'viva-p2-advanced-projects-25',
    moduleId: 'p2-advanced-projects',
    lessonId: 'p2-capstone-room-automation',
    question: 'State the capstone lamp rule, its threshold placing, and when the lamp switches off.',
    answer:
      'The lamp is ON when the LDR count is below 500 AND motion was seen within the last 30 s; 500 counts sits between daylight 743 and the dusk anchor 409. The lamp switches off exactly 30 s after the last motion, and the switched load is a 12 V DC lamp only.',
  },

  // ─── Paid Module P3 — ESP32 & IoT ───
  // Lesson: p3-meet-the-esp32
  {
    id: 'viva-p3-esp32-iot-01',
    moduleId: 'p3-esp32-iot',
    lessonId: 'p3-meet-the-esp32',
    question: 'In the circuit-test record, what did the Echo divider simulation return, and how do its two margins read?',
    answer:
      'The simulation returned a node of 3.333 V and a divider current of 1.667 mA for the 1 kΩ over 2 kΩ pair. Against the datasheet lines that is 3.6 − 3.333 = 0.267 V under the absolute maximum, and 3.333 − 2.475 = 0.858 V above VIH, so the pin survives and reads HIGH.',
  },
  {
    id: 'viva-p3-esp32-iot-02',
    moduleId: 'p3-esp32-iot',
    lessonId: 'p3-meet-the-esp32',
    question: 'What are the LDR divider\u2019s three model points at 3.3 V, in volts and idealised counts?',
    answer:
      'Daylight, with the LDR at 3768 Ω, gives 2.397 V and 2974 counts; dusk at 15 kΩ gives 1.320 V and 1638 counts; dark at 100 kΩ gives 0.300 V and 372 counts. The counts use the idealised model counts = V/3.3 × 4095, and daylight\u2019s 2974 sits just inside the about-3000-count calibrated-accuracy line.',
  },
  {
    id: 'viva-p3-esp32-iot-03',
    moduleId: 'p3-esp32-iot',
    lessonId: 'p3-meet-the-esp32',
    question: 'Why does this module put analog sensors on ADC1 pins, and what is special about GPIO 34, 35, 36 and 39?',
    answer:
      'Those four pins are input-only: they have no output driver and no internal pull-up or pull-down, so code can never drive them. ADC1 owns GPIO 32–39 and stays usable with Wi-Fi running, while ADC2 is shared with the Wi-Fi driver, so analog reads on ADC2 pins are unreliable or unavailable in a Wi-Fi project.',
  },
  // Lesson: p3-esp32-arduino-ide
  {
    id: 'viva-p3-esp32-iot-04',
    moduleId: 'p3-esp32-iot',
    lessonId: 'p3-esp32-arduino-ide',
    question: 'A board dies the moment a peripheral is attached to GPIO12. What has happened, in datasheet terms?',
    answer:
      'GPIO12 is MTDI, a strapping pin sampled at reset. Held high at reset it selects the internal 1.8 V LDO for the flash supply, but the board\u2019s flash is a 3.3 V part, so the boot ROM cannot read it reliably and the board fails to boot. Removing the peripheral, or holding the pin low at reset, revives it.',
  },
  {
    id: 'viva-p3-esp32-iot-05',
    moduleId: 'p3-esp32-iot',
    lessonId: 'p3-esp32-arduino-ide',
    question: 'Trace a normal upload through the strapping table: what boot mode runs at each reset?',
    answer:
      'At a plain reset GPIO0 samples its pull-up default of 1, so the chip takes SPI Boot and runs the sketch in flash. For the upload, the auto-reset circuit — or a held BOOT button — holds GPIO0 at 0 with GPIO2 at 0, giving Joint Download Boot. After the write, a reset with GPIO0 released returns to SPI Boot and the new sketch runs.',
  },
  // Lesson: p3-wifi-web-server
  {
    id: 'viva-p3-esp32-iot-06',
    moduleId: 'p3-esp32-iot',
    lessonId: 'p3-wifi-web-server',
    question: 'The DHT11 is powered from 5 V in this lesson, yet its data line never puts 5 V on GPIO27. How?',
    answer:
      'Power and logic are separate: VCC sits on the board\u2019s 5 V pin, but the 10 kΩ pull-up ties DATA to the 3.3 V rail, so the line idles HIGH at 3.300 V. That is 0.825 V above the 2.475 V VIH minimum, and when the sensor pulls the line low the pull-up carries only 3.3/10000 = 0.330 mA.',
  },
  {
    id: 'viva-p3-esp32-iot-07',
    moduleId: 'p3-esp32-iot',
    lessonId: 'p3-wifi-web-server',
    question: 'What did the computed trace of the web server prove for a 31 °C, 58 % reading, and then for a NaN read?',
    answer:
      'For the scripted good reading, /readings returned exactly temperature=31.0,humidity=58.0 and the page contained both values with its 5 s refresh directive. After the scripted NaN read, the served values stayed the last good ones and the read-failed flag appeared — a failed read is never served as data.',
  },
  // Lesson: p3-sensor-to-cloud
  {
    id: 'viva-p3-esp32-iot-08',
    moduleId: 'p3-esp32-iot',
    lessonId: 'p3-sensor-to-cloud',
    question: 'Your logger prints entry_id 0. What does that verdict mean, and what does the sketch do next?',
    answer:
      'An entry_id of 0 means ThingSpeak rejected the update; an ID greater than 0 would mean the update was accepted and stored. The sketch counts the rejection, prints the count on Serial, and doubles its send interval once, from 20 s to 40 s, until an update is accepted again — it backs off instead of hammering the service.',
  },
  {
    id: 'viva-p3-esp32-iot-09',
    moduleId: 'p3-esp32-iot',
    lessonId: 'p3-sensor-to-cloud',
    question: 'Justify the logger\u2019s 20 s cadence from the free-tier allowance alone.',
    answer:
      'The verified free allowance is under 3,000,000 messages a year, about 8,200 a day. At 20 s the node sends 86400/20 = 4,320 a day, which is 1,576,800 a year — about 53 % of the allowance, leaving the rest for retries and future nodes. At 5 s it would send 6,307,200 a year, over the allowance.',
  },
  // Lesson: p3-control-from-anywhere
  {
    id: 'viva-p3-esp32-iot-10',
    moduleId: 'p3-esp32-iot',
    lessonId: 'p3-control-from-anywhere',
    question: 'Work the discrete relay driver: what does GPIO26 supply, and what does the coil actually get?',
    answer:
      'GPIO26 supplies only the base current through 470 Ω: (3.3 − 0.7)/470 = 5.532 mA. The coil, a 70 Ω Songle-class part on the 5 V rail, sees 5 − 0.2 = 4.800 V through the saturated transistor and draws 4.800/70 = 68.571 mA from the rail. The forced beta is 68.571/5.532 ≈ 12.4, the signature of saturation.',
  },
  {
    id: 'viva-p3-esp32-iot-11',
    moduleId: 'p3-esp32-iot',
    lessonId: 'p3-control-from-anywhere',
    question: 'Why does this lesson build a discrete driver instead of feeding a relay module\u2019s opto input from 3.3 V?',
    answer:
      'A typical module opto input runs through 1 kΩ behind a 1.15 V LED. At 5 V drive it receives (5 − 1.15)/1000 = 3.850 mA, the drive it was designed around; at 3.3 V it receives only (3.3 − 1.15)/1000 = 2.150 mA, 44 % less, into a stage whose sensitivity varies by maker. The discrete stage\u2019s numbers can be verified instead.',
  },
  {
    id: 'viva-p3-esp32-iot-12',
    moduleId: 'p3-esp32-iot',
    lessonId: 'p3-control-from-anywhere',
    question: 'What two rules keep MQTT control honest and reachable: one for an unknown command, one for reaching the board from outside?',
    answer:
      'An unknown command such as FAN ON changes no state and draws the reply ERROR unknown command: FAN ON on the state topic, so the operator is never left guessing whether it arrived. And control from anywhere rides the board\u2019s outbound connection to the broker — the phone dials the broker too — so the router is never port-forwarded and no inbound door is opened.',
  },
  // Lesson: p3-iot-capstone-weather-station
  {
    id: 'viva-p3-esp32-iot-13',
    moduleId: 'p3-esp32-iot',
    lessonId: 'p3-iot-capstone-weather-station',
    question: 'Trace the capstone alert over 32, 34, 35, 34, 35, 34, 33 °C, and compare it with a bare 35 °C threshold.',
    answer:
      'With hysteresis — ON at 35 °C or above, OFF at 33 °C or below, state kept between — the alert runs OFF, OFF, ON, ON, ON, ON, OFF: 2 transitions. A bare 35 °C threshold gives OFF, OFF, ON, OFF, ON, OFF, OFF: 4 transitions, chattering at every wobble across the line.',
  },
  {
    id: 'viva-p3-esp32-iot-14',
    moduleId: 'p3-esp32-iot',
    lessonId: 'p3-iot-capstone-weather-station',
    question: 'What is the weather station\u2019s worst-case peak current, and how is it built up?',
    answer:
      'About 256 mA. At a transmit burst the radio takes its 240 mA peak figure — replacing, not adding to, its 95–100 mA receiving class — plus the DHT11 at its 2.5 mA maximum, the alert LED at 13.0 mA and the LDR divider at 0.132 mA: 255.632 mA in total, inside the 500 mA USB budget. The design supply is still chosen by the datasheet\u2019s at-least-0.5 A rule.',
  },
];

export const PAID_VIVA_SETS: PaidVivaSet[] = [
  {
    id: 'viva-set-p1-circuit-design',
    moduleId: 'p1-circuit-design',
    title: 'Paid Module P1 — Circuit Design for Arduino Builders',
    questions: PAID_VIVA_QUESTIONS.filter((q) => q.moduleId === 'p1-circuit-design'),
  },
  {
    id: 'viva-set-p2-advanced-projects',
    moduleId: 'p2-advanced-projects',
    title: 'Paid Module P2 — Advanced Projects',
    questions: PAID_VIVA_QUESTIONS.filter((q) => q.moduleId === 'p2-advanced-projects'),
  },
  {
    id: 'viva-set-p3-esp32-iot',
    moduleId: 'p3-esp32-iot',
    title: 'Paid Module P3 — ESP32 & IoT',
    questions: PAID_VIVA_QUESTIONS.filter((q) => q.moduleId === 'p3-esp32-iot'),
  },
];
