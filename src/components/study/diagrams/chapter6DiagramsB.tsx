import React from 'react';

/**
 * Chapter 6 original SVG diagrams — Lessons 2–3 (Voltage loading & current burden).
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

/* ---------------- Lesson 2: Loading ---------------- */

export const LoadingCircuitDiagram: React.FC = () => (
  <Svg title="Meter loading: a 10 megaohm meter across the lower leg of a 100 volt divider reads 33.3 volts instead of 50" h={460}>
    <text x="360" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>The meter becomes part of the divider</text>
    {/* source */}
    <line x1="110" y1="100" x2="110" y2="124" stroke={INK} strokeWidth="2.5" />
    <line x1="90" y1="128" x2="130" y2="128" stroke={INK} strokeWidth="3" />
    <line x1="100" y1="142" x2="120" y2="142" stroke={INK} strokeWidth="7" />
    <text x="60" y="132" fontSize="15.5" fontWeight="700" fill={AMBER}>100 V</text>
    <line x1="110" y1="100" x2="330" y2="100" stroke={INK} strokeWidth="2.5" />
    <line x1="110" y1="142" x2="110" y2="330" stroke={INK} strokeWidth="2.5" />
    <line x1="110" y1="330" x2="330" y2="330" stroke={INK} strokeWidth="2.5" />
    <Gnd x={110} y={330} />
    {/* divider R1, R2 */}
    <ResV cx={330} cy={150} />
    <text x="352" y="156" fontSize="15.5" fill={INK}>R₁ = 10 MΩ</text>
    <line x1="330" y1="182" x2="330" y2="198" stroke={INK} strokeWidth="2.5" />
    <Dot cx={330} cy={215} />
    <line x1="330" y1="215" x2="330" y2="232" stroke={INK} strokeWidth="2.5" />
    <ResV cx={330} cy={264} />
    <text x="352" y="270" fontSize="15.5" fill={INK}>R₂ = 10 MΩ</text>
    <line x1="330" y1="296" x2="330" y2="330" stroke={INK} strokeWidth="2.5" />
    <text x="330" y="84" textAnchor="middle" fontSize="15" fill={DIM}>unloaded node: exactly 50.0 V</text>
    {/* meter in parallel with R2 */}
    <line x1="330" y1="215" x2="520" y2="215" stroke={SKY} strokeWidth="2.5" />
    <ResV cx={520} cy={264} />
    <line x1="520" y1="215" x2="520" y2="232" stroke={SKY} strokeWidth="2.5" />
    <line x1="520" y1="296" x2="520" y2="330" stroke={SKY} strokeWidth="2.5" />
    <line x1="330" y1="330" x2="520" y2="330" stroke={SKY} strokeWidth="2.5" />
    <text x="542" y="270" fontSize="15.5" fontWeight="700" fill={SKY}>DMM: R_in = 10 MΩ</text>
    <text x="542" y="294" fontSize="14.5" fill={SKY}>in PARALLEL with R₂</text>
    <rect x="380" y="356" width="320" height="76" rx="10" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="540" y="384" textAnchor="middle" fontSize="15.5" fill={INK}>R₂ ∥ 10 MΩ = 5 MΩ → node falls to</text>
    <text x="540" y="412" textAnchor="middle" fontSize="17" fontWeight="700" fill={ROSE}>33.3 V — a −33 % lie, perfect meter</text>
    <text x="110" y="384" fontSize="15" fill={DIM}>Rule: R_in ≥ 100 × R_th</text>
    <text x="110" y="408" fontSize="15" fill={DIM}>keeps loading under 1 %.</text>
  </Svg>
);

export const RmsVsAverageDiagram: React.FC = () => (
  <Svg title="A 10 percent duty PWM waveform: true RMS 3.16 volts, an average-responding meter shows 1.11 volts" h={440}>
    <text x="360" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Same waveform, two different "voltages"</text>
    {/* waveform: pulses 10% duty, amplitude 10 V */}
    <line x1="80" y1="280" x2="680" y2="280" stroke={LINE} strokeWidth="2.5" />
    <line x1="80" y1="280" x2="80" y2="90" stroke={LINE} strokeWidth="2.5" />
    <text x="52" y="120" fontSize="15" fill={DIM}>10 V</text>
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${110 + i * 190} 280 V120 H${129 + i * 190} V280`} fill="none" stroke={SKY} strokeWidth="3.5" />
    ))}
    <line x1="80" y1="120" x2="680" y2="120" stroke={LINE} strokeWidth="1.5" strokeDasharray="5 5" />
    <text x="680" y="308" textAnchor="end" fontSize="15" fill={DIM}>PWM · duty cycle 10 % · amplitude 10 V</text>
    {/* two readings */}
    <rect x="60" y="330" width="290" height="84" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="205" y="362" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>TRUE-RMS METER</text>
    <text x="205" y="390" textAnchor="middle" fontSize="15.5" fill={INK}>√(0.1 × 10²) = 3.16 V ✓ heats correctly</text>
    <rect x="370" y="330" width="290" height="84" rx="10" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <text x="515" y="362" textAnchor="middle" fontSize="16" fontWeight="700" fill={ROSE}>AVERAGE-RESPONDING</text>
    <text x="515" y="390" textAnchor="middle" fontSize="15.5" fill={INK}>mean 1.0 V × 1.11 = 1.11 V ✗ −65 % error</text>
  </Svg>
);

/* ---------------- Lesson 3: Burden ---------------- */

export const BurdenCircuitDiagram: React.FC = () => (
  <Svg title="Burden voltage: the ammeter's own 15 ohm resistance drops 0.39 volts and starves the load" h={450}>
    <text x="360" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>The ammeter taxes the current it measures</text>
    {/* loop: source left, ammeter top, load right */}
    <line x1="120" y1="120" x2="250" y2="120" stroke={INK} strokeWidth="2.5" />
    <circle cx="295" cy="120" r="45" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <text x="295" y="128" textAnchor="middle" fontSize="19" fontWeight="700" fill={ROSE}>A</text>
    <text x="295" y="86" textAnchor="middle" fontSize="14.5" fill={ROSE}>meter R ≈ 15 Ω on this range</text>
    <line x1="340" y1="120" x2="560" y2="120" stroke={INK} strokeWidth="2.5" />
    <path d="M420 108 H520" stroke={GREEN} strokeWidth="3.5" markerEnd="url(#ch6b-i)" />
    <Arrow id="ch6b-i" color={GREEN} />
    <text x="470" y="98" textAnchor="middle" fontSize="15" fill={GREEN}>I_meas = 26.1 mA</text>
    <line x1="560" y1="120" x2="560" y2="168" stroke={INK} strokeWidth="2.5" />
    <ResV cx={560} cy={200} />
    <text x="586" y="206" fontSize="15.5" fill={INK}>LOAD 100 Ω</text>
    <line x1="560" y1="232" x2="560" y2="300" stroke={INK} strokeWidth="2.5" />
    <line x1="120" y1="300" x2="560" y2="300" stroke={INK} strokeWidth="2.5" />
    <line x1="120" y1="120" x2="120" y2="188" stroke={INK} strokeWidth="2.5" />
    <line x1="106" y1="190" x2="134" y2="190" stroke={INK} strokeWidth="3.5" />
    <line x1="112" y1="206" x2="128" y2="206" stroke={INK} strokeWidth="7" />
    <line x1="120" y1="206" x2="120" y2="300" stroke={INK} strokeWidth="2.5" />
    <text x="70" y="240" fontSize="15.5" fontWeight="700" fill={AMBER}>3.0 V</text>
    {/* burden annotation */}
    <path d="M250 190 H340" stroke={ROSE} strokeWidth="2.5" strokeDasharray="6 4" />
    <text x="295" y="216" textAnchor="middle" fontSize="15" fontWeight="700" fill={ROSE}>burden: 0.39 V dropped in the meter</text>
    <rect x="120" y="336" width="480" height="84" rx="10" fill={PANEL} stroke={AMBER} strokeWidth="2" />
    <text x="360" y="366" textAnchor="middle" fontSize="16" fill={INK}>True current would be 30.0 mA. The meter reads 26.1 mA (−13 %)</text>
    <text x="360" y="394" textAnchor="middle" fontSize="16" fill={INK}>and the load only ever sees 2.61 V of its 3.0 V.</text>
  </Svg>
);

export const ParallelDisasterDiagram: React.FC = () => (
  <Svg title="An ammeter clipped across a car battery tries to pass 1200 amps: the fuse is the only mercy" h={430}>
    <text x="360" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>The most expensive mistake in this chapter</text>
    {/* battery */}
    <rect x="60" y="120" width="180" height="110" rx="10" fill={PANEL} stroke={AMBER} strokeWidth="2.5" />
    <text x="150" y="160" textAnchor="middle" fontSize="17" fontWeight="700" fill={AMBER}>CAR BATTERY</text>
    <text x="150" y="186" textAnchor="middle" fontSize="15" fill={INK}>12 V · R_int ≈ 0.01 Ω</text>
    <text x="150" y="210" textAnchor="middle" fontSize="14.5" fill={DIM}>can source kiloamps</text>
    {/* short path through ammeter */}
    <line x1="240" y1="140" x2="420" y2="140" stroke={ROSE} strokeWidth="3.5" />
    <circle cx="465" cy="140" r="45" fill={PANEL} stroke={ROSE} strokeWidth="3" />
    <text x="465" y="148" textAnchor="middle" fontSize="19" fontWeight="700" fill={ROSE}>A</text>
    <line x1="510" y1="140" x2="620" y2="140" stroke={ROSE} strokeWidth="3.5" />
    <line x1="620" y1="140" x2="620" y2="210" stroke={ROSE} strokeWidth="3.5" />
    <line x1="240" y1="210" x2="620" y2="210" stroke={ROSE} strokeWidth="3.5" />
    <text x="430" y="118" textAnchor="middle" fontSize="16" fontWeight="700" fill={ROSE}>leads clipped ACROSS the battery ✗✗</text>
    <text x="465" y="216" textAnchor="middle" fontSize="14.5" fill={ROSE}>meter ≈ a short circuit</text>
    {/* the math */}
    <rect x="120" y="262" width="480" height="60" rx="10" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <text x="360" y="300" textAnchor="middle" fontSize="19" fontWeight="700" fill={ROSE}>I = 12 V / 0.01 Ω = 1200 A through a meter fused at 10 A</text>
    <text x="360" y="352" textAnchor="middle" fontSize="16" fill={INK}>The HRC fuse ruptures in milliseconds — if the meter has one.</text>
    <text x="360" y="380" textAnchor="middle" fontSize="16" fill={GREEN}>Rule carved in stone: ammeters go IN SERIES. Always. No exceptions.</text>
    <text x="360" y="406" textAnchor="middle" fontSize="15" fill={DIM}>Park the leads in the VΩ jack the moment you finish a current measurement.</text>
  </Svg>
);
