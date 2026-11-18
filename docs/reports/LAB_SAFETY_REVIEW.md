# LABORATORY SAFETY REVIEW & CLASSIFICATION MANUAL
**Electronics Engineering Mentor — Safety Engineering Gate**
**Standard:** IEC 61010-1 / NFPA 70E Electrical Laboratory Protocols
**Status:** All Practical Labs & Projects Audited & Formally Classified

---

## 1. Safety Classification Hierarchy
Every practical exercise in the application is assigned an explicit safety tier:

```
[ SAFE_LOW_VOLTAGE_BEGINNER ]
  │  ├── Voltage: ≤ 12V DC (low voltage; the course shorthand "SELV" is used
  │  │             only in this limited sense — in IEC 60364-4-41, SELV is a
  │  │             defined protective measure requiring supply from a safety
  │  │             isolating source with protective separation, and this tier
  │  │             label is a course classification, not an IEC certification)
  │  ├── Current: ≤ 500 mA (bench supply or 9V battery)
  │  ├── Stored Energy: ≤ 0.5 Joules
  │  └── Target: Independent entry-level learners, solderless breadboards
  │
[ LOW_VOLTAGE_SUPERVISED ]
  │  ├── Voltage: 12V to 30V DC (or inductive back-EMF coils)
  │  ├── Current: 500 mA to 3A
  │  ├── Hazards: Inductive flyback spikes, thermal burns on power transistors
  │  └── Target: Guided laboratory study, current-limited bench supplies
  │
[ ADVANCED_LAB_ONLY ]
  │  ├── Voltage: 30V to 60V DC or high-frequency RF power (>5W)
  │  ├── Stored Energy: 0.5J to 10 Joules (large electrolytic banks)
  │  ├── Hazards: Rapid capacitor discharge, thermal hot-spots, RF burns
  │  └── Target: Advanced university / industry workstations with safety shields
  │
[ MAINS_OR_HIGH_VOLTAGE_QUALIFIED_PERSONNEL_ONLY ]
  │  ├── Voltage: > 60V DC or > 30V AC RMS (including 120V/230V AC mains, 320V DC bus)
  │  ├── Hazards: Lethal electric shock, arc flash, probe ground explosion
  │  └── Mandatory Gate: SIMULATION-ONLY for learners of this app. Physical work
  │                        at these voltages belongs exclusively to certified
  │                        qualified personnel in equipped facilities (see §3) —
  │                        it is not part of this course's practical work, and no
  │                        transformer or probe makes it a learner activity.
  │
[ SIMULATION_ONLY ]
  │  ├── Theoretical or destructive scenarios (short-circuits, breakdown tests)
  │  └── Strictly executed inside browser MNA engine without physical wiring.
```

---

## 2. Laboratory Safety Review Across All 26 Folders

| Folder | Lab Title | Operating Limits | Hazards Identified | Classification | Required Controls & PPE |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **01** | Lab 1.1: Ohm's Law & Multimeter | 9.0V DC, 15 mA max | DMM fuse blow if ammeter in parallel | `SAFE_LOW_VOLTAGE_BEGINNER` | CAT II DMM, verify red lead in V/Ω jack before voltage checks |
| **02** | Lab 2.1: RC Time Constant Curve | 5.0V DC, 5 mA max | Reverse electrolytic capacitor polarity | `SAFE_LOW_VOLTAGE_BEGINNER` | Verify capacitor negative stripe to GND |
| **02** | Lab 2.2: Inductor Flyback | 12V DC, 500 mA | High-voltage inductive spike ($>100\text{V}$) | `LOW_VOLTAGE_SUPERVISED` | 1N4007 clamp diode across coil; oscilloscope channel protection |
| **03** | Lab 3.1: Thévenin Verification | 10V DC, 50 mA | Resistor overheating during short-circuit | `SAFE_LOW_VOLTAGE_BEGINNER` | Keep test duration $<5$ s during short-circuit test |
| **04** | Lab 4.1: MOSFET Motor Driver | 12V DC, 2.0A | Motor back-EMF, MOSFET thermal burn | `LOW_VOLTAGE_SUPERVISED` | Schottky flyback diode across motor; heatsink on TO-220 |
| **05** | Lab 5.1: LM358 Op-Amp Bandwidth | $\pm 12\text{V}$ DC, 20 mA | Dual supply polarity reversal | `SAFE_LOW_VOLTAGE_BEGINNER` | Dual bench supply with synchronized current limiting ($50\text{ mA}$) |
| **06** | Lab 6.1: Sallen-Key Active Filter | $\pm 12\text{V}$ DC, 30 mA | Op-amp output clipping | `SAFE_LOW_VOLTAGE_BEGINNER` | Verify input signal $\le 2\text{ V}_{\text{pp}}$ |
| **07** | Lab 7.1: CMOS Logic Propagation | 5.0V DC, 10 mA | Static ESD damage to CMOS gates | `SAFE_LOW_VOLTAGE_BEGINNER` | ESD wrist strap; ground bench mat |
| **08** | Lab 8.1: Tri-State Bus Interfacing | 5.0V DC, 50 mA | Bus contention / high current shoot-through | `SAFE_LOW_VOLTAGE_BEGINNER` | Enable logic before driving data lines |
| **09** | Lab 9.1: Microcontroller GPIO & ISR | 3.3V DC, 100 mA | Exceeding 20 mA GPIO pin rating | `SAFE_LOW_VOLTAGE_BEGINNER` | Current limiting series resistor on all digital inputs/outputs |
| **10** | Lab 10.1: Buck Converter Efficiency | 12V-to-5V, 2.0A | Inductor saturation, hot switching MOSFET | `LOW_VOLTAGE_SUPERVISED` | Bench supply set to 2.5A current limit; thermal probe |
| **11** | Lab 11.1: Isolated SELV Flyback | 12V-to-5V, 1.0A | Leakage spike on primary switch | `LOW_VOLTAGE_SUPERVISED` | Fast RCD clamp; isolated oscilloscope probe |
| **11** | Proj 11: Offline 320V Mains SMPS | 120V/230V AC mains, 320V DC bus | **Lethal shock**, arc fault, scope ground short | `MAINS_OR_HIGH_VOLTAGE_QUALIFIED_PERSONNEL_ONLY` | **SIMULATION-ONLY in this app.** In qualified facilities only: CAT III differential-probe measurement, high-voltage PPE, verified zero-energy discharge before touching (see §3 — an isolation transformer there is a measurement aid for the DUT, never a licence to touch, and never a reason to float an oscilloscope) |
| **12** | Lab 12.1: Microstrip Return Loss | 0 dBm ($1\text{ mW}$), 1 GHz | Sensitive VNA port ESD damage | `LOW_VOLTAGE_SUPERVISED` | DC-block capacitor; torque wrench on SMA connectors |
| **13** | Lab 13.1: Superheterodyne Receiver | 9.0V DC, 50 mA | Local oscillator radiation interference | `SAFE_LOW_VOLTAGE_BEGINNER` | Keep oscillator output shielded |
| **14** | Lab 14.1: Diode IV Curve Tracer | 10V sweep, 100 mA | Reverse breakdown overheating | `SAFE_LOW_VOLTAGE_BEGINNER` | 100 Ω current-sensing shunt in series |
| **15** | Lab 15.1: CMOS Inverter Simulation | 1.8V VDD, internal | Transistor gate dielectric breakdown | `SIMULATION_ONLY` | Run in software simulator |
| **16** | Lab 16.1: PCB Bring-up & Inspection | 5.0V DC, 1.0A | Solder bridge power-to-ground short | `LOW_VOLTAGE_SUPERVISED` | DMM continuity check before first power-on; bench supply CC mode |
| **17** | Lab 17.1: 4-Wire Kelvin Measurement | 1.0A DC pulse | High current contact heating | `LOW_VOLTAGE_SUPERVISED` | Kelvin clips; momentary push button for current pulse |
| **18** | Lab 18.1: PID Motor Speed Control | 12V DC, 1.5A | Mechanical pinch hazard on rotating rotor | `LOW_VOLTAGE_SUPERVISED` | Acrylic motor guard; emergency stop switch |
| **19** | Lab 19.1: FPGA Clock Domain Crossing | 3.3V / 1.2V, 500 mA | FPGA core thermal stress | `SAFE_LOW_VOLTAGE_BEGINNER` | Use manufacturer development board with on-board regulators |
| **20** | Lab 20.1: Nyquist Aliasing Test | 3.3V DC, 20 mA | Input voltage exceeding ADC $V_{\text{ref}}$ | `SAFE_LOW_VOLTAGE_BEGINNER` | Input clamping diode array (Schottky to $V_{DD}$ and GND) |
| **21** | Lab 21.1: Photodiode TIA Circuit | $\pm 5\text{V}$ DC, 10 mA | Laser beam optical exposure hazard | `LOW_VOLTAGE_SUPERVISED` | Class 1 LED or eye-safe diffuse source; laser safety goggles if Class 2+ |
| **22** | Lab 22.1: ESD Protection Clamping | IEC 61000-4-2 Simulator ($\pm 4\text{ kV}$) | High-voltage electrostatic discharge | `ADVANCED_LAB_ONLY` | Grounded test bench; ESD gun safety interlock |
| **23** | Lab 23.1: MLCC DC-Bias Measurement | 50V DC bias, 1 kHz | High DC voltage on capacitor terminals | `LOW_VOLTAGE_SUPERVISED` | Bleeder resistor across bias capacitor; LCR meter DC bias adapter |
| **24** | Lab 24.1: GaN Transistor Switching | 48V DC bus, 5A peak | Nanosecond high $dv/dt$ inductive overshoot | `ADVANCED_LAB_ONLY` | High-bandwidth differential probe; tight coaxial ground connection |
| **25** | Capstones 1–27 | 3.3V to 24V DC | Varied by tier (Beginner to Professional) | `SAFE_LOW_VOLTAGE_BEGINNER` to `LOW_VOLTAGE_SUPERVISED` | Individual safety checklist & power-off verification |
| **26** | Lab 26.1: Probe Grounding Inductance | 5V square wave, 10 MHz | Signal reflection & false ringing | `SAFE_LOW_VOLTAGE_BEGINNER` | Compare 15 cm ground lead vs ground spring tip |

---

## 3. High-Voltage Mains Safety Protocol (Folder 11 Gate)
**MANDATORY SAFETY NOTICE:**
Under no circumstances may an introductory or intermediate learner be instructed to connect physical test probes to unisolated 120V/230V AC mains or 320V DC rectified bus capacitors.

### Strict Requirements for Advanced Supervised Facilities:
1. **Isolating the DUT is not the same as making it safe — and never float the instrument:** In a qualified facility, a 1:1 isolation transformer may power the Unit Under Test (UUT) so that one point of the primary can serve as a measurement reference. It does NOT make the primary side safe to touch: every point of an isolated primary can still sit at lethal potential relative to another point, and removing the earth reference also removes the fault path that lets RCD/GFCI protection trip. The oscilloscope and all other instruments keep their protective earth connected at all times — defeating protective earth ("floating the scope") is prohibited. Primary-side measurement is by properly rated differential probe only (point 2). For learners of this app, none of this applies: mains and 320V bus work is simulation-only.
2. **Oscilloscope Grounding:** Never connect the alligator ground clip of a standard single-ended oscilloscope probe to any primary-side reference. The ground clip is internally connected to Earth ground; connecting it to a floating primary reference causes a catastrophic line-to-earth dead short circuit. A high-voltage active differential probe (rated CAT III 1000V, with a common-mode range and CMRR adequate for the full bus voltage) is mandatory.
3. **Capacitor Discharge Protocol:** High-voltage capacitors must be discharged using an enclosed, adequately rated pulsed-power discharge resistor bank (e.g. $10\text{ k}\Omega$ 50W wirewound with insulated leads), NEVER an undersized 1/4W or 5W carbon resistor. The bank must be rated for the capacitor's stored pulse energy ($\frac{1}{2}CV^2$ — a charged 320V bus bank can store several joules), each resistor's working-voltage rating must exceed the bus voltage (wattage alone is not sufficient), and lead/enclosure insulation must be rated for the bus voltage. After discharging, wait at least one minute and re-verify: dielectric absorption can restore a dangerous fraction of the voltage on large electrolytics. Zero energy must be verified with a CAT III DMM before any physical contact.
