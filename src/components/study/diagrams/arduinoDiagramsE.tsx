import React from 'react';

/**
 * Arduino diagrams E — Lesson 6 (chase wiring + SOS timing). Bench palette
 * and helpers copied from chapter7DiagramsA.tsx: panels #0B2016/#10291C,
 * edge #1E4634, ink #E6F2EA, copper #E8A15C/#CE7F3A, PCB green
 * #4ADE80/#34D399. viewBox 720 wide, fonts >= 16, values ONLY from the
 * brief/lesson text (220 Ω per LED, 13.6 mA per branch, ≈ 41 mA all-on,
 * SOS signal 5.4 s, full cycle 7.0 s), §12 honesty note at the bottom.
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

/** One chase branch row: pin label -> resistor -> LED -> GND rail. */
const Branch: React.FC<{ y: number; pin: string; color: string }> = ({ y, pin, color }) => (
  <g>
    <text x="196" y={y + 6} textAnchor="end" fontSize="17" fontWeight="700" fill={color}>{pin}</text>
    <line x1="206" y1={y} x2="258" y2={y} stroke={WIRE} strokeWidth="3.5" />
    <rect x="258" y={y - 20} width="84" height="40" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="300" y={y - 30} textAnchor="middle" fontSize="16" fill={DIM}>220 Ω</text>
    <line x1="342" y1={y} x2="420" y2={y} stroke={WIRE} strokeWidth="3.5" />
    {/* LED: triangle pointing right + bar */}
    <path d={`M420 ${y - 18} L420 ${y + 18} L452 ${y} Z`} fill={PANEL} stroke={color} strokeWidth="2.5" />
    <line x1="458" y1={y - 18} x2="458" y2={y + 18} stroke={color} strokeWidth="3" />
    <path d={`M446 ${y - 26} L462 ${y - 40}`} stroke={COPPER} strokeWidth="2.5" />
    <path d={`M458 ${y - 22} L474 ${y - 36}`} stroke={COPPER} strokeWidth="2.5" />
    <line x1="458" y1={y} x2="560" y2={y} stroke={WIRE} strokeWidth="3.5" />
    <text x="486" y={y + 6} fontSize="16" fill={DIM}>anode → cathode</text>
  </g>
);

/* ---------------- L6: chase wiring (ard-d-chase-wiring) ---------------- */

export const ChaseWiringDiagram: React.FC = () => (
  <Svg title="Chase wiring: LEDs on D8, D9 and D10, each with its own 220 ohm resistor to a common GND rail; one on 13.6 milliamps, all on about 41 milliamps total" h={736}>
    <Title>Chase wiring — three pins, three resistors, one GND rail</Title>
    {/* Uno block */}
    <rect x="24" y="110" width="130" height="252" rx="10" fill={PANEL} stroke={COPPER} strokeWidth="2.5" />
    <text x="89" y="140" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>UNO</text>
    <text x="89" y="242" textAnchor="middle" fontSize="16" fill={DIM}>D8 · D9 · D10</text>
    <text x="89" y="268" textAnchor="middle" fontSize="16" fill={DIM}>one pin,</text>
    <text x="89" y="292" textAnchor="middle" fontSize="16" fill={DIM}>one branch</text>
    {/* branches at y = 150, 236, 322 */}
    <Branch y={150} pin="D8" color={GREEN} />
    <Branch y={236} pin="D9" color={SKY} />
    <Branch y={322} pin="D10" color={VIOLET} />
    {/* common GND rail */}
    <line x1="560" y1="150" x2="560" y2="362" stroke={WIRE} strokeWidth="3.5" />
    <Gnd x={560} y={362} />
    <text x="584" y="250" fontSize="16" fontWeight="700" fill={INK}>GND rail</text>
    <text x="584" y="276" fontSize="16" fill={DIM}>shared return</text>
    <text x="584" y="300" fontSize="16" fill={DIM}>is fine —</text>
    <text x="584" y="324" fontSize="16" fill={DIM}>resistors are</text>
    <text x="584" y="348" fontSize="16" fill={DIM}>never shared</text>
    {/* chase note */}
    <text x="360" y="436" textAnchor="middle" fontSize="16" fill={INK}>Chase: one LED at a time, 200 ms per step → 600 ms per full sweep.</text>
    <text x="360" y="462" textAnchor="middle" fontSize="16" fill={DIM}>Every branch is the Lesson 5 circuit: (5 − 2)/220 ≈ 13.6 mA, set by its OWN resistor.</text>
    <FormulaPanel
      y={482}
      header="CURRENT AUDIT — PER PIN FIRST, THEN TOTAL"
      lines={[
        { t: 'One LED on (the chase): total ≈ 13.6 mA · the lit pin carries 13.6 mA', b: true },
        { t: 'All three on: total = 3 × 13.6 ≈ 41 mA — each pin STILL only 13.6 mA' },
        { t: 'Rule check: 13.6 mA per pin < 20 mA per-pin guidance ✓' },
      ]}
    />
    <text x="24" y="700" fontSize="16" fill={DIM}>Shared resistor warning: parallel LEDs split current unevenly by Vf — one hogs, others starve.</text>
    <text x="24" y="726" fontSize="16" fill={DIM}>§12 note: currents are computed from Ohm's law, not bench-measured.</text>
  </Svg>
);

/* ---------------- L6: SOS timing (ard-p-sos-timing) ---------------- */

/** One Morse row: blocks for flashes (on) with gap spaces; widths schematic (labelled, not to scale). */
const MorseRow: React.FC<{ y: number; label: string; sub: string; flashes: { w: number; t: string }[]; total: string; color: string }> = ({ y, label, sub, flashes, total, color }) => {
  let x = 150;
  return (
    <g>
      <text x="130" y={y + 26} textAnchor="end" fontSize="19" fontWeight="700" fill={color}>{label}</text>
      <text x="130" y={y + 50} textAnchor="end" fontSize="16" fill={DIM}>{sub}</text>
      {flashes.map((f, i) => {
        const bx = x;
        x += f.w + 26; // 26 px stands for the 200 ms between-flash gap
        return (
          <g key={i}>
            <rect x={bx} y={y} width={f.w} height="44" rx="6" fill={PANEL} stroke={color} strokeWidth="2.5" />
            <text x={bx + f.w / 2} y={y + 28} textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>{f.t}</text>
            {i < flashes.length - 1 && (
              <text x={bx + f.w + 13} y={y + 28} textAnchor="middle" fontSize="16" fill={DIM}>·</text>
            )}
          </g>
        );
      })}
      <text x="676" y={y + 28} textAnchor="end" fontSize="16" fontWeight="700" fill={color}>{total}</text>
    </g>
  );
};

export const SosTimingProcess: React.FC = () => (
  <Svg title="SOS timing bars: dot 200 milliseconds, dash 600 milliseconds, gap between flashes 200 milliseconds, letter gap 600 milliseconds; signal 5.4 seconds, full cycle 7.0 seconds" h={742}>
    <Title>SOS timing — ··· −−− ··· (blocks labelled, not to scale)</Title>
    <MorseRow
      y={84}
      label="S"
      sub="3 dots"
      color={GREEN}
      flashes={[{ w: 74, t: '200' }, { w: 74, t: '200' }, { w: 74, t: '200' }]}
      total="= 1000 ms"
    />
    <text x="360" y="168" textAnchor="middle" fontSize="16" fill={DIM}>letter gap 600 ms (200 ms flash gap + 400 ms extra in the sketch)</text>
    <MorseRow
      y={188}
      label="O"
      sub="3 dashes"
      color={COPPER}
      flashes={[{ w: 130, t: '600' }, { w: 130, t: '600' }, { w: 130, t: '600' }]}
      total="= 2200 ms"
    />
    <text x="360" y="272" textAnchor="middle" fontSize="16" fill={DIM}>letter gap 600 ms</text>
    <MorseRow
      y={292}
      label="S"
      sub="3 dots"
      color={GREEN}
      flashes={[{ w: 74, t: '200' }, { w: 74, t: '200' }, { w: 74, t: '200' }]}
      total="= 1000 ms"
    />
    <text x="360" y="376" textAnchor="middle" fontSize="16" fill={INK}>Inside each letter: gap between flashes = 200 ms · dot = 200 ms · dash = 600 ms (3 × dot).</text>
    <text x="360" y="402" textAnchor="middle" fontSize="16" fill={DIM}>After the last dot: 200 ms gap + 1400 ms rest pause, then loop() repeats.</text>
    <FormulaPanel
      y={424}
      header="TIMING AUDIT — SIGNAL vs FULL CYCLE (TWO DIFFERENT NUMBERS)"
      lines={[
        { t: 'Signal (first flash start → last flash end): 1000 + 600 + 2200 + 600 + 1000', b: true },
        { t: '= 5400 ms ≈ 5.4 s', b: true },
        { t: 'Full repeat cycle (incl. trailing gaps + 1400 ms rest): 7000 ms = 7.0 s' },
      ]}
    />
    <text x="24" y="628" fontSize="16" fill={INK}>flash(durationMs) sends both symbols: only the duration changes — current stays ≈ 13.6 mA.</text>
    <text x="24" y="654" fontSize="16" fill={DIM}>Time it yourself: stopwatch from first flash to last flash ending should read ≈ 5.4 s (computed).</text>
    <text x="24" y="706" fontSize="16" fill={DIM}>§12 note: durations are the sketch's delay values, summed on paper — simulated, not bench-timed.</text>
    <line x1="24" y1="680" x2="696" y2="680" stroke={LINE} strokeWidth="1.5" strokeDasharray="4 6" opacity="0.6" />
  </Svg>
);
