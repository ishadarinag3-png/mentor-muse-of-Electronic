import type { ComponentLesson } from '../../types';

const CH = 'comp-ch-11-electromechanical-frequency';
const CAT = 'comp-cat-11-electromechanical-frequency';

export const EM_LESSONS_PART_1: ComponentLesson[] = [
  {
    id: 'comp-em-lesson-01',
    chapterId: CH,
    categoryId: CAT,
    lessonNumber: 1,
    title: 'Electromechanical Fundamentals: Contacts, Actuation, Bounce, Arcing, and Mechanical vs Electrical Life',
    subtitle: 'The components in this chapter move: a coil pulls an armature, a finger pushes a contact, a quartz bar vibrates. Every electrical figure they carry is therefore hostage to mechanics — contact resistance, bounce, arcs, wear — and this lesson is the vocabulary those hostages are negotiated in',
    estimatedMinutes: 32,
    difficulty: 'Foundation',
    deviceClassificationsCovered: ['electromechanical'],
    canonicalSectionNumbers: [1, 2],
    learningObjectives: [
      'Explain how a relay converts coil current into contact force (armature, spring, magnetic circuit) and why contact force decides contact resistance and rating.',
      'Define contact bounce, arcing, wetting current, and contact welding, and state what each does to a real circuit.',
      'Distinguish MECHANICAL life (operations with no load) from ELECTRICAL life (operations at rated load) and explain why they differ by orders of magnitude.',
      'State why frequency components belong in this chapter: a crystal is a mechanical resonator whose motion IS the electrical signal.',
    ],
    prerequisiteLessonIds: ['comp-res-lesson-01'],
    nextLessonId: 'comp-em-lesson-02',
    tags: ['relay', 'contact bounce', 'arcing', 'mechanical life', 'electrical life', 'actuation', 'contact resistance', 'electromechanical fundamentals', 'crystal resonator'],
    sections: [
      {
        id: 'em-l01-s1',
        heading: '1. Actuation: Turning Electricity (or a Finger) into Contact Force (Sections 1–2)',
        bodyParagraphs: [
          'An electromechanical component does electrical work by MOVING something. In a relay, current in a coil magnetises an iron circuit and pulls a hinged armature against a return spring; the armature carries (or pushes) the moving CONTACT, which lands on a fixed contact with a force set by the spring and the magnetic pull. In a switch, the actuator is a finger, a lever, or a cam doing the same job directly. In a DC motor the motion never stops: commutator and brushes are a rotary switch re-connecting windings many times per revolution. In a quartz crystal the motion is microscopic — a piezoelectric bar flexing at its resonant frequency — but it is motion all the same, which is why crystals have drive-level limits and shock sensitivity, and why this chapter groups frequency components with relays and switches.',
          'CONTACT FORCE is the hidden variable behind almost every datasheet figure in the chapter. Two metal surfaces touch only at microscopic spots; higher force flattens more spots, so contact resistance falls (milliohms class for a healthy power contact) and the contact can carry more current before the spots soften and weld. Too little force — a weak spring, a coil run below its must-operate voltage, dirt or oxide films on the surface — and the same contact runs hot, intermittent, or deaf to small signals. A minimum WETTING CURRENT exists for many contact materials: below it, surface films are never punctured and the contact can read open to a feeble logic signal even while it happily switches a lamp. Contacts are specified for a job, not in the abstract.',
        ],
        keyBullets: [
          'Relay chain: coil current → magnetic pull → armature motion → contact force → contact resistance → current rating.',
          'Crystal chain: drive voltage → piezoelectric flexure → resonant motion → frequency. Motion first, electricity second, in both.',
          'Wetting current: a power contact switching microamp logic signals can be LESS reliable than the same contact switching its rated load.',
        ],
        engineeringCallout: { type: 'design-rule', title: 'Name the Moving Part First', text: 'For every device in this chapter ask: what moves, what pushes it, what stops it, and what wears? The answers predict the failure modes (Lesson 7) before the datasheet is even opened.' },
      },
      {
        id: 'em-l01-s2',
        heading: '2. Bounce and Arcing: the Two Ways a Closing Contact Lies',
        bodyParagraphs: [
          'CONTACT BOUNCE: a closing contact does not land once — it rebounds, typically for milliseconds (the exact figure is a datasheet/measured property of the specific switch, Lesson 5), producing a burst of make-break pulses where the schematic shows one clean edge. A counter, an interrupt pin, or an encoder input sees every pulse as an event: Lesson 6 designs the debounce cure (RC + Schmitt, Calculator 4; firmware sampling is the other cure, cross-referenced to the Logic chapter), and Lesson 7 shows the miscounts that follow when nobody does. Opening has its own violence: interrupting current through any inductance — including wiring inductance — strikes an ARC across the separating contacts. The arc is a plasma that keeps the circuit alive after the metal parts, erodes contact material with every operation, and is the main reason DC ratings are lower than AC ratings at the same current (AC crosses zero 100–120 times per second and gives the arc chances to extinguish; DC never does).',
          'Arcing is also why contact material and gap are engineering choices: silver-alloy contacts for power, gold-flashed contacts for dry (small-signal) circuits where an arc never cleans the surface, sealed/reed relays where the atmosphere itself is controlled. The suppression components of other chapters (flyback diodes, RC snubbers — Capacitors chapter) exist largely to decide WHERE the inductive energy goes at switch-off, so it does not go into an arc across your contacts.',
        ],
        engineeringCallout: { type: 'measurement-tip', title: 'See Bounce Once, Believe It Forever', text: 'Wire a tact switch to a scope (or a fast counter) and press it: the burst of edges over a few milliseconds is the single most instructive waveform in this chapter. Every debounce design afterwards is sized against a waveform you have personally seen.' },
      },
      {
        id: 'em-l01-s3',
        heading: '3. Two Lifetimes: Mechanical Life Is Not Electrical Life',
        bodyParagraphs: [
          'Datasheets quote two endurance figures and confusing them is a classic specification error. MECHANICAL LIFE is operations with the contacts switching NOTHING (or negligible load): it counts spring fatigue, hinge wear, and mechanism survival — millions of operations class for a small relay. ELECTRICAL LIFE is operations at the STATED rated load: each loaded operation erodes contact material by arcing, so electrical life is far shorter — a hundred-thousand-operations class figure at full rating is typical of the small power-relay class (exact part governs both numbers). Between the corners, life is a curve: switching half the rated current buys substantially more operations; switching an inductive load without suppression spends them far faster. A relay that clicks happily on the bench (mechanical life intact) can still have contacts eroded to uselessness (electrical life spent) — Lesson 7 uses exactly that symptom split.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-em-01-contact-power',
        title: 'Contact Dissipation (Why Force and Resistance Are a Thermal Budget)',
        latex: 'P_{contact} = I^2 \\cdot R_{contact}',
        plainText: 'The closed contact is a small resistor in series with the load. Its dissipation heats the contact spots: at 10 A, even 10 milliohms dissipates 1 W exactly where the metal is thinnest',
        variables: [
          { symbol: 'R_{contact}', name: 'Contact Resistance', unit: 'Ω (mΩ class)', description: 'Set by contact force, material, and surface condition; rises with erosion and contamination — a wear indicator, not a constant' },
          { symbol: 'I', name: 'Contact Current', unit: 'A', description: 'The LOAD current through the closed contact — the rating budget of Lesson 5' },
        ],
        engineeringNotes: 'Worked scale: 10 A through a degraded 50 mΩ contact dissipates 5 W at the contact — the path from erosion to welding is thermal. Contact-resistance measurement (four-wire, at rated-class current) is the Lesson 7 health check.',
        operatingAssumptions: ['Closed, settled contact (not mid-bounce or arcing).', 'Contact resistance measured at a current representative of service.'],
      },
      {
        id: 'eq-em-02-operations-rate',
        title: 'Life Spent per Day (Turning an Endurance Figure into a Service Interval)',
        latex: 'N_{day} = f_{op} \\cdot t_{day}, \\qquad Life_{days} = \\frac{N_{rated}}{N_{day}}',
        plainText: 'Endurance is quoted in operations; products live in days. Multiply the switching rate by the hours run to get operations per day, then divide the rated electrical life by it — the worked calculation does this for a cycling controller',
        variables: [
          { symbol: 'f_{op}', name: 'Operation Rate', unit: 'operations/hour', description: 'How often the contacts actually switch in the application — often far higher than the designer first assumes' },
          { symbol: 'N_{rated}', name: 'Rated Electrical Life', unit: 'operations', description: 'At the STATED load from the exact datasheet — derate mentally for inductive or lamp loads (Lesson 5)' },
        ],
        engineeringNotes: 'This trivial arithmetic kills more relay products than any arc: a thermostat cycling 6 times an hour spends a 100,000-operation electrical life in about 2 years of continuous service.',
        operatingAssumptions: ['Steady average switching rate.', 'Load at or below the conditions of the rated-life figure.'],
        linkedCalculatorId: 'calc-em-02-relay-coil-driver',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-em-01-life-arithmetic',
        title: 'How Long Does a 100,000-Operation Relay Live in a Cycling Controller?',
        scenario: 'A small power-relay CLASS part (electrical life 100,000 operations at its rated resistive load — class figure, exact part governs; mechanical life 10,000,000 operations class) switches a heater in a controller that cycles 6 times per hour, 24 hours a day. Find operations per day, service life on electrical endurance, and the life the MECHANICAL figure would (wrongly) promise.',
        givenParameters: [
          { symbol: 'N_{rated}', value: '100,000', unit: 'operations', description: 'Electrical life at rated load (class figure)' },
          { symbol: 'f_{op}', value: '6', unit: 'operations/hour', description: 'Controller cycling rate' },
        ],
        targetQuantity: 'Operations per day and expected service life, electrical vs mechanical',
        steps: [
          { stepNumber: 1, label: 'Operations per day', formulaLatex: 'N_{day} = 6 \\times 24', substitutionLatex: 'N_{day} = 144\\ \\text{operations/day}', result: '144 operations per day', explanation: 'Continuous-duty cycling is relentless: even a gentle 6-per-hour loop is over 50,000 operations a year.' },
          { stepNumber: 2, label: 'Electrical service life', formulaLatex: 'Life = \\frac{100{,}000}{144}', substitutionLatex: 'Life \\approx 694\\ \\text{days} \\approx 1.9\\ \\text{years}', result: '≈ 1.9 years at rated load', explanation: 'That is the honest planning figure — and it shortens further if the load is inductive or has lamp-style inrush (Lesson 5 derating).' },
          { stepNumber: 3, label: 'The mechanical-life illusion', formulaLatex: 'Life_{mech} = \\frac{10{,}000{,}000}{144}', substitutionLatex: 'Life_{mech} \\approx 69{,}444\\ \\text{days} \\approx 190\\ \\text{years}', result: '190 years — a meaningless promise for a loaded contact', explanation: 'The mechanism would indeed survive; the contacts will not. Specify, warranty, and maintenance-plan against ELECTRICAL life at the real load, always.' },
        ],
        finalAnswer: '144 ops/day | electrical life ≈ 694 days (≈1.9 yr) | mechanical figure would claim ≈190 yr — ignore it for loaded service',
        engineeringConclusion: 'Two lifetimes, two different components wearing out: the mechanism and the contact surface. Every selection in Lesson 8 starts by asking which one the application spends faster.',
      },
    ],
    diagramIds: ['diag-em-01-electromechanical-fundamentals'],
    calculatorIds: ['calc-em-02-relay-coil-driver'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Mechanical life vs electrical life (at stated load)', 'Contact resistance (initial, at stated test current)', 'Bounce time (make and break)', 'Minimum switching load / wetting current'],
    commonMistakes: [
      'Quoting mechanical life as the product lifetime for a loaded relay.',
      'Feeding a counter/interrupt from a raw switch contact and debugging the bounce burst as “multiple presses”.',
      'Assuming a contact that switches 10 A can also switch 10 µA reliably (wetting/film problem).',
      'Interrupting DC inductive loads with no suppression and blaming the relay for the arc erosion the circuit designed in.',
    ],
    benchMeasurementTips: [
      'Measure contact resistance four-wire (Kelvin) at a representative current; a two-wire DMM reading mostly measures its own leads.',
      'Scope a switch closure once per new switch type and record the bounce duration — that number sizes Calculator 4.',
    ],
    mentorPromptSuggestions: [
      'Give me a cycling rate and a relay endurance figure and make me compute the service life before revealing which life figure applies.',
      'Describe a contact symptom and make me decide whether it is bounce, arcing erosion, or a wetting-current failure.',
    ],
  },
  {
    id: 'comp-em-lesson-02',
    chapterId: CH,
    categoryId: CAT,
    lessonNumber: 2,
    title: 'Device Families, Packages & Terminal Identification: Relays, Switches, and Connectors',
    subtitle: 'Terminal identification taught by drawings and by meter: the relay internal structure and terminal layout (which VARIES by model — identify by datasheet and continuity, never by memory), the 6 mm tact switch’s internally-paired pins, the ULN2003 DIP-16 pinout, and connector discipline',
    estimatedMinutes: 34,
    difficulty: 'Foundation',
    deviceClassificationsCovered: ['electromechanical', 'active-semiconductor'],
    canonicalSectionNumbers: [3, 5],
    learningObjectives: [
      'Draw a relay’s internal structure (coil, armature, COM/NO/NC contacts) and explain how to identify an unknown relay’s terminals with a datasheet plus a continuity/resistance meter.',
      'Wire a 6×6 mm tact switch correctly by understanding its internally-connected pin pairs — and verify the pairing with a meter instead of assuming corner-to-corner switching.',
      'State the ULN2003 DIP-16 pinout (inputs 1–7, GND 8, COM 9, outputs 16–10) and the role of its integral clamp diodes.',
      'Apply connector discipline: keying, pin-1 marking, mating-cycle class, and why a connector’s current rating is per-pin at a stated temperature rise.',
    ],
    prerequisiteLessonIds: ['comp-em-lesson-01'],
    nextLessonId: 'comp-em-lesson-03',
    tags: ['relay pinout', 'terminal identification', 'tact switch pins', '6x6 tact switch', 'ULN2003 pinout', 'continuity test', 'COM NO NC', 'connector pin 1', 'SRD-05VDC-SL-C'],
    sections: [
      {
        id: 'em-l02-s1',
        heading: '1. The Relay: Structure First, Terminals by Evidence (Section 3)',
        bodyParagraphs: [
          'Inside the relay (Diagram 2, drawn in full): a COIL wound on the magnetic circuit, an ARMATURE that the coil attracts, a return spring, and a contact set — COM (the moving common), NO (normally open: makes with COM when the coil is energised), and NC (normally closed: makes with COM at rest). A changeover (SPDT) relay brings out all three; a simpler SPST relay may bring out only COM + NO. The Songle SRD-05VDC-SL-C CLASS part used across this chapter is a 5 V-coil SPDT sugar-cube relay — but its exact terminal LAYOUT is a property of that part’s datasheet drawing, and other relays in identical-looking cubes arrange coil and contact pins differently. There is NO universal relay pinout, and this chapter will not print one as if there were.',
          'The identification procedure is the lesson: (1) read the part number and open ITS datasheet drawing; (2) with power OFF, find the coil with a DMM — the coil pair measures its DC resistance (tens-to-hundreds of ohms class; ~70 Ω class for the 5 V SRD anchor), while contact pairs measure open or short; (3) unpowered, confirm COM–NC continuity and COM–NO open; (4) energise the coil at its rated voltage (current-limited supply first time) and confirm the changeover clicks over — COM–NO now continuous, COM–NC open. Four steps, no memorised pin positions, works for every relay ever made — including the one in your hand whose cube looks exactly like the last one.',
        ],
        keyBullets: [
          'Coil pair: measures the coil resistance (SRD-05 class ≈ 70 Ω). Contact pairs: open or short, never a mid resistance.',
          'COM is found by the changeover test: it is the terminal that swaps partners when the coil is energised.',
          'Terminal layouts VARY by model — the datasheet drawing plus the meter is the identification; a remembered layout is a guess.',
        ],
        engineeringCallout: { type: 'safety-warning', title: 'Never Power an Unidentified Relay', text: 'Putting supply across a contact pair — or coil voltage onto a contact circuit — can weld contacts or put coil drive into a load circuit. Identify unpowered, with the meter, first. The procedure above takes two minutes; the damage takes one second.' },
      },
      {
        id: 'em-l02-s2',
        heading: '2. The 6 mm Tact Switch Trap: Pins That Are Already Connected',
        bodyParagraphs: [
          'The ubiquitous 6×6 mm tactile switch has four legs but only TWO electrical nodes: its pins are internally connected in pairs (on the common pattern, the two pins on each side are one node, and pressing the button bridges the two sides — Diagram 2 draws the pairing explicitly; verify YOUR part with a continuity meter, because the discipline, not the memorised pattern, is the skill). The classic first-build fault follows directly: a learner wires across two pins of the SAME pair and the “switch” reads permanently closed; or wires diagonally by luck and it works, then a re-layout breaks it. The meter settles it in ten seconds: unpressed, one pair beeps together; pressed, the pairs join.',
          'The same identify-by-evidence discipline covers connectors. A connector is a promise about geometry: pin 1 is marked (dot, triangle, notch, silkscreen), housings are keyed so they mate one way, and every rating is conditional — current per pin at a stated temperature rise with a stated number of pins loaded, mating cycles in the tens-to-thousands class by family. Trust the marking and the datasheet, derate when many pins carry current together, and never infer a pinout from a photograph of a similar-looking connector.',
        ],
      },
      {
        id: 'em-l02-s3',
        heading: '3. ULN2003 DIP-16: a Driver with a Printed Map',
        bodyParagraphs: [
          'The ULN2003 is the chapter’s standard relay/stepper driver: seven Darlington channels in a DIP-16 whose pinout IS standard for the part and is drawn in Diagram 2 — inputs IN1–IN7 on pins 1–7, GND on pin 8, COM on pin 9, and outputs OUT1–OUT7 on pins 16 down to 10 (OUT1 = pin 16, OUT7 = pin 10). COM connects to the load supply rail and ties the integral clamp (flyback) diodes of all seven channels to that rail: with COM wired to the coil supply, every channel has its Folder-02 flyback protection built in. Leave COM unconnected and the diodes protect nothing — the single most common ULN2003 design error. Each channel is a Darlington, so its saturation voltage is higher than a single transistor’s (about a volt class at 100 mA class loads — exact part governs), which Lesson 6 prices into the stepper design.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-em-03-coil-resistance-id',
        title: 'Coil Identification by Resistance (the Meter Finds the Coil)',
        latex: 'R_{coil} = \\frac{V_{coil(nom)}}{I_{coil(nom)}}',
        plainText: 'A relay’s nominal coil voltage and current imply its coil resistance — for the SRD-05 class, 5 V at about 71 mA implies about 70 ohms. A terminal pair measuring that class of resistance IS the coil; contact pairs measure open or short instead',
        variables: [
          { symbol: 'R_{coil}', name: 'Coil DC Resistance', unit: 'Ω', description: 'Measured unpowered with a DMM; temperature-dependent (copper), so allow a class tolerance around the implied figure' },
          { symbol: 'I_{coil(nom)}', name: 'Nominal Coil Current', unit: 'mA', description: 'From the exact relay datasheet (SRD-05VDC-SL-C class ≈ 71 mA)' },
        ],
        engineeringNotes: 'The worked calculation runs the full identification arithmetic. A pair measuring a few ohms is NOT a coil on this class of relay — it is a closed contact pair plus lead resistance.',
        operatingAssumptions: ['Relay unpowered and out of circuit (or with parallel paths accounted for).', 'Room-temperature coil.'],
        linkedCalculatorId: 'calc-em-02-relay-coil-driver',
      },
      {
        id: 'eq-em-04-darlington-drop',
        title: 'ULN2003 Channel Drop (the Price of the Darlington)',
        latex: 'V_{load} = V_{supply} - V_{CE(sat)}, \\qquad I_{ch} = \\frac{V_{load}}{R_{load}}',
        plainText: 'Each ULN2003 output drops its saturation voltage (about a volt class) before the load sees the supply. Coil and stepper currents must be computed with the REDUCED voltage — Lesson 6 works the numbers',
        variables: [
          { symbol: 'V_{CE(sat)}', name: 'Darlington Saturation Voltage', unit: 'V', description: 'Current-dependent; entered from the exact ULN2003 datasheet at the channel current' },
          { symbol: 'I_{ch}', name: 'Channel Current', unit: 'mA', description: 'Per-channel load current; package total dissipation limits how many channels run hard together (Lesson 5)' },
        ],
        engineeringNotes: 'COM (pin 9) to the load rail is what connects the clamp diodes; the equation assumes the diode path exists because COM is wired.',
        operatingAssumptions: ['Channel fully on (input driven to the logic-high the datasheet specifies).', 'Steady DC load.'],
      },
    ],
    workedCalculations: [
      {
        id: 'wc-em-02-identify-relay',
        title: 'Identifying an Unmarked Sugar-Cube Relay with Only a DMM',
        scenario: 'An unmarked 5-pin relay of the SRD class is on the bench. Its datasheet family says the 5 V coil draws ≈ 71 mA nominal. Unpowered DMM readings: pair A–B measures 70.5 Ω; C–D measures continuity (0.2 Ω); C–E measures open; all other pairs open. Identify every terminal group, predict the coil current at 5 V, and state the energised-state check.',
        givenParameters: [
          { symbol: 'R_{A-B}', value: '70.5', unit: 'Ω', description: 'Only pair with a mid-range resistance' },
          { symbol: 'I_{nom}', value: '71', unit: 'mA', description: 'Datasheet-family nominal coil current at 5 V' },
        ],
        targetQuantity: 'Terminal identification and predicted coil current',
        steps: [
          { stepNumber: 1, label: 'Find the coil from the implied resistance', formulaLatex: 'R_{implied} = \\frac{5}{0.071}', substitutionLatex: 'R_{implied} \\approx 70.4\\ \\Omega \\approx R_{A-B} = 70.5\\ \\Omega', result: 'Pair A–B is the COIL', explanation: 'Only the coil can present tens of ohms. The match to the datasheet-implied figure (within a fraction of a percent here) confirms both the pair and the 5 V coil class.' },
          { stepNumber: 2, label: 'Assign COM, NC, NO from the rest-state pattern', formulaLatex: '\\text{C-D closed, C-E open (rest)}', substitutionLatex: 'C = COM,\\quad D = NC,\\quad E = NO', result: 'C is the common: it rests with D, so D = NC and the remaining contact E = NO', explanation: 'COM is the terminal shared by the closed pair and the open pair — the changeover pivot. No pin POSITION was assumed anywhere in this identification.' },
          { stepNumber: 3, label: 'Predict and verify energised behaviour', formulaLatex: 'I_{coil} = \\frac{5}{70.5}', substitutionLatex: 'I_{coil} \\approx 70.9\\ \\text{mA}', result: 'Expect ≈ 71 mA coil draw; energised: C–E continuous, C–D open, audible click', explanation: 'Calculator 2 reproduces the current. If the energised check does not swap the pairs, the part is faulty or the coil pair is being under-driven (must-operate voltage, Lesson 5) — the identification method itself has already done its job.' },
        ],
        finalAnswer: 'A–B = coil (≈70 Ω, ≈71 mA at 5 V) | C = COM, D = NC, E = NO | energised check: C–E closes, C–D opens',
        engineeringConclusion: 'Datasheet-implied resistance plus rest-state continuity identifies any relay without a pinout drawing — the method this chapter substitutes for the universal pinout that does not exist.',
      },
    ],
    diagramIds: ['diag-em-02-packages-terminal-identification'],
    calculatorIds: ['calc-em-02-relay-coil-driver'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Terminal diagram OF THE EXACT PART (never a sibling model)', 'Coil resistance / nominal coil current', 'Contact arrangement (SPST / SPDT changeover)', 'ULN2003: COM pin function and per-channel / package current limits'],
    commonMistakes: [
      'Wiring a relay from a remembered pinout of a different model in the same cube.',
      'Wiring a tact switch across one internal pair (permanently closed) or assuming diagonal pins without a meter check.',
      'Leaving ULN2003 COM (pin 9) unconnected and losing all seven clamp diodes.',
      'Assuming connector pin 1 from a photo instead of the moulded/silkscreen mark on the part in hand.',
    ],
    benchMeasurementTips: [
      'Identify relays unpowered: coil-resistance pair first, COM by rest-state continuity, then a current-limited energised changeover check.',
      'Continuity-check every new tact-switch batch: press and probe until the pairing of YOUR parts is a measurement, not an assumption.',
    ],
    mentorPromptSuggestions: [
      'Give me a set of unpowered DMM readings for an unknown relay and make me identify coil, COM, NC and NO step by step.',
      'My tact switch reads closed all the time. Walk me through the pin-pairing check before I touch the firmware.',
    ],
  },
  {
    id: 'comp-em-lesson-03',
    chapterId: CH,
    categoryId: CAT,
    lessonNumber: 3,
    title: 'The Mathematical Model: Coil Power, Contact Derating, the Crystal Load Equation, Quadrature Decoding, and the Motor Stall/Run Model',
    subtitle: 'Five models run the whole chapter: the coil as a resistor, a contact rating that shrinks with load type, CL = C1·C2/(C1+C2) + Cstray, quadrature edges counted ×4, and a motor whose current is set by the back-EMF it has not yet generated',
    estimatedMinutes: 36,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['electromechanical'],
    canonicalSectionNumbers: [4, 9, 10],
    learningObjectives: [
      'Compute coil current and power from nominal voltage and coil resistance, and state the must-operate margin question the model raises.',
      'Apply contact-rating derating: why the same contact carries less DC than AC, and less into an inductive or lamp load than a resistive one.',
      'Use the crystal load equation in both directions (CL from fitted caps; required caps from a CL target and stray estimate) — consistent with the Capacitors chapter.',
      'Decode a quadrature encoder (×1/×2/×4), convert PPR to counts per revolution and degrees per count, and model a DC motor’s stall vs run current from winding resistance and back-EMF.',
    ],
    prerequisiteLessonIds: ['comp-em-lesson-02'],
    nextLessonId: 'comp-em-lesson-04',
    tags: ['coil power', 'contact derating', 'crystal load capacitance', 'CL equation', 'quadrature encoder', 'PPR', 'stall current', 'back-EMF', 'mathematical model'],
    sections: [
      {
        id: 'em-l03-s1',
        heading: '1. Coil Power and the Derating Mindset (Section 4)',
        bodyParagraphs: [
          'At DC steady state a relay coil is a resistor: I = V/R, P = V·I (Calculator 2; the SRD-05 class anchor is 5 V across ≈ 70 Ω → ≈ 71 mA and ≈ 0.36 W). Two refinements keep the model honest: copper resistance rises ≈ 0.4%/°C class with temperature, so a hot coil draws a little less; and PULL-IN is decided not at nominal voltage but at the must-operate corner (Lesson 5) — the model’s job is to make you ask what the coil sees at the worst supply, not the typical one. The CONTACT side has the opposite shape: its rating is a ceiling that DERATES with everything that makes interruption harder — DC instead of AC (no zero crossings to kill the arc), inductive load (stored energy feeds the arc), lamp/motor load (cold-filament or stall inrush many times the running current). Datasheets publish the resistive headline and derating curves or separate inductive figures; the engineer’s model is: start from the rating FOR YOUR LOAD TYPE, then keep margin.',
          'A usable first model for inrush loads: a tungsten lamp’s cold resistance is roughly a tenth of its hot resistance (physics class figure), so a “1 A lamp” presents a ~10 A class make-surge; a motor presents its stall current at every start (model below). Contacts weld on MAKE against inrush and erode on BREAK against inductance — different halves of the cycle punish different design omissions.',
        ],
        keyBullets: [
          'Coil: I = V/R with R entered hot-or-cold honestly; power sets the driver and supply budget.',
          'Contacts: the headline rating is RESISTIVE. DC, inductive, lamp and motor loads each derate it — by the datasheet’s curves, not by optimism.',
          'Make-surge (inrush) and break-arc (inductance) are separate stresses; a design must survive both.',
        ],
        engineeringCallout: { type: 'design-rule', title: 'Rate the Contact for the Load It Actually Sees', text: '“10 A relay” means 10 A resistive under stated conditions. The same contacts switching a 10 A DC motor are a welding experiment. Find the figure (or curve) for your load type and voltage, then add margin — Lesson 8 makes it a workflow step.' },
      },
      {
        id: 'em-l03-s2',
        heading: '2. The Crystal Load Equation and Quadrature Counting',
        bodyParagraphs: [
          'A Pierce oscillator’s crystal is loaded by the series combination of its two leg capacitors plus layout stray: CL = (C1·C2)/(C1+C2) + Cstray — the same equation as the Capacitors chapter’s Diagram diag-cap-10, used identically here (Calculator 1). With equal legs C1 = C2 = C, the series term is C/2, so the design direction is C = 2·(CL − Cstray): for CL = 18 pF and a 5 pF stray estimate, C = 26 pF per leg (worked calculation). Fit a different CL than the crystal was cut for and the frequency pulls off target by a ppm-class amount — invisible on an MCU clock, decisive on a 32.768 kHz RTC crystal, where the load is small (12.5 pF class targets are common) and stray is a large fraction of it.',
          'QUADRATURE decoding is the chapter’s counting model. An incremental encoder outputs two square waves, A and B, a quarter-cycle apart; the ORDER of their edges gives direction, and counting edges gives position: ×1 (one edge of A), ×2 (both edges of A), or ×4 (both edges of both channels) per cycle. A P-pulse-per-revolution encoder at ×4 therefore yields 4P counts/rev and 360/(4P) degrees per count (Calculator-adjacent arithmetic in the worked steps of Lesson 6’s encoder project and the quiz): 24 PPR → 96 counts/rev → 3.75°/count. The model’s assumption — clean edges — is exactly what contact bounce violates in mechanical encoders, which is why Lesson 7 treats miscounts as a bounce problem, not a firmware mystery.',
        ],
      },
      {
        id: 'em-l03-s3',
        heading: '3. The Motor Model: Back-EMF Is the Speed Governor',
        bodyParagraphs: [
          'A brushed DC motor is a resistor (winding R), an inductor, and a speed-dependent voltage source (back-EMF E, proportional to speed) in series. Terminal equation: V = I·R + E. At standstill E = 0, so the STALL (and starting) current is Istall = V/R — the largest current the motor will ever draw (Calculator 3). As it spins up, E rises, current falls, and the running point settles where torque balances load. The stall-to-run ratio of several-times is a CLASS behaviour of small DC motors — the exact ratio is motor-specific and this chapter always computes it from entered values rather than quoting a universal figure. Design consequences are immediate: drivers, supplies, fuses and connectors are sized at stall; run current only sizes the thermal average. A stepper motor obeys a cousin model — per-phase resistance sets the current a chopper driver regulates — and Lesson 6 drives one through the ULN2003 with its Darlington drop subtracted first (Lesson 2’s equation).',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-em-05-crystal-load',
        title: 'Crystal Load Capacitance (Both Directions)',
        latex: 'C_L = \\frac{C_1 \\cdot C_2}{C_1 + C_2} + C_{stray}, \\qquad C_1 = C_2 = 2\\,(C_L - C_{stray})',
        plainText: 'The load the crystal actually sees is the series combination of its leg capacitors plus stray. Equal legs make the design direction trivial — and identical to the Capacitors chapter treatment (diag-cap-10)',
        variables: [
          { symbol: 'C_L', name: 'Load Capacitance', unit: 'pF', description: 'Specified in the CRYSTAL datasheet (18 pF and 12.5 pF are common class targets; the exact part governs)' },
          { symbol: 'C_{stray}', name: 'Stray Capacitance', unit: 'pF', description: 'Pins + pads + traces, estimated for the actual layout (a few pF class); the dominant uncertainty at small CL' },
        ],
        engineeringNotes: 'Calculator 1 implements both directions and re-checks the achieved CL. A negative or tiny result means the stray estimate already meets or exceeds the target — a layout problem, not a capacitor choice.',
        operatingAssumptions: ['Pierce topology with the crystal between the two leg capacitors.', 'Equal-leg design (the standard starting point).'],
        linkedCalculatorId: 'calc-em-01-crystal-load-capacitance',
      },
      {
        id: 'eq-em-06-motor-quadrature',
        title: 'Motor Terminal Equation and Quadrature Resolution',
        latex: 'V = I \\cdot R + E, \\qquad I_{stall} = \\frac{V}{R}, \\qquad \\theta_{count} = \\frac{360^\\circ}{4 \\cdot PPR}',
        plainText: 'Back-EMF E grows with speed and throttles the current; at standstill the winding resistance alone sets the stall current. A quadrature encoder decoded ×4 resolves 360/(4·PPR) degrees per count',
        variables: [
          { symbol: 'E', name: 'Back-EMF', unit: 'V', description: 'Proportional to speed; zero at stall, near the supply (minus I·R) at run' },
          { symbol: 'PPR', name: 'Pulses per Revolution', unit: 'pulses/rev', description: 'Per channel, from the encoder datasheet; ×4 decoding multiplies it into counts/rev' },
        ],
        engineeringNotes: 'Calculator 3 evaluates the motor half. The encoder half is exact integer arithmetic — 24 PPR ×4 = 96 counts/rev = 3.75°/count — and appears in Lesson 6 and the quiz.',
        operatingAssumptions: ['Brushed DC motor, steady state, winding resistance entered at the relevant temperature.', 'Clean quadrature edges (bounce-free or debounced — Lesson 7).'],
        linkedCalculatorId: 'calc-em-03-dc-motor-stall-driver',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-em-03-crystal-and-motor',
        title: 'Two Models, Two Designs: Crystal Caps for an MCU, Stall Current for Its Motor',
        scenario: '(a) An MCU crystal is specified at CL = 18 pF; the layout stray is estimated at 5 pF. Find the equal leg capacitors. (b) A small DC motor (ILLUSTRATIVE entered values: 6 V supply, 3 Ω winding) runs at 0.5 A. Find stall current, back-EMF at run, and the stall/run ratio.',
        givenParameters: [
          { symbol: 'C_L, C_{stray}', value: '18 pF, 5 pF', unit: 'pF', description: 'Crystal datasheet target and layout estimate' },
          { symbol: 'V, R, I_{run}', value: '6 V, 3 Ω, 0.5 A', unit: '—', description: 'ILLUSTRATIVE motor entered values (motor-specific in any real design)' },
        ],
        targetQuantity: 'Leg capacitance C1 = C2; stall current, back-EMF, ratio',
        steps: [
          { stepNumber: 1, label: 'Crystal leg capacitors', formulaLatex: 'C = 2\\,(C_L - C_{stray}) = 2\\,(18 - 5)', substitutionLatex: 'C = 26\\ \\text{pF per leg}', result: 'C1 = C2 = 26 pF (Calculator 1)', explanation: 'Check direction: series pair = 13 pF, plus 5 pF stray = 18 pF = CL exactly. Fitting 27 pF standard values instead presents 18.5 pF — a small, computable pull, accepted consciously or trimmed.' },
          { stepNumber: 2, label: 'Motor stall current', formulaLatex: 'I_{stall} = \\frac{V}{R} = \\frac{6}{3}', substitutionLatex: 'I_{stall} = 2.0\\ \\text{A}', result: 'Stall/start current 2.0 A (Calculator 3)', explanation: 'Four times the run current for THIS entered motor. The driver and supply are sized against 2 A, or the first stalled start sizes them destructively.' },
          { stepNumber: 3, label: 'Back-EMF and ratio at run', formulaLatex: 'E = V - I_{run} R = 6 - 0.5 \\times 3, \\qquad \\frac{I_{stall}}{I_{run}} = \\frac{2.0}{0.5}', substitutionLatex: 'E = 4.5\\ \\text{V}, \\qquad ratio = 4.0\\times', result: 'E = 4.5 V at run; stall is 4.0× run for this motor', explanation: 'The 4.5 V of back-EMF is the speed signal in disguise — sensorless speed estimation reads exactly this quantity. The ratio is reported for the entered motor only; another motor, another ratio.' },
        ],
        finalAnswer: 'C1 = C2 = 26 pF (CL checks at 18.0 pF) | Istall = 2.0 A, E(run) = 4.5 V, ratio 4.0× (illustrative motor)',
        engineeringConclusion: 'Both models are one line long and both punish the same omission — designing at the friendly operating point (nominal caps, run current) instead of the governing one (stray-inclusive load, stall).',
        thermalAndDeratingCheck: 'Driver dissipation at stall for the entered motor is evaluated in Calculator 3 (I²·RDS(on)): stall, not run, is also the thermal corner if a stall can persist.',
      },
    ],
    diagramIds: ['diag-em-03-mathematical-model'],
    calculatorIds: ['calc-em-01-crystal-load-capacitance', 'calc-em-03-dc-motor-stall-driver'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Coil resistance and must-operate voltage', 'Contact derating curves by load type and DC/AC', 'Crystal CL, ESR, drive level', 'Encoder PPR and output type', 'Motor winding resistance and stall current'],
    commonMistakes: [
      'Choosing crystal caps as CL/2 (forgetting the series combination halves them again — the correct equal-leg value is 2·(CL − stray)).',
      'Sizing a motor driver at run current and meeting stall current on the first blocked rotor.',
      'Applying an AC resistive contact rating to a DC inductive load.',
      'Counting encoder cycles instead of edges and silently losing the ×4 resolution (or claiming it without decoding it).',
    ],
    benchMeasurementTips: [
      'Measure winding resistance with a current-limited supply and Ohm’s law at a sensible current — a DMM’s ohms range on a low-resistance winding is lead-dominated.',
      'Estimate your board’s stray capacitance by the frequency shift when a known small capacitor is added at the crystal (advanced bench technique; record both frequencies).',
    ],
    mentorPromptSuggestions: [
      'Give me a CL target and a stray estimate and make me size both leg capacitors, then check my achieved CL.',
      'Give me a motor’s supply, winding resistance and run current and make me find stall current and back-EMF before discussing drivers.',
    ],
  },
  {
    id: 'comp-em-lesson-04',
    chapterId: CH,
    categoryId: CAT,
    lessonNumber: 4,
    title: 'Types & Variants: Relays (Latching / Non-Latching), Switch Configurations SPST→DPDT, Crystal vs Ceramic Resonator vs Oscillator Module, DC & Stepper Motors, Buzzers & Speakers',
    subtitle: 'The shelf, organised by what moves: contact sets and their pole/throw grammar, resonators on an accuracy ladder, motors by their drive contract, and the active-vs-passive buzzer distinction that decides whether DC or a waveform comes out of your pin',
    estimatedMinutes: 34,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['electromechanical', 'active-semiconductor'],
    canonicalSectionNumbers: [5, 6],
    learningObjectives: [
      'Read switch/relay configuration grammar — SPST, SPDT, DPST, DPDT, plus tact, toggle, slide, DIP and rotary implementations — and choose the minimal configuration for a job.',
      'Distinguish latching from non-latching relays (and single- vs dual-coil latching) and state the energy and fail-state consequences.',
      'Place crystal, ceramic resonator, and oscillator module (including TCXO class) on the accuracy/stability ladder and match each to a clocking job.',
      'Separate DC, stepper, and (at overview) servo/BLDC drive contracts, and active buzzers (DC in, sound out) from passive buzzers and speakers (waveform in, sound out).',
    ],
    prerequisiteLessonIds: ['comp-em-lesson-03'],
    nextLessonId: 'comp-em-lesson-05',
    tags: ['SPST', 'SPDT', 'DPDT', 'latching relay', 'ceramic resonator', 'oscillator module', 'TCXO', 'stepper motor', 'active buzzer', 'passive buzzer', 'switch types', 'rotary encoder'],
    sections: [
      {
        id: 'em-l04-s1',
        heading: '1. Poles, Throws, and the Relay Family Tree (Section 5)',
        bodyParagraphs: [
          'Configuration grammar counts POLES (independent moving contacts) and THROWS (positions each pole can connect to): SPST (one pole, on/off — a tact switch, a simple relay), SPDT (one pole, changeover — COM with NO and NC, the SRD anchor’s contact set), DPST and DPDT (two poles ganged — switch both sides of a load, or reverse a motor by swapping its leads, the classic DPDT crossover). Switch IMPLEMENTATIONS wrap the same grammar in different mechanics: tact (momentary, PCB, bounce in milliseconds class), toggle and slide (maintained), DIP (configuration, rarely touched), rotary (position selection, wafer grammar), and the rotary ENCODER — not a selector but a quadrature pulse source (Lesson 3) wearing a knob. Relay variants split first by state-keeping: NON-LATCHING (monostable) relays hold their contacts only while the coil is powered and spring back at power loss — the default, fail-predictable choice; LATCHING (bistable) relays are flipped by a pulse (one coil, polarity-reversed pulses; or two coils, SET and RESET) and then hold state with ZERO coil power — the battery-powered choice, at the price of not knowing the state at power-up without sensing it.',
          'Solid-state relays (SSRs) replace the contact with a semiconductor (MOSFET pair for DC, triac/SCR class for AC): silent, bounce-free, effectively unlimited operations — but with on-resistance/leakage instead of a true air gap, no honest “open” for safety isolation arguments, and failure modes (shorted output) unlike a relay’s. Reed relays put magnetically-actuated reed contacts in a sealed tube: fast, small-signal excellent, tiny currents only. The family choice is Lesson 8 workflow material; the grammar here is what lets you read any of their datasheets.',
        ],
        keyBullets: [
          'Grammar: poles × throws — SPST, SPDT (changeover), DPST, DPDT. Motor reversing = DPDT wired as a crossover.',
          'Latching = pulse to flip, zero holding power, unknown state at power-up. Non-latching = continuous coil power, known rest state.',
          'SSR: no bounce, no arc, no air gap. Reed: sealed contacts, small signals, speed.',
        ],
        engineeringCallout: { type: 'classification-boundary', title: 'A Relay Is Not an SSR With a Click', text: 'Galvanic air-gap isolation, visible state, and open-circuit failure bias belong to the mechanical part. Zero-bounce, silent, wear-free switching belongs to the SSR. Specifying one with the other’s virtues is the category error this section exists to prevent.' },
      },
      {
        id: 'em-l04-s2',
        heading: '2. The Frequency Ladder: Crystal, Ceramic Resonator, Oscillator Module',
        bodyParagraphs: [
          'Three ways to clock a digital system, in ascending order of accuracy, cost, and completeness. CERAMIC RESONATOR: a piezoelectric ceramic bar with (often) built-in load capacitors — cheapest, three pins, tolerance in the tenths-of-a-percent class (thousands of ppm): fine for USB-free UART-tolerant designs, useless for accurate timekeeping. QUARTZ CRYSTAL: the Lesson 3 two-pin resonator — tens-of-ppm class initial tolerance with the CORRECT load (and ppm-class pulling when the load is wrong), needs its two capacitors and the oscillator circuit inside the MCU; the 32.768 kHz tuning-fork variant trades drive fragility (microwatt class) for watch-grade timebase duty. OSCILLATOR MODULE: crystal + oscillator circuit in a can, outputting a finished logic clock — you buy back board area, layout risk, and load-cap arithmetic for money and supply current; the TCXO variant adds temperature compensation (single-digit ppm class over temperature), and OCXOovenised parts sit above this chapter’s needs. Selection is a budget question: what ppm can the application spend (UART timing, USB, RTC drift per month) — Lesson 8 runs it as arithmetic.',
        ],
      },
      {
        id: 'em-l04-s3',
        heading: '3. Motors by Drive Contract; Buzzers by Oscillator Location',
        bodyParagraphs: [
          'BRUSHED DC: two terminals, voltage sets speed (via back-EMF balance), current sets torque, stall is the design corner (Lesson 3) — drive contract: one switch/H-bridge channel and a flyback path. STEPPER: phases energised in sequence (unipolar 4-phase via ULN2003, Lesson 6; bipolar via H-bridges) — position by step counting, open-loop, with torque falling as step rate rises and a stall that announces nothing. SERVO and BLDC appear at overview level: both close a loop (position feedback / electronic commutation) and are driven by dedicated controllers, not raw switches. Sound splits by WHERE THE OSCILLATOR LIVES: an ACTIVE buzzer contains its own oscillator — apply rated DC (polarity matters) and it sounds at its fixed tone; a PASSIVE buzzer is a bare piezo/magnetic transducer — apply a square wave at the frequency you want (near its resonant frequency for loudness) or silence; a SPEAKER is the general case — an arbitrary waveform in, sound out, priced by Calculator 5. Swapping active and passive on a BOM line is a silent-board fault that no firmware change can fix, because the missing (or extra) oscillator is hardware.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-em-07-ppm-drift',
        title: 'Frequency Error in ppm, and What It Costs per Day (RTC Arithmetic)',
        latex: '\\epsilon_{ppm} = \\frac{\\Delta f}{f} \\times 10^6, \\qquad \\Delta t_{day} = \\epsilon_{ppm} \\times 10^{-6} \\times 86400',
        plainText: 'A 20 ppm timebase error is 20e-6 × 86,400 s ≈ 1.73 s per day — the arithmetic that decides whether a resonator class can hold a clock, before any part is chosen',
        variables: [
          { symbol: '\\epsilon_{ppm}', name: 'Frequency Error', unit: 'ppm', description: 'Sum of initial tolerance, load-pull, temperature and aging terms for the chosen resonator class' },
          { symbol: '\\Delta t_{day}', name: 'Time Drift per Day', unit: 's/day', description: 'The user-visible consequence of the ppm budget' },
        ],
        engineeringNotes: 'Ceramic-resonator class errors (thousands of ppm) make tens of seconds-to-minutes per day — the ladder of §2 expressed as a clock. Crystal class (tens of ppm) makes seconds per day-to-month the design question.',
        operatingAssumptions: ['Constant average error over the day (temperature profile folded into the ppm figure).'],
      },
      {
        id: 'eq-em-08-stepper-rate',
        title: 'Stepper Shaft Speed from Step Rate',
        latex: 'n_{rpm} = \\frac{f_{step} \\times 60}{N_{steps/rev}}',
        plainText: 'Steps per second divided by steps per revolution is revolutions per second. A 200-step/rev motor (1.8°/step class) at 1000 steps/s turns at 300 rpm — before the torque curve vetoes it',
        variables: [
          { symbol: 'f_{step}', name: 'Step Rate', unit: 'steps/s', description: 'Phase-sequence rate from the controller; the ULN2003 sequence of Lesson 6 generates it' },
          { symbol: 'N_{steps/rev}', name: 'Full Steps per Revolution', unit: 'steps/rev', description: 'From the motor datasheet (200 for the 1.8° class; small unipolar hobby motors quote their own geared figures — exact part governs)' },
        ],
        engineeringNotes: 'Microstepping divides the step, not this arithmetic’s honesty: rpm still follows the full-step-equivalent rate.',
        operatingAssumptions: ['No missed steps (load torque within the pull-out curve at that rate).'],
        linkedCalculatorId: 'calc-em-03-dc-motor-stall-driver',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-em-04-clock-budget',
        title: 'Can a Ceramic Resonator Hold This Clock? The ppm Verdict',
        scenario: 'A product must drift less than 10 s per day. Candidate A: ceramic resonator, total error budget 5000 ppm class (ILLUSTRATIVE class figure for the ladder comparison). Candidate B: quartz crystal at 20 ppm total. Compute both daily drifts and the verdict.',
        givenParameters: [
          { symbol: '\\epsilon_A', value: '5000', unit: 'ppm', description: 'Ceramic resonator class total error (illustrative)' },
          { symbol: '\\epsilon_B', value: '20', unit: 'ppm', description: 'Crystal class total error at correct load' },
        ],
        targetQuantity: 'Daily drift for both candidates vs the 10 s/day budget',
        steps: [
          { stepNumber: 1, label: 'Ceramic resonator drift', formulaLatex: '\\Delta t = 5000 \\times 10^{-6} \\times 86400', substitutionLatex: '\\Delta t = 432\\ \\text{s/day}', result: '432 s/day — 7.2 minutes per day', explanation: 'Fails the budget by a factor of 43. No calibration heroics rescue a class error this size across temperature; the part class is simply wrong for timekeeping.' },
          { stepNumber: 2, label: 'Crystal drift', formulaLatex: '\\Delta t = 20 \\times 10^{-6} \\times 86400', substitutionLatex: '\\Delta t \\approx 1.73\\ \\text{s/day}', result: '≈ 1.73 s/day', explanation: 'Passes with ~5.8× margin — margin that load-pull (Lesson 3) and temperature will spend, which is why the load caps were worth a calculator.' },
          { stepNumber: 3, label: 'The ladder verdict', formulaLatex: '\\text{budget} = 10\\ \\text{s/day} \\Rightarrow \\epsilon_{max} = \\frac{10}{86400} \\times 10^6 \\approx 116\\ \\text{ppm}', substitutionLatex: '\\epsilon_{max} \\approx 116\\ \\text{ppm}', result: 'Any solution must total ≲ 116 ppm: crystal or module class, never ceramic', explanation: 'Selection by arithmetic, not by habit: convert the user requirement into ppm FIRST (Lesson 8’s workflow), then read the ladder.' },
        ],
        finalAnswer: 'Ceramic 5000 ppm → 432 s/day (FAIL) | crystal 20 ppm → 1.73 s/day (PASS) | requirement ⇒ ≲116 ppm total',
        engineeringConclusion: 'The three frequency families are one equation apart. ppm is the currency; every clocking decision in the chapter is a budget conversion like this one.',
      },
    ],
    diagramIds: ['diag-em-04-types-variants-gallery'],
    calculatorIds: ['calc-em-01-crystal-load-capacitance', 'calc-em-05-speaker-power'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Contact arrangement (pole/throw grammar)', 'Latching coil arrangement (single/dual coil, set/reset)', 'Resonator tolerance in ppm and load specification', 'Buzzer type: active (DC) vs passive (drive frequency/resonance)'],
    commonMistakes: [
      'Ordering an active buzzer for a melody job (fixed tone, DC-driven) or a passive buzzer for a DC beep job (silent).',
      'Specifying a latching relay where the fail-state at power loss must be known — latching remembers, it does not reset.',
      'Clocking an RTC from a ceramic resonator because it worked for the UART.',
      'Reversing a DC motor with an SPDT where a DPDT crossover is the actual circuit.',
    ],
    benchMeasurementTips: [
      'Identify buzzer type on the bench: rated DC alone → active if it sounds; passive needs a function-generator sweep to find its resonance peak.',
      'Verify a relay’s latching behaviour by pulsing, removing power entirely, and meter-checking the contacts in both states.',
    ],
    mentorPromptSuggestions: [
      'Give me a daily drift budget and make me convert it to ppm and pick the resonator class.',
      'Quiz me on pole/throw grammar: describe a switching job and make me name the minimal configuration.',
    ],
  },
];
