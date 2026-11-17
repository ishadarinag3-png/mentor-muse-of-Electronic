import React from 'react';

/**
 * Chapter 4 original SVG diagrams — Lessons 5–6 (Power derating & RF parasitics).
 * PROFESSIONAL SCHEMATIC STANDARD (Knight, 2026-11-17): §8 graphs with labelled
 * axes + units + marked lesson values + "how to read" notes; formula panels
 * with worked lines taken ONLY from each lesson; bench-panel palette (panels
 * #0B2016/#10291C, edge #1E4634, ink #E6F2EA, copper #E8A15C/#CE7F3A, PCB
 * green #4ADE80/#34D399). viewBox 720 wide; label fonts >= 15.
 */
const INK = '#E6F2EA';
const DIM = '#9DB8A8';
const SKY = '#38BDF8';
const COPPER = '#E8A15C';
const COPPER2 = '#CE7F3A';
const GREEN = '#4ADE80';
const ROSE = '#FB7185';
const VIOLET = '#A78BFA';
const PANEL = '#0B2016';
const PANEL2 = '#10291C';
const EDGE = '#1E4634';
const LINE = '#54755F';
const WIRE = '#B9D6C6';
const DARK = '#071410';

const Svg: React.FC<{ title: string; h?: number; children: React.ReactNode }> = ({ title, h = 560, children }) => (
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

const Title: React.FC<{ children: string }> = ({ children }) => (
  <g>
    <text x="24" y="36" fontSize="21" fontWeight="700" fill={INK}>{children}</text>
    <path d="M24 50 H696" stroke={EDGE} strokeWidth="2.5" />
  </g>
);

const FormulaPanel: React.FC<{ y: number; header: string; lines: { t: string; c?: string; b?: boolean }[] }> = ({ y, header, lines }) => (
  <g>
    <rect x="24" y={y} width="672" height={44 + lines.length * 25} rx="10" fill={PANEL2} stroke={COPPER2} strokeWidth="2" />
    <text x="44" y={y + 27} fontSize="15" fontWeight="700" fill={COPPER}>{header}</text>
    {lines.map((l, i) => (
      <text key={i} x="44" y={y + 56 + i * 25} fontSize="16" fontWeight={l.b ? 700 : 400} fill={l.c ?? INK}>{l.t}</text>
    ))}
  </g>
);

const Dot: React.FC<{ cx: number; cy: number; color?: string }> = ({ cx, cy, color = COPPER }) => (
  <circle cx={cx} cy={cy} r="6.5" fill={color} stroke={DARK} strokeWidth="2" />
);
const ResH: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <rect x={cx - 32} y={cy - 11} width="64" height="22" fill={PANEL} stroke={INK} strokeWidth="2.5" />
);

/* ---------------- Lesson 5: Derating ---------------- */
/* Plot: x(T) = 110 + (T + 55) * 2.619 for T in [-55, 155]; y(p%) = 340 - p * 2.5 */

export const DeratingCurveDiagram: React.FC = () => (
  <Svg title="Power derating curve: full power to 70 degrees, then a straight fall to zero at 155 degrees" h={744}>
    <Title>Derating curve — a rating is only true when cool</Title>
    <path d="M110 340 L110 90 L437 90 L660 340 Z" fill={GREEN} opacity="0.08" />
    {[0, 50, 100].map((p) => (
      <g key={p}>
        <path d={`M110 ${340 - p * 2.5} H660`} stroke={LINE} strokeWidth="1" strokeDasharray="3 6" opacity="0.55" />
        <text x="100" y={340 - p * 2.5 + 5} textAnchor="end" fontSize="15" fill={DIM}>{p} %</text>
      </g>
    ))}
    <path d="M110 340 V90 M110 340 H660" stroke={WIRE} strokeWidth="2.5" />
    <path d="M110 90 H437 L660 340" fill="none" stroke={COPPER} strokeWidth="3.5" />
    <text x="110" y="76" fontSize="15.5" fill={DIM}>P_allow (% of rated) ↑</text>
    <text x="660" y="390" textAnchor="end" fontSize="15.5" fill={DIM}>ambient temperature T_A (°C) →</text>
    {[-55, 0, 70, 100, 155].map((t) => (
      <text key={t} x={110 + (t + 55) * 2.619} y="366" textAnchor="middle" fontSize="15" fill={DIM}>{t}°</text>
    ))}
    {/* knee */}
    <Dot cx={437} cy={90} color={GREEN} />
    <text x="437" y="76" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>70 °C knee · 100 % until here</text>
    {/* worked-example point: 85 C -> 82.35% */}
    <Dot cx={477} cy={134} color={ROSE} />
    <path d="M477 134 V340 M110 134 H477" stroke={ROSE} strokeWidth="2" strokeDasharray="6 4" />
    <text x="492" y="122" fontSize="16" fontWeight="700" fill={ROSE}>85 °C → 82 % allowed</text>
    <text x="492" y="146" fontSize="15" fill={DIM}>0.50 W part → 0.41 W max</text>
    {/* midpoint point from the lesson graph: 112.5 C -> 50% */}
    <Dot cx={549} cy={215} color={SKY} />
    <text x="560" y="206" fontSize="15" fill={SKY}>112.5 °C → 50 %</text>
    <text x="660" y="326" textAnchor="end" fontSize="15" fill={COPPER}>155 °C: zero power</text>
    <text x="180" y="180" fontSize="16" fill={DIM}>safe zone: stay under the line</text>
    {/* how to read */}
    <rect x="110" y="404" width="550" height="58" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="130" y="430" fontSize="16" fontWeight="700" fill={INK}>How to read: find your ambient on the bottom axis, go up to</text>
    <text x="130" y="454" fontSize="16" fill={DIM}>the line, then left — that % of the catalogue watts is all you may use.</text>
    <FormulaPanel
      y={470}
      header="FORMULA — P_ALLOW = P_RATED × (T_MAX − T_A) ÷ (T_MAX − 70 °C)"
      lines={[
        { t: 'Worked job: P = I²R = 1.2² × 0.50 = 0.72 W · allowed at 85 °C = 0.41 W → FAIL', b: true },
        { t: 'Model line: 1.0 W (2512) at 105 °C → 1.0 × 50 ÷ 85 = 0.588 W', c: DIM },
        { t: 'Fix with 50 % margin: needs ≥ 1.75 W nominal → select a 2.0 W 2512 part.' },
      ]}
    />
    <text x="24" y="660" fontSize="15" fill={DIM}>Rule of thumb from the lesson: run at ≤ 50 % of rated power for long life.</text>
    <text x="24" y="688" fontSize="15" fill={DIM}>The flat top runs −55 °C to +70 °C; the fall is a straight line — no curve fitting needed.</text>
    <text x="24" y="716" fontSize="15" fill={COPPER}>Verdict on the worked example: a ½ W part in an 85 °C box is cooked before it starts.</text>
  </Svg>
);

export const HeatPathDiagram: React.FC = () => (
  <Svg title="Where the heat goes: the thermal Ohm's law" h={560}>
    <Arrow id="ch4c-heat" color={GREEN} />
    <Title>Where the heat goes — thermal Ohm's law</Title>
    {[
      { t: 'HEAT IS BORN', l1: 'P = I²R watts', l2: 'inside the film', c: ROSE },
      { t: 'BODY + LEADS', l1: 'Heat spreads out', l2: 'θ (K/W) resists it', c: COPPER },
      { t: 'PCB + AIR', l1: 'Copper and air', l2: 'carry it away', c: SKY },
      { t: 'NEW BALANCE', l1: 'Body settles ΔT', l2: 'hotter than air', c: GREEN },
    ].map((b, i) => (
      <g key={i}>
        <rect x={22 + i * 174} y="80" width="156" height="130" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2.5" />
        <text x={22 + i * 174 + 78} y="114" textAnchor="middle" fontSize="16" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={22 + i * 174 + 78} y="152" textAnchor="middle" fontSize="15.5" fill={INK}>{b.l1}</text>
        <text x={22 + i * 174 + 78} y="176" textAnchor="middle" fontSize="15.5" fill={INK}>{b.l2}</text>
      </g>
    ))}
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${182 + i * 174} 145 H${192 + i * 174}`} stroke={GREEN} strokeWidth="4" markerEnd="url(#ch4c-heat)" />
    ))}
    <FormulaPanel
      y={242}
      header="FORMULA — ΔT = P × θ, THE THERMAL OHM'S LAW (T_J = T_A + P × R_θJA)"
      lines={[
        { t: 'Same shape as V = I × R: power is the "current", θ is the "resistance"', b: true },
        { t: 'Worked link: the 0805 of Lesson 4 — R_θJA 300 °C/W at 0.25 W → ΔT = 75 °C', c: DIM },
        { t: 'More PCB copper can cut R_θJA by up to 60 % (lesson) — layout is cooling.' },
      ]}
    />
    <text x="24" y="440" fontSize="15" fill={DIM}>Heat path: film → ceramic core → leads / pads → PCB copper → air (Fourier conduction).</text>
    <text x="24" y="468" fontSize="15" fill={DIM}>Steady state means heat in = heat out; until then the body keeps warming.</text>
    <text x="24" y="496" fontSize="15" fill={COPPER}>If ΔT would push the film past T_max, no electrical trick saves it — derate or enlarge.</text>
    <text x="24" y="524" fontSize="15" fill={DIM}>Analogy note (§12): θ behaves like R only in steady state — warm-up takes time.</text>
  </Svg>
);

/* ---------------- Lesson 6: RF parasitics ---------------- */

export const RfModelDiagram: React.FC = () => (
  <Svg title="The real resistor at high frequency: ideal R in series with lead inductance, shunted by capacitance" h={744}>
    <Arrow id="ch4c-rf" color={COPPER} />
    <Title>A real resistor at radio frequencies</Title>
    {/* shunt Cp branch (top) */}
    <path d="M180 150 V236 M540 150 V236" stroke={VIOLET} strokeWidth="3" />
    <path d="M180 150 H330 M390 150 H540" stroke={VIOLET} strokeWidth="3" />
    <path d="M330 132 V168 M390 132 V168" stroke={VIOLET} strokeWidth="3.5" />
    <text x="360" y="112" textAnchor="middle" fontSize="16" fontWeight="700" fill={VIOLET}>C_p — shunt capacitance ≈ 0.1–1.0 pF</text>
    <text x="360" y="136" textAnchor="middle" fontSize="15" fill={DIM}>end-cap to end-cap: at high f it leaks past R₀</text>
    {/* main series path */}
    <path d="M60 240 H180" stroke={WIRE} strokeWidth="3.5" />
    <Dot cx={180} cy={240} />
    <path d="M180 240 H218" stroke={WIRE} strokeWidth="3.5" />
    <ResH cx={250} cy={240} />
    <path d="M282 240 H330" stroke={WIRE} strokeWidth="3.5" />
    <path d="M330 240 a14 14 0 0 1 28 0 a14 14 0 0 1 28 0 a14 14 0 0 1 28 0" fill="none" stroke={COPPER} strokeWidth="3" />
    <path d="M414 240 H540" stroke={WIRE} strokeWidth="3.5" />
    <Dot cx={540} cy={240} />
    <path d="M540 240 H660" stroke={WIRE} strokeWidth="3.5" />
    <path d="M96 240 H150" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#ch4c-rf)" />
    <text x="60" y="212" fontSize="16" fontWeight="700" fill={INK}>Terminal A · TP1</text>
    <text x="660" y="212" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>Terminal B · TP2</text>
    <text x="118" y="236" fontSize="15" fill={COPPER}>I →</text>
    <text x="250" y="218" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>R₀</text>
    <text x="242" y="282" textAnchor="middle" fontSize="16" fill={INK}>ideal resistance</text>
    <text x="242" y="306" textAnchor="middle" fontSize="15" fill={DIM}>the value you bought</text>
    <text x="412" y="282" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>L_s — series inductance</text>
    <text x="412" y="306" textAnchor="middle" fontSize="15" fill={DIM}>from leads + winding:</text>
    <text x="412" y="330" textAnchor="middle" fontSize="15" fill={DIM}>0.5 nH (SMD) … 500 nH (wirewound)</text>
    <text x="360" y="352" textAnchor="middle" fontSize="16" fill={GREEN}>At DC only R₀ exists. Raise f: L_s adds reactance, C_p bypasses —</text>
    <text x="360" y="378" textAnchor="middle" fontSize="16" fill={GREEN}>the part stops being the resistor on the schematic.</text>
    <FormulaPanel
      y={398}
      header="FORMULA — f₀ = 1 ÷ (2π√(L_s·C_p)) · ERROR V_L = L_s × (di/dt)"
      lines={[
        { t: 'Model: L_s 8.0 nH, C_p 0.50 pF → f₀ = 2.52 GHz · resistive to ≈ 250 MHz', b: true },
        { t: 'Worked sting: 10 mΩ shunt, L_s 20 nH, di/dt 50 A/µs → V_L = 1.00 V', c: DIM },
        { t: 'True signal at 10 A is only 100 mV — the spike is 10× the signal (+1000 %).' },
      ]}
    />
    <text x="24" y="556" fontSize="15" fill={DIM}>Measure Z between TP1 and TP2 (VNA / LCR) — there is no ground in this two-terminal model.</text>
    <text x="24" y="584" fontSize="15" fill={DIM}>Typical L_s: SMD under 1 nH · axial 5–20 nH · wirewound 100–5000 nH (lesson).</text>
    <text x="24" y="612" fontSize="15" fill={DIM}>Simplified lumped model (§12): valid only while the part is much smaller than λ/10.</text>
    <text x="24" y="640" fontSize="15" fill={COPPER}>Fix for fast shunts: ultra-low-inductance (under 0.5 nH) metal-foil / Kelvin parts.</text>
    <text x="24" y="668" fontSize="15" fill={DIM}>Impedance of the model: Z(s) = (R₀ + sL_s) ÷ (1 + sC_p(R₀ + sL_s)) — from the lesson.</text>
    <text x="24" y="696" fontSize="15" fill={DIM}>A 0402 (L_s ≈ 0.4 nH, C_p ≈ 0.05 pF) stays flat and resistive into the gigahertz.</text>
  </Svg>
);

export const ZVsFreqDiagram: React.FC = () => (
  <Svg title="Impedance versus frequency: ideal flat, wirewound climbs, film holds flat then dips" h={744}>
    <Title>Same resistor, three different impedances</Title>
    <path d="M120 90 V330 M120 330 H660" stroke={WIRE} strokeWidth="2.5" />
    <text x="120" y="76" fontSize="15.5" fill={DIM}>impedance |Z| (relative to R₀) ↑</text>
    <text x="660" y="384" textAnchor="end" fontSize="15.5" fill={DIM}>frequency f (Hz, log scale) →</text>
    {[1000, 10000, 100000, 1000000, 10000000, 100000000, 1000000000].map((f, i) => (
      <g key={f}>
        <path d={`M${187.5 + i * 67.5} 330 V338`} stroke={LINE} strokeWidth="2" />
        <text x={187.5 + i * 67.5} y="356" textAnchor="middle" fontSize="15" fill={DIM}>{['1k', '10k', '100k', '1M', '10M', '100M', '1G'][i]}</text>
      </g>
    ))}
    <text x="126" y="204" fontSize="15" fill={DIM}>R₀ →</text>
    {/* ideal */}
    <path d="M120 210 H660" stroke={DIM} strokeWidth="2.5" strokeDasharray="8 5" />
    <text x="660" y="196" textAnchor="end" fontSize="15" fill={DIM}>ideal R — flat forever (fiction)</text>
    {/* wirewound climbs from ~100k */}
    <path d="M120 210 C260 208, 340 196, 430 158 C520 120, 600 84, 660 62" fill="none" stroke={ROSE} strokeWidth="3.5" />
    {/* film flat, resonance marker at 2.52 GHz, then dip */}
    <path d="M120 210 H560 C600 210, 625 222, 660 252" fill="none" stroke={SKY} strokeWidth="3.5" />
    <Dot cx={578} cy={212} color={SKY} />
    <path d="M578 212 V150" stroke={SKY} strokeWidth="2" strokeDasharray="6 4" />
    <text x="578" y="136" textAnchor="middle" fontSize="15" fontWeight="700" fill={SKY}>f₀ = 2.52 GHz</text>
    <text x="578" y="114" textAnchor="middle" fontSize="15" fill={DIM}>axial film example</text>
    {/* legend */}
    <path d="M120 398 H162" stroke={ROSE} strokeWidth="3.5" />
    <text x="172" y="404" fontSize="16" fontWeight="700" fill={ROSE}>wirewound — L_s takes over above ≈ 100 kHz, |Z| climbs</text>
    <path d="M120 428 H162" stroke={SKY} strokeWidth="3.5" />
    <text x="172" y="434" fontSize="16" fontWeight="700" fill={SKY}>SMD / axial film — flat for decades, then C_p dips it past f₀</text>
    {/* how to read */}
    <rect x="120" y="462" width="540" height="58" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="140" y="488" fontSize="16" fontWeight="700" fill={INK}>How to read: each x-step is ×10 in frequency. Stay on the flat</text>
    <text x="140" y="512" fontSize="16" fill={DIM}>part left of f₀ and the part still behaves like its marked R₀.</text>
    <FormulaPanel
      y={540}
      header="WORKED STING — WHY THE CURVE MATTERS (LESSON'S SHUNT EXAMPLE)"
      lines={[
        { t: '10 mΩ shunt + 20 nH of L_s: V_L = 20 nH × 50 A/µs = 1.0 V error spike', b: true },
        { t: 'True resistive signal at 10 A: 10 × 0.010 = 100 mV · total seen: 1.10 V', c: DIM },
        { t: 'Lesson rule: never use wirewound shunts in fast switchers — use foil SMD.' },
      ]}
    />
    <text x="24" y="712" fontSize="15" fill={DIM}>Curve shapes are schematic (§12) — positions of f₀ and the 100 kHz climb are the lesson's.</text>
  </Svg>
);
