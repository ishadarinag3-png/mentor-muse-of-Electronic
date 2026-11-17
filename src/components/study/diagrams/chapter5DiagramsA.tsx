import React from 'react';

/**
 * Chapter 5 original SVG diagrams — Lessons 1–2 (Ohm's law meaning & V-I characteristics).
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

const Process: React.FC<{ id: string; title: string; boxes: { t: string; l1: string; l2: string; c: string }[]; stripT: string; stripL: string; foot: string; foot2: string; foot3: string }> = ({ id, title, boxes, stripT, stripL, foot, foot2, foot3 }) => (
  <Svg title={title} h={500}>
    <Arrow id={id} color={GREEN} />
    <Title>{title}</Title>
    {boxes.map((b, i) => (
      <g key={i}>
        <rect x={22 + i * 174} y="80" width="156" height="130" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2.5" />
        <text x={22 + i * 174 + 78} y="114" textAnchor="middle" fontSize="16" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={22 + i * 174 + 78} y="152" textAnchor="middle" fontSize="15.5" fill={INK}>{b.l1}</text>
        <text x={22 + i * 174 + 78} y="176" textAnchor="middle" fontSize="15.5" fill={INK}>{b.l2}</text>
      </g>
    ))}
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${182 + i * 174} 145 H${192 + i * 174}`} stroke={GREEN} strokeWidth="4" markerEnd={`url(#${id})`} />
    ))}
    <rect x="24" y="242" width="672" height="84" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="360" y="276" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={INK}>{stripT}</text>
    <text x="360" y="304" textAnchor="middle" fontSize="16" fill={DIM}>{stripL}</text>
    <text x="360" y="366" textAnchor="middle" fontSize="16" fill={COPPER}>{foot}</text>
    <text x="24" y="412" fontSize="15" fill={DIM}>{foot2}</text>
    <text x="24" y="440" fontSize="15" fill={DIM}>{foot3}</text>
    <text x="24" y="468" fontSize="15" fill={DIM}>Every value above is the lesson&apos;s own — no invented numbers.</text>
  </Svg>
);

/* ---------------- Lesson 1: Microscopic drift → macroscopic circuit ---------------- */

export const DriftToCircuitDiagram: React.FC = () => (
  <Svg title="From microscopic electron drift to the macroscopic Ohm's law circuit, with the copper-trace worked example" h={700}>
    <Arrow id="ch5a-e" color={COPPER} />
    <Arrow id="ch5a-i" color={COPPER} />
    <Title>One law, two zoom levels: drift inside, circuit outside</Title>
    {/* LEFT: microscopic */}
    <rect x="24" y="70" width="330" height="330" rx="12" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="189" y="100" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={SKY}>MICROSCOPIC: INSIDE THE METAL</text>
    <path d="M56 140 H318" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#ch5a-e)" />
    <text x="187" y="128" textAnchor="middle" fontSize="15.5" fill={COPPER}>E = V / L → field across the metal</text>
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <g key={i}>
        <circle cx={72 + i * 47} cy="182" r="13" fill="none" stroke={DIM} strokeWidth="2" />
        <text x={72 + i * 47} y="188" textAnchor="middle" fontSize="15" fill={DIM}>+</text>
        <circle cx={72 + i * 47} cy="262" r="13" fill="none" stroke={DIM} strokeWidth="2" />
        <text x={72 + i * 47} y="268" textAnchor="middle" fontSize="15" fill={DIM}>+</text>
      </g>
    ))}
    <path d="M312 224 L272 214 L286 236 L242 226 L256 246 L208 236" fill="none" stroke={SKY} strokeWidth="2.5" strokeDasharray="5 4" />
    <circle cx="198" cy="234" r="9" fill={SKY} />
    <text x="198" y="239" textAnchor="middle" fontSize="13" fontWeight="700" fill={DARK}>−</text>
    <text x="189" y="312" textAnchor="middle" fontSize="15.5" fill={INK}>electrons drift AGAINST E,</text>
    <text x="189" y="336" textAnchor="middle" fontSize="15.5" fill={INK}>bouncing off lattice ions (+)</text>
    <text x="189" y="366" textAnchor="middle" fontSize="15" fill={DIM}>J = σE · drift under 1 mm/s · collisions → heat</text>
    {/* RIGHT: macroscopic circuit */}
    <rect x="366" y="70" width="330" height="330" rx="12" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="531" y="100" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={SKY}>MACROSCOPIC: THE CIRCUIT</text>
    {/* loop: top y=170, bottom y=330, left x=420, right x=642 */}
    <path d="M420 170 H642 V330 H420 Z" fill="none" stroke={WIRE} strokeWidth="3.5" />
    {/* resistor on top leg */}
    <rect x="499" y="159" width="64" height="22" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
    <text x="531" y="140" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R1 = ρL/A</text>
    <text x="478" y="152" fontSize="16" fontWeight="700" fill={ROSE}>+</text>
    <text x="572" y="152" fontSize="16" fontWeight="700" fill={SKY}>−</text>
    {/* battery on left leg: long/short plates */}
    <path d="M404 232 H436" stroke={INK} strokeWidth="3.5" />
    <path d="M412 252 H428" stroke={INK} strokeWidth="7" />
    <text x="382" y="228" fontSize="15" fontWeight="700" fill={COPPER}>+</text>
    <text x="382" y="262" fontSize="15" fill={DIM}>−</text>
    <text x="531" y="206" textAnchor="middle" fontSize="15" fill={DIM}>V_S · source (left leg)</text>
    {/* current arrow on top-right leg */}
    <path d="M596 170 H628" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#ch5a-i)" />
    <text x="612" y="238" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={COPPER}>I = V / R</text>
    {/* nodes + ground */}
    <Dot cx={642} cy={170} />
    <Dot cx={642} cy={330} />
    <text x="640" y="122" textAnchor="end" fontSize="15" fontWeight="700" fill={COPPER}>TP1 · Node 1: +V</text>
    <Ground x={531} y={330} />
    <text x="557" y="352" fontSize="15" fill={DIM}>Node 2 · GND · 0 V</text>
    <text x="531" y="392" textAnchor="middle" fontSize="15" fill={DIM}>same physics, averaged over billions of electrons</text>
    <FormulaPanel
      y={420}
      header="FORMULA — MICROSCOPIC ⇔ MACROSCOPIC: J = σE · V = I·R · R = ρL/A"
      lines={[
        { t: 'Model check: I = V/R = 12.0 V / 24.0 Ω = 0.500 A (500 mA)', b: true },
        { t: 'Trace (worked example): A = 1.75×10⁻⁸ m² → R = ρL/A = 0.144 Ω', c: DIM },
        { t: 'At 2.5 A: ΔV = 0.36 V (3.3 V rail → 2.94 V) · P = 0.90 W heat' },
      ]}
    />
    <text x="24" y="606" fontSize="15" fill={DIM}>Units check (lesson): 1 V ÷ 1 Ω = 1 A — and 1 V × 1 A = 1 W (1 J/s).</text>
    <text x="24" y="634" fontSize="15" fill={DIM}>Measure it: red probe on TP1, black probe on GND — that reads the full source V.</text>
    <text x="24" y="662" fontSize="15" fill={DIM}>§12 note: the drift picture is the Drude idealisation — steady drift, constant T.</text>
    <text x="24" y="690" fontSize="15" fill={COPPER}>Electrons drift AGAINST E; conventional current follows E.</text>
  </Svg>
);

export const FieldChainDiagram: React.FC = () => (
  <Process
    id="ch5a-chain"
    title="Why current is steady: the collision chain"
    boxes={[
      { t: 'APPLY V', l1: 'Battery makes', l2: 'E = V / L inside', c: COPPER },
      { t: 'ACCELERATE', l1: 'Field pulls each', l2: 'electron forward', c: SKY },
      { t: 'COLLIDE', l1: 'Lattice ions cap', l2: 'the speed: drift', c: ROSE },
      { t: 'STEADY FLOW', l1: 'J = σE — constant', l2: 'I = V / R', c: GREEN },
    ]}
    stripT="Resistance is not a wall — it is the collisions, billions per second."
    stripL="Field pull versus collisions settles to one steady drift velocity."
    foot="Microscopic J = σE and macroscopic I = V/R are the same law."
    foot2="Assumes constant temperature — heat the metal and its resistance changes."
    foot3="Drift speed stays under 1 mm/s; the field signal itself races ahead."
  />
);

/* ---------------- Lesson 2: V-I characteristics ---------------- */

export const ViQuadrantsDiagram: React.FC = () => (
  <Svg title="The V-I plane: a resistor is a straight line through the origin; a diode is an exponential with a 0.7 volt knee" h={740}>
    <Title>The V–I plane: shape is the device&apos;s identity card</Title>
    {/* quadrant labels outside the plot corners */}
    <text x="108" y="88" fontSize="15.5" fontWeight="700" fill={VIOLET}>Q2 · ACTIVE</text>
    <text x="642" y="88" textAnchor="end" fontSize="15.5" fontWeight="700" fill={GREEN}>Q1 · PASSIVE</text>
    <text x="108" y="432" fontSize="15.5" fontWeight="700" fill={GREEN}>Q3 · PASSIVE</text>
    <text x="642" y="432" textAnchor="end" fontSize="15.5" fontWeight="700" fill={VIOLET}>Q4 · ACTIVE</text>
    {/* axes: centre (365, 252); x 100..650, y 100..405 */}
    <line x1="365" y1="100" x2="365" y2="405" stroke={LINE} strokeWidth="2.5" />
    <line x1="100" y1="252" x2="650" y2="252" stroke={LINE} strokeWidth="2.5" />
    <text x="377" y="116" fontSize="15.5" fill={DIM}>I (mA) ↑</text>
    <text x="642" y="240" textAnchor="end" fontSize="15.5" fill={DIM}>V (V) →</text>
    {/* resistor line through origin */}
    <line x1="180" y1="348" x2="550" y2="156" stroke={GREEN} strokeWidth="3.5" />
    <text x="252" y="384" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={GREEN}>resistor: slope = 1/R, through origin</text>
    {/* diode exponential in Q1 */}
    <path d="M365 252 C410 251, 436 248, 452 240 C472 230, 486 196, 496 152" fill="none" stroke={ROSE} strokeWidth="3.5" />
    <line x1="452" y1="252" x2="452" y2="196" stroke={ROSE} strokeWidth="1.8" strokeDasharray="5 4" />
    <Dot cx={452} cy={240} color={ROSE} />
    <text x="452" y="278" textAnchor="middle" fontSize="15" fill={ROSE}>0.7 V knee</text>
    <text x="512" y="140" fontSize="15.5" fontWeight="700" fill={ROSE}>diode: exponential</text>
    {/* origin */}
    <Dot cx={365} cy={252} color={INK} />
    <text x="352" y="278" textAnchor="end" fontSize="15" fill={DIM}>origin (0, 0)</text>
    <text x="365" y="466" textAnchor="middle" fontSize="15.5" fill={INK}>Passive parts live only in Q1 + Q3, where P = V × I is absorbed (positive).</text>
    {/* how to read */}
    <rect x="24" y="482" width="672" height="58" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="360" y="508" textAnchor="middle" fontSize="15.5" fill={INK}>HOW TO READ: follow a curve from the origin — straight means ohmic (one R);</text>
    <text x="360" y="532" textAnchor="middle" fontSize="15.5" fill={DIM}>bent means non-ohmic. On this I–V plot the slope is conductance G = 1/R.</text>
    <FormulaPanel
      y={556}
      header="FORMULA — STATIC R_DC = V/I · DYNAMIC r_d = dv/di (TANGENT SLOPE)"
      lines={[
        { t: 'Diode (model): at I_Q = 2.0 mA, R_DC = 0.70 V / 2.0 mA = 350 Ω', b: true },
        { t: 'Same point, dynamic: r_d = V_T/I_Q = 26 mV / 2.0 mA = 13.0 Ω', c: DIM },
        { t: 'Small signals feel r_d (13 Ω), not R_DC (350 Ω) — 27× smaller.' },
      ]}
    />
    <text x="24" y="712" fontSize="15" fill={DIM}>§12 note: curves are idealised shapes — a real diode also leaks a small I_S in reverse.</text>
  </Svg>
);

export const StaticVsDynamicDiagram: React.FC = () => (
  <Svg title="Static versus dynamic resistance on a Zener breakdown curve: 1120 ohms static, 6 ohms dynamic" h={820}>
    <Title>Two resistances hide in one curve: the Zener example</Title>
    <text x="110" y="86" fontSize="15.5" fontWeight="700" fill={SKY}>ZENER BREAKDOWN REGION (REVERSE)</text>
    {/* axes: origin (100,380); x: |V| 5.4..5.9 -> 100 + (V-5.4)*920 ; y: I 0..30 mA -> 380 - I*9.33 */}
    <line x1="100" y1="96" x2="100" y2="380" stroke={LINE} strokeWidth="2.5" />
    <line x1="100" y1="380" x2="660" y2="380" stroke={LINE} strokeWidth="2.5" />
    {[0, 10, 20, 30].map((i) => (
      <g key={i}>
        <line x1="100" y1={380 - i * 9.33} x2="660" y2={380 - i * 9.33} stroke={LINE} strokeWidth="1" strokeDasharray="3 6" opacity="0.45" />
        <text x="88" y={380 - i * 9.33 + 5} textAnchor="end" fontSize="14.5" fill={DIM}>{i}</text>
      </g>
    ))}
    {[5.4, 5.6, 5.8].map((v) => (
      <text key={v} x={100 + (v - 5.4) * 920} y="406" textAnchor="middle" fontSize="14.5" fill={DIM}>{v.toFixed(1)}</text>
    ))}
    <text x="660" y="432" textAnchor="end" fontSize="15.5" fill={DIM}>reverse voltage |V| (V) →</text>
    <text x="52" y="238" fontSize="15.5" fill={DIM} transform="rotate(-90 52 238)" textAnchor="middle">current I (mA)</text>
    {/* static chords from origin */}
    <line x1="100" y1="380" x2="284" y2="333" stroke={DIM} strokeWidth="1.8" strokeDasharray="6 4" />
    <line x1="100" y1="380" x2="394" y2="147" stroke={DIM} strokeWidth="1.8" strokeDasharray="6 4" />
    <text x="118" y="258" fontSize="15" fill={DIM}>static chords (from origin)</text>
    {/* Zener curve through P1 (284,333) and P2 (394,147) */}
    <path d="M120 372 C200 366, 250 352, 284 333 C330 305, 372 238, 394 147 C404 112, 414 104, 426 98" fill="none" stroke={SKY} strokeWidth="3.5" />
    {/* dynamic segment */}
    <line x1="284" y1="333" x2="394" y2="147" stroke={COPPER} strokeWidth="4.5" />
    <Dot cx={284} cy={333} color={COPPER} />
    <Dot cx={394} cy={147} color={GREEN} />
    <text x="270" y="316" textAnchor="end" fontSize="15.5" fontWeight="700" fill={COPPER}>P1: 5.60 V · 5 mA</text>
    <text x="410" y="140" fontSize="15.5" fontWeight="700" fill={GREEN}>P2: 5.72 V · 25 mA</text>
    <text x="436" y="238" fontSize="15.5" fill={COPPER}>ΔV = 0.12 V</text>
    <text x="436" y="264" fontSize="15.5" fill={COPPER}>ΔI = 20 mA</text>
    <text x="436" y="290" fontSize="15" fill={DIM}>amber segment = dynamic slope</text>
    {/* static vs dynamic panels */}
    <rect x="24" y="452" width="330" height="118" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="44" y="482" fontSize="15.5" fontWeight="700" fill={SKY}>STATIC R_DC = V/I (CHORD)</text>
    <text x="44" y="510" fontSize="15.5" fill={INK}>P1: 5.60 V / 5.0 mA = 1120 Ω</text>
    <text x="44" y="536" fontSize="15.5" fill={INK}>P2: 5.72 V / 25.0 mA = 229 Ω</text>
    <text x="44" y="560" fontSize="15" fill={DIM}>swings wildly with the bias point</text>
    <rect x="366" y="452" width="330" height="118" rx="10" fill={PANEL} stroke={COPPER2} strokeWidth="2" />
    <text x="386" y="482" fontSize="15.5" fontWeight="700" fill={COPPER}>DYNAMIC r_d = ΔV/ΔI (SLOPE)</text>
    <text x="386" y="510" fontSize="15.5" fill={INK}>0.12 V / 20 mA = 6.0 Ω only</text>
    <text x="386" y="536" fontSize="15.5" fill={INK}>2.0 mA ripple → 12.0 mV out</text>
    <text x="386" y="560" fontSize="15" fill={DIM}>small signals feel only this slope</text>
    <text x="360" y="602" textAnchor="middle" fontSize="15.5" fill={INK}>HOW TO READ: chord from the origin gives static R; the local slope gives dynamic r_d.</text>
    <FormulaPanel
      y={618}
      header="FORMULA — DYNAMIC RESISTANCE r_d = dv/di AT THE Q-POINT"
      lines={[
        { t: 'Zener (worked): r_d = (5.72 − 5.60) / (25 − 5 mA) = 6.00 Ω', b: true },
        { t: 'Ripple: ΔV = ΔI × r_d = 2.0 mA × 6.00 Ω = 12.0 mV — regulation.', c: DIM },
      ]}
    />
    <text x="24" y="792" fontSize="15" fill={DIM}>Diode check (model): R_DC 350 Ω vs r_d 13.0 Ω at 2.0 mA — never swap them.</text>
  </Svg>
);
