import React from 'react';

/**
 * Arduino diagrams H — Lesson 9 (PWM waveforms + RGB LED wiring). Bench
 * palette and helpers copied from arduinoDiagramsE.tsx: panels
 * #0B2016/#10291C, edge #1E4634, ink #E6F2EA, copper #E8A15C/#CE7F3A,
 * PCB green #4ADE80/#34D399. viewBox 720 wide, fonts >= 16, values ONLY
 * from the brief (period 2.04 ms at ~490 Hz; duty 0/25.1/50.2/100 % →
 * Vavg 0/1.25/2.51/5.00 V; on-currents 13.6 / 8.2 / 8.2 mA model, white
 * total ≈ 30 mA over 3 pins), §12 honesty note at the bottom.
 * Registry IDs: ard-p-pwm-waveforms, ard-d-rgb-wiring.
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

/* ---------------- L9: PWM waveforms (ard-p-pwm-waveforms) ---------------- */

/** One PWM row: label, two periods of waveform, duty / Vavg / Iavg stats. */
const PwmRow: React.FC<{ y: number; value: string; duty: string; vavg: string; iavg: string; path: string; color: string }> = ({ y, value, duty, vavg, iavg, path, color }) => (
  <g>
    <text x="118" y={y + 6} textAnchor="end" fontSize="17" fontWeight="700" fill={color}>{value}</text>
    <line x1="128" y1={y + 22} x2="400" y2={y + 22} stroke={LINE} strokeWidth="1.5" strokeDasharray="4 5" />
    <path d={path} fill="none" stroke={color} strokeWidth="3.5" />
    <text x="420" y={y + 6} fontSize="16" fill={INK}>
      duty {duty} · Vavg {vavg}
    </text>
    <text x="420" y={y + 30} fontSize="16" fill={DIM}>Iavg (red) {iavg}</text>
  </g>
);

export const PwmWaveformsProcess: React.FC = () => (
  <Svg title="ard-p-pwm-waveforms: four PWM waveforms for analogWrite values 0, 64, 128 and 255 with duty cycles 0, 25.1, 50.2 and 100 percent and average voltages 0, 1.25, 2.51 and 5.00 volts; period 2.04 milliseconds at about 490 hertz" h={716}>
    <Title>PWM waveforms — same period, different ON fraction</Title>
    {/* period bracket over first row's two periods: each period = 136 px */}
    <line x1="128" y1="76" x2="264" y2="76" stroke={COPPER} strokeWidth="2" />
    <line x1="128" y1="70" x2="128" y2="82" stroke={COPPER} strokeWidth="2" />
    <line x1="264" y1="70" x2="264" y2="82" stroke={COPPER} strokeWidth="2" />
    <text x="280" y="82" fontSize="16" fill={COPPER}>one period = 2.04 ms at ~490 Hz</text>
    <PwmRow y={110} value="0" duty="0 %" vavg="0.00 V" iavg="0 mA" color={DIM} path="M128 132 H400" />
    <PwmRow
      y={196}
      value="64"
      duty="25.1 %"
      vavg="1.25 V"
      iavg="3.42 mA"
      color={SKY}
      path="M128 218 V196 H162 V218 H264 V196 H298 V218 H400"
    />
    <PwmRow
      y={282}
      value="128"
      duty="50.2 %"
      vavg="2.51 V"
      iavg="6.85 mA"
      color={GREEN}
      path="M128 304 V282 H196 V304 H264 V282 H332 V304 H400"
    />
    <text x="420" y="330" fontSize="16" fill={DIM}>on-time at 128 = 1.02 ms of each 2.04 ms</text>
    <PwmRow y={368} value="255" duty="100 %" vavg="5.00 V" iavg="13.64 mA" color={COPPER} path="M128 368 H400" />
    <text x="128" y="428" fontSize="16" fill={DIM}>The pin is only ever fully ON (5 V) or fully OFF (0 V) — PWM never makes 2.5 V.</text>
    <FormulaPanel
      y={452}
      header="DUTY = VALUE ÷ 255 — AVERAGE FOLLOWS THE FRACTION (RED LED)"
      lines={[
        { t: 'value 64 → duty 25.1 % → Vavg 1.25 V → Iavg 3.42 mA', b: true },
        { t: 'value 128 → duty 50.2 % → Vavg 2.51 V → Iavg 6.85 mA' },
        { t: 'value 192 → duty 75.3 % → Vavg 3.76 V → Iavg 10.27 mA · 255 → 100 % → 13.64 mA' },
        { t: 'Fade sketch: 52 steps × 30 ms = 1560 ms up · 3120 ms for the full up-down cycle.' },
      ]}
    />
    <text x="24" y="656" fontSize="16" fill={INK}>PWM pins on the Uno: 3, 5, 6, 9, 10, 11 (~490 Hz; pins 5 and 6 run at ~980 Hz).</text>
    <text x="24" y="690" fontSize="16" fill={DIM}>§12 note: duties, averages and currents are computed — simulated, not bench-measured.</text>
  </Svg>
);

/* ---------------- L9: RGB wiring (ard-d-rgb-wiring) ---------------- */

/** One colour branch: pin -> own 220 Ω resistor -> one anode of the RGB package. */
const RgbBranch: React.FC<{ y: number; pin: string; label: string; color: string }> = ({ y, pin, label, color }) => (
  <g>
    <text x="196" y={y + 6} textAnchor="end" fontSize="17" fontWeight="700" fill={color}>{pin}</text>
    <line x1="206" y1={y} x2="252" y2={y} stroke={WIRE} strokeWidth="3.5" />
    <rect x="252" y={y - 20} width="84" height="40" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="294" y={y - 30} textAnchor="middle" fontSize="16" fill={DIM}>220 Ω</text>
    <line x1="336" y1={y} x2="452" y2={y} stroke={WIRE} strokeWidth="3.5" />
    <text x="394" y={y + 28} textAnchor="middle" fontSize="16" fill={color}>{label}</text>
  </g>
);

export const RgbWiringDiagram: React.FC = () => (
  <Svg title="ard-d-rgb-wiring: an RGB LED with its red, green and blue anodes each fed through its own 220 ohm resistor from pins D9, D10 and D11, and its common cathode to GND; model on-currents 13.6, 8.2 and 8.2 milliamps, white total about 30 milliamps across three pins" h={760}>
    <Title>RGB wiring — three anodes, one common cathode</Title>
    <Arrow id="h-arr" color={COPPER} />
    {/* Uno block */}
    <rect x="24" y="100" width="130" height="240" rx="10" fill={PANEL} stroke={COPPER} strokeWidth="2.5" />
    <text x="89" y="130" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>UNO</text>
    <text x="89" y="212" textAnchor="middle" fontSize="16" fill={DIM}>D9 · D10 · D11</text>
    <text x="89" y="238" textAnchor="middle" fontSize="16" fill={DIM}>all PWM pins</text>
    <text x="89" y="290" textAnchor="middle" fontSize="16" fill={DIM}>one pin,</text>
    <text x="89" y="314" textAnchor="middle" fontSize="16" fill={DIM}>one resistor</text>
    <RgbBranch y={140} pin="D9" label="R anode" color={ROSE} />
    <RgbBranch y={220} pin="D10" label="G anode" color={GREEN} />
    <RgbBranch y={300} pin="D11" label="B anode" color={SKY} />
    {/* RGB package */}
    <rect x="452" y="104" width="150" height="232" rx="12" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
    <text x="527" y="134" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>RGB LED</text>
    <text x="527" y="158" textAnchor="middle" fontSize="16" fill={DIM}>one package,</text>
    <text x="527" y="182" textAnchor="middle" fontSize="16" fill={DIM}>three dies</text>
    <circle cx="492" cy="222" r="13" fill={DARK} stroke={ROSE} strokeWidth="2.5" />
    <circle cx="527" cy="222" r="13" fill={DARK} stroke={GREEN} strokeWidth="2.5" />
    <circle cx="562" cy="222" r="13" fill={DARK} stroke={SKY} strokeWidth="2.5" />
    <text x="527" y="272" textAnchor="middle" fontSize="16" fill={DIM}>common cathode</text>
    <text x="527" y="296" textAnchor="middle" fontSize="16" fill={DIM}>(longest leg)</text>
    {/* cathode to GND */}
    <line x1="527" y1="336" x2="527" y2="392" stroke={WIRE} strokeWidth="3.5" />
    <Gnd x={527} y={392} />
    <text x="551" y="404" fontSize="16" fontWeight="700" fill={INK}>GND</text>
    <text x="360" y="452" textAnchor="middle" fontSize="16" fill={INK}>Mixing colour = setting three PWM duties — one per branch, each with its OWN resistor.</text>
    <FormulaPanel
      y={478}
      header="ON-CURRENTS (MODEL) — WHITE IS THE WORST CASE"
      lines={[
        { t: 'Red: (5 − 2.0) ÷ 220 ≈ 13.6 mA · Green: ≈ 8.2 mA · Blue: ≈ 8.2 mA', b: true },
        { t: 'Green/blue use Vf = 3.2 V, the middle of the typical 3.0–3.4 V range.' },
        { t: 'White (all three full on): total ≈ 30.0 mA spread over 3 pins — each pin < 20 mA ✓' },
        { t: 'Across the whole Vf range the white total runs 28.2–31.8 mA — still safe per pin.' },
      ]}
    />
    <text x="24" y="694" fontSize="16" fill={DIM}>Never share one resistor between the three anodes: the dies have different Vf values.</text>
    <text x="24" y="730" fontSize="16" fill={DIM}>§12 note: currents computed from model Vf values — simulated, not bench-measured.</text>
  </Svg>
);
