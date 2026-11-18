import React from 'react';

/**
 * Chapter 7 original SVG diagrams — Lab 1 (Ohm's law verification) & Lab 2
 * (loaded divider / Thévenin). PROFESSIONAL SCHEMATIC STANDARD (Knight,
 * 2026-11-17): complete labels with the lessons' own numbers only, formula
 * panels with worked lines taken ONLY from the lesson text / worked example /
 * mathematical model / captions, §8 graph rules for the Lab 1 plot, §12
 * honesty notes, bench-panel palette (panels #0B2016/#10291C, edge #1E4634,
 * ink #E6F2EA, copper #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399).
 * Slate palette eliminated. viewBox is 720 wide; fonts >= 16 units.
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

/** Vertical IEC resistor centred at (cx, cy). */
const ResV: React.FC<{ cx: number; cy: number; stroke?: string }> = ({ cx, cy, stroke = INK }) => (
  <rect x={cx - 11} y={cy - 34} width="22" height="68" fill={PANEL} stroke={stroke} strokeWidth="2.5" />
);

/* ---------------- Lab 1: Ohm's law verification ---------------- */

export const Lab1SetupDiagram: React.FC = () => (
  <Svg title="Lab 1 bench wiring: bench supply, ammeter in series, 100 ohm 1 percent 1 watt test resistor, voltmeter clipped directly across the resistor, current limit 200 milliamps" h={786}>
    <Arrow id="ch7a-i1" color={COPPER} />
    <Title>Lab 1 — Bench wiring: one loop, two meters</Title>
    {/* supply */}
    <rect x="24" y="120" width="158" height="150" rx="10" fill={PANEL} stroke={COPPER} strokeWidth="2.5" />
    <text x="103" y="152" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>PSU1 · SUPPLY</text>
    <text x="103" y="180" textAnchor="middle" fontSize="16" fill={INK}>0–30 V adjustable</text>
    <text x="103" y="206" textAnchor="middle" fontSize="16" fill={INK}>step 1.00 → 10.00 V</text>
    <text x="103" y="232" textAnchor="middle" fontSize="16" fill={DIM}>current limit 200 mA</text>
    <text x="103" y="258" textAnchor="middle" fontSize="16" fontWeight="700" fill={ROSE}>+ top · − bottom</text>
    {/* top rail: PSU+ -> ammeter -> TP1 */}
    <line x1="182" y1="140" x2="252" y2="140" stroke={WIRE} strokeWidth="3.5" />
    <path d="M196 128 H238" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#ch7a-i1)" />
    <text x="217" y="116" textAnchor="middle" fontSize="16" fill={COPPER}>I →</text>
    <circle cx="290" cy="140" r="38" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <text x="290" y="149" textAnchor="middle" fontSize="20" fontWeight="700" fill={SKY}>A</text>
    <text x="290" y="94" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>DMM #1 · DC mA · in SERIES</text>
    <text x="290" y="232" textAnchor="middle" fontSize="16" fill={DIM}>red lead in mA jack · fused</text>
    <line x1="328" y1="140" x2="520" y2="140" stroke={WIRE} strokeWidth="3.5" />
    {/* Rx branch */}
    <Dot cx={520} cy={140} color={GREEN} />
    <text x="534" y="124" fontSize="16" fontWeight="700" fill={GREEN}>TP1 · top of R_x (+)</text>
    <line x1="520" y1="140" x2="520" y2="176" stroke={WIRE} strokeWidth="3.5" />
    <ResV cx={520} cy={210} />
    <text x="498" y="204" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>R_x = 100 Ω · 1% · 1 W</text>
    <text x="498" y="230" textAnchor="end" fontSize="16" fill={DIM}>metal film</text>
    <line x1="520" y1="244" x2="520" y2="330" stroke={WIRE} strokeWidth="3.5" />
    <Dot cx={520} cy={330} color={GREEN} />
    <text x="534" y="354" fontSize="16" fontWeight="700" fill={GREEN}>TP2 · bottom of R_x (−)</text>
    {/* return rail + ground */}
    <line x1="520" y1="330" x2="103" y2="330" stroke={WIRE} strokeWidth="3.5" />
    <line x1="103" y1="330" x2="103" y2="270" stroke={WIRE} strokeWidth="3.5" />
    <Gnd x={310} y={330} />
    <text x="310" y="382" textAnchor="middle" fontSize="16" fill={DIM}>ground return · 0 V</text>
    {/* voltmeter */}
    <circle cx="636" cy="235" r="36" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="636" y="244" textAnchor="middle" fontSize="20" fontWeight="700" fill={GREEN}>V</text>
    <text x="636" y="292" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>DMM #2 · DC V</text>
    <text x="636" y="318" textAnchor="middle" fontSize="16" fill={DIM}>input Z &gt; 10 MΩ</text>
    <path d="M606 214 L532 152" stroke={ROSE} strokeWidth="3" />
    <path d="M606 256 L532 322" stroke={INK} strokeWidth="3" />
    <text x="578" y="168" fontSize="16" fill={ROSE}>RED (+) → TP1</text>
    <text x="446" y="300" fontSize="16" fill={INK}>BLACK (−) → TP2</text>
    <text x="360" y="424" textAnchor="middle" fontSize="16" fill={INK}>Voltmeter across R_x ONLY — so the ammeter burden drop never enters V.</text>
    <text x="360" y="450" textAnchor="middle" fontSize="16" fill={DIM}>Wait 2 s after each step for the reading to settle, then log (V_k , I_k).</text>
    {/* sample readings strip */}
    <g>
      <rect x="24" y="466" width="214" height="86" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
      <text x="131" y="496" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>STEP 1 (WORKED EX.)</text>
      <text x="131" y="524" textAnchor="middle" fontSize="16" fill={INK}>1.00 V · 10.02 mA</text>
      <text x="131" y="546" textAnchor="middle" fontSize="16" fill={DIM}>R₁ = 99.80 Ω</text>
    </g>
    <g>
      <rect x="253" y="466" width="214" height="86" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
      <text x="360" y="496" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>STEP 3 (WORKED EX.)</text>
      <text x="360" y="524" textAnchor="middle" fontSize="16" fill={INK}>5.00 V · 50.08 mA</text>
      <text x="360" y="546" textAnchor="middle" fontSize="16" fill={DIM}>R₃ = 99.84 Ω</text>
    </g>
    <g>
      <rect x="482" y="466" width="214" height="86" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
      <text x="589" y="496" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>STEP 5 (WORKED EX.)</text>
      <text x="589" y="524" textAnchor="middle" fontSize="16" fill={INK}>9.00 V · 90.15 mA</text>
      <text x="589" y="546" textAnchor="middle" fontSize="16" fill={DIM}>R₅ = 99.83 Ω</text>
    </g>
    <FormulaPanel
      y={568}
      header="FORMULA — V = I · R, FITTED BY LEAST-SQUARES REGRESSION"
      lines={[
        { t: 'Each point: R_k = V_k / I_k · Worked: R₃ = 5.00 V / 0.05008 A = 99.84 Ω', b: true },
        { t: 'Worked-example mean (5 pts): R_avg = 99.83 Ω · deviation −0.17% (±1% PASS)' },
        { t: 'Full 10-point fit (model): R_exp = 100.2 Ω · error +0.2% · R² = 0.99999' },
      ]}
    />
    <text x="24" y="748" fontSize="16" fill={DIM}>Expected: a straight line through the origin, slope = nominal ±1%.</text>
    <text x="24" y="774" fontSize="16" fill={DIM}>§12 note: idealised wiring — lead / contact resistance is a real error source.</text>
  </Svg>
);

export const Lab1PlotDiagram: React.FC = () => (
  <Svg title="Lab 1 result graph: voltage against current for the five worked-example points, best-fit slope 99.83 ohms, R squared 0.99999" h={716}>
    <Title>Lab 1 result: V against I — the slope IS the resistance</Title>
    {/* axes: origin (140,400); x: I(mA) 0..100 -> 140 + I*4.7 ; y: V 0..10 -> 400 - V*31 */}
    <line x1="140" y1="84" x2="140" y2="400" stroke={LINE} strokeWidth="2.5" />
    <line x1="140" y1="400" x2="662" y2="400" stroke={LINE} strokeWidth="2.5" />
    {[2, 4, 6, 8, 10].map((v) => (
      <g key={v}>
        <line x1="140" y1={400 - v * 31} x2="662" y2={400 - v * 31} stroke={LINE} strokeWidth="1" strokeDasharray="3 6" opacity="0.45" />
        <text x="126" y={400 - v * 31 + 5} textAnchor="end" fontSize="16" fill={DIM}>{v}</text>
      </g>
    ))}
    {[25, 50, 75, 100].map((i) => (
      <text key={i} x={140 + i * 4.7} y="426" textAnchor="middle" fontSize="16" fill={DIM}>{i}</text>
    ))}
    <text x="662" y="452" textAnchor="end" fontSize="16" fill={DIM}>current I (mA) →</text>
    <text x="52" y="242" fontSize="16" fill={DIM} transform="rotate(-90 52 242)" textAnchor="middle">voltage V (V)</text>
    <text x="140" y="110" fontSize="16" fill={DIM}>10 V</text>
    {/* best-fit line through origin, slope 99.83 ohm: at I=100mA, V=9.983 -> (610, 400-309.5=90) */}
    <line x1="140" y1="400" x2="610" y2="91" stroke={COPPER} strokeWidth="3.5" />
    {/* worked-example points: (10.02,1) (30.05,3) (50.08,5) (70.11,7) (90.15,9) */}
    {[[187, 369], [281, 307], [375, 245], [469, 183], [564, 121]].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r="7" fill={SKY} stroke={DARK} strokeWidth="2" />
    ))}
    <text x="196" y="352" fontSize="16" fill={INK}>1.00 V · 10.02 mA</text>
    <text x="384" y="228" fontSize="16" fill={INK}>5.00 V · 50.08 mA</text>
    <text x="430" y="104" fontSize="16" fill={INK}>9.00 V · 90.15 mA</text>
    <text x="330" y="330" fontSize="16" fontWeight="700" fill={COPPER}>slope ΔV/ΔI = R_exp</text>
    {/* how to read */}
    <rect x="24" y="466" width="672" height="58" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="360" y="490" textAnchor="middle" fontSize="16" fill={INK}>HOW TO READ: each dot is one logged (I, V) pair. A straight line</text>
    <text x="360" y="514" textAnchor="middle" fontSize="16" fill={DIM}>through the origin means R is constant — its steepness is R itself.</text>
    <FormulaPanel
      y={540}
      header="FORMULA — LEAST-SQUARES SLOPE + THE LESSON'S TWO FITS"
      lines={[
        { t: 'R_exp = [ N·Σ(V·I) − ΣV·ΣI ] / [ N·ΣI² − (ΣI)² ]  (N = 10 points)', b: true },
        { t: 'Worked example (5 pts): R_avg = 99.83 Ω · deviation −0.17% · PASS' },
        { t: 'Model fit (10 pts, 9.98–99.8 mA): R_exp = 100.2 Ω · R² = 0.99999' },
      ]}
    />
    <text x="24" y="704" fontSize="16" fill={DIM}>§12 note: dots are the worked example's 5 points; the protocol logs 10.</text>
  </Svg>
);

/* ---------------- Lab 2: Loaded voltage divider ---------------- */

export const LabLoadedDividerDiagram: React.FC = () => (
  <Svg title="Lab 2 loaded divider: 12 volt supply, two 10 kilohm resistors, open-circuit 6 volts, Thevenin resistance 5 kilohms, 1 kilohm load leaves 1 volt" h={846}>
    <Arrow id="ch7a-i2" color={COPPER} />
    <Title>Lab 2 — Loaded divider: 6.00 V promised, 1.00 V delivered</Title>
    {/* LEFT: the divider circuit (worked example, 12 V) */}
    <text x="170" y="80" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>THE DIVIDER · V_in = 12.0 V</text>
    <rect x="24" y="150" width="120" height="120" rx="10" fill={PANEL} stroke={COPPER} strokeWidth="2.5" />
    <text x="84" y="182" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>VS1</text>
    <text x="84" y="208" textAnchor="middle" fontSize="16" fill={INK}>12.0 V</text>
    <text x="84" y="234" textAnchor="middle" fontSize="16" fill={DIM}>+ top</text>
    <text x="84" y="258" textAnchor="middle" fontSize="16" fill={DIM}>− bottom</text>
    <line x1="144" y1="162" x2="250" y2="162" stroke={WIRE} strokeWidth="3.5" />
    <path d="M168 150 H224" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#ch7a-i2)" />
    <line x1="250" y1="162" x2="250" y2="186" stroke={WIRE} strokeWidth="3.5" />
    <ResV cx={250} cy={220} />
    <text x="150" y="214" fontSize="16" fill={INK}>R₁ = 10.0 kΩ</text>
    <text x="150" y="238" fontSize="16" fill={DIM}>drop 11.0 V loaded</text>
    <line x1="250" y1="254" x2="250" y2="272" stroke={WIRE} strokeWidth="3.5" />
    <Dot cx={250} cy={282} />
    <text x="264" y="276" fontSize="16" fontWeight="700" fill={GREEN}>TP1 · V_out</text>
    <line x1="250" y1="282" x2="330" y2="282" stroke={WIRE} strokeWidth="3" />
    <line x1="250" y1="282" x2="250" y2="300" stroke={WIRE} strokeWidth="3.5" />
    <ResV cx={250} cy={334} />
    <text x="150" y="328" fontSize="16" fill={INK}>R₂ = 10.0 kΩ</text>
    <text x="150" y="352" fontSize="16" fill={DIM}>in ∥ with R_L</text>
    {/* load branch parallel with R2 */}
    <line x1="330" y1="282" x2="330" y2="300" stroke={WIRE} strokeWidth="3.5" />
    <rect x="319" y="300" width="22" height="68" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="348" y="328" fontSize="16" fontWeight="700" fill={GREEN}>R_L = 1.0 kΩ</text>
    <text x="348" y="352" fontSize="16" fill={DIM}>the load</text>
    <line x1="330" y1="368" x2="330" y2="420" stroke={WIRE} strokeWidth="3.5" />
    <line x1="250" y1="368" x2="250" y2="420" stroke={WIRE} strokeWidth="3.5" />
    <line x1="84" y1="420" x2="330" y2="420" stroke={WIRE} strokeWidth="3.5" />
    <line x1="84" y1="420" x2="84" y2="270" stroke={WIRE} strokeWidth="3.5" />
    <Gnd x={170} y={420} />
    {/* MIDDLE/RIGHT: Thevenin face */}
    <text x="540" y="80" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>ITS THÉVENIN FACE — WHAT THE LOAD SEES</text>
    <rect x="420" y="104" width="276" height="150" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="558" y="134" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>V_th = 6.00 V (open-circuit)</text>
    <text x="558" y="162" textAnchor="middle" fontSize="16" fill={INK}>12.0 V × 10 kΩ / (10 kΩ + 10 kΩ)</text>
    <text x="558" y="196" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>R_th = 5.00 kΩ</text>
    <text x="558" y="224" textAnchor="middle" fontSize="16" fill={INK}>R₁ ∥ R₂ = 10 kΩ ∥ 10 kΩ</text>
    <text x="558" y="246" textAnchor="middle" fontSize="16" fill={DIM}>a 6 V source behind 5 kΩ</text>
    {/* state panels */}
    <g>
      <rect x="420" y="270" width="276" height="118" rx="10" fill={PANEL} stroke={SKY} strokeWidth="2" />
      <text x="558" y="298" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>OPEN — NO LOAD</text>
      <text x="558" y="328" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>V_oc = 6.00 V at TP1</text>
      <text x="558" y="356" textAnchor="middle" fontSize="16" fill={DIM}>DMM alone draws ≈ nothing</text>
    </g>
    <g>
      <rect x="420" y="404" width="276" height="150" rx="10" fill={PANEL} stroke={ROSE} strokeWidth="2" />
      <text x="558" y="432" textAnchor="middle" fontSize="16" fontWeight="700" fill={ROSE}>LOADED — R_L = 1.0 kΩ ✗</text>
      <text x="558" y="462" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>V_L = 1.00 V · sag 83.3%</text>
      <text x="558" y="490" textAnchor="middle" fontSize="16" fill={INK}>P_load = 1.0 mW · P_R₁ = 12.1 mW</text>
      <text x="558" y="518" textAnchor="middle" fontSize="16" fill={DIM}>efficiency 7.6% — heat, not work</text>
      <text x="558" y="544" textAnchor="middle" fontSize="16" fill={DIM}>never power a load from a divider</text>
    </g>
    {/* protocol line */}
    <text x="170" y="486" textAnchor="middle" fontSize="16" fill={INK}>Bench protocol (10.0 V in): V_oc = 5.00 V,</text>
    <text x="170" y="512" textAnchor="middle" fontSize="16" fill={INK}>loads 100 kΩ · 47 kΩ · 10 kΩ · 4.7 kΩ · 1.0 kΩ.</text>
    <text x="170" y="538" textAnchor="middle" fontSize="16" fill={DIM}>Model check: R_L = 10 kΩ → V_L = 3.33 V.</text>
    <FormulaPanel
      y={570}
      header="FORMULA — LOADED DIVIDER IN THÉVENIN FORM"
      lines={[
        { t: 'V_L = V_th × R_L / (R_th + R_L)   ·   R_th = R₁ ∥ R₂ = 5.00 kΩ', b: true },
        { t: 'Worked: V_L = 6.00 × 1.0 kΩ / (5.00 kΩ + 1.0 kΩ) = 1.00 V' },
        { t: 'Half-voltage rule: R_L = R_th → V_L = V_oc / 2 (2.50 V at 5.00 V)' },
      ]}
    />
    <text x="24" y="808" fontSize="16" fill={DIM}>10× rule: keep sag small only when R_L ≥ 10 × R₂ — or buffer it.</text>
    <text x="24" y="834" fontSize="16" fill={DIM}>§12 note: ideal supply (zero output impedance), per the lesson.</text>
  </Svg>
);

export const TheveninMethodDiagram: React.FC = () => (
  <Svg title="The four-measurement Thevenin method: measure open-circuit voltage, find Thevenin resistance by the half-voltage method, predict the loaded voltage, verify with the load clipped on" h={566}>
    <Arrow id="ch7a-method" color={GREEN} />
    <Title>The four-measurement Thévenin method</Title>
    {[
      { t: '1 · V_oc', l1: 'Tap voltage with', l2: 'NO load: 6.00 V', c: SKY },
      { t: '2 · R_th', l1: 'Half-voltage method:', l2: 'R_th = 5.00 kΩ', c: COPPER },
      { t: '3 · PREDICT', l1: 'V_L = V_oc · R_L /', l2: '(R_th + R_L)', c: VIOLET },
      { t: '4 · VERIFY', l1: 'Clip R_L = 1 kΩ on,', l2: 'read 1.00 V', c: GREEN },
    ].map((b, i) => (
      <g key={i}>
        <rect x={22 + i * 174} y="84" width="156" height="128" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2.5" />
        <text x={22 + i * 174 + 78} y="118" textAnchor="middle" fontSize="16" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={22 + i * 174 + 78} y="152" textAnchor="middle" fontSize="16" fill={INK}>{b.l1}</text>
        <text x={22 + i * 174 + 78} y="180" textAnchor="middle" fontSize="16" fill={INK}>{b.l2}</text>
      </g>
    ))}
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${182 + i * 174} 148 H${192 + i * 174}`} stroke={GREEN} strokeWidth="4" markerEnd="url(#ch7a-method)" />
    ))}
    <text x="360" y="248" textAnchor="middle" fontSize="16" fill={DIM}>Measure, don't assume: V_oc and R_th predict every loaded voltage.</text>
    {/* half-voltage + protocol strip */}
    <g>
      <rect x="24" y="268" width="326" height="118" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
      <text x="187" y="298" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>HALF-VOLTAGE CHECK</text>
      <text x="187" y="328" textAnchor="middle" fontSize="16" fill={INK}>R_L = R_th = 5.00 kΩ</text>
      <text x="187" y="356" textAnchor="middle" fontSize="16" fill={DIM}>→ V_L = V_oc / 2 exactly</text>
    </g>
    <g>
      <rect x="370" y="268" width="326" height="118" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
      <text x="533" y="298" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>ON THE BENCH (10.0 V)</text>
      <text x="533" y="328" textAnchor="middle" fontSize="16" fill={INK}>V_oc = 5.00 V → half = 2.50 V</text>
      <text x="533" y="356" textAnchor="middle" fontSize="16" fill={DIM}>sweep R_L, plot V_L vs R_L</text>
    </g>
    <FormulaPanel
      y={402}
      header="FORMULA — THE PREDICTION YOU VERIFY IN STEP 4"
      lines={[
        { t: 'V_L = V_th × R_L / (R_th + R_L) = 6.00 × 1.0 / (5.00 + 1.0)', b: true },
        { t: 'V_L = 1.00 V predicted — then the DMM confirms it (step 4).' },
      ]}
    />
    <text x="24" y="554" fontSize="16" fill={DIM}>R_th by half-voltage — an ohmmeter at the tap reads the off supply too.</text>
  </Svg>
);
