import React from 'react';

/**
 * Chapter 4 original SVG diagrams — Lessons 5–6 (Power derating & RF parasitics).
 * Graphs computed from the lessons' own worked values; dark reader palette.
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

/* ---------------- Lesson 5: Derating ---------------- */
/* x(T) = 90 + (T + 55) * 2.81 for T in [-55, 155]; y(p%) = 320 - p * 2.5 */

export const DeratingCurveDiagram: React.FC = () => (
  <Svg title="Power derating curve: full power to 70 degrees, then a straight fall to zero at 155 degrees" h={450}>
    <text x="360" y="38" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>The derating curve: a rating is only true at cool ambients</text>
    {/* safe zone shading */}
    <path d="M90 320 L90 70 L441 70 L680 320 Z" fill={GREEN} opacity="0.10" />
    <line x1="90" y1="70" x2="90" y2="320" stroke={LINE} strokeWidth="2.5" />
    <line x1="90" y1="320" x2="680" y2="320" stroke={LINE} strokeWidth="2.5" />
    {[50, 100].map((p) => (
      <g key={p}>
        <line x1="90" y1={320 - p * 2.5} x2="680" y2={320 - p * 2.5} stroke={LINE} strokeWidth="1" strokeDasharray="3 6" opacity="0.5" />
        <text x="80" y={320 - p * 2.5 + 5} textAnchor="end" fontSize="14.5" fill={DIM}>{p}%</text>
      </g>
    ))}
    {/* curve */}
    <path d="M90 70 L441 70 L680 320" fill="none" stroke={AMBER} strokeWidth="3.5" />
    <Dot cx={441} cy={70} color={GREEN} />
    <text x="441" y="52" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={GREEN}>70 °C knee: full power until here</text>
    {/* worked-example point: 85 C -> 82% */}
    <Dot cx={483} cy={114} color={ROSE} />
    <line x1="483" y1="114" x2="483" y2="320" stroke={ROSE} strokeWidth="2" strokeDasharray="6 4" />
    <line x1="90" y1="114" x2="483" y2="114" stroke={ROSE} strokeWidth="2" strokeDasharray="6 4" />
    <text x="502" y="100" fontSize="15.5" fontWeight="700" fill={ROSE}>85 °C → only 82 % allowed</text>
    <text x="502" y="124" fontSize="14.5" fill={DIM}>0.50 W part → 0.41 W max</text>
    {[-55, 0, 70, 100, 155].map((t) => (
      <text key={t} x={90 + (t + 55) * 2.81} y="346" textAnchor="middle" fontSize="14.5" fill={DIM}>{t}°</text>
    ))}
    <text x="680" y="300" textAnchor="end" fontSize="15" fill={AMBER}>155 °C: zero power</text>
    <text x="385" y="392" textAnchor="middle" fontSize="16" fill={INK}>Worked example: the job dissipates 0.72 W — over the rating even before derating.</text>
    <text x="385" y="418" textAnchor="middle" fontSize="15.5" fill={ROSE}>Verdict: ½ W part in an 85 °C box = cooked. Choose a bigger package, with margin.</text>
  </Svg>
);

export const HeatPathDiagram: React.FC = () => (
  <StepBoxes
    id="ch4c-heat"
    title="Where the heat goes: the thermal Ohm's law"
    note="ΔT = P × θ — temperature rise is power times thermal resistance, exactly like V = I × R."
    boxes={[
      { t: 'HEAT IS BORN', l1: 'P = I²R watts', l2: 'inside the film', c: ROSE },
      { t: 'BODY + LEADS', l1: 'Heat spreads out', l2: 'θ (K/W) resists it', c: AMBER },
      { t: 'PCB + AIR', l1: 'Copper and air', l2: 'carry it away', c: SKY },
      { t: 'NEW BALANCE', l1: 'Body settles ΔT', l2: 'hotter than air', c: GREEN },
    ]}
  />
);

/* ---------------- Lesson 6: RF parasitics ---------------- */

export const RfModelDiagram: React.FC = () => (
  <Svg title="The real resistor at high frequency: ideal R in series with lead inductance, shunted by capacitance" h={430}>
    <text x="360" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>A real resistor at radio frequencies</text>
    {/* main path */}
    <line x1="60" y1="150" x2="660" y2="150" stroke={INK} strokeWidth="2.5" />
    <text x="60" y="128" fontSize="16" fontWeight="700" fill={INK}>Terminal A</text>
    <text x="660" y="128" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>Terminal B</text>
    {/* series R0 + Ls on a lower branch (as in the classic lumped model) */}
    <line x1="180" y1="150" x2="180" y2="240" stroke={INK} strokeWidth="2.5" />
    <line x1="540" y1="150" x2="540" y2="240" stroke={INK} strokeWidth="2.5" />
    <line x1="180" y1="240" x2="248" y2="240" stroke={INK} strokeWidth="2.5" />
    <rect x="248" y="218" width="80" height="44" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="288" y="246" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>R₀</text>
    <line x1="328" y1="240" x2="368" y2="240" stroke={INK} strokeWidth="2.5" />
    {/* inductor coil: series of arcs */}
    <path d="M368 240 a14 14 0 0 1 28 0 a14 14 0 0 1 28 0 a14 14 0 0 1 28 0" fill="none" stroke={AMBER} strokeWidth="3" />
    <line x1="452" y1="240" x2="540" y2="240" stroke={INK} strokeWidth="2.5" />
    <text x="288" y="292" textAnchor="middle" fontSize="15.5" fill={INK}>ideal resistance</text>
    <text x="410" y="292" textAnchor="middle" fontSize="15.5" fill={AMBER}>L_s — series inductance</text>
    <text x="410" y="314" textAnchor="middle" fontSize="14.5" fill={DIM}>leads + winding: 0.5 nH (SMD) … 500 nH (wirewound)</text>
    {/* shunt Cp across the top wire */}
    <line x1="360" y1="150" x2="360" y2="86" stroke={VIOLET} strokeWidth="2.5" />
    <line x1="330" y1="86" x2="390" y2="86" stroke={VIOLET} strokeWidth="3.5" />
    <line x1="330" y1="98" x2="390" y2="98" stroke={VIOLET} strokeWidth="3.5" />
    <text x="404" y="98" fontSize="15.5" fill={VIOLET}>C_p ≈ 0.1–1 pF — leaks past R₀</text>
    <text x="360" y="368" textAnchor="middle" fontSize="16" fill={GREEN}>At DC, only R₀ exists. As frequency rises, L_s adds reactance and C_p bypasses —</text>
    <text x="360" y="394" textAnchor="middle" fontSize="16" fill={GREEN}>the part stops being the resistor you bought.</text>
  </Svg>
);

export const ZVsFreqDiagram: React.FC = () => (
  <Svg title="Impedance versus frequency: ideal flat, wirewound climbs, film dips at very high frequency" h={440}>
    <text x="360" y="38" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Same resistor, three different impedances</text>
    <line x1="110" y1="70" x2="110" y2="300" stroke={LINE} strokeWidth="2.5" />
    <line x1="110" y1="300" x2="670" y2="300" stroke={LINE} strokeWidth="2.5" />
    <text x="60" y="190" fontSize="15.5" fill={DIM} transform="rotate(-90 60 190)" textAnchor="middle">impedance |Z|</text>
    <text x="670" y="324" textAnchor="end" fontSize="15" fill={DIM}>frequency → (log)</text>
    {/* ideal */}
    <line x1="110" y1="190" x2="670" y2="190" stroke={DIM} strokeWidth="2.5" strokeDasharray="8 5" />
    <text x="660" y="178" textAnchor="end" fontSize="15" fill={DIM}>ideal R — flat forever (fiction)</text>
    {/* wirewound climbs */}
    <path d="M110 190 C300 186, 420 160, 520 112 C580 84, 630 62, 665 50" fill="none" stroke={ROSE} strokeWidth="3.5" />
    {/* film dips late */}
    <path d="M110 190 C320 190, 480 192, 560 204 C610 212, 645 226, 665 242" fill="none" stroke={SKY} strokeWidth="3.5" />
    <rect x="130" y="222" width="310" height="56" rx="8" fill={PANEL} stroke={LINE} strokeWidth="1.5" />
    <text x="146" y="246" fontSize="14.5" fill={INK}>Worked sting: a 10 mΩ shunt with 20 nH of L_s</text>
    <text x="146" y="268" fontSize="14.5" fill={INK}>adds a 1.0 V error spike on a 100 mV signal.</text>
    {/* legend */}
    <line x1="110" y1="356" x2="152" y2="356" stroke={ROSE} strokeWidth="3.5" />
    <text x="162" y="362" fontSize="15.5" fontWeight="700" fill={ROSE}>wirewound — L_s takes over, |Z| climbs</text>
    <line x1="110" y1="386" x2="152" y2="386" stroke={SKY} strokeWidth="3.5" />
    <text x="162" y="392" fontSize="15.5" fontWeight="700" fill={SKY}>SMD film — flat for decades, then C_p bypass dips it</text>
  </Svg>
);
