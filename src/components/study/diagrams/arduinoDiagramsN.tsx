import React from 'react';

/**
 * Arduino diagrams N — Lesson 15 (Project: Traffic Light Controller).
 * Bench palette and helpers copied from arduinoDiagramsK.tsx:
 * panels #0B2016/#10291C, edge #1E4634, ink #E6F2EA, copper
 * #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399. viewBox 720 wide,
 * fonts >= 16, values ONLY from the brief (red D11, amber D10,
 * green D9, one 220 Ω resistor per lamp, branch 13.636 mA MNA,
 * worst phase RED+AMBER 27.3 mA total / 13.64 mA per pin, UK
 * sequence GREEN 5000 / AMBER 2000 / RED 5000 / RED+AMBER 2000 ms,
 * cycle 14,000 ms, heartbeat D13 every 500 ms), §12 honesty note
 * at the bottom. Registry IDs: ard-d-traffic-light-wiring,
 * ard-p-traffic-state-machine.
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

/* ---------------- L15: traffic light wiring (ard-d-traffic-light-wiring) ---------------- */

/** One lamp branch row: pin box, wire, resistor, LED, wire to the GND rail. */
const LampBranch: React.FC<{ y: number; pin: string; lamp: string; color: string }> = ({ y, pin, lamp, color }) => (
  <g>
    <rect x="24" y={y - 26} width="86" height="52" rx="8" fill={PANEL} stroke={COPPER} strokeWidth="2.5" />
    <text x="67" y={y + 6} textAnchor="middle" fontSize="18" fontWeight="700" fill={COPPER}>{pin}</text>
    <line x1="110" y1={y} x2="196" y2={y} stroke={WIRE} strokeWidth="3.5" />
    <rect x="196" y={y - 20} width="104" height="40" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
    <text x="248" y={y + 6} textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>220 Ω</text>
    <line x1="300" y1={y} x2="386" y2={y} stroke={WIRE} strokeWidth="3.5" />
    <circle cx="424" cy={y} r="30" fill={PANEL2} stroke={color} strokeWidth="3" />
    <circle cx="424" cy={y} r="17" fill={color} opacity="0.35" />
    <text x="470" y={y - 2} fontSize="17" fontWeight="700" fill={color}>{lamp}</text>
    <text x="470" y={y + 22} fontSize="16" fill={DIM}>anode to resistor · cathode to GND</text>
    <line x1="454" y1={y} x2="612" y2={y} stroke={WIRE} strokeWidth="3.5" />
  </g>
);

export const TrafficLightWiringDiagram: React.FC = () => (
  <Svg title="ard-d-traffic-light-wiring: red LED on D11, amber LED on D10 and green LED on D9, each with its own 220 ohm resistor to ground, 13.636 milliamps per branch computed, worst phase red plus amber 27.3 milliamps total and 13.64 milliamps per pin, D13 built-in heartbeat LED needs no wiring" h={800}>
    <Title>Traffic light wiring — three pins, three resistors</Title>
    <Arrow id="n-arr" />
    {/* GND rail on the right */}
    <line x1="612" y1="104" x2="612" y2="352" stroke={INK} strokeWidth="3.5" />
    <text x="628" y="118" fontSize="16" fontWeight="700" fill={INK}>GND</text>
    <text x="628" y="142" fontSize="16" fill={DIM}>rail</text>
    <Gnd x={612} y={352} />
    {/* the three lamp branches */}
    <LampBranch y={130} pin="D11" lamp="RED LED" color={ROSE} />
    <LampBranch y={236} pin="D10" lamp="AMBER LED" color={COPPER} />
    <LampBranch y={342} pin="D9" lamp="GREEN LED" color={GREEN} />
    {/* heartbeat note */}
    <rect x="24" y="420" width="672" height="64" rx="10" fill={PANEL} stroke={SKY} strokeWidth="2" />
    <text x="44" y="448" fontSize="16" fontWeight="700" fill={SKY}>D13 — built-in heartbeat LED (on the board, no wiring)</text>
    <text x="44" y="472" fontSize="16" fill={INK}>Toggles every 500 ms through every phase — proof the millis() loop never blocks.</text>
    <FormulaPanel
      y={508}
      header="CURRENT AUDIT — COMPUTED (MNA-SOLVED)"
      lines={[
        { t: 'Per branch: (5 − 2.0) / 220 = 13.636 mA — every lamp, every phase, the same.', b: true },
        { t: 'Worst phase RED+AMBER: 2 × 13.636 ≈ 27.3 mA total across two pins.' },
        { t: 'Per pin it stays 13.64 mA — under the 20 mA per-pin guidance ✓', b: true },
        { t: 'One resistor per lamp, always: a shared resistor splits unevenly by Vf,' },
        { t: 'and the split changes again between one-lamp and two-lamp phases.' },
      ]}
    />
    <text x="24" y="774" fontSize="16" fill={DIM}>§12 note: currents computed / MNA-solved — simulated, not bench-measured.</text>
  </Svg>
);

/* ---------------- L15: state machine (ard-p-traffic-state-machine) ---------------- */

/** One state box: three lamp dots (lit or dark), name, duration. */
const StateBox: React.FC<{ x: number; name: string; duration: string; color: string; lit: [boolean, boolean, boolean] }> = ({ x, name, duration, color, lit }) => {
  const dotColors = [ROSE, COPPER, GREEN];
  return (
    <g>
      <rect x={x} y="104" width="156" height="118" rx="10" fill={PANEL2} stroke={color} strokeWidth="2.5" />
      {dotColors.map((c, i) => (
        <circle key={i} cx={x + 39 + i * 39} cy="134" r="12" fill={lit[i] ? c : DARK} stroke={c} strokeWidth="2.5" />
      ))}
      <text x={x + 78} y="178" textAnchor="middle" fontSize="17" fontWeight="700" fill={color}>{name}</text>
      <text x={x + 78} y="204" textAnchor="middle" fontSize="16" fill={INK}>{duration}</text>
    </g>
  );
};

export const TrafficStateMachineProcess: React.FC = () => (
  <Svg title="ard-p-traffic-state-machine: the UK sequence as four states — green 5000 milliseconds go if clear, amber 2000 stop unless already across, red 5000 stop, red plus amber 2000 stop and prepare — summing to a 14,000 millisecond cycle, with the D13 heartbeat toggling every 500 milliseconds and no delay anywhere" h={764}>
    <Title>The UK sequence — a four-state machine</Title>
    <Arrow id="n-arr2" color={EMERALD} />
    {/* state boxes */}
    <StateBox x={24} name="GREEN" duration="5000 ms" color={GREEN} lit={[false, false, true]} />
    <StateBox x={204} name="AMBER" duration="2000 ms" color={COPPER} lit={[false, true, false]} />
    <StateBox x={384} name="RED" duration="5000 ms" color={ROSE} lit={[true, false, false]} />
    <StateBox x={564} name="RED+AMBER" duration="2000 ms" color={ROSE} lit={[true, true, false]} />
    {/* arrows between states */}
    {[180, 360, 540].map((x) => (
      <path key={x} d={`M${x} 163 H${x + 20}`} stroke={EMERALD} strokeWidth="3.5" markerEnd="url(#n-arr2)" />
    ))}
    {/* return arrow along the bottom */}
    <path d="M642 222 V268 H102 V228" fill="none" stroke={EMERALD} strokeWidth="3" markerEnd="url(#n-arr2)" />
    <text x="372" y="292" textAnchor="middle" fontSize="16" fill={EMERALD}>cycle repeats — the ring never stops</text>
    {/* Highway Code meanings */}
    <text x="24" y="338" fontSize="16" fontWeight="700" fill={GREEN}>GREEN — go if the way is clear</text>
    <text x="24" y="366" fontSize="16" fontWeight="700" fill={COPPER}>AMBER — stop at the stop line unless already across</text>
    <text x="24" y="394" fontSize="16" fontWeight="700" fill={ROSE}>RED — stop</text>
    <text x="24" y="422" fontSize="16" fontWeight="700" fill={ROSE}>RED AND AMBER — also stop: prepare, do not start until GREEN</text>
    <text x="24" y="450" fontSize="16" fill={DIM}>Meanings per The Highway Code (UK). Other countries differ — the US has no red+amber phase.</text>
    <FormulaPanel
      y={470}
      header="TIMING TRACE — COMPUTED FROM THE PHASE TABLE"
      lines={[
        { t: 'GREEN 0–5000 · AMBER 5000–7000 · RED 7000–12000 · RED+AMBER 12000–14000 ms', b: true },
        { t: 'Cycle = 5000 + 2000 + 5000 + 2000 = 14,000 ms = 14.0 s', b: true },
        { t: 'No delay() anywhere: loop() compares millis() with the phase duration.' },
        { t: 'Heartbeat on D13 toggles every 500 ms — 28 toggles per cycle, unbroken.' },
      ]}
    />
    <text x="24" y="730" fontSize="16" fill={DIM}>§12 note: timings computed from the sketch’s phase table — simulated, not bench-measured.</text>
  </Svg>
);
