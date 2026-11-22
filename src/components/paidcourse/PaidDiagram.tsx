import React, { useMemo } from 'react';
import type { PaidDiagramSpec } from './paidApi';

// Renders a PaidDiagramSpec (drawing data served by the API) as rows of
// node boxes joined by arrows. This draws only the spec's own connection
// data — no schematic symbols or extra connections are invented.

const WRAP_CHARS = 20;
const MAX_LINES = 3;
const CHAR_W = 7.2;
const LINE_H = 15;
const BOX_PAD_X = 12;
const BOX_PAD_Y = 10;
const ARROW_W = 30;
const ROW_GAP = 14;
const PANEL_PAD = 8;
const MIN_BOX_W = 84;

function wrapLabel(raw: string): string[] {
  const words = raw.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    if (word.length > WRAP_CHARS) {
      if (current) {
        lines.push(current);
        current = '';
      }
      // Split an over-long word into WRAP_CHARS-sized chunks.
      for (let i = 0; i < word.length; i += WRAP_CHARS) {
        lines.push(word.slice(i, i + WRAP_CHARS));
      }
      continue;
    }
    const next = current ? `${current} ${word}` : word;
    if (next.length <= WRAP_CHARS) {
      current = next;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  if (lines.length === 0) lines.push('');
  if (lines.length > MAX_LINES) {
    const kept = lines.slice(0, MAX_LINES);
    kept[MAX_LINES - 1] = `${kept[MAX_LINES - 1].replace(/…?$/, '')}…`;
    return kept;
  }
  return lines;
}

interface DiagramNode {
  label: string;
  lines: string[];
  width: number;
  height: number;
}

interface DiagramRow {
  nodes: DiagramNode[];
  width: number;
  height: number;
}

function buildRows(connections: string[]): { rows: DiagramRow[]; notes: string[] } {
  const rows: DiagramRow[] = [];
  const notes: string[] = [];
  for (const connection of connections) {
    for (const segment of connection.split(';')) {
      const trimmed = segment.trim();
      if (!trimmed) continue;
      const parts = trimmed
        .split(/->|→/)
        .map((p) => p.trim())
        .filter(Boolean);
      if (parts.length >= 2) {
        const nodes: DiagramNode[] = parts.map((label) => {
          const lines = wrapLabel(label);
          const longest = lines.reduce((m, l) => Math.max(m, l.length), 0);
          return {
            label,
            lines,
            width: Math.max(MIN_BOX_W, Math.ceil(longest * CHAR_W) + BOX_PAD_X * 2),
            height: lines.length * LINE_H + BOX_PAD_Y * 2,
          };
        });
        const width =
          nodes.reduce((sum, n) => sum + n.width, 0) + ARROW_W * (nodes.length - 1);
        const height = nodes.reduce((m, n) => Math.max(m, n.height), 0);
        rows.push({ nodes, width, height });
      } else {
        notes.push(trimmed);
      }
    }
  }
  return { rows, notes };
}

export const PaidDiagram: React.FC<{ spec: PaidDiagramSpec }> = ({ spec }) => {
  const { rows, notes } = useMemo(() => buildRows(spec.connections || []), [spec.connections]);

  const contentWidth = rows.reduce((m, r) => Math.max(m, r.width), 0);
  const contentHeight =
    rows.reduce((sum, r) => sum + r.height, 0) + ROW_GAP * Math.max(0, rows.length - 1);
  const viewWidth = Math.max(1, contentWidth + PANEL_PAD * 2);
  const viewHeight = Math.max(1, contentHeight + PANEL_PAD * 2);

  let rowY = PANEL_PAD;
  const rowLayouts = rows.map((row) => {
    const y = rowY;
    rowY += row.height + ROW_GAP;
    let nodeX = PANEL_PAD;
    const nodes = row.nodes.map((node) => {
      const x = nodeX;
      nodeX += node.width + ARROW_W;
      return { node, x };
    });
    return { row, y, nodes };
  });

  return (
    <figure className="space-y-2">
      <h4 className="text-base sm:text-lg font-bold font-serif text-white">{spec.title}</h4>
      <div className="bench-panel rounded-2xl p-4 sm:p-5 space-y-4">
        {rows.length > 0 && (
          <div className="overflow-x-auto">
            <svg
              viewBox={`0 0 ${viewWidth} ${viewHeight}`}
              width={viewWidth}
              height={viewHeight}
              role="img"
              aria-label={spec.title}
              className="max-w-none"
            >
              {rowLayouts.map((layout, rowIdx) => (
                <g key={rowIdx}>
                  {layout.nodes.map(({ node, x }, nodeIdx) => {
                    const boxY = layout.y + (layout.row.height - node.height) / 2;
                    const textStartY =
                      boxY + BOX_PAD_Y + LINE_H / 2 + 1;
                    return (
                      <g key={nodeIdx}>
                        {nodeIdx > 0 && (
                          <g stroke="#7bc79a" strokeWidth={1.6}>
                            <line
                              x1={x - ARROW_W + 3}
                              y1={layout.y + layout.row.height / 2}
                              x2={x - 4}
                              y2={layout.y + layout.row.height / 2}
                            />
                            <polygon
                              points={`${x - 4},${layout.y + layout.row.height / 2} ${x - 12},${layout.y + layout.row.height / 2 - 4} ${x - 12},${layout.y + layout.row.height / 2 + 4}`}
                              fill="#7bc79a"
                              stroke="none"
                            />
                          </g>
                        )}
                        <rect
                          x={x}
                          y={boxY}
                          width={node.width}
                          height={node.height}
                          rx={10}
                          ry={10}
                          fill="#10291c"
                          stroke="#2f6b4f"
                          strokeWidth={1.2}
                        />
                        <text
                          x={x + node.width / 2}
                          y={textStartY}
                          textAnchor="middle"
                          fill="#e6f2ea"
                          fontSize={12}
                        >
                          {node.lines.map((line, lineIdx) => (
                            <tspan
                              key={lineIdx}
                              x={x + node.width / 2}
                              dy={lineIdx === 0 ? 0 : LINE_H}
                              dominantBaseline="middle"
                            >
                              {line}
                            </tspan>
                          ))}
                        </text>
                      </g>
                    );
                  })}
                </g>
              ))}
            </svg>
          </div>
        )}

        {notes.length > 0 && (
          <ul className="space-y-1 text-xs sm:text-sm text-emerald-100/80 list-disc pl-5">
            {notes.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        )}

        {spec.elements && spec.elements.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-200/70">
              Parts in this diagram
            </p>
            <div className="flex flex-wrap gap-2">
              {spec.elements.map((element, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-700/50 text-emerald-100 text-xs"
                >
                  {element}
                </span>
              ))}
            </div>
          </div>
        )}

        {spec.labels && spec.labels.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-200/80">
              Values on the diagram
            </p>
            <div className="flex flex-wrap gap-2">
              {spec.labels.map((label, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/40 text-amber-200 text-xs"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        )}

        {spec.formula && (
          <div className="p-3.5 rounded-xl bg-black/30 border border-emerald-700/40 font-mono text-sm sm:text-base text-emerald-100 overflow-x-auto">
            {spec.formula}
          </div>
        )}
      </div>
      {spec.caption && <figcaption className="text-xs text-slate-400 leading-relaxed">{spec.caption}</figcaption>}
    </figure>
  );
};

export default PaidDiagram;
