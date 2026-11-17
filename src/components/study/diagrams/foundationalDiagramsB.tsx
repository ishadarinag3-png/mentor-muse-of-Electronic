import React from 'react';

/**
 * Foundational-topic original SVG diagrams — Lessons 3–4 (RC filters & op-amps).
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

/* ---------------- Foundational 3: RC low-pass filter ---------------- */

export const FndRcLowpassDiagram: React.FC = () => (
  <Svg title="The RC low-pass filter: 15.9 kilohms and 10 nanofarads cut at 1 kilohertz" h={440}>
    <text x="360" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>One resistor, one capacitor, one cutoff</text>
    {/* circuit */}
    <text x="60" y="150" fontSize="16" fontWeight="700" fill={SKY}>V_in</text>
    <line x1="110" y1="142" x2="238" y2="142" stroke={INK} strokeWidth="2.5" />
    <ResH cx={270} cy={142} />
    <text x="270" y="112" textAnchor="middle" fontSize="15.5" fill={INK}>R = 15.9 kΩ</text>
    <line x1="302" y1="142" x2="430" y2="142" stroke={INK} strokeWidth="2.5" />
    <Dot cx={430} cy={142} />
    <line x1="430" y1="142" x2="560" y2="142" stroke={GREEN} strokeWidth="2.5" />
    <text x="600" y="150" fontSize="16" fontWeight="700" fill={GREEN}>V_out</text>
    {/* capacitor to ground */}
    <line x1="430" y1="142" x2="430" y2="196" stroke={INK} strokeWidth="2.5" />
    <line x1="404" y1="200" x2="456" y2="200" stroke={INK} strokeWidth="3.5" />
    <line x1="404" y1="212" x2="456" y2="212" stroke={INK} strokeWidth="3.5" />
    <line x1="430" y1="212" x2="430" y2="248" stroke={INK} strokeWidth="2.5" />
    <Gnd x={430} y={248} />
    <text x="466" y="210" fontSize="15.5" fill={INK}>C = 10 nF</text>
    {/* behaviour notes */}
    <rect x="60" y="300" width="290" height="96" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="205" y="330" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={GREEN}>LOW frequencies</text>
    <text x="205" y="356" textAnchor="middle" fontSize="14.5" fill={INK}>C looks open → signal passes</text>
    <text x="205" y="380" textAnchor="middle" fontSize="14.5" fill={INK}>almost untouched</text>
    <rect x="370" y="300" width="290" height="96" rx="10" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="515" y="330" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={ROSE}>HIGH frequencies</text>
    <text x="515" y="356" textAnchor="middle" fontSize="14.5" fill={INK}>C looks like a path to ground →</text>
    <text x="515" y="380" textAnchor="middle" fontSize="14.5" fill={INK}>signal is shunted away</text>
    <text x="360" y="428" textAnchor="middle" fontSize="16" fill={AMBER}>f_c = 1 / (2πRC) = 1 / (2π × 15.9 kΩ × 10 nF) ≈ 1.0 kHz · τ = RC = 159 µs</text>
  </Svg>
);

export const FndBodePlotDiagram: React.FC = () => (
  <Svg title="Bode magnitude plot of the RC low-pass: flat, minus 3 dB at cutoff, minus 20 dB per decade after" h={440}>
    <text x="360" y="38" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>The Bode plot: the filter's fingerprint</text>
    {/* axes: x log freq 10..100k mapped 130..640; y dB 0..-40 mapped 90..320 */}
    <line x1="130" y1="90" x2="130" y2="320" stroke={LINE} strokeWidth="2.5" />
    <line x1="130" y1="320" x2="650" y2="320" stroke={LINE} strokeWidth="2.5" />
    {[0, -10, -20, -30, -40].map((db) => (
      <g key={db}>
        <line x1="130" y1={90 + (-db) * 5.75} x2="650" y2={90 + (-db) * 5.75} stroke={LINE} strokeWidth="1" strokeDasharray="3 6" opacity="0.4" />
        <text x="118" y={90 + (-db) * 5.75 + 5} textAnchor="end" fontSize="14" fill={DIM}>{db}</text>
      </g>
    ))}
    <text x="52" y="205" fontSize="15.5" fill={DIM} transform="rotate(-90 52 205)" textAnchor="middle">gain (dB)</text>
    {[['10 Hz', 130], ['100 Hz', 257], ['1 kHz', 385], ['10 kHz', 512], ['100 kHz', 640]].map(([t, x]) => (
      <text key={t} x={x as number} y="346" textAnchor="middle" fontSize="14" fill={DIM}>{t}</text>
    ))}
    {/* response: flat 0 dB to ~700 Hz, -3 dB at 1 kHz (385, 107), then -20 dB/dec */}
    <path d="M130 90 H330 C355 90, 368 96, 385 107 C430 140, 470 190, 512 213 C560 268, 600 296, 640 320" fill="none" stroke={SKY} strokeWidth="3.5" />
    <Dot cx={385} cy={107} color={AMBER} />
    <text x="385" y="80" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={AMBER}>f_c = 1 kHz · −3 dB · output = 70.7 %</text>
    <text x="520" y="180" fontSize="15.5" fill={SKY}>−20 dB per decade</text>
    <text x="640" y="204" textAnchor="end" fontSize="14.5" fill={DIM}>(×0.1 voltage per ×10 frequency)</text>
    <text x="200" y="80" fontSize="15.5" fill={GREEN}>passband: 0 dB</text>
    <text x="360" y="392" textAnchor="middle" fontSize="16" fill={INK}>At 10 kHz the output is ≈10 %; at 100 kHz, ≈1 %. One pole, a relentless slope.</text>
    <text x="360" y="418" textAnchor="middle" fontSize="15" fill={DIM}>Phase also shifts: −45° at f_c, heading for −90°.</text>
  </Svg>
);

/* ---------------- Foundational 4: Op-amps (inverting amplifier) ---------------- */

export const FndInvertingAmpDiagram: React.FC = () => (
  <Svg title="The inverting amplifier: gain minus Rf over Rin, virtual ground at the minus input" h={450}>
    <text x="360" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Gain from two resistors: −R_f / R_in</text>
    {/* input path */}
    <text x="36" y="196" fontSize="15.5" fontWeight="700" fill={SKY}>V_in</text>
    <text x="36" y="220" fontSize="14.5" fill={SKY}>+0.25 V</text>
    <line x1="96" y1="190" x2="148" y2="190" stroke={INK} strokeWidth="2.5" />
    <ResH cx={180} cy={190} />
    <text x="180" y="162" textAnchor="middle" fontSize="15" fill={INK}>R_in = 10 kΩ</text>
    <line x1="212" y1="190" x2="300" y2="190" stroke={INK} strokeWidth="2.5" />
    <Dot cx={262} cy={190} color={AMBER} />
    <text x="262" y="232" textAnchor="middle" fontSize="14.5" fontWeight="700" fill={AMBER}>virtual ground ≈ 0 V</text>
    {/* op-amp triangle */}
    <path d="M300 130 L300 250 L420 190 Z" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="318" y="182" fontSize="22" fontWeight="700" fill={ROSE}>−</text>
    <text x="318" y="228" fontSize="22" fontWeight="700" fill={GREEN}>+</text>
    <line x1="262" y1="222" x2="300" y2="222" stroke={INK} strokeWidth="2.5" />
    <line x1="262" y1="222" x2="262" y2="290" stroke={INK} strokeWidth="2.5" />
    <Gnd x={262} y={290} />
    {/* output */}
    <line x1="420" y1="190" x2="600" y2="190" stroke={INK} strokeWidth="2.5" />
    <text x="616" y="182" fontSize="16" fontWeight="700" fill={VIOLET}>V_out</text>
    <text x="616" y="206" fontSize="15" fill={VIOLET}>−2.50 V</text>
    {/* feedback */}
    <line x1="510" y1="190" x2="510" y2="96" stroke={INK} strokeWidth="2.5" />
    <line x1="262" y1="96" x2="510" y2="96" stroke={INK} strokeWidth="2.5" />
    <ResH cx={386} cy={96} />
    <text x="386" y="72" textAnchor="middle" fontSize="15" fill={INK}>R_f = 100 kΩ</text>
    <line x1="262" y1="96" x2="262" y2="183" stroke={INK} strokeWidth="2.5" />
    {/* rails note */}
    <rect x="120" y="352" width="480" height="70" rx="10" fill={PANEL} stroke={VIOLET} strokeWidth="2" />
    <text x="360" y="380" textAnchor="middle" fontSize="16" fill={INK}>Gain = −100 kΩ / 10 kΩ = −10 → +0.25 V in, −2.50 V out.</text>
    <text x="360" y="406" textAnchor="middle" fontSize="15" fill={DIM}>The minus sign is the inversion. Needs dual supplies (e.g. ±12 V) to swing negative.</text>
  </Svg>
);

export const FndSignalJourneyDiagram: React.FC = () => (
  <Svg title="Signal journey through the inverting amplifier: 25 microamps in, the same 25 microamps through the feedback resistor" h={430}>
    <text x="360" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Follow the 25 µA: the op-amp's golden rule at work</text>
    {/* stage boxes as a horizontal journey */}
    <rect x="20" y="110" width="150" height="110" rx="12" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <text x="95" y="146" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={SKY}>1 · INPUT</text>
    <text x="95" y="172" textAnchor="middle" fontSize="14.5" fill={INK}>+0.25 V drives</text>
    <text x="95" y="194" textAnchor="middle" fontSize="14.5" fill={INK}>I = 0.25 / 10 kΩ</text>
    <text x="95" y="216" textAnchor="middle" fontSize="14.5" fill={INK}>= 25 µA →</text>
    <rect x="196" y="110" width="150" height="110" rx="12" fill={PANEL} stroke={AMBER} strokeWidth="2.5" />
    <text x="271" y="146" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={AMBER}>2 · THE NODE</text>
    <text x="271" y="172" textAnchor="middle" fontSize="14.5" fill={INK}>op-amp input takes</text>
    <text x="271" y="194" textAnchor="middle" fontSize="14.5" fill={INK}>≈ 0 current, so all</text>
    <text x="271" y="216" textAnchor="middle" fontSize="14.5" fill={INK}>25 µA turns right →</text>
    <rect x="372" y="110" width="150" height="110" rx="12" fill={PANEL} stroke={VIOLET} strokeWidth="2.5" />
    <text x="447" y="146" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={VIOLET}>3 · FEEDBACK</text>
    <text x="447" y="172" textAnchor="middle" fontSize="14.5" fill={INK}>25 µA × 100 kΩ</text>
    <text x="447" y="194" textAnchor="middle" fontSize="14.5" fill={INK}>= 2.50 V drop</text>
    <text x="447" y="216" textAnchor="middle" fontSize="14.5" fill={INK}>across R_f →</text>
    <rect x="548" y="110" width="150" height="110" rx="12" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="623" y="146" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={GREEN}>4 · OUTPUT</text>
    <text x="623" y="172" textAnchor="middle" fontSize="14.5" fill={INK}>output sits 2.50 V</text>
    <text x="623" y="194" textAnchor="middle" fontSize="14.5" fill={INK}>BELOW the node:</text>
    <text x="623" y="216" textAnchor="middle" fontSize="14.5" fill={INK}>V_out = −2.50 V</text>
    {[170, 346, 522].map((x, i) => (
      <path key={i} d={`M${x} 165 H${x + 20}`} stroke={GREEN} strokeWidth="4" markerEnd="url(#fndb-j)" />
    ))}
    <Arrow id="fndb-j" color={GREEN} />
    <text x="360" y="280" textAnchor="middle" fontSize="16" fill={INK}>The op-amp moves its output to whatever voltage keeps the − input at 0 V.</text>
    <text x="360" y="308" textAnchor="middle" fontSize="16" fill={INK}>That single servo behaviour — plus "inputs draw no current" — explains every op-amp circuit.</text>
    <text x="360" y="352" textAnchor="middle" fontSize="15" fill={DIM}>Saturation check: |−2.50 V| is well inside ±12 V rails, so the amplifier stays linear.</text>
  </Svg>
);
