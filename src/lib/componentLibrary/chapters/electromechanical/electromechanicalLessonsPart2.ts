import type { ComponentLesson } from '../../types';

const CH = 'comp-ch-11-electromechanical-frequency';
const CAT = 'comp-cat-11-electromechanical-frequency';

export const EM_LESSONS_PART_2: ComponentLesson[] = [
  {
    id: 'comp-em-lesson-05',
    chapterId: CH,
    categoryId: CAT,
    lessonNumber: 5,
    title: 'Datasheet Parameters & Operating Limits: Contact Ratings (Resistive vs Inductive), Coil Must-Operate / Release Voltages, Bounce Time, Crystal ESR / Drive Level / Load Capacitance, and Motor Stall Current',
    subtitle: 'Reading this chapter’s datasheets at their corners: the contact rating is a family of curves indexed by load type, the coil has two thresholds (must-operate and must-release) with a dead band between them, and a crystal can be killed by being driven too well',
    estimatedMinutes: 34,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['electromechanical'],
    canonicalSectionNumbers: [7, 11],
    learningObjectives: [
      'Read a relay contact rating as load-type-indexed data (resistive / inductive / lamp / motor, AC vs DC) and apply the correct figure with margin.',
      'Use must-operate (≈ pull-in guaranteed) and must-release voltages to prove a coil drive design at supply and temperature corners.',
      'State bounce time as a measured/datasheet milliseconds-class parameter and connect it to debounce sizing.',
      'Read crystal ESR (negative-resistance margin), drive level (especially the microwatt class of 32.768 kHz parts), and CL as a matched set; and motor stall current as a headline driver-sizing parameter.',
    ],
    prerequisiteLessonIds: ['comp-em-lesson-04'],
    nextLessonId: 'comp-em-lesson-06',
    tags: ['contact rating', 'must-operate voltage', 'release voltage', 'bounce time', 'crystal ESR', 'drive level', 'load capacitance', 'stall current', 'datasheet parameters', 'derating'],
    sections: [
      {
        id: 'em-l05-s1',
        heading: '1. Contact Ratings: One Relay, Several Different Numbers (Section 7)',
        bodyParagraphs: [
          'The SRD-05VDC-SL-C CLASS headline — contacts rated 10 A at 250 VAC and 10 A at 30 VDC, resistive — is the most favourable line in its own table. Change the load and the honest rating changes: DC is capped at a far lower VOLTAGE than AC at the same current because the arc has no zero-crossing rescue (Lesson 1); an inductive load derates the current (stored magnetic energy extends the break arc); a lamp or motor load derates it again (make inrush, Lesson 3). Mature datasheets give the separate figures or derating curves; economy datasheets give the resistive headline and leave the rest to application notes. The reading discipline is therefore: find the rating for YOUR voltage, YOUR current waveform, YOUR load type — and if the datasheet does not publish it, the rating does not exist, whatever the headline says. Maximum switching voltage/current/power are simultaneous constraints, not alternatives: 10 A at 250 VAC does not license 2500 W of arbitrary switching. For this exact part the binding figure is on Songle’s own SRD datasheet, §7 Contact Rating Data: maximum allowable switching power for the FORM C contact (the SRD-05VDC-SL-C is Form C — the final C in its part number) is 800 VA / 240 W (Form A: 1200 VA / 300 W). The worked calculation below audits Job B against it.',
          'Endurance ties back to Lesson 1: electrical life is quoted AT a stated rating point. Operating at half the rated resistive current typically buys several times the operations (the exact trade is the part’s life curve); operating at the inductive corner spends them. A selection that needs both the full rating AND long life from a small relay is asking the datasheet for two maxima at once — Lesson 8’s workflow flags it at the load question.',
        ],
        keyBullets: [
          'Ratings are indexed by: AC vs DC, voltage, load type (resistive/inductive/lamp/motor), and duty. Quote all four or quote nothing.',
          'DC voltage ratings collapse versus AC at equal current — arc physics, not conservatism.',
          'Electrical life is specified AT a rating point; derating current buys life, inductance spends it.',
        ],
        engineeringCallout: { type: 'design-rule', title: 'The Headline Rating Is the Best Case, Not Your Case', text: 'Treat the front-page contact figure as the resistive-AC ceiling. Your design figure comes from the load-type table/curve for your exact switching conditions, minus margin. If the table is missing, choose a relay whose datasheet publishes your case.' },
      },
      {
        id: 'em-l05-s2',
        heading: '2. Coil Thresholds: Must-Operate, Must-Release, and the Band Between',
        bodyParagraphs: [
          'A relay coil has two guaranteed thresholds. MUST-OPERATE (pick-up) voltage: at or above it, every specimen is guaranteed pulled in (for DC relays of this class it is commonly around 75% of nominal — the exact part governs; it also moves with coil temperature, since a hot coil’s higher resistance draws less current from a voltage source). MUST-RELEASE (drop-out) voltage: at or below it, every specimen is guaranteed released (a small fraction of nominal, class ~10% for many DC relays — exact part governs). Between the thresholds lies the honest dead band: the relay keeps whatever state it had, and specimen behaviour differs. Design consequences: the coil supply’s LOW corner must clear must-operate with the coil HOT; a driver transistor’s saturation drop and any series resistance come out of the coil’s voltage before the comparison; and a “slowly decaying” coil supply (big capacitor, PWM dimming of a relay!) can park the relay in the dead band, chattering or half-pulled with low contact force — the welding setup of Lesson 7. Latching relays replace thresholds with a minimum pulse width/energy to flip — same discipline, different parameter.',
          'BOUNCE TIME sits in the contact section of the datasheet (or is measured, Lesson 1): milliseconds class for tact switches and relay contacts, specified separately for make and break on better parts. It is the input number to Calculator 4 and to any firmware debounce interval — chosen from the WORST specimen direction (temperature, wear), not the typical bench sample.',
        ],
      },
      {
        id: 'em-l05-s3',
        heading: '3. Crystal Limits: ESR Margin and the Drive-Level Ceiling; Motor Stall as a Rating',
        bodyParagraphs: [
          'A crystal starts reliably only if the oscillator’s negative resistance exceeds the crystal’s ESR by a healthy multiple (a ×3–×5 class margin is the usual design rule of thumb taught with the exact oscillator documentation governing) — high-ESR crystals (small packages, tuning forks) in a low-gain oscillator are the no-start recipe of Lesson 7. DRIVE LEVEL is the power dissipated in the crystal: for MHz crystals it is typically specified in the hundreds-of-microwatts class maximum; for 32.768 kHz tuning forks it is microwatt class (around 1 µW class maximum on many parts — exact part governs) because the tiny fork is mechanically fragile. Excess drive ages the crystal (frequency drift), can shift frequency immediately (drive-level dependency), and in the limit fractures it: the oscillator that “drives harder to be safe” is destroying its own timebase. CL (Lesson 3) completes the trio: the crystal is only AT its stated frequency when loaded as specified. On the motor side, STALL CURRENT is the datasheet figure the driver is bought against (Lesson 3’s model predicts it from winding resistance when the datasheet omits it), alongside rated (continuous) current for thermal sizing and the no-load current that exposes friction problems on the bench.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-em-09-coil-corner',
        title: 'Coil Drive Corner Check (Must-Operate With Everything Stacked Against You)',
        latex: 'V_{coil(min)} = V_{supply(min)} - V_{driver(sat)} \\ge V_{must-operate(hot)}',
        plainText: 'The coil’s worst-case received voltage — lowest supply minus the driver’s saturation drop — must still clear the must-operate threshold of the hot coil. Nominal-voltage arithmetic proves nothing',
        variables: [
          { symbol: 'V_{must-operate(hot)}', name: 'Must-Operate Voltage, Hot', unit: 'V', description: 'Datasheet threshold corrected for coil temperature per the part’s notes; class ~75% of nominal at room temperature for DC relays' },
          { symbol: 'V_{driver(sat)}', name: 'Driver Saturation Drop', unit: 'V', description: 'BJT VCE(sat), ULN2003 Darlington drop, or MOSFET I·RDS(on) — the Lesson 2/6 driver arithmetic' },
        ],
        engineeringNotes: 'Worked scale (SRD class): 5 V nominal supply at −5% = 4.75 V, BJT drop 0.2 V → coil sees 4.55 V vs a 3.75 V class must-operate (75% of 5 V) — passes; the same chain on a sagging 4.2 V rail gives 4.0 V — passes barely, and the margin question becomes the design review.',
        operatingAssumptions: ['DC coil driven from a voltage source through one saturated switch.', 'Thresholds from the exact part at the relevant temperature.'],
        linkedCalculatorId: 'calc-em-02-relay-coil-driver',
      },
      {
        id: 'eq-em-10-negative-resistance',
        title: 'Oscillator Startup Margin (Negative Resistance vs Crystal ESR)',
        latex: 'Margin = \\frac{|{-R_{neg}}|}{ESR_{max}} \\ge 3\\text{–}5\\ \\text{(class rule)}',
        plainText: 'The oscillator circuit presents a negative resistance at the crystal terminals; reliable starting across specimens and temperature wants it several times the crystal’s maximum ESR. The exact margin method comes from the oscillator/MCU documentation',
        variables: [
          { symbol: 'ESR_{max}', name: 'Crystal ESR (Maximum)', unit: 'Ω', description: 'Datasheet maximum, not typical — small and tuning-fork crystals have the highest ESR and the least startup margin' },
          { symbol: 'R_{neg}', name: 'Oscillator Negative Resistance', unit: 'Ω', description: 'A property of the MCU oscillator stage at its gain setting and the fitted load caps; larger load caps REDUCE the margin' },
        ],
        engineeringNotes: 'Oversizing load caps to “be safe” on frequency can consume the startup margin — the Lesson 7 no-start mechanism. Both constraints (CL accuracy, ESR margin) bind the same two capacitors.',
        operatingAssumptions: ['Pierce oscillator, small-signal startup analysis.', 'Margin rule is a class guideline; the MCU vendor’s oscillator design guide governs production.'],
        linkedCalculatorId: 'calc-em-01-crystal-load-capacitance',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-em-05-contact-verdict',
        title: 'Will the SRD-Class Contact Survive This Load? A Rating Audit',
        scenario: 'A design proposes the SRD-class relay (headline 10 A 250 VAC / 10 A 30 VDC, resistive) for two jobs: (A) switching a 24 VDC motor whose run current is 2 A and stall/start current is 8 A; (B) switching a 230 VAC resistive heater of 1800 W. Audit both against the headline, stating what further datasheet evidence each verdict needs.',
        givenParameters: [
          { symbol: 'Job\\ A', value: '24 VDC motor, 2 A run / 8 A stall', unit: '—', description: 'Inductive DC load with 4× start surge' },
          { symbol: 'Job\\ B', value: '230 VAC, 1800 W resistive', unit: '—', description: 'Heater: current = 1800/230 ≈ 7.83 A' },
        ],
        targetQuantity: 'A defensible verdict for each job',
        steps: [
          { stepNumber: 1, label: 'Job B arithmetic first (the easy one)', formulaLatex: 'I = \\frac{P}{V} = \\frac{1800}{230}', substitutionLatex: 'I \\approx 7.83\\ \\text{A} < 10\\ \\text{A (250 VAC resistive)}', result: 'Job B: current passes the headline (7.83 A < 10 A) but the load FAILS the maximum-switching-power check — 1800 VA vs the Form C limit of 800 VA', explanation: 'Same load type, same waveform family as the rating, so the current headline applies — and it is not the only simultaneous constraint (this lesson’s §1 rule). The resistive load’s switching power is 230 V × 7.83 A = 1800 VA; Songle’s SRD datasheet (§7, Form C column) caps maximum switching power at 800 VA, which at 230 V licenses only 800/230 ≈ 3.5 A (≈ 800 W) of resistive load. Job B at 1800 W exceeds the part’s switching-power rating by ≈ 2.25×, so the current margin is inadmissible on its own — the verdict moves to Step 3.' },
          { stepNumber: 2, label: 'Job A: why the headline does NOT transfer', formulaLatex: 'I_{make} = 8\\ \\text{A (stall)}, \\quad I_{break} = 2\\ \\text{A inductive DC}', substitutionLatex: '\\text{DC + inductive} \\Rightarrow \\text{derated figure governs, not } 10\\ \\text{A}', result: 'Job A: headline is inadmissible evidence — DC arc (no zero crossing) plus inductive break energy plus 8 A make-surge', explanation: 'Each of the three stressors independently derates the contact (Lessons 1 and 3). The 30 VDC resistive figure at least bounds the voltage class, but the design needs the part’s DC inductive/motor-load figure or curve.' },
          { stepNumber: 3, label: 'The engineering verdict', formulaLatex: '\\text{Verdict}_A = \\text{REJECT pending evidence}, \\quad \\text{Verdict}_B = \\text{REJECT — switching-power rating exceeded}', substitutionLatex: '\\text{A: choose a DC-motor-rated relay/contactor or add suppression + inrush control and re-audit}', result: 'A rejected as specified; B REJECTED as specified (switching-power rating exceeded)', explanation: '“Probably fine” is not a rating. Job A’s fixes are real engineering: a relay with a published DC inductive rating at 24 V, arc suppression across the motor, or a semiconductor switch sized at stall (Calculator 3) with the relay removed from the power path. Job B’s fix is a relay whose published maximum switching power clears 1800 VA at 230 V with margin (a larger frame — the same upsize Lesson 8’s life arithmetic independently demands), or splitting the heater across contacts/relays each inside its VA rating.' },
        ],
        finalAnswer: 'Job B: 7.83 A < 10 A current headline BUT 1800 VA > 800 VA Form C maximum switching power (Songle SRD datasheet §7) — REJECT as specified | Job A: DC + inductive + 8 A surge — headline inadmissible, reject pending a load-type rating',
        engineeringConclusion: 'A rating audit quotes load type, waveform, voltage, make-surge, break energy AND switching power alongside current. The current number alone — the only one most designs check — is the weakest part of the evidence: Job B passed it and still failed.',
      },
    ],
    diagramIds: ['diag-em-05-datasheet-curves-limits'],
    calculatorIds: ['calc-em-02-relay-coil-driver', 'calc-em-01-crystal-load-capacitance'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Contact rating by load type (resistive/inductive/lamp/motor) and AC/DC', 'Must-operate and must-release voltages (and their temperature behaviour)', 'Bounce time, make and break', 'Crystal ESR max, drive level max, CL', 'Motor stall and rated currents'],
    commonMistakes: [
      'Designing coil drive at nominal voltage instead of the must-operate corner with driver drop subtracted.',
      'Parking a relay in its dead band with a decaying/PWM coil supply — low contact force invites welding.',
      'Oversizing crystal load caps and consuming the negative-resistance startup margin.',
      'Driving a 32.768 kHz crystal at MHz-crystal drive levels (microwatt-class parts age/fracture).',
    ],
    benchMeasurementTips: [
      'Measure actual coil voltage AT the coil pins at the supply’s low corner — not at the supply terminals.',
      'Log relay release behaviour while the supply decays slowly: chatter on the way down exposes dead-band parking.',
    ],
    mentorPromptSuggestions: [
      'Give me a load description and a relay headline rating and make me audit it stressor by stressor.',
      'Make me prove a coil drive design at its corners: supply low, coil hot, driver drop included.',
    ],
  },
  {
    id: 'comp-em-lesson-06',
    chapterId: CH,
    categoryId: CAT,
    lessonNumber: 6,
    title: 'Flagship Applications with Worked Calculations: Relay Driver with Flyback Diode, Crystal Load-Cap Selection for an MCU, ULN2003 Stepper Drive, and Switch Debounce Design',
    subtitle: 'Four complete designs closed end-to-end: the SRD-class relay driven by a forced-beta BJT with its Folder-02 flyback diode, an 18 pF crystal loaded exactly, a unipolar stepper run through the ULN2003 with its Darlington drop priced in, and a tact switch debounced in hardware against the Logic chapter’s arithmetic',
    estimatedMinutes: 40,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['electromechanical', 'active-semiconductor'],
    canonicalSectionNumbers: [6, 8, 9],
    learningObjectives: [
      'Design a complete relay driver: coil current, forced-beta base resistor, transistor stress, and the flyback diode’s job and rating (cross-referencing the Diodes, BJT and MOSFET chapters and syllabus Folder 02).',
      'Select crystal load capacitors for an MCU Pierce oscillator from CL and a stray estimate, and state the startup-margin caveat (cross-referencing Capacitors Diagram diag-cap-10).',
      'Compute ULN2003 stepper phase currents with the Darlington drop included and check package dissipation with multiple phases on.',
      'Size an RC + Schmitt debounce against a stated bounce time (cross-referencing Logic Calculator 5) and state when firmware debounce is the better half.',
    ],
    prerequisiteLessonIds: ['comp-em-lesson-05'],
    nextLessonId: 'comp-em-lesson-07',
    tags: ['relay driver', 'flyback diode', 'forced beta', 'crystal load capacitors', 'ULN2003 stepper', 'debounce design', 'flagship', 'SRD-05VDC-SL-C', '1N4007'],
    sections: [
      {
        id: 'em-l06-s1',
        heading: '1. Flagship A: the Relay Driver, Closed (Sections 6, 8, 9)',
        bodyParagraphs: [
          'Load: SRD-05VDC-SL-C CLASS relay, coil 5 V / ≈ 70 Ω. Coil current I = 5/70 ≈ 71.4 mA, coil power ≈ 357 mW (Calculator 2). Driver: a small NPN (BJT chapter) run as a saturated switch at forced beta 10 — base current 7.14 mA, base resistor from a 5 V GPIO: RB = (5 − 0.7)/7.14 mA = 602 Ω, fit 560 Ω (E24) and re-check: IB = 4.3/560 ≈ 7.68 mA, forced beta ≈ 9.3 — still saturated by design. Transistor stress: VCE(sat) ≈ 0.2 V class × 71.4 mA ≈ 14 mW — trivially cool; its CURRENT and VCEO ratings versus the flyback-clamped spike are the real checks (MOSFET chapter’s low-side switch treatment is the same topology with a gate). The FLYBACK DIODE across the coil (cathode to +5 V, anode to the switched node — syllabus Folder 02’s lesson, Diodes chapter’s freewheeling treatment) carries the full 71 mA coil current at turn-off and decays it through the coil resistance; a 1N4148-class diode suffices at this current on paper, the 1N4007-class part is the bench default for margin and availability. Omitting it exposes the transistor to the coil’s inductive spike at every turn-off — Folder 02 measured that spike in the tens-of-volts class on small coils; the diode is not a refinement, it is the design.',
          'Release behaviour is the diode’s one cost: recirculating current decays with the coil’s L/R time constant, so release is slower than with a Zener-assisted clamp (Inductors chapter’s clamp comparison) — for this class of relay and non-timing-critical loads, plain diode is the standard choice, made consciously.',
        ],
        keyBullets: [
          'Coil 71.4 mA / 357 mW · forced β 10 → IB 7.14 mA → RB 602 Ω calc, 560 Ω fitted · transistor ≈ 14 mW.',
          'Flyback diode: across the coil, cathode to rail; carries coil current at turn-off (Folder 02 cross-reference).',
          'GPIO drive check: 7.7 mA from the pin is within typical MCU class budgets — verify against YOUR controller’s per-pin and total figures.',
        ],
        engineeringCallout: { type: 'design-rule', title: 'Cross-References Are the Design', text: 'Nothing in Flagship A is new: the switch is the BJT chapter’s, the diode is the Diodes chapter’s and Folder 02’s, the coil model is the Inductors chapter’s. Professional design is mostly correct assembly of verified pieces — this lesson assembles, it does not re-derive.' },
      },
      {
        id: 'em-l06-s2',
        heading: '2. Flagship B: Crystal Load Caps for an MCU; Flagship C: ULN2003 Stepper',
        bodyParagraphs: [
          'Flagship B: MCU crystal specified CL = 18 pF, layout stray estimated 5 pF → C1 = C2 = 2·(18 − 5) = 26 pF (Calculator 1; Lesson 3’s worked calculation; Capacitors Diagram diag-cap-10 draws the same Pierce stage). Fit C0G/NP0 dielectric (Capacitors chapter: X7R’s voltage/temperature drift has no business setting a frequency), keep the loop microscopic and symmetric, and hold Lesson 5’s caveat: if the board’s stray was really 3 pF, the achieved CL is 16 pF and the frequency pulls high by a ppm-class amount — acceptable for a system clock, budgeted for an RTC. For the 32.768 kHz variant the same arithmetic at CL = 12.5 pF and 3 pF stray gives 19 pF legs, fitted 18 pF → achieved CL = 9 + 3 = 12.0 pF — the worked numbers appear on Diagram 6.',
          'Flagship C: a unipolar stepper (ILLUSTRATIVE entered motor: 5 V phases of 50 Ω) driven by the ULN2003. Per phase, the Darlington drop (≈ 1.0 V class at this current — exact part governs) leaves 4.0 V across the phase: I = 4.0/50 = 80 mA. Two phases on (half-step overlap worst case): 160 mA total, package dissipation ≈ VCE(sat) × Itotal ≈ 1.0 × 0.16 = 0.16 W — comfortable; four phases never conduct simultaneously in the standard 4-phase sequence, and COM (pin 9) is tied to +5 V so the clamp diodes protect every turn-off (Lesson 2). The sequence itself (wave, full-step two-phase, half-step) is firmware; the chapter’s job is the currents, and they close.',
        ],
      },
      {
        id: 'em-l06-s3',
        heading: '3. Flagship D: Debounce, Sized Against a Number',
        bodyParagraphs: [
          'A tact switch with a stated worst-case bounce of 5 ms (entered figure — measured per Lesson 1 or taken from the switch datasheet) feeds a Schmitt input (74HC14 class, thresholds entered at VT+ 3.5 V / VT− 1.5 V on a 5 V rail — the Logic chapter’s class values). READ THE DRAWN CIRCUIT before quoting any time: R ties the node to +5 V, C ties it to GND, and the switch ties the node to GND when pressed. The two directions are therefore NOT symmetric. On RELEASE (and during any bounce opening) C charges through R: the node needs t_charge = −τ·ln(1 − VT+/VCC) = τ × 1.204 to climb from 0 V to VT+ — with R = 47 kΩ, C = 100 nF, τ = 4.7 ms and t_charge ≈ 5.66 ms ≥ 5 ms, which covers the bounce nominally, with ~13% margin that capacitor tolerance will nibble at; the honest designer notes the margin is thin and either steps to 68 kΩ (τ 6.8 ms, t_charge ≈ 8.19 ms) or adds firmware agreement-sampling on top. On PRESS, C discharges through the CLOSED SWITCH — contact and wiring resistance of ohms class, τ_discharge ≈ R_switch·C of microseconds class — so the node falls through VT− almost instantly and there is NO R·C discharge time in this topology. That asymmetry is exactly why the circuit debounces: a press flips the output at once, and every bounce re-opening starts the slow 8.19 ms charge from zero, so no bounce gap (≤ 5 ms) can ever let the node climb back to VT+ and forge a second edge; on release, every bounce re-closure dumps C again and restarts the same charge, so the output rises only 8.19 ms after the LAST bounce. Calculator 4’s t− line models discharge through R — that is the complementary topology (switch to the rail, R to GND), not this drawn one; for Flagship D, read only its t+ (charge) line. That trade — response delay on release vs certainty — IS the debounce design; the Logic chapter owns the general two-direction treatment, this chapter owns the switch it protects. Mechanical rotary encoders get the same cure per channel, or the ×4 decoder of Lesson 3 counts bounce as motion (Lesson 7).',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-em-11-relay-driver',
        title: 'Relay Driver Design Chain (Flagship A in Three Lines)',
        latex: 'I_{coil} = \\frac{V}{R_{coil}}, \\qquad I_B = \\frac{I_{coil}}{\\beta_{forced}}, \\qquad R_B = \\frac{V_{drive} - V_{BE}}{I_B}',
        plainText: 'Coil current from its resistance, base current from the FORCED beta (saturation by design, not by hope), base resistor from the drive voltage. Calculator 2 evaluates the chain',
        variables: [
          { symbol: '\\beta_{forced}', name: 'Forced Beta', unit: '—', description: 'Chosen (10 class for small switches) far below the datasheet hFE so saturation survives specimen and temperature spread (BJT chapter)' },
          { symbol: 'R_B', name: 'Base Resistor', unit: 'Ω', description: 'Calculated 602 Ω for Flagship A; fitted 560 Ω E24 and re-verified' },
        ],
        engineeringNotes: 'The flyback diode is absent from the equations because it conducts only at turn-off — its absence from the BOM is nonetheless the most destructive omission in the circuit (Folder 02).',
        operatingAssumptions: ['Saturated low-side switch, DC coil, steady state.', 'Diode fitted across the coil for the turn-off interval.'],
        linkedCalculatorId: 'calc-em-02-relay-coil-driver',
      },
      {
        id: 'eq-em-12-debounce',
        title: 'Debounce Coverage Condition (Flagship D; Logic Calc 5 Arithmetic)',
        latex: '\\tau = RC, \\qquad t_{charge} = -\\tau \\ln\\left(1 - \\frac{V_{T+}}{V_{CC}}\\right) \\ge t_{bounce}, \\qquad t_{discharge} \\approx R_{switch} C \\approx 0',
        plainText: 'In the drawn Flagship D topology (switch from the RC node to GND) only the CHARGE time is an RC time, and it must exceed the worst-case bounce; the discharge runs through the closed switch and is microseconds-class. Calculator 4 evaluates the charge line (its discharge line models the complementary R-discharge topology)',
        variables: [
          { symbol: 't_{bounce}', name: 'Worst-Case Bounce Time', unit: 'ms', description: 'Entered from the switch datasheet or scope measurement — never from the typical sample on the bench' },
          { symbol: 'V_{T+}, V_{T-}', name: 'Schmitt Thresholds', unit: 'V', description: 'Entered from the exact Schmitt device at the actual rail (74HC14 class values used in Flagship D)' },
        ],
        engineeringNotes: 'Cross-reference: Logic chapter Lesson 6 and Calculator 5 treat the RC + Schmitt pair as a logic-input problem with discharge modelled through R. In THIS chapter’s drawn circuit the switch discharges C directly, so the governing condition is the charge time alone; the 1.204 factor and the τ arithmetic are shared, the discharge path is not.',
        operatingAssumptions: ['Drawn topology: R from VCC to the node, C from the node to GND, switch from the node to GND.', 'Switch/contact resistance ≪ R, so the discharge time is negligible beside τ.', 'Schmitt thresholds constant over the ramp.'],
        linkedCalculatorId: 'calc-em-04-switch-debounce-rc',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-em-06-flagship-audit',
        title: 'Flagship Audit: Recompute All Four Designs from Their Inputs',
        scenario: 'Independently recompute: (A) relay base resistor; (B) crystal legs at CL 12.5 pF / stray 3 pF and the achieved CL with 18 pF fitted; (C) ULN2003 phase current at 5 V, 50 Ω phase, 1.0 V drop; (D) debounce times at R 68 kΩ, C 100 nF, thresholds 3.5/1.5 V on 5 V.',
        givenParameters: [
          { symbol: 'A', value: '5 V, 70 Ω, βf 10, VBE 0.7', unit: '—', description: 'Flagship A inputs' },
          { symbol: 'B–D', value: 'as stated', unit: '—', description: 'Flagships B, C, D inputs from §§2–3' },
        ],
        targetQuantity: 'Four verified headline numbers',
        steps: [
          { stepNumber: 1, label: 'A: base resistor; B: crystal legs', formulaLatex: 'R_B = \\frac{4.3}{0.0714/10}, \\qquad C = 2\\,(12.5 - 3)', substitutionLatex: 'R_B = 602\\ \\Omega, \\qquad C = 19\\ \\text{pF} \\to \\text{fit } 18: C_L = 9 + 3 = 12.0\\ \\text{pF}', result: 'RB = 602 Ω (fit 560 Ω) · legs 19 pF calc, 18 pF fitted → CL 12.0 pF', explanation: 'Both match Calculators 1–2. The 0.5 pF CL shortfall in B is a conscious, computed pull — recorded, not discovered later.' },
          { stepNumber: 2, label: 'C: ULN2003 phase current', formulaLatex: 'I_{phase} = \\frac{5 - 1.0}{50}', substitutionLatex: 'I_{phase} = 0.080\\ \\text{A} = 80\\ \\text{mA}', result: '80 mA per phase; 160 mA / ≈0.16 W package at two phases on', explanation: 'The Darlington drop removed a fifth of the phase voltage before Ohm’s law was allowed to speak — the Lesson 2 equation doing its job. Motor figures are the entered ILLUSTRATIVE set; the method is the deliverable.' },
          { stepNumber: 3, label: 'D: debounce at 68 kΩ', formulaLatex: '\\tau = 68000 \\times 100\\,\\text{nF} = 6.8\\ \\text{ms}, \\quad t_{charge} = \\tau \\times 1.204, \\quad t_{discharge} \\approx R_{switch} C', substitutionLatex: 't_{charge} \\approx 8.19\\ \\text{ms} \\ge 5\\ \\text{ms bounce}, \\qquad t_{discharge} \\approx \\text{µs class (through the switch)}', result: 'Charge (release) time 8.19 ms — covers 5 ms bounce with ~64% nominal margin; press discharge is through the switch, not R', explanation: 'The 1.204 factor is −ln(1 − 3.5/5) for the charge toward VT+. Calculator 4’s charge line reproduces 8.19 ms; its discharge line assumes discharge through R and does NOT describe this drawn circuit, where the closed switch dumps C in microseconds and every bounce re-closure restarts the charge timing. This is the fitted Flagship D value set.' },
        ],
        finalAnswer: 'A: RB 602 Ω → 560 Ω | B: 19 pF → fit 18 pF, CL 12.0 pF | C: 80 mA/phase | D: τ 6.8 ms, charge time 8.19 ms ≥ 5 ms ✓ (discharge through the switch, µs class)',
        engineeringConclusion: 'Four designs, four one-line audits, zero numbers taken on trust — the flagship standard. Every figure here is reproducible in the chapter’s calculators from the stated inputs.',
      },
    ],
    diagramIds: ['diag-em-06-flagship-applications'],
    calculatorIds: ['calc-em-02-relay-coil-driver', 'calc-em-01-crystal-load-capacitance', 'calc-em-04-switch-debounce-rc'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Driver transistor current/VCEO ratings vs clamped spike', 'Flyback diode average/peak current at coil current', 'Crystal CL and ESR vs oscillator margin', 'ULN2003 VCE(sat) at channel current and package dissipation'],
    commonMistakes: [
      'Omitting the flyback diode, or fitting it backwards (it then shorts the coil drive through the transistor).',
      'Designing the base resistor from datasheet hFE instead of a forced beta — the “switch” then sits half-on and hot.',
      'Computing stepper phase current from the full supply, ignoring the Darlington drop.',
      'Sizing debounce to the TYPICAL bounce of the sample on the bench instead of the worst-case figure.',
    ],
    benchMeasurementTips: [
      'Scope the switched coil node at turn-off, diode fitted vs (briefly, on a sacrificial transistor) not: the spike difference is Folder 02’s lesson made visible.',
      'Measure the fitted crystal’s frequency against a reference counter and record the pull — your stray estimate’s report card.',
    ],
    mentorPromptSuggestions: [
      'Make me design the relay driver end-to-end — coil, forced beta, resistor, diode — checking each number as I go.',
      'Give me a bounce figure and thresholds and make me size the debounce RC and defend the margin.',
    ],
  },
  {
    id: 'comp-em-lesson-07',
    chapterId: CH,
    categoryId: CAT,
    lessonNumber: 7,
    title: 'Failure Modes & Troubleshooting: Welded Contacts, Coil Suppression Mistakes, Crystal No-Start, and Encoder Miscounts from Bounce',
    subtitle: 'The four ways this chapter’s boards actually fail in the field: contacts fused by the load nobody derated, transistors killed by the diode nobody fitted, oscillators silent because two capacitors were too big, and counters hallucinating motion from contacts that never stopped bouncing',
    estimatedMinutes: 32,
    difficulty: 'Advanced',
    deviceClassificationsCovered: ['electromechanical'],
    canonicalSectionNumbers: [12, 13, 14],
    learningObjectives: [
      'Diagnose welded contacts from their signature (load never turns off, coil verified good) and trace the cause to inrush, dead-band parking, or rating misuse.',
      'Separate the coil-suppression mistakes — missing diode, reversed diode, diode where a faster clamp was required — by symptom and by scope trace.',
      'Work a crystal no-start systematically: load caps too large (margin consumed), excess drive damage, ESR specimen, layout — in evidence order.',
      'Prove encoder miscounts are bounce (scope the channels) and cure them at the right layer: RC/Schmitt, firmware agreement, or a different encoder class.',
    ],
    prerequisiteLessonIds: ['comp-em-lesson-06'],
    nextLessonId: 'comp-em-lesson-08',
    tags: ['welded contacts', 'coil suppression', 'crystal no-start', 'encoder miscounts', 'bounce', 'troubleshooting', 'failure modes', 'flyback diode missing'],
    sections: [
      {
        id: 'em-l07-s1',
        heading: '1. Welded Contacts and the Suppression Family of Faults (Sections 12–14)',
        bodyParagraphs: [
          'WELDED CONTACTS present unmistakably: the load stays ON with the coil de-energised (verified at the coil pins — a driver fault holding the coil on imitates welding perfectly, so prove the coil is truly off first). The weld is a make-side event: inrush into a cold lamp or a stalled motor (Lesson 3) melts the contact spots at closure, or a coil parked in its dead band (Lesson 5) closes with so little force that the spots never survive the surge. A welded relay is replaced, not repaired — and the replacement welds too unless the CAUSE is fixed: derate honestly, add inrush limiting or suppression, or move the load to a properly rated device. The diagnostic order matters because three different faults share the “always on” symptom: welded contacts, shorted driver transistor, and firmware simply never turning the output off. Coil voltage measurement separates them in one minute.',
          'SUPPRESSION MISTAKES split by symptom. MISSING flyback diode: the driver transistor dies — sometimes first turn-off, sometimes after a thousand weakening spikes; the scope shows the unclamped spike at the switched node. REVERSED diode: the coil drive is shorted through the diode whenever the transistor turns on — driver overheats, coil never pulls in properly, diode may fail short and take the rail with it. DIODE WHERE RELEASE TIME MATTERS: a plain diode’s slow L/R decay delays release (Inductors chapter clamp comparison); the “fault” is a relay that releases tens of milliseconds late in a timing-critical interlock — cured by diode+Zener clamp within the transistor’s voltage rating, a design change, not a component failure.',
        ],
        keyBullets: [
          '“Always on” triage: coil voltage first (driver/firmware), then contact continuity unpowered (weld), then transistor test.',
          'Missing diode kills drivers on a schedule set by spike energy; reversed diode kills them immediately and takes the coil drive with it.',
          'Slow release from a plain diode is physics, not failure — fix at design level if the timing matters.',
        ],
        engineeringCallout: { type: 'safety-warning', title: 'A Welded Relay Defeats Its Own Off Command', text: 'If the relay is the safety disconnect, welding removes the safety function silently. Safety paths use positively-guided (force-guided) contact sets and weld-detection for exactly this reason — and a heater that “won’t turn off” is unplugged first and diagnosed second.' },
      },
      {
        id: 'em-l07-s2',
        heading: '2. Crystal No-Start: an Oscillator That Cannot Begin',
        bodyParagraphs: [
          'A crystal oscillator that never starts (or starts only when touched, warmed, or probed — the probe adds capacitance and gain clues) is usually a MARGIN failure, Lesson 5’s equation made flesh: load caps oversized (each extra pF reduces the negative-resistance margin), a high-ESR specimen, or an oscillator gain setting too low for a tuning-fork part. The evidence order: (1) confirm rails and the MCU’s oscillator configuration (the software fuse/setting is a legitimate suspect — a board configured for an external clock will never oscillate); (2) substitute the calculated cap values (Lesson 6 Flagship B) for whatever is fitted — “bigger for stability” is the classic assembly error; (3) try a known crystal specimen; (4) only then suspect the MCU. EXCESS DRIVE damage is the slower cousin: the oscillator starts, but frequency has drifted beyond the ppm budget (Lesson 4) after weeks — drive-level dependency and aging accelerated by an over-driven stage, worst on 32.768 kHz forks. The cure is gain/drive per the oscillator documentation, not a new crystal every month.',
        ],
      },
      {
        id: 'em-l07-s3',
        heading: '3. Encoder Miscounts: Bounce Wearing a Firmware Costume',
        bodyParagraphs: [
          'A mechanical rotary encoder IS two switches (Lesson 4): its A/B contacts bounce like any contact, and a ×4 decoder (Lesson 3) faithfully counts every bounce edge as motion — the count creeps at rest, jumps when the knob is tapped, and gains/loses steps at direction reversals where bounce straddles the state transitions. The proof is a scope (or logic analyser) on both channels while turning slowly: ragged multi-edge transitions convict the contacts; clean transitions with wrong counts convict the decode table. Cures by layer: hardware — small RC + Schmitt per channel (Calculator 4 arithmetic, bounce entered in microseconds-to-milliseconds as measured for encoder contacts); firmware — state-machine decoding that only accepts legal quadrature transitions (the classic robust decoder rejects bounce by construction, since illegal transitions are ignored), plus agreement sampling for the push-switch; component — optical/magnetic encoders where the wear/bounce class is unacceptable. Choosing the layer is engineering: the state machine costs nothing and fixes most builds, which is why “the encoder is faulty” is the LAST conclusion, after the scope and the decoder have been audited.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-em-13-clamp-energy',
        title: 'Coil Turn-Off Energy (What the Suppression Must Absorb)',
        latex: 'E_{coil} = \\frac{1}{2} L I_{coil}^2',
        plainText: 'At turn-off the coil’s stored magnetic energy must go somewhere: into the flyback path (intended), into an arc (erosive), or into the transistor’s breakdown (destructive). The inductance is entered/measured for the exact coil — the formula sizes the problem, the diode answers it',
        variables: [
          { symbol: 'L', name: 'Coil Inductance', unit: 'H', description: 'Position-dependent in relays (armature open vs closed); entered from measurement or the part’s data — not guessed for a relied-upon figure' },
          { symbol: 'I_{coil}', name: 'Coil Current at Turn-Off', unit: 'A', description: 'The steady coil current (Calculator 2) at the instant of switching' },
        ],
        engineeringNotes: 'This is the Inductors chapter’s stored-energy equation applied to the chapter’s most common inductor. The diode current at the first instant equals Icoil — the rating check of Lesson 6.',
        operatingAssumptions: ['Turn-off from steady state.', 'Clamp path fitted and healthy.'],
        linkedCalculatorId: 'calc-em-02-relay-coil-driver',
      },
      {
        id: 'eq-em-14-illegal-transitions',
        title: 'Quadrature Legality (the Decoder’s Bounce Filter)',
        latex: '(A,B): 00 \\to 01 \\to 11 \\to 10 \\to 00 \\quad (\\text{one direction; reverse for the other})',
        plainText: 'Legal quadrature motion changes ONE bit at a time in a fixed cyclic order. Bounce toggles a bit back and forth — transitions the state machine can reject or net-cancel. Any two-bit jump is physically impossible for a healthy encoder and flags a sampling or wiring fault',
        variables: [
          { symbol: '(A,B)', name: 'Channel State', unit: '—', description: 'The two encoder outputs sampled together; the sequence order gives direction (Lesson 3)' },
        ],
        engineeringNotes: 'A decoder built on this legality table is inherently bounce-tolerant for counting (bounce produces forward-then-back pairs that cancel), which is why firmware is usually the first cure layer in §3.',
        operatingAssumptions: ['Sampling fast enough to catch every legal transition at maximum shaft speed.'],
      },
    ],
    workedCalculations: [
      {
        id: 'wc-em-07-weld-energy-audit',
        title: 'Why Did the Contacts Weld? An Inrush Audit in Numbers',
        scenario: 'A relay with a 10 A resistive headline was switching a lamp load measured at 1.2 A hot. Contacts welded within weeks. Bench measurement: the lamp’s cold resistance is 1/11 of its hot resistance (physics class ratio for tungsten). Compute the make-surge and state the audit verdict, then name the two design fixes.',
        givenParameters: [
          { symbol: 'I_{hot}', value: '1.2', unit: 'A', description: 'Lamp running current (the number the designer checked)' },
          { symbol: 'R_{cold}/R_{hot}', value: '1/11', unit: '—', description: 'Tungsten cold/hot resistance ratio (class figure)' },
        ],
        targetQuantity: 'Make-surge current and the failure verdict',
        steps: [
          { stepNumber: 1, label: 'Cold (make) current', formulaLatex: 'I_{make} = I_{hot} \\times \\frac{R_{hot}}{R_{cold}} = 1.2 \\times 11', substitutionLatex: 'I_{make} \\approx 13.2\\ \\text{A}', result: '≈ 13.2 A surge at every switch-on', explanation: 'The contacts were asked to MAKE 13.2 A — beyond even the resistive headline — dozens of times a day, with bounce (Lesson 1) striking the surge repeatedly per operation. Spot melting on make is the expected outcome, not bad luck.' },
          { stepNumber: 2, label: 'Why the running current was irrelevant evidence', formulaLatex: '13.2\\ \\text{A (make)} > 10\\ \\text{A (headline)} > 1.2\\ \\text{A (run)}', substitutionLatex: '\\text{design checked the smallest of the three numbers}', result: 'Audit verdict: rating misuse — lamp-load figure/inrush never consulted', explanation: 'Lamp loads carry their own derated rating on honest datasheets precisely because of this ratio. The relay was not defective; the selection arithmetic was never performed (Lesson 5’s audit, skipped).' },
          { stepNumber: 3, label: 'The fixes', formulaLatex: '\\text{Fix} = \\text{lamp-rated relay} \\;\\text{or}\\; \\text{NTC/soft-start inrush limiting}', substitutionLatex: 'I_{make,limited} \\le I_{lamp\\ rating}', result: 'Either select by the lamp rating at 13 A class surge, or limit the surge into the contact’s rating', explanation: 'A third option — a semiconductor switch with no contacts to weld — removes the failure mode entirely where its own surge rating closes. All three fixes start from the same 13.2 A number.' },
        ],
        finalAnswer: 'Make-surge ≈ 13.2 A vs 10 A headline (and a lower lamp rating) — welding was designed in; fix by lamp-rated selection or inrush limiting',
        engineeringConclusion: 'Post-failure arithmetic is identical to pre-design arithmetic, performed too late. Every “mystery” weld in this chapter’s experience reduces to a surge or an arc that a Lesson 3/5 model would have priced in advance.',
      },
    ],
    diagramIds: ['diag-em-07-failure-troubleshooting'],
    calculatorIds: ['calc-em-04-switch-debounce-rc', 'calc-em-02-relay-coil-driver'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Lamp/motor (inrush) contact ratings', 'Clamp diode/Zener selection vs transistor VCEO', 'Crystal ESR max and oscillator margin data', 'Encoder contact bounce / output type (mechanical vs optical)'],
    commonMistakes: [
      'Replacing a welded relay without auditing the load — the replacement is a consumable on the same schedule.',
      'Blaming firmware for encoder counts before scoping the channels for bounce.',
      'Fitting ever-larger crystal load caps to cure a no-start (the margin shrinks further with every pF).',
      'Debugging a reversed flyback diode as a “weak coil” while the driver cooks.',
    ],
    benchMeasurementTips: [
      'Prove the coil is OFF at its pins before condemning contacts as welded — one DMM reading splits the fault tree in half.',
      'Capture one encoder transition burst on a scope/logic analyser and file it: bounce evidence ends firmware-versus-hardware arguments instantly.',
    ],
    mentorPromptSuggestions: [
      'Give me an “always on” relay symptom and make me run the triage in order before naming the fault.',
      'My crystal starts only when I touch the board. Walk me through the margin evidence order.',
    ],
  },
  {
    id: 'comp-em-lesson-08',
    chapterId: CH,
    categoryId: CAT,
    lessonNumber: 8,
    title: 'Selection Guide & Practical Projects: Choosing by Load, Life, Accuracy, and Drive — Then Building With It',
    subtitle: 'A six-question selection workflow (load & waveform → life in operations → coil/drive budget → frequency accuracy in ppm → environment & isolation → identification & availability) run end-to-end on a timed heater controller, followed by the chapter’s six bench projects',
    estimatedMinutes: 34,
    difficulty: 'Professional',
    deviceClassificationsCovered: ['electromechanical'],
    canonicalSectionNumbers: [11, 15, 16, 17, 18, 19],
    learningObjectives: [
      'Run the six-question workflow in order and record a runner-up, so a selection can be re-audited when any input changes.',
      'Convert a product requirement into the chapter’s currencies: operations of electrical life, ppm of frequency error, milliamps of coil budget, milliseconds of bounce coverage.',
      'Execute the worked selection (heater controller) and defend each rejection with the arithmetic of Lessons 1–7.',
      'Build the six projects, each carrying a verification test designed to fail on a named failure mode.',
    ],
    prerequisiteLessonIds: ['comp-em-lesson-07'],
    nextLessonId: null,
    tags: ['selection guide', 'relay selection', 'crystal selection', 'practical projects', 'electrical life', 'ppm budget', 'ULN2003 project', 'debounce project'],
    sections: [
      {
        id: 'em-l08-s1',
        heading: '1. The Six Questions, in Order (Section 11)',
        bodyParagraphs: [
          'Q1 LOAD & WAVEFORM: what do the contacts (or driver) actually switch — type, voltage, run current, make-surge, break inductance (Lessons 3, 5)? Q2 LIFE IN OPERATIONS: cycling rate × service years vs electrical life AT that load (Lesson 1’s arithmetic) — the question that rejects more small relays than any rating. Q3 DRIVE BUDGET: coil current/power at the corners, driver type (BJT forced-beta, MOSFET, ULN2003), suppression fitted (Lessons 2, 6)? Q4 FREQUENCY ACCURACY (where a clock is involved): requirement → ppm (Lesson 4), resonator class, load caps and margin (Lessons 3, 5). Q5 ENVIRONMENT & ISOLATION: temperature (coil thresholds move), vibration (contact chatter, crystal shock), air-gap isolation honestly needed vs SSR leakage acceptable (Lesson 4)? Q6 IDENTIFICATION & AVAILABILITY: can the exact part’s datasheet — pinout, ratings for YOUR load — be obtained and the part sourced (Lesson 2’s discipline applied at purchasing time)? A candidate must survive all six; the runner-up is recorded with the question it failed, so a later substitution re-runs one question, not the whole funnel.',
          'The worked selection: a mains heater controller (230 VAC, 1800 W resistive — Lesson 5’s Job B), cycling 6×/hour, 5-year service target, MCU-driven, with a real-time clock keeping a schedule to ±10 s/day. Q1: 7.83 A resistive AC passes the SRD-class 10 A headline current with ~22% margin — but Q1 also carries the maximum-switching-power check, and there it FAILS: the load is 230 V × 7.83 A = 1800 VA against the SRD-05VDC-SL-C’s Form C maximum switching power of 800 VA (Songle SRD datasheet §7 — at 230 V, ≈ 3.5 A / ≈ 800 W of resistive load is all that figure licenses). Q1 verdict: FAIL — the frame must grow for switching power before life is even asked. Q2: operations = 6 × 24 × 365 × 5 = 262,800 — vs 100,000-operation class electrical life at rating: FAIL. The funnel’s verdict is therefore not “a bigger headline” but a different operating point: a relay whose life curve at ~8 A resistive reaches the required operations (a larger-frame part), or contacts derated by choosing a 16–20 A class relay so the life-at-load closes — the selection spends money exactly where the arithmetic points. Q3: 5 V coil class, Flagship A driver verbatim: PASS. Q4: ±10 s/day ⇒ ≲116 ppm (Lesson 4): crystal class with Flagship B load discipline: PASS (ceramic rejected here in one line). Q5: indoor, no isolation argument beyond the relay’s inherent gap: PASS. Q6: exact datasheets in hand: PASS. Two questions failed (Q1 switching power, Q2 life), one component changed — a larger frame answers both — and that is the workflow earning its keep. One boundary is repeated here, at the point of selection, because selections get quoted out of context: this is a paper audit of a MAINS load, not a bench build — the larger-frame part it lands on belongs in certified mains equipment, its creepage and approvals are pointed at in this chapter, not taught (§2’s boundary), and every project in this chapter stays on the low-voltage side of a certified supply.',
        ],
        keyBullets: [
          'Order matters: load before life, life before drive, accuracy in ppm before part numbers.',
          'Record the runner-up AND the question it failed — substitutions re-run one question.',
          'Worked verdict: the SRD-class part FAILS the load question on switching power (1800 VA vs 800 VA Form C) and FAILS the life question (262,800 needed vs 100,000 class) — frame size follows the simultaneous ratings and life, not the headline current.',
        ],
        engineeringCallout: { type: 'design-rule', title: 'Selections Are Audits With a Purchase at the End', text: 'Every question in the funnel is a calculation from an earlier lesson with a part number attached. If a selection cannot show its six answers, it is a preference, not a design — and preferences weld contacts (Lesson 7).' },
      },
      {
        id: 'em-l08-s2',
        heading: '2. Related Components and the Honest Boundaries of This Chapter',
        bodyParagraphs: [
          'This chapter is a junction: coils belong to the Inductors chapter (energy, clamps), drivers to the BJT/MOSFET chapters (saturation, gate drive), the flyback diode to the Diodes chapter and syllabus Folder 02, load capacitors to the Capacitors chapter (diag-cap-10, dielectric choice), debounce thresholds to the Logic chapter (Calculator 5’s twin), connectors forward to the Protection chapter (a connector is where surges enter). What this chapter adds is the moving part itself — force, wear, bounce, arcs, resonance — and the discipline of rating and identifying things that no pinout memory can be trusted with. Its boundaries are equally explicit: mains switching design (creepage, approvals, force-guided safety relays) is pointed at, not taught, and every mains-adjacent project below stays on the low-voltage side of a certified supply.',
        ],
      },
      {
        id: 'em-l08-s3',
        heading: '3. Projects as Verification Appointments',
        bodyParagraphs: [
          'The six projects each re-run a flagship with a test designed to FAIL on a named failure mode: the relay driver must demonstrate its diode (scope the turn-off), the identification exercise must succeed on an unmarked part (Lesson 2’s method, timed), the clock must measure its own pull (frequency counter vs calculation), the stepper must survive a stalled shaft at the driver’s thermal corner, the debounce build must count a hundred presses as a hundred (bounce’s report card), and the encoder counter must hold its count at rest with the knob tapped (Lesson 7’s symptom, invited on purpose). A project that cannot fail teaches assembly; these are built to be able to fail, and to say why when they do.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-em-15-life-requirement',
        title: 'Required Electrical Life (Q2 as One Line)',
        latex: 'N_{required} = f_{op} \\times 24 \\times 365 \\times Years_{service}',
        plainText: 'The operations a selection must survive, from the cycling rate and the service target — compared against the datasheet electrical life AT THE ACTUAL LOAD, never the headline life at a kinder one',
        variables: [
          { symbol: 'f_{op}', name: 'Cycling Rate', unit: 'operations/hour', description: 'Measured or honestly estimated from the control behaviour — thermostats and timers cycle far more than intuition says' },
          { symbol: 'N_{required}', name: 'Required Operations', unit: 'operations', description: 'Worked selection: 6 × 24 × 365 × 5 = 262,800 operations' },
        ],
        engineeringNotes: 'Pair with Lesson 1’s life equation: requirement from the product, capability from the datasheet curve at the operating point, margin between them is the design.',
        operatingAssumptions: ['Continuous duty at the stated average rate.', 'Load conditions constant enough for a single life-curve point.'],
        linkedCalculatorId: 'calc-em-02-relay-coil-driver',
      },
      {
        id: 'eq-em-16-summary-chain',
        title: 'The Chapter in One Chain (Selection Summary)',
        latex: 'I_{coil} = \\frac{V}{R}, \\quad C = 2(C_L - C_{stray}), \\quad I_{stall} = \\frac{V}{R_w}, \\quad \\min(t_+, t_-) \\ge t_{bounce}',
        plainText: 'Coil, crystal, motor, debounce: the four sizing lines the workflow reaches for. If a design review can recompute these four from the BOM, the chapter has done its job',
        variables: [
          { symbol: 'R_w', name: 'Motor Winding Resistance', unit: 'Ω', description: 'Entered/measured per motor (Calculator 3)' },
          { symbol: 't_{bounce}', name: 'Worst-Case Bounce', unit: 'ms', description: 'Entered per switch (Calculator 4)' },
        ],
        engineeringNotes: 'Each term has a dedicated calculator and a flagship in Lesson 6; the chain is the chapter’s revision card.',
        operatingAssumptions: ['Each sub-model within its stated assumptions (Lessons 3 and 5).'],
        linkedCalculatorId: 'calc-em-01-crystal-load-capacitance',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-em-08-selection-arithmetic',
        title: 'The Worked Selection’s Three Decisive Numbers',
        scenario: 'Recompute the heater-controller selection’s decisive figures: (a) load current at 230 VAC / 1800 W; (b) required operations for 6 cycles/hour over 5 years; (c) the ppm ceiling for ±10 s/day.',
        givenParameters: [
          { symbol: 'P, V', value: '1800 W, 230 V', unit: '—', description: 'Resistive heater' },
          { symbol: 'f_{op}, Years', value: '6 /h, 5 yr', unit: '—', description: 'Cycling and service target' },
        ],
        targetQuantity: 'Current, required operations, ppm ceiling',
        steps: [
          { stepNumber: 1, label: 'Load current (Q1)', formulaLatex: 'I = \\frac{1800}{230}', substitutionLatex: 'I \\approx 7.83\\ \\text{A}', result: '7.83 A — inside the 10 A resistive current headline, ~22% margin — but 1800 VA vs the 800 VA Form C maximum switching power: Q1 FAIL', explanation: 'The current was the only number the original design had computed — and checking it alone would have waved through a load at ≈ 2.25× the part’s switching-power rating (Lesson 5’s Job B audit, Songle SRD datasheet §7). Current, voltage and switching power are simultaneous constraints; Q1 fails on the third.' },
          { stepNumber: 2, label: 'Required operations (Q2)', formulaLatex: 'N = 6 \\times 24 \\times 365 \\times 5', substitutionLatex: 'N = 262{,}800\\ \\text{operations}', result: '262,800 operations vs 100,000 class electrical life: Q2 FAIL for the SRD-class frame', explanation: 'The fix is a frame whose life curve at ~8 A resistive clears 262,800 with margin (typically a 16–20 A class relay run derated) — bought with Lesson 1’s arithmetic, not with a bigger current headline for its own sake.' },
          { stepNumber: 3, label: 'ppm ceiling (Q4)', formulaLatex: '\\epsilon_{max} = \\frac{10}{86400} \\times 10^6', substitutionLatex: '\\epsilon_{max} \\approx 116\\ \\text{ppm}', result: '≲116 ppm total: crystal/module class only; ceramic (thousands of ppm class) rejected in one line', explanation: 'Lesson 4’s ladder, entered through the requirement end. The 20 ppm crystal of Flagship B passes with margin for load-pull and temperature to spend.' },
        ],
        finalAnswer: 'Q1: 7.83 A current PASS but 1800 VA > 800 VA switching power — FAIL | Q2: 262,800 ops FAIL (upsize frame for life) | Q4: ≲116 ppm (crystal class)',
        engineeringConclusion: 'The decisive numbers span three lessons, and one changed component — a larger frame — answers both failures. That is the complete method of the chapter — and the report format every selection in the projects must produce.',
      },
    ],
    diagramIds: ['diag-em-08-selection-projects'],
    calculatorIds: ['calc-em-01-crystal-load-capacitance', 'calc-em-02-relay-coil-driver', 'calc-em-03-dc-motor-stall-driver'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Electrical life curve at the operating load', 'Life-adjusted frame selection (derating for endurance)', 'Total ppm budget vs resonator class', 'Exact-part datasheet availability before purchase'],
    commonMistakes: [
      'Selecting on Q1 (current) alone and never computing Q2 (operations) — the worked selection’s original sin.',
      'Recording no runner-up, so a stock-out substitution silently re-opens every question at once.',
      'Treating the workflow as paperwork after the part is chosen, instead of the mechanism that chooses it.',
    ],
    benchMeasurementTips: [
      'Log the real cycling rate of a prototype for a week before finalising Q2 — estimates of f_op are the funnel’s weakest input.',
      'After any substitution, re-run ONLY the failed-question arithmetic for the new part and file both sheets together.',
    ],
    mentorPromptSuggestions: [
      'Run me through the six questions on a product I describe, and make me produce the number for each before moving on.',
      'Give me a completed selection with one wrong number hidden in it and make me find which question fails.',
    ],
  },
];
