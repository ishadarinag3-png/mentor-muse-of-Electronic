import React from 'react';

/**
 * Syllabus Folders 01 (Electronics Foundations) and 02 (Basic Components) —
 * original SVG diagrams for the six syllabus-only lessons, drawn to the same
 * professional standard as the curriculum chapters and syllabusDiagramsF09:
 * proper IEC/IEEE symbols, complete labels with ONLY each lesson's own
 * values, formula panels with the lesson's numbers substituted, in-diagram
 * titles, and the bench-panel palette (#0B2016/#10291C panels, #1E4634 edge,
 * #E6F2EA ink, copper #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399, sky
 * #38BDF8, wire #B9D6C6). viewBox is 720 wide; label fonts >= 15 keep text
 * readable on phones.
 */
const INK = '#E6F2EA';
const DIM = '#9DB8A8';
const SKY = '#38BDF8';
const COPPER = '#E8A15C';
const COPPER2 = '#CE7F3A';
const GREEN = '#4ADE80';
const EMERALD = '#34D399';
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

/** IEC resistor: rectangle body on a horizontal wire at y, centred on cx. */
const ResistorH: React.FC<{ cx: number; y: number; w?: number }> = ({ cx, y, w = 96 }) => (
  <g>
    <rect x={cx - w / 2} y={y - 15} width={w} height="30" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
  </g>
);

/** IEC resistor on a vertical wire at x, centred on cy. */
const ResistorV: React.FC<{ x: number; cy: number; h?: number }> = ({ x, cy, h = 96 }) => (
  <g>
    <rect x={x - 15} y={cy - h / 2} width="30" height={h} fill={PANEL2} stroke={INK} strokeWidth="2.5" />
  </g>
);

/** Battery cell pair (long plate = +, short thick plate = −), vertical, + terminal up at (x, yTop), − at yBot. */
const BatteryV: React.FC<{ x: number; yTop: number; yBot: number }> = ({ x, yTop, yBot }) => {
  const mid = (yTop + yBot) / 2;
  return (
    <g stroke={INK} fill="none">
      <path d={`M${x} ${yTop} V${mid - 8}`} stroke={WIRE} strokeWidth="3" />
      <path d={`M${x - 34} ${mid - 8} H${x + 34}`} strokeWidth="3.5" />
      <path d={`M${x - 16} ${mid + 10} H${x + 16}`} strokeWidth="7" />
      <path d={`M${x} ${mid + 10} V${yBot}`} stroke={WIRE} strokeWidth="3" />
    </g>
  );
};

/* -------- Folder 01, Lesson 3 process: the split at Node A -------- */

export const KclSplitDiagram: React.FC = () => (
  <Svg title="KCL flow picture: 6.67 milliamps arrive at node A and split into two equal 3.33 milliamp branch currents, with the practice check that 12 milliamps in and 5 milliamps out leaves 7 milliamps for the third wire" h={428}>
    <Title>KCL as plumbing: nothing piles up at a node</Title>
    <defs>
      <marker id="arr-split" markerWidth="18" markerHeight="18" refX="13" refY="9" orient="auto" markerUnits="userSpaceOnUse">
        <path d="M0,0 L18,9 L0,18 Z" fill={GREEN} />
      </marker>
    </defs>
    {/* incoming flow */}
    <path d="M48 200 H322" stroke={GREEN} strokeWidth="15" markerEnd="url(#arr-split)" />
    <text x="48" y="168" fontSize="16" fontWeight="700" fill={GREEN}>I_total = 6.67 mA arrives</text>
    <text x="48" y="240" fontSize="15" fill={DIM}>one wire in, from R1</text>
    {/* node */}
    <circle cx="360" cy="200" r="27" fill={PANEL2} stroke={COPPER} strokeWidth="3" />
    <text x="360" y="207" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>A</text>
    <text x="360" y="256" textAnchor="middle" fontSize="15" fontWeight="700" fill={COPPER}>NODE A</text>
    {/* outgoing branches */}
    <path d="M382 182 L566 96" stroke={GREEN} strokeWidth="9" markerEnd="url(#arr-split)" />
    <path d="M382 218 L566 304" stroke={GREEN} strokeWidth="9" markerEnd="url(#arr-split)" />
    <text x="470" y="104" fontSize="16" fontWeight="700" fill={INK}>I2 = 3.33 mA → through R2</text>
    <text x="470" y="330" fontSize="16" fontWeight="700" fill={INK}>I3 = 3.33 mA → through R3</text>
    <rect x="24" y="356" width="672" height="52" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="44" y="388" fontSize="16" fill={INK}>Practice check: 12 mA in, 5 mA out on wire 2 → wire 3 must carry <tspan fontWeight="700">7 mA out</tspan>.</text>
  </Svg>
);

const Ground: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g stroke={WIRE} strokeWidth="3">
    <path d={`M${x} ${y} V${y + 12}`} />
    <path d={`M${x - 16} ${y + 12} H${x + 16} M${x - 10} ${y + 20} H${x + 10} M${x - 4} ${y + 28} H${x + 4}`} />
  </g>
);

/** Diode glyph drawn along +x (anode left, cathode right), centred on origin. */
const DiodeGlyph: React.FC<{ x: number; y: number; deg: number }> = ({ x, y, deg }) => (
  <g transform={`translate(${x} ${y}) rotate(${deg})`}>
    <rect x="-17" y="-15" width="34" height="30" fill={PANEL} />
    <path d="M-52 0 H-14 M14 0 H52" stroke={WIRE} strokeWidth="3" />
    <polygon points="-14,-12 -14,12 10,0" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
    <path d="M13 -12 V12" stroke={INK} strokeWidth="3.5" />
  </g>
);

/* ================= Folder 02, Lesson 1: Capacitor charging ================= */

export const SylCapacitorChargingDiagram: React.FC = () => {
  // charging curve: origin (120,690), x 0..5 tau -> 120..640, y 0..5 V -> 690..540
  let curve = 'M120 690';
  for (let t = 0.1; t <= 5.001; t += 0.1) {
    const v = 5 * (1 - Math.exp(-t));
    curve += ` L${(120 + (t / 5) * 520).toFixed(1)} ${(690 - (v / 5) * 150).toFixed(1)}`;
  }
  return (
    <Svg title="Capacitor charging: the lesson's 5 volt build in its two phases — the charging path runs from the supply through the pushbutton and a series 1 kilo-ohm resistor into the 100 microfarad capacitor, giving a 0.1 second time constant, and the discharge phase, with the supply disconnected, fits an LED branch with the same 1 kilo-ohm resistor across the capacitor only — with its plates and field, and the exponential charging curve reaching 3.16 volts at one time constant and full by five time constants, about 0.5 seconds" h={920}>
      <Title>Inside the capacitor: charge in, field up, current fades</Title>
      {/* build circuit — two sequential phases (C3-22 corrected build):
          CHARGING: +5 V -> pushbutton -> 1 kΩ in series -> capacitor.
          DISCHARGE: supply disconnected; LED branch (LED + the same 1 kΩ)
          fitted across the capacitor only — drawn dashed past the
          capacitor node because it is NOT fitted while charging. */}
      <path d="M110 110 H280 M330 110 H536 M584 110 H640 V290 H110" fill="none" stroke={WIRE} strokeWidth="3" />
      <path d="M536 110 H584" stroke={WIRE} strokeWidth="3" strokeDasharray="7 5" fill="none" />
      <BatteryV x={110} yTop={110} yBot={290} />
      <text x="30" y="182" fontSize="16" fontWeight="700" fill={COPPER}>+5 V</text>
      <text x="30" y="208" fontSize="15" fill={DIM}>DC supply</text>
      {/* pushbutton switch on the top wire */}
      <Dot cx={280} cy={110} />
      <path d="M280 110 L324 84" stroke={INK} strokeWidth="3.5" />
      <Dot cx={330} cy={110} />
      <text x="305" y="66" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>pushbutton — press to charge</text>
      {/* 1 kΩ in series in the charging path */}
      <ResistorH cx={424} y={110} w={96} />
      <text x="424" y="142" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>1 kΩ in series — charging path</text>
      {/* discharge link: dashed = fitted only for the discharge phase */}
      <text x="560" y="86" textAnchor="middle" fontSize="15" fontWeight="700" fill={COPPER}>discharge link — fit only with +5 V off</text>
      {/* node X */}
      <Dot cx={520} cy={110} />
      {/* capacitor branch */}
      <path d="M520 110 V196 M520 210 V290" stroke={WIRE} strokeWidth="3" fill="none" />
      <path d="M486 196 H554" stroke={INK} strokeWidth="3.5" />
      <path d="M486 210 Q520 224 554 210" fill="none" stroke={INK} strokeWidth="3.5" />
      <text x="564" y="202" fontSize="16" fontWeight="700" fill={COPPER}>+</text>
      <text x="478" y="200" textAnchor="end" fontSize="15.5" fontWeight="700" fill={INK}>100 µF 16 V</text>
      <text x="478" y="226" textAnchor="end" fontSize="15" fill={DIM}>electrolytic</text>
      <text x="478" y="252" textAnchor="end" fontSize="15" fill={DIM}>(+) up · (−) stripe to GND</text>
      {/* LED discharge branch — across the capacitor only, supply disconnected */}
      <path d="M640 110 V150 M640 220 V238 M640 268 V290" stroke={WIRE} strokeWidth="3" fill="none" />
      <ResistorV x={640} cy={185} h={70} />
      <polygon points="626,238 654,238 640,262" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
      <path d="M626 268 H654" stroke={INK} strokeWidth="3.5" />
      <text x="608" y="178" textAnchor="end" fontSize="15.5" fontWeight="700" fill={INK}>1 kΩ (same resistor,</text>
      <text x="608" y="200" textAnchor="end" fontSize="15.5" fontWeight="700" fill={INK}>re-wired for discharge)</text>
      <text x="608" y="252" textAnchor="end" fontSize="15.5" fontWeight="700" fill={INK}>LED</text>
      <text x="608" y="278" textAnchor="end" fontSize="15" fill={DIM}>Vf = 2.0 V</text>
      <text x="110" y="308" fontSize="15" fill={DIM}>CHARGE: +5 V → pushbutton → 1 kΩ → capacitor — τ = R × C = 0.1 s. LED branch not fitted yet.</text>
      <text x="110" y="330" fontSize="15" fill={DIM}>DISCHARGE: disconnect +5 V, then fit the LED branch across the capacitor only (dashed link).</text>
      {/* field inset */}
      <rect x="24" y="344" width="672" height="140" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
      <text x="44" y="370" fontSize="15" fontWeight="700" fill={COPPER}>ZOOM — BETWEEN THE PLATES</text>
      <text x="118" y="398" fontSize="16" fontWeight="700" fill={SKY}>+ + + + + + + +</text>
      <path d="M96 406 H452" stroke={INK} strokeWidth="4" />
      {[150, 230, 310, 390].map((x) => (
        <path key={x} d={`M${x} 414 V442`} stroke={EMERALD} strokeWidth="3" markerEnd="url(#arr-cap)" />
      ))}
      <defs>
        <marker id="arr-cap" markerWidth="10" markerHeight="10" refX="7" refY="3" orient="auto">
          <path d="M0,0 L8,3 L0,6 Z" fill={EMERALD} />
        </marker>
      </defs>
      <path d="M96 452 H452" stroke={INK} strokeWidth="4" />
      <text x="118" y="478" fontSize="16" fontWeight="700" fill={COPPER}>− − − − − − − −</text>
      <text x="478" y="404" fontSize="15" fill={INK}>field E lives in the</text>
      <text x="478" y="428" fontSize="15" fill={INK}>dielectric — an insulator:</text>
      <text x="478" y="452" fontSize="15" fill={INK}>no charge ever crosses it</text>
      {/* charging graph */}
      <text x="24" y="522" fontSize="16" fontWeight="700" fill={INK}>The charging curve — fast at first, then creeping up</text>
      <path d="M120 540 V690 H640" fill="none" stroke={LINE} strokeWidth="2.5" />
      <text x="108" y="548" textAnchor="end" fontSize="15" fill={DIM}>5 V</text>
      <text x="108" y="600" textAnchor="end" fontSize="15" fill={DIM}>3.16 V</text>
      <text x="108" y="694" textAnchor="end" fontSize="15" fill={DIM}>0</text>
      <text x="44" y="620" fontSize="15" fill={DIM} transform="rotate(-90 44 620)" textAnchor="middle">capacitor voltage (V)</text>
      <path d="M120 595 H224 M224 595 V690" stroke={COPPER} strokeWidth="2" strokeDasharray="6 4" fill="none" />
      <path d={curve} fill="none" stroke={SKY} strokeWidth="3.5" />
      <Dot cx={224} cy={595} />
      <text x="240" y="586" fontSize="15.5" fontWeight="700" fill={INK}>t = τ = RC → 63.2% of 5 V</text>
      <text x="640" y="560" textAnchor="end" fontSize="15.5" fontWeight="700" fill={INK}>≈ full (5 V) by 5τ</text>
      <text x="224" y="714" textAnchor="middle" fontSize="15" fill={DIM}>τ</text>
      <text x="640" y="714" textAnchor="middle" fontSize="15" fill={DIM}>5τ</text>
      <text x="380" y="738" textAnchor="middle" fontSize="15" fill={DIM}>time → (in units of τ)</text>
      <text x="24" y="770" fontSize="15" fill={DIM}>Current does the opposite: largest at switch-on, decaying to zero as the capacitor fills —</text>
      <text x="24" y="794" fontSize="15" fill={DIM}>release the button and the stored charge runs the LED, fading as the voltage falls (Measure It).</text>
      <FormulaPanel
        y={812}
        header="CAPACITOR LAWS — Q = C × V · I = C × dV/dt · E = ½ C V²"
        lines={[
          { t: 'τ = R × C = 1 kΩ × 100 µF = 0.1 s → full by ≈ 5τ (0.5 s)', b: true },
          { t: 'At t = τ: V ≈ 0.632 × 5 V ≈ 3.16 V (marked above).', c: DIM },
        ]}
      />
    </Svg>
  );
};

/* ================= Folder 02, Lesson 2: Inductive kickback ================= */

export const InductorFlybackDiagram: React.FC = () => (
  <Svg title="Relay coil driver with flyback diode: 12 volt rail, coil and 2N2222 transistor, 1N4007 across the coil with cathode to plus 12 volts, and the collector waveform showing a spike over 100 volts without the diode clamped to 12.7 volts with it" h={822}>
    <Title>Switch a coil off and it bites back — a diode catches it</Title>
    <text x="24" y="80" fontSize="16" fontWeight="700" fill={COPPER}>+12 V</text>
    <text x="24" y="104" fontSize="15" fill={DIM}>supply rail</text>
    {/* rails */}
    <path d="M120 110 H560" stroke={COPPER} strokeWidth="3.5" />
    <path d="M120 360 H560" stroke={WIRE} strokeWidth="3" />
    <path d="M120 110 V360" stroke={WIRE} strokeWidth="3" fill="none" />
    {/* coil branch */}
    <path d="M300 110 V140 M300 220 V260" stroke={WIRE} strokeWidth="3" fill="none" />
    <path d="M300 140 A10 10 0 0 1 300 160 A10 10 0 0 1 300 180 A10 10 0 0 1 300 200 A10 10 0 0 1 300 220" fill="none" stroke={INK} strokeWidth="3" />
    <text x="282" y="168" textAnchor="end" fontSize="15.5" fontWeight="700" fill={INK}>relay coil</text>
    <text x="282" y="194" textAnchor="end" fontSize="15" fill={DIM}>12 V (or 10 mH inductor)</text>
    <text x="282" y="220" textAnchor="end" fontSize="15" fill={DIM}>stores E = ½ L I²</text>
    {/* flyback diode branch */}
    <path d="M430 110 V152 M430 186 V260 H300" stroke={WIRE} strokeWidth="3" fill="none" />
    <path d="M416 158 H444" stroke={INK} strokeWidth="3.5" />
    <polygon points="416,186 444,186 430,160" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
    <text x="456" y="140" fontSize="15.5" fontWeight="700" fill={INK}>1N4007 flyback diode</text>
    <text x="456" y="166" fontSize="15" fill={DIM}>cathode (stripe) to +12 V</text>
    <text x="456" y="192" fontSize="15" fill={DIM}>anode to collector</text>
    <text x="456" y="228" fontSize="15" fill={DIM}>reverse-biased while ON —</text>
    <text x="456" y="252" fontSize="15" fill={DIM}>it only wakes at switch-off</text>
    {/* collector node + transistor */}
    <Dot cx={300} cy={260} />
    <path d="M300 260 V286" stroke={WIRE} strokeWidth="3" />
    <circle cx="300" cy="312" r="26" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <path d="M300 286 V300 M300 324 V338 M274 312 H288" stroke={INK} strokeWidth="3" fill="none" />
    <polygon points="292,330 292,342 304,336" fill={INK} />
    <text x="340" y="318" fontSize="15.5" fontWeight="700" fill={INK}>2N2222 NPN</text>
    <path d="M300 338 V352" stroke={WIRE} strokeWidth="3" />
    <Ground x={300} y={352} />
    {/* base drive */}
    <path d="M60 312 H128 M192 312 H274" stroke={WIRE} strokeWidth="3" fill="none" />
    <ResistorH cx={160} y={312} w={64} />
    <text x="160" y="288" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>1 kΩ base resistor</text>
    <text x="60" y="348" fontSize="15" fill={DIM}>input: 5 V logic / switch</text>
    <text x="24" y="420" fontSize="15" fill={INK}>ON: current flows +12 V → coil → C → E → GND; the magnetic field builds and stores energy.</text>
    <text x="24" y="446" fontSize="15" fill={INK}>OFF: the field collapses in nanoseconds — the collector tries to fly far above +12 V.</text>
    {/* waveform panel */}
    <rect x="24" y="466" width="672" height="174" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="44" y="492" fontSize="15" fontWeight="700" fill={COPPER}>COLLECTOR VOLTAGE AT SWITCH-OFF — the oscilloscope view (Measure It)</text>
    <path d="M110 616 H664" stroke={LINE} strokeWidth="2" />
    <path d="M110 556 H664" stroke={DIM} strokeWidth="1.5" strokeDasharray="6 4" />
    <path d="M110 546 H664" stroke={COPPER} strokeWidth="1.8" strokeDasharray="6 4" />
    <text x="100" y="538" textAnchor="end" fontSize="15" fill={COPPER}>12.7 V</text>
    <text x="100" y="560" textAnchor="end" fontSize="15" fill={DIM}>12 V rail</text>
    <text x="100" y="620" textAnchor="end" fontSize="15" fill={DIM}>ON ≈ 0 V</text>
    <text x="664" y="632" textAnchor="end" fontSize="15" fill={DIM}>time →</text>
    {/* traces: collector sits at ≈0 V while ON; switch-off at x=300 */}
    <path d="M110 616 H300 L310 498 L320 556 H664" fill="none" stroke={SKY} strokeWidth="3" />
    <path d="M110 616 H300 L306 546 H420 L452 556 H664" fill="none" stroke={GREEN} strokeWidth="3.5" />
    <text x="336" y="524" fontSize="15.5" fontWeight="700" fill={SKY}>no diode: spike &gt; 100 V, &lt; 2 µs</text>
    <text x="470" y="584" fontSize="15.5" fontWeight="700" fill={GREEN}>with diode: 12.7 V clamp</text>
    <FormulaPanel
      y={660}
      header="BACK-EMF — V = −L × (di/dt) · stored energy E = ½ L I²"
      lines={[
        { t: 'Switch-off makes di/dt enormous (current → 0 in ~ns), so V spikes past 100 V.', b: true },
        { t: 'The diode gives coil current a circular path home; the energy dies as heat.', c: DIM },
        { t: 'No diode = transistor C–E punctured within a few cycles (Troubleshoot It).' },
      ]}
    />
    <text x="24" y="802" fontSize="15" fill={DIM}>Stripe (cathode) to +12 V — fitted backwards, the diode is a short, not a snubber.</text>
  </Svg>
);

/* ================= Folder 02, Lesson 3: Diode bridge ================= */

export const DiodeBridgeDiagram: React.FC = () => (
  <Svg title="Full-wave bridge rectifier: four diodes D1 to D4 in a diamond steer both AC half-cycles so load current always flows top to bottom, with input and output waveforms and the 0.7 volt forward-drop panel" h={892}>
    <Title>The bridge: four diodes steer both half-cycles one way</Title>
    {/* diamond edges */}
    <path d="M200 290 L360 170 L520 290 L360 410 Z" fill="none" stroke={WIRE} strokeWidth="3" />
    <DiodeGlyph x={280} y={230} deg={-36.9} />
    <DiodeGlyph x={440} y={230} deg={-143.1} />
    <DiodeGlyph x={280} y={350} deg={-143.1} />
    <DiodeGlyph x={440} y={350} deg={-36.9} />
    <text x="252" y="196" fontSize="15.5" fontWeight="700" fill={INK}>D1</text>
    <text x="452" y="196" fontSize="15.5" fontWeight="700" fill={INK}>D2</text>
    <text x="252" y="398" fontSize="15.5" fontWeight="700" fill={INK}>D3</text>
    <text x="452" y="398" fontSize="15.5" fontWeight="700" fill={INK}>D4</text>
    <Dot cx={200} cy={290} />
    <Dot cx={520} cy={290} />
    <Dot cx={360} cy={170} color={GREEN} />
    <Dot cx={360} cy={410} color={SKY} />
    <text x="360" y="142" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>+ DC out</text>
    <text x="360" y="448" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>− DC out</text>
    <text x="200" y="262" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={COPPER}>AC in</text>
    <text x="520" y="262" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={COPPER}>AC in</text>
    {/* AC source, bottom centre, wired up to both AC corners */}
    <path d="M200 290 V486 H322 M520 290 V458 H398" fill="none" stroke={WIRE} strokeWidth="3" />
    <circle cx="360" cy="486" r="27" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <path d="M342 486 q9 -14 18 0 q9 14 18 0" fill="none" stroke={SKY} strokeWidth="3" />
    <text x="360" y="540" textAnchor="middle" fontSize="15" fill={DIM}>AC source (transformer secondary)</text>
    {/* load on the right */}
    <path d="M360 170 H640 M360 410 H640" stroke={WIRE} strokeWidth="3" fill="none" />
    <path d="M640 170 V218 M640 362 V410" stroke={WIRE} strokeWidth="3" fill="none" />
    <ResistorV x={640} cy={290} h={144} />
    <text x="618" y="162" textAnchor="end" fontSize="16" fontWeight="700" fill={GREEN}>+</text>
    <text x="618" y="418" textAnchor="end" fontSize="16" fontWeight="700" fill={SKY}>−</text>
    <text x="640" y="446" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK}>LOAD</text>
    <text x="24" y="578" fontSize="15" fill={INK}>Positive half-cycle: left AC goes + → D1 and D4 conduct → load current flows top → bottom.</text>
    <text x="24" y="604" fontSize="15" fill={INK}>Negative half-cycle: right AC goes + → D2 + D3 conduct → load current still top → bottom.</text>
    {/* waveforms */}
    <text x="60" y="648" fontSize="15.5" fontWeight="700" fill={COPPER}>AC in — swings + and −</text>
    <path d="M60 690 H330" stroke={LINE} strokeWidth="2" strokeDasharray="5 4" />
    <path d="M60 690 q17 -52 34 0 q17 52 34 0 q17 -52 34 0 q17 52 34 0 q17 -52 34 0 q17 52 34 0 q17 -52 34 0" fill="none" stroke={SKY} strokeWidth="3" />
    <text x="400" y="648" fontSize="15.5" fontWeight="700" fill={GREEN}>DC out — all humps positive</text>
    <path d="M400 690 H670" stroke={LINE} strokeWidth="2" strokeDasharray="5 4" />
    <path d="M400 690 q17 -52 34 0 q17 -52 34 0 q17 -52 34 0 q17 -52 34 0 q17 -52 34 0 q17 -52 34 0 q17 -52 34 0" fill="none" stroke={GREEN} strokeWidth="3" />
    <text x="24" y="730" fontSize="15" fill={DIM}>Pulsating DC: a reservoir capacitor (Folder 02 project) then fills the gaps between humps.</text>
    <FormulaPanel
      y={748}
      header="THE 0.7 V TOLL — silicon Vf ≈ 0.7 V · Schottky ≈ 0.3 V"
      lines={[
        { t: 'Bench check (Build It): 5.0 V → 0.7 V on the 1N4007, 4.3 V on 1 kΩ, I = 4.3 mA', b: true },
        { t: 'Bridge tax: two diodes conduct at once → peaks lose 2 × 0.7 V = 1.4 V.', c: DIM },
        { t: 'Reverse bias: I ≈ 0 — the DMM diode test reads OL (Measure It).' },
      ]}
    />
  </Svg>
);

/* ================= Folder 01, Lesson 1: Voltage pressure ================= */

export const VoltagePressureDiagram: React.FC = () => (
  <Svg title="Voltage measured across a 9 volt battery: a voltmeter in parallel on the two terminals, red probe on plus, black on minus, and voltage defined as energy per charge, V equals W over Q" h={628}>
    <Title>Voltage: the push between two terminals</Title>
    {/* battery, left */}
    <BatteryV x={120} yTop={110} yBot={300} />
    <text x="120" y="92" textAnchor="middle" fontSize="17" fontWeight="700" fill={COPPER}>+ terminal</text>
    <text x="120" y="336" textAnchor="middle" fontSize="17" fontWeight="700" fill={DIM}>− terminal · 0 V reference</text>
    <text x="52" y="212" fontSize="15.5" fontWeight="700" fill={INK}>9 V</text>
    <text x="30" y="236" fontSize="15" fill={DIM}>battery</text>
    <text x="196" y="196" fontSize="15" fill={DIM}>chemical charge pump:</text>
    <text x="196" y="220" fontSize="15" fill={DIM}>electrons piled up at −,</text>
    <text x="196" y="244" fontSize="15" fill={DIM}>missing at +</text>
    {/* meter leads: red from + terminal to DMM, black from − terminal to DMM */}
    <path d="M120 110 H470 V150" fill="none" stroke="#F87171" strokeWidth="3" />
    <path d="M120 300 H430 V286" fill="none" stroke={DIM} strokeWidth="3" />
    <Dot cx={120} cy={110} color="#F87171" />
    <Dot cx={120} cy={300} color={DIM} />
    <text x="300" y="96" fontSize="15" fontWeight="700" fill="#F87171">red probe → (+)</text>
    <text x="252" y="322" fontSize="15" fontWeight="700" fill={DIM}>black probe → COM (−)</text>
    {/* DMM body */}
    <rect x="430" y="150" width="230" height="150" rx="14" fill={PANEL} stroke={EDGE} strokeWidth="2.5" />
    <rect x="452" y="168" width="186" height="52" rx="8" fill={PANEL2} stroke={COPPER2} strokeWidth="2" />
    <text x="545" y="205" textAnchor="middle" fontSize="26" fontWeight="700" fill={GREEN}>9.3 V</text>
    <text x="545" y="248" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>DMM — DC Volts mode</text>
    <text x="545" y="274" textAnchor="middle" fontSize="15" fill={DIM}>dial on V (solid + dashed line)</text>
    <text x="24" y="382" fontSize="15.5" fill={INK}>Voltage is measured ACROSS two points: the meter sits in parallel on the terminals —</text>
    <text x="24" y="406" fontSize="15.5" fill={INK}>it is not part of a loop, and (ideally) no current flows through it.</text>
    <text x="24" y="438" fontSize="15" fill={DIM}>Fresh 9 V battery reads 9.2–9.6 V · depleted: below 7.5 V · probes swapped: −9.3 V</text>
    <text x="24" y="462" fontSize="15" fill={DIM}>(the minus sign only says the red probe is now on the lower-potential terminal).</text>
    <FormulaPanel
      y={484}
      header="WHAT A VOLT IS — V = W / Q  (energy per unit charge)"
      lines={[
        { t: '1 volt = 1 joule of work per 1 coulomb of charge moved (V = W / Q).', b: true },
        { t: 'So the 9 V battery hands every coulomb 9 J of energy to spend in the loop.', c: DIM },
        { t: 'Power follows at once: P = V × I — energy per second delivered to the load.' },
      ]}
    />
  </Svg>
);

/* ================= Folder 01, Lesson 2: Ohm's Law ================= */

export const OhmsLawDiagram: React.FC = () => {
  // I–R graph at fixed 12 V: plot area x 150..640 (R 0..2000 Ω), y 596..766 (I 0..60 mA)
  const px = (r: number) => 150 + (r / 2000) * 490;
  const py = (i: number) => 766 - (i / 60) * 170;
  let curve = `M${px(60)} ${py(60)}`;
  for (let r = 80; r <= 2000; r += 40) curve += ` L${px(r).toFixed(1)} ${py(12000 / r).toFixed(1)}`;
  return (
    <Svg title="Ohm's Law loop: 12 volts across 240 ohms gives 50 milliamps and 0.60 watts, with a current versus resistance graph at 12 volts marking 240 ohms 50 milliamps, 1 kilo-ohm 12 milliamps and 2 kilo-ohms 6 milliamps" h={852}>
      <Title>Ohm's Law: one loop, three linked quantities</Title>
      {/* loop schematic */}
      <path d="M150 110 H560 V250 H150 Z" fill="none" stroke={WIRE} strokeWidth="3" />
      <BatteryV x={150} yTop={110} yBot={250} />
      <text x="30" y="168" fontSize="16" fontWeight="700" fill={COPPER}>+12 V</text>
      <text x="30" y="216" fontSize="15" fill={DIM}>DC source</text>
      <ResistorH cx={355} y={110} />
      <text x="355" y="76" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R = 240 Ω</text>
      {/* ammeter in the right leg */}
      <circle cx="560" cy="180" r="24" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
      <text x="560" y="188" textAnchor="middle" fontSize="19" fontWeight="700" fill={SKY}>A</text>
      <text x="560" y="240" textAnchor="middle" fontSize="15" fill={DIM}>ammeter in series</text>
      {/* current arrow on bottom leg */}
      <path d="M470 250 H300" stroke={GREEN} strokeWidth="3.5" markerEnd="url(#arr-ohm)" />
      <defs>
        <marker id="arr-ohm" markerWidth="10" markerHeight="10" refX="7" refY="3" orient="auto">
          <path d="M0,0 L8,3 L0,6 Z" fill={GREEN} />
        </marker>
      </defs>
      <text x="385" y="278" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>I = 50 mA</text>
      <text x="24" y="322" fontSize="15.5" fill={INK}>Same loop, three questions — fix any two of V, I, R and the third is decided.</text>
      <FormulaPanel
        y={340}
        header="OHM'S LAW — V = I × R · P = V × I = I²R"
        lines={[
          { t: 'Worked loop: I = V / R = 12 V / 240 Ω = 0.05 A = 50 mA', b: true },
          { t: 'Heat: P = V × I = 12 V × 0.05 A = 0.60 W — check the rating!', c: DIM },
          { t: 'Bench warning: 100 Ω on 12 V → P = V²/R = 1.44 W — a ¼ W part burns!' },
        ]}
      />
      {/* I vs R graph */}
      <text x="150" y="540" fontSize="16" fontWeight="700" fill={INK}>Current vs resistance at a fixed 12 V — the squeeze-the-hose curve</text>
      <path d="M150 596 V766 H640" fill="none" stroke={LINE} strokeWidth="2.5" />
      <text x="138" y="600" textAnchor="end" fontSize="15" fill={DIM}>60</text>
      <text x="138" y="682" textAnchor="end" fontSize="15" fill={DIM}>30</text>
      <text x="138" y="770" textAnchor="end" fontSize="15" fill={DIM}>0</text>
      <text x="60" y="686" fontSize="15" fill={DIM} transform="rotate(-90 60 686)" textAnchor="middle">current I (mA)</text>
      <text x="150" y="796" fontSize="15" fill={DIM}>0</text>
      <text x={px(1000)} y="796" textAnchor="middle" fontSize="15" fill={DIM}>1 kΩ</text>
      <text x={px(2000)} y="796" textAnchor="middle" fontSize="15" fill={DIM}>2 kΩ</text>
      <text x="470" y="820" fontSize="15" fill={DIM}>resistance R →</text>
      <path d={curve} fill="none" stroke={SKY} strokeWidth="3.5" />
      <Dot cx={px(240)} cy={py(50)} />
      <Dot cx={px(1000)} cy={py(12)} />
      <Dot cx={px(2000)} cy={py(6)} />
      <text x={px(240) + 14} y={py(50) - 8} fontSize="15.5" fontWeight="700" fill={INK}>240 Ω → 50 mA</text>
      <text x={px(1000) - 10} y={py(12) - 26} fontSize="15.5" fontWeight="700" fill={INK}>1 kΩ → 12 mA</text>
      <text x={px(2000)} y={py(6) - 26} textAnchor="end" fontSize="15.5" fontWeight="700" fill={INK}>2 kΩ → 6 mA</text>
      <text x="24" y="846" fontSize="15" fill={DIM}>How to read: pick R below, rise to the curve, read I at left. Double R → half I.</text>
    </Svg>
  );
};

/* ================= Folder 01, Lesson 3: KCL & KVL ================= */

export const KclKvlDiagram: React.FC = () => (
  <Svg title="Kirchhoff network: 10 volt source, R1 1 kilo-ohm in series carrying 6.67 milliamps, node A at 3.33 volts splitting into R2 and R3 of 1 kilo-ohm each carrying 3.33 milliamps each, KCL and KVL both balancing" h={716}>
    <Title>KCL &amp; KVL: charge and energy both balance</Title>
    {/* top rail: source + -> R1 -> Node A -> branch tops */}
    <path d="M140 120 H680" fill="none" stroke={WIRE} strokeWidth="3" />
    {/* bottom rail */}
    <path d="M140 330 H680" fill="none" stroke={WIRE} strokeWidth="3" />
    {/* source on left leg */}
    <path d="M140 120 V330" fill="none" stroke={WIRE} strokeWidth="3" />
    <BatteryV x={140} yTop={120} yBot={330} />
    <text x="132" y="212" textAnchor="end" fontSize="16" fontWeight="700" fill={COPPER}>+10 V</text>
    <text x="132" y="266" textAnchor="end" fontSize="15" fill={DIM}>DC source</text>
    {/* R1 on top rail */}
    <ResistorH cx={290} y={120} />
    <text x="290" y="86" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R1 = 1 kΩ</text>
    <text x="216" y="106" fontSize="15" fontWeight="700" fill={COPPER}>+</text>
    <text x="356" y="106" fontSize="15" fontWeight="700" fill={COPPER}>−</text>
    <text x="290" y="162" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={COPPER}>V_R1 = 6.67 V</text>
    {/* I_total arrow */}
    <path d="M395 120 H470" stroke={GREEN} strokeWidth="3.5" markerEnd="url(#arr-kcl)" />
    <defs>
      <marker id="arr-kcl" markerWidth="10" markerHeight="10" refX="7" refY="3" orient="auto">
        <path d="M0,0 L8,3 L0,6 Z" fill={GREEN} />
      </marker>
    </defs>
    <text x="432" y="102" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={GREEN}>I_total = 6.67 mA</text>
    {/* Node A */}
    <Dot cx={510} cy={120} color={COPPER} />
    <text x="510" y="80" textAnchor="middle" fontSize="17" fontWeight="700" fill={COPPER}>NODE A</text>
    <text x="528" y="102" fontSize="15.5" fontWeight="700" fill={SKY}>V_A = 3.33 V to GND</text>
    {/* branch R2 — labels on its left */}
    <path d="M510 120 V330" stroke={WIRE} strokeWidth="3" fill="none" />
    <ResistorV x={510} cy={225} />
    <text x="492" y="196" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>R2 = 1 kΩ</text>
    <text x="492" y="224" textAnchor="end" fontSize="15.5" fontWeight="700" fill={GREEN}>I2 = 3.33 mA ↓</text>
    <text x="492" y="250" textAnchor="end" fontSize="15" fill={DIM}>V_R2 = 3.33 V</text>
    {/* branch R3 — labels on its left, clear of R2's body */}
    <path d="M655 120 V330" stroke={WIRE} strokeWidth="3" fill="none" />
    <ResistorV x={655} cy={225} />
    <text x="637" y="196" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>R3 = 1 kΩ</text>
    <text x="637" y="224" textAnchor="end" fontSize="15.5" fontWeight="700" fill={GREEN}>I3 = 3.33 mA ↓</text>
    <text x="637" y="250" textAnchor="end" fontSize="15" fill={DIM}>V_R3 = 3.33 V</text>
    <text x="140" y="362" fontSize="15" fill={DIM}>Bottom rail = 0 V GND · power off, Node A→GND ≈ 500 Ω (R2 ∥ R3) — fault check.</text>
    <FormulaPanel
      y={384}
      header="KCL AT NODE A — Σ currents in = Σ currents out"
      lines={[
        { t: 'In: 6.67 mA · Out: I2 + I3 = 3.33 + 3.33 = 6.67 mA ✓ nothing piles up.', b: true },
        { t: 'Each branch by Ohm\u2019s Law: I = V_A / R = 3.33 V / 1 kΩ = 3.33 mA.', c: DIM },
      ]}
    />
    <FormulaPanel
      y={520}
      header="KVL AROUND THE LEFT LOOP — Σ voltages = 0"
      lines={[
        { t: '+10.0 V (source rise) − 6.67 V (drop on R1) − 3.33 V (drop on R2) = 0 ✓', b: true },
        { t: 'A full round trip returns to the starting potential — energy is conserved.', c: DIM },
      ]}
    />
    <text x="24" y="664" fontSize="15" fill={DIM}>Bench check (Measure It): V_R1 + V_A = 6.67 + 3.33 = 10.0 V — if Node A reads 10 V instead,</text>
    <text x="24" y="690" fontSize="15" fill={DIM}>R2 and R3 are open or unseated; if it reads 0 V, Node A is shorted to the GND rail.</text>
  </Svg>
);
