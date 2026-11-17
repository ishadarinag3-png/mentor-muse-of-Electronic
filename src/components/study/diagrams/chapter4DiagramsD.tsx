import React from 'react';

/**
 * Chapter 4 original SVG diagrams — Lessons 7–8 (Failure/noise & selection).
 * Numbers are the lessons' own worked values; dark reader palette.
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
const ResV: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <rect x={cx - 11} y={cy - 32} width="22" height="64" fill={PANEL} stroke={INK} strokeWidth="2.5" />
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

/* ---------------- Lesson 7: Noise & failure ---------------- */

export const NoiseCircuitDiagram: React.FC = () => (
  <Svg title="Thermal noise model: a noise voltage source in series with a noiseless resistor" h={420}>
    <text x="360" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Every resistor is a tiny noise generator</text>
    {/* series loop drawn as a two-terminal model */}
    <line x1="50" y1="170" x2="150" y2="170" stroke={INK} strokeWidth="2.5" />
    <circle cx="200" cy="170" r="50" fill={PANEL} stroke={AMBER} strokeWidth="2.5" />
    <path d="M168 186 q10 -28 21 -6 q10 20 21 -4 q8 -20 22 -8" fill="none" stroke={AMBER} strokeWidth="3" />
    <line x1="250" y1="170" x2="330" y2="170" stroke={INK} strokeWidth="2.5" />
    <rect x="330" y="140" width="130" height="60" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="395" y="177" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>R (noiseless)</text>
    <line x1="460" y1="170" x2="560" y2="170" stroke={INK} strokeWidth="2.5" />
    <circle cx="575" cy="170" r="8" fill="none" stroke={INK} strokeWidth="2.5" />
    <text x="50" y="140" fontSize="15.5" fill={DIM}>terminal</text>
    <text x="560" y="140" fontSize="15.5" fill={DIM}>terminal</text>
    <text x="200" y="252" textAnchor="middle" fontSize="16" fontWeight="700" fill={AMBER}>V_n = √(4 · k_B · T · R · Δf)</text>
    <text x="200" y="276" textAnchor="middle" fontSize="14.5" fill={DIM}>random thermal agitation of the electrons</text>
    <text x="395" y="252" textAnchor="middle" fontSize="15.5" fill={INK}>the resistance you wanted</text>
    <rect x="90" y="306" width="540" height="66" rx="10" fill={PANEL} stroke={SKY} strokeWidth="2" />
    <text x="360" y="334" textAnchor="middle" fontSize="16" fill={INK}>Worked example (300 K, 10 kHz bandwidth):  1 MΩ → 12.9 µV rms of noise</text>
    <text x="360" y="360" textAnchor="middle" fontSize="16" fill={GREEN}>Drop to 10 kΩ → 1.29 µV. Noise grows with √R, not R — 100× less R, 10× less noise.</text>
  </Svg>
);

export const SulfurFailureDiagram: React.FC = () => (
  <StepBoxes
    id="ch4d-sulfur"
    title="How sulfur kills an SMD resistor (slowly, then suddenly)"
    note="Resistors fail OPEN over 99% of the time — sulfuration guarantees it."
    boxes={[
      { t: '1 · EXPOSURE', l1: 'H₂S / SO₂ in air', l2: 'rubber, paper mills', c: AMBER },
      { t: '2 · INGRESS', l1: 'Gas seeps past', l2: 'the epoxy edge', c: SKY },
      { t: '3 · CORROSION', l1: 'Ag + S → Ag₂S', l2: 'an INSULATOR grows', c: ROSE },
      { t: '4 · FAILURE', l1: 'Terminal cracks', l2: 'OPEN CIRCUIT', c: VIOLET },
    ]}
  />
);

/* ---------------- Lesson 8: HV string & selection ---------------- */

export const HvStringDiagram: React.FC = () => (
  <Svg title="A 400 volt bleeder built as four 250 kilohm resistors in series, each dropping 100 volts" h={450}>
    <text x="360" y="38" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Share the voltage: the 400 V bleeder string</text>
    <text x="200" y="86" textAnchor="middle" fontSize="16" fontWeight="700" fill={ROSE}>+400 V DC bus</text>
    <line x1="200" y1="96" x2="200" y2="112" stroke={INK} strokeWidth="2.5" />
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <ResV cx={200} cy={144 + i * 68} />
        <text x="236" y={150 + i * 68} fontSize="15.5" fill={INK}>R{i + 1} = 250 kΩ</text>
        <text x="420" y={150 + i * 68} fontSize="15" fill={GREEN}>drops 100 V · burns 40 mW</text>
        {i < 3 && <line x1="200" y1={176 + i * 68} x2="200" y2={180 + i * 68} stroke={INK} strokeWidth="2.5" />}
      </g>
    ))}
    <line x1="200" y1="380" x2="200" y2="398" stroke={INK} strokeWidth="2.5" />
    <Gnd x={200} y={398} />
    <rect x="452" y="96" width="248" height="150" rx="10" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="576" y="126" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={ROSE}>ONE 0805 ALONE?</text>
    <text x="576" y="154" textAnchor="middle" fontSize="14.5" fill={INK}>400 V over a 150 V rating ✗</text>
    <text x="576" y="178" textAnchor="middle" fontSize="14.5" fill={INK}>160 mW over a 125 mW rating ✗</text>
    <text x="576" y="202" textAnchor="middle" fontSize="14.5" fill={INK}>fails on BOTH limits</text>
    <rect x="452" y="262" width="248" height="120" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="576" y="292" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={GREEN}>FOUR IN SERIES?</text>
    <text x="576" y="320" textAnchor="middle" fontSize="14.5" fill={INK}>100 V each = 67% of rating ✓</text>
    <text x="576" y="344" textAnchor="middle" fontSize="14.5" fill={INK}>40 mW each = 32% of rating ✓</text>
    <text x="360" y="440" textAnchor="middle" fontSize="15.5" fill={DIM}>Total: 1.0 MΩ, I = 0.40 mA — identical parts, divided stress.</text>
  </Svg>
);

export const SelectionFlowDiagram: React.FC = () => (
  <StepBoxes
    id="ch4d-select"
    title="Selection starts from the stress, not the ohms"
    note="No single technology wins every column — the matrix is a trade-off you make on purpose."
    boxes={[
      { t: 'PRECISION?', l1: 'Thin film', l2: 'TCR ±5 ppm/°C', c: SKY },
      { t: 'POWER?', l1: 'Wirewound / oxide', l2: 'on a heatsink', c: ROSE },
      { t: 'RF / PULSES?', l1: 'SMD film only', l2: 'never wirewound', c: AMBER },
      { t: 'HIGH VOLTAGE?', l1: 'Series string of', l2: 'standard parts', c: GREEN },
    ]}
  />
);
