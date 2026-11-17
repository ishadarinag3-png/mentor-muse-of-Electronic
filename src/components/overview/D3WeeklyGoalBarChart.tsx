import React, { useState, useEffect, useRef, useMemo } from 'react';
import * as d3 from 'd3';
// FA-001: `selection.transition()` comes from d3-transition, which works by
// registering `.transition` on the d3-selection prototype as a side effect.
// The `d3` barrel package is marked `sideEffects: false`, so in the production
// Rollup build the unused `transition` re-export — and with it the prototype
// registration — is tree-shaken away, and the effect below throws
// ".transition is not a function" (invisible in dev, where Vite serves the
// full d3 package). Importing d3-transition directly (it declares
// `sideEffects: true`) guarantees the registration lands in this chunk.
import 'd3-transition';
import {
  BarChart3,
  Target,
  CheckCircle2,
  Flame,
  TrendingUp,
  Clock,
  Plus
} from 'lucide-react';
import {
  getDailyMinutesGoalStatus,
  setDailyTargetMinutes,
  DailyMinutesGoalStatus
} from '../../lib/study/dailyGoalService';
import {
  DailyStudyStreakData,
  recordStudyMinutesToStreak
} from '../../lib/studyStreak';
import { addStudyTime } from '../../lib/study/studyStatsService';

interface D3WeeklyGoalBarChartProps {
  completedLessonIds: string[];
  studyStreak?: DailyStudyStreakData;
}

export const D3WeeklyGoalBarChart: React.FC<D3WeeklyGoalBarChartProps> = ({
  completedLessonIds,
  studyStreak,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [localStreak, setLocalStreak] = useState<DailyStudyStreakData | undefined>(studyStreak);
  const [status, setStatus] = useState<DailyMinutesGoalStatus>(() =>
    getDailyMinutesGoalStatus(studyStreak, completedLessonIds)
  );
  const [hoveredDayKey, setHoveredDayKey] = useState<string | null>(null);
  const [showMeanLine, setShowMeanLine] = useState<boolean>(true);

  useEffect(() => {
    if (studyStreak) {
      setLocalStreak(studyStreak);
    }
  }, [studyStreak]);

  useEffect(() => {
    setStatus(getDailyMinutesGoalStatus(localStreak, completedLessonIds));
  }, [localStreak, completedLessonIds]);

  useEffect(() => {
    const handleGoalUpdate = () => {
      setStatus(getDailyMinutesGoalStatus(localStreak, completedLessonIds));
    };
    window.addEventListener('ee-daily-goal-change', handleGoalUpdate);
    window.addEventListener('storage', handleGoalUpdate);
    return () => {
      window.removeEventListener('ee-daily-goal-change', handleGoalUpdate);
      window.removeEventListener('storage', handleGoalUpdate);
    };
  }, [localStreak, completedLessonIds]);

  const handleTargetChange = (newTarget: number) => {
    const updatedTarget = setDailyTargetMinutes(newTarget);
    setStatus(getDailyMinutesGoalStatus(localStreak, completedLessonIds, updatedTarget));
  };

  const handleQuickAddMinutes = (mins: number) => {
    addStudyTime(mins * 60);
    const updatedStreak = recordStudyMinutesToStreak(mins);
    setLocalStreak(updatedStreak);
    setStatus(getDailyMinutesGoalStatus(updatedStreak, completedLessonIds));
  };

  // D3 Chart Dimensions & Scales
  const width = 680;
  const height = 250;
  const margin = { top: 28, right: 56, bottom: 42, left: 46 };
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  const {
    xScale,
    yScale,
    yTicks,
    goalY,
    meanY,
    meanMinutes,
    maxMinutes,
  } = useMemo(() => {
    const days = status.weeklyDays;
    const maxDataVal = d3.max(days, (d) => d.minutes) ?? 0;
    const avgVal = Math.round(d3.mean(days, (d) => d.minutes) ?? 0);
    const yDomainMax = Math.max(status.targetMinutes * 1.25, maxDataVal * 1.15, 45);

    const x = d3
      .scaleBand<string>()
      .domain(days.map((d) => d.dateKey))
      .range([0, innerWidth])
      .padding(0.32);

    const y = d3
      .scaleLinear()
      .domain([0, yDomainMax])
      .nice()
      .range([innerHeight, 0]);

    return {
      xScale: x,
      yScale: y,
      yTicks: y.ticks(5),
      goalY: y(status.targetMinutes),
      meanY: y(avgVal),
      meanMinutes: avgVal,
      maxMinutes: maxDataVal,
    };
  }, [status.weeklyDays, status.targetMinutes, innerWidth, innerHeight]);

  // Run D3 transition on bars and target threshold line when mounted or updated
  useEffect(() => {
    if (!svgRef.current) return;
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const svg = d3.select(svgRef.current);

    svg
      .selectAll<SVGRectElement, unknown>('.d3-study-bar')
      .each(function (_, i) {
        const el = d3.select(this);
        // FA-001 defence-in-depth: if the transition registration is ever
        // missing again (future bundling change), skip the animation and
        // leave the bars at the final geometry React already rendered,
        // instead of throwing and unmounting the app.
        if (typeof el.transition !== 'function') return;
        const finalY = Number(el.attr('data-final-y') || 0);
        const finalH = Number(el.attr('data-final-height') || 0);
        el.attr('y', innerHeight)
          .attr('height', 0)
          .transition()
          .duration(750)
          .delay(i * 55)
          .ease(d3.easeCubicOut)
          .attr('y', finalY)
          .attr('height', finalH);
      });
  }, [status.weeklyDays, status.targetMinutes, innerHeight]);

  const activeInspectedDay = useMemo(() => {
    if (hoveredDayKey) {
      return status.weeklyDays.find((d) => d.dateKey === hoveredDayKey) || null;
    }
    return status.weeklyDays.find((d) => d.isToday) || status.weeklyDays[status.weeklyDays.length - 1] || null;
  }, [hoveredDayKey, status.weeklyDays]);

  return (
    <section
      id="d3-weekly-goal-barchart-section"
      aria-label="D3 7-Day Study Minutes Goal Progress Chart"
      className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6"
    >
      {/* 1. Header & Goal Feedback Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-semibold text-amber-400">
              <BarChart3 className="w-3.5 h-3.5" />
              <span>D3.js 7-Day Goal Attainment Analytics</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-emerald-400 font-semibold">
              {status.weeklyGoalMetCount}/7 Days Hit {status.targetMinutes}m Goal
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-slate-300">
              7d Avg: {meanMinutes}m/day
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            7-Day Study Minutes vs. Daily Goal ({status.targetMinutes}m)
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Precision D3 scale visualization comparing each day's study duration against your target threshold.
          </p>
        </div>

        {/* Interactive Target Controls & Mean Toggle */}
        <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
          <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 p-1 rounded-xl">
            {[15, 30, 45, 60].map((targetPreset) => (
              <button
                key={targetPreset}
                type="button"
                onClick={() => handleTargetChange(targetPreset)}
                className={`px-2.5 py-1 min-h-[40px] rounded-lg text-xs font-mono font-semibold transition-colors ${
                  status.targetMinutes === targetPreset
                    ? 'bg-amber-500 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {targetPreset}m Goal
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowMeanLine((prev) => !prev)}
            className={`px-3 py-1.5 min-h-[40px] rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              showMeanLine
                ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>7d Mean ({meanMinutes}m)</span>
          </button>

          <button
            type="button"
            onClick={() => handleQuickAddMinutes(10)}
            className="px-3 py-1.5 min-h-[40px] rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-mono font-bold flex items-center gap-1 transition-colors"
            title="Log +10 minutes of study time for today"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>10m Today</span>
          </button>
        </div>
      </div>

      {/* 2. D3 SVG Bar Chart Canvas */}
      <div className="bg-slate-950 border border-slate-800/90 rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="w-full overflow-x-auto bench-panel rounded-xl px-2 py-3">
          <svg
            ref={svgRef}
            id="d3-seven-day-study-svg"
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-64 sm:h-72 overflow-visible select-none"
            role="img"
            aria-label={`7-day bar chart of study minutes compared against ${status.targetMinutes} minute daily goal`}
          >
            <defs>
              <linearGradient id="d3-bar-goal-met" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#34d399" />
                <stop offset="100%" stopColor="#059669" />
              </linearGradient>
              <linearGradient id="d3-bar-near-goal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#0284c7" />
              </linearGradient>
              <linearGradient id="d3-bar-in-progress" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#d97706" />
              </linearGradient>
            </defs>

            <g transform={`translate(${margin.left}, ${margin.top})`}>
              {/* Horizontal Y-Axis Grid Lines & Labels */}
              {yTicks.map((tickVal) => {
                const yPos = yScale(tickVal);
                return (
                  <g key={tickVal} transform={`translate(0, ${yPos})`}>
                    <line
                      x1={0}
                      x2={innerWidth}
                      y1={0}
                      y2={0}
                      stroke="#1e293b"
                      strokeDasharray={tickVal === 0 ? undefined : '4 4'}
                      strokeWidth={tickVal === 0 ? 1.5 : 1}
                    />
                    <text
                      x={-10}
                      y={4}
                      textAnchor="end"
                      fill="#64748b"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      {tickVal}m
                    </text>
                  </g>
                );
              })}

              {/* 7-Day Rolling Mean Line (Optional) */}
              {showMeanLine && meanMinutes > 0 && (
                <g transform={`translate(0, ${meanY})`}>
                  <line
                    x1={0}
                    x2={innerWidth}
                    y1={0}
                    y2={0}
                    stroke="#38bdf8"
                    strokeWidth="1.5"
                    strokeDasharray="3 5"
                    opacity="0.75"
                  />
                  <text
                    x={innerWidth + 6}
                    y={3}
                    fill="#38bdf8"
                    fontSize="9"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    Avg {meanMinutes}m
                  </text>
                </g>
              )}

              {/* Daily Goal Target Threshold Line */}
              <g transform={`translate(0, ${goalY})`}>
                <line
                  x1={0}
                  x2={innerWidth}
                  y1={0}
                  y2={0}
                  stroke="#10b981"
                  strokeWidth="2"
                  strokeDasharray="6 4"
                />
                <rect
                  x={innerWidth + 4}
                  y={-9}
                  width={48}
                  height={18}
                  rx={4}
                  fill="#064e3b"
                  stroke="#10b981"
                  strokeWidth="1"
                />
                <text
                  x={innerWidth + 28}
                  y={3}
                  textAnchor="middle"
                  fill="#6ee7b7"
                  fontSize="9"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  Goal {status.targetMinutes}m
                </text>
              </g>

              {/* Bars for Each of the 7 Days */}
              {status.weeklyDays.map((day) => {
                const barX = xScale(day.dateKey) ?? 0;
                const barW = xScale.bandwidth();
                const barY = yScale(day.minutes);
                const barH = Math.max(day.minutes > 0 ? 4 : 2, innerHeight - barY);
                const isHovered = hoveredDayKey === day.dateKey;
                const isNearGoal = !day.goalMet && day.minutes >= status.targetMinutes * 0.75;

                const fillUrl = day.goalMet
                  ? 'url(#d3-bar-goal-met)'
                  : isNearGoal
                  ? 'url(#d3-bar-near-goal)'
                  : day.minutes > 0
                  ? 'url(#d3-bar-in-progress)'
                  : '#1e293b';

                const delta = day.minutes - status.targetMinutes;

                return (
                  <g
                    key={day.dateKey}
                    transform={`translate(${barX}, 0)`}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredDayKey(day.dateKey)}
                    onMouseLeave={() => setHoveredDayKey(null)}
                    onClick={() => setHoveredDayKey(day.dateKey)}
                  >
                    {/* Subtle Column Hover Highlight */}
                    <rect
                      x={-4}
                      y={0}
                      width={barW + 8}
                      height={innerHeight}
                      rx={8}
                      fill="#334155"
                      opacity={isHovered ? 0.18 : 0}
                    />

                    {/* Target Ghost Track Behind Bar */}
                    <rect
                      x={0}
                      y={goalY}
                      width={barW}
                      height={Math.max(0, innerHeight - goalY)}
                      rx={6}
                      fill="#0f172a"
                      stroke="#1e293b"
                      strokeDasharray="2 2"
                    />

                    {/* Primary D3 Data Bar */}
                    <rect
                      className="d3-study-bar"
                      data-date={day.dateKey}
                      data-minutes={day.minutes}
                      data-final-y={barY}
                      data-final-height={barH}
                      x={0}
                      y={barY}
                      width={barW}
                      height={barH}
                      rx={6}
                      fill={fillUrl}
                      stroke={
                        day.isToday
                          ? '#fbbf24'
                          : day.goalMet
                          ? '#34d399'
                          : isHovered
                          ? '#f8fafc'
                          : 'none'
                      }
                      strokeWidth={day.isToday || isHovered ? 2 : 1}
                    />

                    {/* Value & Delta Label Above Bar */}
                    <text
                      x={barW / 2}
                      y={Math.max(12, barY - 7)}
                      textAnchor="middle"
                      fill={day.goalMet ? '#34d399' : day.isToday ? '#fbbf24' : '#cbd5e1'}
                      fontSize="10"
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      {day.minutes}m
                    </text>

                    {/* Goal Surplus Badge Above Value when Goal Met */}
                    {day.goalMet && (
                      <text
                        x={barW / 2}
                        y={Math.max(2, barY - 19)}
                        textAnchor="middle"
                        fill="#10b981"
                        fontSize="8.5"
                        fontWeight="bold"
                        fontFamily="monospace"
                      >
                        {delta > 0 ? `+${delta}m` : '✓ MET'}
                      </text>
                    )}

                    {/* X-Axis Day Label */}
                    <text
                      x={barW / 2}
                      y={innerHeight + 17}
                      textAnchor="middle"
                      fill={day.isToday ? '#fbbf24' : '#e2e8f0'}
                      fontSize="11"
                      fontWeight={day.isToday ? 'bold' : 'normal'}
                      fontFamily="monospace"
                    >
                      {day.dayLabel}
                    </text>

                    {/* X-Axis Calendar Date Sub-label */}
                    <text
                      x={barW / 2}
                      y={innerHeight + 31}
                      textAnchor="middle"
                      fill="#64748b"
                      fontSize="9.5"
                      fontFamily="monospace"
                    >
                      {day.formattedDate}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        {/* 3. Interactive Progress Feedback Bar for Selected / Today's Bar */}
        {activeInspectedDay && (
          <div className="pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              {activeInspectedDay.goalMet ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-400 font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {activeInspectedDay.dayLabel} ({activeInspectedDay.formattedDate}): Goal Achieved!
                  </span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-amber-300 font-bold">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span>
                    {activeInspectedDay.dayLabel} ({activeInspectedDay.formattedDate}):{' '}
                    {Math.max(0, status.targetMinutes - activeInspectedDay.minutes)}m to reach{' '}
                    {status.targetMinutes}m goal
                  </span>
                </span>
              )}
              <span className="text-slate-400 font-mono">
                ({activeInspectedDay.minutes}m / {status.targetMinutes}m · {activeInspectedDay.fillPercentage}%)
              </span>
            </div>

            <div className="flex items-center gap-4 text-[11px] font-mono text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400 inline-block" />
                <span>Goal Met (&ge;100%)</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-sky-400 inline-block" />
                <span>Near Goal (&ge;75%)</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-amber-400 inline-block" />
                <span>In Progress</span>
              </span>
              <span className="hidden md:inline text-slate-500">
                Peak: {maxMinutes}m
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
export default D3WeeklyGoalBarChart;
