# Resistor Chapter Content & Technical Accuracy Audit Report

**Chapter Title**: *Resistors in Electronics: Complete Practical Guide*  
**Chapter ID**: `chapter-resistors-complete-guide`  
**Category**: `resistors` (Category 1 of 12)  

---

## 1. Complete 16-Lesson Inventory

| Lesson # | Lesson ID | Title | Difficulty | Equations | Worked Examples | Linked Calculators / Schematics |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **01** | `comp-res-lesson-01` | Fundamental Principle, Ohm’s Law, Conductance & Power Dissipation | Beginner | 3 | 1 | `calc-res-01-ohms-power`, `diag-res-01` |
| **02** | `comp-res-lesson-02` | Power Ratings, Thermal Derating Curves, Working Voltage & Pulse Limits | Intermediate | 2 | 1 | `calc-res-02-power-derating` |
| **03** | `comp-res-lesson-03` | Current Control, Series/Parallel Networks & LED Limiting Design | Beginner | 2 | 1 | `calc-res-04-led-limiter`, `calc-res-07-series-parallel`, `diag-res-01` |
| **04** | `comp-res-lesson-04` | Voltage Dividers, Loading Effects, Stiffness Rules & Reference Scaling | Intermediate | 2 | 1 | `calc-res-03-voltage-divider-loading`, `diag-res-02` |
| **05** | `comp-res-lesson-05` | Digital Pull-Up, Pull-Down, Open-Drain & I²C Bus Capacitance Design | Intermediate | 2 | 1 | `diag-res-03` |
| **06** | `comp-res-lesson-06` | Transistor Biasing & MOSFET Gate Drive ($R_G$ vs. $R_{GS}$) Engineering | Intermediate | 2 | 1 | `diag-res-04`, `diag-res-05` |
| **07** | `comp-res-lesson-07` | Op-Amp Feedback Networks, Precision Ratios & RC Timing/Filtering | Intermediate | 2 | 1 | `diag-res-06`, `diag-res-07` |
| **08** | `comp-res-lesson-08` | High-Power & Protection Circuits: Bleeders, Precharge, Snubbers & 4-Wire Kelvin Shunts | Advanced | 3 | 1 | `calc-res-08-kelvin-shunt`, `diag-res-08` |
| **09** | `comp-res-lesson-09` | Wheatstone Bridges, RF Termination ($50\,\Omega$/$75\,\Omega$/$120\,\Omega$) & Audio Attenuators | Advanced | 2 | 1 | — |
| **10** | `comp-res-lesson-10` | Resistor Manufacturing Technologies, Materials & Parasitics | Intermediate | 1 | 1 | 11-Row Technology Comparison Matrix |
| **11** | `comp-res-lesson-11` | Resistor Markings: 4/5/6-Band Colour Codes, SMD EIA-96 & Standard E-Series | Beginner | 1 | 1 | `calc-res-05-color-code`, `calc-res-06-smd-code` |
| **12** | `comp-res-lesson-12` | Variable Resistors: Potentiometers, Rheostats, Trimmers & Digital Pots | Beginner | 1 | 1 | — |
| **13** | `comp-res-lesson-13` | Nonlinear & Specialty Resistive Devices: NTC/PTC Thermistors, LDRs & MOVs | Intermediate | 2 | 1 | — |
| **14** | `comp-res-lesson-14` | Resistor Arrays, High-Voltage Chains, Precision Metrology & SMPS Resistors | Advanced | 1 | 1 | — |
| **15** | `comp-res-lesson-15` | Failure Modes, In-Circuit Measurement Pitfalls & Troubleshooting | Intermediate | 1 | 1 | 6 Failure Modes, 5 Troubleshooting Flows |
| **16** | `comp-res-lesson-16` | Complete Engineering Selection Workflow & Practical Hardware Projects | Advanced | 1 | 1 | 5 Hardware Projects, 16-Question Mastery Quiz |

---

## 2. Complete 24-Application Catalogue Verification

All 24 practical applications from the engineering specification are preserved and structured with governing equations, typical value ranges, selection criteria, failure pitfalls, and device classification:

1. **Current Limiting (LEDs, Zener References, GPIO Protection)** (`app-res-01-current-limiting`)
2. **Voltage Dividers & Reference Scaling** (`app-res-02-voltage-dividers`)
3. **Digital Pull-Up & Pull-Down Networks (I²C, Reset, Open-Drain)** (`app-res-03-pull-up-pull-down`)
4. **BJT Four-Resistor Voltage-Divider Biasing** (`app-res-04-bjt-biasing`)
5. **MOSFET Gate Series ($R_G$) & Gate-to-Source Bleed ($R_{GS}$) Networks** (`app-res-05-mosfet-gate-resistors`)
6. **Operational Amplifier Gain & Feedback Networks** (`app-res-06-opamp-feedback`)
7. **RC Timing, Debouncing & Passive Low-Pass/High-Pass Filtering** (`app-res-07-rc-filters-timing`)
8. **High-Voltage Capacitor Bank Bleeder Resistors** (`app-res-08-bleeder-resistors`)
9. **DC-Link Capacitor Precharge Circuits** (`app-res-09-precharge-circuits`)
10. **RC Snubber Networks for Inductive & Switching Transients** (`app-res-10-rc-snubbers`)
11. **Four-Terminal Kelvin Current-Sense Shunts** (`app-res-11-current-shunts`)
12. **Wheatstone Bridge Precision Sensor Conditioning** (`app-res-12-wheatstone-bridges`)
13. **RF & High-Speed Transmission Line Termination ($50\,\Omega$, $75\,\Omega$, $120\,\Omega$ CAN)** (`app-res-13-rf-termination`)
14. **Matched-Impedance Audio & RF Attenuator Pads ($\pi$, T, Bridged-T)** (`app-res-14-audio-attenuators`)
15. **Resistor Technology Selection (Thin-Film vs. Thick-Film vs. Metal Foil vs. Wirewound)** (`app-res-15-resistor-technologies`)
16. **Variable Resistors: Potentiometers, Rheostats & Trimmers** (`app-res-16-variable-resistors`)
17. **NTC & PTC Thermistors (Temperature Sensing & Inrush Limiting)** (`app-res-17-thermistors`)
18. **Photoresistors / Light-Dependent Resistors (LDR / CdS Cells)** (`app-res-18-ldrs`)
19. **Metal Oxide Varistors (MOVs) — Nonlinear Transient Voltage Clamping** (`app-res-19-movs`)
20. **Matched Resistor Arrays & Integrated Networks** (`app-res-20-resistor-arrays`)
21. **High-Voltage Multi-Resistor Series Chains** (`app-res-21-hv-resistor-chains`)
22. **Precision Metrology & Reference Standards** (`app-res-22-precision-measurement`)
23. **Switch-Mode Power Supply (SMPS) Startup, Current-Sense & Feedback Networks** (`app-res-23-smps-applications`)
24. **Digital Multimeter (DMM) Input Ranging Dividers & Current Shunts** (`app-res-24-multimeter-applications`)

---

## 3. Mandatory Technical Engineering Corrections Verified

| Technical Topic | Engineering Verification | Source Location |
| :--- | :--- | :--- |
| **1. Power Derating & Package Sizing** | Explicitly rejects simplistic universal "$2\times$ power rule" as sufficient by itself. Teaches manufacturer thermal derating curves ($T_A > 70^\circ\text{C}$ linear ramp to $0\%$ at $T_{\max}$), PCB copper pad area, enclosure airflow, maximum working voltage ($V_{\max}$), pulse energy ($E = \int i^2 R\,dt$), and TCR self-heating drift. | `comp-res-lesson-02`, `calc-res-02-power-derating` |
| **2. Strict Device Classification** | Strictly separates: (a) `linear-fixed-passive` (Ohmic resistors), (b) `variable-passive` (potentiometers, trimmers, rheostats), (c) `nonlinear-dependent-passive` (NTC/PTC thermistors, LDRs), and (d) `voltage-clamping-protection` (MOVs, explicitly documented as nonlinear transient surge clampers, NOT ordinary resistors). | `comp-res-lesson-12`, `comp-res-lesson-13`, `resistorCatalogueAndSpecs.ts` |
| **3. Loaded Voltage Dividers** | Derives Thévenin source voltage $V_{\text{th}}$ and source impedance $R_{\text{th}} = R_1 \parallel R_2$, loaded output $V_{\text{out,loaded}} = V_{\text{th}} \frac{R_L}{R_{\text{th}} + R_L}$, 10× (10% error) and 100× (1% error) stiffness rules, and op-amp buffering. | `comp-res-lesson-04`, `calc-res-03-voltage-divider-loading`, `diag-res-02` |
| **4. Digital Pull-Ups & I²C Bus Limits** | Derives exact NXP UM10204 minimum pull-up resistance $R_{p(\min)} = \frac{V_{DD} - V_{OL(\max)}}{I_{OL}}$ and maximum pull-up resistance $R_{p(\max)} = \frac{t_r}{0.8473 \cdot C_b}$ governed by total bus capacitance $C_b$ and maximum rise time $t_r$. | `comp-res-lesson-05`, `diag-res-03` |
| **5. MOSFET Gate Drive ($R_G$ vs. $R_{GS}$)** | Clearly distinguishes series gate damping resistor $R_G$ ($2.2\,\Omega$–$47\,\Omega$, damps $L_{\text{trace}}C_{\text{iss}}$ ringing and controls $dV/dt$) from gate-to-source pull-down $R_{GS}$ ($10\,\text{k}\Omega$–$100\,\text{k}\Omega$, prevents floating gate during MCU tri-state reset), and explains why high-speed power MOSFETs require dedicated gate driver ICs to supply $Q_g$. | `comp-res-lesson-06`, `diag-res-05` |
| **6. Bleeder Resistors & Stored Energy** | Computes stored capacitor bank energy $E = \frac{1}{2}CV_0^2$, time constant $\tau = R_{\text{bleed}}C$, safe discharge time $t_{\text{safe}} = R_{\text{bleed}}C\ln(V_0/V_{\text{safe}})$, continuous power $P = V_0^2/R_{\text{bleed}}$, and series resistor chains for $V_{\max}$ safety. | `comp-res-lesson-08`, `app-res-08-bleeder-resistors` |
| **7. 4-Wire Kelvin Current Shunts** | Explains how 2-wire solder pad and trace resistance ($1.5\,\text{m}\Omega$) introduces $+30\%$ error on a $5\,\text{m}\Omega$ shunt, and how 4-terminal Kelvin force/sense routing isolates the high-current path from the differential sense amplifier. | `comp-res-lesson-08`, `calc-res-08-kelvin-shunt`, `diag-res-08` |
