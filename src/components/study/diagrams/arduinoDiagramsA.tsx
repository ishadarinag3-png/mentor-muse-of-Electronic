import React from 'react';

/**
 * Arduino Phase 3 original SVG diagrams — File A: Lesson 1 diagrams.
 * 'ard-d-uno-tour' (labelled Uno R3 tour) and 'ard-p-three-layers'
 * (chip -> board -> platform process). PROFESSIONAL SCHEMATIC STANDARD:
 * bench-panel palette (panels #0B2016/#10291C, edge #1E4634, ink #E6F2EA,
 * copper #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399), viewBox 720 wide,
 * fonts >= 16 units, values ONLY from the Phase 3 verified fact sheet,
 * section-12 honesty note at the bottom. Original drawings — never
 * copied from Arduino documentation figures.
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

/* ---------------- L1: labelled tour of the Uno R3 ---------------- */

export const UnoTourDiagram: React.FC = () => (
  <Svg title="Labelled tour of the Arduino Uno R3: USB-B socket, barrel jack, reset button, socketed ATmega328P DIP chip, ATmega16U2 USB bridge, 16 megahertz resonator, ICSP header, ON L TX RX LEDs, and the DIGITAL PWM, POWER and ANALOG IN headers" h={760}>
    <Title>A labelled tour of the Uno R3 — every part, one job</Title>
    {/* board outline */}
    <rect x="150" y="86" width="420" height="430" rx="14" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="360" y="112" textAnchor="middle" fontSize="16" fontWeight="700" fill={DIM}>ARDUINO UNO R3 · 68.6 × 53.4 mm · 25 g</text>

    {/* USB-B socket */}
    <rect x="166" y="150" width="86" height="76" rx="8" fill={PANEL2} stroke={SKY} strokeWidth="2.5" />
    <text x="209" y="182" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>USB-B</text>
    <text x="209" y="206" textAnchor="middle" fontSize="16" fill={DIM}>socket</text>
    {/* barrel jack */}
    <rect x="166" y="252" width="86" height="76" rx="8" fill={PANEL2} stroke={COPPER} strokeWidth="2.5" />
    <text x="209" y="284" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>BARREL</text>
    <text x="209" y="308" textAnchor="middle" fontSize="16" fill={DIM}>jack</text>
    {/* reset button */}
    <rect x="166" y="354" width="86" height="52" rx="8" fill={PANEL2} stroke={ROSE} strokeWidth="2.5" />
    <text x="209" y="386" textAnchor="middle" fontSize="16" fontWeight="700" fill={ROSE}>RESET</text>
    {/* regulator note */}
    <rect x="166" y="424" width="86" height="52" rx="8" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="209" y="448" textAnchor="middle" fontSize="16" fill={INK}>SPX1117</text>
    <text x="209" y="470" textAnchor="middle" fontSize="16" fill={DIM}>5 V reg.</text>

    {/* ATmega328P DIP */}
    <rect x="292" y="238" width="180" height="120" rx="8" fill={PANEL2} stroke={VIOLET} strokeWidth="2.5" />
    {Array.from({ length: 7 }).map((_, i) => (
      <g key={i}>
        <line x1="282" y1={256 + i * 16} x2="292" y2={256 + i * 16} stroke={VIOLET} strokeWidth="2.5" />
        <line x1="472" y1={256 + i * 16} x2="482" y2={256 + i * 16} stroke={VIOLET} strokeWidth="2.5" />
      </g>
    ))}
    <text x="382" y="286" textAnchor="middle" fontSize="17" fontWeight="700" fill={VIOLET}>ATmega328P</text>
    <text x="382" y="312" textAnchor="middle" fontSize="16" fill={INK}>DIP · socketed</text>
    <text x="382" y="338" textAnchor="middle" fontSize="16" fill={DIM}>runs your sketch</text>

    {/* ATmega16U2 */}
    <rect x="292" y="140" width="118" height="64" rx="8" fill={PANEL2} stroke={SKY} strokeWidth="2" />
    <text x="351" y="168" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>ATmega16U2</text>
    <text x="351" y="192" textAnchor="middle" fontSize="16" fill={DIM}>USB bridge</text>
    {/* resonator */}
    <rect x="430" y="140" width="118" height="64" rx="8" fill={PANEL2} stroke={COPPER} strokeWidth="2" />
    <text x="489" y="168" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>16 MHz</text>
    <text x="489" y="192" textAnchor="middle" fontSize="16" fill={DIM}>resonator</text>
    {/* ICSP */}
    <rect x="292" y="386" width="118" height="52" rx="8" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="351" y="418" textAnchor="middle" fontSize="16" fill={INK}>ICSP header</text>
    {/* LEDs */}
    <g>
      {[['ON', GREEN], ['L · 13', COPPER], ['TX', SKY], ['RX', SKY]].map(([t, c], i) => (
        <g key={t}>
          <circle cx={452 + (i % 2) * 52} cy={398 + Math.floor(i / 2) * 34} r="9" fill={c as string} stroke={DARK} strokeWidth="2" />
          <text x={452 + (i % 2) * 52} y={398 + Math.floor(i / 2) * 34 + 28} textAnchor="middle" fontSize="16" fill={DIM}>{t}</text>
        </g>
      ))}
    </g>

    {/* headers */}
    <rect x="166" y="486" width="252" height="20" rx="4" fill={EDGE} />
    <text x="292" y="482" textAnchor="middle" fontSize="16" fontWeight="700" fill={EMERALD}>POWER + ANALOG IN (A0–A5)</text>
    <rect x="486" y="120" width="20" height="330" rx="4" fill={EDGE} transform="rotate(0)" />
    <text x="530" y="300" fontSize="16" fontWeight="700" fill={EMERALD} transform="rotate(90 530 300)" textAnchor="middle">DIGITAL (PWM~) D0–D13</text>

    {/* callouts left */}
    <text x="24" y="170" fontSize="16" fontWeight="700" fill={SKY}>USB-B</text>
    <text x="24" y="194" fontSize="16" fill={DIM}>power +</text>
    <text x="24" y="216" fontSize="16" fill={DIM}>programming</text>
    <text x="24" y="272" fontSize="16" fontWeight="700" fill={COPPER}>Barrel jack</text>
    <text x="24" y="296" fontSize="16" fill={DIM}>7–12 V</text>
    <text x="24" y="318" fontSize="16" fill={DIM}>recommended</text>
    <text x="24" y="374" fontSize="16" fontWeight="700" fill={ROSE}>Reset button</text>
    <text x="24" y="398" fontSize="16" fill={DIM}>restarts the</text>
    <text x="24" y="420" fontSize="16" fill={DIM}>sketch</text>

    {/* callouts right-bottom */}
    <text x="586" y="150" fontSize="16" fontWeight="700" fill={VIOLET}>The chip</text>
    <text x="586" y="174" fontSize="16" fill={DIM}>flash 32 KB</text>
    <text x="586" y="196" fontSize="16" fill={DIM}>SRAM 2 KB</text>
    <text x="586" y="218" fontSize="16" fill={DIM}>EEPROM 1 KB</text>
    <text x="586" y="420" fontSize="16" fontWeight="700" fill={GREEN}>LEDs</text>
    <text x="586" y="444" fontSize="16" fill={DIM}>ON = power</text>
    <text x="586" y="466" fontSize="16" fill={DIM}>L = pin 13</text>
    <text x="586" y="488" fontSize="16" fill={DIM}>TX/RX = USB</text>
    <text x="586" y="510" fontSize="16" fill={DIM}>data moving</text>

    <FormulaPanel
      y={540}
      header="THE BOARD IN ONE LINE — PUBLISHED UNO R3 FIGURES"
      lines={[
        { t: 'ATmega328P · 16 MHz · 5 V · 14 digital I/O (6 PWM) · 6 analog inputs', b: true },
        { t: 'Flash 32 KB (32,256 bytes usable) · SRAM 2 KB · EEPROM 1 KB · LED_BUILTIN = pin 13' },
      ]}
    />
    <text x="24" y="676" fontSize="16" fill={DIM}>Headers are where every circuit in this module plugs in — Lesson 2 gives every pin.</text>
    <text x="24" y="702" fontSize="16" fill={DIM}>§12 note: simplified board drawing for teaching layout — not a manufacturing diagram.</text>
    <text x="24" y="728" fontSize="16" fill={DIM}>Specifications from the official Arduino Uno R3 documentation and datasheet A000066.</text>
  </Svg>
);

/* ---------------- L1: three layers process ---------------- */

export const ThreeLayersProcess: React.FC = () => (
  <Svg title="The three layers of Arduino: the ATmega328P chip at the bottom, the Uno R3 board in the middle adding power programming and labelled pins, and the platform on top adding the IDE libraries and community" h={640}>
    <Arrow id="ard-a-layers" color={GREEN} />
    <Title>Arduino is three layers — chip, board, platform</Title>

    {[
      {
        y: 84, c: VIOLET, t: 'LAYER 1 · THE CHIP — ATmega328P',
        l1: 'Follows your sketch, one step per clock tick (62.5 ns).',
        l2: 'Holds the program: flash 32 KB · variables: SRAM 2 KB · saved values: EEPROM 1 KB.',
      },
      {
        y: 218, c: EMERALD, t: 'LAYER 2 · THE BOARD — UNO R3',
        l1: 'Gives the chip safe 5 V power (USB or 7–12 V via its regulator).',
        l2: 'Adds the USB programming path and labelled POWER / ANALOG / DIGITAL headers.',
      },
      {
        y: 352, c: SKY, t: 'LAYER 3 · THE PLATFORM — IDE + LIBRARIES + COMMUNITY',
        l1: 'The free IDE compiles your sketch on the computer and uploads it by USB.',
        l2: 'Libraries give ready-made commands; the community shares examples worldwide.',
      },
    ].map((b) => (
      <g key={b.t}>
        <rect x="84" y={b.y} width="552" height="104" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2.5" />
        <text x="360" y={b.y + 32} textAnchor="middle" fontSize="17" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x="360" y={b.y + 62} textAnchor="middle" fontSize="16" fill={INK}>{b.l1}</text>
        <text x="360" y={b.y + 88} textAnchor="middle" fontSize="16" fill={DIM}>{b.l2}</text>
      </g>
    ))}
    {[0, 1].map((i) => (
      <path key={i} d={`M360 ${196 + i * 134} V${210 + i * 134}`} stroke={GREEN} strokeWidth="4" markerEnd="url(#ard-a-layers)" />
    ))}
    <text x="360" y="492" textAnchor="middle" fontSize="16" fill={INK}>Each layer serves the one below it. When something fails, ask: which layer?</text>
    <text x="360" y="518" textAnchor="middle" fontSize="16" fill={DIM}>No port in the IDE = platform layer · uploads but wrong behaviour = chip/code or wiring.</text>
    <FormulaPanel
      y={536}
      header="REMEMBER IT AS A STACK"
      lines={[
        { t: 'PLATFORM writes it → BOARD carries it → CHIP runs it. LED_BUILTIN = pin 13 lives on all three.', b: true },
      ]}
    />
    <text x="24" y="628" fontSize="16" fill={DIM}>§12 note: layer diagram is a teaching model — the layers are one product in daily use.</text>
  </Svg>
);
