import React from 'react';

/**
 * Syllabus Folder 04 (Analog Electronics) —
 * original SVG diagrams for the folder's two syllabus-only lessons, drawn to the
 * same professional standard as syllabusDiagramsF09 / F01F02: proper
 * symbols, complete labels with ONLY each lesson's own values, formula
 * panels with the lesson's numbers substituted, in-diagram titles, and
 * the bench-panel palette (#0B2016/#10291C panels, #1E4634 edge, #E6F2EA
 * ink, copper #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399, sky #38BDF8,
 * wire #B9D6C6). viewBox is 720 wide; label fonts >= 15 keep text
 * readable on phones.
 */
const INK = '#E6F2EA';
const DIM = '#9DB8A8';
const SKY = '#38BDF8';
const COPPER = '#E8A15C';
const COPPER2 = '#CE7F3A';
const GREEN = '#4ADE80';
const EMERALD = '#34D399';
const PANEL = '#0B2016';
const PANEL2 = '#10291C';
const EDGE = '#1E4634';
const LINE = '#54755F';
const WIRE = '#B9D6C6';
const DARK = '#071410';
const RED = '#F87171';

const Svg: React.FC<{ title: string; h?: number; children: React.ReactNode }> = ({ title, h = 560, children }) => (
  <svg viewBox={`0 0 720 ${h}`} className="w-full h-auto" role="img" aria-label={title}>
    <title>{title}</title>
    {children}
  </svg>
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

const Ground: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g stroke={WIRE} strokeWidth="3">
    <path d={`M${x} ${y} V${y + 12}`} />
    <path d={`M${x - 16} ${y + 12} H${x + 16} M${x - 10} ${y + 20} H${x + 10} M${x - 4} ${y + 28} H${x + 4}`} />
  </g>
);

/** IEC resistor on a vertical wire at x, centred on cy. */
const ResistorV: React.FC<{ x: number; cy: number; h?: number }> = ({ x, cy, h = 80 }) => (
  <rect x={x - 15} y={cy - h / 2} width="30" height={h} fill={PANEL2} stroke={INK} strokeWidth="2.5" />
);

/** IEC resistor on a horizontal wire at y, centred on cx. */
const ResistorH: React.FC<{ cx: number; y: number; w?: number }> = ({ cx, y, w = 80 }) => (
  <rect x={cx - w / 2} y={y - 15} width={w} height="30" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
);

/** Battery cell pair (long plate = +, short thick plate = −), vertical. */
const BatteryV: React.FC<{ x: number; yTop: number; yBot: number }> = ({ x, yTop, yBot }) => {
  const mid = (yTop + yBot) / 2;
  return (
    <g stroke={INK} fill="none">
      <path d={`M${x} ${yTop} V${mid - 8}`} stroke={WIRE} strokeWidth="3" />
      <path d={`M${x - 34} ${mid - 8} H${x + 34}`} strokeWidth="3.5" />
      <path d={`M${x - 16} ${mid + 10} H${x + 16}`} strokeWidth="7" />
      <path d={`M${x} ${mid + 10} V${yBot}`} stroke={WIRE} strokeWidth="3" />
    </g>
  );
};

/* ============ Folder 04: MOSFET low-side switch, primary ============ */

export const MosfetSwitchDiagram: React.FC = () => (
  <Svg title="Low-side N-channel MOSFET switch: 12 volt rail, motor load with 1N4007 flyback diode across it, IRLZ44N drain to the load and source to ground, gate driven from a microcontroller through 100 ohms with a 10 kilo-ohm pull-down to ground" h={744}>
    <Title>Low-side MOSFET switch: a voltage opens the floodgate</Title>
    <text x="24" y="82" fontSize="16" fontWeight="700" fill={COPPER}>+12 V</text>
    <text x="86" y="82" fontSize="15" fill={DIM}>load supply rail</text>
    <path d="M120 100 H560" stroke={COPPER} strokeWidth="3.5" />
    {/* load branch */}
    <path d="M300 100 V132 M300 188 V252" stroke={WIRE} strokeWidth="3" fill="none" />
    <rect x="246" y="132" width="108" height="56" rx="8" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="300" y="156" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK}>12 V LOAD</text>
    <text x="300" y="178" textAnchor="middle" fontSize="15" fill={DIM}>motor / lamp</text>
    {/* flyback diode branch */}
    <path d="M470 100 V142 M470 182 V252 H300" stroke={WIRE} strokeWidth="3" fill="none" />
    <path d="M456 146 H484" stroke={INK} strokeWidth="3.5" />
    <polygon points="456,180 484,180 470,148" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
    <text x="496" y="140" fontSize="15.5" fontWeight="700" fill={INK}>1N4007 flyback diode</text>
    <text x="496" y="164" fontSize="15" fill={DIM}>cathode (stripe) to +12 V</text>
    <text x="496" y="188" fontSize="15" fill={DIM}>anode to Drain — catches the</text>
    <text x="496" y="212" fontSize="15" fill={DIM}>inductive kick at switch-off</text>
    {/* drain node + MOSFET glyph */}
    <Dot cx={300} cy={252} />
    <text x="316" y="246" fontSize="15.5" fontWeight="700" fill={SKY}>Drain</text>
    <path d="M300 252 V284" stroke={WIRE} strokeWidth="3" />
    <path d="M288 284 V340" stroke={INK} strokeWidth="3.5" />
    <path d="M302 288 V336" stroke={INK} strokeWidth="3.5" />
    <path d="M288 332 H300 V364" stroke={WIRE} strokeWidth="3" fill="none" />
    <polygon points="291,326 291,338 281,332" fill={INK} />
    <text x="284" y="366" textAnchor="end" fontSize="15.5" fontWeight="700" fill={SKY}>Source</text>
    <Ground x={300} y={364} />
    <text x="276" y="306" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>IRLZ44N</text>
    <text x="276" y="330" textAnchor="end" fontSize="15" fill={DIM}>N-channel MOSFET</text>
    {/* gate network */}
    <path d="M302 312 H352" stroke={WIRE} strokeWidth="3" />
    <Dot cx={365} cy={312} />
    <path d="M352 312 H378 M448 312 H486" stroke={WIRE} strokeWidth="3" fill="none" />
    <ResistorH cx={413} y={312} w={70} />
    <text x="380" y="282" fontSize="15" fontWeight="700" fill={INK}>100 Ω gate resistor</text>
    <text x="330" y="290" fontSize="15.5" fontWeight="700" fill={SKY}>Gate</text>
    {/* pull-down */}
    <path d="M365 312 V352 M365 428 V448" stroke={WIRE} strokeWidth="3" fill="none" />
    <ResistorV x={365} cy={390} h={76} />
    <Ground x={365} y={448} />
    <text x="386" y="382" fontSize="15.5" fontWeight="700" fill={INK}>10 kΩ pull-down</text>
    <text x="386" y="406" fontSize="15" fill={DIM}>gate never floats — a floating</text>
    <text x="386" y="430" fontSize="15" fill={DIM}>gate picks up noise and half-turns on</text>
    {/* MCU box */}
    <rect x="486" y="288" width="196" height="48" rx="8" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="584" y="318" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK}>MCU GPIO · 3.3 V / 5 V</text>
    <text x="24" y="512" fontSize="15.5" fill={INK}>ON at V_GS = 5.0 V: V_DS = I_D × 25 mΩ max — under 0.05 V only below ≈2 A · at 3.3 V no R_DS(on) is guaranteed.</text>
    <text x="24" y="538" fontSize="15.5" fill={INK}>OFF: V_DS = 12.0 V — the full supply stands across the open switch · load stops.</text>
    <FormulaPanel
      y={560}
      header="CONDUCTION LOSS — P = I_D² × R_DS(on), at YOUR gate voltage"
      lines={[
        { t: 'Fully enhanced (V_GS = 10 V): (10 A)² × 22 mΩ = 2.2 W in the switch (IRLZ44N max).', b: true },
        { t: 'Barely on at 3.3 V: V_DS ≈ 3 V × 10 A = 30 W — it cooks (practice Q).', c: RED },
        { t: 'Half-on warning (Measure It): V_DS of 2–4 V when ON = trouble.' },
      ]}
    />
    <text x="24" y="724" fontSize="15" fill={DIM}>The MOSFET sits between load and ground (low-side): Source to GND, Drain to the load.</text>
  </Svg>
);

/* ============ Folder 04: threshold trap, process ============ */

export const MosfetThresholdDiagram: React.FC = () => (
  <Svg title="The threshold trap, two parts kept separate: the IRFZ44N threshold band 2.0 to 4.0 volts where only 250 microamps flows, its on-resistance specified only at 10 volts (17.5 milli-ohms maximum, no 5 volt promise), and the IRLZ44N logic-level part whose on-resistance is promised at 5 volts, 25 milli-ohms maximum" h={512}>
    <Title>V_GS(th) is where it wakes — not where it works</Title>
    {/* zones: px(v) = 80 + v*58, band y 150..205 */}
    <rect x="80" y="150" width="116" height="55" fill={PANEL} stroke={LINE} strokeWidth="2" />
    <rect x="196" y="150" width="116" height="55" fill={PANEL2} stroke={COPPER2} strokeWidth="2.5" />
    <rect x="312" y="150" width="348" height="55" fill={PANEL} stroke={EMERALD} strokeWidth="2" />
    <text x="138" y="184" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={DIM}>OFF</text>
    <text x="254" y="176" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={COPPER}>THRESHOLD BAND</text>
    <text x="254" y="198" textAnchor="middle" fontSize="15" fill={COPPER}>only 250 µA flows</text>
    <text x="330" y="176" fontSize="15.5" fontWeight="700" fill={GREEN}>ENHANCEMENT — opens properly</text>
    <text x="330" y="198" fontSize="15" fill={DIM}>R_DS(on) falls as V_GS rises — check yours</text>
    {/* axis */}
    <path d="M80 228 H660" stroke={LINE} strokeWidth="2.5" />
    {[0, 2, 4, 10].map((v) => (
      <g key={v}>
        <path d={`M${80 + v * 58} 222 V234`} stroke={LINE} strokeWidth="2.5" />
        <text x={80 + v * 58} y="258" textAnchor="middle" fontSize="15" fill={DIM}>{v} V</text>
      </g>
    ))}
    <text x="370" y="282" textAnchor="middle" fontSize="15" fill={DIM}>gate-source voltage V_GS →</text>
    {/* markers */}
    <path d="M271 120 V150" stroke={SKY} strokeWidth="3" />
    <text x="271" y="98" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={SKY}>3.3 V GPIO pin</text>
    <text x="271" y="120" textAnchor="middle" fontSize="15" fill={SKY}>inside the band — danger</text>
    <path d="M370 120 V150" stroke={GREEN} strokeWidth="3" />
    <text x="420" y="98" fontSize="15.5" fontWeight="700" fill={GREEN}>5 V GPIO — IRLZ44N only</text>
    <text x="420" y="120" fontSize="15" fill={DIM}>IRLZ44N: 25 mΩ max at 5 V</text>
    <path d="M660 112 V150" stroke={COPPER} strokeWidth="3" />
    <text x="660" y="84" textAnchor="end" fontSize="15.5" fontWeight="700" fill={COPPER}>10 V drive — IRFZ44N</text>
    <text x="660" y="106" textAnchor="end" fontSize="15" fill={DIM}>17.5 mΩ max guaranteed here</text>
    {/* three states */}
    <rect x="24" y="312" width="208" height="86" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="44" y="342" fontSize="15.5" fontWeight="700" fill={DIM}>V_GS below band</text>
    <text x="44" y="368" fontSize="15" fill={INK}>OFF — V_DS = 12.0 V,</text>
    <text x="44" y="390" fontSize="15" fill={INK}>no drain current</text>
    <rect x="256" y="312" width="208" height="86" rx="10" fill={PANEL} stroke={COPPER2} strokeWidth="2" />
    <text x="276" y="342" fontSize="15.5" fontWeight="700" fill={RED}>In the band — HALF-ON</text>
    <text x="276" y="368" fontSize="15" fill={INK}>V_DS = 2–4 V when ON:</text>
    <text x="276" y="390" fontSize="15" fill={INK}>P = V_DS × I_D heats it</text>
    <rect x="488" y="312" width="208" height="86" rx="10" fill={PANEL} stroke={EMERALD} strokeWidth="2" />
    <text x="508" y="342" fontSize="15.5" fontWeight="700" fill={GREEN}>Fully enhanced</text>
    <text x="508" y="368" fontSize="15" fill={INK}>V_DS &lt; 0.05 V only</text>
    <text x="508" y="390" fontSize="15" fill={INK}>drops almost nothing</text>
    <text x="24" y="442" fontSize="15.5" fill={INK}>IRFZ44N trap (practice question): its V_GS(th) band, 2.0–4.0 V, is tested at I_D = 250 µA.</text>
    <text x="24" y="468" fontSize="15.5" fill={INK}>IRFZ44N R_DS(on) is specified at V_GS = 10 V only (17.5 mΩ max) — no 5 V promise.</text>
    <text x="24" y="494" fontSize="15" fill={DIM}>Fixes: pick a part guaranteed at your GPIO voltage (IRLZ44N at 5 V), or add a gate driver.</text>
  </Svg>
);

/* ============ Folder 04: common-emitter amplifier, primary ============ */

export const CeAmplifierDiagram: React.FC = () => (
  <Svg title="Four-resistor common-emitter amplifier: 12 volt supply, base divider 47 kilo-ohms and 10 kilo-ohms setting base at 2.10 volts, collector resistor 4.7 kilo-ohms with collector at about 5.2 volts, emitter resistor 1 kilo-ohm with emitter at 1.45 volts, bypass capacitor 47 microfarads, coupling capacitors 10 microfarads, gain minus 4.7" h={656}>
    <Title>Common-emitter amplifier: four resistors tame β</Title>
    {/* rails */}
    <path d="M110 100 H620" stroke={COPPER} strokeWidth="3.5" />
    <path d="M110 430 H620" stroke={WIRE} strokeWidth="3" />
    <text x="102" y="92" textAnchor="end" fontSize="16" fontWeight="700" fill={COPPER}>+12 V</text>
    <text x="102" y="438" textAnchor="end" fontSize="15" fontWeight="700" fill={DIM}>GND</text>
    {/* divider leg x=200 */}
    <path d="M200 100 V140 M200 220 V310 M200 390 V430" stroke={WIRE} strokeWidth="3" fill="none" />
    <ResistorV x={200} cy={180} />
    <ResistorV x={200} cy={350} />
    <Dot cx={200} cy={270} />
    <text x="184" y="176" textAnchor="end" fontSize="15.5" fontWeight="700" fill={INK}>R1 = 47 kΩ</text>
    <text x="178" y="200" textAnchor="end" fontSize="15" fill={DIM}>to +12 V</text>
    <text x="184" y="346" textAnchor="end" fontSize="15.5" fontWeight="700" fill={INK}>R2 = 10 kΩ</text>
    <text x="184" y="370" textAnchor="end" fontSize="15" fill={DIM}>to GND</text>
    <text x="216" y="258" fontSize="15.5" fontWeight="700" fill={SKY}>Vb ≈ 2.10 V</text>
    {/* input coupling cap on the base wire */}
    <path d="M36 270 H84 M120 270 H200" stroke={WIRE} strokeWidth="3" fill="none" />
    <path d="M88 244 V296 M116 244 V296" stroke={INK} strokeWidth="3.5" />
    <text x="102" y="230" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>Cin 10 µF</text>
    <text x="36" y="300" fontSize="15.5" fontWeight="700" fill={SKY}>Vin →</text>
    {/* base lead + transistor */}
    <path d="M200 270 H344" stroke={WIRE} strokeWidth="3" />
    <path d="M358 232 V308" stroke={INK} strokeWidth="3.5" />
    <path d="M344 238 V262 M344 278 V302" stroke={INK} strokeWidth="3.5" />
    <polygon points="338,290 338,302 350,296" fill={INK} />
    <text x="330" y="222" fontSize="15.5" fontWeight="700" fill={SKY}>B</text>
    <text x="392" y="252" fontSize="16" fontWeight="700" fill={INK}>2N3904 NPN</text>
    {/* collector path */}
    <path d="M344 238 L344 208" stroke={WIRE} strokeWidth="3" />
    <Dot cx={344} cy={200} />
    <path d="M344 200 V190 M344 110 V100" stroke={WIRE} strokeWidth="3" fill="none" />
    <ResistorV x={344} cy={150} />
    <text x="360" y="146" fontSize="15.5" fontWeight="700" fill={INK}>Rc = 4.7 kΩ</text>
    <text x="360" y="124" fontSize="15" fill={DIM}>sets the gain</text>
    <text x="360" y="206" fontSize="15.5" fontWeight="700" fill={SKY}>Vc ≈ 5.2 V</text>
    <text x="360" y="230" fontSize="15" fill={DIM}>— Q-point</text>
    <text x="316" y="196" textAnchor="end" fontSize="15.5" fontWeight="700" fill={SKY}>C</text>
    {/* output coupling cap */}
    <path d="M344 200 H470 M506 200 H580" stroke={WIRE} strokeWidth="3" fill="none" />
    <path d="M474 174 V226 M502 174 V226" stroke={INK} strokeWidth="3.5" />
    <text x="488" y="160" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>Cout 10 µF</text>
    <text x="588" y="206" fontSize="15.5" fontWeight="700" fill={GREEN}>→ Vout</text>
    {/* emitter path */}
    <path d="M344 302 V330" stroke={WIRE} strokeWidth="3" />
    <Dot cx={344} cy={338} />
    <path d="M344 338 V346 M344 414 V430" stroke={WIRE} strokeWidth="3" fill="none" />
    <ResistorV x={344} cy={380} h={68} />
    <text x="360" y="380" fontSize="15.5" fontWeight="700" fill={INK}>Re = 1 kΩ</text>
    <text x="360" y="404" fontSize="15" fill={DIM}>negative feedback</text>
    <text x="360" y="332" fontSize="15.5" fontWeight="700" fill={SKY}>Ve ≈ 1.45 V</text>
    <text x="316" y="332" textAnchor="end" fontSize="15.5" fontWeight="700" fill={SKY}>E</text>
    {/* bypass cap branch */}
    <path d="M344 338 H470 M470 346 V362 M470 396 V414 H344" stroke={WIRE} strokeWidth="3" fill="none" />
    <path d="M448 366 H492 M448 388 H492" stroke={INK} strokeWidth="3.5" />
    <text x="508" y="368" fontSize="15.5" fontWeight="700" fill={INK}>Ce = 47 µF</text>
    <text x="508" y="392" fontSize="15" fill={DIM}>bypass — AC only</text>
    <FormulaPanel
      y={456}
      header="BIAS + GAIN — Vb = Vcc × R2/(R1+R2) · Ve = Vb − 0.65 V · Av ≈ −Rc/Re"
      lines={[
        { t: 'Vb = 12 × 10k/(47k+10k) ≈ 2.10 V · Ve ≈ 1.45 V · Ie ≈ 1.45 mA', b: true },
        { t: 'Vc = 12 − Ic × Rc ≈ 12 − 1.45 mA × 4.7 kΩ ≈ 5.2 V — mid-rail Q-point.', c: DIM },
        { t: 'Gain: Av ≈ −4.7k/1k = −4.7 · with Ce bypassing Re, AC gain climbs', c: DIM },
        { t: 'toward −Rc/re (50×–150×). β (100–300) sets none of these numbers.' },
      ]}
    />
    <text x="24" y="632" fontSize="15" fill={DIM}>Pinout (Build It): flat face toward you on a 2N3904 — Emitter (1), Base (2), Collector (3).</text>
  </Svg>
);

/* ============ Folder 04: CE waveforms + Q-point, process ============ */

export const CeWaveformDiagram: React.FC = () => (
  <Svg title="Common-emitter waveforms: a 100 millivolt peak-to-peak sine at the base becomes about 470 millivolts peak-to-peak at the collector, inverted by 180 degrees, swinging around a quiescent collector voltage near mid-rail" h={548}>
    <Title>In at the base, out at the collector — bigger, inverted</Title>
    <text x="24" y="86" fontSize="15.5" fontWeight="700" fill={SKY}>Vin at the Base — 100 mV peak-to-peak, 1 kHz (Build It)</text>
    <path d="M110 150 H560" stroke={LINE} strokeWidth="2" strokeDasharray="5 4" />
    <path d="M110 150 q37 -56 75 0 q37 56 75 0 q37 -56 75 0 q37 56 75 0 q37 -56 75 0 q37 56 75 0" fill="none" stroke={SKY} strokeWidth="3.5" />
    <text x="576" y="156" fontSize="15" fill={DIM}>100 mVpp</text>
    <text x="24" y="238" fontSize="15.5" fontWeight="700" fill={GREEN}>Vout at the Collector — ≈ 470 mV peak-to-peak, upside-down</text>
    <path d="M110 302 H560" stroke={LINE} strokeWidth="2" strokeDasharray="5 4" />
    <path d="M110 302 q37 124 75 0 q37 -124 75 0 q37 124 75 0 q37 -124 75 0 q37 124 75 0 q37 -124 75 0" fill="none" stroke={GREEN} strokeWidth="3.5" />
    <text x="576" y="308" fontSize="15" fill={DIM}>470 mVpp</text>
    <text x="24" y="392" fontSize="15" fill={DIM}>Waveforms not to the same scale — the output is drawn bigger because it IS bigger (×4.7).</text>
    <text x="24" y="416" fontSize="15.5" fill={INK}>Av = Vout / Vin ≈ −470 / 100 = −4.7 — the minus sign IS the 180° inversion.</text>
    {/* Q-point strip: Vc range 0..12 V mapped to x 110..560 */}
    <text x="24" y="452" fontSize="15.5" fontWeight="700" fill={COPPER}>Where the output sits with NO signal — the Q-point</text>
    <path d="M110 486 H560" stroke={LINE} strokeWidth="3" />
    <path d="M110 478 V494 M560 478 V494" stroke={LINE} strokeWidth="2.5" />
    <text x="110" y="520" textAnchor="middle" fontSize="15" fill={DIM}>0 V — saturated</text>
    <text x="560" y="520" textAnchor="middle" fontSize="15" fill={DIM}>12 V — cut off</text>
    <Dot cx={325} cy={486} color={GREEN} />
    <text x="325" y="466" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={GREEN}>Vc ≈ 5.2–6.5 V ≈ Vcc/2 ✓</text>
    <text x="325" y="540" textAnchor="middle" fontSize="15" fill={DIM}>mid-rail: equal swing room both ways — off-centre, the wave clips (Troubleshoot It)</text>
  </Svg>
);
