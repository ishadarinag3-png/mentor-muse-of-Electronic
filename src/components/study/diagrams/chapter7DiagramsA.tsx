import React from 'react';

/**
 * Chapter 7 original SVG diagrams — Labs 1 & 2 (Ohm's law verification, loaded divider).
 * Diagrams mirror the labs' actual bench setups and their own measured numbers.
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
const ResV: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <rect x={cx - 11} y={cy - 32} width="22" height="64" fill={PANEL} stroke={INK} strokeWidth="2.5" />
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

/* ---------------- Lab 1: Ohm's law verification ---------------- */

export const Lab1SetupDiagram: React.FC = () => (
  <Svg title="Lab 1 bench: supply, 100 ohm resistor, ammeter in series, voltmeter directly across the resistor" h={440}>
    <text x="360" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Lab 1 on the bench: one loop, two meters</text>
    <rect x="30" y="150" width="130" height="110" rx="10" fill={PANEL} stroke={AMBER} strokeWidth="2.5" />
    <text x="95" y="192" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={AMBER}>BENCH SUPPLY</text>
    <text x="95" y="216" textAnchor="middle" fontSize="15" fill={INK}>step 1 V → 9 V</text>
    <text x="95" y="240" textAnchor="middle" fontSize="14.5" fill={DIM}>limit 200 mA</text>
    <line x1="160" y1="170" x2="300" y2="170" stroke={INK} strokeWidth="2.5" />
    <circle cx="345" cy="170" r="45" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <text x="345" y="178" textAnchor="middle" fontSize="19" fontWeight="700" fill={SKY}>A</text>
    <text x="345" y="130" textAnchor="middle" fontSize="14.5" fill={SKY}>series · mA jack · fused lead</text>
    <line x1="390" y1="170" x2="560" y2="170" stroke={INK} strokeWidth="2.5" />
    <line x1="560" y1="170" x2="560" y2="196" stroke={INK} strokeWidth="2.5" />
    <rect x="538" y="196" width="44" height="76" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="560" y="240" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>100 Ω</text>
    <text x="596" y="240" fontSize="15" fill={INK}>≥ 0.5 W rated</text>
    <line x1="560" y1="272" x2="560" y2="330" stroke={INK} strokeWidth="2.5" />
    <line x1="560" y1="330" x2="95" y2="330" stroke={INK} strokeWidth="2.5" />
    <line x1="95" y1="330" x2="95" y2="260" stroke={INK} strokeWidth="2.5" />
    <circle cx="430" cy="234" r="42" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="430" y="242" textAnchor="middle" fontSize="19" fontWeight="700" fill={GREEN}>V</text>
    <path d="M466 204 L520 182" stroke={GREEN} strokeWidth="2.5" />
    <path d="M466 264 L520 300" stroke={GREEN} strokeWidth="2.5" />
    <Dot cx={560} cy={176} color={GREEN} />
    <Dot cx={560} cy={318} color={GREEN} />
    <text x="430" y="306" textAnchor="middle" fontSize="14.5" fill={GREEN}>clipped across R only</text>
    <text x="360" y="392" textAnchor="middle" fontSize="16" fill={INK}>At each step: record V (across R) and I (through R). Nine points, one straight line.</text>
    <text x="360" y="418" textAnchor="middle" fontSize="15.5" fill={AMBER}>Power check before you start: at 9 V the resistor dissipates 0.81 W — feel it, don't cook it.</text>
  </Svg>
);

export const Lab1PlotDiagram: React.FC = () => (
  <Svg title="Lab 1 result plot: nine measured points on a line of slope 99.8 ohms" h={440}>
    <text x="360" y="38" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>The lab's verdict: nine points, one slope</text>
    {/* axes: x(V) = 120 + V*55 (0..10); y(I mA) = 330 - I*2.6 (0..100) */}
    <line x1="120" y1="60" x2="120" y2="330" stroke={LINE} strokeWidth="2.5" />
    <line x1="120" y1="330" x2="650" y2="330" stroke={LINE} strokeWidth="2.5" />
    {[0, 25, 50, 75, 100].map((i) => (
      <g key={i}>
        <line x1="120" y1={330 - i * 2.6} x2="650" y2={330 - i * 2.6} stroke={LINE} strokeWidth="1" strokeDasharray="3 6" opacity="0.45" />
        <text x="108" y={330 - i * 2.6 + 5} textAnchor="end" fontSize="14" fill={DIM}>{i}</text>
      </g>
    ))}
    {[1, 3, 5, 7, 9].map((v) => (
      <text key={v} x={120 + v * 55} y="356" textAnchor="middle" fontSize="14" fill={DIM}>{v} V</text>
    ))}
    <text x="60" y="195" fontSize="15.5" fill={DIM} transform="rotate(-90 60 195)" textAnchor="middle">current I (mA)</text>
    <line x1="120" y1="330" x2="615" y2="96" stroke={AMBER} strokeWidth="3" />
    {/* points (V, I): 1,10.02 2,20.05 3,30.01 4,40.08 5,50.12 6,60.05 7,70.15 8,80.10 9,90.15 */}
    {[[175, 304], [230, 278], [285, 252], [340, 226], [395, 200], [450, 174], [505, 148], [560, 122], [615, 96]].map(([x, y], i) => (
      <Dot key={i} cx={x} cy={y} color={SKY} />
    ))}
    <text x="180" y="106" fontSize="16" fontWeight="700" fill={AMBER}>slope = 9.00 V / 90.15 mA ≈ 99.8 Ω</text>
    <text x="180" y="132" fontSize="15" fill={DIM}>nominal 100 Ω ±5 % → PASS, well inside tolerance</text>
    <rect x="150" y="372" width="420" height="50" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="360" y="404" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>Your plot should look like this: straight, through the origin.</text>
  </Svg>
);

/* ---------------- Lab 2: Loaded voltage divider ---------------- */

export const LabLoadedDividerDiagram: React.FC = () => (
  <Svg title="The loaded divider: open-circuit 6 volts, Thevenin resistance 5 kilohms, 1 kilohm load leaves 1 volt" h={450}>
    <text x="360" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Why the 6.00 V tap delivers only 1.00 V</text>
    {/* left: the divider */}
    <text x="170" y="76" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={SKY}>THE DIVIDER (12 V in)</text>
    <line x1="170" y1="90" x2="170" y2="118" stroke={INK} strokeWidth="2.5" />
    <ResV cx={170} cy={150} />
    <text x="196" y="156" fontSize="15" fill={INK}>R₁ = 10 kΩ</text>
    <line x1="170" y1="182" x2="170" y2="198" stroke={INK} strokeWidth="2.5" />
    <Dot cx={170} cy={215} />
    <line x1="170" y1="215" x2="170" y2="232" stroke={INK} strokeWidth="2.5" />
    <ResV cx={170} cy={264} />
    <text x="196" y="270" fontSize="15" fill={INK}>R₂ = 10 kΩ</text>
    <line x1="170" y1="296" x2="170" y2="330" stroke={INK} strokeWidth="2.5" />
    <text x="170" y="356" textAnchor="middle" fontSize="14.5" fill={DIM}>open-circuit tap: V_oc = 6.00 V</text>
    {/* thevenin equivalent middle */}
    <path d="M250 215 H310" stroke={AMBER} strokeWidth="3.5" markerEnd="url(#ch7a-eq)" />
    <Arrow id="ch7a-eq" color={AMBER} />
    <text x="390" y="76" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={AMBER}>ITS THÉVENIN FACE</text>
    <line x1="390" y1="120" x2="390" y2="140" stroke={INK} strokeWidth="2.5" />
    <line x1="374" y1="144" x2="406" y2="144" stroke={INK} strokeWidth="3" />
    <line x1="378" y1="158" x2="402" y2="158" stroke={INK} strokeWidth="7" />
    <text x="416" y="140" fontSize="15" fill={AMBER}>6.00 V</text>
    <line x1="390" y1="158" x2="390" y2="183" stroke={INK} strokeWidth="2.5" />
    <rect x="358" y="183" width="64" height="40" fill={PANEL} stroke={AMBER} strokeWidth="2.5" />
    <text x="390" y="209" textAnchor="middle" fontSize="15" fontWeight="700" fill={AMBER}>5 kΩ</text>
    <text x="390" y="248" textAnchor="middle" fontSize="14.5" fill={DIM}>R_th = R₁ ∥ R₂</text>
    <line x1="390" y1="223" x2="390" y2="330" stroke={INK} strokeWidth="2.5" />
    {/* load right */}
    <path d="M470 215 H530" stroke={GREEN} strokeWidth="3.5" markerEnd="url(#ch7a-load)" />
    <Arrow id="ch7a-load" color={GREEN} />
    <text x="600" y="76" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={GREEN}>ADD THE LOAD</text>
    <line x1="600" y1="120" x2="600" y2="232" stroke={INK} strokeWidth="2.5" />
    <ResV cx={600} cy={264} />
    <text x="626" y="270" fontSize="15" fill={INK}>R_L = 1 kΩ</text>
    <line x1="600" y1="296" x2="600" y2="330" stroke={INK} strokeWidth="2.5" />
    <line x1="170" y1="330" x2="600" y2="330" stroke={INK} strokeWidth="2.5" />
    <text x="600" y="356" textAnchor="middle" fontSize="14.5" fill={DIM}>common return</text>
    <rect x="110" y="376" width="500" height="56" rx="10" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="360" y="399" textAnchor="middle" fontSize="16" fill={INK}>V_L = 6.00 × 1 kΩ / (5 kΩ + 1 kΩ) = 1.00 V — the divider's own 5 kΩ ate the rest.</text>
    <text x="360" y="423" textAnchor="middle" fontSize="15" fill={GREEN}>In the lab you will watch the DMM fall from 6.00 V to ≈1.00 V as you clip the load on.</text>
  </Svg>
);

export const TheveninMethodDiagram: React.FC = () => (
  <StepBoxes
    id="ch7a-method"
    title="The four-measurement Thévenin method"
    note="Measure, don't assume: V_oc and R_th predict every loaded voltage."
    boxes={[
      { t: '1 · V_oc', l1: 'Tap voltage with', l2: 'NO load: 6.00 V', c: SKY },
      { t: '2 · R_th', l1: 'Power OFF, measure', l2: 'tap resistance: 5 kΩ', c: AMBER },
      { t: '3 · PREDICT', l1: 'V_L = V_oc · R_L /', l2: '(R_th + R_L)', c: VIOLET },
      { t: '4 · VERIFY', l1: 'Clip R_L on, read', l2: '1.00 V on the DMM', c: GREEN },
    ]}
  />
);
