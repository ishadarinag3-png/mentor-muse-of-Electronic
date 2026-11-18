import React from 'react';

/**
 * Syllabus Folders 22–26 — original SVG diagrams for the five syllabus-only
 * lessons (TVS selection, MLCC DC-bias loss, GaN 2DEG, power tree, probe
 * grounding), drawn to the same professional standard as
 * syllabusDiagramsF17to21: proper symbols / block diagrams, formula panels
 * with ONLY each lesson's own values, in-diagram titles, bench-panel palette
 * (#0B2016/#10291C panels, #1E4634 edge, #E6F2EA ink, copper #E8A15C/#CE7F3A,
 * PCB green #4ADE80/#34D399, sky #38BDF8, wire #B9D6C6). viewBox is 720 wide;
 * label fonts >= 15 keep text readable on phones. Three lessons carry a real
 * Commons photo as INTRO (TVS Transils, an MLCC macro, a 10x probe with its
 * alligator lead); GaN layer physics and the power tree are drawn because no
 * photo can show a 2DEG sheet or a distribution architecture.
 */
const INK = '#E6F2EA';
const DIM = '#9DB8A8';
const SKY = '#38BDF8';
const COPPER = '#E8A15C';
const COPPER2 = '#CE7F3A';
const GREEN = '#4ADE80';
const MINT = '#34D399';
const PANEL = '#0B2016';
const PANEL2 = '#10291C';
const EDGE = '#1E4634';
const LINE = '#54755F';
const WIRE = '#B9D6C6';
const DARK = '#071410';
const RED = '#F87171';

const Svg: React.FC<{ title: string; h?: number; children: React.ReactNode }> = ({ title, h = 560, children }) => (
  <svg viewBox={`0 0 720 ${h}`} className="w-full h-auto" role="img" aria-label={title}>
    <title>{title}</title>
    {children}
  </svg>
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

const Gnd: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g stroke={DIM} strokeWidth="2.5">
    <path d={`M${x - 16} ${y} H${x + 16}`} />
    <path d={`M${x - 10} ${y + 7} H${x + 10}`} />
    <path d={`M${x - 4} ${y + 14} H${x + 4}`} />
  </g>
);

/* ============ Folder 22: TVS protected pin, primary ============ */

export const TvsClampDiagram: React.FC = () => (
  <Svg title="TVS protection of a 3.3 volt microcontroller GPIO pin: the PESD3V3L1BA bidirectional TVS (pins K1/K2 — it fits either way round) sits at Node X directly at the connector, one pin to the signal line and the other on the widest trace straight to chassis ground, before the 100 ohm series resistor to the MCU pin; an ESD strike of 2,000 to 8,000 volts in 1 nanosecond at the pin is avalanched to ground in under a nanosecond so the protected node is clamped at the part's clamping voltage, V_CL about 8 volts at a 1 amp pulse and rising with pulse current, while in normal 3.3 volt operation the TVS is off with leakage under 1 microamp; the formula panel shows V peak equals V br plus I pp times R dyn plus L trace times di dt, and that 5 nanohenries at 30 amps per nanosecond alone induces 150 volts across a careless ground trace" h={566}>
    <Title>The TVS spillway: idle at 3.3 V, clamps at V_CL (≈8 V @ 1 A)</Title>
    <rect x="24" y="70" width="672" height="266" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="40" y="98" fontSize="15.5" fontWeight="700" fill={COPPER}>THE BUILD-IT CIRCUIT — 3.3 V GPIO PIN (PESD3V3L1BA)</text>
    <text x="40" y="126" fontSize="15.5" fontWeight="700" fill={RED}>ESD at pin: 2,000–8,000 V / 1 ns</text>
    <text x="688" y="126" textAnchor="end" fontSize="15.5" fill={GREEN}>normal 3.3 V · leakage {'<'} 1 µA</text>
    {/* main wire */}
    <path d="M156 180 H564" stroke={WIRE} strokeWidth="3" />
    <rect x="32" y="150" width="124" height="60" rx="8" fill={PANEL2} stroke={SKY} strokeWidth="2.5" />
    <text x="94" y="176" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={SKY}>CONNECTOR</text>
    <text x="94" y="198" textAnchor="middle" fontSize="15" fill={DIM}>outside world</text>
    <rect x="564" y="150" width="124" height="60" rx="8" fill={PANEL2} stroke={GREEN} strokeWidth="2.5" />
    <text x="626" y="176" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={GREEN}>MCU GPIO</text>
    <text x="626" y="198" textAnchor="middle" fontSize="15" fill={DIM}>3.3 V logic</text>
    {/* series resistor on the wire */}
    <rect x="404" y="164" width="104" height="32" rx="6" fill={PANEL2} stroke={COPPER} strokeWidth="2.5" />
    <text x="456" y="186" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={COPPER}>100 Ω</text>
    <text x="456" y="156" textAnchor="middle" fontSize="15" fill={DIM}>series R</text>
    {/* Node X + TVS branch */}
    <Dot cx={300} cy={180} />
    <text x="300" y="156" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK}>Node X</text>
    <path d="M300 180 V252" stroke={WIRE} strokeWidth="3" />
    <path d="M276 260 H324" stroke={SKY} strokeWidth="4" />
    <polygon points="300,260 278,296 322,296" fill={PANEL2} stroke={SKY} strokeWidth="2.5" />
    <path d="M300 296 V304" stroke={WIRE} strokeWidth="3" />
    <Gnd x={300} y={304} />
    <text x="262" y="252" textAnchor="end" fontSize="15.5" fontWeight="700" fill={COPPER}>TVS · PESD3V3L1BA</text>
    <text x="262" y="276" textAnchor="end" fontSize="15" fill={DIM}>bidirectional (K1/K2)</text>
    <text x="262" y="300" textAnchor="end" fontSize="15" fill={DIM}>one pin to signal line</text>
    <text x="338" y="276" fontSize="15" fill={DIM}>other pin → widest trace</text>
    <text x="338" y="300" fontSize="15" fill={DIM}>straight to chassis GND</text>
    <FormulaPanel
      y={360}
      header="WHAT THE CHIP ACTUALLY SEES (Measure It + Go Deeper)"
      lines={[
        { t: 'Connector pin (Ch 1): spike > 50 V — the unprotected world.', b: true },
        { t: 'Protected node (Ch 2): clamped at V_CL — 8 V max @ 1 A, 26 V max @ 18 A for this part. Volts above V_CL = layout inductance.', c: DIM },
        { t: 'V_peak = V_br + I_pp·R_dyn + L_trace·(di/dt) — the trace term is not small:', c: DIM },
        { t: 'L = 5 nH × di/dt = 30 A / 1 ns → 150 V across a careless ground trace!', c: RED },
      ]}
    />
    <text x="24" y="532" fontSize="15.5" fill={INK}>Place the TVS directly at the connector — lead inductance defeats fast clamping.</text>
    <text x="24" y="556" fontSize="15" fill={DIM}>Gate oxides rupture at 10–20 V: what the pin sees is V_CL plus the trace term — this part alone reaches 26 V max at an 18 A pulse.</text>
  </Svg>
);

/* ============ Folder 22: TVS thresholds + capacitance trap, process ============ */

export const TvsThresholdDiagram: React.FC = () => (
  <Svg title="The three TVS selection thresholds on one voltage axis: below the reverse standoff voltage Vrwm, which must exceed the maximum working voltage, the TVS is off with leakage under 1 microamp; at the breakdown voltage Vbr, specified at 1 milliamp, avalanche starts across a field of about 300 kilovolts per centimetre; at the peak pulse current Ipp the device clamps at Vc — 8 volts max at 1 amp for this lesson's PESD3V3L1BA, rising to 26 volts max at 18 amps — against the 10 to 20 volt region where CMOS gate oxides rupture; the panel below warns that junction capacitance loads high-speed lines, 50 picofarads causing packet loss on 480 megabit USB 2.0, fixed by a low-capacitance array such as the USBLC6-2SC6 at 2.5 picofarads typical and 3.5 picofarads maximum, which is not under 0.5 picofarads" h={530}>
    <Title>Three voltages decide every TVS choice</Title>
    <text x="24" y="84" fontSize="15.5" fill={INK}>Selection is three thresholds on one axis — plus one capacitance budget.</text>
    <text x="24" y="108" fontSize="15.5" fill={INK}>Vrwm must clear the working rail; Vc is what the chip must survive.</text>
    {/* axis */}
    <path d="M60 226 H690" stroke={LINE} strokeWidth="2.5" />
    <rect x="600" y="196" width="90" height="60" fill={RED} opacity="0.16" />
    {[
      { x: 90, c: GREEN, l1: '3.3 V', l2: 'working rail', up: true },
      { x: 250, c: COPPER, l1: 'Vrwm', l2: 'standoff', up: false },
      { x: 400, c: COPPER, l1: 'Vbr', l2: '@ 1 mA', up: true },
      { x: 530, c: GREEN, l1: 'Vc', l2: 'clamp @ Ipp', up: false },
    ].map((t, k) => (
      <g key={k}>
        <path d={`M${t.x} 210 V242`} stroke={t.c} strokeWidth="3.5" />
        <text x={t.x} y={t.up ? 168 : 196} textAnchor="middle" fontSize="16" fontWeight="700" fill={t.c}>{t.l1}</text>
        <text x={t.x} y={t.up ? 190 : 218} textAnchor="middle" fontSize="15" fill={DIM}>{t.l2}</text>
        <path d={`M${t.x} ${t.up ? 196 : 226} V${t.up ? 210 : 226}`} stroke={t.c} strokeWidth="1.5" />
      </g>
    ))}
    <text x="645" y="168" textAnchor="middle" fontSize="15" fontWeight="700" fill={RED}>10–20 V</text>
    <text x="645" y="190" textAnchor="middle" fontSize="15" fill={RED}>CMOS damage</text>
    <text x="60" y="272" fontSize="15" fill={DIM}>0 V</text>
    {/* three state boxes */}
    {[
      { x: 24, c: GREEN, h: 'BELOW Vrwm', l1: 'TVS off', l2: 'leakage < 1 µA' },
      { x: 252, c: COPPER, h: 'AT Vbr (1 mA)', l1: 'avalanche starts', l2: 'field ≈ 300 kV/cm' },
      { x: 480, c: GREEN, h: 'AT Ipp', l1: 'clamped at Vc', l2: "this part: 8 V @ 1 A" },
    ].map((b, k) => (
      <g key={k}>
        <rect x={b.x} y="292" width="216" height="92" rx="10" fill={PANEL} stroke={b.c} strokeWidth="2" />
        <text x={b.x + 16} y="320" fontSize="15.5" fontWeight="700" fill={b.c}>{b.h}</text>
        <text x={b.x + 16} y="346" fontSize="15.5" fill={INK}>{b.l1}</text>
        <text x={b.x + 16} y="370" fontSize="15" fill={DIM}>{b.l2}</text>
      </g>
    ))}
    <FormulaPanel
      y={408}
      header="THE HIGH-SPEED TRAP (Troubleshoot It)"
      lines={[
        { t: 'Cj loads the line: 50 pF on 480 Mbps USB 2.0 → packet loss.', b: true },
        { t: 'Fix: low-capacitance array — USBLC6-2SC6: 2.5 pF typ / 3.5 pF max (not < 0.5 pF).', c: DIM },
        { t: 'A 1N4007 cannot substitute: µs-slow, Cj ≈ 15 pF (Practice).', c: DIM },
      ]}
    />
  </Svg>
);

/* ============ Folder 23: MLCC capacitance vs DC bias, primary ============ */

export const MlccBiasDiagram: React.FC = () => (
  <Svg title="Capacitance versus DC bias for Class II MLCCs: C0G and NP0 stay flat at 100 percent at every voltage; X7R falls steeply, and the lesson's measured point for a 10 microfarad 16 volt 0805 X7R at 12 volts bias is only 2.8 to 3.5 microfarads against 9.8 to 10.2 microfarads at zero volts; X5R and Y5V fall further still; the worked panel shows a 22 microfarad 16 volt 0603 X5R on a 12 volt rail delivering only about 4.5 microfarads, and that needing 22 microfarads at 12 volts means at least 63 microfarads nominal, three 22 microfarad parts in parallel" h={606}>
    <Title>Capacitance vs DC bias: the label is true only at 0 V</Title>
    <text x="690" y="404" textAnchor="end" fontSize="15" fill={DIM}>DC bias → (% of nominal on the grid)</text>
    <text x="400" y="106" fontSize="15.5" fontWeight="700" fill={GREEN}>C0G / NP0 — flat at 100%</text>
    {/* gridlines: y120=100%, y192=70%, y240=50%, y312=20%, y360=0% */}
    {[120, 192, 240, 312, 360].map((y, k) => (
      <path key={k} d={`M90 ${y} H690`} stroke={EDGE} strokeWidth="1.5" strokeDasharray="5 5" />
    ))}
    {[[120, '100%'], [192, '70%'], [240, '50%'], [312, '20%'], [360, '0%']].map(([y, t], k) => (
      <text key={k} x="80" y={(y as number) + 5} textAnchor="end" fontSize="15" fill={DIM}>{t}</text>
    ))}
    <path d="M90 360 H690" stroke={LINE} strokeWidth="2.5" />
    <path d="M470 120 V360" stroke={LINE} strokeWidth="1.5" strokeDasharray="4 5" />
    <text x="470" y="384" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>12 V</text>
    <text x="90" y="384" textAnchor="middle" fontSize="15" fill={DIM}>0 V</text>
    <text x="650" y="384" textAnchor="middle" fontSize="15" fill={DIM}>rated V</text>
    {/* curves */}
    <path d="M90 120 H680" stroke={GREEN} strokeWidth="3.5" fill="none" />
    <path d="M90 120 C 240 150, 380 235, 470 282 C 550 288, 620 288, 680 288" stroke={COPPER} strokeWidth="3.5" fill="none" />
    <path d="M90 120 C 230 200, 370 285, 470 304 C 550 310, 620 312, 680 312" stroke={RED} strokeWidth="3.5" fill="none" />
    <text x="150" y="176" fontSize="15.5" fontWeight="700" fill={COPPER}>X7R</text>
    <text x="200" y="252" fontSize="15.5" fontWeight="700" fill={RED}>X5R / Y5V</text>
    {/* measured points */}
    <Dot cx={90} cy={120} color={GREEN} />
    <text x="106" y="106" fontSize="15.5" fontWeight="700" fill={INK}>0 V: 9.8–10.2 µF ✓</text>
    <Dot cx={470} cy={282} />
    <text x="486" y="262" fontSize="15.5" fontWeight="700" fill={INK}>12 V bias: 2.8–3.5 µF</text>
    <text x="486" y="284" fontSize="15" fill={DIM}>of the 10 µF label</text>
    <FormulaPanel
      y={410}
      header="THE WORKED DERATING (lesson numbers)"
      lines={[
        { t: '22 µF 16 V 0603 X5R on a 12 V rail → only ≈ 4.5 µF — the regulator trap.', b: true },
        { t: 'Need 22 µF AT 12 V? C_nominal ≥ 22 µF / 0.35 ≈ 63 µF → three 22 µF in parallel.', c: DIM },
        { t: 'Fixes: bigger case (1206/1210) or higher rating — 50 V part on a 12 V line.', c: DIM },
      ]}
    />
    <text x="24" y="557" fontSize="15.5" fill={INK}>Smaller case = thinner layers = higher V/µm = steeper loss (Go Deeper).</text>
    <text x="24" y="583" fontSize="15" fill={DIM}>The lesson's field: 12 V across 1 µm = 120,000 V/cm — the dipoles lock.</text>
  </Svg>
);

/* ============ Folder 23: BaTiO3 domains free vs locked, process ============ */

const Dipole: React.FC<{ x: number; y: number; a: number; color: string }> = ({ x, y, a, color }) => (
  <g transform={`rotate(${a} ${x} ${y})`}>
    <path d={`M${x - 13} ${y} H${x + 9}`} stroke={color} strokeWidth="3" />
    <polygon points={`${x + 17},${y} ${x + 7},${y - 5} ${x + 7},${y + 5}`} fill={color} />
    <circle cx={x - 17} cy={y} r="3.5" fill={color} />
  </g>
);

export const MlccDomainsDiagram: React.FC = () => (
  <Svg title="Inside the barium titanate dielectric of a Class II MLCC: at zero volts the ferroelectric dipoles point in random directions and can still rotate to store charge, so the capacitor delivers its full labelled capacitance; under a strong DC bias such as 12 volts the dipoles are locked into alignment with the field and almost none are free to respond to a small AC signal, so the effective capacitance collapses; C0G and NP0 have no ferroelectric domains to lock, which is why they stay at 100 percent, and above the Curie point of about 125 degrees Celsius the spontaneous polarisation vanishes" h={568}>
    <Title>Inside the dielectric: free dipoles store charge</Title>
    <rect x="24" y="70" width="324" height="280" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="40" y="100" fontSize="15.5" fontWeight="700" fill={GREEN}>0 V — DOMAINS FREE TO ROTATE</text>
    {[100, 186, 272].map((cx, ci) =>
      [165, 225, 285].map((cy, ri) => {
        const angles = [20, 80, 140, 200, 260, 320, 45, 110, 190];
        return <Dipole key={`${cx}-${cy}`} x={cx} y={cy} a={angles[(ci + ri * 3) % 9]} color={GREEN} />;
      })
    )}
    <rect x="372" y="70" width="324" height="280" rx="10" fill={PANEL} stroke={RED} strokeWidth="2" />
    <text x="388" y="100" fontSize="15.5" fontWeight="700" fill={RED}>12 V DC — DOMAINS LOCKED IN LINE</text>
    {[448, 534, 620].map((cx) =>
      [165, 225, 285].map((cy) => <Dipole key={`${cx}-${cy}`} x={cx} y={cy} a={0} color={RED} />)
    )}
    <text x="40" y="378" fontSize="15.5" fill={INK}>dipoles can still turn → full capacitance</text>
    <text x="388" y="378" fontSize="15.5" fill={INK}>dipoles pinned → little left for AC</text>
    <text x="40" y="402" fontSize="15" fill={DIM}>random directions, free to respond</text>
    <text x="388" y="402" fontSize="15" fill={DIM}>saturated alignment, dD/dE collapses</text>
    <FormulaPanel
      y={424}
      header="THE PHYSICS IN ONE LINE (Go Deeper)"
      lines={[
        { t: 'Differential permittivity falls as polarisation saturates (dD/dE → small).', b: true },
        { t: 'C0G/NP0 has no ferroelectric domains to lock — it stays at 100%.', c: DIM },
        { t: 'Curie point of BaTiO3 ≈ 125 °C: above it, spontaneous polarisation vanishes.', c: DIM },
      ]}
    />
  </Svg>
);

/* ============ Folder 24: GaN HEMT cross-section with 2DEG, primary ============ */

export const GanHemtDiagram: React.FC = () => (
  <Svg title="Cross-section of an AlGaN GaN high electron mobility transistor: source, gate and drain contacts sit on the AlGaN barrier layer of aluminium fraction 0.25, and directly beneath the barrier at the top of the undoped GaN buffer a dashed two-dimensional electron gas channel carries current from source to drain with sheet density about 1 times 10 to the 13 per square centimetre; with no dopants in the channel there is no ionised impurity scattering, giving mobility 1,500 to 2,200 square centimetres per volt second against silicon's 600 to 800, sheet resistance under 400 ohms per square and zero reverse recovery charge; the gate must be driven at 5.0 volts and never exceed 6.0 volts absolute maximum, with gate loop area under 5 square millimetres and dead-time at least 15 nanoseconds" h={657}>
    <Title>AlGaN/GaN HEMT: the 2DEG lives at the interface</Title>
    <text x="340" y="100" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={SKY}>gate controls the 2DEG beneath it</text>
    {/* contacts */}
    <rect x="90" y="120" width="110" height="44" rx="6" fill={PANEL2} stroke={COPPER} strokeWidth="2.5" />
    <text x="145" y="148" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={COPPER}>SOURCE</text>
    <rect x="290" y="120" width="100" height="44" rx="6" fill={PANEL2} stroke={SKY} strokeWidth="2.5" />
    <text x="340" y="148" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={SKY}>GATE</text>
    <rect x="490" y="120" width="110" height="44" rx="6" fill={PANEL2} stroke={COPPER} strokeWidth="2.5" />
    <text x="545" y="148" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={COPPER}>DRAIN</text>
    {/* AlGaN barrier */}
    <rect x="70" y="164" width="580" height="50" fill={PANEL2} stroke={MINT} strokeWidth="2" />
    <text x="640" y="196" textAnchor="end" fontSize="15.5" fontWeight="700" fill={MINT}>AlGaN barrier · Al0.25Ga0.75N</text>
    {/* 2DEG channel */}
    <path d="M70 222 H636" stroke={GREEN} strokeWidth="4" strokeDasharray="10 6" />
    <polygon points="652,222 636,214 636,230" fill={GREEN} />
    {/* GaN buffer */}
    <rect x="70" y="230" width="580" height="80" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="360" y="256" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={GREEN}>2DEG · sheet of electrons · n_s ≈ 1×10¹³ /cm²</text>
    <text x="360" y="290" textAnchor="middle" fontSize="15" fill={DIM}>GaN buffer — undoped channel layer</text>
    {/* substrate */}
    <rect x="70" y="310" width="580" height="40" fill={DARK} stroke={LINE} strokeWidth="2" />
    <text x="360" y="336" textAnchor="middle" fontSize="15" fill={DIM}>substrate</text>
    <text x="24" y="386" fontSize="15.5" fill={INK}>No dopants in the channel → no ionised-impurity scattering (Why We Need It).</text>
    <FormulaPanel
      y={412}
      header="WHY IT OUTRUNS SILICON (lesson numbers)"
      lines={[
        { t: 'Mobility: GaN 2DEG ≈ 1,500–2,200 cm²/V·s vs silicon ≈ 600–800 cm²/V·s.', b: true },
        { t: 'Sheet resistance < 400 Ω/sq · Qrr = 0 — no body diode, no recovery loss.', c: DIM },
        { t: 'Polarisation: spontaneous + piezoelectric (≈0.6% lattice-mismatch strain, AlGaN/GaN).', c: DIM },
      ]}
    />
    <rect x="24" y="557" width="672" height="76" rx="10" fill={PANEL} stroke={RED} strokeWidth="2" />
    <text x="44" y="585" fontSize="15.5" fontWeight="700" fill={RED}>GATE LIMIT — 5.0 V drive, NEVER above 6.0 V absolute max (Build It)</text>
    <text x="44" y="611" fontSize="15.5" fill={INK}>Gate loop {'<'} 5 mm² ({'<'} 1 nH) · Kelvin source return · dead-time ≥ 15 ns</text>
  </Svg>
);

/* ============ Folder 24: band diagram / triangular well, process ============ */

export const GanBandDiagram: React.FC = () => (
  <Svg title="Energy band diagram of the AlGaN GaN heterojunction: in the AlGaN barrier the conduction band Ec sits above the Fermi level Ef, but at the heterointerface the fixed positive polarisation sheet charge pulls Ec down below Ef, forming a triangular quantum well in the GaN where electrons collect as the two-dimensional electron gas; the sheet density reaches about 1 times 10 to the 13 per square centimetre for Al0.25Ga0.75N, set by polarisation rather than doping, and on the bench this gives a 1.5 nanosecond switch-node rise time with under 5 percent ringing" h={552}>
    <Title>The triangular well: Ec dips below Ef at the interface</Title>
    <text x="180" y="120" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>AlGaN</text>
    <text x="500" y="120" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>GaN</text>
    <path d="M360 100 V330" stroke={LINE} strokeWidth="1.5" strokeDasharray="4 5" />
    <text x="368" y="346" fontSize="15" fill={DIM}>heterointerface</text>
    {/* Ef dashed */}
    <path d="M70 200 H650" stroke={COPPER2} strokeWidth="2" strokeDasharray="6 5" />
    <text x="76" y="188" fontSize="15" fontWeight="700" fill={COPPER}>Ef — Fermi level</text>
    {/* Ec */}
    <path d="M70 150 H300 C 330 150, 345 210, 360 250 C 380 236, 420 228, 650 228" stroke={SKY} strokeWidth="3.5" fill="none" />
    <text x="76" y="138" fontSize="15" fontWeight="700" fill={SKY}>Ec — conduction band</text>
    {/* electrons in the well */}
    {[362, 386, 410].map((cx) => (
      <circle key={cx} cx={cx} cy={216} r="5.5" fill={GREEN} stroke={DARK} strokeWidth="1.5" />
    ))}
    <text x="445" y="182" fontSize="15.5" fontWeight="700" fill={GREEN}>2DEG electrons sit in the well</text>
    {/* Ev */}
    <path d="M70 320 H300 C 330 320, 345 380, 360 420 C 390 406, 430 398, 650 398" stroke={DIM} strokeWidth="3" fill="none" />
    <text x="76" y="308" fontSize="15" fill={DIM}>Ev — valence band</text>
    <FormulaPanel
      y={380}
      header="HOW THE WELL FILLS WITHOUT DOPING (Go Deeper)"
      lines={[
        { t: 'Fixed +σ sheet charge at the interface pulls Ec below Ef — electrons collect.', b: true },
        { t: 'n_s ≈ 1×10¹³ /cm² for Al0.25Ga0.75N — set by polarisation, not doping.', c: DIM },
        { t: 'Result on the bench: 1.5 ns switch-node rise, < 5% ringing (Measure It).', c: DIM },
      ]}
    />
    <text x="24" y="527" fontSize="15.5" fill={INK}>Applications: 100 W USB-C chargers, EV on-board chargers, 5G PAs, radar.</text>
  </Svg>
);

/* ============ Folder 25: power tree, primary ============ */

export const PowerTreeDiagram: React.FC = () => (
  <Svg title="Hierarchical system power tree from a single 12 volt input: a 5 volt buck at 3 amps and 90 percent efficiency feeds USB ports and relays, and its rail cascades through an ultra-low-noise LDO to a 3.3 volt precision rail for a 24-bit ADC in the lesson's tree, while the build bench cascades 3.3 volt digital through a TPS7A4700 LDO to a 3.0 volt analog rail; a 3.3 volt buck at 2 amps feeds MCU IO, flash and LEDs, and a 1.0 volt core buck at 4 amps feeds the FPGA or processor core; sequencing requires the 3.3 volt IO and 1.0 volt core rails to ramp within 10 milliseconds, and LDO loss is Vin minus Vout times load current" h={690}>
    <Title>The power tree: one 12 V input, four jobs, no shared noise</Title>
    {/* trunk bus */}
    <path d="M174 128 H216 V504" stroke={WIRE} strokeWidth="3" fill="none" />
    <rect x="24" y="96" width="150" height="64" rx="9" fill={PANEL2} stroke={COPPER} strokeWidth="2.5" />
    <text x="99" y="122" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>12 V IN</text>
    <text x="99" y="146" textAnchor="middle" fontSize="15" fill={DIM}>battery / DC</text>
    <text x="24" y="184" fontSize="15" fill={DIM}>TPS3808 sequencing</text>
    <text x="24" y="206" fontSize="15" fill={DIM}>supervisor</text>
    {/* Branch A: 5V buck */}
    <path d="M216 128 H260" stroke={WIRE} strokeWidth="3" />
    <rect x="260" y="96" width="190" height="64" rx="9" fill={PANEL2} stroke={GREEN} strokeWidth="2.5" />
    <text x="355" y="122" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={GREEN}>BUCK 5 V @ 3 A</text>
    <text x="355" y="146" textAnchor="middle" fontSize="15" fill={DIM}>90% efficient</text>
    <path d="M450 128 H494" stroke={WIRE} strokeWidth="3" />
    <Dot cx={472} cy={128} />
    <rect x="494" y="96" width="202" height="64" rx="9" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="595" y="122" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK}>USB PORTS · RELAYS</text>
    <text x="595" y="146" textAnchor="middle" fontSize="15" fill={DIM}>high-current loads</text>
    {/* Branch B: LDO cascade from 5V rail */}
    <path d="M472 128 V224 H494" stroke={MINT} strokeWidth="3" fill="none" />
    <rect x="494" y="196" width="202" height="56" rx="9" fill={PANEL2} stroke={MINT} strokeWidth="2.5" />
    <text x="595" y="230" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={MINT}>LDO · ULTRA-LOW NOISE</text>
    <path d="M595 252 V276" stroke={MINT} strokeWidth="3" />
    <polygon points="595,282 588,268 602,268" fill={MINT} />
    <rect x="494" y="282" width="202" height="40" rx="9" fill={PANEL} stroke={MINT} strokeWidth="2" />
    <text x="595" y="308" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK}>PRECISION 24-bit ADC</text>
    {/* Branch C: 3.3V buck */}
    <path d="M216 376 H260" stroke={WIRE} strokeWidth="3" />
    <rect x="260" y="344" width="190" height="64" rx="9" fill={PANEL2} stroke={GREEN} strokeWidth="2.5" />
    <text x="355" y="370" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={GREEN}>BUCK 3.3 V @ 2 A</text>
    <text x="355" y="394" textAnchor="middle" fontSize="15" fill={DIM}>digital rail · TPS563200</text>
    <path d="M450 376 H494" stroke={WIRE} strokeWidth="3" />
    <rect x="494" y="344" width="202" height="64" rx="9" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="595" y="370" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK}>MCU I/O · FLASH · LEDs</text>
    <text x="595" y="394" textAnchor="middle" fontSize="15" fill={DIM}>digital loads</text>
    {/* Branch D: 1.0V core buck */}
    <path d="M216 504 H260" stroke={WIRE} strokeWidth="3" />
    <rect x="260" y="472" width="190" height="64" rx="9" fill={PANEL2} stroke={SKY} strokeWidth="2.5" />
    <text x="355" y="498" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={SKY}>BUCK 1.0 V @ 4 A</text>
    <text x="355" y="522" textAnchor="middle" fontSize="15" fill={DIM}>core rail</text>
    <path d="M450 504 H494" stroke={WIRE} strokeWidth="3" />
    <rect x="494" y="472" width="202" height="64" rx="9" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="595" y="498" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK}>FPGA / PROCESSOR CORE</text>
    <text x="595" y="522" textAnchor="middle" fontSize="15" fill={DIM}>fast-transient load</text>
    <text x="24" y="572" fontSize="15.5" fill={INK}>Sequencing (Go Deeper): V_IO 3.3 V and V_CORE 1.0 V must ramp within Δt {'<'} 10 ms.</text>
    <FormulaPanel
      y={596}
      header="THE LDO HEAT RULE (Build It safety note)"
      lines={[
        { t: 'P_loss = (Vin − Vout) × I_load — every volt dropped across an LDO becomes heat.', b: true },
      ]}
    />
  </Svg>
);

/* ============ Folder 25: cascade vs direct efficiency, process ============ */

export const PowerEfficiencyDiagram: React.FC = () => (
  <Svg title="Efficiency comparison for a 3.3 volt rail: cascading a 12 volt to 5 volt buck at 90 percent into a 3.3 volt LDO whose efficiency is Vout over Vin, 66 percent, gives a branch efficiency of 0.90 times 0.66 equals 59.4 percent, while a dedicated synchronous buck directly from 12 volts to 3.3 volts achieves about 90 percent and cuts wasted heat by over 50 percent; the noise panel explains why the ADC still gets an LDO, because the buck rail carries 15 to 30 millivolts of ripple at 500 kilohertz while the LDO analog rail sits below a 0.5 millivolt noise floor" h={500}>
    <Title>Cascade or direct? The efficiency maths decides</Title>
    <text x="24" y="116" fontSize="15.5" fontWeight="700" fill={INK}>12 V → 5 V buck (90%) → 3.3 V LDO (66%)</text>
    <rect x="24" y="128" width="380" height="36" rx="6" fill={COPPER2} opacity="0.85" />
    <text x="416" y="152" fontSize="16" fontWeight="700" fill={COPPER}>η_branch = 59.4%</text>
    <text x="24" y="216" fontSize="15.5" fontWeight="700" fill={INK}>12 V → 3.3 V direct synchronous buck</text>
    <rect x="24" y="228" width="579" height="36" rx="6" fill={GREEN} opacity="0.85" />
    <text x="592" y="252" textAnchor="end" fontSize="16" fontWeight="700" fill={DARK}>η ≈ 90%</text>
    <text x="24" y="300" fontSize="15.5" fill={INK}>Same 3.3 V rail: going direct cuts the wasted heat by over 50%.</text>
    <text x="24" y="324" fontSize="15" fill={DIM}>An LDO's efficiency is only Vout/Vin — the drop is burned, not converted.</text>
    <rect x="24" y="348" width="672" height="92" rx="10" fill={PANEL} stroke={SKY} strokeWidth="2" />
    <text x="44" y="376" fontSize="15.5" fontWeight="700" fill={SKY}>NOISE: WHY THE ADC STILL GETS AN LDO (Measure It)</text>
    <text x="44" y="402" fontSize="15.5" fill={INK}>Buck 3.3 V rail: 15–30 mV ripple at 500 kHz — fatal for a 24-bit ADC.</text>
    <text x="44" y="426" fontSize="15.5" fill={GREEN}>LDO 3.0 V analog rail: {'<'} 0.5 mV noise floor — the quiet it needs.</text>
    <text x="24" y="472" fontSize="15.5" fill={INK}>Rule: bucks for high-current digital rails; LDOs only where noise demands it.</text>
  </Svg>
);

/* ============ Folder 26: long lead vs ground spring, primary ============ */

export const ProbeGroundingDiagram: React.FC = () => (
  <Svg title="Oscilloscope probe grounding compared: with the standard 15 centimetre alligator ground lead the probe tip and ground wire form a large loop of about 150 nanohenries, an illustrative 1 nanohenry per millimetre, which acts as an antenna and rings with the probe capacitance so the screen shows over 20 to 30 percent overshoot and false ringing; with the short ground spring the return is under 5 millimetres, the loop nearly vanishes and the same pin shows under 5 percent overshoot with a clean monotonic edge; the resonance of 150 nanohenries with 15 picofarads is about 106 megahertz, matching the roughly 100 megahertz ringing and 40 percent overshoot in the lesson's 24 megahertz clock practice case" h={612}>
    <Title>Two ground returns, two different waveforms</Title>
    {/* LEFT panel */}
    <rect x="24" y="70" width="324" height="316" rx="10" fill={PANEL} stroke={RED} strokeWidth="2" />
    <text x="40" y="100" fontSize="15.5" fontWeight="700" fill={RED}>15 cm ALLIGATOR LEAD</text>
    <text x="40" y="122" fontSize="15" fill={DIM}>the standard clip-on lead</text>
    <rect x="44" y="150" width="76" height="26" rx="5" fill={PANEL2} stroke={INK} strokeWidth="2" />
    <text x="82" y="168" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>10× tip</text>
    <path d="M120 176 C 160 250, 300 250, 310 180 C 316 140, 262 118, 208 128" stroke={RED} strokeWidth="3.5" fill="none" />
    <Gnd x={196} y={128} />
    <text x="196" y="196" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={RED}>big loop area</text>
    <text x="196" y="218" textAnchor="middle" fontSize="15" fill={DIM}>≈ 150 nH in the return</text>
    <path d="M44 320 H90 V272 q8 -16 16 0 q8 14 16 1 q8 -11 16 0 q8 8 16 0 q8 -5 16 0 H332" stroke={RED} strokeWidth="3.5" fill="none" />
    <text x="40" y="362" fontSize="15" fontWeight="700" fill={RED}>overshoot {'>'} 20–30%, false ringing</text>
    {/* RIGHT panel */}
    <rect x="372" y="70" width="324" height="316" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="388" y="100" fontSize="15.5" fontWeight="700" fill={GREEN}>SHORT GROUND SPRING</text>
    <text x="388" y="122" fontSize="15" fill={DIM}>tip hat off, spring on the barrel</text>
    <rect x="392" y="150" width="76" height="26" rx="5" fill={PANEL2} stroke={INK} strokeWidth="2" />
    <text x="430" y="168" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>10× tip</text>
    <path d="M468 163 l8 -10 l8 20 l8 -20 l8 20 l8 -10" stroke={GREEN} strokeWidth="3" fill="none" />
    <rect x="512" y="150" width="52" height="26" rx="5" fill={PANEL2} stroke={GREEN} strokeWidth="2" />
    <text x="538" y="168" textAnchor="middle" fontSize="15" fontWeight="700" fill={GREEN}>GND</text>
    <text x="580" y="168" fontSize="15" fill={DIM}>pad {'<'} 5 mm away</text>
    <text x="534" y="212" textAnchor="middle" fontSize="15" fill={DIM}>tiny loop area</text>
    <path d="M388 320 H436 V272 H680" stroke={GREEN} strokeWidth="3.5" fill="none" />
    <text x="388" y="362" fontSize="15" fontWeight="700" fill={GREEN}>overshoot {'<'} 5% — the true edge</text>
    <FormulaPanel
      y={412}
      header="WHY THE LOOP RINGS (Go Deeper — illustrative lumped model)"
      lines={[
        { t: 'f_res = 1 / (2π√(L·C)) with L ≈ 150 nH, C_in ≈ 15 pF → f_res ≈ 106 MHz.', b: true },
        { t: "The 24 MHz clock practice case rings at ~100 MHz with 40% overshoot.", c: DIM },
        { t: 'Loop area ÷ 20 → induced noise down > 26 dB (Faraday: EMF = −dΦ/dt).', c: DIM },
      ]}
    />
    <text x="24" y="559" fontSize="15.5" fill={INK}>Antenna test: clip the tip to its own ground lead — leftover 'noise' was pickup.</text>
    <text x="24" y="585" fontSize="15" fill={DIM}>Faithful limit: t_meas = √(t_sig² + t_scope² + t_probe²); a 100 MHz scope alone is 3.5 ns.</text>
  </Svg>
);

/* ============ Folder 26: ringing period / resonance, process ============ */

export const ProbeResonanceDiagram: React.FC = () => (
  <Svg title="The probe ground-loop ringing measured: one ring period is about 9.4 nanoseconds, the reciprocal of the roughly 106 megahertz resonance formed by the 150 nanohenry ground lead and 15 picofarad probe capacitance; the comparison bars show the same microcontroller pin measuring over 20 to 30 percent overshoot with the 15 centimetre alligator lead but under 5 percent with the ground spring, and the panel gives the measurement limit t meas equals the square root of t signal squared plus t scope squared plus t probe squared, with a 100 megahertz oscilloscope alone contributing 3.5 nanoseconds" h={548}>
    <Title>The resonance, calculated: 150 nH meets 15 pF</Title>
    <rect x="24" y="90" width="672" height="190" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <path d="M165 104 V118 M205 104 V118" stroke={COPPER} strokeWidth="2.5" />
    <path d="M165 108 H205" stroke={COPPER} strokeWidth="2.5" />
    <text x="220" y="112" fontSize="15.5" fontWeight="700" fill={COPPER}>one ring period ≈ 9.4 ns → f ≈ 106 MHz</text>
    <path d="M60 230 H140 V130 q10 -22 22 -2 q10 18 22 1 q10 -14 22 0 q10 10 22 0 q10 -7 22 0 q10 5 30 2 H660" stroke={RED} strokeWidth="3.5" fill="none" />
    <text x="44" y="262" fontSize="15" fill={DIM}>the decaying ring on a fast edge — drawn from the lesson's model, not a bench capture</text>
    <text x="24" y="316" fontSize="15.5" fontWeight="700" fill={COPPER}>MEASURE IT — SAME PIN, TWO RETURNS</text>
    <rect x="24" y="330" width="470" height="30" rx="5" fill={RED} opacity="0.8" />
    <text x="36" y="351" fontSize="15" fontWeight="700" fill={DARK}>15 cm alligator lead</text>
    <text x="510" y="351" fontSize="15.5" fontWeight="700" fill={INK}>overshoot {'>'} 20–30%</text>
    <rect x="24" y="380" width="70" height="30" rx="5" fill={GREEN} opacity="0.85" />
    <text x="110" y="401" fontSize="15.5" fontWeight="700" fill={INK}>ground spring — overshoot {'<'} 5%</text>
    <FormulaPanel
      y={430}
      header="THE MEASUREMENT LIMIT (Go Deeper)"
      lines={[
        { t: 't_meas = √(t_signal² + t_scope² + t_probe²) — every element adds its rise time.', b: true },
        { t: '100 MHz scope: t_scope = 0.35 / 100 MHz = 3.5 ns — faster edges are scope-limited.', c: DIM },
      ]}
    />
  </Svg>
);
