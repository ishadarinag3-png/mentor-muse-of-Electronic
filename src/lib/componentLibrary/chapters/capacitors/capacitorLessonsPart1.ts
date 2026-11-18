import type { ComponentLesson } from '../../types';

export const CAPACITOR_LESSONS_PART_1: ComponentLesson[] = [
  // ==========================================================================
  // LESSON 1: FUNDAMENTAL PRINCIPLES OF CAPACITANCE (PART 1)
  // ==========================================================================
  {
    id: 'comp-cap-lesson-01',
    chapterId: 'comp-ch-02-capacitors',
    categoryId: 'comp-cat-02-capacitors',
    lessonNumber: 1,
    title: 'Fundamental Principles of Capacitance, Electric Fields & Energy Storage',
    subtitle:
      'Electrostatic charge separation Q = CV, electric field E = V/d, displacement current I = C(dV/dt), stored energy E = ½CV², DC blocking vs. AC reactance, and ideal vs. practical models',
    estimatedMinutes: 28,
    difficulty: 'Foundation',
    deviceClassificationsCovered: ['linear-fixed-passive'],
    canonicalSectionNumbers: [1, 2, 3, 4],
    learningObjectives: [
      'Explain physically how a capacitor stores electrical energy inside the electrostatic field between two conductive plates separated by an insulating dielectric.',
      'Derive and apply Q = CV, parallel-plate capacitance C = ε₀εrA/d, current-voltage relationship I = C(dV/dt), and stored energy E = ½CV².',
      'Prove mathematically why a capacitor opposes instantaneous changes in voltage (dV/dt → ∞ requires infinite current) and why it blocks steady-state DC while passing sinusoidal AC.',
      'Contrast an ideal lossless capacitor against a real capacitor with Equivalent Series Resistance (ESR), Equivalent Series Inductance (ESL), and parallel leakage resistance (R_leak).',
    ],
    prerequisiteLessonIds: ['comp-res-lesson-01'],
    nextLessonId: 'comp-cap-lesson-02',
    tags: [
      'capacitor',
      'capacitance',
      'electric field',
      'dielectric',
      'Q=CV',
      'displacement current',
      'stored energy',
      'capacitive reactance',
      'DC blocking',
    ],
    sections: [
      {
        id: 'cap-l01-s1',
        heading: '1. What Is a Capacitor & How Does It Store Energy in an Electric Field?',
        bodyParagraphs: [
          'A capacitor is a two-terminal passive electronic component that stores electrical energy electrostatically inside an electric field established between two conductive electrodes (plates) separated by an insulating material called a dielectric. Unlike a secondary battery—which stores energy slowly via reversible Faradaic chemical reactions inside an electrolyte—an electrostatic capacitor stores energy by physically separating equal and opposite electrical charges (+Q and -Q) across a microscopic dielectric barrier of thickness d.',
          'When an external voltage source V is connected across the capacitor terminals, free electrons are drawn away from the positive plate and pushed onto the negative plate. No conduction electrons cross through an ideal insulating dielectric; instead, bound atomic dipoles inside the dielectric polarise and align against the applied electric field E = V / d, multiplying the charge-storage capacity by the relative permittivity (dielectric constant) ε_r of the insulator.',
          'Capacitance (symbol C, SI unit Farad, F = Coulomb/Volt) is the proportionality constant relating the magnitude of separated charge Q on either plate to the potential difference V between the plates: Q = C · V. Because 1 Farad is an enormous capacitance for ordinary electronics, practical circuit values are expressed in microfarads (µF = 10⁻⁶ F), nanofarads (nF = 10⁻⁹ F), and picofarads (pF = 10⁻¹² F).',
        ],
        keyBullets: [
          'Net charge of a charged capacitor as a whole is zero (+Q on anode plate, -Q on cathode plate); "stored charge Q" refers to the magnitude of separated charge on one plate.',
          'Geometric Law: C = ε₀ · ε_r · A / d, where ε₀ ≈ 8.854 × 10⁻¹² F/m. Increasing plate area A, increasing dielectric constant ε_r, or shrinking dielectric thickness d increases capacitance.',
          'Dielectric Breakdown Limit: Shrinking d increases C but raises internal electric field stress E = V / d (in V/µm). Exceeding the dielectric strength (V/m) punches a conductive plasma arc through the insulator.',
        ],
        engineeringCallout: {
          type: 'design-rule',
          title: 'Energy Is Stored in the Dielectric Electric Field, Not on the Metal Leads',
          text: 'The energy density of a capacitor resides inside the polarised dielectric volume: u_E = ½·ε₀·ε_r·E². If you disassemble a charged parallel-plate capacitor with insulated tools, the stored potential energy stays trapped in the polarised dielectric medium.',
        },
      },
      {
        id: 'cap-l01-s2',
        heading: '2. Why a Capacitor Opposes Sudden Voltage Changes & Behaves Differently for DC vs. AC',
        bodyParagraphs: [
          'Differentiating Q(t) = C · v_C(t) with respect to time yields the fundamental dynamic law of capacitance: i_C(t) = dQ/dt = C · dv_C(t)/dt. Current flows through a capacitor’s external leads if and only if the voltage across its plates is changing with time (Maxwell’s displacement current across the dielectric).',
          'Why a capacitor opposes instantaneous voltage changes: For the voltage across a capacitor to jump instantaneously by ΔV in zero time (Δt → 0), the rate of change dv_C/dt would be infinite, requiring an infinite current i_C = C(dv_C/dt) → ∞. Because every real circuit has finite source current and series resistance/inductance, capacitor voltage v_C(t) must be continuous: v_C(0⁺) = v_C(0⁻). This property makes capacitors indispensable for voltage rail decoupling, filtering, and transient suppression.',
          'Steady-State DC vs. Sinusoidal AC Behaviour: Under steady-state DC, voltage is constant (dv_C/dt = 0), so i_C = 0 A—the capacitor acts as an open circuit (DC blocker) once fully charged. Under sinusoidal AC excitation v(t) = V_pk sin(2πft), the voltage continuously slews, producing a 90°-leading current with capacitive reactance X_C = 1 / (2πfC). As frequency f increases, X_C drops inversely toward zero, allowing high-frequency AC signals or noise to pass readily.',
        ],
        keyBullets: [
          'At DC (f = 0 Hz): X_C = 1 / (2π · 0 · C) → ∞ Ω (Open circuit in steady state, minus tiny leakage current I_leak).',
          'At High Frequency (f → ∞): Ideal X_C → 0 Ω (AC short circuit, bounded in practice by package ESR and ESL).',
          'Stored Energy Law: Integrating instantaneous power p(t) = v_C(t) · C(dv_C/dt) from 0 to V gives E = ½CV² = ½QV = Q²/(2C) Joules.',
        ],
      },
      {
        id: 'cap-l01-s3',
        heading: '3. Ideal vs. Practical Capacitor Behaviour',
        bodyParagraphs: [
          'An ideal capacitor exhibits pure capacitance C at all frequencies, zero energy loss, infinite insulation resistance, and zero inductance. A real physical capacitor is a series-parallel RLC network comprising nominal capacitance C in series with Equivalent Series Resistance (ESR, from electrode plates, terminations, and dielectric dipole friction) and Equivalent Series Inductance (ESL, from current loop path through leads and electrodes), plus a high-value parallel insulation/leakage resistance R_leak.',
          'Because inductive reactance X_L = 2πf · ESL rises with frequency while capacitive reactance X_C = 1/(2πfC) falls with frequency, every real capacitor reaches a Self-Resonant Frequency f_SRF = 1/(2π√(ESL · C)) where X_L = X_C and total impedance bottoms out at |Z| = ESR. Above f_SRF, the capacitor behaves as an inductor!',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-cap-01-qcv-plate',
        title: 'Fundamental Charge–Voltage Law & Parallel-Plate Capacitance',
        latex: 'Q = C \\cdot V, \\qquad C = \\frac{\\varepsilon_0 \\varepsilon_r A}{d}',
        plainText: 'Q = C * V; C = (epsilon_0 * epsilon_r * A) / d',
        variables: [
          { symbol: 'Q', name: 'Separated Electric Charge', unit: 'C', description: 'Charge magnitude stored on each plate (Coulombs)' },
          { symbol: 'C', name: 'Capacitance', unit: 'F', description: 'Charge per unit voltage (Farads)' },
          { symbol: 'V', name: 'Terminal Voltage', unit: 'V', description: 'Potential difference between plates (Volts)' },
          { symbol: '\\varepsilon_0', name: 'Vacuum Permittivity', unit: 'F/m', description: '8.854 × 10⁻¹² F/m' },
          { symbol: '\\varepsilon_r', name: 'Relative Permittivity', unit: 'dimensionless', description: 'Dielectric constant relative to vacuum' },
          { symbol: 'A', name: 'Effective Plate Overlap Area', unit: 'm²', description: 'Surface area of facing electrodes' },
          { symbol: 'd', name: 'Dielectric Thickness', unit: 'm', description: 'Separation distance between plates' },
        ],
        engineeringNotes: 'Multi-layer ceramic capacitors (MLCCs) stack hundreds of interleaved electrode layers (N layers) so C = N · ε₀εrA / d in a tiny SMD footprint.',
        operatingAssumptions: ['Uniform electric field between plates (fringing fields neglected for A >> d²).'],
        linkedCalculatorId: 'calc-cap-01-capacitance-charge-voltage',
      },
      {
        id: 'eq-cap-02-ic-dvdt-energy',
        title: 'Capacitor Current–Voltage Differential Law & Stored Energy',
        latex: 'I = C \\frac{dV}{dt}, \\qquad E = \\frac{1}{2} C V^2 = \\frac{1}{2} Q V = \\frac{Q^2}{2C}',
        plainText: 'I = C * (dV/dt); E = 0.5 * C * V^2',
        variables: [
          { symbol: 'I', name: 'Instantaneous Capacitor Current', unit: 'A', description: 'Displacement current proportional to voltage slew rate' },
          { symbol: 'dV/dt', name: 'Voltage Slew Rate', unit: 'V/s', description: 'Rate of change of capacitor voltage with time' },
          { symbol: 'E', name: 'Stored Electrostatic Energy', unit: 'J', description: 'Potential energy stored in the electric field (Joules = Watt-seconds)' },
        ],
        engineeringNotes: 'When charging a capacitor from a constant DC voltage source V_S through a resistor, the source delivers Q·V_S = C·V_S² Joules, of which exactly ½CV_S² is dissipated as heat in the series resistance and ½CV_S² is stored in the capacitor.',
        operatingAssumptions: ['Capacitance C is independent of voltage V.'],
        linkedCalculatorId: 'calc-cap-02-stored-energy',
      },
      {
        id: 'eq-cap-03-tau-xc',
        title: 'Series RC Time Constant & Sinusoidal AC Capacitive Reactance',
        latex: '\\tau = R \\cdot C, \\qquad X_C = \\frac{1}{2\\pi f C} = \\frac{1}{\\omega C}',
        plainText: 'tau = R * C; X_C = 1 / (2 * pi * f * C)',
        variables: [
          { symbol: '\\tau', name: 'RC Time Constant', unit: 's', description: 'Time to charge to 63.21% of step voltage or discharge to 36.79%' },
          { symbol: 'R', name: 'Series Resistance', unit: 'Ω', description: 'Total resistance in the charging/discharging path' },
          { symbol: 'X_C', name: 'Capacitive Reactance', unit: 'Ω', description: 'Magnitude of AC opposition to sinusoidal current at frequency f' },
          { symbol: 'f', name: 'Operating Frequency', unit: 'Hz', description: 'Sinusoidal AC frequency in Cycles/second' },
        ],
        engineeringNotes: 'In complex phasor notation, capacitor impedance is Z_C = -j X_C = 1/(jωC), meaning current leads voltage by 90°.',
        operatingAssumptions: ['Pure single-frequency sinusoidal excitation below self-resonant frequency.'],
        linkedCalculatorId: 'calc-cap-05-capacitive-reactance',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-cap-01-fundamentals-verification',
        title: 'Complete Charge, Slew Current, Stored Energy, Time Constant & Reactance Analysis',
        scenario:
          'A 47 µF DC bus decoupling capacitor is charged to V = 24.0 V through a 100 Ω series inrush resistor. Next, a 10 kHz sinusoidal ripple voltage of 0.50 Vrms is superimposed on the bus, and a switching load induces a transient voltage droop at dV/dt = 2.0 V/µs. Compute (1) stored charge Q, (2) stored energy E, (3) RC time constant τ, (4) capacitive reactance X_C at 10 kHz, and (5) transient displacement current during the 2.0 V/µs slew event.',
        givenParameters: [
          { symbol: 'C', value: '47', unit: 'µF', description: 'Nominal capacitance (4.7 × 10⁻⁵ F)' },
          { symbol: 'V', value: '24.0', unit: 'V', description: 'Nominal DC voltage' },
          { symbol: 'R', value: '100', unit: 'Ω', description: 'Series charging resistance' },
          { symbol: 'f', value: '10000', unit: 'Hz', description: 'Ripple frequency (10 kHz)' },
          { symbol: 'dV/dt', value: '2.0', unit: 'V/µs', description: 'Transient voltage slew rate (2.0 × 10⁶ V/s)' },
        ],
        targetQuantity: 'Q, E, τ, X_C(10 kHz), and I_pulse',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate stored charge Q = C · V and stored energy E = ½CV²',
            formulaLatex: 'Q = C V, \\qquad E = \\frac{1}{2} C V^2',
            substitutionLatex: 'Q = (47 \\times 10^{-6}\\,\\text{F})(24.0\\,\\text{V}), \\quad E = 0.5 (47 \\times 10^{-6}\\,\\text{F})(24.0\\,\\text{V})^2',
            result: 'Q = 1.128 mC (1128 µC), E = 13.54 mJ (0.01354 J)',
            explanation: 'At 24 V, the 47 µF capacitor holds 1.128 millicoulombs of charge and 13.54 millijoules of electrostatic energy.',
          },
          {
            stepNumber: 2,
            label: 'Calculate series RC time constant τ and 5τ full-charge time',
            formulaLatex: '\\tau = R C, \\qquad t_{5\\tau} = 5 R C',
            substitutionLatex: '\\tau = 100\\,\\Omega \\times 47 \\times 10^{-6}\\,\\text{F} = 4.70 \\times 10^{-3}\\,\\text{s}',
            result: 'τ = 4.70 ms, 5τ = 23.5 ms',
            explanation: 'After 1τ (4.7 ms) the capacitor reaches 15.17 V (63.2%); after 5τ (23.5 ms) it reaches 23.84 V (99.3%).',
          },
          {
            stepNumber: 3,
            label: 'Calculate capacitive reactance X_C at 10 kHz and pulse current at 2 V/µs',
            formulaLatex: 'X_C = \\frac{1}{2\\pi f C}, \\qquad I_{\\text{pulse}} = C \\frac{dV}{dt}',
            substitutionLatex: 'X_C = \\frac{1}{2\\pi (10^4\\,\\text{Hz})(47 \\times 10^{-6}\\,\\text{F})}, \\quad I_{\\text{pulse}} = (47 \\times 10^{-6}\\,\\text{F})(2.0 \\times 10^6\\,\\text{V/s})',
            result: 'X_C = 0.3386 Ω, I_pulse = 94.0 A',
            explanation: 'At 10 kHz, the capacitor presents only 0.339 Ω of reactance, shunting AC ripple easily. A rapid 2 V/µs voltage transient demands 94 A of instantaneous displacement current!',
          },
        ],
        finalAnswer: 'Q = 1.128 mC | E = 13.54 mJ | τ = 4.70 ms | X_C(10 kHz) = 0.339 Ω | I_pulse = 94.0 A',
        engineeringConclusion:
          'Even a modest 47 µF capacitor delivers tens of amperes during microsecond dV/dt transients, demonstrating why low ESR and low ESL are critical for high-speed decoupling.',
      },
    ],
    diagramIds: ['diag-cap-01-parallel-plate-efield', 'diag-cap-02-rc-charge-discharge-curves'],
    calculatorIds: [
      'calc-cap-01-capacitance-charge-voltage',
      'calc-cap-02-stored-energy',
      'calc-cap-03-rc-time-constant',
      'calc-cap-05-capacitive-reactance',
    ],
    linkedAppCalculatorFormulaIds: ['capacitive-reactance', 'rc-time-constant'],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Nominal Capacitance (C)', 'Rated DC Voltage (V_R)', 'ESR', 'ESL', 'Leakage Current'],
    commonMistakes: [
      'Confusing stored energy E = ½CV² (Joules) with continuous power P (Watts): a capacitor can deliver high peak power for a brief interval Δt, but total energy is strictly bounded by ½CV².',
      'Assuming X_C = 1/(2πfC) continues to decrease forever as frequency increases—ignoring package ESL and Self-Resonant Frequency (SRF).',
    ],
    benchMeasurementTips: [
      'Always discharge capacitors above 12 V through a power resistor before connecting to an LCR meter or DMM capacitance port to avoid blowing the meter’s protection fuse or front-end ASIC.',
      'To observe I = C(dV/dt) on an oscilloscope, drive a series RC circuit with a triangle wave (constant ±dV/dt) and observe the square-wave resistor current waveform.',
    ],
    mentorPromptSuggestions: [
      'Why does charging a capacitor from a fixed voltage source always waste 50% of the energy in the series resistance regardless of the value of R, and how does an inductor-based buck charger overcome this?',
      'Explain Maxwell’s displacement current inside a capacitor dielectric when no conduction electrons cross the insulator.',
    ],
  },

  // ==========================================================================
  // LESSON 2: FIXED CAPACITOR TECHNOLOGIES & DIELECTRICS (PART 3 ITEMS 1–19)
  // ==========================================================================
  {
    id: 'comp-cap-lesson-02',
    chapterId: 'comp-ch-02-capacitors',
    categoryId: 'comp-cat-02-capacitors',
    lessonNumber: 2,
    title: 'Fixed Capacitor Technologies: Ceramics (Class 1/2), Electrolytics, Polymer, Tantalum, Film, Mica & Supercapacitors',
    subtitle:
      'Internal construction, dielectric physics, electrical trade-offs, DC bias derating, and failure limitations across all 19 fixed capacitor families',
    estimatedMinutes: 35,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['linear-fixed-passive', 'nonlinear-dependent-passive'],
    canonicalSectionNumbers: [3, 5, 7, 10],
    learningObjectives: [
      'Contrast Class 1 paraelectric ceramics (C0G/NP0) against Class 2 ferroelectric ceramics (X7R, X5R, Y5V), explaining why Class 2 MLCCs lose 30%–80% of their capacitance under DC bias voltage (an illustrative range for the class — the exact loss for any part comes from its manufacturer DC-bias curve).',
      'Compare wet Aluminium Electrolytic, Conductive Polymer Aluminium, solid MnO₂ Tantalum, and Polymer Tantalum capacitors in terms of ESR, ripple current, polarity sensitivity, and ignition failure modes.',
      'Select between Polyester (PET/Mylar), Polypropylene (PP), Polycarbonate (PC), Paper, Glass, Mica, and Silver Mica capacitors for high-voltage pulse, precision RF, and low-dielectric-absorption circuits.',
      'Distinguish Electrostatic Double-Layer Supercapacitors (EDLCs), Pseudocapacitors, and Hybrid Lithium-Ion Supercapacitors.',
    ],
    prerequisiteLessonIds: ['comp-cap-lesson-01'],
    nextLessonId: 'comp-cap-lesson-03',
    tags: [
      'mlcc',
      'c0g np0',
      'x7r x5r',
      'dc bias derating',
      'aluminum electrolytic',
      'polymer capacitor',
      'tantalum capacitor',
      'polypropylene film',
      'silver mica',
      'supercapacitor edlc',
      'pseudocapacitor',
    ],
    sections: [
      {
        id: 'cap-l02-s1',
        heading: '1. Ceramic Capacitors (MLCC): Class 1 (C0G/NP0) vs. Class 2 (X7R, X5R, Y5V)',
        bodyParagraphs: [
          'Multi-Layer Ceramic Capacitors (MLCCs) consist of alternating microscopic layers of sintered ceramic dielectric and metallic electrodes (Nickel or Palladium-Silver) terminated at both ends. They are the workhorses of modern PCB decoupling, RF filtering, and SMD design because of their ultra-low ESR (milliohms) and low ESL.',
          'Class 1 Ceramic Capacitors (C0G / NP0): Formulated from paraelectric titanate/zirconate compounds (e.g., CaZrO₃) with moderate permittivity (ε_r ≈ 20–100). C0G capacitors are truly linear: they exhibit zero capacitance loss with applied DC voltage, near-zero temperature drift (0 ± 30 ppm/°C from -55°C to +125°C), ultra-low dissipation factor (tan δ < 0.001), zero piezoelectric acoustic noise, and negligible aging. Their limitation is volumetric density (practical range: 0.5 pF to ~100 nF).',
          'Class 2 Ceramic Capacitors (X7R, X5R, X6S, Y5V): Formulated from high-permittivity ferroelectric Barium Titanate (BaTiO₃, ε_r ≈ 2,000–10,000), enabling 0.1 µF to 100 µF in tiny 0402–1210 packages. However, under a strong DC electric field E = V_DC / d, the ferroelectric spontaneous polarisation domains lock into alignment and cannot respond to small AC signals. Consequently, a 10 µF 16V X5R capacitor in an 0603 package operated at 12 V DC can lose most of its effective small-signal capacitance — illustratively, parts of this class/package commonly retain only on the order of 2.2 µF to 3.5 µF (a 65%–78% loss). That range is illustrative for the class only: no specific part is named here, retention varies strongly by exact part, and the value for any real design must be read from that part’s manufacturer DC-bias curve. Class 2 MLCCs also exhibit temperature variation (±15% for X7R/X5R), logarithmic aging (~2% per decade hour, reversible by soldering reflow de-aging above the 125°C Curie point), and piezoelectric microphonics.',
        ],
        keyBullets: [
          'Never use X7R/X5R/Y5V in precision RC oscillators, PLL loop filters, active audio filters, or ADC sample-and-hold circuits—use C0G/NP0 or Polypropylene film.',
          'When selecting an X7R/X5R MLCC for power supply decoupling or buck output filtering, always inspect the manufacturer’s DC-bias curve (e.g., Murata SimSurfing / TDK SEAT) at your actual operating voltage and choose a larger package (e.g. 0805 or 1206 instead of 0402) to reduce electric field E = V/d.',
        ],
        engineeringCallout: {
          type: 'classification-boundary',
          title: 'Class 1 C0G Is Linear; Class 2 BaTiO₃ Ceramic Is Strongly Voltage-Dependent',
          text: 'Two MLCCs with the same "10 µF 25V X5R" description in different package sizes (0603 vs 1210) have dramatically different effective capacitances at 12 V DC because the 0603 part uses thinner dielectric layers (higher V/µm field stress).',
        },
      },
      {
        id: 'cap-l02-s2',
        heading: '2. Electrolytic & Polymer Families: Wet Aluminium, Polymer Aluminium, MnO₂ Tantalum & Polymer Tantalum',
        bodyParagraphs: [
          'Aluminium Electrolytic Capacitors (Wet): Constructed by winding an etched high-surface-area aluminium anode foil (coated with an electrochemically grown Al₂O₃ dielectric layer < 1 µm thick), a paper separator soaked in liquid electrolyte (the true cathode contact), and a cathode foil. They provide high bulk capacitance (1 µF to > 100,000 µF) and voltage ratings up to 500–600 V DC at low cost. Limitations: Polarised (reverse voltage destroys the oxide with hydrogen gas generation and safety-vent rupture), relatively high ESR (50 mΩ to several ohms), liquid electrolyte evaporation at high temperature (Arrhenius 10°C lifetime doubling rule), and capacitance/ESR degradation below -20°C.',
          'Conductive Polymer Aluminium Capacitors (OS-CON / V-Chip Polymer): Replace the liquid electrolyte with a solid conductive polymer (such as PEDOT). This reduces ESR by 5× to 20× (down to 5–25 mΩ), dramatically increases ripple-current capability, eliminates electrolyte dry-out, and keeps ESR flat across temperature. Limitation: Lower maximum voltage ratings (typically 2.5 V to 100 V) and higher leakage current than wet electrolytics.',
          'Solid MnO₂ Tantalum Electrolytic Capacitors: Use a sintered porous tantalum pellet anode, Ta₂O₅ dielectric, and solid Manganese Dioxide (MnO₂) cathode. They offer high volumetric efficiency and stable long-term shelf life without drying out. Critical Limitation: Under high inrush current or voltage spikes, localized dielectric flaws heat the MnO₂ cathode, which exothermically releases oxygen and ignites the tantalum pellet into a catastrophic short-circuit fire! Standard MnO₂ tantalums require strict ≥ 50% voltage derating (use a 35V part on a 12V rail) and series impedance.',
          'Polymer Tantalum Capacitors (POSCAP / KO-CAP): Replace the oxidizing MnO₂ cathode with a self-healing conductive polymer cathode, eliminating oxygen-fueled thermal ignition, lowering ESR, and allowing benign 10%–20% voltage derating.',
        ],
      },
      {
        id: 'cap-l02-s3',
        heading: '3. Film, Paper, Mica, Glass & Supercapacitor Families (EDLC, Pseudocapacitors, Hybrid)',
        bodyParagraphs: [
          'Plastic Film Capacitors (Polyester PET, Polypropylene PP, Polycarbonate PC, Metallised Paper): Non-polarised capacitors made with thin polymer films and either discrete metal foils or vacuum-evaporated metallised electrodes. Metallised film capacitors feature "self-healing" (clearing): a pinhole dielectric breakdown vaporises a tiny ring of microscopic metallisation around the fault, isolating the defect without shorting the capacitor. Polyester (PET / Mylar) offers compact size for general DC blocking/filtering; Polypropylene (PP) provides ultra-low ESR/dissipation factor (tan δ < 0.0005), high dV/dt pulse capability, and very low dielectric absorption (< 0.02%), making PP mandatory for resonant induction heaters, IGBT/MOSFET snubbers, and audio crossovers. (The tan δ and dielectric-absorption figures quoted in this section — PP tan δ < 0.0005 and DA < 0.02%, polystyrene DA < 0.01%, PET DA ≈ 0.2–0.5% — are typical class values for these dielectrics, not guarantees for any specific part; check the chosen part’s datasheet.) Polycarbonate (PC) (largely legacy aerospace) and Metallised Paper (used in Class X/Y mains suppression) serve specialized roles.',
          'Mica, Silver Mica & Glass Capacitors: Natural muscovite mica sheets plated with silver electrodes (Silver Mica) or fused glass ribbon dielectrics provide exceptional RF Q-factor, high voltage stability, near-zero temperature drift (+35 ppm/°C), and radiation/extreme-temperature survival (+200°C for glass) from 1 pF to 10 nF.',
          'Supercapacitors (Ultracapacitors): Bridge the gap between electrolytic capacitors and rechargeable batteries (0.1 F to 5,000 F per cell at 2.5 V–2.7 V max per cell for mainstream EDLCs; 3.0 V cells exist in some series). (1) Electrostatic Double-Layer Capacitors (EDLCs) store charge non-Faradaically in a Helmholtz ionic double layer (~0.5 nm thick) on activated carbon electrodes with huge surface area (~2,000 m²/g). (2) Pseudocapacitors store charge Faradaically via fast surface redox/intercalation reactions on metal oxides (RuO₂, MnO₂) or conducting polymers. (3) Hybrid Supercapacitors (Lithium-Ion Capacitors, LIC) combine an activated-carbon EDLC cathode with a pre-doped lithium-ion anode, raising cell voltage to 3.8 V and doubling energy density.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-cap-04-class2-dcbias',
        title: 'Effective Incremental Capacitance Under DC Bias & Arrhenius Electrolytic Endurance Law',
        latex: 'C_{\\text{eff}}(V_{\\text{DC}}) = \\left.\\frac{dQ}{dV}\\right|_{V_{\\text{DC}}}, \\qquad L(T_{\\text{core}}) = L_0 \\cdot 2^{\\frac{T_{\\text{rated}} - T_{\\text{core}}}{10^\\circ\\text{C}}}',
        plainText: 'C_eff(V_DC) = dQ/dV at V_DC; L = L_0 * 2^((T_rated - T_core) / 10)',
        variables: [
          { symbol: 'C_{\\text{eff}}(V_{\\text{DC}})', name: 'Effective Small-Signal Capacitance', unit: 'F', description: 'Actual incremental capacitance available at operating bias V_DC' },
          { symbol: 'L_0', name: 'Rated Endurance Lifetime', unit: 'hours', description: 'Datasheet lifetime at maximum category temperature (e.g., 2,000 h at 105°C)' },
          { symbol: 'T_{\\text{rated}}', name: 'Maximum Category Temperature', unit: '°C', description: 'Upper temperature rating (typically 85°C, 105°C, or 125°C)' },
          { symbol: 'T_{\\text{core}}', name: 'Internal Core Hotspot Temperature', unit: '°C', description: 'Ambient temperature plus I_rms²·ESR self-heating rise' },
        ],
        engineeringNotes: 'Lowering an aluminum electrolytic’s core temperature from 105°C to 65°C (a 40°C reduction) multiplies its expected operational life by 2^(40/10) = 16×!',
        operatingAssumptions: ['Wet aluminum electrolytic operated within rated ripple current and voltage limits.'],
        linkedCalculatorId: 'calc-cap-14-esr-ripple-heating',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-cap-02-electrolytic-lifetime-dcbias',
        title: 'Comparing MLCC DC Bias Loss vs. Electrolytic Thermal Endurance in a 12 V Buck Output Stage',
        scenario:
          'A synchronous buck converter outputs 12.0 V DC. Design Option A uses two 22 µF 16V 0603 X5R MLCCs in parallel, which — as an illustrative assumption for this exercise (no specific part is named; real retention is part-specific and must be taken from the manufacturer’s DC-bias curve) — suffer 65% capacitance loss at 12 V DC bias. Design Option B uses a 105°C-rated 100 µF wet aluminum electrolytic (L_0 = 2,000 hours at 105°C) operating at T_ambient = 55°C with a ripple-induced core temperature rise ΔT = +10°C. Calculate (1) the actual effective capacitance of Option A at 12 V, and (2) the expected lifetime of Option B in hours and years.',
        givenParameters: [
          { symbol: 'C_{\\text{nom,MLCC}}', value: '44', unit: 'µF', description: '2 × 22 µF nominal zero-bias capacitance' },
          { symbol: '\\text{Derating}_{12\\text{V}}', value: '65', unit: '%', description: 'Illustrative assumed ferroelectric DC-bias loss at 12 V for a 0603 X5R-class part (exercise assumption, not a named part’s datasheet value)' },
          { symbol: 'L_0', value: '2000', unit: 'hours', description: 'Rated endurance at T_rated = 105°C' },
          { symbol: 'T_{\\text{core}}', value: '65', unit: '°C', description: '55°C ambient + 10°C ESR ripple self-heating' },
        ],
        targetQuantity: 'Effective MLCC capacitance C_eff(12V) and electrolytic service life L',
        steps: [
          {
            stepNumber: 1,
            label: 'Compute effective MLCC capacitance at 12 V DC bias',
            formulaLatex: 'C_{\\text{eff}} = C_{\\text{nom}} \\times (1 - 0.65)',
            substitutionLatex: 'C_{\\text{eff}} = 44\\,\\mu\\text{F} \\times 0.35 = 15.4\\,\\mu\\text{F}',
            result: '15.4 µF (instead of 44 µF!)',
            explanation: 'Under this exercise’s illustrative 65% loss assumption, the buck converter LC filter capacitance drops from 44 µF to 15.4 µF, shifting the loop crossover frequency up by √(44/15.4) = 1.69× and risking control-loop oscillation. The 1.69× shift inherits the assumption — a real part’s shift must be computed from its own DC-bias curve.',
          },
          {
            stepNumber: 2,
            label: 'Compute wet electrolytic operating lifetime at T_core = 65°C',
            formulaLatex: 'L = 2000 \\times 2^{\\frac{105 - 65}{10}}',
            substitutionLatex: 'L = 2000 \\times 2^{4} = 2000 \\times 16',
            result: '32,000 hours (3.65 years continuous 24/7 operation)',
            explanation: 'Every 10°C reduction below 105°C doubles the electrolyte diffusion lifetime.',
          },
        ],
        finalAnswer: 'Option A C_eff(12V) = 15.4 µF | Option B Lifetime = 32,000 hours (3.65 years)',
        engineeringConclusion:
          'For 12 V buck outputs, either step up MLCC package size to 1206/1210 50V X7R (which retains substantially more of its nominal capacitance under bias — verify the exact retention on the chosen part’s DC-bias curve) or pair a conductive polymer capacitor with high-frequency MLCCs.',
      },
    ],
    diagramIds: ['diag-cap-01-parallel-plate-efield', 'diag-cap-03-parasitic-esr-esl-impedance'],
    calculatorIds: ['calc-cap-14-esr-ripple-heating', 'calc-cap-08-parallel-capacitors'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Dielectric Class (C0G vs X7R)', 'DC Bias Derating Curve', 'Endurance Hours @ T_max', 'ESR'],
    commonMistakes: [
      'Replacing an aluminium electrolytic capacitor on an LDO output with an ultra-low-ESR ceramic MLCC without checking the LDO datasheet’s ESR stability tunnel ("ESR zero" requirement of older linear regulators like LM1117 / 7805).',
      'Connecting a standard 2.7 V supercapacitor directly across a 5.0 V logic rail without series balancing or voltage regulation, causing rapid electrolyte decomposition.',
    ],
    benchMeasurementTips: [
      'A handheld DMM measures capacitance at near-zero DC bias (~0.5 V), so it will read 22 µF on an 0603 X5R capacitor that can drop to only a few µF when installed on a 12 V rail (illustratively ≈ 6 µF for parts of this class — the exact in-circuit value is part-specific; check the manufacturer DC-bias curve).',
    ],
    mentorPromptSuggestions: [
      'Explain why older LDO regulators like the LM1117 oscillate when stabilized with a pure low-ESR ceramic capacitor unless a small series resistor is added.',
      'How does self-healing (clearing) work inside a metallised polypropylene film capacitor?',
    ],
  },

  // ==========================================================================
  // LESSON 3: VARIABLE, SAFETY X/Y & APPLICATION-SPECIFIC CAPACITORS (PART 3 ITEMS 20–33)
  // ==========================================================================
  {
    id: 'comp-cap-lesson-03',
    chapterId: 'comp-ch-02-capacitors',
    categoryId: 'comp-cat-02-capacitors',
    lessonNumber: 3,
    title: 'Variable Capacitors, Varactor Diodes, Safety Class X/Y & Application-Specific Constructions',
    subtitle:
      'Air/trimmer/vacuum variables, why a varactor diode is a reverse-biased semiconductor junction, and strict IEC 60384-14 rules separating Class X, Class Y, snubber, and general-purpose capacitors',
    estimatedMinutes: 30,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['variable-passive', 'active-semiconductor', 'voltage-clamping-protection', 'linear-fixed-passive'],
    canonicalSectionNumbers: [3, 5, 6, 9],
    learningObjectives: [
      'Explain the mechanical construction and tuning ranges of air variable, ceramic/PTFE trimmer, and high-voltage vacuum variable capacitors.',
      'Explain physically why an electrically controlled Varactor (Varicap) diode is a reverse-biased PN semiconductor junction whose depletion-region thickness varies with DC voltage—NOT an ordinary mechanical or passive dielectric capacitor.',
      'Strictly distinguish Class X safety capacitors (Line-to-Neutral differential-mode), Class Y safety capacitors (Line-to-Chassis/Earth common-mode), pulse/snubber polypropylene capacitors, and general-purpose capacitors.',
      'Compare DC-link, pulse, RF high-Q, coaxial feedthrough, SMD, and through-hole capacitor constructions.',
    ],
    prerequisiteLessonIds: ['comp-cap-lesson-02'],
    nextLessonId: 'comp-cap-lesson-04',
    tags: [
      'variable capacitor',
      'trimmer capacitor',
      'vacuum variable',
      'varactor diode',
      'safety x capacitor',
      'safety y capacitor',
      'x1 x2 y1 y2',
      'dc-link capacitor',
      'snubber capacitor',
      'feedthrough capacitor',
    ],
    sections: [
      {
        id: 'cap-l03-s1',
        heading: '1. Variable Capacitors vs. Electrically Controlled Semiconductor Varactor Diodes',
        bodyParagraphs: [
          'Mechanical Variable Capacitors alter capacitance physically by changing either the overlapping electrode area A or the dielectric separation d: (1) Air Variable Capacitors rotate a set of movable rotor vanes into stationary stator vanes with air (ε_r ≈ 1.0006) as the non-aging, high-Q dielectric (typical 10 pF–500 pF for RF receivers and antenna tuners). (2) Trimmer Capacitors are miniature screwdriver-adjusted ceramic, sapphire, or PTFE capacitors (1 pF–60 pF) adjusted during factory calibration of crystal oscillators and RF impedance matching networks using a non-metallic ceramic alignment tool. (3) Vacuum Variable Capacitors seal concentric copper cylinders inside a hard vacuum envelope (breakdown > 20 kV–60 kV, current > 100 A RMS) for high-power broadcast transmitters and MRI RF coils.',
          'Varactor (Varicap) Diodes — Semiconductor Capacitance-Control Devices: A varactor diode is NOT a passive mechanical capacitor. It is a specially doped silicon or GaAs PN-junction semiconductor diode operated strictly under reverse DC bias (V_R). In a reverse-biased diode, mobile charge carriers are swept away from the junction, creating an insulating depletion zone of width W(V_R) ∝ (V_bi + V_R)^γ. Increasing the reverse bias voltage V_R widens the depletion region d = W(V_R), reducing the junction capacitance according to C_j(V_R) = C_j0 / (1 + V_R / V_bi)^γ.',
        ],
        keyBullets: [
          'Varactor diodes allow electronic Voltage-Controlled Oscillators (VCOs), PLLs, and frequency modulators to tune across radio bands in microseconds with zero moving parts.',
          'Varactor Limitation: The AC RF signal amplitude must remain much smaller than the DC reverse bias voltage V_R; if the AC swing drives the varactor into forward conduction (> +0.6 V), it rectifies the RF signal and causes severe harmonic distortion.',
        ],
        engineeringCallout: {
          type: 'classification-boundary',
          title: 'Varactor Diodes Are Reverse-Biased Semiconductor Junctions, Not Passive Capacitors',
          text: 'Unlike a passive capacitor (which is bidirectional unless polarised electrolytic), a varactor diode conducts forward current if forward-biased and requires a DC bias network isolated by an RF choke or high-value resistor.',
        },
      },
      {
        id: 'cap-l03-s2',
        heading: '2. Mandatory Safety Distinction: Class X vs. Class Y vs. Ordinary Film & General-Purpose Capacitors',
        bodyParagraphs: [
          'Across AC mains power lines (120 V / 230 V / 277 V AC), lightning surges, inductive load switching transients, and continuous 50/60 Hz AC current create severe fire and lethal electric-shock hazards. Never substitute an ordinary DC film or ceramic capacitor into an AC mains EMI position! Safety capacitors are certified under IEC 60384-14 (UL 60384-14, ENEC, VDE) according to their circuit connection and failure mode:',
          'Class X Safety Capacitors (X1, X2, X3 — Line-to-Line / Differential Mode): Connected directly across AC Line and Neutral (L–N). If a Class X capacitor fails short-circuit, it will not electrify the user-accessible chassis; instead, it must blow the upstream mains fuse or circuit breaker WITHOUT catching fire or ejecting flames. Class X2 is certified for 2.5 kV peak surge pulses (standard household/industrial SMPS); Class X1 is certified for 4.0 kV peak surges (industrial three-phase / heavy utility environments).',
          'Class Y Safety Capacitors (Y1, Y2, Y4 — Line-to-Earth / Common Mode & Isolation Bridging): Connected between AC Mains (L or N) and Protective Earth / accessible metal chassis, or bridging the primary-to-secondary galvanic isolation barrier of an SMPS (such as a laptop charger). If a Class Y capacitor ever fails short-circuit, 230 V AC mains is connected directly to the metal chassis or USB output ground, creating a LETHAL electric shock hazard! Therefore, Class Y capacitors are engineered with reinforced multi-series internal electrodes or thick ceramic discs so their guaranteed failure mode is OPEN-CIRCUIT. Class Y2 withstands 5.0 kV peak impulse tests; Class Y1 (double/reinforced insulation) withstands 8.0 kV peak impulse tests.',
          'Why Ordinary Film or General-Purpose Capacitors Cannot Replace X/Y Parts: A standard 400 V DC polyester film capacitor is rated for continuous DC, not continuous 230 V RMS AC (325 V peak plus 2.5 kV transients), lacks flame-retardant UL 94 V-0 encapsulation, and can burst into flame during metallised clearing.',
        ],
        keyBullets: [
          'Class Y capacitors must also have strictly limited capacitance (typically 1 nF to 4.7 nF) so that normal 50/60 Hz AC touch leakage current I_touch = 2πfC·V_mains stays below medical/IT safety limits (< 0.25 mA to 0.75 mA).',
          'DC-Link, Pulse & Snubber Capacitors: Use low-inductance metallised or foil Polypropylene (PP) engineered for extreme peak currents I_pk = C(dV/dt) up to hundreds of V/µs.',
          'Feedthrough Capacitors: Three-terminal coaxial capacitors mounted through a shielded metal bulkhead wall; the signal passes through the center pin while the concentric capacitor shunts UHF/microwave EMI (up to 10 GHz) with virtually zero lead inductance.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-cap-05-varactor-yleakage',
        title: 'Varactor Diode Junction Capacitance & Class Y Mains Touch Leakage Current',
        latex: 'C_j(V_R) = \\frac{C_{j0}}{\\left(1 + \\frac{V_R}{V_{\\text{bi}}}\\right)^\\gamma}, \\qquad I_{\\text{leak,AC}} = 2\\pi f_{\\text{mains}} C_Y V_{\\text{mains,rms}}',
        plainText: 'C_j(V_R) = C_j0 / (1 + V_R / V_bi)^gamma; I_leak_AC = 2 * pi * f_mains * C_Y * V_mains_rms',
        variables: [
          { symbol: 'C_{j0}', name: 'Zero-Bias Junction Capacitance', unit: 'pF', description: 'Varactor capacitance at V_R = 0 V' },
          { symbol: 'V_R', name: 'Reverse Bias Tuning Voltage', unit: 'V', description: 'Applied DC control voltage (positive value for reverse bias)' },
          { symbol: 'V_{\\text{bi}}', name: 'Built-In Barrier Potential', unit: 'V', description: 'Silicon PN built-in potential (~0.65 V to 0.75 V)' },
          { symbol: '\\gamma', name: 'Doping Profile Exponent', unit: 'dimensionless', description: '0.5 for abrupt junction; 1.0 to 2.0 for hyperabrupt varactors' },
          { symbol: 'C_Y', name: 'Class Y Capacitor Value', unit: 'F', description: 'Line-to-earth safety capacitance' },
        ],
        engineeringNotes: 'IEC 62368-1 limits total equipment earth leakage current in Class I/II consumer IT equipment; this is why Y-capacitors are typically 2.2 nF or 4.7 nF rather than 100 nF.',
        operatingAssumptions: ['Sinusoidal 50/60 Hz mains supply.'],
        linkedCalculatorId: 'calc-cap-06-ac-current',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-cap-03-safety-y-touch-current',
        title: 'Calculating Class Y2 Capacitor Earth Touch Leakage Current at 240 V, 60 Hz',
        scenario:
          'An SMPS EMI filter connects two Y2-rated safety capacitors (each C_Y = 2.2 nF) from Line to Chassis Earth and Neutral to Chassis Earth. If the protective earth wire is disconnected and a user touches the chassis while Line is at 240 V RMS, 60 Hz, calculate the capacitive AC touch current flowing through the Line-to-Earth Y2 capacitor.',
        givenParameters: [
          { symbol: 'C_Y', value: '2.2', unit: 'nF', description: 'Line-to-Earth Y2 safety capacitance (2.2 × 10⁻⁹ F)' },
          { symbol: 'V_{\\text{mains}}', value: '240', unit: 'Vrms', description: 'AC mains voltage' },
          { symbol: 'f', value: '60', unit: 'Hz', description: 'AC line frequency' },
        ],
        targetQuantity: 'Capacitive reactance X_C and AC touch current I_leak,AC',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate capacitive reactance X_C at 60 Hz',
            formulaLatex: 'X_C = \\frac{1}{2\\pi (60\\,\\text{Hz})(2.2 \\times 10^{-9}\\,\\text{F})}',
            substitutionLatex: 'X_C = \\frac{1}{8.294 \\times 10^{-7}} = 1.206 \\times 10^6\\,\\Omega',
            result: '1.206 MΩ',
            explanation: 'At 60 Hz, a 2.2 nF capacitor has a high reactance of 1.21 MΩ (whereas at 10 MHz EMI frequencies, its reactance drops to just 7.2 Ω!).',
          },
          {
            stepNumber: 2,
            label: 'Calculate 60 Hz AC touch leakage current',
            formulaLatex: 'I_{\\text{leak,AC}} = \\frac{V_{\\text{mains}}}{X_C}',
            substitutionLatex: 'I_{\\text{leak,AC}} = \\frac{240\\,\\text{V}}{1.206 \\times 10^6\\,\\Omega}',
            result: '0.199 mA (199 µA RMS)',
            explanation: '199 µA is safely below the 0.25 mA Class II touch-current limit while still shunting MHz switching noise.',
          },
        ],
        finalAnswer: 'X_C(60 Hz) = 1.21 MΩ | I_leak,AC = 0.199 mA (199 µA RMS)',
        engineeringConclusion:
          'This calculation proves why Class Y capacitors are restricted to a few nanofarads and why they must carry IEC 60384-14 Y1/Y2 safety certification.',
      },
      {
        id: 'wc-cap-03-varactor-tuning',
        title: 'Calculating Varactor Junction Capacitance at Two Tuning Voltages',
        scenario:
          'An abrupt-junction varactor (γ = 0.5) has zero-bias capacitance C_j0 = 30 pF and built-in potential V_bi = 0.70 V. It tunes an LC oscillator as the reverse bias V_R is swept from 3.0 V to 8.0 V. Calculate C_j at both bias points and the resulting capacitance tuning ratio.',
        givenParameters: [
          { symbol: 'C_{j0}', value: '30', unit: 'pF', description: 'Zero-bias junction capacitance' },
          { symbol: 'V_{\\text{bi}}', value: '0.70', unit: 'V', description: 'Built-in barrier potential' },
          { symbol: '\\gamma', value: '0.5', unit: 'dimensionless', description: 'Abrupt-junction doping exponent' },
          { symbol: 'V_R', value: '3.0 / 8.0', unit: 'V', description: 'Reverse bias tuning voltages' },
        ],
        targetQuantity: 'Junction capacitance C_j at V_R = 3.0 V and 8.0 V, and the tuning ratio',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate C_j at V_R = 3.0 V',
            formulaLatex: 'C_j(V_R) = \\frac{C_{j0}}{\\left(1 + \\frac{V_R}{V_{\\text{bi}}}\\right)^\\gamma}',
            substitutionLatex: 'C_j(3.0\\,\\text{V}) = \\frac{30\\,\\text{pF}}{\\left(1 + \\frac{3.0}{0.70}\\right)^{0.5}} = \\frac{30}{\\sqrt{5.286}}',
            result: 'C_j ≈ 13.0 pF',
            explanation: 'At 3.0 V reverse bias the depletion region has widened enough to cut the capacitance from 30 pF to about 13.0 pF (13.05 pF before rounding).',
          },
          {
            stepNumber: 2,
            label: 'Calculate C_j at V_R = 8.0 V and the tuning ratio',
            formulaLatex: 'C_j(8.0\\,\\text{V}) = \\frac{30\\,\\text{pF}}{\\left(1 + \\frac{8.0}{0.70}\\right)^{0.5}} = \\frac{30}{\\sqrt{12.43}}',
            substitutionLatex: 'C_j(8.0\\,\\text{V}) \\approx 8.51\\,\\text{pF}, \\quad \\text{tuning ratio} = \\frac{13.05}{8.51} \\approx 1.53',
            result: 'C_j ≈ 8.51 pF; capacitance tuning ratio ≈ 1.53:1',
            explanation: 'Because oscillator frequency scales as f ∝ 1/√C, this 1.53:1 capacitance swing raises the resonant frequency by √1.53 ≈ 1.24× (about +24%) across the 3 V to 8 V tuning range.',
          },
        ],
        finalAnswer: 'C_j(3 V) ≈ 13.0 pF | C_j(8 V) ≈ 8.51 pF | Tuning ratio ≈ 1.53:1 (frequency ratio ≈ 1.24:1)',
        engineeringConclusion:
          'Raising the reverse bias always lowers C_j — the varactor is tuned purely by voltage, with no moving parts, exactly as eq-cap-05 states; keep the RF swing much smaller than V_R so the junction never approaches forward conduction.',
      },
    ],
    diagramIds: ['diag-cap-11-safety-xy-emi-rc-snubber'],
    calculatorIds: ['calc-cap-05-capacitive-reactance', 'calc-cap-06-ac-current'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Safety Certification (X1/X2/Y1/Y2)', 'Rated AC Voltage (V_AC)', 'Peak Pulse dV/dt (V/µs)', 'Varactor Tuning Ratio'],
    commonMistakes: [
      'Using a Class X2 capacitor between primary mains and secondary ground—Class X is NOT certified for safety isolation bridging; only Class Y1 (or two Y2s in series) is permitted across isolation barriers.',
      'Adjusting an RF trimmer capacitor with a steel screwdriver, whose hand and blade capacitance detunes the LC tank the moment the tool touches the rotor.',
    ],
    benchMeasurementTips: [
      'Always verify agency markings (UL, VDE, ENEC, CQC, IEC 60384-14) stamped directly on the body of replacement X and Y safety capacitors.',
    ],
    mentorPromptSuggestions: [
      'Why do ungrounded laptop chargers with a 2-prong plug sometimes produce a faint 115V AC "tingle" on a metal laptop chassis, and how does the internal Y-capacitor cause this?',
      'How do you design a DC bias tee for a varactor-tuned VCO so the tuning voltage source does not load the RF tank?',
    ],
  },

  // ==========================================================================
  // LESSON 4: ELECTRICAL CHARACTERISTICS & DATASHEET SPECIFICATIONS (PART 4)
  // ==========================================================================
  {
    id: 'comp-cap-lesson-04',
    chapterId: 'comp-ch-02-capacitors',
    categoryId: 'comp-cat-02-capacitors',
    lessonNumber: 4,
    title: 'Electrical Characteristics & Reading Real Capacitor Datasheets (All 23 Parameters)',
    subtitle:
      'Nominal C, tolerance, rated DC/AC voltage, ripple current, ESR, ESL, dissipation factor tan δ, leakage, insulation resistance, dielectric absorption, SRF, and endurance',
    estimatedMinutes: 32,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['linear-fixed-passive', 'nonlinear-dependent-passive'],
    canonicalSectionNumbers: [4, 7, 11, 12],
    learningObjectives: [
      'Interpret all 23 critical electrical specifications in commercial capacitor datasheets without inventing or assuming unverified ratings.',
      'Relate Equivalent Series Resistance (ESR) and Dissipation Factor (DF = tan δ = ESR / X_C) and calculate real internal heating P = I_rms² · ESR.',
      'Explain Dielectric Absorption ("soakage") and why it causes sample-and-hold ADCs and integrators to exhibit memory errors.',
      'Analyze Impedance vs. Frequency |Z(f)| plots to identify the Capacitive region, the Self-Resonant Frequency (SRF) minimum, and the Inductive ESL region.',
    ],
    prerequisiteLessonIds: ['comp-cap-lesson-02'],
    nextLessonId: 'comp-cap-lesson-05',
    tags: [
      'datasheet parameters',
      'esr',
      'esl',
      'dissipation factor',
      'tan delta',
      'ripple current',
      'dielectric absorption',
      'insulation resistance',
      'self-resonant frequency',
      'surge voltage',
    ],
    sections: [
      {
        id: 'cap-l04-s1',
        heading: '1. Voltage, Capacitance, ESR, ESL, Dissipation Factor & Ripple Current Ratings',
        bodyParagraphs: [
          '1. Nominal Capacitance (C_R) & 2. Tolerance: Measured at a standardized reference temperature (20°C or 25°C) and small AC test signal (typically 120 Hz for high-C electrolytics, 1 kHz for general ceramics/film, and 1 MHz for small C0G ceramics ≤ 1000 pF). Tolerances range from ±0.1 pF / ±1% (C0G) to ±5%/±10% (X7R, Film) and ±20% (Electrolytics, letter code M).',
          '3. Rated DC Voltage (V_R / WVDC), 4. DC Voltage Derating, 5. AC Voltage Rating & 20. Surge Voltage: V_R is the maximum continuous DC voltage (plus peak AC ripple) that may be applied at rated temperature. Surge voltage (typically 1.15 × V_R to 1.3 × V_R for electrolytics) is only for short, infrequent power-up transients (< 30 seconds). Engineering derating practice applies 70%–80% max of V_R for wet electrolytics and polymer caps, 50%–70% for MLCCs (also checking DC-bias C loss), and 50% for MnO₂ tantalums.',
          '6. Ripple Current (I_rms), 7. ESR, 8. ESL, 9. Dissipation Factor (tan δ) & 19. Ripple-Current Heating: Dissipation Factor DF = tan δ = ESR / X_C = 2πf · C · ESR is the ratio of resistive power loss to reactive power at a specified frequency (usually 120 Hz or 1 kHz). Because AC ripple current I_rms flowing through ESR generates internal Joule heat P = I_rms² · ESR, datasheets specify a maximum RMS ripple current at 100 Hz/120 Hz or 100 kHz together with frequency multiplier coefficients.',
        ],
        keyBullets: [
          'Quality Factor Q is the reciprocal of Dissipation Factor: Q = 1 / tan δ = X_C / ESR.',
          'Always check the frequency at which ripple current is specified: a low-ESR SMPS electrolytic rated for 2.0 A RMS at 100 kHz may only be rated for 0.9 A RMS at 120 Hz because dielectric losses rise at low frequencies.',
        ],
      },
      {
        id: 'cap-l04-s2',
        heading: '2. Leakage Current, Insulation Resistance, Dielectric Absorption & High-Frequency Impedance',
        bodyParagraphs: [
          '10. Leakage Current (I_leak) & 11. Insulation Resistance (R_ins): No dielectric is a perfect insulator. Electrolytic datasheets specify maximum DC leakage after 2 minutes as I_leak ≤ 0.01 · C · V_R (or 3 µA, whichever is greater). Film and ceramic datasheets specify Insulation Resistance R_ins (in GΩ) or the RC product (MΩ·µF, e.g., ≥ 10,000 s for polypropylene).',
          '12. Dielectric Absorption (DA / Soakage): When a charged capacitor is briefly shorted to 0 V and then left open-circuit, slow relaxation of deep dielectric dipoles causes a phantom voltage (0.01% to 2% of the original voltage) to creep back across the terminals! This is dangerous in high-voltage capacitor banks (which must be stored with shorting bars) and corrupts precision ADC sample-and-hold and op-amp integrator circuits (where Polypropylene, Polystyrene, or C0G with DA < 0.05% must be used).',
          '13–18 & 21–23. Temperature Coefficient, SRF, Impedance vs. Frequency, Endurance, Polarity & Safety Approvals: Above the Self-Resonant Frequency f_SRF = 1/(2π√(ESL·C)), impedance rises at +20 dB/decade with slope 2πf·ESL. Smaller SMD packages with wider terminations (reverse-geometry 0508 or 0306 instead of 0805) shorten the current loop and reduce ESL from ~800 pH to < 250 pH, pushing f_SRF much higher.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-cap-06-df-srf-leak',
        title: 'Dissipation Factor (tan δ), Quality Factor (Q) & Self-Resonant Frequency (SRF)',
        latex: '\\tan\\delta = \\text{DF} = \\frac{\\text{ESR}}{X_C} = 2\\pi f C \\cdot \\text{ESR} = \\frac{1}{Q}, \\qquad f_{\\text{SRF}} = \\frac{1}{2\\pi\\sqrt{\\text{ESL} \\cdot C}}',
        plainText: 'tan(delta) = ESR / X_C = 2 * pi * f * C * ESR = 1 / Q; f_SRF = 1 / (2 * pi * sqrt(ESL * C))',
        variables: [
          { symbol: '\\tan\\delta', name: 'Dissipation Factor (Loss Tangent)', unit: 'dimensionless', description: 'Ratio of ESR resistive loss to capacitive reactance X_C' },
          { symbol: 'Q', name: 'Quality Factor', unit: 'dimensionless', description: 'Reciprocal of dissipation factor (1 / tan δ)' },
          { symbol: 'f_{\\text{SRF}}', name: 'Self-Resonant Frequency', unit: 'Hz', description: 'Frequency where X_C = X_L and |Z| = ESR' },
          { symbol: '\\text{ESL}', name: 'Equivalent Series Inductance', unit: 'H', description: 'Parasitic package and lead inductance' },
        ],
        engineeringNotes: 'When a datasheet gives tan δ = 0.10 at 120 Hz instead of explicit ESR, compute ESR = tan δ / (2π · 120 Hz · C).',
        operatingAssumptions: ['Lumped series RLC model valid through first self-resonance.'],
        linkedCalculatorId: 'calc-cap-13-rlc-resonance-srf',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-cap-04-datasheet-df-srf',
        title: 'Extracting ESR from Datasheet Tan δ and Computing Self-Resonant Frequency of a 100 nF 0603 MLCC',
        scenario:
          'Part A: A 470 µF, 35 V aluminum electrolytic datasheet specifies maximum Dissipation Factor tan δ = 0.12 at f = 120 Hz, 20°C. Calculate its equivalent ESR at 120 Hz. Part B: A 100 nF 0603 X7R decoupling capacitor has package inductance ESL = 0.60 nH and ESR = 15 mΩ. Calculate its Self-Resonant Frequency f_SRF.',
        givenParameters: [
          { symbol: 'C_{\\text{elec}}', value: '470', unit: 'µF', description: 'Electrolytic capacitance' },
          { symbol: '\\tan\\delta', value: '0.12', unit: 'dimensionless', description: 'Dissipation factor at 120 Hz' },
          { symbol: 'C_{\\text{MLCC}}', value: '100', unit: 'nF', description: 'MLCC capacitance (10⁻⁷ F)' },
          { symbol: '\\text{ESL}', value: '0.60', unit: 'nH', description: '0603 package inductance (6 × 10⁻¹⁰ H)' },
        ],
        targetQuantity: 'ESR(120 Hz) of electrolytic and f_SRF of 100 nF MLCC',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate X_C at 120 Hz and extract ESR from tan δ',
            formulaLatex: 'X_C = \\frac{1}{2\\pi (120\\,\\text{Hz})(470 \\times 10^{-6}\\,\\text{F})}, \\quad \\text{ESR} = \\tan\\delta \\cdot X_C',
            substitutionLatex: 'X_C = 2.822\\,\\Omega \\implies \\text{ESR} = 0.12 \\times 2.822\\,\\Omega',
            result: 'ESR(120 Hz) = 0.339 Ω (339 mΩ)',
            explanation: 'At 120 Hz, the capacitor’s ESR is 339 mΩ.',
          },
          {
            stepNumber: 2,
            label: 'Calculate Self-Resonant Frequency f_SRF of the 100 nF 0603 MLCC',
            formulaLatex: 'f_{\\text{SRF}} = \\frac{1}{2\\pi\\sqrt{\\text{ESL} \\cdot C}}',
            substitutionLatex: 'f_{\\text{SRF}} = \\frac{1}{2\\pi\\sqrt{(0.60 \\times 10^{-9}\\,\\text{H})(100 \\times 10^{-9}\\,\\text{F})}}',
            result: 'f_SRF = 20.55 MHz',
            explanation: 'At 20.55 MHz, the 100 nF 0603 capacitor reaches its minimum impedance of 15 mΩ. Above 20.55 MHz, it becomes inductive!',
          },
        ],
        finalAnswer: 'Electrolytic ESR(120 Hz) = 339 mΩ | 100 nF 0603 f_SRF = 20.55 MHz',
        engineeringConclusion:
          'To decouple harmonics above 20 MHz, either minimize PCB via loop inductance or parallel a smaller 1 nF–10 nF capacitor in a 0402 package (higher SRF).',
      },
    ],
    diagramIds: ['diag-cap-03-parasitic-esr-esl-impedance'],
    calculatorIds: ['calc-cap-13-rlc-resonance-srf', 'calc-cap-14-esr-ripple-heating', 'calc-cap-05-capacitive-reactance'],
    linkedAppCalculatorFormulaIds: ['resonant-frequency'],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Nominal C & Tolerance', 'Rated DC/AC Voltage', 'Ripple Current I_rms', 'ESR & ESL', 'Dissipation Factor tan δ', 'Dielectric Absorption', 'SRF'],
    commonMistakes: [
      'Assuming a 10 µF capacitor is always better at decoupling high-frequency noise than a 100 nF capacitor—if the 10 µF is in a larger package with higher ESL (or is an electrolytic with high ESR), its high-frequency impedance above 5 MHz is much worse.',
    ],
    benchMeasurementTips: [
      'When measuring a high-capacity electrolytic on an LCR bridge, select SERIES equivalent mode (Cs-Rs) at 100 Hz / 120 Hz; when measuring a small high-impedance film/ceramic capacitor (< 1 nF), select PARALLEL mode (Cp-Rp) at 1 kHz / 1 MHz.',
    ],
    mentorPromptSuggestions: [
      'Why do LCR meters offer both Cs (series) and Cp (parallel) measurement modes, and how do you know which one to select?',
      'Explain why dielectric absorption ruins the accuracy of a dual-slope integrating ADC if a standard polyester (Mylar) capacitor is used as the integrating capacitor.',
    ],
  },

  // ==========================================================================
  // LESSON 5: CAPACITOR NETWORKS & TRANSIENT DYNAMICS (PART 5)
  // ==========================================================================
  {
    id: 'comp-cap-lesson-05',
    chapterId: 'comp-ch-02-capacitors',
    categoryId: 'comp-cat-02-capacitors',
    lessonNumber: 5,
    title: 'Capacitor Networks: Series/Parallel Combinations, Voltage Balancing, RC Transients, Decoupling & Charge Pumps',
    subtitle:
      'Equivalent capacitance, AC vs. DC series voltage sharing, balancing resistors, RC charging/discharging curves, RLC resonance, multi-stage PDN decoupling, and switched-capacitor networks',
    estimatedMinutes: 32,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['linear-fixed-passive'],
    canonicalSectionNumbers: [4, 6, 8, 9],
    learningObjectives: [
      'Calculate equivalent capacitance, charge distribution, and terminal voltages for series and parallel capacitor networks.',
      'Explain why series capacitors divide AC/transient voltage inversely with capacitance (V_k = Q/C_k) but divide steady-state DC voltage proportionally to their leakage resistances—requiring parallel balancing resistors.',
      'Analyze RC charging and discharging exponential waveforms across 1τ to 5τ and evaluate the effect of ESR, tolerance, and leakage.',
      'Explain the operation of RLC resonant networks, multi-stage LC/RC decoupling filters, diode-capacitor charge pumps, and switched-capacitor resistor equivalents (R_eq = 1/(f_clk · C)).',
    ],
    prerequisiteLessonIds: ['comp-cap-lesson-01', 'comp-cap-lesson-04'],
    nextLessonId: 'comp-cap-lesson-06',
    tags: [
      'series capacitors',
      'parallel capacitors',
      'balancing resistors',
      'voltage sharing',
      'rc charging',
      'rc discharging',
      'charge pump',
      'switched capacitor',
    ],
    sections: [
      {
        id: 'cap-l05-s1',
        heading: '1. Parallel & Series Capacitor Networks and Series Voltage Balancing',
        bodyParagraphs: [
          'Parallel Capacitor Networks: Capacitors connected in parallel experience the exact same terminal voltage V. Their plate areas effectively add, so total equivalent capacitance is the direct sum: C_eq,parallel = C₁ + C₂ + ··· + C_N. Parallel connection is used to build large energy-storage banks, reduce net Equivalent Series Resistance (ESR_eq = 1 / Σ(1/ESR_k)), increase total RMS ripple-current rating, and combine different dielectric/package sizes across a wideband Power Distribution Network (PDN).',
          'Series Capacitor Networks: When capacitors are connected in series, the same displacement current i(t) flows through every unit, depositing equal charge Q on each capacitor (assuming initially uncharged). Summing the individual voltages V_total = Q/C₁ + Q/C₂ + ··· yields the reciprocal formula: 1/C_eq,series = 1/C₁ + 1/C₂ + ··· + 1/C_N. Critically, the smallest capacitance in a series string develops the LARGEST share of the transient voltage: V₁ = V_total · C_eq / C₁!',
          'Why Series Electrolytics & Supercapacitors Require Balancing Resistors: Once a series capacitor string reaches DC steady state, displacement current drops to zero and voltage division is controlled entirely by each capacitor’s parallel DC leakage resistance R_leak! Because electrolytic leakage resistance varies by ±50% between parts, one capacitor can easily be pushed above its rated voltage V_R. Connecting matched parallel balancing resistors R_bal across each series stage forces equal DC voltage sharing.',
        ],
        keyBullets: [
          'Two equal capacitors C in series have C_eq = C/2 and double the theoretical voltage rating (with balancing resistors), while ESR doubles (ESR_eq = 2 · ESR).',
          'Balancing Resistor Sizing Rule: Choose R_bal so the resistor bleed current I_bal = V_stage / R_bal is at least 10× larger than the maximum leakage-current mismatch ΔI_leak between the series capacitors.',
        ],
        engineeringCallout: {
          type: 'design-rule',
          title: 'Anti-Resonance Warning When Paralleling Different Capacitor Values',
          text: 'When a small low-ESR ceramic capacitor (e.g., 100 nF) is placed in parallel with a larger low-ESR capacitor (e.g., 10 µF), at frequencies between their two SRFs the 10 µF capacitor is already inductive (X_L) while the 100 nF is still capacitive (X_C). They form a parallel LC tank that creates a sharp high-impedance anti-resonance spike unless damped by appropriate ESR.',
        },
      },
      {
        id: 'cap-l05-s2',
        heading: '2. RC Charging/Discharging, Multi-Stage Filtering, Charge Pumps & Switched-Capacitor Networks',
        bodyParagraphs: [
          'RC Charging and Discharging: When a step voltage V_S is applied to an uncharged series RC circuit at t = 0, capacitor voltage rises exponentially: v_C(t) = V_S(1 - e^(-t/τ)), while charging current decays from I_0 = V_S/R as i_C(t) = (V_S/R)e^(-t/τ). At t = 1τ, v_C = 63.2% V_S; at 2τ, 86.5%; at 3τ, 95.0%; at 4τ, 98.2%; and at 5τ, 99.33% (considered fully charged in engineering practice). During discharge from V_0 through R, both voltage and current decay as e^(-t/τ).',
          'Charge Pump & Switched-Capacitor Networks: Because capacitor voltage cannot jump instantaneously, switching a charged "flying capacitor" C_fly from ground reference to a supply rail V_in lifts its positive terminal to 2·V_in (voltage doubler) or inverts V_in to -V_in (e.g., ICL7660 / MAX232). Furthermore, in CMOS integrated circuits, rapidly toggling a small capacitor C between two nodes at clock frequency f_clk transfers charge q = C·ΔV per cycle, creating an accurate switched-capacitor equivalent resistance R_eq = 1 / (f_clk · C) without bulky on-chip resistors.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-cap-07-series-parallel-rc',
        title: 'Series/Parallel Equivalent Capacitance & Exponential RC Charging/Discharging Laws',
        latex: 'C_{\\text{parallel}} = \\sum_{k=1}^N C_k, \\quad \\frac{1}{C_{\\text{series}}} = \\sum_{k=1}^N \\frac{1}{C_k}, \\quad v_{\\text{charge}}(t) = V_S\\left(1 - e^{-t/(RC)}\\right), \\quad v_{\\text{discharge}}(t) = V_0\\,e^{-t/(RC)}',
        plainText: 'C_parallel = sum(C_k); 1/C_series = sum(1/C_k); v_charge(t) = V_S*(1 - exp(-t/(R*C))); v_discharge(t) = V_0*exp(-t/(R*C))',
        variables: [
          { symbol: 'C_{\\text{parallel}}', name: 'Parallel Equivalent Capacitance', unit: 'F', description: 'Direct sum of parallel branch capacitances' },
          { symbol: 'C_{\\text{series}}', name: 'Series Equivalent Capacitance', unit: 'F', description: 'Reciprocal sum of series capacitances (always smaller than smallest C_k)' },
          { symbol: 'V_S', name: 'Step Supply Voltage', unit: 'V', description: 'Charging source voltage' },
          { symbol: 'V_0', name: 'Initial Capacitor Voltage', unit: 'V', description: 'Starting voltage prior to discharge' },
        ],
        engineeringNotes: 'In switched-capacitor CMOS filters, R_eq = 1/(f_clk · C) allows filter cutoff frequencies f_c = 1/(2π R_eq C_int) = f_clk·(C/C_int)/(2π) to be tuned precisely by a crystal clock and capacitor ratio.',
        operatingAssumptions: ['Linear capacitors with initial charge Q(0)=0 for series transient sharing.'],
        linkedCalculatorId: 'calc-cap-04-rc-charging-discharging',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-cap-05-series-voltage-sharing-balancing',
        title: 'Series Capacitor Bank Design for an 800 V DC Bus Using Two 450 V Electrolytics',
        scenario:
          'An engineer connects two 470 µF, 450 V DC electrolytic capacitors in series across a 700 V DC link. Due to ±20% manufacturing tolerance, C₁ = 400 µF (-15%) and C₂ = 540 µF (+15%), and their worst-case DC leakage current mismatch is ΔI_leak = 0.25 mA. Calculate (1) the series equivalent capacitance, (2) the un-balanced transient AC/step voltage across C₁ and C₂, and (3) the maximum balancing resistor value R_bal required across each capacitor to limit DC steady-state imbalance to ≤ 15 V.',
        givenParameters: [
          { symbol: 'C_1', value: '400', unit: 'µF', description: 'Lower-tolerance series capacitor' },
          { symbol: 'C_2', value: '540', unit: 'µF', description: 'Upper-tolerance series capacitor' },
          { symbol: 'V_{\\text{bus}}', value: '700', unit: 'V', description: 'Total DC bus voltage' },
          { symbol: '\\Delta I_{\\text{leak}}', value: '0.25', unit: 'mA', description: 'Leakage current mismatch between C1 and C2' },
        ],
        targetQuantity: 'C_eq, transient voltages V_1 and V_2, and balancing resistor R_bal',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate equivalent series capacitance C_eq',
            formulaLatex: 'C_{\\text{eq}} = \\frac{C_1 C_2}{C_1 + C_2}',
            substitutionLatex: 'C_{\\text{eq}} = \\frac{400 \\times 540}{400 + 540} = \\frac{216000}{940}',
            result: '229.8 µF',
            explanation: 'Total series capacitance is 229.8 µF.',
          },
          {
            stepNumber: 2,
            label: 'Calculate initial step voltage sharing across C₁ and C₂',
            formulaLatex: 'V_1 = V_{\\text{bus}} \\frac{C_{\\text{eq}}}{C_1}, \\qquad V_2 = V_{\\text{bus}} \\frac{C_{\\text{eq}}}{C_2}',
            substitutionLatex: 'V_1 = 700 \\times \\frac{229.8}{400} = 402.1\\,\\text{V}, \\quad V_2 = 700 \\times \\frac{229.8}{540} = 297.9\\,\\text{V}',
            result: 'V₁ = 402.1 V, V₂ = 297.9 V',
            explanation: 'Because C₁ is smaller (400 µF), it absorbs 402.1 V during bus charging—already close to its 450 V limit!',
          },
          {
            stepNumber: 3,
            label: 'Size parallel balancing resistors R_bal for ΔV_DC ≤ 15 V',
            formulaLatex: 'R_{\\text{bal}} \\le \\frac{2 \\cdot \\Delta V_{\\max}}{\\Delta I_{\\text{leak}}}',
            substitutionLatex: 'R_{\\text{bal}} \\le \\frac{2 \\times 15\\,\\text{V}}{0.25 \\times 10^{-3}\\,\\text{A}} = 120\\,\\text{k}\\Omega \\implies \\text{Select } 100\\,\\text{k}\\Omega',
            result: 'R_bal = 100 kΩ (dissipating 350² / 100k = 1.225 W each; use 3 W or 5 W flameproof resistors)',
            explanation: 'Two 100 kΩ balancing resistors clamp the steady-state DC voltage offset and safely discharge the bank after power-down.',
          },
        ],
        finalAnswer: 'C_eq = 229.8 µF | V₁(step) = 402.1 V, V₂(step) = 297.9 V | R_bal = 100 kΩ (≥ 3 W rating per resistor)',
        engineeringConclusion:
          'Never connect electrolytic or supercapacitor cells in series without balancing resistors or active cell balancers, and match cells from the same production lot.',
      },
    ],
    diagramIds: ['diag-cap-04-series-parallel-balancing', 'diag-cap-02-rc-charge-discharge-curves'],
    calculatorIds: [
      'calc-cap-04-rc-charging-discharging',
      'calc-cap-07-series-capacitors',
      'calc-cap-08-parallel-capacitors',
      'calc-cap-11-capacitor-bank-energy',
    ],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Capacitance Tolerance', 'Leakage Current (I_leak)', 'Rated Voltage (V_R)'],
    commonMistakes: [
      'Forgetting that two 2.7 V supercapacitors in series on a 5.0 V rail can still fail if one cell has 15% lower capacitance or higher leakage, pushing that cell above 2.85 V without an active or resistive balancer.',
    ],
    benchMeasurementTips: [
      'When probing a series high-voltage capacitor stack on a 400 V–800 V DC bus, never clip a grounded oscilloscope probe reference clip to the midpoint node between C₁ and C₂—that shorts the lower capacitor directly to earth ground! Use a high-voltage differential probe.',
    ],
    mentorPromptSuggestions: [
      'How does a Dickson charge pump multiply DC voltage using only capacitors and diodes?',
      'Why does connecting agrounded oscilloscope clip to the midpoint of a series DC-link capacitor bank cause an immediate explosion?',
    ],
  },

  // ==========================================================================
  // LESSON 6: COMPLETE MATHEMATICS & ENGINEERING CALCULATIONS (PART 6)
  // ==========================================================================
  {
    id: 'comp-cap-lesson-06',
    chapterId: 'comp-ch-02-capacitors',
    categoryId: 'comp-cat-02-capacitors',
    lessonNumber: 6,
    title: 'Capacitor Engineering Mathematics: Complete Derivations & Real vs. Reactive Power',
    subtitle:
      'Rigorous derivations and worked examples for all 17 core capacitor calculations, strictly distinguishing stored energy (J), reactive power (VAR), and real ESR dissipation (W)',
    estimatedMinutes: 35,
    difficulty: 'Advanced',
    deviceClassificationsCovered: ['linear-fixed-passive'],
    canonicalSectionNumbers: [2, 4, 8, 9, 13, 15],
    learningObjectives: [
      'Execute complete engineering derivations for capacitance, charge, stored energy, τ, charging/discharging voltages, X_C, AC current, complex impedance Z, ripple voltage, hold-up time, cutoff frequency, series/parallel C_eq, RLC resonance, bank energy, and ESR heating.',
      'Strictly distinguish Stored Electrostatic Energy E = ½CV² (Joules), Reactive Power Q = V_rms·I_rms = ωCV_rms² (VAR, zero net heat), and Real Dissipated Power P_real = I_rms²·ESR (Watts of internal Joule heat).',
      'Derive the constant-power SMPS hold-up time equation from conservation of energy ΔE = ½C(V_nom² - V_min²) = (P_load / η)·t_hold.',
      'Calculate rectifier and switching-regulator ripple voltages including both capacitive charge/discharge droop and ESR step voltage.',
    ],
    prerequisiteLessonIds: ['comp-cap-lesson-01', 'comp-cap-lesson-05'],
    nextLessonId: 'comp-cap-lesson-07',
    tags: [
      'capacitor mathematics',
      'reactive power var',
      'real power esr',
      'holdup time equation',
      'ripple voltage derivation',
      'cutoff frequency',
      'rlc resonance',
    ],
    sections: [
      {
        id: 'cap-l06-s1',
        heading: '1. Complete 17-Item Mathematical Reference & Derivations',
        bodyParagraphs: [
          '1–3. Capacitance, Charge & Stored Energy: From Gauss’s Law E = σ/(ε₀ε_r) = Q/(ε₀ε_rA) and V = E·d, we obtain C = Q/V = ε₀ε_rA/d. The work required to move incremental charge dq against existing potential v = q/C is dE = v·dq = (q/C)dq; integrating from q = 0 to Q yields E = ½Q²/C = ½CV² = ½QV.',
          '4–6. RC Time Constant, Charging & Discharging Voltages: Applying Kirchhoff’s Voltage Law around a series RC loop driven by V_S gives V_S = R·C(dv_C/dt) + v_C. Solving the first-order linear ODE with τ = RC gives v_charge(t) = V_S(1 - e^(-t/τ)) and v_discharge(t) = V_0·e^(-t/τ). To find the time required to reach a target voltage V_target during charging: t = -RC · ln(1 - V_target / V_S).',
          '7–9 & 12–14. Reactance, AC Current, Complex Impedance, Cutoff Frequency & RLC Resonance: For v(t) = V_pk cos(ωt), i(t) = C(dv/dt) = -ωC V_pk sin(ωt) = ωC V_pk cos(ωt + 90°). Thus X_C = 1/(ωC) = 1/(2πfC) and I_rms = V_rms / X_C = 2πfC·V_rms. Including series ESR and ESL gives Z(jω) = ESR + j(ω·ESL - 1/(ωC)) with magnitude |Z| = √(ESR² + (X_L - X_C)²). In an RC filter, the -3 dB half-power cutoff frequency occurs where X_C = R, yielding f_c = 1/(2πRC). In an RLC network, resonance occurs where X_L = X_C, yielding f_0 = 1/(2π√(LC)).',
        ],
        keyBullets: [
          '10. Ripple Voltage: For a rectifier discharging at approximately constant load current I_load for period T_ripple = 1/f_ripple (where f_ripple = f_line for half-wave and 2·f_line for full-wave), ΔV_C ≈ I_load / (f_ripple · C). Adding ESR step ripple gives ΔV_total ≈ I_load/(f_ripple·C) + I_pk·ESR.',
          '11 & 16. Hold-Up Time & Capacitor-Bank Energy: As a bulk capacitor bank C discharges from V_nom down to the regulator’s minimum dropout threshold V_min while supplying constant power P_in = P_load/η, the usable energy extracted is ΔE = ½C(V_nom² - V_min²), giving t_hold = ½C(V_nom² - V_min²) / P_in.',
        ],
        engineeringCallout: {
          type: 'classification-boundary',
          title: 'Crucial Distinction: Stored Energy (J) vs. Reactive Power (VAR) vs. Real Power (W)',
          text: 'Never confuse these three quantities! (1) Stored Energy E = ½CV² (Joules) is the one-time electrostatic energy held at voltage V. (2) Reactive Power Q = V_rms·I_rms = 2πfC·V_rms² (VAR) is the rate at which energy sloshes back and forth between the AC source and the capacitor’s electric field twice per AC cycle—producing ZERO net heat in an ideal dielectric. (3) Real Power P = I_rms²·ESR (Watts) is the irreversible Joule heat dissipated inside the capacitor’s Equivalent Series Resistance.',
        },
      },
      {
        id: 'cap-l06-s2',
        heading: '2. Why Constant-Power Hold-Up Differs from Constant-Current Discharge',
        bodyParagraphs: [
          'A frequent engineering error when sizing SMPS primary bulk capacitors is using the linear constant-current formula C = I · Δt / ΔV. An isolated DC-DC converter or SMPS regulates its output voltage, so as the primary DC bus voltage V_bus droops during an AC mains dropout, the converter draws MORE input current I_bus(t) = P_in / V_bus(t) to maintain constant output power! Therefore, you MUST equate energy: ½C(V_nom² - V_min²) = P_in · t_hold.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-cap-08-holdup-ripple',
        title: 'Power Supply Hold-Up Time & Full-Wave / Buck Ripple Voltage Equations',
        latex: 't_{\\text{hold}} = \\frac{\\frac{1}{2} C \\left(V_{\\text{nom}}^2 - V_{\\min}^2\\right)}{P_{\\text{load}} / \\eta}, \\qquad \\Delta V_{\\text{rect}} \\approx \\frac{I_{\\text{load}}}{f_{\\text{ripple}} C} + I_{\\text{pk}}\\cdot\\text{ESR}, \\qquad \\Delta V_{\\text{buck}} = \\frac{\\Delta I_L}{8 f_{\\text{sw}} C} + \\Delta I_L \\cdot \\text{ESR}',
        plainText: 't_hold = 0.5 * C * (V_nom^2 - V_min^2) / (P_load / eta); dV_rect = I_load / (f_ripple * C) + I_pk * ESR',
        variables: [
          { symbol: 't_{\\text{hold}}', name: 'Hold-Up Time', unit: 's', description: 'Duration the supply stays in regulation after AC mains loss' },
          { symbol: 'V_{\\text{nom}}', name: 'Nominal DC Bus Voltage', unit: 'V', description: 'DC bus voltage prior to AC dropout' },
          { symbol: 'V_{\\min}', name: 'Minimum Regulator Input Voltage', unit: 'V', description: 'UVLO / dropout threshold where converter loses regulation' },
          { symbol: 'P_{\\text{load}}', name: 'Output Load Power', unit: 'W', description: 'Continuous power delivered to load' },
          { symbol: '\\eta', name: 'Converter Efficiency', unit: 'dimensionless', description: 'Power conversion efficiency (e.g. 0.88)' },
        ],
        engineeringNotes: 'Always apply the capacitor’s negative tolerance (e.g., 0.8 × C_nominal for a ±20% electrolytic) when calculating guaranteed minimum hold-up time.',
        operatingAssumptions: ['Constant-power downstream regulator load during hold-up interval.'],
        linkedCalculatorId: 'calc-cap-12-holdup-time-estimator',
      },
      {
        id: 'eq-cap-09-real-reactive-power',
        title: 'Real ESR Heating Power (Watts) vs. Reactive Power (VAR)',
        latex: 'P_{\\text{real}} = I_{\\text{rms}}^2 \\cdot \\text{ESR} \\;\\;[\\text{W}], \\qquad Q_{\\text{reactive}} = V_{\\text{rms}} I_{\\text{rms}} = \\frac{V_{\\text{rms}}^2}{X_C} = 2\\pi f C V_{\\text{rms}}^2 \\;\\;[\\text{VAR}]',
        plainText: 'P_real = I_rms^2 * ESR [Watts]; Q_reactive = 2 * pi * f * C * V_rms^2 [VAR]',
        variables: [
          { symbol: 'P_{\\text{real}}', name: 'Real Dissipated Power', unit: 'W', description: 'Actual thermal heat generated inside the capacitor' },
          { symbol: 'Q_{\\text{reactive}}', name: 'Reactive Power', unit: 'VAR', description: 'Peak rate of electrostatic energy exchange per cycle' },
        ],
        engineeringNotes: 'Notice that P_real = Q_reactive · tan δ.',
        operatingAssumptions: ['Sinusoidal steady-state AC operation.'],
        linkedCalculatorId: 'calc-cap-14-esr-ripple-heating',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-cap-06-smps-holdup-and-esr-heating',
        title: 'Sizing an SMPS Primary Bulk Capacitor for 20 ms Hold-Up and Auditing ESR Heating',
        scenario:
          'A 90 W AC-DC power supply (efficiency η = 90%, so P_in = 100 W) operates with a rectified DC bus of V_nom = 320 V DC and drops out of regulation at V_min = 220 V DC. (1) Calculate the minimum actual capacitance required to guarantee t_hold = 20.0 ms (one full 50 Hz mains cycle). (2) If a 100 µF capacitor (accounting for -20% tolerance, nominal 120 µF) with ESR = 0.65 Ω carries I_rms = 0.80 A of ripple current, compute the internal real power dissipation P_real.',
        givenParameters: [
          { symbol: 'P_{\\text{in}}', value: '100', unit: 'W', description: 'P_load / η = 90 W / 0.90' },
          { symbol: 'V_{\\text{nom}}', value: '320', unit: 'V', description: 'Nominal HV DC bus voltage' },
          { symbol: 'V_{\\min}', value: '220', unit: 'V', description: 'Minimum operating DC bus voltage' },
          { symbol: 't_{\\text{hold}}', value: '0.020', unit: 's', description: 'Required 20 ms hold-up time' },
          { symbol: 'I_{\\text{rms}}', value: '0.80', unit: 'A', description: 'RMS ripple current' },
          { symbol: '\\text{ESR}', value: '0.65', unit: 'Ω', description: 'Capacitor ESR' },
        ],
        targetQuantity: 'Minimum required C_min, nominal C_nom (with -20% tolerance), and P_real',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate required energy ΔE for 100 W over 20 ms',
            formulaLatex: '\\Delta E = P_{\\text{in}} \\cdot t_{\\text{hold}}',
            substitutionLatex: '\\Delta E = 100\\,\\text{W} \\times 0.020\\,\\text{s} = 2.00\\,\\text{J}',
            result: '2.00 Joules',
            explanation: 'The bulk capacitor must release 2.00 J of usable energy while discharging from 320 V to 220 V.',
          },
          {
            stepNumber: 2,
            label: 'Solve for minimum capacitance C_min and nominal rating (with -20% tolerance)',
            formulaLatex: 'C_{\\min} = \\frac{2 \\cdot \\Delta E}{V_{\\text{nom}}^2 - V_{\\min}^2}, \\qquad C_{\\text{nom}} = \\frac{C_{\\min}}{0.80}',
            substitutionLatex: 'C_{\\min} = \\frac{2(2.00)}{320^2 - 220^2} = \\frac{4.00}{102400 - 48400} = \\frac{4.00}{54000} = 74.07\\,\\mu\\text{F}',
            result: 'C_min = 74.1 µF → Select standard 100 µF or 120 µF (400 V / 450 V rated)',
            explanation: 'With -20% tolerance, a 100 µF capacitor guarantees 80 µF minimum (> 74.1 µF).',
          },
          {
            stepNumber: 3,
            label: 'Calculate real ESR thermal dissipation P_real',
            formulaLatex: 'P_{\\text{real}} = I_{\\text{rms}}^2 \\cdot \\text{ESR}',
            substitutionLatex: 'P_{\\text{real}} = (0.80\\,\\text{A})^2 \\times 0.65\\,\\Omega',
            result: '0.416 W (416 mW)',
            explanation: '416 mW of continuous Joule heat is dissipated inside the capacitor core.',
          },
        ],
        finalAnswer: 'C_min = 74.1 µF (Select 100 µF / 400V–450V) | P_real = 0.416 W',
        engineeringConclusion:
          'Energy conservation ½C(V_nom² - V_min²) = P·t is the only physically valid way to size constant-power hold-up capacitors.',
      },
    ],
    diagramIds: ['diag-cap-05-full-wave-rectifier-ripple', 'diag-cap-06-buck-cin-cout-current-paths'],
    calculatorIds: [
      'calc-cap-10-ripple-voltage-estimator',
      'calc-cap-12-holdup-time-estimator',
      'calc-cap-14-esr-ripple-heating',
    ],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Nominal C & -20% Tolerance', 'ESR at 120 Hz & 100 kHz', 'Rated Ripple Current (I_rms)'],
    commonMistakes: [
      'Using C = I·Δt/ΔV for SMPS hold-up sizing, which underestimates required capacitance because input current increases as bus voltage falls.',
    ],
    benchMeasurementTips: [
      'To measure output ripple voltage accurately on an oscilloscope, remove the 6-inch alligator ground lead and use a tip-and-barrel spring clip directly across the output capacitor pads with 20 MHz bandwidth limit enabled.',
    ],
    mentorPromptSuggestions: [
      'Derive the exact peak-to-peak capacitive ripple voltage ΔV_C = ΔI_L / (8 · f_sw · C) for a synchronous buck converter from the triangular inductor current waveform.',
    ],
  },

  // ==========================================================================
  // LESSON 7: POWER SUPPLY & POWER ELECTRONICS APPLICATIONS (PART 2A: ITEMS 1–18)
  // ==========================================================================
  {
    id: 'comp-cap-lesson-07',
    chapterId: 'comp-ch-02-capacitors',
    categoryId: 'comp-cat-02-capacitors',
    lessonNumber: 7,
    title: 'Power Supply & Power Electronics Applications (Applications 1–18)',
    subtitle:
      'Input bulk & rectifier smoothing, DC bus energy storage, Buck/Boost/Flyback input & output capacitors, PFC DC-link, controller bypass, soft-start, hold-up, and safe DC-bus discharge',
    estimatedMinutes: 34,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['linear-fixed-passive'],
    canonicalSectionNumbers: [6, 8, 9, 12],
    learningObjectives: [
      'Explain the circuit operation, placement, failure consequences, and selection rules for all 18 Power Supply and Power Electronics capacitor roles.',
      'Contrast the discontinuous pulsed input current of a Buck converter (demanding ultra-low-ESR/ESL input MLCCs) against the discontinuous pulsed output current of a Boost or Flyback converter.',
      'Size rectifier smoothing, PFC DC-link, PWM controller VCC bypass, and soft-start timing capacitors.',
      'Design capacitor-bank energy buffers and safe DC-bus discharge networks.',
    ],
    prerequisiteLessonIds: ['comp-cap-lesson-06'],
    nextLessonId: 'comp-cap-lesson-08',
    tags: [
      'bulk capacitor',
      'rectifier smoothing',
      'buck converter capacitor',
      'boost converter capacitor',
      'flyback capacitor',
      'pfc dc-link',
      'soft-start capacitor',
      'ripple current',
    ],
    sections: [
      {
        id: 'cap-l07-s1',
        heading: '1. Rectifier Smoothing, Input Bulk, PFC DC-Link, Hold-Up & Energy Buffering (Apps 1–4, 9, 12–15, 17–18)',
        bodyParagraphs: [
          'In AC-DC power supplies, a bridge rectifier converts sinusoidal AC into pulsating full-wave DC at 2·f_line (100 Hz or 120 Hz) that drops to zero volts every 8.33 ms / 10 ms. (1–3) Input Bulk Filtering & Rectifier Smoothing Capacitors are connected directly across the bridge rectifier output (or DC input jack) to store charge near the AC voltage peaks and supply load current during the valleys. If removed, the DC rail collapses to 0 V twice per cycle (100% ripple), causing downstream regulators to drop out at 100/120 Hz. If capacitance is too small, ripple voltage ΔV = I_load/(2fC) is excessive; if oversized without an NTC thermistor or precharge resistor, turn-on inrush current I_inrush = V_pk/R_loop can weld power switch contacts or blow rectifier diodes.',
          '(4, 9, 12, 13–15, 17–18) SMPS Primary Bulk, Active PFC DC-Link, Ripple Management, Hold-Up Support & Discharge Networks: In an active Power Factor Correction (PFC) boost front end, the PFC DC-link capacitor (typically 380 V–400 V DC, 450 V rated 105°C electrolytic) absorbs BOTH the 100/120 Hz twice-line-frequency power pulsation AND the 65 kHz–130 kHz high-frequency boost switching ripple current. Multiple parallel capacitors or hybrid polymer+film banks are used to share RMS ripple current so internal ESR heating stays safe. Across every high-voltage DC bus (> 60 V), a permanent bleeder/discharge resistor network is connected in parallel to discharge the capacitor bank after mains removal. There is no universal discharge time: the bus decays exponentially as V(t) = V₀·e^(−t/τ) with τ = R_bleed·C, so the time to fall below a safe threshold V_safe is t = τ·ln(V₀/V_safe) and must be computed from the actual R_bleed and C. Worked check against Circuit 6 in Lesson 13 (R_bleed = 300 kΩ across C_bulk = 100 µF, so τ = 30 s, starting from V₀ = 325 V): t = 30·ln(325/60) ≈ 51 s to fall below 60 V — and after only 5 s the bus is still at 325·e^(−5/30) ≈ 275 V. Never assume a bus is safe a few seconds after switch-off; always verify with a meter.',
        ],
        keyBullets: [
          'Rectifier Capacitor Peak Charging Current: Because the reservoir capacitor only charges during the brief 1–2 ms window near the AC peak when V_ac > V_cap, the RMS ripple current in the capacitor is typically 2.2× to 3.0× the DC load current I_load!',
        ],
      },
      {
        id: 'cap-l07-s2',
        heading: '2. Buck, Boost, Flyback, Controller Bypass, Auxiliary Supply & Soft-Start (Apps 5–8, 10–11, 16)',
        bodyParagraphs: [
          '(5–6) Buck Converter Input (C_in) vs. Output (C_out) Capacitors: In a buck converter, the high-side switch chops the input current into a steep rectangular square wave (0 A to I_load in < 20 ns), while the output inductor delivers a smooth triangular current to C_out. Therefore, the Buck INPUT capacitor C_in experiences severe RMS ripple current I_Cin,rms = I_load · √(D(1 - D)) (maximum 0.5 · I_load at D = 50%) and high dI/dt! C_in MUST include low-ESL X7R MLCCs placed within 1–2 mm of the MOSFET drain and source pins; if omitted, L_trace(dI/dt) voltage spikes destroy the MOSFET. Meanwhile, C_out absorbs the triangular inductor ripple ΔI_L and provides transient load-step charge before the control loop responds.',
          '(7–8) Boost & Flyback Converter Capacitors: In a boost or flyback converter, the diode/synchronous rectifier delivers discontinuous rectangular current pulses to the OUTPUT capacitor C_out! Thus, Boost and Flyback OUTPUT capacitors experience very high RMS ripple current and ESR step voltage ΔV_ESR = I_pk · ESR, requiring low-ESR conductive polymer or parallel MLCC banks.',
          '(10–11, 16) Controller Bypass, Auxiliary Winding Filtering & Soft-Start Timing: PWM controller ICs (e.g., UC3842, TL494) drive capacitive MOSFET gates with 1 A–3 A current spikes; a local 0.1 µF–1 µF X7R ceramic bypass capacitor directly across VCC–GND plus a 10 µF–47 µF auxiliary supply hold-up capacitor prevents UVLO resets. A Soft-Start capacitor (C_SS, typically 10 nF–100 nF C0G/X7R) connected to the controller’s SS pin is charged by an internal microampere current source (e.g. 5 µA) to ramp the reference voltage slowly over 5–20 ms, preventing output overshoot and inductor saturation at startup.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-cap-10-buck-cin-softstart',
        title: 'Buck Converter Input Capacitor RMS Current & Soft-Start Ramp Time',
        latex: 'I_{C_{\\text{in}},\\text{rms}} = I_{\\text{load}} \\sqrt{D(1 - D)}, \\qquad t_{\\text{ss}} = \\frac{C_{\\text{SS}} \\cdot V_{\\text{ref}}}{I_{\\text{SS}}}',
        plainText: 'I_Cin_rms = I_load * sqrt(D * (1 - D)); t_ss = (C_SS * V_ref) / I_SS',
        variables: [
          { symbol: 'I_{C_{\\text{in}},\\text{rms}}', name: 'Buck Input Capacitor RMS Current', unit: 'A', description: 'AC RMS current handled by C_in (peaks at 0.5·I_load when D = 0.5)' },
          { symbol: 'D', name: 'Buck Duty Cycle', unit: 'dimensionless', description: 'V_out / V_in' },
          { symbol: 't_{\\text{ss}}', name: 'Soft-Start Ramp Time', unit: 's', description: 'Time for output voltage to ramp from 0% to 100%' },
          { symbol: 'C_{\\text{SS}}', name: 'Soft-Start Capacitance', unit: 'F', description: 'Timing capacitor on controller SS pin' },
          { symbol: 'I_{\\text{SS}}', name: 'Internal Soft-Start Pull-Up Current', unit: 'A', description: 'Datasheet constant charging current (typically 2 µA to 10 µA)' },
        ],
        engineeringNotes: 'Never use a leaky capacitor on a microampere soft-start pin—if capacitor leakage approaches I_SS, the converter will never finish soft-start!',
        operatingAssumptions: ['Continuous Conduction Mode (CCM) buck operation.'],
        linkedCalculatorId: 'calc-cap-10-ripple-voltage-estimator',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-cap-07-buck-cin-softstart',
        title: 'Sizing Buck Input Capacitor Ripple Rating and Soft-Start Capacitor for a 12 V → 5 V, 6 A Converter',
        scenario:
          'A synchronous buck converter steps V_in = 12.0 V down to V_out = 5.0 V at I_load = 6.0 A. Its PWM controller has an internal soft-start current I_SS = 5.0 µA and reference V_ref = 0.80 V. Calculate (1) the duty cycle D and RMS ripple current in the input capacitor C_in, and (2) the soft-start capacitor C_SS required for a 10.0 ms startup ramp.',
        givenParameters: [
          { symbol: 'V_{\\text{in}}', value: '12.0', unit: 'V', description: 'Input supply voltage' },
          { symbol: 'V_{\\text{out}}', value: '5.0', unit: 'V', description: 'Regulated output voltage' },
          { symbol: 'I_{\\text{load}}', value: '6.0', unit: 'A', description: 'Continuous load current' },
          { symbol: 'I_{\\text{SS}}', value: '5.0', unit: 'µA', description: 'Soft-start charging current' },
          { symbol: 'V_{\\text{ref}}', value: '0.80', unit: 'V', description: 'Feedback reference voltage' },
        ],
        targetQuantity: 'Input capacitor RMS current I_Cin,rms and soft-start capacitor C_SS for t_ss = 10 ms',
        steps: [
          {
            stepNumber: 1,
            label: 'Compute duty cycle D and Buck input capacitor RMS ripple current',
            formulaLatex: 'D = \\frac{V_{\\text{out}}}{V_{\\text{in}}} = \\frac{5.0}{12.0} = 0.4167, \\quad I_{C_{\\text{in}},\\text{rms}} = I_{\\text{load}}\\sqrt{D(1-D)}',
            substitutionLatex: 'I_{C_{\\text{in}},\\text{rms}} = 6.0\\,\\text{A} \\times \\sqrt{0.4167 \\times 0.5833} = 6.0 \\times 0.4930',
            result: '2.958 A RMS',
            explanation: 'C_in must handle nearly 3.0 A RMS of high-frequency switching current! Use two parallel 10 µF 25V 1206 X7R MLCCs plus a low-ESR bulk polymer cap.',
          },
          {
            stepNumber: 2,
            label: 'Calculate soft-start capacitor C_SS for t_ss = 10.0 ms',
            formulaLatex: 'C_{\\text{SS}} = \\frac{I_{\\text{SS}} \\cdot t_{\\text{ss}}}{V_{\\text{ref}}}',
            substitutionLatex: 'C_{\\text{SS}} = \\frac{(5.0 \\times 10^{-6}\\,\\text{A})(0.010\\,\\text{s})}{0.80\\,\\text{V}} = 62.5 \\times 10^{-9}\\,\\text{F}',
            result: '62.5 nF → Select standard 68 nF X7R or C0G capacitor',
            explanation: 'With 68 nF, actual soft-start ramp time is (68 nF × 0.8 V) / 5 µA = 10.9 ms.',
          },
        ],
        finalAnswer: 'I_Cin,rms = 2.96 A RMS | C_SS = 68 nF (gives 10.9 ms ramp)',
        engineeringConclusion:
          'A standard wet aluminium electrolytic alone on a 6 A buck input would overheat and fail rapidly at 3 A RMS ripple; low-ESR MLCCs or conductive polymer capacitors are mandatory.',
      },
    ],
    diagramIds: ['diag-cap-05-full-wave-rectifier-ripple', 'diag-cap-06-buck-cin-cout-current-paths'],
    calculatorIds: ['calc-cap-10-ripple-voltage-estimator', 'calc-cap-12-holdup-time-estimator', 'calc-cap-14-esr-ripple-heating'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['RMS Ripple Current @ 100 kHz', 'ESR', 'DC Bias Derating', 'Endurance @ 105°C'],
    commonMistakes: [
      'Placing the buck converter input ceramic capacitor 2 cm away from the IC/MOSFET through narrow traces—the trace inductance isolates the capacitor during nanosecond switching edges and causes destructive drain-to-source voltage ringing.',
    ],
    benchMeasurementTips: [
      'Check the case temperature of buck input and flyback output capacitors with a thermal camera after 15 minutes at full load; a rise > 10°C above ambient indicates excessive ESR heating.',
    ],
    mentorPromptSuggestions: [
      'Why does the input capacitor of a buck converter see discontinuous square-wave current while the output capacitor of a boost converter sees discontinuous current?',
    ],
  },

  // ==========================================================================
  // LESSON 8: SIGNAL PROCESSING & ANALOGUE ELECTRONICS (PART 2B: ITEMS 19–36)
  // ==========================================================================
  {
    id: 'comp-cap-lesson-08',
    chapterId: 'comp-ch-02-capacitors',
    categoryId: 'comp-cat-02-capacitors',
    lessonNumber: 8,
    title: 'Signal Processing & Analogue Electronics Applications (Applications 19–36)',
    subtitle:
      'AC coupling, DC blocking, BJT emitter bypass, RC low-pass/high-pass/band-pass & active filters, op-amp compensation, integrators/differentiators, audio crossovers, and analogue decoupling',
    estimatedMinutes: 32,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['linear-fixed-passive'],
    canonicalSectionNumbers: [6, 8, 9, 12],
    learningObjectives: [
      'Explain the circuit operation, connection topology, failure symptoms, and component selection rules for all 18 Signal Processing and Analogue capacitor applications (Items 19–36).',
      'Size AC-coupling / DC-blocking capacitors and BJT emitter-degeneration bypass capacitors so their high-pass pole f_c = 1/(2π R_eq C) sits well below the lowest signal frequency of interest.',
      'Design passive and active RC low-pass, high-pass, band-pass, audio crossover, and Baxandall tone-control networks using linear, low-distortion dielectrics (C0G/NP0 or Polypropylene film).',
      'Analyze op-amp Miller compensation, feedback zero-pole stabilization, and active integrator/differentiator circuits.',
    ],
    prerequisiteLessonIds: ['comp-cap-lesson-01', 'comp-cap-lesson-06'],
    nextLessonId: 'comp-cap-lesson-09',
    tags: [
      'ac coupling',
      'dc blocking',
      'emitter bypass capacitor',
      'rc low-pass filter',
      'rc high-pass filter',
      'op-amp integrator',
      'op-amp compensation',
      'audio crossover',
    ],
    sections: [
      {
        id: 'cap-l08-s1',
        heading: '1. AC Coupling, DC Blocking, Signal Bypassing & BJT Emitter Bypass (Apps 19–22)',
        bodyParagraphs: [
          '(19–20) AC Coupling & DC Blocking: Connected in series between an amplifier stage output and the next stage’s input (or load). It blocks the DC bias voltage of Stage 1 from upsetting the DC operating point (Q-point) of Stage 2 while passing the AC signal. Together with the input resistance R_in of the next stage, C_couple forms a high-pass filter with cutoff f_c = 1/(2π · R_in · C_couple). If removed (open), no signal reaches the output; if shorted, DC bias saturates the next stage; if C is too small, bass/low-frequency signals are attenuated and phase-shifted. Use film (PP/PET) or C0G ceramics in low-distortion signal paths because Class 2 X7R ceramics introduce Total Harmonic Distortion (THD) via voltage-dependent capacitance and microphonics.',
          '(21–22) Signal Bypassing & BJT Emitter Bypass Capacitor (C_E): In a common-emitter BJT amplifier, an emitter resistor R_E stabilizes the DC Q-point against β and temperature drift via DC negative feedback, but reduces AC voltage gain to A_v ≈ -R_C / R_E. Connecting an emitter bypass capacitor C_E in parallel with R_E shorts the emitter to AC ground at signal frequencies (where X_CE << r_e + R_E), restoring high AC voltage gain while preserving rock-solid DC bias stability!',
        ],
        keyBullets: [
          'Emitter Bypass Sizing Rule: The low-frequency pole is determined by the parallel combination of R_E and the transistor’s dynamic emitter resistance r_e + (R_th/β), NOT just R_E alone! Since r_e = V_T / I_C ≈ 26 Ω at 1 mA, C_E must be much larger than the input coupling capacitor (typically 47 µF to 220 µF for 20 Hz audio).',
        ],
      },
      {
        id: 'cap-l08-s2',
        heading: '2. Passive/Active Filters, Op-Amp Compensation, Integrators, Differentiators & Audio Networks (Apps 23–36)',
        bodyParagraphs: [
          '(23–26, 32–35) RC Low-Pass, High-Pass, Band-Pass, Active Filters, Audio Crossovers & Tone Controls: A series-R, shunt-C network forms a low-pass filter (passing DC and frequencies below f_c = 1/(2πRC), attenuating high-frequency noise at -20 dB/decade). Swapping R and C forms a high-pass filter. Active Sallen-Key and Multiple-Feedback (MFB) op-amp filters use precision C0G or Polypropylene capacitors (tolerance ±1% to ±2%) to synthesize Butterworth, Bessel, or Chebyshev responses without bulky inductors. In passive loudspeaker crossovers, non-polarised metallised Polypropylene film capacitors (rated 100 V–250 V AC) route > 2.5 kHz treble to the tweeter while blocking high-power low-frequency bass.',
          '(27–31, 36) Op-Amp Compensation, Feedback Lead Capacitors, Integrators, Differentiators & Analogue Rail Decoupling: When an inverting op-amp drives a capacitive load or has stray capacitance C_in at its summing junction, a small feedback capacitor C_f (2 pF to 47 pF C0G) across the feedback resistor R_f adds a phase-lead zero f_z = 1/(2π R_f C_f) that prevents oscillation. Replacing R_f entirely with a precision film/C0G capacitor C_int creates an inverting Op-Amp Integrator: v_out(t) = -(1/(R·C_int)) ∫ v_in(t) dt (with a high-value bleed resistor R_f in parallel with C_int to prevent DC input offset current from saturating the output to the supply rail).',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-cap-11-coupling-integrator',
        title: 'AC Coupling High-Pass Cutoff, BJT Emitter Bypass Pole & Op-Amp Integrator Output',
        latex: 'f_{c,\\text{couple}} = \\frac{1}{2\\pi (R_{\\text{out}} + R_{\\text{in}}) C_{\\text{couple}}}, \\qquad f_{c,\\text{emitter}} = \\frac{1}{2\\pi (R_E \\parallel r_e\') C_E}, \\qquad v_{\\text{out}}(t) = -\\frac{1}{R_{\\text{in}} C_{\\text{int}}}\\int_0^t v_{\\text{in}}(\\tau)\\,d\\tau',
        plainText: 'f_c_couple = 1 / (2*pi*(R_out + R_in)*C_couple); v_out(t) = -(1 / (R_in * C_int)) * integral(v_in dt)',
        variables: [
          { symbol: 'f_{c,\\text{couple}}', name: 'Coupling High-Pass -3 dB Cutoff', unit: 'Hz', description: 'Frequency where coupling network attenuates signal by 3 dB' },
          { symbol: 'r_e\'', name: 'Dynamic Emitter Resistance', unit: 'Ω', description: 'r_e + R_B/(β+1), typically 15 Ω to 50 Ω' },
          { symbol: 'C_{\\text{int}}', name: 'Feedback Integrating Capacitance', unit: 'F', description: 'Low-DA film or C0G capacitor in op-amp feedback path' },
        ],
        engineeringNotes: 'Set audio AC-coupling cutoff f_c ≤ 2 Hz to 5 Hz so phase shift and attenuation at 20 Hz are negligible (< 0.2 dB).',
        operatingAssumptions: ['Op-amp operates within linear output swing with negligible input bias current.'],
        linkedCalculatorId: 'calc-cap-09-rc-cutoff-frequency',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-cap-08-audio-coupling-and-integrator',
        title: 'Designing a 20 Hz Audio AC Coupling Stage and a 1 kHz Square-to-Triangle Op-Amp Integrator',
        scenario:
          'Part A: A preamplifier stage with output impedance R_out = 600 Ω drives a power amplifier with input impedance R_in = 10.0 kΩ. Size the coupling capacitor C_couple so the -3 dB high-pass cutoff is f_c = 3.0 Hz (ensuring flat response down to 20 Hz). Part B: An op-amp integrator uses R_in = 10.0 kΩ and C_int = 10.0 nF (C0G). If driven by a ±5.0 V, 1.0 kHz square wave (half-period Δt = 0.50 ms), calculate the output triangle-wave peak-to-peak amplitude.',
        givenParameters: [
          { symbol: 'R_{\\text{total}}', value: '10600', unit: 'Ω', description: 'R_out + R_in = 600 Ω + 10 kΩ' },
          { symbol: 'f_c', value: '3.0', unit: 'Hz', description: 'Target high-pass -3 dB corner frequency' },
          { symbol: 'R_{\\text{in}}', value: '10000', unit: 'Ω', description: 'Integrator input resistor' },
          { symbol: 'C_{\\text{int}}', value: '10.0', unit: 'nF', description: 'Integrator feedback capacitor (10⁻⁸ F)' },
          { symbol: '\\Delta t', value: '0.50', unit: 'ms', description: 'Half-period of 1 kHz square wave' },
        ],
        targetQuantity: 'Coupling capacitor C_couple and Integrator triangle wave ΔV_out,pp',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate coupling capacitance C_couple for f_c = 3.0 Hz',
            formulaLatex: 'C_{\\text{couple}} = \\frac{1}{2\\pi f_c (R_{\\text{out}} + R_{\\text{in}})}',
            substitutionLatex: 'C_{\\text{couple}} = \\frac{1}{2\\pi (3.0\\,\\text{Hz})(10600\\,\\Omega)} = 5.005 \\times 10^{-6}\\,\\text{F}',
            result: '5.01 µF → Select standard 4.7 µF or 6.8 µF Polypropylene film capacitor',
            explanation: 'At 20 Hz (6.7× above f_c), attenuation is only -0.10 dB.',
          },
          {
            stepNumber: 2,
            label: 'Calculate op-amp integrator output ramp ΔV_out over Δt = 0.50 ms',
            formulaLatex: '|\\Delta V_{\\text{out}}| = \\frac{V_{\\text{in}} \\cdot \\Delta t}{R_{\\text{in}} C_{\\text{int}}}',
            substitutionLatex: '|\\Delta V_{\\text{out}}| = \\frac{5.0\\,\\text{V} \\times 0.50 \\times 10^{-3}\\,\\text{s}}{(10000\\,\\Omega)(10 \\times 10^{-9}\\,\\text{F})} = \\frac{2.5 \\times 10^{-3}}{1.0 \\times 10^{-4}}',
            result: '25.0 Vpp (±12.5 V peak)',
            explanation: 'Since ±12.5 V exceeds a ±12 V op-amp rail, reduce V_in or increase C_int to 22 nF (giving 11.36 Vpp) to prevent clipping!',
          },
        ],
        finalAnswer: 'C_couple = 4.7 µF (Film) | Integrator ΔV_out = 25.0 Vpp (Increase C_int to 22 nF for 11.4 Vpp on ±12 V rails)',
        engineeringConclusion:
          'Calculating integrator slew rate ΔV/Δt = V_in/(RC) prevents accidental op-amp rail saturation.',
      },
    ],
    diagramIds: ['diag-cap-08-ac-coupling-rc-filters', 'diag-cap-09-opamp-integrator-555-timer'],
    calculatorIds: ['calc-cap-09-rc-cutoff-frequency', 'calc-cap-03-rc-time-constant'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: ['Dielectric Type (C0G / Polypropylene)', 'Tolerance (±1% to ±5%)', 'Dielectric Absorption (< 0.05%)'],
    commonMistakes: [
      'Using an X7R/Y5V Class 2 ceramic capacitor as an audio coupling or active-filter capacitor, introducing audible second/third-harmonic distortion and board-tap microphonic noise.',
      'Building a textbook op-amp integrator without a parallel DC feedback resistor R_f ≈ 10 · R_in across C_int, causing the op-amp’s nanoampere input bias current to ramp the output into saturation within seconds.',
    ],
    benchMeasurementTips: [
      'Gently tap suspect ceramic capacitors in an audio preamp or high-gain sensor stage with a wooden stick while watching the amplifier output on an oscilloscope—Class 2 BaTiO₃ MLCCs act as piezoelectric microphones!',
    ],
    mentorPromptSuggestions: [
      'Why do high-end audio designers strongly prefer polypropylene film or C0G ceramic capacitors over X7R MLCCs in the signal path?',
    ],
  },
];
