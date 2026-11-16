# CAPACITOR CHAPTER CONTENT AUDIT

**Project:** Electronics Engineering Academy — Component Engineering Library  
**Chapter:** Chapter 2 — “Capacitors in Electronics: Complete Practical Guide” (`comp-ch-02-capacitors`)  
**Category:** Category 2 — Capacitors (`comp-cat-02-capacitors`)  
**Schema Source of Truth:** `/src/lib/componentLibrary/schema.ts`  

---

## 1. Executive Summary

Chapter 2 (**“Capacitors in Electronics: Complete Practical Guide”**) has been implemented inside the existing Component Engineering Library architecture (`src/lib/componentLibrary/`), preserving 100% compatibility with the 85 canonical Stage 0 curriculum lessons, the 115 Electronics Syllabus lessons across 26 folders, and Chapter 1 (“Resistors in Electronics: Complete Practical Guide”).

All 14 parts of the Master Instruction have been implemented across 16 modular engineering lessons (`comp-cap-lesson-01` through `comp-cap-lesson-16`), 8 application domains covering all 100 circuit roles, 13 technology comparison rows covering all 33 capacitor types, 23 datasheet parameters, 14 interactive calculators, 12 technical SVG diagrams, 10 safe bench experiments, and a 16-question mastery assessment quiz.

---

## 2. Master Instruction Part-by-Part Coverage Matrix

| Master Instruction Part | Scope & Mandatory Engineering Topics | Implementation Location | Status |
| :--- | :--- | :--- | :--- |
| **Part 1 — Fundamental Principles of Capacitance** | What is a capacitor & capacitance, electric field $E = V/d$, bound dipole polarization, $Q = CV$, $I = C\frac{dV}{dt}$, $E = \frac{1}{2}CV^2$, $\tau = RC$, $X_C = \frac{1}{2\pi fC}$, DC blocking vs. AC passing, ideal vs. practical lumped model ($C + \text{ESR} + \text{ESL} + R_{\text{leak}}$). | `comp-cap-lesson-01` (`capacitorLessonsPart1.ts`) | **100% Complete** |
| **Part 2 — Complete Catalogue of 100 Capacitor Applications** | All 8 domains (A. Power supply & power electronics [1–18], B. Signal processing & analogue [19–36], C. Digital & microcontrollers [37–48], D. Timing & oscillation [49–58], E. Protection & transient management [59–68], F. Communication & RF [69–78], G. Sensors & measurement [79–88], H. Energy storage & specialised [89–100]). Explains role, mechanism, connection, omission failure, oversize/undersize impact, governing equations, typical values, and test methods. | `comp-cap-lesson-07` to `comp-cap-lesson-11` (`capacitorLessonsPart1.ts`, `capacitorLessonsPart2.ts`) + `CAPACITOR_APPLICATION_CATALOGUE` (`capacitorCatalogueAndSpecs.ts`) | **100% Complete** |
| **Part 3 — Complete Guide to 33 Capacitor Types** | All 19 fixed types (C0G/NP0, X7R/X5R/Y5V, wet aluminum electrolytic, solid polymer aluminum, MnO₂ tantalum, polymer tantalum, niobium oxide, polyester PET, polypropylene PP, polycarbonate, polystyrene, PTFE, paper, silver mica, glass, silicon, EDLC supercap, pseudocapacitor, hybrid LIC), 4 variable/varactor types (air, trimmer, vacuum, varactor PN junction diode), and 10 application-specific types (AC motor start, AC motor run, safety Class X, safety Class Y, DC-link, pulse/snubber, RF high-Q, feedthrough, capacitor arrays, axial/radial/SMD). | `comp-cap-lesson-02`, `comp-cap-lesson-03` (`capacitorLessonsPart1.ts`) + `CAPACITOR_TECHNOLOGY_COMPARISON_TABLE` (`capacitorCatalogueAndSpecs.ts`) | **100% Complete** |
| **Part 4 — Electrical Characteristics & Datasheet Guide** | All 23 parameters: Nominal $C$, tolerance, rated DC voltage $V_R$, DC voltage derating & MLCC DC-bias curve, AC voltage rating, ripple current $I_{\text{rms}}$, ESR, ESL, dissipation factor $\tan\delta$, leakage current $I_{\text{leak}}$, insulation resistance $R_{\text{ins}}$, dielectric absorption (soakage), TCC/tempco, temperature range, impedance vs. frequency $|Z(f)|$, SRF $f_{\text{SRF}}$, Q factor, self-heating $\Delta T$, lifetime/endurance hours, surge voltage, polarity markings, failure modes, and IEC 60384-14 safety markings. | `comp-cap-lesson-04` (`capacitorLessonsPart1.ts`) + `CAPACITOR_DATASHEET_PARAMETERS` (`capacitorCatalogueAndSpecs.ts`) | **100% Complete** |
| **Part 5 — Capacitor Networks** | Series ($1/C_{\text{eq}} = \sum 1/C_k$), parallel ($C_{\text{eq}} = \sum C_k$), series-parallel banks, transient capacitive voltage sharing vs. steady-state DC leakage sharing, parallel balancing resistors $R_{\text{bal}}$, RC charging/discharging curves ($1\tau$–$5\tau$), RLC series/parallel resonance, multi-stage decoupling & PDN anti-resonance, charge pumps, and switched-capacitor networks ($R_{\text{eq}} = 1/(f_{\text{clk}}C)$). | `comp-cap-lesson-05` (`capacitorLessonsPart1.ts`) | **100% Complete** |
| **Part 6 — Capacitor Mathematics & Engineering Calculations** | All 17 calculation topics with step-by-step derivations, units, assumptions, and worked numerical examples. Explicitly distinguishes Stored Electrostatic Energy ($E = \frac{1}{2}CV^2$, Joules), Reactive Power ($Q = V_{\text{rms}}I_{\text{rms}} = \omega CV_{\text{rms}}^2$, VAR), and Real Dissipated Power ($P_{\text{real}} = I_{\text{rms}}^2\cdot\text{ESR}$, Watts). | `comp-cap-lesson-06` (`capacitorLessonsPart1.ts`) | **100% Complete** |
| **Part 7 — Practical Capacitor Selection for Real Circuits** | Systematic selection methodology across all 12 circuit domains (Linear PSU, SMPS, Buck, Boost, Flyback, MCU boards, ADC inputs, Audio circuits, RF circuits, Motor circuits, High-voltage circuits, Precision measurement). | `comp-cap-lesson-12` (`capacitorLessonsPart2.ts`) | **100% Complete** |
| **Part 8 — 20 Practical Capacitor Circuit Design Examples** | Complete schematics, component values, design assumptions, step-by-step calculations, operating principles, expected measurements, troubleshooting, and selection limitations for all 20 circuits (Circuits 1–10 in Lesson 13; Circuits 11–20 in Lesson 14). | `comp-cap-lesson-13`, `comp-cap-lesson-14` (`capacitorLessonsPart2.ts`) | **100% Complete** |
| **Part 9 — 14 Interactive Capacitor Calculators** | Range-validated calculation engine (`capacitorCalculatorEngine.ts`) and interactive UI (`CapacitorInteractiveCalculators.tsx`) for all 14 calculators (`calc-cap-01` through `calc-cap-14`). | `capacitorCalculatorEngine.ts`, `CapacitorInteractiveCalculators.tsx` | **100% Complete** |
| **Part 10 — Testing, Measurement & Failure Modes** | Testing with DMM capacitance/resistance modes, 100 kHz ESR meter, LCR bridge ($C_s\text{-}R_s$ vs. $C_p\text{-}R_p$), oscilloscope, function generator + RC setup, and component testers. Explains why a normal DMM capacitance reading never proves a capacitor is healthy. Covers all 8 physical failure modes. | `comp-cap-lesson-15` (`capacitorLessonsPart2.ts`) + `CAPACITOR_FAILURE_MODES`, `CAPACITOR_TROUBLESHOOTING_GUIDE` (`capacitorProjectsAndQuiz.ts`) | **100% Complete** |
| **Part 11 — 10 Safe Practical Laboratory Experiments** | 10 low-voltage ($\le 12\text{ V DC}$) hands-on bench experiments with BOM, design equations, build steps, expected oscilloscope/DMM measurements, and safety rules. | `comp-cap-lesson-16` + `CAPACITOR_PRACTICAL_PROJECTS` (`capacitorProjectsAndQuiz.ts`) | **100% Complete** |
| **Part 12 — Connection With Existing Academy Hardware Projects** | Connects capacitor engineering directly to PC SMPS, Laptop Chargers, XL4016 Buck Converter, Linear Bench PSU, STM32 Blue Pill, ADS1115 ADC, DIY Multimeter, Arduino Uno, ESP32, Sensor Circuits, and Oscilloscope Probe Compensation. | `comp-cap-lesson-16` (`capacitorLessonsPart2.ts`) | **100% Complete** |
| **Part 13 — 12 Technical Diagrams & Visual Learning Cards** | 12 custom interactive SVG schematics and characteristic curves (`diag-cap-01` through `diag-cap-12`) with node voltages, current loops, and pitfalls. | `CapacitorSchematicsSVG.tsx` + `CAPACITOR_CIRCUIT_DIAGRAMS` (`capacitorCatalogueAndSpecs.ts`) | **100% Complete** |
| **Part 14 — 16-Question Mastery Assessment Quiz** | 16 engineering assessment questions covering fundamentals, dielectrics, DC bias, ESR/ESL/SRF, hold-up energy, ripple, safety X/Y, crystal load caps, and bench diagnostics. | `CAPACITOR_QUIZ_BANK` (`capacitorProjectsAndQuiz.ts`) | **100% Complete** |

---

## 3. Mandatory Technical Accuracy Verification

1. **Stored Energy vs. Reactive Power vs. Real Dissipated Power:**
   - Stored electrostatic energy $E = \frac{1}{2}CV^2$ is expressed strictly in **Joules ($\text{J} = \text{W}\cdot\text{s}$)**.
   - Sinusoidal reactive power $Q_{\text{reactive}} = V_{\text{rms}}I_{\text{rms}} = 2\pi f C V_{\text{rms}}^2$ is expressed in **Volt-Amperes Reactive ($\text{VAR}$)** and represents conservative energy exchange twice per AC cycle with zero net heat.
   - Real thermal power dissipation $P_{\text{real}} = I_{\text{rms}}^2 \cdot \text{ESR}$ is expressed in **Watts ($\text{W}$)** and governs internal Joule heating $\Delta T_{\text{core}} = P_{\text{real}} \cdot R_{\theta\text{JA}}$ and Arrhenius lifetime degradation.
2. **Safety Class X vs. Class Y vs. Ordinary Film Capacitors:**
   - Class X1/X2 capacitors are certified for Line-to-Neutral differential-mode mains filtering where short-circuit failure opens the upstream fuse without electrifying the enclosure.
   - Class Y1/Y2 capacitors are certified for Line-to-Earth and primary-to-secondary isolation bridging with mandatory fail-open construction and strict capacitance limits ($\le 4.7\text{ nF}$) to cap $50/60\text{ Hz}$ touch current.
   - Ordinary DC film or ceramic capacitors must never be substituted into Class X or Class Y mains positions.
3. **Varactor Diodes vs. Mechanical Variable Capacitors:**
   - Explicitly teaches that a varactor (varicap) is a reverse-biased semiconductor PN junction diode whose depletion-region width $d(V_R)$ varies with reverse DC bias voltage ($C_j(V_R) = C_{j0}/(1 + V_R/\phi_0)^\gamma$), whereas air/trimmer/vacuum variable capacitors vary plate overlap area $A$ or gap $d$ mechanically.
4. **Why a DMM Capacitance Reading Never Proves a Capacitor is Healthy:**
   - Explains that a degraded electrolytic capacitor can retain $85\%\text{–}95\%$ of its $1\text{ Hz}$ DC charge-slope capacitance on a handheld DMM while its $100\text{ kHz}$ Equivalent Series Resistance ($\text{ESR}$) has risen $20\times$ (from $0.05\text{ }\Omega$ to $>3\text{ }\Omega$), causing severe SMPS ripple and failure.
