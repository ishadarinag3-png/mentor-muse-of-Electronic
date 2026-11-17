import React from 'react';

/**
 * Chapter 3 original SVG diagrams — Lessons 17–20.
 * PROFESSIONAL SCHEMATIC STANDARD (Knight, 2026-11-17): proper IEC/IEEE
 * symbols, complete labels with the lesson's own numbers only, formula
 * panels with worked lines taken ONLY from each lesson's text / worked
 * example / circuit diagram / visual captions, in-diagram titles, the
 * terminal V–I graph drawn to the §8 graph standard, and the bench-panel
 * palette (panels #0B2016/#10291C, edge #1E4634, ink #E6F2EA,
 * copper #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399).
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

const ResH: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <rect x={cx - 32} y={cy - 11} width="64" height="22" fill={PANEL} stroke={INK} strokeWidth="2.5" />
);
const ResV: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <rect x={cx - 11} y={cy - 32} width="22" height="64" fill={PANEL} stroke={INK} strokeWidth="2.5" />
);
const BatV: React.FC<{ x: number; cy: number }> = ({ x, cy }) => (
  <g>
    <line x1={x - 30} y1={cy - 7} x2={x + 30} y2={cy - 7} stroke={INK} strokeWidth="3" />
    <line x1={x - 14} y1={cy + 7} x2={x + 14} y2={cy + 7} stroke={INK} strokeWidth="7" />
  </g>
);
const BatH: React.FC<{ cx: number; y: number }> = ({ cx, y }) => (
  <g>
    <line x1={cx - 7} y1={y - 26} x2={cx - 7} y2={y + 26} stroke={INK} strokeWidth="3" />
    <line x1={cx + 7} y1={y - 13} x2={cx + 7} y2={y + 13} stroke={INK} strokeWidth="7" />
  </g>
);
const Dot: React.FC<{ cx: number; cy: number; color?: string }> = ({ cx, cy, color = COPPER }) => (
  <circle cx={cx} cy={cy} r="6.5" fill={color} stroke={DARK} strokeWidth="2" />
);
const SrcUp: React.FC<{ cx: number; cy: number; id: string }> = ({ cx, cy, id }) => (
  <g>
    <circle cx={cx} cy={cy} r="20" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <path d={`M${cx} ${cy + 9} V${cy - 9}`} stroke={COPPER} strokeWidth="3.5" markerEnd={`url(#${id})`} />
    <Arrow id={id} color={COPPER} />
  </g>
);

const StepBoxes: React.FC<{ id: string; title: string; note: string; note2?: string; boxes: { t: string; l1: string; l2: string; c: string }[] }> = ({ id, title, note, note2, boxes }) => (
  <Svg title={title} h={460}>
    <Arrow id={id} color={GREEN} />
    <Title>{title}</Title>
    {boxes.map((b, i) => (
      <g key={i}>
        <rect x={22 + i * 174} y="96" width="156" height="140" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2.5" />
        <text x={22 + i * 174 + 78} y="130" textAnchor="middle" fontSize="16" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={22 + i * 174 + 78} y="168" textAnchor="middle" fontSize="15.5" fill={INK}>{b.l1}</text>
        <text x={22 + i * 174 + 78} y="192" textAnchor="middle" fontSize="15.5" fill={INK}>{b.l2}</text>
      </g>
    ))}
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${182 + i * 174} 166 H${192 + i * 174}`} stroke={GREEN} strokeWidth="4" markerEnd={`url(#${id})`} />
    ))}
    <rect x="24" y="268" width="672" height="58" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="360" y="294" textAnchor="middle" fontSize="16" fill={INK}>{note}</text>
    {note2 ? <text x="360" y="318" textAnchor="middle" fontSize="16" fill={DIM}>{note2}</text> : null}
    <text x="24" y="362" fontSize="15" fill={DIM}>Four moves, always in this order — the routine is the skill.</text>
    <text x="24" y="388" fontSize="15" fill={DIM}>Numbers inside the boxes are this lesson's own worked values.</text>
    <text x="24" y="414" fontSize="15" fill={COPPER}>Equivalence is a terminal promise only — inside the box, the two forms differ.</text>
  </Svg>
);

/* ---------------- Lesson 17: Source transformations ---------------- */

export const SourceEquivalenceDiagram: React.FC = () => (
  <Svg title="Two source forms, one terminal behaviour" h={716}>
    <Title>Source transformation — two forms, one terminal line</Title>
    <text x="185" y="76" textAnchor="middle" fontSize="17" fontWeight="700" fill={SKY}>VOLTAGE FORM</text>
    <path d="M70 120 H300" stroke={WIRE} strokeWidth="3.5" />
    <path d="M70 235 H300" stroke={WIRE} strokeWidth="3.5" />
    <line x1="300" y1="120" x2="300" y2="235" stroke={WIRE} strokeWidth="3.5" />
    <ResH cx={140} cy={120} />
    <BatH cx={245} y={120} />
    <Dot cx={70} cy={120} />
    <Dot cx={70} cy={235} color={GREEN} />
    <text x="52" y="126" textAnchor="end" fontSize="17" fontWeight="700" fill={COPPER}>A</text>
    <text x="52" y="241" textAnchor="end" fontSize="17" fontWeight="700" fill={GREEN}>B</text>
    <text x="140" y="100" textAnchor="middle" fontSize="16" fill={DIM}>series R_s = 6 Ω</text>
    <text x="245" y="172" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>V_s = 30 V source</text>
    <text x="232" y="100" fontSize="15" fontWeight="700" fill={ROSE}>+</text>
    <text x="252" y="100" fontSize="15" fontWeight="700" fill={SKY}>−</text>
    <text x="185" y="268" textAnchor="middle" fontSize="16" fill={DIM}>the battery-like form: V in series with R</text>
    <text x="360" y="168" textAnchor="middle" fontSize="30" fontWeight="700" fill={GREEN}>≡</text>
    <text x="355" y="192" textAnchor="middle" fontSize="15" fill={DIM}>identical at</text>
    <text x="355" y="212" textAnchor="middle" fontSize="15" fill={DIM}>the terminals</text>
    <text x="545" y="76" textAnchor="middle" fontSize="17" fontWeight="700" fill={VIOLET}>CURRENT FORM</text>
    <path d="M420 120 H660" stroke={WIRE} strokeWidth="3.5" />
    <path d="M420 235 H660" stroke={WIRE} strokeWidth="3.5" />
    <line x1="500" y1="120" x2="500" y2="235" stroke={WIRE} strokeWidth="3.5" />
    <line x1="600" y1="120" x2="600" y2="235" stroke={WIRE} strokeWidth="3.5" />
    <SrcUp cx={500} cy={177} id="a3-l17d" />
    <ResV cx={600} cy={177} />
    <Dot cx={420} cy={120} />
    <Dot cx={420} cy={235} color={GREEN} />
    <text x="402" y="126" textAnchor="end" fontSize="17" fontWeight="700" fill={COPPER}>A</text>
    <text x="402" y="241" textAnchor="end" fontSize="17" fontWeight="700" fill={GREEN}>B</text>
    <text x="478" y="170" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>I_s = 5 A</text>
    <text x="622" y="170" fontSize="16" fill={DIM}>R_p = 6 Ω</text>
    <text x="545" y="268" textAnchor="middle" fontSize="16" fill={DIM}>same source redrawn: I in parallel with R</text>
    {/* terminal V-I graph, §8 standard */}
    <text x="360" y="306" textAnchor="middle" fontSize="17" fontWeight="700" fill={COPPER}>BOTH FORMS TRACE THE SAME TERMINAL LINE: I = 5 − V/6</text>
    <line x1="150" y1="330" x2="150" y2="452" stroke={WIRE} strokeWidth="2.5" />
    <line x1="150" y1="452" x2="620" y2="452" stroke={WIRE} strokeWidth="2.5" />
    <path d="M150 344 L590 452" stroke={COPPER} strokeWidth="3.5" />
    <Dot cx={150} cy={344} />
    <Dot cx={590} cy={452} color={GREEN} />
    <text x="166" y="336" fontSize="16" fontWeight="700" fill={INK}>short circuit: V = 0, I = 5 A</text>
    <text x="590" y="478" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>open circuit: V = 30 V, I = 0</text>
    <text x="385" y="478" textAnchor="middle" fontSize="16" fill={DIM}>terminal voltage V (V) →</text>
    <text x="118" y="392" fontSize="16" fill={DIM} transform="rotate(-90 118 392)" textAnchor="middle">terminal current I (A)</text>
    <rect x="400" y="322" width="268" height="52" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="416" y="344" fontSize="15.5" fill={INK}>How to read: pick a load —</text>
    <text x="416" y="366" fontSize="15.5" fill={INK}>it chooses one point on the line;</text>
    <FormulaPanel
      y={500}
      header="FORMULA — THE TRANSFORMATION, BOTH DIRECTIONS"
      lines={[
        { t: 'Voltage → current: I_s = V_s ÷ R_s = 30 ÷ 6 = 5.00 A · R_p = R_s = 6 Ω', b: true },
        { t: 'Current → voltage: V_s = I_s × R_p = 5 × 6 = 30 V · the resistance never changes', c: DIM },
        { t: 'Arrow up (current form) becomes + terminal up (voltage form) — polarity is kept.' },
      ]}
    />
    <text x="24" y="700" fontSize="15" fill={DIM}>Idealised source model — a real supply's line bends near its current limit.</text>
  </Svg>
);

export const EquivalenceTestDiagram: React.FC = () => (
  <Svg title="The equivalence test: same load, same answer from both forms" h={560}>
    <Title>The equivalence test — same load, same answer</Title>
    <rect x="30" y="70" width="310" height="230" rx="12" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="185" y="102" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={SKY}>VOLTAGE FORM + 10 Ω LOAD</text>
    <path d="M70 155 H300" stroke={WIRE} strokeWidth="3.5" />
    <path d="M70 240 H300" stroke={WIRE} strokeWidth="3.5" />
    <line x1="300" y1="155" x2="300" y2="240" stroke={WIRE} strokeWidth="3.5" />
    <ResH cx={130} cy={155} />
    <BatH cx={215} y={155} />
    <ResV cx={300} cy={197} />
    <text x="130" y="133" textAnchor="middle" fontSize="15" fill={DIM}>6 Ω</text>
    <text x="215" y="133" textAnchor="middle" fontSize="15" fill={DIM}>30 V</text>
    <text x="322" y="192" fontSize="15" fontWeight="700" fill={INK}>LOAD 10 Ω</text>
    <text x="185" y="278" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={GREEN}>I_load = 30 ÷ (6 + 10) = 1.875 A</text>
    <rect x="380" y="70" width="310" height="230" rx="12" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="535" y="102" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={VIOLET}>CURRENT FORM + 10 Ω LOAD</text>
    <path d="M415 155 H655" stroke={WIRE} strokeWidth="3.5" />
    <path d="M415 240 H655" stroke={WIRE} strokeWidth="3.5" />
    <line x1="470" y1="155" x2="470" y2="240" stroke={WIRE} strokeWidth="3.5" />
    <line x1="545" y1="155" x2="545" y2="240" stroke={WIRE} strokeWidth="3.5" />
    <line x1="625" y1="155" x2="625" y2="240" stroke={WIRE} strokeWidth="3.5" />
    <SrcUp cx={470} cy={197} id="a3-l17p" />
    <ResV cx={545} cy={197} />
    <ResV cx={625} cy={197} />
    <text x="448" y="191" textAnchor="end" fontSize="15" fontWeight="700" fill={INK}>5 A</text>
    <text x="545" y="133" textAnchor="middle" fontSize="15" fill={DIM}>6 Ω</text>
    <text x="625" y="133" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>LOAD 10 Ω</text>
    <text x="535" y="278" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={GREEN}>I_load = 5 × 6/(6 + 10) = 1.875 A</text>
    <rect x="110" y="330" width="500" height="56" rx="12" fill={PANEL2} stroke={GREEN} strokeWidth="2" />
    <text x="360" y="354" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={INK}>Same load current, same load voltage, same power —</text>
    <text x="360" y="378" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={GREEN}>from outside the terminals, the two forms are one source</text>
    <text x="360" y="424" textAnchor="middle" fontSize="16" fill={DIM}>(Inside, they differ: the equivalence holds only at the terminals, not within)</text>
    <text x="24" y="470" fontSize="15" fill={DIM}>Test method: one load, two calculations — equality for EVERY load is the proof.</text>
    <text x="24" y="496" fontSize="15" fill={DIM}>The lesson's full problem chains two transformations: 30 V/6 Ω + 3 A → 8 A ∥ 6 Ω</text>
    <text x="24" y="522" fontSize="15" fill={DIM}>→ 48 V in series with 20 Ω total → I_L = 2.40 A into the 10 Ω load.</text>
  </Svg>
);

/* ---------------- Lesson 18: Superposition ---------------- */

export const SuperpositionCircuitDiagram: React.FC = () => (
  <Svg title="The two-source circuit that superposition takes apart" h={664}>
    <Title>Superposition — the two-source circuit</Title>
    <path d="M110 120 H610" stroke={WIRE} strokeWidth="3.5" />
    <path d="M110 330 H610" stroke={WIRE} strokeWidth="3.5" />
    <line x1="110" y1="120" x2="110" y2="213" stroke={WIRE} strokeWidth="3.5" />
    <line x1="110" y1="227" x2="110" y2="330" stroke={WIRE} strokeWidth="3.5" />
    <BatV x={110} cy={220} />
    <ResH cx={215} cy={120} />
    <line x1="320" y1="120" x2="320" y2="330" stroke={WIRE} strokeWidth="3.5" />
    <line x1="460" y1="120" x2="460" y2="330" stroke={WIRE} strokeWidth="3.5" />
    <line x1="590" y1="120" x2="590" y2="330" stroke={WIRE} strokeWidth="3.5" />
    <ResV cx={320} cy={225} />
    <SrcUp cx={460} cy={225} id="a3-l18d" />
    <ResV cx={590} cy={225} />
    <Dot cx={320} cy={120} />
    <Dot cx={460} cy={120} />
    <Dot cx={590} cy={120} />
    <Ground x={610} y={330} />
    <text x="88" y="212" textAnchor="end" fontSize="16" fontWeight="700" fill={COPPER}>24 V</text>
    <text x="215" y="96" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R1 = 4 Ω</text>
    <text x="298" y="196" textAnchor="end" fontSize="16" fontWeight="700" fill={GREEN}>R_L = 8 Ω</text>
    <text x="298" y="220" textAnchor="end" fontSize="16" fill={DIM}>the load</text>
    <text x="482" y="196" fontSize="16" fontWeight="700" fill={INK}>3.0 A source</text>
    <text x="612" y="196" fontSize="16" fontWeight="700" fill={INK}>R2 = 12 Ω</text>
    <text x="360" y="376" textAnchor="middle" fontSize="17" fontWeight="700" fill={GREEN}>The prize: I_L = 2.455 A — superposition finds it one source at a time</text>
    <FormulaPanel
      y={396}
      header="FORMULA — ADD CURRENTS AND VOLTAGES, NEVER POWERS"
      lines={[
        { t: 'I_L = I_L(24 V alone) + I_L(3 A alone) = 1.636 + 0.818 = 2.455 A', b: true },
        { t: 'V_L = 2.455 × 8 = 19.64 V · true power P_L = 48.20 W', c: DIM },
        { t: 'Trap: P1 + P2 = 26.77 W is WRONG — power is not linear, so it never superposes.' },
      ]}
    />
    <text x="24" y="612" fontSize="15" fill={DIM}>Two sources acting together look complicated; acting alone, each is a simple divider.</text>
    <text x="24" y="638" fontSize="15" fill={DIM}>Terminals: the load R_L is the measurement point — its current is the answer.</text>
  </Svg>
);

export const TurnOffRulesDiagram: React.FC = () => (
  <Svg title="Turning sources off: the two rules of superposition" h={560}>
    <Title>Turning sources off — the two rules</Title>
    <rect x="30" y="70" width="310" height="225" rx="12" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="185" y="104" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={COPPER}>VOLTAGE SOURCE → SHORT IT</text>
    <path d="M80 185 H290" stroke={WIRE} strokeWidth="3.5" />
    <BatH cx={140} y={185} />
    <path d="M110 222 H260" stroke={ROSE} strokeWidth="4" strokeDasharray="9 6" />
    <path d="M110 222 V185 M260 222 V185" stroke={ROSE} strokeWidth="3.5" />
    <text x="185" y="156" textAnchor="middle" fontSize="15" fill={DIM}>the battery…</text>
    <text x="185" y="262" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>…is replaced by a plain wire (0 V)</text>
    <rect x="380" y="70" width="310" height="225" rx="12" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="535" y="104" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={VIOLET}>CURRENT SOURCE → OPEN IT</text>
    <path d="M430 185 H505" stroke={WIRE} strokeWidth="3.5" />
    <path d="M565 185 H640" stroke={WIRE} strokeWidth="3.5" />
    <circle cx="512" cy="185" r="4.5" fill={ROSE} />
    <line x1="512" y1="185" x2="552" y2="155" stroke={ROSE} strokeWidth="4" />
    <circle cx="558" cy="185" r="4.5" fill={ROSE} />
    <text x="535" y="156" textAnchor="middle" fontSize="15" fill={DIM}>the source…</text>
    <text x="535" y="262" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>…is removed, leaving a gap (0 A)</text>
    <rect x="60" y="325" width="600" height="76" rx="12" fill={PANEL2} stroke={GREEN} strokeWidth="2" />
    <text x="360" y="356" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={INK}>Solve with ONE source alive at a time, then ADD the contributions (with signs)</text>
    <text x="360" y="384" textAnchor="middle" fontSize="16" fill={ROSE}>Dependent sources are never turned off — they stay alive in every sub-circuit</text>
    <text x="24" y="446" fontSize="15" fill={DIM}>State panels: OFF for a voltage source means a wire; OFF for a current source means a gap.</text>
    <text x="24" y="472" fontSize="15" fill={DIM}>Lesson 18's split: 24 V alone gives 1.636 A of I_L; the 3 A source alone gives 0.818 A.</text>
    <text x="24" y="498" fontSize="15" fill={COPPER}>Shorting a REAL battery is dangerous — this rule lives on paper only.</text>
  </Svg>
);

/* ---------------- Lesson 19: Thévenin ---------------- */

export const TheveninEquivalentDiagram: React.FC = () => (
  <Svg title="Thévenin's theorem: a whole network behind two terminals becomes one source and one resistor" h={664}>
    <Arrow id="a3-l19d" color={GREEN} />
    <Title>Thévenin — a whole network becomes one source + one R</Title>
    <rect x="25" y="80" width="335" height="240" rx="12" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="192" y="110" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={INK}>THE NETWORK (the lesson's example)</text>
    <path d="M60 150 H330" stroke={WIRE} strokeWidth="3" />
    <path d="M60 270 H330" stroke={WIRE} strokeWidth="3" />
    <line x1="60" y1="150" x2="60" y2="203" stroke={WIRE} strokeWidth="3" />
    <line x1="60" y1="219" x2="60" y2="270" stroke={WIRE} strokeWidth="3" />
    <BatV x={60} cy={211} />
    <ResH cx={125} cy={150} />
    <line x1="185" y1="150" x2="185" y2="270" stroke={WIRE} strokeWidth="3" />
    <ResV cx={185} cy={210} />
    <ResH cx={255} cy={150} />
    <line x1="300" y1="150" x2="300" y2="270" stroke={WIRE} strokeWidth="3" />
    <line x1="330" y1="150" x2="330" y2="270" stroke={WIRE} strokeWidth="3" />
    <SrcUp cx={300} cy={188} id="a3-l19s" />
    <line x1="300" y1="208" x2="300" y2="270" stroke={WIRE} strokeWidth="3" />
    <ResV cx={330} cy={210} />
    <Dot cx={185} cy={150} />
    <Dot cx={300} cy={150} />
    <Dot cx={330} cy={150} color={GREEN} />
    <Dot cx={330} cy={270} color={GREEN} />
    <text x="44" y="208" textAnchor="end" fontSize="15" fontWeight="700" fill={COPPER}>36 V</text>
    <text x="125" y="132" textAnchor="middle" fontSize="15" fill={DIM}>R1 12 Ω</text>
    <text x="203" y="206" fontSize="15" fill={DIM}>R2 6 Ω</text>
    <text x="255" y="132" textAnchor="middle" fontSize="15" fill={DIM}>R3 4 Ω</text>
    <text x="282" y="240" textAnchor="end" fontSize="15" fill={DIM}>2 A</text>
    <text x="330" y="300" textAnchor="middle" fontSize="15" fill={DIM}>R4 10 Ω</text>
    <text x="346" y="144" fontSize="16" fontWeight="700" fill={GREEN}>A</text>
    <text x="346" y="276" fontSize="16" fontWeight="700" fill={GREEN}>B</text>
    <path d="M368 195 H402" stroke={GREEN} strokeWidth="4.5" markerEnd="url(#a3-l19d)" />
    <text x="385" y="172" textAnchor="middle" fontSize="15" fontWeight="700" fill={GREEN}>replace</text>
    <rect x="410" y="80" width="285" height="240" rx="12" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="552" y="110" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={GREEN}>THE THÉVENIN EQUIVALENT</text>
    <path d="M450 150 H640" stroke={WIRE} strokeWidth="3" />
    <path d="M450 270 H640" stroke={WIRE} strokeWidth="3" />
    <line x1="450" y1="150" x2="450" y2="203" stroke={WIRE} strokeWidth="3" />
    <line x1="450" y1="219" x2="450" y2="270" stroke={WIRE} strokeWidth="3" />
    <BatV x={450} cy={211} />
    <ResH cx={545} cy={150} />
    <Dot cx={640} cy={150} color={GREEN} />
    <Dot cx={640} cy={270} color={GREEN} />
    <text x="432" y="208" textAnchor="end" fontSize="15" fontWeight="700" fill={COPPER}>V_th</text>
    <text x="432" y="230" textAnchor="end" fontSize="15" fill={DIM}>15.56 V</text>
    <text x="545" y="132" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>R_th = 4.44 Ω</text>
    <text x="656" y="144" fontSize="16" fontWeight="700" fill={GREEN}>A</text>
    <text x="656" y="276" fontSize="16" fontWeight="700" fill={GREEN}>B</text>
    <text x="552" y="300" textAnchor="middle" fontSize="15" fill={DIM}>connect ANY load between A and B</text>
    <text x="360" y="356" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>From the terminals, network and equivalent are indistinguishable</text>
    <FormulaPanel
      y={376}
      header="FORMULA — THE EQUIVALENT, DERIVED FROM THE NETWORK"
      lines={[
        { t: 'R_th = (12 ∥ 6 + 4) ∥ 10 = (4 + 4) ∥ 10 = 4.44 Ω · V_th = 15.56 V (open-circuit)', b: true },
        { t: 'Any load now solves in one line: R_L = 6 Ω → I_L = 15.56 ÷ 10.44 = 1.49 A', c: DIM },
        { t: 'Same load, P_L = 13.32 W · R_L = 2 Ω → 2.42 A · R_L = 18 Ω → 0.69 A (lesson table)' },
      ]}
    />
    <text x="24" y="588" fontSize="15" fill={DIM}>Change the load a hundred times; the equivalent never has to be re-derived.</text>
    <text x="24" y="614" fontSize="15" fill={DIM}>Measurement: V_th is read with a voltmeter across open A–B — the terminals are test points.</text>
  </Svg>
);

export const TheveninRecipeDiagram: React.FC = () => (
  <StepBoxes
    id="a3-l19p"
    title="The Thévenin recipe — four steps"
    note="The same recipe works for any network, however many sources and resistors it hides"
    note2="Lesson 19's result: V_th = 15.56 V in series with R_th = 4.44 Ω."
    boxes={[
      { t: '1 · REMOVE load', l1: 'take the load off,', l2: 'mark terminals A–B', c: SKY },
      { t: '2 · FIND V_th', l1: 'open-circuit voltage', l2: 'standing at A–B', c: COPPER },
      { t: '3 · FIND R_th', l1: 'turn sources OFF:', l2: 'V→short, I→open', c: VIOLET },
      { t: '4 · RECONNECT', l1: 'V_th + R_th in series', l2: 'now feeds any load', c: GREEN },
    ]}
  />
);

/* ---------------- Lesson 20: Norton ---------------- */

export const NortonEquivalentDiagram: React.FC = () => (
  <Svg title="Norton's theorem: the same network as a current source in parallel with a resistor" h={664}>
    <Arrow id="a3-l20d" color={GREEN} />
    <Title>Norton — the same truth in the current dialect</Title>
    <rect x="25" y="80" width="335" height="240" rx="12" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="192" y="110" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={INK}>THE NETWORK (the lesson's example)</text>
    <path d="M60 150 H330" stroke={WIRE} strokeWidth="3" />
    <path d="M60 270 H330" stroke={WIRE} strokeWidth="3" />
    <line x1="60" y1="150" x2="60" y2="203" stroke={WIRE} strokeWidth="3" />
    <line x1="60" y1="219" x2="60" y2="270" stroke={WIRE} strokeWidth="3" />
    <BatV x={60} cy={211} />
    <ResH cx={125} cy={150} />
    <line x1="190" y1="150" x2="190" y2="270" stroke={WIRE} strokeWidth="3" />
    <ResV cx={190} cy={210} />
    <ResH cx={258} cy={150} />
    <line x1="322" y1="150" x2="322" y2="270" stroke={WIRE} strokeWidth="3" />
    <SrcUp cx={322} cy={188} id="a3-l20s" />
    <line x1="322" y1="208" x2="322" y2="270" stroke={WIRE} strokeWidth="3" />
    <Dot cx={190} cy={150} />
    <Dot cx={322} cy={150} />
    <Dot cx={330} cy={150} color={GREEN} />
    <Dot cx={330} cy={270} color={GREEN} />
    <text x="44" y="208" textAnchor="end" fontSize="15" fontWeight="700" fill={COPPER}>40 V</text>
    <text x="125" y="132" textAnchor="middle" fontSize="15" fill={DIM}>R1 8 Ω</text>
    <text x="208" y="206" fontSize="15" fill={DIM}>R2 12 Ω</text>
    <text x="258" y="132" textAnchor="middle" fontSize="15" fill={DIM}>R3 6 Ω</text>
    <text x="304" y="240" textAnchor="end" fontSize="15" fill={DIM}>5 A</text>
    <text x="346" y="144" fontSize="16" fontWeight="700" fill={GREEN}>A</text>
    <text x="346" y="276" fontSize="16" fontWeight="700" fill={GREEN}>B</text>
    <path d="M368 195 H402" stroke={GREEN} strokeWidth="4.5" markerEnd="url(#a3-l20d)" />
    <text x="385" y="172" textAnchor="middle" fontSize="15" fontWeight="700" fill={GREEN}>replace</text>
    <rect x="410" y="80" width="285" height="240" rx="12" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="552" y="110" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={GREEN}>THE NORTON EQUIVALENT</text>
    <path d="M445 150 H665" stroke={WIRE} strokeWidth="3" />
    <path d="M445 270 H665" stroke={WIRE} strokeWidth="3" />
    <line x1="480" y1="150" x2="480" y2="270" stroke={WIRE} strokeWidth="3" />
    <line x1="555" y1="150" x2="555" y2="270" stroke={WIRE} strokeWidth="3" />
    <line x1="630" y1="150" x2="630" y2="270" stroke={WIRE} strokeWidth="3" />
    <SrcUp cx={480} cy={188} id="a3-l20t" />
    <line x1="480" y1="208" x2="480" y2="270" stroke={WIRE} strokeWidth="3" />
    <ResV cx={555} cy={210} />
    <ResV cx={630} cy={210} />
    <Dot cx={665} cy={150} color={GREEN} />
    <Dot cx={665} cy={270} color={GREEN} />
    <text x="462" y="240" textAnchor="end" fontSize="15" fontWeight="700" fill={INK}>I_N 4.44 A</text>
    <text x="543" y="206" textAnchor="end" fontSize="15" fill={DIM}>R_N 10.8 Ω</text>
    <text x="692" y="206" textAnchor="end" fontSize="15" fontWeight="700" fill={INK}>LOAD 10 Ω</text>
    <text x="692" y="228" textAnchor="end" fontSize="15" fill={GREEN}>I_L = 2.31 A</text>
    <text x="679" y="144" fontSize="16" fontWeight="700" fill={GREEN}>A</text>
    <text x="679" y="276" fontSize="16" fontWeight="700" fill={GREEN}>B</text>
    <text x="360" y="356" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>Norton and Thévenin are one truth in two dialects: R_N = R_th and I_N = V_th ÷ R_th</text>
    <FormulaPanel
      y={376}
      header="FORMULA — NORTON WORKED TO THE LOAD (LESSON VALUES)"
      lines={[
        { t: 'R_N = 8 ∥ 12 + 6 = 10.8 Ω · I_N = 4.444 A (the short-circuit current at A–B)', b: true },
        { t: 'Load by current division: I_L = 4.444 × 10.8 ÷ (10.8 + 10) = 2.308 A', c: DIM },
        { t: 'V_L = 23.08 V · P_L = 53.25 W — the Thévenin form gives identical answers.' },
      ]}
    />
    <text x="24" y="588" fontSize="15" fill={DIM}>Convert freely between the dialects with a source transformation (Lesson 17).</text>
    <text x="24" y="614" fontSize="15" fill={DIM}>I_N is found by shorting A–B ON PAPER — never short a real supply to measure it.</text>
  </Svg>
);

export const NortonRecipeDiagram: React.FC = () => (
  <StepBoxes
    id="a3-l20p"
    title="The Norton recipe — four steps"
    note="I_N is the one current you may find by deliberately shorting the terminals — on paper"
    note2="Lesson 20's result: I_N = 4.444 A in parallel with R_N = 10.80 Ω."
    boxes={[
      { t: '1 · REMOVE load', l1: 'take the load off,', l2: 'mark terminals A–B', c: SKY },
      { t: '2 · SHORT A–B', l1: 'current through the', l2: 'short is exactly I_N', c: COPPER },
      { t: '3 · FIND R_N', l1: 'sources OFF; R_N is', l2: 'R_th looking back', c: VIOLET },
      { t: '4 · DRAW the pair', l1: 'I_N in parallel with', l2: 'R_N feeds the load', c: GREEN },
    ]}
  />
);
