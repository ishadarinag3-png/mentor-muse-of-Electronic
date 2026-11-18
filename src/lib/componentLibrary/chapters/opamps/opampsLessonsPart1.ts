import type { ComponentLesson } from '../../types';

export const OP_LESSONS_PART_1: ComponentLesson[] = [
  {
    id: 'comp-op-lesson-01',
    chapterId: 'comp-ch-07-op-amps',
    categoryId: 'comp-cat-07-op-amps',
    lessonNumber: 1,
    title: 'Op-Amp Fundamentals: Differential Input, Open-Loop Gain & the Golden Rules — and Where They Break',
    subtitle: 'Two inputs, one output, enormous open-loop gain: negative feedback tames it into precision — the golden rules are the feedback\'s promises, valid only inside swing, bandwidth and slew limits',
    estimatedMinutes: 32,
    difficulty: 'Foundation',
    deviceClassificationsCovered: ['active-semiconductor'],
    canonicalSectionNumbers: [1, 2, 4],
    learningObjectives: [
      'Draw the op-amp symbol (inverting −, non-inverting +, output, two supply pins) and state Vout = AOL x (V+ − V−) with AOL typically 10^5–10^6 class at DC.',
      'State the two golden rules (with negative feedback: V+ ≈ V−, and the inputs draw ≈ no current) and name them as approximations the FEEDBACK enforces — not properties of the bare device.',
      'Predict what happens when each rule\'s conditions fail: output at a swing limit (rules collapse, virtual earth lost), signal beyond bandwidth/slew (output cannot follow), input outside the common-mode range (wrong or railed output).',
      'Compute the differential input voltage a closed-loop stage actually runs at (Vout/AOL) and show why "virtual earth" means microvolts, not zero.',
    ],
    prerequisiteLessonIds: ['comp-bjt-lesson-01', 'comp-mos-lesson-01'],
    nextLessonId: 'comp-op-lesson-02',
    tags: ['op-amp', 'operational amplifier', 'open-loop gain', 'golden rules', 'virtual earth', 'virtual short', 'negative feedback', 'differential input', 'LM358', 'TL072', 'LM741'],
    sections: [
      {
        id: 'op-l01-s1',
        heading: '1. What Is an Op-Amp? A Differential Voltage Amplifier with Enormous Gain (Sections 1–2)',
        bodyParagraphs: [
          'An operational amplifier is a high-gain DIFFERENTIAL amplifier in one package: it amplifies the DIFFERENCE between its two inputs, Vout = AOL x (V+ − V−), where the open-loop gain AOL is typically 100,000 to 1,000,000 (100–120 dB class) at DC for general-purpose parts. The + input is NON-INVERTING (output moves the same way), the − input is INVERTING (output moves oppositely). With AOL that large, a bare op-amp is useless as a linear amplifier: a 15 µV input difference would already demand 1.5 V of output at AOL = 10^5, and any larger difference slams the output against a supply limit. That is the point — the device is designed to be used with NEGATIVE FEEDBACK, a network (usually resistors) feeding part of the output back to the − input, which trades the enormous raw gain for a precise, resistor-set closed-loop gain (Lesson 3).',
          'The name is historical: these amplifiers performed mathematical OPERATIONS (add, subtract, integrate) in analogue computers. The same three jobs — amplify a difference, compare two voltages, perform calculus on signals — still cover most of what op-amps do on modern boards, now joined by buffering, filtering, level-shifting and sensor front-ends. Three anchor parts run through this chapter: LM358 (dual, bipolar input, single-supply friendly, GBW ~1 MHz class, slew ~0.3–0.5 V/µs class), TL072 (dual, JFET input, GBW ~3 MHz class, slew ~13 V/µs class) and LM741 (the historic single, slew ~0.5 V/µs class). All figures for them are stated as classes — the exact datasheet of the part in hand governs, as always. One anchor for the LM358 classes: TI’s classic part sits at the low end of them (GBW 0.7 MHz typ, slew 0.3 V/µs typ); some other vendors’ versions run faster (ST’s LM358 is ~1.1 MHz GBW class), which is why the ranges span vendors.',
        ],
        keyBullets: [
          'Symbol: triangle pointing to the output; − input top-left, + input bottom-left (convention), supply pins top (+V) and bottom (−V or GND) — supplies are ALWAYS drawn in this chapter\'s diagrams.',
          'Open loop = comparator behaviour: output sits at one swing limit or the other. Closed loop with negative feedback = linear amplifier.',
          'Positive feedback (to the + input) is not an error — it is the Schmitt trigger of Lesson 6, with hysteresis instead of a virtual short.',
        ],
        engineeringCallout: { type: 'design-rule', title: 'Feedback Is the Amplifier — the Op-Amp Is Just the Engine', text: 'Every precision claim in this chapter (gain set by resistors, input impedance multiplied, distortion divided down) is a claim about the FEEDBACK LOOP, and every one of them fails the moment the loop cannot keep up: output clipped, slew-limited, or bandwidth-limited. Lessons 5–7 are the audit of those three failure edges.' },
      },
      {
        id: 'op-l01-s2',
        heading: '2. The Golden Rules — Promises the Feedback Keeps, While It Can',
        bodyParagraphs: [
          'GOLDEN RULE 1 (virtual short): with negative feedback and the output NOT saturated, the loop drives V− to follow V+ so closely that V+ − V− = Vout/AOL — microvolts in practice. In the inverting configuration with V+ grounded, the − node sits at ≈ 0 V and earns its famous name: VIRTUAL EARTH — a node that behaves like earth for signals (it sinks the input current into the feedback resistor) while being connected to earth by nothing at all. GOLDEN RULE 2 (no input current): the inputs draw only their bias current — nanoamps class for bipolar inputs (LM358), picoamps class for JFET/CMOS inputs (TL072) — so for first-pass design, all of the input current flows through the feedback network. Together the two rules turn every op-amp circuit in Lesson 6 into two lines of algebra.',
          'Now the limits, with numbers, because this chapter\'s discipline is that the rules FAIL VISIBLY. Rule 1 fails at the swing limit: ask an inverting stage with gain −10, driven by a +1.5 V input on ±12 V supplies, for −15 V of output when the device can only reach about −10.5 V toward the negative side — the output stops at its limit, the loop opens, and the − node rises off earth by the full error (Calculator 1 reports exactly this as CLIPPED). Rule 1 also fails with frequency: AOL falls with frequency (Lesson 5\'s GBW), so at high closed-loop gain or high frequency the differential error Vout/AOL(f) is no longer negligible. Rule 2 fails at precision: 45 nA class bias current through a 1 MΩ feedback resistor is a 45 mV output error — Lesson 5 turns each datasheet imperfection into its error budget line.',
        ],
      },
      {
        id: 'op-l01-s3',
        heading: '3. Supplies, Swing and the Shape of Real Behaviour',
        bodyParagraphs: [
          'An op-amp\'s output can only swing between limits set by its supplies and its output stage. Classic parts stop 1–2 V short of each rail (LM358/LM741 class behaviour toward the positive rail); "rail-to-rail output" parts get within millivolts-to-tens-of-millivolts at light load. The INPUT has its own window — the common-mode range: LM358-class inputs work all the way DOWN to the negative rail (which is why it is a single-supply favourite: inputs can sit at ground on a single +5 V supply) but NOT up to the positive rail. Exceed the input window and parts misbehave in family-specific ways — some merely rail the output, older JFET-input designs could PHASE-REVERSE (output jumps to the opposite rail) — Lesson 7\'s failure catalogue. Dual supplies (±12 V, ±15 V) centre signals on ground; single supplies (3–32 V class total for LM358) need a mid-rail reference for AC signals (Lesson 8 project). Every diagram in this chapter draws its supply rails and grounds explicitly, because half of all beginner op-amp faults are supply/reference faults wearing a signal costume.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-op-01-open-loop',
        title: 'Open-Loop Transfer and the Virtual-Short Error',
        latex: 'V_{out} = A_{OL}(V_+ - V_-), \\qquad V_+ - V_- = \\frac{V_{out}}{A_{OL}}',
        plainText: 'Vout = AOL x (V+ - V-); in closed loop the actual input difference is Vout/AOL (microvolts)',
        variables: [
          { symbol: 'A_{OL}', name: 'Open-Loop Gain', unit: 'V/V (or dB)', description: 'Typically 10^5–10^6 class at DC; falls with frequency (GBW, Lesson 5)' },
          { symbol: 'V_+ - V_-', name: 'Differential Input Voltage', unit: 'V (µV in closed loop)', description: 'The tiny error the feedback tolerates — the measure of how "virtual" the short is' },
        ],
        engineeringNotes: 'If Vout/AOL is not negligible against your signal, the golden-rule algebra needs the finite-gain correction — the first sign you are asking too much gain or bandwidth of one stage.',
        operatingAssumptions: ['Linear region (output not saturated).', 'Negative feedback present and stable.'],
      },
      {
        id: 'eq-op-02-golden-rules',
        title: 'The Golden Rules (Closed-Loop Approximations)',
        latex: 'V_- \\approx V_+ \\;(\\text{virtual short}), \\qquad I_+ \\approx I_- \\approx 0 \\;(\\text{bias current aside})',
        plainText: 'With negative feedback: the inputs sit at (nearly) the same voltage and draw (nearly) no current',
        variables: [
          { symbol: 'I_+, I_-', name: 'Input Bias Currents', unit: 'A (nA bipolar, pA JFET/CMOS class)', description: 'The real, non-zero input currents — Lesson 5 prices their errors' },
        ],
        engineeringNotes: 'Both rules are consequences of feedback + high AOL, not device magic: saturate the output or open the loop and both evaporate instantly.',
        operatingAssumptions: ['Negative feedback.', 'Output inside swing limits.', 'Signal inside bandwidth and slew capability.'],
      },
    ],
    workedCalculations: [
      {
        id: 'wc-op-01-virtual-short-error',
        title: 'How Virtual Is the Virtual Earth? Differential Error at Two Gains',
        scenario: 'A closed-loop stage must deliver Vout = 5.0 V. The op-amp has AOL = 100,000 (100 dB, general-purpose class figure) at DC. Part A: find the differential input voltage the loop actually runs at. Part B: the same stage is asked for a closed-loop gain of 1,000 at a frequency where AOL(f) has fallen to 10,000 — find the new differential error and the gain error it implies (error fraction ≈ ACL/AOL).',
        givenParameters: [
          { symbol: 'V_{out}', value: '5.0', unit: 'V', description: 'Required output' },
          { symbol: 'A_{OL}', value: '100,000 (DC) / 10,000 (at f)', unit: 'V/V', description: 'Open-loop gain, DC and at the signal frequency' },
        ],
        targetQuantity: 'A: V+ − V− at DC (µV) · B: differential error and gain error at frequency',
        steps: [
          { stepNumber: 1, label: 'Part A — DC virtual-short error', formulaLatex: 'V_+ - V_- = \\frac{V_{out}}{A_{OL}}', substitutionLatex: 'V_+ - V_- = \\frac{5.0}{100000} = 50\\,\\mu\\text{V}', result: 'Differential error = 50 µV at DC', explanation: 'Fifty microvolts is why "virtual earth" works: against volt-level signals it is a 0.001% fiction. Note it is NOT zero — precision DC design (Lesson 5) budgets exactly such terms via Vos, which is typically LARGER than this error.' },
          { stepNumber: 2, label: 'Part B — at frequency, at high gain', formulaLatex: '\\text{Gain error fraction} \\approx \\frac{A_{CL}}{A_{OL}(f)}, \\quad V_{diff} = \\frac{V_{out}}{A_{OL}(f)}', substitutionLatex: '\\frac{1000}{10000} = 0.10 \\;(10\\%), \\quad V_{diff} = \\frac{5.0}{10000} = 0.50\\,\\text{mV}', result: 'Gain error ≈ 10% — the resistor ratio no longer rules', explanation: 'When the loop gain (AOL/ACL) falls to 10, the closed-loop gain sags ~10% below the resistor promise. This is the GBW limit arriving (Calculator 2): the same stage at gain 10 would keep a 0.1% error. High gain AND high frequency is what GBW refuses — split the gain across two stages.' },
        ],
        finalAnswer: 'A: 50 µV differential at DC | B: 0.50 mV differential and ~10% gain error when ACL/AOL(f) = 0.1',
        engineeringConclusion: 'The golden rules are excellent servants inside their territory (moderate gain, modest frequency, unsaturated output) and silent liars outside it. Every later lesson is a border post on that territory.',
      },
    ],
    diagramIds: ['diag-op-01-fundamentals-symbol-transfer'],
    calculatorIds: ['calc-op-01-inverting-amplifier', 'calc-op-02-noninverting-bandwidth-slew'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Open-loop gain AOL (dB)', 'Output swing vs supply', 'Input common-mode range'],
    commonMistakes: [
      'Using an op-amp open-loop as a "very high gain amplifier": without feedback the output is a saturated switch, not an amplifier — that job belongs to a comparator (Lesson 4).',
      'Believing virtual earth means the − node is connected to ground: it is held there by feedback action only while the output can move — clip the output and the node leaves earth immediately.',
      'Forgetting the supply pins in a schematic (or in the build): an unpowered or single-supply op-amp asked to swing below ground produces the classic "half my sine wave is missing" fault.',
      'Applying the golden rules to a Schmitt trigger / comparator circuit: positive feedback deliberately violates Rule 1 — that violation IS the hysteresis.',
    ],
    benchMeasurementTips: [
      'Measure the virtual earth: build an inverting stage (gain −10, ±12 V), apply +1.0 V DC in, and read the − node with a DMM on its mV range — expect tens of microvolts-to-millivolts (Vos included), then drive the input to +1.5 V so the output clips and watch the node lift off earth by volts.',
      'Feel AOL: with the stage open-loop (feedback removed) on ±12 V, a few millivolts of input difference flips the output rail to rail — the comparator behaviour Lesson 4 formalises.',
    ],
    mentorPromptSuggestions: [
      'Explain the two golden rules to me, then give me three concrete situations where each one fails and what I would measure instead.',
      'My inverting amplifier output is stuck at −10.5 V and the − input measures +0.8 V, not 0 V. Walk me through which golden-rule condition has failed.',
    ],
  },
  {
    id: 'comp-op-lesson-02',
    chapterId: 'comp-ch-07-op-amps',
    categoryId: 'comp-cat-07-op-amps',
    lessonNumber: 2,
    title: 'Construction, Packages & Pin Identification — DIP-8 Dual, DIP-8 Single & the Quad',
    subtitle: 'Pin identification taught by drawings (this schema has no photo field): LM358/TL072 dual DIP-8 pinout, LM741 single DIP-8 with offset-null pins, DIP-14 quad concept — notch, pin-1 dot and the supply pins that kill chips when swapped',
    estimatedMinutes: 28,
    difficulty: 'Foundation',
    deviceClassificationsCovered: ['active-semiconductor'],
    canonicalSectionNumbers: [3, 5],
    learningObjectives: [
      'Identify every pin of the dual DIP-8 (LM358, TL072): 1 OUT1, 2 IN1−, 3 IN1+, 4 V−/GND, 5 IN2+, 6 IN2−, 7 OUT2, 8 V+ — and state that duals from different families share this standard pinout.',
      'Identify the single DIP-8 (LM741): 1 offset null, 2 IN−, 3 IN+, 4 V−, 5 offset null, 6 OUT, 7 V+, 8 NC — and explain why a 741 is NOT pin-compatible with one half of a dual.',
      'State the quad DIP-14 concept (four amplifiers, supplies on pins 4 and 11 in the common LM324-class arrangement — verify per part) and the universal orientation ritual: notch/dot = pin 1 end, count anti-clockwise.',
      'Explain the inside story briefly: input differential pair, gain stage, output stage — and why supply reversal or an output short to a rail destroys parts (Lesson 7).',
    ],
    prerequisiteLessonIds: ['comp-op-lesson-01'],
    nextLessonId: 'comp-op-lesson-03',
    tags: ['LM358 pinout', 'TL072 pinout', 'LM741 pinout', 'DIP-8', 'DIP-14 quad', 'pin identification', 'offset null', 'dual op-amp', 'quad op-amp', 'pin 1'],
    sections: [
      {
        id: 'op-l02-s1',
        heading: '1. Inside the Package: Three Stages Behind Five Working Pins (Section 3)',
        bodyParagraphs: [
          'Inside every op-amp in this chapter sit three functional blocks: a DIFFERENTIAL INPUT STAGE (a transistor pair — bipolar in LM358/LM741, JFET in TL072 — whose balance sets Vos and whose tail current sets bias behaviour), a high-gain VOLTAGE STAGE (the source of the 100 dB open-loop gain, with the internal compensation capacitor that creates the dominant pole behind GBW behaviour), and an OUTPUT STAGE (a push-pull emitter/source follower able to source and sink typically 10–40 mA class, protected imperfectly against shorts). Construction details explain the datasheet: JFET inputs give TL072 its picoamp bias currents; the LM358 input pair is built to keep working with its inputs AT the negative rail, which is its single-supply superpower; the output stage\'s transistors are why no part in this chapter swings fully to BOTH rails.',
          'Packages repeat the family story: DIP-8 for singles and duals, DIP-14 for quads, and SOIC/SOT-23 surface-mount equivalents with the SAME pin functions in the same relative order for standard parts. Unused amplifiers in a multi package must never be left floating: tie each spare as a voltage follower with its input at a valid common-mode voltage (Lesson 7), or it may oscillate and disturb its neighbours through the shared supplies.',
        ],
        keyBullets: [
          'Pin-1 ritual, every package, every time: find the notch (top end) or the printed dot/bevel, put pin 1 at top-left, count DOWN the left side and UP the right side (anti-clockwise).',
          'The supply pins are the dangerous ones: dual DIP-8 supplies are pins 8 (+) and 4 (−); single DIP-8 (741) supplies are pins 7 (+) and 4 (−). One package, two maps — Lesson 2 exists because of this line.',
        ],
      },
      {
        id: 'op-l02-s2',
        heading: '2. PIN IDENTIFICATION: the Dual DIP-8, the Single DIP-8, and the Quad Concept',
        bodyParagraphs: [
          'DUAL DIP-8 — LM358 and TL072 share this standard pinout exactly (Diagram 2 draws it): pin 1 = OUT (amp 1), pin 2 = IN1−, pin 3 = IN1+, pin 4 = V− (the negative supply, or GROUND in single-supply use), pin 5 = IN2+, pin 6 = IN2−, pin 7 = OUT (amp 2), pin 8 = V+ (positive supply). Note the mirror symmetry: amp 2\'s inputs are ordered + then − (pins 5, 6) where amp 1\'s are − then + (pins 2, 3) — the single most common dual-op-amp wiring slip is swapping pins 5 and 6 in your head.',
          'SINGLE DIP-8 — LM741: pin 1 = OFFSET NULL, pin 2 = IN−, pin 3 = IN+, pin 4 = V−, pin 5 = OFFSET NULL, pin 6 = OUT, pin 7 = V+, pin 8 = NC (no connection). The offset-null pins accept a trim potentiometer (historically 10 kΩ class between pins 1 and 5, wiper to V−) to null Vos; in most modern designs they are left unconnected and offset is handled by design margins (Lesson 5). The trap: a 741 dropped into a dual\'s footprint (or a dual half assumed to be a 741) puts V+ on an output pin and an output on a supply pin — power-up damage is a realistic outcome, which is why this chapter drills the two maps side by side.',
          'QUAD DIP-14 concept: four amplifiers share one package and one pair of supply pins — in the widespread LM324/LM358-family quad arrangement, V+ is pin 4 and V−/GND is pin 11, with each amplifier keeping the dual\'s local pin pattern (outputs on pins 1, 7, 8, 14). "Concept" is the honest word: quad pinouts are standardised within families, not across all vendors and types, so the exact part\'s datasheet remains the authority — the same rule as JFETs in Chapter 6.',
        ],
        engineeringCallout: { type: 'safety-warning', title: 'Dual ≠ Single: Two DIP-8 Maps That Destroy Chips When Confused', text: 'Dual (LM358/TL072): supplies 8 (+) and 4 (−), outputs 1 and 7. Single (LM741): supplies 7 (+) and 4 (−), output 6, pins 1/5 are offset-null, pin 8 is NC. Say the map aloud from the datasheet before power — the 5-second ritual from Chapters 5 and 6, applied to ICs.' },
      },
      {
        id: 'op-l02-s3',
        heading: '3. Decoupling and the Unused-Amplifier Rule',
        bodyParagraphs: [
          'Every op-amp in this chapter wants a supply decoupling capacitor at its pins: 100 nF ceramic class directly across V+ to V− (dual supply) or V+ to ground (single supply), with bulk capacitance shared per board. This is not ritual decoration — the output stage draws signal-frequency current spikes from the supplies, and inductive supply leads turn them into rail noise that couples straight back into high-gain inputs (a motorboating/oscillation mechanism in Lesson 7). The worked calculation below prices the spare-amplifier rule and the decoupling habit together as a pre-power checklist, because both are verified in the same 30 seconds before first power.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-op-03-pin-maps',
        title: 'The Two DIP-8 Pin Maps (Identification Reference)',
        latex: '\\text{Dual: } 1\\,OUT_1,\\; 2\\,IN_1^-,\\; 3\\,IN_1^+,\\; 4\\,V_-,\\; 5\\,IN_2^+,\\; 6\\,IN_2^-,\\; 7\\,OUT_2,\\; 8\\,V_+',
        plainText: 'Dual DIP-8 (LM358/TL072): 1 OUT1, 2 IN1-, 3 IN1+, 4 V-, 5 IN2+, 6 IN2-, 7 OUT2, 8 V+; Single DIP-8 (LM741): 1/5 offset null, 2 IN-, 3 IN+, 4 V-, 6 OUT, 7 V+, 8 NC',
        variables: [
          { symbol: 'V_+, V_-', name: 'Supply Pins', unit: '—', description: 'Dual: pins 8/4 · Single 741: pins 7/4 — the difference that matters' },
          { symbol: 'NC', name: 'No Connection (741 pin 8)', unit: '—', description: 'Must be left unconnected (it is not a supply pin, whatever a dual footprint suggests)' },
        ],
        engineeringNotes: 'Pin functions above are the standard maps for the named anchor parts; exotic singles/duals exist — the exact datasheet governs, as with every pin claim in this library.',
        operatingAssumptions: ['DIP packages, pin 1 at the notch end, counting anti-clockwise viewed from above.'],
      },
    ],
    workedCalculations: [
      {
        id: 'wc-op-02-pre-power-check',
        title: 'Pre-Power Audit: Supply Current Budget and the Spare-Amplifier Decision',
        scenario: 'A board uses one half of an LM358 (dual) on a single +12 V supply to amplify a sensor; the second amplifier is unused. Quiescent current for the package is a ~1 mA class figure (datasheet governs). Part A: budget the supply current for the amplifier itself plus a worst-case output load of 10 mA. Part B: state the correct termination for the spare amplifier and the fault it prevents.',
        givenParameters: [
          { symbol: 'I_Q', value: '~1', unit: 'mA class', description: 'Package quiescent current (both amplifiers, no load — class figure)' },
          { symbol: 'I_{out}', value: '10', unit: 'mA', description: 'Worst-case load current the used amplifier must source' },
        ],
        targetQuantity: 'A: supply budget (mA) · B: spare-amp termination',
        steps: [
          { stepNumber: 1, label: 'Part A — current budget', formulaLatex: 'I_{supply} \\ge I_Q + I_{out,max}', substitutionLatex: 'I_{supply} \\ge 1 + 10 = 11\\,\\text{mA} \\;\\Rightarrow\\; \\text{budget } 15\\text{–}20\\,\\text{mA with margin}', result: 'Budget ≈ 11 mA minimum, 15–20 mA with sensible margin', explanation: 'Op-amp supplies are usually trivial next to loads — until a short or a latch fault (Lesson 7) makes them the whole story. A current-limited bench supply set just above this budget is the cheapest insurance during first power.' },
          { stepNumber: 2, label: 'Part B — spare amplifier termination', formulaLatex: '\\text{Spare: connect OUT} \\rightarrow IN^- \\text{ (follower)}, \\quad IN^+ \\rightarrow \\text{valid } V_{CM}', substitutionLatex: '\\text{On single } +12\\,\\text{V: } IN^+ \\rightarrow \\text{GND is valid for LM358 (its } V_{CM} \\text{ includes the negative rail = GND)}', result: 'Spare tied as a follower with + input at ground — silent and stable', explanation: 'A floating spare input drifts until its output rails or oscillates, injecting supply noise into the amplifier you ARE using through the shared pins 4 and 8. The follower tie costs two seconds and removes the whole fault class.' },
        ],
        finalAnswer: 'A: ≥ 11 mA (budget 15–20 mA) | B: spare as a voltage follower, + input at a valid common-mode voltage (ground, for LM358 on single supply)',
        engineeringConclusion: 'Pin identification, decoupling, current budget and spare-amp termination are one pre-power ritual — Diagram 2 plus this checklist is the chapter\'s insurance policy.',
      },
    ],
    diagramIds: ['diag-op-02-packages-pin-identification'],
    calculatorIds: ['calc-op-01-inverting-amplifier'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Pin configuration diagram (per exact part)', 'Supply voltage range', 'Quiescent current'],
    commonMistakes: [
      'Swapping pins 5 and 6 of a dual (amp 2 inputs are + then −, the mirror of amp 1): the stage gets positive feedback and rails — the fault looks like a dead chip and is a wiring slip.',
      'Fitting a 741 where a dual half was expected (or vice versa): supplies land on signal pins. Compare the pin MAP, not the package silhouette.',
      'Leaving unused amplifiers floating inside a dual/quad package: oscillation and supply noise in the used channels.',
      'Counting pins clockwise, or from the wrong end: pin 1 is at the notch/dot end and counting runs anti-clockwise from above — get the ritual right before blaming parts.',
    ],
    benchMeasurementTips: [
      'Before first power on any op-amp board: DMM continuity from the socket — V+ pin to the positive rail, V− pin to negative rail/ground, and NO continuity between either supply pin and any output pin. Thirty seconds, catches every map error in this lesson.',
      'Identify an unmarked dual vs single DIP-8 in circuit by its supply pins under power: dual shows supply voltage on pin 8, single (741) on pin 7 — measure, do not assume.',
    ],
    mentorPromptSuggestions: [
      'Quiz me: random DIP-8 pin numbers for LM358, TL072 and LM741 — I name the function, you correct me, then explain the 5/6 mirror trap once more.',
      'I powered a board and the op-amp gets warm with its output at the rail. Give me the pin-map checks in the order you would do them.',
    ],
  },
  {
    id: 'comp-op-lesson-03',
    chapterId: 'comp-ch-07-op-amps',
    categoryId: 'comp-cat-07-op-amps',
    lessonNumber: 3,
    title: 'The Mathematical Model: Closed-Loop Gain Derivations, Virtual Earth & Impedance Transformation',
    subtitle: 'Step-by-step derivations with every symbol explained: inverting gain −Rf/Rin, non-inverting gain 1 + Rf/R1, how feedback multiplies input impedance and divides output impedance, and the noise-gain quantity that prices bandwidth and offset together',
    estimatedMinutes: 36,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['active-semiconductor'],
    canonicalSectionNumbers: [4, 9, 10],
    learningObjectives: [
      'Derive the inverting gain Av = −Rf/Rin from the golden rules (node-current balance at the virtual earth) and state its input impedance (Rin) and phase (180°).',
      'Derive the non-inverting gain Av = 1 + Rf/R1 (the divider in the feedback path sets the fraction the loop must produce) and explain why its input impedance is enormous while the inverting stage\'s is just Rin.',
      'Define NOISE GAIN (1 + Rf/R1 for both topologies) and use it three ways: closed-loop bandwidth = GBW/noise gain, output offset = Vos x noise gain, and stability with capacitive loads.',
      'Show the impedance transformation quantitatively: feedback divides open-loop output impedance by the loop gain and (series feedback) multiplies input impedance — with the worked numbers to prove both.',
    ],
    prerequisiteLessonIds: ['comp-op-lesson-01'],
    nextLessonId: 'comp-op-lesson-04',
    tags: ['closed-loop gain', 'inverting amplifier derivation', 'non-inverting amplifier', 'noise gain', 'virtual earth', 'input impedance', 'output impedance', 'feedback', 'GBW'],
    sections: [
      {
        id: 'op-l03-s1',
        heading: '1. Deriving the Inverting Gain: One Node, Two Currents',
        bodyParagraphs: [
          'INVERTING AMPLIFIER (Diagram 3, left): input Vin drives resistor Rin into the − node; feedback resistor Rf connects output back to the same node; the + input is grounded. Apply the golden rules. Rule 1: the − node is a virtual earth, V− ≈ 0. Rule 2: the op-amp input takes ≈ no current, so the current through Rin has nowhere to go except through Rf. Current through Rin: I = (Vin − V−)/Rin = Vin/Rin. That same current through Rf must produce the output: Vout = V− − I x Rf = −(Vin/Rin) x Rf. Therefore Av = Vout/Vin = −Rf/Rin — the minus sign is the 180° phase inversion, and the derivation is honestly two lines. Consequences worth memorising: the stage INPUT IMPEDANCE is exactly Rin (the source sees a resistor to a virtual earth), gain and input impedance fight over the same resistor (gain −100 with Rin = 1 kΩ loads the source with 1 kΩ; with Rin = 100 kΩ, Rf becomes 10 MΩ and offset/noise grow — the practical ceiling behind Lesson 8\'s "moderate resistors" rule), and a capacitor in place of Rf or Rin turns the same algebra into integrators and differentiators (Lesson 6).',
          'NON-INVERTING AMPLIFIER (Diagram 3, right): Vin drives the + input directly; a divider R1 (to ground) and Rf (to output) samples the output at the − node. Rule 1: V− = V+ = Vin. The divider says V− = Vout x R1/(R1 + Rf). Setting them equal: Vin = Vout x R1/(R1 + Rf), so Av = Vout/Vin = (R1 + Rf)/R1 = 1 + Rf/R1. Gain can approach +1 (the voltage follower: Rf = 0, R1 removed — output follows input, the universal buffer) but never go below 1 in this topology. The input impedance is the op-amp\'s own (megaohms-to-teraohms class) because the source drives the + terminal itself — the reason non-inverting stages front high-impedance sensors and inverting stages do not.',
        ],
        engineeringCallout: { type: 'design-rule', title: 'Noise Gain Runs the Hidden Budget', text: 'For BOTH topologies the quantity NG = 1 + Rf/R1 (with Rin in the inverting case playing R1\'s role... precisely: NG = 1 + Rf/Rin for inverting, 1 + Rf/R1 for non-inverting) multiplies Vos into output offset, sets bandwidth as GBW/NG, and decides stability margins. Signal gain and noise gain differ only in the inverting stage (−Rf/Rin vs 1 + Rf/Rin) — at high gains they converge, at unity they differ absolutely (a follower has signal gain 1 and noise gain 1; an inverting unity stage has noise gain 2).' },
      },
      {
        id: 'op-l03-s2',
        heading: '2. Impedance Transformation: What the Loop Does to Zin and Zout',
        bodyParagraphs: [
          'Feedback reshapes impedances by the loop-gain factor (1 + AOL x β), where β is the feedback fraction (= 1/NG). OUTPUT impedance: an op-amp\'s open-loop output resistance (tens of ohms class, say 75 Ω ILLUSTRATIVE for the arithmetic) is divided by the loop gain: at DC with AOL = 10^5 and NG = 10 (β = 0.1), the factor is ~10^4, so Zout,closed ≈ 75/10^4 ≈ 7.5 mΩ — the output behaves like a near-ideal voltage source, which is why a follower can drive loads its raw output stage never could. The gift fades with frequency exactly as AOL does: at the closed-loop bandwidth edge the loop gain is ~1 and Zout is back to ohms — inductive-looking output impedance at HF is a real measurement, not a paradox. INPUT impedance (non-inverting/series feedback): the op-amp\'s differential input impedance is MULTIPLIED by the same factor, reaching gigaohm class at DC for bipolar parts and far beyond for JFET/CMOS inputs — bounded in practice by common-mode input impedance and board leakage, which is why guard rings and clean boards matter in picoamp work (Lesson 5).',
          'The summing amplifier and the differential amplifier are the same node algebra with more resistors (Lesson 6 works both): at a virtual earth, currents ADD (each input resistor contributes Vin,i/Ri to the Rf current), which is why the inverting node is also called the summing junction — audio mixers and DAC current-to-voltage converters are this equation wearing work clothes.',
        ],
      },
      {
        id: 'op-l03-s3',
        heading: '3. Finite Gain: the Correction Term That Explains GBW',
        bodyParagraphs: [
          'The exact closed-loop gain is Aideal/(1 + Aideal/AOL(f)) — the ideal resistor gain divided by one plus its ratio to the open-loop gain AT THE SIGNAL FREQUENCY. Two design corollaries: (1) keep Aideal ≤ AOL(f)/100 for 1% gain accuracy, ≤ AOL(f)/1000 for 0.1% — with AOL(f) ≈ GBW/f for a dominant-pole part, this becomes the bandwidth budget Calculator 2 enforces; (2) gain accuracy and bandwidth are the SAME budget — asking one stage for gain 1,000 at 10 kHz needs AOL(10 kHz) ≥ 100,000, i.e. GBW ≥ 1 GHz class, which no part in this chapter offers: the honest design splits gain 32 x 32 across two stages of a dual (each needing only ~3.2 MHz GBW at that frequency for 1% — TL072 territory) or accepts the roll-off as a designed filter. Lesson 5 tabulates GBW per family so this arithmetic becomes a selection reflex.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-op-04-closed-loop-gains',
        title: 'Closed-Loop Gains and Noise Gain',
        latex: 'A_{v,inv} = -\\frac{R_f}{R_{in}}, \\qquad A_{v,noninv} = 1 + \\frac{R_f}{R_1}, \\qquad NG = 1 + \\frac{R_f}{R_{g}}',
        plainText: 'Inverting gain -Rf/Rin; non-inverting gain 1 + Rf/R1; noise gain NG = 1 + Rf/Rg (Rg = Rin or R1) sets bandwidth and offset multiplication',
        variables: [
          { symbol: 'R_f', name: 'Feedback Resistor', unit: 'Ω', description: 'Output back to the − node in both topologies' },
          { symbol: 'R_{in}, R_1', name: 'Input / Ground-Leg Resistor', unit: 'Ω', description: 'Sets gain with Rf; in the inverting stage it is also the input impedance' },
          { symbol: 'NG', name: 'Noise Gain', unit: 'V/V', description: 'The gain the OP-AMP experiences: bandwidth = GBW/NG, output offset = Vos x NG' },
        ],
        engineeringNotes: 'Derivations assume the golden rules; the finite-gain correction Aideal/(1 + Aideal/AOL(f)) prices their failure at frequency.',
        operatingAssumptions: ['Negative feedback, linear region.', 'Resistors ideal; stray capacitance ignored (it returns in Lesson 7 as oscillation).'],
        linkedCalculatorId: 'calc-op-01-inverting-amplifier',
      },
      {
        id: 'eq-op-05-impedance-transform',
        title: 'Feedback Impedance Transformation',
        latex: 'Z_{out,CL} \\approx \\frac{Z_{out,OL}}{1 + A_{OL}\\beta}, \\qquad Z_{in,CL} \\approx Z_{in,OL}\\,(1 + A_{OL}\\beta), \\qquad \\beta = \\frac{1}{NG}',
        plainText: 'Loop gain divides output impedance and multiplies (series) input impedance; both gifts fade as AOL falls with frequency',
        variables: [
          { symbol: '\\beta', name: 'Feedback Fraction', unit: '—', description: 'Fraction of the output returned to the input = 1/noise gain' },
          { symbol: '1 + A_{OL}\\beta', name: 'Loop-Gain Factor (Return Difference)', unit: '—', description: 'The single factor behind gain accuracy, distortion reduction and impedance transformation' },
        ],
        engineeringNotes: 'Worked example in the text: 75 Ω open-loop output resistance becomes ~7.5 mΩ at DC for NG = 10, AOL = 10^5 (illustrative Zout,OL).',
        operatingAssumptions: ['Voltage-series (non-inverting) feedback for the Zin form; shunt feedback (inverting) sets Zin ≈ Rin instead.'],
      },
    ],
    workedCalculations: [
      {
        id: 'wc-op-03-gain-split',
        title: 'Gain 1,000 at 10 kHz: Why One Stage Fails and Two Stages Pass (GBW Budget)',
        scenario: 'A sensor signal needs gain 1,000 at 10 kHz with ≤ 1% gain error. Candidate parts: LM358 (GBW ≈ 1 MHz class) and TL072 (GBW ≈ 3 MHz class). Rule: 1% accuracy needs AOL(f) ≥ 100 x ACL, and AOL(f) ≈ GBW/f. Part A: single stage. Part B: two equal stages (gain √1000 ≈ 31.6 each) on one dual package.',
        givenParameters: [
          { symbol: 'A_{CL}', value: '1000 total (31.6 x 31.6)', unit: 'V/V', description: 'Required gain at 10 kHz' },
          { symbol: 'GBW', value: '~1 MHz (LM358) / ~3 MHz (TL072)', unit: 'Hz', description: 'Class figures — datasheet governs' },
        ],
        targetQuantity: 'AOL available at 10 kHz vs required, for one stage and for two stages',
        steps: [
          { stepNumber: 1, label: 'Part A — single stage of gain 1,000', formulaLatex: 'A_{OL}(f) \\approx \\frac{GBW}{f}, \\qquad A_{OL,req} \\ge 100 \\times A_{CL}', substitutionLatex: 'A_{OL,req} = 100000; \\quad \\text{LM358: } \\frac{10^6}{10^4} = 100; \\quad \\text{TL072: } \\frac{3\\times10^6}{10^4} = 300', result: 'Single stage: need AOL 100,000 at 10 kHz; have 100 (LM358) or 300 (TL072) — fails by ~300–1000x', explanation: 'Equivalently: closed-loop bandwidth at gain 1,000 is GBW/1000 = 1 kHz (LM358) — the 10 kHz signal is a decade beyond it. No resistor choice fixes this; it is a GBW wall (Calculator 2 shows the same wall from the bandwidth side).' },
          { stepNumber: 2, label: 'Part B — two stages of 31.6 on a dual', formulaLatex: 'A_{OL,req,stage} \\ge 100 \\times 31.6 = 3160, \\qquad f_{-3dB,stage} = \\frac{GBW}{31.6}', substitutionLatex: '\\text{TL072: } A_{OL}(10\\,\\text{kHz}) = 300 \\;\\text{still} < 3160 \\;\\Rightarrow\\; \\text{1\\% needs GBW} \\ge 31.6\\,\\text{MHz class at stage level}', result: 'Two TL072 stages: per-stage bandwidth 3 MHz/31.6 ≈ 95 kHz, but 1%-flat gain at 10 kHz still wants ~10x more loop gain', explanation: 'Honesty check: splitting gain fixes the −3 dB bandwidth easily (95 kHz ≫ 10 kHz) but FLATNESS is stricter — at 10 kHz each stage is at ~0.5% error only if AOL(f)/ACL ≥ 200. The professional answers: use a faster part for precision-at-frequency, relax to a calibrated error, or accept and specify the roll-off. The arithmetic, not optimism, decides.' },
        ],
        finalAnswer: 'One stage: impossible with either anchor part (AOL at 10 kHz is 100–300 vs 100,000 needed for 1%) | Two stages: bandwidth solved (95 kHz/stage, TL072), 1% flatness still marginal — choose GBW with the loop-gain rule, not the headline gain',
        engineeringConclusion: 'GBW is a budget spent jointly on gain and frequency. The formula AOL(f) ≈ GBW/f plus the 100x loop-gain rule turns "will it work at 10 kHz?" into arithmetic before any soldering.',
      },
    ],
    diagramIds: ['diag-op-03-closed-loop-model-impedance'],
    calculatorIds: ['calc-op-01-inverting-amplifier', 'calc-op-02-noninverting-bandwidth-slew'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['GBW (gain-bandwidth product)', 'Open-loop output impedance', 'Differential input impedance'],
    commonMistakes: [
      'Confusing signal gain with noise gain in the inverting stage at low gain: a −1 gain stage still has noise gain 2 — half the bandwidth and twice the offset the naive guess expects.',
      'Choosing Rin tiny for "low noise" without checking the source: the inverting stage input impedance IS Rin — a 100 Ω Rin on a sensor output is a load fault, not a noise strategy.',
      'Demanding gain 1,000 from one stage at audio-plus frequencies from a 1 MHz part: GBW/1000 = 1 kHz bandwidth — the classic first-design disappointment this lesson\'s arithmetic prevents.',
      'Forgetting the follower is a gain stage too: NG = 1 gives full GBW bandwidth — and the least phase margin with capacitive loads (Lesson 7).',
    ],
    benchMeasurementTips: [
      'Verify the impedance gift: drive a follower through a 10 kΩ source resistor and load its output with 100 Ω — the output barely moves (millivolt class) where the bare divider arithmetic would predict disaster; that stiffness IS the divided output impedance.',
      'Find closed-loop bandwidth on the bench: fixed input amplitude, sweep frequency at gain 10 and gain 100 on the same part — the −3 dB points land near GBW/10 and GBW/100 (Calculator 2\'s prediction), the GBW law made visible.',
    ],
    mentorPromptSuggestions: [
      'Derive the non-inverting gain for me from the divider and the virtual short, then ask me to derive the inverting gain the same way.',
      'I need gain 200 at 20 kHz within 2%. Use the loop-gain rule to tell me the minimum GBW, stage by stage, for one, two and three stages.',
    ],
  },
  {
    id: 'comp-op-lesson-04',
    chapterId: 'comp-ch-07-op-amps',
    categoryId: 'comp-cat-07-op-amps',
    lessonNumber: 4,
    title: 'Types & Variants: General-Purpose, JFET/CMOS Input, Precision, High-Speed — and Comparators as a Distinct Class',
    subtitle: 'Six families, six jobs: input-stage technology sets bias current and Vos, output stage sets swing — and the comparator (LM393, open-collector, pull-up required) is NOT a slow op-amp but a different device with a different contract',
    estimatedMinutes: 30,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['active-semiconductor'],
    canonicalSectionNumbers: [5, 6],
    learningObjectives: [
      'Classify op-amps by input technology — bipolar (LM358/LM741), JFET (TL072), CMOS (rail-to-rail families) — and state what each buys (bias current, Vos, noise, common-mode range) and what it costs.',
      'Distinguish precision (low Vos/drift, chopper/zero-drift at the extreme), high-speed (high GBW and slew), and general-purpose parts by the datasheet lines that define them.',
      'State the comparator contract precisely: open-loop 1-bit output, speed specified as propagation delay, and for LM393-class parts an OPEN-COLLECTOR output that can only pull DOWN — a pull-up resistor to the logic supply is part of the device, drawn in Diagram 4/8.',
      'Explain why an op-amp makes a poor comparator (slow saturation recovery, no hysteresis unless added, output swing mismatched to logic) and a comparator makes a forbidden amplifier (no compensation — it oscillates in linear feedback).',
    ],
    prerequisiteLessonIds: ['comp-op-lesson-03'],
    nextLessonId: 'comp-op-lesson-05',
    tags: ['op-amp types', 'precision op-amp', 'JFET input', 'CMOS op-amp', 'rail-to-rail', 'comparator', 'LM393', 'open collector', 'pull-up resistor', 'zero drift', 'high speed op-amp'],
    sections: [
      {
        id: 'op-l04-s1',
        heading: '1. Input Technology Is Destiny: Bipolar, JFET, CMOS',
        bodyParagraphs: [
          'GENERAL-PURPOSE BIPOLAR (LM358, LM741): input bias currents in the tens-of-nanoamps class, Vos in the millivolts class, modest GBW (1 MHz class) — cheap, rugged, everywhere. LM358\'s input stage additionally works down to the negative rail, making it the default single-supply sensor amplifier; LM741 is its historic single ancestor (needs headroom from BOTH rails, ± supplies assumed). JFET INPUT (TL072): the JFET input pair drops bias current to picoamps class and raises input impedance enormously, at the price of higher Vos (millivolts-to-10 mV class) and an input common-mode range that stays away from the negative rail — and in older JFET families, phase reversal if that range is violated (Lesson 7). CMOS INPUT: picoamp-to-femtoamp bias, often paired with rail-to-rail input AND output stages for low-voltage single-supply work; Vos and noise vary widely by family, and input protection is more ESD-delicate.',
          'PRECISION parts attack Vos and its drift: trimmed bipolar designs reach tens of microvolts class; CHOPPER / ZERO-DRIFT (auto-zero) designs reach single-digit microvolts with near-zero drift by continuously measuring and cancelling their own offset — at the price of switching artefacts (ripple/charge injection) that audio and fast paths dislike. HIGH-SPEED parts attack GBW and slew together (tens-to-hundreds of MHz, hundreds of V/µs class): they demand the layout discipline of Chapter 6\'s gate loops (short feedback paths, solid decoupling, no breadboard at the top end) and are often NOT unity-gain stable — a minimum stable gain is a datasheet line, not a suggestion.',
        ],
        keyBullets: [
          'Bipolar input: nA bias, mV Vos, best low-frequency voltage noise class. JFET input: pA bias, higher Vos, good for high-impedance sensors. CMOS: lowest bias, rail-to-rail options, watch Vos/noise spread.',
          'Precision = Vos + drift + CMRR/PSRR at DC. Speed = GBW + slew + settling. No family wins both for free — Lesson 8\'s selection workflow prices the trade.',
        ],
      },
      {
        id: 'op-l04-s2',
        heading: '2. Comparators: a Distinct Class with an Open-Collector Contract (LM393)',
        bodyParagraphs: [
          'A COMPARATOR is an op-amp\'s open-loop behaviour engineered deliberately: one bit of output (which input is higher), speed specified as PROPAGATION DELAY (LM393 class ~microsecond; fast families reach nanoseconds), no internal compensation (it is never meant to sit in the linear region), and — in the LM393/LM339 class — an OPEN-COLLECTOR output: the output pin connects to an NPN transistor whose collector is the pin and whose emitter is ground. The output can therefore only pull DOWN (sink current, ~mA class) or FLOAT. A PULL-UP RESISTOR from the output to the positive logic supply is not an accessory — without it there is no high level at all (Diagram 8 draws the complete circuit). The compensating gifts: the pull-up may go to a DIFFERENT supply than the comparator\'s own (level translation, e.g. comparator on 12 V, logic on 5 V), multiple outputs can wire-AND together, and the output low is a solid near-ground.',
          'The distinction discipline runs both ways. OP-AMP AS COMPARATOR: works slowly — its compensation makes it crawl out of saturation (microseconds-to-tens-of-microseconds class recovery), its swing may not reach logic thresholds, and without hysteresis it chatters on slow/noisy inputs (Lesson 6 adds hysteresis properly). COMPARATOR AS AMPLIFIER: forbidden — no compensation means negative feedback oscillates; there is no linear region to design in. LM393 pin note: it is a DUAL comparator in DIP-8 with the SAME supply pins as the dual op-amps (8 = V+, 4 = GND) and outputs on pins 1 and 7 — but its input pins are NOT interchangeable with an LM358\'s job, and its outputs cannot source current: same silhouette, different contract, exactly the Lesson 2 trap in a new costume.',
        ],
        engineeringCallout: { type: 'classification-boundary', title: 'LM393 Is Not an Op-Amp Substitute — in Either Direction', text: 'LM393: open-collector output (pull-up REQUIRED, drawn in Diagrams 4 and 8), propagation-delay speed spec, no linear region. Drop it into an amplifier socket and it oscillates or rails; drop an LM358 into a fast comparator job and it answers a microsecond question in tens of microseconds. The schematic symbol looks similar; the contract is opposite.' },
      },
      {
        id: 'op-l04-s3',
        heading: '3. Instrumentation and Special-Function Amplifiers (the Honest Neighbours)',
        bodyParagraphs: [
          'The differential amplifier of Lesson 6, built from one op-amp and four resistors, inherits resistor-limited CMRR and low, unequal input impedances. The INSTRUMENTATION AMPLIFIER (three-op-amp classic topology, or integrated INA parts) exists to fix exactly those three faults: buffered inputs (both sides high-impedance), gain set by ONE resistor, and CMRR trimmed internally to 100 dB class. Current-sense amplifiers, difference amplifiers and programmable-gain parts are the same idea productised: an op-amp family member whose feedback network ships inside the package, laser-trimmed. Selection honesty (Lesson 8): below ~60 dB CMRR and modest gains, the discrete 4-resistor build is fine and cheap; above that, or with high source impedances, the integrated part is not a luxury — it is the only way the arithmetic closes (Calculator 3 shows the mismatch term).',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-op-06-comparator-pullup',
        title: 'Open-Collector Comparator Output: Pull-Up Sizing',
        latex: 'R_{PU} \\ge \\frac{V_{logic} - V_{OL}}{I_{sink,max}}, \\qquad t_{rise} \\approx 2.2\\, R_{PU} C_{load}',
        plainText: 'Pull-up must be large enough to respect the comparator sink-current limit when ON, small enough for the required rise time into the load capacitance when OFF',
        variables: [
          { symbol: 'R_{PU}', name: 'Pull-Up Resistor', unit: 'Ω', description: 'Between the open-collector output and the LOGIC supply (which need not equal the comparator supply)' },
          { symbol: 'V_{OL}', name: 'Output Low Voltage', unit: 'V', description: 'Near ground at rated sink current (tenths of a volt class — datasheet governs)' },
          { symbol: 'C_{load}', name: 'Load + Stray Capacitance', unit: 'F', description: 'Sets the rising-edge time constant — the open-collector speed tax' },
        ],
        engineeringNotes: 'Worked example: 5 V logic, sink budget 4 mA → RPU ≥ ~1.2 kΩ; 4.7 kΩ is the common bench choice, trading a slower rise for less sink current.',
        operatingAssumptions: ['LM393-class open-collector output.', 'Output low state sinking through the pull-up plus load current within rating.'],
      },
    ],
    workedCalculations: [
      {
        id: 'wc-op-04-pullup-design',
        title: 'LM393 Pull-Up Design: Sink Current and Rise Time Priced Together',
        scenario: 'An LM393 (dual comparator, DIP-8, supplies pins 8/4) runs from +12 V and must drive 5 V logic. Choose the pull-up to the +5 V rail: the comparator may sink up to a 4 mA design budget (conservative against its class rating), VOL ≈ 0.2 V at that current (class figure), and the output node carries ~50 pF of load + stray capacitance. Find the minimum RPU, pick a standard value, and price the rise time.',
        givenParameters: [
          { symbol: 'V_{logic}', value: '5.0', unit: 'V', description: 'Logic supply the pull-up ties to (NOT the comparator\'s 12 V)' },
          { symbol: 'I_{sink}', value: '4', unit: 'mA', description: 'Design sink budget when the output is low' },
          { symbol: 'C_{load}', value: '50', unit: 'pF', description: 'Load + stray capacitance at the output node (ILLUSTRATIVE bench figure)' },
        ],
        targetQuantity: 'Minimum RPU (kΩ), chosen value, rise time (ns)',
        steps: [
          { stepNumber: 1, label: 'Sink-current bound on RPU', formulaLatex: 'R_{PU} \\ge \\frac{V_{logic} - V_{OL}}{I_{sink}}', substitutionLatex: 'R_{PU} \\ge \\frac{5.0 - 0.2}{0.004} = 1200\\,\\Omega = 1.2\\,\\text{k}\\Omega', result: 'RPU must be ≥ 1.2 kΩ (smaller = more sink current than budgeted)', explanation: 'When the comparator output is ON (low), the full pull-up current flows into its output transistor. This bound protects the comparator; the next bound protects the timing.' },
          { stepNumber: 2, label: 'Choose 4.7 kΩ and price the rise', formulaLatex: 'I_{sink,actual} = \\frac{5.0 - 0.2}{4700}, \\qquad t_{rise} \\approx 2.2 R_{PU} C_{load}', substitutionLatex: 'I = 1.02\\,\\text{mA}, \\qquad t_{rise} \\approx 2.2 \\times 4700 \\times 50\\times10^{-12} \\approx 517\\,\\text{ns}', result: '4.7 kΩ → sink ≈ 1.0 mA, rise ≈ 0.52 µs (falling edge is transistor-driven, far faster)', explanation: 'The asymmetry IS the open-collector character: falling edges are actively pulled, rising edges drift up through RPU x C. At 10 kHz logic this is invisible; at 1 MHz it is the design. Smaller RPU buys rise time with sink current and power — the equation pair is the whole negotiation.' },
        ],
        finalAnswer: 'RPU ≥ 1.2 kΩ for a 4 mA sink budget | 4.7 kΩ chosen → ~1.0 mA sink, ~0.52 µs rise into 50 pF',
        engineeringConclusion: 'An open-collector output is a two-sided design: current when low, RC when high. Any schematic showing an LM393 output without a pull-up is unfinished — Diagrams 4 and 8 draw it every time.',
      },
    ],
    diagramIds: ['diag-op-04-types-variants-comparator'],
    calculatorIds: ['calc-op-05-schmitt-trigger-thresholds'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Propagation delay (comparator)', 'Output type: open-collector vs push-pull', 'Sink current & VOL'],
    commonMistakes: [
      'Substituting an LM393 for an LM358 (same DIP-8 silhouette, same supply pins) in an amplifier: open-collector outputs cannot source current and the part has no linear compensation — the "amplifier" rails or oscillates.',
      'Omitting the pull-up on an open-collector output and measuring a permanent low: the output transistor can only pull down; floating is not high.',
      'Using a slow op-amp as a comparator for a protection trip: saturation recovery delays the trip by microseconds-to-tens-of-microseconds — an eternity for a power stage.',
      'Assuming rail-to-rail INPUT implies rail-to-rail OUTPUT (or vice versa): they are separate datasheet lines describing separate stages.',
    ],
    benchMeasurementTips: [
      'Prove the open-collector contract on the bench: LM393 output with NO pull-up sits low/floating regardless of inputs; fit 4.7 kΩ to +5 V and the same circuit snaps between ~0.2 V and 5 V. One resistor, whole lesson.',
      'Compare edges: scope an LM358-as-comparator and an LM393 on the same 10 kHz square input — the op-amp\'s rounded, delayed transitions vs the comparator\'s decisive edges (with its RC-limited rise) is the family difference in one screenshot.',
    ],
    mentorPromptSuggestions: [
      'I have LM358, TL072, LM741 and LM393 on the bench. For each of five jobs (sensor buffer, audio gain, battery threshold switch, high-Z piezo front end, precision DC gain) pick the part and defend it.',
      'Explain open-collector outputs to me until I can size a pull-up for both a sink-current limit and a rise-time limit without help.',
    ],
  },
];
