# Component Engineering Library — Automated Verification & Regression Test Report

**Test Suite**: `scripts/runComponentLibraryTests.ts` + Existing Regression Suites (`scripts/runCurriculumAudit.ts`, `scripts/runSyllabusTests.ts`, `scripts/runMasterTestSuite.ts`)  
**Status**: **ALL TESTS PASSED (0 Failures)**

---

## 1. Component Engineering Library Test Suite (`scripts/runComponentLibraryTests.ts`)

**Command**: `npx tsx scripts/runComponentLibraryTests.ts`  
**Result**: **18 / 18 Passed (0 Failed)**

| Section | Test Case | Status | Verified Details |
| :--- | :--- | :--- | :--- |
| **1. Preservation & Isolation** | Preserves all 85 canonical Stage 0 curriculum lessons | **PASS** | `CURRICULUM_LESSONS.length === 85` |
| **1. Preservation & Isolation** | Preserves all 115 Electronics Syllabus lessons across 26 folders | **PASS** | `getAllSyllabusLessonContexts().length === 115` |
| **1. Preservation & Isolation** | Zero lesson ID collisions with Curriculum or Syllabus | **PASS** | All 16 `comp-res-lesson-*` IDs verified unique |
| **1. Preservation & Isolation** | Isolated progress, bookmark, and note `localStorage` keys | **PASS** | `elec_component_completed_lessons`, `elec_component_bookmarks`, `elec_component_notes` |
| **2. Schema & Chapter Validation** | Validates all 12 Component Categories without error | **PASS** | 12 categories (`resistors` through `protection-components`) validated |
| **2. Schema & Chapter Validation** | Validates complete Resistor Chapter | **PASS** | 19 canonical sections, 16 lessons, 24 applications, 11-row matrix, 8 diagrams, 8 calculators, 5 projects, 16 quiz questions |
| **3. Technical & KaTeX Audit** | All lesson, worked step, and application LaTeX equations render via KaTeX | **PASS** | Every equation verified with `renderKaTeXExpression` (`hasError === false`, zero `katex-error`) |
| **3. Technical & KaTeX Audit** | Distinguishes linear, variable, nonlinear, and MOV protection devices | **PASS** | Verified `linear-fixed-passive`, `variable-passive`, `nonlinear-dependent-passive`, `voltage-clamping-protection` |
| **3. Technical & KaTeX Audit** | Covers loaded dividers, I²C bus capacitance, MOSFET $R_G$ vs $R_{GS}$, Bleeder energy, Kelvin shunts | **PASS** | Verified presence and mathematical accuracy across Lessons 2, 4, 5, 6, 8 |
| **4. Interactive Calculators** | Calculator 1: Ohm’s Law, Conductance & Power | **PASS** | Computes $V=2.2\,\text{V}, P=22\,\text{mW}, G=0.4545\,\text{mS}$ and rejects $R \le 0$ |
| **4. Interactive Calculators** | Calculator 2: Power Rating, Thermal Derating & $V_{\max}$ | **PASS** | Computes $50\%$ linear derating at $112.5^\circ\text{C}$ and flags $V_{\text{applied}} > V_{\max}$ |
| **4. Interactive Calculators** | Calculator 3: Loaded vs. Unloaded Voltage Divider | **PASS** | Computes $V_{\text{th}}=5.00\,\text{V}, R_{\text{th}}=5.00\,\text{k}\Omega, V_{\text{loaded}}=4.00\,\text{V}$ ($-20\%$ sag) |
| **4. Interactive Calculators** | Calculator 4: LED Series & Parallel Current Limiter | **PASS** | Computes $R_{\text{exact}}=160\,\Omega \to 180\,\Omega$ (E24), rejects $V_S \le N \cdot V_F$, warns on shared parallel resistor |
| **4. Interactive Calculators** | Calculator 5: 4-, 5-, and 6-Band Colour-Code Decoder | **PASS** | Decodes $4.7\,\text{k}\Omega \pm 5\%$, $10.0\,\text{k}\Omega \pm 1\%$, $1.00\,\text{k}\Omega \pm 0.1\%\,25\,\text{ppm}/^\circ\text{C}$; rejects Gold in Band 1 |
| **4. Interactive Calculators** | Calculator 6: SMD 3-Digit, 4-Digit, R-Notation & EIA-96 Decoder | **PASS** | Decodes `103` ($10\,\text{k}\Omega$), `4991` ($4.99\,\text{k}\Omega$), `4R7` ($4.7\,\Omega$), `0R22` ($0.22\,\Omega$), `01C` ($10\,\text{k}\Omega$), `68X` ($49.9\,\Omega$), `000` ($0\,\Omega$ jumper) |
| **4. Interactive Calculators** | Calculator 7: Series & Parallel Network Solver | **PASS** | Computes $R_{\text{series}}=600\,\Omega$, $R_{\text{parallel}}=50\,\Omega$, and per-branch power dissipation |
| **4. Interactive Calculators** | Calculator 8: 4-Wire Kelvin Current-Sense Shunt | **PASS** | Computes $V_{\text{sense}}=100\,\text{mV}, V_{\text{out}}=2.00\,\text{V}, P_{\text{shunt}}=2.00\,\text{W}$, and $+30\%$ 2-wire solder error |
| **5. Global Search** | Global search indexes Component Library lessons without loading full chapter bodies | **PASS** | Queries `"kelvin shunt"`, `"bleeder resistor"`, `"eia-96"` return matching `comp-res-lesson-*` entries |

---

## 2. Full Application Regression Suites

| Regression Suite | Command | Result |
| :--- | :--- | :--- |
| **Curriculum Audit** | `npx tsx scripts/runCurriculumAudit.ts` | **PASS** (26 Syllabus Folders, 115 Syllabus Lessons, 85 Canonical Stage 0 Lessons) |
| **Electronics Syllabus Suite** | `npx tsx scripts/runSyllabusTests.ts` | **PASS** (13 / 13 Passed, 0 Failed) |
| **Master Engineering Test Suite** | `npx tsx scripts/runMasterTestSuite.ts` | **PASS** (56 / 56 Assertions Passed, 0 Failed) |
