import React from 'react';

/**
 * Syllabus Folder 08 (Computer Hardware & Digital Systems) —
 * original SVG diagrams for the folder's two syllabus-only lessons, drawn to
 * the same professional standard as syllabusDiagramsF07: proper symbols
 * (tri-state buffer triangles with enable pins, D flip-flop blocks with
 * D / CLK / Q pins labelled), complete labels with ONLY each lesson's own
 * values, formula panels with the lesson's numbers, in-diagram titles, and
 * the bench-panel palette (#0B2016/#10291C panels, #1E4634 edge, #E6F2EA ink,
 * copper #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399, sky #38BDF8,
 * wire #B9D6C6). viewBox is 720 wide; label fonts >= 15 keep text readable
 * on phones.
 */
const INK = '#E6F2EA';
const DIM = '#9DB8A8';
const SKY = '#38BDF8';
const COPPER = '#E8A15C';
const COPPER2 = '#CE7F3A';
const GREEN = '#4ADE80';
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

const ReadingBoxes: React.FC<{ y: number; items: { f: string; v: string; d: string }[] }> = ({ y, items }) => (
  <g>
    {items.map((it, i) => (
      <g key={i}>
        <rect x={24 + i * 228} y={y} width="216" height="72" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
        <text x={132 + i * 228} y={y + 26} textAnchor="middle" fontSize="15" fontWeight="700" fill={COPPER}>{it.f}</text>
        <text x={132 + i * 228} y={y + 50} textAnchor="middle" fontSize="15.5" fontWeight="700" fill={GREEN}>{it.v}</text>
        <text x={132 + i * 228} y={y + 68} textAnchor="middle" fontSize="15" fill={DIM}>{it.d}</text>
      </g>
    ))}
  </g>
);

/** Tri-state buffer: triangle body, data in at left, data out at right,
 *  enable pin entering the top edge. Triangle spans x..x+70, cy-32..cy+32. */
const TriBuffer: React.FC<{ x: number; cy: number; active: boolean }> = ({ x, cy, active }) => (
  <g>
    <polygon points={`${x},${cy - 32} ${x},${cy + 32} ${x + 70},${cy}`} fill={PANEL2} stroke={active ? GREEN : INK} strokeWidth="2.5" />
    <path d={`M${x + 35} ${cy - 52} V${cy - 17}`} stroke={active ? GREEN : DIM} strokeWidth="3" fill="none" />
    <circle cx={x + 35} cy={cy - 52} r="5" fill={PANEL} stroke={active ? GREEN : DIM} strokeWidth="2.5" />
  </g>
);

/** D flip-flop block: rect x..x+150, y..y+130. D in at y+38 (left),
 *  CLK in at y+96 (left, wedge drawn inside), Q out at y+38 (right). */
const DffBlock: React.FC<{ x: number; y: number; name: string; dPin: string; clkPin: string; qPin: string }> = ({ x, y, name, dPin, clkPin, qPin }) => (
  <g>
    <rect x={x} y={y} width="150" height="130" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x={x + 75} y={y + 24} textAnchor="middle" fontSize="15" fontWeight="700" fill={DIM}>{name}</text>
    <text x={x + 14} y={y + 44} fontSize="16" fontWeight="700" fill={SKY}>D</text>
    <text x={x + 14} y={y + 66} fontSize="15" fill={DIM}>{dPin}</text>
    <text x={x + 136} y={y + 44} textAnchor="end" fontSize="16" fontWeight="700" fill={GREEN}>Q</text>
    <text x={x + 136} y={y + 66} textAnchor="end" fontSize="15" fill={DIM}>{qPin}</text>
    <polygon points={`${x},${y + 84} ${x + 18},${y + 96} ${x},${y + 108}`} fill="none" stroke={INK} strokeWidth="2.5" />
    <text x={x + 26} y={y + 102} fontSize="15" fontWeight="700" fill={COPPER}>CLK</text>
    <text x={x + 72} y={y + 102} fontSize="15" fill={DIM}>{clkPin}</text>
  </g>
);

/* ============ Folder 08: tri-state shared bus, primary ============ */

export const TristateBusDiagram: React.FC = () => (
  <Svg title="Shared data bus with three tri-state drivers: the RAM chip with output enable active LOW drives the bus, while the ROM and ALU drivers with output enable HIGH are in the high-impedance Hi-Z state, disconnected at over 10 megohms, so only one device controls the bus at a time" h={796}>
    <Title>Tri-state bus: three drivers, one shared wire</Title>
    {/* shared bus: vertical line on the right */}
    <path d="M580 96 V452" stroke={COPPER} strokeWidth="5" />
    <text x="596" y="120" fontSize="16" fontWeight="700" fill={COPPER}>SHARED</text>
    <text x="596" y="144" fontSize="16" fontWeight="700" fill={COPPER}>DATA BUS</text>
    {/* ---- RAM row (enabled) cy=150 ---- */}
    <rect x="24" y="122" width="150" height="56" rx="8" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="99" y="146" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>RAM chip</text>
    <text x="99" y="168" textAnchor="middle" fontSize="15" fill={DIM}>data out</text>
    <path d="M174 150 H252" stroke={WIRE} strokeWidth="3" fill="none" />
    <TriBuffer x={252} cy={150} active />
    <text x="272" y="92" textAnchor="end" fontSize="15.5" fontWeight="700" fill={GREEN}>~OE_RAM = 0</text>
    <text x="272" y="114" textAnchor="end" fontSize="15" fill={GREEN}>ACTIVE (LOW)</text>
    <path d="M322 150 H580" stroke={GREEN} strokeWidth="3.5" fill="none" />
    <Dot cx={580} cy={150} color={GREEN} />
    <text x="450" y="134" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={GREEN}>RAM drives the bus</text>
    {/* ---- ROM row (Hi-Z) cy=270 ---- */}
    <rect x="24" y="242" width="150" height="56" rx="8" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="99" y="266" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>ROM chip</text>
    <text x="99" y="288" textAnchor="middle" fontSize="15" fill={DIM}>data out</text>
    <path d="M174 270 H252" stroke={WIRE} strokeWidth="3" fill="none" />
    <TriBuffer x={252} cy={270} active={false} />
    <text x="272" y="212" textAnchor="end" fontSize="15.5" fontWeight="700" fill={DIM}>~OE_ROM = 1</text>
    <text x="272" y="234" textAnchor="end" fontSize="15" fill={DIM}>Hi-Z</text>
    <path d="M322 270 H452" stroke={LINE} strokeWidth="3" strokeDasharray="7 6" fill="none" />
    <path d="M470 258 L494 282 M494 258 L470 282" stroke={RED} strokeWidth="3" />
    <text x="520" y="254" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={RED}>disconnected</text>
    <text x="520" y="290" textAnchor="middle" fontSize="15" fill={DIM}>{'>'} 10 MΩ</text>
    {/* ---- ALU row (Hi-Z) cy=390 ---- */}
    <rect x="24" y="362" width="150" height="56" rx="8" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="99" y="386" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>ALU result</text>
    <text x="99" y="408" textAnchor="middle" fontSize="15" fill={DIM}>output</text>
    <path d="M174 390 H252" stroke={WIRE} strokeWidth="3" fill="none" />
    <TriBuffer x={252} cy={390} active={false} />
    <text x="272" y="332" textAnchor="end" fontSize="15.5" fontWeight="700" fill={DIM}>~OE_ALU = 1</text>
    <text x="272" y="354" textAnchor="end" fontSize="15" fill={DIM}>Hi-Z</text>
    <path d="M322 390 H452" stroke={LINE} strokeWidth="3" strokeDasharray="7 6" fill="none" />
    <path d="M470 378 L494 402 M494 378 L470 402" stroke={RED} strokeWidth="3" />
    <text x="520" y="374" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={RED}>disconnected</text>
    <text x="520" y="410" textAnchor="middle" fontSize="15" fill={DIM}>{'>'} 10 MΩ</text>
    {/* bench note */}
    <text x="24" y="478" fontSize="15" fill={DIM}>Bench (Build It): 74HC244 / 74HC245 buffers A + B onto a 4-bit LED bus, 10 kΩ pull-downs, 5 V DC.</text>
    <text x="24" y="502" fontSize="15" fill={DIM}>Enable A grounded → bus shows Switch A. Enable A HIGH, B grounded → Switch B.</text>
    {/* the three states */}
    <ReadingBoxes
      y={524}
      items={[
        { f: 'DRIVER ACTIVE HIGH', v: 'Bus = 5.00 V', d: 'Measure It reading' },
        { f: 'DRIVER ACTIVE LOW', v: 'Bus = 0.02 V', d: 'Measure It reading' },
        { f: 'NO DRIVER (Hi-Z)', v: 'Bus = 0.00 V', d: 'with pull-down fitted' },
      ]}
    />
    <FormulaPanel
      y={616}
      header="INSIDE Hi-Z — totem-pole PMOS + NMOS both driven into cutoff (~OE = 1)"
      lines={[
        { t: 'Off-state resistance > 10 MΩ; only picoampere reverse leakage flows.', b: true },
        { t: 'Bus settling: t_settle = R_pullup · C_bus · ln(V_OH / V_IH).', c: DIM },
        { t: 'C_bus = traces (≈ 1 pF/inch) + every receiver pin (≈ 5 pF each).', c: DIM },
      ]}
    />
    <text x="24" y="780" fontSize="15.5" fontWeight="700" fill={RED}>Only ONE ~OE may be LOW in any clock cycle — two drivers at once is bus contention.</text>
  </Svg>
);

/* ============ Folder 08: one driver at a time, process ============ */

export const BusTimingDiagram: React.FC = () => (
  <Svg title="Bus timing: the RAM output enable goes LOW first while the ROM enable stays HIGH, then both enables are HIGH in a dead-time gap where the bus sits at 0.00 volts on its pull-down, then the ROM enable goes LOW and the ROM drives the bus; if both enables were LOW together the bus would sit near 2.5 volts in contention" h={724}>
    <Title>One driver at a time — and the dead-time gap</Title>
    {/* dead-time shading across all lanes: x 356..404 */}
    <rect x="356" y="92" width="48" height="316" fill={COPPER2} opacity="0.16" />
    {/* ---- Lane 1: ~OE_RAM ---- */}
    <text x="24" y="118" fontSize="15.5" fontWeight="700" fill={SKY}>~OE_RAM</text>
    <text x="24" y="166" fontSize="15" fill={DIM}>active LOW</text>
    <path d="M150 104 H640 M150 144 H640" stroke={EDGE} strokeWidth="1.5" />
    <path d="M150 104 V144 M640 104 V144" stroke={LINE} strokeWidth="2" />
    <text x="140" y="110" textAnchor="end" fontSize="15" fill={DIM}>1</text>
    <text x="140" y="150" textAnchor="end" fontSize="15" fill={DIM}>0</text>
    <path d="M150 104 H252 V144 H356 V104 H640" stroke={SKY} strokeWidth="3.5" fill="none" />
    {/* ---- Lane 2: ~OE_ROM ---- */}
    <text x="24" y="198" fontSize="15.5" fontWeight="700" fill={SKY}>~OE_ROM</text>
    <text x="24" y="246" fontSize="15" fill={DIM}>active LOW</text>
    <path d="M150 184 H640 M150 224 H640" stroke={EDGE} strokeWidth="1.5" />
    <path d="M150 184 V224 M640 184 V224" stroke={LINE} strokeWidth="2" />
    <text x="140" y="190" textAnchor="end" fontSize="15" fill={DIM}>1</text>
    <text x="140" y="230" textAnchor="end" fontSize="15" fill={DIM}>0</text>
    <path d="M150 184 H404 V224 H520 V184 H640" stroke={SKY} strokeWidth="3.5" fill="none" />
    {/* ---- Lane 3: BUS ---- */}
    <text x="24" y="278" fontSize="15.5" fontWeight="700" fill={COPPER}>SHARED BUS</text>
    <text x="24" y="300" fontSize="15" fill={DIM}>who owns it?</text>
    <path d="M150 264 H640 M150 344 H640" stroke={EDGE} strokeWidth="1.5" />
    <path d="M150 264 V344 M640 264 V344" stroke={LINE} strokeWidth="2" />
    <path d="M150 288 H252 V320 H356 V344 H404 V296 H520 V288 H640" stroke={GREEN} strokeWidth="3.5" fill="none" />
    <text x="200" y="282" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>RAM data</text>
    <text x="470" y="282" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>ROM data</text>
    <text x="380" y="368" textAnchor="middle" fontSize="15" fontWeight="700" fill={COPPER}>dead-time</text>
    <text x="380" y="392" textAnchor="middle" fontSize="15" fill={DIM}>both Hi-Z · bus 0.00 V</text>
    <text x="380" y="416" textAnchor="middle" fontSize="15" fill={DIM}>(10 kΩ pull-down)</text>
    <text x="24" y="452" fontSize="15.5" fill={INK}>The enables never overlap. Between drivers there is a gap where NOBODY drives:</text>
    <text x="24" y="478" fontSize="15.5" fill={INK}>the pull-down holds the idle bus at 0.00 V instead of leaving it floating.</text>
    {/* contention inset */}
    <rect x="24" y="500" width="672" height="86" rx="10" fill={PANEL} stroke={RED} strokeWidth="2" />
    <text x="44" y="528" fontSize="15.5" fontWeight="700" fill={RED}>IF BOTH ~OE GO LOW TOGETHER — BUS CONTENTION</text>
    <text x="44" y="554" fontSize="15.5" fill={INK}>One driver forces 5 V, the other forces 0 V: a dead short through both chips.</text>
    <text x="44" y="578" fontSize="15.5" fill={INK}>Bus sits at ≈ 2.5 V, current soars, chips heat — the lesson’s fault signature.</text>
    <FormulaPanel
      y={606}
      header="THE RULE THE TIMING ENFORCES"
      lines={[
        { t: 'Exactly one ~OE active LOW per clock cycle; insert dead-time in the decode logic.', b: true },
        { t: 'Fix for overlap (Troubleshoot It): delay one enable so the two never coincide.', c: DIM },
      ]}
    />
  </Svg>
);

/* ============ Folder 08: two-flop synchronizer, primary ============ */

export const SynchronizerDiagram: React.FC = () => (
  <Svg title="Two-stage synchronizer on a 74HC74: the asynchronous input enters D1 on Pin 2 of the first flip-flop, its Q1 on Pin 5 feeds D2 on Pin 12 of the second flip-flop, the 1 megahertz system clock drives Pin 3 and Pin 11 together, and Q2 on Pin 9 delivers the clean synchronized output to the core logic" h={716}>
    <Title>Two-flop synchronizer: the 74HC74 airlock</Title>
    {/* async input */}
    <path d="M24 228 H190" stroke={WIRE} strokeWidth="3" fill="none" />
    <text x="24" y="204" fontSize="15.5" fontWeight="700" fill={SKY}>D_async</text>
    <text x="24" y="252" fontSize="15" fill={DIM}>async input</text>
    {/* FF1 */}
    <DffBlock x={190} y={170} name="FF1 · 74HC74 #1" dPin="Pin 2" clkPin="Pin 3" qPin="Pin 5" />
    {/* Q1 link */}
    <path d="M340 208 H420" stroke={WIRE} strokeWidth="3" fill="none" />
    <text x="380" y="188" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={COPPER}>Q1</text>
    <text x="380" y="236" textAnchor="middle" fontSize="15" fill={RED}>may glitch</text>
    {/* FF2 */}
    <DffBlock x={420} y={170} name="FF2 · 74HC74 #2" dPin="Pin 12" clkPin="Pin 11" qPin="Pin 9" />
    {/* synchronized output */}
    <path d="M570 208 H664" stroke={GREEN} strokeWidth="3.5" fill="none" />
    <text x="664" y="188" textAnchor="end" fontSize="15.5" fontWeight="700" fill={GREEN}>Q2 · Pin 9</text>
    <text x="664" y="236" textAnchor="end" fontSize="15" fill={DIM}>to core logic</text>
    <text x="664" y="260" textAnchor="end" fontSize="15" fill={DIM}>clean + stable</text>
    {/* clock distribution: FF CLK pins are at y = 170+96 = 266, x = block left edge */}
    <path d="M190 266 H150 V356 M420 266 H380 V356" stroke={COPPER} strokeWidth="3" fill="none" />
    <path d="M60 356 H640" stroke={COPPER} strokeWidth="3.5" />
    <Dot cx={150} cy={356} color={COPPER} />
    <Dot cx={380} cy={356} color={COPPER} />
    <text x="24" y="338" fontSize="15.5" fontWeight="700" fill={COPPER}>System Clock · 1.0 MHz TTL</text>
    <text x="480" y="338" fontSize="15" fill={DIM}>→ Pin 3 + Pin 11 together</text>
    {/* power / preset notes */}
    <text x="24" y="392" fontSize="15" fill={DIM}>Power (Build It): Pin 14 → +5 V · Pin 7 → GND · 100 nF ceramic across Pins 14–7.</text>
    <text x="24" y="416" fontSize="15" fill={DIM}>Preset / Clear: Pins 1, 4, 10, 13 (~PRE, ~CLR) all tied to +5 V so both flops run freely.</text>
    <text x="24" y="440" fontSize="15" fill={DIM}>Chain: Pin 2 (D1) in · Pin 5 (Q1) → Pin 12 (D2) · Pin 9 (Q2) out.</text>
    {/* the three states */}
    <ReadingBoxes
      y={462}
      items={[
        { f: 'FF1 OUTPUT Q1', v: 'May hang at 2.3 V', d: 'for 8 to 25 ns' },
        { f: 'FF2 GIVES FF1 TIME', v: 'One full clock period', d: 'to resolve' },
        { f: 'FF2 OUTPUT Q2', v: '100% clean edges', d: 'strictly after clock' },
      ]}
    />
    <FormulaPanel
      y={554}
      header="WHY TWO FLOPS — MTBF = exp(t_resolve / τ) / (T0 · f_clk · f_data)"
      lines={[
        { t: 'The second flop adds a whole clock period of t_resolve — MTBF grows exponentially.', b: true },
        { t: 'Lesson scale: seconds with a single FF → thousands of years with the dual stage.', c: DIM },
        { t: 'Inside the loop: V(t) = V_mid + ΔV0 · exp(t / τ) — noise decides which way it falls.', c: DIM },
      ]}
    />
    <text x="24" y="700" fontSize="15" fill={DIM}>Never feed an asynchronous signal straight into state-machine control — synchronize it first.</text>
  </Svg>
);

/* ============ Folder 08: metastability timing, process ============ */

export const MetastabilityTimingDiagram: React.FC = () => (
  <Svg title="Metastability timing: an asynchronous input changes inside the setup and hold aperture window of under 3 nanoseconds around a clock rising edge, the first flip-flop output hangs at a 2.3 volt plateau for 8 to 25 nanoseconds before resolving, and the second flip-flop output delivers the same transition cleanly one clock period later" h={796}>
    <Title>Inside the window: Q1 hangs, Q2 stays clean</Title>
    {/* clock-edge markers shared by all lanes: edges at x=250 and x=470 */}
    <path d="M250 96 V500 M470 96 V500" stroke={COPPER2} strokeWidth="2" strokeDasharray="5 4" />
    {/* ===== Lane 1: CLK ===== */}
    <text x="24" y="122" fontSize="15.5" fontWeight="700" fill={COPPER}>CLK · 1 MHz</text>
    <path d="M150 104 H620 M150 144 H620" stroke={EDGE} strokeWidth="1.5" />
    <path d="M150 104 V144 M620 104 V144" stroke={LINE} strokeWidth="2" />
    <path d="M150 144 H250 V104 H360 V144 H470 V104 H580 V144 H620" stroke={COPPER} strokeWidth="3.5" fill="none" />
    <text x="250" y="88" textAnchor="middle" fontSize="15" fontWeight="700" fill={COPPER}>rising edge</text>
    {/* ===== Lane 2: D_async ===== */}
    <text x="24" y="202" fontSize="15.5" fontWeight="700" fill={SKY}>D_async</text>
    <path d="M150 184 H620 M150 224 H620" stroke={EDGE} strokeWidth="1.5" />
    <path d="M150 184 V224 M620 184 V224" stroke={LINE} strokeWidth="2" />
    <path d="M150 224 H262 V184 H620" stroke={SKY} strokeWidth="3.5" fill="none" />
    {/* aperture window around the x=250 edge: drawn widened, labelled not-to-scale */}
    <rect x="238" y="176" width="24" height="56" fill={RED} opacity="0.3" />
    <text x="330" y="202" fontSize="15" fontWeight="700" fill={RED}>changes INSIDE the window</text>
    <text x="330" y="226" fontSize="15" fill={DIM}>setup / hold aperture {'<'} 3 ns</text>
    <text x="330" y="252" fontSize="15" fill={DIM}>(window widened — not to scale)</text>
    {/* ===== Lane 3: Q1 metastable ===== */}
    <text x="24" y="282" fontSize="15.5" fontWeight="700" fill={RED}>Q1 · Pin 5</text>
    <text x="24" y="306" fontSize="15" fill={DIM}>first flop</text>
    {/* 5 V at y=264, 0 V at y=344 (16 px/V); 2.3 V plateau at y = 344 - 37 = 307 */}
    <path d="M150 264 H620 M150 344 H620" stroke={EDGE} strokeWidth="1.5" />
    <path d="M150 264 V344 M620 264 V344" stroke={LINE} strokeWidth="2" />
    <text x="140" y="270" textAnchor="end" fontSize="15" fill={DIM}>5 V</text>
    <text x="140" y="350" textAnchor="end" fontSize="15" fill={DIM}>0 V</text>
    <path d="M150 344 H470 M150 307 H620" stroke={COPPER2} strokeWidth="1.5" strokeDasharray="5 4" />
    <text x="628" y="302" fontSize="15" fontWeight="700" fill={COPPER}>2.3 V</text>
    <path d="M150 344 H258 C 300 344, 306 308, 340 307 H428 C 452 307, 458 266, 470 264 H620" stroke={RED} strokeWidth="3.5" fill="none" />
    <rect x="330" y="282" width="112" height="24" fill={PANEL} opacity="0.9" />
    <text x="386" y="300" textAnchor="middle" fontSize="15" fontWeight="700" fill={RED}>hangs 8–25 ns</text>
    {/* ===== Lane 4: Q2 clean ===== */}
    <text x="24" y="402" fontSize="15.5" fontWeight="700" fill={GREEN}>Q2 · Pin 9</text>
    <text x="24" y="426" fontSize="15" fill={DIM}>synchronized</text>
    <path d="M150 384 H620 M150 464 H620" stroke={EDGE} strokeWidth="1.5" />
    <path d="M150 384 V464 M620 384 V464" stroke={LINE} strokeWidth="2" />
    <text x="140" y="390" textAnchor="end" fontSize="15" fill={DIM}>5 V</text>
    <text x="140" y="470" textAnchor="end" fontSize="15" fill={DIM}>0 V</text>
    <path d="M150 464 H486 V384 H620" stroke={GREEN} strokeWidth="3.5" fill="none" />
    <text x="500" y="410" fontSize="15" fontWeight="700" fill={INK}>one full period later — clean</text>
    <text x="24" y="524" fontSize="15.5" fill={INK}>Q1 was sampled while still undecided; FF2 does not pass it on until the NEXT edge,</text>
    <text x="24" y="550" fontSize="15.5" fill={INK}>by which time the plateau has resolved to a proper 0 or 1. Q2 never shows a plateau.</text>
    {/* multi-bit warning */}
    <rect x="24" y="572" width="672" height="86" rx="10" fill={PANEL} stroke={RED} strokeWidth="2" />
    <text x="44" y="600" fontSize="15.5" fontWeight="700" fill={RED}>MULTI-BIT BUSES — NEVER SYNCHRONIZE BIT BY BIT</text>
    <text x="44" y="626" fontSize="15.5" fill={INK}>0111 → 1000 in transit can be sampled as 1111 or 0000 (data skew).</text>
    <text x="44" y="650" fontSize="15.5" fill={INK}>Multi-bit crossings must use Gray code pointers or an asynchronous FIFO.</text>
    <FormulaPanel
      y={678}
      header="RESOLUTION IS EXPONENTIAL — that is the whole protection"
      lines={[
        { t: 'Survival probability decays as exp(−t_resolve / τ): every extra moment helps hugely.', b: true },
        { t: 'Failure check (Troubleshoot It): if t_clk < t_setup + t_resolve, Q2 can still jitter.', c: DIM },
      ]}
    />
  </Svg>
);
