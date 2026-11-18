import React from 'react';

/**
 * Chapter 5 original SVG diagrams — Lessons 3–4 (Non-ohmic devices & experimental verification).
 * PROFESSIONAL SCHEMATIC STANDARD (Knight, 2026-11-17): proper IEC/IEEE
 * symbols, complete labels with the lesson's own numbers only, formula /
 * derivation panels with worked lines taken ONLY from each lesson's text /
 * worked example / mathematical model / circuit diagram, in-diagram titles,
 * §8 graphs with labelled axes + units + marked lesson values + how-to-read
 * notes, §12 honesty notes, and the bench-panel palette (panels
 * #0B2016/#10291C, edge #1E4634, ink #E6F2EA, copper #E8A15C/#CE7F3A,
 * PCB green #4ADE80/#34D399). Slate palette eliminated.
 * viewBox is 720 wide; label fonts >= 15 keep text readable on phones.
 */
const INK = '#E6F2EA';
const DIM = '#9DB8A8';
const SKY = '#38BDF8';
const COPPER = '#E8A15C';
const COPPER2 = '#CE7F3A';
const GREEN = '#4ADE80';
const EMERALD = '#34D399';
const ROSE = '#FB7185';
const VIOLET = '#A78BFA';
const PANEL = '#0B2016';
const PANEL2 = '#10291C';
const EDGE = '#1E4634';
const LINE = '#54755F';
const WIRE = '#B9D6C6';
const DARK = '#071410';

const Svg: React.FC<{ title: string; h?: number; children: React.ReactNode }> = ({ title, h = 560, children }) => (
  <svg viewBox={`0 0 720 ${h}`} className="w-full h-auto" role="img" aria-label={title}>
    <title>{title}</title>
    {children}
  </svg>
);

const Arrow: React.FC<{ id: string; color?: string }> = ({ id, color = SKY }) => (
  <defs>
    <marker id={id} markerWidth="10" markerHeight="10" refX="7" refY="3" orient="auto">
      <path d="M0,0 L8,3 L0,6 Z" fill={color} />
    </marker>
  </defs>
);

const Title: React.FC<{ children: string }> = ({ children }) => (
  <g>
    <text x="24" y="36" fontSize="21" fontWeight="700" fill={INK}>{children}</text>
    <path d="M24 50 H696" stroke={EDGE} strokeWidth="2.5" />
  </g>
);

const FormulaPanel: React.FC<{ y: number; header: string; lines: { t: string; c?: string; b?: boolean }[] }> = ({ y, header, lines }) => (
  <g>
    <rect x="24" y={y} width="672" height={44 + lines.length * 25} rx="10" fill={PANEL2} stroke={COPPER2} strokeWidth="2" />
    <text x="44" y={y + 27} fontSize="15" fontWeight="700" fill={COPPER}>{header}</text>
    {lines.map((l, i) => (
      <text key={i} x="44" y={y + 56 + i * 25} fontSize="16" fontWeight={l.b ? 700 : 400} fill={l.c ?? INK}>{l.t}</text>
    ))}
  </g>
);

const Ground: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g stroke={WIRE} strokeWidth="3">
    <path d={`M${x} ${y} V${y + 12}`} />
    <path d={`M${x - 16} ${y + 12} H${x + 16} M${x - 10} ${y + 20} H${x + 10} M${x - 4} ${y + 28} H${x + 4}`} />
  </g>
);

const Dot: React.FC<{ cx: number; cy: number; color?: string }> = ({ cx, cy, color = COPPER }) => (
  <circle cx={cx} cy={cy} r="6.5" fill={color} stroke={DARK} strokeWidth="2" />
);

/* ---------------- Lesson 3: Non-ohmic devices ---------------- */

export const NonOhmicCurvesDiagram: React.FC = () => (
  <Svg title="Four non-ohmic characteristics: filament, diode, varistor and NTC thermistor, with the lessons own values marked" h={836}>
    <Title>Four devices that refuse to be a single number</Title>
    {/* Panel A: FILAMENT — I vs V, panel (24,70) 330x250 */}
    <rect x="24" y="70" width="330" height="250" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="189" y="98" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>(A) FILAMENT LAMP · I–V</text>
    <line x1="55" y1="118" x2="55" y2="272" stroke={LINE} strokeWidth="2" />
    <line x1="55" y1="272" x2="332" y2="272" stroke={LINE} strokeWidth="2" />
    <text x="63" y="134" fontSize="15" fill={DIM}>I (A)</text>
    <text x="322" y="264" textAnchor="end" fontSize="15" fill={DIM}>V (V)</text>
    <line x1="55" y1="272" x2="150" y2="128" stroke={DIM} strokeWidth="2" strokeDasharray="6 4" />
    <text x="66" y="176" fontSize="15" fill={DIM}>cold slope: 18 Ω</text>
    <path d="M55 272 C110 198, 185 148, 326 130" fill="none" stroke={COPPER} strokeWidth="3.5" />
    <Dot cx={318} cy={132} color={COPPER} />
    <text x="330" y="118" textAnchor="end" fontSize="15" fontWeight="700" fill={COPPER}>hot: 120 V · 0.50 A</text>
    <text x="189" y="310" textAnchor="middle" fontSize="15" fill={DIM}>slope falls as it heats → R 18 Ω → 240 Ω</text>
    {/* Panel B: DIODE — I vs V, panel (366,70) */}
    <rect x="366" y="70" width="330" height="250" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="531" y="98" textAnchor="middle" fontSize="16" fontWeight="700" fill={ROSE}>(B) PN DIODE · I–V</text>
    <line x1="397" y1="118" x2="397" y2="272" stroke={LINE} strokeWidth="2" />
    <line x1="397" y1="272" x2="674" y2="272" stroke={LINE} strokeWidth="2" />
    <text x="405" y="134" fontSize="15" fill={DIM}>I (mA)</text>
    <text x="664" y="264" textAnchor="end" fontSize="15" fill={DIM}>V (V)</text>
    <path d="M397 272 C480 271, 540 267, 575 244 C600 226, 612 188, 618 120" fill="none" stroke={ROSE} strokeWidth="3.5" />
    <line x1="560" y1="272" x2="560" y2="196" stroke={ROSE} strokeWidth="1.8" strokeDasharray="5 4" />
    <text x="560" y="292" textAnchor="middle" fontSize="15" fill={ROSE}>0.7 V knee</text>
    <Dot cx={548} cy={262} color={ROSE} />
    <text x="440" y="252" fontSize="15" fontWeight="700" fill={ROSE}>0.65 V → 72 mA (model)</text>
    <text x="531" y="314" textAnchor="middle" fontSize="15" fill={DIM}>exponential — Shockley equation, panel below</text>
    {/* Panel C: MOV — I vs V symmetric, panel (24,336) */}
    <rect x="24" y="336" width="330" height="250" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="189" y="364" textAnchor="middle" fontSize="16" fontWeight="700" fill={VIOLET}>(C) VARISTOR (MOV) · I–V</text>
    <line x1="55" y1="452" x2="332" y2="452" stroke={LINE} strokeWidth="2" />
    <line x1="189" y1="382" x2="189" y2="540" stroke={LINE} strokeWidth="2" />
    <text x="63" y="398" fontSize="15" fill={DIM}>I</text>
    <text x="324" y="472" textAnchor="end" fontSize="15" fill={DIM}>V</text>
    <path d="M82 540 C148 470, 176 458, 189 452 C202 446, 230 434, 296 382" fill="none" stroke={VIOLET} strokeWidth="3.5" />
    <text x="300" y="404" textAnchor="end" fontSize="15" fill={VIOLET}>+V clamp</text>
    <text x="78" y="524" fontSize="15" fill={VIOLET}>−V clamp</text>
    <text x="189" y="576" textAnchor="middle" fontSize="15" fill={DIM}>idle: over 10 MΩ · surge: conducts sharply</text>
    {/* Panel D: NTC — R vs T, panel (366,336) */}
    <rect x="366" y="336" width="330" height="250" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="531" y="364" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>(D) NTC THERMISTOR · R–T</text>
    <line x1="397" y1="382" x2="397" y2="540" stroke={LINE} strokeWidth="2" />
    <line x1="397" y1="540" x2="674" y2="540" stroke={LINE} strokeWidth="2" />
    <text x="405" y="398" fontSize="15" fill={DIM}>R (Ω)</text>
    <text x="664" y="530" textAnchor="end" fontSize="15" fill={DIM}>T (°C)</text>
    <path d="M397 396 C450 486, 525 528, 668 536" fill="none" stroke={SKY} strokeWidth="3.5" />
    <Dot cx={414} cy={408} color={SKY} />
    <text x="440" y="425" fontSize="15" fontWeight="700" fill={SKY}>cold 25 °C: 10 Ω</text>
    <Dot cx={642} cy={534} color={SKY} />
    <text x="630" y="505" textAnchor="end" fontSize="15" fontWeight="700" fill={SKY}>hot 120 °C: 0.2 Ω</text>
    <text x="531" y="576" textAnchor="middle" fontSize="15" fill={DIM}>inrush limiter values (lesson) — R collapses</text>
    <FormulaPanel
      y={606}
      header="FORMULA — SHOCKLEY: I_D = I_S·(e^(V_D/ηV_T) − 1) · V_T ≈ 26 mV"
      lines={[
        { t: 'Model: I_S = 1 pA, η = 1 → at V_D = 0.65 V: I_D = 72.0 mA', b: true },
        { t: 'Filament (worked): R_hot 240 Ω vs R_cold 18.0 Ω — no single R.', c: DIM },
        { t: 'MOV: I = k·V^α, α ≈ 30–50 — off below clamp, strongly on above.' },
      ]}
    />
    <text x="24" y="792" fontSize="15" fill={DIM}>HOW TO READ: a bent curve has no single R — always quote R at a stated point.</text>
    <text x="24" y="820" fontSize="15" fill={DIM}>§12 note: shapes are the lesson&apos;s idealised characteristics, not measured traces.</text>
  </Svg>
);

export const InrushTimelineDiagram: React.FC = () => (
  <Svg title="Filament inrush: 6.67 amps cold collapsing to 0.5 amps hot in a fraction of a second" h={764}>
    <Arrow id="ch5b-inrush" color={ROSE} />
    <Title>Anatomy of an inrush: the 60 W bulb&apos;s first moments</Title>
    {/* axes: origin (110,400); y: I 0..7 A -> 400 - I*41.4 ; x: time 110..660 */}
    <line x1="110" y1="110" x2="110" y2="400" stroke={LINE} strokeWidth="2.5" />
    <line x1="110" y1="400" x2="660" y2="400" stroke={LINE} strokeWidth="2.5" />
    {[0, 2, 4, 6].map((i) => (
      <g key={i}>
        <line x1="110" y1={400 - i * 41.4} x2="660" y2={400 - i * 41.4} stroke={LINE} strokeWidth="1" strokeDasharray="3 6" opacity="0.45" />
        <text x="98" y={400 - i * 41.4 + 5} textAnchor="end" fontSize="14.5" fill={DIM}>{i}</text>
      </g>
    ))}
    <text x="42" y="255" fontSize="15.5" fill={DIM} transform="rotate(-90 42 255)" textAnchor="middle">current I (A)</text>
    <text x="660" y="428" textAnchor="end" fontSize="15.5" fill={DIM}>time → (a fraction of a second)</text>
    {/* steady line + decay curve */}
    <line x1="110" y1="379" x2="660" y2="379" stroke={GREEN} strokeWidth="2" strokeDasharray="7 5" />
    <path d="M110 124 C200 132, 280 200, 370 300 C450 365, 550 378, 660 379" fill="none" stroke={ROSE} strokeWidth="3.5" />
    <Dot cx={112} cy={126} color={ROSE} />
    <text x="132" y="114" fontSize="16" fontWeight="700" fill={ROSE}>t = 0 · cold 18.0 Ω → I = 6.67 A</text>
    <text x="318" y="208" fontSize="15.5" fill={COPPER}>filament heats → R climbs 18 Ω → 240 Ω</text>
    <text x="660" y="366" textAnchor="end" fontSize="15.5" fontWeight="700" fill={GREEN}>hot: 0.50 A steady (R_hot = 240 Ω)</text>
    {/* state panels */}
    <rect x="24" y="448" width="330" height="86" rx="10" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="189" y="478" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={ROSE}>STATE 1 · SWITCH-ON (COLD)</text>
    <text x="189" y="504" textAnchor="middle" fontSize="15.5" fill={INK}>R = 18.0 Ω · I = 6.67 A · AC peak 9.44 A</text>
    <text x="189" y="526" textAnchor="middle" fontSize="15" fill={DIM}>the violent instant — bulbs fail here</text>
    <rect x="366" y="448" width="330" height="86" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="531" y="478" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={GREEN}>STATE 2 · STEADY (HOT)</text>
    <text x="531" y="504" textAnchor="middle" fontSize="15.5" fill={INK}>R = 240 Ω · I = 0.50 A · P = 60 W</text>
    <text x="531" y="526" textAnchor="middle" fontSize="15" fill={DIM}>filament at about 2500 °C (lesson)</text>
    <FormulaPanel
      y={550}
      header="FORMULA — I_HOT = P/V · R = V/I · I_INRUSH = V/R_COLD"
      lines={[
        { t: 'Hot: I = 60 W / 120 V = 0.50 A → R_hot = 120 / 0.50 = 240 Ω', b: true },
        { t: 'Cold: I_inrush = 120 V / 18.0 Ω = 6.67 A → ratio = 13.3×', c: DIM },
        { t: 'At AC peak (170 V): I_peak = 170 / 18.0 = 9.44 A — worst instant.' },
      ]}
    />
    <text x="24" y="724" fontSize="15" fill={DIM}>HOW TO READ: the spike is brief but 13.3× — switches and fuses are sized for it.</text>
    <text x="24" y="750" fontSize="15" fill={COPPER}>Failure at switch-on: thermal + mechanical shock peaks with the inrush.</text>
  </Svg>
);

/* ---------------- Lesson 4: Experimental verification ---------------- */

export const BenchSetupDiagram: React.FC = () => (
  <Svg title="Bench setup for verifying Ohm's law: ammeter in series, voltmeter clipped directly across the test resistor" h={716}>
    <Arrow id="ch5b-i" color={COPPER} />
    <Title>Bench verification: wire it so the meters cannot lie</Title>
    {/* supply box */}
    <rect x="24" y="150" width="150" height="120" rx="10" fill={PANEL} stroke={COPPER2} strokeWidth="2.5" />
    <text x="99" y="186" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={COPPER}>PSU1 · SUPPLY</text>
    <text x="99" y="212" textAnchor="middle" fontSize="15" fill={INK}>variable 0–10 V</text>
    <text x="99" y="238" textAnchor="middle" fontSize="15" fill={DIM}>+ top · − bottom</text>
    {/* loop wires: top y=170, bottom y=330 */}
    <path d="M174 170 H600 V330 H99 V270" fill="none" stroke={WIRE} strokeWidth="3.5" />
    {/* ammeter in series on top wire */}
    <circle cx="330" cy="170" r="38" fill={PANEL2} stroke={SKY} strokeWidth="2.5" />
    <text x="330" y="178" textAnchor="middle" fontSize="19" fontWeight="700" fill={SKY}>A</text>
    <text x="330" y="122" textAnchor="middle" fontSize="15" fontWeight="700" fill={SKY}>DMM #1 · mA · in SERIES</text>
    {/* current arrow */}
    <path d="M452 170 H512" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#ch5b-i)" />
    <text x="482" y="152" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={COPPER}>I →</text>
    {/* test resistor vertical on right leg */}
    <rect x="589" y="200" width="22" height="64" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
    <text x="600" y="130" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R_x = 470 Ω</text>
    <text x="584" y="222" textAnchor="end" fontSize="16" fontWeight="700" fill={ROSE}>+</text>
    <text x="584" y="258" textAnchor="end" fontSize="16" fontWeight="700" fill={SKY}>−</text>
    <text x="622" y="238" fontSize="15" fill={DIM}>test R</text>
    {/* test points */}
    <Dot cx={600} cy={170} />
    <Dot cx={600} cy={330} />
    <text x="618" y="162" fontSize="15" fontWeight="700" fill={COPPER}>TP1</text>
    <text x="618" y="352" fontSize="15" fontWeight="700" fill={COPPER}>TP2</text>
    {/* ground on return */}
    <Ground x={350} y={330} />
    <text x="376" y="352" fontSize="15" fill={DIM}>GND · 0 V return</text>
    {/* voltmeter across Rx only */}
    <circle cx="452" cy="252" r="38" fill={PANEL2} stroke={GREEN} strokeWidth="2.5" />
    <text x="452" y="260" textAnchor="middle" fontSize="19" fontWeight="700" fill={GREEN}>V</text>
    <path d="M478 224 L592 178" stroke={ROSE} strokeWidth="2.5" />
    <path d="M478 280 L592 322" stroke={DIM} strokeWidth="2.5" />
    <text x="500" y="200" fontSize="15" fill={ROSE}>red probe → TP1 (+)</text>
    <text x="515" y="296" fontSize="15" fill={DIM}>black probe → TP2 (−)</text>
    <text x="452" y="316" textAnchor="middle" fontSize="15" fontWeight="700" fill={GREEN}>DMM #2 · volts · 10 MΩ</text>
    {/* why-here note */}
    <rect x="24" y="392" width="672" height="62" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="360" y="420" textAnchor="middle" fontSize="15.5" fill={INK}>WHY HERE: the voltmeter clips across R_x ONLY — the ammeter&apos;s burden voltage</text>
    <text x="360" y="444" textAnchor="middle" fontSize="15.5" fill={DIM}>stays out of the reading. The ammeter sees R_x current (+ about 0.1 µA leak).</text>
    <FormulaPanel
      y={470}
      header="FORMULA — R = V/I AT EVERY STEP (WORKED EXAMPLE: R_x = 470 Ω)"
      lines={[
        { t: 'Point 5: 10.00 V / 21.28 mA = 469.92 Ω · Point 1: 470.59 Ω', b: true },
        { t: 'Five points average R = 470.16 Ω → standard 470 Ω, E24 (5%)', c: DIM },
        { t: 'Sweep 2, 4, 6, 8, 10 V — log each (V, I) pair, then regress.' },
      ]}
    />
    <text x="24" y="652" fontSize="15" fill={DIM}>Error watch (lesson): burden voltage · 10 MΩ loading · lead R · self-heating.</text>
    <text x="24" y="678" fontSize="15" fill={DIM}>Keep test resistors under 10 kΩ so the 10 MΩ meter barely loads them (lesson).</text>
    <text x="24" y="704" fontSize="15" fill={COPPER}>Safety: stay inside the R_x power rating during the sweep (lesson).</text>
  </Svg>
);

export const RegressionPlotDiagram: React.FC = () => (
  <Svg title="The lesson's five measured points on a V against I plot: slope 470 ohms, a standard E24 value" h={764}>
    <Title>Regression renders the verdict: slope = resistance</Title>
    {/* axes: origin (120,400); x: I 0..25 mA -> 120 + I*20.8 ; y: V 0..11 -> 400 - V*30 */}
    <line x1="120" y1="80" x2="120" y2="400" stroke={LINE} strokeWidth="2.5" />
    <line x1="120" y1="400" x2="650" y2="400" stroke={LINE} strokeWidth="2.5" />
    {[0, 2, 4, 6, 8, 10].map((v) => (
      <g key={v}>
        <line x1="120" y1={400 - v * 30} x2="650" y2={400 - v * 30} stroke={LINE} strokeWidth="1" strokeDasharray="3 6" opacity="0.45" />
        <text x="108" y={400 - v * 30 + 5} textAnchor="end" fontSize="14.5" fill={DIM}>{v}</text>
      </g>
    ))}
    {[0, 5, 10, 15, 20, 25].map((i) => (
      <text key={i} x={120 + i * 20.8} y="428" textAnchor="middle" fontSize="14.5" fill={DIM}>{i}</text>
    ))}
    <text x="44" y="240" fontSize="15.5" fill={DIM} transform="rotate(-90 44 240)" textAnchor="middle">voltage V (V)</text>
    <text x="650" y="456" textAnchor="end" fontSize="15.5" fill={DIM}>current I (mA) →</text>
    {/* best-fit line: V = 0.47016 * I(mA), drawn to I = 23 mA */}
    <line x1="120" y1="400" x2="598" y2="76" stroke={COPPER} strokeWidth="3" />
    {/* measured points: (4.25,2)(8.51,4)(12.76,6)(17.02,8)(21.28,10) */}
    {[[208, 340], [297, 280], [385, 220], [474, 160], [563, 100]].map(([x, y], i) => (
      <Dot key={i} cx={x} cy={y} color={SKY} />
    ))}
    <text x="218" y="330" fontSize="15" fill={SKY}>(4.25 mA, 2 V)</text>
    <text x="395" y="210" fontSize="15" fill={SKY}>(12.76 mA, 6 V)</text>
    <text x="563" y="80" textAnchor="middle" fontSize="15" fill={SKY}>(21.28 mA, 10 V)</text>
    <text x="352" y="140" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>slope ΔV/ΔI = R_exp</text>
    <text x="330" y="386" textAnchor="middle" fontSize="15" fill={DIM}>intercept b ≈ 0 V — the line passes through the origin</text>
    {/* how to read */}
    <rect x="24" y="472" width="672" height="58" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="360" y="498" textAnchor="middle" fontSize="15.5" fill={INK}>HOW TO READ: each dot is one measured (I, V) pair from the bench (Lesson 4 data).</text>
    <text x="360" y="522" textAnchor="middle" fontSize="15.5" fill={DIM}>A straight best-fit line through the origin means V/I never changes — ohmic.</text>
    <FormulaPanel
      y={546}
      header="FORMULA — LEAST SQUARES: R_exp = Σ(I_k−Ī)(V_k−V̄) / Σ(I_k−Ī)²"
      lines={[
        { t: 'Worked data: R_k = 470.59 · 470.04 · 470.22 · 470.04 · 469.92 Ω', b: true },
        { t: 'Mean R = 470.16 Ω · spread within ±0.091% (≈ ±0.09%) · R² ≥ 0.9999 (lesson)', c: DIM },
        { t: 'Model check (100 Ω part): (5.0−1.0)/(50.5−10.1 mA) = 99.01 Ω' },
      ]}
    />
    <text x="360" y="726" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>Verdict: OHMIC — 470.16 Ω is a standard 470 Ω, E24 (5%) resistor.</text>
    <text x="24" y="752" fontSize="15" fill={DIM}>§12 note: real points scatter by instrument uncertainty — R² over 0.999 confirms the law.</text>
  </Svg>
);
