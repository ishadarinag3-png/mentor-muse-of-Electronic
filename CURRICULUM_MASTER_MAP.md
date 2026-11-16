# CURRICULUM MASTER MAP
**Electronics Engineering Mentor — 26-Folder Authoritative Master Hierarchy**
**Architecture Version:** 4.1.0-reconciled
**Levels:** 4 Core Engineering Levels | **Folders:** 26 Total Domains

---

## Master Progression Structure

```
LEVEL 1 — FOUNDATION (Folders 01 to 05)
 ├── 01 Electronics Foundations
 ├── 02 Basic Components
 ├── 03 Circuit Analysis
 ├── 04 Analog Electronics
 └── 05 Operational Amplifiers & Comparators

LEVEL 2 — CORE ELECTRONICS (Folders 06 to 10)
 ├── 06 Analog Filters & Signal Processing
 ├── 07 Digital Electronics
 ├── 08 Computer Hardware & Digital Systems
 ├── 09 Microcontrollers & Embedded Systems
 └── 10 Power Electronics

LEVEL 3 — ADVANCED & SPECIALIZED (Folders 11 to 21)
 ├── 11 SMPS & Power Supply Engineering
 ├── 12 RF & High-Frequency Electronics
 ├── 13 Communication Electronics
 ├── 14 Semiconductor Physics & Devices
 ├── 15 IC Design & VLSI
 ├── 16 PCB Design & Hardware Engineering
 ├── 17 Electronic Instrumentation & Measurement
 ├── 18 Control Systems & Robotics
 ├── 19 FPGA & Digital System Design
 ├── 20 Mixed-Signal & Data Converters
 └── 21 Optoelectronics & Photonics

LEVEL 4 — PROFESSIONAL PRACTICE & CAPSTONES (Folders 22 to 26)
 ├── 22 EMC & Reliability
 ├── 23 Professional Hardware Engineering
 ├── 24 Electronics Research & Emerging Technologies
 ├── 25 Capstone Design Projects
 └── 26 Laboratory Manuals & Workbenches
```

---

## Detailed Folder, Module, Chapter & Lesson Inventory

### Level 1 — Foundation

#### Folder 01: Electronics Foundations
- **Prerequisites:** Basic arithmetic, physical concept of matter & atoms
- **Module 01-01:** Charge, Voltage & Electrical Potential
  - **Chapter 01-01-01:** The Physical Nature of Charge & Voltage
    - **Topic 01-01-01-01:** Voltage: The Electrical Water Pressure
      - `lesson-01-voltage-pressure`: Voltage Explained Practically: Electrical Pressure
        - *Prerequisites:* None (Entry Point)
        - *Math Model:* $V(b) - V(a) = -\int_a^b \vec{E} \cdot d\vec{l}$, $V = \frac{W}{Q}$
        - *Safety:* `SAFE_LOW_VOLTAGE_BEGINNER`
- **Module 01-02:** Ohm's Law, Resistance & Joule Heating
  - **Chapter 01-02-01:** Ohm's Law in Action
    - **Topic 01-02-01-01:** Ohm's Law Practical & Thermal Limits
      - `lesson-01-ohms-law-practical`: Ohm's Law: What Happens When You Change Resistor Values
        - *Prerequisites:* `lesson-01-voltage-pressure`
        - *Math Model:* $V = I \times R$, $P = I^2 R = \frac{V^2}{R}$
        - *Safety:* `SAFE_LOW_VOLTAGE_BEGINNER`
- **Module 01-03:** DC Circuit Loops & Kirchhoff's Laws
  - **Chapter 01-03-01:** Kirchhoff's Laws
    - **Topic 01-03-01-01:** KCL & KVL Loop Analysis
      - `lesson-01-kcl-kvl-loops`: Kirchhoff's Voltage & Current Laws in Real Circuits
        - *Prerequisites:* `lesson-01-ohms-law-practical`
        - *Math Model:* $\sum I_{\text{in}} = \sum I_{\text{out}}$, $\sum V_{\text{drops}} = \sum V_{\text{sources}}$
        - *Safety:* `SAFE_LOW_VOLTAGE_BEGINNER`
- **Lab 1.1:** Hands-on Multimeter Continuity & Ohm’s Law Verification (Kingbright WP7113ID LED, 470 Ω resistor, 0.104W safe dissipation).
- **Project 1:** Dual-Rail Polarity & Continuity Tester.

#### Folder 02: Basic Components
- **Prerequisites:** Folder 01 Foundations
- **Module 02-01:** Capacitors & Dielectrics
  - **Chapter 02-01-01:** Capacitor Physics & Transient Charging
    - **Topic 02-01-01-01:** Capacitors: How They Store Charge and Block DC
      - `lesson-02-capacitor-charging`: Capacitors Explained Practically: The Electrical Water Bucket
        - *Math Model:* $Q = C \times V$, $i(t) = C \frac{dv(t)}{dt}$, $\tau = R \times C$
        - *Safety:* `SAFE_LOW_VOLTAGE_BEGINNER`
- **Module 02-02:** Inductors & Magnetic Storage
  - **Chapter 02-02-01:** Inductance & Inductive Kickback
    - **Topic 02-02-01-01:** Inductors & Back-EMF Flyback Protection
      - `lesson-02-inductor-backemf`: Inductors & Flyback Spikes: Taming the Magnetic Kick
        - *Math Model:* $v(t) = L \frac{di(t)}{dt}$, $E = \frac{1}{2} L I^2$
        - *Safety:* `LOW_VOLTAGE_SUPERVISED`
- **Module 02-03:** Diodes & Semiconductor Switching
  - **Chapter 02-03-01:** PN Junction & Rectification
    - **Topic 02-03-01-01:** Diodes: One-Way Valves for Electricity
      - `lesson-02-diode-rectifier`: Diodes Explained: From AC to Smooth DC
        - *Math Model:* Shockley Diode Equation $I_D = I_S \left( e^{\frac{q V_D}{n k_B T}} - 1 \right)$
        - *Safety:* `SAFE_LOW_VOLTAGE_BEGINNER`
- **Lab 2.1:** Capacitor RC Charge Curve & Time Constant (τ = R × C) Oscilloscope Measurement.
- **Project 2:** Linear Unregulated AC-to-DC Bench Supply with Bridge Rectifier.

#### Folder 03: Circuit Analysis
- **Prerequisites:** Folder 01 Foundations, Folder 02 Components
- **Module 03-01:** Voltage Dividers & Thévenin Equivalents
  - **Chapter 03-01-01:** Thévenin Theorem & Loading
    - **Topic 03-01-01-01:** Voltage Divider Loading & Thévenin Resistance
      - `lesson-03-thevenin-loading`: Voltage Dividers Under Load & Thévenin Resistance
        - *Math Model:* $V_{\text{th}} = V_{\text{in}} \frac{R_2}{R_1 + R_2}$, $R_{\text{th}} = \frac{R_1 R_2}{R_1 + R_2}$, $V_{\text{load}} = V_{\text{th}} \frac{R_L}{R_{\text{th}} + R_L}$
        - *Safety:* `SAFE_LOW_VOLTAGE_BEGINNER`
- **Lab 3.1:** Thévenin Equivalent Circuit Experimental Verification & Max Power Transfer.
- **Project 3:** High-Precision 0–10V Adjustable Calibration Voltage Reference.

#### Folder 04: Analog Electronics
- **Prerequisites:** Folder 01 Foundations, Folder 02 Components, Folder 03 Circuit Analysis
- **Module 04-01:** Transistors as Switches (BJT & MOSFET)
  - **Chapter 04-01-01:** MOSFET Switching & Low-Side Drive
    - **Topic 04-01-01-01:** MOSFET Switch Circuit Design
      - `lesson-04-mosfet-switch`: Power MOSFET as a Switch: Controlling Amps with Millivolts
        - *Math Model:* $P_{\text{cond}} = I_D^2 \times R_{DS(\text{on})}$, $P_{\text{sw}} = \frac{1}{2} V_{DD} I_D (t_r + t_f) f_{\text{sw}}$
        - *Fact Check Note:* $V_{GS(\text{th})}$ is a $250\,\mu\text{A}$ threshold test, not an operating gate drive.
        - *Safety:* `LOW_VOLTAGE_SUPERVISED`
- **Module 04-02:** Linear BJT Amplification
  - **Chapter 04-02-01:** Common-Emitter Small-Signal Amplification
    - **Topic 04-02-01-01:** Common-Emitter BJT Amplifier
      - `lesson-04-bjt-ce-amplifier`: The Common-Emitter BJT Amplifier: Voltage Gain Demystified
        - *Math Model:* $A_v = -\frac{g_m (R_C \parallel R_L)}{1 + g_m R_E}$, $g_m = \frac{I_C}{V_T} \approx \frac{I_C}{26\,\text{mV}}$
        - *Safety:* `SAFE_LOW_VOLTAGE_BEGINNER`
- **Lab 4.1:** N-Channel MOSFET Motor Switching with Flyback Clamping.
- **Project 4:** Class-AB 10W Discrete Audio Power Amplifier.

#### Folder 05: Operational Amplifiers & Comparators
- **Prerequisites:** Folder 04 Analog Electronics
- **Module 05-01:** Ideal Op-Amps & Negative Feedback
  - **Chapter 05-01-01:** Inverting & Non-Inverting Op-Amp Amplifiers
    - **Topic 05-01-01-01:** Op-Amp Golden Rules & Amplifiers
      - `lesson-05-opamp-golden-rules`: Op-Amps Explained: The Two Golden Rules
        - *Math Model:* Non-Inverting $A_v = 1 + \frac{R_f}{R_{\text{in}}}$, Inverting $A_v = -\frac{R_f}{R_{\text{in}}}$
        - *Safety:* `SAFE_LOW_VOLTAGE_BEGINNER`
- **Module 05-02:** Comparators & Positive Feedback (Hysteresis)
  - **Chapter 05-02-01:** Schmitt Triggers & Noise Immunity
    - **Topic 05-02-01-01:** Schmitt Trigger Hysteresis
      - `lesson-05-schmitt-trigger`: Schmitt Trigger: Banishing Noise with Positive Feedback
        - *Math Model:* $\Delta V = (V_{OH} - V_{OL}) \frac{R_{\text{in}}}{R_{\text{in}} + R_f}$
        - *Safety:* `SAFE_LOW_VOLTAGE_BEGINNER`
- **Lab 5.1:** LM358 Non-Inverting Amplifier Gain vs Bandwidth (GBW) Verification.
- **Project 5:** Precision Thermocouple Signal Conditioning Front-End.

---

### Level 2 — Core Electronics (Folders 06 to 10)
- **Folder 06: Analog Filters & Signal Processing**
  - RC low-pass/high-pass, Sallen-Key 2nd-order active filters, Butterworth/Chebyshev alignments, Bode plots.
  - *Lab 6.1:* 2nd-Order Sallen-Key Active Low-Pass Filter (TL072, $f_c = 1\,\text{kHz}$, $-40\,\text{dB/dec}$).
  - *Project 6:* Active Linkwitz-Riley 4th-Order 24dB/octave Subwoofer Crossover.
- **Folder 07: Digital Electronics**
  - CMOS logic families, 74HC vs 74HCT thresholds, propagation delay, switch contact bounce & RC/Schmitt debounce.
  - *Lab 7.1:* 74HC00 NAND Logic Gating & Prop Delay Measurement.
  - *Project 7:* 4-Digit 7-Segment Digital Stopwatch with 555 Timebase & 74HC390 BCD Counter.
- **Folder 08: Computer Hardware & Digital Systems**
  - Tri-state buses, address decoding, memory mapped I/O, synchronous registers, metastability & dual-flip-flop synchronizers.
  - *Lab 8.1:* Tri-State Bus Interfacing with 74HC245 Bus Transceiver.
  - *Project 8:* Breadboard 8-bit Microcomputer Datapath with ALU and Program Counter.
- **Folder 09: Microcontrollers & Embedded Systems**
  - GPIO electrical characteristics, timer hardware, PWM motor control, I²C protocol (NXP UM10204 pull-up calculation).
  - *Lab 9.1:* Bare-Metal GPIO & Timer Interrupt Service Routine on STM32 / Arduino.
  - *Project 9:* Closed-Loop PID Temperature Controller with Thermistor and LCD Display.
- **Folder 10: Power Electronics**
  - Buck, boost, and buck-boost topologies; inductor volt-second balance; switch losses; synchronous rectification.
  - *Lab 10.1:* Asynchronous Buck Converter Efficiency & Inductor Ripple Current Measurement.
  - *Project 10:* High-Efficiency 12V-to-5V 3A Synchronous Buck Converter with MP2307.

---

### Level 3 — Advanced & Specialized (Folders 11 to 21)
- **Folder 11: SMPS & Power Supply Engineering**
  - Flyback, forward, LLC resonant converters; coupled inductors vs transformers; RCD snubbers; isolated TL431 opto feedback.
  - *Safety Gate:* All primary mains work designated `MAINS_OR_HIGH_VOLTAGE_QUALIFIED_PERSONNEL_ONLY`. Beginners use low-voltage isolated SELV simulators.
  - *Lab 11.1:* Isolated 12V-to-5V Flyback Converter Waveform & RCD Clamping.
  - *Project 11:* 30W Universal Offline Flyback Power Supply with Isolated Secondary.
- **Folder 12: RF & High-Frequency Electronics**
  - Transmission line characteristic impedance $Z_0$, microstrip geometry, reflections, return loss, VSWR, Smith Chart.
- **Folder 13: Communication Electronics**
  - Modulation (AM, FM, FSK, QAM), superheterodyne receiver architecture, RF mixing, IF filtering, AGC.
- **Folder 14: Semiconductor Physics & Devices**
  - Bandgap energy, carrier drift & diffusion, Fermi level, depletion capacitance, GaN heterostructures & 2DEG.
- **Folder 15: IC Design & VLSI**
  - CMOS inverter sizing, logical effort, static timing analysis (STA), setup/hold slack, DRC/LVS physical signoff.
- **Folder 16: PCB Design & Hardware Engineering**
  - Schematic capture, stackup design, return current paths, ground plane split traps, via parasitics, differential pairs.
- **Folder 17: Electronic Instrumentation & Measurement**
  - 4-wire Kelvin low-resistance sensing, oscilloscope probe grounding inductance, LCR measurement, calibration uncertainty.
- **Folder 18: Control Systems & Robotics**
  - Transfer functions, Laplace transforms, Bode/Nyquist stability criteria, PID loop tuning with anti-windup.
- **Folder 19: FPGA & Digital System Design**
  - Verilog RTL modeling, synchronous design, Clock-Domain Crossing (CDC), asynchronous FIFOs, STA closure.
- **Folder 20: Mixed-Signal & Data Converters**
  - Nyquist sampling theorem, aliasing, SAR vs Sigma-Delta ADCs, ENOB, quantization noise, reference buffering.
- **Folder 21: Optoelectronics & Photonics**
  - Photodiode photovoltaic vs photoconductive modes, Transimpedance Amplifiers (TIA), dark current, optical transceivers.

---

### Level 4 — Professional Practice & Capstones (Folders 22 to 26)
- **Folder 22: EMC & Reliability**
  - Conducted/radiated EMI, TVS diodes, common-mode chokes, IEC 61000-4-2 ESD protection, MTBF derating.
- **Folder 23: Professional Hardware Engineering**
  - MLCC DC-bias capacitance derating, worst-case tolerance stackups, second-sourcing, BOM lifecycle management.
- **Folder 24: Electronics Research & Emerging Technologies**
  - GaN/SiC wide-bandgap physics, 2DEG high-mobility electron transport, silicon photonics, chiplet packaging.
- **Folder 25: Capstone Design Projects**
  - Multi-tier capstone projects from low-voltage DC supplies to full mixed-signal IoT nodes with schematics, BOMs, and verification rubrics.
- **Folder 26: Laboratory Manuals & Workbenches**
  - CAT ratings, oscilloscope probe ground clip resonance traps, instrument loading correction, rigorous lab safety procedures.
