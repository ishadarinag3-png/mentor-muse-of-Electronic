import type { ComponentLesson } from '../../types';

/**
 * CHAPTER 3: INDUCTORS AND TRANSFORMERS IN ELECTRONICS — LESSONS 1 TO 8
 *
 * Covers:
 * - Lesson 1: Fundamental Principles of Inductance, Magnetic Circuits & Faraday's Law (Part 1)
 * - Lesson 2: Core-Based, Construction-Based & Special-Purpose Inductor Technologies (Part 3 — All 28 Types)
 * - Lesson 3: Magnetic Core Engineering: B-H Curves, Saturation, Core Losses, Air Gaps & Skin/Proximity Effects (Part 5)
 * - Lesson 4: Complete Transformer Engineering: Equivalent Circuits, Dot Convention & All 18 Transformer Types (Part 4)
 * - Lesson 5: Engineering Equations & 20 Worked Magnetic Design Calculations (Part 6)
 * - Lesson 6: Buck and Boost Converter Magnetics: CCM, DCM, Ripple & Saturation (Part 7 Priority Section)
 * - Lesson 7: Practical SMPS Magnetics Design: Flyback, Forward, Bridge, PFC & Gate-Drive (Part 8)
 * - Lesson 8: Power Electronics & Switching Converter Applications Catalogue (Part 2A — Items 1–20)
 */
export const INDUCTOR_LESSONS_PART_1: ComponentLesson[] = [
  // ==========================================================================
  // LESSON 1: PART 1 — FUNDAMENTAL PRINCIPLES OF INDUCTANCE (ALL 18 TOPICS)
  // ==========================================================================
  {
    id: 'comp-ind-lesson-01',
    chapterId: 'comp-ch-03-inductors-transformers',
    categoryId: 'comp-cat-03-inductors-transformers',
    lessonNumber: 1,
    title: 'Fundamental Principles of Inductance, Magnetic Circuits & Electromagnetic Induction',
    subtitle:
      'Magnetic flux Φ, flux density B, field intensity H, permeability µ, reluctance ℛ, Faraday’s & Lenz’s laws, V_L = L(di/dt), E_L = ½LI², current continuity, and why ideal solenoid formulas fail on gapped ferrite cores',
    estimatedMinutes: 35,
    difficulty: 'Foundation',
    deviceClassificationsCovered: ['linear-fixed-passive', 'nonlinear-dependent-passive'],
    canonicalSectionNumbers: [1, 2, 4, 9],
    learningObjectives: [
      'Explain all 18 foundational principles of inductance from Oersted’s right-hand rule and magnetic flux linkage to Faraday’s and Lenz’s laws.',
      'Derive and apply Hopkinson’s law for magnetic circuits (ℱ = N·I = Φ·ℛ) and map every magnetic quantity to its electrical circuit analog.',
      'Calculate inductor voltage V_L = L(di/dt), stored magnetic energy E_L = ½LI², ideal solenoid inductance L = µN²A/l, and AC inductive reactance X_L = 2πfL.',
      'Explain why an inductor enforces current continuity i_L(0+) = i_L(0-) and why interrupting an inductive current path generates destructive high-voltage arcs.',
      'Explain why the ideal long-solenoid equation L = µN²A/l cannot be applied blindly to complex ferrite geometries or gapped SMPS cores.',
    ],
    prerequisiteLessonIds: [],
    nextLessonId: 'comp-ind-lesson-02',
    tags: [
      'inductor',
      'inductance',
      'magnetic flux',
      'flux density tesla',
      'permeability',
      'reluctance',
      'faradays law',
      'lenzs law',
      'VL=Ldi/dt',
      'stored magnetic energy',
      'solenoid inductance',
      'inductive reactance',
    ],
    sections: [
      {
        id: 'ind-l01-sec-01',
        heading: '1. What Is an Inductor, How a Coil Produces a Magnetic Field & Magnetic Quantities (Topics 1–6)',
        bodyParagraphs: [
          'An inductor is a passive two-terminal electromagnetic component that stores energy in a magnetic field when electric current flows through its winding. Whereas a resistor dissipates electrical energy as heat (P = I²R) and a capacitor stores energy electrostatically in an electric field between two conductive plates separated by a dielectric (E_C = ½CV²), an inductor stores energy magnetostatically in the volume of space and core material surrounding a current-carrying conductor (E_L = ½LI²).',
          'By Ampère’s circuital law, any electric current I flowing through a wire produces concentric closed loops of magnetic field around the wire (the right-hand grip rule). When that wire is wound into an N-turn coil, the magnetic fields of all N turns add constructively along the central axis of the coil, creating an intense, concentrated magnetic flux Φ measured in Webers (Wb, where 1 Wb = 1 V·s).',
          'Four fundamental vector/scalar field quantities govern every magnetic component: (1) Magnetomotive Force (MMF, symbol ℱ = N·I, unit Ampere-turns [A·t]), which is the magnetic driving force created by current I flowing through N turns; (2) Magnetic Field Intensity (H = N·I / l_e, unit Amperes per metre [A/m]), which represents the spatial gradient of MMF along the effective magnetic path length l_e; (3) Magnetic Flux Density (B = Φ / A_e, unit Tesla [T] = Wb/m²), which measures how tightly magnetic flux Φ is concentrated across the core’s effective cross-sectional area A_e; and (4) Magnetic Permeability (µ = µ₀·µ_r, unit Henries per metre [H/m]), which links flux density to field intensity via the constitutive relation B = µ·H = µ₀·µ_r·H, where µ₀ = 4π × 10⁻⁷ H/m (≈ 1.2566 × 10⁻⁶ H/m) is the permeability of free space and µ_r (dimensionless) is the relative permeability of the magnetic core material.',
        ],
        keyBullets: [
          'Magnetic Flux (Φ): Total magnetic field passing through a cross-sectional area, measured in Webers [Wb = V·s].',
          'Magnetic Flux Density (B): B = Φ / A_e, measured in Tesla [T = Wb/m²]; 1 Tesla = 10,000 Gauss.',
          'Magnetic Field Intensity (H): H = (N · I) / l_e, measured in Ampere-turns per metre [A/m].',
          'Permeability (µ): B = µ · H = µ₀ · µ_r · H, where µ₀ = 4π × 10⁻⁷ H/m. Air/vacuum has µ_r = 1; power ferrites have µ_r ≈ 1,500–5,000; nanocrystalline cores reach µ_r > 50,000.',
        ],
      },
      {
        id: 'ind-l01-sec-02',
        heading: '2. Magnetic Reluctance, Magnetic Circuits & Self vs. Mutual Inductance (Topics 7–10)',
        bodyParagraphs: [
          'Just as electrical resistance R = l / (σ·A) opposes electric current I in an electrical circuit (V = I·R), magnetic reluctance ℛ = l_e / (µ₀·µ_r·A_e) [unit: A·turns/Wb or H⁻¹] opposes magnetic flux Φ in a magnetic circuit. Hopkinson’s law—the magnetic equivalent of Ohm’s law—states that total Magnetomotive Force equals magnetic flux multiplied by total circuit reluctance: ℱ = N·I = Φ · ℛ_total.',
          'Using Hopkinson’s law, we can immediately define Self-Inductance (L, measured in Henries [H]): inductance is the total magnetic flux linkage λ = N·Φ produced per unit of exciting current I. Substituting Φ = (N·I) / ℛ into L = (N·Φ) / I yields the fundamental structural inductance equation: L = N² / ℛ = N² · A_L, where A_L = 1 / ℛ (usually specified in nH/turn² or mH/1000 turns) is the manufacturer’s inductance factor for a given core.',
          'When two coils N₁ and N₂ share a common magnetic flux path such that a fraction k (the coupling coefficient, 0 ≤ k ≤ 1) of the flux Φ₁₁ generated by Coil 1 links Coil 2, a changing current in Coil 1 induces a voltage in Coil 2 via Mutual Inductance: M = k · √(L₁ · L₂) [Henries]. Self-inductance is the basis of all chokes and filter/storage inductors; mutual inductance is the basis of all transformers, coupled inductors, and wireless power coils.',
        ],
        engineeringCallout: {
          type: 'design-rule',
          title: 'Magnetic Circuit vs. Electrical Circuit Analogy',
          text: 'MMF (ℱ = N·I [A·t]) ↔ Voltage (V [V]); Magnetic Flux (Φ [Wb]) ↔ Current (I [A]); Reluctance (ℛ = l/(µA) [H⁻¹]) ↔ Resistance (R = l/(σA) [Ω]); Permeability (µ) ↔ Conductivity (σ). Crucial difference: flowing electric current I dissipates continuous I²R power, whereas steady magnetic flux Φ in a core requires zero continuous energy dissipation once established (except for I²R_DC in the copper excitation winding).',
        },
      },
      {
        id: 'ind-l01-sec-03',
        heading: '3. Electromagnetic Induction, Faraday’s Law, Lenz’s Law & Current Continuity (Topics 11–18)',
        bodyParagraphs: [
          'Faraday’s Law of Electromagnetic Induction states that the instantaneous voltage v_L(t) induced across an N-turn winding is directly proportional to the time rate of change of magnetic flux Φ(t) linking the turns: v_L(t) = N · (dΦ / dt). By Lenz’s Law, the polarity of this induced voltage always opposes the change in magnetic flux (and therefore opposes the change in current) that produced it. For a linear, time-invariant inductance L where N·Φ = L·i_L, Faraday’s law becomes the constitutive circuit equation of an inductor: V_L(t) = L · (di_L(t) / dt).',
          'Sign convention used throughout this chapter (passive sign convention): V_L here is the voltage DROP across the inductor in the direction of current flow, so V_L = +L · (di_L/dt) and v_L(t) = +N · (dΦ/dt) as a drop. Faraday’s law in its EMF form carries the minus sign, ε = −N · (dΦ/dt): the EMF ε is a voltage RISE in the direction of the induced EMF, and that minus sign IS Lenz’s law — the induced EMF opposes the flux change that produced it. The two forms are the same physics with opposite reference polarities (drop vs. rise), so V_L(drop) = −ε. The syllabus flyback lesson uses the EMF form (V = −L · (di/dt)); when you meet the minus sign there, read it as the EMF/rise form of the same law that this chapter states as a drop. Every polarity statement in this chapter — Buck V_L(on) = +(V_in − V_out) and V_L(off) = −V_out, Boost V_L(off) = V_in − V_out < 0, clamp decay di/dt = −V_clamp/L — uses the passive-sign (drop) convention stated here.',
          'Because V_L = L · (di_L / dt), an instantaneous step change in inductor current (di_L / dt → ∞) would require an infinite terminal voltage (V_L → ∞). In any physical circuit with finite voltage, inductor current cannot jump instantaneously: i_L(0⁺) = i_L(0⁻). This is the Law of Inductor Current Continuity—the exact electromagnetic dual of capacitor voltage continuity v_C(0⁺) = v_C(0⁻).',
          'Conversely, if a switch or relay contact abruptly interrupts a flowing inductor current I₀ in a tiny time interval Δt (for example, opening a 2 A solenoid coil in 100 ns without a clamping path), the collapsing magnetic field forces di/dt to be huge and negative. By V_L = L(di/dt), the inductor generates a massive reverse voltage spike (often hundreds or thousands of volts) to keep current flowing, striking an electric arc across mechanical contacts or driving semiconductor switches into destructive avalanche breakdown.',
          'Under steady-state DC excitation (di/dt = 0), an ideal inductor has V_L = 0 V and behaves as a short circuit (limited only by its winding DC resistance, DCR). Under sinusoidal AC excitation v(t) = V_pk sin(2πft), the current lags the voltage by exactly 90° and encounters an Inductive Reactance X_L = 2πfL [Ω] that increases linearly with frequency f.',
        ],
        engineeringCallout: {
          type: 'classification-boundary',
          title: 'Why the Ideal Solenoid Equation L = µN²A/l Cannot Be Applied Blindly to Ferrite & Gapped Cores',
          text: 'The textbook formula L = µN²A/l assumes (1) an infinitely long uniform cylinder with zero end fringing, (2) a homogeneous core with constant linear permeability µ = µ₀µ_r, and (3) no air gap. Real power inductors use closed E-cores, toroids, or PQ cores with non-uniform cross-sections, nonlinear B-H curves where µ_r varies strongly with DC bias H and temperature T, and intentional discrete air gaps l_g where fringing flux bulges outward. In a gapped ferrite core, total reluctance is ℛ_total = l_e/(µ₀µ_r A_e) + l_g/(µ₀ A_gap), so inductance is governed almost entirely by the air gap l_g rather than the ferrite µ_r! Always use the manufacturer’s effective core parameters (A_e, l_e, V_e) and gapped inductance factor A_L.',
        },
      },
    ],
    equations: [
      {
        id: 'eq-ind-01-faraday-vi',
        title: 'Inductor Constitutive Voltage–Current Relationship (Faraday’s Law)',
        latex: 'V_L(t) = N \\frac{d\\Phi(t)}{dt} = L \\frac{di_L(t)}{dt} \\iff i_L(t) = i_L(0) + \\frac{1}{L}\\int_{0}^{t} V_L(\\tau)\\,d\\tau',
        plainText: 'V_L = N * (dPhi/dt) = L * (di_L/dt)',
        variables: [
          { symbol: 'V_L', name: 'Induced Inductor Voltage', unit: 'V', description: 'Instantaneous terminal voltage across the inductor' },
          { symbol: 'L', name: 'Self-Inductance', unit: 'H', description: 'Flux linkage per unit current (1 H = 1 V·s/A = 1 Wb/A)' },
          { symbol: 'di_L/dt', name: 'Rate of Change of Current', unit: 'A/s', description: 'Time derivative of inductor current' },
          { symbol: '\\Phi', name: 'Magnetic Flux', unit: 'Wb', description: 'Magnetic flux linking each turn of the N-turn coil' },
        ],
        engineeringNotes:
          'A constant DC voltage V_on applied across L produces a linear current ramp with slope di/dt = V_on / L. Zero di/dt (steady DC) produces zero induced voltage. Sign convention: passive sign convention — V_L is the voltage drop in the direction of current (Lesson 1 §3). The EMF form ε = −N·(dΦ/dt) used in the syllabus flyback lesson is the same law with the opposite (voltage-rise) reference polarity; the minus sign lives in the EMF form, not in the drop form used here.',
        operatingAssumptions: [
          'Core operates in its linear region below magnetic saturation (L is independent of i_L).',
          'Winding DC resistance (DCR) voltage drop I·R_DC is small compared to V_L or accounted for separately.',
        ],
        linkedCalculatorId: 'calc-ind-06-inductor-ripple-current',
      },
      {
        id: 'eq-ind-02-stored-energy',
        title: 'Energy Stored in an Inductor’s Magnetic Field',
        latex: 'E_L = \\frac{1}{2} L I^2 = \\frac{1}{2} \\frac{B^2}{\\mu_0 \\mu_r} V_{\\text{core}}',
        plainText: 'E_L = 0.5 * L * I^2',
        variables: [
          { symbol: 'E_L', name: 'Stored Magnetic Energy', unit: 'J', description: 'Energy stored in the magnetic field (Joules = Watt-seconds)' },
          { symbol: 'L', name: 'Inductance', unit: 'H', description: 'Inductance in Henries' },
          { symbol: 'I', name: 'Instantaneous Current', unit: 'A', description: 'Current flowing through the winding at the instant of evaluation' },
          { symbol: 'B', name: 'Magnetic Flux Density', unit: 'T', description: 'Flux density in Tesla (Wb/m²)' },
        ],
        engineeringNotes:
          'Notice that magnetic energy density w_m = B²/(2µ₀µ_r) is INVERSELY proportional to relative permeability µ_r. Because air has µ_r = 1 while ferrite has µ_r ≈ 2,500, an air gap stores 2,500× more magnetic energy per unit volume at the same flux density B than the ferrite core!',
        operatingAssumptions: [
          'Linear B–H curve up to operating current I.',
        ],
        linkedCalculatorId: 'calc-ind-02-inductor-energy',
      },
      {
        id: 'eq-ind-03-solenoid-reluctance',
        title: 'Ideal Solenoid Inductance & General Gapped Magnetic Circuit Reluctance',
        latex: 'L_{\\text{solenoid}} = \\frac{\\mu_0 \\mu_r N^2 A}{l}, \\qquad L_{\\text{gapped}} = \\frac{N^2}{\\mathcal{R}_{\\text{core}} + \\mathcal{R}_{\\text{gap}}} = \\frac{\\mu_0 N^2 A_e}{\\frac{l_e}{\\mu_r} + l_g} = A_L N^2',
        plainText: 'L_solenoid = (mu * N^2 * A) / l; L_gapped = N^2 / (R_core + R_gap)',
        variables: [
          { symbol: '\\mu_0', name: 'Free-Space Permeability', unit: 'H/m', description: '4π × 10⁻⁷ H/m ≈ 1.2566 × 10⁻⁶ H/m' },
          { symbol: '\\mu_r', name: 'Relative Core Permeability', unit: 'dimensionless', description: 'Ratio of material permeability to free space' },
          { symbol: 'N', name: 'Number of Turns', unit: 'turns', description: 'Total wire turns wound around the magnetic path' },
          { symbol: 'A_e', name: 'Effective Cross-Sectional Area', unit: 'm²', description: 'Cross-sectional area traversed by magnetic flux' },
          { symbol: 'l_e', name: 'Effective Magnetic Path Length', unit: 'm', description: 'Mean length of closed magnetic flux loop inside core' },
          { symbol: 'l_g', name: 'Discrete Air-Gap Length', unit: 'm', description: 'Length of non-magnetic air gap in series with core path' },
        ],
        engineeringNotes:
          'Never apply L = µN²A/l blindly to a gapped ferrite core without adding the air-gap reluctance l_g/(µ₀A_e) and accounting for gap fringing flux.',
        operatingAssumptions: [
          'L_solenoid requires l ≫ d (long solenoid) or the finite-length (Wheeler-form) approximation — an approximation to the Nagaoka coefficient, ≈3.5% high at l/d = 2.5.',
          'L_gapped assumes l_g ≪ √A_e so fringing flux factor F_fringe ≈ 1 + (l_g/√A_e)·ln(2G/l_g) is small.',
        ],
        linkedCalculatorId: 'calc-ind-03-solenoid-inductance',
      },
      {
        id: 'eq-ind-04-inductive-reactance',
        title: 'Sinusoidal AC Inductive Reactance & Lumped Equivalent Impedance',
        latex: 'X_L = \\omega L = 2\\pi f L, \\qquad Z_L(j\\omega) = R_{\\text{DC}} + j\\omega L, \\qquad f_{\\text{SRF}} = \\frac{1}{2\\pi\\sqrt{L C_p}}',
        plainText: 'X_L = 2 * pi * f * L',
        variables: [
          { symbol: 'X_L', name: 'Inductive Reactance', unit: 'Ω', description: 'AC opposition to sinusoidal current (Ohms)' },
          { symbol: 'f', name: 'AC Frequency', unit: 'Hz', description: 'Sinusoidal frequency in Hertz' },
          { symbol: 'L', name: 'Inductance', unit: 'H', description: 'Nominal inductance in Henries' },
          { symbol: 'C_p', name: 'Parasitic Winding Capacitance', unit: 'F', description: 'Distributed turn-to-turn and layer-to-layer capacitance' },
        ],
        engineeringNotes:
          'Below f_SRF, impedance rises with frequency (+20 dB/decade) and phase is inductive (+90°). Above f_SRF, inter-winding capacitance C_p shunts the coil and the device behaves like a capacitor (-90° phase).',
        operatingAssumptions: [
          'Steady-state sinusoidal excitation at f < 0.3 × f_SRF.',
        ],
        linkedCalculatorId: 'calc-ind-01-inductive-reactance',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-ind-01-current-ramp-energy',
        title: 'Worked Calculation 1: Buck Inductor Current Ramp, Stored Energy & Unclamped Switch Interruption Spike',
        scenario:
          'A 47 µH power inductor in a 12 V → 5 V buck converter experiences V_L = 12 V - 5 V = 7 V during the 1.4 µs MOSFET ON time, starting from a valley current of 1.65 A. Calculate (a) the peak current at the end of t_on, (b) the stored magnetic energy at peak current, and (c) the destructive voltage spike if the current path were interrupted in 50 ns without a freewheeling diode.',
        givenParameters: [
          { symbol: 'L', value: '47', unit: 'µH', description: 'Inductance (4.7 × 10⁻⁵ H)' },
          { symbol: 'V_L', value: '7.0', unit: 'V', description: 'Applied inductor voltage during ON state' },
          { symbol: 't_on', value: '1.4', unit: 'µs', description: 'Switch ON duration' },
          { symbol: 'I_valley', value: '1.65', unit: 'A', description: 'Initial inductor current at t = 0' },
          { symbol: 'Δt_fault', value: '50', unit: 'ns', description: 'Hypothetical unclamped open-circuit interruption time' },
        ],
        targetQuantity: 'ΔI_L, I_pk, E_L(pk), and V_spike(unclamped)',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate current ramp ΔI_L and peak current I_pk',
            formulaLatex: '\\Delta I_L = \\frac{V_L \\cdot t_{\\text{on}}}{L}, \\quad I_{\\text{pk}} = I_{\\text{valley}} + \\Delta I_L',
            substitutionLatex: '\\Delta I_L = \\frac{7.0\\text{ V} \\times 1.4\\times 10^{-6}\\text{ s}}{47\\times 10^{-6}\\text{ H}} = 0.2085\\text{ A}, \\quad I_{\\text{pk}} = 1.65 + 0.2085 = 1.8585\\text{ A}',
            result: 'ΔI_L = 208.5 mA, I_pk = 1.86 A',
            explanation: 'A constant positive voltage across L produces a strictly linear current ramp of +0.1489 A/µs.',
          },
          {
            stepNumber: 2,
            label: 'Calculate stored magnetic energy at peak current',
            formulaLatex: 'E_L = \\frac{1}{2} L I_{\\text{pk}}^2',
            substitutionLatex: 'E_L = 0.5 \\times 47\\times 10^{-6}\\text{ H} \\times (1.8585\\text{ A})^2 = 81.17\\times 10^{-6}\\text{ J}',
            result: 'E_L = 81.2 µJ',
            explanation: 'This magnetic energy is transferred to the 5 V output load and capacitor during the OFF state.',
          },
          {
            stepNumber: 3,
            label: 'Evaluate unclamped interruption voltage spike',
            formulaLatex: 'V_{\\text{spike}} = L \\frac{\\Delta I}{\\Delta t_{\\text{fault}}}',
            substitutionLatex: 'V_{\\text{spike}} = 47\\times 10^{-6}\\text{ H} \\times \\frac{1.8585\\text{ A}}{50\\times 10^{-9}\\text{ s}} = 1,747\\text{ V}',
            result: 'V_spike = 1,747 V (Destructive Avalanche!)',
            explanation:
              'Interrupting 1.86 A in 50 ns without a freewheeling diode or synchronous FET forces the inductor to generate 1.75 kV, immediately destroying any 30 V–100 V MOSFET.',
          },
        ],
        finalAnswer: 'ΔI_L = 208.5 mA, I_pk = 1.86 A, E_L = 81.2 µJ, Unclamped V_spike = 1,747 V',
        engineeringConclusion:
          'Never interrupt a current-carrying inductor without providing a low-impedance commutation path (Schottky diode, synchronous MOSFET, RCD snubber, or TVS clamp).',
      },
    ],
    diagramIds: [
      'diag-ind-01-coil-magnetic-field',
      'diag-ind-02-magnetic-flux-path-reluctance',
      'diag-ind-04-inductor-equivalent-circuit',
    ],
    calculatorIds: [
      'calc-ind-01-inductive-reactance',
      'calc-ind-02-inductor-energy',
      'calc-ind-03-solenoid-inductance',
      'calc-ind-06-inductor-ripple-current',
    ],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: [
      'Nominal Inductance (L) & Test Frequency',
      'Inductance Factor (A_L in nH/N²)',
      'DC Resistance (DCR / R_DC)',
      'Self-Resonant Frequency (SRF)',
    ],
    commonMistakes: [
      'Applying the ideal long-solenoid formula L = µN²A/l to an ungapped or gapped ferrite E-core without accounting for air-gap reluctance and fringing flux.',
      'Assuming an inductor blocks DC current (in steady-state DC, di/dt = 0, so an inductor has zero reactance and only drops I·R_DC).',
      'Opening a relay coil, solenoid, or motor winding with a bare transistor without a flyback clamp diode.',
    ],
    benchMeasurementTips: [
      'Observe V_L = L(di/dt) directly on an oscilloscope by applying a 5 V square wave through a current-sense resistor and verifying the linear current ramp.',
      'Check the datasheet test frequency (typically 100 kHz for SMPS power inductors vs. 1 kHz for mains/audio chokes) before comparing LCR meter readings.',
    ],
    mentorPromptSuggestions: [
      'Explain why putting a 0.5 mm air gap in a ferrite core with µ_r = 2500 causes more than 90% of the magnetic energy ½LI² to be stored in the air gap rather than in the ferrite.',
      'Walk me through Hopkinson’s law for a gapped E-core and show how reluctance ℛ_core and ℛ_gap add in series like electrical resistors.',
    ],
  },

  // ==========================================================================
  // LESSON 2: PART 3 — TYPES OF INDUCTORS (ALL 28 CORE, CONSTRUCTION & SPECIAL TYPES)
  // ==========================================================================
  {
    id: 'comp-ind-lesson-02',
    chapterId: 'comp-ch-03-inductors-transformers',
    categoryId: 'comp-cat-03-inductors-transformers',
    lessonNumber: 2,
    title: 'Types of Inductors: Core Materials, Construction Styles & Special-Purpose Magnetics',
    subtitle:
      'Complete engineering breakdown of all 28 inductor families: 9 core materials (Air, MnZn/NiZn Ferrite, Powdered Iron, Laminated Steel, Sendust, Nanocrystalline, Amorphous, Gapped, Distributed-Gap), 11 construction styles, and 8 special-purpose inductors',
    estimatedMinutes: 36,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['linear-fixed-passive', 'variable-passive', 'nonlinear-dependent-passive'],
    canonicalSectionNumbers: [3, 5, 11, 16],
    learningObjectives: [
      'Compare all 9 magnetic core families (air, ferrite, powdered iron, laminated iron, Sendust, nanocrystalline, amorphous, gapped ferrite, and distributed-gap powder cores) across B_sat, µ_r, frequency limit, and core loss.',
      'Evaluate all 11 physical inductor constructions (wirewound, multilayer, thick/thin-film, planar, shielded, unshielded, drum-core, toroidal, SMD composite power, and high-current flat-wire).',
      'Explain the operation and circuit selection rules for all 8 special-purpose inductors (common-mode chokes, differential-mode chokes, RF chokes, power chokes, saturable reactors, variable inductors, tunable inductors, and coupled inductors).',
    ],
    prerequisiteLessonIds: ['comp-ind-lesson-01'],
    nextLessonId: 'comp-ind-lesson-03',
    tags: [
      'air core inductor',
      'ferrite core inductor',
      'powdered iron core',
      'sendust kool mu',
      'nanocrystalline core',
      'amorphous core',
      'gapped ferrite',
      'planar inductor',
      'shielded smd inductor',
      'common mode choke',
      'coupled inductor',
    ],
    sections: [
      {
        id: 'ind-l02-sec-01',
        heading: '1. Core-Based Inductors (Types 1–9): Material Physics, Saturation & Frequency Limits',
        bodyParagraphs: [
          'The magnetic core material determines an inductor’s relative permeability µ_r, saturation flux density B_sat, usable frequency range, hysteresis/eddy-current core losses, and saturation behaviour ("sharp knee" vs. "soft roll-off").',
          '(1) Air-Core Inductors (µ_r = 1): Use ceramic, phenolic, or self-supporting air forms with no ferromagnetic material. Advantage: zero core loss, zero hysteresis distortion, and absolute immunity to magnetic saturation at any current. Limitation: low inductance density (typically 1 nH to 10 µH), requiring many turns and larger size; unshielded magnetic field radiates freely. Used in VHF/UHF/microwave RF matching, transmitter tank circuits, and audiophile speaker crossovers.',
          '(2) Ferrite-Core Inductors (MnZn & NiZn Sintered Ceramics): Manganese-Zinc (MnZn, µ_r = 800–15,000, resistivity ρ ≈ 0.1–10 Ω·m) dominates 20 kHz to 2 MHz SMPS transformers and chokes; Nickel-Zinc (NiZn, µ_r = 15–1,500, ρ > 10⁵ Ω·m) dominates 2 MHz to 500 MHz RF chokes and EMI beads. Advantage: very low high-frequency eddy-current losses. Limitation: comparatively low saturation flux density (B_sat ≈ 0.35–0.50 T at 25°C, dropping to ~0.30–0.38 T at 100°C) and an abrupt, sharp saturation knee.',
          '(3) Powdered-Iron-Core Inductors (µ_r = 10–100, B_sat ≈ 1.2–1.4 T): Microscopic iron particles coated with an organic or phosphate insulating binder create millions of microscopic distributed air gaps. Advantage: high B_sat and gradual "soft saturation" roll-off under DC bias. Limitation: higher core loss than ferrite at high ΔB swings, and organic binders can suffer irreversible thermal aging ("thermal runaway") if overheated above 125°C.',
          '(4) Laminated Silicon-Iron-Core Inductors (µ_r = 2,000–10,000, B_sat ≈ 1.5–1.8 T): Stacked 0.23–0.50 mm silicon-steel laminations insulated with oxide/varnish. Advantage: massive saturation flux density for 50/60 Hz mains filter chokes, PFC line reactors, and high-power audio chokes. Limitation: eddy currents restrict operation to low frequencies (< 1 kHz).',
          '(5) Sendust (Fe-Si-Al, e.g. Kool Mµ, µ_r = 26–125, B_sat ≈ 1.05 T): Zero-magnetostriction alloy powder core with zero organic binder (no thermal aging), significantly lower core loss than powdered iron, and virtually no audible coil whine. Ideal for PFC boost chokes and buck/boost inductors.',
          '(6) Nanocrystalline & (7) Amorphous Cores (B_sat ≈ 1.2–1.56 T, µ_r = 10,000–150,000): Ultra-thin (~18–25 µm) rapidly quenched metallic glass ribbons. Nanocrystalline cores combine the ultra-high permeability of MnZn ferrite with 3× higher B_sat (1.2 T) and low loss, making them the gold standard for compact common-mode EMI chokes and high-power medium-frequency transformers.',
          '(8) Gapped Ferrite Inductors vs. (9) Distributed-Gap Powder Cores (MPP, High Flux, Iron Alloy Composite): Gapped ferrite grinds a single discrete air gap l_g into the center leg of an E/PQ/RM core to store ½LI² energy with very low AC core loss, but suffers from gap fringing eddy currents and a sharp saturation cliff when B_pk hits 0.38 T. Distributed-gap powder/metal-composite cores disperse microscopic gaps throughout the volume, eliminating discrete gap fringing and providing a smooth, forgiving soft-saturation curve.',
        ],
        keyBullets: [
          'Sharp-Knee Core (Gapped Ferrite): Low AC core loss, ideal for high-ΔB converters (Flyback, DCM Buck/Boost), but saturates abruptly at B_sat ≈ 0.38 T.',
          'Soft-Saturation Core (Metal Composite / Sendust / MPP / High Flux): High B_sat (1.0–1.5 T) and smooth L(I) roll-off, ideal for high-DC-bias CCM Buck and PFC chokes.',
        ],
      },
      {
        id: 'ind-l02-sec-02',
        heading: '2. Construction-Based Inductor Types (Types 10–20)',
        bodyParagraphs: [
          '(10) Wirewound Inductors: Copper magnet wire wound around a ceramic, ferrite, or composite core. Highest Q-factor, lowest DCR, and highest current handling across RF and power applications.',
          '(11) Multilayer Ceramic/Ferrite Chip Inductors (0201–0805): Co-fired alternating layers of ferrite/ceramic paste and silver internal electrodes (similar to MLCC manufacturing). Compact and low-cost for high-frequency signal filtering, but higher DCR and lower Q than wirewound chips.',
          '(12) Thick-Film & (13) Thin-Film Inductors: Photolithographically defined spiral conductors on alumina or glass substrates. Thin-film achieves ultra-tight inductance tolerance (±1% to ±2%) and repeatable GHz SRF for RF impedance matching (2.4 GHz / 5 GHz Wi-Fi/BLE front-ends).',
          '(14) Planar Inductors: Spiral copper windings etched directly into multi-layer PCBs or stamped flat copper leadframes clamped between low-profile planar ferrite E/I plates. Provide exceptional thermal dissipation, low profile, and tightly controlled parasitic capacitance/leakage inductance.',
          '(15) Shielded vs. (16) Unshielded vs. (17) Drum-Core vs. (18) Toroidal vs. (19) SMD Composite Molded Power vs. (20) High-Current Flat-Wire Inductors: Unshielded drum/bobbin inductors radiate magnetic flux into nearby PCB traces (causing EMI and feedback loop corruption). Shielded ferrite and one-piece molded metal-composite SMD inductors enclose the winding completely inside the magnetic body, containing stray flux and enabling high-density placement next to sensitive analog/RF circuitry. Toroidal cores naturally self-contain magnetic flux inside the closed ring, while helical flat-wire power inductors minimize high-frequency skin loss and maximize copper fill factor at 20 A–100 A.',
        ],
      },
      {
        id: 'ind-l02-sec-03',
        heading: '3. Special-Purpose Inductors (Types 21–28)',
        bodyParagraphs: [
          '(21) Common-Mode Chokes (CMC) vs. (22) Differential-Mode Chokes (DMC): A common-mode choke winds two matched coils with equal turns in the SAME magnetic sense on a single high-permeability uncut toroid or nanocrystalline core. Desired differential load current (flowing out on Line and returning on Neutral) creates equal and opposite magnetomotive forces (N·I_L - N·I_N = 0) that cancel inside the core—preventing core saturation under full load current! Common-mode EMI noise currents (flowing in the same direction on both wires and returning via chassis earth) add constructively in the core, encountering a huge high-permeability impedance Z_CM = 2πfL_CM. Conversely, a differential-mode choke is a single-winding (or series-opposing) gapped/powder inductor that must carry the full load current without saturating to filter line-to-line ripple.',
          '(23) RF Chokes (RFC) & (24) Power Chokes: An RF choke (bias-tee inductor) feeds DC bias current into an RF amplifier drain/collector while presenting a high impedance (|Z| ≫ 50 Ω) across the RF operating band, often using conical or multi-section windings to avoid series self-resonances. A power choke smooths rectified DC or switching ripple at high DC bias.',
          '(25) Saturable Reactors (Mag-Amps), (26) Variable & (27) Tunable Inductors, and (28) Coupled Inductors: A saturable reactor uses a square-loop amorphous/cobalt core intentionally driven between unsaturated (high Z, blocking switch) and saturated (low Z, conducting switch) states for secondary post-regulation in ATX/server SMPS. Variable/tunable inductors use a threaded ferrite or brass tuning slug inside a coil former to fine-tune IF/RF resonant tanks (ferrite slug increases L; non-magnetic brass eddy-current slug decreases L). Coupled inductors wind two or more coils on a shared core for SEPIC, Ćuk, Zeta, interleaved buck, and flyback converters.',
        ],
        engineeringCallout: {
          type: 'design-rule',
          title: 'Why Common-Mode Chokes Also Provide Useful Leakage Inductance',
          text: 'In sectioned-bobbin mains common-mode chokes, the physical separation between the Line and Neutral windings introduces an intentional leakage inductance L_leak (typically 0.5%–2% of L_CM, e.g., 50 µH–200 µH on a 10 mH CMC). Because differential-mode currents do not couple across leakage paths, this L_leak acts as a free built-in differential-mode filter inductor alongside the Class X capacitors!',
        },
      },
    ],
    equations: [
      {
        id: 'eq-ind-02-cmc-flux',
        title: 'Common-Mode vs. Differential-Mode Flux in a Symmetric Dual-Winding Choke',
        latex: '\\Phi_{\\text{core}} = \\frac{N (i_1 + i_2)}{\\mathcal{R}_{\\text{core}}} = \\frac{2 N i_{\\text{CM}}}{\\mathcal{R}_{\\text{core}}}, \\qquad \\Phi_{\\text{DM,core}} = \\frac{N (i_{\\text{DM}} - i_{\\text{DM}})}{\\mathcal{R}_{\\text{core}}} = 0',
        plainText: 'Phi_core = 2 * N * i_CM / R_core; Phi_DM_core = 0',
        variables: [
          { symbol: 'i_{\\text{CM}}', name: 'Common-Mode Noise Current', unit: 'A', description: 'In-phase noise current flowing in same direction on both conductors' },
          { symbol: 'i_{\\text{DM}}', name: 'Differential Load Current', unit: 'A', description: 'Equal and opposite operating load current' },
          { symbol: '\\mathcal{R}_{\\text{core}}', name: 'Uncut Core Reluctance', unit: 'H⁻¹', description: 'Low reluctance of high-µ toroidal core' },
        ],
        engineeringNotes:
          'Because differential load currents cancel in the core, a common-mode choke can use an ungapped µ_r = 10,000 ferrite or µ_r = 80,000 nanocrystalline core without saturating at 10 A load current.',
        operatingAssumptions: [
          'Symmetric winding geometry and balanced differential currents.',
        ],
      },
    ],
    workedCalculations: [
      {
        id: 'wc-ind-02-core-material-comparison',
        title: 'Worked Calculation 2: Gapped Ferrite vs. Ungapped Ferrite Saturation Current Comparison',
        scenario:
          'An ETD34 ferrite core (A_e = 97.1 mm², l_e = 78.6 mm, µ_r = 2,200, B_sat = 0.36 T at 100°C) is wound with N = 30 turns. Compare the inductance L and saturation current I_sat (a) without an air gap, and (b) with a 1.0 mm discrete air gap.',
        givenParameters: [
          { symbol: 'A_e', value: '97.1', unit: 'mm²', description: 'Effective core cross-section (9.71 × 10⁻⁵ m²)' },
          { symbol: 'l_e', value: '78.6', unit: 'mm', description: 'Effective magnetic path length (7.86 × 10⁻² m)' },
          { symbol: 'µ_r', value: '2200', unit: '', description: 'Relative permeability of MnZn power ferrite' },
          { symbol: 'B_sat', value: '0.36', unit: 'T', description: 'Saturation flux density at 100°C' },
          { symbol: 'N', value: '30', unit: 'turns', description: 'Winding turns' },
        ],
        targetQuantity: 'L_ungapped, I_sat(ungapped), L_gapped(1mm), and I_sat(gapped)',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate ungapped reluctance, inductance, and saturation current',
            formulaLatex: '\\mathcal{R}_c = \\frac{l_e}{\\mu_0 \\mu_r A_e}, \\quad L_{\\text{ungapped}} = \\frac{N^2}{\\mathcal{R}_c}, \\quad I_{\\text{sat,ungapped}} = \\frac{N B_{\\text{sat}} A_e}{L_{\\text{ungapped}}}',
            substitutionLatex: '\\mathcal{R}_c = \\frac{0.0786}{4\\pi\\times 10^{-7}\\times 2200\\times 9.71\\times 10^{-5}} = 2.928\\times 10^5\\text{ H}^{-1} \\implies L_{\\text{ungapped}} = \\frac{900}{2.928\\times 10^5} = 3.074\\text{ mH}, \\quad I_{\\text{sat}} = 0.341\\text{ A}',
            result: 'L_ungapped = 3,074 µH, I_sat = 0.34 A (Saturates at tiny DC current!)',
            explanation: 'Without an air gap, the high permeability creates 3.07 mH, so just 341 mA drives the core into hard saturation (0.36 T).',
          },
          {
            stepNumber: 2,
            label: 'Add a 1.0 mm discrete air gap and recalculate L and I_sat',
            formulaLatex: '\\mathcal{R}_g = \\frac{l_g}{\\mu_0 A_e}, \\quad \\mathcal{R}_{\\text{tot}} = \\mathcal{R}_c + \\mathcal{R}_g, \\quad L_{\\text{gapped}} = \\frac{N^2}{\\mathcal{R}_{\\text{tot}}}, \\quad I_{\\text{sat,gapped}} = \\frac{N B_{\\text{sat}} A_e}{L_{\\text{gapped}}}',
            substitutionLatex: '\\mathcal{R}_g = \\frac{0.001}{4\\pi\\times 10^{-7}\\times 9.71\\times 10^{-5}} = 8.195\\times 10^6\\text{ H}^{-1} \\implies \\mathcal{R}_{\\text{tot}} = 8.488\\times 10^6\\text{ H}^{-1} \\implies L_{\\text{gapped}} = 106.0\\text{ }\\mu\\text{H}, \\quad I_{\\text{sat}} = 9.89\\text{ A}',
            result: 'L_gapped = 106.0 µH, I_sat = 9.89 A (stored energy ½LI_sat² increases by 29×!)',
            explanation:
              'Introducing a 1.0 mm air gap lowers inductance to a practical 106 µH while increasing saturation current from 0.34 A to 9.89 A and increasing maximum stored energy from 0.18 mJ to 5.18 mJ.',
          },
        ],
        finalAnswer: 'Ungapped: L = 3.07 mH, I_sat = 0.34 A (E_max = 0.18 mJ) | Gapped (1 mm): L = 106 µH, I_sat = 9.89 A (E_max = 5.18 mJ)',
        engineeringConclusion:
          'Ungapped high-µ ferrite cores are suitable for true transformers (where primary and secondary amp-turns cancel), whereas energy-storage inductors (Buck, Boost, Flyback, PFC) MUST use a gapped ferrite core or distributed-gap powder core.',
      },
    ],
    diagramIds: [
      'diag-ind-02-magnetic-flux-path-reluctance',
      'diag-ind-10-core-air-gap-fringing',
      'diag-ind-13-lc-resonance-common-mode',
    ],
    calculatorIds: ['calc-ind-08-flux-density', 'calc-ind-15-saturation-margin'],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: [
      'Core Material Family (MnZn, NiZn, Sendust, MPP, Iron Powder, Composite)',
      'Saturation Current (I_sat at 10% / 20% / 30% ΔL drop)',
      'Magnetic Shielding Type (Unshielded, Semi-Shielded, Fully Molded)',
    ],
    commonMistakes: [
      'Using an ungapped high-permeability toroid meant for a common-mode choke as a single-winding DC buck inductor (it saturates immediately at <200 mA DC).',
      'Placing an unshielded drum-core buck inductor directly underneath or adjacent to the high-impedance feedback divider trace.',
    ],
    benchMeasurementTips: [
      'To distinguish a common-mode choke from a coupled inductor, check whether the two windings are wound on separate insulating bobbin chambers (high leakage inductance for EMI filtering) vs. bifilar/interleaved (tight k > 0.98 coupling for SEPIC/flyback).',
    ],
    mentorPromptSuggestions: [
      'Compare a gapped MnZn ferrite inductor and a molded metal-alloy composite SMD inductor for a 5 A, 500 kHz synchronous buck converter.',
      'Explain why powdered iron cores with organic binders can experience irreversible "thermal aging" if operated continuously above 110°C, whereas Sendust (Kool Mµ) does not.',
    ],
  },

  // ==========================================================================
  // LESSON 3: PART 5 — MAGNETIC CORE ENGINEERING (ALL 18 TOPICS)
  // ==========================================================================
  {
    id: 'comp-ind-lesson-03',
    chapterId: 'comp-ch-03-inductors-transformers',
    categoryId: 'comp-cat-03-inductors-transformers',
    lessonNumber: 3,
    title: 'Magnetic Core Engineering: B-H Curves, Hysteresis, Core Losses, Air Gaps & Winding AC Losses',
    subtitle:
      'Permeability, B-H loops, remanence B_r, coercivity H_c, Steinmetz hysteresis & eddy-current losses, skin effect δ, proximity effect, discrete air gaps, fringing flux heating, and reading ferrite/powder datasheets',
    estimatedMinutes: 38,
    difficulty: 'Advanced',
    deviceClassificationsCovered: ['linear-fixed-passive', 'nonlinear-dependent-passive'],
    canonicalSectionNumbers: [2, 3, 4, 7, 10],
    learningObjectives: [
      'Interpret B–H magnetization curves, hysteresis loops, remanence (B_r), coercivity (H_c), and temperature-dependent saturation flux density (B_sat).',
      'Distinguish hysteresis core losses, bulk eddy-current core losses, and residual losses using the Steinmetz empirical equation P_v = k·f^α·B_ac^β.',
      'Calculate high-frequency copper skin depth δ = √(ρ / πfµ) and explain how Dowell’s proximity effect multiplies AC resistance in multi-layer windings.',
      'Design discrete air gaps l_g, explain how an air gap shears the B–H curve and stabilizes inductance, and mitigate air-gap fringing flux heating.',
    ],
    prerequisiteLessonIds: ['comp-ind-lesson-02'],
    nextLessonId: 'comp-ind-lesson-04',
    tags: [
      'BH curve',
      'magnetic saturation',
      'hysteresis loop',
      'remanence Br',
      'coercivity Hc',
      'steinmetz equation',
      'eddy current loss',
      'skin effect',
      'proximity effect',
      'air gap fringing flux',
      'litz wire',
    ],
    sections: [
      {
        id: 'ind-l03-sec-01',
        heading: '1. Permeability, B–H Magnetization Curves, Hysteresis, Remanence & Coercivity (Topics 1–7)',
        bodyParagraphs: [
          'Ferromagnetic and ferrimagnetic cores contain microscopic magnetic domains (Weiss domains). In an unmagnetized core (H = 0, B = 0), these domains point in random directions so their net external flux cancels. As magnetizing field H = N·I / l_e increases, domains aligned with H grow by domain-wall motion and eventually rotate into alignment. The slope of the B–H curve defines Permeability: Initial Permeability µ_i = (1/µ₀)·lim(H→0)(B/H) governs small-signal filters; Amplitude Permeability µ_a = B_pk / (µ₀·H_pk) governs large-signal transformers; and Incremental/Reversible Permeability µ_Δ = (1/µ₀)·(ΔB/ΔH) governs AC inductance under a superimposed DC bias H_DC.',
          'When all magnetic domains are aligned with H, further increases in current produce almost no additional magnetization—the slope dB/dH collapses to free-space permeability µ₀, a state called Magnetic Saturation (B_sat). Because incremental inductance is proportional to the local slope of the B–H curve (L_inc = N²·A_e·(dB/dH)/l_e), entering saturation causes inductance to collapse catastrophically.',
          'When H is cycled back and forth (AC excitation), domain-wall pinning causes B to lag behind H, tracing a closed Hysteresis Loop: (1) Remanence (B_r) is the residual flux density remaining in the core when driving current drops to H = 0; (2) Coercivity (H_c) is the reverse magnetizing field required to drive B back to zero. "Soft" magnetic materials used in inductors and transformers are engineered for very low coercivity (H_c < 10–50 A/m) so the hysteresis loop is narrow; "hard" permanent magnets (NdFeB, SmCo) are engineered for huge H_c.',
        ],
        engineeringCallout: {
          type: 'thermal-derating',
          title: 'Crucial Datasheet Trap: Ferrite B_sat Drops with Temperature!',
          text: 'Unlike silicon steel, power MnZn ferrites (such as TDK N87, N97, Ferroxcube 3C90/3C95) exhibit a strong negative temperature coefficient of saturation flux density. A ferrite core with B_sat = 0.49 T at 25°C typically saturates at only 0.37–0.39 T at 100°C! Always design SMPS magnetics using the 100°C B_sat curve, never the 25°C room-temperature value.',
        },
      },
      {
        id: 'ind-l03-sec-02',
        heading: '2. Core Losses (Hysteresis & Eddy Currents) and High-Frequency Winding Losses (Skin & Proximity Effects, Topics 8–12)',
        bodyParagraphs: [
          'Every time an AC magnetic field cycles through the B–H loop, energy equal to the enclosed area of the loop (∮ H dB per unit volume) is dissipated as heat inside the core—this is Hysteresis Loss (P_h ∝ f · B_ac^β). Simultaneously, by Faraday’s law, changing magnetic flux inside a conductive core induces circulating internal Eddy Currents that dissipate I²R heat inside the core material (P_e ∝ f² · B_ac² · d² / ρ_core, where d is lamination or grain thickness and ρ_core is electrical resistivity).',
          'Manufacturers combine hysteresis, eddy-current, and residual losses into the empirical Steinmetz Equation for volumetric core loss density: P_v = k · f^α · B_ac^β [mW/cm³ or kW/m³], where f is frequency, B_ac = ΔB / 2 is peak AC flux swing amplitude (NOT DC bias B_DC to first order, though DC bias increases loss at high H_DC), and typical ferrite exponents are α ≈ 1.3–1.8 and β ≈ 2.4–2.8. Notice that PowerFerrites are engineered with a "minimum-loss temperature trough" around 80°C–100°C: below 90°C, core loss actually decreases as the core warms up; above 100°C, core loss rises with temperature, which can trigger thermal runaway if cooling is inadequate.',
          'In the copper windings, high-frequency AC current induces internal eddy fields that force current out of the center of the wire toward its outer surface—the Skin Effect. Skin depth δ = √(ρ_cu / (π·f·µ₀)) ≈ 66.1 mm / √f[Hz] at 20°C (and ≈ 75 mm / √f at 100°C). At 100 kHz, δ ≈ 0.21 mm, so any solid wire thicker than 2δ ≈ 0.42 mm (AWG 26) carries almost no AC current in its center! Even worse is the Proximity Effect: in a multi-layer winding, the alternating magnetic field of adjacent layers induces intense eddy currents in neighboring wires, causing AC resistance R_AC to exceed DC resistance R_DC by 5× to 50× as described by Dowell’s equations. Engineers mitigate skin and proximity losses by using multi-strand insulated Litz wire, copper foil windings, or interleaving primary and secondary layers.',
        ],
      },
      {
        id: 'ind-l03-sec-03',
        heading: '3. Air Gaps, Fringing Flux, Effective Core Parameters (l_e, A_e) & Core Temperature Rise (Topics 13–18)',
        bodyParagraphs: [
          'Adding a discrete air gap of length l_g into a high-permeability core (where l_g ≫ l_e / µ_r) shears the B–H curve toward the H-axis, reducing effective permeability to µ_e = µ_r / (1 + µ_r · l_g / l_e) ≈ l_e / l_g. This achieves three critical engineering benefits: (1) it increases the magnetizing current required to reach B_sat by a factor of (1 + µ_r l_g / l_e), preventing DC bias saturation; (2) it stores >90% of the ½LI² magnetic energy in the linear, temperature-independent vacuum permeability µ₀ of the air gap; and (3) it makes the inductor’s inductance L tightly repeatable and insensitive to the ±25% manufacturing tolerance and temperature drift of ferrite µ_r.',
          'However, magnetic flux lines crossing an air gap repel one another and bulge outward into the winding window—a phenomenon called Fringing Flux. First, fringing increases the effective cross-sectional area of the gap, increasing inductance above the simple 1D reluctance formula by McLyman’s fringing factor F = 1 + (l_g / √A_e) · ln(2G / l_g), requiring a slightly larger gap or fewer turns. Second, and far more dangerous: if copper turns are wound directly adjacent to the air gap, the perpendicular fringing flux cuts straight through the copper conductors, inducing massive localized eddy currents that can melt the wire insulation within seconds! Engineers prevent fringing-flux heating by gapping only the center leg (shielded by the outer legs), keeping windings spaced 2×–3× l_g away from the gap using a spacer/margin, or using Litz wire or distributed-gap cores.',
        ],
        engineeringCallout: {
          type: 'safety-warning',
          title: 'Air-Gap Fringing Flux Hotspot Hazard',
          text: 'Never lay thick solid copper wire or wide copper foil directly across a discrete center-leg air gap in a high-frequency flyback or buck inductor. The radial fringing field B_fringe perpendicular to the foil induces severe eddy currents that can push local winding temperatures past 180°C even when total DC I²R loss is under 0.5 W.',
        },
      },
    ],
    equations: [
      {
        id: 'eq-ind-03-steinmetz',
        title: 'Steinmetz Core Loss Equation & Effective Gapped Permeability',
        latex: 'P_{\\text{core}} = V_e \\cdot k \\, f^{\\alpha} \\left(\\frac{\\Delta B}{2}\\right)^{\\beta}, \\qquad \\mu_e = \\frac{\\mu_r}{1 + \\mu_r \\frac{l_g}{l_e}}',
        plainText: 'P_core = V_e * k * f^alpha * (DeltaB / 2)^beta',
        variables: [
          { symbol: 'P_{\\text{core}}', name: 'Total Core Power Loss', unit: 'W', description: 'Total magnetic core heating power' },
          { symbol: 'V_e', name: 'Effective Core Volume', unit: 'cm³ or m³', description: 'V_e = A_e · l_e from manufacturer core datasheet' },
          { symbol: '\\Delta B / 2', name: 'Peak AC Flux Swing Amplitude', unit: 'T', description: 'Half of peak-to-peak flux swing (B_ac = (B_max - B_min)/2)' },
          { symbol: '\\mu_e', name: 'Effective Gapped Permeability', unit: 'dimensionless', description: 'Net relative permeability of the core + air-gap loop' },
        ],
        engineeringNotes:
          'Steinmetz parameters (k, α, β) are valid for sinusoidal excitation over a specific frequency band; for non-sinusoidal rectangular PWM waveforms, use the Improved Generalized Steinmetz Equation (iGSE) or manufacturer datasheet loss curves.',
        operatingAssumptions: [
          'Core operates below saturation (B_max < B_sat(T)).',
        ],
        linkedCalculatorId: 'calc-ind-08-flux-density',
      },
      {
        id: 'eq-ind-03-skin-depth',
        title: 'High-Frequency Copper Skin Depth & Winding Temperature Rise',
        latex: '\\delta = \\sqrt{\\frac{\\rho_{\\text{Cu}}(T)}{\\pi f \\mu_0 \\mu_r}} \\approx \\frac{66.1\\text{ mm}}{\\sqrt{f\\text{ [Hz]}}} \\text{ (at } 20^\\circ\\text{C)}, \\qquad \\Delta T \\approx R_{\\theta,\\text{core}} \\left(P_{\\text{core}} + P_{\\text{cu,DC}} + P_{\\text{cu,AC}}\\right)',
        plainText: 'delta = sqrt(rho / (pi * f * mu_0))',
        variables: [
          { symbol: '\\delta', name: 'Skin Depth', unit: 'mm', description: 'Depth at which AC current density falls to 1/e (37%) of surface density' },
          { symbol: '\\rho_{\\text{Cu}}(T)', name: 'Copper Resistivity', unit: 'Ω·m', description: '1.724 × 10⁻⁸ Ω·m at 20°C; 2.26 × 10⁻⁸ Ω·m at 100°C' },
          { symbol: 'R_{\\theta,\\text{core}}', name: 'Core Thermal Resistance', unit: '°C/W', description: 'Empirical core-to-ambient thermal resistance' },
        ],
        engineeringNotes:
          'To keep single-layer skin effect small, select strand diameter d ≤ 2δ. For multi-layer high-frequency windings, strand diameter must be even smaller than δ due to Dowell proximity effect.',
        operatingAssumptions: [
          'Non-magnetic copper conductor (µ_r = 1).',
        ],
        linkedCalculatorId: 'calc-ind-14-copper-loss',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-ind-03-skin-and-core-loss',
        title: 'Worked Calculation 3: 200 kHz Ferrite Core Loss, Skin Depth & Thermal Rise Audit',
        scenario:
          'A PQ26/25 power inductor (V_e = 6.53 cm³, R_θ ≈ 22 °C/W) using N87-class MnZn ferrite operates at f_s = 200 kHz with peak-to-peak flux swing ΔB = 0.16 T (so B_ac = 0.08 T). At 200 kHz and B_ac = 80 mT (100°C), datasheet P_v = 110 mW/cm³. The winding uses 2.4 m of AWG 20 solid wire (d = 0.812 mm) carrying I_DC = 4.0 A and I_AC,rms = 0.6 A at 85°C. Calculate skin depth δ, copper losses, core loss, and estimated temperature rise ΔT.',
        givenParameters: [
          { symbol: 'V_e', value: '6.53', unit: 'cm³', description: 'Effective core volume of PQ26/25' },
          { symbol: 'P_v', value: '0.110', unit: 'W/cm³', description: 'Specific core loss at 200 kHz, 80 mT, 100°C' },
          { symbol: 'l_wire', value: '2.4', unit: 'm', description: 'Total copper winding length' },
          { symbol: 'd_wire', value: '0.812', unit: 'mm', description: 'AWG 20 bare copper diameter' },
          { symbol: 'I_DC / I_AC', value: '4.0 / 0.6', unit: 'A', description: 'DC average and AC RMS ripple currents' },
        ],
        targetQuantity: 'δ(200 kHz), P_core, P_cu, and ΔT',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate total core loss P_core',
            formulaLatex: 'P_{\\text{core}} = V_e \\cdot P_v',
            substitutionLatex: 'P_{\\text{core}} = 6.53\\text{ cm}^3 \\times 0.110\\text{ W/cm}^3 = 0.718\\text{ W}',
            result: 'P_core = 0.72 W',
            explanation: 'Core loss is driven by the 200 kHz AC flux swing B_ac = 80 mT across the 6.53 cm³ ferrite volume.',
          },
          {
            stepNumber: 2,
            label: 'Calculate copper DCR at 85°C and skin depth δ at 200 kHz',
            formulaLatex: 'R_{\\text{DC}}(85^\\circ\\text{C}) = \\frac{\\rho_{85} l_{\\text{wire}}}{\\pi (d/2)^2}, \\qquad \\delta = \\sqrt{\\frac{\\rho_{85}}{\\pi f \\mu_0}}',
            substitutionLatex: '\\rho_{85} = 2.164\\times 10^{-8}\\text{ }\\Omega\\cdot\\text{m} \\implies R_{\\text{DC}} = 0.1003\\text{ }\\Omega, \\quad \\delta = 0.165\\text{ mm}',
            result: 'R_DC = 100.3 mΩ, δ = 0.165 mm (2δ = 0.33 mm < 0.812 mm wire)',
            explanation: 'Because the 0.812 mm wire is 2.46× thicker than 2δ, high-frequency AC current experiences significant skin/proximity resistance.',
          },
          {
            stepNumber: 3,
            label: 'Compute total copper loss, total dissipation, and core temperature rise',
            formulaLatex: 'P_{\\text{cu}} = I_{\\text{DC}}^2 R_{\\text{DC}} + I_{\\text{AC,rms}}^2 R_{\\text{AC}}, \\qquad \\Delta T = R_\\theta (P_{\\text{core}} + P_{\\text{cu}})',
            substitutionLatex: 'P_{\\text{DC}} = 16 \\times 0.1003 = 1.605\\text{ W}, \\quad P_{\\text{AC}} \\approx 0.36 \\times (0.1003 \\times 2.71) = 0.098\\text{ W} \\implies P_{\\text{tot}} = 0.718 + 1.703 = 2.42\\text{ W} \\implies \\Delta T = 22 \\times 2.42 = 53.3^\\circ\\text{C}',
            result: 'P_total = 2.42 W, ΔT ≈ +53.3°C',
            explanation: 'At 40°C ambient, the inductor reaches ~93.3°C, safely inside its 100°C minimum-core-loss trough.',
          },
        ],
        finalAnswer: 'δ = 0.165 mm, P_core = 0.72 W, P_cu = 1.70 W, P_total = 2.42 W, ΔT ≈ +53.3°C',
        engineeringConclusion:
          'Always evaluate both core loss (driven by ΔB and f_s) and DC/AC copper loss (driven by I_DC, I_AC,rms, and skin/proximity effects) when verifying inductor temperature rise.',
      },
    ],
    diagramIds: ['diag-ind-03-bh-curve-hysteresis', 'diag-ind-10-core-air-gap-fringing'],
    calculatorIds: [
      'calc-ind-08-flux-density',
      'calc-ind-14-copper-loss',
      'calc-ind-15-saturation-margin',
    ],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: [
      'Saturation Flux Density B_sat at 25°C vs. 100°C (mT / T)',
      'Core Loss Density P_v(f, B_ac, T) [mW/cm³]',
      'Effective Magnetic Parameters (A_e, l_e, V_e)',
      'Gapped Inductance Factor A_L [nH/N²]',
    ],
    commonMistakes: [
      'Using room-temperature (25°C) ferrite B_sat ≈ 0.49 T instead of 100°C B_sat ≈ 0.38 T.',
      'Substituting peak flux density B_pk (DC + AC) into the Steinmetz core-loss formula instead of the AC flux swing amplitude B_ac = ΔB / 2.',
      'Winding heavy solid wire right across a discrete center-leg air gap where fringing flux induces severe localized eddy-current heating.',
    ],
    benchMeasurementTips: [
      'Use a thermal camera after 20 minutes of full-load converter operation to verify that inductor hotspot temperature stays below the core’s minimum-loss trough (~95°C–105°C) to avoid ferrite thermal runaway.',
    ],
    mentorPromptSuggestions: [
      'Explain why MnZn power ferrites have a negative temperature coefficient of core loss below 90°C and a positive temperature coefficient above 100°C, and how exceeding that trough causes thermal runaway.',
      'How do I choose Litz wire strand gauge (e.g. AWG 38 vs AWG 42) for a 250 kHz LLC resonant transformer?',
    ],
  },

  // ==========================================================================
  // LESSON 4: PART 4 — COMPLETE TRANSFORMER ENGINEERING (ALL 18 PRINCIPLES & 18 TYPES)
  // ==========================================================================
  {
    id: 'comp-ind-lesson-04',
    chapterId: 'comp-ch-03-inductors-transformers',
    categoryId: 'comp-cat-03-inductors-transformers',
    lessonNumber: 4,
    title: 'Complete Transformer Engineering: Equivalent Circuits, Dot Convention & All 18 Transformer Types',
    subtitle:
      'Turns ratio V_p/V_s = N_p/N_s, I_p/I_s = N_s/N_p, Z_p/Z_s = (N_p/N_s)², Steinmetz equivalent circuit (L_m, L_leak, R_c, R_w), galvanic isolation, dot polarity, all 18 transformer families, and why a flyback transformer is actually a coupled inductor',
    estimatedMinutes: 40,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['linear-fixed-passive'],
    canonicalSectionNumbers: [1, 2, 4, 5, 7, 8],
    learningObjectives: [
      'Derive and apply the ideal transformer equations for voltage, current, and impedance transformation, and state all assumptions of the ideal model.',
      'Construct the complete practical Steinmetz transformer equivalent circuit including primary/secondary copper resistance (R_p, R_s), leakage inductance (L_leak), magnetising inductance (L_m), and core loss resistance (R_c).',
      'Apply the transformer dot convention to determine instantaneous phase relationships and distinguish forward energy transfer from flyback energy storage.',
      'Compare all 18 transformer types and explain why a flyback transformer functions fundamentally differently from an ordinary transformer.',
    ],
    prerequisiteLessonIds: ['comp-ind-lesson-03'],
    nextLessonId: 'comp-ind-lesson-05',
    tags: [
      'transformer',
      'turns ratio',
      'impedance matching',
      'leakage inductance',
      'magnetising inductance',
      'dot convention',
      'galvanic isolation',
      'flyback transformer',
      'forward transformer',
      'current transformer CT',
      'autotransformer',
      'planar transformer',
    ],
    sections: [
      {
        id: 'ind-l04-sec-01',
        heading: '1. Transformer Principles, Ideal Equations & Practical Steinmetz Equivalent Circuit (Topics 1–18)',
        bodyParagraphs: [
          'A transformer is a static electromagnetic device consisting of two or more windings (Primary N_p and Secondary N_s) coupled by a common time-varying magnetic flux Φ_m in a magnetic core. It transfers AC electrical energy between circuits without a direct conductive connection (Galvanic Isolation), while scaling voltage, current, and impedance according to the turns ratio n = N_p / N_s.',
          'By Faraday’s law, a common core flux Φ_m(t) induces instantaneous voltages v_p = N_p(dΦ_m/dt) and v_s = N_s(dΦ_m/dt), giving the Ideal Voltage Transformation Ratio: V_p / V_s = N_p / N_s = n. In an ideal transformer with infinite core permeability (µ → ∞, so reluctance ℛ → 0), zero net MMF is required to sustain Φ_m: N_p·i_p - N_s·i_s = 0, giving the Ideal Current Transformation Ratio: I_p / I_s = N_s / N_p = 1/n. Dividing reflected voltage by reflected current yields the Ideal Impedance Reflection Equation: Z_p = V_p / I_p = (n·V_s) / (I_s / n) = n² · Z_s = (N_p / N_s)² · Z_s.',
          'In reality, no transformer is ideal. The complete Steinmetz / Cantilever Equivalent Circuit adds four crucial physical elements: (1) Winding Copper Resistances (R_p and R_s), which cause I²R heating and full-load voltage drop (Voltage Regulation: Reg% = [(V_NL - V_FL)/V_FL] × 100%); (2) Magnetising Inductance (L_m), in parallel with the ideal primary, which represents the finite permeability of the core and draws the no-load magnetising current I_m = V_p / (2πfL_m) required to establish Φ_m; (3) Core-Loss Shunt Resistance (R_c), in parallel with L_m, representing hysteresis and eddy-current core heating P_core = V_p² / R_c; and (4) Leakage Inductance (L_leak,p and L_leak,s), in series with the windings, representing the fraction (1 - k²) of magnetic flux that fails to link both windings and closes through air/insulation between primary and secondary layers.',
          'Transformer Polarity and the Dot Convention: Schematic dots (•) placed at one terminal of each winding indicate instantaneous voltage and flux phase: (1) Voltage Rule: When the dotted terminal of the primary is instantaneously positive with respect to the undotted primary terminal, the dotted terminal of every secondary winding is simultaneously positive with respect to its undotted terminal, regardless of current direction. (2) Current/MMF Rule: Current entering a dotted terminal produces magnetic flux in the same core direction as current entering any other dotted terminal; in a normal transformer, current enters the primary dot and leaves the secondary dot so their MMFs cancel.',
        ],
        engineeringCallout: {
          type: 'classification-boundary',
          title: 'Assumptions and Strict Limitations of the Ideal Transformer Model',
          text: 'The ideal equations V_p/V_s = N_p/N_s, I_p/I_s = N_s/N_p, and Z_p = n²Z_s assume: (1) Unity coupling k = 1 (zero leakage inductance L_leak = 0); (2) Infinite magnetising inductance L_m → ∞ (zero no-load magnetising current I_m = 0); (3) Zero winding resistance R_p = R_s = 0 and zero core loss; (4) Zero inter-winding capacitance; and (5) Time-varying AC excitation below core saturation (V_rms / (4.44·f·N_p·A_e) < B_sat). Never apply ideal transformer equations at DC (f = 0 Hz): at DC, dΦ/dt = 0, V_s = 0 V, and the primary behaves as a short circuit of resistance R_p!',
        },
      },
      {
        id: 'ind-l04-sec-02',
        heading: '2. Complete Catalogue of All 18 Transformer Types',
        bodyParagraphs: [
          '1. Mains-Frequency Transformers (50/60 Hz): Laminated grain-oriented silicon steel (EI or UI cores, B_sat ≈ 1.5–1.7 T) stepping 120 V / 230 V AC mains down or up. Heavy and bulky due to low frequency f in N_p = V_rms / (4.44·f·B_max·A_e).',
          '2. Isolation Transformers: 1:1 (or step-down) transformers engineered with reinforced dielectric barriers (split bobbins, triple-insulated wire, Faraday electrostatic shields) to sever ground loops and protect operators/patients from mains earth-referenced shock hazards.',
          '3. Step-Up Transformers (N_s > N_p) & 4. Step-Down Transformers (N_p > N_s): Scale AC voltages up (e.g. CCFL/piezo/grid transmission, high-voltage supplies) or down (e.g. 230 V → 12 V AC bench supplies).',
          '5. Autotransformers (Variacs): A single continuous tapped winding where primary and secondary share common turns. Smaller, lighter, and more efficient than two-winding transformers for small voltage ratios, but provides ZERO GALVANIC ISOLATION—if the neutral side opens, full mains potential appears on the output!',
          '6. Toroidal Transformers: Wound on a continuous ring of grain-oriented silicon steel or ferrite with almost zero air gap and 85%–95% lower radiated stray magnetic field than EI laminations. Note: low remanence margin means high turn-on inrush current.',
          '7. Ferrite Transformers & 18. High-Frequency SMPS Transformers: Operate at 25 kHz to 2 MHz using MnZn ferrite (ETD, PQ, RM, PQ, EP cores), reducing volume and weight by 20×–100× compared to 50 Hz transformers of equal power.',
          '8. Flyback Transformers (Coupled Inductors) vs. 9. Forward Converter Transformers: A forward transformer is a true transformer where primary and secondary conduct simultaneously during t_on (using an ungapped high-µ core) and an output buck inductor stores energy. A flyback "transformer" is actually a gapped multi-winding coupled inductor where primary and secondary NEVER conduct at the same time.',
          '10. Pulse Transformers & 11. Gate-Drive Transformers (GDT): Optimized for fast sub-100 ns rise times (minimal leakage inductance L_leak and low inter-winding capacitance C_ww) and rated by Volt-Microsecond product (ET = V_drive · t_on(max)) to drive high-side MOSFETs/IGBTs across a galvanic barrier.',
          '12. Current Transformers (CT) & 13. Potential/Voltage Transformers (PT/VT): Instrument transformers. A CT uses a 1-turn primary bar/wire and an N_s-turn secondary (e.g. 1:100 or 1:1000) terminated into a low-value burden resistor R_burden so V_out = (I_p / N_s)·R_burden. CRITICAL SAFETY RULE: Never open-circuit the secondary of an energized Current Transformer! Without secondary bucking amp-turns, the entire primary load current becomes magnetising current, driving the core into deep saturation and inducing lethal multi-kilovolt spikes at every zero crossing.',
          '14. RF Transformers, 15. Audio Transformers, 16. Planar Transformers & 17. Three-Phase Transformers: RF transformers use binocular/toroidal NiZn ferrites and transmission-line windings for MHz–GHz impedance matching; Audio transformers use high-permeability nickel-iron (Permalloy/Mu-metal) for flat 20 Hz–20 kHz response in microphone inputs and tube output stages; Planar transformers use flat PCB/copper-stamp layers for ultra-low leakage inductance in server/EV converters; Three-phase transformers use three-limb cores in Δ-Y or Y-Δ configurations for industrial power distribution.',
        ],
      },
      {
        id: 'ind-l04-sec-03',
        heading: '3. Why Flyback Transformers Function Fundamentally Differently from Ordinary Transformers',
        bodyParagraphs: [
          'In an ordinary transformer (including Forward, Push-Pull, Half-Bridge, and Full-Bridge SMPS transformers), energy is transferred instantaneously from primary to secondary while the primary switch is ON: current enters the primary dot and simultaneously exits the secondary dot, so the primary and secondary magnetomotive forces cancel (N_p·I_p ≈ N_s·I_s). The core only carries the small magnetising current I_m = V_p·t_on / L_m, so the core is UNGAPPED to maximize L_m and minimize I_m.',
          'In a Flyback converter, the secondary rectifier diode is intentionally connected with OPPOSITE dot polarity! (1) During Switch ON (0 < t < D·T_s): Primary voltage V_in is applied to N_p (dotted end positive). The secondary dotted end is therefore negative, which reverse-biases the output diode! Secondary current is zero (I_s = 0), while primary current ramps up linearly (ΔI_p = V_in·t_on / L_p), storing 100% of the cycle energy E = ½·L_p·I_pk² inside the magnetic field of the core’s discrete air gap. (2) During Switch OFF (D·T_s < t < T_s): The primary MOSFET turns OFF (I_p = 0). To maintain magnetic flux continuity (N_p·I_p + N_s·I_s = N·Φ·ℛ), the flux polarity reverses, forward-biasing the secondary diode and transferring the stored magnetic energy into the output capacitor and load, while reflecting a voltage V_RO = (N_p/N_s)·(V_out + V_F) back onto the primary MOSFET drain. Furthermore, any leakage inductance L_leak on the primary cannot transfer its ½·L_leak·I_pk² energy to the secondary and must be absorbed by a primary RCD clamp or TVS snubber.',
        ],
        engineeringCallout: {
          type: 'design-rule',
          title: 'Flyback Transformer = Gapped Coupled Inductor',
          text: 'Never specify an ungapped high-permeability ferrite core for a flyback transformer! Because secondary current is zero during t_on, there is no secondary bucking MMF to cancel the primary current. Without a precisely ground center-leg air gap l_g, the flyback core will saturate within the first few microseconds of turn-on.',
        },
      },
    ],
    equations: [
      {
        id: 'eq-ind-04-ideal-transformer',
        title: 'Ideal Transformer Voltage, Current & Impedance Reflection Equations',
        latex: '\\frac{V_p}{V_s} = \\frac{N_p}{N_s} = n, \\qquad \\frac{I_p}{I_s} = \\frac{N_s}{N_p} = \\frac{1}{n}, \\qquad Z_p = \\left(\\frac{N_p}{N_s}\\right)^2 Z_s = n^2 Z_s',
        plainText: 'V_p / V_s = N_p / N_s = n; I_p / I_s = N_s / N_p = 1/n; Z_p = n^2 * Z_s',
        variables: [
          { symbol: 'n', name: 'Turns Ratio', unit: 'dimensionless', description: 'Primary turns N_p divided by secondary turns N_s' },
          { symbol: 'V_p, V_s', name: 'Primary & Secondary RMS Voltages', unit: 'V', description: 'AC terminal voltages across primary and secondary' },
          { symbol: 'I_p, I_s', name: 'Primary & Secondary RMS Currents', unit: 'A', description: 'AC winding currents' },
          { symbol: 'Z_p, Z_s', name: 'Reflected Primary & Load Impedances', unit: 'Ω', description: 'Load impedance Z_s seen from primary terminals as n²Z_s' },
        ],
        engineeringNotes:
          'Impedance transforms with the SQUARE of the turns ratio! A 4:1 step-down transformer reflects an 8 Ω speaker as 4² × 8 Ω = 128 Ω at the primary.',
        operatingAssumptions: [
          'AC excitation within the passband where ωL_m ≫ Z_p and ωL_leak ≪ Z_p.',
        ],
        linkedCalculatorId: 'calc-ind-09-transformer-turns-ratio',
      },
      {
        id: 'eq-ind-04-regulation-efficiency',
        title: 'Transformer Voltage Regulation, Efficiency & Universal EMF Equation',
        latex: 'V_{\\text{rms}} = 4.44 \\, f \\, N \\, B_{\\max} \\, A_e, \\qquad \\text{Reg}(\\%) = \\frac{V_{s,\\text{NL}} - V_{s,\\text{FL}}}{V_{s,\\text{FL}}}\\times 100\\%, \\qquad \\eta = \\frac{P_{\\text{out}}}{P_{\\text{out}} + P_{\\text{core}} + P_{\\text{cu}}}',
        plainText: 'V_rms = 4.44 * f * N * B_max * A_e; Reg% = ((V_NL - V_FL) / V_FL) * 100',
        variables: [
          { symbol: '4.44', name: 'Sinusoidal Form Factor Constant', unit: 'dimensionless', description: '√2 · π ≈ 4.4429 for sinusoidal AC waveforms (use 4.0 for 50% duty square waves)' },
          { symbol: 'V_{s,\\text{NL}}, V_{s,\\text{FL}}', name: 'No-Load & Full-Load Secondary Voltages', unit: 'V', description: 'Secondary terminal voltage unloaded vs. at rated current' },
          { symbol: '\\eta', name: 'Power Efficiency', unit: 'ratio / %', description: 'Ratio of real output power to total input power' },
        ],
        engineeringNotes:
          'Small PCB transformers (1–3 VA) can have 20%–30% voltage regulation (a 12 V rated secondary outputs 15.5 V unloaded!), whereas large 500 VA toroidal transformers achieve 3%–5% regulation.',
        operatingAssumptions: [
          'Sinusoidal excitation for the 4.44 constant.',
        ],
        linkedCalculatorId: 'calc-ind-10-transformer-voltage-current',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-ind-04-transformer-impedance-efficiency',
        title: 'Worked Calculation 4: Step-Down Transformer Turns Ratio, Reflected Impedance, Regulation & Efficiency',
        scenario:
          'A 230 Vrms, 50 Hz mains step-down transformer has N_p = 1,150 turns and N_s = 75 turns. Winding resistances are R_p = 18 Ω and R_s = 0.085 Ω, and core loss is P_core = 1.4 W. When driving a 5.0 Ω resistive load on the secondary, calculate (a) turns ratio n and unloaded secondary voltage V_s(NL), (b) equivalent secondary resistance R_eq,s and full-load terminal voltage V_s(FL), (c) percent voltage regulation, and (d) overall efficiency η.',
        givenParameters: [
          { symbol: 'V_p', value: '230', unit: 'Vrms', description: 'Primary AC mains voltage' },
          { symbol: 'N_p / N_s', value: '1150 / 75', unit: 'turns', description: 'Primary and secondary turns' },
          { symbol: 'R_p / R_s', value: '18 / 0.085', unit: 'Ω', description: 'Primary and secondary DC winding resistances' },
          { symbol: 'P_core', value: '1.4', unit: 'W', description: 'Core hysteresis + eddy-current loss at 230 V, 50 Hz' },
          { symbol: 'R_load', value: '5.0', unit: 'Ω', description: 'Secondary load resistance' },
        ],
        targetQuantity: 'n, V_s(NL), V_s(FL), Reg%, and η%',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate turns ratio n and unloaded secondary voltage V_s(NL)',
            formulaLatex: 'n = \\frac{N_p}{N_s}, \\qquad V_{s,\\text{NL}} = \\frac{V_p}{n}',
            substitutionLatex: 'n = \\frac{1150}{75} = 15.333, \\qquad V_{s,\\text{NL}} = \\frac{230\\text{ V}}{15.333} = 15.00\\text{ V}_{\\text{rms}}',
            result: 'n = 15.333:1, V_s(NL) = 15.00 Vrms',
            explanation: 'With zero secondary load current, terminal voltage equals the ideal induced EMF of 15.00 Vrms.',
          },
          {
            stepNumber: 2,
            label: 'Refer primary resistance to secondary and compute full-load voltage & regulation',
            formulaLatex: 'R_{\\text{eq},s} = R_s + \\frac{R_p}{n^2}, \\qquad I_s = \\frac{V_{s,\\text{NL}}}{R_{\\text{load}} + R_{\\text{eq},s}}, \\qquad V_{s,\\text{FL}} = I_s R_{\\text{load}}',
            substitutionLatex: 'R_{\\text{eq},s} = 0.085 + \\frac{18}{(15.333)^2} = 0.1616\\text{ }\\Omega \\implies I_s = \\frac{15.00}{5.0 + 0.1616} = 2.906\\text{ A}, \\quad V_{s,\\text{FL}} = 14.53\\text{ V}_{\\text{rms}}',
            result: 'R_eq,s = 0.162 Ω, I_s = 2.91 A, V_s(FL) = 14.53 Vrms, Reg = 3.23%',
            explanation: 'Winding resistance drops 0.47 V at 2.91 A load, yielding a 3.23% voltage regulation.',
          },
          {
            stepNumber: 3,
            label: 'Compute copper loss, output power, and transformer efficiency',
            formulaLatex: 'P_{\\text{out}} = V_{s,\\text{FL}} I_s, \\quad P_{\\text{cu}} = I_s^2 R_{\\text{eq},s}, \\quad \\eta = \\frac{P_{\\text{out}}}{P_{\\text{out}} + P_{\\text{core}} + P_{\\text{cu}}}',
            substitutionLatex: 'P_{\\text{out}} = 14.53 \\times 2.906 = 42.22\\text{ W}, \\quad P_{\\text{cu}} = (2.906)^2 \\times 0.1616 = 1.365\\text{ W} \\implies \\eta = \\frac{42.22}{42.22 + 1.40 + 1.365} = 93.85\\%',
            result: 'P_out = 42.2 W, P_cu = 1.37 W, Efficiency η = 93.85%',
            explanation: 'Notice that full-load copper loss (1.37 W) nearly matches fixed core loss (1.40 W), placing this operating point right at the transformer’s peak efficiency.',
          },
        ],
        finalAnswer: 'n = 15.33:1, V_s(NL) = 15.00 V, V_s(FL) = 14.53 V, Reg = 3.23%, Efficiency η = 93.85%',
        engineeringConclusion:
          'Referring primary resistance to the secondary via R_p / n² simplifies load-drop and copper-loss analysis into a single series resistor R_eq,s.',
      },
    ],
    diagramIds: [
      'diag-ind-07-flyback-coupled-inductor',
      'diag-ind-08-transformer-equivalent-circuit',
      'diag-ind-09-transformer-dot-convention',
    ],
    calculatorIds: [
      'calc-ind-09-transformer-turns-ratio',
      'calc-ind-10-transformer-voltage-current',
      'calc-ind-11-transformer-va-efficiency',
    ],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: [
      'Turns Ratio (N_p : N_s) & Polarity Dot Diagram',
      'Primary Magnetising Inductance (L_m) & Leakage Inductance (L_leak)',
      'VA Rating, Regulation (%) & Dielectric Hipot Isolation Voltage (Vrms)',
      'Volt-Microsecond Product (ET in V·µs for Pulse/Gate-Drive Transformers)',
    ],
    commonMistakes: [
      'Using an autotransformer (Variac) as a bench safety isolation transformer—an autotransformer shares a common neutral/tap and provides ZERO galvanic isolation from mains earth!',
      'Disconnecting the burden resistor from an energized Current Transformer (CT) secondary, inducing lethal high-voltage spikes.',
      'Reversing the secondary dot polarity of a flyback transformer during PCB layout (turning it into an unreset forward transformer that saturates immediately).',
    ],
    benchMeasurementTips: [
      'Measure transformer leakage inductance L_leak on an LCR meter at 100 kHz by firmly short-circuiting all secondary windings with a short, heavy copper jumper and measuring the primary inductance.',
    ],
    mentorPromptSuggestions: [
      'Why does short-circuiting the secondary of a transformer allow an LCR meter on the primary to measure total leakage inductance L_leak?',
      'Explain why a Flyback converter needs an RCD clamp across the primary winding to absorb ½·L_leak·I_pk², and how to size R_clamp and C_clamp.',
    ],
  },

  // ==========================================================================
  // LESSON 5: PART 6 — ENGINEERING EQUATIONS & 20 WORKED MAGNETIC CALCULATIONS
  // ==========================================================================
  {
    id: 'comp-ind-lesson-05',
    chapterId: 'comp-ch-03-inductors-transformers',
    categoryId: 'comp-cat-03-inductors-transformers',
    lessonNumber: 5,
    title: 'Complete Magnetic & Transformer Mathematics: All 20 Engineering Design Calculations',
    subtitle:
      'Step-by-step derivations, formulas, assumptions, and worked calculations across all 20 magnetic topics: L, X_L, E_L, N, Φ, B, H, l_g, ΔI_L, I_pk, I_rms, P_cu, P_core, I_sat, turns ratio, I_s/I_p, VA, η, L_leak, and coupled inductors',
    estimatedMinutes: 40,
    difficulty: 'Advanced',
    deviceClassificationsCovered: ['linear-fixed-passive', 'nonlinear-dependent-passive'],
    canonicalSectionNumbers: [4, 8, 9, 10],
    learningObjectives: [
      'Execute all 20 core magnetic and transformer engineering calculations with full unit consistency and explicit physical assumptions.',
      'Identify where closed-form analytical equations are exact vs. where manufacturer core data (A_L vs. DC bias, Steinmetz P_v curves, Dowell proximity curves) is required.',
      'Calculate coupled-inductor mutual inductance M = k√(L₁L₂), leakage inductance L_leak = L_p(1 - k²), and reflected voltages.',
    ],
    prerequisiteLessonIds: ['comp-ind-lesson-04'],
    nextLessonId: 'comp-ind-lesson-06',
    tags: [
      'magnetic calculations',
      'air gap calculation',
      'turns calculation',
      'flux density calculation',
      'coupled inductor math',
      'leakage inductance calculation',
      'transformer VA rating',
      'copper loss calculation',
    ],
    sections: [
      {
        id: 'ind-l05-sec-01',
        heading: '1. Summary of Calculations 1–10: Field Quantities, Reluctance, Air Gaps & Inductor Currents',
        bodyParagraphs: [
          'Every magnetic component design follows a Coupled Electromagnetic Workflow linking circuit voltages/currents (V, I, f, D) to internal field quantities (Φ, B, H, ℛ, l_g):',
          '(1) Inductance: L = N·Φ / I = N² / ℛ = A_L·N² (and for an ideal long air solenoid, L = µ₀N²A/l with the finite-length factor K_w — the Wheeler-form approximation to the Nagaoka coefficient). (2) Inductive Reactance: X_L = 2πfL [Ω], valid for sinusoidal AC well below f_SRF. (3) Magnetic Energy: E_L = ½LI² [Joules]. (4) Coil Turns: From known A_L: N = √(L / A_L); from Faraday’s volt-second limit to prevent saturation: N_min = (V_on · t_on(max)) / (ΔB_max · A_e) or from peak energy storage: N_min = (L · I_pk) / (B_max · A_e). (5) Magnetic Flux: Φ = B · A_e = (L · I) / N [Wb].',
          '(6) Flux Density: Peak flux density B_pk = (L · I_pk) / (N · A_e) [Tesla] must stay below B_sat(100°C), while AC flux swing ΔB = (V_on · D) / (f_s · N · A_e) = (L · ΔI_L) / (N · A_e) drives core loss. (7) Magnetic Field Intensity: H = (N · I) / l_e [A/m] in an ungapped homogeneous core, or H_gap = B / µ₀ in an air gap. (8) Air-Gap Design: Total gap length required to achieve inductance L with N turns on a core of area A_e is l_g = (µ₀ · N² · A_e / L) - (l_e / µ_r) ≈ (µ₀ · L · I_pk²) / (B_max² · A_e); in practice, fringing flux increases A_gap, so engineers verify the final turn count against the manufacturer’s pre-gapped A_L datasheet value. (9) Inductor Current Ripple: ΔI_L = (V_on · D) / (L · f_s) [A]. (10) Peak Inductor Current: I_pk = I_DC + ΔI_L / 2 [A].',
        ],
      },
      {
        id: 'ind-l05-sec-02',
        heading: '2. Summary of Calculations 11–20: RMS Current, Losses, Saturation & Transformer/Coupled Magnetics',
        bodyParagraphs: [
          '(11) RMS Current of a DC + Triangular Ripple Waveform: By Parseval’s orthogonal decomposition, I_rms = √(I_DC² + ΔI_L² / 12) [A]. Notice that even a 40% peak-to-peak ripple ratio (ΔI_L = 0.4·I_DC) increases total RMS current by only 0.66% above I_DC—however, the AC ripple component I_AC,rms = ΔI_L / √12 encounters the much higher high-frequency AC resistance R_AC! (12) Copper Losses: P_cu = I_DC² · R_DC(T) + I_AC,rms² · R_AC(f, T) [Watts], where R_AC / R_DC = F_R depends on skin depth δ and layer proximity.',
          '(13) Core Losses: P_core = V_e · P_v(f, ΔB/2, T) [Watts], where P_v is read from manufacturer Steinmetz curves at the converter’s switching frequency and half peak-to-peak flux swing B_ac = ΔB / 2. (14) Inductor Saturation Margin: Evaluated both by current margin [(I_sat - I_pk)/I_sat] × 100% and flux margin [(B_sat,100°C - B_pk)/B_sat,100°C] × 100% (targeting ≥20% margin under worst-case high-line, overload, and 100°C core temperature).',
          '(15) Transformer Turns Ratio: n = N_p / N_s = V_p / V_s. (16) Transformer Current: I_p = I_s / (n · η) + I_m (phasor sum with magnetising current I_m). (17) Transformer VA Rating: S = V_s,rms · I_s,rms [VA]; for bridge-rectifier capacitor-input loads with power factor PF ≈ 0.6, required transformer VA is S ≈ 1.6 × P_DC! (18) Transformer Efficiency: η = P_out / (P_out + P_core + P_cu). (19) Leakage Inductance: L_leak,p = L_p · (1 - k²), storing uncoupled energy E_leak = ½ · L_leak,p · I_pk² per cycle that must be dissipated in a snubber/clamp. (20) Coupled-Inductor Behaviour: v₁ = L₁(di₁/dt) ± M(di₂/dt) and v₂ = ±M(di₁/dt) + L₂(di₂/dt), where M = k√(L₁L₂). Sign rule for the ± mutual terms: the + sign applies when BOTH winding reference currents enter their DOTTED terminals (or both leave them); if one current enters a dotted terminal while the other leaves its dotted terminal, the mutual term takes the − sign. (Lesson 4 states the matching dot VOLTAGE rule; this is the current-reference rule that fixes the sign here.) For tightly coupled 1:1 SEPIC/Ćuk inductors on a shared core, winding inductance is halved compared to two separate inductors for the same ripple current!',
        ],
        engineeringCallout: {
          type: 'design-rule',
          title: 'Where Practical Design Requires Manufacturer Core Data Beyond Closed-Form Equations',
          text: 'Closed-form equations accurately predict volt-seconds, ΔI_L, I_pk, I_rms, and 1D reluctance. However, three effects ALWAYS require manufacturer empirical curves or 2D/3D FEA: (1) Powder-core incremental permeability roll-off µ_Δ(H_DC) under DC bias (Fitzgerald/Magnetics/Micrometals polynomial curves); (2) Non-sinusoidal PWM core loss density P_v(f, ΔB, T); and (3) Multi-layer winding AC resistance F_R and gap-fringing eddy losses.',
        },
      },
    ],
    equations: [
      {
        id: 'eq-ind-05-airgap-turns',
        title: 'Gapped Inductor Design Equations (Turns N, Flux Density B_pk & Gap Length l_g)',
        latex: 'N_{\\min} = \\frac{L \\, I_{\\text{pk}}}{B_{\\max} \\, A_e}, \\qquad B_{\\text{pk}} = \\frac{L \\, I_{\\text{pk}}}{N \\, A_e}, \\qquad l_g = \\frac{\\mu_0 \\, N^2 \\, A_e}{L} - \\frac{l_e}{\\mu_r} \\approx \\frac{\\mu_0 \\, L \\, I_{\\text{pk}}^2}{B_{\\max}^2 \\, A_e}',
        plainText: 'N_min = (L * I_pk) / (B_max * A_e); l_g = (mu_0 * N^2 * A_e / L) - (l_e / mu_r)',
        variables: [
          { symbol: 'N_{\\min}', name: 'Minimum Turns to Prevent Saturation', unit: 'turns', description: 'Minimum integer turns so B_pk ≤ B_max at peak current I_pk' },
          { symbol: 'B_{\\max}', name: 'Maximum Allowable Flux Density', unit: 'T', description: 'Typically 0.28–0.32 T for MnZn ferrite at 100°C' },
          { symbol: 'l_g', name: 'Total Air-Gap Length', unit: 'm', description: 'Total series air gap required across the magnetic flux path' },
        ],
        engineeringNotes:
          'If you gap an E-core using a plastic shim of thickness s between the outer and center legs (unground center leg), remember that magnetic flux crosses the shim TWICE per loop (once in the center leg and once in the outer legs), so total magnetic air gap is l_g = 2s!',
        operatingAssumptions: [
          'Neglects gap fringing factor F_fringe (reduce N by √F_fringe or adjust l_g on bench using an LCR meter).',
        ],
        linkedCalculatorId: 'calc-ind-08-flux-density',
      },
      {
        id: 'eq-ind-05-coupled-leakage',
        title: 'Coupled Inductor Mutual Inductance, Coupling Coefficient & Leakage Energy',
        latex: 'M = k\\sqrt{L_1 L_2}, \\qquad L_{\\text{leak},1} = L_1(1 - k^2), \\qquad P_{\\text{snubber}} = \\frac{1}{2} L_{\\text{leak},1} I_{\\text{pk}}^2 f_s \\left(\\frac{V_{\\text{clamp}}}{V_{\\text{clamp}} - V_{\\text{RO}}}\\right)',
        plainText: 'M = k * sqrt(L1 * L2); L_leak1 = L1 * (1 - k^2)',
        variables: [
          { symbol: 'M', name: 'Mutual Inductance', unit: 'H', description: 'Shared flux linkage per unit current between windings 1 and 2' },
          { symbol: 'k', name: 'Coupling Coefficient', unit: '0 to 1', description: 'Fraction of total magnetic flux linking both windings (typically 0.97–0.995 in SMPS)' },
          { symbol: 'L_{\\text{leak},1}', name: 'Primary Leakage Inductance', unit: 'H', description: 'Uncoupled primary inductance measured with secondary shorted' },
          { symbol: 'P_{\\text{snubber}}', name: 'RCD Clamp Power Dissipation', unit: 'W', description: 'Power dissipated in a flyback primary RCD clamp resistor' },
        ],
        engineeringNotes:
          'Even k = 0.985 leaves 1 - k² = 3% of primary inductance as uncoupled leakage inductance! In a 100 kHz flyback with L_p = 400 µH (L_leak = 12 µH) and I_pk = 2.5 A, leakage energy alone is 3.75 W!',
        operatingAssumptions: [
          'Linear core region.',
        ],
        linkedCalculatorId: 'calc-ind-02-inductor-energy',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-ind-05-complete-gapped-inductor',
        title: 'Worked Calculation 5: Complete Design of a 100 µH, 6 A_pk Gapped Ferrite Inductor (Turns, Air Gap, ΔB & Leakage Check)',
        scenario:
          'Design a L = 100 µH inductor carrying I_DC = 5.0 A with ΔI_L = 2.0 A (so I_pk = 6.0 A) at f_s = 100 kHz on an ETD39 MnZn ferrite core (A_e = 125 mm², l_e = 92.2 mm, µ_r = 2,200, B_sat(100°C) = 0.38 T). Limit B_max to 0.30 T. Calculate: (a) minimum turns N, (b) required discrete air gap l_g, (c) AC flux swing ΔB and RMS current I_rms, and (d) the leakage check: leakage inductance L_leak and its per-cycle energy if this winding is used as the primary of a coupled pair with coupling coefficient k = 0.985 (the typical value quoted in eq-ind-05).',
        givenParameters: [
          { symbol: 'L', value: '100', unit: 'µH', description: 'Target inductance (1.0 × 10⁻⁴ H)' },
          { symbol: 'I_DC / ΔI_L / I_pk', value: '5.0 / 2.0 / 6.0', unit: 'A', description: 'DC average, p-p ripple, and peak current' },
          { symbol: 'A_e / l_e', value: '125 mm² / 92.2 mm', unit: '', description: 'ETD39 effective core area and path length' },
          { symbol: 'B_max', value: '0.30', unit: 'T', description: 'Design peak flux density limit (21% margin below 0.38 T)' },
        ],
        targetQuantity: 'N, l_g (mm), ΔB (mT), I_rms (A), and L_leak (µH) with per-cycle leakage energy E_leak (µJ)',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate minimum integer turns N to keep B_pk ≤ 0.30 T',
            formulaLatex: 'N = \\left\\lceil \\frac{L \\cdot I_{\\text{pk}}}{B_{\\max} \\cdot A_e} \\right\\rceil',
            substitutionLatex: 'N = \\left\\lceil \\frac{100\\times 10^{-6}\\text{ H} \\times 6.0\\text{ A}}{0.30\\text{ T} \\times 125\\times 10^{-6}\\text{ m}^2} \\right\\rceil = \\lceil 16.0 \\rceil = 16\\text{ turns}',
            result: 'N = 16 turns (B_pk = 0.300 T)',
            explanation: 'With 16 turns on A_e = 125 mm², 6.0 A peak current produces exactly 0.300 T peak flux density.',
          },
          {
            stepNumber: 2,
            label: 'Calculate required discrete center-leg air gap l_g',
            formulaLatex: 'l_g = \\frac{\\mu_0 \\, N^2 \\, A_e}{L} - \\frac{l_e}{\\mu_r}',
            substitutionLatex: 'l_g = \\frac{4\\pi\\times 10^{-7} \\times 16^2 \\times 125\\times 10^{-6}}{100\\times 10^{-6}} - \\frac{0.0922}{2200} = 0.4021\\text{ mm} - 0.0419\\text{ mm} = 0.360\\text{ mm}',
            result: 'l_g = 0.36 mm (90.6% of total reluctance is in the air gap)',
            explanation: 'A 0.36 mm center-leg air gap (or standard ETD39 pre-gapped A_L = 390 nH/N² core) sets L = 100 µH.',
          },
          {
            stepNumber: 3,
            label: 'Calculate AC flux swing ΔB and total RMS current I_rms',
            formulaLatex: '\\Delta B = \\frac{L \\cdot \\Delta I_L}{N \\cdot A_e}, \\qquad I_{\\text{rms}} = \\sqrt{I_{\\text{DC}}^2 + \\frac{\\Delta I_L^2}{12}}',
            substitutionLatex: '\\Delta B = \\frac{100\\times 10^{-6} \\times 2.0}{16 \\times 125\\times 10^{-6}} = 0.100\\text{ T} \\text{ (}B_{\\text{ac}} = \\pm 50\\text{ mT)}, \\quad I_{\\text{rms}} = \\sqrt{25 + \\frac{4}{12}} = 5.033\\text{ A}',
            result: 'ΔB = 100 mT_pp (B_ac = 50 mT), I_rms = 5.033 A',
            explanation: 'The low ±50 mT AC swing keeps 100 kHz ferrite core loss well under 0.6 W.',
          },
          {
            stepNumber: 4,
            label: 'Leakage check: L_leak and per-cycle leakage energy at k = 0.985',
            formulaLatex: 'L_{\\text{leak}} = L(1 - k^2), \\qquad E_{\\text{leak}} = \\frac{1}{2} L_{\\text{leak}} I_{\\text{pk}}^2, \\qquad P_{\\text{leak}} = E_{\\text{leak}} \\cdot f_s',
            substitutionLatex: 'L_{\\text{leak}} = 100\\text{ }\\mu\\text{H} \\times (1 - 0.985^2) = 100 \\times 0.029775 = 2.98\\text{ }\\mu\\text{H}, \\quad E_{\\text{leak}} = \\frac{1}{2} \\times 2.98\\times 10^{-6} \\times 6.0^2 = 53.6\\text{ }\\mu\\text{J}, \\quad P_{\\text{leak}} = 53.6\\text{ }\\mu\\text{J} \\times 100\\text{ kHz} = 5.36\\text{ W}',
            result: 'L_leak = 2.98 µH (≈3.0 µH), E_leak = 53.6 µJ per cycle, P_leak = 5.36 W at 100 kHz if fully dissipated each cycle',
            explanation: 'Even at k = 0.985, 1 − k² = 2.98% of the inductance is uncoupled leakage. That leakage energy does not transfer to a secondary winding — in a coupled application (e.g. a flyback primary) it must be absorbed by the RCD clamp/snubber sized in Lesson 14, which is why this check belongs in every coupled design, not as an afterthought.',
          },
        ],
        finalAnswer: 'N = 16 turns, Air Gap l_g = 0.36 mm, B_pk = 0.30 T, ΔB = 100 mT_pp, I_rms = 5.03 A, L_leak = 2.98 µH at k = 0.985 (E_leak = 53.6 µJ/cycle)',
        engineeringConclusion:
          'When prototyping with plastic shims between two ungapped E-core halves, remember to use a shim thickness s = l_g / 2 = 0.18 mm because flux crosses both the center leg and outer leg gaps.',
      },
    ],
    diagramIds: ['diag-ind-02-magnetic-flux-path-reluctance', 'diag-ind-10-core-air-gap-fringing'],
    calculatorIds: [
      'calc-ind-07-peak-rms-current',
      'calc-ind-08-flux-density',
      'calc-ind-14-copper-loss',
      'calc-ind-15-saturation-margin',
    ],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: [
      'Gapped A_L Value vs. Gap Length (l_g)',
      'Coupling Coefficient k & Short-Circuit Leakage Inductance L_leak',
      'Transformer Apparent Power Rating (VA) vs. DC Output Watts',
    ],
    commonMistakes: [
      'Forgetting that placing a spacer shim of thickness s between two ungapped E-core halves creates a total magnetic air gap of l_g = 2s (flux crosses the gap twice per revolution).',
      'Sizing a 50/60 Hz mains transformer VA rating equal to DC load watts (e.g., picking a 50 VA transformer for a 50 W bridge-rectifier DC supply, which overheats because rectifier PF ≈ 0.6 requires ~80 VA).',
    ],
    benchMeasurementTips: [
      'Verify the coupling coefficient k of any custom transformer by measuring open-circuit primary inductance L_p and shorted-secondary leakage inductance L_leak, then computing k = √(1 - L_leak / L_p).',
    ],
    mentorPromptSuggestions: [
      'Walk me through designing a 1:1 coupled inductor for a 12 V to 12 V SEPIC converter and explain why a coupled core cuts the required inductance in half.',
      'Why does a full-wave bridge rectifier with a reservoir capacitor draw a power factor of only ~0.6 from a 50 Hz transformer secondary?',
    ],
  },

  // ==========================================================================
  // LESSON 6: PART 7 — BUCK AND BOOST CONVERTER MAGNETICS (PRIORITY SECTION)
  // ==========================================================================
  {
    id: 'comp-ind-lesson-06',
    chapterId: 'comp-ch-03-inductors-transformers',
    categoryId: 'comp-cat-03-inductors-transformers',
    lessonNumber: 6,
    title: 'Buck and Boost Converter Magnetics: ON/OFF States, CCM, DCM, Ripple & Saturation',
    subtitle:
      'Priority SMPS Section: Complete volt-second derivations for Buck (V_out = D·V_in, ΔI_L = (V_in-V_out)D/(Lf_s)) and Boost (V_out = V_in/(1-D)), CCM vs. DCM boundaries, peak/RMS currents, saturation failure, and non-ideal loss limits',
    estimatedMinutes: 42,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['linear-fixed-passive', 'nonlinear-dependent-passive'],
    canonicalSectionNumbers: [4, 6, 8, 9, 11, 12],
    learningObjectives: [
      'Trace the exact inductor voltage polarity and current loops during the ON state and OFF state of both Buck and Boost converters.',
      'Derive V_out = D·V_in and ΔI_L = (V_in - V_out)D/(L·f_s) for a CCM Buck converter, and V_out = V_in/(1-D) and ΔI_L = V_in·D/(L·f_s) for a CCM Boost converter using Inductor Volt-Second Balance.',
      'Calculate critical boundary current I_crit, distinguish Continuous Conduction Mode (CCM), Boundary Conduction Mode (BCM), and Discontinuous Conduction Mode (DCM), and explain why V_out rises above the ideal CCM formula in DCM.',
      'Explain why Boost inductor average current equals I_in = I_out/(1-D) rather than I_out, and why parasitic DCR limits practical boost ratios.',
    ],
    prerequisiteLessonIds: ['comp-ind-lesson-05'],
    nextLessonId: 'comp-ind-lesson-07',
    tags: [
      'buck converter inductor',
      'boost converter inductor',
      'volt second balance',
      'continuous conduction mode CCM',
      'discontinuous conduction mode DCM',
      'boundary conduction mode BCM',
      'inductor ripple current',
      'inductor saturation',
    ],
    sections: [
      {
        id: 'ind-l06-sec-01',
        heading: '1. Buck Converter Magnetics: ON State, OFF State, Volt-Second Derivation & CCM/DCM/BCM',
        bodyParagraphs: [
          'In a step-down (Buck) converter, the power inductor L sits in series between the switching node V_sw and the output capacitor C_out / load R_load. Its job is to absorb the high-voltage rectangular pulses at V_sw, store energy in its magnetic field during the switch ON time, and deliver a smooth, continuous current to the output across both switching intervals.',
          'ON State (0 < t < D·T_s, High-Side MOSFET ON, Catch Diode OFF): The switching node is pulled to V_sw ≈ V_in. The left terminal of L is at V_in and the right terminal is at V_out, so the inductor experiences a constant positive voltage V_L(on) = V_in - V_out > 0 (dotted/input side positive). By V_L = L(di_L/dt), inductor current ramps UP linearly with positive slope di_L/dt = (V_in - V_out) / L, simultaneously supplying load current I_out and storing additional magnetic energy ΔE = ½L(I_pk² - I_valley²) in the core.',
          'OFF State (D·T_s < t < T_s, High-Side MOSFET OFF, Catch Diode / Synchronous Low-Side FET ON): When the high-side MOSFET opens, inductor current continuity i_L(0⁺) = i_L(0⁻) forces V_sw to swing negative until the freewheeling diode (or synchronous low-side MOSFET) turns ON, clamping V_sw ≈ 0 V (or -V_F for a diode). Now the left terminal of L is at 0 V while the right terminal remains at +V_out! Thus, inductor voltage reverses polarity: V_L(off) = -V_out < 0 (output side positive). Current continues flowing in the SAME forward direction into the load, ramping DOWN linearly with slope di_L/dt = -V_out / L as the collapsing magnetic field releases its stored energy.',
          'Steady-State Volt-Second Balance Derivation: In periodic steady state, net change in inductor current over one switching period T_s = 1/f_s must be zero, so positive volt-seconds during t_on = D·T_s must equal negative volt-seconds during t_off = (1 - D)·T_s: (V_in - V_out)·D·T_s = V_out·(1 - D)·T_s. Expanding gives V_in·D - V_out·D = V_out - V_out·D, which simplifies immediately to the ideal CCM Buck equation: V_out = D · V_in. Substituting t_on = D / f_s into ΔI_L = (V_L(on) · t_on) / L yields the Buck Inductor Ripple Current Equation: ΔI_L = [(V_in - V_out) · D] / (L · f_s).',
          'CCM, BCM, and DCM: Because average inductor current in a Buck converter equals load current (I_L,avg = I_out), the peak current is I_pk = I_out + ΔI_L/2 and the valley current is I_valley = I_out - ΔI_L/2. As long as load current I_out > ΔI_L/2 (the critical boundary current I_crit = ΔI_L/2), I_valley > 0 A and inductor current never reaches zero—this is Continuous Conduction Mode (CCM). At I_out = ΔI_L/2, valley current just touches zero at the end of every cycle—Boundary Conduction Mode (BCM). When load current drops below I_crit (light load with a diode rectifier), inductor current hits 0 A before T_s ends and stays at zero for the rest of the cycle—Discontinuous Conduction Mode (DCM), where V_out rises unless the controller reduces duty cycle D.',
        ],
      },
      {
        id: 'ind-l06-sec-02',
        heading: '2. Boost Converter Magnetics: Energy Storage, Input Current Multiplication & Saturation Risk',
        bodyParagraphs: [
          'In a step-up (Boost) converter, the inductor L is connected directly in series with the DC input supply V_in, ahead of the low-side MOSFET switch Q₁ and high-side boost diode D₁. Consequently, average inductor current is the INPUT current I_in, NOT the output current I_out!',
          'ON State (0 < t < D·T_s, Low-Side MOSFET ON, Boost Diode OFF): The MOSFET shorts the right terminal of L to ground (0 V), while the boost diode is reverse-biased by V_out (so the output capacitor C_out supplies the load alone). The entire input voltage appears across the inductor: V_L(on) = +V_in. Inductor current ramps UP with slope di_L/dt = V_in / L, accumulating peak-to-peak ripple ΔI_L = (V_in · D) / (L · f_s) and storing magnetic energy ½L·I_pk² in the core.',
          'OFF State (D·T_s < t < T_s, Low-Side MOSFET OFF, Boost Diode ON): When the MOSFET opens, inductor current continuity forces the switch node voltage V_sw to rise above V_in until it forward-biases the boost diode at V_sw = V_out + V_F. Now the inductor voltage is reversed: V_L(off) = V_in - V_out < 0 (since V_out > V_in). The inductor acts in series with the input source V_in like a "magnetic battery," pushing current I_L through the diode into C_out and the load while ramping down with slope (V_in - V_out)/L.',
          'Steady-State Volt-Second Balance & Input Current Multiplication: Equating ON and OFF volt-seconds gives V_in·D·T_s = (V_out - V_in)·(1 - D)·T_s, which yields the ideal CCM Boost equation: V_out = V_in / (1 - D). By power conservation P_in = P_out / η, average inductor current is I_L,avg = I_in = I_out / [(1 - D)·η], and peak inductor current is I_pk = I_out / [(1 - D)·η] + (V_in·D)/(2·L·f_s).',
        ],
        engineeringCallout: {
          type: 'safety-warning',
          title: 'Why Practical Boost Converters Fail Above D ≈ 0.80 & Common Boost Saturation Trap',
          text: 'Two critical traps destroy amateur boost converters: (1) Sizing the inductor for I_out instead of I_in: A 3.3 V → 12 V boost converter delivering I_out = 2.0 A at η = 88% has D = 72.5% and an average inductor current of I_L,avg = 2.0 / (0.275 × 0.88) = 8.26 A (plus ripple, I_pk ≈ 9.5 A)! Choosing a 3 A inductor causes instant saturation. (2) Parasitic Loss Collapse: In a real boost converter with inductor resistance R_L, the voltage ratio is V_out/V_in = [1/(1-D)] / [1 + R_L / ((1-D)²·R_load)]. As D approaches 1, the (1-D)² term in the denominator causes I²R_L losses to explode, so V_out actually COLLAPSES toward 0 V instead of rising to infinity!',
        },
      },
      {
        id: 'ind-l06-sec-03',
        heading: '3. What Happens When a Buck or Boost Inductor Saturates',
        bodyParagraphs: [
          'During normal CCM operation, inductor current is a clean triangle wave with constant slope di/dt = V_L / L. If load current rises, input voltage spikes, or ambient temperature heats the ferrite core above 100°C (lowering B_sat), peak flux density B_pk = L·I_pk/(N·A_e) crosses the core’s saturation knee.',
          'Once B_pk > B_sat, the incremental inductance L_inc = dλ/di collapses by 70%–95% within a fraction of a microsecond. Because di/dt = V_L / L_inc, a 10× collapse in L_inc causes the current ramp slope to shoot upward 10× faster—forming the classic nonlinear upward "shark-fin hook" on an oscilloscope current probe. If the PWM controller does not have fast cycle-by-cycle peak current-mode limiting (or if its blanking time / propagation delay is >100 ns), current races to 20 A–50 A in under 500 ns, destroying the MOSFET by overcurrent/thermal failure and overheating the core.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-ind-06-buck-ccm',
        title: 'Ideal CCM Buck Converter Duty Cycle, Ripple Current & Critical Inductance',
        latex: 'D = \\frac{V_{\\text{out}}}{V_{\\text{in}}}, \\qquad \\Delta I_L = \\frac{(V_{\\text{in}} - V_{\\text{out}})\\,D}{L \\, f_s}, \\qquad I_{\\text{pk}} = I_{\\text{out}} + \\frac{\\Delta I_L}{2}, \\qquad L_{\\text{crit}} = \\frac{(V_{\\text{in}} - V_{\\text{out}})\\,D}{2 \\, I_{\\text{out,min}} \\, f_s}',
        plainText: 'D = V_out / V_in; DeltaI_L = (V_in - V_out) * D / (L * f_s)',
        variables: [
          { symbol: 'D', name: 'Duty Cycle', unit: '0 to 1', description: 'Ratio of high-side switch ON time t_on to period T_s' },
          { symbol: '\\Delta I_L', name: 'Peak-to-Peak Inductor Ripple Current', unit: 'A', description: 'Current swing I_pk - I_valley over each switching cycle' },
          { symbol: 'f_s', name: 'Switching Frequency', unit: 'Hz', description: 'PWM switching frequency (1 / T_s)' },
          { symbol: 'L_{\\text{crit}}', name: 'Critical CCM Boundary Inductance', unit: 'H', description: 'Minimum inductance to maintain CCM at minimum load I_out,min' },
        ],
        engineeringNotes:
          'Standard engineering practice targets a ripple ratio r = ΔI_L / I_out(max) between 0.20 and 0.40 (30% is the universal optimum balancing inductor physical size against AC core loss and output capacitor ripple).',
        operatingAssumptions: [
          'Continuous Conduction Mode (I_out > ΔI_L / 2) and small parasitic voltage drops (I·DCR, I·R_DS(on), V_F ≪ V_out).',
        ],
        linkedCalculatorId: 'calc-ind-04-buck-inductance',
      },
      {
        id: 'eq-ind-06-boost-ccm',
        title: 'Ideal & Practical Loss-Limited CCM Boost Converter Equations',
        latex: '\\frac{V_{\\text{out}}}{V_{\\text{in}}} = \\frac{1}{1 - D}\\text{ (ideal)}, \\qquad \\Delta I_L = \\frac{V_{\\text{in}}\\,D}{L\\,f_s}, \\qquad I_{L,\\text{avg}} = \\frac{I_{\\text{out}}}{(1 - D)\\,\\eta}, \\qquad \\left.\\frac{V_{\\text{out}}}{V_{\\text{in}}}\\right|_{\\text{real}} = \\frac{1}{1 - D} \\cdot \\frac{1}{1 + \\frac{R_L}{(1 - D)^2 R_{\\text{load}}}}',
        plainText: 'V_out = V_in / (1 - D); DeltaI_L = (V_in * D) / (L * f_s); I_L_avg = I_out / ((1 - D) * eta)',
        variables: [
          { symbol: 'I_{L,\\text{avg}}', name: 'Average Boost Inductor Current', unit: 'A', description: 'Equals DC input current I_in = I_out / [(1-D)η]' },
          { symbol: 'R_L', name: 'Inductor Winding Resistance (DCR)', unit: 'Ω', description: 'Parasitic series resistance of boost inductor' },
          { symbol: 'R_{\\text{load}}', name: 'Output Load Resistance', unit: 'Ω', description: 'V_out / I_out' },
        ],
        engineeringNotes:
          'Notice how R_L is multiplied by 1/(1-D)² in the loss denominator: at D = 0.80, 1/(1-D)² = 25, so a mere 0.2 Ω inductor DCR looks like 5.0 Ω of effective loss resistance!',
        operatingAssumptions: [
          'Continuous Conduction Mode (CCM).',
        ],
        linkedCalculatorId: 'calc-ind-05-boost-inductance',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-ind-06-buck-boost-design',
        title: 'Worked Calculation 6: Side-by-Side Buck (24 V → 5 V, 3 A) and Boost (5 V → 12 V, 1.5 A) Inductor Sizing',
        scenario:
          'Calculate the required inductance L (for a 30% ripple ratio r = 0.30), peak current I_pk, RMS current I_rms, and minimum recommended saturation rating I_sat(min) = 1.25 × I_pk for: (Part A) a 24 V → 5 V, 3.0 A Buck converter at f_s = 300 kHz; and (Part B) a 5 V → 12 V, 1.5 A Boost converter at f_s = 400 kHz (assuming η = 90%).',
        givenParameters: [
          { symbol: 'Buck', value: '24 V → 5 V @ 3.0 A, 300 kHz', unit: '', description: 'Step-down specification' },
          { symbol: 'Boost', value: '5 V → 12 V @ 1.5 A, 400 kHz', unit: '', description: 'Step-up specification (η = 90%)' },
          { symbol: 'r', value: '0.30', unit: '30%', description: 'Target inductor ripple ratio ΔI_L / I_L,avg' },
        ],
        targetQuantity: 'L_buck, I_pk(buck), L_boost, and I_pk(boost)',
        steps: [
          {
            stepNumber: 1,
            label: 'Part A — Buck Converter (24 V → 5 V, 3.0 A, 300 kHz)',
            formulaLatex: 'D = \\frac{V_{\\text{out}}}{V_{\\text{in}}}, \\quad \\Delta I_L = 0.3 I_{\\text{out}}, \\quad L_{\\text{buck}} = \\frac{(V_{\\text{in}} - V_{\\text{out}})D}{\\Delta I_L f_s}, \\quad I_{\\text{pk}} = I_{\\text{out}} + \\frac{\\Delta I_L}{2}',
            substitutionLatex: 'D = \\frac{5}{24} = 0.2083, \\quad \\Delta I_L = 0.90\\text{ A}, \\quad L_{\\text{buck}} = \\frac{19 \\times 0.2083}{0.90 \\times 300\\times 10^3} = 14.66\\text{ }\\mu\\text{H}, \\quad I_{\\text{pk}} = 3.45\\text{ A}',
            result: 'Buck: Select standard L = 15 µH, I_pk = 3.45 A, I_rms = 3.01 A, require I_sat ≥ 4.3 A',
            explanation: 'In a Buck converter, average inductor current is simply I_out = 3.0 A.',
          },
          {
            stepNumber: 2,
            label: 'Part B — Boost Converter (5 V → 12 V, 1.5 A, 400 kHz, η = 90%)',
            formulaLatex: 'D = 1 - \\frac{V_{\\text{in}}}{V_{\\text{out}}}, \\quad I_{L,\\text{avg}} = \\frac{I_{\\text{out}}}{(1-D)\\eta}, \\quad \\Delta I_L = 0.3 I_{L,\\text{avg}}, \\quad L_{\\text{boost}} = \\frac{V_{\\text{in}} D}{\\Delta I_L f_s}',
            substitutionLatex: 'D = 1 - \\frac{5}{12} = 0.5833, \\quad I_{L,\\text{avg}} = \\frac{1.5}{0.4167 \\times 0.90} = 4.00\\text{ A}, \\quad \\Delta I_L = 1.20\\text{ A}, \\quad L_{\\text{boost}} = \\frac{5 \\times 0.5833}{1.20 \\times 400\\times 10^3} = 6.08\\text{ }\\mu\\text{H}',
            result: 'Boost: Select standard L = 6.8 µH, I_L,avg = 4.00 A, I_pk = 4.60 A, require I_sat ≥ 5.75 A',
            explanation: 'Even though output current is only 1.5 A, the Boost inductor carries 4.00 A average and 4.60 A peak!',
          },
        ],
        finalAnswer: 'Buck (24V→5V, 3A): L = 15 µH, I_pk = 3.45 A (I_sat ≥ 4.3 A) | Boost (5V→12V, 1.5A): L = 6.8 µH, I_pk = 4.60 A (I_sat ≥ 5.8 A)',
        engineeringConclusion:
          'Always compute Boost inductor current at MINIMUM input voltage V_in(min), where duty cycle D and input current I_L,avg reach their worst-case maximum.',
      },
    ],
    diagramIds: [
      'diag-ind-05-buck-converter-current-paths',
      'diag-ind-06-boost-converter-current-paths',
      'diag-ind-11-inductor-saturation-waveform',
      'diag-ind-12-ccm-dcm-ripple-waveforms',
    ],
    calculatorIds: [
      'calc-ind-04-buck-inductance',
      'calc-ind-05-boost-inductance',
      'calc-ind-06-inductor-ripple-current',
      'calc-ind-07-peak-rms-current',
    ],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: [
      'Saturation Current (I_sat at 20%/30% inductance drop)',
      'Temperature Rise RMS Current (I_rms for ΔT = 40°C)',
      'DC Resistance (DCR max at 25°C)',
    ],
    commonMistakes: [
      'Sizing a Buck inductor at nominal V_in instead of maximum V_in(max) (where ΔI_L and I_pk are highest in a Buck converter).',
      'Sizing a Boost inductor at nominal V_in instead of minimum V_in(min) (where D and I_L,avg = I_out/(1-D) are highest in a Boost converter).',
      'Confusing output capacitor ripple current in a Buck converter (smooth triangular ΔI_L) with output capacitor ripple current in a Boost converter (pulsating rectangular diode current pulses of amplitude I_pk!).',
    ],
    benchMeasurementTips: [
      'To measure inductor current on a PCB without a $2,000 Hall-effect current probe, temporarily lift one pad of the SMD inductor, insert a 50 mm loop of heavy AWG 18 wire for an AC/DC clamp probe, or place a 0.1 Ω 1% 1W current-sense resistor in series on the low-voltage output side of a Buck inductor.',
    ],
    mentorPromptSuggestions: [
      'Why does maximum inductor peak current occur at V_in(max) in a Buck converter, but at V_in(min) in a Boost converter?',
      'Explain why a non-synchronous Buck converter’s output voltage V_out rises toward V_in when the load is disconnected and the converter enters deep DCM.',
    ],
  },

  // ==========================================================================
  // LESSON 7: PART 8 — PRACTICAL SMPS MAGNETICS DESIGN (8 TOPOLOGIES + MAINS SAFETY)
  // ==========================================================================
  {
    id: 'comp-ind-lesson-07',
    chapterId: 'comp-ch-03-inductors-transformers',
    categoryId: 'comp-cat-03-inductors-transformers',
    lessonNumber: 7,
    title: 'Practical SMPS Magnetics Design: Flyback, Forward, Bridge, PFC & Gate-Drive Topologies',
    subtitle:
      'Designing magnetics for Flyback, Forward, Push-Pull, Half-Bridge, Full-Bridge, PFC & Gate-Drive circuits: switching frequency, flux swing ΔB, Area-Product A_p, Litz/TIW wire, IEC 62368-1 creepage/clearance, EMI shield windings, and Mains Safety',
    estimatedMinutes: 42,
    difficulty: 'Professional',
    deviceClassificationsCovered: ['linear-fixed-passive', 'nonlinear-dependent-passive'],
    canonicalSectionNumbers: [3, 4, 6, 8, 9, 11, 14],
    learningObjectives: [
      'Compare the magnetic excitation (unidirectional 1st-quadrant B–H vs. bidirectional 1st/3rd-quadrant B–H) across Flyback, Forward, Push-Pull, Half-Bridge, Full-Bridge, and Active PFC converters.',
      'Execute the complete SMPS transformer design workflow: Area-Product core selection (A_p = A_e · A_w), Faraday primary turns N_p, air-gap sizing, skin/proximity wire sizing, and thermal verification.',
      'Apply IEC 62368-1 / IEC 61558 reinforced safety isolation rules: margin tape, Triple-Insulated Wire (TIW), primary-to-secondary creepage/clearance (>6.4 mm–8.0 mm), and copper Faraday EMI shields.',
    ],
    prerequisiteLessonIds: ['comp-ind-lesson-06'],
    nextLessonId: 'comp-ind-lesson-08',
    tags: [
      'smps transformer design',
      'flyback magnetics',
      'forward converter reset',
      'push pull flux walking',
      'half bridge dc blocking',
      'full bridge transformer',
      'pfc boost inductor',
      'gate drive transformer',
      'creepage and clearance',
      'triple insulated wire TIW',
    ],
    sections: [
      {
        id: 'ind-l07-sec-01',
        heading: '1. Magnetic Operation Across All 8 SMPS Topologies',
        bodyParagraphs: [
          '1. Flyback Converter Magnetics (5 W to 120 W): Uses a gapped coupled inductor operating in the first quadrant of the B–H curve. Energy ½L_p·I_pk² is stored in the air gap during t_on and delivered to the secondary during t_off. Simple (no separate output inductor needed), ideal for multiple isolated outputs, but high peak-to-average current stress and requires interleaved windings to keep leakage inductance L_leak < 1.5%–2% of L_p.',
          '2. Forward Converter Magnetics (50 W to 300 W): Uses an UNGAPPED true transformer for instantaneous energy transfer during t_on, followed by a gapped output filter inductor L_out. Because voltage is applied in only one direction during t_on, a Forward transformer MUST have an explicit core-reset mechanism during t_off (a tertiary reset winding with diode to V_in, an RCD/active clamp, or a Two-Switch Forward bridge) so magnetising flux Φ_m returns to zero before the next cycle; otherwise, flux ratchets up into hard saturation within 3–5 cycles!',
          '3. Push-Pull, 4. Half-Bridge & 5. Full-Bridge Transformers (200 W to >5 kW): Bilateral topologies that drive the transformer core symmetrically in both the positive (+B_max) and negative (-B_max) quadrants of the B–H loop, doubling usable flux swing ΔB = 2·B_max and halving core size! Crucial topological hazard: In a voltage-mode Push-Pull or Full-Bridge converter, even a 1% asymmetry in switch ON-time or MOSFET R_DS(on) creates a net DC volt-second imbalance that causes the core flux to "walk" (staircase saturation) toward one rail. Engineers prevent flux walking by using Peak Current-Mode Control (which equalizes peak currents cycle-by-cycle) or, in a Half-Bridge / Full-Bridge, placing a film DC-blocking capacitor (e.g. 1 µF–4.7 µF polypropylene) in series with the primary winding.',
          '6. Active PFC Boost Inductors (75 W to >3 kW): Shapes the rectified 100/120 Hz mains current envelope into a sinusoid while boosting to 385–400 VDC. Requires a core with high saturation flux density and smooth soft saturation (Sendust/Kool Mµ, High-Flux, or multi-gapped ferrite) capable of surviving 100/120 Hz peak current envelopes and initial mains turn-on inrush (bypassed by a parallel diode around L_PFC).',
          '7. Isolated DC-DC (LLC Resonant & Phase-Shifted Full-Bridge): LLC resonant transformers intentionally integrate a controlled resonant leakage inductance L_r (via a sectioned bobbin or magnetic shunt) alongside magnetising inductance L_m to achieve Zero-Voltage Switching (ZVS) of the primary MOSFETs and Zero-Current Switching (ZCS) of the secondary rectifiers.',
          '8. Gate-Drive Transformers (GDT): Isolate PWM gate pulses (10 V–15 V) from the controller to high-side switches. Sized by Volt-Microsecond product ET = V_gate · t_on(max) ≤ ΔB_max · N_p · A_e, and coupled via a series DC-blocking/restoration capacitor so the core resets across wide duty-cycle variations.',
        ],
        engineeringCallout: {
          type: 'safety-warning',
          title: 'ADVANCED & POTENTIALLY LETHAL HAZARD: Mains-Connected SMPS Design',
          text: 'Mains-connected Flyback, Forward, PFC, and Bridge converters operate directly on rectified 120 VAC / 230 VAC mains (170 V to 400 V DC bus referenced to live AC mains) with lethal stored energy and lethal shock potential. Mains SMPS construction, probing, and testing must ONLY be performed by trained engineers using an isolated AC power source, differential high-voltage oscilloscope probes, and certified safety insulation. Beginners must restrict all hands-on experiments to isolated SELV (< 24 V DC) circuits.',
        },
      },
      {
        id: 'ind-l07-sec-02',
        heading: '2. Step-by-Step SMPS Magnetic Design Methodology & Safety Insulation (Creepage, Clearance & EMI)',
        bodyParagraphs: [
          'Step 1 — Core Selection via Area-Product (A_p) or Core Geometry (K_g): A core’s power handling capability is governed by the product of its magnetic cross-sectional area A_e (which carries flux Φ) and its winding window area A_w (which carries copper turns I): A_p = A_e · A_w = [P_tot · 10⁴ / (K_f · K_u · f_s · B_max · J)] [cm⁴], where K_u ≈ 0.25–0.40 is the window copper fill factor (lower for safety-isolated bobbins with margin tape) and J ≈ 3.5–5.0 A/mm² is current density.',
          'Step 2 — Primary Turns Calculation from Faraday’s Law: To guarantee the core never saturates at minimum input voltage V_in(min) and maximum duty cycle D_max: N_p = ⌈(V_in(min) · D_max) / (f_s · ΔB_max · A_e)⌉. Secondary turns follow from N_s = N_p · (V_out + V_F) · (1 - D_max) / (V_in(min) · D_max) for a Flyback, or N_s = N_p · (V_out + V_F) / (V_in(min) · D_max) for a Forward/Buck-derived converter.',
          'Step 3 — Winding Interleaving, Creepage/Clearance & EMI Shielding: To minimize leakage inductance L_leak and proximity copper loss, engineers split the primary winding into two halves (P1 → Secondary → P2 "sandwich interleaving"), cutting leakage inductance and proximity loss by 4×! For mains-isolated transformers (IEC 62368-1 / IEC 61558 reinforced insulation), primary and secondary wires must meet ≥ 6.4 mm to 8.0 mm Creepage (surface distance along insulation) and Clearance (shortest air path). This is achieved either by placing 3–4 mm non-conductive Margin Tape at both ends of each bobbin layer with 3 layers of polyester/polyimide Mylar tape between windings, OR by winding the secondary with UL/IEC-certified Triple-Insulated Wire (TIW, e.g. Furukawa TEX-E), which eliminates margin tape and dramatically improves coupling! Finally, a 1-turn copper foil Faraday shield (insulated at the overlap so it NEVER forms a shorted turn!) connected to Primary DC-Ground diverts dV/dt switching displacement current back to the primary rather than into the secondary ground.',
        ],
      },
    ],
    equations: [
      {
        id: 'eq-ind-07-smps-turns-ap',
        title: 'SMPS Faraday Minimum Primary Turns & Core Area-Product (A_p) Equation',
        latex: 'N_{p,\\min} = \\left\\lceil \\frac{V_{\\text{in,min}} \\cdot t_{\\text{on,max}}}{\\Delta B_{\\max} \\cdot A_e} \\right\\rceil = \\left\\lceil \\frac{V_{\\text{in,min}} \\cdot D_{\\max}}{f_s \\cdot \\Delta B_{\\max} \\cdot A_e} \\right\\rceil, \\qquad A_p = A_e A_w = \\left(\\frac{L \\, I_{\\text{pk}} \\, I_{\\text{rms}}}{K_u \\, B_{\\max} \\, J}\\right)\\times 10^4\\text{ [cm}^4\\text{]}',
        plainText: 'N_p_min = ceil((V_in_min * D_max) / (f_s * DeltaB_max * A_e)); A_p = A_e * A_w',
        variables: [
          { symbol: 'N_{p,\\min}', name: 'Minimum Primary Turns', unit: 'turns', description: 'Turns required to limit flux swing to ΔB_max' },
          { symbol: 'D_{\\max}', name: 'Maximum Duty Cycle', unit: '0 to 1', description: 'Worst-case duty cycle at V_in(min) (typically ≤ 0.45–0.48 for single-switch Flyback/Forward)' },
          { symbol: 'A_p', name: 'Core Area Product', unit: 'cm⁴', description: 'Product of magnetic core area A_e (cm²) and bobbin window area A_w (cm²)' },
          { symbol: 'K_u', name: 'Window Utilization Factor', unit: '0.2 to 0.5', description: 'Fraction of bobbin window occupied by bare copper cross-section' },
        ],
        engineeringNotes:
          'When adding a copper foil Faraday EMI shield inside a transformer, ALWAYS insulate the overlapping ends of the foil with Kapton tape so it forms an open-ended electrostatic screen—if the foil ends touch, it forms a 1-turn shorted secondary that will instantly destroy the converter! FORM IDENTIFICATION: the A_p expression printed in this equation block, A_p = (L · I_pk · I_rms / (K_u · B_max · J)) × 10⁴, is the INDUCTOR area-product form (it is built from a specified inductance L and its peak/RMS currents — use it to size a core for an energy-storing inductor or coupled inductor). It is NOT the transformer area-product form, A_p = [P_tot · 10⁴ / (K_f · K_u · f_s · B_max · J)], which is built from total throughput power P_tot and waveform factor K_f and is the form stated in §2 Step 1 of this lesson — use that one when sizing a true transformer core, where no single L · I_pk product defines the design.',
        operatingAssumptions: [
          'Rectangular switch voltage waveform during t_on.',
        ],
        linkedCalculatorId: 'calc-ind-08-flux-density',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-ind-07-flyback-transformer-design',
        title: 'Worked Calculation 7: Complete 65 kHz Isolated Flyback Transformer Turns & Air-Gap Design',
        scenario:
          'Design an isolated 36 W (12 V @ 3.0 A) DCM/CCM Flyback transformer operating from a wide-range DC bus (V_in,min = 100 VDC to V_in,max = 375 VDC) at f_s = 65 kHz on an RM10/I ferrite core (A_e = 98.0 mm², B_max = 0.28 T at 100°C). Target reflected voltage V_RO = 90 V (so D_max = V_RO / (V_in,min + V_RO) = 0.474), primary inductance L_p = 420 µH, and peak primary current I_pk = 1.45 A. Calculate N_p, N_s (with Schottky diode drop V_F = 0.5 V), and peak flux density B_pk.',
        givenParameters: [
          { symbol: 'V_in,min', value: '100', unit: 'VDC', description: 'Minimum rectified DC bus voltage' },
          { symbol: 'V_out / V_F', value: '12.0 / 0.5', unit: 'V', description: 'Output voltage and secondary rectifier forward drop' },
          { symbol: 'V_RO', value: '90', unit: 'V', description: 'Reflected output voltage (N_p/N_s)·(V_out + V_F)' },
          { symbol: 'L_p / I_pk', value: '420 µH / 1.45 A', unit: '', description: 'Primary magnetising inductance and peak current' },
          { symbol: 'A_e / B_max', value: '98.0 mm² / 0.28 T', unit: '', description: 'RM10 core area and max flux density limit' },
        ],
        targetQuantity: 'Turns ratio n, N_p, N_s, and actual B_pk',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate primary-to-secondary turns ratio n from reflected voltage V_RO',
            formulaLatex: 'n = \\frac{N_p}{N_s} = \\frac{V_{\\text{RO}}}{V_{\\text{out}} + V_F}',
            substitutionLatex: 'n = \\frac{90\\text{ V}}{12.0\\text{ V} + 0.5\\text{ V}} = 7.20',
            result: 'n = 7.20:1',
            explanation: 'A 7.2:1 turns ratio reflects 12.5 V on the secondary to 90 V on the primary during MOSFET turn-off.',
          },
          {
            stepNumber: 2,
            label: 'Calculate minimum primary turns N_p to prevent saturation at I_pk = 1.45 A',
            formulaLatex: 'N_{p,\\min} = \\left\\lceil \\frac{L_p \\cdot I_{\\text{pk}}}{B_{\\max} \\cdot A_e} \\right\\rceil',
            substitutionLatex: 'N_{p,\\min} = \\left\\lceil \\frac{420\\times 10^{-6}\\text{ H} \\times 1.45\\text{ A}}{0.28\\text{ T} \\times 98.0\\times 10^{-6}\\text{ m}^2} \\right\\rceil = \\lceil 22.19 \\rceil = 23\\text{ turns}',
            result: 'N_p(min) = 23 turns',
            explanation: 'To make N_s an exact integer with n ≈ 7.2, choose N_s = 4 turns → N_p = round(7.2 × 4) = 29 turns.',
          },
          {
            stepNumber: 3,
            label: 'Verify actual B_pk with N_p = 29 turns and N_s = 4 turns',
            formulaLatex: 'B_{\\text{pk}} = \\frac{L_p \\cdot I_{\\text{pk}}}{N_p \\cdot A_e}',
            substitutionLatex: 'B_{\\text{pk}} = \\frac{420\\times 10^{-6} \\times 1.45}{29 \\times 98.0\\times 10^{-6}} = 0.2143\\text{ T}',
            result: 'N_p = 29 turns, N_s = 4 turns (n = 7.25:1), B_pk = 0.214 T (< 0.28 T limit)',
            explanation: 'Selecting N_p = 29 turns and N_s = 4 turns provides a comfortable 23.5% margin below the 0.28 T limit.',
          },
        ],
        finalAnswer: 'N_p = 29 turns, N_s = 4 turns (n = 7.25:1), B_pk = 0.214 T',
        engineeringConclusion:
          'Split the 29-turn primary into two interleaved sections (15 turns inner P1 → 3 layers Mylar tape → 4 turns TIW secondary → 3 layers Mylar tape → 14 turns outer P2) to minimize leakage inductance.',
      },
    ],
    diagramIds: [
      'diag-ind-07-flyback-coupled-inductor',
      'diag-ind-08-transformer-equivalent-circuit',
      'diag-ind-09-transformer-dot-convention',
    ],
    calculatorIds: [
      'calc-ind-08-flux-density',
      'calc-ind-09-transformer-turns-ratio',
      'calc-ind-14-copper-loss',
      'calc-ind-15-saturation-margin',
    ],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: [
      'Creepage & Clearance Distance (mm per IEC 62368-1)',
      'Primary-to-Secondary Hipot Dielectric Strength (3000–4000 VAC)',
      'Core Area-Product A_p (cm⁴) & Window Utilization Factor K_u',
    ],
    commonMistakes: [
      'Allowing the ends of a 1-turn copper foil Faraday shield inside an SMPS transformer to touch and solder together—forming a shorted secondary turn that blows the primary MOSFET on the first pulse.',
      'Designing a single-switch Forward converter transformer without a core-reset winding or active clamp.',
      'Driving a Full-Bridge or Push-Pull transformer with voltage-mode control and no series DC-blocking capacitor, leading to flux-walking saturation.',
    ],
    benchMeasurementTips: [
      'When bringing up a newly wound SMPS transformer for the first time, ALWAYS power the primary DC bus from a current-limited isolated DC bench supply at 24 V–48 V (overriding UVLO if needed) and inspect the primary current ramp and drain ringing on an oscilloscope before applying full bus voltage.',
    ],
    mentorPromptSuggestions: [
      'Explain how P1-Secondary-P2 sandwich interleaving reduces transformer leakage inductance and proximity copper loss by a factor of 4.',
      'Why does a single-switch Forward converter with a 1:1 reset winding have a hard theoretical maximum duty cycle limit of D < 50%?',
    ],
  },

  // ==========================================================================
  // LESSON 8: PART 2A — POWER ELECTRONICS & SWITCHING CONVERTER APPLICATIONS (1–20)
  // ==========================================================================
  {
    id: 'comp-ind-lesson-08',
    chapterId: 'comp-ch-03-inductors-transformers',
    categoryId: 'comp-cat-03-inductors-transformers',
    lessonNumber: 8,
    title: 'Power Electronics & Switching Converter Applications Catalogue (Applications 1–20)',
    subtitle:
      'Complete engineering analysis of Applications 1–20: Buck, Boost, Buck-Boost, Flyback, Forward, Push-Pull, Half/Full-Bridge, SEPIC, Ćuk, PFC, ripple control, EMI filters, DCR/CT current sensing, coupled magnetics, and interleaved phases',
    estimatedMinutes: 36,
    difficulty: 'Intermediate',
    deviceClassificationsCovered: ['linear-fixed-passive', 'nonlinear-dependent-passive'],
    canonicalSectionNumbers: [6, 8, 11, 12],
    learningObjectives: [
      'For each of the 20 power electronics applications, explain what the inductor/transformer does, why it is required, where it is connected, and what happens if it is removed or mis-sized.',
      'Compare non-isolated converter inductors (Buck, Boost, Inverting Buck-Boost, SEPIC, Ćuk) against isolated converter magnetics (Flyback, Forward, Push-Pull, Half-Bridge, Full-Bridge).',
      'Design lossless inductor DCR current-sense networks (R_s·C_s = L / DCR) and multiphase interleaved inductor banks.',
    ],
    prerequisiteLessonIds: ['comp-ind-lesson-07'],
    nextLessonId: 'comp-ind-lesson-09',
    tags: [
      'sepic converter inductor',
      'cuk converter inductor',
      'pfc boost inductor',
      'dcr current sensing',
      'interleaved buck phases',
      'input emi filter damping',
      'coupled inductor',
    ],
    sections: [
      {
        id: 'ind-l08-sec-01',
        heading: '1. Non-Isolated & Isolated Converter Magnetics (Applications 1–11)',
        bodyParagraphs: [
          'Applications 1–3 (Buck, Boost, and Inverting/4-Switch Buck-Boost Energy Storage): In a Buck converter (#1), series inductor L integrates chopped V_sw pulses into a smooth output current; in a Boost converter (#2), input inductor L stores energy during t_on and acts in series with V_in during t_off to step voltage up; in an Inverting Buck-Boost (#3), grounded inductor L stores energy from V_in during t_on and discharges into a negative output rail V_out = -V_in·D/(1-D) during t_off. Removing any of these inductors shorts the switch directly across the input or output capacitors, causing immediate catastrophic overcurrent failure. If L is too small, ΔI_L is huge, causing core saturation, high RMS losses, and early DCM entry; if L is too large, transient load-step response slows down (slew rate di/dt = V/L is sluggish) and right-half-plane zero (RHPZ) frequency f_RHPZ = R_load·(1-D)²/(2πL) in Boost/Buck-Boost converters drops dangerously low, destabilizing the feedback loop!',
          'Applications 4–8 (Flyback, Forward, Push-Pull, Half-Bridge, Full-Bridge Magnetics): Flyback (#4) uses a gapped coupled inductor for combined isolation and energy storage; Forward (#5), Push-Pull (#6), Half-Bridge (#7), and Full-Bridge (#8) use ungapped isolation transformers paired with gapped output filter inductors. Removing the output inductor in a Forward or Bridge converter causes massive capacitive charging current spikes on the secondary diodes and destroys voltage regulation.',
          'Applications 9–11 (SEPIC, Ćuk & Active PFC Boost): Both SEPIC (#9, non-inverting step-up/down) and Ćuk (#10, inverting with continuous non-pulsating input AND output currents!) use two inductors L₁ and L₂ separated by an AC coupling capacitor. Winding L₁ and L₂ on a shared coupled core cuts the required inductance in half and enables "zero-ripple current steering." Active PFC Boost (#11) places a high-saturation Sendust/powder choke between the mains bridge rectifier and the 400 V boost switch to force input current to follow the sinusoidal mains voltage.',
        ],
      },
      {
        id: 'ind-l08-sec-02',
        heading: '2. Ripple Control, Input/Output EMI Filtering, DCR Sensing & Multiphase Interleaving (Applications 12–20)',
        bodyParagraphs: [
          'Applications 12–15 & 17–19 (Output Ripple Control, Input/Output EMI Filtering, Energy Transfer, Coupled Inductors & Saturation Prevention): An input LC EMI filter (#13) placed ahead of a buck converter stops pulsating input switch current from radiating back onto the supply bus—however, the output impedance of the input filter Z_out(f) MUST be damped below the negative input impedance |Z_in| = V_in² / P_out of the regulated DC-DC converter (Middlebrook’s stability criterion), otherwise the converter oscillates wildly! Output second-stage LC Pi-filters (#14) attenuate switching ripple to < 1 mVpp for precision analog/RF rails.',
          'Application 16 (Lossless Inductor DCR Current-Mode Sensing): Instead of wasting I²R power in a discrete series sense resistor, high-current CPU/GPU buck controllers place a parallel RC network (R_s in series with C_s) directly across the power inductor terminals. When the RC time constant is matched to the inductor’s L/DCR time constant (R_s · C_s = L / DCR), the voltage across capacitor C_s is an exact, frequency-independent replica of the voltage across the inductor’s internal copper resistance: V_Cs(s) = I_L(s) · DCR!',
          'Application 20 (Interleaved Multiphase Converter Inductors): High-current VRM supplies (e.g., 12 V → 1.0 V at 120 A for a processor) split the converter into N = 4 or 8 parallel phases clocked at 360°/N phase shifts, each with its own inductor. The phase ripple currents cancel at the output capacitor node, multiplying effective ripple frequency by N and allowing smaller, faster inductors with superior transient response.',
        ],
        engineeringCallout: {
          type: 'design-rule',
          title: 'Lossless Inductor DCR Current-Sense Time-Constant Matching Rule',
          text: 'For lossless inductor DCR sensing, match R_s · C_s = L / DCR. If R_s · C_s < L / DCR, the sensed waveform exhibits an exaggerated AC peak (over-reporting peak current and tripping overcurrent protection prematurely during load transients). Because copper DCR has a +3930 ppm/°C temperature coefficient, high-precision controllers place an NTC thermistor in parallel with the sense network to temperature-compensate DCR drift.',
        },
      },
    ],
    equations: [
      {
        id: 'eq-ind-08-dcr-sense-rhpz',
        title: 'Lossless DCR Current Sensing Match & Boost Right-Half-Plane Zero (RHPZ)',
        latex: '\\tau_{\\text{sense}} = R_s C_s = \\frac{L}{\\text{DCR}} \\implies v_{C_s}(t) = i_L(t) \\cdot \\text{DCR}, \\qquad f_{\\text{RHPZ,boost}} = \\frac{R_{\\text{load}}(1 - D)^2}{2\\pi L}',
        plainText: 'R_s * C_s = L / DCR; f_RHPZ = (R_load * (1 - D)^2) / (2 * pi * L)',
        variables: [
          { symbol: 'R_s, C_s', name: 'DCR Sense Filter Resistor & Capacitor', unit: 'Ω, F', description: 'RC network wired in parallel across the power inductor' },
          { symbol: 'f_{\\text{RHPZ,boost}}', name: 'Boost Right-Half-Plane Zero Frequency', unit: 'Hz', description: 'Frequency above which a boost converter’s control-to-output phase drops by 90° while gain rises' },
        ],
        engineeringNotes:
          'In any CCM Boost, Buck-Boost, or Flyback converter, the feedback loop crossover frequency f_c MUST be set below f_RHPZ / 4. Making L too large lowers f_RHPZ and makes the converter impossible to stabilize at high bandwidth!',
        operatingAssumptions: [
          'Continuous Conduction Mode (CCM) operation.',
        ],
        linkedCalculatorId: 'calc-ind-05-boost-inductance',
      },
    ],
    workedCalculations: [
      {
        id: 'wc-ind-08-dcr-sensing-network',
        title: 'Worked Calculation 8: Sizing a Lossless Inductor DCR Current-Sense Network for a 25 A Buck Converter',
        scenario:
          'A 1.0 µH shielded composite power inductor has DCR = 1.8 mΩ at 25°C and carries 25 A DC. Design a parallel R_s–C_s lossless current-sense network using C_s = 100 nF (X7R ceramic) and calculate the full-load DC sense voltage V_Cs and the power saved compared to a 2 mΩ discrete sense resistor.',
        givenParameters: [
          { symbol: 'L', value: '1.0', unit: 'µH', description: 'Inductor nominal inductance' },
          { symbol: 'DCR', value: '1.8', unit: 'mΩ', description: 'Inductor winding DC resistance' },
          { symbol: 'C_s', value: '100', unit: 'nF', description: 'Chosen sense capacitor' },
          { symbol: 'I_load', value: '25', unit: 'A', description: 'Full-load DC output current' },
        ],
        targetQuantity: 'R_s (kΩ), V_Cs (mV), and P_saved (W)',
        steps: [
          {
            stepNumber: 1,
            label: 'Calculate inductor time constant τ_L = L / DCR and matching R_s',
            formulaLatex: '\\tau_L = \\frac{L}{\\text{DCR}}, \\qquad R_s = \\frac{L}{\\text{DCR} \\cdot C_s}',
            substitutionLatex: '\\tau_L = \\frac{1.0\\times 10^{-6}\\text{ H}}{1.8\\times 10^{-3}\\text{ }\\Omega} = 555.6\\text{ }\\mu\\text{s} \\implies R_s = \\frac{555.6\\times 10^{-6}\\text{ s}}{100\\times 10^{-9}\\text{ F}} = 5,556\\text{ }\\Omega',
            result: 'Select standard E96 resistor R_s = 5.62 kΩ (1%)',
            explanation: 'Matching R_s·C_s = 556 µs cancels the (1 + sL/DCR) pole-zero pair.',
          },
          {
            stepNumber: 2,
            label: 'Calculate differential sense voltage V_Cs at 25 A and power saved',
            formulaLatex: 'V_{C_s} = I_{\\text{load}} \\cdot \\text{DCR}, \\qquad P_{\\text{saved}} = I_{\\text{load}}^2 R_{\\text{shunt}}',
            substitutionLatex: 'V_{C_s} = 25\\text{ A} \\times 1.8\\text{ m}\\Omega = 45.0\\text{ mV}, \\qquad P_{\\text{saved}} = 25^2 \\times 0.002 = 1.25\\text{ W}',
            result: 'V_Cs = 45.0 mV, Power Saved = 1.25 W',
            explanation: 'Eliminating a 2 mΩ discrete shunt saves 1.25 W of board heat and expensive Kelvin shunt footprint.',
          },
        ],
        finalAnswer: 'R_s = 5.62 kΩ, C_s = 100 nF, V_Cs = 45.0 mV at 25 A, Power Saved = 1.25 W',
        engineeringConclusion:
          'Route the V_Cs+ and V_Cs- traces as a tightly coupled differential Kelvin pair directly from the inductor pads to the controller IC.',
      },
    ],
    diagramIds: [
      'diag-ind-05-buck-converter-current-paths',
      'diag-ind-06-boost-converter-current-paths',
      'diag-ind-07-flyback-coupled-inductor',
    ],
    calculatorIds: [
      'calc-ind-04-buck-inductance',
      'calc-ind-05-boost-inductance',
      'calc-ind-07-peak-rms-current',
    ],
    linkedAppCalculatorFormulaIds: [],
    linkedWorkbenchPresetIds: [],
    datasheetFocusParameters: [
      'Inductance L vs. DC Bias Curve',
      'DCR Tolerance (±5% vs. ±10% for DCR current sensing)',
      'Core Loss at Operating Frequency',
    ],
    commonMistakes: [
      'Assuming "bigger inductance is always better" in a Boost or Buck-Boost converter—excessive L lowers the Right-Half-Plane Zero (f_RHPZ ∝ 1/L) and causes violent feedback loop oscillation.',
      'Placing an undamped high-Q LC input EMI filter ahead of a regulated buck converter, violating Middlebrook’s impedance criterion.',
    ],
    benchMeasurementTips: [
      'When tuning an input EMI filter, verify that peak output impedance of the filter is at least 6–10 dB below |Z_in| = V_in(min)² / P_in(max) across all frequencies.',
    ],
    mentorPromptSuggestions: [
      'Explain why a CCM Boost converter has a Right-Half-Plane Zero (RHPZ) physically—what happens to the output diode current in the first few cycles when duty cycle D suddenly increases?',
      'How does a 1:1 coupled inductor in a Ćuk or SEPIC converter achieve ripple current steering?',
    ],
  },
];
