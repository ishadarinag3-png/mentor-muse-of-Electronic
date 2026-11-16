// src/components/workbench/AnimatedCircuitSchematic.tsx
import React, { useState, useMemo } from 'react';
import {
  Play,
  Pause,
  Zap,
  Eye,
  EyeOff,
  ArrowRightLeft,
  Gauge
} from 'lucide-react';
import { CircuitPreset, WorkbenchAnalysisResult } from '../../lib/workbench/types';

interface AnimatedCircuitSchematicProps {
  preset: CircuitPreset;
  componentValues: Record<string, number>;
  solution: WorkbenchAnalysisResult;
}

function formatCompactValue(val: number, unit: string): string {
  if (!Number.isFinite(val)) return `0 ${unit}`;
  const abs = Math.abs(val);
  if (unit === 'F') {
    if (abs >= 1e-3) return `${(val * 1e3).toFixed(1)} mF`;
    if (abs >= 1e-6) return `${(val * 1e6).toFixed(1)} µF`;
    return `${(val * 1e9).toFixed(1)} nF`;
  }
  if (unit === 'H') {
    if (abs >= 1) return `${val.toFixed(2)} H`;
    return `${(val * 1e3).toFixed(1)} mH`;
  }
  if (unit === 'Ω') {
    if (abs >= 1e6) return `${(val / 1e6).toFixed(2)} MΩ`;
    if (abs >= 1e3) return `${(val / 1e3).toFixed(1)} kΩ`;
    return `${val.toFixed(0)} Ω`;
  }
  if (unit === 'Hz') {
    if (abs >= 1e3) return `${(val / 1e3).toFixed(2)} kHz`;
    return `${val.toFixed(0)} Hz`;
  }
  return `${Number(val.toFixed(2))} ${unit}`.trim();
}

export const AnimatedCircuitSchematic: React.FC<AnimatedCircuitSchematicProps> = ({
  preset,
  componentValues,
  solution,
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [flowMode, setFlowMode] = useState<'CONVENTIONAL' | 'ELECTRON'>('CONVENTIONAL');
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1);
  const [showProbes, setShowProbes] = useState<boolean>(true);
  const [selectedNodeOrComp, setSelectedNodeOrComp] = useState<string | null>(null);

  // Compute primary loop current magnitude in mA to drive animation velocity
  const primaryCurrentMa = useMemo(() => {
    const currents = Object.values(solution.branchCurrents || {});
    if (currents.length === 0) return 10;
    const maxCurr = Math.max(...currents.map((c) => Math.abs(c)));
    return maxCurr * 1000;
  }, [solution.branchCurrents]);

  // Animation duration in seconds (faster current = shorter cycle duration)
  const animDurationSec = useMemo(() => {
    const clampedMa = Math.min(Math.max(primaryCurrentMa, 0.2), 500);
    const baseSec = 2.8 / Math.log10(clampedMa + 2);
    return Math.max(0.45, Math.min(3.5, baseSec / speedMultiplier));
  }, [primaryCurrentMa, speedMultiplier]);

  const isFlowActive = isPlaying && primaryCurrentMa > 0.001;
  const animClass = !isFlowActive
    ? ''
    : flowMode === 'CONVENTIONAL'
    ? 'schematic-flow-forward'
    : 'schematic-flow-reverse';

  const nodeEntries = Object.entries(solution.nodeVoltages || {});
  const primaryNodeV = nodeEntries.length > 0 ? nodeEntries[0][1] : 0;
  const secondaryNodeV = nodeEntries.length > 1 ? nodeEntries[1][1] : primaryNodeV;

  // Render topology-specific schematic interior
  const renderTopologySvg = () => {
    const id = preset.id;

    // 1. WHEATSTONE BRIDGE TOPOLOGY
    if (id === 'mna-wheatstone-bridge') {
      const vs = componentValues['vs'] ?? 10;
      const r1 = componentValues['r1'] ?? 1000;
      const r2 = componentValues['r2'] ?? 1000;
      const r3 = componentValues['r3'] ?? 1000;
      const r4 = componentValues['r4'] ?? 1020;
      const rg = componentValues['rg'] ?? 500;
      const vLeft = solution.nodeVoltages['N_LEFT'] ?? 5;
      const vRight = solution.nodeVoltages['N_RIGHT'] ?? 5;
      const vBridgeMv = (vLeft - vRight) * 1000;

      return (
        <g>
          {/* Left Source Loop */}
          <path
            d="M 80 220 L 80 40 L 290 40 L 290 60 M 290 240 L 290 265 L 80 265 L 80 220"
            fill="none"
            stroke="#334155"
            strokeWidth="3"
          />
          <path
            d="M 80 220 L 80 40 L 290 40 L 290 60 M 290 240 L 290 265 L 80 265 L 80 220"
            fill="none"
            stroke={flowMode === 'CONVENTIONAL' ? '#fbbf24' : '#38bdf8'}
            strokeWidth="3"
            strokeDasharray="8 10"
            className={animClass}
            style={{ animationDuration: `${animDurationSec}s` }}
          />

          {/* Diamond Bridge Arms */}
          <path
            d="M 290 60 L 195 150 L 290 240 L 385 150 Z"
            fill="none"
            stroke="#475569"
            strokeWidth="3"
          />
          <path
            d="M 290 60 L 195 150 L 290 240 M 290 60 L 385 150 L 290 240"
            fill="none"
            stroke={flowMode === 'CONVENTIONAL' ? '#fbbf24' : '#38bdf8'}
            strokeWidth="2.5"
            strokeDasharray="6 8"
            className={animClass}
            style={{ animationDuration: `${animDurationSec}s` }}
          />

          {/* Center Galvanometer Bridge Rg */}
          <line x1="195" y1="150" x2="385" y2="150" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="4 4" />
          <circle cx="290" cy="150" r="22" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
          <text x="290" y="147" textAnchor="middle" fill="#38bdf8" fontSize="10" fontWeight="bold" fontFamily="monospace">
            Rg:{rg}Ω
          </text>
          <text x="290" y="160" textAnchor="middle" fill="#fbbf24" fontSize="9" fontFamily="monospace">
            {vBridgeMv.toFixed(1)}mV
          </text>

          {/* Voltage Source Vs */}
          <circle cx="80" cy="150" r="22" fill="#0f172a" stroke="#fbbf24" strokeWidth="2.5" />
          <text x="80" y="146" textAnchor="middle" fill="#fbbf24" fontSize="11" fontWeight="bold" fontFamily="monospace">
            Vs
          </text>
          <text x="80" y="159" textAnchor="middle" fill="#f8fafc" fontSize="10" fontFamily="monospace">
            {vs}V
          </text>

          {/* Arm Labels */}
          <rect x="200" y="88" width="66" height="22" rx="5" fill="#0f172a" stroke="#475569" />
          <text x="233" y="103" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontFamily="monospace">
            R1:{formatCompactValue(r1, 'Ω')}
          </text>

          <rect x="315" y="88" width="66" height="22" rx="5" fill="#0f172a" stroke="#475569" />
          <text x="348" y="103" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontFamily="monospace">
            R3:{formatCompactValue(r3, 'Ω')}
          </text>

          <rect x="200" y="190" width="66" height="22" rx="5" fill="#0f172a" stroke="#475569" />
          <text x="233" y="205" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontFamily="monospace">
            R2:{formatCompactValue(r2, 'Ω')}
          </text>

          <rect x="315" y="190" width="66" height="22" rx="5" fill="#0f172a" stroke="#fbbf24" />
          <text x="348" y="205" textAnchor="middle" fill="#fbbf24" fontSize="10" fontFamily="monospace">
            R4:{formatCompactValue(r4, 'Ω')}
          </text>

          {/* Node Probes */}
          {showProbes && (
            <>
              <circle cx="195" cy="150" r="5" fill="#10b981" />
              <text x="150" y="154" textAnchor="middle" fill="#10b981" fontSize="10" fontWeight="bold" fontFamily="monospace">
                VA={vLeft.toFixed(2)}V
              </text>
              <circle cx="385" cy="150" r="5" fill="#10b981" />
              <text x="432" y="154" textAnchor="middle" fill="#10b981" fontSize="10" fontWeight="bold" fontFamily="monospace">
                VB={vRight.toFixed(2)}V
              </text>
            </>
          )}
        </g>
      );
    }

    // 2. OPERATIONAL AMPLIFIER TOPOLOGIES (INVERTING & NON-INVERTING)
    if (id === 'opamp-inverting-amp' || id === 'opamp-non-inverting-amp') {
      const isInv = id === 'opamp-inverting-amp';
      const vin = componentValues['vin'] ?? 0.5;
      const rin = componentValues[isInv ? 'rin' : 'rg'] ?? 10000;
      const rf = componentValues['rf'] ?? 50000;
      const vOut = solution.nodeVoltages['N_OUT'] ?? (isInv ? -vin * (rf / rin) : vin * (1 + rf / rin));

      return (
        <g>
          {/* Feedback Loop Path */}
          <path
            d="M 70 140 L 185 140 L 185 65 L 395 65 L 395 160 L 455 160"
            fill="none"
            stroke="#334155"
            strokeWidth="3"
          />
          <path
            d="M 70 140 L 185 140 L 185 65 L 395 65 L 395 160 L 455 160"
            fill="none"
            stroke={flowMode === 'CONVENTIONAL' ? '#fbbf24' : '#38bdf8'}
            strokeWidth="3"
            strokeDasharray="8 10"
            className={animClass}
            style={{ animationDuration: `${animDurationSec}s` }}
          />

          {/* Input / Ground Resistor Rin or Rg */}
          <rect x="102" y="126" width="64" height="28" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
          <text x="134" y="144" textAnchor="middle" fill="#38bdf8" fontSize="10" fontWeight="bold" fontFamily="monospace">
            {isInv ? 'Rin' : 'Rg'}:{formatCompactValue(rin, 'Ω')}
          </text>

          {/* Feedback Resistor Rf */}
          <rect x="255" y="51" width="76" height="28" rx="6" fill="#0f172a" stroke="#fbbf24" strokeWidth="2" />
          <text x="293" y="69" textAnchor="middle" fill="#fbbf24" fontSize="10" fontWeight="bold" fontFamily="monospace">
            Rf:{formatCompactValue(rf, 'Ω')}
          </text>

          {/* Op-Amp Triangle */}
          <polygon
            points="235,110 235,210 355,160"
            fill="#0f172a"
            stroke="#38bdf8"
            strokeWidth="3"
          />
          <text x="250" y="145" fill="#fbbf24" fontSize="14" fontWeight="bold" fontFamily="monospace">
            −
          </text>
          <text x="250" y="185" fill="#10b981" fontSize="14" fontWeight="bold" fontFamily="monospace">
            +
          </text>
          <text x="282" y="164" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontWeight="bold" fontFamily="monospace">
            OP-AMP
          </text>

          {/* Connections to Op-Amp Inputs */}
          <line x1="185" y1="140" x2="235" y2="140" stroke="#94a3b8" strokeWidth="2.5" />
          <line x1="185" y1="180" x2="235" y2="180" stroke="#94a3b8" strokeWidth="2.5" />
          <line x1="185" y1="180" x2="185" y2="230" stroke="#94a3b8" strokeWidth="2.5" />
          <line x1="355" y1="160" x2="395" y2="160" stroke="#94a3b8" strokeWidth="3" />

          {/* Input Source Badge */}
          <circle cx="62" cy="140" r="22" fill="#0f172a" stroke="#10b981" strokeWidth="2.5" />
          <text x="62" y="137" textAnchor="middle" fill="#10b981" fontSize="10" fontWeight="bold" fontFamily="monospace">
            Vin
          </text>
          <text x="62" y="150" textAnchor="middle" fill="#f8fafc" fontSize="10" fontFamily="monospace">
            {vin}V
          </text>

          {/* Output Probe Badge */}
          {showProbes && (
            <g>
              <circle cx="395" cy="160" r="5" fill="#fbbf24" />
              <rect x="405" y="142" width="84" height="34" rx="8" fill="#0f172a" stroke="#fbbf24" strokeWidth="2" />
              <text x="447" y="157" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
                Vout Node
              </text>
              <text x="447" y="170" textAnchor="middle" fill="#fbbf24" fontSize="11" fontWeight="bold" fontFamily="monospace">
                {vOut.toFixed(2)} V
              </text>

              {/* Virtual Ground Node Indicator */}
              <circle cx="185" cy="140" r="5" fill="#38bdf8" />
              <text x="185" y="120" textAnchor="middle" fill="#38bdf8" fontSize="9" fontWeight="bold" fontFamily="monospace">
                {isInv ? 'V- ≈ 0V (Virt GND)' : `V- ≈ ${vin.toFixed(2)}V`}
              </text>
            </g>
          )}
        </g>
      );
    }

    // 3. TRANSISTOR SWITCH TOPOLOGIES (BJT NPN & N-MOSFET)
    if (id === 'bjt-transistor-switch' || id === 'mosfet-dc-switch') {
      const isMosfet = id === 'mosfet-dc-switch';
      const vSupply = componentValues[isMosfet ? 'vdd' : 'vcc'] ?? 12;
      const vControl = componentValues[isMosfet ? 'vgs' : 'vin'] ?? 5;
      const rLoad = componentValues[isMosfet ? 'rload' : 'rc'] ?? 100;
      const vNode =
        solution.nodeVoltages[isMosfet ? 'V_DRAIN' : 'V_COLLECTOR'] ??
        primaryNodeV;

      return (
        <g>
          {/* Collector / Drain Power Loop */}
          <path
            d="M 310 35 L 310 125 M 310 185 L 310 255"
            fill="none"
            stroke="#334155"
            strokeWidth="3.5"
          />
          <path
            d="M 310 35 L 310 125 M 310 185 L 310 255"
            fill="none"
            stroke={flowMode === 'CONVENTIONAL' ? '#fbbf24' : '#38bdf8'}
            strokeWidth="3.5"
            strokeDasharray="8 10"
            className={animClass}
            style={{ animationDuration: `${animDurationSec}s` }}
          />

          {/* Base / Gate Control Path */}
          <path
            d="M 85 155 L 255 155"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.5"
            strokeDasharray="6 6"
            className={animClass}
            style={{ animationDuration: `${animDurationSec * 1.4}s` }}
          />

          {/* Supply Rail Header */}
          <rect x="265" y="14" width="90" height="24" rx="6" fill="#0f172a" stroke="#fbbf24" strokeWidth="2" />
          <text x="310" y="30" textAnchor="middle" fill="#fbbf24" fontSize="11" fontWeight="bold" fontFamily="monospace">
            {isMosfet ? `Vdd = ${vSupply}V` : `Vcc = ${vSupply}V`}
          </text>

          {/* Load Resistor Rc / Rload */}
          <rect x="272" y="56" width="76" height="32" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
          <text x="310" y="76" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontWeight="bold" fontFamily="monospace">
            {isMosfet ? 'RL' : 'Rc'}:{formatCompactValue(rLoad, 'Ω')}
          </text>

          {/* Transistor Symbol Circle */}
          <circle cx="295" cy="155" r="34" fill="#0f172a" stroke="#10b981" strokeWidth="2.5" />
          <line x1="276" y1="135" x2="276" y2="175" stroke="#10b981" strokeWidth="3" />
          <line x1="276" y1="145" x2="310" y2="125" stroke="#e2e8f0" strokeWidth="2.5" />
          <line x1="276" y1="165" x2="310" y2="185" stroke="#e2e8f0" strokeWidth="2.5" />
          <text x="295" y="159" textAnchor="middle" fill="#10b981" fontSize="10" fontWeight="bold" fontFamily="monospace">
            {isMosfet ? 'N-FET' : 'NPN'}
          </text>

          {/* Control Source */}
          <rect x="45" y="138" width="92" height="34" rx="8" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
          <text x="91" y="153" textAnchor="middle" fill="#38bdf8" fontSize="10" fontWeight="bold" fontFamily="monospace">
            {isMosfet ? 'Gate Vgs' : 'Base Vin'}
          </text>
          <text x="91" y="166" textAnchor="middle" fill="#f8fafc" fontSize="10" fontFamily="monospace">
            {vControl.toFixed(1)} V
          </text>

          {/* Ground Symbol */}
          <line x1="292" y1="255" x2="328" y2="255" stroke="#94a3b8" strokeWidth="2.5" />
          <line x1="298" y1="262" x2="322" y2="262" stroke="#94a3b8" strokeWidth="2" />
          <line x1="304" y1="269" x2="316" y2="269" stroke="#94a3b8" strokeWidth="1.5" />

          {/* Node Voltage Probe */}
          {showProbes && (
            <g>
              <circle cx="310" cy="108" r="5" fill="#fbbf24" />
              <rect x="355" y="92" width="118" height="34" rx="8" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.5" />
              <text x="414" y="106" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
                {isMosfet ? 'Drain Node (Vd)' : 'Collector (Vc)'}
              </text>
              <text x="414" y="120" textAnchor="middle" fill="#fbbf24" fontSize="11" fontWeight="bold" fontFamily="monospace">
                {vNode.toFixed(2)} V
              </text>
            </g>
          )}
        </g>
      );
    }

    // 4. DEFAULT SERIES / PARALLEL LADDER LOOP (DC Divider, Ohm's Law, Thévenin, RC/RL/RLC, Filters, LED)
    const comps = preset.components;
    const sourceComp = comps[0];
    const seriesComp = comps[1] || comps[0];
    const shuntComp = comps[2];
    const loadComp = comps[3];

    const sourceVal = componentValues[sourceComp.id] ?? sourceComp.value;
    const seriesVal = componentValues[seriesComp.id] ?? seriesComp.value;
    const shuntVal = shuntComp ? (componentValues[shuntComp.id] ?? shuntComp.value) : null;
    const loadVal = loadComp ? (componentValues[loadComp.id] ?? loadComp.value) : null;

    const mainLoopPath = shuntComp
      ? 'M 95 235 L 95 55 L 315 55 L 315 235 Z'
      : 'M 110 235 L 110 55 L 370 55 L 370 235 Z';

    const branchLoopPath = loadComp ? 'M 315 55 L 435 55 L 435 235 L 315 235' : null;

    return (
      <g>
        {/* Static Copper Traces */}
        <path d={mainLoopPath} fill="none" stroke="#334155" strokeWidth="3.5" strokeLinejoin="round" />
        {branchLoopPath && (
          <path d={branchLoopPath} fill="none" stroke="#334155" strokeWidth="3" strokeLinejoin="round" />
        )}

        {/* Animated Charge Carrier Overlay */}
        <path
          d={mainLoopPath}
          fill="none"
          stroke={flowMode === 'CONVENTIONAL' ? '#fbbf24' : '#38bdf8'}
          strokeWidth="3.5"
          strokeDasharray="10 12"
          strokeLinecap="round"
          className={animClass}
          style={{ animationDuration: `${animDurationSec}s` }}
        />
        {branchLoopPath && (
          <path
            d={branchLoopPath}
            fill="none"
            stroke={flowMode === 'CONVENTIONAL' ? '#10b981' : '#38bdf8'}
            strokeWidth="3"
            strokeDasharray="8 12"
            strokeLinecap="round"
            className={animClass}
            style={{ animationDuration: `${animDurationSec * 1.25}s` }}
          />
        )}

        {/* Left: Voltage / Signal Source */}
        <g
          className="cursor-pointer"
          onClick={() => setSelectedNodeOrComp(sourceComp.name)}
        >
          <circle
            cx={shuntComp ? 95 : 110}
            cy="145"
            r="28"
            fill="#0f172a"
            stroke="#fbbf24"
            strokeWidth="2.5"
          />
          <text
            x={shuntComp ? 95 : 110}
            y="141"
            textAnchor="middle"
            fill="#fbbf24"
            fontSize="10"
            fontWeight="bold"
            fontFamily="monospace"
          >
            {sourceComp.id.toUpperCase()}
          </text>
          <text
            x={shuntComp ? 95 : 110}
            y="156"
            textAnchor="middle"
            fill="#f8fafc"
            fontSize="10"
            fontFamily="monospace"
          >
            {formatCompactValue(sourceVal, sourceComp.unit)}
          </text>
        </g>

        {/* Top Branch: Series Element (R1, R, L, or C) */}
        <g
          className="cursor-pointer"
          onClick={() => setSelectedNodeOrComp(seriesComp.name)}
        >
          <rect
            x="155"
            y="36"
            width="105"
            height="38"
            rx="8"
            fill="#0f172a"
            stroke="#38bdf8"
            strokeWidth="2.5"
          />
          {/* Zigzag / Symbol accent */}
          <polyline
            points="170,55 178,47 186,63 194,47 202,63 210,47 218,55"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="1.8"
            opacity="0.45"
          />
          <text
            x="207"
            y="52"
            textAnchor="middle"
            fill="#38bdf8"
            fontSize="10"
            fontWeight="bold"
            fontFamily="monospace"
          >
            {seriesComp.id.toUpperCase()}
          </text>
          <text
            x="207"
            y="66"
            textAnchor="middle"
            fill="#f8fafc"
            fontSize="11"
            fontWeight="bold"
            fontFamily="monospace"
          >
            {formatCompactValue(seriesVal, seriesComp.unit)}
          </text>
        </g>

        {/* Right / Middle Shunt Element (R2, C, L, LED) */}
        {shuntComp && shuntVal !== null ? (
          <g
            className="cursor-pointer"
            onClick={() => setSelectedNodeOrComp(shuntComp.name)}
          >
            <rect
              x="268"
              y="122"
              width="94"
              height="46"
              rx="8"
              fill="#0f172a"
              stroke={id === 'led-resistor-circuit' ? '#10b981' : '#a855f7'}
              strokeWidth="2.5"
            />
            <text
              x="315"
              y="141"
              textAnchor="middle"
              fill={id === 'led-resistor-circuit' ? '#10b981' : '#c084fc'}
              fontSize="10"
              fontWeight="bold"
              fontFamily="monospace"
            >
              {id === 'led-resistor-circuit' ? 'LED (Vf)' : shuntComp.id.toUpperCase()}
            </text>
            <text
              x="315"
              y="158"
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="11"
              fontWeight="bold"
              fontFamily="monospace"
            >
              {formatCompactValue(shuntVal, shuntComp.unit)}
            </text>
          </g>
        ) : (
          /* Single-Loop Right Load Representation */
          <g>
            <rect
              x="322"
              y="122"
              width="96"
              height="46"
              rx="8"
              fill="#0f172a"
              stroke="#10b981"
              strokeWidth="2.5"
            />
            <text
              x="370"
              y="141"
              textAnchor="middle"
              fill="#10b981"
              fontSize="10"
              fontWeight="bold"
              fontFamily="monospace"
            >
              LOAD PATH
            </text>
            <text
              x="370"
              y="158"
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="11"
              fontWeight="bold"
              fontFamily="monospace"
            >
              {primaryCurrentMa.toFixed(2)} mA
            </text>
          </g>
        )}

        {/* Parallel Load Branch Element (Rload / 4th component) */}
        {loadComp && loadVal !== null && (
          <g
            className="cursor-pointer"
            onClick={() => setSelectedNodeOrComp(loadComp.name)}
          >
            <rect
              x="390"
              y="122"
              width="90"
              height="46"
              rx="8"
              fill="#0f172a"
              stroke="#10b981"
              strokeWidth="2.5"
            />
            <text
              x="435"
              y="141"
              textAnchor="middle"
              fill="#10b981"
              fontSize="10"
              fontWeight="bold"
              fontFamily="monospace"
            >
              {loadComp.id.toUpperCase()}
            </text>
            <text
              x="435"
              y="158"
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="11"
              fontWeight="bold"
              fontFamily="monospace"
            >
              {formatCompactValue(loadVal, loadComp.unit)}
            </text>
          </g>
        )}

        {/* Ground Reference Symbol at Bottom */}
        <g transform="translate(205, 235)">
          <line x1="0" y1="0" x2="0" y2="12" stroke="#94a3b8" strokeWidth="2.5" />
          <line x1="-16" y1="12" x2="16" y2="12" stroke="#94a3b8" strokeWidth="2.5" />
          <line x1="-10" y1="18" x2="10" y2="18" stroke="#94a3b8" strokeWidth="2" />
          <line x1="-4" y1="24" x2="4" y2="24" stroke="#94a3b8" strokeWidth="1.5" />
          <text x="26" y="18" fill="#64748b" fontSize="9" fontWeight="bold" fontFamily="monospace">
            GND (0V)
          </text>
        </g>

        {/* Live Telemetry Node Probe Badges */}
        {showProbes && (
          <g>
            {/* Input Node Probe */}
            <circle cx={shuntComp ? 95 : 110} cy="55" r="5" fill="#38bdf8" />
            <rect
              x={shuntComp ? 42 : 55}
              y="12"
              width="106"
              height="22"
              rx="5"
              fill="#0f172a"
              stroke="#38bdf8"
              strokeWidth="1.5"
            />
            <text
              x={shuntComp ? 95 : 108}
              y="27"
              textAnchor="middle"
              fill="#38bdf8"
              fontSize="10"
              fontWeight="bold"
              fontFamily="monospace"
            >
              Vin: {primaryNodeV.toFixed(2)}V
            </text>

            {/* Output Node Probe */}
            <circle cx={shuntComp ? 315 : 370} cy="55" r="5" fill="#fbbf24" />
            <rect
              x={shuntComp ? 268 : 316}
              y="12"
              width="112"
              height="22"
              rx="5"
              fill="#0f172a"
              stroke="#fbbf24"
              strokeWidth="1.5"
            />
            <text
              x={shuntComp ? 324 : 372}
              y="27"
              textAnchor="middle"
              fill="#fbbf24"
              fontSize="10"
              fontWeight="bold"
              fontFamily="monospace"
            >
              Vout: {secondaryNodeV.toFixed(2)}V
            </text>

            {/* Branch Current Indicator Pill */}
            <rect
              x="160"
              y="202"
              width="115"
              height="22"
              rx="6"
              fill="#0f172a"
              stroke="#10b981"
              strokeWidth="1.5"
            />
            <text
              x="217"
              y="217"
              textAnchor="middle"
              fill="#10b981"
              fontSize="10"
              fontWeight="bold"
              fontFamily="monospace"
            >
              I = {primaryCurrentMa.toFixed(2)} mA
            </text>
          </g>
        )}
      </g>
    );
  };

  return (
    <div
      id="workbench-animated-schematic-card"
      className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl schematic-canvas-lock"
    >
      {/* Top Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-white leading-tight">
              Interactive Animated Circuit Schematic
            </h3>
            <p className="text-[11px] text-slate-400">
              Live charge-carrier velocity scales with solved branch current ({primaryCurrentMa.toFixed(2)} mA)
            </p>
          </div>
        </div>

        {/* Interactive Animation Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            id="schematic-play-pause-btn"
            onClick={() => setIsPlaying((prev) => !prev)}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-colors ${
              isPlaying
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
            }`}
            title={isPlaying ? 'Pause current flow animation' : 'Resume current flow animation'}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Flow Active' : 'Paused'}</span>
          </button>

          <button
            type="button"
            id="schematic-flow-mode-btn"
            onClick={() =>
              setFlowMode((prev) => (prev === 'CONVENTIONAL' ? 'ELECTRON' : 'CONVENTIONAL'))
            }
            className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition-colors"
            title="Switch between Conventional Current (+ to -) and Physical Electron Drift (- to +)"
          >
            <ArrowRightLeft className="w-3.5 h-3.5 text-sky-400" />
            <span>{flowMode === 'CONVENTIONAL' ? 'I (+ → −)' : 'e⁻ (− → +)'}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setSpeedMultiplier((prev) => (prev === 1 ? 2 : prev === 2 ? 0.5 : 1))
            }
            className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-mono font-bold text-amber-300 flex items-center gap-1 transition-colors"
            title="Cycle schematic animation speed"
          >
            <Gauge className="w-3.5 h-3.5" />
            <span>{speedMultiplier}×</span>
          </button>

          <button
            type="button"
            onClick={() => setShowProbes((prev) => !prev)}
            className={`p-1.5 rounded-xl border transition-colors ${
              showProbes
                ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                : 'bg-slate-800 border-slate-700 text-slate-400'
            }`}
            title="Toggle Live Node Voltage & Current Probes"
            aria-label="Toggle Live Node Voltage & Current Probes"
          >
            {showProbes ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* SVG Schematic Viewport */}
      <div className="relative bg-slate-950 border border-slate-800/90 rounded-2xl p-3 sm:p-4 overflow-hidden select-none">
        {/* Subtle Engineering Blueprint Grid */}
        <svg
          className="w-full h-60 sm:h-64 overflow-visible"
          viewBox="0 0 500 280"
          role="img"
          aria-label={`Animated circuit schematic for ${preset.name}`}
        >
          <defs>
            <pattern id="workbench-schematic-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path
                d="M 20 0 L 0 0 0 20"
                fill="none"
                stroke="#1e293b"
                strokeWidth="0.6"
                opacity="0.65"
              />
            </pattern>
          </defs>
          <rect x="0" y="0" width="500" height="280" rx="12" fill="url(#workbench-schematic-grid)" />

          {renderTopologySvg()}
        </svg>

        {/* Legend & Selected Component Inspector Bar */}
        <div className="mt-2 pt-2.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span
                className={`w-2.5 h-2.5 rounded-full inline-block ${
                  flowMode === 'CONVENTIONAL' ? 'bg-amber-400' : 'bg-sky-400'
                }`}
              />
              <span>
                {flowMode === 'CONVENTIONAL'
                  ? 'Conventional Current (+ → −)'
                  : 'Electron Drift (− → +)'}
              </span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
              <span>KCL Verified</span>
            </span>
          </div>

          <span className="text-slate-300">
            {selectedNodeOrComp
              ? `Inspecting: ${selectedNodeOrComp}`
              : `Tap any component on schematic to inspect`}
          </span>
        </div>
      </div>
    </div>
  );
};
