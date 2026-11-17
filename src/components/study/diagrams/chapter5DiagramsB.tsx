import React from 'react';

/**
 * Chapter 5 original SVG diagrams — Lessons 3–4 (Non-ohmic devices & experimental verification).
 * Curves are the classic device characteristics; plot points are the lesson's own data.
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

/* ---------------- Lesson 3: Non-ohmic devices ---------------- */

const MiniPanel: React.FC<{ x: number; title: string; c: string; children: React.ReactNode; note: string }> = ({ x, title, c, children, note }) => (
  <g>
    <rect x={x} y="70" width="160" height="215" rx="10" fill="none" stroke={LINE} strokeWidth="1.5" />
    <text x={x + 80} y="96" textAnchor="middle" fontSize="14.5" fontWeight="700" fill={c}>{title}</text>
    {children}
    <text x={x + 80} y="308" textAnchor="middle" fontSize="13.5" fill={DIM}>{note}</text>
  </g>
);

export const NonOhmicCurvesDiagram: React.FC = () => (
  <Svg title="Four non-ohmic characteristics: filament, diode, varistor and NTC thermistor" h={360}>
    <text x="360" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Four devices that refuse to be a single number</text>
    {/* Filament: I-V bending over */}
    <MiniPanel x={20} title="FILAMENT LAMP" c={AMBER} note="slope falls as it heats">
      <line x1="45" y1="250" x2="165" y2="250" stroke={LINE} strokeWidth="2" />
      <line x1="45" y1="250" x2="45" y2="115" stroke={LINE} strokeWidth="2" />
      <path d="M45 250 C70 190, 95 155, 165 138" fill="none" stroke={AMBER} strokeWidth="3.5" />
      <text x="150" y="268" fontSize="13" fill={DIM}>V</text>
      <text x="52" y="128" fontSize="13" fill={DIM}>I</text>
    </MiniPanel>
    {/* Diode: knee */}
    <MiniPanel x={195} title="PN DIODE" c={ROSE} note="0.7 V knee, then a wall">
      <line x1="220" y1="250" x2="340" y2="250" stroke={LINE} strokeWidth="2" />
      <line x1="220" y1="250" x2="220" y2="115" stroke={LINE} strokeWidth="2" />
      <path d="M220 250 C270 249, 292 244, 305 224 C316 206, 322 168, 326 122" fill="none" stroke={ROSE} strokeWidth="3.5" />
      <line x1="298" y1="250" x2="298" y2="180" stroke={ROSE} strokeWidth="1.5" strokeDasharray="4 3" />
      <text x="298" y="268" textAnchor="middle" fontSize="13" fill={ROSE}>0.7 V</text>
    </MiniPanel>
    {/* MOV: symmetric clamp */}
    <MiniPanel x={370} title="VARISTOR (MOV)" c={VIOLET} note="clamps both polarities">
      <line x1="395" y1="250" x2="515" y2="250" stroke={LINE} strokeWidth="2" />
      <line x1="455" y1="250" x2="455" y2="115" stroke={LINE} strokeWidth="2" />
      <path d="M402 128 C420 190, 436 232, 455 238 C474 232, 490 190, 508 122" fill="none" stroke={VIOLET} strokeWidth="3.5" />
      <text x="410" y="268" fontSize="13" fill={DIM}>−V clamp</text>
      <text x="478" y="268" fontSize="13" fill={DIM}>+V clamp</text>
    </MiniPanel>
    {/* NTC: R vs T falling */}
    <MiniPanel x={545} title="NTC THERMISTOR" c={SKY} note="R collapses as T rises">
      <line x1="570" y1="250" x2="690" y2="250" stroke={LINE} strokeWidth="2" />
      <line x1="570" y1="250" x2="570" y2="115" stroke={LINE} strokeWidth="2" />
      <path d="M570 128 C590 190, 615 232, 688 244" fill="none" stroke={SKY} strokeWidth="3.5" />
      <text x="676" y="268" fontSize="13" fill={DIM}>T</text>
      <text x="578" y="128" fontSize="13" fill={DIM}>R</text>
    </MiniPanel>
    <text x="360" y="344" textAnchor="middle" fontSize="15.5" fill={INK}>No straight line through the origin anywhere — each needs its curve, not a constant R.</text>
  </Svg>
);

export const InrushTimelineDiagram: React.FC = () => (
  <Svg title="Filament inrush: 6.7 amps cold collapsing to 0.5 amps hot in a fraction of a second" h={430}>
    <text x="360" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>The 60 W bulb's first fraction of a second</text>
    {/* current decay curve */}
    <line x1="100" y1="90" x2="100" y2="300" stroke={LINE} strokeWidth="2.5" />
    <line x1="100" y1="300" x2="660" y2="300" stroke={LINE} strokeWidth="2.5" />
    <text x="60" y="195" fontSize="15.5" fill={DIM} transform="rotate(-90 60 195)" textAnchor="middle">current I</text>
    <text x="660" y="326" textAnchor="end" fontSize="15" fill={DIM}>time →</text>
    <path d="M100 108 C170 116, 230 160, 300 226 C380 292, 480 296, 660 296" fill="none" stroke={ROSE} strokeWidth="3.5" />
    <line x1="100" y1="292" x2="660" y2="292" stroke={GREEN} strokeWidth="2" strokeDasharray="7 5" />
    <Dot cx={104} cy={110} color={ROSE} />
    <text x="130" y="100" fontSize="16" fontWeight="700" fill={ROSE}>switch ON: cold filament 18 Ω → I = 120 / 18 = 6.7 A</text>
    <text x="330" y="206" fontSize="15.5" fill={AMBER}>filament heats → R climbs 18 Ω → 240 Ω</text>
    <text x="660" y="282" textAnchor="end" fontSize="15.5" fontWeight="700" fill={GREEN}>hot: 0.50 A steady (R_hot = 240 Ω)</text>
    <rect x="120" y="344" width="480" height="54" rx="10" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="360" y="378" textAnchor="middle" fontSize="17" fontWeight="700" fill={ROSE}>Inrush = 13× the running current — breakers and switches must survive it.</text>
  </Svg>
);

/* ---------------- Lesson 4: Experimental verification ---------------- */

export const BenchSetupDiagram: React.FC = () => (
  <Svg title="Bench setup for verifying Ohm's law: ammeter in series, voltmeter clipped directly across the test resistor" h={440}>
    <text x="360" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Wire it so the meters cannot lie to you</text>
    {/* supply box */}
    <rect x="30" y="150" width="130" height="110" rx="10" fill={PANEL} stroke={AMBER} strokeWidth="2.5" />
    <text x="95" y="192" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={AMBER}>BENCH SUPPLY</text>
    <text x="95" y="216" textAnchor="middle" fontSize="15" fill={INK}>variable 0–10 V</text>
    <text x="95" y="240" textAnchor="middle" fontSize="14.5" fill={DIM}>+ terminal →</text>
    {/* top wire with ammeter */}
    <line x1="160" y1="170" x2="300" y2="170" stroke={INK} strokeWidth="2.5" />
    <circle cx="345" cy="170" r="45" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <text x="345" y="178" textAnchor="middle" fontSize="19" fontWeight="700" fill={SKY}>A</text>
    <text x="345" y="130" textAnchor="middle" fontSize="14.5" fill={SKY}>DMM #1 · mA · in SERIES</text>
    <line x1="390" y1="170" x2="560" y2="170" stroke={INK} strokeWidth="2.5" />
    {/* test resistor vertical */}
    <line x1="560" y1="170" x2="560" y2="196" stroke={INK} strokeWidth="2.5" />
    <rect x="538" y="196" width="44" height="76" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="560" y="240" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R_x</text>
    <line x1="560" y1="272" x2="560" y2="330" stroke={INK} strokeWidth="2.5" />
    <text x="596" y="240" fontSize="15" fill={INK}>test resistor</text>
    {/* return wire */}
    <line x1="560" y1="330" x2="95" y2="330" stroke={INK} strokeWidth="2.5" />
    <line x1="95" y1="330" x2="95" y2="260" stroke={INK} strokeWidth="2.5" />
    <text x="330" y="356" textAnchor="middle" fontSize="14.5" fill={DIM}>0 V return</text>
    {/* voltmeter across Rx only */}
    <circle cx="430" cy="234" r="42" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="430" y="242" textAnchor="middle" fontSize="19" fontWeight="700" fill={GREEN}>V</text>
    <path d="M466 204 L520 182" stroke={GREEN} strokeWidth="2.5" />
    <path d="M466 264 L520 300" stroke={GREEN} strokeWidth="2.5" />
    <Dot cx={560} cy={176} color={GREEN} />
    <Dot cx={560} cy={318} color={GREEN} />
    <text x="430" y="306" textAnchor="middle" fontSize="14.5" fill={GREEN}>DMM #2 · volts</text>
    <text x="360" y="404" textAnchor="middle" fontSize="16" fill={INK}>The voltmeter touches R_x's own leads — so it reads the resistor's true drop,</text>
    <text x="360" y="428" textAnchor="middle" fontSize="16" fill={INK}>never the ammeter's burden. Sweep 2 V → 10 V, log V and I pairs.</text>
  </Svg>
);

export const RegressionPlotDiagram: React.FC = () => (
  <Svg title="The lesson's five measured points on a V-I plot: slope 470 ohms, an E96 value" h={440}>
    <text x="360" y="38" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Five points, one straight line, one resistor</text>
    {/* axes: x(V) = 120 + V*47.3 (0..11 V); y(I) = 330 - I*11.3 (0..23 mA) */}
    <line x1="120" y1="60" x2="120" y2="330" stroke={LINE} strokeWidth="2.5" />
    <line x1="120" y1="330" x2="650" y2="330" stroke={LINE} strokeWidth="2.5" />
    {[0, 5, 10, 15, 20].map((i) => (
      <g key={i}>
        <line x1="120" y1={330 - i * 11.3} x2="650" y2={330 - i * 11.3} stroke={LINE} strokeWidth="1" strokeDasharray="3 6" opacity="0.45" />
        <text x="108" y={330 - i * 11.3 + 5} textAnchor="end" fontSize="14" fill={DIM}>{i}</text>
      </g>
    ))}
    {[2, 4, 6, 8, 10].map((v) => (
      <text key={v} x={120 + v * 47.3} y="356" textAnchor="middle" fontSize="14" fill={DIM}>{v} V</text>
    ))}
    <text x="60" y="195" fontSize="15.5" fill={DIM} transform="rotate(-90 60 195)" textAnchor="middle">current I (mA)</text>
    {/* fit line through the points */}
    <line x1="120" y1="330" x2="606" y2="86" stroke={AMBER} strokeWidth="3" />
    {/* points: (2,4.25)(4,8.51)(6,12.76)(8,17.02)(10,21.28) */}
    {[[215, 282], [309, 234], [404, 186], [498, 138], [593, 90]].map(([x, y], i) => (
      <Dot key={i} cx={x} cy={y} color={SKY} />
    ))}
    <text x="300" y="120" fontSize="16" fontWeight="700" fill={AMBER}>slope = ΔV / ΔI ≈ 470 Ω</text>
    <text x="300" y="146" fontSize="15" fill={DIM}>every point's V/I lands within ±0.15 % of 470 Ω</text>
    <rect x="150" y="372" width="420" height="50" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="360" y="404" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>Verdict: OHMIC — and 470 Ω is a standard 1 % E96 value.</text>
  </Svg>
);
