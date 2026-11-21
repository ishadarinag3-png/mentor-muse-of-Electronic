import React from 'react';

/**
 * Arduino diagrams Q — Lesson 18 (Upload Troubleshooting: the upload
 * flow with per-stage failures + the USB-serial path drawn as wiring).
 * Bench palette and helpers copied from arduinoDiagramsK.tsx: panels
 * #0B2016/#10291C, edge #1E4634, ink #E6F2EA, copper #E8A15C/#CE7F3A,
 * PCB green #4ADE80/#34D399. viewBox 720 wide, fonts >= 16, values
 * ONLY from the brief (path PC → USB data cable → bridge chip
 * ATmega16U2 genuine / CH340 clones → UART on D0/D1 at 115200 baud →
 * bootloader → flash; charge-only cable has no data wires; Nano
 * clones may need "ATmega328P (Old Bootloader)"; Linux dialout group;
 * ≈ 10 bits per byte, S22 = 2318 B → 23180 bits ≈ 0.20 s raw, real
 * uploads a few seconds; Monitor speed for S22 is 9600 baud), §12
 * honesty note at the bottom. Registry IDs: ard-p-upload-flow
 * (primary for L18), ard-d-usb-serial-path.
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

/* ---------------- L18: Upload flow (ard-p-upload-flow, primary) ---------------- */

const Stage: React.FC<{ y: number; n: string; title: string; sub: string; fail: string; color: string }> = ({ y, n, title, sub, fail, color }) => (
  <g>
    <rect x="24" y={y} width="356" height="62" rx="10" fill={PANEL} stroke={color} strokeWidth="2.5" />
    <text x="44" y={y + 27} fontSize="17" fontWeight="700" fill={color}>{n} · {title}</text>
    <text x="44" y={y + 50} fontSize="16" fill={DIM}>{sub}</text>
    <text x="404" y={y + 27} fontSize="16" fontWeight="700" fill={fail.startsWith('proof') ? GREEN : ROSE}>{fail.startsWith('proof') ? `✓ ${fail}` : `✕ ${fail}`}</text>
  </g>
);

export const UploadFlowProcess: React.FC = () => (
  <Svg title="ard-p-upload-flow: the upload flow in seven stages — write, compile, USB cable, bridge chip, D0 and D1, bootloader, flash — with the classic failure marked at each stage, from a charge-only cable and a missing CH340 driver to D0 D1 loading and the Nano old bootloader setting, ending with the check sketch printing Upload check OK" h={896}>
    <Title>Upload flow — find the broken link</Title>
    <Arrow id="q-arr" />
    <Stage y={70} n="1" title="WRITE" sub="your sketch in the IDE editor" fail="— (errors surface at Compile)" color={SKY} />
    <line x1="202" y1="132" x2="202" y2="146" stroke={WIRE} strokeWidth="3" markerEnd="url(#q-arr)" />
    <Stage y={150} n="2" title="COMPILE" sub="Verify builds the machine code" fail="wrong board selected" color={SKY} />
    <line x1="202" y1="212" x2="202" y2="226" stroke={WIRE} strokeWidth="3" markerEnd="url(#q-arr)" />
    <Stage y={230} n="3" title="USB CABLE" sub="must contain the data wires" fail="charge-only cable → no port" color={COPPER} />
    <line x1="202" y1="292" x2="202" y2="306" stroke={WIRE} strokeWidth="3" markerEnd="url(#q-arr)" />
    <Stage y={310} n="4" title="BRIDGE CHIP" sub="ATmega16U2 genuine · CH340 clones" fail="CH340 driver missing → no port" color={COPPER} />
    <line x1="202" y1="372" x2="202" y2="386" stroke={WIRE} strokeWidth="3" markerEnd="url(#q-arr)" />
    <Stage y={390} n="5" title="D0 / D1 UART" sub="the serial doorway · 115200 baud" fail="circuit on D0/D1 → resp=0x00" color={VIOLET} />
    <line x1="202" y1="452" x2="202" y2="466" stroke={WIRE} strokeWidth="3" markerEnd="url(#q-arr)" />
    <Stage y={470} n="6" title="BOOTLOADER" sub="listens briefly after reset" fail="Nano clone → Old Bootloader" color={VIOLET} />
    <line x1="202" y1="532" x2="202" y2="546" stroke={WIRE} strokeWidth="3" markerEnd="url(#q-arr)" />
    <Stage y={550} n="7" title="FLASH" sub="written, verified — sketch runs" fail="proof: S22 prints “Upload check OK”" color={GREEN} />
    <text x="404" y="586" fontSize="16" fill={DIM}>Linux: port opens only for the</text>
    <text x="404" y="608" fontSize="16" fill={DIM}>dialout group — ser_open() if not.</text>
    <FormulaPanel
      y={640}
      header="TRANSFER MATHS (COMPUTED FROM THE BAUD RATE)"
      lines={[
        { t: 'Upload speed 115200 baud · ≈ 10 bits per byte (8 data + start + stop)', b: true },
        { t: 'Check sketch S22: 2318 B × 10 = 23180 bits → 23180 / 115200 ≈ 0.20 s raw' },
        { t: 'Real uploads take a few seconds: handshake + protocol + verify read-back.', b: true },
        { t: 'Two speeds, never confused: upload 115200 baud · S22 Monitor chat 9600 baud.' },
      ]}
    />
    <text x="24" y="864" fontSize="16" fill={DIM}>§12 note: timings computed from the baud rate and the compiled sketch size — not bench-measured.</text>
  </Svg>
);

/* ---------------- L18: USB-serial path (ard-d-usb-serial-path) ---------------- */

export const UsbSerialPathDiagram: React.FC = () => (
  <Svg title="ard-d-usb-serial-path: the USB serial path drawn as wiring — PC and IDE, a USB data cable, the bridge chip on the board (ATmega16U2 on a genuine Uno appearing as ttyACM or COM, CH340 on clones appearing as ttyUSB), the UART crossing onto D0 RX and D1 TX of the ATmega328P, and the bootloader writing flash, with the callout to keep D0 and D1 free while uploading" h={812}>
    <Title>USB-serial path — the upload as wiring</Title>
    <Arrow id="q-arr2" />
    {/* PC */}
    <rect x="24" y="120" width="140" height="120" rx="10" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <text x="94" y="150" textAnchor="middle" fontSize="17" fontWeight="700" fill={SKY}>PC · IDE</text>
    <text x="94" y="176" textAnchor="middle" fontSize="16" fill={DIM}>compile +</text>
    <text x="94" y="198" textAnchor="middle" fontSize="16" fill={DIM}>avrdude</text>
    <text x="94" y="224" textAnchor="middle" fontSize="16" fill={INK}>USB port</text>
    {/* Cable */}
    <line x1="164" y1="160" x2="252" y2="160" stroke={COPPER} strokeWidth="4" markerEnd="url(#q-arr2)" />
    <line x1="164" y1="200" x2="252" y2="200" stroke={COPPER2} strokeWidth="4" />
    <text x="208" y="140" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>USB DATA</text>
    <text x="208" y="232" textAnchor="middle" fontSize="16" fill={DIM}>cable</text>
    {/* Board outline */}
    <rect x="256" y="84" width="440" height="240" rx="12" fill={PANEL2} stroke={EDGE} strokeWidth="2.5" />
    <text x="276" y="112" fontSize="16" fontWeight="700" fill={DIM}>THE BOARD — UNO / NANO</text>
    {/* Bridge chip */}
    <rect x="276" y="140" width="168" height="120" rx="10" fill={PANEL} stroke={COPPER} strokeWidth="2.5" />
    <text x="360" y="168" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>BRIDGE CHIP</text>
    <text x="360" y="194" textAnchor="middle" fontSize="16" fill={INK}>ATmega16U2 (genuine)</text>
    <text x="360" y="216" textAnchor="middle" fontSize="16" fill={DIM}>ttyACM · COM port</text>
    <text x="360" y="242" textAnchor="middle" fontSize="16" fill={INK}>CH340 (most clones)</text>
    {/* UART crossing */}
    <line x1="444" y1="176" x2="492" y2="196" stroke={WIRE} strokeWidth="3" markerEnd="url(#q-arr2)" />
    <line x1="492" y1="216" x2="444" y2="236" stroke={WIRE} strokeWidth="3" />
    <text x="468" y="160" textAnchor="middle" fontSize="16" fill={DIM}>UART</text>
    <text x="468" y="262" textAnchor="middle" fontSize="16" fill={DIM}>115200 baud</text>
    {/* ATmega328P */}
    <rect x="496" y="140" width="180" height="120" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="586" y="168" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>ATmega328P</text>
    <text x="586" y="194" textAnchor="middle" fontSize="16" fill={INK}>D0 = RX · D1 = TX</text>
    <text x="586" y="216" textAnchor="middle" fontSize="16" fill={DIM}>bootloader listens</text>
    <text x="586" y="242" textAnchor="middle" fontSize="16" fill={INK}>→ writes FLASH</text>
    <text x="360" y="292" textAnchor="middle" fontSize="16" fill={DIM}>CH340 port name: ttyUSB · driver from WCH on Windows/macOS</text>
    {/* D0/D1 callout */}
    <rect x="24" y="356" width="672" height="84" rx="10" fill={DARK} stroke={ROSE} strokeWidth="2.5" />
    <text x="44" y="386" fontSize="17" fontWeight="700" fill={ROSE}>KEEP D0 / D1 FREE WHILE UPLOADING</text>
    <text x="44" y="412" fontSize="16" fill={INK}>They are the bootloader&apos;s doorway: a circuit wired there loads the line, garbles Serial,</text>
    <text x="44" y="434" fontSize="16" fill={INK}>and answers uploads with stk500_getsync() … resp=0x00. (Linux: join the dialout group.)</text>
    <FormulaPanel
      y={468}
      header="ON THE WIRE (COMPUTED)"
      lines={[
        { t: 'Bit time: 1 / 115200 ≈ 8.68 µs · byte ≈ 10 bits ≈ 86.8 µs', b: true },
        { t: 'S22 payload: 2318 B → ≈ 0.20 s raw · a real verified upload: a few seconds.' },
        { t: 'After the upload, the SAME path carries Serial at the sketch’s own 9600 baud.' },
      ]}
    />
    <text x="24" y="664" fontSize="16" fill={DIM}>The return trip matters too: “Upload check OK” travels board → bridge → USB → Monitor.</text>
    <text x="24" y="780" fontSize="16" fill={DIM}>§12 note: this path is drawn from the documented upload chain; timings computed — not bench-measured.</text>
  </Svg>
);
