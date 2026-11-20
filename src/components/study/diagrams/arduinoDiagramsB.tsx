import React from 'react';

/**
 * Arduino Phase 3 original SVG diagrams — File B: Lesson 2 + Lesson 3.
 * 'ard-d-uno-pinout' (flagship: full official pinout, datasheet A000066
 * section 5), 'ard-d-power-tree' (power paths + current rules) and
 * 'ard-d-board-compare' (Uno / Nano / Mega from the store fact sheet).
 * Bench-panel palette and helpers follow chapter7DiagramsA.tsx:
 * panels #0B2016/#10291C, edge #1E4634, ink #E6F2EA, copper
 * #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399; viewBox 720 wide;
 * fonts >= 16 units; section-12 honesty note at the bottom.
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

const PinRow: React.FC<{ x: number; y: number; w: number; pin: string; note: string; color?: string }> = ({ x, y, w, pin, note, color = INK }) => (
  <g>
    <rect x={x} y={y} width={w} height="27" rx="5" fill={PANEL} stroke={EDGE} strokeWidth="1.5" />
    <text x={x + 10} y={y + 19} fontSize="16" fontWeight="700" fill={color}>{pin}</text>
    <text x={x + 92} y={y + 19} fontSize="16" fill={DIM}>{note}</text>
  </g>
);

/* ---------------- L2: full official Uno pinout (flagship) ---------------- */

export const UnoPinoutDiagram: React.FC = () => (
  <Svg title="Complete official Arduino Uno R3 pinout: power header NC IOREF RESET 3V3 5V GND GND VIN, analog A0 to A5 with A4 SDA and A5 SCL, digital D0 RX and D1 TX through D13 with PWM on 3 5 6 9 10 11 and SPI SS MOSI MISO SCK on 10 to 13, plus AREF and the extra SDA SCL pair" h={872}>
    <Title>The complete Uno R3 pinout — official (datasheet A000066 §5)</Title>

    {/* LEFT column: POWER + ANALOG */}
    <text x="24" y="84" fontSize="17" fontWeight="700" fill={COPPER}>POWER HEADER</text>
    {[
      ['NC', 'not connected'],
      ['IOREF', '5 V logic reference'],
      ['RESET', 'to GND = restart'],
      ['3V3', '3.3 V out · 50 mA max'],
      ['5V', 'regulated 5 V rail'],
      ['GND', 'ground · 0 V'],
      ['GND', 'ground · 0 V'],
      ['VIN', 'in 7–12 V recommended'],
    ].map(([p, n], i) => (
      <PinRow key={p + i} x={24} y={96 + i * 29} w={330} pin={p} note={n} color={p === '5V' ? COPPER : p === '3V3' ? SKY : INK} />
    ))}
    <text x="24" y="356" fontSize="17" fontWeight="700" fill={EMERALD}>ANALOG IN HEADER</text>
    {[
      ['A0', 'analog input 0'],
      ['A1', 'analog input 1'],
      ['A2', 'analog input 2'],
      ['A3', 'analog input 3'],
      ['A4', 'analog in · SDA (I2C)'],
      ['A5', 'analog in · SCL (I2C)'],
    ].map(([p, n], i) => (
      <PinRow key={p} x={24} y={368 + i * 29} w={330} pin={p} note={n} color={i >= 4 ? SKY : INK} />
    ))}
    <rect x="24" y="560" width="330" height="114" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="40" y="588" fontSize="16" fontWeight="700" fill={COPPER}>PIN 13 NOTE</text>
    <text x="40" y="614" fontSize="16" fill={INK}>LED_BUILTIN = pin 13. On the genuine</text>
    <text x="40" y="640" fontSize="16" fill={INK}>R3 the L LED is op-amp buffered —</text>
    <text x="40" y="664" fontSize="16" fill={DIM}>header pin 13 is a normal digital pin.</text>

    {/* RIGHT column: DIGITAL + extras */}
    <text x="366" y="84" fontSize="17" fontWeight="700" fill={GREEN}>DIGITAL HEADER (PWM~)</text>
    {[
      ['D0', 'RX · serial in — keep free', ROSE],
      ['D1', 'TX · serial out — keep free', ROSE],
      ['D2', 'digital 2', INK],
      ['D3', '~ PWM · ~490 Hz', COPPER],
      ['D4', 'digital 4', INK],
      ['D5', '~ PWM · ~980 Hz', COPPER],
      ['D6', '~ PWM · ~980 Hz', COPPER],
      ['D7', 'digital 7', INK],
      ['D8', 'digital 8', INK],
      ['D9', '~ PWM · ~490 Hz', COPPER],
      ['D10', '~ PWM · SS (SPI)', VIOLET],
      ['D11', '~ PWM · MOSI (SPI)', VIOLET],
      ['D12', 'MISO (SPI)', VIOLET],
      ['D13', 'SCK (SPI) · L LED', VIOLET],
    ].map(([p, n, c], i) => (
      <PinRow key={p as string} x={366} y={96 + i * 29} w={330} pin={p as string} note={n as string} color={c as string} />
    ))}
    <text x="366" y="528" fontSize="17" fontWeight="700" fill={SKY}>NEAR AREF (TOP EDGE)</text>
    {[
      ['AREF', 'ADC reference pin', INK],
      ['SDA', 'extra I2C data (= A4)', SKY],
      ['SCL', 'extra I2C clock (= A5)', SKY],
    ].map(([p, n, c], i) => (
      <PinRow key={p as string} x={366} y={540 + i * 29} w={330} pin={p as string} note={n as string} color={c as string} />
    ))}

    <FormulaPanel
      y={684}
      header="CURRENT RULES — THE NUMBERS THAT PROTECT THE CHIP"
      lines={[
        { t: 'Per I/O pin: design to 20 mA · 40 mA is the absolute maximum (damage line)', b: true },
        { t: 'Whole chip: 200 mA max through VCC/GND · 3.3 V pin: 50 mA max · LED: 220 Ω → 13.6 mA ✓' },
      ]}
    />
    <text x="24" y="838" fontSize="16" fill={DIM}>PWM ~ on 3, 5, 6, 9, 10, 11 · SPI on 10–13 · I2C on A4/A5 · serial on D0/D1.</text>
    <text x="24" y="862" fontSize="16" fill={DIM}>§12 note: pin list per the official pinout — layout grouped for teaching, not to board scale.</text>
  </Svg>
);

/* ---------------- L2: power tree ---------------- */

export const PowerTreeDiagram: React.FC = () => (
  <Svg title="Uno power tree: USB gives 5 volts directly, the barrel jack or VIN at 7 to 12 volts passes through the SPX1117 regulator to the 5 volt rail, the 3.3 volt rail gives at most 50 milliamps, and the current rules are 20 milliamps per pin by design against a 40 milliamp absolute maximum and 200 milliamp chip total" h={712}>
    <Arrow id="ard-b-pwr" color={COPPER} />
    <Title>Where the power goes — the Uno power tree</Title>

    {/* sources */}
    <rect x="24" y="96" width="196" height="92" rx="10" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <text x="122" y="128" textAnchor="middle" fontSize="17" fontWeight="700" fill={SKY}>USB-B</text>
    <text x="122" y="156" textAnchor="middle" fontSize="16" fill={INK}>5 V direct</text>
    <text x="122" y="180" textAnchor="middle" fontSize="16" fill={DIM}>power + programming</text>

    <rect x="24" y="232" width="196" height="110" rx="10" fill={PANEL} stroke={COPPER} strokeWidth="2.5" />
    <text x="122" y="264" textAnchor="middle" fontSize="17" fontWeight="700" fill={COPPER}>BARREL JACK / VIN</text>
    <text x="122" y="292" textAnchor="middle" fontSize="16" fill={INK}>7–12 V recommended</text>
    <text x="122" y="318" textAnchor="middle" fontSize="16" fill={DIM}>limits 6–20 V (20 V</text>
    <text x="122" y="340" textAnchor="middle" fontSize="16" fill={DIM}>not recommended)</text>

    {/* regulator */}
    <path d="M220 142 H282" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#ard-b-pwr)" />
    <path d="M220 287 H282" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#ard-b-pwr)" />
    <rect x="290" y="176" width="150" height="92" rx="10" fill={PANEL2} stroke={COPPER2} strokeWidth="2.5" />
    <text x="365" y="208" textAnchor="middle" fontSize="17" fontWeight="700" fill={COPPER}>SPX1117</text>
    <text x="365" y="234" textAnchor="middle" fontSize="16" fill={INK}>regulator</text>
    <text x="365" y="258" textAnchor="middle" fontSize="16" fill={DIM}>extra V → heat</text>
    <text x="365" y="156" textAnchor="middle" fontSize="16" fill={DIM}>USB path joins the rail directly</text>

    {/* rails */}
    <path d="M440 222 H492" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#ard-b-pwr)" />
    <rect x="500" y="96" width="196" height="92" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="598" y="128" textAnchor="middle" fontSize="17" fontWeight="700" fill={GREEN}>5 V RAIL</text>
    <text x="598" y="156" textAnchor="middle" fontSize="16" fill={INK}>chip + 5V header pin</text>
    <text x="598" y="180" textAnchor="middle" fontSize="16" fill={DIM}>+ every I/O pin output</text>

    <rect x="500" y="232" width="196" height="92" rx="10" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <text x="598" y="264" textAnchor="middle" fontSize="17" fontWeight="700" fill={SKY}>3.3 V RAIL</text>
    <text x="598" y="292" textAnchor="middle" fontSize="16" fill={INK}>3V3 header pin</text>
    <text x="598" y="316" textAnchor="middle" fontSize="16" fill={ROSE}>50 mA maximum</text>
    <path d="M598 188 V224" stroke={SKY} strokeWidth="3" markerEnd="url(#ard-b-pwr)" />

    <rect x="290" y="368" width="406" height="76" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="493" y="398" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>VIN PIN = the barrel-jack point, before the regulator</text>
    <text x="493" y="426" textAnchor="middle" fontSize="16" fill={DIM}>Feed the board here at 7–12 V — never put raw input voltage on the 5V pin.</text>

    {/* current rules */}
    <g>
      <rect x="24" y="368" width="242" height="76" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2" />
      <text x="145" y="398" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>PER PIN · DESIGN</text>
      <text x="145" y="426" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>20 mA guidance</text>
    </g>
    <FormulaPanel
      y={468}
      header="DESIGN vs DAMAGE — READ THE TWO NUMBERS DIFFERENTLY"
      lines={[
        { t: '40 mA per pin = ATmega328P absolute maximum: a damage threshold, never a target.', b: true, c: ROSE },
        { t: 'All pins together: 200 mA max through the chip VCC/GND pins (datasheet).' },
        { t: 'Worked check: 8 LEDs × 13.6 mA = 108.8 mA total ✓ · each pin 13.6 mA ≤ 20 mA ✓' },
      ]}
    />
    <text x="24" y="678" fontSize="16" fill={DIM}>Higher input voltage = more heat in the regulator: that is why 7–12 V is the recommendation.</text>
    <text x="24" y="702" fontSize="16" fill={DIM}>§12 note: simplified power paths for teaching — protection and switching details omitted.</text>
  </Svg>
);

/* ---------------- L3: board comparison ---------------- */

export const BoardCompareDiagram: React.FC = () => (
  <Svg title="Uno Nano and Mega compared side by side to relative scale with fact sheet numbers: Uno ATmega328P 14 digital 6 analog 32 kilobytes flash 68.6 by 53.4 millimetres USB-B with barrel jack, Nano same chip family 14 digital 8 analog 18 by 45 millimetres mini-USB no barrel jack, Mega ATmega2560 54 digital 16 analog 256 kilobytes flash 101.52 by 53.3 millimetres USB-B with barrel jack" h={768}>
    <Title>Uno, Nano or Mega? — side by side, to relative scale</Title>

    {[
      {
        x: 24, name: 'UNO R3', c: GREEN, w: 110, hgt: 86,
        specs: ['Chip: ATmega328P', 'Digital: 14 (6 PWM)', 'Analog in: 6', 'Flash: 32 KB', 'SRAM 2 KB · EEPROM 1 KB', '68.6 × 53.4 mm · 25 g', 'USB-B · barrel jack YES'],
      },
      {
        x: 253, name: 'NANO (CLASSIC)', c: SKY, w: 29, hgt: 72,
        specs: ['Chip: ATmega328 family', 'Digital: 14', 'Analog in: 8 (A0–A7)', 'Flash: 32 KB', 'SRAM 2 KB · EEPROM 1 KB', '18 × 45 mm · 7 g', 'mini-USB · barrel jack NO'],
      },
      {
        x: 482, name: 'MEGA 2560 R3', c: COPPER, w: 162, hgt: 86,
        specs: ['Chip: ATmega2560', 'Digital: 54 (15 PWM)', 'Analog in: 16', 'Flash: 256 KB', 'SRAM 8 KB · EEPROM 4 KB', '101.52 × 53.3 mm · 37 g', 'USB-B · barrel jack YES'],
      },
    ].map((b) => (
      <g key={b.name}>
        <rect x={b.x} y="76" width="214" height="300" rx="12" fill={PANEL} stroke={EDGE} strokeWidth="2" />
        <rect x={b.x + (214 - b.w) / 2} y="96" width={b.w} height={b.hgt} rx="6" fill={PANEL2} stroke={b.c} strokeWidth="2.5" />
        <text x={b.x + 107} y={96 + b.hgt / 2 + 6} textAnchor="middle" fontSize="16" fontWeight="700" fill={b.c}>{b.name === 'NANO (CLASSIC)' ? '' : b.name.split(' ')[0]}</text>
        <text x={b.x + 107} y="212" textAnchor="middle" fontSize="17" fontWeight="700" fill={b.c}>{b.name}</text>
        {b.specs.map((s, i) => (
          <text key={s} x={b.x + 107} y={242 + i * 20 + 0} textAnchor="middle" fontSize="16" fill={i === 0 ? INK : DIM}>{s}</text>
        ))}
      </g>
    ))}
    <text x="360" y="404" textAnchor="middle" fontSize="16" fill={DIM}>All three: 16 MHz · 5 V logic · 20 mA per I/O pin design guidance · 4 UARTs on Mega, 1 on Uno/Nano.</text>

    <FormulaPanel
      y={424}
      header="THE PIN-BUDGET RULE — HOW THE CHOICE IS MADE"
      lines={[
        { t: 'Headroom H = pins available − pins required · the board must show H ≥ 1 in EVERY row.', b: true },
        { t: 'Project B (lesson): 22 digital → Uno H = 14 − 22 = −8 ✗ · Mega H = 54 − 22 = +32 ✓' },
        { t: 'Same brain, two bodies: Uno and Nano share chip + memory — only packaging differs.' },
      ]}
    />
    <text x="24" y="606" fontSize="16" fill={INK}>Clones: often a CH340 USB chip (driver may be needed) + surface-mount chip.</text>
    <text x="24" y="632" fontSize="16" fill={INK}>UNO R4 exists — a different 32-bit Renesas board. This course teaches the R3.</text>
    <text x="24" y="664" fontSize="16" fill={DIM}>Nano power: USB or Vin pin at 7–12 V · A6/A7 are analog-input-only · plugs into a breadboard.</text>
    <text x="24" y="690" fontSize="16" fill={DIM}>Mega flash: 256 KB with 8 KB used by the bootloader · Nano weight 7 g, Mega 37 g.</text>
    <text x="24" y="724" fontSize="16" fill={DIM}>§12 note: board outlines drawn to relative scale for comparison — not manufacturing drawings.</text>
    <text x="24" y="750" fontSize="16" fill={DIM}>All figures from the official store technical specifications in the lesson sources.</text>
  </Svg>
);
