import React from 'react';

/**
 * Foundational-topic original SVG diagrams — Lessons 1–2 (Ohm's law & voltage dividers).
 * Numbers are the foundational lessons' own worked examples; dark reader palette.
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

/* ---------------- Foundational 1: Ohm's law ---------------- */

export const FndOhmsCircuitDiagram: React.FC = () => (
  <Svg title="The foundational Ohm's law loop: 3.3 volts across 150 ohms drives 22 milliamps" h={430}>
    <text x="360" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>The whole law in one loop</text>
    {/* loop */}
    <line x1="180" y1="110" x2="330" y2="110" stroke={INK} strokeWidth="2.5" />
    <ResH cx={400} cy={110} />
    <text x="400" y="86" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R = 150 Ω</text>
    <line x1="432" y1="110" x2="560" y2="110" stroke={INK} strokeWidth="2.5" />
    <path d="M240 96 H320" stroke={GREEN} strokeWidth="3.5" markerEnd="url(#fnda-i)" />
    <Arrow id="fnda-i" color={GREEN} />
    <text x="280" y="84" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={GREEN}>I = 22 mA</text>
    <line x1="560" y1="110" x2="560" y2="290" stroke={INK} strokeWidth="2.5" />
    <line x1="180" y1="290" x2="560" y2="290" stroke={INK} strokeWidth="2.5" />
    <line x1="180" y1="110" x2="180" y2="176" stroke={INK} strokeWidth="2.5" />
    <line x1="160" y1="182" x2="200" y2="182" stroke={INK} strokeWidth="3" />
    <line x1="168" y1="196" x2="192" y2="196" stroke={INK} strokeWidth="7" />
    <line x1="180" y1="196" x2="180" y2="290" stroke={INK} strokeWidth="2.5" />
    <text x="120" y="192" fontSize="16" fontWeight="700" fill={AMBER}>3.3 V</text>
    {/* equation strip */}
    <rect x="90" y="326" width="540" height="76" rx="10" fill={PANEL} stroke={SKY} strokeWidth="2" />
    <text x="360" y="356" textAnchor="middle" fontSize="17" fill={INK}>I = V / R = 3.3 V / 150 Ω = 0.022 A = 22 mA</text>
    <text x="360" y="384" textAnchor="middle" fontSize="16" fill={GREEN}>Power in the resistor: P = V × I = 3.3 × 0.022 = 72.6 mW — a ¼ W part is loafing.</text>
  </Svg>
);

export const FndOhmsTriangleDiagram: React.FC = () => (
  <Svg title="The Ohm's law triangle and the power wheel: cover the unknown, read the formula" h={430}>
    <text x="360" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Cover the unknown — the triangle tells you the formula</text>
    {/* triangle */}
    <path d="M200 90 L320 280 H80 Z" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <line x1="117" y1="215" x2="283" y2="215" stroke={SKY} strokeWidth="2.5" />
    <line x1="200" y1="215" x2="200" y2="280" stroke={SKY} strokeWidth="2.5" />
    <text x="200" y="180" textAnchor="middle" fontSize="26" fontWeight="700" fill={AMBER}>V</text>
    <text x="158" y="262" textAnchor="middle" fontSize="26" fontWeight="700" fill={GREEN}>I</text>
    <text x="242" y="262" textAnchor="middle" fontSize="26" fontWeight="700" fill={ROSE}>R</text>
    <text x="200" y="322" textAnchor="middle" fontSize="15" fill={DIM}>V on top · I and R below</text>
    {/* the three readings */}
    <text x="470" y="130" fontSize="17" fill={INK}>Cover <tspan fill={AMBER} fontWeight="700">V</tspan> → V = I × R</text>
    <text x="470" y="180" fontSize="17" fill={INK}>Cover <tspan fill={GREEN} fontWeight="700">I</tspan> → I = V / R</text>
    <text x="470" y="230" fontSize="17" fill={INK}>Cover <tspan fill={ROSE} fontWeight="700">R</tspan> → R = V / I</text>
    <rect x="400" y="262" width="300" height="60" rx="10" fill={PANEL} stroke={VIOLET} strokeWidth="2" />
    <text x="550" y="288" textAnchor="middle" fontSize="15.5" fill={INK}>Add power: P = V × I</text>
    <text x="550" y="312" textAnchor="middle" fontSize="15.5" fill={INK}>= I²R = V² / R</text>
    <text x="360" y="386" textAnchor="middle" fontSize="16" fill={INK}>Three quantities, one triangle — every DC problem in this course starts here.</text>
  </Svg>
);

/* ---------------- Foundational 2: Voltage dividers ---------------- */

export const FndDividerCircuitDiagram: React.FC = () => (
  <Svg title="The foundational divider: 12 volts in, 8.7k over 3.3k gives 3.30 volts out" h={450}>
    <text x="360" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Two resistors, any voltage you like</text>
    <line x1="200" y1="80" x2="200" y2="108" stroke={INK} strokeWidth="2.5" />
    <text x="200" y="70" textAnchor="middle" fontSize="16" fontWeight="700" fill={AMBER}>V_in = 12 V</text>
    <ResV cx={200} cy={140} />
    <text x="226" y="146" fontSize="15.5" fill={INK}>R₁ = 8.7 kΩ (top)</text>
    <line x1="200" y1="172" x2="200" y2="188" stroke={INK} strokeWidth="2.5" />
    <Dot cx={200} cy={205} />
    <line x1="200" y1="205" x2="430" y2="205" stroke={GREEN} strokeWidth="2.5" />
    <text x="452" y="198" fontSize="16" fontWeight="700" fill={GREEN}>V_out = 3.30 V</text>
    <text x="452" y="222" fontSize="14.5" fill={DIM}>= 12 × 3.3 / (8.7 + 3.3)</text>
    <line x1="200" y1="205" x2="200" y2="222" stroke={INK} strokeWidth="2.5" />
    <ResV cx={200} cy={254} />
    <text x="226" y="260" fontSize="15.5" fill={INK}>R₂ = 3.3 kΩ (bottom)</text>
    <line x1="200" y1="286" x2="200" y2="316" stroke={INK} strokeWidth="2.5" />
    <Gnd x={200} y={316} />
    {/* side facts */}
    <rect x="430" y="262" width="270" height="110" rx="10" fill={PANEL} stroke={SKY} strokeWidth="2" />
    <text x="565" y="290" textAnchor="middle" fontSize="15" fill={INK}>Quiescent current: 12 V / 12 kΩ</text>
    <text x="565" y="314" textAnchor="middle" fontSize="15" fill={INK}>= 1.0 mA (always flowing)</text>
    <text x="565" y="342" textAnchor="middle" fontSize="15" fill={INK}>Stiffness: R_th = R₁ ∥ R₂ = 2.39 kΩ</text>
    <text x="360" y="404" textAnchor="middle" fontSize="16" fill={INK}>The ratio sets the voltage: V_out = V_in × R₂ / (R₁ + R₂).</text>
    <text x="360" y="428" textAnchor="middle" fontSize="15" fill={DIM}>The absolute values set the current — and the stiffness.</text>
  </Svg>
);

export const FndLoadingSagDiagram: React.FC = () => (
  <Svg title="Divider loading sag: a load equal to the Thevenin resistance halves the output" h={440}>
    <text x="360" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>The sag: your load joins the divider</text>
    {/* bar comparison */}
    <text x="80" y="110" fontSize="16" fontWeight="700" fill={SKY}>UNLOADED</text>
    <rect x="80" y="124" width="560" height="40" rx="8" fill={PANEL} stroke={SKY} strokeWidth="2" />
    <rect x="80" y="124" width="560" height="40" rx="8" fill={SKY} opacity="0.55" />
    <text x="660" y="150" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>3.30 V</text>
    <text x="80" y="196" fontSize="16" fontWeight="700" fill={AMBER}>LOAD = R_th (2.39 kΩ)</text>
    <rect x="80" y="210" width="560" height="40" rx="8" fill={PANEL} stroke={AMBER} strokeWidth="2" />
    <rect x="80" y="210" width="280" height="40" rx="8" fill={AMBER} opacity="0.55" />
    <text x="380" y="236" fontSize="16" fontWeight="700" fill={INK}>1.65 V — HALVED</text>
    <text x="80" y="282" fontSize="16" fontWeight="700" fill={GREEN}>LOAD = 10 × R_th (23.9 kΩ)</text>
    <rect x="80" y="296" width="560" height="40" rx="8" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <rect x="80" y="296" width="509" height="40" rx="8" fill={GREEN} opacity="0.55" />
    <text x="609" y="322" fontSize="16" fontWeight="700" fill={INK}>3.00 V (−9 %)</text>
    <text x="360" y="386" textAnchor="middle" fontSize="16" fill={INK}>The load parallels R₂, so V_out always sags: V_loaded = V_open × R_L / (R_th + R_L).</text>
    <text x="360" y="412" textAnchor="middle" fontSize="15.5" fill={DIM}>Design rule: keep the divider current ≈10× the load current, or buffer it with an op-amp.</text>
  </Svg>
);
