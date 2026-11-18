import React from 'react';

/**
 * Chapter 4 original SVG diagrams — Lessons 1–2 (Resistor roles & construction).
 * PROFESSIONAL SCHEMATIC STANDARD (Knight, 2026-11-17): proper IEC/IEEE
 * symbols, complete labels with the lesson's own numbers only, formula /
 * derivation panels with worked lines taken ONLY from each lesson's text /
 * worked example / circuit diagram / visual captions, in-diagram titles,
 * and the bench-panel palette (panels #0B2016/#10291C, edge #1E4634,
 * ink #E6F2EA, copper #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399).
 * viewBox is 720 wide; label fonts >= 15 keep text readable on phones.
 */
const INK = '#E6F2EA';
const DIM = '#9DB8A8';
const SKY = '#38BDF8';
const COPPER = '#E8A15C';
const COPPER2 = '#CE7F3A';
const GREEN = '#4ADE80';
const EMERALD = '#34D399';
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

const ResH: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <rect x={cx - 32} y={cy - 11} width="64" height="22" fill={PANEL} stroke={INK} strokeWidth="2.5" />
);
const ResV: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <rect x={cx - 11} y={cy - 32} width="22" height="64" fill={PANEL} stroke={INK} strokeWidth="2.5" />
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
    <text x="24" y="412" fontSize="15" fill={DIM}>Every value above is the lesson's own — name the job first, then size the part.</text>
    <text x="24" y="440" fontSize="15" fill={DIM}>A resistor is never "just a resistor": its role decides its value, tolerance and package.</text>
    <text x="24" y="468" fontSize="15" fill={DIM}>Check the role's stress (current, voltage, speed) before trusting the nominal ohms.</text>
  </Svg>
);

/* ---------------- Lesson 1: Two archetypal resistor roles ---------------- */

export const TwoRolesDiagram: React.FC = () => (
  <Svg title="Two archetypal resistor roles: LED current limiting and I2C pull-up" h={724}>
    <Arrow id="ch4a-led" color={COPPER} />
    <Arrow id="ch4a-ledr" color="#FDE68A" />
    <Title>Two jobs resistors do every day</Title>
    {/* LEFT PANEL: LED limiting — a true loop */}
    <rect x="24" y="70" width="330" height="356" rx="12" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="189" y="100" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={SKY}>(A) SERIES CURRENT LIMITING</text>
    <path d="M84 150 H128" stroke={WIRE} strokeWidth="3.5" />
    <ResH cx={160} cy={150} />
    <path d="M192 150 H300" stroke={WIRE} strokeWidth="3.5" />
    <path d="M84 150 V330 H300" stroke={WIRE} strokeWidth="3.5" fill="none" />
    <path d="M110 150 H122" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#ch4a-led)" />
    <text x="52" y="138" fontSize="16" fontWeight="700" fill={COPPER}>+3.3 V</text>
    <text x="52" y="162" fontSize="15" fill={DIM}>rail</text>
    <text x="160" y="128" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R1 = 150 Ω</text>
    <text x="160" y="182" textAnchor="middle" fontSize="15" fill={DIM}>+  drops 0.30 V  −</text>
    {/* LED on the right leg */}
    <path d="M300 150 V196" stroke={WIRE} strokeWidth="3.5" />
    <path d="M282 196 L318 196 L300 228 Z" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
    <path d="M280 234 H320" stroke={INK} strokeWidth="3.5" />
    <path d="M300 234 V330" stroke={WIRE} strokeWidth="3.5" />
    <path d="M314 200 L328 186" stroke="#FDE68A" strokeWidth="2.5" markerEnd="url(#ch4a-ledr)" />
    <path d="M320 212 L334 198" stroke="#FDE68A" strokeWidth="2.5" markerEnd="url(#ch4a-ledr)" />
    <Dot cx={300} cy={150} />
    <text x="246" y="128" fontSize="15" fontWeight="700" fill={COPPER}>TP1</text>
    <text x="246" y="262" fontSize="16" fontWeight="700" fill={INK}>D1 LED</text>
    <text x="246" y="286" fontSize="15" fill={DIM}>V_F = 3.0 V</text>
    <text x="246" y="310" fontSize="15" fill={DIM}>anode up, cathode down</text>
    <Ground x={192} y={330} />
    <text x="218" y="352" fontSize="15" fill={DIM}>GND · 0 V</text>
    <text x="189" y="392" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>I_F = 2.0 mA — set by R1 alone</text>
    <text x="189" y="416" textAnchor="middle" fontSize="15" fill={DIM}>P_R = 0.60 mW · safe in 0402 (62.5 mW)</text>
    {/* RIGHT PANEL: I2C pull-up — two states */}
    <rect x="366" y="70" width="330" height="356" rx="12" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="531" y="100" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={SKY}>(B) OPEN-DRAIN PULL-UP</text>
    <text x="404" y="140" fontSize="16" fontWeight="700" fill={COPPER}>+3.3 V</text>
    <path d="M470 132 V158" stroke={WIRE} strokeWidth="3.5" />
    <ResV cx={470} cy={190} />
    <path d="M470 222 V252" stroke={WIRE} strokeWidth="3.5" />
    <Dot cx={470} cy={252} />
    <path d="M470 252 H652" stroke={WIRE} strokeWidth="3.5" />
    <text x="392" y="184" fontSize="16" fontWeight="700" fill={INK}>R2 = 4.7 kΩ</text>
    <text x="392" y="208" fontSize="15" fill={DIM}>pull-up</text>
    <text x="500" y="240" fontSize="15" fontWeight="700" fill={COPPER}>TP2 · SDA / SCL bus</text>
    <path d="M580 252 V292" stroke={WIRE} strokeWidth="3.5" />
    <rect x="546" y="292" width="68" height="36" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
    <text x="580" y="315" textAnchor="middle" fontSize="15" fill={INK}>MCU FET</text>
    <path d="M580 328 V342" stroke={WIRE} strokeWidth="3.5" />
    <Ground x={580} y={342} />
    <text x="531" y="392" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={GREEN}>FET OFF → R2 pulls bus HIGH (3.3 V)</text>
    <text x="531" y="416" textAnchor="middle" fontSize="15.5" fill={DIM}>FET ON → bus pulled LOW (0 V)</text>
    <FormulaPanel
      y={446}
      header="FORMULA — CURRENT LIMITING: R = (V_SUPPLY − V_F) ÷ I_F"
      lines={[
        { t: 'Worked example: (3.30 − 3.00) ÷ 0.0020 = 0.30 ÷ 0.0020 = 150 Ω (E24)', b: true },
        { t: 'Model line: green LED at 5.0 V, V_F 2.1 V, 15 mA → 193.3 Ω → 191 Ω (nearest E96)', c: DIM },
        { t: 'Pull-up trade-off: 1.0 kΩ burns V²/R = 10.9 mW held LOW; 100 kΩ is slow.' },
      ]}
    />
    <text x="24" y="640" fontSize="15" fill={DIM}>Measure it: red probe on TP1 / TP2, black probe on GND — the node voltage tells the story.</text>
    <text x="24" y="668" fontSize="15" fill={DIM}>Model note: V_F is treated as constant — the lesson's own stated assumption.</text>
    <text x="24" y="696" fontSize="15" fill={COPPER}>No limiting R? The LED takes all the current it can — and dies. No pull-up? The bus floats.</text>
  </Svg>
);

export const RolePickerDiagram: React.FC = () => (
  <Process
    id="ch4a-roles"
    title="Pick the role before you pick the value"
    boxes={[
      { t: 'SET A CURRENT', l1: 'Current limiting', l2: 'LED: 150 Ω → 2.0 mA', c: SKY },
      { t: 'SPLIT A VOLTAGE', l1: 'Voltage divider', l2: 'V_out = V_in · R2/(R1+R2)', c: COPPER },
      { t: 'HOLD A STATE', l1: 'Pull-up / pull-down', l2: 'I2C: 4.7 kΩ to 3.3 V', c: GREEN },
      { t: 'MATCH / SENSE', l1: 'Terminate 50 / 100 Ω', l2: 'Shunt: V = I · R', c: VIOLET },
    ]}
    stripT="Biasing sets the DC operating point of a transistor stage."
    stripL="Termination matches Z₀ (50 Ω or 100 Ω) so reflections die at the line end."
    foot="Six roles in the lesson: limit · divide · hold · bias · terminate · sense."
  />
);

/* ---------------- Lesson 2: Construction ---------------- */

export const MetalFilmCutawayDiagram: React.FC = () => (
  <Svg title="Cutaway of an axial metal-film resistor: ceramic core, NiCr film, laser spiral groove" h={716}>
    <Title>Inside an axial metal-film resistor</Title>
    {/* leads */}
    <path d="M36 210 H124" stroke={DIM} strokeWidth="6" />
    <path d="M596 210 H684" stroke={DIM} strokeWidth="6" />
    {/* end caps */}
    <rect x="124" y="178" width="52" height="64" fill="#33503F" stroke={INK} strokeWidth="2.5" />
    <rect x="544" y="178" width="52" height="64" fill="#33503F" stroke={INK} strokeWidth="2.5" />
    {/* ceramic core */}
    <rect x="176" y="186" width="368" height="48" fill="#5B2C14" stroke={INK} strokeWidth="2" />
    {/* film with helical groove */}
    {Array.from({ length: 12 }).map((_, i) => (
      <line key={i} x1={200 + i * 28} y1="186" x2={186 + i * 28} y2="234" stroke={SKY} strokeWidth="7" opacity="0.9" />
    ))}
    <rect x="176" y="186" width="368" height="48" fill="none" stroke={INK} strokeWidth="2" />
    {/* epoxy coat outline */}
    <rect x="116" y="166" width="488" height="88" rx="16" fill="none" stroke={COPPER} strokeWidth="2.5" strokeDasharray="8 5" />
    {/* current path arrow */}
    <path d="M52 258 H668" stroke={COPPER} strokeWidth="3" markerEnd="url(#ch4a-cut)" />
    <Arrow id="ch4a-cut" color={COPPER} />
    <text x="360" y="284" textAnchor="middle" fontSize="15" fill={COPPER}>current path: lead → end cap → NiCr film (the spiral) → end cap → lead</text>
    {/* labels with leader lines */}
    <path d="M80 204 V130" stroke={LINE} strokeWidth="1.5" />
    <text x="80" y="116" textAnchor="middle" fontSize="16" fill={INK}>copper lead</text>
    <path d="M150 178 V138" stroke={LINE} strokeWidth="1.5" />
    <text x="150" y="124" textAnchor="middle" fontSize="16" fill={INK}>end cap</text>
    <path d="M360 166 V96" stroke={LINE} strokeWidth="1.5" />
    <text x="360" y="82" textAnchor="middle" fontSize="16" fill={COPPER}>protective epoxy coat (dashed)</text>
    <path d="M262 234 V318" stroke={LINE} strokeWidth="1.5" />
    <text x="262" y="342" textAnchor="middle" fontSize="16" fill={SKY}>NiCr film + laser helical groove</text>
    <text x="262" y="366" textAnchor="middle" fontSize="15" fill={DIM}>longer L, thinner A → higher R</text>
    <path d="M508 234 V318" stroke={LINE} strokeWidth="1.5" />
    <text x="508" y="342" textAnchor="middle" fontSize="16" fill={INK}>alumina ceramic core</text>
    <text x="508" y="366" textAnchor="middle" fontSize="15" fill={DIM}>insulator + heat spreader</text>
    <rect x="24" y="392" width="672" height="58" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="360" y="418" textAnchor="middle" fontSize="16" fill={INK}>Metal film from the lesson: ±0.1 % to ±1 % tolerance · TCR ±25 to ±50 ppm/°C</text>
    <text x="360" y="442" textAnchor="middle" fontSize="15" fill={DIM}>Compare: carbon composition ±10 %, TCR ≈ ±1000 ppm/°C (sign varies) — rugged, but drifty and noisy.</text>
    <FormulaPanel
      y={470}
      header="FORMULA — TCR DRIFT: ΔR = R₀ × (TCR ÷ 10⁶) × ΔT"
      lines={[
        { t: 'Model: 10.0 kΩ, +50 ppm/°C, ΔT +50 °C → ΔR = +25.0 Ω → 10,025 Ω (+0.25 %)', b: true },
        { t: 'Worked example (100 kΩ, ΔT 40 °C): thick film ±100 ppm/°C → ΔR = 400 Ω', c: DIM },
        { t: 'Same job, thin film ±5 ppm/°C → ΔR = 20 Ω (0.02 %) — 20× more stable.' },
      ]}
    />
    <text x="24" y="632" fontSize="15" fill={DIM}>Simplified longitudinal section — groove pitch and film thickness are not to scale (§12).</text>
    <text x="24" y="660" fontSize="15" fill={DIM}>The film is sub-micron NiCr sputtered on the core; the laser trim sets the exact value.</text>
    <text x="24" y="688" fontSize="15" fill={COPPER}>One construction, many values: trimming — not a new material — makes each resistance.</text>
  </Svg>
);

export const LaserTrimDiagram: React.FC = () => (
  <Process
    id="ch4a-trim"
    title="From raw film to exact value: laser trimming"
    boxes={[
      { t: '1 · SPUTTER', l1: 'NiCr film coats', l2: 'the ceramic rod', c: SKY },
      { t: '2 · MEASURE', l1: 'Film starts LOW:', l2: 'a wide, short path', c: COPPER },
      { t: '3 · LASER TRIM', l1: 'Spiral cut narrows', l2: 'the path — R climbs', c: ROSE },
      { t: '4 · COAT + MARK', l1: 'Epoxy coat, then', l2: 'colour bands print', c: GREEN },
    ]}
    stripT="Trimming only ever RAISES resistance — so every film starts low."
    stripL="The meter watches R climb and stops the laser at the exact target (±0.1 %)."
    foot="That is how one film line makes any value the catalogue needs."
  />
);
