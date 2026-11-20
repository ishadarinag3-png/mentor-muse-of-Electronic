/**
 * vivaData.ts — GAP-FILL PHASE 2B: Viva Q&A authoring.
 *
 * Short oral-examination question → model-answer pairs for the
 * "MCQ & Viva" tab, written in the Indian lab-viva style (short spoken
 * questions, crisp answers a student can say aloud in 1–3 sentences).
 *
 * GROUNDING RULE: every answer is written from the corresponding
 * chapter's own lessons in this app — their definitions, formulas,
 * worked-example values and misconception corrections — and where a
 * lesson's fact was corrected by the Content Authentication Audit, the
 * corrected value is used (e.g. CAT I 600 V transient = 2,500 V;
 * loaded-divider error for the 100 kΩ load = 4.76%). No number appears
 * here that does not appear in (or follow directly from) the chapter's
 * lessons.
 *
 * Sets are grouped through CANONICAL_CHAPTERS (the same chapterId
 * vocabulary the MCQ adapter's course sets use), in course order.
 * Counts are never stored — the UI derives them from this data.
 */
import type { CurriculumChapter } from '../curriculum/types';

export interface VivaQuestion {
  /** Stable unique id: `viva-<chapterId>-<nn>`. */
  id: string;
  /** Canonical chapter id (same vocabulary as the MCQ course sets). */
  chapterId: string;
  question: string;
  answer: string;
}

export interface VivaSet {
  id: string;
  chapterId: string;
  title: string;
  questions: VivaQuestion[];
}

export const VIVA_QUESTIONS: VivaQuestion[] = [
  // ─── Chapter 1: What is Electricity & Atomic Structure (ch-1-intro) ───
  {
    id: 'viva-ch-1-intro-01',
    chapterId: 'ch-1-intro',
    question: 'What is electric charge, and what is its unit?',
    answer:
      'Charge is the property of matter that makes it experience a force in an electromagnetic field. Its unit is the coulomb (C): 1 C is the charge carried by a current of 1 ampere in 1 second, so 1 C = 1 A·s.',
  },
  {
    id: 'viva-ch-1-intro-02',
    chapterId: 'ch-1-intro',
    question: 'How many electrons make one coulomb of charge?',
    answer:
      'About 6.24 × 10¹⁸ electrons. Charge is quantised as Q = n·e, and one electron carries e = 1.602 × 10⁻¹⁹ C, so 1 C needs roughly 6.24 × 10¹⁸ of them.',
  },
  {
    id: 'viva-ch-1-intro-03',
    chapterId: 'ch-1-intro',
    question: 'State Coulomb’s law.',
    answer:
      'The force between two point charges is directly proportional to the product of the charges and inversely proportional to the square of the distance between them, acting along the line joining them. Like charges repel and unlike charges attract.',
  },
  {
    id: 'viva-ch-1-intro-04',
    chapterId: 'ch-1-intro',
    question: 'If the distance between two charges is doubled, what happens to the force between them?',
    answer:
      'It falls to one quarter of its original value, because Coulomb’s law follows an inverse-square law — doubling r divides F by 2² = 4.',
  },
  {
    id: 'viva-ch-1-intro-05',
    chapterId: 'ch-1-intro',
    question: 'What is an electric field? Give its unit.',
    answer:
      'The electric field at a point is the force experienced per unit positive test charge placed there: E = F/q₀. It is measured in newtons per coulomb (N/C), equivalently volts per metre (V/m).',
  },
  {
    id: 'viva-ch-1-intro-06',
    chapterId: 'ch-1-intro',
    question: 'Why is copper such a good conductor?',
    answer:
      'Copper has a single valence electron (shell configuration 2, 8, 18, 1) that is loosely bound, giving it a huge free-carrier density of about 8.5 × 10²⁸ electrons per cubic metre that can move under a tiny applied field.',
  },
  {
    id: 'viva-ch-1-intro-07',
    chapterId: 'ch-1-intro',
    question: 'A battery has gone flat — has it run out of electrons?',
    answer:
      'No. The battery contains exactly the same number of electrons discharged as fresh. What is depleted is the chemical potential energy that was driving those electrons through the circuit.',
  },
  {
    id: 'viva-ch-1-intro-08',
    chapterId: 'ch-1-intro',
    question: 'What makes an insulator different from a conductor — and can an insulator ever conduct?',
    answer:
      'In an insulator all electrons are tightly bound, with resistivity above about 10¹² Ω·m and no free carriers. But every insulator has a dielectric breakdown field — about 3 kV/mm for air — beyond which it does conduct, destructively.',
  },
  {
    id: 'viva-ch-1-intro-09',
    chapterId: 'ch-1-intro',
    question: 'What is a hole in a semiconductor? Does anything physical move?',
    answer:
      'A hole is an empty state in a nearly filled valence band. The protons never move — they are locked in the crystal lattice. As neighbouring valence electrons hop into the vacancy, the empty state appears to move like a positive carrier.',
  },
  {
    id: 'viva-ch-1-intro-10',
    chapterId: 'ch-1-intro',
    question: 'How do a metal and a semiconductor respond differently to heating?',
    answer:
      'A metal’s resistance rises with temperature (positive coefficient — a 100 Ω copper element reaches about 123.6 Ω at 80 °C). A semiconductor’s resistance falls (negative coefficient), because heat generates many new charge carriers.',
  },
  {
    id: 'viva-ch-1-intro-11',
    chapterId: 'ch-1-intro',
    question: 'Why does a bird sitting on a 50,000 V transmission wire not get electrocuted?',
    answer:
      'Both its feet rest on the same conductor at practically the same potential, so the potential difference across its body is about 0 V. Current needs a potential difference — the absolute voltage alone does not drive current through the bird.',
  },

  // ─── Chapter 2: Core Electrical Quantities (ch-2-quantities) ───
  {
    id: 'viva-ch-2-quantities-01',
    chapterId: 'ch-2-quantities',
    question: 'Define electric current.',
    answer:
      'Current is the rate of flow of electric charge, i = dQ/dt, measured in amperes. For example, 15 C passing a point in 5 s is an average current of 3.00 A.',
  },
  {
    id: 'viva-ch-2-quantities-02',
    chapterId: 'ch-2-quantities',
    question: 'Electrons drift slower than 1 mm/s — so why does the lamp light the instant you close the switch?',
    answer:
      'The electrons themselves drift slowly (about 0.147 mm/s for 2 A in a 1 mm² copper wire), but the electromagnetic signal races along the wire near light speed — about 1.5 × 10⁸ m/s in a PCB dielectric — and sets the electrons everywhere moving almost at once.',
  },
  {
    id: 'viva-ch-2-quantities-03',
    chapterId: 'ch-2-quantities',
    question: 'What exactly is voltage?',
    answer:
      'Voltage is energy transferred per unit charge, V = W/Q, so 1 volt = 1 joule per coulomb. Moving 2 C with 24 J of work means a potential difference of 12 V.',
  },
  {
    id: 'viva-ch-2-quantities-04',
    chapterId: 'ch-2-quantities',
    question: 'Can a single point in a circuit “have a voltage” by itself?',
    answer:
      'No. Voltage is always a difference between two points: V_AB = V_A − V_B. Saying “node A is 5 V” is shorthand for 5 V between node A and the chosen reference, usually ground.',
  },
  {
    id: 'viva-ch-2-quantities-05',
    chapterId: 'ch-2-quantities',
    question: 'What is EMF? Is it really a force?',
    answer:
      'EMF is the energy per unit charge that a source converts from chemical, mechanical or other forms into electrical energy. Despite the name it is not a force — it is measured in volts, joules per coulomb.',
  },
  {
    id: 'viva-ch-2-quantities-06',
    chapterId: 'ch-2-quantities',
    question: 'Why does a car battery’s terminal voltage fall when the starter motor cranks?',
    answer:
      'Because of the battery’s internal resistance: the terminal voltage is V_T = EMF − I·R_int. With EMF 12.6 V, a 40 A draw and R_int = 0.05 Ω, the terminals sag to 10.6 V.',
  },
  {
    id: 'viva-ch-2-quantities-07',
    chapterId: 'ch-2-quantities',
    question: 'If you double the voltage across a resistor, what happens to the power it dissipates?',
    answer:
      'It quadruples. P = V²/R, and doubling V also doubles the current, so power rises by 2 × 2 = 4 times — power follows the square of voltage, not the voltage itself.',
  },
  {
    id: 'viva-ch-2-quantities-08',
    chapterId: 'ch-2-quantities',
    question: 'What is the difference between a kilowatt and a kilowatt-hour?',
    answer:
      'A kilowatt is power — the rate of energy flow at an instant. A kilowatt-hour is energy — the total work done: 1 kWh = 3.6 million joules. One is speed, the other is distance travelled.',
  },
  {
    id: 'viva-ch-2-quantities-09',
    chapterId: 'ch-2-quantities',
    question: 'Resistance and resistivity — what is the difference?',
    answer:
      'Resistivity ρ is an intrinsic material constant in Ω·m, independent of shape. Resistance is the property of a specific piece of material and depends on its geometry: R = ρL/A.',
  },
  {
    id: 'viva-ch-2-quantities-10',
    chapterId: 'ch-2-quantities',
    question: 'What is conductance, and what is its unit?',
    answer:
      'Conductance G is the reciprocal of resistance, G = 1/R = I/V — how easily current flows. Its SI unit is the siemens (S); a 50 Ω resistor has a conductance of 20 mS.',
  },
  {
    id: 'viva-ch-2-quantities-11',
    chapterId: 'ch-2-quantities',
    question: 'A 5 V load is connected to an adapter rated 5 V, 10 A. Will the load draw 10 A?',
    answer:
      'No — the load decides the current, not the adapter’s rating. A 50 Ω load on 5 V draws I = V/R = 0.10 A. The 10 A figure is only the maximum the adapter can supply safely.',
  },
  {
    id: 'viva-ch-2-quantities-12',
    chapterId: 'ch-2-quantities',
    question: 'Why must you be careful writing “1M” versus “1m” for resistance?',
    answer:
      'Capital M is mega (10⁶) and lowercase m is milli (10⁻³) — a factor of a billion apart. In SPICE both M and m are read as milli, so a megaohm must be typed as MEG or 1000k.',
  },

  // ─── Chapter 5: Ohm’s Law & Microscopic Resistance (ch-5-ohms-law) ───
  {
    id: 'viva-ch-5-ohms-law-01',
    chapterId: 'ch-5-ohms-law',
    question: 'State Ohm’s law, including its microscopic form.',
    answer:
      'For an ohmic material at constant temperature, V = I·R — voltage proportional to current. Microscopically the same law reads J = σE: current density is proportional to the applied electric field.',
  },
  {
    id: 'viva-ch-5-ohms-law-02',
    chapterId: 'ch-5-ohms-law',
    question: 'Is Ohm’s law a universal law of physics?',
    answer:
      'No. It is a constitutive relation that holds only for linear ohmic materials such as metals and resistors. Diodes, LEDs, transistors and neon bulbs are non-ohmic — their resistance changes with the applied voltage itself.',
  },
  {
    id: 'viva-ch-5-ohms-law-03',
    chapterId: 'ch-5-ohms-law',
    question: 'A 3.3 V GPIO drives a sensor through a 150 Ω resistor. What current flows, and what power does the resistor dissipate?',
    answer:
      'I = V/R = 3.3/150 = 22.0 mA. The power is P = I²R = 72.6 mW — comfortably inside a standard resistor rating.',
  },
  {
    id: 'viva-ch-5-ohms-law-04',
    chapterId: 'ch-5-ohms-law',
    question: 'Is current used up as it passes through a resistor?',
    answer:
      'No. Charge is strictly conserved (KCL) — exactly as many electrons leave the resistor as enter it. What is consumed is potential energy: the voltage drop is converted into heat.',
  },
  {
    id: 'viva-ch-5-ohms-law-05',
    chapterId: 'ch-5-ohms-law',
    question: 'What is the difference between static and dynamic resistance?',
    answer:
      'Static resistance is the DC ratio R = V/I at the operating point. Dynamic (differential) resistance is the slope r_d = dv/di. For a silicon diode biased at 2 mA, r_d is only about 13 Ω — far below its static value.',
  },
  {
    id: 'viva-ch-5-ohms-law-06',
    chapterId: 'ch-5-ohms-law',
    question: 'Why does an incandescent bulb draw a large surge current at switch-on?',
    answer:
      'The cold tungsten filament has low resistance — 18 Ω cold versus 240 Ω hot for a 120 V, 60 W bulb. So switch-on inrush is about 6.67 A, over 13 times the 0.50 A steady current, until the filament heats up.',
  },
  {
    id: 'viva-ch-5-ohms-law-07',
    chapterId: 'ch-5-ohms-law',
    question: 'How do you verify Ohm’s law experimentally in the lab?',
    answer:
      'Record a set of (V, I) pairs across the test resistor and plot them: an ohmic device gives a straight line through the origin whose slope is R. A least-squares fit with R² above 0.999 confirms it — one lab data set gave 99.01 Ω for a nominal 100 Ω resistor.',
  },
  {
    id: 'viva-ch-5-ohms-law-08',
    chapterId: 'ch-5-ohms-law',
    question: 'What do the V-I graphs of a resistor and a diode look like?',
    answer:
      'The resistor gives a straight diagonal line through the origin. The diode stays nearly flat, then bends sharply upward near 0.7 V as it starts conducting — the classic non-ohmic curve.',
  },
  {
    id: 'viva-ch-5-ohms-law-09',
    chapterId: 'ch-5-ohms-law',
    question: 'Why must temperature be kept constant during an Ohm’s law verification?',
    answer:
      'Because the law’s linearity assumes constant temperature. A metal resistor heats as current rises and its resistance climbs with temperature, bending the V-I line — the deviation is heating, not a failure of the law.',
  },
  {
    id: 'viva-ch-5-ohms-law-10',
    chapterId: 'ch-5-ohms-law',
    question: 'A Zener reads 5.60 V at 5 mA and 5.72 V at 25 mA. What is its dynamic resistance?',
    answer:
      'r_d = ΔV/ΔI = (5.72 − 5.60) V / (25 − 5) mA = 0.12/0.020 = 6.0 Ω. That small slope is why a Zener holds its voltage nearly constant as current changes.',
  },

  // ─── Chapter 4: Resistors & Voltage Dividers (ch-4-resistors) ───
  {
    id: 'viva-ch-4-resistors-01',
    chapterId: 'ch-4-resistors',
    question: 'How do you calculate the series resistor for an LED?',
    answer:
      'R = (V_supply − V_F)/I_F. For a green LED (V_F = 2.1 V) at 15 mA from 5 V: (5.0 − 2.1)/0.015 = 193 Ω, so the nearest 1% standard value is 191 Ω.',
  },
  {
    id: 'viva-ch-4-resistors-02',
    chapterId: 'ch-4-resistors',
    question: 'Does it matter whether the LED’s resistor is placed before or after the LED?',
    answer:
      'No. In a series loop the current is identical at every point, so the resistor limits the current exactly the same on the anode side or the cathode side.',
  },
  {
    id: 'viva-ch-4-resistors-03',
    chapterId: 'ch-4-resistors',
    question: 'Read this resistor: yellow, violet, orange, gold.',
    answer:
      'Yellow (4), violet (7), orange multiplier (×1 kΩ) gives 47 kΩ, and gold means ±5% tolerance — so the real value lies between 44.65 kΩ and 49.35 kΩ.',
  },
  {
    id: 'viva-ch-4-resistors-04',
    chapterId: 'ch-4-resistors',
    question: 'What are the E24 and E96 series?',
    answer:
      'They are the IEC 60063 preferred-value series: each decade is split into logarithmically spaced standard values. E24 gives 24 values per decade for 5% parts; E96 gives 96 values per decade for 1% parts.',
  },
  {
    id: 'viva-ch-4-resistors-05',
    chapterId: 'ch-4-resistors',
    question: 'An SMD resistor is marked “332”, and another “000”. What are they?',
    answer:
      '“332” means 33 followed by 2 zeros: 3,300 Ω = 3.3 kΩ. “000” is a zero-ohm jumper — a deliberate link with a rated current of about 1–2 A, not a faulty short.',
  },
  {
    id: 'viva-ch-4-resistors-06',
    chapterId: 'ch-4-resistors',
    question: 'A resistor dissipates 0.24 W. Is a ¼ W (0.25 W) resistor a good choice?',
    answer:
      'No — that runs it at 96% of rating with no margin for temperature rise or supply variation. Good practice is about 50% derating: choose a ½ W part for a 0.24 W dissipation.',
  },
  {
    id: 'viva-ch-4-resistors-07',
    chapterId: 'ch-4-resistors',
    question: 'When a resistor burns out, does it fail short or open?',
    answer:
      'Almost always open. The overload vaporises the resistive film or melts the internal wire, breaking the path — a failed resistor reads O.L (infinite resistance) on a multimeter.',
  },
  {
    id: 'viva-ch-4-resistors-08',
    chapterId: 'ch-4-resistors',
    question: 'State the voltage divider formula and work the chapter example: 12 V in, R1 = 8.7 kΩ, R2 = 3.3 kΩ.',
    answer:
      'V_out = V_in × R2/(R1 + R2) = 12 × 3.3/12.0 = 3.3 V — the lesson’s ADC reference design. The divider draws a quiescent current of 12 V/12 kΩ = 1.0 mA.',
  },
  {
    id: 'viva-ch-4-resistors-09',
    chapterId: 'ch-4-resistors',
    question: 'What is the Thévenin resistance of that divider, and why does it matter?',
    answer:
      'R_th = R1 ∥ R2 = (8.7 × 3.3)/12.0 ≈ 2.39 kΩ. It is the divider’s effective source resistance: to keep the output within about 1%, the load should be more than 100 × R_th.',
  },
  {
    id: 'viva-ch-4-resistors-10',
    chapterId: 'ch-4-resistors',
    question: 'A 1 MΩ, ¼ W resistor dissipates only 0.16 W across a 400 V rail. Why can it still not be used?',
    answer:
      'Because of its maximum working-voltage limit. √(P·R) would allow 500 V, but the package’s dielectric limit (about 200 V for that class) dominates — 400 V would arc over the body. The fix is a series string, e.g. four 250 kΩ resistors sharing the voltage.',
  },
  {
    id: 'viva-ch-4-resistors-11',
    chapterId: 'ch-4-resistors',
    question: 'What is TCR, and how much does a 10 kΩ, +50 ppm/°C resistor drift over a 50 °C rise?',
    answer:
      'TCR is the temperature coefficient of resistance, in ppm/°C. The drift is ΔR = 10,000 × 50×10⁻⁶ × 50 = +25 Ω (+0.25%). Thin-film parts drift about 20× less than thick-film parts of the same value.',
  },

  // ─── Chapter 6: Bench Instrumentation & Measurement (ch-6-measurement) ───
  {
    id: 'viva-ch-6-measurement-01',
    chapterId: 'ch-6-measurement',
    question: 'How does a multimeter measure current?',
    answer:
      'It passes the current through an internal shunt resistor and measures the millivolt drop across it. That drop, developed across the meter’s own resistance, is the burden voltage.',
  },
  {
    id: 'viva-ch-6-measurement-02',
    chapterId: 'ch-6-measurement',
    question: 'Why must an ammeter never be connected in parallel with a component?',
    answer:
      'An ammeter has near-zero resistance. Placed in parallel it shorts the component and takes the full circuit current itself — it can blow the meter’s fuse or damage the circuit. Current is always measured in series.',
  },
  {
    id: 'viva-ch-6-measurement-03',
    chapterId: 'ch-6-measurement',
    question: 'What is voltmeter loading error?',
    answer:
      'The meter’s own input resistance (10 MΩ for a typical DMM) shunts the circuit’s Thévenin resistance and drags the reading down. A true 5.00 V from a 2.5 MΩ source reads only 4.00 V — a −20% loading error.',
  },
  {
    id: 'viva-ch-6-measurement-04',
    chapterId: 'ch-6-measurement',
    question: 'What is burden voltage? Give the chapter’s numbers.',
    answer:
      'It is the voltage the ammeter itself drops while measuring: V_burden = I × R_ammeter. In the chapter example, a 5 Ω meter in a 3.3 V, 33 Ω circuit makes the current read 86.8 mA instead of the true 100 mA — a 13.2% burden error.',
  },
  {
    id: 'viva-ch-6-measurement-05',
    chapterId: 'ch-6-measurement',
    question: 'Why is 4-wire Kelvin sensing needed to measure a 50 mΩ shunt?',
    answer:
      'Two-wire leads add their own resistance — with 0.35 Ω per lead, a 50 mΩ shunt reads 0.750 Ω, a 1400% error. Kelvin sensing uses separate force and sense leads, so the sense pair carries no current and the reading is the true 0.0500 Ω.',
  },
  {
    id: 'viva-ch-6-measurement-06',
    chapterId: 'ch-6-measurement',
    question: 'Can you measure a resistor’s value while the circuit is powered on?',
    answer:
      'No. The ohmmeter works by injecting its own small test current and reading the resulting voltage. External circuit voltages corrupt the reading, give erratic or negative numbers, and can damage the meter’s protection.',
  },
  {
    id: 'viva-ch-6-measurement-07',
    chapterId: 'ch-6-measurement',
    question: 'What do the CAT I–IV ratings on a multimeter mean?',
    answer:
      'They are IEC 61010 overvoltage categories rating the transient impulse a meter can survive, based on how close the measurement point is to the power source: CAT I is protected electronics, CAT II receptacle loads, CAT III building distribution, CAT IV the utility service entrance.',
  },
  {
    id: 'viva-ch-6-measurement-08',
    chapterId: 'ch-6-measurement',
    question: 'At a 600 V rating, what transient must each CAT category withstand?',
    answer:
      'CAT I: 2,500 V; CAT II: 4,000 V; CAT III: 6,000 V; CAT IV: 8,000 V. The working voltage is the same — what grows towards the source is the energy of the spikes the meter must survive.',
  },
  {
    id: 'viva-ch-6-measurement-09',
    chapterId: 'ch-6-measurement',
    question: 'The dial is set to Volts, but the red lead is still in the 10 A jack. Is it safe to probe a supply?',
    answer:
      'No — this is a classic accident. The jacks are hardwired inside the meter: the 10 A jack connects a low-resistance shunt across the probes whatever the dial says, so probing a supply creates a dead short.',
  },
  {
    id: 'viva-ch-6-measurement-10',
    chapterId: 'ch-6-measurement',
    question: 'How does a DMM’s dual-slope ADC convert a voltage to a number?',
    answer:
      'It integrates the unknown voltage for a fixed count N1, then de-integrates against a reference for a counted time N2. The input follows from the ratio: V_in = V_ref × (N2/N1) — for example 2.000 V × 12,450/20,000 = 1.2450 V.',
  },
  {
    id: 'viva-ch-6-measurement-11',
    chapterId: 'ch-6-measurement',
    question: 'A meter specified at ±(0.5% of reading + 2 counts) displays 3.300 V. Where is the true value?',
    answer:
      'Within about ±0.019 V — the true value lies between roughly 3.282 V and 3.319 V. Resolution (the 1 mV last digit) is not the same as accuracy.',
  },

  // ─── Chapter 7: Practical Bench Experiments & Safety (ch-7-labs) ───
  {
    id: 'viva-ch-7-labs-01',
    chapterId: 'ch-7-labs',
    question: 'In Lab 1, how was the resistance extracted from the logged V-I data?',
    answer:
      'From the slope of the least-squares best-fit line, R = ΔV/ΔI. The fit gave 100.2 Ω against a 100.0 Ω nominal resistor — a +0.2% error with R² = 0.99999, confirming Ohm’s law.',
  },
  {
    id: 'viva-ch-7-labs-02',
    chapterId: 'ch-7-labs',
    question: 'Why should you not trust the power supply’s front-panel meter for lab readings?',
    answer:
      'Panel meters typically carry 2–5% calibration offsets and cannot see the voltage drops in the banana leads. For accurate work, measure with a bench DMM connected directly at the device under test.',
  },
  {
    id: 'viva-ch-7-labs-03',
    chapterId: 'ch-7-labs',
    question: 'In Lab 2, a 10 kΩ/10 kΩ divider (V_th = 5.00 V) is loaded with 10 kΩ. What does the output become?',
    answer:
      'It sags to 3.33 V — a 33.3% drop. The divider’s Thévenin resistance is 5.00 kΩ, so V_L = 5.00 × 10/(5 + 10) = 3.33 V.',
  },
  {
    id: 'viva-ch-7-labs-04',
    chapterId: 'ch-7-labs',
    question: 'A 10k/10k divider gives 5 V from 10 V. Can it power a 5 V, 1 A motor?',
    answer:
      'No. The motor looks like a 5 Ω load against the divider’s 5,000 Ω source resistance, so the output collapses to about 5 mV. A divider is a reference source, not a power supply — use a regulator or a buffer.',
  },
  {
    id: 'viva-ch-7-labs-05',
    chapterId: 'ch-7-labs',
    question: 'What is common-impedance ground coupling?',
    answer:
      'It is interference caused when a high-power current flows through a ground conductor shared with a sensitive circuit: the ground’s own resistance turns that current into an error voltage added to the sensor signal, V_read = V_true + I_power × R_ground.',
  },
  {
    id: 'viva-ch-7-labs-06',
    chapterId: 'ch-7-labs',
    question: 'In the automotive case study, a 20 A fan shares a 0.025 Ω ground with a throttle sensor reading 0.500 V. What does the ECU see?',
    answer:
      'An offset of 20.0 × 0.025 = 0.500 V, so the sensor reads 1.000 V instead of 0.500 V — a 100% phantom error. The fix is star grounding with a dedicated clean analog ground.',
  },
  {
    id: 'viva-ch-7-labs-07',
    chapterId: 'ch-7-labs',
    question: 'Is a car’s metal chassis a perfect 0 V ground?',
    answer:
      'No. Steel has significant resistance, and with starter currents around 150 A or alternator currents around 100 A flowing through it, potential differences of up to about 1 V can exist between different points of the body.',
  },
  {
    id: 'viva-ch-7-labs-08',
    chapterId: 'ch-7-labs',
    question: 'Lab 2’s example: 12 V into a 10 kΩ/10 kΩ divider, then a 1 kΩ load is connected. What is the loaded output?',
    answer:
      'Only 1.00 V — an 83.3% sag from the expected 6.0 V. It demonstrates that a voltage divider cannot drive a low-impedance load without an active buffer amplifier.',
  },

  // ─── Chapter 3: Electric Circuits & Network Analysis (ch-3-circuits) ───
  {
    id: 'viva-ch-3-circuits-01',
    chapterId: 'ch-3-circuits',
    question: 'Define a node, a branch and a loop.',
    answer:
      'A node is an equipotential connection region between two or more elements — the whole continuous conductor, not just a corner. A branch is a path containing exactly one element between two nodes. A loop is any closed path through the network.',
  },
  {
    id: 'viva-ch-3-circuits-02',
    chapterId: 'ch-3-circuits',
    question: 'State Kirchhoff’s Current Law. What physical principle sits behind it?',
    answer:
      'The algebraic sum of currents entering any node is zero: ΣI_in = ΣI_out. It is charge conservation — a node cannot store charge, so every coulomb that arrives must leave. It holds for any closed boundary, even a whole circuit board.',
  },
  {
    id: 'viva-ch-3-circuits-03',
    chapterId: 'ch-3-circuits',
    question: 'State Kirchhoff’s Voltage Law.',
    answer:
      'The algebraic sum of voltages around any closed loop is zero: the sum of voltage rises equals the sum of voltage drops. It is energy conservation — a charge returning to its starting point must have gained and lost equal energy.',
  },
  {
    id: 'viva-ch-3-circuits-04',
    chapterId: 'ch-3-circuits',
    question: 'What are the rules for resistors in series? Give an example.',
    answer:
      'Series elements carry the same current, and resistances add: R_eq = R1 + R2 + … So 100 Ω + 220 Ω + 470 Ω in series gives 790 Ω, with the supply voltage dividing in proportion to each resistance.',
  },
  {
    id: 'viva-ch-3-circuits-05',
    chapterId: 'ch-3-circuits',
    question: 'What are the rules for resistors in parallel?',
    answer:
      'Parallel branches share the same voltage, and the equivalent resistance always falls as branches are added: 1/R_eq = 1/R1 + 1/R2 + … For 100 Ω ∥ 200 Ω ∥ 600 Ω, R_eq = 60.0 Ω.',
  },
  {
    id: 'viva-ch-3-circuits-06',
    chapterId: 'ch-3-circuits',
    question: 'A 12 V car battery is monitored by a divider with R1 = 12 kΩ and R2 = 3 kΩ feeding a 3.3 V ADC. What does the ADC see?',
    answer:
      'V_out = 12 × 3/(12 + 3) = 2.40 V. Even at the maximum charging voltage of 15 V the output is 3.00 V, safely inside the ADC’s range.',
  },
  {
    id: 'viva-ch-3-circuits-07',
    chapterId: 'ch-3-circuits',
    question: 'In the two-resistor current divider, why does the other resistor appear in the numerator?',
    answer:
      'Because current divides inversely with resistance — the smaller resistor takes the larger share. I₁ = I_total × R2/(R1 + R2): 10 A into 10 Ω ∥ 30 Ω sends 7.50 A through the 10 Ω branch and 2.50 A through the 30 Ω branch. Using R1 in the numerator is the classic student error.',
  },
  {
    id: 'viva-ch-3-circuits-08',
    chapterId: 'ch-3-circuits',
    question: 'A 10 V supply feeds a 10 kΩ/10 kΩ divider. What happens when a 10 kΩ load, then a 100 kΩ load, is connected?',
    answer:
      'The 10 kΩ load drags the output from 5.00 V down to 3.33 V — a 33.3% loading error. The 100 kΩ load is kinder: 4.76 V, a 4.76% error. An op-amp buffer removes the error entirely.',
  },
  {
    id: 'viva-ch-3-circuits-09',
    chapterId: 'ch-3-circuits',
    question: 'State Thévenin’s theorem. What were V_th and R_th in the chapter’s worked network?',
    answer:
      'Any linear network seen from two terminals can be replaced by one voltage source V_th in series with one resistance R_th. V_th is the open-circuit terminal voltage and R_th the lookback resistance with independent sources deactivated. The chapter network gives V_th = 15.56 V and R_th = 4.44 Ω.',
  },
  {
    id: 'viva-ch-3-circuits-10',
    chapterId: 'ch-3-circuits',
    question: 'How are the Norton and Thévenin equivalents related?',
    answer:
      'They describe the same network: I_N = V_th/R_th and R_N = R_th — the resistances are identical. For the chapter network, I_N = 15.56/4.44 = 3.50 A in parallel with 4.44 Ω.',
  },
  {
    id: 'viva-ch-3-circuits-11',
    chapterId: 'ch-3-circuits',
    question: 'When is maximum power transferred to a load, and at what efficiency?',
    answer:
      'When the load equals the Thévenin resistance, R_L = R_th, giving P_max = V_th²/(4R_th). But efficiency is then only 50% — half the power heats the source — which is why power utilities never operate matched.',
  },
  {
    id: 'viva-ch-3-circuits-12',
    chapterId: 'ch-3-circuits',
    question: 'In fault finding, what voltage signatures do an open and a short show?',
    answer:
      'An open passes zero current and drops the full source voltage across the break, with 0 V across healthy series parts. A short drops 0 V itself, and the fault current is limited only by source and wiring resistance — 12 V across 0.012 Ω means 1,000 A.',
  },
  {
    id: 'viva-ch-3-circuits-13',
    chapterId: 'ch-3-circuits',
    question: 'In superposition, can you add the powers from each source acting alone?',
    answer:
      'No. Power is non-linear (P = I²R), so you must add the currents or voltages first, then compute power once. Currents of 2 A and 1 A in a 10 Ω resistor give (3)² × 10 = 90 W, not 40 W + 10 W = 50 W.',
  },

  // ─── Chapter 8: Capacitors & RC Transient Analysis (ch-8-capacitors) ───
  {
    id: 'viva-ch-8-capacitors-01',
    chapterId: 'ch-8-capacitors',
    question: 'What is the time constant of an RC circuit?',
    answer:
      'τ = R × C, in seconds. It sets the pace of charging and discharging: the capacitor voltage moves exponentially towards its final value, covering most of the change within a few time constants. For the lesson’s filter, τ = 15.9 kΩ × 10 nF = 159 µs.',
  },
  {
    id: 'viva-ch-8-capacitors-02',
    chapterId: 'ch-8-capacitors',
    question: 'Give the cutoff-frequency formula and the lesson’s design values.',
    answer:
      'f_c = 1/(2πRC). With R = 15.9 kΩ and C = 10 nF, f_c ≈ 1,001 Hz — the lesson’s 1.0 kHz low-pass design.',
  },
  {
    id: 'viva-ch-8-capacitors-03',
    chapterId: 'ch-8-capacitors',
    question: 'What exactly happens at the cutoff frequency?',
    answer:
      'The output amplitude falls to 0.707 of the input — the −3 dB point — and the output lags the input by 45°. On the bench: a 1 Vpp input at 1.0 kHz gives 0.707 Vpp out, lagging by 45°.',
  },
  {
    id: 'viva-ch-8-capacitors-04',
    chapterId: 'ch-8-capacitors',
    question: 'Why is the cutoff called the −3 dB point?',
    answer:
      'Because gain in decibels is 20·log₁₀(V₂/V₁) for voltages, and 0.707× amplitude gives −3 dB. In power terms that is exactly half the power, since power follows the square of amplitude.',
  },
  {
    id: 'viva-ch-8-capacitors-05',
    chapterId: 'ch-8-capacitors',
    question: 'Does an RC low-pass filter block all frequencies above cutoff?',
    answer:
      'No. A first-order filter rolls off gently at −20 dB per decade (−6 dB per octave): at 10 × f_c the signal is reduced to one tenth, not eliminated.',
  },
  {
    id: 'viva-ch-8-capacitors-06',
    chapterId: 'ch-8-capacitors',
    question: 'Why does a capacitor pass high frequencies but block DC?',
    answer:
      'Capacitor current is I = C·dV/dt — it flows only while the voltage changes. At high frequency the reactance X_c = 1/(ωC) is small, so displacement current passes easily; at DC the voltage stops changing and the current falls to zero.',
  },
  {
    id: 'viva-ch-8-capacitors-07',
    chapterId: 'ch-8-capacitors',
    question: 'Design an RC low-pass with f_c = 1.0 kHz using C = 10 nF. What R do you need?',
    answer:
      'R = 1/(2π × f_c × C) = 1/(2π × 1,000 × 10 nF) ≈ 15.9 kΩ. The nearest 1% standard value is 15.8 kΩ.',
  },
  {
    id: 'viva-ch-8-capacitors-08',
    chapterId: 'ch-8-capacitors',
    question: 'Where are RC low-pass filters used in real hardware?',
    answer:
      'As anti-aliasing filters before ADC inputs, as audio tone controls, and as switch-debounce networks, where a time constant of about 10–20 ms absorbs mechanical contact bounce.',
  },
  {
    id: 'viva-ch-8-capacitors-09',
    chapterId: 'ch-8-capacitors',
    question: 'What phase shift does an RC low-pass give well above cutoff?',
    answer:
      'The lag grows from 45° at f_c and tends towards 90° at frequencies far above cutoff, following the transfer function 1/(1 + jωRC).',
  },
  {
    id: 'viva-ch-8-capacitors-10',
    chapterId: 'ch-8-capacitors',
    question: 'Your measured cutoff is higher than calculated. What is a likely cause?',
    answer:
      'The capacitor’s actual value is lower than marked — class-2 ceramics such as X7R lose capacitance under DC bias. Measure the in-circuit capacitance, or use a C0G/NP0 dielectric or a higher voltage-rated part.',
  },
  {
    id: 'viva-ch-8-capacitors-11',
    chapterId: 'ch-8-capacitors',
    question: 'Why does the lesson prefer C0G/NP0 capacitors in filters?',
    answer:
      'Their capacitance stays stable with temperature and bias, so the cutoff frequency stays where it was designed, and they avoid the microphonic piezoelectric noise that class-2 ceramics can add.',
  },

  // ─── Chapter 12: Operational Amplifiers (ch-12-opamps) ───
  {
    id: 'viva-ch-12-opamps-01',
    chapterId: 'ch-12-opamps',
    question: 'State the two golden rules of an op-amp in negative feedback.',
    answer:
      'First, the virtual short: the output drives the inputs so that V+ ≈ V−, with essentially zero differential input voltage. Second, the inputs draw no current: I+ = I− = 0, thanks to the very high input impedance.',
  },
  {
    id: 'viva-ch-12-opamps-02',
    chapterId: 'ch-12-opamps',
    question: 'What is virtual ground? Is the node really connected to ground?',
    answer:
      'In an inverting amplifier with V+ grounded, feedback holds the V− node at 0 V — a virtual ground. Nothing is wired to ground there; the op-amp’s output continuously drives the node to 0 V, and the load current is supplied by the output stage and rails, not by the node.',
  },
  {
    id: 'viva-ch-12-opamps-03',
    chapterId: 'ch-12-opamps',
    question: 'Give the inverting amplifier gain formula and the lesson’s worked result.',
    answer:
      'A_v = −R_f/R_in. With R_in = 10 kΩ and R_f = 100 kΩ the gain is −10, so a 0.25 V input gives V_out = −2.50 V.',
  },
  {
    id: 'viva-ch-12-opamps-04',
    chapterId: 'ch-12-opamps',
    question: 'Why is the inverting amplifier’s output negative for a positive input?',
    answer:
      'The feedback forces current through R_f in the direction that holds V− at virtual ground, which parks the output on the opposite side of ground from the input — a 180° phase inversion. On the scope, 1.00 Vpp out appears inverted relative to the input.',
  },
  {
    id: 'viva-ch-12-opamps-05',
    chapterId: 'ch-12-opamps',
    question: 'Give the non-inverting gain formula. What is the gain with R_in = 10 kΩ and R_f = 40 kΩ?',
    answer:
      'A_v = 1 + R_f/R_in = 1 + 40/10 = +5.0 V/V. With the lesson’s 100 kΩ feedback resistor the same formula gives +11, taking 0.25 V in to +2.75 V out.',
  },
  {
    id: 'viva-ch-12-opamps-06',
    chapterId: 'ch-12-opamps',
    question: 'Can a non-inverting amplifier have a gain of 0.5?',
    answer:
      'No. Its gain is 1 + R_f/R_in, which is always at least 1 (reached when R_f = 0 — the unity-gain buffer). Attenuation needs a divider or the inverting configuration.',
  },
  {
    id: 'viva-ch-12-opamps-07',
    chapterId: 'ch-12-opamps',
    question: 'What sets the input impedance of an inverting amplifier?',
    answer:
      'The input resistor R_in itself, because the signal source looks into R_in feeding a virtual-ground node. That is why the lesson’s design sets R_in = 10 kΩ to meet its “at least 10 kΩ” input-impedance requirement.',
  },
  {
    id: 'viva-ch-12-opamps-08',
    chapterId: 'ch-12-opamps',
    question: 'An op-amp has a gain-bandwidth product of 1 MHz. What bandwidth do you get at a gain of 100?',
    answer:
      'Bandwidth = GBWP ÷ gain = 1 MHz / 100 = 10 kHz. Gain and bandwidth trade against each other — that product stays constant.',
  },
  {
    id: 'viva-ch-12-opamps-09',
    chapterId: 'ch-12-opamps',
    question: 'Why do we place 0.1 µF capacitors right at an op-amp’s supply pins?',
    answer:
      'They are bypass (decoupling) capacitors: they supply the chip’s fast current demands locally and keep high-frequency noise off the rails, preventing parasitic oscillation. They must sit directly adjacent to the V+ and V− pins to work.',
  },
  {
    id: 'viva-ch-12-opamps-10',
    chapterId: 'ch-12-opamps',
    question: 'An op-amp’s output is stuck hard against a supply rail. What do you check?',
    answer:
      'First, whether the input signal exceeds the allowable input range; second, whether the feedback resistor is open — an open R_f means infinite gain, so any tiny input saturates the output. Check the input level and R_f’s continuity and solder joint.',
  },
  {
    id: 'viva-ch-12-opamps-11',
    chapterId: 'ch-12-opamps',
    question: 'How close can an LM358’s output get to its supply rails?',
    answer:
      'Asymmetrically: it swings to within a few millivolts of the negative rail (5 mV typical, 20 mV maximum), but it stops about 1.5 V short of the positive rail. Designs must budget for that missing headroom.',
  },
  {
    id: 'viva-ch-12-opamps-12',
    chapterId: 'ch-12-opamps',
    question: 'If the op-amp inputs draw no current, where does the load current come from?',
    answer:
      'From the op-amp’s output stage, fed by the power-supply rails. The virtual-ground node only balances the feedback — it is a low-power control point and sources or sinks essentially nothing itself.',
  },
];

/**
 * Groups VIVA_QUESTIONS into one set per canonical chapter, in the
 * order the chapters are passed (callers pass CANONICAL_CHAPTERS, so
 * sets follow course order). A chapter with no viva questions is
 * omitted; any question whose chapterId is missing from the passed
 * chapters is appended in first-seen order so no authored question is
 * ever dropped silently (mirrors the MCQ adapter's safety net).
 */
export function buildVivaSets(chapters: CurriculumChapter[]): VivaSet[] {
  const sets: VivaSet[] = [];
  for (const chapter of chapters) {
    const questions = VIVA_QUESTIONS.filter((q) => q.chapterId === chapter.id);
    if (questions.length > 0) {
      sets.push({ id: `viva-${chapter.id}`, chapterId: chapter.id, title: chapter.title, questions });
    }
  }
  const covered = new Set(sets.map((s) => s.chapterId));
  for (const q of VIVA_QUESTIONS) {
    if (covered.has(q.chapterId)) continue;
    covered.add(q.chapterId);
    sets.push({
      id: `viva-${q.chapterId}`,
      chapterId: q.chapterId,
      title: q.chapterId,
      questions: VIVA_QUESTIONS.filter((x) => x.chapterId === q.chapterId),
    });
  }
  return sets;
}
