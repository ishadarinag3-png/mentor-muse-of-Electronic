import React from 'react';

/**
 * Arduino diagrams C — Lesson 4 (IDE & first upload). Bench palette and
 * helper conventions copied from chapter7DiagramsA.tsx (Knight, 2026-11-17):
 * panels #0B2016/#10291C, edge #1E4634, ink #E6F2EA, copper #E8A15C/#CE7F3A,
 * PCB green #4ADE80/#34D399. viewBox 720 wide, fonts >= 16, values ONLY from
 * the lesson text (Blink 924 bytes (2%), max 32256, bootloader 0.5 KB),
 * §12 honesty note at the bottom. The IDE figure is a labelled MAP with
 * generic labels — deliberately not a pixel copy of the real UI (brief).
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

/* ---------------- L4: IDE map (ard-d-ide-map) ---------------- */

export const IdeMapDiagram: React.FC = () => (
  <Svg title="Labelled map of the Arduino IDE 2 window: Verify and Upload buttons, board selector, port selector, editor area, console output area and Serial Monitor icon" h={742}>
    <Title>Arduino IDE 2 — a labelled map (not a screenshot)</Title>
    {/* window frame */}
    <rect x="24" y="66" width="672" height="436" rx="12" fill={PANEL} stroke={EDGE} strokeWidth="2.5" />
    {/* toolbar */}
    <rect x="24" y="66" width="672" height="76" rx="12" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    {/* Verify button */}
    <circle cx="66" cy="104" r="24" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <path d="M54 104 L63 113 L79 95" stroke={GREEN} strokeWidth="4" fill="none" />
    <text x="66" y="152" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>VERIFY ✓</text>
    <text x="66" y="172" textAnchor="middle" fontSize="16" fill={DIM}>compile only</text>
    {/* Upload button */}
    <circle cx="140" cy="104" r="24" fill={PANEL} stroke={COPPER} strokeWidth="2.5" />
    <path d="M128 104 H150 M142 94 L152 104 L142 114" stroke={COPPER} strokeWidth="4" fill="none" />
    <text x="140" y="152" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>UPLOAD →</text>
    <text x="140" y="172" textAnchor="middle" fontSize="16" fill={DIM}>compile + send</text>
    {/* board selector */}
    <rect x="196" y="84" width="196" height="40" rx="8" fill={PANEL} stroke={SKY} strokeWidth="2" />
    <text x="294" y="110" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>BOARD: Arduino Uno ▾</text>
    <text x="294" y="152" textAnchor="middle" fontSize="16" fill={DIM}>which chip to target</text>
    {/* port selector */}
    <rect x="408" y="84" width="150" height="40" rx="8" fill={PANEL} stroke={VIOLET} strokeWidth="2" />
    <text x="483" y="110" textAnchor="middle" fontSize="16" fontWeight="700" fill={VIOLET}>PORT ▾</text>
    <text x="483" y="152" textAnchor="middle" fontSize="16" fill={DIM}>which USB door</text>
    {/* Serial Monitor icon */}
    <circle cx="640" cy="104" r="24" fill={PANEL} stroke={EMERALD} strokeWidth="2.5" />
    <circle cx="636" cy="100" r="8" fill="none" stroke={EMERALD} strokeWidth="3" />
    <path d="M642 106 L652 116" stroke={EMERALD} strokeWidth="3.5" />
    <text x="640" y="152" textAnchor="middle" fontSize="16" fontWeight="700" fill={EMERALD}>SERIAL</text>
    <text x="640" y="172" textAnchor="middle" fontSize="16" fill={DIM}>monitor</text>
    {/* editor area */}
    <rect x="44" y="196" width="632" height="168" rx="8" fill={DARK} stroke={EDGE} strokeWidth="2" />
    <text x="64" y="226" fontSize="16" fontWeight="700" fill={DIM}>EDITOR — YOUR SKETCH LIVES HERE</text>
    <text x="64" y="258" fontSize="16" fill={INK}>void setup() {'{'}  pinMode(LED_BUILTIN, OUTPUT);  {'}'}</text>
    <text x="64" y="288" fontSize="16" fill={INK}>void loop() {'{'}  digitalWrite(LED_BUILTIN, HIGH);  delay(1000); … {'}'}</text>
    <text x="64" y="318" fontSize="16" fill={DIM}>File &gt; Examples &gt; 01.Basics &gt; Blink opens this exact sketch.</text>
    <text x="64" y="346" fontSize="16" fill={DIM}>Semicolons end statements · braces {'{ }'} wrap each function.</text>
    {/* console area */}
    <rect x="44" y="380" width="632" height="102" rx="8" fill={PANEL2} stroke={COPPER2} strokeWidth="2" />
    <text x="64" y="408" fontSize="16" fontWeight="700" fill={COPPER}>CONSOLE / OUTPUT — THE COMPILER SPEAKS HERE</text>
    <text x="64" y="438" fontSize="16" fill={INK}>Sketch uses 924 bytes (2%) of program storage space.</text>
    <text x="64" y="464" fontSize="16" fill={INK}>Maximum is 32256 bytes.  ·  Errors appear here in red.</text>
    {/* under-window reminders */}
    <text x="360" y="536" textAnchor="middle" fontSize="16" fill={INK}>Wrong board or wrong port = the two most common first-day upload failures.</text>
    <text x="360" y="562" textAnchor="middle" fontSize="16" fill={DIM}>Find the Uno's port: unplug the board and watch which port disappears.</text>
    <FormulaPanel
      y={582}
      header="READ THE CONSOLE — WHERE 32256 COMES FROM"
      lines={[
        { t: 'Flash total 32 KB = 32768 B − bootloader 0.5 KB = 512 B → 32256 B usable', b: true },
        { t: 'Blink = 924 B (2%) · SRAM line: globals 9 B of 2048 B (2 KB)' },
        { t: 'Exact bytes may differ slightly with the current core version.' },
      ]}
    />
    <text x="24" y="730" fontSize="16" fill={DIM}>§12 note: a generic labelled map by design — learn the five areas, not pixels.</text>
  </Svg>
);

/* ---------------- L4: upload flow (ard-p-upload-flow) ---------------- */

export const UploadFlowProcess: React.FC = () => (
  <Svg title="Upload flow: write code, Verify compiles on the computer, Upload sends over USB serial, the 0.5 KB bootloader writes flash, reset, then setup runs; compile output 924 bytes of 32256" h={760}>
    <Arrow id="ardc-flow" color={GREEN} />
    <Title>From keypress to blink — the upload flow</Title>
    {[
      { t: '1 · WRITE CODE', l: 'Type the sketch in the editor (Blink, pin 13)', c: SKY },
      { t: '2 · VERIFY ✓', l: 'Compile ON THE COMPUTER — nothing leaves yet', c: GREEN },
      { t: '3 · UPLOAD →', l: 'Compiled bytes travel over USB serial · TX/RX flicker', c: COPPER },
      { t: '4 · BOOTLOADER (0.5 KB)', l: 'Wakes after reset, writes the bytes into flash', c: VIOLET },
      { t: '5 · RESET → RUN', l: 'setup() runs once → loop() repeats → L LED blinks', c: EMERALD },
    ].map((b, i) => (
      <g key={i}>
        <rect x="84" y={70 + i * 92} width="552" height="66" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2.5" />
        <text x="360" y={96 + i * 92} textAnchor="middle" fontSize="17" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x="360" y={122 + i * 92} textAnchor="middle" fontSize="16" fill={INK}>{b.l}</text>
        {i < 4 && <path d={`M360 ${140 + i * 92} V${156 + i * 92}`} stroke={GREEN} strokeWidth="4" markerEnd="url(#ardc-flow)" />}
      </g>
    ))}
    <FormulaPanel
      y={548}
      header="THE REAL COMPILE OUTPUT (ARDUINO AVR CORE 1.8.8)"
      lines={[
        { t: '"Sketch uses 924 bytes (2%) of program storage space.', b: true },
        { t: 'Maximum is 32256 bytes." · Globals: 9 bytes of 2048 bytes.' },
        { t: 'Your exact bytes may differ slightly with the current core version.' },
      ]}
    />
    <text x="24" y="716" fontSize="16" fill={DIM}>No TX/RX flicker at Upload usually means: wrong port — or a charge-only cable.</text>
    <text x="24" y="742" fontSize="16" fill={DIM}>§12 note: flow is the documented upload sequence; sizes are from a real compile.</text>
  </Svg>
);
