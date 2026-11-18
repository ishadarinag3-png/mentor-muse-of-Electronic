import React from 'react';

/**
 * Chapter 4 original SVG diagrams — Lessons 3–4 (Colour codes & SMD markings).
 * PROFESSIONAL SCHEMATIC STANDARD (Knight, 2026-11-17): every band / marking /
 * dimension labelled with the lesson's own decoded values, formula panels with
 * worked lines taken ONLY from each lesson, in-diagram titles, bench-panel
 * palette (panels #0B2016/#10291C, edge #1E4634, ink #E6F2EA, copper
 * #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399). Resistor band colours stay TRUE
 * band colours — the lesson teaches the code. viewBox 720 wide; fonts >= 15.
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

/* True band colours (IEC code) — kept accurate even off-palette */
const BAND = {
  black: '#1F2937', brown: '#92400E', red: '#DC2626', orange: '#F97316',
  yellow: '#FACC15', green: '#22C55E', blue: '#2563EB', violet: '#8B5CF6',
  gray: '#9CA3AF', white: '#F8FAFC', gold: '#D4AF37', silver: '#C0C0C0',
};

const BandResistor: React.FC<{ y: number; bands: { x: number; color: string }[]; body?: string }> = ({ y, bands, body = '#92400E' }) => (
  <g>
    <path d={`M30 ${y + 35} H120 M600 ${y + 35} H690`} stroke={DIM} strokeWidth="6" />
    <rect x="120" y={y} width="480" height="70" rx="30" fill={body} stroke={INK} strokeWidth="2.5" />
    {bands.map((b, i) => (
      <rect key={i} x={b.x} y={y} width="34" height="70" fill={b.color} stroke={DARK} strokeWidth="1.5" />
    ))}
  </g>
);

/* ---------------- Lesson 3: Colour bands ---------------- */

export const ColorBandsDiagram: React.FC = () => (
  <Svg title="A 4-band resistor decoded step by step: yellow violet orange gold equals 47 kilohms plus-minus 5 percent" h={744}>
    <Title>Reading a 4-band resistor — decoded on the part</Title>
    <BandResistor y={84} bands={[
      { x: 190, color: BAND.yellow }, { x: 262, color: BAND.violet },
      { x: 334, color: BAND.orange }, { x: 500, color: BAND.gold },
    ]} />
    {[
      { x: 207, t: 'YELLOW', v: '4', c: BAND.yellow },
      { x: 279, t: 'VIOLET', v: '7', c: '#C4B5FD' },
      { x: 351, t: 'ORANGE', v: '× 1,000', c: '#FDBA74' },
      { x: 517, t: 'GOLD', v: '± 5 %', c: BAND.gold },
    ].map((d, i) => (
      <g key={i}>
        <path d={`M${d.x} 154 V190`} stroke={LINE} strokeWidth="1.5" />
        <text x={d.x} y="216" textAnchor="middle" fontSize="15" fontWeight="700" fill={d.c}>{d.t}</text>
        <text x={d.x} y="242" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>{d.v}</text>
      </g>
    ))}
    <text x="207" y="268" textAnchor="middle" fontSize="15" fill={DIM}>1st digit</text>
    <text x="279" y="268" textAnchor="middle" fontSize="15" fill={DIM}>2nd digit</text>
    <text x="351" y="268" textAnchor="middle" fontSize="15" fill={DIM}>multiplier</text>
    <text x="517" y="268" textAnchor="middle" fontSize="15" fill={DIM}>tolerance · wider gap</text>
    <rect x="120" y="292" width="480" height="52" rx="10" fill={PANEL2} stroke={GREEN} strokeWidth="2.5" />
    <text x="360" y="326" textAnchor="middle" fontSize="18" fontWeight="700" fill={GREEN}>47 × 1,000 = 47 kΩ ± 5 % → 44.65 kΩ … 49.35 kΩ</text>
    {/* digit key strip — the lesson's BBROYGBVGW code, true colours */}
    <text x="24" y="382" fontSize="16" fontWeight="700" fill={INK}>The digit key (BBROYGBVGW):</text>
    {[
      { n: '0', c: BAND.black, t: '#E6F2EA' }, { n: '1', c: BAND.brown, t: '#FDE68A' },
      { n: '2', c: BAND.red, t: '#FECACA' }, { n: '3', c: BAND.orange, t: '#1F2937' },
      { n: '4', c: BAND.yellow, t: '#1F2937' }, { n: '5', c: BAND.green, t: '#1F2937' },
      { n: '6', c: BAND.blue, t: '#DBEAFE' }, { n: '7', c: BAND.violet, t: '#EDE9FE' },
      { n: '8', c: BAND.gray, t: '#1F2937' }, { n: '9', c: BAND.white, t: '#1F2937' },
    ].map((s, i) => (
      <g key={i}>
        <rect x={24 + i * 67} y="396" width="58" height="40" rx="8" fill={s.c} stroke={EDGE} strokeWidth="1.5" />
        <text x={53 + i * 67} y="423" textAnchor="middle" fontSize="17" fontWeight="700" fill={s.t}>{s.n}</text>
      </g>
    ))}
    <text x="24" y="462" fontSize="15" fill={DIM}>Black 0 · Brown 1 · Red 2 · Orange 3 · Yellow 4 · Green 5 · Blue 6 · Violet 7 · Gray 8 · White 9</text>
    <FormulaPanel
      y={482}
      header="FORMULA — VALUE = DIGITS × MULTIPLIER · E-SERIES: R = 10^(n/N)"
      lines={[
        { t: 'This part: digits 47 × 10³ = 47,000 Ω · tolerance ±5 % → 44.65–49.35 kΩ', b: true },
        { t: 'E-series check: E12, n = 3 → 10^(3/12) = 1.78 → standard value 1.8', c: DIM },
        { t: '47 kΩ sits in E24 (5 %) / E12 — preferred values touch, never gap.' },
      ]}
    />
    <text x="24" y="660" fontSize="15" fill={DIM}>Read from the end OPPOSITE the tolerance band — gold / silver can never be band 1.</text>
    <text x="24" y="688" fontSize="15" fill={DIM}>Multipliers: gold = ×0.1, silver = ×0.01. Tolerances: brown ±1 %, red ±2 %, gold ±5 %.</text>
    <text x="24" y="716" fontSize="15" fill={COPPER}>Practice from the lesson: red–red–yellow–gold = 22 × 10⁴ = 220 kΩ ± 5 %.</text>
  </Svg>
);

export const FiveBandDecodeDiagram: React.FC = () => (
  <Svg title="Decoding a 5-band precision resistor in four steps: 10.0 kilohms plus-minus 1 percent" h={560}>
    <Arrow id="ch4b-steps" color={GREEN} />
    <Title>5-band precision: three digits, then multiplier</Title>
    <BandResistor y={70} body="#1D4ED8" bands={[
      { x: 180, color: BAND.brown }, { x: 240, color: BAND.black }, { x: 300, color: BAND.black },
      { x: 360, color: BAND.red }, { x: 500, color: BAND.brown },
    ]} />
    <text x="360" y="172" textAnchor="middle" fontSize="16" fill={DIM}>brown – black – black – red – brown · read left to right, tolerance last</text>
    {[
      { t: 'DIGITS', l1: '1 · 0 · 0', l2: '→ 100', c: SKY },
      { t: 'MULTIPLIER', l1: 'red = × 100', l2: '100 × 100', c: COPPER },
      { t: 'VALUE', l1: '10,000 Ω', l2: '= 10.0 kΩ', c: GREEN },
      { t: 'TOLERANCE', l1: 'brown = ± 1 %', l2: 'E96 precision', c: VIOLET },
    ].map((b, i) => (
      <g key={i}>
        <rect x={22 + i * 174} y="200" width="156" height="110" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2.5" />
        <text x={22 + i * 174 + 78} y="230" textAnchor="middle" fontSize="15" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={22 + i * 174 + 78} y="262" textAnchor="middle" fontSize="15.5" fill={INK}>{b.l1}</text>
        <text x={22 + i * 174 + 78} y="286" textAnchor="middle" fontSize="15.5" fill={INK}>{b.l2}</text>
      </g>
    ))}
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${182 + i * 174} 255 H${192 + i * 174}`} stroke={GREEN} strokeWidth="4" markerEnd="url(#ch4b-steps)" />
    ))}
    <rect x="24" y="342" width="672" height="58" rx="10" fill={PANEL2} stroke={COPPER2} strokeWidth="2" />
    <text x="360" y="368" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={INK}>Tolerance range: 10.0 kΩ × 0.99 … × 1.01 → 9.90 kΩ … 10.10 kΩ</text>
    <text x="360" y="392" textAnchor="middle" fontSize="15" fill={DIM}>A ±5 % part at 10 kΩ could sit at 9.5–10.5 kΩ — the third digit buys certainty.</text>
    <text x="24" y="440" fontSize="15" fill={DIM}>Five bands buy a third significant digit — that is what makes 1 % (E96) parts possible.</text>
    <text x="24" y="468" fontSize="15" fill={DIM}>Six-band parts add one more band: the temperature coefficient, in ppm/°C.</text>
    <text x="24" y="496" fontSize="15" fill={COPPER}>Same decode rule as 4-band — digits × multiplier — just one digit finer.</text>
    <text x="24" y="524" fontSize="15" fill={DIM}>If the spacing looks even, start from the end nearest the body edge: band 1 sits closest.</text>
  </Svg>
);

/* ---------------- Lesson 4: SMD markings & packages ---------------- */

const Chip: React.FC<{ x: number; y: number; code: string; decode: string; sub: string; c: string }> = ({ x, y, code, decode, sub, c }) => (
  <g>
    <rect x={x} y={y} width="300" height="86" rx="10" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
    <rect x={x} y={y} width="42" height="86" fill="#9DB8A8" stroke={INK} strokeWidth="1.5" />
    <rect x={x + 258} y={y} width="42" height="86" fill="#9DB8A8" stroke={INK} strokeWidth="1.5" />
    <text x={x + 150} y={y + 56} textAnchor="middle" fontSize="30" fontWeight="700" fill={INK} letterSpacing="4">{code}</text>
    <text x={x + 150} y={y + 122} textAnchor="middle" fontSize="16.5" fontWeight="700" fill={c}>{decode}</text>
    <text x={x + 150} y={y + 148} textAnchor="middle" fontSize="15" fill={DIM}>{sub}</text>
  </g>
);

export const SmdMarkingsDiagram: React.FC = () => (
  <Svg title="Four SMD chip markings decoded: 103, 1002, 01C and R010" h={688}>
    <Title>The code IS the value — compressed</Title>
    <Chip x={45} y={76} code="103" decode="10 × 10³ = 10 kΩ" sub="3-digit code · 5 % parts" c={SKY} />
    <Chip x={375} y={76} code="1002" decode="100 × 10² = 10.0 kΩ" sub="4-digit code · 1 % parts" c={COPPER} />
    <Chip x={45} y={254} code="01C" decode="100 × 100 = 10.0 kΩ" sub="EIA-96: 01 = 100, C = ×100" c={GREEN} />
    <Chip x={375} y={254} code="R010" decode="R = point → 0.010 Ω" sub="current-sense shunt · 10 mΩ" c={VIOLET} />
    <text x="195" y="66" textAnchor="middle" fontSize="15" fill={DIM}>end terminal</text>
    <text x="525" y="66" textAnchor="middle" fontSize="15" fill={DIM}>end terminal</text>
    <FormulaPanel
      y={428}
      header="FORMULA — DIGITS × POWER OF TEN · EIA-96: R = TABLE VALUE × LETTER"
      lines={[
        { t: 'Rule: first digits are significant, the last digit / letter is the power of ten', b: true },
        { t: 'EIA-96 worked line: 68C → table 68 = 499, C = ×100 → 499 × 100 = 49.9 kΩ', c: DIM },
        { t: 'R rule: R is a decimal point — R020 = 0.020 Ω (20 mΩ) · 000 = zero-ohm jumper.' },
      ]}
    />
    <text x="24" y="604" fontSize="15" fill={DIM}>More decodes from the lesson: 332 = 3.3 kΩ · 4701 = 4.70 kΩ · 01A = 100 Ω · 68B = 4.99 kΩ.</text>
    <text x="24" y="632" fontSize="15" fill={DIM}>EIA-96 letters: Y ×0.01 · X ×0.1 · A ×1 · B ×10 · C ×100 · D ×1,000 · E ×10,000 · F ×100,000.</text>
    <text x="24" y="660" fontSize="15" fill={COPPER}>Four codes, one theme: digits × a power of ten. Only the packaging of the idea changes.</text>
  </Svg>
);

export const PackageLadderDiagram: React.FC = () => (
  <Svg title="SMD package ladder: footprint length drawn to scale with power ratings" h={688}>
    <Title>Bigger footprint, bigger wattage (drawn to scale)</Title>
    {[
      { name: '0402', metric: '1005', mm: '1.0 × 0.5 mm', w: 60, p: '1/16 W · 62.5 mW', c: LINE },
      { name: '0603', metric: '1608', mm: '1.6 × 0.8 mm', w: 96, p: '1/10 W · 100 mW', c: SKY },
      { name: '0805', metric: '2012', mm: '2.0 × 1.25 mm', w: 120, p: '1/8 W · 125 mW', c: GREEN },
      { name: '1206', metric: '3216', mm: '3.2 × 1.6 mm', w: 192, p: '1/4 W · 250 mW', c: COPPER },
      { name: '2512', metric: '6432', mm: '6.3 × 3.2 mm', w: 378, p: '1 W', c: ROSE },
    ].map((r, i) => (
      <g key={i}>
        <text x="118" y={110 + i * 58} textAnchor="end" fontSize="17" fontWeight="700" fill={INK}>{r.name}</text>
        <text x="118" y={132 + i * 58} textAnchor="end" fontSize="15" fill={DIM}>m. {r.metric}</text>
        <rect x="130" y={88 + i * 58} width={r.w} height="30" rx="5" fill={PANEL2} stroke={r.c} strokeWidth="2.5" />
        <rect x="130" y={88 + i * 58} width="12" height="30" fill="#9DB8A8" />
        <rect x={130 + r.w - 12} y={88 + i * 58} width="12" height="30" fill="#9DB8A8" />
        <text x={146 + r.w} y={110 + i * 58} fontSize="15.5" fill={DIM}>{r.mm} · {r.p}</text>
      </g>
    ))}
    <text x="24" y="404" fontSize="15" fill={DIM}>Bar length is the footprint length to one scale: 60 units = 1.0 mm. Height is not to scale.</text>
    <FormulaPanel
      y={424}
      header="FORMULA — PACKAGE POWER LIMIT: P_MAX = (T_J,MAX − T_A) ÷ R_θJA"
      lines={[
        { t: 'Worked line (0805): (125 − 50) ÷ 300 °C/W = 75 ÷ 300 = 0.250 W (250 mW)', b: true },
        { t: 'Standard 0805 rating: 1/8 W (125 mW) — the headline figure; 1/4 W exists only as a high-power variant.', c: DIM },
        { t: 'Heat escapes through the pads: more copper → lower R_θJA → more watts.' },
      ]}
    />
    <text x="24" y="604" fontSize="15" fill={ROSE}>Warning: imperial 0603 (1.6 mm) is NOT metric 0603 (0.6 mm = imperial 0201).</text>
    <text x="24" y="632" fontSize="15" fill={DIM}>0402 / 0201 parts are often unmarked — the value lives on the tape-and-reel label.</text>
    <text x="24" y="660" fontSize="15" fill={COPPER}>Size is a power rating: pick the footprint for the watts, not just for the board space.</text>
  </Svg>
);
