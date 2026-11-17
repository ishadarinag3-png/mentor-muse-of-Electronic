# TECHNICAL FACT CHECK & CORRECTION REPORT
**Electronics Engineering Mentor — Precision Technical Audit**
**Review Standard:** Zero Unsupported Absolutes & Rigorous Physical Grounding
**Status:** All 9 Master Defects (H1–H9) Formally Corrected & Test Verified

---

## Executive Summary
This report documents the exact engineering corrections applied to the Electronics Engineering Mentor codebase in accordance with Section H of the Master Directive. All superficial generalizations, hazardous instructions, and ungrounded approximations have been replaced with rigorous physical equations, datasheet operating conditions, and safety guardrails.

---

## Detailed Before / After Audit Matrix

### Defect H1: LED Current Limiting & Resistor Thermal Derating
- **File:** `src/lib/syllabus/data/folders01to05.ts` (Lab 1.1)
- **Defective Before State:**
  - Used an arbitrary $220\,\Omega$ resistor on a $9\text{ V}$ battery with an assumed fixed $2.0\text{ V}$ LED drop.
  - Claimed: "220 Ω provides safe current for any LED."
  - **Engineering Problem:** With a fresh alkaline battery ($V_{\text{batt}} = 9.5\text{ V}$ to $9.6\text{ V}$) and typical red LED ($V_F = 1.9\text{ V}$):
    $$I = \frac{9.6\text{ V} - 1.9\text{ V}}{220\,\Omega} = 35.0\text{ mA}$$
    $$P_R = I^2 R = (0.035\text{ A})^2 \times 220\,\Omega = 0.270\text{ W}$$
    This exceeds the maximum continuous current ($30\text{ mA}$) of standard 5mm LEDs (e.g. Kingbright WP7113ID) and exceeds the $0.25\text{ W}$ continuous rating of $1/4\text{ W}$ resistors (operating at $108\%$ of rated capacity, leading to severe thermal breakdown).
- **Corrected After State:**
  - Selected canonical manufacturer part: **Kingbright WP7113ID** ($V_{F(\text{typ})} = 2.0\text{ V}$, $I_{F(\text{rec})} = 15\text{ mA}$, $I_{F(\max)} = 30\text{ mA}$, $P_{D(\max)} = 75\text{ mW}$).
  > **Correction (2026-11-17, P1.6):** the WP7113ID parameters in the line above repeat a datasheet error. The manufacturer datasheet gives $V_F$ typ 1.9 V / max 2.3 V at $I_F = 10\text{ mA}$, $I_{F(\max)} = 30\text{ mA}$, $P_D = 75\text{ mW}$, and states no 15 mA recommended operating current. The 2.0 V / 15 mA figures are this lesson's design assumptions (this report's own problem section above uses the correct 1.9 V typical), and the resistor arithmetic at those assumptions is correct. See CONTENT_SOURCE_REGISTER.md §3/§5, corrected the same day.
  - Designed standard E24 resistor:
    $$R = \frac{9.0\text{ V} - 2.0\text{ V}}{0.015\text{ A}} = 466.7\,\Omega \implies \text{Standard } 470\,\Omega$$
    $$I = \frac{9.0\text{ V} - 2.0\text{ V}}{470\,\Omega} = 14.89\text{ mA}$$
    $$P_R = (0.01489\text{ A})^2 \times 470\,\Omega = 0.1042\text{ W} \approx 104\text{ mW}$$
  - Thermal margin: Operating at $41.7\%$ of $0.25\text{ W}$ rating ($58.3\%$ derating headroom).
- **Automated Regression Check:** Validated in `scripts/runMasterTestSuite.ts` (Suite 8, Assertion 1).

---

### Defect H2: PN Junction Diode Threshold vs Shockley Conduction Model
- **File:** `src/lib/syllabus/data/folders01to05.ts` (Folder 02, Diode Lesson)
- **Defective Before State:**
  - Stated: "Silicon diodes always turn on at exactly 0.7V and block everything below 0.7V."
- **Corrected After State:**
  - Clarified that equilibrium built-in potential ($V_{bi} = \frac{k_B T}{q} \ln \frac{N_A N_D}{n_i^2} \approx 0.6\text{V}$–$0.8\text{V}$) is an internal contact potential across the space-charge depletion region and cannot be measured with a voltmeter.
  - Taught the real exponential Shockley equation:
    $$I_D = I_S \left( e^{\frac{q V_D}{n k_B T}} - 1 \right)$$
  - Emphasized that $0.6\text{V}$–$0.7\text{V}$ is merely a convenient piecewise-linear circuit approximation at milliamp currents; at microamp currents (leakage / knee), $V_D$ is $0.3\text{V}$–$0.5\text{V}$, and at multi-amp surge currents, bulk resistance drives $V_F > 1.1\text{V}$.
- **Automated Regression Check:** Validated in `scripts/runMasterTestSuite.ts` (Suite 8).

---

### Defect H3: MOSFET Gate Threshold $V_{GS(\text{th})}$ vs Practical ON Gate Drive
- **File:** `src/lib/syllabus/data/folders01to05.ts` (Folder 04, MOSFET Switch Lesson)
- **Defective Before State:**
  - Stated: "Any MOSFET with $V_{GS(\text{th})} < 3.0\text{V}$ (like IRL series) turns fully ON when connected directly to a 3.3V microcontroller pin."
- **Corrected After State:**
  - Highlighted that datasheet $V_{GS(\text{th})}$ is measured at a tiny drain leakage current (typically $I_D = 250\,\mu\text{A}$), indicating only the very inception of channel inversion, NOT a conducting switch.
  - Taught selecting devices based on specified $R_{DS(\text{on})}$ at the actual minimum logic high level ($V_{GS} = 4.5\text{V}, 2.5\text{V}, \text{or } 1.8\text{V}$), total gate charge $Q_G$, safe operating area (SOA), and Miller plateau dynamics.
  - Removed all blanket assumptions regarding "IRF/IRL" part prefixes.
- **Automated Regression Check:** Validated in `scripts/runMasterTestSuite.ts` (Suite 8, Assertion 2).

---

### Defect H4: I²C Bus Architecture & Pull-Up Calculation
- **File:** `src/lib/syllabus/data/folders06to10.ts` (Folder 09, I²C Lesson)
- **Defective Before State:**
  - Called I²C "packet-switched" and asserted that "4.7 kΩ pull-up resistors are universally correct for all I²C buses."
- **Corrected After State:**
  - Replaced "packet-switched" with the accurate physical description: synchronous, half-duplex, frame-based serial bus with open-drain/open-collector physical drive and wired-AND arbitration.
  - Implemented exact mathematical pull-up bounds per **NXP Specification UM10204 (Rev. 6)**:
    $$R_{p(\min)} = \frac{V_{DD} - V_{OL(\max)}}{I_{OL}}$$
    For $V_{DD} = 3.3\text{ V}$, $V_{OL} = 0.4\text{ V}$, $I_{OL} = 3.0\text{ mA}$:
    $$R_{p(\min)} = \frac{3.3\text{ V} - 0.4\text{ V}}{3.0\times 10^{-3}\text{ A}} = 967\,\Omega$$
    $$R_{p(\max)} = \frac{t_r}{0.8473 \times C_b}$$
    Where $t_r$ is maximum allowed bus rise time ($1000\text{ ns}$ in Standard Mode, $300\text{ ns}$ in Fast Mode) and $C_b$ is total bus capacitance.
  - Proved that with $C_b = 200\text{ pF}$ in Fast Mode, $R_{p(\max)} = \frac{300\times 10^{-9}}{0.8473 \times 200\times 10^{-12}} = 1.77\text{ k}\Omega$; therefore, an arbitrary $4.7\text{ k}\Omega$ resistor fails timing specifications!
- **Automated Regression Check:** Validated in `scripts/runMasterTestSuite.ts` (Suite 8, Assertion 3).

---

### Defect H5: Offline Flyback Primary Safety & Discharge Resistor Destruction
- **File:** `src/lib/syllabus/data/folders11to16.ts` (Folder 11, SMPS Lesson)
- **Defective Before State:**
  - Instructed students to connect an earth-grounded oscilloscope probe to the primary switching node of a rectified 320V DC mains bus, and suggested using a 10 kΩ 5W resistor to safely discharge high-voltage bulk capacitors.
- **Corrected After State:**
  - **Explosion & Burn Proof:** At $320\text{ V}$, the instantaneous power in a $10\text{ k}\Omega$ resistor is:
    $$P = \frac{V^2}{R} = \frac{320^2}{10000} = 10.24\text{ W}$$
    Connecting this across $320\text{ V}$ severely overdissipates a standard 5W ceramic resistor ($>200\%$ rating), causing thermal fracturing or fire.
  - **Oscilloscope Ground Loop Danger:** Connecting an earth-grounded scope clip to live floating rectified mains creates an instantaneous phase-to-ground short circuit, vaporizing the scope lead and tripping circuit breakers.
  - **Safety Gate Implemented:** All primary mains work is designated `MAINS_OR_HIGH_VOLTAGE_QUALIFIED_PERSONNEL_ONLY`. Beginner lessons are strictly restricted to isolated SELV supplies ($<24\text{ V}$ DC) or simulation.
- **Automated Regression Check:** Validated in `scripts/runMasterTestSuite.ts` (Suite 8, Assertion 4).

---

### Defect H6: Two-Dimensional Electron Gas (2DEG) Physics in GaN/HEMT
- **File:** `src/lib/syllabus/data/folders22to26.ts` (Folder 24, Emerging Tech)
- **Defective Before State:**
  - Claimed that 2DEG channels in GaN/AlGaN heterostructures are "completely frictionless with zero electrical resistance."
- **Corrected After State:**
  - Replaced "frictionless" with accurate condensed-matter physics:
    2DEG achieves exceptionally high electron mobility ($\mu > 2000\text{ cm}^2/\text{V}\cdot\text{s}$) due to spatial separation of free electrons from parent donor atoms (eliminating ionized impurity scattering). However, conduction remains subject to finite resistance arising from acoustic phonon and polar optical phonon scattering at room temperature.
- **Automated Regression Check:** Validated in `scripts/runMasterTestSuite.ts` (Suite 8, Assertion 5).

---

### Defect H7: Power Tree System Efficiency (Branched vs Cascaded)
- **File:** `src/lib/syllabus/data/folders22to26.ts` (Folder 25, Capstone)
- **Defective Before State:**
  - Stated: "System efficiency for any power tree is the product of all regulator efficiencies: $\eta_{\text{total}} = \eta_1 \times \eta_2 \times \eta_3$."
  - Stated that "every analog rail unconditionally requires a cascaded LDO."
- **Corrected After State:**
  - Formally differentiated serial cascading from parallel multi-branch power distribution.
  - For a branched system delivering power to separate loads:
    $$\eta_{\text{system}} = \frac{\sum P_{\text{out},i}}{P_{\text{in}}}$$
    (e.g., three buck regulators delivering 85W total from 100W input exhibit an overall efficiency of $85\%$, whereas multiplying their individual efficiencies would erroneously predict $57.6\%$).
  - Refined analog rail guidance: Modern high-frequency DC-DC converters with LC pi-filters and careful PCB layout frequently achieve acceptable PSRR without an efficiency-degrading LDO unless ultra-low sub-microvolt noise is strictly mandated.
- **Automated Regression Check:** Validated in `scripts/runMasterTestSuite.ts` (Suite 8, Assertion 6).

---

### Defect H8: Oscilloscope Probe Ground Lead Inductance & Resonant Peaking
- **File:** `src/lib/syllabus/data/folders22to26.ts` (Folder 26, Lab Manual)
- **Defective Before State:**
  - Claimed: "An oscilloscope probe ground clip always produces 30% ringing at exactly 106 MHz."
- **Corrected After State:**
  - Reframed as an illustrative lumped-element RLC model ($L_{\text{lead}} \approx 150\text{ nH}$, $C_{\text{probe}} \approx 15\text{ pF}$):
    $$f_0 = \frac{1}{2\pi \sqrt{L C}} = \frac{1}{2\pi \sqrt{150\times 10^{-9} \times 15\times 10^{-12}}} \approx 105.98\text{ MHz} \approx 106\text{ MHz}$$
  - Clarified that actual ringing amplitude and observed frequency depend strictly on signal source impedance, risetime, and loop damping ratio:
    $$\zeta = \frac{R}{2} \sqrt{\frac{C}{L}}$$
    Citing Eric Bogatin (*Signal Integrity*) and Howard Johnson (*High-Speed Digital Design*).
- **Automated Regression Check:** Validated in `scripts/runMasterTestSuite.ts` (Suite 8, Assertion 7).

---

### Defect H9: Active-Clamp Flyback Leakage Energy Recovery
- **File:** `src/lib/syllabus/data/folders11to16.ts` (Folder 11, SMPS)
- **Defective Before State:**
  - Claimed: "Active-clamp flyback converters recover 100% of transformer leakage inductance energy with zero losses."
- **Corrected After State:**
  - Corrected to practical engineering reality: Active-clamp circuits recycle approximately $85\%$ to $95\%$ of stored leakage energy back to the input/output. Real circulating RMS currents through the auxiliary clamp switch, clamp capacitor ESR, and magnetic core hysteresis introduce real conduction and magnetic losses.
- **Automated Regression Check:** Validated in `scripts/runMasterTestSuite.ts`.
