import type { ComponentLesson } from '../../types';

const CH = 'comp-ch-12-protection-components';
const CAT = 'comp-cat-12-protection-components';

export const PRO_LESSONS_PART_1: ComponentLesson[] = [
  {
    id: 'comp-pro-lesson-01',
    chapterId: CH,
    categoryId: CAT,
    lessonNumber: 1,
    title: 'Protection Fundamentals: Fault Energy, Let-Through, and Coordination — the Protector Must Act Before the Protected Device Dies',
    subtitle: 'Every component in this chapter exists to lose a fight on purpose: a fuse melts, a TVS avalanches, an MOV absorbs joules — so that the expensive, fragile parts never have to. Protection is a race run in I²t and joules, and coordination means your protector is always the fastest casualty',
    estimatedMinutes: 32,
    difficulty: 'Foundation',
    deviceClassificationsCovered: ['voltage-clamping-protection', 'nonlinear-dependent-passive'],
    canonicalSectionNumbers: [1, 2],
    learningObjectives: [
      'Distinguish OVERCURRENT faults (shorts, overloads — series protectors: fuses, PTCs) from OVERVOLTAGE faults (surges, ESD, inductive kick — shunt protectors: TVS, MOV, GDT) and state why each family sits where it sits in the circuit.',
      'Define prospective fault current, let-through energy (I²t), and clamping voltage, and explain protection as a race: the protector must act before the protected device reaches its damage threshold.',
      'Explain COORDINATION: in a chain of protectors, the device nearest the fault acts first, the upstream device is the backstop, and a clamp must be paired with a current limiter because a failed-short clamp otherwise becomes the next fault.',
      'State the chapter’s safety framing: mains-side protection is taught here as principles and simulation-level design only — never as a procedure for working on live mains equipment, and protective earth is never defeated, ever.',
    ],
    prerequisiteLessonIds: ['comp-dio-lesson-01'],
    nextLessonId: 'comp-pro-lesson-02',
    tags: ['protection fundamentals', 'fault energy', 'let-through', 'I2t', 'coordination', 'prospective fault current', 'overcurrent', 'overvoltage', 'clamping', 'fuse', 'TVS'],
    sections: [
      {
        id: 'pro-l01-s1',
        heading: '1. Two Kinds of Fault, Two Kinds of Protector (Sections 1–2)',
        bodyParagraphs: [
          'Faults arrive in two shapes. An OVERCURRENT fault is a load that asks for far too much current for far too long: a shorted output, a stalled motor, a failed capacitor. The cure sits IN SERIES with the current and opens (or chokes) the path — the fuse and the resettable PTC of this chapter. An OVERVOLTAGE fault is a voltage that arrives far above the rail for a very short time: an ESD strike in nanoseconds, an inductive kick at switch-off, a surge coupled from a long cable. The cure sits IN SHUNT (from the line to ground) and diverts the energy — the TVS diode, the MOV, and the gas discharge tube (GDT). Series devices answer “how much current, for how long?”; shunt devices answer “how much voltage, for how long?”. A complete input stage usually needs both, which is why Lesson 6 designs them as one coordinated chain.',
          'The energy view unifies them. A fault is damaging because it delivers ENERGY (or its current-squared-time proxy, I²t) into things that cannot absorb it: a PCB trace fuses, a MOSFET die punctures, a connector pin welds. The PROSPECTIVE fault current — the current the source WOULD deliver into a dead short, set by source voltage and loop impedance — is the number every series protector must be able to interrupt (its breaking capacity, Lesson 5) and the number that decides how violent the race is. Protection design is therefore bookkeeping: how much energy is coming, how much may pass (the LET-THROUGH), and how much the victim can survive.',
        ],
        keyBullets: [
          'Series protectors (fuse, PTC) fight overcurrent; shunt protectors (TVS, MOV, GDT) fight overvoltage. Most real inputs need one of each.',
          'Prospective fault current = source voltage ÷ total loop impedance into a short. It sizes breaking capacity and clearing speed.',
          'Damage is energy: I²t for current faults, joules and clamp voltage for voltage faults.',
        ],
        engineeringCallout: { type: 'safety-warning', title: 'Safety Framing for This Whole Chapter', text: 'Mains-side protection (building wiring, appliance inlets) is taught in this app as PRINCIPLES and simulation-level design only — never as a learner procedure for working on live mains equipment. Never defeat protective earth, never substitute a fuse with wire or a higher rating “to stop it blowing”, and treat any mains fault as a qualified-person job. The bench work in this chapter is low-voltage DC throughout.' },
      },
      {
        id: 'pro-l01-s2',
        heading: '2. The Race: Let-Through vs Withstand',
        bodyParagraphs: [
          'Every protection event is a race between two curves: the energy the protector lets through before it acts, and the energy the protected device can withstand before it is damaged. A fuse does not open instantly — its element must heat and melt, and while it does, fault current flows: the fuse’s melting I²t (Lesson 3) is exactly the let-through of that phase. A TVS does not clamp at its breakdown voltage — under surge current the rail rises to its CLAMPING voltage (Lesson 5’s three-voltages lesson), and the protected IC must survive that higher voltage for the surge duration. Coordination is the discipline of stacking these races so each protector wins its own: the fast, delicate TVS takes the nanosecond edge, the slower, hungrier MOV takes the bulk joules behind it, and the fuse watches over both — because the most common way a shunt protector dies is SHORT (Lesson 7), and a shorted clamp across a rail is simply the next overcurrent fault, which the series device must clear.',
          'This is also why “fit a bigger fuse” and “fit a bigger TVS” are both non-answers. A bigger fuse lets through more I²t before it acts (the victim’s race gets harder); a bigger TVS clamps no lower, it only survives more events. Protection is chosen by matching let-through to withstand with margin — the arithmetic of Lessons 3, 5 and 6 — not by buying the largest part on the shelf.',
        ],
        engineeringCallout: { type: 'design-rule', title: 'The Protector Must Act Before the Protected Device Dies', text: 'Write both numbers down for every protection decision: what the protector lets through (melting/clearing I²t, clamping voltage, absorbed joules) and what the victim withstands (damage I²t, absolute-maximum voltage, pulse rating). If either number is missing, the design is a hope, not a protection scheme.' },
      },
      {
        id: 'pro-l01-s3',
        heading: '3. Coordination in One Picture',
        bodyParagraphs: [
          'Picture the input of a 12 V field device (Diagram 1 draws it). A connector faces the hostile world. Immediately behind it, with the SHORTEST possible traces (Lesson 6 shows why trace length is a voltage), a TVS shunts fast transients to the ground plane. A series PTC or fuse limits sustained current — including the current that flows if the TVS later fails short. Further in, a reverse-polarity MOSFET (Flagship C) refuses wrong-way power without burning a diode drop all day. Each element covers a fault the others cannot: the TVS is useless against a sustained short, the fuse is useless against a 100 ns ESD spike (it cannot even begin to melt), and neither stops reverse polarity. Coordination failures are therefore usually OMISSIONS — a missing series device behind a clamp, a clamp placed after the IC it protects, a fuse whose breaking capacity is below the prospective fault current so it arcs instead of clearing. Lesson 7 performs the autopsies.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-pro-01-let-through',
        title: 'Let-Through Energy (the Fuse Race in One Line)',
        latex: 'I^2t = \\int i^2\\,dt, \\qquad t_{clear} \\approx \\frac{I^2t_{clearing}}{I_{fault}^2}',
        plainText: 'Damage from a current fault scales with current-squared × time. A protector’s clearing I²t divided by the square of the fault current estimates how long the fault runs — and therefore how much energy the wiring and the victim absorb',
        variables: [
          { symbol: 'I^2t', name: 'Let-Through (Melting / Clearing Integral)', unit: 'A²s', description: 'Datasheet figure for the fuse (melting = element melts; clearing = arc extinguished, the larger, honest number)' },
          { symbol: 'I_{fault}', name: 'Prospective Fault Current', unit: 'A', description: 'Source voltage divided by total loop impedance into the short — entered from the real supply, never assumed small' },
        ],
        engineeringNotes: 'The worked calculation uses this to compare 25 J of unprotected trace heating against 1.2 J with a fuse clearing in ~4.8 ms. The same I²t currency prices inrush survival in Lesson 3: normal pulses must stay BELOW melting I²t, faults must exceed it fast.',
        operatingAssumptions: ['Fault current approximately constant during clearing (stiff source, resistive loop).', 'Clearing I²t entered from the exact fuse datasheet at the relevant fault level.'],
        linkedCalculatorId: 'calc-pro-01-fuse-selection-i2t',
      },
      {
        id: 'eq-pro-02-clamp-energy',
        title: 'Shunt Protector Energy (the Clamp Race in One Line)',
        latex: 'P_{clamp} = V_C \\cdot I_{PP}, \\qquad E \\approx V_C \\cdot I_{PP} \\cdot t_{pulse}',
        plainText: 'While a TVS or MOV clamps, it dissipates clamping voltage × surge current. Multiply by the pulse duration for the absorbed energy — the figure that must sit inside the device’s pulse power / energy rating at that waveform (Lesson 5)',
        variables: [
          { symbol: 'V_C', name: 'Clamping Voltage', unit: 'V', description: 'The voltage the rail actually reaches at the rated peak pulse current — NOT the breakdown voltage (Lesson 5)' },
          { symbol: 'I_{PP}', name: 'Peak Pulse Current', unit: 'A', description: 'Set by the surge voltage minus the clamp voltage, divided by the source impedance (Calculator 2)' },
        ],
        engineeringNotes: 'Calculator 2 evaluates I_PP and P_clamp from entered surge and impedance. The rating it must beat is waveform-specific: TVS power is quoted on the 10/1000 µs shape, surge current on 8/20 µs (Lesson 5) — comparing across waveforms without derating is the classic datasheet misread.',
        operatingAssumptions: ['Rectangular-pulse approximation for energy (conservative for decaying surge shapes of equal peak).', 'Single event; repetitive surges need the datasheet’s repetition derating.'],
        linkedCalculatorId: 'calc-pro-02-tvs-peak-pulse',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-pro-01-fault-energy-race',
        title: 'The Race in Numbers: One Short Circuit, With and Without a Fuse',
        scenario: 'A 12 V bench-class supply feeds a board through wiring and traces totalling 0.1 Ω in the fault path (ILLUSTRATIVE entered values). A solder splash shorts the rail: the prospective fault current is 50 A (entered from the supply’s short-circuit behaviour). Compare the energy dumped into the 0.1 Ω path if nothing protects it for 100 ms, versus a fuse whose clearing I²t is 12 A²s (entered, datasheet class figure).',
        givenParameters: [
          { symbol: 'I_{fault}', value: '50', unit: 'A', description: 'Prospective fault current (entered)' },
          { symbol: 'R_{path}', value: '0.1', unit: 'Ω', description: 'Wiring + trace resistance in the fault path (illustrative)' },
        ],
        targetQuantity: 'Clearing time and fault-path energy, unprotected vs fused',
        steps: [
          { stepNumber: 1, label: 'Unprotected energy in 100 ms', formulaLatex: 'E = I^2 R t = 50^2 \\times 0.1 \\times 0.1', substitutionLatex: 'E = 25\\ \\text{J}', result: '25 J into the trace and connector path', explanation: '25 joules in a PCB trace is a vaporised track, a welded connector pin, or a fire started — in a tenth of a second. “The supply will limit eventually” is not a protection plan.' },
          { stepNumber: 2, label: 'Fuse clearing time from its I²t', formulaLatex: 't_{clear} \\approx \\frac{I^2t}{I^2} = \\frac{12}{50^2}', substitutionLatex: 't_{clear} \\approx 4.8\\ \\text{ms}', result: 'The fault is cleared in ≈ 4.8 ms', explanation: 'This is the race made quantitative: the fuse’s clearing integral, divided by the fault current squared, is the duration the victim must survive.' },
          { stepNumber: 3, label: 'Protected energy', formulaLatex: 'E = I^2 R t = 50^2 \\times 0.1 \\times 0.0048', substitutionLatex: 'E = 1.2\\ \\text{J}', result: '1.2 J — about 21× less than the unprotected case', explanation: 'Same fault, same wiring: the protector’s speed is the whole difference. Whether 1.2 J is SAFE depends on the victim’s withstand — which is why coordination compares let-through against a stated damage threshold, never against zero.' },
        ],
        finalAnswer: 'Unprotected: 25 J in 100 ms | Fused: clears in ≈4.8 ms, 1.2 J let through (≈21× less)',
        engineeringConclusion: 'Protection is purchased time and energy margin. Every later lesson prices one protector in this same currency: I²t and joules for energy, clamping voltage for the voltage race.',
      },
    ],
    diagramIds: ['diag-pro-01-protection-fundamentals'],
    calculatorIds: ['calc-pro-01-fuse-selection-i2t', 'calc-pro-02-tvs-peak-pulse'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Prospective (available) fault current of the source', 'Fuse clearing I²t (not only melting I²t)', 'TVS/MOV pulse ratings at the stated waveform', 'Protected device absolute-maximum voltage and damage energy'],
    commonMistakes: [
      'Fitting a shunt clamp with no series current limiting — the clamp’s eventual failed-short state then has nothing to clear it.',
      'Comparing a protector’s let-through against zero instead of against the victim’s actual withstand.',
      'Assuming a fuse protects against fast transients: a fuse cannot melt in nanoseconds, so ESD still needs its shunt device.',
      'Treating mains protection as a bench procedure (see the safety framing — principles and simulation only, protective earth never defeated).',
    ],
    benchMeasurementTips: [
      'Measure a low-voltage supply’s real short-circuit behaviour only through a current-limited, fused test setup — never by shorting an unlimited supply “to see”.',
      'Estimate loop resistance from cable/trace geometry and a four-wire measurement; prospective current follows from Ohm’s law, not from bravery.',
    ],
    mentorPromptSuggestions: [
      'Give me a fault current, a path resistance and a clearing I²t, and make me compute clearing time and let-through energy before judging the design.',
      'Describe a protection chain and make me name which fault each element covers — and which fault nobody covers.',
    ],
  },
  {
    id: 'comp-pro-lesson-02',
    chapterId: CH,
    categoryId: CAT,
    lessonNumber: 2,
    title: 'Device Families, Packages & Identification: Reading Fuse Markings (F/T + Rating Codes), MOV Part Numbers, and TVS Polarity Bands',
    subtitle: 'Protection parts are identified by codes, not by looks: F and T tell you a fuse’s speed under IEC 60127, an MOV’s 07D471K encodes disc size, varistor voltage and tolerance in three fields, and a TVS diode’s band tells you which way its clamp faces',
    estimatedMinutes: 34,
    difficulty: 'Foundation',
    deviceClassificationsCovered: ['voltage-clamping-protection', 'nonlinear-dependent-passive'],
    canonicalSectionNumbers: [3, 5],
    learningObjectives: [
      'Decode a cartridge-fuse marking in IEC 60127 style: speed letter (F = fast-acting, T = slow/time-lag, with FF/TT extremes), rated current, breaking-capacity letter (L = low, H = high), and rated voltage.',
      'Decode an MOV part number of the common form 07D471K: disc diameter, the three-digit varistor-voltage code (47 × 10¹ = 470 V at 1 mA), and the tolerance letter (K = ±10%).',
      'Identify TVS polarity: the cathode band on unidirectional parts, the absence of a band (or symmetric marking) on bidirectional parts, and SMD package classes (SMB/DO-214AA class) — plus why a reversed unidirectional TVS is a near-short across the rail.',
      'Read chip-fuse and PTC markings honestly: small parts carry abbreviated codes that only the exact manufacturer’s marking table resolves — identify by datasheet, never by guessing from a similar part.',
    ],
    prerequisiteLessonIds: ['comp-pro-lesson-01'],
    nextLessonId: 'comp-pro-lesson-03',
    tags: ['fuse markings', 'F fast acting', 'T time lag', 'IEC 60127', 'MOV part number', '07D471K', 'TVS polarity', 'cathode band', 'breaking capacity code', 'identification'],
    sections: [
      {
        id: 'pro-l02-s1',
        heading: '1. Fuse Markings: Speed, Current, Breaking Capacity, Voltage (Section 3)',
        bodyParagraphs: [
          'A glass or ceramic cartridge fuse prints its whole identity on its end caps, in the IEC 60127 convention (Diagram 2 decodes a real marking field by field). First comes the SPEED letter: F = fast-acting (the element melts quickly on modest overload — for protecting semiconductors and delicate loads), T = slow-blow / time-lag (the element is built to ride through brief inrush — motor starts, capacitor charging — while still clearing sustained faults); FF and TT mark the extremes of the same scale. Then the RATED CURRENT (e.g. 2A): the current the fuse is specified to CARRY indefinitely without opening (Lesson 3 explains why carrying and melting are different statements). Then a BREAKING-CAPACITY letter — L for low breaking capacity (glass tube class), H for high (ceramic, sand-filled class) — and finally the RATED VOLTAGE (e.g. 250V). A marking like T2AL250V therefore reads: time-lag, 2 A carry, low breaking capacity, 250 V. Every field is a design constraint: Lesson 5 shows the L-class part failing violently when its breaking capacity is below the prospective fault current.',
          'Chip (SMD) fuses compress the same identity into one or two characters stamped on a 1206/0603 body — a letter or digit that maps to a rating ONLY through that manufacturer’s marking table. Two vendors’ “F” marks need not mean the same current. The discipline is identical to the relay chapter’s: the marking plus the exact datasheet identifies the part; a remembered code from another brand is a guess wearing a uniform.',
        ],
        keyBullets: [
          'F = fast-acting, T = slow/time-lag (IEC 60127). Speed is chosen against the load’s inrush, not by habit.',
          'Rated current is a CARRY rating. Melting is governed by I²t and the time-current curve (Lesson 3).',
          'L vs H breaking capacity and the voltage rating are safety fields, not decoration (Lesson 5).',
        ],
        engineeringCallout: { type: 'design-rule', title: 'Replace a Fuse With Its Whole Marking, Never Just Its Current', text: 'A T2AL250V replaced by an F2A part “because both are 2 A” will nuisance-blow on every inrush; replaced by a T2A part of inadequate breaking capacity it may fail to clear at all. Speed, current, breaking capacity and voltage travel together — copy all four fields, from the exact part, every time.' },
      },
      {
        id: 'pro-l02-s2',
        heading: '2. MOV Part Numbers and TVS Bands: Codes That Encode Physics',
        bodyParagraphs: [
          'Metal-oxide varistors of the common radial-disc family carry a structured part number, decoded in Diagram 2 with the anchor example 07D471K: 07 = disc diameter 7 mm (disc size tracks energy capability — bigger disc, more joules class); D = disc type in this family’s scheme; 471 = the varistor voltage code in the resistor-style three-digit form — first two digits are significant figures, third is the power of ten: 47 × 10¹ = 470 V, the voltage measured at a 1 mA test current (Lesson 5 explains why the 1 mA point, not a “clamping voltage”, is the headline); K = tolerance ±10% (the same letter code as capacitors: J = ±5%, K = ±10%, M = ±20%). So one part number tells you size class, nominal varistor voltage 470 V ±10% (423 V to 517 V — the worked calculation), and nothing about whether it suits your rail until Lesson 5’s continuous-voltage rating is checked alongside.',
          'TVS diodes identify by PACKAGE and BAND. A unidirectional TVS is a diode: it has a cathode, marked by the band (printed ring on axial parts, band/bevel on SMB-class SMDs) — the cathode goes to the protected (positive) line, the anode to ground, exactly as the Diodes chapter’s band discipline and syllabus Folder 22’s TVS lesson show. A BIDIRECTIONAL TVS (part-number suffix CA in the SMBJ family, versus A for unidirectional) has no single cathode — it clamps both polarities symmetrically and its marking is symmetric. Fitting a unidirectional part backwards puts a forward diode across the rail (≈0.7 V class drop at surge currents, i.e. a near-short that the upstream fuse must clear); fitting one where the signal swings negative clips the signal at that same forward drop (Lesson 4). The band is not decoration — it is the schematic, printed on the part.',
        ],
      },
      {
        id: 'pro-l02-s3',
        heading: '3. Packages at a Glance',
        bodyParagraphs: [
          'Fuses arrive as glass/ceramic cartridges (5×20 mm class is the bench common), axial leads, radial PTC discs with two legs, and SMD chips down to 0603. PTCs are usually unmarked or minimally marked discs/chips — hold current is identified from the part number via the datasheet, and a PTC is verified on the bench by its cold resistance (ohms class) and its trip behaviour on a current-limited supply, never by shorting a live rail. MOVs are the blue/epoxy radial discs whose diameter is their first specification. TVS parts scale from SOD-323 ESD arrays at connector pins to SMB/SMC axial-class packages for power rails; GDTs are small ceramic cylinders, often with a third (ground) terminal in three-electrode types. In every family the package is a rating: the same silicon in a smaller package absorbs fewer joules. Identification therefore ends where Lesson 5 begins — with the datasheet open at the exact part’s page.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-pro-03-mov-code',
        title: 'MOV Varistor-Voltage Code (Resistor-Style Three Digits)',
        latex: 'V_{1mA} = (\\text{first two digits}) \\times 10^{(\\text{third digit})}',
        plainText: 'The MOV code 471 is read exactly like a resistor code: 47 × 10¹ = 470 V — the varistor voltage at the 1 mA datasheet test point. The tolerance letter then gives the band the real part may sit in',
        variables: [
          { symbol: 'V_{1mA}', name: 'Varistor Voltage (at 1 mA)', unit: 'V', description: 'The MOV’s reference voltage — a small-signal test point, NOT the voltage your rail reaches under a real surge (that is the clamping voltage, Lesson 5)' },
          { symbol: 'K', name: 'Tolerance Letter', unit: '—', description: 'K = ±10% (J = ±5%, M = ±20% in the same letter scheme)' },
        ],
        engineeringNotes: 'For 07D471K: 470 V nominal, ±10% → 423–517 V. A “470 V” MOV therefore begins conducting (at the 1 mA definition) anywhere in that band — one more reason protection coordination uses worst-case ends of ranges, never nominal values.',
        operatingAssumptions: ['Common radial-disc MOV numbering family (07D/10D/14D/20D class); other families’ schemes are read from their own datasheets.'],
      },
      {
        id: 'eq-pro-04-fuse-marking',
        title: 'Fuse Marking Grammar (IEC 60127 Style)',
        latex: '\\text{[Speed][Current][Breaking][Voltage]} \\quad e.g.\\quad T\\,2A\\,L\\,250V',
        plainText: 'Speed letter (FF/F/M/T/TT, fastest to slowest) + carry current + breaking-capacity letter (L low / H high) + voltage rating. All four fields are specifications; the worked calculation decodes a complete marking and an MOV code together',
        variables: [
          { symbol: 'F / T', name: 'Speed Class', unit: '—', description: 'F = fast-acting; T = time-lag (slow-blow). Chosen against load inrush (Lesson 3/6)' },
          { symbol: 'L / H', name: 'Breaking Capacity Class', unit: '—', description: 'L = low breaking capacity (glass class); H = high (ceramic/sand class). Must exceed the prospective fault current (Lesson 5)' },
        ],
        engineeringNotes: 'North-American (UL 248) fuses use related but not identical conventions and agency marks; the reading discipline — speed, carry, breaking, voltage — is the same, and the exact standard on the part governs.',
        operatingAssumptions: ['IEC 60127 cartridge-fuse marking convention as the teaching frame.'],
        linkedCalculatorId: 'calc-pro-01-fuse-selection-i2t',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-pro-02-decode-markings',
        title: 'Decode the Parts Bin: One Fuse, One MOV, One TVS',
        scenario: 'Three unlabelled-bin parts must be identified before use: (a) a cartridge fuse marked T2AL250V; (b) a blue radial disc marked 07D471K; (c) an SMB-package diode marked as the SMBJ5.0A class with a visible cathode band. Decode each completely.',
        givenParameters: [
          { symbol: 'Fuse', value: 'T2AL250V', unit: '—', description: 'IEC 60127 style marking' },
          { symbol: 'MOV', value: '07D471K', unit: '—', description: 'Radial-disc family part number' },
        ],
        targetQuantity: 'Full identity of all three parts, with the MOV tolerance band computed',
        steps: [
          { stepNumber: 1, label: 'Decode the fuse, field by field', formulaLatex: 'T = \\text{time-lag},\\quad 2A = \\text{carry},\\quad L = \\text{low breaking},\\quad 250V', substitutionLatex: '\\text{slow-blow } 2\\ \\text{A, low breaking capacity, } 250\\ \\text{V class}', result: 'T2AL250V = time-lag 2 A fuse, L-class breaking capacity, 250 V rating', explanation: 'The T promises inrush tolerance; the L warns that this glass-class part must only interrupt fault currents within its (modest) breaking capacity — a Lesson 5 check against the prospective current of the actual circuit.' },
          { stepNumber: 2, label: 'Decode the MOV and its band', formulaLatex: 'V_{1mA} = 47 \\times 10^1 = 470\\ \\text{V}, \\qquad 470 \\times (1 \\pm 0.10)', substitutionLatex: '423\\ \\text{V} \\le V_{1mA} \\le 517\\ \\text{V}', result: '07D471K = 7 mm disc, 470 V varistor voltage (1 mA), ±10% → 423–517 V', explanation: 'The 07 also tells you the energy class is the small-disc class: correct for its intended duties, not a substitute for a 14 mm or 20 mm part where joules are large (Lesson 4).' },
          { stepNumber: 3, label: 'Place the TVS by its band', formulaLatex: '\\text{band} = \\text{cathode} \\rightarrow \\text{protected line}, \\qquad \\text{anode} \\rightarrow \\text{GND}', substitutionLatex: '\\text{SMBJ5.0A class: unidirectional (suffix A), band to the } +5\\ \\text{V rail}', result: 'Unidirectional TVS: cathode (band) to the rail, anode to ground', explanation: 'The suffix A (vs CA bidirectional) and the band agree: this part clamps positive surges in avalanche and conducts like an ordinary diode in reverse — which is precisely why its orientation is a schematic decision, cross-checked against Folder 22’s TVS lesson.' },
        ],
        finalAnswer: 'Fuse: time-lag 2 A, L breaking, 250 V | MOV: 7 mm, 470 V ±10% (423–517 V) at 1 mA | TVS: unidirectional, band/cathode to the +5 V rail',
        engineeringConclusion: 'Identification is decoding, not recognising: every protection part in this chapter states its physics in its marking, and the worked habit — decode all fields, compute the tolerance band, place by the band — prevents the three classic bin errors.',
      },
    ],
    diagramIds: ['diag-pro-02-packages-identification'],
    calculatorIds: ['calc-pro-01-fuse-selection-i2t'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Fuse speed class and time-current curve identity', 'Breaking-capacity class (L/H) and its ampere figure', 'MOV varistor voltage code + tolerance letter', 'TVS suffix A vs CA and cathode-band convention'],
    commonMistakes: [
      'Replacing a fuse by current alone, losing its speed class (nuisance blows) or breaking class (failure to clear).',
      'Reading MOV code 471 as “471 V” or as a clamping voltage — it is 470 V at a 1 mA test point.',
      'Fitting a unidirectional TVS reversed (a forward diode across the rail) or onto a bipolar signal (clipping at ~0.7 V).',
      'Decoding SMD fuse/PTC marks from another vendor’s table.',
    ],
    benchMeasurementTips: [
      'Verify a suspect fuse with continuity AND by reading its full end-cap marking under magnification before condemning the circuit that blew it.',
      'Check an unknown TVS with a diode-mode DMM both ways: unidirectional reads diode-one-way; bidirectional reads diode-both-ways (two opposed junctions).',
    ],
    mentorPromptSuggestions: [
      'Give me a fuse marking and an MOV part number and make me decode every field, including the tolerance band arithmetic.',
      'My replacement fuse blows at every switch-on but the original never did. Walk me through the speed-letter check before anything else.',
    ],
  },
  {
    id: 'comp-pro-lesson-03',
    chapterId: CH,
    categoryId: CAT,
    lessonNumber: 3,
    title: 'The Mathematical Model: Fuse I²t and Derating, TVS Clamping Power, PTC Hold/Trip With Temperature Derating, and NTC Inrush Energy',
    subtitle: 'Four models run the whole chapter: a fuse element that melts on I²t (not on current), a clamp whose power is VC × IPP, a PTC whose hold current melts away with ambient temperature, and an NTC that trades a cold resistance against a capacitor’s stored energy',
    estimatedMinutes: 36,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['voltage-clamping-protection', 'nonlinear-dependent-passive'],
    canonicalSectionNumbers: [4, 9, 10],
    learningObjectives: [
      'Use melting I²t correctly in both directions: a normal inrush pulse’s I²t must stay below the fuse’s melting I²t (with margin), while a fault’s I²t must exceed it quickly — and derate the fuse’s carry rating for continuous loading and ambient temperature.',
      'Compute a TVS’s peak pulse current from surge voltage and source impedance, IPP = (VS − VC)/Z, and its peak pulse power PPP = VC × IPP for comparison with the waveform-specific rating.',
      'Apply PTC temperature derating: required hold at 23 °C = load ÷ derating factor, trip ≈ 2× hold class at 23 °C, and the running voltage drop/power the PTC itself costs.',
      'Estimate NTC inrush limiting: peak current with and without the cold NTC, and the bulk-capacitor energy E = ½CV² the inrush system must absorb.',
    ],
    prerequisiteLessonIds: ['comp-pro-lesson-02'],
    nextLessonId: 'comp-pro-lesson-04',
    tags: ['I2t melting integral', 'fuse derating', 'TVS clamping', 'peak pulse power', 'PTC hold trip', 'temperature derating', 'NTC inrush', 'mathematical model', '8/20us', '10/1000us'],
    sections: [
      {
        id: 'pro-l03-s1',
        heading: '1. The Fuse Model: Current Rating Carries, I²t Melts (Section 4)',
        bodyParagraphs: [
          'A fuse’s printed current is a CARRY rating: at that current (at reference ambient, in the datasheet’s test holder) it is specified to carry without opening. Melting is a thermal integral: the element opens when the accumulated I²t reaches its MELTING I²t — a short, large pulse and a long, modest overload can deliver the same integral by different routes, which is what the fuse’s time-current curve (Diagram 3 draws a representative one, honestly labelled as representative) expresses. Two deratings guard real designs. CONTINUOUS-LOAD derating: a fuse run at 100% of rating in a warm enclosure ages and nuisance-opens, so design practice keeps continuous load at roughly 75% of rating class (the exact factor follows the fuse standard/manufacturer guidance for the part). AMBIENT derating: datasheet curves reduce the carry rating as ambient rises (and raise it in the cold). Calculator 1 chains both: minimum rating = load ÷ (continuous factor × ambient factor).',
          'The inrush direction is the mirror check: compute the load’s worst normal pulse as I²t (rectangular approximation I² × t is the bench standard) and require the fuse’s melting I²t to exceed it with margin — Lesson 6 uses a 5× worked margin — while a genuine fault (tens of times load current) delivers that integral in milliseconds (Lesson 1’s race). A fuse chosen only by “rating above load current” fails one direction or the other: too small/slow-unaware and it fatigues on inrush (Lesson 7); too large and its let-through exceeds the victim’s withstand.',
        ],
        keyBullets: [
          'Carry rating ≠ melting current. Melting is I²t; the time-current curve is the same fact drawn as time vs current.',
          'Minimum rating = continuous load ÷ (continuous derating × ambient derating) — then verify the inrush I²t direction separately.',
          'Normal pulses must NOT melt (margin below melting I²t); faults MUST clear fast (clearing I²t below victim withstand).',
        ],
        engineeringCallout: { type: 'design-rule', title: 'Every Fuse Selection Is Two Inequalities', text: 'Write both: (1) derated carry ≥ continuous load, and (2) load-pulse I²t × margin ≤ melting I²t ≤ fault clearing requirement. A selection showing only the current rating has done neither — Lesson 6’s Flagship A shows the full worked form.' },
      },
      {
        id: 'pro-l03-s2',
        heading: '2. The Clamp Model and the PTC Model',
        bodyParagraphs: [
          'A TVS (or MOV) under surge is a voltage source of value VC (its clamping voltage at that current) in series with the surge source: the peak pulse current is whatever the source impedance allows, IPP = (VS − VC) ÷ Z, and the device’s peak pulse power is PPP = VC × IPP. Those two entered numbers — the surge the environment can deliver and the impedance behind it — decide whether a 600 W-class SMBJ part is loafing (Calculator 2’s default: 68 W) or dead. Ratings are waveform-bound: the 600 W class figure belongs to the 10/1000 µs test shape; the 8/20 µs shape is the standard surge-CURRENT waveform (Lesson 5 draws both). Comparing a computed PPP against a rating from a different waveform without the datasheet’s derating curves is arithmetic without engineering.',
          'The polymeric PTC is a thermally-driven resistor: below its HOLD current it stays low-resistance; at its TRIP current (≈ 2× hold class at 23 °C — a class relationship, the exact part’s table governs) self-heating drives it to a high-resistance state that chokes the fault to a trickle. Temperature moves both numbers: the datasheet derating curve scales hold down as ambient rises (Calculator 3 uses an entered factor — 0.85 at 40 °C class for the worked example), so a PTC chosen at room temperature can nuisance-trip in a warm enclosure or, worse, its hot-state resistance and drop are forgotten: even untripped, the PTC’s cold resistance drops voltage and dissipates I²R in normal running, priced in Flagship D.',
        ],
      },
      {
        id: 'pro-l03-s3',
        heading: '3. The NTC Inrush Model',
        bodyParagraphs: [
          'An NTC inrush limiter is the PTC’s mirror: HIGH resistance cold, low resistance hot. At switch-on it inserts its cold resistance into the charging path of a bulk capacitor, cutting the peak current from V ÷ Rloop to V ÷ (Rloop + RNTC-cold); as it self-heats its resistance collapses to a small running value (with a small standing loss — the honest cost). The energy it must survive is set by the capacitor it charges: E = ½CV² is stored in the capacitor, and a comparable energy is dissipated in the charging path resistance, dominated by the NTC at switch-on — the part’s maximum allowable capacitance/energy figure on its datasheet is therefore a selection parameter, not trivia (Calculator 5). Its weakness is equally physical: switch off and on again quickly and the still-hot NTC offers almost no limiting — the “second plug-in surge” that Lesson 7 files under missing-protection autopsies.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-pro-05-fuse-derating',
        title: 'Fuse Minimum Rating With Derating, and the Inrush I²t Check',
        latex: 'I_{rating(min)} = \\frac{I_{load}}{k_{cont} \\cdot k_{amb}}, \\qquad I^2t_{pulse} = I_{inrush}^2 \\cdot t_{pulse} \\le \\frac{I^2t_{melt}}{margin}',
        plainText: 'Size the carry rating UP by both deratings, then check the inrush direction: the load’s worst normal pulse integral must sit below the melting integral with margin (5× in the chapter’s flagship)',
        variables: [
          { symbol: 'k_{cont}', name: 'Continuous-Load Derating Factor', unit: '—', description: '≈0.75 class design practice for continuous loading (exact guidance per fuse standard/manufacturer)' },
          { symbol: 'k_{amb}', name: 'Ambient Derating Factor', unit: '—', description: 'From the fuse datasheet curve at the enclosure’s worst ambient (0.90 in the worked example, entered)' },
        ],
        engineeringNotes: 'Calculator 1 implements both directions plus the breaking-capacity comparison. Skipping the ambient factor is how a correctly-chosen fuse becomes a summer nuisance-blower (Lesson 7, fuse fatigue’s cousin).',
        operatingAssumptions: ['Rectangular approximation for pulse I²t.', 'Steady ambient at the fuse’s location inside the enclosure, not room temperature.'],
        linkedCalculatorId: 'calc-pro-01-fuse-selection-i2t',
      },
      {
        id: 'eq-pro-06-ptc-ntc',
        title: 'PTC Hold Derating and NTC Inrush Peak',
        latex: 'I_{hold,23} \\ge \\frac{I_{load}}{k_{amb}}, \\quad I_{trip} \\approx 2 \\cdot I_{hold} \\;(23^\\circ C\\ class), \\qquad I_{peak} = \\frac{V}{R_{loop} + R_{NTC,cold}}, \\quad E_C = \\tfrac{1}{2} C V^2',
        plainText: 'The PTC’s catalogue hold must be inflated by the ambient derating before comparison with the load; the NTC’s cold resistance adds directly to the charging loop and caps the switch-on peak, while ½CV² sizes the energy event',
        variables: [
          { symbol: 'I_{hold,23}', name: 'PTC Hold Current at 23 °C', unit: 'A', description: 'Catalogue figure; the usable hold at ambient is hold × k_amb from the part’s derating curve' },
          { symbol: 'R_{NTC,cold}', name: 'NTC Cold Resistance', unit: 'Ω', description: 'Resistance at switch-on (25 °C class figure); collapses when hot — the restart weakness' },
        ],
        engineeringNotes: 'Calculators 3 and 5 implement these. Trip ≈ 2× hold is a CLASS relationship for polymeric PTCs at room temperature — always confirm against the exact part’s hold/trip table, and remember trip is a time-dependent thermal event, not a threshold snap.',
        operatingAssumptions: ['PTC derating factor entered from the exact part’s curve at the design ambient.', 'NTC event starts from a discharged capacitor and a cold limiter.'],
        linkedCalculatorId: 'calc-pro-03-ptc-selection',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-pro-03-fuse-model',
        title: 'Fuse Model End-to-End: Derated Rating and the Inrush Margin',
        scenario: 'A 12 V accessory load draws 1.5 A continuously and pulses to 6 A for 20 ms at every start (entered values). The enclosure ambient reaches the point where the chosen fuse family’s derating factor is 0.90 (entered from its curve); continuous derating factor 0.75 class. A candidate fuse offers melting I²t = 3.6 A²s (entered). Find the minimum rating and audit the inrush direction.',
        givenParameters: [
          { symbol: 'I_{load}', value: '1.5', unit: 'A', description: 'Continuous load current' },
          { symbol: 'I_{inrush}, t', value: '6 A, 20 ms', unit: '—', description: 'Worst normal start pulse (entered)' },
        ],
        targetQuantity: 'Minimum fuse rating and inrush I²t margin',
        steps: [
          { stepNumber: 1, label: 'Minimum rating after both deratings', formulaLatex: 'I_{rating(min)} = \\frac{1.5}{0.75 \\times 0.90}', substitutionLatex: 'I_{rating(min)} = 2.22\\ \\text{A}', result: 'Minimum rating ≈ 2.22 A → choose the next standard rating at or above, 2.5 A class', explanation: 'Calculator 1 reproduces this. The naive choice — “1.5 A load, fit 2 A” — runs at 83% of rating before ambient is even considered: the fatigue/nuisance recipe of Lesson 7.' },
          { stepNumber: 2, label: 'Inrush pulse integral', formulaLatex: 'I^2t_{pulse} = 6^2 \\times 0.020', substitutionLatex: 'I^2t_{pulse} = 0.72\\ \\text{A}^2\\text{s}', result: 'Load pulse = 0.72 A²s', explanation: 'Rectangular approximation: honest for a flat-topped charging pulse, conservative enough for selection when paired with the margin below.' },
          { stepNumber: 3, label: 'Margin against melting', formulaLatex: 'margin = \\frac{3.6}{0.72}', substitutionLatex: 'margin = 5.0\\times', result: 'Melting I²t is 5.0× the worst normal pulse — the inrush direction PASSES', explanation: 'Five-times headroom absorbs pulse-shape error, specimen spread and ageing. Below ~2×, expect occasional melt-fatigue failures months into service (Lesson 7) — the failure that looks random because it is statistical.' },
        ],
        finalAnswer: 'Minimum rating 2.22 A → fit 2.5 A class | inrush 0.72 A²s vs melting 3.6 A²s = 5.0× margin',
        engineeringConclusion: 'One fuse, two inequalities, both computed: derating sizes the rating upward, I²t verifies the chosen part survives the load’s own worst behaviour. Flagship A in Lesson 6 runs this identical chain as a product decision.',
        thermalAndDeratingCheck: 'Both deratings are already inside Step 1; the residual thermal check is the holder/enclosure: a fuse run hot by its neighbours derates further — the curve is read at the fuse’s own ambient.',
      },
    ],
    diagramIds: ['diag-pro-03-mathematical-model'],
    calculatorIds: ['calc-pro-01-fuse-selection-i2t', 'calc-pro-03-ptc-selection', 'calc-pro-05-ntc-inrush'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Melting I²t and clearing I²t', 'Ambient derating curve', 'TVS PPP at 10/1000 µs and IPP at 8/20 µs', 'PTC hold/trip table and thermal derating curve', 'NTC maximum allowable capacitance / energy'],
    commonMistakes: [
      'Treating the fuse rating as a melting threshold (“it’s a 2 A fuse, it blows at 2 A”) — it carries 2 A; melting is time-and-I²t dependent.',
      'Comparing a computed TVS power against a rating quoted on a different test waveform.',
      'Selecting a PTC by its 23 °C hold for a 40–60 °C enclosure without the derating curve.',
      'Fitting an NTC without checking its maximum-capacitance figure — or expecting it to limit a hot restart.',
    ],
    benchMeasurementTips: [
      'Capture the real inrush with a scope and current probe (or a small shunt): the entered pulse for Calculator 1 should be a measurement, not a hope.',
      'Measure a PTC’s cold resistance and its in-circuit running drop at full load; both belong in the design file next to Calculator 3’s output.',
    ],
    mentorPromptSuggestions: [
      'Give me a load, an ambient factor and an inrush pulse, and make me run both fuse inequalities before naming a rating.',
      'My PTC trips on hot afternoons but never on the bench. Make me redo its selection with the derating curve open.',
    ],
  },
  {
    id: 'comp-pro-lesson-04',
    chapterId: CH,
    categoryId: CAT,
    lessonNumber: 4,
    title: 'Types & Variants: Cartridge & Chip Fuses, PTC Resettables, TVS Unidirectional vs Bidirectional, MOVs, GDTs, ESD Arrays, and Reverse-Polarity Schemes',
    subtitle: 'The shelf, organised by which fault each device eats and how fast: melting metal for sustained current, a self-heating polymer for faults you want forgiven, avalanche silicon for nanoseconds, zinc-oxide discs for joules, gas tubes for the biggest surges — and three ways to refuse reverse polarity',
    estimatedMinutes: 34,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['voltage-clamping-protection', 'nonlinear-dependent-passive', 'active-semiconductor'],
    canonicalSectionNumbers: [5, 6],
    learningObjectives: [
      'Place fuse variants (cartridge glass/ceramic, chip, fast vs time-lag) and state when a one-shot fuse beats a resettable PTC — and when the PTC’s slow, thermal, leaky trip is the wrong tool.',
      'Distinguish unidirectional from bidirectional TVS by circuit need: unidirectional for DC rails (with a fast forward path for negative spikes), bidirectional for AC/bipolar signals — and ESD arrays as multi-channel TVS with signal-grade capacitance.',
      'Contrast MOV and GDT with TVS on the three axes that matter: clamp tightness, speed, and energy appetite — and explain why big-surge stages pair a GDT/MOV front end with a TVS behind it (Lesson 6, Flagship B).',
      'Compare the three reverse-polarity schemes — series diode, P-MOSFET, and fuse-plus-crowbar diode — by standing loss, fault behaviour and cost (priced numerically in Flagship C).',
    ],
    prerequisiteLessonIds: ['comp-pro-lesson-03'],
    nextLessonId: 'comp-pro-lesson-05',
    tags: ['fuse types', 'chip fuse', 'PTC resettable', 'TVS unidirectional bidirectional', 'MOV', 'GDT gas discharge tube', 'ESD array', 'reverse polarity', 'crowbar', 'types variants'],
    sections: [
      {
        id: 'pro-l04-s1',
        heading: '1. Overcurrent Variants: One-Shot Metal vs Self-Healing Polymer (Section 5)',
        bodyParagraphs: [
          'CARTRIDGE fuses (glass tube, L breaking class; ceramic/sand-filled, H class) remain the bench and appliance standard where a human can replace them. CHIP fuses put the same melting element on the PCB — smaller, cheaper, unreplaceable in the field, and therefore chosen where the fault they guard against should never happen (they are the victim’s last word, not a user control). Speed spans FF (very fast, semiconductor protection) through F and M to T/TT (time-lag, inrush-tolerant) under the Lesson 2 grammar. The POLYMERIC PTC refuses to die at all: it trips thermally to a high-resistance state and resets when power is removed and it cools. That forgiveness is its virtue (USB-class ports, Lesson 6 Flagship D; faults caused by users plugging in bad cables) and its limits are physical: tripping takes milliseconds-to-seconds (never nanoseconds), the tripped state still leaks a trickle and drops most of the rail across itself (it gets HOT doing so), its hold current derates hard with temperature (Lesson 3), and after many trips its cold resistance creeps up. Safety-critical and high-energy paths therefore still belong to one-shot fuses; user-facing, self-recovering paths are the PTC’s home.',
          'A third series device appears at switch-on rather than in faults: the NTC inrush limiter of Lesson 3 — not a fault protector at all, but a start-up tamer for capacitive loads, filed here because it shares the PTC’s polymer/ceramic thermal physics with the opposite sign.',
        ],
        keyBullets: [
          'Fuse = precise, fast, one-shot, honest open circuit. PTC = slow, thermal, self-resetting, leaky when tripped, derates with heat.',
          'Chip fuses protect against design-level faults; cartridge fuses where replacement is a service action.',
          'NTC limiters tame start-up, not faults — and not hot restarts.',
        ],
        engineeringCallout: { type: 'classification-boundary', title: 'Resettable Is Not the Same as Safe', text: 'A tripped PTC has NOT disconnected the load: it holds the rail off with a hot, high resistance and a continuous trickle. Where a fault must mean OFF — heating elements, safety paths, high prospective energy — a fuse (or a latching electronic breaker) is the honest device. Choose forgiveness only where a warm, leaky “off” is acceptable.' },
      },
      {
        id: 'pro-l04-s2',
        heading: '2. Overvoltage Variants: TVS, MOV, GDT, and ESD Arrays',
        bodyParagraphs: [
          'The TVS diode is avalanche silicon with a large junction: sub-nanosecond-class response, a tight, well-specified clamp (Lesson 5’s three voltages), and modest energy appetite — the precision instrument of the family. UNIDIRECTIONAL TVS parts serve DC rails: positive surges avalanche at the clamp voltage, negative spikes conduct forward like a power diode (fast, low drop) — exactly right for a rail that should never go negative. BIDIRECTIONAL parts (two junctions back-to-back) clamp symmetrically for AC lines and bipolar signals, at the price of giving up that fast forward path. ESD ARRAYS are TVS junctions by the channel — 2, 4, 8 lines in one package with femtofarad-to-picofarad-class capacitance options for fast data lines — placed at connectors (Lesson 6’s placement diagram), where their job is the human-body ESD event, not bulk surge energy.',
          'The MOV (zinc-oxide varistor) is a voltage-dependent resistor: below its varistor voltage it is megohms, above it the grain boundaries conduct and it absorbs joules far beyond a same-size TVS — the bulk-energy instrument, with a softer, less precise clamp and an ageing mechanism (each surge, and sustained leakage, degrades it — Lesson 7’s end-of-life story). The GAS DISCHARGE TUBE is a sealed spark gap: essentially open (picofarads) until its sparkover voltage, then an arc that can carry enormous surge currents at a low arc voltage — the highest-energy, slowest, least precise device, whose DC sparkover spread and follow-current behaviour confine it to front-end duty, almost always with a TVS behind it for the edge it is too slow to catch. Lesson 6’s staged Flagship B is precisely this family portrait wired in order: GDT/MOV appetite in front, TVS precision behind, a series element between them to make them share fairly.',
        ],
      },
      {
        id: 'pro-l04-s3',
        heading: '3. Reverse-Polarity Schemes: Three Ways to Say No',
        bodyParagraphs: [
          'Reverse polarity is a wiring fault, not a surge, and three schemes refuse it. The SERIES DIODE (Schottky for manners) blocks reverse connection and costs its forward drop on every milliamp of normal running — simple, bulletproof, and priced in Flagship C at 0.9 W for a 2 A load. The P-CHANNEL MOSFET scheme (MOSFET chapter cross-reference) puts the FET’s body diode in the blocking direction at connection; once the rail is correct, gate drive turns the channel fully on and the drop collapses to I × RDS(on) — 0.08 W for the same 2 A in Flagship C — while a reversed connection leaves the body diode reverse-biased and the FET off. The FUSE + CROWBAR DIODE scheme lets normal current bypass the diode entirely (zero standing loss), and on reversal the diode conducts hard and the fuse opens — zero loss in health, a blown fuse as the receipt for the fault. The choice is a product decision: disposable/replaceable (crowbar), efficient and silent (P-MOSFET), or minimal parts (series diode) — Lesson 8’s workflow prices all three.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-pro-07-device-axes',
        title: 'The Three Axes That Separate Every Shunt Protector',
        latex: '\\text{choice} = f(\\,V_{clamp\\ tightness},\\; t_{response},\\; E_{absorb}\\,)',
        plainText: 'TVS wins tightness and speed, MOV wins joules per size, GDT wins raw surge current. No single device wins all three — which is why staged protection (Flagship B) exists',
        variables: [
          { symbol: 'V_{clamp}', name: 'Clamping Behaviour', unit: 'V', description: 'How far above the working rail the protected node rises at rated surge current — tightest for TVS, softest for GDT sparkover' },
          { symbol: 'E_{absorb}', name: 'Energy Appetite', unit: 'J', description: 'Single-event absorption class: ESD array (small) < TVS < MOV < GDT in appetite, reversed in precision' },
        ],
        engineeringNotes: 'Response-time claims need care: a TVS junction itself is sub-nanosecond class, but lead/trace inductance decides what the protected pin actually sees — the placement rule of Lesson 6 outranks the datasheet’s speed figure.',
        operatingAssumptions: ['Class-level comparison; exact parts move within their family’s band, never across families.'],
      },
      {
        id: 'eq-pro-08-reverse-loss',
        title: 'Reverse-Polarity Standing Loss (Diode vs P-MOSFET)',
        latex: 'P_{diode} = I \\cdot V_F, \\qquad P_{MOS} = I^2 \\cdot R_{DS(on)}, \\qquad V_{drop,MOS} = I \\cdot R_{DS(on)}',
        plainText: 'The diode’s loss grows linearly and its drop is fixed at VF; the MOSFET’s drop and loss scale with RDS(on) — at 2 A with the chapter’s entered values the MOSFET scheme wastes 11.25× less (Flagship C, Calculator 4)',
        variables: [
          { symbol: 'V_F', name: 'Diode Forward Voltage', unit: 'V', description: 'Schottky class ≈0.45 V at the worked current (entered from the exact diode’s curve)' },
          { symbol: 'R_{DS(on)}', name: 'MOSFET On-Resistance', unit: 'mΩ', description: '20 mΩ entered for Flagship C’s P-channel class part at its gate drive (MOSFET chapter model)' },
        ],
        engineeringNotes: 'Calculator 4 evaluates both schemes for any entered load. The crowbar scheme’s standing loss is zero by construction — its cost is a fuse replacement per event, which the equation cannot price and Lesson 8’s workflow must.',
        operatingAssumptions: ['Steady DC load; MOSFET fully enhanced at the available gate-source voltage (check the MOSFET chapter’s VGS conditions).'],
        linkedCalculatorId: 'calc-pro-04-reverse-polarity-loss',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-pro-04-uni-vs-bi',
        title: 'Unidirectional or Bidirectional? Two Signals Decide by Arithmetic',
        scenario: 'Two ports need TVS protection. Port A: a +5 V DC rail (normal range 0 to +5.25 V; negative excursions are faults). Port B: a bipolar analogue line swinging −8 V to +8 V in normal operation. A unidirectional SMBJ5.0A-class part (VRWM 5.0 V, clamp ≈9.2 V positive; forward drop ≈1 V class in reverse conduction) is proposed for both. Audit the proposal.',
        givenParameters: [
          { symbol: 'Port\\ A', value: '0 to +5.25 V', unit: 'V', description: 'DC rail; negatives are faults' },
          { symbol: 'Port\\ B', value: '−8 to +8 V', unit: 'V', description: 'Bipolar signal; both polarities are NORMAL' },
        ],
        targetQuantity: 'A defensible device choice for each port',
        steps: [
          { stepNumber: 1, label: 'Port A against the unidirectional part', formulaLatex: 'V_{RWM} = 5.0\\ \\text{V} \\approx \\text{rail}, \\quad V_C \\approx 9.2\\ \\text{V (positive surge)}, \\quad V_{neg} \\approx -1\\ \\text{V class (forward)}', substitutionLatex: '\\text{normal 0…5.25 V: idle} \\;|\\; \\text{surges clamped both ways}', result: 'Port A: unidirectional is CORRECT — idle in normal range, clamps positive surges in avalanche, swallows negative spikes in forward conduction', explanation: 'This is the DC-rail textbook case (Folder 22’s lesson protects rails the same way). The residual check — 5.25 V normal maximum vs 5.0 V VRWM — is Lesson 5’s leakage audit, flagged, not hidden.' },
          { stepNumber: 2, label: 'Port B against the same part', formulaLatex: 'V_{signal} = -8\\ \\text{V} < -V_F \\approx -1\\ \\text{V}', substitutionLatex: '\\text{the TVS forward-conducts on every normal negative half-cycle}', result: 'Port B: REJECTED — the “protector” clips the normal signal at ≈ −1 V and fights the driver continuously', explanation: 'No surge is needed for this failure: ordinary operation is the fault. A unidirectional clamp on a bipolar line is a wiring error with a datasheet.' },
          { stepNumber: 3, label: 'Port B’s correct device class', formulaLatex: 'V_{RWM,bi} > 8\\ \\text{V (both polarities)} \\Rightarrow \\text{bidirectional, } V_{RWM} = 12\\ \\text{V class}', substitutionLatex: '\\text{idle across } -8\\ldots+8\\ \\text{V; clamps symmetrically beyond breakdown}', result: 'Port B: bidirectional TVS, VRWM above the 8 V signal peak (12 V class), clamp checked against the receiver’s absolute maximum', explanation: 'Symmetry is bought by giving up the fast forward path — irrelevant here, because negative voltages are signal, not faults. Device grammar follows signal grammar: that is the whole lesson.' },
        ],
        finalAnswer: 'Port A: unidirectional SMBJ5.0A class — correct (with the Lesson 5 VRWM audit) | Port B: unidirectional REJECTED (clips at ≈−1 V); fit bidirectional, VRWM 12 V class',
        engineeringConclusion: 'Uni vs bi is decided by the signal’s normal range, not by the surge: if a polarity occurs in health, the protector must be idle in that polarity.',
      },
    ],
    diagramIds: ['diag-pro-04-types-variants-gallery'],
    calculatorIds: ['calc-pro-04-reverse-polarity-loss'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['TVS suffix A (unidirectional) vs CA (bidirectional)', 'ESD array capacitance per line vs signal rate', 'MOV disc size vs energy rating', 'GDT DC sparkover tolerance and follow-current notes', 'PTC trip time vs fuse clearing time'],
    commonMistakes: [
      'Specifying a PTC where a fault must mean a true, cool, zero-leak disconnect.',
      'Putting a unidirectional TVS on a bipolar signal (Lesson 4’s worked rejection).',
      'Expecting a GDT alone to protect a fast input — its sparkover is too slow and too loose for the leading edge.',
      'Choosing the series diode for a battery product without pricing its all-day standing loss (Flagship C).',
    ],
    benchMeasurementTips: [
      'Diode-test an unknown TVS both directions before fitting: one-way = unidirectional, symmetric = bidirectional, short both ways = already dead (Lesson 7).',
      'Feel (carefully, low-voltage bench only) a tripped PTC: its working state is HOT — if a design cannot tolerate that heat nearby, it cannot use a PTC there.',
    ],
    mentorPromptSuggestions: [
      'Describe a signal’s normal voltage range and make me choose uni vs bidirectional TVS — and defend the losing polarity.',
      'Give me a fault that must mean OFF and make me argue fuse vs PTC from trip physics, not from convenience.',
    ],
  },
];
