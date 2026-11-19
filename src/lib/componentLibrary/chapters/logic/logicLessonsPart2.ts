import type { ComponentLesson } from '../../types';

export const LOG_LESSONS_PART_2: ComponentLesson[] = [
  {
    id: 'comp-log-lesson-05',
    chapterId: 'comp-ch-08-logic-digital',
    categoryId: 'comp-cat-08-logic-digital-ics',
    lessonNumber: 5,
    title: 'Datasheet Parameters & Operating Limits: VIH/VIL/VOH/VOL, IIH/IIL/IOH/IOL, tpd, ICC (Static & Dynamic), and Input Capacitance',
    subtitle: 'Reading a logic datasheet as eight auditable parameter groups: the level quartet at its test currents, input currents by family, propagation delay as a loaded maximum, quiescent vs dynamic supply current with the CPD model, and the capacitance figures that turn DC fanout into a timing problem',
    estimatedMinutes: 32,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['active-semiconductor'],
    canonicalSectionNumbers: [7, 11],
    learningObjectives: [
      'Read the level quartet (VIH/VIL/VOH/VOL) together with its TEST CONDITIONS — the output levels are only guaranteed at the stated IOH/IOL, VCC and temperature range.',
      'Contrast input currents across families: TTL-class IIH/IIL in tens-to-hundreds of µA (asymmetric, LOW state dominates) vs CMOS-class µA leakage — and state what replaces current fanout as the CMOS limit (capacitance and edge rate).',
      'Use tpd correctly: a MIN/MAX pair specified at a stated load capacitance and VCC, where the MAX at your corner is the only number a timing budget may spend.',
      'Split supply current into static ICC (leakage class in CMOS, mA class in TTL) and dynamic current from the CPD + load-capacitance model, and price a toggling node end-to-end.',
    ],
    prerequisiteLessonIds: ['comp-log-lesson-04'],
    nextLessonId: 'comp-log-lesson-06',
    tags: ['datasheet', 'VIH', 'VIL', 'VOH', 'VOL', 'IIH', 'IIL', 'IOH', 'IOL', 'tpd', 'ICC', 'CPD', 'input capacitance', 'dynamic power'],
    sections: [
      {
        id: 'log-l05-s1',
        heading: '1. The Level Quartet and Its Test Conditions (Section 7)',
        bodyParagraphs: [
          'A logic datasheet\'s DC table is a contract with footnotes. VOH(min) is promised only while the output sources no more than the stated IOH — exceed it and the HIGH sags toward the forbidden zone (the bench signature of Lesson 3). VOL(max) is the mirror at IOL. VIH/VIL are the receiver\'s side, guaranteed across the full temperature range in the table header — a part graded −40 to +85 °C and one graded to +125 °C carry different promises in the same row layout. The RECOMMENDED OPERATING CONDITIONS table (VCC range, input rise/fall limits, output current class) is the design envelope; the ABSOLUTE MAXIMUM RATINGS table is the damage envelope (for 74HC: per-pin ±25 mA class absolute vs ±4 mA class recommended continuous at the guaranteed-level test point — Lesson 3\'s distinction, printed in every HC datasheet). Designing to absolute maxima is designing at the edge of destruction.',
          'INPUT CURRENTS separate the eras. A 74LS input draws IIH ≈ 20 µA class flowing IN when HIGH and IIL ≈ −0.4 mA class flowing OUT when LOW (the minus sign in the datasheet means the current leaves the input pin — the driver must sink it). A 74HC input draws ±1 µA class leakage in either state (max, over temperature; typicals are far lower). That is why LS fanout arithmetic (Lesson 3) is current arithmetic, while HC fanout is set by INPUT CAPACITANCE (CIN ≈ 3–10 pF class per input, per datasheet) plus trace capacitance: the driver must charge the total capacitance on every edge, and the resulting edge rate and delay — not DC current — close the budget.',
        ],
        keyBullets: [
          'Read every level with its test current attached: "VOH 4.4 V class" means nothing until the IOH it was measured at is named.',
          'TTL input currents are asymmetric (LOW dominates); CMOS input currents are leakage — but CMOS input CAPACITANCE is the real load.',
          'Recommended operating conditions = design here. Absolute maximum ratings = damage starts here. Never swap the two tables.',
        ],
      },
      {
        id: 'log-l05-s2',
        heading: '2. tpd, ICC Static, and the Dynamic Current Model',
        bodyParagraphs: [
          'PROPAGATION DELAY tpd is specified from the 50% point of the input edge to the 50% point of the output edge, at a stated VCC, temperature range and LOAD CAPACITANCE (CL = 50 pF is a common test load class). It grows as VCC falls and as CL grows — an HC gate that is a ~10 ns class part at 5 V/50 pF is several times slower at 2 V. Timing budgets (Calculator 4) spend tpd(MAX) at the corner matching the design\'s VCC and estimated CL; the typical column is for curiosity and bench comparison only.',
          'SUPPLY CURRENT has two personalities. STATIC ICC: TTL parts draw mA class whether or not anything switches (an LS package idles at several mA class); CMOS parts draw µA class leakage at rest — until an input parks mid-rail, when shoot-through turns a "µA part" into a mA part (Lesson 7). DYNAMIC current is the cost of moving charge: every output edge charges (CL + the part\'s internal power-dissipation capacitance CPD, a datasheet figure) to VCC. The model: P(dynamic) = (CPD + CL) · VCC² · f per output, summed over outputs at their own rates. The worked calculation prices it — and shows why VCC² makes 5 V systems pay four times the dynamic power of 2.5 V systems at the same frequency, the quiet engine behind the industry\'s voltage migration.',
        ],
      },
      {
        id: 'log-l05-s3',
        heading: '3. The Corner Discipline, Stated Once for the Whole Chapter',
        bodyParagraphs: [
          'Every parameter in this lesson is read the same way: the value AT the design\'s operating corner (VCC extreme, temperature extreme, actual load), from the MIN/MAX columns, with typicals used only to predict what one bench sample will probably do. Lessons 6–8 apply the discipline three more times — to LED currents, to thresholds, and to family selection — and Lesson 7 is the catalogue of what happens when it is skipped.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-log-07-dynamic-power',
        title: 'Dynamic Power / Current of a Toggling CMOS Node',
        latex: 'P_{dyn} = (C_{PD} + C_L) \\cdot V_{CC}^2 \\cdot f, \\qquad I_{dyn} = \\frac{P_{dyn}}{V_{CC}}',
        plainText: 'Each output edge moves charge (CPD + CL) x VCC; at f edges per second the power is (CPD + CL) x VCC squared x f. CPD is the part\'s datasheet power-dissipation capacitance; CL is everything the output drives',
        variables: [
          { symbol: 'C_{PD}', name: 'Power-Dissipation Capacitance', unit: 'pF', description: 'Datasheet figure representing the part\'s internal capacitances, specified per package/function at stated conditions' },
          { symbol: 'C_L', name: 'Total Load Capacitance', unit: 'pF', description: 'Sum of driven inputs\' CIN plus trace/wiring capacitance on the net' },
        ],
        engineeringNotes: 'The VCC-squared term dominates family/supply choices for fast systems. TTL dynamic budgeting differs (its static mA-class ICC is already paid); the formula here is the CMOS model.',
        operatingAssumptions: ['Full rail-to-rail swings at a steady toggle rate f.', 'Static ICC added separately.'],
        linkedCalculatorId: 'calc-log-02-fanout-drive',
      },
      {
        id: 'eq-log-08-tpd-conditions',
        title: 'tpd Is a Conditioned Maximum, Not a Constant',
        latex: 't_{pd} = t_{pd}\\big(V_{CC},\\; T,\\; C_L\\big), \\qquad \\text{budget with } t_{pd(max)} \\text{ at your corner}',
        plainText: 'Propagation delay is a function of supply, temperature and load capacitance; the datasheet table fixes those conditions, and a design whose corner differs must re-read (or derate) the maximum accordingly',
        variables: [
          { symbol: 't_{pd(max)}', name: 'Maximum Propagation Delay', unit: 'ns', description: 'The only tpd a guarantee may be built on (Calculator 4)' },
        ],
        engineeringNotes: 'Falling VCC is the big lever on CMOS delay; rising CL is the board-level lever. Both are under the designer\'s control — which is why they belong in the budget, not in the excuses.',
        operatingAssumptions: ['Datasheet test circuit and thresholds as printed for the exact part.'],
        linkedCalculatorId: 'calc-log-04-delay-budget',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-log-05-dynamic-priced',
        title: 'Dynamic Power Priced: One HC Output Toggling at 1 MHz, at 5 V and at 2.5 V',
        scenario: 'Entered figures (ILLUSTRATIVE class values for the arithmetic — a real design enters its exact part\'s CPD and measured CL): CPD + CL total 50 pF on one output, toggling at f = 1 MHz. Compute dynamic power and current at VCC = 5 V, then at 2.5 V.',
        givenParameters: [
          { symbol: 'C_{PD} + C_L', value: '50', unit: 'pF', description: 'Total switched capacitance on the node (entered, illustrative class figure)' },
          { symbol: 'f', value: '1', unit: 'MHz', description: 'Toggle rate of the output' },
        ],
        targetQuantity: 'Pdyn and Idyn at 5 V and at 2.5 V',
        steps: [
          { stepNumber: 1, label: 'At VCC = 5 V', formulaLatex: 'P = C V^2 f = 50\\times10^{-12} \\times 25 \\times 10^{6}', substitutionLatex: 'P = 1.25\\,\\text{mW}, \\qquad I = \\frac{1.25\\,\\text{mW}}{5\\,\\text{V}} = 0.25\\,\\text{mA}', result: 'Pdyn = 1.25 mW, Idyn = 0.25 mA for ONE output at 1 MHz', explanation: 'Multiply by the number of outputs actually toggling at that rate (clock trees dominate real budgets) and add static ICC. The static µA-class figure on the datasheet\'s front page describes a chip that is doing nothing.' },
          { stepNumber: 2, label: 'At VCC = 2.5 V — the squared term speaks', formulaLatex: 'P = 50\\times10^{-12} \\times 6.25 \\times 10^{6}', substitutionLatex: 'P = 0.3125\\,\\text{mW}', result: 'Pdyn = 0.3125 mW — exactly one quarter, from halving VCC', explanation: 'Same logic, same speed, one quarter of the dynamic power (delay worsens at the lower VCC — tpd re-read at that corner, Section 2). Supply choice is a power AND timing decision, made with both tables open.' },
        ],
        finalAnswer: '5 V: 1.25 mW / 0.25 mA per output at 1 MHz | 2.5 V: 0.3125 mW (VCC² law, 4x reduction)',
        engineeringConclusion: 'A logic datasheet is eight small contracts. The designers who get reliable boards are the ones who read the conditions columns with the same attention as the numbers columns.',
      },
    ],
    diagramIds: ['diag-log-05-datasheet-curves-limits'],
    calculatorIds: ['calc-log-01-noise-margins', 'calc-log-04-delay-budget'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Level quartet + test currents', 'IIH/IIL & IOH/IOL', 'tpd(min/max) at stated CL', 'ICC static + CPD', 'CIN input capacitance'],
    commonMistakes: [
      'Spending typical tpd or typical ICC in a guaranteed budget.',
      'Reading VOH without its IOH test condition, then loading the output past it and blaming the receiver.',
      'Forgetting that CMOS static current is only µA while inputs sit AT the rails — one mid-rail input voids it.',
      'Ignoring CIN when a net fans out: ten inputs at ~5 pF class each is a 50 pF load before the trace is counted.',
    ],
    benchMeasurementTips: [
      'Measure your board\'s real dynamic current: ICC with the clock stopped vs running at the working frequency. The difference, divided by VCC²·f, back-calculates the true switched capacitance of your layout — file it against the estimate.',
      'Extract a gate\'s real tpd on the scope (input 50% to output 50%) at your VCC and with your actual load fitted; compare against the datasheet MAX at that corner — the typical bench part should sit well inside it.',
    ],
    mentorPromptSuggestions: [
      'Open a logic datasheet with me (metaphorically): make me find the eight parameter groups and state each one\'s test conditions aloud.',
      'My clock net drives 12 inputs. Walk me through turning CIN and trace estimates into a delay and dynamic-current budget.',
    ],
  },
  {
    id: 'comp-log-lesson-06',
    chapterId: 'comp-ch-08-logic-digital',
    categoryId: 'comp-cat-08-logic-digital-ics',
    lessonNumber: 6,
    title: 'Flagship Applications with Worked Calculations: Debounced Schmitt Switch Input, 74HC595 LED Driving Within Both Current Limits, and I2C-Style Open-Drain Pull-Up Sizing',
    subtitle: 'Three complete designs closed end-to-end: an RC + 74HC14-class Schmitt input whose threshold times are computed against the bounce, a 595 LED array audited per-pin AND per-package against recommended (not absolute-maximum) currents, and an open-drain bus pull-up chosen inside its two-sided window',
    estimatedMinutes: 38,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['active-semiconductor'],
    canonicalSectionNumbers: [6, 8, 9],
    learningObjectives: [
      'Design a debounced switch input end-to-end: choose R and C, compute both Schmitt threshold times from the RC exponential, and verify them against the switch\'s bounce duration.',
      'Drive LEDs from a 74HC595 within BOTH limits: per-output current inside the recommended class figure, and the summed package current checked against the exact part\'s package total — with the resistor value derived, not guessed.',
      'Size an I2C-style open-drain pull-up from its two bounds (Calculator 3 method) and verify the chosen standard value\'s real rise time and LOW-state current.',
      'State the flagship habit: ideal law first, real limits at the corner, verdict with the margin named.',
    ],
    prerequisiteLessonIds: ['comp-log-lesson-05'],
    nextLessonId: 'comp-log-lesson-07',
    tags: ['debounce', 'Schmitt trigger', '74HC14', '74HC595 LED', 'I2C pull-up', 'open drain', 'worked calculations', 'flagship'],
    sections: [
      {
        id: 'log-l06-s1',
        heading: '1. Flagship A — Debounced Switch Input with Schmitt Action (Sections 8–9)',
        bodyParagraphs: [
          'The circuit: the switch pulls an RC node down against a pull-up resistor (or charges it, in the mirror arrangement); the node feeds a Schmitt-trigger input (74HC14-class inverter). Contact bounce makes the switch connection stutter for milliseconds, but the capacitor cannot change voltage instantly — each bounce re-starts a slow RC ramp, and the node only crosses a Schmitt threshold after a SUSTAINED closure (or release) of the computed threshold time. Hysteresis does the rest: once VT+ is crossed, bounce-sized excursions cannot fall back through VT−.',
          'The design arithmetic (Calculator 5, worked in full below) starts from a fact a single-number design hides: a Schmitt threshold is a BAND, not a point. For the 74HC14 (TI SN74HC14, datasheet SCLS085I, electrical-characteristics table), VT+ is specified 1.55 / 2.50 / 3.15 V (min / typ / max) at VCC = 4.5 V and 2.10 / 3.30 / 4.20 V at 6 V; VT− is specified 0.90 / 1.60 / 2.45 V at 4.5 V and 1.20 / 2.00 / 3.20 V at 6 V. Interpolated to VCC = 5 V, VT+ spans 1.73–3.50 V (typ 2.77 V) and VT− spans 1.00–2.70 V (typ 1.73 V) — a sample-to-sample threshold SPREAD of ≈ 1.77 V on VT+ and ≈ 1.70 V on VT−. That spread is the design problem: each direction must be checked at the band edge that hurts it (this chapter\'s own rule, datasheet parameter dp-log-07) — the rising time t+ is shortest, and therefore worst, at VT+(min), because a low threshold is reached early; the falling time t− is shortest at VT−(max), because the node has less far to fall. The pair VT+ = 3.5 V, VT− = 1.5 V sometimes quoted at 5 V is NOT a design pair: 3.5 V is the interpolated UPPER edge of the VT+ band, so times computed from it are BEST-case times. Run the band on the original values R = 47 kΩ, C = 100 nF (τ = 4.7 ms): t+ runs 2.00 ms (worst) / 3.79 ms (typ) / 5.66 ms (best), and t− runs 2.90 ms (worst) / 4.98 ms (typ) / 7.56 ms (best). Against an entered worst bounce of 5 ms (a switch-datasheet class figure), the worst case FAILS in both directions — the once-quoted "both times are 5.66 ms and cover the bounce" was the best case wearing the worst case\'s clothes. The flagship is therefore resized on the capacitor alone (R stays 47 kΩ): the worst-case rising factor is −ln(1 − 1.73/5) ≈ 0.4246, so covering 5 ms at the band edge needs τ ≥ ≈ 11.77 ms, and covering it ALSO at the −20% capacitor-tolerance corner needs τ ≥ ≈ 14.72 ms, i.e. C ≥ ≈ 313 nF — fit C = 330 nF, τ = 15.51 ms. Resized band, verified against Calculator 5\'s engine at each edge: t+ worst 6.59 ms / typ 12.50 ms; t− worst 9.56 ms / typ 16.43 ms; at C −20% the worst cases are still 5.27 ms and 7.65 ms. Verdict: both directions cover the 5 ms bounce at the band edge AND at the tolerance corner. The window\'s other side still holds — even the best-case times (≈ 18.7 ms / ≈ 25.0 ms) sit far below any legitimate human re-press interval — and Project 1 re-runs this same band method against a bounce measured on the scope.',
        ],
        engineeringCallout: { type: 'measurement-tip', title: 'Debounce Is a Window, Not a Maximum', text: 'Too little delay lets bounce through; too much makes the input feel dead and blocks legitimate fast re-presses. Compute both threshold times, compare with the switch\'s bounce AND the fastest legitimate re-trigger, and choose inside the window — with capacitor tolerance counted, not hoped away.' },
      },
      {
        id: 'log-l06-s2',
        heading: '2. Flagship B — 74HC595 Driving Eight LEDs: Two Limits, Both Audited',
        bodyParagraphs: [
          'The design: 5 V rail, eight red LEDs (Vf ≈ 2.0 V class at a few mA — the exact LED\'s curve governs) on Q0–Q7, one series resistor per LED (never one shared resistor for parallel LEDs — Chapter 1\'s rule). TARGET current: 3 mA per LED — chosen INSIDE this part’s own headline output drive of ±6 mA per pin at 5 V (TI SN74HC595, SCLS041 class figure; the 595’s absolute-maximum continuous output current is ±35 mA per pin — a stress rating and NOT a design target). Audit the fitted part, not the family shelf: the ±4 mA recommended / ±25 mA absolute-maximum pair of Lesson 3 belongs to the 74HC GATE class — conservative for the 595 in both directions, but not this part’s numbers. Resistor: R = (VCC − Vf − VOL) / I ≈ (5 − 2.0 − 0) / 0.003 = 1 kΩ (VOL at 3 mA is small for CMOS; the approximation is stated, and the exact figure can be iterated once). Fit 1 kΩ per LED.',
          'THE PACKAGE AUDIT — the step that makes this a flagship: eight outputs sourcing 3 mA together draw 24 mA through the package VCC pin, plus the IC\'s own ICC. That total is checked against the EXACT fitted part\'s package-total limit from its datasheet — for the TI 74HC595 that limit is ±70 mA continuous through the VCC or GND pin (absolute-maximum class), so the 24 mA working total sits at about a third of it, with recommended design practice keeping the working total comfortably inside — the builder enters the real figure in Calculator 2\'s package check and records the margin. Now the counterfactual that teaches the rule: at 20 mA per LED ("they are bright and the pins are rated 35"), the package total is 160 mA — more than twice the part’s 70 mA package limit, and every pin is simultaneously past half its absolute-maximum current. The LEDs would light. The design would still be wrong. Brightness beyond a few mA per LED belongs to a driver stage (transistor array / dedicated LED driver), not to a logic package.',
        ],
      },
      {
        id: 'log-l06-s3',
        heading: '3. Flagship C — Open-Drain Bus Pull-Up, Chosen Inside the Window',
        bodyParagraphs: [
          'The bus: 3.3 V I2C-style open-drain net, total capacitance Cb = 100 pF (entered estimate: two device pins, connector and traces), Standard-mode-class rise budget tr(max) = 1000 ns, weakest driver VOL(max) = 0.4 V at IOL = 3 mA. Lesson 3\'s bounds: Rp(min) = (3.3 − 0.4)/0.003 ≈ 967 Ω; Rp(max) = 1000 ns/(0.8473 × 100 pF) ≈ 11.8 kΩ. Choose the standard 4.7 kΩ — inside the window, nearer the middle on a log scale. VERIFY the choice (Calculator 3): real rise time = 0.8473 × 4700 × 100 pF ≈ 398 ns (inside the 1000 ns budget with 2.5x margin); LOW-state resistor current = (3.3 − 0.4)/4700 ≈ 0.62 mA (comfortably inside the driver\'s 3 mA, leaving sink headroom for the devices\' own input/leakage currents). Verdict: 4.7 kΩ passes both bounds with named margins. The same bus at Cb = 400 pF would cap Rp(max) at ≈ 2.95 kΩ — 4.7 kΩ would then FAIL on rise time while still "working" on a short bench test at low speed, which is why the window is computed, not remembered.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-log-09-flagship-trio',
        title: 'The Three Flagship Relations',
        latex: 't_{+} = -RC \\ln\\left(1 - \\frac{V_{T+}}{V_{CC}}\\right), \\qquad t_{-} = RC \\ln\\left(\\frac{V_{CC}}{V_{T-}}\\right), \\qquad R_{LED} = \\frac{V_{CC} - V_f - V_{OL}}{I_{LED}}, \\qquad R_{P(min)} \\le R_P \\le R_{P(max)}',
        plainText: 'Debounce: RC times to BOTH Schmitt thresholds, each evaluated at the band edge that hurts it (t+ at VT+(min), t− at VT−(max)) · LED: resistor from the rail minus LED and output drops, at a current chosen inside the RECOMMENDED pin limit, then summed for the package · Pull-up: the two-sided window of Lesson 3',
        variables: [
          { symbol: 'V_{T+}, V_{T-}', name: 'Schmitt Threshold Band (74HC14 at 5 V)', unit: 'V', description: 'TI SCLS085I figures interpolated to 5 V: VT+ 1.73–3.50 V (typ 2.77 V), VT− 1.00–2.70 V (typ 1.73 V) — a band, never a single design point' },
          { symbol: 'I_{LED}', name: 'Per-LED Design Current', unit: 'mA', description: '3 mA in the flagship — inside the ±4 mA class recommended pin figure, nowhere near the ±25 mA absolute maximum' },
          { symbol: 'I_{pkg}', name: 'Summed Package Current', unit: 'mA', description: '8 x 3 mA = 24 mA for the flagship, audited against the exact part\'s package total' },
        ],
        engineeringNotes: 'Debounce thresholds are a specified BAND, and the spread is part of the design: for the 74HC14 at 5 V the VT+ band spans ≈ 1.77 V and the VT− band ≈ 1.70 V sample-to-sample (TI SCLS085I, interpolated), so the flagship verdict is computed at the worst-case edges (t+ at VT+(min), t− at VT−(max)) and re-checked at the −20% capacitor corner — a threshold time computed from one entered point is a best-case anecdote, not a design. All three designs state their remaining entered figures (Vf, Cb, limits) as class/entered values: the method is exact, the numbers must be re-entered from the fitted parts\' datasheets for a production build.',
        operatingAssumptions: ['Debounce: ideal switch; thresholds taken as the 74HC14 datasheet band at 5 V (TI SCLS085I, interpolated), with the worst-case band edges governing the verdict.', 'LED: Vf at the design current, VOL small at 3 mA (stated approximation).', 'Pull-up: lumped Cb, I2C thresholds.'],
        linkedCalculatorId: 'calc-log-05-rc-debounce-schmitt',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-log-06-flagships',
        title: 'All Three Flagships, Computed in Full',
        scenario: 'A: debounce with R 47 kΩ, C 330 nF, VCC 5 V, the 74HC14 threshold BAND at 5 V (VT+ 1.73–3.50 V, VT− 1.00–2.70 V; TI SCLS085I interpolated), bounce 5 ms. B: 595 LEDs at 3 mA, Vf 2.0 V class, 5 V. C: pull-up window for the 3.3 V / 100 pF / 1000 ns bus with 4.7 kΩ fitted.',
        givenParameters: [
          { symbol: '\\tau_A', value: '47 kΩ x 330 nF = 15.51 ms', unit: '—', description: 'Flagship A time constant (resized from 100 nF so the band worst cases clear the bounce — Section 1)' },
          { symbol: 'I_{LED}, N', value: '3 mA x 8 outputs', unit: '—', description: 'Flagship B per-pin design current and package population' },
          { symbol: 'R_P', value: '4.7 kΩ fitted; window 967 Ω – 11.8 kΩ', unit: '—', description: 'Flagship C choice inside the Lesson 3 window' },
        ],
        targetQuantity: 'A: both threshold times vs bounce · B: resistor value + package total · C: real rise time + LOW current',
        steps: [
          { stepNumber: 1, label: 'A — threshold times at the band edges that hurt', formulaLatex: 't_{+} = -15.51 \\ln\\left(1 - \\frac{1.73}{5}\\right) \\; [V_{T+}(min)], \\qquad t_{-} = 15.51 \\ln\\left(\\frac{5}{2.70}\\right) \\; [V_{T-}(max)]', substitutionLatex: 't_{+} = 15.51 \\times 0.4246 = 6.59\\,\\text{ms}, \\qquad t_{-} = 15.51 \\times 0.616 = 9.56\\,\\text{ms}', result: 'Worst-case 6.59 ms / 9.56 ms vs 5 ms bounce — covers at the band edge (typicals: 12.50 ms / 16.43 ms); at C −20% the worst cases are 5.27 ms / 7.65 ms — still covering', explanation: 'Calculator 5\'s engine reproduces every figure when run at each band edge in turn (it takes one threshold pair per run). The retired 100 nF sizing is the cautionary tale: its band worst cases were 2.00 ms / 2.90 ms, and its quoted 5.66 ms was the VT+(max) BEST case — a single-point threshold time is never a verdict. The two directions are NOT symmetric in general — check both, at both edges, every time.' },
          { stepNumber: 2, label: 'B — LED resistor and package total', formulaLatex: 'R = \\frac{5 - 2.0}{0.003}, \\qquad I_{pkg} = 8 \\times 3\\,\\text{mA}', substitutionLatex: 'R = 1000\\,\\Omega, \\qquad I_{pkg} = 24\\,\\text{mA}', result: '1 kΩ per LED; 24 mA package total — audited against the exact part\'s package limit (vs 160 mA for the 20 mA-per-LED abuse case)', explanation: 'Per-pin: 3 mA is inside the ±4 mA class recommended figure with margin. Package: the sum is the verdict line — Calculator 2\'s package check formalises it with the entered limit.' },
          { stepNumber: 3, label: 'C — verify the fitted 4.7 kΩ', formulaLatex: 't_r = 0.8473 \\times 4700 \\times 100\\,\\text{pF}, \\qquad I_{LOW} = \\frac{2.9}{4700}', substitutionLatex: 't_r = 398\\,\\text{ns}, \\qquad I_{LOW} = 0.62\\,\\text{mA}', result: '398 ns inside the 1000 ns budget (2.5x margin); 0.62 mA inside the 3 mA sink (headroom for device currents)', explanation: 'Calculator 3 reproduces both bounds and this verification. A chosen value is not a design until its consequences are computed — that sentence is the flagship habit.' },
        ],
        finalAnswer: 'A: worst-case 6.59 ms / 9.56 ms vs 5 ms bounce (pass at the band edge, and at C −20%: 5.27 ms / 7.65 ms) | B: 1 kΩ per LED, 24 mA package total | C: 4.7 kΩ → 398 ns rise, 0.62 mA LOW current (pass)',
        engineeringConclusion: 'Three different circuits, one skeleton: law, entered real figures, limits at the corner, verdict with margin. Lesson 8 turns the skeleton into a selection workflow.',
        thermalAndDeratingCheck: '595 package dissipation at the flagship point is modest (24 mA class total at 5 V, most of it delivered to the LEDs\' resistors/LEDs, not the die) — but the SAME package at the 160 mA abuse point converts the excess into die heat inside a DIP with no heatsink path: current limits are thermal limits in disguise.',
      },
    ],
    diagramIds: ['diag-log-06-flagship-applications'],
    calculatorIds: ['calc-log-05-rc-debounce-schmitt', 'calc-log-02-fanout-drive', 'calc-log-03-open-drain-pullup'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Schmitt VT+/VT− at VCC', 'Per-pin recommended vs absolute-max current', 'Package total current', 'VOL(max) at IOL for the bus drivers'],
    commonMistakes: [
      'Debouncing with RC alone into a PLAIN input: the slow ramp parks in the forbidden zone and double-clocks — the Schmitt stage is not optional decoration.',
      'Designing LED current from the absolute-maximum pin rating, and never summing the package.',
      'Sharing one resistor among parallel LEDs on different outputs (Chapter 1\'s rule) — Vf spread makes the currents unequal and unauditable.',
      'Copying 4.7 kΩ to every I2C bus regardless of Cb and speed grade: the window moves with both.',
    ],
    benchMeasurementTips: [
      'Scope the debounce node AND the Schmitt output together while hammering the switch: the node shows bounce chewed by the RC, the output must show exactly one edge per press — count edges over 50 presses as the acceptance test.',
      'Measure the 595\'s VCC pin current with all LEDs on (DMM in series with the supply at the board input, other loads off): compare with the 24 mA design figure — agreement closes the package audit on real hardware.',
    ],
    mentorPromptSuggestions: [
      'Make me redesign Flagship A for a switch with 10 ms bounce and a −20% capacitor, showing both threshold times at the tolerance corner.',
      'I want brighter LEDs on my 595. Audit my options with me — per-pin, package, and the driver-stage alternative.',
    ],
  },
  {
    id: 'comp-log-lesson-07',
    chapterId: 'comp-ch-08-logic-digital',
    categoryId: 'comp-cat-08-logic-digital-ics',
    lessonNumber: 7,
    title: 'Failure Modes, Protection & Troubleshooting: Floating CMOS Inputs, Latch-Up, Ground Bounce & Simultaneous-Switching Noise, and Mixed-Family Threshold Faults',
    subtitle: 'The four ways logic boards actually fail: inputs left to drift into the forbidden zone (with shoot-through heat as the tell), latch-up triggered by inputs driven beyond the rails, supply/ground bounce when many outputs switch into capacitive loads at once, and in-spec parts failing together across a family boundary',
    estimatedMinutes: 30,
    difficulty: 'Advanced',
    deviceClassificationsCovered: ['active-semiconductor'],
    canonicalSectionNumbers: [12, 13, 14],
    learningObjectives: [
      'Diagnose a floating CMOS input from its signatures (erratic behaviour, warm package, ICC orders of magnitude above its µA-class static figure) and state the termination rule for every input class, including unused gates and active-low controls.',
      'Explain latch-up mechanism (parasitic thyristor in the CMOS structure, triggered by pin voltages beyond the rails or supply transients) and its prevention rules: never drive an input of an unpowered IC, respect pin voltage limits, sequence supplies deliberately.',
      'Estimate ground bounce from V = L·dI/dt for a stated switching event and connect it to the LOW noise margin it consumes.',
      'Troubleshoot a mixed-family fault by computing the margins (Lesson 1) instead of swapping parts.',
    ],
    prerequisiteLessonIds: ['comp-log-lesson-06'],
    nextLessonId: 'comp-log-lesson-08',
    tags: ['floating input', 'latch-up', 'ground bounce', 'simultaneous switching', 'shoot-through', 'troubleshooting', 'failure modes', 'mixed families'],
    sections: [
      {
        id: 'log-l07-s1',
        heading: '1. Floating Inputs and Latch-Up: the Two CMOS Diseases (Sections 12–14)',
        bodyParagraphs: [
          'A CMOS input is a gate electrode: insulated, ~pF, with leakage in the pA–µA class. Connected to nothing, it drifts on leakage and coupled noise until it parks somewhere in the forbidden zone — where the input stage\'s two transistors conduct simultaneously (SHOOT-THROUGH), the supply current jumps from µA class to mA class, the output may oscillate at MHz rates, and the package warms. The symptoms impersonate software bugs (random resets, phantom counts) because the drifting input IS random. THE RULE, without exceptions in this chapter: every CMOS input — used, unused, control, clear, enable — is tied to a defined level: directly to VCC/GND where the function allows, or through a resistor (1 kΩ–100 kΩ class practice) where the node must stay switchable. TTL inputs float HIGH-ish by their input structure, which is why old TTL habits are dangerous in CMOS: "it worked unconnected" was a property of the other family.',
          'LATCH-UP is the destructive cousin. Inside every CMOS die sits a parasitic PNPN (thyristor) structure between the rails. If a pin is driven appreciably BEYOND either rail (input above VCC or below GND — classically by a signal arriving while the IC is unpowered, by a hot-plug transient, or by an overvoltage event), that structure can trigger: VCC shorts to GND through the die, current is limited only by the supply, and the part stays latched until power is removed — if it survives. Prevention is procedural: never source current into an unpowered IC\'s pins (the powered-down board\'s inputs are fed through the signal\'s own source — use series resistance, bus switches rated for powered-off isolation, or power sequencing), keep pin voltages inside the datasheet window (typically −0.5 V to VCC + 0.5 V class absolute, exact part governs), and treat a suddenly-huge supply current with a hot package as latch-up until proven otherwise: power-cycle first, diagnose second.',
        ],
        engineeringCallout: { type: 'safety-warning', title: 'The Unpowered-IC Rule', text: 'Driving a signal into an IC whose VCC is at 0 V forward-biases its input protection structure and can trigger latch-up at the next power-up — or immediately cook the pin. If a signal can exist while its receiver is unpowered, the design must say how (series R sized for the clamp current, an Ioff-rated buffer, or guaranteed sequencing). "The other board is usually on" is not a mechanism.' },
      },
      {
        id: 'log-l07-s2',
        heading: '2. Ground Bounce: When the Floor Moves',
        bodyParagraphs: [
          'Every output that switches a capacitive load moves a slug of current through the package\'s VCC/GND lead inductance. When N outputs switch together (SIMULTANEOUS SWITCHING), their current transients add, and the die\'s internal ground bounces by V = L·(dI/dt) relative to the board ground. The worked estimate below uses entered ILLUSTRATIVE class figures (10 nH of effective package/lead inductance; 8 outputs each slewing 4 mA in 5 ns): dI/dt = 32 mA/5 ns, bounce ≈ 64 mV — already ~21% of TTL\'s 0.3 V LOW margin, before any external noise. Real transients with capacitive loads are spikier than the tidy estimate, which is why the defences are structural: solid ground pour/plane and short returns (Chapter habits), a 100 nF class ceramic decoupling capacitor AT each package\'s power pins (plus bulk capacitance per board region), slower edges where the timing budget allows (series resistors on fast lines), and staggering or limiting simultaneous switching in firmware where the hardware allows. A receiver does not see "signal minus board ground" — it sees signal minus ITS ground, and bounce is the difference between the two grounds at the switching instant.',
          'MIXED-FAMILY faults close the lesson because they are pure Lesson 1 arithmetic returning as field failures: LS→HC HIGH margin −0.8 V (works warm on the bench, fails cold/loaded/in production), HC at 3.3 V driving 5 V TTL-threshold inputs (the mirror problem), CD4000 at 12 V connected directly to a 5 V input (an overvoltage, not a margin problem at all — Lesson 8 divides it properly). The troubleshooting method is invariant: measure the actual levels under load, compute both margins from the exact datasheets, and fix the PAIRING (HCT, translator, divider, buffer) — never "try another chip from the drawer", because the replacement carries the same thresholds.',
        ],
      },
      {
        id: 'log-l07-s3',
        heading: '3. The Troubleshooting Order for Logic Boards',
        bodyParagraphs: [
          'Work the chapter\'s budgets in the order they kill: (1) POWER — VCC at the pins, decoupling present, supply current sane for the family (µA-class static CMOS vs mA-class TTL; a hot CMOS package is a confession). (2) INPUTS DEFINED — every input tied or driven; wiggle-test connectors while watching outputs. (3) LEVELS — VOH/VOL under load at the failing net, margins computed. (4) TIME — clock edges clean and fast enough, setup respected, no double edges (Schmitt where the source is slow). (5) TOGETHER — all outputs switching at once (bounce) and all boards powered in their real sequence (latch-up paths). The six guide scenarios in this chapter\'s troubleshooting section walk the order against real symptom stories.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-log-10-bounce',
        title: 'Ground-Bounce Estimate for Simultaneous Switching',
        latex: 'V_{bounce} \\approx L_{eff} \\cdot \\frac{\\Delta I}{\\Delta t}, \\qquad \\Delta I = N_{switching} \\cdot I_{per\\ output}',
        plainText: 'The die ground moves by the package/lead inductance times the total current slew of all outputs switching together; the result is spent directly from the receiving input\'s noise margin',
        variables: [
          { symbol: 'L_{eff}', name: 'Effective Power-Lead Inductance', unit: 'nH', description: 'Package leads + vias + return path to the decoupling capacitor — entered/estimated, illustrative class figure in the worked example' },
          { symbol: '\\Delta I / \\Delta t', name: 'Total Current Slew', unit: 'A/s', description: 'Sum over simultaneously switching outputs; capacitive loads make the real waveform spikier than the linear estimate' },
        ],
        engineeringNotes: 'An estimate for design direction (more outputs + faster edges + longer returns = more bounce), not a precision prediction: the cures (decoupling at the pins, plane returns, edge control) attack L and dI/dt directly.',
        operatingAssumptions: ['Linear current ramp during the edge.', 'Single lumped inductance for the shared return.'],
      },
    ],
    workedCalculations: [
      {
        id: 'wc-log-07-bounce-priced',
        title: 'Ground Bounce Priced: Eight Outputs, One Shared Return',
        scenario: 'Entered ILLUSTRATIVE class figures: effective return inductance 10 nH; 8 outputs switch together, each slewing 4 mA in 5 ns (recommended-class currents — absolute-maximum-class switching would be worse). Estimate the bounce and spend it against the TTL LOW margin (0.3 V, Lesson 1) and against a 74HC LOW margin at 5 V (VIL 1.5 V class − VOL 0.1 V class ≈ 1.4 V, light-load class figures).',
        givenParameters: [
          { symbol: 'L_{eff}', value: '10', unit: 'nH class (illustrative)', description: 'Package + return-path inductance to the decoupling point' },
          { symbol: 'N, I, \\Delta t', value: '8 outputs, 4 mA each, 5 ns', unit: '—', description: 'The simultaneous-switching event' },
        ],
        targetQuantity: 'Bounce voltage and its fraction of both LOW margins',
        steps: [
          { stepNumber: 1, label: 'Total slew and bounce', formulaLatex: '\\Delta I = 8 \\times 4\\,\\text{mA} = 32\\,\\text{mA}, \\qquad V = 10\\,\\text{nH} \\times \\frac{32\\,\\text{mA}}{5\\,\\text{ns}}', substitutionLatex: 'V = 10\\times10^{-9} \\times 6.4\\times10^{6} = 0.064\\,\\text{V}', result: 'Bounce ≈ 64 mV at the die ground for this modest event', explanation: 'The arithmetic is deliberately gentle (recommended-class currents, tidy ramp). Capacitive-load spikes and more outputs scale it linearly and worse — the estimate\'s job is to show the mechanism has the same order of magnitude as the margins.' },
          { stepNumber: 2, label: 'Spend it against the margins', formulaLatex: '\\frac{0.064}{0.3} \\approx 21\\% \\;(\\text{TTL } NM_L), \\qquad \\frac{0.064}{1.4} \\approx 5\\% \\;(\\text{HC } NM_L \\text{ class})', substitutionLatex: '\\text{one event consumes a fifth of the TTL LOW budget}', result: 'TTL pairing: ~21% of NML gone to one bounce event · HC pairing: ~5% class', explanation: 'This is why the same board can be reliable in HC and flaky in LS at identical layout — and why decoupling placement and return design are logic design, not layout afterthoughts.' },
        ],
        finalAnswer: 'Bounce ≈ 64 mV ≈ 21% of TTL NML (0.3 V), ≈ 5% of the HC-class NML (1.4 V)',
        engineeringConclusion: 'Failure analysis in digital systems is budget analysis after the fact: find which budget (levels, currents, time, bounce, pin-voltage window) went negative, and the symptom story usually reads itself.',
      },
    ],
    diagramIds: ['diag-log-07-failure-troubleshooting'],
    calculatorIds: ['calc-log-01-noise-margins', 'calc-log-02-fanout-drive'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Pin voltage absolute-maximum window', 'ICC static (family class)', 'Latch-up / Ioff specifications where offered'],
    commonMistakes: [
      'Leaving "unimportant" CMOS inputs (clears, enables, unused gates) floating because the main signals work.',
      'Feeding a powered-down board\'s inputs from a live board and calling the resulting damage a bad chip.',
      'Decoupling "somewhere on the board" instead of at each package\'s pins — the inductance between capacitor and pins IS the bounce path.',
      'Swapping in another same-family chip for a mixed-family margin fault: the thresholds ship with the family, not the individual part.',
    ],
    benchMeasurementTips: [
      'Hunt bounce with the scope referenced AT the receiver\'s ground pin (short spring ground), triggering on the switching clock: the "ground" itself moving is the conviction — a long ground lead manufactures fake bounce, so technique is half the measurement.',
      'Price a suspected floating input: measure the package\'s supply current against its family class (µA static CMOS). mA-class draw with all outputs idle means something is parked mid-rail — find the input that is not tied.',
    ],
    mentorPromptSuggestions: [
      'My CMOS board draws 8 mA doing nothing and resets randomly. Walk me through the floating-input hunt in order.',
      'Eight outputs switch together and a nearby input glitches. Make me price the bounce and choose the cure that attacks the right term.',
    ],
  },
  {
    id: 'comp-log-lesson-08',
    chapterId: 'comp-ch-08-logic-digital',
    categoryId: 'comp-cat-08-logic-digital-ics',
    lessonNumber: 8,
    title: 'Selection Guide & Practical Projects: Choosing a Family by Supply, Thresholds, Speed and Drive — Then Building With It',
    subtitle: 'A six-question selection workflow (supply range → threshold pairing → speed/timing budget → drive and package totals → input discipline and protection → availability in the needed functions) run end-to-end on a 12 V-to-5 V interface, followed by the chapter\'s six bench projects',
    estimatedMinutes: 32,
    difficulty: 'Professional',
    deviceClassificationsCovered: ['active-semiconductor'],
    canonicalSectionNumbers: [11, 15, 16, 17, 18, 19],
    learningObjectives: [
      'Run the six-question selection workflow in order and eliminate families with NUMBERS (supply window, margin pair, timing slack, package total) rather than habit.',
      'Design a CD4000-at-12 V to 74HC-at-5 V interface with a resistor divider, verifying both logic states at the receiver.',
      'State when the answer is not a family at all: a dedicated level translator, a bus buffer, or a driver array — and what specification decides it.',
      'Execute the chapter\'s projects as verification exercises: every build closes with a measured number compared against a computed one.',
    ],
    prerequisiteLessonIds: ['comp-log-lesson-07'],
    nextLessonId: null,
    tags: ['selection guide', 'level shifting', 'CD4000', '74HCT', 'level translator', 'practical projects', 'family selection'],
    sections: [
      {
        id: 'log-l08-s1',
        heading: '1. The Six Questions (Section 11)',
        bodyParagraphs: [
          'Q1 SUPPLY: what rail(s) must the logic live on, at their extremes? 5 V only → LS/HC/HCT all live; 2–6 V varying (battery) → HC class; 3.3 V → LVC/HC-at-3.3 (re-read thresholds and tpd at 3.3); 12 V rail logic → CD4000 (3–18 V class) or translators down. Q2 THRESHOLDS: for every net that CROSSES a family boundary, compute both margins (Calculator 1) — LS→HC fails, LS→HCT passes, HC→LS passes on levels (check currents the other way: an HC output sourcing LS IIH is trivial, sinking IIL 0.4 mA class per input is the real line). Q3 SPEED: the path budget (Calculator 4) at the chosen family\'s tpd(MAX) at the actual VCC — CD4000 at 5 V is slow (hundreds of ns class gates); at 12–15 V it quickens but never becomes HC. Q4 DRIVE: per-pin recommended currents and the package total for the worst simultaneous event (Calculator 2) — LEDs and relays usually exit logic packages here, into driver arrays. Q5 DISCIPLINE: inputs all terminable, controls with safe power-up states, unpowered-neighbour behaviour specified (Ioff parts where needed). Q6 AVAILABILITY: the needed functions exist in the chosen family/package, from a source you can buy again.',
          'The workflow\'s output is a family PLUS its interface parts. Most real boards are two families and a treaty: the treaty is HCT inputs, translators, dividers, or buffers — each priced in the worked run below.',
        ],
      },
      {
        id: 'log-l08-s2',
        heading: '2. Worked Run: a 12 V Industrial Sensor (CD4000 Logic) Talks to a 5 V HC Board',
        bodyParagraphs: [
          'The sensor\'s CD4000 output swings essentially rail-to-rail at 12 V (VOH ≈ 11.9 V class light-load, VOL ≈ 0.05 V class — entered class figures). It may NOT touch a 5 V HC input (pin window ≈ VCC + 0.5 V absolute). The cheap treaty is a divider: R1 (top) 15 kΩ, R2 (bottom) 10 kΩ gives a ratio of 10/25 = 0.4. HIGH: 11.9 × 0.4 ≈ 4.76 V at the HC input — above VIH 3.5 V class (margin ≈ +1.26 V) and below the 5.5 V class pin window. LOW: 0.05 × 0.4 ≈ 0.02 V — below VIL with the full margin. Divider current: 12/25 kΩ ≈ 0.48 mA, comfortably inside CD4000 output capability at 12 V (mA class — the exact part\'s figure governs). The divider\'s Thévenin resistance (15k ∥ 10k = 6 kΩ) with the HC input\'s pF-class capacitance sets a negligible delay at sensor speeds — and the same 6 kΩ is why this treaty is for SLOW signals: at MHz rates the divider + capacitance becomes the timing budget. For fast or bidirectional crossings, the treaty is a translator IC, chosen by its datasheet (dual-supply, Ioff, direction control) — the workflow names the point where resistors stop being engineering.',
        ],
      },
      {
        id: 'log-l08-s3',
        heading: '3. Projects as Verifications (Sections 15–19)',
        bodyParagraphs: [
          'The chapter\'s six projects each pair a build with the calculation it verifies: the debounce build against Calculator 5, the 595 LED array against the two-limit audit, the pull-up bus against its window, the threshold hunt against Lesson 1\'s ranges, the bounce measurement against Lesson 7\'s estimate, and the family-interface board against this lesson\'s worked run. A project is complete when a MEASURED number is filed next to its COMPUTED partner and the gap is explained — the habit this whole library is built to teach.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-log-11-divider-interface',
        title: 'Resistive Level-Down Interface (Unidirectional, Slow Signals)',
        latex: 'V_{in,HC} = V_{out,4000} \\cdot \\frac{R_2}{R_1 + R_2}, \\qquad I_{div} = \\frac{V_{rail}}{R_1 + R_2}',
        plainText: 'Scale the high-rail HIGH into the low-rail receiver\'s valid band (above VIH, below the pin absolute window), verify the LOW scales to ~0, check the source can supply the divider current, and re-check speed: (R1 parallel R2) x input capacitance is the added delay',
        variables: [
          { symbol: 'R_1, R_2', name: 'Divider Top / Bottom Resistors', unit: 'kΩ', description: '15 kΩ / 10 kΩ in the worked run (ratio 0.4); total sets the standing current' },
        ],
        engineeringNotes: 'One direction, one way, slow signals only. Bidirectional or fast crossings, and any crossing INTO a higher rail, need active translation — the workflow says so at Q2/Q3, not after the smoke.',
        operatingAssumptions: ['Source output swings near its rails at the divider\'s light load.', 'Signal slow enough that the divider RC is negligible in the path budget.'],
        linkedCalculatorId: 'calc-log-01-noise-margins',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-log-08-interface',
        title: 'The 12 V → 5 V Divider Interface, Verified in Both States',
        scenario: 'CD4000 output at 12 V (entered class figures VOH 11.9 V, VOL 0.05 V) into a 74HC input at 5 V (VIH 3.5 V class, VIL 1.5 V class, pin absolute window VCC + 0.5 V class). Divider R1 15 kΩ, R2 10 kΩ.',
        givenParameters: [
          { symbol: 'R_1, R_2', value: '15 kΩ, 10 kΩ (ratio 0.400)', unit: '—', description: 'The treaty components' },
          { symbol: 'I_{div}', value: '12 V / 25 kΩ = 0.48 mA', unit: '—', description: 'Standing current the CD4000 output must supply in the HIGH state' },
        ],
        targetQuantity: 'Receiver-side HIGH and LOW voltages, both margins, and the pin-window check',
        steps: [
          { stepNumber: 1, label: 'HIGH state at the receiver', formulaLatex: 'V = 11.9 \\times \\frac{10}{25} = 4.76\\,\\text{V}', substitutionLatex: '4.76 > V_{IH}\\; 3.5\\; (\\text{margin} \\approx +1.26\\,\\text{V}), \\qquad 4.76 < 5.5\\; \\text{pin window}', result: 'HIGH = 4.76 V — valid, in-window, margin +1.26 V', explanation: 'Both checks are required: above the threshold AND below the damage line. A 10k/10k divider (ratio 0.5) would give 5.95 V — a "better" logic level that violates the pin window: selection arithmetic, not vibes.' },
          { stepNumber: 2, label: 'LOW state and the standing current', formulaLatex: 'V = 0.05 \\times 0.4 = 0.02\\,\\text{V}, \\qquad I_{div} = \\frac{12}{25\\,\\text{k}\\Omega} = 0.48\\,\\text{mA}', substitutionLatex: '0.02 \\ll V_{IL}\\; 1.5\\; (\\text{margin} \\approx 1.48\\,\\text{V})', result: 'LOW = 0.02 V — valid with ~1.48 V margin; divider draws 0.48 mA (verify against the exact CD4000 part\'s output rating)', explanation: 'The LOW direction is nearly free in a divider interface (both rails agree on ~0 V); the HIGH direction carries the whole design. Calculator 1 formalises the margin pair once the scaled levels are entered as the "driver" levels.' },
        ],
        finalAnswer: 'HIGH 4.76 V (margin +1.26 V, in pin window) · LOW 0.02 V (margin ~1.48 V) · Idiv 0.48 mA — interface passes for slow unidirectional signals',
        engineeringConclusion: 'Selection ends in verified interfaces, not family loyalty: every boundary on the board gets the same two-margin, one-window audit as this one.',
      },
    ],
    diagramIds: ['diag-log-08-selection-projects'],
    calculatorIds: ['calc-log-01-noise-margins', 'calc-log-02-fanout-drive', 'calc-log-04-delay-budget'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Family VCC ranges', 'Threshold systems per family', 'Pin absolute-maximum window', 'Translator Ioff / partial-power-down specs'],
    commonMistakes: [
      'Choosing a family by the parts drawer ("we always use HC") and discovering the 12 V rail or the LS neighbour afterwards.',
      'Dividing a fast bus: the divider\'s Thévenin resistance with bus capacitance silently eats the timing budget.',
      'Checking a scaled HIGH against VIH but not against the receiver\'s pin absolute-maximum window.',
      'Treating a translator as a drop-in without reading its direction, Ioff and supply-sequencing specifications.',
    ],
    benchMeasurementTips: [
      'Verify an interface board in BOTH states under load at the temperature extremes available to you (a heat gun / freeze spray class check): margins are corner promises, and the bench corner you can reach is better than none.',
      'Keep a one-page family card on the bench: VCC range, VIH/VIL at your rails, per-pin recommended current, package total — the six questions answered for your shelf, updated per exact datasheet.',
    ],
    mentorPromptSuggestions: [
      'Run the six questions on my next board with me: I give you rails, neighbours, speeds and loads; you make me eliminate families with numbers.',
      'Audit every family boundary on a board I describe — margins, windows, and which treaty each crossing needs.',
    ],
  },
];

