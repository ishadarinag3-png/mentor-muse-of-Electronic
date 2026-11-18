import type { ComponentLesson } from '../../types';

const CH = 'comp-ch-12-protection-components';
const CAT = 'comp-cat-12-protection-components';

export const PRO_LESSONS_PART_2: ComponentLesson[] = [
  {
    id: 'comp-pro-lesson-05',
    chapterId: CH,
    categoryId: CAT,
    lessonNumber: 5,
    title: 'Datasheet Parameters Explained: Breaking Capacity, Varistor Voltage at 1 mA, the TVS Three Voltages (VRWM / Breakdown / Clamping), and the Standard Surge Waveforms 8/20 µs and 10/1000 µs',
    subtitle: 'Reading protection datasheets at their corners: the fuse figure that decides whether it clears or explodes, the MOV voltage that is only a 1 mA reference point, the three TVS voltages beginners merge into one — and the two standard test shapes every rating secretly assumes',
    estimatedMinutes: 34,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['voltage-clamping-protection', 'nonlinear-dependent-passive'],
    canonicalSectionNumbers: [7, 11],
    learningObjectives: [
      'State breaking capacity (interrupting rating) as a hard gate: it must exceed the prospective fault current of the actual circuit, or the fuse may arc, rupture, or weld instead of clearing.',
      'Read an MOV’s varistor voltage as the 1 mA reference point it is, and pair it with the maximum continuous operating voltage (MCOV) and the real clamping voltage at surge current before judging suitability.',
      'Separate the TVS three voltages without mercy — VRWM (stand-off: stay below in health), breakdown VBR (avalanche begins, small test current), clamping VC (what the rail reaches at rated IPP) — using the SMBJ5.0A class anchor: 5.0 V / ≈6.4–7.0 V / ≈9.2 V.',
      'Read surge ratings by their waveform: 8/20 µs is the standard surge CURRENT shape (8 µs front, 20 µs to half value); 10/1000 µs is the standard TVS POWER-rating shape — and never compare ratings across shapes without derating.',
    ],
    prerequisiteLessonIds: ['comp-pro-lesson-04'],
    nextLessonId: 'comp-pro-lesson-06',
    tags: ['breaking capacity', 'interrupting rating', 'varistor voltage 1mA', 'MCOV', 'VRWM', 'breakdown voltage', 'clamping voltage', 'SMBJ5.0A', '8/20us', '10/1000us', 'datasheet parameters'],
    sections: [
      {
        id: 'pro-l05-s1',
        heading: '1. Breaking Capacity: the Fuse Figure That Is About the Circuit, Not the Fuse (Section 7)',
        bodyParagraphs: [
          'When a fuse element melts at high fault current, an arc forms in the gap. The BREAKING CAPACITY (interrupting rating) is the largest fault current the fuse can extinguish that arc against, at its rated voltage, without rupturing, sustaining the arc, or re-striking. Below it, clearing is the datasheet’s promise; above it, the fuse becomes part of the fault — glass tubes can shatter, arcs can sustain across the holder, and the “protection” delivers the prospective current indefinitely. The figure lives on both sides of the Lesson 2 marking: L-class (glass) parts interrupt modest currents (tens-of-amps class at their voltage rating, exact part governs); H-class ceramic sand-filled parts reach hundreds-to-thousands of amps class. The design rule has no soft version: breaking capacity ≥ prospective fault current of YOUR source (Lesson 1), at YOUR voltage. A battery bank or a stiff bench supply can offer hundreds of amps into a short — an L-class fuse chosen by its 2 A carry rating alone is a Lesson 7 autopsy waiting for its fault.',
          'Voltage rating is the arc’s other half: interrupting 250 V-rated arcs is a different job from 32 V automotive arcs, and a fuse’s breaking capacity is quoted AT its voltage rating. Both fields from the Lesson 2 marking are therefore checked together, against the circuit’s worst numbers, before current rating is even discussed.',
        ],
        keyBullets: [
          'Breaking capacity must exceed the prospective fault current — at the circuit’s voltage. No exceptions, no “it will probably melt first”.',
          'L (glass) vs H (ceramic/sand) on the marking is this parameter wearing a one-letter uniform.',
          'A fuse that cannot break the fault does not fail safe — it fails conducting.',
        ],
        engineeringCallout: { type: 'safety-warning', title: 'Never Defeat the Interrupting Rating — or the Earth', text: 'Substituting a higher-current or unknown-breaking-capacity fuse “to stop nuisance blowing” converts a protection device into a conductor with a delay. The same discipline governs the whole installation: protective earth is never defeated, ever, and mains-side faults are a qualified-person job — this chapter teaches the principles and the low-voltage arithmetic only.' },
      },
      {
        id: 'pro-l05-s2',
        heading: '2. The MOV’s 1 mA Voltage, and the TVS’s Three Voltages',
        bodyParagraphs: [
          'An MOV datasheet leads with the VARISTOR VOLTAGE — measured at a 1 mA test current (Lesson 2’s 471 code = 470 V at 1 mA). At 1 mA the MOV is barely awake: under a real surge of tens-to-hundreds of amps the same part clamps FAR higher (its clamping voltage at rated current), and in health it must sit below its conduction knee at the line’s continuous voltage — the MAXIMUM CONTINUOUS OPERATING VOLTAGE (MCOV / maximum allowable voltage) field, the one that decides whether the MOV idles cool for years or leaks, heats, and walks toward Lesson 7’s thermal runaway. Three different voltages again: continuous ceiling (stay under), 1 mA reference (identity), clamp at surge current (what the victim sees).',
          'The TVS states the same trio more precisely, and merging them is the classic beginner confusion this chapter exists to cure. Anchor part, SMBJ5.0A class (the Folder 22 lesson’s family): VRWM = 5.0 V — the maximum working voltage at which the part is specified to stand off with only leakage; BREAKDOWN VBR ≈ 6.4–7.0 V — where avalanche conduction begins at a small test current; CLAMPING VC ≈ 9.2 V — what the rail actually reaches at the rated peak pulse current. A 5 V rail is therefore NOT “clamped at 5 V”, nor at 6.7 V: under the rated surge it reaches ≈9.2 V, and the protected IC’s absolute maximum must clear 9.2 V (the worked calculation audits exactly this, including the subtler trap that a 5 V ±5% rail peaks at 5.25 V — ABOVE the 5.0 V VRWM — so leakage at the rail’s top corner must be checked, and a VRWM 5.0 part on a stiff 5.25 V corner is a marginal design, not a comfortable one).',
        ],
        keyBullets: [
          'VRWM ≥ rail’s maximum normal voltage (check the corner, not the nominal). VBR > VRWM always. VC is the number the victim must survive.',
          'MOV: MCOV for health, V(1 mA) for identity, clamping voltage at surge current for the victim. Never substitute one for another.',
          'SMBJ5.0A class anchor: 5.0 / ≈6.4–7.0 / ≈9.2 V. SMBJ12A class (Folder 22): VC ≈ 19.9 V at rated IPP.',
        ],
        engineeringCallout: { type: 'design-rule', title: 'Quote the Voltage That Matches the Question', text: '“Will it leak in health?” → VRWM/MCOV. “When does it start?” → VBR / V(1 mA). “What does my IC see in the surge?” → VC at the actual IPP. Answering any of these with a different row of the datasheet is the single most common protection-design error.' },
      },
      {
        id: 'pro-l05-s3',
        heading: '3. The Standard Waveforms: 8/20 µs and 10/1000 µs',
        bodyParagraphs: [
          'Surge ratings are meaningless without their test shape, and the industry uses standardised double-exponential shapes named FRONT TIME × TIME TO HALF VALUE (Diagram 5 draws both). The 8/20 µs shape — current rises to peak in 8 µs, decays to half in 20 µs — is the standard SURGE CURRENT waveform: MOV and GDT current ratings are quoted against it. The 10/1000 µs shape — 10 µs front, 1000 µs to half — is far longer and is the standard shape for TVS PEAK PULSE POWER ratings (the SMBJ family’s 600 W class figure lives here — and for that anchor family Littelfuse specifies IPPM itself on this same 10/1000 µs shape, not on 8/20 µs; some other TVS families do quote IPP on 8/20 µs, which is exactly why the waveform printed beside a rating is read before any two ratings are compared): same peak current, roughly fifty times the duration, hence a completely different energy. A TVS that survives 600 W on 10/1000 µs is not thereby rated for any arbitrary 600 W event, and an MOV’s 8/20 µs current cannot be compared with a TVS’s 10/1000 µs power until both are converted to the event you actually face (Lesson 3’s PPP = VC × IPP with the real duration). ESD is a third, faster world again (nanosecond class, standardised gun models) — ESD arrays carry their own test standards, another reason datasheet literacy in this chapter means reading the test conditions before the headline.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-pro-09-breaking-gate',
        title: 'The Breaking-Capacity Gate (a Pass/Fail Inequality)',
        latex: 'I_{breaking} \\ge I_{prospective} = \\frac{V_{source}}{R_{loop,short}}',
        plainText: 'The fuse’s interrupting rating must meet or exceed the current the source delivers into a dead short. This gate is checked BEFORE rating, speed or I²t — a fuse that fails it is not a fuse for this circuit at all',
        variables: [
          { symbol: 'I_{breaking}', name: 'Breaking Capacity / Interrupting Rating', unit: 'A', description: 'From the exact fuse datasheet AT the circuit voltage; L-class modest, H-class high (Lesson 2)' },
          { symbol: 'I_{prospective}', name: 'Prospective Fault Current', unit: 'A', description: 'Measured/derived for the real source — stiff supplies and battery banks are routinely hundreds of amps' },
        ],
        engineeringNotes: 'Worked scale: a 12 V source with 0.05 Ω total short-loop offers 240 A prospective — beyond many L-class glass fuses’ interrupting ability at any voltage, comfortably inside H-class ceramic parts. The current RATING of both might be the same 2 A.',
        operatingAssumptions: ['Short at the fuse’s own location (worst case: minimum loop impedance).', 'DC prospective computed resistively; AC sources add impedance/reactance per their own data.'],
        linkedCalculatorId: 'calc-pro-01-fuse-selection-i2t',
      },
      {
        id: 'eq-pro-10-three-voltages',
        title: 'The TVS Voltage Chain (Three Inequalities, Three Jobs)',
        latex: 'V_{rail,max} \\le V_{RWM} < V_{BR,min}, \\qquad V_C(I_{PP}) \\le V_{victim,absmax} - margin',
        plainText: 'Health needs the rail’s top corner at or below stand-off and below breakdown; survival needs the clamping voltage at the real surge current below the victim’s absolute maximum with margin. Both chains use datasheet EXTREMES, never typicals',
        variables: [
          { symbol: 'V_{RWM}', name: 'Reverse Working Maximum Voltage', unit: 'V', description: 'Stand-off ceiling in health (SMBJ5.0A class: 5.0 V)' },
          { symbol: 'V_C', name: 'Clamping Voltage at IPP', unit: 'V', description: 'What the rail reaches under surge (SMBJ5.0A class: ≈9.2 V at rated IPP)' },
        ],
        engineeringNotes: 'The worked calculation runs both chains for the anchor part and finds the honest verdict: surge chain passes with 0.8 V margin against a 10 V abs-max victim; the health chain flags the 5.25 V rail corner against the 5.0 V VRWM — a real design conversation, reproduced deliberately.',
        operatingAssumptions: ['Unidirectional part on a positive DC rail.', 'Victim absolute maximum entered from its own datasheet, DC + transient conditions read carefully.'],
        linkedCalculatorId: 'calc-pro-02-tvs-peak-pulse',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-pro-05-tvs-three-voltages',
        title: 'The Three-Voltage Audit: SMBJ5.0A Class on a Real 5 V Rail',
        scenario: 'A 5 V rail (tolerance ±5%, so 4.75–5.25 V in health) feeds an IC whose absolute-maximum supply is 10 V (entered). An SMBJ5.0A-class TVS is proposed: VRWM 5.0 V, VBR 6.4–7.0 V, VC ≈ 9.2 V at rated IPP. Audit both chains of the voltage equation.',
        givenParameters: [
          { symbol: 'V_{rail}', value: '5 V ±5% → max 5.25', unit: 'V', description: 'Rail normal range' },
          { symbol: 'V_{absmax}', value: '10', unit: 'V', description: 'Protected IC absolute maximum (entered)' },
        ],
        targetQuantity: 'Health-chain and surge-chain verdicts with margins',
        steps: [
          { stepNumber: 1, label: 'Health chain: stand-off vs the rail’s top corner', formulaLatex: 'V_{rail,max} = 5.25\\ \\text{V} \\; vs \\; V_{RWM} = 5.0\\ \\text{V}, \\quad V_{BR,min} = 6.4\\ \\text{V}', substitutionLatex: '5.25 > 5.0\\ \\text{(VRWM exceeded by 0.25 V)}, \\qquad 5.25 < 6.4\\ \\text{(no avalanche in health)}', result: 'MARGINAL: the part will not break down in health (1.15 V headroom to VBR,min), but the rail corner sits ABOVE VRWM — leakage there is unspecified and must be checked or a higher-VRWM part chosen', explanation: 'This is the trap the nominal-only reading misses: “5 V part on 5 V rail” sounds exact, but rails have corners. Designs that cannot tolerate the leakage uncertainty step to the next VRWM grade and re-audit the clamp chain.' },
          { stepNumber: 2, label: 'Surge chain: clamp vs victim withstand', formulaLatex: 'V_C = 9.2\\ \\text{V} \\; vs \\; V_{absmax} = 10\\ \\text{V}', substitutionLatex: 'margin = 10 - 9.2 = 0.8\\ \\text{V}', result: 'Surge chain PASSES with 0.8 V margin at the rated IPP', explanation: 'The victim sees 9.2 V, not 5 V and not 6.7 V — the single fact this lesson exists to teach. Margin is thin: a larger surge than the rating point pushes VC higher along the clamp curve, which is why Calculator 2 computes VC-side power at the EXPECTED surge, not only at the catalogue point.' },
          { stepNumber: 3, label: 'The verdict a datasheet-literate engineer writes', formulaLatex: '\\text{Verdict} = \\text{ACCEPT with a flagged corner}', substitutionLatex: '\\text{surge } \\checkmark\\ (0.8\\ \\text{V}) \\quad | \\quad \\text{health: verify leakage at } 5.25\\ \\text{V or step VRWM up and re-run Step 2}', result: 'Accept conditionally — both numbers on the record', explanation: 'Protection sign-off is two chains, both computed, both written down. A design review that asks only “what TVS?” and never “show me both margins” has not reviewed the protection.' },
        ],
        finalAnswer: 'Health: no breakdown (6.4 − 5.25 = 1.15 V headroom) but VRWM corner exceeded by 0.25 V — verify leakage or step up | Surge: 9.2 V clamp vs 10 V abs-max = 0.8 V margin — passes',
        engineeringConclusion: 'VRWM, VBR and VC are three different promises. The audit that keeps them separate — at datasheet extremes, at rail corners — is the datasheet skill this whole category is graded by.',
      },
    ],
    diagramIds: ['diag-pro-05-datasheet-curves-limits'],
    calculatorIds: ['calc-pro-02-tvs-peak-pulse', 'calc-pro-01-fuse-selection-i2t'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Breaking capacity at stated voltage', 'MOV MCOV and clamping voltage at rated current', 'TVS VRWM / VBR range / VC at IPP', 'Waveform named beside every surge rating (8/20 µs, 10/1000 µs)'],
    commonMistakes: [
      'Believing a “5 V TVS” clamps a rail at 5 V (it stands off at 5.0, breaks down ≈6.4–7.0, clamps ≈9.2 — SMBJ5.0A class).',
      'Checking a fuse’s current rating but never its breaking capacity against the source’s prospective current.',
      'Reading an MOV’s 470 V (1 mA) as the voltage a circuit will see in a surge.',
      'Comparing an 8/20 µs current rating with a 10/1000 µs power rating as if the shapes were interchangeable.',
    ],
    benchMeasurementTips: [
      'Characterise an unknown TVS’s breakdown only on a current-limited supply ramped slowly with a series resistor — never across an unlimited rail.',
      'Verify a fuse’s identity (Lesson 2) AND its holder’s rating: the holder is part of the interrupting system.',
    ],
    mentorPromptSuggestions: [
      'Give me a rail with tolerances and a TVS’s three voltages, and make me audit both chains before accepting the part.',
      'Quiz me: for each protection question (leakage? starts when? victim sees?) make me name which datasheet voltage answers it.',
    ],
  },
  {
    id: 'comp-pro-lesson-06',
    chapterId: CH,
    categoryId: CAT,
    lessonNumber: 6,
    title: 'Flagship Applications with Worked Calculations: Fuse Selection for a Real Load, Staged TVS+MOV Surge Coordination, Reverse-Polarity P-MOSFET Design, and PTC Selection for a USB-Class Port',
    subtitle: 'Four complete designs closed end-to-end: a fuse chosen by both inequalities with its I²t sanity check, a two-stage surge front end whose stages are made to share, a P-MOSFET reverse-polarity stage whose loss is 11.25× below the series diode it replaces, and a PTC sized for a 0.9 A port at a 40 °C ambient',
    estimatedMinutes: 40,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['voltage-clamping-protection', 'nonlinear-dependent-passive', 'active-semiconductor'],
    canonicalSectionNumbers: [6, 8, 9, 10],
    learningObjectives: [
      'Close Flagship A: select a fuse for a 1.5 A continuous load with 6 A/20 ms inrush — derated rating, standard value, melting-I²t margin, and breaking-capacity gate all shown (Calculator 1).',
      'Close Flagship B: design staged surge protection — MOV (or GDT) front stage for bulk energy, series impedance to enforce sharing, TVS rear stage for the tight clamp — and explain why the TVS must sit at the connector with short traces (Diagram 6).',
      'Close Flagship C: design the reverse-polarity P-MOSFET stage and compute its loss against the series-diode alternative at the same load (Calculator 4; MOSFET and Diodes chapter cross-references).',
      'Close Flagship D: select a PTC for a USB-class 5 V / 0.9 A port at 40 °C ambient — derated hold, trip estimate, and the running drop the port must budget (Calculator 3).',
    ],
    prerequisiteLessonIds: ['comp-pro-lesson-05'],
    nextLessonId: 'comp-pro-lesson-07',
    tags: ['fuse selection', 'staged surge protection', 'MOV TVS coordination', 'reverse polarity MOSFET', 'PTC USB', 'flagship', 'SMBJ5.0A', 'worked calculations'],
    sections: [
      {
        id: 'pro-l06-s1',
        heading: '1. Flagship A — Fuse Selection, and Flagship D — the USB-Class PTC (Sections 6, 8, 9)',
        bodyParagraphs: [
          'FLAGSHIP A is Lesson 3’s worked chain promoted to a decision. Load: 1.5 A continuous, 6 A × 20 ms start pulse, ambient derating 0.90, continuous factor 0.75 → minimum rating 2.22 A → FIT 2.5 A class, time-lag (T) speed so the start pulse is a non-event by curve as well as by integral. Inrush integral 0.72 A²s against melting 3.6 A²s = 5.0× margin. Breaking gate: the source’s prospective current (entered for the real supply) must sit below the chosen part’s interrupting rating — on a stiff supply this is the step that promotes the choice from an L-class glass part to an H-class ceramic part at the SAME 2.5 A rating, which is why Flagship A’s deliverable is a full marking (speed, rating, breaking class, voltage), never a bare current. Calculator 1 reproduces every number and refuses invalid chains.',
          'FLAGSHIP D sizes the forgiving alternative for a user-facing port: 5 V, 0.9 A load (USB-class), enclosure ambient 40 °C with entered derating factor 0.85. Required catalogue hold ≥ 0.9 ÷ 0.85 = 1.06 A → FIT 1.1 A hold class; estimated trip ≈ 2 × 1.1 = 2.2 A at 23 °C class (exact table governs); derated hold at 40 °C = 1.1 × 0.85 = 0.935 A ≥ 0.9 A — passes, with deliberately thin margin that the design file records (a 50 °C corner would fail it and force the next hold grade). Running cost, from Calculator 3 with entered cold resistance 0.18 Ω: drop = 0.9 × 0.18 = 0.162 V (the port delivers 4.84 V of its 5 V — inside a ±5% budget only just, and worth writing down), dissipation = 0.9² × 0.18 ≈ 0.146 W warm in normal service. A fuse would drop less and protect harder; the PTC is chosen because this port’s faults are user cables, and forgiveness is the product requirement — Lesson 4’s boundary, applied.',
        ],
        engineeringCallout: { type: 'design-rule', title: 'Cross-References Are the Design', text: 'Flagship C’s transistor is the MOSFET chapter’s device run by its rules (gate-source limits, RDS(on) at the real VGS); Flagship B’s TVS is the Diodes chapter’s avalanche junction and Folder 22’s lesson part. Professional protection design assembles verified pieces — this lesson assembles, it does not re-derive.' },
      },
      {
        id: 'pro-l06-s2',
        heading: '2. Flagship B — Staged Surge Protection (MOV/GDT in Front, TVS Behind)',
        bodyParagraphs: [
          'One device cannot win Lesson 4’s three axes, so Flagship B stages them at a 12 V field-device input (Diagram 6 draws the full stage). At the connector: the bulk-energy stage — an MOV across the input (or a GDT where the surge current class demands it) — absorbs the joules of the long surge tail, clamping loosely. Behind a deliberate SERIES IMPEDANCE (a few ohms of resistor, the PTC/fuse element itself, or a small inductor — something must stand between the stages), the TVS sits AT the connector (short traces, per the placement rule below) and clamps the fast edge tightly: the series element drops the difference between the MOV’s loose clamp and the TVS’s tight one, which is what forces the front stage to take the bulk current instead of the delicate TVS eating the whole event. Without that impedance the stages fight — the tighter device hogs the surge and dies heroically (Lesson 7). Numbers for the TVS’s own event come from Calculator 2: a 24 V surge behind 2 Ω against the SMBJ5.0A-class clamp of 9.2 V drives IPP = (24 − 9.2) ÷ 2 = 7.4 A and PPP = 9.2 × 7.4 ≈ 68 W — loafing against the 600 W-class (10/1000 µs) rating, with the waveform caveat of Lesson 5 recorded beside it.',
          'PLACEMENT is the other half of the flagship: the TVS belongs AT the connector, its ground trace a short, wide pour into the plane — because trace inductance adds L·di/dt volts on top of the clamp during the fastest edges, a TVS placed 5 cm inside the board protects the board’s interior at a voltage the connector pins never saw. Diagram 6 draws the rule explicitly: connector → TVS (short traces) → series element → circuitry. The same short-trace rule governs ESD arrays on data connectors (Lesson 4).',
        ],
      },
      {
        id: 'pro-l06-s3',
        heading: '3. Flagship C — Reverse-Polarity P-MOSFET, Priced Against the Diode',
        bodyParagraphs: [
          'The load is 2 A continuous from a user-connected 12 V input. SERIES-DIODE candidate (Schottky, entered VF = 0.45 V at 2 A from its curve): standing loss = 2 × 0.45 = 0.90 W, rail delivered = 11.55 V — nearly a watt of heat, forever, as the price of one possible wiring mistake. P-MOSFET candidate (P-channel, source to input, gate pulled to ground through a resistor, drain to the load; body diode oriented to block reverse connection): with entered RDS(on) = 20 mΩ at the available gate drive, drop = 2 × 0.020 = 0.04 V and loss = 2² × 0.020 = 0.08 W — 11.25× less loss, 0.41 V more rail delivered. Reversed input: the body diode is reverse-biased, the channel stays off, the load sees ≈0 V and nothing dissipates. Gate discipline from the MOSFET chapter applies unchanged: the gate-source voltage in the ON state equals the rail (12 V here) and must sit inside the part’s ±VGS(max) — on higher rails a gate clamp (zener) joins the design, which is a MOSFET-chapter exercise this flagship deliberately points at rather than repeats. Calculator 4 reproduces the comparison for any entered load, VF and RDS(on).',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-pro-11-staged-sharing',
        title: 'Staged-Clamp Sharing (Why the Series Element Exists)',
        latex: 'I_{TVS} \\approx \\frac{V_{C,MOV} - V_{C,TVS}}{R_{series}}, \\qquad V_{victim} \\approx V_{C,TVS} + L_{trace} \\frac{di}{dt}',
        plainText: 'The rear TVS only takes the current the series element allows after the front stage’s looser clamp is reached — that enforced sharing is the design. And the victim’s real voltage adds the trace-inductance term, which placement (short traces) minimises',
        variables: [
          { symbol: 'R_{series}', name: 'Inter-Stage Series Impedance', unit: 'Ω', description: 'A resistor, the fuse/PTC element, or a small inductor — sized so the front stage takes the bulk joules (Flagship B)' },
          { symbol: 'L_{trace}', name: 'TVS Loop Inductance', unit: 'nH class', description: 'Set by trace length/loop area between connector, TVS and ground plane — the short-trace rule in equation form' },
        ],
        engineeringNotes: 'Neither term is optional decoration: remove R_series and the TVS hogs the event; lengthen the traces and the clamp voltage at the silicon is no longer the datasheet’s VC. Both failures are Lesson 7 case files.',
        operatingAssumptions: ['Front stage clamping above the rear stage (the coordination ordering).', 'Surge di/dt dominated by the event’s front (8/20 µs class or ESD class).'],
        linkedCalculatorId: 'calc-pro-02-tvs-peak-pulse',
      },
      {
        id: 'eq-pro-12-flagship-chain',
        title: 'Flagship Audit Chain (All Four Designs in Four Lines)',
        latex: 'I_{fuse} \\ge \\frac{1.5}{0.75 \\cdot 0.90}, \\quad I_{PP} = \\frac{24 - 9.2}{2}, \\quad P_{MOS} = 2^2 \\cdot 0.020, \\quad I_{hold} \\ge \\frac{0.9}{0.85}',
        plainText: 'Fuse 2.22 A minimum → 2.5 A fitted · TVS event 7.4 A / 68 W · P-MOSFET 0.08 W vs diode 0.90 W · PTC hold 1.06 A minimum → 1.1 A fitted. The worked calculation re-derives each from its inputs',
        variables: [
          { symbol: 'I_{PP}', name: 'TVS Peak Pulse Current (Flagship B event)', unit: 'A', description: '7.4 A for the entered 24 V / 2 Ω surge against the 9.2 V clamp' },
          { symbol: 'P_{MOS}', name: 'P-MOSFET Standing Loss (Flagship C)', unit: 'W', description: '0.08 W at 2 A with 20 mΩ entered — against the diode’s 0.90 W' },
        ],
        engineeringNotes: 'Every flagship number is a Calculator output: Calc 1 (fuse), Calc 2 (TVS), Calc 4 (reverse polarity), Calc 3 (PTC). The audit worked-calculation below is the chapter’s promise that no flagship figure is asserted without its chain.',
        operatingAssumptions: ['Entered values as stated per flagship; exact parts re-entered from their datasheets in production.'],
        linkedCalculatorId: 'calc-pro-01-fuse-selection-i2t',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-pro-06-flagship-audit',
        title: 'Flagship Audit: Recompute All Four Designs from Their Inputs',
        scenario: 'Before sign-off, an independent recomputation of the four flagships from raw inputs only: (A) fuse for 1.5 A / 6 A×20 ms, factors 0.75 & 0.90, melting 3.6 A²s; (B) TVS event 24 V behind 2 Ω, clamp 9.2 V; (C) reverse polarity at 2 A, VF 0.45 V vs RDS(on) 20 mΩ; (D) PTC for 0.9 A at factor 0.85, fitted hold 1.1 A, R 0.18 Ω.',
        givenParameters: [
          { symbol: 'A', value: '1.5 A cont, 0.72 A²s pulse', unit: '—', description: 'Fuse inputs (Lesson 3 chain)' },
          { symbol: 'B–D', value: 'as stated', unit: '—', description: 'Surge, polarity and PTC inputs' },
        ],
        targetQuantity: 'Four verdicts, independently recomputed',
        steps: [
          { stepNumber: 1, label: 'A and D: the two series devices', formulaLatex: 'I_{fuse,min} = \\frac{1.5}{0.675} = 2.22\\ \\text{A}, \\qquad I_{hold,min} = \\frac{0.9}{0.85} = 1.06\\ \\text{A}', substitutionLatex: '\\text{A: fit } 2.5\\ \\text{A T-class, margin } \\frac{3.6}{0.72} = 5.0\\times \\quad | \\quad \\text{D: fit } 1.1\\ \\text{A hold, derated } 0.935 \\ge 0.9\\ \\checkmark, \\text{ drop } 0.162\\ \\text{V}', result: 'A: 2.5 A fitted, 5.0× I²t margin | D: 1.1 A fitted, holds at 40 °C with 0.162 V running drop', explanation: 'Same derating grammar, two devices: the fuse’s margin is in I²t, the PTC’s margin is in derated hold — and D’s 0.035 A of hold headroom is recorded as the design’s thinnest number.' },
          { stepNumber: 2, label: 'B: the staged TVS event', formulaLatex: 'I_{PP} = \\frac{24 - 9.2}{2} = 7.4\\ \\text{A}, \\qquad P_{PP} = 9.2 \\times 7.4', substitutionLatex: 'P_{PP} \\approx 68.1\\ \\text{W} \\ll 600\\ \\text{W class (10/1000 µs rating, waveform caveat noted)}', result: 'B: TVS event ≈68 W — comfortable, with the front MOV taking the bulk tail energy by design', explanation: 'Calculator 2’s exact output. The comfort is conditional on the staging (series element present, TVS at the connector) — the audit checks the schematic, not only the arithmetic.' },
          { stepNumber: 3, label: 'C: the polarity price comparison', formulaLatex: 'P_{diode} = 2 \\times 0.45 = 0.90\\ \\text{W}, \\qquad P_{MOS} = 4 \\times 0.020 = 0.08\\ \\text{W}', substitutionLatex: '\\frac{0.90}{0.08} = 11.25\\times \\text{ less loss}, \\qquad V_{drop}: 0.45\\ \\text{V} \\rightarrow 0.04\\ \\text{V}', result: 'C: P-MOSFET fitted — 0.08 W vs 0.90 W, rail drop 0.04 V vs 0.45 V', explanation: 'Calculator 4’s exact output. At a 2 A continuous load the diode’s simplicity costs ~0.82 W of heat every operating hour; the MOSFET’s extra parts (gate pull-down, VGS audit) are the cheaper engineering.' },
        ],
        finalAnswer: 'A: 2.5 A T-class, 5.0× I²t margin | B: 7.4 A / ≈68 W TVS event, staged | C: P-MOSFET 0.08 W (11.25× better) | D: 1.1 A hold, 0.935 A derated, 0.162 V drop',
        engineeringConclusion: 'Four designs, four calculators, zero asserted numbers: the flagship discipline is that every headline figure survives an independent recomputation from entered inputs — the audit you just read.',
      },
    ],
    diagramIds: ['diag-pro-06-flagship-applications'],
    calculatorIds: ['calc-pro-01-fuse-selection-i2t', 'calc-pro-02-tvs-peak-pulse', 'calc-pro-04-reverse-polarity-loss', 'calc-pro-03-ptc-selection'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Fuse full marking (speed/rating/breaking/voltage) at sign-off', 'TVS PPP rating WITH its waveform', 'P-MOSFET RDS(on) at the actual VGS and VGS(max)', 'PTC hold/trip table at the design ambient'],
    commonMistakes: [
      'Staging MOV and TVS with no series impedance between them — the TVS hogs the event and fails.',
      'Placing the TVS deep inside the board and losing its clamp to trace inductance.',
      'Pricing reverse polarity by parts count instead of by standing loss over product life.',
      'Recording a PTC’s nominal hold as its margin, without the derated-hold line.',
    ],
    benchMeasurementTips: [
      'Verify Flagship D’s drop on the bench at full load and worst ambient you can arrange: the 0.162 V prediction is a measurement appointment.',
      'Test reverse-polarity stages with a current-limited supply FIRST: correct behaviour is ≈0 A reversed, full rail forward.',
    ],
    mentorPromptSuggestions: [
      'Make me re-derive one flagship from raw inputs with the calculators closed, then check me against them.',
      'Remove the series element from Flagship B on paper and make me explain, with currents, which device dies and why.',
    ],
  },
  {
    id: 'comp-pro-lesson-07',
    chapterId: CH,
    categoryId: CAT,
    lessonNumber: 7,
    title: 'Failure Modes & Troubleshooting: Fuse Fatigue & Nuisance Blowing, MOV End-of-Life Short & Thermal Runaway, TVS Failed-Short vs Failed-Open Diagnosis, and the Missing-Protection Autopsy',
    subtitle: 'Protectors fail in character: a fuse tired by a thousand inrushes opens on a healthy load, an aged MOV leaks toward a thermal short that only its series fuse can end, a TVS dies short (by design mercy) or occasionally open (silently unprotected) — and the worst boards are the ones where the protector was never fitted at all',
    estimatedMinutes: 32,
    difficulty: 'Advanced',
    deviceClassificationsCovered: ['voltage-clamping-protection', 'nonlinear-dependent-passive'],
    canonicalSectionNumbers: [12, 13, 14],
    learningObjectives: [
      'Diagnose fuse fatigue: repeated sub-melting inrush pulses (or running too close to rating) age the element until it opens on a NORMAL load — and distinguish fatigue from a genuine fault by history and by the load’s measured health.',
      'Explain MOV ageing: surge history and continuous leakage raise leakage current, which heats the disc, which raises leakage — thermal runaway ending in a failed SHORT that the upstream fuse/thermal disconnect must clear; never a protective-earth question, always a series-protection question.',
      'Separate TVS failed-short (the common, merciful case: rail collapsed, upstream device trips — find it by resistance) from failed-open (the silent case: rail healthy, protection gone — find it only by test or by the next surge’s damage).',
      'Perform a missing-protection autopsy: read a surge-killed board for the absent stage (no TVS at the connector, no series device behind a clamp, clamp placed after the victim) and specify the retrofit by Lesson 6’s flagships.',
    ],
    prerequisiteLessonIds: ['comp-pro-lesson-06'],
    nextLessonId: 'comp-pro-lesson-08',
    tags: ['fuse fatigue', 'nuisance blowing', 'MOV end of life', 'thermal runaway', 'TVS failed short', 'TVS failed open', 'troubleshooting', 'failure modes', 'missing protection'],
    sections: [
      {
        id: 'pro-l07-s1',
        heading: '1. Fuse Fatigue and the MOV’s Slow Goodbye (Sections 12, 14)',
        bodyParagraphs: [
          'FUSE FATIGUE is Lesson 3’s margin arithmetic arriving as a field failure: every start pulse delivers its I²t to the element; pulses at a substantial fraction of melting I²t (margin below ~2×), or continuous running at 90%+ of rating in a hot enclosure, progressively thin and grain-grow the element until one ordinary Tuesday’s start opens it. The signature is diagnostic gold: the fuse is open, the load measures HEALTHY, a replacement works — for weeks or months, on a slowly shortening fuse-life trend. The cure is never “fit a bigger fuse” blindly (that trades fatigue for let-through): recompute both Lesson 3 inequalities — usually the honest fix is the next rating up WITH its I²t margin re-verified, a T-speed where an F was fitted, or inrush limiting (NTC) that shrinks the pulse itself.',
          'MOV END-OF-LIFE is the shunt family’s ageing story: each absorbed surge, and years of small continuous leakage at the line voltage, degrade the zinc-oxide grain structure; leakage current creeps up; leakage × voltage is heat; heat raises leakage further. Left alone the loop ends in a hot, failed-SHORT disc. Two design mercies exist and both belong at design time, not diagnosis time: a series FUSE (or the thermally-coupled disconnect many MOV assemblies build in) that clears the end-of-life short, and MCOV headroom (Lesson 5) that keeps healthy leakage negligible for the product’s life. On the bench the early warning is measurable: a disc that runs warm at its normal continuous voltage, or whose 1 mA voltage has drifted down from its Lesson 2 band, is a part at retirement age. Mains-connected MOV assemblies are assessed as principles here — replacement inside mains equipment is qualified-person work, full stop.',
        ],
        engineeringCallout: { type: 'design-rule', title: 'Every Shunt Protector Needs Its Series Exit', text: 'TVS and MOV devices prefer to die SHORT. That is a feature — a shorted clamp holds the rail down and summons the series device — but only if a series device EXISTS and is rated to clear it (breaking capacity, Lesson 5). A clamp without a fuse is a fault waiting for its surge.' },
      },
      {
        id: 'pro-l07-s2',
        heading: '2. TVS Deaths: the Loud Short and the Silent Open',
        bodyParagraphs: [
          'A TVS overwhelmed by energy beyond its rating usually fails SHORT first: the junction melts into a low resistance. The board’s symptom is a collapsed rail (the worked calculation reads 0.4 V at a 2 A current limit → 0.2 Ω across the rail), the upstream fuse open or the PTC hot and tripped — the protection chain performing its final coordination. Diagnosis is resistance-first, power-off: rail-to-ground ohms near zero, then lift/isolate suspects in order — TVS first (it volunteered), then the ICs it protected. The rarer FAILED-OPEN TVS is the dangerous one: a bond or junction failure leaves the rail perfectly healthy and perfectly UNPROTECTED, invisible to every functional test. It is found by diode-testing the part against Lesson 4’s expectations (uni: diode one way; bi: diode both ways; open both ways = retired in silence) during any board autopsy — and prevented from mattering by design reviews that ask “if this clamp vanished, what would tell us?”.',
          'The MISSING-PROTECTION AUTOPSY generalises both: a board killed by a surge tells its story in geography. Damage concentrated at the connector-facing IC with the TVS absent, or present but placed after the victim, or present with a long thin ground trace (Lesson 6’s inductance term made visible as a crater) — each pattern names its omission. The autopsy’s deliverable is a retrofit drawn from the flagships: TVS at the connector with a pour for a ground, series element fitted, fuse’s breaking class verified against the source. Boards rarely die from exotic physics; they die from the stage nobody fitted.',
        ],
      },
      {
        id: 'pro-l07-s3',
        heading: '3. The Chapter’s Diagnostic Order',
        bodyParagraphs: [
          'Protection faults are diagnosed in the order the energy flows: (1) SOURCE — what does the supply deliver now, and what is its prospective fault current really? (2) SERIES device — fuse continuity and full marking (Lesson 2), PTC cold resistance and temperature; an open fuse is a SYMPTOM: measure the load side for shorts before replacing it, and replace like-for-like in all four marking fields. (3) SHUNT device — rail resistance power-off; diode-test the TVS/MOV against its family behaviour; a short here explains both the dead rail and the open fuse. (4) VICTIM — only after the protectors are acquitted or convicted do the protected ICs take the stand. Skipping to step 4 is how good ICs get replaced into a still-shorted rail and die a second time.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-pro-13-failed-short',
        title: 'Reading a Failed-Short Clamp From the Rail’s Behaviour',
        latex: 'R_{rail} = \\frac{V_{rail,limited}}{I_{limit}}',
        plainText: 'Feed the dead rail from a current-limited supply: the voltage it manages at the limit current is the short’s resistance confessing itself. 0.4 V at 2 A is 0.2 Ω — a melted junction, not a healthy load',
        variables: [
          { symbol: 'R_{rail}', name: 'Rail-to-Ground Resistance (Fault State)', unit: 'Ω', description: 'Sub-ohm readings across a logic rail mean a shorted clamp or a shorted victim — isolate in the Lesson 7 order' },
          { symbol: 'I_{limit}', name: 'Bench Supply Current Limit', unit: 'A', description: 'Set LOW for diagnosis: the limit is what makes the measurement safe and the arithmetic clean' },
        ],
        engineeringNotes: 'Confirm power-off with a DMM as well; the two methods agreeing (limited-supply V/I and ohms) is the conviction. Never raise the limit “to see if it clears” — that experiment is the second board death.',
        operatingAssumptions: ['Low-voltage bench diagnosis only.', 'Single dominant short on the rail (parallel suspects isolated stepwise).'],
      },
      {
        id: 'eq-pro-14-mov-runaway',
        title: 'MOV Thermal Runaway (the Leakage-Heat Loop)',
        latex: 'P_{leak} = V_{line} \\cdot I_{leak}(T), \\qquad I_{leak} \\uparrow \\;\\Rightarrow\\; T \\uparrow \\;\\Rightarrow\\; I_{leak} \\uparrow',
        plainText: 'Ageing raises leakage; leakage at line voltage is dissipation; dissipation raises temperature; temperature raises leakage. The loop’s only exits are MCOV headroom (prevention) and the series fuse/thermal disconnect (the end)',
        variables: [
          { symbol: 'I_{leak}', name: 'MOV Leakage Current at Continuous Voltage', unit: 'µA–mA', description: 'Microamps in health; a milliamp-class, warm disc at its normal voltage is at retirement (Lesson 7 bench sign)' },
          { symbol: 'V_{line}', name: 'Continuous Voltage Across the MOV', unit: 'V', description: 'Must sit below MCOV with margin for the whole product life (Lesson 5)' },
        ],
        engineeringNotes: 'The loop is slow — months to years — which is why it is a design-review item (MCOV margin + series exit) rather than a bench surprise. Thermal disconnects coupled to the disc exist precisely because the fuse alone may clear too late to prevent scorching.',
        operatingAssumptions: ['Continuous (DC or mains-frequency) stress; surge ageing folded into the leakage trend.'],
      },
    ],
    workedCalculations: [
      {
        id: 'wc-pro-07-dead-rail-autopsy',
        title: 'Dead Rail Autopsy: Convicting a Shorted TVS in Three Measurements',
        scenario: 'A 5 V board arrives dead: its series fuse is open. The load side is fed from a current-limited bench supply set to 2 A; the rail reaches only 0.4 V. The board carries an SMBJ5.0A-class TVS at its input (Flagship B layout). Work the Lesson 7 order numerically.',
        givenParameters: [
          { symbol: 'V_{rail}', value: '0.4', unit: 'V', description: 'Rail voltage at the 2 A limit' },
          { symbol: 'I_{limit}', value: '2', unit: 'A', description: 'Bench supply current limit' },
        ],
        targetQuantity: 'Fault resistance and the convicted component',
        steps: [
          { stepNumber: 1, label: 'Compute the fault resistance', formulaLatex: 'R_{rail} = \\frac{0.4}{2}', substitutionLatex: 'R_{rail} = 0.2\\ \\Omega', result: '0.2 Ω rail-to-ground — a hard short, not a load fault or a tired regulator', explanation: 'A healthy 5 V board at a 2 A limit sits AT 5 V drawing under the limit. 0.2 Ω is melted-junction territory: the suspect list is the shunt protector first, then the ICs.' },
          { stepNumber: 2, label: 'Isolate in energy order', formulaLatex: '\\text{lift TVS} \\rightarrow \\text{re-measure } R_{rail}', substitutionLatex: 'R_{rail} \\text{ recovers to k}\\Omega \\text{ class with the TVS removed}', result: 'Short leaves with the TVS — the clamp is convicted; the protected ICs are acquitted unmeasured', explanation: 'The TVS died short doing its final duty (almost certainly a surge beyond its staging — check for the missing series element of Flagship B before fitting the replacement, or the replacement inherits the same death).' },
          { stepNumber: 3, label: 'Explain the open fuse — and close the case', formulaLatex: 'I_{fault} \\gg I_{fuse,rating} \\;\\Rightarrow\\; \\text{fuse cleared the clamp’s short (coordination, Lesson 1)}', substitutionLatex: '\\text{replace TVS (same part) + fuse (FULL marking, Lesson 2) + fix the staging omission}', result: 'Case closed: surge → TVS failed short → fuse cleared it → board saved, protectors spent', explanation: 'Read correctly, this board is a protection SUCCESS with consumables consumed — the system failed safe and repairable. The failure would have been refitting only the fuse: the shorted TVS would blow it instantly, teaching the wrong lesson to anyone watching.' },
        ],
        finalAnswer: 'R_rail = 0.2 Ω → shorted TVS convicted by isolation → fuse had correctly cleared the clamp’s short; replace both protectors and repair the staging omission',
        engineeringConclusion: 'An open fuse plus a sub-ohm rail is the protection chain’s signature, not a mystery: measure resistance first, isolate in energy order, and always ask what spent the protectors before replacing them.',
      },
    ],
    diagramIds: ['diag-pro-07-failure-troubleshooting'],
    calculatorIds: ['calc-pro-01-fuse-selection-i2t', 'calc-pro-02-tvs-peak-pulse'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Fuse element condition vs fatigue history', 'MOV leakage and V(1 mA) drift from its Lesson 2 band', 'TVS diode-test signature (uni/bi/open/short)', 'Thermal disconnect presence on MOV assemblies'],
    commonMistakes: [
      'Replacing an open fuse without measuring the load side — the shorted clamp blows the new fuse and the diagnosis restarts poorer.',
      '“Fixing” fatigue with a much larger fuse instead of re-running the I²t margin and speed-class checks.',
      'Assuming a working rail means working protection — the failed-open TVS passes every functional test.',
      'Ignoring a warm MOV at normal voltage: it is the runaway loop’s first audible whisper.',
    ],
    benchMeasurementTips: [
      'Diagnose dead rails current-limited and low: the V/I pair at the limit IS the fault resistance measurement.',
      'Diode-test every TVS on any board opened for surge damage — including the ones on rails that still work (failed-open hides there).',
    ],
    mentorPromptSuggestions: [
      'Give me a dead board’s three measurements (fuse state, rail V at a stated limit, TVS diode test) and make me convict the component in order.',
      'My fuse blows every few months on a healthy load. Make me prove fatigue vs fault before touching the rating.',
    ],
  },
  {
    id: 'comp-pro-lesson-08',
    chapterId: CH,
    categoryId: CAT,
    lessonNumber: 8,
    title: 'Selection Guide & Practical Projects: Choosing by Fault, Energy, Clamp, and Recovery — Then Building With It',
    subtitle: 'A six-question selection workflow (fault shape → energy & prospective current → clamp vs withstand → recovery model → environment & derating → identification & verification) run end-to-end on a 12 V outdoor sensor node, followed by the chapter’s six bench projects',
    estimatedMinutes: 34,
    difficulty: 'Professional',
    deviceClassificationsCovered: ['voltage-clamping-protection', 'nonlinear-dependent-passive', 'active-semiconductor'],
    canonicalSectionNumbers: [11, 15, 16, 17, 18, 19],
    learningObjectives: [
      'Run the six-question protection workflow in order and state which lesson each question re-uses.',
      'Execute the worked selection: a 12 V outdoor sensor node (0.8 A load, long cable, user-reversed plugs possible) receiving a fuse, a staged TVS, and a P-MOSFET polarity stage with every margin computed.',
      'Choose the recovery model consciously: one-shot fuse (fault means service), PTC (fault means forgive), or crowbar (fault means a fuse receipt) — as a product decision with thermal consequences.',
      'Verify a finished protection design the way Lesson 7 will one day autopsy it: markings decoded, both fuse inequalities, both TVS chains, placement inspected, failure exits present.',
    ],
    prerequisiteLessonIds: ['comp-pro-lesson-07'],
    nextLessonId: null,
    tags: ['selection guide', 'protection workflow', 'practical projects', 'sensor node', 'coordination audit', 'SMBJ12A', 'reverse polarity selection'],
    sections: [
      {
        id: 'pro-l08-s1',
        heading: '1. The Six Questions (Section 11)',
        bodyParagraphs: [
          'Q1 FAULT SHAPE: what can go wrong here — sustained overcurrent, fast overvoltage, reverse polarity, hot-plug inrush — listed per connector and per rail (Lesson 1’s two families plus polarity). Q2 ENERGY & PROSPECTIVE CURRENT: how big is the worst event (source prospective current, surge class, stored energy) — this gates breaking capacity before anything else (Lesson 5). Q3 CLAMP vs WITHSTAND: for each shunt device, both Lesson 5 chains at datasheet extremes — VRWM above the rail corner, VC below the victim’s abs-max with margin. Q4 RECOVERY MODEL: must a fault mean service (fuse), forgiveness (PTC), or a receipt (crowbar) — with Lesson 4’s thermal honesty about what “tripped” means. Q5 ENVIRONMENT & DERATING: ambient corners applied to fuse carry, PTC hold, MOV leakage life (Lessons 3, 7). Q6 IDENTIFICATION & VERIFICATION: full markings specified (Lesson 2), placement drawn (Lesson 6’s short-trace rule), and a bench verification planned for every protector — because Lesson 7 is the workflow’s future tense.',
          'The order is load-bearing: Q2 before Q3 because a protector that cannot interrupt or absorb the event has no clamp worth auditing; Q4 before part numbers because recovery is a product decision wearing a component’s clothes; Q6 last because verification can only check what the earlier questions actually decided.',
        ],
        keyBullets: [
          'Fault shape → energy/prospective → clamp vs withstand → recovery → derating → identification & verification.',
          'Every answer is a number from an earlier lesson; a selection without the numbers is a preference.',
          'Record the runner-up and the question it failed — Lesson 7’s autopsy will ask.',
        ],
        engineeringCallout: { type: 'design-rule', title: 'Selections Are Audits With a Purchase at the End', text: 'Show all six answers. The worked selection below passes its TVS with 6.1 V of margin and its fuse with a computed minimum — and still records its thinnest margin (the PTC-style hold headroom it chose NOT to use) so the next engineer inherits the reasoning, not just the BOM.' },
      },
      {
        id: 'pro-l08-s2',
        heading: '2. The Worked Selection: 12 V Outdoor Sensor Node',
        bodyParagraphs: [
          'The product: a 12 V sensor node on a long outdoor cable (surge exposure), 0.8 A continuous load, downstream regulator absolute maximum 26 V (entered), plugs a user CAN insert reversed, faults must self-recover where safe because the node is pole-mounted. Q1 lists: surge (long cable), sustained short (cable damage), reverse polarity (user), inrush (input capacitance, modest). Q2: source prospective current entered at 60 A class for the chosen supply → the fuse’s breaking gate demands an H-class part at 12 V duty. Q3 picks the TVS: SMBJ12A class (the Folder 22 lesson’s part) — VRWM 12 V against the 12 V rail’s corner (checked: rail regulated, corner within VRWM discipline of Lesson 5), VC ≈ 19.9 V at rated IPP against the regulator’s 26 V abs-max → 6.1 V margin, PASS — with an MOV front stage added by Flagship B’s staging because the cable is long (bulk tail energy is the MOV’s job; the TVS keeps the edge). Q4: series element = fuse, not PTC — a pole-mounted short must mean OFF, not a hot tripped PTC leaking into a damaged cable (Lesson 4’s boundary decides); reverse polarity = P-MOSFET (Flagship C), because a crowbar’s blown fuse on a pole is a service visit, and the series diode’s standing loss at 0.8 A is small but the MOSFET’s is smaller and silent. The fuse itself is sized in the worked calculation.',
          'Q5 applies the ambient corner (outdoor enclosure, entered derating 0.90) inside that same calculation; Q6 writes the BOM as full markings and schedules the verification project set below. Nothing in this selection is new — it is Lessons 1–7 with a purchase order attached, which is the definition of the workflow working.',
        ],
      },
      {
        id: 'pro-l08-s3',
        heading: '3. Projects: Protection You Can Measure (Section 15)',
        bodyParagraphs: [
          'The six projects convert the chapter into bench evidence, all at low voltage: (P1) blow fuses on purpose — clear timed faults through F and T parts on a current-limited supply and watch speed class become stopwatch truth; (P2) decode-and-verify — identify a parts-bin set by Lesson 2 and prove each identity by measurement; (P3) clamp a real inductive kick with an SMBJ12A-class TVS (Folder 22’s experiment, this chapter’s three voltages measured on a scope); (P4) stage it — add the MOV front stage and series element and measure the TVS’s reduced event; (P5) polarity priced — build diode and P-MOSFET stages at 2 A and log drops and temperatures against Calculator 4; (P6) the autopsy drill — a pre-faulted board (shorted TVS, open fuse) diagnosed strictly in Lesson 7’s order, timed. Each project’s verification table is written to FAIL on a named failure mode: a project that cannot fail cannot teach.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-pro-15-node-fuse',
        title: 'Worked Selection Fuse Sizing (Q2/Q5 in One Line)',
        latex: 'I_{rating(min)} = \\frac{I_{load}}{k_{cont} \\cdot k_{amb}} = \\frac{0.8}{0.75 \\times 0.90}',
        plainText: 'The sensor node’s 0.8 A load at a 0.90 ambient factor needs a 1.19 A minimum rating — fit the next standard H-class part at or above it, breaking capacity verified against the 60 A prospective entry',
        variables: [
          { symbol: 'I_{load}', name: 'Node Continuous Load', unit: 'A', description: '0.8 A entered for the worked selection' },
          { symbol: 'k_{amb}', name: 'Outdoor Enclosure Derating', unit: '—', description: '0.90 entered from the fuse family curve at the enclosure corner' },
        ],
        engineeringNotes: 'Calculator 1 reproduces 1.185 A. The fitted part’s SPEED follows the node’s inrush audit (input capacitance entered at design time) — the workflow’s Q1 answer, not a default.',
        operatingAssumptions: ['Continuous-duty node (the 0.75 factor applies).', 'Prospective 60 A entered from the chosen supply’s data.'],
        linkedCalculatorId: 'calc-pro-01-fuse-selection-i2t',
      },
      {
        id: 'eq-pro-16-node-clamp',
        title: 'Worked Selection Clamp Margin (Q3 in One Line)',
        latex: 'margin = V_{absmax} - V_C = 26 - 19.9',
        plainText: 'The SMBJ12A-class clamp (VC ≈ 19.9 V at rated IPP, Folder 22’s figure) against the regulator’s 26 V absolute maximum leaves 6.1 V of margin — the number Q3 exists to produce',
        variables: [
          { symbol: 'V_C', name: 'TVS Clamping Voltage', unit: 'V', description: '≈19.9 V for the SMBJ12A class at its rated peak pulse current' },
          { symbol: 'V_{absmax}', name: 'Regulator Absolute Maximum', unit: 'V', description: '26 V entered from the regulator datasheet' },
        ],
        engineeringNotes: 'Had the victim been a 20 V abs-max part, this same TVS would FAIL Q3 by 0.1 V and the design would move the clamp, add series impedance, or choose a tighter/lower part — Q3 is a gate, not a garnish.',
        operatingAssumptions: ['Surge at or below the TVS rating point; larger events re-enter through Calculator 2.'],
        linkedCalculatorId: 'calc-pro-02-tvs-peak-pulse',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-pro-08-node-selection',
        title: 'The Sensor Node’s Three Decisive Numbers',
        scenario: 'Close the worked selection: (a) fuse minimum rating for 0.8 A with factors 0.75/0.90 and the breaking gate at 60 A prospective; (b) TVS clamp margin for VC 19.9 V vs 26 V abs-max; (c) the recovery verdict stated as a decision with its reason.',
        givenParameters: [
          { symbol: 'I_{load}', value: '0.8', unit: 'A', description: 'Continuous load' },
          { symbol: 'I_{prosp}', value: '60', unit: 'A', description: 'Prospective fault current (entered)' },
        ],
        targetQuantity: 'Fitted fuse class, clamp margin, recovery decision',
        steps: [
          { stepNumber: 1, label: 'Fuse minimum and breaking gate', formulaLatex: 'I_{min} = \\frac{0.8}{0.75 \\times 0.90} = 1.19\\ \\text{A}, \\qquad I_{breaking} \\ge 60\\ \\text{A}', substitutionLatex: '\\text{fit } 1.25\\ \\text{A class, H breaking class, speed per inrush audit}', result: 'Fuse: 1.25 A class, H-class breaking (gate: ≥60 A prospective)', explanation: 'Calculator 1 gives 1.185 A minimum. Note what decided the PART: not the 0.05 A of rating headroom but the breaking gate — an L-class part at the same rating fails Q2 outright.' },
          { stepNumber: 2, label: 'Clamp margin', formulaLatex: 'margin = 26 - 19.9', substitutionLatex: 'margin = 6.1\\ \\text{V}', result: 'TVS chain PASSES with 6.1 V margin (SMBJ12A class, staged behind an MOV per Flagship B)', explanation: 'The health chain is recorded alongside: VRWM 12 V class against the regulated rail’s corner, per Lesson 5 — both chains, both written, or Q3 is not done.' },
          { stepNumber: 3, label: 'Recovery verdict', formulaLatex: '\\text{fault} \\rightarrow \\text{OFF (fuse)} \\;|\\; \\text{reversal} \\rightarrow \\text{refused silently (P-MOSFET)}', substitutionLatex: '\\text{PTC rejected: a tripped-hot, leaking “off” into a damaged outdoor cable is not OFF}', result: 'Recovery: one-shot fuse for faults, P-MOSFET for polarity, no PTC on this product', explanation: 'Q4 is a product decision with physics in it: pole-mounted + damaged-cable scenario makes the PTC’s forgiving leak the wrong mercy, and the crowbar’s service-visit receipt the wrong economics. The runner-up (PTC) and its failed question are recorded.' },
        ],
        finalAnswer: 'Fuse 1.25 A class H-breaking (min 1.19 A, gate 60 A) | TVS SMBJ12A class staged, 6.1 V clamp margin | Recovery: fuse + P-MOSFET; PTC rejected at Q4 with reason recorded',
        engineeringConclusion: 'The chapter in one selection: every number traced to its lesson, every rejection carrying its question number. That paper trail — not the parts — is what makes it engineering.',
      },
    ],
    diagramIds: ['diag-pro-08-selection-projects'],
    calculatorIds: ['calc-pro-01-fuse-selection-i2t', 'calc-pro-02-tvs-peak-pulse', 'calc-pro-04-reverse-polarity-loss'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Full fuse marking as the BOM line', 'TVS both chains recorded at sign-off', 'MOV MCOV margin for cable-exposed inputs', 'P-MOSFET VGS(max) audit at the rail voltage'],
    commonMistakes: [
      'Running the workflow out of order — choosing parts (Q6) before the prospective-current gate (Q2) has admitted them.',
      'Recording only the chosen part: the runner-up and its failed question are part of the design.',
      'Letting “self-recovering” win by default on products where a hot, leaking trip state is itself a hazard.',
      'Skipping the verification plan (Q6) — unmeasured protection is unproven protection (Lesson 7 is patient).',
    ],
    benchMeasurementTips: [
      'At first power, verify each protector’s health state: fuse continuity, TVS diode signature, PTC (where fitted) cold resistance, polarity stage forward drop — the Q6 checklist as measurements.',
      'Log the fitted parts’ FULL markings into the build record; future-you, mid-autopsy, is the reader.',
    ],
    mentorPromptSuggestions: [
      'Run me through the six questions on a product I describe — stop me whenever an answer lacks its number.',
      'Give me a finished protection design and make me autopsy it as Lesson 7: which question was skipped, and where is the evidence?',
    ],
  },
];
