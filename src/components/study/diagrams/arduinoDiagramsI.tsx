import React from 'react';

/**
 * Arduino diagrams I — Lesson 10 (UART frame on the wire + a labelled map
 * of the Serial Monitor window). Bench palette and helpers copied from
 * arduinoDiagramsE.tsx: panels #0B2016/#10291C, edge #1E4634, ink
 * #E6F2EA, copper #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399. viewBox
 * 720 wide, fonts >= 16, values ONLY from the brief (bit = 104.17 µs at
 * 9600 baud, byte = 1.042 ms, the example line = 29 chars ≈ 30.2 ms,
 * wire busy 6.0 % at the 500 ms cadence), §12 honesty note at the bottom.
 * The Serial Monitor drawing is a generic labelled map, not a pixel copy
 * of the real UI. Registry IDs: ard-p-uart-frame, ard-d-serial-map.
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
    <rect x="24" y={y} width="672" height={44 + lines.length * 26} rx="10" fill={PANEL2} stroke={COPPER2} strokeWidth="2" />
    <text x="44" y={y + 28} fontSize="16" fontWeight="700" fill={COPPER}>{header}</text>
    {lines.map((l, i) => (
      <text key={i} x="44" y={y + 58 + i * 26} fontSize="16" fontWeight={l.b ? 700 : 400} fill={l.c ?? INK}>{l.t}</text>
    ))}
  </g>
);

const Gnd: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g stroke={INK} strokeWidth="2.5">
    <line x1={x} y1={y} x2={x} y2={y + 10} />
    <line x1={x - 15} y1={y + 10} x2={x + 15} y2={y + 10} />
    <line x1={x - 10} y1={y + 17} x2={x + 10} y2={y + 17} />
    <line x1={x - 5} y1={y + 24} x2={x + 5} y2={y + 24} />
  </g>
);

/* ---------------- L10: UART frame (ard-p-uart-frame) ---------------- */

/** One labelled bit cell above the waveform. */
const BitCell: React.FC<{ x: number; label: string; sub: string; color: string }> = ({ x, label, sub, color }) => (
  <g>
    <rect x={x} y="96" width="48" height="52" rx="6" fill={PANEL} stroke={color} strokeWidth="2.5" />
    <text x={x + 24} y="120" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>{label}</text>
    <text x={x + 24} y="140" textAnchor="middle" fontSize="16" fill={color}>{sub}</text>
  </g>
);

export const UartFrameProcess: React.FC = () => (
  <Svg title="ard-p-uart-frame: one byte on the UART wire at 9600 baud — idle HIGH, one start bit LOW, eight data bits sent least-significant bit first, one stop bit HIGH; each bit lasts 104.17 microseconds so a byte takes 1.042 milliseconds" h={742}>
    <Title>One byte on the wire — the UART frame (9600 baud)</Title>
    <Arrow id="i-arr" />
    {/* bit cells: idle | start | D0..D7 | stop ; cell width 52, gap 4, start x=84 */}
    <text x="24" y="128" fontSize="16" fill={DIM}>bit:</text>
    <BitCell x={80} label="idle" sub="1" color={DIM} />
    <BitCell x={132} label="start" sub="0" color={ROSE} />
    {['D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7'].map((d, i) => (
      <BitCell key={d} x={184 + i * 52} label={d} sub="data" color={SKY} />
    ))}
    <BitCell x={600} label="stop" sub="1" color={EMERALD} />
    {/* waveform: idle HIGH, start LOW, data bits alternating (schematic), stop HIGH */}
    <text x="24" y="196" fontSize="16" fill={DIM}>TX</text>
    <text x="24" y="218" fontSize="16" fill={DIM}>line</text>
    <path
      d="M80 190 H132 V246 H184 V190 H236 V246 H288 V190 H340 V246 H392 V190 H444 V246 H496 V190 H548 V246 H600 V190 H696"
      fill="none"
      stroke={GREEN}
      strokeWidth="3.5"
    />
    <text x="140" y="282" fontSize="16" fill={ROSE}>start bit: line pulled LOW</text>
    <text x="330" y="282" fontSize="16" fill={SKY}>8 data bits, LSB first (D0 leaves first)</text>
    <text x="600" y="282" fontSize="16" fill={EMERALD}>stop: HIGH</text>
    {/* bit-width bracket */}
    <line x1="132" y1="316" x2="184" y2="316" stroke={COPPER} strokeWidth="2" />
    <line x1="132" y1="310" x2="132" y2="322" stroke={COPPER} strokeWidth="2" />
    <line x1="184" y1="310" x2="184" y2="322" stroke={COPPER} strokeWidth="2" />
    <text x="196" y="322" fontSize="16" fill={COPPER}>every bit = 104.17 µs at 9600 baud (baud = bits per second)</text>
    <text x="84" y="362" fontSize="16" fill={INK}>Between bytes the line rests HIGH (idle) — a LOW-going edge is how the receiver</text>
    <text x="84" y="386" fontSize="16" fill={INK}>knows a byte is starting. There is no clock wire: both ends agree the baud rate.</text>
    <FormulaPanel
      y={412}
      header="FRAME ARITHMETIC — WHY PRINTING IS NOT FREE"
      lines={[
        { t: '1 byte on the wire = 1 start + 8 data + 1 stop = 10 bits = 1.042 ms', b: true },
        { t: 'The example line "Count: 512  Voltage: 2.50 V" + CRLF = 29 chars ≈ 30.2 ms' },
        { t: 'Sent every 500 ms, the wire is busy only 6.0 % of the time — plenty of slack.' },
        { t: 'At 115200 baud the same byte takes 0.087 ms — 12× faster, same frame shape.' },
      ]}
    />
    <text x="24" y="586" fontSize="16" fill={DIM}>USB serial uses pins D0 (RX) / D1 (TX) — never wire a circuit to them while using Serial.</text>
    <text x="24" y="612" fontSize="16" fill={DIM}>The AVR receive buffer holds 64 bytes — flood it faster than loop() reads and bytes are lost.</text>
    <text x="24" y="658" fontSize="16" fill={DIM}>§12 note: bit and byte times are computed from the baud rate — simulated, not bench-measured.</text>
  </Svg>
);

/* ---------------- L10: Serial Monitor map (ard-d-serial-map) ---------------- */

/** A callout label with a leader line pointing at a part of the window. */
const Callout: React.FC<{ x: number; y: number; tx: number; ty: number; text: string; sub?: string; color?: string }> = ({ x, y, tx, ty, text, sub, color = SKY }) => (
  <g>
    <line x1={x} y1={y} x2={tx} y2={ty} stroke={color} strokeWidth="2" strokeDasharray="5 4" />
    <circle cx={x} cy={y} r="4" fill={color} />
    <text x={tx} y={ty} fontSize="16" fontWeight="700" fill={color}>{text}</text>
    {sub && <text x={tx} y={ty + 24} fontSize="16" fill={DIM}>{sub}</text>}
  </g>
);

export const SerialMapDiagram: React.FC = () => (
  <Svg title="ard-d-serial-map: a generic labelled map of the Serial Monitor window showing the output area, the input box, the Send button, the line-ending selector set to No line ending and the baud selector set to 9600 baud" h={760}>
    <Title>Serial Monitor — a labelled map (generic, not a copy)</Title>
    {/* window outline */}
    <rect x="150" y="76" width="470" height="400" rx="10" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <rect x="150" y="76" width="470" height="40" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="170" y="102" fontSize="16" fontWeight="700" fill={INK}>Serial Monitor window</text>
    {/* output area */}
    <rect x="170" y="132" width="430" height="218" fill={DARK} stroke={LINE} strokeWidth="2" />
    <text x="186" y="162" fontSize="16" fill={GREEN}>Count: 512  Voltage: 2.50 V</text>
    <text x="186" y="190" fontSize="16" fill={DIM}>…one new line per reading…</text>
    <text x="186" y="218" fontSize="16" fill={DIM}>text the sketch prints with</text>
    <text x="186" y="244" fontSize="16" fill={DIM}>Serial.print / Serial.println</text>
    <text x="186" y="330" fontSize="16" fill={DIM}>output area (read-only)</text>
    {/* input row */}
    <rect x="170" y="366" width="300" height="40" fill={PANEL2} stroke={LINE} strokeWidth="2" />
    <text x="182" y="391" fontSize="16" fill={DIM}>type a message to send…</text>
    <rect x="482" y="366" width="118" height="40" rx="8" fill={PANEL2} stroke={COPPER} strokeWidth="2.5" />
    <text x="541" y="391" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>Send</text>
    {/* selectors row */}
    <rect x="170" y="422" width="200" height="38" fill={PANEL2} stroke={LINE} strokeWidth="2" />
    <text x="182" y="446" fontSize="16" fill={INK}>No line ending ▾</text>
    <rect x="400" y="422" width="200" height="38" fill={PANEL2} stroke={LINE} strokeWidth="2" />
    <text x="412" y="446" fontSize="16" fill={INK}>9600 baud ▾</text>
    {/* callouts */}
    <Callout x={385} y={200} tx={24} ty={140} text="OUTPUT AREA" sub="what the Uno sends up" color={GREEN} />
    <Callout x={320} y={386} tx={24} ty={300} text="INPUT BOX" sub="what you type down" color={SKY} />
    <Callout x={541} y={366} tx={636} ty={300} text="SEND" sub="" color={COPPER} />
    <Callout x={270} y={441} tx={24} ty={520} text="LINE ENDING" sub="“No line ending” adds nothing" color={VIOLET} />
    <Callout x={500} y={441} tx={470} ty={520} text="BAUD SELECTOR" sub="must match Serial.begin(9600)" color={EMERALD} />
    <text x="24" y="586" fontSize="16" fill={INK}>If the baud selector and Serial.begin() disagree, the output turns to garbage —</text>
    <text x="24" y="610" fontSize="16" fill={INK}>the frame timing no longer matches, so every byte is misread.</text>
    <FormulaPanel
      y={630}
      header="THE TWO-WAY STREET"
      lines={[
        { t: 'Down: your typed text travels to the Uno over the same USB cable (TX/RX pins D1/D0).', b: true },
        { t: 'Up: printed readings appear in the output area — the lesson’s voltmeter-by-text.' },
      ]}
    />
    <text x="24" y="734" fontSize="16" fill={DIM}>§12 note: a drawn map, not a screenshot — timings are computed, not bench-measured.</text>
  </Svg>
);
