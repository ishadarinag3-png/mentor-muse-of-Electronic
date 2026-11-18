import React from 'react';

/**
 * Syllabus Folders 17–21 — original SVG diagrams for the five syllabus-only
 * lessons (Kelvin sensing, PID control, CDC metastability, Nyquist aliasing,
 * photodiode TIA), drawn to the same professional standard as
 * syllabusDiagramsF11to16: proper symbols / block diagrams, formula panels
 * with ONLY each lesson's own values, in-diagram titles, bench-panel palette
 * (#0B2016/#10291C panels, #1E4634 edge, #E6F2EA ink, copper #E8A15C/#CE7F3A,
 * PCB green #4ADE80/#34D399, sky #38BDF8, wire #B9D6C6). viewBox is 720 wide;
 * label fonts >= 15 keep text readable on phones. One photo in this batch
 * (the lesson's own BPW34, Folder 21); the other four lessons teach invisible
 * behaviour (lead error, loop dynamics, metastable resolution, spectral
 * folding) that a still photo cannot show.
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

/* ============ Folder 17: 2-wire vs 4-wire Kelvin, primary ============ */

export const KelvinCompareDiagram: React.FC = () => (
  <Svg title="Two-wire versus four-wire Kelvin measurement of a 0.05 ohm shunt: in two-wire mode the same leads carry the test current and sense the voltage, so about 0.15 ohm of lead and contact resistance per side adds 0.30 ohm and the meter reads 0.35 ohm, a 600 percent error; in four-wire mode a 1.000 amp force current flows through the outer leads while the inner sense leads carry under 100 picoamps into a voltmeter above 10 gigaohms, so the sense reading is 50.0 millivolts and the computed resistance is the true 0.0500 ohm" h={700}>
    <Title>Two wires lie, four wires tell the truth: the 0.05 Ω shunt</Title>
    {/* LEFT: 2-wire */}
    <rect x="24" y="70" width="324" height="428" rx="10" fill={PANEL} stroke={RED} strokeWidth="2" />
    <text x="40" y="100" fontSize="16" fontWeight="700" fill={RED}>2-WIRE — THE LYING METER</text>
    <rect x="86" y="118" width="200" height="50" rx="8" fill={PANEL2} stroke={RED} strokeWidth="2.5" />
    <text x="186" y="150" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>DMM · Ω mode</text>
    <path d="M126 168 V286 M246 168 V286" stroke={WIRE} strokeWidth="3" />
    <rect x="110" y="212" width="32" height="36" rx="5" fill={PANEL2} stroke={COPPER} strokeWidth="2.5" />
    <rect x="230" y="212" width="32" height="36" rx="5" fill={PANEL2} stroke={COPPER} strokeWidth="2.5" />
    <text x="186" y="196" textAnchor="middle" fontSize="15" fill={DIM}>test current AND sense</text>
    <text x="186" y="272" textAnchor="middle" fontSize="15" fill={COPPER}>R_lead + contact ≈ 0.15 Ω per side</text>
    <rect x="76" y="286" width="220" height="48" rx="8" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
    <text x="186" y="308" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R_x = 0.05 Ω</text>
    <text x="186" y="328" textAnchor="middle" fontSize="15" fill={DIM}>current-sense shunt</text>
    <text x="40" y="368" fontSize="15" fill={INK}>The leads are INSIDE the reading:</text>
    <text x="40" y="392" fontSize="15" fill={INK}>every ohm of lead adds to R_x.</text>
    <rect x="40" y="412" width="292" height="66" rx="8" fill={PANEL2} stroke={RED} strokeWidth="2.5" />
    <text x="186" y="442" textAnchor="middle" fontSize="17" fontWeight="700" fill={RED}>READS 0.35 Ω</text>
    <text x="186" y="466" textAnchor="middle" fontSize="15" fill={INK}>+0.30 Ω of lead = 600% error!</text>
    {/* RIGHT: 4-wire */}
    <rect x="372" y="70" width="324" height="428" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="388" y="100" fontSize="16" fontWeight="700" fill={GREEN}>4-WIRE KELVIN — THE TRUTH</text>
    <rect x="434" y="118" width="200" height="50" rx="8" fill={PANEL2} stroke={SKY} strokeWidth="2.5" />
    <text x="534" y="150" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>FORCE · 1.000 A</text>
    <path d="M420 168 V286 M648 168 V286" stroke={WIRE} strokeWidth="3" />
    <text x="534" y="196" textAnchor="middle" fontSize="15" fill={DIM}>FORCE leads (outer) carry 1.000 A</text>
    <rect x="424" y="286" width="220" height="48" rx="8" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
    <text x="534" y="308" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R_x = 0.05 Ω</text>
    <text x="534" y="328" textAnchor="middle" fontSize="15" fill={DIM}>the same shunt</text>
    <Dot cx={472} cy={334} color={GREEN} />
    <Dot cx={596} cy={334} color={GREEN} />
    <path d="M472 334 V396 M596 334 V396" stroke={GREEN} strokeWidth="3" />
    <text x="534" y="382" textAnchor="middle" fontSize="15" fill={GREEN}>SENSE leads (inner) carry ≈ 0 A</text>
    <rect x="434" y="396" width="200" height="50" rx="8" fill={PANEL2} stroke={GREEN} strokeWidth="2.5" />
    <text x="534" y="428" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>SENSE · DMM mV</text>
    <text x="534" y="472" textAnchor="middle" fontSize="15" fill={DIM}>R_in {'>'} 10 GΩ · I_sense {'<'} 100 pA</text>
    {/* verdict line */}
    <text x="360" y="532" textAnchor="middle" fontSize="17" fontWeight="700" fill={GREEN}>V_sense = 50.0 mV → R = V / I = 50.0 mV / 1.000 A = 0.0500 Ω ✓</text>
    <FormulaPanel
      y={552}
      header="WHY THE SENSE LEADS DROP NOTHING (lesson formulas)"
      lines={[
        { t: '2-wire: R_meas = R_x + 2·R_lead + 2·R_contact — the leads are part of the answer.', b: true },
        { t: '4-wire: V_drop(sense) = I_sense·R_lead < 100 pA × 1 Ω = 0.1 nV — negligible.', c: DIM },
        { t: 'Bench check: 0.1 Ω shunt at 1.00 A → 100.0 mV — but 0.38 Ω in 2-wire Ω mode.', c: DIM },
      ]}
    />
  </Svg>
);

/* ============ Folder 17: the fixed lead error vs true value, process ============ */

export const KelvinErrorDiagram: React.FC = () => (
  <Svg title="Bar comparison of the Kelvin lesson numbers: the true shunt is 0.05 ohm, the two-wire lead error is a fixed extra of about 0.30 ohm from leads of 0.2 to 0.5 ohm, so the two-wire reading is 0.35 ohm while the four-wire reading returns the true 0.0500 ohm; below, the offset compensation note explains that thermal EMFs of about 3 microvolts per degree at dissimilar metal junctions are cancelled by current reversal" h={560}>
    <Title>The lead error is fixed — so small resistors drown in it</Title>
    <text x="24" y="84" fontSize="15.5" fill={INK}>The leads add roughly the SAME ≈ 0.30 Ω whatever you measure (leads run 0.2–0.5 Ω).</text>
    <text x="24" y="108" fontSize="15.5" fill={INK}>Against a 0.05 Ω shunt that fixed error is six times the signal itself.</text>
    {[
      { y: 140, label: 'TRUE R_x', c: GREEN, w: 45, val: '0.05 Ω' },
      { y: 210, label: 'LEAD ERROR', c: RED, w: 270, val: '≈ +0.30 Ω (added by 2-wire leads)' },
      { y: 280, label: '2-WIRE READS', c: RED, w: 315, val: '0.35 Ω — 600% too high' },
      { y: 350, label: '4-WIRE READS', c: GREEN, w: 45, val: '0.0500 Ω — the true value' },
    ].map((b, k) => (
      <g key={k}>
        <text x="24" y={b.y + 24} fontSize="15" fontWeight="700" fill={b.c}>{b.label}</text>
        <rect x="170" y={b.y} width={b.w} height="34" rx="5" fill={b.c} opacity="0.75" />
        <text x={182 + b.w} y={b.y + 24} fontSize="15.5" fontWeight="700" fill={INK}>{b.val}</text>
      </g>
    ))}
    <text x="24" y="428" fontSize="15.5" fill={INK}>Wiggle test (Build It): move the FORCE leads — the 4-wire reading does not move.</text>
    <text x="24" y="452" fontSize="15.5" fill={INK}>Self-heating (Lab): P = I²R = 1.0² × 0.05 = 0.05 W — safe; drift means heat or thermal EMFs.</text>
    <FormulaPanel
      y={472}
      header="KILLING THE LAST MICROVOLTS — OFFSET COMPENSATION (Go Deeper)"
      lines={[
        { t: 'Seebeck EMFs ≈ 3 µV/°C appear at dissimilar-metal junctions (Cu to solder).', b: true },
        { t: 'Reverse the current and average: V_true = (V_forward − V_reverse) / 2 — the EMFs cancel.', c: DIM },
      ]}
    />
  </Svg>
);

/* ============ Folder 18: PID closed loop, primary ============ */

export const PidLoopDiagram: React.FC = () => (
  <Svg title="Closed-loop PID control: the setpoint of 150 RPM is compared with the encoder feedback to form the error e of t equals r minus y; the PID controller sums its three terms, proportional Kp times e reacting to the present, integral Ki times the integral of e fixing the accumulated past, and derivative Kd times de dt anticipating the future, and drives the motor and DRV8833 plant; the transfer function is C of s equals Kp plus Ki over s plus Kd s" h={716}>
    <Title>The PID loop: measure, compare, correct — forever</Title>
    <rect x="24" y="120" width="128" height="72" rx="9" fill={PANEL2} stroke={SKY} strokeWidth="2.5" />
    <text x="88" y="150" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={SKY}>SETPOINT r</text>
    <text x="88" y="174" textAnchor="middle" fontSize="15" fill={DIM}>150 RPM</text>
    <path d="M152 156 H172" stroke={WIRE} strokeWidth="3" />
    <circle cx="192" cy="156" r="20" fill={PANEL2} stroke={COPPER} strokeWidth="2.5" />
    <text x="192" y="150" textAnchor="middle" fontSize="15" fontWeight="700" fill={COPPER}>+</text>
    <text x="192" y="170" textAnchor="middle" fontSize="15" fontWeight="700" fill={RED}>−</text>
    <path d="M212 156 H240" stroke={WIRE} strokeWidth="3" />
    <text x="226" y="140" textAnchor="middle" fontSize="15" fontWeight="700" fill={COPPER}>e(t)</text>
    <rect x="240" y="120" width="204" height="72" rx="9" fill={PANEL2} stroke={COPPER} strokeWidth="2.5" />
    <text x="342" y="148" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={COPPER}>PID CONTROLLER</text>
    <text x="342" y="172" textAnchor="middle" fontSize="15" fill={INK}>u = Kp·e + Ki·∫e dt + Kd·de/dt</text>
    <path d="M444 156 H478" stroke={WIRE} strokeWidth="3" />
    <text x="461" y="140" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>u</text>
    <rect x="478" y="120" width="150" height="72" rx="9" fill={PANEL2} stroke={GREEN} strokeWidth="2.5" />
    <text x="553" y="148" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={GREEN}>MOTOR · PLANT</text>
    <text x="553" y="172" textAnchor="middle" fontSize="15" fill={DIM}>DRV8833 · 12 V</text>
    <path d="M628 156 H676" stroke={GREEN} strokeWidth="3.5" />
    <polygon points="688,156 674,148 674,164" fill={GREEN} />
    <text x="660" y="140" textAnchor="middle" fontSize="15" fontWeight="700" fill={GREEN}>y = RPM</text>
    {/* feedback path */}
    <path d="M553 192 V252 H192 V176" stroke={MINT} strokeWidth="3" fill="none" />
    <rect x="330" y="226" width="200" height="52" rx="9" fill={PANEL2} stroke={MINT} strokeWidth="2.5" />
    <text x="430" y="258" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={MINT}>ENCODER · SENSOR FEEDBACK</text>
    {/* three terms */}
    {[
      { x: 24, c: SKY, h: 'P — PRESENT', l1: 'Kp · e(t)', l2: 'reacts to the error NOW;', l3: 'alone, it leaves a droop' },
      { x: 252, c: COPPER, h: 'I — PAST', l1: 'Ki · ∫e dt', l2: 'accumulates past error;', l3: 'ramps until offset = 0' },
      { x: 480, c: GREEN, h: 'D — FUTURE', l1: 'Kd · de/dt', l2: 'sees the error shrinking;', l3: 'brakes to stop overshoot' },
    ].map((b, k) => (
      <g key={k}>
        <rect x={b.x} y="316" width="216" height="118" rx="10" fill={PANEL} stroke={b.c} strokeWidth="2" />
        <text x={b.x + 16} y="344" fontSize="15.5" fontWeight="700" fill={b.c}>{b.h}</text>
        <text x={b.x + 16} y="372" fontSize="16" fontWeight="700" fill={INK}>{b.l1}</text>
        <text x={b.x + 16} y="396" fontSize="15" fill={DIM}>{b.l2}</text>
        <text x={b.x + 16} y="418" fontSize="15" fill={DIM}>{b.l3}</text>
      </g>
    ))}
    <path d="M342 278 V300 M342 300 H120 V316 M342 300 H360 V316 M342 300 H588 V316" stroke={LINE} strokeWidth="2" strokeDasharray="5 4" fill="none" />
    <FormulaPanel
      y={462}
      header="THE CONTROLLER IN BOTH DOMAINS (Go Deeper / Build It)"
      lines={[
        { t: 'C(s) = Kp + Ki/s + Kd·s = (Kd·s² + Kp·s + Ki) / s — one integrator pole, two zeros.', b: true },
        { t: 'Digital loop: integral += e·dt · derivative = (e − e_last)/dt · u → PWM duty.', c: DIM },
        { t: 'Anti-windup: clamp the integral, or saturation locks the loop up (Build It safety note).', c: DIM },
      ]}
    />
    <text x="24" y="652" fontSize="15.5" fill={INK}>Loop too slow = dead time = instability: raise the update rate, 20 Hz → 200 Hz (Troubleshoot It).</text>
    <text x="24" y="678" fontSize="15" fill={DIM}>The balancing robot (Project) runs this loop at 200 Hz — a 5 ms period — with 20 kHz PWM.</text>
    <text x="24" y="702" fontSize="15" fill={DIM}>Car analogy: P steers by lane offset, I fights the crosswind, D eases off when re-centring.</text>
  </Svg>
);

/* ============ Folder 18: step responses P / PI / PID, process ============ */

export const PidStepDiagram: React.FC = () => (
  <Svg title="Step response to a setpoint change from 0 to 150 RPM: proportional-only control rises fast but settles below the setpoint with a permanent steady-state offset; adding integral removes the offset but overshoots; the full PID with derivative braking settles on target, meeting the lesson targets of rise time under 150 milliseconds, overshoot under 5 percent and settling under 250 milliseconds, with exactly zero RPM steady-state error under load" h={616}>
    <Title>One step, three controllers: 0 → 150 RPM</Title>
    <path d="M90 340 H680 M90 110 V340" stroke={LINE} strokeWidth="2" />
    <path d="M90 140 H680" stroke={COPPER2} strokeWidth="2" strokeDasharray="6 5" />
    <text x="680" y="128" textAnchor="end" fontSize="15" fontWeight="700" fill={COPPER}>setpoint = 150 RPM</text>
    <text x="24" y="345" fontSize="15" fill={DIM}>RPM ↑</text>
    <text x="620" y="366" fontSize="15" fill={DIM}>time →</text>
    {/* P only: settles low at y=190 */}
    <path d="M90 340 C 170 230, 250 192, 680 190" stroke={RED} strokeWidth="3.5" fill="none" />
    {/* PI: overshoot to y=112 then settle to 140 */}
    <path d="M90 340 C 170 190, 270 108, 370 116 C 470 124, 560 142, 680 140" stroke={COPPER} strokeWidth="3.5" fill="none" />
    {/* PID: smooth to 140 */}
    <path d="M90 340 C 210 220, 360 142, 680 140" stroke={GREEN} strokeWidth="3.5" fill="none" />
    <path d="M24 396 H64" stroke={RED} strokeWidth="4" />
    <text x="76" y="402" fontSize="15.5" fill={INK}>P ONLY — fast, but droops: a steady offset remains forever (Lab step 2)</text>
    <path d="M24 426 H64" stroke={COPPER} strokeWidth="4" />
    <text x="76" y="432" fontSize="15.5" fill={INK}>P + I — offset driven to exactly 0, but the accumulated push overshoots</text>
    <path d="M24 456 H64" stroke={GREEN} strokeWidth="4" />
    <text x="76" y="462" fontSize="15.5" fill={INK}>FULL PID — D brakes the approach: rapid, critically damped settling (Lab)</text>
    <FormulaPanel
      y={486}
      header="THE TUNED TARGET (Measure It)"
      lines={[
        { t: 'Rise time < 150 ms · Overshoot < 5% · Settling time < 250 ms.', b: true },
        { t: 'Steady-state error under thumb load: exactly 0 RPM — the I term earns its keep.', c: DIM },
        { t: 'Violent vibration → Kd amplifying sensor noise. Slow hunting → Ki too large.', c: DIM },
      ]}
    />
  </Svg>
);

/* ============ Folder 19: FPGA two-flop synchronizer, primary ============ */

export const CdcSynchronizerDiagram: React.FC = () => (
  <Svg title="FPGA two-flop synchronizer: an asynchronous input enters flip-flop 1 on the receiving 50 megahertz clock and may leave it metastable, balanced at the saddle point with its output hovering at Vdd over 2, 1.65 volts; flip-flop 2 samples one full clock period later, after the first has resolved, so the state machine only ever sees a clean safe signal; the MTBF formula shows the failure rate falls exponentially with the resolution time tr equals Tclk minus t setup" h={706}>
    <Title>Two flip-flops between chaos and the state machine</Title>
    <rect x="24" y="104" width="132" height="68" rx="9" fill={PANEL2} stroke={RED} strokeWidth="2.5" />
    <text x="90" y="132" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={RED}>ASYNC INPUT</text>
    <text x="90" y="156" textAnchor="middle" fontSize="15" fill={DIM}>button · other clock</text>
    <path d="M156 138 H196" stroke={WIRE} strokeWidth="3" />
    <polygon points="208,138 194,130 194,146" fill={WIRE} />
    <rect x="208" y="104" width="140" height="68" rx="9" fill={PANEL2} stroke={COPPER} strokeWidth="2.5" />
    <text x="278" y="132" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={COPPER}>FF1 · D → Q1</text>
    <text x="278" y="156" textAnchor="middle" fontSize="15" fill={DIM}>may go metastable</text>
    <path d="M348 138 H388" stroke={WIRE} strokeWidth="3" />
    <polygon points="400,138 386,130 386,146" fill={WIRE} />
    <text x="374" y="122" textAnchor="middle" fontSize="15" fontWeight="700" fill={COPPER}>Q1</text>
    <rect x="400" y="104" width="140" height="68" rx="9" fill={PANEL2} stroke={GREEN} strokeWidth="2.5" />
    <text x="470" y="132" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={GREEN}>FF2 · D → Q2</text>
    <text x="470" y="156" textAnchor="middle" fontSize="15" fill={DIM}>samples 1 cycle later</text>
    <path d="M540 138 H580" stroke={GREEN} strokeWidth="3" />
    <polygon points="592,138 578,130 578,146" fill={GREEN} />
    <rect x="592" y="104" width="104" height="68" rx="9" fill={PANEL2} stroke={MINT} strokeWidth="2.5" />
    <text x="644" y="132" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={MINT}>SAFE OUT</text>
    <text x="644" y="156" textAnchor="middle" fontSize="15" fill={DIM}>to logic</text>
    <path d="M278 172 V206 M470 172 V206 M90 226 H650" stroke={MINT} strokeWidth="2.5" />
    <path d="M250 226 l10 -12 l10 12 M442 226 l10 -12 l10 12" stroke={MINT} strokeWidth="2.5" fill="none" />
    <text x="360" y="252" textAnchor="middle" fontSize="15.5" fill={INK}>both flip-flops on the SAME receiving clock — 50 MHz in Lab 19.1</text>
    {/* metastable hill zoom */}
    <rect x="24" y="276" width="672" height="186" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="44" y="304" fontSize="15.5" fontWeight="700" fill={COPPER}>INSIDE FF1 — THE BALL ON THE HILL</text>
    <path d="M70 400 C 170 400, 210 322, 300 322 C 390 322, 430 400, 530 400" stroke={WIRE} strokeWidth="3.5" fill="none" />
    <circle cx="300" cy="306" r="13" fill={COPPER} stroke={DARK} strokeWidth="2" />
    <text x="340" y="312" fontSize="15" fill={INK}>balanced at the saddle point:</text>
    <text x="340" y="336" fontSize="15" fill={INK}>restoring force = 0, output hovers</text>
    <text x="340" y="360" fontSize="15" fill={INK}>at Vdd/2 ≈ 1.65 V — neither 0 nor 1</text>
    <text x="120" y="446" fontSize="15" fill={DIM}>deep well = LOGIC 0</text>
    <text x="440" y="446" fontSize="15" fill={DIM}>deep well = LOGIC 1</text>
    <text x="340" y="396" fontSize="15" fill={DIM}>It WILL fall — but the resolution time is unbounded.</text>
    <text x="340" y="420" fontSize="15" fill={DIM}>FF2 simply waits one whole period before looking.</text>
    <FormulaPanel
      y={486}
      header="WHY ONE EXTRA CYCLE BUYS THOUSANDS OF YEARS (Go Deeper)"
      lines={[
        { t: 'MTBF = e^(tr/τ) / (T0 · f_clk · f_data) — failure rate falls EXPONENTIALLY with tr.', b: true },
        { t: 'The second flop gives tr = T_clk − t_setup: a whole clock period to resolve.', c: DIM },
        { t: 'Verilog (Build It): sync_1 <= async_input; sync_2 <= sync_1; safe = sync_2.', c: DIM },
      ]}
    />
    <text x="24" y="660" fontSize="15.5" fill={INK}>Multi-bit bus? NEVER sync bit-by-bit — skew corrupts 0x0F → 0x1E. Use an async FIFO.</text>
    <text x="24" y="686" fontSize="15" fill={DIM}>Crossing domains in this lesson: 50 MHz system clock vs 100 MHz memory clock (Why We Need It).</text>
    <text x="24" y="710" fontSize="15" fill={DIM}>Still glitching downstream? Add a THIRD flop — MTBF climbs exponentially again (Measure It).</text>
  </Svg>
);

/* ============ Folder 19: metastable resolution timing, process ============ */

export const CdcTimingDiagram: React.FC = () => (
  <Svg title="Timing diagram of a setup-time violation: the asynchronous input changes inside the setup and hold aperture at a 50 megahertz clock edge, so Q1 hesitates in metastable limbo, oscillating around half the supply, then resolves to a settled logic level before the next edge; Q2, sampling one period later, shows only clean sharp transitions aligned exactly with the clock, which is what the persistence oscilloscope check in the lesson looks for" h={606}>
    <Title>The clock edge that catches the change mid-flight</Title>
    {/* CLK lane */}
    <text x="24" y="118" fontSize="15.5" fontWeight="700" fill={MINT}>CLK 50 MHz</text>
    <path d="M180 130 V96 H265 V130 H350 V96 H435 V130 H520 V96 H605 V130 H680" stroke={MINT} strokeWidth="3" fill="none" />
    <rect x="253" y="76" width="24" height="86" fill={RED} opacity="0.22" stroke={RED} strokeWidth="1.5" />
    <text x="265" y="66" textAnchor="middle" fontSize="15" fontWeight="700" fill={RED}>aperture</text>
    {/* D lane */}
    <text x="24" y="208" fontSize="15.5" fontWeight="700" fill={SKY}>ASYNC IN (D)</text>
    <path d="M180 220 H258 V186 H680" stroke={SKY} strokeWidth="3" fill="none" />
    <text x="300" y="200" fontSize="15" fill={INK}>D changes INSIDE the setup/hold aperture →</text>
    {/* Q1 lane */}
    <text x="24" y="298" fontSize="15.5" fontWeight="700" fill={COPPER}>Q1 · FF1 OUT</text>
    <path d="M180 310 H265" stroke={COPPER} strokeWidth="3" fill="none" />
    <path d="M265 292 q7 18 14 4 q7 -16 14 -2 q7 14 14 0 q7 -12 14 -1 q7 10 14 1 q7 -7 14 0 q7 5 21 16" stroke={COPPER} strokeWidth="3" fill="none" />
    <path d="M435 310 H680" stroke={COPPER} strokeWidth="3" />
    <text x="265" y="346" fontSize="15" fill={COPPER}>metastable limbo ~~~ hovering near Vdd/2, then resolved</text>
    {/* Q2 lane */}
    <text x="24" y="398" fontSize="15.5" fontWeight="700" fill={GREEN}>Q2 · FF2 OUT</text>
    <path d="M180 410 H435 V376 H680" stroke={GREEN} strokeWidth="3" fill="none" />
    <text x="448" y="398" fontSize="15" fill={GREEN}>clean edge, exactly on the clock</text>
    <path d="M265 76 V424 M435 76 V424" stroke={EDGE} strokeWidth="1.5" strokeDasharray="4 5" />
    <FormulaPanel
      y={452}
      header="WHAT THE SCOPE SEES (Measure It — persistence mode)"
      lines={[
        { t: 'Q1: ghostly plateaus hovering at Vdd/2 — metastable states, captured live.', b: true },
        { t: 'Q2: 100% clean, sharp transitions aligned exactly with the posedge clock.', c: DIM },
        { t: 'Unconstrained crossings? Add set_clock_groups / set_false_path in the XDC/SDC files.', c: DIM },
      ]}
    />
  </Svg>
);

/* ============ Folder 20: aliasing sample points, primary ============ */

export const NyquistSamplingDiagram: React.FC = () => (
  <Svg title="A 9 kilohertz sine sampled at 10 kilohertz: the sample dots land nine tenths of a cycle further along each time, and joining those same dots reconstructs a false 1 kilohertz sine, because the alias frequency is the absolute difference of sampling rate and signal frequency; the Nyquist rule fs greater than twice fmax is broken since 10 kilohertz sampling only supports signals below 5 kilohertz" h={640}>
    <Title>9 kHz sampled at 10 kHz becomes a fake 1 kHz</Title>
    <path d="M60 240 H690" stroke={LINE} strokeWidth="2" />
    {/* true 9 kHz sine: 9 cycles, y centre 175, amp 55 */}
    <path d="M70 175 q17 -55 34 0 t34 0 t34 0 t34 0 t34 0 t34 0 t34 0 t34 0 t34 0 t34 0 t34 0 t34 0 t34 0 t34 0 t34 0 t34 0 t34 0 t34 0" stroke={RED} strokeWidth="3" strokeDasharray="7 5" fill="none" />
    {/* alias through sample points */}
    <path d="M70 175 C 110 205, 160 232, 208 224 C 260 215, 300 200, 346 180 C 390 160, 430 118, 483 108 C 540 98, 590 112, 640 140 C 665 155, 680 165, 690 172" stroke={SKY} strokeWidth="3.5" fill="none" />
    {[
      [70, 175], [139, 207], [208, 227], [277, 227], [346, 207], [415, 175], [483, 143], [552, 123], [621, 123], [690, 143],
    ].map(([cx, cy], k) => (
      <circle key={k} cx={cx} cy={cy} r="7" fill={COPPER} stroke={DARK} strokeWidth="2" />
    ))}
    <text x="70" y="92" fontSize="15.5" fontWeight="700" fill={RED}>TRUE signal — 9 kHz sine (dashed)</text>
    <text x="70" y="272" fontSize="15.5" fontWeight="700" fill={COPPER}>● sample points — one every 1/10 kHz, each 9/10 of a cycle later</text>
    <text x="400" y="92" fontSize="15.5" fontWeight="700" fill={SKY}>the SAME dots joined: false 1 kHz</text>
    <text x="24" y="316" fontSize="15.5" fill={INK}>The dots are honest — every one lies exactly on the true wave. There simply are not</text>
    <text x="24" y="340" fontSize="15.5" fill={INK}>enough of them: below two samples per cycle, a slower wave fits them just as well.</text>
    <FormulaPanel
      y={364}
      header="THE THEOREM AND THE FOLD (lesson numbers)"
      lines={[
        { t: 'Nyquist–Shannon: fs > 2·f_max. At fs = 10 kHz, only f < 5 kHz is safe — 9 kHz breaks it.', b: true },
        { t: 'f_alias = |fs − f| = |10 kHz − 9 kHz| = 1 kHz — identical to a real 1 kHz tone.', c: DIM },
        { t: 'Same trap in audio: an 18 kHz tone sampled at 20 kHz folds to a false 2 kHz.', c: DIM },
      ]}
    />
    <rect x="24" y="520" width="672" height="92" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="44" y="548" fontSize="15.5" fontWeight="700" fill={GREEN}>THE ONLY CURE IS ANALOG — BEFORE THE ADC (Build It)</text>
    <text x="44" y="574" fontSize="15.5" fill={INK}>SigGen → RC low-pass (1 kΩ + 100 nF, fc = 1.59 kHz) → ADC at fs = 10 kHz:</text>
    <text x="44" y="598" fontSize="15.5" fill={INK}>the 9 kHz tone is attenuated {'>'} 15 dB and the false 1 kHz vanishes completely.</text>
  </Svg>
);

/* ============ Folder 20: spectral folding, process ============ */

export const NyquistSpectrumDiagram: React.FC = () => (
  <Svg title="Spectral folding diagram: on a frequency axis from 0 to beyond the 10 kilohertz sampling rate, a true tone at 9 kilohertz sits above the Nyquist frequency fs over 2 equals 5 kilohertz and folds back around that point to appear at 1 kilohertz in the sampled data; supporting numbers include CD audio at 44.1 kilohertz for 20 kilohertz hearing and the quantisation formula SQNR equals 6.02 N plus 1.76 dB giving 61.96 dB for a 10-bit ADC" h={560}>
    <Title>Over the fold: 9 kHz comes back as 1 kHz</Title>
    <text x="24" y="82" fontSize="15.5" fill={INK}>Sampling mirrors the spectrum around fs/2. Anything above the fold lands back inside,</text>
    <text x="24" y="106" fontSize="15.5" fill={INK}>disguised as a lower frequency — and no software can tell it apart afterwards.</text>
    <path d="M60 260 H690" stroke={LINE} strokeWidth="2.5" />
    {/* fold point x for 5kHz = 60 + 5*51.7 = 318 */}
    <path d="M318 150 V260" stroke={COPPER2} strokeWidth="2" strokeDasharray="5 4" />
    <text x="318" y="140" textAnchor="middle" fontSize="15" fontWeight="700" fill={COPPER}>THE FOLD · fs/2 = 5 kHz</text>
    {/* true peak at 9kHz x=525 */}
    <path d="M525 260 V170" stroke={RED} strokeWidth="4" />
    <text x="525" y="158" textAnchor="middle" fontSize="15" fontWeight="700" fill={RED}>9 kHz TRUE</text>
    {/* alias peak at 1kHz x=112 */}
    <path d="M112 260 V170" stroke={SKY} strokeWidth="4" />
    <text x="112" y="158" textAnchor="middle" fontSize="15" fontWeight="700" fill={SKY}>1 kHz ALIAS</text>
    <path d="M525 178 C 440 110, 200 110, 118 168" stroke={COPPER} strokeWidth="3" fill="none" />
    <polygon points="112,176 122,160 132,172" fill={COPPER} />
    {[
      [60, '0'], [112, '1k'], [318, '5k'], [577, '10k = fs'], [680, '→ f'],
    ].map(([x, t], k) => (
      <g key={k}>
        <path d={`M${x} 260 v8`} stroke={LINE} strokeWidth="2" />
        <text x={x as number} y="288" textAnchor="middle" fontSize="15" fill={DIM}>{t}</text>
      </g>
    ))}
    <text x="24" y="330" fontSize="15.5" fill={INK}>Wagon-wheel intuition (lesson): a camera at 24 fps undersamples fast spokes the same</text>
    <text x="24" y="354" fontSize="15.5" fill={INK}>way — the wheel appears to slow, freeze, or spin BACKWARD.</text>
    <FormulaPanel
      y={380}
      header="THE NUMBERS THAT GUARD REAL SYSTEMS"
      lines={[
        { t: 'Hearing reaches 20 kHz → CD audio samples at 44.1 kHz, safely above 2 × 20 kHz.', b: true },
        { t: 'Quantisation floor: SQNR = 6.02·N + 1.76 dB → the 10-bit practice ADC: 61.96 dB.', c: DIM },
        { t: 'Cymbal squeaks? Fit a steep 3rd/4th-order Butterworth anti-alias filter first.', c: DIM },
      ]}
    />
  </Svg>
);

/* ============ Folder 21: photodiode TIA circuit, primary ============ */

export const TiaCircuitDiagram: React.FC = () => (
  <Svg title="Photodiode transimpedance amplifier: the BPW34 photodiode has its cathode at the op-amp inverting input and its anode grounded, light creates photocurrent Iph, the TL072 holds its inverting input at virtual ground 0.000 volts, and the feedback network of Rf equals 1 megaohm in parallel with Cf equals 5 picofarads sets the gain Vout equals plus Iph times Rf, one volt per microamp, with the compensation pole at about 31.8 kilohertz" h={716}>
    <Title>The TIA: every charge swept away the instant it arrives</Title>
    {/* light arrows */}
    <path d="M84 120 L128 168 M124 104 L168 152 M164 120 L208 168" stroke={COPPER} strokeWidth="3" />
    <polygon points="132,172 122,156 140,158" fill={COPPER} />
    <polygon points="172,156 162,140 180,142" fill={COPPER} />
    <text x="60" y="92" fontSize="15.5" fontWeight="700" fill={COPPER}>LIGHT → I_ph</text>
    {/* photodiode: vertical wire x=180, cathode top to node y=250, anode bottom to GND y=380 */}
    <path d="M180 250 V282" stroke={WIRE} strokeWidth="3" />
    <polygon points="180,282 162,312 198,312" fill={PANEL2} stroke={SKY} strokeWidth="2.5" />
    <path d="M158 282 H202" stroke={SKY} strokeWidth="3.5" />
    <path d="M180 312 V368" stroke={WIRE} strokeWidth="3" />
    <Gnd x={180} y={376} />
    <text x="60" y="252" fontSize="15" fill={DIM}>cathode ↑ to (−) input</text>
    <text x="52" y="330" fontSize="15.5" fontWeight="700" fill={SKY}>BPW34</text>
    <text x="52" y="354" fontSize="15" fill={DIM}>anode → GND</text>
    {/* node + wire to op-amp */}
    <Dot cx={180} cy={250} />
    <path d="M180 250 H330" stroke={WIRE} strokeWidth="3" />
    <text x="255" y="232" textAnchor="middle" fontSize="15" fontWeight="700" fill={GREEN}>virtual GND · 0.000 V</text>
    {/* op-amp triangle */}
    <polygon points="330,210 330,370 480,290" fill={PANEL2} stroke={GREEN} strokeWidth="2.5" />
    <text x="344" y="252" fontSize="19" fontWeight="700" fill={INK}>−</text>
    <text x="344" y="342" fontSize="19" fontWeight="700" fill={INK}>+</text>
    <text x="415" y="298" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={GREEN}>TL072</text>
    <text x="415" y="322" textAnchor="middle" fontSize="15" fill={DIM}>JFET · ±12 V</text>
    <path d="M330 330 H262" stroke={WIRE} strokeWidth="3" />
    <Gnd x={262} y={338} />
    {/* feedback: output up, left across top, down to node */}
    <path d="M480 290 H580 V168 H180 V250" stroke={WIRE} strokeWidth="3" fill="none" />
    <rect x="330" y="152" width="120" height="32" rx="6" fill={PANEL2} stroke={COPPER} strokeWidth="2.5" />
    <text x="390" y="174" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={COPPER}>Rf = 1 MΩ</text>
    <path d="M330 140 H450" stroke={MINT} strokeWidth="3" />
    <path d="M368 132 V148 M412 132 V148" stroke={MINT} strokeWidth="3" />
    <text x="390" y="122" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={MINT}>Cf = 5 pF (in parallel)</text>
    {/* output */}
    <path d="M580 290 H660" stroke={GREEN} strokeWidth="3.5" />
    <text x="620" y="272" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>Vout</text>
    <text x="620" y="322" textAnchor="middle" fontSize="15" fill={DIM}>Pin 1</text>
    <text x="24" y="428" fontSize="15.5" fill={INK}>The op-amp pumps every photo-charge through Rf instantly, so the photodiode never</text>
    <text x="24" y="452" fontSize="15.5" fill={INK}>develops a voltage of its own — that is why the response stays perfectly linear.</text>
    <FormulaPanel
      y={478}
      header="THE GAIN IS ONE RESISTOR (lesson numbers)"
      lines={[
        { t: 'Vout = +Iph · Rf — positive for this wiring: photocurrent flows out of', b: true },
        { t: 'the summing node. Rf = 1 MΩ → 1 µA gives +1 V out (Lab gain).', b: true },
        { t: 'Cf pole: f_pole = 1/(2π·Rf·Cf) = 1/(2π · 1 MΩ · 5 pF) ≈ 31.8 kHz.', c: DIM },
        { t: 'Bench magnitudes (Measure It): dark < 5 mV · flashlight ≈ +3.50 V · Pin 2 = 0.000 V.', c: DIM },
      ]}
    />
    <text x="24" y="652" fontSize="15.5" fill={INK}>Linearity: virtual ground holds the diode at 0 V — linear over 6 orders of magnitude.</text>
    <text x="24" y="678" fontSize="15" fill={DIM}>Responsivity (Go Deeper): Si at 850 nm, R ≈ 0.6 A/W — Iph = R · P_optical.</text>
    <text x="24" y="702" fontSize="15" fill={DIM}>Layout rule: keep the Pin-2 trace under 5 mm — stray capacitance is the enemy (Build It).</text>
  </Svg>
);

/* ============ Folder 21: TIA stability with/without Cf, process ============ */

export const TiaStabilityDiagram: React.FC = () => (
  <Svg title="TIA output under a 10 kilohertz pulsed LED: without the feedback capacitor the output rings and oscillates around 500 kilohertz because the BPW34 junction capacitance of about 70 picofarads at 0 volts bias forms a pole with the 1 megaohm feedback resistor and destroys the phase margin; with Cf equals 5 picofarads in parallel the pulses are clean and stable with zero overshoot" h={606}>
    <Title>Without Cf the amplifier sings; with Cf it settles</Title>
    <text x="24" y="84" fontSize="15.5" fontWeight="700" fill={RED}>NO Cf — pulsed LED at 10 kHz (Lab step 3): ringing / oscillation</text>
    <path d="M90 190 H170 V120" stroke={RED} strokeWidth="3.5" fill="none" />
    <path d="M170 120 q10 34 22 12 q11 -20 22 -4 q10 14 22 2 q10 -9 22 0 q9 7 22 1 q10 -4 30 0" stroke={RED} strokeWidth="3.5" fill="none" />
    <path d="M310 124 H420 V190 H680" stroke={RED} strokeWidth="3.5" fill="none" />
    <path d="M90 226 H680" stroke={EDGE} strokeWidth="1.5" />
    <text x="24" y="262" fontSize="15.5" fontWeight="700" fill={GREEN}>WITH Cf = 5 pF across Rf (Lab step 5): clean, stable, zero overshoot</text>
    <path d="M90 368 H200 V298 H440 V368 H680" stroke={GREEN} strokeWidth="3.5" fill="none" />
    <path d="M90 404 H680" stroke={EDGE} strokeWidth="1.5" />
    <text x="24" y="440" fontSize="15.5" fill={INK}>Same circuit, same light — the only difference is one 5 pF capacitor.</text>
    <FormulaPanel
      y={462}
      header="WHY IT RINGS — AND WHY 5 pF FIXES IT (Go Deeper)"
      lines={[
        { t: 'BPW34 Cj ≈ 70 pF at 0 V with Rf forms a feedback pole → 90° phase lag → oscillation.', b: true },
        { t: 'Cf adds a phase-lead zero that restores the phase margin — flat Butterworth response.', c: DIM },
        { t: 'Still oscillating (≈ 500 kHz)? Cf is too small — raise it toward 10 pF (Measure It).', c: DIM },
      ]}
    />
  </Svg>
);
