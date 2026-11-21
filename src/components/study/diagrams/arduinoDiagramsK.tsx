import React from 'react';

/**
 * Arduino diagrams K — Lesson 12 (DHT11 wiring + its single-wire timing
 * protocol). Bench palette and helpers copied from arduinoDiagramsE.tsx:
 * panels #0B2016/#10291C, edge #1E4634, ink #E6F2EA, copper
 * #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399. viewBox 720 wide, fonts
 * >= 16, values ONLY from the brief (pins 1 VDD / 2 DATA / 3 NC / 4 GND,
 * 5 kΩ pull-up, 100 nF capacitor, start ≥ 18 ms, response 80 + 80 µs,
 * bit 0 = 50 + 26–28 µs, bit 1 = 50 + 70 µs, example frame 45 %RH /
 * 25 °C with checksum 70, transfer ≈ 3.7 ms), §12 honesty note at the
 * bottom. Registry IDs: ard-d-dht11-wiring, ard-dht11-protocol.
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

/* ---------------- L12: DHT11 wiring (ard-d-dht11-wiring) ---------------- */

export const Dht11WiringDiagram: React.FC = () => (
  <Svg title="ard-d-dht11-wiring: a bare DHT11 sensor with pin 1 VDD to 5 volts, pin 2 DATA to D2 with a 5 kilohm pull-up to 5 volts, pin 3 not connected, pin 4 GND to ground, and a 100 nanofarad capacitor across the supply" h={796}>
    <Title>DHT11 wiring — the bare 4-pin sensor</Title>
    <Arrow id="k-arr" />
    {/* +5 V rail */}
    <line x1="120" y1="92" x2="600" y2="92" stroke={ROSE} strokeWidth="3.5" />
    <text x="120" y="78" fontSize="17" fontWeight="700" fill={ROSE}>+5 V rail (supply 3–5.5 V)</text>
    {/* sensor body */}
    <rect x="270" y="150" width="180" height="220" rx="12" fill={PANEL2} stroke={SKY} strokeWidth="2.5" />
    <text x="360" y="182" textAnchor="middle" fontSize="17" fontWeight="700" fill={SKY}>DHT11</text>
    <text x="360" y="206" textAnchor="middle" fontSize="16" fill={DIM}>blue vented case</text>
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <line x1={300 + i * 40} y1="226" x2={300 + i * 40} y2="252" stroke={LINE} strokeWidth="2" />
        <line x1={300 + i * 40} y1="282" x2={300 + i * 40} y2="308" stroke={LINE} strokeWidth="2" />
      </g>
    ))}
    <rect x="292" y="252" width="136" height="30" fill={DARK} stroke={LINE} strokeWidth="2" />
    <text x="360" y="330" textAnchor="middle" fontSize="16" fill={DIM}>20–90 %RH · 0–50 °C</text>
    <text x="360" y="354" textAnchor="middle" fontSize="16" fill={DIM}>±5 %RH · ±2 °C</text>
    {/* pins drop out of the body */}
    {[300, 340, 380, 420].map((x) => (
      <line key={x} x1={x} y1="370" x2={x} y2="404" stroke={WIRE} strokeWidth="3.5" />
    ))}
    <text x="300" y="428" textAnchor="middle" fontSize="16" fontWeight="700" fill={ROSE}>1 VDD</text>
    <text x="340" y="428" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>2 DATA</text>
    <text x="380" y="428" textAnchor="middle" fontSize="16" fontWeight="700" fill={DIM}>3 NC</text>
    <text x="420" y="428" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>4 GND</text>
    {/* VDD wire: pin1 up the left side to the rail */}
    <line x1="300" y1="404" x2="300" y2="452" stroke={WIRE} strokeWidth="3.5" />
    <line x1="180" y1="452" x2="300" y2="452" stroke={WIRE} strokeWidth="3.5" />
    <line x1="180" y1="92" x2="180" y2="452" stroke={WIRE} strokeWidth="3.5" />
    <text x="120" y="478" fontSize="16" fill={DIM}>pin 1 → 5 V</text>
    {/* 100 nF cap between VDD line and GND line */}
    <line x1="222" y1="452" x2="222" y2="470" stroke={WIRE} strokeWidth="3" />
    <line x1="204" y1="470" x2="240" y2="470" stroke={INK} strokeWidth="3" />
    <line x1="204" y1="478" x2="240" y2="478" stroke={INK} strokeWidth="3" />
    <line x1="222" y1="478" x2="222" y2="520" stroke={WIRE} strokeWidth="3" />
    <text x="248" y="482" fontSize="16" fill={DIM}>100 nF</text>
    <text x="248" y="504" fontSize="16" fill={DIM}>VDD–GND</text>
    {/* DATA wire: pin2 down then right to Uno D2 */}
    <line x1="340" y1="404" x2="340" y2="486" stroke={WIRE} strokeWidth="3.5" />
    <line x1="340" y1="486" x2="520" y2="486" stroke={WIRE} strokeWidth="3.5" />
    <circle cx="340" cy="486" r="5" fill={SKY} />
    {/* pull-up from DATA node up to rail on the right */}
    <line x1="470" y1="486" x2="470" y2="430" stroke={WIRE} strokeWidth="3" />
    <rect x="428" y="390" width="84" height="40" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="470" y="380" textAnchor="middle" fontSize="16" fill={DIM}>5 kΩ pull-up</text>
    <line x1="470" y1="390" x2="470" y2="92" stroke={WIRE} strokeWidth="3" />
    <text x="486" y="300" fontSize="16" fill={DIM}>DATA idles HIGH</text>
    <text x="486" y="324" fontSize="16" fill={DIM}>through this resistor;</text>
    <text x="486" y="348" fontSize="16" fill={DIM}>held LOW it sinks 1.000 mA</text>
    {/* Uno for D2 */}
    <rect x="520" y="440" width="120" height="92" rx="10" fill={PANEL} stroke={COPPER} strokeWidth="2.5" />
    <text x="580" y="470" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>UNO</text>
    <text x="580" y="498" textAnchor="middle" fontSize="17" fontWeight="700" fill={SKY}>D2</text>
    <line x1="520" y1="486" x2="520" y2="486" stroke={WIRE} strokeWidth="3.5" />
    {/* NC: stub with a cross */}
    <line x1="380" y1="404" x2="380" y2="452" stroke={WIRE} strokeWidth="3.5" />
    <path d="M368 458 L392 482 M392 458 L368 482" stroke={ROSE} strokeWidth="3" />
    <text x="380" y="506" textAnchor="middle" fontSize="16" fill={ROSE}>leave empty</text>
    {/* GND wire */}
    <line x1="420" y1="404" x2="420" y2="520" stroke={WIRE} strokeWidth="3.5" />
    <line x1="222" y1="520" x2="420" y2="520" stroke={WIRE} strokeWidth="3.5" />
    <Gnd x={420} y={520} />
    <text x="444" y="536" fontSize="16" fontWeight="700" fill={INK}>GND — pin 4</text>
    <FormulaPanel
      y={576}
      header="POWER AND MODULE NOTES"
      lines={[
        { t: 'The sensor is powered from the 5 V rail — never from the data pin.', b: true },
        { t: 'Pin 3 (NC) is not connected — leave it empty on the bare sensor.' },
        { t: 'Measuring current 0.5–2.5 mA · standby 100–150 µA · wait 1 s after power-up.' },
        { t: '3-pin modules (KY-015 style) carry the pull-up on the board: only VDD / DATA / GND.' },
        { t: 'Sampling period ≥ 1 s — the sketch waits 2000 ms between reads, with margin.' },
      ]}
    />
    <text x="24" y="770" fontSize="16" fill={DIM}>§12 note: currents computed / MNA-solved — simulated, not bench-measured.</text>
  </Svg>
);

/* ---------------- L12: DHT11 protocol (ard-p-dht11-protocol) ---------------- */

/** One byte box of the 40-bit frame. */
const FrameByte: React.FC<{ x: number; label: string; value: string; color: string }> = ({ x, label, value, color }) => (
  <g>
    <rect x={x} y="452" width="118" height="64" rx="8" fill={PANEL} stroke={color} strokeWidth="2.5" />
    <text x={x + 59} y="480" textAnchor="middle" fontSize="16" fill={DIM}>{label}</text>
    <text x={x + 59} y="506" textAnchor="middle" fontSize="19" fontWeight="700" fill={color}>{value}</text>
  </g>
);

export const Dht11ProtocolProcess: React.FC = () => (
  <Svg title="ard-p-dht11-protocol: the DHT11 single-wire timing — host start low for at least 18 milliseconds, sensor response 80 microseconds low plus 80 high, bit 0 as 50 plus 26 to 28 microseconds and bit 1 as 50 plus 70, then a 40-bit frame whose example bytes 45, 0, 25, 0 carry checksum 70, the whole transfer taking about 3.7 milliseconds" h={780}>
    <Title>DHT11 protocol — one wire, timing is the language</Title>
    {/* Row 1: host start */}
    <text x="24" y="102" fontSize="17" fontWeight="700" fill={COPPER}>1 · HOST START</text>
    <path d="M200 84 H260 V118 H470 V84 H660" fill="none" stroke={COPPER} strokeWidth="3.5" />
    <text x="365" y="142" textAnchor="middle" fontSize="16" fill={COPPER}>DATA held LOW ≥ 18 ms</text>
    <text x="520" y="106" fontSize="16" fill={DIM}>then release, wait 20–40 µs</text>
    {/* Row 2: sensor response */}
    <text x="24" y="186" fontSize="17" fontWeight="700" fill={SKY}>2 · RESPONSE</text>
    <path d="M200 168 H260 V202 H340 V168 H420 V202 H660" fill="none" stroke={SKY} strokeWidth="3.5" />
    <text x="300" y="226" textAnchor="middle" fontSize="16" fill={SKY}>80 µs LOW</text>
    <text x="380" y="150" textAnchor="middle" fontSize="16" fill={SKY}>80 µs HIGH</text>
    <text x="520" y="190" fontSize="16" fill={DIM}>the sensor says “ready”</text>
    {/* Row 3: bits */}
    <text x="24" y="276" fontSize="17" fontWeight="700" fill={GREEN}>3 · EACH BIT</text>
    <path d="M200 258 H240 V292 H290 V258 H330" fill="none" stroke={GREEN} strokeWidth="3.5" />
    <text x="265" y="318" textAnchor="middle" fontSize="16" fill={GREEN}>bit 0: 50 µs low + 26–28 µs high</text>
    <path d="M430 258 H470 V292 H520 V258 H600" fill="none" stroke={EMERALD} strokeWidth="3.5" />
    <text x="515" y="318" textAnchor="middle" fontSize="16" fill={EMERALD}>bit 1: 50 µs low + 70 µs high</text>
    <text x="200" y="352" fontSize="16" fill={DIM}>Every bit starts with the same 50 µs low — the HIGH length carries the value.</text>
    <text x="200" y="376" fontSize="16" fill={DIM}>After the last bit the sensor pulls low 50 µs and releases the line.</text>
    {/* Row 4: the 40-bit frame */}
    <text x="24" y="428" fontSize="17" fontWeight="700" fill={VIOLET}>4 · THE FRAME</text>
    <text x="150" y="428" fontSize="16" fill={DIM}>40 bits = 5 bytes — worked example: 45 %RH, 25 °C</text>
    <FrameByte x={24} label="RH integral" value="45" color={SKY} />
    <FrameByte x={154} label="RH decimal" value="0" color={SKY} />
    <FrameByte x={284} label="T integral" value="25" color={COPPER} />
    <FrameByte x={414} label="T decimal" value="0" color={COPPER} />
    <FrameByte x={544} label="checksum" value="70" color={EMERALD} />
    <text x="24" y="546" fontSize="16" fill={INK}>Checksum check: 45 + 0 + 25 + 0 = 70 ✓ — the low 8 bits of the sum of the first four bytes.</text>
    <FormulaPanel
      y={566}
      header="HOW LONG DOES ONE READING TAKE?"
      lines={[
        { t: 'Example frame: 10 ones + 30 zeros → data 3510 µs · + 160 µs response + 50 µs end', b: true },
        { t: '= 3720 µs ≈ 3.72 ms — the datasheet’s own words: “about 4 ms” ✓', b: true },
        { t: 'Extremes: all-zero data 3.29 ms · all-one data 5.01 ms.' },
        { t: 'The ≥ 18 ms start dominates: the whole transaction is ≈ 22 ms, then wait ≥ 1 s.' },
      ]}
    />
    <text x="24" y="746" fontSize="16" fill={DIM}>§12 note: timings are datasheet values summed on paper — not bench-measured.</text>
  </Svg>
);
