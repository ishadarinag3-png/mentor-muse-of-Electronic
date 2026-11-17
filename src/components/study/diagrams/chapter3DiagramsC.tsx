import React from 'react';

/**
 * Chapter 3 original SVG diagrams — Lessons 9–12.
 * PROFESSIONAL SCHEMATIC STANDARD (Knight, 2026-11-17): proper IEC/IEEE
 * symbols, complete labels with the lesson's own numbers only, formula
 * panels with worked lines taken ONLY from each lesson's text / worked
 * example / circuit diagram / visual captions, in-diagram titles, and the
 * bench-panel palette (panels #0B2016/#10291C, edge #1E4634, ink #E6F2EA,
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
const Dot: React.FC<{ cx: number; cy: number; color?: string }> = ({ cx, cy, color = COPPER }) => (
  <circle cx={cx} cy={cy} r="6.5" fill={color} stroke={DARK} strokeWidth="2" />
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
    <text x="24" y="414" fontSize="15" fill={COPPER}>If a later step contradicts an earlier one, the error is in the arithmetic, not the law.</text>
  </Svg>
);

/* ---------------- Lesson 9: Kirchhoff's Current Law ---------------- */

export const KclNodeDiagram: React.FC = () => (
  <Svg title="KCL at one node: five amperes in, five amperes out" h={648}>
    <Arrow id="a3-l9d" />
    <Title>KCL at one node — in equals out, always</Title>
    <line x1="360" y1="66" x2="360" y2="84" stroke={WIRE} strokeWidth="3.5" />
    <circle cx="360" cy="105" r="21" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <path d="M360 95 V115" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#a3-l9d)" />
    <line x1="360" y1="126" x2="360" y2="160" stroke={WIRE} strokeWidth="3.5" />
    <text x="390" y="100" fontSize="16" fontWeight="700" fill={COPPER}>current source I_s</text>
    <text x="390" y="124" fontSize="16" fill={SKY}>5.00 A flows IN</text>
    <circle cx="360" cy="168" r="9" fill={COPPER} stroke={DARK} strokeWidth="2" />
    <text x="382" y="162" fontSize="17" fontWeight="700" fill={COPPER}>NODE A · TP1</text>
    <text x="382" y="186" fontSize="16" fill={DIM}>V_A = 24 V to ground — measure here</text>
    {[160, 360, 560].map((x) => (
      <g key={x}>
        <line x1={x} y1="168" x2={x} y2="340" stroke={WIRE} strokeWidth="3.5" />
        <ResV cx={x} cy={248} />
        <path d={`M${x} 184 V206`} stroke={SKY} strokeWidth="3.5" markerEnd="url(#a3-l9d)" />
      </g>
    ))}
    <path d="M160 168 H560" stroke={WIRE} strokeWidth="3.5" />
    <path d="M120 340 H640" stroke={WIRE} strokeWidth="3.5" />
    <Ground x={640} y={340} />
    <text x="138" y="240" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>R1 = 10 Ω</text>
    <text x="138" y="264" textAnchor="end" fontSize="16" fill={SKY}>I1 = 2.40 A</text>
    <text x="338" y="240" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>R2 = 20 Ω</text>
    <text x="338" y="264" textAnchor="end" fontSize="16" fill={SKY}>I2 = 1.20 A</text>
    <text x="582" y="240" fontSize="16" fontWeight="700" fill={INK}>R3 = 17.14 Ω</text>
    <text x="582" y="264" fontSize="16" fill={SKY}>I3 = 1.40 A</text>
    <text x="360" y="392" textAnchor="middle" fontSize="18" fontWeight="700" fill={GREEN}>IN = OUT: 5.00 A = 2.40 + 1.20 + 1.40 A — charge never piles up at a node</text>
    <FormulaPanel
      y={412}
      header="FORMULA — KCL, WORKED AT NODE A"
      lines={[
        { t: 'ΣI = 0  →  I_in = I1 + I2 + I3  →  I3 = 5.00 − 2.40 − 1.20 = 1.40 A', b: true },
        { t: 'Each branch: I = V_A ÷ R · I1 = 24 ÷ 10 = 2.40 A · I2 = 24 ÷ 20 = 1.20 A', c: DIM },
        { t: 'Unknown found from KCL alone: R3 = V_A ÷ I3 = 24 ÷ 1.40 = 17.14 Ω' },
      ]}
    />
    <text x="24" y="632" fontSize="15" fill={DIM}>Sign rule: currents entering +, leaving − (or the reverse) — pick one and stay consistent.</text>
  </Svg>
);

export const KclMethodDiagram: React.FC = () => (
  <StepBoxes
    id="a3-l9p"
    title="Applying KCL — the four-step routine"
    note="Do this at every essential node and the circuit hands you its node voltages"
    note2="Lesson 9's node: one source in (5.00 A), three branches out — one equation solved it."
    boxes={[
      { t: '1 · PICK a node', l1: 'choose a junction,', l2: 'give it a name: V_A', c: SKY },
      { t: '2 · MARK currents', l1: 'draw arrows OUT of', l2: 'the node — guess!', c: COPPER },
      { t: '3 · WRITE ΣI = 0', l1: 'Σ in = Σ out,', l2: 'signs consistent', c: VIOLET },
      { t: '4 · SOLVE for V_A', l1: 'branch currents', l2: 'follow from V_A', c: GREEN },
    ]}
  />
);

/* ---------------- Lesson 10: Kirchhoff's Voltage Law ---------------- */

export const KvlLoopDiagram: React.FC = () => (
  <Svg title="KVL in a two-mesh network: two loops share the middle branch" h={664}>
    <Arrow id="a3-l10d" color={VIOLET} />
    <Title>KVL in a two-mesh network — loops share a branch</Title>
    <path d="M110 110 H610" stroke={WIRE} strokeWidth="3.5" />
    <path d="M110 340 H610" stroke={WIRE} strokeWidth="3.5" />
    <line x1="110" y1="110" x2="110" y2="217" stroke={WIRE} strokeWidth="3.5" />
    <line x1="110" y1="243" x2="110" y2="340" stroke={WIRE} strokeWidth="3.5" />
    <BatV x={110} cy={230} />
    <line x1="360" y1="110" x2="360" y2="340" stroke={WIRE} strokeWidth="3.5" />
    <line x1="610" y1="110" x2="610" y2="217" stroke={WIRE} strokeWidth="3.5" />
    <line x1="610" y1="243" x2="610" y2="340" stroke={WIRE} strokeWidth="3.5" />
    <BatV x={610} cy={230} />
    <ResH cx={235} cy={110} />
    <ResH cx={485} cy={110} />
    <ResV cx={360} cy={225} />
    <Dot cx={360} cy={110} />
    <Ground x={360} y={340} />
    <rect x="148" y="148" width="174" height="154" rx="12" fill="none" stroke={SKY} strokeWidth="2.5" strokeDasharray="8 6" />
    <rect x="398" y="148" width="174" height="154" rx="12" fill="none" stroke={VIOLET} strokeWidth="2.5" strokeDasharray="8 6" />
    <path d="M298 148 H320" stroke={SKY} strokeWidth="2.5" markerEnd="url(#a3-l10d)" />
    <text x="235" y="88" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R1 = 4 Ω</text>
    <text x="485" y="88" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R3 = 8 Ω</text>
    <text x="88" y="222" textAnchor="end" fontSize="16" fontWeight="700" fill={COPPER}>28 V</text>
    <text x="88" y="246" textAnchor="end" fontSize="16" fill={DIM}>source</text>
    <text x="632" y="222" fontSize="16" fontWeight="700" fill={COPPER}>7 V</text>
    <text x="632" y="246" fontSize="16" fill={DIM}>source</text>
    <text x="378" y="218" fontSize="16" fontWeight="700" fill={INK}>R2 = 6 Ω · shared</text>
    <text x="378" y="242" fontSize="16" fill={DIM}>carries I1 − I2 = 2.423 A</text>
    <text x="360" y="128" textAnchor="middle" fontSize="15" fill={DIM}>node at +14.54 V</text>
    <text x="235" y="284" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={SKY}>LOOP 1 · I1 = 3.365 A</text>
    <text x="485" y="284" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={VIOLET}>LOOP 2 · I2 = 0.942 A</text>
    <text x="392" y="366" fontSize="15" fill={DIM}>GND · 0 V</text>
    <text x="360" y="404" textAnchor="middle" fontSize="17" fontWeight="700" fill={GREEN}>Around either loop, the rises and drops cancel: ΣV = 0</text>
    <FormulaPanel
      y={424}
      header="FORMULA — KVL CHECKED ON BOTH LOOPS (LESSON VALUES)"
      lines={[
        { t: 'Loop 1: −28 + (3.365 × 4) + (2.423 × 6) = −28 + 13.46 + 14.54 = 0 ✓', b: true },
        { t: 'Loop 2: −14.54 + (0.942 × 8) + 7 = 0 ✓ · outer loop also verifies to 0.00 V', c: DIM },
        { t: 'Shared branch voltage V_R2 = 14.54 V — the middle node sits at +14.54 V.' },
      ]}
    />
    <text x="24" y="648" fontSize="15" fill={DIM}>Mesh currents are bookkeeping arrows; the real branch current is their difference.</text>
  </Svg>
);

export const KvlLoopWalkDiagram: React.FC = () => (
  <Svg title="Walking a loop: your voltage returns to exactly zero" h={600}>
    <Arrow id="a3-l10p" />
    <Title>Walking a loop — you always come home to zero</Title>
    <path d="M110 100 H430 V310 H110 Z" stroke={WIRE} strokeWidth="3.5" fill="none" />
    <line x1="110" y1="100" x2="110" y2="192" stroke={WIRE} strokeWidth="3.5" />
    <line x1="110" y1="218" x2="110" y2="310" stroke={WIRE} strokeWidth="3.5" />
    <BatV x={110} cy={205} />
    <ResH cx={270} cy={100} />
    <ResV cx={430} cy={205} />
    <path d="M110 272 V248" stroke={SKY} strokeWidth="3.5" markerEnd="url(#a3-l10p)" />
    <path d="M330 100 H368" stroke={SKY} strokeWidth="3.5" markerEnd="url(#a3-l10p)" />
    <path d="M430 138 V168" stroke={SKY} strokeWidth="3.5" markerEnd="url(#a3-l10p)" />
    <path d="M330 310 H292" stroke={SKY} strokeWidth="3.5" markerEnd="url(#a3-l10p)" />
    {[
      { x: 110, y: 310, n: '1' },
      { x: 110, y: 100, n: '2' },
      { x: 430, y: 100, n: '3' },
      { x: 430, y: 310, n: '4' },
    ].map((b, i) => (
      <g key={i}>
        <circle cx={b.x} cy={b.y} r="15" fill={COPPER} stroke={DARK} strokeWidth="2" />
        <text x={b.x} y={b.y + 6} textAnchor="middle" fontSize="16" fontWeight="700" fill={DARK}>{b.n}</text>
      </g>
    ))}
    <text x="270" y="76" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R1 drops 4 V</text>
    <text x="468" y="198" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>R2 drops</text>
    <text x="468" y="222" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>8 V</text>
    <text x="88" y="200" textAnchor="end" fontSize="16" fontWeight="700" fill={COPPER}>12 V</text>
    <text x="88" y="224" textAnchor="end" fontSize="16" fill={DIM}>source</text>
    <rect x="478" y="100" width="222" height="210" rx="12" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="589" y="130" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={INK}>THE WALK, STEP BY STEP</text>
    <text x="496" y="166" fontSize="16" fill={INK}>1 · Start at corner: 0 V</text>
    <text x="496" y="198" fontSize="16" fill={INK}>2 · Climb source: +12 V</text>
    <text x="496" y="230" fontSize="16" fill={INK}>3 · R1: −4 → 8 V left</text>
    <text x="496" y="262" fontSize="16" fill={INK}>4 · R2: −8 → 0 V</text>
    <text x="496" y="294" fontSize="16" fontWeight="700" fill={GREEN}>ΣV = 0 — home again ✓</text>
    <rect x="24" y="356" width="672" height="58" rx="10" fill={PANEL2} stroke={COPPER2} strokeWidth="2" />
    <text x="44" y="382" fontSize="16" fontWeight="700" fill={COPPER}>THE LESSON'S OWN WALK (MATHEMATICAL MODEL)</text>
    <text x="44" y="406" fontSize="16" fill={INK}>Clockwise loop: −V_s + I·R1 + I·R2 = 0 → −12 V + 4 V + 8 V = 0 V</text>
    <text x="360" y="452" textAnchor="middle" fontSize="17" fill={DIM}>Walk any loop, in either direction, keeping careful signs — you always come home to zero</text>
    <text x="360" y="480" textAnchor="middle" fontSize="17" fill={DIM}>because voltage is stored energy per charge, and a round trip nets no energy</text>
    <text x="24" y="524" fontSize="15" fill={DIM}>Sign rule for the walk: rise when you cross a source − to +, drop when you cross</text>
    <text x="24" y="548" fontSize="15" fill={DIM}>a resistor in the direction of its current.</text>
    <text x="24" y="572" fontSize="15" fill={COPPER}>Reversed walk, reversed signs — the sum is still exactly zero.</text>
  </Svg>
);

/* ---------------- Lesson 11: Solving unknown circuits ---------------- */

export const TwoNodeNetworkDiagram: React.FC = () => (
  <Svg title="A two-node network: find two voltages, unlock every current" h={664}>
    <Title>Two-node network — two voltages unlock every current</Title>
    <path d="M90 120 H660" stroke={WIRE} strokeWidth="3.5" />
    <path d="M90 330 H660" stroke={WIRE} strokeWidth="3.5" />
    <line x1="90" y1="120" x2="90" y2="217" stroke={WIRE} strokeWidth="3.5" />
    <line x1="90" y1="243" x2="90" y2="330" stroke={WIRE} strokeWidth="3.5" />
    <BatV x={90} cy={230} />
    <line x1="660" y1="120" x2="660" y2="217" stroke={WIRE} strokeWidth="3.5" />
    <line x1="660" y1="243" x2="660" y2="330" stroke={WIRE} strokeWidth="3.5" />
    <BatV x={660} cy={230} />
    <ResH cx={205} cy={120} />
    <ResH cx={435} cy={120} />
    <ResH cx={600} cy={120} />
    <line x1="330" y1="120" x2="330" y2="330" stroke={WIRE} strokeWidth="3.5" />
    <line x1="540" y1="120" x2="540" y2="330" stroke={WIRE} strokeWidth="3.5" />
    <ResV cx={330} cy={225} />
    <ResV cx={540} cy={225} />
    <Dot cx={330} cy={120} />
    <Dot cx={540} cy={120} />
    <Ground x={90} y={330} />
    <text x="68" y="222" textAnchor="end" fontSize="16" fontWeight="700" fill={COPPER}>24 V</text>
    <text x="682" y="222" fontSize="16" fontWeight="700" fill={COPPER}>18 V</text>
    <text x="205" y="96" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R1 = 4 Ω · 2.83 A</text>
    <text x="435" y="96" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R2 = 2 Ω · 1.25 A</text>
    <text x="600" y="96" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R3 = 6 Ω · 1.30 A</text>
    <text x="330" y="158" textAnchor="middle" fontSize="17" fontWeight="700" fill={COPPER}>NODE 1 · 12.68 V</text>
    <text x="540" y="158" textAnchor="middle" fontSize="17" fontWeight="700" fill={COPPER}>NODE 2 · 10.19 V</text>
    <text x="352" y="218" fontSize="16" fontWeight="700" fill={INK}>R4 = 8 Ω</text>
    <text x="352" y="242" fontSize="16" fill={DIM}>1.59 A down</text>
    <text x="562" y="218" fontSize="16" fontWeight="700" fill={INK}>R5 = 4 Ω</text>
    <text x="562" y="242" fontSize="16" fill={DIM}>2.55 A down</text>
    <text x="122" y="356" fontSize="15" fill={DIM}>GND · 0 V</text>
    <text x="360" y="404" textAnchor="middle" fontSize="17" fontWeight="700" fill={GREEN}>Two unknowns, two KCL equations — that is the whole puzzle</text>
    <FormulaPanel
      y={424}
      header="FORMULA — FROM NODE VOLTAGES TO EVERY CURRENT"
      lines={[
        { t: 'Branch current = (voltage difference) ÷ R — one Ohm\u2019s-law line each', b: true },
        { t: 'I_R1 = (24 − 12.68) ÷ 4 = 2.83 A · I_R2 = (12.68 − 10.19) ÷ 2 = 1.25 A', c: DIM },
        { t: 'I_R4 = 12.68 ÷ 8 = 1.59 A · I_R5 = 10.19 ÷ 4 = 2.55 A · KCL checks at both nodes' },
      ]}
    />
    <text x="24" y="648" fontSize="15" fill={DIM}>Test points: Node 1 and Node 2 are where a meter proves the whole solution at once.</text>
  </Svg>
);

export const SystematicMethodDiagram: React.FC = () => (
  <Svg title="The systematic method for unknown circuits" h={520}>
    <Arrow id="a3-l11p" color={GREEN} />
    <Title>The systematic method — five moves, no guessing</Title>
    {[
      { y: 70, t: '1 · LABEL every node voltage and branch current', c: SKY },
      { y: 140, t: '2 · KCL at each essential node', c: COPPER },
      { y: 210, t: '3 · KVL around each loop', c: VIOLET },
      { y: 280, t: '4 · SOLVE the equations together', c: ROSE },
      { y: 350, t: '5 · VERIFY — the power balance must come to zero', c: GREEN },
    ].map((b, i) => (
      <g key={i}>
        <rect x="150" y={b.y} width="420" height="50" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2.5" />
        <text x="360" y={b.y + 31} textAnchor="middle" fontSize="16.5" fontWeight="700" fill={INK}>{b.t}</text>
        {i < 4 ? <path d={`M360 ${b.y + 54} V${b.y + 66}`} stroke={GREEN} strokeWidth="4" markerEnd="url(#a3-l11p)" /> : null}
      </g>
    ))}
    <text x="360" y="446" textAnchor="middle" fontSize="16" fill={DIM}>A circuit always gives exactly as many independent equations as it has unknowns</text>
    <text x="360" y="474" textAnchor="middle" fontSize="16" fill={DIM}>Lesson 11's payoff: V1 = 12.68 V, V2 = 10.19 V — then every current in one line each.</text>
  </Svg>
);

/* ---------------- Lesson 12: Power balance & Tellegen ---------------- */

export const TellegenBalanceDiagram: React.FC = () => (
  <Svg title="Power balance in a battery-charging circuit" h={640}>
    <Title>Power balance — every watt accounted for</Title>
    <path d="M110 110 H620" stroke={WIRE} strokeWidth="3.5" />
    <path d="M110 320 H620" stroke={WIRE} strokeWidth="3.5" />
    <line x1="110" y1="110" x2="110" y2="202" stroke={WIRE} strokeWidth="3.5" />
    <line x1="110" y1="230" x2="110" y2="320" stroke={WIRE} strokeWidth="3.5" />
    <BatV x={110} cy={216} />
    <ResH cx={250} cy={110} />
    <line x1="430" y1="110" x2="430" y2="202" stroke={WIRE} strokeWidth="3.5" />
    <line x1="430" y1="230" x2="430" y2="320" stroke={WIRE} strokeWidth="3.5" />
    <BatV x={430} cy={216} />
    <line x1="560" y1="110" x2="560" y2="320" stroke={WIRE} strokeWidth="3.5" />
    <ResV cx={560} cy={215} />
    <Dot cx={430} cy={110} />
    <Ground x={110} y={320} />
    <text x="104" y="196" textAnchor="end" fontSize="16" fontWeight="700" fill={COPPER}>48 V charger</text>
    <text x="104" y="220" textAnchor="end" fontSize="16" fill={COPPER}>DELIVERS</text>
    <text x="104" y="244" textAnchor="end" fontSize="16" fill={COPPER}>288 W</text>
    <text x="250" y="84" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R1 = 6 Ω · 6.00 A · drops 36 V</text>
    <text x="250" y="150" textAnchor="middle" fontSize="16" fill={ROSE}>absorbs 216 W as heat</text>
    <text x="430" y="84" textAnchor="middle" fontSize="17" fontWeight="700" fill={COPPER}>NODE A · 12 V rail</text>
    <text x="452" y="196" fontSize="16" fontWeight="700" fill={INK}>12 V battery</text>
    <text x="452" y="220" fontSize="16" fill={GREEN}>ABSORBS 66 W</text>
    <text x="452" y="244" fontSize="16" fill={DIM}>it is charging (5.50 A in)</text>
    <text x="582" y="196" fontSize="16" fontWeight="700" fill={INK}>R2 = 24 Ω</text>
    <text x="582" y="220" fontSize="16" fill={ROSE}>absorbs 6 W</text>
    <text x="582" y="292" fontSize="16" fill={DIM}>0.50 A</text>
    <rect x="110" y="352" width="510" height="52" rx="12" fill={PANEL2} stroke={GREEN} strokeWidth="2" />
    <text x="365" y="385" textAnchor="middle" fontSize="17.5" fontWeight="700" fill={GREEN}>−288 (delivered) + 216 + 66 + 6 = 0 W ✓</text>
    <FormulaPanel
      y={424}
      header="FORMULA — TELLEGEN: P = V × I FOR EVERY ELEMENT"
      lines={[
        { t: 'Charger: −(48 × 6.00) = −288 W · R1: 36 × 6.00 = +216 W', b: true },
        { t: 'Battery charging: 12 × 5.50 = +66 W · R2: 12 × 0.50 = +6 W', c: DIM },
        { t: 'Sign rule: absorbed counts +, delivered counts − — the sum is always 0.' },
      ]}
    />
    <text x="24" y="624" fontSize="15" fill={DIM}>A battery can sit on either side of the ledger — here it absorbs, because it is charging.</text>
  </Svg>
);

export const PowerAuditDiagram: React.FC = () => (
  <StepBoxes
    id="a3-l12p"
    title="Auditing a circuit's power — Tellegen's check"
    note="If the sum is not zero, your arithmetic slipped — the physics never does"
    note2="Lesson 12's audit: −288 + 216 + 66 + 6 = 0 W, exactly."
    boxes={[
      { t: '1 · SET sign rule', l1: 'absorbed counts +,', l2: 'delivered counts −', c: SKY },
      { t: '2 · P = V × I', l1: 'every element, with', l2: 'its own V and I', c: COPPER },
      { t: '3 · ADD them all', l1: 'sources, resistors,', l2: 'loads — skip none', c: VIOLET },
      { t: '4 · SUM MUST BE 0', l1: 'energy is conserved', l2: 'at every instant', c: GREEN },
    ]}
  />
);
