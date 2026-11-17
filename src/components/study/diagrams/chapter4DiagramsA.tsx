import React from 'react';

/**
 * Chapter 4 original SVG diagrams — Lessons 1–2 (Resistor roles & construction).
 * Proper schematic symbols, labelled parts, colour coding; dark reader palette.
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

const ResH: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <rect x={cx - 32} y={cy - 11} width="64" height="22" fill={PANEL} stroke={INK} strokeWidth="2.5" />
);
const ResV: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <rect x={cx - 11} y={cy - 32} width="22" height="64" fill={PANEL} stroke={INK} strokeWidth="2.5" />
);
const Dot: React.FC<{ cx: number; cy: number; color?: string }> = ({ cx, cy, color = AMBER }) => (
  <circle cx={cx} cy={cy} r="7" fill={color} stroke="#0f172a" strokeWidth="2" />
);
const Gnd: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g stroke={INK} strokeWidth="2.5">
    <line x1={x} y1={y} x2={x} y2={y + 10} />
    <line x1={x - 14} y1={y + 10} x2={x + 14} y2={y + 10} />
    <line x1={x - 9} y1={y + 16} x2={x + 9} y2={y + 16} />
    <line x1={x - 4} y1={y + 22} x2={x + 4} y2={y + 22} />
  </g>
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

/* ---------------- Lesson 1: Two archetypal resistor roles ---------------- */

export const TwoRolesDiagram: React.FC = () => (
  <Svg title="Two archetypal resistor roles: LED current limiting and I2C pull-up" h={440}>
    <text x="360" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Two jobs resistors do every day</text>
    {/* LEFT PANEL: LED limiting */}
    <rect x="20" y="70" width="330" height="300" rx="12" fill="none" stroke={LINE} strokeWidth="1.5" />
    <text x="185" y="98" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={SKY}>(A) SERIES CURRENT LIMITING</text>
    <line x1="70" y1="140" x2="118" y2="140" stroke={INK} strokeWidth="2.5" />
    <ResH cx={150} cy={140} />
    <line x1="182" y1="140" x2="290" y2="140" stroke={INK} strokeWidth="2.5" />
    <text x="52" y="145" fontSize="15.5" fill={AMBER}>+3.3 V</text>
    <text x="150" y="118" textAnchor="middle" fontSize="15.5" fill={INK}>R_limit = 150 Ω</text>
    <text x="150" y="168" textAnchor="middle" fontSize="14.5" fill={DIM}>drops the spare 0.30 V</text>
    {/* LED symbol */}
    <line x1="290" y1="140" x2="290" y2="185" stroke={INK} strokeWidth="2.5" />
    <path d="M272 185 L308 185 L290 218 Z" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <line x1="270" y1="224" x2="310" y2="224" stroke={INK} strokeWidth="3" />
    <line x1="290" y1="224" x2="290" y2="262" stroke={INK} strokeWidth="2.5" />
    <path d="M306 190 L322 174" stroke={AMBER} strokeWidth="2.5" markerEnd="url(#ch4a-led)" />
    <path d="M312 202 L328 186" stroke={AMBER} strokeWidth="2.5" markerEnd="url(#ch4a-led)" />
    <Arrow id="ch4a-led" color={AMBER} />
    <text x="185" y="252" textAnchor="middle" fontSize="15.5" fill={INK}>LED: V_F = 3.0 V</text>
    <line x1="70" y1="300" x2="290" y2="300" stroke={INK} strokeWidth="2.5" />
    <line x1="290" y1="262" x2="290" y2="300" stroke={INK} strokeWidth="2.5" />
    <line x1="70" y1="140" x2="70" y2="300" stroke={INK} strokeWidth="2.5" />
    <text x="185" y="330" textAnchor="middle" fontSize="15.5" fill={GREEN}>I_F = (3.3 − 3.0) / 150 = 2.0 mA — set by R</text>
    <text x="185" y="356" textAnchor="middle" fontSize="14.5" fill={DIM}>No R? The LED takes all it can — and dies.</text>
    {/* RIGHT PANEL: I2C pull-up */}
    <rect x="370" y="70" width="330" height="300" rx="12" fill="none" stroke={LINE} strokeWidth="1.5" />
    <text x="535" y="98" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={SKY}>(B) OPEN-DRAIN PULL-UP</text>
    <text x="430" y="128" fontSize="15.5" fill={AMBER}>+3.3 V</text>
    <line x1="470" y1="122" x2="470" y2="150" stroke={INK} strokeWidth="2.5" />
    <ResV cx={470} cy={182} />
    <line x1="470" y1="214" x2="470" y2="240" stroke={INK} strokeWidth="2.5" />
    <Dot cx={470} cy={240} />
    <line x1="470" y1="240" x2="660" y2="240" stroke={INK} strokeWidth="2.5" />
    <text x="565" y="228" textAnchor="middle" fontSize="15.5" fill={INK}>I2C SDA / SCL bus line</text>
    <text x="392" y="188" fontSize="15.5" fill={INK}>R_pullup</text>
    <text x="392" y="210" fontSize="15.5" fill={INK}>= 4.7 kΩ</text>
    <line x1="560" y1="240" x2="560" y2="282" stroke={INK} strokeWidth="2.5" />
    <rect x="528" y="282" width="64" height="34" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="560" y="304" textAnchor="middle" fontSize="14.5" fill={INK}>MCU FET</text>
    <line x1="560" y1="316" x2="560" y2="330" stroke={INK} strokeWidth="2.5" />
    <Gnd x={560} y={330} />
    <text x="535" y="356" textAnchor="middle" fontSize="14.5" fill={GREEN}>FET OFF → R pulls line HIGH · FET ON → line LOW</text>
  </Svg>
);

export const RolePickerDiagram: React.FC = () => (
  <StepBoxes
    id="ch4a-roles"
    title="Pick the role before you pick the value"
    note="Biasing sets the DC operating point; termination matches the line."
    boxes={[
      { t: 'SET A CURRENT', l1: 'Current limiting', l2: 'I = (V − V_F) / R', c: SKY },
      { t: 'SPLIT A VOLTAGE', l1: 'Voltage divider', l2: 'V_out = V_in · R2/(R1+R2)', c: AMBER },
      { t: 'HOLD A STATE', l1: 'Pull-up / pull-down', l2: 'No floating inputs', c: GREEN },
      { t: 'SENSE CURRENT', l1: 'Shunt resistor', l2: 'V = I · R (small Ω)', c: VIOLET },
    ]}
  />
);

/* ---------------- Lesson 2: Construction ---------------- */

export const MetalFilmCutawayDiagram: React.FC = () => (
  <Svg title="Cutaway of an axial metal-film resistor: ceramic core, NiCr film, laser spiral groove" h={430}>
    <text x="360" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Inside an axial metal-film resistor</text>
    {/* leads */}
    <line x1="30" y1="200" x2="120" y2="200" stroke={DIM} strokeWidth="6" />
    <line x1="600" y1="200" x2="690" y2="200" stroke={DIM} strokeWidth="6" />
    {/* end caps */}
    <rect x="120" y="168" width="52" height="64" fill="#475569" stroke={INK} strokeWidth="2.5" />
    <rect x="548" y="168" width="52" height="64" fill="#475569" stroke={INK} strokeWidth="2.5" />
    {/* ceramic core */}
    <rect x="172" y="176" width="376" height="48" fill="#7c2d12" stroke={INK} strokeWidth="2" opacity="0.85" />
    {/* film with helical groove: diagonal stripes */}
    {Array.from({ length: 12 }).map((_, i) => (
      <line key={i} x1={196 + i * 28} y1="176" x2={182 + i * 28} y2="224" stroke={SKY} strokeWidth="7" opacity="0.9" />
    ))}
    <rect x="172" y="176" width="376" height="48" fill="none" stroke={INK} strokeWidth="2" />
    {/* epoxy coat outline */}
    <rect x="112" y="156" width="496" height="88" rx="16" fill="none" stroke={AMBER} strokeWidth="2.5" strokeDasharray="8 5" />
    {/* labels with leader lines */}
    <line x1="76" y1="194" x2="76" y2="120" stroke={LINE} strokeWidth="1.5" />
    <text x="76" y="106" textAnchor="middle" fontSize="15.5" fill={INK}>copper lead</text>
    <line x1="146" y1="168" x2="146" y2="128" stroke={LINE} strokeWidth="1.5" />
    <text x="146" y="114" textAnchor="middle" fontSize="15.5" fill={INK}>end cap</text>
    <line x1="360" y1="156" x2="360" y2="86" stroke={LINE} strokeWidth="1.5" />
    <text x="360" y="72" textAnchor="middle" fontSize="15.5" fill={AMBER}>protective epoxy coat</text>
    <line x1="300" y1="224" x2="300" y2="292" stroke={LINE} strokeWidth="1.5" />
    <text x="300" y="314" textAnchor="middle" fontSize="15.5" fill={SKY}>NiCr film + laser-cut helical groove</text>
    <text x="300" y="338" textAnchor="middle" fontSize="14.5" fill={DIM}>the spiral forces current along a long, thin path</text>
    <line x1="470" y1="224" x2="470" y2="292" stroke={LINE} strokeWidth="1.5" />
    <text x="470" y="314" textAnchor="middle" fontSize="15.5" fill={INK}>alumina ceramic core</text>
    <text x="470" y="338" textAnchor="middle" fontSize="14.5" fill={DIM}>insulator + heat spreader</text>
    <text x="360" y="392" textAnchor="middle" fontSize="16" fill={GREEN}>One film, trimmed by laser, becomes any value from 1 Ω to 10 MΩ — to ±0.1%.</text>
  </Svg>
);

export const LaserTrimDiagram: React.FC = () => (
  <StepBoxes
    id="ch4a-trim"
    title="From raw film to exact value: laser trimming"
    note="Trimming only ever RAISES resistance — films start low, the laser walks them up."
    boxes={[
      { t: '1 · SPUTTER', l1: 'NiCr film coats', l2: 'the ceramic rod', c: SKY },
      { t: '2 · MEASURE', l1: 'Film starts LOW:', l2: 'a wide, short path', c: AMBER },
      { t: '3 · LASER TRIM', l1: 'Spiral cut narrows', l2: 'path — R climbs', c: ROSE },
      { t: '4 · COAT + MARK', l1: 'Epoxy coat, then', l2: 'colour bands print', c: GREEN },
    ]}
  />
);
