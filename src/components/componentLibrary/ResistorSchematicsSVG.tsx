import React from 'react';
import type { ComponentCircuitDiagramSpec, ResistorDiagramId } from '../../lib/componentLibrary/types';
import { Cpu, Zap, AlertTriangle, ArrowRight } from 'lucide-react';

interface ResistorSchematicsSVGProps {
  diagram: ComponentCircuitDiagramSpec;
  onOpenCalculator?: (calcId: string) => void;
  onOpenWorkbench?: (presetId: string) => void;
}

export const ResistorSchematicGraphic: React.FC<{ diagramId: ResistorDiagramId }> = ({ diagramId }) => {
  switch (diagramId) {
    case 'diag-res-01-led-current-limiter':
      return (
        <svg viewBox="0 -30 680 378" className="w-full h-auto bg-slate-950/90 rounded-lg border border-slate-800">
          <text x="20" y="-10" fill="#fbbf24" fontSize="12" fontFamily="monospace" fontWeight="bold">LED Current Limiter — R1 Drops V_CC − V_F at I_F = 10 mA</text>
          
          {/* Grid lines */}
          <defs>
            <pattern id="grid-res-01" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(148,163,184,0.06)" strokeWidth="1" />
            </pattern>
            <marker id="arrow-res-01" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
            </marker>
          </defs>
          <rect width="680" height="280" fill="url(#grid-res-01)" />

          {/* Supply +VCC = +5.0V */}
          <circle cx="110" cy="60" r="6" fill="#10b981" />
          <text x="80" y="42" fill="#10b981" fontSize="13" fontFamily="monospace" fontWeight="bold">
            +V_CC = +5.00 V
          </text>
          <line x1="110" y1="66" x2="110" y2="110" stroke="#e2e8f0" strokeWidth="2.5" />
          <line x1="110" y1="110" x2="210" y2="110" stroke="#e2e8f0" strokeWidth="2.5" />

          {/* Current Arrow I_F */}
          <line x1="135" y1="92" x2="195" y2="92" stroke="#38bdf8" strokeWidth="2" markerEnd="url(#arrow-res-01)" />
          <text x="130" y="82" fill="#38bdf8" fontSize="12" fontFamily="monospace" fontWeight="bold">
            I_F = 10.0 mA
          </text>

          {/* Resistor R1 Zig-Zag */}
          <polyline
            points="210,110 220,96 236,124 252,96 268,124 284,96 300,124 310,110"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="3"
          />
          <text x="235" y="75" fill="#f59e0b" fontSize="13" fontFamily="monospace" fontWeight="bold">
            R1 = 300 Ω
          </text>
          <text x="220" y="145" fill="#cbd5e1" fontSize="11" fontFamily="monospace">
            V_R1 = 3.00 V | P = 30 mW
          </text>

          {/* Wire to Node V_ANODE */}
          <line x1="310" y1="110" x2="450" y2="110" stroke="#e2e8f0" strokeWidth="2.5" />
          <circle cx="380" cy="110" r="4" fill="#38bdf8" />
          <text x="345" y="95" fill="#38bdf8" fontSize="12" fontFamily="monospace" fontWeight="bold">
            V_A = +2.00 V
          </text>

          {/* Down through LED D1 */}
          <line x1="450" y1="110" x2="450" y2="145" stroke="#e2e8f0" strokeWidth="2.5" />
          {/* LED Triangle */}
          <polygon points="434,145 466,145 450,175" fill="rgba(239,68,68,0.25)" stroke="#ef4444" strokeWidth="2.5" />
          {/* Cathode Bar */}
          <line x1="432" y1="175" x2="468" y2="175" stroke="#ef4444" strokeWidth="3" />
          {/* Light Emission Arrows */}
          <line x1="474" y1="152" x2="494" y2="140" stroke="#ef4444" strokeWidth="1.8" />
          <line x1="478" y1="164" x2="498" y2="152" stroke="#ef4444" strokeWidth="1.8" />
          <text x="505" y="158" fill="#fca5a5" fontSize="13" fontFamily="monospace" fontWeight="bold">
            D1 (Red LED)
          </text>
          <text x="505" y="176" fill="#cbd5e1" fontSize="11" fontFamily="monospace">
            V_F = 2.00 V @ 10 mA
          </text>

          {/* Wire to GND */}
          <line x1="450" y1="175" x2="450" y2="225" stroke="#e2e8f0" strokeWidth="2.5" />
          {/* Ground Symbol */}
          <line x1="432" y1="225" x2="468" y2="225" stroke="#94a3b8" strokeWidth="2.5" />
          <line x1="438" y1="233" x2="462" y2="233" stroke="#94a3b8" strokeWidth="2.5" />
          <line x1="445" y1="241" x2="455" y2="241" stroke="#94a3b8" strokeWidth="2.5" />
          <text x="415" y="260" fill="#94a3b8" fontSize="12" fontFamily="monospace">
            GND (0.00 V)
          </text>
        
          <rect x="16" y="290" width="648" height="50" rx="8" fill="#0f172a" stroke="#b45309" strokeWidth="1.5" />
            <text x="28" y="310" fill="#fbbf24" fontSize="10" fontFamily="monospace" fontWeight="bold">FORMULA — R1 = (V_CC − V_F) ÷ I_F = (5.00 − 2.00) V ÷ 10.0 mA = 300 Ω</text>
            <text x="28" y="326" fill="#e2e8f0" fontSize="10" fontFamily="monospace">Check: V_R1 = 3.00 V · P_R1 = V × I = 3.00 V × 10.0 mA = 30 mW (0.25 W part: 8× margin)</text>
        </svg>
      );

    case 'diag-res-02-voltage-divider-loaded':
      return (
        <svg viewBox="0 -30 680 408" className="w-full h-auto bg-slate-950/90 rounded-lg border border-slate-800">
          <text x="20" y="-10" fill="#fbbf24" fontSize="12" fontFamily="monospace" fontWeight="bold">Loaded Voltage Divider — R_L Parallels R2 and Sags V_OUT</text>
          
          <defs>
            <marker id="arrow-res-02" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
            </marker>
          </defs>
          {/* +V_IN */}
          <circle cx="200" cy="35" r="6" fill="#10b981" />
          <text x="140" y="24" fill="#10b981" fontSize="13" fontFamily="monospace" fontWeight="bold">
            +V_IN = +10.00 V
          </text>
          <line x1="200" y1="41" x2="200" y2="65" stroke="#e2e8f0" strokeWidth="2.5" />

          {/* R1 Vertical */}
          <polyline
            points="200,65 188,73 212,85 188,97 212,109 188,121 212,133 200,141"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="3"
          />
          <text x="80" y="100" fill="#f59e0b" fontSize="13" fontFamily="monospace" fontWeight="bold">
            R1 = 10.0 kΩ
          </text>
          <text x="70" y="118" fill="#38bdf8" fontSize="11" fontFamily="monospace">
            I_1 = 0.60 mA ↓
          </text>

          {/* Midpoint Node V_OUT */}
          <line x1="200" y1="141" x2="200" y2="180" stroke="#e2e8f0" strokeWidth="2.5" />
          <circle cx="200" cy="160" r="5" fill="#38bdf8" />
          <line x1="200" y1="160" x2="440" y2="160" stroke="#e2e8f0" strokeWidth="2.5" />

          {/* V_OUT label box */}
          <rect x="235" y="112" width="235" height="40" rx="5" fill="rgba(15,23,42,0.9)" stroke="#38bdf8" strokeWidth="1.5" />
          <text x="245" y="129" fill="#38bdf8" fontSize="12" fontFamily="monospace" fontWeight="bold">
            V_OUT (Unloaded) = +5.00 V
          </text>
          <text x="245" y="145" fill="#fbbf24" fontSize="12" fontFamily="monospace" fontWeight="bold">
            V_OUT (Loaded)   = +4.00 V
          </text>

          {/* R2 Vertical (Lower Arm) */}
          <polyline
            points="200,180 188,188 212,200 188,212 212,224 188,236 212,248 200,256"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="3"
          />
          <text x="75" y="215" fill="#f59e0b" fontSize="13" fontFamily="monospace" fontWeight="bold">
            R2 = 10.0 kΩ
          </text>
          <text x="75" y="233" fill="#38bdf8" fontSize="11" fontFamily="monospace">
            I_2 = 0.40 mA ↓
          </text>
          <line x1="200" y1="256" x2="200" y2="275" stroke="#e2e8f0" strokeWidth="2.5" />

          {/* R_L Vertical (Connected Load) */}
          <line x1="440" y1="160" x2="440" y2="180" stroke="#94a3b8" strokeDasharray="4 2" strokeWidth="2.5" />
          <polyline
            points="440,180 428,188 452,200 428,212 452,224 428,236 452,248 440,256"
            fill="none"
            stroke="#a855f7"
            strokeWidth="3"
          />
          <text x="468" y="210" fill="#c084fc" fontSize="13" fontFamily="monospace" fontWeight="bold">
            R_L = 20.0 kΩ (Load)
          </text>
          <text x="468" y="228" fill="#38bdf8" fontSize="11" fontFamily="monospace">
            I_L = 0.20 mA ↓
          </text>
          <text x="468" y="246" fill="#94a3b8" fontSize="11" fontFamily="monospace">
            R2 || R_L = 6.67 kΩ
          </text>
          <line x1="440" y1="256" x2="440" y2="275" stroke="#e2e8f0" strokeWidth="2.5" />

          {/* Common Ground Bus */}
          <line x1="170" y1="275" x2="470" y2="275" stroke="#94a3b8" strokeWidth="2.5" />
          <line x1="305" y1="275" x2="335" y2="275" stroke="#94a3b8" strokeWidth="3" />
          <line x1="311" y1="283" x2="329" y2="283" stroke="#94a3b8" strokeWidth="2.5" />
          <line x1="316" y1="291" x2="324" y2="291" stroke="#94a3b8" strokeWidth="2.5" />
          <text x="275" y="305" fill="#94a3b8" fontSize="12" fontFamily="monospace">
            GND (0.00 V)
          </text>
        
          <rect x="16" y="320" width="648" height="50" rx="8" fill="#0f172a" stroke="#b45309" strokeWidth="1.5" />
            <text x="28" y="340" fill="#fbbf24" fontSize="10" fontFamily="monospace" fontWeight="bold">FORMULA — Unloaded: V_OUT = V_IN × R2 ÷ (R1 + R2) = 10.0 × 10 ÷ 20 = 5.00 V</text>
            <text x="28" y="356" fill="#e2e8f0" fontSize="10" fontFamily="monospace">Loaded: R2 ∥ R_L = 6.67 kΩ → V_OUT = 10.0 × 6.67 ÷ 16.67 = 4.00 V · KCL: I_1 = I_2 + I_L</text>
        </svg>
      );

    case 'diag-res-03-digital-pull-up':
      return (
        <svg viewBox="0 -30 680 388" className="w-full h-auto bg-slate-950/90 rounded-lg border border-slate-800">
          <text x="20" y="-10" fill="#fbbf24" fontSize="12" fontFamily="monospace" fontWeight="bold">Pull-Up Resistor — GPIO Defaults HIGH, Switch Pulls LOW</text>
          
          <circle cx="220" cy="35" r="6" fill="#10b981" />
          <text x="155" y="24" fill="#10b981" fontSize="13" fontFamily="monospace" fontWeight="bold">
            +V_DD = +3.30 V
          </text>
          <line x1="220" y1="41" x2="220" y2="65" stroke="#e2e8f0" strokeWidth="2.5" />

          {/* Pull-Up Resistor R_PU */}
          <polyline
            points="220,65 208,73 232,85 208,97 232,109 208,121 232,133 220,141"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="3"
          />
          <text x="85" y="102" fill="#f59e0b" fontSize="13" fontFamily="monospace" fontWeight="bold">
            R_PU = 10.0 kΩ
          </text>
          <text x="85" y="120" fill="#cbd5e1" fontSize="11" fontFamily="monospace">
            Pull-Up Resistor
          </text>

          {/* GPIO Node */}
          <line x1="220" y1="141" x2="220" y2="180" stroke="#e2e8f0" strokeWidth="2.5" />
          <circle cx="220" cy="160" r="5" fill="#38bdf8" />
          <line x1="220" y1="160" x2="430" y2="160" stroke="#38bdf8" strokeWidth="2.5" />

          {/* MCU Block */}
          <rect x="430" y="120" width="190" height="80" rx="6" fill="rgba(30,41,59,0.9)" stroke="#38bdf8" strokeWidth="2" />
          <text x="450" y="148" fill="#38bdf8" fontSize="13" fontFamily="monospace" fontWeight="bold">
            MCU GPIO_IN Pin
          </text>
          <text x="450" y="168" fill="#cbd5e1" fontSize="11" fontFamily="monospace">
            SW1 Open  → +3.30V (1)
          </text>
          <text x="450" y="185" fill="#fbbf24" fontSize="11" fontFamily="monospace">
            SW1 Closed → 0.00V (0)
          </text>

          {/* Active-Low Switch SW1 to GND */}
          <circle cx="220" cy="180" r="4" fill="#e2e8f0" />
          <line x1="220" y1="180" x2="245" y2="215" stroke="#10b981" strokeWidth="3" />
          <circle cx="220" cy="220" r="4" fill="#e2e8f0" />
          <text x="105" y="205" fill="#10b981" fontSize="13" fontFamily="monospace" fontWeight="bold">
            SW1 (Active-Low)
          </text>
          <line x1="220" y1="224" x2="220" y2="250" stroke="#e2e8f0" strokeWidth="2.5" />

          {/* Ground */}
          <line x1="202" y1="250" x2="238" y2="250" stroke="#94a3b8" strokeWidth="2.5" />
          <line x1="208" y1="258" x2="232" y2="258" stroke="#94a3b8" strokeWidth="2.5" />
          <line x1="215" y1="266" x2="225" y2="266" stroke="#94a3b8" strokeWidth="2.5" />
          <text x="185" y="282" fill="#94a3b8" fontSize="12" fontFamily="monospace">
            GND (0.00 V)
          </text>
        
          <rect x="16" y="300" width="648" height="50" rx="8" fill="#0f172a" stroke="#b45309" strokeWidth="1.5" />
            <text x="28" y="320" fill="#fbbf24" fontSize="10" fontFamily="monospace" fontWeight="bold">FORMULA — SW1 closed: I_PU = V_DD ÷ R_PU = 3.30 V ÷ 10.0 kΩ = 0.33 mA (SW1 open: ≈ 0 A)</text>
            <text x="28" y="336" fill="#e2e8f0" fontSize="10" fontFamily="monospace">States: SW1 open → V_GPIO = +3.30 V (Logic 1) · SW1 closed → V_GPIO = 0.00 V (Logic 0)</text>
        </svg>
      );

    case 'diag-res-04-digital-pull-down':
      return (
        <svg viewBox="0 -30 680 388" className="w-full h-auto bg-slate-950/90 rounded-lg border border-slate-800">
          <text x="20" y="-10" fill="#fbbf24" fontSize="12" fontFamily="monospace" fontWeight="bold">Pull-Down Resistor — GPIO Defaults LOW, Switch Drives HIGH</text>
          
          <circle cx="220" cy="35" r="6" fill="#10b981" />
          <text x="155" y="24" fill="#10b981" fontSize="13" fontFamily="monospace" fontWeight="bold">
            +V_DD = +3.30 V
          </text>
          <line x1="220" y1="41" x2="220" y2="75" stroke="#e2e8f0" strokeWidth="2.5" />

          {/* Active-High Switch SW1 at Top */}
          <circle cx="220" cy="75" r="4" fill="#e2e8f0" />
          <line x1="220" y1="75" x2="245" y2="110" stroke="#10b981" strokeWidth="3" />
          <circle cx="220" cy="115" r="4" fill="#e2e8f0" />
          <text x="90" y="98" fill="#10b981" fontSize="13" fontFamily="monospace" fontWeight="bold">
            SW1 (Active-High)
          </text>

          {/* GPIO Node */}
          <line x1="220" y1="119" x2="220" y2="165" stroke="#e2e8f0" strokeWidth="2.5" />
          <circle cx="220" cy="145" r="5" fill="#38bdf8" />
          <line x1="220" y1="145" x2="430" y2="145" stroke="#38bdf8" strokeWidth="2.5" />

          {/* MCU Block */}
          <rect x="430" y="105" width="190" height="80" rx="6" fill="rgba(30,41,59,0.9)" stroke="#38bdf8" strokeWidth="2" />
          <text x="450" y="133" fill="#38bdf8" fontSize="13" fontFamily="monospace" fontWeight="bold">
            MCU GPIO_IN Pin
          </text>
          <text x="450" y="153" fill="#cbd5e1" fontSize="11" fontFamily="monospace">
            SW1 Open   → 0.00V (0)
          </text>
          <text x="450" y="170" fill="#10b981" fontSize="11" fontFamily="monospace">
            SW1 Closed → +3.30V (1)
          </text>

          {/* Pull-Down Resistor R_PD to GND */}
          <polyline
            points="220,165 208,173 232,185 208,197 232,209 208,221 232,233 220,241"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="3"
          />
          <text x="85" y="202" fill="#f59e0b" fontSize="13" fontFamily="monospace" fontWeight="bold">
            R_PD = 10.0 kΩ
          </text>
          <text x="80" y="220" fill="#cbd5e1" fontSize="11" fontFamily="monospace">
            Pull-Down Resistor
          </text>

          <line x1="220" y1="241" x2="220" y2="255" stroke="#e2e8f0" strokeWidth="2.5" />
          <line x1="202" y1="255" x2="238" y2="255" stroke="#94a3b8" strokeWidth="2.5" />
          <line x1="208" y1="263" x2="232" y2="263" stroke="#94a3b8" strokeWidth="2.5" />
          <line x1="215" y1="271" x2="225" y2="271" stroke="#94a3b8" strokeWidth="2.5" />
          <text x="185" y="285" fill="#94a3b8" fontSize="12" fontFamily="monospace">
            GND (0.00 V)
          </text>
        
          <rect x="16" y="300" width="648" height="50" rx="8" fill="#0f172a" stroke="#b45309" strokeWidth="1.5" />
            <text x="28" y="320" fill="#fbbf24" fontSize="10" fontFamily="monospace" fontWeight="bold">FORMULA — SW1 closed: I_PD = V_DD ÷ R_PD = 3.30 V ÷ 10.0 kΩ = 0.33 mA (SW1 open: ≈ 0 A)</text>
            <text x="28" y="336" fill="#e2e8f0" fontSize="10" fontFamily="monospace">States: SW1 open → V_GPIO = 0.00 V (Logic 0) · SW1 closed → V_GPIO = +3.30 V (Logic 1)</text>
        </svg>
      );

    case 'diag-res-05-bjt-base-bias':
      return (
        <svg viewBox="0 -30 680 408" className="w-full h-auto bg-slate-950/90 rounded-lg border border-slate-800">
          <text x="20" y="-10" fill="#fbbf24" fontSize="12" fontFamily="monospace" fontWeight="bold">NPN BJT Switch — Forced-β Saturation via R_B and R_C</text>
          
          {/* +VCC = +12.0V */}
          <circle cx="430" cy="30" r="6" fill="#10b981" />
          <text x="370" y="20" fill="#10b981" fontSize="13" fontFamily="monospace" fontWeight="bold">
            +V_CC = +12.0 V
          </text>
          <line x1="430" y1="36" x2="430" y2="55" stroke="#e2e8f0" strokeWidth="2.5" />

          {/* R_C Collector Resistor */}
          <polyline
            points="430,55 418,63 442,75 418,87 442,99 418,111 442,123 430,131"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="3"
          />
          <text x="455" y="88" fill="#f59e0b" fontSize="13" fontFamily="monospace" fontWeight="bold">
            R_C = 1.0 kΩ
          </text>
          <text x="455" y="106" fill="#38bdf8" fontSize="11" fontFamily="monospace">
            I_C = 11.85 mA ↓
          </text>

          {/* Collector Node */}
          <line x1="430" y1="131" x2="430" y2="155" stroke="#e2e8f0" strokeWidth="2.5" />
          <circle cx="430" cy="142" r="4" fill="#38bdf8" />
          <text x="445" y="146" fill="#38bdf8" fontSize="12" fontFamily="monospace" fontWeight="bold">
            V_CE(sat) ≈ 0.15 V
          </text>

          {/* NPN BJT Q1 Symbol */}
          <circle cx="410" cy="180" r="28" fill="rgba(30,41,59,0.5)" stroke="#94a3b8" strokeWidth="2" />
          <line x1="395" y1="162" x2="395" y2="198" stroke="#e2e8f0" strokeWidth="3.5" />
          <line x1="395" y1="172" x2="430" y2="155" stroke="#e2e8f0" strokeWidth="2.5" />
          <line x1="395" y1="188" x2="430" y2="205" stroke="#e2e8f0" strokeWidth="2.5" />
          {/* NPN Emitter Arrow */}
          <polygon points="430,205 418,204 423,195" fill="#e2e8f0" />
          <text x="450" y="185" fill="#e2e8f0" fontSize="13" fontFamily="monospace" fontWeight="bold">
            Q1 (2N3904 NPN)
          </text>

          {/* Base Input & R_B */}
          <circle cx="95" cy="180" r="5" fill="#10b981" />
          <text x="40" y="162" fill="#10b981" fontSize="12" fontFamily="monospace" fontWeight="bold">
            V_IN = +3.3V
          </text>
          <line x1="100" y1="180" x2="170" y2="180" stroke="#e2e8f0" strokeWidth="2.5" />
          <polyline
            points="170,180 178,168 190,192 202,168 214,192 226,168 238,192 246,180"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="3"
          />
          <text x="165" y="152" fill="#f59e0b" fontSize="13" fontFamily="monospace" fontWeight="bold">
            R_B = 2.2 kΩ
          </text>
          <text x="160" y="212" fill="#38bdf8" fontSize="11" fontFamily="monospace">
            I_B = 1.16 mA →
          </text>
          <line x1="246" y1="180" x2="395" y2="180" stroke="#e2e8f0" strokeWidth="2.5" />
          <circle cx="320" cy="180" r="4" fill="#38bdf8" />
          <text x="275" y="166" fill="#38bdf8" fontSize="11" fontFamily="monospace">
            V_B = +0.75 V
          </text>

          {/* R_BE Bleed Resistor */}
          <line x1="320" y1="180" x2="320" y2="205" stroke="#e2e8f0" strokeWidth="2" />
          <polyline
            points="320,205 312,211 328,220 312,229 328,238 320,245"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2.2"
          />
          <text x="225" y="232" fill="#cbd5e1" fontSize="11" fontFamily="monospace">
            R_BE = 47 kΩ
          </text>
          <line x1="320" y1="245" x2="320" y2="265" stroke="#e2e8f0" strokeWidth="2" />

          {/* Emitter to Ground */}
          <line x1="430" y1="205" x2="430" y2="265" stroke="#e2e8f0" strokeWidth="2.5" />
          <line x1="290" y1="265" x2="460" y2="265" stroke="#94a3b8" strokeWidth="2.5" />
          <line x1="360" y1="265" x2="390" y2="265" stroke="#94a3b8" strokeWidth="3" />
          <line x1="366" y1="273" x2="384" y2="273" stroke="#94a3b8" strokeWidth="2.5" />
          <line x1="371" y1="281" x2="379" y2="281" stroke="#94a3b8" strokeWidth="2.5" />
          <text x="335" y="298" fill="#94a3b8" fontSize="12" fontFamily="monospace">
            GND (0.00 V)
          </text>
        
          <rect x="16" y="320" width="648" height="50" rx="8" fill="#0f172a" stroke="#b45309" strokeWidth="1.5" />
            <text x="28" y="340" fill="#fbbf24" fontSize="10" fontFamily="monospace" fontWeight="bold">FORMULA — I_B = (V_IN − V_BE) ÷ R_B = (3.30 − 0.75) V ÷ 2.2 kΩ = 1.16 mA</text>
            <text x="28" y="356" fill="#e2e8f0" fontSize="10" fontFamily="monospace">I_C = (V_CC − V_CE(sat)) ÷ R_C = (12.0 − 0.15) V ÷ 1.0 kΩ = 11.85 mA · β_forced = 11.85 ÷ 1.16 ≈ 10.2</text>
        </svg>
      );

    case 'diag-res-06-mosfet-gate-drive':
      return (
        <svg viewBox="0 -30 680 408" className="w-full h-auto bg-slate-950/90 rounded-lg border border-slate-800">
          <text x="20" y="-10" fill="#fbbf24" fontSize="12" fontFamily="monospace" fontWeight="bold">MOSFET Gate Drive — Series R_G Damping + R_GS Bleed</text>
          
          {/* +V_BUS = +24.0V */}
          <circle cx="460" cy="30" r="6" fill="#10b981" />
          <text x="395" y="20" fill="#10b981" fontSize="13" fontFamily="monospace" fontWeight="bold">
            +V_BUS = +24.0 V
          </text>
          <line x1="460" y1="36" x2="460" y2="55" stroke="#e2e8f0" strokeWidth="2.5" />

          {/* R_LOAD = 12 Ω */}
          <polyline
            points="460,55 448,63 472,75 448,87 472,99 448,111 472,123 460,131"
            fill="none"
            stroke="#a855f7"
            strokeWidth="3"
          />
          <text x="485" y="88" fill="#c084fc" fontSize="13" fontFamily="monospace" fontWeight="bold">
            R_LOAD = 12 Ω
          </text>
          <text x="485" y="106" fill="#38bdf8" fontSize="11" fontFamily="monospace">
            I_D = 2.00 A ↓
          </text>
          <line x1="460" y1="131" x2="460" y2="160" stroke="#e2e8f0" strokeWidth="2.5" />

          {/* N-MOSFET Symbol */}
          <circle cx="440" cy="182" r="28" fill="rgba(30,41,59,0.5)" stroke="#94a3b8" strokeWidth="2" />
          {/* Gate Insulated Plate */}
          <line x1="418" y1="164" x2="418" y2="200" stroke="#e2e8f0" strokeWidth="3" />
          {/* Channel Bars */}
          <line x1="428" y1="162" x2="428" y2="172" stroke="#e2e8f0" strokeWidth="2.5" />
          <line x1="428" y1="177" x2="428" y2="187" stroke="#e2e8f0" strokeWidth="2.5" />
          <line x1="428" y1="192" x2="428" y2="202" stroke="#e2e8f0" strokeWidth="2.5" />
          <line x1="428" y1="166" x2="460" y2="160" stroke="#e2e8f0" strokeWidth="2.5" />
          <line x1="428" y1="198" x2="460" y2="205" stroke="#e2e8f0" strokeWidth="2.5" />
          <text x="480" y="185" fill="#e2e8f0" fontSize="13" fontFamily="monospace" fontWeight="bold">
            Q1 (N-MOSFET)
          </text>

          {/* Gate Driver Output V_DRV */}
          <rect x="30" y="162" width="110" height="36" rx="4" fill="rgba(16,185,129,0.15)" stroke="#10b981" strokeWidth="2" />
          <text x="42" y="184" fill="#10b981" fontSize="12" fontFamily="monospace" fontWeight="bold">
            V_DRV 0/10V
          </text>
          <line x1="140" y1="180" x2="235" y2="180" stroke="#e2e8f0" strokeWidth="2.5" />

          {/* R_GS Pull-Down on Driver Side of R_G */}
          <circle cx="190" cy="180" r="4" fill="#38bdf8" />
          <line x1="190" y1="180" x2="190" y2="202" stroke="#e2e8f0" strokeWidth="2.2" />
          <polyline
            points="190,202 180,209 200,219 180,229 200,239 190,247"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2.5"
          />
          <text x="72" y="222" fill="#f59e0b" fontSize="12" fontFamily="monospace" fontWeight="bold">
            R_GS = 47 kΩ
          </text>
          <text x="65" y="238" fill="#cbd5e1" fontSize="11" fontFamily="monospace">
            (Bleed Pull-Down)
          </text>
          <line x1="190" y1="247" x2="190" y2="265" stroke="#e2e8f0" strokeWidth="2.2" />

          {/* Series Gate Damping Resistor R_G */}
          <polyline
            points="235,180 245,168 259,192 273,168 287,192 301,168 315,192 325,180"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="3"
          />
          <text x="235" y="150" fill="#f59e0b" fontSize="13" fontFamily="monospace" fontWeight="bold">
            R_G = 10 Ω (Series)
          </text>
          <text x="230" y="133" fill="#38bdf8" fontSize="11" fontFamily="monospace">
            Damps L_G·C_iss Ringing
          </text>
          <line x1="325" y1="180" x2="418" y2="180" stroke="#e2e8f0" strokeWidth="2.5" />

          {/* Source & Return Ground */}
          <line x1="460" y1="205" x2="460" y2="265" stroke="#e2e8f0" strokeWidth="2.5" />
          <line x1="160" y1="265" x2="480" y2="265" stroke="#94a3b8" strokeWidth="2.5" />
          <line x1="315" y1="265" x2="345" y2="265" stroke="#94a3b8" strokeWidth="3" />
          <line x1="321" y1="273" x2="339" y2="273" stroke="#94a3b8" strokeWidth="2.5" />
          <line x1="326" y1="281" x2="334" y2="281" stroke="#94a3b8" strokeWidth="2.5" />
          <text x="275" y="298" fill="#94a3b8" fontSize="12" fontFamily="monospace">
            Kelvin Source GND (0 V)
          </text>
        
          <rect x="16" y="320" width="648" height="50" rx="8" fill="#0f172a" stroke="#b45309" strokeWidth="1.5" />
            <text x="28" y="340" fill="#fbbf24" fontSize="10" fontFamily="monospace" fontWeight="bold">FORMULA — I_D = V_BUS ÷ R_LOAD = 24.0 V ÷ 12 Ω = 2.00 A · V_DS(on) = +0.04 V (spec)</text>
            <text x="28" y="356" fill="#e2e8f0" fontSize="10" fontFamily="monospace">Gate edge: I_G(peak) ≈ ±0.85 A for ~35 ns charging C_iss (spec) · DC gate current = 0 A</text>
        </svg>
      );

    case 'diag-res-07-rc-lowpass-filter':
      return (
        <svg viewBox="0 -30 680 378" className="w-full h-auto bg-slate-950/90 rounded-lg border border-slate-800">
          <text x="20" y="-10" fill="#fbbf24" fontSize="12" fontFamily="monospace" fontWeight="bold">RC Low-Pass Filter — f_c = 1.007 kHz, τ = 158 µs</text>
          
          {/* Input AC Source V_IN(t) */}
          <circle cx="95" cy="155" r="24" fill="rgba(16,185,129,0.12)" stroke="#10b981" strokeWidth="2.5" />
          <path d="M 83 155 Q 89 143, 95 155 T 107 155" fill="none" stroke="#10b981" strokeWidth="2.2" />
          <text x="45" y="118" fill="#10b981" fontSize="13" fontFamily="monospace" fontWeight="bold">
            V_IN(t)
          </text>
          <line x1="95" y1="131" x2="95" y2="95" stroke="#e2e8f0" strokeWidth="2.5" />
          <line x1="95" y1="95" x2="210" y2="95" stroke="#e2e8f0" strokeWidth="2.5" />
          <line x1="95" y1="179" x2="95" y2="230" stroke="#e2e8f0" strokeWidth="2.5" />

          {/* Series Resistor R1 */}
          <polyline
            points="210,95 220,81 236,109 252,81 268,109 284,81 300,109 310,95"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="3"
          />
          <text x="205" y="65" fill="#f59e0b" fontSize="13" fontFamily="monospace" fontWeight="bold">
            R1 = 1.58 kΩ (±1%)
          </text>

          {/* Filter Output Node V_OUT(t) */}
          <line x1="310" y1="95" x2="540" y2="95" stroke="#e2e8f0" strokeWidth="2.5" />
          <circle cx="410" cy="95" r="5" fill="#38bdf8" />
          <circle cx="540" cy="95" r="5" fill="#38bdf8" />
          <text x="465" y="75" fill="#38bdf8" fontSize="13" fontFamily="monospace" fontWeight="bold">
            V_OUT(t) (f_c = 1.007 kHz)
          </text>
          <text x="465" y="122" fill="#cbd5e1" fontSize="11" fontFamily="monospace">
            τ = R1·C1 = 158 µs
          </text>
          <text x="465" y="140" fill="#cbd5e1" fontSize="11" fontFamily="monospace">
            |H(jf_c)| = 0.707 (-3.01 dB)
          </text>

          {/* Shunt Capacitor C1 */}
          <line x1="410" y1="95" x2="410" y2="150" stroke="#e2e8f0" strokeWidth="2.5" />
          <line x1="388" y1="150" x2="432" y2="150" stroke="#38bdf8" strokeWidth="3.5" />
          <line x1="388" y1="164" x2="432" y2="164" stroke="#38bdf8" strokeWidth="3.5" />
          <text x="300" y="162" fill="#38bdf8" fontSize="13" fontFamily="monospace" fontWeight="bold">
            C1 = 100 nF
          </text>
          <line x1="410" y1="164" x2="410" y2="230" stroke="#e2e8f0" strokeWidth="2.5" />

          {/* Ground Return */}
          <line x1="80" y1="230" x2="450" y2="230" stroke="#94a3b8" strokeWidth="2.5" />
          <line x1="250" y1="230" x2="280" y2="230" stroke="#94a3b8" strokeWidth="3" />
          <line x1="256" y1="238" x2="274" y2="238" stroke="#94a3b8" strokeWidth="2.5" />
          <line x1="261" y1="246" x2="269" y2="246" stroke="#94a3b8" strokeWidth="2.5" />
          <text x="225" y="264" fill="#94a3b8" fontSize="12" fontFamily="monospace">
            GND (0.00 V)
          </text>
        
          <rect x="16" y="290" width="648" height="50" rx="8" fill="#0f172a" stroke="#b45309" strokeWidth="1.5" />
            <text x="28" y="310" fill="#fbbf24" fontSize="10" fontFamily="monospace" fontWeight="bold">FORMULA — f_c = 1 ÷ (2πR1C1) = 1 ÷ (2π × 1.58 kΩ × 100 nF) = 1.007 kHz · τ = R1C1 = 158 µs</text>
            <text x="28" y="326" fill="#e2e8f0" fontSize="10" fontFamily="monospace">At f_c: X_C1 = R1 = 1.58 kΩ → |H| = 0.707 (−3.01 dB, −45°) · roll-off −20 dB/decade</text>
        </svg>
      );

    case 'diag-res-08-kelvin-current-shunt':
      return (
        <svg viewBox="0 -30 680 418" className="w-full h-auto bg-slate-950/90 rounded-lg border border-slate-800">
          <text x="20" y="-10" fill="#fbbf24" fontSize="12" fontFamily="monospace" fontWeight="bold">Kelvin 4-Wire Shunt — Sense Taps Carry ≈ No Current</text>
          
          {/* High Current Force Path on Left */}
          <circle cx="160" cy="30" r="6" fill="#10b981" />
          <text x="85" y="20" fill="#10b981" fontSize="13" fontFamily="monospace" fontWeight="bold">
            +V_BUS = +24.0 V (I_LOAD = 20.0 A)
          </text>
          <line x1="160" y1="36" x2="160" y2="60" stroke="#e2e8f0" strokeWidth="4" />

          {/* Load Block */}
          <rect x="120" y="60" width="80" height="40" rx="4" fill="rgba(168,85,247,0.2)" stroke="#a855f7" strokeWidth="2" />
          <text x="132" y="85" fill="#e9d5ff" fontSize="12" fontFamily="monospace" fontWeight="bold">
            R_LOAD
          </text>
          <line x1="160" y1="100" x2="160" y2="135" stroke="#e2e8f0" strokeWidth="4" />

          {/* Force+ Terminal */}
          <circle cx="160" cy="135" r="5" fill="#f59e0b" />
          <text x="65" y="140" fill="#fbbf24" fontSize="12" fontFamily="monospace" fontWeight="bold">
            Force+ (F+)
          </text>

          {/* 4-Terminal Shunt Element R_SHUNT */}
          <rect x="142" y="135" width="36" height="90" rx="3" fill="rgba(245,158,11,0.2)" stroke="#f59e0b" strokeWidth="3" />
          <text x="20" y="175" fill="#f59e0b" fontSize="13" fontFamily="monospace" fontWeight="bold">
            R_SHUNT = 2.00 mΩ
          </text>
          <text x="20" y="193" fill="#cbd5e1" fontSize="11" fontFamily="monospace">
            P = 20²×0.002 = 0.80W
          </text>

          {/* Force- Terminal */}
          <circle cx="160" cy="225" r="5" fill="#f59e0b" />
          <text x="65" y="230" fill="#fbbf24" fontSize="12" fontFamily="monospace" fontWeight="bold">
            Force- (F-)
          </text>

          {/* Inner Kelvin Sense Taps S+ and S- */}
          <circle cx="178" cy="152" r="4" fill="#38bdf8" />
          <circle cx="178" cy="208" r="4" fill="#38bdf8" />
          <line x1="178" y1="152" x2="395" y2="152" stroke="#38bdf8" strokeWidth="2" strokeDasharray="5 3" />
          <line x1="178" y1="208" x2="395" y2="208" stroke="#38bdf8" strokeWidth="2" strokeDasharray="5 3" />

          <text x="205" y="144" fill="#38bdf8" fontSize="12" fontFamily="monospace" fontWeight="bold">
            Kelvin Sense+ (S+ = +40.0 mV, I_sense &lt; 20 µA)
          </text>
          <text x="205" y="226" fill="#38bdf8" fontSize="12" fontFamily="monospace" fontWeight="bold">
            Kelvin Sense- (S- =  0.0 mV, I_sense &lt; 20 µA)
          </text>

          {/* Current-Sense Amplifier U1 Triangle */}
          <polygon points="395,130 395,230 510,180" fill="rgba(14,165,233,0.18)" stroke="#38bdf8" strokeWidth="2.5" />
          <text x="405" y="160" fill="#38bdf8" fontSize="13" fontFamily="monospace" fontWeight="bold">
            +
          </text>
          <text x="405" y="210" fill="#38bdf8" fontSize="13" fontFamily="monospace" fontWeight="bold">
            -
          </text>
          <text x="415" y="185" fill="#e2e8f0" fontSize="12" fontFamily="monospace" fontWeight="bold">
            INA (50 V/V)
          </text>

          {/* Amplifier Output to ADC */}
          <line x1="510" y1="180" x2="625" y2="180" stroke="#10b981" strokeWidth="2.5" />
          <circle cx="625" cy="180" r="5" fill="#10b981" />
          <text x="515" y="160" fill="#10b981" fontSize="12" fontFamily="monospace" fontWeight="bold">
            V_OUT = 2.000 V
          </text>
          <text x="515" y="202" fill="#cbd5e1" fontSize="11" fontFamily="monospace">
            (50 × 40.0 mV)
          </text>

          {/* Power Ground at bottom */}
          <line x1="160" y1="225" x2="160" y2="275" stroke="#e2e8f0" strokeWidth="4" />
          <line x1="138" y1="275" x2="182" y2="275" stroke="#94a3b8" strokeWidth="3" />
          <line x1="145" y1="283" x2="175" y2="283" stroke="#94a3b8" strokeWidth="2.5" />
          <line x1="152" y1="291" x2="168" y2="291" stroke="#94a3b8" strokeWidth="2.5" />
          <text x="115" y="308" fill="#94a3b8" fontSize="12" fontFamily="monospace">
            Power GND (0 V)
          </text>
        
          <rect x="16" y="330" width="648" height="50" rx="8" fill="#0f172a" stroke="#b45309" strokeWidth="1.5" />
            <text x="28" y="350" fill="#fbbf24" fontSize="10" fontFamily="monospace" fontWeight="bold">FORMULA — V_sense = I_LOAD × R_SHUNT = 20.0 A × 2.00 mΩ = 40.0 mV · P = I²R = 0.80 W</text>
            <text x="28" y="366" fill="#e2e8f0" fontSize="10" fontFamily="monospace">V_OUT = Gain × V_sense = 50 V/V × 40.0 mV = 2.000 V · I_sense &lt; 20 µA (spec) → no lead-drop error</text>
        </svg>
      );
  }
};

export const ResistorSchematicsCard: React.FC<ResistorSchematicsSVGProps> = ({
  diagram,
  onOpenCalculator,
  onOpenWorkbench,
}) => {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/70 overflow-hidden">
      <div className="p-4 sm:p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-400">
            <Cpu className="w-3.5 h-3.5" />
            <span>{diagram.topologyCategory}</span>
          </div>
          <h4 className="text-base sm:text-lg font-bold text-slate-100 mt-1">{diagram.title}</h4>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">{diagram.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {diagram.linkedCalculatorId && onOpenCalculator && (
            <button
              type="button"
              onClick={() => onOpenCalculator(diagram.linkedCalculatorId!)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 transition-colors flex items-center gap-1.5"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Open Interactive Calculator</span>
            </button>
          )}
          {diagram.linkedWorkbenchPresetId && onOpenWorkbench && (
            <button
              type="button"
              onClick={() => onOpenWorkbench(diagram.linkedWorkbenchPresetId!)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-sky-500/15 text-sky-300 border border-sky-500/30 hover:bg-sky-500/25 transition-colors flex items-center gap-1.5"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>Launch in Workbench</span>
            </button>
          )}
        </div>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        <ResistorSchematicGraphic diagramId={diagram.id as ResistorDiagramId} />

        {/* Polarity & Ground Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono bg-slate-950/70 p-3 rounded-lg border border-slate-800/80">
          <div>
            <span className="text-slate-400">Supply Polarity: </span>
            <span className="text-emerald-400 font-semibold">{diagram.supplyPolarity}</span>
          </div>
          <div>
            <span className="text-slate-400">Ground Reference: </span>
            <span className="text-sky-400 font-semibold">{diagram.groundReference}</span>
          </div>
        </div>

        {/* Node Voltages & Current Paths */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-slate-950/60 rounded-lg p-3.5 border border-slate-800/80">
            <h5 className="text-xs font-mono uppercase tracking-wider text-sky-400 mb-2">
              Node Voltages & Operating States
            </h5>
            <div className="space-y-2">
              {diagram.nodeVoltages.map((nv) => (
                <div key={nv.nodeName} className="text-xs border-b border-slate-800/60 pb-1.5 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between font-mono">
                    <span className="text-slate-200 font-semibold">{nv.nodeName}</span>
                    <span className="text-amber-300 font-bold">{nv.nominalValue}</span>
                  </div>
                  <p className="text-slate-400 mt-0.5">{nv.meaning}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-950/60 rounded-lg p-3.5 border border-slate-800/80">
            <h5 className="text-xs font-mono uppercase tracking-wider text-emerald-400 mb-2">
              Current Flow Paths
            </h5>
            <div className="space-y-2">
              {diagram.currentPaths.map((cp) => (
                <div key={cp.branchName} className="text-xs border-b border-slate-800/60 pb-1.5 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between font-mono">
                    <span className="text-slate-200 font-semibold">{cp.branchName}</span>
                    <span className="text-emerald-300 font-bold">{cp.nominalValue}</span>
                  </div>
                  <p className="text-slate-400 font-mono text-[11px] mt-0.5">{cp.direction}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Explanation & Design Pitfalls */}
        <div className="text-sm text-slate-300 leading-relaxed bg-slate-950/40 p-3.5 rounded-lg border border-slate-800/60">
          <p>{diagram.engineeringExplanation}</p>
          {diagram.designPitfalls.length > 0 && (
            <div className="mt-3 pt-3 border-t border-slate-800/80 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-mono uppercase text-rose-400 font-semibold">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Design Pitfalls to Avoid</span>
              </div>
              <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                {diagram.designPitfalls.map((pitfall, idx) => (
                  <li key={idx}>{pitfall}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
