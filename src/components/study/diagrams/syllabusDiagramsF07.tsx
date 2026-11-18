import React from 'react';

/**
 * Syllabus Folder 07 (Digital Electronics) —
 * original SVG diagrams for the folder's two syllabus-only lessons, drawn to
 * the same professional standard as syllabusDiagramsF06: proper symbols
 * (ANSI NOT / NAND gate shapes, IEC resistors, switch contacts), complete
 * labels with ONLY each lesson's own values, formula panels with the
 * lesson's numbers, in-diagram titles, and the bench-panel palette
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

const Ground: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g stroke={WIRE} strokeWidth="3">
    <path d={`M${x} ${y} V${y + 12}`} />
    <path d={`M${x - 16} ${y + 12} H${x + 16} M${x - 10} ${y + 20} H${x + 10} M${x - 4} ${y + 28} H${x + 4}`} />
  </g>
);

/** IEC resistor on a vertical wire at x, centred on cy. */
const ResistorV: React.FC<{ x: number; cy: number; h?: number }> = ({ x, cy, h = 70 }) => (
  <rect x={x - 15} y={cy - h / 2} width="30" height={h} fill={PANEL2} stroke={INK} strokeWidth="2.5" />
);

/** IEC resistor on a horizontal wire at y, centred on cx. */
const ResistorH: React.FC<{ cx: number; y: number; w?: number }> = ({ cx, y, w = 80 }) => (
  <rect x={cx - w / 2} y={y - 15} width={w} height="30" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
);

/** Three reading / state boxes in a row. */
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

/** ANSI NAND gate: D-shaped body + output bubble. Body spans x..x+110, y..y+80.
 *  Inputs enter at y+20 and y+60; output leaves at y+40 from x+122. */
const NandGate: React.FC<{ x: number; y: number; label: string }> = ({ x, y, label }) => (
  <g>
    <path
      d={`M${x} ${y} H${x + 55} A40 40 0 0 1 ${x + 55} ${y + 80} H${x} Z`}
      fill={PANEL}
      stroke={INK}
      strokeWidth="2.5"
    />
    <circle cx={x + 104} cy={y + 40} r="9" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x={x + 30} y={y + 47} textAnchor="middle" fontSize="15" fontWeight="700" fill={DIM}>{label}</text>
  </g>
);

/* ============ Folder 07: floating input + pull-up circuit, primary ============ */

export const FloatingPullupDiagram: React.FC = () => (
  <Svg title="Pull-up resistor circuit: a 10 kilo-ohm resistor ties Pin 1 of a 74HC04 inverter to plus 5 volts, a pushbutton switch pulls Pin 1 to ground when pressed, and Pin 2 drives an LED through a 330 ohm resistor; switch open the input is 5 volts HIGH with zero current, switch closed the input is 0 volts LOW with 0.5 milliamps through the resistor" h={716}>
    <Title>Pull-up resistor: Pin 1 held at a defined level</Title>
    {/* +5 V rail */}
    <path d="M110 104 H640" stroke={COPPER} strokeWidth="3.5" />
    <text x="24" y="110" fontSize="16" fontWeight="700" fill={COPPER}>+5 V rail</text>
    {/* pull-up branch: rail down through resistor to the input node */}
    <path d="M260 104 V128 M260 198 V228" stroke={WIRE} strokeWidth="3" fill="none" />
    <ResistorV x={260} cy={163} h={70} />
    <text x="282" y="152" fontSize="15.5" fontWeight="700" fill={INK}>10 kΩ pull-up</text>
    <text x="282" y="176" fontSize="15" fill={DIM}>Pin 1 → +5 V</text>
    <Dot cx={260} cy={228} />
    {/* switch branch: node down through the open switch to GND */}
    <path d="M260 228 V272" stroke={WIRE} strokeWidth="3" fill="none" />
    <circle cx={260} cy={280} r="5" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <path d="M260 280 L316 248" stroke={INK} strokeWidth="3" />
    <circle cx={322} cy={244} r="5" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <path d="M322 244 V330" stroke={WIRE} strokeWidth="3" fill="none" />
    <Ground x={322} y={330} />
    <text x="180" y="316" textAnchor="end" fontSize="15.5" fontWeight="700" fill={INK}>Pushbutton</text>
    <text x="180" y="340" textAnchor="end" fontSize="15" fill={DIM}>to GND</text>
    {/* input wire to the inverter */}
    <path d="M260 228 H372" stroke={WIRE} strokeWidth="3" fill="none" />
    <text x="316" y="214" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={SKY}>Pin 1</text>
    {/* ANSI NOT gate: triangle + bubble */}
    <polygon points="372,178 372,278 462,228" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <circle cx={471} cy={228} r="9" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="412" y="235" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK}>74HC04</text>
    {/* output wire to the LED branch */}
    <path d="M480 228 H596" stroke={WIRE} strokeWidth="3" fill="none" />
    <text x="538" y="214" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={SKY}>Pin 2 · output</text>
    <Dot cx={596} cy={228} />
    {/* LED branch: LED then 330 ohm to GND (Build It wiring order) */}
    <path d="M596 228 V252" stroke={WIRE} strokeWidth="3" fill="none" />
    <polygon points="581,252 611,252 596,278" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
    <path d="M581 278 H611" stroke={INK} strokeWidth="3" />
    <path d="M618 256 L632 242 M626 262 L640 248" stroke={COPPER} strokeWidth="2.5" />
    <polygon points="632,242 624,244 630,250" fill={COPPER} />
    <polygon points="640,248 632,250 638,256" fill={COPPER} />
    <text x="566" y="272" textAnchor="end" fontSize="15.5" fontWeight="700" fill={INK}>LED · 5 mm green</text>
    <path d="M596 278 V300 M596 370 V392" stroke={WIRE} strokeWidth="3" fill="none" />
    <ResistorV x={596} cy={335} h={70} />
    <text x="570" y="330" textAnchor="end" fontSize="15.5" fontWeight="700" fill={INK}>330 Ω</text>
    <text x="570" y="354" textAnchor="end" fontSize="15" fill={DIM}>current limiter</text>
    <Ground x={596} y={392} />
    {/* power note */}
    <text x="24" y="404" fontSize="15" fill={DIM}>Power (Build It): Pin 14 → +5 V · Pin 7 → GND · 74HC range 2.0 V to 6.0 V.</text>
    <text x="24" y="430" fontSize="15" fill={DIM}>Tie EVERY unused input on the chip to Vcc or GND — never leave one floating.</text>
    {/* the two defined states */}
    <ReadingBoxes
      y={452}
      items={[
        { f: 'SWITCH OPEN', v: 'Pin 1 = 5.00 V · HIGH', d: 'I = 0 µA · LED OFF' },
        { f: 'SWITCH CLOSED', v: 'Pin 1 = 0.00 V · LOW', d: 'I = 0.5 mA · LED ON' },
        { f: 'NO PULL-UP (forbidden)', v: 'Pin 1 drifts 1.2–3.5 V', d: 'LED flickers erratically' },
      ]}
    />
    <FormulaPanel
      y={544}
      header="WHY 10 kΩ WORKS — current flows only when the switch is closed"
      lines={[
        { t: 'Switch closed: I = V / R = 5 V / 10 kΩ = 0.5 mA — the lesson’s own check.', b: true },
        { t: 'Switch open: CMOS Zin ≈ 10¹² Ω (Cin ≈ 3–5 pF) draws ~nothing, so I = 0 µA.' },
        { t: 'Without the resistor that huge impedance makes the pin an antenna:', c: DIM },
        { t: 'static + 60 Hz hum set its voltage — never a defined logic level.', c: DIM },
      ]}
    />
    <text x="24" y="700" fontSize="15" fill={DIM}>The inverter flips the sense: input HIGH gives output LOW (LED off); press gives LED on.</text>
  </Svg>
);

/* ============ Folder 07: floating vs held voltage, process ============ */

export const FloatingWanderDiagram: React.FC = () => (
  <Svg title="Floating pin voltage wandering between 1.2 and 3.5 volts inside the forbidden zone between VIL 1.35 volts and VIH 3.15 volts quoted for 74HC at 4.5 volts, near the 2.5 volt mid-rail where both transistors conduct, compared with a pulled-up pin held at a rock-solid 5.00 volts open and 0.00 volts closed" h={716}>
    <Title>Floating vs held: what the pin voltage really does</Title>
    {/* ===== TOP: floating trace ===== */}
    <text x="24" y="80" fontSize="15.5" fontWeight="700" fill={RED}>TOP — Pin 1 FLOATING: the DMM reads an erratic drift, 1.2 V to 3.5 V</text>
    {/* forbidden zone band: 5 V at y=104, 0 V at y=224 -> 24 px per volt.
        Zone 1.35..3.15 V -> y 191.6 .. 148.4 */}
    <rect x="90" y="148" width="470" height="44" fill={COPPER2} opacity="0.28" />
    <path d="M90 104 H560 M90 164 H560 M90 224 H560" stroke={EDGE} strokeWidth="1.5" />
    <path d="M90 104 V224 M560 104 V224" stroke={LINE} strokeWidth="2" />
    <path d="M90 148 H560 M90 192 H560" stroke={COPPER2} strokeWidth="2" strokeDasharray="6 4" />
    <text x="80" y="110" textAnchor="end" fontSize="15" fill={DIM}>5 V</text>
    <text x="80" y="170" textAnchor="end" fontSize="15" fill={DIM}>2.5 V</text>
    <text x="80" y="230" textAnchor="end" fontSize="15" fill={DIM}>0 V</text>
    <text x="568" y="144" fontSize="15" fontWeight="700" fill={COPPER}>VIH = 3.15 V</text>
    <text x="568" y="196" fontSize="15" fontWeight="700" fill={COPPER}>VIL = 1.35 V</text>
    {/* wandering trace, staying inside 1.2..3.5 V (y 195.2 .. 140) */}
    <path d="M90 168 L125 150 L160 182 L195 144 L230 172 L265 152 L300 186 L335 146 L370 170 L405 156 L440 184 L475 148 L510 174 L560 158" stroke={RED} strokeWidth="3.5" fill="none" />
    <rect x="140" y="157" width="370" height="27" fill={PANEL} opacity="0.88" />
    <text x="325" y="176" textAnchor="middle" fontSize="15" fontWeight="700" fill={COPPER}>FORBIDDEN ZONE — neither HIGH nor LOW</text>
    <text x="24" y="256" fontSize="15.5" fill={INK}>Coupled noise — static and 60 Hz mains hum on a ~10¹² Ω antenna — drags the pin</text>
    <text x="24" y="282" fontSize="15.5" fill={INK}>through the zone. Near ≈ 2.5 V (mid-rail) BOTH the PMOS and NMOS are partly on:</text>
    <text x="24" y="308" fontSize="15.5" fontWeight="700" fill={RED}>shoot-through current flows Vcc → GND and the IC heats up.</text>
    {/* ===== BOTTOM: held trace ===== */}
    <text x="24" y="352" fontSize="15.5" fontWeight="700" fill={GREEN}>BOTTOM — Pin 1 WITH the 10 kΩ pull-up: two rock-solid levels, nothing between</text>
    <path d="M90 380 H560 M90 440 H560 M90 500 H560" stroke={EDGE} strokeWidth="1.5" />
    <path d="M90 380 V500 M560 380 V500" stroke={LINE} strokeWidth="2" />
    <text x="80" y="386" textAnchor="end" fontSize="15" fill={DIM}>5 V</text>
    <text x="80" y="506" textAnchor="end" fontSize="15" fill={DIM}>0 V</text>
    <path d="M90 380 H330 V500 H560" stroke={GREEN} strokeWidth="3.5" fill="none" />
    <Dot cx={330} cy={380} color={GREEN} />
    <text x="120" y="404" fontSize="15" fontWeight="700" fill={INK}>Switch OPEN: 5.00 V · HIGH</text>
    <text x="350" y="476" fontSize="15" fontWeight="700" fill={INK}>Switch CLOSED: 0.00 V · LOW</text>
    <text x="24" y="540" fontSize="15.5" fill={INK}>One clean step at the press. The pin never sits in the forbidden zone, so there is</text>
    <text x="24" y="566" fontSize="15.5" fill={INK}>no shoot-through, no wild switching — the output LED is solidly OFF, then solidly ON.</text>
    <FormulaPanel
      y={588}
      header="NOISE MARGINS — NM_H = VOH(min) − VIH(min) · NM_L = VIL(max) − VOL(max)"
      lines={[
        { t: 'Lesson thresholds (74HC at 4.5 V): VIH = 3.15 V · VIL = 1.35 V.', b: true },
        { t: 'A floating pin lives in that zone; a pulled-up pin sits well above VIH.', c: DIM },
      ]}
    />
  </Svg>
);

/* ============ Folder 07: SR latch debouncer circuit, primary ============ */

export const SrLatchDiagram: React.FC = () => (
  <Svg title="SR latch debouncer: two cross-coupled NAND gates of a 74HC00, Pin 3 output Q feeding Pin 5, Pin 6 output Q-bar feeding Pin 2, both active-low inputs Pin 1 and Pin 4 pulled up to plus 5 volts by 10 kilo-ohm resistors and pulled low one at a time by a break-before-make SPDT switch whose wiper is grounded" h={806}>
    <Title>SR latch debouncer: cross-coupled NAND gates</Title>
    {/* +5 V rail */}
    <path d="M120 92 H330" stroke={COPPER} strokeWidth="3.5" />
    <text x="24" y="76" fontSize="16" fontWeight="700" fill={COPPER}>+5 V rail</text>
    {/* pull-up for ~S: rail down the x=180 column to the ~S node (y=170) */}
    <path d="M180 92 V108 M180 152 V170" stroke={WIRE} strokeWidth="3" fill="none" />
    <ResistorV x={180} cy={130} h={44} />
    <text x="196" y="132" fontSize="15.5" fontWeight="700" fill={INK}>10 kΩ pull-up</text>
    {/* pull-up for ~R: a +5 V stub on the ~R wire itself (standard rail stub) */}
    <text x="24" y="456" fontSize="16" fontWeight="700" fill={COPPER}>+5 V</text>
    <path d="M70 450 H86 M150 450 H180" stroke={WIRE} strokeWidth="3" fill="none" />
    <ResistorH cx={118} y={450} w={64} />
    <text x="118" y="424" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK}>10 kΩ pull-up</text>
    {/* ~S node + wire into NAND 1 Pin 1 */}
    <Dot cx={180} cy={170} />
    <path d="M180 170 H330" stroke={WIRE} strokeWidth="3" fill="none" />
    <text x="200" y="156" fontSize="15.5" fontWeight="700" fill={SKY}>Pin 1 · ~S</text>
    {/* ~R node + wire into NAND 2 Pin 4 */}
    <Dot cx={180} cy={450} />
    <path d="M180 450 H330" stroke={WIRE} strokeWidth="3" fill="none" />
    <text x="250" y="476" textAnchor="end" fontSize="15.5" fontWeight="700" fill={SKY}>Pin 4 · ~R</text>
    {/* SPDT switch: contacts A (from ~S) and B (to ~R), wiper grounded.
        Contact A wire drops from the ~S node; contact B wire rises from the ~R node. */}
    <path d="M180 170 V238" stroke={WIRE} strokeWidth="3" fill="none" />
    <circle cx={180} cy={246} r="5" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <path d="M180 354 V450" stroke={WIRE} strokeWidth="3" fill="none" />
    <circle cx={180} cy={346} r="5" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    {/* wiper pivot at (108,296), blade resting on contact A */}
    <Dot cx={108} cy={296} color={INK} />
    <path d="M108 296 L180 246" stroke={INK} strokeWidth="3" />
    <path d="M108 296 V322" stroke={WIRE} strokeWidth="3" fill="none" />
    <Ground x={108} y={322} />
    <text x="60" y="282" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK}>SPDT wiper</text>
    <text x="60" y="306" textAnchor="middle" fontSize="15" fill={DIM}>to GND</text>
    <text x="196" y="252" fontSize="15" fontWeight="700" fill={INK}>A</text>
    <text x="196" y="352" fontSize="15" fontWeight="700" fill={INK}>B</text>
    {/* NAND gates */}
    <NandGate x={330} y={150} label="NAND 1" />
    <NandGate x={330} y={390} label="NAND 2" />
    <text x="385" y="262" textAnchor="middle" fontSize="15" fill={DIM}>74HC00</text>
    {/* Q output */}
    <path d="M443 190 H620" stroke={WIRE} strokeWidth="3" fill="none" />
    <Dot cx={500} cy={190} />
    <text x="628" y="184" fontSize="16" fontWeight="700" fill={GREEN}>Q</text>
    <text x="628" y="208" fontSize="15" fill={DIM}>Pin 3</text>
    {/* ~Q output */}
    <path d="M443 430 H620" stroke={WIRE} strokeWidth="3" fill="none" />
    <Dot cx={500} cy={430} />
    <text x="628" y="424" fontSize="16" fontWeight="700" fill={GREEN}>~Q</text>
    <text x="628" y="448" fontSize="15" fill={DIM}>Pin 6</text>
    {/* feedback Q (Pin 3) -> Pin 5: down the right channel, across the gap, into NAND 2 top input */}
    <path d="M500 190 V330 H290 V410 H330" stroke={WIRE} strokeWidth="3" fill="none" />
    <text x="395" y="322" textAnchor="middle" fontSize="15" fontWeight="700" fill={COPPER}>Pin 3 → Pin 5 feedback</text>
    <text x="290" y="436" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={SKY}>Pin 5</text>
    {/* feedback ~Q (Pin 6) -> Pin 2: outer loop below, up the x=260 column
        (with a hop over the ~R wire at y=430), into NAND 1 bottom input */}
    <path d="M500 430 V500 H260 V458" stroke={WIRE} strokeWidth="3" fill="none" />
    <path d="M260 458 A9 9 0 0 0 260 442" stroke={WIRE} strokeWidth="3" fill="none" />
    <path d="M260 442 V210 H330" stroke={WIRE} strokeWidth="3" fill="none" />
    <text x="380" y="518" textAnchor="middle" fontSize="15" fontWeight="700" fill={COPPER}>Pin 6 → Pin 2 feedback</text>
    <text x="295" y="196" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={SKY}>Pin 2</text>
    {/* notes */}
    <text x="24" y="540" fontSize="15" fill={DIM}>Power (Build It): Pin 14 → +5 V · Pin 7 → GND.</text>
    <text x="24" y="564" fontSize="15" fill={DIM}>Monitor LEDs on Q and ~Q, each with a 330 Ω resistor. Contacts: A → ~S, B → ~R.</text>
    <text x="24" y="588" fontSize="15" fill={DIM}>Break-before-make switch: the wiper leaves one contact before touching the other.</text>
    {/* the three states */}
    <ReadingBoxes
      y={612}
      items={[
        { f: 'WIPER ON A', v: '~S = 0 · Q flips + holds', d: 'first touch decides' },
        { f: 'WIPER IN MID-AIR', v: '~S = 1 · ~R = 1 · HOLD', d: 'bounce cannot change Q' },
        { f: 'BOTH INPUTS LOW', v: '~S = ~R = 0 · FORBIDDEN', d: 'Q = ~Q = HIGH · invalid' },
      ]}
    />
    <FormulaPanel
      y={700}
      header="ACTIVE-LOW NAND LATCH — the inputs are named for what a LOW does"
      lines={[
        { t: '~S = 0 sets Q · ~R = 0 resets Q · ~S = ~R = 1 holds — the bounce state.', b: true },
        { t: 'Cross-coupling is the memory: each gate’s output is the other gate’s input.', c: DIM },
      ]}
    />
  </Svg>
);

/* ============ Folder 07: bounce in, clean step out, process ============ */

export const BounceDebounceDiagram: React.FC = () => (
  <Svg title="Contact bounce waveform: the raw switch contact bursts with 10 to 30 erratic pulses between 0 and 5 volts over the lesson 12 millisecond scope window, while the SR latch output Q makes a single clean step at the very first contact and never moves again" h={724}>
    <Title>Contact bounce in — one clean step out</Title>
    {/* ===== TOP: raw contact ===== */}
    <text x="24" y="80" fontSize="15.5" fontWeight="700" fill={RED}>TOP — Raw contact (Pin 1, no debouncing): a burst of 10–30 erratic pulses</text>
    <path d="M90 110 H620 M90 170 H620 M90 230 H620" stroke={EDGE} strokeWidth="1.5" />
    <path d="M90 110 V230 M620 110 V230" stroke={LINE} strokeWidth="2" />
    <text x="80" y="116" textAnchor="end" fontSize="15" fill={DIM}>5 V</text>
    <text x="80" y="236" textAnchor="end" fontSize="15" fill={DIM}>0 V</text>
    {/* burst: held HIGH, first touch at x=170, ~14 rapid toggles, settles LOW */}
    <path d="M90 110 H170 V230 H184 V110 H196 V230 H210 V110 H222 V230 H236 V110 H248 V230 H262 V110 H274 V230 H288 V110 H300 V230 H314 V110 H326 V230 H340 V110 H352 V230 H366 V110 H378 V230 H392 V110 H404 V230 H620" stroke={RED} strokeWidth="3.5" fill="none" />
    <path d="M170 96 V262" stroke={COPPER2} strokeWidth="2" strokeDasharray="5 4" />
    <text x="170" y="282" textAnchor="middle" fontSize="15" fontWeight="700" fill={COPPER}>first touch</text>
    <text x="430" y="282" textAnchor="middle" fontSize="15" fill={DIM}>bounce burst — the lesson’s 12 ms scope window</text>
    <text x="620" y="100" textAnchor="end" fontSize="15" fill={DIM}>settled LOW</text>
    <text x="24" y="316" fontSize="15.5" fill={INK}>The metal contacts collide and rebound like a dropped ping-pong ball. A counter or</text>
    <text x="24" y="342" fontSize="15.5" fill={INK}>microcontroller counts EVERY edge: one press becomes many false clicks.</text>
    {/* ===== BOTTOM: latch output ===== */}
    <text x="24" y="386" fontSize="15.5" fontWeight="700" fill={GREEN}>BOTTOM — Latch output Q (Pin 3): a single, pristine step — zero bounce glitches</text>
    <path d="M90 416 H620 M90 476 H620 M90 536 H620" stroke={EDGE} strokeWidth="1.5" />
    <path d="M90 416 V536 M620 416 V536" stroke={LINE} strokeWidth="2" />
    <text x="80" y="422" textAnchor="end" fontSize="15" fill={DIM}>5 V</text>
    <text x="80" y="542" textAnchor="end" fontSize="15" fill={DIM}>0 V</text>
    <path d="M170 402 V568" stroke={COPPER2} strokeWidth="2" strokeDasharray="5 4" />
    <path d="M90 536 H170 V416 H620" stroke={GREEN} strokeWidth="3.5" fill="none" />
    <text x="200" y="452" fontSize="15" fontWeight="700" fill={INK}>Q steps ONCE at the first touch — then holds</text>
    <text x="24" y="600" fontSize="15.5" fill={INK}>While the contact bounces in mid-air, both latch inputs are pulled HIGH</text>
    <text x="24" y="626" fontSize="15.5" fill={INK}>(~S = 1, ~R = 1) — the HOLD state — so the remaining bounces change nothing.</text>
    <FormulaPanel
      y={644}
      header="BOUNCE WINDOW — t_bounce ≈ 5–20 ms (lesson range)"
      lines={[
        { t: 'Counter without debouncing: +3 to 15 counts per press. With the latch: exactly 1.', b: true },
      ]}
    />
  </Svg>
);
