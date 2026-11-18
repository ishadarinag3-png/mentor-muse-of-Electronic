import React from 'react';

/**
 * Syllabus Folder 06 (Analog Filters & Signal Processing) —
 * original SVG diagrams for the folder's two syllabus-only lessons, drawn to
 * the same professional standard as syllabusDiagramsF05: proper symbols,
 * complete labels with ONLY each lesson's own values, formula panels with
 * the lesson's numbers, in-diagram titles, and the bench-panel palette
 * (#0B2016/#10291C panels, #1E4634 edge, #E6F2EA ink, copper #E8A15C/#CE7F3A,
 * PCB green #4ADE80/#34D399, sky #38BDF8, wire #B9D6C6). viewBox is 720 wide;
 * label fonts >= 15 keep text readable on phones.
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

const Ground: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g stroke={WIRE} strokeWidth="3">
    <path d={`M${x} ${y} V${y + 12}`} />
    <path d={`M${x - 16} ${y + 12} H${x + 16} M${x - 10} ${y + 20} H${x + 10} M${x - 4} ${y + 28} H${x + 4}`} />
  </g>
);

/** IEC resistor on a horizontal wire at y, centred on cx. */
const ResistorH: React.FC<{ cx: number; y: number; w?: number }> = ({ cx, y, w = 80 }) => (
  <rect x={cx - w / 2} y={y - 15} width={w} height="30" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
);

/** Three Measure It reading boxes in a row. */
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

/* ============ Folder 06: RC low-pass circuit, primary ============ */

export const RcLowpassDiagram: React.FC = () => (
  <Svg title="RC low-pass filter: signal generator through a 1.6 kilo-ohm resistor to the output node, a 100 nanofarad capacitor from that node to ground, cutoff about 1 kilohertz, with the lesson bench readings 1.00 volts peak-to-peak at 100 hertz, 0.707 at 1 kilohertz and 0.10 at 10 kilohertz" h={672}>
    <Title>RC low-pass filter: a frequency-dependent divider</Title>
    {/* main signal path */}
    <text x="24" y="166" fontSize="16" fontWeight="700" fill={SKY}>Vin</text>
    <text x="24" y="190" fontSize="15" fill={DIM}>SigGen · 1.0 Vpp</text>
    <text x="24" y="212" fontSize="15" fill={DIM}>Scope Ch1 here</text>
    <path d="M78 160 H125 M215 160 H330 M330 160 H612" stroke={WIRE} strokeWidth="3" fill="none" />
    <ResistorH cx={170} y={160} w={90} />
    <text x="170" y="136" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK}>R = 1.6 kΩ</text>
    <Dot cx={330} cy={160} />
    <text x="628" y="166" fontSize="16" fontWeight="700" fill={GREEN}>Vout</text>
    <text x="470" y="136" textAnchor="middle" fontSize="15" fill={DIM}>Scope Ch2 on the output node</text>
    {/* capacitor branch */}
    <path d="M330 160 V226 M330 247 V300" stroke={WIRE} strokeWidth="3" fill="none" />
    <path d="M300 233 H360" stroke={INK} strokeWidth="3.5" />
    <path d="M300 247 H360" stroke={INK} strokeWidth="3.5" />
    <Ground x={330} y={300} />
    <text x="376" y="228" fontSize="15.5" fontWeight="700" fill={INK}>C = 100 nF</text>
    <text x="376" y="252" fontSize="15" fill={DIM}>shunt to GND</text>
    <text x="376" y="286" fontSize="15" fill={DIM}>Xc = 1 / (2πfC)</text>
    {/* mechanism notes */}
    <text x="24" y="382" fontSize="15.5" fill={INK}>LOW f: Xc is huge — almost nothing is lost to GND, so Vout ≈ Vin.</text>
    <text x="24" y="408" fontSize="15.5" fill={INK}>HIGH f: Xc falls toward zero — the capacitor shorts the noise to GND.</text>
    <text x="24" y="434" fontSize="15.5" fill={INK}>AT fc: Xc ≈ R, the divider halves the power — Vout = 0.707 × Vin, lag −45°.</text>
    <ReadingBoxes
      y={452}
      items={[
        { f: '100 Hz', v: '1.00 Vpp', d: 'phase ≈ 0°' },
        { f: '1 kHz = fc', v: '0.707 Vpp', d: '−3 dB · phase −45°' },
        { f: '10 kHz', v: '0.10 Vpp', d: '−20 dB · phase ≈ −84.3°' },
      ]}
    />
    <FormulaPanel
      y={540}
      header="CUTOFF — fc = 1 / (2πRC) · the −3 dB point (70.7% amplitude, −45° phase)"
      lines={[
        { t: 'Build It: fc = 1 / (2π × 1.6 kΩ × 100 nF) ≈ 1.0 kHz', b: true },
        { t: 'Visual-diagram example: R = 1 kΩ, C = 100 nF → fc = 1.59 kHz' },
        { t: 'Practice check: fc = 1 kHz with C = 100 nF needs R = 1.59 kΩ (≈ 1.6 kΩ).', c: DIM },
      ]}
    />
  </Svg>
);

/* ============ Folder 06: RC Bode magnitude + phase, process ============ */

export const RcBodeDiagram: React.FC = () => (
  <Svg title="Bode plot of the RC low-pass filter with cutoff near 1 kilohertz: magnitude flat at 0 decibels then falling at minus 20 decibels per decade through the lesson points 1.00 volts at 100 hertz, 0.707 volts minus 3 decibels at 1 kilohertz and 0.10 volts minus 20 decibels at 10 kilohertz, and phase falling to minus 45 degrees at cutoff and toward the minus 90 degree asymptote, reaching about minus 84.3 degrees at 10 kilohertz" h={692}>
    <Title>Bode plot: flat, then −20 dB per decade</Title>
    <text x="24" y="80" fontSize="15.5" fontWeight="700" fill={COPPER}>MAGNITUDE — |H| in dB, log frequency axis (Build It values, fc ≈ 1.0 kHz)</text>
    {/* magnitude axes + grid */}
    <path d="M110 120 H650 M110 210 H650 M110 300 H650" stroke={EDGE} strokeWidth="1.5" />
    <path d="M110 120 V300 M650 120 V300" stroke={LINE} strokeWidth="2" />
    <path d="M290 120 V300" stroke={COPPER2} strokeWidth="2" strokeDasharray="6 4" />
    <text x="100" y="126" textAnchor="end" fontSize="15" fill={DIM}>0 dB</text>
    <text x="100" y="216" textAnchor="end" fontSize="15" fill={DIM}>−20</text>
    <text x="100" y="306" textAnchor="end" fontSize="15" fill={DIM}>−40</text>
    <text x="302" y="106" fontSize="15" fontWeight="700" fill={COPPER}>fc ≈ 1.0 kHz</text>
    {/* asymptote (dashed) */}
    <path d="M110 120 H290 L650 300" stroke={LINE} strokeWidth="2" strokeDasharray="5 5" fill="none" />
    {/* true curve from |H| = 1/sqrt(1+(f/fc)^2) */}
    <path d="M110 120 L164 121 L236 124 L290 134 L344 151 L416 184 L470 210 L524 237 L596 273 L650 300" stroke={GREEN} strokeWidth="3.5" fill="none" />
    <Dot cx={110} cy={120} color={GREEN} />
    <Dot cx={290} cy={134} color={GREEN} />
    <Dot cx={470} cy={210} color={GREEN} />
    <text x="118" y="106" fontSize="15" fontWeight="700" fill={INK}>100 Hz · 1.00 Vpp · 0 dB</text>
    <text x="282" y="160" textAnchor="end" fontSize="15" fontWeight="700" fill={INK}>1 kHz · 0.707 Vpp · −3 dB</text>
    <text x="478" y="196" fontSize="15" fontWeight="700" fill={INK}>10 kHz · 0.10 Vpp · −20 dB</text>
    <text x="520" y="262" fontSize="15.5" fontWeight="700" fill={GREEN}>slope −20 dB/decade</text>
    <text x="110" y="326" textAnchor="middle" fontSize="15" fill={DIM}>100 Hz</text>
    <text x="290" y="326" textAnchor="middle" fontSize="15" fill={DIM}>1 kHz</text>
    <text x="470" y="326" textAnchor="middle" fontSize="15" fill={DIM}>10 kHz</text>
    <text x="650" y="326" textAnchor="middle" fontSize="15" fill={DIM}>100 kHz</text>
    {/* phase plot */}
    <text x="24" y="372" fontSize="15.5" fontWeight="700" fill={COPPER}>PHASE — θ(f) = −arctan(f / fc)</text>
    <path d="M110 396 H650 M110 446 H650 M110 496 H650" stroke={EDGE} strokeWidth="1.5" />
    <path d="M110 396 V496 M650 396 V496" stroke={LINE} strokeWidth="2" />
    <path d="M290 396 V496" stroke={COPPER2} strokeWidth="2" strokeDasharray="6 4" />
    <text x="100" y="402" textAnchor="end" fontSize="15" fill={DIM}>0°</text>
    <text x="100" y="452" textAnchor="end" fontSize="15" fill={DIM}>−45°</text>
    <text x="100" y="502" textAnchor="end" fontSize="15" fill={DIM}>−90°</text>
    <path d="M110 402 L164 405 L236 417 L290 446 L344 467 L416 487 L470 492 L524 495 L596 496 L650 496" stroke={SKY} strokeWidth="3.5" fill="none" />
    <Dot cx={290} cy={446} color={SKY} />
    <Dot cx={470} cy={492} color={SKY} />
    <text x="298" y="438" fontSize="15" fontWeight="700" fill={INK}>−45° at fc</text>
    <text x="478" y="482" fontSize="15" fontWeight="700" fill={INK}>≈ −84.3° at 10 kHz</text>
    <text x="110" y="522" textAnchor="middle" fontSize="15" fill={DIM}>100 Hz</text>
    <text x="290" y="522" textAnchor="middle" fontSize="15" fill={DIM}>1 kHz</text>
    <text x="470" y="522" textAnchor="middle" fontSize="15" fill={DIM}>10 kHz</text>
    <text x="650" y="522" textAnchor="middle" fontSize="15" fill={DIM}>100 kHz</text>
    <text x="24" y="556" fontSize="15.5" fill={INK}>The three dots on each curve are the lesson's Measure It readings; the curves</text>
    <text x="24" y="582" fontSize="15.5" fill={INK}>between them are the lesson's own formulas, plotted — not extra bench data.</text>
    <FormulaPanel
      y={598}
      header="TRANSFER — |H(jω)| = 1 / √(1 + (f/fc)²)"
      lines={[
        { t: 'At f = fc: |H| = 1/√2 ≈ 0.707 → −3.01 dB — half the power is gone.', b: true },
        { t: 'One pole: −20 dB/decade (−6 dB/octave) · group delay τg = RC / (1 + (ωRC)²).' },
      ]}
    />
  </Svg>
);

/* ============ Folder 06: Sallen-Key circuit, primary ============ */

export const SallenKeyDiagram: React.FC = () => (
  <Svg title="Unity-gain Sallen-Key low-pass filter: input through R1 11.3 kilo-ohms to node A, through R2 11.3 kilo-ohms to pin 3 of a TL072, C2 10 nanofarads from pin 3 to ground, C1 20 nanofarads from node A back to the output, pin 1 tied to pin 2 for unity gain, cutoff 1.0 kilohertz and minus 40 decibels per decade" h={692}>
    <Title>Sallen-Key low-pass: two poles, no inductors</Title>
    {/* C1 bootstrap path (behind labels) */}
    <path d="M250 200 V120 H413 M439 120 H610" stroke={WIRE} strokeWidth="3" fill="none" />
    <path d="M413 100 V140 M439 100 V140" stroke={INK} strokeWidth="3.5" />
    <text x="426" y="86" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={COPPER}>C1 = 20 nF — bootstrap to output</text>
    {/* input path */}
    <text x="24" y="206" fontSize="16" fontWeight="700" fill={SKY}>Vin</text>
    <path d="M64 200 H108 M192 200 H288 M372 200 H395 V252 H440" stroke={WIRE} strokeWidth="3" fill="none" />
    <ResistorH cx={150} y={200} w={84} />
    <ResistorH cx={330} y={200} w={84} />
    <text x="150" y="176" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK}>R1 = 11.3 kΩ</text>
    <text x="330" y="176" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK}>R2 = 11.3 kΩ</text>
    <Dot cx={250} cy={200} />
    <text x="250" y="238" textAnchor="middle" fontSize="15" fill={DIM}>node A</text>
    {/* C2 branch from the (+) node */}
    <Dot cx={395} cy={252} />
    <path d="M395 252 V296 M395 317 V352" stroke={WIRE} strokeWidth="3" fill="none" />
    <path d="M365 303 H425" stroke={INK} strokeWidth="3.5" />
    <path d="M365 317 H425" stroke={INK} strokeWidth="3.5" />
    <Ground x={395} y={352} />
    <text x="379" y="298" textAnchor="end" fontSize="15.5" fontWeight="700" fill={INK}>C2 = 10 nF</text>
    <text x="388" y="240" textAnchor="end" fontSize="15.5" fontWeight="700" fill={SKY}>Pin 3 (+)</text>
    {/* op-amp triangle */}
    <polygon points="440,150 440,290 570,220" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="452" y="196" fontSize="20" fontWeight="700" fill={INK}>−</text>
    <text x="452" y="260" fontSize="20" fontWeight="700" fill={INK}>+</text>
    <text x="492" y="228" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK}>TL072</text>
    {/* output + C1 return */}
    <path d="M570 220 H650" stroke={WIRE} strokeWidth="3" />
    <path d="M610 120 V220" stroke={WIRE} strokeWidth="3" fill="none" />
    <Dot cx={610} cy={220} />
    <text x="658" y="226" fontSize="16" fontWeight="700" fill={GREEN}>Vout</text>
    <text x="600" y="196" textAnchor="end" fontSize="15" fill={DIM}>Pin 1</text>
    {/* unity-gain feedback: below the op-amp, up the left side with a hop
        over the Pin 3 wire (crossing without a dot = no connection) */}
    <path d="M610 220 V306 H432 M432 306 V262 M432 242 V188 H440" stroke={WIRE} strokeWidth="3" fill="none" />
    <text x="696" y="334" textAnchor="end" fontSize="15.5" fontWeight="700" fill={COPPER}>Pin 1 → Pin 2: unity-gain feedback</text>
    <text x="24" y="330" fontSize="15" fill={DIM}>Power (Build It): Pin 8 → +12 V · Pin 4 → −12 V</text>
    <text x="24" y="354" fontSize="15" fill={DIM}>100 nF decoupling at each power pin.</text>
    {/* mechanism notes */}
    <text x="24" y="398" fontSize="15.5" fill={INK}>C1 feeds the output back to node A: near fc it cancels the loss that rounds</text>
    <text x="24" y="424" fontSize="15.5" fill={INK}>off a passive knee — the passband stays flat. The buffer stops the second</text>
    <text x="24" y="450" fontSize="15.5" fill={INK}>RC stage loading the first, the failure of two cascaded passive filters.</text>
    <ReadingBoxes
      y={466}
      items={[
        { f: '100 Hz', v: '1.00 Vpp', d: '0 dB · 0° phase' },
        { f: '1.0 kHz = fc', v: '0.707 Vpp', d: '−3 dB · −90° phase' },
        { f: '10 kHz', v: '0.010 Vpp', d: '−40 dB · 1/100th in' },
      ]}
    />
    <FormulaPanel
      y={554}
      header="DESIGN — fc = 1 / (2π√(R1·R2·C1·C2)) · Butterworth Q = 0.707"
      lines={[
        { t: 'R1 = R2 = 11.3 kΩ E96 · C1 = 20 nF · C2 = 10 nF → fc ≈ 996 Hz ≈ 1.0 kHz', b: true },
        { t: 'Roll-off: two poles × −20 dB/decade = −40 dB/decade (−12 dB/octave).' },
        { t: 'Measure It warning: a peak > 1.5 Vpp near fc means Q > 1.0 — C1 too large.', c: COPPER },
      ]}
    />
    <text x="24" y="686" fontSize="15" fill={DIM}>No inductor anywhere — one op-amp stage does the work of a bulky LC filter.</text>
  </Svg>
);

/* ============ Folder 06: Sallen-Key vs RC Bode comparison, process ============ */

export const SallenKeyBodeDiagram: React.FC = () => (
  <Svg title="Bode comparison: the second-order Sallen-Key filter falls at minus 40 decibels per decade while the first-order RC filter falls at minus 20, both passing 1.00 volts at 100 hertz and 0.707 volts at the 1 kilohertz cutoff, but at 10 kilohertz the Sallen-Key passes only 0.010 volts against the RC filter 0.10 volts" h={618}>
    <Title>Why two poles win: −40 dB/decade vs −20</Title>
    <text x="24" y="80" fontSize="15.5" fontWeight="700" fill={COPPER}>MAGNITUDE — both filters share fc = 1.0 kHz and the −3 dB point</text>
    {/* legend */}
    <path d="M110 100 H160" stroke={GREEN} strokeWidth="3.5" />
    <text x="168" y="106" fontSize="15" fontWeight="700" fill={INK}>2nd-order Sallen-Key (this lesson)</text>
    <path d="M440 100 H490" stroke={DIM} strokeWidth="3" strokeDasharray="6 4" />
    <text x="498" y="106" fontSize="15" fontWeight="700" fill={INK}>1st-order RC</text>
    {/* axes + grid: 0 dB at y=130, 3 px/dB, -80 dB at y=370 */}
    <path d="M110 130 H650 M110 190 H650 M110 250 H650 M110 310 H650 M110 370 H650" stroke={EDGE} strokeWidth="1.5" />
    <path d="M110 130 V370 M650 130 V370" stroke={LINE} strokeWidth="2" />
    <path d="M290 130 V370" stroke={COPPER2} strokeWidth="2" strokeDasharray="6 4" />
    <text x="100" y="136" textAnchor="end" fontSize="15" fill={DIM}>0 dB</text>
    <text x="100" y="196" textAnchor="end" fontSize="15" fill={DIM}>−20</text>
    <text x="100" y="256" textAnchor="end" fontSize="15" fill={DIM}>−40</text>
    <text x="100" y="316" textAnchor="end" fontSize="15" fill={DIM}>−60</text>
    <text x="100" y="376" textAnchor="end" fontSize="15" fill={DIM}>−80</text>
    {/* 1st-order curve (dashed) */}
    <path d="M110 130 L236 133 L290 139 L416 175 L470 190 L596 235 L650 250" stroke={DIM} strokeWidth="3" strokeDasharray="7 5" fill="none" />
    {/* 2nd-order Butterworth curve |H| = 1/sqrt(1+(f/fc)^4) */}
    <path d="M110 130 L236 131 L290 139 L344 167 L416 214 L470 250 L524 286 L596 334 L650 370" stroke={GREEN} strokeWidth="3.5" fill="none" />
    <Dot cx={110} cy={130} color={GREEN} />
    <Dot cx={290} cy={139} color={GREEN} />
    <Dot cx={470} cy={250} color={GREEN} />
    <Dot cx={470} cy={190} color={DIM} />
    <text x="118" y="158" fontSize="15" fontWeight="700" fill={INK}>100 Hz · both 1.00 Vpp</text>
    <text x="282" y="184" textAnchor="end" fontSize="15" fontWeight="700" fill={INK}>both 0.707 Vpp · −3 dB</text>
    <text x="478" y="182" fontSize="15" fontWeight="700" fill={DIM}>RC: 0.10 Vpp · −20 dB</text>
    <text x="478" y="276" fontSize="15" fontWeight="700" fill={INK}>Sallen-Key: 0.010 Vpp · −40 dB</text>
    <text x="540" y="330" fontSize="15.5" fontWeight="700" fill={GREEN}>−40 dB/decade</text>
    <text x="540" y="202" fontSize="15" fontWeight="700" fill={DIM}>−20 dB/dec</text>
    <text x="110" y="396" textAnchor="middle" fontSize="15" fill={DIM}>100 Hz</text>
    <text x="290" y="396" textAnchor="middle" fontSize="15" fill={DIM}>1 kHz</text>
    <text x="470" y="396" textAnchor="middle" fontSize="15" fill={DIM}>10 kHz</text>
    <text x="650" y="396" textAnchor="middle" fontSize="15" fill={DIM}>100 kHz</text>
    <text x="24" y="438" fontSize="15.5" fill={INK}>Passband: Butterworth — maximally flat, no ripple, right up to fc (Q = 0.707).</text>
    <text x="24" y="464" fontSize="15.5" fill={INK}>Phase at fc is exactly −90° (Measure It): −45° per pole, two poles.</text>
    <FormulaPanel
      y={484}
      header="TRANSFER — H(s) = ω0² / (s² + (ω0/Q)s + ω0²)"
      lines={[
        { t: 'At 10 kHz the Sallen-Key passes 0.010 Vpp where the RC passes 0.10 Vpp — 10× less noise.', b: true },
        { t: 'Damping ζ = 1 / (2Q); with Q = 0.707 the knee is sharp but never peaks.' },
      ]}
    />
  </Svg>
);
