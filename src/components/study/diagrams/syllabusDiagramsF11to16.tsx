import React from 'react';

/**
 * Syllabus Folders 11–16 — original SVG diagrams for the six syllabus-only
 * lessons (flyback snubber, impedance matching, superheterodyne, PN junction,
 * CMOS sizing, PCB return current), drawn to the same professional standard
 * as syllabusDiagramsF10: proper symbols / block diagrams, formula panels
 * with ONLY each lesson's own values, in-diagram titles, bench-panel palette
 * (#0B2016/#10291C panels, #1E4634 edge, #E6F2EA ink, copper #E8A15C/#CE7F3A,
 * PCB green #4ADE80/#34D399, sky #38BDF8, wire #B9D6C6). viewBox is 720 wide;
 * label fonts >= 15 keep text readable on phones. No photos in this batch:
 * every lesson teaches invisible behaviour (spikes, reflections, mixing,
 * band bending, mobility, return paths) that a still photo cannot show.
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

/** Transformer primary: two vertical coil humps on a vertical wire. */
const CoilV: React.FC<{ x: number; y1: number; y2: number }> = ({ x, y1, y2 }) => {
  const n = 4;
  const seg = (y2 - y1) / n;
  const r = seg / 2;
  let d = `M${x} ${y1}`;
  for (let i = 0; i < n; i++) d += ` a ${r + 4} ${r} 0 0 1 0 ${seg}`;
  return <path d={d} stroke={WIRE} strokeWidth="3.5" fill="none" />;
};

/* ============ Folder 11: flyback RCD snubber, primary ============ */

export const FlybackSnubberDiagram: React.FC = () => (
  <Svg title="Flyback primary side with RCD snubber clamp: the 320 volt DC rail feeds the primary winding down to the MOSFET drain; the snubber branch of UF4007 diode in series with the parallel 68 kilo-ohm resistor and 2.2 nanofarad capacitor returns from the drain to the rail, so leakage energy charges the capacitor and bleeds away in the resistor instead of spiking the drain past 500 volts" h={800}>
    <Title>Flyback primary + RCD clamp: give the spike somewhere to go</Title>
    {/* HV rail */}
    <path d="M60 120 H620" stroke={WIRE} strokeWidth="3.5" />
    <text x="24" y="96" fontSize="16" fontWeight="700" fill={SKY}>+ HV DC rail = 320 V (rectified mains — SIMULATION-ONLY)</text>
    {/* primary winding branch at x=470 */}
    <path d="M470 120 V160" stroke={WIRE} strokeWidth="3" />
    <CoilV x={470} y1={160} y2={300} />
    <path d="M470 300 V400" stroke={WIRE} strokeWidth="3" />
    <text x="500" y="200" fontSize="16" fontWeight="700" fill={INK}>PRIMARY</text>
    <text x="500" y="224" fontSize="15" fill={DIM}>winding Np</text>
    <text x="500" y="252" fontSize="15" fill={DIM}>L_leak ≈ 2–5% of Lp</text>
    <text x="500" y="276" fontSize="15" fill={DIM}>(flux that misses Ns)</text>
    {/* core + secondary hint */}
    <path d="M516 160 V300" stroke={LINE} strokeWidth="3" strokeDasharray="7 5" />
    <path d="M532 160 V300" stroke={LINE} strokeWidth="3" strokeDasharray="7 5" />
    <text x="500" y="330" fontSize="15" fill={DIM}>gapped ferrite core</text>
    <text x="500" y="354" fontSize="15" fill={DIM}>→ Ns secondary (not shown)</text>
    {/* snubber branch at x=170: diode (anode at drain) up to R||C to rail */}
    <path d="M170 120 V196" stroke={WIRE} strokeWidth="3" />
    {/* R || C: two parallel vertical paths between y196 and y268 */}
    <path d="M140 196 H200 M140 268 H200 M140 196 V268 M200 196 V268" stroke={WIRE} strokeWidth="2.5" />
    <rect x="124" y="216" width="32" height="34" rx="5" fill={PANEL2} stroke={COPPER} strokeWidth="2.5" />
    <path d="M186 222 H214 M186 240 H214" stroke={COPPER} strokeWidth="3.5" />
    <path d="M170 268 V300" stroke={WIRE} strokeWidth="3" />
    {/* diode: anode bottom (to drain), cathode top */}
    <polygon points="170,300 154,326 186,326" fill={PANEL2} stroke={COPPER} strokeWidth="2.5" />
    <path d="M154 300 H186" stroke={COPPER} strokeWidth="3.5" />
    <path d="M170 326 V400" stroke={WIRE} strokeWidth="3" />
    <text x="60" y="190" fontSize="15.5" fontWeight="700" fill={COPPER}>R_snub ∥ C_snub</text>
    <text x="216" y="222" fontSize="15.5" fontWeight="700" fill={INK}>R = 68 kΩ · 2 W</text>
    <text x="216" y="246" fontSize="15.5" fontWeight="700" fill={INK}>C = 2.2 nF · 1 kV</text>
    <text x="60" y="352" fontSize="15.5" fontWeight="700" fill={COPPER}>D_snub · UF4007</text>
    <text x="60" y="376" fontSize="15" fill={DIM}>1000 V · 1 A · 75 ns</text>
    <text x="60" y="400" fontSize="15" fill={DIM}>anode ↓ to drain</text>
    {/* drain node + MOSFET */}
    <path d="M170 400 H470" stroke={WIRE} strokeWidth="3" />
    <Dot cx={470} cy={400} />
    <Dot cx={170} cy={400} />
    <text x="300" y="428" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={COPPER}>DRAIN node — the spike appears HERE</text>
    <path d="M470 400 V440" stroke={WIRE} strokeWidth="3" />
    <rect x="404" y="440" width="132" height="46" rx="8" fill={PANEL2} stroke={GREEN} strokeWidth="2.5" />
    <text x="470" y="469" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>MOSFET · 600 V</text>
    <path d="M470 486 V540" stroke={WIRE} strokeWidth="3" />
    <path d="M60 540 H620" stroke={LINE} strokeWidth="3" />
    <Gnd x={470} y={548} />
    <text x="496" y="562" fontSize="15" fill={DIM}>primary GND</text>
    {/* spike path legend */}
    <path d="M24 592 H64" stroke={RED} strokeWidth="4" />
    <text x="76" y="598" fontSize="15.5" fill={INK}>MOSFET OFF: leakage current goes UP through D_snub → C charges → R bleeds it</text>
    <path d="M24 622 H64" stroke={GREEN} strokeWidth="4" />
    <text x="76" y="628" fontSize="15.5" fill={INK}>MOSFET ON: D_snub reverse-biased — snubber stays out of the working cycle</text>
    <FormulaPanel
      y={648}
      header="WHY THE SPIKE, AND HOW THE PARTS ARE CHOSEN (lesson formulas)"
      lines={[
        { t: 'V = L_leak · (di/dt)  ·  E_leak = ½ · L_leak · I_peak²  — dissipated every cycle', b: true },
        { t: 'R_snub = 2·V_snub·(V_snub − V_reflected) / (L_leak·I_peak²·f_sw)', c: DIM },
        { t: 'C_snub = V_snub / (ΔV_ripple · R_snub · f_sw)  — ripple kept under 10%', c: DIM },
      ]}
    />
  </Svg>
);

/* ============ Folder 11: drain spike with / without snubber, process ============ */

export const FlybackSpikeDiagram: React.FC = () => (
  <Svg title="MOSFET drain voltage at turn-off: without a snubber the leakage spike exceeds 500 volts and destroys the 600 volt MOSFET; with the RCD snubber the drain rises to a clean flat-topped clamped plateau safely below the breakdown rating, and the rule is to keep the peak below 80 percent of VDS max" h={640}>
    <Title>The drain at turn-off: 500 V spike vs clamped plateau</Title>
    {/* axes: x 90..680, baseline y=330; 600V line y=110, 500V y=147, 320V rail y=213 */}
    <path d="M90 330 H680" stroke={LINE} strokeWidth="2" />
    <path d="M90 110 H680" stroke={RED} strokeWidth="1.5" strokeDasharray="6 5" />
    <text x="24" y="116" fontSize="15" fontWeight="700" fill={RED}>600 V</text>
    <text x="680" y="100" textAnchor="end" fontSize="15" fill={RED}>MOSFET V_DS(max) — never reach it</text>
    <path d="M90 213 H680" stroke={LINE} strokeWidth="1.5" strokeDasharray="4 4" />
    <text x="24" y="219" fontSize="15" fill={DIM}>320 V</text>
    <text x="680" y="203" textAnchor="end" fontSize="15" fill={DIM}>the DC rail itself</text>
    {/* without snubber: narrow tall spike to ~500V+ (y=130) with ringing */}
    <path d="M120 330 V250 H210 V132 L228 168 L244 140 L258 330" stroke={RED} strokeWidth="3.5" fill="none" />
    <text x="120" y="366" fontSize="15.5" fontWeight="700" fill={RED}>WITHOUT snubber</text>
    <text x="120" y="392" fontSize="15" fill={INK}>spike {'>'} 500 V in nanoseconds —</text>
    <text x="120" y="416" fontSize="15" fill={INK}>the MOSFET dies instantly</text>
    {/* with snubber: flat plateau at ~y=180 */}
    <path d="M400 330 V250 H470 V182 H620 V330" stroke={GREEN} strokeWidth="3.5" fill="none" />
    <text x="430" y="366" fontSize="15.5" fontWeight="700" fill={GREEN}>WITH RCD snubber</text>
    <text x="430" y="392" fontSize="15" fill={INK}>clean flat-topped plateau,</text>
    <text x="430" y="416" fontSize="15" fill={INK}>clamped below breakdown</text>
    <text x="486" y="168" fontSize="15" fontWeight="700" fill={GREEN}>V_snub plateau</text>
    <FormulaPanel
      y={448}
      header="THE MEASURE-IT RULE + THE SMOKING-RESISTOR WARNING"
      lines={[
        { t: 'Keep the drain peak below 80% of MOSFET V_DS(max) — else retune R_snub / C_snub.', b: true },
        { t: 'C too large (e.g. 10 nF) burns useful power — shrink toward 2.2 nF.', c: DIM },
        { t: 'Leakage > 5% of Lp? Rewind sandwich-style. Active-clamp recovers 85–95% (Go Deeper).', c: DIM },
      ]}
    />
  </Svg>
);

/* ============ Folder 12: transmission line + reflection cases, primary ============ */

export const ImpedanceMatchingDiagram: React.FC = () => (
  <Svg title="Transmission line from a 50 ohm pulse generator through a 50 ohm cable to a load: the reflection coefficient Gamma equals ZL minus Z0 over ZL plus Z0; an open load gives Gamma plus 1 and doubles the voltage, a short gives Gamma minus 1 and flips polarity, and a matched 50 ohm load gives Gamma 0 and absorbs all the wave energy" h={814}>
    <Title>A wave meets the load: match Z0 = 50 Ω, or it bounces back</Title>
    {/* line */}
    <rect x="24" y="86" width="150" height="58" rx="8" fill={PANEL2} stroke={SKY} strokeWidth="2.5" />
    <text x="99" y="112" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={SKY}>PULSE GEN</text>
    <text x="99" y="134" textAnchor="middle" fontSize="15" fill={DIM}>Zs = 50 Ω</text>
    <path d="M174 104 H520" stroke={WIRE} strokeWidth="3.5" />
    <path d="M174 126 H520" stroke={WIRE} strokeWidth="3.5" />
    <text x="347" y="88" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>50 Ω CABLE (RG58) — Z0 = √(L/C)</text>
    <path d="M250 96 L300 96" stroke={GREEN} strokeWidth="4" />
    <polygon points="300,96 288,89 288,103" fill={GREEN} />
    <text x="215" y="172" fontSize="15" fontWeight="700" fill={GREEN}>incident wave →</text>
    <path d="M444 134 L394 134" stroke={RED} strokeWidth="4" />
    <polygon points="394,134 406,127 406,141" fill={RED} />
    <text x="420" y="162" fontSize="15" fontWeight="700" fill={RED}>← reflected wave (only if ZL ≠ Z0)</text>
    <rect x="520" y="86" width="150" height="58" rx="8" fill={PANEL2} stroke={COPPER} strokeWidth="2.5" />
    <text x="595" y="112" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={COPPER}>LOAD ZL</text>
    <text x="595" y="134" textAnchor="middle" fontSize="15" fill={DIM}>antenna · input · terminator</text>
    {/* three cases */}
    {[
      { y: 196, c: RED, h: 'CASE 1 — OPEN · ZL = ∞', g: 'Γ = +1.0', lines: ['Full IN-PHASE reflection', 'voltages ADD at the end:', '1 V incident → 2 V total'] },
      { y: 196, c: SKY, h: 'CASE 2 — SHORT · ZL = 0', g: 'Γ = −1.0', lines: ['Full OUT-OF-PHASE echo', 'polarity FLIPS:', 'wave returns inverted'] },
      { y: 196, c: GREEN, h: 'CASE 3 — MATCHED · 50 Ω', g: 'Γ = 0.0', lines: ['ZERO reflection', '100% of the wave energy', 'is absorbed by the load'] },
    ].map((b, k) => (
      <g key={k}>
        <rect x={24 + k * 232} y={b.y} width="216" height="152" rx="10" fill={PANEL} stroke={b.c} strokeWidth="2" />
        <text x={40 + k * 232} y={b.y + 28} fontSize="15" fontWeight="700" fill={b.c}>{b.h}</text>
        <text x={40 + k * 232} y={b.y + 58} fontSize="17" fontWeight="700" fill={INK}>{b.g}</text>
        {b.lines.map((t, i) => (
          <text key={i} x={40 + k * 232} y={b.y + 84 + i * 24} fontSize="15" fill={DIM}>{t}</text>
        ))}
      </g>
    ))}
    <FormulaPanel
      y={376}
      header="THE THREE NUMBERS EVERY RF ENGINEER CARRIES"
      lines={[
        { t: 'Γ = (ZL − Z0) / (ZL + Z0)   ·   VSWR = (1 + |Γ|) / (1 − |Γ|)   ·   Return loss = −20·log₁₀|Γ| dB', b: true },
        { t: 'Power delivered: P_trans = P_inc · (1 − |Γ|²) — any |Γ| > 0 throws power (and data) away.', c: DIM },
        { t: 'Practice check: ZL = 150 Ω on a 50 Ω line → Γ = (150 − 50) / (150 + 50) = +0.50.', c: DIM },
      ]}
    />
    <text x="24" y="564" fontSize="15.5" fill={INK}>When is a wire a line? When travel time passes ~1/6 of the rise time.</text>
    <text x="24" y="590" fontSize="15.5" fill={INK}>In RG58 (εr ≈ 2.25): v = c/√εr ≈ ⅔c ≈ 20 cm/ns — the TDR delay.</text>
    <rect x="24" y="616" width="672" height="66" rx="10" fill={PANEL} stroke={RED} strokeWidth="2" />
    <text x="44" y="644" fontSize="15.5" fontWeight="700" fill={RED}>HIGH VSWR IS NOT JUST LOST SIGNAL</text>
    <text x="44" y="670" fontSize="15.5" fill={INK}>Over 5 W into an open, high-VSWR load: RF burns and blown output transistors.</text>
    <text x="24" y="724" fontSize="15" fill={DIM}>Digital-board fix: 22–33 Ω series resistor at the driver pin (Troubleshoot It).</text>
    <text x="24" y="750" fontSize="15" fill={DIM}>Applications: Wi-Fi feedlines, DDR buses, HDMI / DisplayPort cables, scope probes.</text>
    <text x="24" y="786" fontSize="15" fill={DIM}>Z0 itself is set by the line geometry: Z0 = √(L/C) per unit length (distributed L and C, Go Deeper).</text>
  </Svg>
);

/* ============ Folder 12: TDR steps on the 10 m RG58 bench, process ============ */

export const ReflectionTdrDiagram: React.FC = () => (
  <Svg title="Time-domain reflectometry on the lesson bench: a 1 volt step travels down 10 metres of RG58 and its reflection returns after about 100 nanoseconds; with the far end open the trace steps up to 2 volts, with a short it steps down to zero, and with the 50 ohm terminator it stays flat at 1 volt" h={660}>
    <Title>TDR on the bench: read the echo that returns after ~100 ns</Title>
    <text x="24" y="82" fontSize="15.5" fill={INK}>Bench (Build It / Measure It): 1 MHz square wave, 2 ns rise, 10 m of RG58.</text>
    <text x="24" y="106" fontSize="15.5" fill={INK}>so the echo lands at t = 2·t_prop ≈ 100 ns. Scope Ch1 sits at the generator (the T-adapter).</text>
    {/* three lanes: x 150..660; step at x=200, echo step at x=430 */}
    {[
      { y: 150, label: 'OPEN end', c: RED, d: 'M200 196 V158 H430 V120 H660', note: '+1.00 V echo → total 2.00 V' },
      { y: 268, label: 'SHORT end', c: SKY, d: 'M200 314 V276 H430 V314 H660', note: '−1.00 V echo → total cancels to 0 V' },
      { y: 386, label: '50 Ω MATCH', c: GREEN, d: 'M200 432 V394 H660', note: '0.00 V echo → clean flat top' },
    ].map((l, k) => (
      <g key={k}>
        <text x="24" y={l.y + 24} fontSize="15.5" fontWeight="700" fill={l.c}>{l.label}</text>
        <path d={`M150 ${l.y + 46} H660`} stroke={EDGE} strokeWidth="1.5" />
        <path d={`M430 ${l.y} V${l.y + 52}`} stroke={COPPER2} strokeWidth="2" strokeDasharray="5 4" />
        <path d={l.d} stroke={l.c} strokeWidth="3.5" fill="none" />
        <text x="470" y={l.y + 24} fontSize="15" fill={INK}>{l.note}</text>
      </g>
    ))}
    <text x="200" y="492" fontSize="15" fill={DIM}>↑ incident step: 1.00 V</text>
    <text x="438" y="492" fontSize="15" fill={DIM}>↑ echo returns ≈ 100 ns later</text>
    <FormulaPanel
      y={516}
      header="WHY 100 ns — THE LESSON'S OWN ARITHMETIC"
      lines={[
        { t: 'v ≈ 20 cm/ns → 10 m = 50 ns one way; there and back ≈ 100 ns.', b: true },
        { t: 'Still reflecting? Terminator has drifted, or the cable is kinked / crushed.', c: DIM },
      ]}
    />
  </Svg>
);

/* ============ Folder 13: superheterodyne block chain, primary ============ */

const Block: React.FC<{ x: number; w: number; h1: string; h2: string; c: string }> = ({ x, w, h1, h2, c }) => (
  <g>
    <rect x={x} y="120" width={w} height="72" rx="9" fill={PANEL2} stroke={c} strokeWidth="2.5" />
    <text x={x + w / 2} y="150" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={c}>{h1}</text>
    <text x={x + w / 2} y="174" textAnchor="middle" fontSize="15" fill={DIM}>{h2}</text>
  </g>
);
const Arrow: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <path d={`M${x} 156 H${x + 22}`} stroke={WIRE} strokeWidth="3" />
    <polygon points={`${x + 22},156 ${x + 12},149 ${x + 12},163`} fill={WIRE} />
  </g>
);

export const SuperhetDiagram: React.FC = () => (
  <Svg title="Superheterodyne receiver block chain: antenna, RF preselector filter, RF amplifier, mixer fed by a tunable local oscillator, fixed high-Q IF filter, IF amplifier, detector and audio output; the lesson bench mixes 10.000 megahertz RF with a 10.455 megahertz LO to a fixed 455 kilohertz IF" h={700}>
    <Title>Superhet: every station is moved to ONE fixed IF</Title>
    <text x="24" y="82" fontSize="15.5" fill={INK}>The filter never tunes. Only the oscillator tunes — the mixer moves it.</text>
    <Block x={24} w={118} h1="ANTENNA" h2="RF in" c={SKY} />
    <Arrow x={142} />
    <Block x={164} w={118} h1="PRESELECTOR" h2="rejects image" c={SKY} />
    <Arrow x={282} />
    <Block x={304} w={104} h1="RF AMP" h2="front-end gain" c={GREEN} />
    <Arrow x={408} />
    <Block x={430} w={104} h1="× MIXER" h2="SA612" c={COPPER} />
    <Arrow x={534} />
    <Block x={556} w={140} h1="IF FILTER" h2="FIXED · high-Q" c={COPPER} />
    {/* LO into mixer */}
    <rect x="408" y="248" width="148" height="64" rx="9" fill={PANEL2} stroke={MINT} strokeWidth="2.5" />
    <text x="482" y="274" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={MINT}>LOCAL OSC.</text>
    <text x="482" y="296" textAnchor="middle" fontSize="15" fill={DIM}>tunable — this is the dial</text>
    <path d="M482 248 V200" stroke={MINT} strokeWidth="3" />
    <polygon points="482,198 475,210 489,210" fill={MINT} />
    {/* second row: IF amp -> detector -> audio */}
    <path d="M626 192 V312 H545 V340" stroke={WIRE} strokeWidth="3" fill="none" />
    <polygon points="545,348 538,336 552,336" fill={WIRE} />
    <Block2 x={470} label="IF AMP" sub="fixed-gain stages" c={GREEN} />
    <Block2 x={300} label="DETECTOR" sub="demodulator" c={GREEN} />
    <Block2 x={130} label="AUDIO OUT" sub="baseband" c={SKY} />
    <path d="M470 384 H452 M300 384 H282 M130 384 H104" stroke={WIRE} strokeWidth="3" />
    <polygon points="452,384 462,377 462,391" fill={WIRE} />
    <polygon points="282,384 292,377 292,391" fill={WIRE} />
    <polygon points="104,384 114,377 114,391" fill={WIRE} />
    <text x="80" y="390" fontSize="17" fontWeight="700" fill={SKY}>♪</text>
    <FormulaPanel
      y={452}
      header="THE LESSON BENCH, IN NUMBERS (Lab / Build It / Measure It)"
      lines={[
        { t: 'f_IF = |f_LO − f_RF| = |10.455 − 10.000| MHz = 455 kHz (the fixed IF).', b: true },
        { t: 'SA612: RF in Pin 1, LO in Pin 6, IF out Pin 4 → 455 kHz ceramic filter.', c: DIM },
        { t: 'FM at scale: 88–108 MHz stations all land on the fixed IF = 10.7 MHz.', c: DIM },
      ]}
    />
    <text x="24" y="640" fontSize="15.5" fill={INK}>Why not just tune a filter at 100 MHz? A narrow filter holding a constant 200 kHz bandwidth</text>
    <text x="24" y="664" fontSize="15.5" fill={INK}>while sweeping 88–108 MHz is physically impossible — the fixed IF is the whole point.</text>
  </Svg>
);

const Block2: React.FC<{ x: number; label: string; sub: string; c: string }> = ({ x, label, sub, c }) => (
  <g>
    <rect x={x} y="348" width="150" height="72" rx="9" fill={PANEL2} stroke={c} strokeWidth="2.5" />
    <text x={x + 75} y="378" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={c}>{label}</text>
    <text x={x + 75} y="402" textAnchor="middle" fontSize="15" fill={DIM}>{sub}</text>
  </g>
);

/* ============ Folder 13: mixing products + image, process ============ */

export const SuperhetMixingDiagram: React.FC = () => (
  <Svg title="Mixing is multiplication: the product of the RF and LO cosines gives a sum at 20.455 megahertz and a difference at 455 kilohertz; the IF filter keeps only the difference, and an unwanted image station 910 kilohertz away at 10.910 megahertz in the bench numbers, or 1910 kilohertz in the AM practice question, would land on the same IF and must be rejected by the front-end preselector" h={680}>
    <Title>Multiplication makes two new frequencies — keep the difference</Title>
    {/* spectrum: axis y=300, x 90..660 maps 0..22 MHz approx: x = 90 + f*25 */}
    <path d="M90 300 H660" stroke={LINE} strokeWidth="2" />
    {[
      { f: 0.455, label: '455 kHz', sub: 'DIFFERENCE ✓ kept', c: GREEN, h: 120 },
      { f: 10.0, label: '10.000 MHz', sub: 'RF in', c: SKY, h: 70 },
      { f: 10.455, label: '10.455 MHz', sub: 'LO', c: MINT, h: 70 },
      { f: 20.455, label: '20.455 MHz', sub: 'SUM ✗ filtered out', c: RED, h: 100 },
    ].map((s, k) => {
      const x = 90 + s.f * 25;
      const anchor = s.f === 10.0 ? 'end' : s.f === 10.455 ? 'start' : 'middle';
      const lx = s.f === 10.0 ? x - 8 : s.f === 10.455 ? x + 8 : x;
      return (
        <g key={k}>
          <path d={`M${x} 300 V${300 - s.h}`} stroke={s.c} strokeWidth="4" />
          <text x={lx} y={300 - s.h - 28} textAnchor={anchor} fontSize="15" fontWeight="700" fill={s.c}>{s.label}</text>
          <text x={lx} y={300 - s.h - 6} textAnchor={anchor} fontSize="15" fill={DIM}>{s.sub}</text>
        </g>
      );
    })}
    <text x="90" y="330" fontSize="15" fill={DIM}>frequency →</text>
    <text x="24" y="376" fontSize="15.5" fill={INK}>cos(ω₁t)·cos(ω₂t) = ½[cos((ω₁−ω₂)t) + cos((ω₁+ω₂)t)] — the Gilbert cell (Go Deeper)</text>
    <text x="24" y="400" fontSize="15.5" fill={INK}>switches the RF current at the LO rate; the IF filter discards the sum.</text>
    <FormulaPanel
      y={428}
      header="THE IMAGE — THE ONE FLAW, AND ITS ONLY CURE"
      lines={[
        { t: 'f_image = f_RF + 2·f_IF also lands on f_IF. Bench: 10.000 + 2×0.455 = 10.910 MHz.', b: true },
        { t: 'Practice: AM at 1000 kHz, IF 455 kHz, high-side LO 1455 kHz → image = 1910 kHz.', c: DIM },
        { t: 'Only the preselector BEFORE the mixer can reject it — or use a higher IF (10.7 MHz).', c: DIM },
      ]}
    />
    <text x="24" y="624" fontSize="15.5" fill={INK}>Beat-note intuition: 440 Hz vs 442 Hz is heard as a slow 2 Hz beat.</text>
    <text x="24" y="648" fontSize="15" fill={DIM}>Modern SDRs (AD9361) mix to 0 Hz (Zero-IF) and filter in DSP instead.</text>
  </Svg>
);

/* ============ Folder 14: PN junction + band bending, primary ============ */

export const PnJunctionDiagram: React.FC = () => (
  <Svg title="PN junction at equilibrium: p-type silicon on the left with fixed negative acceptor ions in the depletion region, n-type on the right with fixed positive donor ions, an electric field pointing from N to P, a built-in potential of about 0.7 volts, and the energy bands bent so electrons on the n side face an uphill barrier of q times V0" h={810}>
    <Title>The 0.7 V wall: fixed ions, a field, and bent bands</Title>
    {/* junction cross-section: P x60..300, depletion x300..420, N x420..660, y 90..240 */}
    <rect x="60" y="90" width="240" height="150" rx="8" fill={PANEL2} stroke={SKY} strokeWidth="2.5" />
    <rect x="420" y="90" width="240" height="150" rx="8" fill={PANEL2} stroke={COPPER} strokeWidth="2.5" />
    <rect x="300" y="90" width="120" height="150" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="180" y="122" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>P-TYPE</text>
    <text x="540" y="122" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>N-TYPE</text>
    <text x="360" y="122" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>DEPLETION</text>
    <text x="360" y="144" textAnchor="middle" fontSize="15" fill={DIM}>no free carriers</text>
    <text x="110" y="176" fontSize="17" fill={SKY}>+  +  +</text>
    <text x="110" y="206" fontSize="15" fill={DIM}>mobile holes</text>
    <text x="500" y="176" fontSize="17" fill={COPPER}>−  −  −</text>
    <text x="500" y="206" fontSize="15" fill={DIM}>mobile electrons</text>
    <text x="312" y="182" fontSize="17" fontWeight="700" fill={RED}>− − −</text>
    <text x="306" y="204" fontSize="15" fill={RED}>fixed acceptors</text>
    <text x="368" y="182" fontSize="17" fontWeight="700" fill={GREEN}>+ + +</text>
    <text x="368" y="228" fontSize="15" fill={GREEN}>fixed donors</text>
    <path d="M400 236 L322 236" stroke={INK} strokeWidth="3" />
    <polygon points="320,236 332,229 332,243" fill={INK} />
    <text x="360" y="266" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK}>E-field points N → P · built-in V0 ≈ 0.7 V (silicon)</text>
    {/* band diagram: Ec steps up from N (right, low) to P (left, high)? Draw electron energy: P side higher by qV0 */}
    <text x="24" y="310" fontSize="16" fontWeight="700" fill={INK}>The same junction as an energy hill (electron energy ↑)</text>
    <path d="M60 420 H300 C 340 420, 380 356, 420 356 H660" stroke={SKY} strokeWidth="3.5" fill="none" />
    <path d="M60 470 H300 C 340 470, 380 406, 420 406 H660" stroke={DIM} strokeWidth="3" fill="none" />
    <text x="66" y="408" fontSize="15" fontWeight="700" fill={SKY}>Ec · P side (high)</text>
    <text x="520" y="344" fontSize="15" fontWeight="700" fill={SKY}>Ec · N side (low)</text>
    <text x="66" y="494" fontSize="15" fill={DIM}>Ev follows Ec, always Eg below it</text>
    <path d="M352 356 V420" stroke={COPPER} strokeWidth="2.5" strokeDasharray="5 4" />
    <text x="366" y="392" fontSize="15.5" fontWeight="700" fill={COPPER}>barrier = q·V0</text>
    <text x="350" y="470" fontSize="15" fill={INK}>electrons must CLIMB q·V0 to reach P —</text>
    <text x="350" y="494" fontSize="15" fill={INK}>thermal energy almost never gets them over</text>
    <FormulaPanel
      y={524}
      header="WHERE 0.7 V COMES FROM (lesson formulas)"
      lines={[
        { t: 'V0 = (kT/q) · ln( Na·Nd / ni² )  ·  ni ≈ 1.5×10¹⁰ cm⁻³ in silicon at 300 K', b: true },
        { t: 'Vt = kT/q ≈ 25.85 mV at 300 K — the thermal voltage inside every diode formula.', c: DIM },
        { t: 'W = √( [2ε_si/q] · [1/Na + 1/Nd] · (V0 − V_bias) )  ·  Cj = ε_si·A / W (the varactor effect).', c: DIM },
      ]}
    />
    <text x="24" y="714" fontSize="15.5" fill={INK}>Same wall, other materials (DMM ~1 mA): Si 0.62–0.68 V · Schottky ≈ 0.3 V · Ge ≈ 0.25 V.</text>
    <text x="24" y="740" fontSize="15.5" fill={INK}>Beyond diodes: Vbe ≈ 0.6–0.7 V, bandgap refs (1.205 V), solar cells, LEDs.</text>
    <text x="24" y="776" fontSize="15" fill={DIM}>Wide-bandgap (Go Deeper): GaN 3.4 eV vs Si 1.12 eV; field 3.3 vs 0.3 MV/cm.</text>
  </Svg>
);

/* ============ Folder 14: forward bias lowers the barrier + Shockley, process ============ */

export const PnBarrierBiasDiagram: React.FC = () => (
  <Svg title="Forward bias lowers the barrier: applying plus to P and minus to N shrinks the depletion width and drops the hill from q times V0 to q times V0 minus Vd, so current floods across and then grows tenfold for every extra 60 millivolts, following the Shockley equation with thermal voltage 25.85 millivolts" h={690}>
    <Title>Forward bias flattens the hill — then current explodes</Title>
    {/* two barrier sketches */}
    <text x="24" y="84" fontSize="15.5" fontWeight="700" fill={DIM}>EQUILIBRIUM — barrier q·V0, W wide, I ≈ 0</text>
    <path d="M60 210 H190 C 220 210, 240 140, 270 140 H380" stroke={DIM} strokeWidth="3.5" fill="none" />
    <path d="M228 140 V210" stroke={DIM} strokeWidth="2" strokeDasharray="4 4" />
    <text x="238" y="180" fontSize="15" fill={DIM}>q·V0</text>
    <text x="24" y="252" fontSize="15.5" fontWeight="700" fill={GREEN}>FORWARD BIAS (+ on P, − on N) — barrier q·(V0 − Vd), W narrow, I floods</text>
    <path d="M60 330 H190 C 225 330, 245 292, 280 292 H380" stroke={GREEN} strokeWidth="3.5" fill="none" />
    <path d="M232 292 V330" stroke={GREEN} strokeWidth="2" strokeDasharray="4 4" />
    <text x="242" y="318" fontSize="15" fill={GREEN}>q·(V0 − Vd)</text>
    <text x="420" y="150" fontSize="15" fill={INK}>Reverse bias does the opposite:</text>
    <text x="420" y="174" fontSize="15" fill={INK}>W widens, Cj falls — a varactor.</text>
    <text x="420" y="300" fontSize="15" fill={INK}>At high current the reading rises:</text>
    <text x="420" y="324" fontSize="15" fill={INK}>Vf = V_junction + I·R_bulk (e.g. 1.1 V</text>
    <text x="420" y="348" fontSize="15" fill={INK}>past 500 mA is bulk resistance, not</text>
    <text x="420" y="372" fontSize="15" fill={INK}>a taller barrier — Troubleshoot It).</text>
    {/* Shockley decade ladder */}
    <text x="24" y="420" fontSize="16" fontWeight="700" fill={INK}>The Shockley staircase: +60 mV → ×10 current</text>
    <path d="M90 540 H660 M90 440 V540" stroke={LINE} strokeWidth="2" />
    <path d="M120 532 L250 524 L380 500 L510 452 L620 380" stroke={COPPER} strokeWidth="3.5" fill="none" />
    <text x="400" y="530" fontSize="15" fill={DIM}>Vd →</text>
    <text x="24" y="572" fontSize="15.5" fill={INK}>I = Is·( e^(Vd/(n·Vt)) − 1 ) · Is ≈ 10⁻¹⁴ A · n = 1–2 · Vt ≈ 25.85 mV at 300 K</text>
    <FormulaPanel
      y={592}
      header="AND IT MOVES WITH TEMPERATURE"
      lines={[
        { t: 'Vf falls ≈ 2 mV per +1 °C (Punjabi Guide / lab) — heat sags the wall.', b: true },
      ]}
    />
  </Svg>
);

/* ============ Folder 15: CMOS inverter sizing, primary ============ */

export const CmosSizingDiagram: React.FC = () => (
  <Svg title="CMOS inverter layout and cross-section: the PMOS sits in an N-well on top with the lesson layout width Wp of 1.0 micrometres, the NMOS sits in the P-substrate below with Wn of 0.42 micrometres, a ratio of about 2.4, one continuous polysilicon gate of length 0.15 micrometres crosses both, with VDD and GND metal rails and the shared output node" h={820}>
    <Title>One gate, two widths: PMOS ≈ 2.4× wider than NMOS</Title>
    {/* cross-section / layout hybrid: PMOS band y110..230, NMOS band y280..400 */}
    <rect x="60" y="96" width="600" height="140" rx="10" fill={PANEL2} stroke={SKY} strokeWidth="2" />
    <text x="76" y="122" fontSize="15" fontWeight="700" fill={SKY}>N-WELL (2.0 µm × 2.0 µm box, Build It)</text>
    <rect x="110" y="140" width="200" height="52" rx="6" fill={PANEL} stroke={COPPER} strokeWidth="2.5" />
    <text x="210" y="172" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={COPPER}>P+ SOURCE → VDD</text>
    <rect x="410" y="140" width="200" height="52" rx="6" fill={PANEL} stroke={COPPER} strokeWidth="2.5" />
    <text x="510" y="172" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={COPPER}>P+ DRAIN → OUT</text>
    <text x="360" y="222" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK}>PMOS channel width Wp = 1.0 µm (P-diffusion strip)</text>
    <rect x="60" y="262" width="600" height="140" rx="10" fill={PANEL2} stroke={GREEN} strokeWidth="2" />
    <text x="76" y="288" fontSize="15" fontWeight="700" fill={GREEN}>P-SUBSTRATE</text>
    <rect x="110" y="306" width="200" height="52" rx="6" fill={PANEL} stroke={MINT} strokeWidth="2.5" />
    <text x="210" y="338" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={MINT}>N+ DRAIN → OUT</text>
    <rect x="410" y="306" width="200" height="52" rx="6" fill={PANEL} stroke={MINT} strokeWidth="2.5" />
    <text x="510" y="338" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={MINT}>N+ SOURCE → GND</text>
    <text x="360" y="388" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK}>NMOS channel width Wn = 0.42 µm (N-diffusion strip)</text>
    {/* poly gate vertical strip crossing both */}
    <rect x="330" y="96" width="60" height="306" fill={COPPER2} opacity="0.45" stroke={COPPER} strokeWidth="2.5" />
    <text x="360" y="440" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={COPPER}>ONE polysilicon gate · L = 0.15 µm · IN</text>
    <text x="24" y="472" fontSize="15.5" fill={INK}>Rails: Metal 1 = VDD (top, 1.8 V core) + GND (bottom); well tie → VDD, tap → GND.</text>
    <text x="24" y="496" fontSize="15.5" fill={INK}>Missing taps are the classic LVS failure — and loose well contacts invite destructive latch-up.</text>
    <FormulaPanel
      y={522}
      header="WHY WIDER — MOBILITY PAYS FOR WIDTH (lesson formulas)"
      lines={[
        { t: 'µn ≈ 1400 vs µp ≈ 450 cm²/(V·s): bulk ratio ≈ 3.1; channel ≈500/≈200 → ≈ 2.5 sizing ratio.', b: true },
        { t: 'R_ch = 1 / [ µ·Cox·(W/L)·(Vgs − Vth) ] — equal R needs (W/L)p = (µn/µp)·(W/L)n.', c: DIM },
        { t: 'Balance βp = βn → switching threshold Vm = Vdd/2 → equal noise margins both ways.', c: DIM },
      ]}
    />
    <text x="24" y="712" fontSize="15.5" fill={INK}>The lesson's simplified sketch says it as Wp = 2 µm vs Wn = 1 µm — the same ≈2× rule of thumb;</text>
    <text x="24" y="736" fontSize="15.5" fill={INK}>the Build It pass uses the precise 1.0 µm / 0.42 µm pair (ratio ≈ 2.4).</text>
    <text x="24" y="772" fontSize="15" fill={DIM}>Physics: electrons in low-mass valleys (m* ≈ 0.19 m0); holes m* ≈ 0.49 m0.</text>
    <text x="24" y="796" fontSize="15" fill={DIM}>Delay scale: tp = 0.69 · R_eff · C_load (folder calculator) — width is how R_eff is bought down.</text>
  </Svg>
);

/* ============ Folder 15: symmetric edges, process ============ */

export const CmosEdgesDiagram: React.FC = () => (
  <Svg title="Inverter output edges: with the PMOS sized about 2.4 times wider, rise and fall times match at about 35 and 34 picoseconds in the lesson measurement; with an undersized equal-width PMOS the rise stretches to about 90 picoseconds against a 30 picosecond fall and the switching threshold sags below half the supply" h={620}>
    <Title>What the width buys: rise and fall in step</Title>
    {/* balanced lane */}
    <text x="24" y="86" fontSize="15.5" fontWeight="700" fill={GREEN}>SIZED (Wp/Wn ≈ 2.4) — SYMMETRIC</text>
    <path d="M120 130 H300 L360 84 H560 L620 130 H680" stroke={GREEN} strokeWidth="3.5" fill="none" />
    <text x="330" y="72" fontSize="15" fill={GREEN}>rise ≈ 35 ps ↑</text>
    <text x="560" y="72" fontSize="15" fill={GREEN}>fall ≈ 34 ps ↓</text>
    <text x="120" y="162" fontSize="15" fill={DIM}>Measure It: 35 ps rise, 34 ps fall — "perfect symmetry", threshold at Vdd/2.</text>
    {/* undersized lane */}
    <text x="24" y="212" fontSize="15.5" fontWeight="700" fill={RED}>EQUAL WIDTHS — SKEWED</text>
    <path d="M120 256 H280 L430 210 H560 L600 256 H680" stroke={RED} strokeWidth="3.5" fill="none" />
    <text x="330" y="198" fontSize="15" fill={RED}>rise ≈ 90 ps (slow, sloped) ↑</text>
    <text x="540" y="198" fontSize="15" fill={RED}>fall ≈ 30 ps ↓</text>
    <text x="120" y="288" fontSize="15" fill={DIM}>Abnormal reading: a 90 ps rise vs a 30 ps fall means the PMOS is undersized.</text>
    <text x="24" y="330" fontSize="15.5" fill={INK}>Skew is not cosmetic: it shifts the switching threshold below Vdd/2, eats the noise margin,</text>
    <text x="24" y="354" fontSize="15.5" fill={INK}>and distorts clock duty cycles all the way down the chain (Why We Need It).</text>
    <FormulaPanel
      y={380}
      header="THE DESIGN RULE, IN ONE LINE"
      lines={[
        { t: '(W/L)p = (µn/µp) · (W/L)n  — pay the hole-mobility debt in width, once, at layout time.', b: true },
        { t: 'Lab cross-check: extracted ≈ 35 ps / ≈ 28 ps at 10 fF load (different load, same inverter).', c: DIM },
      ]}
    />
    <text x="24" y="540" fontSize="15.5" fill={INK}>Next step in the lesson: draw it in Magic / KLayout, run DRC to zero errors, extract, simulate.</text>
    <text x="24" y="566" fontSize="15" fill={DIM}>Frontier (Go Deeper): GAA nanosheets and CFETs stack PMOS over NMOS to dodge the area cost.</text>
    <text x="24" y="596" fontSize="15" fill={DIM}>Every standard cell in every Intel, AMD, Apple and Qualcomm chip carries this same ratio.</text>
  </Svg>
);

/* ============ Folder 16: return current over solid plane vs gap, primary ============ */

export const ReturnCurrentDiagram: React.FC = () => (
  <Svg title="High-speed trace over a ground plane in cross-section and plan view: above 100 kilohertz the return current flows in the plane directly underneath the trace, hugging it within a strip about three dielectric heights wide, keeping the loop area microscopic at 0.1 millimetre dielectric height; where the plane is cut by a gap the return must detour around the slot, the loop area explodes and the board radiates like a slot antenna" h={980}>
    <Title>The golden rule: the return must hug the trace</Title>
    {/* cross-section: trace y120, plane y190, h=0.1mm */}
    <text x="24" y="78" fontSize="16" fontWeight="700" fill={INK}>CROSS-SECTION — solid plane (the correct board)</text>
    <rect x="120" y="112" width="480" height="16" rx="4" fill={COPPER} />
    <text x="360" y="104" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={COPPER}>SIGNAL TRACE · I_out →</text>
    <rect x="60" y="176" width="600" height="16" fill={GREEN} opacity="0.85" />
    <text x="360" y="216" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={GREEN}>← I_return crowds DIRECTLY UNDER the trace (Layer 2 GND)</text>
    <path d="M360 128 V176" stroke={DIM} strokeWidth="2" strokeDasharray="4 4" />
    <text x="372" y="158" fontSize="15" fill={DIM}>h = 0.1 mm dielectric</text>
    <text x="24" y="246" fontSize="15.5" fill={INK}>Loop area = trace length × 0.1 mm — microscopic → virtually zero EMI (lesson diagram note).</text>
    {/* plan view with gap */}
    <text x="24" y="292" fontSize="16" fontWeight="700" fill={INK}>PLAN VIEW — the same trace crossing a SPLIT in the plane (the fatal board)</text>
    <rect x="60" y="316" width="600" height="190" rx="8" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <rect x="330" y="316" width="60" height="190" fill={DARK} stroke={RED} strokeWidth="2.5" />
    <text x="360" y="530" textAnchor="middle" fontSize="15" fontWeight="700" fill={RED}>PLANE GAP / SLOT</text>
    <path d="M80 356 H640" stroke={COPPER} strokeWidth="5" />
    <text x="90" y="344" fontSize="15.5" fontWeight="700" fill={COPPER}>I_out → → →</text>
    <path d="M640 470 H420 C 400 470, 396 506, 360 506 C 324 506, 320 470, 300 470 H80" stroke={GREEN} strokeWidth="4" strokeDasharray="9 6" fill="none" />
    <text x="90" y="458" fontSize="15.5" fontWeight="700" fill={GREEN}>← I_return … forced AROUND the slot</text>
    <text x="24" y="566" fontSize="15.5" fill={INK}>The detour inflates the loop area — and a big loop is an antenna: this is the slot-antenna failure.</text>
    <FormulaPanel
      y={592}
      header="THE STACKUP THAT MAKES THE RULE POSSIBLE (Build It)"
      lines={[
        { t: 'L1 signals + parts · L2 CONTINUOUS GND (never route on it)', b: true },
        { t: 'L3 power (3.3 V / 5 V / 1.2 V) · L4 slow signals', c: DIM },
        { t: 'Layer change? GND via beside the signal via, so the return changes too.', c: DIM },
        { t: 'Mains-to-low-voltage separation is set by insulation standards, not rules of', c: DIM },
        { t: 'thumb. For 230 V mains, IEC 62368-1 / IEC 60664-1 require millimetre-scale', c: DIM },
        { t: 'clearance (≈3 mm or more) and much larger creepage (≈6–8 mm for reinforced', c: DIM },
        { t: 'insulation, pollution degree 2) between mains traces and low-voltage circuits.', c: DIM },
        { t: 'Never use sub-millimetre spacing anywhere near mains — and do not build', c: DIM },
        { t: 'mains-connected boards until you can apply the standard\'s tables.', c: DIM },
      ]}
    />
    <text x="24" y="892" fontSize="15.5" fill={INK}>Measured (Measure It): solid plane {'<'} −60 dBm; over a split +25 dB EMI — FCC fails.</text>
    <text x="24" y="918" fontSize="15.5" fill={INK}>Fixes: reroute over solid copper, bridge with stitching caps, soften with 22–33 Ω.</text>
    <text x="24" y="950" fontSize="15" fill={DIM}>Below ~1 kHz: least RESISTANCE. Above ~100 kHz: inductance rules (ωL ≫ R).</text>
  </Svg>
);

/* ============ Folder 16: return-current density + ground bounce, process ============ */

export const ReturnDensityDiagram: React.FC = () => (
  <Svg title="Return current density under a trace follows J of x equals I over pi times h over h squared plus x squared, so about 63 percent of the return flows within a total width of 3h, plus or minus 1.5h either side of the trace centre, and about 80 percent needs plus or minus 3h, a 6h total width; the companion panel shows the ground-bounce lab where eight outputs switching through long wires bounce a quiet line by 1.2 volts, dropping below 100 millivolts with a solid plane and a local 100 nanofarad capacitor" h={660}>
    <Title>Where the return actually flows: ≈63% within 3h; ≈80% needs ±3h (6h)</Title>
    {/* density curve: axes x120..620, y110..330; peak at x=370 */}
    <path d="M120 330 H620 M370 110 V330" stroke={LINE} strokeWidth="2" />
    <path d="M120 322 C 240 318, 320 300, 352 190 C 362 150, 378 150, 388 190 C 420 300, 500 318, 620 322" stroke={GREEN} strokeWidth="3.5" fill="none" />
    <rect x="295" y="110" width="150" height="220" fill={GREEN} opacity="0.10" />
    <text x="370" y="360" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={GREEN}>strip of width 3h under the trace ≈ 63% of I_return</text>
    <text x="370" y="384" textAnchor="middle" fontSize="15" fill={INK}>≈80% needs ±3h — a 6h total width</text>
    <text x="130" y="140" fontSize="15" fill={DIM}>J(x) →</text>
    <text x="690" y="300" textAnchor="end" fontSize="15" fill={DIM}>x = distance from trace centre →</text>
    <text x="24" y="404" fontSize="15.5" fill={INK}>J(x) = (I_total/π) · [ h / (h² + x²) ] — the current self-organises to minimise stored magnetic</text>
    <text x="24" y="428" fontSize="15.5" fill={INK}>energy (Faraday + Lenz, Go Deeper). Cut the strip and there is nowhere legal left to flow.</text>
    <FormulaPanel
      y={452}
      header="GROUND BOUNCE — THE SAME PHYSICS, MEASURED (Folder Lab 16.1)"
      lines={[
        { t: '8× 74AC244 outputs switching together via long wires: quiet line bounces 1.2 V.', b: true },
        { t: 'Add a solid plane + 100 nF directly across the supply pins: bounce drops below 100 mV.', c: DIM },
        { t: 'The spike is V = L·(di/dt) in the shared return — loop inductance made visible on a scope.', c: DIM },
      ]}
    />
    <text x="24" y="624" fontSize="15.5" fill={INK}>Field failure: FCC/CE failures at 120 MHz harmonics — check traces over splits first.</text>
  </Svg>
);
