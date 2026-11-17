import React from 'react';

/**
 * Chapter 4 original SVG diagrams — Lessons 7–8 (Failure/noise & selection).
 * PROFESSIONAL SCHEMATIC STANDARD (Knight, 2026-11-17): proper symbols,
 * complete labels with the lesson's own numbers only (node voltages on the
 * HV string included), formula panels with worked lines taken ONLY from each
 * lesson, in-diagram titles, bench-panel palette (panels #0B2016/#10291C,
 * edge #1E4634, ink #E6F2EA, copper #E8A15C/#CE7F3A, PCB green
 * #4ADE80/#34D399). viewBox 720 wide; label fonts >= 15.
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

const Ground: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g stroke={WIRE} strokeWidth="3">
    <path d={`M${x} ${y} V${y + 12}`} />
    <path d={`M${x - 16} ${y + 12} H${x + 16} M${x - 10} ${y + 20} H${x + 10} M${x - 4} ${y + 28} H${x + 4}`} />
  </g>
);
const ResV: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <rect x={cx - 11} y={cy - 32} width="22" height="64" fill={PANEL} stroke={INK} strokeWidth="2.5" />
);
const ResH: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <rect x={cx - 32} y={cy - 11} width="64" height="22" fill={PANEL} stroke={INK} strokeWidth="2.5" />
);
const Dot: React.FC<{ cx: number; cy: number; color?: string }> = ({ cx, cy, color = COPPER }) => (
  <circle cx={cx} cy={cy} r="6.5" fill={color} stroke={DARK} strokeWidth="2" />
);

const Process: React.FC<{ id: string; title: string; boxes: { t: string; l1: string; l2: string; c: string }[]; stripT: string; stripL: string; foot: string }> = ({ id, title, boxes, stripT, stripL, foot }) => (
  <Svg title={title} h={500}>
    <Arrow id={id} color={GREEN} />
    <Title>{title}</Title>
    {boxes.map((b, i) => (
      <g key={i}>
        <rect x={22 + i * 174} y="80" width="156" height="130" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2.5" />
        <text x={22 + i * 174 + 78} y="114" textAnchor="middle" fontSize="16" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={22 + i * 174 + 78} y="152" textAnchor="middle" fontSize="15.5" fill={INK}>{b.l1}</text>
        <text x={22 + i * 174 + 78} y="176" textAnchor="middle" fontSize="15.5" fill={INK}>{b.l2}</text>
      </g>
    ))}
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${182 + i * 174} 145 H${192 + i * 174}`} stroke={GREEN} strokeWidth="4" markerEnd={`url(#${id})`} />
    ))}
    <rect x="24" y="242" width="672" height="84" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="360" y="276" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={INK}>{stripT}</text>
    <text x="360" y="304" textAnchor="middle" fontSize="16" fill={DIM}>{stripL}</text>
    <text x="360" y="366" textAnchor="middle" fontSize="16" fill={COPPER}>{foot}</text>
    <text x="24" y="412" fontSize="15" fill={DIM}>Sequence and values are the lesson's own — only the presentation is polished.</text>
    <text x="24" y="440" fontSize="15" fill={DIM}>Read the boxes left to right: each stage sets up the next, none can be skipped.</text>
    <text x="24" y="468" fontSize="15" fill={DIM}>The strip under the boxes states the rule the sequence is teaching.</text>
  </Svg>
);

/* ---------------- Lesson 7: Noise & failure ---------------- */

export const NoiseCircuitDiagram: React.FC = () => (
  <Svg title="Thermal noise model: a noise voltage source in series with a noiseless resistor" h={716}>
    <Title>Every resistor is a tiny noise generator</Title>
    <text x="360" y="84" textAnchor="middle" fontSize="16" fill={DIM}>Thévenin model of one real resistor, seen from its two terminals</text>
    {/* two-terminal series model */}
    <path d="M56 190 H150" stroke={WIRE} strokeWidth="3.5" />
    <circle cx="56" cy="190" r="8" fill="none" stroke={INK} strokeWidth="2.5" />
    <circle cx="200" cy="190" r="50" fill={PANEL2} stroke={COPPER} strokeWidth="2.5" />
    <path d="M168 206 q10 -28 21 -6 q10 20 21 -4 q8 -20 22 -8" fill="none" stroke={COPPER} strokeWidth="3" />
    <text x="186" y="168" fontSize="17" fontWeight="700" fill={ROSE}>+</text>
    <text x="222" y="222" fontSize="17" fontWeight="700" fill={SKY}>−</text>
    <path d="M250 190 H318" stroke={WIRE} strokeWidth="3.5" />
    <ResH cx={350} cy={190} />
    <path d="M382 190 H560" stroke={WIRE} strokeWidth="3.5" />
    <circle cx="575" cy="190" r="8" fill="none" stroke={INK} strokeWidth="2.5" />
    <text x="56" y="150" fontSize="16" fontWeight="700" fill={INK}>Terminal A · TP1</text>
    <text x="575" y="150" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>Terminal B · TP2</text>
    <text x="200" y="272" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>noise source V_n (rms)</text>
    <text x="200" y="296" textAnchor="middle" fontSize="15" fill={DIM}>random thermal agitation</text>
    <text x="200" y="320" textAnchor="middle" fontSize="15" fill={DIM}>polarity flips randomly</text>
    <text x="395" y="272" textAnchor="middle" fontSize="16" fill={INK}>R (noiseless)</text>
    <text x="395" y="296" textAnchor="middle" fontSize="15" fill={DIM}>the resistance you wanted</text>
    <text x="360" y="356" textAnchor="middle" fontSize="16" fill={GREEN}>Measure between TP1 and TP2: your signal sits on top of this noise floor.</text>
    <FormulaPanel
      y={380}
      header="FORMULA — JOHNSON–NYQUIST: V_n = √(4 · k_B · T · R · Δf)"
      lines={[
        { t: 'Worked example (300 K, Δf 10 kHz): 1.0 MΩ → 12.87 µV rms of noise', b: true },
        { t: 'Same conditions, 10 kΩ → 1.29 µV rms · model check: 100 kΩ, 20 kHz → 5.76 µV', c: DIM },
        { t: 'Noise grows with √R, not R: 100× less R gives 10× less noise (√100 = 10).' },
      ]}
    />
    <text x="24" y="538" fontSize="15" fill={DIM}>k_B = 1.38 × 10⁻²³ J/K · T in kelvin · Δf is the measurement bandwidth in hertz.</text>
    <text x="24" y="566" fontSize="15" fill={DIM}>Model note (§12): the source is a statistical rms equivalent — not a battery, not DC.</text>
    <text x="24" y="594" fontSize="15" fill={DIM}>Design takeaway: in low-noise preamps keep R values as low as the circuit allows.</text>
    <text x="24" y="622" fontSize="15" fill={COPPER}>Cooling helps too: V_n falls with √T — radio telescopes cryo-cool their front ends.</text>
    <text x="24" y="650" fontSize="15" fill={DIM}>Separate problem, same lesson: excess 1/f current noise is worst in carbon parts.</text>
    <text x="24" y="678" fontSize="15" fill={DIM}>And when resistors die of overload, they fail OPEN — over 99 % of the time.</text>
  </Svg>
);

export const SulfurFailureDiagram: React.FC = () => (
  <Process
    id="ch4d-sulfur"
    title="How sulfur kills an SMD resistor"
    boxes={[
      { t: '1 · EXPOSURE', l1: 'H₂S / SO₂ in air', l2: 'rubber, paper mills', c: COPPER },
      { t: '2 · INGRESS', l1: 'Gas seeps past', l2: 'the epoxy edge', c: SKY },
      { t: '3 · CORROSION', l1: 'Ag + S → Ag₂S', l2: 'an INSULATOR grows', c: ROSE },
      { t: '4 · FAILURE', l1: 'Terminal cracks', l2: 'OPEN CIRCUIT', c: VIOLET },
    ]}
    stripT="The growing Ag₂S crystal expands, cracks the glaze, and opens the part."
    stripL="It reads fine for months — then reads infinite. Anti-sulfur parts use barrier terminations."
    foot="Resistors fail OPEN over 99 % of the time — sulfuration guarantees it."
  />
);

/* ---------------- Lesson 8: HV string & selection ---------------- */

export const HvStringDiagram: React.FC = () => (
  <Svg title="A 400 volt bleeder built as four 250 kilohm 1206 resistors in series, each dropping 100 volts" h={780}>
    <Arrow id="ch4d-hv" color={COPPER} />
    <Title>Share the voltage: the 400 V bleeder string</Title>
    <text x="196" y="86" textAnchor="middle" fontSize="16" fontWeight="700" fill={ROSE}>+400 V DC bus</text>
    <path d="M196 96 V112" stroke={WIRE} strokeWidth="3.5" />
    <path d="M150 112 H182" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#ch4d-hv)" />
    <text x="130" y="290" textAnchor="end" fontSize="15" fill={COPPER}>I = 0.40 mA ↓</text>
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <ResV cx={196} cy={144 + i * 68} />
        <Dot cx={196} cy={112 + i * 68} color={i === 0 ? ROSE : COPPER} />
        <text x="228" y={138 + i * 68} fontSize="16" fontWeight="700" fill={INK}>R{i + 1} = 250 kΩ · 1206</text>
        <text x="228" y={162 + i * 68} fontSize="15" fill={GREEN}>drops 100 V · burns 40 mW</text>
        <text x="164" y={118 + i * 68} textAnchor="end" fontSize="15" fontWeight="700" fill={COPPER}>{400 - i * 100} V</text>
        {i < 3 && <path d={`M196 ${176 + i * 68} V${180 + i * 68}`} stroke={WIRE} strokeWidth="3.5" />}
      </g>
    ))}
    <Dot cx={196} cy={380} color={GREEN} />
    <text x="164" y="386" textAnchor="end" fontSize="15" fontWeight="700" fill={GREEN}>0 V</text>
    <path d="M196 380 V398" stroke={WIRE} strokeWidth="3.5" />
    <Ground x={196} y={398} />
    <text x="222" y="420" fontSize="15" fill={DIM}>GND · node voltages at the dots: 400 / 300 / 200 / 100 / 0 V</text>
    {/* verdict panels */}
    <rect x="452" y="96" width="248" height="140" rx="10" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="576" y="124" textAnchor="middle" fontSize="16" fontWeight="700" fill={ROSE}>ONE 0805 ALONE?</text>
    <text x="576" y="152" textAnchor="middle" fontSize="15" fill={INK}>400 V vs 150 V limit ✗ (267 %)</text>
    <text x="576" y="178" textAnchor="middle" fontSize="15" fill={INK}>160 mW vs 125 mW limit ✗</text>
    <text x="576" y="204" textAnchor="middle" fontSize="15" fill={INK}>arcs AND overheats</text>
    <rect x="452" y="252" width="248" height="140" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="576" y="280" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>FOUR 1206 IN SERIES?</text>
    <text x="576" y="308" textAnchor="middle" fontSize="15" fill={INK}>100 V each = 50 % of 200 V ✓</text>
    <text x="576" y="334" textAnchor="middle" fontSize="15" fill={INK}>40 mW each = 16 % of 250 mW ✓</text>
    <text x="576" y="360" textAnchor="middle" fontSize="15" fill={INK}>both limits respected</text>
    <FormulaPanel
      y={446}
      header="FORMULA — V_RATED = min( V_DIELECTRIC , √(P_RATED × R) )"
      lines={[
        { t: 'Total: P = V²/R = 400² ÷ 1.0 MΩ = 0.160 W · I = 400 ÷ 1.0 MΩ = 0.40 mA', b: true },
        { t: 'Model: 1.0 MΩ in 1206 (0.25 W) → √ = 500 V, clamped to the 200 V limit', c: DIM },
        { t: 'Critical R = V_max² ÷ P_rated: above it, voltage — not power — is the limit.' },
      ]}
    />
    <text x="24" y="604" fontSize="15" fill={DIM}>Measure it: probe each dot to GND — 300 V, 200 V, 100 V confirm the equal sharing.</text>
    <text x="24" y="632" fontSize="15" fill={DIM}>Series parts also add creepage distance — the string itself is part of the insulation.</text>
    <text x="24" y="660" fontSize="15" fill={COPPER}>Never select on watts alone: a part can be power-safe and still arc over on voltage.</text>
    <text x="24" y="688" fontSize="15" fill={DIM}>Package voltage limits from the lesson: 0603 → 75 V · 0805 → 150 V · 1206 → 200 V.</text>
    <text x="24" y="716" fontSize="15" fill={DIM}>Total string: 4 × 250 kΩ = 1.0 MΩ — identical parts, divided stress, one stock line.</text>
    <text x="24" y="744" fontSize="15" fill={DIM}>Safety: discharge the 400 V bus and verify with a meter before touching this circuit.</text>
  </Svg>
);

export const SelectionFlowDiagram: React.FC = () => (
  <Process
    id="ch4d-select"
    title="Selection starts from the stress, not the ohms"
    boxes={[
      { t: 'PRECISION?', l1: 'Thin film', l2: 'TCR ±5 ppm/°C', c: SKY },
      { t: 'POWER?', l1: 'Wirewound / oxide', l2: 'on a heatsink', c: ROSE },
      { t: 'RF / PULSES?', l1: 'SMD film only', l2: 'never wirewound', c: COPPER },
      { t: 'HIGH VOLTAGE?', l1: 'Series string of', l2: 'standard parts', c: GREEN },
    ]}
    stripT="The lesson's 7 steps: value → power (50 % rule) → voltage → tolerance →"
    stripL="TCR → frequency / inductance → environment (anti-sulfur where it matters)."
    foot="No single technology wins every column — the matrix is a trade-off made on purpose."
  />
);
