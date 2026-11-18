import React from 'react';

/**
 * Foundational-topic original SVG diagrams — Lessons 1–2 (Ohm's law & voltage
 * dividers). PROFESSIONAL SCHEMATIC STANDARD (Knight, 2026-11-17): complete
 * labels with the lessons' own numbers only, formula panels with worked lines
 * taken ONLY from the lesson text / worked example / mathematical model /
 * captions in curriculumData.ts, §8 graph rules, §12 honesty notes,
 * bench-panel palette (panels #0B2016/#10291C, edge #1E4634, ink #E6F2EA,
 * copper #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399). Slate palette eliminated.
 * viewBox is 720 wide; fonts >= 16 units.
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
    <rect x="24" y={y} width="672" height={44 + lines.length * 26} rx="10" fill={PANEL2} stroke={COPPER2} strokeWidth="2" />
    <text x="44" y={y + 28} fontSize="16" fontWeight="700" fill={COPPER}>{header}</text>
    {lines.map((l, i) => (
      <text key={i} x="44" y={y + 58 + i * 26} fontSize="16" fontWeight={l.b ? 700 : 400} fill={l.c ?? INK}>{l.t}</text>
    ))}
  </g>
);

const Dot: React.FC<{ cx: number; cy: number; color?: string }> = ({ cx, cy, color = COPPER }) => (
  <circle cx={cx} cy={cy} r="6.5" fill={color} stroke={DARK} strokeWidth="2" />
);

const Gnd: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g stroke={INK} strokeWidth="2.5">
    <line x1={x} y1={y} x2={x} y2={y + 10} />
    <line x1={x - 15} y1={y + 10} x2={x + 15} y2={y + 10} />
    <line x1={x - 10} y1={y + 17} x2={x + 10} y2={y + 17} />
    <line x1={x - 5} y1={y + 24} x2={x + 5} y2={y + 24} />
  </g>
);

const ResH: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <rect x={cx - 32} y={cy - 11} width="64" height="22" fill={PANEL} stroke={INK} strokeWidth="2.5" />
);
const ResV: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <rect x={cx - 11} y={cy - 34} width="22" height="68" fill={PANEL} stroke={INK} strokeWidth="2.5" />
);

/* ---------------- Foundational 1: Ohm's law ---------------- */

export const FndOhmsCircuitDiagram: React.FC = () => (
  <Svg title="The foundational Ohm's law loop: 3.3 volts across 150 ohms drives 22 milliamps, 72.6 milliwatts" h={648}>
    <Arrow id="fnda-i" color={COPPER} />
    <Title>Ohm's law — the whole law in one loop</Title>
    {/* loop: left x=180, right x=540, top y=150, bottom y=350 */}
    <line x1="180" y1="150" x2="368" y2="150" stroke={WIRE} strokeWidth="3.5" />
    <ResH cx={400} cy={150} />
    <line x1="432" y1="150" x2="540" y2="150" stroke={WIRE} strokeWidth="3.5" />
    <line x1="540" y1="150" x2="540" y2="350" stroke={WIRE} strokeWidth="3.5" />
    <line x1="180" y1="350" x2="540" y2="350" stroke={WIRE} strokeWidth="3.5" />
    <line x1="180" y1="150" x2="180" y2="222" stroke={WIRE} strokeWidth="3.5" />
    <line x1="180" y1="278" x2="180" y2="350" stroke={WIRE} strokeWidth="3.5" />
    {/* battery symbol in the left leg: long plate (+) / short thick plate (−) */}
    <line x1="152" y1="228" x2="208" y2="228" stroke={INK} strokeWidth="3" />
    <line x1="164" y1="244" x2="196" y2="244" stroke={INK} strokeWidth="7" />
    <line x1="180" y1="228" x2="180" y2="222" stroke={WIRE} strokeWidth="3.5" />
    <line x1="180" y1="244" x2="180" y2="278" stroke={WIRE} strokeWidth="3.5" />
    <text x="128" y="206" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>VS1 = 3.3 V DC</text>
    <text x="128" y="232" textAnchor="middle" fontSize="16" fill={DIM}>+ top · − bottom</text>
    <text x="128" y="300" textAnchor="middle" fontSize="16" fill={DIM}>GPIO source</text>
    {/* resistor labels + polarity */}
    <text x="400" y="118" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R1 = 150 Ω</text>
    <text x="352" y="176" fontSize="16" fontWeight="700" fill={ROSE}>+</text>
    <text x="440" y="176" fontSize="16" fontWeight="700" fill={SKY}>−</text>
    <text x="400" y="200" textAnchor="middle" fontSize="16" fill={DIM}>V_R1 = 3.3 V across it</text>
    {/* current arrow on the top rail */}
    <path d="M228 138 H318" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#fnda-i)" />
    <text x="273" y="118" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>I = 22 mA</text>
    {/* nodes / test points */}
    <Dot cx={180} cy={150} color={GREEN} />
    <text x="180" y="92" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>TP1 · 3.3 V rail</text>
    <Gnd x={360} y={350} />
    <text x="360" y="402" textAnchor="middle" fontSize="16" fill={DIM}>0 V · GND return</text>
    <text x="540" y="402" textAnchor="middle" fontSize="16" fill={DIM}>same 22 mA all round</text>
    {/* measurement strip */}
    <rect x="24" y="424" width="672" height="58" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="360" y="448" textAnchor="middle" fontSize="16" fill={INK}>MEASURE (DMM): V across R1, TP1 to GND = 3.30 V · I in SERIES = 22.0 mA</text>
    <text x="360" y="472" textAnchor="middle" fontSize="16" fill={DIM}>Never put the ammeter in parallel — its near-0 Ω shunt is a short.</text>
    <FormulaPanel
      y={498}
      header="FORMULA — V = I × R · P = V × I = I²R (WORKED EXAMPLE)"
      lines={[
        { t: 'I = V / R = 3.3 V / 150 Ω = 0.022 A = 22 mA', b: true },
        { t: 'P = V × I = 3.3 V × 0.022 A = 72.6 mW · a ¼ W (250 mW) part at ≈29%' },
      ]}
    />
    <text x="24" y="636" fontSize="16" fill={DIM}>§12 note: ideal source; R constant at constant temperature (the lesson).</text>
  </Svg>
);

export const FndOhmsTriangleDiagram: React.FC = () => (
  <Svg title="The Ohm's law triangle and power formulas: cover the unknown, read the formula, worked with 3.3 volts, 150 ohms and 22 milliamps" h={616}>
    <Title>Cover the unknown — the triangle gives the formula</Title>
    {/* triangle */}
    <path d="M210 96 L330 296 H90 Z" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <line x1="126" y1="228" x2="294" y2="228" stroke={SKY} strokeWidth="2.5" />
    <line x1="210" y1="228" x2="210" y2="296" stroke={SKY} strokeWidth="2.5" />
    <text x="210" y="196" textAnchor="middle" fontSize="26" fontWeight="700" fill={COPPER}>V</text>
    <text x="166" y="278" textAnchor="middle" fontSize="26" fontWeight="700" fill={GREEN}>I</text>
    <text x="254" y="278" textAnchor="middle" fontSize="26" fontWeight="700" fill={ROSE}>R</text>
    <text x="210" y="336" textAnchor="middle" fontSize="16" fill={DIM}>V on top · I and R below</text>
    <text x="210" y="362" textAnchor="middle" fontSize="16" fill={DIM}>bar = divide · side-by-side = multiply</text>
    {/* the three readings, worked with the lesson's loop numbers */}
    <rect x="380" y="84" width="316" height="86" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="538" y="114" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>Cover V → V = I × R</text>
    <text x="538" y="142" textAnchor="middle" fontSize="16" fill={INK}>check: 0.022 A × 150 Ω = 3.3 V</text>
    <rect x="380" y="186" width="316" height="86" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="538" y="216" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>Cover I → I = V / R</text>
    <text x="538" y="244" textAnchor="middle" fontSize="16" fill={INK}>3.3 V / 150 Ω = 22 mA</text>
    <rect x="380" y="288" width="316" height="86" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="538" y="318" textAnchor="middle" fontSize="16" fontWeight="700" fill={ROSE}>Cover R → R = V / I</text>
    <text x="538" y="346" textAnchor="middle" fontSize="16" fill={INK}>3.3 V / 0.022 A = 150 Ω</text>
    {/* power panel */}
    <rect x="24" y="398" width="672" height="86" rx="10" fill={PANEL2} stroke={VIOLET} strokeWidth="2" />
    <text x="360" y="428" textAnchor="middle" fontSize="16" fontWeight="700" fill={VIOLET}>ADD POWER: P = V × I = I²R = V² / R</text>
    <text x="360" y="458" textAnchor="middle" fontSize="16" fill={INK}>This loop: P = 3.3 V × 0.022 A = 72.6 mW in R1</text>
    <text x="360" y="524" textAnchor="middle" fontSize="16" fill={INK}>Three quantities, one triangle — every DC problem starts here.</text>
    <text x="360" y="552" textAnchor="middle" fontSize="16" fill={DIM}>Worked lines use Lesson 1's loop: 3.3 V · 150 Ω · 22 mA.</text>
    <text x="24" y="596" fontSize="16" fill={DIM}>§12 note: the triangle is a memory aid for ohmic parts at fixed temperature.</text>
  </Svg>
);

/* ---------------- Foundational 2: Voltage dividers ---------------- */

export const FndDividerCircuitDiagram: React.FC = () => (
  <Svg title="The foundational divider: 12 volts in, 8.7 kilohms over 3.3 kilohms gives 3.30 volts out, 1 milliamp quiescent, Thevenin resistance 2.39 kilohms" h={668}>
    <Arrow id="fnda-iq" color={COPPER} />
    <Title>Two resistors, any voltage you like</Title>
    {/* main vertical string at x=210 */}
    <circle cx="210" cy="86" r="7" fill={PANEL} stroke={COPPER} strokeWidth="2.5" />
    <text x="232" y="80" fontSize="16" fontWeight="700" fill={COPPER}>V_in terminal · +12.0 V</text>
    <text x="232" y="104" fontSize="16" fill={DIM}>battery / supply rail</text>
    <line x1="210" y1="93" x2="210" y2="126" stroke={WIRE} strokeWidth="3.5" />
    <path d="M222 140 V196" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#fnda-iq)" />
    <text x="238" y="172" fontSize="16" fontWeight="700" fill={COPPER}>I_q = 1.0 mA ↓</text>
    <ResV cx={210} cy={160} />
    <text x="140" y="148" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>R1 = 8.7 kΩ</text>
    <text x="140" y="174" textAnchor="end" fontSize="16" fill={DIM}>top · drops 8.7 V</text>
    <line x1="210" y1="194" x2="210" y2="222" stroke={WIRE} strokeWidth="3.5" />
    <Dot cx={210} cy={232} />
    <text x="140" y="226" textAnchor="end" fontSize="16" fontWeight="700" fill={GREEN}>TP1 · V_out</text>
    <text x="140" y="252" textAnchor="end" fontSize="16" fill={DIM}>probe here</text>
    <line x1="210" y1="232" x2="430" y2="232" stroke={WIRE} strokeWidth="3.5" />
    <circle cx="442" cy="232" r="7" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="464" y="226" fontSize="16" fontWeight="700" fill={GREEN}>V_out = 3.30 V</text>
    <text x="464" y="252" fontSize="16" fill={DIM}>output terminal</text>
    <line x1="210" y1="232" x2="210" y2="266" stroke={WIRE} strokeWidth="3.5" />
    <ResV cx={210} cy={300} />
    <text x="140" y="288" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>R2 = 3.3 kΩ</text>
    <text x="140" y="314" textAnchor="end" fontSize="16" fill={DIM}>bottom · drops 3.3 V</text>
    <line x1="210" y1="334" x2="210" y2="372" stroke={WIRE} strokeWidth="3.5" />
    <Gnd x={210} y={372} />
    <text x="232" y="392" fontSize="16" fill={DIM}>GND · 0 V</text>
    {/* side facts */}
    <rect x="430" y="288" width="266" height="118" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="563" y="318" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>WHAT THE LOAD SEES</text>
    <text x="563" y="348" textAnchor="middle" fontSize="16" fill={INK}>R_th = R1 ∥ R2 = 2.39 kΩ</text>
    <text x="563" y="376" textAnchor="middle" fontSize="16" fill={DIM}>stiffness of this output</text>
    <text x="360" y="448" textAnchor="middle" fontSize="16" fill={INK}>Drawn at R1 = 8.7 kΩ → 3.30 V. (8.66 kΩ E96 pick → 3.31 V.)</text>
    <FormulaPanel
      y={470}
      header="FORMULA — V_out = V_in × R2 / (R1 + R2) (WORKED EXAMPLE)"
      lines={[
        { t: 'V_out = 12.0 V × 3.3 kΩ / (8.7 kΩ + 3.3 kΩ) = 3.30 V', b: true },
        { t: 'I_q = 12.0 V / 12.0 kΩ = 1.0 mA · R_th = 8.7 ∥ 3.3 = 2.39 kΩ' },
        { t: 'Ratio sets the voltage; the values set current + stiffness.' },
      ]}
    />
    <text x="24" y="656" fontSize="16" fill={DIM}>§12 note: unloaded (open-circuit) values — any load sags V_out (next visual).</text>
  </Svg>
);

export const FndLoadingSagDiagram: React.FC = () => (
  <Svg title="Divider loading sag: unloaded 3.30 volts, a load equal to the Thevenin resistance 2.39 kilohms halves it to 1.65 volts, ten times Thevenin sags only 9 percent to 3.00 volts" h={640}>
    <Title>The sag: your load joins the divider</Title>
    <text x="24" y="84" fontSize="16" fill={DIM}>Bar length = V_out at TP1. Full width = the unloaded 3.30 V.</text>
    {/* bar 1 */}
    <text x="24" y="124" fontSize="16" fontWeight="700" fill={SKY}>UNLOADED — NO LOAD</text>
    <rect x="24" y="138" width="560" height="42" rx="8" fill={PANEL} stroke={SKY} strokeWidth="2" />
    <rect x="24" y="138" width="560" height="42" rx="8" fill={SKY} opacity="0.5" />
    <text x="600" y="166" fontSize="16" fontWeight="700" fill={INK}>3.30 V</text>
    {/* bar 2 */}
    <text x="24" y="222" fontSize="16" fontWeight="700" fill={COPPER}>LOAD = R_th = 2.39 kΩ — IN PARALLEL WITH R2</text>
    <rect x="24" y="236" width="560" height="42" rx="8" fill={PANEL} stroke={COPPER} strokeWidth="2" />
    <rect x="24" y="236" width="280" height="42" rx="8" fill={COPPER} opacity="0.55" />
    <text x="320" y="264" fontSize="16" fontWeight="700" fill={INK}>1.65 V — HALVED</text>
    {/* bar 3 */}
    <text x="24" y="320" fontSize="16" fontWeight="700" fill={GREEN}>LOAD = 10 × R_th = 23.9 kΩ</text>
    <rect x="24" y="334" width="560" height="42" rx="8" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <rect x="24" y="334" width="509" height="42" rx="8" fill={GREEN} opacity="0.5" />
    <text x="549" y="362" fontSize="16" fontWeight="700" fill={INK}>3.00 V</text>
    <text x="24" y="404" fontSize="16" fill={DIM}>Third bar: 3.00 V is −9% below 3.30 V — the caption's 10× case.</text>
    <rect x="24" y="420" width="672" height="58" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="360" y="444" textAnchor="middle" fontSize="16" fill={INK}>HOW TO READ: the load parallels R2, so V_out always falls.</text>
    <text x="360" y="468" textAnchor="middle" fontSize="16" fill={DIM}>Equal load = half gone; 10× load = only 9% gone.</text>
    <FormulaPanel
      y={494}
      header="FORMULA — V_loaded = V_open × R_L / (R_th + R_L), R_th = 2.39 kΩ"
      lines={[
        { t: 'R_L = R_th: 3.30 × 2.39 / (2.39 + 2.39) = 1.65 V', b: true },
        { t: 'R_L = 10 × R_th: 3.30 × 23.9 / (2.39 + 23.9) = 3.00 V (−9%)' },
      ]}
    />
    <text x="24" y="628" fontSize="16" fill={DIM}>Fix: divider current ≈10× load current — or buffer with an op-amp.</text>
  </Svg>
);
