import React from 'react';

/**
 * Foundational-topic original SVG diagrams — Lessons 3–4 (RC filters & op-amps).
 * PROFESSIONAL SCHEMATIC STANDARD (Knight, 2026-11-17): complete labels with
 * the lessons' own numbers only, formula panels with worked lines taken ONLY
 * from the lesson text / worked example / mathematical model / captions in
 * curriculumData.ts, §8 graph rules for the Bode plot, §12 honesty notes,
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

/* ---------------- Foundational 3: RC low-pass filter ---------------- */

export const FndRcLowpassDiagram: React.FC = () => (
  <Svg title="The RC low-pass filter: 15.9 kilohms and 10 nanofarads cut at 1 kilohertz, time constant 159 microseconds" h={660}>
    <Arrow id="fndb-sig" color={COPPER} />
    <Title>One resistor, one capacitor, one cutoff</Title>
    {/* circuit: y=170 main line */}
    <circle cx="52" cy="170" r="7" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <text x="24" y="140" fontSize="16" fontWeight="700" fill={SKY}>V_in · AC sine</text>
    <text x="24" y="240" fontSize="16" fill={DIM}>bench: 1 Vpp</text>
    <line x1="59" y1="170" x2="238" y2="170" stroke={WIRE} strokeWidth="3.5" />
    <path d="M120 158 H200" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#fndb-sig)" />
    <text x="160" y="204" textAnchor="middle" fontSize="16" fill={COPPER}>signal →</text>
    <ResH cx={270} cy={170} />
    <text x="270" y="140" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R1 = 15.9 kΩ</text>
    <line x1="302" y1="170" x2="452" y2="170" stroke={WIRE} strokeWidth="3.5" />
    <Dot cx={452} cy={170} color={GREEN} />
    <text x="452" y="140" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>TP1 · V_out node</text>
    <line x1="452" y1="170" x2="620" y2="170" stroke={WIRE} strokeWidth="3.5" />
    <circle cx="632" cy="170" r="7" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="560" y="216" fontSize="16" fontWeight="700" fill={GREEN}>V_out terminal</text>
    {/* capacitor to ground */}
    <line x1="452" y1="170" x2="452" y2="222" stroke={WIRE} strokeWidth="3.5" />
    <line x1="424" y1="226" x2="480" y2="226" stroke={INK} strokeWidth="3.5" />
    <line x1="424" y1="238" x2="480" y2="238" stroke={INK} strokeWidth="3.5" />
    <line x1="452" y1="238" x2="452" y2="276" stroke={WIRE} strokeWidth="3.5" />
    <Gnd x={452} y={276} />
    <text x="492" y="230" fontSize="16" fontWeight="700" fill={INK}>C1 = 10 nF</text>
    <text x="492" y="256" fontSize="16" fill={DIM}>to ground</text>
    <text x="24" y="292" fontSize="16" fill={DIM}>Scope: Ch1 on V_in, Ch2 on TP1 — ground clip to GND only.</text>
    {/* behaviour panels */}
    <rect x="24" y="316" width="326" height="104" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="187" y="346" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>LOW frequencies — PASS</text>
    <text x="187" y="376" textAnchor="middle" fontSize="16" fill={INK}>C looks open → signal passes</text>
    <text x="187" y="402" textAnchor="middle" fontSize="16" fill={DIM}>almost untouched</text>
    <rect x="370" y="316" width="326" height="104" rx="10" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="533" y="346" textAnchor="middle" fontSize="16" fontWeight="700" fill={ROSE}>HIGH frequencies — SHUNTED</text>
    <text x="533" y="376" textAnchor="middle" fontSize="16" fill={INK}>C is a path to ground →</text>
    <text x="533" y="402" textAnchor="middle" fontSize="16" fill={DIM}>signal is shunted away</text>
    <FormulaPanel
      y={436}
      header="FORMULA — f_c = 1 / (2πRC) · τ = RC (WORKED EXAMPLE)"
      lines={[
        { t: 'f_c = 1 / (2π × 15.9 kΩ × 10 nF) ≈ 1.0 kHz · τ = 159 µs', b: true },
        { t: 'At f_c: V_out = 70.7% of V_in (−3 dB), phase lag −45°' },
        { t: 'Design line: C = 10 nF chosen → R = 15.9 kΩ (pick 15.8 kΩ, 1%)' },
      ]}
    />
    <text x="24" y="648" fontSize="16" fill={DIM}>§12 note: ideal R and C; real capacitors drift with bias + temperature.</text>
  </Svg>
);

export const FndBodePlotDiagram: React.FC = () => (
  <Svg title="Bode magnitude plot of the RC low-pass: flat at 0 dB, minus 3 dB at the 1 kilohertz cutoff, minus 20 dB per decade after" h={664}>
    <Title>The Bode plot: the filter's fingerprint</Title>
    {/* axes: x log freq 10..100k mapped 140..650; y dB 0..-40 mapped 120..360 (6 per dB) */}
    <line x1="140" y1="120" x2="140" y2="360" stroke={LINE} strokeWidth="2.5" />
    <line x1="140" y1="360" x2="650" y2="360" stroke={LINE} strokeWidth="2.5" />
    {[0, -10, -20, -30, -40].map((db) => (
      <g key={db}>
        <line x1="140" y1={120 + (-db) * 6} x2="650" y2={120 + (-db) * 6} stroke={LINE} strokeWidth="1" strokeDasharray="3 6" opacity="0.4" />
        <text x="126" y={120 + (-db) * 6 + 5} textAnchor="end" fontSize="16" fill={DIM}>{db}</text>
      </g>
    ))}
    <text x="48" y="240" fontSize="16" fill={DIM} transform="rotate(-90 48 240)" textAnchor="middle">gain (dB)</text>
    {[['10 Hz', 140], ['100 Hz', 268], ['1 kHz', 395], ['10 kHz', 523], ['100 kHz', 650]].map(([t, x]) => (
      <text key={t as string} x={x as number} y="386" textAnchor="middle" fontSize="16" fill={DIM}>{t}</text>
    ))}
    <text x="650" y="412" textAnchor="end" fontSize="16" fill={DIM}>frequency (Hz) — log scale →</text>
    {/* response curve: flat 0 dB, -3 dB at (395,138), then -20 dB/dec */}
    <path d="M140 120 H340 C362 120, 378 126, 395 138 C440 172, 485 222, 523 246 C570 292, 615 330, 650 360" fill="none" stroke={SKY} strokeWidth="3.5" />
    <text x="232" y="104" fontSize="16" fontWeight="700" fill={GREEN}>passband: 0 dB</text>
    <Dot cx={395} cy={138} color={COPPER} />
    <text x="430" y="104" fontSize="16" fontWeight="700" fill={COPPER}>f_c = 1 kHz · −3 dB</text>
    <text x="430" y="128" fontSize="16" fill={COPPER}>output = 70.7% · −45°</text>
    <text x="500" y="196" fontSize="16" fontWeight="700" fill={SKY}>−20 dB / decade</text>
    <text x="650" y="222" textAnchor="end" fontSize="16" fill={DIM}>×0.1 voltage per ×10 f</text>
    <text x="24" y="452" fontSize="16" fill={INK}>Marked values: 10 kHz ≈ 10% out (−20 dB) · 100 kHz ≈ 1% out.</text>
    {/* how to read */}
    <rect x="24" y="466" width="672" height="58" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="360" y="490" textAnchor="middle" fontSize="16" fill={INK}>HOW TO READ: find f on the log axis, go up to the curve,</text>
    <text x="360" y="514" textAnchor="middle" fontSize="16" fill={DIM}>then left to read the gain in dB at that frequency.</text>
    <FormulaPanel
      y={540}
      header="FORMULA — THIS FILTER: f_c = 1 / (2πRC) ≈ 1.0 kHz"
      lines={[
        { t: 'R1 = 15.9 kΩ · C1 = 10 nF · τ = RC = 159 µs (Lesson 3)', b: true },
        { t: 'Phase: −45° at f_c, heading for −90° well above f_c.' },
      ]}
    />
  </Svg>
);

/* ---------------- Foundational 4: Op-amps (inverting amplifier) ---------------- */

export const FndInvertingAmpDiagram: React.FC = () => (
  <Svg title="The inverting amplifier: Rin 10 kilohms, Rf 100 kilohms, gain minus 10, plus 0.25 volts in gives minus 2.50 volts out, virtual ground at the minus input, plus minus 12 volt supplies" h={692}>
    <Arrow id="fndb-iin" color={COPPER} />
    <Title>Gain from two resistors: −R_f / R_in</Title>
    {/* feedback path (drawn first, behind) */}
    <line x1="290" y1="196" x2="290" y2="116" stroke={WIRE} strokeWidth="3.5" />
    <line x1="290" y1="116" x2="388" y2="116" stroke={WIRE} strokeWidth="3.5" />
    <ResH cx={420} cy={116} />
    <line x1="452" y1="116" x2="550" y2="116" stroke={WIRE} strokeWidth="3.5" />
    <line x1="550" y1="116" x2="550" y2="204" stroke={WIRE} strokeWidth="3.5" />
    <text x="420" y="88" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R_f = 100 kΩ</text>
    {/* input path */}
    <circle cx="36" cy="196" r="7" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <text x="24" y="166" fontSize="16" fontWeight="700" fill={SKY}>V_in = +0.25 V</text>
    <text x="24" y="240" fontSize="16" fill={DIM}>input terminal</text>
    <line x1="43" y1="196" x2="148" y2="196" stroke={WIRE} strokeWidth="3.5" />
    <path d="M64 184 H128" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#fndb-iin)" />
    <ResH cx={180} cy={196} />
    <text x="180" y="166" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R_in = 10 kΩ</text>
    <text x="180" y="240" textAnchor="middle" fontSize="16" fill={COPPER}>I_in = 25 µA →</text>
    <line x1="212" y1="196" x2="330" y2="196" stroke={WIRE} strokeWidth="3.5" />
    <Dot cx={290} cy={196} color={COPPER} />
    <text x="290" y="282" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>virtual ground ≈ 0 V</text>
    <text x="290" y="306" textAnchor="middle" fontSize="16" fill={DIM}>TP1 · probe the − node</text>
    {/* op-amp triangle: base x=330 (y 150..290), apex (460,220) */}
    <path d="M330 150 L330 290 L460 220 Z" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="346" y="204" fontSize="22" fontWeight="700" fill={ROSE}>−</text>
    <text x="346" y="262" fontSize="22" fontWeight="700" fill={GREEN}>+</text>
    <text x="395" y="228" textAnchor="middle" fontSize="16" fill={DIM}>U1</text>
    {/* + input to ground */}
    <line x1="290" y1="196" x2="290" y2="254" stroke={WIRE} strokeWidth="3.5" />
    <line x1="290" y1="254" x2="330" y2="254" stroke={WIRE} strokeWidth="3.5" />
    <line x1="290" y1="254" x2="290" y2="330" stroke={WIRE} strokeWidth="3.5" />
    <Gnd x={290} y={330} />
    {/* supply pins: stubs from the triangle's top / bottom edges */}
    <line x1="372" y1="176" x2="372" y2="150" stroke={WIRE} strokeWidth="3" />
    <text x="372" y="140" textAnchor="middle" fontSize="16" fontWeight="700" fill={ROSE}>+12 V</text>
    <line x1="372" y1="264" x2="372" y2="330" stroke={WIRE} strokeWidth="3" />
    <text x="372" y="356" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>−12 V</text>
    <text x="500" y="356" textAnchor="middle" fontSize="16" fill={DIM}>dual supplies U1</text>
    {/* output */}
    <line x1="460" y1="220" x2="550" y2="220" stroke={WIRE} strokeWidth="3.5" />
    <Dot cx={550} cy={220} />
    <line x1="550" y1="220" x2="628" y2="220" stroke={WIRE} strokeWidth="3.5" />
    <circle cx="640" cy="220" r="7" fill={PANEL} stroke={VIOLET} strokeWidth="2.5" />
    <text x="560" y="188" fontSize="16" fontWeight="700" fill={VIOLET}>V_out</text>
    <text x="560" y="262" fontSize="16" fontWeight="700" fill={VIOLET}>= −2.50 V</text>
    <text x="560" y="286" fontSize="16" fill={DIM}>output terminal</text>
    <FormulaPanel
      y={392}
      header="FORMULA — A_v = −R_f / R_in (WORKED EXAMPLE)"
      lines={[
        { t: 'A_v = −100 kΩ / 10 kΩ = −10 · V_out = −10 × +0.25 V = −2.50 V', b: true },
        { t: 'I_in = 0.25 V / 10 kΩ = 25 µA — all of it flows through R_f.' },
        { t: 'The minus sign is the inversion (180° phase flip).' },
      ]}
    />
    <text x="24" y="572" fontSize="16" fill={DIM}>Bench check (lesson): 1 kHz, 100 mVpp in → 1.0 Vpp out, inverted.</text>
    <text x="24" y="598" fontSize="16" fill={DIM}>§12 note: ideal op-amp (golden rules). Real parts stop ≈1.5 V</text>
    <text x="24" y="624" fontSize="16" fill={DIM}>short of the rails — −2.50 V sits safely inside ±12 V.</text>
    <text x="24" y="662" fontSize="16" fill={DIM}>Add 0.1 µF bypass capacitors at U1's supply pins on a real board.</text>
  </Svg>
);

export const FndSignalJourneyDiagram: React.FC = () => (
  <Svg title="Signal journey through the inverting amplifier: 25 microamps in through Rin, none into the op-amp input, the same 25 microamps through Rf dropping 2.50 volts, output minus 2.50 volts" h={616}>
    <Arrow id="fndb-j" color={GREEN} />
    <Title>Follow the 25 µA: the golden rules at work</Title>
    {[
      { t: '1 · INPUT', l1: '+0.25 V drives', l2: 'I = 0.25 / 10 kΩ', l3: '= 25 µA', c: SKY },
      { t: '2 · THE NODE', l1: 'input takes ≈ 0 A,', l2: 'so all 25 µA', l3: 'turns via R_f', c: COPPER },
      { t: '3 · FEEDBACK', l1: '25 µA × 100 kΩ', l2: '= 2.50 V drop', l3: 'across R_f', c: VIOLET },
      { t: '4 · OUTPUT', l1: '2.50 V below node:', l2: 'V_out = −2.50 V', l3: 'gain −10', c: GREEN },
    ].map((b, i) => (
      <g key={i}>
        <rect x={22 + i * 174} y="84" width="156" height="136" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2.5" />
        <text x={22 + i * 174 + 78} y="118" textAnchor="middle" fontSize="16" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={22 + i * 174 + 78} y="152" textAnchor="middle" fontSize="16" fill={INK}>{b.l1}</text>
        <text x={22 + i * 174 + 78} y="180" textAnchor="middle" fontSize="16" fill={INK}>{b.l2}</text>
        <text x={22 + i * 174 + 78} y="208" textAnchor="middle" fontSize="16" fill={INK}>{b.l3}</text>
      </g>
    ))}
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${182 + i * 174} 152 H${192 + i * 174}`} stroke={GREEN} strokeWidth="4" markerEnd="url(#fndb-j)" />
    ))}
    <text x="360" y="262" textAnchor="middle" fontSize="16" fill={INK}>The op-amp moves its output to keep the − input at 0 V.</text>
    <text x="360" y="288" textAnchor="middle" fontSize="16" fill={DIM}>Golden rules: V+ ≈ V−, and the inputs draw no current.</text>
    <FormulaPanel
      y={312}
      header="FORMULA — THE SAME JOURNEY IN NUMBERS"
      lines={[
        { t: 'I = V_in / R_in = 0.25 V / 10 kΩ = 25 µA (none enters U1)', b: true },
        { t: 'V_Rf = 25 µA × 100 kΩ = 2.50 V → V_out = 0 − 2.50 = −2.50 V' },
        { t: 'Check: A_v = −R_f / R_in = −10 · −10 × 0.25 V = −2.50 V ✓' },
      ]}
    />
    <text x="24" y="490" fontSize="16" fill={DIM}>Saturation check: |−2.50 V| is well inside the ±12 V rails — linear.</text>
    <text x="24" y="516" fontSize="16" fill={DIM}>§12 note: ideal model — a real input draws a small bias current.</text>
    <text x="360" y="560" textAnchor="middle" fontSize="16" fill={INK}>Two golden rules, one journey — every op-amp circuit explained.</text>
  </Svg>
);
