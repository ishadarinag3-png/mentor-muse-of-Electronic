import React, { useState } from 'react';
import type { ComponentCircuitDiagramSpec } from '../../lib/componentLibrary/types';
import { LOG_CIRCUIT_DIAGRAMS } from '../../lib/componentLibrary/chapters/logic/logicCatalogueAndSpecs';

// ============================================================================
// HOUSE HELPERS (same pattern as PowerSchematicsSVG.tsx)
// ============================================================================
const Fmt = ({ children, x, y, size = 12, fill = '#e2e8f0', weight = 700, anchor = 'middle', mono = true }: any) => (
  <text x={x} y={y} fontSize={size} fill={fill} fontWeight={weight} textAnchor={anchor} fontFamily={mono ? 'ui-monospace, monospace' : 'inherit'}>{children}</text>
);
const SvgGround = ({ x, y }: { x: number; y: number }) => (
  <g stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round">
    <line x1={x - 13} y1={y} x2={x + 13} y2={y} />
    <line x1={x - 8.5} y1={y + 5} x2={x + 8.5} y2={y + 5} />
    <line x1={x - 3.5} y1={y + 10} x2={x + 3.5} y2={y + 10} />
  </g>
);
const SvgDot = ({ x, y }: { x: number; y: number }) => <circle cx={x} cy={y} r="4.5" fill="#38bdf8" />;
const FormulaPanel = ({ x, y, w, lines }: { x: number; y: number; w: number; lines: string[] }) => (
  <g>
    <rect x={x} y={y} width={w} height={lines.length * 21 + 18} rx="10" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.6" />
    {lines.map((ln, i) => (
      <text key={i} x={x + 14} y={y + 28 + i * 21} fontSize="12.5" fill="#fde68a" fontFamily="ui-monospace, monospace" fontWeight="600">{ln}</text>
    ))}
  </g>
);
const Wire = ({ x1, y1, x2, y2, stroke = '#94a3b8' }: any) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />;
const IcBox = ({ x, y, w = 110, h = 56, label }: any) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="8" fill="#1e293b" stroke="#f8fafc" strokeWidth="2.2" />
    <text x={x + w / 2} y={y + h / 2 + 5} fontSize="13" fill="#f8fafc" fontWeight="800" textAnchor="middle" fontFamily="ui-monospace, monospace">{label}</text>
  </g>
);

// ============================================================================
// DIAGRAM 1 — LOGIC LEVELS & NOISE MARGINS
// Axis: y = 470 − V x 65  (0 V at 470, 5.5 V at ~112)
// ============================================================================
const DiagramLevels = () => (
  <svg viewBox="0 0 800 560" className="w-full h-auto select-none">
    <rect width="800" height="560" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16.5} fill="#f8fafc">LOGIC LEVELS & NOISE MARGINS — BANDS, FORBIDDEN ZONE, ONE FAMOUS FAILURE</Fmt>
    {/* axis */}
    <line x1={150} y1={112} x2={150} y2={470} stroke="#64748b" strokeWidth="2" />
    <Fmt x={138} y={100} size={11} fill="#94a3b8" anchor="end">V (volts)</Fmt>
    {[{ v: 5, lab: '5.0 VCC' }, { v: 3.5, lab: '3.5' }, { v: 2.7, lab: '2.7' }, { v: 2, lab: '2.0' }, { v: 1.5, lab: '1.5' }, { v: 0.8, lab: '0.8' }, { v: 0.5, lab: '0.5' }, { v: 0, lab: '0' }].map((t) => (
      <g key={t.lab}>
        <line x1={144} y1={470 - t.v * 65} x2={150} y2={470 - t.v * 65} stroke="#64748b" strokeWidth="2" />
        <Fmt x={138} y={474 - t.v * 65} size={10.5} fill="#94a3b8" anchor="end">{t.lab}</Fmt>
      </g>
    ))}
    {/* valid HIGH band (receiver LS): 2.0 to 5.0 */}
    <rect x={170} y={145} width={150} height={195} fill="#14532d" opacity="0.55" />
    <Fmt x={245} y={230} size={11} fill="#4ade80">VALID HIGH</Fmt>
    <Fmt x={245} y={250} size={10} fill="#4ade80" weight={500}>(LS receiver)</Fmt>
    {/* forbidden zone 0.8..2.0 */}
    <rect x={170} y={340} width={150} height={78} fill="#7f1d1d" opacity="0.6" />
    <Fmt x={245} y={374} size={10.5} fill="#f87171">FORBIDDEN</Fmt>
    <Fmt x={245} y={392} size={10.5} fill="#f87171">ZONE</Fmt>
    {/* valid LOW band 0..0.8 */}
    <rect x={170} y={418} width={150} height={52} fill="#1e3a5f" opacity="0.7" />
    <Fmt x={245} y={459} size={11} fill="#60a5fa">VALID LOW</Fmt>
    {/* level lines across */}
    <line x1={150} y1={295} x2={520} y2={295} stroke="#fcd34d" strokeWidth="2" strokeDasharray="6 4" />
    <Fmt x={524} y={299} size={11} fill="#fcd34d" anchor="start">VOH(min) 2.7 V — LS driver promise</Fmt>
    <line x1={150} y1={340} x2={520} y2={340} stroke="#4ade80" strokeWidth="2" />
    <Fmt x={524} y={344} size={11} fill="#4ade80" anchor="start">VIH(min) 2.0 V — LS receiver</Fmt>
    <line x1={150} y1={418} x2={520} y2={418} stroke="#60a5fa" strokeWidth="2" />
    <Fmt x={524} y={422} size={11} fill="#60a5fa" anchor="start">VIL(max) 0.8 V — LS receiver</Fmt>
    <line x1={150} y1={438} x2={520} y2={438} stroke="#fcd34d" strokeWidth="2" strokeDasharray="6 4" />
    <Fmt x={524} y={442} size={11} fill="#fcd34d" anchor="start">VOL(max) 0.5 V — LS driver promise</Fmt>
    {/* HC VIH line */}
    <line x1={150} y1={243} x2={520} y2={243} stroke="#f87171" strokeWidth="2.4" />
    <Fmt x={524} y={238} size={11} fill="#f87171" anchor="start">VIH ≈ 3.5 V class — plain 74HC at 5 V</Fmt>
    <Fmt x={524} y={256} size={10.5} fill="#f87171" anchor="start">LS HIGH (2.7) never reaches it → NMH −0.8 V ✗</Fmt>
    {/* margin brackets */}
    <line x1={345} y1={295} x2={345} y2={340} stroke="#4ade80" strokeWidth="2.4" />
    <Fmt x={360} y={322} size={11} fill="#4ade80" anchor="start">NMH 0.7 V</Fmt>
    <line x1={345} y1={418} x2={345} y2={438} stroke="#60a5fa" strokeWidth="2.4" />
    <Fmt x={360} y={432} size={11} fill="#60a5fa" anchor="start">NML 0.3 V ← governs</Fmt>
    <Fmt x={245} y={492} size={10.5} fill="#94a3b8" weight={500}>transit the forbidden zone on edges — never park there</Fmt>
    <FormulaPanel x={70} y={506} w={660} lines={['NMH = VOH(min) − VIH(min) · NML = VIL(max) − VOL(max) · smaller margin governs']} />
  </svg>
);

// ============================================================================
// DIAGRAM 2 — PACKAGES & PIN IDENTIFICATION
// DIP top view: body vertical, left pins top→bottom, right pins bottom→top numbering drawn top→bottom reversed.
// ============================================================================
const DipBody = ({ x, y, w, h, title, leftPins, rightPins, note }: any) => (
  <g>
    <Fmt x={x + w / 2} y={y - 16} size={12.5} fill="#38bdf8">{title}</Fmt>
    <rect x={x} y={y} width={w} height={h} rx="10" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
    <path d={`M ${x + w / 2 - 16} ${y} a 16 10 0 0 0 32 0`} fill="#020617" stroke="#94a3b8" strokeWidth="1.6" />
    {leftPins.map((p: string, i: number) => {
      const py = y + 30 + i * ((h - 52) / Math.max(leftPins.length - 1, 1));
      return (
        <g key={`l${i}`}>
          <rect x={x - 16} y={py - 7} width={16} height={14} fill="#cbd5e1" />
          <Fmt x={x + 10} y={py + 4} size={10} fill="#e2e8f0" anchor="start">{p}</Fmt>
        </g>
      );
    })}
    {rightPins.map((p: string, i: number) => {
      const py = y + 30 + i * ((h - 52) / Math.max(rightPins.length - 1, 1));
      return (
        <g key={`r${i}`}>
          <rect x={x + w} y={py - 7} width={16} height={14} fill="#cbd5e1" />
          <Fmt x={x + w - 10} y={py + 4} size={10} fill="#e2e8f0" anchor="end">{p}</Fmt>
        </g>
      );
    })}
    {note && <Fmt x={x + w / 2} y={y + h + 24} size={10.5} fill="#fcd34d" weight={500}>{note}</Fmt>}
  </g>
);
const DiagramPackages = () => (
  <svg viewBox="0 0 960 720" className="w-full h-auto select-none">
    <rect width="960" height="720" fill="#020617" rx="14" />
    <Fmt x={480} y={34} size={16} fill="#f8fafc">PIN IDENTIFICATION — 74HC00 DIP-14 & 74HC595 DIP-16 (TOP VIEW, NOTCH UP)</Fmt>
    <DipBody x={110} y={90} w={230} h={330} title="74HC00 — QUAD NAND, DIP-14"
      leftPins={['1 · 1A', '2 · 1B', '3 · 1Y', '4 · 2A', '5 · 2B', '6 · 2Y', '7 · GND']}
      rightPins={['14 · VCC', '13 · 4B', '12 · 4A', '11 · 4Y', '10 · 3B', '9 · 3A', '8 · 3Y']}
      note="pin 1 top-left · anti-clockwise" />
    <DipBody x={560} y={90} w={230} h={330} title="74HC595 — SHIFT REGISTER, DIP-16"
      leftPins={['1 · Q1', '2 · Q2', '3 · Q3', '4 · Q4', '5 · Q5', '6 · Q6', '7 · Q7', '8 · GND']}
      rightPins={['16 · VCC', '15 · Q0', '14 · SER', '13 · OE', '12 · RCLK', '11 · SRCLK', '10 · SRCLR', '9 · Q7S']}
      note="⚠ Q0 = pin 15 (right side, by VCC)" />
    {/* Convention panel */}
    <rect x={50} y={478} width={860} height={150} rx="10" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.8" />
    <Fmt x={480} y={506} size={13} fill="#fbbf24">DIP POWER-PIN CONVENTION — A HYPOTHESIS, NEVER A LAW</Fmt>
    <Fmt x={480} y={534} size={11.5} fill="#e2e8f0" weight={500}>DIP-14: pin 7 = GND · pin 14 = VCC &nbsp;&nbsp;|&nbsp;&nbsp; DIP-16: pin 8 = GND · pin 16 = VCC &nbsp;&nbsp;|&nbsp;&nbsp; DIP-8 logic: pin 4 = GND · pin 8 = VCC</Fmt>
    <Fmt x={480} y={562} size={11.5} fill="#f87171">EXCEPTION ON THIS PAGE: NE555 DIP-8 — GND 1 · TRIG 2 · OUT 3 · RESET 4 · CTRL 5 · THRES 6 · DISCH 7 · VCC 8</Fmt>
    <Fmt x={480} y={590} size={11.5} fill="#4ade80" weight={500}>RULE: CHECK EVERY PART — datasheet open → continuity to the rails → then power. Exceptions exist.</Fmt>
    <Fmt x={480} y={614} size={10.5} fill="#94a3b8" weight={500}>active-low controls on the 595: SRCLR (10) and OE (13) act when LOW — tie them deliberately, never float them</Fmt>
    <FormulaPanel x={150} y={646} w={660} lines={['74HC00: gates 1–2 read down the left · gates 3–4 read up the right (mirrored)']} />
  </svg>
);

// ============================================================================
// DIAGRAM 3 — MATHEMATICAL MODEL (3 BUDGET PANELS)
// ============================================================================
const DiagramModel = () => (
  <svg viewBox="0 0 800 620" className="w-full h-auto select-none">
    <rect width="800" height="620" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16.5} fill="#f8fafc">THE MATHEMATICAL MODEL — THREE BUDGETS, THREE VERDICTS</Fmt>
    <Fmt x={60} y={72} size={13} fill="#38bdf8" anchor="start">A · FANOUT (74LS CLASS) + PACKAGE TOTAL</Fmt>
    <rect x={50} y={86} width={700} height={104} rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
    <Fmt x={70} y={116} size={11.5} fill="#e2e8f0" anchor="start">N_H = IOH / IIH = 0.4 mA / 0.02 mA = 20</Fmt>
    <Fmt x={70} y={140} size={11.5} fill="#e2e8f0" anchor="start">N_L = IOL / IIL = 8 mA / 0.4 mA = 20 → usable fanout 20</Fmt>
    <Fmt x={70} y={164} size={11.5} fill="#4ade80" anchor="start">package: 4 outputs x 10 loads x 0.4 mA = 16 mA vs 100 mA entered limit ✓</Fmt>
    <Fmt x={60} y={228} size={13} fill="#4ade80" anchor="start">B · TIMING BUDGET — SUM OF MAXIMA vs THE CLOCK</Fmt>
    {[{ w: 72, lab: '12 ns' }, { w: 90, lab: '15 ns' }, { w: 54, lab: '9 ns' }, { w: 120, lab: '20 ns' }, { w: 60, lab: 'su 10' }].map((b, i, arr) => {
      const x = 60 + arr.slice(0, i).reduce((s, p) => s + p.w + 14, 0);
      return (
        <g key={i}>
          <rect x={x} y={244} width={b.w} height={40} rx={6} fill="#1e293b" stroke="#4ade80" strokeWidth="1.6" />
          <Fmt x={x + b.w / 2} y={269} size={11} fill="#e2e8f0">{b.lab}</Fmt>
          {i < arr.length - 1 && <Fmt x={x + b.w + 7} y={269} size={12} fill="#94a3b8">+</Fmt>}
        </g>
      );
    })}
    <Fmt x={60} y={316} size={11.5} fill="#e2e8f0" anchor="start">required 66 ns · period 100 ns (10 MHz) → slack +34 ns ✓ · fmax = 1/66 ns ≈ 15.15 MHz</Fmt>
    <Fmt x={60} y={356} size={13} fill="#c084fc" anchor="start">C · OPEN-DRAIN PULL-UP WINDOW (3.3 V BUS, Cb 100 pF)</Fmt>
    <line x1={70} y1={420} x2={740} y2={420} stroke="#64748b" strokeWidth="2.4" />
    <line x1={110} y1={408} x2={110} y2={432} stroke="#f87171" strokeWidth="2.4" />
    <Fmt x={110} y={452} size={11} fill="#f87171">Rp(min) 967 Ω</Fmt>
    <Fmt x={110} y={470} size={10} fill="#94a3b8" weight={500}>(driver limit)</Fmt>
    <line x1={700} y1={408} x2={700} y2={432} stroke="#f87171" strokeWidth="2.4" />
    <Fmt x={700} y={452} size={11} fill="#f87171">Rp(max) 11.8 kΩ</Fmt>
    <Fmt x={700} y={470} size={10} fill="#94a3b8" weight={500}>(rise-time limit)</Fmt>
    <rect x={110} y={414} width={590} height={12} fill="#14532d" opacity="0.8" />
    <line x1={330} y1={400} x2={330} y2={440} stroke="#4ade80" strokeWidth="3" />
    <Fmt x={330} y={390} size={11.5} fill="#4ade80">fitted 4.7 kΩ ✓ → tr 398 ns · I(LOW) 0.62 mA</Fmt>
    <Fmt x={70} y={510} size={10.5} fill="#94a3b8" anchor="start" weight={500}>log-spaced axis (schematic) · window empty (min &gt; max) = change the bus, not the resistor</Fmt>
    <FormulaPanel x={70} y={530} w={660} lines={['Every budget must pass: LEVELS · CURRENTS · PACKAGE · TIME · WINDOW']} />
  </svg>
);

// ============================================================================
// DIAGRAM 4 — VARIANT GALLERY (IEEE DISTINCTIVE SHAPES)
// ============================================================================
const GateCard = ({ x, y, title, children, sub }: any) => (
  <g>
    <rect x={x} y={y} width={172} height={126} rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
    <Fmt x={x + 86} y={y + 22} size={11} fill="#38bdf8">{title}</Fmt>
    {children}
    <Fmt x={x + 86} y={y + 112} size={9.5} fill="#94a3b8" weight={500}>{sub}</Fmt>
  </g>
);
const DiagramGallery = () => (
  <svg viewBox="0 0 800 620" className="w-full h-auto select-none">
    <rect width="800" height="620" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16.5} fill="#f8fafc">VARIANT GALLERY — DISTINCTIVE-SHAPE SYMBOLS, ONE CLASSIFICATION TEST</Fmt>
    {/* NAND: AND shape + bubble */}
    <GateCard x={30} y={56} title="NAND (7400)" sub="universal gate">
      <path d="M 76 86 L 106 86 A 20 20 0 0 1 106 126 L 76 126 Z" fill="none" stroke="#f8fafc" strokeWidth="2.2" transform="translate(-14,0)" />
      <circle cx={118} cy={106} r="5" fill="none" stroke="#f8fafc" strokeWidth="2" />
      <line x1={36} y1={96} x2={62} y2={96} stroke="#94a3b8" strokeWidth="2" /><line x1={36} y1={116} x2={62} y2={116} stroke="#94a3b8" strokeWidth="2" />
      <line x1={123} y1={106} x2={150} y2={106} stroke="#94a3b8" strokeWidth="2" />
    </GateCard>
    {/* OR */}
    <GateCard x={218} y={56} title="OR (7432)" sub="curved input side">
      <path d="M 282 86 Q 300 106 282 126 Q 316 120 330 106 Q 316 92 282 86 Z" fill="none" stroke="#f8fafc" strokeWidth="2.2" />
      <line x1={252} y1={96} x2={286} y2={96} stroke="#94a3b8" strokeWidth="2" /><line x1={252} y1={116} x2={286} y2={116} stroke="#94a3b8" strokeWidth="2" />
      <line x1={330} y1={106} x2={356} y2={106} stroke="#94a3b8" strokeWidth="2" />
    </GateCard>
    {/* XOR */}
    <GateCard x={406} y={56} title="XOR (7486)" sub="double curved input">
      <path d="M 462 86 Q 480 106 462 126 Q 496 120 510 106 Q 496 92 462 86 Z" fill="none" stroke="#f8fafc" strokeWidth="2.2" />
      <path d="M 454 86 Q 472 106 454 126" fill="none" stroke="#f8fafc" strokeWidth="2.2" />
      <line x1={432} y1={96} x2={466} y2={96} stroke="#94a3b8" strokeWidth="2" /><line x1={432} y1={116} x2={466} y2={116} stroke="#94a3b8" strokeWidth="2" />
      <line x1={510} y1={106} x2={536} y2={106} stroke="#94a3b8" strokeWidth="2" />
    </GateCard>
    {/* NOT / buffer */}
    <GateCard x={594} y={56} title="NOT / BUFFER" sub="triangle = gain/drive">
      <path d="M 668 86 L 706 106 L 668 126 Z" fill="none" stroke="#f8fafc" strokeWidth="2.2" />
      <circle cx={711} cy={106} r="5" fill="none" stroke="#f8fafc" strokeWidth="2" />
      <line x1={636} y1={106} x2={668} y2={106} stroke="#94a3b8" strokeWidth="2" />
      <line x1={716} y1={106} x2={738} y2={106} stroke="#94a3b8" strokeWidth="2" />
    </GateCard>
    {/* D FF */}
    <GateCard x={30} y={198} title="D FLIP-FLOP (7474)" sub="edge-triggered: &gt; = clock">
      <rect x={72} y={232} width={76} height={64} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
      <Fmt x={84} y={256} size={11} fill="#e2e8f0" anchor="start">D</Fmt>
      <path d="M 72 282 L 84 288 L 72 294" fill="none" stroke="#f8fafc" strokeWidth="2" />
      <Fmt x={136} y={256} size={11} fill="#e2e8f0" anchor="end">Q</Fmt>
    </GateCard>
    {/* Counter */}
    <GateCard x={218} y={198} title="COUNTER (74161)" sub="synchronous: no skew">
      <rect x={268} y={232} width={76} height={64} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
      <Fmt x={306} y={258} size={10.5} fill="#e2e8f0">÷N</Fmt>
      <Fmt x={306} y={280} size={10.5} fill="#e2e8f0">Q0..Q3</Fmt>
    </GateCard>
    {/* MUX trapezoid */}
    <GateCard x={406} y={198} title="MUX (74151)" sub="select routes 1 of 8">
      <path d="M 478 232 L 520 244 L 520 284 L 478 296 Z" fill="none" stroke="#f8fafc" strokeWidth="2.2" />
      <line x1={442} y1={248} x2={482} y2={252} stroke="#94a3b8" strokeWidth="2" />
      <line x1={442} y1={280} x2={482} y2={276} stroke="#94a3b8" strokeWidth="2" />
      <line x1={520} y1={264} x2={548} y2={264} stroke="#94a3b8" strokeWidth="2" />
    </GateCard>
    {/* Tri-state buffer */}
    <GateCard x={594} y={198} title="BUS BUFFER (74244)" sub="tri-state: one driver only">
      <path d="M 668 240 L 706 262 L 668 284 Z" fill="none" stroke="#f8fafc" strokeWidth="2.2" />
      <line x1={636} y1={262} x2={668} y2={262} stroke="#94a3b8" strokeWidth="2" />
      <line x1={706} y1={262} x2={738} y2={262} stroke="#94a3b8" strokeWidth="2" />
      <line x1={687} y1={296} x2={687} y2={284} stroke="#c084fc" strokeWidth="2" />
      <Fmt x={697} y={300} size={9.5} fill="#c084fc" anchor="start">EN</Fmt>
    </GateCard>
    {/* 555 wide panel */}
    <rect x={30} y={348} width={740} height={140} rx="10" fill="#0f172a" stroke="#f87171" strokeWidth="1.8" />
    <Fmt x={400} y={376} size={13} fill="#f87171">NE555 — DIGITAL-ADJACENT TIMER (RC TIMING: CAPACITORS CHAPTER, CROSS-REFERENCED)</Fmt>
    <IcBox x={90} y={396} w={120} h={56} label="NE555" />
    <Fmt x={86} y={414} size={10.5} fill="#e2e8f0" anchor="end">2 TRIG</Fmt>
    <Fmt x={86} y={440} size={10.5} fill="#e2e8f0" anchor="end">6 THRES</Fmt>
    <Fmt x={214} y={414} size={10.5} fill="#fcd34d" anchor="start">3 OUT → logic</Fmt>
    <Fmt x={214} y={440} size={10.5} fill="#e2e8f0" anchor="start">8 VCC · 1 GND</Fmt>
    <Fmt x={520} y={410} size={11} fill="#e2e8f0" weight={500}>thresholds: TRIG 1/3 VCC · THRES 2/3 VCC</Fmt>
    <Fmt x={520} y={434} size={11} fill="#e2e8f0" weight={500}>RESET (4) active-low — never float · CTRL (5) decouple</Fmt>
    <Fmt x={520} y={458} size={11} fill="#fcd34d" weight={500}>DISCH (7) = open-collector pin, not a logic output</Fmt>
    <Fmt x={400} y={522} size={11.5} fill="#94a3b8" weight={500}>classification test: output depends on history → SEQUENTIAL · no history → COMBINATIONAL</Fmt>
    <FormulaPanel x={70} y={540} w={660} lines={['595 discipline: SRCLK shifts (invisible) · RCLK presents (atomic) · Q7S cascades']} />
  </svg>
);

// ============================================================================
// DIAGRAM 5 — DATASHEET READING
// ============================================================================
const DiagramDatasheet = () => (
  <svg viewBox="0 0 800 560" className="w-full h-auto select-none">
    <rect width="800" height="560" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16.5} fill="#f8fafc">READING A LOGIC DATASHEET — CORNERS, NOT HEADLINES</Fmt>
    {/* tpd vs VCC: origin (75,300) */}
    <Fmt x={175} y={66} size={12} fill="#38bdf8">tpd vs VCC (MAX)</Fmt>
    <line x1={75} y1={300} x2={285} y2={300} stroke="#64748b" strokeWidth="2" /><line x1={75} y1={300} x2={75} y2={130} stroke="#64748b" strokeWidth="2" />
    <Fmt x={285} y={320} size={10} fill="#94a3b8" anchor="end">VCC (V) →</Fmt>
    <Fmt x={66} y={138} size={10} fill="#94a3b8" anchor="end">tpd (ns)</Fmt>
    <path d="M 95 168 C 150 210 210 262 275 282" fill="none" stroke="#38bdf8" strokeWidth="2.4" />
    <Fmt x={120} y={160} size={10.5} fill="#38bdf8" anchor="start">slow at 2 V</Fmt>
    <Fmt x={268} y={272} size={10.5} fill="#38bdf8" anchor="end">~10 ns class at 5 V</Fmt>
    {/* ICC bars */}
    <Fmt x={430} y={66} size={12} fill="#4ade80">STATIC ICC BY FAMILY</Fmt>
    <line x1={330} y1={300} x2={540} y2={300} stroke="#64748b" strokeWidth="2" />
    <rect x={360} y={170} width={52} height={130} fill="#f87171" opacity="0.75" />
    <Fmt x={386} y={160} size={10.5} fill="#f87171">mA class</Fmt>
    <Fmt x={386} y={320} size={10.5} fill="#94a3b8">74LS pkg</Fmt>
    <rect x={452} y={292} width={52} height={8} fill="#4ade80" />
    <Fmt x={478} y={282} size={10.5} fill="#4ade80">µA class</Fmt>
    <Fmt x={478} y={320} size={10.5} fill="#94a3b8">74HC pkg</Fmt>
    <Fmt x={430} y={348} size={10} fill="#fcd34d" weight={500}>CMOS µA holds only with inputs AT the rails</Fmt>
    {/* recommended vs absmax axis */}
    <Fmt x={685} y={66} size={12} fill="#c084fc">74HC PIN CURRENT</Fmt>
    <line x1={590} y1={240} x2={790} y2={240} stroke="#64748b" strokeWidth="2.4" />
    <rect x={590} y={232} width={32} height={16} fill="#14532d" />
    <line x1={622} y1={222} x2={622} y2={258} stroke="#4ade80" strokeWidth="2.6" />
    <Fmt x={622} y={212} size={10.5} fill="#4ade80">±4 mA</Fmt>
    <Fmt x={622} y={278} size={10} fill="#4ade80" weight={500}>RECOMMENDED</Fmt>
    <Fmt x={622} y={294} size={10} fill="#4ade80" weight={500}>design zone</Fmt>
    <line x1={770} y1={222} x2={770} y2={258} stroke="#f87171" strokeWidth="2.6" />
    <Fmt x={762} y={212} size={10.5} fill="#f87171" anchor="end">±25 mA</Fmt>
    <Fmt x={762} y={278} size={10} fill="#f87171" anchor="end" weight={500}>ABSOLUTE MAX</Fmt>
    <Fmt x={762} y={294} size={10} fill="#f87171" anchor="end" weight={500}>damage line</Fmt>
    <Fmt x={685} y={348} size={10} fill="#94a3b8" weight={500}>+ package totals apply</Fmt>
    <FormulaPanel x={70} y={386} w={660} lines={['Pdyn = (CPD + CL)·VCC²·f · 50 pF at 1 MHz: 1.25 mW (5 V) → 0.3125 mW (2.5 V)', 'tpd, ICC, levels: MIN/MAX at YOUR corner — typicals describe one bench sample']} />
    <Fmt x={400} y={540} size={11} fill="#94a3b8" weight={500}>Curves are class shapes for teaching — the exact part's datasheet governs production design.</Fmt>
  </svg>
);

// ============================================================================
// DIAGRAM 6 — FLAGSHIP APPLICATIONS
// ============================================================================
const DiagramFlagship = () => (
  <svg viewBox="0 0 800 640" className="w-full h-auto select-none">
    <rect width="800" height="640" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16.5} fill="#f8fafc">FLAGSHIP APPLICATIONS — THREE DESIGNS, THREE VERDICTS</Fmt>
    {/* A debounce */}
    <Fmt x={60} y={68} size={12.5} fill="#38bdf8" anchor="start">A · DEBOUNCED SCHMITT INPUT</Fmt>
    <Wire x1={50} y1={120} x2={110} y2={120} stroke="#f87171" />
    <Fmt x={52} y={108} size={10.5} fill="#f87171" anchor="start">SW (to GND)</Fmt>
    <rect x={110} y={106} width={18} height={30} rx={3} fill="none" stroke="#f8fafc" strokeWidth="2" />
    <Fmt x={140} y={148} size={10.5} fill="#e2e8f0" anchor="start">R 47 kΩ ↑ VCC</Fmt>
    <SvgDot x={119} y={120} />
    <Wire x1={119} y1={120} x2={119} y2={160} />
    <line x1={104} y1={160} x2={134} y2={160} stroke="#f8fafc" strokeWidth="2.2" /><line x1={104} y1={168} x2={134} y2={168} stroke="#f8fafc" strokeWidth="2.2" />
    <Wire x1={119} y1={168} x2={119} y2={186} /><SvgGround x={119} y={186} />
    <Fmt x={140} y={164} size={10.5} fill="#e2e8f0" anchor="start">C 330 nF · τ 15.51 ms</Fmt>
    <path d="M 196 92 L 234 112 L 196 132 Z" fill="none" stroke="#f8fafc" strokeWidth="2.2" />
    <circle cx={239} cy={112} r="5" fill="none" stroke="#f8fafc" strokeWidth="2" />
    <Fmt x={210} y={84} size={10} fill="#c084fc">HC14</Fmt>
    <Wire x1={119} y1={120} x2={196} y2={112} stroke="#94a3b8" />
    <Fmt x={60} y={226} size={10.5} fill="#4ade80" anchor="start">worst case: t+ 6.59 · t− 9.56 ms &gt; bounce 5 ms ✓</Fmt>
    <Fmt x={60} y={246} size={10.5} fill="#fcd34d" anchor="start">at −20% C corner: 5.27 ms / 7.65 ms — still covers ✓</Fmt>
    {/* B 595 LEDs */}
    <Fmt x={430} y={68} size={12.5} fill="#4ade80" anchor="start">B · 74HC595 LED ARRAY</Fmt>
    <IcBox x={450} y={92} w={110} h={56} label="74HC595" />
    <Fmt x={505} y={86} size={10} fill="#94a3b8" weight={500}>Q0 = pin 15</Fmt>
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <Wire x1={560} y1={106 + i * 18} x2={600} y2={106 + i * 18} stroke="#fcd34d" />
        <rect x={600} y={99 + i * 18} width={26} height={14} rx={3} fill="none" stroke="#f8fafc" strokeWidth="1.8" />
        <path d={`M 632 ${100 + i * 18} L 646 ${107 + i * 18} L 632 ${114 + i * 18} Z`} fill="none" stroke="#fcd34d" strokeWidth="1.8" />
        <Wire x1={646} y1={107 + i * 18} x2={676} y2={107 + i * 18} stroke="#94a3b8" />
        <circle cx={676} cy={107 + i * 18} r="3" fill="#94a3b8" />
      </g>
    ))}
    {/* E-LIBL-003: every drawn LED branch returns to GND — common return bus at x=676 down to a ground symbol (previously each branch ended at the LED with only an invisible strokeWidth-0 segment). */}
    <Wire x1={676} y1={107} x2={676} y2={152} stroke="#94a3b8" />
    <SvgGround x={676} y={152} />
    <Fmt x={692} y={156} size={9.5} fill="#94a3b8" anchor="start" weight={500}>GND</Fmt>
    <Fmt x={700} y={96} size={10} fill="#e2e8f0" anchor="start">x8: 1 kΩ + LED</Fmt>
    <Fmt x={620} y={176} size={10.5} fill="#4ade80">3 mA each (recommended class) · Σ 24 mA pkg ✓</Fmt>
    <Fmt x={620} y={196} size={10.5} fill="#f87171">abuse case: 20 mA each → Σ 160 mA ✗</Fmt>
    {/* C bus waveform */}
    <Fmt x={60} y={276} size={12.5} fill="#c084fc" anchor="start">C · OPEN-DRAIN BUS — ONLY THE RESISTOR PULLS UP (Rp 4.7 kΩ)</Fmt>
    <line x1={60} y1={404} x2={740} y2={404} stroke="#64748b" strokeWidth="1.6" />
    <path d="M 60 324 L 240 324 L 240 396 C 300 396 330 346 430 330 L 560 326 L 560 396 C 620 396 650 346 740 330" fill="none" stroke="#c084fc" strokeWidth="2.4" />
    <Fmt x={62} y={312} size={10.5} fill="#c084fc" anchor="start">bus voltage: released → RC rise (398 ns of 1000 ns budget)</Fmt>
    <Fmt x={330} y={420} size={10.5} fill="#94a3b8" weight={500}>driver pulls down fast · resistor recharges Cb slowly — the window prices both</Fmt>
    <rect x={40} y={440} width={720} height={112} rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
    <Fmt x={400} y={466} size={12.5} fill="#f8fafc">THE FLAGSHIP HABIT — SAME SKELETON, EVERY DESIGN</Fmt>
    <Fmt x={60} y={492} size={11.5} fill="#4ade80" anchor="start">1 · Ideal law with the design's own numbers (threshold times / LED current / window)</Fmt>
    <Fmt x={60} y={516} size={11.5} fill="#fcd34d" anchor="start">2 · Real limits at the CORNER (tolerance · per-pin AND package · both window ends)</Fmt>
    <Fmt x={60} y={540} size={11.5} fill="#38bdf8" anchor="start">3 · Verdict with its margin named — never a bare "it works"</Fmt>
    <FormulaPanel x={70} y={566} w={660} lines={['A: worst-case 6.59 / 9.56 ms vs 5 ms bounce · B: 1 kΩ/LED, 24 mA total · C: 398 ns, 0.62 mA LOW']} />
  </svg>
);

// ============================================================================
// DIAGRAM 7 — FAILURE & TROUBLESHOOTING
// ============================================================================
const FailPanel = ({ x, y, title, c, children }: any) => (
  <g>
    <rect x={x} y={y} width={368} height={200} rx="10" fill="#0f172a" stroke={c} strokeWidth="1.6" />
    <Fmt x={x + 184} y={y + 26} size={12} fill={c}>{title}</Fmt>
    {children}
  </g>
);
const DiagramFailure = () => (
  <svg viewBox="0 0 800 560" className="w-full h-auto select-none">
    <rect width="800" height="560" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16.5} fill="#f8fafc">FAILURE MODES — FOUR BUDGET VIOLATIONS, NONE CURED BY SWAPPING THE IC</Fmt>
    <FailPanel x={24} y={56} title="FLOATING INPUT" c="#f87171">
      <rect x={56} y={104} width={60} height={44} rx={6} fill="#1e293b" stroke="#f8fafc" strokeWidth="2" />
      <Fmt x={86} y={130} size={10.5} fill="#f8fafc">CMOS IN</Fmt>
      <Wire x1={36} y1={126} x2={56} y2={126} stroke="#f87171" />
      <Fmt x={128} y={130} size={10} fill="#f87171" anchor="start">nothing connected…</Fmt>
      <Fmt x={48} y={178} size={10.5} fill="#e2e8f0" anchor="start" weight={500}>input parks mid-rail → both FETs ON</Fmt>
      <Fmt x={48} y={198} size={10.5} fill="#e2e8f0" anchor="start" weight={500}>ICC: µA class → mA class · warm pkg</Fmt>
      <Fmt x={48} y={218} size={10.5} fill="#4ade80" anchor="start" weight={500}>fix: tie or pull EVERY input (FM-1)</Fmt>
    </FailPanel>
    <FailPanel x={408} y={56} title="LATCH-UP" c="#c084fc">
      <Fmt x={600} y={108} size={10.5} fill="#e2e8f0" weight={500}>pin driven beyond rail of UNPOWERED IC</Fmt>
      <path d="M 470 150 L 540 150 L 540 128 L 640 128" fill="none" stroke="#c084fc" strokeWidth="2.2" />
      <Fmt x={472} y={140} size={10} fill="#c084fc" anchor="start">signal in</Fmt>
      <Fmt x={600} y={182} size={10.5} fill="#f87171" weight={500}>parasitic PNPN fires: VCC—GND short in die</Fmt>
      <Fmt x={600} y={204} size={10.5} fill="#4ade80" weight={500}>fix: series R / Ioff parts / sequencing (FM-2)</Fmt>
    </FailPanel>
    <FailPanel x={24} y={276} title="GROUND BOUNCE" c="#fcd34d">
      <line x1={48} y1={392} x2={368} y2={392} stroke="#64748b" strokeWidth="1.6" />
      <path d="M 48 386 L 150 386 L 168 356 L 196 392 L 220 386 L 368 386" fill="none" stroke="#fcd34d" strokeWidth="2.4" />
      <Fmt x={216} y={344} size={10.5} fill="#fcd34d">die ground lifts 64 mV (worked est.)</Fmt>
      <Fmt x={216} y={424} size={10.5} fill="#e2e8f0" weight={500}>= 21% of TTL NML 0.3 V — spent by inductance</Fmt>
      <Fmt x={216} y={446} size={10.5} fill="#4ade80" weight={500}>fix: 100 nF AT pins · plane return · slower edges</Fmt>
    </FailPanel>
    <FailPanel x={408} y={276} title="MIXED FAMILIES" c="#4ade80">
      <line x1={440} y1={360} x2={760} y2={360} stroke="#f87171" strokeWidth="2.2" />
      <Fmt x={446} y={350} size={10.5} fill="#f87171" anchor="start">HC VIH ≈ 3.5 V class</Fmt>
      <line x1={440} y1={396} x2={760} y2={396} stroke="#fcd34d" strokeWidth="2.2" strokeDasharray="6 4" />
      <Fmt x={446} y={416} size={10.5} fill="#fcd34d" anchor="start">LS VOH only 2.7 V — gap = −0.8 V margin</Fmt>
      <Fmt x={600} y={446} size={10.5} fill="#4ade80" weight={500}>fix the PAIRING: HCT / pull-up / translator</Fmt>
    </FailPanel>
    <FormulaPanel x={70} y={492} w={660} lines={['Troubleshoot order: POWER → INPUTS DEFINED → LEVELS → TIME → TOGETHER']} />
  </svg>
);

// ============================================================================
// DIAGRAM 8 — SELECTION, DIVIDER INTERFACE, PROJECTS
// ============================================================================
const DiagramSelection = () => (
  <svg viewBox="0 0 800 620" className="w-full h-auto select-none">
    <rect width="800" height="620" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16.5} fill="#f8fafc">SELECTION WORKFLOW & THE 12 V → 5 V INTERFACE, VERIFIED</Fmt>
    <Fmt x={185} y={66} size={13} fill="#38bdf8">SIX QUESTIONS (Lesson 8)</Fmt>
    {['Q1 supply window? (rails, extremes)', 'Q2 threshold pairing? (both margins)', 'Q3 speed? (tpd maxima budget)', 'Q4 drive + PACKAGE total?', 'Q5 input discipline / unpowered?', 'Q6 functions available + buyable?'].map((q, i) => (
      <g key={i}>
        <rect x={45} y={82 + i * 52} width={280} height={38} rx={8} fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <Fmt x={185} y={106 + i * 52} size={10.5} fill="#e2e8f0" weight={500}>{q}</Fmt>
        {i < 5 && <line x1={185} y1={120 + i * 52} x2={185} y2={134 + i * 52} stroke="#64748b" strokeWidth="2" />}
      </g>
    ))}
    <Fmt x={590} y={66} size={13} fill="#fcd34d">DIVIDER INTERFACE — BOTH STATES</Fmt>
    <Wire x1={420} y1={130} x2={500} y2={130} stroke="#f87171" />
    <Fmt x={422} y={118} size={10.5} fill="#f87171" anchor="start">CD4000 OUT</Fmt>
    <rect x={500} y={116} width={64} height={28} rx={4} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
    <Fmt x={532} y={108} size={10.5} fill="#e2e8f0">R1 15 kΩ</Fmt>
    <Wire x1={564} y1={130} x2={640} y2={130} stroke="#fcd34d" />
    <SvgDot x={600} y={130} />
    <IcBox x={640} y={102} w={100} h={56} label="74HC IN" />
    <Wire x1={600} y1={130} x2={600} y2={180} />
    <rect x={591} y={180} width={18} height={40} rx={3} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
    <Fmt x={618} y={204} size={10.5} fill="#e2e8f0" anchor="start">R2 10 kΩ</Fmt>
    <Wire x1={600} y1={220} x2={600} y2={244} /><SvgGround x={600} y={244} />
    <Fmt x={590} y={292} size={11} fill="#4ade80" weight={500}>HIGH: 11.9 x 0.4 = 4.76 V ✓ (&gt; VIH 3.5, &lt; window ~5.5)</Fmt>
    <Fmt x={590} y={314} size={11} fill="#4ade80" weight={500}>LOW: 0.05 x 0.4 = 0.02 V ✓ · Idiv 0.48 mA</Fmt>
    <Fmt x={590} y={344} size={10.5} fill="#f87171" weight={500}>10k/10k would give 5.95 V — window VIOLATION</Fmt>
    <Fmt x={590} y={392} size={13} fill="#4ade80">PROJECTS VERIFY CALCULATORS</Fmt>
    <Fmt x={420} y={418} size={10.5} fill="#e2e8f0" anchor="start" weight={500}>P1 debounce ↔ Calc 5 · P2 595 audit ↔ Calc 2</Fmt>
    <Fmt x={420} y={438} size={10.5} fill="#e2e8f0" anchor="start" weight={500}>P3 bus ↔ Calc 3 · P4 thresholds ↔ Lesson 1</Fmt>
    <Fmt x={420} y={458} size={10.5} fill="#e2e8f0" anchor="start" weight={500}>P5 bounce ↔ Lesson 7 · P6 interfaces ↔ Calc 1</Fmt>
    <Fmt x={590} y={488} size={10.5} fill="#94a3b8" weight={500}>a project is complete when a MEASURED number</Fmt>
    <Fmt x={590} y={506} size={10.5} fill="#94a3b8" weight={500}>is filed next to its COMPUTED partner</Fmt>
    <FormulaPanel x={70} y={530} w={660} lines={['Selection = elimination with numbers · two margins + one window per boundary']} />
  </svg>
);

// ============================================================================
// CARD COMPONENT — dedicated case for EVERY logic diagram spec.
// Prop contract mirrors PowerSchematicsCard exactly.
// ============================================================================
interface LogicSchematicsCardProps {
  diagram: ComponentCircuitDiagramSpec;
  onOpenCalculator?: (calculatorId: string) => void;
  onOpenWorkbench?: (presetId: string) => void;
}

export function LogicSchematicsCard({ diagram, onOpenCalculator }: LogicSchematicsCardProps) {
  const spec = LOG_CIRCUIT_DIAGRAMS.find((d) => d.id === diagram.id) || diagram;
  const diagramId = spec.id;
  return (
    <div className="bg-slate-950 border-2 border-slate-800 rounded-2xl overflow-hidden shadow-2xl my-6 text-left w-full">
      <div className="bg-slate-900 px-5 py-4 border-b border-slate-800 flex flex-wrap justify-between items-center gap-3">
        <div>
          <h4 className="text-white font-black text-base md:text-lg font-mono tracking-tight">{spec.title}</h4>
          <p className="text-slate-400 text-xs md:text-sm font-medium mt-0.5">{spec.subtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="bg-sky-950 text-sky-400 border border-sky-800/60 text-[10px] font-black font-mono px-2.5 py-1 rounded-md uppercase tracking-wider">{spec.topologyCategory}</span>
          {spec.linkedCalculatorId && onOpenCalculator && (
            <button
              type="button"
              onClick={() => onOpenCalculator(spec.linkedCalculatorId!)}
              className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-mono"
            >
              Open Linked Calculator
            </button>
          )}
        </div>
      </div>
      <div className="p-3 bg-slate-950">
        {(() => {
          switch (diagramId) {
            case 'diag-log-01-logic-levels-noise-margins': return <DiagramLevels />;
            case 'diag-log-02-packages-pin-identification': return <DiagramPackages />;
            case 'diag-log-03-mathematical-model': return <DiagramModel />;
            case 'diag-log-04-types-variants-gallery': return <DiagramGallery />;
            case 'diag-log-05-datasheet-curves-limits': return <DiagramDatasheet />;
            case 'diag-log-06-flagship-applications': return <DiagramFlagship />;
            case 'diag-log-07-failure-troubleshooting': return <DiagramFailure />;
            case 'diag-log-08-selection-projects': return <DiagramSelection />;
            default: return <DiagramLevels />;
          }
        })()}
      </div>
      <div className="bg-slate-900/80 px-5 py-4 border-t border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
        <div>
          <span className="text-sky-400 font-black uppercase tracking-wider block mb-1.5">Components & Node Voltages</span>
          <ul className="space-y-1 text-slate-300">
            {spec.components.map((c, idx) => (<li key={idx}><strong className="text-white">{c.refDes}:</strong> {c.value} — {c.description}</li>))}
            {spec.nodeVoltages.map((n, idx) => (<li key={`nv-${idx}`}><strong className="text-amber-400">{n.nodeName}:</strong> {n.nominalValue} ({n.meaning})</li>))}
          </ul>
        </div>
        <div>
          <span className="text-emerald-400 font-black uppercase tracking-wider block mb-1.5">Engineering Analysis</span>
          <p className="text-slate-300 leading-relaxed">{spec.engineeringExplanation}</p>
          {spec.designPitfalls.map((p, idx) => (<p key={idx} className="text-rose-400 font-bold mt-1.5">⚠ {p}</p>))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// INTERACTIVE DIAGRAM SELECTOR
// ============================================================================
export function LogicInteractiveDiagrams() {
  const [activeId, setActiveId] = useState<string>('diag-log-01-logic-levels-noise-margins');
  const activeSpec: ComponentCircuitDiagramSpec = LOG_CIRCUIT_DIAGRAMS.find((d) => d.id === activeId) || LOG_CIRCUIT_DIAGRAMS[0];
  return (
    <div className="space-y-6 text-left animate-fadeIn w-full">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <span className="text-xl">🔌</span> Interactive Circuit Topology & Datasheet Explorer — Logic & Digital (8 Diagrams)
        </h3>
        <p className="text-slate-600 dark:text-slate-400 text-xs md:text-sm mt-1 leading-relaxed">
          Select any of the 8 professional logic diagrams. Every diagram is hand-drawn for this chapter with complete labels,
          supply rails and grounds, node voltages and the lesson's own worked numbers in the formula panel — including the full
          74HC00 and 74HC595 DIP pinout drawings.
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          {LOG_CIRCUIT_DIAGRAMS.map((d) => (
            <button key={d.id} onClick={() => setActiveId(d.id)}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border ${activeId === d.id ? 'bg-sky-600 text-white border-sky-600 shadow-md' : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
              {d.title.split(':')[0]}: {d.title.split(':')[1]?.trim().split(' ').slice(0, 3).join(' ') || ''}
            </button>
          ))}
        </div>
      </div>
      <LogicSchematicsCard diagram={activeSpec} />
    </div>
  );
}

