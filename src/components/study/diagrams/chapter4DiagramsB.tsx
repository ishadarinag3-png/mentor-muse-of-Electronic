import React from 'react';

/**
 * Chapter 4 original SVG diagrams — Lessons 3–4 (Colour codes & SMD markings).
 * Drawn components with real band colours and printed codes; dark reader palette.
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

/* ---------------- Lesson 3: Colour bands ---------------- */

const BandResistor: React.FC<{ y: number; bands: { x: number; color: string }[]; body?: string }> = ({ y, bands, body = '#b45309' }) => (
  <g>
    <line x1="30" y1={y + 35} x2="120" y2={y + 35} stroke={DIM} strokeWidth="6" />
    <line x1="600" y1={y + 35} x2="690" y2={y + 35} stroke={DIM} strokeWidth="6" />
    <rect x="120" y={y} width="480" height="70" rx="30" fill={body} stroke={INK} strokeWidth="2.5" />
    {bands.map((b, i) => (
      <rect key={i} x={b.x} y={y} width="34" height="70" fill={b.color} stroke="#0f172a" strokeWidth="1.5" />
    ))}
  </g>
);

export const ColorBandsDiagram: React.FC = () => (
  <Svg title="A 4-band resistor decoded: yellow violet orange gold equals 47 kilohms plus-minus 5 percent" h={430}>
    <text x="360" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Reading a 4-band resistor</text>
    <BandResistor y={90} bands={[
      { x: 190, color: '#facc15' }, { x: 262, color: '#8b5cf6' },
      { x: 334, color: '#f97316' }, { x: 500, color: '#d4af37' },
    ]} />
    {/* decode labels */}
    {[
      { x: 207, t: 'YELLOW', v: '4', c: '#facc15' },
      { x: 279, t: 'VIOLET', v: '7', c: '#a78bfa' },
      { x: 351, t: 'ORANGE', v: '× 1,000', c: '#fb923c' },
      { x: 517, t: 'GOLD', v: '± 5 %', c: '#d4af37' },
    ].map((d, i) => (
      <g key={i}>
        <line x1={d.x} y1="160" x2={d.x} y2="196" stroke={LINE} strokeWidth="1.5" />
        <text x={d.x} y="222" textAnchor="middle" fontSize="15" fontWeight="700" fill={d.c}>{d.t}</text>
        <text x={d.x} y="248" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>{d.v}</text>
      </g>
    ))}
    <text x="207" y="278" textAnchor="middle" fontSize="14.5" fill={DIM}>digit</text>
    <text x="279" y="278" textAnchor="middle" fontSize="14.5" fill={DIM}>digit</text>
    <text x="351" y="278" textAnchor="middle" fontSize="14.5" fill={DIM}>multiplier</text>
    <text x="517" y="278" textAnchor="middle" fontSize="14.5" fill={DIM}>tolerance (wider gap)</text>
    <rect x="120" y="306" width="480" height="52" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="360" y="340" textAnchor="middle" fontSize="18" fontWeight="700" fill={GREEN}>47 × 1,000 = 47 kΩ ± 5 %  →  44.65 kΩ … 49.35 kΩ</text>
    <text x="360" y="392" textAnchor="middle" fontSize="15.5" fill={DIM}>Read from the end OPPOSITE the tolerance band — the gold band always reads last.</text>
  </Svg>
);

export const FiveBandDecodeDiagram: React.FC = () => (
  <Svg title="Decoding a 5-band precision resistor in four steps: 10.0 kilohms plus-minus 1 percent" h={440}>
    <text x="360" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>5-band precision: three digits, then multiplier</text>
    <BandResistor y={66} body="#0369a1" bands={[
      { x: 180, color: '#92400e' }, { x: 240, color: '#1f2937' }, { x: 300, color: '#1f2937' },
      { x: 360, color: '#dc2626' }, { x: 500, color: '#92400e' },
    ]} />
    <text x="360" y="168" textAnchor="middle" fontSize="15.5" fill={DIM}>brown – black – black – red – brown</text>
    <Arrow id="ch4b-steps" color={GREEN} />
    {[
      { t: 'DIGITS', l1: '1 · 0 · 0', l2: '→ 100', c: SKY },
      { t: 'MULTIPLIER', l1: 'red = × 100', l2: '100 × 100', c: AMBER },
      { t: 'VALUE', l1: '10,000 Ω', l2: '= 10.0 kΩ', c: GREEN },
      { t: 'TOLERANCE', l1: 'brown = ± 1 %', l2: 'E96 precision', c: VIOLET },
    ].map((b, i) => (
      <g key={i}>
        <rect x={22 + i * 174} y="200" width="156" height="110" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2.5" />
        <text x={22 + i * 174 + 78} y="230" textAnchor="middle" fontSize="15" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={22 + i * 174 + 78} y="262" textAnchor="middle" fontSize="15.5" fill={INK}>{b.l1}</text>
        <text x={22 + i * 174 + 78} y="286" textAnchor="middle" fontSize="15.5" fill={INK}>{b.l2}</text>
      </g>
    ))}
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${182 + i * 174} 255 H${192 + i * 174}`} stroke={GREEN} strokeWidth="4" markerEnd="url(#ch4b-steps)" />
    ))}
    <text x="360" y="356" textAnchor="middle" fontSize="16" fill={INK}>Five bands buy you a third digit — that is what makes 1 % and 0.1 % parts possible.</text>
    <text x="360" y="384" textAnchor="middle" fontSize="15" fill={DIM}>Same value as the 4-band example ×10 finer: 10.0 kΩ could be 9.90–10.10 kΩ, not 9.5–10.5 kΩ.</text>
  </Svg>
);

/* ---------------- Lesson 4: SMD markings & packages ---------------- */

const Chip: React.FC<{ x: number; y: number; code: string; decode: string; sub: string; c: string }> = ({ x, y, code, decode, sub, c }) => (
  <g>
    <rect x={x} y={y} width="300" height="86" rx="10" fill="#334155" stroke={INK} strokeWidth="2.5" />
    <rect x={x} y={y} width="42" height="86" fill="#cbd5e1" stroke={INK} strokeWidth="1.5" />
    <rect x={x + 258} y={y} width="42" height="86" fill="#cbd5e1" stroke={INK} strokeWidth="1.5" />
    <text x={x + 150} y={y + 56} textAnchor="middle" fontSize="30" fontWeight="700" fill="#f8fafc" letterSpacing="4">{code}</text>
    <text x={x + 150} y={y + 122} textAnchor="middle" fontSize="16.5" fontWeight="700" fill={c}>{decode}</text>
    <text x={x + 150} y={y + 148} textAnchor="middle" fontSize="14.5" fill={DIM}>{sub}</text>
  </g>
);

export const SmdMarkingsDiagram: React.FC = () => (
  <Svg title="Four SMD chip markings decoded: 103, 1002, 01C and R010" h={460}>
    <text x="360" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>The code IS the value — compressed</text>
    <Chip x={45} y={70} code="103" decode="10 × 10³ = 10 kΩ" sub="3-digit code · 5 % parts" c={SKY} />
    <Chip x={375} y={70} code="1002" decode="100 × 10² = 10.0 kΩ" sub="4-digit code · 1 % parts" c={AMBER} />
    <Chip x={45} y={248} code="01C" decode="EIA-96: 100 × 100 = 10.0 kΩ" sub="number = table value, letter = multiplier" c={GREEN} />
    <Chip x={375} y={248} code="R010" decode="R = decimal point → 0.010 Ω" sub="current-sense shunt · 10 mΩ" c={VIOLET} />
    <text x="360" y="440" textAnchor="middle" fontSize="15.5" fill={DIM}>Four codes, one theme: digits × a power of ten. Only the packaging of the idea changes.</text>
  </Svg>
);

export const PackageLadderDiagram: React.FC = () => (
  <Svg title="SMD package ladder: footprint length drawn to scale with power ratings" h={430}>
    <text x="360" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Bigger footprint, bigger wattage (drawn to scale)</text>
    {[
      { name: '0402', mm: '1.0 × 0.5 mm', w: 60, p: '1/16 W', c: LINE },
      { name: '0603', mm: '1.6 × 0.8 mm', w: 96, p: '1/10 W', c: SKY },
      { name: '0805', mm: '2.0 × 1.25 mm', w: 120, p: '1/8 W', c: GREEN },
      { name: '1206', mm: '3.2 × 1.6 mm', w: 192, p: '1/4 W', c: AMBER },
      { name: '2512', mm: '6.3 × 3.2 mm', w: 378, p: '1 W', c: ROSE },
    ].map((r, i) => (
      <g key={i}>
        <text x="118" y={104 + i * 58} textAnchor="end" fontSize="17" fontWeight="700" fill={INK}>{r.name}</text>
        <rect x="130" y={82 + i * 58} width={r.w} height="30" rx="5" fill="#334155" stroke={r.c} strokeWidth="2.5" />
        <rect x="130" y={82 + i * 58} width="12" height="30" fill="#cbd5e1" />
        <rect x={130 + r.w - 12} y={82 + i * 58} width="12" height="30" fill="#cbd5e1" />
        <text x={146 + r.w} y={104 + i * 58} fontSize="15.5" fill={DIM}>{r.mm} · {r.p}</text>
      </g>
    ))}
    <text x="360" y="398" textAnchor="middle" fontSize="16" fill={GREEN}>Heat escapes through the pads: more copper area → lower thermal resistance → more watts.</text>
    <text x="360" y="424" textAnchor="middle" fontSize="14.5" fill={ROSE}>Warning: imperial 0603 (1.6 mm) is NOT metric 0603 (0.6 mm) — check the datasheet, not the nickname.</text>
  </Svg>
);
