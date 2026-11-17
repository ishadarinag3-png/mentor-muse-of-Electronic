import React from 'react';

/**
 * Syllabus Folder 09 (Microcontrollers & Embedded Systems) — original SVG
 * diagrams for the two syllabus-only lessons, drawn to the same professional
 * standard as the curriculum chapters: proper symbols, complete labels with
 * ONLY each lesson's own values, formula panels with the lesson's numbers
 * substituted, in-diagram titles, and the bench-panel palette
 * (#0B2016/#10291C panels, #1E4634 edge, #E6F2EA ink, copper #E8A15C/#CE7F3A,
 * PCB green #4ADE80/#34D399, sky #38BDF8, wire #B9D6C6).
 * viewBox is 720 wide; label fonts >= 15 keep text readable on phones.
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

const Dot: React.FC<{ cx: number; cy: number; color?: string }> = ({ cx, cy, color = COPPER }) => (
  <circle cx={cx} cy={cy} r="6.5" fill={color} stroke={DARK} strokeWidth="2" />
);

/**
 * Open-drain NMOS pull-down stage. The drain wire arrives at (x, y) from the
 * bus line above; the gate lead leaves to the right (TX data); the source
 * returns to ground. Drawn once per device on its SDA tap.
 */
const NmosPullDown: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g stroke={WIRE} strokeWidth="3" fill="none">
    {/* drain lead + jog to the channel top */}
    <path d={`M${x} ${y} V${y + 16} H${x - 12} V${y + 20}`} />
    {/* channel */}
    <path d={`M${x - 12} ${y + 20} V${y + 56}`} stroke={INK} strokeWidth="3.5" />
    {/* gate bar + lead */}
    <path d={`M${x - 2} ${y + 20} V${y + 52}`} stroke={INK} strokeWidth="3.5" />
    <path d={`M${x - 2} ${y + 36} H${x + 22}`} />
    {/* source lead back under the drain wire, down to ground */}
    <path d={`M${x - 12} ${y + 48} H${x} V${y + 72}`} />
    {/* source arrow pointing into the channel (NMOS) */}
    <polygon points={`${x - 3},${y + 42} ${x - 3},${y + 54} ${x - 13},${y + 48}`} fill={INK} stroke="none" />
    <text x={x + 27} y={y + 41} fontSize="15" fontWeight="700" fill={SKY} stroke="none">TX</text>
    <Ground x={x} y={y + 72} />
  </g>
);

/* ---------------- Lesson 1: I2C open-drain bus ---------------- */

const I2C_DEVICES: { x: number; name: string; sub: string }[] = [
  { x: 56, name: 'MCU MASTER', sub: '100 kHz clock' },
  { x: 272, name: 'SENSOR', sub: 'address 0x68' },
  { x: 488, name: 'OLED DISPLAY', sub: 'address 0x3C' },
];

export const I2cBusDiagram: React.FC = () => (
  <Svg title="I2C open-drain bus: 3.3 volt rail, two 4.7 kilo-ohm pull-ups, master and two slaves with open-drain NMOS pull-downs, and the pull-up sizing limits" h={790}>
    <Title>I2C bus: two wires, pull-ups, open-drain pull-downs</Title>
    {/* supply rail */}
    <text x="48" y="74" fontSize="16" fontWeight="700" fill={COPPER}>+3.3 V</text>
    <text x="118" y="74" fontSize="15" fill={DIM}>supply rail — both lines idle HIGH at 3.3 V</text>
    <path d="M48 88 H672" stroke={COPPER} strokeWidth="3.5" />
    {/* pull-up resistors */}
    <g stroke={WIRE} strokeWidth="3" fill="none">
      <path d="M180 88 V112 M180 160 V196" />
      <path d="M500 88 V112 M500 160 V240" />
    </g>
    <rect x="168" y="112" width="24" height="48" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
    <rect x="488" y="112" width="24" height="48" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
    <text x="204" y="132" fontSize="15.5" fontWeight="700" fill={INK}>Rp = 4.7 kΩ</text>
    <text x="204" y="154" fontSize="15" fill={DIM}>pull-up on SDA</text>
    <text x="524" y="132" fontSize="15.5" fontWeight="700" fill={INK}>Rp = 4.7 kΩ</text>
    <text x="524" y="154" fontSize="15" fill={DIM}>pull-up on SCL</text>
    {/* bus lines */}
    <text x="48" y="184" fontSize="15.5" fontWeight="700" fill={SKY}>SDA — Serial Data</text>
    <text x="48" y="228" fontSize="15.5" fontWeight="700" fill={EMERALD}>SCL — Serial Clock</text>
    <path d="M48 196 H672" stroke={SKY} strokeWidth="3.5" />
    <path d="M48 240 H672" stroke={EMERALD} strokeWidth="3.5" />
    <Dot cx={180} cy={196} />
    <Dot cx={500} cy={240} />
    {/* devices */}
    {I2C_DEVICES.map((d) => {
      const sda = d.x + 24;
      const scl = d.x + 152;
      return (
        <g key={d.name}>
          {/* device box first, so the tap wires draw over its top edge */}
          <rect x={d.x} y="330" width="176" height="194" rx="12" fill={PANEL} stroke={EDGE} strokeWidth="2" />
          {/* taps: SDA wire runs down into the NMOS drain; SCL wire ends at its pin */}
          <path d={`M${sda} 196 V400`} stroke={WIRE} strokeWidth="3" />
          <path d={`M${scl} 240 V366`} stroke={WIRE} strokeWidth="3" />
          <Dot cx={sda} cy={196} color={SKY} />
          <Dot cx={scl} cy={240} color={EMERALD} />
          <text x={sda - 8} y={300} textAnchor="end" fontSize="15" fontWeight="700" fill={SKY}>SDA</text>
          <text x={scl + 8} y={300} fontSize="15" fontWeight="700" fill={EMERALD}>SCL</text>
          <text x={d.x + 88} y="358" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={INK}>{d.name}</text>
          <text x={d.x + 88} y="382" textAnchor="middle" fontSize="15" fill={DIM}>{d.sub}</text>
          <circle cx={scl} cy={366} r="5" fill={EMERALD} stroke={DARK} strokeWidth="2" />
          <NmosPullDown x={sda} y={400} />
        </g>
      );
    })}
    {/* wired-AND annotation */}
    <text x="24" y="556" fontSize="15.5" fill={INK}>Inside every device, SDA and SCL each end in an open-drain NMOS like the one drawn on SDA:</text>
    <text x="24" y="582" fontSize="15" fill={DIM}>it can pull the line LOW or release it — never drive it HIGH. The line is HIGH only when every device releases it (wired-AND).</text>
    <FormulaPanel
      y={600}
      header="PULL-UP SIZING — Rp(max) = tr / (0.8473 · Cb) · Rp(min) = (VDD − VOL) / IOL"
      lines={[
        { t: 'Rp(max) = 1000 ns / (0.8473 × 100 pF) ≈ 11.8 kΩ (standard mode)', b: true },
        { t: 'Rp(min) = (3.3 V − 0.4 V) / 3 mA ≈ 967 Ω (sink limit, IOL = 3 mA)', c: DIM },
        { t: 'Fitted Rp = 4.7 kΩ sits safely between the two limits.' },
        { t: 'Rising edge: passive (Rp charges Cb) · Falling edge: active (NMOS).', c: DIM },
      ]}
    />
    <text x="24" y="770" fontSize="15" fill={DIM}>Idle check (Bench tab): with nothing talking, a DMM reads 3.3 V on both SDA and SCL.</text>
  </Svg>
);

/* ---------------- Lesson 1 process: one byte on the wire ---------------- */

export const I2cTimingDiagram: React.FC = () => {
  // Timeline: idle from x=96; START (SDA falls) at x=122; SCL falls at x=150;
  // nine 55-wide slots follow (8 data + ACK); STOP at x=676.
  const bits = [1, 1, 0, 1, 0, 0, 0, 0];
  const bitNames = ['A6', 'A5', 'A4', 'A3', 'A2', 'A1', 'A0', 'R/W'];
  let scl = 'M96 100 H150 V136';
  for (let i = 0; i < 9; i++) {
    scl += ` H${172 + i * 55} V100 H${205 + i * 55} V136`;
  }
  scl += ' H660 V100 H700';
  const sda = 'M96 228 H122 V264 H158 V228 H268 V264 H323 V228 H378 V264 H676 V228 H700';
  return (
    <Svg title="One I2C byte on the wire: START condition, the address byte 11010000 for device 0x68 write, ACK on the ninth clock, and STOP" h={530}>
      <Title>One byte on the wire: START, address, ACK, STOP</Title>
      {/* ACK slot shading (slot 8: x 590..645) */}
      <rect x="590" y="82" width="55" height="200" fill={PANEL2} stroke={EDGE} strokeWidth="1.5" />
      {/* START / STOP guides */}
      <path d="M122 82 V282 M676 82 V282" stroke={LINE} strokeWidth="1.8" strokeDasharray="5 4" />
      <text x="30" y="106" fontSize="15.5" fontWeight="700" fill={EMERALD}>SCL</text>
      <text x="30" y="234" fontSize="15.5" fontWeight="700" fill={SKY}>SDA</text>
      <path d={scl} fill="none" stroke={EMERALD} strokeWidth="3.5" />
      <path d={sda} fill="none" stroke={SKY} strokeWidth="3.5" />
      <text x="122" y="76" textAnchor="middle" fontSize="15" fontWeight="700" fill={COPPER}>START ↓</text>
      <text x="676" y="76" textAnchor="middle" fontSize="15" fontWeight="700" fill={COPPER}>STOP ↑</text>
      {/* bit values + names */}
      {bits.map((b, i) => (
        <g key={i}>
          <text x={177 + i * 55} y="308" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>{b}</text>
          <text x={177 + i * 55} y="330" textAnchor="middle" fontSize="15" fill={DIM}>{bitNames[i]}</text>
        </g>
      ))}
      <text x={617} y="308" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>ACK</text>
      <text x={617} y="330" textAnchor="middle" fontSize="15" fill={GREEN}>clock 9</text>
      <text x="360" y="366" textAnchor="middle" fontSize="15.5" fill={INK}>START ↓ and STOP ↑ happen while SCL is HIGH; data moves only while SCL is LOW</text>
      <rect x="24" y="386" width="672" height="86" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
      <text x="44" y="418" fontSize="16" fill={INK}>First byte = address 0x68 ≪ 1 + W(0) = <tspan fontWeight="700">1101000 0</tspan> — only the 0x68 sensor answers.</text>
      <text x="44" y="446" fontSize="16" fill={INK}>Clock 9: the receiver pulls SDA LOW = ACK. SCL = 100 kHz → one clock = 10 µs.</text>
      <text x="24" y="504" fontSize="15" fill={DIM}>Idealised edges: real rising edges slope — Rp charging the bus capacitance (see the bus diagram above).</text>
    </Svg>
  );
};

/* ---------------- Lesson 2: hardware timer PWM ---------------- */

export const PwmTimerDiagram: React.FC = () => (
  <Svg title="Hardware timer PWM: counter ramps 0 to ARR 799, compare level CCR sets the duty at about 35 percent, output is a 0 to 5 volt rectangle at 20 kilohertz from a 16 megahertz clock" h={690}>
    <Title>Hardware timer PWM: count, compare, output — no CPU</Title>
    {/* counter ramp graph */}
    <text x="118" y="94" fontSize="15.5" fontWeight="700" fill={COPPER}>ARR = 799 — auto-reload (sets the period)</text>
    <text x="36" y="180" fontSize="15" fill={DIM} transform="rotate(-90 36 180)" textAnchor="middle">counter CNT</text>
    <path d="M110 104 V254 H560" fill="none" stroke={LINE} strokeWidth="2.5" />
    <text x="98" y="258" textAnchor="end" fontSize="15" fill={DIM}>0</text>
    {/* CCR threshold at the lesson's 35% duty example */}
    <path d="M110 202 H560" stroke={COPPER} strokeWidth="2" strokeDasharray="7 5" />
    {/* sawtooth: 3 periods, x 110..560, each 150 wide, 0 at y=254, ARR at y=104 */}
    <path d="M110 254 L260 104 L260 254 L410 104 L410 254 L560 104 L560 254" fill="none" stroke={GREEN} strokeWidth="3.5" />
    <Dot cx={162.5} cy={202} />
    <Dot cx={312.5} cy={202} />
    <Dot cx={462.5} cy={202} />
    <text x="110" y="282" fontSize="15" fontWeight="700" fill={COPPER}>CCR - - compare level · dots = compare match</text>
    <text x="560" y="282" textAnchor="end" fontSize="15" fill={DIM}>time →</text>
    {/* timer clock info panel */}
    <rect x="570" y="104" width="126" height="150" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="633" y="132" textAnchor="middle" fontSize="15" fontWeight="700" fill={SKY}>TIMER CLOCK</text>
    <text x="633" y="160" textAnchor="middle" fontSize="15" fill={INK}>f_clk 16 MHz</text>
    <text x="633" y="186" textAnchor="middle" fontSize="15" fill={INK}>PSC = 0 (÷1)</text>
    <text x="633" y="212" textAnchor="middle" fontSize="15" fill={INK}>count 0→799</text>
    <text x="633" y="238" textAnchor="middle" fontSize="15" fill={DIM}>then wrap</text>
    {/* PWM output waveform, x-aligned with the ramp */}
    <text x="24" y="330" fontSize="15.5" fontWeight="700" fill={SKY}>PWM OUT</text>
    <text x="24" y="354" fontSize="15" fill={DIM}>Pin 9 · OC1A</text>
    <text x="98" y="326" textAnchor="end" fontSize="15" fill={DIM}>5 V</text>
    <text x="98" y="362" textAnchor="end" fontSize="15" fill={DIM}>0 V</text>
    <path d="M110 300 H162.5 M110 300 V308 M162.5 300 V308" stroke={COPPER} strokeWidth="2" />
    <text x="560" y="305" textAnchor="end" fontSize="15" fill={COPPER}>Ton = HIGH time (while CNT &lt; CCR)</text>
    <path d="M110 322 H162.5 V358 H260 V322 H312.5 V358 H410 V322 H462.5 V358 H560" fill="none" stroke={SKY} strokeWidth="3.5" />
    <path d="M110 382 V390 M260 382 V390 M110 386 H260" stroke={DIM} strokeWidth="2" />
    <text x="185" y="410" textAnchor="middle" fontSize="15" fill={DIM}>one period T = 50 µs at 20 kHz</text>
    <text x="360" y="442" textAnchor="middle" fontSize="15.5" fill={INK}>Load feels the average: V_avg = D × V_supply (D ≈ 35% → about ⅓ of the rail).</text>
    <FormulaPanel
      y={458}
      header="TIMER MATH — f_pwm = f_clk / ((PSC + 1) × (ARR + 1)) · D = CCR / ARR"
      lines={[
        { t: 'Worked check: 16 MHz / ((0 + 1) × (799 + 1)) = 16 MHz / 800 = 20.0 kHz', b: true },
        { t: 'Duty D = CCR / ARR — move CCR: only the HIGH time changes, frequency fixed.', c: DIM },
        { t: 'Counter, compare and pin toggle all happen in silicon — zero CPU cycles.' },
      ]}
    />
    <text x="24" y="608" fontSize="15" fill={DIM}>Scope check (Bench tab): gate drive = clean 0–5 V rectangle at the programmed frequency;</text>
    <text x="24" y="634" fontSize="15" fill={DIM}>MOSFET drain = inverted PWM — 12 V when off, ≈ 0.05 V when on. The bench build runs 25 kHz.</text>
    <text x="24" y="662" fontSize="15" fill={DIM}>§12 note: the counter really climbs in single clock ticks — 800 steps are too fine to draw, so the ramp is smooth.</text>
  </Svg>
);
