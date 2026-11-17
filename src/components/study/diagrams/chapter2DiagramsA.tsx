import React from 'react';

/**
 * Chapter 2 original SVG diagrams — Lessons 1–4.
 * PROFESSIONAL SCHEMATIC STANDARD (Knight, 2026-11-17): proper IEC/IEEE
 * symbols, complete labels with the lesson's own numbers only, formula
 * panels with worked lines from each lesson's mathematical model /
 * worked example / circuit diagram / captions, in-diagram titles, and
 * the bench-panel palette (panels #0B2016/#10291C, edge #1E4634,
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
const AMBER = '#E8A15C';
const PANEL = '#0B2016';
const PANEL2 = '#10291C';
const EDGE = '#1E4634';
const LINE = '#54755F';
const WIRE = '#B9D6C6';
const DARK = '#071410';

const Svg: React.FC<{ title: string; h?: number; children: React.ReactNode }> = ({ title, h = 540, children }) => (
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

/* ---------------- Lesson 1: Charge as a circuit quantity ---------------- */

export const ChargeAccumulationDiagram: React.FC = () => (
  <Svg title="Charge accumulating on capacitor plates" h={608}>
    <Arrow id="a2-l1d" color={COPPER} />
    <Title>Charge accumulation — the lesson circuit, drawn properly</Title>
    {/* circuit: source + switch + parallel R_load / C_store, from the lesson schematic */}
    <path d="M70 120 H610 V330 H70 Z" stroke={WIRE} strokeWidth="3.5" fill="none" />
    {/* battery symbol, left leg */}
    <rect x="42" y="196" width="56" height="7" fill={INK} />
    <rect x="54" y="211" width="32" height="12" fill={INK} />
    <text x="26" y="200" fontSize="20" fontWeight="700" fill={ROSE}>+</text>
    <text x="28" y="248" fontSize="20" fontWeight="700" fill={SKY}>−</text>
    <text x="112" y="182" fontSize="16" fill={COPPER}>DC source +3.3 V</text>
    <text x="112" y="204" fontSize="15" fill={DIM}>(lesson schematic)</text>
    {/* switch S1 on top wire */}
    <path d="M268 120 L322 92" stroke={WIRE} strokeWidth="3.5" />
    <circle cx="262" cy="120" r="5.5" fill={INK} /><circle cx="330" cy="120" r="5.5" fill={INK} />
    <text x="296" y="80" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>S1</text>
    <path d="M120 120 H210" stroke={COPPER} strokeWidth="4" markerEnd="url(#a2-l1d)" />
    <text x="165" y="102" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>i(t) = dq/dt</text>
    {/* parallel branches on right leg */}
    <path d="M610 120 V170" stroke={WIRE} strokeWidth="3.5" />
    <circle cx="610" cy="182" r="5.5" fill={INK} />
    <text x="610" y="160" textAnchor="end" fontSize="15" fill={DIM}>TP1 · top node</text>
    {/* R_load branch */}
    <path d="M610 182 H520" stroke={WIRE} strokeWidth="3" />
    <path d="M520 182 V196 l-11 10 l22 12 l-22 12 l22 12 l-11 10 V262" stroke={COPPER} strokeWidth="3" fill="none" />
    <path d="M520 262 V330" stroke={WIRE} strokeWidth="3" />
    <text x="470" y="216" textAnchor="end" fontSize="16" fontWeight="700" fill={COPPER}>R_load 1 kΩ</text>
    <text x="470" y="240" textAnchor="end" fontSize="15" fill={DIM}>passes charge through</text>
    {/* C_store branch */}
    <path d="M610 182 H664 V214" stroke={WIRE} strokeWidth="3" />
    <path d="M640 214 H688 M640 230 H688" stroke={SKY} strokeWidth="4" />
    <path d="M664 230 V330" stroke={WIRE} strokeWidth="3" />
    <text x="664" y="196" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>C_store 100 µF</text>
    <text x="664" y="282" textAnchor="middle" fontSize="15" fill={ROSE}>−Q plate</text>
    <text x="600" y="222" fontSize="15" fill={SKY}>+Q</text>
    {/* ground on return */}
    <Ground x={340} y={330} />
    <text x="366" y="356" fontSize="15" fill={DIM}>GND · 0 V</text>
    <text x="70" y="392" fontSize="16" fill={INK}>Every electron landing on the −Q plate leaves one + charge on the +Q plate.</text>
    <text x="70" y="416" fontSize="16" fontWeight="700" fill={GREEN}>Net charge of the pair stays zero — charge is separated, never created.</text>
    <text x="70" y="440" fontSize="15" fill={DIM}>1 coulomb = 6.24 × 10¹⁸ electrons · resistors accumulate nothing: I_in = I_out.</text>
    <FormulaPanel
      y={456}
      header="FORMULA — CHARGE FROM CURRENT, AND FROM COUNTING"
      lines={[
        { t: 'Q = I · t        Q = n · e   (e = 1.602 × 10⁻¹⁹ C)', b: true },
        { t: 'Model: Q = 2.0 A × 15 s = 30.0 C', c: DIM },
        { t: 'Model: n = 5.0 × 10¹⁵ deficit → Q = +8.01 × 10⁻⁴ C (+0.801 mC)', c: DIM },
      ]}
    />
    <text x="24" y="596" fontSize="15" fill={DIM}>Idealised teaching circuit — the lesson schematic redrawn with standard symbols.</text>
  </Svg>
);

export const ChargeCountingDiagram: React.FC = () => (
  <Svg title="Counting charge through a counting plane" h={520}>
    <Arrow id="a2-l1p" color={SKY} />
    <Title>Counting coulombs — charge is what crosses the plane</Title>
    <rect x="60" y="150" width="600" height="90" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <line x1="400" y1="120" x2="400" y2="270" stroke={AMBER} strokeWidth="4" strokeDasharray="10 7" />
    <text x="400" y="100" textAnchor="middle" fontSize="19" fontWeight="700" fill={AMBER}>COUNTING PLANE</text>
    {[110, 180, 250, 320].map((x, i) => (
      <g key={i}>
        <circle cx={x} cy={195} r="17" fill={ROSE} />
        <text x={x} y={202} textAnchor="middle" fontSize="16" fontWeight="700" fill={DARK}>e−</text>
      </g>
    ))}
    {[470, 540].map((x, i) => (
      <g key={i}>
        <circle cx={x} cy={195} r="17" fill={GREEN} />
        <text x={x} y={202} textAnchor="middle" fontSize="16" fontWeight="700" fill={DARK}>✓</text>
      </g>
    ))}
    <path d="M90 195 H640" stroke={SKY} strokeWidth="3.5" markerEnd="url(#a2-l1p)" opacity="0.65" />
    <text x="360" y="300" textAnchor="middle" fontSize="18" fill={INK}>Count what crosses the plane — that count IS the transferred charge.</text>
    <text x="360" y="330" textAnchor="middle" fontSize="16" fill={DIM}>Step 1: fix a plane · Step 2: count crossings · Step 3: multiply by time-rate.</text>
    <FormulaPanel
      y={352}
      header="FORMULA — CHARGE TRANSFERRED (LESSON CAPTION EXAMPLE)"
      lines={[
        { t: 'ΔQ = I × Δt = 2 A × 3 s = 6 C', b: true },
        { t: 'Battery worked example: 1.20 Ah × 3600 s/h = 4320 C stored', c: DIM },
      ]}
    />
  </Svg>
);

/* ---------------- Lesson 2: Electric current ---------------- */

export const CurrentCrossSectionDiagram: React.FC = () => (
  <Svg title="Current as charge per second through a cross-section" h={560}>
    <Arrow id="a2-l2d" color={SKY} />
    <Title>Current is a rate — charge per second past a section</Title>
    <rect x="60" y="140" width="600" height="110" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <line x1="360" y1="105" x2="360" y2="285" stroke={AMBER} strokeWidth="4" strokeDasharray="10 7" />
    <text x="360" y="85" textAnchor="middle" fontSize="19" fontWeight="700" fill={AMBER}>CROSS-SECTION</text>
    {[120, 190, 260].map((x, i) => (
      <g key={i}>
        <circle cx={x} cy={195} r="17" fill={ROSE} />
        <text x={x} y={202} textAnchor="middle" fontSize="16" fontWeight="700" fill={DARK}>e−</text>
      </g>
    ))}
    {[430, 500, 570].map((x, i) => (
      <g key={i}>
        <circle cx={x} cy={195} r="17" fill={ROSE} />
        <text x={x} y={202} textAnchor="middle" fontSize="16" fontWeight="700" fill={DARK}>e−</text>
      </g>
    ))}
    <path d="M85 195 H635" stroke={SKY} strokeWidth="3.5" markerEnd="url(#a2-l2d)" opacity="0.6" />
    <text x="360" y="316" textAnchor="middle" fontSize="18" fill={INK}>Caption example: 0.5 C crosses in 0.25 s</text>
    <FormulaPanel
      y={340}
      header="FORMULA — AVERAGE AND INSTANTANEOUS CURRENT"
      lines={[
        { t: 'I = ΔQ / Δt = 0.5 C / 0.25 s = 2 A   ·   model: 15.0 C / 5.0 s = 3.00 A', b: true },
        { t: 'Instantaneous: i(t) = dQ/dt — model Q(t) = 4t² + 2t mC → i(3 s) = 26.0 mA', c: DIM },
        { t: 'Worked example: i(t) = 300·e⁻²⁰ᵗ mA → i(0) = 300 mA, i(50 ms) = 110.4 mA', c: DIM },
      ]}
    />
    <text x="24" y="548" fontSize="15" fill={DIM}>The ampere is defined by flow rate, not by how much charge exists.</text>
  </Svg>
);

export const CurrentDirectionsDiagram: React.FC = () => (
  <Svg title="Conventional current versus electron flow in one loop" h={540}>
    <Arrow id="a2-l2p-sky" color={SKY} />
    <Arrow id="a2-l2p-rose" color={ROSE} />
    <Title>One loop, two descriptions — conventional vs electron flow</Title>
    <path d="M150 120 H570 V310 H150 Z" stroke={WIRE} strokeWidth="3.5" fill="none" />
    {/* battery symbol left leg */}
    <rect x="122" y="196" width="56" height="7" fill={INK} />
    <rect x="134" y="211" width="32" height="12" fill={INK} />
    <text x="96" y="200" fontSize="20" fontWeight="700" fill={ROSE}>+</text>
    <text x="98" y="248" fontSize="20" fontWeight="700" fill={SKY}>−</text>
    <text x="150" y="262" textAnchor="middle" fontSize="15" fill={DIM}>source</text>
    {/* resistor zigzag right leg */}
    <path d="M570 168 l14 13 l-28 13 l28 13 l-28 13 l28 13 l-14 12" stroke={COPPER} strokeWidth="3.5" fill="none" />
    <text x="640" y="182" fontSize="16" fontWeight="700" fill={COPPER}>R</text>
    <text x="640" y="204" fontSize="15" fill={DIM}>load</text>
    {[[150, 120], [570, 120], [570, 310], [150, 310]].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r="5.5" fill={INK} />
    ))}
    <path d="M250 120 H470" stroke={SKY} strokeWidth="5" markerEnd="url(#a2-l2p-sky)" />
    <text x="360" y="98" textAnchor="middle" fontSize="18" fontWeight="700" fill={SKY}>CONVENTIONAL I — out of +, clockwise</text>
    <path d="M470 310 H250" stroke={ROSE} strokeWidth="5" markerEnd="url(#a2-l2p-rose)" />
    <text x="360" y="348" textAnchor="middle" fontSize="18" fontWeight="700" fill={ROSE}>ELECTRON FLOW e− — out of −, counter-clockwise</text>
    <rect x="24" y="380" width="672" height="82" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="44" y="412" fontSize="16" fill={INK}>Load dissipates P = I²·R (lesson schematic) — identical in both descriptions.</text>
    <text x="44" y="438" fontSize="16" fill={DIM}>Engineering uses conventional current everywhere; every calculation agrees.</text>
    <text x="24" y="500" fontSize="15" fill={DIM}>Idealised loop model — wire resistance neglected, as in the lesson schematic.</text>
  </Svg>
);

/* ---------------- Lesson 3: Drift and signal propagation ---------------- */

export const TwoSpeedsDiagram: React.FC = () => (
  <Svg title="The two speeds in a wire: drift versus signal" h={580}>
    <Arrow id="a2-l3d" color={SKY} />
    <Title>Two speeds in one wire — the headlamp example (2.50 m)</Title>
    <text x="24" y="86" fontSize="18" fontWeight="700" fill={SKY}>ELECTRIC FIELD (the signal) — AWG 18 wire, I = 4.50 A</text>
    <rect x="24" y="100" width="672" height="56" rx="10" fill={PANEL} stroke={SKY} strokeWidth="2" />
    <path d="M44 128 H640" stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l3d)" />
    <text x="696" y="182" textAnchor="end" fontSize="16" fill={SKY}>v_p = 1.73 × 10⁸ m/s → 2.50 m in 14.4 ns</text>
    <text x="24" y="226" fontSize="18" fontWeight="700" fill={ROSE}>EACH ELECTRON (the drift)</text>
    <rect x="24" y="240" width="672" height="56" rx="10" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <circle cx="70" cy="268" r="14" fill={ROSE} />
    <text x="70" y="275" textAnchor="middle" fontSize="15" fontWeight="700" fill={DARK}>e−</text>
    <path d="M90 268 H130" stroke={ROSE} strokeWidth="4" markerEnd="url(#a2-l3d)" />
    <text x="696" y="322" textAnchor="end" fontSize="16" fill={ROSE}>v_d = 0.402 mm/s → 2.50 m in ≈ 1.73 hours</text>
    <rect x="24" y="344" width="672" height="58" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="44" y="368" fontSize="16" fill={GREEN}>The lamp lights at the SIGNAL speed — electrons everywhere start drifting at once.</text>
    <text x="44" y="392" fontSize="16" fill={DIM}>Wire: d = 1.024 mm, A = 8.23 × 10⁻⁷ m², PVC insulation ε_r = 3.0 (worked example).</text>
    <FormulaPanel
      y={418}
      header="FORMULA — DRIFT AND SIGNAL SPEEDS"
      lines={[
        { t: 'v_d = I / (n·e·A)   ·   v_p = c / √ε_r', b: true },
        { t: 'Model: I = 2.0 A, A = 1 mm² → v_d = 1.47 × 10⁻⁴ m/s (0.147 mm/s)', c: DIM },
        { t: 'Model: ε_r = 4.0 (PCB) → v_p = 1.50 × 10⁸ m/s (15 cm/ns)', c: DIM },
      ]}
    />
  </Svg>
);

export const SwitchSequenceDiagram: React.FC = () => (
  <Svg title="Three snapshots when a switch closes" h={540}>
    <Arrow id="a2-l3p" color={SKY} />
    <Title>Switch closes — three snapshots in sequence</Title>
    <text x="24" y="86" fontSize="18" fontWeight="700" fill={DIM}>1 · SWITCH OPEN</text>
    <rect x="24" y="100" width="672" height="52" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    {[90, 170, 250, 330].map((x, i) => (
      <g key={i}>
        <circle cx={x} cy={126} r="12" fill={ROSE} />
        <text x={x} y={132} textAnchor="middle" fontSize="13" fontWeight="700" fill={DARK}>e−</text>
      </g>
    ))}
    <text x="696" y="132" textAnchor="end" fontSize="16" fill={DIM}>jiggle randomly · no net flow</text>
    <text x="24" y="196" fontSize="18" fontWeight="700" fill={SKY}>2 · SWITCH CLOSES — FIELD RACES ALONG THE WIRE</text>
    <rect x="24" y="210" width="672" height="52" fill={PANEL} stroke={SKY} strokeWidth="2" />
    <path d="M40 236 H470" stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l3p)" />
    <text x="696" y="242" textAnchor="end" fontSize="16" fill={SKY}>wavefront ≈ 15 cm/ns (lesson schematic)</text>
    <text x="24" y="306" fontSize="18" fontWeight="700" fill={GREEN}>3 · A MOMENT LATER — EVERY ELECTRON DRIFTS, SLOWLY</text>
    <rect x="24" y="320" width="672" height="52" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    {[90, 170, 250, 330].map((x, i) => (
      <g key={i}>
        <circle cx={x} cy={346} r="12" fill={ROSE} />
        <text x={x} y={352} textAnchor="middle" fontSize="13" fontWeight="700" fill={DARK}>e−</text>
        <path d={`M${x + 16} 346 H${x + 34}`} stroke={GREEN} strokeWidth="3.5" markerEnd="url(#a2-l3p)" />
      </g>
    ))}
    <text x="696" y="352" textAnchor="end" fontSize="16" fill={GREEN}>all drift together · 0.402 mm/s</text>
    <rect x="24" y="396" width="672" height="56" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="360" y="430" textAnchor="middle" fontSize="16" fill={INK}>The field is the starting gun; the electrons are the runners.</text>
    <text x="24" y="486" fontSize="15" fill={DIM}>Sequence: open → field sweeps → simultaneous drift. Signal reaches a 2.50 m load in 14.4 ns.</text>
  </Svg>
);

/* ---------------- Lesson 4: Current density ---------------- */

export const CurrentDensityDiagram: React.FC = () => (
  <Svg title="Same current, different density: wide versus narrow conductor" h={580}>
    <Arrow id="a2-l4d" color={SKY} />
    <Title>Same current, four times the density at the neck</Title>
    <path d="M40 110 H290 V210 H40 Z" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <path d="M290 135 H460 V185 H290 Z" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <path d="M460 110 H680 V210 H460 Z" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    {[130, 160, 190].map((y, i) => (
      <path key={i} d={`M60 ${y} H265`} stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l4d)" opacity="0.8" />
    ))}
    {[144, 160, 176].map((y, i) => (
      <path key={i} d={`M305 ${y} H445`} stroke={ROSE} strokeWidth="4.5" markerEnd="url(#a2-l4d)" />
    ))}
    {[130, 160, 190].map((y, i) => (
      <path key={i} d={`M485 ${y} H655`} stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l4d)" opacity="0.8" />
    ))}
    <text x="165" y="92" textAnchor="middle" fontSize="17" fill={SKY}>A = 4 mm²</text>
    <text x="375" y="92" textAnchor="middle" fontSize="17" fontWeight="700" fill={ROSE}>A = 1 mm² · neck</text>
    <text x="570" y="92" textAnchor="middle" fontSize="17" fill={SKY}>A = 4 mm²</text>
    <text x="165" y="252" textAnchor="middle" fontSize="18" fill={INK}>J = I/A = 2/4</text>
    <text x="165" y="278" textAnchor="middle" fontSize="18" fontWeight="700" fill={SKY}>= 0.5 A/mm²</text>
    <text x="375" y="252" textAnchor="middle" fontSize="18" fill={INK}>J = I/A = 2/1</text>
    <text x="375" y="278" textAnchor="middle" fontSize="18" fontWeight="700" fill={ROSE}>= 2 A/mm²</text>
    <text x="570" y="252" textAnchor="middle" fontSize="18" fill={INK}>J falls again</text>
    <text x="570" y="278" textAnchor="middle" fontSize="18" fontWeight="700" fill={SKY}>= 0.5 A/mm²</text>
    <text x="360" y="322" textAnchor="middle" fontSize="16" fill={COPPER}>Current is the same 2 A everywhere (caption example) — density quadruples at the neck.</text>
    <FormulaPanel
      y={340}
      header="FORMULA — CURRENT DENSITY (LESSON MODELS)"
      lines={[
        { t: 'J = I / A   ·   J = σ · E = E / ρ  (point-form Ohm\u2019s law)', b: true },
        { t: 'Model: I = 15.0 A, A = 2.5 mm² → J = 6.00 A/mm²', c: DIM },
        { t: 'Model: E = 0.05 V/m, σ = 5.96 × 10⁷ S/m → J = 2.98 A/mm²', c: DIM },
      ]}
    />
    <text x="24" y="520" fontSize="15" fill={DIM}>How to read: arrow crowding shows density — same arrows, smaller area, higher J.</text>
  </Svg>
);

export const TraceHeatingDiagram: React.FC = () => (
  <Svg title="Why a narrow PCB trace runs hottest" h={560}>
    <Title>Why a narrow PCB trace runs hottest — the 6 A rail</Title>
    <path d="M24 140 H270 L320 175 H400 L450 140 H696 V240 H450 L400 205 H320 L270 240 H24 Z" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <rect x="320" y="175" width="80" height="30" fill={ROSE} opacity="0.85" />
    <rect x="290" y="165" width="30" height="50" fill={COPPER} opacity="0.55" />
    <rect x="400" y="165" width="30" height="50" fill={COPPER} opacity="0.55" />
    <text x="360" y="122" textAnchor="middle" fontSize="18" fontWeight="700" fill={ROSE}>NECK W = 0.50 mm — hottest spot</text>
    <text x="140" y="122" textAnchor="middle" fontSize="16" fill={DIM}>wide trace: cool</text>
    <text x="580" y="122" textAnchor="middle" fontSize="16" fill={DIM}>wide trace: cool</text>
    <text x="44" y="292" fontSize="17" fill={INK}>1 · Same current I = 6.00 A is forced through every section (worked example)</text>
    <text x="44" y="324" fontSize="17" fill={INK}>2 · At the neck A = 0.50 mm × 0.035 mm = 0.0175 mm², so J is highest there</text>
    <text x="44" y="356" fontSize="17" fill={INK}>3 · Heating per volume goes as J² — the neck heats first and most</text>
    <text x="44" y="388" fontSize="17" fill={INK}>Design width for J_max = 30.0 A/mm²: W_min = 5.71 mm (225 mils)</text>
    <FormulaPanel
      y={408}
      header="FORMULA — DENSITY AT THE NECK"
      lines={[
        { t: 'J_neck = I / A_neck = 6.00 / 0.0175 = 343 A/mm² — dangerous overload', b: true },
        { t: 'Field in the copper there: E = J · ρ = 5.90 V/m  (ρ = 1.72 × 10⁻⁸ Ω·m)', c: DIM },
      ]}
    />
    <text x="24" y="548" fontSize="15" fill={COPPER}>A deliberate neck is a fuse; an accidental one is a failure waiting to happen.</text>
  </Svg>
);
