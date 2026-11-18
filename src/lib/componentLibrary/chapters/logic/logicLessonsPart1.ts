import type { ComponentLesson } from '../../types';

export const LOG_LESSONS_PART_1: ComponentLesson[] = [
  {
    id: 'comp-log-lesson-01',
    chapterId: 'comp-ch-08-logic-digital',
    categoryId: 'comp-cat-08-logic-digital-ics',
    lessonNumber: 1,
    title: 'Digital Fundamentals: Logic Levels, Noise Margins, and Why a Threshold Is a Range, Not a Point',
    subtitle: 'A logic signal is an analogue voltage that two datasheets agree to interpret: guaranteed output bands (VOH/VOL), guaranteed input bands (VIH/VIL), the forbidden zone between them, and the noise margins that measure how much abuse the agreement survives',
    estimatedMinutes: 30,
    difficulty: 'Foundation',
    deviceClassificationsCovered: ['active-semiconductor'],
    canonicalSectionNumbers: [1, 2, 4],
    learningObjectives: [
      'Define the four datasheet levels VOH(min), VOL(max), VIH(min) and VIL(max) and draw the level diagram with its two valid bands and one forbidden (undefined) band.',
      'Compute both noise margins NMH = VOH(min) − VIH(min) and NML = VIL(max) − VOL(max), and state why the SMALLER one governs the design.',
      'Explain why a threshold is a guaranteed RANGE across parts, temperature and supply — never a single switching point — and what physically happens to a signal parked inside the forbidden zone (slow edges, oscillation, shoot-through current in CMOS).',
      'Show, with numbers, that a 74LS TTL output cannot be guaranteed to drive a plain 74HC input at 5 V, and name the three standard cures.',
    ],
    prerequisiteLessonIds: ['comp-op-lesson-01'],
    nextLessonId: 'comp-log-lesson-02',
    tags: ['logic levels', 'noise margin', 'VIH', 'VIL', 'VOH', 'VOL', 'threshold', '74HC', '74LS', 'digital fundamentals'],
    sections: [
      {
        id: 'log-l01-s1',
        heading: '1. Two Promises Make a Logic Signal (Sections 1–2)',
        bodyParagraphs: [
          'Nothing inside a wire is digital. A "1" is a voltage that the DRIVER promises to keep at or above VOH(min) while sourcing its rated current, and that the RECEIVER promises to interpret as HIGH whenever it is at or above VIH(min). A "0" is the mirror pair: driver at or below VOL(max), receiver reads LOW at or below VIL(max). Between VIL(max) and VIH(min) lies the FORBIDDEN ZONE: no receiver promises anything there. A signal may pass through it — it must, on every edge — but it may never REST there, because different samples of the same receiver part place their actual switching point at different places inside that zone, and the point moves with temperature and supply.',
          'The NOISE MARGIN is the slack in each promise. HIGH margin NMH = VOH(min) − VIH(min): how much noise, droop or ground shift a HIGH can absorb before a receiver may misread it. LOW margin NML = VIL(max) − VOL(max): the same for a LOW. The worked calculation uses the classic published 74LS TTL levels (VOH(min) 2.7 V, VOL(max) 0.5 V, VIH(min) 2.0 V, VIL(max) 0.8 V — textbook/datasheet class values for the family at 5 V): NMH = 0.7 V, NML = 0.3 V. The pair is compatible — but the LOW side, at 0.3 V, is the weak direction, and it is always the smaller margin that a designer quotes.',
        ],
        keyBullets: [
          'Valid HIGH band: VIH(min) to VCC. Valid LOW band: 0 V to VIL(max). Forbidden zone: VIL(max) to VIH(min) — transit only, never park.',
          'CMOS (74HC at 5 V) thresholds are supply-fraction class values (VIH ≈ 0.7·VCC, VIL ≈ 0.3·VCC class — the exact datasheet at the exact VCC governs); TTL thresholds are fixed near 2.0 V / 0.8 V. That difference is the whole mixed-family problem of Lesson 7.',
          'A floating or slowly-moving CMOS input parked mid-zone draws shoot-through current (both FETs partly on) and can oscillate — the physics behind Lesson 7\'s first failure mode.',
        ],
        engineeringCallout: { type: 'design-rule', title: 'Quote the Smaller Margin, at the Worst Corner', text: 'Noise margins shrink at supply and temperature extremes and under output loading. Compute both margins from datasheet MIN/MAX values at the SAME corner (Calculator 1) and design to the smaller one. A margin computed from typical levels is fiction.' },
      },
      {
        id: 'log-l01-s2',
        heading: '2. The Worked Mismatch: 74LS Driving 74HC at 5 V',
        bodyParagraphs: [
          'A 74LS output guarantees VOH(min) = 2.7 V. A plain 74HC input at VCC = 5 V requires VIH(min) ≈ 3.5 V class (0.7 × 5 V — the family\'s CMOS-fraction threshold). NMH = 2.7 − 3.5 = −0.8 V: NEGATIVE. The LS part can be fully in specification, the HC part fully in specification, and the connection still not guaranteed — most samples will work on the bench, which is precisely what makes this fault dangerous. The LOW direction is fine (HC VIL ≈ 1.5 V class vs LS VOL 0.5 V gives ≈ +1.0 V), so the fault hides until a cold, loaded, worst-sample HIGH arrives.',
          'Three cures, all standard: (1) use a 74HCT receiver — same CMOS family with its input thresholds deliberately shifted to the TTL points (VIH(min) 2.0 V class), restoring NMH = +0.7 V; (2) add a pull-up resistor on the net so the LS HIGH is pulled toward 5 V (the LS output stage tolerates this classic trick within its ratings — verify per part); (3) interpose a level translator / buffer specified for the pairing. Lesson 7 returns to this as a troubleshooting case; Lesson 8 puts family pairing into the selection workflow.',
        ],
      },
      {
        id: 'log-l01-s3',
        heading: '3. Edges, Hysteresis and the Schmitt Exception',
        bodyParagraphs: [
          'Because every real edge crosses the forbidden zone, receivers are also specified by how they behave DURING the crossing: maximum input rise/fall times (slow edges cause double-clocking and oscillation at the threshold) and, for Schmitt-trigger inputs (74HC14 class), deliberate HYSTERESIS — a higher threshold VT+ for rising signals and a lower VT− for falling ones, so a noisy or slow edge crosses each threshold exactly once. Schmitt inputs are the chapter\'s cure for switch bounce and RC-shaped signals, priced properly in Lesson 6 and Calculator 5. Ordinary (non-Schmitt) inputs must be fed edges inside their datasheet rise/fall limits — a rule the debounce flagship obeys by construction.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-log-01-noise-margins',
        title: 'Noise Margins (Both States, Worst-Case Levels)',
        latex: 'NM_H = V_{OH(min)} - V_{IH(min)}, \\qquad NM_L = V_{IL(max)} - V_{OL(max)}',
        plainText: 'HIGH margin = worst driver HIGH minus receiver HIGH threshold; LOW margin = receiver LOW threshold minus worst driver LOW. Both must be positive; the smaller governs.',
        variables: [
          { symbol: 'V_{OH(min)}, V_{OL(max)}', name: 'Guaranteed Output Levels', unit: 'V', description: 'Driver promises, at its rated output current and the stated supply/temperature corner' },
          { symbol: 'V_{IH(min)}, V_{IL(max)}', name: 'Guaranteed Input Thresholds', unit: 'V', description: 'Receiver promises: at/above VIH reads HIGH, at/below VIL reads LOW, between them nothing is promised' },
        ],
        engineeringNotes: 'All four values from the same corner of the two exact datasheets. CMOS thresholds scale with VCC; TTL thresholds do not — mixing the two systems is Lesson 7\'s signature fault.',
        operatingAssumptions: ['DC (static) levels.', 'Driver loaded at the current its VOH/VOL figures are specified at.'],
        linkedCalculatorId: 'calc-log-01-noise-margins',
      },
      {
        id: 'eq-log-02-hysteresis',
        title: 'Schmitt Hysteresis Window',
        latex: 'V_{HYS} = V_{T+} - V_{T-}',
        plainText: 'A Schmitt input switches HIGH-going at VT+ and LOW-going at VT−; the gap between them is noise/slow-edge immunity bought by design',
        variables: [
          { symbol: 'V_{T+}, V_{T-}', name: 'Schmitt Thresholds (rising / falling)', unit: 'V', description: 'Datasheet values at the operating VCC — fractions of VCC class for 74HC14-class parts' },
        ],
        engineeringNotes: 'Hysteresis is what lets an RC ramp (Lesson 6) become one clean edge: the ramp crosses VT+ once, and bounce-sized wiggles cannot re-cross VT−.',
        operatingAssumptions: ['Schmitt-trigger input type only — ordinary inputs have no specified hysteresis window.'],
        linkedCalculatorId: 'calc-log-05-rc-debounce-schmitt',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-log-01-ls-margins',
        title: '74LS-to-74LS Margins, and the 74LS-to-74HC Verdict',
        scenario: 'Entered datasheet class values at 5 V. 74LS driver: VOH(min) 2.7 V, VOL(max) 0.5 V. 74LS receiver: VIH(min) 2.0 V, VIL(max) 0.8 V. Then the same driver into a plain 74HC receiver: VIH(min) 3.5 V class, VIL(max) 1.5 V class. Compute both margin pairs.',
        givenParameters: [
          { symbol: 'V_{OH}, V_{OL}', value: '2.7 V, 0.5 V', unit: '—', description: '74LS guaranteed output levels (family class values)' },
          { symbol: 'V_{IH}, V_{IL}', value: 'LS: 2.0 V, 0.8 V · HC: 3.5 V, 1.5 V class', unit: '—', description: 'Receiver guaranteed thresholds for the two pairings' },
        ],
        targetQuantity: 'NMH and NML for LS→LS and for LS→HC',
        steps: [
          { stepNumber: 1, label: 'LS driving LS (the family pairing TTL was designed for)', formulaLatex: 'NM_H = 2.7 - 2.0, \\qquad NM_L = 0.8 - 0.5', substitutionLatex: 'NM_H = 0.7\\,\\text{V}, \\qquad NM_L = 0.3\\,\\text{V}', result: 'NMH = 0.7 V, NML = 0.3 V — compatible; LOW side governs at 0.3 V', explanation: 'Calculator 1 reproduces this exactly. The modest 0.3 V LOW margin is why TTL systems care about ground integrity: a few hundred millivolts of ground shift consumes it entirely.' },
          { stepNumber: 2, label: 'LS driving plain HC (the trap pairing)', formulaLatex: 'NM_H = 2.7 - 3.5, \\qquad NM_L = 1.5 - 0.5', substitutionLatex: 'NM_H = -0.8\\,\\text{V}, \\qquad NM_L = +1.0\\,\\text{V}', result: 'NMH = −0.8 V — NOT GUARANTEED (LOW direction is fine, which hides the fault)', explanation: 'A negative margin means in-spec parts can fail together. Cure: HCT receiver (VIH 2.0 V class restores NMH = +0.7 V), a pull-up, or a translator — Lesson 7, FM-4.' },
        ],
        finalAnswer: 'LS→LS: NMH 0.7 V, NML 0.3 V (pass, LOW governs) | LS→HC: NMH −0.8 V (fail), NML +1.0 V',
        engineeringConclusion: 'Compatibility is arithmetic on guaranteed levels, not a bench impression. "It worked on my prototype" is a statement about those samples at that temperature — the margins are the statement about every sample.',
      },
    ],
    diagramIds: ['diag-log-01-logic-levels-noise-margins'],
    calculatorIds: ['calc-log-01-noise-margins'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['VOH(min) / VOL(max) at rated IOH/IOL', 'VIH(min) / VIL(max)', 'Schmitt VT+ / VT− (where fitted)'],
    commonMistakes: [
      'Computing margins from typical levels or from different supply corners of the two datasheets.',
      'Quoting only the HIGH margin: the smaller of the two governs, and for TTL it is the LOW margin (0.3 V).',
      'Assuming 5 V logic is 5 V logic: LS→HC at the same supply has a negative HIGH margin.',
      'Parking a signal mid-zone (floating input, very slow edge into a plain input) and being surprised by heat, oscillation or double clocks.',
    ],
    benchMeasurementTips: [
      'Measure a real HIGH under load, not open-circuit: a TTL/CMOS output idling at the rail tells you nothing about VOH at its rated current — load it (resistor to ground for HIGH, to VCC for LOW) and compare with the datasheet corner.',
      'Find a receiver\'s actual threshold on the bench: drive the input from a slow ramp (function generator, 1 Hz triangle) and note where the output flips, rising and falling. Compare the two readings — the gap on a Schmitt part is its hysteresis, measured.',
    ],
    mentorPromptSuggestions: [
      'Give me four datasheet levels for a driver/receiver pair and make me compute both noise margins and the verdict before you reveal the answer.',
      'My 5 V board mixes 74LS and 74HC. Ask me which direction each net runs and audit every pairing with me.',
    ],
  },
  {
    id: 'comp-log-lesson-02',
    chapterId: 'comp-ch-08-logic-digital',
    categoryId: 'comp-cat-08-logic-digital-ics',
    lessonNumber: 2,
    title: 'Families, Packages & Pin Identification: 74-Series DIP Conventions, 4000-Series, and the Power-Pin Rule',
    subtitle: 'Pin identification taught by drawings: DIP-14 74HC00 quad NAND with its full pinout, DIP-16 74HC595 shift register with its full pinout, the DIP power-pin convention (last pin = VCC, halfway pin = GND) — and the rule that exceptions exist, so every part is checked',
    estimatedMinutes: 32,
    difficulty: 'Foundation',
    deviceClassificationsCovered: ['active-semiconductor'],
    canonicalSectionNumbers: [3, 5],
    learningObjectives: [
      'Identify every pin of the 74HC00 in DIP-14 (quad 2-input NAND) and of the 74HC595 in DIP-16 (8-bit shift register with output latch) from the standard datasheet layouts, and state the DIP numbering ritual (pin 1 at the notch/dot, anti-clockwise).',
      'State the classic DIP power convention — GND on pin 7 of a 14-pin / pin 8 of a 16-pin package, VCC on pin 14 / pin 16 — and immediately state its limit: it is a CONVENTION of the 74/4000 families, not a law; named exceptions exist and the exact datasheet governs.',
      'Distinguish the family landscape by supply and threshold system: 74LS (5 V TTL), 74HC (2–6 V CMOS), 74HCT (5 V, TTL thresholds), CD4000 (3–18 V class CMOS).',
      'Run the pre-power pin audit: notch orientation, power pins by continuity to the rails, and no input left floating (Lesson 7 preview).',
    ],
    prerequisiteLessonIds: ['comp-log-lesson-01'],
    nextLessonId: 'comp-log-lesson-03',
    tags: ['74HC00 pinout', '74HC595 pinout', 'DIP-14', 'DIP-16', 'pin identification', '74 series', '4000 series', 'CD4000', '74HCT', 'power pins'],
    sections: [
      {
        id: 'log-l02-s1',
        heading: '1. The DIP Ritual and the Power-Pin Convention (Section 3)',
        bodyParagraphs: [
          'Dual in-line packages are read the same way everywhere in this library: hold the package with the notch (or pin-1 dot) at the TOP; pin 1 is top-left; numbers run DOWN the left side and back UP the right side (anti-clockwise). In the classic 74-series and 4000-series DIP layouts the power pins follow a strong convention: GROUND is the last pin of the left column (pin 7 on DIP-14, pin 8 on DIP-16) and VCC is the last pin of the right column (pin 14 on DIP-14, pin 16 on DIP-16) — diagonally opposite corners, a layout born of early PCB power-routing practice.',
          'THE EXCEPTIONS RULE: the convention is a starting hypothesis, never a substitute for the datasheet. Counter-examples are real and common outside the classic families — and even inside them, individual parts depart (some 4000-series parts place power differently, and many non-logic DIP ICs — op-amps, timers, drivers — follow entirely different maps: the NE555 DIP-8 of Lesson 4 is GND pin 1 / VCC pin 8, not the halfway/last pattern). The professional habit, as with every pin claim in this library: say the expected map, then verify it against the exact part\'s datasheet pin diagram before power. Diagram 2 draws the convention panel with that rule printed on it.',
        ],
        keyBullets: [
          'DIP-14: GND pin 7, VCC pin 14. DIP-16: GND pin 8, VCC pin 16. DIP-8 74-series: GND pin 4, VCC pin 8 (same halfway/last pattern).',
          'NE555 DIP-8 breaks the pattern (GND 1, VCC 8) — proof that the convention is family practice, not physics.',
          'SOIC/SMD versions keep the same pin NUMBERS as their DIP equivalents for a given part — the map travels with the part number, the view changes (top view, pin 1 at the dot).',
        ],
      },
      {
        id: 'log-l02-s2',
        heading: '2. PIN IDENTIFICATION I: 74HC00 DIP-14, Full Pinout',
        bodyParagraphs: [
          '74HC00 — quad 2-input NAND, DIP-14, top view, notch up. Left side, top to bottom: pin 1 = 1A (gate 1 input A), pin 2 = 1B, pin 3 = 1Y (gate 1 output), pin 4 = 2A, pin 5 = 2B, pin 6 = 2Y, pin 7 = GND. Right side, bottom to top: pin 8 = 3Y, pin 9 = 3B, pin 10 = 3A, pin 11 = 4Y, pin 12 = 4B, pin 13 = 4A, pin 14 = VCC. Note the pattern shared by most quad-gate DIP-14s: gates 1 and 2 read down the left, gates 3 and 4 read up the right with their pin order mirrored (outputs and inputs swap ends) — which is exactly why "the pinout I remember from the 7408" is a starting guess for a 7400-class part, and why the exact function table is still opened for the fitted part.',
          'Unused gates are not free: every unused CMOS INPUT must be tied to a defined level (VCC or GND, directly or via a resistor) — an unused NAND with floating inputs is Lesson 7\'s first failure mode living inside a working board. Unused outputs are left open.',
        ],
        engineeringCallout: { type: 'safety-warning', title: 'Check Every Part — Exceptions Exist', text: 'Power-pin convention (7/14, 8/16) plus a remembered gate layout will get most 74-series DIPs right — and will eventually burn a board on the exception. The audit is cheap: notch orientation, datasheet pin diagram open, continuity from the labelled GND pin to the ground pour, then power.' },
      },
      {
        id: 'log-l02-s3',
        heading: '3. PIN IDENTIFICATION II: 74HC595 DIP-16, Full Pinout — and the Families in One View',
        bodyParagraphs: [
          '74HC595 — 8-bit serial-in shift register with output latch and tri-state outputs, DIP-16, top view. Left side, top to bottom: pin 1 = Q1, pin 2 = Q2, pin 3 = Q3, pin 4 = Q4, pin 5 = Q5, pin 6 = Q6, pin 7 = Q7, pin 8 = GND. Right side, bottom to top: pin 9 = Q7S (serial out, the cascade pin — "Q7 serial"), pin 10 = SRCLR (shift-register clear, active LOW), pin 11 = SRCLK (shift clock, rising edge), pin 12 = RCLK (latch/register clock, rising edge), pin 13 = OE (output enable, active LOW), pin 14 = SER (serial data in), pin 15 = Q0, pin 16 = VCC. The one pin every beginner misplaces is Q0: it sits at pin 15, on the right side next to VCC, NOT in sequence after Q7 — the outputs run Q1–Q7 down the left and Q0 alone on the right. Lesson 6 drives LEDs from this exact map.',
          'The family shelf, in one paragraph (Lesson 4 and the comparison table go deeper): 74LS is bipolar TTL — 5 V only class supply, fixed TTL thresholds, mA-class input currents, fast for its era and hungry. 74HC is CMOS — 2–6 V supply, thresholds as fractions of VCC, µA-class static input currents, the modern default for 5 V and below glue logic. 74HCT is 74HC with TTL-shifted input thresholds, built to receive TTL/LS outputs at 5 V (Lesson 1\'s cure as a family). CD4000-series is the older, slower, very-wide-supply CMOS family (3–18 V class) — still unmatched where logic must live on a 12 V rail. Same function numbers often exist across families (a 7400 NAND exists as LS, HC, HCT and 4000-series equivalents under their own numbering) — function is portable, levels and currents are NOT (Lesson 5).',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-log-03-pin-maps',
        title: 'The Two Anchor Pin Maps (Identification Reference, DIP Top View, Notch Up)',
        latex: '\\text{74HC00: } 1A{=}1,\\; 1B{=}2,\\; 1Y{=}3,\\; 2A{=}4,\\; 2B{=}5,\\; 2Y{=}6,\\; GND{=}7,\\; 3Y{=}8,\\; 3B{=}9,\\; 3A{=}10,\\; 4Y{=}11,\\; 4B{=}12,\\; 4A{=}13,\\; V_{CC}{=}14',
        plainText: '74HC00 DIP-14: pins as listed, GND 7, VCC 14 · 74HC595 DIP-16: Q1–Q7 = pins 1–7, GND 8, Q7S 9, SRCLR 10, SRCLK 11, RCLK 12, OE 13, SER 14, Q0 15, VCC 16 · NE555 DIP-8: GND 1, TRIG 2, OUT 3, RESET 4, CTRL 5, THRES 6, DISCH 7, VCC 8',
        variables: [
          { symbol: 'Q7S', name: '74HC595 Serial Output (pin 9)', unit: '—', description: 'The Q7 stage output brought out for cascading to the next register\'s SER pin' },
          { symbol: 'SRCLR, OE', name: 'Active-Low Controls (595 pins 10, 13)', unit: '—', description: 'The overbar functions: clear and output-enable act when LOW — tie them deliberately, never float them' },
        ],
        engineeringNotes: 'Maps are for the named parts in DIP, top view, from the standard manufacturer datasheets. SMD packages keep the numbering; other families/functions must be verified per part — the exceptions rule of this lesson.',
        operatingAssumptions: ['DIP top view, notch/dot marking pin 1, numbering anti-clockwise.'],
      },
    ],
    workedCalculations: [
      {
        id: 'wc-log-02-socket-audit',
        title: 'Pre-Power Socket Audit: a 74HC595 Board Proved Before First Power',
        scenario: 'A DIP-16 socket is wired for a 74HC595 on a 5 V board. State the four DMM/continuity checks that must pass with the IC REMOVED, and what each failure means. (No arithmetic hides here — identification IS the calculation of this lesson.)',
        givenParameters: [
          { symbol: 'V_{CC}', value: '5', unit: 'V', description: 'Board rail the socket must present at pin 16, with pin 8 at ground' },
          { symbol: 'Q_0', value: 'Pin 15', unit: '—', description: 'The pin this audit exists to catch: Q0 is NOT pin 8 or in the left-side sequence' },
        ],
        targetQuantity: 'Four passing checks before the IC is inserted and power applied',
        steps: [
          { stepNumber: 1, label: 'Power-pin proof (pins 8 and 16)', formulaLatex: '\\text{pin } 8 \\leftrightarrow GND\\; pour: \\approx 0\\,\\Omega, \\qquad \\text{pin } 16 \\leftrightarrow V_{CC}\\; rail: \\approx 0\\,\\Omega', substitutionLatex: '\\text{reversed or absent} \\Rightarrow \\text{the convention was assumed, not verified}', result: 'Pin 8 = ground pour, pin 16 = VCC rail, both near 0 Ω', explanation: 'This is the halfway/last convention VERIFIED rather than trusted. A socket wired from a mirrored (bottom) view fails here — before it can fail with the IC in.' },
          { stepNumber: 2, label: 'Control-pin and Q0 proof (pins 10, 13, 15)', formulaLatex: '\\text{SRCLR (10) and OE (13): tied to a DEFINED net}, \\qquad Q_0 = \\text{pin } 15', substitutionLatex: '\\text{floating control} \\Rightarrow \\text{Lesson 7 failure at first power}', result: 'SRCLR pulled HIGH (inactive), OE pulled LOW or driven (outputs enabled deliberately), LED/load net for Q0 lands on pin 15', explanation: 'Active-low controls left floating drift into their active state or oscillate. And the board\'s "first LED" net must reach pin 15: wiring it to the left-side sequence is the classic 595 off-by-one that shifts every displayed bit.' },
        ],
        finalAnswer: 'Pin 8→GND ≈ 0 Ω · pin 16→VCC ≈ 0 Ω · SRCLR/OE on defined nets · Q0 net on pin 15 — all four pass = insert IC and power',
        engineeringConclusion: 'Pin identification is a measurement procedure: convention as hypothesis, datasheet as authority, DMM as proof, then power — the same ritual as Chapters 5–7 and 9, applied to logic.',
      },
    ],
    diagramIds: ['diag-log-02-packages-pin-identification'],
    calculatorIds: ['calc-log-01-noise-margins'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Pin configuration diagram (per exact part)', 'Function table (incl. active-low controls)', 'Recommended operating VCC range per family'],
    commonMistakes: [
      'Wiring Q0 of a 74HC595 into the left-side sequence: Q0 is pin 15, beside VCC — every bit displays shifted.',
      'Trusting the 7/14 or 8/16 power convention on a part outside the classic families (the NE555 alone disproves it as a law).',
      'Leaving unused gate inputs or the 595\'s SRCLR/OE floating "because they are not used" — CMOS inputs are always used by physics (Lesson 7).',
      'Reading a DIP from the bottom (solder side) without mirroring the numbering — the socket audit catches it, memory does not.',
    ],
    benchMeasurementTips: [
      'Identify an unmarked DIP-14 logic IC in a dead board from its power pins first (7 = GND pour, 14 = VCC rail by continuity), then probe input/output behaviour against candidate function tables — power pins narrow the family, behaviour names the part.',
      'After inserting any DIP, before power: DMM resistance VCC-to-GND at the socket should NOT be a near-short (a reversed IC often presents one). Then power current-limited and confirm the package stays cool with all inputs defined.',
    ],
    mentorPromptSuggestions: [
      'Quiz me pin-by-pin on the 74HC00 and 74HC595 DIP layouts — I name the function, you correct me, and include the power pins and Q0.',
      'I wired a 595 and every LED is shifted by one position. Walk me through the pin audit that finds it.',
    ],
  },
  {
    id: 'comp-log-lesson-03',
    chapterId: 'comp-ch-08-logic-digital',
    categoryId: 'comp-cat-08-logic-digital-ics',
    lessonNumber: 3,
    title: 'The Mathematical Model: Noise-Margin Arithmetic, Fanout & Drive Budgets, Timing Budgets, and Open-Drain Pull-Up Bounds',
    subtitle: 'Four budgets run all of digital design: levels (margins), currents (fanout per state plus the package total), time (sum of tpd maxima plus setup against the clock period), and the open-drain window Rp(min) from VOL/IOL against Rp(max) from rise time and bus capacitance',
    estimatedMinutes: 36,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['active-semiconductor'],
    canonicalSectionNumbers: [4, 9, 10],
    learningObjectives: [
      'Compute fanout separately for the HIGH and LOW states (IOH/IIH and IOL/IIL) and explain why TTL-era fanout is LOW-state limited while CMOS fanout is usually a timing (capacitance) limit instead.',
      'Extend a per-pin drive budget into a PACKAGE budget: outputs switching together multiply into the datasheet package/GND total — the check that LED-driving shift registers live or die by.',
      'Build a propagation-delay path budget: sum of stage tpd(MAX) + receiver setup + skew margin vs clock period, reporting slack and fmax.',
      'Derive both open-drain pull-up bounds and show when no valid window exists — and the three engineering escapes when it does not.',
    ],
    prerequisiteLessonIds: ['comp-log-lesson-02'],
    nextLessonId: 'comp-log-lesson-04',
    tags: ['fanout', 'drive budget', 'propagation delay', 'timing budget', 'open drain', 'pull-up resistor', 'I2C pull-up', 'slack', 'package current'],
    sections: [
      {
        id: 'log-l03-s1',
        heading: '1. Current Budgets: Fanout Is Two Numbers, Then a Package Number',
        bodyParagraphs: [
          'FANOUT answers "how many inputs may one output drive?" — separately per state, because the currents differ. HIGH: the driver sources IOH, each load draws IIH, fanout(H) = floor(IOH/IIH). LOW: the driver sinks IOL, each TTL-class load pushes IIL out of its input toward the driver, fanout(L) = floor(IOL/IIL). With the classic published 74LS figures (IOH 0.4 mA, IOL 8 mA; IIH 20 µA, IIL 0.4 mA): fanout(H) = 0.4/0.02 = 20, fanout(L) = 8/0.4 = 20 — the famous LS→LS fanout of 20, balanced by design. Drive HC loads from an LS output and the DC fanout explodes (HC IIH/IIL are µA class) — but Lesson 1 already showed that pairing fails on LEVELS, which is the standing lesson of this chapter: every budget must pass, not just the one you computed.',
          'CMOS-to-CMOS DC fanout is so large it stops being the limit; the real CMOS limit is dynamic — each input adds capacitance (CIN, pF class, Lesson 5), and charging the total capacitance through the output\'s drive strength sets the edge rate and the delay. The budget that still bites in CMOS is the PACKAGE budget: N outputs switching or sinking together multiply their currents into the package total / GND-pin limit in the datasheet (absolute-maximum and recommended sections both speak to it). Calculator 2 runs both layers: per-state fanout, then fitted loads × outputs vs the entered package limit. Lesson 6\'s 74HC595 LED design is this budget with light coming out.',
        ],
        engineeringCallout: { type: 'design-rule', title: 'Recommended vs Absolute-Maximum Is a Budget Line, Not Fine Print', text: 'Per-pin ±4 mA class is the 74HC RECOMMENDED continuous operating figure at 5 V class conditions; ±25 mA per pin is an ABSOLUTE MAXIMUM — a stress rating, not a design value (exact figures per the exact datasheet). Designs live inside recommended limits with margin; absolute maxima mark where damage begins, not where engineering ends.' },
      },
      {
        id: 'log-l03-s2',
        heading: '2. Time Budgets: the Relay Race Against the Clock',
        bodyParagraphs: [
          'In a synchronous path, data launched by one register must cross every logic stage and arrive at the next register\'s input a SETUP time before the next clock edge — with clock skew and uncertainty reserved on top. The budget is pure addition of MAXIMA: T(required) = Σ tpd(max, each stage) + tsu + t(skew margin), and SLACK = T(clock) − T(required). Negative slack is not a marginal design; it is a design that fails on paper. Calculator 4\'s anchor path (stages 12 + 15 + 9 + 20 ns = 56 ns, setup 10 ns, skew margin 0 for the hand example) requires 66 ns: at a 100 ns period (10 MHz) slack is +34 ns, and the fastest honest clock is 1/66 ns ≈ 15.15 MHz. Two disciplines make this budget real: use tpd MAXIMA at the actual supply/load corner (typicals run roughly half of maxima class — a typicals budget is fiction), and count EVERY stage, including the buffer someone added last week.',
          'The OPEN-DRAIN budget closes the lesson. An open-drain driver only pulls down; the pull-up resistor must be small enough that the driver can hold VOL while sinking (VCC − VOL)/Rp — giving Rp(min) = (VCC − VOL(max))/IOL(max) — and large... no: SMALL enough the other way that the bus capacitance recharges within the rise-time budget, tr = 0.8473·Rp·Cb, giving Rp(max) = tr(max)/(0.8473·Cb). A valid design needs Rp(min) ≤ Rp ≤ Rp(max). The anchor (Calculator 3): VCC 3.3 V, VOL(max) 0.4 V, IOL 3 mA → Rp(min) = 2.9/0.003 ≈ 967 Ω; Cb 100 pF, tr(max) 1000 ns → Rp(max) ≈ 11.8 kΩ. A 4.7 kΩ choice sits inside, with a real rise time of ≈ 398 ns and a LOW-state current of ≈ 0.62 mA. When the window is EMPTY (Rp(min) > Rp(max)) the escapes are: cut bus capacitance, slow the bus mode (bigger tr budget), or buffer/repeat the bus — in that order of usual cost.',
        ],
      },
      {
        id: 'log-l03-s3',
        heading: '3. One Model, Four Verdicts',
        bodyParagraphs: [
          'The worked calculation runs the fanout and package layers together, because that pairing is where real boards fail: a net can pass its fanout and a package can still be over its total when all its outputs work at once. Keep the chapter\'s pattern for every budget in this lesson: formula, substitution with the entered datasheet figures, verdict, and the corner the verdict belongs to.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-log-04-fanout',
        title: 'Fanout in Both States, and the Package Total',
        latex: 'N_H = \\left\\lfloor \\frac{I_{OH}}{I_{IH}} \\right\\rfloor, \\qquad N_L = \\left\\lfloor \\frac{I_{OL}}{I_{IL}} \\right\\rfloor, \\qquad I_{pkg} = N_{fitted} \\cdot I_{IL} \\cdot N_{outputs}',
        plainText: 'HIGH fanout from source currents, LOW fanout from sink currents, usable fanout = the smaller; package total = fitted loads x per-load LOW current x outputs switching together, against the datasheet package limit',
        variables: [
          { symbol: 'I_{OH}, I_{OL}', name: 'Driver Output Currents (source / sink)', unit: 'mA', description: 'At the guaranteed VOH/VOL operating point — not the short-circuit or absolute-maximum figures' },
          { symbol: 'I_{IH}, I_{IL}', name: 'Load Input Currents (HIGH / LOW state)', unit: 'mA', description: 'Worst-case per input; TTL class: IIH tens of µA, IIL hundreds of µA; CMOS class: µA leakage — but pF of capacitance each' },
        ],
        engineeringNotes: 'Currents entered as positive magnitudes. The package limit is the exact part\'s total (through VCC/GND pins or summed outputs) from its datasheet — 74HC595 LED work in Lesson 6 depends on it.',
        operatingAssumptions: ['DC steady state per state.', 'All outputs in the package check switch/sink simultaneously (the worst instant).'],
        linkedCalculatorId: 'calc-log-02-fanout-drive',
      },
      {
        id: 'eq-log-05-timing-pullup',
        title: 'Timing Budget and Open-Drain Pull-Up Window',
        latex: 'T_{req} = \\sum t_{pd(max)} + t_{su} + t_{skew}, \\qquad R_{P(min)} = \\frac{V_{CC} - V_{OL(max)}}{I_{OL(max)}}, \\qquad R_{P(max)} = \\frac{t_{r(max)}}{0.8473 \\cdot C_b}',
        plainText: 'Required period = summed delay maxima + setup + skew margin (slack = period − required) · pull-up window: lower bound from the driver holding VOL, upper bound from recharging the bus capacitance inside the rise-time budget (I2C 30–70% factor 0.8473)',
        variables: [
          { symbol: 't_{pd(max)}', name: 'Stage Propagation Delay, Maximum', unit: 'ns', description: 'At the actual VCC, temperature and load capacitance corner — never the typical' },
          { symbol: 'C_b', name: 'Total Bus Capacitance', unit: 'pF', description: 'Pins + traces + connectors on the open-drain net' },
        ],
        engineeringNotes: 'The pull-up method mirrors the syllabus Folder 09 I2C lesson. If Rp(min) > Rp(max) no resistor exists: cut Cb, relax tr (slower mode), or buffer the bus.',
        operatingAssumptions: ['Timing: single-clock synchronous path, worst-case maxima.', 'Pull-up: lumped capacitance, I2C threshold definition.'],
        linkedCalculatorId: 'calc-log-04-delay-budget',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-log-03-fanout-package',
        title: '74LS Fanout = 20 — and the Package Check That Follows It',
        scenario: 'Entered family class figures: an LS driver with IOH 0.4 mA, IOL 8 mA drives LS loads with IIH 0.02 mA, IIL 0.4 mA. Part A: both fanouts. Part B: a package uses 4 outputs, each fitted with 10 loads; check the LOW-state package total against an entered package limit of 100 mA (ILLUSTRATIVE entered limit — the exact part\'s datasheet total governs a real design).',
        givenParameters: [
          { symbol: 'I_{OH}, I_{OL}', value: '0.4 mA, 8 mA', unit: '—', description: '74LS-class driver guaranteed output currents' },
          { symbol: 'I_{IH}, I_{IL}', value: '0.02 mA, 0.4 mA', unit: '—', description: '74LS-class load input currents' },
        ],
        targetQuantity: 'Fanout(H), fanout(L), usable fanout, package total and verdict',
        steps: [
          { stepNumber: 1, label: 'Part A — fanout in both states', formulaLatex: 'N_H = \\frac{0.4}{0.02}, \\qquad N_L = \\frac{8}{0.4}', substitutionLatex: 'N_H = 20, \\qquad N_L = 20', result: 'Fanout = 20 in both states (the classic LS→LS figure)', explanation: 'Calculator 2 reproduces this. The balance is deliberate family design; other pairings limit in one state only, which the limiting-state output names.' },
          { stepNumber: 2, label: 'Part B — package total with 4 outputs x 10 loads fitted', formulaLatex: 'I_{pkg} = N_{fitted} \\cdot I_{IL} \\cdot N_{outputs} = 10 \\times 0.4\\,\\text{mA} \\times 4', substitutionLatex: 'I_{pkg} = 16\\,\\text{mA}', result: '16 mA total — within the entered 100 mA package limit (pass)', explanation: 'Each output sinks only 4 mA of its 8 mA capability (10 of 20 fanout used), and the package total stays comfortable. The same arithmetic with LED loads instead of logic inputs is Lesson 6 — where the package total, not the per-pin figure, delivers the verdict.' },
        ],
        finalAnswer: 'Fanout(H) = 20, fanout(L) = 20, usable 20 | Package: 4 mA/output, 16 mA total vs 100 mA entered limit — pass',
        engineeringConclusion: 'A drive budget has three lines — HIGH, LOW, and PACKAGE — and the design passes only when all three do, at the worst corner, with recommended (not absolute-maximum) figures.',
      },
    ],
    diagramIds: ['diag-log-03-mathematical-model'],
    calculatorIds: ['calc-log-02-fanout-drive', 'calc-log-03-open-drain-pullup', 'calc-log-04-delay-budget'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['IOH / IOL at guaranteed levels', 'IIH / IIL maxima', 'tpd(max) at stated CL and VCC', 'Package total current limits'],
    commonMistakes: [
      'Quoting one fanout number: the two states limit separately, and the package total limits after both.',
      'Budgeting timing with typical tpd: maxima at the real corner are commonly ~2x class the typicals.',
      'Sizing an open-drain pull-up by folklore ("4.7 kΩ always works") instead of the two bounds — it works exactly when it lands inside the window for THIS bus capacitance and speed.',
      'Designing LED or relay loads to absolute-maximum pin currents: recommended operating currents are the design ceiling.',
    ],
    benchMeasurementTips: [
      'Measure VOL under the real fitted load: a LOW output sitting well above its VOL(max) corner figure is a fanout/package overload announcing itself before any logic misbehaves.',
      'Scope the longest path at the receiving register: clock-to-data-valid time on the bench (at room temperature, one sample) should sit visibly inside the paper budget built from maxima — if the bench typical already eats the budget, the corner will fail.',
    ],
    mentorPromptSuggestions: [
      'Give me a driver and a load family and make me produce all three drive-budget lines (HIGH, LOW, package) with verdicts.',
      'My I2C bus grew to 300 pF. Recompute my pull-up window with me and tell me which escape applies if it closes.',
    ],
  },
  {
    id: 'comp-log-lesson-04',
    chapterId: 'comp-ch-08-logic-digital',
    categoryId: 'comp-cat-08-logic-digital-ics',
    lessonNumber: 4,
    title: 'Types & Variants: Gates, Latches & Flip-Flops, Counters, Shift Registers, Multiplexers, Bus Drivers — and the 555 as a Digital-Adjacent Timer',
    subtitle: 'The functional shelf of digital building blocks: what each class computes, its truth-table or state behaviour in one view, its canonical 74-series exemplars, and where the NE555 (GND 1, TRIG 2, OUT 3, RESET 4, CTRL 5, THRES 6, DISCH 7, VCC 8) belongs — with its RC timing treated in the Capacitors chapter and cross-referenced, not duplicated',
    estimatedMinutes: 32,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['active-semiconductor'],
    canonicalSectionNumbers: [5, 6],
    learningObjectives: [
      'Classify the combinational shelf (gates, multiplexers/demultiplexers, encoders/decoders, bus buffers/transceivers) vs the sequential shelf (latches, flip-flops, counters, shift registers) by one test: does the output depend on history?',
      'State the working behaviour of a D flip-flop, a ripple vs synchronous counter, and a shift register (74HC595 pattern: shift on SRCLK, present on RCLK) in one sentence each, including the active-low control discipline.',
      'Explain tri-state outputs and why exactly one driver may be enabled on a bus at a time.',
      'Place the NE555 correctly: a timer/threshold device (analogue RC timing, digital output) whose full RC treatment lives in the Capacitors chapter — and identify its DIP-8 pins without applying the logic power-pin convention.',
    ],
    prerequisiteLessonIds: ['comp-log-lesson-03'],
    nextLessonId: 'comp-log-lesson-05',
    tags: ['gates', 'flip-flop', 'latch', 'counter', 'shift register', 'multiplexer', 'tri-state', 'bus driver', '555 timer', 'NE555 pinout', '74HC595'],
    sections: [
      {
        id: 'log-l04-s1',
        heading: '1. Combinational: Output = Function of Present Inputs (Section 5)',
        bodyParagraphs: [
          'GATES (7400 NAND, 7402 NOR, 7404 NOT, 7408 AND, 7432 OR, 7486 XOR — function numbers shared across families) are the atoms: NAND and NOR are each functionally complete (any logic function can be built from either alone). MULTIPLEXERS (74157 quad 2:1, 74151 8:1) route one of several inputs to an output under select lines — a data selector, and incidentally a compact way to implement truth tables. DECODERS (74138 3-to-8, active-low outputs) turn a binary code into one active line — chip-select generation is their day job. BUS BUFFERS & TRANSCEIVERS (74244 octal buffer, 74245 bidirectional transceiver) contribute DRIVE and ISOLATION rather than logic: more current, and tri-state outputs that can let go of the bus entirely.',
          'TRI-STATE discipline is the combinational shelf\'s one safety law: a tri-stated output is (ideally) disconnected, so several drivers may share a bus ONLY if the enable logic guarantees exactly one is active at any instant — including during enable/disable transitions. Two push-pull (totem-pole) outputs fighting on one net is not a logic state; it is a current fault (Lesson 7). Open-drain outputs (Lesson 3) are the alternative bus discipline: many drivers may pull down, only the resistor pulls up, and wired-AND behaviour falls out for free.',
        ],
        keyBullets: [
          'Combinational test: same inputs → same outputs, always. Any dependence on the past means sequential elements are involved.',
          'IEEE distinctive-shape symbols (as drawn in Diagram 4 and used across this app) draw the function: AND/OR shapes, XOR curved input, triangle buffers, edge marks on clocked devices.',
        ],
      },
      {
        id: 'log-l04-s2',
        heading: '2. Sequential: Latches, Flip-Flops, Counters, Shift Registers',
        bodyParagraphs: [
          'A LATCH (74373 octal, transparent while its enable is active) follows its input while enabled and holds when the enable closes. A FLIP-FLOP (7474 dual D, 74112 JK class) samples its input only at the active CLOCK EDGE and holds between edges — edge-triggering is what makes synchronous design (Lesson 3\'s budget) possible. COUNTERS divide and sequence: ripple counters (7493 class) clock each stage from the previous one (simple, but outputs skew stage by stage), synchronous counters (74161/74163 class) clock all stages together and decode cleanly. SHIFT REGISTERS move data serially: the 74HC595 pattern separates SHIFTING (SRCLK edges move SER through the stages, Q7S cascades onward) from PRESENTING (an RCLK edge copies the shift register into the output latch), so outputs never ripple while new data loads — the reason it owns LED and display driving (Lesson 6).',
          'Controls on sequential parts obey the chapter\'s discipline: asynchronous CLEAR/PRESET act immediately (level, usually active-low), synchronous controls act at edges, and EVERY control pin is tied or driven deliberately. A floating SRCLR on a 595 or a floating clear on a counter is a random-reset generator (Lesson 7).',
        ],
      },
      {
        id: 'log-l04-s3',
        heading: '3. The 555: Digital-Adjacent, Pinout by Datasheet, Timing by Cross-Reference',
        bodyParagraphs: [
          'The NE555 sits on this shelf as an honoured guest: its inputs are analogue thresholds (TRIG at 1/3 VCC, THRES at 2/3 VCC), its timing is an RC charge between those thresholds, and its OUT pin is a clean digital signal — a timer is an analogue-to-digital state machine in an 8-pin can. Its DIP-8 pinout, from the standard datasheet: pin 1 GND, pin 2 TRIG, pin 3 OUT, pin 4 RESET (active low), pin 5 CTRL (control voltage — decouple it, typically 10 nF class to ground, per the datasheet applications), pin 6 THRES, pin 7 DISCH (the discharge transistor\'s open-collector pin), pin 8 VCC. Note again: GND is pin 1, NOT the halfway pin — Lesson 2\'s exceptions rule in its most famous form.',
          'This chapter deliberately does NOT re-derive 555 astable/monostable timing: the RC exponential work — including the 555 as a capacitor-timing application — is treated in full in the Capacitors chapter (its 555 timer diagram and RC calculators), and the honest move is to cross-reference it. What belongs HERE is the digital framing: OUT is a logic output with family-typical drive questions (a bipolar NE555 sources/sinks far more than a CMOS 555 variant — check the exact part), RESET is an active-low digital control that must never float, and DISCH is an open-collector-style pin that is not a logic output at all.',
        ],
        engineeringCallout: { type: 'classification-boundary', title: 'Cross-Reference, Not Duplication', text: '555 period/frequency mathematics (the ln-based charge between 1/3 and 2/3 VCC, the familiar 1.44/((RA + 2RB)·C) astable result) lives in the Capacitors chapter with the RC theory it belongs to. This chapter owns the 555\'s pin identity, its threshold-machine behaviour, and its output/control discipline as a digital-adjacent device.' },
      },
    ],
    equations: [
      {
        id: 'eq-log-06-variant-test',
        title: 'The Classification Test and the 595 Two-Clock Discipline',
        latex: '\\text{Combinational: } Y = f(\\text{present inputs}) \\qquad \\text{Sequential: } Y = f(\\text{inputs, stored state})',
        plainText: 'If the output can differ for identical present inputs, state is stored somewhere (latch, flip-flop, counter, register). 74HC595: SRCLK edges shift SER in (state changes invisibly); RCLK edge copies state to the outputs (the visible change); OE gates the output drivers',
        variables: [
          { symbol: 'SRCLK / RCLK', name: '595 Shift Clock / Latch Clock', unit: '—', description: 'Two separate rising-edge clocks — confusing them is the standard first-build fault' },
          { symbol: 'Q7S', name: 'Cascade Output', unit: '—', description: 'Feeds the next 595\'s SER for wider displays; each added device costs one more RCLK-shared latch, not new control pins' },
        ],
        engineeringNotes: 'Function numbers (74xx) are shared across families; electrical behaviour is not (Lesson 5). The 555\'s thresholds (1/3 and 2/3 VCC) are divider-set inside the part — CTRL pin access to that divider is why pin 5 exists.',
        operatingAssumptions: ['Positive-edge behaviour stated for the HC exemplars named; the exact part\'s function table governs.'],
      },
    ],
    workedCalculations: [
      {
        id: 'wc-log-04-595-cascade',
        title: 'Cascading Two 74HC595s: Sixteen Outputs, the Same Three Control Wires',
        scenario: 'A display needs 16 driven outputs. Two 74HC595s are cascaded: MCU data → SER of device 1; Q7S of device 1 → SER of device 2; SRCLK and RCLK are shared. How many bits are shifted per update, in what order must the data be sent, and how many MCU pins does the whole 16-output array cost?',
        givenParameters: [
          { symbol: 'N_{bits}', value: '16', unit: 'bits', description: 'Two 8-bit stages in one serial chain' },
          { symbol: 'Pins', value: 'SER, SRCLK, RCLK (+ optional OE, SRCLR)', unit: '—', description: 'The control set — it does not grow with cascade depth' },
        ],
        targetQuantity: 'Shift count, send order, and pin cost',
        steps: [
          { stepNumber: 1, label: 'Shift count and send order', formulaLatex: 'N_{clocks} = 16, \\qquad \\text{first bit sent travels furthest}', substitutionLatex: '\\text{bit 16 sent first} \\rightarrow \\text{ends in device 2, } Q7', result: '16 SRCLK edges per update; send the FURTHEST bit (device 2\'s Q7) first, device 1\'s Q0 last', explanation: 'Each edge moves every stored bit one stage toward Q7 and across the Q7S→SER bridge into the next device. Data sent first is pushed deepest — reversing the order mirrors the whole display, the software twin of Lesson 2\'s Q0 wiring fault.' },
          { stepNumber: 2, label: 'Latch, and the pin bill', formulaLatex: '\\text{1 RCLK edge} \\Rightarrow \\text{all 16 outputs update together}', substitutionLatex: '\\text{MCU pins} = 3\\; (\\text{SER, SRCLK, RCLK}) \\; \\text{for any cascade depth}', result: 'One RCLK edge presents all 16 bits simultaneously; total cost stays 3 MCU pins', explanation: 'The two-clock discipline is the economy: shifting is invisible (outputs hold the old pattern), one latch edge swaps in the new pattern everywhere at once — no tearing, and OE can blank the array for PWM dimming (Lesson 6 prices its currents).' },
        ],
        finalAnswer: '16 shift clocks, furthest bit first, 1 shared latch edge, 3 MCU pins for the whole array',
        engineeringConclusion: 'Variants are chosen by behaviour, not by familiarity: the 595 wins display work because its state machine (shift invisibly, latch atomically, cascade freely) matches the job exactly.',
      },
    ],
    diagramIds: ['diag-log-04-types-variants-gallery'],
    calculatorIds: ['calc-log-04-delay-budget'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Function table (per part)', 'Clock edge & control polarity', 'Tri-state enable timing (bus parts)'],
    commonMistakes: [
      'Clocking a 595\'s RCLK with the shift data (or vice versa): outputs then show the shifting process itself — garbage patterns that "mostly work" at slow shift rates.',
      'Enabling two tri-state bus drivers at once during a direction change: overlap is a current fault, not a data state.',
      'Applying the DIP power convention to a 555 (GND is pin 1) — the exceptions rule exists for this part.',
      'Re-deriving or mis-remembering 555 timing here instead of using the Capacitors chapter\'s verified RC treatment.',
    ],
    benchMeasurementTips: [
      'Bring up a shift register at walking pace: clock it by hand (debounced button into SRCLK, Lesson 6) and watch Q outputs with LEDs — the state machine becomes visible, and wiring/order faults identify themselves in one pass.',
      'Verify a counter\'s nature on the scope: ripple outputs show staircase skew edge-to-edge; synchronous outputs move together within one tpd — the measurement names the architecture.',
    ],
    mentorPromptSuggestions: [
      'Set me a job (chip-selects for 8 memories / 24 LEDs from 3 pins / a bus shared by 3 boards) and make me pick the variant class and defend it.',
      'My cascaded 595 display is mirrored. Ask me the send-order and Q0 questions that locate the fault.',
    ],
  },
];

