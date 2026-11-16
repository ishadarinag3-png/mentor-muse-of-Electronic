/**
 * DEMO / LEGACY STATIC BOOK CONTENT
 * 
 * STRICT INTEGRITY DIRECTIVE:
 * This file contains synthetic/demo page descriptions used solely for legacy static mockups.
 * Under NO circumstances should this database be used as an authoritative textbook source
 * or passed into the ReaderAIContext / Book AI Grounding pipeline.
 * Real Book AI Grounding MUST exclusively extract text dynamically from the active PDF.js
 * canvas/document and/or the remote Gemini File Search store for the verified book.
 */

import { BookPageContent } from './types';

export const BOOK_PAGES_DATABASE: Record<string, Record<number, BookPageContent>> = {
  'practical-electronics-inventors': {
    24: {
      bookId: 'practical-electronics-inventors',
      pageNumber: 24,
      chapterTitle: 'Chapter 2: Theory of Electricity & DC Circuits',
      sectionTitle: '2.3 Ohm’s Law and Electrical Resistance',
      text: `Ohm’s law is the fundamental governing relationship in electrical engineering. It states that the current (I) flowing through an ideal conductor between two points is directly proportional to the potential difference (V) across the two points, and inversely proportional to the resistance (R) of the material.

In physical conductors, free conduction electrons accelerate under the electric field created by the applied voltage, repeatedly colliding with the crystal lattice ions. These microscopic inelastic collisions dissipate electrical potential energy as thermal lattice vibrations (heat), creating what we measure macroscopically as resistance.

For pure ohmic materials under isothermal conditions, the ratio V / I remains strictly constant across wide current ranges. However, in real-world engineering, temperature coefficients (e.g. positive tempco in copper wire or platinum RTDs) cause resistance to drift upwards as current heats the component.`,
      equations: [
        {
          id: 'ohms-law-eq1',
          latex: 'V = I \\times R',
          plain: 'V = I * R',
          description: "Ohm's Law: Voltage equals current multiplied by resistance",
          calculatorFormulaId: 'ohms_law_v'
        },
        {
          id: 'joule-heat-eq',
          latex: 'P = I^2 \\times R = \\frac{V^2}{R}',
          plain: 'P = I^2 * R = V^2 / R',
          description: "Joule Thermal Dissipation",
          calculatorFormulaId: 'power_i2r'
        }
      ],
      figures: [
        {
          id: 'fig-2-12',
          caption: 'Figure 2.12: Basic DC circuit with voltage source, current flow direction, and resistive load.',
          diagramType: 'SCHEMATIC',
          circuitId: 'dc-basic-circuit',
          asciiArt: `  +---[ + 5V Source ]---+
  |                     |
  |  --> I = 50 mA      |
  |                     |
  +-------[ 100 Ω ]-----+`
        }
      ],
      practicalTips: [
        'Always calculate expected power dissipation P = I²R and select a resistor with at least a 2× safety derating factor (e.g. use a 1/2W resistor if calculating 0.2W).',
        'Carbon film resistors have a negative tempco (-400 ppm/°C), while metal film resistors offer tighter 1% tolerances and low 50 ppm/°C drift.'
      ],
      keyTerms: ['Potential Difference', 'Ohmic Conductor', 'Lattice Scattering', 'Temperature Coefficient', 'Power Derating'],
      curriculumTopicId: 'dc-circuits'
    },
    28: {
      bookId: 'practical-electronics-inventors',
      pageNumber: 28,
      chapterTitle: 'Chapter 2: Theory of Electricity & DC Circuits',
      sectionTitle: '2.11 The Voltage Divider Rule',
      text: `A voltage divider is the simplest and most widespread sub-circuit in electronics. It consists of two series resistors connected across a DC voltage source. The output voltage tapped from the junction between R1 and R2 produces a fixed fraction of the total supply voltage.

The fundamental formula for an unloaded voltage divider is:
Vout = Vin * [ R2 / (R1 + R2) ]

Critical Warning: The "Loading Effect".
The classic equation assumes zero current is drawn from the Vout node. In physical circuits, connecting a finite load resistance (RL) in parallel with R2 creates an effective lower branch resistance of (R2 || RL). This pulls the actual output voltage down below the calculated open-circuit value. To maintain less than 1% voltage sag, the divider "stiffness" rule dictates that R2 must be less than 0.1 × RL, or the node must be buffered with a unity-gain operational amplifier follower.`,
      equations: [
        {
          id: 'vdiv-eq',
          latex: 'V_{out} = V_{in} \\times \\frac{R_2}{R_1 + R_2}',
          plain: 'Vout = Vin * (R2 / (R1 + R2))',
          description: 'Unloaded Voltage Divider Output',
          calculatorFormulaId: 'voltage_divider'
        }
      ],
      figures: [
        {
          id: 'fig-2-19',
          caption: 'Figure 2.19: Two-resistor voltage divider showing open-circuit tapping vs loaded condition.',
          diagramType: 'SCHEMATIC',
          circuitId: 'voltage-divider-circuit'
        }
      ],
      practicalTips: [
        'When choosing divider resistors for battery-powered sensors, use high values (e.g. 100 kΩ) to minimize quiescent current draw, but insert a CMOS buffer to prevent ADC sampling errors.',
        'Ensure the input impedance of your measurement DMM (typically 10 MΩ) does not load high-impedance voltage dividers.'
      ],
      keyTerms: ['Voltage Division', 'Quiescent Current', 'Loading Effect', 'Thevenin Resistance', 'Source Impedance'],
      curriculumTopicId: 'dc-circuits'
    },
    105: {
      bookId: 'practical-electronics-inventors',
      pageNumber: 105,
      chapterTitle: 'Chapter 3: Basic Electronic Components (R, C, L)',
      sectionTitle: '3.4 Capacitors and RC Charging Dynamics',
      text: `Capacitors store electrical energy in an electrostatic field between two conductive plates separated by a dielectric insulator. When a DC step voltage is applied across a series resistor-capacitor (RC) network, current initially rushes into the uncharged capacitor with maximum intensity, governed strictly by I(0+) = Vin / R.

As charge (Q = C × V) accumulates on the plates, an opposing internal electric field builds, and the charging rate asymptotically slows according to the exponential curve:
Vc(t) = Vin × [ 1 - e^(-t / RC) ]

The product τ = R × C is known as the RC Time Constant.
• At t = 1τ: The capacitor charges to 63.2% of Vin.
• At t = 2τ: 86.5% of Vin.
• At t = 3τ: 95.0% of Vin.
• At t = 5τ: 99.3% of Vin (considered fully charged for engineering purposes).`,
      equations: [
        {
          id: 'rc-tau-eq',
          latex: '\\tau = R \\times C',
          plain: 'tau = R * C',
          description: 'RC Time Constant (in seconds)',
          calculatorFormulaId: 'rc_time_constant'
        },
        {
          id: 'rc-charge-eq',
          latex: 'V_c(t) = V_{in} \\left(1 - e^{-t / (RC)}\\right)',
          plain: 'Vc(t) = Vin * (1 - exp(-t / (R*C)))',
          description: 'Transient Step-Response Charging Equation'
        }
      ],
      figures: [
        {
          id: 'fig-3-15',
          caption: 'Figure 3.15: Step-response charging curve of RC network across 5 time constants.',
          diagramType: 'GRAPH',
          circuitId: 'rc-timing-circuit'
        }
      ],
      practicalTips: [
        'Ceramic capacitors (X7R, X5R) suffer significant capacitance loss (up to 70%) when operated near their rated DC voltage bias. For precision timing, use C0G/NP0 ceramic or film capacitors.',
        'Electrolytic capacitors are polarized; connecting them with reverse polarity causes dielectric breakdown, severe gas expansion, and catastrophic venting.'
      ],
      keyTerms: ['Dielectric', 'Electrostatic Field', 'RC Time Constant', 'Transient Response', 'DC Bias Effect', 'ESR'],
      curriculumTopicId: 'rc-circuits'
    },
    168: {
      bookId: 'practical-electronics-inventors',
      pageNumber: 168,
      chapterTitle: 'Chapter 4: Semiconductors (Diodes, Transistors)',
      sectionTitle: '4.2 Diodes and LED Current Limiting',
      text: `Light Emitting Diodes (LEDs) are specialized semiconductor p-n junctions engineered to emit photons through spontaneous radiative electron-hole recombination when forward biased. Unlike linear resistors, diodes exhibit an exponential Shockley I-V curve. Once the threshold forward knee voltage (Vf) is reached, small voltage increments cause exponential surges in current.

Connecting an LED directly across a fixed voltage supply without current limiting results in instantaneous thermal runaway and junction destruction.

To ensure safe, continuous illumination at design current (Iled, typically 10 mA to 20 mA for standard 5mm indicator LEDs), a series current-limiting resistor is calculated:
R = (Vsupply - Vf) / Iled

Typical forward voltage drops by chemistry:
• Red / Amber: ~1.8V to 2.1V
• Yellow / Green: ~2.0V to 2.2V
• Blue / White / UV: ~3.0V to 3.4V`,
      equations: [
        {
          id: 'led-res-eq',
          latex: 'R = \\frac{V_{supply} - V_{f}}{I_{f}}',
          plain: 'R = (Vsupply - Vf) / If',
          description: 'LED Series Current-Limiting Resistor Calculation',
          calculatorFormulaId: 'led_resistor'
        }
      ],
      figures: [
        {
          id: 'fig-4-8',
          caption: 'Figure 4.8: LED driving circuit with series resistor and supply rail.',
          diagramType: 'SCHEMATIC',
          circuitId: 'led-resistor-circuit'
        }
      ],
      practicalTips: [
        'Modern high-efficiency LEDs are often blindingly bright at 20 mA; 2 mA to 5 mA is frequently sufficient for indicator lights while dramatically reducing power consumption in battery designs.',
        'Check the reverse breakdown voltage (V_R) of standard LEDs—it is often only 5V. Do not apply high reverse voltages without an antiparallel protection diode.'
      ],
      keyTerms: ['Radiative Recombination', 'Forward Voltage Vf', 'Knee Voltage', 'Thermal Runaway', 'Reverse Breakdown'],
      curriculumTopicId: 'diodes-leds'
    }
  },
  'art-of-electronics': {
    18: {
      bookId: 'art-of-electronics',
      pageNumber: 18,
      chapterTitle: 'Chapter 1: Foundations',
      sectionTitle: '1.4 RC Circuits: Low-Pass and High-Pass Filters',
      text: `By combining a resistor and a capacitor, we construct frequency-selective networks. The impedance of a capacitor drops inversely with frequency (Xc = 1 / 2πfC). At DC (f = 0), a capacitor is an open circuit; at infinite frequency, it behaves as an AC short circuit.

In a low-pass RC configuration (series resistor, shunt capacitor to ground), low frequencies pass unattenuated to the output, while high frequencies are progressively shunted to ground.

The cutoff frequency (or 3-dB breakpoint) occurs precisely where the capacitive reactance equals the resistor value (Xc = R):
fc = 1 / (2π × R × C)

At f = fc:
• The output amplitude is attenuated to 1 / √2 ≈ 70.7% (-3.01 dB) of input.
• The output phase angle lags the input by exactly 45°.
• For frequencies well above fc, the filter rolls off at a steep rate of -20 dB per decade (-6 dB per octave).`,
      equations: [
        {
          id: 'aoe-rc-fc',
          latex: 'f_c = \\frac{1}{2\\pi R C}',
          plain: 'fc = 1 / (2 * pi * R * C)',
          description: 'Single-Pole RC Filter Cutoff Frequency',
          calculatorFormulaId: 'rc_cutoff'
        }
      ],
      figures: [
        {
          id: 'fig-1-24',
          caption: 'Figure 1.24: Bode magnitude and phase response for first-order RC low-pass filter.',
          diagramType: 'GRAPH',
          circuitId: 'rc-filter-circuit'
        }
      ],
      practicalTips: [
        'Remember that passive RC filters lack buffering. If the subsequent stage has a low input impedance, it will distort the cutoff frequency and attenuate passband signals.',
        'Use the "10× Rule": Ensure source impedance is < 0.1 × R, and the downstream load impedance is > 10 × R.'
      ],
      keyTerms: ['Bode Plot', 'Half-Power Frequency', '3dB Point', 'Phase Lag', 'Roll-Off Rate', 'Decade/Octave'],
      curriculumTopicId: 'filters-resonance'
    },
    78: {
      bookId: 'art-of-electronics',
      pageNumber: 78,
      chapterTitle: 'Chapter 2: Bipolar Transistors',
      sectionTitle: '2.2 Transistor Switch and Active Biasing',
      text: `A Bipolar Junction Transistor (BJT) is a current-controlled current device. In an NPN transistor, injecting a small current into the forward-biased Base-Emitter junction (Vbe ≈ 0.65V to 0.7V) enables a much larger current to flow from Collector to Emitter.

In the active forward region (where Vce > 0.2V), the Collector current is governed by:
IC = β × IB  (or hFE × IB)

Key Transistor Operating Modes:
1. Cutoff: IB = 0, IC ≈ 0. The transistor acts as an open switch.
2. Active Linear Region: Vbe ≈ 0.7V, Vce > 0.2V, IC = β × IB. Used for analog amplification.
3. Saturation: Both junctions are forward biased. Vce falls to Vce(sat) ≈ 0.05V - 0.2V. IC is now limited by the external load circuit, and IC < β × IB. Used for saturated digital switching.

Design Rule for Saturated Switches:
Always design with an "overdrive ratio" (forced beta β_forced ≈ 10 to 20) rather than relying on the manufacturer's maximum specified β, ensuring solid saturation across temperature and manufacturing lots.`,
      equations: [
        {
          id: 'bjt-ic-eq',
          latex: 'I_C = \\beta \\times I_B',
          plain: 'IC = beta * IB',
          description: 'BJT Active Region Current Gain',
          calculatorFormulaId: 'bjt_collector_current'
        }
      ],
      figures: [
        {
          id: 'fig-2-6',
          caption: 'Figure 2.6: NPN BJT common-emitter switch showing base drive resistor and collector load.',
          diagramType: 'SCHEMATIC',
          circuitId: 'bjt-switch-circuit'
        }
      ],
      practicalTips: [
        'When driving inductive loads (relays, DC motors, solenoids) with a BJT or MOSFET switch, ALWAYS place a flyback diode antiparallel across the coil to suppress destructive inductive kickback spikes (V = L di/dt).',
        'Beta (hFE) varies widely between identical transistors (e.g. 100 to 300) and increases with temperature. Never design linear amplifier bias that relies on an exact beta value—use negative emitter degeneration feedback.'
      ],
      keyTerms: ['Forward Active', 'Saturation', 'Vce_sat', 'Forced Beta', 'Flyback Diode', 'Emitter Degeneration'],
      curriculumTopicId: 'bjt-transistors'
    }
  },
  'opamps-for-everyone': {
    42: {
      bookId: 'opamps-for-everyone',
      pageNumber: 42,
      chapterTitle: 'Chapter 3: Standard Op Amp Circuit Configurations',
      sectionTitle: '3.1 The Inverting and Non-Inverting Amplifier',
      text: `The operational amplifier is a high-gain DC-coupled differential voltage amplifier. In closed-loop negative feedback configurations, the op-amp operates under the two golden rules:
1. Virtual Short Rule: The op-amp output drives voltage back to force the differential input voltage to zero (V+ ≈ V-).
2. Infinite Input Impedance: Zero current enters either the inverting (-) or non-inverting (+) input pins (I+ = I- = 0).

Inverting Configuration:
The non-inverting terminal is tied to Ground (0V). Because V- = V+ = 0V, the inverting node acts as a "Virtual Ground".
Current from the input flows through Rin and must continue entirely through Rf:
I_in = Vin / Rin
Vout = -I_in × Rf = -Vin × (Rf / Rin)
Closed-Loop Gain: Av = -Rf / Rin

Non-Inverting Configuration:
Input is applied directly to the (+) terminal. The feedback divider taps Vout to the (-) terminal:
Closed-Loop Gain: Av = 1 + (Rf / Rin)
Vout = Vin × [ 1 + (Rf / Rin) ]`,
      equations: [
        {
          id: 'opamp-inv-eq',
          latex: 'V_{out} = -V_{in} \\times \\frac{R_f}{R_{in}}',
          plain: 'Vout = -Vin * (Rf / Rin)',
          description: 'Inverting Amplifier Closed-Loop Output Voltage',
          calculatorFormulaId: 'opamp_inverting'
        }
      ],
      figures: [
        {
          id: 'fig-3-2',
          caption: 'Figure 3.2: Inverting op-amp topology with virtual ground node at inverting input.',
          diagramType: 'SCHEMATIC',
          circuitId: 'opamp-inverting-circuit'
        }
      ],
      practicalTips: [
        'Always place a 0.1 µF ceramic bypass capacitor directly between each op-amp supply pin (V+ and V-) and ground within 5mm of the IC package to prevent high-frequency parasitic oscillation.',
        'Watch the Gain-Bandwidth Product (GBWP). If an op-amp has a GBWP of 10 MHz and you configure a gain of 100, your effective -3dB bandwidth is restricted to 100 kHz.'
      ],
      keyTerms: ['Virtual Ground', 'Negative Feedback', 'Golden Rules', 'Closed-Loop Gain', 'Gain-Bandwidth Product', 'Bypass Capacitors'],
      curriculumTopicId: 'opamps'
    }
  }
};

export function getBookPage(bookId: string, pageNumber: number): BookPageContent | null {
  const book = BOOK_PAGES_DATABASE[bookId];
  if (!book) return null;
  if (book[pageNumber]) return book[pageNumber];
  return null;
}

export function searchBooks(query: string, bookIdFilter?: string): { bookId: string; pageNumber: number; sectionTitle: string; snippet: string }[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];

  const results: { bookId: string; pageNumber: number; sectionTitle: string; snippet: string }[] = [];

  for (const bId in BOOK_PAGES_DATABASE) {
    if (bookIdFilter && bId !== bookIdFilter) continue;
    const pages = BOOK_PAGES_DATABASE[bId];
    for (const pNum in pages) {
      const page = pages[Number(pNum)];
      if (
        page.text.toLowerCase().includes(q) ||
        page.sectionTitle.toLowerCase().includes(q) ||
        page.keyTerms?.some(k => k.toLowerCase().includes(q))
      ) {
        // extract short snippet
        const idx = page.text.toLowerCase().indexOf(q);
        const start = Math.max(0, idx - 40);
        const end = Math.min(page.text.length, idx + 80);
        const snippet = (start > 0 ? '...' : '') + page.text.substring(start, end) + (end < page.text.length ? '...' : '');

        results.push({
          bookId: bId,
          pageNumber: page.pageNumber,
          sectionTitle: page.sectionTitle,
          snippet
        });
      }
    }
  }

  return results;
}
