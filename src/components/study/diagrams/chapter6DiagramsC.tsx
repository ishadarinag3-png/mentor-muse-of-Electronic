import React from 'react';

/**
 * Chapter 6 original SVG diagrams — Lessons 4–5 (Kelvin sensing & CAT safety ratings).
 * All numbers are the lessons' own worked values; dark reader palette.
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

/* ---------------- Lesson 4: Kelvin (4-wire) sensing ---------------- */

export const KelvinSetupDiagram: React.FC = () => (
  <Svg title="Four-wire Kelvin measurement: force leads carry the current, sense leads measure only the device" h={450}>
    <text x="360" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Four wires: two to push, two to peek</text>
    {/* DUT */}
    <rect x="290" y="185" width="140" height="60" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="360" y="212" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R_x = 0.100 Ω</text>
    <text x="360" y="234" textAnchor="middle" fontSize="14" fill={DIM}>device under test</text>
    {/* force path: source + left, return bottom */}
    <rect x="40" y="90" width="170" height="64" rx="10" fill={PANEL} stroke={AMBER} strokeWidth="2.5" />
    <text x="125" y="118" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={AMBER}>CURRENT SOURCE</text>
    <text x="125" y="140" textAnchor="middle" fontSize="14.5" fill={INK}>forces I = 1.000 A</text>
    <path d="M210 122 H262 V185" fill="none" stroke={AMBER} strokeWidth="3" />
    <text x="216" y="106" fontSize="14.5" fill={AMBER}>FORCE + · carries the 1 A</text>
    <path d="M290 245 V330 H125 V154" fill="none" stroke={AMBER} strokeWidth="3" />
    <text x="200" y="322" fontSize="14.5" fill={AMBER}>FORCE − return</text>
    {/* sense path: voltmeter right */}
    <rect x="510" y="90" width="170" height="64" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="595" y="118" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={GREEN}>VOLTMETER</text>
    <text x="595" y="140" textAnchor="middle" fontSize="14.5" fill={INK}>R_in = 10 MΩ ≈ no current</text>
    <path d="M510 122 H458 V185" fill="none" stroke={GREEN} strokeWidth="3" />
    <text x="470" y="176" fontSize="14.5" fill={GREEN}>SENSE + · clips inside</text>
    <path d="M595 154 V330 H430 V245" fill="none" stroke={GREEN} strokeWidth="3" />
    <text x="520" y="322" fontSize="14.5" fill={GREEN}>SENSE −</text>
    <Dot cx={290} cy={200} color={GREEN} />
    <Dot cx={430} cy={200} color={GREEN} />
    <rect x="110" y="366" width="500" height="56" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="360" y="389" textAnchor="middle" fontSize="16" fill={INK}>Sense leads carry ~10 nA → their drops are ~nanovolts.</text>
    <text x="360" y="413" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>Meter reads 100.0 mV → R_x = 0.100 Ω. Exact.</text>
  </Svg>
);

export const TwoWireErrorDiagram: React.FC = () => (
  <Svg title="Two-wire resistance measurement: lead resistance adds directly to the reading, a 440 percent error" h={430}>
    <text x="360" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Two-wire ohms: the leads vote too</text>
    {/* series chain: meter -> lead 0.22 -> Rx 0.100 -> lead 0.22 -> meter */}
    <rect x="40" y="150" width="130" height="90" rx="10" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <text x="105" y="188" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>DMM Ω</text>
    <text x="105" y="212" textAnchor="middle" fontSize="14" fill={DIM}>source + sense</text>
    <text x="105" y="230" textAnchor="middle" fontSize="14" fill={DIM}>share the leads</text>
    <line x1="170" y1="170" x2="230" y2="170" stroke={INK} strokeWidth="2.5" />
    <rect x="230" y="152" width="90" height="36" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <text x="275" y="176" textAnchor="middle" fontSize="15" fill={ROSE}>lead 0.22 Ω</text>
    <line x1="320" y1="170" x2="360" y2="170" stroke={INK} strokeWidth="2.5" />
    <rect x="360" y="146" width="110" height="48" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="415" y="176" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R_x 0.100 Ω</text>
    <line x1="470" y1="170" x2="510" y2="170" stroke={INK} strokeWidth="2.5" />
    <rect x="510" y="152" width="90" height="36" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <text x="555" y="176" textAnchor="middle" fontSize="15" fill={ROSE}>lead 0.22 Ω</text>
    <path d="M600 170 H660 V260 H105 V240" fill="none" stroke={INK} strokeWidth="2.5" />
    <rect x="140" y="286" width="440" height="92" rx="10" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="360" y="316" textAnchor="middle" fontSize="16" fill={INK}>Meter sees the whole loop: 0.22 + 0.100 + 0.22 = 0.540 Ω</text>
    <text x="360" y="344" textAnchor="middle" fontSize="17" fontWeight="700" fill={ROSE}>+440 % error — and zeroing (REL) only works until the leads move.</text>
    <text x="360" y="368" textAnchor="middle" fontSize="14.5" fill={DIM}>Below ~10 Ω, stop trusting two wires: go Kelvin (four-wire).</text>
  </Svg>
);

/* ---------------- Lesson 5: CAT ratings ---------------- */

export const CatChainDiagram: React.FC = () => (
  <Svg title="The measurement-category chain: CAT IV at the origin of the installation down to CAT I electronics" h={440}>
    <text x="360" y="38" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Danger lives upstream: the category chain</text>
    {[
      { y: 70, t: 'CAT IV · ORIGIN OF INSTALLATION', s: 'utility connection, service entrance, overhead lines — surges to 8 kV', c: ROSE },
      { y: 148, t: 'CAT III · DISTRIBUTION', s: 'panels, breakers, fixed wiring, industrial motors — surges to 6 kV', c: AMBER },
      { y: 226, t: 'CAT II · RECEPTACLE OUTLETS', s: 'wall sockets and the appliances plugged into them — surges to 4 kV', c: SKY },
      { y: 304, t: 'CAT I · ELECTRONICS', s: 'protected low-energy circuits, signal levels — surges to 2.5 kV', c: GREEN },
    ].map((r, i) => (
      <g key={i}>
        <rect x={70 + i * 26} y={r.y} width={580 - i * 52} height="62" rx="10" fill={PANEL} stroke={r.c} strokeWidth="2.5" />
        <text x="360" y={r.y + 26} textAnchor="middle" fontSize="16" fontWeight="700" fill={r.c}>{r.t}</text>
        <text x="360" y={r.y + 50} textAnchor="middle" fontSize="14" fill={INK}>{r.s}</text>
      </g>
    ))}
    <path d="M52 101 V335" stroke={DIM} strokeWidth="2.5" markerEnd="url(#ch6c-down)" />
    <Arrow id="ch6c-down" color={DIM} />
    <text x="30" y="222" fontSize="14.5" fill={DIM} transform="rotate(-90 30 222)" textAnchor="middle">fault energy falls downstream</text>
    <text x="360" y="404" textAnchor="middle" fontSize="16" fill={INK}>Transient test levels shown for a 600 V rating (IEC 61010) — the lesson's own figures.</text>
    <text x="360" y="428" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>A higher-CAT meter may always work downstream — never the reverse.</text>
  </Svg>
);

export const SurgeJourneyDiagram: React.FC = () => (
  <StepBoxes
    id="ch6c-surge"
    title="A surge's journey toward your meter"
    note="Match the meter's category to the worst surge that can REACH it."
    boxes={[
      { t: '1 · LIGHTNING', l1: 'Strike couples onto', l2: 'the grid: kV spike', c: ROSE },
      { t: '2 · PROPAGATES', l1: 'Travels the wiring,', l2: 'weakened by loads', c: AMBER },
      { t: '3 · ARRIVES', l1: 'Hits your probes', l2: 'on top of the mains', c: SKY },
      { t: '4 · SURVIVED IF…', l1: 'Clearances, MOV', l2: 'and fuse hold', c: GREEN },
    ]}
  />
);
