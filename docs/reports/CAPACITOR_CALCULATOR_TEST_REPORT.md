# CAPACITOR CALCULATOR TEST REPORT

**Project:** Electronics Engineering Academy — Component Engineering Library  
**Chapter:** Chapter 2 — “Capacitors in Electronics: Complete Practical Guide” (`comp-ch-02-capacitors`)  
**Engine Module:** `/src/lib/componentLibrary/calculators/capacitorCalculatorEngine.ts`  
**UI Component:** `/src/components/componentLibrary/CapacitorInteractiveCalculators.tsx`  

---

## 1. Overview of the 14 Interactive Capacitor Calculators

All 14 interactive capacitor calculators are implemented as pure, deterministic, range-validated TypeScript functions in `capacitorCalculatorEngine.ts` and exposed in the interactive workbench tab of `ComponentLibrarySection.tsx`. Every calculator returns:
- Validated numerical outputs with SI unit formatting (`pF`, `nF`, `µF`, `mF`, `F`),
- Step-by-step LaTeX mathematical derivations (`CapacitorCalcStep[]`),
- Engineering safety and design warnings (`warnings: string[]`),
- Explicit physical model assumptions (`assumptions: string[]`), and
- Practical hardware limitations (`limitations: string[]`).

---

## 2. Independent Numerical Verification & Boundary Test Matrix

| # | Calculator ID | Engine Function | Governing Formula | Verified Test Case & Expected Result | Invalid Input Rejection Check | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | `calc-cap-01-capacitance-charge-voltage` | `calculateCapacitanceChargeVoltage` | $Q = CV$, $C_{\text{plate}} = \frac{\varepsilon_0\varepsilon_r A}{d}$ | $C = 47\text{ }\mu\text{F}, V = 12\text{ V} \implies Q = 564.0\text{ }\mu\text{C}$; $\varepsilon_r = 3.2, A = 100\text{ mm}^2, d = 10\text{ }\mu\text{m} \implies C_{\text{plate}} = 283.3\text{ pF}$ | Rejects $C \le 0$, $V < 0$, or division by $0\text{ V}$ | **PASS** |
| **2** | `calc-cap-02-stored-energy` | `calculateStoredCapacitorEnergy` | $E = \frac{1}{2}CV^2 = \frac{1}{2}QV$ | $C = 470\text{ }\mu\text{F}, V = 200\text{ V} \implies E = 9.400\text{ J}$, $Q = 94.0\text{ mC}$, Hazard = `Lethal / High-Energy Hazard (> 10 J or > 60 V)` | Rejects $C \le 0$ or $V < 0$ | **PASS** |
| **3** | `calc-cap-03-rc-time-constant` | `calculateRcTimeConstant` | $\tau = RC$, $t_{5\tau} = 5RC$, $t_r = \tau\ln(9)$ | $R = 10\text{ k}\Omega, C = 10\text{ }\mu\text{F} \implies \tau = 100.0\text{ ms}$, $5\tau = 500.0\text{ ms}$, $t_r(10\%\text{–}90\%) = 219.72\text{ ms}$ | Rejects $R \le 0$ or $C \le 0$; warns when $R > 1\text{ M}\Omega$ with $C \ge 10\text{ }\mu\text{F}$ | **PASS** |
| **4** | `calc-cap-04-rc-charging-discharging` | `calculateRcChargeDischarge` | $v_C(t) = V_S(1 - e^{-t/RC})$, $i_C(t) = \frac{V_S}{R}e^{-t/RC}$ | Charging $V_S = 10\text{ V}, R = 1\text{ k}\Omega, C = 1000\text{ }\mu\text{F}$ at $t = 1000\text{ ms} (1\tau) \implies v_C = 6.3212\text{ V}$, $i_C = 3.6788\text{ mA}$ | Rejects $V \le 0, R \le 0, C \le 0, t < 0$ | **PASS** |
| **5** | `calc-cap-05-capacitive-reactance` | `calculateCapacitiveReactance` | $X_C = \frac{1}{2\pi fC}$, $|Z| = \sqrt{\text{ESR}^2 + (X_L - X_C)^2}$ | $f = 1\text{ kHz}, C = 0.1\text{ }\mu\text{F}, \text{ESR} = 0.05\text{ }\Omega, \text{ESL} = 1.5\text{ nH} \implies X_C = 1591.55\text{ }\Omega$ | Rejects $f \le 0$ or $C \le 0$; warns when $f \ge f_{\text{SRF}}$ | **PASS** |
| **6** | `calc-cap-06-ac-current` | `calculateCapacitorAcCurrent` | $I_{\text{rms}} = 2\pi fC V_{\text{rms}}$, $I_{\text{pulse}} = C\frac{dV}{dt}$ | $C = 2.2\text{ }\mu\text{F}, f = 50\text{ Hz}, V_{\text{rms}} = 230\text{ V}, dV/dt = 100\text{ V/}\mu\text{s} \implies I_{\text{rms}} = 0.1590\text{ A}$, $Q = 36.56\text{ VAR}$, $I_{\text{pulse}} = 220.0\text{ A}$ | Rejects $V_{\text{rms}} \le 0, f \le 0, C \le 0$ | **PASS** |
| **7** | `calc-cap-07-series-capacitors` | `calculateSeriesCapacitors` | $\frac{1}{C_{\text{eq}}} = \sum \frac{1}{C_k}$, $V_k = \frac{Q}{C_k}$ | $C_1 = 100\text{ }\mu\text{F}, C_2 = 100\text{ }\mu\text{F}, V_{\text{total}} = 100\text{ V}, \Delta I_{\text{leak}} = 50\text{ }\mu\text{A} \implies C_{\text{eq}} = 50.0\text{ }\mu\text{F}, V_1 = V_2 = 50.0\text{ V}, R_{\text{bal}} = 100\text{ k}\Omega$ | Rejects $< 2$ capacitors or $C_k \le 0$ | **PASS** |
| **8** | `calc-cap-08-parallel-capacitors` | `calculateParallelCapacitors` | $C_{\text{eq}} = \sum C_k$, $\frac{1}{\text{ESR}_{\text{eq}}} = \sum \frac{1}{\text{ESR}_k}$ | $C = [470, 470]\text{ }\mu\text{F}, \text{ESR} = [80, 80]\text{ m}\Omega, V = 12\text{ V} \implies C_{\text{eq}} = 940.0\text{ }\mu\text{F}, \text{ESR}_{\text{eq}} = 40.0\text{ m}\Omega$ | Rejects $< 2$ capacitors or $V < 0$ | **PASS** |
| **9** | `calc-cap-09-rc-cutoff-frequency` | `calculateRcFilterCutoff` | $f_c = \frac{1}{2\pi RC}$, $|H(jf)|$, $\varphi(f)$ | LPF $R = 1000\text{ }\Omega, C = 159.155\text{ nF}$ at $f = 1000\text{ Hz} \implies f_c = 1000.0\text{ Hz}, \text{Gain} = -3.01\text{ dB}, \varphi = -45.0^\circ$ | Rejects $R \le 0, C \le 0, f \le 0$ | **PASS** |
| **10** | `calc-cap-10-ripple-voltage-estimator` | `calculateRippleVoltageEstimator` | $\Delta V_{\text{total}} = \Delta V_C + \Delta V_{\text{ESR}}$ | Full-wave $I_{\text{load}} = 1.0\text{ A}, f_{\text{line}} = 50\text{ Hz}, C = 1000\text{ }\mu\text{F}, \text{ESR} = 50\text{ m}\Omega \implies \Delta V_C = 10.0\text{ Vpp}, \Delta V_{\text{ESR}} = 0.15\text{ Vpp}$ | Rejects $I \le 0, f \le 0, C \le 0, \text{ESR} < 0$ | **PASS** |
| **11** | `calc-cap-11-capacitor-bank-energy` | `calculateCapacitorBankEnergy` | $C_{\text{bank}} = C_{\text{cell}}\frac{N_p}{N_s}$, $E = \frac{1}{2}C_{\text{bank}}V_{\text{op}}^2$ | $C_{\text{cell}} = 1000\text{ }\mu\text{F}, V_{\text{cell}} = 250\text{ V}, N_s = 2, N_p = 3, V_{\text{op}} = 400\text{ V} \implies C_{\text{bank}} = 1500\text{ }\mu\text{F}, V_{\text{max}} = 500\text{ V}, E = 120.0\text{ J}$ | Rejects $N_s < 1, N_p < 1$; warns when $V_{\text{op}} > 0.8 V_{\text{max}}$ | **PASS** |
| **12** | `calc-cap-12-holdup-time-estimator` | `calculateHoldupTimeEstimator` | $t_{\text{hold}} = \frac{\frac{1}{2}C(V_{\text{nom}}^2 - V_{\min}^2)}{P_{\text{load}}/\eta}$ | $C = 10,000\text{ }\mu\text{F}, V_{\text{nom}} = 24\text{ V}, V_{\min} = 18\text{ V}, P = 50\text{ W}, \eta = 100\% \implies \Delta E = 1.26\text{ J}, t_{\text{hold}} = 25.20\text{ ms}$ | Rejects $V_{\text{nom}} \le V_{\min}$ or $P \le 0$ | **PASS** |
| **13** | `calc-cap-13-rlc-resonance-srf` | `calculateRlcResonance` | $f_0 = \frac{1}{2\pi\sqrt{LC}}$, $Z_0 = \sqrt{\frac{L}{C}}$, $Q = \frac{Z_0}{R}$ | $C = 100\text{ nF}, L = 0.001\text{ }\mu\text{H} (1\text{ nH}), R = 0.02\text{ }\Omega \implies f_0 = 15.9155\text{ MHz}, Z_0 = 0.10\text{ }\Omega, Q = 5.0$ | Rejects $L \le 0, C \le 0, R \le 0$ | **PASS** |
| **14** | `calc-cap-14-esr-ripple-heating` | `calculateEsrRippleHeating` | $P_{\text{ESR}} = I_{\text{rms}}^2\text{ESR}$, $L = L_0 \cdot 2^{(T_{\text{rated}} - T_{\text{core}})/10}$ | $I_{\text{rms}} = 2.0\text{ A}, \text{ESR} = 50\text{ m}\Omega, R_\theta = 25^\circ\text{C/W}, T_{\text{amb}} = 80^\circ\text{C}, T_{\text{rated}} = 105^\circ\text{C}, L_0 = 2000\text{ h} \implies P = 0.20\text{ W}, T_{\text{core}} = 85^\circ\text{C}, L = 8000\text{ h}$ | Rejects $\text{ESR} \le 0, R_\theta \le 0, L_0 \le 0$ | **PASS** |
