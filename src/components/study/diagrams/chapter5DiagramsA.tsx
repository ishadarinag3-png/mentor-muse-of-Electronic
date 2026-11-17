import React from 'react';

/**
 * Chapter 5 original SVG diagrams — Lessons 1–2 (Ohm's law meaning & V-I characteristics).
 * Numbers are the lessons' own worked values, cross-checked; dark reader palette.
 * viewBox is 720 wide; font sizes >= 15 keep labels readable at phone width.
 */
const INK = '#e2e8f0';
const DIM = '#94a3b8';
const SKY = '#38bdf8';
const AMBER = '#fbbf24';
const GREEN = '#34d399';
const ROSE = '#fb7185';
const VIOLET = '#a78bfa';
const PANEL = '#1e293b';
const LINE = '#64748b';

const Svg: React.FC<{ title: string; h?: number; children: React.ReactNode }> = ({ title, h = 420, children }) => (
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
const Dot: React.FC<{ cx: number; cy: number; color?: string }> = ({ cx, cy, color = AMBER }) => (
  <circle cx={cx} cy={cy} r="7" fill={color} stroke="#0f172a" strokeWidth="2" />
);
const StepBoxes: React.FC<{ id: string; title: string; note: string; boxes: { t: string; l1: string; l2: string; c: string }[] }> = ({ id, title, note, boxes }) => (
  <Svg title={title} h={360}>
    <Arrow id={id} color={GREEN} />
    <text x="360" y="52" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>{title}</text>
    {boxes.map((b, i) => (
      <g key={i}>
        <rect x={22 + i * 174} y="120" width="156" height="120" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2.5" />
        <text x={22 + i * 174 + 78} y="152" textAnchor="middle" fontSize="16" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={22 + i * 174 + 78} y="186" textAnchor="middle" fontSize="15.5" fill={INK}>{b.l1}</text>
        <text x={22 + i * 174 + 78} y="210" textAnchor="middle" fontSize="15.5" fill={INK}>{b.l2}</text>
      </g>
    ))}
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${182 + i * 174} 180 H${192 + i * 174}`} stroke={GREEN} strokeWidth="4" markerEnd={`url(#${id})`} />
    ))}
    <text x="360" y="300" textAnchor="middle" fontSize="17" fill={DIM}>{note}</text>
  </Svg>
);

/* ---------------- Lesson 1: Microscopic drift → macroscopic circuit ---------------- */

export const DriftToCircuitDiagram: React.FC = () => (
  <Svg title="From microscopic electron drift to the macroscopic Ohm's law circuit, with the copper-trace worked example" h={450}>
    <text x="360" y="38" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>One law, two zoom levels</text>
    {/* LEFT: microscopic */}
    <rect x="20" y="64" width="335" height="240" rx="12" fill="none" stroke={LINE} strokeWidth="1.5" />
    <text x="187" y="92" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>MICROSCOPIC: inside the metal</text>
    {/* lattice ions */}
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <g key={i}>
        <circle cx={70 + i * 48} cy="140" r="13" fill="none" stroke={DIM} strokeWidth="2" />
        <text x={70 + i * 48} y="146" textAnchor="middle" fontSize="15" fill={DIM}>+</text>
        <circle cx={70 + i * 48} cy="215" r="13" fill="none" stroke={DIM} strokeWidth="2" />
        <text x={70 + i * 48} y="221" textAnchor="middle" fontSize="15" fill={DIM}>+</text>
      </g>
    ))}
    {/* E field arrow */}
    <path d="M60 108 H300" stroke={AMBER} strokeWidth="3.5" markerEnd="url(#ch5a-e)" />
    <Arrow id="ch5a-e" color={AMBER} />
    <text x="180" y="100" textAnchor="middle" fontSize="15" fill={AMBER}>E = V / L</text>
    {/* drifting electrons with collision zigzag */}
    <path d="M310 178 L268 168 L282 190 L238 180 L252 200 L205 190" fill="none" stroke={SKY} strokeWidth="2.5" strokeDasharray="5 4" />
    <circle cx="196" cy="188" r="9" fill={SKY} />
    <text x="196" y="193" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">−</text>
    <text x="187" y="256" textAnchor="middle" fontSize="14.5" fill={INK}>electrons drift AGAINST E, bouncing off ions</text>
    <text x="187" y="280" textAnchor="middle" fontSize="14.5" fill={DIM}>drift speed under 1 mm/s — collisions become heat</text>
    {/* RIGHT: macroscopic */}
    <rect x="365" y="64" width="335" height="240" rx="12" fill="none" stroke={LINE} strokeWidth="1.5" />
    <text x="532" y="92" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>MACROSCOPIC: the circuit</text>
    <line x1="420" y1="130" x2="640" y2="130" stroke={INK} strokeWidth="2.5" />
    <line x1="420" y1="130" x2="420" y2="230" stroke={INK} strokeWidth="2.5" />
    <line x1="640" y1="130" x2="640" y2="230" stroke={INK} strokeWidth="2.5" />
    <line x1="420" y1="230" x2="640" y2="230" stroke={INK} strokeWidth="2.5" />
    <rect x="498" y="108" width="64" height="44" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="530" y="136" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R = ρL/A</text>
    <line x1="408" y1="158" x2="432" y2="158" stroke={INK} strokeWidth="3.5" />
    <line x1="414" y1="176" x2="426" y2="176" stroke={INK} strokeWidth="7" />
    <text x="395" y="200" fontSize="14.5" fill={DIM}>V</text>
    <path d="M470 122 H560" stroke={GREEN} strokeWidth="3" markerEnd="url(#ch5a-i)" />
    <Arrow id="ch5a-i" color={GREEN} />
    <text x="515" y="112" textAnchor="middle" fontSize="14.5" fill={GREEN}>I = V / R</text>
    <text x="532" y="262" textAnchor="middle" fontSize="14.5" fill={INK}>the same physics, averaged over billions of electrons</text>
    <text x="532" y="284" textAnchor="middle" fontSize="14.5" fill={DIM}>current follows E; electrons flow the other way</text>
    {/* worked example strip */}
    <rect x="60" y="326" width="600" height="92" rx="10" fill={PANEL} stroke={AMBER} strokeWidth="2" />
    <text x="360" y="356" textAnchor="middle" fontSize="16" fill={INK}>Worked trace: copper, 150 mm long, 0.50 mm × 35 µm → A = 1.75 × 10⁻⁸ m², R = ρL/A = 0.144 Ω</text>
    <text x="360" y="386" textAnchor="middle" fontSize="16" fill={GREEN}>At 2.5 A: ΔV = 0.36 V lost along the trace, and P = 0.90 W of heat in the board.</text>
  </Svg>
);

export const FieldChainDiagram: React.FC = () => (
  <StepBoxes
    id="ch5a-chain"
    title="Why current is steady: the collision chain"
    note="Resistance is not a wall — it is the collisions, happening billions of times per second."
    boxes={[
      { t: 'APPLY V', l1: 'Battery makes', l2: 'E = V / L inside', c: AMBER },
      { t: 'ACCELERATE', l1: 'Field pulls each', l2: 'electron forward', c: SKY },
      { t: 'COLLIDE', l1: 'Lattice ions cap', l2: 'the speed: drift', c: ROSE },
      { t: 'STEADY FLOW', l1: 'J = σE — constant', l2: 'I = V / R', c: GREEN },
    ]}
  />
);

/* ---------------- Lesson 2: V-I characteristics ---------------- */

export const ViQuadrantsDiagram: React.FC = () => (
  <Svg title="The V-I plane: a resistor is a straight line through the origin; a diode is an exponential with a 0.7 volt knee" h={450}>
    <text x="360" y="38" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>The V–I plane: where a device lives tells you what it is</text>
    {/* axes through centre (380, 235) */}
    <line x1="380" y1="70" x2="380" y2="390" stroke={LINE} strokeWidth="2.5" />
    <line x1="90" y1="235" x2="680" y2="235" stroke={LINE} strokeWidth="2.5" />
    <text x="672" y="226" textAnchor="end" fontSize="15" fill={DIM}>V →</text>
    <text x="392" y="84" fontSize="15" fill={DIM}>I →</text>
    <text x="520" y="100" fontSize="15" fontWeight="700" fill={SKY}>Q1 · passive</text>
    <text x="140" y="100" fontSize="15" fontWeight="700" fill={VIOLET}>Q2 · active (source)</text>
    <text x="140" y="382" fontSize="15" fontWeight="700" fill={VIOLET}>Q3 · passive</text>
    <text x="520" y="382" fontSize="15" fontWeight="700" fill={VIOLET}>Q4 · active (source)</text>
    {/* resistor line through origin, both directions */}
    <line x1="150" y1="345" x2="610" y2="125" stroke={GREEN} strokeWidth="3.5" />
    <text x="700" y="112" textAnchor="end" fontSize="15.5" fontWeight="700" fill={GREEN}>resistor: slope = 1/R, always</text>
    {/* diode exponential in Q1 */}
    <path d="M380 235 C440 234, 478 230, 505 214 C532 198, 548 160, 560 96" fill="none" stroke={ROSE} strokeWidth="3.5" />
    <line x1="505" y1="235" x2="505" y2="120" stroke={ROSE} strokeWidth="1.8" strokeDasharray="5 4" />
    <text x="505" y="258" textAnchor="middle" fontSize="14.5" fill={ROSE}>0.7 V knee</text>
    <text x="700" y="160" textAnchor="end" fontSize="15.5" fontWeight="700" fill={ROSE}>diode: exponential</text>
    <text x="360" y="428" textAnchor="middle" fontSize="16" fill={INK}>A passive part can only live in Q1 and Q3 — there P = V × I is always absorbed, never delivered.</text>
  </Svg>
);

export const StaticVsDynamicDiagram: React.FC = () => (
  <Svg title="Static versus dynamic resistance on a Zener breakdown curve: 1120 ohms static, 6 ohms dynamic" h={450}>
    <text x="360" y="38" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Two resistances hide in one curve</text>
    {/* axes: x = reverse voltage magnitude 5.3..5.9 mapped 110..660; y = I 0..30 mA mapped 340..80 */}
    <line x1="110" y1="80" x2="110" y2="340" stroke={LINE} strokeWidth="2.5" />
    <line x1="110" y1="340" x2="660" y2="340" stroke={LINE} strokeWidth="2.5" />
    <text x="660" y="366" textAnchor="end" fontSize="15" fill={DIM}>reverse voltage |V| (Zener breakdown region)</text>
    <text x="60" y="210" fontSize="15.5" fill={DIM} transform="rotate(-90 60 210)" textAnchor="middle">current I (mA)</text>
    {/* curve: gentle then steep through P1 (5.60,5) and P2 (5.72,25) */}
    {/* x(V) = 110 + (V-5.3)*916 ; y(I) = 340 - I*8.67 */}
    <path d="M156 336 C260 330, 330 322, 385 297 C420 282, 448 240, 495 124 C510 88, 520 84, 528 82" fill="none" stroke={SKY} strokeWidth="3.5" />
    {/* dynamic slope segment between the two operating points */}
    <line x1="385" y1="297" x2="495" y2="124" stroke={AMBER} strokeWidth="4" />
    <Dot cx={385} cy={297} color={AMBER} />
    <Dot cx={495} cy={124} color={GREEN} />
    <text x="330" y="276" textAnchor="middle" fontSize="15" fontWeight="700" fill={AMBER}>P1: 5.60 V, 5 mA</text>
    <text x="520" y="112" fontSize="15" fontWeight="700" fill={GREEN}>P2: 5.72 V, 25 mA</text>
    <text x="255" y="322" fontSize="15" fill={DIM}>the amber segment IS the dynamic resistance</text>
    <rect x="420" y="196" width="248" height="92" rx="10" fill={PANEL} stroke={AMBER} strokeWidth="2" />
    <text x="544" y="224" textAnchor="middle" fontSize="15" fill={INK}>STATIC: 1120 Ω → 229 Ω</text>
    <text x="544" y="250" textAnchor="middle" fontSize="15" fill={INK}>DYNAMIC: ΔV/ΔI = 0.12 V / 20 mA</text>
    <text x="544" y="276" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>= 6 Ω — the ripple killer</text>
    <text x="360" y="404" textAnchor="middle" fontSize="16" fill={INK}>Small wiggles feel only the slope (dynamic R) — that is why a Zener regulates.</text>
    <text x="360" y="428" textAnchor="middle" fontSize="15" fill={DIM}>A 2 mA ripple × 6 Ω = only 12 mV of output ripple.</text>
  </Svg>
);
