import React from 'react';

/**
 * Syllabus Folder 05 (Operational Amplifiers) —
 * original SVG diagrams for the folder's two syllabus-only lessons, drawn to the
 * same professional standard as syllabusDiagramsF04: proper symbols, complete
 * labels with ONLY each lesson's own values, formula panels with the lesson's
 * numbers substituted, in-diagram titles, and the bench-panel palette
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

/** IEC resistor on a vertical wire at x, centred on cy. */
const ResistorV: React.FC<{ x: number; cy: number; h?: number }> = ({ x, cy, h = 80 }) => (
  <rect x={x - 15} y={cy - h / 2} width="30" height={h} fill={PANEL2} stroke={INK} strokeWidth="2.5" />
);

/** IEC resistor on a horizontal wire at y, centred on cx. */
const ResistorH: React.FC<{ cx: number; y: number; w?: number }> = ({ cx, y, w = 80 }) => (
  <rect x={cx - w / 2} y={y - 15} width={w} height="30" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
);

/* ============ Folder 05: inverting amplifier / golden rules, primary ============ */

export const OpAmpInvertingDiagram: React.FC = () => (
  <Svg title="Inverting amplifier with virtual ground: input through Rin 10 kilo-ohms to Pin 2 of an LM358, feedback resistor Rf 100 kilo-ohms from output Pin 1 back to Pin 2, Pin 3 grounded, gain minus 10, Pin 2 held at 0.00 volts plus or minus 2 millivolts, powered by a dual plus/minus 12 volt supply with Pin 8 to plus 12 volts and Pin 4 to minus 12 volts" h={656}>
    <Title>Inverting amplifier: the virtual-ground machine</Title>
    {/* feedback path (drawn first, behind labels) */}
    <path d="M250 175 V130 H520 V215" stroke={WIRE} strokeWidth="3" fill="none" />
    <ResistorH cx={385} y={130} w={90} />
    <text x="385" y="110" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK}>Rf = 100 kΩ — feedback resistor</text>
    {/* input path */}
    <text x="24" y="182" fontSize="16" fontWeight="700" fill={SKY}>Vin</text>
    <path d="M70 175 H105 M195 175 H330" stroke={WIRE} strokeWidth="3" fill="none" />
    <ResistorH cx={150} y={175} w={90} />
    <text x="150" y="152" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK}>Rin = 10 kΩ</text>
    <polygon points="216,168 230,175 216,182" fill={SKY} />
    <text x="223" y="160" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={SKY}>I</text>
    <Dot cx={250} cy={175} />
    <text x="140" y="212" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={COPPER}>Pin 2 (−) — VIRTUAL GROUND</text>
    <text x="140" y="236" textAnchor="middle" fontSize="15" fill={DIM}>0.00 V ± 2 mV</text>
    {/* op-amp triangle */}
    <polygon points="330,140 330,290 480,215" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="344" y="186" fontSize="20" fontWeight="700" fill={INK}>−</text>
    <text x="344" y="262" fontSize="20" fontWeight="700" fill={INK}>+</text>
    <text x="398" y="222" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK}>LM358</text>
    {/* (+) input to ground */}
    <path d="M215 255 H330 M215 255 V300" stroke={WIRE} strokeWidth="3" fill="none" />
    <Ground x={215} y={300} />
    <text x="272" y="243" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={SKY}>Pin 3 (+)</text>
    <text x="272" y="282" textAnchor="middle" fontSize="15" fill={DIM}>tied to GND</text>
    {/* output */}
    <path d="M480 215 H620" stroke={WIRE} strokeWidth="3" />
    <Dot cx={520} cy={215} />
    <text x="628" y="221" fontSize="16" fontWeight="700" fill={GREEN}>Vout</text>
    <text x="520" y="242" textAnchor="middle" fontSize="15" fontWeight="700" fill={SKY}>Pin 1 (output)</text>
    <text x="520" y="268" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={GREEN}>−5.0 V for Vin = +0.5 V</text>
    {/* notes */}
    <text x="24" y="356" fontSize="15.5" fontWeight="700" fill={COPPER}>Power (dual ±12 V supply): Pin 8 → +12 V · Pin 4 → −12 V · Pin 3 stays at GND (0 V)</text>
    <text x="24" y="392" fontSize="15.5" fill={INK}>Rule 1: NO current enters Pin 2 or Pin 3 — so the current I through Rin has</text>
    <text x="24" y="418" fontSize="15.5" fill={INK}>nowhere else to go: ALL of it flows through Rf into the output.</text>
    <text x="24" y="452" fontSize="15.5" fill={INK}>Rule 2: negative feedback forces Pin 2 = Pin 3. Pin 3 is 0 V, so Pin 2 sits at</text>
    <text x="24" y="478" fontSize="15.5" fill={INK}>0.00 V ± 2 mV (Measure It) — a VIRTUAL ground, held there by the output,</text>
    <text x="24" y="504" fontSize="15.5" fill={INK}>not by any wire to GND.</text>
    <FormulaPanel
      y={524}
      header="GAIN — Av = −Rf / Rin · the minus sign means the output is inverted"
      lines={[
        { t: 'Av = −100 kΩ / 10 kΩ = −10 · Vin = +0.5 V → Vout = −5.0 V (Build It check)', b: true },
        { t: 'Practice check: Rf = 47 kΩ → Av = −4.7 · Vin = +0.5 V → Vout = −2.35 V' },
        { t: 'Negative Vout is possible because Pin 4 goes to −12 V: this build uses a dual ±12 V supply.', c: DIM },
      ]}
    />
  </Svg>
);

/* ============ Folder 05: feedback loop + follower, process ============ */

export const OpAmpFeedbackDiagram: React.FC = () => (
  <Svg title="Negative feedback self-correcting loop and the golden rules, with the Lab 5.1 voltage follower: a weak divider of two 100 kilo-ohm resistors across 10 volts makes 5.0 volts unloaded, the follower output stays at 5.00 volts even with a 1 kilo-ohm load" h={700}>
    <Title>Negative feedback: the output corrects itself</Title>
    {/* loop panel */}
    <rect x="24" y="70" width="400" height="222" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="44" y="98" fontSize="15" fontWeight="700" fill={COPPER}>THE SELF-CORRECTING LOOP</text>
    <text x="44" y="128" fontSize="15.5" fill={INK}>1 · Target: Pin 3 (+) held at 0 V (GND).</text>
    <text x="44" y="156" fontSize="15.5" fill={INK}>2 · Pin 2 (−) drifts up → Vout swings down.</text>
    <text x="44" y="184" fontSize="15.5" fill={INK}>3 · Rf drags Pin 2 back down toward 0 V.</text>
    <text x="44" y="212" fontSize="15.5" fill={INK}>4 · Balance: Pin 2 = Pin 3 — a virtual short,</text>
    <text x="44" y="238" fontSize="15.5" fill={INK}>held by feedback, not by a wire.</text>
    <text x="44" y="268" fontSize="15.5" fontWeight="700" fill={COPPER}>Rail hit = feedback fails: Pin 2 ≠ Pin 3.</text>
    {/* golden rules panel */}
    <rect x="448" y="70" width="248" height="222" rx="10" fill={PANEL2} stroke={COPPER2} strokeWidth="2" />
    <text x="468" y="98" fontSize="15" fontWeight="700" fill={COPPER}>THE GOLDEN RULES</text>
    <text x="468" y="130" fontSize="15.5" fontWeight="700" fill={GREEN}>RULE 1</text>
    <text x="468" y="154" fontSize="15.5" fill={INK}>No current enters either</text>
    <text x="468" y="178" fontSize="15.5" fill={INK}>input pin.</text>
    <text x="468" y="214" fontSize="15.5" fontWeight="700" fill={GREEN}>RULE 2</text>
    <text x="468" y="238" fontSize="15.5" fill={INK}>With negative feedback,</text>
    <text x="468" y="262" fontSize="15.5" fill={INK}>V+ = V− (virtual short).</text>
    {/* follower strip */}
    <text x="24" y="330" fontSize="15.5" fontWeight="700" fill={COPPER}>THE SAME RULES AS A BUFFER — the voltage follower (Lab 5.1)</text>
    <path d="M90 386 H230" stroke={COPPER} strokeWidth="3.5" />
    <text x="24" y="392" fontSize="16" fontWeight="700" fill={COPPER}>+10 V</text>
    <path d="M140 386 V420 M140 480 V498 M140 498 V518 M140 578 V598" stroke={WIRE} strokeWidth="3" fill="none" />
    <ResistorV x={140} cy={450} h={60} />
    <ResistorV x={140} cy={548} h={60} />
    <Dot cx={140} cy={498} />
    <text x="124" y="455" textAnchor="end" fontSize="15.5" fontWeight="700" fill={INK}>100 kΩ</text>
    <text x="124" y="553" textAnchor="end" fontSize="15.5" fontWeight="700" fill={INK}>100 kΩ</text>
    <Ground x={140} y={598} />
    <text x="156" y="486" fontSize="15.5" fontWeight="700" fill={SKY}>Pin 3 (+) · 5.0 V</text>
    <text x="164" y="524" fontSize="15" fill={DIM}>weak divider,</text>
    <text x="164" y="548" fontSize="15" fill={DIM}>unloaded</text>
    {/* follower op-amp */}
    <path d="M140 498 H330" stroke={WIRE} strokeWidth="3" />
    <path d="M470 478 V458 H330" stroke={WIRE} strokeWidth="3" fill="none" />
    <text x="415" y="444" textAnchor="middle" fontSize="15" fill={DIM}>Pin 1 tied back to Pin 2 (−)</text>
    <polygon points="330,438 330,518 420,478" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="342" y="466" fontSize="17" fontWeight="700" fill={INK}>−</text>
    <text x="342" y="508" fontSize="17" fontWeight="700" fill={INK}>+</text>
    <text x="380" y="486" textAnchor="middle" fontSize="15" fill={DIM}>LM358</text>
    <path d="M420 478 H560" stroke={WIRE} strokeWidth="3" />
    <Dot cx={470} cy={478} />
    <text x="535" y="522" textAnchor="end" fontSize="15.5" fontWeight="700" fill={GREEN}>Vout = 5.00 V</text>
    {/* load */}
    <path d="M560 478 V500 M560 560 V580" stroke={WIRE} strokeWidth="3" fill="none" />
    <ResistorV x={560} cy={530} h={60} />
    <Ground x={560} y={580} />
    <text x="576" y="524" fontSize="15.5" fontWeight="700" fill={INK}>1 kΩ load</text>
    <text x="576" y="548" fontSize="15" fill={DIM}>heavy!</text>
    {/* footer */}
    <text x="24" y="656" fontSize="15.5" fill={INK}>Without the follower, this divider sags under a 1 kΩ load (Folder 03's lesson).</text>
    <text x="24" y="682" fontSize="15.5" fill={INK}>With it: Pin 3 draws ~0 current, Pin 1 drives the load — output stays 5.00 V.</text>
  </Svg>
);

/* ============ Folder 05: Schmitt trigger circuit, primary ============ */

export const SchmittCircuitDiagram: React.FC = () => (
  <Svg title="Non-inverting Schmitt trigger: a 10 kilo-ohm and 10 kilo-ohm divider across 12 volts sets Vref 6.0 volts at Pin 2, the sensor signal enters Pin 3 through Rin 10 kilo-ohms, and Rf 100 kilo-ohms feeds the output back to Pin 3 as positive feedback, giving UTP 6.60 volts and LTP 5.50 volts" h={688}>
    <Title>Schmitt trigger: positive feedback, two thresholds</Title>
    {/* reference divider */}
    <path d="M60 110 H200" stroke={COPPER} strokeWidth="3.5" />
    <text x="24" y="102" fontSize="16" fontWeight="700" fill={COPPER}>+12 V</text>
    <path d="M120 110 V140 M120 220 V250 M120 250 V280 M120 360 V390" stroke={WIRE} strokeWidth="3" fill="none" />
    <ResistorV x={120} cy={180} />
    <ResistorV x={120} cy={320} />
    <Dot cx={120} cy={250} />
    <Ground x={120} y={390} />
    <text x="104" y="185" textAnchor="end" fontSize="15.5" fontWeight="700" fill={INK}>10 kΩ</text>
    <text x="104" y="325" textAnchor="end" fontSize="15.5" fontWeight="700" fill={INK}>10 kΩ</text>
    <text x="136" y="238" fontSize="15.5" fontWeight="700" fill={SKY}>Vref = 6.0 V</text>
    {/* (-) feed: node -> step up -> triangle */}
    <path d="M120 250 H200 V215 H330" stroke={WIRE} strokeWidth="3" fill="none" />
    <text x="262" y="203" textAnchor="end" fontSize="15.5" fontWeight="700" fill={SKY}>Pin 2 (−)</text>
    {/* feedback path */}
    <path d="M520 250 V150 H275 V285" stroke={WIRE} strokeWidth="3" fill="none" />
    <ResistorH cx={400} y={150} w={90} />
    <text x="400" y="130" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={COPPER}>Rf = 100 kΩ — POSITIVE feedback</text>
    {/* input path */}
    <text x="24" y="278" fontSize="16" fontWeight="700" fill={SKY}>Vin (sensor)</text>
    <path d="M70 285 H170 M260 285 H330" stroke={WIRE} strokeWidth="3" fill="none" />
    <ResistorH cx={215} y={285} w={90} />
    <text x="215" y="262" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK}>Rin = 10 kΩ</text>
    <Dot cx={275} cy={285} />
    <text x="275" y="330" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={SKY}>Pin 3 (+)</text>
    <text x="275" y="354" textAnchor="middle" fontSize="15" fill={DIM}>threshold moves with Vout</text>
    {/* op-amp triangle */}
    <polygon points="330,170 330,330 480,250" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="344" y="223" fontSize="20" fontWeight="700" fill={INK}>−</text>
    <text x="344" y="293" fontSize="20" fontWeight="700" fill={INK}>+</text>
    <text x="402" y="258" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>LM358 / LM393</text>
    {/* output */}
    <path d="M480 250 H614" stroke={WIRE} strokeWidth="3" />
    <Dot cx={520} cy={250} />
    <text x="520" y="232" textAnchor="middle" fontSize="15" fontWeight="700" fill={SKY}>Pin 1 · OUT</text>
    <text x="622" y="256" fontSize="16" fontWeight="700" fill={GREEN}>Vout</text>
    <text x="520" y="286" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={GREEN}>0 V or +11 V</text>
    {/* notes */}
    <text x="24" y="452" fontSize="15.5" fill={INK}>Output HIGH → Rf lifts Pin 3: the trip point rises to UTP = 6.60 V.</text>
    <text x="24" y="478" fontSize="15.5" fill={INK}>Output LOW → Rf pulls Pin 3 down: the trip point falls to LTP = 5.50 V.</text>
    <text x="24" y="504" fontSize="15" fill={DIM}>Power (Build It): Pin 8 → +12 V · Pin 4 → GND · single 12 V supply.</text>
    <FormulaPanel
      y={524}
      header="HYSTERESIS — Vh = UTP − LTP · the noise-immunity deadband"
      lines={[
        { t: 'UTP = 6.60 V (rising) · LTP = 5.50 V (falling) · Vh = 1.10 V', b: true },
        { t: 'Noise smaller than the 1.10 V band cannot retrigger the output.' },
        { t: 'LM393 note (Build It): open-collector output needs a 4.7 kΩ pull-up to +12 V.', c: DIM },
      ]}
    />
    <text x="24" y="672" fontSize="15" fill={DIM}>Between 5.50 V and 6.60 V is no-man's land: the output simply keeps its last state.</text>
  </Svg>
);

/* ============ Folder 05: hysteresis waveforms + transfer curve, process ============ */

export const SchmittHysteresisDiagram: React.FC = () => (
  <Svg title="Hysteresis in action: a noisy slow sensor signal hovering near the 6.0 volt reference crosses the reference many times but the output switches only at UTP 6.60 volts rising and LTP 5.50 volts falling, with the transfer curve showing the 1.10 volt memory loop" h={684}>
    <Title>Hysteresis: two thresholds, one clean snap</Title>
    <text x="24" y="80" fontSize="15.5" fontWeight="700" fill={SKY}>TOP — Vin: a slow, noisy sensor signal hovering near Vref = 6.0 V</text>
    {/* threshold + reference lines */}
    <path d="M90 138 H560 M90 162 H560" stroke={COPPER2} strokeWidth="2" strokeDasharray="6 4" />
    <path d="M90 150 H560" stroke={LINE} strokeWidth="2" strokeDasharray="3 4" />
    <text x="82" y="155" textAnchor="end" fontSize="15" fill={DIM}>6.0 V</text>
    <text x="568" y="142" fontSize="15" fontWeight="700" fill={COPPER}>UTP 6.60 V</text>
    <text x="568" y="166" fontSize="15" fontWeight="700" fill={COPPER}>LTP 5.50 V</text>
    {/* noisy input wave: rises through UTP at x=398, falls through LTP at x=535 */}
    <path d="M90 192 L130 178 L165 186 L200 168 L235 176 L270 158 L300 166 L330 150 L360 158 L390 142 L398 139 L420 148 L455 132 L490 138 L520 152 L535 162 L560 176" fill="none" stroke={SKY} strokeWidth="3.5" />
    <Dot cx={398} cy={139} />
    <Dot cx={535} cy={162} />
    {/* switching markers spanning both panels */}
    <path d="M398 120 V384 M535 128 V384" stroke={COPPER2} strokeWidth="2" strokeDasharray="5 4" />
    <text x="24" y="238" fontSize="15.5" fontWeight="700" fill={GREEN}>BOTTOM — Vout: LOW until UTP, HIGH until LTP — no chatter in between</text>
    <text x="82" y="305" textAnchor="end" fontSize="15" fill={DIM}>+11 V</text>
    <text x="82" y="365" textAnchor="end" fontSize="15" fill={DIM}>0 V</text>
    <path d="M90 360 H398 V300 H535 V360 H560" fill="none" stroke={GREEN} strokeWidth="3.5" />
    <text x="24" y="416" fontSize="15.5" fill={INK}>Between the crossings the noise wiggles across 6.0 V again and again — a plain</text>
    <text x="24" y="442" fontSize="15.5" fill={INK}>comparator would chatter hundreds of times. Here nothing happens: state locked.</text>
    {/* transfer curve */}
    <text x="24" y="486" fontSize="15.5" fontWeight="700" fill={COPPER}>THE TRANSFER CURVE — output vs input, with its memory loop</text>
    <path d="M150 510 V640 M150 640 H430" stroke={LINE} strokeWidth="2.5" />
    <path d="M170 625 H300 M300 625 V545 M300 545 H219 M219 545 V625" fill="none" stroke={GREEN} strokeWidth="3.5" />
    <polygon points="242,619 256,625 242,631" fill={GREEN} />
    <polygon points="268,539 254,545 268,551" fill={GREEN} />
    <text x="170" y="612" fontSize="15" fill={DIM}>LOW (0 V)</text>
    <text x="310" y="538" fontSize="15" fontWeight="700" fill={GREEN}>HIGH (+11 V)</text>
    <text x="300" y="500" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={COPPER}>UTP</text>
    <text x="219" y="500" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={COPPER}>LTP</text>
    <text x="219" y="664" textAnchor="middle" fontSize="15" fill={DIM}>5.50</text>
    <text x="260" y="664" textAnchor="middle" fontSize="15" fill={DIM}>6.0</text>
    <text x="300" y="664" textAnchor="middle" fontSize="15" fill={DIM}>6.60</text>
    <path d="M260 634 V646" stroke={LINE} strokeWidth="2.5" />
    <text x="438" y="645" fontSize="15" fill={DIM}>Vin →</text>
    <text x="138" y="520" textAnchor="end" fontSize="15" fontWeight="700" fill={INK}>Vout</text>
    <text x="460" y="548" fontSize="15.5" fill={INK}>Rising: switches at UTP.</text>
    <text x="460" y="574" fontSize="15.5" fill={INK}>Falling: switches at LTP.</text>
    <text x="460" y="600" fontSize="15.5" fill={INK}>The gap — Vh = 1.10 V —</text>
    <text x="460" y="626" fontSize="15.5" fill={INK}>is the noise immunity.</text>
  </Svg>
);
