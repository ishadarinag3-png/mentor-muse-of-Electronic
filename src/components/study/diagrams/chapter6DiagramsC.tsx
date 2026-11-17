import React from 'react';

/**
 * Chapter 6 original SVG diagrams — Lessons 4–5 (Kelvin sensing & CAT safety).
 * PROFESSIONAL SCHEMATIC STANDARD (Knight, 2026-11-17): Kelvin force/sense
 * separation drawn exactly as the lesson teaches, complete labels with the
 * lessons' own numbers only, formula panels with worked lines, chart rules
 * for the CAT hierarchy (every item named + one-line plain note, ratings
 * exactly as the lesson states them), §12 honesty notes, bench-panel
 * palette (panels #0B2016/#10291C, edge #1E4634, ink #E6F2EA, copper
 * #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399). Slate palette eliminated.
 * viewBox is 720 wide; label fonts >= 15.5 keep text readable on phones.
 */
const INK = '#E6F2EA';
const DIM = '#9DB8A8';
const SKY = '#38BDF8';
const COPPER = '#E8A15C';
const COPPER2 = '#CE7F3A';
const GREEN = '#4ADE80';
const EMERALD = '#34D399';
const ROSE = '#FB7185';
const PANEL = '#0B2016';
const PANEL2 = '#10291C';
const EDGE = '#1E4634';
const LINE = '#54755F';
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
    <rect x="24" y={y} width="672" height={44 + lines.length * 25} rx="10" fill={PANEL2} stroke={COPPER2} strokeWidth="2" />
    <text x="44" y={y + 27} fontSize="15" fontWeight="700" fill={COPPER}>{header}</text>
    {lines.map((l, i) => (
      <text key={i} x="44" y={y + 56 + i * 25} fontSize="16" fontWeight={l.b ? 700 : 400} fill={l.c ?? INK}>{l.t}</text>
    ))}
  </g>
);

const Dot: React.FC<{ cx: number; cy: number; color?: string }> = ({ cx, cy, color = COPPER }) => (
  <circle cx={cx} cy={cy} r="6.5" fill={color} stroke={DARK} strokeWidth="2" />
);

/* ---------------- Lesson 4: Kelvin (4-wire) sensing ---------------- */

export const KelvinSetupDiagram: React.FC = () => (
  <Svg title="Four-wire Kelvin measurement: force leads carry 1.000 amp outside, sense leads clip inside the force points to a voltmeter over 10 gigaohms and read 100.0 millivolts across the 0.100 ohm device alone" h={796}>
    <Arrow id="ch6c-if" color={COPPER} />
    <Title>Kelvin sensing: two wires push, two wires peek</Title>
    {/* instrument boxes */}
    <rect x="24" y="72" width="200" height="76" rx="10" fill={PANEL} stroke={COPPER2} strokeWidth="2.5" />
    <text x="124" y="102" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>FORCE SOURCE</text>
    <text x="124" y="128" textAnchor="middle" fontSize="15.5" fill={INK}>I_force = 1.000 A</text>
    <rect x="496" y="72" width="200" height="76" rx="10" fill={PANEL} stroke={EMERALD} strokeWidth="2.5" />
    <text x="596" y="102" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>SENSE VOLTMETER</text>
    <text x="596" y="128" textAnchor="middle" fontSize="15.5" fill={INK}>R_in &gt; 10 GΩ · I_sense ≈ 0</text>
    {/* DUT */}
    <rect x="290" y="212" width="140" height="60" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
    <text x="360" y="238" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>Rx = 0.100 Ω</text>
    <text x="360" y="260" textAnchor="middle" fontSize="15" fill={DIM}>device under test (DUT)</text>
    {/* force path: + top-left in, - bottom out and back */}
    <path d="M224 110 H256 V242 H290" fill="none" stroke={COPPER} strokeWidth="3.5" />
    <path d="M430 242 H464 V330 H124 V148" fill="none" stroke={COPPER} strokeWidth="3.5" />
    <path d="M228 110 H248" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#ch6c-if)" />
    <text x="24" y="176" fontSize="15.5" fontWeight="700" fill={COPPER}>FORCE + · carries 1.000 A</text>
    <text x="360" y="358" textAnchor="middle" fontSize="15.5" fill={COPPER}>FORCE − · carries it back — its lead drops are NOT sensed</text>
    {/* sense path: two wires to the TOP edge of the DUT, inside the force points */}
    <path d="M496 96 H452 V178 H318 V212" fill="none" stroke={GREEN} strokeWidth="3" />
    <path d="M496 132 H472 V192 H402 V212" fill="none" stroke={GREEN} strokeWidth="3" />
    <Dot cx={290} cy={242} />
    <Dot cx={430} cy={242} />
    <Dot cx={318} cy={212} color={GREEN} />
    <Dot cx={402} cy={212} color={GREEN} />
    <text x="306" y="168" textAnchor="end" fontSize="15" fontWeight="700" fill={GREEN}>S+ · TP1</text>
    <text x="414" y="182" fontSize="15" fontWeight="700" fill={GREEN}>S− · TP2</text>
    <text x="360" y="302" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>V_sense = 100.0 mV — across Rx alone, nothing else</text>
    {/* force vs sense panels */}
    <rect x="24" y="380" width="330" height="118" rx="10" fill={PANEL} stroke={COPPER2} strokeWidth="2" />
    <text x="44" y="410" fontSize="16" fontWeight="700" fill={COPPER}>FORCE LEADS — THE PUSHERS</text>
    <text x="44" y="438" fontSize="15.5" fill={INK}>carry the full 1.000 A test current</text>
    <text x="44" y="464" fontSize="15.5" fill={INK}>their own drops happen outside</text>
    <text x="44" y="488" fontSize="15" fill={DIM}>the sense points — never measured</text>
    <rect x="366" y="380" width="330" height="118" rx="10" fill={PANEL} stroke={EMERALD} strokeWidth="2" />
    <text x="386" y="410" fontSize="16" fontWeight="700" fill={GREEN}>SENSE LEADS — THE PEEKERS</text>
    <text x="386" y="438" fontSize="15.5" fill={INK}>at 100.0 mV into &gt; 10 GΩ: ≈ 10 pA</text>
    <text x="386" y="464" fontSize="15.5" fill={INK}>drop across sense leads ≈ 0 V</text>
    <text x="386" y="488" fontSize="15" fill={DIM}>so the reading is the DUT alone</text>
    <FormulaPanel
      y={514}
      header="FORMULA — KELVIN: Rx = V_sense / I_force (INDEPENDENT OF R_lead)"
      lines={[
        { t: 'This setup: Rx = 100.0 mV / 1.000 A = 0.1000 Ω — exact, 0.0 % lead error', b: true },
        { t: 'Model check: 0.050 Ω shunt, 0.35 Ω leads — 2-wire reads 0.750 Ω (+1400 %);', c: DIM },
        { t: 'the same part on Kelvin reads exactly 0.0500 Ω.' },
      ]}
    />
    <text x="24" y="708" fontSize="15.5" fill={ROSE}>DUT must be completely POWERED OFF — the meter supplies the test current.</text>
    <text x="24" y="736" fontSize="15.5" fill={DIM}>Kelvin clips: two insulated jaw halves per clip — force one side, sense the other.</text>
    <text x="24" y="764" fontSize="15.5" fill={DIM}>§12 note: sense drop is not literally zero — at ≈ 10 pA it is ≈ 0 nV (lesson).</text>
    <text x="24" y="790" fontSize="15.5" fill={DIM}>Force current 1.000 A / 100.0 mV is this diagram&apos;s caption scenario (lesson).</text>
  </Svg>
);

export const TwoWireErrorDiagram: React.FC = () => (
  <Svg title="Two-wire resistance measurement chain: 0.22 ohm lead plus 0.100 ohm resistor plus 0.22 ohm lead displays 0.540 ohm, a plus 440 percent error" h={668}>
    <Title>Two-wire ohms: the leads vote too</Title>
    <text x="360" y="84" textAnchor="middle" fontSize="15.5" fill={DIM}>one pair of leads carries the test current AND senses the voltage</text>
    {/* series chain */}
    <rect x="24" y="120" width="140" height="96" rx="10" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <text x="94" y="158" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>DMM Ω</text>
    <text x="94" y="184" textAnchor="middle" fontSize="15" fill={DIM}>source + sense</text>
    <text x="94" y="206" textAnchor="middle" fontSize="15" fill={DIM}>share the leads</text>
    <path d="M164 168 H206" stroke={INK} strokeWidth="3" />
    <rect x="206" y="146" width="104" height="44" fill={PANEL2} stroke={ROSE} strokeWidth="2.5" />
    <text x="258" y="174" textAnchor="middle" fontSize="15.5" fill={ROSE}>lead 0.22 Ω</text>
    <path d="M310 168 H344" stroke={INK} strokeWidth="3" />
    <rect x="344" y="140" width="120" height="56" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
    <text x="404" y="174" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>Rx 0.100 Ω</text>
    <path d="M464 168 H498" stroke={INK} strokeWidth="3" />
    <rect x="498" y="146" width="104" height="44" fill={PANEL2} stroke={ROSE} strokeWidth="2.5" />
    <text x="550" y="174" textAnchor="middle" fontSize="15.5" fill={ROSE}>lead 0.22 Ω</text>
    <path d="M602 168 H664 V252 H94 V216" fill="none" stroke={INK} strokeWidth="3" />
    <text x="380" y="240" textAnchor="middle" fontSize="15.5" fill={DIM}>return lead — the meter can only see the whole loop</text>
    {/* REL panel */}
    <rect x="24" y="272" width="672" height="92" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="44" y="302" fontSize="16" fontWeight="700" fill={COPPER}>WHY REL (ZEROING) ONLY HALF-FIXES IT</text>
    <text x="44" y="330" fontSize="15.5" fill={INK}>Shorted probes read 0.440 Ω; REL subtracts it — but contact resistance</text>
    <text x="44" y="354" fontSize="15.5" fill={DIM}>varies ±0.050 Ω with pressure and oxide → up to ±50 % error remains.</text>
    <FormulaPanel
      y={380}
      header="FORMULA — 2-WIRE: R_display = Rx + 2 × R_lead"
      lines={[
        { t: 'Worked: R_display = 0.100 + 2 × 0.22 = 0.540 Ω', b: true },
        { t: 'Error = (0.540 − 0.100) / 0.100 × 100 % = +440 % — completely unusable.', c: DIM },
        { t: 'Kelvin reading of the same part: 0.1000 Ω ± 0.01 % (worked example).' },
      ]}
    />
    <text x="24" y="580" fontSize="15.5" fill={DIM}>Lesson rule: lead error is severe whenever Rx &lt; 100 Ω — and fatal below 1 Ω.</text>
    <text x="24" y="608" fontSize="15.5" fill={GREEN}>For 0.1 % production calibration, 4-wire Kelvin sensing is required.</text>
    <text x="24" y="636" fontSize="15.5" fill={DIM}>§12 note: leads drawn as fixed 0.22 Ω — real contact resistance wanders; that</text>
    <text x="24" y="660" fontSize="15.5" fill={DIM}>wandering is exactly why subtracting it once (REL) cannot save the reading.</text>
  </Svg>
);

/* ---------------- Lesson 5: CAT ratings ---------------- */

export const CatChainDiagram: React.FC = () => (
  <Svg title="Measurement category chain: CAT IV origin 8000 volt transient, CAT III distribution 6000, CAT II receptacles 4000, CAT I electronics 1500, all for a 600 volt rating, with the 480 volt service entrance worked example" h={716}>
    <Arrow id="ch6c-down" color={DIM} />
    <Title>Danger lives upstream: the CAT category chain</Title>
    {[
      { y: 70, t: 'CAT IV · ORIGIN OF INSTALLATION', s: 'utility connection, service entrance, overhead lines', v: '8,000 V', c: ROSE },
      { y: 158, t: 'CAT III · DISTRIBUTION', s: 'panels, breakers, fixed wiring, industrial motors', v: '6,000 V', c: COPPER },
      { y: 246, t: 'CAT II · RECEPTACLE OUTLETS', s: 'wall sockets and the appliances plugged into them', v: '4,000 V', c: SKY },
      { y: 334, t: 'CAT I · ELECTRONICS', s: 'protected low-energy circuits, signal-level work', v: '1,500 V', c: GREEN },
    ].map((r, i) => (
      <g key={i}>
        <rect x={86 + i * 22} y={r.y} width={520 - i * 44} height="72" rx="10" fill={PANEL} stroke={r.c} strokeWidth="2.5" />
        <text x="360" y={r.y + 30} textAnchor="middle" fontSize="16.5" fontWeight="700" fill={r.c}>{r.t}</text>
        <text x="360" y={r.y + 56} textAnchor="middle" fontSize="15" fill={INK}>{r.s}</text>
        <text x="630" y={r.y + 44} fontSize="16" fontWeight="700" fill={r.c}>{r.v}</text>
      </g>
    ))}
    <path d="M52 101 V365" stroke={DIM} strokeWidth="2.5" markerEnd="url(#ch6c-down)" />
    <text x="64" y="236" fontSize="15" fill={DIM} transform="rotate(-90 64 236)" textAnchor="middle">fault energy ↓</text>
    <text x="360" y="438" textAnchor="middle" fontSize="15.5" fill={DIM}>Right-hand values: transient withstand at a 600 V rating (IEC 61010).</text>
    <FormulaPanel
      y={452}
      header="WORKED EXAMPLE — 480 V 3-PHASE SERVICE ENTRANCE: WHICH METER?"
      lines={[
        { t: 'Meter A: CAT II 600 V, 250 V glass fuse → tested to 4,000 V only ✗', c: ROSE },
        { t: 'Meter B: CAT IV 600 V / CAT III 1000 V, HRC fuse 1000 V · 20 kA ✓', b: true },
        { t: 'Service entrance is CAT IV ground — Meter B is MANDATORY, with PPE.' },
      ]}
    />
    <text x="24" y="628" fontSize="15.5" fill={GREEN}>A higher-CAT meter may always work downstream — never the reverse.</text>
    <text x="24" y="656" fontSize="15.5" fill={DIM}>Hierarchy (model): CAT IV 1000 V withstands 12,000 V — the top of the chain.</text>
    <text x="24" y="684" fontSize="15.5" fill={DIM}>HRC fuses: silica sand melts to glass and quenches 10,000–20,000 A arcs.</text>
    <text x="24" y="710" fontSize="15.5" fill={DIM}>CAT I 1,500 V is the value in the lesson&apos;s own category diagram.</text>
  </Svg>
);

export const SurgeJourneyDiagram: React.FC = () => (
  <Svg title="A surge journey: lightning couples a 6 to 10 kilovolt spike onto the grid, it propagates along the wiring, arrives at the probes on top of the mains, and is survived only if clearances and the HRC fuse hold" h={520}>
    <Arrow id="ch6c-surge" color={GREEN} />
    <Title>A surge&apos;s journey toward your meter</Title>
    {[
      { t: '1 · LIGHTNING', l1: 'Strike or a big', l2: 'load switching', c: ROSE },
      { t: '2 · PROPAGATES', l1: 'Travels along', l2: 'the wiring', c: COPPER },
      { t: '3 · ARRIVES', l1: 'Hits your probes', l2: 'riding the mains', c: SKY },
      { t: '4 · SURVIVED IF…', l1: 'Clearances + HRC', l2: 'fuse hold firm', c: GREEN },
    ].map((b, i) => (
      <g key={i}>
        <rect x={22 + i * 174} y="80" width="156" height="130" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2.5" />
        <text x={22 + i * 174 + 78} y="114" textAnchor="middle" fontSize="16" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={22 + i * 174 + 78} y="152" textAnchor="middle" fontSize="15.5" fill={INK}>{b.l1}</text>
        <text x={22 + i * 174 + 78} y="176" textAnchor="middle" fontSize="15.5" fill={INK}>{b.l2}</text>
      </g>
    ))}
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${182 + i * 174} 145 H${192 + i * 174}`} stroke={GREEN} strokeWidth="4" markerEnd="url(#ch6c-surge)" />
    ))}
    <rect x="24" y="242" width="672" height="84" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="360" y="276" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={INK}>Spike size (lesson): 6,000 V to 10,000 V coupled onto the grid.</text>
    <text x="360" y="304" textAnchor="middle" fontSize="16" fill={DIM}>Its field ionises the air gap — a plasma arc can follow it inside the meter.</text>
    <text x="360" y="366" textAnchor="middle" fontSize="16" fill={COPPER}>Match the meter&apos;s category to the worst surge that can REACH it.</text>
    <text x="24" y="412" fontSize="15.5" fill={DIM}>HRC ceramic fuse: sand melts into non-conductive glass, quenching the arc;</text>
    <text x="24" y="440" fontSize="15.5" fill={DIM}>a 250 V glass fuse (35 A class) shatters instead — never substitute one.</text>
    <text x="24" y="468" fontSize="15.5" fill={DIM}>Fault energy at CAT IV: I_fault = V_line / Z_grid can exceed 10,000 A.</text>
    <text x="24" y="496" fontSize="15.5" fill={DIM}>One-hand rule and PPE protect the person; the CAT rating protects the meter.</text>
  </Svg>
);
