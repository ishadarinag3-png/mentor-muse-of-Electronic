import React from 'react';

/**
 * Arduino diagrams P — Lesson 17 (Obstacle-Avoiding Robot: L298N wiring
 * + the scan–decide loop). Bench palette and helpers copied from
 * arduinoDiagramsK.tsx: panels #0B2016/#10291C, edge #1E4634, ink
 * #E6F2EA, copper #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399.
 * viewBox 720 wide, fonts >= 16, values ONLY from the brief (pack 6 V
 * to the L298N only; Uno on separate USB power; logic 5 V from the Uno
 * with the regulator jumper REMOVED; common grounds; ENA D5, IN1 D2,
 * IN2 D3, IN3 D4, IN4 D12, ENB D6; servo D9; Trig D10, Echo D11; bridge
 * drop 1.80 V typ at 1 A, motor floor 4.2 V; TT model TYPICAL: running
 * 140.000 mA per motor / battery 280.000 mA, stalled 700.000 mA per
 * channel < 2 A DC, battery 1.400 A, stall heat ≈ 1.26 W per channel;
 * logic budget ≈ 315 mA typical, ≈ 715 mA worst from a ≥ 1 A bank;
 * scan 160° left / 20° right / 90° centre; threshold 25 cm; pivot
 * 600 ms), §12 honesty note at the bottom. Registry IDs:
 * ard-d-robot-l298n-wiring, ard-p-robot-scan-decide.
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

/* ---------------- L17: Robot L298N wiring (ard-d-robot-l298n-wiring) ---------------- */

export const RobotL298nWiringDiagram: React.FC = () => (
  <Svg title="ard-d-robot-l298n-wiring: a 4xAA 6 volt pack feeding the L298N motor supply only, the Uno on separate USB power from a power bank of at least 1 amp, module logic 5 volts from the Uno with the regulator jumper removed, control pins ENA D5 IN1 D2 IN2 D3 IN3 D4 IN4 D12 ENB D6, servo on D9 carrying the HC-SR04 with Trig D10 and Echo D11, and a common ground star" h={856}>
    <Title>Robot wiring — two power domains, one ground</Title>
    <Arrow id="p-arr" />
    {/* Battery pack */}
    <rect x="24" y="76" width="196" height="118" rx="10" fill={PANEL2} stroke={ROSE} strokeWidth="2.5" />
    <text x="122" y="106" textAnchor="middle" fontSize="17" fontWeight="700" fill={ROSE}>4×AA PACK · 6 V</text>
    <text x="122" y="132" textAnchor="middle" fontSize="16" fill={INK}>+ → L298N VS only</text>
    <text x="122" y="156" textAnchor="middle" fontSize="16" fill={DIM}>− → ground star</text>
    <text x="122" y="180" textAnchor="middle" fontSize="16" fontWeight="700" fill={ROSE}>NEVER via the Uno</text>
    {/* Pack to L298N VS */}
    <line x1="220" y1="110" x2="276" y2="110" stroke={ROSE} strokeWidth="3.5" markerEnd="url(#p-arr)" />
    <text x="248" y="96" textAnchor="middle" fontSize="16" fontWeight="700" fill={ROSE}>VS</text>
    {/* L298N module */}
    <rect x="280" y="76" width="232" height="172" rx="10" fill={PANEL} stroke={COPPER} strokeWidth="2.5" />
    <text x="396" y="104" textAnchor="middle" fontSize="17" fontWeight="700" fill={COPPER}>L298N MODULE</text>
    <text x="396" y="128" textAnchor="middle" fontSize="16" fill={DIM}>L298 under heatsink · M7 diodes</text>
    <text x="396" y="154" textAnchor="middle" fontSize="16" fill={INK}>VS in · OUT1–OUT4 to motors</text>
    <text x="396" y="180" textAnchor="middle" fontSize="16" fill={INK}>Logic 5 V ← Uno 5 V pin</text>
    <text x="396" y="208" textAnchor="middle" fontSize="17" fontWeight="700" fill={ROSE}>REGULATOR JUMPER REMOVED</text>
    <text x="396" y="232" textAnchor="middle" fontSize="16" fill={DIM}>6 V in is too low for the 78M05</text>
    {/* Motors */}
    <rect x="540" y="76" width="156" height="72" rx="10" fill={PANEL2} stroke={GREEN} strokeWidth="2.5" />
    <text x="618" y="104" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>LEFT TT MOTOR</text>
    <text x="618" y="128" textAnchor="middle" fontSize="16" fill={DIM}>OUT1 / OUT2</text>
    <rect x="540" y="164" width="156" height="72" rx="10" fill={PANEL2} stroke={EMERALD} strokeWidth="2.5" />
    <text x="618" y="192" textAnchor="middle" fontSize="16" fontWeight="700" fill={EMERALD}>RIGHT TT MOTOR</text>
    <text x="618" y="216" textAnchor="middle" fontSize="16" fill={DIM}>OUT3 / OUT4</text>
    <line x1="512" y1="112" x2="536" y2="112" stroke={WIRE} strokeWidth="3.5" />
    <line x1="512" y1="200" x2="536" y2="200" stroke={WIRE} strokeWidth="3.5" />
    {/* Uno */}
    <rect x="24" y="286" width="220" height="150" rx="10" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <text x="134" y="314" textAnchor="middle" fontSize="17" fontWeight="700" fill={SKY}>UNO — OWN USB POWER</text>
    <text x="134" y="340" textAnchor="middle" fontSize="16" fill={DIM}>USB power bank ≥ 1 A</text>
    <text x="134" y="366" textAnchor="middle" fontSize="16" fill={INK}>5 V → module logic, servo,</text>
    <text x="134" y="390" textAnchor="middle" fontSize="16" fill={INK}>HC-SR04 Vcc (15 mA rail)</text>
    <text x="134" y="416" textAnchor="middle" fontSize="16" fill={DIM}>GND → ground star</text>
    {/* Uno 5V up to module logic */}
    <line x1="244" y1="330" x2="396" y2="330" stroke={WIRE} strokeWidth="3" />
    <line x1="396" y1="248" x2="396" y2="330" stroke={WIRE} strokeWidth="3" />
    <text x="320" y="318" textAnchor="middle" fontSize="16" fill={DIM}>5 V logic feed</text>
    {/* Servo + sensor */}
    <rect x="300" y="286" width="252" height="150" rx="10" fill={PANEL2} stroke={VIOLET} strokeWidth="2.5" />
    <text x="426" y="314" textAnchor="middle" fontSize="17" fontWeight="700" fill={VIOLET}>SG90 SERVO · D9</text>
    <text x="426" y="340" textAnchor="middle" fontSize="16" fill={DIM}>90° centre · 160° left · 20° right</text>
    <text x="426" y="366" textAnchor="middle" fontSize="16" fill={INK}>HC-SR04 rides on the horn</text>
    <text x="426" y="390" textAnchor="middle" fontSize="16" fill={INK}>Trig D10 · Echo D11</text>
    <text x="426" y="416" textAnchor="middle" fontSize="16" fill={DIM}>servo wires: brown GND · red 5 V · orange D9</text>
    <line x1="244" y1="390" x2="296" y2="390" stroke={WIRE} strokeWidth="3" />
    {/* Control bus panel */}
    <rect x="24" y="462" width="672" height="58" rx="10" fill={DARK} stroke={LINE} strokeWidth="2" />
    <text x="44" y="490" fontSize="16" fontWeight="700" fill={COPPER}>CONTROL — signals only, never power:</text>
    <text x="44" y="512" fontSize="16" fill={INK}>ENA D5 · IN1 D2 · IN2 D3 · IN3 D4 · IN4 D12 · ENB D6 &nbsp;(enables on D5/D6 — clear of the servo Timer1 shadow)</text>
    {/* Common ground star */}
    <line x1="60" y1="556" x2="660" y2="556" stroke={INK} strokeWidth="3.5" />
    <circle cx="360" cy="556" r="6" fill={INK} />
    <Gnd x={360} y={556} />
    <text x="24" y="610" fontSize="16" fontWeight="700" fill={INK}>COMMON-GROUND STAR — pack − · L298N GND · Uno GND · servo / sensor GND: one shared reference.</text>
    <FormulaPanel
      y={628}
      header="COMPUTED NUMBERS — CIRCUIT-TEST GATE (TT MODEL: TYPICAL FIGURES)"
      lines={[
        { t: 'Motor voltage floor: V = 6 V − 1.80 V bridge drop (typ at 1 A) = 4.2 V', b: true },
        { t: 'Running: 4.2 V / 30 Ω = 140.000 mA per motor · battery 280.000 mA' },
        { t: 'Stalled: 4.2 V / 6 Ω = 700.000 mA per channel < 2 A DC rating ✓ · battery 1.400 A', b: true },
        { t: 'Stall heat ≈ 1.8 V × 0.7 A ≈ 1.26 W per channel — heatsink fitted, keep stalls short.' },
        { t: 'Logic budget from the ≥ 1 A bank: ≈ 315 mA typical · ≈ 715 mA servo-stall worst ✓' },
      ]}
    />
    <text x="24" y="830" fontSize="16" fill={DIM}>§12 note: currents and voltages are MNA-computed on the TYPICAL TT model — simulated, not bench-measured.</text>
  </Svg>
);

/* ---------------- L17: Scan–decide loop (ard-p-robot-scan-decide) ---------------- */

const FlowBox: React.FC<{ y: number; title: string; sub: string; color: string }> = ({ y, title, sub, color }) => (
  <g>
    <rect x="170" y={y} width="380" height="58" rx="10" fill={PANEL} stroke={color} strokeWidth="2.5" />
    <text x="360" y={y + 26} textAnchor="middle" fontSize="17" fontWeight="700" fill={color}>{title}</text>
    <text x="360" y={y + 48} textAnchor="middle" fontSize="16" fill={DIM}>{sub}</text>
  </g>
);

export const RobotScanDecideProcess: React.FC = () => (
  <Svg title="ard-p-robot-scan-decide: the robot loop — drive forward at PWM 200 while ahead is more than 25 centimetres, otherwise stop, look left at 160 degrees and right at 20 degrees, recentre at 90, and pivot 600 milliseconds toward the larger distance; a sensor timeout honestly means 400 centimetres, nothing in range" h={880}>
    <Title>Scan, decide, pivot — the robot&apos;s one loop</Title>
    <Arrow id="p-arr2" />
    <FlowBox y={72} title="DRIVE FORWARD" sub="both motors · drive PWM 200 · Serial prints “Ahead: N cm”" color={GREEN} />
    <line x1="360" y1="130" x2="360" y2="146" stroke={WIRE} strokeWidth="3" markerEnd="url(#p-arr2)" />
    <FlowBox y={150} title="MEASURE AHEAD" sub="HC-SR04 ping · servo centred at 90°" color={SKY} />
    <line x1="360" y1="208" x2="360" y2="224" stroke={WIRE} strokeWidth="3" markerEnd="url(#p-arr2)" />
    {/* Decision */}
    <rect x="170" y="228" width="380" height="58" rx="10" fill={PANEL2} stroke={ROSE} strokeWidth="2.5" />
    <text x="360" y="254" textAnchor="middle" fontSize="17" fontWeight="700" fill={ROSE}>AHEAD &gt; 25 cm?</text>
    <text x="360" y="276" textAnchor="middle" fontSize="16" fill={DIM}>the obstacle threshold of sketch S21</text>
    <text x="566" y="252" fontSize="16" fontWeight="700" fill={GREEN}>YES → keep driving (loop)</text>
    <path d="M550 244 H640 V100 H554" fill="none" stroke={GREEN} strokeWidth="2.5" markerEnd="url(#p-arr2)" />
    <text x="566" y="310" fontSize="16" fontWeight="700" fill={ROSE}>NO ↓ stop and scan</text>
    <line x1="360" y1="286" x2="360" y2="302" stroke={WIRE} strokeWidth="3" markerEnd="url(#p-arr2)" />
    <FlowBox y={306} title="STOP" sub="both IN pairs LOW · robot still, sensor thinks" color={COPPER} />
    <line x1="360" y1="364" x2="360" y2="380" stroke={WIRE} strokeWidth="3" markerEnd="url(#p-arr2)" />
    <FlowBox y={384} title="LOOK LEFT — 160°" sub="servo swings left · measure left distance" color={VIOLET} />
    <line x1="360" y1="442" x2="360" y2="458" stroke={WIRE} strokeWidth="3" markerEnd="url(#p-arr2)" />
    <FlowBox y={462} title="LOOK RIGHT — 20°" sub="measure right distance · re-centre at 90°" color={VIOLET} />
    <line x1="360" y1="520" x2="360" y2="536" stroke={WIRE} strokeWidth="3" markerEnd="url(#p-arr2)" />
    <FlowBox y={540} title="PIVOT 600 ms" sub="toward the LARGER of left / right — then drive on" color={EMERALD} />
    <path d="M170 569 H84 V100 H166" fill="none" stroke={EMERALD} strokeWidth="2.5" markerEnd="url(#p-arr2)" />
    <text x="44" y="330" fontSize="16" fill={DIM}>back to</text>
    <text x="44" y="352" fontSize="16" fill={DIM}>DRIVE</text>
    <FormulaPanel
      y={626}
      header="THE DECISION NUMBERS"
      lines={[
        { t: 'Threshold 25 cm · scan angles 160° left / 20° right / 90° centre · pivot 600 ms', b: true },
        { t: 'Echo check: 580 µs / 58 = 10 cm → under threshold → stop and scan.' },
        { t: 'Timeout: pulseIn returns 0 after 30000 µs → sketch maps it to 400 cm = nothing in range.', b: true },
        { t: '600 ms is a starting value — tune it on your own chassis, floor and battery state.' },
      ]}
    />
    <text x="24" y="848" fontSize="16" fill={DIM}>§12 note: behaviour traced from the compiled sketch and computed echoes — simulated, not bench-measured.</text>
  </Svg>
);
