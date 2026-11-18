import type { ComponentLesson } from '../../types';

export const PWR_LESSONS_PART_2: ComponentLesson[] = [
  {
    id: 'comp-pwr-lesson-05',
    chapterId: 'comp-ch-09-power-management',
    categoryId: 'comp-cat-09-power-management-ics',
    lessonNumber: 5,
    title: 'Datasheet Parameters: Dropout vs Current & Temperature, Line/Load Regulation, Quiescent Current, Ripple Rejection, Thermal Resistance, Current Limit & SOA',
    subtitle: 'Eight parameters, each read the professional way: at YOUR current, YOUR temperature, YOUR ripple frequency — dropout curves, regulation bands in millivolts, Iq as a battery budget, PSRR in dB converted to output ripple, and protection limits with their exact conditions',
    estimatedMinutes: 32,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['active-semiconductor'],
    canonicalSectionNumbers: [7, 11],
    learningObjectives: [
      'Read a dropout CURVE (VDO vs Iout, with temperature as a parameter) and extract the design figure at the worst corner — never the headline typical at light load.',
      'Convert line and load regulation between % and millivolts and budget them against the load\'s supply tolerance.',
      'Price quiescent current two ways: its negligible share at full load and its total dominance of battery life at sleep load (Calculator 5\'s limitation, quantified).',
      'Convert ripple rejection / PSRR from dB into output ripple volts, apply the thermal chain with the correct Rθ for the mounting, and read current-limit and SOA figures with their conditions (foldback vs brick-wall, pulse vs DC).',
    ],
    prerequisiteLessonIds: ['comp-pwr-lesson-03'],
    nextLessonId: 'comp-pwr-lesson-06',
    tags: ['dropout voltage', 'line regulation', 'load regulation', 'quiescent current', 'Iq', 'PSRR', 'ripple rejection', 'thermal resistance', 'current limit', 'SOA', 'datasheet'],
    sections: [
      {
        id: 'pwr-l05-s1',
        heading: '1. Dropout and Regulation: the Numbers at Your Corner, Not the Cover Page',
        bodyParagraphs: [
          'DROPOUT VOLTAGE VDO is specified as a curve, not a constant: it grows with load current (the pass device needs more drive/saturation headroom) and moves with temperature (direction depends on pass technology — bipolar pass devices typically need MORE headroom cold; MOSFET RDS(on)-set dropout grows hot). AMS1117 class: 1.1–1.3 V class, specified at 800 mA. 7805 class: ~2 V class at full current. The design figure is VDO at (Iout max, worst temperature) plus margin — and margin is not wasted: ripple rejection collapses as the device approaches dropout, so Calculator 4\'s 0.3–0.5 V class margin guidance buys PSRR as well as regulation. LINE REGULATION (ΔVout per ΔVin, often %/V or total mV over the input range) and LOAD REGULATION (ΔVout from light to full load) define the output band the load actually sees: a "5 V" rail with 1% load regulation wanders 50 mV with load — fine for a fan, a failed specification for a 12-bit ADC reference supply. Convert everything to millivolts at the load and compare with the load\'s own tolerance before choosing the part.',
          'QUIESCENT CURRENT Iq (linear: ground-pin current) is two different parameters wearing one name. At full load it is a rounding error in efficiency (Lesson 1). At sleep load it IS the load: a 78xx-class part drawing 5 mA class Iq empties a 2,000 mAh cell in ~400 hours doing nothing at all, while a modern LDO at 1 µA class stretches the same idle budget past two decades (cell self-discharge becomes the limit first). Battery products therefore specify Iq at the SLEEP operating point (light load, where some parts\' Iq rises as their control loops change mode — read the Iq vs Iout curve, not just the headline). Switching converters state the same idea as no-load input current / shutdown current: shutdown (EN pin) figures in the µA class are what make multi-year sensor nodes possible.',
        ],
        keyBullets: [
          'Dropout: read the curve at your Iout and worst temperature; AMS1117 1.1–1.3 V class (specified at 800 mA), 7805 ~2 V class, LM317 ~3 V class at full current (class figures — exact datasheet governs).',
          'Regulation: convert % to mV at your Vout and judge against the LOAD\'s tolerance, not against other regulators.',
          'Iq: the sleep-state battery budget. 5 mA class (78xx) vs µA class (modern LDO) is a 1000x idle-life difference.',
        ],
      },
      {
        id: 'pwr-l05-s2',
        heading: '2. Ripple Rejection, Thermal Resistance, Current Limit & SOA',
        bodyParagraphs: [
          'RIPPLE REJECTION (linear) / PSRR is quoted in dB at a stated frequency — and it FALLS with frequency (the error amplifier runs out of gain) and near dropout. Convert before trusting: output ripple = input ripple / 10^(dB/20). 60 dB at the ripple frequency divides by 1,000; 30 dB divides by only ~32. For switching converters the corresponding figure is the output ripple itself (mVpp at stated Vin/Iout/capacitors) plus the input-reflected ripple your source must tolerate. THERMAL RESISTANCE was built in Lesson 3: RθJC is the device\'s, RθJA belongs to the test board — copy either into a different mounting and the number is fiction; the worked calculation below runs a full corner audit. CURRENT LIMIT comes in flavours with opposite failure behaviour: BRICK-WALL (constant current into a short — maximum dissipation at short, P ≈ Vin x Ilim), FOLDBACK (limit current falls as Vout falls — kinder to the pass device, but can refuse to start into loads that look like shorts, e.g. discharged bulk capacitors or lamps), and HICCUP (switching converters: burst retries — gentle thermals, slow recovery). SOA (safe operating area) for the pass device bounds the (V, I) combinations over time: a linear regulator starting into a large discharged capacitor sits at high V AND limit current simultaneously — inside the DC SOA or not is a datasheet-curve question, not a hope (Lesson 7\'s inrush failure lives here).',
        ],
        engineeringCallout: { type: 'design-rule', title: 'Read the Conditions Column First', text: 'Every figure in this lesson carries conditions (current, temperature, frequency, mounting, pulse width). The professional habit: for each parameter you rely on, say its conditions aloud and check your design sits inside them. A typical at 25 °C and light load is marketing; the curve at your corner is engineering.' },
      },
      {
        id: 'pwr-l05-s3',
        heading: '3. The Corner Audit Habit',
        bodyParagraphs: [
          'Datasheet literacy becomes a procedure: list the corners (Vin min/max x Iout min/max x temperature extremes), and for each parameter name the corner that stresses it — dropout at (Vin min, Iout max, worst temp), dissipation at (Vin max, Iout max, Ta max), start-up SOA at (Vin max, discharged output), Iq at (sleep load, battery max voltage for leakage paths). The worked calculation runs the two conversions students most often skip: PSRR into millivolts of output ripple, and a load-regulation band into the load\'s own tolerance language.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-pwr-08-psrr-regulation',
        title: 'Ripple Rejection and Regulation Bands, Converted',
        latex: 'V_{ripple,out} = \\frac{V_{ripple,in}}{10^{PSRR_{dB}/20}}, \\qquad \\Delta V_{load} = \\frac{\\%\\,\\text{load reg}}{100} \\times V_{out}',
        plainText: 'Output ripple = input ripple divided by 10^(PSRR/20) (60 dB = /1000); load regulation in % converts directly to millivolts at the output',
        variables: [
          { symbol: 'PSRR_{dB}', name: 'Ripple Rejection at the Ripple Frequency', unit: 'dB', description: 'Must be read at YOUR ripple frequency (100/120 Hz rectifier ripple vs 150 kHz+ switching ripple are different worlds)' },
          { symbol: '\\Delta V_{load}', name: 'Load Regulation Band', unit: 'V', description: 'Total output movement from minimum to maximum load — budget it against the load tolerance' },
        ],
        engineeringNotes: 'Near dropout, PSRR degrades sharply regardless of the headline figure — another reason Calculator 4 demands headroom margin.',
        operatingAssumptions: ['Small-signal linear behaviour in regulation.', 'Ripple frequency inside the quoted PSRR conditions.'],
        linkedCalculatorId: 'calc-pwr-04-ldo-headroom',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-pwr-05-datasheet-conversions',
        title: 'Two Conversions: 1 Vpp of Input Ripple Through 60 dB, and a 0.5% Load-Regulation Band',
        scenario: 'Part A: an LDO post-regulates a buck output carrying 1.0 Vpp of switching-frequency ripple (ILLUSTRATIVE input figure). The LDO\'s ripple rejection at that frequency is 60 dB (entered class figure — the exact part\'s PSRR-vs-frequency curve governs). Find the output ripple. Part B: a 5 V regulator specifies 0.5% load regulation. Express the band in mV and judge it for (i) a relay coil rail and (ii) the reference supply of a 12-bit ADC (LSB = 5 V/4096 ≈ 1.22 mV).',
        givenParameters: [
          { symbol: 'V_{ripple,in}, PSRR', value: '1.0 Vpp, 60 dB', unit: '—', description: 'Ripple at the LDO input and rejection at that frequency' },
          { symbol: '\\text{Load reg}', value: '0.5 % of 5 V', unit: '—', description: 'Total band, light to full load' },
        ],
        targetQuantity: 'A: output ripple (mVpp) · B: band (mV) and the two verdicts',
        steps: [
          { stepNumber: 1, label: 'Part A — PSRR conversion', formulaLatex: 'V_{ripple,out} = \\frac{V_{ripple,in}}{10^{60/20}}', substitutionLatex: 'V_{ripple,out} = \\frac{1.0}{1000} = 1.0\\,\\text{mVpp}', result: '1.0 mVpp at the output — the hybrid architecture\'s whole argument in one line', explanation: 'This is why Lesson 8 pairs a buck (efficiency) with an LDO (quiet): the LDO does not need to drop much voltage to divide ripple by 1,000 — it needs headroom above dropout and PSRR at the switching frequency, both checked in Calculator 4 / this lesson.' },
          { stepNumber: 2, label: 'Part B — load regulation in millivolts', formulaLatex: '\\Delta V = 0.005 \\times 5\\,\\text{V}', substitutionLatex: '\\Delta V = 25\\,\\text{mV} \\;(\\approx 20\\,\\text{LSB of the 12-bit ADC})', result: '25 mV band: (i) relay rail — irrelevant, passes trivially; (ii) ADC reference supply — fails by ~20 LSB if the ADC references the rail', explanation: 'Same regulator, opposite verdicts: parameters are judged against the LOAD\'s tolerance. The ADC case is solved by a reference (Lesson 4), not by a tighter regulator.' },
        ],
        finalAnswer: 'A: 1.0 mVpp output ripple | B: 25 mV band — passes a relay rail, fails as a 12-bit ADC reference (~20 LSB)',
        engineeringConclusion: 'Convert every datasheet percentage and dB into volts at the load before deciding anything. Datasheets speak in ratios; loads live in millivolts.',
      },
    ],
    diagramIds: ['diag-pwr-05-datasheet-curves-limits'],
    calculatorIds: ['calc-pwr-04-ldo-headroom', 'calc-pwr-02-linear-thermal'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Dropout curve VDO(Iout, T)', 'Line/load regulation', 'Iq vs load', 'PSRR vs frequency', 'RθJC/RθJA', 'Current limit type & SOA'],
    commonMistakes: [
      'Designing dropout from the headline typical at 25 °C/light load: the curve at full current and temperature extreme is the design figure.',
      'Judging Iq at full load: its damage is done at sleep load, where it can exceed the load itself by 1000x.',
      'Quoting PSRR at 120 Hz for a part post-regulating a 150 kHz buck: PSRR is a curve over frequency — read it at the ripple\'s frequency.',
      'Assuming current limit = protection solved: brick-wall limiting into a short at Vin(max) is the maximum-dissipation state, and foldback can refuse legitimate start-ups.',
    ],
    benchMeasurementTips: [
      'Measure load regulation directly: Vout at 10% and 100% load with the DMM at the LOAD pins (Kelvin sense — lead drops at amp currents fake regulation error, Chapter 1).',
      'Measure dropout on the bench: raise load to maximum, lower Vin slowly, and note where Vout starts following Vin down — that knee, at your current, is your part\'s real VDO today.',
    ],
    mentorPromptSuggestions: [
      'Hand me a regulator datasheet\'s key figures and make me extract the design values at my corner (current, temperature, ripple frequency) — correct my condition-blind readings.',
      'My battery product dies in weeks on standby. Price the Iq budget with me and show me where the 1000x hides.',
    ],
  },
  {
    id: 'comp-pwr-lesson-06',
    chapterId: 'comp-ch-09-power-management',
    categoryId: 'comp-cat-09-power-management-ics',
    lessonNumber: 6,
    title: 'Flagship Applications with Worked Calculations: LM317 Adjustable Supply, 7805 Thermal Design & the Buck Loss Budget',
    subtitle: 'Three complete designs, each closed end-to-end: the LM317 5 V supply (divider, minimum load, capacitors, headroom), the 7805 on 12 V (dissipation, no-sink verdict, heatsink chain that passes), and the 12→5 V / 2 A buck (duty, ripple, conduction-loss budget, efficiency bound)',
    estimatedMinutes: 38,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['active-semiconductor'],
    canonicalSectionNumbers: [6, 8, 9],
    learningObjectives: [
      'Design an LM317 supply completely: divider from Calculator 1, minimum-load check, input/output capacitor roles, dropout headroom at the input\'s worst trough, and the dissipation the package must shed.',
      'Run a 7805 thermal design to a verdict: dissipation at the corner, Tj without a heatsink (fail), the heatsink chain that passes, and the honest alternative (lower the input or switch topology).',
      'Close a buck design\'s first-pass budget: duty, ripple/peak current (Lesson 3), conduction losses per switch, total loss, and the conduction-only efficiency upper bound — with switching/drive/magnetics losses named as the remaining gap.',
      'Apply the flagship habit: every design ends with its limits audited at the corner, not at the nominal point.',
    ],
    prerequisiteLessonIds: ['comp-pwr-lesson-05'],
    nextLessonId: 'comp-pwr-lesson-07',
    tags: ['LM317 design', '7805 heatsink', 'thermal design', 'buck converter design', 'loss budget', 'flagship', 'worked calculations', 'LM2596'],
    sections: [
      {
        id: 'pwr-l06-s1',
        heading: '1. Flagship A — the LM317 5 V Adjustable Supply, Complete',
        bodyParagraphs: [
          'DESIGN (Calculator 1 anchor): R1 = 240 Ω, R2 = 720 Ω fitted gives Vout = 5.036 V; R2 = 713 Ω class (715 Ω E96) lands on 5.000 V. Divider current 5.21 mA doubles as the minimum load, so the supply regulates down to zero external load. CAPACITORS: the input capacitor (0.1 µF ceramic class at the pins, plus bulk electrolytic on an unregulated feed) keeps the input impedance low at the device; the output capacitor (1 µF class tantalum/electrolytic per the classic datasheet guidance — the exact part\'s stability requirements govern, a theme Lesson 7 expands) holds transient response. An ADJ-to-ground capacitor (10 µF class) raises ripple rejection markedly (datasheet application curves) — with a protection diode across OUT–ADJ if the output capacitor can discharge backwards through the device at input-short (the classic LM317 protection-diode note). HEADROOM: the input must hold ≥ Vout + VDO ≈ 5 + 3 = 8 V class at the ripple TROUGH at full load (Lesson 5\'s corner rule) — an unregulated 9 V nominal feed whose trough sags to 7.5 V fails this design while "averaging" fine. DISSIPATION at a 12 V feed and 1 A: (12−5) x 1 + Iq term ≈ 7 W class — Flagship B\'s thermal problem in an adjustable costume; the same heatsink audit applies.',
        ],
      },
      {
        id: 'pwr-l06-s2',
        heading: '2. Flagship B — the 7805 Thermal Design and the Heatsink Decision (Calculator 2 Anchor)',
        bodyParagraphs: [
          'THE AUDIT: 12 V in, 5 V out, 1 A load, Iq 5 mA class, Ta = 25 °C, TO-220 RθJA = 50 °C/W class entered figure (board-dependent — the exact mounting governs), RθJC = 5 °C/W class, sink chain (interface + sink) = 7 °C/W class, Tj limit 125 °C entered. Dissipation P = (12−5)(1) + 12(0.005) = 7.06 W. WITHOUT a heatsink: Tj = 25 + 7.06 x 50 = 378 °C — not a marginal fail but an absurd one; the real part would enter thermal shutdown around its protection threshold and cycle (Lesson 7), delivering a pulsing 5 V rail. WITH the entered heatsink chain: Tj = 25 + 7.06 x (5 + 7) = 109.7 °C — inside 125 °C, but with only ~15 °C of margin at a benign 25 °C ambient: inside a 50 °C enclosure the same design computes 134.7 °C and FAILS. The flagship verdict is therefore conditional and honest: heatsink mandatory, margin thin, and the professional alternatives priced alongside — drop the input (a 9 V feed cuts P to ~4.1 W), split the load, or pre-regulate with a buck and let an LDO finish (Lesson 8). A thermal design that does not state its ambient is a rumour.',
        ],
        engineeringCallout: { type: 'thermal-derating', title: 'The Heatsink Decision Is Arithmetic, Not Folklore', text: 'P x RθJA vs the limit decides "no sink"; P x (RθJC + sink) vs the limit at the WORST ambient decides the sink size. Both computations take one minute (Calculator 2) — the cost of skipping them is a product that works on the bench in winter and cycles in the field in summer.' },
      },
      {
        id: 'pwr-l06-s3',
        heading: '3. Flagship C — the Buck Loss Budget (Calculator 3 Anchor) and What Remains Unpriced',
        bodyParagraphs: [
          'THE BUDGET: 12 V → 5 V at 2 A, L = 33 µH, f = 150 kHz, synchronous switches at RDS(on) = 100 mΩ class each (entered figures — hot values would be higher, Lesson 5). From Lesson 3: D = 0.4167, ΔIL = 0.589 A, Ipk = 2.29 A. Conduction losses: high-side conducts for D: P = I²R·D = 4 x 0.1 x 0.4167 = 0.167 W; low-side for (1−D): 4 x 0.1 x 0.5833 = 0.233 W; total conduction = 0.40 W against Pout = 10 W → conduction-only efficiency bound 96.2%. UNPRICED, and named so the bound is never quoted as a measurement: switching loss (voltage/current overlap at each transition — Chapter 6\'s engine prices its form), gate-drive loss (Qg x Vdrive x f per device), inductor DCR loss (I² x DCR — at 2 A and 50 mΩ class DCR another 0.2 W class) and core loss, catch-diode loss in asynchronous designs (Vf x I x (1−D) — at 0.4 V class and 2 A that alone is 0.47 W, which is why synchronous rectification exists), controller consumption, and capacitor ESR heating. A real LM2596-class asynchronous design at this point lands in the 80–90% class efficiency region; the flagship habit is to budget each term, measure the total, and reconcile — never to publish the bound.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-pwr-09-flagship-audit',
        title: 'The Flagship Audit Set (One Line per Design)',
        latex: 'V_{out} = 1.25\\left(1 + \\frac{R_2}{R_1}\\right) + I_{ADJ}R_2, \\quad T_j = T_a + P_D R_{\\theta}, \\quad P_{cond,buck} = I^2 R_{DS} \\big(D + (1-D)\\big)_{\\text{per switch}}',
        plainText: 'Set-point (LM317 law), thermal verdict (Tj chain), conduction budget (each switch pays I²R for its conduction fraction)',
        variables: [
          { symbol: 'P_{cond}', name: 'Conduction Loss per Switch', unit: 'W', description: 'High-side pays at duty D, low-side at (1−D); diode designs pay Vf·I·(1−D) on the freewheel side instead' },
        ],
        engineeringNotes: 'The three flagships share one skeleton: ideal law → real limits at the corner → verdict with margin stated. Any design review that skips the middle step is a hope, not a design.',
        operatingAssumptions: ['Corners as stated per flagship.', 'Class figures entered explicitly; exact datasheets govern production.'],
      },
    ],
    workedCalculations: [
      {
        id: 'wc-pwr-06-7805-thermal-verdict',
        title: 'The 7805 Verdict, Computed: No-Sink Absurdity, Sink Pass, Enclosure Fail',
        scenario: '7805, 12 V in, 5 V out, 1 A, Iq 5 mA class, Tj limit 125 °C. RθJA = 50 °C/W class (no sink), RθJC = 5 °C/W class, sink chain = 7 °C/W class. Compute Tj at Ta = 25 °C without and with the heatsink, then re-check the heatsunk case at Ta = 50 °C (closed enclosure). Calculator 2 reproduces the 25 °C figures exactly.',
        givenParameters: [
          { symbol: 'P_D', value: '7.06', unit: 'W', description: 'From (12−5)(1) + 12(0.005) — Lesson 1\'s figure' },
          { symbol: 'R_{\\theta}', value: '50 / (5 + 7)', unit: '°C/W class', description: 'No-sink RθJA / heatsunk chain (entered class figures)' },
        ],
        targetQuantity: 'Tj in three states and the design verdict',
        steps: [
          { stepNumber: 1, label: 'No heatsink, and heatsunk at 25 °C', formulaLatex: 'T_j = T_a + P_D R_{\\theta}', substitutionLatex: 'T_{j,\\text{bare}} = 25 + 7.06(50) = 378\\,°\\text{C}, \\quad T_{j,\\text{sink}} = 25 + 7.06(12) = 109.7\\,°\\text{C}', result: 'Bare: 378 °C (impossible — protection cycling in practice) · Heatsunk: 109.7 °C (passes 125 °C with ~15 °C margin)', explanation: 'Calculator 2\'s anchor case. The bare figure being physically absurd is the point: the model is telling you the operating point cannot exist in steady state.' },
          { stepNumber: 2, label: 'Heatsunk at enclosure ambient 50 °C', formulaLatex: 'T_j = 50 + 7.06(12)', substitutionLatex: 'T_j = 50 + 84.7 = 134.7\\,°\\text{C} > 125\\,°\\text{C}', result: 'FAILS at 50 °C ambient — margin was an ambient assumption, not a property', explanation: 'Fixes, priced: a bigger sink (chain 7 → 4 °C/W class gives Tj = 50 + 7.06 x 9 = 113.5 °C, pass), a 9 V feed (P ≈ 4.06 W → Tj = 50 + 4.06 x 12 = 98.7 °C, comfortable), or buck pre-regulation (Lesson 8). State the ambient in every thermal claim you ever make.' },
        ],
        finalAnswer: 'Bare 378 °C (void) | Heatsunk 109.7 °C at 25 °C ambient (pass, thin) | 134.7 °C at 50 °C ambient (fail — resize sink, drop the feed, or switch topology)',
        engineeringConclusion: 'Thermal design is a corner audit like any other: dissipation at (Vin max, Iout max), Rθ for the real mounting, limit checked at the real ambient. Flagship B\'s numbers are Calculator 2\'s defaults so the verdict can be re-run, not just read.',
        thermalAndDeratingCheck: 'This entire worked calculation IS the thermal check; the derating rule it teaches: keep ≥ 25 °C class margin between computed Tj and the limit at worst ambient, or expect Lesson 7\'s cycling.',
      },
    ],
    diagramIds: ['diag-pwr-06-flagship-applications'],
    calculatorIds: ['calc-pwr-01-lm317-output', 'calc-pwr-02-linear-thermal', 'calc-pwr-03-buck-duty-loss'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['LM317 application capacitors & protection diodes', '7805 RθJC / heatsink selection', 'Buck efficiency curves vs the loss budget'],
    commonMistakes: [
      'Auditing thermals at nominal Vin and room ambient: the corner is (Vin max, Iout max, Ta max) — Flagship B fails exactly there.',
      'Quoting the buck conduction bound (96.2%) as the design efficiency: diode, DCR, switching and drive losses are still unpaid.',
      'Omitting the LM317 ADJ capacitor\'s protection diode on a design with a large output capacitor: input-short back-discharge is a documented device killer.',
      'Checking LM317 headroom at the input\'s average voltage instead of its ripple trough at full load.',
    ],
    benchMeasurementTips: [
      'Close the thermal loop empirically: run Flagship B heatsunk at full load for 20 minutes, measure case temperature with a thermocouple, and back out the real chain Rθ = (Tcase − Ta)/P — compare with the entered class figures and file YOUR mounting\'s number.',
      'Reconcile the buck: measure Pin and Pout at the flagship point; the gap vs the 0.40 W conduction budget is the unpriced losses made visible — attribute at least the diode/DCR terms before redesigning anything.',
    ],
    mentorPromptSuggestions: [
      'Audit my LM317 design like Flagship A: divider, minimum load, capacitors, headroom at the trough, dissipation — ask me for each input you need.',
      'My 7805 design passes at 25 °C. Re-run my thermal verdict at my real enclosure ambient and price my three fixes.',
    ],
  },
  {
    id: 'comp-pwr-lesson-07',
    chapterId: 'comp-ch-09-power-management',
    categoryId: 'comp-cat-09-power-management-ics',
    lessonNumber: 7,
    title: 'Failure Modes & Troubleshooting: Thermal Shutdown Cycling, Output-Capacitor ESR Oscillation, Reverse Polarity & Inrush',
    subtitle: 'How power stages actually die and lie: the rail that pulses as the die heats and cools, the LDO that oscillates because its output capacitor is too GOOD, the reversed input that kills in milliseconds, and the start-up surge that trips limits and stresses the SOA',
    estimatedMinutes: 30,
    difficulty: 'Advanced',
    deviceClassificationsCovered: ['active-semiconductor'],
    canonicalSectionNumbers: [12, 13, 14],
    learningObjectives: [
      'Recognise thermal shutdown cycling from its signature (output present, collapses, recovers — period set by thermal time constants) and fix the heat path rather than the regulator.',
      'Explain LDO oscillation from output-capacitor ESR: the ESR zero that many bipolar LDO loops are compensated around, why a pure ceramic (near-zero ESR) can destabilise classic parts, and the datasheet\'s capacitor window as the contract.',
      'Price reverse-polarity and reverse-current damage paths (input reversal, output back-feed from a second supply/battery) and the standard protections (series diode, ideal-diode MOSFET, output blocking).',
      'Compute start-up inrush into a discharged output capacitor (energy ½CV², peak current set by loop resistance/limit) and match soft-start / foldback behaviour to the load\'s start-up needs.',
    ],
    prerequisiteLessonIds: ['comp-pwr-lesson-06'],
    nextLessonId: 'comp-pwr-lesson-08',
    tags: ['thermal shutdown', 'oscillation', 'output capacitor ESR', 'reverse polarity', 'inrush current', 'soft start', 'foldback', 'troubleshooting', 'failure modes'],
    sections: [
      {
        id: 'pwr-l07-s1',
        heading: '1. Thermal Shutdown Cycling & the Oscillation That Is Really a Capacitor',
        bodyParagraphs: [
          'THERMAL SHUTDOWN CYCLING: the protection thermostat (threshold in the 125–175 °C class region by family — datasheet governs) turns the pass device OFF when the die overheats and back ON after a hysteresis of degrees-to-tens-of-degrees. The board signature is unmistakable once seen: output correct for seconds-to-minutes, collapses, recovers, repeats — period lengthening as the heatsink warms. It is the regulator WORKING AS DESIGNED against a thermal design that failed (Lesson 6) or a load fault (partial short) that arrived later. The troubleshooting discipline: measure the period and the case temperature, compute the dissipation from measured Vin/Vout/Iout, and fix the heat path or the load — replacing the regulator changes nothing, and "it only fails when warm / under full load / in the enclosure" is this failure introducing itself. Adjacent thermal lies: a regulator can also pass every bench test at 25 °C and cycle only at the product\'s real ambient (Flagship B\'s enclosure corner).',
          'OUTPUT-CAPACITOR ESR OSCILLATION (LDOs especially): the regulator\'s control loop is compensated assuming a pole/zero structure at its output — classically, the output capacitor\'s ESR contributes a ZERO the loop design relies on. Fit a large pure-ceramic capacitor (ESR in the mΩ class) where the datasheet window expects a tantalum/electrolytic ESR band (tenths-of-ohms to ohms class for classic bipolar LDOs), and phase margin evaporates: the "DC" output carries MHz-class oscillation, the average voltage may even read correctly on a DMM, and downstream circuits misbehave radioactively. The mirror fault exists too: a dried-out electrolytic whose ESR climbed out of the window top. Modern LDOs are specified "stable with ceramic" — the datasheet capacitor section is the contract either way: type, value RANGE (too much capacitance also bends loops), and ESR window. Diagram 7 draws the waveform; the bench test is a scope on AC coupling at the output, because a DMM will swear this rail is perfect.',
        ],
        keyBullets: [
          'Thermal cycling signature: periodic collapse/recovery, warm package, correct behaviour when cold or lightly loaded.',
          'ESR oscillation signature: HF hash on the output (scope, AC-coupled), DMM reads fine, fault changes when the output capacitor type changes.',
          'Both failures survive regulator replacement indefinitely — they live in the design around the part, not in the part.',
        ],
      },
      {
        id: 'pwr-l07-s2',
        heading: '2. Reverse Polarity, Back-Feed & Inrush: the Fast Killers',
        bodyParagraphs: [
          'REVERSE POLARITY: most regulator ICs have no reverse-input protection — the die\'s substrate junctions conduct, and supply-class currents destroy the part (and sometimes the source) in milliseconds. Board-level answers: a series Schottky (simple, costs its Vf x I as heat — at 2 A a 0.4 V class drop is 0.8 W), a P-MOSFET ideal-diode arrangement (Chapter 6 — mΩ-class loss, the professional default at current), or a bridge where polarity is truly unknown (two diode drops, last resort). REVERSE CURRENT / BACK-FEED is the quiet sibling: a regulator output held up by a second source (USB + battery products, a large output capacitor discharging at input-off, a dual-supply load) can drive current BACKWARDS through a pass device never designed for it — many LDO datasheets now state a reverse-current behaviour explicitly; where they do not, a blocking diode or a part specified for it is the design answer. INRUSH: at power-up the discharged output capacitor is a momentary short: the regulator runs at current limit with nearly full Vin across its pass device — the SOA corner of Lesson 5 — while the capacitor charges with energy ½CV² (the worked calculation prices a bench-scale case). Foldback limits can refuse to start heavy capacitive loads entirely (the limit at low Vout is below the charging demand); soft-start circuits exist precisely to walk this corner gently. Repeated hot-plug events also pit connector contacts and stress input capacitors — inrush is a system design item, not a regulator footnote.',
        ],
        engineeringCallout: { type: 'safety-warning', title: 'Mains-Derived Inputs: Bench Discipline for This Whole Lesson', text: 'All projects and tests in this chapter use low-voltage DC sources (bench supplies, batteries, USB-class feeds) — never mains wiring. Where a product input derives from mains, that side belongs to certified adapter modules; the regulator design begins at their low-voltage output. Reverse-polarity and inrush tests are run on current-limited supplies, first time, every time.' },
      },
      {
        id: 'pwr-l07-s3',
        heading: '3. The Troubleshooting Order for a Dead or Lying Rail',
        bodyParagraphs: [
          'Work the rail in this order (the chapter\'s troubleshooting guide formalises six scenarios): (1) INPUT at the pins under load — present, correct polarity, above dropout at its trough? Half of "regulator faults" are upstream. (2) HEAT — package temperature and the dissipation arithmetic from measured values: cycling and shutdown live here. (3) OUTPUT with a SCOPE, not only a DMM — oscillation and ripple are invisible to averages. (4) LOAD — disconnect and substitute a known resistive load at partial current: separates regulator faults from load faults instantly. (5) THE CAPACITORS — type/value/ESR against the datasheet window, and age (electrolytics dry out; a rail that worked for years and now oscillates is confessing). (6) THE MAP — Lesson 2\'s pin/tab audit, because a board built wrong fails exactly like a board that broke. Only after all six is "replace the regulator" a diagnosis rather than a ritual.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-pwr-10-inrush-energy',
        title: 'Start-Up Inrush: Capacitor Energy and Peak Current',
        latex: 'E = \\frac{1}{2} C V^2, \\qquad I_{pk} \\approx \\frac{V_{in}}{R_{loop}} \\;(\\text{unlimited case}), \\qquad t_{charge} \\approx \\frac{C V_{out}}{I_{limit}} \\;(\\text{limited case})',
        plainText: 'Charging energy is ½CV²; without limiting, peak current is set by total loop resistance; with current limiting, charge time is C x V / Ilimit — the SOA dwell the pass device must survive',
        variables: [
          { symbol: 'R_{loop}', name: 'Total Loop Resistance', unit: 'Ω', description: 'Source + wiring + capacitor ESR + switch resistance — the only thing between the rail and a discharged capacitor' },
          { symbol: 'I_{limit}', name: 'Regulator Current Limit', unit: 'A', description: 'Sets the limited-case charge time and the pass-device stress duration' },
        ],
        engineeringNotes: 'Foldback limits reduce Ilimit at low Vout precisely where charging starts — the interaction that makes some supplies refuse capacitive loads (Section 2).',
        operatingAssumptions: ['Capacitor initially discharged.', 'Constant limit in the limited case (brick-wall approximation).'],
      },
    ],
    workedCalculations: [
      {
        id: 'wc-pwr-07-inrush-priced',
        title: 'Inrush Priced: 470 µF Charged to 12 V, Unlimited and Limited',
        scenario: 'A 12 V input feeds a board whose input bulk capacitor is 470 µF, initially discharged. Total loop resistance (source, wiring, ESR) is 0.5 Ω (entered bench figure). Part A: unlimited peak current and stored energy. Part B: the board\'s regulator limits at 1.5 A while charging its output capacitor bank of the same 470 µF to 5 V — estimate the charge time at the limit and state the SOA question it poses.',
        givenParameters: [
          { symbol: 'C, V', value: '470 µF, 12 V (in) / 5 V (out)', unit: '—', description: 'Bulk capacitance and charge targets' },
          { symbol: 'R_{loop}, I_{limit}', value: '0.5 Ω, 1.5 A', unit: '—', description: 'Entered loop resistance; regulator limit (brick-wall approximation)' },
        ],
        targetQuantity: 'A: Ipk and E · B: charge time and the SOA verdict question',
        steps: [
          { stepNumber: 1, label: 'Part A — unlimited peak and energy', formulaLatex: 'I_{pk} = \\frac{V}{R_{loop}}, \\quad E = \\frac{1}{2} C V^2', substitutionLatex: 'I_{pk} = \\frac{12}{0.5} = 24\\,\\text{A}, \\quad E = 0.5 \\times 470\\times10^{-6} \\times 144 = 33.8\\,\\text{mJ}', result: '24 A initial peak (decaying with τ = RC = 235 µs), 33.8 mJ stored', explanation: 'The energy is small; the PEAK is the problem — 24 A pits connectors, sags the source for every other load, and can weld relay contacts. NTC inrush limiters, precharge resistors and hot-swap controllers (Chapter 12\'s family) exist for exactly this number.' },
          { stepNumber: 2, label: 'Part B — limited charge time and SOA dwell', formulaLatex: 't \\approx \\frac{C V_{out}}{I_{limit}}', substitutionLatex: 't \\approx \\frac{470\\times10^{-6} \\times 5}{1.5} = 1.57\\,\\text{ms}', result: '≈ 1.6 ms at the limit, with up to (12−0) V across the pass device at the first instant', explanation: 'For ~1.6 ms the pass device sits near the (high-V, limit-I) corner: the datasheet SOA curve at ms pulse widths is the document that says whether this start is free or is slowly eating the device. Foldback would stretch the time (lower limit at low Vout) or stall the start entirely — check by testing start-up into the real load, discharged, at Vin(max), repeatedly.' },
        ],
        finalAnswer: 'A: Ipk ≈ 24 A, E = 33.8 mJ | B: t ≈ 1.6 ms at 1.5 A limit — verify against the pass device SOA at ms widths, at Vin(max), discharged load',
        engineeringConclusion: 'Inrush is two numbers (peak, dwell) and one curve (SOA). Price both numbers before the first power-up and the "mystery start-up failures" section of your life gets much shorter.',
      },
    ],
    diagramIds: ['diag-pwr-07-failure-troubleshooting'],
    calculatorIds: ['calc-pwr-02-linear-thermal', 'calc-pwr-04-ldo-headroom'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Thermal shutdown threshold & hysteresis', 'Output capacitor type/ESR window', 'Reverse-current behaviour', 'SOA curves & current-limit type'],
    commonMistakes: [
      'Replacing a thermally cycling regulator repeatedly: the fault is the heat path or the load — the new part cycles identically.',
      'Fitting a "better" (ceramic, near-zero ESR) output capacitor to a classic LDO and creating an oscillator: the datasheet ESR window is a stability contract.',
      'Trusting a DMM-averaged output voltage on an oscillating rail: scope AC-coupled, always, before declaring a rail healthy.',
      'Testing start-up once, warm, at nominal Vin: the corner is discharged load, Vin(max), cold — repeatedly.',
    ],
    benchMeasurementTips: [
      'Catch thermal cycling quantitatively: log Vout and case temperature together for 10 minutes at full load — matching periods convict the thermostat, not the load.',
      'Hunt ESR oscillation: scope the output AC-coupled at 10–20 mV/div with a short ground spring; then parallel a 1 Ω class resistor + electrolytic temporarily — oscillation collapse confirms the mechanism (and previews the fix class).',
    ],
    mentorPromptSuggestions: [
      'My rail works for a minute, dies, recovers, and repeats. Take my Vin/Vout/Iout/case-temperature numbers and prove or eliminate thermal cycling.',
      'I swapped my LDO output capacitor for a ceramic and now the board misbehaves but the rail "measures 3.3 V". Explain what you would scope and why.',
    ],
  },
  {
    id: 'comp-pwr-lesson-08',
    chapterId: 'comp-ch-09-power-management',
    categoryId: 'comp-cat-09-power-management-ics',
    lessonNumber: 8,
    title: 'Selection Guide & Practical Projects: the Workflow, the TL431 Reference Design & Six Bench Builds',
    subtitle: 'A seven-question selection workflow run end-to-end on a battery product (where the hybrid buck + LDO wins), the TL431 5 V shunt reference designed with its bias resistor — pinout deliberately NOT stated, per the Lesson 4 rule — the comparison table\'s verdicts, and six safe low-voltage projects',
    estimatedMinutes: 32,
    difficulty: 'Professional',
    deviceClassificationsCovered: ['active-semiconductor'],
    canonicalSectionNumbers: [11, 15, 16, 17, 18, 19],
    learningObjectives: [
      'Run the seven-question selection workflow (conversion direction, drop & dropout, current & thermal, noise budget, battery/sleep budget, start-up & protection, package & cost) and defend each elimination with a number.',
      'Design a TL431 5 V shunt reference completely: divider from VREF ≈ 2.495 V class, bias-resistor window across Vin corners, and the pin-verification step that replaces a memorised pinout.',
      'Specify the hybrid architecture (buck pre-regulator + LDO post-regulator) and price its two halves: buck efficiency at the big drop, LDO ripple division at the small one (Lesson 5\'s 60 dB → 1 mVpp worked figure).',
      'Execute the chapter\'s projects safely: LM317 bench supply, 7805 heatsink experiment, AMS1117 dropout measurement, LM2596-class buck build, battery runtime trial, TL431 reference build.',
    ],
    prerequisiteLessonIds: ['comp-pwr-lesson-07'],
    nextLessonId: null,
    tags: ['regulator selection', 'selection guide', 'TL431 design', 'hybrid regulator', 'buck plus LDO', 'battery runtime', 'practical projects', 'power supply projects'],
    sections: [
      {
        id: 'pwr-l08-s1',
        heading: '1. The Seven-Question Selection Workflow',
        bodyParagraphs: [
          'Q1 DIRECTION: must Vout ever exceed Vin, or cross it (battery discharge curves do both against a fixed rail)? Yes → switching (boost / buck-boost / SEPIC). No → continue. Q2 DROP & DROPOUT: at (Vin min incl. troughs, Iout max, worst temp), does a linear part keep headroom ≥ VDO + PSRR margin (Calculator 4)? A lithium cell (4.2–3.0 V) feeding 3.3 V fails classic LDOs at the bottom of discharge and passes modern low-VDO parts — the curve decides. Q3 CURRENT & THERMAL: linear dissipation at (Vin max, Iout max) through the real Rθ at real ambient (Calculator 2 / Flagship B): fails → switching or hybrid. Q4 NOISE: load ripple/noise budget vs switching ripple and vs LDO PSRR at the ripple frequency (Lesson 5): tight analogue budgets push linear or hybrid. Q5 SLEEP: Iq budget against the battery (Calculator 5\'s limitation): µA-class or shutdown-capable parts only for long-idle products. Q6 START-UP & PROTECTION: inrush/SOA (Lesson 7), reverse polarity exposure, back-feed paths — choose limit type and protection devices. Q7 PACKAGE & COST: thermal capability of the package on YOUR board area, availability, and total cost including heatsink/magnetics — a "cheap" regulator plus a heatsink plus assembly time regularly loses to a converter IC.',
          'THE WORKED RUN — battery sensor product: input = single lithium cell 4.2–3.0 V; rails: 3.3 V digital at 300 mA peak / 20 µA sleep, plus a quiet 3.0 V analogue rail at 30 mA. Q1: 3.3 V rail crosses the cell curve (needs 3.3 from 3.0) → the digital rail is a buck-boost (or accept a 3.0 V system rail redesign — the workflow surfaces the trade explicitly). Analogue 3.0 V from the cell: Q2 — at cell 3.1 V, headroom is 0.1 V: only a very-low-VDO LDO class applies, and below 3.1 V cell the analogue rail must tolerate dropout sag or be re-architected (the honest output of the workflow is sometimes "change the rail"). Q5 prices sleep: total idle budget 25 µA class → regulator Iq in single-digit µA class or shutdown-gated. Q4: analogue rail from a switching pre-stage needs the Lesson 5 PSRR check at the switching frequency. Every answer is a number from this chapter\'s calculators — that is what makes it a workflow rather than a taste.',
        ],
      },
      {
        id: 'pwr-l08-s2',
        heading: '2. The TL431 5 V Shunt Reference, Designed (Pins Verified, Never Memorised)',
        bodyParagraphs: [
          'DESIGN: target Vout = 5.00 V from a 9–12 V feed, load 0–2 mA (an ADC reference input + divider loads). Divider: Vout = VREF(1 + R2/R1) with VREF = 2.495 V class → ratio needed = 5.00/2.495 − 1 = 1.004 → R1 = R2 = 10 kΩ (1% or better; divider current = 2.495/10 kΩ = 0.25 mA class, comfortably above REF-pin current class). Predicted Vout = 2.495 x 2 = 4.99 V (the worked calculation owns the arithmetic and the tolerance discussion). BIAS RESISTOR: the shunt must carry load variation + its own cathode current (keep ≥ 1 mA class through the device across corners — datasheet minimum governs). At Vin(min) = 9 V: total current available through Rbias must be ≥ 2 mA (load max) + 1 mA (device) + 0.5 mA (divider total draw ≈ 5 V/20 kΩ) = 3.5 mA → Rbias ≤ (9 − 5)/3.5 mA = 1.14 kΩ → choose 1 kΩ. At Vin(max) = 12 V: current through 1 kΩ = 7 mA; worst device cathode current (load = 0) ≈ 7 − 0.5 = 6.5 mA class, dissipating 5 V x 6.5 mA = 32.5 mW class in the device — inside small-package comfort, verified against the exact part\'s cathode-current and power ratings. PIN VERIFICATION (the Lesson 4 rule, executed): open the datasheet OF THE EXACT MANUFACTURER AND PACKAGE in hand, identify REF / ANODE / CATHODE from ITS pin diagram, and mark the board accordingly — SOT-23 TL431 pin permutations across vendors make any other procedure a coin toss with a reference\'s accuracy as the stake.',
        ],
        engineeringCallout: { type: 'design-rule', title: 'Selection Is Elimination with Evidence', text: 'Each workflow question eliminates families with a computed number (dropout margin, Tj, ripple mV, idle µA, SOA dwell). What survives is the design; what was eliminated, and by which number, is the design review. If a selection cannot name its eliminating numbers, it was a preference, not a workflow.' },
      },
      {
        id: 'pwr-l08-s3',
        heading: '3. Cross-Links and the Chapter in One View',
        bodyParagraphs: [
          'This chapter consumed the whole library: divider resistors (Ch. 1) set every adjustable set-point; capacitors (Ch. 2) carry ripple current, set LDO stability and drink the inrush; inductors (Ch. 3) store the switching energy and saturate on schedule; diodes (Ch. 4) freewheel, block and protect; BJTs (Ch. 5) are the classic pass devices and bias helpers; MOSFETs (Ch. 6) are the modern switches and pass elements; op-amps (Ch. 7) are the error amplifiers inside every loop and the buffers that references need. Ahead: logic ICs (Ch. 8 in library numbering order of study — the loads this chapter feeds), sensors (whose front ends eat the quiet rails), and protection components (the inrush/reverse-polarity/surge family Lesson 7 kept pointing at). The six projects below close the chapter the way it began: with numbers first, then power.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-pwr-11-tl431-design',
        title: 'TL431 Reference Design Pair (Set-Point + Bias Window)',
        latex: 'V_{out} = V_{REF}\\left(1 + \\frac{R_2}{R_1}\\right), \\qquad R_{bias} \\le \\frac{V_{in,min} - V_{out}}{I_{load,max} + I_{K,min} + I_{div}}',
        plainText: 'Divider sets the voltage against VREF ≈ 2.495 V class; the bias resistor must still feed load max + minimum cathode current + divider at the lowest input — and its max-corner dissipation must be checked at Vin(max)',
        variables: [
          { symbol: 'I_{K,min}', name: 'Minimum Cathode Current', unit: 'A', description: 'Datasheet figure for the exact TL431 grade; design keeps ≥ its value (1 mA class design allowance used in this lesson) through the device at all corners' },
          { symbol: 'R_{bias}', name: 'Series Bias Resistor', unit: 'Ω', description: 'Chosen 1 kΩ in the worked design; its own dissipation at Vin(max) = (12−5)²/1000 = 49 mW class — checked, not assumed' },
        ],
        engineeringNotes: 'Pinout intentionally absent from this equation card: REF/ANODE/CATHODE positions vary by manufacturer and package (Lesson 4 rule) — the exact datasheet is part of the design procedure.',
        operatingAssumptions: ['Shunt biased inside its specified cathode-current window at both input corners.', 'Load range 0–2 mA as stated.'],
      },
    ],
    workedCalculations: [
      {
        id: 'wc-pwr-08-tl431-bias',
        title: 'TL431 5 V Reference: Set-Point, Bias Window and Max-Corner Stress',
        scenario: 'As designed in Section 2: VREF = 2.495 V class, R1 = R2 = 10 kΩ, feed 9–12 V, load 0–2 mA, design minimum device current 1 mA class, Rbias = 1 kΩ chosen. Verify the set-point, the minimum-corner current budget, and the maximum-corner device dissipation.',
        givenParameters: [
          { symbol: 'V_{REF}, R_1, R_2', value: '2.495 V class, 10 kΩ, 10 kΩ', unit: '—', description: 'Reference and divider (1% class parts)' },
          { symbol: 'V_{in}, R_{bias}', value: '9–12 V, 1 kΩ', unit: '—', description: 'Feed range and chosen bias resistor' },
        ],
        targetQuantity: 'Vout, min-corner budget verdict, max-corner device dissipation',
        steps: [
          { stepNumber: 1, label: 'Set-point and divider draw', formulaLatex: 'V_{out} = 2.495\\left(1 + \\frac{10}{10}\\right), \\quad I_{div} = \\frac{V_{out}}{R_1 + R_2}', substitutionLatex: 'V_{out} = 4.99\\,\\text{V}, \\quad I_{div} = \\frac{4.99}{20000} = 0.25\\,\\text{mA}', result: 'Vout = 4.99 V nominal (VREF and resistor tolerances set the production band — a reference is bought by its grade)', explanation: 'Note the honest 4.99, not a rounded "5.00": references are where this chapter\'s facts discipline bites hardest, because the load (an ADC) believes every millivolt.' },
          { stepNumber: 2, label: 'Bias window at both corners', formulaLatex: 'I_{bias,min} = \\frac{9 - 4.99}{1000} = 4.01\\,\\text{mA} \\ge 2 + 1 + 0.25 = 3.25\\,\\text{mA} \\;\\checkmark, \\quad P_{dev,max} \\approx V_{out} \\times I_{K,max}', substitutionLatex: 'I_{K,max} \\approx \\frac{12 - 4.99}{1000} - 0.25 = 6.76\\,\\text{mA}, \\quad P \\approx 4.99 \\times 6.76\\,\\text{mA} = 33.7\\,\\text{mW}', result: 'Min corner: budget met with ~0.76 mA slack · Max corner: device dissipates ≈ 34 mW class — comfortable for SOT-23/SO-8 class packages (exact ratings govern)', explanation: 'Both corners verified with the load at its opposite extremes (max load at min Vin for the budget; zero load at max Vin for device stress) — the corner discipline of Lesson 5, applied to a two-resistor circuit that students routinely design at nominal only.' },
        ],
        finalAnswer: 'Vout = 4.99 V nominal | Bias budget at 9 V: 4.01 mA available vs 3.25 mA required (pass) | Device stress at 12 V, no load: ≈ 34 mW (pass, verify exact part ratings) | Pins: from the exact manufacturer/package datasheet — not from memory',
        engineeringConclusion: 'A complete reference design is four artefacts: the divider arithmetic, the bias window at both corners, the stress check, and the pin verification. The projects now put every one of this chapter\'s designs on the bench.',
      },
    ],
    diagramIds: ['diag-pwr-08-selection-reference-projects'],
    calculatorIds: ['calc-pwr-04-ldo-headroom', 'calc-pwr-05-battery-runtime'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['TL431 VREF grade & minimum cathode current', 'Selection corners across all candidate datasheets', 'Hybrid architecture PSRR at fSW'],
    commonMistakes: [
      'Selecting by topology fashion ("switching is modern") instead of by the seven questions\' eliminating numbers.',
      'Designing the TL431 bias resistor at nominal Vin: the window fails at a corner (starved at min, overstressed at max) while nominal looks perfect.',
      'Stating a TL431 pinout without manufacturer + package: the permutation across vendors is the best-documented pin trap in this entire library.',
      'Forgetting the hybrid option: buck-only fails the noise question, linear-only fails the thermal question — together each does the half it is good at.',
    ],
    benchMeasurementTips: [
      'Verify the TL431 build three ways: Vout vs prediction (4.99 V nominal class), Vout vs load 0–2 mA (shunt regulation made visible), and Vout vs feed 9–12 V — then swap in a second vendor\'s TL431 ONLY after re-verifying its pin diagram, and say out loud what you checked.',
      'Run the battery trial honestly: log runtime of the Project 5 load on the measured battery, compare with Calculator 5, and attribute the gap (usable capacity, Iq, efficiency at the real operating point) before adjusting the model.',
    ],
    mentorPromptSuggestions: [
      'Run the seven-question workflow on my product spec: eliminate families with numbers and show me the surviving architecture.',
      'Check my TL431 design: divider, bias window at both corners, device stress — and refuse to confirm my wiring until I tell you the manufacturer and package I verified.',
    ],
  },
];
